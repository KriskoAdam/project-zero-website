# Project Zero AI — Discord worker

A standalone Discord bot for the Project Zero server. It reads only the configured EN main-chat, checks new messages every 35 minutes, and posts at most one consolidated English reply per polling batch. HephBot remains responsible for translations.

## Safety and scope
- Uses its own Discord bot identity; never impersonates a member.
- Requires Message Content Intent.
- No Administrator, Manage Messages, Manage Server, or Manage Channels permissions.
- Reads only DISCORD_MAIN_CHANNEL_ID.
- Ignores bot messages and never sends unsolicited status messages.
- The model is instructed to answer only Project Zero research, task, and website questions.
- Persistent SQLite cursor prevents replaying old messages after worker restarts. Render disk is mounted at /var/data.
- The /review-task slash command is a restricted, explicit admin action. It calls a narrow website endpoint that can only set one task's reviewed flag. It cannot change task text, claims, submissions, or reports.

## Render
Create a Background Worker from this repository and use the repository root as the root directory. The included render.yaml describes a Docker worker and persistent disk. Use a paid always-on worker with persistent disk; free web services are not a suitable substitute for a 24/7 background worker.

## Discord
Create an application named Project Zero AI. Under Bot, enable only Message Content Intent. Invite it with the bot and applications.commands scopes and these permissions only:
- View Channels
- Send Messages
- Read Message History
- Attach Files
- Add Reactions

Grant it channel access only to EN main-chat. The slash command is synced to the configured guild.

## Review API
The website route POST /api/bot/review requires Authorization: Bearer DISCORD_BOT_ADMIN_KEY and JSON {"taskId":"stable-task-id"}. Keep the same random secret in the website's Vercel environment and the Render worker's REVIEW_API_KEY. Do not use the website's admin password or session cookie.

## Notes
The bot intentionally does not mark a task Reviewed just because someone mentions or claims it in chat. An authorized reviewer must run /review-task task_id:<stable-id> after checking the submission. This avoids falsely marking unreviewed research as reviewed.
