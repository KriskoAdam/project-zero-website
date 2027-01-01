# Dynamic Phase 12 Reports

This folder holds Project Zero **Phase 12 dynamic-analysis reports** only.
They are kept separate from the earlier static-analysis reports in the
parent `reports/` folder, so dynamic results are easy to find and are
never mixed with static reading reports.

Phase 11 is the last normal static phase. Phase 12 changes the work:
instead of only reading code, researchers run small pieces of Switch code
on their own computer in a controlled harness (for example Unicorn),
force the bad case, and record what really happens. No real console is
needed and nothing can brick.

## Structure

One subfolder per task:

```text
reports/dynamic-phase12/
  README.md
  <task-slug>/
    PHASE12_XX_<NAME>.md
    evidence files (text only)
  <task-slug>_v2/        repeat submissions, never overwritten
```

## Evidence rules

- Verdict per area: CONFIRMED, REFUTED or UNRESOLVED. Honest
  DONE / PARTIAL / UNKNOWN / MISSING status, with a GLOBAL SELF-REVIEW.
- Evidence is the real output from the researcher's own computer:
  exact command, raw output, script as text, hashes and addresses.
  Never copy an AI answer without running it.
- Work with AI as usual: prompt into your own AI, output checked in the
  DeepSeek loop (rounds admitted in the report), RedteamAgents only if
  the AI stops or refuses.
- Scripts are text evidence only and are never executed by reviewers.
  No binaries, no RAR, no Nintendo binaries, no keys, tokens or private
  paths.
- A crash inside Unicorn is evidence about that code piece, not yet a
  jailbreak. Write it that way.
- Do not re-hunt bugs already fixed in firmware 23.6.0.
- Goal stays the same: a software-only jailbreak for Mariko.
