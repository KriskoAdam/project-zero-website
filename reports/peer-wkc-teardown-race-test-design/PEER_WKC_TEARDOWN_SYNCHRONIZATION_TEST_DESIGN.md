# PEER_WKC Callback Lifetime Teardown Synchronization Test Design

**Date:** 2026-12-29  
**Task:** Convert Phase 3 lifetime findings into a safe synchronization test design for an owner-controlled device  
**Required input:** `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md` from Phase 3  
**Input status:** **MISSING** (exact file not present)  
**Verdict:** **UNKNOWN for lifetime findings; test design is PROPOSED and NOT TESTED**

**Method:** I checked the workspace and the `origin/main` git tree for the exact named input. I did not analyze a binary, run an emulator, or touch a console. No test in this report was executed. The design below is a safety-first template. It does not claim that the target has any specific race, lock, lifetime rule, or teardown behavior.

---

## Plain-language summary

The exact Phase 3 file named in the task, `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md`, is not present. I searched the workspace and the latest fetched `origin/main` tree. I did not substitute a similarly named file. Therefore, I cannot convert its lifetime findings into target-specific expected results. That branch is **UNKNOWN** and stopped.

The report still defines a safe test design with the requested parts: states, ordering assumptions, observable signals, failure signatures, two required negative controls, stop conditions, and race windows that available observability cannot test. Every expected result in this design is a **design hypothesis**, not a finding from the missing report. No test should run until the exact input or an approved target contract is available, and until the safety gates in §3 and §9 pass.

---

## 1. Input identity and availability

### 1.1 Exact named input

| Item | Value |
|---|---|
| Required filename | `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md` |
| Expected Phase 3 source | Phase 3 report delivery |
| Workspace result | **MISSING** — recursive filename search returned 0 matches |
| Git result at `origin/main` `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2` | **MISSING** — 0 tree entries with that filename; `git cat-file -e` returned exit status 128 for both a root path and a report-directory path |
| Byte size | **N/A — file absent** |
| SHA-256 | **N/A — file absent** |
| Firmware / build label | **UNKNOWN — file absent** |
| Evidence use | **NONE** |

Search and check evidence (VERIFIED for this task):

- Workspace search with `glob **/*TEARDOWN*`: 0 files.
- Workspace search with `glob **/*PEER_WKC*`: no file with the exact required name.
- `git -C .pz_tmp/repo fetch origin main` moved `origin/main` from `398110371e0029623c1e1c7634c239241537e919` to `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2`.
- At `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2`, the tree has 0 matches for `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md`.
- `git cat-file -e origin/main:reports/peer-wkc-callback-lifetime-teardown/PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md` returned exit status 128.
- The commit title at Phase 3 commit `08c1d97d00c4bf66ca3584e61cde92ba1d348123` is “Add report for Task 8.0 (Peer_WKC: Callback Lifetime and Teardown Synchronization) by zarko_vii (Discord)”. The file added by that commit has a different name and path. See §1.2.

### 1.2 Similarly named file — disambiguation only, not a substitute

A similarly named file exists:

| Field | Value |
|---|---|
| Path | `reports/peer-wkc-callback-lifetime-synchronization/PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md` |
| Origin commit | `08c1d97d00c4bf66ca3584e61cde92ba1d348123` (`2026-12-29T13:02:31+01:00`) |
| Workspace copy bytes / SHA-256 | 51,900 bytes / `dfd49522b7f6dad9fc9ea0f9e691a4998eebbd938a7d6ed1bf3fe41f52aaca68` |
| Remote `origin/main` blob at `b869ebe` | Same byte count and SHA-256 as the workspace copy |
| Use in this report | **NONE — not accepted as the named input; no lifetime finding from it sets an expectation here** |

This note only resolves a likely filename mismatch. It does not convert the missing-input branch into a present-input branch. If the project owner confirms that this differently named file is the intended Phase 3 report, a new revision must record that decision and cite its sections before target-specific expectations are added.

### 1.3 Identity levels

| Identity level | Status |
|---|---|
| Archive identity of required input | **UNKNOWN — file absent; no bytes or SHA-256** |
| Archive identity of adjacent disambiguation file | **VERIFIED** at the workspace copy and at `origin/main` `b869ebe`: 51,900 bytes, SHA-256 `dfd49522…aaca68` |
| Internal build consistency | **NOT TESTED** — no binary or build metadata was analyzed |
| Nintendo authenticity | **NOT TESTED** |
| Physical-console attribution | **NOT TESTED** |
| Target firmware/build label for test | **UNKNOWN** — must be recorded before any test |

### 1.4 Address convention

This report cites **no binary addresses**. No ELF VA, NRO VA, NSO offset, or file offset is used in a test expectation. For that reason there is no mixed address convention in this report. Any later static or runtime addendum must label each address with exactly one convention and must not combine conventions in one column.

---

## 2. Evidence status and scope limit

| Claim class | Result |
|---|---|
| Lifetime findings from `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md` | **UNKNOWN — input missing; branch stopped** |
| Target callback registration contract | **UNKNOWN** |
| Target invocation and NULL-callback behavior | **UNKNOWN** |
| Target teardown, drain, clear, or module-unload behavior | **UNKNOWN** |
| Target lock, atomic, reference-count, barrier, or thread-affinity rule | **UNKNOWN** |
| Existence of any callback/teardown race or lifetime defect | **UNKNOWN — no claim made** |
| Test design in this report | **PROPOSED — NOT TESTED** |
| Binary disassembly, runtime, emulator, or console work | **NOT TESTED** |

**Consequence:** the design uses neutral state names and event names. It does not assign target-specific addresses, callback slot counts, table sizes, return codes, or timeout values. Those values must come from the exact Phase 3 report and an approved target contract.

**No defect claim:** a missing report is not evidence of a bug. A lock-free pattern, a plain load, a NULL check, or an absent caller would not by itself prove a race or a use-after-free. This report makes none of those claims.

---

## 3. Safety boundary and test fixture

### 3.1 Allowed environment

- Use only an **owner-controlled project test fixture** (a dedicated test device or a project-owned emulator/test harness). Do not use a shared, production, or third-party device.
- Run only benign, documented calls. Do not target another process, service, account, or network endpoint.
- Record the target build label and artifact hashes before the first action. If the target identity is not reproducible, do not start.
- For any probe that overlaps invocation with teardown, use a fixture that can contain a fault (project-owned emulator or restorable test image). If no such fixture exists, keep that probe **NOT TESTED** and use static review only.

### 3.2 Benign callback rules

The test callback must be self-contained and boring:

1. It uses only test-owned state that remains valid for the whole test process.
2. It increments an entry counter and an exit counter, records its callback ID, thread ID, and sequence number, and returns.
3. It must not write to provider memory, free memory, re-register itself, call teardown, or access unvalidated pointers.
4. For the drain probe only, it may wait on a test-owned gate. It must still use only test-owned state. It must not dereference provider-owned state while parked.
5. It must return promptly when the gate opens or when the watchdog abort path releases it.

### 3.3 Explicit exclusions

This design does **not** include and must not be extended with:

- invalid callback pointers, malformed callback tables, or wrong-size copies;
- attempts to free, reuse, or overwrite provider memory during a callback;
- memory spraying, heap grooming, stale-pointer reuse, or corruption detection by corruption;
- forced module unload/reload around a live callback target;
- signal, exception, power-loss, or reset tests while a callback is active;
- timing stress loops intended to hit a narrow race;
- privilege changes, access-control bypass, or tests on unauthorized targets.

If a question can be answered only by one of those actions, mark it **UNTESTABLE under this design**, not “passed”.

### 3.4 Minimum observability

Available observability is limited to:

- documented API result codes, if the interface returns one;
- sanctioned harness events written by the test driver;
- benign callback entry/exit counters and callback IDs;
- thread ID and monotonic sequence number per event;
- test-owned gate state;
- teardown-return event and process-alive event;
- independent watchdog state.

Do not depend on reading arbitrary target memory. Intrusive debugger or hardware-breakpoint use changes timing and is a separate, contained experiment, not part of this baseline design.

### 3.5 Log integrity

The harness writes a persistent log to host-side storage or separate test storage:

- Write `INTENT` before each action, flush, then perform the action.
- Write `DONE` or `ERROR` after the action, flush again.
- Give every event a unique run ID and a strictly increasing sequence number.
- Keep old logs; use a new run ID for each attempt.
- A gap in sequence numbers, a failed flush, a truncated final record, or a lost host-storage connection is a **data-loss stop condition** (§9).

---

## 4. State model

These states are test-design labels. They are **not** claims about an internal target state machine.

| State | Meaning | Required invariant |
|---|---|---|
| `S0_NO_CALLBACK` | Test instance is ready; no callback is registered | Callback entry count is 0 |
| `S1_REGISTERED_IDLE_A` | Callback A is registered; no invocation is active | No callback A entry is pending |
| `S2_INVOKING_A` | Callback A has been entered and has not returned | Exactly one A invocation is active |
| `S3_RETURNED_A` | Callback A returned; instance is idle with A still the current registration | A entry count equals A exit count |
| `S4_REGISTERED_IDLE_B` | Callback B replaced A while idle; no invocation is active | A must not run again; B has 0 entries so far |
| `S5_TEARDOWN_REQUESTED_IDLE` | Teardown started with no callback in flight | No new invocation is permitted |
| `S6_TEARDOWN_DRAINING_A` | Teardown was requested while callback A is in flight | No new callback may enter; exactly one A callback may finish |
| `S7_TEARDOWN_COMPLETE` | Teardown returned successfully | Entry count equals exit count; no callback event after `TD_DONE` |
| `S8_STOPPED_FAULT` | Any unexpected event, timeout, log fault, or process fault stopped the run | No further target action is allowed |
| `SX_PROCESS_EXIT` | Test process or fixture exited after a clean `S7` | Log was flushed before exit |

### 4.1 Expected state transitions

| Test action | Expected transition | Status |
|---|---|---|
| Register A from `S0` | `S0 → S1` | Design hypothesis |
| Invoke A and return from `S1` | `S1 → S2 → S3` | Design hypothesis |
| Register B from `S3` | `S3 → S4` | Design hypothesis |
| Invoke B and return from `S4` | `S4 → S2(B) → S3(B)` | Design hypothesis |
| Teardown from `S1`/`S4` without invocation | `S1|S4 → S5 → S7` | Design hypothesis; negative control |
| Invoke with no callback from `S0` | `S0 → S0` or documented error state, still no entry | Design hypothesis; gated negative control |
| Teardown from `S0` without registration | `S0 → S5 → S7` | Design hypothesis; negative control |
| Teardown requested while A is in flight | `S2 → S6 → S7` only after A exits | Design hypothesis; contained probe only |
| Any unexpected event | `→ S8` | Mandatory stop |

The transition `S6 → S7` before callback A exits is a **failure signature**, not an accepted transition.

---

## 5. Ordering assumptions

The following are test preconditions to verify. None is a finding about the target.

| ID | Assumption | Verification before use |
|---|---|---|
| O1 | One test instance and one driver control thread issue register, invoke, and teardown in the serialized cases. | Record owner, thread ID, and no external callers. |
| O2 | Registration completes before the first invocation in the baseline case. | `REG_DONE` is logged and flushed before `INV_INTENT`. |
| O3 | In the replacement baseline, callback A returns before callback B is registered. | `CB_EXIT(A)` is logged before `REG_INTENT(B)`. |
| O4 | In the teardown-without-invocation control, no invocation is issued before or after teardown. | Driver trace contains no `INV_INTENT` for that run. |
| O5 | The callback never calls register, invoke, or teardown. | Source review of the test callback. |
| O6 | The callback and its counters remain valid for the whole run. | Process-lifetime test allocation; no provider-owned state. |
| O7 | Logging is flushed before the next action; storage has reserved free space. | Harness self-check and free-space check. |
| O8 | The independent watchdog can abort a blocked wait without relying on the target. | Watchdog dry run on host. |
| O9 | No other applet activity, debugger, or profiler acts on the target during a serialized run. | Fixture checklist. |
| O10 | Target artifact identity and build label match the approved test manifest. | Hash and label recorded before run. |
| O11 | For the no-callback negative control, static evidence shows that the invocation path handles a NULL/absent callback before dispatch. | Exact Phase 3/static review evidence; otherwise do not run on device. |
| O12 | For the drain probe, the fixture can contain a fault and restore the snapshot. | Fixture capability check; otherwise do not run. |

If any assumption fails, do not continue. Mark the affected case **NOT TESTED** and record why.

---

## 6. Observable signals and event codes

### 6.1 Harness events

| Event | Meaning |
|---|---|
| `REG_INTENT(cb_id)` / `REG_DONE(status)` | Register a benign callback, or record that the call returned |
| `INV_INTENT(kind)` / `INV_DONE(status)` | Ask the target to invoke the current callback |
| `CB_ENTER(cb_id, seq, thread)` | Benign callback was entered |
| `CB_EXIT(cb_id, seq, thread, result)` | Benign callback returned |
| `GATE_HOLD` / `GATE_RELEASE` | Drain-probe gate was entered or released |
| `TD_INTENT` / `TD_DONE(status)` | Teardown was requested or returned |
| `WATCHDOG_FIRE(state)` | Independent watchdog expired |
| `LOG_FLUSH(seq, status)` | Log flush completed or failed |
| `PROC_EXIT(code)` | Process or fixture exit recorded by the host |

### 6.2 Expected signal patterns

- **Baseline invoke:** `REG_DONE(A) → INV_INTENT → CB_ENTER(A) → CB_EXIT(A) → INV_DONE → TD_INTENT → TD_DONE`.
- **Serialized replacement:** `... CB_EXIT(A) → REG_DONE(B) → INV_INTENT → CB_ENTER(B) → CB_EXIT(B) → ...`.
- **No callback registered:** `INV_INTENT → INV_DONE(unavailable/error/no-op)`, with **zero** `CB_ENTER` events.
- **Teardown without invocation:** `REG_DONE(A) → TD_INTENT → TD_DONE`, with **zero** `CB_ENTER` events.
- **Teardown with no registration:** `TD_INTENT → TD_DONE`, with **zero** `CB_ENTER` events.
- **Drain probe:** `CB_ENTER(A) → GATE_HOLD → TD_INTENT → GATE_RELEASE → CB_EXIT(A) → TD_DONE`. The last three events must be in that order. A `TD_DONE` before `CB_EXIT` is a failure signature.

---

## 7. Test matrix

All cases are **NOT TESTED**. They are listed for a future approved run.

| ID | Start state | Sequence | Expected observable | Key failure signature | Gate |
|---|---|---|---|---|---|
| `T-BASE-01` | `S0` | Register A → invoke A once → teardown | A enters once and exits once; A ID matches; no event after `TD_DONE` | Hang, wrong ID, duplicate entry, entry without exit, post-teardown entry | Static contract reviewed; baseline fixture ready |
| `T-BASE-02` | `S0` | Register A → invoke A → wait exit → register B → invoke B → teardown | A runs once, then B runs once; A never runs after B registration | A re-entry, B missing, stale ID, duplicate invocation | Same as `T-BASE-01` |
| `N-NOCB-01` | `S0` | Invoke with no callback registered → teardown | Safe no-op/error; zero callback entries; teardown returns; no fault | Callback entry, process fault, hang | **Only if O11 is proven**; on a fault-containing fixture until then |
| `N-TD-01` | `S0` | Register A → teardown **without invoking** → wait for teardown return → small observation window | Zero callback entries before, during, and after teardown; teardown returns | Spontaneous callback, callback after teardown, hang | Baseline fixture ready; do not invoke after teardown |
| `N-TD-02` | `S0` | Teardown with no registration and no invocation | Teardown returns; zero callback entries; no fault | Spontaneous callback, fault, hang | Baseline fixture ready |
| `C-DRAIN-01` | `S0` | Register A → invoke A → callback parks at test gate → request teardown → release gate after bounded hold | `TD_DONE` occurs only after `CB_EXIT(A)`; no new callback entry | `TD_DONE` before `CB_EXIT`; second entry; hang | **Contained fixture only** (O12); never on a production console |
| `S-LOG-01` | Host dry run, no target calls | Write intent/done events, flush, force one simulated log gap in a copy | Gap detector stops the run and preserves the earlier log | Gap not detected, overwrite of old log | Host only |
| `C-REPLACE-LIVE` | `S2` | Register B while A is in flight | Not specified; no safe expected result from missing input | Any result is observational only | **NOT TESTED** by this design; requires separate safety review |

### 7.1 Negative-control rules

The two required negative controls are `N-NOCB-01` and `N-TD-01`.

- **`N-NOCB-01` (no callback registered):** proves that the harness and observation path do not invent a callback entry when none was registered. It does not prove that a registered callback is safe, and it does not prove the absence of a race. If static evidence does not show a guarded NULL/absent-callback path, do not run it on the owner-controlled device. Keep it **NOT TESTED** or run it only in a fault-containing fixture.
- **`N-TD-01` (teardown without invocation):** proves that teardown itself does not produce a callback entry and that the harness can observe a clean teardown. It does not test the in-flight case. Do not follow teardown with an invocation unless a separate, approved contract says post-teardown invocation is guarded.
- **`N-TD-02` (teardown with no registration):** separates teardown behavior from registration behavior.

A pass in a negative control is not a pass for the lifetime question. Report it only for what it covers.

---

## 8. Failure signatures

| ID | Signature | Interpretation | Required action |
|---|---|---|---|
| `F-HANG-REG` | No `REG_DONE` before budget expires | Registration blocked or watchdog failed | Stop run; release helper gate; preserve log |
| `F-HANG-INV` | `INV_INTENT` logged, no `INV_DONE` before budget expires | Invocation blocked or callback did not return | Stop run; release gate in `finally`; preserve log |
| `F-HANG-TD` | `TD_INTENT` logged, no `TD_DONE` before budget expires | Teardown blocked, possibly waiting for a callback that cannot finish | Stop run; do not retry; preserve log |
| `F-NO-ENTER` | Invocation returns success but no `CB_ENTER` for a registered callback | Dispatch skipped or observation gap | Stop run; mark test invalid or failure |
| `F-NOCB-ENTER` | Any `CB_ENTER` in `S0`, `S5`, or `S7`, or in `N-NOCB-01` | Unexpected dispatch or callback after teardown | Stop immediately |
| `F-WRONG-ID` | `CB_ENTER` ID does not match latest registration | Stale or wrong callback selected | Stop immediately |
| `F-DUP` | More entries than issued invocations, or two entries for one invoke | Duplicate dispatch or harness defect | Stop immediately |
| `F-NO-EXIT` | `CB_ENTER` without matching `CB_EXIT` | Callback did not complete | Stop; watchdog handles hang |
| `F-EARLY-TD` | `TD_DONE` before `CB_EXIT` in `C-DRAIN-01` | Teardown returned while a callback was still in flight | Stop probe; do not repeat; mark drain not observed |
| `F-POST-TD` | `CB_ENTER` after `TD_DONE` | Callback after teardown completion | Stop immediately |
| `F-LOG` | Sequence gap, flush error, truncated tail, duplicate sequence, or storage loss | Data may be lost | Stop before next action; preserve all logs |
| `F-PROC` | Process crash, fault, watchdog reset, or unexpected exit | Safety boundary reached | Stop the whole campaign; no automatic rerun |
| `F-STATE` | Event order matches none of §6.2 and is not a documented benign result | Unknown behavior | Stop; mark UNKNOWN |

A failure signature is an observation about the test fixture and the tested path. It is not automatically a security defect claim. Reproduce only after review, and only with an approved safe plan.

---

## 9. Stop conditions that prevent hangs and data loss

### 9.1 Before any run

Do not start if any of these is true:

1. The exact Phase 3 input is still missing and no approved replacement evidence exists.
2. Target build label or artifact hashes are not recorded.
3. The callback contract, return codes, or accepted event set are unknown for the specific test.
4. `N-NOCB-01` would run on a device without proven NULL/absent-callback guard (`O11`).
5. `C-DRAIN-01` would run without a fault-containing fixture (`O12`).
6. Log storage has less than the reserved free space or cannot be flushed.
7. The independent watchdog or abort path failed its dry run.
8. Any external caller, debugger, profiler, or applet activity cannot be excluded.
9. The test callback source does not meet §3.2.

### 9.2 During a run

Stop immediately on the first occurrence of:

- a timeout in any state, or a gate held beyond its budget;
- `TD_DONE` before `CB_EXIT` in `C-DRAIN-01`;
- any callback entry when none is expected, or after teardown;
- wrong callback ID, duplicate entry, missing exit, or counter above the planned maximum;
- log write failure, flush failure, sequence gap, storage loss, or free space below reserve;
- process fault, unexpected exit, watchdog reset, or debugger stop;
- any event from an unexpected thread or external caller;
- planned attempt budget or wall-clock budget reached.

### 9.3 How stop conditions prevent hangs

- Every blocking wait has a short budget. The watchdog runs outside the target's callback path.
- A test-owned gate has a `finally` release so a timed-out callback cannot stay parked.
- The driver performs one action at a time. It does not retry a timed-out action in the same run.
- A timeout moves the run to `S8_STOPPED_FAULT`. It does not trigger a hard reset as “recovery”.
- A hung teardown is recorded and stopped. It is not followed by another teardown, invocation, or forced unload.

### 9.4 How stop conditions prevent data loss

- Write-ahead logging records intent before an action and completion after it.
- Flush before every action that could hang, fault, or end the process.
- Keep results on host-side or separate storage so target teardown cannot erase them.
- Preserve every previous run log; never overwrite logs between attempts.
- Stop before the log storage reserve is exhausted.
- After an unexplained fault, preserve the log and snapshot, and do not rerun until the cause is reviewed.

### 9.5 Post-run

- For a clean run, verify `entry_count == exit_count` and no event after `TD_DONE`.
- Export the log and a one-line manifest with run ID, target label, artifact hashes, start/end time, and result.
- Do not delete a failed-run log.
- Do not label an unexecuted case “pass”.

---

## 10. Race windows untestable with available observability

The observability in §3.4 can show event order at the test boundary only. It cannot show instruction-level or memory-level order.

| Race window or question | Why available observability cannot test it safely | Status |
|---|---|---|
| Multi-slot table copy/clear concurrent with a slot read | API logs see only before/after. They do not show a torn snapshot or which bytes were visible during the copy. | **UNTESTABLE** at API level; needs instruction/memory trace in a contained setup |
| Store visibility and ordering across cores | Logs do not show acquire/release ordering, cache visibility, or barrier behavior. Timestamps from different cores are not a memory-model trace. | **UNTESTABLE** with event logs |
| Dispatcher check-then-use window (for example, NULL check before indirect call) | The gap cannot be hit deterministically at API level. Breakpoints change timing and may hide the window. | **UNTESTABLE** without intrusive instrumentation |
| Registration or replacement while a callback is already dispatched | `C-DRAIN-01` observes drain ordering only. It does not prove that a replacement write cannot overlap an instruction fetch, slot load, or call. | **PARTIAL observation only**; race window **UNTESTABLE** |
| Teardown reclaiming provider state while callback runs | Testing this could create a use-after-free or memory corruption condition. The safety boundary forbids it. The benign callback cannot stand in for a callback that dereferences provider state. | **EXCLUDED / UNTESTABLE under this design** |
| Stale callback target after module unload/reload | Proving a stale target requires unloading or remapping while a call can occur. That is outside the safe boundary. | **EXCLUDED** |
| Signal, exception, power-loss, or reset teardown | These are destructive or unrecoverable on the target and can lose state or logs. | **EXCLUDED** |
| Scheduler preemption, interrupt context, and exact thread migration | The harness does not control preemption points. Sensor/log resolution is too coarse. | **UNTESTABLE** |
| Compiler- or ABI-level timing (for example, copy helper entry, tail-call, CFI gate) | Not visible through the public event trace. | **UNTESTABLE** without static or contained instruction trace |
| Other hosts, variants, or retail-console builds | No target-specific artifacts or attribution are available. | **UNKNOWN / NOT TESTED** |

The drain probe does not close these windows. It can only show whether, for one benign callback, teardown returned before or after callback exit. A “teardown waits” result is evidence for that one path. It does not prove memory ordering, quiescence for all callbacks, or safety during provider reclamation.

---

## 11. Missing prerequisites

1. The exact input `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md` with bytes, SHA-256, build label, and citable sections.
2. Confirmation whether the adjacent `PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md` is an alias or a different document. Until confirmed, it stays a non-substitute.
3. Target build identity and artifact hashes for the owner-controlled fixture.
4. The callback API contract: accepted callback shape, return behavior, NULL/absent-callback rule, replacement rule, and post-teardown rule.
5. Static evidence for the no-callback negative control (`O11`).
6. Static or design evidence for teardown drain and for the allowed use of callback state.
7. A fixture that can contain a fault for `C-DRAIN-01`, or a decision to leave it untested.
8. A tested independent watchdog, gate-release path, and host-side log storage with reserve capacity.
9. Timeout values and event budgets approved for the fixture. This report does not invent target-specific numeric values.

Until prerequisites 1–5 are met, the baseline can only be described, not executed on a device.

---

## 12. Verdict

**UNKNOWN for lifetime findings. PROPOSED design, NOT TESTED.**

- The exact named Phase 3 input is absent in the workspace and in `origin/main` `b869ebe`. The branch that would convert its findings is stopped and marked **UNKNOWN**.
- No finding was imported from the similarly named file.
- The design defines states, ordering assumptions, signals, failure signatures, negative controls, stop conditions, and untestable windows.
- No callback/teardown race, use-after-free, crash, exploit primitive, privilege escalation, or jailbreak is claimed.
- No instruction in this report is intended to trigger memory corruption.

---

## 13. Evidence ledger

**VERIFIED (by this task):**

- Required file `PEER_WKC_CALLBACK_LIFETIME_TEARDOWN.md` is absent from the workspace and from `origin/main` `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2` (0 tree matches; `cat-file -e` exit 128).
- `origin/main` moved from `3981103…` to `b869ebe…` during the input check.
- Adjacent disambiguation file `reports/peer-wkc-callback-lifetime-synchronization/PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md`: 51,900 bytes, SHA-256 `dfd49522b7f6dad9fc9ea0f9e691a4998eebbd938a7d6ed1bf3fe41f52aaca68`, present at `origin/main` and in the workspace with the same hash.
- No test, binary analysis, emulator run, or console action was performed for this report.

**REPORT-CITED (from exact named input):** none, because the input is absent.

**INFERRED:** none about target behavior. State transitions and expected event orders in §4–§7 are design hypotheses only.

**NOT TESTED:** all runtime behavior, binary behavior, callback safety, teardown drain, hang behavior, log integrity on target, and authenticity/console attribution.

**UNKNOWN:** every target-specific lifetime finding; API return codes; NULL-callback behavior; post-teardown behavior; synchronization primitives; thread rules; module-unload timing; other hosts and variants.

**Counter-evidence and limits:**

- Absence of the report is not evidence of a defect.
- A negative control with no registered callback cannot prove registered-callback safety.
- API event ordering cannot prove atomicity or memory ordering.
- A clean teardown-without-invocation control cannot prove safe teardown with an in-flight callback.
- The adjacent file was identified only to avoid accidental substitution. No finding from it is used here.

---

## 14. Self-review checklist

| # | Requirement | Result | Evidence |
|---:|---|---|---|
| 1 | Use the exact named Phase 3 input; do not substitute a similarly named file; mark absent input UNKNOWN | DONE | §1.1: exact file absent; §1.2: adjacent file explicitly not used; §2: lifetime findings UNKNOWN; §13 |
| 2 | Create the required output file with the exact name | DONE | This file: `PEER_WKC_TEARDOWN_SYNCHRONIZATION_TEST_DESIGN.md` |
| 3 | Define states for registration, invocation, and teardown | DONE | §4 state model and §4.1 transitions |
| 4 | Define ordering assumptions | DONE | §5 O1–O12, each tied to a pre-run check |
| 5 | Define observable signals | DONE | §3.4–§3.5 and §6 event codes and signal patterns |
| 6 | Define failure signatures | DONE | §7 matrix and §8 F-HANG through F-STATE |
| 7 | Include negative control with no callback registered | DONE | `N-NOCB-01` in §7; gated by O11 and §9.1 |
| 8 | Include negative control with teardown without invocation | DONE | `N-TD-01` and `N-TD-02` in §7 and §7.1 |
| 9 | Specify stop conditions that prevent hangs or data loss | DONE | §9 pre-run, during-run, hang, data-loss, and post-run rules |
| 10 | State which race windows remain untestable with available observability | DONE | §10 table separates API-observable, excluded, and unknown windows |
| 11 | Convert lifetime findings into target-specific expectations | **MISSING — blocked** | §1.1 exact input absent; §2; §11 prerequisite 1. Generic design only; never presented as findings |
| 12 | Do not include instructions to trigger memory corruption | DONE | §3.2 benign callback rules; §3.3 exclusions; §10 excluded windows; §12 |
| 13 | Record artifact filename, label, bytes, SHA-256 where available; separate identity levels | DONE | §1.1 required file: absent, N/A; §1.2 adjacent file: bytes/hash/label recorded; §1.3 identity table |
| 14 | State address convention for every address; do not mix conventions | DONE | §1.4: no binary addresses cited; no convention mixing |
| 15 | Cite evidence for material claims; separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | DONE | §1, §2, §10, §11, §13; each state/event expectation is labelled as hypothesis or NOT TESTED |
| 16 | Do not claim a vulnerability, race, crash, exploit, privilege escalation, or jailbreak without proof | DONE | §2 no defect claim; §8 failure-signature limit; §12 verdict; §13 |
| 17 | Keep runtime checks benign and only on the owner-controlled project fixture | DONE | §3 allowed environment and exclusions; §9 gates; no runtime performed |
| 18 | Plain-language summary and self-review at end | DONE | Plain-language summary at top; this §14 at end |

**Honesty note:** I did not analyze any binary for this report and did not execute any test. All target behavior is UNKNOWN because the exact named input is absent. The adjacent file’s identity was checked, but its findings do not appear here. The largest gap is requirement 11: without the named input, target-specific expected results cannot be stated honestly.
