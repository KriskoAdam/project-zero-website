// Conteúdo em português europeu (pt) do PROJECT ZERO: guia, interface e notas de investigação.
import type { GuidePageContent } from './guide';

export const guidePt: Record<
  'hardware' | 'system' | 'security' | 'firmware' | 'jailbreak-history' | 'methods' | 'gallery' | 'glossary',
  { nav: string } & GuidePageContent
> = {
  hardware: {
    nav: 'Hardware',
    kicker: 'GUIA / HARDWARE',
    title: 'O hardware da Nintendo Switch, explicado',
    intro:
      'A Switch é uma consola portátil construída em torno de um sistema em chip móvel. Compreender o hardware — o processador Tegra, a memória, o armazenamento, os comandos e o arrefecimento — é o primeiro passo para compreender tudo o que o software do sistema faz por cima dele.',
    facts: [
      ['SoC', 'NVIDIA Tegra X1 (T210 / T210B01 «Mariko»)'],
      ['CPU', '4× ARM Cortex-A57 a até ~1,02 GHz nos jogos'],
      ['GPU', 'Maxwell, 256 núcleos CUDA'],
      ['RAM', '4 GB LPDDR4'],
      ['Armazenamento', '32 GB eMMC (64 GB na OLED) + microSD'],
      ['Ecrã', 'LCD de 6,2″ a 720p (OLED de 7″ no modelo OLED)'],
      ['Bateria', '4 310 mAh'],
      ['Sem fios', 'Wi-Fi 802.11ac, Bluetooth 4.1, NFC no Joy-Con direito'],
    ],
    sections: [
      {
        heading: 'O coração Tegra X1',
        paragraphs: [
          'Todos os modelos da Switch são alimentados pelo sistema em chip NVIDIA Tegra X1. A consola original de 2017 usa a revisão T210; o hardware revisto «Mariko» (HAC-001(-01), Switch Lite e OLED) usa o T210B01, fabricado num processo mais pequeno de 16 nm. A Mariko aquece menos e consome menos energia, e é por isso que o modelo revisto dura visivelmente mais tempo com uma carga.',
          'Dentro do chip estão quatro núcleos de CPU ARM Cortex-A57, que executam os jogos e o sistema, e uma GPU de arquitetura Maxwell com 256 núcleos CUDA. Em modo portátil, a GPU trabalha a frequências mais baixas para poupar bateria; na base, trabalha a frequências mais altas e envia até 1080p para um televisor. O mesmo silício comporta-se, portanto, como duas consolas diferentes, consoante o sítio onde está.',
        ],
        image: { src: '/images/tegra-chip.svg', alt: 'Chip do processador NVIDIA Tegra X1 numa placa de circuito', tag: 'SOC · T210B01', caption: 'O Tegra X1 — CPU, GPU, controladores de memória e hardware de segurança num só pedaço de silício.' },
      },
      {
        heading: 'Dentro do silício',
        paragraphs: [
          'Um die de processador é a planta de uma cidade em miniatura: conjuntos de núcleos de CPU, blocos de GPU, memória cache, motores de imagem e vídeo e os barramentos de interligação que movem dados entre eles. No Tegra X1 existe também hardware de segurança dedicado — um motor de segurança separado que trata das operações criptográficas e guarda chaves que a CPU principal pode usar, mas nunca ler diretamente.',
          'Esta separação é importante para a investigação: mesmo controlar totalmente o processador principal não revelaria automaticamente as chaves fechadas dentro do motor de segurança. A segurança das consolas modernas constrói-se em camadas, e o próprio silício é a primeira delas.',
        ],
        image: { src: '/images/chip-die.svg', alt: 'Interior do die de silício de um processador, com blocos de CPU e GPU', tag: 'SILICON DIE', caption: 'Núcleos de CPU, conjuntos de GPU, matrizes de cache e barramentos — a planta de um SoC moderno.' },
      },
      {
        heading: 'Memória e armazenamento',
        paragraphs: [
          'A consola tem 4 GB de RAM LPDDR4 partilhada entre a CPU e a GPU. Os jogos, o sistema operativo e os serviços em segundo plano vivem todos nesse espaço, e é por isso que o software do sistema é concebido para ser pequeno e que as applets em segundo plano têm orçamentos de memória rigorosos.',
          'O armazenamento interno é de 32 GB de memória flash eMMC (64 GB na OLED), expansível com um cartão microSD. A eMMC guarda as partições do sistema operativo, os jogos instalados e os dados guardados — tudo encriptado. Uma ranhura para cartões de jogo, na parte superior, lê os cartuchos físicos, que contêm dados do jogo só de leitura e uma pequena área gravável para informações de atualização.',
        ],
        image: { src: '/images/cartridge-microsd.svg', alt: 'Vista macro de uma ranhura para cartão de jogo e de um cartão microSD junto a uma consola portátil', tag: 'GAME CARD · microSD', caption: 'Suportes físicos e armazenamento expansível — cada byte que o sistema lê deles é verificado.' },
      },
      {
        heading: 'A placa principal',
        paragraphs: [
          'Uma única placa principal transporta quase tudo: o SoC Tegra sob uma blindagem metálica, chips de memória LPDDR4 ao lado, o armazenamento eMMC, chips de gestão de energia, o módulo Wi-Fi/Bluetooth e conectores para o ecrã, a bateria, os altifalantes e as calhas dos Joy-Con.',
          'Ler um mapa da placa principal é como ler o mapa da cidade da consola. Cada chip tem uma função, cada barramento um protocolo, e os investigadores usam estes mapas para compreender que componente fala com qual — e onde ficam as fronteiras de confiança entre eles.',
        ],
        image: { src: '/images/motherboard.svg', alt: 'Ilustração esquemática da placa principal da consola, com chips de processador, memória e armazenamento', tag: 'MOTHERBOARD MAP', caption: 'Processador, memória, armazenamento e módulos sem fios numa única placa.' },
      },
      {
        heading: 'Comandos Joy-Con',
        paragraphs: [
          'Cada Joy-Con é um pequeno computador por si só: um microcontrolador, rádio Bluetooth, acelerómetro, giroscópio, motor de vibração HD Rumble e a sua própria bateria. O Joy-Con direito contém ainda um leitor NFC para amiibo e uma câmara de infravermelhos.',
          'Os comandos falam com a consola por Bluetooth quando estão separados e por uma ligação com fios através das calhas quando estão encaixados. Como os comandos são dispositivos separados, com o seu próprio firmware, a consola trata os seus dados de entrada como dados não confiáveis, que têm de ser analisados com cuidado.',
        ],
        image: { src: '/images/joycon-internals.svg', alt: 'Comando desmontado a mostrar a placa de circuito, o manípulo analógico, a bateria e o motor de vibração', tag: 'JOY-CON INSIDE', caption: 'Placa, manípulo, bateria e motor HD Rumble — um comando é um dispositivo por direito próprio.' },
      },
      {
        heading: 'Ecrã, arrefecimento e bateria',
        paragraphs: [
          'O modelo normal usa um LCD de 6,2 polegadas a 720p; o modelo OLED, um painel OLED maior, de 7 polegadas. Um tubo de calor em cobre e uma pequena ventoinha afastam o calor do chip Tegra — num corpo tão fino, é a temperatura que decide a que velocidade o processador pode trabalhar.',
          'A bateria de 4 310 mAh alimenta tudo. A gestão de energia é uma negociação à escala de todo o sistema entre desempenho, calor e autonomia, coordenada em conjunto por chips de energia dedicados e pelo sistema operativo.',
        ],
        image: { src: '/images/cooling-system.svg', alt: 'Interior de uma consola portátil a mostrar tubos de calor em cobre, ventoinha e dissipador sobre o processador', tag: 'COOLING', caption: 'Os tubos de calor e a ventoinha mantêm o Tegra dentro do seu orçamento térmico.' },
      },
      {
        heading: 'Três formas de jogar',
        paragraphs: [
          'Os modos portátil, de mesa e na base não são apenas escolhas ergonómicas — o sistema comporta-se de forma diferente em cada um deles. Colocar a consola na base aumenta as frequências da GPU, muda a saída de vídeo para HDMI através de uma ligação USB-C DisplayPort e altera o comportamento de carregamento. A própria base é, em grande parte, um hub USB-C com um conversor de vídeo; quem faz o trabalho é a consola.',
        ],
        image: { src: '/images/dock-tv.svg', alt: 'Consola de jogos numa base ligada a um televisor grande, com brilho vermelho e azul', tag: 'DOCKED MODE', caption: 'Na base, o mesmo chip trabalha a frequências mais altas e alimenta um televisor até 1080p.' },
      },
    ],
  },
  system: {
    nav: 'Sistema',
    kicker: 'GUIA / HORIZON OS',
    title: 'Horizon OS: o software do sistema',
    intro:
      'O Horizon OS é o sistema operativo da Switch: um kernel pequeno, dezenas de serviços do sistema e applets que desenham tudo o que se vê. Foi concebido para que os jogos nunca toquem diretamente no hardware — cada pedido passa por um serviço que verifica quem está a pedir.',
    facts: [
      ['Kernel', 'Ao estilo de um microkernel, baseado em capacidades'],
      ['Serviços', 'Dezenas de sysmodules (fs, nifm, ssl, hid…)'],
      ['Menu principal', 'Uma applet chamada qlaunch'],
      ['Jogos', 'Processos isolados, sem acesso direto ao hardware'],
      ['Comunicação', 'IPC entre processos'],
      ['Conteúdo web', 'Applets baseadas em WebKit (systemWeb, openWeb)'],
    ],
    sections: [
      {
        heading: 'Camadas do sistema',
        paragraphs: [
          'Pense no Horizon OS como uma pilha. Em baixo está o hardware. Acima dele, o kernel gere a memória, os processos e a comunicação. Acima do kernel correm os serviços do sistema — pequenos programas privilegiados, cada um responsável por uma coisa: ficheiros, rede, entrada, áudio, contas. No topo estão as applets e os jogos, que só podem usar aquilo que os serviços abaixo deles decidirem oferecer-lhes.',
          'Esta organização em camadas é a ideia central de segurança: um erro num jogo deve ficar dentro do jogo. Para afetar o sistema, teria de atravessar a fronteira de um serviço — e cada fronteira é um sítio onde os dados de entrada podem ser verificados.',
        ],
        image: { src: '/images/os-layers.svg', alt: 'Diagrama das camadas do Horizon OS, do hardware e do kernel aos serviços, applets e jogos', tag: 'OS LAYERS', caption: 'Hardware, kernel, serviços, applets, jogos — cada camada só fala com a seguinte.' },
      },
      {
        heading: 'O kernel',
        paragraphs: [
          'O kernel é a parte mais pequena e mais privilegiada do sistema. Escala os processos pelos quatro núcleos de CPU, dá a cada processo a sua própria memória virtual e move mensagens entre processos através de IPC (comunicação entre processos). Sabe deliberadamente o menos possível sobre ficheiros, redes ou gráficos — isso vive nos serviços.',
          'Um kernel pequeno é uma estratégia de segurança: menos código a correr com privilégio total significa menos sítios onde um único erro compromete tudo.',
        ],
      },
      {
        heading: 'Serviços do sistema (sysmodules)',
        paragraphs: [
          'Dezenas de sysmodules correm em segundo plano, cada um dono de um domínio. O serviço de sistema de ficheiros (fs) faz a mediação de todo o acesso ao armazenamento. O serviço de rede (nifm) gere o Wi-Fi. O serviço ssl trata das ligações TLS e dos certificados. O serviço hid transforma os dados dos comandos em dados que os jogos podem ler. Os serviços de contas, áudio, Bluetooth, NFC, USB e imagem fazem o mesmo nas suas áreas.',
          'Os jogos nunca abrem ficheiros ou sockets diretamente; pedem a um serviço, e o serviço decide se o pedido é permitido para esse título. Os investigadores mapeiam estes serviços porque são as portas entre o conteúdo não confiável e o sistema confiável.',
        ],
        bullets: [
          'fs — ficheiros, dados guardados, armazenamento de conteúdo',
          'nifm / bsdsockets — rede e Wi-Fi',
          'ssl — TLS, certificados, ligações seguras',
          'hid — comandos, toque, sensores',
          'account — utilizadores e conta Nintendo',
          'nfc / bluetooth / usb — amiibo, comandos, periféricos',
        ],
        image: { src: '/images/service-map.svg', alt: 'Mapa dos serviços do sistema Horizon OS em torno do kernel', tag: 'SERVICE MAP', caption: 'Cada sysmodule é dono de um domínio e verifica cada pedido que entra nele.' },
      },
      {
        heading: 'Applets: o sistema visível',
        paragraphs: [
          'Tudo o que se vê fora de um jogo é uma applet: o menu principal (qlaunch), as definições do sistema, a interface da eShop, o álbum, o ecrã de emparelhamento de comandos, o teclado no ecrã. As applets são programas separados, com privilégios limitados, lançados pelo sistema quando necessário.',
          'O conteúdo web corre em applets especiais baseadas em WebKit. Quando a consola mostra uma página de início de sessão de um portal cativo ou uma vista web dentro de um jogo, é a applet openWeb ou systemWeb a apresentar HTML com o motor de navegador NetFront (BrowserDll). Como o conteúdo web é, por natureza, controlado por um atacante, estas applets estão entre as partes mais estudadas do sistema.',
        ],
      },
      {
        heading: 'Como corre um jogo',
        paragraphs: [
          'Quando lança um jogo, o carregador verifica as suas assinaturas, desencripta o seu conteúdo e inicia-o como um processo isolado, com um conjunto fixo de permissões declaradas nos seus metadados. O jogo recebe memória, tempo de CPU e acesso a serviços específicos — nada mais. Não pode ler os dados guardados de outro jogo, as partições do sistema nem as chaves que o desencriptaram.',
          'Suspender um jogo congela o seu processo enquanto as applets correm por cima; as regras de orçamento de memória decidem o que pode correr ao mesmo tempo. É por isso que algumas funcionalidades ficam indisponíveis enquanto um jogo exigente está suspenso.',
        ],
        image: { src: '/images/sandbox.svg', alt: 'Diagrama da sandbox de um jogo, com acesso permitido a serviços e acesso ao hardware bloqueado', tag: 'SANDBOX', caption: 'Um jogo vive numa sandbox: serviços aprovados entram, tudo o resto fica de fora.' },
      },
    ],
  },
  security: {
    nav: 'Segurança e arranque',
    kicker: 'GUIA / SEGURANÇA',
    title: 'Boot chain e o modelo de segurança',
    intro:
      'Desde o momento em que prime o botão de energia, a consola executa uma passagem de testemunho de verificações: cada etapa verifica a seguinte antes de lhe entregar o controlo. Esta cadeia de confiança — juntamente com encriptação, assinaturas e sandboxing — é aquilo que um jailbreak apenas por software teria de compreender e, de alguma forma, atravessar, sem abrir a consola.',
    facts: [
      ['Primeiro código', 'BootROM dentro do SoC Tegra'],
      ['Âncora de confiança', 'Chaves gravadas no silício'],
      ['Assinatura de código', 'Cada título e módulo é assinado'],
      ['Encriptação', 'Conteúdo e armazenamento encriptados por consola'],
      ['Anti-downgrade', 'Os fusíveis queimam com atualizações importantes'],
      ['Isolamento', 'Sandbox e permissões por título'],
    ],
    sections: [
      {
        heading: 'A cadeia de confiança',
        paragraphs: [
          'O primeiríssimo código a correr é a BootROM, gravada no chip Tegra na fábrica. Não pode ser alterada. A BootROM carrega a primeira etapa do bootloader a partir do armazenamento, verifica a sua assinatura com as chaves gravadas no silício e só então a executa. Essa etapa verifica a seguinte, que configura o monitor seguro e o kernel, que por sua vez verificam cada módulo do sistema e cada jogo.',
          'Se algum elo falhar a verificação, a cadeia para. É por isso que modificar simplesmente os ficheiros do sistema não funciona: a consola recusa-se a executar código que a Nintendo não assinou.',
        ],
        image: { src: '/images/boot-chain.svg', alt: 'Diagrama da boot chain da Switch, da BootROM, passando pelo bootloader e pelo kernel, até às applets', tag: 'BOOT CHAIN', caption: 'BootROM → bootloader → monitor seguro → kernel → serviços → applets. Cada seta é uma verificação de assinatura.' },
      },
      {
        heading: 'Chaves no silício',
        paragraphs: [
          'Cada consola tem chaves únicas gravadas no seu chip durante o fabrico. A encriptação do armazenamento, a desencriptação de conteúdo e a identidade derivam todas delas. O motor de segurança dentro do Tegra executa as operações criptográficas de modo que a CPU principal trabalha com dados encriptados e resultados, mas não com as próprias chaves em bruto.',
          'Este desenho significa que copiar ficheiros encriptados de uma consola para outra é inútil, e que conhecer as chaves de uma consola nada ensina sobre as de outra.',
        ],
      },
      {
        heading: 'Conteúdo assinado e encriptado',
        paragraphs: [
          'Os jogos e os componentes do sistema são distribuídos como pacotes assinados e encriptados. Antes de qualquer coisa correr, o sistema verifica a assinatura (isto é mesmo da Nintendo, sem alterações?) e desencripta o conteúdo com chaves que controla. Os metadados declaram o que o título pode fazer — com que serviços pode falar, quanta memória recebe — e o kernel impõe essa declaração.',
        ],
        bullets: [
          'Assinatura: prova a origem e a integridade',
          'Encriptação: o conteúdo é ilegível sem as chaves da consola',
          'Metadados (NPDM): permissões declaradas, impostas pelo kernel',
          'Bilhetes: direitos por título que desbloqueiam conteúdo específico',
        ],
      },
      {
        heading: 'Fusíveis anti-downgrade',
        paragraphs: [
          'As atualizações importantes de firmware queimam fusíveis físicos dentro do chip — um contador de sentido único. O bootloader compara o número de fusíveis com a versão do firmware e recusa-se a arrancar software de sistema mais antigo. Isto impede o regresso a uma versão com uma fraqueza conhecida e já corrigida.',
          'Os fusíveis são um bom exemplo de uma política imposta pelo hardware: nenhuma definição de software os consegue «desqueimar».',
        ],
      },
      {
        heading: 'Onde o modelo é posto à prova',
        paragraphs: [
          'Nenhuma camada é estudada isoladamente. Os investigadores olham para as juntas: parsers que tratam dados não confiáveis (páginas web, imagens, amiibo, Bluetooth, USB, protocolos de rede), serviços que aceitam pedidos de código menos privilegiado e mecanismos de atualização que substituem o próprio sistema.',
          'O PROJECT ZERO estuda estas superfícies com informação pública e métodos centrados nas provas. O objetivo é compreender — um resultado demonstrado e reproduzível vale mais do que cem especulações.',
        ],
      },
    ],
  },
  firmware: {
    nav: 'Firmware',
    kicker: 'GUIA / FIRMWARE',
    title: 'Versões de firmware e atualizações',
    intro:
      'Desde 2017, o software de sistema da Switch cresceu da versão 1.0.0 até à série 23.x. Cada atualização substitui componentes assinados do sistema, corrige erros — incluindo erros de segurança — e por vezes queima fusíveis anti-downgrade. Comparar versões é uma das ferramentas de investigação mais poderosas que existem.',
    facts: [
      ['Primeira versão', '1.0.0 (março de 2017)'],
      ['Série atual', '23.x'],
      ['Origem das atualizações', 'Pacotes assinados dos servidores da Nintendo ou de cartões de jogo'],
      ['Verificação', 'Assinaturas verificadas antes da instalação'],
      ['Regresso a versões anteriores', 'Bloqueado pelos fusíveis anti-downgrade'],
      ['Valor para a investigação', 'As diferenças revelam o que mudou — e o que foi corrigido'],
    ],
    sections: [
      {
        heading: 'Como funciona uma atualização',
        paragraphs: [
          'A consola transfere um pacote de atualização, verifica as suas assinaturas e instala os novos componentes do sistema. Como cada componente é assinado, uma atualização adulterada é rejeitada antes de poder correr. Depois da instalação, a consola reinicia na nova versão; se a atualização tiver aumentado o número de fusíveis, as versões mais antigas deixarão de arrancar.',
          'Os cartões de jogo também podem trazer atualizações do sistema, pelo que uma consola que nunca vai online pode mesmo assim ser atualizada por um jogo novo que exija um firmware mais recente.',
        ],
        image: { src: '/images/update-flow.svg', alt: 'Diagrama do fluxo de atualização de firmware, da transferência e verificação à instalação e ao reinício', tag: 'UPDATE FLOW', caption: 'Transferir → verificar → instalar → reiniciar. As assinaturas guardam cada passo.' },
      },
      {
        heading: 'O que muda entre versões',
        paragraphs: [
          'A maioria das atualizações é descrita pela Nintendo apenas como «melhorias gerais da estabilidade do sistema». Por baixo dessa frase pode esconder-se qualquer coisa: novas funcionalidades, trabalho de desempenho, um motor de navegador atualizado, certificados renovados — e correções de segurança que nunca são anunciadas em detalhe.',
          'Os investigadores comparam, por isso, as versões componente a componente: que módulos do sistema mudaram, que funções foram reescritas, que verificações foram acrescentadas. Um componente alterado é um sinal a apontar para onde a Nintendo encontrou algo que valia a pena corrigir.',
        ],
        image: { src: '/images/firmware-timeline.svg', alt: 'Linha temporal das versões de firmware do Horizon OS, da 1.0.0 à 23.6.0', tag: 'HORIZON OS', caption: 'Da 1.0.0 à série 23.x — uma década de evolução do sistema.' },
      },
      {
        heading: 'Porque é que a versão importa para a investigação',
        paragraphs: [
          'Um resultado numa versão de firmware nada diz automaticamente sobre outra. Uma fraqueza pode ter sido corrigida, deslocada ou tornada inalcançável por alterações noutro sítio. É por isso que o PROJECT ZERO regista o modelo exato da consola e o firmware de cada observação, e nunca transfere resultados entre versões sem provas correspondentes.',
          'É também por isso que o firmware mais recente é o alvo honesto: um caminho apenas por software que só funcione numa versão antiga e impossível de obter quase não ajuda ninguém que hoje tenha uma consola Mariko.',
        ],
      },
      {
        heading: 'Certificados e serviços online',
        paragraphs: [
          'As atualizações mantêm também a infraestrutura de confiança: repositórios de certificados TLS, listas de bloqueio e as credenciais que a consola usa para falar com os servidores da Nintendo. O serviço ssl e os seus ficheiros de dados mudam silenciosamente entre versões, e mantê-los atualizados faz parte de manter todo o sistema digno de confiança.',
        ],
        image: { src: '/images/wireless-module.svg', alt: 'Módulo Wi-Fi e Bluetooth com antenas numa placa principal, com brilho azul de sinal', tag: 'WIRELESS', caption: 'Os serviços online, as atualizações e os comandos chegam todos por rádios em que o sistema não deve confiar cegamente.' },
      },
    ],
  },
  'jailbreak-history': {
    nav: 'História do jailbreak',
    kicker: 'GUIA / HISTÓRIA',
    title: 'Porque é que a Mariko continua à espera de um jailbreak apenas por software',
    intro:
      'Na Switch original, uma famosa falha da bootrom tornou possível um jailbreak apenas por software. A Nintendo corrigiu essa falha no hardware — e, para a Mariko e todos os modelos mais recentes, o único caminho de jailbreak conhecido durante anos tem sido um modchip: abrir a consola e soldar hardware adicional. O PROJECT ZERO existe para procurar a alternativa em falta: um caminho puramente por software, sem chip, sem soldaduras, sem abrir a consola.',
    facts: [
      ['2018', 'Fusée Gelée: falha da bootrom nas unidades Erista originais'],
      ['2018–2019', 'Unidades corrigidas e depois a revisão Mariko (T210B01)'],
      ['Desde então', 'Os modchips são o único caminho conhecido na Mariko'],
      ['Modchip significa', 'Abrir a consola, soldar, hardware acrescentado'],
      ['Apenas por software significa', 'Sem chip, sem soldaduras, a consola fica fechada'],
      ['A missão', 'Encontrar o caminho apenas por software para a Mariko'],
    ],
    sections: [
      {
        heading: 'A era Erista: Fusée Gelée',
        paragraphs: [
          'Em 2018, os investigadores divulgaram o Fusée Gelée, uma falha no modo de recuperação USB da bootrom do Tegra X1. Nas consolas «Erista» originais, permitia executar código não assinado muito cedo no arranque, antes de a cadeia de confiança o poder travar — e, como a falha vivia numa bootrom imutável, a Nintendo não a podia corrigir com uma atualização de software nas unidades já vendidas.',
          'Essa única falha de hardware definiu o homebrew da Switch durante anos: um cabo, um payload e a consola estava aberta. Também ensinou à Nintendo exatamente onde tinha estado o elo mais fraco.',
        ],
      },
      {
        heading: 'A resposta da Nintendo: unidades corrigidas e Mariko',
        paragraphs: [
          'A Nintendo começou por enviar unidades com a falha da bootrom corrigida e depois substituiu o próprio chip: a revisão T210B01 «Mariko» fechou o buraco do modo de recuperação no silício e apertou o processo de arranque. Todas as Switch Lite, OLED e modelos normais revistos desde então assentam nesta base reforçada.',
          'Com a porta da bootrom fechada, a cadeia de confiança funciona como foi concebida: só corre código assinado, os fusíveis bloqueiam downgrades e a sandbox aguenta. O caminho fácil por software simplesmente deixou de existir.',
        ],
        image: { src: '/images/exploded-view.svg', alt: 'Vista explodida de uma consola portátil separada em camadas', tag: 'MARIKO HARDWARE', caption: 'A Mariko fechou o buraco da bootrom no silício — a correção é física, não um patch.' },
      },
      {
        heading: 'Os anos do modchip',
        paragraphs: [
          'Para a Mariko e consolas mais recentes, a única via de jailbreak conhecida tem sido um modchip: uma pequena placa adicional soldada dentro da consola, que interfere com o processo de arranque ao nível do hardware, normalmente provocando um glitch no processador num momento preciso. Funciona, mas significa abrir a consola, soldaduras finas, custos adicionais, risco de danos e perda da garantia.',
          'Para a maioria dos proprietários, isso é uma paragem definitiva. Uma consola que não pode abrir — ou que não quer arriscar — fica fechada, por mais homebrew legítimo, preservação ou investigação que queira fazer no seu próprio dispositivo.',
        ],
      },
      {
        heading: 'O que significaria «apenas por software»',
        paragraphs: [
          'Um jailbreak apenas por software não precisa de chip nem de soldaduras. Começaria a partir de algo que a consola já aceita — uma página web, um serviço de rede, um ficheiro multimédia, uma applet do sistema — e encadearia fraquezas documentadas até o código não assinado poder correr. A consola fica fechada; o caminho são dados, não hardware.',
          'É exatamente para isso que o PROJECT ZERO está a construir. Estudamos o sistema camada a camada, publicamos as nossas provas e continuamos a pressionar as juntas — os parsers, os serviços e as applets onde os dados não confiáveis encontram o código confiável.',
        ],
        bullets: [
          'Sem modchip, sem soldaduras, sem abrir a consola',
          'Começa a partir de conteúdo que o sistema de origem já processa',
          'Tem de sobreviver à cadeia de confiança, à sandbox e às atualizações',
          'O objetivo que impulsiona cada experiência que fazemos',
        ],
      },
    ],
  },
  methods: {
    nav: 'Métodos',
    kicker: 'GUIA / MÉTODOS DE INVESTIGAÇÃO',
    title: 'Como funciona a investigação',
    intro:
      'A investigação de segurança é, em grande parte, paciência tornada sistemática: mapear o sistema, formular uma hipótese, testá-la com cuidado e registar exatamente o que aconteceu. Estes são os métodos que o PROJECT ZERO usa para estudar a Mariko — todos a partir de informação pública e dos nossos próprios dispositivos.',
    facts: [
      ['Abordagem', 'Provas primeiro, métodos reproduzíveis'],
      ['Fontes', 'Documentação pública, consolas próprias, análise própria'],
      ['Ferramentas', 'Análise estática, comparação de versões, testes cuidadosos'],
      ['Registo', 'Modelo e firmware anotados em cada observação'],
      ['Partilha', 'Resultados documentados no GitHub e no Discord'],
    ],
    sections: [
      {
        heading: 'Mapear antes de tocar',
        paragraphs: [
          'Antes de testar qualquer coisa, mapeamos. Que módulos do sistema existem, que serviços expõem, que applets analisam que tipos de conteúdo, o que mudou no firmware mais recente. Um bom mapa transforma um sistema enorme numa lista de perguntas concretas — e mostra onde os dados não confiáveis passam para o código confiável.',
        ],
        image: { src: '/images/hardware-blocks.svg', alt: 'Diagrama de blocos dos componentes de hardware da consola e das suas ligações', tag: 'HARDWARE BLOCKS', caption: 'Cada componente e ligação, mapeados antes de qualquer experiência.' },
      },
      {
        heading: 'Análise estática e comparação de versões',
        paragraphs: [
          'Análise estática significa ler código compilado sem o executar: seguir funções, verificar como os comprimentos dos dados de entrada são validados, rastrear até onde podem chegar os dados de uma página web ou de um ficheiro. Comparar duas versões de firmware lado a lado destaca exatamente o que a Nintendo alterou — muitas vezes o sinal mais informativo disponível.',
          'As ferramentas de IA ajudam-nos a ler mais depressa e a documentar melhor, mas cada afirmação é verificada por uma pessoa contra o código real. A velocidade é útil; a confiança não verificada não é.',
        ],
      },
      {
        heading: 'Testes dinâmicos cuidadosos',
        paragraphs: [
          'As hipóteses que sobrevivem à leitura estática são testadas nas nossas próprias consolas, com dados de entrada controlados: conteúdo web concebido para o efeito na applet do navegador, respostas de rede invulgares, ficheiros multimédia de casos limite. Registamos o modelo da consola, o firmware, os passos exatos e o comportamento observado — incluindo as muitas vezes em que a resposta é simplesmente «não aconteceu nada».',
          'Uma falha (crash) é um dado, não um troféu. Diz-nos que um parser chegou a um estado que os seus autores não previram, e o trabalho é compreender precisamente porquê.',
        ],
        image: { src: '/images/display-panel.svg', alt: 'Detalhe macro do ecrã LCD de uma consola portátil e das suas camadas de píxeis', tag: 'DISPLAY', caption: 'O que o ecrã mostra é o último passo de uma longa cadeia — nós rastreamos a cadeia inteira.' },
      },
      {
        heading: 'Normas de prova',
        paragraphs: [
          'Cada observação é rotulada pela sua força: confirmada, observada, inferida, hipótese, não testada, refutada. Os resultados nunca são transferidos entre versões de firmware ou modelos de consola sem provas correspondentes. Os resultados negativos também são registados, para ninguém repetir becos sem saída.',
        ],
        bullets: [
          'Modelo e firmware exatos em cada resultado',
          'Passos que qualquer pessoa da equipa pode repetir',
          'Registos e capturas de ecrã anexados às afirmações',
          'Hipóteses claramente separadas dos resultados',
        ],
      },
      {
        heading: 'Investigação comunitária',
        paragraphs: [
          'O PROJECT ZERO é liderado pela comunidade: pessoas com consolas, versões de firmware e competências diferentes testam as mesmas perguntas a partir de ângulos diferentes. A coordenação acontece no Discord e a documentação no GitHub. Se quer ajudar a mapear, testar ou documentar, é exatamente por aí que deve começar.',
        ],
      },
    ],
  },
  gallery: {
    nav: 'Galeria',
    kicker: 'GUIA / GALERIA',
    title: 'Dentro da Mariko: galeria visual',
    intro:
      'Renders, diagramas e esquemas originais do hardware e do sistema que estudamos — do die de silício à boot chain. Todas as imagens deste site foram criadas para o PROJECT ZERO.',
    facts: [
      ['Grafismo', 'Renders e diagramas originais'],
      ['Temas', 'Chip, placa, comandos, camadas do sistema'],
      ['Diagramas', 'Boot chain, serviços, sandbox, atualizações'],
    ],
    sections: [
      {
        heading: 'A consola',
        paragraphs: ['A plataforma-alvo nos seus três modos e as camadas de que é feita.'],
        image: { src: '/images/switch-hero.svg', alt: 'Consola Nintendo Switch com comandos Joy-Con em vermelho e azul néon', tag: 'MARIKO · HAC-001(-01)', caption: 'A consola Mariko — a plataforma em que esta investigação se concentra.' },
      },
      {
        heading: 'Energia e portas',
        paragraphs: ['Bateria, gestão de energia e a ligação USB-C que carrega, encaixa na base e fala com os acessórios.'],
        image: { src: '/images/battery-power.svg', alt: 'Bateria de lítio e circuitos de energia dentro de uma consola portátil', tag: 'BATTERY', caption: '4 310 mAh e os circuitos que negoceiam energia, calor e desempenho.' },
      },
      {
        heading: 'Pontos de ligação',
        paragraphs: ['O USB-C transporta carregamento, vídeo e dados. Cada conector é também uma interface que o sistema tem de analisar de forma defensiva.'],
        image: { src: '/images/usb-c-port.svg', alt: 'Vista macro de uma porta USB-C e dos contactos da base numa consola', tag: 'USB-C', caption: 'Uma porta para energia, vídeo e dados — e um parser atrás de cada função.' },
      },
    ],
  },
  glossary: {
    nav: 'Glossário',
    kicker: 'GUIA / GLOSSÁRIO',
    title: 'Glossário: a linguagem do sistema',
    intro:
      'Bootrom, sysmodule, applet, fusível, sandbox — o vocabulário da investigação da Switch, explicado em palavras simples.',
    facts: [
      ['Termos', 'Bases de hardware, sistema e segurança'],
      ['Público', 'Leitores curiosos, novos investigadores'],
    ],
    sections: [
      {
        heading: 'Termos de hardware',
        paragraphs: ['A base física sobre a qual tudo o resto assenta.'],
        bullets: [
          'SoC — sistema em chip: CPU, GPU e controladores num só pedaço de silício (Tegra X1).',
          'Erista / Mariko — a revisão original do chip T210 e a sua sucessora reforçada T210B01.',
          'BootROM — primeiro código imutável dentro do chip; inicia a cadeia de confiança.',
          'Fusível — um contador físico de sentido único no chip; usado para bloquear downgrades de firmware.',
          'eMMC — o armazenamento flash interno que guarda o sistema, os jogos e os dados guardados.',
          'HD Rumble — o sistema de vibração do Joy-Con, com resposta fina e texturada.',
        ],
      },
      {
        heading: 'Termos de sistema',
        paragraphs: ['Como o Horizon OS organiza o software.'],
        bullets: [
          'Kernel — o pequeno núcleo privilegiado que gere a memória, os processos e o IPC.',
          'Sysmodule — um serviço do sistema em segundo plano, dono de um domínio (ficheiros, rede, entrada…).',
          'Applet — um programa do sistema com privilégios limitados: menu principal, definições, vistas web.',
          'IPC — comunicação entre processos; é assim que os jogos pedem coisas aos serviços.',
          'Título — qualquer programa instalado: um jogo, uma applet ou um componente do sistema.',
          'NPDM — metadados que declaram o que um título pode fazer.',
        ],
      },
      {
        heading: 'Termos de segurança',
        paragraphs: ['Os conceitos por trás da porta fechada — e da procura de uma chave por software.'],
        bullets: [
          'Cadeia de confiança — cada etapa de arranque verifica a seguinte antes de a executar.',
          'Assinatura de código — prova criptográfica de que o software é genuíno e não foi alterado.',
          'Sandbox — isolamento que mantém um título dentro das permissões que declarou.',
          'Modchip — hardware acrescentado, soldado dentro da consola para interferir com o arranque.',
          'Jailbreak apenas por software — executar código não assinado só através de fraquezas de software, sem abrir a consola.',
          'Payload — código entregue para correr numa etapa inicial e privilegiada (era Erista).',
          'Parser — código que interpreta dados de entrada estruturados; um sítio clássico para erros.',
          'Comparação de firmware — comparar versões para ver exatamente o que mudou.',
        ],
      },
    ],
  },
};

export const uiPt = {
  continueGuide: 'CONTINUAR O GUIA',
  backToProjectZero: 'Voltar ao PROJECT ZERO',
  footerDisclaimer:
    'O PROJECT ZERO é um projeto de investigação independente focado num jailbreak apenas por software para a Nintendo Switch Mariko — sem modchip, sem soldaduras, sem abrir a consola.',
  independentResearch: 'Investigação de segurança independente',
  galleryCaptions: [
    'A consola Mariko',
    'Chip NVIDIA Tegra X1',
    'Dentro do silício',
    'A consola, camada a camada',
    'Mapa da placa principal',
    'Diagrama de blocos do hardware',
    'Dentro de um Joy-Con',
    'Três formas de jogar',
    'Na base, ligada a um televisor',
    'Tubos de calor e ventoinha',
    'Camadas do ecrã',
    'Bateria e circuitos de energia',
    'Módulo Wi-Fi / Bluetooth',
    'Cartão de jogo e microSD',
    'USB-C e contactos da base',
    'Diagrama da cadeia de confiança',
    'Camadas do sistema operativo',
    'Mapa dos serviços do sistema',
    'Modelo de sandbox do título',
    'Fluxo de atualização de firmware',
    'Linha temporal do firmware',
  ],
  researchNotesKicker: 'PROJECT ZERO / NOTAS DE INVESTIGAÇÃO',
  updatedPrefix: 'Investigação independente · Atualizado',
  continueReading: 'CONTINUAR A LER',
  readResearchNote: 'Ler a nota de investigação',
  home: {
    hwKicker: 'HARDWARE / DENTRO DA MARIKO',
    hwTitle: 'Dentro da consola: chip, placa, camadas',
    hwLead:
      'Visualizações originais do hardware que estudamos — do chip NVIDIA Tegra e do seu interior de silício à consola desmontada camada a camada.',
    tegraCaption: 'O coração da consola Mariko — a revisão T210B01 em que esta investigação se concentra.',
    siliconTitle: 'Dentro do silício',
    siliconCaption: 'O interior do processador: núcleos de CPU, conjuntos de GPU, matrizes de cache e barramentos de interligação.',
    threeModesTitle: 'Três formas de jogar',
    threeModesCaption: 'Portátil, de mesa e na base — cada modo muda a forma como o sistema se comporta.',
    explodedTitle: 'A consola, camada a camada',
    explodedCaption: 'Ecrã, placa principal, bateria e carcaça — cada camada é a sua própria superfície de investigação.',
    motherboardTitle: 'Mapa da placa principal',
    motherboardCaption: 'Processador, memória LPDDR4, armazenamento eMMC e módulos sem fios numa única placa.',
    timelineTitle: 'Linha temporal do firmware',
    timelineCaption: 'Da 1.0.0 à 23.6.0 — comparar versões mostra o que realmente mudou.',
    switchCaption: 'A plataforma-alvo da investigação do PROJECT ZERO.',
    guideKickerSuffix: 'O SISTEMA INTEIRO',
    guideTitle: 'Compreenda a Switch inteira: hardware, sistema, segurança',
    guideLead:
      'Um guia completo de como a consola funciona — do silício e da boot chain, passando pelo Horizon OS e pelos seus serviços, até à história do jailbreak e à razão pela qual a Mariko continua à espera de um caminho apenas por software, sem modchip.',
    researchKicker: 'BIBLIOTECA DE INVESTIGAÇÃO / GUIAS TÉCNICOS',
    researchTitle: 'Explore a investigação de segurança da Nintendo Switch Mariko',
    researchLead:
      'Leia notas de investigação focadas no âmbito de segurança da Mariko, na análise de firmware e nos métodos usados pelo PROJECT ZERO. Cada página separa as observações documentadas das hipóteses em aberto.',
    card1Title: 'Investigação de segurança da Nintendo Switch Mariko',
    card1Text: 'Objetivos, âmbito e metodologia da investigação, normas de prova e o estado atual do projeto.',
    card1Link: 'Ler a visão geral da investigação',
    card2Title: 'Arquitetura de segurança da Mariko',
    card2Text: 'Âmbito de hardware, distinções entre plataformas e os limites de aplicar resultados antigos da Switch à Mariko.',
    card2Link: 'Explorar a segurança da Mariko',
    card3Title: 'Análise de firmware e BrowserDll',
    card3Text: 'Mapeamento de componentes, investigação WebKit, comparações de versões e provas de análise estática.',
    card3Link: 'Ler a análise de firmware',
    altTegra: 'Chip do processador NVIDIA Tegra X1 numa placa de circuito',
    altSilicon: 'Interior do die de silício de um chip processador, com blocos de CPU e GPU',
    altJoycon: 'Ilustração de comandos Joy-Con vermelho e azul junto a uma consola na base',
    altExploded: 'Vista explodida de uma consola portátil separada em camadas de ecrã, placa principal, bateria e carcaça',
    altMotherboard: 'Ilustração esquemática da placa principal da consola, com chips de processador, memória e armazenamento',
    altTimeline: 'Linha temporal das versões de firmware do Horizon OS, da 1.0.0 à 23.6.0',
    altSwitch: 'Consola Nintendo Switch com comandos Joy-Con em vermelho e azul néon',
  },
  supportNote:
    'Os seus contributos financiam diretamente esta investigação — subscrições de IA, tokens e ferramentas no caminho para um jailbreak apenas por software para a Mariko.',
};

export const researchPt: Record<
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
    metaTitle: 'Investigação de segurança da Nintendo Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Explore a investigação independente do PROJECT ZERO sobre a segurança da Nintendo Switch Mariko, análise de firmware, componentes do navegador, engenharia inversa e investigação baseada em provas.',
    ogTitle: 'Investigação de segurança da Nintendo Switch Mariko',
    ogDescription: 'Investigação independente, orientada por provas, sobre a segurança da Nintendo Switch Mariko.',
    title: 'Investigação de segurança da Nintendo Switch Mariko',
    description:
      'O PROJECT ZERO é um esforço independente, impulsionado pela comunidade, para investigar a arquitetura de segurança da plataforma Nintendo Switch V2 / Mariko de origem. Esta página explica o âmbito da investigação, os métodos, as normas de prova e as limitações atuais.',
    sections: [
      {
        heading: 'O que esta investigação procura estabelecer',
        paragraphs: [
          'O projeto trabalha para código nativo não assinado e homebrew num sistema Nintendo Switch V2 / Mariko de origem, através de uma via apenas por software, sem modchip nem modificação de hardware.',
          'A identidade exata de hardware do alvo físico não foi verificada de forma independente. As referências a versões de firmware são tratadas de acordo com a sua fonte de prova, e não presumidas como atestação criptográfica.',
        ],
      },
      {
        heading: 'Áreas de investigação',
        paragraphs: [
          'O trabalho abrangeu metadados públicos do navegador e de applets, análise de artefactos BrowserDll e openWeb, comportamento USB/MTP, ferramentas de inspeção binária, alegações públicas de exploits e testes diferenciais sintéticos. Cada área tem limites probatórios diferentes.',
        ],
        bullets: [
          'Análise de componentes do navegador e WebKit, incluindo comportamento TLS, de certificados e CRL.',
          'Comparação de versões de firmware e inspeção estática de artefactos fornecidos.',
          'Revisão da superfície de ataque de applets, serviços e IPC.',
          'Parsers no lado do anfitrião, ferramentas de desmontagem e fixtures de teste reproduzíveis.',
          'Revisão de alegações públicas de vulnerabilidades face ao âmbito exato de hardware e firmware.',
        ],
      },
      {
        heading: 'Como os resultados são avaliados',
        paragraphs: [
          'Um padrão de código ou um resultado suspeito de análise estática não é automaticamente uma vulnerabilidade. A equipa distingue metadados de origem, observações estáticas, testes reproduzíveis no lado do anfitrião, observações na consola física, alcançabilidade em tempo de execução e uma cadeia de exploit completa.',
          'As fixtures de teste sintéticas validam apenas as ferramentas de investigação. Não são prova de um defeito no Horizon OS. Não se presume que alegações públicas que afetam outras revisões da Switch ou versões de firmware se apliquem à Mariko.',
        ],
      },
      {
        heading: 'Estado atual da investigação',
        paragraphs: [
          'O resumo de investigação consolidado mais recente, datado de 16 de dezembro de 2026, indica que o PROJECT ZERO não demonstrou uma vulnerabilidade reproduzível, uma primitiva de exploit, escalada de privilégios, um exploit de kernel ou uma cadeia completa do sistema de origem até ao homebrew na configuração-alvo Mariko / HOS 23.0.1.',
          'Um padrão condicional de falha de alocação, identificado em material BrowserDll fornecido, continua a ser uma pista: a alcançabilidade a partir da página e o impacto em tempo de execução não foram estabelecidos. Os caminhos de certificados/CRL e algum comportamento de IPC também requerem validação adicional.',
        ],
      },
      {
        heading: 'Investigação responsável e reproduzível',
        paragraphs: [
          'O projeto dá prioridade a provas documentadas, afirmações delimitadas, testes repetíveis no lado do anfitrião e declarações claras de incerteza. Os materiais públicos evitam apresentar hipóteses como vulnerabilidades confirmadas e não publicam capturas privadas de consolas nem artefactos proprietários de firmware.',
          'O repositório de investigação mantém o resumo detalhado que serve de fonte de verdade, relatórios consolidados, código de teste e provas de apoio saneadas. Consulte o repositório do projeto para o estado mais recente e orientações de contribuição.',
        ],
      },
    ],
  },
  'mariko-security': {
    metaTitle: 'Arquitetura de segurança da Nintendo Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Uma visão geral, orientada por provas, da investigação de segurança da Nintendo Switch Mariko: âmbito de hardware, contexto da boot chain, componentes de firmware e porque é que os resultados da Erista não se aplicam automaticamente.',
    ogTitle: 'Arquitetura de segurança da Nintendo Switch Mariko',
    ogDescription: 'Compreender o âmbito e os limites da investigação independente de segurança da Mariko.',
    title: 'Arquitetura de segurança da Nintendo Switch Mariko',
    description:
      'Uma visão geral, orientada para a investigação, do âmbito de segurança da Nintendo Switch Mariko, das distinções de hardware e firmware e das provas necessárias para fundamentar um resultado de segurança por software.',
    sections: [
      {
        heading: 'A que se refere Mariko?',
        paragraphs: [
          'Mariko é o nome de plataforma habitualmente associado às revisões de hardware mais recentes da Nintendo Switch, incluindo o modelo V2. A investigação de segurança tem de distinguir este alvo da Switch V1 original, baseada em Erista, da Switch Lite, da OLED e da Switch 2. Um resultado numa família de hardware não é automaticamente transferível para outra.',
          'Quanto ao alvo físico do PROJECT ZERO, o modelo é descrito pelo proprietário como Switch V2 / Mariko. A identidade exata do silício não foi atestada de forma independente, pelo que o projeto mantém essa qualificação nos seus relatórios.',
        ],
      },
      {
        heading: 'Porque é que o âmbito de hardware importa',
        paragraphs: [
          'A boot chain, as mitigações, os componentes do sistema e os pré-requisitos das vulnerabilidades podem diferir entre revisões de hardware. As vulnerabilidades históricas que afetam sistemas Erista não corrigidos não podem ser tratadas como prova de uma via funcional em hardware Mariko corrigido.',
          'Uma alegação credível tem de identificar a família exata do dispositivo, a compilação do firmware, o componente afetado, os pré-requisitos e uma demonstração repetível.',
        ],
      },
      {
        heading: 'Objetivo de investigação apenas por software',
        paragraphs: [
          'O projeto investiga se um sistema de origem poderia chegar a código nativo não assinado sem modchip nem modificação física. Isto exige mais do que uma falha do navegador ou um caminho de código suspeito: uma cadeia precisaria de um ponto de entrada inicial demonstrado e da progressão necessária até ao privilégio e contexto de execução pretendidos.',
          'Construir essa cadeia é a missão central do PROJECT ZERO: um caminho apenas por software para a Mariko, sem modchip e sem modificação de hardware.',
        ],
      },
      {
        heading: 'Limites das provas',
        paragraphs: [
          'A enumeração USB, os metadados MTP normais só de leitura, os metadados públicos de títulos, a inspeção binária estática e os resultados de testes sintéticos estabelecem, cada um, apenas aquilo que foi diretamente observado. Por exemplo, uma permissão de serviço listada nos metadados não prova que o serviço seja invocado nem que exponha uma primitiva explorável.',
          'O projeto regista a incerteza explicitamente e separa as observações na consola física da análise de artefactos de firmware fornecidos e de metadados de terceiros.',
        ],
      },
    ],
  },
  'firmware-analysis': {
    metaTitle: 'Análise de firmware e BrowserDll da Nintendo Switch | PROJECT ZERO',
    metaDescription:
      'Como o PROJECT ZERO estuda metadados de firmware da Nintendo Switch, BrowserDll, openWeb, componentes WebKit, tratamento de certificados e provas de análise estática.',
    ogTitle: 'Análise de firmware e BrowserDll da Nintendo Switch',
    ogDescription: 'Métodos e limites das provas na investigação independente de firmware da Switch.',
    title: 'Análise de firmware e BrowserDll da Nintendo Switch',
    description:
      'Uma introdução técnica ao fluxo de trabalho de investigação de firmware do PROJECT ZERO, incluindo mapeamento de componentes, análise de BrowserDll e openWeb, comparações de versões e a diferença entre pistas estáticas e vulnerabilidades validadas.',
    sections: [
      {
        heading: 'Mapear os componentes relevantes do sistema',
        paragraphs: [
          'O projeto distingue o executável da applet Wi-Fi Web Auth, openWeb, da BrowserDll, um componente SystemData partilhado e separado. Um mapeamento correto dos componentes importa porque um ID de título, uma revisão de pacote ou um rótulo de firmware podem referir-se a camadas diferentes do sistema.',
          'Os metadados públicos de atualização são úteis para localizar componentes candidatos e compreender alterações de versão. Não equivalem a inspecionar um executável autenticado nem a provar que um componente está presente e inalterado numa determinada consola física.',
        ],
      },
      {
        heading: 'Análise estática e comparação de versões',
        paragraphs: [
          'A análise estática pode identificar caminhos de código, interfaces importadas, strings, padrões de fluxo de controlo e alterações entre revisões de artefactos fornecidos. Estas observações ajudam a dar prioridade a hipóteses, mas não estabelecem que um dado de entrada seja controlado por um atacante, que um caminho seja alcançável a partir da applet ou que um defeito tenha impacto de segurança.',
          'O PROJECT ZERO reviu material BrowserDll fornecido, rotulado HOS 23.0.0 e 23.5.0, juntamente com revisões delimitadas de openWeb e do sistema para o HOS 23.0.1. Os resultados têm de manter os rótulos originais dos artefactos e não devem ser silenciosamente atribuídos a outra versão de firmware.',
        ],
      },
      {
        heading: 'WebKit, TLS e tratamento de certificados',
        paragraphs: [
          'A investigação relacionada com o navegador inclui o comportamento do WebCore, os caminhos de imposição de TLS e de certificados/CRL e as interações entre componentes do navegador. Metadados de certificados ou uma entrada numa lista de bloqueio, por si só, não demonstram um bypass; a análise, a correspondência, a decisão de política e o caminho de chamada em tempo de execução importam todos.',
          'Alguns caminhos de certificados e CRL continuam parcialmente por resolver. O projeto não alega um bypass de TLS verificado nem uma cadeia de execução do navegador até código nativo.',
        ],
      },
      {
        heading: 'De uma pista estática a um resultado validado',
        paragraphs: [
          'Um padrão estático de falha de alocação em material BrowserDll 23.5.0 fornecido é atualmente tratado como condicional. A sua alcançabilidade a partir da página e o impacto em tempo de execução não foram estabelecidos. É, portanto, uma pista para investigação adicional, não uma vulnerabilidade confirmada.',
          'A validação exigiria um ambiente de execução compatível e com o âmbito adequado, um desencadeador controlado, uma observação fiável do modo de falha relevante, repetibilidade e uma demonstração clara do impacto de segurança. Os resultados de fixtures sintéticas ou de um harness de compatibilidade no lado do anfitrião não devem ser apresentados como execução na consola-alvo.',
        ],
      },
      {
        heading: 'Ferramentas e reprodutibilidade',
        paragraphs: [
          'O repositório inclui parsers de artefactos no lado do anfitrião, ferramentas de inspeção ARM64, testes e fixtures sintéticas. Estas ferramentas ajudam a inspecionar metadados delimitados e a validar o comportamento dos parsers. As suas limitações documentadas incluem suporte incompleto de formatos e a ausência de um carregador Horizon completo ou de um ambiente de execução da consola.',
          'Para as provas atuais, pistas encerradas, estado dos artefactos e prioridades, consulte o RESEARCH_SUMMARY.md e o relatório de investigação consolidado no repositório público.',
        ],
      },
    ],
  },
};
