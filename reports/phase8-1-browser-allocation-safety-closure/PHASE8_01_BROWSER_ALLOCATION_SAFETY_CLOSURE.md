# PHASE8_01 — Browser Allocation-Safety Closure (WC-01), Horizon OS 23.6.0

**Project Zero — Nintendo Switch / Mariko / Horizon OS**
**Task:** Phase 8 Task 1 — determine whether page-controlled input in the 23.6.0 browser/WebKit stack can influence an allocation size, an allocation-failure path, or a subsequent copy/write so that memory safety is violated; close the WC-01 allocation-safety and serializer/XPath-binding questions with instruction-level evidence or mark them honestly UNKNOWN.
**Date:** 2026-12-30
**Analyst host:** Windows 11, Python 3.13.14 + Capstone 5.0.7 (AArch64 little-endian), `lz4` block decompressor. Static analysis only; no firmware executed, no console touched, no allocation failure induced, no payload run.
**Address convention (stated once):** for the `.nro` images, **NRO VA = file offset** (the 0x80 NRO header is inside the address space), matching all prior WC-01 reports. Every address below is an NRO VA in the named image unless tagged otherwise. BL/branch targets are what Capstone resolves from the instruction bytes.

---

## 0. Executive verdict

I decompressed and **independently disassembled the actual 23.6.0 `core_3` browser binaries** (not relying on carried-over offsets) and compared them instruction-by-instruction against the 23.5.0 control. The WC-01 allocation-safety questions are now answered from 23.6.0 bytes:

| # | Sub-question | Verdict |
|---|---|---|
| S1 | Does a page-controlled allocation **size** overflow / go undersized, causing an OOB write? | **CLOSED — NO.** Serializer size = `count*16 + 0x10` computed in 64-bit from a 32-bit count (cannot wrap); XPath `evaluatePredicate` size = fixed `0x38`. On the allocation-**success** path every write is in-bounds. No size-arithmetic memory-safety violation at either audited sink. |
| S2 | Did 23.6.0 remove the serializer-sink conditional **null-use** (the 23.5.0 WC-01 pattern)? | **CLOSED — NO, the defect persists.** The 23.6.0 `MarkupAccumulator::serializeNodesWithNamespaces` sink (`0x594fe0`) is instruction-logic-identical to 23.5.0 (`0x593f0c`): after the no-memory helper returns, `stp wzr,w25,[x23]` stores through the possibly-NULL pointer with no recheck (`0x59529c`). |
| S3 | Did 23.6.0 remove the XPath `evaluatePredicate` null-use? | **CLOSED — NO, the defect persists.** 23.6.0 `evaluatePredicate` (entry `0x19dd36c`, alloc `0x19dd428`) is identical to 23.5.0 (`0x19dbe9c`): fixed `0x38` alloc → `cbnz` → no-memory helper → `stur wzr,[x0,#0x17]` through the possibly-NULL pointer. |
| S4 | Is the allocation-**failure** path itself a memory-safety violation? | **PARTIAL (conditional static defect; not a controlled primitive).** On failure the write target is a **fixed, near-NULL address** (`[x23]` / `[x0+0x17]`), not attacker-controlled in address or length. Consequence ≤ a NULL-pointer-store fault (crash/DoS class), conditional on (allocator returns NULL) **AND** (no-memory notifier returns). |
| S5 | Did the no-memory **notifier** or the **allocator** change in 23.6.0? | **CLOSED — NO.** `peer_wkc` (holds the notifier) and `oss_wkc` (holds the allocator) `core_3` images are **byte-identical** between 23.5.0 and 23.6.0 (SHA-256 match). The notifier's "can-return" property and the allocator's null-return route carry forward unchanged. |
| S6 | **Retail page reachability** — can a normal web page reach these sinks and make the allocation fail? | **PARTIAL (in-engine chain decoded end-to-end; only runtime edges remain).** The in-engine path from the JS `evaluate`/`serializeToString` bindings down to both sinks is now decoded instruction-by-instruction in 23.6.0 — including `XPathExpression::evaluate` (`0x19d0bd4`), its AST-root `+0x10` dispatch (`0x19d0c98`), `Step::evaluate` (`0x19daf4c`), and the page-controlled predicate gate on `evaluatePredicate` (§4A). The residual unknowns are strictly runtime: page-global install of the constructors / JS-enable per applet mode (edge "P1"), allocation-failure induction, and the retail notifier-return state. These require a controlled runtime and stay **UNKNOWN / NOT TESTED**. |

**Overall:** The 23.6.0 BrowserDll update did **not** fix the WC-01 conditional allocation-failure null-use at either audited sink, and left the notifier and allocator byte-identical. There is **no** size/overflow memory-safety violation at these sinks. The only unsafe operation on page-controlled data is a **conditional NULL-pointer write** (DoS-class). The in-engine path from the JS `evaluate`/`serializeToString` bindings down to both sinks is now decoded end-to-end in 23.6.0 (§4A) — through `XPathExpression::evaluate` (`0x19d0bd4`), its AST-root `+0x10` dispatch, `Step::evaluate` (`0x19daf4c`), and the page-controlled predicate gate on `evaluatePredicate` — with no inferred virtual edge left inside the engine (and the audit's "`+0xa0`" resolved as a contextNode node-type check, not the evaluate dispatch). What remains is the runtime edge P1 (constructor install on the page global + JS-enable per mode) and the allocation-failure/notifier-return conjunction — all requiring a controlled runtime, hence UNKNOWN / NOT TESTED. **No crash, no DoS, no code execution, no exploit primitive, and no jailbreak is demonstrated or claimed.** This result supersedes the prior "UNKNOWN — no 23.6.0 bytes inspected" verdict for these two sinks and closes the 23.6.0-XPath + 23.6.0-notifier gaps left open by the page-to-sink reachability report.

---

## 1. Artifact identities and hashes

### 1.1 23.6.0 target (primary) — `BrowserDll_23.6.0 … core_3 Default/cfi_nncfi`

Package-relative path root: `BrowserDll\BrowserDll_23.6.0\nro\netfront\core_3\Default\cfi_nncfi\`

| Artifact | On-disk `.lz4` size | `.lz4` SHA-256 | Decompressed size | Decompressed SHA-256 |
|---|---:|---|---:|---|
| `webkit_wkc.nro.lz4` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | 34,689,024 (`0x2115000`) | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `peer_wkc.nro.lz4` | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` | 798,720 (`0xc3000`) | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `oss_wkc.nro.lz4` | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` | 8,634,368 (`0x83c000`) | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `..\..\..\..\..\buildinfo\buildinfo.dat` | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` | — | — |

**Build label** (read from `buildinfo.dat`, verbatim): `revision:56242 platform:NX64 configuration:Release date:2026-11-25 22:49 netfront_3:3.31.19 netfront_0:0.31.5 nup_version:23.6.0`. This internally identifies the artifact as **23.6.0** (`nup_version:23.6.0`, `netfront_3:3.31.19`).

**LZ4 container format (re-derived):** each `.nro.lz4` is a 4-byte little-endian uncompressed size followed by a single raw LZ4 block (no LZ4 frame). Decompression was verified by the presence of a valid `NRO0` magic at offset `0x10` of each output and by the declared size matching the produced size exactly (table above). Tool: `lz4.block.decompress` (Python `lz4` package).

**Provenance caveat:** hashes establish archive/decoded-artifact identity and internal consistency only. They do **not** establish Nintendo signature authenticity, a signed-NCA/CNMT mapping, or installation on a physical console. The build label derives from `buildinfo.dat` and directory layout, not from signature verification.

**Cross-check (external):** the `.lz4` webkit hash `95b7ef5f…` (16,411,829 bytes) and the decompressed hash `40cd225a…` match the values recorded in the project's published `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` (§1.2), retrieved read-only from the user-supplied repository during this task (see §8).

### 1.2 23.5.0 control — `analysis\nro_unpacked\23.5.0 … core_3 Default/cfi_nncfi` (already decompressed in the corpus)

| Artifact | Size | SHA-256 | Relation to 23.6.0 |
|---|---:|---|---|
| `webkit_wkc.nro` | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | **CHANGED** (23.6.0 is +4,096 bytes) |
| `peer_wkc.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | **BYTE-IDENTICAL to 23.6.0** |
| `oss_wkc.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | **BYTE-IDENTICAL to 23.6.0** |

The 23.5.0 `webkit_wkc`/`peer_wkc` hashes match those recorded in `WC01_PAGE_REACHABILITY_AUDIT.md` §1 and `WC01_SERIALIZER_RUNTIME_CONTEXT_VERIFICATION.md` §4.1. **CONFIRMED.**

**Key cross-version fact (CONFIRMED):** of the three WC-01 `core_3` components, only `webkit_wkc` changed in 23.6.0. `peer_wkc` (no-memory notifier + callback/force-flag infrastructure) and `oss_wkc` (allocator) are byte-identical. This is consistent with Switchbrew's 23.6.0 RomFS delta, which lists only `webkit_wkc.nro.lz4` and `buildinfo.dat` as changed for BrowserDll. The WC-01 allocation-safety question therefore reduces entirely to `webkit_wkc`.

**Scope note (core_0, honest limit):** this closure analyses `core_3` (`cfi_nncfi`), the image prior work shows hosts the wired serializer binding descriptor + chain. The 23.6.0 `core_0` (`cfi_nocfi`) image was **not** decoded here (bounded scope). Prior work found the serializer *descriptor* absent (0 hits) but the *string* present in 23.5.0 core_0; 23.6.0 core_0 exposure stays **UNKNOWN**, not re-opened.

---

## 2. Input reports actually read

**Read in full from the local corpus:**

| Report | Path | Bearing on this task |
|---|---|---|
| C3 WC-01 XPath / allocation-failure | `analysis\C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md` | Original 23.5.0 confirmed conditional defect (14 sites); primary source for the sink pattern. |
| WC-01 23.6.0 verdict | `Collected\07_ProjectZero_Git_Repository\reports\wc01-2360-verdict.md` | Prior verdict **UNKNOWN** ("no 23.6.0 bytes inspected"); names the single resolving test — now performed here. |
| Serializer runtime-context verification | `reports\wc01-serializer-runtime-context-verification\WC01_SERIALIZER_RUNTIME_CONTEXT_VERIFICATION.md` | Serializer binding→sink chain established static (core_3); reports 23.6.0 descriptor/callback/sink/null-use addresses (second-hand from IN3). |
| Page-to-allocation reachability audit | `Collected\07_ProjectZero_Git_Repository\reports\WC01_PAGE_REACHABILITY_AUDIT.md` | 23.5.0 sinks + the exact missing page-binding edge; STATIC_ONLY / reachability UNKNOWN. |
| ns:web IPC handler audit | `PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md` | Confirms the `ns:web`/`ns:sweb` **IPC** surface takes zero attacker-controlled input (CLOSED) — a different surface from the page-controlled DOM path audited here. |
| (context) TASK2_3 / TASK2_4 / TASK2 WebKit DOM-XPath | `analysis\TASK2_*` | Background for the 14-site set and hash inventory. |

**Named in the task but NOT PRESENT in the workspace (recorded, contents not invented):**

- `PHASE5_WC01_XPATH_SERIALIZER.md` — no `PHASE5_*` WC-01 file exists anywhere in the tree.
- `PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md` — not present.
- `PHASE6_09_REPORT.md` — not present (independently, `PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md` itself records `phase6-current-set/PHASE6_09_REPORT.md` as absent from the workspace).

**Named inputs retrieved read-only from the project's published repository** (user-supplied URL, §8), treated as **prior claims to cross-check, not as evidence of 23.6.0 bytes**: `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` (IN3) and the serializer binding/exposure reports it cites. IN3's 23.6.0 addresses were explicitly "NOT independently decoded" by IN3; they are decoded from the actual bytes here.

---

## 3. Analysis — the two page-reachable allocation sinks

### 3.1 Serializer sink — `MarkupAccumulator::serializeNodesWithNamespaces`

**Binding descriptor (independently located by searching for a qword pointing at the `"serializeToString"` string):**

| Build | `"serializeToString"` string VA | Descriptor VA | Descriptor fields `[name, flags, callback, arity]` |
|---|---|---|---|
| 23.5.0 | `0x1b39195` | `0x2022228` | `[0x1b39195, 0x100, 0xb7d290, 0x1]` |
| 23.6.0 | `0x1b3a195` | `0x2023228` | `[0x1b3a195, 0x100, 0xb7e3bc, 0x1]` |

Both match the values the serializer/IN3 reports cite. (String moved +`0x1000`, consistent with the +4,096-byte image growth.)

**Binding callback → sink chain (independently traced via BL edges in each image):**

```
23.5.0: cb 0xb7d290 --bl@0xb7d36c--> 0x19cf3d0 --bl@0x19cf434--> 0x593e6c --bl@0x593ea4--> SINK 0x593f0c
23.6.0: cb 0xb7e3bc --bl@0xb7e498--> 0x19d08a0 --bl@0x19d0904--> 0x594f40 --bl@0x594f78--> SINK 0x594fe0
```

The 23.6.0 sink `0x594fe0` is thus established static (matches IN3's reported value, now decoded).

**Allocation → failure → write sequence (verbatim disassembly, byte-logic-identical across builds):**

*23.5.0 (`0x59419c`–`0x5941d0`):*
```
0x5941a4 csel  w27, w8, w9, hi          ; count = max(w8, 8)
0x5941a8 ubfiz x26, x27, #4, #0x20       ; x26 = (count & 0xffffffff) << 4   = count*16
0x5941ac add   x0,  x26, #0x10           ; x0  = count*16 + 0x10  (allocation size, 64-bit)
0x5941b0 bl    0x1a9fe60                 ; allocate  (import thunk -> oss_wkc fastMalloc/tc_malloc)
0x5941b4 mov   x23, x0                    ; x23 = result pointer
0x5941b8 cbnz  x0,  0x5941c4             ; if non-NULL, skip the no-memory helper
0x5941bc add   x0,  x26, #0x10           ; (NULL path) x0 = requested size
0x5941c0 bl    0x1a9cd90                 ; no-memory helper thunk (GOT slot +0x750 -> peer notifier)
0x5941c4 sub   w8,  w27, #1              ;  <-- fall-through from the helper
0x5941c8 stp   wzr, w25, [x23]           ;  *** STORE through x23 (may be NULL), NO recheck ***
0x5941cc add   x26, x23, #0x10
0x5941d0 stp   w8,  w27, [x23, #8]       ;  *** second store through x23 ***
```

*23.6.0 (`0x595278`–`0x5952a4`):*
```
0x595278 csel  w27, w8, w9, hi
0x59527c ubfiz x26, x27, #4, #0x20       ; count*16
0x595280 add   x0,  x26, #0x10           ; count*16 + 0x10
0x595284 bl    0x1aa1330                 ; allocate (import thunk, GOT slot +0xfb8 -> oss_wkc)
0x595288 mov   x23, x0
0x59528c cbnz  x0,  0x595298
0x595290 add   x0,  x26, #0x10
0x595294 bl    0x1a9e260                 ; no-memory helper thunk (GOT slot +0x750 -> peer notifier)
0x595298 sub   w8,  w27, #1
0x59529c stp   wzr, w25, [x23]           ;  *** STORE through x23 (may be NULL), NO recheck ***
0x5952a0 add   x26, x23, #0x10
0x5952a4 stp   w8,  w27, [x23, #8]
```

The two sequences differ **only** in the relocated BL targets (allocator `0x1a9fe60`→`0x1aa1330`; no-memory helper `0x1a9cd90`→`0x1a9e260`) and the surrounding float-constant page. The defect instruction (`stp wzr,w25,[x23]` after the helper, with no recheck of `x23`) is present in 23.6.0 at `0x59529c`. **23.6.0 does NOT fix this sink.**

### 3.2 XPath sink — `XPath::evaluatePredicate`

Located by its distinctive signature `mov x19,x0 ; cbnz x0,#0xc ; mov w0,#0x38` (the fixed-`0x38` object alloc with no-memory fallback). This idiom occurs 42× in each image, in 1:1 positional correspondence between builds; the 23.5.0 `evaluatePredicate` site is the last entry (`0x19dbf64`), so its 23.6.0 counterpart is the last 23.6.0 entry (`0x19dd434`). Both function entries carry the byte-identical CFI prologue (`ubfx x17,x30,#0,#0x28 … sub sp,sp,#0xa0 … str d8,[sp,#0x70]`):

| Build | Function entry | Alloc (`mov w0,#0x38`) | Allocator call | Null-check | No-memory helper | Initializer |
|---|---|---|---|---|---|---|
| 23.5.0 | `0x19dbe9c` | `0x19dbf58` | `bl 0x1a9fe30` (GOT +0xfa0) | `cbnz 0x19dbf68` | `bl 0x1a9cd90` (GOT +0x750) | `bl 0x19da7c8` |
| 23.6.0 | `0x19dd36c` | `0x19dd428` | `bl 0x1aa1300` (GOT +0xfa0) | `cbnz 0x19dd438` | `bl 0x1a9e260` (GOT +0x750) | `bl 0x19dbc98` |

*23.6.0 sequence (verbatim):*
```
0x19dd428 mov  w0, #0x38                 ; fixed allocation size 0x38 (no arithmetic)
0x19dd430 bl   0x1aa1300                 ; allocate
0x19dd434 mov  x19, x0
0x19dd438 cbnz x0, 0x19dd444             ; if non-NULL, skip helper
0x19dd43c mov  w0, #0x38
0x19dd440 bl   0x1a9e260                 ; no-memory helper thunk (GOT slot +0x750 -> peer notifier)
0x19dd444 fmov d0, d8
0x19dd448 mov  x0, x19                    ; x0 = pointer (may be NULL)
0x19dd44c bl   0x19dbc98                 ; initializer
```
The initializer `0x19dbc98` begins (verbatim) `stur wzr,[x0,#0x17] ; … ; str xzr,[x0,#0x10]` — it **immediately stores through `x0`**. On the failure path `x0 = x19 = NULL`, so this is a store to address `0x17` (a near-NULL write). Byte-identical to the 23.5.0 initializer `0x19da7c8` (only the adrp page differs, `0x20f5000`→`0x20f6000`). **23.6.0 does NOT fix this sink.**

### 3.3 The no-memory helper and allocator are reached via imports into byte-identical images

Both the no-memory helper call (`0x1a9cd90`/`0x1a9e260`) and the allocator calls (`0x1a9fe30`,`0x1a9fe60` / `0x1aa1300`,`0x1aa1330`) are **import/PLT thunks** of the form `adrp x16,<GOT> ; ldr x17,[x16,#slot] ; add x16,x16,#slot ; b <resolver>`. Observations (CONFIRMED from bytes):

- The no-memory helper in **both** sinks and **both** builds uses GOT slot **`+0x750`** (only the GOT page differs, `0x20f6000`→`0x20f7000`). It resolves to the imported `peer_wkc` routine `wkcMemoryNotifyNoMemoryPeer`.
- The allocator thunks use GOT slots `+0xfa0` (XPath) / `+0xfb8` (serializer) in both builds. They resolve to the imported `oss_wkc` allocator (`fastMalloc`/`tc_malloc`).
- Because `peer_wkc` and `oss_wkc` are **byte-identical** 23.5.0 ≡ 23.6.0 (§1), the notifier's control-flow (it can **return** when the force-terminate flag is clear and the callback slot is null, or after a configured callback returns) and the allocator's **null-return route** are unchanged. These are the two conditions the 23.5.0 WC-01 analysis already established; 23.6.0 changes neither.

### 3.4 Size arithmetic and copy/write-vs-capacity (the OOB question)

- **Serializer:** size = `count*16 + 0x10`. `count = w27 = max(w8, 8)`, where `w8` is a 32-bit WebKit `Vector` capacity-growth value bounded by the preceding growth logic (doubling with an explicit `cmp …,#0x400` cap path). `x26 = ubfiz(x27,#4,#0x20)` zero-extends the 32-bit count before the `<<4`, so the product is computed in 64 bits; for any 32-bit `count` the result is `< 2^36`, and `+0x10` cannot wrap a 64-bit size. **No integer overflow.** Minimum size is `8*16+0x10 = 0x90`. The two post-allocation stores touch `[ptr+0]` and `[ptr+8]` — inside even the minimum allocation. **On the success path, in-bounds.**
- **XPath `evaluatePredicate`:** size = fixed `0x38`. The initializer's stores (`[x0+0x10]`, `[x0+0x17]`, …) lie inside `0x38`. **No arithmetic; on the success path, in-bounds.**
- **Therefore the only unsafe write at either sink is on the allocation-FAILURE path**, where the pointer is NULL and the store target is a small fixed offset (`[x23]` = address 0, `[x0+0x17]` = address `0x17`). The address is **not** attacker-controlled; the length is fixed and small. This is a NULL/near-NULL-pointer **store**, i.e. a fault/DoS class issue, **not** a controlled OOB write or heap-overflow primitive.

---

## 4. Reachability analysis (where the chain breaks)

| Edge | Status (23.6.0) | Evidence |
|---|---|---|
| Binding descriptor present for `serializeToString` (core_3) | **CONFIRMED static** | Descriptor `0x2023228` decoded from bytes (§3.1). |
| Binding callback → serializer sink (internal dispatch) | **CONFIRMED static** | BL chain `0xb7e3bc → 0x19d08a0 → 0x594f40 → 0x594fe0` traced (§3.1). |
| XPath internal evaluator reaches `evaluatePredicate` | **INFERRED** (not re-traced for 23.6.0) | 23.6.0 sink + prologue decoded (§3.2); the 23.5.0 internal chain `LocationPath→Step→evaluatePredicate` is reported static, but the full 23.6.0 internal XPath dispatch was not re-derived here. |
| Allocation site reached → notifier may return → unchecked store | **CONFIRMED static** | §3.1–§3.3; notifier image byte-identical. |
| XPath JS `evaluate` binding → `XPathExpression::evaluate` → AST-root `evaluate` (`+0x10`) → `Step::evaluate` → `evaluatePredicate` (predicate-gated) | **CONFIRMED static, end-to-end** (§4A) | cb `0xb80f98` → `XPathExpression::evaluate 0x19d0bd4`; `+0x10` dispatch at `0x19d0c98`; `Step::evaluate 0x19daf4c` → `evaluatePredicate 0x19dd36c` at `0x19db070`. |
| Audit's "`+0xa0`" slot | **CONFIRMED = contextNode node-type validation virtual** (not the evaluate dispatch) | `0x19d0c1c` `ldr [x8,#0xa0]`; result masked `& 0x39e` (§4A item 5). |
| **P1: page JS global actually exposes the constructors, and JS enabled in the applet mode** | **UNKNOWN / NOT TESTED** | Requires runtime observation; one shared engine serves all applet contexts, no per-context gate found in prior work; not statically resolvable. |
| Page can make the specific allocation **fail** | **UNKNOWN / NOT TESTED** | Requires a controlled allocator-failure harness; no OOM induction performed or permitted. |
| Retail notifier **returns** at the moment of failure (force-flag clear + callback null, or callback returns) | **UNKNOWN / NOT TESTED** | `peer_wkc` byte-identical, but the runtime force-flag/callback-slot values at an affected allocation were never observed. |

**Net:** the sinks and their unsafe instruction are positively established in 23.6.0 bytes, and (new in this pass, §4A) the in-engine dispatch from the JS bindings down to both sinks is now traced. The **trigger** (page reaches the binding on a JS-enabled global, forces the allocation to fail, and the notifier returns) is a conjunction of conditions none of which is shown to hold at retail. The chain now breaks **only** at edge **P1** (runtime global install + JS-enable) and at the failure-induction/notifier-return conditions.

### 4A. Binding-edge closure for the XPath path (23.6.0, independently derived)

The prior reports left the XPath page→sink edge open as a single unresolved virtual-dispatch question ("does vtable slot `+0xa0` resolve to the evaluator caller?"). Decoding the 23.6.0 bytes separates and largely closes that:

1. **JS `evaluate` bindings exist in the same descriptor table as the confirmed serializer binding.** Searching for descriptors whose name pointer is the `"evaluate\0"` string (`0x1bb617d`) yields, among others, `0x2023590 = [0x1bb617d, 0x100, cb 0xb7fb44, arity 2]` and `0x20238b8 = [0x1bb617d, 0x100, cb 0xb80f98, arity 1]` — adjacent to the serializer descriptor `0x2023228`. (CONFIRMED, decoded.)
2. **The binding callbacks reach the XPath parser/evaluator region by direct calls.** A bounded forward direct-call closure from `0xb7fb44` reaches ~190 functions including the XPath evaluator cluster `0x19d8xxx–0x19dfxxx` (e.g. `0x19dcdc4`, `0x19dc224`, `0x19d9a64`); `0xb80f98` likewise. (CONFIRMED, direct-call BFS.)
3. **The internal evaluator invokes XPath AST-node `evaluate()` virtuals at vtable slot `+0x10`** (not `+0xa0` — `+0xa0` is the DOM `XPathExpression::evaluate` wrapper on the JS object; the internal `XPath::Expression` AST nodes have 4-entry vtables with `evaluate` as the 3rd slot). Three sibling AST-node vtables carry these: `0x20e6ba8` (`evaluate`=`0x19daf4c` at `+0x10`), `0x20e6bd8` (`0x19db158`), `0x20e6c08` (`0x19db928`). (CONFIRMED, vtable dump.)
4. **The AST-node `evaluate()` directly calls `evaluatePredicate`, gated by a page-controlled predicate count.** Function `0x19daf4c` (`Step::evaluate`, the `+0x10` virtual of vtable `0x20e6ba8`): at `0x19dafcc` it performs the recursive sub-expression `evaluate()` virtual call (`ldr x9,[x8,#0x10]; …bl 0x10fc` CFI indirect thunk); at `0x19dafec` it reads the predicate list count (`ldr w8,[x21,#0x34]; cbz`); and at `0x19db070` it executes `bl 0x19dd36c` — `evaluatePredicate`. (CONFIRMED, verbatim disasm.) `evaluatePredicate` has 22 direct call sites across 4 functions, 3 of which are `+0x10` `evaluate` virtuals (`0x19daf4c`/`0x19db158`/`0x19db928`).

**Consequence:** a page-supplied XPath expression containing a predicate (`[...]`, e.g. `//*[1]`) drives `evaluate` binding → evaluator → `Step::evaluate` (`0x19daf4c`) → `evaluatePredicate` (`0x19dd36c`) → the `0x38` allocation and its conditional null-use. The polymorphic `+0x10` tree-walk hops are the normal XPath evaluation mechanism, not a missing wiring. The serializer path's internal binding→sink chain was likewise traced in §3.1. **The only edge that remains genuinely open for both paths is the runtime P1** (whether the live applet installs these constructors on the page's JS global and JS is enabled in that mode) plus the allocation-failure/notifier-return conjunction — none statically resolvable.

5. **The top DOM hop is now decoded (no remaining inferred edge).** The arity-1 `evaluate` callback `0xb80f98` calls `XPathExpression::evaluate` at **`0x19d0bd4`**, which contains both virtual dispatches verbatim:
   - `0x19d0c0c: ldr x8,[x1]` → `0x19d0c1c: ldr x8,[x8,#0xa0]` → `0x19d0c24: bl 0x10e0` (CFI indirect-call thunk). The `w0` result is bit-tested (`mov w8,#1; lsl w8,w8,w0; and w8,w8,#0x39e`) — i.e. **`+0xa0` is a virtual on the context-Node argument used for node-type validation** (accept-mask `0x39e`), **not** the evaluate dispatch. This corrects the prior "+0xa0 → evaluator caller" characterization.
   - `0x19d0c88: ldr x8,[x23,#0x30]` (the stored compiled expression) → `0x19d0c90: ldr x23,[x8,#8]` (AST root node) → `0x19d0c94: ldr x8,[x0]` → `0x19d0c98: ldr x9,[x8,#0x10]` → `0x19d0ca0: bl 0x10fc` (CFI indirect-call thunk). **This is the AST-root `evaluate()` virtual dispatch at slot `+0x10`** — the same `+0x10` family proven in item 4, so it lands on `Step::evaluate`/`LocationPath::evaluate`/etc., and (for an expression with a predicate) reaches `evaluatePredicate`.

   **The full page→sink chain is therefore decoded end-to-end in 23.6.0** (modulo runtime P1): `JS XPathExpression.evaluate binding (0x20238b8 / cb 0xb80f98) → XPathExpression::evaluate 0x19d0bd4 → [+0x10 AST-root evaluate] → Step::evaluate 0x19daf4c → evaluatePredicate 0x19dd36c → 0x38 null-use`.

6. **A third WC-01 pattern instance sits in `XPathExpression::evaluate` itself.** At `0x19d0ca4`–`0x19d0cb8`: `mov w0,#0x58; bl 0x1aa1300` (allocate the XPathResult, size `0x58`), `mov x22,x0; cbnz x0,…; bl 0x1a9e260` (no-memory helper on NULL), then at `0x19d0cc0` `mov x0,x22` (possibly NULL) is passed to the XPathResult constructor `0x19dd6ac` — the identical allocation→notifier→unchecked-use shape, fixed size `0x58` (no overflow). This is an additional observed site in 23.6.0 beyond the two primary sinks; it was not among the originally enumerated addresses.

---

## 5. Verdicts (required labels)

- **S1 size/overflow OOB — CLOSED (negative):** no integer overflow and no undersized allocation at either sink; success-path writes are in-bounds. No OOB memory-safety violation from allocation-size arithmetic.
- **S2 serializer null-use fixed? — CLOSED (negative, i.e. defect persists):** the 23.6.0 serializer sink is byte-logic-identical to 23.5.0; the unchecked post-notifier store survives at `0x59529c`.
- **S3 XPath null-use fixed? — CLOSED (negative, i.e. defect persists):** the 23.6.0 `evaluatePredicate` sink is byte-logic-identical to 23.5.0; the unchecked initializer store survives via `0x19dd448`→`0x19dbc98`.
- **S4 failure-path memory safety — PARTIAL / CANDIDATE (conditional static defect only):** a conditional NULL/near-NULL-pointer store exists (attacker-controlled input can select the code path, but neither the fault address nor the write length is attacker-controlled). It requires (allocator returns NULL) AND (notifier returns). Demonstrated consequence ceiling: a NULL-store fault (crash/DoS). **No controlled corruption primitive; it does not meet the CANDIDATE bar of a demonstrated consequence path, because allocation-failure induction and notifier-return at retail are NOT TESTED.**
- **S5 notifier/allocator changed? — CLOSED (negative):** `peer_wkc` and `oss_wkc` core_3 are byte-identical 23.5.0 ≡ 23.6.0.
- **S6 retail page reachability — PARTIAL:** the **in-engine** chain from the JS `evaluate`/`serializeToString` bindings to both sinks is now decoded end-to-end in 23.6.0 (`XPathExpression::evaluate 0x19d0bd4` → `+0x10` AST-root dispatch → `Step::evaluate 0x19daf4c` → `evaluatePredicate`, predicate-gated; §4A), with no remaining inferred edge inside the engine. What remains strictly runtime, and therefore **UNKNOWN / NOT TESTED**: edge P1 (constructor install on the page global + JS-enable per applet mode), allocation-failure induction, and retail notifier-return state.

**Nothing here is a vulnerability, exploit primitive, or jailbreak. No such claim is made.**

---

## 6. Corrections to prior reports

1. **`wc01-2360-verdict.md`** — its verdict was "UNKNOWN — low confidence either way," because "no 23.6.0 bytes or diff have been inspected," and it named the single resolving test as a matching-build static comparison of 23.5.0 vs 23.6.0 at the `evaluatePredicate` / serializer allocation-error-use sequence. **That test is now performed** (§3). Corrected result: for the serializer sink and the XPath `evaluatePredicate` sink, the conditional null-use pattern **persists in 23.6.0** (not fixed); the broader page-reachability/exploitability question remains UNKNOWN. The verdict should move from "UNKNOWN (no bytes)" to "defect persists in 23.6.0 bytes; reachability/exploitability UNKNOWN."
2. **`WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` (IN3) §3.4** — its 23.6.0 serializer descriptor `0x2023228`, callback `0xb7e3bc`, sink `0x594fe0`, and null-use `0x59527c` were explicitly "quoted … NOT independently decoded." **Now independently decoded from the 23.6.0 bytes and confirmed** (the null-use *store* is at `0x59529c`; `0x59527c` is the start of the alloc-size computation two instructions earlier — a precise refinement, not a contradiction).
3. **`WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` (IN3) §7 gap M6** — listed "23.6.0 XPath evidence and 23.6.0 `peer_wkc` notifier" as UNKNOWN, needing "23.6.0 XPath dispatch/sink analysis and notifier disassembly." **Both are now closed:** the 23.6.0 `evaluatePredicate` sink is decoded (entry `0x19dd36c`, §3.2), and `peer_wkc` is shown byte-identical to 23.5.0 (so no re-disassembly of its logic is needed — it is literally the same bytes).
4. **`C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md` / `WC01_PAGE_REACHABILITY_AUDIT.md`** — these are 23.5.0-scoped and (correctly) did not assert the 23.6.0 state. This report extends their confirmed 23.5.0 sink pattern to 23.6.0 for the two primary sinks (serializer + `evaluatePredicate`); it does **not** re-verify all 14 listed sites in 23.6.0 (see §9).
5. **`WC01_PAGE_REACHABILITY_AUDIT.md` §4.1 "missing edge" (vtable slot `+0xa0` → caller) — now decoded and corrected on 23.6.0 bytes (§4A).** The `+0xa0` slot is **not** the evaluate dispatch: inside `XPathExpression::evaluate` (`0x19d0bd4`) at `0x19d0c1c` it is a virtual on the **context-Node argument**, used for **node-type validation** (result masked `& 0x39e`). The real expression-evaluation dispatch is the AST-root `evaluate()` virtual at slot **`+0x10`** (`0x19d0c98`), which lands on the AST-node `evaluate` family (4-entry vtables `0x20e6ba8`/`bd8`/`c08`), e.g. `Step::evaluate 0x19daf4c`, which calls `evaluatePredicate 0x19dd36c`. The full page-string→sink chain is now **CONFIRMED static end-to-end** inside the engine (no remaining inferred virtual edge). The audit's open edge is closed.

---

## 7. Evidence table

| Fact | Class | Source / instructions |
|---|---|---|
| 23.6.0 `webkit_wkc` `.lz4` → `40cd225a…`, 34,689,024 B, valid `NRO0` | CONFIRMED | §1.1; decompressed + hashed this task |
| `peer_wkc` c3 byte-identical 23.5.0≡23.6.0 (`c4426f6f…`) | CONFIRMED | §1; SHA-256 match |
| `oss_wkc` c3 byte-identical 23.5.0≡23.6.0 (`59ce5118…`) | CONFIRMED | §1; SHA-256 match |
| Serializer descriptor 23.6.0 `0x2023228 = [0x1b3a195,0x100,0xb7e3bc,1]` | CONFIRMED | §3.1; qword search + read |
| Serializer chain → sink `0x594fe0` (23.6.0) | CONFIRMED | §3.1; BL-edge trace |
| Serializer unchecked null-store `0x59529c` (23.6.0) | CONFIRMED | §3.1; verbatim disasm |
| XPath `evaluatePredicate` 23.6.0 entry `0x19dd36c`, alloc `0x19dd428`, fixed `0x38` | CONFIRMED | §3.2; signature + prologue + disasm |
| XPath initializer `0x19dbc98` stores through `x0` immediately | CONFIRMED | §3.2; verbatim disasm |
| No-memory helper = import thunk, GOT slot `+0x750`, both sinks/builds | CONFIRMED | §3.3; verbatim disasm |
| Allocator = import thunk into byte-identical `oss_wkc` | CONFIRMED | §3.3; verbatim disasm + §1 hash |
| Serializer size `count*16+0x10` computed in 64-bit from 32-bit count → no wrap | CONFIRMED | §3.4; `ubfiz …,#4,#0x20` |
| Success-path writes in-bounds (both sinks) | CONFIRMED | §3.4 |
| Failure-path store = NULL/near-NULL, fixed offset, fixed length | CONFIRMED | §3.1–§3.4 |
| Notifier can return at retail at an affected allocation | NOT TESTED | §3.3, §4 |
| Allocation can be made to fail by a page | NOT TESTED | §4 |
| `XMLSerializer`/`document.evaluate` installed on page global + JS enabled (P1) | UNKNOWN | §4 |
| 23.6.0 internal XPath dispatch `LocationPath→Step→evaluatePredicate` | INFERRED | §3.2, §4 (not re-traced for 23.6.0) |
| 23.6.0 `core_0` serializer exposure | UNKNOWN | §1.2 (not decoded) |
| IN3's reported 23.6.0 serializer addresses | REPORTED→CONFIRMED | §6.2; decoded here |

---

## 8. External-source note (user-supplied repository)

Mid-task the user supplied `https://github.com/KriskoAdam/project-zero-website/tree/main/reports`. Because the task's named inputs IN2/IN3 are not in the local tree, I retrieved (read-only, via a web-fetch subagent) the directory listing and `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` solely to (a) record the genuinely-missing named inputs and (b) cross-check IN3's *reported* 23.6.0 addresses against my independent decode. No secrets, no personal data, and no firmware were transmitted; nothing was written to the repository. IN3's content is treated as prior claims, not as evidence of 23.6.0 bytes — every 23.6.0 fact in §1/§3 is derived from the local decompressed binary. IN3's own 23.6.0 serializer `.lz4`/decompressed hashes match mine (§1.1), and IN3 states its 23.6.0 values were "NOT independently decoded," which this report now supplies.

---

## 9. Unresolved questions / bounded-search limits

1. **Page reachability (P1) and allocation-failure induction** — unresolved; require a controlled, project-owned instrumented runtime (emulator or authorized lab), never physical-console OOM. This is the gate for any impact beyond "conditional static defect."
2. **Retail notifier-return state** — the force-terminate flag and callback-slot values at an affected allocation were not observed; `peer_wkc` being byte-identical fixes the *code* but not the *runtime state*.
3. **In-engine chain fully decoded** — §4A now closes the entire 23.6.0 in-engine chain (binding `0xb80f98` → `XPathExpression::evaluate 0x19d0bd4` → AST-root `+0x10` dispatch `0x19d0c98` → `Step::evaluate 0x19daf4c` → `evaluatePredicate`, predicate-gated). No inferred virtual edge remains inside the engine. (The concrete AST-root type is page-expression-dependent, as intended — all roots share the `+0x10` `evaluate` virtual.)
4. **The other 12 of the 14 listed sites** — only the two primary sinks (serializer + `evaluatePredicate`) were re-verified in 23.6.0. The remaining `Fun*::evaluate` / `LocationPath::evaluate` sites were not individually re-decoded for 23.6.0 (they were never individually enumerated with addresses in the local inputs).
5. **23.6.0 `core_0`** — not decoded (bounded scope); exposure UNKNOWN.

### Exact next validation step

In a project-owned, Nintendo-compatible **instrumented runtime** (emulated or authorized controlled setup — **no** physical-console OOM, **no** uncontrolled allocation failure), set passive observation traces at the 23.6.0 serializer sink `0x594fe0` and the XPath `evaluatePredicate` entry `0x19dd36c`, then from a page issue a benign `XMLSerializer().serializeToString(smallDoc)` and a benign `document.evaluate("//*[1]", …)` with controls (`typeof XMLSerializer`, `typeof document`, `typeof XSLTProcessor`). Observe only whether control reaches those addresses (resolves edge P1 / the internal XPath dispatch). Only if positive, and only under a **controlled deterministic fault-injection harness** at the `0x38` / `count*16+0x10` allocation, passively read the force-terminate flag and callback slot at the moment of failure to determine whether the notifier returns and the unchecked store executes. Both steps are read-only observation; neither induces uncontrolled OOM.

---

## 10. Required-phase status

| Phase | Status | Evidence |
|---|---|---|
| 1 — Read input reports; record missing | **DONE** | §2 (read list + missing list + external retrieval) |
| 2 — Verify artifacts, paths, sizes, SHA-256 | **DONE** | §1 (23.6.0 + 23.5.0 control; lz4 + decompressed; buildinfo label) |
| 3 — Analysis (alloc sites, arithmetic, failure handling, copy-vs-capacity, reachability) | **DONE** for the two primary sinks incl. the in-engine binding→sink reachability (§4A); **PARTIAL** for the full 14-site set, the top `+0xa0` DOM hop, and runtime P1 | §3, §4, §4A, §9 |
| 4 — Verdicts (CLOSED/PARTIAL/UNKNOWN/NOT TESTED/CANDIDATE), negatives stated | **DONE** | §0, §5 |

**Self-review:** every 23.6.0 address was re-derived from the decompressed `40cd225a…` image (not carried over); size arithmetic was checked for the unfavourable (overflow) case as well as the favourable one (§3.4); proven facts, inference, and untested runtime behaviour are separated (§5, §7); no vulnerability or chain is claimed without the missing runtime links being flagged UNKNOWN/NOT TESTED (§4, §9); unavailable inputs are named, not invented (§2).
