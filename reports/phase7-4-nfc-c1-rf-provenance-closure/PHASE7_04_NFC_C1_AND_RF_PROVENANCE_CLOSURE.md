# Phase 7 Task 4 — NFC Candidate C1 and RF-to-Host Provenance Closure

Firmware target: 23.6.0. Static analysis only. No vulnerability or jailbreak is claimed.

## Verdict

| Item | Verdict |
|---|---|
| A. C1 arithmetic | **DONE — re-derived, see below** |
| B. C1 state reachability | **PARTIAL — static condition identified, runtime not tested** |
| C. C1 consequence | **UNKNOWN** |
| D. RF-to-host physical provenance | **UNKNOWN** |
| E. Reviewed host parser bounds | **PARTIAL** |

Overall: **PARTIAL**. The C1 over-read arithmetic is real in the code as written, but whether the 0x21c-byte input object is always exactly that size at runtime, and where the extra bytes go, is not proven here.

## Artifact identities (verified)

| Artifact | Size | SHA-256 |
|---|---:|---|
| NFC main NSO, title 0100000000000020, section0/main | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` |
| ST21NFCD_01_05_6811.bin, section1 | 199,548 | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` |

Relative paths inside the firmware package:
`Firmware_23.6.0/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main` and `.../section1/ST21NFCD_01_05_6811.bin`.
Hashes were re-verified against the package copy. No local absolute paths are recorded.

## C1 arithmetic (re-derived from disassembly)

Function `0x5c690` in the decompressed NFC text segment:

- `0x5c6b0: cmp x4, #0x21c` / `b.ne` — the input length argument must equal **0x21c**, otherwise the function exits. The input pointer is `x3`, saved as `x19` at `0x5c6d0`.
- `0x5c9c0: mov w0, #0x404`, call `0x150` (allocator) — a separate **0x404-byte** work object `x23` is allocated and `0x3e4` bytes at `x23+0x20` are zeroed (`0x5c9d8`–`0x5c9e4`), ending exactly at `x23+0x404`. This allocation is not the input object.
- State byte: `w11` is loaded from `[sp, #0x18]` at `0x5c9f0`. That slot is set to **0** at `0x5c740` on the path where input byte `[x19+0x5b] == 3` (`0x5c6dc`, `0x5c6f0 cmp w8,#3`), and to 1 at `0x5c768` otherwise.
- `0x5ca4c: cbz w11, #0x5ca74` — the C1 path is taken when `w11 == 0`, i.e. statically when the input byte at offset `0x5b` equals 3 (subject to the `0x60e80` checks at `0x5c700`/`0x5c724` not diverting).
- On that path, `0x5ca74`–`0x5ca84` calls `0x5d1a0` with the input pointer and length `0x21c`.
- The selector `w26` is one of three negative byte values chosen at `0x5ca08`–`0x5ca40`: `-0x6f`, `-0x7a`, or `-0x7f`, depending on `w11` and a second state word.
- Source pointer: `0x5ca8c sub w8, w26, #0xf`; `0x5ca90 add x25, x19, w8, uxtb #2`.
- Length: `0x5ca94 mov w8, #0x44`; `0x5ca98 sub w20, w8, w26, lsl #2`; masked with `#0xfc` at `0x5caa0`/`0x5caac`.
- The three cases all end at the same endpoint:

| w26 | Source offset from x19 | Length | End offset |
|---|---:|---:|---:|
| -0x6f (0x91) | 0x208 | 0x200 | **0x408** |
| -0x7a (0x86) | 0x1dc | 0x22c | **0x408** |
| -0x7f (0x81) | 0x1c8 | 0x240 | **0x408** |

- `0x5cab8 mov x3, x25`, `0x5cabc bl #0x62bd0` — that source range is passed to `0x62bd0`, which uses command byte `0xa2` (`0x62c24 mov w27, #0xa2`) and calls `0x55f38` at `0x62c70`.

Conclusion: the code reads a range ending at **input + 0x408** from an input whose checked length is **0x21c**, i.e. up to **0x1ec bytes past the checked length**, on the `w11 == 0` path. This is a proven static over-read candidate. It is **not** yet a proven vulnerability: the true allocation size behind the input pointer at runtime and the destination of the extra bytes were not established.

## State reachability

Statically, `w11 == 0` requires input byte `[x19+0x5b] == 3`. Whether a physical tag / controller response can produce that byte in a real 0x21c record, and whether earlier validation rejects it, is **UNKNOWN** (not runtime tested).

## Consequence

**UNKNOWN.** `0x62bd0` / command `0xa2` / `0x55f38` were located, but whether the extra bytes are copied to another buffer, sent to the controller/tag, returned to a caller, or only read internally was not traced to the end.

## RF / controller provenance

The ST21NFCD blob identity is verified above. Its internal parser, RF framing, integrity/HMAC checks and host-side validation remain **UNKNOWN**; the blob was not reverse engineered in this report.

## Corrections to the earlier draft

- Removed the local absolute Windows path; only package-relative paths are recorded.
- The disassembly was not missing: function `0x5c690`, `0x62bd0`, `0x55f38` and command `0xa2` all exist in the verified 23.6.0 NFC text segment and are cited above with exact offsets.
- "No evidence" statements were replaced with the re-derived arithmetic and the exact static condition.
- No vulnerability, crash or jailbreak is claimed.

## Unresolved questions

1. What is the true runtime allocation size behind the input pointer passed to `0x5c690`?
2. Can a real tag/controller record set byte `0x5b == 3` in a 0x21c record that reaches this function?
3. Where do the bytes from input+0x21c to input+0x408 go inside `0x62bd0` / `0x55f38`?
4. Does the ST21NFCD blob or the host perform integrity checks before this record is processed?

## Exact next validation step

Trace the caller of `0x5c690` to find the input allocation size, then finish tracing `0x62bd0` (command `0xa2`) to its final consumer. If the allocation is exactly 0x21c and the extra bytes leave the process or reach the controller, C1 becomes a proven over-read disclosure; if the allocation is at least 0x408, C1 is closed as safe.

## GLOBAL SELF-REVIEW

| Requirement | Status | Evidence |
|---|---|---|
| Artifact identities and hashes | DONE | Table above, re-verified |
| C1 arithmetic re-derived | DONE | Offsets 0x5c6b0, 0x5ca8c–0x5cabc, endpoint table |
| State condition provenance | PARTIAL | Byte 0x5b == 3 statically; runtime UNKNOWN |
| Consumer / consequence trace | PARTIAL | 0x62bd0, 0xa2, 0x55f38 located; final consumer UNKNOWN |
| RF/controller provenance | MISSING | Blob identity only; parser UNKNOWN |
| Integrity gate analysis | MISSING | No evidence either way |
| Vulnerability claim | DONE | None claimed; candidate only |
