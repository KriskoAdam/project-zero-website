# Research task reports

Finished output for the research tasks on
<https://project-zero-research.vercel.app/en/tasks> lands in this folder,
one subfolder per task: `reports/<task-id>/...`.

Team members upload it directly on the /tasks page — drag & drop files,
a whole folder, or a `.zip` (max 50 files, 4 MB in total; executables
and scripts are blocked, also inside zip archives). The upload API
(`app/api/tasks/upload/route.ts`) commits everything in a single commit,
preserving the folder structure, and marks the task as completed on the
page for everyone (who submitted it, when, with a link here).

- A single Markdown file is stored under the task output name, e.g.
  `reports/dhcp-vulnerability/DHCP_FINAL_STATIC_ANALYSIS.md`.
- Nothing is ever overwritten: a repeated submission goes to
  `reports/<task-id>_v2/`, `_v3/`, and so on.
- The commit message records the task and the Discord username of the
  member who submitted the output.

## One-time setup (repository owner)

The upload needs a GitHub token in the Vercel project:

1. GitHub → Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token.
2. Repository access: only `KriskoAdam/project-zero-website`.
3. Permissions: **Contents: Read and write** (nothing else).
4. Vercel → project `project-zero-research` → Settings →
   Environment Variables → add `GITHUB_TOKEN` with that token
   (Production + Preview), then redeploy.

Never commit the token to this repository.
