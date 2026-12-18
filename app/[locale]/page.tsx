import { ArrowUpRight, Binary, BookOpenCheck, BrainCircuit, GitBranch, Github, Users, HeartHandshake, CreditCard } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
import { SiteHeader } from '@/components/SiteHeader';
import { getContent, locales, type Locale } from '@/lib/content';
import { supportCopy } from '@/lib/support';
import { siteOrigin } from '@/lib/site';

const icons = [Binary, GitBranch, BrainCircuit, Users, BookOpenCheck];
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  const locale = value as Locale;
  const c = getContent(locale);
  const support = supportCopy[locale];
  const highlightedTitle = 'Nintendo Switch Mariko';
  const titleStart = c.title.indexOf(highlightedTitle);
  const discord = 'https://discord.gg/VW7K2w3Dk';
  const github = 'https://github.com/KriskoAdam/project-zero-switch-mariko';
  const organizationId = `${siteOrigin}/#organization`;
  const founderId = `${siteOrigin}/#adam-krisko`;
  const researcherId = `${siteOrigin}/#valtranx`;
  const schema = { '@context':'https://schema.org', '@graph':[
    { '@type':'Organization', '@id':organizationId, name:'PROJECT ZERO', url:`${siteOrigin}/${locale}`, description:c.about, sameAs:[github,discord], founder:{ '@id':founderId }, member:{ '@id':researcherId } },
    { '@type':'Person', '@id':founderId, name:'Adam Kriško', jobTitle:c.founder, description:c.founderBio, url:`${siteOrigin}/${locale}#adam-krisko`, memberOf:{ '@id':organizationId }, knowsAbout:['Nintendo Switch Mariko security research','independent security research','community-led research'] },
    { '@type':'Person', '@id':researcherId, name:'Valtranx', jobTitle:c.coreRole, description:c.independentSecurityResearcher, url:`${siteOrigin}/${locale}#valtranx`, memberOf:{ '@id':organizationId }, knowsAbout:['Nintendo Switch Mariko security research','reverse engineering','independent security research'] }
    ,{ '@type':'FAQPage', mainEntity:c.faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}})) }
  ] };
  return <>
    <Script src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js" type="module" strategy="afterInteractive"/>
    <SiteHeader locale={locale}/>
    <main id="content" tabIndex={-1}>
      <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow">{c.eyebrow}</div><h1 className="glitch-heading" data-text={c.title}>{titleStart < 0 ? c.title : <>{c.title.slice(0, titleStart)}<em>{highlightedTitle}</em>{c.title.slice(titleStart + highlightedTitle.length)}</>}</h1><p>{c.intro}</p><div className="hero-ctas"><a className="button button-primary" href={discord} target="_blank" rel="noreferrer">{c.join}<ArrowUpRight size={15}/></a><a className="button button-secondary" href={github} target="_blank" rel="noreferrer">{c.github}<ArrowUpRight size={15}/></a></div><p className="hero-note">{c.note}</p></div>
        <div className="visual switch-visual">
          <div className="model-glow model-glow-blue"/><div className="model-glow model-glow-red"/>
          <div className="model-stage">
            <div className="model-stage-top"><span><i/> LIVE 3D MODEL</span><span>MARIKO PLATFORM / 01</span></div>
            <model-viewer
              className="switch-model"
              src="https://raw.githubusercontent.com/nikurou/Space_Product_Configurator/master/public/nintendo_switch/switch.gltf"
              alt="Interactive 3D model of the original Nintendo Switch with blue and red Joy-Con controllers"
              camera-controls
              auto-rotate
              auto-rotate-delay="900"
              rotation-per-second="12deg"
              shadow-intensity="1.25"
              shadow-softness="0.9"
              exposure="1.15"
              environment-image="neutral"
              interaction-prompt="none"
              camera-orbit="35deg 72deg 3.2m"
              min-camera-orbit="auto 25deg 2.2m"
              max-camera-orbit="auto 105deg 4.8m"
              ar
              loading="eager"
              reveal="auto">
              <div slot="poster" className="model-loading"><span className="model-loading-ring"/><span>LOADING 3D MODEL</span></div>
            </model-viewer>
            <div className="model-stage-bottom"><span>DRAG TO ROTATE</span><span>SCROLL TO ZOOM</span><span>REAL-TIME 3D</span></div>
          </div>
          <div className="model-credit">3D model <a href="https://sketchfab.com/3d-models/nintendo-switch-19d52d793b8a47ef949c44e7879827e2" target="_blank" rel="noreferrer">Nintendo Switch</a> by SalvaVelarte · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></div>
          <div className="model-side-label">PROJECT ZERO <span>×</span> NINTENDO SWITCH</div>
        </div>
      </section>
      <section className="section" id="about"><div className="about-layout"><div><div className="section-kicker">01 / {c.aboutNav}</div><h2>{c.aboutTitle}</h2></div><p className="about-copy">{c.about}</p></div></section>
      <section className="section mission-section" id="mission"><div className="mission-layout"><div><div className="section-kicker">02 / {c.missionNav}</div><h2>{c.missionTitle}</h2><p className="section-lead">{c.mission}</p></div><div className="goal-list">{c.goals.map((goal,i)=><div className="goal" key={goal}><span>0{i+1}</span>{goal}</div>)}</div></div></section>
      <section className="section" id="research"><div className="section-kicker">03 / {c.researchNav}</div><h2>{c.researchTitle}</h2><p className="section-lead">{c.researchIntro}</p><div className="research-grid">{c.methods.map(([title,description],i)=>{const Icon=icons[i];return <article className="method-card" key={title}><span className="method-icon"><Icon size={16}/></span><h3>{title}</h3><p>{description}</p></article>})}</div></section>
      <section className="section" id="people"><div className="section-kicker">04 / {c.peopleTitle}</div><h2>{c.peopleTitle}</h2><div className="people-layout"><div className="profile-stack"><article className="profile-card" id="adam-krisko"><span className="profile-monogram" aria-hidden="true">AK</span><h3>Adam Kriško</h3><p>{c.founder}</p></article><article className="profile-card" id="valtranx"><span className="profile-monogram" aria-hidden="true">V</span><h3>Valtranx</h3><p>{c.coreRole}</p><p className="profile-detail">{c.independentSecurityResearcher}</p></article></div><div className="people-copy"><p>{c.founderBio}</p><div className="community-band"><h3>{c.communityTitle}</h3><p>{c.community}</p></div></div></div></section>
      <section className="section" id="ai"><div className="ai-layout"><div className="ai-visual" role="img" aria-label="Abstract illustration of human-led research supported by analytical tools"><div className="ai-tags"><span>ANALYSIS</span><span>COMPARISON</span><span>DOCUMENTATION</span><span>VALIDATION</span></div><div className="ai-orb"><BrainCircuit/></div></div><div className="ai-copy"><div className="section-kicker">05 / AI · HUMAN-LED</div><h2>{c.aiTitle}</h2><p>{c.ai}</p><div className="ai-callout">{c.methods[2][1]}</div></div></div></section>
      <section className="section join-section" id="join"><div className="section-kicker">06 / {c.joinNav}</div><div className="join-top"><div><h2>{c.joinTitle}</h2><p className="section-lead">{c.joinBody}</p><div className="skill-list">{c.skills.map((skill)=><span className="skill" key={skill}>{skill}</span>)}</div></div><aside className="join-panel"><span className="status-label">{c.status}</span><div className="status-value"><i className="status-dot"/>{c.statusText}</div><a className="button button-primary" href={discord} target="_blank" rel="noreferrer">{c.openDiscord}<ArrowUpRight size={14}/></a><a className="button button-secondary" href={github} target="_blank" rel="noreferrer">{c.openGithub}<ArrowUpRight size={14}/></a></aside></div></section>
      <section className="section" id="community"><div className="section-kicker">07 / {c.communityTitle}</div><div className="split-cards"><article className="info-card"><Users className="info-card-icon" size={19}/><h3>{c.discordTitle}</h3><p>{c.discordBody}</p><a className="text-link" href={discord} target="_blank" rel="noreferrer">{c.openDiscord}<ArrowUpRight size={14}/></a></article><article className="info-card"><Github className="info-card-icon" size={19}/><h3>{c.githubTitle}</h3><p>{c.githubBody}</p><a className="text-link" href={github} target="_blank" rel="noreferrer">{c.openGithub}<ArrowUpRight size={14}/></a></article></div></section>
      <section className="section" id="support"><div className="section-kicker">08 / {support.kicker}</div><div className="about-layout"><div><h2>{support.title}</h2><p className="section-lead">{support.intro}</p></div><p className="about-copy">{support.details}</p></div><div className="split-cards"><article className="info-card"><CreditCard className="info-card-icon" size={19}/><h3>PayPal</h3><p>{support.paypal}</p><a className="button button-primary" href="https://www.paypal.me/AdamKr1sko" target="_blank" rel="noreferrer">{support.paypalButton}<ArrowUpRight size={14}/></a></article><article className="info-card"><HeartHandshake className="info-card-icon" size={19}/><h3>Revolut</h3><p>{support.revolut}</p><a className="button button-secondary" href="https://revolut.me/adamdereck" target="_blank" rel="noreferrer">{support.revolutButton}<ArrowUpRight size={14}/></a></article></div><p className="section-lead">{support.note}</p></section>
      <section className="section" id="research-library"><div className="section-kicker">RESEARCH LIBRARY / TECHNICAL GUIDES</div><h2>Explore Nintendo Switch Mariko security research</h2><p className="section-lead">Read focused research notes on the Mariko security scope, firmware analysis and the methods used by PROJECT ZERO. Each page separates documented observations from open hypotheses.</p><div className="split-cards" style={{marginTop:32}}><article className="info-card"><h3>Nintendo Switch Mariko Security Research</h3><p>Research goals, scope, methodology, evidence standards and the current project status.</p><Link className="text-link" href="/en/research">Read research overview <ArrowUpRight size={14}/></Link></article><article className="info-card"><h3>Mariko Security Architecture</h3><p>Hardware scope, platform distinctions and the limits of applying older Switch findings to Mariko.</p><Link className="text-link" href="/en/mariko-security">Explore Mariko security <ArrowUpRight size={14}/></Link></article><article className="info-card"><h3>Firmware & BrowserDll Analysis</h3><p>Component mapping, WebKit research, version comparisons and static-analysis evidence.</p><Link className="text-link" href="/en/firmware-analysis">Read firmware analysis <ArrowUpRight size={14}/></Link></article></div></section>
      <section className="section" id="faq"><div className="section-kicker">09 / FAQ</div><h2>{c.faqTitle}</h2><div className="faq-list">{c.faqs.map(([q,a])=><details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    </main>
    <footer className="site-footer"><div className="footer-top"><div className="footer-brand"><a className="brand" href={`/${locale}#home`}><span className="brand-mark"><span/></span><span>PROJECT<span className="brand-light"> ZERO</span><small>SECURITY RESEARCH</small></span></a><p>{c.footer}</p></div><nav className="footer-links" aria-label="Footer navigation"><a href="#about">{c.aboutNav}</a><a href="#mission">{c.missionNav}</a><a href="#research">{c.researchNav}</a><a href="#community">{c.communityNav}</a><a href="#join">{c.joinNav}</a><a href={github} target="_blank" rel="noreferrer">GitHub ↗</a><a href={discord} target="_blank" rel="noreferrer">Discord ↗</a></nav></div><p className="disclaimer">{c.disclaimer}</p><div className="copyright"><span>© {new Date().getFullYear()} PROJECT ZERO</span><span>{c.statusText}</span></div></footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
  </>;
}
