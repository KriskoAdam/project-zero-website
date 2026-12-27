> **Correction 2026-12-27 (alfredo36101, verified):** ESC/SO/SI rejected by state machine 0x16250 check 0x16318; 17B buffer only for &#N; text; offsets from ctx+4, not ctx.

# I18N_STATEFUL_CODEC_STATE

**Project Zero — Phase 4 · I18N stateful codec state audit**
Independent security research on Nintendo Switch (Mariko) BrowserDll / Horizon OS NetFront
Analysis date: 2026-12-22 · Static reverse engineering only

---

## 1. Executive Summary

The NetFront peer I18N layer (`peer_wkc.nro`) exposes a small set of C-ABI
conversion entry points (`wkcI18N*Peer`). Each conversion runs against a
per-conversion **context object** allocated by `wkcI18NBeginEncodePeer` /
`wkcI18NBeginDecodePeer`. Phase 1/2 established that HOS 23.5.0 added an
encoder state checkpoint (save/restore) to match the decoder checkpoint that
already existed in 23.0.0, and that each checkpoint copies 64 bytes. Phase 4
audits what that 64-byte region actually contains, whether save/restore
preserves the stateful-codec state coherently across the encode and decode
peers, and whether web-controlled input can drive the designation state into
an inconsistent value that a later conversion trusts.

**Findings (all re-derived from the binary in this report):**

- The context is **0x84 (132) bytes**, laid out as
  `[+0x00]` codec id (4 bytes), `[+0x04..+0x43]` 64-byte **live converter
  state**, `[+0x44..+0x83]` 64-byte **checkpoint slot**. (VERIFIED)
- Save copies `ctx+4 → ctx+0x44` (0x40 bytes) via the imported `memcpy`;
  restore reverses it. In 23.5.0 the encoder and decoder save/restore wrappers
  are **behaviorally identical** and branch to the same `memcpy` PLT stub.
  The codec-id field at `[+0]` lies **outside** the copy and is never rewritten
  after `Begin`. (VERIFIED)
- The one genuinely stateful codec reachable here — id **0x21**, inferred to be
  **ISO-2022-JP** — stores its entire live state within `ctx+0x04 .. ctx+0x12`
  (~15 bytes). The state is **inline** (direct `[state,#imm]` stores, no heap
  pointer), so the 64-byte checkpoint is a **complete superset** of the live
  state and the converter **never writes into the checkpoint slot**. (VERIFIED)
- The ISO-2022-JP **encoder explicitly maps the designation-control code points
  U+001B (ESC), U+000E (SO) and U+000F (SI) to U+FFFD** before they reach the
  state machine (mask `0x0800C000`), so web content cannot inject raw
  designation shifts through the encode peer. Encoded output is produced into a
  bounded 17-byte stack buffer and copied only after an explicit destination
  capacity check. (VERIFIED)

No path was found by which web-controlled input drives an inconsistent
designation that a later conversion trusts in a length- or bounds-relevant
way. The worst observed consequence is mojibake / replacement characters.

**Final verdict: `STATE_COHERENT`** — scoped to the analyzed artifacts
(BrowserDll 23.0.0 and 23.5.0, `core_3/peer_wkc.nro`). BrowserDll 23.6.0 is
**not present** in the evidence set and is explicitly out of scope (see §8).

---

## 2. Artifact Provenance and SHA-256

**Origin.** The analyzed files are the decoded NRO0 images of the NetFront
`peer_wkc` module, extracted from the Nintendo Switch BrowserDll packages and
stored under `analysis/nro_unpacked/<version>/`. Build metadata read from the
packages' `buildinfo/buildinfo.dat`:

| nup_version | revision | platform | config | date | netfront_3 | netfront_0 |
|---|---:|---|---|---|---|---|
| 23.0.0 | 55481 | NX64 | Release | 2026-08-21 11:50 | 3.31.11 | 0.31.2 |
| 23.5.0 | 56238 | NX64 | Release | 2026-10-26 22:47 | 3.31.18 | 0.31.5 |

**SHA-256 of every analyzed file** (computed in this session directly from the
on-disk images with Python `hashlib`; each value also matches
`analysis/manifests/nro_unpacked_manifest.tsv`):

| Version | Core | File | Bytes | SHA-256 |
|---|---|---|---:|---|
| 23.0.0 | core_0 | `nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro` | 1,064,960 | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` |
| 23.0.0 | core_3 | `nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| 23.5.0 | core_0 | `nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro` | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| 23.5.0 | core_3 | `nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |

The primary analysis target is **`core_3/peer_wkc.nro`** (the CFI `cfi_nncfi`
build), because it is the one that gained the encoder checkpoint in 23.5.0 and
is the build with webkit import consumers. `core_0` is cross-checked.

**Tooling.** Python 3.13.14, Capstone 5.0.9 (`CS_ARCH_ARM64`). The NRO0 parser
re-implements the segment/MOD0/dynamic/dynsym walk; all addresses, sizes,
offsets and relocations below were decoded from the images listed above, not
copied from prior reports. Prior numeric claims were independently reproduced.

---

## 3. Prior Findings Relied Upon

The task named three prior reports under `reports/i18n-*`. **None of the three
named files is present in this evidence set** (searched the entire working tree
and the local `project-zero-switch-mariko` repository):

- `reports/i18n-decode-peer-audit/I18N_DECODE_PEER_AUDIT.md` (Phase 3) — **absent**
- `reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md` (Phase 2) — **absent**
- `reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md` (Phase 1) — **absent**

Per the task rule, I do not guess substitutes for them and I do not import their
conclusions. A differently-named local Phase 1/2 pair exists and was read for
orientation only:

- `Collected/02_Research_Reports/Downloads_reports/reports/i18n/research_report.md`
- `Collected/.../reports/i18n/functional_comparison.md`

From that orientation material I **reproduced and re-verified** (not assumed):
the 64-byte checkpoint copy, the save/restore address table, and the symbol
extents. The "INVARIANTS_VALIDATED" Phase 3 verdict referenced by the task
could not be read and is **not relied upon**; the charset dispatch and the
"id 0x21 = ISO-2022-JP" identity are re-derived below from the binary itself.

Everything in §4–§6 stands on the artifacts in §2 alone.

---

## 4. Main Analysis

### 4.1 Context object layout (0x84 bytes) — VERIFIED

`wkcI18NBeginDecodePeer` (23.5.0 core_3 @ `0x17b58`) and
`wkcI18NBeginEncodePeer` (@ `0x176f8`) both allocate **0x84 bytes**
(`mov w0,#0x84; bl 0x10e0`/`0x19560`), then `memset(ctx+4, 0, 0x80)`
(`add x0,x20,#4; mov w1,wzr; mov w2,#0x80; bl 0x19b80`), then store the caller's
codec id at `[ctx+0]` (`str w19,[x20]`).

```
offset   size   meaning
+0x00    4      codec id (enum from caller; immutable after Begin)
+0x04    0x40   live converter state (64 bytes)      <-- saved region
+0x44    0x40   checkpoint slot (64 bytes)           <-- save destination
                                                     total = 0x84 (132)
```

In 23.0.0 the **decode** context is also 0x84 (it already had a checkpoint),
but the **encode** context is only **0x44 (68) bytes**
(`wkcI18NBeginEncodePeer` @ `0x14cec`: `mov w0,#0x44`), i.e. `[+0]` id +
`[+4..+0x43]` state, **with no checkpoint slot** — consistent with the absence
of `wkcI18NSaveEncodeStatePeer` in 23.0.0. 23.5.0 grows the encode context to
0x84 and adds the slot. (VERIFIED from the two Begin bodies.)

### 4.2 Stateful codec ids and designation set — VERIFIED / INFERRED

The codec id is a small enum the WebKit caller passes to `Begin`. Conversions
dispatch on it through jump tables:

- Encode converter dispatcher `0x15c40`: `cmp w0,#0x29; ...` byte table at
  `0x66cb6`, case base `0x15c64`. Id **0x21 → case `0x15ce0`**, which does
  `mov x0,x1` (state pointer) and tail-calls **`0x16250`**.
- Decode converter dispatcher `0x15944`: byte table `0x66c8c`, case base
  `0x15968`. Id **0x21 → case `0x15a20` → `0x15f74`** (state in `x0`).
- Decode reset/init helper `0x15ecc`: handles ids `0x1d..0x29` and `0`.

**Which id is the stateful one:**

- 23.0.0 special-cases id **0x35 (53)** in `BeginDecode` (`cmp w19,#0x35`),
  `FlushEncodeState` and `FlushDecodeState` (`cmp …,#0x35`).
- 23.5.0 special-cases id **0x21 (33)** in `BeginEncode` (`cmp w19,#0x21`) and
  `FlushEncodeState` (`cmp w8,#0x21`); decode init is generalized into `0x15ecc`.

The special-cased id therefore **changed from 0x35 (23.0.0) to 0x21 (23.5.0)**.
This is consistent with a renumbered encoding enum between NetFront 3.31.11 and
3.31.18 (INFERRED — no numeric-id→label name table was located in the evidence,
so the renumbering is not proven by a symbol map).

**Why 0x21 is ISO-2022-JP (INFERRED, strong):** the encoder body itself contains
the ISO-2022-JP-specific input prohibition. At `0x17988` and `0x17a28`:

```
cmp  w8, #0x21            ; w8 = ctx codec id
b.ne …
cmp  w3, #0x1b            ; w3 = scalar value
b.hi …
mov  w9, #0xc000 ; movk w9,#0x800,lsl#16   -> 0x0800C000
lsl  w8, #1, w3
tst  w8, w9
b.eq …
mov  w3, #0xfffd          ; replace with U+FFFD
```

`0x0800C000` has bits 14, 15 and 27 set → U+000E (SO), U+000F (SI), U+001B
(ESC). These are exactly the three code points the WHATWG ISO-2022-JP encoder
is required to refuse because they would corrupt the escape/designation stream.
No other codec has that prohibition set. I therefore treat id 0x21 as the
stateful ISO-2022-JP codec whose designation state (current character set
G0 = ASCII / JIS X 0208 / Roman) lives in the context.

### 4.3 State field reconstruction — VERIFIED

Which bytes of the live region actually hold designation/shift state, from the
init/flush/convert bodies (23.5.0 core_3, state base = `ctx+4`):

| Writer | Offsets written (relative to `ctx`) | Meaning (observed) |
|---|---|---|
| `BeginEncode` id 0x21 (`0x1776c`) | `[+4]=1`, `[+0xc]=0` | initial mode word = 1 (ASCII), pending byte cleared |
| `FlushEncodeState` id 0x21 (`0x177a8`) | `[+4]=1`, `[+0xb..+0xc]=0` | reset mode to ASCII, clear 2 pending bytes |
| ISO-2022-JP encoder `0x16250` | `[+4]` only | updates mode word |
| ISO-2022-JP decoder `0x15f74` | `[+4]`, `[+8]`, `[+9]`, `[+0xa]`, `[+0xb]`, `[+0xd..+0xe]` | mode word + pending/lead bytes + 2-byte scratch |
| `decode reset 0x15ecc` (ids 0x1d-0x29) | `[+4 .. +0x12]` max | per-codec reset |

**Maximum live-state offset written by any stateful path is `ctx+0x12`**
(the decoder's `sturh w8,[x0,#0xd]` with `x0 = ctx+4`). Every store is a direct
`[state,#imm]` with a small immediate — the state is **inline**, never a pointer
into a separately-allocated converter object. (VERIFIED by a store-offset scan
over `0x16250` and `0x15f74` disassembled to their `ret`.)

### 4.4 Save/restore coherence — VERIFIED

Re-derived wrapper bodies (sizes and addresses from the dynsym):

23.5.0 core_3 — all four wrappers are 20 bytes and branch to `0x19b90`:

| Symbol | Addr | Body |
|---|---|---|
| `wkcI18NSaveEncodeStatePeer` | `0x177ec` | `x8=x0; x0=x0+0x44; w2=0x40; x1=x8+4; b 0x19b90` |
| `wkcI18NRestoreEncodeStatePeer` | `0x17804` | `x8=x0; x0=x0+4; w2=0x40; x1=x8+0x44; b 0x19b90` |
| `wkcI18NSaveDecodeStatePeer` | `0x17c34` | identical to SaveEncode |
| `wkcI18NRestoreDecodeStatePeer` | `0x17c4c` | identical to RestoreEncode |

The PLT stub `0x19b90` (`adrp x16,#0xc1000; ldr x17,[x16,#0x698]; …`) resolves
through GOT slot `0xc1698`, relocation type **1026 (R_AARCH64_JUMP_SLOT)**, to
the import **`memcpy`**. 23.0.0 core_3 decoder wrappers (`0x14f90`/`0x14fa8`)
resolve identically through stub `0x1c5c0` → slot `0xf9698` → `memcpy`.
(VERIFIED by re-walking `.rela.plt` from disk.)

Coherence consequences:

1. **The copy captures the complete live state.** Live state spans at most
   `ctx+4..ctx+0x12` (§4.3); the save copies `ctx+4..ctx+0x43` (64 bytes). The
   save is a strict superset — no designation/shift field can be truncated or
   lost. (VERIFIED)
2. **The converter never touches the slot.** No stateful converter writes above
   `ctx+0x12`, so the checkpoint in `ctx+0x44..0x83` cannot be clobbered by an
   in-progress conversion between a save and its restore. (VERIFIED)
3. **No pointer aliasing.** Because state is inline, copying 64 bytes copies
   values, not a shared heap handle. A save/restore cannot produce two contexts
   aliasing one converter object (no double-free / use-after-free class here).
   (VERIFIED)
4. **Encode and decode peers pair with themselves.** Each wrapper takes a single
   `ctx` pointer (`x0`) and copies **within that one object** (slot is in-object).
   There is no two-object API by which an encoder checkpoint could be loaded into
   a decoder context or vice versa. (VERIFIED)
5. **Cross-codec restore is not reachable.** The id at `[ctx+0]` is written once
   in `Begin` and **never rewritten** by Encode, Decode, Flush, Save, Restore or
   End (confirmed: none of those bodies stores to `[ctx+0]`). The checkpoint slot
   does not include `[+0]`. So within an object the id-vs-state pairing is
   invariant across a save→restore, and there is no API to move a saved blob to
   an object carrying a different id. "State saved under one id, restored under
   another" is therefore **not constructible** through this interface. (VERIFIED)

### 4.5 Output bounding on the stateful encode path — VERIFIED

`wkcI18NEncodePeer` (23.5.0 @ `0x1781c`) produces each unit's bytes into a
17-byte stack buffer at `x29-0x11`, then:

```
0x17a68: bl 0x18f30        ; measure produced length -> w27
0x17a74: cbz x24, …        ; no destination -> size-only pass
0x17a78: cmp w22, w27      ; w22 = remaining destination capacity
0x17a7c: b.lo …            ; if capacity < needed, do NOT copy (stop)
0x17a88: mov x0,x24; bl 0x19b90 (memcpy) of w27 bytes
```

The escape sequences that express designation changes (`ESC $ B`, `ESC ( B`,
`ESC ( J`) are emitted through this measured, capacity-checked buffer. A longer
output caused by a state transition cannot overrun the destination; it is either
copied in full or the loop stops with the produced count reported to the caller.
Decode errors produce U+FFFD (`mov w8,#0xfffd; strh w8,[x24]`), and both paths
report consumed/produced counts through caller out-parameters, not through any
cached state value.

---

## 5. Reachability / Runtime Relevance

- **Entry surface.** `peer_wkc.nro` core_3 exports the `wkcI18N*Peer` functions
  as dynamic symbols; the Phase 1/2 material notes matching `webkit_wkc` imports
  for the new 23.5.0 encoder save/restore pair, establishing a consumer
  interface inside the browser core. Exact caller sequence is **not** established
  here (INFERRED consumer exists; call order UNKNOWN).
- **Web influence on the decoder is by design.** ISO-2022-JP decoding of
  attacker-controlled bytes legitimately drives the designation state machine
  (that is the codec's defined job). Per §4.3 the resulting state is ≤15 inline
  bytes and per §4.5 the output is bounded and error-sanitized.
- **Web influence on the encoder is blocked at the control chars.** §4.2 shows
  ESC/SO/SI are forced to U+FFFD before the state machine, so web text cannot
  inject raw designation shifts through the encode peer.
- **Lifetime.** `wkcI18NEndEncodePeer`/`EndDecodePeer` (`0x177c8`/`0x17c10`) free
  the context through an indirect free pointer (`ldr x1,[x8,#0x590]`). The
  context is per-conversion; nothing observed carries a live context (or its
  checkpoint) across independent page conversions. Persistence of state "across
  conversions" in the sense of distinct Begin/End lifetimes is therefore **not**
  supported by the evidence (INFERRED: no cross-conversion persistence).
- **No on-device execution was performed.** All of the above is static.

---

## 6. Security Impact Assessment

- **Memory safety of save/restore:** no defect. The checkpoint is a value copy
  of a superset of the inline state; it cannot alias heap, cannot truncate
  state, and cannot be clobbered by conversion. (VERIFIED)
- **Designation-state injection via encoder:** mitigated at source (ESC/SO/SI →
  U+FFFD). (VERIFIED)
- **Designation-state manipulation via decoder:** reachable by web bytes by
  design, but bounded state + bounded, sanitized output ⇒ **mojibake /
  replacement characters only**, no length or bounds consequence found.
  (VERIFIED for the ISO-2022-JP path traced; see §7 residual.)
- **Cross-codec / cross-peer state confusion:** not constructible through the
  exported interface (immutable id, in-object slot, single-pointer wrappers).
  (VERIFIED)

Net: on the analyzed artifacts the stateful-codec state handling is coherent and
no web-input-driven state inconsistency with security (length/bounds) relevance
was found.

---

## 7. Counter-Evidence and Alternative Explanations

Actively sought, and how each resolves:

1. **"The wrappers don't check the codec id, so a wrong-codec restore could
   corrupt state."** The absence of an id check *is* real, but it is harmless
   here: the slot is inside the same object, the id is immutable after `Begin`,
   and there is no two-object restore API. The id-vs-state pairing cannot change
   across a save→restore. (Resolved — see §4.4 pt. 4–5.)
2. **"64 bytes might truncate a larger converter state."** Checked by scanning
   every store the stateful encoder/decoder makes to the state pointer: the
   maximum is `ctx+0x12`, far below the `ctx+0x43` save boundary. If a future
   codec stored state above `+0x43` this would become a defect — but no codec
   traced here does. (Resolved for the codecs examined; residual below.)
3. **"The 64 bytes might hold a pointer to a heap converter, so copying it
   aliases."** The stores are direct `[state,#imm]` with small immediates and
   `Begin` memsets the region and writes inline scalars; no pointer is written
   into or read out of the state as an indirection target on the traced paths.
   (Resolved — state is inline.)
4. **"ESC injection through the encoder could still desync the decoder on the
   other side."** The encoder refuses ESC/SO/SI (→U+FFFD); it cannot emit a raw
   lone ESC from input. Legitimate designation escapes it *does* emit go through
   the measured, capacity-checked buffer. (Resolved.)
5. **Residual / not fully excluded:** I traced the ISO-2022-JP converter
   (id 0x21) end-to-end. The dispatch tables cover ids `0x00..0x29`; I did **not**
   exhaustively disassemble every other codec's inner routine to prove none of
   them writes above `ctx+0x43` or stores a heap pointer into the state. The
   strong inline-init evidence (tiny `Begin` footprints, 0x80 memset, 64-byte
   copy reused unchanged for every codec) makes a larger hidden state unlikely
   but not formally excluded. This is the main reason the central no-truncation
   claim is scoped to the codec traced.

Alternative explanation for the 23.5.0 encoder-checkpoint addition: a
sizing/measurement pass followed by an output pass (the historical WKC pattern).
This is consistent with §4.5 (the function already supports a destination-less
size pass) and does not change the coherence conclusion.

---

## 8. Missing Artifacts

- **The three named prior reports** (`I18N_DECODE_PEER_AUDIT.md`,
  `I18N_ENCODER_STATE_INVARIANTS.md`, `I18N_STATE_ANALYSIS.md`) — not present at
  the stated paths or anywhere in the tree. Their conclusions, including the
  Phase 3 "INVARIANTS_VALIDATED" verdict, were **not** relied on.
- **BrowserDll 23.6.0 / `peer_wkc.nro` 23.6.0** — not present. Only system
  firmware NCAs exist for 23.6.0; no 23.6.0 BrowserDll NRO is in the evidence
  set. The newest analyzed browser build is 23.5.0. All §4–§6 conclusions are
  scoped to 23.0.0 / 23.5.0.
- **Numeric encoding-id → label (enum) table** — not located. The id 0x21 =
  ISO-2022-JP identity is inferred from the encoder's ESC/SO/SI prohibition, not
  from a name map.
- **Original BrowserDll `.nro.lz4` ZIPs** — not present; the decoded NRO0 images
  under `analysis/nro_unpacked/` were analyzed. Their SHA-256 values match
  `analysis/manifests/nro_unpacked_manifest.tsv`.
- **Runtime / on-device trace** — none. No disruptive testing was or should be
  performed against a retail console.

---

## 9. Unresolved Questions

1. Does any non-ISO-2022-JP codec (ids other than 0x21/0x35) store state above
   `ctx+0x43` or store a heap pointer into the inline state? (Not exhaustively
   disassembled.)
2. What is the exact WebKit caller sequence around the new encoder checkpoint,
   and can web content select ISO-2022-JP for *encoding* (output), not just
   decoding? (Consumer interface exists; order and exposure unverified.)
3. Is 0x35 (23.0.0) the same encoding as 0x21 (23.5.0) under a renumbered enum,
   or a different codec? (Renumbering inferred, not proven.)
4. Does BrowserDll 23.6.0 preserve this layout and these guards? (Artifact
   absent.)
5. On-device behavior of a destination-less (size-only) encode pass with respect
   to state advancement. (Static analysis shows the capacity-check path; not
   runtime-confirmed.)

---

## 10. Final Conclusion

For BrowserDll `core_3/peer_wkc.nro` at HOS 23.0.0 and 23.5.0, the stateful
codec (ISO-2022-JP, id 0x21) keeps its entire designation/shift state inline in
the first ~15 bytes of a 64-byte live region; the save/restore checkpoint copies
the full 64-byte region into an in-object slot via `memcpy`, with the codec id
held immutably outside the copy. The encoder and decoder checkpoints are
behaviorally identical, operate strictly within a single context object, and
cannot lose, truncate, alias, or cross-pair state. Web-controlled input cannot
inject designation-control characters through the encoder (ESC/SO/SI → U+FFFD),
and decoder-driven designation changes are bounded and sanitized, yielding at
most mojibake rather than any length- or bounds-relevant inconsistency. No
coherence defect was found on the analyzed artifacts.

The residual (other codecs not exhaustively traced; 23.6.0 absent; enum map and
runtime unverified) is scoped and does not contradict the evidence gathered.

### Verdict: `STATE_COHERENT`

Scope: BrowserDll 23.0.0 (rev 55481) and 23.5.0 (rev 56238), `core_3`
`peer_wkc.nro`, SHA-256 as listed in §2. Not a statement about 23.6.0.

---

### Appendix A — Reproduction

From the images in §2 (Python 3 + `pip install capstone`):

1. **Hashes + symbol extents** — parse each NRO0, `hashlib.sha256`, walk dynsym
   for `wkcI18N*` (values/sizes in §4.4, §2).
2. **Wrapper bodies** — disassemble the Save/Restore/Begin/Flush/End symbols
   (ARM64) and read the copy immediates `+4 ↔ +0x44`, `w2=0x40`.
3. **memcpy resolution** — from each wrapper's terminal `b`, follow the PLT stub
   (`adrp`+`ldr`), compute the GOT slot, match it in `.rela.plt`
   (R_AARCH64_JUMP_SLOT) and read the import name `memcpy`.
4. **Dispatch + state footprint** — follow encode table `0x66cb6`/`0x15c64` and
   decode table `0x66c8c`/`0x15968` to the id-0x21 cases (`0x16250`, `0x15f74`),
   disassemble to `ret`, collect `[state,#imm]` store offsets (max `+0xe`).
5. **Encoder guard** — at `0x17988`/`0x17a28` read `cmp #0x21`, `cmp #0x1b`,
   mask `0x0800C000`, `mov w3,#0xfffd`.

(Working scripts used for this report are session-local under the analysis
scratchpad; they read only the files in §2.)
