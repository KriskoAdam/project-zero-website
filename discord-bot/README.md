# Project Zero AI — GitHub Actions poller

Independent community assistant for Project Zero Nintendo Switch Mariko research.

## Hosting
GitHub Actions runs a short-lived Python Discord REST poller on a nominal 35-minute schedule (GitHub may delay scheduled runs). It reads up to 100 recent messages, ignores bot messages, asks the configured OpenAI-compatible API for one consolidated English reply, and posts at most one reply per batch. It is not a persistent Discord Gateway client.

The message cursor is stored in GitHub Actions cache. Cache entries are immutable and may expire or be evicted, so this is best-effort persistence rather than a transactional database. Runs are serialized. If the cache is lost, the poller initializes at the newest message and skips the backlog.

## GitHub repository secrets
- DISCORD_BOT_TOKEN
- DISCORD_MAIN_CHANNEL_ID
- AI_API_KEY

## GitHub Actions variables
- AI_MODEL (required)
- AI_BASE_URL (optional; defaults to https://api.openai.com/v1)

## Slash command
Register a Discord application command named review-task with one required string option task_id. Set Interactions Endpoint URL to https://project-zero-research.vercel.app/api/discord/interactions.

Add Vercel environment variables:
- DISCORD_PUBLIC_KEY: Discord application's public key
- DISCORD_REVIEWER_USER_IDS: comma-separated Discord user IDs authorized to review
- DISCORD_BOT_ADMIN_KEY: existing review API secret

The Vercel route verifies Discord Ed25519 signatures, handles PING, checks the reviewer allowlist, and can only set the reviewed flag on one existing task.

## Identity and branding
- App/bot name: Project Zero AI. Use the original avatar at assets/project-zero-ai-avatar.jpg.
- Do not use ChatGPT/OpenAI logos or Blossom mark, and do not imply OpenAI or Discord endorsement.
- Suggested About Me: "Independent community bot for Project Zero Nintendo Switch Mariko research. Uses the AI provider/model configured by the Project Zero maintainers. Not affiliated with or endorsed by OpenAI or Discord."

## Discord permissions
Grant only View Channels, Send Messages, and Read Message History for the configured channel. Enable Message Content Intent in the Developer Portal as required by Discord's privileged-intent policy.
