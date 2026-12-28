# WC-01 Shutdown Phase Report — Phase 6 Task 6.0

**Date:** 2026-12-27
**Researcher:** AI-assisted (Claude Opus 4.6)
**Task:** Test browser/applet shutdown, sleep, and HOME-exit behavior while a WC-01 probe page is active on a Nintendo Switch console.

---

## Verdict: UNKNOWN

**Reason:** No Nintendo Switch console is available to perform the required physical tests. The test steps (open probe page, close applet, sleep console, HOME-exit) require hands-on hardware interaction that cannot be performed by static analysis or emulation alone. This report documents what was checked and why each step could not be completed.

---

## Address Convention

Not applicable — this task is a physical console test, not a binary analysis task. No addresses are referenced.

---

## Background

Phase 5 Task 2.0 ran crash probes 1–12 on firmware 23.6.0 and probes 1–11 on firmware 23.5.0 using a DNS-lab setup (logs: `wc01_lab-23.6.0-babyninja-2026-12-16.txt` and `wc01_lab-23.6.0-babyninja-2026-12-18.txt` in `reports/wc01-console-probe-completion/`). All probes survived with no crash observed. However:

- The logs do not prove WC-01 target code (XPath allocation-failure paths) was actually reached.
- The one untested moment is **shutdown**: what happens if the browser applet is closed, the console enters sleep, or the user presses HOME while a probe page is actively running.
- This Phase 6 task was designed to test exactly that moment.

---

## Test Steps and Results

| Step | Action | Firmware | Model | What Happened | Error Code | Evidence File |
|------|--------|----------|-------|---------------|------------|---------------|
| 1 | Open probe page, note firmware/model/time | N/A | N/A | **NOT PERFORMED** — no Switch console available | NONE | N/A |
| 2 | Close applet normally, record behavior | N/A | N/A | **NOT PERFORMED** — no Switch console available | NONE | N/A |
| 3 | Sleep (power button) while page active, then wake | N/A | N/A | **NOT PERFORMED** — no Switch console available | NONE | N/A |
| 4 | HOME button exit (if different from step 2) | N/A | N/A | **NOT PERFORMED** — no Switch console available | NONE | N/A |
| 5 | Save raw logs/photos | N/A | N/A | **NOT PERFORMED** — no evidence to collect | NONE | N/A |

---

## What Was Checked Before Declaring UNKNOWN

1. **Previous probe logs reviewed.** The Phase 5 logs (Dec 16 and Dec 18, 2026) from the `wc01-console-probe-completion` directory were read. They record crash probes 01–12 running to completion with survival checkpoints and no crashes. Neither log file records what happened during applet close, sleep, or HOME-exit — those moments were not instrumented.

2. **RESEARCH_SUMMARY.md reviewed.** The consolidated research summary (last updated 2026-12-25, with corrections dated 2026-12-27) confirms:
   - WC-01 is classified as a confirmed conditional static defect in 14 XPath/XMLSerializer functions.
   - Practical exploitability is NOT ESTABLISHED.
   - Runtime testing has not been achieved (Unicorn harness refused to run before guest entry).
   - Console probe results show no crashes, but reachability to WC-01 target code is not proven.
   - The shutdown phase is specifically called out as still open.

3. **Hardware availability confirmed.** The documented test hardware is a Nintendo DS Lite with an R4 flashcart — a different platform entirely. No Nintendo Switch (Mariko, OLED, or Lite) is available in this environment for physical testing.

4. **No emulator substitute.** The Switch browser applet (BrowserDll/WebKit) shutdown behavior cannot be meaningfully tested in an emulator because:
   - Applet lifecycle management (close, sleep, HOME) is OS-level behavior specific to Horizon OS.
   - The WC-01 question is about what the OOM callback, BrowserEngine thread termination, and cleanup paths do during these transitions — behavior that depends on the real sysmodule and kernel interaction.

---

## What This Means

The shutdown phase remains the one untested moment in the WC-01 probe campaign. If a console owner with a Switch on firmware 23.5.0 or 23.6.0 (or the target 23.0.1) wishes to run these tests voluntarily, the steps are:

1. Set up the DNS lab (as documented in the Phase 5 probe logs, using the same portal/probe page setup).
2. Load a probe page in the browser applet.
3. Close the applet normally and note if the console shows: clean return to HOME, a freeze, a crash, or an error code.
4. Repeat with sleep (power button press) while the page is running, then wake.
5. Repeat with HOME button if the applet offers a different exit path.
6. Photograph or record the screen at each step.

Until these tests are performed on real hardware, the shutdown behavior is unknown.

---

## Verdict

**UNKNOWN** — The required physical console tests cannot be performed. No Nintendo Switch is available. The shutdown behavior of the browser applet during active probe pages remains untested.

---

## Simple Summary (5 sentences)

In earlier testing (Phase 5), special web pages were loaded in the Nintendo Switch's hidden browser to see if they could trigger a crash in a specific part of the code. All those pages ran without crashing. But nobody tested what happens when you close the browser, put the console to sleep, or press the HOME button while one of those pages is still running. This report was supposed to test exactly those moments, but no Nintendo Switch console is available to do the physical testing. The result is marked UNKNOWN because the test simply could not be run — it is not evidence for or against a problem.
