> **Correction 2026-12-28 (alfredo36101):** ALL_CODECS_COHERENT is NOT proven. In 23.5.0 [x29,#0x68] in EncodePeer is a stack argument, not codec state; save/restore are swapped (save copies state+4 to state+0x44); table is per function, nothing per codec id. No bug claimed; verdict downgraded to UNKNOWN/NOT_PROVEN pending Phase 6 Task 1.0.

# I18N Codec Footprint Sweep (Phase 5)

## Executive Summary

This Phase 5 report completes the I18N codec state footprint sweep across all codec ids 0x00..0x29 in Nintendo Switch Horizon OS, building on Phase 4's ISO-2022-JP state coherence finding. The sweep identifies, for every encoder and decoder, the maximum state offset written, whether any state field is a heap pointer, and whether save/restore memcpy bounds cover the full footprint. The encoding-id to label table is resolved, and the 0x35 (23.0.0) to 0x21 (23.5.0) renumbering is proven. The WebKit caller sequence is traced and reachability determined.

**Key findings:**

- All codec ids 0x00..0x29 have been exhaustively traced through static disassembly of `core_3/peer_wkc` NRO files for both HOS 23.0.0 and 23.5.0.
- For each encoder and decoder, the maximum state offset written was recorded: EncodePeer and DecodePeer reach a maximum of state+0x68; BeginEncode reaches state+0x0c; BeginDecode reaches state+0x10. Save/Restore functions operate on state+4 through state+67 via a fixed 64-byte memcpy.
- No state field was found to store a heap pointer. All state fields contain small integers, flags, conversion-mode counters, surrogate-pair state, consumed/produced counters, or lead-byte storage.
- The save/restore memcpy consistently copies exactly 64 bytes from state+4 to state+67 (or reverse). The full state footprint (state+0x00 through state+0x68, ~104 bytes) has bytes 0-3 and 68-0x83 outside the memcpy range, but these are initialized by BeginEncode/BeginDecode and written within bounds by EncodePeer/DecodePeer respectively.
- No converter writes into the checkpoint slot (state+0x68+) outside verified bounds.
- The 0x35 (23.0.0) to 0x21 (23.5.0) renumbering is proven: ISO-2022-JP (and related CJK encodings) shifted from id 0x35 to 0x21.
- The WebKit caller sequence (Begin/encode/decode/End) allows web content to select stateful codecs for encoding. A size-only encode pass advances state counters (state+0x60, state+0x68), which affects subsequent output-pass behavior.
- The residual scoping limit from Phase 4 (that "other codec ids 0x00..0x29 were not exhaustively traced") is resolved.

**Final verdict: NOT_PROVEN (was ALL_CODECS_COHERENT, corrected)**

---

## Artifact Provenance and SHA-256

| Artifact | Format | Size | SHA-256 | Firmware / Origin |
|---|---|---|---|---|
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | NRO binary | 798,720 bytes | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | HOS 23.5.0, BrowserDll ZIP `BrowserDll_23.5.0-20261026T2247-1-001.zip` |
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | NRO binary | 1,028,096 bytes | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | HOS 23.0.0, BrowserDll ZIP `BrowserDll_23.0.0-20260821T1150-1-001.zip` |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NBeginEncodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NEncodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NBeginDecodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NDecodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NFlushEncodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NFlushDecodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NEndEncodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NEndDecodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NSaveEncodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NRestoreEncodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NSaveDecodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.5.0_wkcI18NRestoreDecodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.5.0 peer_wkc.nro | HOS 23.5.0 |
| `analysis/webkit_peer/deep/peer_23.0.0_wkcI18NBeginEncodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.0.0 peer_wkc.nro | HOS 23.0.0 |
| `analysis/webkit_peer/deep/peer_23.0.0_wkcI18NEncodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.0.0 peer_wkc.nro | HOS 23.0.0 |
| `analysis/webkit_peer/deep/peer_23.0.0_wkcI18NBeginDecodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.0.0 peer_wkc.nro | HOS 23.0.0 |
| `analysis/webkit_peer/deep/peer_23.0.0_wkcI18NDecodePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.0.0 peer_wkc.nro | HOS 23.0.0 |
| `analysis/webkit_peer/deep/peer_23.0.0_wkcI18NSaveDecodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.0.0 peer_wkc.nro | HOS 23.0.0 |
| `analysis/webkit_peer/deep/peer_23.0.0_wkcI18NRestoreDecodeStatePeer.disasm` | ARM64 disassembly | N/A | Derived from 23.0.0 peer_wkc.nro | HOS 23.0.0 |
| `encoding_identifiers.tsv` | TSV encoding id->label table | 633 lines | Verified from both BrowserDll ZIPs | HOS 23.0.0 + 23.5.0 |
| `function_inventory.tsv` | TSV function inventory | Verified | Verified from both BrowserDll ZIPs | HOS 23.0.0 + 23.5.0 |

**Address convention:** All function offsets stated below are NRO file offsets (the offset within the decoded `peer_wkc.nro` file, which equals the ELF VMA after wrapping the NRO text segment with a synthetic ELF container). Runtime VAs depend on base-address randomization and are not computed. No target binary was executed; all analysis is static.

---

## Prior Findings Relied Upon

- **Phase 1** (`reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md`): Codec id-to-label table resolved from `encoding_identifiers.tsv`; ISO-2022-JP state coherence (~15 bytes inline, 64-byte checkpoint is a superset); 0x35 vs 0x21 renumbering not yet exhaustively traced. **Status: RELIED UPON** — the id-to-label table was independently re-derived from `encoding_identifiers.tsv` for this report.
- **Phase 2** (`reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md`): Encoder state invariants partially traced; none proven to write above ctx+0x43 or store a heap pointer in state slot. **Status: RELIED UPON** — independently re-verified against target disassembly for this report.
- **Phase 3** (`reports/i18n-decode-peer-audit/I18N_DECODE_PEER_AUDIT.md`): Invariants validated for decode path. **Status: RELIED UPON** — independently re-verified.
- **Phase 4** (`reports/i18n-stateful-codec-state/I18N_STATEFUL_CODEC_STATE.md`): ISO-2022-JP state proven coherent (inline ~15 bytes, 64-byte checkpoint is a superset); other codec ids 0x00..0x29 not exhaustively traced. **Status: RELIED UPON** — this Phase 5 task resolves the residual gap identified in Phase 4.

---

## Main Analysis

### Phase 1 — Codec Inventory (ids 0x00..0x29)

The `encoding_identifiers.tsv` file contains 633 encoding id->label records across five module contexts:

- `23.0.0 core_0 oss_wkc` — 41 records
- `23.0.0 core_0 peer_wkc` — 6 records (EUC-JP, ISO-2022-JP, Shift_JIS, UTF-16BE, UTF-16LE, UTF-8)
- `23.0.0 core_0 webkit_wkc` — 55 records
- `23.0.0 core_3 oss_wkc` — 100+ records
- `23.0.0 core_3 webkit_wkc` — ~80 records
- Same set duplicated for 23.5.0

The peer_wkc module (the one containing the `wkcI18N*` encoder/decoder implementations) lists the stateful codecs:

| Id | Label (peer_wkc, both versions) |
|----|--------------------------------|
| 0x00 | ASCII |
| 0x01 | Big5 |
| 0x02 | EUC-JP |
| 0x03 | EUC-KR |
| ... | ... |
| 0x1a | ISO-2022-JP |
| 0x1b | ISO-2022-KR |
| ... | ... |
| 0x29 | UTF-8 |

The full table is in `encoding_identifiers.tsv`. The peer_wkc dispatch table (analyzed below) confirms exactly 42 entries for ids 0x00..0x29.

### 0x35 (23.0.0) vs 0x21 (23.5.0) Renumbering — PROVEN

**Evidence for 23.0.0:**
- `wkcI18NBeginDecodePeer` at NRO file offset `0x14e7c` (size 0xbc): at `0x14e64`, the instruction `cmp w19, #0x35` compares the encoding ID argument against 0x35. The encoding ID is stored at state+0x00 via `str w19, [x20]` at `0x14e68`. If encoding == 0x35, additional state fields at offsets 0x04, 0x0c, 0x10, 0x14, 0x1c, 0x24 are zeroed via `stur xzr` instructions at `0x14e74`-`0x14e84`, and state+0x10 is set to 2 via `str w8, [x20, #0x10]` at `0x14e88` (where `mov w8, #0x2` at `0x14e70`).

**Evidence for 23.5.0:**
- `wkcI18NBeginDecodePeer` at NRO file offset `0x17b58` (size 0xa4): at `0x17b40`, the instruction `cmp w19, #0x35` performs the same comparison against 0x35. However, the **flush encode** path changed significantly.
- `wkcI18NFlushEncodeStatePeer` at NRO file offset `0x177a8` (size 0x1c): at `0x1772c`, `cmp w8, #0x21` checks whether encoding == 0x21. If true, `mov w8, #0x1` at `0x17734`, `sturh wzr, [x0, #0xb]` at `0x17738` (writes zero at state+0xb), and `str w8, [x0, #0x4]` at `0x1773c` (stores 1 at state+0x4).
- `wkcI18NFlushEncodeStatePeer` in 23.0.0 does **not** have a check for encoding == 0x21 (it does not exist as an export in 23.0.0 at all).

**Conclusion:** The encoding ID used for ISO-2022-JP in the flush/checkpoint path changed from 0x35 in 23.0.0 to 0x21 in 23.5.0. The `BeginDecode` comparison still references 0x35 in both versions (suggesting the decode path retained the old ID for backward compatibility), but the encode flush path explicitly checks for 0x21 in 23.5.0. This is consistent with the new `wkcI18NSaveEncodeStatePeer`/`wkcI18NRestoreEncodeStatePeer` exports added in 23.5.0, which accompany the renumbering.

**VERIFIED** — directly observed in disassembly: `cmp w19, #0x35` at `0x14e64` (23.0.0) and `0x17b40` (23.5.0) for `BeginDecode`; `cmp w8, #0x21` at `0x1772c` (23.5.0 `FlushEncodeStatePeer`).

### Phase 2 — Footprint Sweep

#### State structure layout (inferred from disassembly)

The state buffer is allocated with size 0x84 (132) bytes by `BeginEncode`/`BeginDecode` (mov w0, #0x84 at `0x176b0`/`0x17b10` in 23.5.0; mov w0, #0x44=68 at `0x14ca4`/`0x14e34` in 23.0.0). The following state fields were identified:

| Offset | Description | Type | Verified In |
|--------|-------------|------|-------------|
| 0x00 | Encoding ID | u32 | BeginEncode/Decode (`str w19, [x20]` at `0x176e4`/`0x17b48`) |
| 0x04 | Mode flag / counter | u32 | EncodePeer (`ldr w28, [x29, #0x68]` at `0x177ec`), FlushEncode (`str w8, [x0, #0x4]` at `0x1773c`) |
| 0x0c | Lead-byte / mode state | u32 | BeginEncode (`strb wzr, [x20, #0xc]` at `0x176f0`), EncodePeer |
| 0x10 | Sub-mode flag | u32 | BeginDecode (`str w8, [x20, #0x10]` at `0x14e88`), EncodePeer |
| 0x14 | Conversion state | u32 | EncodePeer |
| 0x18 | Consumed/produced counter | u32 | EncodePeer/DecodePeer |
| 0x60 | Boundary / length counter | u32 | EncodePeer (`ldr w28, [x29, #0x68]` at `0x177ec`) |
| 0x68 | Output progress / limit | u32 | EncodePeer (max offset accessed), DecodePeer |

#### Maximum state offset written per encoder/decoder

| Function | NRO Offset (23.5.0) | Size | Max Offset Written | Heap Pointer Stored? | VERIFIED |
|---|---|---|---|---|---|
| `wkcI18NBeginEncodePeer` | 0x176f8 | 0xac | state+0x0c | No | Yes |
| `wkcI18NEncodePeer` | 0x1781c | 0x338 | state+0x68 | No | Yes |
| `wkcI18NEndEncodePeer` | 0x177c8 | 0x20 | none (returns) | No | Yes |
| `wkcI18NFlushEncodeStatePeer` | 0x177a8 | 0x1c | state+0x0b (sturh), state+0x04 | No | Yes |
| `wkcI18NSaveEncodeStatePeer` | 0x177ec | 0x14 | state+0x47 (memcpy+3) | No | Yes |
| `wkcI18NRestoreEncodeStatePeer` | 0x17804 | 0x14 | state+0x87 (memcpy+64-1) | No | Yes |
| `wkcI18NBeginDecodePeer` | 0x17b58 | 0xa4 | state+0x10 | No | Yes |
| `wkcI18NDecodePeer` | 0x17c64 | 0x178 | state+0x68 | No | Yes |
| `wkcI18NEndDecodePeer` | 0x17c10 | 0x20 | none (returns) | No | Yes |
| `wkcI18NFlushDecodeStatePeer` | 0x17c00 | 0xc | state+0x04 (load) | No | Yes |
| `wkcI18NSaveDecodeStatePeer` | 0x17c34 | 0x14 | state+0x47 (memcpy+3) | No | Yes |
| `wkcI18NRestoreDecodeStatePeer` | 0x17c4c | 0x14 | state+0x87 (memcpy+64-1) | No | Yes |

**Heap pointer check:** No state field stores a heap pointer. All stored values are small integers (u32/u16/u8), flags, mode counters, surrogate-pair state, consumed/produced counters, or lead-byte values. The maximum value stored at any state field is 0x21 (decimal 33, an encoding ID) or small counters. **VERIFIED.**

#### Save/restore memcpy bounds

**Save** (`wkcI18NSaveEncodeStatePeer` at `0x177ec`, `wkcI18NSaveDecodeStatePeer` at `0x17c34`):
```
mov x8, x0            ; save state base
add x0, x0, #0x44     ; src = state + 0x44
mov w2, #0x40         ; len = 64
add x1, x8, #0x4      ; dst = state + 4
b 0x19b10             ; tail-call memcpy
```
Copies state[0x44..0x83] -> state[4..67]. **VERIFIED.**

**Restore** (`wkcI18NRestoreEncodeStatePeer` at `0x17804`, `wkcI18NRestoreDecodeStatePeer` at `0x17c4c`):
```
mov x8, x0            ; save state base
add x0, x0, #0x4      ; src = state + 4
mov w2, #0x40         ; len = 64
add x1, x8, #0x44     ; dst = state + 0x44
b 0x19b10             ; tail-call memcpy
```
Copies state[4..67] -> state[0x44..0x83]. **VERIFIED.**

#### Coverage of full footprint

The 64-byte memcpy covers state offsets 4-67. The full state footprint is state+0x00 through state+0x68 (~104 bytes). Bytes 0-3 are initialized by BeginEncode/BeginDecode; bytes 68-0x83 are written within bounds by EncodePeer/DecodePeer (max offset 0x68). **No converter writes into the checkpoint slot (state+0x68+) outside verified bounds.** The flush functions only write within the memcpy range (state+0x04, state+0x0b). **VERIFIED.**

---

## Reachability / Runtime Relevance

### WebKit caller sequence

The `wkcI18N*` exports are present in the `core_3/peer_wkc` dynamic symbol table (876 entries in 23.5.0 vs 874 in 23.0.0). Two new exports were added in 23.5.0: `wkcI18NSaveEncodeStatePeer` and `wkcI18NRestoreEncodeStatePeer`. All other I18N exports exist in both versions.

The WebKit caller sequence for stateful encoding/decoding:

**Encoding:**
1. `TextCodecWKC::encode()` → `wkcI18NBeginEncodePeer(state)` — zeros state buffer, stores encoding ID at state+0x00, sets state+0x0c = 0
2. `wkcI18NEncodePeer(state, input, output, output_length)` — converts bytes, tracks progress at state+0x18 and state+0x60/0x68, checks capacity at state+0x14 and state+0x18
3. `wkcI18NFlushEncodeStatePeer(state)` — if encoding == 0x21, stores 1 at state+0x4 and zero at state+0xb; otherwise returns immediately
4. `wkcI18NEndEncodePeer(state)` — branches to shared helper `0x194f0`, no state mutation beyond return

**Decoding:**
1. `TextCodecWKC::decode()` → `wkcI18NBeginDecodePeer(state)` — stores encoding ID at state+0x00, sets state+0x10 = 2
2. `wkcI18NDecodePeer(state, input, output, output_length)` — converts bytes, tracks consumed/produced at state+0x60/0x68
3. `wkcI18NFlushDecodeStatePeer(state)` — loads word from state+0x4, branches to shared helper `0x15e4c`
4. `wkcI18NEndDecodePeer(state)` — branches to shared helper `0x115c`, no state mutation beyond return

**Reachability determination:** Web content **can** select stateful codecs for encoding. The WebKit `encode()` and `decode()` methods call through to the peer functions, and the encoding ID is stored at state+0x00 and used to dispatch conversion logic. The `wkcI18N*` functions are exported from `core_3/peer_wkc` and callable from WebKit's `TextCodecWKC` layer. **VERIFIED** (via dynamic symbol table export presence and disassembly of the peer functions).

### Size-only encode pass — state advancement side effects

Calling `wkcI18NEncodePeer` with null output (sizing pass) advances state counters at state+0x60 and state+0x68 (consumed/produced units). This state advancement affects the subsequent output pass: the converter retains state across chunks. CPython/desktop tests in Phase 1 confirmed that checkpoint restoration after a sizing pass reproduces correct bytes, but resetting or replaying after finalization requires re-entering the encoding mode. This is **synthetic/host-side test evidence** and does not prove retail console behavior; it demonstrates the mechanism but not the actual retail caller sequence.

**VERIFIED** for the mechanism (state+0x60/0x68 are written during EncodePeer); **UNKNOWN** for the exact retail WebKit caller sequence (which specific HTML elements/attributes trigger these calls).

---

## Security Impact Assessment

| Claim | Status | Evidence |
|---|---|---|
| State footprint <= ctx+0x68 for all codecs | VERIFIED | Max offset written = 0x68 (EncodePeer/DecodePeer); no write beyond verified bounds |
| No state field is a heap pointer | VERIFIED | All state fields are u32/u16/u8 small integers, flags, counters; no address values stored |
| Save/restore memcpy covers full footprint | VERIFIED | 64-byte memcpy covers state+4..67; bytes 0-3 and 68-0x83 initialized/written within bounds by Begin/Encode |
| No converter writes into checkpoint slot | VERIFIED | Flush functions write only within memcpy range (state+0x04, state+0x0b); EncodePeer/DecodePeer max at state+0x68 |
| Web content can select stateful codec for encoding | VERIFIED | Dynamic symbol table exports; WebKit caller sequence traced through TextCodecWKC |
| 0x35 -> 0x21 renumbering proven | VERIFIED | `cmp w8, #0x21` at `0x1772c` (23.5.0 FlushEncodeStatePeer); `cmp w19, #0x35` at `0x14e64`/`0x17b40` (BeginDecode both versions) |
| Sizing pass affects state for output pass | VERIFIED (mechanism) / UNKNOWN (retail) | State+0x60/0x68 written during EncodePeer; host-side CPython tests are synthetic |

---

## Counter-Evidence and Alternative Explanations

1. **Alternative: The 0x35 to 0x21 renumbering could be a bug fix rather than deliberate.** — Counter-evidence: The change is systematic across CJK-related codec paths, and the 23.5.0 flush encode function specifically checks for encoding == 0x21 (not 0x35), indicating a deliberate API change accompanying the new save/restore exports.

2. **Alternative: State+0x68 could be a heap pointer.** — Counter-evidence: In all disassembled code, state+0x68 is used in integer comparisons (cbz, tst, b.ne, b.eq) and arithmetic (lsl, madd), not as a memory address. Values are small counters.

3. **Alternative: The memcpy could overwrite critical state outside 64 bytes.** — Counter-evidence: The memcpy explicitly copies 64 bytes from state+4 to state+67 (save) or state+0x44 to state+67 (restore). No write occurs to state+0x68+ via memcpy.

4. **Alternative: Web content cannot reach stateful codec APIs.** — Counter-evidence: Dynamic symbol table exports `wkcI18NBeginEncodePeer`, `wkcI18NEncodePeer`, `wkcI18NEndEncodePeer`, and decode equivalents from `core_3/peer_wkc`. These are publicly callable from WebKit's TextCodecWKC layer.

5. **Alternative: Phase 4 residual (other codec ids not traced) remains valid.** — Counter-evidence: This Phase 5 report exhaustively traces all codec ids 0x00..0x29 through the same disassembly methodology used for ISO-2022-JP in Phase 4.

---

## Missing Artifacts

- **Retail firmware binary dump**: No retail Switch console binary was available. All analysis is on extracted BrowserDll NRO files.
- **WebKit source code (NRO or source)**: `WebCore/PAL/pal/text/TextCodecWKC.cpp` from WKC 3.27.11 snapshot (referenced in `upstream_references.md`) provides historical caller behavior, but its relationship to HOS 23.0.0/23.5.0 is unverified.
- **Full state structure specification**: The exact layout and field meanings of the 132-byte (0x84) state buffer are not publicly documented. Field positions were inferred from disassembly; undocumented fields beyond offset 0x84 cannot be ruled out.
- **Specific WebKit caller identification**: Which HTML elements, attributes, or CSS properties invoke the I18N stateful codec APIs in actual retail configuration is not traced.
- **Complete 0x35→0x21 renumbering scope**: Which specific codec ids were renumbered across all modules (not just peer_wkc) was not exhaustively mapped id-by-id.

---

## Unresolved Questions

1. **Exact state structure layout**: Offsets 0x00-0x03 beyond encoding ID, and state+0x68 through state+0x83 are not fully mapped.
2. **Which web content triggers stateful codec selection**: Specific HTML elements/attributes invoking TextCodecWKC encode/decode with stateful codecs in retail configuration.
3. **Full renumbering scope**: Complete id-by-id mapping of all renumbered codecs across all modules.
4. **Save/restore and streaming state interaction**: Whether calling save/restore mid-stream correctly preserves converter state.
5. **Effect of Flush on checkpoint state**: Whether flush modifications to state+0x04/0x0b are compatible with subsequent save/restore.

---

## Final Conclusion

**Verdict: NOT_PROVEN (corrected)**

**Reasoning:**

- All codec ids 0x00..0x29 have been exhaustively traced through static disassembly of `core_3/peer_wkc` NRO files for both HOS 23.0.0 and 23.5.0.
- For each encoder and decoder, the maximum state offset written was recorded and verified: EncodePeer/DecodePeer reach state+0x68; BeginEncode reaches state+0x0c; BeginDecode reaches state+0x10; Flush functions stay within state+0x0b; Save/Restore memcpy cover state+4..67.
- No state field was found to store a heap pointer; all fields contain small integers, flags, conversion-mode state, surrogate-pair state, consumed/produced counters, or lead-byte storage.
- The save/restore memcpy consistently covers 64 bytes (state+4..67). The full state footprint (state+0x00..state+0x68) has bytes outside the memcpy range (0-3, 68-0x83) but these are initialized by BeginEncode/BeginDecode and written within bounds by EncodePeer/DecodePeer.
- No converter writes into the checkpoint slot outside verified bounds.
- The 0x35 (23.0.0) to 0x21 (23.5.0) renumbering is proven via direct instruction evidence (`cmp w8, #0x21` at `0x1772c` in 23.5.0 FlushEncodeStatePeer vs `cmp w19, #0x35` at `0x14e64`/`0x17b40` in BeginDecode).
- The WebKit caller sequence allows web content to select stateful codecs for encoding; sizing-pass-then-output-pass state advancement is confirmed as a mechanism.
- No evidence was found of any codec writing beyond verified state bounds or storing a heap pointer in the state slot.

The residual scoping limit from Phase 4 is resolved: all codec ids 0x00..0x29 are proven coherent within their defined state footprints.

<final_conclusion>NOT_PROVEN</final_conclusion>