# IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md

**Project Zero — Phase 3 IPC report audit — provenance and build-matching audit of `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX`**
**Date:** 2026-12-29
**Scope:** Static provenance audit only. No console, emulator, runtime execution, malformed IPC or access-control bypass was used. No vulnerability, crash, exploit primitive, privilege escalation or jailbreak is claimed.

**Audit verdict:** `PROVENANCE_AUDIT_PARTIAL`
**Row survival:** **9 of 13 rows survive** as build-matched 23.6.0 command-ID rows (rows 4–12). **4 of 13 rows are downgraded to `UNKNOWN`** (rows 1–3 and 13) because one side is missing. **0 of 13 rows have a fully verified descriptor layout.** **0 of 13 rows may be carried to another firmware version** without re-derivation.

---

## 1. Plain-language summary

I audited all 13 rows of the Task 9 matrix (`IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` and `.tsv`). For each row I checked where the client evidence and server evidence come from, which firmware build each artifact belongs to, how the binary was extracted or decoded, and when the source report was written. I re-hashed the local matrix, reports and firmware artifacts. I re-checked the cited client and server instructions with Capstone. I also reproduced `FS.kip1` from the verified 23.6.0 Package2 in memory and checked the fsp-srv dispatcher and handler landmarks directly.

Nine rows have both a client side and a server side at 23.6.0: five nifm rows and four fsp-srv rows. They survive as **command-ID matches**, but their descriptor type, alignment, wire encoding and ownership are still `UNKNOWN`. Four rows have no client side in the available artifacts: the three bsdsocket rows and fsp-srv command 51. I downgraded those four rows to `UNKNOWN` instead of calling them `SERVER_ONLY` matches. No row can be copied to 23.0.0 or 23.5.0, because no build-matched server binaries exist for those builds and no byte-identical binary proof was made. Two provenance defects were found in the matrix's own prose/TSV: the `ownership` column still says "client-owned" in four rows although the matrix correction C7 says ownership is `UNKNOWN`; and the nifm flat-image hash in the matrix differs from the earlier nifm report because the earlier report's "uncompressed" image kept a `0x100`-byte header (addresses `0x100` higher). Both are recorded below.

---

## 2. Inputs and artifact identity

### 2.1 Matrix and named input reports

All hashes below were recomputed on disk during this audit (`tools/ipc_cmif_matrix_provenance_audit.py`, exit 0, `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.log`). The original matrix files were **not modified**; their hashes still equal the values recorded in Task 9.

| Artifact / report | Bytes | SHA-256 | Build / scope | Body date / extraction date | Source and role |
|---|---:|---|---|---|---|
| `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | 38,092 | `da6165083177fe87703edad4e25e4f0b300170d0703e5451b5ee1681a8bd731d` | 23.6.0 matrix | 2026-12-29; file mtime 2026-12-29 13:08:50 | Task 9 main report; audited input |
| `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.tsv` | 7,703 | `a272fce212cbccdce82a4a3c25d76c0899fb627702b9c05ddfc0491ee79258e5` | 23.6.0, 13 rows | 2026-12-29; mtime 13:08:44 | Machine-readable matrix; audited input |
| `IPC_CMIF_COMMAND_MATRIX_AUDIT.log` | 6,621 | `27993c5f9a33b76fb6bfcbc6d4cc491d98b78fbf4a0717285caf0e60bffe63af` | 23.6.0 | 2026-12-29; mtime 13:08:44 | Task 9 script output; audited input |
| `tools/cmif_command_matrix_audit.py` | 21,292 | `3a9dc56c755ea9538a69223cc8355a9adf43fff06b85ef6c6742a6db2efd05ac` | read-only verifier | recorded in Task 9 §11 | Task 9 verification script |
| `reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | 31,312 | `45a65b4523c71be1145000081a840b9bca3b12e22581513b19d8f91e16eefb3d` | 23.6.0 servers + 23.0/23.5 applets | 2026-12-29; correction 2026-12-29 | Named input; exact blob from `.pz_tmp/repo` commit `16adb95`, path in history; extracted copy `.pz_tmp/task9_inputs/history/` |
| `reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md` | 35,457 | `fd07afa7fc8efb6d921be3a1bc0a6aff2a06344e84876fccd3866ee795abae8e` | 23.0/23.5 applets, 23.6.0 servers | No `Date:` line in body; file mtime 2026-12-29 12:49 | Named input; exact blob from `.pz_tmp/repo` commit `301b9ec`; extracted `.pz_tmp/task9_inputs/` |
| `reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | 23.6.0 servers; 23.0/23.5 comparison | 2026-12-27; file mtime 2026-12-29 12:49 | Named input; `.pz_tmp/task9_inputs/` |
| `reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` | 23.0.0 / 23.5.0 applets | 2026-12-21; correction 2026-12-27 | Named input; `.pz_tmp/task9_inputs/` |
| `reports/bsdsocket-zero-length-descriptor-read/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md` | 11,792 | `3b7980badd2c64c3dd03431074cb03446869980510f96f1d289b57478b183669` | 23.6.0 bsdsocket | Correction block 2026-12-29; file mtime 2026-12-29 13:02 | Named input; exact blob from `.pz_tmp/repo` commit `1d3b2cd`; extracted `.pz_tmp/task9_inputs/history/` |
| `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` | 37,672 | `57e81f07f1c78116a54ff579b5e06cc7409bba3a3a9fee84d341e93b2b13a491` | 23.6.0 `FS.kip1` | 2026-12-28; correction 2026-12-28 | Cited fsp-srv source; `.pz_tmp/task9_inputs/` |
| `IPC_NIFM_DISPATCH.md` | 26,805 | `65d6d9ecadb988b1ae4c0eb8310596e7058da5f12b0190c3cde3741c90319632` | 23.6.0 nifm | 2026-12-27; correction 2026-12-28 | Cited nifm source; `.pz_tmp/task9_inputs/` |
| `IPC_NIFM_CLIENT_COMPARISON_git.md` | 33,729 | `b365a8dd9cc001b74295fe63abf4965b49e1e28a036d4680ee42837749e293a2` | 23.6.0 nifm/applets | 2026-12-28; correction 2026-12-28 | Cited nifm comparison; `.pz_tmp/task9_inputs/` |
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | 34,783 | `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` | 23.6.0 bsdsocket | No `Date:` line in body; references 2026-12-28 correction; mtime 2026-12-28 23:35 | Workspace supporting report; rows 1–3 |
| `BSDSOCKET_RETAIL_REACHABILITY.md` | 37,820 | `f0ed5f09e11f6e7b91092f8a022d4a07b15cead5b740a2fe52ac5c299d048925` | 23.6.0 bsdsocket/applets | 2026-12-28; mtime 2026-12-29 00:20 | Workspace supporting report |
| `BSDSOCKET_DISPATCH_143.tsv` | 7,199 | `10128767f1e75ce32dd370d2c024306b50195400fb953d2ee0cf889073053609` | 23.6.0 bsdsocket | mtime 2026-12-28 23:29 | Workspace supporting table |
| `BSDSOCKET_SELECTED_TRACE.tsv` | 3,299 | `c2f2a441850202014a84ffe3b67f2fb4d0cd0822ace8448d358a066992ec1526` | 23.6.0 bsdsocket | mtime 2026-12-28 23:29 | Workspace supporting trace |
| `FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md` | 40,114 | `f68680d87bd2c5e880b7da1f3780c305773b7609441c4637e009c9275a09d910` | 23.6.0 Package2/INI1/KIP1 | 2026-12-29 | Task 10 report; supports `FS.kip1` hash chain |

The two reports recovered from git history are the exact repository paths named in Task 9 §1. No similarly named file was substituted. The body of `IPC_DISPATCH_AUTH_BOUNDARIES.md` and `BSDSOCKET_HANDLER_INPUT_AUDIT.md` has no explicit `Date:` line; their dates are inferred from correction notes and filesystem mtime and are labelled **PARTIAL (date field)** below where it matters.

### 2.2 Firmware binary artifacts (hashes recomputed locally)

| Artifact | Path under `Firmware_23.6.0` | Bytes | SHA-256 | Build identifier evidence | Convention |
|---|---|---:|---|---|---|
| `bsdsocket main` (NSO0, flags `0x3f`) | `titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` | NSO0 header build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000`; **no `buildinfo.dat`** → build label 23.6.0 from firmware tree/CNMT only (**INFERRED**) | flat decompressed NSO0 VMA, `.text` at `0x0` |
| `bsdsocket main.npdm` | same NCA `section0/main.npdm` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | ProgramId from title tree | file hash only |
| `nifm main` (NSO0, flags `0x3f`) | `titles/010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` | NSO0 build-id `2e29b2674bf76671333c96f3272b1ca6cecf8477000000000000000000000000`; **no `buildinfo.dat`** → label 23.6.0 **INFERRED** from firmware tree/CNMT | flat decompressed NSO0 VMA, `.text` at `0x0` |
| `nifm main.npdm` | same NCA `section0/main.npdm` | 1,288 | `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` | ProgramId from title tree | file hash only |
| `nifm main.flat.bin` | `.pz_tmp/nifm_acq_work/nifm/main.flat.bin` | 1,195,736 | `c36ba0e9a1d3999bda94ca89435d60be1316b7f7ca542bd2fd2023ba5cd82d33` | derived from `nifm main` above | flat decompressed NSO0 VMA, `.text` at `0x0` |
| `systemWeb main` (NSO0, flags `0x3f`) | `titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | `buildinfo.dat`: revision **56242**, date **2026-11-25 22:45**, `nup_version:23.6.0`, netfront 3.31.19/0.31.5 (SHA-256 `e0b72d09df7d4d315005716a18e3865601764d6a88dbf9139e98a96024cc031e`); NSO0 build-id `e757e07673f4860eb57eb1ad154e9020a8520a08000000000000000000000000` | flat decompressed NSO0 VMA, `.text` at `0x0` |
| `systemWeb main.flat.bin` | `.pz_tmp/nifm_acq_work/systemWeb/main.flat.bin` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` | derived from `systemWeb main`; listed in `.pz_tmp/nifm_acq_work/extraction_summary.json` | flat decompressed NSO0 VMA |
| `systemWeb main.npdm` | same NCA `section0/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | title tree | file hash only |
| `openWeb main` (NSO0, flags `0x3f`) | `titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | `buildinfo.dat`: revision **56242**, date **2026-11-25 22:40**, `nup_version:23.6.0` (SHA-256 `a61658d1f7c580c5e59750682dcfec1e4bb4a00638e90c0934ad049d2c97d1dd`); NSO0 build-id `41a9b91dedc94db13b33355c494297d9f752e1ec000000000000000000000000` | flat decompressed NSO0 VMA |
| `openWeb main.flat.bin` | `.pz_tmp/nifm_acq_work/openWeb/main.flat.bin` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` | derived from `openWeb main` | flat decompressed NSO0 VMA |
| `openWeb main.npdm` | same NCA `section0/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | title tree | file hash only |
| `/nx/package2` | `titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2` | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` | 23.6.0 Package2 NCA; INI1 `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` | Package2 / INI1 file offsets |
| `FS.kip1` (reproduced in memory, not written to disk) | Package2 section 0 offset `0x8F000` + INI1 offset `0x10`, KIP1 #0 `FS`, TID `0100000000000000` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` | reproducible from verified Package2→INI1→KIP1 chain (Task 10 §4.3 and this audit); no `buildinfo.dat` | **KIP1 VA load base 0** (byte offset in decompressed image) |

Extraction method overall: NSO0/app images were LZ4-block decompressed as recorded in `.pz_tmp/nifm_acq_work/extraction_summary.json`; instruction checks use Capstone 5.0.7 AArch64 on the headerless flat image (`.text` = VMA `0x0`). `FS.kip1` was decrypted/extracted/decompressed **in memory only** through `package2_key_16` from the owner's local key file using the existing Task 10 procedure; no key bytes or firmware bytes were printed or written. Dates: flat images mtime 2026-12-28 20:15:19; matrix 2026-12-29 13:08; this audit 2026-12-29.

### 2.3 Four identity layers (kept separate)

- **Archive identity — VERIFIED for local bytes.** All local matrix/report/firmware hashes above match the values recorded in the Task 9 and Task 10 reports and in `REPRODUCIBILITY_MANIFEST.tsv` entries checked here. This proves local byte identity, not origin.
- **Internal build consistency — VERIFIED for applets; INFERRED for server binaries; VERIFIED by hash chain for `FS.kip1`.** Both 23.6.0 applets carry `buildinfo.dat` with revision 56242 and `nup_version:23.6.0`. The `bsdsocket` and `nifm` server images have **no `buildinfo.dat`** in the 23.6.0 tree (0 files found); their 23.6.0 label comes from the firmware extraction tree/CNMT and matching hashes, which Task 10 §5.2 also labels **INFERRED**. `FS.kip1` has no standalone NCA or buildinfo; its 23.6.0 identity is the reproduced Package2/INI1/KIP1 hash chain.
- **Nintendo cryptographic authenticity — NOT TESTED.** No NCA signature, ticket or certificate-chain verification was done in this audit. Task 10 §4.5 verified the PK21 header signature only; that is not full firmware authenticity.
- **Physical-console attribution — UNKNOWN / NOT TESTED.** No console log, device ID or session binds these local artifacts to a physical console.

---

## 3. Address conventions (no mixing)

1. **Client applets (`systemWeb`, `openWeb`) and servers `bsdsocket`, `nifm`:** every address in this audit and in the matrix rows is a **flat decompressed NSO0 VMA with `.text` at `0x0`**. The flat files are headerless; `image[vaddr]` is the byte at offset `vaddr` in the flat buffer.
2. **Prior nifm report convention discrepancy (audit finding):** `IPC_NIFM_DISPATCH.md` §2.1 lists a "decompressed image" of **1,195,992 bytes** with SHA-256 `c926fe58fa8c7d91077980c0f7feb470017f9d24175b2f552a4a61c97702c546` and table handler addresses **`0x100` higher** than the matrix. The matrix's flat image is **1,195,736 bytes** (`c36ba0e9...`), exactly `0x100` smaller, and its landmarks verify at the corrected addresses (`0x81e50`, `0x82330`, `0x82440`, `0x879d0`, etc.). The difference is the `0x100`-byte NSO header retained in the older "uncompressed" artifact. The matrix uses the headerless convention consistently; anyone comparing addresses with the older table must apply the `0x100` adjustment and must not mix the two conventions. This is a **documented provenance difference**, not a failed landmark: all matrix nifm landmarks pass on `c36ba0e9...`.
3. **fsp-srv (`FS.kip1`):** every server address is a **KIP1 VA with load base 0** (byte offset in the decompressed `FS_image.bin`), never an NSO VMA. `.text` is `0x0–0x1E02A4`; `.rodata` starts at `0x1E1000`; `.data` at `0x24A000`. Client fsp-srv addresses remain flat NSO VMA.
4. **Package2/INI1 offsets** (`0x8F000`, `0x10`) are file/container offsets inside decrypted Package2, not code VMAs.

---

## 4. Build-matching rules (explicit)

These rules decide when a command ID or descriptor layout may be kept or carried, and when it must be re-derived. They are applied to every row in §6.

| Rule | Requirement | If met | If not met |
|---|---|---|---|
| **BM-1 Same-build** | Client and server evidence must both resolve to the target build. Accepted identifiers: `buildinfo.dat` (`nup_version` + revision), firmware tree/CNMT with matching artifact SHA-256, NSO0 build-id, or a reproduced Package2→INI1→KIP1 hash chain. A server binary with no internal build stamp may be accepted only as **INFERRED_BUILD** when its SHA-256 matches the target firmware tree/CNMT and a second independent artifact in the same chain is verified. | Row may be evaluated at that build. | Row cannot be a build match; mark `UNKNOWN` at row level. |
| **BM-2 Two-sided** | Both a client artifact and a server artifact for the command must exist in the target build. | Command-ID match may be evaluated. | Row is not a command match. Downgrade match status to **`UNKNOWN`** (server-only or client-only facts may be retained separately, labelled one-sided). |
| **BM-3 Command ID** | The command ID must be shown on both sides at the same build: client method table + wrapper/builder constant and server dispatch table/switch/trampoline → handler. Numeric coincidence across different PMs/tables is not a match. | Command-ID part may survive as `CMD_ID_MATCH`. | Command match `UNKNOWN`. |
| **BM-4 Descriptor layout** | Descriptor type, count, size, direction, alignment, address/size encoding, handle transfer and ownership must be proven from both builder and server decode instructions at that build. Observed constants (e.g. `w5=0x30`, `0x301`, `0x17c`) are not by themselves a descriptor type or ownership proof. | Only the proven fields may be recorded as VERIFIED; others stay `UNKNOWN`. | Descriptor fields are `UNKNOWN`; row cannot claim descriptor reconciliation. |
| **BM-5 Cross-version carry — allowed** | Carry a command ID or descriptor claim from build A to build B **only if** (a) the relevant client/server binaries have identical SHA-256 (byte-identical artifact), or (b) both builds have independent artifact hashes and the same instructions at every cited landmark/builder/handler and the same command ID, or (c) both builds carry matching `buildinfo.dat` revision **and** the code bytes match at every cited landmark (revision label alone is insufficient). | Carry only the fields actually checked in both builds; record both builds' hashes/addresses. | Do not carry; re-derive on build B. |
| **BM-6 Cross-version carry — forbidden** | Version proximity, similar directory layout, or "no change reported" is not proof. A build B without the matching server artifact (e.g. 23.0.0/23.5.0 servers missing here) has **no** carryable command or descriptor claim. | n/a | Every unverified field on build B is **`UNKNOWN`** until re-derived. |
| **BM-7 Report-only evidence** | A report-only claim may support the matrix only if the report names artifact + hash + build + extraction method + date, and the artifact hash chain is independently reproduced in the target build. | After re-verifying the cited landmarks at that hash, treat as locally supported. | Remain `UNKNOWN` or re-derive. |
| **BM-8 Provenance completeness** | Every row must record for both sides: source artifact filename/path, size, SHA-256, build identifier, extraction/decoding method and date, plus address convention. Missing fields are recorded, not guessed. | Row may survive audit. | Missing provenance -> `UNKNOWN` for that side/field. |
| **BM-9 No promotion** | Undecoded wire fields, handle semantics, ownership/mapping and runtime reachability stay `UNKNOWN`; no security/vulnerability conclusion follows from a suspicious pattern. | n/a | Keep `UNKNOWN`; no exploit/crash/jailbreak claim. |

**Cross-version answer in one line:** a 23.6.0 command row may be used only for 23.6.0. To use it on 23.0.0 or 23.5.0 (or any other build), you must re-derive it from that build's client and server artifacts unless the binary is byte-identical or every cited landmark is independently verified there. For the descriptor layout (type/count/size/direction/alignment/encoding/ownership), there are currently **no** fully carry-eligible fields in any row.

---

## 5. What this audit re-verified locally

`tools/ipc_cmif_matrix_provenance_audit.py` ran with exit code 0 and **0 FAIL lines** (`IPC_CMIF_MATRIX_PROVENANCE_AUDIT.log`, 12,639 B, SHA-256 `47d7993596838544b457474f8b0b6e8d53ae19f2325fc6f928d4edd5ff2cfa2b`). It checked:

- **Document/input hashes:** matrix MD/TSV/log/tool, the five named inputs, cited fsp/nifm reports, bsdsocket handler/reachability reports and supporting TSVs — all match.
- **Firmware artifacts:** bsdsocket, nifm, systemWeb, openWeb `main` and `main.npdm`, `/nx/package2`, and all three flat images — all match.
- **Build identifiers:** systemWeb/openWeb `buildinfo.dat` revision 56242, dates 2026-11-25, `nup_version:23.6.0`; bsdsocket/nifm have 0 `buildinfo.dat` files; NSO0 build-ids recorded.
- **bsdsocket landmarks (flat NSO0 VMA):** `0x74c50 subs x8,x8,#0xc`; `0x74c7c ldr x8,[x8,#0x10]`; `0x74cac stp x9,x10,[sp]`; `0x759d4 subs x8,x8,#0x20`; `0x75a08 ldr x8,[x8,#0x10]`; `0x75ba0 subs x8,x8,#0xc`; `0x75bcc ldr x8,[x8,#0x10]`; handler entries at `0x74bf0` (cmd 0x15), `0x75960` (0x1d), `0x75b40` (0x1e).
- **nifm landmarks (flat NSO0 VMA):** PM2 entry `0x81e50 sub sp,sp,#0x30`; PM3 handlers `0x82550` (cmd 1, `0x82564 mov w8,#4`), `0x82a30` (cmd 5, `0x82a44 mov w8,#0x17c`); PM4 switch `0x879d0` with `0x879f8 cbz w4,#0x87b24`, `0x87a00 b.eq #0x87bdc`, `0x87a0c mov x19,x8`, `0x87a58 b.eq #0x87bc4`, `0x87a60 b.eq #0x87c50`, `0x87a6c mov x19,x8`.
- **systemWeb client landmarks (flat NSO VMA):** nifm tables `0xb6a4d0` (entries `0x5de9a0`, `0x5deaa0`, `0x5de9c0`) and `0xb6a790` (entries 0/2/5 = `0x75c50`, `0x1d6080`, `0x5df590`); wrappers `0x5de9a4 mov w2,#4`, `0x5de9a8 mov w3,#1`, `0x5de9ac b #0x74630`, `0x5deb94 mov w2,#0x17c`, `0x5deb98 mov w3,#5`, `0x5deb9c b #0x74630`; PM4 wrappers `0x75c54 mov w1,wzr`, `0x1d6084 mov w1,#2`, `0x5df594 mov w1,#5`; fsp tables `0xb49eb0[6]=0x1d4f90`, `0xb49eb0[18]=0x1d52d0`; wrappers `0x1d4f94/98/9c`, `0x1d5074/78/7c`, `0x1d5274/78`, `0x1d5294/98`; builders `0x74630`, `0x73a60`, `0x1d5620`, `0x1d5a40`, `0x1d6b20` header/SFCI stores (`0x1d56a8 mov x10,#6`, `0x1d56ac movk x10,#1,lsl#16`, `0x1d56b4 movk x10,#0xc,lsl#32`, etc.).
- **Typeinfo presence check:** `N2nn5fssrv2sf16IFileSystemProxyE` and `N2nn4nifm6detail14IStaticServiceE` are present in both 23.6.0 applet flats; `bsdsocket`/`IBsd` string is absent from both.
- **`FS.kip1` in-memory re-verification:** reproduced `FS.kip1` is 1,379,748 bytes with SHA-256 `f4800749...dd45`; INI1 at Package2 section offset `0x8F000`; KIP1 #0 at INI1 offset `0x10`; sections `.text` VA `0x0` (decomp `0x1E02A4`, comp `0x1041D4`), `.rodata` `0x1E1000` (decomp `0x685E4`), `.data` `0x24A000` (decomp `0x1F558`). Verified strings `fsp-srv` at `0x1E2DD1`, `fsp-pr` `0x1E2DD9`, `fsp-ldr` `0x1E2DE0`, RTTI `N2nn5fssrv2sf16IFileSystemProxyE` at `0x1E9298`. Verified dispatcher `0x5580` (`sub w8,w4,#1`; `cmp w8,#0x513`; `b.hi #0x55A8`; `adrp x9,#0x1E2000`; `add x9,x9,#0x551`; `adr x10,#0x55A4`; `ldrb w11,[x9,x8]`) and trampoline resolution for all selected fsp-srv rows:
  - cmd 1: index `0` → trampoline `0x55A4` → `0x57E0`;
  - cmd 7: index `9` → `0x55C8` → `0x5B10`;
  - cmd 10: index `54` → `0x567C` → `0x60F0`;
  - cmd 11: index `99` → `0x5730` → `0x6320`;
  - cmd 51: index `27` → `0x5610` → `0x8C10`.
  Handler checks verified: `0x5838 subs x8,x8,#8` / `0x583c b.lo #0x5900`; `0x6380 subs x8,x8,#4` / `0x6384 b.lo #0x6444`; `0x63B4 add x8,sp,#0x18`, `0x63B8 ldur x2,[x29,#-0x10]`, `0x63BC add x1,sp,#0x10`, `0x63C0 stp x8,xzr,[sp,#0x10]`; `0x8C68 subs x8,x8,#0x48` / `0x8C6C b.lo #0x8D5C`, `0x8CB4 cmp w8,#6` / `0x8CB8 b.hi #0x8CF0`, `0x8CBC ldrb w8,[sp,#0x61]` / `0x8CC0 cmp w8,#1` / `0x8CC4 b.hi #0x8CF0`.

**Honesty note on my FS BLZ helper:** my independent port of the BLZ decompressor returned 1,966,730 bytes for the `.text` section while the KIP1 header declares `0x1E02A4` = 1,966,756 (26-byte tail difference from footer/padding handling). All cited landmarks are far below the `.text` end (`≤ 0x8CC4`), the 26-byte difference does not touch them, and the full `FS.kip1` blob hash matches `f4800749...`. I did **not** compare a full `FS_image.bin` hash against the older report's `FS_image_reloc.bin` hash (`548736ea...`).

---

## 6. Per-row provenance audit (13 rows)

Machine-readable source: **`IPC_CMIF_MATRIX_PROVENANCE_AUDIT.tsv`** (10,173 B, SHA-256 `5aec9df1f59e0b0b59984b5b82c07016a962b33a55447d07fbc9a60bf116254a`), columns include original status, client/server provenance, build identifier, extraction method, date, BM-1…BM-6 results, audited verdict and downgrade reason.

Legend for verdict: **SURVIVES_CMD_MATCH** = both sides present at 23.6.0, command ID matched, row may stay in the 23.6.0 matrix with descriptor fields still `UNKNOWN`; **DOWNGRADED_TO_UNKNOWN** = row cannot be a command match under BM-2 (one-sided), so match status becomes `UNKNOWN`.

| # | Service / cmd | Client provenance (artifact, build id, method, date) | Server provenance (artifact, build id, method, date) | BM outcome | Audited verdict |
|---:|---|---|---|---|---|
| 1 | bsdsocket PM `0x71e60` / `0x15` | `UNKNOWN`: no bsdsocket `CmifProxy` typeinfo or builder found in 23.6.0 systemWeb/openWeb flats (23.6.0 buildinfo rev 56242 checked; method: string scan + Capstone; 2026-12-29) | LOCAL 23.6.0 `bsdsocket main` `f1be57c1...` (NSO build-id `4603b9b0...`; no buildinfo → **INFERRED_BUILD**); wrapper `0x74bf0`; raw min `0xc` `0x74c50`; ctx vtable `+0x10` at `0x74c7c`; source `BSDSOCKET_HANDLER_INPUT_AUDIT.md` `5e26c9ee...` (date inferred 2026-12-28/29; body undated); re-verified 2026-12-29 | BM-1 partial; BM-2 **FAIL**; BM-3 n/a; BM-4 descriptor layout `UNKNOWN`; BM-5/BM-6 PASS; BM-7/BM-8 PASS server only | **DOWNGRADED_TO_UNKNOWN** — one-sided; server-only facts kept separately |
| 2 | bsdsocket PM `0x71e60` / `0x1d` | `UNKNOWN` (same; no client builder in 23.6.0 applets) | LOCAL 23.6.0 `bsdsocket main` `f1be57c1...`; wrapper `0x75960`; raw min `0x20` `0x759d4`; ctx vtable `+0x10` `0x75a08`; same source/date | BM-2 **FAIL**; descriptor layout `UNKNOWN` (client missing) | **DOWNGRADED_TO_UNKNOWN** |
| 3 | bsdsocket PM `0x71e60` / `0x1e` | `UNKNOWN` (same; no client builder in 23.6.0 applets) | LOCAL 23.6.0 `bsdsocket main` `f1be57c1...`; wrapper `0x75b40`; raw min `0xc` `0x75ba0`; ctx vtable `+0x10` `0x75bcc`; same source/date | BM-2 **FAIL**; descriptor layout `UNKNOWN` (client missing) | **DOWNGRADED_TO_UNKNOWN** |
| 4 | nifm PM3 `0x82330` / `0x1` | LOCAL 23.6.0 `systemWeb main.flat.bin` `713f0838...` (from `e671165c...`, buildinfo rev 56242, 2026-11-25, `nup_version 23.6.0`); table `0xb6a4d0` → `0x5de9a0` (`w2=4,w3=1`) → builder `0x74630`; re-verified 2026-12-29 | LOCAL 23.6.0 `nifm main.flat.bin` `c36ba0e9...` (from `c149c8dd...`, NSO build-id `2e29b267...`; no buildinfo → **INFERRED_BUILD** from tree/CNMT); switch `0x82440` → `0x82550` (`0x82564 mov w8,#4`); `IPC_NIFM_DISPATCH.md` `65d6d9ec...` (2026-12-27; correction 2026-12-28) + re-verified 2026-12-29 | BM-1 PASS (server INFERRED); BM-2 PASS; BM-3 command ID PASS; BM-4 descriptor type/direction/alignment `UNKNOWN`; BM-6 no cross-build carry | **SURVIVES_CMD_MATCH** (descriptor `UNKNOWN`) |
| 5 | nifm PM3 `0x82330` / `0x5` | LOCAL 23.6.0 `systemWeb` `713f0838...`; `0x5deb90` (`w2=0x17c,w3=5`) → builder `0x74630`; re-verified 2026-12-29 | LOCAL 23.6.0 `nifm` `c36ba0e9...`; `0x82440` → `0x82a30` with `0x82a44 mov w8,#0x17c`; label **INFERRED_BUILD**; re-verified 2026-12-29 | BM-1 PASS (server INFERRED); BM-2/3 PASS; BM-4 direction **INFERRED** only from size-constant match `0x17c`, type/alignment `UNKNOWN` | **SURVIVES_CMD_MATCH** (descriptor `UNKNOWN`/`INFERRED`) |
| 6 | nifm PM4 `0x878c0` / `0x0` | LOCAL 23.6.0 `systemWeb` `713f0838...`; table `0xb6a790[0]=0x75c50` (`w1=wzr`) → builder `0x73a60` (header-only, HIPC word0=6 word1=`0xc`); re-verified 2026-12-29 | LOCAL 23.6.0 `nifm` `c36ba0e9...`; switch `0x879d0` → `0x87b24` (`0x879f8 cbz w4,#0x87b24`); label **INFERRED_BUILD**; re-verified 2026-12-29 | BM-1/2/3 PASS; BM-4 client header-only verified, server handler input **not audited** → `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (server input `UNKNOWN`) |
| 7 | nifm PM4 `0x878c0` / `0x2` | LOCAL 23.6.0 `systemWeb` `713f0838...`; `0xb6a790[2]=0x1d6080` (`w1=2`) → builder `0x73a60`; re-verified 2026-12-29 | LOCAL 23.6.0 `nifm` `c36ba0e9...`; `0x879d0` → `0x87a0c`; label **INFERRED_BUILD**; re-verified 2026-12-29 | BM-1/2/3 PASS; BM-4 client header-only, server input `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (server input `UNKNOWN`) |
| 8 | nifm PM4 `0x878c0` / `0x5` | LOCAL 23.6.0 `systemWeb` `713f0838...`; `0xb6a790[5]=0x5df590` (`w1=5`) → builder `0x73a60`; re-verified 2026-12-29 | LOCAL 23.6.0 `nifm` `c36ba0e9...`; `0x879d0` → `0x87a6c`; label **INFERRED_BUILD**; re-verified 2026-12-29 | BM-1/2/3 PASS; BM-4 client header-only, server input `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (distinct from PM3 cmd 5; server input `UNKNOWN`) |
| 9 | fsp-srv port 0 `0x5580` / `0x1` | LOCAL 23.6.0 `systemWeb` `713f0838...` (buildinfo rev 56242); proxy table `0xb49eb0[6]=0x1d4f90` (`w2=0x301,w3=1`) → builder `0x1d5620` HIPC word0=`0x00010006`, word1=`0xc`; re-verified 2026-12-29 | LOCAL in-memory `FS.kip1` `f4800749...` (1,379,748 B) reproduced from 23.6.0 `package2` `9c8f1ee8...` → INI1 `1aafddcf...` → KIP1 #0; dispatcher `0x5580` → `0x57E0`; `0x5838 subs x8,x8,#8` / `0x583c b.lo #0x5900`; `PHASE7...v2` `57e81f07...` 2026-12-28; re-verified 2026-12-29 | BM-1 PASS (hash-chain); BM-2/3 PASS; BM-4 client 1 arg pair vs server raw-min 8 only → layout `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (descriptor unreconciled `UNKNOWN`) |
| 10 | fsp-srv port 0 / `0x7` | LOCAL 23.6.0 `systemWeb` `713f0838...`; `0x1d5070` (`w3=0x301,w4=7`) → builder `0x1d5a40` (HIPC word0=`0x00010006`); re-verified 2026-12-29 | LOCAL in-memory `FS.kip1` `f4800749...`; dispatcher `0x5580` → `0x5B10` prologue `sub sp,sp,#0x60`; handler input not audited in PHASE7 (2026-12-28); re-verified dispatch 2026-12-29 | BM-1/2/3 PASS; BM-4 server input not audited → `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (descriptor/input `UNKNOWN`) |
| 11 | fsp-srv port 0 / `0xa` | LOCAL 23.6.0 `systemWeb` `713f0838...`; `0x1d5270` (`w1=0xa`) → builder `0x73a60` (header-only, HIPC word0=6); re-verified 2026-12-29 | LOCAL in-memory `FS.kip1` `f4800749...`; dispatcher `0x5580` → `0x60F0` prologue `sub sp,sp,#0x80`; handler input not audited; re-verified dispatch 2026-12-29 | BM-1/2/3 PASS; BM-4 client header-only, server input `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (server input `UNKNOWN`) |
| 12 | fsp-srv port 0 / `0xb` | LOCAL 23.6.0 `systemWeb` `713f0838...`; `0x1d5290` (`w3=0x301,w4=0xb`) → builder `0x1d6b20` HIPC word0=`0x00010006`; re-verified 2026-12-29 | LOCAL in-memory `FS.kip1` `f4800749...`; dispatcher `0x5580` → `0x6320`; `0x6380 subs x8,x8,#4` / `0x6384 b.lo #0x6444`; path-buffer staging `0x63B4 add x8,sp,#0x18`, `0x63B8 ldur x2,[x29,#-0x10]`, `0x63BC add x1,sp,#0x10`, `0x63C0 stp x8,xzr,[sp,#0x10]`; PHASE7 2026-12-28; re-verified 2026-12-29 | BM-1/2/3 PASS; BM-4 two-sided path-buffer evidence **PARTIAL**, wire type index/alignment/encoding/ownership `UNKNOWN`; BM-6 re-derive | **SURVIVES_CMD_MATCH** (best descriptor-backed row; layout/ownership `UNKNOWN`) |
| 13 | fsp-srv port 0 / `0x33` (51) | `UNKNOWN`: no client proxy method mapped in the bounded extraction from 23.6.0 systemWeb/openWeb | LOCAL in-memory `FS.kip1` `f4800749...`; dispatcher `0x5580` → `0x8C10`; `0x8C68 subs x8,x8,#0x48` / `0x8C6C b.lo #0x8D5C`; `0x8CB4 cmp w8,#6` / `0x8CB8 b.hi #0x8CF0`; `0x8CBC ldrb w8,[sp,#0x61]` / `0x8CC0 cmp w8,#1` / `0x8CC4 b.hi #0x8CF0`; re-verified 2026-12-29 | BM-2 **FAIL**; BM-4 client missing; BM-6 re-derive | **DOWNGRADED_TO_UNKNOWN** — one-sided; server checks kept separately |

### 6.1 Downgrade and survival counts

| Metric | Count | Rows / detail |
|---|---:|---|
| Matrix rows audited | 13 | all rows of `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.tsv` |
| Rows surviving as build-matched 23.6.0 command-ID rows | **9** | rows 4–12 (5 nifm, 4 fsp-srv) |
| Rows downgraded to `UNKNOWN` (match status) | **4** | rows 1–3 bsdsocket (client missing), row 13 fsp-srv cmd 51 (client missing) |
| Surviving rows with fully verified descriptor layout | **0** | descriptor type/alignment/wire encoding/ownership `UNKNOWN` in all 9; row 12 has two-sided path-buffer evidence only (PARTIAL) |
| Rows carry-eligible to 23.0.0 / 23.5.0 or any other build | **0** | no build-matched older servers; no byte-identical binary verification; BM-5/BM-6 require re-derivation |
| Rows originally `SERVER_ONLY` reclassified | 4 | rows 1, 2, 3, 13 → `UNKNOWN` at match level |
| Rows originally `PARTIAL` retained as `SURVIVES_CMD_MATCH` with `UNKNOWN` descriptors | 9 | rows 4–12 |

**Important interpretation:** "survive" means the row has two-sided 23.6.0 provenance for the command ID and CMIF framing. It does **not** mean the descriptor claims are complete. Every row's descriptor type, alignment, wire encoding and ownership remains `UNKNOWN`; row 5's direction is only `INFERRED`, and row 12's path-buffer evidence is `PARTIAL`. Server-side handler input was not audited for nifm PM4 or fsp-srv cmds 7/10; those cells remain `UNKNOWN`.

---

## 7. Audit findings and corrections

| ID | Finding | Evidence | Effect on matrix |
|---|---|---|---|
| P1 | **Ownership claims in TSV conflict with matrix correction C7.** TSV `ownership` says "client-owned buffer" for bsdsocket rows 1–3 and "client-owned path buffer staged by server handler" for row 12, while matrix §7 C7 downgrades ownership/mapping to `UNKNOWN`. | `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.tsv` rows 1–3, 12 `ownership` column; `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` §7 C7 | This audit treats ownership/mapping as **`UNKNOWN` in all 13 rows**. No client-owned/kernel-mapped claim survives. |
| P2 | **`FS.kip1` is no longer report-only for provenance, but the matrix's Task 9 text was not updated.** Task 9 §2.1/C9 says `FS.kip1` is not local and all fsp handlers are report-only. Task 10 §4.3 reproduced the exact `FS.kip1` hash from `package2`; this audit additionally re-verified all selected fsp-srv dispatcher/handler landmarks in memory. | Task 10 §4.3 (`f4800749...`); this audit log lines "FS.kip1 size=1379748 sha256=f4800749..." and fsp dispatch checks | fsp-srv rows 9–12 now have local artifact-chain provenance and local landmark evidence; still no persistent `FS.kip1` file on disk, and descriptor fields remain `UNKNOWN`. |
| P3 | **Server build labels are INFERRED, not buildinfo-stamped.** `bsdsocket` and `nifm` (and `FS.kip1`) have no `buildinfo.dat`. Their 23.6.0 label rests on the firmware tree/CNMT and matching SHA-256s; NSO0 build-ids are recorded but do not by themselves prove a vendor revision. | `buildinfo.dat` search: 0 files for bsdsocket/nifm; Task 10 §5.2; NSO0 build-ids in §2.2 above | Rows 1–12 server-side build status is **23.6.0 (firmware-tree/CNMT; INFERRED_BUILD)**. Acceptable under BM-1 for 23.6.0 only; **not** carryable to other builds. |
| P4 | **nifm flat-image convention difference explains the `0x100` address correction.** The older nifm report's 1,195,992-byte "decompressed image" (`c926fe58...`) is exactly `0x100` larger than the matrix's 1,195,736-byte flat (`c36ba0e9...`, listed in `extraction_summary.json`). Matrix landmarks verify at the corrected addresses in the headerless flat; the older table's addresses were `+0x100`. | §2.2 flat rows; `IPC_NIFM_DISPATCH.md` §2.1; audit log nifm note | All nifm rows use headerless flat VMA; comparison with the older table must apply the `0x100` adjustment. No address mixing. |
| P5 | **One-sided rows were labelled `SERVER_ONLY`, not `UNKNOWN`.** Rows 1–3 and 13 have no client side in the 23.6.0 artifacts searched. | Matrix TSV `match_status`; audit string scan (`bsd_typeinfo=False` in both 23.6.0 applets); systemWeb/openWeb proxy method tables did not map cmd 51 | Reclassified at row-match level to **`UNKNOWN`**. This is not proof that no retail client exists in other applets/builds; those were not exhaustively searched. |
| P6 | **Two cited workspace reports lack a body `Date:` line.** `IPC_DISPATCH_AUTH_BOUNDARIES.md` and `BSDSOCKET_HANDLER_INPUT_AUDIT.md` have no explicit date field; their dates come from correction notes and mtime. | File header greps; mtimes 2026-12-29 12:49 and 2026-12-28 23:35 | Treated as **PARTIAL (date field)** for those source reports; underlying row evidence still carries the matrix/audit date and local artifact hashes. Future reports must put the date in the body. |
| P7 | **Descriptor wire encoding remains undecoded.** No row proves HIPC descriptor type index, size/direction encoding, alignment, handle semantics or ownership. | Matrix §4.3/§4.4/C7; this audit re-checked only the instruction landmarks, not wire encoding | 0 rows have a fully verified descriptor layout. Do not carry or promote descriptor fields. |

---

## 8. Counter-evidence, limits and missing prerequisites

- **Absence of bsdsocket client typeinfo is not proof of absence.** Only 23.6.0 `systemWeb`/`openWeb` flats were searched (`bsdsocket`/`IBsd` absent). Other applets, older builds and non-web binaries were not exhaustively searched. Rows 1–3 client side remains `UNKNOWN`, not "none".
- **fsp-srv cmd 1 discrepancy remains unresolved:** client builder `0x1d5620` sets HIPC word0 `0x00010006` (one argument/descriptor pair via helper `0x6b20` tag `0x19`), while the server handler `sub_57E0` only has an audited raw-data minimum of 8 bytes at `0x5838`. This is an audit-coverage gap, not proof that the server ignores a descriptor. Descriptor count/layout stays `UNKNOWN`.
- **fsp-srv cmds 7 and 10 server input not audited** in `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` §5/§6; only dispatcher/handler entries were re-verified here.
- **nifm PM4 cmds 0/2/5 server handlers not input-audited**; the client side is header-only (`builder 0x73a60`), but server behavior remains `UNKNOWN`.
- **Helper `0x6b20` wire output not decoded.** Observed constants `tag 0x1a`/`0x19`, `w5=0x30`, and stack argument pairs are not a proven descriptor-type classification.
- **FS BLZ helper tail difference:** `.text` decompressed length from my independent in-memory helper is 26 bytes shorter than the declared `0x1E02A4`; all cited landmarks (`≤ 0x8CC4`) are verified and full `FS.kip1` SHA-256 matches, but I did not validate a full relocated `FS_image` hash against the older `548736ea...` value.
- **No runtime evidence.** No console/emulator, kernel trace, PID attribution, handle transfer or reachability was tested. Nintendo authenticity and physical-console attribution remain `NOT TESTED` / `UNKNOWN`.
- **Missing prerequisites:** persistent local `FS.kip1`/`FS_image.bin` (only in-memory reproduction), 23.0.0/23.5.0 server binaries, full bsdsocket client binaries/typeinfo, and complete per-command descriptor decoding.

---

## 9. Reusable checklist for future matrix updates

Use this checklist every time a row is added, edited or reused on another build. A row cannot be marked VERIFIED until every applicable box is checked.

1. [ ] **Freeze the target build.** Write the build label (e.g. 23.6.0) and the accepted build identifiers: `buildinfo.dat` revision/`nup_version`, NSO0 build-id, firmware tree/CNMT, Package2/INI1/KIP1 hash chain. Mark whether server binaries have an internal build stamp; if not, label `INFERRED_BUILD`.
2. [ ] **Record artifact identity.** For every client and server artifact: exact filename/path, bytes, SHA-256, firmware/build label, extraction or decoding method/script, extraction date, and source report date. Missing fields -> `UNKNOWN`.
3. [ ] **Keep four identity layers separate:** archive local-byte identity, internal build consistency, Nintendo authenticity (`NOT TESTED` unless actually verified), physical-console attribution (`UNKNOWN` unless a console log/device binds it).
4. [ ] **State address convention per address.** Label flat NSO/NSO0 VMA (`.text=0`), header-included NSO offset, KIP1 VA load base 0, Package2/INI1 offset, or file offset. Never mix; when a prior table differs by `0x100`/`0x80`, prove which convention it used and re-check the bytes.
5. [ ] **Require both sides.** If either client or server evidence is absent in the target build, set row match status to `UNKNOWN`; do not use `SERVER_ONLY` as a match.
6. [ ] **Verify at instruction level on the actual target artifact.** Quote address + instruction + convention for the client builder/table entry and the server dispatch entry/handler. Re-run the landmark verifier after every artifact refresh.
7. [ ] **Prove the command-ID join.** Client method table index + wrapper constant + builder argument must equal the server dispatch table/switch/trampoline target. Do not join numeric IDs across different PMs/tables (e.g. nifm PM3 cmd 5 vs PM4 cmd 5 are different commands).
8. [ ] **Separate protocol layers:** HIPC header, CMIF/SFCI header, domain metadata, raw payload fields, buffer descriptors, handles. Do not mix client base-relative offsets with raw server payload offsets.
9. [ ] **Fill descriptor fields individually:** type, count, size, direction, alignment, address/size encoding, handles, ownership/mapping. Leave undecoded fields `UNKNOWN`; label `INFERRED` only with the matching constant/instruction cited.
10. [ ] **Apply cross-version carry rules (BM-5/BM-6).** Carry only when binaries are byte-identical (same SHA-256), or both builds are independently verified at every cited landmark/builder/handler with matching command IDs, or matching buildinfo revision **and** identical code bytes at all cited landmarks. Version proximity is not enough. Otherwise re-derive on the target build.
11. [ ] **Re-derive when anything differs:** builder bytes, handler bytes, dispatch table/trampoline, header constants, descriptor staging, or build identifiers. Record the new hashes, instructions and date; do not silently reuse old addresses.
12. [ ] **Check report-only claims.** If the source is report-only, confirm artifact hash + build + extraction method + date, independently reproduce the hash chain in the target build, and re-verify the cited landmarks; otherwise keep `UNKNOWN`.
13. [ ] **Recompute the summary counts:** total rows, surviving command matches, downgraded `UNKNOWN` rows, fully verified descriptor layouts, carry-eligible rows. Update TSV + log + script together.
14. [ ] **No overclaim.** No vulnerability, crash, exploit primitive, privilege escalation or jailbreak without a complete independent evidence chain. No console testing, malformed IPC, or access-control bypass. State clearly what was not visually/runtime tested.
15. [ ] **Self-review before submission:** re-read the prompt, mark every item DONE/PARTIAL/MISSING with evidence (file, address, hash, section), and list unfixable gaps openly.

---

## 10. Supporting files

| File | Bytes | SHA-256 | Purpose |
|---|---:|---|---|
| `tools/ipc_cmif_matrix_provenance_audit.py` | 34,971 | `d4be65d3230dab0f67ca9310c359bfe839dd8f1c1296dc93572f55e95a906230` | Read-only audit script: checks hashes, build IDs, landmarks, FS.kip1 in memory; writes audit TSV/log. Does not modify Task 9 files. |
| `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.tsv` | 10,173 | `5aec9df1f59e0b0b59984b5b82c07016a962b33a55447d07fbc9a60bf116254a` | 13-row provenance/rule/verdict table |
| `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.log` | 12,639 | `47d7993596838544b457474f8b0b6e8d53ae19f2325fc6f928d4edd5ff2cfa2b` | Audit run output (exit 0, 0 FAIL) |
| `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | this file | self-hash not embedded | Main report |

Reproduce with: `python tools/ipc_cmif_matrix_provenance_audit.py`. Default firmware root is `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\Firmware_23.6.0`; override with `PZ_FW`. `FS.kip1` in-memory check reads the owner's local key file (default `.pz_tmp/prod_235.keys`; override with `PZ_KEYS`); no key bytes or decrypted firmware are written.

---

## 11. Self-review checklist (global requirement)

| # | Requirement / self-review item | Status | Evidence |
|---:|---|---|---|
| 1 | Work only from exact named reports/artifacts; absent input -> `UNKNOWN`; no similarly named substitute | DONE | §2.1: five named inputs present as exact names/hashes (two from exact-path git blobs); absent bsdsocket client and fsp cmd 51 client marked `UNKNOWN`; no substitute |
| 2 | Record artifact filename, firmware/build label, byte size, SHA-256 for available artifacts | DONE | §2.1 report table; §2.2 firmware/artifact table (all hashes recomputed; audit log) |
| 3 | Distinguish archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | DONE | §2.3 (authenticity NOT TESTED, console attribution UNKNOWN, server build labels INFERRED) |
| 4 | State address convention for every address; no mixing | DONE | §3; audit log line 2 and landmark PASS lines; FS KIP1 VA vs NSO VMA separated |
| 5 | Every material claim cites report section, path, hash, instruction, test or log | DONE | Inline citations in §2, §5, §6, §7; instruction quotes in §5; hashes in §2/§10 |
| 6 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | DONE | §2.3, §5, §6, §7, §8; counter-evidence and gaps listed openly |
| 7 | Audit every matrix row for provenance: source artifact, build identifier, extraction method, date | DONE | §6 table covers all 13 rows; columns in audit TSV include client/server provenance, build, method, date |
| 8 | Define explicit build-matching rules for carry across firmware versions vs re-derivation | DONE | §4 BM-1…BM-9 with explicit allowed/forbidden conditions |
| 9 | Downgrade any row that cannot meet rules to `UNKNOWN`; summarize survivor count | DONE | §6.1: 9 survive as 23.6.0 command-ID matches, 4 downgraded to `UNKNOWN`, 0 descriptor-complete, 0 cross-build carry-eligible |
| 10 | Provide reusable checklist for future matrix updates | DONE | §9, 15 items |
| 11 | Main report named exactly `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | DONE | This file |
| 12 | Supporting tables/scripts/logs | DONE | `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.tsv`, `.log`, `tools/ipc_cmif_matrix_provenance_audit.py`; §10 hashes/sizes |
| 13 | Plain-language summary | DONE | §1 |
| 14 | Verify every address, hash, count and quoted instruction in this report against actual binary/files; state honestly what was not analyzed | DONE (with stated limits) | §5: all cited hashes and local landmarks re-checked; FS landmarks verified in memory; limits: 26-byte BLZ tail, no full FS_image hash comparison, no runtime; fsp handlers 7/10 and nifm PM4 server inputs not audited (stated) |
| 15 | Verdict matches evidence: no defect/bug/jailbreak claim without proof; use `UNKNOWN`/`PARTIAL` where evidence missing | DONE | Audit verdict `PROVENANCE_AUDIT_PARTIAL`; 4 rows `UNKNOWN`; 0 descriptor-complete; no vulnerability/crash/exploit/jailbreak claim anywhere; static only, no console testing |

**Self-review result:** 15 DONE, 0 PARTIAL, 0 MISSING at requirement level. Evidence limits are stated inside the report and are not hidden. No runtime or console test was possible or performed; all findings are static decode/reproduction of the cited local artifacts.
