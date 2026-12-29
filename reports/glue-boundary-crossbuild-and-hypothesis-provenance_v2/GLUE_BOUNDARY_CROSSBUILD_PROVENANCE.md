# GLUE_BOUNDARY_CROSSBUILD_PROVENANCE.md

**Task:** Search for the original glue off-by-one hypothesis source, then compare the glue dispatcher candidate at flat VMA `0x62b50` and its jump-table bounds across the available 23.0.0, 23.5.0 and 23.6.0 artifacts.
**Date:** 2026-12-29
**Method:** Read-only local file hashing and static AArch64 analysis in memory (Bun, `node:crypto`, local NSO/LZ4 decoder). No console, emulator, network target or runtime boundary fault injection was used.
**Required output:** This file plus the supporting scripts/logs/tables under `glue_boundary_provenance/`.

## Verdict

- **ORIGINAL_HYPOTHESIS_PROVENANCE: UNKNOWN / ABSENT.** The canonical input `reports/glue-off-by-one/GLUE_OFF_BY_ONE.md` does not exist in this workspace or in the collected Git repository. No matching source was found in repository reports, commits, tracked/untracked history, collected task documents, or local task-history metadata. The author, the original function name and the exact original wording are **UNKNOWN**. The `0x62b50` address and the "eight jump tables" description are known only from the current task prompt, not from a recovered source document.
- **PER_BUILD_BOUNDARY_RESULT:**
  - **23.6.0: NO_BOUNDARY_OFF_BY_ONE_FOUND (direct static verification).** Candidate function `0x62b50` and its table at `0x8262e` accept exactly indices `0..0x66` (N=103); `0x67` goes to the default path. Eight other jump tables also have exact `0..N-1` table bounds with unsigned `b.hi` guards.
  - **23.0.0: NO_BOUNDARY_OFF_BY_ONE_FOUND_BY_IDENTICAL_NCA.** The 23.0.0 glue NCA and CNMT are byte-identical to the 23.6.0 files (same size and SHA-256). I did not separately extract the 23.0.0 NCA; its matching binary content follows from byte-identical NCA identity.
  - **23.5.0: NO_BOUNDARY_OFF_BY_ONE_FOUND_BY_IDENTICAL_NCA.** Same statement as 23.0.0; the NCA and CNMT are byte-identical to 23.6.0.
- **Count note:** I found **nine** jump-table dispatch sites in the glue image: the candidate's own table plus **eight other tables**. If the Phase 4 phrase "eight jump tables" meant the eight tables other than the candidate's first-level table, that matches. If it meant eight tables total, the additional table is `T3` at guard flat VMA `0x23450` / table flat VMA `0x781ee` (Section 5). This report records all nine rather than hiding the count difference.

These are static boundary-correctness results only. They do not establish a vulnerability, crash, exploit primitive, privilege escalation, jailbreak, Nintendo authenticity, or physical-console behavior.

---

## 1. Plain-language summary

The address `0x62b50` is the start of a dispatcher function in the `glue` system module. It reads a number from `w4` and uses a table to jump to one of 103 handlers when `w4` is in `0..0x66`. The check before the table is `cmp w4, #0x66; b.hi ...`: `0x66` is the last valid index, and the next value `0x67` is rejected to the default path. The earlier check `cmp w4, #0xc7; b.gt ...` is signed, but it only sends positive values `0xc8..0x7fffffff` to another branch; negative values fail that signed test and are then rejected by the unsigned `b.hi` guard. The table contains 103 valid entries, and every offset lands inside the executable text.

The same module has eight other indexed jump tables. Each one checks the largest allowed index with unsigned `b.hi`, and each largest allowed index is `N-1`, not `N`. For tables with a non-zero lower bound, the code subtracts the lower bound first; a value below that bound wraps to a large unsigned number and is rejected by `b.hi`. Thus every `max+1` value goes to the default/out-of-range path.

The glue NCA and CNMT are byte-identical in the 23.0.0, 23.5.0 and 23.6.0 firmware collections. So this result is not an assumption that 23.6.0 applies to the other builds: those builds contain the same glue NCA bytes. Only the 23.6.0 tree has an already-extracted `main`, so direct instruction reading was done on that extracted file; the older builds' identity is at the byte-identical container level.

The original `GLUE_OFF_BY_ONE.md` report could not be found. The author, original function name and original wording remain unknown.

---

## 2. Named input, attempted paths and provenance search

### 2.1 Required canonical input

| Exact canonical path | Status | Action |
|---|---|---|
| `reports/glue-off-by-one/GLUE_OFF_BY_ONE.md` | **ABSENT** | Attempted at workspace root and at the collected repository root. The workspace has no `reports/` directory; the collected repository has a `reports/` directory but no `glue-off-by-one/` subdirectory or file. The dependent provenance branch is marked **UNKNOWN**; no similarly named file was substituted. |

Attempted paths recorded:

- Workspace root `reports/glue-off-by-one/GLUE_OFF_BY_ONE.md`: absent (`ls` reports no `reports` directory).
- `C:/Users/ISS/Documents/firmware switch/switch/switch/Collected/07_ProjectZero_Git_Repository/reports/glue-off-by-one/GLUE_OFF_BY_ONE.md`: absent (`No such file or directory`).

### 2.2 Search for the original claim

Searches performed across local reports, repository history and task material:

- Workspace files and `analysis/` text: search terms `0x62b50`, `62b50`, `glue-off`, `glue_off`, `GLUE_OFF`, `glue off`, "off-by-one", "jump table", "dispatcher candidate", "eight jump", "8 jump". Result: no matching glue hypothesis text.
- Collected Git repository `Collected/07_ProjectZero_Git_Repository`: branch list, `git log --all`, and `git grep` over every revision (`git rev-list --all`) for `62b50`, `glue-off`, `GLUE_OFF`, `glue off-by-one`, plus `git log --all -S` for `glue`, `0x62b50` and `GLUE_OFF_BY_ONE`, and commit-message search for `glue`. Result: no matching claim or source.
- Collected reports/task documents under `Collected/02_Research_Reports`, `Collected/06_Codex_Deliverables`, `Collected/08_Current_Codex_Research_Artifacts`: text search and content search inside ZIP/DOCX/PDF files for the same terms. Result: no matching claim. (The only collected text hit for the word "glue" was unrelated prose in `FINAL_NINTENDO_CRL_ANALYSIS.md`.)
- Local `.freebuff` task metadata: contains only `.gitignore` and `project-id`; no historical report or task transcript is present there. Earlier chat/history search also found no prior glue report source beyond the current task prompt.

### 2.3 Provenance result

| Field | Result | Basis |
|---|---|---|
| Exact source document | **ABSENT / UNKNOWN** | Section 2.1 attempted paths |
| Author | **UNKNOWN** | No recovered source in Section 2.2 searches |
| Original reported function | **UNKNOWN** | No recovered source; `0x62b50` is the address stated in the current task prompt |
| Original wording | **UNKNOWN** | No recovered source; task prompt paraphrase is not evidence of the original wording |
| Current prompt description | **REPORTED (task prompt only)** | "Phase 4 audit refuted ... 23.6.0 dispatcher candidate at flat VMA 0x62b50 ... eight jump tables" |

No claim in this report depends on the absent report's wording. The binary findings below were derived independently from the local artifacts.

---

## 3. Address conventions and status labels

### 3.1 Address conventions

- **Flat module VMA (flat VMA):** all glue code, table and instruction addresses in this report are byte offsets in the decompressed flat NSO image built by `cert_callback_analysis/nso_tools.mjs` / `glue_boundary_provenance/verify_glue.mjs`. The text segment has `dst_off=0x0`, so a text flat VMA is also the offset from the start of decompressed text. Example: candidate entry flat VMA `0x62b50`.
- **NSO raw file offset:** different from flat VMA. In the 23.6.0 `main`, text raw file offset is `0x105` (Section 4.2). This report does not use raw file offsets for glue code addresses.
- **NCA/CNMT byte offsets:** used only when explicitly named (for example, CNMT offset `0x20`); these are not code addresses.
- **Table/base flat VMA:** table addresses such as `0x8262e` are flat VMAs in the rodata segment (`dst_off=0x73000`), not raw file offsets.
- **Scope:** no ELF VMA, NRO VA or KIP1 offset is mixed into this report.

### 3.2 Labels used

- **VERIFIED:** directly read from the cited file bytes, header hash, instruction word or script output produced in this session.
- **REPORTED:** quoted from a supplied task statement or local metadata file; not independently re-established beyond that.
- **INFERRED:** follows from identity or control-flow reasoning, not a separate instruction read.
- **NOT TESTED:** no runtime, console, emulator or signature test was done.
- **UNKNOWN:** input absent or not resolved.

---

## 4. Artifacts, build identity and internal consistency

### 4.1 Glue title artifacts across the three build labels

All paths are under firmware tree root `C:/Users/ISS/Documents/firmware switch/switch/switch/`. All hashes are SHA-256 computed in this session by `glue_boundary_provenance/verify_glue.mjs` (output `glue_boundary_provenance/verify_glue.txt`).

| Build label | Collection folder | Glue Program NCA | NCA size | NCA SHA-256 | Glue Meta CNMT NCA | CNMT size | CNMT SHA-256 |
|---|---|---|---:|---|---|---:|---|
| 23.0.0 | `Firmware` | `4121a8a4c1aefbe65aec5e2f37135221.nca` | 357,376 | `4121a8a4c1aefbe65aec5e2f37135221381f73dee3c7525408e3380fe46b03be` | `d6e5634ac6eccf56691c301140075bda.cnmt.nca` | 3,584 | `d6e5634ac6eccf56691c301140075bdad222c8997180d58ccb442d881c960e3f` |
| 23.5.0 | `Firmware-2` | `4121a8a4c1aefbe65aec5e2f37135221.nca` | 357,376 | `4121a8a4c1aefbe65aec5e2f37135221381f73dee3c7525408e3380fe46b03be` | `d6e5634ac6eccf56691c301140075bda.cnmt.nca` | 3,584 | `d6e5634ac6eccf56691c301140075bdad222c8997180d58ccb442d881c960e3f` |
| 23.6.0 | `23.6.0` | `4121a8a4c1aefbe65aec5e2f37135221.nca` | 357,376 | `4121a8a4c1aefbe65aec5e2f37135221381f73dee3c7525408e3380fe46b03be` | `d6e5634ac6eccf56691c301140075bda.cnmt.nca` | 3,584 | `d6e5634ac6eccf56691c301140075bdad222c8997180d58ccb442d881c960e3f` |

Byte comparison results (`verify_glue.mjs` output):

- 23.0.0 NCA vs 23.5.0 NCA: **byte-identical = true**.
- 23.5.0 NCA vs 23.6.0 NCA: **byte-identical = true**.
- The NCA filename prefix equals the first 16 bytes of its SHA-256 for all three labels: **true**.
- The 23.0.0 and 23.5.0 labels both identify the same Program NCA hash in `analysis/certificate_analysis/applet_nca_inventory.tsv`; 23.6.0 recovered title `0100000000000031_glue` in `Firmware_23.6.0/TITLE_NAMES.csv`.

### 4.2 Extracted 23.6.0 binary artifacts

The extracted tree exists only for 23.6.0 (`Firmware_23.6.0/titles/0100000000000031_glue/`). Artifacts analyzed directly:

| Artifact | Path | Size (bytes) | SHA-256 |
|---|---|---:|---|
| Glue NSO `main` | `Firmware_23.6.0/titles/0100000000000031_glue/Program/4121a8a4c1aefbe65aec5e2f37135221.nca/section0/main` | 349,653 | `9ec2ea808b7e01864be390be04a28ca3bbc959765eb977bb9e3d189b6b010fe8` |
| Glue NPDM `main.npdm` | `Firmware_23.6.0/titles/0100000000000031_glue/Program/4121a8a4c1aefbe65aec5e2f37135221.nca/section0/main.npdm` | 1,292 | `4325e280762f7eee5c7bcfec5aaf2be1585e696d2ebf5ca26474ed1d42624989` |
| Extracted CNMT | `Firmware_23.6.0/titles/0100000000000031_glue/Meta/d6e5634ac6eccf56691c301140075bda.cnmt.nca/section0/SystemProgram_0100000000000031.cnmt` | 120 | `a5a82c5da93eda580ac7098484aedf0467bde1c595a22c6ac0885d6827268216` |

- NPDM internal name at offset `0x20` is `glue` (**VERIFIED**, hex dump and `verify_glue.txt`).
- Extracted CNMT contains the directory NCA SHA-256 at offset `0x20`, matching the NCA hash above (**VERIFIED**, `verify_glue.txt`).
- `Firmware_23.6.0/NCA_METADATA.csv` reports this NCA as title `0100000000000031`, type `Program`, SDK `0x16 (Unknown)`; `TITLE_NAMES.csv` maps it to `glue` (**REPORTED** by extraction metadata).

### 4.3 NSO header, build ID and segment consistency

From `glue_boundary_provenance/verify_glue.txt` for the extracted 23.6.0 `main`:

- NSO magic `NSO0`; file size `349,653` bytes; flags `0x3f` (all three segments compressed).
- **NSO build ID** (header bytes `0x40..0x5f`): `a30549d0e75c9974bb1e01d1ab76cf6c40f83a2a000000000000000000000000`.
- Segments (raw-compressed file offset / decompressed flat destination / decompressed size / header segment hash match):

| Segment | File offset | Flat destination | Decompressed size | Compressed stored size | Decompressed SHA-256 | Header hash match |
|---|---:|---:|---:|---:|---|---|
| 0 text | `0x105` | `0x0` | `0x72da4` | `0x41619` | `ece92de91b846baed1599664d8d9edad76222f20764f1566c8d90a164e6b803c` | true |
| 1 rodata | `0x4171e` | `0x73000` | `0x2a840` | `0x111c3` | `667cf4da46b6f55eaf156ef03bdbd1b1818b293b3f6cb57b272b235a60e780c0` | true |
| 2 data | `0x528e1` | `0x9e000` | `0x7208` | `0x2cf4` | `e9fbd86d717f334ca6de68862d24c92b4a18bd171d5a0cf2e174f78f68bce79c` | true |

Flat image length is `676,360` bytes (`0xa5228`); BSS total size is `0x198df8`. Text range is flat VMA `0x0..0x72da4`; rodata range is flat VMA `0x73000..0x9d840`.

### 4.4 Identity separation

- **Archive identity:** **VERIFIED** as paths present and SHA-256 values in Section 4.1/4.2. All three build folders contain the same glue NCA and CNMT bytes.
- **Internal build consistency:** **VERIFIED** for the extracted 23.6.0 NSO: all three decompressed segment hashes match the hashes stored in the same NSO header (Section 4.3). The extracted CNMT names the same NCA hash at offset `0x20`. This does not prove external signature validity.
- **Nintendo authenticity:** **NOT TESTED.** No NCA signature, ticket, certificate chain or console trust check was done.
- **Physical-console attribution:** **NOT TESTED / UNKNOWN.** No console was used or identified; all work was on local files. The "retail" status of these files remains unauthenticated archive identity, not a console-attested verdict.

---

## 5. Candidate dispatcher at flat VMA `0x62b50`

All addresses in this section are flat VMAs from the extracted glue NSO (Section 3.1). Raw instruction words come from `glue_boundary_provenance/glue_disasm_62b50.txt` and `glue_boundary_provenance/glue_inspect_62b50.txt`.

### 5.1 Function entry and first-level guards

`0x62b50` is a function entry: `d10183ff sub sp, sp, #0x60`, followed by saves of `x29/x30/x22/x21/x20/x19`. It is called by one direct `bl` at flat VMA `0x62a98` (`9400002e bl 0x62b50`) inside the preceding routine (`glue_scan.txt`, direct-BL section). Its first-level dispatch uses `w4`:

| Flat VMA | Raw word | Instruction | Effect |
|---:|---|---|---|
| `0x62b70` | `71031c9f` | `cmp w4, #0xc7` | signed compare of 32-bit `w4` with `0xc7` |
| `0x62b74` | `5400020c` | `b.gt 0x62bb4` | signed GT: values `0xc8..0x7fffffff` go to high dispatch |
| `0x62b78` | `7101989f` | `cmp w4, #0x66` | unsigned compare of 32-bit `w4` with `0x66` |
| `0x62b7c` | `540037c8` | `b.hi 0x63274` | unsigned HI: values outside `0..0x66` go to default |
| `0x62b80` | `2a0403e9` | `orr w9, wzr, w4` | table index = `w4`; raw `mov w9, w4` |
| `0x62b88` | `500fd52a` | `adr x10, 0x8262e` | table address |
| `0x62b8c` | `1000008b` | `adr x11, 0x62b9c` | jump base address |
| `0x62b90` | `7869794c` | `ldrh w12, [x10, x9, lsl #1]` | 16-bit table offset |
| `0x62b94` | `8b0c096b` | `add x11, x11, x12, lsl #2` | target = base + offset*4 |
| `0x62b98` | `d61f0160` | `br x11` | indirect branch |

**VERIFIED result:** the table path is reached only when `w4` passes both guards: signed `w4 <= 0xc7` and unsigned `w4 <= 0x66`. All values `0..0x66` are signed `<= 0xc7`, so the table path is exactly `w4 = 0..0x66`. There is no path from `0x67`, negative values, or high values into the table.

### 5.2 Candidate table `T6` at flat VMA `0x8262e`

- Table span: flat VMA `0x8262e..0x826fc`, `206` bytes, 16-bit little-endian entries, `N=103`.
- The span ends exactly where table `T7` at `0x826fc` begins; this adjacent layout independently supports `N=103` (`103*2=206=0xce`).
- Entries read: 103 entries; min offset `0`, max offset `438` (`0x1b6`), max byte offset `1752` (`0x6d8`); targets flat VMA `0x62b9c..0x63274`; all 103 targets are 4-byte aligned and inside the text segment; 13 distinct targets.
- The maximum target `0x63274` is the same address as the unsigned default branch. Several table entries intentionally map to that default handler, which is within the table size and not an out-of-table read.
- **Count vs last index:** compare immediate is `0x66` = `102` = `N-1`, not `N` (`103`). The guard is `b.hi`, so index `0x66` is the final valid index and `0x67` is rejected.
- **Signedness:** the table guard is unsigned `b.hi`. The earlier `b.gt 0x62bb4` is signed but routes only `0xc8..0x7fffffff` away from this table; negative values fail that signed test and then fail the unsigned `b.hi` guard (Section 5.3).
- **Maximum-plus-one behavior:** `w4=0x66` -> table index `102`; `w4=0x67` -> `0x63274` default. No table entry for `0x67` is read.

### 5.3 Boundary model for candidate first-level guards

`glue_boundary_provenance/candidate_boundaries.tsv` records the model output:

| `w4` (hex) | Signed `w4` | `w4 > 0xc7` signed? | `w4 > 0x66` unsigned? | Path |
|---:|---:|---|---|---|
| `0x00000000` | 0 | false | false | table `T6` index `0x0` |
| `0x00000001` | 1 | false | false | table `T6` index `0x1` |
| `0x00000065` | 101 | false | false | table `T6` index `0x65` |
| `0x00000066` | 102 | false | false | table `T6` index `0x66` (last valid) |
| `0x00000067` | 103 | false | true | default `0x63274` |
| `0x000000c7` | 199 | false | true | default `0x63274` |
| `0x000000c8` | 200 | true | true | high dispatch `0x62bb4` |
| `0x00000190` | 400 | true | true | high dispatch `0x62bb4` |
| `0x7fffffff` | 2147483647 | true | true | high dispatch `0x62bb4` |
| `0x80000000` | -2147483648 | false | true | default `0x63274` |
| `0xfffffffe` | -2 | false | true | default `0x63274` |
| `0xffffffff` | -1 | false | true | default `0x63274` |

**VERIFIED static partition:** table path = `0x00000000..0x00000066`; default = `0x00000067..0x000000c7` and `0x80000000..0xffffffff`; high dispatch = `0x000000c8..0x7fffffff`. The boundary `0x66/0x67`, the signed split `0xc7/0xc8`, and the sign-wrap boundary `0x7fffffff/0x80000000` all route correctly. This is a static instruction model only; **NOT TESTED** at runtime.

---

## 6. All glue jump tables and their bounds

### 6.1 Scan method and count

`glue_boundary_provenance/glue_scan.mjs` decoded every 4-byte word of the flat text segment and listed every indirect `br` context in `glue_boundary_provenance/glue_scan.txt`. I found nine dispatch sites that use the indexed table pattern `load byte/halfword offset from rodata table -> add scaled offset to an ADR jump base -> br`. `verify_glue.mjs` verifies each guard, table entries, target range and table span. No additional indexed-load + scaled-add + `br` table was found in the text by that scan.

The candidate function `0x62b50` contains table `T6`. The other eight tables are `T1..T5`, `T7`, `T8`, `T9`. This reconciles the prompt's "eight jump tables" as the eight separate tables besides the candidate's own first-level table, while disclosing that nine table dispatches exist in total.

### 6.2 Bound table for the eight separate tables

All addresses are flat VMAs. `source` is the register value tested by the guard after any pre-adjustment noted in the last column. "Accepted" is the set of original source values that reach the table; the guard always tests the computed index `0..N-1` with unsigned `b.hi`. `max+1 default` is the target for the first rejected original source value. Raw words and exact guard/branch instructions are in `glue_boundary_provenance/verify_glue.txt` and `glue_boundary_provenance/jump_tables.tsv`.

| ID | Guard flat VMA / instruction | Branch flat VMA / instruction | Accepted source range | Last index / N | Compare immediate vs N | Table flat VMA / width | Table span | Target range (flat VMA) | Max+1 -> default |
|---|---|---|---|---|---|---|---|---|---|
| T1 | `0x7198` `cmp x8, #0x25` | `0x719c` `b.hi 0x7188` | `x8 = 0..0x25` | `0x25` / 38 | imm `0x25` = N-1; N=38 | `0x74584` / 1-byte | `0x74584..0x745aa` | `0x717c..0x73e0` | `0x26` -> `0x7188` |
| T2 | `0x9060` `cmp w9, #0xa` | `0x9064` `b.hi 0x940c` | `w8 = 1..0xb`; `w9=w8-1` | `0xa` / 11 | imm `0xa` = N-1; N=11 | `0x74682` / 1-byte | `0x74682..0x7468d` | `0x907c..0x923c` | `0xc` -> `0x940c` |
| T3 | `0x23450` `cmp w9, #0x53` | `0x2345c` `b.hi 0x23920` | `w11 = 0x25..0x78`; `w9=w11-0x25` | `0x53` / 84 | imm `0x53` = N-1; N=84 | `0x781ee` / 2-byte | `0x781ee..0x78296` | `0x23498..0x23920` | `0x79` -> `0x23920` |
| T4 | `0x3fe88` `cmp w9, #0x66` | `0x3fe8c` `b.hi 0x3fed8` | `w4 = 1..0x67`; `w9=w4-1` | `0x66` / 103 | imm `0x66` = N-1; N=103 | `0x7e07a` / 2-byte | `0x7e07a..0x7e148` | `0x3fea8..0x4059c` | `0x68` -> `0x3fed8` |
| T5 | `0x5ffc0` `cmp w26, #0x9` | `0x5ffc4` `b.hi 0x601cc` | `w26 = 0..9`; `w8=w26` | `0x9` / 10 | imm `0x9` = N-1; N=10 | `0x825bb` / 1-byte | `0x825bb..0x825c5` | `0x5fdb4..0x601ac` | `0xa` -> `0x601cc` |
| T7 | `0x65630` `cmp w4, #0x65` | `0x65634` `b.hi 0x65730` | `w4 = 0..0x65`; `w9=w4` | `0x65` / 102 | imm `0x65` = N-1; N=102 | `0x826fc` / 1-byte | `0x826fc..0x82762` | `0x65654..0x65a34` | `0x66` -> `0x65730` |
| T8 | `0x6c318` `cmp w8, #0x37` | `0x6c31c` `b.hi 0x6c3ac` | `w4 = 0x41..0x78`; `w8=w4-0x41` | `0x37` / 56 | imm `0x37` = N-1; N=56 | `0x845b4` / 1-byte | `0x845b4..0x845ec` | `0x6c338..0x6c560` | `0x79` -> `0x6c3ac` |
| T9 | `0x6cca4` `cmp w8, #0x11` | `0x6cca8` `b.hi 0x6cef4` | `w1 = 9..0x1a`; `w8=w1-9` | `0x11` / 18 | imm `0x11` = N-1; N=18 | `0x845ec` / 1-byte | `0x845ec..0x845fe` | `0x6ccc4..0x6ce34` | `0x1b` -> `0x6cef4` |

Candidate table `T6` (for direct comparison): accepted `w4=0..0x66`, last index `0x66`, `N=103`, compare imm `0x66`=N-1, table `0x8262e` width 2, span `0x8262e..0x826fc`, target range `0x62b9c..0x63274`, max+1 `0x67` -> default `0x63274`.

### 6.3 Full dispatch instruction sequences for the eight tables

Raw words and load/base addresses from `glue_boundary_provenance/verify_glue.txt`; correct load mnemonics are `ldrb` for width 1 and `ldrh` for width 2.

- **T1:** `0x71a0 adr x9, 0x717c`; `0x71a4 38686b2a ldrb w10, [x25, x8]`; `0x71a8 8b0a0929 add x9, x9, x10, lsl #2`; `0x71ac d61f0120 br x9`. Table base in `x25` loaded at `0x716c adr x25, 0x74584`. Earlier check `0x7190 eb17011f cmp x8, x23` / `0x7194 5400018c b.gt 0x71c4` (signed), with `x23 = 0x6ffffef4` set at `0x7134/0x7138`; this sends only values greater than `x23` away, while the unsigned `b.hi #0x25` catches all negative and high unsigned values.
- **T2:** `0x906c adr x10, 0x907c`; `0x9070 38696b4b ldrb w11, [x26, x9]`; `0x9074 8b0b094a add x10, x10, x11, lsl #2`; `0x9078 d61f0140 br x10`. Table base in `x26` loaded at `0x9038 adr x26, 0x74682`; index at `0x905c 51000509 sub w9, w8, #0x1`.
- **T3:** `0x23468 adr x17, 0x781ee`; `0x23474 adr x15, 0x23498`; `0x23478 78697a30 ldrh w16, [x17, x9, lsl #1]`; `0x2347c 8b1009ef add x15, x15, x16, lsl #2`; `0x23494 d61f01e0 br x15`. Index at `0x23448 51009569 sub w9, w11, #0x25`.
- **T4:** `0x3fe94 adr x10, 0x7e07a`; `0x3fe98 adr x11, 0x3fea8`; `0x3fe9c 7869794c ldrh w12, [x10, x9, lsl #1]`; `0x3fea0 8b0c096b add x11, x11, x12, lsl #2`; `0x3fea4 d61f0160 br x11`. Index at `0x3fe74 51000489 sub w9, w4, #0x1`.
- **T5:** `0x5ffd0 adr x11, 0x825bb`; `0x5ffd4 adr x9, 0x5fdb4`; `0x5ffd8 3868696a ldrb w10, [x11, x8]`; `0x5ffdc 8b0a0929 add x9, x9, x10, lsl #2`; `0x5ffe0 d61f0120 br x9`. Index at `0x5ffc8 mov w8, w26`.
- **T7:** `0x65640 adr x10, 0x826fc`; `0x65644 adr x11, 0x65654`; `0x65648 3869694c ldrb w12, [x10, x9]`; `0x6564c 8b0c096b add x11, x11, x12, lsl #2`; `0x65650 d61f0160 br x11`. Index at `0x65638 mov w9, w4`.
- **T8:** `0x6c324 adr x11, 0x845b4`; `0x6c328 adr x9, 0x6c338`; `0x6c32c 3868696a ldrb w10, [x11, x8]`; `0x6c330 8b0a0929 add x9, x9, x10, lsl #2`; `0x6c334 d61f0120 br x9`. Index at `0x6c314 51010488 sub w8, w4, #0x41`.
- **T9:** `0x6ccb0 adr x9, 0x845ec`; `0x6ccb4 adr x10, 0x6ccc4`; `0x6ccb8 3868692b ldrb w11, [x9, x8]`; `0x6ccbc 8b0b094a add x10, x10, x11, lsl #2`; `0x6ccc0 d61f0140 br x10`. Index at `0x6cca0 51002428 sub w8, w1, #0x9`.

### 6.4 Shared semantics: count vs last index, signedness and max+1

1. **Count vs last index:** in every guard the immediate equals `N-1` for that table. `N` equals the actual table span divided by entry width (`T1` 38 bytes/1; `T2` 11/1; `T3` 168/2=84; `T4` 206/2=103; `T5` 10/1; `T6` 206/2=103; `T7` 102/1; `T8` 56/1; `T9` 18/1). No guard compares against `N` while allowing equality through the table. Thus this is a correct inclusive maximum check, not an off-by-one length check.
2. **Signedness:** all table guards use `b.hi` (unsigned higher-than: C=1 and Z=0), verified by opcodes ending in `54...68`/`...48`/`...88`/`...c8` etc. The two signed pre-guards (`0x7194 b.gt 0x71c4` in T1 and `0x62b74 b.gt 0x62bb4` in T6) only route large positive values away before the unsigned table guard; they do not admit a negative index into a table. Negative source/index values are rejected by `b.hi` because they appear as large unsigned values.
3. **Lower-bound subtraction:** T2, T3, T4, T8 and T9 subtract a non-zero base before comparing. A source value below the base wraps in 32-bit arithmetic to a value such as `0xffffffff`, which is greater than the guard limit under `b.hi`, so it is rejected. Example for T8: `w4=0x40` -> `w8 = 0x40-0x41 = 0xffffffff` -> unsigned `> 0x37` -> default `0x6c3ac`. The same pattern holds for the other lower-bound tables.
4. **Maximum-plus-one:** every table's first rejected value (`upper+1`) is routed to the recorded default address by `b.hi`; none reaches the table load. For candidate `T6`, `0x66 + 1 = 0x67` goes to `0x63274` (Section 5.3). For `T1`, `0x25 + 1 = 0x26` goes to `0x7188`.
5. **Table entries and targets:** all nine tables are inside rodata (`flat VMA 0x73000..0x9d840`); all decoded target offsets produce 4-byte-aligned flat VMAs inside the text segment (`0x0..0x72da4`). There is no entry that lands outside text or in rodata.

---

## 7. Cross-build comparison

### 7.1 Per-build results

| Build label | Glue NCA SHA-256 | CNMT SHA-256 | NSO build ID (from identical content) | Direct code analysis | Candidate `0x62b50` result | Eight other tables result |
|---|---|---|---|---|---|---|
| 23.0.0 | `4121a8a4c1aefbe65aec5e2f37135221381f73dee3c7525408e3380fe46b03be` | `d6e5634ac6eccf56691c301140075bdad222c8997180d58ccb442d881c960e3f` | `a30549d0e75c9974bb1e01d1ab76cf6c40f83a2a000000000000000000000000` | container identity only; not separately extracted | no boundary error by identical NCA | all eight correct by identical NCA |
| 23.5.0 | `4121a8a4c1aefbe65aec5e2f37135221381f73dee3c7525408e3380fe46b03be` | `d6e5634ac6eccf56691c301140075bdad222c8997180d58ccb442d881c960e3f` | `a30549d0e75c9974bb1e01d1ab76cf6c40f83a2a000000000000000000000000` | container identity only; not separately extracted | no boundary error by identical NCA | all eight correct by identical NCA |
| 23.6.0 | `4121a8a4c1aefbe65aec5e2f37135221381f73dee3c7525408e3380fe46b03be` | `d6e5634ac6eccf56691c301140075bdad222c8997180d58ccb442d881c960e3f` | `a30549d0e75c9974bb1e01d1ab76cf6c40f83a2a000000000000000000000000` | direct extraction (`main` SHA-256 `9ec2ea...0fe8`) | no boundary error verified | all eight correct verified |

### 7.2 What the cross-build equality proves and does not prove

- **VERIFIED:** the three glue Program NCAs are byte-for-byte identical (`verify_glue.mjs`, `NCA byte-identical ... = true`). The three CNMT NCAs are also byte-for-byte identical. Therefore no build-specific glue code change exists in those NCA containers across the three labeled collections.
- **VERIFIED:** the extracted 23.6.0 `main` has the build ID shown above and all three NSO segment hashes match its header.
- **INFERRED (strong, based on identical NCA bytes):** the decrypted `section0/main` inside the 23.0.0 and 23.5.0 glue NCAs is the same NSO content, including the same build ID and the same table bytes. No separate 23.0.0 or 23.5.0 extraction was run on this machine; the older matching binaries are therefore established by container identity rather than independent extraction. This is not a generalization of the 23.6.0 refutation to a different binary; it is the same binary bytes in all three collections.
- **NOT TESTED:** no runtime boundary fault injection or console testing was done for any build.
- **UNKNOWN:** whether these local NCA files are authentic Nintendo retail packages on a physical console. Authenticity and console attribution are separate from archive identity (Section 4.4).

---

## 8. Counter-evidence, missing prerequisites and non-claims

- **Missing original source:** `reports/glue-off-by-one/GLUE_OFF_BY_ONE.md` is absent; author, original function and wording are UNKNOWN. The task prompt's reference to a "Phase 4 audit" is not a substitute source document.
- **Counter-evidence to the candidate off-by-one:** the table guard uses `0x66` (= N-1, not N) and unsigned `b.hi`; `0x67` goes to the default path. The signed pre-guard is paired with a later unsigned guard that rejects negative values. No instruction path was found that uses `w4=0x67` or another out-of-range value as a table index.
- **Counter-evidence to an eight-table-total count:** the binary contains nine table dispatches. T3 (`0x23450`/`0x781ee`) is an additional valid bound table if the prior audit counted only eight total. It is correct under the same rule.
- **Missing independent extraction for older builds:** 23.0.0 and 23.5.0 were not independently decrypted here. The identical NCA SHA-256 and byte comparison establish identity of the stored package, not a separate toolchain extraction.
- **No authenticity check:** no NCA signature, certificate, ticket or console check was performed. No claim is made that these packages are Nintendo-authentic or from a physical console.
- **No runtime and no vulnerability claim:** no console, emulator, runtime boundary fault injection, malformed live traffic, exploit payload or destructive test was used. A correct bound check is not a vulnerability; an off-by-one was not found in the examined tables. No crash, memory-corruption, exploit primitive, privilege escalation or jailbreak claim is made.
- **Caller input reachability:** whether external input can control the selector registers (`w4`, `w1`, etc.) is separate from table-bound correctness and was not analyzed here. The guard itself is correct for all 32-bit/64-bit values described.

---

## 9. Supporting files

All under workspace `glue_boundary_provenance/`; no firmware bytes were saved. The scripts read firmware only in memory and write metadata, decoded instructions and derived boundary tables.

| File | SHA-256 | Purpose |
|---|---|---|
| `verify_glue.mjs` | `066c85960ce9b96809b69bd31c07bd299095c8515415ea51589dbe38ed5480f4` | Artifact hashing, CNMT check, NSO parse, guard/table verification and candidate boundary model |
| `verify_glue.txt` | `35812dd2324896e9e2add86e90e8343b5fa1305f794fa3ad21cf061cf0391a72` | Full verification log with instruction words, guard instructions, table spans/targets and build identity |
| `verify_glue_stdout.txt` | `660a71c886935c8556433bda6f346d6ba3ac30894e95cbc631611ba0769d6431` | Captured stdout of verification run |
| `jump_tables.tsv` | `a4da893e83ea6a25e20c7841ef10aa70770da515c0bb94a9ffcfe2c3b5cbeef6` | Machine-readable table of all nine guards/tables/targets |
| `candidate_boundaries.tsv` | `02be0974378d24adde2ef6546f15a5d73073269ef8ebda65027dac5c887ec759` | Candidate `0x62b50` boundary-value model |
| `glue_scan.mjs` | `e5be15a00c4f9a87b4604a5b6d17edc36e1a52336732f9506d3324336323435b` | Text-wide `br` scan and direct-call scan |
| `glue_scan.txt` | `714d87a99b5dc4a76beaa1060339dbe06a552ebf5493312355edc281e397b35e` | All indirect branch contexts and direct `bl 0x62b50` evidence |
| `glue_disasm_func.mjs` | `e91286ebcdd50f2267072e2f8f95344ba7772cd20a8ce0fee117b5c6fc679614` | In-memory flat-VMA disassembler helper |
| `glue_disasm_62b50.txt` | `d44e5772132f4f32e4a2138837c3952d17f4eb3ba2d97882fb923bb0b7a551ad` | Candidate function and boundary disassembly |
| `glue_inspect.mjs` | `349c1a3646d9ade784f72f4f91a6f5c008f67b49caa431524a65902e14336ad2` | NSO header/segment/hash inspection |
| `glue_inspect_62b50.txt` | `ddaf475215f457ecebc8bc4c57ba67f62847570ac8909331597ebc9ed8a36d1f` | NSO identity plus disassembly around `0x62b50` |

Tool environment recorded by the verification run: Bun runtime, `node:crypto` SHA-256, local LZ4 decoder (`cert_callback_analysis/lz4.mjs`), local AArch64 decoder (`cert_callback_analysis/arm64.mjs`). No external hactool binary was executed for this report.

---

## 10. Self-review checklist

| # | Requirement | Result | Evidence |
|---|---|---|---|
| 1 | Re-read every requirement, scope limit, input file and required output; mark each DONE/PARTIAL/MISSING | DONE | This checklist; Sections 2–8; output file `GLUE_BOUNDARY_CROSSBUILD_PROVENANCE.md` |
| 2 | Use exact canonical path; if absent, record attempted path and stop only dependent branch; no substitute | DONE with UNKNOWN branch | Section 2.1: `reports/glue-off-by-one/GLUE_OFF_BY_ONE.md` absent in workspace and collected repo; provenance branch UNKNOWN; binary branch independently analyzed |
| 3 | Search repository existing reports, commits and task history for original claim; record exact source or leave author/function/wording UNKNOWN | DONE | Section 2.2–2.3: reports, all git revisions/diffs, commit messages, collected ZIP/DOCX/PDF, `.freebuff`; no source; author/function/wording UNKNOWN |
| 4 | Where matching binaries are available, compare 23.0.0, 23.5.0, 23.6.0 | DONE (container identity); PARTIAL direct extraction | Section 7: all three NCA/CNMT hashes and bytes identical; only 23.6.0 extracted `main` analyzed; older identity by byte-identical NCA, not separate extraction |
| 5 | Record build IDs, artifact hashes, filename, build label, sizes | DONE | Sections 4.1–4.3 and 7.1; NSO build ID `a30549...`; NCA/CNMT/NPDM/main hashes and sizes |
| 6 | Compare eight jump-table bounds and candidate dispatch across builds | DONE | Sections 5, 6, 7; nine total sites disclosed: candidate T6 plus eight others T1–T5, T7–T9; all results identical by identical NCA |
| 7 | Record count-versus-last-index semantics, signedness and maximum-plus-one behavior | DONE | Section 6.4 and 5.3; each guard immediate = N-1; all table guards `b.hi` unsigned; max+1 goes to default; signed pre-guards explained |
| 8 | Do not generalize 23.6.0 refutation to other builds | DONE | Section 7.2: older builds established by byte-identical NCA hash, not assumption; direct extraction limitation stated |
| 9 | No runtime boundary fault injection | DONE | Method line; no runtime test; Section 8; static instruction model only |
| 10 | Verdict separately states ORIGINAL_HYPOTHESIS_PROVENANCE and PER_BUILD_BOUNDARY_RESULT | DONE | Verdict section has both labels separately |
| 11 | Required output exact `GLUE_BOUNDARY_CROSSBUILD_PROVENANCE.md` plus supporting tables/scripts/logs | DONE | Workspace root report; `glue_boundary_provenance/` files listed with hashes in Section 9 |
| 12 | Tag every address with convention; never mix | DONE | Section 3.1 defines flat VMA; every address table and instruction row uses flat VMA; raw NSO file offsets only noted separately |
| 13 | Every material claim cites report section, path, hash, instruction, script output or runtime log | DONE | Sections 4–7 cite paths/hashes, instruction raw words/VMAs, `verify_glue.txt`, `glue_scan.txt`, `glue_disasm_62b50.txt` |
| 14 | Distinguish VERIFIED, REPORTED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | DONE | Section 3.2 definitions and labels throughout; Section 8 lists counter-evidence and gaps |
| 15 | Separate archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | DONE | Section 4.4; Section 7.2 |
| 16 | No vulnerability, crash, exploit, privesc or jailbreak claim from patterns | DONE | Verdict and Section 8 explicitly no such claim; only boundary-correctness result |
| 17 | Plain-language summary | DONE | Section 1 |
| 18 | Point-by-point self-review at end | DONE | This section |
| 19 | Global self-review point 2: verify every address/hash/count/quoted instruction against actual binary; state honestly what was not analyzed | DONE | All NSO instructions decoded from extracted 23.6.0 `main` (`9ec2ea...`), NCA/CNMT hashes computed directly, tables read from flat image; 23.0.0/23.5.0 separate extraction not performed and openly marked PARTIAL/INFERRED |
| 20 | Global self-review point 3: verdict matches evidence; use UNKNOWN/PARTIAL when evidence missing | DONE | Provenance UNKNOWN; authenticity NOT TESTED; older direct extraction PARTIAL; boundary result supported by Section 5/6 instructions |
| 21 | Global self-review point 4: fix anything wrong or missing that can still be fixed; list anything unfixable openly | DONE | Fixed T3 branch address typo in verification script before final run; disclosed nine-versus-eight table count and missing original report in the Verdict, Sections 6.1, 8 and 2.3 |
| 22 | Global self-review point 5: only finish after short self-review section is added | DONE | Report ends with this checklist |

**Self-review result:** all directly checkable requirements are complete. Remaining gaps are the absent original hypothesis report (author/function/wording UNKNOWN), no separate extraction of the 23.0.0/23.5.0 NCAs (identity established at byte-identical container level), no Nintendo signature or console attribution, and no runtime testing. None of these gaps is hidden.
