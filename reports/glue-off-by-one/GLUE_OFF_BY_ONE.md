# Glue Off-by-One Hypothesis — Primary-Evidence Audit

**Task:** AI TASK 12 — Glue Off-by-One  
**Date:** 2026-12-29  
**Subject:** Nintendo Switch 23.6.0 `glue` system module, title ID `0100000000000031`  
**Report file:** `GLUE_OFF_BY_ONE.md`  
**Verification script:** `tools/glue_off_by_one_audit.py` (exit code 0, log `glue_work/glue_off_by_one_audit.log`)

## Plain-language summary

- The exact “reported Glue off-by-one hypothesis” document was **not present** in the workspace or firmware tree, so its original wording and provenance are **UNKNOWN**. No substitute report was used.
- To still test the hypothesis class from primary evidence, I audited the Glue binary's boundary checks. The strongest candidate is the Glue CMIF/IPC command-switch function at flat VMA `0x62b50`, reached from the SFCI wrapper `0x62a40`.
- That candidate is **not off by one**. It accepts command IDs `0x00` through `0x66` and rejects `0x67` with an error result before reading the jump table. The bound `cmp w4,#0x66; b.hi` is an inclusive test against the **last valid index**; the table has **103** entries, so the first rejected index equals the count.
- All eight jump-table dispatches found in Glue have the same correct pattern (valid index range `0..N-1`, first invalid index `N` rejected). Negative controls on non-table loops and count checks were also correct.
- **Verdict:** candidate `0x62b50` — **REFUTED** as an off-by-one. Overall reported hypothesis — **NOT_TESTED / UNKNOWN** because the original claim text is missing. No vulnerability, crash, exploit primitive, or jailbreak is claimed.

## 1. Inputs, provenance, and artifact identity

### 1.1 Reported hypothesis provenance — UNKNOWN

The prompt refers to a “reported Glue off-by-one hypothesis”, but no named report, advisory, issue, or claim file about it was found in `C:\Users\ryad_\Documents\FreeBuff`, the firmware folder, `.pz_tmp`, or the Git repository. Therefore:

- Original claim author/date/document: **UNKNOWN**.
- Original claimed function, loop, or index expression: **UNKNOWN**.
- Because the input is absent, that branch is marked **UNKNOWN** and no similarly named file is substituted.
- What follows is a direct binary audit of boundary candidates in Glue, not a refutation of a specific unseen sentence.

### 1.2 Artifact identity (four separate layers)

| Layer | Evidence | Status |
|---|---|---|
| Archive/NCA identity | Firmware tree title folder `0100000000000031_glue`; program NCA `Program/4121a8a4c1aefbe65aec5e2f37135221.nca`; meta NCA `Meta/d6e5634ac6eccf56691c301140075bda.cnmt.nca`; `TITLE_NAMES.csv` line 37: `0100000000000031,glue` | **VERIFIED** as file layout in this tree |
| Internal build consistency | NSO0 header flags `0x3f` (all three segments compressed), 32-byte build-ID field begins `a30549d0e75c9974bb1e01d1ab76cf6c40f83a2a`; `main.npdm` contains string `glue`; decompressed segment sizes match NSO0 header; flat image rebuilt reproducibly | **VERIFIED** |
| Nintendo authenticity | No signature/certificate chain check was performed in this audit | **NOT TESTED / UNKNOWN** |
| Physical-console attribution | No console, serial, or runtime dump was used; this is a static file-tree analysis | **NOT TESTED / UNKNOWN** |

**Build label:** `23.6.0` is taken from the firmware tree folder name `Firmware_23.6.0` and the title's CNMT metadata. No `buildinfo.dat` for Glue was verified, and the NSO build-ID is not mapped to a public build database here. Exact mapping of build-ID to retail build `23.6.0` is therefore **INFERRED**, not independently verified. The project's earlier `applet_nca_inventory.tsv` lists NCA `4121a8a4c1aefbe65aec5e2f37135221` also under 23.0.0 and 23.5.0 trees; that was not byte-verified for this report, so cross-version byte identity is **UNKNOWN**.

### 1.3 Artifact hashes and sizes

| Artifact | Path (under `...\Firmware_23.6.0\titles\0100000000000031_glue\`) | Bytes | SHA-256 |
|---|---|---:|---|
| Glue NSO0 `main` | `Program/4121a8a4c1aefbe65aec5e2f37135221.nca/section0/main` | 349,653 | `9ec2ea808b7e01864be390be04a28ca3bbc959765eb977bb9e3d189b6b010fe8` |
| Glue NPDM | `Program/4121a8a4c1aefbe65aec5e2f37135221.nca/section0/main.npdm` | 1,292 | `4325e280762f7eee5c7bcfec5aaf2be1585e696d2ebf5ca26474ed1d42624989` |
| CNMT | `Meta/d6e5634ac6eccf56691c301140075bda.cnmt.nca/section0/SystemProgram_0100000000000031.cnmt` | 120 | `a5a82c5da93eda580ac7098484aedf0467bde1c595a22c6ac0885d6827268216` |
| Rebuilt flat image | `glue_work/glue.flat.bin` (generated from `main`, not an original firmware file) | 2,351,104 (`0x23e000`) | `f61c39e2289a3dcf7ca0f551179be4d0a9f6ad7e54a6042ac704982ef4a484fa` |

Flat image layout (from the NSO0 header, rebuilt by `tools/glue_off_by_one_audit.py`):

| Segment | Flat VMA | Size (bytes) |
|---|---:|---:|
| `.text` | `0x0` | 470,436 (`0x72da4`) |
| `.rodata` | `0x73000` | 174,144 (`0x2a840`) |
| `.data` | `0x9e000` | 29,192 (`0x7208`) |
| `.bss` (not in file) | `0x105208` | 1,675,768 (`0x198df8`) |

## 2. Address convention

**All addresses in this report are flat decompressed NSO0 virtual addresses (VMA) of Glue `main`.** `.text` starts at VMA `0x0`; `.rodata` at `0x73000`; `.data` at `0x9e000`. File offsets inside the original compressed NSO0 are not used for code addresses. Where a data pointer is quoted, it is likewise a VMA in the same flat image.

## 3. Component identification

**Component (verified by code structure):** Glue user-mode system module (`0100000000000031`), one SFCI/CMIF command dispatcher pair:

- **Wrapper:** flat VMA `0x62a40`
- **Command-switch function:** flat VMA `0x62b50` (called by `bl #0x62b50` at `0x62a98`)

The wrapper at `0x62a40` is one of four adjacent SFCI wrapper functions stored as pointers in `.data` at `0xa3b50`:

| Data address | Pointer value |
|---|---:|
| `0xa3b50` | `0x62a40` |
| `0xa3b58` | `0x64790` |
| `0xa3b60` | `0x64e70` |
| `0xa3b68` | `0x65500` |

The table address `0xa3b50` is itself referenced by a pointer at `.data` VMA `0xa4d70`.

**Named interface/service attribution:** **UNKNOWN.** I did not prove which Glue service interface owns `0x62a40`/`0x62b50`. The strings in Glue (for example `nn.time.IpcServer`, `nn.notification.IpcServer`, `nn.arp.IpcServer`, `nn.ectx.IpcServer`, `nn.plsr.IpcServer`) show that Glue hosts several IPC service implementations, but no verified chain links this specific handler table to one of those names. Earlier RTTI/typeinfo strings near `.data` (`0xa3c10`, `ITimeZoneService`, `TimeZoneServiceServer`) are adjacent data, not proof of ownership of `0x62b50`.

## 4. Candidate boundary analysis: dispatcher `0x62b50`

### 4.1 Exact instructions

Quoted from the audit disassembly (`glue_work/glue_off_by_one_audit.log`):

```text
0x62a7c: ldr   w4, [x8, #8]          ; command ID from CMIF header
...
0x62a98: bl    #0x62b50              ; call the command switch

0x62b68: mov   w0, #0xba0a
0x62b6c: movk  w0, #1, lsl #16       ; w0 = 0x1ba0a default/error result
0x62b70: cmp   w4, #0xc7
0x62b74: b.gt  #0x62bb4              ; signed: IDs > 0xc7 go to explicit region
0x62b78: cmp   w4, #0x66
0x62b7c: b.hi  #0x63274              ; unsigned: IDs > 0x66 rejected
0x62b80: mov   w9, w4
0x62b84: nop
0x62b88: adr   x10, #0x8262e         ; halfword table base (flat VMA)
0x62b8c: adr   x11, #0x62b9c         ; jump-target base
0x62b90: ldrh  w12, [x10, x9, lsl #1]
0x62b94: add   x11, x11, x12, lsl #2
0x62b98: br    x11
```

The default/reject target `0x63274` restores registers and returns; it does not modify `w0`, so the returned result is `0x1ba0a`. The wrapper then checks the result at `0x62a9c`–`0x62ab8`; for `0x1ba0a` the module/descriptor range check fails and the wrapper sends an SFCO error response with result `0x920b7a6` (`mov w9,#0xb7a6; movk w9,#0x920,lsl #16` at `0x62b10`–`0x62b14`).

### 4.2 What the bound is

| Property | Finding |
|---|---|
| Index expression | `index = w4` (32-bit command ID, zero-extended into `x9`) |
| Memory access | `ldrh w12, [x10, x9, lsl #1]` at `0x62b90`; table base `0x8262e` |
| Guard | `cmp w4, #0x66; b.hi 0x63274` at `0x62b78`/`0x62b7c` (unsigned higher-than) |
| Kind of `0x66` | **Last valid array index** (not a count, not a capacity) |
| Entry count / capacity | **103 (`0x67`) halfword entries × 2 bytes = 206 bytes**, occupying `0x8262e..0x826f9`; table ends at `0x826fc` |
| First invalid index | **`0x67` (= count)** — rejected by the guard before the table load |
| Signedness | First test is **signed** (`b.gt` to `0x62bb4`); second test is **unsigned** (`b.hi`). A negative `w4` (e.g. `0xffffffff` = −1) fails the signed `b.gt` and is then rejected by the unsigned `b.hi` because `0xffffffff > 0x66` unsigned |
| Table content | All 103 entries (indices `0`..`0x66`) resolve to 4-byte-aligned targets inside `.text`; verified entry-by-entry (`glue_work/glue_off_by_one_dispatch_entries.tsv`) |

### 4.3 Boundary cases

| `w4` | Path | Result / target |
|---:|---|---|
| `0x00` | guard not taken | index `0`, entry `0x0000`, target `0x62b9c` |
| `0x01` | guard not taken | index `1`, entry `0x00de`, target `0x62f14` |
| `0x66` (max valid) | guard not taken | index `0x66`, entry `0x00ea`, target `0x62f44` |
| `0x67` (max+1) | `b.hi` taken to `0x63274` | no table read; returns `w0 = 0x1ba0a` |
| `0xc7` | `b.gt` not taken; `b.hi` taken | rejected, `0x63274` |
| `0x68`..`0xc7` | `b.hi` taken | rejected, `0x63274` |
| `0xc8`..`0x7fffffff` | signed `b.gt` taken to `0x62bb4` | explicit comparison region; not indexed via table `0x8262e` |
| `0x80000000`..`0xffffffff` (negative signed) | `b.gt` not taken; unsigned `b.hi` taken | rejected, `0x63274` |

**One-past-the-end handling:** For the candidate table, index `0x67` is **rejected/normalized** at `0x62b7c` before the load. If the guard were absent, index `0x67` would read halfword `0xdc00` at `0x826fc` (which is actually the first entry of the next table) and compute target `0x99b9c`, outside `.text` (`0x72da4`). The guard prevents this; the adjacent placement of table `0x826fc` is therefore not reachable through this expression.

## 5. Caller and callee trace for the candidate boundary value

### 5.1 Caller side

- **`0x62a40` (SFCI wrapper):**
  - `0x62a50`: `ldp x8,x9,[x2]` loads CMIF buffer pointer and size; `0x62a58`: `subs x9,x9,#0x10; b.lo 0x62acc` rejects messages shorter than `0x10`.
  - `0x62a68`–`0x62a78`: compares first word against `0x49434653` (“SFCI” in little-endian byte order). Mismatch returns result `0x1a60a` (`0x62ae4`–`0x62af8`).
  - `0x62a7c`: `ldr w4,[x8,#8]` — the boundary value (`w4`) comes directly from the incoming message at offset 8. No range check is performed in the wrapper before the call.
  - `0x62a98`: `bl #0x62b50`.
  - `0x62a9c`–`0x62ab8`: success requires result module `0xa` and descriptor in `0x320..0x383`; otherwise builds an SFCO error response with magic `0x4f434653` (“SFCO”) and result `0x920b7a6` at `0x62afc`–`0x62b28`, then returns `0`.
- **Caller of `0x62a40`:** pointer slot at `.data` `0xa3b50` (four-handler table pointed to from `0xa4d70`). The dispatcher that loads and invokes that pointer, the owning service object, and the thread/process path to it were **not traced** to a named interface; this is **UNKNOWN**.
- The other three entries in the same table were checked structurally:
  - `0x64790` calls `0x648a0` at `0x647e8`. `0x648a0` uses an explicit `cmp`/`b.eq` chain (first checks `0x648c4`–`0x648d8`, IDs 0–4), not a jump table.
  - `0x64e70` calls `0x64f80` at `0x64ec8`. `0x64f80` uses an explicit `cmp`/`b.eq` chain (checks around `0x64fa8`–`0x64fc4`), not a jump table.
  - `0x65500` calls `0x65610` at `0x65558`. `0x65630`/`0x65634` is `cmp w4,#0x65; b.hi 0x65730`; table at `0x826fc` has 102 byte entries (`0..0x65`), all targets in `.text`; index `0x66` is rejected. Verified correct.

### 5.2 Callee side

- For `w4 = 0..0x66`, the computed jump target is inside `.text` and 4-byte aligned. The individual handlers (for example target `0x62f44` for `w4=0x66`, `0x62f14` for `w4=1`) were **not semantically traced**; whether any of them later misuses a boundary value is **UNKNOWN** and outside this specific bound.
- For `w4 = 0x67`, no callee handler is reached; `0x63274` is the shared epilogue.
- For `w4 > 0xc7`, control goes to explicit branch region `0x62bb4`; checking every comparison in that region is outside this candidate's table bound (not claimed as fully audited here).

### 5.3 Where the one-past-the-end case is rejected, normalized, or UNKNOWN

| Value path | Status |
|---|---|
| `w4 = 0x67` at `0x62b7c` | **Rejected** (unsigned `b.hi` to default epilogue `0x63274`) |
| Negative `w4` at `0x62b7c` | **Rejected** by unsigned `b.hi` |
| `w4` from IPC message offset 8 | Supplied by caller `0x62a40`; no pre-normalization in wrapper; validated at `0x62b50` |
| Semantics after valid dispatch | **UNKNOWN** (handlers not traced here) |
| Whether a remote/local client can reach `0x62a40` | **UNKNOWN** (service ownership and thread path not traced) |

## 6. Other Glue jump tables found by systematic scan

The script `tools/glue_off_by_one_audit.py` verifies every jump-table dispatch listed below, including count, table bytes, and that all targets are aligned and within `.text` (`glue_work/glue_off_by_one_jump_tables.tsv`). In each case the check is exclusive of the first invalid index and the table contains exactly `valid_count` entries.

| Bounds-check VMA | Comparison | Index form | Valid input range | Kind of bound | Entries | Table VMA | Entry size | Verdict |
|---:|---|---|---|---|---:|---:|---:|---|
| `0x7198` | `cmp x8,#0x25; b.hi 0x7188` | `x8` | `0..0x25` | last valid index `0x25`; count `0x26` (38) | 38 | `0x74584` | 1 | Correct, not off-by-one |
| `0x9060` | `cmp w9,#0xa; b.hi 0x940c` | `w9 = w8 − 1` | `1..0xb` | last valid index `0xa`; count `0xb` (11) | 11 | `0x74682` | 1 | Correct |
| `0x3fe88` | `cmp w9,#0x66; b.hi 0x3fed8` | `w9 = w4 − 1` | `1..0x67` | last valid index `0x66`; count `0x67` (103) | 103 | `0x7e07a` | 2 | Correct |
| `0x5ffc0` | `cmp w26,#9; b.hi 0x601cc` | `w26` | `0..9` | last valid index `9`; count `0xa` (10) | 10 | `0x825bb` | 1 | Correct |
| `0x62b78` | `cmp w4,#0x66; b.hi 0x63274` | `w4` | `0..0x66` | last valid index `0x66`; count `0x67` (103) | 103 | `0x8262e` | 2 | **Candidate — correct** |
| `0x65630` | `cmp w4,#0x65; b.hi 0x65730` | `w4` | `0..0x65` | last valid index `0x65`; count `0x66` (102) | 102 | `0x826fc` | 1 | Correct |
| `0x6c318` | `cmp w8,#0x37; b.hi 0x6c3ac` | `w8 = w4 − 0x41` | `0x41..0x78` | last valid index `0x37`; count `0x38` (56) | 56 | `0x845b4` | 1 | Correct |
| `0x6cca4` | `cmp w8,#0x11; b.hi 0x6cef4` | `w8 = w1 − 9` | `9..0x1a` | last valid index `0x11`; count `0x12` (17) | 17 | `0x845ec` | 1 | Correct |

Counter-evidence against an off-by-one in these dispatches: the guard immediate in each table is the **last valid index**, not the count, and the branch is taken for any value above it (`b.hi`); every table has exactly `immediate + 1` entries; and all computed targets are valid code VMAs. For the subtract-form tables, a zero or too-small input underflows to a large unsigned value and is rejected by `b.hi` (for example `w4=0` gives `w9=0xffffffff > 0x66`).

## 7. Benign negative controls (non-table boundary checks)

These were inspected statically as controls for the boundary methodology; no execution on a console was performed.

| VMA | Verified instructions / behavior | Result |
|---:|---|---|
| `0x4a614` | `sub w8,w23,#1; cmp w8,#8; b.hs 0x4a794` | Count `w23` must be `1..8`; `0` underflows and is rejected; `8` accepted (8 valid indices), `9` rejected. Correct exclusive count bound. |
| `0x48370` | `sub w8,w2,#1; cmp w8,#7; b.hi 0x483bc`; then `cbz x2` and loop `x9=x2` reading 0x20-byte entries | `w2` must be `1..8`; loop processes exactly `w2` entries. Correct. |
| `0x55b50` | `add x8,x8,#1; cmp x8,#0x40; b.eq 0x55b88` before `ldrb w9,[x1,x8]` | Loop reads identifiers at indices `1..0x3f`; stops before index `0x40`. Correct. |
| `0x48ec8` | `mov w20,#0x328`; loop; `cmp x20,#0x38c; b.eq 0x48f0c` before load | Iterations `0x328..0x38b` (100); stop before `0x38c`. Correct. |
| `0x4a25c` | `add x23,x23,#8; cmp x23,#0x320; b.eq 0x4a304` before use | Iterations `0x0..0x318` step 8 (100); stop at `0x320`. Correct. |

Additional boundary/loop scans are preserved in `glue_work/bounds_scan.txt`, `glue_work/dispatch_scan.txt`, `glue_work/loops.txt`, and `glue_work/all_hi.txt`. They are working notes, not independently re-verified in full; only the items cited in this report were re-verified by `tools/glue_off_by_one_audit.py`.

A possible unrelated lead was noted during earlier scans: function `0x4a060` has a `0x10`-iteration loop followed by a loop over a count loaded from `[sp,#0xc]` with no visible bound against 15. That is **UNKNOWN / not traced** and is not claimed as a defect or as the reported off-by-one.

## 8. Missing prerequisites and limitations

- The original “reported Glue off-by-one hypothesis” report is **missing**; its exact component/function/claim cannot be checked.
- The owning service/interface and thread reachability of wrapper `0x62a40` / switch `0x62b50` were **not traced to a name**; reachability from an unprivileged context is **UNKNOWN**.
- Semantic behavior of the 103 dispatched handlers in `0x62b50` was **not audited**; a boundary defect could exist deeper in a handler or in a different function not selected as the candidate.
- Nintendo authenticity (signatures) and physical-console attribution were **NOT TESTED**.
- No runtime or console testing was performed.

## 9. Verdict

| Question | Verdict |
|---|---|
| Is the audited `0x62b50` command dispatcher an off-by-one? | **REFUTED.** Bound `w4 <= 0x66` is unsigned, inclusive of the last valid index; `0x67` is rejected before the table read (`b.hi 0x63274`); table `0x8262e` has exactly 103 entries; negative and `0x67` cases are rejected. |
| Are the other seven Glue jump-table dispatches off by one? | **REFUTED** for the eight listed dispatches; all use correct exclusive-of-count guards and target validation. |
| Is the reported Glue off-by-one hypothesis confirmed or fully refuted? | **NOT_TESTED / UNKNOWN**, because the original reported claim document was not supplied; only the candidate class was refuted from binary evidence. |
| Affected layer | Glue user-mode sysmodule (`0100000000000031`), Glue `main` NSO0, user-mode IPC/CMIF command-dispatch layer (flat VMA `0x62a40`/`0x62b50` family). |
| Crash / exploit / privilege escalation / jailbreak | **No claim.** No complete reproducible chain exists in this evidence. |
| Reachability of the one-past-the-end case | **Rejected** at the candidate guard; broader reachability from an external client remains **UNKNOWN** until service ownership is traced. |

## 10. Smallest safe owner-device validation plan (not executed)

Status: **NOT_TESTED.** This plan is for the project-owned test setup only; it must not be run against third-party or unauthorized consoles, and it requires the missing service/interface attribution first.

1. **Prerequisite (static):** finish tracing the pointer slot `0xa3b50` / `0xa4d70` to the owning Glue service name and command-table entry so the test client targets the correct session. Until then this step blocks runtime validation.
2. **Benign runtime check (owner test console only):** using a homebrew test client on the owner's test setup, open that Glue service session and send a well-formed CMIF SFCI request with command ID `0x00` (control) and `0x66` (last valid), then `0x67` (one past end).
3. **Expected observation based on static evidence:** `0x00` and `0x66` dispatch normally; `0x67` returns error result `0x1ba0a` from the switch (wrapped as SFCO error result `0x920b7a6` by `0x62a40`) with no table read and no process crash. Log the response words (SFCO magic, result words) and confirm the Glue process stays alive.
4. **Safety:** read-only requests; no malformed lengths beyond the header, no fuzzing, no destructive tests, no privilege changes. Stop on any unexpected crash and retain logs.
5. If the interface cannot be identified, the hypothesis remains **NOT_TESTED** with the missing prerequisite “service/session attribution to `0x62a40`”.

## 11. Reproduction and supporting files

Run from `C:\Users\ryad_\Documents\FreeBuff`:

```text
python tools/glue_off_by_one_audit.py
```

The script requires Python 3 with `capstone` and `lz4`, and the firmware tree at the path in `GLUE_TITLE` (default `...\Firmware_23.6.0\titles\0100000000000031_glue`). It verifies source hashes/sizes, rebuilds the flat image, checks the candidate and all eight tables, and checks the negative controls. Exit code `0` = `ALL CHECKS PASSED`.

| File | Bytes | SHA-256 |
|---|---:|---|
| `tools/glue_off_by_one_audit.py` | — | `1f1957440451f95c94b16615bec22e270ac24404451572c56ea097793985c2c8` |
| `tools/bsdsocket_input_audit.py` | — | `61e6fa95eadb41e104fe008abc0b17951a06deb8caeeda7545ce50bd1a38a005` |
| `glue_work/glue_off_by_one_audit.log` | — | `8bab566365cd35b1127317e260b8d44eeb9ee50e2d8e5122968b3d44bf513473` |
| `glue_work/glue_off_by_one_dispatch_entries.tsv` | — | `40a47f5587380564fc721997004fddc79161e7b362baabfc8b6aa50dd429c724` |
| `glue_work/glue_off_by_one_jump_tables.tsv` | — | `8518cec76ee8239ba4ad30a63c651b724d42df96dd251f6f9374fe5411ef1202` |
| `glue_work/glue.flat.bin` | 2,351,104 | `f61c39e2289a3dcf7ca0f551179be4d0a9f6ad7e54a6042ac704982ef4a484fa` |

(Byte sizes for generated text files are omitted where not needed for identity; hashes are the identity.)

## 12. Self-review

Checklist against the original prompt:

| # | Requirement | Result | Evidence |
|---:|---|---|---|
| 1 | Work only from exact named reports/artifacts; absent input marked UNKNOWN, no substitutes | **DONE** | Section 1.1: no named hypothesis report found; marked **UNKNOWN**; candidate audit labeled separately. |
| 2 | Record filename, build label, byte size, SHA-256; distinguish archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | **DONE (with INFERRED build label)** | Section 1.2–1.3; build label `23.6.0` from tree folder/CNMT, exact mapping **INFERRED**; authenticity and console attribution **NOT TESTED**. |
| 3 | State address convention for every address; do not mix conventions | **DONE** | Section 2 declares flat NSO0 VMA for all addresses; script uses same convention. |
| 4 | Every material claim cites file/instruction/hash/test | **DONE** | Quoted instructions, VMA tables, file hashes, and audit log entries in Sections 1–7 and 11. |
| 5 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Status labels in Section 1.2, 3, 5.3, 6, 8, 9; counter-evidence in Section 6. |
| 6 | Identify exact Glue component/build/function and loop or index expression; classify bound as count, last valid index, capacity; signedness; zero/one/max/max+1 cases | **DONE for the audited candidate; component name UNKNOWN** | Sections 3–4: `0x62b50`, index `w4`, last valid index `0x66`, count/capacity 103, signed+unsigned checks, explicit boundary table. Named service attribution remains **UNKNOWN**. |
| 7 | Trace every caller/callee that can supply/consume the boundary value; where one-past-end is rejected, normalized, or UNKNOWN | **PARTIAL** | Section 5 traces `0x62a40` → `0x62b50`, result checks, data table `0xa3b50`, other three wrappers; deeper handlers and the caller of `0x62a40` are **UNKNOWN**. |
| 8 | Include benign negative controls at the boundary and adjacent counter-evidence; do not claim OOB from inclusive comparison | **DONE** | Sections 6–7; no OOB/crash claim; candidate explicitly refuted. |
| 9 | End with verdict on reachability, affected layer, smallest safe owner-device validation plan, or mark hypothesis NOT_TESTED with missing prerequisite | **DONE** | Sections 9–10: reachability of `0x67` rejected; broader caller reachability UNKNOWN; plan provided with prerequisite; runtime status **NOT_TESTED**. |
| 10 | Create `GLUE_OFF_BY_ONE.md` and support files; include short plain-language summary and self-review | **DONE** | Plain-language summary at top; this section; `GLUE_OFF_BY_ONE.md`, `tools/glue_off_by_one_audit.py`, `glue_work/glue_off_by_one_audit.log`, TSVs. |
| 11 | Verify addresses, hashes, counts, instructions against the actual binary | **DONE** | `tools/glue_off_by_one_audit.py` exit 0; `glue_work/glue_off_by_one_audit.log` ends `ALL CHECKS PASSED`; all cited addresses/counts re-derived from the rebuilt NSO0 flat image. |
| 12 | Honest about limits; fix what can be fixed, list missing/unknown openly | **DONE** | Section 8 lists missing claim report, unnamed service, untraced handlers, untested authenticity/runtime; Section 1.1 records absent input. |

**Remaining gaps (explicit):** original “reported Glue off-by-one hypothesis” document absent (**UNKNOWN**); service/interface name owning `0x62a40`/`0x62b50` not proven (**UNKNOWN**); handlers deeper than the switch not audited; no runtime/console validation (**NOT_TESTED**); no authenticity validation (**NOT TESTED**).
