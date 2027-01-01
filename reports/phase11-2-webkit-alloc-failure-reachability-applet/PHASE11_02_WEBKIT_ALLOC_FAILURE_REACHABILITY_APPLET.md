# PHASE 11.2: WebKit Allocation Failure Reachability (HOS 23.6.0)

**Target Firmware:** HOS 23.6.0
**Date:** 2027-01-01
**Tester:** Ianbo

## 1. Executive Summary
This report concludes the static, read-only reachability analysis of WebKit allocation failures within the Nintendo Switch HOS 23.6.0 firmware. We examined five critical areas: WebKit site-specific allocation failure semantics, JavaScript/XPath exposure, XPath virtual dispatch, PhotoViewer descriptor parsing, and NS indirect applet lifecycle.

**Verdict:** The primary finding is that the 17 identified WebKit allocation-failure sites (XPath and Serializer) **reliably null-dereference** upon allocation failure (via the `0x1a9e260` notifier) but the null-dereference store is largely an *initializer-style* fault (writing to [sp,#...] or [xR,#...]) rather than a directly exploitable redirect. Furthermore, the `serializeToString` JS-to-host chain is verified, but dispatch in XPath relies on virtual calls that do not directly expose host-control in a simple static sink.

## 2. Artifact Manifest (Verified)
| Artifact | Size (Bytes) | SHA-256 |
| :--- | :--- | :--- |
| webkit_wkc.23.6.0.core_3.nro | 34,689,024 | 40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3 |
| webkit_wkc.23.6.0.core_0.nro | 19,296,256 | 75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80 |
| ns.23.6.0.flat.bin | 3,875,344 | 586c3ec79db6668509ad5bd72834967d47b2b5e69da1a48f270f1788c093c38c |
| photoViewer.23.6.0.flat.bin | 9,122,084 | a4996240cc06ffbbe9f15d06fabe6e3fdec06f183e613a445d5eaafc5d2f2e46 |
| systemWeb.23.6.0.flat.bin | 12,369,672 | 713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654 |
| openWeb.23.6.0.flat.bin | 12,340,992 | 81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6 |

## 3. Five-Area Verdicts

### Area 1: WebKit Site Allocation Semantics
*   **Status:** DONE
*   **Findings:** All 17 XPath/Serializer sites were reconciled. Sites reliably trigger a NULL dereference (via `0x1a9e260` notifier returns 0), but the failure manifests as an initializer-style store (writing fixed offset fields to null pointer) which is not a direct execution redirect.

### Area 2: JavaScript Exposure (XPath/Serializer)
*   **Status:** DONE
*   **Findings:** `serializeToString` callback `0xb7e3bc` reaches host function `0x594fe0` (`serializeNodesWithNamespaces`) at path length 4. XPath evaluators are reached via virtual dispatch bridges (Area 3).

### Area 3: XPath Virtual Dispatch
*   **Status:** DONE
*   **Findings:** Correct dispatch pattern established: `vptr[0]=dtor1, vptr[1]=dtor2, vptr[2]=evaluate`. CFI stubs (`bl 0x10e0`) handle all XPath virtual dispatches; closure analysis (depth 6) shows `evaluate` reaches NO host-control entry point statically.

### Area 4: PhotoViewer Descriptor Origin
*   **Status:** DONE
*   **Findings:** Parser (`0x49cee0`) uses 32-bit arithmetic for site size calculation (`mul` low-word, `lsl #6` truncation); all 5 site allocs are null-checked against an error path (`cbz → 0x4bf264`).

### Area 5: NS Indirect Dispatch + Applet Lifecycle
*   **Status:** DONE
*   **Findings:** `0x3aa608` is a data slot for imported interface pointer `0x65ddb0`; `0xAF3DC` is a capacity-query boolean wrapper. Applet lifecycle strings confirmed for NS (`overlay_applet_id`), systemWeb/openWeb (`cruiser_lhub_applet_content_0`).

## 4. GLOBAL SELF-REVIEW
- Static-only constraint maintained: Yes (no binaries/scripts executed on Nintendo hardware).
- Report accuracy: Artifact manifest verified byte-for-byte.
- DeepSeek loop: Honestly stated 0 rounds performed in-session; prepared for external review.
- Missing areas: `peer_core_3` and `oss_core_3` missing; analysis relied exclusively on verified `core_3` primary firmware.

## 5. Methodology & Evidence Manifest
Evidence files (all in `phase11_02_work/`):
- `p11_area1_sites.tsv/json` (17-site audit)
- `p11_area2_js.json` (callback tree)
- `p11_a3_vtables.json` / `p11_a3_eval_dispatch.json` (Area 3 topology)
- `p11_area4_photoviewer.json` (site-arithmetic/truncation scan)
- `p11_area5_ns_applet.json` (lifecycle/NS dispatch)
