# Project Zero AI — Discord worker

An independently operated Discord bot for the Project Zero Nintendo Switch Mariko security research project. It reads only the configured EN main-chat, checks new messages every 35 minutes, and posts at most one consolidated English reply per polling batch. HephBot remains responsible for translations.

## Identity and branding

- Discord application and bot name: **Project Zero AI**.
- Use an original Project Zero-branded avatar created for this community bot.
- Do not name the application or bot **ChatGPT**, **OpenAI**, or a GPT model name.
- Do not use the official ChatGPT/OpenAI logo, Blossom mark, or a lookalike avatar unless OpenAI has separately granted permission.
- Do not imply that this bot is an official OpenAI or Discord product, partner, or endorsed service.
- Suggested Discord About Me text: "Independent community bot for Project Zero Nintendo Switch Mariko research. Uses the AI provider/model configured by the Project Zero maintainers. Not affiliated with or endorsed by OpenAI or Discord."
- If the configured provider is OpenAI, describe that fact accurately in explanatory text (for example, "Uses the OpenAI API") while keeping the bot's own name and visual identity distinct. Do not call the bot ChatGPT or say it provides ChatGPT.

OpenAI's brand guidance requires products built with its API to lead with their own identity, prohibits using OpenAI/ChatGPT marks in product branding without permission, and says not to imply endorsement or affiliation. Discord also prohibits application impersonation and misleading identity presentation. Review the current policies before changing the public identity:
- OpenAI Brand Guidelines: https://openai.com/brand/
- Discord Developer Policy: https://support-dev.discord.com/hc/en-us/articles/8563934450327-Discord-Developer-Policy
- Discord Identity and Authenticity explainer: https://discord.com/safety/identity-authenticity-policy-explainer

## Safety and scope
- Uses its own Discord bot identity; never impersonates a member or another service.
- Requires Message Content Intent.
- No Administrator, Manage Messages, Manage Server, or Manage Channels permissions.
- Reads only DISCORD_MAIN_CHANNEL_ID.
- Ignores bot messages and never sends unsolicited status messages.
- The model is instructed to answer only Project Zero research, task, and website questions, and to identify itself as an independent Project Zero bot if asked about its identity.
- Persistent SQLite cursor prevents replaying old messages after worker restarts. Render disk is mounted at /var/data.
- The /review-task slash command is a restricted, explicit admin action. It calls a narrow website endpoint that can only set one task's reviewed flag. It cannot change task text, claims, submissions, or reports.

## Render
Create a Background Worker from this repository and use the repository root as the root directory. The included render.yaml describes a Docker worker and persistent disk. Use a paid always-on worker with persistent disk; free web services are not a suitable substitute for a 24/7 background worker.

## Discord Developer Portal setup

1. Open the Project Zero application in the Discord Developer Portal.
2. Under **General Information**, set the application name to **Project Zero AI**.
3. Under **Bot**, set the bot username to **Project Zero AI** (or a compliant available username such as `projectzeroai`).
4. Upload an original Project Zero AI avatar. Do not upload the ChatGPT/OpenAI logo, the OpenAI Blossom, or an imitation of either.
5. Add the suggested **About Me** disclosure from the Identity and branding section above.
6. Under **Bot**, enable only **Message Content Intent**.
7. Invite it with the `bot` and `applications.commands` scopes and these permissions only:
   - View Channels
   - Send Messages
   - Read Message History
   - Attach Files
   - Add Reactions
8. Grant it channel access only to EN main-chat. The slash command is synced to the configured guild.

Do not change the app or bot name to ChatGPT, and do not use a ChatGPT avatar. This is a compliance requirement for this independently operated project bot, not an optional cosmetic preference.

## Review API
The website route POST /api/bot/review requires Authorization: Bearer DISCORD_BOT_ADMIN_KEY and JSON {"taskId":"stable-task-id"}. Keep the same random secret in the website's Vercel environment and the Render worker's REVIEW_API_KEY. Do not use the website's admin password or session cookie.

## Notes
The bot intentionally does not mark a task Reviewed just because someone mentions or claims it in chat. An authorized reviewer must run /review-task task_id:<stable-id> after checking the submission. This avoids falsely marking unreviewed research as reviewed.
