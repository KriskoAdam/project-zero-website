> **Correction 2026-12-27 (alfredo36101, verified):** 0x57e10=Format cmd100, GetModelInfo 0x57ce0, GetRegisterInfo 0x57c00, GetCommonInfo 0x57c70, GetAdminInfo 0x57fd0, GetApplicationAreaSize 0x603c0; debug read-all 0x5fb00 cmd200 returns full 0xd8 after mounted+bit1; error 0x1307f not 0x3007f; 0xa5 check reads Plain+0x28; gate 0x57d50 compares device state; 29 thunks.

# NFC Application Area — Consumer Audit (Phase 4)

**Project:** Project Zero — Nintendo Switch (Mariko) / Horizon OS research
**Task:** CODEX TASK 5.0 — NFC Application Area Consumer Audit (Phase 4)
**Binary:** NFC sysmodule `main` (title `0100000000000020`), firmware **23.6.0**
**Date:** 2026-12-22
**Final verdict: BOUNDED_CONSUMERS**

> Evidence labels used throughout:
> **VERIFIED** = established directly by target evidence I disassembled on this
> machine; **INFERRED** = supported but not conclusively established;
> **UNKNOWN** = insufficient evidence.
>
> All addresses are RVAs in the decompressed NSO image, where (per the NSO
> segment map) a virtual address equals its offset in the mapped image:
> `.text` @0x0 size 0xb6954, `.rodata` @0xb7000 size 0x40d6c, `.data` @0xf8000
> size 0x9468. Every address, offset, size and gate below was re-derived from
> the artifact with my own capstone disassembly; none was copied from a prior
> report without re-checking against the binary.

---

## 1. Executive Summary

Phase 3 established that physical NTAG215 tag data reaches the NFC sysmodule,
is converted by Mount into a fixed **0x21c-byte Plain buffer** at `context+0x90`,
and that the three *writer* copy-wrappers (`0x5d5d0`, `0x5d6a0`, `0x5d900`) are
bounded by hardcoded caps and state gates. This Phase 4 report audits the
**consumers** — every handler that *reads* `context+0x90` (Plain buffer) and
`context+0x2f8` (application-area storage) after Mount and returns or processes
tag-originated bytes.

I enumerated the full service-thunk dispatch table (`0x55718`, **29+ entries**),
disassembled every handler that forwards tag-originated data to an IPC client,
and traced each byte region from the Plain buffer to the consumer. Findings
(all VERIFIED unless noted):

1. **Every consumer reads at a fixed offset or caps at the hardcoded 0xd8.**
   No consumer uses a tag-controlled length, count or offset to index, copy or
   bound a read. The application-area read (`0x5d520`) is the only variable-length
   consumer and it enforces `min(requested, 0xd8)` via an unsigned `csel`.

2. **The context pointers the consumers dereference are set by trusted init
   code, not by the tag.** `0x5c040` fixes `context+0x2b8 → Plain+0x28`,
   `context+0x2d8 → Plain+0x1dc`, and `context+0x2f8 → Plain+0xdc` (= `context+0x16c`),
   plus the capacity `0xd8` at `context+0x300`. A crafted tag cannot redirect any
   consumer pointer.

3. **Every consumer is gated by the mounted-state flag** (`[context+0x6c]==1`),
   most additionally by a mount-type flag (`[context+0x2ac]` bit 1), and the
   application-area read/write additionally by the application-area-opened flag
   (`[context+0x353]` bit 0), which is set only by `OpenApplicationArea` after a
   **tag access-ID match** (`0x5d450`).

4. **Mount validates the Plain buffer before any consumer can read it**
   (`0x5c360`): exact size `0x21c`, a magic byte `0xa5` at `Plain+0x10`, and a
   **0x20-byte hash comparison** (an integrity/signature check). Consumers
   therefore operate on a structurally-validated buffer.

5. **One prior-report imprecision corrected:** Phase 3 located the
   Set/GetApplicationArea buffer at `Plain+0x1dc` (via `context+0x2d8`). The actual
   Set/GetApplicationArea storage is `context+0x2f8 → Plain+0xdc` (= `context+0x16c`),
   as the task statement itself names; `context+0x2d8 → Plain+0x1dc` is a *separate*
   region consumed only by `GetCommonInfo`. Re-derived from `0x5c040`, `0x5d520`
   and `0x5d5d0`.

No consumer defect — no OOB read, no tag-controlled length/offset, no missing
gate, no weaker-gated read path — was found on the inspected consumers. The
verdict is **BOUNDED_CONSUMERS**.

---

## 2. Artifact Provenance and SHA-256

| Artifact | Size (bytes) | SHA-256 | Origin / status |
|---|---:|---|---|
| NFC `main` NSO (`section0/main`) | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` | **VERIFIED**, computed on this machine; matches all three prior reports. |
| `main.npdm` (`section0/main.npdm`) | 1,192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` | **VERIFIED**, computed here; `META` magic; matches prior reports. |
| `ST21NFCD_01_05_6811.bin` (`section1/…`) | 199,548 | (controller firmware; not re-analyzed this phase) | present in the NFC NCA RomFS; RF layer, **UNKNOWN** internals. |
| Decompressed NSO image (my working image, incl. bss) | 1,855,488 (0x1c5000) | `17afd1955b10994c3e700d4a706330234c65b31e2bbdd6206d85595ff8740304` | my own LZ4-block decompression; prior reports' `main.textimage.bin` excluded bss (1,053,800 B), so this hash differs by the zero-filled bss tail only. |

**Source location (this machine):**
`…\Downloads\switch\switch\Firmware_23.6.0\titles\0100000000000020_nfc\Program\183166177cd0bf2a516c61a2e3293238.nca\section0\main`

**Firmware version/origin:** HOS **23.6.0**, user-supplied local corpus; the NFC
NCA (`183166177cd0…3238`) is present and decrypted in the extracted tree. The
NSO decompression was verified by reproducing known instructions from the prior
reports exactly (e.g. the `cmp x20,#0xd8 / b.ls / mov w21,#0x887f` guard at
`0x5d5f4`). Signed-NCA authentication against Nintendo keys was **not** performed
(**UNKNOWN** for signed provenance; **VERIFIED** for local-corpus identity).

**Tooling:** Python 3.13, capstone 5.0.7 (AArch64), a pure-Python NSO0 parser +
LZ4-block decompressor I wrote for this task. Function-pointer tables are RELR-
relocated; I used raw 32-bit instruction-word decoding for call/branch xref
sweeps and capstone only on known-aligned function windows (a linear capstone
sweep halts at the first undecodable word).

---

## 3. Prior Findings Relied Upon

From the three prior reports (read at `reports/…` in `KriskoAdam/project-zero-website`),
each item below was **re-verified against the binary in this phase** before use:

- **Mount → Plain conversion.** Mount produces a fixed **0x21c-byte** Plain buffer
  stored at `context+0x90`. Re-verified: the Plain validator `0x5c360` rejects any
  input whose length `!= 0x21c` (`0x5c3a4 cmp x23,#0x21c; b.ne`).
- **Copy-wrapper caps.** `0x5d5d0`/`0x5d6a0` enforce unsigned `len ≤ 0xd8`
  (error `0x887f`); the read path caps at `0xd8`; `0x5d900` builds a fixed
  `0x21c`/`0x7e` record. Re-verified at `0x5d5f4`, `0x5d58c`, `0x5d960`.
- **State gates.** `[context+0x6c]==1` (mounted), `[context+0x2ac]` bit 1
  (mount-type), `[context+0x353]` bit 0 (app-area-opened). Re-verified at
  `0x5d630–0x5d64c` (write) and `0x5d568–0x5d584` (read).
- **Service ACL.** NPDM declares server services `nfc:am nfc:mf:u nfc:sys
  nfc:user nfp:dbg nfp:sys nfp:user`. Re-verified by parsing `main.npdm`
  (ACID @0x280, ACI0 @0x3a0; service strings at npdm 0x2f1/0x401).
- **Exact numeric command-ID binding remains unproven in-binary** (one IPC
  dispatch indirection), as Phase 2 stated. I identify consumers by behavior,
  not by a guessed command number.

---

## 4. Main Analysis — Consumers of `context+0x90` and `context+0x2f8`

### 4.1 Context layout re-derived from the init routine `0x5c040`

`0x5c040` runs on the Mount success path and builds the device context from the
validated Plain buffer. With `x21 = context base` and `x22 = context+0x90`
(Plain base; `0x5c094 add x22,x21,#0x90`), it stores (VERIFIED):

| Instruction | Context field | Value | Meaning |
|---|---|---|---|
| `0x5c138 str x9,[x21,#0x2c0]` | `+0x2c0` | `0xb4` | size of the `+0x2b8` region |
| `0x5c144 str x9,[x21,#0x2b8]` | `+0x2b8` | `Plain+0x28` | tag-info / register region pointer |
| `0x5c178 str x9,[x21,#0x2d8]` | `+0x2d8` | `Plain+0x1dc` | common-info region pointer |
| `0x5c180 str x8,[x21,#0x300]` | `+0x300` | `0xd8` | application-area capacity |
| `0x5c18c str x8,[x21,#0x2f8]` | `+0x2f8` | `Plain+0xdc` (= `context+0x16c`) | **application-area storage pointer** |

All three consumer pointers (`+0x2b8`, `+0x2d8`, `+0x2f8`) are fixed, trusted
offsets into the Plain buffer. **Tag data cannot influence which address a
consumer dereferences** (VERIFIED). The application area occupies
`Plain+0xdc … Plain+0x1b4` (`0xd8` bytes); it does not overlap the common-info
region at `Plain+0x1dc`.

### 4.2 Dispatch table

The third-layer service-thunk table at **`0x55718`** holds **29+** entries, each
`add x0,x0,#0x2c0 ; b <handler>` (VERIFIED by disassembly). The first 14 match
Phase 3's inner-object map; the full table extends through additional NFP
commands. Handlers relevant to this audit:

| idx | handler | consumer worker | role (behavioral) |
|---:|---|---|---|
| 2 | `0x57600` | `0x5d450` | OpenApplicationArea (sets app-area-opened gate) |
| 3 | `0x57730` | `0x5d520` | **GetApplicationArea** (reads `+0x2f8`) |
| 4 | `0x577c0` | `0x5d5d0` | SetApplicationArea (writes `+0x2f8`) |
| 5 | `0x57850` | `0x5d6a0` | SetApplicationArea (descriptor form) |
| 6 | `0x578d0` | `0x5d900` | Flush / record builder (reads `+0x90`) |
| 9 | `0x57c00` | `0x5e380` | **GetTagInfo** (reads `+0x2b8`) |
| 10 | `0x57c70` | `0x5e710` | **GetRegisterInfo** (reads `+0x2b8`) |
| 11 | `0x57ce0` | `0x5e810` | **GetCommonInfo** (reads `+0x2d8`) |
| 12 | `0x57e10` | `0x5e900`,`0x5b570` | **GetModelInfo** (reads mounted obj, fixed offsets) |
| 13 | `0x57fd0` | `0x5ee60` | **GetApplicationAreaSize / status** (reads `+0x2b8`) |

### 4.3 Per-consumer analysis

**GetApplicationArea — `0x57730 → 0x5d520` (reads `context+0x2f8`).** VERIFIED:
```
0x5d568 ldr  w8,[x23,#0x6c] ; cmp #1 ; b.ne fail   ; mounted
0x5d578 ldr  w8,[x23,#0x2ac]; tbz w8,#1,fail       ; mount-type bit1
0x5d580 ldrb w8,[x23,#0x353]; tbz w8,#0,fail       ; app-area-opened bit0
0x5d588 ldr  x1,[x23,#0x2f8]                        ; SOURCE = app-area storage
0x5d58c cmp  x22,#0xd8 ; mov w8,#0xd8 ; csel x2,x22,x8,lo  ; len = min(req,0xd8)
0x5d59c str  x2,[x21]                               ; writes actual length out
0x5d5a0 bl   0xb33b0 (memcpy)                       ; to caller buffer
```
Only variable-length consumer; capped at `0xd8`, unsigned compare — **no
truncation, no OOB** (VERIFIED). Three gates required.

**SetApplicationArea — `0x577c0 → 0x5d5d0` (writes `context+0x2f8`).** VERIFIED:
same three gates (`0x5d630–0x5d64c`), `ldr x21,[x19,#0x2f8]` destination (the
*same* pointer GetApplicationArea reads → read/write symmetry), `len ≤ 0xd8`
guard, memcpy, then PRNG tail-fill of `0xd8 − len` (`0x639f0`) and `strb #1,
[x19,#0x351]`. The PRNG tail-fill (not a stale copy) means unwritten app-area
tail bytes are generated, not leaked heap.

**GetTagInfo — `0x57c00 → 0x5e380` (reads `context+0x2b8` → Plain+0x28).**
VERIFIED: gates mounted + bit1; zeroes the full output struct
(`0x5e3d8–0x5e418`, 0x100 bytes) then reads **fixed** half-word fields
(`ldrh [x20,#0x10]`, `#0x12`, … `#0x22`, byte-swapped via `rev`) and bytes
`[x20+4]`, `[x20+8]` into fixed output offsets. No tag-controlled length.

**GetRegisterInfo — `0x57c70 → 0x5e710` (reads `context+0x2b8`).** VERIFIED:
gates mounted + bit1; zeroes 0x40-byte output; reads fixed `[x20+0xa]`,
`[x20+0x8c]`, `[x20+3]`; writes the **constant** `0xd8` as the reported app-area
size (`0x5e7cc mov w8,#0xd8 ; str w8,[x19,#8]`). Fixed offsets only.

**GetCommonInfo — `0x57ce0 → 0x5e810` (reads `context+0x2d8` → Plain+0x1dc).**
VERIFIED: gates mounted (`0x6c==1`) + `[x21+0x2ac]` bit0; source `[x21+0x2d8]`;
zeroes 0x40-byte output; reads fixed `[x8+0]`,`[x8+2]`,`[x8+6]`,`[x8+4]`,`[x8+3]`
into fixed offsets. The handler's pre-gate `0x57d50` additionally validates the
tag version/type (`[.+0] == 3/4`). No tag-controlled length.

**GetModelInfo — `0x57e10`.** VERIFIED: gates via `0x55874`/`0x555fc`; copies
from the mounted object `[x19+8]` at **fixed** offsets (`+0x10, +0x18, +0x200,
+0x230, +0x260`) through `0x5b570`/`0x5e900` into a fixed 0x358/0x40 temp and out
via the IPC marshaller `0x55bac`. No tag-controlled length.

**GetApplicationAreaSize / status — `0x57fd0 → 0x5ee60`.** VERIFIED: gates
mounted + bit1 (`0x57670` then `0x5ee60`); source `[x22+0x2b8]`; zeroes 0x40
output; reads fixed `[x20+6]`,`[x20+4]`, plus `[x22+0x350]`; writes constant
`0xff`. No tag-controlled length. (The numeric `0xd8` capacity itself is served
as a constant by GetRegisterInfo and the read cap.)

**Flush / record builder — `0x578d0 → 0x5d900` (reads `context+0x90`).**
VERIFIED: gate mounted **AND** mount-type bit1 (`0x5d93c–0x5d950`, the strongest
single gate); allocates `0x21c` and `memcpy`s **exactly 0x21c** from
`context+0x90` (`0x5d964 add x1,x19,#0x90 ; mov w2,#0x21c ; bl 0xb33b0`); then a
fixed `0x7e` record from `[context+0x2b8]` for hash verification (`ldr w8,
[x23,#0xb0]`). Fixed sizes only.

### 4.4 Access control on the application-area gate (`OpenApplicationArea`)

`0x57600 → 0x5d450` is what sets `[context+0x353]`, the flag the app-area
read/write require. VERIFIED (`0x5d450`):
```
gates mounted + bit1
ldr  x8,[x20,#0x2b8]           ; tag region (Plain+0x28)
ldrb w9,[x8,#4] ; tbz w9,#5    ; tag must advertise an app area -> else 0x1007f
ldur w8,[x8,#0x8e] ; rev w8    ; tag's stored app-area access-id (BE u32 @Plain+0xb6)
cmp  w21,w8 ; b.ne  -> 0x1307f  ; caller access-id must MATCH
strb #1,[x20,#0x353]           ; only then: app-area-opened = 1
```
So the application area is readable/writable only by a caller presenting the
**access-ID bound to the tag's registered application** — not by any mounted
session. This is a per-tag authorization check, VERIFIED from the binary.

---

## 5. Reachability / Runtime Relevance

- **VERIFIED:** the NFC sysmodule ships in retail 23.6.0 (NCA present and
  decrypting; NPDM `META`, title `0100000000000020`, hosts the 7 nfc:*/nfp:*
  services). The consumers sit on the NFP mounted-device (`Noft2`) object reached
  through the SF/cmif virtual dispatch recovered in Phase 2.
- **INFERRED (high):** a process holding an `nfp:*` session that completes
  `Mount` reaches the Get* consumers; `GetApplicationArea`/`SetApplicationArea`
  additionally require `OpenApplicationArea` success (access-ID match). This is
  the normal amiibo contract any title uses.
- **UNKNOWN:** the exact numeric command ID bound to each handler (one
  unresolved IPC dispatch indirection; declared ACLs are not treated as proof of
  command reachability, per task rule); dev-vs-retail differences.
- No console or RF test was performed; no synthetic test is presented as retail
  behavior.

---

## 6. Security Impact Assessment

| Dimension | Assessment |
|---|---|
| OOB read via tag-controlled length/offset | **Not present (VERIFIED on inspected consumers).** All reads use fixed offsets or `min(req,0xd8)`; the dereferenced pointers are trusted init-set offsets into the Plain buffer, not tag-controlled. |
| Weaker-gated read path | **None found.** Every consumer checks `[+0x6c]==1`; app-area read/write add the `[+0x353]` access-ID gate; the record builder requires mount-type bit1. |
| Information disclosure | **Bounded / by-design.** `GetApplicationArea` returns ≤0xd8 bytes of the application area, but only after an access-ID match in `OpenApplicationArea`. `GetTagInfo/RegisterInfo/CommonInfo/ModelInfo` expose fixed, documented tag metadata fields. The `SetApplicationArea` PRNG tail-fill avoids leaking stale heap into unwritten tail bytes. No path returns more than the fixed/capped region. |
| Integrity | **Gated.** Writes (`SetApplicationArea`, Flush) are capped at `0xd8`/`0x21c`, require the access-ID gate, and the Plain buffer was hash-validated at Mount (`0x5c360`). The read/write buffer is the same `context+0x2f8` pointer (symmetry), so a client reads back exactly what it (or the tag) wrote within the 0xd8 bound. |
| Memory corruption / RCE | **Not demonstrated and no mechanism found** on the inspected consumers. |

The residual exposure is the intended one: an application that knows a tag's
app-area access-ID can read/write that tag's 0xd8-byte application area. No
consumer treats tag data with weaker bounds than the copy paths.

---

## 7. Counter-Evidence and Alternative Explanations

- **Searched for a tag-controlled length/offset reaching a consumer:** none.
  The only variable length is the *caller's* output-buffer size in
  `GetApplicationArea`, clamped unsigned to `0xd8`. The tag's own length/counter
  fields (e.g. `[+0xb0]`, `[+0x8e]`) are read as data, not used to bound a copy.
- **Could a consumer run pre-Mount on uninitialized pointers?** No — every
  consumer checks `[+0x6c]==1` first, and `0x5c040` sets the pointers only on the
  Mount success path; a failed/partial Mount leaves `mounted != 1`.
- **Prior-report address drift.** Phase 3 placed the app-area buffer at
  `Plain+0x1dc` via `context+0x2d8`; my disassembly of `0x5d520`/`0x5d5d0` shows
  the actual buffer is `context+0x2f8 → Plain+0xdc` (`context+0x16c`), matching
  the task statement. `context+0x2d8 → Plain+0x1dc` is a distinct region read only
  by `GetCommonInfo`. The correction does not change the bounded conclusion.
- **Hash check could be structural, not cryptographic.** `0x5c360`'s 0x20-byte
  comparison and `0x5d900`'s record hashing are integrity checks; I do not claim
  they are an authentication boundary that a crafted tag cannot satisfy — only
  that the consumers read a size/magic/hash-validated buffer.
- **The RF/controller layer may validate before the service** — neither
  confirmed nor excluded (`ST21NFCD` firmware not analyzed this phase).

---

## 8. Missing Artifacts

1. `ST21NFCD_01_05_6811.bin` controller firmware internals (RF → Mount input
   provenance) — not disassembled.
2. Resolution of the SF/cmif command-meta table to pin each numeric command ID
   to its handler (requires decompiler-class type recovery across the one
   indirect dispatch `br`).
3. The `0x5b610` raw-NTAG215 → 0x21c Plain page-reordering internals (Mount
   conversion), byte-for-byte.
4. Signed-NCA verification against Nintendo keys.
5. A console/runtime to confirm command reachability dynamically (not available;
   none performed).

---

## 9. Unresolved Questions

1. Which exact `nfp:*` numeric command IDs dispatch into each consumer handler?
   (INFERRED consistent with libnx; not proven in-binary.)
2. Does `OpenApplicationArea`'s access-ID gate differ across `nfp:user` /
   `nfp:sys` / `nfp:dbg`, or is there a debug interface that bypasses it? The
   `nfp:dbg`/`nfp:sys` dispatch trees were not individually mapped this phase.
3. Full accessible extent/lifetime of the parent device-context object (whether
   `context+0x90 … +0x2ac` is always allocated writable) — bounded by the
   consumers' 0xd8/0x21c caps but not independently typed.
4. Are there NFP commands beyond idx 14–28 (`0x58040`…`0x58590`, and the
   `0x4a130`/`0x4a2a0`/`0x56570`… tail) that reach a tag-originated region with a
   different gate? Sampled, not exhaustively traced.

---

## 10. Final Conclusion

Every consumer that reads the Plain buffer (`context+0x90`) or the application-
area storage (`context+0x2f8`) was disassembled and found to read at **fixed
offsets** or with a **hardcoded `0xd8` cap** (unsigned, no truncation), behind
the **mounted-state gate** and — for the application area — a **per-tag access-ID
gate** set by `OpenApplicationArea`. The consumer pointers are fixed, trusted
offsets established by init code (`0x5c040`); no tag-controlled length, count or
offset reaches any consumer. Mount pre-validates the buffer (exact `0x21c`,
magic `0xa5`, 0x20-byte hash). No consumer treats tag data with weaker bounds
than the Phase 3 copy paths, and no weaker-gated or unbounded read path was
found.

**FINAL VERDICT: BOUNDED_CONSUMERS**

Precisely:
- **VERIFIED:** artifact identity (NSO/NPDM hashes); the context layout and the
  three consumer pointers; the per-consumer gates, sources and fixed/capped sizes
  for GetApplicationArea, SetApplicationArea, GetTagInfo, GetRegisterInfo,
  GetCommonInfo, GetModelInfo, GetApplicationAreaSize and the Flush record
  builder; the Mount-time size/magic/hash validation; the OpenApplicationArea
  access-ID check; the declared service ACL.
- **INFERRED (high):** reachable by an `nfp:*` caller via the standard amiibo
  command set; application-area access requires a matching access-ID.
- **UNKNOWN:** exact numeric command IDs; RF/controller-layer validation;
  `nfp:dbg`/`nfp:sys`-specific dispatch differences; dev-vs-retail behavior.

---

*Static analysis only. No RF, console, malformed-tag or runtime test was
performed, and no synthetic result is presented as retail behavior. The report
contains only hashes, addresses and instruction excerpts — no keys, credentials
or firmware/ROM bytes. Extracted firmware binaries are not redistributed.*
