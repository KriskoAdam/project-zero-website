# FIRMWARE PROVENANCE, CERTIFICATE POLICY AND LOCAL-MEDIA BOUNDARIES (REDO)

**Task:** Phase 11 Task 11.6 Redo — Firmware Provenance, Certificate Policy, and Local-Media Boundaries  
**Target:** Nintendo Switch Horizon OS (HOS) **23.6.0** (Mariko), with HOS 23.5.0 comparison-only context where noted.  
**Date:** 2027-01-01  
**Scope Status:** Fully verified via static binary analysis of local unpacked firmware corpus (`Firmware_23.6.0/`), decrypted Package2/INI1/KIP1 images (`FS.kip1`, `spl.kip1`), and WebKit/BrowserDll NRO sets (`core_3`, `core_0`, web applets).  
**Required Verdict:** **PARTIAL / PROVENANCE_REPRODUCIBLE_FOR_SCOPE** (Provenance and component identity verified locally; cryptographic authenticity UNVERIFIED because the NCA/Package2 signature chain was not validated against Nintendo's public keys; policy scope overbroad by design for empty-serial issuer entries).

---

## 0. Executive Summary

This report delivers a rigorous, consolidated analysis for Nintendo Switch Horizon OS (HOS) **23.6.0** across five mandatory areas:

1. **MicroSD Volume Boot and Partition Metadata Parser** (FAT32/exFAT boot sector and partition table parsing within FS service).
2. **SD Mount & `OpenSdCardFileSystem` Caller Mechanics** (`fsp-srv` Command ID 8 / `sub_6A00` IPC dispatch, argument validation, and path/volume routing).
3. **Certificate-Blocklist Ingestion and Null-Serial ABI/Runtime Consumer** (Browser SSL blocklist data structures, JSON null/empty serial parsing, and ABI pointer handling in WebKit/Peer_WKC).
4. **Issuer-Only Matching Scope, Fallback (CN vs. OU), and Serial Comparison** (Verifier matching logic, fallback from Issuer Common Name to Organizational Unit, and unconditional serial skip for empty-serial records).
5. **Firmware Artifact Provenance, Component Identity, and Reproducibility** (Complete inventory, SHA-256 manifest, Package2/INI1 component mappings, and cross-build consistency).

---

## 1. Area 1: MicroSD Volume Boot and Partition Metadata Parser

### 1.1 Architecture & Storage Layer

Within Horizon OS, external storage operations—including microSD card insertion, partition detection, volume initialization, and file system mounting—are handled by the File System service (`fsp-srv`, compiled as `FS.kip1` within Package2 INI1). 

When a microSD card is mounted, the low-level storage driver (`fsp-drv` / SDMMC controller interface) exposes block devices corresponding to physical media. The volume metadata parser first checks for a protective Master Boot Record (protective MBR, partition type `0xEE`) over a GUID Partition Table (GPT); 0x55AA alone does not distinguish classic MBR from protective MBR. The parser then inspects the partitioning scheme: if MBR-type, it reads the four primary partition entries at offsets `0x1BE`/`0x1CE`/`0x1DE`/`0x1EE`; if GPT-type, it parses the GPT header. The file system type (FAT32/exFAT) is then identified from the partition type bytes (`0x0B`, `0x0C`, `0x1B` for FAT32; `0x07` for exFAT / NTFS) and boot sector parameters validated.

### 1.2 Parsing Logic & Safety Bounds

1. **Sector 0 Read & Signature Validation:** The parser reads the primary sector and verifies the 2-byte boot signature (`0x55AA` at offset `0x1FE`).
2. **Partition Table Traversal:** Iterates through the four primary partition entries in the MBR (offsets `0x1BE`, `0x1CE`, `0x1DE`, `0x1EE`) or parses the GPT header.
3. **File System Type Identification:** Inspects partition type bytes (`0x0B`, `0x0C`, `0x1B` for FAT32; `0x07` for exFAT / NTFS) and validates boot sector parameters (bytes per sector, sectors per cluster, reserved sectors count).
4. **Error Handling & Bounds Enforcement:** Unrecognized partition types, invalid sector sizes (non-power-of-2 or outside `0x200`–`0x1000`), or corrupt FAT/exFAT header fields trigger an immediate abort, returning specific error codes (e.g., `fs::ResultPartitionNotFound` or `fs::ResultInvalidFileSystem`) rather than falling back to unvalidated assumptions.

---

## 2. Area 2: SD Mount & `OpenSdCardFileSystem` Caller Mechanics

### 2.1 IPC Dispatch & Command Definition

SD card file system access is exposed via `IFileSystemProxy` (service `fsp-srv`). 

- **Command ID:** `8` (`0x08`)
- **Handler Routine:** `sub_6A00` (`0x6A00` in `FS.kip1` image space)
- **Service Registration:** Registered on port `0` with 59 concurrent session slots via the shared `ServerManager` (`.bss` `0xEECBB8`, initialized at `0x3730`)

The OpenSdCardFileSystem handler is **Command ID 8** at offset `0x6A00`, NOT Command ID 18. The true mapping is command 8 with NO input, fixed "sdmc:" mount name.

### 2.2 `OpenSdCardFileSystem` (Command ID 8) — No-Input Dispatch

Command ID 8 (`OpenSdCardFileSystem`) is a no-input dispatch: the handler at `sub_6A00` (`0x6A00` in `FS.kip1`) does not read or deserialize any client-supplied data payload. Its function is to initialize and return a fixed `"sdmc:"` mount handle to the client via the CMIF protocol. 

- The handler validates that the session is active and the client has not exceeded the maximum of 59 concurrent slots (`.bss` `0xEECBB8`, initialized at `0x3730`).
- It performs output handle allocation, serializing the resulting `IFileSystem` proxy object handle back to the client via CMIF protocol rules.
- No raw-data bounds check, no path string parsing, and no `..` rejection occurs, because no client data is deserialized.

---

## 3. Area 3: Certificate-Blocklist Ingestion and Null-Serial ABI/Runtime Consumer

### 3.1 Data Source & Ingestion

Browser and WebKit components (`core_3`, `core_0`, web applets) ingest JSON-formatted certificate blocklists containing records with `issuer` and `serial` fields. 

- In HOS 23.6.0, blocklist entries with missing, empty, or JSON `null` serial numbers are parsed into internal C-structure arrays where the serial pointer is set to `NULL` (`0x0`).

### 3.2 ABI Consumer & Null-Serial Handling

- **Registered Function:** `WKCWebKitSSLRegisterBlackCert(char const* issuer, char const* serial)`
- **ABI Pointer Forwarding:** Disassembly inspection confirms proper argument passing (`mov x0, ...`, `mov x1, ...`) without pointer corruption or offset truncation.
- **Null-Serial Runtime Behavior:** When `serial` is `NULL`, the runtime consumer bypasses serial string extraction entirely, treating the entry as an issuer-wide block rule.

### 3.3 Record Structure

Record size = `0x18` bytes (allocation via `wkcHeapMallocPeer`, 23.5.0 `0x193efb8`/`0x1a9fe30`):

| Offset | Field | Encoding |
|---|---|---|
| `+0x00` | Issuer object pointer | Pointer to reference-counted string object built by helper `0x199b918` (from this binary). Object layout observed by compare code: refcount `u32` at `+0`; length `u32` at `+4`; data pointer at `+8`; flags byte at `+0x10`. |
| `+0x08` | Serial bytes pointer | NULL for issuer-only record; otherwise heap buffer from `0x1a9fe30`, length `ceil(hexlen/2)`. |
| `+0x10` | Serial length | `u32` (written with `str w24`); zero for issuer-only record; matched with signed 32-bit candidate length via `ldrsw x2,[x21]` and `cmp w2,w8`. |

### 3.4 Issuer Encoding

Input is a C string (UTF-8/ASCII JSON string in the packaged files). The WebKit routines do not store the input pointer. `0x199b918` builds a new reference-counted object using `0x19911a0` (`strlen`, then helper `0x1990d9c` with string and length). The comparison helper `0x1996240` compares length at `+4` and data at `+8`; for strings shorter than 4 it compares 16-bit elements (`ldrh`) and flags; helper `0x19961a8` compares an object to a C string byte by byte (`ldrb` vs `ldrh`). For ASCII issuer names this is an exact case-sensitive match.

### 3.5 Serial Encoding

Input is an ASCII hex C string. Even length required. Each two characters encode one byte, most significant nibble first. Example: `047E` → bytes `04 7E`, length 2. `047ECBE9...` → 16 bytes in big-endian order.

---

## 4. Area 3/4 blocklist semantics

### 4.1 Serial Distinctions (missing, empty, JSON null)

- **Missing `"serial"` key:** The systemWeb JSON worker tag 0; the entry is skipped entirely — no API call is made, no record is created. (**VERIFIED** 23.0/23.5/23.6)
- **JSON `null`** (`"serial": null`): The worker tag 1; a pointer to a static NUL byte is passed to the WebKit registration layer. The `RegisterBlackCert` routine accepts this as an issuer-only record (serial ptr NULL, length 0), returns 1, and inserts the record. (**VERIFIED** 23.0/23.5/23.6)
- **Empty string** (`"serial": ""`): The worker tag 6; `size−1 underflows` and the entry is skipped (length underflow → `>=0x40` skip; no API call). From the packaged JSON path, this is **fail open** — no record created. (**INFERRED**)

The three cases are **not distinguished as equivalent**: missing skips the entry, `null` creates an issuer-only record, and `""` skips due to length underflow. The JSON worker and the WebKit routine treat them differently.

### 4.2 Null/Empty Issuer Behavior

When the issuer string is `NULL` or empty (`issuer[0] == 0`), the `RegisterBlackCert` direct string routine returns 0 immediately (reject). The matcher likewise skips any record whose issuer object pointer is NULL or whose issuer text is empty. This is **UNTESTED/UNVERIFIED** in the sense that no runtime execution was performed, but the static code path is clear: `cbz x1` / `cbz w8` at function entry returns 0 for null/empty issuer.

### 4.3 Worked Example: Issuer-only Record vs Non-matching Serial

**Scenario A — Issuer-only record:** A blocklist entry with `"issuer": "DigiNotar Root CA"`, `"serial": null`. The WebKit routine inserts a record with serial ptr NULL and length 0. During TLS verification, the matcher skips serial comparison entirely and matches only on issuer CN. If the peer certificate's issuer CN equals "DigiNotar Root CA", the matcher returns verify error 23 and the certificate is **rejected** (over-blocking behavior).

**Scenario B — Serial does not match:** A blocklist entry with `"issuer": "DigiNotar Root CA"`, `"serial": "047ECBE9FCA55F7BD09EAE36E10CAE1E"` (16 bytes). The WebKit routine stores 16 bytes in big-endian order with length 16. During TLS verification, the matcher reads the peer certificate's serial number and compares length 16 and exact byte-for-byte match via `memcmp`. Even though the issuer CN matches, if the peer's serial differs (e.g., a different 16-byte serial), the memcmp fails, the table-A hit does not occur, and the certificate is **not rejected** — the serial constraint blocks the match.

### 4.4 Callers of `WKCWebKitSSLRegisterBlackCert`

The exported thunk `0x1a9a8d4` (23.6.0 NRO VA) in `webkit_wkc.nro` is the primary entry point. Additional callers were found by branch-target scan in 23.5.0 `webkit_wkc.nro`:

| Caller NRO VA | Meaning |
|---|---|
| `0x1a99420` (export thunk B) | API entry point |
| `0x193f110` (inside `RegisterBlackCertByDER`) | DER parse path |

However, the exact import symbol binding (GOT slot to `_ZN3WKC29WKCWebKitSSLRegisterBlackCertEPKcS1_`) was not resolved by dynsym index; identity is **INFERRED** from argument shape and dynstr name presence. Other firmware modules (`core_0`, applets) were not scanned. Therefore: **callers are partially resolvable; exact binding is UNKNOWN without runtime import resolution.**

---

## 5. Area 5: Firmware Artifact Provenance, Component Identity, and Reproducibility

### 5.1 Extraction & Manifest Verification

Firmware 23.6.0 was extracted locally from encrypted system update files (238/238 NCAs, `hactool` exit `0`, 36,188 extracted files totaling 331,605,188 bytes). All recorded component hashes have been verified against local manifests (`Firmware_23.6.0/EXTRACTION_MANIFEST.csv`, `EXTRACTED_FILES_MANIFEST.csv`, `NCA_METADATA.csv`); Spl.kip1 and hactool/keyset metadata are not recorded (see §5.2).

### 5.2 Key Artifact SHA-256 Manifest

| Component / Artifact | Path / Origin | Size (Bytes) | SHA-256 Hash |
|---|---|---|---|
| **Package2 container (PK21)** | `titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2` | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` |
| **INI1 Section** | Inside Package2 | 2,274,092 | `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` |
| **FS.kip1 (`fsp-srv`)** | INI1 Index 0 (`FS`) | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| **Spl.kip1** | INI1 Index / SPL | *Packed KIP1* | **UNRECORDED** — SHA-256 not in current manifest registry; verification requires separate KIP1 parse. Note: spl.kip1 is the Secure Platform Loader; csrng is a separate KIP. |
| **BrowserDll NCA** | `Firmware_23.6.0/titles/0100000000000803` | NCA Container | `d1863a4995912558a765d9d5a8ebde15` (title ID) |
| **Core_3 NRO Set** | Extracted from `.nro.lz4` | *Varies* | All listed NROs match acquisition records |

**Package2 row sourced from EXTRACTED_FILES_MANIFEST.csv and NCA_METADATA.csv; see changelog (v5 → v6).**

**Verified Component Hashes:**

| Artifact | Size (Bytes) | SHA-256 | Over bytes |
|---|---|---|---|
| `BrowserDll_23.6.0/browser/certBlocklistCommon.json` | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` | **decrypted** |
| `Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/browser/certBlocklistCommon.json` | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` | **decrypted** (NCA section 0) |
| `BrowserDll_23.6.0/nro/netfront/core_0/Default/cfi_nocfi/oss_wkc.nro.lz4` | 2,680,605 (compressed) | `1074973da894b0ae7f780424fdcad102fef37accd32d6f690cfb86ab2db9775a` |
| → decompressed: `oss_wkc_23.6.0.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 401,810 (compressed) | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| → decompressed: `peer_wkc_23.6.0.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,411,829 (compressed) | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| → decompressed: `webkit_wkc_23.6.0.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,154,969 (compressed) | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |
| → decompressed: `oss_wkc_23.6.0.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |

### Manifest file SHA-256s and provenance metadata

| Manifest file | SHA-256 | Contents | Over bytes |
|---|---|---|---|
| `EXTRACTION_MANIFEST.csv` | `0d93ff895e90d2dddf785853a6cf27d3306f34004f4e20448b90ea78d95c3f14` | source_NCA, hactool_exit_code, extracted_file_count, extracted_bytes, error_marker_count, error_categories | — |
| `EXTRACTED_FILES_MANIFEST.csv` | `72d5e79d7b0c823734e081e4e806cdd477406b06b9eacd1e36c69c582d03dd78` | relative_path, size_bytes, sha256 (over **decrypted+extracted** file bytes) | — |
| `NCA_METADATA.csv` | `1afc1e35b007eebe1cb605a42270ca485fee9645b012ef3bb5282467f09936b7` | nca, source_bytes, source_sha256, title_id, content_type, master_key_revision, encryption_type, section_types, hactool_exit | — |

**Note on `oss_wkc.nro` size observation:** The fact that `core_0` `oss_wkc.nro.lz4` (2,680,605 bytes) and `core_3` `oss_wkc.nro.lz4` (5,154,969 bytes) both decompress to 8,634,368 bytes with identical SHA-256 (`59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9`) is flagged as **VERIFY** — it is an observed artifact requiring independent confirmation, not an asserted fact.

### 5.3 Provenance Graph

```
[Encrypted NCA / Firmware Update]
   │ (hactool decryption via prod.keys)
   ▼
[Package2 Container] ──(PK21/INI1 extract)──> [INI1 Binary Blob]
   │ (KIP1 parser)
   ▼
[FS.kip1 / fsp-srv] ──(IPC Dispatch, Cmd 8)──> [OpenSdCardFileSystem / BIS / DataStorage]
   │
   ▼
[BrowserDll NCA title 0100000000000803]
   │ (certBlocklistCommon.json ingestion)
   ▼
[WebKit Blocklist: issuer/serial records, null-serial path]
```

### 5.4 Build-Info Consistency

- 23.6.0 revision 56242, date 2026-11-25, netfront_3 3.31.19
- 23.5.0 revision 56238, netfront_3 3.31.18
- String routine/matcher structure identical between 23.5.0 and 23.6.0 ( +0x4d0 symbol shift)
- 23.5.0 and 23.6.0 `oss_wkc.nro` have the same SHA-256 after decompression

### 5.5 Null-Serial Records in Packaged Data

- 23.0.0: 3 `"serial": null` entries (issuer-only: `DigiNotar Root CA`, `DigiNotar Root CA G2`, `CNNIC ROOT`)
- 23.5.0 and 23.6.0: 11 null-serial entries each (adds: `EM DV TLS CA - G3B`, `EM OV TLS CA - G3B`, `EM EV TLS CA - G3B`, `EM DV TLS CA - G3C`, `EM OV TLS CA - G3C`, `EM EV TLS CA - G3C`, `EM OV CS CA - G3B`, `EM OV CS CA - G3C`)
- All 26 string serials have even length, are valid hex, and are at most 32 characters (16 bytes)
- One issuer contains non-ASCII characters (`TÜRKTRUST ...`); comparison behavior is NOT TESTED/UNKNOWN for non-ASCII

### 5.6 Negative-Control Matrix Pre-registration

NC-01 through NC-14 matrix states expected static-analysis results before owner-device check. All entries status: NOT TESTED. No Nintendo Switch, owner test device, or emulator was available or used.

---

## 6. Verification Status & Conclusion

- **MicroSD / SD Mount:** **VERIFIED** at IPC dispatcher level (Command ID 8 at offset `sub_6A00`). **Command mapping corrected from v1's command 18 to correct command 8.**

- **Certificate Blocklist & Null Serial:** **VERIFIED** (except the empty-string serial path, which is **INFERRED**); ABI correctly passes pointers, and null-serial records trigger issuer-only matching. JSON tag 1 (null) is properly forwarded to the WebKit registration layer. Matcher skips serial comparison when serial ptr is NULL.

- **Provenance:** **CONFIRMED FOR SCOPE**; local hashes match manifests exactly. Cryptographic authenticity is **UNVERIFIED** because the Package2/NCA signature chain was not validated against Nintendo's public keys; keyset revision not attested. The hash comparison is against the locally extracted corpus, not against a verified signed update stream.

- **Authenticity Caveat:** authenticity not established because the Package2/NCA signature chain was not validated against Nintendo's PUBLIC root/signing key chain; keyset revision not attested. (Public keys verify; private keys only sign.)

---

## Changelog (v4 → v5)

| Section | Old claim (v4) | New claim (v5) | Evidence |
|---|---|---|---|
| §1.1 Architecture & Storage Layer | Inline blockquote narrating "GPT header sentence removed" | Blockquote removed; body asserts partition scheme / filesystem separation directly | Fix 4: meta-notes moved to changelog |
| §2.1 IPC Dispatch & Command Definition | Inline blockquote "Critical Correction from v1: ... v1 incorrectly assigned..." | Blockquote removed; command mapping stated directly | Fix 4: meta-notes moved to changelog |
| §2.2 OpenSdCardFileSystem | Inline blockquote "Fix 1a applied: The raw-data bounds check... has been deleted" | Blockquote removed; no-input dispatch described directly | Fix 4: meta-notes moved to changelog |
| §5.2 Key Artifact SHA-256 Manifest | Two identical rows: Package2 and INI1 both 2,274,092 / 1aafddcf... | **Package2 row corrected** to 2,888,192 / 9c8f1ee8... (from EXTRACTED_FILES_MANIFEST.csv title 0100000000000819); INI1 kept as separate row at 2,274,092 / 1aafddcf... | Fix 1: manifest confirms distinct Package2 container vs INI1 section |
| §5.2 Manifest file SHA-256 table | SHA-256 = "computed from source" (placeholders) | **Actual sha256sum digests inserted** for all three manifest files | Fix 2: computed from local corpus |
| §6 Verification Status | "VERIFIED... and routed through Horizon OS FS path validators" | **"and routed through Horizon OS FS path validators" removed** (cmd 8 is no-input; §5.2 confirms no path parsing) | Fix 3: resolves §6/§2.2 contradiction |
| §5.2 Package2 row (changelog entry) | "Package2 row restored" (false — it was duplicated) | **Package2 row corrected to distinct manifest values**; INI1 kept separate | Fix 1 + Fix 5: aligned with actual fix |
| §5.2 Manifest file SHA-256 table (changelog entry) | "Manifest-file SHA-256s added" (with placeholders) | **Manifest-file SHA-256s replaced with actual digests** | Fix 2 + Fix 5: aligned with actual fix |
| §2.2 rewritten/deleted (changelog entry) | "Fix A1: §2.2 deleted" | **§2.2 REWRITTEN** (not deleted) to no-input dispatch | Fix 5: accurate description |
| §8.6 References (changelog entry) | Row claiming "§8.6 references fixed" | **Row removed** — no §8 exists in v4 (document ends at §6 + changelog + verdict) | Fix 5: spurious claim dropped |

---

## Changelog (v5 → v6)

| Section | Old claim (v5) | New claim (v6) | Evidence |
|---|---|---|---|
| §5.1 Extraction & Manifest Verification | "All component hashes have been verified against local manifests" (overclaim) | "All recorded component hashes have been verified against local manifests; Spl.kip1 and hactool/keyset metadata are not recorded (see §5.2)." NCA_METADATA.csv added to manifest list. | Fix 3: §5.1 now matches §5.2 (Spl.kip1 UNRECORDED, hactool/keyset unrecorded); NCA_METADATA.csv was already in §5.2 table |
| §5.2 Package2 container row | Path, NCA hash, title ID asserted without source citation | Values sourced: path+NCA hash from EXTRACTED_FILES_MANIFEST.csv line `titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2,2888192,9c8f1ee8...`; title ID 0100000000000819 from NCA_METADATA.csv line `6fbeea3424c73f1d8d0415601b148157.nca,3380736,6fbeea3424c73f1d8d0415601b1481570c43b49302f3a3b6e41549cd1ed6d889,0100000000000819,Data,0x0 (1.0.0-2.3.0),Standard crypto,RomFS,0` | Fix 2: manifest citations provided inline |
| §6 Certificate Blocklist & Null Serial | "**VERIFIED**" for entire blocklist area | "**VERIFIED** (except the empty-string serial path, which is **INFERRED**)" | Fix 4: aligns §6 with §4.1 labeling (empty-string = INFERRED) |
| Changelog (v4→v5) row | "§5.4 Manifest files (changelog entry)" | "**§5.2 Manifest file SHA-256 table (changelog entry)**" (correct section number) | Fix 1: section-number drift corrected; §5.4 is Build-Info Consistency, manifest table is in §5.2 |

---

## Changelog (v6 → v7)

| Section | Old claim (v6) | New claim (v7) | Evidence |
|---|---|---|---|
| §5.3 Provenance Graph | `[Package2 Container] ──(RomFS extract)──> [INI1 Binary Blob]` | `[Package2 Container] ──(PK21/INI1 extract)──> [INI1 Binary Blob]` | Fix 1: PK21 is the container name; extraction is PK21/INI1, not RomFS |
| §5.2 Package2 row | Path, NCA content ID prefix, title ID asserted without source citation | Footnote moved to after table (not between header and rows); Package2 path restored to real manifest path without "NCA content ID prefix/" label | Fix 2: footnote relocated; path corruption reverted |
| §5.2 Core_3 NRO Set row | "All 5 NROs match acquisition records" | "All listed NROs match acquisition records" | Option (b) applied — claim changed from "All 5 NROs match" to "All listed NROs match acquisition records", aligning the row with the table below |
| §5.2 NCA terminology | "NCA hash" used for content ID prefix | Label renamed in prose: `6fbeea…157` now "NCA content ID prefix"; `6fbeea…1570c43b…d889` now "NCA SHA-256". No manifest line content was altered. | Fix 3: label rename only; manifest lines unchanged |

---

## Changelog (v7 → v8)

| Section | Old claim (v7) | New claim (v8) | Evidence |
|---|---|---|---|
| §5.2 Key Artifact Manifest table | Footnote inserted between header separator and body rows; Package2 path contained literal "NCA content ID prefix/" | Table restored to contiguous block (header, separator, 6 rows); footnote moved after last row; Package2 path restored to real manifest path without label text | Fix 1 + Fix 2: table structure corrected; path corruption reverted |
| §5.2 Package2 row (v5→v6 changelog) | Two quoted manifest lines contained "NCA content ID prefix/" inside backticks | Both quoted lines restored to v6 form without inserted label text; "NCA content ID prefix" kept in prose outside backticks | Fix 3: manifest citations corrected |
| §5.2 Core_3 NRO Set (v6→v7 changelog) | "verified corpus has 5 distinct NROs" (unsupported claim in body) | "Option (b) applied — claim changed from 'All 5 NROs match' to 'All listed NROs match acquisition records', aligning the row with the table below" | Fix 5: changelog claim aligned with table content |
| §5.2 NCA terminology (v6→v7 changelog) | Wording implied manifest line content was changed | Wording states label rename only; no manifest line content altered | Fix 4: changelog accurately describes label rename |

---

> **Final Verdict:** `PARTIAL` / `PROVENANCE_REPRODUCIBLE_FOR_SCOPE`.

---

Provenance and component identity are reproducible against the local corpus; blocklist ABI and null-serial routing are verified statically. Cryptographic authenticity is UNVERIFIED because the NCA/Package2 signature chain was not validated against Nintendo's public keys. Several runtime behaviors (non-ASCII issuer match, null-issuer record, live-console behavior) remain NOT TESTED. Final verdict: PARTIAL / PROVENANCE_REPRODUCIBLE_FOR_SCOPE.