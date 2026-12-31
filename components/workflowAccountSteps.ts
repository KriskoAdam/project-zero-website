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

/**
 * OpenCode Desktop, own-account route (no FreeLLMAPI).
 * Desktop-only sign-in done entirely by clicking inside the app:
 * Settings > Providers, sign in to the chosen provider with your own
 * account (or paste your own API key), pick that provider's model in
 * the model picker, then prove it with one test chat. No terminal
 * commands are part of this route.
 * Integration: when ai === 'opencode' && !free && form === 'desktop',
 * use ocOwnDesktopBody(locale) as the sign-in step body,
 * ocOwnDesktopCode(locale) as its code block and
 * ocOwnDesktopCheck(locale) as its [check, fix] pair, instead of the
 * terminal sign-in body/code from accountBodies/accountCodes.
 */
export type OcOwnDesktopText = {
  body: string;
  code: string;
  check: string;
  fix: string;
};

export const ocOwnDesktop: Record<Locale, OcOwnDesktopText> = {
  en: {
    body: 'Sign in inside OpenCode Desktop itself — no terminal is needed for this route. Open Settings > Providers, choose your provider (for example OpenCode Zen, OpenAI or Anthropic; use Show more providers if you do not see it) and sign in in the browser with your own account, or paste your own API key. Then pick a strong tool-capable model from that provider in the model picker and send one test message in a new chat — the AI must answer before you continue. Never use someone else’s account or key.',
    code: '# OpenCode Desktop with your own account — click inside the app, no terminal:\n# 1) Open OpenCode Desktop, then Settings > Providers.\n# 2) Choose your provider (OpenCode Zen, OpenAI, Anthropic...).\n#    Not in the list? Click Show more providers and choose it there.\n#    No provider account yet? Create one first on the provider official site with your own e-mail.\n# 3) Sign in in the browser with YOUR account and confirm, or paste YOUR OWN API key\n#    into the key box (no spaces before or after it) and click Submit / Save.\n#    Never paste a key from chat, Discord or another person.\n# 4) Go back to the chat and open the model picker.\n#    Pick a strong tool-capable model from the provider you just signed in to.\n# 5) Start a new chat and send one tiny test: "Say hello in one short sentence."\n#    It must answer. Only then continue.',
    check: 'Settings > Providers shows your provider as connected, the model picker shows a model from that provider, and a tiny test in a new chat answers.',
    fix: 'Open Settings > Providers again and check the same provider you picked the model from: sign in again with your own account, or paste your own API key again with no spaces, then Submit / Save. Check your plan, billing and usage limit on the provider site, pick the model again in the model picker, close OpenCode Desktop fully, open it again and test in a new chat. No terminal commands are needed for this route.',
  },
  sk: {
    body: 'Prihlás sa priamo v OpenCode Desktop — na túto cestu terminál nepotrebuješ. Otvor Settings > Providers, vyber svojho poskytovateľa (napríklad OpenCode Zen, OpenAI alebo Anthropic; ak ho nevidíš, použi Show more providers) a prihlás sa v prehliadači vlastným účtom, alebo vlož vlastný API kľúč. Potom vo výbere modelu vyber silný model s podporou nástrojov od tohto poskytovateľa a pošli jednu testovaciu správu v novom chate — AI musí odpovedať, až potom pokračuj. Nikdy nepoužívaj cudzí účet ani kľúč.',
    code: '# OpenCode Desktop s vlastným účtom — klikaj v aplikácii, bez terminálu:\n# 1) Otvor OpenCode Desktop a potom Settings > Providers.\n# 2) Vyber svojho poskytovateľa (OpenCode Zen, OpenAI, Anthropic...).\n#    Nie je v zozname? Klikni na Show more providers a vyber ho tam.\n#    Ešte nemáš účet u poskytovateľa? Najprv si ho vytvor na oficiálnej stránke poskytovateľa vlastným e-mailom.\n# 3) Prihlás sa v prehliadači VLASTNÝM účtom a potvrď, alebo vlož VLASTNÝ API kľúč\n#    do políčka pre kľúč (bez medzier pred ním a za ním) a klikni na Submit / Save.\n#    Nikdy nevkladaj kľúč z chatu, Discordu ani od inej osoby.\n# 4) Vráť sa do chatu a otvor výber modelu.\n#    Vyber silný model s podporou nástrojov od poskytovateľa, do ktorého si sa práve prihlásil.\n# 5) Začni nový chat a pošli jeden malý test: „Pozdrav ma jednou krátkou vetou.“\n#    Musí odpovedať. Až potom pokračuj.',
    check: 'Settings > Providers ukazuje tvojho poskytovateľa ako pripojeného, výber modelu ukazuje model od tohto poskytovateľa a malý test v novom chate odpovedá.',
    fix: 'Znova otvor Settings > Providers a skontroluj toho istého poskytovateľa, od ktorého si vybral model: znova sa prihlás vlastným účtom, alebo znova vlož vlastný API kľúč bez medzier, a klikni na Submit / Save. Na stránke poskytovateľa skontroluj plán, platbu a limit používania, znova vyber model vo výbere modelu, OpenCode Desktop úplne zavri, otvor ho znova a otestuj v novom chate. Na túto cestu terminálové príkazy netreba.',
  },
  es: {
    body: 'Inicia sesión dentro del propio OpenCode Desktop: en esta ruta no necesitas terminal. Abre Settings > Providers, elige tu proveedor (por ejemplo OpenCode Zen, OpenAI o Anthropic; usa Show more providers si no lo ves) e inicia sesión en el navegador con tu propia cuenta, o pega tu propia clave API. Después elige en el selector de modelo un modelo fuerte con herramientas de ese proveedor y envía un mensaje de prueba en un chat nuevo: la IA debe responder antes de seguir. Nunca uses la cuenta ni la clave de otra persona.',
    code: '# OpenCode Desktop con tu cuenta: haz clic dentro de la app, sin terminal:\n# 1) Abre OpenCode Desktop y luego Settings > Providers.\n# 2) Elige tu proveedor (OpenCode Zen, OpenAI, Anthropic...).\n#    ¿No está en la lista? Haz clic en Show more providers y elígelo allí.\n#    ¿Aún no tienes cuenta del proveedor? Créala primero en la web oficial del proveedor con tu propio correo.\n# 3) Inicia sesión en el navegador con TU cuenta y confirma, o pega TU PROPIA clave API\n#    en la casilla de la clave (sin espacios antes ni después) y haz clic en Submit / Save.\n#    Nunca pegues una clave del chat, de Discord ni de otra persona.\n# 4) Vuelve al chat y abre el selector de modelo.\n#    Elige un modelo fuerte con herramientas del proveedor en el que acabas de iniciar sesión.\n# 5) Empieza un chat nuevo y envía una prueba pequeña: «Salúdame en una frase corta».\n#    Debe responder. Solo entonces sigue.',
    check: 'Settings > Providers muestra tu proveedor como conectado, el selector de modelo muestra un modelo de ese proveedor y una prueba pequeña en un chat nuevo responde.',
    fix: 'Abre otra vez Settings > Providers y revisa el mismo proveedor del que elegiste el modelo: inicia sesión de nuevo con tu propia cuenta, o pega otra vez tu propia clave API sin espacios, y haz clic en Submit / Save. Revisa tu plan, el pago y el límite de uso en la web del proveedor, elige el modelo otra vez en el selector, cierra OpenCode Desktop por completo, ábrelo de nuevo y prueba en un chat nuevo. En esta ruta no hacen falta comandos de terminal.',
  },
  de: {
    body: 'Melde dich direkt in OpenCode Desktop an — für diesen Weg brauchst du kein Terminal. Öffne Settings > Providers, wähle deinen Anbieter (zum Beispiel OpenCode Zen, OpenAI oder Anthropic; nutze Show more providers, wenn du ihn nicht siehst) und melde dich im Browser mit deinem eigenen Konto an, oder füge deinen eigenen API-Schlüssel ein. Wähle dann in der Modellauswahl ein starkes, werkzeugfähiges Modell dieses Anbieters und sende eine Testnachricht in einem neuen Chat — die KI muss antworten, bevor du weitergehst. Nutze niemals ein fremdes Konto oder einen fremden Schlüssel.',
    code: '# OpenCode Desktop mit deinem eigenen Konto — in der App klicken, kein Terminal:\n# 1) Öffne OpenCode Desktop und dann Settings > Providers.\n# 2) Wähle deinen Anbieter (OpenCode Zen, OpenAI, Anthropic...).\n#    Nicht in der Liste? Klicke auf Show more providers und wähle ihn dort.\n#    Noch kein Anbieterkonto? Erstelle zuerst eins auf der offiziellen Anbieterseite mit deiner eigenen E-Mail.\n# 3) Melde dich im Browser mit DEINEM Konto an und bestätige, oder füge DEINEN EIGENEN API-Schlüssel\n#    in das Schlüsselfeld ein (keine Leerzeichen davor oder danach) und klicke auf Submit / Save.\n#    Füge niemals einen Schlüssel aus dem Chat, von Discord oder von einer anderen Person ein.\n# 4) Gehe zurück zum Chat und öffne die Modellauswahl.\n#    Wähle ein starkes, werkzeugfähiges Modell des Anbieters, bei dem du dich gerade angemeldet hast.\n# 5) Starte einen neuen Chat und sende einen kleinen Test: „Begrüße mich in einem kurzen Satz.“\n#    Er muss antworten. Erst dann weiter.',
    check: 'Settings > Providers zeigt deinen Anbieter als verbunden, die Modellauswahl zeigt ein Modell dieses Anbieters und ein kleiner Test in einem neuen Chat antwortet.',
    fix: 'Öffne Settings > Providers erneut und prüfe denselben Anbieter, von dem du das Modell gewählt hast: Melde dich erneut mit deinem eigenen Konto an oder füge deinen eigenen API-Schlüssel ohne Leerzeichen erneut ein und klicke auf Submit / Save. Prüfe Plan, Zahlung und Nutzungslimit auf der Anbieterseite, wähle das Modell in der Modellauswahl erneut, schließe OpenCode Desktop vollständig, öffne es wieder und teste in einem neuen Chat. Für diesen Weg sind keine Terminalbefehle nötig.',
  },
  fr: {
    body: 'Connectez-vous directement dans OpenCode Desktop — aucun terminal n’est nécessaire pour cette route. Ouvrez Settings > Providers, choisissez votre fournisseur (par exemple OpenCode Zen, OpenAI ou Anthropic ; utilisez Show more providers si vous ne le voyez pas) et connectez-vous dans le navigateur avec votre propre compte, ou collez votre propre clé API. Choisissez ensuite dans le sélecteur de modèle un modèle puissant avec outils de ce fournisseur et envoyez un message de test dans un nouveau chat — l’IA doit répondre avant de continuer. N’utilisez jamais le compte ni la clé d’une autre personne.',
    code: '# OpenCode Desktop avec votre propre compte — cliquez dans l’app, sans terminal :\n# 1) Ouvrez OpenCode Desktop, puis Settings > Providers.\n# 2) Choisissez votre fournisseur (OpenCode Zen, OpenAI, Anthropic...).\n#    Il n’est pas dans la liste ? Cliquez sur Show more providers et choisissez-le là.\n#    Pas encore de compte fournisseur ? Créez-en d’abord un sur le site officiel du fournisseur avec votre propre e-mail.\n# 3) Connectez-vous dans le navigateur avec VOTRE compte et confirmez, ou collez VOTRE PROPRE clé API\n#    dans le champ de la clé (sans espaces avant ni après) et cliquez sur Submit / Save.\n#    Ne collez jamais une clé venue du chat, de Discord ou d’une autre personne.\n# 4) Revenez au chat et ouvrez le sélecteur de modèle.\n#    Choisissez un modèle puissant avec outils du fournisseur auquel vous venez de vous connecter.\n# 5) Commencez un nouveau chat et envoyez un petit test : « Salue-moi en une phrase courte. »\n#    Il doit répondre. Continuez seulement ensuite.',
    check: 'Settings > Providers montre votre fournisseur comme connecté, le sélecteur de modèle montre un modèle de ce fournisseur et un petit test dans un nouveau chat répond.',
    fix: 'Ouvrez à nouveau Settings > Providers et vérifiez le même fournisseur que celui du modèle choisi : reconnectez-vous avec votre propre compte, ou recollez votre propre clé API sans espaces, puis cliquez sur Submit / Save. Vérifiez votre forfait, le paiement et la limite d’utilisation sur le site du fournisseur, choisissez à nouveau le modèle dans le sélecteur, fermez complètement OpenCode Desktop, rouvrez-le et testez dans un nouveau chat. Aucune commande de terminal n’est nécessaire pour cette route.',
  },
  pt: {
    body: 'Inicie sessão dentro do próprio OpenCode Desktop — nesta rota não precisa de terminal. Abra Settings > Providers, escolha o seu fornecedor (por exemplo OpenCode Zen, OpenAI ou Anthropic; use Show more providers se não o vir) e inicie sessão no navegador com a sua própria conta, ou cole a sua própria chave API. Depois escolha no seletor de modelo um modelo forte com ferramentas desse fornecedor e envie uma mensagem de teste num chat novo — a IA tem de responder antes de continuar. Nunca use a conta nem a chave de outra pessoa.',
    code: '# OpenCode Desktop com a sua própria conta — clique dentro da app, sem terminal:\n# 1) Abra o OpenCode Desktop e depois Settings > Providers.\n# 2) Escolha o seu fornecedor (OpenCode Zen, OpenAI, Anthropic...).\n#    Não está na lista? Clique em Show more providers e escolha-o lá.\n#    Ainda não tem conta do fornecedor? Crie primeiro uma no site oficial do fornecedor com o seu próprio e-mail.\n# 3) Inicie sessão no navegador com a SUA conta e confirme, ou cole a SUA PRÓPRIA chave API\n#    na caixa da chave (sem espaços antes nem depois) e clique em Submit / Save.\n#    Nunca cole uma chave do chat, do Discord ou de outra pessoa.\n# 4) Volte ao chat e abra o seletor de modelo.\n#    Escolha um modelo forte com ferramentas do fornecedor em que acabou de iniciar sessão.\n# 5) Comece um chat novo e envie um teste pequeno: «Cumprimenta-me numa frase curta.»\n#    Tem de responder. Só depois continue.',
    check: 'Settings > Providers mostra o seu fornecedor como ligado, o seletor de modelo mostra um modelo desse fornecedor e um teste pequeno num chat novo responde.',
    fix: 'Abra outra vez Settings > Providers e verifique o mesmo fornecedor de onde escolheu o modelo: inicie sessão de novo com a sua própria conta, ou cole outra vez a sua própria chave API sem espaços, e clique em Submit / Save. Verifique o plano, o pagamento e o limite de utilização no site do fornecedor, escolha o modelo outra vez no seletor, feche o OpenCode Desktop por completo, abra-o de novo e teste num chat novo. Nesta rota não são precisos comandos de terminal.',
  },
  ja: {
    body: 'OpenCode Desktop の中で直接サインインしてください。このルートにターミナルは不要です。Settings > Providers を開き、プロバイダー（例：OpenCode Zen、OpenAI、Anthropic。見当たらなければ Show more providers）を選んで、ブラウザで自分のアカウントにサインインするか、自分の API キーを貼り付けてください。次にモデルピッカーでそのプロバイダーのツール対応の強いモデルを選び、新しいチャットでテストメッセージを1つ送ってください。AI が答えてから次へ進みます。他人のアカウントやキーを使わないでください。',
    code: '# 自分のアカウントで OpenCode Desktop — アプリ内でクリック、ターミナル不要：\n# 1) OpenCode Desktop を開き、Settings > Providers を開きます。\n# 2) プロバイダーを選びます（OpenCode Zen、OpenAI、Anthropic など）。\n#    一覧にない場合は Show more providers をクリックしてそこで選びます。\n#    プロバイダーのアカウントがまだない場合は、先にプロバイダーの公式サイトで自分のメールで作成してください。\n# 3) ブラウザで自分のアカウントにサインインして確認するか、自分の API キーを\n#    キーの欄に貼り付けて（前後に空白を入れない）Submit / Save をクリックします。\n#    チャットや Discord、他人からもらったキーを貼り付けないでください。\n# 4) チャットに戻り、モデルピッカーを開きます。\n#    今サインインしたプロバイダーの、ツール対応の強いモデルを選びます。\n# 5) 新しいチャットを始めて、小さなテストを送ります：「短い一文であいさつして」\n#    答えが返らなければなりません。その後で次へ進みます。',
    check: 'Settings > Providers でプロバイダーが接続済みと表示され、モデルピッカーにそのプロバイダーのモデルが表示され、新しいチャットでの小さなテストに答えが返ります。',
    fix: 'Settings > Providers をもう一度開き、モデルを選んだのと同じプロバイダーを確認してください。自分のアカウントで再度サインインするか、自分の API キーを空白なしで貼り直して Submit / Save をクリックします。プロバイダーのサイトでプラン、支払い、利用上限を確認し、モデルピッカーでモデルを選び直し、OpenCode Desktop を完全に閉じて開き直し、新しいチャットでテストしてください。このルートにターミナルコマンドは不要です。',
  },
};

/** Sign-in step body for OpenCode Desktop on the own-account route. */
export function ocOwnDesktopBody(locale: Locale): string {
  return ocOwnDesktop[locale].body;
}

/** Sign-in step code block (click steps) for OpenCode Desktop, own account. */
export function ocOwnDesktopCode(locale: Locale): string {
  return ocOwnDesktop[locale].code;
}

/** [check, fix] pair for OpenCode Desktop on the own-account route. */
export function ocOwnDesktopCheck(locale: Locale): [string, string] {
  const t = ocOwnDesktop[locale];
  return [t.check, t.fix];
}
