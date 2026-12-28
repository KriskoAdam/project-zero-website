# ARTIFACT_IDENTITY_FILESYSTEM_GAP.md

**Project Zero — AI TASK 10.0 — 23.6.0 artifact identity and filesystem/kernel gap**

**Scope:** HOS 23.6.0 firmware/BrowserDll/applet artifacts, with comparison to 23.0.0 and 23.5.0; Package2/INI1 mapping of `FS.kip1` (`fsp-srv`) and `spl.kip1` (`csrng`).
**Date:** 2026-12-28. Static and metadata work only. No console or emulator execution, no key use, no decryption, no exploit testing.

**Required verdict:** **`PARTIAL`**

Sub-verdicts:

| Question | Verdict |
|---|---|
| Local identity and internal build consistency of the inspected 23.6.0 BrowserDll NROs, applets, BrowserDll NCA and Package2 NCA metadata | **ARTIFACT_IDENTITY_CONFIRMED_FOR_SCOPE** (local hashes match named reports/manifests; internal build labels agree) |
| Package2/INI1 -> `FS.kip1`/`spl.kip1` mapping | **VERIFIED AS REPORTED + ARITHMETIC CONSISTENCY CHECKED**; KIP1 blob hashes not independently recomputed because decryption/keys were out of scope |
| Nintendo cryptographic authenticity | **UNVERIFIED** (no signature/certificate validation performed or reported in scoped inputs) |
| Physical-console attribution (artifacts to a specific console) | **NOT ESTABLISHED / UNKNOWN** |
| Comparable filesystem/kernel artifacts and KIP1 hashes for 23.0.0 and 23.5.0 | **MISSING / UNKNOWN** |
| Overall | **`PARTIAL`** |

---

## Plain-language summary

1. The 23.6.0 files on disk match the hashes in the named reports and local manifests: the decompressed BrowserDll modules, the `systemWeb`, `openWeb` and `ns` main binaries, the BrowserDll data NCA, and the Package2 data NCA all re-hash to the reported values.
2. The build labels also agree: `buildinfo.dat` says `nup_version:23.6.0`, revision `56242`, and the BrowserDll/applet module versions agree with each other.
3. `fsp-srv` and `csrng` are not absent from firmware. They are the `FS.kip1` and `spl.kip1` entries inside INI1 inside `/nx/package2` in the data NCA for title `0100000000000819`. That is why no standalone NCA exists for title IDs `0100000000000000` or `0100000000000028`.
4. We checked the INI1/KIP1 size and offset arithmetic from the extraction report and it adds up exactly, and the local Package2 file matches the reported hash. However, the local `/nx/package2` is still encrypted, so I could not re-read INI1 or the KIP1 bytes myself, and I did not ask for or use keys. The KIP1 blob hashes are therefore "supplied report" evidence, not independently recomputed evidence.
5. The big remaining gap is comparison: the local folder has raw 238-NCA sets for 23.0.0 and 23.5.0, but no Package2/INI1/KIP1 extraction or kernel hashes for them. Also, no artifact is cryptographically authenticated as Nintendo-signed, and no artifact is tied to a specific physical console. The verdict is therefore `PARTIAL`, and the next step is to extract Package2 from the 23.0.0 and 23.5.0 NCA sets with the owner's existing authorized local setup, then inspect `FS.kip1` and `spl.kip1` in all three builds.

---

## 1. Rules, address convention, and honesty limits

- **Inputs:** I used only the named reports plus the named local artifact trees. The named I18N report path in the prompt has a `_v2` suffix that does not exist in the fetched repository; Section 2 records the path mismatch and how I handled it.
- **Addresses:** This report uses **file offsets / container offsets** (NCA/RomFS/package2/INI1/KIP1), shown as hexadecimal when applicable. No instruction addresses are used in this task; I did not disassemble binaries. When a prior report's NRO address is quoted, its convention is stated: for NRO images in this project, **NRO file offset = NRO VA = process VA relative to image base**, and **ELF VMA = NRO VA - 0x80** (RESEARCH_SUMMARY correction 2026-12-27). No conventions are mixed.
- **No keys or secrets:** I did not request, use, print, or publish console keys, title keys, certificates, device IDs, or private logs. The local 23.6.0 README states keys were used locally for extraction and are not included.
- **Not done here:** No binary disassembly, no NCA decryption, no KIP1 extraction, no console probing, no OOM test, no vulnerability testing. Identity was checked with SHA-256, file sizes, lz4 block decompression in memory, manifests, and report cross-checks.
- **No vulnerability claim:** Nothing here is a crash, exploit, privilege-escalation, or jailbreak claim.

---

## 2. Named inputs and provenance

The two report Markdown files were retrieved from `KriskoAdam/project-zero-website` at `origin/main` commit `301b9ec` (fetched during this task). `RESEARCH_SUMMARY.md`, `SOURCE_MAP.md` and `manifests/` were read from the local clone `.pz_tmp/mariko` at `origin/main` commit `ba750dc`.

| Named input | Path used | Bytes | SHA-256 | Handling |
|---|---|---:|---|---|
| `ARTIFACT_ACQUISITION_236.md` | `reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md` | 10,722 | `ef882f7d9a5d0d756962359a9f872b1958fa7e37e947d953cacfc16c4282769f` | Read in full; includes 2026-12-28 correction at top |
| `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` | `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` | 7,195 | `eacfb31b676e1a9d6ef3dd1a8841d6c4301cb9ecd694b2529b0fbff210da9e47` | Read in full |
| `ARTIFACT_PACKAGE2_KIP1_EXTRACT.zip` | `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.zip` | 3,926 | `0323c35b8551eb5590ce987376ff963318db1aeef3e8c48a311da568ed5b37c2` | Contains same MD (hash matches above) and `kip1_extraction_236.json` (2,307 B, `414473ea6e377b4d5636f51e09e727306ba3bffd30afdca29c5e9a9fb60320c0`) |
| `I18N_CODEC_RUNTIME_236_IDENTITY.md` | **Named `_v2` path is ABSENT.** Same filename exists at `reports/i18n-codec-runtime-236-identity/I18N_CODEC_RUNTIME_236_IDENTITY.md` | 31,306 | `81161236af2f9239ec94a92691c8f2fcd45079a84d8b0b69c9ceec0d315304fa` | Path mismatch recorded; see note below |
| `RESEARCH_SUMMARY.md` | `.pz_tmp/mariko/RESEARCH_SUMMARY.md` (latest corrections at top) | 130,375 | `f59917eeba09817968a2e848eb911cc9df217ac161207987a4ebccb7bc7ec44c` | Read latest 2026-12-28 and 2026-12-27 corrections |
| `SOURCE_MAP.md` | `.pz_tmp/mariko/SOURCE_MAP.md` | 1,923 | `ad8064c8901018da9c727643df7bfa80e8b812a90390ceaa8f514e565ed8df3e` | Read; describes publication exclusions and says no firmware binaries are in the published repo |
| `manifests/phase5_manifest.json` | `.pz_tmp/mariko/manifests/phase5_manifest.json` | 12,744 | `aff3a2cd35bfbf7cac1c4f662317db1dbebe2896ac5de59c635d12ad82daf3d4` | Runtime/synthetic model manifest; contains no firmware artifact inventory |
| `manifests/sample-manifest.template.json` | `.pz_tmp/mariko/manifests/sample-manifest.template.json` | 236 | `6bd28aca2438b1257f98f62b87ade0bdcc1c38821867d3df689225ccacad2df5` | Empty template: name, source, lawful-acquisition note, time, SHA-256, size, tools, scope |
| `manifests/toolchain.json` | `.pz_tmp/mariko/manifests/toolchain.json` | 935 | `ad0f38cb8be637b35dbda115ce804bb0464b8591e5fb51daee2530fe64bc0e3d` | Host toolchain only; no firmware hashes |

**I18N report path note:** The prompt names `reports/i18n-codec-runtime-236-identity_v2/I18N_CODEC_RUNTIME_236_IDENTITY.md`. That path is absent from `origin/main` in both project repositories (`project-zero-website` commit `301b9ec`; `project-zero-switch-mariko` commit `ba750dc`); no `_v2` directory exists. The same filename exists without `_v2`, as listed above. Per the "do not substitute a similarly named file" rule, I do **not** treat the non-`_v2` file as the named input for any unverified claim. I list it only as an adjacent report, and every key 23.6.0 identity fact it mentions (23.6.0/23.5.0 `peer_wkc` equality and NRO hashes) was re-derived directly from local files in this task. The I18N codec-content branch is therefore marked **UNKNOWN / out of scope** for this task. Nothing in the main verdict depends on it.

**Local artifact inventories read (not named report inputs, but the artifacts themselves):**

| File | Bytes | SHA-256 | Use |
|---|---:|---|---|
| `analysis/manifests/nro_unpacked_manifest.tsv` | 2,660 | `d6f27443658bb24697cb10df894a47b0d488537ed997b59d538f8176fa31080f` | 23.0.0/23.5.0 unpacked NRO sizes and hashes |
| `analysis/manifests/BrowserDll_23.0.0_manifest.tsv` | 150,579 | `5b93ca61cc969a2a9902028e31a2998f459fe8d52ae6a7bcaac98e632886f212` | 1,575-file BrowserDll 23.0.0 inventory |
| `analysis/manifests/BrowserDll_23.5.0_manifest.tsv` | 150,578 | `2900eef41c543d784f485322e66308adce4586aef07bf08f466295b879f32b46` | 1,575-file BrowserDll 23.5.0 inventory |
| `Firmware_23.6.0/README.md` | 1,322 | `06c510059526e3633d1b351313a105f0639f6289f57bdbbf77039d354b678a35` | 238/238 NCAs, 36,188 files, 331,605,188 bytes |
| `Firmware_23.6.0/NCA_METADATA.csv` | 41,835 | `1afc1e35b007eebe1cb605a42270ca485fee9645b012ef3bb5282467f09936b7` | 238 source NCAs with source hash and title ID |
| `Firmware_23.6.0/EXTRACTION_MANIFEST.csv` | 12,767 | `0d93ff895e90d2dddf785853a6cf27d3306f34004f4e20448b90ea78d95c3f14` | 238 NCAs, hactool exit 0 |
| `Firmware_23.6.0/EXTRACTED_FILES_MANIFEST.csv` | 5,977,932 | `72d5e79d7b0c823734e081e4e806cdd477406b06b9eacd1e36c69c582d03dd78` | 36,188 extracted files with size and SHA-256 |
| `Firmware_23.6.0/TITLE_NAMES.csv` | 1,963 | `a0d24c27e13a377d51193f58a128ab53109a46e58841582a81152fd68da48397` | 76 NPDM-derived title names |
| `analysis/certificate_analysis/applet_binaries/extraction_summary.tsv` | 646 | (not hashed separately) | Maps 23.0.0/23.5.0 applets to source NCAs in `Firmware/` and `Firmware-2/` |

---

## 3. Four separate identity layers

### 3.1 Archive identity (file bytes match a reference)

**VERIFIED for inspected local files.** `tools/artifact_identity_check.py` passed all checks and wrote `ARTIFACT_IDENTITY_MATRIX.tsv` (69 rows) and `ARTIFACT_IDENTITY_CHECK.log` (exit 0).

- All 30 `.nro.lz4` files (3 versions x 2 cores x 5 modules) hash locally; in-memory lz4 block decompression yields the reported sizes and hashes for 23.6.0 core_3 and 23.5.0/23.0.0 core_3. The 23.6.0 firmware-NCA copy under title `0100000000000803` matches the `BrowserDll_23.6.0` copy for all 10 files.
- 23.6.0 applet `main` binaries match `ARTIFACT_ACQUISITION_236.md` section 2.2 exactly (hashes in Section 4.2).
- 23.6.0 `6fbeea...nca` (3,380,736 B) matches `NCA_METADATA.csv` row 112 and the report; `/nx/package2` matches its reported 2,888,192 B and SHA-256.
- 23.6.0 counts match README: 238 raw NCAs, 238 plaintext NCA containers, 238 NCA metadata rows, 36,188 extracted files, 121 title directories, 76 NPDM-named titles. 23.0.0/23.5.0 extraction source NCAs for the four applets match `extraction_summary.tsv` hashes.
- The 23.6.0 archive `Firmware.23.6.0.zip` named in the Package2 report is not in the local tree; its archive hash is not available. Local identity is established between the extracted tree, the original NCA folder, and the named reports, not against the original ZIP file bytes.

### 3.2 Internal build consistency

**VERIFIED for inspected files.** `buildinfo.dat` files (129 B each) state:

| Build | BrowserDll `buildinfo.dat` SHA-256 | Revision | Date | `netfront_3` | `netfront_0` | `nup_version` |
|---|---|---|---:|---:|---|---|
| 23.0.0 | `57598e286250ad84074cb69a3cc300801ff2d4872ff32733afa86d3a1b6b6a03` | 55481 | 2026-08-21 11:50 | 3.31.11 | 0.31.2 | 23.0.0 |
| 23.5.0 | `d55983cc268291846a48689633b9427e11e6ee16c38b80fe994de9698911d034` | 56238 | 2026-10-26 22:47 | 3.31.18 | 0.31.5 | 23.5.0 |
| 23.6.0 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` | 56242 | 2026-11-25 22:49 | 3.31.19 | 0.31.5 | 23.6.0 |

The 23.6.0 `systemWeb` and `openWeb` buildinfo files say the same revision `56242`, date 2026-11-25, `netfront_3:3.31.19`, `netfront_0:0.31.5`, `nup_version:23.6.0`, with hashes `e0b72d09...` and `a61658d1...` respectively. The 23.0.0/23.5.0 applet buildinfo files agree with their BrowserDll buildinfo on revision, `nup_version` and netfront versions; their timestamps are the same day but a few minutes apart (for example 23.0.0 applets 11:42/11:47 vs BrowserDll 11:50; 23.6.0 applets 22:40/22:45 vs BrowserDll 22:49). Internal consistency is strong; it does not prove authenticity.

Notable cross-version identity facts (all from local decompressed hashes):

- **23.6.0 core_0 == 23.5.0 core_0 for all five modules**, byte-for-byte.
- **23.6.0 core_3 == 23.5.0 core_3 for four of five modules** (`oss_wkc`, `peer_wkc`, `cairo_wkc`, `libfont`). Only `webkit_wkc.nro` differs (34,684,928 -> 34,689,024 bytes; `fb7d856a...` -> `40cd225a...`).
- **23.0.0 differs** from 23.5.0/23.6.0 for all five modules in both cores. This does not establish any semantic change or fix.

### 3.3 Nintendo authenticity

**UNVERIFIED / NOT TESTED.** No named input reports an NCA signature-chain or certificate validation result, and I did not perform one. The extraction report's IVFC master-hash check verifies internal filesystem integrity after decryption, not that Nintendo signed the NCA. `buildinfo.dat` is mutable metadata, not a signature. Do not describe local hashes as Nintendo authenticity.

### 3.4 Physical-console attribution

**NOT ESTABLISHED / UNKNOWN.** The artifacts come from firmware NCA collections and local extraction, not from a console readout. `RESEARCH_SUMMARY.md` (2026-12-28 correction) says the console probes survived "1-11 on 23.5.0, 1-12 on console listed as 23.6.0 (firmware not in log)"; the 23.6.0 label for those console logs is not recorded inside the logs. No session log, device ID, or console photo in the scoped inputs binds any of the 23.6.0 artifacts to a specific console. Console firmware version 23.6.0 remains an operator/directory label, not a device observation.

---

## 4. Inventory and version/artifact matrix

The complete 69-row matrix (including `.lz4` container hashes, decompressed hashes, applet binaries, buildinfo, source NCAs and reported KIP1 rows) is in `ARTIFACT_IDENTITY_MATRIX.tsv`. The tables below give the core artifacts.

### 4.1 BrowserDll NRO set (decompressed SHA-256, size in bytes)

Local paths: `BrowserDll/BrowserDll_<ver>/nro/netfront/<core>/Default/<variant>/<module>.nro.lz4`, decompressed in memory with a 4-byte little-endian size header plus `lz4.block`. All decompressed sizes equal the header word and the manifest/report values. Source confidence: local hash verified; 23.0.0/23.5.0 decompressed hashes also match `analysis/manifests/nro_unpacked_manifest.tsv`.

| Module / core | 23.0.0 (size; SHA-256) | 23.5.0 (size; SHA-256) | 23.6.0 (size; SHA-256) |
|---|---|---|---|
| `webkit_wkc` core_0 | 19,288,064; `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` | 19,296,256; `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | 19,296,256; `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |
| `oss_wkc` core_0 | 4,337,664; `1330924ae27d14cd681f558f55af23ccfecc635bb54fd1944374a14e1709fbe7` | 4,337,664; `3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b` | 4,337,664; `3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b` |
| `peer_wkc` core_0 | 1,064,960; `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` | 1,064,960; `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` | 1,064,960; `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| `cairo_wkc` core_0 | 483,328; `f4d6828ab07a30cfa0919c897fc74f9f16fe9a278faa1723ef442b2f2e492073` | 483,328; `a7d1ae7c09ef7ce3da5f609f7bbe2c0d403417ffca733fb3dfc7b4db100f1596` | 483,328; `a7d1ae7c09ef7ce3da5f609f7bbe2c0d403417ffca733fb3dfc7b4db100f1596` |
| `libfont` core_0 | 294,912; `fe46717bfd8660df1a2a472df07434e59d9d121e8b176be8531dfb55414dfd34` | 294,912; `79f802bca662f48cb0b9bca08b54a3c8dfc436eba2680df536db189890253bf8` | 294,912; `79f802bca662f48cb0b9bca08b54a3c8dfc436eba2680df536db189890253bf8` |
| `webkit_wkc` core_3 | 34,672,640; `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | 34,684,928; `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | 34,689,024; `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `oss_wkc` core_3 | 8,572,928; `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` | 8,634,368; `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | 8,634,368; `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `peer_wkc` core_3 | 1,028,096; `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | 798,720; `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | 798,720; `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `cairo_wkc` core_3 | 479,232; `51b3bce5e852fdc482fcd67602418087f3ce08dd5a8f87023650fcf46f464eb7` | 479,232; `d453d0ed9df2a321073652b4b076c851b967e092743af8ce8e79763ca056f78f` | 479,232; `d453d0ed9df2a321073652b4b076c851b967e092743af8ce8e79763ca056f78f` |
| `libfont` core_3 | 323,584; `44a7880b05a4235ebc67f22b1ad67a11c57cc84a16ac766decc2e2054f564b17` | 323,584; `9485b213a121f789e36d6b1102273ad20c73f71ed921ca94f990eff280117cda` | 323,584; `9485b213a121f789e36d6b1102273ad20c73f71ed921ca94f990eff280117cda` |

Selected `.lz4` container hashes (full list in TSV): 23.6.0 core_3 `webkit_wkc.nro.lz4` 16,411,829 B `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a`; `peer_wkc.nro.lz4` 401,810 B `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080`; `oss_wkc.nro.lz4` 5,154,969 B `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7`. The 23.5.0 and 23.6.0 `.lz4` files are identical for the four unchanged core_3 modules and for all five core_0 modules; only core_3 `webkit_wkc.nro.lz4` differs.

### 4.2 Web applets and supporting binaries

| Version | Artifact | Path (relative to `switch/switch/`) | Bytes | SHA-256 | Confidence / source |
|---|---|---|---:|---|---|
| 23.6.0 | `systemWeb` main (NCA `2c5002...`) | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | Local hash verified; matches report section 2.2 |
| 23.6.0 | `openWeb` main (NCA `61f91a...`) | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | Local hash verified; matches report section 2.2 |
| 23.6.0 | `ns` main (NCA `5b503b...`) | `Firmware_23.6.0/titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` | Local hash verified; matches report section 2.2 |
| 23.6.0 | BrowserDll data NCA (`0100000000000803`) | `23.6.0/d1863a4995912558a765d9d5a8ebde15.nca` | 42,073,088 | `d1863a4995912558a765d9d5a8ebde159adbbb23e9f05f11bda06cbbe8e4677a` | Local hash verified; matches `NCA_METADATA.csv` row 199 |
| 23.0.0 | `systemWeb` `main_text.elf` | `analysis/certificate_analysis/applet_binaries/23.0.0/systemWeb/decompressed/main_text.elf` | 9,412,200 | `eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f` | Local hash verified; matches RESEARCH_SUMMARY line 608 |
| 23.0.0 | `openWeb` `main_text.elf` | `.../23.0.0/openWeb/decompressed/main_text.elf` | 9,393,736 | `590709d174dfe2ee9e613b0d536b2201fcb411db90f09bfd58f99161b181bfc3` | Local hash verified |
| 23.5.0 | `systemWeb` `main_text.elf` | `.../23.5.0/systemWeb/decompressed/main_text.elf` | 9,434,584 | `ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208` | Local hash verified; matches RESEARCH_SUMMARY line 608 |
| 23.5.0 | `openWeb` `main_text.elf` | `.../23.5.0/openWeb/decompressed/main_text.elf` | 9,416,232 | `ddae5ed1abb0d5226b80f564bd95e6662deeb6c604ae62f84638b2d1153685ed` | Local hash verified |

`exefs/main`, decompressed `main.nso` and `buildinfo.dat` for both applets at 23.0.0 and 23.5.0, plus the 23.6.0 applet buildinfo hashes, are in `ARTIFACT_IDENTITY_MATRIX.tsv`. Source NCAs for the 23.0.0 applets are in `Firmware/` (`d8dcad...nca` 7,117,312 B `d8dcad3c...be6d`; `c1cad9...nca` 7,104,000 B `c1cad975...130b`); for 23.5.0 they are in `Firmware-2/` (`e28104...nca` 7,122,432 B `e2810411...aae`; `483ec0...nca` 7,110,144 B `483ec0c7...427c`). All four local NCA hashes match `extraction_summary.tsv`. Local directories `Firmware/`, `Firmware-2/` and `Firmware 23.0.1/` each contain 238 raw `.nca` files; the extraction summary ties the first two to the 23.0.0 and 23.5.0 applet binaries, while the 23.0.1 set has no package2 extraction in scope.

---

## 5. Package2 / INI1 mapping for `FS.kip1` and `spl.kip1`

### 5.1 What is locally verified

- `23.6.0/6fbeea3424c73f1d8d0415601b148157.nca`: **3,380,736 B**, SHA-256 `6fbeea3424c73f1d8d0415601b1481570c43b49302f3a3b6e41549cd1ed6d889`. `NCA_METADATA.csv` row 112 lists title ID `0100000000000819`, content type `Data`, content type name `RomFS`, standard crypto, hactool exit 0. This matches `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` section "Package2 NCA" (NCA total size 3,380,736; title 0100000000000819; Content type 4 Data; key area index 0; rights ID zero).
- `Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2`: **2,888,192 B**, SHA-256 `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc`. This matches the report's `/nx/package2` size/hash and `kip1_extraction_236.json` `package2_raw_size`/`package2_raw_sha256`.
- `Firmware_23.6.0/EXTRACTED_FILES_MANIFEST.csv` has the same `/nx/package2` row (line 34745) and lists `/a/bct`, `/a/package1`, `/nx/bct`, `/nx/package1` with the report's hashes; the CNMT `900ec476...cnmt.nca` (3,584 B, `900ec47620951fa5d189dda6ed71789f337d99491b581f185c7116fb8327ab4e`) has the corresponding `BootImagePackage_0100000000000819.cnmt` (120 B).
- The local `/nx/package2` is **encrypted at rest**: `tools/artifact_identity_check.py` scanned it and found no plaintext `PK21`, `INI1` or `KIP1` magic (expected under the report's AES-CTR scheme). I did not decrypt it. Therefore the INI1 offset, INI1 hash and all seven KIP1 blob hashes are **SUPPLIED_REPORT_ONLY**, not independently recomputed.
- The 23.6.0 extracted tree contains sibling boot-image titles `0100000000000810` through `010000000000081f` (including `BootImagePackage_0100000000000819.cnmt`, `BootImagePackage_010000000000081b.cnmt`, and `BootImagePackageSafe_...` at 081a/081c), with four `/nx/package2` files present at different sizes (0819: 2,888,192; 081a: 3,719,680; 081b: 2,925,056; 081c: 3,756,544). Only title `0100000000000819` was examined by the Package2 extraction report; the other package2 variants are **NOT TESTED**.

### 5.2 Reported extraction chain (from `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` and `kip1_extraction_236.json`)

`Firmware.23.6.0.zip` -> NCA `6fbeea3424c73f1d8d0415601b148157.nca` (title `0100000000000819`, Data, RomFS) -> `/nx/package2` (2,888,192 B) -> package2 header decrypted with `package2_key_16` (key generation 0x16; version byte 32; entrypoint `0x60000`; section 0 size `0x2C1000`; body single section) -> INI1 at section offset **`0x8f000`**, size **`0x22B32C` = 2,274,092 B**, SHA-256 `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144`, process count 7 -> KIP1 entries below. Report build checks: NCA decryption verified by IVFC master hash (`key_area_key_application_00`); `PK21` magic at offset `0x150` after header decryption; `INI1` magic `0x494E4931` at section offset `0x8f000`; all seven entries valid `KIP1` magic `0x3150494B`, all segments BLZ-compressed (flags `0x7f` except boot `0x1f`). No copyrighted binaries are included in the report; hashes and metadata only.

### 5.3 KIP1 entries reported for 23.6.0 INI1

Offsets are offsets **inside INI1**. All hashes are as reported in the JSON/report (not recomputed here). My arithmetic check confirms every offset follows the previous entry and the end equals the INI1 size `0x22B32C`.

| # | Name | Title ID | Offset in INI1 | Size (bytes) | SHA-256 (reported) |
|---:|---|---|---:|---:|---|
| 0 | `FS` (`fsp-srv`) | `0100000000000000` | `0x10` | 1,379,748 (`0x150DA4`) | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| 1 | `Loader` | `0100000000000001` | `0x150DB4` | 161,648 (`0x27770`) | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` |
| 2 | `NCM` | `0100000000000002` | `0x178524` | 248,452 (`0x3CA84`) | `d324a29d982e0415b222f5ead7efa85746e602ea6eb5ff09b546f8a307a69768` |
| 3 | `ProcessMana` | `0100000000000003` | `0x1B4FA8` | 93,036 (`0x16B6C`) | `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e` |
| 4 | `sm` | `0100000000000004` | `0x1CBB14` | 38,648 (`0x96F8`) | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` |
| 5 | `spl` (`csrng`) | `0100000000000028` | `0x1D520C` | 69,908 (`0x11114`) | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` |
| 6 | `boot` | `0100000000000005` | `0x1E6320` | 282,636 (`0x4500C`) | `436e3015a13f21dc12b7b5047448d735508b03862e30f9d667579bca73431853` |

Checks: `0x10 + 0x150DA4 = 0x150DB4`; `+0x27770 = 0x178524`; `+0x3CA84 = 0x1B4FA8`; `+0x16B6C = 0x1CBB14`; `+0x96F8 = 0x1D520C`; `+0x11114 = 0x1E6320`; `+0x4500C = 0x22B32C` = INI1 size. **Arithmetic is consistent**; the hashes themselves cannot be checked without the decrypted payload.

### 5.4 Why `FS.kip1` and `spl.kip1` are not standalone NCAs

- `FS` (`fsp-srv`, Program/title ID `0100000000000000`) and `spl` (csrng service, title ID `0100000000000028`) are KIP1 system modules embedded in the `INI1` blob inside the decrypted Package2 image. They are loaded from that blob during boot, not installed as separate NCA titles in the NCA collection.
- Local check: `Firmware_23.6.0/NCA_METADATA.csv` has **no row** with title ID `0100000000000000` or `0100000000000028`; the 121 extracted title directories contain no directory for either title ID; the 238 raw NCAs / 238 plaintext NCA containers have no standalone FS or spl NCA. `TITLE_NAMES.csv` has no FS/spl entry.
- `ARTIFACT_ACQUISITION_236.md` top correction (2026-12-28) states this explicitly: `fsp-srv`/`csrng` are `FS.kip1`/`spl.kip1` in INI1/package2 title `0100000000000819`, have no own NCAs, and the same applies to 23.0.0. Its section 4.4 phrasing "absent at every build" and the top note clarify this means absent **as NCAs**, not absent from firmware.
- Counter-evidence checked: a standalone NCA or title directory with those IDs is absent from the 23.6.0 extraction; this is consistent with the embedded KIP1 rule and with the report's extraction chain, not proof that FS/spl code is absent.

### 5.5 23.0.0 and 23.5.0 mapping status

- **23.0.0:** `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` section "23.0.0 Status" says the firmware 23.0.0 archive was not available locally and marks it **SOURCE_UNAVAILABLE**; the 2026-12-28 correction asserts FS/spl are also in INI1/package2 title `0100000000000819` for 23.0.0, but provides no hashes. No 23.0.0 Package2/INI1/KIP1 hash is available in the named inputs. **UNKNOWN (no hashes).**
- **23.5.0:** No Package2/INI1/KIP1 extraction report for 23.5.0 is present in the named inputs. **UNKNOWN (not extracted in scoped evidence).**
- Local raw NCA sets `Firmware/` (tied to 23.0.0 by applet extraction) and `Firmware-2/` (tied to 23.5.0) each have 238 encrypted NCAs. This makes a future extraction feasible with the owner's existing authorized local setup, but it does not supply hashes now and I did not attempt decryption.

---

## 6. Missing components for a comparable filesystem/kernel audit

| Component | 23.0.0 | 23.5.0 | 23.6.0 | Needed for a comparable audit |
|---|---|---|---|---|
| BrowserDll NRO set (10 per version) | Present; hashes verified | Present; hashes verified | Present; hashes verified | None for identity; 23.6 core_3 `webkit_wkc` differs, so compare separately |
| Web applets (`systemWeb`, `openWeb`, NS) | `systemWeb`/`openWeb` present; NS not itemized | `systemWeb`/`openWeb` present; NS not itemized | All three present; hashes verified | No blocker for applets; NS 23.0/23.5 not itemized |
| Package2 NCA (title `0100000000000819`) identity | Expected per correction; hash **MISSING**; raw set `Firmware/` exists but unextracted | **MISSING**; raw set `Firmware-2/` exists but unextracted | Present: `6fbeea...nca`; `/nx/package2` verified encrypted bytes | Decrypt both raw sets with authorized local setup; record NCA + package2 + INI1 hashes |
| INI1 blob (`0x22B32C`) | **MISSING** | **MISSING** | Hash reported only (`1aafdd...`); blob not retained locally | Retain/verify decrypted INI1 hash; do not publish binary |
| `FS.kip1` (`fsp-srv`) | **MISSING** | **MISSING** | Metadata/hash only (`f48007...`); no KIP1 file available for disassembly | Extract and hash FS KIP1 from all three builds; then audit FS handlers |
| `spl.kip1` (`csrng`) | **MISSING** | **MISSING** | Metadata/hash only (`1ad113...`); no KIP1 file available | Extract and hash spl KIP1 from all three builds; then audit csrng handlers |
| Other KIP1 (`Loader`, `NCM`, `ProcessMana`, `sm`, `boot`) | **MISSING** | **MISSING** | Metadata/hash only | Extract/hash for comparable boot-module audit |
| Kernel payload inside Package2 body | **MISSING** | **MISSING** | Not separated/hashed in report; package2 body is "entire kernel + INI1" | Extract kernel region before INI1 (`0x8f000` offset area), hash it, audit separately |
| Package2 encryption keys | Not in repo (do not request/publish) | Not in repo | Not in repo (README: used locally only, not included) | Use owner's existing authorized local setup; never publish keys |
| Nintendo signature/authenticity result | **NOT TESTED** | **NOT TESTED** | **NOT TESTED** | Separate lawful signature verification; do not call IVFC check authenticity |
| Physical-console attribution | **UNKNOWN** | **UNKNOWN** | **UNKNOWN** (23.6.0 console label is not in logs) | Version/model capture and session log tied to artifact hash, only if a console is used |
| Other 39/45 resolved server binaries | Not extracted here | Not extracted here | Present as extracted mains; 39/45 ACL services resolved per report | Four unresolved service names are not enumerated in the named input -> **UNKNOWN**; do not guess |

**Largest specific gaps:** (1) FS.kip1 and spl.kip1 decompressed binaries and hashes for 23.0.0 and 23.5.0; (2) decrypted kernel payload and INI1/KIP1 binaries for 23.6.0 (only hashes/offsets reported); (3) cryptographic authenticity and physical-console binding for all builds. Until (1) and (2) are filled, the filesystem/kernel platform gap stays open even though 23.6.0 BrowserDll/applet/file identity is confirmed.

---

## 7. Reproducible, non-invasive acquisition and validation checklist

Rules for every step: work only on files the owner lawfully holds; never request, print, commit, or publish console keys, title keys, `prod.keys`, `title.keys`, certificates or device secrets; do not upload Nintendo binaries to external tools; keep raw outputs local; static analysis only; no console testing unless benign and owner-approved.

1. **Record the source.** Before copying, write down the exact source path and archive/container identity: filename, version label, byte size, SHA-256. For a ZIP, hash the ZIP and record the archive entry path. Never infer a build from a directory name alone; confirm with `buildinfo.dat` and the companion manifest. (Template fields already exist in `.pz_tmp/mariko/manifests/sample-manifest.template.json`.)
2. **Copy read-only and verify hashes.** Copy inputs to a read-only working directory and recompute SHA-256 with a local tool. Save results to a TSV. Compare against existing manifests (`Firmware_23.6.0/NCA_METADATA.csv`, `EXTRACTED_FILES_MANIFEST.csv`, `analysis/manifests/*.tsv`, `ARTIFACT_IDENTITY_MATRIX.tsv`). `python tools/artifact_identity_check.py > ARTIFACT_IDENTITY_CHECK.log` reproduces the checks in this report.
3. **Verify NCA-level identity and inventory.** For a new build, extract with the owner's existing authorized local tooling (the 23.6.0 tree used hactool; a second extractor was not used per README). Record: NCA count, each source NCA hash/size/title ID/content type, extracted file count and total bytes, hactool exit codes. Keep keys out of all outputs. Confirm that FS and spl do not exist as standalone title NCAs; record their absence rather than treating it as missing data.
4. **Extract Package2/KIP1 from the matching NCA.** Locate title `0100000000000819` data NCA in the 23.0.0 and 23.5.0 NCA sets using the authorized local key setup (no keys in the repo or chat). Decrypt header/body locally as in the 23.6.0 method, then record: NCA hash/size, `/nx/package2` hash/size, `PK21` magic at the expected header offset, INI1 offset/size/hash, each of the seven KIP1 names/title IDs/offsets/sizes/SHA-256, and the `INI1 size = 16 + sum(KIP1 sizes)` arithmetic. Do not publish the decrypted binaries; publish hashes/metadata only.
5. **Verify what can be verified locally.** For every claimed KIP1 hash, recompute it from the locally extracted KIP1 blob and mark "local hash verified". If only a report is available, mark "supplied report only". A supplied report hash is not an independent verification. For 23.6.0, compare the local extraction result to the reported FS `f4800749...` and spl `1ad1131e...`.
6. **Retain analysis-only copies for the next audit boundary.** Keep extracted `FS.kip1`, `spl.kip1`, the other five KIP1 blobs, and the kernel region in a local analysis store outside the published repository. Record hashes; do not commit binaries or keys. Only then start static disassembly/audit of `fsp-srv` (FS) and `spl`/`csrng`, separately per build and core.
7. **Keep authenticity separate.** If Nintendo signature validation is needed, run it separately with a lawful public verification procedure and record the result in its own field. Internal IVFC hashes, matching hashes and `buildinfo` values are integrity/consistency evidence, not vendor authenticity. Do not state "authentic" without a completed signature-chain check.
8. **Console attribution only if a console is used.** Record model and firmware from Settings/photo/system version, match the artifact `buildinfo` revision, and save a timestamped session log that contains the firmware string. Never bypass an update-required prompt. If no console is used, mark attribution `UNKNOWN`.
9. **Stop conditions.** If a named input, NCA, key, or extraction step is absent, stop that branch and mark `UNKNOWN`; never substitute a similarly named file. Do not merge builds (`23.0.0`, `23.5.0`, `23.6.0`), cores (`core_0`, `core_3`), or console target `23.0.1`. Do not claim a vulnerability from metadata alone. No uncontrolled allocation-failure, OOM, or exploit testing.
10. **Publish only sanitized identity outputs.** Commit the checklist result, a TSV matrix (sizes/hashes/source/confidence), a validation log, and a report with plain-language summary and self-review. Exclude keys, decrypted binaries, private paths, and console identifiers.

---

## 8. Priority order for the next audit boundary

Priority is based on what is actually acquirable now:

1. **P0 — Extract 23.0.0 and 23.5.0 Package2/INI1/KIP1 from the existing local raw NCA sets using the owner's authorized local setup.** `Firmware/` (23.0.0, 238 NCAs) and `Firmware-2/` (23.5.0, 238 NCAs) are already on disk; the 23.6.0 extraction proves the method. Deliverable: version matrix of NCA/package2/INI1 hashes and seven KIP1 hashes for all three builds. Feasibility: high if local keys are available; keys must not be requested or published. This closes the largest identity gap.
2. **P1 — Retain/verify 23.6.0 FS.kip1 and spl.kip1 and start the static FS service audit.** The 23.6.0 report already gives expected hashes (`f4800749...`, `1ad1131e...`); re-extract locally to confirm them, then audit `fsp-srv` filesystem commands and `spl`/`csrng` handlers. This directly targets the largest unaudited platform gap named in the task.
3. **P2 — Extract and hash the kernel payload from Package2 (23.6.0, then 23.0.0/23.5.0).** The report calls the body "entire kernel + INI1"; without separating and hashing the kernel region, no kernel comparison is possible. Feasibility: high after P0; keep separate from userland server analysis.
4. **P3 — Authenticity and console attribution.** Only after hash identity: lawful signature validation (separate verdict) and, if a console session is used, a firmware-recorded log/photo tied to the build. Feasibility: medium; not a prerequisite for static parser audits.
5. **P4 — Remaining boot KIPs (`Loader`, `NCM`, `ProcessMana`, `sm`, `boot`) and the four unresolved servers (names not in scoped input).** Lower priority than FS/spl; do not guess their identity from offset or name patterns.

---

## 9. Missing, unknown, and counter-evidence summary

- **Missing named path:** `reports/i18n-codec-runtime-236-identity_v2/I18N_CODEC_RUNTIME_236_IDENTITY.md` is absent; the non-`_v2` file exists. Under the strict rule I did not use it as a substitute; only re-verified identity facts (peer/core_0 equality) from local files were used.
- **Missing hashes:** 23.0.0 and 23.5.0 NCA/package2/INI1/KIP1 hashes; kernel hashes all builds; decrypted KIP1 binary availability all builds; `Firmware.23.6.0.zip` archive hash (not in local tree).
- **Not recomputed:** INI1 hash and all seven KIP1 blob hashes for 23.6.0 (supplied report/JSON only; local package2 is encrypted and no keys were used). I did verify NCA/package2 hashes and KIP1 offset/size arithmetic.
- **Unknown:** cryptographic Nintendo authenticity; physical console attribution for every artifact; the four unresolved ACL services; package2 contents of sibling boot-image titles 081a/081b/081c; 23.0.1 scope; semantics of any 23.6.0 code difference (only `core_3 webkit_wkc` differs from 23.5.0; no disassembly was done here).
- **Counter-evidence / corrections applied:** the report's original "fsp-srv and csrng absent at every build" is corrected by its own top note and RESEARCH_SUMMARY 2026-12-28 to "absent as standalone NCAs, present as FS.kip1/spl.kip1 in INI1/package2 title 0100000000000819"; the 23.6.0 directory label and console probe label "23.6.0" are not firmware-in-log evidence; local `Firmware/` and `Firmware-2/` are tied to 23.0.0/23.5.0 only by the applet extraction summary, not by a global version file.

---

## 10. Supporting outputs

- `tools/artifact_identity_check.py` — read-only checker; exit 0 on PASS.
- `ARTIFACT_IDENTITY_CHECK.log` — captured check output (all count/hash checks PASS, including 23.0.0/23.5.0 applet and source-NCA rows and the 23.6.0 file/package2 checks).
- `ARTIFACT_IDENTITY_MATRIX.tsv` — 69 artifact rows with version, family, artifact, path, bytes, SHA-256, source, confidence, note (includes all 30 NRO containers with decompressed hashes, applet binaries, buildinfo, source NCAs and reported KIP1 rows).

---

## 11. Self-review checklist

| Requirement | Status | Evidence |
|---|---|---|
| Work only from exact named reports/artifacts; absent input -> stop branch, mark UNKNOWN; no substitute | **DONE** | Named paths used and hashed (Section 2); `_v2` path absent and recorded; I18N branch marked out of scope/UNKNOWN; no unrelated source used |
| Record artifact filename, build label, byte size, SHA-256 whenever available | **DONE** | Section 2, 4, 5 tables; all 30 NROs and applets in `ARTIFACT_IDENTITY_MATRIX.tsv`; named input sizes/hashes Section 2 |
| Distinguish archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | **DONE** | Section 3 four subsections; verdict table separates each |
| State address convention for every address; do not mix | **DONE** | Section 1: file/container offsets; NRO convention stated when quoted; no disassembly addresses used |
| Cite report section, path, hash, test or log for material claims | **DONE** | Every section cites report/hash/TSV/local check; arithmetic check in Section 5.3 and script |
| Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Section 3, 5, 6, 9; counter-evidence paragraph Section 9 |
| Task 1: inventory 23.0.0/23.5.0/23.6.0 artifacts with size/hash/source/confidence | **DONE** | Section 4; 69-row TSV; local hashes verified for NRO/applet/BrowserDll/package2; source/confidence columns |
| Task 2: separate firmware labels, metadata, log labels, buildinfo, authenticity | **DONE** | Section 3; buildinfo table; 23.6.0 console label "firmware not in log" |
| Task 3: verify Package2/INI1 mapping for FS/spl and why not standalone NCAs | **PARTIAL** | Mapping verified as reported + arithmetic checked + NCA/title metadata verified; KIP1 hashes not independently recomputed because package2 is encrypted and keys not used; 23.0.0/23.5.0 hashes missing |
| Task 4: identify missing filesystem/kernel/Package2 components for comparable audit | **DONE** | Section 6 table; P0/P1 priorities Section 8 |
| Task 5: reproducible non-invasive acquisition/validation checklist; no keys/secrets requested or published | **DONE** | Section 7; no keys appear anywhere |
| Task 6: version/artifact matrix and prioritized next audit boundary | **DONE** | Section 4 and Section 8 |
| Required output `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` with plain-language summary and self-review | **DONE** | This file, summary at top, Section 11 here |
| Verdict matches evidence; no defect/bug/jailbreak claim without proof | **DONE** | Verdict `PARTIAL`; no vulnerability claim; missing items openly marked |
| Verify every address/hash/count/quoted claim against actual files; state what was not analyzed | **DONE / HONEST** | Script PASS log; counts checked; KIP1/INI1 and binary code not independently analyzed (marked supplied report); no disassembly performed |
| Fix anything wrong or missing; list unfixable gaps openly | **DONE** | Found and corrected my own NCA-size vs extracted-bytes error in script; title-dir count adjusted to directories only; unfixable gaps listed in Sections 6 and 9 |

**Self-review conclusion:** Checklist is DONE except Task 3, which remains PARTIAL for the honest reason above (encrypted package2, no independent KIP1 hash recomputation, no 23.0.0/23.5.0 KIP1 hashes). The `PARTIAL` verdict is therefore consistent with the evidence.
