# Project Zero integration task API

The integration API is available at `/api/integration/tasks`. It is independent of ChatGPT subscriptions and can be used with any HTTPS client.

## Authentication

Use either the existing admin session cookie or a bearer token stored in Vercel as the encrypted Production environment variable `PROJECT_ZERO_ADMIN_API_TOKEN`. Generate and rotate the token in Vercel Project Settings → Environment Variables. Never commit it, paste it into source control, or include it in support logs. Requests without a valid credential return HTTP 401.

## List tasks

```sh
curl --fail-with-body \
  -H "Authorization: Bearer $PROJECT_ZERO_ADMIN_API_TOKEN" \
  https://project-zero-research.vercel.app/api/integration/tasks
```

## Add a task

IDs must start with `mcp-` and contain lowercase letters, digits and hyphens. The task title and description are required.

```sh
curl --fail-with-body -X POST \
  -H "Authorization: Bearer $PROJECT_ZERO_ADMIN_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
    "id": "mcp-example-audit",
    "title": "Example audit",
    "description": "A concise description of the research task.",
    "checklist": ["Inspect the relevant code", "Document evidence"],
    "prompt": "Complete the audit and document verified findings.",
    "output": "EXAMPLE_AUDIT.md"
  }' \
  https://project-zero-research.vercel.app/api/integration/tasks
```

## Remove a task

Removal is restricted to `mcp-` tasks. It returns HTTP 409 if the task has a claim or submission and does not modify either hash.

```sh
curl --fail-with-body -X DELETE \
  -H "Authorization: Bearer $PROJECT_ZERO_ADMIN_API_TOKEN" \
  https://project-zero-research.vercel.app/api/integration/tasks/mcp-example-audit
```

## Status codes

- `401`: missing or invalid authentication.
- `400`: invalid JSON or task fields.
- `404`: task ID does not exist.
- `409`: duplicate ID, task has a claim/submission, or write lock is busy.
- `503`: KV unavailable or not configured.

Task mutations use a short Redis lock with token-checked release. Claims, submissions and report uploads share the same lock while writing, preventing task deletion from racing those operations.
