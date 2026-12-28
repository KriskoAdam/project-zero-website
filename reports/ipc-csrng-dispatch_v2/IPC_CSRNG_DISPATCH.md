# AI TASK 4.0 - IPC ONE SERVICE: CSRNG (SPL.KIP1) DISPATCH DECODE (PHASE 7)

**Project:** PROJECT ZERO (Nintendo Switch Mariko & Horizon OS Security Research)  
**Phase:** Phase 7  
**Date:** 2026-12-28  
**Firmware:** HOS 23.6.0  
**Platform:** Nintendo Switch Mariko  
**Address convention:** Every address in this report is a flat decompressed KIP1 image offset in `spl_mem_correct.bin`, with `.text` based at flat VA `0x0`. These are not ELF VMAs and not NRO offsets.

## Verdict

**DISPATCH_DECODED**

The `csrng` registration, service-object/vtable binding, command-ID acceptance and rejection paths, command-0 helper chain, backend fill chain, and SFCO response construction are decoded from the corrected 23.6.0 KIP1 image.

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
| Superseded image (not used) | `spl_uncomp.bin`, 225,280 bytes, SHA-256 `5ca48d97b69dd5bde196f6e9e7c1af3a319b7c7d0a10aef4a11ea5203194a916`; 17 bytes differ from the corrected image within offsets `0x0..0x14` |

The corrected flat image layout is:

| Segment | Flat VA range | Decompressed size | Compressed size in KIP1 |
|---|---|---:|---:|
| `.text` | `[0x0, 0x181d8)` | `0x181d8` | `0xd6d8` |
| `.rodata` | `[0x19000, 0x1f76c)` | `0x676c` | `0x3170` |
| `.data` | `[0x20000, 0x220d0)` | `0x20d0` | `0x7cc` |
| `.bss` | `[0x23000, 0x37000)` | `0x14000` | `0x0` |

### Provenance chain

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

This chain matches `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md`. The earlier `spl_uncomp.bin` is superseded because 17 bytes within offsets `0x0..0x14` differ from the flat image independently rebuilt from `spl.kip1`; all findings below use `spl_mem_correct.bin`.

Reproduction material is stored without any KIP1 binary blob:

- `artifacts/verify_evidence.py.txt` - portable Python verification script; it validates input hashes/header, dumps the relevant tables and disassembly, and emits JSON facts.
- `artifacts/evidence_output.txt` - full output of the verification run.
- `artifacts/evidence_facts.json` - machine-readable subset of verified facts.
- `artifacts/tools/*.py.txt` - the original Python analysis helpers used to locate registration, handler, helper, vtable, and backend code.

The Python source files use a `.py.txt` suffix because the project website upload endpoint rejects `.py` uploads; their contents are the original Python scripts and can be run by passing the `.py.txt` path to Python.

---

## 2. Service Registration and `csrng` Binding

### 2.1 VERIFIED registration chain

- The startup code calls `0x7c70` at `0x88`.
- `0x7c70` calls the service-registration routine `0x440` at `0x7cc0`.
- `0x440` makes seven calls to registration helper `0xc630`; the `csrng` call is at `0x4f4`.

All registered names and associated data in this image are:

| Service | Name string (flat VA) | ADR site | Registration call | Object pointer `x2[0]` | Table-pointer slot -> table -> first function | `w3` |
|---|---|---|---|---|---|---:|
| `spl:` | `0x19140` | `0x454` | `0x490` | `0x33e60` | `[0x21088]` -> `0x206a8` -> `0x1550` | `0xb` |
| `csrng` | `0x19145` | `0x4b8` | `0x4f4` | `0x33e70` | `[0x21090]` -> `0x206b0` -> `0x1ef0` | `8` |
| `spl:mig` | `0x1914b` | `0x51c` | `0x558` | `0x33e80` | `[0x21098]` -> `0x206b8` -> `0x2180` | `6` |
| `spl:fs` | `0x19153` | `0x580` | `0x5bc` | `0x33e90` | `[0x210a0]` -> `0x206c0` -> `0x3170` | `1` |
| `spl:ssl` | `0x1915a` | `0x5e4` | `0x620` | `0x33ea0` | `[0x210a8]` -> `0x206c8` -> `0x3af0` | `2` |
| `spl:es` | `0x19162` | `0x648` | `0x684` | `0x33eb0` | `[0x210b0]` -> `0x206d0` -> `0x4160` | `2` |
| `spl:manu` | `0x19169` | `0x6ac` | `0x6e8` | `0x33ec0` | `[0x210b8]` -> `0x206d8` -> `0x50c0` | `1` |

The `csrng` callsite is:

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

`w3=8` is passed to `0xc630`, but its semantic field name is not proven from this binary.

### 2.2 VERIFIED registration-helper mechanics (`0xc630`)

`0xc630` receives `x0=0x23000` (registration/manager object), `w1=0`, `x2` -> `{0x33e70, 0x206b0}`, `w3=8`, and `x4` -> `{0x19145, 1}`.

| Step | Flat VA evidence | Verified behavior |
|---|---|---|
| Pre-registration checks | `0x0c65c` calls `0xfdf0`; `0x0c660..0x0c670` calls `0xfe50(&stack_slot, w3, x4)`; `0x0c678..0x0c680` checks the return | If `0xfe50` returns non-zero, `0x0c67c` calls `0xfe20` and the helper returns that error without creating an entry. |
| Allocate entry | `0x0c684..0x0c694` calls manager vtable slot `+0x38` | Allocates an entry from the manager; the returned entry pointer is left in `x22`. |
| Copy name | `0x0c694..0x0c6a0` | Copies the name string from `[x24]` (`x4`) to `entry+0x5c`. |
| Set flag | `0x0c6a4..0x0c6a8` | Writes byte `1` to `entry+0x65`. |
| Store object/table | `0x0c6ac..0x0c6d8` | Loads `x8=[x21]`; if non-zero, clears `[x21]`, loads `x9=[x21+8]`, stores `x8` at `entry+0x68` and `x9` at `entry+0x70`; if zero, stores `w23` (`w1`) at `entry+0x50`. If an old object exists at `entry+0x68`, calls its vtable slot `+8`. |
| Link entry | `0x0c6dc..0x0c6e8` loads `w2` from the value written by `0xfe50` and calls `0xc580(manager, entry, w2)`; `0x0c594` stores `w2` at `entry+0x54`; `0x0c5fc..0x0c618` inserts the node at `entry+0x40` into the list rooted at `manager+0x148` | Registers the entry in the manager's entry list. |

For `csrng`, the resulting entry fields include `entry+0x5c -> "csrng"`, `entry+0x68 = 0x33e70`, and `entry+0x70 = 0x206b0`.

### 2.3 VERIFIED service-instantiation handoff (`0xc720`)

`0xc720` is called directly only from `0xdc30`. It reads the service entry:

```text
0xc74c: ldr x8, [x20, #0x68]       ; object pointer (0x33e70 for csrng)
0xc770: ldr x0, [x20, #0x68]
0xc774: str x0, [sp, #8]           ; object pointer in handoff block +0
0xc77c: ldr x8, [x0]
0xc780: ldr x8, [x8]               ; object vtable slot 0
0xc784: blr x8
0xc788: ldr x8, [x20, #0x70]       ; table pointer (0x206b0 for csrng)
0xc78c: str x8, [sp, #0x10]        ; table pointer in handoff block +8
0xc790: bl  #0xba10                ; returns a value stored at [sp]
0xc794: ldr x8, [x19]              ; manager vtable
0xc798: str x0, [sp]               ; value in handoff block +0
0xc79c: add x1, sp, #8             ; x1 -> {object, table}
0xc7a0: mov x2, sp                 ; x2 -> {value}
0xc7a8: ldr x8, [x8, #8]           ; manager vtable slot +8
0xc7ac: blr x8
```

This is direct static evidence that the registered object pointer `0x33e70` and table pointer `0x206b0` are carried together into service creation. Runtime invocation of the handler through that object was not traced.

---

## 3. `csrng` Object and Vtable

### 3.1 VERIFIED object-to-vtable binding

- `.data` init-array entry at `0x20018` contains `0x53f0`.
- Constructor `0x53f0` writes the `csrng` object's vtable pointer at `0x33e70`:

```text
0x5408: adr  x8, #0x33e60
0x5410: mov  x10, x8
0x5440: adrp x9, #0x21000
0x5444: ldr  x9, [x9, #0x1e8]      ; [0x211e8] = 0x20058
0x5448: ldr  x11, [x11, #0x1d8]    ; [0x211d8] = 0x20088
0x544c: ldr  x12, [x12, #0x1e0]    ; [0x211e0] = 0x200f0
0x5450: add  x9, x9, #0x10
0x5454: add  x12, x12, #0x10       ; x12 = 0x20100
0x5458: stp  x9, x10, [x8, #0x78]
0x545c: add  x9, x11, #0x10
0x5460: stp  x10, x12, [x8, #8]    ; [0x33e70] = 0x20100
```

The data qwords consumed by the constructor are `[0x211d0] = 0x20040`, `[0x211d8] = 0x20088`, `[0x211e0] = 0x200f0`, and `[0x211e8] = 0x20058`. The same constructor also writes `[0x33e60] = 0x20098` (`0x5468`), `[0x33ed0] = 0x20050` (`0x543c`, from `[0x211d0] + 0x10`), `[0x33ed8] = 0x20068`, and `[0x33ee0] = 0x33ed0` (`0x5458`). At `0x5460`, `stp x10, x12, [x8, #8]` writes `x10 = 0x33ed0` (updated by the pre-index store at `0x543c`) to `[0x33e68]` and `x12 = 0x20100` to `[0x33e70]`. Thus `[0x33e70] = 0x20100`. The inspected vtable `0x20100` entries are:

| Vtable slot | Flat VA | Function | Instruction evidence |
|---|---|---|---|
| `+0x00` | `0x20100` | `0x430` | `0x430: ret` |
| `+0x08` | `0x20108` | `0x430` | `0x430: ret` |
| `+0x10` | `0x20110` | `0x7d0` | `0x7d0: mov x0, xzr; 0x7d4: ret` |
| `+0x18` | `0x20118` | `0x7d0` | `0x7d0: mov x0, xzr; 0x7d4: ret` |
| `+0x20` | `0x20120` | `0x820` | `0x820: ldp x0, x1, [x1]; 0x824: b #0x10550` |

`0xc720` calls object vtable slot `0` at `0xc784`; for this object that is the no-op `0x430`. Helper `0x2010` calls object vtable slot `+0x20` at `0x2094`; for this object that is `0x820`, which tail-branches to backend `0x10550`. The data binding is verified; whether the live runtime request uses this exact object is statically inferred, not dynamically traced.

---

## 4. Command Dispatch in Handler `0x1ef0`

`[0x206b0] = 0x1ef0`. There is no direct `bl`/`b` call to `0x1ef0` anywhere in `.text`; the registered table entry at `0x206b0` points to it. Handler `0x1ef0` is the `csrng` service handler and contains the entire command-ID decision.

### 4.1 VERIFIED execution sequence

| Stage | Flat VA range | Instruction evidence | Verified result |
|---|---|---|---|
| Read request descriptor | `0x1f00..0x1f0c` | `ldp x8, x9, [x2]`; `subs x9, x9, #0x10`; `b.lo #0x1f54` | Descriptor is `{payload_ptr, size}` in `x2`; size below `0x10` is rejected. |
| Reject short request | `0x1f54..0x1f58` | `mov w0, #0x940a; movk w0, #1, lsl #16` | Returns `0x0001940a` (`0x1f54..0x1f58`). |
| Advance header | `0x1f10..0x1f14` | `add x10, x8, #0x10`; `stp x10, x9, [sp]` | Advances payload to `payload+0x10` and reduces size by `0x10`. |
| Check SFCI magic | `0x1f18..0x1f28` | `mov w10,#0x4653; movk w10,#0x4943,lsl #16`; `ldr w9,[x8]`; `cmp w9,w10`; `b.ne #0x1f6c` | Requires first dword `0x49434653` ("SFCI"). |
| Reject bad magic | `0x1f6c..0x1f70` | `mov w0, #0xa60a; movk w0, #1, lsl #16` | Returns `0x0001a60a`. |
| Read command ID and init state | `0x1f2c..0x1f34` | `ldr w8,[x8,#8]`; `mov x19,x1`; `str xzr,[x29,#0x18]` | Reads 32-bit command ID at header `+8`, saves handler `x1` (context object) in `x19`, and clears `out_slot` at `[x29,#0x18]`. |
| Accept command 0 | `0x1f38` | `cbz w8, #0x1f84` | Only command ID `0` is accepted. |
| Reject non-zero command ID | `0x1f3c..0x1f40` | `mov w0,#0xba0a; movk w0,#1,lsl #16` | Sets result code `0x0001ba0a`; this path continues through the shared result check and response construction (`0x1fb8`), not through a direct error return. |
| Call command-0 helper | `0x1f84..0x1f94` | `mov x1,x0`; `add x0,x29,#0x18`; `mov x3,sp`; `mov x2,x19`; `bl #0x2010` | Calls `0x2010(out_slot, service_obj, context_obj, advanced_payload_desc)`. |
| Result filter | `0x1f98..0x1fa0` (helper result entry), shared range check `0x1fa4..0x1fb4` (also reached from `0x1f4c`) | `and w8,w0,#0x1ff; cmp w8,#0xa; b.ne #0x1fb8`; if equal: `lsr w8,w0,#9; and w8,w8,#0x1ffc; sub w8,w8,#0x320; cmp w8,#0x64; b.lo #0x1f5c` | If `(w0 & 0x1ff) == 0xa` and `((w0 >> 9) & 0x1ffc) - 0x320` is unsigned `< 0x64`, returns `w0` unchanged through the common epilogue at `0x1f5c` without building an SFCO response; otherwise continues to `0x1fb8`. For the non-zero-command path, `0x1ba0a` takes `0x1f4c -> 0x1fa4` but fails the range check and continues to `0x1fb8`. |
| Build response | `0x1fb8..0x1fe4` | See section 7.1 | Writes SFCO header/result fields into `out_slot`, calls context vtable slot `+0x50`, and returns 0. |
| Null-output guard | `0x1fbc`, `0x1ffc..0x2004` | `cbz x8,#0x1ffc`; `cbnz w0,#0x1f5c`; `bl #0x78d0`; `udf #0` | Reached when `out_slot` is null: returns non-zero `w0` unchanged at `0x1f5c`; if `w0` is zero, calls `0x78d0` at `0x2000` and executes `udf #0` at `0x2004`. |

### 4.2 VERIFIED command-ID map

| Command ID | Handler action | Evidence |
|---:|---|---|
| `0x00000000` | Calls helper `0x2010` with the advanced payload descriptor; helper performs the output/backend path. | `0x1f38` -> `0x1f84..0x1f94` |
| `0x00000001..0xffffffff` | Sets result code `0x0001ba0a`; it is written into the SFCO response when an output slot exists (handler then returns 0), and returned directly when no output slot exists. No other command branch exists. | `0x1f3c..0x1f40`, `0x1f4c -> 0x1fa4 -> 0x1fb8`; only `cbz w8` command test is at `0x1f38` |

The registered table pointer `0x206b0` points to a single 8-byte entry (`0x1ef0`) immediately before the next registered table at `0x206b8` (for `spl:mig`, first entry `0x2180`); it is not a multi-entry per-command jump table. The command selection is the single `cbz` at `0x1f38`. No second or third `csrng` handler exists in the registered table or in this handler, so task step 3's "three handlers" cannot be populated; there is one handler path and one accepted command.

---

## 5. Helper `0x2010` Call Mechanics

The single direct callsite of `0x2010` is `0x1f94` in handler `0x1ef0`. The helper preserves `x0` as `out_slot` (`x19`), `x1` as the service object (`x21`), and `x2` as the context object (`x20`).

### 5.1 VERIFIED step sequence

| Step | Flat VA | Instruction evidence | Verified behavior |
|---|---|---|---|
| Load context vtable | `0x2024`, `0x2038..0x2040` | `ldr x8,[x2]`; `mov x0,x2`; `ldr x8,[x8]` | `x2` (`x20`) is a live object pointer; `x8` is its vtable. |
| Context slot `+0x00` | `0x202c`, `0x2044..0x2048` | `adrp x1,#0x21000`; `ldr x1,[x1,#0xf8]`; `blr x8` | Calls `context->vtable[0](context, [0x210f8], context, advanced_payload_desc)`. `[0x210f8] = 0x193f0`; `x3` still holds the advanced payload descriptor passed from handler `0x1ef0`. Non-zero return exits helper at `0x204c..0x2060`. |
| Context slot `+0x10` | `0x2064..0x2074` | `ldr x8,[x20]`; `add x1,sp,#0x10`; `ldr x8,[x8,#0x10]`; `blr x8` | Calls `context->vtable[+0x10](context, &sp+0x10)`. On zero return, `sp+0x10` holds a 16-byte descriptor. Non-zero return exits helper. |
| Service slot `+0x20` | `0x207c..0x2094` | `ldp x8,x9,[sp,#0x10]`; `stp x8,x9,[sp]`; `mov x1,sp`; `mov x0,x21`; `ldr x8,[x21]`; `ldr x8,[x8,#0x20]`; `blr x8` | Calls `service_obj->vtable[+0x20](service_obj, descriptor)`; this is the backend fill call. |
| Result filter | `0x2098..0x20b4` | `and w8,w0,#0x1ff; cmp w8,#0xa; b.ne #0x20b8`; if equal: `lsr/and/sub 0x320/cmp 0x64; b.lo #0x2050` | If `(w0 & 0x1ff) == 0xa` and `((w0 >> 9) & 0x1ffc) - 0x320` is unsigned `< 0x64`, branches to the common epilogue at `0x2050` and returns `w0` unchanged; otherwise continues to `0x20b8`. |
| Default error | `0x20b8..0x20bc` | `mov w21,#0x940a; movk w21,#1,lsl #16` | Initializes error return to `0x0001940a`. |
| Backend failure branch | `0x20c0..0x2100` | `cbz w0,#0x2118`; `ldr x8,[x20]`; `mov x1,sp`; `mov w2,#0x10`; `mov w3,w0`; `ldr x8,[x8,#0x48]`; `blr x8` | If backend result is non-zero, calls context slot `+0x48(context, zeroed sp, 0x10, result)`. If returned buffer size `[sp+8] >= 0x10`, writes `[sp]` to `*out_slot` and returns the original backend result; otherwise returns `0x0001940a`. |
| Backend success branch | `0x2118..0x2138` | `ldr x8,[x20]`; `mov x1,sp`; `mov x0,x20`; `stp xzr,xzr,[sp]`; `ldr x8,[x8,#0x28]`; `blr x8`; `ldr x8,[sp,#8]`; `subs x8,x8,#0x10`; `b.lo #0x2100` | Calls context slot `+0x28(context, &sp)` to obtain an output descriptor `{base, size}`; requires size `>= 0x10`, otherwise returns `0x0001940a`. |
| Commit output region | `0x213c..0x2160` | `ldr x9,[sp]`; `add x1,sp,#0x10`; `add x10,x9,#0x10`; `str x9,[x19]`; `stp x10,x8,[sp]`; `ldr x8,[x20]`; `ldr x8,[x8,#0x30]`; `blr x8` | Writes the base buffer pointer to `*out_slot`; stores the advanced descriptor `{base+0x10, size-0x10}` at `sp`; calls context slot `+0x30(context, x1=sp+0x10)` (the 16-byte region populated earlier by context slot `+0x10`); ignores the return value and returns `0`. |

### 5.2 Context/session vtable slots

The handler's `x1` is moved to `x19` at `0x1f30` and passed to `0x2010` as `x2`; helper `0x2010` treats it as an object pointer. Calls through that object's vtable are VERIFIED; the symbolic class name and the public method names are UNKNOWN. The observed slots are:

| Context vtable slot | Callsite | Arguments / return use | Verified handling |
|---|---|---|---|
| `+0x00` | `0x2048` | `(context, 0x193f0, context, advanced_payload_desc)` | Non-zero return propagates. Purpose not proven. |
| `+0x10` | `0x2074` | `(context, &sp+0x10)` | Produces 16-byte descriptor used as backend output descriptor. Purpose not proven. |
| `+0x28` | `0x212c` | `(context, &sp)` | Must return size `>= 0x10`; otherwise error `0x0001940a`. |
| `+0x30` | `0x215c` | `(context, &sp+0x10)` | `x1` points to the 16-byte region populated by context slot `+0x10` at `0x2068..0x2074`, not to the advanced descriptor stored at `sp` by `0x2150`. Return value is ignored by `0x2010`; helper still returns `0`. |
| `+0x48` | `0x20e4` | `(context, zeroed, 0x10, backend_result)` | Used on non-zero backend result; if the returned descriptor size is `>= 0x10`, writes its pointer to `*out_slot` and returns the original backend result; otherwise returns `0x0001940a`. |
| `+0x50` | `0x1fe4` | `(context)` after SFCO header write | Called by handler `0x1ef0`; return value ignored, handler returns `0`. |

`[0x210f8] = 0x193f0` is a unique `.data` qword reference to a `.rodata` descriptor at `0x193f0`:

```text
0x193f0: 10 00 10 00 00 01 00 00 00 00 06 00 00 00 00 00
```

Its field semantics are UNKNOWN; it is passed as the second argument of the first context-vtable call at `0x2048`.

---

## 6. Backend Chain `0x820 -> 0x10550 -> 0x10680`

### 6.1 VERIFIED descriptor unpack and bulk loop

`0x2010` calls the service object's vtable slot `+0x20`, which is `0x820` for object `0x33e70`:

```text
0x0820: ldp x0, x1, [x1]    ; unpack descriptor {buffer_ptr, size}
0x0824: b   #0x10550        ; tail-branch to bulk filler
```

`0x10550` receives `x0=buffer_ptr`, `x1=size`:

| Stage | Flat VA | Instruction evidence | Verified behavior |
|---|---|---|---|
| Zero-size fast path | `0x10550`, `0x10644..0x10648` | `cbz x1,#0x10644`; `mov w0,wzr; ret` | If size is 0, returns 0. |
| Chunk sizing | `0x10578..0x105bc` | `mov x23,xzr`; `mov w24,#0x10000`; `sub x8,x19,x23`; `cmp x8,#0x10000`; `csel x22,x8,x24,lo`; `mov x2,x22`; `bl #0x10680` | Calls `0x10680(0x34788, buffer+offset, min(remaining, 0x10000), 0, 0)`. |
| Success loop | `0x105c0`, `0x10590..0x10598` | `tbnz w0,#0,#0x10590`; `add x23,x23,#0x10,lsl #12` | Bit 0 set means success; advances offset by `0x10000` and exits when offset `>= size`. |
| Failure/refresh loop | `0x105c4..0x105ec` | `mov w8,#0x63`; `mov w26,w8`; `bl #0x14010`; `cmp w0,#3`; `sub w8,w26,#1`; `cbnz w26,#0x105d0` | Zeroes 32-byte stack buffer and calls `0x14010(sp, 0x20)`. On result `3`, retries with countdown; maximum 100 calls when every result is `3` (`w26 = 0x63..0`). |
| SMC failure return | `0x105f0`, `0x1064c..0x10660` | `cbnz w0,#0x1064c`; `mov w8,#0x1a`; `cmp w0,#0x63`; `orr w8,w8,w0,lsl #9`; `mov w9,#0xca1a`; `csel w0,w8,w9,lo` | Non-zero final status returns `0x1a` OR `(status << 9)` if `status < 0x63`, else `0xca1a`. |
| Apply 32-byte response | `0x105f4..0x10618` | `ldp x11,x10,[sp]`; `mov x3,x21`; `ldp x8,x9,[sp,#0x10]`; `str x11,[x3,#0xd0]!`; `stp x10,x8,[x21,#0xd8]`; `str x9,[x21,#0xe8]`; `bl #0x107f0` | Copies 32 bytes from the SMC response to `0x34788+0xd0..0xef` (the pre-index writeback makes `x3=0x34788+0xd0`), then calls `0x107f0(0x34788, 0x34788+0xc0, 0x34788+0xb0, 0x34788+0xd0)`. |
| Retry fill | `0x1061c..0x10638` | `str w25,[x21,#0x110]`; `bl #0x10680`; `b #0x10590` | Sets `[0x34788+0x110]=1`, calls `0x10680` again for the same chunk, and advances offset. The return value of this retry call is not tested before advancing. |

### 6.2 VERIFIED chunk generator `0x10680`

| Step | Flat VA | Instruction evidence | Verified behavior |
|---|---|---|---|
| Chunk-size rejection | `0x10680..0x1068c` | `cmp x2,#0x10,lsl #12`; `b.ls #0x10690`; `mov w0,wzr; ret` | Rejects sizes greater than `0x10000` and returns 0. |
| State-generation check | `0x106a8..0x106bc` | `ldr w8,[x0,#0x110]`; `mov w9,#0x7ffffff0`; `cmp w8,w9`; `b.le #0x106d8` | Compares the signed 32-bit value at `state+0x110` with `0x7ffffff0`; if signed greater, returns 0. |
| Seed clear | `0x106e4..0x106ec` | `str xzr,[x22,#0xd0]!`; `stp xzr,xzr,[x22,#0x10]`; `str xzr,[x22,#8]` | Zeroes 32 bytes at `state+0xd0..0xef`. |
| Optional external seed | `0x106f0..0x10714` | `cbz x4,#0x10718`; `bl #0x145f0`; `bl #0x107f0` | If `x4 != 0`, copies `x4` bytes from `x3` to `state+0xd0` and calls `0x107f0`; not taken from `0x10550`, which passes `x4=0`. |
| AES key schedule | `0x10718..0x1072c` | `add x1,x19,#0xc0`; `mov x0,x19`; `mov w2,#0x10`; `mov w3,#1`; `bl #0x12f50` | Expands a 16-byte value from `state+0xc0` into round-key material at `state+0..0xaf`. |
| Full 16-byte blocks | `0x10728..0x10768` | `and x23,x20,#0x1fff0`; loop: `add x0,x19,#0xb0`; `bl #0x10a80`; `bl #0x13040`; `add x24,x24,#0x10`; `cmp x24,x23` | For each 16-byte full block: increments the 16-byte value at `state+0xb0`, then calls `0x13040(state, dest, 0x10, state+0xb0, 0x10)` to produce 16 bytes. |
| Partial tail block | `0x1076c..0x107a4` | `cmp x23,x20`; `bl #0x10a80`; `bl #0x13040`; `add x0,x21,x23`; `and x2,x20,#0xf`; `bl #0x145f0` | Generates one full 16-byte block on the stack and copies only `size & 0xf` bytes to the destination. |
| State update and return | `0x107a8..0x107e0` | `bl #0x107f0`; `ldr w8,[x19,#0x110]`; `add w8,w8,#1`; `str w8,[x19,#0x110]`; `mov w0,#1` | Calls `0x107f0(state, +0xc0, +0xb0, +0xd0)`, increments `[state+0x110]`, and returns 1. |

`0x10a80` increments the 16-byte value at `state+0xb0` by adding 1 to byte `+0xf` and propagating carry toward `+0x0` (`+0xf` is treated as the least-significant byte; `0x10a80..0x10b7c`). This 16-byte value is later replaced by the state-update helper described in section 6.3, so it is not a standalone monotonic counter. `0x13040` loads the input block from `[x3]` and performs 10 `aese` rounds with 9 `aesmc` steps using the 16-byte values at `[x0]` and `[x0+0x10]` through `[x0+0x90]`, XORs the result with `[x0+0xa0]`, and stores a 16-byte block at `[x1]` (`0x13040..0x130c4`, 19 AES instructions plus final `eor`). `0x12f50` loads 16 bytes from `[x1]` and stores them at `[x0]`, expands them into round-key material using AES S-box/round-constant lookup tables addressed by `adr` at `0x12f5c` and `0x12f70`, and applies nine `aesimc` instructions to round keys when `w3` bit 0 is clear (`0x12fe8..0x13034`); the calls inspected in this path pass `w3=1`, so the decryption-schedule conversion is skipped (`0x12f50..0x13038`).

### 6.3 VERIFIED state-update helper `0x107f0`

`0x107f0(state, state+0xc0, state+0xb0, state+0xd0)` performs:

1. `0x10818`: calls `0x12f50(state, state+0xc0, 0x10, 1)`.
2. `0x10820`: calls `0x10a80(state+0xb0)`.
3. `0x10838`: calls `0x13040(state, state+0xf0, 0x10, state+0xb0, 0x10)`.
4. `0x10840`: calls `0x10a80(state+0xb0)` again.
5. `0x10858`: calls `0x13040(state, state+0x100, 0x10, state+0xb0, 0x10)`.
6. `0x1085c..0x10a58`: XORs all 32 bytes at `state+0xf0..0x10f` with the 32 bytes at `state+0xd0..0xef`, writing each result byte back to `state+0xf0..0x10f`.
7. `0x10a5c..0x10a6c`: copies the first 16 XOR-result bytes (`state+0xf0..0xff`) to `[x1]` (`state+0xc0..0xcf`) and the second 16 XOR-result bytes (`state+0x100..0x10f`) to `[x2]` (`state+0xb0..0xbf`).

The instructions and offsets are verified; the official cryptographic name of this update construction is not proven by the binary. Descriptive labels used in this section such as seed, key, counter, and state update refer to verified memory regions and data flow, not to officially named cryptographic roles.

### 6.4 VERIFIED `0x14010 -> 0x14340 -> svc #0x7f`

`0x14010` is called from `0x104dc` during state initialization and from `0x105dc` during the backend refresh path; those are its only two direct callsites. It builds an 8-qword (64-byte) request buffer on the stack (zeroing qwords 2..7 and writing the tag and size in qwords 0..1) and calls `0x14340`:

```text
0x14028: mov  w8, #6
0x1402c: movk w8, #0xc300, lsl #16  ; w8 = 0xc3000006
0x14030: mov  x0, sp
0x14034: stp  xzr, xzr, [sp, #0x30] ; zero qwords 6..7
0x14038: mov  x19, x1
0x1403c: stp  xzr, xzr, [sp, #0x20] ; zero qwords 4..5
0x14040: mov  x22, sp
0x14044: stp  xzr, xzr, [sp, #0x10] ; zero qwords 2..3
0x14048: stp  x8, x1, [sp]          ; request qword 0 = 0xc3000006, qword 1 = size
0x1404c: bl   #0x14340
0x14340: stp  x0, x1, [sp, #-0x10]!
0x14344: mov  x8, x0
0x14348: ldp  x0, x1, [x8]
0x1434c: ldp  x2, x3, [x8, #0x10]
0x14350: ldp  x4, x5, [x8, #0x20]
0x14354: ldp  x6, x7, [x8, #0x30]
0x14358: svc  #0x7f
```

`0x14340` reloads the request-buffer pointer at `0x1435c` and saves the returned `x0..x7` back at `0x14360..0x1436c`. `0x14010` reads the first returned qword at `[sp]` into `x21` and treats it as a status value; it copies `x19` bytes from `sp+8` to the caller buffer only if `x21` is zero and requested size is `<= 0x38` (`0x14050..0x1406c`). Both normal callsites pass size `0x20`, so the status-0 path copies 32 bytes. `svc #0x7f` occurs only once in `.text`, at `0x14358`.

### 6.5 VERIFIED runtime state initialization at startup

After the seven registration calls in the routine beginning at `0x440`, execution reaches `0x72c`:

```text
0x0720: adrp x19, #0x33000
0x0724: add  x19, x19, #0xed0
0x0728: mov  x0, x19
0x072c: bl   #0x5840
```

`0x5840` zeroes fields at `x0+0x18..x0+0x47` and branches to `0x10bc0` (`0x584c: b #0x10bc0`). On the success path of `0x10bc0`, `0x10c7c` calls `0x104b0` (the only direct call to `0x104b0`). `0x104b0`:

- Runs the same status-3 retry loop around `0x14010(sp, 0x20)` at `0x104dc` (`0x104c0..0x104ec`).
- On status 0, copies 32 bytes from the stack response to `0x34788+0xd0..0xef` (loads at `0x104f4` and `0x10500`; stores at `0x10514`, `0x10524`, and `0x10528`), zeros `0x34788+0xb0..0xcf` (stores at `0x10510`, `0x10518`, `0x10520`, and `0x1052c`), calls `0x107f0(0x34788, 0x34788+0xc0, 0x34788+0xb0, 0x34788+0xd0)` at `0x10530`, and writes `1` to `[0x34788+0x110]` at `0x1053c`.
- On a non-zero final status, calls `0x78d0` at `0x1054c`.

Thus the static code path shows 32 bytes from the `0x14010`/`svc #0x7f` response being placed at `0x34788+0xd0..0xef` and passed to `0x107f0` as the initial input material for global state `0x34788` (with `0x34788+0xb0..0xcf` zeroed first); whether that specific SMC request is a hardware entropy/RNG source remains INFERRED at best and UNKNOWN from the instructions alone.

---

## 7. Response Construction, Result Codes, and Sizes

### 7.1 VERIFIED SFCO response construction

At `0x1fb8..0x1fe8`:

```text
0x1fb8: ldr  x8, [x29, #0x18]        ; out_slot (cleared at 0x1f34; set by helper)
0x1fbc: cbz  x8, #0x1ffc
0x1fc0: mov  w9, #0x4653
0x1fc4: movk w9, #0x4f43, lsl #16    ; w9 = 0x4f434653 ("SFCO")
0x1fc8: str  w9, [x8]
0x1fcc: mov  w9, #0x3ed4
0x1fd0: movk w9, #0xbde3, lsl #16    ; w9 = 0xbde33ed4
0x1fd4: stp  w0, w9, [x8, #8]        ; +8 = result, +12 = 0xbde33ed4
0x1fd8: mov  x0, x19                 ; context object
0x1fdc: ldr  x8, [x19]
0x1fe0: ldr  x8, [x8, #0x50]         ; context vtable slot +0x50
0x1fe4: blr  x8
0x1fe8: mov  w0, wzr                 ; handler returns 0
```

The handler writes magic `0x4f434653` at response offset `+0`, the result at `+8`, and constant `0xbde33ed4` at `+12`; the instructions do not write bytes `+4..+7`, which remain whatever the context-provided output buffer contained. The `0xbde33ed4` constant is not assigned a meaning from binary evidence alone. This response path is shared: it is reached by command 0 when the helper result is not returned early by the range check, and by the non-zero command-ID path (`0x1f3c..0x1f50`). If `out_slot` is null (`0x1fbc`), `0x1ffc` returns a non-zero `w0` unchanged or calls `0x78d0` and executes `udf #0` when `w0` is zero.

### 7.2 VERIFIED result codes observed in the `csrng` path

| Result | Origin | Meaning from local instructions |
|---:|---|---|
| `0x0001940a` | `0x1f54`, `0x20b8`, `0x2100` | Request size `< 0x10`, context output region `< 0x10`, or failed error-response region `< 0x10`. |
| `0x0001a60a` | `0x1f6c` | Request header magic is not `0x49434653`. |
| `0x0001ba0a` | `0x1f3c` | Command ID is non-zero / unsupported. |
| `0x1a` OR `(status << 9)`, or `0xca1a` | `0x1064c..0x10660` | `0x14010` returned non-zero after the retry loop; encoded status unless `status >= 0x63`. |
| `0x0` | `0x1063c`, `0x10644`, `0x10688`, `0x106bc`, `0x1fe8`, `0x2160..0x2164` | Successful bulk-fill completion, zero-size backend fill, rejected chunk (`size > 0x10000` or signed `[state+0x110] > 0x7ffffff0`), successful handler/helper return. |
| `0x1` | `0x107c0` | Successful chunk generation; `0x10550` tests bit 0 of the return at `0x105c0`. |

The handler's `0x0001ba0a` command-ID error and helper errors such as `0x0001940a` follow the same rule: unless the result qualifies for the early-return range check, the value is passed to `0x1fb8`, written at SFCO offset `+8` when an output slot exists, and the handler returns 0; with a null output slot, a non-zero result is returned directly at `0x1ffc..0x1f5c`.

### 7.3 VERIFIED and UNKNOWN output-size handling

| Question | Finding | Evidence |
|---|---|---|
| Minimum request size | Rejected below `0x10` bytes. | `0x1f00..0x1f0c`, error at `0x1f54` |
| Minimum response header region | Helper requires context-provided response region size `>= 0x10`. | `0x20e8..0x20f0`, `0x2130..0x2138` |
| Requested output length | No fixed output length is hard-coded in `0x1ef0` or `0x2010`; `0x2010` copies the 16-byte descriptor returned by context slot `+0x10` to `sp` and passes it to backend slot `+0x20`, whose thunk `0x820` unpacks it as `{buffer_ptr, size}`. The size is supplied by the context object, not chosen by the handler. | `0x2064..0x2094`, `0x820..0x824` |
| Backend per-call chunk cap | `0x10680` rejects chunk sizes `> 0x10000`; `0x10550` passes at most `0x10000`. | `0x10680..0x1068c`, `0x105a8..0x105b8` |
| Total backend output cap | No total-size cap is present in `0x1ef0`, `0x2010`, or `0x10550`; `0x10550` loops over arbitrary `size` in `0x10000` chunks. | `0x10590..0x10598` loop; no upper-bound comparison on incoming `x1` besides zero check at `0x10550` |
| Backend state-generation check | `0x10680` returns 0 if the signed 32-bit value at `[0x34788+0x110]` is greater than `0x7ffffff0` (compare and `b.le` at `0x106b4..0x106b8`). | `0x106a8..0x106bc` |
| Client-visible total output limit | UNKNOWN. The context object's slot `+0x10` descriptor size and any framework-side limit are not inspected here. | `0x2010` obtains descriptor via indirect context vtable call `+0x10` at `0x2074`; implementation is outside the inspected handler/helper/backend path |
| Explicit handle/ACL/identity check | No explicit handle, ACL, or identity comparison occurs in `0x1ef0` or `0x2010`; the handler treats `x0`/`x1` as already-resolved objects and relies on external context/framework behavior. | `0x1f30`, `0x1f84..0x1f94`, `0x2024..0x2048`; no capability/handle compare in handler/helper |
| Meaning of output bytes | The binary evidence proves SFCO header fields in a 16-byte response region and a backend buffer fill through object vtable slot `+0x20`; it does not establish that the filled or returned bytes are keys, entropy, or random output. | `0x2010` backend call at `0x2094`; `0x1fb8..0x1fe8` response construction |

---

## 8. Findings Classification

### VERIFIED

1. `spl.kip1` is 69,908 bytes (`0x11114`), SHA-256 `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5`, from the HOS 23.6.0 `package2` chain in section 1; its title ID is `0100000000000028` and its KIP1 name is `spl`.
2. Corrected flat image `spl_mem_correct.bin` is 225,280 bytes (`0x37000`), SHA-256 `0b8e06c0434acc06a1fe6733422b1fc48cad0f64531785c9fb3d623861025d98`; the superseded `spl_uncomp.bin` differs in 17 bytes within offsets `0x0..0x14`.
3. `0x440` is reached through `0x88 -> 0x7c70 -> 0x7cc0`; it registers seven services through `0xc630`, and the `csrng` registration callsite is `0x4f4` with name `0x19145`, object `0x33e70`, table pointer `0x206b0`, and `w3=8`.
4. `[0x21090] = 0x206b0` and `[0x206b0] = 0x1ef0`; the `csrng` table holds a single 8-byte handler pointer immediately before the next registered table at `0x206b8`. `0xc630` stores the object/table pair at entry `+0x68`/`+0x70`, and `0xc720` (callsite `0xdc30`) carries that pair into service creation.
5. Constructor `0x53f0` (init-array entry `0x20018`) writes `[0x33e70] = 0x20100` (`0x5460`); the inspected vtable `0x20100` entries are `0x430`, `0x430`, `0x7d0`, `0x7d0`, and `0x820`, with `+0x20` = `0x820`.
6. Handler `0x1ef0` validates request size `>= 0x10`, advances by `0x10`, checks SFCI magic `0x49434653`, checks command ID `0` with `cbz` at `0x1f38`, accepts only command 0, and sets result code `0x1ba0a` for non-zero command IDs (returned via the shared response path when an output slot exists).
7. Command 0 calls helper `0x2010` at `0x1f94`; `0x2010` performs the context vtable calls at slots `+0x00`, `+0x10`, `+0x28`, `+0x30`, `+0x48`, and calls service object vtable slot `+0x20` at `0x2094`.
8. Service object slot `+0x20` resolves to `0x820`, which unpacks the descriptor and tail-branches to `0x10550`; `0x10550` calls `0x10680` in chunks of at most `0x10000`, and `0x10680` calls the verified AES block function `0x13040` and increment helper `0x10a80`.
9. On `0x10680` failure, `0x10550` calls `0x14010` with `(sp, 0x20)`, which reaches `0x14340` and executes `svc #0x7f` at `0x14358` with request tag `0xc3000006`; status-0 responses to size-`0x20` calls provide 32 bytes. Startup path `0x72c -> 0x5840 -> 0x10bc0 -> 0x104b0` uses the same call to copy 32 bytes into `0x34788+0xd0..0xef` before calling `0x107f0`.
10. Handler `0x1ef0` writes SFCO magic `0x4f434653` at output `+0`, result at `+8`, and constant `0xbde33ed4` at `+12`, calls context vtable slot `+0x50` at `0x1fe4`, and returns 0 when an output slot exists; if `out_slot` is null, `0x1fbc`/`0x1ffc` returns a non-zero result unchanged or calls `0x78d0` and traps on zero. No direct `bl`/`b` reference to `0x1ef0` exists.

### INFERRED

- The symbolic name `ProcessMessage` for the registered `csrng` handler `0x1ef0` is inferred from public service-layer convention. The local data chain verifies that registration pairs `"csrng"` with object `0x33e70`, table `0x206b0`, and handler `0x1ef0`, and that helper `0x2010` (called by `0x1ef0`) invokes vtable slot `+0x20` of handler `x0`; object `0x33e70` is initialized with vtable `0x20100`, whose `+0x20` slot is `0x820`. The symbolic name and runtime use on hardware are inferred, not documented or traced.
- Command 0 is a random-byte/generation request under the public `nn::spl::detail::IRandomInterface` naming (`GenerateRandomBytes` or `GetRandomBytes` in external documentation). The local binary proves a generic 16-byte-descriptor backend buffer fill, not the official method name.
- `0x10550`/`0x10680` form an AES-based counter-mode-like generator (AES `aese`/`aesmc` rounds and 16-byte counter increments are directly verified). The exact DRBG/PRNG construction name and cryptographic guarantees are not established from this binary alone.
- The `svc #0x7f` request with tag `0xc3000006` is consistent with a secure-monitor/SMC request carrying 32 bytes of seed material; calling that material "hardware entropy" or "hardware RNG output" is an inference, not an instruction-proven fact.
- `0xbde33ed4` matches the public interface ID associated with `nn::spl::detail::IRandomInterface` in external references; that semantic identification is not proven by the binary alone.

### UNKNOWN

- Symbolic class and method names for the service object (`0x33e70`, vtable `0x20100`) and for the context/session object passed as handler `x1` (vtable slots `+0x00`, `+0x10`, `+0x28`, `+0x30`, `+0x48`, and `+0x50`).
- What `.rodata` descriptor `0x193f0` means and why it is passed to context vtable slot `+0x00`.
- The official name and purpose of the generated bytes; whether the client output layout includes only the SFCO header fields in the 16-byte response region, the backend-filled descriptor region, or both is controlled by the unresolved context object.
- Whether any framework-level handle, ACL, identity, session-state, or total-output-length check occurs outside the inspected `csrng` handler/helper.
- Whether `0x14010`/`svc #0x7f` tag `0xc3000006` ultimately requests hardware entropy or another secure-monitor service.
- The full lifecycle of global state `0x34788` outside the inspected initialization and fill paths, including any runtime updates to state fields not reached by this analysis.
- Runtime behavior, concurrency, and whether the refresh path's ignored `0x10680` retry return at `0x10634` can leave a chunk unfilled in practice.

---

## 9. Counter-Evidence, Corrections, and Missing Artifacts

### Counter-evidence and corrections

1. **Superseded decompressed image:** 17 bytes differ between `spl_uncomp.bin` and the corrected image within offsets `0x0..0x14`; all addresses and instructions in this report were re-derived from `spl_mem_correct.bin`, not from the superseded image.
2. **No three-handler set:** the task asks to check three handlers, but the `csrng` table at `0x206b0` has one entry (`0x1ef0`) before the next registered table at `0x206b8` (for `spl:mig`, first entry `0x2180`), and `0x1ef0` accepts only command `0`. No second or third `csrng` handler was found; only one handler path can be audited.
3. **No explicit ACL/handle check in the decoded handler:** earlier draft language about ACL/session validation in `csrng` is not supported by `0x1ef0` or `0x2010`. Access control may exist in the external context/framework, but that code is not part of the evidence here.
4. **No total output-size cap in the decoded path:** the handler/helper checks only minimum sizes (`0x10`); `0x10680` caps individual chunks at `0x10000`, while `0x10550` loops over arbitrary total sizes. Earlier draft claims of strict upper bounds are withdrawn unless the unresolved context object is shown to enforce them.
5. **No direct callgraph edge to the handler:** `0x1ef0` has zero direct `bl`/`b` references in `.text`; the registered table entry points to it. The binding is from data/registration evidence, not a direct branch.
6. **Retry result is unchecked:** in the `0x10550` refresh path, `0x10634` calls `0x10680` again but `0x10638` immediately branches to `0x10590` without testing `w0`. This is an observed static control-flow fact; whether it matters at runtime is unproven and requires a harness.
7. **SMC retry bound:** both `0x10550` and `0x104b0` run a countdown loop around `0x14010`; when every call returns status `3`, the loop performs 100 calls (`w26/w19` values `0x63` through `0`). No runtime timing or status-3 source was tested.
8. **Constructor paired-store detail:** the pre-index store at `0x543c` advances `x10` to `0x33ed0`; the paired store at `0x5460` therefore writes `x10 = 0x33ed0` to `[0x33e68]` and `x12 = 0x20100` to `[0x33e70]`. The `csrng` object at `0x33e70` is the vtable-bearing object; `0x33e60` is a separate object receiving `0x20098` at `0x5468`.

### Missing artifacts and evidence gaps

- No debug symbols, PDB, DWARF, or official class/method name metadata for `spl.kip1`.
- No runtime trace or hardware test; all results are static disassembly and data inspection.
- No implementation of the context/session vtable slots (`+0x00`, `+0x10`, `+0x28`, `+0x30`, `+0x48`, `+0x50`) was inspected; those methods are reached indirectly through the caller-provided object.
- No official documentation or client code in the evidence chain to prove the method name `GenerateRandomBytes`/`GetRandomBytes` or the meaning of `0xbde33ed4` and `0x193f0`.
- No proof that `svc #0x7f` with tag `0xc3000006` is a hardware entropy request rather than another secure-monitor service.
- No exhaustive runtime-state audit of `0x34788` or tests of chunk-boundary, error-status, and ignored-retry branches on hardware.

No copyrighted KIP1 binary blobs are published in this report package; only hashes, disassembly excerpts, metadata, scripts, and JSON evidence are included.

---

## Final Verdict

**DISPATCH_DECODED**

## 5-Sentence Simple Summary

We extracted and hash-verified `spl.kip1` from HOS 23.6.0 and decompressed it into the flat image used for all addresses. We verified that the `spl` startup registers the `csrng` service with object `0x33e70` and handler table `0x206b0`, whose entry points to handler `0x1ef0`. Handler `0x1ef0` accepts only SFCI command `0`, calls helper `0x2010`, and sets result code `0x1ba0a` for every other command ID; helper `0x2010` drives the service object's vtable slot `+0x20` to `0x820 -> 0x10550 -> 0x10680`, after which the handler writes the SFCO fields in a 16-byte response region. The backend fills caller-supplied buffers in chunks of at most `0x10000` bytes using AES instructions and, when a fill fails, requests 32 bytes through `0x14010 -> 0x14340 -> svc #0x7f` with tag `0xc3000006` before retrying. Symbolic method names, ACL enforcement, total client output limits, and the semantic hardware-entropy attribution remain unproven, but the registration, command dispatch, backend call chain, and response path are fully decoded, so the verdict is **DISPATCH_DECODED**.
