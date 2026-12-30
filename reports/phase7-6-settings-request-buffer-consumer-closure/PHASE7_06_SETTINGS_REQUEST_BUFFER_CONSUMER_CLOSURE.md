# PHASE7_06 — Settings `set:sys` request-buffer and consumer closure (commands 3 and 4)

**Project Zero — Phase 7 Task 6.** Target: Horizon OS **23.6.0**, `0100000000000009` (`settings`), `main` (compressed NSO0).
Static analysis only. Own firmware dump. No console, emulator, runtime execution, malformed IPC or untrusted payload was used. No vulnerability, crash, exploit primitive or jailbreak is claimed.

## Verdict (top)

**CLOSED — the Phase 6 `set:sys` commands 3/4 candidate is refuted as a memory-safety concern.**

`set:sys` commands 3 and 4 are **getters**, not setters. They pass **no client scalar and no client pointer** to the consumer at `0x280F0`. The fixed `0x100`-byte copy writes a **server-owned global (`0x21C390`)** into a **framework-resolved buffer pointer** computed inside the decoded request-context object. The size `0x100` is a **handler constant**, not client data. The framework's own arithmetic (decoded below) requires the returned pointer to stay inside the framework's server-side buffer region and therefore bounds the 0x100-byte write; the pointer cannot be aimed at a client-chosen address.

| # | Question | Verdict |
|---|---|---|
| A | `set:sys` cmd 3 source provenance | **CLOSED** — source is server global `0x21C390`, a 0x100-byte cache of the `SystemVersion` file; no client bytes |
| B | `set:sys` cmd 4 source provenance | **CLOSED** — identical source and copy; only differs by not zeroing byte `+5` of the destination |
| C | Source and destination capacity | **CLOSED** — source exactly 0x100 bytes; destination bounded by framework arithmetic (`F70 ≤ P`, `P+0x100 ≤ F70+F78`); client cannot influence `P` or the size. *Detail: the store that initialises `F78` was not located → PARTIAL detail only* |
| D | Client reachability | **CLOSED at static/ACL level** — both web applets (`systemWeb`, `openWeb`) list `set:sys`; dispatcher accepts cmds 3/4; **runtime call reachability NOT TESTED (UNKNOWN)** |
| E | Persistent and downstream use | **CLOSED** — no client value reaches storage; only a server-side read-only cache is read then copied out; the returned record is modified only in the destination copy (cmd 3 zeroes `+5`) |

No client-controlled input reaches an unsafe operation; no consequence is demonstrated; no vulnerability is claimed.

**Scope limit:** this closure covers only `set:sys` commands 3 and 4. The **154 unresolved consumer bodies** of Phase 6 (and the other Settings commands) were not audited in this task and remain **UNRESOLVED** — no result here is generalised to them.

---

## 1. Artifact identity and method

| Item | Value |
|---|---|
| Artifact | `switch/Firmware_23.6.0/titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` |
| Compressed NSO0 size / SHA-256 | 293,878 bytes; `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` — **matches Phase 6 Task 5** |
| Flat decompressed NSO0 size / SHA-256 | 0xAD148 (708,936) bytes; `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` — **matches** |
| NSO0 build-id | `3fac10e68e9f03152f3fe54db6876ad88bfbb609` — read from NSO header bytes `0x40..0x53`; matches Phase 6 |
| `main.npdm` | 1,000 bytes; `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` |
| Section layout (flat image) | `.text 0x0–0x78FF4`, `.rodata 0x79000–0xA7468`, `.data 0xA8000–0xAD148`; BSS up to `0x226000` |
| Method | `lz4.block` decompression of the three NSO0 segments (offsets `0x109 / 0x35F42 / 0x45D77`, compressed sizes `0x35E39 / 0xFE35 / 0x1E7F`), flat image assembled and SHA-256 checked; Capstone 5.0.7 (AArch64) disassembly of the flat image. All addresses below are flat NSO0 VMAs (`.text` = 0x0). |

**Identity gate passed:** the SHA-256 of the binary used equals the Phase 6 Task 5 hash, so independent re-analysis is claimed for every address below; all were re-disassembled from these bytes.

Inputs read (report files, SHA-256 of the local copies):

| File | Bytes | SHA-256 (first 16) | Read |
|---|---:|---|---|
| `phase6-current-set/PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md` | 35,518 | `5616311a1a0dff56` | full |
| `phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md` | 51,686 | `0a453acf9b9c9f98` | full |
| `phase6-current-set/PHASE6_09_REPORT.md` | 71,275 | `7f1c9e1481e8f9e4` | full |
| `all-reports/website-reports/settings-unchecked-value-use/SETTINGS_UNCHECKED_VALUE_USE.md` | 14,690 | `3936834fe2331d5e` | full |
| `all-reports/website-reports/settings-value-range-internal/SETTINGS_VALUE_RANGE_INTERNAL.md` | 15,035 | `887e185cc106fc01` | full |
| `all-reports/website-reports/ipc-settings-dispatch/IPC_SETTINGS_DISPATCH.md` | 18,474 | `387970f73c74e9a6` | full |
| `all-reports/website-reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | 31,312 | `45a65b4523c71be1` | full |
| `all-reports/website-reports/ipc-cmif-descriptor-wire-layout-audit/IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md` | 16,958 | `d5edb210eaa7ccee` | full |
| `all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md` | 23,975 | `5a3e77cf6666c576` | full |

Binaries inspected: `settings` `main` (only), plus the 23.6.0 `main.npdm` files for `settings`, `systemWeb`, `openWeb`. No other module was disassembled.

The three general IPC reports (`IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md`, `IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md`, `IPC_COMMAND_AUTH_MAPPING.md`) cover other services or 23.0.0/23.5.0 applet ACLs; they contain no `set:sys` cmd 3/4 instruction claims and no contradiction to this report. `IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` and the wire-layout audit both leave all request-context vtable bodies UNKNOWN; this task decodes them for `set:sys`.

---

## 2. Dispatch confirmation (cmd 3 → 0x2F3D0, cmd 4 → 0x2F540)

`set:sys` ProcessMessage wrapper is `0x2EA20`; inner dispatcher `0x2EB30`:

- `0x2EB30: cmp w4,#0x150`; `0x2EB48: ldrb w11,[x9,x8]` (byte table at `0x8873C`); `0x2EB4C: add x10,x10,x11,lsl #2` (B table at `0x2EB54`); `0x2EB50: br x10`.
- Command 3: byte `[0x8873C+3] = 5` → B instruction at `0x2EB54+0x14 = 0x2EB68` → **0x2F3D0**.
- Command 4: byte `[0x8873C+4] = 106` → B instruction at `0x2EB54+0x1A8 = 0x2ECFC` → **0x2F540**.

Handler calling convention (from `0x2EA20..0x2EA78`): the wrapper copies the raw message pair to `[sp]`, reduces it by the 0x10 CMIF header (`x3 = payload descriptor {ptr+0x10, size−0x10}`), and calls the inner dispatcher with `x0 = &out-slot`, `x1 = service impl object`, `x2 = request-context object`, `x3 = payload descriptor`. The handler receives:

- `x0` = out-slot pointer (written by the handler with the output-buffer base pointer),
- `x1` = service impl object (vtable **0xA86E8**),
- `x2` = request-context object (vtable **0xAB680**),
- `x3` = payload descriptor (not read by cmd 3/4 handlers at all).

Both handlers load their static command-metadata record from the table at `0xAC388 + 8*cmd`:

| cmd | data cell | metadata record | bytes (34) |
|---:|---|---|---|
| 3 | `0xAC3A0` | `0x892A0` | `10 00 10 00 00 01 00 00 00 00 1a 00 …` |
| 4 | `0xAC3A8` | `0x892C2` | `10 00 10 00 00 01 00 00 00 00 1a 00 …` (identical) |

So both commands declare the same message layout: one buffer descriptor (flags byte `0x1A`), an output-object size `0x10` (record u16 at `+2`, used by `vtable+0x28`), and a `0x10` field at record `+0` (used to compute the inline-descriptor base `ctx+0x80`; it implies a minimum message data size of `0x20` in `0x6B650`).

---

## 3. Cmd 3 trace — handler `0x2F3D0`

Disassembly facts (`0x2F3D0–0x2F538`):

1. `0x2F3E4: mov w8,#0x100`; `0x2F3F0: stp xzr,x8,[sp,#0x10]` → local descriptor `{ptr = 0, size = 0x100}` at `sp+0x10`.
2. `0x2F3F4–0x2F40C`: `x8=[x2]` (ctx vtable), `x1=[0xAC3A0]=0x892A0`, `x0=x2`, `bl [x8]` → `ctx->vtable[0](ctx, &metadata_0x892A0)`. Non-zero result → return it. (vtable+0 = **0x6B650**, §5.)
3. `0x2F428–0x2F438`: `x1=sp+0x10`, `x0=x2`, `bl [x8+0x10]` → `ctx->vtable[+0x10](ctx, &{0,0x100})`. Non-zero result → return it. (vtable+0x10 = **0x6B940**, §5.)
4. `0x2F440–0x2F450`: `x8=[x21]`, `x1=[sp+0x10]` (the pointer just returned), `x0=x21`, `bl [x8+0x38]`. The impl vtable is `0xA86E8`; `[0xA86E8+0x38] = 0x26C10`:
   - `0x26C10: mov x0,x1` ; `0x26C14: mov w1,#1` ; `0x26C18: b 0x280F0`.
   → **0x280F0(ptr, 1)**.
5. Result filtering (`0x2F454–0x2F4D0`): a result whose `(w0 & 0x1FF) == 0xA` and `((w0>>9)&0x1FFC)` ∈ `[0x320,0x383]` (settings error range 800–899) is propagated unchanged. Any other non-zero result: `ctx->vtable[+0x48](ctx, &{0,0}, 0x10, w3=w0)` builds an error reply; if its returned size ≥ 0x10, the reply base pointer is stored to the out-slot; the handler returns the original error. Zero → step 6.
6. Success (`0x2F4D4–0x2F51C`): `ctx->vtable[+0x28](ctx, &{0,0})` → `{reply_ptr, size}`; if `size < 0x10` → returns `0x1940A`; stores `reply_ptr` to the out-slot; calls `ctx->vtable[+0x30](ctx, {reply_ptr+0x10, size−0x10})`; returns 0.

**No branch reads `x3` (the raw request payload) or any client scalar.** The only value crossing from the handler into the consumer is the pointer `[sp+0x10]` produced by vtable `+0x10`.

## 4. Cmd 4 trace — handler `0x2F540`

Identical shape (`0x2F540–0x2F6A4`), with two differences:

1. metadata record loaded from `[0xAC3A8] = 0x892C2` (`0x2F55C`, `0x2F578`), byte-identical to cmd 3's record;
2. impl vtable slot `+0x40` (`0x2F5BC`) → `[0xA86E8+0x40] = 0x26C20`:
   - `0x26C20: mov x0,x1` ; `0x26C24: mov w1,#2` ; `0x26C28: b 0x280F0`.
   → **0x280F0(ptr, 2)**.

All other checks/error paths are the same (assembly is instruction-for-instruction a copy with the two operands above changed).

## 5. Consumer `0x280F0` — the "source" is a server global, not client data

`0x280F0(x0 = pointer, w1 = item 1|2)`:

- `0x2810C: cbz x0, 0x28280` → null → returns `0x8EA69`.
- `0x28118: ldrb w8,[0x21C308]`; `0x28120: tbz w8,#0,0x2815C` → if cache-initialised flag is **clear**, run the init path, then fall back to `0x28124`.
- `0x28124–0x28134`: `x1 = 0x21C390`, `x0 = x19` (pointer), `w2 = 0x100`, `bl 0x71270`. `0x71270` is `b 0x767C0`, a `memcpy(dst = x0, src = x1, n = x2)` (loads from `x1`, stores to `x0`). **Copies the 0x100-byte global `0x21C390` into `x0`.**
- `0x28138: cmp w20,#1`; `0x2813C: b.ne 0x28228`:
  - item 1 (cmd 3): `0x28144: strb wzr,[x19,#5]` → zeroes byte `+5` of the destination copy; returns 0.
  - item 2 (cmd 4): `0x28228` → returns 0 (no byte change).
- Init path (`0x2815C–0x28278`, taken only when the flag is clear): `0x5F8C0` / `0x5F940` with key `0x0100000000000809`; `0x48490` builds a path with `"%s:/%s"` (`0x794F6`) from `"SystemVersion"` (`0x885F4`) and `"file"` (`0x79762`); `0x4C6D0` opens, `0x4C330(handle, 0, 0x21C390, 0x100)` is called with the 0x100-byte global (read direction inferred from the open/read/close sequence), `0x4C300` closes; `0x28278: strb 1,[0x21C308]`, then branches back to `0x28124`.
  - `0x28174–0x2817C` rejects a returned value > `0x80` (returns `0x8EA69 + 0x800 = 0x8F269`).
- Global references (verified by scanning all `adrp` pairs): `0x21C390` is referenced at exactly **two** sites, `0x28128` and `0x28248`, both inside `0x280F0`. No other writer/reader exists in this binary.
- The global occupies `0x21C390..0x21C48F`; `0x21C490` is the next global (the server manager object, vtable `0xA96B0`). So the source object is exactly 0x100 bytes.

**Provenance:** the 0x100 bytes come from the server's own file `"SystemVersion:/file"` (cached in `0x21C390`). Nothing written by a client enters `0x280F0`. The `item` selector is a compile-time constant of the handler thunk (`w1 = 1` or `2`), not a client value.

---

## 6. Request-context object and vtable decode (Phase 4)

The request context is built on the stack at **`0x6A780`** (called from `0x6A9F0`, the CMIF message dispatcher reached from `0x6C480`/`0x6CB80`/`0x6CBA0`; the call into the server's ProcessMessage is `0x6A870: blr x8` with `x0=[x22]`, `x1=sp+0x10` = context, `x2=sp` = message descriptor).

Context object (`C = sp+0x10` in `0x6A780`):

| Offset | Content | Source |
|---|---|---|
| `+0x00` | vtable = `0xAB680` | `0x6A810: str x9,[sp,#0x10]`, `x9 = [0xACC18]+0x10 = 0xAB670+0x10` |
| `+0x08` | ptr to subobject `{0xAB640, x23}` at `x29−0x38` | `0x6A800`/`0x6A804` |
| `+0x10` | ptr to parsed HIPC MessageInfo (built by `0x506B0` from the raw message at `0x6A7CC`) | `0x6A800` |
| `+0x38` | thread-local region pointer (`mrs tpidrro_el0` via `0x6E5F0`) | `0x6A7F4: stp x21,x20,[sp,#0x48]` |
| `+0x40` | `0x100` (constructor argument) | same store |
| `+0x70`/`+0x78` | `[request/session object +0x50]` / `[+0x58]` | `0x6A80C: ldp x8,x10,[x19,#0x50]`; `0x6A814: stp x8,x10,[sp,#0x80]` |
| `+0x80` | computed pointer into raw message's inline-descriptor area | set by `vtable[0]` at `0x6B670` |
| `+0x88` | descriptor counter | `0x6B900` |
| `+0x8C…` | 32-bit presence bitmask | `0x6B650` (`x2 = ctx+0x8C`) |

Vtable **`0xAB680`** (from `0xAB670` entries `+0x10…`; all entries re-read from the flat image):

| Slot | Function | Role (decoded from code) |
|---|---|---|
| `+0x00` | `0x6B650` | Validate/bind the static 34-byte command-metadata record against the actual HIPC message descriptor counts (`MessageInfo +8…+0xE`), copy the record into `ctx+0x48..0x69`, compute `ctx+0x80`, write presence mask `ctx+0x8C`; errors `0x3480B` (mismatch), `0x20B`. |
| `+0x08` | `0x6B920` | Reads one qword from a table indexed by `MessageInfo+0x1A` and returns it through `*x1`. Not used by cmds 3/4. |
| `+0x10` | `0x6B940` | **Get declared buffer** — see below. |
| `+0x18` | `0x6BBA0` | unused by cmds 3/4 |
| `+0x20` | `0x6A9E0` | returns constant `0x20B` |
| `+0x28` | `0x6BCB0` | Builds the CMIF reply header in the TLS area (`ctx+0x38`), returns `{ptr, size = record[2] = 0x10}` through `*x1`. Caller requires size ≥ 0x10 (matches). |
| `+0x30` | `0x6BDF0` | Writes the output/handle descriptor entries into the reply area (uses `ctx+0x4D` count, flags at `ctx+0x52`, mask `ctx+0x8C`, base `ctx+0x38`). |
| `+0x38` | `0x6BED0` | Handle/domain-object collection; not used by cmds 3/4. |
| `+0x40` | `0x6BFB0` | Appends handle descriptor entries to the reply; not used by cmds 3/4. |
| `+0x48` | `0x6C0A0` | Error reply builder: writes reply header with result code `w3` and a min 0x10 payload, returns `{ptr,size}` via `x1`. Called on non-settings error result (handler). |

### 6.1 `vtable+0x10` = `0x6B940` — the decoded contract

Input: `x0 = ctx`, `x1 = descriptor {qword0 = out pointer, qword1 = requested size}`. (Handler sets `qword0 = 0`, `qword1 = 0x100`.)

```
0x6B940  ldp  x9,x10,[x0,#0x70]      ; x9 = F70 = ctx+0x70, x10 = F78 = ctx+0x78
0x6B944  w8 = 0x11A0B                ; error "buffer too small / overflow"
0x6B94C  w11 = [x0,#0x4D]            ; number of declared buffer descriptors (= record[5] = 1)
0x6B950  x10 = x10 + x9              ; X = F70 + F78
0x6B954  cbz w11, 0x6BB90            ; no descriptor → return (X < F70) ? 0x11A0B : 0
```

Loop over the single descriptor (`i=0`, flags byte `w5 = [ctx+0x52+i] = 0x1A`, presence bit from `ctx+0x8C`):

- `0x6BA04`: presence bit for i in `ctx+0x8C` → bit 0 (cleared by `0x6B650` for flag bit3).
- `0x6BA14 tbz w6,#0, 0x6BAA0` → taken.
- `0x6BAA0 tbnz w5,#0, 0x6B994` → not taken (`w5 = 0x1A`).
- `0x6BAA4 tbz w5,#1, 0x6B9F0` → not taken (bit1 set).
- `0x6BAA8 tbnz w5,#4, 0x6BB48` → **taken** (bit4 set).

```
0x6BB48  ldr  x6,[x1]               ; requested size = qword1 = 0x100 (handler constant)
0x6BB4C  subs x6,x10,x6             ; x6 = X - 0x100
0x6BB50  b.hs 0x6BAC4               ; if no borrow (X >= 0x100) continue, else w4=0 (failure)
0x6BAC4  and  x10,x6,#~0xF          ; P = (X - 0x100) & ~0xF
0x6BAC8  stur x10,[x1,#-8]          ; descriptor.qword0 = P   (x1 was advanced by +8 at 0x6B97C)
...
0x6BB64  cmp  x9,x10                ; compare F70 with P (x10 now holds P)
0x6BB6C  csel w9,w8,wzr,hi          ; if F70 > P → error 0x11A0B, else 0
0x6BB70  tst  w4,#1 ; 0x6BB74 csel  ; propagate failure
0x6BB78  tst  w17,#1 ; 0x6BB84 csel w0 = 0x3480B if the "validated" flag is clear
```

So, **mechanically**:

- `X = F70 + F78`; requires `X ≥ 0x100` (no borrow);
- `P = (X − 0x100) & ~0xF`; stores `P` into the descriptor's first qword;
- requires `P ≥ F70` at completion (otherwise `0x11A0B`); requires the `0x6B650` validation flag;
- leaves the descriptor's second qword at `0x100` (the caller's requested size).

**Consequences proven from the arithmetic:**

- If the method returns success, then `F70 ≤ P` and `P + 0x100 ≤ X = F70 + F78`. Therefore **the 0x100-byte write `[P, P+0x100)` is contained in `[F70, F70+F78)`**, and success implies `F78 ≥ 0x100`.
- The method never reads a pointer or size from the raw client message for this descriptor. The only client-controlled aspect is whether the incoming HIPC message carries the descriptor count/type declared by the metadata record (checked by `vtable[0]` → `0x6B650`; mismatch → `0x3480B`).
- The 0x100 size is the handler constant; it is not the client's value and cannot be enlarged by the client.

**What `F70`/`F78` are (bounded result):**

- `ctx+0x70`/`ctx+0x78` are copied at `0x6A80C`/`0x6A814` from `[request/session object +0x50]` and `[+0x58]`.
- In the dispatcher path, `[object+0x50]` is set at **`0x6C6F4: str x8,[x25,#0x50]`**, where `x8 = [x29,#0x18]` is the return value of `[manager]->vtable+0x48` (manager vtable `0xA96B0`, slot `+0x48 = 0x44930`). That function returns `pool_base + idx*0x200` from the pool at `[manager+0x9C18]`; the companion manager slot `+0x40 = 0x44920` returns the constant **`0x200`** (slot size). So **`F70` is a pointer to a framework-owned 0x200-byte pool slot**, not a client pointer.
- **The store that initialises `[object+0x58]` (`F78`) was not found** in the analysed dispatch path (`0x6C480–0x6C840`, `0x6CAE0–0x6CC80`, `0x6B510–0x6B650`). `F78` is therefore **UNKNOWN as to its writer/value** (plausibly 0x200 to match the slot, but not proven). The bounds conclusion above does not depend on its value: on success, `F78 ≥ 0x100` follows from `P ≥ F70`.

**Classification requested in Phase 4:** method `+0x10` returns a **server-owned framework buffer pointer** (a slice at the top of a framework pool slot), not a raw client pointer and not a client-chosen mapped address. Its capacity check is the framework arithmetic above.

### 6.2 Other ctx methods used by the two handlers (summary)

- **`+0x00 = 0x6B650`** (`ctx, &record`): reads `record[0]` (u16 0x10) → computes `ctx+0x80 = msgbuf + ((rec0+0x11)&~1) + M[0x21]*4`; iterates `record[8]` and `record[5]` flag arrays, compares counts to `MessageInfo+8,+9,+0xA,+0xB,+0xC,+0xD,+0xE`; requires `MessageInfo+0x10 ≥ ((0x20)+x17+3)&~3`; copies `record[0..33]` to `ctx+0x48..0x69`; returns `0x3480B` or `0x20B`.
- **`+0x28 = 0x6BCB0`** (`ctx, &out`): iterates counts, builds a CMIF reply header at `ctx+0x38` (`mrs tpidrro_el0`), computes `out.ptr = align16(TLS + [ctx+0x2F]*4 + 0x10)` and `out.size = u16 at ctx+0x4A = record[2] = 0x10`; returns `{ptr, 0x10}`.
- **`+0x30 = 0x6BDF0`** (`ctx, &desc`): walks `ctx+0x4D` descriptor flags at `ctx+0x52` and writes descriptor words into the reply area (`ctx+0x38` base, e.g. `str w?, [x10, w17]`).
- **`+0x40 = 0x6BFB0`** (`ctx, &arr`): walks `ctx+0x51` handle entries at `ctx+0x62`, appends handle slots into the reply area. Not hit by cmds 3/4 (count from record[9]? = 0).
- **`+0x48 = 0x6C0A0`** (`ctx, &out, w2=0x10, w3=result`): error-reply builder; builds a reply header of `((w2+3)&~3)+0x10` bytes in the TLS buffer, writes `w3` as result, returns `{ptr, size}`; called by the handler only when the consumer returned a non-settings error.

None of these methods reads client payload bytes for cmds 3/4.

---

## 7. Source/destination capacity table

| Item | Value | Status |
|---|---|---|
| Copy source | global `0x21C390`, exactly 0x100 bytes (`0x21C390..0x21C48F`, next object starts `0x21C490`) | VERIFIED |
| Source content origin | `"SystemVersion:/file"` via `0x5F940`/`0x48490`/`0x4C6D0`/`0x4C330(…, 0x100)`; cached once with flag `0x21C308` | VERIFIED |
| Source written by client? | No — only `0x280F0` writes `0x21C390` (from the file); xrefs: 2 | VERIFIED |
| Copy operation | `0x28134 bl 0x71270(dst=x0, src=0x21C390, n=0x100)`; `0x71270→0x767C0` confirmed `memcpy` direction | VERIFIED |
| Requested destination size | `0x100` hard-coded in each handler (`0x2F3E4`, `0x2F554`); stored at `desc.qword1` | VERIFIED |
| Destination pointer | `P = (F70+F78−0x100)&~0xF` from `vtable+0x10 (0x6B940)` | VERIFIED |
| Bounds check | `F70+F78 ≥ 0x100` (no borrow) **and** `P ≥ F70` on success ⇒ `[P,P+0x100) ⊂ [F70,F70+F78)`; success ⇒ `F78 ≥ 0x100` | VERIFIED (from code arithmetic) |
| `F70` origin | framework pool slot pointer: manager vtable `+0x48=0x44930` returns `pool+idx*0x200`; `+0x40=0x44920` returns slot size 0x200; stored `0x6C6F4` | VERIFIED |
| `F78` origin | copied from `[request obj+0x58]`; store not found; value UNKNOWN | PARTIAL |
| Client influence on `P` or size | none; client only supplies message descriptor presence/type, checked by `0x6B650` | VERIFIED |
| Consumer null check | `0x2810C cbz x0 → 0x8EA69` | VERIFIED |
| Direction | server → buffer (getter); no client data written into server state | VERIFIED |

---

## 8. Caller control and ACL analysis

- `set:sys` is hosted by the `settings` server (`main.npdm` `6955d6…`, service_host `set`, `set:cal`, `set:fd`, `set:sys`) — Phase 6 and re-checked token presence.
- 23.6.0 `systemWeb/main.npdm` (SHA-256 `821cf8f8…a83e608`) and `openWeb/main.npdm` (`9f12be45…8f5fc1a1`) both contain the service_access strings `set` and `set:sys` (verified by parsing the NPDM strings; no `set:cal`/`set:fd`). No per-command privilege check exists in the dispatcher or handlers (Phase 6 verified; not contradicted here): authorization is ACL-at-open + command range.
- Command IDs 3 and 4 are accepted by the `set:sys` dispatcher (verified in §2), so a client that holds `set:sys` may reach the handlers.
- **Not proven:** that any retail applet code actually issues cmd 3/4, or any runtime call success. No client builder for cmd 3/4 was audited here. Runtime reachability = **UNKNOWN**.
- Even if reached: these commands carry no client scalar and no client pointer; the client merely receives the system's own 0x100-byte version blob (byte `+5` cleared for cmd 3). Consequence: no memory-safety or privilege effect is shown.

---

## 9. Persistence and downstream-reader analysis

- No persistent state is written by cmd 3 or cmd 4. The consumer only **reads** the server-side cache `0x21C390` (itself loaded from the `SystemVersion` file) and copies it to the framework buffer. The only byte modification is `strb wzr,[x19,#5]` on the destination copy for item 1.
- Downstream readers of `0x21C390`: only `0x280F0` (two xrefs, both inside it). Readers of the `SystemVersion` file in other modules were not audited (not needed for the client-data question).
- `"Rebootless"` (adjacent string `0x88602`) belongs to a separate routine at `0x28400` that reads `"Rebootless:/version"` into global `0x21C350` (0x40 bytes); it is **not** used by `0x280F0` and was not audited further.
- Because the client supplies no value, "attacker-controlled value persists and is later used by a privileged reader" does **not** apply to cmds 3/4.
- Bounded cross-module string scan (added): all 75 decompressible 23.6.0 `titles/**/main` NSO0 images were LZ4-decompressed and searched. The string `SystemVersion` occurs in `settings` (1), `ns` (1), `nim` (1), `miiEdit` (1), `LibAppletOff` (3), `systemWeb` (3), `openWeb` (3). The file path is built with the generic `"%s:/%s"` template, so a search cannot key on `SystemVersion:/file`; whether any of these are readers of the same file was not disassembled (UNKNOWN).

---

## 10. Corrections to Phase 6 and earlier Settings reports

1. **`PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md` §3.1, §7 (candidate C1)** described cmds 3/4 as setters that "write a fixed 0x100 bytes to a pointer returned by an undecoded framework method" and treated the pointer as unchecked destination. **Correction:** the consumer copies a 0x100-byte server global (`0x21C390`) **into** the framework buffer — this is a getter. No client value (and no client scalar) is passed to `0x280F0`.
2. **`SETTINGS_VALUE_RANGE_INTERNAL.md` §3 / `SETTINGS_UNCHECKED_VALUE_USE.md` Path 3** say the consumer "fails to range-check what the Phase 6 report said was client input" and list only the null check (`0x8EA69`). **Correction:** the input to `0x280F0` is server data; and the only checks before it are the framework's own (method `+0x10`: `0x11A0B`, `0x3480B`), not a range check of a client value (there is none).
3. **"The request-context vtable bodies (`+0x10`, `+0x28`, `+0x30`, `+0x40`, `+0x48`) were not decoded" (Phase 6 §9, PHASE6_07)** — **now decoded for `set:sys`**: vtable `0xAB680`; `+0x10 = 0x6B940`, `+0x28 = 0x6BCB0`, `+0x30 = 0x6BDF0`, `+0x40 = 0x6BFB0`, `+0x48 = 0x6C0A0`, `+0x00 = 0x6B650`. Contract: §6.
4. **"The handler drops the returned size"** (Phase 6 §7 C1): true — but this is by design. Method `+0x10` writes only the pointer; the requested size (`0x100`) is the handler constant and stays in the descriptor; the size validation is performed inside `0x6B940` (`0x11A0B` and `P ≥ F70`).
5. **"The pointer provenance/size is unresolved; the framework method may return a client pointer / mapped descriptor"** — corrected: `+0x10` derives the pointer from server-side context state (`ctx+0x70/+0x78` ← request object `+0x50/+0x58`, where `+0x50` is a framework pool slot pointer written at `0x6C6F4` from `0x44930`, slot size 0x200 per `0x44920`); no client pointer is read from the message for this descriptor type.
6. **Phase 6 note "several setters store client values without semantic range checks"** is not affected by this result and must not be generalised to cmd 3/4: these two commands do not store client values at all.
7. **`PHASE6_07` matrix rows for `set:sys` ("descriptor source / shape UNKNOWN")** — partially updated for cmds 3/4: 1 declared buffer descriptor, metadata record flags `0x1A`, pointer resolved by `0x6B940` from server state; other `set:sys` commands not re-audited.
8. **Earlier wording "`set:sys` cmd 3 has an unchecked setting value passed to the setter"** — unsupported; the only value is a fixed `0x100` requested size and a server buffer pointer.
9. **`IPC_SETTINGS_DISPATCH.md` (earlier Settings report)** — its 2026-12-28 correction header already states that of `set:cal`/`set:fd`/`set:sys` only `set:fd` takes a value from the caller and "the other two only fill an output buffer"; the body's "Handler 3: set:sys cmd 3" block still says the value is "passed directly to the internal setter function ... without any range validation". The body text is superseded: there is no client value and no setter; the handler fills a framework buffer from server global `0x21C390` (this report §3–§5).

---

## 11. Evidence table

| Item | Address / value | Evidence |
|---|---|---|
| `set:sys` ProcessMessage | `0x2EA20` | disasm; `[0xA95B8]=0x2EA20`; registration at `0x28C00–0x28C34` |
| dispatch byte table / B table | `0x8873C` / `0x2EB54`, max `0x150` | `0x2EB30–0x2EB54` |
| cmd 3 B entry → handler | idx 5 → `0x2EB68` → `0x2F3D0` | decoded B immediate |
| cmd 4 B entry → handler | idx 106 → `0x2ECFC` → `0x2F540` | decoded B immediate |
| metadata table base | `0xAC388 + 8*cmd` (cmd0→`0xAC388`=0x8923A) | handler 0x2EF00 loads `[0xAC388]`; cmd3 `0xAC3A0`; cmd4 `0xAC3A8` |
| metadata record cmd 3 | `0x892A0` (34 B; `10 00 10 00 00 01 00 00 00 00 1a …`) | bytes read from flat image |
| metadata record cmd 4 | `0x892C2` (identical bytes) | bytes read |
| handler cmd3 descriptor init | `0x2F3E4 mov w8,#0x100`; `0x2F3F0 stp xzr,x8,[sp,#0x10]` | disasm |
| handler cmd3 vtable calls | `0x2F408` (`+0`), `0x2F434` (`+0x10`), `0x2F44C` (`+0x38`) | disasm |
| handler cmd4 vtable calls | `0x2F578` (`+0`), `0x2F5A4` (`+0x10`), `0x2F5BC` (`+0x40`) | disasm |
| impl vtable | `0xA86E8` (`[0xAC118]+0x10 = 0xA86D8+0x10`) | data; `0x26B30` constructor |
| impl thunks | `0x26C10` (+0x38) → w1=1; `0x26C20` (+0x40) → w1=2; both `b 0x280F0` | disasm |
| consumer | `0x280F0`: null→`0x8EA69`; memcpy `0x28134`; `cmp w20,#1` `0x28138`; `strb wzr,[x19,#5]` `0x28144` | disasm |
| memcpy helper | `0x71270` → `0x767C0` (`dst=x0, src=x1, n=x2`) | disasm |
| source global | `0x21C390`, 0x100 bytes; xrefs `0x28128`, `0x28248` only | `adrp` scan |
| source origin strings | `0x885F4 "SystemVersion"`, `0x79762 "file"`, `0x794F6 "%s:/%s"` | bytes |
| source origin APIs | `0x5F8C0`, `0x5F940`, `0x48490`, `0x4C6D0` (open), `0x4C330` (0x100 at `0x21C390`; direction inferred), `0x4C300` (close) | disasm |
| init flag | `0x21C308` bit0 | `0x28118`, `0x28278` |
| request ctx ctor | `0x6A780`; vtable `[0xACC18]+0x10 = 0xAB670+0x10 = 0xAB680` | disasm/data |
| ctx vtable entries | `+0`:0x6B650, `+8`:0x6B920, `+0x10`:0x6B940, `+0x28`:0x6BCB0, `+0x30`:0x6BDF0, `+0x40`:0x6BFB0, `+0x48`:0x6C0A0 | data read at 0xAB680 |
| `vtable+0x10` | `0x6B940` | disasm |
| `vtable+0x28` | `0x6BCB0` | disasm |
| `vtable+0x30` | `0x6BDF0` | disasm |
| `vtable+0x40` | `0x6BFB0` | disasm |
| `vtable+0x48` | `0x6C0A0` | disasm |
| ctx `+0x70/+0x78` copy | `0x6A80C: ldp x8,x10,[x19,#0x50]`; `0x6A814: stp x8,x10,[sp,#0x80]` | disasm |
| `ctx+0x50` writer | `0x6C6F4: str x8,[x25,#0x50]` (x8 from `0x44930`) | disasm |
| manager vtable slots | `0xA96B0+0x40=0x44920` (returns 0x200), `+0x48=0x44930` (returns pool `+idx*0x200`) | disasm |
| ACL tokens | `systemWeb` npdm `821cf8f8…`; `openWeb` npdm `9f12be45…`; both contain `set` and `set:sys` | NPDM strings |
| binary hashes | `aff514ad…` (compressed), `8b61f643…` (flat) | hashlib |

---

## 12. Unresolved questions

1. **Writer of request-object `+0x58` (`F78`)** was not located; its value may be `0x200` (the manager slot size at `0x44920`) but is not proven. The bounds result does not depend on it.
2. **Exact semantic names** of the metadata flag bits (`0x04`, `0x08`, `0x10` in record[0xA]) are operational only (which branch they select); no documented type names were available.
3. **Record field encoding** beyond the fields used (`record[0]`, `[2]`, `[4]`, `[5]`, `[8]`, `[0xA]`) is not decoded; `record[0x20..0x21]` is copied to `ctx+0x68` by `0x6B650` but its consumer was not identified.
4. **Backing memory of the framework pool** at `[manager+0x9C18]` (mapped/writable at runtime) is inferred from the pool allocator code, not proven.
5. **Client-side destination**: how the framework turns the 0x100-byte buffer into the client-visible output (the reply path after `+0x28/+0x30`) was not traced to the client side.
6. **Whether any retail applet issues cmds 3/4** — no client builder was audited; runtime call reachability = UNKNOWN.
7. **The `SystemVersion` file format** and the meaning of byte `+5` (zeroed by cmd 3) were not decoded.
8. **Cross-module readers of the `SystemVersion` file** — only a string scan was done (75 NSO mains): `SystemVersion` also appears in `ns`, `nim`, `miiEdit`, `LibAppletOff`, `systemWeb`, `openWeb`; whether any reads the same `SystemVersion:/file` was not disassembled (UNKNOWN).

---

## 13. Self-review (against the task requirements)

| # | Requirement | Result |
|---|---|---|
| 1 | Verify addresses/offsets/copy sizes from the actual binary | **DONE** — all quoted from re-decompressed flat image SHA `8b61f643…` (equals reported flat hash); compressed input SHA `aff514ad…` equals Phase 6 |
| 2 | Prove the request-context contract rather than assuming it | **DONE** — context constructor `0x6A780`, vtable `0xAB680`, methods `+0x00/+0x08/+0x10/+0x28/+0x30/+0x40/+0x48` disassembled |
| 3 | Distinguish source capacity from destination capacity | **DONE** — §7 table |
| 4 | Distinguish client-controlled input from server-generated data | **DONE** — no client data reaches `0x280F0`; source is `0x21C390` (server `SystemVersion` file cache) |
| 5 | Do not generalise cmd 3/4 results to other Settings commands | **DONE** — scope limited to cmd 3/4; the 154 Phase 6 unresolved consumer bodies and all other Settings commands (incl. the other 228 `set:sys` IDs) remain UNRESOLVED, untouched |
| 6 | Do not claim vulnerability without reachable unsafe op and consequence | **DONE** — no vulnerability claimed; candidate CLOSED as memory-safety concern |
| 7 | List all inputs read and binaries inspected | **DONE** — §1 |
| 8 | State unavailable downstream consumers or runtime evidence | **DONE** — §12 plus per-verdict UNKNOWN markers |
| 9 | Static analysis only; no untrusted payload; own dump | **DONE** — no console/emulator/runtime run |
| 10 | One self-contained English Markdown report; hashes/provenance; verdict at top | **DONE** — this file |

Residual honesty note: sub-verdicts A, B, C (core bounds), D (static), E are **CLOSED**. The only PARTIAL aspects are the identity of `F78`'s writer and runtime reachability; neither reopens the Phase 6 candidate because neither involves client-controlled input reaching the write.

---

*Report file: `PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md`. Flat-image disassembly and hash checks were performed locally on `switch/Firmware_23.6.0/…/0100000000000009_settings/…/section0/main` (SHA-256 `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872`).*
