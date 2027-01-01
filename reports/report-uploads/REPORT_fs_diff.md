# FS service (fsp-srv / FS.kip1) diff — 23.0.1 → 23.5.0 → 23.6.0

**The `PathNormalizer::Normalize` heap overflow (the ns2jb bug class) and the 23.6.0 hardening pass**

- Drafted: 2026-12-30 (day-3 session). Status: **DRAFT for review.** Novelty check DONE 2026-12-30 (verdict: still novel — PLAN.md Phase 1); remaining publish gate = owner approval (handoff §6.1).
- Evidence convention: every claim cites a `.text` offset + instruction exactly as printed in the `xref3*_out.txt` dumps, or a file/line. A `.text` offset X = file offset `0x100 + X` in `FS_*_unc.mp` (section 0 / `.text` starts at file offset 0x100; confirmed by the xref38 section-header dump). Result codes decoded against switchbrew "Error codes" (rev 15767, fetched 2026-12-30): bits 0–8 = Module, bits 9–21 = Description.
- Naming: **C** = 23.0.1 (buggy, pre-fix; matches the user's 23.0.0 console bug class), **A** = 23.5.0 (fixed), **B** = 23.6.0 (hardened). Offsets below are `.text`-section offsets unless stated. "VA" = `.text` offset.
- Companion evidence files (all in this folder): `xref36_out.txt` (authoritative anchor-chain edit map, 275,591/275,600 anchored), `xref37_out.txt` (shift-aware dumps of every edit window + the full Normalize pair), `xref38_out.txt` (residue hunt, 4 checks), `struct_diff_CA.txt` (structural chunk diff + shift profile), `dis_C_58000.txt` / `dis_A_58000.txt` (initial localized dumps).

## 0. Executive summary (plain English)

Nintendo's filesystem service (`fsp-srv`, shipped as `FS.kip1`) has a function that tidies up file paths — `PathNormalizer::Normalize`. In firmware **23.0.1 and earlier** it copies a path into a **fixed-size 0x301-byte buffer with no length check**. The system lets apps hand it paths up to **0x800 bytes**, so a long enough path writes past the end of the buffer — a classic **heap overflow** (up to 0x4FF bytes past the buffer). This is the bug class the **ns2jb** Switch 2 jailbreak (Oct 2026) used.

Firmware **23.5.0 fixes it** by (1) counting the path first, (2) rejecting anything over **0x600** with a clean `ResultTooLongPath` error, and (3) allocating a buffer sized to the actual path instead of a fixed 0x301. Firmware **23.6.0 leaves this fix untouched** (the Normalize region is byte-for-byte identical) and adds a *separate* hardening pass: 35 new NUL-termination guard sites across 31 functions, plus a service-object size change (0x40 → 0x48).

What this report adds beyond the public write-up:

1. **Instruction-level proof of the bug and the fix** in the actual binaries, both sides (23.0.1 and 23.5.0), including the full control-flow ordering difference (C: allocate → copy → gate; A: gate → allocate → cap).
2. **The overflow arithmetic confirmed**: 0x800 (IPC path cap) − 0x301 (C buffer) = **0x4FF** max overflow — exactly switchbrew's published figure.
3. **A cap census**: 23.5.0/23.6.0 have two `cmp #0x600` cap checks inside Normalize; 23.0.1 has **zero** cap checks — only the fixed 0x301 constants.
4. **Result-code decode**: Normalize's entry result is literally `ResultTooLongPath` (0x2EE602); the flag-gate error variant is `ResultInvalidPathFormat` (0x2EEA02, +0x400); the `+0x600` variant is `ResultDirectoryUnobtainable` (0x2EEC02). This also resolves the handoff's §3.5 worry: 0x2ee602 is a *result code*, not an IPC command ID (command IDs are 0–134).
5. **Residue answers**: paths in (0x600, 0x800] are rejected cleanly by A/B and accepted-then-overflowed by C; `SaveDataFileSystem` (the only retail setter of the flag that gates this code path) is present in all three binaries (RTTI + method-name strings); the 23.6.0 NUL guards use the same 0x300/0x301 boundary constants as the Normalize buffer — consistent with continued hardening of the same area (binding to specific commands not yet traced; see §4.5).
6. **The complete C↔A edit map**: 31 shift-change windows classified — only the Normalize fix region + one string-copy helper restructure are genuine edits; the rest are branch-immediate relocation noise or compiler stub re-alignment.

## 1. Binaries, provenance, method

### 1.1 The three binaries

| Tag | Firmware | KIP1 file | KIP1 size (B) | KIP1 sha256 (prefix) | Decompressed | `.text` size |
|---|---|---|---|---|---|---|
| C | 23.0.1 | `fsdiff\kip2301\FS.kip1` | 1,374,960 | 34383ee7… | `FS_23.0.1_unc.mp` (2,514,056 B) | 0x1DE0A4 |
| A | 23.5.0 | (repo `fsdiff\`) | 1,375,168 | 01ED6B87… | `FS_23.5.0_unc.mp` | 0x1DE0A4 |
| B | 23.6.0 | (repo `fsdiff\`) | 1,379,748 | F4800749… | `FS_23.6.0_unc.mp` | 0x1E02A4 |

- `_unc.mp` layout (verified for all three): section headers at file offset `0x20 + s*0x10` (`out_off`/`size`/`comp`/`attr` as `<4I`), section data packed contiguously from file offset 0x100 (`out_off += out_size`, no padding). Section 0 = `.text`, 1 = `.rodata` (0x6858C in A/C), 2 = `.data` (0x1F558 in A/C). B's `.text` grew 0x1DE0A4 → 0x1E02A4 (+0x2200), consistent with the 35 added guard sites (§4.2).
- **C provenance**: `fsdiff\in\pkg2301.nca` → `rom2301\` → package2 section 0 (size 0x2C0000; AES-CTR IV = first 16 bytes of hactool's printed CTR `DFD436CDEBEC82B79D48E4091EA018CF`; key name `package2_key_16`) → INI1 @0x8F000 → 7 KIP1s → `FS.kip1` → decompress. Tooling: `hactool-1.4.0-win\hactool.exe` (`pk21`/`kip1` subcommands; use `--outdir`/`--package2dir`, not `--dir`; known bug: prints a 32-hex-char CTR — use the first 16 bytes). Proven extractor: `fsdiff\run_extract_2301.py` (hex key names — the decimal fallback in `extract_kip1.py` `process()` is unreliable for 23.0.1 package2).
- A/C section sizes are identical (`.text` 0x1DE0A4, `.rodata` 0x6858C, `.data` 0x1F558) — the 23.5.0 fix did not grow the section, it restructured code inside it.

### 1.2 Method (how the edit map was built)

- Naive same-VA byte diff is misleading here because C→A has **non-uniform code shift** (see §3.5). Instead: **anchor-chain diff** (`xref36.py` → `xref36_out.txt`): locate anchor instruction sequences in both binaries, chain them, and derive a shift profile. 275,591 of 275,600 anchor points chained (the 15 misses are inside genuinely edited regions).
- Shift-change windows from the anchor chain = candidate edits. Each window was then dumped shift-aware (`xref37.py` → `xref37_out.txt`) and read: windows where only branch/call immediates differ = **pure relocation noise**; windows with changed instruction content = genuine edits.
- The bug/fix was then located independently by scanning disassembly for boundary constants (`mov w0, #0x301` vs `cmp w8, #0x600`) — found in the Normalize function; instruction-level evidence in §2.
- Local C→A shift varies per function: 0 until 0x572CC, −0x10 to 0x58404, −0x30 through Normalize, +0x10 re-aligning at the tail (0x1DB3A8–0x1DBA1C, last anchor delta 0). VA-aligned side-by-side is only valid within constant-shift segments — every citation below respects that.

## 2. The Normalize bug and fix — C (23.0.1) ↔ A (23.5.0), instruction level

### 2.1 What the public description says (source: switchbrew)

`PathNormalizer::Normalize` in fsp-srv allocated a fixed-size temp buffer of **0x301** bytes and copied the caller's path into it with **no length check**. IPC hands the service paths up to **0x800** bytes, so a path longer than 0x300 overflows the heap buffer by up to **0x4FF** bytes. Reaching the vulnerable copy needs the `PathFlags_AllowBackslash` flag set, which on retail firmware only `SaveDataFileSystem` does. Fixed in **23.5.0**: "allocated with size of source path up to max 0x600" (switchbrew wording). Everything below confirms this at instruction level and adds what the public note does not carry.

Community write-ups add the trigger shape (pepsipu.com ns2jb write-up 2026-10-21 + mhzsajan/ns2jb `docs/ANALYSIS.md`; both fetched 2026-12-30 for the novelty check): the IPC command **`IFileSystem::GetEntryType`**, given a path with a **parent-directory component carrying a backslash** (`/..\`), dispatches into the normalization helper. Consistent with our C-side disassembly: the copy is gated on bit 0 of a flags register (§2.6), and `/..\` is exactly the shape a backslash-allowing IFileSystem (retail: SaveDataFileSystem, §5.4) would accept. The publicly named victim object is `BlockCacheBufferedStorage` cache entries — hijacking a dirty entry's backing-buffer pointer yields fs arbitrary read/write (ns2jb stage 1).

### 2.2 C (23.0.1, buggy) — `Normalize` @ 0x58840

Evidence: `xref37_out.txt` lines 1328–1477 (also `dis_C_58000.txt`).

- **Entry**: result base loaded at `0x5886C` — `mov w0, #0xE602` + `movk w0, #0x2E, lsl #16` → **0x2EE602 = Fs / ResultTooLongPath** (§5). The function's default error is literally "path too long" — it is a path-length validator.
- **'/'-prefixed path branch**: separator lookahead loop `0x58884–0x58914` — **no flag check anywhere in this loop**.
- **Fixed allocation**: `0x58918 mov w0, #0x301` → `0x58920 bl #0x56010` (heap alloc of exactly 0x301 bytes). Constant, unconditionally.
- **Unbounded copy loop**: `0x58954 strb w11, [x22, x8]` writes bytes one at a time; loop exit is `0x58968 cbz w11` — it stops **only on the NUL terminator**. The index register is never compared against 0x301 or anything else. A path longer than 0x300 bytes keeps writing past the allocation. **This is the overflow.**
- **Flag gate AFTER the copy**: `0x58A14 tbz w5, #0, #0x58A58` → error path `0x58A58 add w0, w0, #0x400` (→ 0x2EEA02) → `0x58A5C b #0x58D38` (epilogue). The gate exists but runs after the damage is done.
- **Non-'/'-prefixed path**: jumps directly to the flag gate at `0x58A14`, skipping alloc/copy entirely (no overflow on that branch).
- **Fixed-size bookkeeping**: NUL-terminate `0x58A68 strb wzr, [x22, w8, sxtw]`; size stored as constant `0x58A6C mov w8, #0x301`.
- **Error variant present**: `+0x400` → 0x2EEA02 (confirmed this session at `0x58A58–0x58A5C`, mirroring A's gate target exactly — not assumed).
- **Second flag input**: a separate gate on **w6 bit 0** at `0x58AAC`/`0x58AF4` — internal component-processing logic, distinct from the w5 gate. Not traced to a named flag (UNKNOWN).

### 2.3 A (23.5.0, fixed) — `Normalize` @ 0x58810

Evidence: `xref37_out.txt` lines 921–1017 (also `dis_A_58000.txt`).

- **Entry**: result base 0x2EE602 loaded at `0x5883C` (same pattern as C).
- **Pre-count loop with cap**: `0x588E4–0x58914` counts the path while `0x588F4 cmp w8, #0x600` / `0x588F8 b.eq #0x58D3C` — a path reaching 0x600 diverts to the epilogue **with the ResultTooLongPath result intact** (clean error, no copy attempted).
- **Flag gate BEFORE allocation**: `0x58918 tbz w5, #0, #0x58968` → `0x58968 add w0, w0, #0x400` (→ 0x2EEA02) → epilogue. Note the ordering flip vs C: A gates *before* it allocates/copies; C allocated and copied *before* gating (§2.4).
- **Null check**: `0x5891C cbz x3, #0x58D3C` (new — C has no equivalent).
- **Second cap**: `0x58974 cmp w8, #0x600` + `b.hi` — re-checks the counted length before allocating.
- **Dynamic allocation**: `0x58980 add w19, w8, #1` (actual length + 1) → `bl #0x56010`. The buffer now matches the source path, so the copy cannot overrun.
- **`+0x600` error tweak present on both sides** (not new in A): A `0x58DAC add w0, w0, #0x600` → 0x2EEC02; C has the same tweak at `0x58E04`. Result 0x2EEC02 = Fs / ResultDirectoryUnobtainable (§5).

### 2.4 Control-flow ordering — the structural difference (summary)

| Stage | C (23.0.1) | A (23.5.0) |
|---|---|---|
| Separator lookahead | 0x58884–0x58914, no flag check | 0x588E4–0x58914, **with 0x600 cap** (`cmp` 0x588F4) |
| Flag gate (w5 bit 0) | **after** copy, @0x58A14 | **before** alloc, @0x58918 |
| Null check | none | `cbz x3` @0x5891C |
| Length cap before alloc | **none** | `cmp #0x600; b.hi` @0x58974 |
| Allocation | fixed `mov w0,#0x301` @0x58918 | dynamic `add w19,w8,#1` @0x58980 |
| Copy | unbounded `strb` loop, exits only on NUL @0x58954/0x58968 | sized to allocation |
| Size bookkeeping | constant 0x301 @0x58A6C | counted length |

C = allocate → copy → gate. A = gate → allocate → cap → copy. The fix is not one instruction; it is a restructure (pre-count + two caps + dynamic sizing + gate moved earlier).

### 2.5 Overflow arithmetic (confirmed)

IPC path cap **0x800** − C buffer **0x301** = **0x4FF** bytes of maximum heap overflow. This matches switchbrew's published figure exactly. In A/B, any path ≥ 0x600 diverts to the epilogue at the pre-count/cap checks with ResultTooLongPath — the overflow class is closed, and paths in (0x600, 0x800] are *rejected* rather than accepted (§5.4).

### 2.6 The flag-gate semantics — what is proven and what is not

- **Proven**: both binaries gate on **bit 0 of w5** (`tbz w5, #0`) and route a clear bit to the `+0x400` error (0x2EEA02 = ResultInvalidPathFormat). A's gate sits before allocation (0x58918 → 0x58968); C's after the copy (0x58A14 → 0x58A58).
- **Consistent-with, not proven**: the gated bit being `PathFlags_AllowBackslash`. It is a runtime flag bit — there is **no string constant** for it in any of the three binaries (string scan: `Backslash`/`Normaliz`/`PathFlags`/`path_flag`/`pathflag` = 0 hits, `xref38_out.txt` check 3). The exact bit-to-named-flag binding was **not traced to a named constant** in this pass. Mark: **UNKNOWN** (the community attribution to AllowBackslash is plausible and consistent, but this report only proves "bit 0 of a path-flags register, gating a +0x400 InvalidPathFormat error").

### 2.7 Call sites (xref35)

- `Normalize`: **exactly one call site per binary** — C `0x58690 bl #0x58840`; A `0x58664 bl #0x58810`. (W5b below covers the caller restructure around it.)
- The path-copy helper examined in W4/W5a: **two call sites per binary** — C `0x58284` + `0x58D10`; A `0x58274` + `0x58D14`.

## 3. The complete C↔A edit map (beyond Normalize)

All 31 shift-change windows from the anchor chain were dumped and read (`xref37_out.txt`, 2,971 lines). Classification: **3 genuine edit regions** (W4 helper, W5a/W5b caller restructure, W6 = Normalize itself, §2) and **the rest noise**.

### 3.1 W4 — string-copy helper @ ~0x572CC (genuine edit)

- **C**: bound-checks with `mov w8, #0x7FFFFFFE` + a `cbz w0` pre-check.
- **A**: restructured counter — `subs w8, w23, #1`; sizing `add x23, x0, #1`; the 0x7FFFFFFE checks are **gone**.
- Both sides share the same allocation-failure result **0x1ABC02** (Fs / allocation-failed family, §5.2), so error behavior is unchanged; only the loop structure was rewritten. No 0x600/0x301 constant involved — this is a defensive restructure, not part of the Normalize fix.

### 3.2 W5a / W5b — caller restructure around Normalize (genuine edit, companion to §2)

- **W5a**: C has an extra `cbz x20` @ 0x5842C that A lacks; the copy helper is shifted +0x10; **no cap change** in this window.
- **W5b**: the caller is restructured around the Normalize call — A: `bl #0x58810` at 0x58664; C: `bl #0x58840` at 0x58690 (call-site shift); A adds an `add w19, w19, #0x600` tweak in the caller region. Consistent with the cap logic moving into/around the callee (§2.3), but the caller-side tweak itself is not further attributed (marked: structure change observed, semantic binding not traced).

### 3.3 W6 — the Normalize function itself

The fix (§2). Included here for completeness of the edit map: W4 + W5a/W5b + W6 are the **only** windows with changed instruction content.

### 3.4 Noise windows (verified, not assumed)

- **W1a / W2 / W3 / W7 / W8 / W9**: branch/call immediates differ by ±0x10 **only** — pure relocation noise from the code shifts. Verified example (W8): A `bl #0x1D26E0` / `#0x1BB470` / `#0x1D0420` vs C `#0x1D26D0` / `#0x1BB460` / `#0x1D0410` — same targets, shifted encoding.
- **W10**: compiler memcpy/memset stub re-alignment — size-dispatch `cmp x2, #0x80; b.hi` + `ldp`/`stp` at A 0x1DB3C0. Library code re-emitted at a new alignment; no logic change.
- **Path-component state machine helper**: A 0x58E30 / C 0x58E20 — logically **identical**, +0x10 shift only (the +0x10 comes from the segment shifts in §3.5, not from an edit).

### 3.5 Shift trajectory (why same-VA diffing fails here)

C→A `.text` shift is **not uniform**: 0 through 0x572CC → −0x10 to 0x58404 → −0x30 through Normalize → +0x10 for the tail, re-aligning at 0x1DB3A8–0x1DBA1C (last anchor delta 0). Any VA-aligned comparison across a shift boundary produces phantom "edits". All citations in this report were made within constant-shift segments or via the shift-aware dumps.

### 3.6 The 54KB `.rodata` "replace" region is data, not content

The structural diff flagged a 54KB region (0x20480–0x2D8D0) as replaced. Characterized: it is a **data table of relative-pointer / unwind-info pairs that track the code shifts** — it moves because the code moved. No new string or constant content. (This is why the anchor-chain method, not raw byte diffing, is authoritative.)

## 4. 23.5.0 → 23.6.0 (A↔B): command interface unchanged, two internal changes

### 4.1 Per-command verdict: 135/135 UNCHANGED

Every one of the 135 fsp-srv IPC commands in the PHASE7 baseline (`agent-pz\repo-website\reports\ipc-fsp-srv-dispatch_v2\scripts\fsp_srv_cmdtable.json` — that file **is** the full per-command table) is present and behaviorally unchanged in 23.6.0. Command IDs run 0–134; no command added, removed, or re-wired. The two genuine changes below are **internal** — neither alters the command interface.

### 4.2 Genuine change 1 — NUL-guard hardening: 35 sites / 31 functions

31 functions in A gained guard sites in B (the full list of A-side VAs is in `xref16_out.txt`; the A/B op-dispatcher map is in `xref22_out.txt`: A 0x84F20+0x30 → B 0x84F50). The guards test the same boundary constants as the Normalize buffer — **w1 = 0x300 / 0x301** — i.e. they harden NUL-termination handling around the same 0x300/0x301 string-size boundary that the Normalize bug lived at (§2). 35 sites total; B's `.text` grew 0x1DE0A4 → 0x1E02A4 (+0x2200), consistent with the added code.

**Honest limits**: (a) the guard→command binding is **not yet traced** — which of the 31 functions serves which command IDs is the open residual item (§4.5); (b) the 0x300/0x301 correlation is *consistent with* continued hardening of the Normalize area, but no guard was proven to sit inside `Normalize` itself — B's Normalize region is byte-identical to A's (§4.4), so the guards live in *other* functions around the same constant boundary.

### 4.3 Genuine change 2 — service object size 0x40 → 0x48

The fsp-srv service object grew from 0x40 to 0x48 bytes (+8). Internal state layout change; no command-interface effect observed. (Evidence: A/B object-size diff from the earlier session, recorded in the handoff §3.4.)

### 4.4 Neutral items

- **Re-layout**: B's `.text` re-alignment/stub movement — compiler placement, no logic change.
- **Token items**: the "unexplained tokens" from handoff §3.5 are **result codes**, not IPC commands — 0x2EE602 and 0x7D202 are loaded as `mov`/`movk` immediate pairs into w0 for return values (§5.3). Concern resolved.
- **B's Normalize is byte-identical to A's**: region [0x58700, 0x58F00) = **0 byte-diffs** (xref38 check 1), and B carries the identical 4× `#0x600` signature at VAs 0x58690 / 0x588F4 / 0x58974 / 0x58DAC (xref38 check 4). The 23.5.0 fix carries into 23.6.0 **untouched** — Nintendo did not revisit it; they hardened *around* it instead.

### 4.5 Residual (open) — guard→command binding

The one piece of the A↔B analysis not closed: mapping each of the 31 guard functions (xref16 list) to the command IDs that reach it. Not needed for the bug/fix conclusions; needed only if we want to say "command N was hardened against X". Left open deliberately rather than guessed.

## 5. Result codes, residue answers, and the ns2jb connection

### 5.1 Result-code layout and the decoded codes

Layout (switchbrew "Error codes", rev 15767, fetched 2026-12-30): bits 0–8 = Module, bits 9–21 = Description. Module **2 = Fs** (filesystem). Codes appearing in/around Normalize:

| Code | Module / Desc | switchbrew name | Where it appears |
|---|---|---|---|
| 0x2EE402 | Fs / 6002 | ResultInvalidPath | family base |
| **0x2EE602** | Fs / 6003 | **ResultTooLongPath** | Normalize entry result — C @0x5886C, A @0x5883C; also A/B's clean reject for paths ≥ 0x600 |
| 0x2EE802 | Fs / 6004 | ResultInvalidCharacter | family |
| **0x2EEA02** | Fs / 6005 | **ResultInvalidPathFormat** | the `+0x400` flag-gate variant — C @0x58A58 (`add w0,#0x400`), A @0x58968 |
| **0x2EEC02** | Fs / 6006 | **ResultDirectoryUnobtainable** | the `+0x600` tweak — A @0x58DAC, C @0x58E04 (both sides) |
| 0x2EEE02 | Fs / 6007 | ResultNotNormalized | family |
| 0x7D202 | Fs / 1001 | ResultPartitionNotFound | other fsp-srv return (§5.3) |
| **0x1ABC02** | Fs / 3422 | (AllocationMemoryFailed family, no specific published name) | alloc-failure result shared by the W4 helper on both sides |

Published ranges: **0x2EE402–0x2F1A02** = ResultInvalidPath family; **0x190002–0x1B5602** = ResultAllocationMemoryFailed (0x1ABC02 sits inside it; desc 3422 — recomputed this session, an earlier note's "3294" was a mod-base slip; the module-2 decode is solid either way).

### 5.2 What the decode adds

Normalize's *default* error is literally **ResultTooLongPath** — it is a path-length validator, and A's fix makes it reject over-long paths **with that result intact** (clean error at the cap checks) instead of overflowing. The `+0x400` gate error is ResultInvalidPathFormat (the flag/flags-format family), and the `+0x600` tweak lands on ResultDirectoryUnobtainable. The error taxonomy around this function is coherent and matches the published fix story.

### 5.3 Handoff §3.5 resolved: tokens are result codes, not command IDs

0x2EE602 and 0x7D202 are loaded as immediate pairs (`mov w0, #0xE602` + `movk w0, #0x2E, lsl #16`) into w0 as **return values** — they are Fs result codes, not IPC command IDs (command IDs are 0–134, §4.1). The "unexplained token" worry is closed.

### 5.4 Residue answers (handoff §8.5 items 2–3)

- **Paths in (0x600, 0x800]**: A/B **reject** them (pre-count `cmp #0x600` @0x588F4 / re-check @0x58974 → ResultTooLongPath epilogue). C **accepts** them and overflows (no cap anywhere — cap census: C has only the 0x301 constants `mov w0,#0x301` @0x58918 / `mov w8,#0x301` @0x58A6C and the shared +0x600 tweak @0x58E04; **zero `cmp` cap checks**, xref38 check 2).
- **PathFlags_AllowBackslash / SaveDataFileSystem presence**: the flag names are **not strings** in any binary (0 hits — runtime bits), but `SaveDataFileSystem` is present in **all three** binaries via method-name strings (CreateSystemSaveData, MountSystemSaveData, DeleteSaveData, RawSaveData, RawSaveDataWithZeroFree, FindSaveDataWithFilter, SaveDataControlArea — 15 SaveData hits each; first at A/C 0x1DE7DD, B 0x1E09DD) **and** RTTI (`nn::fs::save::SaveDataFileSystemCore`, `SaveDataFileSystemCoreImpl`, `SaveDataFileImpl`, `SaveDataDirectoryImpl`). This corroborates at binary level the community's reachability vector: SaveDataFileSystem is the retail setter of the flag that gates the vulnerable path (§2.6).
- **NUL-guard ↔ Normalize correlation**: the 23.6.0 guards use w1 = 0x300/0x301 — the same boundary constants as the Normalize buffer. Consistent with continued hardening of the same area; **not** proven to bind to specific commands (§4.2/§4.5 — marked open).

### 5.5 ns2jb context and reachability (what it means for us)

- **The bug class**: ns2jb (Switch 2, Oct 2026) exploited this Normalize heap-overflow class. Same code, same constants, confirmed present in our 23.0.1 binary and — per the version line — present on the user's **23.0.0** console (do **not** update that console; the bug class is there).
- **Reachability on retail**: the vulnerable copy needs the flag bit set (§2.6 — bit 0 of w5, consistent-with AllowBackslash, named-constant binding UNKNOWN); the community vector is that only `SaveDataFileSystem` sets it on retail, and that class is present in all three binaries (§5.4). So on a retail 23.0.x console the overflow is reachable **through save-data path handling** — which is exactly the kind of app-reachable surface a jailbreak entry point needs.
- **What is still missing for an entry point** (next task, handoff §8.5): the TX10LED-side work — read `docs/PORTABILITY.md` and catalog Switch 1 @ 23.0.x entry candidates. The FS side of the story is now closed with evidence.

## 6. Unknowns, evidence index, publish gate

### 6.1 Unknowns register (things this report does NOT claim)

| # | Unknown | Status |
|---|---|---|
| U1 | Exact named flag behind the gated bit (w5 bit 0; also w6 bit 0 @0x58AAC/0x58AF4) | **UNKNOWN** — consistent with PathFlags_AllowBackslash; no string constant in any binary; bit not traced to a named constant |
| U2 | Guard→command binding for the 31 hardened functions (A↔B) | **OPEN** — deliberately left, not guessed (§4.5) |
| U3 | Semantic binding of the W5b caller-side `add w19, w19, #0x600` tweak | **Structure observed, semantics not traced** (§3.2) |
| U4 | 0x1ABC02's specific published description name | Sits in ResultAllocationMemoryFailed range, desc 3422; no specific name published (§5.1) |

### 6.2 Evidence index (file → what it proves)

| File | Proves |
|---|---|
| `xref36_out.txt` / `xref36.py` | Authoritative anchor-chain edit map; 275,591/275,600 anchored; shift profile (§1.2, §3.5) |
| `xref37_out.txt` / `xref37.py` | Shift-aware dumps of all 31 windows; full Normalize pair — A lines 921–1017, C lines 1328–1477 (§2, §3) |
| `xref38_out.txt` / `xref38.py` | Residue hunt: (1) A↔B Normalize region 0 byte-diffs; (2) cap census (A: two 0x600 caps + tweak; C: zero caps); (3) string scan (SaveData 15 hits ×3; flag names 0 hits); (4) B's 4× #0x600 signature = A's (§4.4, §5.4) |
| `struct_diff_CA.txt` | Structural chunk diff + shift profile; .rodata 54KB region characterization (§3.6) |
| `dis_C_58000.txt` / `dis_A_58000.txt` | Initial localized dumps of C/A .text 0x56F00–0x59400 (§2) |
| `run_extract_2301.py` | Proven 23.0.1 extraction chain (key_16, CTR first-16, INI1 walk) — template for other versions (§1.1) |
| `..\repo-website\reports\ipc-fsp-srv-dispatch_v2\scripts\fsp_srv_cmdtable.json` | The 135-command per-command baseline table (§4.1) |
| `xref16_out.txt` / `xref22_out.txt` | A-side list of the 31 guard functions; A/B op-dispatcher map (A 0x84F20+0x30 → B 0x84F50) (§4.2) |
| switchbrew "Error codes" rev 15767 (fetched 2026-12-30) | Result-code layout + the names/ranges in §5.1 |
| pepsipu.com/blog/2026-10-switch2-jailbreak-ns2jb + mhzsajan/ns2jb `docs/ANALYSIS.md` (fetched 2026-12-30, novelty check) | Community trigger detail: `GetEntryType` + `/..\` parent-directory component (§2.1); victim = `BlockCacheBufferedStorage` cache entry. Novelty verdict: public coverage is pseudocode/struct-level + patch news only — this report's instruction-level, edit-map, cap-census, result-code and B-persistence evidence is **not** in public coverage |

### 6.3 Publish gate (handoff §6.1 — do not skip)

This file is a **draft**. Before it goes to repo-website (`agent-pz\repo-website`, live: github.com/KriskoAdam/project-zero-website):

1. **Fresh novelty check** — **DONE 2026-12-30: verdict still novel** (PLAN.md Phase 1 item 1; re-verify only if publish slips well past the news cycle).
2. **Owner approval** — show the owner the draft first.
3. Then, and only then: commit proposal (git status first; check for game files/secrets; nothing leaves without her go-ahead).

**Safety reminders**: no ROMs/keys/.nds/KIP1 blobs in any repo or push; never print `prod.keys` contents; the KIP1 sha prefixes in §1.1 are hashes, not contents — safe.

---

## Addendum A — victim-object string check (T3a, 2026-12-30, session-4)

**Purpose.** ns2jb's published stage-1 (Switch 2) hijacks a `BlockCacheBufferedStorage` cache-entry pointer after the fs `Normalize` overflow (HANDOFF_SESSION4.md §3 background; pepsipu write-up + ns2jb docs/ANALYSIS.md, fetched 2026-12-30). T3a asks: does the **Switch 1** fs binary carry the same victim object shapes? Typeinfo/RTTI and method-name strings survive compilation, so a name hit is positive evidence; absence is negative evidence (not proof — see limits).

**Method.** `t3a_victim_strings.py` (this folder): raw ASCII substring search of the three decompressed payloads (C/A/B `FS_*_unc.mp`) and the three compressed `FS.kip1` containers for 5 targets (`BlockCacheBufferedStorage`, `BlockCache`, `BufferedStorage`, `CacheEntry`, `SaveDataFileSystem`) + 4 controls (`SaveData`, `GetEntryType`, `PathNormalizer`, `Normaliz`). Full output kept: `t3a_victim_strings_out.txt` (2026-12-30).

**Results (file offsets, decompressed payloads):**

| String | C 23.0.1 | A 23.5.0 | B 23.6.0 | KIP1 ×3 (compressed) |
|---|---|---|---|---|
| BlockCacheBufferedStorage | 0 | 0 | 0 | 0 |
| BlockCache | 0 | 0 | 0 | 0 |
| BufferedStorage | 0 | 0 | 0 | 0 |
| CacheEntry | 0 | 0 | 0 | 0 |
| SaveDataFileSystem | 2 @0x1e9832, 0x1e9858 | 2 @0x1e9832, 0x1e9858 | 2 @0x1eba32, 0x1eba58 | 0 |
| SaveData (control) | 15 @0x1de7dd… | 15 @0x1de7dd… | 15 @0x1e09dd… | 0 |
| GetEntryType (control) | 1 @0x1de907 | 1 @0x1de907 | 1 @0x1e0b07 | 0 |
| PathNormalizer / Normaliz (control) | 0 | 0 | 0 | 0 |

**Findings.**

- **A-1. Save-data filesystem confirmed in S1 fs, exact names.** The two "SaveDataFileSystem" hits are mangled Itanium-ABI nested names: `N2nn2fs4save22SaveDataFileSystemCoreE` = `nn::fs::save::SaveDataFileSystemCore` and `N2nn2fs4save26SaveDataFileSystemCoreImplE` = `nn::fs::save::SaveDataFileSystemCoreImpl` — compiler/typeinfo-emitted name strings, at identical offsets in C and A, shifted uniformly +0x2200 in B (consistent with B's sec0 growth 0x1de0a4→0x1e02a4, xref38 header dump). This refines §5.4's "SaveDataFileSystem present in all three (RTTI + strings)" to the exact class names, and corroborates xref38 §3 (SaveData 15 hits; first hits `CreateSystemSaveData`, `SaveDataControlArea`, `FindSaveDataWithFilter`).
- **A-2. `GetEntryType` name string present exactly once per binary** (A/C @0x1de907, B @0x1e0b07) — the ns2jb trigger's IPC method name exists in all three S1 fs builds. Caveat: a method-name string proves the named service method exists; it does **not** by itself prove the `/..\` backslash flag handling (that remains U1 / T3b).
- **A-3. The S2 stage-1 victim class is absent by name.** `BlockCacheBufferedStorage`, `BlockCache`, `BufferedStorage`, `CacheEntry`: **0 hits in all three S1 binaries** — while compiler-emitted name strings demonstrably do survive here (A-1). Negative evidence, not proof: S1 could carry an equivalent under a different name, or without typeinfo. Consequence for the chain research: the S2 follow-on (cache-entry pointer hijack → fs ARW → PID spoof) **cannot be assumed to transfer 1:1 to S1**; an S1 fs-ARW target must be re-derived from the S1 binary — this report's §2–§5 instruction map is the starting material.
- **A-4. KIP1 containers are BLZ-compressed** — raw substring search returns 0 for everything there, including controls known present in the decompressed payloads (expected). The meaningful check is the decompressed form; the KIP1 rows are recorded for completeness only.
- **A-5. What does NOT change.** The §2 bug/fix proof is instruction-level and name-independent — unaffected by A-3. §5.4 is refined by A-1. The entry-point report's UNKNOWN-9 (`agent-pz\entrypoint\ENTRYPOINT_RESEARCH.md` §7) is answered for the string-presence question: **victim class no; save-data fs implementation + GetEntryType method name yes** (that report's §6.4/UNKNOWN-9 updated accordingly, same date).

**Limits / honest UNKNOWNs.** (i) Absence ≠ non-existence — a renamed or typeinfo-less S1 counterpart is possible; only a structural/dataflow trace (T3b-style) could settle it. (ii) String presence ≠ live code path (A-2 caveat). (iii) Search is ASCII-substring only — no mangling-variant sweep beyond the targets listed. Script + full output kept in this folder for re-runs.