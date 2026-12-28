# WC-01 Page-to-Allocation Reachability Audit

**Task:** AI TASK 3.0 — WC-01 page-to-allocation reachability
**Author:** automated analyst (documentary reconciliation of named report inputs)
**Date:** 2026-12-28
**Scope:** HOS 23.5.0 `webkit_wkc` core_3 (confirmed-defect build), with separated, lower-confidence comparison to HOS 23.0.0 / 23.0.1-labeled byte-matched artifacts.

---

## 0. Required verdict

**VERDICT: `STATIC_ONLY`** — the affected allocation sites and the conditional null-use defect are established by **static evidence only**; **page-controlled reachability to those sites is `UNKNOWN`** (one specific virtual-dispatch edge is unresolved and the serializer binding edge is incomplete); **runtime status is NOT TESTED**.

Precise definition of this verdict, so it cannot be read as more than it is:

- The 14 affected functions and their allocation/notifier/reuse pattern are **confirmed static** in the named inputs (not re-derived by me from the binary — see §7 and §9).
- Nothing in the named inputs elevates the result to **`PAGE_REACHABLE`**: no completed JavaScript-binding-to-sink edge exists.
- Nothing in the named inputs supports **`UNREACHABLE_IN_SCOPED_EVIDENCE`**: there is no evidence of a guard, type gate, or missing edge that *rules out* reachability; the trace is simply incomplete.
- Therefore, for the narrow headline question "can a page-controlled input reach the identified allocation sites?", the honest single label is **`UNKNOWN`**, exactly as stated by the named input RESEARCH_SUMMARY §20 ("**UNKNOWN** for page reachability"). `STATIC_ONLY` is used as the overall required label because the sinks themselves *are* positively established statically; the reachability sub-question inside it is `UNKNOWN`.

No crash, persistent denial of service, code execution, privilege escalation, sandbox escape, or Mariko 23.0.1 vulnerability is claimed.

---

## 1. Input accounting (what was and was not available)

Per Project Zero rules, absent inputs stop that branch and are marked UNKNOWN; similarly-named files were **not** substituted.

| Named input | Present? | Identity recorded |
|---|---|---|
| `reports/wc01-console-probe-completion/` (all files) | **ABSENT** | Directory does not exist under `reports/`. Branch → **UNKNOWN**. Not substituted. |
| `reports/wc01-shutdown-open-console/WC01_SHUTDOWN_OPEN_CONSOLE.md` | **ABSENT** | No file of this name anywhere in the tree. Branch → **UNKNOWN**. Not substituted. |
| `reports/wc01-shutdown-phase/WC01_SHUTDOWN_PHASE.md` | **ABSENT** | No file of this name anywhere in the tree. Branch → **UNKNOWN**. Not substituted. |
| `FINAL_RESEARCH_REPORT.md` §C3 | **PRESENT** | `…/07_ProjectZero_Git_Repository/FINAL_RESEARCH_REPORT.md`, 25,971 bytes, SHA-256 `727FD91B9C425D929062BF3413122E953301070DC2990A833D40F2E65AA53E2F`. Section 3.3 is "C3". |
| `RESEARCH_SUMMARY.md` latest corrections | **PRESENT** | `…/07_ProjectZero_Git_Repository/RESEARCH_SUMMARY.md`, 72,503 bytes, SHA-256 `1795167FCD5EDB80DD3EB5316DEE050AAB1F480398816545D9D857D7D4952FF0`. WC-01 content in §14.3, §16.3, §19, §20. |

**Consequence:** three of five named inputs are absent. The two absent *shutdown* reports and the absent *console-probe-completion* directory are precisely the inputs that would carry (a) runtime/console-probe observations and (b) termination/shutdown-phase evidence. Their absence is the dominant reason Tasks 3 and 5 below resolve to UNKNOWN on their runtime dimensions. The task prompt's own remark that "No crash was observed in the console probes" **cannot be corroborated from in-scope inputs**, because the report describing those probes is not present.

Note on duplicates (not used as substitutes): a second `FINAL_RESEARCH_REPORT.md`/`RESEARCH_SUMMARY.md` pair exists under `reports/2026-12-09-team/` and `Project_Zero_X1_B5_CRL_Packet/Research/`, and several similarly-named WC-01 files exist (`reports/2026-12-16-wc01-2301-*.md`, `reports/wc01-2360-verdict.md`, `reports/wc01-2301-final-xpath-resolution.md`). None of these is a named input for this task; none was used as evidence here. Where RESEARCH_SUMMARY itself *cites* a downstream report, only the summary's own in-line statement is treated as evidence, not the cited file.

### Artifact identity cross-checks performed for this audit (binaries on disk)

The PZ rules require recording artifact filename/label/size/SHA-256 where available. These are **measured by me** on the on-disk unpacked NROs, and two of them independently **confirm** hashes asserted in RESEARCH_SUMMARY:

| Artifact (unpacked `.nro`) | Size (bytes) | SHA-256 | Cross-check |
|---|---|---|---|
| `analysis/.../23.5.0/.../core_3/.../webkit_wkc.nro` | 34,684,928 | `FB7D856A36A3958ED11B6D64995922895490DF34C9DA7254A4DDD1E586B13892` | Distinct 23.5.0 build (hosts the confirmed defect). Measured here; hash not quoted in the read summary sections. **OBSERVED.** |
| `analysis/.../23.0.0/.../core_3/.../webkit_wkc.nro` | 34,672,640 | `DC479958895617558FC27893AF5498D01719F68F9EDA4C0693B3FEB25792DB9A` | **Matches RESEARCH_SUMMARY §19 exactly** (decoded NRO hash + size). **CONFIRMED.** |
| `analysis/.../23.5.0/.../core_3/.../peer_wkc.nro` | 798,720 | `C4426F6FD99DB8A3D7DB2B1DC55FA537E5A68EA30F310C3B48599A3E87168E8A` | Hosts notifier NRO `0xc2bc` (`0xc2bc` < `0xC3000` file size → offset in range). Measured here. **OBSERVED.** |
| `analysis/.../23.0.0/.../core_3/.../peer_wkc.nro` | 1,028,096 | `00D7A18A69E1A42FE79CFFF5372C4C000AB30C4B6756113121BA652858E1DECE` | **Matches RESEARCH_SUMMARY §20 exactly.** **CONFIRMED.** |

These establish **archive/decoded-artifact identity and internal consistency only**. They do **not** establish Nintendo signature authenticity, mapping to a signed NCA/CNMT, or installation on any physical console — consistent with FINAL_RESEARCH_REPORT §2 and §C1.

---

## 2. Address-convention key (stated once, applied throughout)

Every address below carries its convention, and conventions are not mixed:

- **NRO VA** — virtual address within the decompressed `.nro` image as cited by the named inputs. In this project the NRO address equals the file offset into the unpacked `.nro` (the 0x80 NRO header is included in the address space).
- **ELF VMA** — virtual address in the paired analysis ELF.
- **NSO offset** — offset within an NSO (used only for the 23.0.1 NFC item, out of WC-01 scope; not used here).
- **Observed NRO↔ELF relationship:** the named inputs' paired citations show **NRO VA = ELF VMA + 0x80** (e.g., FINAL §C4 / SUMMARY §16.4: thunk NRO `0x1a99404` / ELF VMA `0x1a99384`). This relationship is quoted from the inputs, not independently re-derived.

All offsets cited for 23.5.0 fall within the measured file sizes in §1 (internal-consistency check): `0x19dbe9c`, `0x593f0c`, `0x594394` < `0x2114000` (webkit, 34,684,928 B); `0xc2bc` < `0xC3000` (peer, 798,720 B).

---

## 3. Task 1 — Affected allocation sites and caller chains (exact build)

### 3.1 XPath predicate allocation (primary) — 23.5.0 core_3
**Source: FINAL §3.3 (C3); SUMMARY §14.3, §16.3.** Evidence class: **CONFIRMED static** (in the named inputs).

- Site: `XPath::evaluatePredicate`, **NRO VA `0x19dbe9c`**, allocation size **`0x38`**.
- Pattern (all 14 functions): checked allocation → call `wkcMemoryNotifyNoMemoryPeer` → if the notifier **returns**, the original allocation pointer is reused **without a second null check**.
- Internal (non-page) caller chain reconstructed statically: `XPath::LocationPath::evaluate` → `XPath::Step::evaluate` → `XPath::evaluatePredicate`. This is an **internal** evaluator chain; it is **not** a page-origin chain (see §4).

### 3.2 Serializer allocation (secondary) — 23.5.0 core_3
**Source: FINAL §3.3 (C3); SUMMARY §14.3.** Evidence class: **CONFIRMED static**.

- Site: `MarkupAccumulator::serializeNodesWithNamespaces`, **NRO VA `0x593f0c`**, recursive call at **NRO VA `0x594394`**.
- Same allocation→notifier→reuse pattern.

### 3.3 Full affected-function set (14) — 23.5.0 core_3
**Source: SUMMARY §14.3.** Evidence class: **CONFIRMED static**. (Addresses beyond `evaluatePredicate` and the serializer are not individually enumerated in the named inputs.)

`XPath::evaluatePredicate`, `FunConcat::evaluate`, `FunId::evaluate`, `FunLocalName::evaluate`, `FunName::evaluate`, `FunNormalizeSpace::evaluate`, `FunString::evaluate`, `FunSubstring::evaluate`, `FunSubstringAfter::evaluate`, `FunSubstringBefore::evaluate`, `FunSum::evaluate`, `FunTranslate::evaluate`, `LocationPath::evaluate`, `MarkupAccumulator::serializeNodesWithNamespaces`.

### 3.4 23.0.0 / 23.0.1-labeled counterpart (kept separate, lower confidence)
**Source: SUMMARY §19.** Evidence class: **INFERRED, medium confidence** — do **not** merge with the 23.5.0 confirmed set.

- Candidate `XPath::evaluatePredicate` at **NRO VA `0x195C024`**; `0x38` allocation at `0x195C094`; null branch/notifier at `0x195C09C` / `0x195C0A4`; post-notifier store at `0x195C0AC`.
- The 23.0.1-labeled BrowserDll bytes are **byte-identical** to the analyzed 23.0.0 artifacts (confirmed by my hash cross-check in §1), so the 23.0.0 code evidence applies to those 23.0.1-labeled bytes. But candidate **identity** to the 23.5.0 function is only medium confidence (low normalized body similarity; caller edge/size/role support it). No regression claim is made.

---

## 4. Task 2 — JavaScript / WebCore binding to the evaluator/serializer wrapper

Evidence class throughout: **INCOMPLETE / NOT ESTABLISHED** per the named inputs.

### 4.1 XPath binding — the exact missing edge
**Source: SUMMARY §20 (and §14.3, §16.3).**

- The generated `XPathExpression.evaluate` callback calls **WebKit ELF VMA `0x19ce674`**, whose dispatch uses the expression object's **vtable slot `+0xa0`**.
- The candidate evaluator's recovered **direct caller** is **ELF VMA `0x0b63208`**, which calls the candidate at **ELF VMA `0x0b63244`** (= **NRO VA `0x0b632c4`**).
- **MISSING EDGE (stated exactly):** it is **UNKNOWN whether vtable slot `+0xa0` (reached via ELF `0x19ce674`) resolves to the direct caller at ELF `0x0b63208`.** Additionally unknown: the semantic type of the `+0xeb0` field, and the page-controlled construct that would select this candidate. XSLT/XML alternative reachability was **not** established.
- The higher-level statement (SUMMARY §14.3): the complete JavaScript binding path from `document.evaluate()` to the affected evaluator was **not** established.

### 4.2 Serializer binding — incomplete
**Source: SUMMARY §14.3; FINAL §3.2 (C2), §3.3.**

- The public `XMLSerializer.serializeToString()` path into the affected serializer helper **remains incomplete** — no specific resolving edge is recovered in the named inputs.
- Build/core separation caveat (C2): the **core_0** equivalent `serializeToString` binding was **NOT found** by the scoped descriptor scan; this is explicitly **not** proof that no alternate binding exists. Do not merge core_0 and core_3 evidence.

**Net:** neither the XPath nor the serializer page-binding-to-sink edge is complete. For XPath, the gap is a single, well-localized virtual-dispatch resolution (slot `+0xa0` → `0x0b63208`). For the serializer, no candidate resolving edge exists at all.

---

## 5. Task 3 — Reconcile force-termination flag, callback slot, registration, thread termination

Evidence from **SUMMARY §16.3, §20; FINAL §3.3**. The rule "do not infer final runtime state from BSS alone" is honored explicitly below.

| Element | What is established (and class) | What is NOT established |
|---|---|---|
| **No-memory notifier** (peer core_3, **NRO VA `0xc2bc`**, 23.5.0) | **CONFIRMED static:** can **return** when (force-term flag clear **AND** callback slot null), **or** after a configured callback returns. A return is what exposes the null-use. | Whether a return actually occurs at any affected allocation in retail. |
| **Callback slot** | **CONFIRMED static:** starts **zero in BSS**; a setter stores a function pointer into the BSS slot; **no direct setter caller** was found in the inspected WebKit core images. | **Final retail value is UNKNOWN.** BSS zero is only the *initial* value; it does **not** prove the steady-state value during page operation. (BSS-only inference explicitly refused.) |
| **Force-termination flag** | **OBSERVED static (§20):** sticky until thread initialization clears it; applet/WebKit force-termination paths can **set** it. Recovered set/clear callsites exist. | Its **value at any affected allocation** is **NOT established** (SUMMARY §16.3 states the callsites "do not establish the flag's value at any affected allocation"). Whether it is nonzero during normal page operation / at allocation failure is **NOT TESTED**. |
| **Thread-termination / init path** (§20) | **OBSERVED static:** openWeb passes the handler object at parent offset `+0x40` to `WKCWebKitInitialize`; its vtable is at **ELF VMA `0xb70558`**, slot `+0x20` → `0x84a12c`; the callback CFG includes a **return path to the peer notifier** plus terminating/error paths. | Whether those return conditions occur in retail execution — **NOT TESTED**. |
| **Allocator** (oss_wkc) | **CONFIRMED static:** control-flow graph includes a **null-return route**. | No controlled Nintendo-compatible allocator-failure harness was available; whether the null route is taken under realistic pressure — **NOT TESTED**. |

**Reconciliation result:** the defect is *conditional* on a conjunction that is entirely unresolved at runtime — (allocator returns null) **AND** (notifier returns, i.e., force-flag clear + callback null, or callback returns). Each conjunct is only statically *possible*; none is shown to hold during page operation. The two absent shutdown reports (`WC01_SHUTDOWN_OPEN_CONSOLE.md`, `WC01_SHUTDOWN_PHASE.md`) are where termination/shutdown-phase flag evidence would reside; their absence leaves the force-flag/termination state **UNKNOWN** on its runtime dimension.

---

## 6. Task 4 — XPath and serializer paths kept separate; builds/cores not merged

- **XPath path (23.5.0 core_3):** sink `evaluatePredicate` NRO `0x19dbe9c`; internal chain `LocationPath→Step→evaluatePredicate` reconstructed; page edge missing = vtable slot `+0xa0` → ELF `0x0b63208` (§4.1).
- **Serializer path (23.5.0 core_3):** sink `serializeNodesWithNamespaces` NRO `0x593f0c` (recursive `0x594394`); page edge (`serializeToString`) incomplete, no candidate resolving edge (§4.2).
- **Core separation:** core_0 `serializeToString` binding not found by scoped scan (C2) — not evidence of absence; core_0 and core_3 evidence are **not** combined.
- **Build separation:** the confirmed 14-function defect is **23.5.0 core_3** only. The 23.0.0/23.0.1 `evaluatePredicate` candidate (NRO `0x195C024`) is a **separate build**, **medium-confidence INFERRED**, and is not used to support any 23.5.0 claim or any regression claim.

No evidence from different builds or cores was merged to support reachability.

---

## 7. Task 5 — What the console probes did and did not test

- The named input describing the console probes — `reports/wc01-console-probe-completion/` — is **ABSENT**. Per PZ rules this branch is **UNKNOWN**; I did not substitute another file, so I **cannot** state what those probes did or did not do from in-scope evidence. The task prompt's phrase "No crash was observed in the console probes" is therefore **uncorroborated by in-scope inputs** and is recorded here only as the prompt's assertion, not as a verified finding.
- What the **in-scope** named inputs do say about runtime testing:
  - FINAL §6 and SUMMARY §16.10: **no physical-console OOM, unreviewed IPC command, external endpoint attack, or firmware execution** was performed in the consolidation; runtime status is **NOT TESTED**.
  - SUMMARY §20: **"No console OOM test is appropriate while this path remains unresolved."**
- **Interpretation of "no crash" (required framing):** absence of an observed crash in any probe is **not** proof of safety and **not** proof of exploitability. The defect can only be *exercised* if an allocation failure occurs and the notifier returns (§5). A probe that did not induce controlled allocation failure cannot have exercised the sink at all; a probe that merely ran pages without memory pressure says nothing about the conditional path. "No crash observed" = **no observed crash**, nothing more.

---

## 8. Task 6 — Smallest benign test to resolve the remaining uncertainty (described, not performed)

The remaining uncertainty has **two separable parts**; the smallest benign test targets the **reachability** part, because it is the gate and needs no allocation failure.

**Test A — reachability probe (smallest; no induced allocation failure):**
In a controlled, project-owned, Nintendo-compatible instrumented environment (emulated or an authorized controlled runtime — **not** by inducing OOM on a physical console), set a passive **observation breakpoint / trace** at the candidate direct caller **ELF VMA `0x0b63208`** (and at the candidate entry **NRO VA `0x0b632c4` / ELF `0x0b63244``**). From a page, execute a **benign** `document.evaluate()` XPath query containing a **predicate** (e.g., `//*[1]`), and a benign `XMLSerializer.serializeToString()` call on a small DOM. Observe **only** whether control reaches those addresses — i.e., whether vtable slot `+0xa0` (via ELF `0x19ce674`) resolves to this caller. This resolves the exact missing edge of §4.1 without touching the allocator.
- **Expected discriminator:** control reaches `0x0b63208`/candidate ⇒ the XPath page→sink edge is real (would move the XPath reachability toward `PAGE_REACHABLE`). Control never reaches it under any benign predicate construct ⇒ evidence toward `UNREACHABLE_IN_SCOPED_EVIDENCE` for that edge.

**Test B — conditional-state observation (only if Test A is positive):**
Using a **controlled allocator-failure harness** (deterministic fault injection at the `0x38` allocation in `evaluatePredicate`), with passive reads of the force-termination flag and the callback slot at the moment of failure, observe whether the notifier **returns** and whether the post-notifier reuse occurs — **without** inducing uncontrolled OOM and without destructive console testing. This resolves §5's runtime conjunction.

Neither test is performed here. Both must run only on the project-owned controlled setup; no physical-console OOM and no uncontrolled allocation failure.

---

## 9. Evidence ledger (VERIFIED / INFERRED / NOT TESTED / UNKNOWN)

**VERIFIED (independently, in this audit):**
- Artifact identity of 23.0.0 core_3 `webkit_wkc.nro` (`DC479958…`) and `peer_wkc.nro` (`00D7A18A…`) — match RESEARCH_SUMMARY §19/§20. 23.5.0 core_3 `webkit_wkc.nro` (`FB7D856A…`) and `peer_wkc.nro` (`C4426F6F…`) recorded. All cited offsets lie within file bounds.
- Absence of the three named `wc01-*` inputs (directory/file existence checks).

**CONFIRMED static (quoted from named inputs; not re-derived by me from disassembly):**
- 14-function allocation→notifier→null-reuse pattern, 23.5.0 core_3 (SUMMARY §14.3/§16.3; FINAL §3.3).
- `evaluatePredicate` NRO `0x19dbe9c`/`0x38`; serializer `0x593f0c`/`0x594394`; notifier `0xc2bc`; callback slot BSS-zero init; allocator null-return route.

**INFERRED:** 23.0.0/23.0.1 `evaluatePredicate` candidate NRO `0x195C024` (medium confidence, separate build).

**NOT TESTED:** retail notifier return, force-flag/callback value at failure, allocator null route under pressure, any runtime crash/DoS, any physical-console behavior.

**UNKNOWN:** page-controlled reachability (XPath vtable `+0xa0`→`0x0b63208` edge; serializer `serializeToString` edge); console-probe and shutdown-phase specifics (named inputs absent).

**Counter-evidence / things that would lower the claim:** internal `evaluatePredicate` chain is *internal*, not page-origin; no setter caller for the callback slot was found; core_0 serializer binding not found; 23.0.0↔23.5.0 candidate similarity is only medium. None of these supports exploitability.

**Missing prerequisites for any stronger verdict:** the two absent shutdown reports; the absent console-probe-completion report; a completed page-binding edge; a controlled allocator-failure observation.

---

## 10. Plain-language summary

The WebKit code in the 23.5.0 browser build really does contain a sloppy pattern in 14 functions: after an allocation fails, it tells a "no-memory" handler and then, if that handler returns instead of killing the thread, keeps using the pointer that may be null. That part is solid and static. What is **not** known is whether a web page can actually steer execution into those functions' allocations — for XPath there is exactly one unproven link (a virtual-table slot that may or may not land on the known caller), and for the serializer the page-to-code link was never traced at all. It is also unknown whether, at the moment of failure, the "no-memory" handler would return (that depends on a termination flag and a callback pointer whose real values at runtime were never observed). Nobody ran the console in a way that could have triggered this, and the reports that would describe the console probing and the shutdown behavior are missing from the inputs. So: the bug pattern is real on paper; whether a page can reach it, and whether it would actually fault, is unresolved. Verdict: **STATIC_ONLY**, with page reachability **UNKNOWN**. Do not call it exploitable, and do not test it by forcing a real console out of memory.

---

## 11. Self-review (required)

### 11.1 Point-by-point checklist against the original prompt

| # | Requirement | Status | Evidence |
|---|---|---|---|
| Obj | Resolve page→allocation reachability; do not claim console-test survival without reachability evidence | **DONE** | §0 verdict STATIC_ONLY / reachability UNKNOWN; §7 refuses to claim probe survival (report absent). |
| In-1 | `reports/wc01-console-probe-completion/` | **MISSING→UNKNOWN** | §1 table; §7. Not substituted. |
| In-2 | `WC01_SHUTDOWN_OPEN_CONSOLE.md` | **MISSING→UNKNOWN** | §1 table; §5. Not substituted. |
| In-3 | `WC01_SHUTDOWN_PHASE.md` | **MISSING→UNKNOWN** | §1 table; §5. Not substituted. |
| In-4 | `FINAL_RESEARCH_REPORT.md` §C3 | **DONE** | Read; hash/size in §1; used in §3,§5,§7. |
| In-5 | `RESEARCH_SUMMARY.md` corrections | **DONE** | Read §14.3/§16.3/§19/§20; hash/size in §1. |
| T1 | Allocation sites + caller chains, conventions preserved | **DONE** | §3 (NRO VA / ELF VMA labeled; §2 key). |
| T2 | JS/WebCore binding; state exact missing edge | **DONE** | §4.1 (vtable `+0xa0`→ELF `0x0b63208`), §4.2 (serializer edge absent). |
| T3 | Reconcile force-flag / callback / registration / termination; no BSS-only inference | **DONE** | §5 table; BSS-only inference explicitly refused. |
| T4 | Separate XPath vs serializer; don't merge builds/cores | **DONE** | §6. |
| T5 | What console probes did/didn't test; "no crash"≠safety | **PARTIAL** | §7 — report absent, so specifics UNKNOWN; framing of "no crash" delivered from in-scope inputs. Partial is due to missing input, not omission. |
| T6 | Smallest benign test, not performed, no uncontrolled OOM | **DONE** | §8 (Test A reachability probe; Test B gated). |
| Out | `WC01_PAGE_REACHABILITY_AUDIT.md` | **DONE** | This file. |
| Rule | Record filename/label/size/SHA-256 when available | **DONE** | §1 (reports + 4 binaries). |
| Rule | State address convention per address; don't mix | **DONE** | §2 + inline labels. |
| Rule | Separate VERIFIED/INFERRED/NOT TESTED/UNKNOWN + counter-evidence | **DONE** | §9. |
| Rule | No vuln from pattern alone; no exploit/jailbreak claim without full chain | **DONE** | §0, §10 — none claimed. |
| Rule | No destructive/unauthorized testing | **DONE** | §8 — described only, controlled-setup caveats. |

### 11.2 Verification of addresses / hashes / counts

- **Hashes:** 4 binary SHA-256 values measured by me (§1); two match the summary's quoted values exactly (23.0.0 webkit `DC479958…`, 23.0.0 peer `00D7A18A…`). Report-file hashes measured by me. **Verified.**
- **Addresses:** all NRO/ELF addresses are **quoted from the named inputs**, not re-derived from the binary. I confirmed each cited 23.5.0 offset lies within the measured file size (range check only). I did **not** re-derive the `0x38` allocation, notifier call, or reuse instructions by disassembling the 34 MB NRO — see honesty note below.
- **Counts:** "14 functions" quoted and the list enumerated (§3.3) from SUMMARY §14.3.

### 11.3 Verdict-vs-evidence check

The verdict (STATIC_ONLY; reachability UNKNOWN; runtime NOT TESTED) matches the evidence and does **not** exceed it. No defect/bug/jailbreak is claimed as demonstrated. UNKNOWN/PARTIAL are used wherever inputs are absent (T5) or edges incomplete (T2).

### 11.4 Honesty note (what I did not do, per the prompt)

I did **not** independently disassemble the `webkit_wkc.nro` / `peer_wkc.nro` to re-derive the instruction-level allocation/notifier/reuse evidence. That analysis is **quoted from the named reports**. My independent work was limited to: file-existence checks, SHA-256/size measurement of the reports and the four core_3 binaries (confirming two summary hashes), and offset-within-file range checks. Everything I could not verify myself is labeled accordingly in §9 and above rather than presented as my own finding.

### 11.5 Items I could not fix (left open, not hidden)

- The three absent named inputs cannot be recovered here; their branches stay UNKNOWN.
- The missing XPath binding edge and the serializer binding edge cannot be closed without the controlled instrumentation of §8.
- The retail force-flag/callback/allocator state cannot be established without §8 Test B.
