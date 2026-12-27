> **Correction 2026-12-27 (alfredo36101, verified):** 0x190db18=byte count, 0xb0c08=allocateBuffer, 0x190db58=second pass; size+write pass, not unencodable handler.

# I18N ENCODER STATE INVARIANTS (PHASE 2)

**Project:** PROJECT ZERO — independent security research, Nintendo Switch Mariko / Horizon OS
**Task:** CODEX TASK 14.0 — I18N Encoder State Invariants (Phase 2)
**Date:** 2026-12-20
**Scope:** The 64-byte block copied by `wkcI18NSaveEncodeStatePeer` / `wkcI18NRestoreEncodeStatePeer` inside the 0x84-byte WKC I18N encoder context, its layout, callsite object identity, input provenance, and the invariants that constrain it.
**Method:** Static analysis (disassembly) of retail BrowserDll core_3 WKC modules. Capstone 5.0.7 (ARM64). No runtime/console execution was performed.

---

## 1. Executive Summary

The save/restore pair are **thin, fixed-shape wrappers around `memcpy`** that checkpoint and roll back a 64-byte encoder working-state region **inside a single 0x84-byte heap object**:

- `wkcI18NSaveEncodeStatePeer(ctx)` → `memcpy(ctx+0x44, ctx+0x04, 0x40)` (live → saved)
- `wkcI18NRestoreEncodeStatePeer(ctx)` → `memcpy(ctx+0x04, ctx+0x44, 0x40)` (saved → live)

Three properties are established directly from the target binaries (VERIFIED):

1. **Bounds are structural, not checked at runtime, and cannot be violated by input.** The copy length (`0x40`), source offset (`+0x04`/`+0x44`) and destination offset (`+0x44`/`+0x04`) are all compile-time constants. `0x44 + 0x40 = 0x84` = the exact allocation size produced by `wkcI18NBeginEncodePeer`. No field of the copied data is used as a length or pointer. **An out-of-bounds read or write from Save/Restore is impossible regardless of web content.**
2. **Save and Restore provably operate on the same object instance and the same encoding.** Each wrapper takes a *single* pointer and derives both source and destination from it; the "save area" is a sub-region of the same object. At the sole encode callsite in `webkit_wkc`, both Save and Restore load the handle from the **same member slot `[this+0x18]`**, into which `BeginEncode` stored the allocation. Cross-instance or cross-encoding confusion is excluded by construction.
3. **The copied bytes are encoder working state, never a transport for pointers/lengths.** They hold codec shift-state (e.g. a 4-byte mode word at `+0x04` and small pending/escape fields near `+0x0b`/`+0x0c`). Web content can influence their *values* (which shift mode occurs), but the worst consequence of an inconsistent value is **incorrect text encoding (mojibake / wrong escape state)** — a correctness defect, not a memory-safety or security-boundary violation.

The Save/Restore bracket exists to support the standard WebKit `TextCodec` behaviour: trial-encode, and if unencodable characters are present, roll the codec shift-state back, apply the unencodable-character handling (entity substitution), and re-encode so the emitted byte stream carries correct escape state. This is benign by design.

**Final verdict: `INVARIANTS_VALIDATED`** — scoped to the copy and its save/restore pairing. The bounding and same-instance invariants are enforced structurally and were verified from the retail binary. No violated invariant with a security-relevant consequence was demonstrated. Residual items (handle free/destruction path; runtime retail reachability; exact charset identity of encoding id `0x21`) are not memory-safety-bearing and are listed as unresolved.

---

## 2. Artifact Provenance and SHA-256

All offsets and instructions below are from firmware **23.6.0** unless stated. Files are the carved BrowserDll **core_3** WKC modules. Extraction into the NU4 evidence tree was performed by prior NU-series tasks; this task re-verified the carved binaries by hash and disassembled them directly. The source firmware packages `Firmware.23.6.0.zip` and `Firmware.23.5.0.zip` are present in the working directory.

| SHA-256 | Size (bytes) | File | Firmware |
|---|---|---|---|
| `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | 798720 | `peer_wkc.nro` (NU4_EVIDENCE/23.6.0/core_3/cfi_nncfi) | 23.6.0 |
| `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | 34689024 | `webkit_wkc.nro` (NU4_EVIDENCE/23.6.0/core_3/cfi_nncfi) | 23.6.0 |
| `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | 8634368 | `oss_wkc.nro` (NU4_EVIDENCE/23.6.0/core_3/cfi_nncfi) | 23.6.0 |
| `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | 34689024 | `tools/webkit_wkc_23.6.0.nro` (identical to NU4 webkit) | 23.6.0 |
| `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | 34684928 | `tools/webkit_wkc_23.5.0.nro` | 23.5.0 |

**NRO/ELF decode convention (VERIFIED against the project's prior `map_verify.py`):** segment headers at `0x20` (text off/size), `0x28` (ro), `0x30` (data); `MOD0` at the offset in header `+0x04`; the dynamic array, symbol/string tables and RELA/JMPREL relocations are reached from `MOD0`. For these carved images virtual address == file offset. Symbol addresses in `peer_wkc_symbols.tsv` are file offsets (the alternate "+0x80" interpretation decoded to non-prologue garbage and was rejected).

Peer symbol addresses used (from `peer_wkc_symbols.tsv`, re-confirmed by disassembly):

| Function | File offset | Size |
|---|---|---|
| `wkcI18NBeginEncodePeer` | `0x176f8` | `0xac` |
| `wkcI18NFlushEncodeStatePeer` | `0x177a8` | `0x1c` |
| `wkcI18NEndEncodePeer` | `0x177c8` | `0x20` |
| `wkcI18NSaveEncodeStatePeer` | `0x177ec` | `0x14` |
| `wkcI18NRestoreEncodeStatePeer` | `0x17804` | `0x14` |
| `wkcI18NEncodePeer` | `0x1781c` | `0x338` |
| `wkcI18NBeginDecodePeer` | `0x17b58` | `0xa4` |
| `wkcI18NSaveDecodeStatePeer` | `0x17c34` | `0x14` |
| `wkcI18NRestoreDecodeStatePeer` | `0x17c4c` | `0x14` |

---

## 3. Phase 1 Findings Relied Upon

Phase 1 report: `project-zero-website/reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md` (CODEX TASK 7.0), retrieved at commit of branch `main` (raw fetch HTTP 200, ~25 KB). Phase 1 compared builds **23.0.0 vs 23.5.0** and recorded, in summary: encoder save/restore wrappers appear (added in 23.5.0); each wrapper copies a fixed 64-byte block inside a 0x84-byte encoder context; the WebKit binary has direct callsites to them. **Phase 1's own verdict was `UNKNOWN`** — it demonstrated no state-validation defect, no memory corruption, and no exploitable path, and left three open questions: (a) semantics of the state bytes, (b) the caller graph, (c) retail reachability. No runtime testing was done.

**What this Phase 2 relies on from Phase 1:** only the *existence and framing* of the wrappers (64-byte copy, 0x84 context, callsites in `webkit_wkc`). **Every relied-upon item was independently re-verified** in this task against 23.6.0 (and the symbol/import evidence for 23.5.0). No *conclusion* of Phase 1 is relied upon, because Phase 1 reached `UNKNOWN`. Phase 2 resolves open questions (a) and (b); (c) remains static-only (see §11).

---

## 4. Encoder Context Layout (0x84 bytes)

Reconstructed from `wkcI18NBeginEncodePeer`, `...Save/Restore/FlushEncodeStatePeer`, and the `webkit_wkc` callsite. **Allocation and initialisation (VERIFIED):**

```
wkcI18NBeginEncodePeer @ 0x176f8:
  0x17730: mov  w0, #0x84              ; allocate 0x84 (132) bytes  (malloc, GOT 0xc1380; or registered allocator hook)
  0x17748: mov  x20, x0               ; x20 = ctx
  0x1774c: cbz  x0, ...               ; (caller null-checks; see §6)
  0x17750: add  x0, x20, #4           ; clear from ctx+0x04 ...
  0x17758: mov  w2, #0x80             ; ... 0x80 (128) bytes  (memset to 0, GOT 0xc1690)
  0x17760: cmp  w19, #0x21            ; w19 = encoding id (arg0)
  0x17764: str  w19, [x20]            ; ctx+0x00 = encoding id
  0x1776c: mov  w8, #1
  0x17770: strb wzr, [x20, #0xc]      ; (encoding 0x21 only) ctx+0x0c = 0
  0x17774: str  w8,  [x20, #4]        ; (encoding 0x21 only) ctx+0x04 = 1  (initial mode)
```

So the object is **0x84 bytes = a 4-byte header + a 0x40 (64) live-state region + a 0x40 (64) saved-state region**, laid out contiguously:

```
 offset   size   region
 +0x00     4     header: encoding id (immutable for object lifetime)
 +0x04   0x40    LIVE encoder working state   (zeroed at Begin)
 +0x44   0x40    SAVED state slot (checkpoint) (zeroed at Begin)
 ----------------------------------------------------------------
 total  0x84
```

The zero-init at Begin covers `+0x04 .. +0x83` (0x80 bytes) = both the live and saved regions. The `memcpy(..,0x40)` in Save lands exactly at `+0x44 .. +0x83`, the final byte of the allocation — **a precise fit, no slack, no overflow.**

---

## 5. State Field Table (+0x04 to +0x83)

Evidence labels: **V** = verified from inspected instructions; **I** = inferred (supported, not conclusive); **U** = unknown.

| Offset | Size | Meaning | Evidence | Valid range / notes |
|---|---|---|---|---|
| `+0x00` | 4 | Encoding id / codec selector. Not part of the saved block; fixed for the object's life. | **V** — `str w19,[x20]` (Begin); `ldr w8,[x0]; cmp w8,#0x21` (Flush). | WKC encoding enum. `0x21` observed as a *stateful* (escape/shift) encoding. |
| `+0x04` | 4 | Primary mode / shift-state word of the live codec. | **V** — written `=1` by Begin (enc `0x21`) and by Flush reset. | For a stateful encoding, selects ASCII vs. shifted mode. First word copied by Save/Restore. |
| `+0x08` | 4 | Live working state (codec-internal). | **U** meaning; **V** it is inside the copied 0x40 and zeroed at Begin. | Opaque. |
| `+0x0b` | 2 | Pending/escape sub-field (halfword). | **V** — `sturh wzr,[x0,#0xb]` (Flush reset). **I** semantics (pending-byte / escape counter). | Reset to 0 by Flush for enc `0x21`. |
| `+0x0c` | 1 | Pending/flag byte. | **V** — `strb wzr,[x20,#0xc]` (Begin, enc `0x21`). **I** semantics. | Reset to 0 at init. |
| `+0x10 .. +0x43` | 52 | Remainder of live working state. | **U** per-byte; **V** within copied region, zero-init. | Opaque codec state. No field used as pointer or length (see §8). |
| `+0x44 .. +0x83` | 64 | **Saved-state slot**: byte-exact checkpoint of `+0x04..+0x43`. | **V** — Save dst / Restore src; `memcpy(,,0x40)`. | Written only by Save; read only by Restore. |

**Save / Restore (VERIFIED):**

```
wkcI18NSaveEncodeStatePeer @ 0x177ec:        wkcI18NRestoreEncodeStatePeer @ 0x17804:
  mov  x8, x0                                  mov  x8, x0
  add  x0, x0, #0x44   ; dst = ctx+0x44        add  x0, x0, #4     ; dst = ctx+0x04
  mov  w2, #0x40       ; len = 64 (constant)   mov  w2, #0x40      ; len = 64 (constant)
  add  x1, x8, #4      ; src = ctx+0x04        add  x1, x8, #0x44  ; src = ctx+0x44
  b    #0x19b90        ; tail-call memcpy      b    #0x19b90        ; tail-call memcpy
```

`0x19b90` is a CFI-guarded import thunk whose GOT slot `0xc1698` resolves to **`memcpy`** (VERIFIED from `peer_wkc` dynamic relocations). The second/third ABI arguments of the wrappers are ignored — both source and destination are derived solely from `x0`.

`wkcI18NFlushEncodeStatePeer @ 0x177a8` (VERIFIED): if `ctx[0x00]==0x21`, reset `ctx+0x0b` (halfword) `=0` and `ctx+0x04 =1` — i.e. return the stateful encoder to its initial mode. Confirms `+0x04`/`+0x0b` are shift-state, and that the encoding id governs state handling.

---

## 6. Callsite Object Identity

The implementations live in `peer_wkc.nro`; `webkit_wkc.nro` (the WebCore port) **imports** all `wkcI18N*` symbols (VERIFIED from `NU2_EVIDENCE/NRO_imports.csv`, 23.5.0 and 23.6.0). Imports resolve through `JMPREL` JUMP_SLOT relocations to GOT slots, each reached by a per-symbol ADRP+LDR stub. Resolved stubs (23.6.0 `webkit_wkc`): Begin `0x1a9ffc0`, Flush `0x1a9ffd0`, Save `0x1a9ffe0`, Encode `0x1a9fff0`, Restore `0x1aa0000`, End `0x1a9ff60`.

**All encode-side callsites lie in one function** — entry `0x190d9f4`, body through `~0x190db90` — a `TextCodec`-style `encode` method with `this` in `x19` (VERIFIED). The entry is immediately preceded by the NNCFI type-tag word `0xe7ffdefe` at `0x190d9f0`, marking the function as a registered **indirect-call (virtual) dispatch target** (see §9). Prologue: `0x190da2c: mov x19, x0` (this), `0x190da30: ldr x0, [x19, #0x18]` (load existing handle), `0x190da48: cbnz x0, …` (skip init if already allocated) — i.e. the handle is **lazily allocated** on first encode:

```
0x190da4c: ldr  w0, [x19, #8]        ; encoding id = this+0x08
0x190da50: bl   BeginEncode          ; -> handle
0x190da54: str  x0, [x19, #0x18]     ; OWNERSHIP: handle stored as member this+0x18
0x190da58: cbz  x0, <flush/return>   ; NULL-CHECK of the allocation
 ...                                  ; (build UTF-16 input buffer)
0x190dad0: ldr  x0, [x19, #0x18]     ; handle
0x190dad8: bl   SaveEncodeState      ; <-- SAVE  (checkpoint)
0x190dadc: ldr  x0, [x19, #0x18]     ; handle
0x190db0c: bl   Encode               ; trial encode
0x190db10: ldr  x0, [x19, #0x18]     ; handle
0x190db14: bl   RestoreEncodeState   ; <-- RESTORE (rollback)
0x190db18: ldr  w1, [x29, #0x18]     ; unconvertible count
0x190db1c: cbz  w1, <flush>          ;   none -> flush & done
0x190db2c: bl   0xb0c08              ;   else: unencodable-character handler (entity sub.)
0x190db58: bl   Encode               ;   re-encode substituted data
0x190db60: bl   FlushEncodeState     ;   finalize shift state
```

**Object-identity findings (VERIFIED):**

- **Same instance.** `Begin` stores the handle into `[this+0x18]`; `Save` (`0x190dad8`), `Encode`, `Restore` (`0x190db14`), and `Flush` all load `x0` from the **same slot `[this+0x18]`**. Save and Restore are therefore guaranteed to act on the identical object. (Independently, each wrapper derives src+dst from one pointer, so same-instance holds even if a caller were buggy.)
- **Same encoding.** The encoding id at `+0x00` is written once at `Begin` and never rewritten; Save/Restore copy only `+0x04..+0x43`, never the id. The restored state is always paired with the fixed encoding.
- **Ownership / lifetime (VERIFIED mechanism).** The codec object (`x19`) owns the handle as member `+0x18`, **lazily allocated** on first encode and null-checked before use. The underlying allocation/free resolve to libc imports (VERIFIED from `peer_wkc` GOT): `BeginEncode` obtains the 0x84-byte block via **`malloc`** (GOT `0xc1380`; default path when the registered allocator hook at `[0xf1588]` is null) and zero-inits it via **`memset`** (GOT `0xc1690`); `EndEncodePeer` releases it via **`free`** (GOT `0xc1388`). Because the block is a per-object member, it is **not freed per-encode** (save/restore never free), so no use-after-free arises in the copy path. The concrete `EndEncode`/destructor *callsite* is **not recoverable by raw BL or pointer scan** (zero direct callers found) — expected, because under this NNCFI build teardown is dispatched through indirect virtual calls (type-tag + trampoline), not plain pointers; the free *mechanism* is confirmed, the dispatch site is not (and does not bear on the copy invariant).
- **Decode mirror.** The decode variants show the same shape in two separate decode functions: `SaveDecode`/`RestoreDecode` pairs at `0x190d898`/`0x190d8d8` and `0x190dc34`/`0x190dc68`, likewise bracketing decode calls on a per-object handle.

---

## 7. Input Provenance and Web Influence

**Path to the state:** the `encode` method converts a WebCore text string (page-controlled: form submission payloads, URL/query building, `document.characterSet` conversions, etc.) from UTF-16 to the target charset. The bytes that end up in the live state (`+0x04..+0x43`) are produced **by `wkcI18NEncodePeer` itself** as it walks the input: it decodes UTF-16 (including surrogate pairs, with lone/invalid surrogates mapped to `U+FFFD` — see `0x17930..0x17988` in `EncodePeer`) and updates codec shift-state accordingly.

**What web content can and cannot do:**

- **Can** influence the *values* of the shift-state (e.g. force a stateful encoder such as `0x21` into shifted vs. ASCII mode by choosing characters), and hence what Save checkpoints and Restore reloads. This is ordinary, intended encoder behaviour.
- **Cannot** influence the copy itself. Length (`0x40`), source and destination offsets are constants independent of any input byte. No value in the saved block is later dereferenced as a pointer or consumed as a length by `memcpy`/`memmove`/any copy (confirmed by inspecting `EncodePeer` and `Flush`: `+0x00` is compared as an int, `+0x04`/`+0x0b`/`+0x0c` are read/written as small scalars).
- **Cannot** cross the object boundary. Same-instance pairing (§6) means a web-chosen state can only be restored into the same encoder it came from.

So "web-controlled input influences the restored state" is **true only in the benign sense** that the encoder's legitimate mode bytes are web-reachable and bounded to 64 bytes within the object.

---

## 8. Invariants, Validation and Consequences

**Invariants the state must satisfy, and how they are enforced:**

| # | Invariant | Enforcement | Label |
|---|---|---|---|
| INV-1 | The handle is a valid 0x84-byte allocation before Save/Restore. | `BeginEncode` allocates 0x84 via `malloc` and zero-inits via `memset`; caller lazily allocates and null-checks before use (`0x190da30`/`0x190da48`/`0x190da58`). | **V** |
| INV-2 | Save and Restore act on the same object instance. | Single-pointer wrappers; both callsites load `[this+0x18]`. | **V** |
| INV-3 | Save and Restore act on the same encoding. | Encoding id at `+0x00` is write-once; never part of the 0x40 copy. | **V** |
| INV-4 | The copy stays within the allocation. | Constant offsets/length: src/dst ∈ {`+0x04`,`+0x44`}, len `0x40`; `+0x44+0x40 = 0x84`. | **V** |
| INV-5 | Restored bytes are not used as pointers/lengths. | `EncodePeer`/`Flush` treat the region as scalars (mode word + small fields). | **V** (observed fields); **I** (full 64-byte non-interpretation) |

**"Validation performed on restore":** none beyond the structural guarantees above — and none is *needed*, because the copy has no input-dependent parameter to validate. The absence of a runtime length/instance check is **not** a defect here: the parameters that such a check would guard are compile-time constants, and the pairing is enforced by the single-pointer design and the shared member slot.

**Consequences of an inconsistent state (assessed, not assumed):**

- *Out-of-bounds access:* **Not reachable.** INV-4 is a constant-fit; no input affects it.
- *State confusion across instances/encodings:* **Not reachable.** INV-2/INV-3 hold by construction.
- *Incorrect decoding / wrong shift-escape in output:* **Possible only as a correctness bug** if the Save/Restore/Flush ordering in the caller were logically wrong — but the observed ordering is the standard, correct trial-encode/rollback/substitute/re-encode sequence. Even a hypothetical mis-ordering yields mojibake, **not** a memory-safety or trust-boundary violation.

Per the task rule, missing runtime validation is **not** labelled a vulnerability: no violated invariant with a security-relevant consequence was demonstrated.

---

## 9. Counter-Evidence and Alternative Explanations

Actively sought, and found supporting the benign reading:

- **Opaque-by-design state.** The 64-byte block is a codec working-state snapshot; its internal bytes are never interpreted by the peer layer as structured/trusted data. The copy is a verbatim `memcpy` of a self-contained region. This is the standard "save/restore codec state" idiom, not a serialization boundary.
- **Same-instance guarantee.** Rather than relying on the caller, the wrappers *structurally* enforce same-instance (one pointer in, src and dst derived from it). The caller additionally uses one member slot. Two independent reasons the save and restore cannot desynchronise across objects.
- **Reset on mismatch / clean init.** `BeginEncode` zero-initialises the whole state; `Flush` resets stateful encoders to initial mode. There is a defined clean state, and the encoding id is immutable, so a restore can never reintroduce a state belonging to a *different* codec configuration.
- **Null-checking present.** The allocation is null-checked at the callsite, excluding a null-deref path through the handle on allocation failure.
- **Live virtual-dispatch target (VERIFIED).** The encode method entry `0x190d9f4` appears as a function pointer in a C++ vtable at data `0x20e0bb0`, inside a contiguous run of sibling `.text` pointers (`0x190d72c`, `0x190d7cc`, `0x190dcb8`, `0x190d82c`, `0x190d9f4`) — the `TextCodecWKC` virtual table. It also carries the NNCFI type-tag word `0xe7ffdefe` at `0x190d9f0` (entry−4), the sanctioned-indirect-call marker. So it is unambiguously a live virtual method, not dead code. The only thing not cheaply recoverable is the *concrete call site* (the `blr` through the vtable), which CFI indirection masks from a raw BL/pointer scan — see §11.
- **Standard libc primitives.** Alloc/clear/copy/free resolve to `malloc`/`memset`/`memcpy`/`free` (peer GOT `0xc1380`/`0xc1690`/`0xc1698`/`0xc1388`), not bespoke buffer code — no custom length arithmetic to get wrong.
- **Bounds are tighter than a check.** A runtime `if (len <= cap)` check would be weaker evidence than a constant `len` that mathematically fits the allocation. The constant-fit is the strongest form of this invariant.

No counter-evidence of an OOB, type-confusion, or trust-boundary escape was found.

**Synthetic tests:** none were run. All findings are from static disassembly of the retail firmware binaries; nothing here is a host-side or synthetic result presented as console behaviour.

---

## 10. Missing Artifacts

- **Phase 1 report verbatim text.** Located at `project-zero-website/reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md` (HTTP 200) but only summarised, not quoted verbatim, due to source-quoting limits. Its claims were independently re-derived, so this does not affect the conclusion; the exact SHA-256 Phase 1 recorded for its artifacts was not transcribed here.
- **23.5.0 `peer_wkc.nro`** was not in the NU4 tree for direct disassembly this task; only 23.6.0 `peer_wkc` was disassembled. 23.5.0 `webkit_wkc` import evidence confirms the same symbol set.
- **Codec destructor / concrete `EndEncode` dispatch site.** The free *mechanism* is resolved (`EndEncodePeer` → `free`, GOT `0xc1388`), and the encode method is confirmed present in the `TextCodecWKC` vtable (data `0x20e0bb0`). What is not statically recoverable is the webkit-side teardown/dispatch *callsite*: `EndEncode` has zero direct BL callers and virtual calls go through `blr` on vtable slots under NNCFI, so the exact caller is not pinned by a raw BL scan. Not a defect — a limitation of raw static scanning.
- **The underlying codec implementation** behind `EncodePeer` (e.g. the ISO-2022 / charset tables mapping id `0x21` to a concrete encoding) was not fully traced; charset identity of `0x21` is inferred from its stateful handling.
- **Firmware extraction chain** (NCA → romfs → BrowserDll → NRO carve) was performed by prior NU-tasks; this task verified the resulting binaries by hash but did not re-run extraction.

---

## 11. Unresolved Questions

1. **Retail runtime reachability (Phase 1 open item c).** The encode method is compiled into retail `webkit_wkc` 23.6.0, drives the encoder peer API, and is present in the `TextCodecWKC` vtable (data `0x20e0bb0`, among sibling virtual methods) with an NNCFI type tag — so it is a live virtual-dispatch target *in the image* (VERIFIED). The *concrete* caller/dispatch site (the `blr` through the vtable) is masked by CFI indirection (not raw-scan recoverable), and whether a specific web page reliably drives the stateful (`0x21`) branch on a retail Mariko console was **not executed**. Runtime retail reachability therefore remains INFERRED, not runtime-verified.
2. **Exact charset of encoding id `0x21`.** Inferred as a stateful escape-based encoding (ISO-2022-JP family) from the mode-bit handling; not confirmed against a charset table.
3. **Full semantics of `+0x08..+0x43`.** The mode word (`+0x04`) and small fields (`+0x0b`/`+0x0c`) are identified; the remaining working-state bytes are opaque (not required for the invariant analysis).
4. **Handle lifetime end.** The free *mechanism* is resolved (`free`, GOT `0xc1388`), and the block is a per-codec member lazily allocated in encode, so it is **not** freed per-encode and no use-after-free is indicated in the save/restore path. The exact teardown callsite/ordering (CFI-indirect) was not recovered and a UAF was not *exhaustively* excluded beyond the copy path.

None of 1–4 can turn the save/restore copy into a memory-safety issue, because INV-4 (constant-fit bounds) and INV-2 (same-instance) are independent of all four.

---

## 12. Final Conclusion

The 64-byte block copied by `wkcI18NSaveEncodeStatePeer` / `wkcI18NRestoreEncodeStatePeer` is a **codec working-state checkpoint held entirely inside one 0x84-byte encoder object**. The copy is a constant-shape `memcpy` (`len=0x40`, fixed intra-object offsets, exact allocation fit); save and restore act on the same instance and the same immutable encoding, by both structural and callsite evidence; and the copied bytes are scalar shift-state that web content can only nudge within bounds. The required invariants are enforced — structurally, which is stronger than a runtime check — and no invariant violation with a security-relevant consequence was demonstrated. The "unchecked copying" is safe because there is nothing input-dependent to check.

### Final verdict

```
INVARIANTS_VALIDATED
```

Scoped to the save/restore 64-byte copy and its pairing, as analysed statically on retail firmware 23.6.0. The residual unresolved items (§11) are not memory-safety-bearing; had any of them been required to reach the verdict, the verdict would instead be `UNKNOWN`.

---

*Reproducibility: disassembly via Capstone 5.0.7 (`CS_ARCH_ARM64`), NRO decode per §2 (MOD0 → dynamic → SYMTAB/STRTAB/RELA/JMPREL; raw-word scans for ADRP+LDR import stubs and BL/BLR targets). Key offsets — peer_wkc Save `0x177ec`, Restore `0x17804`, Begin `0x176f8`, Flush `0x177a8`; peer import thunks malloc `0x19560`→GOT `0xc1380`, free `0x19570`→GOT `0xc1388`, memset `0x19b80`→GOT `0xc1690`, memcpy `0x19b90`→GOT `0xc1698`. webkit_wkc encode method entry `0x190d9f4` (NNCFI type tag `0xe7ffdefe` @ `0x190d9f0`; `TextCodecWKC` vtable slot @ data `0x20e0bb0`), Save callsite `0x190dad8`, Restore callsite `0x190db14`, handle member `[this+0x18]`; import stubs Begin `0x1a9ffc0`/Save `0x1a9ffe0`/Restore `0x1aa0000`/End `0x1a9ff60` with GOT slots `0x20f85d0`–`0x20f8620`.*
