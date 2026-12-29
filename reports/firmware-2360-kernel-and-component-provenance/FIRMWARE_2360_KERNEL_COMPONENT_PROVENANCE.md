# FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE

Date: 2026-12-29
Scope: owner-held Nintendo Switch firmware 23.6.0 `BootImagePackage` / `BootImagePackageSafe` artifacts: Package2, kernel region, INI1 and every KIP1 component.
**Status: COMPLETE for the four locally present 23.6.0 Package2 variants.** All listed hashes were recomputed locally. Nintendo signature/certificate authenticity and physical-console attribution were **NOT CHECKED**. The three named input reports are **ABSENT** (Section 0).

---

## 0. Input availability (checked first)

All three canonical input paths are absent. I did not substitute a similarly named file.

| Named canonical path | Present? | Check |
|---|---|---|
| `reports/firmware-2360-component-hash-registry/FIRMWARE_2360_COMPONENT_HASH_REGISTRY.md` | **ABSENT** | `read_files` returned `[FILE_DOES_NOT_EXIST]`; no `reports/` directory exists in the workspace (`ls reports` -> "No such file or directory"). |
| `reports/firmware-236-package2-component-reproducibility/FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md` | **ABSENT** | same checks. |
| `reports/ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | **ABSENT** | same checks. |

**Dependent branch stopped:** I cannot confirm what the absent Phase 4 registry wrote, which hash abbreviations it used, or exactly how it marked the kernel region as unseparated. I did not quote or reconstruct those reports.

**Branch completed from owner-held artifacts:** the task also asks to complete the registry from owner-held 23.6.0 artifacts only. Those artifacts are present locally. I recomputed every value below from the local files and labelled the source of every value. No value in this report is copied from an absent report, and no artifact from another firmware version was used.

---

## 1. Conventions and scope limits

### 1.1 Offset conventions (never mixed)

| Tag | Meaning |
|---|---|
| **Package2 file offset** | Byte offset from byte 0 of the saved `nx/package2` artifact (the ciphertext-as-saved file extracted under `Firmware_23.6.0/titles/.../section0/nx/package2`). |
| **Decrypted view indices** | After in-memory PK21 decryption, the PK21 header and section bytes keep the same byte indices as the Package2 file offsets. This view exists in memory only. |
| **Kernel-region offset** | Byte offset from byte 0 of the decrypted Package2 section[0] (the kernel region). |
| **INI1 offset** | Byte offset from byte 0 of the INI1 region. |
| **KIP1 offset** | Byte offset from byte 0 of one KIP1 component (used for that component's internal sections in the manifest). |

No ELF VMA, NRO VA, NSO VMA, KIP1 address-space offset or virtual load address is used as a byte-range convention. Header `section_offsets` fields are reported only as header fields, not as file offsets.

### 1.2 What the local 23.6.0 tree contains

The local `Firmware_23.6.0/titles` tree contains **four** BootImagePackage title artifacts, not one:

- `0100000000000819` — `BootImagePackage` (CNMT file `BootImagePackage_0100000000000819.cnmt`)
- `010000000000081a` — `BootImagePackageSafe` (CNMT file `BootImagePackageSafe_010000000000081a.cnmt`)
- `010000000000081b` — `BootImagePackage` (CNMT file `BootImagePackage_010000000000081b.cnmt`)
- `010000000000081c` — `BootImagePackageSafe` (CNMT file `BootImagePackageSafe_010000000000081c.cnmt`)

Each has its own NCA, Package2, kernel region, INI1 and KIP1 set. This report lists all four separately. Which title is active on a real console, and why two normal/safe pairs exist, is **UNKNOWN / NOT TESTED**; I make no claim that one pair is the "primary" 23.6.0 Package2.

### 1.3 Rules followed

- Owner-held local 23.6.0 artifacts only; no network access.
- No firmware decryption key value is printed or written. The local `prod.keys` file was read into memory only to select a matching package2 key by PK21 magic. The manifest and logs record no key values. Debug key selection by key slot name was removed from the final scripts/logs.
- No firmware bytes are written by the new scripts. Only metadata (paths, sizes, offsets, names, hashes) is written. All decrypted Package2/kernel/INI1/KIP1 views are in memory only.
- No vulnerability, exploit, privilege escalation or jailbreak claim. This is a provenance and integrity-of-local-artifacts report.

---

## 2. Method, tools and supporting files

### 2.1 Method

1. Hash the saved artifacts with SHA-256: original NCA, plaintext NCA container, CNMT, extracted `nx/package2`.
2. Verify the CNMT contains the NCA SHA-256, and that the plaintext NCA container contains the byte-identical saved `nx/package2` slice.
3. Decrypt the PK21 header and section 0 in memory with AES-128-CTR using the local package2 key that produces the PK21 magic. Check PK21 header magic and size consistency. Compare the PK21 header `section_hashes` with the encrypted section bytes. Decrypt section 0 and record its plaintext SHA-256 separately.
4. Find the kernel map using the layout and validation logic in `tools/hactool-source/packages.c` (`pk21_process`, `pk21_is_valid_kernel_map`): branch-to-rodata form from the first kernel word `0x1401dc00` -> branch target `0x77000`; scan `0x77000`..`0x78000`; adjusted fields add the map offset. Verify INI1 magic at `ini1_start`.
5. Verify INI1 header (`magic`, `size`, `num_processes`) and parse all KIP1 components using the layout in `tools/hactool-source/kip.h` (`0x100` header + compressed sizes of sections 0..2). Verify each KIP1 magic and that `0x10 + sum(KIP1 sizes) == INI1 size`.
6. Hash each KIP1 component slice as stored in the decrypted INI1.

### 2.2 Tool versions

From `firmware_2360_provenance/firmware_2360_kernel_component_manifest.json`:

- Runtime: Bun `1.4.2` (report `process.versions.node` compatibility value `26.3.0`), platform `win32`, arch `x64`.
- Crypto: `node:crypto` `createDecipheriv("aes-128-ctr")` and `createHash("sha256")` (OpenSSL reported `1.1.0`).
- External `hactool` binary: **not executed**. The local `tools/hactool-source/hactool` is a Mach-O arm64 binary and cannot run on this host (`Exec format error`). Its source files `packages.c`, `packages.h`, `kip.c`, `kip.h` were read only as a format reference.
- `python3` was not available on this host; all verification scripts are Bun/JavaScript.
- OS shell used: Git Bash on Windows.

### 2.3 Supporting scripts and logs (in this workspace)

| File | Size (bytes) | SHA-256 | Purpose |
|---|---:|---|---|
| `firmware_2360_provenance/extract_manifest.mjs` | 17,478 | `9255273aaf8a68cbca8ce57fdecbbb10273538eb68024a84f72929ac5325e418` | Reproducible extraction and manifest generator. Writes metadata only. |
| `firmware_2360_provenance/extract_manifest.txt` | 9,352 | `ad3f100b3857f70ff57225492f375ae3062389dd4e8c83bf5e2eecd13d50fa63` | Full run log of the above. |
| `firmware_2360_provenance/firmware_2360_kernel_component_manifest.json` | 88,630 | `7082bca024ffa5123ea0995abfb1f70cd9c43424e5b7bbf2c4f6880d970ccbe8` | Machine-readable manifest: all paths, sizes, offsets, hashes, KIP1 headers and section geometry. No firmware bytes and no key values. |
| `firmware_2360_provenance/chain_verify.mjs` | 2,944 | `9c0159e801404da917563d89487220575abf22fbdaed72778f8f783ce8775cef` | CNMT/NCA/plaintext NCA/package2 chain check. |
| `firmware_2360_provenance/chain_verify.txt` | 4,700 | `11724ce88b7757df0174a8fe13ffebc52c81bf5d047f8b7fc0f05c4aa7e7361e` | Output of `chain_verify.mjs`. |
| `firmware_2360_provenance/gen_tables.mjs` | 4,463 | `2270a1e8722cf44911da2a20d69588ed3e0da0f88597fe03345461f38b3e4a35` | Renders the tables in this report from the manifest. |
| `firmware_2360_provenance/tables.md` | 13,523 | `f1a1108f1b1667b92396b93ebc7b6b9543203f007e902c73a57a3b01a570d7d0` | Rendered tables (same content as Sections 3–6). |

Reproduction: from `firmware_2360_provenance/`, run `"$FREEBUFF_BUN" extract_manifest.mjs > extract_manifest.txt` and `"$FREEBUFF_BUN" chain_verify.mjs > chain_verify.txt`. The script expects the local tree at `C:/Users/ISS/Documents/firmware switch/switch/switch`.

---

## 3. Saved artifacts and top-level hash chain

All SHA-256 values below are full 64-character values recomputed locally by `extract_manifest.mjs` and `chain_verify.mjs`. Paths are shortened here to the title-relative suffix; full paths are in the manifest JSON.

### 3.1 Original NCA, CNMT, plaintext NCA container and saved package2

| Title ID | Variant | NCA size (bytes) | Original NCA SHA-256 | CNMT size / SHA-256 | CNMT -> NCA hash check | Plaintext NCA container size / SHA-256 | Saved `nx/package2` size / SHA-256 | Package2 offset in plaintext NCA container |
|---|---|---:|---|---|---|---:|---|---|
| `0100000000000819` | BootImagePackage | 3,380,736 | `6fbeea3424c73f1d8d0415601b1481570c43b49302f3a3b6e41549cd1ed6d889` | 120 B / `e27a56435817ec4522f7da18ee8ca75c892894e061e5ae91a32e406cba3aed13` | PASS at CNMT file offset `0x20` | 3,380,736 B / `c784b0cd3a9909007321b1d81d28b4640d5904045a3669d2f17b354c86853fd0` | 2,888,192 B / `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` | `0x781e0` |
| `010000000000081a` | BootImagePackageSafe | 4,212,224 | `777b3d9cbae5afedae02ffa3ffe2753b3c3ec6f1f9579f6cb2d6c0ea733c5ae1` | 120 B / `0a942b2fbcc0388d68250e73875c64ff6d9842e62232b275d8cd0131ddd0ff41` | PASS at CNMT file offset `0x20` | 4,212,224 B / `392dc1c321e2f0fff78102da1fef2ccfb67ecb8799fdcf7dbf4e296cb421e05f` | 3,719,680 B / `505f2dfcd429ecc41199bbe4e30096dd296785cab52c09df8a5a7ae83e2eda1e` | `0x781e0` |
| `010000000000081b` | BootImagePackage | 3,417,600 | `6066969ccf80a9200910b6f0dfedaa9260dc5794e7160d28bd6bc30e18add007` | 120 B / `05dd08c5860cd31437cf8ae890f49eb014ecc4a84150f680a9c926cfce1ce1f9` | PASS at CNMT file offset `0x20` | 3,417,600 B / `e3a5ee3e829d0437dc88c80b6c64eb01f5a152d4f958ef1d8d03856856301752` | 2,925,056 B / `7fb9d86374c59f583c0862a2fcf4a083b7fab6f1b70afdfecb7aa19bc29d6968` | `0x781e0` |
| `010000000000081c` | BootImagePackageSafe | 4,249,088 | `24e2c7a0577cb7e8adec925e9de63bdf182807f2e14460351e8698a5149d76d8` | 120 B / `2b9ad764b39967b8ef46ab58088b0104e4be7efa7da269952416de57ab03995b` | PASS at CNMT file offset `0x20` | 4,249,088 B / `5b414fdd1d92bdae51a5293763e808a2bbfff938801806a4ce74b26014e49580` | 3,756,544 B / `f9160a32b549f9bcbf056e0742ba5d75fd9686950aa2b35224cd36baa1eff98c` | `0x781e0` |

Saved artifact paths (`<ID>` is the title ID and `<NCAPREFIX>` is the NCA filename prefix above):

- Original NCA: `23.6.0/<NCAPREFIX>.nca`
- Plaintext NCA container: `23.6.0_plaintext_NCA_containers/<NCAPREFIX>.nca.plaintext.nca`
- CNMT: `Firmware_23.6.0/titles/<ID>/Meta/<cnmt-hash>.cnmt.nca/section0/<variant>_<ID>.cnmt`
- Saved package2: `Firmware_23.6.0/titles/<ID>/Data/<NCAPREFIX>.nca/section0/nx/package2`

### 3.2 Top-level checks

| Check | Result | Evidence |
|---|---|---|
| NCA filename prefix equals first 32 hex characters of NCA SHA-256 | PASS for all 4 | `extract_manifest.txt` lines "NCA ..."; `chain_verify.txt` |
| CNMT contains full NCA SHA-256 at CNMT file offset `0x20` | PASS for all 4 | `chain_verify.txt`; manifest `cnmt.nca_sha256_offset_in_cnmt = 32`, `nca_hash_match = true` |
| Plaintext NCA container contains byte-identical saved `nx/package2` | PASS for all 4 at file offset `0x781e0` (`0x781e0`..`0x781e0 + package2 size`) | `chain_verify.txt` |
| Plaintext NCA container size equals original NCA size | PASS for all 4 | Section 3.1 |
| Plaintext NCA container is a valid decryption of the original NCA | **NOT VERIFIED independently**; only byte-identical containment of `nx/package2` was checked. The conversion tool/log was not re-run. | `chain_verify.txt`; Section 10 |

---

## 4. Package2, kernel region and INI1

### 4.1 PK21 header (common values observed in all four)

All four saved package2 files are encrypted at the Package2 layer: the first `0x100` bytes (signature area) are non-zero and the raw word at Package2 file offset `0x150` is not `PK21`. In-memory AES-128-CTR decryption with a matching local package2 key produced the PK21 magic `0x31324b50` in all four. Key values are not recorded.

| PK21 header field (decrypted view) | Value in all four |
|---|---|
| `magic` | `0x31324b50` (`PK21`) |
| `base_offset` | `0x00060000` |
| header `0x58` field | `0x00000000` |
| `version_max` / `version_min` | `0x20` / `0x19` |
| header `0x5e` field | `0x0000` |
| section 0 size / field `0x70` | per artifact (Section 4.2); offset field `0x00060000` |
| section 1 size, section 2 size, section 3 size | `0` in all four (`INI1` is embedded in section 0) |
| `package_size` check | `package_size == 0x200 + section[0] size == file size` PASS in all four |
| `section[0]` header hash vs SHA-256 of encrypted section bytes | PASS in all four (Section 4.2) |

Note: the PK21 header `section_hashes[0]` matches the SHA-256 of the **encrypted** section bytes. The SHA-256 of the decrypted kernel region is a different value and is listed separately below. This matches the hash-before-decrypt order in the local `hactool-source/packages.c` reference; the match itself was computed by this script.

### 4.2 Package2, kernel region and INI1 ranges and full SHA-256

| Title ID / Variant | Package2 file range / size | Kernel region (Package2 section 0) Package2 file range / size | Kernel region SHA-256, decrypted (in memory) | Kernel region SHA-256, encrypted = PK21 header section hash | INI1 kernel-region offset | INI1 Package2 file range / size | INI1 SHA-256, decrypted (in memory) |
|---|---|---|---|---|---|---|---|
| `0100000000000819` BootImagePackage | `0x0`..`0x2c1200` / 2,888,192 | `0x200`..`0x2c1200` / 2,887,680 | `d63fc451ae39c9e164fd12f711f894f55117d9f0f088e572df3102e6240c7131` | `039c21361a21070c7ea2aad345d8e66683c85d117cccabff871517333181ff7f` | `0x8f000` | `0x8f200`..`0x2ba52c` / 2,274,092 | `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` |
| `010000000000081a` BootImagePackageSafe | `0x0`..`0x38c200` / 3,719,680 | `0x200`..`0x38c200` / 3,719,168 | `f3516ff1f0998092e62029c1101dcbf61187cb946dbc51104c735cd5e7ddca25` | `a80d632de8629866ba4fd88c42817fb84d6117f91095bac2baf22bcba995229e` | `0x8f000` | `0x8f200`..`0x385914` / 3,106,580 | `3b11ac97a083dd3fbc8652f0bd07aafdf69763e6bd82184791f8ac219b5ca9d2` |
| `010000000000081b` BootImagePackage | `0x0`..`0x2ca200` / 2,925,056 | `0x200`..`0x2ca200` / 2,924,544 | `6e95b960ff5a590ed9c2d104b0f48fc483eaaa60e60c649e49d316d30808aaf0` | `0e08a0fd1304956e58af6f7a8e2a2c5bf020089d4b13ac81d56fb9e8e2e25ff1` | `0x8f000` | `0x8f200`..`0x2c3ad0` / 2,312,400 | `b3a8e2257269de137d13399782ebb7957e4eaa134fa13583f1b80c4e7ab9cb3e` |
| `010000000000081c` BootImagePackageSafe | `0x0`..`0x395200` / 3,756,544 | `0x200`..`0x395200` / 3,756,032 | `0b98ccab5c525a7f710bf95414a566ed78d350898b5509a092cf230ba5742b50` | `15b9b938af35985d3bcd5611309ad287b0b3aa7dd3e6a6e7e27c14050e9e8d9a` | `0x8f000` | `0x8f200`..`0x38ef1c` / 3,144,988 | `241e1792368ba4e39c0298f3ecaa2d12eae60bbd5ccb0c128c7dcd80d7cf7310` |

Definitions used in this table:

- **Package2**: the full saved `nx/package2` file, Package2 file offsets `0x0`..file size. Its SHA-256 is in Section 3.1.
- **Kernel region**: the decrypted Package2 section[0], at Package2 file offsets `0x200`..`0x200 + section0 size` (same indices in the in-memory decrypted view). It contains the kernel image, zero-filled BSS and the embedded INI1 region.
- **INI1**: the INI1 region embedded inside kernel section[0]. Kernel-region offset `0x8f000`, Package2 file offset `0x8f200` (`0x200 + 0x8f000`), size from the INI1 header. Its `size` field equals the region size in all four (`PASS`). INI1 magic `0x31494e49` `PASS`; `num_processes` = 7 (0819, 081b) or 10 (081a, 081c).
- **In-memory PK21-decrypted Package2 full-image SHA-256** (metadata distinction; not saved): `72f00df98e99a25fe6da4f1a4c82c82592fa5dbc4ade0c503cf6ae43d57b74ba` (0819), `a999f77dd4be6fda40b6e62efde032d5f33440225f1cac2acca0cf0207ef4e61` (081a), `462361aeb585f9180f2832eb2f1c8392494fcfe66e89981e26d01217e85703f1` (081b), `9c4dfbe941630a36d1bf743295ec7c53b7a2bc78e8033c75a17cb47085a0d5bf` (081c). These values exist only for the in-memory view.

---

## 5. Kernel map and kernel subregions

### 5.1 Kernel map

All four artifacts have the same kernel-map position and values. The kernel region starts with word `0x1401dc00` (branch to kernel-region offset `0x77000`). A valid map was found at **kernel-region offset `0x771e8`**. Raw fields are relative to the map location; the adjusted value adds `0x771e8` modulo 2^32 (the local `hactool-source/packages.c` validation uses this adjustment).

| Field | Raw u32 | Adjusted kernel-region offset |
|---|---|---|
| `text_start_offset` | `0xfff88e18` | `0x00000000` |
| `text_end_offset` | `0xfffffe18` | `0x00077000` |
| `rodata_start_offset` | `0xfffffe18` | `0x00077000` |
| `rodata_end_offset` | `0x00003e18` | `0x0007b000` |
| `data_start_offset` | `0x00003e18` | `0x0007b000` |
| `data_end_offset` | `0x00004188` | `0x0007b370` |
| `bss_start_offset` | `0x00004218` | `0x0007b400` |
| `bss_end_offset` | `0x00017e18` | `0x0008f000` |
| `ini1_start_offset` | `0x00017e18` | `0x0008f000` |
| `dynamic_offset` | `0x00003068` | `0x0007a250` |
| `init_array_start_offset` | `0x000033c0` | `0x0007a5a8` |
| `init_array_end_offset` | `0x000033e0` | `0x0007a5c8` |
| `system_registers_offset` | `0x00000198` | `0x00077380` |

### 5.2 Subregion ranges and hashes (kernel-region offsets)

All four share the same offsets. `bss` contains only zero bytes in the in-memory kernel region (80,896 bytes, 0 non-zero), so no meaningful hash is reported (`NOT_AVAILABLE` as a content hash; it is zero-filled).

| Subregion | Kernel-region range | Size (bytes) | SHA-256 of in-image bytes |
|---|---|---:|---|
| `text` | `0x0`..`0x77000` | 487,424 | `51ae94d13939a602872743f404bd60bda05bcf27fe06d96c123c6c4c8831a931` (all four) |
| `rodata` | `0x77000`..`0x7b000` | 16,384 | 0819 `000f01152353dfa495f984b0c0c03c064ded95afe2fe16d1f94077a1b124967a`; 081a `926aca990987007bebc62a0d1e094c7375bb15b104906330df16ff987c1f1d1c`; 081b `8442e233509e55f21668e6303147290aa1afd862f6eacfee1612f922d676e190`; 081c `a56d1f3584a17ac49197f2bf7e8d26d5dbe6683abe506025a9d9ff7cd0fc10bc` |
| `data` | `0x7b000`..`0x7b370` | 880 | `e3f996f620097f78af0685d36ec624047c7f200e918452e761563100337cdbf5` (all four) |
| padding between data and bss | `0x7b370`..`0x7b400` | 144 | `81c611f35bff79491538b2f7cf201c7597a661a5c549633541c62bdc8af1613f` (all four; all zero bytes) |
| `bss` | `0x7b400`..`0x8f000` | 80,896 | `NOT_AVAILABLE` (zero-filled; 0 non-zero bytes) |
| Kernel image before INI1 (`text`+`rodata`+`data`+padding+`bss`, kernel-region `0x0`..`0x8f000`) | `0x0`..`0x8f000` | 585,728 | 0819 `c8441eff8a132fa7178d14b1ae28dc07031b87679c9f1e4b0a945dcb2b98e313`; 081a `e96d412f2486d86522fb974d77c38d825c2d7aaa22cde5d411f384022e8b19fe`; 081b `b81670d5f1f6e07a5805f65371f2337e77937ed744c5fb40f0eab1fdc8d7c4c0`; 081c `56045239bfd32a7272e86a36c84528679f7d1a9d7739f37cb34374e6777d8e45` |
| Post-INI1 tail to end of kernel region | 0819 `0x2ba32c`..`0x2c1000` (27,860 B; SHA-256 `270c893b5061d3e5398be934def23cfffa8b26b824afad89976297ec89564246`) | — | 081a `0x385714`..`0x38c000` (26,860 B; `3d38420cbea9bbe0244775642d2266d62c6b6b66a9ce75e0c88046054310ab59`); 081b `0x2c38d0`..`0x2ca000` (26,416 B; `01d3e7a207d4c45f871d52eec94de4082eff738ccb06acb47d54aed285ec9975`); 081c `0x38ed1c`..`0x395000` (25,316 B; `bbb74e6fa57d19243205ded3971247d6031b7569d6a29d7db9d360a0429b289d`) |

The post-INI1 tail contains 14,532 non-zero bytes in every artifact. Its role is not identified; it is reported as **UNKNOWN** and is included only so that the kernel-region range is complete.

---

## 6. KIP1 components

Each KIP1 component is hashed as the exact KIP1 slice stored in the decrypted INI1 region (KIP1 header `0x100` bytes + compressed section sizes 0..2 from its section headers). Ranges are Package2 file offsets; INI1 offsets are relative to the INI1 start `0x8f200`. All KIP1 magics (`0x3150494b`) and sizes were verified. Priority, default core, flags and per-section `.text`/`.rodata`/`.rwdata` geometry are in the manifest JSON (`package2_pk21.ini1.kips`).

### 6.1 `0100000000000819` BootImagePackage (7 KIP1)

| # | Name | KIP1 title ID | INI1 offset | Package2 file range | Size (bytes) | SHA-256 |
|---:|---|---|---|---|---:|---|
| 0 | `FS` | `0x0000000000000000` | `0x10` | `0x8f210`..`0x1dffb4` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| 1 | `Loader` | `0x0000000000000001` | `0x150db4` | `0x1dffb4`..`0x207724` | 161,648 | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` |
| 2 | `NCM` | `0x0000000000000002` | `0x178524` | `0x207724`..`0x2441a8` | 248,452 | `d324a29d982e0415b222f5ead7efa85746e602ea6eb5ff09b546f8a307a69768` |
| 3 | `ProcessMana` | `0x0000000000000003` | `0x1b4fa8` | `0x2441a8`..`0x25ad14` | 93,036 | `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e` |
| 4 | `sm` | `0x0000000000000004` | `0x1cbb14` | `0x25ad14`..`0x26440c` | 38,648 | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` |
| 5 | `spl` | `0x0000000000000028` | `0x1d520c` | `0x26440c`..`0x275520` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` |
| 6 | `boot` | `0x0000000000000005` | `0x1e6320` | `0x275520`..`0x2ba52c` | 282,636 | `436e3015a13f21dc12b7b5047448d735508b03862e30f9d667579bca73431853` |

### 6.2 `010000000000081a` BootImagePackageSafe (10 KIP1)

| # | Name | KIP1 title ID | INI1 offset | Package2 file range | Size (bytes) | SHA-256 |
|---:|---|---|---|---|---:|---|
| 0 | `Loader` | `0x0000000000000001` | `0x10` | `0x8f210`..`0xb6980` | 161,648 | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` |
| 1 | `sm` | `0x0000000000000004` | `0x27780` | `0xb6980`..`0xc0078` | 38,648 | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` |
| 2 | `spl` | `0x0000000000000028` | `0x30e78` | `0xc0078`..`0xd118c` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` |
| 3 | `FS` | `0x0000000000000000` | `0x41f8c` | `0xd118c`..`0x2212d0` | 1,376,580 | `7f166d8fe7df00d2903c327deaf9210dabd990efe70e82c7354b22e783e9f70c` |
| 4 | `NCM` | `0x0000000000000002` | `0x1920d0` | `0x2212d0`..`0x25dd4c` | 248,444 | `ef100e41c1d60e4717e5a2d1e42ba16dfd02eb63a0b988e023c951aeb59d49f6` |
| 5 | `ProcessMana` | `0x0000000000000003` | `0x1ceb4c` | `0x25dd4c`..`0x274994` | 93,256 | `375cee08fefa99938649436a0f80d885be68f149ee766e1221d5f98dfe9145c1` |
| 6 | `boot` | `0x0000000000000005` | `0x1e5794` | `0x274994`..`0x2ac74c` | 228,792 | `d550cfd7607c41fb4196cd3d88bb037c338d44ebc7216172069abbca6e349212` |
| 7 | `PCV` | `0x000000000000001a` | `0x21d54c` | `0x2ac74c`..`0x31da14` | 463,560 | `b7bdc61f91aaacd4c1067c6df0976de134b622dd2e021a64ffc7ee379274a17d` |
| 8 | `Bus` | `0x000000000000000a` | `0x28e814` | `0x31da14`..`0x34cb08` | 192,756 | `22fdfb94d42ca992cd349336921d74960520e086bdaa0e534a22f48646029b66` |
| 9 | `psc` | `0x0000000000000021` | `0x2bd908` | `0x34cb08`..`0x385914` | 232,972 | `985dc35cac05b3736a16ba5147ef763ed7982d78106531e510c7696790a74e39` |

### 6.3 `010000000000081b` BootImagePackage (7 KIP1)

| # | Name | KIP1 title ID | INI1 offset | Package2 file range | Size (bytes) | SHA-256 |
|---:|---|---|---|---|---:|---|
| 0 | `Loader` | `0x0000000000000001` | `0x10` | `0x8f210`..`0xb6980` | 161,648 | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` |
| 1 | `sm` | `0x0000000000000004` | `0x27780` | `0xb6980`..`0xc0078` | 38,648 | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` |
| 2 | `spl` | `0x0000000000000028` | `0x30e78` | `0xc0078`..`0xd118c` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` |
| 3 | `FS` | `0x0000000000000000` | `0x41f8c` | `0xd118c`..`0x22b4d4` | 1,418,056 | `18a5c20aca04ad0c9bc539088317da48c350fe2226c9c1cbe76983165b9122ec` |
| 4 | `boot` | `0x0000000000000005` | `0x19c2d4` | `0x22b4d4`..`0x2704e0` | 282,636 | `436e3015a13f21dc12b7b5047448d735508b03862e30f9d667579bca73431853` |
| 5 | `NCM` | `0x0000000000000002` | `0x1e12e0` | `0x2704e0`..`0x2acf64` | 248,452 | `d324a29d982e0415b222f5ead7efa85746e602ea6eb5ff09b546f8a307a69768` |
| 6 | `ProcessMana` | `0x0000000000000003` | `0x21dd64` | `0x2acf64`..`0x2c3ad0` | 93,036 | `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e` |

### 6.4 `010000000000081c` BootImagePackageSafe (10 KIP1)

| # | Name | KIP1 title ID | INI1 offset | Package2 file range | Size (bytes) | SHA-256 |
|---:|---|---|---|---|---:|---|
| 0 | `Loader` | `0x0000000000000001` | `0x10` | `0x8f210`..`0xb6980` | 161,648 | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` |
| 1 | `sm` | `0x0000000000000004` | `0x27780` | `0xb6980`..`0xc0078` | 38,648 | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` |
| 2 | `spl` | `0x0000000000000028` | `0x30e78` | `0xc0078`..`0xd118c` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` |
| 3 | `FS` | `0x0000000000000000` | `0x41f8c` | `0xd118c`..`0x22a8d8` | 1,414,988 | `329b3648543314446d542584f5a4cf800bb731c02ee22066d61f8d297c7d98b4` |
| 4 | `NCM` | `0x0000000000000002` | `0x19b6d8` | `0x22a8d8`..`0x267354` | 248,444 | `ef100e41c1d60e4717e5a2d1e42ba16dfd02eb63a0b988e023c951aeb59d49f6` |
| 5 | `ProcessMana` | `0x0000000000000003` | `0x1d8154` | `0x267354`..`0x27df9c` | 93,256 | `375cee08fefa99938649436a0f80d885be68f149ee766e1221d5f98dfe9145c1` |
| 6 | `boot` | `0x0000000000000005` | `0x1eed9c` | `0x27df9c`..`0x2b5d54` | 228,792 | `d550cfd7607c41fb4196cd3d88bb037c338d44ebc7216172069abbca6e349212` |
| 7 | `PCV` | `0x000000000000001a` | `0x226b54` | `0x2b5d54`..`0x32701c` | 463,560 | `b7bdc61f91aaacd4c1067c6df0976de134b622dd2e021a64ffc7ee379274a17d` |
| 8 | `Bus` | `0x000000000000000a` | `0x297e1c` | `0x32701c`..`0x356110` | 192,756 | `22fdfb94d42ca992cd349336921d74960520e086bdaa0e534a22f48646029b66` |
| 9 | `psc` | `0x0000000000000021` | `0x2c6f10` | `0x356110`..`0x38ef1c` | 232,972 | `985dc35cac05b3736a16ba5147ef763ed7982d78106531e510c7696790a74e39` |

Notable consistency (observed): `text` and `data` hashes are identical across all four kernel regions; `rodata` differs per artifact. Several KIP1 hashes are identical across artifacts (for example `Loader`, `sm`, `spl`; `boot` in 0819 vs 081b; `FS` differs across all four). This is a content observation only; it does not prove which title the console boots.

---

## 7. Parent-child hash chain verification summary

| Chain link | Method | Result | Source |
|---|---|---|---|
| CNMT -> original NCA | Search CNMT bytes for NCA SHA-256; located at CNMT file offset `0x20` | PASS for all 4 | `chain_verify.txt` |
| NCA filename -> NCA SHA-256 | Compare filename prefix with first 32 hex chars | PASS for all 4 | `extract_manifest.txt` |
| Plaintext NCA container -> saved `nx/package2` | Locate byte-identical slice in plaintext NCA container | PASS for all 4 at file offset `0x781e0` | `chain_verify.txt` |
| Package2 key selection -> PK21 header | AES-CTR decrypt of header bytes `0x100`..`0x1ff`; require `PK21` at `0x150` | PASS for all 4 | `extract_manifest.txt` |
| PK21 `package_size` -> section sizes -> file size | `package_size == 0x200 + sum(section sizes[0..2]) == file size` | PASS for all 4 | manifest `header.package_size_check` |
| PK21 header section[0] hash -> encrypted kernel section | SHA-256 of Package2 file bytes `0x200`..`0x200+section0 size` equals `section_hashes[0]` | PASS for all 4 | Section 4.2; manifest `sections[0].header_hash_match` |
| Kernel map -> INI1 location | Kernel map at kernel-region offset `0x771e8`; `ini1_start_offset` adjusted = `0x8f000`; INI1 magic `0x31494e49` at `0x8f000` | PASS for all 4 | manifest `kernel_region.kernel_map` |
| INI1 -> KIP1 chain | INI1 `size` field equals INI1 region size; `0x10 + sum(KIP1 sizes) == INI1 size`; all KIP1 magics valid | PASS for all 4 (7/7 or 10/10 components) | Section 6; manifest `ini1.ini1_chain_check` |
| KIP1 component hash -> listed column | SHA-256 computed over exact KIP1 slice in decrypted INI1 | Computed for all 34 components | Section 6; manifest `ini1.kips[].sha256` |

### What this chain does NOT prove

- It does not prove that the NCA signature, CNMT signature or PK21 RSA-PSS signature (`signature` field, `0x0`..`0x100` in the PK21 header) is valid or issued by Nintendo. Those signature checks were **not run**.
- It does not prove the plaintext NCA container is a correct decrypt of the original NCA beyond the byte-identical package2 containment check; the original NCA-to-plaintext conversion was not re-run.
- It is a self-consistent local artifact hash chain, not an authenticity attestation and not a physical-console observation.

---

## 8. In-memory-only extraction vs saved artifacts

| Item | State | Location / value |
|---|---|---|
| Original NCA (`23.6.0/*.nca`) | Saved artifact (pre-existing) | Section 3.1; encrypted NCA |
| Plaintext NCA container (`23.6.0_plaintext_NCA_containers/*.plaintext.nca`) | Saved artifact (pre-existing) | Section 3.1 |
| CNMT files | Saved artifact (pre-existing) | Section 3.1 |
| Saved `section0/nx/package2` | Saved artifact (pre-existing), still Package2-encrypted | Section 3.1 |
| PK21 decrypted header and section bytes | **In-memory only** | Produced by `extract_manifest.mjs`; not saved |
| Kernel region, kernel map, subregions | **In-memory only** | Section 4.2, Section 5 |
| INI1 region | **In-memory only** | Section 4.2 |
| KIP1 component slices | **In-memory only** | Section 6 |
| In-memory decrypted Package2 full image | **In-memory only** | Hashes listed in Section 4.2; image not saved |
| New files written in this task | Metadata only | `extract_manifest.mjs/.txt`, manifest JSON, `chain_verify.mjs/.txt`, `gen_tables.mjs`, `tables.md`; no firmware bytes, no key values |

---

## 9. Identity levels, Nintendo authenticity and physical-console attribution

| Identity level | Result | Basis |
|---|---|---|
| **Archive identity** | VERIFIED (local files) | Full SHA-256 and byte sizes for every saved artifact in Section 3.1; package2 slices match plaintext containers; CNMT contains NCA hashes. |
| **Local extraction consistency** | VERIFIED (in memory) | PK21 magic, package size, section hash match, kernel map, INI1 size/magic, KIP1 chain all PASS (Section 7). |
| **Internal build consistency with firmware label "23.6.0"** | REPORTED / INFERRED | All artifacts come from the owner-held directories named `23.6.0`, `23.6.0_plaintext_NCA_containers`, and `Firmware_23.6.0`. This is a directory and filename label, not a cryptographic link to an official 23.6.0 release. |
| **Nintendo signature / certificate authenticity** | **NOT CHECKED** | No RSA-PSS PK21 signature verification, no NCA signature verification, no certificate-chain validation, no CNMT signature verification was run. The presence of a `0x100`-byte PK21 signature field is not evidence that it verifies. |
| **Physical-console attribution** | **NOT CHECKED** | No console, emulator or runtime test was used. No console dump, ticket, or device attestation was compared. Which of the four BootImagePackage titles (if any) is present on or booted by a specific console is UNKNOWN. |

---

## 10. VERIFIED / REPORTED / INFERRED / NOT TESTED / UNKNOWN, counter-evidence, missing prerequisites

### Classification

- **VERIFIED (by my scripts on local files):** every size, byte range and SHA-256 in Sections 3–6; CNMT contains NCA hash; plaintext NCA contains saved package2 slice; PK21 magic after in-memory AES-CTR; `package_size` consistency; PK21 header section[0] hash equals encrypted section SHA-256; kernel map location/values; kernel subregion hashes; INI1 magic/size/num_processes; KIP1 count, names, title IDs, offsets, sizes and hashes; INI1-to-KIP1 size chain.
- **REPORTED / CITED (format reference, not execution):** PK21/INI1/KIP1 structure layouts and validation rules from local `tools/hactool-source/packages.c`, `packages.h`, `kip.c`, `kip.h`. The hactool binary itself was not executed (Mach-O arm64 on a win32/x64 host).
- **INFERRED:** the byte ranges and field semantics named by the hactool-source structures; KIP1 semantic names from the KIP1 header `name` field; the role of `section_offsets` header fields; the post-INI1 tail is unclassified and its role is UNKNOWN.
- **NOT TESTED:** Nintendo signature/certificate validation (PK21, NCA, CNMT); console boot; which BootImagePackage variant is active; runtime behavior; physical-console attribution; original NCA-to-plaintext conversion reproducibility.
- **UNKNOWN:** contents of the three absent canonical reports; why four BootImagePackage/Safe titles exist locally and which one is canonical for a console; the identity/role of the 14,532 non-zero bytes after INI1 inside the kernel region; whether the plaintext NCA container was produced with a specific tool version (no log found).

### Counter-evidence and limits

- The kernel region and INI1 are **separated and verified** here, so the statement attributed to the absent Phase 4 registry ("kernel region not independently separated or verified") is now superseded for these four local artifacts — but I could not read that registry to confirm its exact scope or methodology.
- The PK21 header hash matching encrypted section bytes does not mean the header hash is invalid; it reflects the observed hash-before-decrypt order in the hactool-source reference. Both encrypted and decrypted hashes are reported separately so they cannot be confused.
- A matching hash chain is **not** proof of Nintendo authenticity or safety. No signature verification was performed.
- The kernel map search in my first pass returned NOT_FOUND because of a 32-bit wrap bug in my validation; it was fixed and the final `extract_manifest.mjs` finds the map at kernel-region offset `0x771e8` in all four. The final log and manifest reflect the fixed run. No value in this report uses the buggy pass.
- `pkg2_verify.*` and debug scripts from the earlier pass were removed and are not cited. The final cited evidence is `extract_manifest.*`, `chain_verify.*`, `gen_tables.mjs` and `tables.md`.

### Missing prerequisites / gaps

1. The three named canonical report files (Section 0) — cannot confirm their claims or reconcile their table formatting.
2. An independent Nintendo authenticity check (signature/certificate verification with a trusted root) — not available in this task and not run.
3. A reproducible log of how `23.6.0_plaintext_NCA_containers/*.plaintext.nca` was created from `23.6.0/*.nca`.
4. Console-side evidence (boot selection, ticket/device attestation, which BootImagePackage title is installed) — not collected.
5. Identification of the post-INI1 tail data inside the kernel region.

---

## 11. Plain-language summary

The three reports named in the task are not on this machine. I did not invent their contents. Instead I looked at the real 23.6.0 files that are on the machine.

The 23.6.0 folder set has four BootImagePackage titles: two normal (`0819`, `081b`) and two Safe (`081a`, `081c`). Each holds one Package2 file inside one NCA file. For all four, I checked the hash chain from the title metadata (CNMT) to the NCA, from the plaintext NCA container to the saved Package2 slice, and inside Package2 after decrypting it in memory.

Inside Package2, the kernel region is Package2 section 0. The kernel map is present at kernel offset `0x771e8` and points to INI1 at kernel offset `0x8f000` (Package2 file offset `0x8f200`). The normal titles have 7 KIP1 components; the Safe titles have 10. Each KIP1 is listed with its full SHA-256, byte range and size. All hashes are full 64-character values.

I did not save any decrypted firmware bytes and did not print any key values. I did not verify Nintendo signatures or certificates, and I did not test a console. Those parts are explicitly NOT CHECKED. No vulnerability is claimed.

---

## 12. Self-review (GLOBAL SELF-REVIEW checklist)

| # | Requirement | Status | Evidence |
|---:|---|---|---|
| 1 | Use the exact canonical paths; if absent, record the attempted path and stop only the dependent branch; no silent substitution | **DONE** | Section 0 records all three exact paths as absent and states the dependent branch stopped; owner-held artifacts are clearly labelled as the replacement source, not as report content. |
| 2 | Complete the registry using owner-held 23.6.0 artifacts only | **DONE** | Sections 2–6; all files under local `23.6.0`, `23.6.0_plaintext_NCA_containers`, `Firmware_23.6.0`; no other firmware version used. All four locally present BootImagePackage titles are listed. |
| 3 | Record full 64-character SHA-256 values, exact byte ranges and sizes for Package2, INI1, kernel region and each KIP1 component | **DONE** | Sections 3–6. Package2 full file size/hash; kernel region range/size/hash; INI1 range/size/hash; 34 KIP1 rows with ranges, sizes and full hashes, plus manifest JSON. |
| 4 | Reproducible extraction manifest with tool versions | **DONE** | `firmware_2360_provenance/extract_manifest.mjs`, `extract_manifest.txt`, `firmware_2360_kernel_component_manifest.json`; tool versions in Section 2.2 and manifest `tool_versions`. |
| 5 | Recompute hashes independently | **DONE** | All hashes computed by my Bun scripts from local files on 2026-12-29 (`extract_manifest.txt`, `chain_verify.txt`). No hash copied from an absent report. |
| 6 | Verify the parent-child hash chain | **DONE** | Section 7: CNMT->NCA, NCA filename->hash, plaintext NCA->package2 slice, PK21 header->encrypted section, package size, kernel map->INI1, INI1->KIP1 size chain; all PASS. Limitations stated. |
| 7 | Keep in-memory-only extraction distinct from saved artifacts | **DONE** | Section 8; manifest `in_memory_only`; no firmware bytes written; only metadata files created. |
| 8 | If a component cannot be separated or verified, use NOT_AVAILABLE/UNKNOWN, not a partial hash | **DONE** | `bss` SHA-256 = `NOT_AVAILABLE` (zero-filled); post-INI1 tail role = UNKNOWN; absent reports = UNKNOWN; plaintext NCA conversion = NOT VERIFIED. No partial hashes are given. |
| 9 | Do not include firmware decryption keys or redistribute firmware bytes | **DONE** | Logs/manifest contain no key values (`grep -c package2_key` = 0 in `extract_manifest.txt` and manifest); no new firmware byte files created; report contains only hashes, offsets, sizes, names. |
| 10 | State separately whether Nintendo signature/certificate authenticity and physical-console attribution were actually checked | **DONE** | Section 9: both explicitly **NOT CHECKED**; Section 10 repeats. |
| 11 | Record artifact filename, firmware/build label, byte size and SHA-256 whenever available | **DONE** | Sections 2–6 and manifest; all saved artifacts sized/hashed; firmware label "23.6.0" reported as directory label, not authenticity proof. |
| 12 | Separate archive identity, internal build consistency, Nintendo authenticity and physical-console attribution | **DONE** | Section 9. |
| 13 | Tag every address with its convention; never mix | **DONE** | Section 1.1 defines Package2 file offset, decrypted view indices, kernel-region offset, INI1 offset, KIP1 offset; every table cites the convention in the heading or column. |
| 14 | Every material claim cites report section, source path, hash, script output or log | **DONE** | Sections 2–7 cite `extract_manifest.txt`, manifest JSON, `chain_verify.txt`, `tables.md`, and local source files. |
| 15 | Distinguish VERIFIED, REPORTED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Section 10; Section 9; Section 4.1/5.2 notes. |
| 16 | No unauthorized targets, malformed live traffic, access-control bypass, destructive testing, exploit construction or jailbreak instructions | **DONE** | No network, no console, no live target, no exploit content. Local static/hash work only. |
| 17 | A suspicious pattern is not a vulnerability; no exploit/privesc/jailbreak claim without full chain | **DONE** | No vulnerability or defect claim of any kind. |
| 18 | Deliver exact named Markdown report plus supporting tables/scripts/logs | **DONE** | This file `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md`; supporting files listed with hashes in Section 2.3 and Section 10. |
| 19 | Include a plain-language summary | **DONE** | Section 11. |
| 20 | Verify every address, hash, count and quoted instruction against actual files; say honestly if not analyzed | **DONE** | I ran the scripts myself and re-read the outputs. All hash values in Sections 3–6 come from `extract_manifest.txt`/manifest and were cross-checked in `chain_verify.txt` and `tables.md`. The hactool binary was not executed; its source was used as a format reference and that is stated. |
| 21 | Verdict matches evidence; use UNKNOWN/PARTIAL when evidence is missing; fix what can be fixed and list gaps openly | **DONE** | Status COMPLETE for local artifacts; missing inputs/authenticity/console evidence are listed openly in Sections 0, 9 and 10. |

### Fixes made during self-review

- Fixed the kernel-map validation bug (32-bit addition wrap) that had caused the first pass to report `KERNEL MAP NOT_FOUND`; reran the final script and verified the map at kernel-region offset `0x771e8` in all four artifacts.
- Removed key slot name text and superseded debug scripts/logs; final logs and manifest contain no key names or values.

### Open gaps (cannot be fixed from local inputs)

1. The three absent canonical reports (Section 0).
2. Nintendo signature/certificate verification (not performed).
3. Console attribution and which BootImagePackage title is active (not tested).
4. Provenance log for the plaintext NCA container conversion.
5. Role of the post-INI1 tail inside the kernel region (UNKNOWN).
