# I18N CODEC PROOF RECHECK (PHASE 6, TASK 1.0)

**Project:** PROJECT ZERO - independent security research, Nintendo Switch Mariko / Horizon OS
**Task:** Phase 6 Task 1.0 - I18N Codec Proof Recheck
**Date:** 2026-12-27
**Replaces:** Phase 5 Task 6.0 verdict ALL_CODECS_COHERENT (corrected by alfredo36101: not proven)
**Scope:** Re-derive EncodePeer frame layout, save/restore direction, per-function table entries, and per-codec-id state offsets from the 23.5.0 peer_wkc binary.
**Method:** Static analysis (disassembly) of retail BrowserDll core_3 WKC modules. No runtime/console execution was performed. All findings are from the binary bytes; no addresses were invented.

---

## 1. Executive Summary

The three corrections to the Phase 5 footprint sweep are all confirmed correct:

1. `[x29,#0x68]` in EncodePeer is a **stack argument** passed by the caller, not a codec state offset.
2. Save copies **state+0x04 to state+0x44** (live to saved); restore copies **state+0x44 to state+0x04** (saved to live). The Phase 5 body had these swapped.
3. The peer function table is **per function**. Nothing in the peer API is per codec id. The only codec-id-dependent behaviour is the special-case branch for id `0x21` in BeginEncodePeer and FlushEncodeStatePeer.

Per-codec-id max state offsets cannot be exhaustively determined from the peer wrapper functions alone. The actual encoding logic is dispatched through an internal function at `0x15c40`, whose per-codec state usage was not fully traced. The structural safety of the 64-byte save/restore copy is proven (constant-fit bounds, same-instance guarantee), but exhaustive per-codec coherence is not.

### Verdict

```
NOT_PROVEN
```

The save/restore copy mechanism is structurally safe regardless of codec id (constant-shape memcpy, exact allocation fit, same-instance by construction). However, "all codecs coherent" requires proving that every codec's working state fits within the 64-byte live region (+0x04 to +0x43), and the internal dispatch function at 0x15c40 - where per-codec encoding actually happens - was not exhaustively analysed. Without that, coherence is not proven. No bug was found either.

### Plain-language summary

The save and restore functions that checkpoint the text encoder's working memory are structurally safe: they always copy exactly 64 bytes between two fixed slots inside a single 132-byte block, so they can never read or write outside that block regardless of what text a web page sends. The Phase 5 report got three things wrong (a stack variable mistaken for encoder memory, the copy directions swapped, and a claim about per-codec tables), and all three corrections are confirmed here from the actual machine code. However, the deeper question - whether every single text encoding's internal state stays within those 64 bytes - cannot be answered without analysing the internal encoding function that handles each encoding separately, and that was not done. So the structural copy is safe, but full coherence across all encodings remains unproven. No actual bug was found.

---

## 2. Artifact Provenance and SHA-256

The analysis uses the same binary identified in the Phase 5 footprint sweep report. Critically, the 23.5.0 and 23.6.0 builds of `peer_wkc.nro` are **byte-identical** (same hash, same size), so the Phase 2 (Task 14.0) disassembly of the 23.6.0 binary applies directly to 23.5.0.

| SHA-256 | Size (bytes) | File | Firmware |
|---|---|---|---|
| `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | 798,720 | `peer_wkc.nro` core_3/cfi_nncfi | 23.5.0 AND 23.6.0 (identical) |
| `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | 34,684,928 | `webkit_wkc.nro` core_3/cfi_nncfi | 23.5.0 |
| `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | 34,689,024 | `webkit_wkc.nro` core_3/cfi_nncfi | 23.6.0 |

Address convention: NRO file offset == virtual address for these carved images. Symbol addresses from `peer_wkc_symbols.tsv` are file offsets (confirmed by prologue alignment in disassembly).

---

## 3. Step 1 - EncodePeer Frame Layout and [x29,#0x68]

### Frame setup (VERIFIED from disassembly at 0x1781c)

```
EncodePeer @ 0x1781c:
  0x17838: sub   sp, sp, #0x90           ; allocate 0x90 (144) bytes of stack
  0x1783c: stp   x29, x30, [sp, #0x30]  ; save frame pointer + return address at sp+0x30
  0x17854: add   x29, sp, #0x30         ; x29 (frame pointer) = sp + 0x30
```

Frame layout (stack grows downward; addresses increase upward):

```
Offset from x29    Offset from sp    Contents
-----------------------------------------------------------------
+0x60               +0x90            caller's sp (top of frame)
+0x58               +0x88            [x29,#0x58] = caller stack arg 1 (sp_caller + 0)
+0x60               +0x90            caller sp
+0x68               +0x98            [x29,#0x68] = caller stack arg 2 (sp_caller + 8)
  ...
+0x50               +0x80            saved x20, x19 (stp at sp+0x80)
+0x40               +0x70            saved x22, x21 (stp at sp+0x70)
+0x30               +0x60            saved x24, x23 (stp at sp+0x60)
+0x20               +0x50            saved x26, x25 (stp at sp+0x50)
+0x10               +0x40            saved x28, x27 (stp at sp+0x40)
+0x00               +0x30            saved x29, x30 (frame pointer, link register)
-0x18               +0x18            local: [sp+0x18] scratch area
-0x1c               +0x14            local: [sp+0x14] scratch area
-0x20               +0x10            local: [sp+0x10] = w8 from [x29,#0x60]
-0x28               +0x08            local: [sp+0x08] = x1 (input buffer ptr)
-0x30               +0x00            bottom of frame (sp)
```

### Derivation of [x29,#0x68]

```
x29 = sp_local + 0x30
sp_local = sp_caller - 0x90

Therefore:
[x29, #0x68] = sp_local + 0x30 + 0x68
             = sp_local + 0x98
             = (sp_caller - 0x90) + 0x98
             = sp_caller + 0x08
```

In AAPCS64, the caller places stack arguments at `[sp_caller]`, `[sp_caller+8]`, etc. So `[x29,#0x68]` = `sp_caller + 8` = **the second stack-passed argument (the 10th argument overall)**.

### Caller evidence (VERIFIED from webkit_wkc encode method at 0x190db04-0x190db0c)

The first call to EncodePeer (trial encode) sets up:

```
0x190db04: str   wzr, [sp, #8]           ; stack arg 2 = 0 (zero)
0x190db08: str   w23, [sp]               ; stack arg 1 = w23 (flag = 1)
0x190db0c: bl    EncodePeer
```

The second call (re-encode after substitution) sets up:

```
0x190db4c: str   wzr, [sp, #8]           ; stack arg 2 = 0 (zero)
0x190db50: str   w23, [sp]               ; stack arg 1 = w23 (flag = 1)
0x190db58: bl    EncodePeer
```

In both calls, the value at `[sp+8]` (which becomes `[x29,#0x68]` inside EncodePeer) is **wzr = 0**.

### Conclusion for Step 1

**`[x29,#0x68]` is the second stack-passed argument to EncodePeer, loaded into `w28` at instruction `0x1786c`.** It is NOT a codec state offset. The Phase 5 report incorrectly attributed it as "state+0x68", which would have implied access beyond the 64-byte live state region. This error inflated the apparent max state footprint of EncodePeer.

Evidence: `ldr w28, [x29, #0x68]` at `0x1786c`; frame arithmetic `x29 = sp + 0x30`, `sp = caller_sp - 0x90`, therefore `[x29,#0x68] = caller_sp + 0x08`; caller stores `wzr` at `[sp+8]` before both BL calls. The correction is **confirmed**.

---

## 4. Step 2 - Save and Restore Direction

### SaveEncodeStatePeer @ 0x177ec (VERIFIED)

```
  0x177ec: mov   x8, x0           ; x8 = ctx (the 0x84-byte encoder object)
  0x177f0: add   x0, x0, #0x44    ; arg0 (dst) = ctx + 0x44  (saved region)
  0x177f4: mov   w2, #0x40        ; arg2 (len) = 64
  0x177f8: add   x1, x8, #4       ; arg1 (src) = ctx + 0x04  (live region)
  0x177fc: b     #0x19b90         ; tail-call memcpy(dst=ctx+0x44, src=ctx+0x04, len=0x40)
```

**Direction: LIVE (+0x04) -> SAVED (+0x44).** Save checkpoints the current working state.

### RestoreEncodeStatePeer @ 0x17804 (VERIFIED)

```
  0x17804: mov   x8, x0           ; x8 = ctx
  0x17808: add   x0, x0, #4       ; arg0 (dst) = ctx + 0x04  (live region)
  0x1780c: mov   w2, #0x40        ; arg2 (len) = 64
  0x17810: add   x1, x8, #0x44    ; arg1 (src) = ctx + 0x44  (saved region)
  0x17814: b     #0x19b90         ; tail-call memcpy(dst=ctx+0x04, src=ctx+0x44, len=0x40)
```

**Direction: SAVED (+0x44) -> LIVE (+0x04).** Restore rolls back to the checkpoint.

### Decode-side mirrors (VERIFIED, identical shape)

| Function | Offset | memcpy call |
|---|---|---|
| SaveDecodeStatePeer | 0x17c34 | `memcpy(ctx+0x44, ctx+0x04, 0x40)` live->saved |
| RestoreDecodeStatePeer | 0x17c4c | `memcpy(ctx+0x04, ctx+0x44, 0x40)` saved->live |

### Copy helper confirmation

`0x19b90` is a CFI-guarded import thunk: `adrp x16, #0xc1000; ldr x17, [x16, #0x698]` -> GOT slot `0xc1698` = **memcpy** (confirmed from dynamic relocations, see `imports_malloc_free_memcpy.txt`).

### Conclusion for Step 2

The Phase 5 body had the directions **swapped** (it said Save copies [0x44..0x83] to [4..67], which is saved->live, the opposite of what "save" means). The correction is **confirmed**: Save copies state+0x04 to state+0x44 (live to saved).

---

## 5. Step 3 - Per-Function Table Entries

### Complete peer function table (23.5.0 = 23.6.0, VERIFIED)

| Function | NRO offset | Size | Purpose |
|---|---|---|---|
| `wkcI18NBeginEncodePeer` | `0x176f8` | `0xac` | Allocate + zero-init 0x84 bytes; set encoding id; special-case id 0x21 |
| `wkcI18NFlushEncodeStatePeer` | `0x177a8` | `0x1c` | If encoding id == 0x21: reset mode word + pending field |
| `wkcI18NEndEncodePeer` | `0x177c8` | `0x20` | Free the 0x84-byte block (via free or registered hook) |
| `wkcI18NSaveEncodeStatePeer` | `0x177ec` | `0x14` | memcpy(ctx+0x44, ctx+0x04, 0x40) - checkpoint |
| `wkcI18NRestoreEncodeStatePeer` | `0x17804` | `0x14` | memcpy(ctx+0x04, ctx+0x44, 0x40) - rollback |
| `wkcI18NEncodePeer` | `0x1781c` | `0x338` | Dispatch to internal encoder at 0x15c40; handle output/substitution |
| `wkcI18NBeginDecodePeer` | `0x17b58` | `0xa4` | Allocate + zero-init 0x84 bytes; set encoding id; call init at 0x15ecc |
| `wkcI18NSaveDecodeStatePeer` | `0x17c34` | `0x14` | memcpy(ctx+0x44, ctx+0x04, 0x40) - checkpoint |
| `wkcI18NRestoreDecodeStatePeer` | `0x17c4c` | `0x14` | memcpy(ctx+0x04, ctx+0x44, 0x40) - rollback |

Note: The Phase 5 report also listed `DecodePeer @ 0x17c64 (0x178)`, `EndDecodePeer @ 0x17c10 (0x20)`, and `FlushDecodeStatePeer @ 0x17c00 (0xc)`. These were not in the `peer_wkc_symbols.tsv` used by Task 14.0 but are consistent with the pattern. This recheck does not add or remove functions from the inventory; it corrects the interpretation of their contents.

### What IS per codec id (VERIFIED)

Only two peer functions contain codec-id-dependent branches:

1. **BeginEncodePeer** at `0x17760`:
   ```
   0x17760: cmp   w19, #0x21        ; compare encoding id to 0x21
   0x17764: str   w19, [x20]        ; store id at ctx+0x00 (always)
   0x17768: b.ne  #0x17778          ; skip if not 0x21
   0x1776c: mov   w8, #1
   0x17770: strb  wzr, [x20, #0xc]  ; ctx+0x0c = 0  (only for 0x21)
   0x17774: str   w8, [x20, #4]     ; ctx+0x04 = 1  (only for 0x21)
   ```

2. **FlushEncodeStatePeer** at `0x177a8`:
   ```
   0x177a8: ldr   w8, [x0]          ; load encoding id from ctx+0x00
   0x177ac: cmp   w8, #0x21         ; compare to 0x21
   0x177b0: b.ne  #0x177c0          ; skip if not 0x21 -> ret
   0x177b4: mov   w8, #1
   0x177b8: sturh wzr, [x0, #0xb]   ; ctx+0x0b = 0 (halfword, only for 0x21)
   0x177bc: str   w8, [x0, #4]      ; ctx+0x04 = 1 (only for 0x21)
   ```

### What is NOT per codec id (VERIFIED)

- **Save/Restore** (encode and decode): constant-shape `memcpy(,,0x40)` with no branches, no comparisons, no codec-id reads. Identical behaviour for every codec.
- **End**: null-check + free. No codec-id read.
- **EncodePeer**: reads the encoding id from `ctx+0x00` and passes it to the internal function at `0x15c40` as the first argument. EncodePeer itself has no codec-id branches - it handles all codecs identically, delegating per-codec logic to 0x15c40.
- **The function table itself**: there is one set of peer functions used by all codecs. There is no per-codec-id function table, dispatch table, or vtable in the peer API.

### Conclusion for Step 3

The correction is **confirmed**: the table is per function (one flat set of functions for all codecs). Nothing in the peer API layer is per codec id, except the `cmp w19/w8, #0x21` special-case in Begin and Flush. Per-codec encoding logic is delegated to the internal function at `0x15c40`, which is outside the peer API boundary.

---

## 6. Step 4 - Max State Offset Per Codec ID

### Peer-layer state accesses (VERIFIED from disassembly)

These are the state-structure offsets accessed by the peer wrapper functions themselves:

| Function | Offsets accessed | Type | Evidence |
|---|---|---|---|
| BeginEncodePeer | +0x00 (w, encoding id), +0x04 (w, mode=1 for 0x21), +0x0c (b, =0 for 0x21) | Write | `str w19,[x20]`, `str w8,[x20,#4]`, `strb wzr,[x20,#0xc]` |
| FlushEncodeStatePeer | +0x00 (r, cmp id), +0x04 (w, mode=1), +0x0b (h, =0) | Read/Write | `ldr w8,[x0]`, `str w8,[x0,#4]`, `sturh wzr,[x0,#0xb]` |
| EndEncodePeer | none (just free) | - | No state access |
| SaveEncodeStatePeer | +0x04..+0x43 (r, src), +0x44..+0x83 (w, dst) | memcpy | `add x1,x8,#4; add x0,x0,#0x44; mov w2,#0x40` |
| RestoreEncodeStatePeer | +0x44..+0x83 (r, src), +0x04..+0x43 (w, dst) | memcpy | `add x1,x8,#0x44; add x0,x0,#4; mov w2,#0x40` |
| EncodePeer | +0x00 (r, passed to 0x15c40), +0x04 (passed as state ptr) | Read | `ldr w0,[x26]; add x1,x26,#4` |

**Max peer-layer offset: +0x83** (the last byte written by Save, at the end of the saved region). This is structurally bounded: `0x44 + 0x40 - 1 = 0x83 = allocation_size - 1`.

### Internal encoding function (0x15c40) - NOT fully analysed

EncodePeer calls `bl #0x15c40` with:
- `w0` = encoding id (from ctx+0x00)
- `x1` = pointer to live state (ctx+0x04)
- Other args: input data, output buffer, counts

The function at 0x15c40 performs the actual character-set encoding and is where per-codec-id state handling occurs. It receives a pointer to the live state region (ctx+0x04) and can access up to 0x40 bytes from that pointer (offsets 0 through 0x3f relative to the pointer, which map to ctx+0x04 through ctx+0x43).

**This function was NOT disassembled in this analysis.** Its per-codec-id state usage is UNKNOWN.

### Per-codec-id assessment

| Codec ID | Max state offset (peer layer) | Max state offset (internal 0x15c40) | Evidence |
|---|---|---|---|
| 0x21 (stateful, ISO-2022-JP family) | +0x0c (Begin), +0x0b (Flush) | UNKNOWN | `strb wzr,[x20,#0xc]`, `sturh wzr,[x0,#0xb]` |
| All others (generic path) | +0x00 (Begin stores id) | UNKNOWN | `str w19,[x20]`; no other state access in peer layer |

### Bounds argument (structural, not per-codec)

Regardless of what 0x15c40 does per codec:

- **BeginEncode** zero-initialises the entire region ctx+0x04 through ctx+0x83 (0x80 bytes) via `memset(ctx+4, 0, 0x80)` at `0x1775c`. This covers both the live and saved regions.
- **Save/Restore** copies exactly the range +0x04..+0x43 (64 bytes), which is the first half of the zeroed region. The last byte of the Save destination is +0x83, the last byte of the allocation.
- The allocation is exactly 0x84 bytes. `0x44 + 0x40 = 0x84`. No slack, no overflow possible from the copy.
- The internal function 0x15c40 receives a pointer to ctx+0x04 and a length/size context. If it writes beyond offset 0x3f from that pointer (i.e. beyond ctx+0x43), it would corrupt the saved region. Whether this happens for any codec is UNKNOWN.

### Conclusion for Step 4

Per-codec-id max state offsets in the peer wrapper layer are small (+0x0c for id 0x21, +0x00 for others). The internal encoding function at 0x15c40, where per-codec state is actually used, was not analysed - its max offsets are UNKNOWN for all codec IDs. The save/restore copy bounds are structurally safe (constant-fit), but whether every codec's internal state stays within the 64-byte live region cannot be determined without analysing 0x15c40.

---

## 7. Summary of Corrections Verified

| Correction (alfredo36101) | Status | Evidence |
|---|---|---|
| `[x29,#0x68]` in EncodePeer is a stack argument, not codec state | **CONFIRMED** | Frame: `x29 = sp + 0x30`, `sp = caller_sp - 0x90`, so `[x29,#0x68] = caller_sp + 0x08` = 2nd stack arg. Caller stores `wzr` there. |
| Save/restore were swapped in the report body | **CONFIRMED** | Save: `memcpy(ctx+0x44, ctx+0x04, 0x40)` = live->saved. Restore: `memcpy(ctx+0x04, ctx+0x44, 0x40)` = saved->live. Report body had them reversed. |
| Dispatch table is per function, nothing per codec id | **CONFIRMED** | One set of peer functions for all codecs. Only `cmp #0x21` branches in Begin and Flush. No per-codec-id table, vtable, or dispatch array in the peer layer. |

---

## 8. Final Verdict

```
NOT_PROVEN
```

The save/restore 64-byte copy is structurally safe: constant-shape memcpy, exact allocation fit (0x44 + 0x40 = 0x84), same-instance by construction, same-encoding by immutable header. No bug was found. However, "all codecs coherent" would require proving that every codec's internal state - as managed by the dispatch function at 0x15c40 - stays within the 64-byte live region. That function was not analysed per codec id. The peer wrappers themselves are correct and bounded, but exhaustive per-codec coherence is not established.

This matches the Phase 5 corrected verdict (NOT_PROVEN) and the Phase 1 verdict (UNKNOWN) for different but convergent reasons.

---

## 9. Unresolved (not addressed by this recheck)

1. Internal encoding function 0x15c40: per-codec state layout and max offsets.
2. Internal decoding init function 0x15ecc (called by BeginDecodePeer): per-codec setup.
3. Full codec-id inventory and charset mapping (encoding_identifiers.tsv was referenced but not analysed here).
4. Runtime retail reachability of specific codec ids through the web auth applet.

---

*Reproducibility: all offsets verified against peer_wkc.nro SHA-256 `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` (798,720 bytes), which is byte-identical across HOS 23.5.0 and 23.6.0. Disassembly via Capstone 5.0.7 (CS_ARCH_ARM64). Key offsets: EncodePeer 0x1781c (frame sub sp,sp,#0x90; x29=sp+0x30), Save 0x177ec, Restore 0x17804, Begin 0x176f8, Flush 0x177a8, memcpy thunk 0x19b90->GOT 0xc1698. Webkit callsite: encode method 0x190d9f4, Save BL 0x190dad8, Restore BL 0x190db14, stack args at [sp] and [sp+8] before BL 0x190db0c.*
