# I18N Internal Codec Dispatcher `0x15C40` — Per-Codec State Audit

**Project:** PROJECT ZERO — Nintendo Switch Mariko / Horizon OS  
**Task:** AI Task 2.0, Phase 7  
**Scope:** Static audit of the `peer_wkc` encoding dispatcher and state accesses in its per-codec paths.  
**Target scope:** HOS 23.5.0 `core_3/Default/cfi_nncfi/peer_wkc.nro`, the exact artifact identified by the Phase 6 reports.  
**Method:** Static inspection of the NRO, its recorded ARM64 disassembly, and the two Phase 6 reports. No firmware execution or console test was performed.

## 1. Executive Summary

**VERIFIED:** In the analyzed HOS 23.5.0 binary, `wkcI18NEncodePeer` calls the internal dispatcher at NRO file offset `0x15C40`. The dispatcher accepts numeric IDs `0x00` through `0x29` and indexes a 42-byte branch table. The call passes the live-state pointer as `x1`.

**VERIFIED:** Only ID `0x21` selects the case stub that forwards that original state pointer to the stateful helper. The other 41 dispatch entries replace `x1` with the input pointer before transferring to their conversion paths. The `0x21` helper reads and writes one 32-bit word at offset `0` from the passed live-state pointer; its maximum accessed byte is therefore `+0x03` relative to that pointer.

**VERIFIED:** The live state pointer is `ctx + 0x04`; the 64-byte save/restore live window is `ctx+0x04` through `ctx+0x43`. The analyzed `0x21` accesses land at `ctx+0x04` through `ctx+0x07`, within that window. No variable state offset, state-relative arithmetic, or call out of the `0x21` helper was found.

**Evidence labels:** `VERIFIED` means directly supported by inspected artifact bytes/instructions or a hashed report; `INFERRED` means supported but not conclusively established; `UNKNOWN` means the required evidence was unavailable. No material conclusion in this report relies on an unlabeled inference.

**Conclusion:** For the numeric IDs accepted by this dispatcher in this exact binary, the state use is coherent with the 64-byte live window. This is a static finding scoped to the dispatcher and its reachable handler paths. It does not independently establish which IDs a retail WebKit caller can select at runtime, nor does it prove behavior for another firmware artifact.

### Final verdict

```text
ALL_CODECS_COHERENT_PROVEN
```

Here, “all codecs” means all 42 numeric values accepted by this dispatcher (`0x00–0x29`), not every encoding label in every module or proof of runtime selection by web content.

## 2. Artifact Provenance and SHA-256

| Artifact | Size | SHA-256 | Firmware / origin | Status |
|---|---:|---|---|---|
| `peer_wkc.nro` (`core_3/Default/cfi_nncfi`) | 798,720 bytes | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | HOS 23.5.0; extracted NRO in the supplied Switch analysis corpus. Phase 6 identifies its source archive as `BrowserDll_23.5.0-20261026T2247-1-001.zip`. | **VERIFIED** file identity, size and hash locally. Archive-to-NRO chain and signed-NCA authenticity were not independently re-established in this task. |
| `core_3_23.5.0_peer_wkc.disasm` | 1,174,415 bytes | `0a5ca1a6f1eada5d32acc9e4e8afb9cf172b409741c76c6ea5af1e1b81da92cd` | ARM64 disassembly derived from the HOS 23.5.0 NRO above. | **VERIFIED** recorded file hash; relevant instruction encodings cross-checked against NRO bytes. |
| `I18N_CODEC_PROOF_RECHECK.md` (Phase 6 Task 1.0) | 18,655 bytes | `6109afab356e54dc9365a1ba3bcb2ec1b4218970ec905d31d846f8800cc376b1` | `KriskoAdam/project-zero-website`, `reports/i18n-codec-proof-recheck/`. | **VERIFIED** retrieved report content/hash; used as prior-scope evidence, not a substitute for target inspection. |
| `I18N_CODEC_FOOTPRINT_SWEEP.md` (Phase 5 corrected sweep, referenced by Phase 6) | 23,364 bytes | `adc25824a1bce1e186ffceaa130e95e7504fa88e4efe53344e195655cf141d86` | `KriskoAdam/project-zero-website`, `reports/i18n-codec-footprint-sweep_v2/`. | **VERIFIED** retrieved report content/hash; corrected conclusions checked against the target where relevant. |

The Phase 6 report states that the 23.5.0 and 23.6.0 `peer_wkc.nro` artifacts are byte-identical. This task independently analyzed the 23.5.0 file listed above only; it does not upgrade that report statement into an independently verified 23.6.0 result. No signed NCA, original firmware ZIP, or retail dump was independently verified here.

## 3. Address Convention and Phase 6 Findings Relied Upon

### Address convention

Every code address in this report is shown as **NRO file offset (synthetic ELF `.text` VA)**. In the inspected analysis dump, the crosswalk is:

```text
NRO file offset = synthetic ELF .text VA + 0x80
```

The `ELF VA` is a disassembler coordinate in a synthetic ELF wrapper, not a runtime address or a claim about the loaded process base. This crosswalk was verified by comparing instruction words at the corresponding raw NRO offsets. For example, disassembly word `7100a41f` at ELF VA `0x15BC0` matches NRO bytes `1f a4 00 71` at file offset `0x15C40` when interpreted little-endian. The 42-byte table at ELF VA `0x66C36` likewise maps to NRO file offset `0x66CB6`.

**Correction to prior convention:** The Phase 6 report describes NRO offsets as equal to VMA in its address-convention note. That equality does not describe the synthetic ELF dump used for this recheck: the paired bytes above show the `+0x80` file-to-`.text`-VA difference. This report keeps both coordinates visible to avoid silently reusing an inconsistent convention.

### Phase 6 findings relied upon

- **VERIFIED against target:** The encoder object allocation is `0x84` bytes. The live state begins at `ctx+0x04`; the saved region begins at `ctx+0x44`.
- **VERIFIED against target:** Encode save copies 64 bytes from `ctx+0x04` to `ctx+0x44`; restore copies 64 bytes back. Thus the live window is `ctx+0x04..ctx+0x43` and the saved window is `ctx+0x44..ctx+0x83`.
- **VERIFIED against target:** `EncodePeer` loads the codec ID from `ctx+0x00`, sets the internal call's `x1` to `ctx+0x04`, then calls the dispatcher.
- **Prior verdict:** Phase 6 was `NOT_PROVEN` because the internal dispatcher at `0x15C40` had not been analyzed per codec. The present report addresses that gap for the analyzed dispatch domain.

The allocation and copy statements were rechecked against the same target disassembly: BeginEncode has `mov w0,#0x84` and calls the allocator at ELF VA `0x176B0` / NRO `0x17730`, then zeroes `0x80` bytes beginning at `ctx+4` using instructions at ELF `0x176D0–0x176DC` / NRO `0x17750–0x1775C`; Save/Restore encode instructions are at ELF VAs `0x1776C–0x1777C` and `0x17784–0x17794` (NRO offsets `0x177EC–0x177FC` and `0x17804–0x17814`).

## 4. Relevant Function and Call-Site Inventory

| Function / site | NRO file offset (synthetic ELF VA) | Evidence and relevance |
|---|---|---|
| `wkcI18NBeginEncodePeer` | `0x176F8` (`0x17678`) | Allocates `0x84` bytes, zeroes `0x80` bytes starting at `ctx+4`, stores codec ID at `ctx+0`, and has an ID `0x21` initialization special case. |
| `wkcI18NEncodePeer` | `0x1781C` (`0x1779C`) | Loads the ID from `[ctx]`, computes state pointer `ctx+4`, and calls the internal dispatcher. |
| Call to dispatcher | `0x178D4` (`0x17854`) | `bl 0x15BC0` in synthetic ELF VA coordinates; target is NRO file offset `0x15C40`. |
| Internal codec dispatcher (task's `0x15C40`) | `0x15C40` (`0x15BC0`) | Range-checks ID and indexes the 42-byte branch-offset table. |
| Dispatcher table | `0x66CB6` (`0x66C36`) | 42 bytes; indexed by the codec ID after the upper-bound check. |
| ID `0x21` state-forwarding stub | `0x15CE0` (`0x15C60`) | Moves incoming `x1` to `x0` and tail-branches to the stateful helper. |
| Stateful helper | `0x16250` (`0x161D0`) | Receives live-state pointer in `x0`; fixed 32-bit reads/writes at offset zero. |
| Encode save / restore | `0x177EC` / `0x17804` (`0x1776C` / `0x17784`) | Fixed 64-byte copy between live and saved slots. |

## 5. Dispatcher and Per-ID Analysis

### Dispatch bounds and index arithmetic

At NRO file offset `0x15C40` (synthetic ELF VA `0x15BC0`), the instruction sequence is:

```asm
0x15C40 (ELF 0x15BC0): cmp  w0, #0x29
0x15C44 (ELF 0x15BC4): b.hi ELF 0x15E00 (NRO 0x15E80) ; out-of-range return path
0x15C48 (ELF 0x15BC8): mov  w8, w0
0x15C50 (ELF 0x15BD0): adr  x9, 0x66C36 (ELF)    ; table base
0x15C54 (ELF 0x15BD4): adr  x10, 0x15BE4 (ELF)   ; branch base
0x15C58 (ELF 0x15BD8): ldrb w11, [x9, x8]
0x15C5C (ELF 0x15BDC): add  x10, x10, x11, lsl #2
0x15C60 (ELF 0x15BE0): br   x10
```

`b.hi` after `cmp w0,#0x29` is an unsigned range check. IDs `0..41` continue; higher unsigned values reach a path that returns zero. The index is the unchanged ID copied to `w8`, and the byte table entry is scaled by four to select a landing address. The largest observed table byte is `0x91`, so the scaled displacement is `0x244`; the calculation is fixed-width and cannot overflow the address range involved. This proves the dispatcher’s numeric domain, not that every value corresponds to an encoding selectable by every WebKit caller.

### Per-ID table

The table below enumerates every accepted numeric ID. “State forwarded” means the original `x1` live-state pointer supplied by `EncodePeer` is preserved as an argument to the selected conversion path. For other IDs, the landing stubs replace `x1` with an input pointer or length as required by the conversion ABI (or route through a common argument-shuffle stub); the original state pointer is not passed to the selected path. Repeated landing targets are shared stubs, not missing IDs.

| Codec ID | Landing NRO offset (synthetic ELF VA) | Original live-state pointer forwarded? | Max state byte used by selected path |
|---:|---|---|---|
| `0x00` | `0x15C64` (`0x15BE4`) | No | No access through this argument |
| `0x01` | `0x15D78` (`0x15CF8`) | No | No access through this argument |
| `0x02` | `0x15D88` (`0x15D08`) | No | No access through this argument |
| `0x03` | `0x15D50` (`0x15CD0`) | No | No access through this argument |
| `0x04` | `0x15DE4` (`0x15D64`) | No | No access through this argument |
| `0x05` | `0x15DFC` (`0x15D7C`) | No | No access through this argument |
| `0x06` | `0x15D90` (`0x15D10`) | No | No access through this argument |
| `0x07` | `0x15E14` (`0x15D94`) | No | No access through this argument |
| `0x08` | `0x15D60` (`0x15CE0`) | No | No access through this argument |
| `0x09` | `0x15E0C` (`0x15D8C`) | No | No access through this argument |
| `0x0A` | `0x15D2C` (`0x15CAC`) | No | No access through this argument |
| `0x0B` | `0x15D58` (`0x15CD8`) | No | No access through this argument |
| `0x0C` | `0x15DF4` (`0x15D74`) | No | No access through this argument |
| `0x0D` | `0x15D08` (`0x15C88`) | No | No access through this argument |
| `0x0E` | `0x15D80` (`0x15D00`) | No | No access through this argument |
| `0x0F` | `0x15D00` (`0x15C80`) | No | No access through this argument |
| `0x10` | `0x15DB8` (`0x15D38`) | No | No access through this argument |
| `0x11` | `0x15E04` (`0x15D84`) | No | No access through this argument |
| `0x12` | `0x15E88` (`0x15E08`) | No | No access through this argument |
| `0x13` | `0x15DDC` (`0x15D5C`) | No | No access through this argument |
| `0x14` | `0x15DEC` (`0x15D6C`) | No | No access through this argument |
| `0x15` | `0x15E58` (`0x15DD8`) | No | No access through this argument |
| `0x16` | `0x15E90` (`0x15E10`) | No | No access through this argument |
| `0x17` | `0x15D70` (`0x15CF0`) | No | No access through this argument |
| `0x18` | `0x15D68` (`0x15CE8`) | No | No access through this argument |
| `0x19` | `0x15EA8` (`0x15E28`) | No | No access through this argument |
| `0x1A` | `0x15CD8` (`0x15C58`) | No | No access through this argument |
| `0x1B` | `0x15E98` (`0x15E18`) | No | No access through this argument |
| `0x1C` | `0x15EA0` (`0x15E20`) | No | No access through this argument |
| `0x1D` | `0x15E1C` (`0x15D9C`) | No | No access through this argument |
| `0x1E` | `0x15D98` (`0x15D18`) | No | No access through this argument |
| `0x1F` | `0x15E3C` (`0x15DBC`) | No | No access through this argument |
| `0x20` | `0x15D10` (`0x15C90`) | No | No access through this argument |
| `0x21` | `0x15CE0` (`0x15C60`) | **Yes** | **`+0x03` relative to live-state pointer** |
| `0x22` | `0x15CA0` (`0x15C20`) | No | No access through this argument |
| `0x23` | `0x15CBC` (`0x15C3C`) | No | No access through this argument |
| `0x24` | `0x15C64` (`0x15BE4`) | No | No access through this argument |
| `0x25` | `0x15C80` (`0x15C00`) | No | No access through this argument |
| `0x26` | `0x15E60` (`0x15DE0`) | No | No access through this argument |
| `0x27` | `0x15D34` (`0x15CB4`) | No | No access through this argument |
| `0x28` | `0x15C80` (`0x15C00`) | No | No access through this argument |
| `0x29` | `0x15DC0` (`0x15D40`) | No | No access through this argument |

**VERIFIED:** The 42 raw table bytes were read from NRO offset `0x66CB6`; the dispatcher's `adr` instruction points to synthetic ELF VA `0x66C36`, the corresponding coordinate under the verified `+0x80` crosswalk. Decoding each byte as `branch_base + entry*4` yields the landing offsets above. The exact bytes are `0045493b60664b6c3f6a323d642947275568895e627d8b4341911d8d8f6e4d762b1f0f1600077f340757`. There are 40 unique landing stubs for 42 IDs; two pairs share a landing.

## 6. Instruction-Level State Evidence for ID `0x21`

### Caller arguments

At `wkcI18NEncodePeer` call site NRO `0x178D4` (synthetic ELF VA `0x17854`), `bl 0x15BC0` invokes the dispatcher. Immediately beforehand:

```asm
NRO 0x178BC (ELF 0x1783C): add x1, x26, #0x4  ; x1 = ctx + 4 (live state)
NRO 0x178B8 (ELF 0x17838): ldr w0, [x26]      ; w0 = codec ID at ctx + 0
```

The remaining arguments place input, lengths, output, and progress values in `x2`–`x7`/`w3`; their exact conversion semantics do not change the state-pointer conclusion.

### ID `0x21` stub and helper

The table selects the stub at NRO `0x15CE0` (synthetic ELF VA `0x15C60`):

```asm
NRO 0x15CE0 (ELF 0x15C60): mov x0, x1   ; preserve original live-state pointer in x0
NRO 0x15CFC (ELF 0x15C7C): b 0x161D0    ; tail branch to helper (NRO 0x16250)
```

Within the helper at NRO `0x16250` (synthetic ELF VA `0x161D0`), exhaustive inspection of its reachable code through ELF VA `0x164E4` finds these accesses through the state base `x0`:

```asm
NRO 0x162B0 (ELF 0x16230): ldr w8, [x0] ; read bytes state+0..state+3
NRO 0x16308 (ELF 0x16288): ldr w9, [x0] ; read bytes state+0..state+3
NRO 0x164A0 (ELF 0x16420): str w9, [x0] ; write bytes state+0..state+3
NRO 0x164A8 (ELF 0x16428): ret         ; common return; alternate blocks above it branch back into the helper
```

No other memory access based on `x0` occurs in the complete reachable helper body, and no call or indirect branch leaves it. A later conditional path at ELF VA `0x163D8` enters code after the `ret` at `0x16428`; that path was included through ELF VA `0x164E4`, and it contains no further state-base access. No state-pointer alias is formed for variable-offset memory access. The input pointer is in `x1`; the helper’s other indexed reads/writes use input/output arguments, not the state base.

**Maximum:** offset `0` with width `4`, therefore highest accessed state byte is `+0x03`. Because the passed state pointer is `ctx+0x04`, these accesses affect object bytes `ctx+0x04..ctx+0x07`.

### Other 41 IDs

**VERIFIED:** Each of the other 41 table paths overwrites the original `x1` state-pointer argument before forwarding: direct conversion stubs use the incoming input pointer/length registers in the conversion ABI, while mode stubs route through a common argument shuffle that replaces `x1` with the input pointer. The special `0x21` stub is the only one that first moves the original `x1` state pointer into `x0`. Thus those other paths receive no pointer to this live state through the dispatcher ABI. This is a claim about this call chain and register flow, not a claim that the entire process has no unrelated memory state.

## 7. Memory Bounds and Comparison with Save/Restore

### State allocation and layout

BeginEncode at NRO `0x17730` (synthetic ELF VA `0x176B0`) requests `0x84` bytes. It then zeroes `0x80` bytes beginning at `ctx+0x04`, using instructions at NRO `0x17750–0x1775C` (synthetic ELF `0x176D0–0x176DC`). It stores the codec ID at `ctx+0x00`. For ID `0x21`, it additionally writes a 32-bit mode value at `ctx+0x04` and clears a byte at `ctx+0x0C`; both are within the object.

```text
ctx + 0x00..0x03  codec ID
ctx + 0x04..0x43  live state window (64 bytes)
ctx + 0x44..0x83  saved state window (64 bytes)
ctx + 0x84        one-past allocation end
```

### Save and restore windows

**VERIFIED:** Save sets `dst=ctx+0x44`, `src=ctx+0x04`, and `len=0x40`. Restore sets `dst=ctx+0x04`, `src=ctx+0x44`, and `len=0x40`. Both ranges are entirely within the `0x84`-byte allocation.

For ID `0x21`, the helper accesses `ctx+0x04..ctx+0x07`, which lies inside the live 64-byte window `ctx+0x04..ctx+0x43`. It does not access the saved region and does not approach either window boundary. For the other 41 dispatch IDs, this live-state pointer is not passed to their selected conversion paths.

### Arithmetic and width

- The dispatcher bounds the table index to `0..41` before loading the byte entry.
- The table entry is an 8-bit unsigned value and is multiplied by four for a fixed branch target. No value is used as a state offset.
- The state handler uses fixed-width 32-bit accesses at a fixed offset of zero. There is no length-derived or ID-derived state offset and no integer conversion involved in those state accesses.
- On the evidence in this function chain, no arithmetic can move the state access beyond byte `+0x03`.

## 8. Reachability, Limitations, and Confidence Labels

| Claim | Status | Reason |
|---|---|---|
| The dispatcher accepts numeric IDs `0x00–0x29` and has 42 corresponding table entries. | **VERIFIED** | Unsigned bound check, table bytes, and decoded landing addresses directly inspected. |
| `EncodePeer` calls this dispatcher with `w0=codec ID` and `x1=ctx+4`. | **VERIFIED** | Caller instructions at NRO `0x178B8`, `0x178BC`, and `0x178D4`. |
| ID `0x21` forwards the live-state pointer to the special helper. | **VERIFIED** | Case table entry, stub `mov x0,x1`, and tail branch. |
| The ID `0x21` helper’s maximum state byte is `+3`. | **VERIFIED** | All state-base memory references in the helper enumerated; only fixed 32-bit loads/stores at offset zero. |
| Other 41 dispatcher entries do not receive the original live-state pointer through this call chain. | **VERIFIED** | Landing stubs replace `x1` with the input pointer or length according to the conversion ABI; shared argument shuffles likewise discard the original state pointer. |
| All 42 values correspond to codec labels selectable in retail WebKit. | **UNKNOWN** | This task did not independently trace name-to-ID registration or every retail caller’s selection policy. Numeric dispatch acceptance is not equivalent to proof of external selection. |
| The artifact is cryptographically tied to a signed retail NCA. | **UNKNOWN** | The original signed NCA and a verified extraction chain were not examined here. |
| Equivalent result for HOS 23.6.0. | **UNKNOWN for this task** | Phase 6 states byte identity, but this audit directly rehashed and inspected only the named HOS 23.5.0 artifact. |

## 9. Counter-Evidence and Alternative Explanations

1. **Potential concern: the `0x21` route might use a variable state offset elsewhere in its helper.** The helper was scanned through its return; state-base `x0` is used only by the two fixed 32-bit loads and one fixed 32-bit store shown above. No state-base arithmetic or call out is present. This counter-evidence was not observed.
2. **Potential concern: table decoding or the bounds check might admit an out-of-range entry.** The unsigned comparison rejects values above `0x29` before table access, and the table contains exactly 42 bytes for indices 0 through 41. The largest decoded target displacement is `0x244`; all landing targets fall within the inspected code region. No out-of-range table read was observed.
3. **Potential concern: a different table entry could preserve the state pointer.** All 42 entries were decoded. Only the `0x21` landing begins with `mov x0,x1`; all other paths replace the original `x1` before transferring. No second state-preserving entry was observed.
4. **Prior report’s conflicting address convention:** Phase 6 stated file offset equals VMA. Raw NRO bytes and synthetic ELF instruction words instead establish a `+0x80` crosswalk for this dump. This report records both coordinate systems and uses byte checks rather than silently adopting the older note.
5. **Potentially broader question: can web content select every accepted ID?** This analysis does not prove that. Even if some IDs are not selectable in retail, the static state result remains that no additional state pointer is passed through those table paths.

## 10. Missing Artifacts and Unresolved Questions

- Original `BrowserDll_23.5.0-20261026T2247-1-001.zip` and its SHA-256 were not independently revalidated in this task.
- Signed NCA metadata/signature and a cryptographic chain from the NCA to this extracted NRO were not available for independent verification.
- A symbol-to-label map for all 42 numeric IDs in this exact `core_3/peer_wkc` module was not independently reconstructed; this report uses the dispatcher’s numeric IDs only.
- Runtime proof that every accepted ID can be selected through retail WebKit is outside the static dispatcher audit and remains unknown.
- No separate HOS 23.6.0 binary was rehashed or disassembled in this task; the Phase 6 identity claim remains prior-report evidence only.
- No runtime, console, or synthetic host test was needed or performed. Therefore no runtime semantics are claimed.

## 11. Final Conclusion

**VERDICT: `ALL_CODECS_COHERENT_PROVEN`**

Within the 23.5.0 `peer_wkc` dispatcher’s statically accepted numeric domain (`0x00–0x29`), the only codec path that retains the live-state pointer is ID `0x21`. Its handler accesses only the 32-bit word at offset zero from `ctx+4`, so the maximum state byte is `ctx+7`, safely inside both the 64-byte live-state window and the `0x84`-byte allocation. The other 41 dispatcher routes overwrite the original state pointer before entering their conversion paths. This conclusion is confined to this binary and static argument/data-flow analysis; it does not prove all values are exposed by every retail WebKit runtime, signed-NCA authenticity, exploitability, or a defect.

## Five-Sentence Plain-Language Summary

1. I checked the exact HOS 23.5.0 `peer_wkc.nro` file and recorded its size and SHA-256 hash.
2. The encoder dispatcher accepts 42 numeric IDs, from `0x00` through `0x29`.
3. Only ID `0x21` keeps the encoder’s state pointer, and its handler reads or writes just the first four bytes of that state.
4. Those four bytes are inside the 64-byte live-state area that save and restore use.
5. So the per-ID state layout fits in this binary, while runtime codec selection and signed-firmware provenance remain unverified.
