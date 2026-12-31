import type { Locale } from '@/lib/content';

export type AccountAi = 'opencode' | 'claude' | 'codex';

/**
 * Account steps for the workflow guide (indices 8 and 9).
 * Integration in WorkflowGuide.tsx:
 *   import { accountHeads, accountBodies, accountCodes } from '@/components/workflowAccountSteps';
 *   heads: [...existingHeads, ...accountHeads[locale]]  (or append per locale in L)
 *   bodies: [...existingBodies, ...accountBodies[locale]]
 *   const [accountsCode, signInCode] = accountCodes({ ai: effAi, free, freeRoute, os, term });
 *   const codes = [prep, aiInstall, redInstall, redRun, freeInstall, providers, connect, daily, accountsCode, signInCode];
 *   const stepIdx = [0, 8, 1, 9, ...(free ? [4, 5, 6] : []), 2, 3, 7];
 * Own-account route = 7 steps, FreeLLMAPI route = 10 steps.
 */

export const accountHeads: Record<Locale, [string, string]> = {
  en: ['Create your accounts: DeepSeek and Discord', 'Sign in to your AI'],
  sk: ['Vytvor si účty: DeepSeek a Discord', 'Prihlás sa do svojej AI'],
  es: ['Crea tus cuentas: DeepSeek y Discord', 'Inicia sesión en tu IA'],
  de: ['Erstelle deine Konten: DeepSeek und Discord', 'Melde dich bei deiner KI an'],
  fr: ['Créez vos comptes : DeepSeek et Discord', 'Connectez-vous à votre IA'],
  pt: ['Crie as suas contas: DeepSeek e Discord', 'Inicie sessão na sua IA'],
  ja: ['アカウントを作成：DeepSeek と Discord', 'AI にサインイン'],
};

export const accountBodies: Record<Locale, [string, string]> = {
  en: [
    'Every researcher uses their own accounts — never someone else\u2019s, never a shared one. Only sign in on the tool\u2019s official address and turn on two-factor authentication where you can. DeepSeek checks your AI output, Discord is where the team, switch.zip and task claims live. The tasks website needs no account: you claim with your Discord name.',
    'Sign in with your own account inside the same terminal where RedteamAgents will run (Windows: inside Ubuntu, not PowerShell), then send one test message — the AI must answer before you continue. On the FreeLLMAPI route you do not sign in to this AI and need no subscription: you only create free provider accounts when adding keys, and FreeLLMAPI connects everything below.',
  ],
  sk: [
    'Každý výskumník používa vlastné účty — nikdy nie cudzie, nikdy nie zdieľané. Prihlasuj sa len na oficiálnej adrese nástroja a zapni dvojfaktorové overenie, kde to ide. DeepSeek kontroluje výstup tvojej AI, na Discorde je tím, switch.zip a branie úloh. Web s úlohami účet nepotrebuje: úlohu si berieš pod svojím Discord menom.',
    'Prihlás sa vlastným účtom v tom istom termináli, kde pobeží RedteamAgents (Windows: vnútri Ubuntu, nie v PowerShelli), a pošli jednu testovaciu správu — AI musí odpovedať, až potom pokračuj. Na ceste cez FreeLLMAPI sa do tejto AI vôbec neprihlasuješ a nepotrebuješ predplatné: vytvoríš si len účty zadarmo u poskytovateľov pri pridávaní kľúčov a FreeLLMAPI všetko prepojí nižšie.',
  ],
  es: [
    'Cada investigador usa sus propias cuentas, nunca las de otra persona ni una compartida. Inicia sesión solo en la dirección oficial de la herramienta y activa la verificación en dos pasos donde puedas. DeepSeek revisa la salida de tu IA y en Discord están el equipo, switch.zip y las tareas. La web de tareas no necesita cuenta: reclamas con tu nombre de Discord.',
    'Inicia sesión con tu propia cuenta en el mismo terminal donde correrá RedteamAgents (Windows: dentro de Ubuntu, no en PowerShell) y envía un mensaje de prueba: la IA debe responder antes de seguir. En la ruta FreeLLMAPI no inicias sesión en esta IA ni necesitas suscripción: solo creas cuentas gratis de proveedores al añadir claves y FreeLLMAPI conecta todo abajo.',
  ],
  de: [
    'Jeder Forscher nutzt eigene Konten — niemals fremde, niemals geteilte. Melde dich nur auf der offiziellen Adresse des Werkzeugs an und aktiviere Zwei-Faktor-Authentifizierung, wo es geht. DeepSeek prüft die Ausgabe deiner KI, auf Discord sind Team, switch.zip und Aufgaben. Die Aufgaben-Website braucht kein Konto: Du übernimmst mit deinem Discord-Namen.',
    'Melde dich mit deinem eigenen Konto in demselben Terminal an, in dem RedteamAgents laufen wird (Windows: in Ubuntu, nicht in PowerShell), und sende eine Testnachricht — die KI muss antworten, bevor du weitergehst. Auf dem FreeLLMAPI-Weg meldest du dich bei dieser KI gar nicht an und brauchst kein Abo: Du erstellst nur Gratis-Anbieter-Konten beim Hinzufügen der Schlüssel, FreeLLMAPI verbindet unten alles.',
  ],
  fr: [
    'Chaque chercheur utilise ses propres comptes, jamais ceux d\u2019un autre, jamais un compte partagé. Connectez-vous uniquement sur l\u2019adresse officielle de l\u2019outil et activez la double authentification quand c\u2019est possible. DeepSeek vérifie la sortie de votre IA, Discord héberge l\u2019équipe, switch.zip et les tâches. Le site des tâches ne demande aucun compte : vous réclamez avec votre nom Discord.',
    'Connectez-vous avec votre propre compte dans le même terminal où RedteamAgents tournera (Windows : dans Ubuntu, pas PowerShell), puis envoyez un message de test — l\u2019IA doit répondre avant de continuer. Sur la route FreeLLMAPI, vous ne vous connectez pas du tout à cette IA et n\u2019avez besoin d\u2019aucun abonnement : vous créez seulement des comptes fournisseurs gratuits en ajoutant les clés, et FreeLLMAPI relie tout ci-dessous.',
  ],
  pt: [
    'Cada investigador usa as suas próprias contas, nunca as de outra pessoa nem uma partilhada. Inicie sessão apenas no endereço oficial da ferramenta e ative a autenticação de dois fatores onde puder. O DeepSeek verifica a saída da sua IA e no Discord estão a equipa, o switch.zip e as tarefas. O site de tarefas não precisa de conta: reclama com o seu nome do Discord.',
    'Inicie sessão com a sua própria conta no mesmo terminal onde o RedteamAgents vai correr (Windows: dentro do Ubuntu, não no PowerShell) e envie uma mensagem de teste — a IA tem de responder antes de continuar. Na rota FreeLLMAPI não inicia sessão nesta IA nem precisa de subscrição: só cria contas grátis de fornecedores ao adicionar chaves e o FreeLLMAPI liga tudo abaixo.',
  ],
  ja: [
    '研究者は全員、自分のアカウントを使います。他人のものや共有アカウントは絶対に使いません。ツールの公式アドレスでのみサインインし、可能な場所では二要素認証を有効にしてください。DeepSeek が AI の出力をチェックし、Discord にはチーム、switch.zip、タスクがあります。タスクサイトにアカウントは不要で、Discord 名で担当として登録します。',
    'RedteamAgents を実行するのと同じターミナルで自分のアカウントにサインインし（Windows：PowerShell ではなく Ubuntu 内）、テストメッセージを1つ送ってください。AI が答えてから次へ進みます。FreeLLMAPI ルートではこの AI にサインインせず、サブスクリプションも不要です。キーを追加するときに無料プロバイダーのアカウントを作るだけで、FreeLLMAPI が下のステップですべて接続します。',
  ],
};

export function accountCodes(opts: {
  ai: AccountAi;
  free: boolean;
  freeRoute: 'desktop' | 'docker';
  os: 'windows' | 'macos' | 'linux';
  term: string;
}): [string, string] {
  const { ai, free, freeRoute, os, term } = opts;
  const osAccounts =
    os === 'windows'
      ? '# Windows accounts: Microsoft account only for Microsoft Store (FreeLLMAPI desktop).\n# First Ubuntu start asks for a Linux username + password — that is a LOCAL account,\n# remember the password, sudo will ask for it. Docker Desktop sign-in can be skipped.'
      : os === 'macos'
        ? '# macOS accounts: Apple ID only if you use the App Store; the .dmg from GitHub needs none.\n# Your Mac password is asked when installing Docker. Docker Desktop sign-in can be skipped.'
        : '# Linux accounts: your user password is asked for sudo installs.\n# After adding yourself to the docker group, log out/in or run: newgrp docker\n# Docker Desktop sign-in can be skipped.';
  const accounts = [
    '# 1) DeepSeek (checks your AI output — keep it open in its own tab the whole time):',
    '#    Open https://chat.deepseek.com > Log in. No account? Sign up with your own e-mail',
    '#    (a code arrives by e-mail, type it back) or Log in with Google / Apple.',
    '#    Check: you see your chat history and your account on the left.',
    '#    Forgot password: "Forgot password" on the login page, code goes to your e-mail.',
    '#    DeepSeek API (platform.deepseek.com) is NOT needed — the chat is enough.',
    '# 2) Discord (team + switch.zip):',
    '#    Open https://discord.com and sign in with your own Discord account.',
    '#    No account yet: Register > e-mail, password, date of birth > verify your e-mail.',
    '#    Join the server: https://discord.gg/VW7K2w3Dk',
    '#    Prerequisites: administrator rights for installs, internet, free disk space for Docker images + switch.zip, computer set not to sleep during long installs.',
    '#    Set your nickname to the name you claim tasks with, so the team knows who you are.',
    '#    switch.zip is in the #switch_zip channel — download it once, then extract it:',
    '#    Windows/WSL: move it into Ubuntu home, then in Ubuntu: cd ~ && unzip ~/switch.zip && ls ~/switch && pwd',
    '#    macOS/Linux: cd ~ && unzip ~/Downloads/switch.zip && ls ~/switch && pwd',
    '#    Expected: the switch folder lists files and pwd prints its exact path — give THAT path to your AI.',
    '#    DeepSeek output too long to paste? Split it into numbered parts (1/3, 2/3, 3/3), tell DeepSeek to wait for all parts, then ask for the check + ONE next prompt.',
    '# 3) Tasks website: NO login. Claim task = your Discord name,',
    '#    Upload report = your finished report file. The admin account is never shared.',
    osAccounts,
  ].join('\n');

  const winNote = os === 'windows' ? '# IMPORTANT: do this INSIDE Ubuntu (WSL2), not PowerShell — the login must live\n# where RedteamAgents runs.\n' : '';
  let signIn: string;
  if (free) {
    const dashboard =
      freeRoute === 'docker'
        ? '# FreeLLMAPI dashboard account: open http://localhost:3001 and CREATE your own local\n# dashboard account (name + password) on first open. Write it down; it exists only\n# on your computer. If it asks for a setup code, it is printed in the container logs.'
        : '# FreeLLMAPI desktop dashboard http://127.0.0.1:31415 has NO username/password.\n# It only works on your own computer; never expose it to the internet.';
    signIn = [
      '# No sign-in to ' + (ai === 'claude' ? 'Claude' : ai === 'codex' ? 'ChatGPT/Codex' : 'a paid provider') + ' and no subscription needed on this route.',
      '# You only create FREE provider accounts when adding keys (step "Add free providers"):',
      '#   Groq:            https://console.groq.com/keys  > sign in > Create API Key > copy',
      '#   OpenRouter:      https://openrouter.ai/keys      > sign in > Create Key > copy',
      '#   Google AI Studio:https://aistudio.google.com/apikey > Create API key > copy',
      '# Each key is made on YOUR OWN account and pasted ONLY into your own FreeLLMAPI dashboard.',
      '# Add at least 2 providers so one exhausted free limit does not stop your work.',
      dashboard,
      '# Then run the connect step below; afterwards test the plain AI with one tiny message',
      '# and check FreeLLMAPI Logs/Analytics shows the request and the real provider/model.',
      '# Back to your own account any time: ' +
        (ai === 'codex'
          ? 'npx freellmapi setup-codex --undo, then codex login.'
          : ai === 'claude'
            ? 'remove the FreeLLMAPI setup, then run claude and sign in.'
            : 'run opencode, then /connect and pick your own provider.'),
    ].join('\n');
  } else if (ai === 'opencode') {
    signIn =
      winNote +
      '# Paste into ' + term + ':\nopencode\n# No provider account yet? Create one on the provider official site first (own e-mail), or use the FreeLLMAPI route instead.\n# Inside OpenCode type: /connect  > pick your provider (OpenAI, Anthropic, OpenCode Zen...)\n# > sign in in the browser with YOUR account, or paste YOUR OWN API key.\n# Then /models and pick a strong tool-capable model. Send one test message: it must answer.\n# Check your logins any time:  opencode auth list';
  } else if (ai === 'claude') {
    signIn =
      winNote +
      '# Paste into ' + term + ':\nclaude\n# No Claude account yet? Create one first at https://claude.ai (own e-mail), then subscribe/Console as needed. Claude Code CLI is not Claude web/Desktop.\n# First start opens the browser: sign in with YOUR claude.ai account (Pro/Max/Team/Console).\n# Browser did not open? Press c to copy the login link, open it yourself, sign in,\n# then paste the code from the page back into the terminal ("Paste code here").\n# Success looks like: Login successful. Check state: claude auth status  (or /status inside).\n# Change account: /logout, then /login. Send one test message: it must answer.';
  } else {
    signIn =
      winNote +
      '# Paste into ' + term + ':\ncodex login\n# No ChatGPT account yet? Create one first at https://chatgpt.com with your own e-mail. Muse is the documented route; Codex desktop may share ~/.codex/config.toml.\n# The browser opens: sign in with YOUR ChatGPT account and confirm.\n# No browser here (WSL/server)? Use:  codex login --device-auth\n# then open the shown link on your phone/computer and type the one-time code.\n# Check: codex login status. Then start codex and send one test message: it must answer.';
  }
  const fixes =
    '\n# Login does not work? Check: right environment (Windows = Ubuntu, not PowerShell);\n# same method as registration (Google account is not e-mail+password);\n# code e-mail in spam — wait a minute, resend once, do not spam retries (lockout);\n# "Not logged in": OpenCode /connect, Claude /login, Codex codex login.';
  return [accounts, signIn + fixes];
}
