// Traduction française (fr) du contenu de PROJECT ZERO.
// Guide, interface, page d’accueil et articles de recherche.
import type { GuidePageContent } from './guide';

export const guideFr: Record<
  'hardware' | 'system' | 'security' | 'firmware' | 'jailbreak-history' | 'methods' | 'gallery' | 'glossary',
  { nav: string } & GuidePageContent
> = {
  hardware: {
    nav: 'Matériel',
    kicker: 'GUIDE / MATÉRIEL',
    title: 'Le matériel de la Nintendo Switch, expliqué',
    intro:
      'La Switch est une console portable construite autour d’un système sur puce mobile. Comprendre le matériel — le processeur Tegra, la mémoire, le stockage, les manettes et le refroidissement — est la première étape pour comprendre tout ce que le logiciel système fait par-dessus.',
    facts: [
      ['SoC', 'NVIDIA Tegra X1 (T210 / T210B01 « Mariko »)'],
      ['CPU', '4× ARM Cortex-A57, jusqu’à ~1,02 GHz dans les jeux'],
      ['GPU', 'Maxwell, 256 cœurs CUDA'],
      ['RAM', '4 Go de LPDDR4'],
      ['Stockage', '32 Go d’eMMC (64 Go sur l’OLED) + microSD'],
      ['Écran', 'LCD 6,2″ 720p (OLED 7″ sur le modèle OLED)'],
      ['Batterie', '4 310 mAh'],
      ['Sans fil', 'Wi-Fi 802.11ac, Bluetooth 4.1, NFC dans le Joy-Con droit'],
    ],
    sections: [
      {
        heading: 'Le cœur Tegra X1',
        paragraphs: [
          'Chaque modèle de Switch est propulsé par le système sur puce NVIDIA Tegra X1. La console d’origine de 2017 utilise la révision T210 ; le matériel révisé « Mariko » (HAC-001(-01), Switch Lite et OLED) utilise le T210B01, gravé dans un procédé plus fin de 16 nm. Mariko chauffe moins et consomme moins, ce qui explique pourquoi le modèle révisé tient nettement plus longtemps sur une charge.',
          'À l’intérieur de la puce se trouvent quatre cœurs CPU ARM Cortex-A57 qui font tourner les jeux et le système, ainsi qu’un GPU d’architecture Maxwell doté de 256 cœurs CUDA. En mode portable, le GPU tourne moins vite pour économiser la batterie ; sur le dock, il monte en fréquence et affiche jusqu’en 1080p sur un téléviseur. Le même silicium se comporte donc comme deux consoles différentes selon l’endroit où il se trouve.',
        ],
        image: { src: '/images/tegra-chip.svg', alt: 'Puce processeur NVIDIA Tegra X1 sur une carte de circuit imprimé', tag: 'SOC · T210B01', caption: 'Le Tegra X1 — CPU, GPU, contrôleurs mémoire et matériel de sécurité sur un seul morceau de silicium.' },
      },
      {
        heading: 'À l’intérieur du silicium',
        paragraphs: [
          'Une puce de processeur est un plan de ville en miniature : groupes de cœurs CPU, blocs GPU, mémoire cache, moteurs d’affichage et vidéo, et les bus d’interconnexion qui déplacent les données entre eux. Sur le Tegra X1, il y a aussi du matériel de sécurité dédié — un moteur de sécurité séparé qui gère les opérations cryptographiques et détient des clés que le CPU principal peut utiliser, mais jamais lire directement.',
          'Cette séparation compte pour la recherche : même contrôler entièrement le processeur principal ne révélerait pas automatiquement les clés enfermées dans le moteur de sécurité. La sécurité des consoles modernes est construite en couches, et le silicium lui-même en est la première.',
        ],
        image: { src: '/images/chip-die.svg', alt: 'Intérieur en silicium d’un processeur montrant les blocs CPU et GPU', tag: 'SILICON DIE', caption: 'Cœurs CPU, groupes GPU, matrices de cache et bus — le plan d’un SoC moderne.' },
      },
      {
        heading: 'Mémoire et stockage',
        paragraphs: [
          'La console dispose de 4 Go de RAM LPDDR4 partagés entre le CPU et le GPU. Les jeux, le système d’exploitation et les services en arrière-plan vivent tous dans cet espace, ce qui explique pourquoi le logiciel système est conçu pour être petit et pourquoi les applets en arrière-plan ont des budgets mémoire stricts.',
          'Le stockage interne est constitué de 32 Go de mémoire flash eMMC (64 Go sur l’OLED), extensible avec une carte microSD. L’eMMC contient les partitions du système d’exploitation, les jeux installés et les sauvegardes — le tout chiffré. Un logement pour cartouche de jeu, sur le dessus, lit les cartouches physiques, qui contiennent les données du jeu en lecture seule et une petite zone inscriptible pour les informations de mise à jour.',
        ],
        image: { src: '/images/cartridge-microsd.svg', alt: 'Vue macro d’un logement de cartouche de jeu et d’une carte microSD à côté d’une console portable', tag: 'GAME CARD · microSD', caption: 'Supports physiques et stockage extensible — chaque octet que le système en lit est vérifié.' },
      },
      {
        heading: 'La carte mère',
        paragraphs: [
          'Une seule carte principale porte presque tout : le SoC Tegra sous un blindage métallique, les puces de mémoire LPDDR4 à côté, le stockage eMMC, les puces de gestion de l’alimentation, le module Wi-Fi/Bluetooth et les connecteurs pour l’écran, la batterie, les haut-parleurs et les rails des Joy-Con.',
          'Lire une carte de la carte mère, c’est comme lire le plan de la console. Chaque puce a un rôle, chaque bus un protocole, et les chercheurs utilisent ces cartes pour comprendre quel composant parle à quel autre — et où se situent les frontières de confiance entre eux.',
        ],
        image: { src: '/images/motherboard.svg', alt: 'Schéma de la carte mère de la console avec le processeur, la mémoire et les puces de stockage', tag: 'MOTHERBOARD MAP', caption: 'Processeur, mémoire, stockage et modules sans fil sur une seule carte.' },
      },
      {
        heading: 'Les manettes Joy-Con',
        paragraphs: [
          'Chaque Joy-Con est un petit ordinateur à part entière : un microcontrôleur, une radio Bluetooth, un accéléromètre, un gyroscope, un moteur de vibration HD Rumble et sa propre batterie. Le Joy-Con droit contient en plus un lecteur NFC pour les amiibo et une caméra infrarouge.',
          'Les manettes communiquent avec la console en Bluetooth lorsqu’elles sont détachées, et par une connexion filaire via les rails lorsqu’elles sont attachées. Comme les manettes sont des appareils séparés avec leur propre firmware, la console traite leurs entrées comme des données non fiables qui doivent être analysées avec soin.',
        ],
        image: { src: '/images/joycon-internals.svg', alt: 'Manette démontée montrant la carte de circuit, le stick analogique, la batterie et le moteur de vibration', tag: 'JOY-CON INSIDE', caption: 'Carte, stick, batterie et moteur HD Rumble — une manette est un appareil à part entière.' },
      },
      {
        heading: 'Écran, refroidissement et batterie',
        paragraphs: [
          'Le modèle standard utilise un LCD 720p de 6,2 pouces ; le modèle OLED, une dalle OLED plus grande de 7 pouces. Un caloduc en cuivre et un petit ventilateur évacuent la chaleur de la puce Tegra — dans un boîtier aussi fin, la thermique décide de la vitesse à laquelle le processeur a le droit de tourner.',
          'La batterie de 4 310 mAh alimente tout. La gestion de l’énergie est une négociation à l’échelle du système entre performances, chaleur et autonomie, coordonnée ensemble par des puces d’alimentation dédiées et le système d’exploitation.',
        ],
        image: { src: '/images/cooling-system.svg', alt: 'Intérieur d’une console portable montrant les caloducs en cuivre, le ventilateur et le dissipateur au-dessus du processeur', tag: 'COOLING', caption: 'Les caloducs et un ventilateur maintiennent le Tegra dans son budget thermique.' },
      },
      {
        heading: 'Trois façons de jouer',
        paragraphs: [
          'Les modes portable, sur table et sur dock ne sont pas que des choix ergonomiques — le système se comporte différemment dans chacun. Le dockage augmente les fréquences du GPU, bascule la sortie vidéo vers le HDMI via une connexion USB-C DisplayPort et modifie le comportement de charge. Le dock lui-même est surtout un hub USB-C avec un convertisseur vidéo ; c’est la console qui fait le travail.',
        ],
        image: { src: '/images/dock-tv.svg', alt: 'Console de jeu sur un dock reliée à un grand téléviseur avec une lueur rouge et bleue', tag: 'DOCKED MODE', caption: 'Sur le dock, la même puce monte en fréquence et pilote un téléviseur jusqu’en 1080p.' },
      },
    ],
  },
  system: {
    nav: 'Système',
    kicker: 'GUIDE / HORIZON OS',
    title: 'Horizon OS : le logiciel système',
    intro:
      'Horizon OS est le système d’exploitation de la Switch : un petit noyau, des dizaines de services système et des applets qui dessinent tout ce que vous voyez. Il est conçu pour que les jeux ne touchent jamais directement au matériel — chaque demande passe par un service qui vérifie qui la formule.',
    facts: [
      ['Noyau', 'Style micronoyau, basé sur les capacités'],
      ['Services', 'Des dizaines de sysmodules (fs, nifm, ssl, hid…)'],
      ['Menu d’accueil', 'Un applet appelé qlaunch'],
      ['Jeux', 'Processus isolés, aucun accès direct au matériel'],
      ['Communication', 'IPC entre processus'],
      ['Contenu web', 'Applets basés sur WebKit (systemWeb, openWeb)'],
    ],
    sections: [
      {
        heading: 'Les couches du système',
        paragraphs: [
          'Imaginez Horizon OS comme un empilement. En bas se trouve le matériel. Au-dessus, le noyau gère la mémoire, les processus et la communication. Au-dessus du noyau tournent les services système — de petits programmes privilégiés, chacun responsable d’une chose : les fichiers, le réseau, les entrées, l’audio, les comptes. Tout en haut siègent les applets et les jeux, qui ne peuvent utiliser que ce que les services en dessous choisissent de leur offrir.',
          'Cet empilement est l’idée de sécurité centrale : un bug dans un jeu doit rester dans le jeu. Pour affecter le système, il devrait franchir une frontière de service — et chaque frontière est un endroit où l’entrée peut être vérifiée.',
        ],
        image: { src: '/images/os-layers.svg', alt: 'Diagramme des couches d’Horizon OS, du matériel et du noyau aux services, applets et jeux', tag: 'OS LAYERS', caption: 'Matériel, noyau, services, applets, jeux — chaque couche ne parle qu’à la suivante.' },
      },
      {
        heading: 'Le noyau',
        paragraphs: [
          'Le noyau est la partie la plus petite et la plus privilégiée du système. Il ordonnance les processus sur les quatre cœurs CPU, donne à chaque processus sa propre mémoire virtuelle et fait circuler les messages entre processus via l’IPC (communication inter-processus). Il en sait délibérément le moins possible sur les fichiers, les réseaux ou les graphismes — ceux-ci vivent dans les services.',
          'Un petit noyau est une stratégie de sécurité : moins de code tournant avec les pleins privilèges signifie moins d’endroits où un seul bug compromet tout.',
        ],
      },
      {
        heading: 'Les services système (sysmodules)',
        paragraphs: [
          'Des dizaines de sysmodules tournent en arrière-plan, chacun propriétaire d’un domaine. Le service de système de fichiers (fs) assure tout l’accès au stockage. Le service réseau (nifm) gère le Wi-Fi. Le service ssl gère les connexions TLS et les certificats. Le service hid transforme les entrées des manettes en données que les jeux peuvent lire. Les services de compte, d’audio, Bluetooth, NFC, USB et d’affichage font de même pour leurs domaines.',
          'Les jeux n’ouvrent jamais directement de fichiers ou de sockets ; ils demandent à un service, et le service décide si la demande est autorisée pour ce titre. Les chercheurs cartographient ces services parce qu’ils sont les portes entre le contenu non fiable et le système de confiance.',
        ],
        bullets: [
          'fs — fichiers, sauvegardes, stockage de contenu',
          'nifm / bsdsockets — réseau et Wi-Fi',
          'ssl — TLS, certificats, connexions sécurisées',
          'hid — manettes, tactile, capteurs',
          'account — utilisateurs et compte Nintendo',
          'nfc / bluetooth / usb — amiibo, manettes, périphériques',
        ],
        image: { src: '/images/service-map.svg', alt: 'Carte des services système d’Horizon OS autour du noyau', tag: 'SERVICE MAP', caption: 'Chaque sysmodule possède un domaine et vérifie chaque demande qui y entre.' },
      },
      {
        heading: 'Les applets : le système visible',
        paragraphs: [
          'Tout ce que vous voyez en dehors d’un jeu est un applet : le menu d’accueil (qlaunch), les paramètres système, l’interface de l’eShop, l’album, l’écran d’appairage des manettes, le clavier à l’écran. Les applets sont des programmes séparés aux privilèges limités, lancés par le système à la demande.',
          'Le contenu web tourne dans des applets spéciaux basés sur WebKit. Lorsque la console affiche une page de connexion de portail captif ou une vue web dans un jeu, c’est l’applet openWeb ou systemWeb qui rend le HTML avec le moteur de navigateur NetFront (BrowserDll). Comme le contenu web est par nature contrôlé par un attaquant, ces applets comptent parmi les parties du système les plus étudiées.',
        ],
      },
      {
        heading: 'Comment tourne un jeu',
        paragraphs: [
          'Lorsque vous lancez un jeu, le chargeur vérifie ses signatures, déchiffre son contenu et le démarre comme un processus isolé avec un ensemble fixe de permissions déclarées dans ses métadonnées. Le jeu obtient de la mémoire, du temps CPU et l’accès à des services précis — rien d’autre. Il ne peut lire ni les sauvegardes d’un autre jeu, ni les partitions système, ni les clés qui l’ont déchiffré.',
          'Suspendre un jeu gèle son processus pendant que des applets tournent par-dessus ; les règles de budget mémoire décident de ce qui peut tourner en même temps. C’est pourquoi certaines fonctions sont indisponibles pendant qu’un jeu exigeant est suspendu.',
        ],
        image: { src: '/images/sandbox.svg', alt: 'Diagramme du bac à sable d’un jeu, avec l’accès autorisé aux services et l’accès bloqué au matériel', tag: 'SANDBOX', caption: 'Un jeu vit dans un bac à sable : les services approuvés entrent, tout le reste reste dehors.' },
      },
    ],
  },
  security: {
    nav: 'Sécurité et démarrage',
    kicker: 'GUIDE / SÉCURITÉ',
    title: 'La chaîne de démarrage et le modèle de sécurité',
    intro:
      'Dès que vous appuyez sur le bouton d’alimentation, la console exécute un relais de vérifications : chaque étape contrôle la suivante avant de lui passer le relais. Cette chaîne de confiance — plus le chiffrement, les signatures et le bac à sable — est ce qu’un jailbreak 100 % logiciel devrait comprendre et, d’une manière ou d’une autre, franchir, sans ouvrir la console.',
    facts: [
      ['Premier code', 'BootROM à l’intérieur du SoC Tegra'],
      ['Ancre de confiance', 'Des clés fusionnées dans le silicium'],
      ['Signature de code', 'Chaque titre et module est signé'],
      ['Chiffrement', 'Contenu et stockage chiffrés par console'],
      ['Anti-retour arrière', 'Des fusibles brûlent lors des grandes mises à jour'],
      ['Isolation', 'Bac à sable et permissions par titre'],
    ],
    sections: [
      {
        heading: 'La chaîne de confiance',
        paragraphs: [
          'Le tout premier code qui s’exécute est la BootROM, gravée dans la puce Tegra à l’usine. Elle ne peut pas être modifiée. La BootROM charge la première étape du chargeur de démarrage depuis le stockage, vérifie sa signature par rapport aux clés fusionnées dans le silicium, et seulement alors l’exécute. Cette étape vérifie la suivante, qui met en place le moniteur sécurisé et le noyau, lesquels vérifient à leur tour chaque module système et chaque jeu.',
          'Si un maillon échoue à la vérification, la chaîne s’arrête. C’est pourquoi modifier simplement des fichiers système ne fonctionne pas : la console refuse d’exécuter du code que Nintendo n’a pas signé.',
        ],
        image: { src: '/images/boot-chain.svg', alt: 'Diagramme de la chaîne de démarrage de la Switch, de la BootROM aux applets en passant par le chargeur de démarrage et le noyau', tag: 'BOOT CHAIN', caption: 'BootROM → chargeur de démarrage → moniteur sécurisé → noyau → services → applets. Chaque flèche est une vérification de signature.' },
      },
      {
        heading: 'Des clés dans le silicium',
        paragraphs: [
          'Chaque console possède des clés uniques fusionnées dans sa puce pendant la fabrication. Le chiffrement du stockage, le déchiffrement du contenu et l’identité en dérivent tous. Le moteur de sécurité à l’intérieur du Tegra effectue les opérations cryptographiques de sorte que le CPU principal manipule des données chiffrées et des résultats, mais pas les clés brutes elles-mêmes.',
          'Cette conception signifie que copier des fichiers chiffrés d’une console à une autre est inutile, et que connaître les clés d’une console n’apprend rien sur celles d’une autre.',
        ],
      },
      {
        heading: 'Contenu signé et chiffré',
        paragraphs: [
          'Les jeux et les composants système sont distribués sous forme de paquets signés et chiffrés. Avant que quoi que ce soit ne s’exécute, le système vérifie la signature (vient-elle vraiment de Nintendo, sans modification ?) et déchiffre le contenu avec des clés qu’il contrôle. Les métadonnées déclarent ce que le titre a le droit de faire — à quels services il peut parler, combien de mémoire il reçoit — et le noyau fait respecter cette déclaration.',
        ],
        bullets: [
          'Signature : prouve l’origine et l’intégrité',
          'Chiffrement : le contenu est illisible sans les clés de la console',
          'Métadonnées (NPDM) : permissions déclarées, appliquées par le noyau',
          'Tickets : droits par titre qui déverrouillent un contenu précis',
        ],
      },
      {
        heading: 'Fusibles anti-retour arrière',
        paragraphs: [
          'Les grandes mises à jour du firmware brûlent des fusibles physiques à l’intérieur de la puce — un compteur à sens unique. Le chargeur de démarrage compare le nombre de fusibles avec la version du firmware et refuse de démarrer un logiciel système plus ancien. Cela empêche de revenir à une version présentant une faiblesse connue et déjà corrigée.',
          'Les fusibles sont un bon exemple de politique appliquée par le matériel : aucun réglage logiciel ne peut les « débrûler ».',
        ],
      },
      {
        heading: 'Là où le modèle est mis à l’épreuve',
        paragraphs: [
          'Aucune couche n’est étudiée isolément. Les chercheurs regardent les coutures : les analyseurs qui traitent des données non fiables (pages web, images, amiibo, Bluetooth, USB, protocoles réseau), les services qui acceptent des demandes de code moins privilégié, et les mécanismes de mise à jour qui remplacent le système lui-même.',
          'PROJECT ZERO étudie ces surfaces avec des informations publiques et des méthodes fondées d’abord sur les preuves. L’objectif est la compréhension — une découverte démontrée et reproductible vaut plus que cent spéculations.',
        ],
      },
    ],
  },
  firmware: {
    nav: 'Firmware',
    kicker: 'GUIDE / FIRMWARE',
    title: 'Versions du firmware et mises à jour',
    intro:
      'Depuis 2017, le logiciel système de la Switch est passé de la version 1.0.0 à la série 23.x. Chaque mise à jour remplace des composants système signés, corrige des bugs — y compris des bugs de sécurité — et brûle parfois des fusibles anti-retour arrière. Comparer les versions est l’un des outils de recherche les plus puissants qui soient.',
    facts: [
      ['Première version', '1.0.0 (mars 2017)'],
      ['Série actuelle', '23.x'],
      ['Source des mises à jour', 'Paquets signés depuis les serveurs de Nintendo ou les cartouches de jeu'],
      ['Vérification', 'Signatures contrôlées avant l’installation'],
      ['Retour arrière', 'Bloqué par les fusibles anti-retour arrière'],
      ['Valeur pour la recherche', 'Les différences révèlent ce qui a changé — et ce qui a été corrigé'],
    ],
    sections: [
      {
        heading: 'Comment fonctionne une mise à jour',
        paragraphs: [
          'La console télécharge un paquet de mise à jour, vérifie ses signatures et installe les nouveaux composants système. Comme chaque composant est signé, une mise à jour altérée est rejetée avant de pouvoir s’exécuter. Après l’installation, la console redémarre sur la nouvelle version ; si la mise à jour a augmenté le nombre de fusibles, les anciennes versions ne démarreront plus.',
          'Les cartouches de jeu peuvent aussi transporter des mises à jour système, de sorte qu’une console qui ne se connecte jamais peut quand même être mise à jour par un nouveau jeu exigeant un firmware plus récent.',
        ],
        image: { src: '/images/update-flow.svg', alt: 'Diagramme du flux de mise à jour du firmware, du téléchargement et de la vérification à l’installation et au redémarrage', tag: 'UPDATE FLOW', caption: 'Télécharger → vérifier → installer → redémarrer. Les signatures gardent chaque étape.' },
      },
      {
        heading: 'Ce qui change entre les versions',
        paragraphs: [
          'La plupart des mises à jour ne sont décrites par Nintendo que comme des « améliorations générales de la stabilité du système ». Sous cette phrase peut se cacher n’importe quoi : nouvelles fonctions, travail sur les performances, moteur de navigateur mis à jour, certificats renouvelés — et des corrections de sécurité qui ne sont jamais annoncées en détail.',
          'Les chercheurs comparent donc les versions composant par composant : quels modules système ont changé, quelles fonctions ont été réécrites, quels contrôles ont été ajoutés. Un composant modifié est un panneau indicateur pointant vers l’endroit où Nintendo a trouvé quelque chose qui valait la peine d’être corrigé.',
        ],
        image: { src: '/images/firmware-timeline.svg', alt: 'Chronologie des versions du firmware Horizon OS, de 1.0.0 à 23.6.0', tag: 'HORIZON OS', caption: 'De 1.0.0 à la série 23.x — une décennie d’évolution du système.' },
      },
      {
        heading: 'Pourquoi la version compte pour la recherche',
        paragraphs: [
          'Une découverte sur une version du firmware ne dit rien d’automatique sur une autre. Une faiblesse peut être corrigée, déplacée ou rendue inaccessible par des changements ailleurs. C’est pourquoi PROJECT ZERO note le modèle exact de console et le firmware pour chaque observation, et ne transfère jamais de résultats entre versions sans preuves correspondantes.',
          'C’est aussi pourquoi le firmware le plus récent est la cible honnête : une voie 100 % logicielle qui ne fonctionne que sur une vieille version introuvable n’aide presque personne qui possède aujourd’hui une console Mariko.',
        ],
      },
      {
        heading: 'Certificats et services en ligne',
        paragraphs: [
          'Les mises à jour entretiennent aussi l’infrastructure de confiance : magasins de certificats TLS, listes de blocage et les identifiants que la console utilise pour parler aux serveurs de Nintendo. Le service ssl et ses fichiers de données changent discrètement entre les versions, et les maintenir à jour fait partie du maintien de la fiabilité de tout le système.',
        ],
        image: { src: '/images/wireless-module.svg', alt: 'Module Wi-Fi et Bluetooth avec antennes sur une carte mère, lueur de signal bleue', tag: 'WIRELESS', caption: 'Services en ligne, mises à jour et manettes arrivent tous par des radios auxquelles le système ne doit pas faire aveuglément confiance.' },
      },
    ],
  },
  'jailbreak-history': {
    nav: 'Histoire du jailbreak',
    kicker: 'GUIDE / HISTOIRE',
    title: 'Pourquoi Mariko attend toujours un jailbreak 100 % logiciel',
    intro:
      'Sur la Switch d’origine, une célèbre faille de la bootrom a rendu possible un jailbreak 100 % logiciel. Nintendo a corrigé cette faille dans le matériel — et pour Mariko et chaque modèle plus récent, la seule voie de jailbreak connue depuis des années est un modchip : ouvrir la console et y souder du matériel supplémentaire. PROJECT ZERO existe pour chercher l’alternative manquante : une voie purement logicielle, sans puce, sans soudure, sans ouvrir la console.',
    facts: [
      ['2018', 'Fusée Gelée : faille de bootrom sur les unités Erista d’origine'],
      ['2018–2019', 'Unités corrigées, puis révision Mariko (T210B01)'],
      ['Depuis', 'Les modchips sont la seule voie connue sur Mariko'],
      ['Modchip signifie', 'Ouvrir la console, souder, matériel ajouté'],
      ['100 % logiciel signifie', 'Sans puce, sans soudure, console fermée'],
      ['La mission', 'Trouver la voie 100 % logicielle pour Mariko'],
    ],
    sections: [
      {
        heading: 'L’ère Erista : Fusée Gelée',
        paragraphs: [
          'En 2018, des chercheurs ont divulgué Fusée Gelée, une faille dans le mode de récupération USB de la bootrom du Tegra X1. Sur les consoles « Erista » d’origine, elle permettait d’exécuter du code non signé très tôt au démarrage, avant que la chaîne de confiance ne puisse l’arrêter — et comme la faille vivait dans une bootrom immuable, Nintendo ne pouvait pas la corriger par une mise à jour logicielle sur les unités déjà vendues.',
          'Cette seule faille matérielle a défini le homebrew Switch pendant des années : un câble, un payload, et la console était ouverte. Elle a aussi appris à Nintendo exactement où se trouvait le maillon le plus faible.',
        ],
      },
      {
        heading: 'La réponse de Nintendo : unités corrigées et Mariko',
        paragraphs: [
          'Nintendo a d’abord livré des unités dont la faille de bootrom était corrigée, puis a remplacé la puce elle-même : la révision T210B01 « Mariko » a fermé le trou du mode de récupération dans le silicium et resserré le processus de démarrage. Chaque Switch Lite, OLED et modèle standard révisé depuis lors repose sur cette fondation durcie.',
          'La porte de la bootrom fermée, la chaîne de confiance fonctionne comme prévu : seul le code signé s’exécute, les fusibles bloquent les retours arrière, et le bac à sable tient. La voie logicielle facile n’existe tout simplement plus.',
        ],
        image: { src: '/images/exploded-view.svg', alt: 'Vue éclatée d’une console portable séparée en couches', tag: 'MARIKO HARDWARE', caption: 'Mariko a fermé le trou de la bootrom dans le silicium — la correction est physique, pas un patch.' },
      },
      {
        heading: 'Les années modchip',
        paragraphs: [
          'Pour Mariko et les consoles plus récentes, la seule voie de jailbreak connue a été un modchip : une petite carte supplémentaire soudée à l’intérieur de la console qui interfère avec le processus de démarrage au niveau matériel, typiquement en faisant glitcher le processeur à un instant précis. Cela fonctionne, mais cela signifie ouvrir la console, une soudure fine, un coût supplémentaire, un risque de dommage et une garantie annulée.',
          'Pour la plupart des propriétaires, c’est un arrêt net. Une console que vous ne pouvez pas ouvrir — ou que vous ne voulez pas risquer — reste verrouillée, quel que soit le homebrew légitime, la préservation ou la recherche que vous voulez faire sur votre propre appareil.',
        ],
      },
      {
        heading: 'Ce que « 100 % logiciel » signifierait',
        paragraphs: [
          'Un jailbreak 100 % logiciel n’a besoin ni de puce ni de soudure. Il partirait de quelque chose que la console accepte déjà — une page web, un service réseau, un fichier média, un applet système — et enchaînerait des faiblesses documentées jusqu’à ce que du code non signé puisse s’exécuter. La console reste fermée ; la voie, ce sont des données, pas du matériel.',
          'C’est exactement vers cela que PROJECT ZERO avance. Nous étudions le système couche par couche, publions nos preuves et continuons à presser sur les coutures — les analyseurs, services et applets où les données non fiables rencontrent le code de confiance.',
        ],
        bullets: [
          'Sans modchip, sans soudure, sans ouvrir la console',
          'Part de contenu que le système d’origine traite déjà',
          'Doit survivre à la chaîne de confiance, au bac à sable et aux mises à jour',
          'L’objectif qui motive chaque expérience que nous menons',
        ],
      },
    ],
  },
  methods: {
    nav: 'Méthodes',
    kicker: 'GUIDE / MÉTHODES DE RECHERCHE',
    title: 'Comment fonctionne la recherche',
    intro:
      'La recherche en sécurité, c’est surtout de la patience rendue systématique : cartographier le système, formuler une hypothèse, la tester soigneusement et noter exactement ce qui s’est passé. Voici les méthodes que PROJECT ZERO utilise pour étudier Mariko — entièrement à partir d’informations publiques et de nos propres appareils.',
    facts: [
      ['Approche', 'Les preuves d’abord, des méthodes reproductibles'],
      ['Sources', 'Documentation publique, nos propres consoles, notre propre analyse'],
      ['Outils', 'Analyse statique, comparaison de versions, tests prudents'],
      ['Enregistrement', 'Modèle + firmware notés pour chaque observation'],
      ['Partage', 'Découvertes documentées sur GitHub et Discord'],
    ],
    sections: [
      {
        heading: 'Cartographier avant de toucher',
        paragraphs: [
          'Avant de tester quoi que ce soit, nous cartographions. Quels modules système existent, quels services ils exposent, quels applets analysent quels types de contenu, ce qui a changé dans le dernier firmware. Une bonne carte transforme un énorme système en une liste de questions concrètes — et montre où les données non fiables passent dans le code de confiance.',
        ],
        image: { src: '/images/hardware-blocks.svg', alt: 'Schéma fonctionnel des composants matériels de la console et de leurs connexions', tag: 'HARDWARE BLOCKS', caption: 'Chaque composant et chaque connexion, cartographiés avant toute expérience.' },
      },
      {
        heading: 'Analyse statique et comparaison de versions',
        paragraphs: [
          'L’analyse statique consiste à lire du code compilé sans l’exécuter : suivre des fonctions, vérifier comment les longueurs d’entrée sont validées, tracer où les données d’une page web ou d’un fichier peuvent arriver. Comparer deux versions de firmware côte à côte met en évidence exactement ce que Nintendo a changé — souvent le signal le plus instructif disponible.',
          'Les outils d’IA nous aident à lire plus vite et à mieux documenter, mais chaque affirmation est vérifiée par un humain par rapport au code réel. La vitesse est utile ; la confiance non vérifiée ne l’est pas.',
        ],
      },
      {
        heading: 'Tests dynamiques prudents',
        paragraphs: [
          'Les hypothèses qui survivent à la lecture statique sont testées sur nos propres consoles avec des entrées contrôlées : contenu web fabriqué dans l’applet navigateur, réponses réseau inhabituelles, fichiers média aux cas limites. Nous enregistrons le modèle de console, le firmware, les étapes exactes et le comportement observé — y compris les nombreuses fois où la réponse est simplement « il ne s’est rien passé ».',
          'Un plantage est une donnée, pas un trophée. Il nous dit qu’un analyseur a atteint un état que ses auteurs n’avaient pas prévu, et le travail consiste à comprendre précisément pourquoi.',
        ],
        image: { src: '/images/display-panel.svg', alt: 'Détail macro de l’écran LCD d’une console portable et de ses couches de pixels', tag: 'DISPLAY', caption: 'Ce que l’écran montre est la dernière étape d’une longue chaîne — nous traçons toute la chaîne.' },
      },
      {
        heading: 'Normes de preuve',
        paragraphs: [
          'Chaque observation est étiquetée selon sa force : confirmé, observé, déduit, hypothèse, non testé, réfuté. Les résultats ne sont jamais transférés entre versions de firmware ou modèles de console sans preuves correspondantes. Les résultats négatifs sont aussi enregistrés, pour que personne ne répète les impasses.',
        ],
        bullets: [
          'Modèle et firmware exacts pour chaque résultat',
          'Des étapes que n’importe qui dans l’équipe peut répéter',
          'Journaux et captures d’écran joints aux affirmations',
          'Hypothèses clairement séparées des découvertes',
        ],
      },
      {
        heading: 'Recherche communautaire',
        paragraphs: [
          'PROJECT ZERO est mené par la communauté : des personnes avec des consoles, des versions de firmware et des compétences différentes testent les mêmes questions sous des angles différents. La coordination se fait sur Discord, la documentation sur GitHub. Si vous voulez aider à cartographier, tester ou documenter, c’est exactement là qu’il faut commencer.',
        ],
      },
    ],
  },
  gallery: {
    nav: 'Galerie',
    kicker: 'GUIDE / GALERIE',
    title: 'À l’intérieur de Mariko : galerie visuelle',
    intro:
      'Rendues, diagrammes et schémas originaux du matériel et du système que nous étudions — de la puce de silicium à la chaîne de démarrage. Chaque image de ce site a été créée pour PROJECT ZERO.',
    facts: [
      ['Illustrations', 'Rendues et diagrammes originaux'],
      ['Sujets', 'Puce, carte, manettes, couches du système'],
      ['Diagrammes', 'Chaîne de démarrage, services, bac à sable, mises à jour'],
    ],
    sections: [
      {
        heading: 'La console',
        paragraphs: ['La plateforme cible dans ses trois modes, et les couches dont elle est faite.'],
        image: { src: '/images/switch-hero.svg', alt: 'Console Nintendo Switch avec des manettes Joy-Con rouge et bleue néon', tag: 'MARIKO · HAC-001(-01)', caption: 'La console Mariko — la plateforme sur laquelle cette recherche se concentre.' },
      },
      {
        heading: 'Alimentation et ports',
        paragraphs: ['Batterie, gestion de l’alimentation et la connexion USB-C qui charge, se connecte au dock et parle aux accessoires.'],
        image: { src: '/images/battery-power.svg', alt: 'Batterie au lithium et circuits d’alimentation à l’intérieur d’une console portable', tag: 'BATTERY', caption: '4 310 mAh et les circuits qui négocient alimentation, chaleur et performances.' },
      },
      {
        heading: 'Points de connexion',
        paragraphs: ['L’USB-C transporte la charge, la vidéo et les données. Chaque connecteur est aussi une interface que le système doit analyser de manière défensive.'],
        image: { src: '/images/usb-c-port.svg', alt: 'Vue macro d’un port USB-C et des contacts du dock sur une console', tag: 'USB-C', caption: 'Un seul port pour l’alimentation, la vidéo et les données — et un analyseur derrière chaque rôle.' },
      },
    ],
  },
  glossary: {
    nav: 'Glossaire',
    kicker: 'GUIDE / GLOSSAIRE',
    title: 'Glossaire : la langue du système',
    intro:
      'Bootrom, sysmodule, applet, fusible, bac à sable — le vocabulaire de la recherche Switch, expliqué en mots simples.',
    facts: [
      ['Termes', 'Bases du matériel, du système et de la sécurité'],
      ['Public', 'Lecteurs curieux, nouveaux chercheurs'],
    ],
    sections: [
      {
        heading: 'Termes matériels',
        paragraphs: ['La fondation physique sur laquelle tout le reste repose.'],
        bullets: [
          'SoC — système sur puce : CPU, GPU et contrôleurs sur un seul morceau de silicium (Tegra X1).',
          'Erista / Mariko — la révision d’origine T210 de la puce et sa successeure durcie T210B01.',
          'BootROM — premier code immuable à l’intérieur de la puce ; lance la chaîne de confiance.',
          'Fusible — compteur physique à sens unique dans la puce ; sert à bloquer les retours arrière du firmware.',
          'eMMC — le stockage flash interne contenant le système, les jeux et les sauvegardes.',
          'HD Rumble — le système de vibration des Joy-Con, au retour fin et texturé.',
        ],
      },
      {
        heading: 'Termes système',
        paragraphs: ['Comment Horizon OS organise le logiciel.'],
        bullets: [
          'Noyau — le petit cœur privilégié qui gère la mémoire, les processus et l’IPC.',
          'Sysmodule — un service système en arrière-plan propriétaire d’un domaine (fichiers, réseau, entrées…).',
          'Applet — un programme système aux privilèges limités : menu d’accueil, paramètres, vues web.',
          'IPC — communication inter-processus ; la façon dont les jeux demandent des choses aux services.',
          'Titre — tout programme installé : un jeu, un applet ou un composant système.',
          'NPDM — métadonnées déclarant ce qu’un titre a le droit de faire.',
        ],
      },
      {
        heading: 'Termes de sécurité',
        paragraphs: ['Les concepts derrière la porte verrouillée — et la recherche d’une clé logicielle.'],
        bullets: [
          'Chaîne de confiance — chaque étape de démarrage vérifie la suivante avant de l’exécuter.',
          'Signature de code — preuve cryptographique que le logiciel est authentique et non modifié.',
          'Bac à sable — isolation qui maintient un titre dans ses permissions déclarées.',
          'Modchip — matériel ajouté, soudé à l’intérieur de la console pour interférer avec le démarrage.',
          'Jailbreak 100 % logiciel — exécuter du code non signé par les seules faiblesses logicielles, console non ouverte.',
          'Payload — code livré pour s’exécuter à une étape précoce et privilégiée (ère Erista).',
          'Analyseur — code qui interprète une entrée structurée ; un endroit classique pour les bugs.',
          'Comparaison de firmware — comparer les versions pour voir exactement ce qui a changé.',
        ],
      },
    ],
  },
};

export const uiFr = {
  continueGuide: 'POURSUIVRE LE GUIDE',
  backToProjectZero: 'Retour à PROJECT ZERO',
  footerDisclaimer:
    'PROJECT ZERO est un projet de recherche indépendant axé sur un jailbreak 100 % logiciel pour la Nintendo Switch Mariko — sans modchip, sans soudure, sans ouvrir la console.',
  independentResearch: 'Recherche indépendante en sécurité',
  galleryCaptions: [
    'La console Mariko',
    'Puce NVIDIA Tegra X1',
    'À l’intérieur du silicium',
    'La console, couche par couche',
    'Carte de la carte mère',
    'Schéma fonctionnel du matériel',
    'À l’intérieur d’un Joy-Con',
    'Trois façons de jouer',
    'Sur le dock, reliée à un téléviseur',
    'Caloducs et ventilateur',
    'Couches de l’écran',
    'Batterie et circuits d’alimentation',
    'Module Wi-Fi / Bluetooth',
    'Cartouche de jeu et microSD',
    'USB-C et contacts du dock',
    'Diagramme de la chaîne de confiance',
    'Couches du système d’exploitation',
    'Carte des services système',
    'Modèle de bac à sable des titres',
    'Flux de mise à jour du firmware',
    'Chronologie du firmware',
  ],
  researchNotesKicker: 'PROJECT ZERO / NOTES DE RECHERCHE',
  updatedPrefix: 'Recherche indépendante · Mis à jour',
  continueReading: 'POURSUIVRE LA LECTURE',
  readResearchNote: 'Lire la note de recherche',
  home: {
    hwKicker: 'MATÉRIEL / À L’INTÉRIEUR DE MARIKO',
    hwTitle: 'À l’intérieur de la console : puce, carte, couches',
    hwLead:
      'Visualisations originales du matériel que nous étudions — de la puce NVIDIA Tegra et de son intérieur de silicium à la console démontée couche par couche.',
    tegraCaption: 'Le cœur de la console Mariko — la révision T210B01 sur laquelle cette recherche se concentre.',
    siliconTitle: 'À l’intérieur du silicium',
    siliconCaption: 'L’intérieur du processeur : cœurs CPU, groupes GPU, matrices de cache et bus d’interconnexion.',
    threeModesTitle: 'Trois façons de jouer',
    threeModesCaption: 'Portable, sur table et sur dock — chaque mode change la façon dont le système se comporte.',
    explodedTitle: 'La console, couche par couche',
    explodedCaption: 'Écran, carte mère, batterie et coque — chaque couche est sa propre surface de recherche.',
    motherboardTitle: 'Carte de la carte mère',
    motherboardCaption: 'Processeur, mémoire LPDDR4, stockage eMMC et modules sans fil sur une seule carte.',
    timelineTitle: 'Chronologie du firmware',
    timelineCaption: 'De 1.0.0 à 23.6.0 — comparer les versions montre ce qui a réellement changé.',
    switchCaption: 'La plateforme cible de la recherche PROJECT ZERO.',
    guideKickerSuffix: 'LE SYSTÈME EN ENTIER',
    guideTitle: 'Comprendre toute la Switch : matériel, système, sécurité',
    guideLead:
      'Un guide complet du fonctionnement de la console — du silicium et de la chaîne de démarrage, en passant par Horizon OS et ses services, jusqu’à l’histoire du jailbreak et à la raison pour laquelle Mariko attend toujours une voie 100 % logicielle sans modchip.',
    researchKicker: 'BIBLIOTHÈQUE DE RECHERCHE / GUIDES TECHNIQUES',
    researchTitle: 'Explorer la recherche en sécurité sur la Nintendo Switch Mariko',
    researchLead:
      'Lisez des notes de recherche ciblées sur le périmètre de sécurité de Mariko, l’analyse du firmware et les méthodes utilisées par PROJECT ZERO. Chaque page sépare les observations documentées des hypothèses ouvertes.',
    card1Title: 'Recherche en sécurité sur la Nintendo Switch Mariko',
    card1Text: 'Objectifs de recherche, périmètre, méthodologie, normes de preuve et état actuel du projet.',
    card1Link: 'Lire l’aperçu de la recherche',
    card2Title: 'Architecture de sécurité de Mariko',
    card2Text: 'Périmètre matériel, distinctions entre plateformes et limites de l’application des anciennes découvertes Switch à Mariko.',
    card2Link: 'Explorer la sécurité de Mariko',
    card3Title: 'Analyse du firmware et de BrowserDll',
    card3Text: 'Cartographie des composants, recherche WebKit, comparaisons de versions et preuves d’analyse statique.',
    card3Link: 'Lire l’analyse du firmware',
    altTegra: 'Puce processeur NVIDIA Tegra X1 sur une carte de circuit imprimé',
    altSilicon: 'Intérieur en silicium d’une puce processeur montrant les blocs CPU et GPU',
    altJoycon: 'Illustration de manettes Joy-Con rouge et bleue à côté d’une console sur son dock',
    altExploded: 'Vue éclatée d’une console portable séparée en couches : écran, carte mère, batterie et coque',
    altMotherboard: 'Schéma de la carte mère de la console avec le processeur, la mémoire et les puces de stockage',
    altTimeline: 'Chronologie des versions du firmware Horizon OS, de 1.0.0 à 23.6.0',
    altSwitch: 'Console Nintendo Switch avec des manettes Joy-Con rouge et bleue néon',
  },
  supportNote:
    'Vos contributions financent directement la recherche : abonnements IA, tokens et outils qui nous font avancer vers un jailbreak 100 % logiciel pour Mariko.',
};

export const researchFr: Record<
  'research' | 'mariko-security' | 'firmware-analysis',
  {
    metaTitle: string;
    metaDescription: string;
    ogTitle: string;
    ogDescription: string;
    title: string;
    description: string;
    sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  }
> = {
  research: {
    metaTitle: 'Recherche en sécurité sur la Nintendo Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Découvrez la recherche indépendante de PROJECT ZERO sur la sécurité de la Nintendo Switch Mariko, l’analyse du firmware, les composants du navigateur, la rétro-ingénierie et l’investigation fondée sur les preuves.',
    ogTitle: 'Recherche en sécurité sur la Nintendo Switch Mariko',
    ogDescription: 'Une recherche indépendante, guidée par les preuves, sur la sécurité de la Nintendo Switch Mariko.',
    title: 'Recherche en sécurité sur la Nintendo Switch Mariko',
    description:
      'PROJECT ZERO est un effort indépendant, porté par la communauté, pour étudier l’architecture de sécurité de la plateforme Nintendo Switch V2 / Mariko d’origine. Cette page explique le périmètre de la recherche, ses méthodes, ses normes de preuve et ses limites actuelles.',
    sections: [
      {
        heading: 'Ce que cette recherche cherche à établir',
        paragraphs: [
          'Le projet avance vers du code natif non signé et du homebrew sur un système Nintendo Switch V2 / Mariko d’origine, par une voie 100 % logicielle, sans modchip ni modification matérielle.',
          'L’identité matérielle exacte de la cible physique n’a pas été vérifiée de manière indépendante. Les références aux versions de firmware sont traitées selon leur source de preuve plutôt que supposées être une attestation cryptographique.',
        ],
      },
      {
        heading: 'Domaines de recherche',
        paragraphs: [
          'Le travail a couvert les métadonnées publiques du navigateur et des applets, l’analyse des artefacts BrowserDll et openWeb, le comportement USB/MTP, l’outillage d’inspection binaire, les affirmations publiques d’exploits et les tests différentiels synthétiques. Chaque domaine a des limites de preuve différentes.',
        ],
        bullets: [
          'Analyse des composants du navigateur et de WebKit, y compris le comportement TLS, des certificats et des CRL.',
          'Comparaison des versions de firmware et inspection statique des artefacts fournis.',
          'Examen de la surface d’attaque des applets, services et IPC.',
          'Analyseurs côté hôte, outillage de désassemblage et fixtures de test reproductibles.',
          'Examen des affirmations publiques de vulnérabilité par rapport au périmètre exact de matériel et de firmware.',
        ],
      },
      {
        heading: 'Comment les découvertes sont évaluées',
        paragraphs: [
          'Un motif de code ou un résultat suspect d’analyse statique n’est pas automatiquement une vulnérabilité. L’équipe distingue les métadonnées sources, les observations statiques, les tests reproductibles côté hôte, les observations sur console physique, l’accessibilité à l’exécution et une chaîne d’exploitation complète.',
          'Les fixtures de test synthétiques ne valident que l’outillage de recherche. Elles ne sont pas la preuve d’un défaut dans Horizon OS. Les affirmations publiques touchant d’autres révisions de Switch ou versions de firmware ne sont pas supposées s’appliquer à Mariko.',
        ],
      },
      {
        heading: 'État actuel de la recherche',
        paragraphs: [
          'Le dernier résumé consolidé de la recherche, daté du 16 décembre 2026, indique que PROJECT ZERO n’a pas démontré de vulnérabilité reproductible, de primitive d’exploitation, d’élévation de privilèges, d’exploit du noyau ni de chaîne complète du système d’origine au homebrew sur la configuration cible Mariko / HOS 23.0.1.',
          'Un motif conditionnel d’échec d’allocation statique identifié dans le matériel BrowserDll fourni reste une piste : l’accessibilité depuis une page et l’impact à l’exécution n’ont pas été établis. Les chemins de certificats/CRL et certains comportements IPC nécessitent aussi une validation supplémentaire.',
        ],
      },
      {
        heading: 'Une recherche responsable et reproductible',
        paragraphs: [
          'Le projet donne la priorité aux preuves documentées, aux affirmations bornées, aux tests répétables côté hôte et aux énoncés clairs d’incertitude. Les matériaux publics évitent de présenter des hypothèses comme des vulnérabilités confirmées et ne publient ni captures privées de console ni artefacts de firmware propriétaires.',
          'Le dépôt de recherche conserve le résumé détaillé faisant foi, les rapports consolidés, le code de test et les preuves justificatives assainies. Consultez le dépôt du projet pour l’état le plus récent et les conseils de contribution.',
        ],
      },
    ],
  },
  'mariko-security': {
    metaTitle: 'Architecture de sécurité de la Nintendo Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Un aperçu guidé par les preuves de la recherche en sécurité sur la Nintendo Switch Mariko : périmètre matériel, contexte de la chaîne de démarrage, composants du firmware et pourquoi les découvertes Erista ne s’appliquent pas automatiquement.',
    ogTitle: 'Architecture de sécurité de la Nintendo Switch Mariko',
    ogDescription: 'Comprendre le périmètre et les limites de la recherche indépendante en sécurité sur Mariko.',
    title: 'Architecture de sécurité de la Nintendo Switch Mariko',
    description:
      'Un aperçu orienté recherche du périmètre de sécurité de la Nintendo Switch Mariko, des distinctions de matériel et de firmware, et des preuves requises pour étayer une découverte de sécurité logicielle.',
    sections: [
      {
        heading: 'À quoi « Mariko » fait-il référence ?',
        paragraphs: [
          'Mariko est le nom de plateforme couramment associé aux révisions matérielles ultérieures de la Nintendo Switch, y compris le modèle V2. La recherche en sécurité doit distinguer cette cible de la Switch V1 d’origine basée sur Erista, de la Switch Lite, de l’OLED et de la Switch 2. Un résultat sur une famille de matériel n’est pas automatiquement transférable à une autre.',
          'Pour la cible physique de PROJECT ZERO, le modèle est décrit par son propriétaire comme Switch V2 / Mariko. L’identité exacte du silicium n’a pas été attestée de manière indépendante, et le projet conserve donc cette réserve dans ses rapports.',
        ],
      },
      {
        heading: 'Pourquoi le périmètre matériel compte',
        paragraphs: [
          'La chaîne de démarrage, les atténuations, les composants système et les conditions préalables des vulnérabilités peuvent différer selon les révisions matérielles. Les vulnérabilités historiques touchant les systèmes Erista non corrigés ne peuvent pas être traitées comme la preuve d’une voie fonctionnelle sur le matériel Mariko corrigé.',
          'Une affirmation crédible doit identifier la famille exacte d’appareil, la version du firmware, le composant touché, les conditions préalables et une démonstration répétable.',
        ],
      },
      {
        heading: 'Objectif de recherche 100 % logiciel',
        paragraphs: [
          'Le projet étudie si un système d’origine pourrait atteindre du code natif non signé sans modchip ni modification physique. Cela exige plus qu’un plantage du navigateur ou un chemin de code suspect : une chaîne aurait besoin d’un point d’entrée initial démontré et de la progression nécessaire vers le privilège et le contexte d’exécution visés.',
          'Construire cette chaîne est la mission centrale de PROJECT ZERO : une voie 100 % logicielle pour Mariko, sans modchip et sans modification matérielle.',
        ],
      },
      {
        heading: 'Limites des preuves',
        paragraphs: [
          'L’énumération USB, les métadonnées MTP standard en lecture seule, les métadonnées publiques de titres, l’inspection binaire statique et les résultats de tests synthétiques n’établissent chacun que ce qui a été directement observé. Par exemple, une permission de service listée dans les métadonnées ne prouve pas que le service est invoqué ni qu’il expose une primitive exploitable.',
          'Le projet enregistre l’incertitude explicitement et sépare les observations sur console physique de l’analyse des artefacts de firmware fournis et des métadonnées de tiers.',
        ],
      },
    ],
  },
  'firmware-analysis': {
    metaTitle: 'Analyse du firmware et de BrowserDll de la Nintendo Switch | PROJECT ZERO',
    metaDescription:
      'Comment PROJECT ZERO étudie les métadonnées du firmware de la Nintendo Switch, BrowserDll, openWeb, les composants WebKit, la gestion des certificats et les preuves d’analyse statique.',
    ogTitle: 'Analyse du firmware et de BrowserDll de la Nintendo Switch',
    ogDescription: 'Méthodes et limites des preuves dans la recherche indépendante sur le firmware Switch.',
    title: 'Analyse du firmware et de BrowserDll de la Nintendo Switch',
    description:
      'Une introduction technique au flux de travail de recherche sur le firmware de PROJECT ZERO, y compris la cartographie des composants, l’analyse de BrowserDll et d’openWeb, les comparaisons de versions, et la différence entre pistes statiques et vulnérabilités validées.',
    sections: [
      {
        heading: 'Cartographier les composants système pertinents',
        paragraphs: [
          'Le projet distingue l’exécutable de l’applet d’authentification web Wi-Fi openWeb de BrowserDll, un composant SystemData partagé et séparé. Une cartographie correcte des composants compte, car un identifiant de titre, une révision de paquet ou une étiquette de firmware peut renvoyer à différentes couches du système.',
          'Les métadonnées publiques de mise à jour sont utiles pour localiser les composants candidats et comprendre les changements de version. Elles n’équivalent pas à inspecter un exécutable authentifié ni à prouver qu’un composant est présent et inchangé sur une console physique particulière.',
        ],
      },
      {
        heading: 'Analyse statique et comparaison de versions',
        paragraphs: [
          'L’analyse statique peut identifier des chemins de code, des interfaces importées, des chaînes, des motifs de flux de contrôle et des changements entre les révisions d’artefacts fournies. Ces observations aident à prioriser les hypothèses, mais elles n’établissent pas qu’une entrée est contrôlée par un attaquant, qu’un chemin est accessible depuis l’applet, ni qu’un défaut a un impact de sécurité.',
          'PROJECT ZERO a examiné le matériel BrowserDll fourni étiqueté HOS 23.0.0 et 23.5.0, ainsi que des examens bornés d’openWeb et du système pour HOS 23.0.1. Les découvertes doivent conserver leurs étiquettes d’artefact d’origine et ne doivent pas être silencieusement attribuées à une autre version de firmware.',
        ],
      },
      {
        heading: 'WebKit, TLS et gestion des certificats',
        paragraphs: [
          'La recherche liée au navigateur comprend le comportement de WebCore, les chemins d’application TLS et des certificats/CRL, et les interactions entre les composants du navigateur. Les métadonnées de certificat ou une entrée de liste de blocage à elles seules ne démontrent pas un contournement ; l’analyse, la correspondance, la décision de politique et le chemin d’appel à l’exécution comptent tous.',
          'Certains chemins de certificats et de CRL restent partiellement non résolus. Le projet ne revendique ni contournement TLS vérifié ni chaîne d’exécution du navigateur vers le code natif.',
        ],
      },
      {
        heading: 'D’une piste statique à une découverte validée',
        paragraphs: [
          'Un motif d’échec d’allocation statique dans le matériel BrowserDll 23.5.0 fourni est actuellement traité comme conditionnel. Son accessibilité depuis une page et son impact à l’exécution n’ont pas été établis. C’est donc une piste pour une investigation plus poussée, pas une vulnérabilité confirmée.',
          'La validation exigerait un environnement d’exécution compatible et au périmètre approprié, un déclencheur contrôlé, une observation fiable du mode d’échec pertinent, la répétabilité, et une démonstration claire de l’impact de sécurité. Les résultats de fixtures synthétiques ou d’un harnais de compatibilité côté hôte ne doivent pas être présentés comme une exécution sur la console cible.',
        ],
      },
      {
        heading: 'Outillage et reproductibilité',
        paragraphs: [
          'Le dépôt comprend des analyseurs d’artefacts côté hôte, des outils d’inspection ARM64, des tests et des fixtures synthétiques. Ces outils aident à inspecter des métadonnées bornées et à valider le comportement des analyseurs. Leurs limites documentées comprennent un support de format incomplet et l’absence d’un chargeur Horizon complet ou d’un environnement d’exécution de console.',
          'Pour les preuves actuelles, les pistes fermées, l’état des artefacts et les priorités, consultez RESEARCH_SUMMARY.md et le rapport de recherche consolidé dans le dépôt public.',
        ],
      },
    ],
  },
};
