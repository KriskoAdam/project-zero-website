# CSRNG Handler Output Audit (Phase 7 Task 4.0 Replacement)

**Project:** PROJECT ZERO (Nintendo Switch Mariko & Horizon OS Security Research)  
**Phase:** Phase 7 — Task 4.0 Replacement  
**Task:** AI TASK 4.0 — CSRNG Command 0 Handler and Output Audit  
**Date:** 2026-12-28  
**Firmware:** HOS 23.6.0  
**Platform:** Nintendo Switch Mariko  
**Address convention:** Every address in this report is a **flat decompressed KIP1 image offset in `spl_mem_correct.bin`, with `.text` based at flat VA `0x0`**. These are NOT ELF VMAs and NOT NRO offsets.

## Verdict

**UNKNOWN** — the handler accepts only command 0 and performs minimum-size guards. Writes are bounded by the descriptor size (chunks of `min(remaining, 0x10000)`, tail `size & 0xf`, response region `>= 0x10`), and no out-of-bounds write past the descriptor is shown. Whether the descriptor always equals the client's real allocation could not be proven from available evidence. No defect, missing check, bug, or jailbreak is proven.

---

## 1. Artifact, Firmware, and Provenance Chain

| Field | Value |
|---|---|
| Firmware | HOS 23.6.0, Nintendo Switch Mariko |
| Artifact name | `spl.kip1` |
| Artifact size | 69,908 bytes (`0x11114`) |
| Artifact SHA-256 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` |
| KIP1 name | `spl` |
| KIP1 title ID | `0100000000000028` |
| KIP1 priority / core / flags | 27 / 3 / `0x7f` |
| Decompressed image used | `spl_mem_correct.bin`, 225,280 bytes (`0x37000`), SHA-256 `0b8e06c0434acc06a1fe6733422b1fc48cad0f64531785c9fb3d623861025d98` |
| Superseded image (not used) | `spl_uncomp.bin`, 225,280 bytes, SHA-256 `5ca48d97b69dd5bde196f6e9e7c1af3a319b7c7d0a10aef4a11ea5203194a916`; 17 bytes differ within offsets `0x0..0x14` |

### Corrected flat image layout

| Segment | Flat VA range | Decompressed size | Compressed size in KIP1 |
|---|---|---:|---:|
| `.text` | `[0x0, 0x181d8)` | `0x181d8` | `0xd6d8` |
| `.rodata` | `[0x19000, 0x1f76c)` | `0x676c` | `0x3170` |
| `.data` | `[0x20000, 0x220d0)` | `0x20d0` | `0x7cc` |
| `.bss` | `[0x23000, 0x37000)` | `0x14000` | `0x0` |

### Provenance chain (VERIFIED from input report)

```text
Firmware.23.6.0.zip
  -> 6fbeea3424c73f1d8d0415601b148157.nca
     (Title ID 0100000000000819, Data NCA)
  -> /nx/package2
     (2,888,192 bytes; SHA-256 9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc)
  -> INI1 at package2 section offset 0x8f000
     (2,274,092 bytes; SHA-256 1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144)
  -> KIP1 entry #5 "spl" at INI1 offset 0x1d520c
  -> spl.kip1
     (69,908 bytes; SHA-256 1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5)
```

This matches `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md`.

### Input report used

- `reports/ipc-csrng-dispatch_v2/IPC_CSRNG_DISPATCH.md` (KriskoAdam/project-zero-website, latest version folder; no `_v3` exists).
- The local workspace contains NO `spl.kip1`, NO `ipc-csrng-dispatch_v2`, and NO csrng files. **The binary was not locally re-analyzed.** All findings below are reproduced from the fetched input report (`reports/ipc-csrng-dispatch_v2/IPC_CSRNG_DISPATCH.md`); no fresh disassembly was performed locally.

---

## 2. Service Registration and `csrng` Binding (VERIFIED from input report)

### Registration chain

- Startup code calls `0x7c70` at `0x88`.
- `0x7c70` calls service-registration routine `0x440` at `0x7cc0`.
- `0x440` makes seven calls to registration helper `0xc630`; the `csrng` call is at `0x4f4`.

### `csrng` callsite (`0x4b8`)

```text
0x04b8: adr  x8, #0x19145          ; "csrng"
0x04c4: adrp x8, #0x33000
0x04c8: add  x8, x8, #0xe70        ; x8 = 0x33e70
0x04cc: ldr  x10, [x10, #0x90]     ; [0x21090] = 0x206b0
0x04e8: stp  x8, x10, [sp, #0x10]  ; {object, table-pointer} = {0x33e70, 0x206b0}
0x04ec: mov  w1, wzr
0x04f0: mov  w3, #8
0x04f4: bl   #0xc630
```

The `csrng` registration pairs name `0x19145` ("csrng"), object pointer `0x33e70`, table pointer `0x206b0`, `w3=8`.

### Vtable binding (VERIFIED)

- `.data` init-array entry at `0x20018` contains `0x53f0`.
- Constructor `0x53f0` writes `[0x33e70] = 0x20100` at `0x5460`.
- Inspected vtable `0x20100` entries: `+0x00` = `0x430` (ret), `+0x08` = `0x430`, `+0x10` = `0x7d0`, `+0x18` = `0x7d0`, `+0x20` = `0x820` (`ldp x0,x1,[x1]; b #0x10550`).
- `[0x21090] = 0x206b0` and `[0x206b0] = 0x1ef0`; the `csrng` table holds a single 8-byte handler pointer (`0x1ef0`) before the next registered table at `0x206b8`.

---

## 3. Handler `0x1ef0` — Full Decode (VERIFIED)

Handler `0x1ef0` is the `csrng` service handler. No direct `bl`/`b` reference to `0x1ef0` exists in `.text`; it is reached only through the registered table entry at `0x206b0`. It accepts only command `0`.

### Execution sequence (instruction-level evidence)

| Stage | Flat VA | Instruction evidence | Verified result |
|---|---|---|---|
| Read request descriptor | `0x1f00..0x1f0c` | `ldp x8, x9, [x2]`; `subs x9, x9, #0x10`; `b.lo #0x1f54` | `x2` = `{payload_ptr, size}`; size below `0x10` rejected. |
| Reject short request | `0x1f54..0x1f58` | `mov w0, #0x940a; movk w0, #1, lsl #16` | Returns `0x0001940a`. |
| Advance header | `0x1f10..0x1f14` | `add x10, x8, #0x10`; `stp x10, x9, [sp]` | Payload advanced by `0x10`; size reduced by `0x10`. |
| Check SFCI magic | `0x1f18..0x1f28` | `mov w10,#0x4653; movk w10,#0x4943,lsl #16`; `ldr w9,[x8]`; `cmp w9,w10`; `b.ne #0x1f6c` | Requires first dword `0x49434653` ("SFCI"). |
| Reject bad magic | `0x1f6c..0x1f70` | `mov w0, #0xa60a; movk w0, #1, lsl #16` | Returns `0x0001a60a`. |
| Read command ID | `0x1f2c..0x1f34` | `ldr w8,[x8,#8]`; `mov x19,x1`; `str xzr,[x29,#0x18]` | Command ID read from header `+8`; context object `x1` saved in `x19`; `out_slot` cleared at `[x29,#0x18]`. |
| Accept command 0 | `0x1f38` | `cbz w8, #0x1f84` | Only command ID `0` accepted. |
| Reject non-zero command ID | `0x1f3c..0x1f40` | `mov w0,#0xba0a; movk w0,#1,lsl #16` | Sets result `0x0001ba0a`; continues through shared response path (`0x1fb8`), not a direct return. |
| Call command-0 helper | `0x1f84..0x1f94` | `mov x1,x0`; `add x0,x29,#0x18`; `mov x3,sp`; `mov x2,x19`; `bl #0x2010` | Calls `0x2010(out_slot, service_obj, context_obj, advanced_payload_desc)`. |
| Result filter | `0x1fa4..0x1fb4` | `and w8,w0,#0x1ff; cmp w8,#0xa; b.ne #0x1fb8`; if equal: `lsr w8,w0,#9; and w8,w8,#0x1ffc; sub w8,w8,#0x320; cmp w8,#0x64; b.lo #0x1f5c` | If `(w0 & 0x1ff) == 0xa` and `((w0 >> 9) & 0x1ffc) - 0x320` unsigned `< 0x64`, returns `w0` unchanged at `0x1f5c` without building SFCO response; otherwise continues to `0x1fb8`. |
| Build response | `0x1fb8..0x1fe8` | `ldr x8,[x29,#0x18]`; `cbz x8,#0x1ffc`; `mov w9,#0x4653; movk w9,#0x4f43,lsl #16`; `str w9,[x8]`; `mov w9,#0x3ed4; movk w9,#0xbde3,lsl #16`; `stp w0,w9,[x8,#8]`; `blr x8` via `[x19]+0x50`; `mov w0,wzr` | Writes SFCO magic at `+0`, result at `+8`, constant `0xbde33ed4` at `+12`; bytes `+4..+7` unwritten; calls context vtable slot `+0x50`; returns 0. |
| Null-output guard | `0x1fbc`, `0x1ffc..0x2004` | `cbz x8,#0x1ffc`; `cbnz w0,#0x1f5c`; `bl #0x78d0`; `udf #0` | If `out_slot` null and `w0` non-zero, returns `w0`; if zero, calls `0x78d0` and traps on `udf #0`. |

### Command-ID map (VERIFIED)

| Command ID | Handler action |
|---|---|
| `0x00000000` | Calls helper `0x2010`; helper performs output/backend path. |
| `0x00000001..0xffffffff` | Sets result `0x0001ba0a`; written into SFCO response when output slot exists; returned directly when no output slot. No other command branch exists. |

Only one handler path and one accepted command; no second or third `csrng` handler exists.

---

## 4. Output Write Trace (VERIFIED from input report)

### Destination

- `out_slot` is at `[x29,#0x18]`, cleared at `0x1f34` before the helper call.
- Helper `0x2010` preserves `x0` as `out_slot` (held in `x19`) and writes the backend buffer pointer to `*out_slot` at `0x213c..0x2140` (`str x9,[x19]`).
- The handler then writes the SFCO header into the same buffer at `0x1fb8..0x1fd4`:
  - `+0`: magic `0x4f434653` ("SFCO")
  - `+4`: unwritten (retains prior buffer contents)
  - `+8`: result code (`w0` from helper/backend)
  - `+12`: constant `0xbde33ed4`

### Length source

- No fixed output length is hard-coded in `0x1ef0` or `0x2010`.
- `0x2010` obtains a 16-byte descriptor `{buffer_ptr, size}` via context vtable slot `+0x10` at `0x2074` (`ldr x8,[x20]`; `add x1,sp,#0x10`; `ldr x8,[x8,#0x10]`; `blr x8`).
- It copies that descriptor to `sp` at `0x207c..0x2080` (`ldp x8,x9,[sp,#0x10]`; `stp x8,x9,[sp]`) and passes it to service object vtable slot `+0x20` at `0x2094`.
- Service slot `+0x20` = `0x820`, which unpacks the descriptor (`ldp x0,x1,[x1]`) and tail-branches to `0x10550` with `x0=buffer_ptr`, `x1=size`.
- **The output length is supplied by the context object, not chosen by the handler.**

### Maximum bytes written

- Per-call chunk cap: `0x10680` rejects chunk sizes `> 0x10000`; `0x10550` passes at most `0x10000` per call.
- **Total backend output cap: NONE** in `0x1ef0`, `0x2010`, or `0x10550`; `0x10550` loops over arbitrary total `size` in `0x10000` chunks until offset >= size.
- Minimum response header region required by helper: context output region size `>= 0x10` (`0x2130..0x2138`).
- Minimum request size: `0x10` bytes (rejected below at `0x1f54`).
- SFCO response header writes exactly 16 bytes (`+0` through `+12` written; `+4..+7` unwritten).

---

## 5. Error Paths and Rejection of Other Command IDs (VERIFIED)

| Result | Origin | Condition |
|---|---|---|
| `0x0001940a` | `0x1f54` | Request size `< 0x10`. |
| `0x0001940a` | `0x20b8`, `0x2100` | Helper error path; context output region `< 0x10`; failed error-response region `< 0x10`. |
| `0x0001a60a` | `0x1f6c` | Request header magic != `0x49434653`. |
| `0x0001ba0a` | `0x1f3c` | Command ID non-zero / unsupported; continues to shared response path (`0x1fb8`) when output slot exists, returned directly when null. |
| `0x1a` OR `(status << 9)`, or `0xca1a` | `0x1064c..0x10660` | `0x14010` returned non-zero after retry loop. |
| Early range-return | `0x1fa4..0x1fb4` / `0x1f5c` | If `(w0 & 0x1ff) == 0xa` and `((w0 >> 9) & 0x1ffc) - 0x320` unsigned `< 0x64`, returns `w0` unchanged without building SFCO response. |

Non-zero command IDs are rejected via the single `cbz w8` at `0x1f38`; result `0x1ba0a` flows through the same result filter and response construction as command-0 results. No dedicated error-return path exists for non-zero commands.

---

## 6. Retail Caller Evidence

**UNKNOWN.** No retail caller evidence was found in the decoded handler, the input report, or the local workspace. No client callsite, title ID, or process name invoking `csrng` command 0 is documented here. The handler treats `x0`/`x1` as already-resolved objects; any retail caller identity check would occur outside the inspected `0x1ef0`/`0x2010` path and is not evidenced.

---

## 7. Counter-Evidence, Corrections, and Missing Artifacts

### Counter-evidence / corrections

1. **Superseded decompressed image:** 17 bytes differ between `spl_uncomp.bin` and `spl_mem_correct.bin` within offsets `0x0..0x14`; all addresses/instructions here derive from `spl_mem_correct.bin`.
2. **No three-handler set:** the `csrng` table at `0x206b0` has one entry (`0x1ef0`) before the next table at `0x206b8`; `0x1ef0` accepts only command `0`. No second or third handler exists.
3. **No explicit ACL/handle/identity check** in `0x1ef0` or `0x2010`; access control may exist externally but is not evidenced.
4. **No total output-size cap** in the decoded path; only minimum sizes are checked; `0x10680` caps chunks at `0x10000`, `0x10550` loops arbitrarily.
5. **No direct callgraph edge** to `0x1ef0`; reached only via data/registration table entry.
6. **Retry result unchecked:** `0x10550` calls `0x10680` again at `0x10634` but branches to `0x10590` at `0x10638` without testing `w0`.
7. **SMC retry bound:** countdown loop around `0x14010` performs up to 100 calls when every result is 3.

### Missing artifacts / evidence gaps

- No `spl.kip1` binary present locally; findings reproduced from input report only.
- No debug symbols, PDB, DWARF, or official class/method name metadata for `spl.kip1`.
- No runtime trace or hardware test; all results are static disassembly from the input report.
- Context/session vtable slot implementations (`+0x00`, `+0x10`, `+0x28`, `+0x30`, `+0x48`, `+0x50`) not inspected; reached indirectly through caller-provided object.
- No official documentation/client code proving method names (`GenerateRandomBytes`/`GetRandomBytes`) or meaning of `0xbde33ed4` / `0x193f0`.
- No proof `svc #0x7f` tag `0xc3000006` is a hardware entropy request.
- No exhaustive runtime-state audit of global state `0x34788`.
- No retail caller evidence (UNKNOWN).
- No key-material claims made; output bytes' meaning not established (keys/entropy/random output not proven).

---

## 8. Why UNKNOWN

Writes are bounded by the descriptor size: `0x10550` loops in chunks of `min(remaining, 0x10000)`, `0x10680` rejects chunks `> 0x10000`, and the partial tail copies only `size & 0xf` bytes. The helper requires the context-provided response region size `>= 0x10`. No out-of-bounds write past the descriptor is shown anywhere in `0x1ef0`, `0x2010`, `0x10550`, or `0x10680`.

The only unresolved point is whether the descriptor `{buffer_ptr, size}` supplied by the context object (via vtable slot `+0x10`) always matches the client's real allocation. That could not be proven from available evidence — the context vtable implementations were not inspected, and no runtime trace exists. Because this remains unproven, the honest verdict is **UNKNOWN**. No defect, missing check, bug, or jailbreak is proven.

---

## 9. 5-Sentence Simple Summary

We audited the `csrng` command-0 handler in `spl.kip1` from HOS 23.6.0 on Nintendo Switch Mariko, using only flat decompressed-KIP1 addresses (not ELF VMAs or NRO offsets). The handler accepts only command 0, rejects all other command IDs with result `0x1ba0a`, and calls helper `0x2010` to perform the output path through object vtable slot `+0x20` (`0x820 -> 0x10550 -> 0x10680`). Helper `0x2010` gets the output buffer and length entirely from an unresolved context object via indirect vtable calls; no total output cap exists beyond the per-chunk cap of `0x10000`. On success the handler writes an SFCO header (magic `0x4f434653`, result at `+8`, constant `0xbde33ed4` at `+12`) into the caller-provided buffer and calls context slot `+0x50`. No retail caller evidence exists, no handle/ACL check is present in the decoded path, and no key-material claims are made, so the verdict is **UNKNOWN**: whether the descriptor always equals the client's real allocation could not be proven. No defect is proven.
