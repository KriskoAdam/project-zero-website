# PROJECT ZERO — NFC/NFP Input Provenance and Parser Analysis

**Task:** CODEX TASK 6.0  
**Scope:** Static review of supplied D5 evidence and matching extracted NFC program artifacts in the local firmware collection labeled 23.6.0.  
**Overall verdict: UNKNOWN**  
**D5 claim-group verdict:** **PARTIALLY VERIFIED / PARTIALLY UNKNOWN** — artifact identity and some reported copy checks are supported by the local evidence package; source attribution in the old handoff is incomplete, and physical RF/tag-to-parser provenance is not established.

## 1. Executive Summary

**VERIFIED:** The supplied D5 `nfc_nfp_0100000000000020_main.nso` and `main.npdm` match byte for byte with `section0/main` and `section0/main.npdm` in the local extracted firmware tree labeled 23.6.0. Their SHA-256 values and lengths match the extracted-file manifest. The corresponding `NCA_METADATA.csv` row identifies title ID `0100000000000020`, content type `Program`, source NCA size 852,992 bytes, and source NCA hash `183166177cd0bf2a516c61a2e32932389b332c447a7048fd25d868420c8f6f58`; the extraction manifest records exit code 0 for that NCA. This adds a verified local 23.6.0 artifact match to the earlier D5 provenance record.

**UNKNOWN:** The local collection and its manifests do not independently authenticate the firmware against Nintendo-signed NCAs. The exact artifact match therefore establishes identity within the supplied local corpus, not signed provenance, installed-console version, or a unique source build.

**VERIFIED:** The supplied NPDM declares process `nfc`, ACI program ID `0100000000000020`, and server ACL names `nfc:am`, `nfc:mf:u`, `nfc:sys`, `nfc:user`, `nfp:dbg`, `nfp:sys`, and `nfp:user` (as recorded in the D5 source manifest and metadata review). **VERIFIED within the saved Ghidra project:** two copy paths have non-null/nonzero checks and an unsigned `length <= 0xd8` guard; local wrapper callers forward the pointer/length or descriptor to those functions.

**VERIFIED within the supplied Ghidra analysis project:** A fresh Ghidra 12.2 headless replay in a copy of the saved D5 project reproduced the decompilation and call references for the two bounded copy paths and their immediate internal callers. The static path inside the analyzed NSO is now traced from internal wrapper/callback routines to those functions. This reinspection is not an independent clean import of the NSO: the project was already prepared by D5, so its binary-to-project provenance is not separately proved by the replay.

**UNKNOWN:** No edge from RF/tag receipt or a named Horizon NFC/NFP IPC command to the internal wrapper chain is established. The external source of the callback arguments, intervening hardware/driver/service transformations, complete parser data structures, physical allocation extent, retail reachability, and retail-versus-development behavior remain unresolved.

No parser or provenance defect, exploitation, authentication bypass, or jailbreak is demonstrated. No RF testing or console interaction was performed.

## 2. Artifact Provenance and SHA-256

### 2.1 Supplied D5 artifacts

| Artifact | Supplied location | Bytes | SHA-256 | Evidence/status |
|---|---|---:|---|---|
| NFC process NSO | `D5_Research/NFC_NFP_0100000000000020_extracted_static_analysis/nfc_nfp_0100000000000020_main.nso` | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` | **VERIFIED:** rehashed locally; matches extracted 23.6.0 `section0/main`. |
| Process metadata | `D5_Research/NFC_NFP_0100000000000020_extracted_static_analysis/main.npdm` | 1,192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` | **VERIFIED:** rehashed locally; matches extracted 23.6.0 `section0/main.npdm`. |
| Handoff README | `D5_Research/NFC_NFP_0100000000000020_extracted_static_analysis/README.txt` | 1,046 | `5c71016e9cb695271238b81964f683cd19fa3d0ef02f2061c60c204ca92aa87f` | **VERIFIED:** file/hash. Its provenance narrative is a claim, not independent authentication. |

### 2.2 Matching local firmware collection

The matching extracted files are under `D:\Adam reports\switch\switch\Firmware_23.6.0\titles\0100000000000020_nfc\Program\183166177cd0bf2a516c61a2e3293238.nca\section0\`.

| Extracted item | Bytes | SHA-256 | Result |
|---|---:|---|---|
| `main` | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` | **VERIFIED:** exact hash match to supplied D5 NSO. |
| `main.npdm` | 1,192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` | **VERIFIED:** exact hash match to supplied D5 NPDM. |
| `ST21NFCD_01_05_6811.bin` | 199,548 | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` | **VERIFIED:** file and hash in local extracted tree; function and relationship to NFP parser are **UNKNOWN**. |

The local `EXTRACTED_FILES_MANIFEST.csv` records the same sizes and hashes for `main` and `main.npdm`. `EXTRACTION_MANIFEST.csv` records source NCA `183166177cd0bf2a516c61a2e3293238.nca`, `hactool_exit_code=0`, three extracted files. `NCA_METADATA.csv` records the source NCA SHA-256 as `183166177cd0bf2a516c61a2e32932389b332c447a7048fd25d868420c8f6f58`, title ID `0100000000000020`, content type `Program`, master-key revision `0x16 (Unknown)`, and sections `ExeFS;RomFS`.

**VERIFIED:** This is a local extracted-file correspondence to the collection labeled 23.6.0. The extraction README says the source collection was extracted with hactool and reports 238/238 NCAs with exit code 0.  
**UNKNOWN:** The original NCA container is not present as a readable regular file at the extracted-tree path; the path named with `.nca` is a directory containing extracted sections. The chain from a Nintendo-signed distribution image to that collection is not independently verified here. The program’s build ID as recorded in D5 is `b2627a5faa8cc4da81b8a43694558e8fbbd39bf2000000000000000000000000`; build ID does not independently establish a retail HOS release. The D5 README’s earlier “23.0.1 candidate” attribution and shared-NCA statements are not accepted as conclusive; 23.6.0 is the exact local extracted-tree match found in this review.

### 2.3 Evidence sources and limits

Reviewed local records include `D5_Research_Report.md`, `D5_EVIDENCE_MATRIX.csv`, `D5_SOURCE_MANIFEST.csv`, `D5_STATIC_FINDINGS.txt`, `D5_SUMMARY.json`, `D5_REVIEW_LOG.txt`, the handoff README, D5 Ghidra logs, and the 23.6.0 extracted firmware manifests and component files. These are correlated project artifacts; repeating a claim across them does not make it independent confirmation. The saved Ghidra stdout includes pseudocode. A fresh headless replay against a working copy of that project regenerated the analysis, instruction listing, and caller references described below. This corroborates the saved project’s static analysis, but does not independently recreate the project from the NSO or authenticate its source.

## 3. Relevant Function Inventory

Addresses below are RVAs in the decompressed NSO text image as reported by D5, not file offsets or runtime addresses. The D5 analysis says NSO text memory offset is zero. A working copy of the saved Ghidra project was reanalyzed with Ghidra 12.2 headless; function boundaries, pseudocode, instructions, and selected cross-references were checked there. This reanalysis does not independently prove that the saved project was imported from the exact matching NSO.

| RVA / range | Reported role | Status and limitation |
|---|---|---|
| `0x5c040–0x5c357` | Context initialization; replayed pseudocode stores destination pointer `context+0x16c` and logical capacity `0xd8`. | **VERIFIED in Ghidra replay:** full parent allocation and lifetime remain unknown. |
| `0x5d5d0–0x5d69f` | Pointer/length copy path; replayed decompilation and instructions show non-null, nonzero and `<=0xd8` checks before copy. | **VERIFIED within the replayed project:** caller `0x577c0` forwards pointer/length; RF/tag origin unknown. |
| `0x5d6a0–0x5d8f3` | Descriptor-based pointer/length copy path; replayed decompilation and instructions show equivalent checks. | **VERIFIED within the replayed project:** caller `0x57850` forwards descriptor; descriptor semantics and source provenance unknown. |
| `0x577c0–0x57847` | State-gated caller of `0x5d5d0`; on success writes state value 1. | **VERIFIED in Ghidra replay:** passes context pointer from `param_1+0x10` and the two caller arguments onward. |
| `0x57850–0x578cf` | State-gated caller of `0x5d6a0`; on success writes state value 3. | **VERIFIED in Ghidra replay:** passes context pointer from `param_1+0x10` and a descriptor pointer onward. |
| `0x578d0–0x579bb` | State-gated call to `0x5d900` after helper calls; handles its result through another helper. | **VERIFIED in Ghidra replay:** direct internal call and arguments are visible; does not prove tag source. |
| `0x57670–0x57723` | Shared state gate used by the `0x577c0` and `0x57850` callers. | **VERIFIED in Ghidra replay:** checks internal state and may call `0x5d500`; no external input provenance is established. |
| `0x58ad0–0x58b83`, `0x58b90–0x58c33`, `0x58c40–0x58cdf` | Higher wrapper paths into callback thunks `0x55738`, `0x55740`, and `0x55748`. | **VERIFIED in Ghidra replay:** internal call chain; wrapper/service semantics and RF provenance remain unknown. |
| `0x639f0–0x63a3b` | Replayed decompilation shows a loop filling remaining bytes by calling `0xb3800`. | **VERIFIED in Ghidra replay:** it is not a zero-fill; seeding and semantic purpose unknown. |
| `0xb3800–0xb382b` | Replayed decompilation shows `state = state * 0x5851f42d4c957f2d + 1`, then returns high state bits. | **VERIFIED in Ghidra replay:** source of initial state and generator security properties unknown. |
| `0x57944` | D5 Ghidra log records an unconditional call reference into `0x5d900`. | **VERIFIED:** the local log has this call-reference entry. The call’s external reachability is unknown. |
| `0x5d900–0x5dc3b` | Replayed pseudocode shows a `0x21c` allocation and copy from `param_1+0x90`, checksum-related comparisons, and downstream call to `0x60160`; direct caller `0x578d0` at `0x57944`. | **VERIFIED within the replayed project** for code operations/call; record semantics, physical allocation bounds, and input provenance are unknown. |
| `0x60160–0x6031f` | Downstream function called by `0x5d900`. | **VERIFIED in Ghidra replay** as a call target; meaning and trust effect remain **UNKNOWN**. |

No name for a specific RF ingress function, NFP command handler, tag parser, tag-format decoder, authentication routine, or driver callback can be identified from the inspected D5 outputs. Such names and addresses are **UNKNOWN**.

## 4. RF/Tag Input Provenance

The requested end-to-end path cannot be established from the available static records. The following bounded provenance map states what is and is not evidenced:

| Layer | Evidence available | Input/output and validation | Trust assessment |
|---|---|---|---|
| Physical tag / RF field | No capture, RF trace, controller transaction, or hardware revision record in D5 package. | Tag bytes, modulation, framing, anti-collision, selection, and received length are not recorded. | **UNKNOWN.** No byte can be attributed to an external tag from these materials. |
| NFC-associated binary | A file named `ST21NFCD_01_05_6811.bin` exists in the extracted 23.6.0 program RomFS; its hash is listed above. | No binary role verification, disassembly, protocol trace, field map, filtering, or data-transfer mapping was available. | **UNKNOWN.** Filename/file presence does not prove that it is the running controller firmware or which RF data it forwards/transforms. |
| Horizon NFC/NFP service boundary | D5 NPDM identifies process `nfc` and declares server ACL entries. | ACL is permission metadata only. Command IDs, request buffers, caller restrictions, session setup, and mapping to the internal wrapper chain were not resolved. | **VERIFIED** declaration; actual service use and trust enforcement **UNKNOWN**. |
| Internal wrapper/callback layer | Fresh Ghidra replay shows wrapper functions at `0x58ad0`, `0x58b90`, `0x58c40`, followed by thunks `0x55738`, `0x55740`, `0x55748`, and state-gated functions `0x577c0`, `0x57850`, `0x578d0`. | These internal paths carry pointer/length, descriptor, and state arguments to the reviewed functions. Their relationship to an IPC command, controller event, or RF input is not established. | Internal flow **VERIFIED in the replayed project**; external trust source **UNKNOWN**. |
| NSO copy paths | Ghidra replay confirms two guarded copies into the context’s `0x16c`-relative buffer. | One path receives pointer and length as arguments; the other reads length at descriptor offset `+4` and data pointer at `+8`. Provenance before the callers remains unknown. | Guard and local call flow **VERIFIED in the replayed project**; external control **UNKNOWN**. |
| Downstream fixed-size processing | Ghidra replay confirms `0x578d0` calls `0x5d900`; prior D5 pseudocode reports a `0x21c` allocation/copy and checksum-related work. | Meaning of records, field boundaries, validation order, and relation to RF data remain unknown. | Internal call **VERIFIED**; tag-parser classification **UNKNOWN**. |

**Conclusion:** the only defensible diagram is a partial evidence map, not a proven data-flow chain:

```text
RF/tag bytes [UNKNOWN]
  -> ST21 controller / transport [binary exists; transfer semantics UNKNOWN]
  -> Horizon NFC/NFP service interface [ACL declared; command mapping UNKNOWN]
  -> NSO internal callback chain [static calls observed in replayed project]
       -> 0x577c0 -> 0x5d5d0 (pointer + length)
       -> 0x57850 -> 0x5d6a0 (descriptor)
       -> 0x578d0 -> 0x5d900 (fixed-size/checksum-related path)
```

No evidence determines which bytes are tag-originated versus generated by the controller, service, or NSO; whether bytes are decrypted, authenticated, reconstructed, cached, emulated, file-backed, decompressed, copied, or length-adjusted; or whether any D5 buffer is reachable from retail RF input.

## 5. Input Data Structures

| Structure/field | Evidence | Status |
|---|---|---|
| Context buffer destination | Replayed decompilation of `0x5c040` stores pointer `param_1+0x16c` at context offset `+0x2f8`. | **VERIFIED** in the replayed project. Full parent allocation bounds/lifetime are **UNKNOWN**. |
| Logical capacity | Replayed decompilation of `0x5c040` stores `0xd8` at context offset `+0x300`; copy paths compare against that limit. | **VERIFIED** as a declared logical capacity and guard for these two functions. Physical allocation extent is **UNKNOWN**. |
| Direct-copy source and length | At `0x5d5d0`, source is argument `x1`, length is `x2`; guards reject null/zero and accept unsigned values through `0xd8`. Caller `0x577c0` forwards both. | **VERIFIED** in replayed pseudocode/instructions. Caller’s semantic source is **UNKNOWN**. |
| Descriptor-based source and length | At `0x5d6a0`, length is loaded as a 32-bit value from descriptor `+4`, and source as a pointer from `+8`; both are checked before copy. Caller `0x57850` forwards descriptor. | **VERIFIED** in replayed pseudocode/instructions. Meaning of descriptor leading bytes, total size/alignment, producer, and source trust are **UNKNOWN**. |
| Tail bytes | Replayed decompilation shows remaining bytes filled by helpers `0x639f0` and `0xb3800`. | **VERIFIED** that the helper writes generated bytes, not zeroes; seed and purpose **UNKNOWN**. |
| Fixed-size record | D5 reports `0x21c`-byte copy/processing and a `0x7e`-byte checksum input at `0x5d900`. | **INFERRED**; fields, offsets, endianness, alignment, length source, and tag/NFP semantics **UNKNOWN**. |

No tag page/block layout, TLV schema, NDEF record, counters, identifiers, cryptographic metadata, repeated/nested record format, reserved-field policy, or valid-range table is present in the inspected evidence. These are **UNKNOWN**; no generic amiibo/NFC format is substituted as if proven to match this NSO.

## 6. Parser Architecture and Call Graph

### 6.1 Replayed internal call graph

The saved D5 Ghidra project was copied to a temporary work directory and reopened with Ghidra 12.2 headless. Reanalysis and scripts completed successfully against that copy. The copy routines’ decompilation and instruction listings reproduced the bounds checks, and incoming references identified callers `0x577c0` and `0x57850`. This verifies static facts in the saved analysis project; it is not a clean binary import or signed-provenance verification.

```text
0x534e4 -> 0x54ba0 -> 0x58ad0 -> 0x55738 -> 0x577c0 -> 0x5d5d0
0x53584 -> 0x54ba8 -> 0x58b90 -> 0x55740 -> 0x57850 -> 0x5d6a0
0x531dc -> 0x54bb0 -> 0x58c40 -> 0x55748 -> 0x578d0 -> 0x5d900 -> 0x60160
```

**VERIFIED in the replayed project:**

- `0x577c0` calls `0x57670` as a state gate; on success, calls `0x5d5d0(*(param_1+0x10), param_2, param_3)`, then sets a state field to 1 if the copy returns zero.
- `0x57850` uses the same gate; on success, calls `0x5d6a0(*(param_1+0x10), param_2)`, then sets a state field to 3 on success.
- `0x578d0` uses a state gate and callback helpers, then calls `0x5d900(*(param_1+0x10), param_2, &local_record)` and processes the return value.
- The tiny thunks `0x55738`, `0x55740`, and `0x55748` add `0x2c0` to a supplied internal object pointer before calling the corresponding state-gated function.
- The two copy functions call `0x639f0` for the remainder-fill; `0x639f0` calls `0xb3800` in its loop.

This recovers an internal function chain, not an RF-to-parser chain. It does **not** establish what external component invokes the wrappers, the service command identity, or that copy-path bytes are the same bytes later passed through `0x5d900`.

### 6.2 Missing parser/dispatch graph

**VERIFIED in the replayed project:** immediate internal callers and their argument forwarding for `0x5d5d0`, `0x5d6a0`, and `0x5d900` are shown in section 6.1. The functions at `0x534e4`, `0x53584`, and `0x531dc` call small wrapper thunks `0x54ba0`, `0x54ba8`, and `0x54bb0`, respectively.

**UNKNOWN:** service command IDs, service registration/dispatch semantics, request/response layouts, IPC buffer mapping, driver entry points, arguments before the wrappers, and how any wrapper is invoked due to an RF/tag event. Internal references do not resolve those external semantics.

The earlier S2 work on Browser `systemWeb`/`openWeb` service ACLs is a different process scope and does not establish NFC/NFP server handlers. It is not used as proof of this chain.

## 7. Buffer Boundaries and Length Validation

### 7.1 Replayed instruction-level checks

**VERIFIED within the replayed Ghidra project:** The following AArch64 instructions were listed by a fresh headless script against a temporary copy of the saved D5 project. `LS` is the unsigned “lower or same” condition.

```text
0x5d5e8  cbz x1, 0x5d600       ; null source -> reject path
0x5d5f0  cbz x2, 0x5d600       ; zero length -> reject path
0x5d5f4  cmp x20, #0xd8        ; x20 holds x2
0x5d5f8  b.ls 0x5d618          ; unsigned length <= 216 -> continue
0x5d5fc  mov w21, #0x887f      ; length > 216 error result
```

For the descriptor path:

```text
0x5d6d0  ldr x23, [x20, #0x8]  ; source pointer
0x5d6d8  cbz x23, 0x5d844      ; null source -> reject path
0x5d6dc  ldr w22, [x20, #0x4]  ; 32-bit length
0x5d6e0  cbz w22, 0x5d844      ; zero length -> reject path
0x5d6e4  cmp w22, #0xd8
0x5d6e8  b.ls 0x5d6f4          ; unsigned length <= 216 -> continue
0x5d6ec  mov w21, #0x887f      ; length > 216 error result
```

**VERIFIED within the replayed project:** After these guards, `0x5d5d0` passes source and accepted length to the copy helper; `0x5d6a0` does likewise using descriptor fields. Both compute the tail length as `0xd8 - accepted_length` before calling the fill helper. The initialization pseudocode at `0x5c040` stores buffer pointer `context+0x16c` and logical capacity `0xd8` in adjacent context fields.

This proves the comparisons and use of a logical capacity in these specific routines within the analyzed project. It does not prove the project was rebuilt from the matching NSO in a fresh analysis, the physical allocation extent of the parent object, bounds on the source, or safety of all other operations.

### 7.2 End-to-end bounds questions

The following remain **UNKNOWN**:

- Actual parent-object allocation size and lifetime, including whether `context+0x16c` through `context+0x243` is allocated and writable.
- Source-buffer allocation and received length; descriptor allocation and exact field widths.
- Whether a caller or upstream component changes, truncates, or sign-converts a size before it reaches these guards. Inside the direct path the compare is unsigned on `x2`; the descriptor length is loaded to `w22` and also compared unsigned.
- Other copy/index/loop paths, overlapping ranges, integer overflow/truncation, and whether validation precedes every use.
- Whether the fixed `0x21c` processing reads a buffer whose available length is at least `0x21c`.
- Handling of truncated, oversized, duplicated, overlapping, malformed, or inconsistent tag records and partial state on errors.
- Whether checksums are integrity checks, format checks, or unrelated operations; no authentication property is inferred.

No instruction-level defect is established in these two copy routines. Conversely, these guards do not prove all parser paths safe or show that either function parses physical tag bytes.

## 8. D5 Claim Verification

| D5 claim | Source/version basis | Assessment |
|---|---|---|
| The supplied artifact was extracted from a local 23.0.1 candidate and identical NCA bytes appeared in three collections. | D5 handoff README and D5 report, dated 9 Dec 2026; reports SDK metadata `23.3.0.0`, which is not HOS version. | **UNKNOWN:** this historical extraction claim and the three-collection comparison were not independently reproduced. The files also exactly match those in the local collection labeled 23.6.0, but identical bytes can exist in more than one release; this does not refute the 23.0.1-source claim or prove unique attribution. Signed authenticity remains unknown. |
| NPDM identifies NFC process/program and NFC/NFP server ACL permissions. | Supplied NPDM and D5 evidence matrix. | **VERIFIED** as declared metadata. ACL does not prove invocation or runtime reachability. |
| Two variable-copy paths apply nonzero and `<=0xd8` guards. | Fresh headless replay of the saved D5 Ghidra project; instruction offsets listed in section 7. | **VERIFIED within that project:** both copy routines have non-null/nonzero checks and an unsigned `<=0xd8` condition before copying. Independent clean-import linkage and all-path coverage remain unknown. |
| Destination capacity is `0xd8` at `context+0x16c`. | Replayed `0x5c040` pseudocode initializes pointer and capacity fields; copy functions use those fields. | **VERIFIED within that project** as logical pointer/capacity. Physical parent-object allocation extent remains unknown. |
| Tail fill is pseudorandom rather than zero fill. | Replayed pseudocode for `0x639f0` and `0xb3800`. | **VERIFIED within that project:** helper emits bytes from a stateful recurrence, not zero-fill. Generator seed and security properties remain unknown. |
| `0x5d900` processes `0x21c` bytes and checksum-related data; caller is `0x57944`. | Replayed function body plus XREFs. `0x578d0` directly calls `0x5d900`; callsite `0x57944` is in that function. | **VERIFIED within the project** for call and reported buffer/checksum operations; data semantics and RF provenance **UNKNOWN**. |
| The reviewed functions receive physical tag-controlled input. | No capture or complete service/driver/dataflow chain in D5 materials. | **UNKNOWN.** Not established by the static copy descriptions, service ACL, or file names. |
| D5 demonstrates an out-of-bounds write, crash, vulnerability, or exploitability. | D5 itself says none demonstrated. | **REFUTED as a claim that D5 demonstrated such an outcome.** This is not proof that no defect exists elsewhere. |

**D5 claim-group verdict:** **PARTIALLY VERIFIED / PARTIALLY UNKNOWN.** Local 23.6.0 file identity, NPDM declarations, and the two guarded copy routines are verified within their respective evidence sources; the Ghidra copy-path verification reuses the saved D5 project and is not a clean import. Physical-tag provenance, service-command mapping, signed source version, retail reachability, and global safety remain unknown. The 23.6.0 match supplements, but does not disprove, the unverified 23.0.1 extraction statement.

## 9. Retail Versus Development-Unit Behavior

**UNKNOWN:** The evidence does not identify whether D5 originated from retail hardware, development hardware, or a mixed source. No hardware revision, unit type, retail/development firmware comparison, conditional test interface, logging configuration, or service policy comparison was supplied. The presence of an NFC controller firmware file in a firmware extraction does not establish identical retail and development behavior.

No development-only path is shown reachable on retail hardware, and no retail-specific exclusion is proven. Do not transfer D5 claims to a different unit type or firmware label without matching artifacts and evidence.

## 10. Retail Reachability Analysis

The reachable path required by the task would need evidence for each edge:

1. Retail tag/RF reception and controller transfer — **UNKNOWN**.
2. Driver and service delivery, including exact command/session and any filtering — **UNKNOWN**.
3. Mapping of externally delivered bytes/lengths into caller buffers or descriptors — **UNKNOWN**; only the internal forwarding into copy routines is verified.
4. Internal calls from wrappers to `0x5d5d0`, `0x5d6a0`, and `0x5d900` — **VERIFIED in the replayed project**. Whether a retail RF/service handler reaches those wrappers remains **UNKNOWN**.
5. Validation state and parser consequence for attacker-selected data — **UNKNOWN**.

The ACL proves declared process permissions only. Static function presence and a local 23.6.0 artifact match do not demonstrate a retail execution path. No console or RF behavior was tested.

## 11. Security Impact Assessment

| Potential consequence | Assessment |
|---|---|
| Out-of-bounds read/write or memory corruption | **UNKNOWN globally.** D5 reports length guards on two copies; full object bounds and all paths are not proven. No defect is confirmed. |
| Tag authentication/integrity bypass | **UNKNOWN; not demonstrated.** No tag authentication flow or cryptographic verification path is mapped. A checksum reference alone is not proof of authentication. |
| Forged/replayed/inconsistent NFP data accepted | **UNKNOWN; not demonstrated.** No parser contract, tag-controlled dataflow, or acceptance criteria are established. |
| Information disclosure or denial of service | **UNKNOWN; not demonstrated.** No execution result or complete impact path is available. |
| Privilege-boundary crossing | **UNKNOWN; not demonstrated.** Service ACL declarations do not show a privilege escalation or crossing. |
| Code execution / homebrew / jailbreak | **Not demonstrated.** No such conclusion follows from the available copy-bound notes. |

## 12. Counter-Evidence and Alternative Explanations

- **VERIFIED in declared metadata:** NFC/NFP ACL entries authorize services at the process metadata level; they do not imply that a tag controls a specific function argument.
- **INFERRED from prior D5 static work:** two examined copy paths reject null/zero inputs and cap length at `0xd8`; if accurate, these checks counter an overlong-copy hypothesis for those paths only.
- **UNKNOWN:** the fixed `0x21c` processing may use a separate allocated object, transformed data, or a record assembled from multiple sources. Without call arguments and allocation provenance, it cannot be treated as an OOB access.
- **UNKNOWN:** controller firmware or driver layers may validate, normalize, authenticate, or filter data before the service receives it; no evidence currently confirms or excludes these possibilities.
- **VERIFIED local corpus match:** the 23.6.0 extracted `main` and NPDM match D5 files exactly. This helps artifact identity, but manifests and local folder labels are not a substitute for verification against signed original firmware.
- No earlier validation, cryptographic check, hardware filtering, or caller restriction can be credited as proven for the alleged path because the required chain is absent.

## 13. Unresolved Questions

1. What exact source, date/version, hardware unit, and evidence produced each original D5 statement? The local 23.6.0 artifact match differs from the earlier 23.0.1 candidate wording.
2. Can the source NCA and firmware collection be authenticated against a trusted signed distribution, and can the extraction chain be reproduced independently?
3. What RF/controller protocol messages and bytes are received, and what does `ST21NFCD_01_05_6811.bin` implement?
4. Which driver and IPC handlers carry NFC/NFP input? What are their command IDs, buffer descriptors, sizes, rights checks, and validation rules?
5. Which exact caller(s) reach `0x5d5d0`, `0x5d6a0`, and `0x5d900`, and what are the argument and return-value flows?
6. What are the descriptor and record layouts, field offsets, widths, signedness, endianness, alignment, and valid ranges?
7. What is the full parent allocation size/lifetime and the actual accessible size at `context+0x16c`?
8. Are the two copy guards present in every relevant build and every path? Are any size arithmetic or indexing operations performed before or after them?
9. What is the format and trust purpose of the fixed `0x21c`/`0x7e` processing, and is any checksum cryptographic or merely structural?
10. Do retail and development units differ in controller firmware, driver configuration, service ACL/dispatch, or test-only paths?
11. Can a retail-originated tag reach these exact operations? No runtime test was performed, and this report makes no claim that it can.

## 14. Final Conclusion

**Overall verdict: UNKNOWN**  
The available evidence does not prove or refute a complete parser/provenance defect. In a replay of the saved D5 Ghidra project, I verified instruction-level guards on two copy paths and traced their internal callers. That replay corroborates the saved project; it is not a clean import of the NSO, so the project-to-binary analysis link remains unverified. The RF/tag-to-service chain, actual parser structures, physical buffer allocation, source-version uniqueness, and retail reachability are also missing. The supplied NSO/NPDM exactly match the local extracted 23.6.0 collection, adding a local match while leaving signed authenticity and the old 23.0.1 handoff claim unresolved.

**D5 claims as a group: PARTIALLY VERIFIED / PARTIALLY UNKNOWN.** Artifact identity and NPDM declarations are verified against the local files. The two copy-path guards and internal calls are verified within a replay of the saved Ghidra project, subject to the project-to-binary limitation described above. Physical-tag provenance and security impact remain unknown. No parser defect, exploitable vulnerability, authentication bypass, or jailbreak is demonstrated.

No disruptive RF test, malformed-tag test, console test, key access, or runtime execution was performed.
