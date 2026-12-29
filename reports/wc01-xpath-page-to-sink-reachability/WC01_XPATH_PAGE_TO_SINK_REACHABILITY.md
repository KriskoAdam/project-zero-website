# WC-01 XPath Page-to-Sink Reachability Proof

**Task:** AI TASK 5.0 — WC-01 XPath page-to-sink reachability proof
**Date:** 2026-12-29
**Scope:** Nintendo HOS 23.0.0 and 23.5.0 `BrowserDll` `core_3` `webkit_wkc` / `peer_wkc` evidence (with `core_0` only for separation). Evidence for 23.6.0 is recorded only where the named inputs record it; no XPath conclusion is transferred to 23.6.0 or to any other build.
**Evidence labels used:** VERIFIED (independently byte-checked by this report), REPORTED-CONFIRMED (own disassembly in a named input, not re-derived here), INFERRED, NOT TESTED, UNKNOWN, REFUTED.

---

## 0. Required verdict

**VERDICT: `PATH_NOT_ESTABLISHED`**

This means: the available evidence does not complete a page-to-sink chain for the XPath allocation/null-use sink. It does **not** mean the chain was refuted or shown unreachable. The two decisive edges are missing:

- **Target branch = `UNKNOWN`.** The named input `reports/wc01-vtable-relocation-target-resolution/WC01_VTABLE_RELOCATION_TARGETS.md` is **ABSENT** (checked in the repository tree; see §1). Whether the XPath `+0xa0` virtual dispatch target set contains a function that reaches the candidate allocation/null-use sink is therefore unknown.
- **Page-to-evaluator branch = `UNKNOWN` / NOT ESTABLISHED.** The complete JavaScript-binding-to-XPath-evaluator path (`document.evaluate()` / `XPathExpression.evaluate` → parser/expression tree → affected evaluator) is not established in the named inputs.

What **is** positively verified (static, byte-level, this report): the XPath-related allocation → no-memory-notifier → unchecked-null-use pattern at 23.5.0 `XPath::evaluatePredicate` (`NRO VA 0x19dbe9c`) and at the 23.0.0 candidate (`ELF VMA 0x195bfa4` / `NRO VA 0x195c024`), plus the 23.0.0 `+0xa0` virtual-dispatch instruction at `ELF VMA 0x19ce6bc` / `0x19ce6c4`. The sink is also **conditional** on allocation failure and on the notifier returning; the runtime values of the force-terminate flag and callback slot are NOT TESTED / UNKNOWN.

Why not the other labels:

- **Not `PAGE_TO_SINK_CONFIRMED`:** no evidence links page-controlled XPath input to the sink under ordinary supported operation.
- **Not `STATIC_PATH_ONLY`:** the XPath path is not statically complete; the virtual-dispatch target edge and the page/binding-to-evaluator edge are both missing/UNKNOWN. (`STATIC_PATH_ONLY` describes the separate **serializer** branch in §3.4 only, not the XPath branch.)
- **Not `UNKNOWN` overall:** the sink side, the conditional notifier logic, the candidate caller, and the `+0xa0` dispatch instruction are positively verified; the proof fails on specific identified UNKNOWN edges, listed in §7. The per-edge and per-build sub-verdicts are stated explicitly below.

No crash, denial of service, code execution, privilege escalation, sandbox escape, exploit, or jailbreak is claimed. No console testing or induced allocation failure was performed.

---

## 1. Input accounting and artifact identity

The workspace root (`C:\Users\ryad_\Documents\FreeBuff`) has no `reports/` directory. The exact named reports were retrieved from the repository clone at `.pz_tmp/repo`, branch `origin/main`, commit `398110371e0029623c1e1c7634c239241537e919`, and read as origin/main blobs. No similarly named file was substituted.

### 1.1 Named inputs

| Named input (exact repository path) | Present? | Retrieved from | Size (bytes) | SHA-256 |
|---|---|---|---|---|
| `reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md` | **PRESENT** | `.pz_tmp/repo` `origin/main` | 25,875 | `2516b70ba57c08db83f6fc12f3f676ba77895d5ae308f0ebaf9ba4d9b5981843` |
| `reports/wc01-xpath-virtual-dispatch/WC01_XPATH_VIRTUAL_DISPATCH.md` | **PRESENT** (includes appended corrections dated 2026-12-29) | `.pz_tmp/repo` `origin/main` | 48,569 | `70436d31a2a46a5d619ea9680089a68fd7a3ac89a9c32932fb4d66c470b7d801` |
| `reports/wc01-vtable-relocation-target-resolution/WC01_VTABLE_RELOCATION_TARGETS.md` | **ABSENT** | not in `origin/main` tree; `git log --all -- '*VTABLE_RELOCATION*'` returned no commit | — | — |
| `reports/wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md` | **PRESENT** | `.pz_tmp/repo` `origin/main` | 54,137 | `f1a8fa3a869ee9bb8c9a3ad008100b1dc102cba056a000e279eb57afd3343f63` |

Hashes/sizes were measured locally (`WC01_XPATH_PAGE_TO_SINK_support/inputs.sha256`, `inputs.sizes`) and match the blobs at `origin/main`. The XPath report's appended final correction states that `WC01_PAGE_REACHABILITY_AUDIT.md` is in the project repository and replaces the earlier `UNREACHABLE_IN_SCOPED_EVIDENCE` target-edge verdict with `UNKNOWN`; this report follows that corrected statement.

### 1.2 Underlying artifacts referenced by the inputs (locally available and measured)

All of the following were measured by this report under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch`. They match the sizes and SHA-256 values quoted in the named inputs except where noted.

| Artifact | Build label | Size (bytes) | SHA-256 | Match to inputs |
|---|---|---|---|---|
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.0.0 core_3 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | Matches all three inputs |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.5.0 core_3 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | Matches all three inputs |
| `analysis/nro_unpacked/23.0.0/.../core_3/.../peer_wkc.nro` | 23.0.0 core_3 | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | Matches reachability + serializer inputs |
| `analysis/nro_unpacked/23.5.0/.../core_3/.../peer_wkc.nro` | 23.5.0 core_3 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | Matches reachability + serializer inputs |
| `analysis/webkit_peer/deep/core_3_23.0.0_webkit_wkc.elf` | 23.0.0 core_3 code ELF | 27,926,680 | `7b55e0fe32c9f3c5f802ab4aa24f7507ee15427e5883710537db1f020b3dc996` | Matches XPath input |
| `analysis/webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf` | 23.5.0 core_3 code ELF | 27,934,872 | `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af` | Matches XPath + serializer inputs |
| `analysis/nro_unpacked/23.0.0/.../core_0/.../webkit_wkc.nro` | 23.0.0 core_0 | 19,288,064 | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` | Matches XPath + serializer inputs |
| `analysis/nro_unpacked/23.5.0/.../core_0/.../webkit_wkc.nro` | 23.5.0 core_0 | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | Matches XPath + serializer inputs |
| `BrowserDll/BrowserDll_23.0.0/.../core_3/.../webkit_wkc.nro.lz4` | 23.0.0 core_3 compressed | 16,398,733 | `7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28` | Matches serializer input |
| `BrowserDll/BrowserDll_23.5.0/.../core_3/.../webkit_wkc.nro.lz4` | 23.5.0 core_3 compressed | 16,406,094 | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` | Matches serializer input |
| `BrowserDll/BrowserDll_23.6.0/.../core_3/.../webkit_wkc.nro.lz4` | 23.6.0 core_3 compressed | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | Matches serializer input |
| `BrowserDll/BrowserDll_23.0.0/.../core_0/.../webkit_wkc.nro.lz4` | 23.0.0 core_0 compressed | 9,656,093 | `881e91897b9b12d41b53860c538982fcae4b9019c0b3719a348a0d8e3bfe80f2` | Matches serializer input |
| `BrowserDll/BrowserDll_23.5.0/.../core_0/.../webkit_wkc.nro.lz4` | 23.5.0 core_0 compressed | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` | Matches serializer input |
| `BrowserDll/BrowserDll_23.6.0/.../core_3/.../webkit_wkc.nro` (decompressed) | 23.6.0 core_3 | not decoded here | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | Quoted from serializer input §1.3; **not independently decoded here** |
| `BrowserDll/BrowserDll_23.0.0/buildinfo/buildinfo.dat` | 23.0.0 | 129 | `57598e286250ad84074cb69a3cc300801ff2d4872ff32733afa86d3a1b6b6a03` | Matches XPath input |
| `BrowserDll/BrowserDll_23.5.0/buildinfo/buildinfo.dat` | 23.5.0 | 129 | `d55983cc268291846a48689633b9427e11e6ee16c38b80fe994de9698911d034` | Matches XPath input |
| `BrowserDll/BrowserDll_23.6.0/buildinfo/buildinfo.dat` | 23.6.0 | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` | New measurement (not in inputs) |

Internal build labels (read from `buildinfo.dat`):

- 23.0.0: `revision:55481 platform:NX64 configuration:Release date:2026-08-21 11:50 netfront_3:3.31.11 netfront_0:0.31.2 nup_version:23.0.0`
- 23.5.0: `revision:56238 platform:NX64 configuration:Release date:2026-10-26 22:47 netfront_3:3.31.18 netfront_0:0.31.5 nup_version:23.5.0`
- 23.6.0: `revision:56242 platform:NX64 configuration:Release date:2026-11-25 22:49 netfront_3:3.31.19 netfront_0:0.31.5 nup_version:23.6.0`

**Identity distinction:** the hashes above establish archive/decoded-artifact identity and internal consistency only. They do **not** establish Nintendo signature authenticity, mapping to a signed NCA/CNMT, or installation on any physical console. No signature verification or console attribution was performed.

---

## 2. Address conventions, method, and what was independently verified

### 2.1 Conventions (never mixed; every address below is tagged)

- **NRO VA** — byte offset inside the decompressed `.nro`; header-inclusive, so file offset == NRO VA.
- **ELF VMA** — virtual address inside the code-only analysis ELF; in this ELF, file offset = `0x40 + ELF VMA`.
- **Relation:** `NRO VA = ELF VMA + 0x80`. Verified here: ELF word at `0x19ce674` is `0xd3409fd1` and NRO word at `0x19ce6f4` is `0xd3409fd1`; CFI magic is at ELF `0x19ce670` and NRO `0x19ce6f0`.
- **GOT offset** — `+0x750` inside each image's own GOT (load-time relocation, not pinned in the file itself).

### 2.2 Independent checks performed by this report

Scripts and logs: `WC01_XPATH_PAGE_TO_SINK_support/verify_edges.py`, `dump_region.py`, `verify_edges.log`, `dump_region.log`.

- Re-hashed and size-checked all artifacts in §1.2.
- Decoded instruction words and `BL` targets with a first-party AArch64 decoder at the specific addresses cited below (no external disassembler).
- Scanned the two core_3 ELFs and NROs, and the two 23.0.0 core_3 rodata extracts, for 8-byte little-endian occurrences of `0x19ce674`, `0x195bfa4`, `0x195c024`, `0x19ce6f4` (all zero).
- Counted direct `BL` callers of `0x19ce674` (23.0.0), `0x195bfa4` (23.0.0) and `0x19dbe1c` (23.5.0).
- Verified the 23.5.0 serializer descriptor bytes and the direct-call chain in §3.4, and the key 23.5.0 `peer_wkc` notifier instructions.
- **Not done:** no full re-disassembly of every input instruction; `OSE` dynamic relocation/symbol tables not re-decoded (the GOT→symbol name link is quoted from the serializer input §7A.6); 23.6.0 `.nro.lz4` not decompressed; no 23.5.0 `+0xa0` site list re-scan; no console or emulator execution.

---

## 3. Single evidence graph

Legend for edge type: **DIRECT** = direct `BL` call; **VIRT** = virtual dispatch via vtable slot; **CB** = JavaScript callback / binding; **DATA** = data-flow/load; **SEM** = inferred semantic name. Status: V = VERIFIED by this report; RC = REPORTED-CONFIRMED (own disassembly in a named input); R = REPORTED (statement in a named input, not re-derived); I = INFERRED; U = UNKNOWN.

### 3.1 Graph table (XPath branch first, per build)

| Edge | From → To | Type | Build/core | Address / byte evidence | Class | Status |
|---|---|---|---|---|---|---|
| P1 | Page DOM/JS → web applet JS global (`document.evaluate`, `XPathEvaluator`, `XPathExpression`, `XMLSerializer`) | CB / exposure | all | No runtime observation in any input; reachability audit §4.1 says complete `document.evaluate()` binding path not established; serializer audit §4 item 1 says retail exposure NOT TESTED | NOT TESTED / U | U |
| X1 | Generated `XPathExpression.evaluate` callback → function at `ELF VMA 0x19ce674` | CB + DIRECT (claimed) | 23.0.0 core_3 | Audit §4.1 states callback calls `0x19ce674` and dispatch uses receiver vtable slot `+0xa0`; my scan: `0x19ce674` has exactly two direct `BL` callers: `0xb7e8d8` (`BL` word `0x94393f67`) and `0x19ce530` (`BL` word `0x94000051`). Callback/descriptor address and caller identity at `0xb7e8d8` not recovered | Caller edge R; semantic name "XPathExpression.evaluate callback" I | PARTIAL / U |
| X2 | Function `0x19ce674` → `[x1]` → vtable slot `+0xa0` via CFI stub `0x1060` | VIRT | 23.0.0 core_3 | Verified: `0x19ce670` = `0xe7ffdefe` (CFI magic); `0x19ce674` word `0xd3409fd1` (CRC prologue entry); `0x19ce6ac` `ldr x8,[x1]` (`0xf9400028`); `0x19ce6bc` `ldr x8,[x8,#0xa0]` (`0xf9405108`); `0x19ce6c4` `BL` → ELF `0x1060` | V | V (dispatch shape); target = U |
| X3a | `+0xa0` slot target → candidate target function | VIRT | 23.0.0 core_3 | No 8-byte LE occurrence of `0x19ce674`, `0x195bfa4`, `0x195c024`, or `0x19ce6f4` in ELF230, NRO230, or the two 23.0.0 rodata extracts (0 matches each); relocation-bearing vtable region not among supplied extracts (XPath §3.2 INFERRED). `WC01_VTABLE_RELOCATION_TARGETS.md` absent | U | U |
| X3b | Vtable target branch on 23.5.0 (`+0xa0` slots in XPath region) | VIRT | 23.5.0 core_3 | XPath §4.1 lists 12 shifted VMAs (`0x19cf4dc`, `0x19cf6cc`, `0x19d0598`, `0x19d05cc`, `0x19d0bb8`, `0x19d0c14`, `0x19d547c`, `0x19de244`, `0x19de25c`, `0x19de2c8`, `0x19de2e8`, `0x19de498`) plus 2 SP-based loads; target set not resolved; `0x19ce674` is unrelated code in 23.5.0 (word `0x91004108`; no magic at `0x19ce670`, word `0xf944b908`) | R / U | U |
| X4 | CFI-valid function entry `ELF VMA 0xb631ec` (call site `0xb63244`) → candidate `ELF VMA 0x195bfa4` | DIRECT | 23.0.0 core_3 | Verified: magic `0xe7ffdefe` at `0xb631e8`; entry `0xb631ec` CRC prologue (`0xd3409fd1` … `0xca11a3de` at `0xb63204`); body starts `0xb63208` with `stp x29,x30,[sp,#-0x30]!` (`0xa9bd7bfd`); `0xb63240` `ldr x0,[x0,#0xeb0]` (`0xf9475800`); `0xb63244` `BL` → ELF `0x195bfa4` (`0x9437e358`). Exactly one direct `BL` caller of `0x195bfa4` (`0xb63244`) | V | V |
| X4d | Data-flow at call site: object field `[x0,#0xeb0]` loaded into `x0` before call | DATA | 23.0.0 core_3 | `0xb63240` `ldr x0,[x0,#0xeb0]` verified; semantic type of the `+0xeb0` field (audit §4.1) not identified | V (load) / U (type) | V / U |
| X5 | Candidate `0x195bfa4` internal: alloc `0x38` → no-memory call → unchecked store through saved pointer | DIRECT | 23.0.0 core_3 | Verified: `0x195c010` `mov w0,#0x38` (`0x52800700`); `0x195c014` `BL` → ELF `0x1a9daa0` (`0x940506a3`); `0x195c018` `mov x20,x0`; `0x195c01c` `cbnz x0, 0x195c028` (`0xb5000060`); `0x195c024` `BL` → ELF `0x1a9aa30` (`0x9404fa83`); `0x195c02c` `str w8,[x20]` (`0xb9000288`); `0x195c034` `stp x21,x8,[x20,#8]` | V | V |
| X5s | Semantic identity of `0x195bfa4` as `XPath::evaluatePredicate` | SEM | 23.0.0 core_3 | Audit §3.4 labels it INFERRED (medium confidence); XPath §5.3 says identity NOT ESTABLISHED; 23.0.0 symbol column is `UNRESOLVED` (XPath §4.3/§10.3) | I | I |
| X6 | 23.5.0 `XPath::evaluatePredicate` (`ELF 0x19dbe1c` / `NRO 0x19dbe9c`): alloc `0x38` → no-memory call → unchecked use | DIRECT | 23.5.0 core_3 | Verified: magic at `0x19dbe18`; entry `0x19dbe1c`; `0x19dbed8` `mov w0,#0x38`; `0x19dbee0` `BL` → ELF `0x1a9fdb0` (NRO `0x1a9fe30`); `0x19dbee8` `cbnz`; `0x19dbeec` `mov w0,#0x38`; `0x19dbef0` `BL` → ELF `0x1a9cd10` (NRO `0x1a9cd90`); `0x19dbef8` `mov x0,x19`; `0x19dbefc` `BL` → ELF `0x19da748` (NRO `0x19da7c8`); serializer §7A.3 shows callee stores via `str xzr,[x0,#0x10]` at ELF `0x19da7d4` | V | V |
| X6c | Internal XPath callers → `0x19dbe1c` | DIRECT | 23.5.0 core_3 | Verified: exactly 22 direct `BL` callers, all inside `[0x19c0000,0x19e0000)`; semantic internal chain `LocationPath::evaluate → Step::evaluate → evaluatePredicate` quoted from audit §3.1 (from FINAL §3.3 / SUMMARY §14.3), names not re-derived here | V (count) / R (names) | V / R |
| X7 | No-memory import stub `NRO 0x1a9cd90` → GOT `+0x750` → `wkcMemoryNotifyNoMemoryPeer` (`peer_wkc NRO 0xc2bc`) | DIRECT import / relocation | 23.5.0 core_3 (23.0.0/23.6.0 per serializer) | Serializer audit §7A.6 (own dynamic-relocation parse): `R_AARCH64_JUMP_SLOT` r_offset `0x20f3750`/`0x20f6750`/`0x20f7750` → dynsym idx 224 `wkcMemoryNotifyNoMemoryPeer`; peer export `st_value 0xc2bc`, size `0xe4`. Not independently re-decoded here; 23.0.0 stub `0x1a9aab0`, 23.6.0 `0x1a9e260` | RC | RC |
| X8 | Notifier `peer_wkc NRO 0xc2bc` branch logic (flag `0x11e864`, callbacks slot `0xf15b0`) | DIRECT / branch | 23.5.0 core_3 | Verified key words: entry `0xc2bc` CFI prologue `0xd3409fd1`; `0xc2e8` `adrp`; `0xc2ec` `ldr w8,[x8,#0x864]`; `0xc2f0` `cbz`; `0xc31c` `b`; `0xc338` `ldr x1,[x8,#0x5b0]`; `0xc33c` `cbz`; `0xc370` `b` to thunk `0x11dc`; `0xc39c` `ret`. Branch-outcome semantics (clear flag + null slot → return; flag set → termination `0x198a0`; non-null slot → CFI callback) quoted from serializer §7A.1. Setter `0xc244`, flag setter `0x134d0`, flag clear `0x12754` quoted from §7A.2 (not re-verified here) | V (bytes) / RC (semantics) | V / RC |

### 3.2 Direct-call, virtual-call, callback, and inferred-name separation

- **Direct calls (verified):** `0xb63244 → 0x195bfa4` (23.0.0); `0xb7e8d8 → 0x19ce674` and `0x19ce530 → 0x19ce674` (23.0.0); `0x19ce6c4 → 0x1060` (CFI stub, 23.0.0); 22 callers → `0x19dbe1c` (23.5.0); the internal alloc/notifier/post-use calls in `0x195bfa4` and `0x19dbe1c`; the 23.5.0 serializer chain in §3.4.
- **Virtual call (verified at instruction only):** `0x19ce6bc` loads `[vtable+0xa0]` from receiver `x1`; `0x19ce6c4` dispatches via CFI stub `0x1060` (which requires `[target-4] == 0xe7ffdefe`, else `udf #0xdead`). The concrete target is UNKNOWN.
- **Callbacks / bindings:** the `XPathExpression.evaluate` callback-to-`0x19ce674` edge is a statement in the reachability audit §4.1; no descriptor or callback address for it is in scope. The serializer binding descriptor at `NRO 0x2022228` (23.5.0) and `NRO 0x201e228` (23.0.0) was byte-verified here.
- **Inferred semantic names (not proven):** "XPathExpression.evaluate callback", "candidate direct caller", "XPath::evaluatePredicate" for the 23.0.0 candidate, "LocationPath::evaluate → Step::evaluate → evaluatePredicate", and the notifier name mapping before serializer §7A.6.

### 3.4 Alternative/parallel branch: serializer (separate sink, not XPath)

The serializer path was verified here for 23.5.0 core_3 and shows a **complete direct-call static chain** to a different sink (`MarkupAccumulator::serializeNodesWithNamespaces`):

- Descriptor at `NRO 0x2022228`: `[0x1b39195, 0x100, 0xb7d290, 0x1]`; string at `0x1b39195` = `"serializeToString"`; flags `0x100`; callback `NRO 0xb7d290` (VERIFIED).
- Direct chain: callback `0xb7d290` → `BL` at `0xb7d36c` → `NRO 0x19cf3d0`; `BL` at `0x19cf434` → `NRO 0x593e6c`; `BL` at `0x593ea4` → `NRO 0x593f0c` (sink); self-recursive `BL` at `0x594394` → `NRO 0x593f0c` (VERIFIED).
- Sink guards/allocation: `0x593f28` `sub sp,sp,#0x90`; `0x593f5c` `mov w0,#0x4000`; `0x593f68` `BL` → `NRO 0x1a9cb10` (stack-headroom check); heap allocation at `0x5941a0`–`0x5941c0` (`capacity*16+0x10`, allocation `BL` → `NRO 0x1a9fe60`, no-memory `BL` → `NRO 0x1a9cd90` at `0x5941c0`); stores through `x23` at `0x5941c8` (`0x290066ff`) and `0x5941d0` (VERIFIED).
- 23.0.0 core_3 descriptor `NRO 0x201e228`: `[0x1b362ee, 0x100, 0xb7bbd0, 0x1]`, name `"serializeToString"` (VERIFIED). 23.6.0 core_3 descriptor `NRO 0x2023228`, callback `0xb7e3bc`, sink `NRO 0x594fe0`, heap null-use `NRO 0x59527c`: quoted from serializer §2/§3.2/§7A.4(b) (NOT independently decoded here; 23.6.0 lz4 archive hash verified only).

This branch does not establish XPath reachability. Its own page reachability is PARTIAL in the serializer audit (static binding present; retail exposure of `XMLSerializer` on the applet global NOT TESTED; actual allocation failure NOT TESTED). `core_0` has no serializer descriptor found by the input's scan (NOT re-verified here).

---

## 4. Page control and selection under ordinary supported operation

### 4.1 Does the page control the relevant XPath expression?

- **Architectural expectation:** an XPath expression string passed to `document.evaluate()` / `XPathEvaluator.createExpression()` / `XPathExpression.evaluate()` is page-supplied. The reachability audit §4.1 says the generated `XPathExpression.evaluate` callback calls `ELF VMA 0x19ce674`, whose dispatch uses the expression object's vtable slot `+0xa0` (23.0.0 address).
- **Not established in this evidence chain:**
  - No descriptor/callback address or registration record for the XPath binding is recovered in the named inputs; the two direct `BL` callers of `0x19ce674` (`0xb7e8d8`, `0x19ce530`) are byte-verified, but the identity of `0xb7e8d8` as the generated `XPathExpression.evaluate` callback is a statement in the audit, not independently resolved (XPath §6.2: caller identity at `0xb7e8...` not resolved).
  - The audit §4.1 states the complete JavaScript binding path from `document.evaluate()` to the affected evaluator was **not established**, and XPath §6.2/§6.3 says the connection from `document.evaluate()` / `XPathEvaluator.createExpression()` through the WebCore XPath parser and expression tree to the `+0xa0` sites is **NOT ESTABLISHED**; prior records say "JavaScript binding and parser handoff not recovered" (UNKNOWN).
  - Retail exposure of the XPath API on the web applet global is NOT TESTED (no runtime log).
  - In 23.5.0 the 23.0.0 `0x19ce674` address is unrelated code (`add x8,x8,#0x10`, word `0x91004108`), so the 23.0.0 callback→dispatch edge cannot be carried to 23.5.0. For 23.5.0 the 12 `+0xa0` dispatch sites have target sets UNKNOWN and no page-to-parser handoff is established.
- **Result:** page control of the expression string is architecturally expected but **UNKNOWN / NOT ESTABLISHED** as a verified edge to the affected evaluator in both builds. The page's control over the expression does not by itself select `XPath::evaluatePredicate` in 23.5.0 or the 23.0.0 candidate.

### 4.2 Is the target selected under ordinary supported operation?

- **23.0.0 candidate (ELF `0x195bfa4` / NRO `0x195c024`):** the only entering direct edge is `BL` at `0xb63244` from the CFI-valid function at `0xb631ec`. Whether any `+0xa0` vtable slot selects that function (or any path into it) is **UNKNOWN**. Even if it were selected, the null-use is conditional: `cbnz x0, 0x195c028` skips the no-memory call when the `0x38` allocation succeeds; the unchecked store at `0x195c02c` is reached on both paths, but the pointer is null only on the failure path. Under ordinary successful allocation the pointer is non-null and no null-use occurs.
- **23.5.0 `XPath::evaluatePredicate` (NRO `0x19dbe9c`):** reached by 22 direct `BL` callers inside the XPath region (verified). If reached, the `0x38` allocation happens; on success `cbnz` skips the notifier. The null-use requires (i) allocator returns null and (ii) notifier returns (force-terminate flag `0x11e864` clear AND callback slot `0xf15b0` null, or the callback returns) — serializer §7A.1. No ordinary-operation evidence shows those conditions hold; retail flag/slot values and allocator-null behavior are NOT TESTED / UNKNOWN (reachability audit §5).
- **Result:** the sink is **not established as selected under ordinary supported operation**. No evidence shows a page can cause the allocation to fail or the notifier to return at the relevant moment.

---

## 5. Guards, feature flags, null checks, error paths, and alternative dispatch targets

| Element | Evidence | Bearing on reachability |
|---|---|---|
| Allocation-success skip (`cbnz`) | 23.0.0 `0x195c01c`; 23.5.0 `0x19dbee8` (`0xb5000060`, skip to `0x19dbef4`); serializer `0x5941b8` | Normal successful allocation bypasses the no-memory call; sink null-use only on allocation failure |
| No-memory notifier force-terminate flag `0x11e864` | `peer_wkc NRO 0xc2bc`; `0xc2ec` load, `0xc2f0` `cbz` (verified); branch to termination `0x198a0` at `0xc31c` (semantics RC serializer §7A.1) | Flag set → termination path, notifier does not return; flag clear → continues. Sticky OR setter `0x134d0`, clear at thread init `0x12754` (RC serializer §7A.2). Runtime value NOT TESTED |
| No-memory callback slot `0xf15b0` | `0xc338` load, `0xc33c` `cbz` (verified); null → return at `0xc39c`; non-null → CFI thunk `b 0x11dc` (`0xc370`), callback return resumes caller; setter `0xc244` (RC serializer §7A.2) | Slot null + flag clear → notifier returns → null-use exposed. BSS-initial zero only initial state; final retail value UNKNOWN; no direct setter caller found in inspected WebKit cores (audit §5) |
| CFI validation of indirect targets | Stub at `ELF 0x1060` checks `0xe7ffdefe` at `[x8-4]`, else `udf #0xdead` (XPath §3.1; dispatch target verified `BL → 0x1060` at `0x19ce6c4`) | Any `+0xa0` vtable target must be a CFI-valid entry. The function containing call site `0xb63244` has valid entry `0xb631ec` (magic at `0xb631e8`); `0xb63208` is in-body (word `0xa9bd7bfd`) and has `0xca11a3de` at `0xb63204`, so it cannot itself be a CFI-approved indirect target |
| `core_3` vs `core_0` build split | core_3 = `cfi_nncfi`; core_0 = `cfi_nocfi` (XPath §8); serializer §7A.5 sweep: 3181 signature hits in each core_3 hash, 0 in both core_0 images; serializer descriptor not found in core_0 (RC) | CFI and WC-01 evidence apply to core_3 only; core_0 not merged |
| Serializer stack-headroom guard | `0x593f5c` `mov w0,#0x4000`; `0x593f68` `BL → NRO 0x1a9cb10`; `0x593f6c` `tbz` (verified instruction; semantics RC serializer §7A.4(a)) | 16 KB headroom check each recursion level; tempers stack-exhaustion framing for serializer; not on XPath path |
| Error/termination paths | Notifier flag-set tail branch `0x198a0`; callback non-null dispatch `0x11dc` (RC); serializer handler `0x1a9cb20` on low headroom (RC) | Prevent the notifier from returning (termination) or divert recursion (serializer); runtime behavior NOT TESTED |
| `core_0`/serializer negative scan | Serializer §3.3/§7A.5 (R): no `serializeToString` descriptor, 0 signature hits, symbol strings absent | Negative scan is not proof of absence of alternate exposure paths (serializer §3.3) |
| Alternative dispatch targets | 23.5.0: 12 shifted `+0xa0` XPath-region sites + 2 SP-based loads (XPath §4.1, R); 23.0.0: 14 listed loads of which 12 `[x8,#0xa0]`/object-form + 2 SP-based (XPath §4.1, R); 22 direct callers of 23.5.0 `evaluatePredicate` (V count); 14-function WC-01 set (audit §3.3, R); serializer direct chain (V, §3.4); XSLT/XML alternative not established (audit §4.1) | All `+0xa0` target sets are UNKNOWN because the relocation-bearing vtable region is not in the scanned extracts; reachability through any alternative is not established |
| Page-controlled quantities | XPath expression drives evaluator/parser state if the page reaches it; serializer: DOM subtree controls `capacity = max(count,8)` and recursion depth (serializer §4 item 3, §7A.4) | Page control of the *expression* is not shown to control the allocator failure or notifier state that gate the null-use |

---

## 6. Reconciliation of 23.0.0 / 23.5.0 / 23.6.0 / core_0 (no transfer)

| Build / core | XPath page-to-sink evidence | Status |
|---|---|---|
| **23.0.0 core_3** (`dc479958…`) | `+0xa0` dispatch function at ELF `0x19ce674` is CFI-valid (magic `0x19ce670`), loads `[x1]` → `[+0xa0]` at `0x19ce6bc`, CFI `BL` at `0x19ce6c4`; two direct callers `0xb7e8d8`, `0x19ce530`. Candidate sink shape at ELF `0x195bfa4` / NRO `0x195c024` (identity as `XPath::evaluatePredicate` INFERRED medium, not confirmed); single direct caller function entry ELF `0xb631ec` (call site `0xb63244`, `ldr x0,[x0,#0xeb0]` at `0xb63240`). `+0xa0` slot → target: no pointer in scanned files; relocation region absent; target UNKNOWN. Page/binding handoff to `0x19ce674` not established (callback address absent) | Sink V; candidate caller V; **page→sink PATH NOT ESTABLISHED**; target edge U |
| **23.5.0 core_3** (`fb7d856a…`) | `XPath::evaluatePredicate` at ELF `0x19dbe1c` / NRO `0x19dbe9c` has verified alloc `0x38` → no-memory `BL` (NRO `0x1a9cd90`) → unchecked use (`BL → NRO 0x19da7c8`) and 22 direct callers inside XPath. `0x19ce674` is unrelated code (drift). 12 shifted `+0xa0` sites; targets UNKNOWN. Complete JS-binding-to-evaluator path NOT ESTABLISHED (audit §4.1/§4.2, XPath §6.2/§6.3). Page-to-sink **PATH NOT ESTABLISHED** | Sink V; callers V; target + page edges U |
| **23.6.0 core_3** (`lz4 95b7ef5f…`; decompressed `40cd225a…` quoted) | No XPath evidence in the named inputs (no 23.6.0 XPath analysis). Serializer input records (R / RC) that the serializer binding→recursive-sink direct chain and the serializer heap null-use at NRO `0x59527c` persist in 23.6.0 core_3; only 23.6.0 lz4 archive hash verified here. 23.6.0 `peer_wkc` notifier not disassembled (serializer §6/§7A.6) | XPath 23.6.0 = **UNKNOWN**; no XPath or notifier conclusion transferred to 23.6.0 |
| **23.0.0 / 23.5.0 core_0** (`402ab635…` / `75e12c89…`) | Different build (`cfi_nocfi`, ~19.3 MB); no serializer descriptor found; 0 WC-01 signature hits per serializer §7A.5 (R). No core_0 XPath sink or dispatch analysis in inputs | Not merged; XPath core_0 = UNKNOWN |

**Reconciliation notes:**

1. The 23.0.0 and 23.5.0 `+0xa0` sites are at different VMAs; no address or function identity is carried between builds. The 23.0.0 candidate `0x195bfa4` has zero direct `BL` callers at the corresponding 23.5.0 address (`0x195bfa4` is unrelated mid-function code per XPath §5.4; not re-verified here).
2. 23.5.0 `evaluatePredicate` (named) is reached by direct calls from XPath functions, not through a `+0xa0` dispatch (XPath §4.3, §10.3). The 23.0.0 candidate is a different-address structural analogue whose XPath identity is only INFERRED. These two facts do not combine into a proven path.
3. The serializer audit's statement that the reachability audit's serializer incompleteness is REFUTED for core_3 is consistent with our 23.5.0 byte verification (§3.4). It concerns the serializer sink only.

---

## 7. Missing edges, input discrepancies, and exact data needed

| ID | Missing edge / item | Status | Exact binary, report, or runtime log needed |
|---|---|---|---|
| M1 | Target branch: `+0xa0` vtable slot target set (23.0.0 core_3; and 23.5.0 core_3 `+0xa0` sites) | **UNKNOWN** (named input absent) | `reports/wc01-vtable-relocation-target-resolution/WC01_VTABLE_RELOCATION_TARGETS.md` with relocation-applied vtable mapping for 23.0.0 core_3 `webkit_wkc.nro` SHA-256 `dc479958…92db9a` (ELF `7b55e0fe…`) and 23.5.0 core_3 `webkit_wkc.nro` `fb7d856a…b13892` (ELF `e1fb4201…`), giving for each vtable whose slot `+0xa0` is dispatched (23.0.0 at ELF `0x19ce6bc`; 23.5.0 at the 12 shifted VMAs + any other XPath-region sites) the resolved target(s); or the NRO relocation table / relocated `.data.rel.ro` image. Check whether any target equals CFI-valid entry `ELF 0xb631ec` (23.0.0 caller function) or any function reaching 23.5.0 `XPath::evaluatePredicate` (`ELF 0x19dbe1c`) |
| M2 | Page/JS → XPath binding → parser/evaluator handoff and retail exposure | **UNKNOWN** | The core_3 23.0.0 (`dc479958…`) and 23.5.0 (`fb7d856a…`) `webkit_wkc.nro` JS method descriptor/registration for `document.evaluate`, `XPathEvaluator.createExpression`, `XPathExpression.evaluate` (name pointer, flags, callback address) and the callback→parser→expression-tree→evaluator call path; plus a runtime log (benign) showing the retail web applet exposes these APIs on its JS global |
| M3 | Runtime notifier state and allocator-null outcome at an affected allocation | **NOT TESTED / UNKNOWN** | Passive runtime log (project-owned instrumented setup only) of force-terminate flag `peer_wkc NRO 0x11e864` and callback slot `NRO 0xf15b0` at the affected allocation, plus observation of whether the allocator returns null and whether the notifier returns (`0xc39c`) |
| M4 | Identity of `ELF 0x195bfa4` (23.0.0) as `XPath::evaluatePredicate` | **INFERRED** (medium confidence per audit) | 23.0.0 symbol/type information or signature-matching analysis beyond the current TSV (`UNRESOLVED` for 23.0.0), or a runtime trace linking the callback/parser to this function |
| M5 | Semantic type and origin of object field `[x0,#0xeb0]` read at `ELF 0xb63240` | **UNKNOWN** | Class layout / RTTI / type information for the object passed to the caller function at `0xb631ec`, or runtime trace of the receiver type at `+0xa0` dispatch and at `0xb63240` |
| M6 | 23.6.0 XPath evidence and 23.6.0 `peer_wkc` notifier | **UNKNOWN** | 23.6.0 core_3 `webkit_wkc.nro` SHA-256 `40cd225a…40f3` XPath dispatch/sink analysis and 23.6.0 `peer_wkc` (`BrowserDll_23.6.0/.../peer_wkc.nro.lz4`) notifier disassembly; not present in named inputs |
| M7 | XPath-region `+0xa0` site list and caller names for 23.5.0 / 23.0.0 | REPORTED only | Re-scan of 23.5.0 ELF for `ldr xT,[xN,#0xa0]` + CFI dispatch (XPath §4.1 list quoted), and symbol/type mapping for the 22 callers of `0x19dbe1c` |

### 7.1 Discrepancies found between the inputs and the local bytes

1. **`0xb63208` / function entry (XPath input §5.1 vs bytes).** XPath §5.1 says the four CRC words sit at `0xb63200..0xb6320c`, that `ret` is at `0xb63210`, and that the caller function "begins at `0xb63150`". The actual bytes (`dump_region.log`) are: `0xb631e8` = `0xe7ffdefe` (CFI magic); **entry `0xb631ec`** = `0xd3409fd1` followed by the CRC prologue through `0xb63204` = `0xca11a3de`; `0xb63208` = `0xa9bd7bfd` (`stp x29,x30,[sp,#-0x30]!`), `0xb6320c` = `0xf9000bf5`, `0xb63210` = `0xa9024ff4` (not `ret`); the call site `0xb63244` is inside this function. The same four CRC words also appear at `0xb63140..0xb6314c` before the plain sequence at `0xb63150`. **Correction used in this report:** the CFI-valid entry of the function containing `0xb63244` is `ELF 0xb631ec`; `0xb63208` is in-body and cannot be a CFI-approved indirect target (its `[entry-4]` is `0xca11a3de`). The audit's call-site address `0xb63244` (= NRO `0xb632c4`) is confirmed; its label "direct caller at ELF 0x0b63208" is imprecise for CFI-target purposes.
2. **`evaluatePredicate` NRO address (XPath input §4.3 vs bytes).** XPath §4.3 says "NRO `0x19dbf1c` / ELF `0x19dbe1c`". With `NRO = ELF + 0x80`, the entry is `NRO 0x19dbe9c` (verified: CFI magic at NRO `0x19dbe98..9b` = `fedeffe7`). The reachability audit §3.1 and serializer §7A.3 use `0x19dbe9c`. The `0x19dbf1c` in §4.3 is a +0x100 transcription error.
3. **Serializer binding (reachability input §4.2 vs serializer input §0/§3 and local bytes).** Reachability §4.2 says the serializer page edge is incomplete with no resolving edge; serializer §0 REFUTES this for core_3. Our 23.5.0/23.0.0 descriptor and 23.5.0 direct-chain checks (§3.4) support the serializer input for core_3. The serializer sink is separate from the XPath sink.
4. **XPath target-edge label.** XPath §10.2's `UNREACHABLE_IN_SCOPED_EVIDENCE` is superseded by the appended 2026-12-29 final correction: the zero-match scan does not cover the relocation-bearing vtable region, so the `+0xa0` target is `UNKNOWN`. This report uses `UNKNOWN`.
5. **23.6.0 decompressed hash.** `40cd225a…40f3` is quoted from serializer §1.3; only the `.nro.lz4` archive hash (`95b7ef5f…`) was re-measured here. Not independently decoded.

---

## 8. Benign validation plan (proposed only — NOT executed)

Static evidence is insufficient for the page→sink chain. The smallest next step is static; runtime steps are gated and benign-only.

**Step A (static, no execution) — resolve the target set.**
1. Obtain the exact NROs by SHA-256: 23.0.0 core_3 `webkit_wkc.nro` `dc479958…92db9a`; 23.5.0 core_3 `webkit_wkc.nro` `fb7d856a…b13892` (and 23.5.0 `peer_wkc.nro` `c4426f6f…168e8a` if re-checking the notifier).
2. Parse the MOD0/dynamic table, apply `R_AARCH64_RELATIVE`/`JUMP_SLOT` relocations in memory only, reconstruct vtables, and read slot `+0xa0` for every vtable. For 23.0.0 record whether any target equals CFI-valid entry `ELF 0xb631ec` (or any function whose direct `BL` graph reaches `0x195bfa4`). For 23.5.0 record all `+0xa0` targets and whether any reaches `ELF 0x19dbe1c` via the verified direct caller set.
3. Verify CFI validity (`[target-4] == 0xe7ffdefe`) for each target; record the resulting target set and hash of the relocated rodata region.
4. **Stop and mark UNKNOWN** if the dynamic segment is absent/malformed, relocation types are outside what can be resolved from the file, or the task would require running/loading a Nintendo-signed binary.

**Step B (static) — resolve the page/JS binding edge.**
Locate the descriptor/registration records for `XPathExpression.evaluate` / `document.evaluate` in the same core_3 NROs and trace the callback to the parser/expression tree to `0x19ce674` (23.0.0) or to the 22 verified callers of `0x19dbe1c` (23.5.0). If no direct path exists, record UNKNOWN or a guard; do not substitute analogy from the serializer path.

**Step C (controlled runtime, only if A/B are insufficient or positive) — reachability observation, no fault induction.**
In a controlled project-owned instrumented setup (emulated/authorized, not a retail console), set passive read-only breakpoints at the callback, the `+0xa0` dispatch (23.0.0 ELF `0x19ce6c4`) and the sink entry, then run benign `document.evaluate('//*[1]')` and benign `new XMLSerializer().serializeToString(node)` on a tiny DOM. Observe only whether control reaches the addresses; do not induce allocation failure or OOM on any console. If Step A is positive, a further controlled allocator-failure harness (project-owned only) could passively read flag `0x11e864`/slot `0xf15b0` at the allocation; that is out of scope here and not executed.

**Stop rules:** stop and report UNKNOWN if the exact build cannot be identified by hash, if decryption/keys/firmware acquisition is required, or if the step would require destructive or retail-console OOM testing. **None of Steps A–C was executed by this report.**

---

## 9. Evidence ledger

**VERIFIED (independently byte-checked in this report):**
- Input file hashes/sizes (§1.1) and all available binary hashes/sizes (§1.2), including all three core_3 NRO hashes and both peer NRO hashes, the two core_3 ELFs, the core_0 NROs, the five `webkit_wkc.nro.lz4` archives, and `buildinfo.dat` for 23.0.0/23.5.0 (the 23.6.0 `buildinfo.dat` hash is a new measurement).
- 23.0.0: `0x19ce674` CFI entry (magic `0x19ce670`), `+0xa0` load at `0x19ce6bc`, CFI `BL → 0x1060` at `0x19ce6c4`; direct callers `0xb7e8d8`, `0x19ce530`; `0x195bfa4` CFI entry (magic `0x195bfa0`) and sink instructions (`0x195c010`–`0x195c034`); single direct caller function entry `0xb631ec` (magic `0xb631e8`), call site `0xb63244` (`BL → 0x195bfa4`), `ldr x0,[x0,#0xeb0]` at `0xb63240`; `0xb63208` is in-body prologue, not a function head.
- 23.0.0/23.5.0 drift: `0x19ce674` word `0x91004108` in 23.5.0 with no CFI magic at `0x19ce670`.
- 23.5.0: `0x19dbe1c` CFI entry (magic `0x19dbe18`), sink instructions (`0x19dbed8`–`0x19dbefc`), 22 direct callers all inside `[0x19c0000,0x19e0000)`.
- Zero 8-byte LE matches for `0x19ce674`, `0x195bfa4`, `0x195c024`, `0x19ce6f4` in ELF230, ELF235, NRO230, NRO235, and both 23.0.0 core_3 rodata extracts.
- 23.5.0 serializer descriptor at `0x2022228` and direct chain (`0xb7d290` → `0x19cf3d0` → `0x593e6c` → `0x593f0c`; self-recursion at `0x594394`; stack guard/alloc/store words at `0x593f28`, `0x593f5c`, `0x593f68`, `0x5941a0`–`0x5941d0`); 23.0.0 descriptor at `0x201e228`.
- 23.5.0 `peer_wkc` notifier key words (`0xc2ec`, `0xc2f0`, `0xc31c`, `0xc338`, `0xc33c`, `0xc370`, `0xc39c`).

**REPORTED-CONFIRMED (own disassembly in a named input; not re-derived here):**
- GOT `+0x750` → `wkcMemoryNotifyNoMemoryPeer` (`dynsym` idx 224) → `peer_wkc NRO 0xc2bc`, size `0xe4`, per core_3 hash (serializer §7A.6); notifier branch semantics and setter/flag-writer addresses (serializer §7A.1–§7A.2); serializer 23.0.0/23.6.0 chain and 23.6.0 heap null-use (serializer §3.2, §7A.4(b)); 3181 signature hits in each core_3 hash and 0 in core_0 (serializer §7A.5); initializer store `str xzr,[x0,#0x10]` at ELF `0x19da7d4` (serializer §7A.3); 23.5.0 12 shifted `+0xa0` VMAs (XPath §4.1); internal chain names `LocationPath → Step → evaluatePredicate` and the 14-function set (audit §3.1/§3.3 from FINAL/SUMMARY); XPath call-sequence claim that the generated `XPathExpression.evaluate` callback calls ELF `0x19ce674` (audit §4.1).

**INFERRED:** 23.0.0 `0x195bfa4` = `XPath::evaluatePredicate` (audit §3.4, medium confidence; unconfirmed); supplied rodata extracts lack the relocation-bearing vtable region (XPath §3.2); `+0xeb0` field belongs to a large host object (audit §4.1/XPath §6.1, not proven); CFI callback interpretation of the notifier branch.

**NOT TESTED:** retail JS exposure of XPath APIs/`XMLSerializer`; behavioral execution of any function; force-terminate flag `0x11e864` and callback slot `0xf15b0` values at allocation; allocator null-return under pressure; notifier return in retail; any crash/DoS; any physical-console behavior; 23.6.0 XPath behavior.

**UNKNOWN:** `+0xa0` vtable target sets (both builds); whether any `+0xa0` slot resolves to the 23.0.0 caller function `0xb631ec` or to a function reaching `0x195bfa4` / 23.5.0 `evaluatePredicate`; page-controlled handoff from JS binding/parser to the affected evaluator; 23.6.0 XPath; `core_0` XPath; identity/semantics of the `+0xeb0` field.

**REFUTED / CORRECTED:** XPath §10.2 `UNREACHABLE_IN_SCOPED_EVIDENCE` for the `+0xa0 → 0x195bfa4` edge (superseded to UNKNOWN by the appended correction; zero-match scan cannot cover relocated vtables); XPath §5.1 CRC-word/`ret` positions and `0xb63150` caller start (actual CFI entry `0xb631ec`, `0xb63208` in-body); XPath §4.3 NRO `0x19dbf1c` (actual `0x19dbe9c`); reachability §4.2 serializer edge incompleteness for core_3 (serializer input); the earlier `0x19ce674`-is-the-vtable-load claim (it is the entry; load at `0x19ce6bc`, XPath §2.4).

**Counter-evidence / limits on any reachability claim:** the 23.0.0 candidate has only one direct caller and is not CFI-reachable via `0xb63208`; the 23.5.0 `evaluatePredicate` is reached by direct in-XPath calls, not via `+0xa0`; the null-use requires allocation failure and notifier return; successful allocation branches around the notifier; the notifier terminates if the force flag is set; CFI traps invalid indirect targets; serializer recursion is stack-guarded; core_0 shows no WC-01 signature hits; no console probe records are present in the named inputs (the reachability audit §1 records `wc01-console-probe-completion` and shutdown reports as absent from its tree; they are not part of this task's named inputs either).

---

## 10. Plain-language summary

The browser code in the 23.5.0 build has a real static bug pattern in the XPath code: allocate `0x38` bytes; if that fails, call the "no memory" helper; if the helper returns, keep using the pointer that may be null. The bytes confirm this at `XPath::evaluatePredicate` (`NRO 0x19dbe9c`), and the helper (`peer_wkc NRO 0xc2bc`) can return only when the force-terminate flag is clear and the memory-callback slot is null. A similar pattern exists in 23.0.0 at `ELF 0x195bfa4` (`NRO 0x195c024`), reached directly from one call site (`0xb63244`) inside a larger function.

What we cannot show is a path from a web page to that code. The 23.0.0 virtual-call site (`ELF 0x19ce674`, slot `+0xa0`) has a call target that is stored in a part of the binary (the relocated vtable data) that the reports in scope did not resolve, and the report named for that resolution (`WC01_VTABLE_RELOCATION_TARGETS.md`) is missing. The JavaScript-to-XPath-parser handoff is also not recovered. In 23.5.0 the same address is different code, and the XPath function is called directly from 22 XPath callers, not through a proven page-controlled path. So the static sink is real, the page-to-sink chain is not established, and none of it was run on a console. Verdict: **PATH_NOT_ESTABLISHED**, with the missing target and page-binding edges marked **UNKNOWN**.

---

## 11. Self-review (required)

### 11.1 Point-by-point checklist against the original prompt

| # | Requirement / scope limit / input | Status | Evidence |
|---|---|---|---|
| 1 | Build a single evidence graph from page input and JS API exposure through XPath parsing/evaluation, virtual dispatch, candidate target and allocation/use site | **DONE** | §3.1 graph table edges P1, X1–X8, plus §3.4 serializer branch; §3.2 type separation |
| 2 | Verify each call edge and data-flow edge independently; distinguish direct calls, virtual calls, callbacks, inferred semantic names | **DONE** | §3.1 per-edge status; §3.2; byte checks in `verify_edges.log`; semantic names labeled I/R |
| 3 | Establish whether the page controls the XPath expression and whether the target is selected under ordinary supported operation | **DONE (answer: not established / not ordinary)** | §4.1 (control UNKNOWN/not established), §4.2 (conditional on allocation failure + notifier return; `cbnz` skips on success) |
| 4 | Identify guards, feature flags, null checks, error paths, alternative dispatch targets | **DONE** | §5 table: `cbnz`, flag `0x11e864`, slot `0xf15b0`, CFI `0x1060`/`0xe7ffdefe`, core_0/core_3 split, serializer stack guard, notifier termination/callback paths, 12 `+0xa0` sites, 22 callers, serializer branch |
| 5 | Reconcile 23.0.0/23.5.0 evidence without transferring to 23.6.0 or another build | **DONE** | §6 per-build table; drift at `0x19ce674` verified; 23.6.0 XPath marked UNKNOWN; core_0 separated |
| 6 | If any edge is absent, mark it UNKNOWN and specify exact binary/runtime log needed; no analogy filling | **DONE** | §7 M1–M7 table (hashes, addresses, report/runtime log named); §7.1 discrepancies listed |
| 7 | Propose a benign validation plan only if static evidence is insufficient; do not execute it | **DONE** | §8 Steps A–C, stop rules, explicitly not executed |
| R1 | Required verdict one of the four | **DONE** | §0 `PATH_NOT_ESTABLISHED`; target branch UNKNOWN; per-build sub-verdicts in §6 |
| R2 | No OOM induction, crash claims, exploit development or console testing | **DONE** | §0, §8, §10; no such work performed |
| Rule | Work only from exact named reports/artifacts; absent input stops branch and is UNKNOWN, no substitution | **DONE** | §1.1 (three present at exact paths; `WC01_VTABLE_RELOCATION_TARGETS.md` ABSENT → target branch UNKNOWN); §7 |
| Rule | Record artifact filename, build label, byte size and SHA-256 when available; separate archive identity / internal build / Nintendo authenticity / console attribution | **DONE** | §1.1 report hashes/sizes; §1.2 artifact hashes/sizes; §1.2 identity distinction; §2.1 |
| Rule | State address convention for every address; do not mix | **DONE** | §2.1; every address tagged NRO VA / ELF VMA / GOT offset |
| Rule | Every material claim cites report section, file path, hash, disassembly instruction, test or runtime log | **DONE** | Inline citations throughout; `WC01_XPATH_PAGE_TO_SINK_support/` logs/scripts |
| Rule | Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | §9 ledger; §5; §7 |
| Rule | No vulnerability from pattern alone; no crash/exploit/privilege/jailbreak claim without complete reproducible chain | **DONE** | §0, §9, §10 |
| Rule | No destructive console testing, no unauthorized targets, no access-control bypass | **DONE** | No runtime action performed; §8 restricted to project-owned benign setup |
| Out | Deliver named Markdown report `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` and supporting tables/scripts/logs | **DONE** | This file at workspace root; `WC01_XPATH_PAGE_TO_SINK_support/` (scripts, logs, input hashes/sizes) |

### 11.2 Verification of addresses, hashes, counts, and quoted instructions

- **Independently analyzed by me:** all artifact hashes/sizes in §1.1–§1.2; input report hashes/sizes; the 23.0.0/23.5.0 instruction words, `BL` targets, CFI magic checks, caller counts, zero-match vtable scans, the 23.5.0 serializer descriptor/chain words, and the 23.5.0 `peer_wkc` notifier key words (`verify_edges.log`, `dump_region.log`).
- **Not independently analyzed by me (quoted, labeled):** the GOT `+0x750` → `wkcMemoryNotifyNoMemoryPeer` dynamic-relocation name resolution (serializer §7A.6); notifier branch-outcome semantics and setter/flag-writer instructions (serializer §7A.1–§7A.2); 23.6.0 decompressed image content and serializer 23.6.0 chain/heap-null-use (serializer §1.3/§3.2/§7A.4(b)); the `core_0` zero-hit sweep and descriptor negative scan (serializer §3.3/§7A.5); the 14-function set and internal XPath chain names (audit §3.1/§3.3 from FINAL/SUMMARY); the `XPathExpression.evaluate` callback→`0x19ce674` claim (audit §4.1); the 12 shifted 23.5.0 `+0xa0` addresses (XPath §4.1).
- **Counts:** 2 direct callers of `0x19ce674`; 1 direct caller of `0x195bfa4`; 22 direct callers of 23.5.0 `0x19dbe1c`, all inside `[0x19c0000,0x19e0000)` — each re-counted from the ELF by my own `BL` scan.
- **Corrections against actual bytes:** §7.1 items 1–2 (function entry `0xb631ec`; NRO `0x19dbe9c`). These corrections are used in §3 and §6.

### 11.3 Verdict-vs-evidence check

`PATH_NOT_ESTABLISHED` matches the evidence: the sink pattern is verified, but two required edges are UNKNOWN (vtable `+0xa0` target set; page/binding-to-evaluator handoff), and the null-use is conditional on untested runtime state. No defect, crash, DoS, exploit, or jailbreak claim is made. Every absent edge or input is labeled UNKNOWN/PARTIAL with the exact needed data (M1–M7).

### 11.4 Items I could not fix (left open, not hidden)

- `WC01_VTABLE_RELOCATION_TARGETS.md` is absent from the repository tree; the target branch cannot be resolved from the named inputs and is UNKNOWN.
- Whether any `+0xa0` slot (23.0.0 or 23.5.0) points to a function that reaches the candidate sink is UNKNOWN; the relocation-bearing vtable data remains uninspected.
- The JS-binding/parser handoff and retail API exposure are UNKNOWN/NOT TESTED.
- The 23.0.0 identity of `0x195bfa4`, the `+0xeb0` field type, all runtime flag/slot states, and 23.6.0 XPath evidence remain UNKNOWN/NOT TESTED.
- The minor input-report discrepancies in §7.1 are documented and corrected locally; the original input files were not modified.

