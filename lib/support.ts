import type { Locale } from '@/lib/content';

export const supportCopy: Record<Locale, {
  kicker: string; title: string; intro: string; details: string;
  paypal: string; paypalButton: string; revolut: string; revolutButton: string; note: string;
}> = {
  en: {
    kicker: 'Support the project', title: 'Help keep the research moving.',
    intro: 'Your contribution helps cover the running costs behind PROJECT ZERO.',
    details: 'Independent security research takes time and access to capable tools. Contributions go toward AI service credits and API tokens used for code analysis, research assistance and documentation, as well as software and research-tool subscriptions. These resources help the volunteer team work more efficiently.',
    paypal: 'Make a one-time contribution securely through PayPal.',
    paypalButton: 'Support via PayPal', revolut: 'Send a contribution directly through Revolut.',
    revolutButton: 'Support via Revolut',
    note: 'Contributions are voluntary and do not purchase access, research results, or a guaranteed outcome. PROJECT ZERO is independent and is not affiliated with or sponsored by Nintendo.'
  },
  sk: {
    kicker: 'Podpora projektu', title: 'Pomôžte nám pokračovať vo výskume.',
    intro: 'Váš príspevok pomôže pokryť prevádzkové náklady projektu PROJECT ZERO.',
    details: 'Nezávislý bezpečnostný výskum si vyžaduje čas a prístup ku kvalitným nástrojom. Príspevky použijeme najmä na AI kredity a API tokeny využívané pri analýze kódu, výskume a tvorbe dokumentácie, ako aj na predplatné softvéru a výskumných nástrojov. Tieto zdroje pomáhajú dobrovoľníckemu tímu pracovať efektívnejšie.',
    paypal: 'Pošlite jednorazový príspevok bezpečne cez PayPal.',
    paypalButton: 'Podporiť cez PayPal', revolut: 'Pošlite príspevok priamo cez Revolut.',
    revolutButton: 'Podporiť cez Revolut',
    note: 'Príspevky sú dobrovoľné a nezakladajú nárok na prístup, výsledky výskumu ani zaručený výsledok. PROJECT ZERO je nezávislý projekt a nie je prepojený so spoločnosťou Nintendo ani ňou sponzorovaný.'
  },
  es: {
    kicker: 'Apoya el proyecto', title: 'Ayúdanos a continuar la investigación.',
    intro: 'Tu contribución ayuda a cubrir los costes operativos de PROJECT ZERO.',
    details: 'La investigación de seguridad independiente requiere tiempo y herramientas adecuadas. Las contribuciones se destinan principalmente a créditos de servicios de IA y tokens API para el análisis de código, la asistencia en investigación y la documentación, además de suscripciones a software y herramientas de investigación.',
    paypal: 'Haz una contribución única mediante PayPal.',
    paypalButton: 'Apoyar con PayPal', revolut: 'Envía una contribución directamente mediante Revolut.',
    revolutButton: 'Apoyar con Revolut',
    note: 'Las contribuciones son voluntarias y no compran acceso, resultados de investigación ni garantizan ningún resultado. PROJECT ZERO es independiente y no está afiliado ni patrocinado por Nintendo.'
  },
  de: {
    kicker: 'Projekt unterstützen', title: 'Hilf uns, die Forschung fortzusetzen.',
    intro: 'Dein Beitrag hilft, die laufenden Kosten von PROJECT ZERO zu decken.',
    details: 'Unabhängige Sicherheitsforschung erfordert Zeit und geeignete Werkzeuge. Beiträge werden vor allem für KI-Guthaben und API-Tokens zur Codeanalyse, Forschungsunterstützung und Dokumentation sowie für Software- und Forschungswerkzeug-Abonnements verwendet.',
    paypal: 'Sende einen einmaligen Beitrag über PayPal.',
    paypalButton: 'Mit PayPal unterstützen', revolut: 'Sende einen Beitrag direkt über Revolut.',
    revolutButton: 'Mit Revolut unterstützen',
    note: 'Beiträge sind freiwillig und erwerben weder Zugang noch Forschungsergebnisse oder ein garantiertes Resultat. PROJECT ZERO ist unabhängig und weder mit Nintendo verbunden noch von Nintendo gesponsert.'
  },
  fr: {
    kicker: 'Soutenir le projet', title: 'Aidez-nous à poursuivre la recherche.',
    intro: 'Votre contribution aide à couvrir les frais de fonctionnement de PROJECT ZERO.',
    details: 'La recherche indépendante en sécurité demande du temps et des outils adaptés. Les contributions servent principalement à financer des crédits de services d’IA et des jetons API pour l’analyse de code, l’assistance à la recherche et la documentation, ainsi que des abonnements à des logiciels et outils de recherche.',
    paypal: 'Effectuez une contribution ponctuelle via PayPal.',
    paypalButton: 'Soutenir avec PayPal', revolut: 'Envoyez une contribution directement via Revolut.',
    revolutButton: 'Soutenir avec Revolut',
    note: 'Les contributions sont volontaires et ne donnent droit ni à un accès, ni à des résultats de recherche, ni à un résultat garanti. PROJECT ZERO est indépendant et n’est ni affilié à Nintendo ni sponsorisé par Nintendo.'
  },
  pt: {
    kicker: 'Apoie o projeto', title: 'Ajude-nos a continuar a pesquisa.',
    intro: 'A sua contribuição ajuda a cobrir os custos operacionais do PROJECT ZERO.',
    details: 'A pesquisa independente de segurança exige tempo e ferramentas adequadas. As contribuições destinam-se principalmente a créditos de serviços de IA e tokens de API usados na análise de código, apoio à pesquisa e documentação, além de assinaturas de software e ferramentas de pesquisa.',
    paypal: 'Faça uma contribuição única através do PayPal.',
    paypalButton: 'Apoiar com PayPal', revolut: 'Envie uma contribuição diretamente pelo Revolut.',
    revolutButton: 'Apoiar com Revolut',
    note: 'As contribuições são voluntárias e não dão direito a acesso, resultados de pesquisa ou qualquer resultado garantido. O PROJECT ZERO é independente e não é afiliado nem patrocinado pela Nintendo.'
  },
  ja: {
    kicker: 'プロジェクトを支援', title: '研究の継続にご協力ください。',
    intro: 'ご支援はPROJECT ZEROの運営費用に役立てられます。',
    details: '独立したセキュリティ研究には時間と適切なツールが必要です。ご支援は主に、コード分析・研究支援・文書作成に使用するAIサービスのクレジットやAPIトークン、ソフトウェアおよび研究ツールのサブスクリプションに充てられます。',
    paypal: 'PayPalで一度限りの寄付を送ることができます。',
    paypalButton: 'PayPalで支援', revolut: 'Revolutから直接支援を送ることができます。',
    revolutButton: 'Revolutで支援',
    note: '支援は任意であり、アクセス権、研究成果、または成果を保証するものではありません。PROJECT ZEROは独立した活動であり、Nintendoとの提携・承認・後援はありません。'
  }
};
