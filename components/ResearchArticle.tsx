import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import Link from 'next/link';
import { siteOrigin } from '@/lib/site';

type Section = { heading: string; paragraphs: string[]; bullets?: string[] };
type Props = { title: string; description: string; path: string; updated: string; sections: Section[]; related?: { title: string; href: string; description: string }[]; children?: ReactNode };
export function ResearchArticle({ title, description, path, updated, sections, related }: Props) {
  const url = `${siteOrigin}/en/${path}`;
  const schema = { '@context':'https://schema.org', '@graph':[
    { '@type':'Article', headline:title, description, mainEntityOfPage:url, url, dateModified:updated, datePublished:'2026-12-19', author:{'@type':'Organization',name:'PROJECT ZERO',url:`${siteOrigin}/en`}, publisher:{'@type':'Organization',name:'PROJECT ZERO',url:`${siteOrigin}/en`} },
    { '@type':'BreadcrumbList', itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:`${siteOrigin}/en`},{'@type':'ListItem',position:2,name:title,item:url}] }
  ] };
  return <><SiteHeader locale="en"/><main id="content"><article className="section" style={{maxWidth:1000,margin:'0 auto'}}>
    <nav aria-label="Breadcrumb" style={{fontSize:12,color:'#9aa7b8',marginBottom:35}}><Link href="/en">Home</Link> / <span>{title}</span></nav>
    <div className="section-kicker">PROJECT ZERO / RESEARCH NOTES</div>
    <h1 style={{fontSize:'clamp(38px,5vw,62px)',lineHeight:1.08,letterSpacing:'-.045em',maxWidth:850,margin:'18px 0 24px'}}>{title}</h1>
    <p className="section-lead">{description}</p>
    <p style={{fontSize:11,color:'#77869b',marginTop:25}}>Independent research · Updated {updated}</p>
    <div style={{maxWidth:790,marginTop:65}}>
      {sections.map((section,i)=><section key={section.heading} style={{marginBottom:48}}>
        <div className="section-kicker">{String(i+1).padStart(2,'0')} / RESEARCH</div>
        <h2 style={{fontSize:27,margin:'12px 0 15px'}}>{section.heading}</h2>
        {section.paragraphs.map((p,j)=><p key={j} style={{color:'#a8b4c4',lineHeight:1.9,margin:'0 0 15px'}}>{p}</p>)}
        {section.bullets && <ul style={{color:'#a8b4c4',lineHeight:2,paddingLeft:22}}>{section.bullets.map(item=><li key={item}>{item}</li>)}</ul>}
      </section>)}
    </div>
    {related?.length ? <section style={{borderTop:'1px solid #273243',paddingTop:35,marginTop:55}}><div className="section-kicker">CONTINUE READING</div><div className="split-cards" style={{marginTop:22}}>{related.map(item=><article className="info-card" key={item.href}><h3>{item.title}</h3><p>{item.description}</p><Link className="text-link" href={item.href}>Read research note <ArrowUpRight size={14}/></Link></article>)}</div></section> : null}
    <p style={{marginTop:50}}><Link className="text-link" href="/en"><ArrowLeft size={14}/> Back to PROJECT ZERO</Link></p>
  </article></main><footer className="site-footer"><p className="disclaimer">PROJECT ZERO is an independent research initiative and is not affiliated with, endorsed by, or sponsored by Nintendo. No software-only jailbreak or reproducible vulnerability has been demonstrated by this project.</p><div className="copyright"><span>© {new Date().getFullYear()} PROJECT ZERO</span><span>Independent security research</span></div></footer><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/></>;
}
