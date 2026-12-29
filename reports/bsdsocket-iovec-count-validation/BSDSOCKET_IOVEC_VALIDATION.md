# BSDSOCKET IOVEC COUNT AND BOUNDS (Firmware 23.6.0)

Task: resolve the reported difference in iovec-count validation between handlers 0x1d and 0x1e.
Verdict: **CHECK_GAP_CONFIRMED** (parser-layer check gap confirmed; effective count passed to the kernel helper is still bounded by a second shared layer; no memory-corruption, crash, or exploit claim is made).

## 0. Inputs and scope

| Required input | Status | Evidence / action |
|---|---|---|
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | ABSENT (UNKNOWN branch) | Not present in the workspace root or under the 23.6.0 bsdsocket firmware folder. No substitute was used. Any claim that depends on this report is **UNKNOWN**. |
| `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` | ABSENT (UNKNOWN branch) | Not present in the workspace root or under the 23.6.0 bsdsocket firmware folder. No substitute was used. **UNKNOWN**. |
| Pre-generated exact 23.6.0 bsdsocket disassembly | ABSENT as a standalone input | No such file was present. Disassembly was generated directly from the exact 23.6.0 `main` NSO with project scripts (`cert_callback_analysis/nso_ds2.mjs` + `arm64.mjs`). This is my own static analysis, not a supplied report. |

Because both named audit reports are absent, the exact wording of the "reported difference" is **UNKNOWN**. This report tests the described 0x400/iovec-count difference directly against the binary and labels the result as independently reproduced static analysis.

- No exploit payloads were generated.
- No live or malformed requests were sent.
- No console or runtime testing was done.
- No pre-existing files were changed except the decoder text bug fix in `cert_callback_analysis/arm64.mjs` (CMN display) and the addition of supporting evidence files under `cert_callback_analysis/`.

## 1. Artifacts, identity, and address convention

### 1.1 Artifacts analyzed

Firmware folder root (extracted firmware tree):
`C:/Users/ISS/Documents/firmware switch/switch/switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/`

| Artifact | Relative path | Size (bytes) | SHA-256 |
|---|---|---:|---|
| bsdsocket NSO (`main`) | `Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| NPDM | `Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main.npdm` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| CNMT metadata | `Meta/72d63179bd632710b69edc86b7fae4fc.cnmt.nca/section0/SystemProgram_0100000000000012.cnmt` | 120 | `51de5dc09ffb6574d095218a8d545222c4b45f0462be72a61572a2de9606b084` |
| Decompressed flat image (generated) | workspace `cert_callback_analysis/bsdsocket_23.6.0.image` | 1,679,256 | not separately recorded; built from the NSO above by `nso_tools.mjs` |
| Disassembly evidence log (generated) | workspace `cert_callback_analysis/bsdsocket_iovec_evidence.txt` | 810 lines | supporting log; cites the VAs in this report |

Build label / identifiers:
- Firmware tree label: `Firmware_23.6.0`
- Title: `0100000000000012_bsdsocket`
- Program NCA directory name: `13e72855720adedf9ebdcf88a22f1e9d.nca`
- NSO0 `build_id`: `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000`
- NSO0 flags: `0x3f`

### 1.2 NSO header and internal consistency (VERIFIED)

From `nso_tools.mjs` parsing of `main`:
- Text segment: file offset `0x10a`, dst offset `0`, decompressed size `0x121c04`, stored file size `0xb8cdc`; decompressed SHA-256 `a301f2e5caa72b9bc64364ee15589a19ba3720c4cf0b9b9bfdad567ad783af19` matches the NSO header section hash.
- Rodata segment: file offset `0xb8de6`, dst offset `0x122000`, decompressed size `0x50a54`, stored file size `0x24710`; decompressed SHA-256 `0c99007882139b4b2c1687405309b357be344627636e91b3a812c8ab607c2caf` matches the header section hash.
- Data segment: file offset `0xdd4f6`, dst offset `0x173000`, decompressed size `0x26f98`, stored file size `0x6fce`; decompressed SHA-256 `44efbda3265e343b22b5ee05ef432c856cadd51c158b78aa41bf7ab0ac953f50` matches the header section hash.

This proves only **internal build consistency**: the compressed payloads match the hashes inside the same NSO header. It does not prove Nintendo authenticity or physical-console origin.

### 1.3 Identity distinctions

- **Archive identity:** Extracted directory layout under `Firmware_23.6.0/titles/0100000000000012_bsdsocket`, with NCA directory `13e72855720adedf9ebdcf88a22f1e9d.nca`. VERIFIED as file path/folder presence and hashes above.
- **Internal build consistency:** VERIFIED for the three NSO segments against the NSO header section hashes.
- **Nintendo authenticity:** NOT TESTED. No NCA signature, certificate chain, or ticket check was done.
- **Physical-console attribution:** None. No console was used or identified. Only offline files were read.

### 1.4 Address convention

All addresses in this report are **module-relative virtual addresses (VAs) of the bsdsocket module**, measured as offsets from the module base in the decompressed NSO image produced by `nso_tools.mjs`:

- Text VA equals the offset inside the decompressed text segment (`dst_off = 0`), which is also the flat-image offset for `.text`.
- Raw NSO file offsets are different: the text segment starts at raw file offset `0x10a`. Do not interpret the VAs in this report as raw file offsets.
- Example: `0x68860` is VA `0x68860` (flat image offset `0x68860`), not raw NSO file offset `0x68860`.

No other address convention is mixed into this report.


## Correction (review, 2026-12-29)

BSDSOCKET_MESSAGE_COUNT_AUDIT.md — AVAILABLE in the project GitHub repository at reports/bsdsocket-message-count-validation/BSDSOCKET_MESSAGE_COUNT_AUDIT.md. It was not present in the local task workspace, but it is available in the repository and must not be described as absent from the project. Self-review item 1 is corrected to distinguish local-workspace absence from GitHub availability. Verdict CHECK_GAP_CONFIRMED remains qualified as parser-layer only.

### 1.5 Verification labels

- **VERIFIED:** Directly read from the cited bytes/instructions of the hashed `main` NSO, or from the recorded hash/path.
- **INFERRED:** Follows from control flow/data flow but is not directly asserted by a single instruction or test.
- **NOT TESTED:** No runtime, console, or emulator test was done.
- **UNKNOWN:** Input absent or analysis not completed; no conclusion.

## 2. Handler identification and dispatch chain

### 2.1 Table and chain

At `0x6dc00`–`0x6dc78` the constructor builds an object containing two tables:
- `0x6dc54 adrp x8, 0x173000`
- `0x6dc58 add x8, x8, #0x340` → `0x173340`
- `0x6dc5c add x9, x8, #0x10` → `0x173350`
- `0x6dc60 add x8, x8, #0x1b8` → `0x1734f8`
- `0x6dc64 stp x9, x8, [x21]`

The first table starts at VA `0x173350`. Entries are 64-bit module pointers (RELRO/DT_RELR-relocated).

Observed chain for the two command IDs (VERIFIED instruction path, command-ID label INFERRED from the table order and known BSD service numbering implied by the user's 0x1d/0x1e naming):

| Command | Table entry | Thunk | Parser | Wrapper | Impl | Kernel call |
|---|---|---|---|---|---|---|
| 0x1d (29) | `0x173458` → `0x6df20` | `0x6df20: add x0,x0,#8; b 0x6b7f0` | `0x6b7f0` | `0x65700`; logs string at `0x1299a7` = `"RecvMMsg"` (`0x65758 add x1,x1,#0x9a7` from page `0x129000`) | `0x517a0` (`bl` at `0x6579c`) | `0x51400` (`bl` at `0x519ec`) |
| 0x1e (30) | `0x173460` → `0x6df30` | `0x6df30: add x0,x0,#8; b 0x6be70` | `0x6be70` | `0x65520`; logs string at `0x128394` = `"SendMMsg"` (`0x65570 add x1,x1,#0x394` from page `0x128000`) | `0x51290` (`bl` at `0x655b0`) | `0x51110` (`bl` at `0x51358`) |

Table-index calibration (VERIFIED instruction/string evidence):
- Index 13 (`0x1733b8`) → thunk `0x6dde0` → parser `0x6b760` → wrapper `0x65610`, which logs `"RecvFrom"` at `0x1291db`. `0x1d`/0x1e naming and standard BSD service numbering put RecvFrom at command 9. Index 13 − 4 = 9.
- Index 15 (`0x1733c8`) → thunk `0x6de00` → parser `0x6bdf0` → wrapper `0x65420`, which logs `"SendTo"` at `0x129cac`. SendTo is command 11. Index 15 − 4 = 11.
- Index 33 (`0x173458`, command 29 = 0x1d) and index 34 (`0x173460`, command 30 = 0x1e) then resolve to RecvMMsg and SendMMsg respectively.

**INFERRED:** The `index = command_id + 4` relation is calibrated by the two string-confirmed entries above and is consistent with the 0x1d/0x1e labels. **VERIFIED:** the table entries themselves point to the thunks, parsers, wrappers, and impls listed, and the wrapper strings are `"RecvMMsg"` and `"SendMMsg"`.

## 3. Task 1 — Every source and transformation of the iovec count

The count is the message's `msg_iovlen` field in the internal `mmsghdr` structure (stride `0x38`, `msghdr` size `0x30`; count field at mmsghdr offset `0x18`).

### 3.1 Handler 0x1d (`RecvMMsg`, parser `0x6b7f0`)

There are two serialization branches selected by `(buffer_flags & 7) == 4`:
- `0x6b884 ldur w8,[x29,#-44]`
- `0x6b890 and w8,w8,#7`
- `0x6b894 cmp w8,#4`
- `0x6b898 b.ne 0x6b9cc`

Branch A (`== 4`), VERIFIED:
1. Count loaded as 32-bit: `0x6b8ec ldr w19,[x8,#0x0]`.
2. Stored to the mmsghdr count field: `0x6b8f4 str w19,[x25,#0x18]`.
3. Explicit limit check: `0x6b8f0 cmp w19,#0x400`; `0x6b8f8 b.gt 0x6bb04`.
4. Allocation-size transform: `0x6b8fc ubfm x8,x19,#60,#59` = `lsl x8,x19,#4` in 64-bit (count × 16). Because `ldr w19` zero-extends into `x19`, this is a 64-bit multiply of a zero-extended 32-bit count.
5. Zero/negative handling and alloc: `0x6b900 cmp w19,#0`; `0x6b904 csel x0,x8,xzr,cond(ge)`; `0x6b908 bl 0x120d00`; pointer stored at `[x25,#0x10]` at `0x6b910`.
6. Loop: skip if signed `w19 < 1` (`0x6b90c cmp w19,#1`; `0x6b914 b.lt 0x6b964`). Counter `x9`; per-iteration count reload `0x6b954 ldr w10,[x25,#0x18]`; offset advances by 16 (`0x6b958 add x8,x8,#0x10`); termination `0x6b95c cmp x9,x10`; `0x6b960 b.lt 0x6b920`.

Branch B (`!= 4`), VERIFIED:
1. Count loaded: `0x6ba1c ldr w19,[x8,#0x0]`.
2. Stored: `0x6ba24 str w19,[x25,#0x18]`.
3. Explicit limit check: `0x6ba20 cmp w19,#0x400`; `0x6ba28 b.gt 0x6bb04`.
4. Allocation-size transform: `0x6ba2c ubfm x8,x19,#60,#59` (64-bit `lsl #4`).
5. Alloc: `0x6ba30 cmp w19,#0`; `0x6ba34 csel x0,x8,xzr,cond(ge)`; `0x6ba38 bl 0x120d00`; pointer stored at `0x6ba40`.
6. Loop: `0x6ba3c cmp w19,#1`; `0x6ba44 b.lt 0x6ba94`; count reload `0x6ba84 ldr w10,[x25,#0x18]`; 16-byte stride `0x6ba88 add x8,x8,#0x10`; termination `0x6ba8c cmp x9,x10`; `0x6ba90 b.lt 0x6ba50`.

### 3.2 Handler 0x1e (`SendMMsg`, parser `0x6be70`)

Two branches, selected by `(buffer_flags & 7) == 4`:
- `0x6befc ldur w8,[x29,#-20]`
- `0x6bf08 and w8,w8,#7`
- `0x6bf0c cmp w8,#4`
- `0x6bf10 b.ne 0x6c03c`

Branch A (`== 4`), VERIFIED:
1. Count loaded as 32-bit: `0x6bf60 ldr w26,[x8,#0x0]`.
2. Stored to mmsghdr offset `0x18`: `0x6bf6c str w26,[x24,#0x18]`.
3. **No `cmp w26,#0x400` guard.** The next instruction after the load is the size computation:
   - `0x6bf64 ubfm x8,x26,#60,#59` (64-bit `lsl #4`)
   - `0x6bf68 cmp w26,#0`
   - `0x6bf70 csel x0,x8,xzr,cond(ge)`
   - `0x6bf74 bl 0x120d00`
   - `0x6bf7c str x0,[x24,#0x10]`
4. Loop: `0x6bf78 cmp w26,#1`; `0x6bf80 b.lt 0x6bfd4`; counter `x9`; count reload `0x6bfc4 ldr w10,[x24,#0x18]`; 16-byte stride `0x6bfc8 add x8,x8,#0x10`; termination `0x6bfcc cmp x9,x10`; `0x6bfd0 b.lt 0x6bf90`.

Branch B (`!= 4`), VERIFIED:
1. Count loaded: `0x6c088 ldr w26,[x8,#0x0]`.
2. Stored: `0x6c094 str w26,[x24,#0x18]`.
3. **No `cmp w26,#0x400` guard.**
   - `0x6c08c ubfm x8,x26,#60,#59` (64-bit `lsl #4`)
   - `0x6c090 cmp w26,#0`
   - `0x6c098 csel x0,x8,xzr,cond(ge)`
   - `0x6c09c bl 0x120d00`
   - `0x6c0a4 str x0,[x24,#0x10]`
4. Loop: `0x6c0a0 cmp w26,#1`; `0x6c0a8 b.lt 0x6c0f8`; count reload `0x6c0e8 ldr w10,[x24,#0x18]`; stride `0x6c0ec add x8,x8,#0x10`; termination `0x6c0f0 cmp x9,x10`; `0x6c0f4 b.lt 0x6c0b4`.

### 3.3 Downstream transformation into the mmsghdr copy

Both wrappers copy 0x30 bytes per message with `0x686f0` (copy wrapper) and both impls pass the count to the shared helper:
- `SendMMsg` impl `0x51290`: `0x51320 bl 0x686f0` (len `w2=0x30`), `0x51334 ldr w1,[sp,#0x18]`, `0x51338 bl 0x68860`; return pointer stored back into the local mmsghdr at `0x51350 str x8,[sp,#0x10]`; count field at `[sp,#0x18]` is not changed.
- `RecvMMsg` impl `0x517a0`: `0x519a4 bl 0x686f0` (len `w2=0x30`), `0x519b8 ldr w1,[sp,#0x50]`, `0x519bc bl 0x68860`; pointer stored at `0x519e8 str x8,[sp,#0x48]`; count is separately written from the request at `0x519e0 str w8,[sp,#0x64]` from `[x21,#0x18]`.

Shared helper `0x68860` (VERIFIED):
- `0x68860 cmp w1,#0x400`
- `0x68864 str x31,[x2,#0x0]` (clear output pointer)
- `0x68868 b.hi 0x688bc` (error return for count > 0x400 unsigned)
- `0x6887c ubfm w21,w1,#28,#27` = 32-bit `lsl w21,w1,#4` (count × 16, valid because `w1 <= 0x400`)
- `0x68898 bl 0x63380` (allocation, args `x0=w21`, `x1=0x184618`, `w2=2`)
- `0x688a4 str x0,[x20,#0x0]` (store allocated pointer)
- `0x688a8 bl 0x11c9f0` (copy `w21` = count × 16 bytes from source in `x1` to destination in `x0`)
- error return path `0x688bc`: `orr w0,wzr,w3` returns the error value supplied by caller (`0x5a` in both impls).

### 3.4 Count transformation summary

| Stage | Handler 0x1d (RecvMMsg) | Handler 0x1e (SendMMsg) | Status |
|---|---|---|---|
| Source | 32-bit `ldr w19` at `0x6b8ec` / `0x6ba1c` | 32-bit `ldr w26` at `0x6bf60` / `0x6c088` | VERIFIED |
| Stored | 32-bit `str w..,[...,#0x18]` at `0x6b8f4` / `0x6ba24` | `0x6bf6c` / `0x6c094` | VERIFIED |
| Parser array size | `lsl x,#4` 64-bit at `0x6b8fc` / `0x6ba2c` | `lsl x,#4` 64-bit at `0x6bf64` / `0x6c08c` | VERIFIED |
| Copy helper count | 32-bit `w1` loaded at `0x519b8`; passed to `0x68860` | 32-bit `w1` loaded at `0x51334`; passed to `0x68860` | VERIFIED |
| Helper size | 32-bit `lsl w1,#4` at `0x6887c`, `w1 <= 0x400` | same shared helper | VERIFIED |
| Kernel call count | unchanged count field in mmsghdr passed to `0x51400` (`bl` at `0x519ec`) | unchanged count field passed to `0x51110` (`bl` at `0x51358`) | VERIFIED instruction flow; kernel internal use NOT TESTED |

## 4. Task 2 — Element size, multiplication width, allocation size, loop termination

| Property | Handler 0x1d parser `0x6b7f0` | Handler 0x1e parser `0x6be70` | Status |
|---|---|---|---|
| iovec element size | 16 bytes: pointer at entry+0, length at entry+8; offset increment `add x8,x8,#0x10` at `0x6b958` / branch B | 16 bytes: same stores and `add x8,x8,#0x10` at `0x6bfc8` / `0x6c0ec` | VERIFIED |
| Multiplication width in parser | 64-bit `ubfm x8,x19,#60,#59` = `lsl x8,x19,#4` at `0x6b8fc` / `0x6ba2c`; source `w19` zero-extended by `ldr w` | 64-bit `ubfm x8,x26,#60,#59` at `0x6bf64` / `0x6c08c` | VERIFIED |
| Parser allocation size | `count*16` for signed non-negative counts; for signed-negative 32-bit counts `csel cond(ge)` selects `x0=0`, and `0x120d00` treats size ≤1 as 1 byte (`0x120d0c cmp x0,#1`; `0x120d10 csinc x19,x0,xzr,cond(hi)`) | same allocation logic; no 0x400 guard before it | VERIFIED |
| Overflow in parser size | count is 32-bit zero-extended, so max size `0xffffffff * 16 = 0xffffffff0` fits in 64 bits | same | VERIFIED |
| Helper size | after `cmp w1,#0x400; b.hi` at `0x68860`/`0x68868`, `w21 = w1 << 4` (32-bit), max `0x4000`; no overflow | same shared helper | VERIFIED |
| Loop init | signed `cmp w19,#1; b.lt` skips loop when signed `w19 < 1` (`0x6b90c`/`0x6b914`, `0x6ba3c`/`0x6ba44`) | signed `cmp w26,#1; b.lt` (`0x6bf78`/`0x6bf80`, `0x6c0a0`/`0x6c0a8`) | VERIFIED |
| Loop termination | counter `x9` starts 0; each iteration reloads count from `[x25,#0x18]` (`0x6b954` / `0x6ba84`), increments, compares `cmp x9,x10; b.lt` (`0x6b95c`/`0x6b960`, `0x6ba8c`/`0x6ba90`) | reloads from `[x24,#0x18]` (`0x6bfc4` / `0x6c0e8`), `cmp x9,x10; b.lt` (`0x6bfcc`/`0x6bfd0`, `0x6c0f0`/`0x6c0f4`) | VERIFIED |
| Error exit from loop | any bounds failure branches to `0x6bb04` (errno `0x16`) | any bounds failure branches to `0x6c168` (errno `0x16`) | VERIFIED |
| Trailing cursor check | `0x6baf8 sub x8,x8,x21`; `0x6bafc cmp x8,x28`; `0x6bb00 b.ls 0x6bb78`; else error `0x6bb04` | `0x6c15c sub x8,x8,x21`; `0x6c160 cmp x8,x28`; `0x6c164 b.ls 0x6c1dc`; else error `0x6c168` | VERIFIED |

The loop in the shared helper has no explicit loop: `0x11c9f0` performs the fixed `count*16` byte copy after allocation (`0x688a8`). The helper's copy length equals the allocation size, so this layer has no size mismatch.

## 5. Task 3 — Explicit limits compared (including the 0x400 guard)

| Limit / check | Handler 0x1d RecvMMsg | Handler 0x1e SendMMsg | Notes |
|---|---|---|---|
| Parser explicit iovec-count limit | `cmp w19,#0x400; b.gt 0x6bb04` at `0x6b8f0`/`0x6b8f8` and `0x6ba20`/`0x6ba28` | **Absent** in both branches | Confirmed by instruction scan: `0x6be70`–`0x6c168` contains no compare of the count field against `0x400`. |
| `b.gt` condition class | Signed greater-than (`GT`: Z=0 and N=V) | n/a | Counts `0x401`–`0x7fffffff` rejected by 0x1d parser. Counts `0x80000000`–`0xffffffff` are negative in signed interpretation, so they bypass this parser check. In that case `csel cond(ge)` selects allocation size 0 (becomes 1 byte) and `b.lt` skips the loop; the stored count is then rejected at helper `0x68860` by unsigned `b.hi`. |
| Shared helper `0x68860` limit | `cmp w1,#0x400; b.hi 0x688bc` at `0x68860`/`0x68868` (unsigned HI), called from `0x519bc` with `w3=0x5a` | Same shared helper, called from `0x51338` with `w3=0x5a` | Unsigned HI rejects every count > `0x400`, including `0x80000000` and above. Count `0x400` exactly is accepted. On rejection helper clears output pointer and returns `0x5a` (`EMSGSIZE`). |
| Outer message-count (vlen) check in impl | `0x51814 cbz x8,0x51828` (null check); `0x5181c sub x8,x8,#0x21`; `0x51820 cmn x8,#0x21`; `0x51824 b.hi 0x51838`; error path `0x51828` sets `w24=0x16` | `0x512b4 cbz x8,0x512dc`; `0x512c0 sub x8,x8,#0x21`; `0x512c4 cmn x8,#0x20`; `0x512c8 b.cs 0x512ec`; error path `0x512cc` sets `w0=0x5a` | Valid range for both is 1..0x20 (32) in 64-bit arithmetic (`ldr x8,[x1,#0x10]` / `ldr x8,[x21,#0x10]`). Error codes differ: 0x16 vs 0x5a. |
| Count == 0 | Parser allows (`cmp w19,#0` → size 0; loop skipped); helper `cmp w1,#0x400` passes (0 ≤ 0x400) | Parser allows; helper passes | Not rejected by either count check; not runtime tested. Helper allocates 0-byte size request and copies 0 bytes. Kernel behavior for iovlen 0 is NOT TESTED. |

Source of the reported difference: **VERIFIED** at the parser layer. The 0x1d parser (`0x6b7f0`) has the 0x400 guard in both branches; the 0x1e parser (`0x6be70`) does not. The 0x1e parser loads the count and immediately computes the allocation size and allocates with it.

Additional nuance:
- In the `!= 4` branches, the parser's per-entry length is loaded with a 64-bit load and added to the cursor: `0x6ba64 ldr x13,[x26]` → `0x6ba68 add x26,x10,x13` (RecvMMsg) and `0x6c0c8 ldr x13,[x23]` → `0x6c0cc add x23,x10,x13` (SendMMsg), followed by unsigned `sub/cmp b.hi` against the input length. I did **not** prove whether a wrapping 64-bit length can pass that cursor check or how downstream code handles such an entry. This is a separate iovec-length question, not the iovec-count question; marked **UNKNOWN**, no vulnerability claim.

## 6. Task 4 — Error paths and partially initialized arrays

### 6.1 Array initialization (VERIFIED)

- RecvMMsg parser `0x6b7f0`: after `bl 0x120d00` at `0x6b854`, it sets `w1=0`, `x2=x27`, and calls `0x11cb70` at `0x6b864` (zero-fill), then records the array pointer (`0x6b860` word form; stack slot). The array is zeroed before any entry is written.
- SendMMsg parser `0x6be70`: after `bl 0x120d00` at `0x6becc`, it sets `w1=0`, `x2=x27`, and calls `0x11cb70` at `0x6bedc` (zero-fill) before entry parsing. The array is zeroed before any entry is written.

### 6.2 Parse error path (VERIFIED control flow)

RecvMMsg:
- Every parse failure branches to `0x6bb04`. At `0x6bb04`–`0x6bb18` it loads output error pointers and writes `-1` (`movn w8,#0`) and errno `0x16` (`movz w8,#0x16`), i.e. `EINVAL`.
- Cleanup loop starts at `0x6bb1c`: if outer count `w20 >= 1`, it iterates over the initialized zero-based array and for each nonzero pointer calls `0x120d50` (release helper; it tail-branches to `0x9b0e0`). Because the array was zeroed, entries not yet parsed have NULL pointers and are skipped (`cbz x0` check pattern in the loop).
- The wrapper `0x65700` is called only after the whole parser succeeds.

SendMMsg:
- Every parse failure branches to `0x6c168`. At `0x6c168`–`0x6c17c` it writes `-1` and errno `0x16` (`EINVAL`).
- Cleanup loop at `0x6c180`–`0x6c1b0`: if outer count `w20 >= 1`, it iterates over the message-array slots (`add x21,x19,#0x10`, stride `0x38`), loads `[x21,#0]`, and for nonzero pointers calls `0x120d50`; then releases the array itself at `0x6c1b0` (`mov x0,x19`; release helper).
- The wrapper `0x65520` is called only after the whole parser succeeds, at `0x6c1ec`.

### 6.3 Wrapper / impl error paths and partial results

- SendMMsg impl `0x51290`:
  - Invalid outer count / null pointer returns early: errno `0x5a` at `0x512d0` or `0x16` at `0x512e0`.
  - Helper `0x68860` failure at `0x51338` branches via `0x5133c cbnz w0,0x51398` before `0x51110`.
  - When a message fails at `0x51358` (`w22` nonzero), `0x513ac`–`0x513b8` zeroes the current entry's `msg_len` field (`str w31,[x8,#0x30]`) and either returns the partial successful count (`w23` nonzero) or the error (`w23 == 0`). The loop stops on the error; it does not continue into later uninitialized entries.
  - Helper's copied iovec allocation is freed after each message (`bl 0x63520` at `0x51368` region).
- RecvMMsg impl `0x517a0`:
  - Null pointer/outer count failures return `0x16` at `0x51828`/`0x5182c`.
  - Helper failure at `0x519bc` branches to `0x51a60`, before `0x51400` (`0x519ec`).
  - After a failed message or copy-back check, `0x51a8c` zeroes current entry's `msg_len` (`str w31,[x8,#0x30]`), then returns error or partial count; loop stops at the first error (`0x51ab0`/`0x51ab4` region).
  - Helper-copied allocation is freed at `0x51a34` (`bl 0x63520`) on the success path, and at `0x51a78` on the error path (both load the stack pointer allocated by `0x68860`, load the allocator type pointer, and call `0x63520`).

### 6.4 Allocation failure path (VERIFIED control flow; role partially INFERRED)

`0x120d00` (used by both parsers):
- `0x120d0c cmp x0,#1`; `0x120d10 csinc x19,x0,xzr,cond(hi)` (minimum size 1).
- `0x120d18 bl 0x9b090`.
- If non-null (`0x120d1c cbnz x0,0x120d38`), returns it at `0x120d40 ret`.
- If null: `0x120d20 bl 0x120d60`; if that returns null, branch to `0x120d44` which calls `0x11fa80` with string `0x12aa1b` and then tail-branches to `0x9b0e0` (no `ret` in that path); if non-null, calls the returned function at `0x120d28 blr x0`, retries `0x9b090` at `0x120d30`, and loops. There is no normal return with NULL.
- **INFERRED:** the `0x120d44` path is a non-returning abort/panic path based on its call shape (error string, no return value, tail branch). Its exact error text/behavior was not tested.

### 6.5 Partially initialized arrays — conclusion

**VERIFIED** from control flow and zero-fill stores: neither parser calls the wrapper/impl unless the full parse succeeds; both parse arrays are zero-filled before filling; error cleanup frees only nonzero pointers and stops at the first parse error; impl loops stop at the first message error and zero the current message's `msg_len`. I found no code path in these two handlers where a partially initialized array is consumed as fully initialized data. This is a static control-flow conclusion and is **NOT TESTED** at runtime.

## 7. Task 5 — Input-vector bounds vs reply/output-buffer bounds

### 7.1 Input-vector bounds

For both parsers, the iovec entries written into the allocated array point into the IPC input buffer:
- RecvMMsg parser `0x6b7f0`:
  - Input base `x21 = csel(xzr, x23, x28 == 0)` from buffer descriptor `ldp x23,x28,[x4]` at `0x6b81c`; input end `x27 = x21 + x28` at `0x6b870`; length is `x28`.
  - Before reading a count or length word: cursor checks against `x27` (`0x6b8a8`/`0x6b8ac`, `0x6b8e0`/`0x6b8e8`, `0x6ba10`/`0x6ba18`, etc.).
  - Before storing/advancing per-entry data: cursor difference from `x21` compared to input length `x28` with unsigned `b.hi` (`0x6b924` region and `0x6b944`/`0x6b948`; branch B `0x6ba54`/`0x6ba58` etc.).
  - Each entry stores base pointer `x10` (inside the checked input cursor) and length at entry+8 (`0x6b93c str x12,[x13,#8]`; `0x6b94c str x10,[x11,x8]`; branch B `0x6ba6c`/`0x6ba78`).
- SendMMsg parser `0x6be70`: identical structure with input base/end/length in `x21/x27/x28` (`0x6bea0 ldp x23,x28,[x4]`; `0x6bee8 add x27,x21,x28`), per-entry cursor checks at `0x6bf90`–`0x6bfb8` and `0x6c0b4`–`0x6c0dc`, and per-entry stores of base/length.
- The parser arrays are allocated with `count*16` bytes matching the loop offset stride and count; each writes at a 16-byte slot below `count*16`.

Thus, for counts handled by the parser loops, the iovec-array writes are bounded by the allocation size, and each input payload cursor is bounded by the declared input buffer length. For counts `0x401..0x7fffffff`, the SendMMsg parser still allocates `count*16` and runs up to `count` iterations if the input buffer contains that much data; each iteration remains bounded by allocation and input length checks, but the allocation attempt occurs before the helper's 0x400 rejection.

### 7.2 Reply/output-buffer bounds — NOT fully analyzed

- Wrappers `0x65520` and `0x65700` resolve a client context with `bl 0x5f4d0` (at `0x65558` and `0x65740`), then compute pointers into that context at offsets `0x1b50` and `0x1b88` (`0x65584`–`0x65594`, `0x6576c`–`0x6577c`) and store them in the internal request object (`stp x9,x8,[x19,#0x10]`).
- The impls write per-message `msg_len` at `[entry+0x30]` and copy the 0x30-byte `msghdr` back via `0x686f0`.
- I did **not** trace the bounds of the output/reply descriptor buffers themselves, or any IPC-framework validation of those regions. Those reply/output-buffer bounds are **UNKNOWN** in this report and are separate from the iovec-count checks.

### 7.3 Input buffer vs array allocation distinction

- The parser's per-iovec cursor bounds use the IPC input buffer length `x28` and end `x27`. This is the source-data bound for the serialized request.
- The iovec-array allocation bound is separately computed from the iovec count (`count*16`), with the parser-level 0x400 guard only on handler 0x1d. In handler 0x1e, a large but signed-positive count (e.g. 0x401..0x7fffffff) drives allocation size before any 0x400 check. The writes remain bounded by the allocation, but the allocation size itself is not capped at the parser layer.
- **INFERRED / NOT TESTED:** the missing parser cap in handler 0x1e means an authenticated/in-range client request could cause a very large bounded allocation attempt and the allocator's retry/abort path for counts in `0x401..0x7fffffff`, even though the request will later fail at `0x68860`. This was not tested and is not claimed as a proven crash or vulnerability.

## 8. Task 6 — Independently proven layer constraining the effective count

A second shared layer exists and is independently proven from the instructions:

1. Both message handlers' impls call `0x68860` with the parsed `msg_iovlen`:
   - SendMMsg `0x51338 bl 0x68860` with `w1 = [sp,#0x18]` (loaded at `0x51334`), `w3 = 0x5a` set at `0x51330`.
   - RecvMMsg `0x519bc bl 0x68860` with `w1 = [sp,#0x50]` (loaded at `0x519b8`), `w3 = 0x5a` set at `0x519b4`.
2. `0x68860` performs an unsigned check before any copy or kernel call: `0x68860 cmp w1,#0x400`; `0x68868 b.hi 0x688bc`; on rejection it clears the output pointer and returns the caller-supplied error `0x5a`.
3. Only after `0x68860` returns 0 do the impls call the kernel-facing functions:
   - SendMMsg: `0x5133c cbnz w0,0x51398` (error exit) before `0x51358 bl 0x51110`.
   - RecvMMsg: `0x519c0 cbnz w0,0x51a60` (error exit) before `0x519ec bl 0x51400`.
4. The count field in the mmsghdr passed to both kernel-facing functions is unchanged by `0x68860`; the helper only replaces the `msg_iov` pointer with its own `count*16`-byte copy.

**Conclusion (VERIFIED):** for both handlers 0x1d and 0x1e, the effective iovec count that reaches the shared helper's copy and the kernel-facing call path is bounded to `<= 0x400` by `0x68860`, independently of the parser-level guard. The parser-level check difference is still real: handler 0x1e uses the unbounded (by 0x400) count earlier for allocation size and loop limit, while handler 0x1d rejects counts above 0x400 (signed) at the parser before allocation.

## 9. Counter-evidence, missing prerequisites, and non-claims

- **Report inputs missing:** Both named audit reports are absent. Any claim about what they specifically stated is **UNKNOWN**. Only the binary-derived behavior above is proven.
- **Signedness caveat:** Handler 0x1d's parser guard uses signed `b.gt`, so it does not reject counts with bit 31 set by itself. For those values the parser's signed `csel`/`b.lt` yields a 1-byte allocation and skips the write loop, and `0x68860` later rejects the count with unsigned `b.hi`. This is a nuance, not an overflow path in the analyzed code.
- **Error-code difference:** Handler 0x1d returns errno `0x16` for an invalid outer vlen (`0x5182c`); handler 0x1e returns errno `0x5a` (`0x512d0`). Both restrict outer vlen to 1..0x20. This is a difference in error reporting, not in bound value.
- **Allocation failure not runtime-tested:** `0x120d00` has no normal NULL-return path; its `0x120d44` call/tail-branch behavior was inferred as abort/panic. Whether a very large allocation in handler 0x1e leads to a hang, abort, or other outcome is **NOT TESTED**.
- **Output/reply bounds:** Not analyzed. Marked **UNKNOWN**.
- **Kernel internals:** `0x51110`, `0x51400`, and deeper syscall/kernel handling were not fully verified for per-iovec length or output-buffer behavior. Only the count checks and call gating described above are claimed.
- **No vulnerability claim:** No crash, memory corruption, exploit primitive, privilege escalation, or jailbreak is claimed. The confirmed check gap is a parser-layer validation asymmetry; its practical memory-safety impact is not established, and downstream `0x68860` constrains the effective count for copy/kernel consumption.
- **No runtime testing:** No console, emulator, or live socket tests were performed.

## 10. Verdict

**CHECK_GAP_CONFIRMED**

Meaning and limits:
- The reported 0x400 guard difference is confirmed in the exact 23.6.0 bsdsocket NSO: handler 0x1d (RecvMMsg) parser `0x6b7f0` checks `cmp w19,#0x400; b.gt` at `0x6b8f0` and `0x6ba20`, while handler 0x1e (SendMMsg) parser `0x6be70` has no 0x400 check before computing allocation size and looping (`0x6bf60`–`0x6bf80`, `0x6c088`–`0x6c0a8`).
- The gap is at the parser layer before the shared helper. It is not a failure of the effective `<= 0x400` bound at the shared helper `0x68860`, which constrains the count used for the iovec-array copy and the kernel-facing call path for both handlers.
- No memory-safety defect, crash, or exploit is proven. The unbounded parser allocation attempt for handler 0x1e counts in `0x401..0x7fffffff` is an **INFERRED** resource-consumption concern only, not tested.

## 11. Plain-language summary

Handler 0x1d (RecvMMsg) reads an iovec count from the request and rejects counts over 0x400 before it allocates the iovec array. Handler 0x1e (SendMMsg) reads the same kind of count but has no 0x400 check there; it allocates and fills the array using the raw count first. That difference is real in the 23.6.0 bsdsocket binary.

However, both handlers later call the same helper (`0x68860`) with the same count. That helper rejects any count over 0x400 (unsigned) before it copies the iovec array or calls the kernel-facing function. So the count that reaches that later copy and call is still capped at 0x400 for both handlers.

One extra detail: the parser 0x1e can try to allocate a huge array (up to the count×16 size) before the later helper rejects the count. I did not test what this does at runtime; it is a possible resource issue, not a proven memory error. I found no path where a half-filled message array is used as if it were complete. I did not analyze reply/output-buffer bounds, and I did not run anything on a console.

## 12. Self-review

Checklist against the original prompt:

| # | Requirement | Result | Evidence |
|---|---|---|---|
| 1 | Work only from exact named reports/artifacts; absent input branch marked UNKNOWN, no substitution | DONE | Section 0/9: both named audit reports absent; marked UNKNOWN; analyzed only exact 23.6.0 `main` NSO. |
| 2 | Record filename, firmware/build label, byte size, SHA-256; separate archive identity, internal consistency, Nintendo authenticity, physical-console attribution | DONE | Sections 1.1–1.3 with paths, sizes, hashes, build ID, and four separate identity statements. |
| 3 | State address convention for every address; no mixing | DONE | Section 1.4: all addresses are module-relative VAs in decompressed NSO image; raw file offset difference noted. |
| 4 | Every material claim cites report section, path, hash, disassembly instruction, test, or log; separate VERIFIED/INFERRED/NOT TESTED/UNKNOWN; counter-evidence and missing prerequisites | DONE | Sections 2–9 cite exact VAs/opcodes and hash; labels used throughout; Section 9 lists counter-evidence, missing reports, untested runtime, unknown output bounds. |
| 5 | No vulnerability claim from pattern; no crash/exploit/privesc/jailbreak claim without whole chain | DONE | Section 9–10 explicitly no memory-safety/crash/exploit claim; resource concern marked INFERRED/NOT TESTED. |
| 6 | No exploit payloads, malformed live requests, or destructive console tests | DONE | Section 0; offline static analysis only. |
| 7 | Deliver required `BSDSOCKET_IOVEC_VALIDATION.md` with supporting tables/scripts/logs | DONE | This file in workspace root; evidence log `cert_callback_analysis/bsdsocket_iovec_evidence.txt`; scripts under `cert_callback_analysis/`. |
| 8 | Include short plain-language summary and self-review checklist at end | DONE | Sections 11 and 12. |
| 9 | Review addresses/hashes/counts/quoted instructions against actual binary; state honestly what was not analyzed | DONE | Evidence log regenerated from the hashed NSO; decoder CMN text fixed and verified against raw words `0xb100811f` (`cmn x8,#0x20`) and `0xb100851f` (`cmn x8,#0x21`); kernel/output internals marked UNKNOWN. |
| 10 | Verdict matches evidence; use UNKNOWN/PARTIAL where evidence missing | DONE | Verdict `CHECK_GAP_CONFIRMED`; parser gap is directly verified; output bounds, kernel internals, and runtime effects marked UNKNOWN/NOT TESTED. |
| 11 | Fix anything wrong/missing that can still be fixed; list anything not fixable openly | DONE | Fixed CMN display in `arm64.mjs`; missing input reports and untraced output bounds listed openly in Sections 0, 7, 9. |

Self-review result: all prompt requirements addressed; remaining gaps are the absent named reports, untested runtime behavior, unanalyzed output/reply-buffer bounds, and unproven downstream handling of the separate entry-length overflow question. None of these gaps is hidden.


## Correction (review, 2026-12-29)

This correction supersedes contrary statements in Sections 0, 9 and 12 (including self-review items 1 and 11 and the self-review conclusion) and any earlier correction. Both named input reports are available in the project repository: BSDSOCKET_HANDLER_INPUT_AUDIT.md under reports/bsdsocket-handler-input-audit/ and BSDSOCKET_MESSAGE_COUNT_AUDIT.md at reports/bsdsocket-message-count-validation/BSDSOCKET_MESSAGE_COUNT_AUDIT.md. They were absent only from the local task workspace; they must not be described as absent from the project, and no UNKNOWN branch based on their supposed project absence applies. The verdict CHECK_GAP_CONFIRMED remains, qualified as a parser-layer gap only: the shared helper 0x68860 enforces the effective <=0x400 limit, and no memory-safety defect, crash or exploit is proven.
