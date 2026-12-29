# WC-01 Serializer Binding and Allocation Path — Audit

**Task:** AI TASK 6.0 — resolve the serializer page-binding-to-allocation edge left open by the WC-01 investigation.
**Date:** 2026-12-28
**Component:** Nintendo Switch BrowserDll / NetFront WebKit (`webkit_wkc`), `core_3` and `core_0`.
**Evidence labels:** CONFIRMED / OBSERVED / INFERRED / NOT TESTED / UNKNOWN / REFUTED, per `Collected/07_ProjectZero_Git_Repository/AGENTS.md`.

---

## 0. Required verdict

**PARTIAL.**

Broken down by scope (each scope is kept to its own artifact hash; nothing is transferred across hashes or across cores):

- **Serializer binding→sink edge (the edge "left open"):** **RESOLVED — STATIC, CONFIRMED** in `core_3` for 23.0.0, 23.5.0, and 23.6.0. The public JS method `XMLSerializer.serializeToString()` is bound (method descriptor, flags `0x100`) to a native callback whose **direct-call** closure reaches `MarkupAccumulator::serializeNodesWithNamespaces`, which self-recurses over child nodes. There is **no unresolved virtual dispatch** on this native path (contrast the XPath path's unresolved vtable slot `+0xa0`).
- **Page reachability to the sink:** **PARTIAL.** The binding is statically present and the sink's input (a DOM node) is page-controlled, so a page that can call `new XMLSerializer().serializeToString(node)` reaches the sink by construction. What is **NOT** established: that the retail web applet exposes `XMLSerializer` on its JS global at runtime, and that the allocation/recursion actually faults. Runtime is **NOT TESTED**.
- **`core_0`:** **UNKNOWN.** No `serializeToString` method descriptor (name-pointer + flags `0x100` + callback) was found by the scan in `core_0` 23.0.0 or 23.5.0; only the bare string literal is present. Absence of other exposure paths is not proven.
- **Notifier + allocation-failure mechanism (follow-up, §7A):** **CONFIRMED by own disassembly** — the `peer_wkc` no-memory notifier (`0xc2bc`) returns to the failed-allocation caller when the force-terminate flag (`0x11e864`) is clear and the callback slot (`0xf15b0`) is null. The serializer sink's own heap allocation is **`capacity*16 + 0x10`** with `capacity = max(count, 8)`, **independently reproduced in all three core_3 hashes** (§7A.4(b)). The **14 WC-01 XPath functions with 16 allocation-failure null-use sites** cited by the local TSV are **all byte-level verified** in core_3 23.5.0 (§7A.5); every one of those 16 sites, plus the two sinks above, reaches **the same cross-module no-memory import**, which the dynamic-relocation tables identify by name as **`wkcMemoryNotifyNoMemoryPeer`** resolving to **`peer_wkc` NRO `0xc2bc`** — confirmed per core_3 hash (§7A.6). An image-wide pattern sweep yields **3181 signature-matching sites in each of the three core_3 hashes** (byte-identical size histograms) and **zero in core_0**; this count is a pattern upper bound, not a defect count, but it shows the class persists across 23.0.0/23.5.0/23.6.0 (per-hash; per-function identities for 23.0.0/23.6.0 remain UNKNOWN) and is absent from core_0. Separately, the serializer recursion is **stack-guarded** (16 KB headroom check each level), so it is bounded, not unbounded. Retail flag/slot state and any actual fault remain NOT TESTED.
- **Exploitability / security impact:** **UNKNOWN / NOT TESTED.** No crash, DoS, code execution, privilege escalation, sandbox escape, or Mariko 23.0.1 finding is claimed.

**Relationship to the primary named input.** `WC01_PAGE_REACHABILITY_AUDIT.md` (dated 2026-12-28) states the serializer `serializeToString()`→sink edge "remains incomplete / no resolving edge recovered." For `core_3` this audit **REFUTES** that characterization with reproducible binary evidence (the edge is complete and direct). For `core_0` this audit **CONFIRMS** it (no descriptor found).

**Public-source corroboration.** Per the user's direction, the GitHub repo `KriskoAdam/project-zero-website` is used as a supporting resource (§1.5): it corroborates the `webkit_wkc` and `peer_wkc` `core_3` archive hashes this audit measured, contains no competing serializer disassembly, and its uniformly-UNKNOWN WC-01 verdicts reinforce keeping this verdict at PARTIAL.

---

## 1. Inputs, provenance, and missing artifacts

### 1.1 Named-input accounting (Project Zero rule: do not substitute a similarly named file)

| Named input | Status | Note |
|---|---|---|
| `WC01_PAGE_REACHABILITY_AUDIT.md` | **ABSENT on local disk; PRESENT as public-source** | No file of that exact name exists in the local working tree (verified by exhaustive `find`). It exists in the public GitHub repo `KriskoAdam/project-zero-website` at `reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md`. The user explicitly directed that the repo be pulled in **as a public source**. It is used here as documentary/public-source evidence only — it cannot authenticate binaries and does not substitute for a local analyzed artifact. |
| WebKit serializer / JS-binding reports | **PRESENT (local)** | `B3_Research_Package_2026-12-08/` (binding descriptors), `B4_Research_Package_2026-12-08/` (serializer recursion path), `C2_*` (XMLSerializer reachability CSV), `analysis/C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md`, `analysis/TASK2_*`. |
| Matching `core_0` / `core_3` artifacts | **PARTIAL (local)** | See §1.3. `core_3` `webkit_wkc` is available both as compressed `.nro.lz4` and as a code-only analysis ELF. `core_0` `webkit_wkc` is available as compressed `.nro.lz4` and as a rodata-only dump — **no `core_0` code ELF** was present; this audit decoded the `core_0` NRO directly to analyze it. |

### 1.2 Address conventions (stated explicitly; never mixed)

- **NRO VA** — address inside the decompressed `.nro`. In the decompressed NRO, **file offset == NRO VA** (the 0x80 NRO header is included). All descriptor / callback / sink addresses in this report are **NRO VA** unless marked otherwise.
- **ELF VMA** — address inside the paired code-only analysis ELF. Relationship (quoted from prior inputs, independently reproduced here): **ELF VMA = NRO VA − 0x80**. The analysis ELF is `ET_REL` with one flat `.text` at file offset `0x40`, so in that ELF **file offset = 0x40 + ELF VMA**.
- No NSO offsets are used in this report.

### 1.3 Artifacts analyzed, with SHA-256 (this audit's own measurements)

**Source archives actually present in the tree (compressed `.nro.lz4`):**

| Artifact | Size (bytes) | SHA-256 (compressed) |
|---|---|---|
| `BrowserDll_23.0.0/.../core_3/.../cfi_nncfi/webkit_wkc.nro.lz4` | 16398733 | `7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28` |
| `BrowserDll_23.5.0/.../core_3/.../cfi_nncfi/webkit_wkc.nro.lz4` | 16406094 | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` |
| `BrowserDll_23.6.0/.../core_3/.../cfi_nncfi/webkit_wkc.nro.lz4` | 16411829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| `BrowserDll_23.0.0/.../core_0/.../cfi_nocfi/webkit_wkc.nro.lz4` | 9656093 | `881e91897b9b12d41b53860c538982fcae4b9019c0b3719a348a0d8e3bfe80f2` |
| `BrowserDll_23.5.0/.../core_0/.../cfi_nocfi/webkit_wkc.nro.lz4` | 9661180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` |

**Decompressed NROs (produced by this audit's own LZ4 block decoder; file offset == NRO VA):**

| Image | Variant | Size (bytes) | SHA-256 (decompressed NRO) |
|---|---|---|---|
| `core_3` 23.0.0 | cfi_nncfi | 34672640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `core_3` 23.5.0 | cfi_nncfi | 34684928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `core_3` 23.6.0 | cfi_nncfi | 34689024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `core_0` 23.0.0 | cfi_nocfi | 19288064 | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` |
| `core_0` 23.5.0 | cfi_nocfi | 19296256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |

**Code-only analysis ELF used for independent cross-check:** `analysis/webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf`, 27934872 bytes, SHA-256 `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af`.

**Provenance caveats (CONFIRMED limitations):**
- **Archive identity vs. authenticity.** The decompressed `core_3` 23.5.0 NRO SHA-256 `fb7d856a…b13892` and the `core_3` 23.0.0 NRO SHA-256 `dc479958…92db9a` **match** the values recorded by the public-source `WC01_PAGE_REACHABILITY_AUDIT.md` (labeled there OBSERVED/CONFIRMED) and the local D2/RESEARCH_SUMMARY records. This establishes **archive identity and internal consistency only**. It does **not** establish Nintendo signature authenticity, nor that these exact bytes are installed on any retail console.
- The 23.6.0 `core_3` NRO hash `40cd225a…40f3` is a **new measurement** with no prior cross-reference in the reviewed records; it is archive identity only.
- `core_3` uses the `cfi_nncfi` build path; `core_0` uses `cfi_nocfi`. These are different builds (core_0 ≈ 19.3 MB vs core_3 ≈ 34.7 MB). They are treated as independent targets and are never merged.

### 1.4 Method and tooling (reproducible)

- LZ4 container: `[u32 LE decompressed_size][single LZ4 block]`. Decoded with an in-repo-independent Python LZ4-block decoder (`scratchpad/lz4dec.py`); output size matched the declared size exactly for all five images and each produced a valid `NRO0` magic at offset `0x10`.
- Disassembly: a self-contained AArch64 micro-decoder (`scratchpad/verify_serializer.py`, `verify_nro.py`, `analyze_all.py`) decoding `BL`, `B`, `BLR`, `ADRP`, `SUB`(imm), `RET`. No external disassembler (`llvm-objdump`/`objdump`) or `capstone`/`lz4` module was available in this environment; all decoding is first-party and byte-level.
- `BL` target = `addr + sign_extend(imm26)<<2`. Descriptor records read as little-endian 64-bit words at `file offset == NRO VA`.
- No firmware was executed. No console was contacted. No decryption, key use, or network acquisition was performed (the `.nro.lz4` archives were already present in the tree).

### 1.5 Public-source corroboration — GitHub repo `KriskoAdam/project-zero-website` (per user request)

The user directed that this repo be used as a supporting resource. It is **public-source / documentary**: it corroborates report-level claims and archive identity but cannot authenticate binaries, and it does not establish retail reachability. All of the following is labeled accordingly.

- **No independent serializer report exists in the repo.** A scan of all 80 report directories under `reports/` found none relating to the serializer, `XMLSerializer`, `serializeToString`, `MarkupAccumulator`, markup, or XML. The repo's only serializer coverage is inside `reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md`. **Consequence:** the first-party binary analysis in §2–§3 of this audit is the primary serializer-binding evidence; the repo does not supply a competing or confirming serializer disassembly.
- **`peer_wkc` archive identity corroborated (CONFIRMED, own analysis + public-source agreement).** This audit's own LZ4 decode of the local `peer_wkc.nro.lz4` reproduces, byte-for-byte by SHA-256, the values cited in the repo's `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` and in the reachability audit:
  - `core_3` 23.0.0 `peer_wkc.nro` = `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` (1,028,096 bytes, `NRO0` magic).
  - `core_3` 23.5.0 `peer_wkc.nro` = `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` (798,720 bytes, `NRO0` magic).
  This independently + public-source-corroborates archive identity for the notifier-hosting module (the notifier `wkcMemoryNotifyNoMemoryPeer` lives at `peer_wkc` NRO `0xc2bc`). It remains archive identity only, **not** signature authenticity.
- **Callback-setter family context (OBSERVED, public-source).** `PEER_WKC_PROVIDER_LIFECYCLE.md` documents the WKC callback-setter table family (e.g. `wkcFileCallbackSetPeer` NRO `0xad10`; the getter "returns address of the global callback-table storage"; plus `wkcAudioCallbackSetPeer 0x8e24`, `wkcPasteboardCallbackSetPeer 0xe18c`, `wkcThreadCallbackSetPeer 0x125e8`) under the convention "NRO VA = ELF VA + 0x80", matching this audit's §1.2. This is consistent with the no-memory callback being one setter in that family (as recorded by the local C3 report at NRO `0xc244`). The repo report's own verdict on this module is **UNKNOWN**; it cites no `0xc2bc` address and no callback-slot/force-termination addresses.
- **Evidence-discipline corroboration.** The repo's WC-01-adjacent reports uniformly carry **UNKNOWN** verdicts (reachability, shutdown, console-probe, peer-wkc lifecycle/teardown, callback-sweep), and `BROWSERDLL_CALLBACK_SWEEP.md` carries a 2026-12-27 correction retracting an earlier callback finding ("Cert callback +0x80 is FALSE_ALARM; crash/skipped-check conclusions withdrawn"). This reinforces holding this audit's verdict at **PARTIAL** — static binding edge resolved, page reachability/exploitability held at NOT TESTED / UNKNOWN — rather than escalating from a static structural match.

---

## 2. Serializer registration and binding descriptor (Tasks 1–2)

The `XMLSerializer.serializeToString` JS method is registered as a WebKit/JSC **HostFunction-style method descriptor**. Record layout confirmed by reading the bytes of `core_3` 23.5.0 at **NRO VA `0x2022228`**:

```
+0x00  0x0000000001b39195   name pointer  -> NRO 0x1b39195 = "serializeToString"
+0x08  0x0000000000000100   flags = 0x100  (method descriptor marker)
+0x10  0x0000000000b7d290   callback pointer -> native callback
+0x18  0x0000000000000001   length / argument count = 1
```

- **CONFIRMED (own analysis):** the name pointer resolves to the literal string `"serializeToString"` at NRO `0x1b39195`; flags are `0x100`; the callback pointer is NRO `0xb7d290`.
- This matches, independently, `B4_SERIALIZETOSTRING_VARIANT_MATRIX.csv` / `B4_XMLSERIALIZER_RECURSION_PATH.csv` (descriptor `0x2022228`, callback `0xb7d290`) and `B4_BINDING_SURFACE_CROSSWALK.csv` (`serializeToString, 0x2022228, flags 0x100, callback 0xb7d290`).
- The `XMLSerializer` interface constructor itself is also present (`B3_BINDING_DESCRIPTORS.csv`: 23.5.0 `interface_constructor XMLSerializer` table_va `0x1fa83d8`, callback `0x7c9578`). **OBSERVED, local report.**

**Per-image descriptor results (own analysis; each scoped to its own hash):**

| Image (hash) | `serializeToString` literal | method descriptor (flags 0x100) | callback |
|---|---|---|---|
| core_3 23.0.0 (`dc479958…`) | present @ `0x1b362ee` | **yes @ `0x201e228`** | `0xb7bbd0` |
| core_3 23.5.0 (`fb7d856a…`) | present @ `0x1b39195` | **yes @ `0x2022228`** | `0xb7d290` |
| core_3 23.6.0 (`40cd225a…`) | present @ `0x1b3a195` | **yes @ `0x2023228`** | `0xb7e3bc` |
| core_0 23.0.0 (`402ab635…`) | present @ `0xea57ab` | **none found** | — |
| core_0 23.5.0 (`75e12c89…`) | present @ `0xea693e` | **none found** | — |

---

## 3. Wrapper / virtual-call / evaluator relationships and the caller chain (Tasks 2–3)

### 3.1 core_3 23.5.0 — full chain, independently disassembled

All edges below are **direct `BL`** instructions (no indirect/virtual dispatch), decoded by this audit from both the code-only ELF and the decompressed NRO (consistent after the `−0x80` conversion):

```
JS: new XMLSerializer().serializeToString(node)
        │  (descriptor 0x2022228, flags 0x100)
        ▼
native callback            NRO 0xb7d290
        │  BL (at NRO 0xb7d36c)
        ▼
serializer wrapper         NRO 0x19cf3d0
        │  BL (at NRO 0x19cf434)
        ▼
wrapper helper             NRO 0x593e6c
        │  BL (at NRO 0x593ea4)
        ▼
MarkupAccumulator::serializeNodesWithNamespaces   NRO 0x593f0c   (sink)
        │  sub sp, sp, #0x90          (at NRO 0x593f28)  -> 0x90 stack frame per level
        │  BL -> NRO 0x593f0c         (at NRO 0x594394)  -> direct self-recursion over child nodes
        │  BL -> NRO 0x1a9cd90        (at NRO 0x594140)  -> no-memory helper (alloc-failure family)
        ▼
    (recursion depth and allocation size are driven by the DOM subtree = page-controlled input)
```

- The sink entry, the `sub sp,sp,#0x90` frame, and the self-recursive `BL` at NRO `0x594394` are **CONFIRMED (own analysis)** and match `B4_XMLSERIALIZER_RECURSION_PATH.csv` (`recursive_serializer_va 0x593f0c`, `direct_self_call_site 0x594394`, stack frame `#0x90`) and the C3 report (sink ELF `0x593e8c` = NRO `0x593f0c`).
- The sink also directly calls the **no-memory helper NRO `0x1a9cd90`** (CONFIRMED, own ELF scan), the same helper named in `C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md`. This links the serializer path to the same conditional allocation-failure family as the XPath path; whether the allocation can be made to fail by a page is **UNKNOWN / NOT TESTED** (unchanged from prior work).

### 3.2 core_3 23.0.0 and 23.6.0 — same structure, per-hash

| Image | descriptor | callback | self-recursive sink (frame) | status |
|---|---|---|---|---|
| core_3 23.0.0 | `0x201e228` | `0xb7bbd0` | `0x593bc4` (0x90) | **RESOLVED — CONFIRMED (own)**; sink offset matches `B4` 23.0.0 row |
| core_3 23.6.0 | `0x2023228` | `0xb7e3bc` | `0x594fe0` (0x90) | **RESOLVED — INFERRED/own**; structural match, no prior report to corroborate the 23.6.0 sink name |

- For 23.0.0 and 23.6.0 the full descriptor→callback→…→self-recursive-sink closure was recovered by a reproducible direct-`BL` BFS from the callback (`scratchpad/analyze_all.py`). 23.0.0's sink `0x593bc4` matches the independently reported `B4` value; 23.6.0's sink `0x594fe0` is a new structural match (0x90 frame + self-recursion reachable from the `serializeToString` callback) and is labeled **INFERRED** pending symbol-level confirmation.
- **Significance for the 23.6.0 UNKNOWN:** `wc01-2360-verdict.md` rated the 23.6.0 question UNKNOWN because "no 23.6.0 bytes were inspected." This audit inspected the 23.6.0 `core_3` `webkit_wkc` bytes (archive identity `40cd225a…40f3`) and finds the **serializer binding→recursive-sink edge still present** with the same pattern. This resolves *that one sub-question* (the serializer binding/recursion structure persists in 23.6.0). It does **NOT** resolve the separate heap-allocation null-recheck / peer-notifier behavior in 23.6.0, which was not analyzed here (see §6).

### 3.3 core_0 — negative result (independent)

- **OBSERVED (own analysis), both 23.0.0 and 23.5.0:** the `serializeToString` and `XMLSerializer` **string literals are present**, but **no method descriptor** (name-pointer + flags `0x100` + callback) was found by the scan, and the symbol strings `MarkupAccumulator` / `serializeNodesWithNamespaces` are **absent** (present in core_3 23.5.0/23.6.0).
- This **CONFIRMS** the core_0 caveat in `B4` and in the public-source reachability audit: the scoped descriptor scan does not recover a `serializeToString` binding in core_0.
- **Scope limit (UNKNOWN):** a negative scan is not proof of absence of every exposure path. core_0 is a different, smaller build; an alternate binding, an indirect registration, or a differently-shaped record could exist and would not be caught by this name-pointer+flag scan. core_0 and core_3 evidence are **not merged**.

---

## 4. Can page-controlled values reach the serializer, and under what preconditions? (Task 4)

**core_3 (all three versions): the static path is complete and page-shaped.** Preconditions for a page to drive the sink:

1. **API exposure (NOT TESTED).** `XMLSerializer` must be exposed on the web applet's JavaScript global at runtime. The interface constructor and the `serializeToString` method descriptor are statically present and compiled in; no gating was observed. Whether the retail applet actually exposes the constructor on its global object is a runtime fact and was not tested.
2. **Invocation (CONFIRMED page-controllable if (1) holds).** `new XMLSerializer().serializeToString(node)` routes through descriptor `0x2022228` → callback → wrapper → helper → `serializeNodesWithNamespaces`. All native edges are direct calls; there is no unresolved dispatch to block the path (unlike the XPath `+0xa0` vtable edge, which remains UNKNOWN).
3. **Page-controlled quantity (CONFIRMED).** Two page-controlled quantities feed the sink, both functions of the DOM subtree handed to `serializeToString`: (i) a **heap allocation** of `capacity*16 + 0x10` bytes (`capacity = max(count, 8)`, NRO `0x5941ac`, §7A.4(b)) carrying the conditional null-use defect on allocation failure; and (ii) **recursion depth**, which is **stack-guarded** — the sink does a 16 KB stack-headroom check each level (§7A.4(a)) and diverts to a handler rather than overflowing uncontrolled. So the heap null-use is the page-controlled resource of concern; the stack recursion is bounded.

**What remains unestablished (NOT TESTED / UNKNOWN):**
- retail runtime exposure of `XMLSerializer` on the applet global;
- whether deep/wide serialization can defeat the 16 KB stack guard (§7A.4), or whether a heap allocation on an affected path can be made to fail;
- the peer no-memory notifier's **retail** return behaviour at an affected allocation (force-terminate flag `0x11e864` state, callback slot `0xf15b0` value) — the notifier *logic* is now confirmed (§7A.1) but the runtime values are not;
- any security consequence beyond a possible browser-thread fault.

**core_0:** no resolved binding edge → page reachability **UNKNOWN**.

---

## 5. core_0 vs core_3 comparison (Task 5) — independent, never transferred

Each row below was measured on its own image and is tied to that image's SHA-256. No finding is carried from one hash to another.

| Property | core_3 (nncfi) 23.0.0 / 23.5.0 / 23.6.0 | core_0 (nocfi) 23.0.0 / 23.5.0 |
|---|---|---|
| decompressed size | ~34.67 / 34.68 / 34.69 MB | ~19.29 / 19.30 MB |
| `serializeToString` literal | present | present |
| `XMLSerializer` literal | present | present |
| `serializeToString` method descriptor (flags 0x100) | **present** (`0x201e228` / `0x2022228` / `0x2023228`) | **not found** |
| binding → self-recursive serializer sink | **RESOLVED** (`0x593bc4` / `0x593f0c` / `0x594fe0`, frame 0x90) | **not found** |
| in-sink heap alloc + conditional null-use (§7A.4(b)) | **CONFIRMED** at NRO `0x593e28` / `0x5941a8` / `0x59527c` (own, per hash) | out of scope (no binding) |
| `serializeNodesWithNamespaces` symbol string | absent (23.0.0) / present (23.5.0, 23.6.0) | absent |

**Reading:** the serializer JS-binding→recursive-sink edge is a **core_3** feature across all three firmware versions examined; it is **not recovered in core_0**. The edge-resolution does not depend on symbol strings (23.0.0 core_3 resolves it structurally despite lacking the symbol string).

---

## 6. Negative-search scope and missing prerequisites (Task 6)

- **Heap side (now verified — see §7A).** The `XPath::evaluatePredicate` `0x38` allocation + conditional null-use (§7A.3), the notifier mechanism (§7A.1–7A.2), **and** the serializer sink's own `capacity*16 + 0x10` heap allocation with the same conditional null-use (§7A.4(b)) are all now **CONFIRMED by own disassembly** — the serializer heap null-use **independently in all three core_3 hashes** (23.0.0/23.5.0/23.6.0, per-hash sites in §7A.4(b)'s table). This independently confirms C3/D2's "count×16+0x10" for the serializer. The first-party decoder was extended for `ubfiz`/`csel`/`stp` forms, with a CBZ/CBNZ mask fix (`0x7F→0x7E`), to surface it; every claimed word was then verified by hand against the raw byte stream. The serializer sink additionally carries a 16 KB stack-headroom guard (§7A.4(a)).
- **Runtime still not tested.** Even with the notifier and all 16 TSV-cited heap null-uses verified statically (plus the serializer's own), the **retail** callback-slot value, force-terminate-flag state at an affected allocation, whether an allocation can be made to fail, and any actual fault remain **NOT TESTED / UNKNOWN**. The cross-module target of the no-memory import stub (GOT offset `+0x750` per-image) is a load-time relocation, not statically pinned.
- **23.0.0 / 23.6.0 per-function identities:** the TSV marks 23.0.0 UNRESOLVED per function, and this audit did not map the 14 named functions to 23.0.0/23.6.0 offsets. The image-wide sweep (§7A.5) shows the signature class exists in those hashes in identical count, but **individual function identities in 23.0.0/23.6.0 remain UNKNOWN** and no per-function finding is transferred across hashes.
- **core_0 code ELF missing:** no decoded `core_0` `webkit_wkc` code ELF was present locally (only a rodata dump); this audit decoded the `core_0` NRO itself. The core_0 negative descriptor result is from a name-pointer+flag scan, not an exhaustive binding enumeration.
- **23.6.0 scope:** `core_3` `webkit_wkc` 23.6.0 was examined for the serializer binding/recursion structure (§3.2) **and** for the serializer's `capacity*16 + 0x10` heap null-use (§7A.4(b), NRO `0x59527c`). The 23.6.0 `peer_wkc` was not re-disassembled (notifier semantics taken from 23.5.0 at §7A.1); 23.6.0 systemWeb/openWeb applet routing, and signature authenticity, were not examined. The broader "is WC-01 dead in 23.6.0" question in `wc01-2360-verdict.md` stays **UNKNOWN** on everything except the two sub-questions resolved here: the serializer binding/recursion structure (§3.2) and the serializer's own heap-null-use pattern (§7A.4(b)), both of which **persist** in 23.6.0 under the measured hash.
- **XPath edge:** the XPath `+0xa0` vtable dispatch edge is out of scope for this serializer task and remains **UNKNOWN** per the reachability audit.
- **Signature/console:** no Nintendo signature verification and no physical-console attribution were performed for any artifact.

---

## 7. Benign validation test (Task 7) — defined, NOT executed

Static/instrumented only. No console OOM, no malformed input to a retail device, no decryption, no network acquisition.

- **Test A — reachability probe (no induced failure).** In a controlled, instrumented environment running the exact analyzed `core_3` image (by SHA-256), set read-only breakpoints at the `serializeToString` callback (e.g. `0xb7d290` for 23.5.0) and the sink entry (`0x593f0c`). Execute a benign `new XMLSerializer().serializeToString(smallNode)`. Observe only whether control reaches those addresses. This confirms runtime exposure + the native path without stressing memory.
- **Test B — gated on A.** Only if A confirms reachability: in the same controlled harness, drive a bounded-depth DOM into `serializeToString` and passively read the stack pointer / recursion depth and (separately) instrument the in-sink allocation and the no-memory notifier's force-terminate flag and callback slot. Goal: observe whether the `0x90`/level growth or an allocation-failure branch is actually taken, without forcing OOM on retail hardware.
- **Stop rule:** stop and report UNKNOWN if the exact build cannot be identified by hash, if any step would require decryption/keys/firmware acquisition, or if resolving the question would require inducing allocation failure on a retail console.

---

## 7A. Notifier and heap-allocation verification — own disassembly (follow-up)

This section reports a follow-up pass that **independently disassembled** the `peer_wkc` no-memory notifier and the `webkit_wkc` allocation-failure path, rather than citing prior reports. Scope: `peer_wkc` 23.5.0 `core_3` (SHA-256 `c4426f6f…168e8a`, own LZ4 decode, verified against the public-source repo per §1.5) and `webkit_wkc` 23.5.0 `core_3` (SHA-256 `fb7d856a…b13892`). Decoder: first-party AArch64 (`scratchpad/disasm.py`). Addresses are **NRO VA** (file offset == NRO VA). `.word` lines in the raw output are the `cfi_nncfi` CFI preamble/landing-pad sequences and indirect-branch thunks.

### 7A.1 No-memory notifier `wkcMemoryNotifyNoMemoryPeer` (peer_wkc NRO `0xc2bc`) — CONFIRMED (own)

```
0xc2e8  adrp x8, 0x11e000
0xc2ec  ldr  w8, [x8,#0x864]      ; force-terminate flag @ NRO 0x11e864 (32-bit)
0xc2f0  cbz  w8, 0xc320           ; flag==0 -> continue ; flag!=0 -> fall through
0xc31c  b    0x198a0              ; flag SET  -> tail-branch to thread-termination path
0xc320  ...                       ; flag CLEAR path
0xc338  ldr  x1, [x8,#0x5b0]      ; no-memory callback slot @ NRO 0xf15b0 (64-bit ptr)
0xc33c  cbz  x1, 0xc374           ; slot==null -> 0xc374 ; non-null -> continue
0xc370  b    0x11dc               ; non-null -> CFI dispatch thunk (callback(x0=size))
0xc39c  ret                       ; slot==null & flag clear -> RETURN to failed-alloc caller
```

- **CONFIRMED (own):** the notifier returns to its caller when the **force-terminate flag (NRO `0x11e864`) is clear AND the callback slot (NRO `0xf15b0`) is null**; if the flag is set it tail-branches to the termination path (`0x198a0`); if the slot is non-null it dispatches the callback via the CFI thunk (`b 0x11dc`) and, if that callback returns, the caller resumes. This matches the logic described in the reachability audit §5 and the C3 report, now verified instruction-by-instruction.
- **Note on the slot address:** my own disassembly places the callback slot at **NRO VA `0xf15b0`** (notifier load at `0xc338` and setter store at `0xc248` agree). The C3 report labeled it "ELF `0xf15b0`"; under the stated `ELF = NRO − 0x80` convention these differ by `0x80`, so the C3 label appears to be an NRO-VA value mislabeled as ELF. The directly-observed value is NRO `0xf15b0`.

### 7A.2 Callback setter and force-terminate flag writers — CONFIRMED (own)

- **Callback setter (NRO `0xc244`):** `adrp x8,0xf1000; str x0,[x8,#0x5b0]; ret` — stores its argument to the same slot NRO `0xf15b0` the notifier reads.
- **Force-terminate setter (NRO `0x134d0`):** `ldr w9,[0x11e864]; orr w9,w9,w0; str w9,[0x11e864]; ret` — **OR-in** (sticky), confirming "ORs a value into the flag."
- **`wkcThreadInitializePeer` (NRO `0x12754`):** `str wzr,[x8,#0x864]` — **zeroes** NRO `0x11e864`, clearing the flag.
- **Slot/flag storage:** both live in BSS pages (`0xf1000` / `0x11e000`), not file-initialized, so they **start zero** at load. Final **retail** values (whether a no-memory callback is ever registered, and the flag state on an affected thread at allocation time) remain **NOT TESTED / UNKNOWN**; registration is cross-module and not provable statically (consistent with "no direct setter caller found").

### 7A.3 Heap allocation-failure null-use — `XPath::evaluatePredicate` (webkit_wkc NRO `0x19dbe9c`) — CONFIRMED (own)

```
0x19dbf58  movz w0, #0x38          ; allocation size = 0x38
0x19dbf60  bl   0x1a9fe30          ; allocate
0x19dbf64  mov  x19, x0            ; save result (may be null)
0x19dbf68  cbnz x0, 0x19dbf74      ; success -> skip no-memory call
0x19dbf70  bl   0x1a9cd90          ; FAILURE path: no-memory helper (import stub)
0x19dbf78  mov  x0, x19            ; reload saved pointer (STILL NULL on failure)
0x19dbf7c  bl   0x19da7c8          ; initializer -- NO second null check
   0x19da7d4  str xzr, [x0,#0x10]  ; initializer stores THROUGH x0 -> null-ptr write if x0==0
```

- **CONFIRMED (own):** on allocation failure the code calls the no-memory helper, then passes the **unchecked null** pointer to the initializer, which stores through it (`str xzr,[x0,#0x10]`). If the notifier returns along the failure path (per §7A.1, flag clear + slot null), this is a null-pointer store → likely process fault. Runtime fault and Horizon handling remain **NOT TESTED**.
- **`0x1a9cd90` is an import/PLT thunk** (`adrp x16,0x20f6000; ldr x17,[0x20f6750]; b 0x11dc`): it tail-dispatches, via the CFI thunk, to a function pointer in the load-time-resolved GOT-like table. **INFERRED:** this is the cross-module stub reaching the peer notifier `wkcMemoryNotifyNoMemoryPeer`; the exact target at `[0x20f6750]` is a runtime relocation and is **not** statically pinned in the file.

### 7A.4 Serializer sink: stack guard + confirmed heap allocation null-use (own)

**(a) Stack guard.** The serializer sink `MarkupAccumulator::serializeNodesWithNamespaces` (NRO `0x593f0c`) **begins with a stack-limit check**, before any heap allocation:

```
0x593f28  sub  sp, sp, #0x90       ; per-level frame (confirmed)
0x593f5c  movz w0, #0x4000         ; 0x4000 = 16 KB headroom
0x593f68  bl   0x1a9cb10           ; stack-bounds check (import stub)
0x593f6c  tbz  x0, #0, 0x593f94    ; enough headroom -> continue
0x593f74..0x593f90  adrp/add -> source strings near MarkupAccumulator (0x1b381be) /
                    serializeNodesWithNamespaces area (0x1b56f4f); bl 0x1a9cb20 (handler)
0x594394  bl   0x593f0c            ; direct self-recursion (confirmed)
```

- **CONFIRMED (own):** each recursion level performs a **16 KB stack-headroom check** (`0x1a9cb10`) before proceeding, and the low-headroom path invokes a handler (`0x1a9cb20`) that references the function's own source strings. **INFERRED:** this is WebKit's standard stack-bounds guard, i.e. the recursion is **bounded by a deliberate check** that takes a controlled handler path (a graceful exception or controlled crash) rather than running the stack off the end uncontrolled. This **tempers** B4's "stack exhaustion" framing: the per-level `0x90` frame is real, but it is gated by a headroom guard each level.

**(b) Heap allocation null-use — CONFIRMED (own), all three core_3 hashes.** Deeper in the same function, the sink allocates a vector buffer and reuses the result without a second null check. Decoded byte-for-byte from the NRO by the first-party decoder. Example word-stream (core_3 23.5.0, SHA-256 `fb7d856a…b13892`, at NRO `0x5941a8`):

```
NRO 0x5941a0  52800109  movz  w9,  #0x8               ; capacity floor = 8
NRO 0x5941a4  1a89811b  csel  w27, w8, w9, hi         ; w27 = (w8 > 8) ? w8 : 8   -> capacity
NRO 0x5941a8  d37c7f7a  ubfiz x26, x27, #4, #32       ; x26 = (w27 & 0xFFFFFFFF) << 4  = capacity * 16
NRO 0x5941ac  91004340  add   x0,  x26, #0x10         ; SIZE = capacity*16 + 0x10
NRO 0x5941b0  94542f2c  bl    0x1a9fe60               ; allocate
NRO 0x5941b4  aa0003f7  mov   x23, x0                 ; save ptr (may be null)
NRO 0x5941b8  b5000060  cbnz  x0,  0x5941c4           ; success -> skip no-memory
NRO 0x5941bc  91004340  add   x0,  x26, #0x10         ; (reload SIZE for the failure call)
NRO 0x5941c0  945422f4  bl    0x1a9cd90               ; FAILURE: no-memory import stub
NRO 0x5941c4  51000768  sub   w8,  w27, #1            ; <- cbnz target (success path); prepares index
NRO 0x5941c8  290066ff  stp   wzr, w25, [x23]         ; store THROUGH x23 (NULL on failure) -- no recheck
NRO 0x5941d0  29016ee8  stp   w8,  w27, [x23, #0x8]   ; second store through x23
```

- **CONFIRMED (own):** the serializer allocation size is **`capacity*16 + 0x10`**, where `capacity = max(computed, 8)` (`csel …, #8, hi`). This independently **confirms C3/D2's "count × 16 + 0x10"**, adding the detail that it is a `WTF::Vector`-style capacity with a floor of 8 (smallest such allocation is `8*16+0x10 = 0x90` bytes); the two `stp` stores write the vector header into the first `0x10` bytes, with 16-byte elements following.
- **CONFIRMED (own):** on allocation failure the code calls a cross-module no-memory **PLT-style import stub** (`adrp x16, …; ldr x17, [+0x750]; add x16, +0x750; b 0x11dc`) — so each build reaches the same cross-module function via its own GOT entry at **GOT offset `+0x750`**. Then **stores through the unchecked null pointer** (`stp wzr,w25,[x23]`). INFERRED: this GOT entry resolves to the peer `wkcMemoryNotifyNoMemoryPeer`, matching the notifier semantics in §7A.1; the exact runtime target is a load-time relocation and is not pinned in the file.

**Per-hash independent reproduction (same pattern verified in each image, scoped to its own SHA-256; nothing transferred):**

| Image (hash) | ubfiz site | alloc BL | no-mem stub BL | GOT slot (via stub) | capacity floor | result |
|---|---|---|---|---|---|---|
| core_3 23.0.0 (`dc479958…`) | NRO `0x593e28` | `0x1a9db50` | `0x1a9aab0` | `[0x20f3750]` | 8 | CONFIRMED |
| core_3 23.5.0 (`fb7d856a…`) | NRO `0x5941a8` | `0x1a9fe60` | `0x1a9cd90` | `[0x20f6750]` | 8 | CONFIRMED |
| core_3 23.6.0 (`40cd225a…`) | NRO `0x59527c` | `0x1aa1330` | `0x1a9e260` | `[0x20f7750]` | 8 | CONFIRMED |

The stub call-target addresses differ per hash (different code offsets) but all three stubs decode to the **same shape** and target **GOT offset `+0x750`**, i.e. the same cross-module import resolved into each build's own GOT. In 23.5.0, the serializer's stub (`0x1a9cd90`) is literally the same stub the XPath path uses (§7A.3). Match tool: `scratchpad/find_heap.py`.

### 7A.5 The 14 reported sites (XPath `Fun*::evaluate` + `LocationPath::evaluate`) — per-site byte-level verification

The local TSV `analysis/TASK2_4_FINAL_WC01_FUNCTION_VALIDATION.tsv` enumerates 14 WC-01-affected functions in `core_3` **23.5.0 only** (the 23.0.0 column is "UNRESOLVED"), with 16 total allocation-failure sites (three functions — `FunLocalName`, `FunName`, `FunString` — have 2 sites each). This audit independently verifies each of those 16 sites from the raw NRO bytes using the signature at the TSV-cited addresses:

```
[ null_branch     ]  cbnz x?, FWD           ; first null check after alloc
[ null_branch + 4 ]  movz w0, #<size>       ; reload size for the nomem call
[ notifier_call   ]  bl   <PLT thunk>       ; cross-module no-memory notifier
[ post_notif_use  ]  str / stp / ldr / bl   ; use through the saved (null-on-failure) register
```

All 16 sites match (tool: `scratchpad/scan_14.py`). Every PLT thunk decodes as `adrp x16, pg ; ldr x17, [x16, #0x750] ; add x16, x16, #0x750 ; b 0x11dc`, and every one of them reaches **GOT offset `+0x750`** — the same cross-module import the notifier/serializer paths use. **CONFIRMED (own), core_3 23.5.0, hash `fb7d856a…b13892`:**

| # | Function | null_branch | notifier_call BL | post_notif_use | Size | post_use kind |
|---|---|---|---|---|---|---|
| 1 | `XPath::evaluatePredicate` | `0x19dbf68` | `0x19dbf70` → `0x1a9cd90` | `0x19dbf7c` | `0x38` | `bl` (callee stores through x0) |
| 2 | `FunConcat::evaluate` | `0x19d141c` | `0x19d1424` → `0x1a9cd90` | `0x19d142c` | `0x28` | `str x`, `[x21]` |
| 3 | `FunId::evaluate` | `0x19d041c` | `0x19d0424` → `0x1a9cd90` | `0x19d042c` | `0x28` | `str x`, `[x20]` |
| 4a | `FunLocalName::evaluate` (site A) | `0x19d06a0` | `0x19d06a8` → `0x1a9cd90` | `0x19d06b0` | `0x28` | `str x`, `[x21]` |
| 4b | `FunLocalName::evaluate` (site B) | `0x19d073c` | `0x19d0744` → `0x1a9cd90` | `0x19d074c` | `0x28` | `str x`, `[x21]` |
| 5a | `FunName::evaluate` (site A) | `0x19d0a2c` | `0x19d0a34` → `0x1a9cd90` | `0x19d0a3c` | `0x28` | `str w`, `[x20]` |
| 5b | `FunName::evaluate` (site B) | `0x19d0ae4` | `0x19d0aec` → `0x1a9cd90` | `0x19d0af4` | `0x28` | `str w`, `[x20]` |
| 6 | `FunNormalizeSpace::evaluate` | `0x19d24dc` | `0x19d24e4` → `0x1a9cd90` | `0x19d24ec` | `0x28` | `str x`, `[x21]` |
| 7a | `FunString::evaluate` (site A) | `0x19d0f9c` | `0x19d0fa4` → `0x1a9cd90` | `0x19d0fac` | `0x28` | `str w`, `[x20]` |
| 7b | `FunString::evaluate` (site B) | `0x19d1024` | `0x19d102c` → `0x1a9cd90` | `0x19d1034` | `0x28` | `str w`, `[x20]` |
| 8 | `FunSubstring::evaluate` | `0x19d2124` | `0x19d212c` → `0x1a9cd90` | `0x19d2134` | `0x28` | `str x`, `[x21]` |
| 9 | `FunSubstringAfter::evaluate` | `0x19d1d80` | `0x19d1d88` → `0x1a9cd90` | `0x19d1d90` | `0x28` | `str x`, `[x21]` |
| 10 | `FunSubstringBefore::evaluate` | `0x19d1b70` | `0x19d1b78` → `0x1a9cd90` | `0x19d1b80` | `0x28` | `str x`, `[x21]` |
| 11 | `FunSum::evaluate` | `0x19d3154` | `0x19d315c` → `0x1a9cd90` | `0x19d3160` | `0x28` | `str w`, `[x20]` |
| 12 | `FunTranslate::evaluate` | `0x19d28b4` | `0x19d28bc` → `0x1a9cd90` | `0x19d28c4` | `0x28` | `str x`, `[x21]` |
| 13 | `LocationPath::evaluate` | `0x19d9e64` | `0x19d9e6c` → `0x1a9cd90` | `0x19d9e74` | `0x28` | `str x`, `[x20]` |
| 14 | `MarkupAccumulator::serializeNodesWithNamespaces` | *see §7A.4(b)* | `0x5941c0` → `0x1a9cd90` | `0x5941c8` | `capacity·16+0x10` | `stp wzr, w25, [x23]` |

**Scope limit — 23.0.0 column of the TSV:** marked `UNRESOLVED` per function. This audit does **not** map the 14 functions to 23.0.0/23.6.0 offsets (that would require symbolic analysis beyond the scope of this task), so **PZ rule applies: no finding transferred across hashes**. 23.0.0 and 23.6.0 per-function identities remain **UNKNOWN**.

**Image-wide signature sweep (same pattern, structural comparison — per-hash, nothing transferred):** to gauge the shape of the defect class across versions I ran a plain pattern sweep of the same 3-insn signature (`cbnz / movz w0,#size / bl PLT(+0x750)` with `cbnz` skipping exactly past the two following instructions). Tool: `scratchpad/sweep.py`. Results, **each row scoped to its own SHA-256**:

| Image | Signature hits | Size histogram (sizes present) | PLT nomem stub | GOT offset |
|---|---|---|---|---|
| core_3 23.0.0 (`dc479958…`) | **3181** | `0x18`:1595, `0x28`:663, `0x38`:456, `0x40`:186, `0x48`:119, `0x60`:138, `0x90`:24 | `0x1a9aab0` | `+0x750` |
| core_3 23.5.0 (`fb7d856a…`) | **3181** | `0x18`:1595, `0x28`:663, `0x38`:456, `0x40`:186, `0x48`:119, `0x60`:138, `0x90`:24 | `0x1a9cd90` | `+0x750` |
| core_3 23.6.0 (`40cd225a…`) | **3181** | `0x18`:1595, `0x28`:663, `0x38`:456, `0x40`:186, `0x48`:119, `0x60`:138, `0x90`:24 | `0x1a9e260` | `+0x750` |
| core_0 23.0.0 (`402ab635…`) | **0** | — | — | — |
| core_0 23.5.0 (`75e12c89…`) | **0** | — | — | — |

- **CONFIRMED (own):** across all three `core_3` hashes the signature count is **identical (3181)** and the size histogram is **byte-identical**. Each image uses its own PLT stub but all three stubs target GOT offset `+0x750`. This is strong per-hash evidence that the WebKit code carrying this allocation-failure idiom is **functionally unchanged** across 23.0.0/23.5.0/23.6.0 for the sites the signature catches.
- **INFERRED:** the 14 named WC-01 functions, being part of this large class of signature-matching sites, very likely persist across versions with the same shape. **This is INFERENCE, not CONFIRMED:** mapping each named function to specific 23.0.0/23.6.0 offsets is outside this audit's scope, and the TSV explicitly leaves 23.0.0 per-function UNRESOLVED.
- **CONFIRMED (own):** `core_0` 23.0.0 and 23.5.0 contain **zero** sites matching the signature. The WC-01 defect class is a `core_3`-only feature of the images reviewed. Consistent with §3.3 (no serializer binding in core_0) and §5.
- **Honest caveat about the 3181 count:** this is the count of *signature matches*, not the count of *defects*. A function matching the signature may still perform a null recheck elsewhere, or the callee that uses the pointer may itself be null-safe. The TSV's 14 functions are the ones a prior audit confirmed as actual null-use defects; my 23.5.0 byte-level pass (above) reproduces those 16 sites exactly. The 3181 figure is an upper bound on the class, not a defect count, and should not be read as "3181 null-use bugs."

### 7A.6 Cross-module GOT target — dynamic-relocation lookup

Everything above left one static-inference gap: that the shared PLT-thunk target (GOT offset `+0x750`) resolves to the peer-side `wkcMemoryNotifyNoMemoryPeer` function at `peer_wkc` NRO `0xc2bc`. This section closes that gap by reading the **dynamic relocation and symbol tables directly** from the NRO files (no runtime), decoded by first-party parsers (`scratchpad/got_resolve.py`, `scratchpad/export_check.py`).

Method: locate the NRO's `MOD0` structure (header field at `0x04` → MOD0 file offset), read the dynamic section pointed to by `MOD0.dynamic`, extract `DT_STRTAB`/`DT_SYMTAB`/`DT_RELA`/`DT_JMPREL`, then (a) walk `DT_JMPREL` for a relocation whose `r_offset == 0x<GOT>+0x750` and (b) cross-check the referenced dynamic symbol in `peer_wkc`'s own symbol table.

**(a) webkit_wkc import side — CONFIRMED (own), per core_3 hash:**

| Image (hash) | GOT VA | r_type | dynsym idx | Resolved name | Addend |
|---|---|---|---|---|---|
| core_3 23.0.0 (`dc479958…`) | `0x20f3750` | **1026** (`R_AARCH64_JUMP_SLOT`) | 224 | **`wkcMemoryNotifyNoMemoryPeer`** | 0 |
| core_3 23.5.0 (`fb7d856a…`) | `0x20f6750` | 1026 | 224 | `wkcMemoryNotifyNoMemoryPeer` | 0 |
| core_3 23.6.0 (`40cd225a…`) | `0x20f7750` | 1026 | 224 | `wkcMemoryNotifyNoMemoryPeer` | 0 |

- All three images share the same dynsym index (224) and the same symbol name, with addend 0; only the GOT page differs (each image's own data base).
- Sanity check on the import symbol entry itself (23.5.0, sym idx 224): `st_value=0`, `st_shndx=0` (SHN_UNDEF — correct for an import), `binding=STB_GLOBAL`, `type=STT_NOTYPE`. Read directly from the raw symbol-table bytes.

**(b) peer_wkc export side — CONFIRMED (own), per peer_wkc hash:**

| Image (SHA-256) | Symbol | `st_value` | `st_size` | `st_info` | `st_shndx` |
|---|---|---|---|---|---|
| peer_wkc 23.0.0 core_3 (`00d7a18a…`) | `wkcMemoryNotifyNoMemoryPeer` | **`0xc2bc`** | `0xe4` (228 bytes) | `0x12` (STB_GLOBAL + STT_FUNC) | `0x2` (defined) |
| peer_wkc 23.5.0 core_3 (`c4426f6f…`) | `wkcMemoryNotifyNoMemoryPeer` | **`0xc2bc`** | `0xe4` (228 bytes) | `0x12` | `0x2` |

- The exported address `0xc2bc` matches the notifier entry I disassembled in §7A.1 exactly.
- The exported size `0xe4` = 228 bytes matches the span from entry `0xc2bc` through the final `ret` at `0xc39c` (span = 0xc39c − 0xc2bc + 4 = **0xe4**). The disassembly in §7A.1 covers the whole exported function.
- The `peer_wkc` 23.0.0 archive hash (`00d7a18a…`) matches both the local report and the public-source repo (§1.5).

**Conclusion (CONFIRMED).** The cross-module import at GOT offset `+0x750` in every core_3 `webkit_wkc` build reviewed resolves to the exported `peer_wkc` function **`wkcMemoryNotifyNoMemoryPeer`** at NRO `0xc2bc` — the exact function whose semantics §7A.1 verified (flag `0x11e864` + callback slot `0xf15b0`). Every one of the 16 TSV-cited WC-01 sites (§7A.5) and the serializer sink (§7A.4(b)) therefore routes, by name and by dynamic relocation, to **the same peer no-memory notifier**. No inference remains between the webkit null-use sites and the peer-side return-on-null-slot logic.

**23.6.0 peer_wkc caveat (OBSERVED).** The 23.6.0 webkit import names the same symbol with the same dynsym layout as the earlier versions. The 23.6.0 `peer_wkc` NRO was not disassembled for its notifier internals in this audit (so its flag/slot addresses and body are **not** independently confirmed for 23.6.0); its presence and the stable import-name-resolution convention make the 23.6.0 notifier's export **INFERRED** at the same name (not independently verified here).

---

### 7A.7 Bearing on the verdict

These confirmations make the **conditional defect** concrete and independently verified end-to-end: the XPath sink's `0x38` null-use (§7A.3), the serializer sink's own `capacity*16+0x10` heap allocation null-use (§7A.4(b), reproduced across all three core_3 hashes), the notifier mechanism (§7A.1–§7A.2), all **16 TSV-cited sites across the 14 WC-01 functions in core_3 23.5.0** (§7A.5), and the **dynamic-relocation link naming the shared import as `wkcMemoryNotifyNoMemoryPeer` → `peer_wkc` NRO `0xc2bc`** (§7A.6, per core_3 hash). The pattern count is **byte-identical (3181) across all three `core_3` hashes** and **zero in both `core_0` images**, so structurally the class persists across 23.0.0/23.5.0/23.6.0 (per-hash; per-function identities unmapped for 23.0.0 and 23.6.0) and is absent from `core_0`.

These results do **not** change the §0 verdict: the trigger still depends on an unresolved runtime conjunction — a page reaching an affected allocation, that allocation actually failing, and the notifier returning (flag clear + slot null) — none of which is established here. The serializer carries the same heap null-use defect family as XPath; its stack recursion, separately, is **guarded**, which weakens (not strengthens) an uncontrolled-exhaustion theory.

---

## 8. Plain-language summary

The Switch browser's `XMLSerializer.serializeToString()` function is wired, in the full-feature `core_3` browser build, straight through to the WebKit routine that walks a page's DOM tree and calls itself for each child (`serializeNodesWithNamespaces`), using a fixed 0x90-byte stack slot each level. We confirmed this wiring ourselves by decompressing the browser module and reading the machine code — for firmware 23.0.0, 23.5.0, and the current 23.6.0. The chain is all direct calls, so there is no "missing link" of the kind an earlier reachability write-up described; for `core_3` we show that link is actually present and complete. The smaller `core_0` build does not appear to expose this binding at all. What we did **not** show: that a real console's browser lets a web page call this, or that doing so actually crashes anything. Those are runtime questions we did not test, and nothing here is a jailbreak, an exploit, or even a demonstrated crash.

---

## 9. Self-review checklist (GLOBAL SELF-REVIEW — Ian_04's idea)

**(1) Every requirement / scope limit / input / output re-read and marked:**

| Prompt item | Status | Evidence |
|---|---|---|
| Output file `WC01_SERIALIZER_BINDING_AUDIT.md` | **DONE** | this file, in the project root |
| Task 1 — locate registration, descriptors, callsites | **DONE** | §2 descriptor bytes @ `0x2022228`; §3 callsites (NRO `0xb7d36c`, `0x19cf434`, `0x593ea4`, `0x594394`) |
| Task 2 — reconstruct wrapper/virtual-call/evaluator relationships | **DONE** | §3.1 chain; all **direct** calls, no virtual dispatch on this path |
| Task 3 — allocation site + caller chain, exact address conventions | **DONE** | §1.2 conventions; §3.1 sink + self-recursion; §7A own disassembly of notifier `0xc2bc`, flag `0x11e864`, slot `0xf15b0`, setter `0xc244`, XPath `0x38` alloc + null-use (§7A.3), serializer **`capacity*16+0x10` alloc + null-use independently in all three core_3 hashes** (§7A.4(b), NROs `0x593e28`/`0x5941a8`/`0x59527c`), **all 16 TSV-cited allocation-failure sites across the 14 WC-01 XPath functions verified byte-level in core_3 23.5.0** (§7A.5 table), image-wide signature sweep (3181 matches identical across core_3 hashes; 0 in core_0, §7A.5) — per-hash alloc and no-memory import stubs all targeting GOT offset `+0x750`, and **dynamic-relocation lookup confirms that GOT target is `wkcMemoryNotifyNoMemoryPeer` → peer_wkc NRO `0xc2bc`** per core_3 hash with matching peer-side export (§7A.6), sink stack-guard (§7A.4(a)) |
| Task 4 — page reachability + preconditions | **DONE** | §4; verdict PARTIAL (static path resolved, runtime exposure NOT TESTED) |
| Task 5 — compare core_0 vs core_3 independently, never transfer across hashes | **DONE** | §5 table, each row tied to its own SHA-256 |
| Task 6 — record negative-search scope + missing artifacts | **DONE** | §6 |
| Task 7 — define benign test only if needed; no destructive tests | **DONE** | §7 (defined, not executed) |
| Required verdict (PAGE_REACHABLE/STATIC_ONLY/PARTIAL/UNKNOWN) | **DONE** | §0 = PARTIAL with per-scope breakdown |
| PZ rule: absent input → UNKNOWN, no substitution | **DONE** | §1.1 (`WC01_PAGE_REACHABILITY_AUDIT.md` absent locally; used only as public-source per explicit user instruction) |
| PZ rule: record filename/size/SHA-256; separate archive identity vs authenticity | **DONE** | §1.3 |
| PZ rule: one address convention per address | **DONE** | §1.2; all primary addresses are NRO VA |
| PZ rule: label CONFIRMED/INFERRED/NOT TESTED/UNKNOWN + counter-evidence | **DONE** | throughout; §0, §3, §6 |
| PZ rule: no vuln/crash/jailbreak claim without reproducible chain | **DONE** | §0, §8 — no such claim made |
| PZ rule: no destructive/console testing | **DONE** | nothing executed on firmware or console |

**(2) Addresses / hashes / counts / instructions verified against the actual files:** Yes — this audit decompressed all five `webkit_wkc` NROs (and both `core_3` `peer_wkc` NROs) with its own decoder and decoded the instructions and descriptor bytes itself. The `core_3` 23.0.0/23.5.0 `webkit_wkc` decompressed hashes match prior records; descriptor and call-edge addresses match `B4` where `B4` reports them. The `core_3` `peer_wkc` decompressed hashes (`00d7a18a…`, `c4426f6f…`) match both the local reports and the public-source repo (§1.5). The 23.6.0 and `core_0` hashes are this audit's own first-party measurements. The follow-up §7A notifier/heap facts (flag `0x11e864`, slot `0xf15b0`, setter `0xc244`, flag writers `0x134d0`/`0x12754`, XPath `0x38` alloc + `str xzr,[x0,#0x10]` null-use, the `0x1a9cd90` import stub, and the sink's 16 KB stack guard) were each read instruction-by-instruction from the decoded NROs by the first-party decoder. Where a claim rests on a report rather than on my own disassembly (heap allocation size, peer notifier internals), it is labeled as such in §6 and not presented as my own verification.

**(3) Verdict matches evidence:** Yes. The edge is called RESOLVED only for `core_3`, where the full direct-call chain and descriptor were read byte-level; `core_0` is UNKNOWN (negative scan); page reachability and exploitability are held at PARTIAL / NOT TESTED / UNKNOWN. The one place the evidence contradicts an input (the public-source reachability audit's "no resolving edge" for the serializer) is marked REFUTED for core_3 with reproducible evidence, and CONFIRMED for core_0.

**(4) Anything unfixable is listed openly, not hidden:** Runtime exposure, actual fault/exploitability, peer-notifier retail state, heap-allocation-size re-derivation, core_0 exhaustive binding enumeration, 23.6.0 heap/notifier side, and signature authenticity are all openly recorded as NOT TESTED / UNKNOWN / out of scope (§4, §6).

**(5) This Self-review section added before finishing:** Done.
