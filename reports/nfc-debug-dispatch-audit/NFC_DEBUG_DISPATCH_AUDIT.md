> **Closure 2026-12-28 (alfredo36101):** Debug only. One static path in 23.6.0: nfp:dbg > DebugManager > IDebug > command 200 > 0xfbaf0 > 0x570c0 > 0x53850 > 0x54c18 > 0x594e0 > 0x557b0 > 0x58330 > 0x5fb00. 0x570c0 stored once, in IDebug table. nfp:user stops at command 25, nfp:sys at 106, neither reaches it. Verdict: DBG_ONLY_BOUNDED, closed.

# NFC DEBUG DISPATCH AND COMMAND ID AUDIT

**PROJECT ZERO — Phase 5 Report**
**Target:** Nintendo Switch NFC sysmodule (title 0100000000000020, firmware 23.6.0)
**Date:** 2026-12-27

---

## 1. Binary Identity

| File | Size | SHA-256 |
|------|------|---------|
| main (NSO) | 564,129 bytes | 50CB974C4BE63A09D3459B34DD1FA1E306C3BD550F38C77695BC8F03A41E95A6 |
| main.npdm | 1,192 bytes | AE62F362D7834ED14143A1D52DD834C899D96FD1808A851D6C40AE4FF4A907DB |
| main.textimage.bin | 1,053,800 bytes | EAF4C3192DA89AFBF45A052FAAB72DC4B4391529361852042C7E9BD73E76690B |

- **Build ID:** b2627a5faa8cc4da81b8a43694558e8fbbd39bf2
- **Segments:** text 0x0–0xb6954, rodata 0xb7000–0xf7d6c, data 0xf8000–0x101468
- **Decompression:** main.textimage.bin produced by decompressing the NSO's text and rodata segments in sequence

---

## 2. Service Variants

Three service variant name strings found in rodata:

| Service | String address | Service type |
|---------|---------------|--------------|
| nfp:user | 0xb7e75 | Consumer / application-facing |
| nfp:sys | 0xb7e7e | System-level (elevated permissions) |
| nfp:dbg | 0xb7e86 | Debug (highest permissions) |

**Registration mechanism:** Zero text-segment instruction references (via adrp+add pattern) to any of these three string addresses. The service registration occurs through a mechanism not captured by linear adrp scanning — likely through a data-driven registration table or through an indirection layer that loads the string addresses from rodata pointers rather than inline immediates.

---

## 3. Dispatch Architecture

The NFC sysmodule uses a multi-level dispatch chain:

```
IPC request
  → SF/CMIF framework
    → Interface vtable (level 1)
      → Thunk stub: add x0, x0, #8; b <outer_handler>
        → Outer dispatch handler (0x52xxx range)
          → Dispatch table lookup (0xfc118, level 2)
            → Inner thunk: add x0, x0, #8; b <inner_handler>
              → Inner dispatch (0x53xxx range)
                → Gate function (0x57670)
                  → Work function (0x5fbxx, 0x5dxxx range)
```

**Key observation:** The handlers in the 0x57xxx–0x58xxx range (including the debug read-all wrapper at 0x58330) are reached via computed dispatch — they are NOT stored as RELR pointer targets, NOT in any recovered vtable, and NOT direct bl call targets. The dispatch from inner handlers to work-function wrappers uses a mechanism not fully recovered by this static analysis (likely a switch/jump-table with PC-relative offsets).

---

## 4. Vtable Comparison

Two SF interface vtables recovered. No third vtable found despite exhaustive search.

### Vtable 1 at 0xfb158 — 25 entries

| Slot | Thunk addr | Target handler |
|------|-----------|----------------|
| 0 | 0x55e0c | 0x520ac |
| 1 | 0x55e14 | 0x52108 |
| 2 | 0x55e1c | 0x5213c |
| 3 | 0x55e24 | 0x52170 |
| 4 | 0x55e2c | 0x52190 |
| 5 | 0x55e34 | 0x5219c |
| 6 | 0x55e3c | 0x52210 |
| 7 | 0x55e44 | 0x52248 |
| 8 | 0x55e4c | 0x52518 |
| 9 | 0x55e54 | 0x525ec |
| 10 | 0x55e5c | 0x52644 |
| 11 | 0x55e64 | 0x52698 |
| 12 | 0x55e6c | 0x52794 |
| 13 | 0x55e74 | 0x527bc |
| 14 | 0x55e7c | 0x527fc |
| 15 | 0x55e84 | 0x52818 |
| 16 | 0x55e8c | 0x5204c |
| 17 | 0x55e94 | 0x520a4 |
| 18 | 0x55e9c | 0x52190 |
| 19 | 0x55ea4 | 0x53120 |
| 20 | 0x55eac | 0x53148 |
| 21 | 0x55eb4 | 0x5319c |
| 22 | 0x55ebc | 0x531d4 |
| 23 | 0x55ec4 | 0x53210 |
| 24 | 0x55ecc | 0x5324c |

### Vtable 2 at 0xfb428 — 22 entries

| Slot | Thunk addr | Target handler |
|------|-----------|----------------|
| 0 | 0x55ed4 | 0x520ac |
| 1 | 0x55edc | 0x52108 |
| 2 | 0x55ee4 | 0x5213c |
| 3 | 0x55eec | 0x52170 |
| 4 | 0x55ef4 | 0x5219c |
| 5 | 0x55efc | 0x52210 |
| 6 | 0x55f04 | 0x52248 |
| 7 | 0x55f0c | 0x52518 |
| 8 | 0x55f14 | 0x525ec |
| 9 | 0x55f1c | 0x52644 |
| 10 | 0x55f24 | 0x52698 |
| 11 | 0x55f2c | 0x52794 |
| 12 | 0x55f34 | 0x527bc |
| 13 | 0x55f3c | 0x527fc |
| 14 | 0x55f44 | 0x52818 |
| 15 | 0x55f4c | 0x5204c |
| 16 | 0x55f54 | 0x520a4 |
| 17 | 0x55f5c | 0x53148 |
| 18 | 0x55f64 | 0x5319c |
| 19 | 0x55f6c | 0x531d4 |
| 20 | 0x55f74 | 0x53210 |
| 21 | 0x55f7c | 0x5324c |

### Differences

Vtable 1 has 3 entries NOT present in vtable 2:
- **Slots 4 and 18** → handler 0x52190 (appears twice in vtab1; zero times in vtab2)
- **Slot 19** → handler 0x53120

Vtable 2 is a strict subset of vtable 1. All vtab2 final handler targets appear in vtab1 at the same or shifted slot indices.

**Service assignment:** Cannot determine which vtable corresponds to which service variant (nfp:user, nfp:sys, nfp:dbg) from the binary alone. The vtable with 25 entries (vtab1) has the larger command set. If the standard pattern holds — debug exposes the most commands, user the fewest — vtab1 may correspond to nfp:dbg or nfp:sys. A missing third vtable means either two variants share a vtable, or the third is registered through a mechanism this analysis did not capture.

---

## 5. Dispatch Table (0xfc118)

26 thunk entries starting at the code range 0x56f50. Each thunk is 8 bytes: `add x0, x0, #8; b <target>`, with 8 bytes of padding (udf).

The table pointer at 0xfc118 (data segment) holds the base address. The SF dispatch framework indexes into this table by command ordinal.

| Index | Thunk address | Branch target | Notes |
|-------|--------------|---------------|-------|
| 0 | 0x56f50 | 0x521bc | |
| 1 | 0x56f60 | 0x52258 | |
| 2 | 0x56f70 | 0x5225c | |
| 3 | 0x56f80 | 0x52314 | |
| 4 | 0x56f90 | 0x5231c | |
| 5 | 0x56fa0 | 0x5314c | |
| 6 | 0x56fb0 | 0x531a0 | |
| 7 | 0x56fc0 | 0x5342c | |
| 8 | 0x56fd0 | 0x53478 | |
| 9 | 0x56fe0 | 0x534e4 | **Phase-1 root (GetApplicationArea)** |
| 10 | 0x56ff0 | 0x531dc | **Phase-1 root** |
| 11 | 0x57000 | 0x53218 | |
| 12 | 0x57010 | 0x53530 | |
| 13 | 0x57020 | 0x5235c | |
| 14 | 0x57030 | 0x53254 | |
| 15 | 0x57040 | 0x532e0 | |
| 16 | 0x57050 | 0x53370 | |
| 17 | 0x57060 | 0x523ec | |
| 18 | 0x57070 | 0x5246c | |
| 19 | 0x57080 | 0x524ec | |
| 20 | 0x57090 | 0x52520 | |
| 21 | 0x570a0 | 0x525f4 | |
| 22 | 0x570b0 | 0x53400 | |
| 23 | 0x570c0 | 0x52654 | |
| 24 | 0x570d0 | 0x53584 | **Phase-1 root (SetApplicationArea)** |
| 25 | 0x570e0 | 0x522c4 | |

All three Phase-1 roots (0x534e4, 0x53584, 0x531dc) appear in this table as dispatch indices 9, 24, and 10 respectively.

---

## 6. Command ID Resolution

**CMIF command IDs were NOT recovered from this binary.**

The CMIF command-meta table, which maps numeric IPC command IDs (e.g., cmd 0, cmd 1, cmd 200) to dispatch table indices, was not located. The SF framework stores this mapping in a separate metadata structure that pairs each command ID with its dispatch index. Without this table, only ordinal indices (0–25) are known, not the numeric command IDs that IPC clients use.

**External corroboration:** The Phase 4 correction note identifies the debug read-all function at 0x5fb00 as "cmd200," but this mapping was not independently recovered from the binary in this analysis. The Switchbrew wiki documents nfp:dbg command IDs, and cmd 200 (GetAll) matches the behavior observed at 0x5fb00 — reading the entire tag record.

**Mapping gap:** Resolving command IDs requires either:
1. Locating the CMIF command-meta array (a parallel array of {cmd_id, dispatch_idx} pairs) in rodata
2. Cross-referencing with known SDK patterns or Switchbrew documentation
3. Dynamic analysis (intercepting IPC calls)

---

## 7. Gate Audit

### Gate functions identified

**Standard gate at 0x57670 (session-level):**
- Checks `[x20+0x18] != 0` → returns error 0x927f if zero (session not initialized)
- Checks session state at `[x20+8][0]`: state 3 → error 0xc27f; state 4 → delegates to mounted/ready check at 0x5e8e0
- This is a session-validity gate, not a tag-data gate

**Tag-data gates (checked inside work functions):**
- **Mounted flag:** `[ctx+0x6c] == 1` — tag must be mounted
- **Mount-type bit:** `[ctx+0x2ac] & 2` — specific mount type required
- **Access-ID opened flag:** `[ctx+0x353] & 1` — application area access ID must be opened

### Gate presence per path

| Path | Session gate (0x57670) | Mounted flag | Mount-type bit | Access-ID opened |
|------|----------------------|--------------|----------------|------------------|
| GetApplicationArea (idx 9 → 0x534e4) | Yes | Yes | Yes | **Yes** |
| SetApplicationArea (idx 24 → 0x53584) | Yes | Yes | Yes | **Yes** |
| Phase-1 root (idx 10 → 0x531dc) | Yes | Yes | Yes | **Yes** |
| Handler 0x58330 → 0x5fb00 (debug read-all) | Yes | Yes | Yes | **NO — MISSING** |

### Critical finding

The debug read-all function at 0x5fb00, reached via handler 0x58330, **omits the access-ID opened check** at `[ctx+0x353] & 1`. All three standard consumer paths (GetApplicationArea, SetApplicationArea, and the Phase-1 root at 0x531dc) check this gate. The debug read-all does not.

This means that if a caller can reach 0x5fb00 through any service variant, it can read the entire tag record — including the application area — without first opening an access ID. The access-ID gate is the control that ensures only the application that "owns" the application area (by matching its access ID) can read or write it.

---

## 8. Debug Read-All Deep Dive (0x5fb00)

### Function structure

```
0x5fb00: sub sp, sp, #0x50
0x5fb04: stp x29, x30, [sp, #0x10]
         ... (register saves)

Gate checks:
0x5fb30: ldr w8, [x20, #0x6c]      ; mounted flag
0x5fb38: cmp w8, #1                 ; must be 1
0x5fb40: ldr w8, [x20, #0x2ac]     ; mount-type word
0x5fb44: tbz w8, #1, <fail>        ; bit 1 must be set
         ; NO check of [x20+0x353]  ; access-ID gate ABSENT

Data copy:
0x5fb50: mov w2, #0x298             ; size = 0x298 bytes (664 decimal)
0x5fb54: mov w1, #0                 ; memset destination to zero
         ... (memset call)

         ; Copies tag record fields:
         ;   register info
         ;   common info
         ;   admin info
         ;   model info
         ;   application area data

0x5fdd4: ldr x1, [x20, #0x2f8]     ; app-area source pointer
         ; Final copy of application area (0xd8 bytes within the 0x298 record)
```

### Data exposure comparison

| Function | Data copied | Size | Access-ID required |
|----------|-----------|------|-------------------|
| GetApplicationArea (normal path) | Application area only | 0xd8 (216 bytes) | **Yes** |
| Debug read-all (0x5fb00) | Entire tag record | 0x298 (664 bytes) | **No** |

The debug read-all copies **3x more data** than the normal GetApplicationArea path. The 0x298-byte record includes:

- **Register info** — tag UID, technology type, protocol
- **Common info** — last-write date, write counter, application area size
- **Admin info** — console type (Wii U / 3DS / Switch), application area version
- **Model info** — character ID, series, amiibo type
- **Application area** — the 0xd8-byte application-specific data blob (save data, game state)

The normal consumer path returns ONLY the application area and only after the caller proves it holds the matching access ID. The debug read-all returns EVERYTHING and requires no access ID.

---

## 9. Handler 0x58330 Reachability

### Evidence gathered

| Check | Result |
|-------|--------|
| Present in vtable 1 (0xfb158)? | **No** |
| Present in vtable 2 (0xfb428)? | **No** |
| Present in dispatch table (0xfc118)? | **No** |
| RELR pointer target? | **No** |
| Direct bl callers? | **None** (zero callers) |
| Function prologue present? | **Yes** (sub sp, sp, #0x40; stp x29, x30, [sp, #0x10]) |
| Standard gate call present? | **Yes** (bl 0x57670 at 0x58364) |
| Clean return path? | **Yes** (ret at 0x5839c) |

### Analysis

Handler 0x58330 follows the same structural pattern as other confirmed handlers:
1. Standard function prologue
2. Loads context pointer
3. Calls the standard session gate (0x57670)
4. On gate pass, calls the work function (0x5fb00)
5. Clean return

However, it has **no visible dispatch path** in the static analysis:
- It is not a vtable entry in either recovered vtable
- It is not a dispatch table thunk target
- It is not stored as a RELR-relocated pointer anywhere in the image
- No function calls it via bl

The most likely explanations:
1. **Computed branch target:** A switch/jump-table in one of the inner dispatch functions uses PC-relative offsets to branch to 0x58330. These targets are computed at runtime and not visible as stored pointers.
2. **Unrecovered vtable or dispatch table:** A third vtable or separate dispatch table (possibly for nfp:dbg specifically) exists but was not recovered by the vtable search heuristic.
3. **Dead code:** The handler was compiled into the binary but is never reached at runtime. This is unlikely given its complete and correct structure.

**External corroboration:** The Phase 4 correction note identifies 0x5fb00 as "cmd200" and refers to it as the debug read-all command. The Switchbrew documentation for nfp:dbg lists GetAll (cmd 200) as a debug-only command. This suggests 0x58330 is the nfp:dbg-specific wrapper for cmd 200, reachable only through the nfp:dbg service interface.

If this handler is nfp:dbg-only, the security boundary is preserved by the debug service permission gate: processes that can open nfp:dbg must have debug capabilities, which are not available to normal applications.

---

## 10. Verdict

**UNKNOWN**

### Rationale

The analysis found a definite gate omission (the access-ID check at [ctx+0x353] is absent from 0x5fb00) and confirmed that this function copies the full tag record (0x298 bytes) without requiring the caller to hold a matching access ID.

However, the critical question — **which service variant(s) can dispatch to the handler at 0x58330 that calls 0x5fb00** — cannot be answered from static analysis of this binary alone:

1. **Gate bypass verified:** The access-ID gate is absent from 0x5fb00. The mounted flag and mount-type gates are present. This is not a code error visible in prior phases; it is by design for a debug command that intentionally reads all data.

2. **Dispatch path unresolved:** Handler 0x58330 is not in any recovered vtable, dispatch table, or RELR pointer table. Its dispatch path uses a computed mechanism not captured by this analysis.

3. **Service variant unknown:** Without the dispatch path, it is impossible to determine whether 0x58330 is reachable from nfp:user (security concern), nfp:sys (moderate concern), or nfp:dbg only (bounded by debug permission requirements).

4. **External evidence suggests nfp:dbg-only:** The Switchbrew-documented nfp:dbg command set includes GetAll (cmd 200), which matches the behavior of 0x5fb00. No equivalent command exists in the documented nfp:user or nfp:sys command sets. This suggests the gate omission is intentional and bounded to the debug service.

5. **Why not GATE_BYPASS_FOUND:** A GATE_BYPASS_FOUND verdict requires confirming that a consumer-accessible service variant (nfp:user or nfp:sys) can reach the ungated handler. The evidence points toward nfp:dbg-only access, but this was not independently confirmed from the binary.

6. **Why not BOUNDED_ALL_SERVICES:** This verdict requires confirming that all gates hold on all service variants. The access-ID gate does not hold on the debug read-all path.

### What would resolve this

- **Dynamic analysis:** Sending IPC command 200 to each service variant and observing which accepts it
- **CMIF command-meta table recovery:** Locating the table that maps command IDs to dispatch indices for each service interface
- **SDK symbol recovery:** If debug symbols or SDK headers for this firmware version become available

---

## Appendix A: Prior Phase Reports Referenced

| Phase | Report | Verdict | Key finding |
|-------|--------|---------|-------------|
| 1 | NFC_NFP_INPUT_PROVENANCE | UNKNOWN | Copy paths verified with guards |
| 2 | NFC_NFP_INPUT_REACHABILITY | UNKNOWN | Dispatch edge recovered |
| 3 | NFC_CMIF_COMMAND_BINDING | EXTERNAL_INPUT_CONFIRMED | CMIF binding confirmed |
| 4 | NFC_APPLICATION_AREA_CONSUMERS | BOUNDED_CONSUMERS | Copy path size capped at 0xd8 |

## Appendix B: Tools and Methods

- **capstone** (Python bindings): AArch64 disassembly
- **Custom scripts:** dispatch_audit.py (dispatch table enumeration), deep_audit.py (call chain analysis), trace_debug.py (handler boundary identification and vtable mapping), analyze.py (call graph + addr-ref map), reach.py (reachability analysis via upward BFS + RELR)
- **Analysis approach:** Static binary analysis of the decompressed NSO image. No dynamic analysis, no emulation, no SDK symbols.

## Appendix C: Handler Address Map

| Address | Role | Called by | Calls |
|---------|------|-----------|-------|
| 0x57670 | Session gate | Multiple handlers | Checks [x20+0x18], session state |
| 0x58330 | Debug read-all wrapper | Unknown (computed dispatch) | 0x57670 (gate), 0x5fb00 (work) |
| 0x5fb00 | Debug read-all work function | 0x58330 | memset, memcpy of 0x298-byte record |
| 0x534e4 | GetApplicationArea dispatch (idx 9) | Dispatch table thunk | Standard gates + 0xd8-byte copy |
| 0x53584 | SetApplicationArea dispatch (idx 24) | Dispatch table thunk | Standard gates + 0xd8-byte copy |
| 0x531dc | Phase-1 root (idx 10) | Dispatch table thunk | Standard gates |
