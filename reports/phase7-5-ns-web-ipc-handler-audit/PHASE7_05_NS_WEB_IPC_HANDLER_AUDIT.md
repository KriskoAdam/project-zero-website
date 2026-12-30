# PHASE7_05B_NS_WEB_SUBINTERFACE_AUDIT.md

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** Phase 7 Task 5 (follow-on) — Reachability & input-surface audit of the **sub-interfaces** returned by the `ns:web`/`ns:sweb` `IServiceGetterInterface` getters
**Date:** 2026-12-30
**Target:** NS 23.6.0 (`010000000000001f`), `main` SHA-256 `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` (verified; see PHASE7_05 §2)
**Depends on:** `PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md` (the 11 getters; §4.5 resolved each getter → one child interface).

All addresses, command tables, descriptors and counts below were re-derived from the decompressed NS image in this task. Scripts: `iface.py`, `iface2.py`, `iface3.py` (plus the PHASE7_05 toolchain) in the analyst scratchpad.

---

## 1. Executive Verdict

**FINAL VERDICT: PARTIAL — the sub-interface surface is fully *enumerated* and its *input is framework-bounded*; no confused deputy and no memory-safety defect is demonstrated; a per-handler logic audit of the input-taking commands remains open and is scoped/ranked here.**

1. **Threat model (the important reframing).** The child interfaces are **not** a confused-deputy/privilege problem. `openWeb` and `systemWeb` hold `ns:web`/`ns:sweb` in their own NPDM SAC **by design** (PHASE7_05 §5.3), so NS intentionally vends these objects to the web applets. The relevant threat is therefore **post-WebKit-RCE sandbox escape**: an attacker who already has code execution inside a web applet (e.g. via a browser bug) can call every one of these child commands with malformed inputs. The question that matters is **memory safety of the child handlers**, not authorization.

2. **Reachability (CONFIRMED).** From a compromised web applet, all 11 child interfaces are obtainable (PHASE7_05 §4.5) and their commands are dispatchable. Each child is a standard CMIF object with the same `SFCI`-validating `ProcessMessage` prologue; command IDs are bounds-checked identically to the getter (`cmp #N; b.hi → 0x1ba0a`).

3. **Input is descriptor-bounded (CONFIRMED for all decoded commands).** Every child command carries a static nn::sf command descriptor fixing its **raw input size** (observed: `0x10`–`0xa0`, fixed per command) and its **HIPC buffer/handle counts**. Raw argument bytes are copied by the shared framework deserializer up to that fixed size; buffers are passed as HIPC descriptors whose sizes are caller-supplied and kernel/framework-validated. There is **no framework-level overflow**: a handler receives a fixed-size struct plus size-bounded buffers (demonstrated on `GetReadOnlyApplicationControlData` cmd 0 and the shared `IApplicationManagerInterface` shim, §4).

4. **No per-command caller/identity/capability check** was observed in any decoded dispatch or handler prologue (getters, the AM dispatch, the shared AM shim, and sampled ControlData commands) — consistent with Phase 6 Task 7 ("No service in scope shows a per-command caller identity or privilege check in the code decoded so far"). Given the port-ACL trust model (#1), this is **not a defect**.

5. **`IApplicationManagerInterface` is largely a skeleton here (notable).** Its dispatch has 107 slots but **most are routed to the unsupported-command stub** (`0x1ba0a`); only ~23 are live, and **~18 of those funnel to a single shared shim** (`0x1987e4`) that consumes one bounded 8-byte argument. The full-power install/launch/delete command bodies of the classic am2 `IApplicationManagerInterface` are **not individually present** in this getter-vended object. This materially shrinks the escalation surface.

6. **No CONFIRMED or CANDIDATE vulnerability.** No child command is shown to take an unchecked attacker input into an unsafe operation. The §5 top-target per-handler audit was then executed (§8): across ControlData, DynamicRights, ECommerce, ApplicationManager and DownloadTask, every input copy uses a compile-time-constant length, strings are `strnlen`-bounded, buffers are range-checked against their framework-provided sizes, and **no** handler performs attacker-indexed table access. The residual was then traced one layer deeper (§9): impl workers receive the buffer as an explicit `{ptr,size}` pair and the one fully-traced impl path clamps to `min(requested, available)` — the memory-safe pattern. Exact per-command vtable binding is blocked by layered, RTTI-less nn::sf construction and is the remaining open item (needs dynamic resolution).

---

## 2. Child Interface Inventory (binary-derived)

Each getter returns exactly one child (PHASE7_05 §4.5). Dispatch form, command count and input profile:

| Getter (cmd) | Child `ProcessMessage` | inner dispatch | form | live cmds | cmds w/ raw input >0x10 (max) | cmds w/ buffers |
|---|---:|---:|---|---:|---|---:|
| GetDynamicRights (`0x1f34`) | `0x17f628` | `0x17f740` | jump table | 31 | 23 (≤`0x70`) | 17 |
| GetReadOnlyApplicationControlData (`0x1f35`) | `0x182c64` | `0x182d7c` | jump table | 29 | 27 (≤`0xa0`) | 24 |
| GetReadOnlyApplicationRecord (`0x1f37`) | `0x18639c` | `0x1864b8` | compare-tree | 4 (ids 0–3) | 1 (`0x20`) | 1 |
| GetECommerce (`0x1f38`) | `0x186ac4` | `0x186bdc` | jump table | 15 | 11 (≤`0x28`) | 14 |
| GetApplicationVersion (`0x1f39`) | `0x188678` | `0x188794` | compare-tree | 14 (0,1,35–38,800–802,900–902,1000,1001) | 2 (`0x20`) | 7 |
| GetFactoryReset (`0x1f3a`) | `0x189b2c` | `0x189c48` | compare-tree | 9 (100–108) | 3 (≤`0x20`) | 2 |
| GetAccountProxy (`0x1f3b`) | `0x18b034` | `0x18b160` (single cmd) | single-command (cmd 0 only) | 1 | 1 (`0x31`) | 1 |
| GetApplicationManager (`0x1f3c`) | `0x18b2f0` | `0x18b408` | jump table | 107 slots, **~23 live** (rest → `0x1ba0a`) | 22 (≤`0x20`) | 4 |
| GetDownloadTask (`0x1f3d`) | `0x1b8fbc` | `0x1b90d4` | jump table | 12 | 0 (all in=`0x10`) | 3 (output) |
| GetContentManagement (`0x1f3e`) | `0x1b9f18` | `0x1ba030` | compare-tree | 11 (11,43,47,48,58,71,600,601,605,607,608) | 5 (≤`0x20`) | 2 |
| GetDocument (`0x1f3f`) | `0x1bb000` | `0x1bb118` | compare-tree | 4 (21,23,92,2524) | 4 (`0x20`) | 2 |

Enumeration is now **complete** (closed in the follow-on pass). Total implemented commands across the 11 children: **~153** (counting the ~23 live `IApplicationManagerInterface` commands; the other 84 AM slots return `0x1ba0a`).

Notes:
- The five **compare-tree** children were fully resolved with a flag-accurate dispatch simulator (`tree.py`): command IDs are version-gapped but every leaf is now enumerated (validated against the hand-decoded AppRecord 0–3). The largest fixed input among them is `0x31` (AccountProxy) / `0x20`; the only `memcpy` lengths are constants (`0x80` ContentManagement cmd 11, `0x21` AccountProxy cmd 0), and **none** performs attacker-indexed memory access (same §8 result as the jump-table children).
- `GetAccountProxy` (`0x18b034`) is a **single-command** interface: its `ProcessMessage` accepts only command 0 (`cbz` on the cmd id at `0x18b0a0`; any other ID → `0x1ba0a`), handled at `0x18b160` with a fixed `0x31`-byte input (`0x21` copied) and one buffer.
- "cmds w/ buffers" counts commands whose descriptor has non-zero HIPC buffer/handle bytes.

---

## 3. Dispatch and Descriptor Mechanics (confirmed)

Each child `ProcessMessage` mirrors the getter: it validates the `SFCI` magic and ≥`0x10` length, reads the command ID at `[msg+8]`, and tail-calls an inner dispatcher that bounds-checks the ID and routes via a byte-indexed jump table (large interfaces) or a compare-tree (small/sparse interfaces). Out-of-range and unimplemented IDs return `0x1ba0a` (module 10 `nn::sf`, "unsupported command").

Each command handler then runs the standard sequence:
`ctx->vtable[0](ctx, <per-command descriptor>)` (parse/validate request) → read the fixed-size raw input fields and/or obtain HIPC buffer pointers+sizes → call the implementation object's method → emit the response. The per-command descriptor (a RODATA struct; first `u16` = raw in-size, second `u16` = raw out-size, followed by HIPC buffer/handle count bytes) fixes exactly how many request bytes are consumed.

---

## 4. Representative Handler Deep-Dives

### 4.1 `GetReadOnlyApplicationControlData` cmd 0 — `0x182e20` (in=`0x20`, out buffer)

```
0x182e60  ldr  x1,[x1,#0x598]        ; per-command descriptor *(0x3ac598)
0x182e64  blr  (ctx->vtable[0])      ; parse request; cbnz -> error
0x182e70  ldr  x8,[x23,#8]           ; raw-input size
0x182e84  subs x8,x8,#0x10 ; b.lo error   ; require >=0x10 of fixed input
0x182e8c  ldr  x9,[x23]              ; input ptr
0x182ea4  ldrb w23,[x9]              ; read 1-byte enum field (e.g. control source)
0x182ea8  ldr  x24,[x9,#8]           ; read 8-byte field (ApplicationId)
0x182eb0  ldr  x8,[x8,#0x10] ; blr   ; ctx->vtable[0x10] -> fetch HIPC out-buffer {ptr,size}
0x182ec0  ldp  x8,x9,[sp,#0x10]      ; buffer ptr + caller-supplied size
...                                   ; impl fills up to that size
```
The attacker controls a 1-byte enum and a u64 inside a **fixed `0x20`-byte** struct, plus a caller-sized output buffer obtained through the framework. No raw copy with an attacker length occurs at the handler layer; the output size is the HIPC-descriptor size, not an in-band field. Bounded.

### 4.2 Shared `IApplicationManagerInterface` shim — `0x1987e4` (serves ~18 command IDs)

```
0x198814  ldr  x1,[x1,#0xc80]        ; descriptor *(0x3ac...c80)
0x198820  blr  (ctx->vtable[0])      ; parse
0x19882c  ldr  x8,[x23,#8] ; subs #8 ; b.lo error   ; require >=8 input bytes
0x198848  ldr  x9,[x23] ; ldr x2,[x9]               ; read ONE 8-byte argument
0x198868  ldr  x8,[x22]; ldr x8,[x8,#0x480]; blr    ; impl->vtable[0x480](impl, arg)
```
Eighteen formerly-distinct AM command IDs collapse to this one shim: it reads a single bounded 8-byte argument and calls one implementation method. No buffer, no caller check, bounded input. (Why 18 IDs share it is unclear — most likely deprecated/relocated commands funnelled to a common handler; see §6.)

### 4.3 Observation on caller gating

In every handler decoded here and in PHASE7_05 (the 11 getters, the AM dispatch, `0x1987e4`, `0x182e20`), the handler proceeds straight from the framework request-parse to the implementation call with **no caller program-ID / capability / identity check**. This matches Phase 6 Task 7. It is expected under the port-ACL trust model (§1) and is not, by itself, a defect.

---

## 5. Risk-Ranked Follow-up Targets (memory-safety, per-handler logic)

The framework bounds *how much* input a handler receives; it does not prove the handler *uses* that input safely. The highest-value per-handler logic audit targets (commands that take the largest fixed inputs and/or multiple buffers, reachable post-browser-exploit) are:

1. **`GetReadOnlyApplicationControlData` (`0x182c64`)** — 27/29 commands take input up to `0xa0` bytes; cmds **8** (`0x183ac4`, in=`0x98`) and **17** (`0x184dc8`, in=`0xa0`) are the largest fixed inputs; cmds **10–15** (`0x183e0c`…`0x1849bc`) each carry **multiple** HIPC buffers (descriptor flag `…0101010500`). Prime targets: a size/offset/count field inside the fixed struct used against a buffer.
2. **`GetDynamicRights` (`0x17f628`)** — 23 input-taking commands, max in=`0x70`, 17 with buffers.
3. **`GetECommerce` (`0x186ac4`)** — 11 input commands (≤`0x28`), 14 with buffers.
4. **`GetReadOnlyApplicationControlData` cmd 27** (`0x18609c`) — descriptor flag `0002000000000605` (2 buffers, mixed in/out).
5. The **compare-tree** children and **`GetAccountProxy`** are now fully enumerated (§2) and all take small fixed inputs (≤`0x31`) with only constant-length copies — lowest memory-safety priority. ContentManagement cmd 11 (`0x1ba0d8`, in=`0x18`, out=`0x90`, const `memcpy` `0x80`) is the notable one.

`GetDownloadTask` (`0x1b8fbc`) is lowest priority: all 12 commands take **no raw input** (in=`0x10`); its 3 buffers are outputs.

---

## 6. Negative Results / Scope Boundaries

- **No confused deputy** (web applets are intended `ns:web`/`ns:sweb` clients; §1).
- **No framework-level input overflow**: raw inputs are fixed-size per descriptor; buffers are HIPC-sized by the caller and validated by the framework/kernel (§3–§4).
- **No per-command caller check is missing-but-required**: the trust boundary is the sm port ACL, not per-command.
- **Not done (explicit):** a per-handler memory-safety *logic* audit of the ~130+ input-taking commands (does each impl respect its bounded input/buffer?). This is the real residual, ranked in §5.
- **Enumeration gaps — now closed:** all five compare-tree children were fully enumerated and `GetAccountProxy` resolved to a single command (see §2). The large-input ControlData/DynamicRights handler bodies were traced to the impl-call boundary (§8) and one impl path below it (§9), but not every impl sink.
- No cross-version evidence transfer; everything from NS `9bbbd0…adb36`.

---

## 7. Verdict Summary

| Question | Verdict |
|---|---|
| Are the child interfaces reachable from a compromised web applet? | **YES** (by design; sandbox-escape surface) |
| Confused deputy / privilege escalation via the getters? | **NO** (not demonstrated; intended port-ACL grant) |
| Framework-level overflow from attacker input? | **NO** (descriptor-bounded raw + HIPC-bounded buffers) |
| Per-command caller gating present? | **NO** (by design; matches Phase 6 Task 7) |
| Memory-safety of the IPC-handler layer (top 5 interfaces)? | **CLEAN** (const-length copies, `strnlen` bounds, framework-sized buffers, no attacker-indexed access — §8) |
| Memory-safety of the implementation methods behind the handlers? | **PARTIAL** — ABI passes `{ptr,size}`, traced impl path clamps to `min(requested, available)`; exact per-command vtable binding open (no RTTI) — §9 |
| Any CONFIRMED or CANDIDATE vulnerability? | **NONE** |

---

## 8. Top-Target Per-Handler Memory-Safety Audit (follow-on)

This pass executed the §5 residual on the two highest-value interfaces — **GetReadOnlyApplicationControlData** (`0x182c64`) and **GetDynamicRights** (`0x17f628`) — with **GetECommerce** (`0x186ac4`), **GetApplicationManager** (`0x18b2f0`) and **GetDownloadTask** (`0x1b8fbc`) swept for the same two bug classes. Scripts: `scan_copies.py`, `scan_index.py`.

Two attacker-controlled memory-safety bug classes were targeted:

**(A) Variable-length copy driven by attacker input.** Every byte-copy call (`memcpy` `0x2add40`, `memmove` `0x2adec0`) in all audited handler bodies takes a **compile-time-constant length** equal to the command's fixed input size — never an in-band length field:

| Command | copy call | length |
|---|---|---|
| ControlData cmd 7 (`0x183948`) | `0x2adec0`, `0x2add40` | `0x80`, `0x80` (const) |
| ControlData cmd 8 (`0x183ac4`) | `0x2add40` | `0x88` (const) |
| ControlData cmd 17 (`0x184dc8`) | `0x2add40` | `0x90` (const) |
| DynamicRights cmd 15 (`0x180b78`) | `0x2add40` | `0x60` (const) |

Each copies into a stack buffer sized by the frame; destination size ≥ copy length in every case. No overflow from attacker input length.

**(B) Attacker-input value used as a scaled table index.** `scan_index.py` found **zero** register-indexed (`[base, index, lsl #n]`) loads or stores in **any** jump-table handler body across all five interfaces. The handlers do no attacker-indexed array access at all; scalar inputs (enum bytes, u32/u64 IDs) are passed by value to the implementation objects.

**Positive control — active bounds enforcement.** `DynamicRights` cmd 15 (`0x180b78`) is a worked example of correct defensive handling (not a defect):
```
0x180bd8  mov  w2,#0x60 ; bl 0x2add40        ; memcpy fixed 0x60 of input -> stack
0x180c10  mov  w1,#0x41 ; bl 0x2af580        ; strnlen(input_str, 0x41)
0x180c1c  cmp  x0,#0x40 ; b.hi error         ; reject if not NUL-terminated within 0x40
0x180c34  ... bl 0x2af580 ; cmp x0,x23 ; b.hs error  ; strnlen(buf, bufsize); reject if unterminated
```
`0x2af580` is a bounded `strnlen` (`memchr(s,0,n)` → `0x2adb70`). Both the fixed input string and the buffer string are length-bounded and range-checked **before** use. The HIPC buffer size (`x23`) is used as the bound — the handler trusts the framework size, not an in-band field.

**Result for the audited interfaces:** at the IPC-handler layer, inputs are copied at fixed length, strings are `strnlen`-bounded, buffers carry and are checked against their framework-provided sizes, and no attacker-controlled copy length or table index exists. **No CANDIDATE or CONFIRMED memory-safety defect** was found in the handlers of ControlData, DynamicRights, ECommerce, ApplicationManager or DownloadTask.

**Remaining residual (narrowed).** The scalar inputs are passed into implementation methods (e.g. `impl->vtable[0xa8]`, `[0x480]`) that live outside these interface modules and were not exhaustively traced. Because the handlers pass the real HIPC buffer sizes to those methods, an impl has the information needed to stay bounded; a defect would require an impl that *ignores* the supplied size — the natural next phase, now reduced to the implementation-method call targets named above (e.g. `impl->vtable[0xa8]` in ControlData cmd 17, `impl->vtable[0x480]` in the AM shim).

## 9. Implementation-Method Trace (follow-on, impl depth)

This pass followed the §8 residual **below the IPC-handler layer** into the implementation objects the handlers call.

**Object model resolved.** The request `x1` ("this") a child handler calls is a layered nn::sf object. The per-interface `ProcessMessage` free-functions are a flat pointer array at **`0x398130`–`0x398220`** (parent dispatcher `0x17e4dc` at `0x398168`; ControlData child `0x182c64` at `0x398188`; all 11 children present). That array is consumed by the sf object-wrapper factory at **`0x1c31e0`**, which builds a holder object with wrapper vtable `0x398968` around the real nn::ns service impl. The impl itself is a large polymorphic C++ class: the AM shim's `impl->vtable[0x480]` is **index 144**, which exists only in the five largest vtables in the image (`0x3966c0` len 473, `0x393bd8` len 472, `0x399470`/`0x3a7548` len 235, `0x3a8760` len 224) — the NS service "god-object" classes.

**ABI confirmed — buffer size travels with the pointer.** Sampled impl workers receive and forward the HIPC buffer as an explicit `{ptr,size}` pair. Example (`vtable[0x480]` candidate `0x146e44`):
```
0x146e58  ldr  x1,[x2]        ; buffer ptr
0x146e64  ldr  w2,[x2,#8]     ; buffer size  -> carried as arg
0x146e74  b    0x13ba18       ; tail-call deeper worker with (ptr, size)
```

**Impl-depth bound check — the size is honored (CONFIRMED on the traced path).** The deeper worker `0x13ba18` clamps the operation to the smaller of the requested size and the amount actually available:
```
0x13ba38  mov  w24,w2                 ; w24 = requested size (attacker-influenced)
0x13ba78  ldr  x8,[sp,#0x70]
0x13ba80  ldr  w8,[x8]                ; available element/byte count
0x13ba84  sub  w8,w8,w23              ; minus the start offset
0x13ba88  cmp  w24,w8
0x13ba8c  csel w8,w24,w8,lt           ; w8 = min(requested, available)
```
This `min()` clamp is the memory-safe pattern: the copy/iteration length is bounded by the real data size, not by the attacker-supplied size. The traced impl path does **not** trust the requested size blindly.

**Limitation (explicit).** Exact *vtable → interface → command* binding could not be pinned statically: the impl objects are created through multiple data-driven nn::sf construction layers and the NS service classes carry **no RTTI** (only `nn::olsc` RTTI is present — PHASE7_05 §4.4). So the specific worker body for each of the ~130 input-taking commands was **not** individually resolved; the trace above establishes the ABI (size always passed) and demonstrates a correct `min()` clamp on one representative impl path, but is not a per-command proof. Completing that requires dynamic vtable resolution (observe the concrete `this->vtable` at runtime) or substantially deeper construction-graph reconstruction — the recommended next phase.

**Net:** the impl layer, on the path traced, preserves the buffer-size discipline the handler layer sets up. No defect found; the residual is now a per-command impl-body audit that needs runtime vtable binding, not more static dispatch work.

## 10. Evidence Index

- **Child `ProcessMessage` / inner dispatch:** `0x17f628`/`0x17f740`, `0x182c64`/`0x182d7c`, `0x18639c`/`0x1864b8`, `0x186ac4`/`0x186bdc`, `0x188678`/`0x188794`, `0x189b2c`/`0x189c48`, `0x18b034`/(unresolved), `0x18b2f0`/`0x18b408`, `0x1b8fbc`/`0x1b90d4`, `0x1b9f18`/`0x1ba030`, `0x1bb000`/`0x1bb118`.
- **Deep-dived handlers:** `0x182e20` (ControlData cmd 0), `0x1987e4` (shared AM shim, ~18 IDs), AM live handlers `0x18c028` (cmd 0/1), `0x19a3ec` (cmd 8), `0x193be4` (cmd 84), `0x1a8f04` (cmd 98).
- **Per-command descriptor pointers:** loaded from the `0x3ac…` page (e.g. ControlData cmd 0 → `*(0x3ac598)`; shared AM shim → `*(0x3ac…c80)`).
- **Copy/index scans (§8):** `0x2add40` (`memcpy`), `0x2adec0` (`memmove`), `0x2af580` (`strnlen` → `0x2adb70` `memchr`); constant copy lengths `0x60/0x80/0x88/0x90`; DynamicRights cmd 15 bounds checks at `0x180c1c`/`0x180c3c`.
- **Impl trace (§9):** process-fn array `0x398130`–`0x398220` (ref'd at `0x1c3218`); sf wrapper factory `0x1c31e0` (wrapper vtable `0x398968`); candidate god-object vtables `0x3966c0`/`0x393bd8`/`0x399470`/`0x3a7548`/`0x3a8760`; worker `0x146e44` → `0x13ba18`; `min()` clamp at `0x13ba84`–`0x13ba8c`.
- **Full enumeration (§2):** compare-tree children resolved with `tree.py` (flag-accurate simulator) — AppRecord {0–3}, AppVersion {0,1,35–38,800–802,900–902,1000,1001}, FactoryReset {100–108}, ContentManagement {11,43,47,48,58,71,600,601,605,607,608}, Document {21,23,92,2524}; AccountProxy single cmd 0 at `0x18b160` (gate `cbz` at `0x18b0a0`).
- **Scripts (scratchpad):** `iface.py`, `iface2.py`, `iface3.py`, `scan_copies.py`, `scan_index.py`, `tree.py`, `tree_prof.py`, `vtscan.py`, `dref.py`, `xref.py` (set `skipdata` to defeat the capstone truncation gotcha), plus the PHASE7_05 toolchain (`nstool.py`, `ns_decomp.py`, …).

*Static analysis only; own-device firmware dump; no payloads executed. No secrets, keys, tokens, or personal data are included.*
