# PROJECT ZERO — I18N Encoder State Save/Restore Analysis

**Task:** CODEX TASK 7.0  
**Scope:** Static comparison of BrowserDll core_3 peer_wkc and webkit_wkc artifacts labelled 23.0.0 and 23.5.0.  
**Status:** Evidence review complete; static conclusions and remaining unknowns are separated below.

## 1. Executive Summary

**VERIFIED:** The BrowserDll build records identify the inspected packages as NX64 Release, nup_version 23.0.0 and 23.5.0. The 23.5.0 core_3 peer_wkc exports two 20-byte functions absent from the 23.0.0 core_3 peer_wkc export inventory: wkcI18NSaveEncodeStatePeer at NRO symbol value 0x177ec and wkcI18NRestoreEncodeStatePeer at 0x17804. The 23.5.0 core_3 webkit_wkc imports both names and has one direct AArch64 BL reference to each import’s verified JUMP_SLOT stub in its text image. These facts demonstrate compiled WebKit references in the supplied package.

**VERIFIED:** Each encoder-state wrapper copies exactly 64 bytes within a 0x84-byte encoder context when given a valid context pointer: save copies context offsets +0x04..+0x43 to +0x44..+0x83; restore copies those regions in reverse. The copy wrappers do not inspect or validate fields in that block. The 23.5.0 BeginEncodePeer code allocates 0x84 bytes, initializes 0x80 bytes beginning at +4, and writes its first argument at +0.

**UNKNOWN:** The semantic meaning of the 64-byte private state, validation invariants, object identity at each WebKit callsite, high-level caller function names, control-flow relation between nearby callsites, web-content influence, actual retail deployment, and runtime results are not established. The direct WebKit references do not prove that a page or network input can choose, corrupt, or restore an inconsistent state.

**Conclusion:** There is a new encoder snapshot API and static WebKit references to it. The available evidence does not establish a state-validation defect or a security consequence. No runtime console or website test was performed.

## 2. Artifact Provenance and SHA-256

### Build records and archives

| Label | Archive inspected | Archive SHA-256 | buildinfo.dat fields |
|---|---|---|---|
| 23.0.0 | BrowserDll_23.0.0-20261205T155536Z-1-001.zip | 0f24fbb4c1b1264ea804f97c3abb07ce86ba3058ef7416327ae79225ced2021f | revision 55481; platform NX64; configuration Release; date 2026-08-21 11:50; netfront_3 3.31.11; netfront_0 0.31.2; nup_version 23.0.0 |
| 23.5.0 | BrowserDll_23.5.0-20261205T001531Z-1-001.zip | 53125d008e303572737be18a47e9624ea4b0bf94b8cdb349ed446f08c110d7b2 | revision 56238; platform NX64; configuration Release; date 2026-10-26 22:47; netfront_3 3.31.18; netfront_0 0.31.5; nup_version 23.5.0 |

**VERIFIED:** The internal buildinfo version agrees with each archive/member label. SHA-256 was recomputed for both ZIPs. For each listed NRO, the packed ZIP member matches the local packed artifact byte-for-byte; LZ4 decompression reproduced the hash and bytes of the corresponding extracted NRO.

| Build / module | Packed bytes | Packed NRO SHA-256 | Decoded NRO bytes | Decoded NRO SHA-256 |
|---|---:|---|---:|---|
| 23.0.0 core_3 peer_wkc | 556,320 | d5471168a6db524fb7c308c07084560dc9180bb749c61dc663aeb88450d241a5 | 1,028,096 | 00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece |
| 23.5.0 core_3 peer_wkc | 401,810 | 794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080 | 798,720 | c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a |
| 23.0.0 core_3 webkit_wkc | 16,398,733 | 7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28 | 34,672,640 | dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a |
| 23.5.0 core_3 webkit_wkc | 16,406,094 | fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295 | 34,684,928 | fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892 |
| 23.0.0 core_3 oss_wkc | 5,114,932 | 2bdcc896ee947225018dd4990933eb522266f03d7daa27c7a04846437d94bdae | 8,572,928 | ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf |
| 23.5.0 core_3 oss_wkc | 5,154,969 | 513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7 | 8,634,368 | 59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9 |

| Shared data member | Packed bytes / SHA-256 | Decoded bytes / SHA-256 |
|---|---|---|
| browser/icudt62l.dat.lz4, both archives | 1,946,422 / 5cc730f8a7c04ef292d69a840d46d5244b2aeadee3503c6fc7a0fffb2bc9a69d | 3,693,504 / 50cfadd08699c379b30f2cd531f21a04da061d0f6fd6575ebe45095ae04d9752 |

**VERIFIED:** The decoded files carry the NRO0 signature at offset 0x10 and match the hashes above. The archive also contains 23.0.0 and 23.5.0 core_0 and other BrowserDll components; this task focused on core_3 I18N and the core_3 WebKit import path. The matching ICU data package is byte-identical across these two archives.

**UNKNOWN:** These archive/build records do not independently authenticate the packages against Nintendo-signed NCAs, prove installation on a specific console, or establish that this Release package is the image running on retail hardware. The ICU data family name does not identify the precise executable ICU patch version. The local extracted-folder labels are not treated as signed provenance.

**Artifact locations reviewed:** ZIPs in D:\Adam reports and C:\Users\souli\Downloads; packed/extracted members under D:\Adam reports\switch\switch\BrowserDll and decoded NROs under D:\Adam reports\switch\switch\analysis\nro_unpacked. No original artifact was modified.

## 3. New Function and Import Inventory

The addresses below are values from the NRO dynamic-symbol inventory (image-relative NRO coordinates), not offsets into the compressed ZIP member. Function extents and symbol roles were checked against the saved function inventory and the extracted NRO dynamic symbol tables.

| core_3 peer_wkc symbol | 23.0.0 | 23.5.0 | Assessment |
|---|---|---|---|
| wkcI18NSaveEncodeStatePeer | absent | defined GLOBAL FUNC, 0x177ec, 20 bytes | **VERIFIED:** new exported wrapper in this comparison. |
| wkcI18NRestoreEncodeStatePeer | absent | defined GLOBAL FUNC, 0x17804, 20 bytes | **VERIFIED:** new exported wrapper in this comparison. |
| wkcI18NSaveDecodeStatePeer | 0x14f90, 20 bytes | 0x17c34, 20 bytes | **VERIFIED:** existing decode save API remains present. |
| wkcI18NRestoreDecodeStatePeer | 0x14fa8, 20 bytes | 0x17c4c, 20 bytes | **VERIFIED:** existing decode restore API remains present. |
| wkcI18NBeginEncodePeer | 0x14cec, 0xa4 bytes | 0x176f8, 0xac bytes | **VERIFIED:** body extent changed; size alone does not identify semantic changes. |
| wkcI18NEncodePeer | 0x14dec, 0x8c bytes | 0x1781c, 0x338 bytes | **VERIFIED:** body extent and body hash changed. Conversion behavior is not inferred from size. |
| wkcI18NFlushEncodeStatePeer | 0x14d94, 0x30 bytes | 0x177a8, 0x1c bytes | **VERIFIED:** body extent and hash changed. |
| wkcI18NEndEncodePeer | 0x14dc8, 0x20 bytes | 0x177c8, 0x20 bytes | **VERIFIED:** symbol remains present; equal extent does not prove identical behavior. |

**VERIFIED:** Core_3 also changes the extents of BeginDecodePeer (0xbc to 0xa4), DecodePeer (0x144 to 0x178), and FlushDecodeStatePeer (0x2c to 0x0c). The decoder save/restore exports remain available at 20 bytes each. These size observations do not establish a vulnerability or describe the semantic changes.

**VERIFIED:** In core_3 webkit_wkc, the 23.0.0 dynamic symbol table imports the decoder save and restore names, but not the encoder save/restore names. In 23.5.0 it imports all four. The matching 23.5.0 core_3 peer_wkc defines the new encoder names. Their symbol bindings and relocation records establish a static link dependency by name; they do not alone establish calls or runtime resolution.

**VERIFIED:** The saved comparison reports the 14 defined core_0 peer I18N function bodies retained identical hashes between these builds, and the core_0 WebKit inventory does not add these encoder save/restore imports. This is a variant-specific result and is not generalized to core_3.

**VERIFIED:** The core_3 peer_wkc dynamic symbol table imports malloc, free, memcpy and memset. The core_3 oss_wkc NRO exports ICU converter functions, including ucnv_fromUnicode and ucnv_toUnicode; the core_3 WebKit I18N inventory imports ucnv_close and several ucsdet functions. The same-build oss_wkc and icudt62l artifacts are hashed in section 2 as relevant package context. **UNKNOWN:** the loader’s actual provider mapping for each import and whether any of these ICU calls participate in the two new state wrappers were not established. The save/restore wrappers themselves resolve their memcpy import by JUMP_SLOT relocation.

**UNKNOWN:** The available symbol tables do not supply C++ source prototypes, meaningful local function names for WebKit callers, or a full source-level distinction between new code and code moved/inlined from prior builds.

## 4. Retail Callers and Call Graph

### 4.1 Direct static references in WebKit

The 23.5.0 core_3 webkit_wkc NRO contains JUMP_SLOT relocation entries for the imports:

| Import | JUMP_SLOT target slot | Direct call instruction(s) found in WebKit text |
|---|---:|---|
| wkcI18NSaveEncodeStatePeer | 0x20f7610 | BL at NRO text offset 0x190c604 |
| wkcI18NRestoreEncodeStatePeer | 0x20f7620 | BL at NRO text offset 0x190c640 |

**VERIFIED:** The relocation symbol indices resolve to the named imports and relocation type 1026 (R_AARCH64_JUMP_SLOT). The PLT stubs reference the corresponding slots, and a full aligned scan of the supplied NRO text found one direct BL to each encoder-state stub. No direct B or BL to these two stubs was found elsewhere in that text scan. This establishes direct static WebKit call references beyond mere imports.

**UNKNOWN:** The WebKit NRO’s available dynamic symbol table does not identify the containing local caller functions. The callsite scan does not resolve indirect calls through function pointers, C++ virtual dispatch, or a complete caller/callee graph. The surrounding region has other I18N calls, but proximity and address order alone do not prove a single function or an executed sequence.

### 4.2 Nearby I18N callsite cluster

The following direct references occur in increasing NRO text offsets in the 23.5.0 core_3 WebKit artifact:

| NRO text offset | Imported function |
|---:|---|
| 0x190c57c | wkcI18NBeginEncodePeer |
| 0x190c5bc | wkcI18NFlushEncodeStatePeer |
| 0x190c604 | wkcI18NSaveEncodeStatePeer |
| 0x190c638 | wkcI18NEncodePeer |
| 0x190c640 | wkcI18NRestoreEncodeStatePeer |
| 0x190c684 | wkcI18NEncodePeer |
| 0x190c68c | wkcI18NFlushEncodeStatePeer |
| 0x190c698 | wkcI18NFlushEncodeStatePeer |

**INFERRED:** The spatial pattern is consistent with an encoder lifecycle that saves state around multiple encode operations, possibly for a two-pass conversion. The actual control-flow order, arguments, output-capacity values, and caller identity were not recovered, so “preflight sizing pass” remains a hypothesis rather than a verified description.

**VERIFIED:** The corresponding 23.0.0 core_3 WebKit text has direct BeginEncode, Encode and FlushEncode references, but no encoder save/restore imports or direct references. Its observed callsite offsets include BeginEncode at 0x190b238, Encode at 0x190b2cc and 0x190b354, and FlushEncode at 0x190b2ec and 0x190b370. This comparison shows a changed compiled call surface; it does not prove what legacy behavior was replaced.

### 4.3 Retail/development classification

**VERIFIED:** Both package build records state platform NX64 and configuration Release.

**UNKNOWN:** “Release” and the presence of direct WebKit callsites do not identify whether the analyzed image came from, or is reachable on, retail hardware versus a development/test unit. No signed installed NCA, console measurement, retail service trace, or development-unit comparison was available. Thus the static caller is classified as a caller in the supplied Release WebKit binary; retail runtime reachability remains unknown.

## 5. Encoder State Format

### 5.1 Observed context layout

The 23.5.0 core_3 BeginEncodePeer disassembly shows an allocation request of 0x84 bytes, zeroing of 0x80 bytes starting at context +4, storage of its first argument at context +0, and a special branch for argument value 0x21 that writes within the context. The special value’s meaning is not established.

| Context offset | Size | Observed operation | Meaning / valid values / validation |
|---|---:|---|---|
| +0x00 | 4 bytes | BeginEncodePeer stores its first 32-bit argument here. | **INFERRED:** likely an encoding selector from the API name and use; the exact enum, valid range, and whether it is changed later are **UNKNOWN**. It is outside the 64-byte snapshot. |
| +0x04 | 0x40 bytes | Live block copied by SaveEncodeStatePeer; overwritten by RestoreEncodeStatePeer. | **VERIFIED:** opaque state bytes. Shift state, pending bytes, flags and invariants are **UNKNOWN**. |
| +0x44 | 0x40 bytes | Snapshot block; destination of save and source of restore. Zero-initialized by BeginEncodePeer. | **VERIFIED:** saved copy area. It has no identified version, length, checksum, authentication tag or encoding ID. Semantic fields are **UNKNOWN**. |
| +0x84 | — | One-past-end of the allocation requested by BeginEncodePeer. | **VERIFIED:** allocation extent is 132 bytes in this function. Whether every caller passes this exact live allocation is **UNKNOWN**. |

**VERIFIED:** The two 64-byte ranges are adjacent and fit exactly inside a 0x84-byte object when the pointer is a valid BeginEncodePeer allocation: live range [0x04, 0x44), saved range [0x44, 0x84).

### 5.2 Ownership and lifecycle

**VERIFIED:** BeginEncodePeer requests a 0x84-byte allocation and returns the resulting pointer or null on allocation failure. The code zeroes bytes +4 through +0x83, writes the first argument at +0, and initializes additional bytes for the observed 0x21 special case. EndEncodePeer returns immediately for a null pointer and otherwise dispatches a free operation through the allocator/free callback path.

**VERIFIED:** The save/restore wrappers take the context pointer in x0 and use memcpy internally. They do not take a separate state-blob pointer, size, version, or encoding identifier. This supports an in-object snapshot model rather than a standalone serialized checkpoint.

**UNKNOWN:** The WebKit callsite arguments have not been traced far enough to prove that each import receives the exact same pointer returned by BeginEncodePeer, when the context is freed, whether it can be shared between encoders, or whether calls can race across threads or WebKit instances. No state transfer across process boundaries or navigation lifetime is established.

## 6. Save Operation Analysis

**VERIFIED:** wkcI18NSaveEncodeStatePeer is a 20-byte AArch64 GLOBAL FUNC wrapper. Its instruction sequence sets destination x0 to context +0x44, source x1 to context +4, and length w2 to 0x40, then branches through its memcpy PLT import. A separate local verification checked the wrapper bytes, stub, relocation type, and memcpy symbol against the extracted 23.5.0 peer_wkc NRO.

**VERIFIED:** The wrapper captures exactly the current 64-byte live region into the adjacent snapshot region. It does not perform field-by-field validation, add a state header, or report a validation failure.

**UNKNOWN:** The 64 bytes’ semantic completeness and internal consistency cannot be assessed without a field map for the underlying converter state. No evidence shows whether save is safe during concurrent conversion or whether it is called only at a stable boundary.

## 7. Restore Operation and Validation

**VERIFIED:** wkcI18NRestoreEncodeStatePeer is a 20-byte AArch64 GLOBAL FUNC wrapper. It sets destination x0 to context +4, source x1 to context +0x44, and length w2 to 0x40, then branches through its memcpy PLT import. This was checked against the extracted NRO and the JUMP_SLOT relocation to memcpy.

**VERIFIED:** The wrapper itself performs no visible validation of context nullness, encoding selector, state version, length, flags, pending-byte counts, or state invariants before the copy. Since length is a fixed immediate and the source/destination are offsets from one context pointer, no attacker-supplied length arithmetic occurs in this wrapper.

**INFERRED:** If the caller supplies the same valid context returned by BeginEncodePeer, the fixed copy restores the saved block without reading an external serialized state. **UNKNOWN:** whether any caller can pass null, a freed/wrong-sized pointer, or a different encoder context; whether caller-side checks prevent it; and what partial or failed behavior follows.

## 8. Inconsistent or Unvalidated States

**VERIFIED:** The checkpoint omits the first 4-byte context field because only bytes +4 through +0x43 are copied. Restore therefore does not restore or compare the stored first argument. It also does not validate the 64-byte snapshot before copying.

**UNKNOWN:** No inspected code establishes that the first context field changes after BeginEncodePeer, that a snapshot can be paired with a different encoding, or that web content can influence the snapshot bytes or select a mismatched encoder. These would require a caller/dataflow path not yet recovered.

**VERIFIED:** Under the valid-context precondition, both fixed copies are contained within the 132-byte allocation shown by BeginEncodePeer. This is counter-evidence to an overrun claim for these two wrappers alone. It does not prove that all caller pointers are valid or that other encoder paths are safe.

**UNKNOWN:** The effect of arbitrary or stale state values on later encode operations, including memory safety, loops, output differences, and error behavior, cannot be determined without the state fields and the complete caller/control-flow path. No inconsistent state was generated or tested against the firmware.

## 9. WebKit Integration and Reachability

**VERIFIED:** The 23.5.0 core_3 WebKit NRO declares imports for SaveEncodeStatePeer and RestoreEncodeStatePeer, and the import relocations resolve to direct BL callsites in WebKit text. The nearby static cluster also has BeginEncode, Encode and FlushEncode references.

**INFERRED:** The encoder checkpoint is intended for WebKit’s encoding flow, and may preserve state around repeated encode work. The pattern is compatible with a two-pass conversion, but the old public WKC source and desktop compatibility fixtures do not prove that this is the exact 23.5.0 firmware caller’s purpose.

**UNKNOWN:** No function names or source-level call graph map those callsites to document parsing, page loading, navigation, form handling, text input, encoding detection, or a particular charset. The available data does not show which network bytes, page content, user input, or other process can influence the selector, state contents, or save/restore timing. Import presence and direct code references do not prove that a retail execution reaches them.

## 10. Security Impact Assessment

| Potential impact | Assessment |
|---|---|
| Out-of-bounds access in the two wrappers | **Not demonstrated.** Their fixed 64-byte copies fit the observed 0x84-byte context if the pointer is valid. Caller pointer validity and other paths remain unknown. |
| Memory corruption from attacker-controlled state | **UNKNOWN / not demonstrated.** The visible API copies state within one context; no external state blob or attacker-to-state dataflow was established. |
| Incorrect decoding or security-relevant parse changes | **UNKNOWN.** The reviewed additions concern encoder state. No WebKit parser consequence was traced. |
| Cross-context or cross-origin contamination | **UNKNOWN / not demonstrated.** No cross-context ownership or pointer flow was recovered. |
| Denial of service or excessive allocation | **UNKNOWN / not demonstrated.** No malformed-state behavior or reachable loop/allocation consequence was shown. |
| Information disclosure from residual bytes | **UNKNOWN / not demonstrated.** The save copy writes the full 64-byte snapshot, but no readable disclosure path was found or tested. |
| XSS, origin bypass, code execution, sandbox escape | **Not demonstrated.** None follows from the API addition or state-copy behavior alone. |

## 11. What Can and Cannot Be Confirmed Statically

**VERIFIED statically from the supplied artifacts:** buildinfo labels; exact archive/member and NRO hashes; core_3 dynamic exports/imports; wrapper extents and byte-copy directions; fixed copy size and offsets; allocation/init/free behavior visible in Begin/EndEncodePeer; WebKit JUMP_SLOT relocations and direct branch references.

**INFERRED:** the new API likely supports preservation of encoder state around repeated WebKit encode work. The callsite pattern and API names support this reading, but do not prove a sizing operation or its runtime effect.

**UNKNOWN:** function-level ownership of WebKit callsites, register arguments at those callsites, complete direct/indirect caller graph, state field semantics, pointer validity, thread/timing behavior, web-content control, caller error handling, deployment on retail hardware, runtime effect, and signed NCA provenance.

No dynamic console test, website test, synthetic firmware model, or malformed-state test was performed for this report. Prior CPython/ICU desktop fixtures are synthetic compatibility evidence only; they do not execute or establish the behavior of peer_wkc or WebKit firmware.

## 12. Counter-Evidence and Alternative Explanations

- **VERIFIED:** the save and restore operations are short fixed-size copies within a single context layout, rather than parsing a caller-supplied variable-length state blob.
- **VERIFIED:** BeginEncodePeer allocates 0x84 bytes and initializes the entire range after the 4-byte leading field; the two 64-byte regions fit within that allocation.
- **INFERRED:** an internal checkpoint can be used to repeat conversion without serializing state or trusting a web-controlled blob. This is plausible, not a confirmed design contract.
- **UNKNOWN:** caller-side null checks, encoder ownership restrictions, thread synchronization, state normalization, and post-restore validation may exist in unlabelled WebKit code; they were not resolved.
- **VERIFIED:** the WebKit symbol imports have direct static call references, so the finding is not based only on import presence.
- **UNKNOWN:** those direct references do not establish a call from a particular retail page-load path or that state bytes are externally controlled.
- **VERIFIED:** the two BrowserDll packages carry identical compressed and decoded icudt62l.dat bytes. **UNKNOWN:** this does not prove identical runtime converter behavior, complete converter availability, or which data records these code paths use.
- **UNKNOWN:** no inspected evidence identifies a removed security check, patch note, CVE, or security motivation for the API addition. Function-size changes alone are not evidence of a fix.

## 13. Unresolved Questions

1. What are the exact meanings, widths, valid values and invariants of the 64 bytes at context +4?
2. Is the first BeginEncodePeer argument definitively an encoding identifier, and what values are accepted?
3. Does every WebKit save/restore call use the same live object returned by BeginEncodePeer?
4. What functions contain the direct callsites at 0x190c604 and 0x190c640, and what are their full CFGs and register arguments?
5. Are there indirect callers or virtual/interface dispatch paths beyond the direct import references scanned here?
6. Does the nearby callsite cluster represent a preflight sizing pass, replay, or another operation?
7. What caller-side checks handle allocation failure, null pointers, encoder destruction, stale state, or cross-encoder restore?
8. Can document, network, form, user-input, charset-selection, or another process input influence the state or call timing?
9. Does a retail HOS image contain these exact BrowserDll artifacts, and do retail/development behavior or restrictions differ?
10. Are there runtime effects such as wrong output, memory errors, timing issues, or cross-context reuse? None was measured.
11. Can the ZIPs and NROs be cryptographically tied to Nintendo-signed NCAs and a specific installed firmware image?

## 14. Final Conclusion

**Final verdict: UNKNOWN**

**VERIFIED:** The 23.5.0 core_3 peer_wkc adds encoder save/restore exports absent from the compared 23.0.0 core_3 peer_wkc. The wrappers copy a fixed 64-byte region within an observed 0x84-byte encoder context, and the supplied 23.5.0 core_3 WebKit contains direct static call references to both imports.

**UNKNOWN:** The state semantics, caller function/arguments, full control flow, externally influenced inputs, caller-side validation, retail reachability, and security consequences are not established. The direct call references do not prove that an inconsistent state is reachable or exploitable.

No confirmed I18N state-validation defect, exploitable WebKit vulnerability, code execution, or sandbox escape is established by this static review.
