# WC-01 XPath `+0xa0` Target Identity Cross-Check

**Date:** 2026-12-29
**Scope:** Cross-check of the identity of the XPath virtual-dispatch `+0xa0` target against the named Phase 3 reports. Static, read-only review. No exploitation steps, no console testing, no fault induction.

**Labels used:** VERIFIED (byte-checked by this report), REPORTED-CONFIRMED (own disassembly in a named input, not re-derived here), INFERRED, NOT TESTED, UNKNOWN, EXCLUDED (file present but not substituted for an absent named input).

---

## 0. Bottom line

- **Target identity of the `+0xa0` slot in the XPath dispatch path: `UNKNOWN`.**
- **Relocation correctness: `UNKNOWN` / NOT VERIFIED.**
- **Page reachability: `PATH_NOT_ESTABLISHED`** (as stated by the single present named input `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` §0).

Reason: of the three named inputs, only `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` exists by exact name. `WC01_XPATH_VTABLE_RELOCATION.md` and `WC01_SERIALIZER_RUNTIME_BINDING.md` are **ABSENT**. Under the project rules, those branches stop and stay `UNKNOWN`; no similarly named file was used as a substitute.

What this report does verify independently, from the binaries named in the present report: the `+0xa0` dispatch instruction, its CFI stub call, the direct callers of the dispatch entry, the 23.0.0 candidate sink bytes, the absence of any literal pointer to those functions in the scanned images, the 23.0.0 → 23.5.0 drift at the same address, the build identifiers, and one symbol-name string in 23.5.0 only. None of these resolves the `+0xa0` slot target.

No crash, denial of service, code execution, privilege escalation, exploit, or jailbreak is claimed.

---

## 1. Input accounting and artifact identity

### 1.1 Named inputs (exact names requested)

| Named input | Status | Evidence |
|---|---|---|
| `WC01_XPATH_VTABLE_RELOCATION.md` | **ABSENT** | Not at workspace root; not in `.pz_tmp/repo` `origin/main` tree. `git ls-tree` finds no file with this name. Branch stopped as `UNKNOWN`. |
| `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` | **PRESENT** | Workspace root, 50,941 bytes, SHA-256 `83296649cecd014d26592a775a5dde3963fc29a8cbd50882597e3a86e4ce6c6c`. Byte-identical to the blob at `reports/wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` in `.pz_tmp/repo` `origin/main` (same size and SHA-256 via `git show`). Repo HEAD observed: `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2`. Note: the report's own §1.1 cites commit `398110371e0029623c1e1c7634c239241537e919`; the file hash matches the later observed `origin/main` blob. |
| `WC01_SERIALIZER_RUNTIME_BINDING.md` | **ABSENT** | Not at workspace root; not in `origin/main` tree. Branch stopped as `UNKNOWN`. |

### 1.2 Similarly named files present but EXCLUDED (not used as inputs)

These are recorded only for transparency. They were **not** read for this report and not substituted.

| File | Location | Size (bytes) | SHA-256 | Status |
|---|---|---|---|---|
| `WC01_VTABLE_RELOCATION_TARGETS.md` | workspace root and `.pz_tmp/repo` `origin/main` path `reports/wc01-vtable-relocation-target-resolution/` | 38,682 | `9b7198489f46a07ff04936b41a2cf0d9b6c837bbe4397b975891ed1b41e54283` | EXCLUDED (name differs from `WC01_XPATH_VTABLE_RELOCATION.md`) |
| `WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md` | workspace root and `origin/main` path `reports/wc01-serializer-runtime-binding-exposure/` | 9,839 | `5c00bc1ec1ef4eba61cd9bf32e51e68ec4f9b8f8e46a40ae36961593a92086de` | EXCLUDED (name differs from `WC01_SERIALIZER_RUNTIME_BINDING.md`) |

The present named report's §1.1 also records `WC01_VTABLE_RELOCATION_TARGETS.md` as ABSENT at the time it was written; that is a statement in the input, not a new finding of this report. Whatever that excluded file now contains was not used here.

### 1.3 Underlying binaries named in the present report (measured here)

All paths are under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch`. Measured by `WC01_XPATH_TARGET_IDENTITY_support/verify_evidence.py` → `verify_evidence.log`.

| Artifact (relative path) | Build label | Size (bytes) | SHA-256 | Matches present report §1.2? |
|---|---|---|---|---|
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.0.0 core_3 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | Yes |
| `analysis/webkit_peer/deep/core_3_23.0.0_webkit_wkc.elf` | 23.0.0 core_3 code ELF | 27,926,680 | `7b55e0fe32c9f3c5f802ab4aa24f7507ee15427e5883710537db1f020b3dc996` | Yes |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.5.0 core_3 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | Yes |
| `analysis/webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf` | 23.5.0 core_3 code ELF | 27,934,872 | `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af` | Yes |
| `BrowserDll/BrowserDll_23.0.0/buildinfo/buildinfo.dat` | 23.0.0 | 129 | `57598e286250ad84074cb69a3cc300801ff2d4872ff32733afa86d3a1b6b6a03` | Yes |
| `BrowserDll/BrowserDll_23.5.0/buildinfo/buildinfo.dat` | 23.5.0 | 129 | `d55983cc268291846a48689633b9427e11e6ee16c38b80fe994de9698911d034` | Yes |

Build identifiers read from the two `buildinfo.dat` files (re-verified):

- 23.0.0: `revision:55481 platform:NX64 configuration:Release date:2026-08-21 11:50 netfront_3:3.31.11 netfront_0:0.31.2 nup_version:23.0.0`
- 23.5.0: `revision:56238 platform:NX64 configuration:Release date:2026-10-26 22:47 netfront_3:3.31.18 netfront_0:0.31.5 nup_version:23.5.0`

**Identity distinction:** these hashes establish file identity and internal build consistency only. They do not establish Nintendo signature authenticity, signed-NCA/CNMT mapping, or installation on any physical console. No 23.6.0 XPath binary was inspected (the named 23.6.0 XPath input does not exist).

---

## 2. Address conventions (never mixed)

- **NRO VA** = byte offset in the decompressed `.nro`; header-inclusive (file offset == NRO VA).
- **ELF VMA** = virtual address in the code-only analysis ELF. **File offset = ELF VMA + 0x40** (verified: ELF file offset `0x19ce6b0` holds `0xe7ffdefe`, which is ELF VMA `0x19ce670`).
- **Relation:** `NRO VA = ELF VMA + 0x80` (verified: ELF VMA `0x19ce674` word `0xd3409fd1` equals NRO VA `0x19ce6f4` word `0xd3409fd1`; magic at ELF VMA `0x19ce670` and NRO VA `0x19ce6f0` both `0xe7ffdefe`).
- **String offset** = file byte offset in the `.nro` (not an address).
- **GOT offset** = offset inside the image's GOT (not re-derived here).

---

## 3. What the present named report says about target identity

From `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` (SHA-256 `83296649…4ce6c6c`):

- §0: target branch = `UNKNOWN`; `WC01_VTABLE_RELOCATION_TARGETS.md` is recorded as absent.
- §3.1 edge X2/X3a/X3b: the 23.0.0 dispatch function entry is ELF VMA `0x19ce674`; it loads `[x1]` → `[+0xa0]` at ELF VMA `0x19ce6bc` and calls CFI stub `0x1060` at ELF VMA `0x19ce6c4`. The target of `+0xa0` is `UNKNOWN` because the relocation-bearing vtable data was not in the scanned extracts; no 8-byte LE occurrence of `0x19ce674`, `0x195bfa4`, `0x195c024`, `0x19ce6f4` was found.
- §4.1: the claim that the generated `XPathExpression.evaluate` callback calls `0x19ce674` is REPORTED from an input audit; the callback address/descriptor was not recovered here.
- §4.1/§4.2: the 23.0.0 candidate sink ELF VMA `0x195bfa4` / NRO VA `0x195c024` has only one direct caller (call site ELF VMA `0xb63244`) and its semantic identity as `XPath::evaluatePredicate` is INFERRED (medium confidence). Its 23.5.0 analogue, `XPath::evaluatePredicate` at ELF VMA `0x19dbe1c` / NRO VA `0x19dbe9c`, is reached only by 22 direct `BL` callers inside the XPath region, not by a `+0xa0` dispatch.
- §5: CFI stub at ELF VMA `0x1060` requires `0xe7ffdefe` at `[target-4]`, else `udf #0xdead`.
- §7 M1: exact missing artifact = a report (named `WC01_VTABLE_RELOCATION_TARGETS.md` there) or relocated vtable mapping giving, for each vtable whose slot `+0xa0` is dispatched, the resolved target(s).

These are statements in a named input. The byte checks below re-verify the instruction-level parts only. The target identity stays `UNKNOWN`.

---

## 4. Independent binary cross-check performed by this report

Script and log: `WC01_XPATH_TARGET_IDENTITY_support/verify_evidence.py`, `verify_evidence.log`. Method: first-party little-endian word reads at the stated ELF VMAs (+0x40 file-offset bias) and NRO VAs, AArch64 `BL` decode, full-image `BL` caller scan, 8-byte LE pointer scan, ASCII string search. No external disassembler, no relocation application, no execution.

### 4.1 VERIFIED instruction and graph facts

| Item | Build/core | Address convention + value | Check |
|---|---|---|---|
| CFI magic at dispatch entry | 23.0.0 core_3 | ELF VMA `0x19ce670` = `0xe7ffdefe`; NRO VA `0x19ce6f0` = `0xe7ffdefe` | Matches input §3.1 |
| Dispatch entry word | 23.0.0 core_3 | ELF VMA `0x19ce674` = `0xd3409fd1`; NRO VA `0x19ce6f4` = `0xd3409fd1` | Matches input §2.1 |
| Receiver load | 23.0.0 core_3 | ELF VMA `0x19ce6ac` = `0xf9400028` (`ldr x8,[x1]`) | Matches input §3.1 X2 |
| `+0xa0` slot load | 23.0.0 core_3 | ELF VMA `0x19ce6bc` = `0xf9405108` (`ldr x8,[x8,#0xa0]`) | Matches input §3.1 X2 |
| CFI dispatch call | 23.0.0 core_3 | ELF VMA `0x19ce6c4` = `0x9798ca67`, `BL` target ELF VMA `0x1060` | Matches input §3.1 X2 |
| Direct callers of `0x19ce674` | 23.0.0 core_3 | 2 sites: ELF VMA `0xb7e8d8`, `0x19ce530` | Matches input §3.1 X1 |
| Caller function of `0x19ce674` at `0xb7e8d8` | 23.0.0 core_3 | Only the call-site address is verified. The function entry, descriptor, and semantic name ("XPathExpression.evaluate callback") are **not** resolved by this check (`UNKNOWN` / REPORTED). | Partial |
| Candidate sink entry | 23.0.0 core_3 | ELF VMA `0x195bfa0` = `0xe7ffdefe`; `0x195bfa4` = `0xd3409fd1` | Matches input §3.1 X5 |
| Candidate sink body | 23.0.0 core_3 | ELF VMA `0x195c010` `mov w0,#0x38` (`0x52800700`); `0x195c014` `BL` → ELF `0x1a9daa0`; `0x195c01c` `cbnz x0,+8` (`0xb5000060`); `0x195c024` `BL` → ELF `0x1a9aa30`; `0x195c02c` `str w8,[x20]` (`0xb9000288`) | Matches input §3.1 X5 |
| Direct callers of `0x195bfa4` | 23.0.0 core_3 | 1 site: ELF VMA `0xb63244` (`BL` word `0x9437e358`, target `0x195bfa4`) | Matches input §3.1 X4 |
| Caller function entry | 23.0.0 core_3 | ELF VMA `0xb631e8` = `0xe7ffdefe`; `0xb631ec` = `0xd3409fd1`; `0xb63204` = `0xca11a3de`; `0xb63208` = `0xa9bd7bfd` (`stp x29,x30,[sp,#-0x30]!`, in-body); `0xb63240` = `0xf9475800` (`ldr x0,[x0,#0xeb0]`) | Matches input §7.1 item 1 correction |
| Drift at same address | 23.5.0 core_3 | ELF VMA `0x19ce670` = `0xf944b908`; `0x19ce674` = `0x91004108`; 0 direct `BL` callers of `0x19ce674` | Matches input §3.1 X3b |
| `evaluatePredicate` entry and sink shape | 23.5.0 core_3 | ELF VMA `0x19dbe18` = `0xe7ffdefe`; `0x19dbe1c` = `0xd3409fd1`; NRO VA `0x19dbe9c` = `0xd3409fd1`; `0x19dbed8` `mov w0,#0x38`; `0x19dbee0` `BL` → ELF `0x1a9fdb0`; `0x19dbef0` `BL` → ELF `0x1a9cd10`; `0x19dbefc` `BL` → ELF `0x19da748` | Matches input §3.1 X6 |
| Direct callers of `0x19dbe1c` | 23.5.0 core_3 | 22 sites, all inside ELF VMA `[0x19c0000,0x19e0000)`: `0x19d9b20`, `0x19dce7c`, `0x19dcf18`, `0x19dd074`, `0x19dd12c`, `0x19dd1ac`, `0x19dd294`, `0x19dd380`, `0x19dd450`, `0x19dd568`, `0x19dd64c`, `0x19dd73c`, `0x19dd87c`, `0x19dd9a0`, `0x19ddb0c`, `0x19ddb94`, `0x19ddca0`, `0x19dddb0`, `0x19dde5c`, `0x19ddf9c`, `0x19de064`, `0x19de118` | Matches input §3.1 X6c count/range |
| Literal 8-byte LE pointer scan | 23.0.0 and 23.5.0 ELF + NRO | 0 occurrences each for values `0x19ce674`, `0x195bfa4`, `0x195c024`, `0x19ce6f4` | Matches input §2.2/§3.1 X3a. Does **not** prove no pointer exists after relocation; relocated data is computed at load time. |
| Symbol-name string `bool WebCore::XPath::evaluatePredicate(const Expression &)` | 23.5.0 core_3 NRO only | 1 occurrence at NRO string file offset `0x1b9b03c` (preceded by `...inlineCapacity = 0]`). 0 occurrences of `evaluatePredicate` in the 23.0.0 core_3 NRO. | New independent check (VERIFIED string presence). It is consistent with the 23.5.0 name, but this report did **not** bind the string to a code address or a symbol table entry. |
| `XPathExpression` strings | 23.0.0 / 23.5.0 NRO | Count 2 (23.0.0) / 3 (23.5.0), e.g. `Isolated JSXPathExpression Space` and a source-path string `.../WebCore/xml\XPathExpressionNode.h` in 23.5.0 | New independent check. String presence only; no binding to a JS descriptor or callback. |

### 4.2 What this check did NOT do

- Did not read or apply NRO/Dynamic relocation tables (`R_AARCH64_RELATIVE` / `JUMP_SLOT`), did not reconstruct any vtable, did not read any `+0xa0` slot value at runtime. This is the absent branch.
- Did not decode ARM64 `ldr [x1]`/`ldr [x8,#0xa0]` with an external disassembler; the encodings match the input's stated instructions by inspection of the bit patterns quoted above.
- Did not recover the identity of the function containing `0xb7e8d8` or `0x19ce530`.
- Did not inspect 23.6.0 XPath data, `core_0`, `peer_wkc`, or any runtime state.
- Did not execute anything on a console or emulator.

---

## 5. Build-matched vs analogous evidence

**Build-matched evidence (same file hash, same build):**

- All bytes in §4.1 table, each tied to a SHA-256 in §1.3.
- Build identifiers `revision:55481` (23.0.0) and `revision:56238` (23.5.0) from `buildinfo.dat` with hashes in §1.3.
- 23.5.0 string `bool WebCore::XPath::evaluatePredicate(const Expression &)` at NRO offset `0x1b9b03c` (present in 23.5.0 hash `fb7d856a…`, absent in 23.0.0 hash `dc479958…`).
- 23.0.0 `/0` drift of ELF VMA `0x19ce674` between hash `7b55e0fe…` and hash `e1fb4201…`.
- Call-graph neighbors that are build-matched: 2 callers of `0x19ce674` and 1 caller of `0x195bfa4` in 23.0.0; 22 callers of `0x19dbe1c` in 23.5.0.

**Analogous only (NOT build-matched, not proof of identity):**

- Calling 23.0.0 ELF VMA `0x195bfa4` "`XPath::evaluatePredicate`" because 23.5.0 ELF VMA `0x19dbe1c` is named that. The 23.0.0 NRO has no `evaluatePredicate` string. This is a structural analogy: same alloc-`0x38` / `cbnz` / no-memory-call / unchecked-use shape, different address, no recovered symbol.
- Calling the caller at ELF VMA `0xb7e8d8` the "`XPathExpression.evaluate` callback". Only the call-site address is verified; no descriptor or callback record was recovered.
- Any conclusion imported from the two excluded, similarly named files (`WC01_VTABLE_RELOCATION_TARGETS.md`, `WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md`). Not used.
- Any 23.6.0 or `core_0` statement. No XPath or vtable data for those was reviewed here.

---

## 6. Confidence table

| Claim | Verdict | Confidence | Basis | Counter-evidence / limit |
|---|---|---|---|---|
| 23.0.0 dispatch reads `[receiver]` then `[vtable+0xa0]` and calls CFI stub `0x1060` (ELF VMA `0x19ce6bc` / `0x19ce6c4`) | VERIFIED | High | §4.1, hashes in §1.3 | None found; encoding matches input |
| `+0xa0` slot target identity for the 23.0.0 XPath dispatch | **UNKNOWN** | — | Named input `WC01_XPATH_VTABLE_RELOCATION.md` ABSENT; no relocated vtable read | Zero literal-pointer matches do not exclude a relocation-computed target |
| `+0xa0` slot targets for the 23.5.0 XPath-region sites | **UNKNOWN** | — | Same absent input; no vtable/relocation work done | Same |
| Relocation correctness (whether any relocation-applied vtable mapping is complete and correct) | **UNKNOWN** / NOT VERIFIED | — | No relocation report named `WC01_XPATH_VTABLE_RELOCATION.md`; no relocation table parsed here | The input §7.1 notes relocation-bearing region absent from scanned extracts |
| 23.0.0 candidate sink shape at ELF VMA `0x195bfa4`, single caller `0xb63244` | VERIFIED | High | §4.1 | Allocation-success path skips the notifier (`cbnz`); null-use needs allocation failure |
| Identity of 23.0.0 candidate as `XPath::evaluatePredicate` | INFERRED (analogous) | Medium (per input) / Low from independent strings | §5; string absent in 23.0.0 NRO | Not a build-matched symbol binding |
| Identity of 23.5.0 function at ELF VMA `0x19dbe1c` as `XPath::evaluatePredicate` | REPORTED-CONFIRMED + string corroboration | Medium-High | Input §3.1 X6; NRO string at offset `0x1b9b03c` | String not bound to the code address here |
| Callback → `0x19ce674` edge (XPathExpression.evaluate) | PARTIAL / UNKNOWN | Low | Two direct callers verified; callback identity not recovered | Input §6.2 says caller identity not resolved |
| Page reachability (page → XPath binding/parser → evaluator → target → sink) | **PATH_NOT_ESTABLISHED** | — | Present named report §0/§4; target and page-binding edges unknown | No runtime log; allocation failure and notifier return not shown |

---

## 7. Smallest additional artifact that would raise each UNKNOWN

| UNKNOWN | Smallest additional artifact / action | Raises to |
|---|---|---|
| `+0xa0` target identity (23.0.0 core_3 `webkit_wkc.nro` SHA-256 `dc479958…92db9a`) | The exact named report `WC01_XPATH_VTABLE_RELOCATION.md`, or the relocated vtable table for that hash: for the vtable used at ELF VMA `0x19ce6bc`, the resolved 8-byte value at slot `+0xa0` (ELF VMA), plus the list of functions at those targets and their CFI-validity check. | VERIFIED (target set) if the file hash and vtable offset match; otherwise still UNKNOWN |
| `+0xa0` targets for 23.5.0 core_3 (`fb7d856a…b13892`) at the 12 XPath-region sites + 2 SP-based loads | Same artifact for hash `fb7d856a…b13892`, with per-site slot value. | VERIFIED |
| Relocation correctness | The same named artifact, plus the NRO dynamic relocation records (type, r_offset, addend) and the method that produced the relocated image, or the relocation table itself so the mapping can be re-derived. | VERIFIED if independently re-derivable and consistent |
| Callback/descriptor identity for `XPathExpression.evaluate` | The NRO JS method descriptor record (name pointer, flags, callback address) for `document.evaluate` / `XPathExpression.evaluate` from the same hashes. | VERIFIED (binding record) |
| 23.0.0 candidate identity as `XPath::evaluatePredicate` | A symbol/type record or export/symbol table that binds the string to ELF VMA `0x195bfa4`, or a benign runtime trace showing entry `0x195bfa4` during an XPath predicate evaluation. | VERIFIED (if address binds) |
| Upstream target → sink reachability | Disassembly of the resolved `+0xa0` target(s) showing a call path to `0x195bfa4` (23.0.0) or `0x19dbe1c` (23.5.0), or proof that no such path exists. | VERIFIED / REFUTED |
| Runtime gating (allocator null and notifier return) | Benign passive log from the project-owned instrumented setup only, showing allocator-null outcome and notifier path at the affected allocation. Not required for the static target question. | VERIFIED if observed in that setup; not a console run |

---

## 8. Plain-language summary

The one named Phase 3 report that exists confirms the XPath virtual call reads a function pointer from slot `+0xa0` and calls it through a CFI check. I re-read the binary bytes and they match that report: the two instructions, the CFI call, the two callers of the dispatch entry, the single caller of the 23.0.0 candidate function, the 22 callers of the 23.5.0 `evaluatePredicate` function, and the build IDs all check out. I also found the C++ name string for `evaluatePredicate` only in the 23.5.0 binary, not in 23.0.0.

But the slot's target value is stored in relocated data. The named input for that resolution (`WC01_XPATH_VTABLE_RELOCATION.md`) is missing, and a differently named file exists. The rules say to stop and mark `UNKNOWN`, so I did not use the other file. I also did not apply relocations myself. Therefore the target identity, the relocation correctness, and the page path all stay unproven. I did not test anything at runtime and did not build any exploitation step.

---

## 9. Self-review against the prompt

| # | Requirement / rule | Status | Evidence |
|---|---|---|---|
| 1 | Use the three named reports: `WC01_XPATH_VTABLE_RELOCATION.md`, `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md`, `WC01_SERIALIZER_RUNTIME_BINDING.md` | **PARTIAL** | Only the second exists by exact name (§1.1). The other two are ABSENT; branches marked UNKNOWN, no substitution (§1.2). |
| 2 | If an input is absent, stop that branch and mark UNKNOWN; do not substitute a similarly named file | DONE | §0, §1.1, §1.2 (similarly named files listed as EXCLUDED only), §6. |
| 3 | Record artifact filename, build label, size, SHA-256 when available; separate archive identity, build consistency, Nintendo authenticity, console attribution | DONE | §1.1–§1.3, §1.3 identity distinction. |
| 4 | State address convention for every address; do not mix | DONE | §2; every address tagged ELF VMA / NRO VA / string offset. |
| 5 | Cite report section, path, hash, instruction, test or log for every material claim | DONE | §3 cites input sections; §4.1 cites log and hashes; §5 separates evidence types. |
| 6 | Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; include counter-evidence and missing prerequisites | DONE | §4, §5, §6, §7, §9. |
| 7 | Cross-check `+0xa0` target identity with independent evidence: symbol names, string references, call-graph neighbors, build identifiers | **PARTIAL** | §4.1 and §5: call-graph neighbors and build IDs VERIFIED; string references VERIFIED but not bound to addresses; target identity remains UNKNOWN because relocated slot data is in the absent named input. |
| 8 | Produce confidence table for target identity, relocation correctness, page reachability | DONE | §6. |
| 9 | List smallest additional artifact to raise each UNKNOWN to verified | DONE | §7. |
| 10 | Do not provide exploitation steps | DONE | No exploit, crash, DoS, privilege, sandbox or jailbreak content. §7 asks only for static artifacts or benign passive logs. |
| 11 | No destructive console testing, no unauthorized targets, no access-control bypass | DONE | No runtime test run; read-only file reads only. |
| 12 | Required output file `WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md` plus supporting files | DONE | This file; `WC01_XPATH_TARGET_IDENTITY_support/verify_evidence.py` and `.log`. |
| 13 | Verify every address, hash, count and quoted instruction against actual files; state if not analyzed directly | DONE | §4.1 are my measurements; REPORTED-only items are labeled (§3, §4.1, §5). |
| 14 | Verdict matches evidence; use UNKNOWN/PARTIAL where proof is missing | DONE | §0, §6, §9. |
| 15 | Fix what can be fixed; list what cannot be fixed openly | DONE | Cannot fix: absent named inputs, relocated slot data, no relocation parse, 23.6.0/core_0 not reviewed. All listed in §7. |

**Items left open (not hidden):** the two named reports are absent; the `+0xa0` slot value is not resolved; no relocation table was parsed; the callback/descriptor record is not recovered; no runtime observation was made; 23.6.0 and `core_0` were not analyzed.
