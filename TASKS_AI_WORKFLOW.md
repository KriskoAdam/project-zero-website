# Tasks: fast AI workflow

## Source of truth
- Seed tasks: `lib/tasks.ts` (`researchTasks`, English only, numbered 1-8).
- Live database: Upstash KV key `pz:tasks-data:v23` (own versioned database; old v22 data stays archived under the old key).
- Admin: `/admin` on the Cloudflare Worker.

## Add or replace tasks (fast method)
1. Ask ChatGPT: "Create N new Phase 5 tasks that move PROJECT ZERO forward, English only, numbered 1-N, each with title, description, 3 checklist items, output file and an AI prompt (goal, method, evidence, output, no secrets)."
2. Paste the result into the `task(...)` list in `lib/tasks.ts` only. Do not invent extra required fields; keep the existing schema.
3. Bump the KV key version in `lib/tasks-store.ts` (`pz:tasks-data:vNN`) so old tasks never reappear.
4. Commit in English, wait for the Cloudflare build to show Success, then verify `/en/tasks` shows exactly N tasks.

## Rules
- English only on task cards.
- Every task has a Copy AI prompt button; prompts must forbid secrets and require evidence.
- If a build fails, read the first TypeScript error in the Cloudflare build log and fix only that.
