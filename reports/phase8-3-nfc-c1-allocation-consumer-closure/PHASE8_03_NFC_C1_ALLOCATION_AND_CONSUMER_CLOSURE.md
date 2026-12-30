# PHASE 8 TASK 3 — NFC C1 ALLOCATION AND CONSUMER CLOSURE

**Target:** Horizon OS 23.6.0, NFC sysmodule (`0100000000000020`), program `main` (NSO), from the user's own firmware dump.
**Method:** static analysis only. No firmware was executed, no keys were used, no RF payload was sent, and no external server was contacted.
**Date:** 2026-12-30.
**Labels:** `CONFIRMED` = read directly from the 23.6.0 bytes or hashes below; `STRONG INFERENCE` = follows from the disassembly but one link is not proven; `UNKNOWN` = evidence missing; `NOT TESTED` = runtime not exercised. Prior-report statements are marked `[prior]`.

---

## 1. Executive verdict

**OVERALL VERDICT: PARTIAL CLOSURE / UNKNOWN — C1 is a confirmed static fixed-size over-read anomaly, but it is NOT a proven over-read disclosure and NOT a proven vulnerability. The allocation question is closed against the "always at least 0x408" hypothesis; the physical sink and physical reachability remain open.**

| Sub-question | Verdict | Reason |
|---|---|---|
| **A. True allocation behind the input pointer** | **CLOSED (static)** | All three callers of `0x5c690` request exactly `0x21c` bytes (`0x5dd58`, `0x5e938`, `0x6019c`). No caller allocates `0x408` or more. The allocator takes a request aligned to 4 bytes (`0x21c` stays `0x21c`) and has exact-fit `0x21c` paths (`0x2ad78`–`0x2ad94`, `0x2add8`–`0x2adf4`). "Always at least `0x408`" is **false**. Runtime heap block size beyond the request is allocator-state dependent and `UNKNOWN`. |
| **B. Final consumer / destination of the extra bytes** | **PARTIAL** | The bytes are **not discarded and not logged**. They are copied into the 6-byte command payloads of `0x55f38` (`0xa2`, command byte, four over-read bytes), placed into a `0x228`-byte request packet at `+0x28`, and sent through `0x4c544` → `0x4e8b0` → `0x4e83c` → `0x5047c` into the MillauH driver path: either `0x45cac` copies the whole `0x228` packet into `MillauHCoreLoop` at `+0x8f8` and sets state 4 (`0x45ed8`), or `0x50cfc` builds a `0x218` request and calls `0xa0810` in a retry loop. The final physical sink (controller memory/I2C versus a tag-page write) is **UNKNOWN** because the ST21NFCD blob and the `0xa2` command semantics are not decoded. The external caller gets only a 1-byte status (`0xa`) back, not the over-read bytes. |
| **C. Reachability of tag byte `+0x5b == 3` and earlier validation** | **PARTIAL / UNKNOWN** | On the `0x5dd20` and `0x60160` paths, `0x5c690` is reached only after HMAC/integrity validation (`0x5bd90`/`0x5c360` or a previously validated context copy). On the `0x5e900` path (slot 30 wrapper), `0x5ead0` checks only `(type & 0xfe) == 2`, which accepts `3`, and calls `0x5c690` **without calling `0x5bd90` or `0x5c360`** and without comparing an incoming HMAC. `0x5b610` still enforces length `== 0x21c` and a prefix/header comparison (`0x5b87c`–`0x5b918`); the C1 branch inside `0x5c690` additionally requires `0x5d1a0` to pass (type 3 profile word `[+0x0c] == 0xeeff10f1` and command `0x1b` response `0x8080`). Physical RF-tag → controller → `0x623e0` data provenance is **UNKNOWN** (opaque ST21NFCD blob). `w11 == 0` is statically reachable on query failure/no bits, but not dynamically proven. |
| **D. Overall** | **PARTIAL / UNKNOWN** | The code condition for closure ("allocation always at least `0x408`") is false, so **CLOSED SAFE is rejected**. The condition for proven disclosure ("allocation is `0x21c` and extra bytes leave the process to an attacker-observable sink") is not complete: bytes leave `0x5c690` into the MillauH driver request path, but the final sink and physical reachability are not proven. **No CANDIDATE label is assigned**: the attacker-controlled input and consequence path are not both demonstrated. |

**Exact missing links before any vulnerability label:** (1) meaning of command `0xa2` and where `0x5047c`/`0x50cfc`/`0xa0810` delivers the packet (controller, I2C service, or tag write); (2) whether a physical tag can produce a `0x21c` image with `+0x5b == 3` and `+0x0c == 0xeeff10f1` that passes `0x623e0`/`0x5b610` and makes `0x60e80` return `w11 == 0`; (3) exact SF command-ID/ACL binding for slot 30 (`0x57e10`). What would change the verdict: (a) decoding `0xa2` as a tag-page write or an attacker-readable controller response; (b) proving a physical tag can drive `0x5e900` with type 3 and `w11 == 0`; (c) runtime proof that the returned block or neighbouring heap bytes reach that sink.

---

## 2. Artifact identity and hashes (23.6.0)

All paths are package-relative to the user's own 23.6.0 firmware tree. Hashes were recomputed with `sha256sum` at report time.

| Package-relative path | Size (bytes) | SHA-256 | Role |
|---|---:|---|---|
| `Firmware_23.6.0/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main` | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` | NSO `main` analysed |
| `Firmware_23.6.0/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main.npdm` | 1,192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` | NPDM, identity only |
| `Firmware_23.6.0/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section1/ST21NFCD_01_05_6811.bin` | 199,548 | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` | ST21NFCD controller blob; identity only, **not decoded** |
| `Firmware_23.6.0/titles/0100000000000020_nfc/Meta/022e881c913a5c904d4652a5b71b8425.cnmt.nca/section0/SystemProgram_0100000000000020.cnmt` | not measured | `83668e108267569f31847edd29caeea8fb13d4a493d0b2a6723ef68e5effbd57` | CNMT hash observed; not analysed |

Working flat image (temporary, `.pz_tmp/nfc_audit/`, not firmware originals):

| File | Size | SHA-256 |
|---|---:|---|
| `image_reloc.bin` (NSO-relative VAs used throughout this report) | 1,053,800 | `eaf4c3192da89afbf45a052faab72dc4b4391529361852042c7e9bd73e76690b` |
| `text.bin` | 747,860 | `862345eb2ed872f0be59ee59d3db66d38dae5d1176c7fbcfa5bce94caf05d157` |
| `ro.bin` | 265,580 | `8ff0abaf33ee667d256609ce015eb14ccacbfa3f504e69c056963d718f314c38` |
| `data.bin` | 38,000 | `8259d52964ab4f1c50b6eeb39d10fdd29a740a3cee8fb61ae7af392874b0e99d` |

Unpack facts (from PHASE6_04, re-used with the same image hash): text `0xb6954` bytes, rodata `0x40d6c` bytes at `0xb7000`, data `0x9468` bytes at `0xf8000`; MOD0 at `0xb7018`; `DT_RELR` at `0xb7058`. All addresses in this report are NSO-relative VAs in `image_reloc.bin`. NCA signature authenticity was not verified; no keys were used.

---

## 3. Input reports actually read

| Report | Status | Notes |
|---|---|---|
| `PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md` | **READ (complete)** | Main prior NFC report; C1/C1b, 0x5c690 callers, 0x62bd0/0x55f38 description, vtable map, parser inventory. |
| `.pz_tmp/mariko/reports/2026-12-20-task13-nfc-reachability/NFC_NFP_INPUT_REACHABILITY.md` | **READ (complete)** | Task 13; contains the 2026-12-27 Alfredo correction block at the top. |
| `.pz_tmp/mariko/reports/2026-12-13-vulnerability-hunt/task-5-nfc-nfp/TASK5_REPORT.md` | **READ (complete)** | Task 5; scope was the app-area copies and record builder. |
| `.pz_tmp/mariko/reports/hypotheses/HYPOTHESIS_1_NFC_AMIIBO_RESEARCH.md` | **READ (complete)** | Public-format background only. |
| `PHASE7_04_NFC_C1_AND_RF_PROVENANCE_CLOSURE.md` | **MISSING** | Not present in the workspace. Searched all files for `PHASE7_04`, `PHASE*`, `*NFC*`, `*NFP*`, and `0x62bd0`; only `PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md` and `.pz_tmp/nfc_audit/f_5c690_c.txt` matched `0x62bd0`. Its contents were **not** invented or assumed; this report re-derives the C1 facts from the binary. |

Alfredo corrections applied: **NFC debug is debug-only** (no retail reachability claim from `nfp:dbg`); **`nfp:user` has 25 commands and `nfp:sys` has 106** (the slot index in this report is not a public command number).

---

## 4. Re-verification of the two primary binaries

- `section0/main`: 564,129 bytes, SHA-256 `50cb974c…e95a6` — **matches** the prompt and PHASE6_04. The compiled `main` and the unpacked `image_reloc.bin` sha256 match the prior report. NSO header/flags and build ID were not re-parsed here; build ID `b2627a5f…0000` is taken from PHASE6_04 `[prior]`.
- `section1/ST21NFCD_01_05_6811.bin`: 199,548 bytes, SHA-256 `989cfa7c…f344c` — **matches** the prompt and PHASE6_04. It remains an opaque high-entropy blob; no instruction-level claim is made from it.

---

## 5. Caller and allocation trace for `0x5c690` (question A)

Direct call scan of the text segment (`bl`/`b` targets) found **exactly three** calls to `0x5c690`: `0x5deb4`, `0x5e988`, `0x60280`. A full-image 8-byte pointer search found **no** data/vtable pointer to `0x5c690`; no indirect call site was found. `0x5c690` itself enforces `x4 == 0x21c` at `0x5c6b0`–`0x5c6b4` (`cmp x4,#0x21c; b.ne 0x5d190` → fatal `0x12110`).

| Caller | Allocation site and request | Buffer passed to `0x5c690` | Prior checks on the path |
|---|---|---|---|
| `0x5dd20` (call `0x5deb4`) | `mov w0,#0x21c; bl 0x100` at `0x5dd58`–`0x5dd5c` → `x19`; second `0x21c` alloc at `0x5dd64`–`0x5dd68` → `x20`. | `x0=x23(ctx)`, `x1=x22`, `x2=x21`, `x3=x19` at `0x5de9c`–`0x5dea8`, `w4=0x21c` at `0x5deac`, `w5=0` at `0x5deb0`. | `0x5b610` fetch at `0x5dd84`; type check `0x5dd94`–`0x5dda8`; `0x5c360` at `0x5ddb8`; optional internal `0x5a780` at `0x5de0c`; second `0x5c360` at `0x5de50`; branch reaches `0x5de9c` only when that second call returns `0` (`0x5de54`). Reached through wrapper `0x57aa8`. |
| `0x5e900` / `0x5ead0` (call `0x5e988`) | Caller alloc `mov w0,#0x21c; bl 0x100` at `0x5e938`–`0x5e93c` → `x19`. Inside `0x5ead0`: `0x21c` at `0x5eb1c`–`0x5eb20` → `x19` and `0x21c` at `0x5eb28`–`0x5eb2c` → `x21`. | Caller's `x19` is passed as `x1` to `0x5ead0` (`0x5e950`–`0x5e960`), becomes `0x5ead0`'s `x20` output target. After return, `x3=x19` at `0x5e97c`, `w4=0x21c` at `0x5e980`, `w5=0` at `0x5e984`, call `0x5e988`. | `0x5ead0` calls `0x5b610(ctx, x21=image, x25=request, x24=parsed, 0x21c)` at `0x5eb44`; type check `(type & 0xfe)==2` at `0x5eb54`–`0x5eb60`; reconstructs image and computes MAC values; **no `0x5bd90`/`0x5c360` call and no MAC comparison before `0x5c690`**. |
| `0x60160` (call `0x60280`) | `mov w0,#0x21c; bl 0x100` at `0x6019c`–`0x601a0` → `x19`. Inside `0x603d0`: `0x21c` at `0x60450`–`0x60454` → `x20`; `0x30` at `0x6045c`–`0x60460` → `x23`. | `0x603d0(ctx, x19, 0x21c)` at `0x601b4`; then `x3=x19` at `0x60274`, `w4=0x21c` at `0x60278`, `w5=1` at `0x6027c`. | `0x603d0` copies `ctx+0x90` (`0x21c`) into `x20` at `0x60464`–`0x60470`, computes the MACs, writes the reconstructed image into `x19` at `0x60524`–`0x605cc`; requires `ctx[0x6c]==1 && ctx[0x2ac]&2` at `0x600d0`–`0x60114`. `ctx+0x90` is the mount-validated copy (see §7). |

**Allocator check (`0x100`/`0x150` → `0x2aae0` → `0x2ac60`).** `0x100` passes the requested size to `0x2aae0` (singleton at `[0x182000]`; null-checked, fatal on null at `0x12110`); `0x150` does the same without the null check. `0x2ac60` computes the aligned request `x3 = (max(x1,1)+3) & ~3` at `0x2ac88`–`0x2ac94`; for `x1=0x21c`, `x3=0x21c`. The free-list search has explicit exact-fit branches: `cmp x14,x3` at `0x2ad78` (and equality take at `0x2ad88`), and `cmp x13,x3` at `0x2add8` (equality take at `0x2ade8`). A `0x21c` request can therefore return a `0x21c` block. A larger block can be returned only if allocator state offers one; there is no rounding or invariant that forces `>= 0x408`. Runtime usable size remains heap-state dependent (`UNKNOWN`), but **"always at least `0x408`" is refuted**.

---

## 6. Bounds and C1 arithmetic (all three selector cases)

### 6.1 Selector setup in `0x5c690`

- `[x19+0x5b]` is the type byte (`0x5c6dc`). For type 3, `0x60e80(ctx, x22)` is called at `0x5c700` and possibly at `0x5c724`; the result `w11` is stored at `[sp+0x18]` (`0x5c740`, also `0x5c768`, `0x5d16c`). `0x60e80` returns `0` on internal-client failure (`0x60ec0`, `0x60ef4` path) or when `0xa0560` yields no relevant bits; its low result is tested against mask `0x29` at `0x5c710`–`0x5c718`, and second-query/range checks at `0x5c728`–`0x5c734`, `0x5d0b8`–`0x5d16c`.
- `w20` = `([type]==3 && (ctx[0x68]-5) & 0xfe == 0)` at `0x5c74c`–`0x5c758` (ctx state 5 or 6), stored at `[x29-0x14]` (`0x5c790`) and reloaded at `0x5c9fc`.
- Selection: `0x5ca08 w8=-0x6f`; `0x5ca18 cmp w11,#0`; `0x5ca30 w9=-0x7a`; `0x5ca34 csel w8,w8,w9,ne` (so `w8 = w11!=0 ? -0x6f : -0x7a`); `0x5ca38 cmp w20,#0`; `0x5ca3c w9=-0x7f`; `0x5ca40 csel w26,w8,w9,ne` (so `w26 = w20!=0 ? w8 : -0x7f`).
- `0x5ca4c cbz w11, #0x5ca74`: **only the `w11 == 0` branch reaches the C1 call**. In the `w11 != 0` branch, the code goes to `0x5ca50`/`0x5cb14` (or does `0x62750` and `0x5caf8` checks when `w5&1`); it does **not** call `0x62bd0`.
- In the `w11 == 0` branch: `0x5ca8c sub w8,w26,#0xf`; `0x5ca90 add x25,x19,w8,uxtb #2`; `0x5ca94 w8=0x44`; `0x5ca98 sub w20,w8,w26,lsl#2`; `0x5caa8 add w2,w26,#1`; `0x5caac and x4,x20,#0xfc`; `0x5cab0`–`0x5cabc` call `0x62bd0(x0=ctx=x21, x1=x27, w2=w26+1, x3=x25, x4=len)`.

### 6.2 Arithmetic table

`uxtb(w26-0xf)` uses the low byte; `w26<<2` is a 32-bit shift, so for negative `w26` the subtraction wraps modulo 2^32.

| State case | `w11` | `w26` (32-bit / u8) | `uxtb(w26-0xf)` | Start `x25` | `x4 = (0x44-(w26<<2)) & 0xfc` | End `x25+x4` | Words / commands | `0x62bd0` executed? |
|---|---:|---|---:|---:|---:|---:|---:|---|
| `w20 != 0` (state 5/6, type 3) | `!= 0` | `-0x6f` / `0x91` | `0x82` | `x19+0x208` (`0x82<<2`) | `0x200` | `x19+0x408` | `128` (`0x80`), first cmd byte `0x92` | **NO** — `0x5ca4c` not taken; `0x62bd0` is never called. Arithmetic shown only for completeness. |
| `w20 != 0` (state 5/6, type 3) | `== 0` | `-0x7a` / `0x86` | `0x77` | `x19+0x1dc` (`0x77<<2`) | `0x22c` | `x19+0x408` | `139` (`0x8b`), first cmd byte `0x87`, last `0x11` | **YES** via `0x5ca74` → `0x5cabc` |
| `w20 == 0` (state not 5/6 or type !=3) | `== 0` | `-0x7f` / `0x81` | `0x72` | `x19+0x1c8` (`0x72<<2`) | `0x240` | `x19+0x408` | `144` (`0x90`), first cmd byte `0x82`, last `0x11` | **YES** via `0x5ca74` → `0x5cabc` |
| `w20 == 0` | `!= 0` | `-0x7f` / `0x81` | `0x72` | `x19+0x1c8` | `0x240` | `x19+0x408` | `144` | **NO** — `w11!=0` branch. |

In every selector case the formula `x25 + x4 = x19 + 0x408` holds. For the two executed cases (`w26=-0x7a` and `w26=-0x7f`), the checked buffer is `0x21c` bytes, so the read passes the end by `0x408 - 0x21c = 0x1ec = 492` bytes. The within-buffer portion is `0x40` bytes for `-0x7a` (`0x21c-0x1dc`) or `0x54` bytes for `-0x7f` (`0x21c-0x1c8`); all remaining words are outside the `0x21c` allocation.

### 6.3 What `0x62bd0` does with the words

`0x62bd0(x0, x1, w2, x3, x4)` (`0x62bd0`–`0x62d2c`):

1. Rejects `x4==0` (`0x62bf0`), requires `x4 & 3 == 0` (`0x62bf8`–`0x62bfc`, else fatal `0x12110`), sets `count = x4>>2` (`0x62c00`), `source=x3` (`0x62c04`), `cmd_base=w2` (`0x62c08`), `arg=x1` (`0x62c0c`), `x0` (`0x62c10`).
2. Loop `i=0..count-1` (`0x62c30`–`0x62ca0`): builds a 6-byte payload at `[x29+0x18]`: byte 0 = `0xa2` (`0x62c38`), byte 1 = `(w2+i) & 0xff` (`0x62c3c`), bytes 2..5 = little-endian dword read from `[x3 + 4*i]` (`0x62c40` load, `0x62c68` store). Calls `0x55f38(ctx, &status_byte, &status_len, arg, payload, 6, 1, 0x77359400)` at `0x62c70`. After return it requires `status_len == 1` (`0x62c84`) and `status_byte == 0x0a` (`0x62c8c`–`0x62c94`), else returns `0x1607f` (`0x62c7c`–`0x62c80`). The status byte/length are the only values returned to `0x62bd0`; the dword is not copied back into any caller buffer here.
3. After the loop, allocates `x19 = x4` bytes at `0x62ca4`–`0x62cb4`, calls `0x62810(ctx, x24, arg, w2, w2+count-1, len, 0x80)` at `0x62cd8`, then `0xb4340(x24, x3, x4)` at `0x62cec` (compare helper, not a log), and frees `x24` (`0x62d00`). This post-loop allocation occurs **after** the over-read loop and does not contain the over-read words.

Error at `0x62c7c`–`0x62c80` is `0x1607f`; error at `0x62d30`–`0x62d34` is `0xb07f`.

---

## 7. Consumer trace: `0x55f38` and the MillauH driver path (question B)

### 7.1 `0x55f38` packet construction

`0x55f38` (`0x55f38`–`0x56110`) receives `x0=ctx`, `x1=status_byte_out`, `x2=status_len_out`, `x3=arg` (from `0x62bd0`, this is `0x5c690`'s arg2 `x27`), `x4=payload`, `w5=payload_len` (6), `w6=max_copy` (1), `x7=timeout` (`0x77359400`).

- Locks `ctx+0x38` (`0x55f88`–`0x55f9c`).
- Allocates and zeroes `0x228` bytes at `0x55fa0`–`0x55fb4` → `x19`.
- Copies `0x20` bytes from `ctx+0x10..0x30` into the packet header (`0x55fc4`–`0x56000`), builds a 16-bit sequence/type field in `[x19]` (`0x55fbc`–`0x56004`).
- Sets packet length at `[x19+0x24] = min(w5, 0x200)` (`0x55fd4`, `0x5600c`–`0x56010`) → `6`.
- Copies the payload to `x19+0x28` (`0x55fd8`, `0x56014` `memcpy`), so the 6-byte `0xa2` command sits at packet `+0x28..+0x2d` untouched.
- Calls `0x4eff0` (`0x56028`), which returns `[0xff7f8]` (the global client object at `0x182008`, after ensuring initialization at `0x4eff0`–`0x4f064`), then calls `0x4c544(client=[0xff7f8], x1=x23=arg, x2=[ctx+8], x3=ctx+0x10, x4=x19=packet)` at `0x5602c`–`0x5603c`.

### 7.2 Packet path through the driver

- `0x4c544` locks `client+0x330`, calls `0x4c0a8(client, &subobj, x2=[ctx+8], x3=ctx+0x10, 1)` at `0x4c580`–`0x4c598` to select one of the client's 10 subobjects stored at `client+0x10..+0x58` (`0x4c0f4`–`0x4c134`), checks `0x4eb18` state, then calls `0x4e8b0(subobj, x1=arg, x2=packet)` at `0x4c5bc`–`0x4c5c8`.
- `0x4e8b0` locks `subobj+0x310`, verifies state with `0x4df20` (requires state 3, `0x4df44`–`0x4df64`), then calls `0x4e83c` (`0x4e9b4`) → `0x4e224` (`0x4e874`) → `0x5047c` (`0x4e880`).
- `0x5047c` is the decisive dispatch:
  - If `[subobj+0x38] == 1` (`0x504a4`–`0x504ac`): calls `0x47370` (returns the `MillauHCoreLoop` object) and `0x45cac(loop, packet)` (`0x504b0`–`0x504b8`). `0x45cac` copies the full `0x228`-byte packet to `loop+0x8f8` (`0x45cc4`–`0x45cdc`) and calls `0x45ed8(loop, 4)` (`0x45ce0`–`0x45ce8`), setting state 4.
  - Otherwise: `0x50cfc(packet, [subobj+8])` (`0x504c0`–`0x504c8`). `0x50cfc` allocates `0x218` bytes (`0x50d10`–`0x50d18`), copies the packet header fields and the `0x200`-byte payload (`0x50d24`–`0x50d54`), then loops calling `0xa0810(msg, arg)` up to `0x3b` retries (`0x50d5c`–`0x50d98`) before translating the result with `0x507e0` and freeing.
- **Conclusion for the extra bytes:** they are **not logged, not discarded, and not returned to the external IPC caller**. They are handed to the MillauH driver request path (`0x45cac`/`MillauHCoreLoop` at `0x47370`, state 4) or to the direct transport helper `0x50cfc` → `0xa0810`. Whether `0xa0810` is an I2C/controller transport in this process or another service, and whether command `0xa2` writes the four bytes to physical tag pages, is **UNKNOWN** because the controller blob/driver command table for `0xa2` was not decoded. Strong inference: this is the controller/driver path of the same NFC service, not an unrelated process.

### 7.3 Response handling

- `0x55f38` allocates a zeroed `0x804`-byte response buffer (`0x56048`–`0x5605c`) and calls `0x5613c(ctx, resp, arg, [ctx+8], resp_timeout)` at `0x56060`–`0x56078`; the timeout argument is `[packet u16] + 0x3e8` (`0x56060`–`0x56074`).
- `0x5613c` uses `0x4c0a8` and the response getters `0x4c15c`/`0x4c27c` → `0x4e160`/`0x4e1e0` to fetch the `0x804` response from the same device client (`0x5613c`–`0x5628c`).
- `0x55f38` handles response type 5 at `0x5608c`–`0x560ac`: reads `[resp+0x25c]`, copies `min(x21=1, [resp+0x25c])` bytes from `resp+0x5c` into the caller's status buffer, writes the copied count to `*x22`; type 7 (`0x560b8`) translates `[resp+4]` via `0x55cac`; any other type returns `0x2407f` (`0x560c8`–`0x560cc`). `0x62bd0` then accepts only 1 byte equal to `0x0a`.

Therefore the over-read dwords are sent **toward the MillauH driver/controller path** in one 6-byte request per dword, while only a one-byte status returns. The final sink is unresolved.

---

## 8. Reachability, tag byte `+0x5b == 3`, and earlier validation

### 8.1 External entry to the `0x5e900` path

- Interface vtable `0xfb9c8` slot 30 at `0xfbab8` contains `0x57050`; `0x57050` is `add x0,x0,#8; b 0x535d8`. `0x535d8` is the slot-30 method. PHASE6_04 `[prior]` maps slot 30 → `0x57e10` → `0x57f28` → `0x5e900`; this report directly confirms `0x57e10` calls `0x5e900` at `0x57f28` and that thunk `0x5577c` tail-branches to `0x57e10` (`0x55780`). The intermediate `0x535d8` → `0x57e10` binding was not re-derived here (only the prior report and the matching vtable/thunk chain).
- `0x57e10` validates the server state via `0x55874` (state 2 only; states 3/other return `0xc27f`/`0x927f`; `0x55898`–`0x558b4`), parses the request with `0x555fc`, runs `0x55c30`/`0x55c3c`, checks `0x62800(w0==1 && w1==2)` (`0x57ea8`–`0x57eb0`), and allocates a fresh `0x358` context via `0x5b570` (`0x57ebc`–`0x57ee8`). No `0x57670` "mounted?" gate is present in this handler, so mount state is not required at this layer.
- Exact numeric SF command ID for slot 30 is **UNKNOWN**; slot index is not command number. `nfp:user` has 25 commands and `nfp:sys` 106 per the Alfredo correction; NFC debug is debug-only and is not used for retail reachability. Whether the slot-30 path is exposed on `nfp:user`, `nfp:sys`, `nfc:*`, or internal-only is **not proven** here.

### 8.2 Path-by-path validation before `0x5c690`

| Path to `0x5c690` | Validation before the call | HMAC gate? | Effect on type `3` |
|---|---|---|---|
| `0x5dd20` → `0x5deb4` | `0x5b610` fetch; type `(t&0xfe)==2` at `0x5dd94`–`0x5dda8`; `0x5c360` at `0x5ddb8` (which calls `0x5bd90` at `0x5c398`, checks `[+0x10]==0xa5` at `0x5c3e0`, computes CMACs and compares at `0x5c478`–`0x5c4a0`); optional `0x5a780` at `0x5de0c`; second `0x5c360` at `0x5de50`; only success (`w0==0`) reaches `0x5de9c`/`0x5c690`. | **YES** (`0x5bd90` MAC compare `0x5bff0`–`0x5c030`; profile checks `0x5be60`–`0x5be8c`; error `0x1647f`/`0x1687f`; plus second CMAC compare in `0x5c360`) | Type 3 must pass HMAC/profile validation. |
| `0x60160` → `0x60280` | Gate `ctx[0x6c]==1 && ctx[0x2ac]&2` at `0x600d0`–`0x60114`; `0x603d0` copies `ctx+0x90` (the mount-validated image), reconstructs the parsed image, checks `len==0x21c` at `0x6051c`–`0x60520`. | **Indirect** — the `ctx+0x90` copy was validated at mount by `0x5c040`/`0x5c360`/`0x5bd90`; `0x603d0` itself recomputes MACs but does not compare a fresh external image. | Type 3 reaches the parser only from a mounted, previously validated context. |
| `0x5e900`/`0x5ead0` → `0x5e988` | `0x5b610` length check `cmp x22,#0x21c` at `0x5b874`; prefix/header comparison at `0x5b87c`–`0x5b918` (derived from `ctx+0x10..0x16`, with `0xb4340` memcmp; mismatch error `0xb07f`); optional type-3 `0x5b980` exchange when response byte `[+0x58]` is 5/6 (`0x5b804`–`0x5b83c`); then `0x5ead0` type check `(t&0xfe)==2` at `0x5eb54`–`0x5eb60`; **no `0x5bd90`/`0x5c360` call and no MAC compare**. | **NO** | Type `3` is accepted (`3&0xfe==2`). `0x5ead0` reconstructs a normalized image, writes `0xa5` at output `+0x10`, fills fields with RNG, computes MAC values and stores them, but never compares an incoming MAC. |

### 8.3 Type byte `+0x5b` on the `0x5e900` path

`0x5ead0` reads the type from source `[x21+0x5b]` at `0x5eb54`, stores it at `[x23]` at `0x5eb6c`, and saves source bytes `+0x54..+0x5b` to the reconstructed buffer at `+0x1dc..+0x1e3` at `0x5ebf8`–`0x5ec10`. After the RNG fill (`0x639f0`, which overwrites `+0x28..+0x1b3`, including the first copy of the type byte), `0x5edb8`–`0x5edc4` places reconstructed `+0x1dc..+0x1e3` into the final output, so output `+0x5b` equals source `+0x5b`. `0x5e900` passes that output buffer to `0x5c690` with `x4=0x21c` and `w5=0`.

Before `0x62bd0` in the C1 branch, `0x5d1a0` runs at `0x5ca84` (`0x5d1a0(ctx, arg2, tag, 0x21c)`). It checks:

- `[tag+0x5b]` selects the type-3 profile at `0xc0668` (type 2 uses `0xc064d`; `0x5d1b8`–`0x5d1e4`);
- `[profile+0] == [tag+0x0c]`; profile 3 first dword is `0xeeff10f1` (`0x5d1e8`–`0x5d1f4`; mismatch returns `0x16273`);
- it sends a 5-byte command beginning `0x1b` via `0x55f38` (`0x5d1f8`–`0x5d274`) and requires a 2-byte response equal to `[profile+4]=0x8080` (`0x5d27c`–`0x5d298`; mismatch returns `0x1667f`).

So the C1 branch is statically reachable only when type is `3`, `[tag+0x0c] == 0xeeff10f1`, and the `0x1b` command returns `0x8080`.

### 8.4 `w11 == 0` and `w20` preconditions

- `w11` is set from `0x60e80(ctx, x22)`. `0x60e80` returns `0` if the `[0xff7f0]` flag bit 0 is clear (`0x60e94`–`0x60ea4`), if `0x4c784` fails (`0x60eb0`–`0x60ec4`), or if `0xa0560`/the range checks find no relevant bits (`0x5c710`–`0x5c734`, `0x5d0b8`–`0x5d16c`). `0xa0560` calls `0x9fa40` for value kinds 8/0x10/0x20 and reads a dword from an internal global (`0x9fa40`–`0x9faa0`).
- Thus `w11 == 0` is the default on query failure or "no bits 0x29"; it is statically plausible, not dynamically proven. `w20 == 1` requires `ctx[0x68] ∈ {5,6}`; `ctx[0x68]` is set from response byte `[resp+0x58]` at `0x62550`–`0x62558`. Both `w20` states still reach the same end `+0x408` when `w11==0` (§6.2).
- Physical control of `[tag+0x5b]`, `[tag+0x0c]`, and the rest of the image requires the controller/driver to return those bytes through `0x623e0` (`0x4c304` internal call, response handling at `0x62418`–`0x62578`) and `0x5b610` (chunk copy at `0x5b7c0`–`0x5b800`, length/prefix checks at `0x5b874`–`0x5b918`). The ST21NFCD blob is opaque and the `[0xff7f8]` request/response format is not proven to carry raw tag pages; physical reachability is **UNKNOWN**.

---

## 9. Corrections and refinements to prior reports

1. **`PHASE7_04_NFC_C1_AND_RF_PROVENANCE_CLOSURE.md`:** unavailable in the workspace; no content from it is used or corrected. All C1 facts here are re-derived from `image_reloc.bin`.
2. **PHASE6_04 — C1 selector cases:** PHASE6_04 listed `w26 = -0x6f, -0x7a, -0x7f` as ending at `0x408`. Arithmetic is confirmed for all three, but only the `w11 == 0` cases (`w26=-0x7a` and `w26=-0x7f`) actually execute `0x62bd0`. The `w26=-0x6f` case (`w20!=0 && w11!=0`) takes the `w11!=0` branch at `0x5ca50` and does not call `0x62bd0`. Counts are 139 and 144 dwords, not 145/120; the `w26=-0x6f` hypothetical count would be 128.
3. **PHASE6_04 — allocation question:** PHASE6_04 noted `0x21c` allocations in the three callers and left heap chunk size (U6) open. This report closes the request-size question: all three callers request exactly `0x21c`, and allocator exact-fit paths allow a `0x21c` block. There is no "always at least `0x408`" allocation.
4. **PHASE6_04 — `0x55f38` destination:** PHASE6_04 described `0x55f38` as a "controller-command transaction helper" and left command `0xa2` semantics/destination unknown. This report confirms the request packet is delivered through `0x4c544`/`0x4e8b0`/`0x4e83c`/`0x5047c` to the MillauH driver path (`0x45cac` → `MillauHCoreLoop+0x8f8`, state 4; or `0x50cfc` → `0xa0810`). It is not logged or discarded. The final sink (controller RAM/I2C vs tag-page write) remains UNKNOWN.
5. **PHASE6_04 — integrity gates before parsers:** PHASE6_04's summary can be read as "HMAC gates protect the image before parsers". That holds for the mount/app-area paths (`0x5dd20`, `0x60160`), but **not** for the `0x5e900` tag-info path: `0x5ead0` calls `0x5c690` after only `(type&0xfe)==2` and `0x5b610`'s length/prefix checks, without `0x5bd90`/`0x5c360` and without comparing an incoming HMAC. This is the main reachability refinement.
6. **PHASE6_04 — `0x5e900` slot mapping:** the vtable thunk `0x57050` → `0x535d8` and `0x5577c` → `0x57e10` → `0x57f28` → `0x5e900` were confirmed; the exact `0x535d8` → `0x57e10` inner-handler link and the numeric SF command ID remain `[prior]`/UNKNOWN.
7. **Task 5 / Task 13 / Hypothesis 1:** no contradiction found. Task 5's `SAFE_IN_REVIEWED_PATH` remains scoped to the app-area copies/record builder and does not cover `0x5c690`. Task 13's `0x5c040` capacity-offset correction (restated in PHASE6_04) is unchanged. Hypothesis 1's public 540-byte/`0xd8`/HMAC background is consistent with the sizes but is not device evidence. Alfredo's 2026-12-27 correction in Task 13 (certificate callback false alarm; vtable/NFC destructor notes) was read and is not contradicted here.

---

## 10. Evidence table (NSO-relative VAs)

| Address / range | Finding |
|---|---|
| `0x5c690` entry, `0x5c6b0`–`0x5c6b4` | `cmp x4,#0x21c; b.ne 0x5d190`; input length must be `0x21c`. |
| `0x5c6d0`, `0x5c6e4`, `0x5c90c` | `x19` = tag buffer; `x21` temporarily tag buffer then restored to `ctx` (`x28`). |
| `0x5c6f8`–`0x5c734`, `0x5c740`, `0x5c768`, `0x5d16c` | `w11` from `0x60e80(ctx, x22)`; bits/result tests. |
| `0x5c74c`–`0x5c758`, `0x5c790`, `0x5c9fc` | `w20` = type 3 and `ctx[0x68] ∈ {5,6}`. |
| `0x5ca08`–`0x5ca40` | `w26` selection (`-0x6f`, `-0x7a`, `-0x7f`). |
| `0x5ca4c` | `cbz w11, 0x5ca74`; only `w11==0` path enters C1. |
| `0x5ca8c`–`0x5ca98`, `0x5caa8`–`0x5caac` | `x25 = x19 + uxtb(w26-0xf)<<2`; `x4 = (0x44-(w26<<2)) & 0xfc`; `w2=w26+1`. |
| `0x5cab0`–`0x5cabc` | Call `0x62bd0(ctx, arg2, w26+1, x25, len)`. |
| `0x62bd0`–`0x62d2c` | Word loop; `0xa2`/cmd/dword payload; `0x62c40` word load; `0x62c70` call `0x55f38`; status checks `0x62c84`–`0x62c94`. |
| `0x55f38`–`0x56110` | Allocates `0x228`; copies payload to `+0x28`; sets length `+0x24`; calls `0x4c544`; allocates `0x804`; waits via `0x5613c`; returns only 1-byte status. |
| `0x4eff0`–`0x4f064` | Returns `[0xff7f8]` global object after ensuring initialization. |
| `0x4c544`–`0x4c64c` | Client request send: `0x4c0a8`, `0x4eb18`, `0x4e8b0`. |
| `0x4c0a8`–`0x4c158` | Selects one of 10 subobjects at client `+0x10..+0x58`. |
| `0x4e8b0`–`0x4ea14` | Checks subobject state; calls `0x4e83c`. |
| `0x4e83c`–`0x4e8ac` | Calls `0x4e224`, then `0x5047c`. |
| `0x5047c`–`0x504e8` | If `[subobj+0x38]==1`: `0x47370` + `0x45cac`; else `0x50cfc`. |
| `0x45cac`–`0x45d00` | Copies `0x228` packet to `loop+0x8f8`; calls `0x45ed8(loop,4)`. |
| `0x50cfc`–`0x50dbc` | Builds `0x218` message; copies payload; calls `0xa0810` in retry loop. |
| `0x5613c`–`0x5628c` | Response wait/fetch through `0x4c0a8`/`0x4c15c`/`0x4c27c`. |
| `0x5dd20`; `0x5dd58`, `0x5dd64`; `0x5ddb8`, `0x5de0c`, `0x5de50`, `0x5deb4` | Caller 1: two `0x21c` allocations; validation calls; `0x5c690` call with `x3=x19`, `x4=0x21c`, `w5=0`. |
| `0x5e900`; `0x5e938`; `0x5e960`, `0x5e988` | Caller 2: `0x21c` allocation; `0x5ead0`; `0x5c690` call with `x3=x19`, `x4=0x21c`, `w5=0`. |
| `0x5ead0`; `0x5eb1c`, `0x5eb28`, `0x5eb44`, `0x5eb54`–`0x5eb60`, `0x5ec2c`, `0x5edb8`–`0x5edc4` | Caller 2 normalization: two internal `0x21c` buffers; `0x5b610` fetch; type check; RNG fill; type-byte relocation to output `+0x5b`; no HMAC compare. |
| `0x60160`; `0x6019c`, `0x601b4`, `0x60274`–`0x60280` | Caller 3: `0x21c` allocation; `0x603d0`; `0x5c690` call with `x3=x19`, `x4=0x21c`, `w5=1`. |
| `0x603d0`; `0x60450`, `0x6045c`, `0x60464`–`0x605cc`, `0x6051c`–`0x60520` | Copies `ctx+0x90`; `0x21c`/`0x30` allocs; reconstructs image; length check. |
| `0x5c360`; `0x5c398`, `0x5c3e0`, `0x5c478`–`0x5c4a0`; `0x5bd90` `0x5bec0`, `0x5bff0`–`0x5c030` | HMAC/CMAC validation gate for caller 1/mount paths. |
| `0x5b610`; `0x5b874`–`0x5b918`; `0x5b7c0`–`0x5b800` | Chunk copy; length `==0x21c`; prefix/header comparison and error `0xb07f`. |
| `0x623e0`; `0x624a0`–`0x62558` | Internal `[0xff7f8]` response processing; type 3 count check; copies `0x450`; sets `ctx[0x68]` from response `+0x58`. |
| `0x60e80`; `0x60ea4`–`0x60ef0`; `0xa0560`; `0x9fa40`–`0x9faa0` | Query behind `w11`; failure paths return 0. |
| `0x5d1a0`; `0x5d1e8`–`0x5d1f4`, `0x5d274`–`0x5d298`; rodata `0xc0668`, `0xc064d` | Profile check for C1 pre-command; profile 3 word `0xeeff10f1`; command `0x1b` response `0x8080`. |
| `0xfb9c8` slot 30 (`0xfbab8`) → `0x57050` → `0x535d8`; `0x5577c` → `0x57e10`; `0x57e10` `0x57f28` → `0x5e900` | External slot-30 handler chain (`0x535d8→0x57e10` from `[prior]`). |
| `0x57e10`; `0x55874`–`0x558b4`; `0x57ea8`–`0x57eb0`; `0x57f14`–`0x57f28` | Server state 2 gate; request checks; fresh context; call `0x5e900`. |
| `0x2ac60`; `0x2ac88`–`0x2ac94`, `0x2ad78`–`0x2ade8` | Align request to `0x21c`; exact-fit free-list paths for `0x21c`. |
| `0x100`, `0x150`, `0x2aae0`, `0x12110` | Allocation wrappers and fatal path. |

---

## 11. Unresolved questions and exact missing links

| # | Unknown | Why it matters | Status |
|---|---|---|---|
| U1 | Semantics of `0xa2` command and the `0x82`–`0x11`/`0x87`–`0x11` command-byte sequence inside the MillauH driver / ST21NFCD controller. | Decides whether the over-read dwords become a tag-page write (attacker-readable), controller-only state, or an unused side effect. | **UNKNOWN** — ST21NFCD blob not decoded; `0x5047c` path only traced to `0x45cac`/`0x50cfc`. |
| U2 | Identity/role of `[0xff7f8]` object (`0x182008`) and whether `0x50cfc` → `0xa0810` is I2C/controller transport or another process. | Decides "leaves the process" / final disclosure boundary. | **PARTIAL/UNKNOWN** — in-process MillauH path confirmed; final endpoint not. |
| U3 | Physical RF tag → ST21NFCD → `0x623e0` `0x450` response and `0x5b610` fetch; whether an attacker can make type `3`, `[+0x0c]=0xeeff10f1`, and the required prefix/header pass. | Decides physical attacker control of the C1 branch bytes. | **UNKNOWN** — controller layer opaque; `0x5b87c` header semantics not fully decoded. |
| U4 | Runtime value distribution of `w11` (`0x4c784`/`0xa0560`/`0x9fa40`); exact conditions for `w11==0`. | Decides whether C1 is taken in normal operation. | **PARTIAL/UNKNOWN** — failure path returns `0`; not dynamically measured. |
| U5 | Numeric SF command ID ↔ vtable slot 30 mapping and ACL exposure (`nfp:user` 25 commands, `nfp:sys` 106; debug excluded). | Decides whether an external application can invoke the `0x5e900` path. | **UNKNOWN** — slot index known, command number not located; `0x535d8→0x57e10` link `[prior]`. |
| U6 | Runtime usable size/neighbour content of the `0x21c` heap block (allocator state, page adjacency). | Decides exactly how many of the 492 bytes are mapped heap and what data they contain. | **UNKNOWN** — request and exact-fit capability proven; runtime heap state not tested. |
| U7 | Whether the `0x1b` command in `0x5d1a0` can return `0x8080` for a physical type-3 tag; full semantics of `0x55f38` command set. | C1 precondition before `0x62bd0`. | **PARTIAL** — command bytes/response check known (`0x1b`, 2 bytes, `0x8080`); runtime tag response not tested. |
| U8 | Runtime confirmation of any path (no console, no RF hardware, no execution). | Static-only report. | **NOT TESTED** — out of scope. |

**Exact next validation step (static, safe):** follow `0x5047c`'s two destinations to the controller transaction: (a) at `0x47370`/`0x47100` (`MillauHCoreLoop` state machine) trace the handling of state 4 and the `0x228` packet at `loop+0x8f8`, and (b) at `0x50cfc` → `0xa0810`, resolve the `0x218` message format and command `0xa2` dispatch in the MillauH driver; then map the resulting controller opcode to the ST21NFCD blob format (static only; do not execute payloads). In parallel, locate the SF command-ID table entry that resolves to slot 30 / `0x57e10` and its ACL on `nfp:user`/`nfp:sys`, and model `0x60e80`/`0x4c784`/`0xa0560` to determine when `w11==0`. Only after these links are closed should an authorized, benign runtime test be considered.

---

## 12. Global self-review and phase status

| Required phase / check | Status | Evidence |
|---|---|---|
| **Phase 1 — Read input reports** | **PARTIAL** | Read PHASE6_04, Task 13, Task 5, Hypothesis 1 completely. `PHASE7_04_NFC_C1_AND_RF_PROVENANCE_CLOSURE.md` is **MISSING** from the workspace; bounded search recorded in §3. No contents invented. |
| **Phase 2 — Verify artifacts** | **DONE** | Recomputed sizes/SHA-256 for `main`, `main.npdm`, `ST21NFCD_01_05_6811.bin`, CNMT, and unpacked flat image; matches prompt/PHASE6_04. ST21NFCD identified only; not decoded. |
| **Phase 3.1 — Re-verify NFC main and ST21NFCD** | **DONE** | `main` 564,129 B / `50cb974c…e95a6`; blob 199,548 B / `989cfa7c…f344c`; both match. |
| **Phase 3.2 — Re-derive C1 arithmetic for all three selector cases** | **DONE** | §6.2 table covers `-0x6f`, `-0x7a`, `-0x7f`; all formulas end at `x19+0x408`; only `w11==0` cases execute `0x62bd0`. |
| **Phase 3.3 — Trace every caller of `0x5c690` / allocation** | **DONE** | §5: exactly three callers (`0x5deb4`, `0x5e988`, `0x60280`), all request `0x21c`; allocator exact-fit paths; no data/vtable pointers. |
| **Phase 3.4 — Finish `0x62bd0` `0xa2` / `0x55f38` consumer trace** | **PARTIAL** | §7: traced through `0x4c544` → `0x4e8b0` → `0x4e83c` → `0x5047c` → `0x45cac`/`MillauHCoreLoop` or `0x50cfc`/`0xa0810`; not logged/discarded; final controller/tag sink UNKNOWN. |
| **Phase 3.5 — Reachability of `+0x5b==3` and earlier validation** | **PARTIAL** | §8: HMAC gates on `0x5dd20`/`0x60160`; no HMAC gate on `0x5e900` path; prefix/type/profile/command preconditions mapped; physical RF/controller and `w11==0` not proven. |
| **Phase 3.6 — Conclusion** | **DONE** | §1: neither CLOSED SAFE nor proven disclosure; PARTIAL/UNKNOWN with exact missing links. |
| **Phase 4 — Verdicts per sub-question** | **DONE** | §1 table: A CLOSED; B PARTIAL; C PARTIAL/UNKNOWN; D PARTIAL/UNKNOWN; no CANDIDATE label. |
| Recheck addresses/offsets/hashes | **DONE** | All cited VAs re-read from `image_reloc.bin`; hashes recomputed at report time. |
| Arithmetic all cases, not only favourable | **DONE** | §6.2 includes the non-executed `-0x6f` case and explains the branch. |
| Proven facts separated from inference/speculation | **DONE** | Labels used throughout; physical RF and `0xa2` sink explicitly UNKNOWN/STRONG INFERENCE. |
| No vulnerability without complete chain | **DONE** | C1 described as confirmed static bounds anomaly, not a vulnerability; no exploit/jailbreak/crash claim. |
| Unavailable inputs and untested runtime explicit | **DONE** | PHASE7_04 MISSING (§3); runtime NOT TESTED (§11 U8). |
| No secrets/keys/tokens/personal data | **DONE** | Only hashes, package-relative paths, addresses and instruction findings. |

**Self-review result: PASS WITH OPEN ITEMS.** The report resolves allocation size (A), traces the consumer to the MillauH driver path while leaving the final physical sink open (B), and maps reachability/validation while leaving RF origin and runtime `w11` distribution open (C). C1 remains an unconfirmed static bounds anomaly; no vulnerability is claimed.
