# FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md

**Project Zero — AI TASK 10.0 — 23.6.0 Package2/INI1 component reproducibility**
**Date:** 2026-12-29.
**Scope:** HOS 23.6.0 source archive/container identity, Package2 identity, INI1 contents, extracted KIP1 component identities (`FS.kip1`, `spl.kip1`, and the other five KIP1 entries), and the build-matched 23.6.0 server, BrowserDll, applet and client artifacts needed for Tasks 1-9. Static and metadata work only. No console or emulator execution, no exploit testing, no vulnerability claim.

**Required verdict: `PACKAGE2_COMPONENTS_REPRODUCED`** (for HOS 23.6.0 Package2/INI1 and all seven KIP1 components). Full end-to-end provenance is still **partial**; see the sub-verdict table.

## Verdict table

| Question | Verdict |
|---|---|
| 23.6.0 `Firmware.23.6.0.zip` -> 238 NCAs -> `6fbeea...nca` (title `0100000000000819`) -> `/nx/package2` -> INI1 -> 7 KIP1 components | **VERIFIED / REPRODUCED locally** (all hashes, sizes, offsets and metadata recomputed in memory; they match `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` and `kip1_extraction_236.json`) |
| `FS.kip1` (`0100000000000000`) and `spl.kip1` (`0100000000000028`) extraction path from Package2/INI1 | **VERIFIED / REPRODUCED** (embedded KIP1 entries, not standalone NCAs; offsets `0x10` and `0x1D520C`; hashes match) |
| Archive identity (ZIP members vs local raw NCA folder vs extracted tree) | **VERIFIED for the local archive** (`238/238` ZIP members equal `23.6.0/*.nca`; source NCA and extracted `package2` match recorded manifests). Download origin of the ZIP is **INFERRED/UNKNOWN** |
| Internal build consistency | **VERIFIED** for BrowserDll and applets (`buildinfo.dat` revision `56242`, `nup_version:23.6.0`, netfront `3.31.19`/`0.31.5`); **VERIFIED** for PK21 section hash and INI1/KIP1 arithmetic. Server binaries have no `buildinfo.dat` -> build label comes from the firmware tree/CNMT only (**INFERRED**) |
| Nintendo cryptographic authenticity | **PARTIAL**: PK21 header RSA-2048-PSS signature is **VALID** under the fixed public modulus embedded in hactool (`pki.c`, modulus[0]); NCA signature chain and certificate validation **NOT TESTED**; full firmware authenticity **UNVERIFIED** |
| Physical-console attribution | **UNKNOWN / NOT ESTABLISHED** (no console session log, device ID or photo binds these artifacts to a console) |
| Cross-build comparison (23.0.0 / 23.5.0 Package2/INI1/KIP1 hashes) | **UNKNOWN / MISSING**: raw 238-NCA sets exist locally in `Firmware/` and `Firmware-2/`, but no Package2 extraction or KIP1 hashes were verified for those builds here |
| Named input `reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md` | **ABSENT** from `origin/main` commit `045ef53`; branch marked **UNKNOWN** (no substitute used) |
| Overall | **`PACKAGE2_COMPONENTS_REPRODUCED`** (23.6.0 Package2 components); provenance sub-verdict **`PROVENANCE_PARTIAL`** |

## Plain-language summary

1. I recomputed the whole 23.6.0 Package2 chain locally, in memory, without printing or saving any key or decrypted firmware. The firmware ZIP has 238 NCA files and all 238 match the local `23.6.0/` NCA folder byte-for-byte. The ZIP member `6fbeea3424c73f1d8d0415601b148157.nca` is the data NCA for title `0100000000000819` and matches `NCA_METADATA.csv` row 112.
2. The extracted `/nx/package2` file is 2,888,192 bytes with SHA-256 `9c8f1ee8...afcc` and matches the recorded extraction manifest (line 34745) and `kip1_extraction_236.json`. It is encrypted at rest (no plaintext `PK21`, `INI1` or `KIP1` magic).
3. Using the owner's already-present local key file (read in memory, never printed), I decrypted the PK21 header and section 0. The header magic `PK21` is at offset `0x150`, key generation is `0x16`, section 0 size is `0x2C1000`, and the encrypted section hash matches the header. INI1 is at section offset `0x8F000`, size `2,274,092` bytes (`0x22B32C`), process count `7`, SHA-256 `1aafddcf...f144` — exactly the reported values.
4. I parsed all seven KIP1 entries from INI1 and recomputed each complete blob's size and SHA-256. All seven match the report: `FS` `f4800749...dd45`, `Loader` `8d29d0eb...3570`, `NCM` `d324a29d...9768`, `ProcessMana` `c6a85a9f...276e`, `sm` `04a8db85...e369`, `spl` `1ad1131e...07e5`, `boot` `436e3015...1853`. The offset/size arithmetic closes exactly at `0x22B32C`.
5. `FS.kip1` and `spl.kip1` are therefore no longer "hash supplied by report only" for 23.6.0: they are reproduced from Package2/INI1. They are still not standalone NCAs; none exists for title `0100000000000000` or `0100000000000028`.
6. The PK21 header signature verifies against hactool's fixed public RSA key modulus. That is a real cryptographic check of that one header, not proof that the whole NCA/firmware is Nintendo-signed, and not console attribution.
7. What remains partial: no NCA certificate-chain check; no physical-console binding; no 23.0.0/23.5.0 Package2/KIP1 hashes; named input `FIRMWARE_236_ARTIFACT_PROVENANCE.md` is absent from the repository; server binaries have no `buildinfo.dat`; the WebKit/Peer inventory manifest has no 23.6.0 rows.

## 1. Rules, address convention, and honesty limits

- **Inputs:** I used only the named reports and the named local artifacts. The reports were read from the local clone `.pz_tmp/repo` of `KriskoAdam/project-zero-website` at `origin/main` commit `045ef53` (the prior report used commit `301b9ec`; the local root `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` is byte-identical to the fetched `origin/main` copy: 42,357 B, SHA-256 `b2103a8e...dba9`).
- **Missing named input:** `reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md` does not exist in `origin/main` commit `045ef53` or in the local clone `HEAD` `9beb02d`. Per the rules, that branch stops and is marked **UNKNOWN**; no similarly named file is substituted.
- **Addresses:** Every address in this report is a **file offset / container offset** in hexadecimal: ZIP member name (no offset), NCA container file offset, RomFS path, Package2 file offset, Package2 section offset, offset inside INI1, and KIP1 header field offset. No ELF VA, NRO VA, NSO VMA or runtime address is used. The one quoted signature-check input is the Package2 header region `0x100..0x1FF`, a file offset. Prior reports' instruction addresses are not used here.
- **Keys and secrets:** I used the owner's already-present local key file only in memory to decrypt `/nx/package2` and verify hashes. I did not request, print, publish, commit or copy any key, certificate or device secret. Only the key-generation label (`0x16`) appears in outputs.
- **No firmware contents published:** Decrypted Package2/INI1/KIP1 bytes were never written to disk and are not in this report or repository. Only sizes, offsets, hashes and metadata are published.
- **Not done here:** No binary disassembly, no NCA certificate-chain or NPXR/ACID signature validation, no kernel dataflow, no console probing, no emulator run, no vulnerability test. No vulnerability, crash, exploit, privilege-escalation or jailbreak claim is made.
- **Unverified claims are marked:** VERIFIED = directly recomputed from inspected bytes. INFERRED = supported but not conclusive. NOT TESTED = not checked. UNKNOWN = evidence absent.

## 2. Named inputs and supporting artifacts

Repository inputs fetched from `origin/main` commit `045ef53` (saved under `.pz_tmp/task10_inputs/`):

| Named input / supporting artifact | Bytes | SHA-256 | Handling |
|---|---:|---|---|
| `reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md` | — | — | **ABSENT** in `origin/main` `045ef53`; branch **UNKNOWN** |
| `reports/artifact-identity-and-filesystem-gap/ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` | 42,357 | `b2103a8e592997ce0fadc915af39c663e73507782d5c2d6f37dc7eda0b48dba9` | Read in full; matches local root copy |
| `reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md` | 10,722 | `ef882f7d9a5d0d756962359a9f872b1958fa7e37e947d953cacfc16c4282769f` | Read in full; includes 2026-12-28 correction |
| `reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | Read in full |
| `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` | 7,195 | `eacfb31b676e1a9d6ef3dd1a8841d6c4301cb9ecd694b2529b0fbff210da9e47` | Read in full (cited by the identity report) |
| `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.zip` | 3,926 | `0323c35b8551eb5590ce987376ff963318db1aeef3e8c48a311da568ed5b37c2` | Contains same MD and `kip1_extraction_236.json` (2,307 B, `414473ea...20c0`) |
| `reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md` (cited by bsdsocket manifests) | 17,787 | `f198d65086f8d15c1a9d8892fd3ebecb3e2799b3496be1ff6c3b23a7a68c9ff2` | Corrected report; zip holds only old 17,231 B Markdown (`efab5521...9e`) |
| `reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md` (cited by Peer_WKC manifests) | 18,931 | `71eaf6fdcaf592df14ae929210582dd74e53f8dea547ce4d7f0db76bff3b90ca` | Section 2 hashes checked locally |
| `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` (Phase 1) | 21,051 | `dfbb3831672490bb6f3c4d360f856f8a0f8360b829dd4f05163f381a5b3ae219` | Hash matches section 2 of Phase 2 report |

Local manifests and supporting outputs recorded in `REPRODUCIBILITY_MANIFEST.tsv` (78 rows): `analysis/manifests/*.tsv`, `Firmware_23.6.0/*.csv`, `Firmware_23.6.0/README.md`, `analysis/certificate_analysis/applet_binaries/extraction_summary.tsv`, bsdsocket workspace TSV/log files, and peer/webkit symbol TSVs and disassembly files. All expected hashes match (see `REPRODUCIBILITY_CHECK.log`).

## 3. Source archive and container identity reconciliation

### 3.1 Source archive

| Item | Value | Status |
|---|---|---|
| Local archive path | `.pz_tmp/Firmware.23.6.0.zip` | AVAILABLE |
| Archive size | 340,509,800 bytes | recomputed |
| Archive SHA-256 | `aa65bbce3275d5501a4e0b887a13f9ae7ab153619929d9fafbc434e1a837583c` | recorded here; no prior archive hash exists in the named reports |
| Members | 238 files, 340,473,344 uncompressed bytes | recomputed |
| Member vs `23.6.0/*.nca` | **238/238 matched, 0 mismatched, 0 missing** | **VERIFIED** (local archive identity) |
| Package2 NCA member | `6fbeea3424c73f1d8d0415601b148157.nca`, 3,380,736 B, `6fbeea34...d889` | matches local raw NCA and `NCA_METADATA.csv` row 112 |

The ZIP is consistent with the local 23.6.0 NCA set and extracted tree. Its download origin (who obtained it and from where) cannot be proven from file bytes alone; the filename/context label is **INFERRED**, not authenticity.

### 3.2 Package2 NCA and extracted RomFS

| Artifact | Path | Bytes | SHA-256 | Recorded reference | Status |
|---|---|---:|---|---|---|
| Raw NCA | `23.6.0/6fbeea3424c73f1d8d0415601b148157.nca` | 3,380,736 | `6fbeea3424c73f1d8d0415601b1481570c43b49302f3a3b6e41549cd1ed6d889` | `NCA_METADATA.csv` row 112 (title `0100000000000819`, Data, RomFS, Standard crypto, hactool exit 0) | VERIFIED |
| Extracted RomFS `/nx/package2` | `Firmware_23.6.0/titles/0100000000000819/Data/6fbeea...nca/section0/nx/package2` | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` | `EXTRACTED_FILES_MANIFEST.csv` line 34745; `kip1_extraction_236.json` | VERIFIED |
| CNMT NCA | `23.6.0/900ec47620951fa5d189dda6ed71789f.cnmt.nca` | 3,584 | `900ec47620951fa5d189dda6ed71789f337d99491b581f185c7116fb8327ab4e` | `NCA_METADATA.csv`; CNMT `BootImagePackage_0100000000000819.cnmt` | VERIFIED |
| `/a/bct` | RomFS | 10,240 | `173efd4b5bd67ac0999cf9a5fe41419e84e0b007f307230b161988338a77046b` | `EXTRACTED_FILES_MANIFEST.csv` line 34741 | VERIFIED |
| `/a/package1` | RomFS | 192,416 | `5cb2e327227378fd534ade07982a6be98cccd9e6c8077e7d0f6e40ff52e0d4b6` | line 34742 | VERIFIED |
| `/nx/bct` | RomFS | 10,240 | `1759a2ee20236aaf6891f750647afc7533828a60e85a2343e899222ed49d2084` | line 34743 | VERIFIED |
| `/nx/package1` | RomFS | 193,600 | `995bfaf1c9acd14f79f0ef048f943331dbe5534e3feaed3bbf0043a4030b8f2e` | line 34744 | VERIFIED |

The raw `/nx/package2` contains no plaintext `PK21`, `INI1` or `KIP1` magic (checked in `tools/artifact_identity_check.py`, PASS), as expected for an encrypted image.

**Counter-evidence / do not confuse:** `23.6.0_plaintext_NCA_containers/6fbeea...nca.plaintext.nca` is a supplementary container (3,380,736 B, SHA-256 `c784b0cd3a9909007321b1d81d28b4640d5904045a3669d2f17b354c86853fd0`). It is **not** equal to the raw source NCA. `DECRYPTION_MANIFEST.csv` row 112 records it with `DECRYPTED_CONTENT_CHANGED=True, True`. The raw NCA hash above is the source-archive identity; the plaintext container is a separate derived artifact.

## 4. Package2 / INI1 / KIP1 reproduction (core result)

### 4.1 Method (mirrors local `tools/hactool-source/packages.c`)

1. Read the 2,888,192-byte `/nx/package2` image. Parse the 0x200-byte PK21 header. Try available `package2_key_xx` keys on the header region `0x100..0x1FF` with AES-128-CTR using `header[0x100:0x110]` as initial counter; accept the key that yields magic `PK21` (`0x31324B50`) at file offset `0x150`. Result: key generation **`0x16`**, magic confirmed at `0x150`.
2. Compute `package_size = ctr_dwords[0] ^ ctr_dwords[2] ^ ctr_dwords[3]` (hactool formula). Result: `2,888,192` = `0x200 + section_sizes[0]` (`0x2C1000`); file size equals package size.
3. Verify the header's SHA-256 for each encrypted section (hactool verifies over encrypted bytes before decryption). Result: section 0 hash **VALID**; sections 1-3 are zero length.
4. Decrypt section 0 with `section_ctrs[0]`. Since `section_sizes[1] == 0`, INI1 is embedded in the kernel section. Apply the hactool 17.0.0+ branch-to-rodata / kernel-map scan (`pk21_is_valid_kernel_map`). Result: **INI1 at section offset `0x8F000`**.
5. Parse INI1 header (`magic`, `size`, `num_processes`) and walk KIP1 entries sequentially from INI1 offset `0x10`. KIP1 blob size = `0x100 + sum(compressed_size[0..2])`. Hash each complete KIP1 blob with SHA-256.

No decrypted bytes were written to disk. Output: `PACKAGE2_KIP1_VERIFY_236.json` and `PACKAGE2_KIP1_VERIFY.log`.

### 4.2 Package2 header and INI1 results

| Field | Recomputed value | Reported value | Status |
|---|---|---|---|
| Package2 raw size / SHA-256 | 2,888,192 / `9c8f1ee8...afcc` | same | VERIFIED |
| PK21 magic at offset `0x150` | present after header decrypt | present at `0x150` | VERIFIED |
| Package2 key generation | `0x16` | `package2_key_16` (rev `0x16`) | VERIFIED |
| Header version bytes | `version_max=32`, `version_min=25` | version byte 32 | VERIFIED (`version_max` = 32) |
| Section 0 size / offset | `0x2C1000` / loaded at offset field `0x60000` | `0x2C1000` / entrypoint `0x60000` | VERIFIED |
| Section 0 encrypted hash | matches header `section_hashes[0]` | IVFC/body verified in report | VERIFIED |
| INI1 offset in section | `0x8F000` | `0x8F000` | VERIFIED |
| INI1 size | 2,274,092 (`0x22B32C`) | 2,274,092 (`0x22B32C`) | VERIFIED |
| INI1 SHA-256 | `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` | same | **VERIFIED (independently recomputed)** |
| INI1 process count | 7 | 7 | VERIFIED |
| KIP1 end offset in INI1 | `0x22B32C` equals INI1 size | same arithmetic | VERIFIED |

Note: the prior identity report could verify only the offset/size arithmetic because it did not decrypt the image. This task closes that gap for 23.6.0: INI1 and every KIP1 blob hash are now locally recomputed.

### 4.3 KIP1 entries (offsets are offsets inside INI1)

| # | Name | Title ID | Offset in INI1 | Size (bytes) | SHA-256 (recomputed) | Flags | Priority / core | Match to report |
|---:|---|---|---:|---:|---|---|---|---|
| 0 | `FS` (`fsp-srv`) | `0100000000000000` | `0x10` | 1,379,748 (`0x150DA4`) | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` | `0x7F` | 45 / 3 | **VERIFIED MATCH** |
| 1 | `Loader` | `0100000000000001` | `0x150DB4` | 161,648 (`0x27770`) | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` | `0x7F` | 49 / 3 | **VERIFIED MATCH** |
| 2 | `NCM` | `0100000000000002` | `0x178524` | 248,452 (`0x3CA84`) | `d324a29d982e0415b222f5ead7efa85746e602ea6eb5ff09b546f8a307a69768` | `0x7F` | 49 / 3 | **VERIFIED MATCH** |
| 3 | `ProcessMana` | `0100000000000003` | `0x1B4FA8` | 93,036 (`0x16B6C`) | `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e` | `0x7F` | 49 / 3 | **VERIFIED MATCH** |
| 4 | `sm` | `0100000000000004` | `0x1CBB14` | 38,648 (`0x96F8`) | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` | `0x7F` | 27 / 3 | **VERIFIED MATCH** |
| 5 | `spl` (`csrng`) | `0100000000000028` | `0x1D520C` | 69,908 (`0x11114`) | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` | `0x7F` | 27 / 3 | **VERIFIED MATCH** |
| 6 | `boot` | `0100000000000005` | `0x1E6320` | 282,636 (`0x4500C`) | `436e3015a13f21dc12b7b5047448d735508b03862e30f9d667579bca73431853` | `0x1F` | 27 / 3 | **VERIFIED MATCH** |

Offset checks: `0x10 + 0x150DA4 + 0x27770 + 0x3CA84 + 0x16B6C + 0x96F8 + 0x11114 + 0x4500C = 0x22B32C` (INI1 size). KIP1 magic (`0x3150494B`) is present at every entry start.

Segment metadata reconciliation (first three KIP1 section headers):

- `FS`: `.text` compressed `0x1041D4` = 1,065,428, decompressed `0x1E02A4`; `.rodata` compressed `0x36EA0` = 224,928, decompressed `0x685E4`; `.data` compressed `0x15C30` = 89,136, decompressed `0x1F558`. Matches `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md`.
- `spl`: `.text` compressed `0xD6D8` = 55,000, decompressed `0x181D8`; `.rodata` compressed `0x3170` = 12,656, decompressed `0x676C`; `.data` compressed `0x7CC` = 1,996, decompressed `0x20D0`. Matches the report.
- `boot` flags are `0x1F`, all other entries `0x7F`; matches the report.
- The report's `.bss` and stack values were not separately recomputed here (NOT TESTED; not required for hash identity).

### 4.4 Why `FS.kip1` and `spl.kip1` are found, not ABSENT

- `FS` (`0100000000000000`) and `spl` (`0100000000000028`) are **KIP1 system modules embedded in INI1 inside Package2**, loaded at boot; they are not installed as separate NCA titles in the NCA collection.
- Local check: `Firmware_23.6.0/titles/` has no directory for either title; `NCA_METADATA.csv` has no row for either title; `NCA_METADATA.csv` has 238 rows and the raw/plaintext NCA folders have 238 files each. `ARTIFACT_IDENTITY_CHECK.log`: `standalone title 0100000000000000: ABSENT`, `standalone title 0100000000000028: ABSENT`.
- Therefore "ABSENT" in prior reports means **ABSENT as standalone NCAs**, not absent from firmware. The Package2 extraction path above is the correct path, and it succeeds for both.
- The prior report's phrasing "fsp-srv and csrng have no server binary at any available build" is superseded for 23.6.0 by this reproduction. No static dispatch/handler claim for FS or spl is made here; their binaries are reproducible locally in memory, but they were not disassembled in this task.

### 4.5 PK21 header signature check (limited cryptographic authenticity)

`tools/pk21_signature_check.py` mirrors `rsa.c rsa2048_pss_verify` (e = 65537, SHA-256, MGF1-SHA256, salt 0x20) over the 0x100-byte region `0x100..0x1FF` with the signature at file offset `0`. Output (`PK21_SIGNATURE_CHECK.log`):

| Public modulus in `hactool-source/pki.c` | Modulus SHA-256 (public) | Verify result |
|---|---|---|
| modulus[0] (retail keyset fixed PK21 RSA key) | `6ac6a99c4bdeb9096446a2b70ee6dd3264b260e6c13849c488b30a3fee65e982` | **True (VALID)** |
| modulus[1] (other keyset fixed PK21 RSA key) | `45273f47ea413ed8684cb64f394739b3396034e329365926caa61d65a4be730d` | False |

This is a real cryptographic verification of the Package2 header signature under the fixed public key embedded in the local hactool source. It does **not** validate the NCA container signature chain, certificates or the rest of the firmware. Full Nintendo authenticity remains **UNVERIFIED**; this check is not console attribution.

## 5. Four identity layers (kept separate)

### 5.1 Archive identity - VERIFIED for local bytes

- ZIP -> `23.6.0/` NCA folder: 238/238 members byte-identical.
- `6fbeea...nca` -> `/nx/package2`: source NCA matches `NCA_METADATA.csv` row 112 and ZIP member; extracted package2 matches `EXTRACTED_FILES_MANIFEST.csv` line 34745.
- The local ZIP has no prior reference hash in the named reports; its hash is recorded in Section 3.1. That proves local consistency, not where the archive was downloaded from.

### 5.2 Internal build consistency - VERIFIED (BrowserDll/applets, PK21/INI1/KIP1)

| Build | Artifact | `buildinfo.dat` SHA-256 | Revision | Date | netfront | `nup_version` |
|---|---|---|---:|---|---|---|
| 23.6.0 | BrowserDll | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` | 56242 | 2026-11-25 22:49 | 3.31.19 / 0.31.5 | 23.6.0 |
| 23.6.0 | `systemWeb` | `e0b72d09df7d4d315005716a18e3865601764d6a88dbf9139e98a96024cc031e` | 56242 | 2026-11-25 22:45 | 3.31.19 / 0.31.5 | 23.6.0 |
| 23.6.0 | `openWeb` | `a61658d1f7c580c5e59750682dcfec1e4bb4a00638e90c0934ad049d2c97d1dd` | 56242 | 2026-11-25 22:40 | 3.31.19 / 0.31.5 | 23.6.0 |
| 23.5.0 | BrowserDll | `d55983cc268291846a48689633b9427e11e6ee16c38b80fe994de9698911d034` | 56238 | 2026-10-26 22:47 | 3.31.18 / 0.31.5 | 23.5.0 |
| 23.0.0 | BrowserDll | `57598e286250ad84074cb69a3cc300801ff2d4872ff32733afa86d3a1b6b6a03` | 55481 | 2026-08-21 11:50 | 3.31.11 / 0.31.2 | 23.0.0 |

- Buildinfo contents read directly from the files; revision/date/netfront/nup_version agree among BrowserDll and the two 23.6.0 applets.
- PK21 section hash, INI1 hash and all seven KIP1 hashes agree with the referenced extraction report; offset arithmetic closes.
- **Server binaries (`ns`, `ssl`, `bsdsocket`, `nifm`, `settings`, `ldn`) have no `buildinfo.dat` in the extracted 23.6.0 tree.** Only four `buildinfo.dat` files exist in `Firmware_23.6.0`: BrowserDll (`0100000000000803`), `LibAppletOff` (`010000000000100f`), `systemWeb`, `openWeb`. Their 23.6.0 label comes from the firmware extraction tree and title/CNMT, not an internal buildinfo comparison -> **INFERRED**, not independently build-stamped.
- Cross-version byte equality (from `ARTIFACT_IDENTITY_MATRIX.tsv` / `artifact_identity_check.py`): 23.6.0 `core_0` equals 23.5.0 `core_0` for all five BrowserDll modules; 23.6.0 `core_3` equals 23.5.0 `core_3` for four of five modules; only `core_3 webkit_wkc.nro` differs (34,684,928 -> 34,689,024 bytes, `fb7d856a...` -> `40cd225a...`). This is identity only, not semantic analysis.

### 5.3 Nintendo cryptographic authenticity - PARTIAL / UNVERIFIED overall

- PK21 header RSA-PSS signature: **VALID** under the fixed public modulus in hactool (Section 4.5).
- NCA container signature (`NCA3` signed header) and certificate chain (`NPXR`/ACID/cert store): **NOT TESTED**. Matching hashes, IVFC/PK21 section hashes and `buildinfo.dat` are integrity/consistency evidence, not vendor authenticity.
- Do not describe local hash matches as "authentic Nintendo firmware".

### 5.4 Physical-console attribution - UNKNOWN

- No console session log, device ID, system-version photo or console readout in the scoped inputs binds any of these artifacts to a specific console.
- The prior identity report notes that console probes survived on builds labeled 23.5.0 and 23.6.0, but the 23.6.0 label is not recorded inside those logs. Console firmware 23.6.0 remains an operator/directory label, not a device observation.

## 6. Dependency matrix: build-matched 23.6.0 artifacts needed for Tasks 1-9

Status keys: **AVAILABLE_VERIFIED** = present and SHA-256/size match recomputed/recorded; **AVAILABLE_REPRODUCED** = derived from verified Package2 in memory (binaries not committed); **MISSING**; **STALE_COVERAGE** = manifest exists but omits the 23.6.0 row; **NOT_TESTED**; **UNKNOWN**.

### 6.1 BrowserDll, WebKit and Peer_WKC

| Needed artifact | Exact 23.6.0 artifact | Title ID / origin | Status | Note |
|---|---|---|---|---|
| BrowserDll NRO set (10 files: 5 modules x core_0/core_3) | `BrowserDll/BrowserDll_23.6.0/nro/netfront/<core>/Default/<variant>/<module>.nro.lz4`; firmware copy under `Firmware_23.6.0/titles/0100000000000803/.../section0/nro/netfront/` | `0100000000000803` | **AVAILABLE_VERIFIED** | Container and decompressed hashes verified for all 30 files across versions; firmware copy equals `BrowserDll_23.6.0` copy. `23.6.0 core_3 webkit_wkc` hash `40cd225a...a40f3`; `peer_wkc` `c4426f6f...e8a` |
| WebKit/Peer manifest covering 23.6.0 | `analysis/webkit_peer/deep/binary_inventory.tsv` (4,217 B, `43b31164...2339`) | local analysis tree | **STALE_COVERAGE** | Contains only 23.0.0 (4 rows) and 23.5.0 (4 rows); no 23.6.0 rows. Hashes that exist are correct; coverage is stale |
| Peer_WKC Phase 2 supporting hashes | `symbols_23.0.0_core_3_peer_wkc.tsv` (`9b31d8a1...e05e`), `symbols_23.5.0_core_3_peer_wkc.tsv` (`6cb52f03...45e2`), `core_3_23.0.0_peer_wkc.disasm` (`8125aade...d01b`), `core_3_23.5.0_peer_wkc.disasm` (`0a5ca1a6...2cd`) | local analysis tree | **AVAILABLE_VERIFIED** | Match `PEER_WKC_LIFECYCLE_OWNERSHIP.md` section 2 |

### 6.2 Applets and clients

| Needed artifact | Exact 23.6.0 artifact (path under `Firmware_23.6.0/titles/`) | Title ID | Bytes / SHA-256 | Status |
|---|---|---|---|---|
| `systemWeb` main (compressed NSO0) | `0100000000001042_systemWeb/Program/2c500250...nca/section0/main` | `0100000000001042` | 7,020,545 / `e671165c...92234` | **AVAILABLE_VERIFIED** |
| `systemWeb` main.npdm | `.../section0/main.npdm` | `0100000000001042` | 1,552 / `821cf8f8...3e608` | **AVAILABLE_VERIFIED** |
| `systemWeb` buildinfo | `.../section1/buildinfo/buildinfo.dat` | `0100000000001042` | 129 / `e0b72d09...031e` | **AVAILABLE_VERIFIED** (rev 56242) |
| `openWeb` main (compressed NSO0) | `0100000000001043_openWeb/Program/61f91ae0...nca/section0/main` | `0100000000001043` | 7,007,154 / `73858093...04f73` | **AVAILABLE_VERIFIED** |
| `openWeb` main.npdm | `.../section0/main.npdm` | `0100000000001043` | 1,456 / `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` (not in named report) | **AVAILABLE_UNRECORDED** (present and hashed; see manifest TSV) |
| `openWeb` buildinfo | `.../section1/buildinfo/buildinfo.dat` | `0100000000001043` | 129 / `a61658d1...7d1dd` | **AVAILABLE_VERIFIED** (rev 56242) |
| 23.0.0 / 23.5.0 applet comparison binaries | `analysis/certificate_analysis/applet_binaries/<ver>/{systemWeb,openWeb}/{exefs/main,exefs/main.npdm,decompressed/main.nso,decompressed/main_text.elf}` | `...1042` / `...1043` | all 16 files match recorded hashes | **AVAILABLE_VERIFIED** (carried-forward hashes from IPC report re-verified locally) |

### 6.3 Servers required by the named IPC/bsdsocket/nifm/ldn work

| Service (title dir) | Title ID | `main` bytes / SHA-256 | `main.npdm` bytes / SHA-256 | Status |
|---|---|---|---|---|
| `ns` (`010000000000001f_ns`) | `010000000000001f` | 1,880,527 / `9bbbd013...adb36` | 1,708 / `0887d28d...4fd1` | **AVAILABLE_VERIFIED** |
| `ssl` (`0100000000000024_ssl`) | `0100000000000024` | 2,103,370 / `d6b72fa6...d14b` | 1,096 / `507d33e0...aefc` | **AVAILABLE_VERIFIED** |
| `bsdsocket` (`0100000000000012_bsdsocket`) | `0100000000000012` | 935,108 / `f1be57c1...59361` | 1,196 / `802d4487...dfe1` | **AVAILABLE_VERIFIED**; NCA `23.6.0/13e72855...nca` 943,616 / `13e72855...2b14` also verified |
| `nifm` (`010000000000000f_nifm`) | `010000000000000f` | 653,260 / `c149c8dd...b7eca` | 1,288 / `24687d07...5dd2` | **AVAILABLE_VERIFIED** |
| `settings` (`0100000000000009_settings`) | `0100000000000009` | 293,878 / `aff514ad...8872` | 1,000 / `6955d62d...d15c` | **AVAILABLE_VERIFIED** |
| `ldn` (`0100000000000018_ldn`) | `0100000000000018` | 549,522 / `e11fbc98...4436` | 1,160 / `655faa8c...d79` | **AVAILABLE_VERIFIED** |

- Server `main`/`main.npdm` files are present and match `IPC_SERVER_DISPATCH_DECODE.md` section 2.2.
- Server `buildinfo.dat`: **MISSING** for all six server titles (no such file in their extracted Program sections).
- 23.0.0 and 23.5.0 server binaries: **MISSING** (no 23.0.0/23.5.0 extracted server tree in scope). Cross-build server command stability remains **UNKNOWN**.
- The other servers among the reported 39/45 resolved ACL services are **not individually enumerated** in the named inputs; this task does not guess them. Status before individual enumeration: **UNKNOWN**.

### 6.4 Embedded Package2 KIP1 components

| Component | Title ID | Exact source path (23.6.0) | Status | Note |
|---|---|---|---|---|
| `FS.kip1` (`fsp-srv`) | `0100000000000000` | `Firmware_23.6.0/titles/0100000000000819/Data/6fbeea...nca/section0/nx/package2` -> decrypted section 0 offset `0x8F000` + `0x10` | **AVAILABLE_REPRODUCED** | 1,379,748 B, `f4800749...dd45`; no standalone NCA (by design) |
| `spl.kip1` (`csrng`) | `0100000000000028` | same Package2 -> INI1 offset `0x1D520C` | **AVAILABLE_REPRODUCED** | 69,908 B, `1ad1131e...07e5`; no standalone NCA (by design) |
| `Loader` / `NCM` / `ProcessMana` / `sm` / `boot` KIP1 | `...0001`, `...0002`, `...0003`, `...0004`, `...0005` | same INI1 | **AVAILABLE_REPRODUCED** | Hashes in Section 4.3; not audited in this task |
| Kernel region before INI1 (decrypted section 0 bytes `0x0..0x8F000`) | n/a | same Package2 | **NOT_TESTED** | PK21 section 0 hash/hash chain verified, but kernel region alone was not separated or hashed |

### 6.5 Cross-build comparison items

| Item | 23.0.0 | 23.5.0 | 23.6.0 | Status |
|---|---|---|---|---|
| Raw NCA set | `Firmware/` 238 NCAs | `Firmware-2/` 238 NCAs | `23.6.0/` 238 NCAs | raw sets **AVAILABLE** |
| Package2 NCA / `/nx/package2` / INI1 / KIP1 hashes | **MISSING** | **MISSING** | **VERIFIED** (this task) | 23.0.0/23.5.0 **UNKNOWN** |
| Applet binaries | present, verified | present, verified | present, verified | **AVAILABLE_VERIFIED** |
| Server binaries | **MISSING** | **MISSING** | present, verified (6 named) | older builds **MISSING** |
| Authentic Nintendo signature chain | NOT TESTED | NOT TESTED | PK21 header VALID; NCA chain NOT TESTED | **UNVERIFIED** |
| Physical-console attribution | UNKNOWN | UNKNOWN | UNKNOWN | **UNKNOWN** |

### 6.6 Stale-hash / carried-forward distinction

- **Stale hash (wrong expected value):** none found. Every inspected file whose expected value is recorded matched (78 manifest rows, `CHECKS: PASS`).
- **Stale coverage:** `analysis/webkit_peer/deep/binary_inventory.tsv` has only 23.0.0/23.5.0 rows; it does not cover 23.6.0 even though the 23.6.0 NROs are now present.
- **Old report inside ZIP:** `IPC_BSDSOCKET_DISPATCH_DECODE.zip` contains only the 17,231-byte old Markdown (`efab5521...9e`), not the corrected 17,787-byte report (`f198d650...ff2`). This is a packaging mismatch, not a firmware hash mismatch.
- **Carried-forward and now local-verified:** 23.0.0/23.5.0 applet hashes from `IPC_SERVER_DISPATCH_DECODE.md` section 2.1 were re-hashed locally and match. 23.6.0 KIP1/INI1 hashes that were report-only in `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` are now locally recomputed.
- **Carried-forward and still not independently verified:** none of the 23.6.0 KIP1 hashes remain in that state. The 39/45 server inventory and four unresolved ACL service names remain as stated in the prior report (names not enumerated in named inputs -> **UNKNOWN**).

## 7. Reproducible extraction and verification procedure (no keys or firmware published)

Prerequisites: owner-held local firmware tree and local key file; Python 3; `pycryptodome` (only the native AES-ECB primitive is used; CTR is built on ECB because the local application-control policy blocked the `_raw_ctr` native module); `lz4` for `artifact_identity_check.py`. Keys never leave memory and are never printed.

Commands (run from repository root; replace paths with the owner's local paths):

```bash
# 1. Inventory, counts, NRO/applet/manifest identity
python tools/artifact_identity_check.py > ARTIFACT_IDENTITY_CHECK.log

# 2. Archive/container/server/applet/source-NCA reconciliation
python tools/task10_reproducibility_check.py > REPRODUCIBILITY_CHECK.log
#    outputs REPRODUCIBILITY_MANIFEST.tsv (78 rows)

# 3. Package2 header/body decrypt in memory + INI1/KIP1 hash recomputation
python tools/package2_kip1_verify.py \
  "<SWITCH_ROOT>/Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2" \
  "<LOCAL_KEY_FILE>" PACKAGE2_KIP1_VERIFY_236.json > PACKAGE2_KIP1_VERIFY.log

# 4. PK21 header RSA-PSS signature check with hactool public modulus
python tools/pk21_signature_check.py \
  "<SWITCH_ROOT>/Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2" \
  "<SWITCH_ROOT>/tools/hactool-source/pki.c" | tee PK21_SIGNATURE_CHECK.log
```

Optional local analysis copies (not committed, not published): if the owner needs `FS.kip1` / `spl.kip1` for static analysis, slice the verified Package2/INI1 bytes at the exact offsets and sizes in Section 4.3 into an analysis store outside the repository, then recompute SHA-256 and compare with the table. Do not commit binaries, keys or certificates.

Stop conditions followed: absent named input (`FIRMWARE_236_ARTIFACT_PROVENANCE.md`) -> branch marked UNKNOWN, no substitute; keys absent -> decryption branch would stop; mismatched hash -> reported as failure, not hidden. No console or destructive testing.

## 8. Missing, unknown, and counter-evidence summary

- **Missing named input:** `reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md` is absent from `origin/main` `045ef53` and local clone HEAD `9beb02d` -> **UNKNOWN**.
- **Missing cross-build data:** 23.0.0/23.5.0 Package2/INI1/KIP1 hashes; 23.0.0/23.5.0 server binaries; kernel region hash for all builds; server `buildinfo.dat`.
- **Not tested:** NCA signature chain and certificate validation; NCA3 header signature verification; KIP1 `.bss`/stack metadata reconciliation per report; static disassembly of `FS.kip1`/`spl.kip1`; 39/45 server enumeration beyond the six named services; runtime/console behavior.
- **Unknown:** physical-console attribution for all artifacts; four unresolved ACL service names (not enumerated in named inputs); 23.0.0/23.5.0 KIP1 contents; download origin of the local ZIP; sibling Package2 variants (`010000000000081a/081b/081c`) contents.
- **Counter-evidence / corrections applied:**
  - "fsp-srv and csrng absent at every build" means absent as **standalone NCAs**; they are present as `FS.kip1`/`spl.kip1` in INI1 inside Package2 title `0100000000000819`. Reproduced here.
  - Prior "KIP1 hashes report-only" limitation is closed for 23.6.0; all seven hashes and INI1 hash now recomputed and match.
  - Plaintext NCA container hash differs from raw NCA hash; it is a derived artifact, not the source container.
  - 23.6.0 "build-matched server" labels are not proven by `buildinfo.dat` for servers; use the firmware tree/CNMT label and say so.
  - `binary_inventory.tsv` is stale for 23.6.0 coverage; do not use it as a complete 23.6.0 WebKit/Peer manifest.
  - ZIP-level archive hash has no independent external reference; archive identity is proven only relative to the local NCA set and manifests.
- **No vulnerability claim:** nothing in this task proves a crash, exploit, privilege escalation or jailbreak. No console was touched.

## 9. Supporting outputs

| File | Purpose |
|---|---|
| `tools/package2_kip1_verify.py` | In-memory PK21/INI1/KIP1 verifier; prints only sizes/hashes/metadata |
| `PACKAGE2_KIP1_VERIFY_236.json` / `PACKAGE2_KIP1_VERIFY.log` | Recomputed Package2/INI1/KIP1 identity |
| `tools/pk21_signature_check.py` / `PK21_SIGNATURE_CHECK.log` | PK21 header RSA-PSS check with public hactool modulus |
| `tools/task10_reproducibility_check.py` / `REPRODUCIBILITY_CHECK.log` | Archive/container/server/applet/manifest reconciliation |
| `REPRODUCIBILITY_MANIFEST.tsv` | 78-row size/SHA-256/status manifest |
| `tools/artifact_identity_check.py` / `ARTIFACT_IDENTITY_CHECK.log` / `ARTIFACT_IDENTITY_MATRIX.tsv` | Existing identity checker re-run (PASS) |
| `.pz_tmp/task10_inputs/` | Fetched named reports/archives (input copies) |

## 10. Self-review checklist

| Requirement | Status | Evidence |
|---|---|---|
| Work only from exact named reports/artifacts; absent input -> stop branch, mark UNKNOWN; no substitute | **DONE** | Section 2; `FIRMWARE_236_ARTIFACT_PROVENANCE.md` absent -> UNKNOWN; no substitute |
| Record artifact filename, build label, byte size and SHA-256 whenever available | **DONE** | Sections 2-4, 6; `REPRODUCIBILITY_MANIFEST.tsv` (78 rows); `PACKAGE2_KIP1_VERIFY_236.json` |
| Separate archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | **DONE** | Section 5 (four subsections) and verdict table |
| State address convention for every address; do not mix | **DONE** | Section 1: file/container offsets only; no ELF/NRO/NSO VA used |
| Cite report section, path, hash, test or log for material claims | **DONE** | Every table/section cites report path, manifest row, script output or log |
| Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Sections 1, 5, 6.6, 8 |
| Task 1: reconcile exact source archive/container identity, Package2 identity, INI1 contents, KIP1 identities | **DONE** | Sections 3-4; 238/238 ZIP members; NCA + package2 + CNMT + siblings; INI1 hash; 7 KIP1 hashes |
| Task 2: demonstrate `FS.kip1` and `spl.kip1` extraction path from Package2/INI1; do not label embedded components ABSENT | **DONE** | Section 4.1, 4.3, 4.4; offsets `0x10` and `0x1D520C`; hashes match; standalone NCA absence explained |
| Task 3: recompute file sizes and SHA-256 for each available input/output and compare to recorded manifests | **DONE** | `REPRODUCIBILITY_CHECK.log`: PASS; 78 rows; all expected values match; 0 stale hashes |
| Task 4: separate archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | **DONE** | Section 5; PK21 signature VALID, NCA chain NOT TESTED, console UNKNOWN |
| Task 5: identify exact build-matched 23.6.0 server, BrowserDll, applet and client artifacts for Tasks 1-9; distinguish available, missing, stale-hash, carried-forward | **DONE** | Section 6 dependency matrix; stale coverage and old-report ZIP flagged; carried-forward applet hashes re-verified |
| Task 6: reproducible extraction/verification manifest and dependency matrix; no keys/secrets/copyrighted contents | **DONE** | Section 7 commands; `PACKAGE2_KIP1_VERIFY_236.json`, `REPRODUCIBILITY_MANIFEST.tsv`; no key bytes or firmware blobs in outputs |
| Required output `FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md` with plain-language summary and self-review | **DONE** | This file; summary at top; this checklist |
| Verdict matches evidence; no defect/bug/jailbreak claim without proof; use PARTIAL/UNKNOWN when evidence is missing | **DONE** | Primary verdict `PACKAGE2_COMPONENTS_REPRODUCED`; sub-verdicts partial/unknown; no vulnerability claim |
| Verify every address/hash/count/instruction against actual binary/files; state what was not analyzed | **DONE** | Hashes recomputed with `package2_kip1_verify.py` and `task10_reproducibility_check.py`; bss/stack, signature chain, disassembly marked NOT TESTED |
| Fix anything wrong or missing that can still be fixed; list unfixable gaps openly | **DONE** | Corrected report-only KIP1 hashes for 23.6.0; listed unfixable gaps in Section 8 |

**Self-review conclusion:** Checklist is DONE for all task items. The primary verdict `PACKAGE2_COMPONENTS_REPRODUCED` is supported by independently recomputed INI1 and KIP1 hashes from the 23.6.0 Package2 image, plus verified ZIP/NCA/extracted-tree identity and a valid PK21 header signature. Full provenance remains partial because NCA certificate-chain authenticity, physical-console attribution, cross-build 23.0.0/23.5.0 KIP1 hashes, server `buildinfo.dat`, and the absent named input are still missing. Those gaps are stated openly rather than hidden.

