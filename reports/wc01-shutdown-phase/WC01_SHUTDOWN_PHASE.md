# WC-01 Shutdown Phase Report — Phase 6 Task 6.0

**Date:** 2026-12-27
**Tester:** Console owner (voluntary, own hardware)
**Assisted by:** AI (Claude)
**Task:** Observe what the Nintendo Switch browser applet does when it is closed, when the console sleeps, or when HOME is pressed, while a WC-01 probe page is active.

---

## Verdict: UNKNOWN

The shutdown moment could not be tested. On firmware 23.0.0 the console's built-in browser applet never opened: when the connection/registration flow was triggered, the console displayed **"A system update is required before you can proceed"** and offered only Cancel or Update. The owner chose **Cancel** and did not update (the task forbids updating). Because no probe page ever became active in the browser, there was no active page to close, sleep, or HOME-exit. This is a genuine result, not a test failure on the owner's part.

---

## Address / identifier convention (stated once)

This is a physical console test, not a binary analysis task, so there are no ELF/NRO code addresses in this report. Network addresses that appeared in the lab log are local home-network addresses only; they are redacted in the attached log as `<pc-ip>` (the lab PC) and `<switch-ip>` (the console), matching prior project convention. No numeric console error code was shown by the console (see table).

---

## Setup actually used

- **Console:** Nintendo Switch, Mariko (owner-reported), unmodified / stock. Firmware **23.0.0** (owner-reported, read from System Settings → System → Current version; not independently verified).
- **Method:** Local DNS + web "captive-portal" lab on the owner's PC. A local DNS server answered the console's connectivity-check lookups with the PC's address; a local web server served a probe page. The probe page, had it opened in the browser, would have run light WC-01-relevant XPath activity (`count()`, `boolean()`, `ceiling()`, `floor()`, `contains()`, predicates — mapping to the WC-01 functions FunCount, FunBoolean, FunCeiling, FunFloor, FunContains, evaluatePredicate) and sent a once-per-second heartbeat beacon back to the PC.
- **Why the heartbeat matters:** if the browser had opened and run the page, the PC log would show `/log` heartbeat beacons. Their presence/absence is the objective signal of whether the page was ever actually live.

---

## What happened (observations)

1. The DNS redirect worked: the console (`<switch-ip>`) looked up `ctest.cdn.nintendo.net` and the lab answered with the PC address (`<pc-ip>`).
2. The console repeatedly fetched the test page as part of its own internet-connectivity check (host `ctest.cdn.nintendo.net`, path `/`), roughly every few seconds from 23:35:39 to 23:36:40 local time.
3. **No `/log` heartbeat beacons were ever received.** This means the browser applet never actually opened and ran the page — only the console's background connectivity check reached the server.
4. On screen, instead of the browser opening, the console showed: **"A system update is required before you can proceed."** with **Cancel** and **Update** options.
5. The owner selected **Cancel** and did **not** update. The console remained on firmware 23.0.0.

---

## Required table

| Step | Firmware | Model | What happened | Error code or NONE | Evidence file |
|------|----------|-------|---------------|--------------------|---------------|
| 1 — Open probe page, note firmware/model/time | 23.0.0 | Mariko | Connectivity check reached the page (first contact 23:35:39 local), but the **browser applet did not open**; console demanded a system update instead. No probe page became active (no heartbeats). | NONE (message: "A system update is required before you can proceed."; no numeric code) | wc01_shutdown_lab_REDACTED.log ; evidence_01_system_update_required.jpg |
| 2 — Close applet normally | 23.0.0 | Mariko | NOT PERFORMED — no applet/probe page was ever open to close. | NONE | evidence_01_system_update_required.jpg |
| 3 — Sleep (power) while page open, then wake | 23.0.0 | Mariko | NOT PERFORMED — no applet/probe page was ever open. | NONE | evidence_01_system_update_required.jpg |
| 4 — HOME exit while page open | 23.0.0 | Mariko | NOT PERFORMED — no applet/probe page was ever open. | NONE | evidence_01_system_update_required.jpg |
| 5 — Save raw logs/photos | 23.0.0 | Mariko | DONE — PC-side lab log and a photo of the update-required dialog were saved. | NONE | wc01_shutdown_lab_REDACTED.log ; evidence_01_system_update_required.jpg |

---

## Evidence files (attached)

- `wc01_shutdown_lab_REDACTED.log` — the lab PC log. Shows the console's connectivity-check fetches of the probe page and the complete **absence of heartbeat beacons**, i.e. the browser never ran the page. Local IPs redacted.
- `evidence_01_system_update_required.jpg` — photo of the console screen showing "A system update is required before you can proceed." with Cancel (highlighted) and Update. Cancel was chosen; no update was performed.

---

## Interpretation and limits (honest)

- This result says **nothing** about WC-01 exploitability. It only shows that, on firmware 23.0.0, the captive-portal browser needed to run the probe is gated behind a system-update demand that the task forbids satisfying.
- The exact internal reason for the update demand was not determined. The observation is limited to what the console displayed and what the lab logged. No claim is made beyond that.
- The console's Mariko identity and the 23.0.0 firmware are owner-reported and not independently verified.
- The shutdown moment (close / sleep / HOME while a WC-01 page is active) therefore remains untested on 23.0.0. On the firmware versions where the Phase 5 probes did open (23.5.0 / 23.6.0), this specific shutdown test has still not been run.

---

## What would be needed to actually complete this task

A console on a firmware where the browser applet opens without an update wall (e.g. the 23.5.0 / 23.6.0 consoles used in Phase 5), run by its owner voluntarily, so that a probe page can be made active and then closed / slept / HOME-exited while the heartbeat log records the moment. Updating the 23.0.0 console is explicitly out of scope and was not done.

---

## Verdict

**UNKNOWN**

---

## Simple summary (5 sentences)

The goal was to see what the Switch's hidden browser does if you close it, sleep the console, or press HOME while a test page is running. To reach that browser on this console (firmware 23.0.0), the console instead popped up a message saying a system update is required before it would continue. The owner correctly chose Cancel and did not update, because updating is not allowed for this research. That means the browser never opened, so there was no running page to close or interrupt, and the test could not actually be done. The honest result is UNKNOWN, and it is backed by a PC log (showing the browser never ran the page) and a photo of the update message.
