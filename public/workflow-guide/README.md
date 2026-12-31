# Workflow guide step screenshots

Real product screenshots composed into beginner step cards (1200×750 WebP, ~28–43 KB each, lazy-load, width=1200 height=750). Source screenshots are the verified real thumbnails in `public/workflow-tools/` (see its CREDITS.md); no keys or private data visible.

| File | Guide step |
|---|---|
| step-1-prepare.webp | Prepare your computer (Docker/terminal check) |
| step-2-accounts.webp | Create accounts: DeepSeek + Discord |
| step-3-install-ai.webp | Install OpenCode / Claude Code / Codex |
| step-4-freellmapi-desktop.webp | FreeLLMAPI Desktop download per OS (.exe/.dmg/AppImage/.deb/.rpm) |
| step-5-providers.webp | Add free providers Groq/OpenRouter/Google |
| step-6-connect.webp | Connect FreeLLMAPI to OpenCode/Claude/Codex |
| step-7-redteamagents.webp | RedteamAgents |
| step-8-deepseek-loop.webp | Task prompt → DeepSeek check loop |
| step-9-upload.webp | Upload report |

Integration: render one `<img src="/workflow-guide/step-N-....webp" width={1200} height={750} loading="lazy" alt={localized step title} />` at the top of each guide step card. Card titles are short English labels (tool names/commands are language-neutral); the localized step heading/body in HTML carries the full explanation, so no locale is blocked by the image text. Verified visually via contact sheet 2026-12-31.

Beginner-verifier fixes 2026-12-31: step-2 Discord inset is the Discord identification image (no foreign server, no private data); step-8/step-9 show the real task cards with Claim/Copy/Upload instead of the Project Zero banner; step-5 rings the FreeLLMAPI **Keys** nav item with an arrow; step-1 rings the `Server: Docker Engine ✓ running` success line. Baked-in card titles are short English labels only — the localised HTML heading/body/checkpoint next to each image carries the full instruction in all 7 locales.

## Route-aware variants (2026-12-31, beginner-verifier fix)

Step images are now selected by the chosen route in `WorkflowGuide.tsx`, with NO baked step numbers (numbering differs own-account vs FreeLLMAPI, so a baked number always lied on one route) and only the chosen AI shown:

- `prepare-{windows,macos,linux}.webp` — exact terminal to open (Windows: Ubuntu WSL2, NOT PowerShell) + Docker success line.
- `accounts.webp` — DeepSeek + Discord identification (Discord image only identifies the app; the real server opens via the invite link).
- `install-{opencode,claude,codex}.webp`, `signin-{opencode,claude,codex}.webp` — only the selected AI, version/sign-in success line.
- `freellmapi-desktop-{windows,macos,linux}.webp` — OS-exact download (Store/.exe, .dmg arm64/x64, .deb/.rpm/AppImage), dashboard 127.0.0.1:31415.
- `freellmapi-docker.webp` — Docker route, dashboard localhost:3001, create first account. Docker users never see the Desktop download card.
- `providers.webp` — Keys ringed with arrow, Groq/OpenRouter/Google, Playground `auto` success.
- `connect-{opencode,claude,codex}-{desktop,docker}.webp` — only the selected AI, exact address/port for the route, Claude WITHOUT /v1, doctor OK success.
- `redteamagents-native-{opencode,claude,codex}.webp`, `redteamagents-docker.webp` — exact folder/start command per mode.
- `deepseek-loop.webp`, `upload.webp` — unnumbered, faithful Project Zero Tasks UI/data render with current Phase 10 cards and Claim/Copy/Upload (no skeleton bars; not a pixel capture of the live page).

27 variants, 1200×750 WebP, composed from the real screenshots in `public/workflow-tools/` (see its CREDITS.md); no keys/private data. Baked text is short English tool/command labels; the localized figcaption (SHOTCAP, all 7 locales) + step heading/checkpoint carry the instruction. Old `step-*.webp` cards are superseded and no longer referenced.
