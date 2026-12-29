# PHASE5 WC-01 XPath & Serializer Reachability

**Author:** Muse
**Date:** 2026-12-30
**Firmware:** HOS 23.6.0 BrowserDll (main), core_3 cfi_nncfi and core_0 cfi_nocfi
**Verdict:** PARTIAL — both XPath and serializer JS bindings are statically present and reachable-by-construction in 23.6.0 core_3 and core_0; retail runtime exposure and any fault are NOT TESTED. No vulnerability, crash, or jailbreak is claimed.

## 1. Artifacts (from switch.zip, prod.keys not opened)

Container format verified: `[u32 LE decompressed_size][single LZ4 block]`, output size matched exactly, `NRO0` magic at offset 0x10. File offset == NRO VA.

| Artifact | Compressed size | Compressed SHA-256 | Decompressed size | Decompressed SHA-256 |
|---|---:|---|---:|---|
| core_3 webkit_wkc.nro.lz4 | 16,411,829 | 95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a | 34,689,024 | 40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3 |
| core_0 webkit_wkc.nro.lz4 | 9,661,180 | 316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8 | 19,296,256 | 75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80 |
| core_3 peer_wkc.nro.lz4 | 401,810 | 794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080 | 798,720 | c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a |

Note: core_0 23.6.0 webkit_wkc hash equals the previously recorded 23.5.0 core_0 hash; core_3 differs. Builds/cores are not merged.

## 2. Method

1. Extracted only the three BrowserDll entries above from switch.zip; prod.keys was not opened, read, or used.
2. LZ4-block decoded each NRO and verified size + NRO0 magic.
3. Searched exact NUL-terminated strings and scanned for 24-byte method descriptors `[name_ptr][flags][callback]` at 8-byte alignment.
4. Decoded AArch64 BL targets from each callback (direct-call closure, first level) and checked CFI magic `e7ffdefe` at callback-4 in core_3.

## 3. XPath entry points — CONFIRMED statically

Strings in core_3: `XPathEvaluator` at 0x1bb76ed, `createExpression` at 0x1b73108. In core_0: `XPathEvaluator` at 0xed2697, `createExpression` at 0xeba728.

Method descriptors (name, flags, callback):

| Core | Descriptor VA | Method | Flags | Callback VA |
|---|---|---|---:|---|
| core_3 | 0x1f9c748 | createExpression | 0x100 | 0x74fac0 |
| core_3 | 0x1f9c768 | createNSResolver | 0x100 | 0x74fe10 |
| core_3 | 0x1f9c788 | evaluate | 0x100 | 0x74ffe0 |
| core_3 | 0x2023550 | createExpression | 0x100 | 0xb7f61c |
| core_3 | 0x2023570 | createNSResolver | 0x100 | 0xb7f968 |
| core_3 | 0x2023590 | evaluate | 0x100 | 0xb7fb44 |
| core_0 | 0x113f068 | createExpression | 0x10 | 0x34dd10 |
| core_0 | 0x113f088 | createNSResolver | 0x10 | 0x34df90 |
| core_0 | 0x113f0a8 | evaluate | 0x10 | 0x34e0e0 |
| core_0 | 0x119f368 | createExpression | 0x10 | 0x5927f0 |
| core_0 | 0x119f388 | createNSResolver | 0x10 | 0x592ad0 |
| core_0 | 0x119f3a8 | evaluate | 0x10 | 0x592c80 |

Two descriptor tables per core (Document-level and XPathEvaluator-level bindings). Core_3 callbacks carry CFI magic at callback-4 (verified for 0x74fac0, 0xb7f61c).

Direct BL closure (core_3): createExpression 0xb7f61c and evaluate 0xb7fb44 both call the common XPath entry 0x7516f4 (createExpression at 0xb7f6f8, evaluate at 0xb7fc60); the alternate table callbacks 0x74fac0 / 0x74ffe0 also call 0x7516f4. So both JS entry points converge on one native XPath parse/evaluate path — no unresolved virtual dispatch at the binding layer. The previously documented unresolved vtable slot +0xa0 is deeper, inside expression evaluation (see Task 3 report), not at page entry.

Input control: the XPath expression string, context node, namespace resolver, result type and result object are all page-supplied JS arguments. Validation observed statically: argument conversion helpers are called before 0x7516f4 (e.g. 0xb3dd8, 0x10b35c, 0xece5c in both callbacks); exact type-check semantics were not fully reversed — PARTIAL.

## 4. Serializer entry point — CONFIRMED statically

Strings: core_3 `XMLSerializer` 0x1b85ce7, `serializeToString` 0x1b3a195; core_0 `XMLSerializer` 0xec0941, `serializeToString` 0xea693e. `serializeToStream` absent in both (0 hits).

| Core | Descriptor VA | Method | Flags | Callback VA |
|---|---|---|---:|---|
| core_3 | 0x2023228 | serializeToString | 0x100 | 0xb7e3bc |
| core_0 | 0x119f070 | serializeToString | 0x10 | 0x591ca0 |

This corrects the earlier core_0 characterization: a serializeToString descriptor does exist in core_0, with flags 0x10 instead of core_3's 0x100 (the earlier scan looked for 0x100 only).

Direct BL closure: core_3 callback 0xb7e3bc calls 0x19d08a0, 0xb78c8, 0x19918e8, 0x1aa12e0 before returning at 0xb7e514 — a short direct-call path with no BLR/virtual dispatch in the callback itself. Core_0 callback 0x591ca0 similarly calls 0x4819d0, 0xdd0a90, 0xbee9e0, 0xdb2260, 0x2b8a0 and returns at 0x591e5c.

Input control: the DOM node argument is fully page-controlled (any node the page can construct, including deeply nested trees). Prior serializer audit (WC01_SERIALIZER_BINDING_AUDIT.md) established the sink recurses over child nodes with a stack guard; this audit confirms the binding layer in 23.6.0 for both cores.

## 5. Reachability matrix

| Path | Binding present 23.6.0 | Page input control | Native sink reached statically | Retail runtime exposure | Fault observed |
|---|---|---|---|---|---|
| XPath createExpression | YES core_3 + core_0 | Expression string, resolver | YES, via 0x7516f4 | NOT TESTED | NO |
| XPath evaluate | YES core_3 + core_0 | Expression, context node, type | YES, via 0x7516f4 | NOT TESTED | NO |
| XMLSerializer.serializeToString | YES core_3 + core_0 | DOM node tree | YES, direct calls | NOT TESTED | NO |
| serializeToStream | NO (string absent) | — | — | — | — |

## 6. Failure modes / unknowns

- UNKNOWN: whether the retail web applet exposes XPathEvaluator / XMLSerializer on the JS global at runtime (bindings can exist but be gated by applet configuration).
- UNKNOWN: exact argument validation semantics before 0x7516f4; only helper-call presence is confirmed.
- PARTIAL: deeper XPath evaluation still contains the unresolved +0xa0 virtual dispatch documented in Task 3; receiver class ownership remains UNKNOWN (RTTI stripped).
- NOT TESTED: deep-nesting serializer recursion limits, XPath expression complexity limits, allocation-failure behaviour on console. No console test was performed for this task.
- No defect is proven: reachability of a parser/serializer from page JS is expected WebKit behaviour, not a vulnerability by itself.

## 7. Verdict

PARTIAL. XPath and serializer entry points are statically bound and page-input-controlled in HOS 23.6.0 core_3 and core_0, converging on direct native paths (XPath via 0x7516f4; serializer via short direct-call callback). Runtime exposure in the retail applet and any failure mode remain NOT TESTED / UNKNOWN. No crash, DoS, code execution, or jailbreak is claimed.

## OUTPUT FILE (REQUIRED)

PHASE5_WC01_XPATH_SERIALIZER.md

## GLOBAL SELF-REVIEW (REQUIRED)

- DONE: artifact identity + hashes for 23.6.0 core_3/core_0, XPath descriptor map (both tables, both cores), serializer descriptor map (both cores, core_0 correction), direct BL closure to common XPath entry 0x7516f4, reachability matrix.
- PARTIAL: argument validation semantics; deeper +0xa0 dispatch ownership (inherited UNKNOWN from Task 3).
- MISSING: retail runtime exposure test, console failure-mode tests.
- Evidence: every address above was measured in this audit from the decompressed NROs; hashes in §1.
- Verdict matches evidence: PARTIAL, no defect/jailbreak claimed without proof.
- Secrets: prod.keys was not opened; no secrets or personal data included.
