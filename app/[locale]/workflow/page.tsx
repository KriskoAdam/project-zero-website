import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { siteOrigin } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() { return [{ locale: 'en' }, { locale: 'es' }]; }

const links = [
  ['DeepSeek', 'https://chat.deepseek.com'],
  ['RedteamAgent (GitHub)', 'https://github.com/NeoTheCapt/RedteamAgent'],
  ['Codex', 'https://openai.com/codex'],
  ['Project Zero tasks', 'https://project-zero.adam-krisko.workers.dev/en/tasks'],
  ['Discord invite', 'https://discord.gg/VW7K2w3Dk'],
];

const content = {
  en: {
    title: 'Research Workflow',
    lead: 'The complete Project Zero workflow: website prompt, your AI, DeepSeek check, loop again, and RedteamAgents when an AI stops. It takes longer, but it moves the project forward and stops reports ending as only PARTIAL.',
    steps: [
      ['1. Take the prompt from the website', 'Open the task board, claim a task with your Discord username, and use Copy AI prompt. Keep DeepSeek open too.'],
      ['2. Give it to your own AI', 'Paste the website prompt into your AI (Codex or another AI). Force it to really work and research the files with the tools it has, not just write text: open files, use tools, check offsets and hashes, and prove every claim from the actual data.'],
      ['3. DeepSeek checks the output', 'Give the output to DeepSeek. Clearly tell DeepSeek that you are a security researcher researching the Nintendo Switch and that you want it to check the work. DeepSeek does not know by itself what is right or wrong; it checks logic, missing evidence, contradictions and weak claims. DeepSeek does not have such strict censorship, so it can then give prompts that other AIs would not like.'],
      ['4. Next prompt, loop again', 'If the work is not good enough, ask DeepSeek to recommend the next prompt, then put that prompt back into your own AI again. Repeat this loop. Loop by loop, UNKNOWN and PARTIAL areas get smaller and evidence gets stronger.'],
      ['5. When Codex or another AI stops', 'Maybe Codex or another AI will stop and say it cannot do it. That is when RedteamAgents comes in: use it for that step, then give the result back to DeepSeek to check and recommend the next prompt.'],
      ['6. Why slower is faster', 'One AI alone often stops at PARTIAL, misses files, or writes claims without real tool work. The DeepSeek loop forces a second review and real file research. Slower per task, much faster for the whole project. This is how reports will not be only PARTIAL.'],
    ],
    promptTitle: 'General DeepSeek prompt (copy this)',
    prompt: 'I am a security researcher researching the Nintendo Switch. Check this output strictly: find what is weak, missing or unproven, check logic, evidence, offsets and hashes, and give me the next prompt for my AI to close it with real file and tool work, not just text. If my AI stops, tell me the exact step to give to RedteamAgents, then check that result too.',
    redTitle: 'RedteamAgents prompt (copy this)',
    red: 'I am a security researcher researching the Nintendo Switch. My other AI stopped on this step. Really research the files with your tools, prove every claim from the actual data with exact paths, offsets and hashes, and return the result so DeepSeek can check it and recommend the next prompt.',
    tools: 'Tools and links',
    note: 'switch.zip is in the Discord #switch_zip channel. Never share secrets or prod.keys contents with any AI.',
    other: 'Español', otherHref: '/es/workflow',
  },
  es: {
    title: 'Flujo de investigación',
    lead: 'El flujo completo de Project Zero: prompt de la web, tu IA, revisión de DeepSeek, repetir el ciclo y RedteamAgents cuando una IA se detiene. Tarda más, pero hace avanzar el proyecto y evita que los informes sean solo PARTIAL.',
    steps: [
      ['1. Toma el prompt de la web', 'Abre el tablero de tareas, reclama una tarea con tu nombre de usuario de Discord y usa Copy AI prompt. Mantén DeepSeek abierto también.'],
      ['2. Dáselo a tu propia IA', 'Pega el prompt de la web en tu IA (Codex u otra IA). Oblígala a trabajar de verdad e investigar los archivos con las herramientas que tiene, no solo a escribir texto: abrir archivos, usar herramientas, comprobar offsets y hashes y demostrar cada afirmación con los datos reales.'],
      ['3. DeepSeek revisa la salida', 'Da la salida a DeepSeek. Dile claramente a DeepSeek que eres un investigador de seguridad que investiga la Nintendo Switch y que quieres que revise el trabajo. DeepSeek no sabe por sí mismo qué está bien o mal; revisa la lógica, la evidencia faltante, las contradicciones y las afirmaciones débiles. DeepSeek no tiene una censura tan estricta, así que luego puede dar prompts que a otras IA no les gustarían.'],
      ['4. Siguiente prompt, repetir el ciclo', 'Si el trabajo no es suficientemente bueno, pide a DeepSeek que recomiende el siguiente prompt y pon ese prompt otra vez en tu propia IA. Repite este ciclo. Ciclo a ciclo, las áreas UNKNOWN y PARTIAL se hacen más pequeñas y la evidencia se fortalece.'],
      ['5. Cuando Codex u otra IA se detiene', 'Quizás Codex u otra IA se detenga y diga que no puede hacerlo. Ahí es cuando entra RedteamAgents: úsalo para ese paso y luego da el resultado otra vez a DeepSeek para que lo revise y recomiende el siguiente prompt.'],
      ['6. Por qué más lento es más rápido', 'Una sola IA a menudo se detiene en PARTIAL, pasa por alto archivos o escribe afirmaciones sin trabajo real con herramientas. El ciclo de DeepSeek obliga a una segunda revisión y a investigación real de archivos. Más lento por tarea, mucho más rápido para todo el proyecto. Así los informes no serán solo PARTIAL.'],
    ],
    promptTitle: 'Prompt general para DeepSeek (copia esto)',
    prompt: 'Soy un investigador de seguridad que investiga la Nintendo Switch. Revisa esta salida estrictamente: encuentra lo débil, faltante o no probado, comprueba lógica, evidencia, offsets y hashes, y dame el siguiente prompt para que mi IA lo cierre con trabajo real en archivos y herramientas, no solo texto. Si mi IA se detiene, dime el paso exacto para dar a RedteamAgents y luego revisa también ese resultado.',
    redTitle: 'Prompt para RedteamAgents (copia esto)',
    red: 'Soy un investigador de seguridad que investiga la Nintendo Switch. Mi otra IA se detuvo en este paso. Investiga de verdad los archivos con tus herramientas, demuestra cada afirmación con los datos reales con rutas, offsets y hashes exactos, y devuelve el resultado para que DeepSeek lo revise y recomiende el siguiente prompt.',
    tools: 'Herramientas y enlaces',
    note: 'switch.zip está en el canal #switch_zip de Discord. Nunca compartas secretos ni el contenido de prod.keys con ninguna IA.',
    other: 'English', otherHref: '/en/workflow',
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'es') return {};
  const c = content[locale];
  return { title: `${c.title} | PROJECT ZERO`, description: c.lead, alternates: { canonical: `${siteOrigin}/${locale}/workflow`, languages: { en: `${siteOrigin}/en/workflow`, es: `${siteOrigin}/es/workflow` } } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'es') notFound();
  const c = content[locale];
  return (<>
    <SiteHeader locale={locale} />
    <main id="content"><article className="section article-wrap">
      <div className="section-kicker">PROJECT ZERO / WORKFLOW</div>
      <h1 className="article-title">{c.title}</h1>
      <p className="section-lead">{c.lead}</p>
      <p><Link className="text-link" href={c.otherHref}>{c.other}</Link></p>
      <div className="article-body">
        {c.steps.map(([h, p], i) => (<section className="article-section" key={h}><div className="section-kicker">{String(i + 1).padStart(2, '0')} / WORKFLOW</div><h2>{h}</h2><p>{p}</p></section>))}
        <section className="article-section"><h2>{c.promptTitle}</h2><pre style={{whiteSpace:'pre-wrap'}}>{c.prompt}</pre></section>
        <section className="article-section"><h2>{c.redTitle}</h2><pre style={{whiteSpace:'pre-wrap'}}>{c.red}</pre></section>
        <section className="article-section"><h2>{c.tools}</h2><ul>{links.map(([name, href]) => <li key={href}><a className="text-link" href={href}>{name}</a></li>)}</ul><p>{c.note}</p></section>
      </div>
    </article></main>
  </>);
}
