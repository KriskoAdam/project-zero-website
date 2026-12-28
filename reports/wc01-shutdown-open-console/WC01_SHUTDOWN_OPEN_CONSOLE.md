# WC-01 Shutdown Test — Phase 7, Task 7.0

**Project:** PROJECT ZERO — Nintendo Switch Mariko / Horizon OS  
**Task:** Observe the shutdown moment only: close applet, sleep/wake, and HOME exit while a probe page is open.  
**Report status:** Evidence review completed; requested shutdown actions are not yet documented for the owner’s console.  
**Final verdict:** `UNKNOWN`

## 1. Executive Summary

The specified Phase 6 report and the Phase 5 console-probe package were reviewed. They show that probe pages were opened during prior sessions and that some prior crash-probe sequences completed, but the supplied evidence does not record the three shutdown transitions required here: closing the applet, sleeping and waking the console, or exiting with HOME while the probe is active.

The user’s earlier chat messages reported firmware 23.5.0 and that the WC-01 page loaded in a prior session. For this Phase 7 run, no fresh console screen, current model/firmware record, timestamped shutdown log, or photo was supplied in `D:\Adam reports\WC`. The exact device model and all three shutdown results therefore remain **UNKNOWN**. No firmware update was attempted or requested by this report. The result does not establish whether WC-01 code was reached.

The phrase “the probes survived” is supported only for the specific prior crash-probe sequences that emitted completion markers in the older logs. It cannot be applied to closing, sleep/wake, or HOME for this task because those transitions are not recorded.

## 2. Artifact Provenance and SHA-256

All remote artifacts below were retrieved from the public repository `KriskoAdam/project-zero-website`. The ZIP and its reports are supplied research records; the two text logs are prior server-side records attributed to testers and are not logs from the owner’s current shutdown session.

| Artifact | Size | SHA-256 | Firmware/model attribution and origin | Relevance / limit |
|---|---:|---|---|---|
| `WC01_SHUTDOWN_PHASE.md` | 6,933 bytes | `b7949db3f4d2dc0bc03fbf180c1a3c48c4ccd568cf6159ae3fe304c4bd168526` | GitHub `reports/wc01-shutdown-phase/`; describes a Mariko, 23.0.0 console as owner-reported. | Phase 6 result is UNKNOWN: browser did not open; update prompt was cancelled. No shutdown transition was tested. |
| `Task2_Final_Package.zip` | 10,221 bytes | `18245cb945497f1fb8152f93cdd42076422c84699680a74e539ee45de6d7bb3f` | GitHub `reports/wc01-console-probe-completion/`; documentation/evidence package for earlier Phase 5 work. | ZIP inventory reviewed. It contains reports, audit documents, CSVs, and an input hash manifest. |
| `reports/WC01_CONSOLE_PROBE_COMPLETION.md` (inside ZIP) | 8,367 bytes | `eb2f00d5a92d6857ac7000ed8c3b06017cbaf2e3dbfe4c77211e0e11b6889aa8` | Attributed in document to Valtranx, 2026-12-26; retrospective consolidation. | Says close/reboot persistence remained untested; withdraws an earlier overbroad probe-coverage claim. |
| `reports/missing_evidence.md` (inside ZIP) | 2,791 bytes | `7001228d4e7456f85323c8f14453b0c0c979399e75dd709060866b8e79f4f8ed` | Same package. | Records missing later logs/photos and that persistence across close or reboot had no result. |
| `reports/documentation_audit.md` (inside ZIP) | 5,659 bytes | `29d0c7f0ac1492d409ba1d899d53edf5b980750c1aa2e9fca9549ca2c3349673` | Same package; documentation only. | Used to assess attribution, overlap, and limits in the supplied evidence. |
| `reports/evidence_inventory.csv` (inside ZIP) | 1,839 bytes | `0db2caa652d27b112521e2cd7dcbb4b22276bc736d9982abba1107232f3d5622` | Same package; inventory metadata. | Identifies the earlier records and their attributed sources. |
| `reports/input_sha256.txt` (inside ZIP) | 789 bytes | `9e473b23a0a04749f2c5e152ee83cac96bce15fa584a55af5f085abb69965010` | Same package; input checksum manifest. | Checksums are for the package’s supplied input copies; they do not authenticate original authorship or custody. |
| `wc01_lab-23.6.0-babyninja-2026-12-16.txt` | 73,312 bytes | `ac262d49123d98dc176632c70124ded498af313352373ec89abb958413090b3c` | GitHub probe-completion directory; filename attributes 23.6.0; model/tester identity not independently verified. | Contains page-loaded and crash-probe activity; no close, sleep/wake, or HOME result. |
| `wc01_lab-23.6.0-babyninja-2026-12-18.txt` | 117,887 bytes | `0b5613be5e95fe137badf83e983a72dd75420268d074ab0a772fb12671ecf4af` | Same directory; filename attributes 23.6.0; model/tester identity not independently verified. | Contains page-loaded and crash-probe activity; no close, sleep/wake, or HOME result. |

The documentation and inventory files above were inspected to reconcile attribution and missing-evidence statements; none supplies a shutdown-session record. The package’s inventory records earlier source files and checksums, but those checksums do not authenticate authorship or establish that the records came from the owner’s console.

### Address convention

This is a physical-console evidence review, not a firmware disassembly. **No ELF VA or NRO file-offset addresses are used.** The redacted logs replace network addresses with `<ip>`; no numeric console error code relevant to this shutdown test is recorded.

## 3. Console, Firmware, and Probe-Open Status

| Required fact | Current evidence | Status |
|---|---|---|
| Console model for this shutdown run | No current model photo or session record in the target folder. Earlier project context identifies the research console as a Switch Mariko, but that does not prove this run’s device identity. | **UNKNOWN** |
| Firmware for this shutdown run | Earlier user message reported 23.5.0; no fresh system-version capture was supplied with this task. | **INFERRED / owner-reported context only** |
| Probe page open for this shutdown run | Earlier user chat said the WC-01 lab worked. Prior repository logs prove page-loaded markers for their recorded sessions, not for a new current session on the owner’s console. | **UNKNOWN for this run** |
| Update prompt during this run | No new prompt was reported. Phase 6’s 23.0.0 report says its prompt was cancelled. | **UNKNOWN for this run** |

If an update prompt appears during a future attempt, the task’s rule is to select **Cancel**, stop the attempt, and record that outcome. Do not update firmware for this task.

## 4. Prior Findings Relied Upon

- **VERIFIED from the supplied Phase 6 report:** its 23.0.0 console never opened the browser applet; it showed an update-required dialog, which the owner cancelled. Close, sleep/wake, and HOME were therefore not performed in that session.
- **VERIFIED from the package’s reports and logs:** earlier sessions recorded page-loaded markers and crash-probe completion. The raw logs are attributed to 23.6.0 by their filenames, but the documentation audit notes that model, tester, session-to-device mapping, and firmware attribution cannot all be independently established from the logs alone.
- **VERIFIED from `WC01_CONSOLE_PROBE_COMPLETION.md` and `missing_evidence.md`:** persistence across applet close or reboot had no documented result. The corrected coverage statement excludes the withdrawn claim that all twelve probes survived on both firmware versions.
- **UNKNOWN:** whether any old run included sleep/wake or HOME. The reviewed records do not contain evidence for those actions.

## 5. Shutdown-Test Results

| Required step | Firmware / model for this run | Result | Evidence | Status |
|---|---|---|---|---|
| Open the probe page and confirm it loaded | Not freshly recorded; model unknown | No current photo or log was supplied. Earlier chat states that the lab page worked in a prior session. | No current-session artifact in target folder. | **UNKNOWN** |
| Close the applet while the page is active | Not recorded | No action result or post-close heartbeat/log evidence supplied. | None for this transition. | **NOT RECORDED** |
| Sleep and wake while the page is active | Not recorded | No action result or post-wake heartbeat/log evidence supplied. | None for this transition. | **NOT RECORDED** |
| Press HOME while the page is active | Not recorded | No action result or post-HOME heartbeat/log evidence supplied. | None for this transition. | **NOT RECORDED** |
| Firmware-update dialog handling | Not recorded for this run | No current prompt evidence. Prior Phase 6 report records Cancel on 23.0.0 only. | Phase 6 report only; different session. | **UNKNOWN** |

The Phase 5 logs’ `probe-loaded` and `crashprobe-*` markers establish only that their recorded page/probe sequences ran. Keyword review of both 23.6.0 logs found no observed close, sleep, wake, or HOME transition; the matching “applet”/“sleep” text is startup guidance, not a recorded result.

## 6. Counter-Evidence and Alternative Explanations

1. **A prior page load is not proof of this session’s page load.** The user’s earlier message and third-party logs support that the setup worked before, but neither records a current shutdown test.
2. **Crash-probe survival is not shutdown survival.** Completing a JavaScript or DOM stress sequence while the applet stays open does not demonstrate persistence across applet teardown, sleep/wake, or HOME exit.
3. **No heartbeat after a transition would be ambiguous by itself.** It could indicate that the applet stopped, the network disconnected, the lab server stopped receiving requests, or the page was unloaded. A photo/video plus timestamped server log and explicit action notes are needed to interpret it.
4. **Historical device attribution is limited.** Public logs and the retrospective package concern named testers or anonymized sessions; they cannot be silently assigned to the owner’s Switch.
5. **No update wall was reported now.** The lack of a report is not evidence that one did not appear; if it does appear, cancel and stop as instructed.

## 7. Missing Evidence and Next Required Records

To replace `UNKNOWN`, the console owner must provide evidence for a single identified console and firmware version:

1. A photo or written capture of the console model and current firmware version for this test.
2. A photo/video confirming the probe page is visibly open before each transition, plus the matching timestamp or page-loaded marker from the lab log.
3. For each transition (close, sleep then wake, HOME), the action time, what appeared on screen, whether the applet returned/closed/reloaded, and the corresponding timestamped log after the action.
4. The raw log and original photos/video for this session, with filenames and hashes. Do not substitute the old 23.6.0 tester logs for these records.
5. If an update-required screen appears: photo it, select Cancel, stop, and record that the shutdown step was not performed.

Do not state that WC-01 code was reached unless the current-session logs identify the corresponding probe markers. Do not report “the probes survived” for the shutdown sequence until the evidence shows survival through that specific transition.

## 8. Final Conclusion

**Final verdict: `UNKNOWN`**

The review confirms that prior WC-01 probe pages opened in some recorded sessions, but no evidence establishes the close, sleep/wake, or HOME result on the owner’s console. The current run’s model, firmware capture, page-open confirmation, and shutdown logs/photos are missing. No claim is made that WC-01 code was reached or that the probes survived these shutdown transitions. No firmware update was performed as part of this work.

## Five-Sentence Simple Summary

1. Older records show that WC-01 probe pages opened on some testers’ consoles.
2. Those records do not show what happened when the browser was closed, the console slept and woke, or HOME was pressed.
3. We do not yet have a current photo or log identifying your console and firmware for this shutdown test.
4. So we cannot say that the probes survived these shutdown actions or that WC-01 code was reached.
5. The honest verdict is UNKNOWN until you provide the photos and log from those actions.
