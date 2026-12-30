# Tasks: fast AI workflow

## Source of truth
- Live board: Upstash KV key `pz:tasks-data:v27`, record
  `{ version: 27, updatedAt, tasks: [...active...], archived: [...] }`.
  The active list is shown exactly as stored — no seed injection,
  no renumbering, no phase projection.
- Seed (fallback + reset target): `lib/tasks.ts` (`researchTasks`,
  English only, Phase 8 tasks plus the still-open
  Phase 7 Tasks 2, 7 and 8, kept with their original ids, outputs
  and prompts so their claims/submissions carry over).
- Mirror for AI reading: `data/tasks.json` (version 27). A test keeps
  it identical to the seed; update both together.
- Admin: `/admin` on the Cloudflare Worker.
- Every save first copies the previous record to
  `pz:tasks-data:v27:backup`, writes via `pz:tasks-data:v27:staging`,
  and reads back before/after replacing the live record. Removed
  tasks move to `archived` in the same record and never reappear.

## Add or edit tasks (preferred: admin)
1. Open `/admin`, click "+ Nová úloha", fill title, EN description,
   EN checklist and the full AI prompt (the skeleton must not keep
   any TODO), then save. The panel and the server both validate and
   report exact errors (duplicate id/number/output, bad output file
   name, empty prompt, ...). Nothing is silently truncated.
2. Verify `/en/tasks` shows the new task with Copy AI prompt, claim
   and upload. Tell the team only after this check.

## Replace the whole set via seed (new phase)
1. Edit only the `task(...)` list in `lib/tasks.ts` and the mirror
   `data/tasks.json` (same ids, titles, outputs). Keep the schema.
2. Run `npm run validate:tasks && npm test && npm run typecheck`.
3. Bump the KV key in `lib/tasks-store.ts` (`pz:tasks-data:vNN`) and
   `TASKS_STORAGE_VERSION` together, so the old board cannot leak
   into the new one. Update this file and the mirror version too.
4. Commit in English, wait for the Cloudflare build to show Success,
   then verify `/en/tasks` shows exactly the new set, and check
   `/admin` shows the same tasks before announcing anything.
5. Never change a task someone has claimed without warning them.

## Rules
- English only on task cards and prompts.
- Every task: unique id (lowercase-hyphen), unique number, unique
  output file name (`.md`/`.txt`/`.pdf`/`.json`/`.csv`, no folders),
  non-empty EN description + checklist, full prompt naming the
  output file, evidence required, no secrets, no vulnerability
  claim without proof.
- If a build fails, read the first TypeScript error in the
  Cloudflare build log and fix only that. Do not add Object.assign
  UI patches; UI strings live in one typed object in `lib/tasks.ts`.
