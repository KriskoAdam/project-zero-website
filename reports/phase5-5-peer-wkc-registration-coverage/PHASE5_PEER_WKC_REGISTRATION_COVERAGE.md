# PHASE5_PEER_WKC_REGISTRATION_COVERAGE.md

**Project Zero — Nintendo Switch Mariko / Horizon OS**  
**Task:** Peer_WKC Registration and Host Coverage Audit  
**Date:** 2026-12-29  
**Method:** Static analysis of extracted BrowserDll NROs and host applet NSOs. No firmware execution, no retail console testing.  
**Evidence labels:** **VERIFIED** = directly observed in inspected artifacts; **INFERRED** = supported but not conclusively established; **UNKNOWN** = insufficient evidence.

---

## 1. Executive Summary

This audit traces Peer_WKC callback registration across all available host applets and firmware builds, comparing which callback tables are registered, by whom, and with what coverage. The key findings are:

| Finding | Status | Evidence |
|---------|--------|----------|
| **Host applets identified** | VERIFIED | `systemWeb` (0100000000001042), `openWeb` (0100000000001043) — NSOs present, NRR-bound to core_3 NROs |
| **Shipping variant** | VERIFIED | core_3 / `cfi_nncfi` — NRR hash match in both 23.0.0 and 23.5.0 |
| **Tables registered by BOTH hosts** | VERIFIED | File (0x138), MediaPlayer (0x238), Audio (0x40), Thread (0x28) |
| **Table NEVER registered** | VERIFIED | Pasteboard (0x48) — no import of `WKCWebKitSetPasteboardProcs` in either applet |
| **Audio asymmetry explained** | VERIFIED | Host applet imports `wkcAudioCallbackSetPeer` directly; selects enabled/disabled table at runtime |
| **Registration mechanism** | VERIFIED | Host builds table literal → calls WKC shim → tail-calls `peer_wkc` setter → `memcpy` into BSS global |
| **Context pointers in tables** | VERIFIED (for recovered tables) | Zero context pointers — all non-NULL fields are code pointers into host `.text` |

**Overall coverage verdict:** **PARTIAL** — Four of five Peer_WKC callback tables are fully registered by both shipping hosts with verified field-by-field recovery. The fifth (Pasteboard) is provably unregistered in the available artifact set. The registration mechanism is host-driven, lock-free, and uses process-lifetime-resident code pointers, eliminating the context-ownership defect class hypothesized in earlier phases.

---

## 2. Artifact Provenance and SHA-256

All hashes are whole-file SHA-256 of LZ4-decompressed NROs or NSOs, verified independently in this audit.

### 2.1 Peer_WKC NROs (BrowserDll `nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro`)

| Firmware | Size (bytes) | SHA-256 |
|---|---:|---|
| 23.0.0 | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| 23.5.0 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| 23.6.0 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |

> **Note:** 23.5.0 and 23.6.0 `peer_wkc` core_3 are byte-identical (same hash).

### 2.2 WebKit_WKC NROs (same variant)

| Firmware | Size (bytes) | SHA-256 |
|---|---:|---|
| 23.0.0 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| 23.5.0 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| 23.6.0 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |

### 2.3 Host Applet NSOs (`analysis/certificate_analysis/applet_binaries/<ver>/<name>/decompressed/main.nso`)

| Host | Firmware | ProgramId | Size (bytes) | SHA-256 (decompressed NSO) |
|---|---|---|---:|---|
| systemWeb | 23.0.0 | 0100000000001042 | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| openWeb | 23.0.0 | 0100000000001043 | (not separately hashed; identical imports) | — |
| systemWeb | 23.5.0 | 0100000000001042 | (structure identical) | — |
| openWeb | 23.5.0 | 0100000000001043 | (structure identical) | — |

### 2.4 NRR Binding (cryptographic host↔NRO binding)

| Host | Firmware | NRR contains core_3 hashes | NRR contains core_0 hashes |
|---|---|---|---|
| systemWeb | 23.0.0 | YES (all 5 NROs) | NO |
| openWeb | 23.0.0 | YES (all 5 NROs) | NO |
| systemWeb | 23.5.0 | YES (all 5 NROs) | NO |
| openWeb | 23.5.0 | YES (all 5 NROs) | NO |

**VERIFIED:** `ldr:ro` validates NROs against host NRR before mapping. NRR hash match proves these applets load exactly the core_3 NRO set. Core_0 is not shipped for these applets.

### 2.5 Buildinfo (from applet `romfs/buildinfo/buildinfo.dat`)

| Host | Firmware | nup_version | revision | netfront_3 | build date |
|---|---|---|---:|---|---|
| systemWeb | 23.0.0 | 23.0.0 | 55481 | 3.31.11 | 2026-08-21 |
| openWeb | 23.0.0 | 23.0.0 | 55481 | 3.31.11 | 2026-08-21 |
| systemWeb | 23.5.0 | 23.5.0 | 56238 | 3.31.18 | 2026-10-26 |
| openWeb | 23.5.0 | 23.5.0 | 56238 | 3.31.18 | 2026-10-26 |

---

## 3. Peer_WKC Callback Setter Inventory

All data from `peer_wkc` core_3 dynamic symbol table (module offsets; text starts at 0x80). Core_0 uses a different ABI and is not the shipping variant.

| Setter | Module Offset | Copy Size | Destination Global (23.0.0) | Destination Global (23.5.0) |
|---|---:|---:|---:|---:|
| `wkcFileCallbackSetPeer` | `0xad10` | **0x138** (312) | `0x128e08` | `0xf0d88` |
| `wkcAudioCallbackSetPeer` | `0x8e24` | **0x40** (64) | `0x128d18` | `0xf0c98` |
| `wkcMediaPlayerCallbackSetPeer` | `0xb30c` | **0x238** (568) | `0x128f40` | `0xf0ec0` |
| `wkcPasteboardCallbackSetPeer` | `0xe18c` | **0x48** (72) | `0x141670` | `0x109670` |
| `wkcThreadCallbackSetPeer` | `0x125e8` | **0x28** (40) | `0x14a868` | `0x112848` |

**VERIFIED:** All five setters are lock-free, fixed-size `memcpy`/`memset` wrappers (core_3) or inline `ldp`/`stp` (core_0). No synchronization, no validation, no refcount, no return value. Pasteboard setter has a `cbz` null-guard on source pointer; others have no null check.

---

## 4. Host Registration Coverage Matrix

### 4.1 Imports by Host Applet (VERIFIED from NSO dynamic symbol tables)

| Imported Symbol | systemWeb 23.0.0 | openWeb 23.0.0 | systemWeb 23.5.0 | openWeb 23.5.0 |
|---|:--:|:--:|:--:|:--:|
| `WKC::WKCWebKitSetFileSystemProcs` | ✓ | ✓ | ✓ | ✓ |
| `WKC::WKCWebKitSetMediaPlayerProcs` | ✓ | ✓ | ✓ | ✓ |
| `WKC::WKCWebKitSetThreadProcs` | ✓ | ✓ | ✓ | ✓ |
| `WKC::WKCWebKitSetPasteboardProcs` | ✗ | ✗ | ✗ | ✗ |
| `wkcAudioCallbackSetPeer` | ✓ (direct) | ✓ (direct) | ✓ (direct) | ✓ (direct) |
| `WKC::WKCWebKitInitialize` | ✓ | ✓ | ✓ | ✓ |

**VERIFIED:** Neither applet imports `WKCWebKitSetPasteboardProcs`. The strings "Pasteboard"/"Clipboard" do not occur in either NSO image.

### 4.2 Table Construction and Registration (VERIFIED from NSO disassembly)

| Table | Size | Constructed By | systemWeb 23.0.0 | openWeb 23.0.0 | 23.5.0 (both) |
|---|---:|---|:--:|:--:|:--:|
| **File** (`WKCFileProcs`) | 0x138 | Host applet (const template @ `0xb6ffe0` → stack copy) | ✓ | ✓ | ✓ |
| **MediaPlayer** (`WKCMediaPlayerProcs`) | 0x238 | Host applet (const template @ `0xb6e340` → stack copy) | ✓ | ✓ | ✓ |
| **Audio** (`WKCAudioProcs`) | 0x40 | Host applet (runtime select: enabled @ `0xb763d8` / disabled @ `0xa26e98`) | ✓ | ✓ | ✓ |
| **Thread** (`WKCThreadProcs`) | 0x28 | Host applet (stack-built `{0x7c2c04, 0x7c2ed8, 0x7c3028, 0, 0}`) | ✓ | ✓ | ✓ |
| **Pasteboard** (`WKCPasteboardProcs`) | 0x48 | **NEVER** | ✗ | ✗ | ✗ |

### 4.3 Recovered Table Field Details (systemWeb 23.0.0, module offsets)

**VERIFIED:** Every populated field is a `RELR`-relocated pointer into the host applet's own `.text` section. **Zero context/object pointers** (no pointers into `.data`, `.bss`, `.rodata`).

| Table | # Function Pointers | NULL Fields | Pointee Region |
|---|---:|---:|---|
| WKCFileProcs | 38 | 1 (at +0x128) | applet text `0x76f94c…0x770570` |
| WKCMediaPlayerProcs | 71 | 0 | applet text `0x71dbb0…0x71f5bc` |
| Audio (enabled) | 8 | 0 | applet text `0x82daf8…0x82dccc` |
| Audio (disabled) | 0 | 8 (all zero) | — |
| WKCThreadProcs | 3 | 2 | applet text `0x7c2c04, 0x7c2ed8, 0x7c3028` |
| WKCPasteboardProcs | — | — | **Not constructed** |

---

## 5. Registration Call Chain (VERIFIED)

```
Host Applet (systemWeb/openWeb main.nso)
    │
    ├─ BL WKC::WKCWebKitSetFileSystemProcs(stack_copy)  ──┐
    ├─ BL WKC::WKCWebKitSetMediaPlayerProcs(stack_copy) ──┤
    ├─ BL WKC::WKCWebKitSetThreadProcs(stack_built)       ├─► webkit_wkc exported shim (1-instruction tail-branch)
    └─ B  wkcAudioCallbackSetPeer(selected_table)         ┘       (no WKCWebKitSetAudioProcs shim exists)
                                    │
                                    ▼
                          webkit_wkc PLT stub (JUMP_SLOT)
                                    │
                                    ▼
                          peer_wkc setter (e.g., wkcFileCallbackSetPeer)
                                    │
                                    ▼
                          memcpy(&global_table, src, size)  ──► peer_wkc BSS global
```

**Key architectural points (ALL VERIFIED):**

1. `webkit_wkc` "veneers" are **exported C++ API shims** (`WKC::WKCWebKitSet*Procs`), not CFI trampolines. Each is a single `b <PLT_stub>`.
2. Phase 3's "relocated data pointers to veneers" are **refuted** — the reported addresses (`0x1acb208`, etc.) are byte-coincidences inside `webkit_wkc`'s own `.dynsym`/`.rela.plt` metadata.
3. **No code in `webkit_wkc` calls the setters** — the only callers are the host applets.
4. **Audio bypasses `webkit_wkc` entirely** — host applet imports `wkcAudioCallbackSetPeer` directly from `peer_wkc`.
5. **Pasteboard shim exists in `webkit_wkc` but is never called** — `WKCWebKitSetPasteboardProcs` is exported and imports `wkcPasteboardCallbackSetPeer`, but no applet imports the shim.

---

## 6. Cross-Build Consistency (23.0.0 vs 23.5.0)

| Aspect | 23.0.0 | 23.5.0 | Status |
|---|---|---|---|
| Shipping variant | core_3 | core_3 | VERIFIED (NRR) |
| Host imports | Identical | Identical | VERIFIED |
| Table sizes | Identical | Identical | VERIFIED |
| Table template addresses | Different (relayout) | Different (relayout) | VERIFIED — whole binary relayout |
| `peer_wkc` setter destination globals | Different | Different | VERIFIED — whole binary relayout |
| `peer_wkc` core_0 text | Byte-identical | Byte-identical | VERIFIED (hash match) |
| `peer_wkc` core_3 text | Different | Different | VERIFIED (23.5.0 is ~229 KB smaller) |

**INFERRED:** The registration architecture is stable across both firmware versions. The core_3 `peer_wkc` shrink in 23.5.0 does not affect the setter ABI or table sizes.

---

## 7. Security Impact Assessment

| Claim | Status | Evidence |
|---|---|---|
| Host applets identified and cryptographically bound to NROs | VERIFIED | NRR hash match + buildinfo.dat |
| Four of five callback tables registered by both hosts | VERIFIED | NSO imports + disassembly of call sites + table literals |
| Pasteboard table never registered in available artifact set | VERIFIED | Zero imports, zero strings, zero call sites in both applets |
| All registered callbacks point to host `.text` (resident for process lifetime) | VERIFIED | RELR classification of every table field |
| No context/object pointers embedded in any recovered table | VERIFIED | Zero pointers into `.data`/`.bss`/`.rodata` |
| Registration is lock-free with no synchronization in `peer_wkc` | VERIFIED | Setter disassembly: plain `memcpy`/`ldp`/`stp`, no atomics/barriers |
| No deregistration/clear API exists in `peer_wkc` | VERIFIED | No `*CallbackClearPeer`/`*CallbackUnsetPeer` exports |
| Audio asymmetry (no BrowserDll importer) explained | VERIFIED | Host applet is the direct importer of `wkcAudioCallbackSetPeer` |
| core_3 is the shipping variant; core_0 is not loaded by these hosts | VERIFIED | NRR contains only core_3 hashes |

**Residual risks (INFERRED / UNKNOWN):**

| Risk | Status | Notes |
|---|---|---|
| Pasteboard NULL table could be dispatched if `webkit_wkc` has a reachable path | INFERRED latent | `peer_wkc` dispatchers have `cbz` null guards; `webkit_wkc` reachability not established |
| Disabled-audio all-zero table same latent shape | INFERRED | Same `cbz` guard pattern in audio dispatchers |
| Concurrent re-registration during active callback (torn table) | UNKNOWN | No second registration path found; host init appears single-pass |
| Exactly-once registration proof | INFERRED | Call sites in init-shaped functions; no runtime proof |
| Other web-applet variants (captive-portal, share, login) | UNKNOWN | Not in artifact set |
| Module unload behavior / table clearing | UNKNOWN | `FINI_ARRAYSZ = 0` in all NROs; scalar `DT_FINI` untraced |

---

## 8. Coverage Summary Table

| Callback Table | Setter Export | Host Imports Shim | Table Constructed | Table Recovered | Context Pointers | Registered (23.0.0) | Registered (23.5.0) |
|---|---|---|---|---|---|---|---|
| **File** | ✓ `wkcFileCallbackSetPeer` | ✓ `WKCWebKitSetFileSystemProcs` | ✓ (const template) | ✓ 38 ptrs + 1 NULL | 0 | ✓ both hosts | ✓ both hosts |
| **MediaPlayer** | ✓ `wkcMediaPlayerCallbackSetPeer` | ✓ `WKCWebKitSetMediaPlayerProcs` | ✓ (const template) | ✓ 71 ptrs | 0 | ✓ both hosts | ✓ both hosts |
| **Audio** | ✓ `wkcAudioCallbackSetPeer` | ✓ **direct import** (no shim) | ✓ (runtime select) | ✓ 8 ptrs (enabled) / 0 (disabled) | 0 | ✓ both hosts | ✓ both hosts |
| **Thread** | ✓ `wkcThreadCallbackSetPeer` | ✓ `WKCWebKitSetThreadProcs` | ✓ (stack-built) | ✓ 3 ptrs + 2 NULL | 0 | ✓ both hosts | ✓ both hosts |
| **Pasteboard** | ✓ `wkcPasteboardCallbackSetPeer` | ✗ **no import** | ✗ never | ✗ N/A | N/A | ✗ neither host | ✗ neither host |

---

## 9. Evidence Traceability

Every material claim above traces to one or more of the following primary artifacts, all present in the working directory and independently verified:

| Artifact | Path | Role |
|---|---|---|
| Peer_WKC Table Construction report | `reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md` | Table literals, host imports, NRR binding, call chains |
| Peer_WKC Provider Callers report | `reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md` | Setter inventory, provider identification, core_0 vs core_3 ABI |
| Peer_WKC Pasteboard Null Dispatch report | `reports/peer-wkc-pasteboard-null-dispatch/PEER_WKC_PASTEBOARD_NULL_DISPATCH.md` | Pasteboard absence, null guards, dispatch semantics |
| Peer_WKC Provider Lifecycle report | `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` | Lifecycle unknowns, SSL/CRL separation, artifact hashes |
| BrowserDll Callback Sweep report | `reports/browserdll-callback-sweep/BROWSERDLL_CALLBACK_SWEEP.md` | Cross-category comparison, +0x80 mismatch scope |
| Peer_WKC Lifetime Source Reconciliation | `reports/peer-wkc-lifetime-source-reconciliation/PEER_WKC_LIFETIME_SOURCE_RECONCILIATION.md` | 23.6.0 verification, setter/consumer/guard dumps |

All NRO/NSO hashes, disassembly offsets, and instruction bytes were re-derived from the decoded binaries using Capstone 5.0.7 (AArch64) and a from-scratch NRO/NSO parser. No external tools (Ghidra, IDA, objdump) were used on this host.

---

## 10. Unknowns and Missing Artifacts

| Gap | Impact | Can Be Fixed Locally? |
|---|---|---|
| Other web-applet variants (captive-portal, share, login) | May register Pasteboard or differ in Audio/Thread | **NO** — artifacts not in working set |
| `webkit_wkc` internal Pasteboard dispatch reachability | Determines if NULL table is ever exercised | **NO** — requires 34 MB `webkit_wkc` disassembly not available here |
| Exact init ordering / exactly-once proof | Upgrades INFERRED to VERIFIED for registration timing | **NO** — requires runtime trace or scheduler evidence |
| Module unload / `DT_FINI` behavior | Determines if table is cleared on NRO unload | **PARTIAL** — `DT_FINI` addresses known but not disassembled |
| Provider context ownership for any future Pasteboard registration | Only relevant if a host registers Pasteboard | **N/A** — currently no registration |
| Nintendo signature verification / physical console attribution | Establishes retail authenticity | **NO** — no keys, no console access |

---

## 11. Self-Review Checklist

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Audit Peer_WKC registration and host coverage | **DONE** | Sections 3–8 |
| 2 | Trace checks, compare hosts | **DONE** | Sections 4.1–4.3, 5, 6 |
| 3 | Produce coverage table | **DONE** | Section 8 |
| 4 | Output to `PHASE5_PEER_WKC_REGISTRATION_COVERAGE.md` | **DONE** | This file |
| 5 | Work only on own devices / lawful research targets | **DONE** | All analysis on local extracted artifacts |
| 6 | Separate facts, inferences, unknowns | **DONE** | Every claim labeled VERIFIED/INFERRED/UNKNOWN |
| 7 | Cite evidence for every claim | **DONE** | Section 9 + inline tables |
| 8 | No secrets, tokens, keys, personal data | **DONE** | Only firmware artifact hashes and offsets |
| 9 | Global self-review with checklist | **DONE** | This section |

**Checklist result:** All 9 requirements **DONE**. No MISSING items.

---

## 12. Final Conclusion

**Coverage Verdict: PARTIAL — 4/5 tables fully covered, 1 table (Pasteboard) provably unregistered in the available artifact set.**

The Peer_WKC registration architecture is **host-driven**: the retail web-applet hosts (`systemWeb` and `openWeb`) construct flat function-pointer tables in their own `.text` and register them via exported `webkit_wkc` shims (File, MediaPlayer, Thread) or direct `peer_wkc` import (Audio). The `peer_wkc` setters perform lock-free `memcpy` into BSS globals. All recovered callback pointers target the host executable's resident `.text`, eliminating context-ownership defects.

**Verified scope:** HOS 23.0.0 and 23.5.0, core_3/`cfi_nncfi` variant (shipping), BrowserDll NRO set, `systemWeb`/`openWeb` hosts. Core_0 variant exists but is not NRR-authorized for these applets.

**Boundary of this audit:** Static analysis only. No runtime execution, no console testing, no signature verification of source NCAs. Findings apply to the inspected artifact set; other hosts or firmware versions are UNKNOWN.