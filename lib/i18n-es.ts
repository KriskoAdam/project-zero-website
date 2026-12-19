import type { GuidePageContent } from "./guide";

export const guideEs: Record<"hardware" | "system" | "security" | "firmware" | "jailbreak-history" | "methods" | "gallery" | "glossary", { nav: string } & GuidePageContent> = {
  hardware: {
    nav: "Hardware",
    kicker: "GUÍA / HARDWARE",
    title: "El hardware de Nintendo Switch, explicado",
    intro: "La Switch es una consola portátil construida alrededor de un sistema en un chip móvil. Entender el hardware —el procesador Tegra, la memoria, el almacenamiento, los mandos y la refrigeración— es el primer paso para entender todo lo que el software del sistema hace sobre él.",
    facts: [
      ["SoC", "NVIDIA Tegra X1 (T210 / T210B01 «Mariko»)"],
      ["CPU", "4× ARM Cortex-A57 a hasta ~1,02 GHz en juegos"],
      ["GPU", "Maxwell, 256 núcleos CUDA"],
      ["RAM", "4 GB LPDDR4"],
      ["Almacenamiento", "32 GB eMMC (64 GB en OLED) + microSD"],
      ["Pantalla", "LCD de 6,2″ y 720p (OLED de 7″ en el modelo OLED)"],
      ["Batería", "4310 mAh"],
      ["Inalámbrico", "Wi-Fi 802.11ac, Bluetooth 4.1, NFC en el Joy-Con derecho"],
    ],
    sections: [
      {
        heading: "El corazón Tegra X1",
        paragraphs: [
          "Todos los modelos de Switch funcionan con el sistema en un chip NVIDIA Tegra X1. La consola original de 2017 usa la revisión T210; el hardware revisado «Mariko» (HAC-001(-01), Switch Lite y OLED) usa el T210B01, fabricado con un proceso más pequeño de 16 nm. Mariko se calienta menos y consume menos energía, por lo que el modelo revisado dura notablemente más con una carga.",
          "Dentro del chip hay cuatro núcleos ARM Cortex-A57 que ejecutan los juegos y el sistema, además de una GPU de arquitectura Maxwell con 256 núcleos CUDA. En modo portátil, la GPU funciona a menor frecuencia para ahorrar batería; en la base, sube de frecuencia y envía hasta 1080p a un televisor. El mismo silicio se comporta, por tanto, como dos consolas distintas según dónde esté.",
        ],
        image: { src: "/images/tegra-chip.svg", alt: "Chip procesador NVIDIA Tegra X1 sobre una placa de circuito", tag: "SOC · T210B01", caption: "El Tegra X1: CPU, GPU, controladores de memoria y hardware de seguridad en una sola pieza de silicio." },
      },
      {
        heading: "Dentro del silicio",
        paragraphs: [
          "El dado de un procesador es el plano de una ciudad en miniatura: clústeres de núcleos CPU, bloques GPU, memoria caché, motores de pantalla y vídeo, y los buses de interconexión que mueven datos entre ellos. En el Tegra X1 también hay hardware de seguridad dedicado: un motor de seguridad separado que realiza operaciones criptográficas y guarda claves que la CPU principal puede usar, pero nunca leer directamente.",
          "Esa separación importa para la investigación: ni siquiera controlar por completo el procesador principal revelaría automáticamente las claves encerradas en el motor de seguridad. La seguridad de las consolas modernas se construye por capas, y el propio silicio es la primera.",
        ],
        image: { src: "/images/chip-die.svg", alt: "Interior de silicio de un procesador con bloques de CPU y GPU", tag: "SILICON DIE", caption: "Núcleos CPU, clústeres GPU, matrices de caché y buses: el plano de un SoC moderno." },
      },
      {
        heading: "Memoria y almacenamiento",
        paragraphs: [
          "La consola tiene 4 GB de RAM LPDDR4 compartida entre CPU y GPU. Los juegos, el sistema operativo y los servicios en segundo plano viven en ese espacio, por lo que el software del sistema está diseñado para ser pequeño y los applets en segundo plano tienen presupuestos de memoria estrictos.",
          "El almacenamiento interno es flash eMMC de 32 GB (64 GB en OLED), ampliable con una tarjeta microSD. La eMMC guarda las particiones del sistema operativo, los juegos instalados y las partidas guardadas, todo cifrado. Una ranura para tarjetas de juego en la parte superior lee cartuchos físicos, que contienen datos de juego de solo lectura y una pequeña zona escribible para información de actualización.",
        ],
        image: { src: "/images/cartridge-microsd.svg", alt: "Vista macro de una ranura para tarjeta de juego y una tarjeta microSD junto a una consola portátil", tag: "GAME CARD · microSD", caption: "Medios físicos y almacenamiento ampliable: cada byte que el sistema lee de ellos se verifica." },
      },
      {
        heading: "La placa base",
        paragraphs: [
          "Una placa principal lleva casi todo: el SoC Tegra bajo un blindaje metálico, los chips de memoria LPDDR4 junto a él, el almacenamiento eMMC, los chips de gestión de energía, el módulo Wi-Fi/Bluetooth y los conectores de pantalla, batería, altavoces y raíles de los Joy-Con.",
          "Leer un mapa de la placa base es como leer el mapa de la ciudad de la consola. Cada chip tiene una función, cada bus un protocolo, y los investigadores usan estos mapas para entender qué componente habla con cuál y dónde están los límites de confianza entre ellos.",
        ],
        image: { src: "/images/motherboard.svg", alt: "Ilustración esquemática de la placa base de la consola con chips de procesador, memoria y almacenamiento", tag: "MOTHERBOARD MAP", caption: "Procesador, memoria, almacenamiento y módulos inalámbricos en una sola placa." },
      },
      {
        heading: "Mandos Joy-Con",
        paragraphs: [
          "Cada Joy-Con es un pequeño ordenador en sí mismo: un microcontrolador, radio Bluetooth, acelerómetro, giroscopio, motor de vibración HD Rumble y su propia batería. El Joy-Con derecho contiene además un lector NFC para amiibo y una cámara infrarroja.",
          "Los mandos hablan con la consola por Bluetooth cuando están separados y por conexión cableada a través de los raíles cuando están acoplados. Como los mandos son dispositivos separados con su propio firmware, la consola trata sus entradas como datos no confiables que deben analizarse con cuidado.",
        ],
        image: { src: "/images/joycon-internals.svg", alt: "Mando desmontado que muestra la placa, el stick analógico, la batería y el motor de vibración", tag: "JOY-CON INSIDE", caption: "Placa, stick, batería y motor HD Rumble: un mando es un dispositivo con entidad propia." },
      },
      {
        heading: "Pantalla, refrigeración y batería",
        paragraphs: [
          "El modelo estándar usa una LCD de 6,2 pulgadas y 720p; el modelo OLED, un panel OLED más grande de 7 pulgadas. Un tubo de calor de cobre y un pequeño ventilador alejan el calor del chip Tegra: en un cuerpo tan fino, la térmica decide a qué velocidad puede funcionar el procesador.",
          "La batería de 4310 mAh alimenta todo. La gestión de energía es una negociación de todo el sistema entre rendimiento, calor y autonomía, coordinada por chips de energía dedicados junto con el sistema operativo.",
        ],
        image: { src: "/images/cooling-system.svg", alt: "Interior de una consola portátil con tubos de calor de cobre, ventilador y disipador sobre el procesador", tag: "COOLING", caption: "Los tubos de calor y un ventilador mantienen el Tegra dentro de su presupuesto térmico." },
      },
      {
        heading: "Tres formas de jugar",
        paragraphs: [
          "Los modos portátil, sobremesa y TV no son solo opciones ergonómicas: el sistema se comporta de forma distinta en cada uno. Al acoplarla en la base, suben las frecuencias de la GPU, la salida de vídeo pasa a HDMI mediante una conexión USB-C DisplayPort y cambia el comportamiento de carga. La base en sí es sobre todo un concentrador USB-C con convertidor de vídeo; el trabajo lo hace la consola.",
        ],
        image: { src: "/images/dock-tv.svg", alt: "Consola en una base conectada a un televisor grande con brillo rojo y azul", tag: "DOCKED MODE", caption: "En la base, el mismo chip funciona más rápido y mueve un televisor a hasta 1080p." },
      },
    ],
  },
  system: {
    nav: "Sistema",
    kicker: "GUÍA / HORIZON OS",
    title: "Horizon OS: el software del sistema",
    intro: "Horizon OS es el sistema operativo de la Switch: un kernel pequeño, decenas de servicios del sistema y applets que dibujan todo lo que ves. Está diseñado para que los juegos nunca toquen el hardware directamente: cada petición pasa por un servicio que comprueba quién la hace.",
    facts: [
      ["Kernel", "Estilo microkernel, basado en capacidades"],
      ["Servicios", "Decenas de sysmodules (fs, nifm, ssl, hid…)"],
      ["Menú principal", "Un applet llamado qlaunch"],
      ["Juegos", "Procesos aislados, sin acceso directo al hardware"],
      ["Comunicación", "IPC entre procesos"],
      ["Contenido web", "Applets basados en WebKit (systemWeb, openWeb)"],
    ],
    sections: [
      {
        heading: "Capas del sistema",
        paragraphs: [
          "Piensa en Horizon OS como una pila. Abajo está el hardware. Encima, el kernel gestiona la memoria, los procesos y la comunicación. Sobre el kernel se ejecutan los servicios del sistema: pequeños programas privilegiados, cada uno responsable de una cosa: archivos, red, entrada, audio, cuentas. Arriba están los applets y los juegos, que solo pueden usar lo que los servicios inferiores decidan ofrecerles.",
          "Esta estructura por capas es la idea central de seguridad: un fallo en un juego debería quedarse dentro del juego. Para afectar al sistema tendría que cruzar el límite de un servicio, y cada límite es un lugar donde se puede comprobar la entrada.",
        ],
        image: { src: "/images/os-layers.svg", alt: "Diagrama de las capas de Horizon OS, del hardware y el kernel a los servicios, applets y juegos", tag: "OS LAYERS", caption: "Hardware, kernel, servicios, applets, juegos: cada capa solo habla con la siguiente." },
      },
      {
        heading: "El kernel",
        paragraphs: [
          "El kernel es la parte más pequeña y privilegiada del sistema. Planifica los procesos entre los cuatro núcleos CPU, da a cada proceso su propia memoria virtual y mueve mensajes entre procesos mediante IPC (comunicación entre procesos). Deliberadamente sabe lo menos posible sobre archivos, redes o gráficos: eso vive en los servicios.",
          "Un kernel pequeño es una estrategia de seguridad: menos código ejecutándose con privilegio total significa menos lugares donde un solo fallo compromete todo.",
        ],
      },
      {
        heading: "Servicios del sistema (sysmodules)",
        paragraphs: [
          "Decenas de sysmodules se ejecutan en segundo plano, cada uno dueño de un dominio. El servicio de sistema de archivos (fs) media en todo el acceso al almacenamiento. El servicio de red (nifm) gestiona el Wi-Fi. El servicio ssl maneja las conexiones TLS y los certificados. El servicio hid convierte la entrada de los mandos en datos que los juegos pueden leer. Los servicios de cuenta, audio, Bluetooth, NFC, USB y pantalla hacen lo mismo en sus áreas.",
          "Los juegos nunca abren archivos ni sockets directamente; piden a un servicio, y el servicio decide si la petición está permitida para ese título. Los investigadores mapean estos servicios porque son las puertas entre el contenido no confiable y el sistema confiable.",
        ],
        bullets: [
          "fs — archivos, partidas guardadas, almacenamiento de contenido",
          "nifm / bsdsockets — red y Wi-Fi",
          "ssl — TLS, certificados, conexiones seguras",
          "hid — mandos, pantalla táctil, sensores",
          "account — usuarios y Nintendo Account",
          "nfc / bluetooth / usb — amiibo, mandos, periféricos",
        ],
        image: { src: "/images/service-map.svg", alt: "Mapa de los servicios del sistema Horizon OS alrededor del kernel", tag: "SERVICE MAP", caption: "Cada sysmodule es dueño de un dominio y comprueba cada petición que entra en él." },
      },
      {
        heading: "Applets: el sistema visible",
        paragraphs: [
          "Todo lo que ves fuera de un juego es un applet: el menú principal (qlaunch), los ajustes del sistema, la interfaz de la eShop, el álbum, la pantalla de emparejamiento de mandos, el teclado en pantalla. Los applets son programas separados con privilegios limitados, lanzados por el sistema bajo demanda.",
          "El contenido web se ejecuta en applets especiales basados en WebKit. Cuando la consola muestra una página de inicio de sesión de portal cautivo o una vista web dentro de un juego, es el applet openWeb o systemWeb renderizando HTML con el motor de navegador NetFront (BrowserDll). Como el contenido web está controlado por un atacante por naturaleza, estos applets están entre las partes más estudiadas del sistema.",
        ],
      },
      {
        heading: "Cómo se ejecuta un juego",
        paragraphs: [
          "Cuando lanzas un juego, el cargador verifica sus firmas, descifra su contenido y lo inicia como un proceso aislado con un conjunto fijo de permisos declarados en sus metadatos. El juego obtiene memoria, tiempo de CPU y acceso a servicios concretos, nada más. No puede leer las partidas de otro juego, las particiones del sistema ni las claves que lo descifraron.",
          "Suspender un juego congela su proceso mientras los applets se ejecutan encima; las reglas de presupuesto de memoria deciden qué puede ejecutarse a la vez. Por eso algunas funciones no están disponibles mientras un juego exigente está suspendido.",
        ],
        image: { src: "/images/sandbox.svg", alt: "Diagrama de un sandbox de juego con acceso permitido a servicios y acceso bloqueado al hardware", tag: "SANDBOX", caption: "Un juego vive en un sandbox: servicios aprobados dentro, todo lo demás fuera." },
      },
    ],
  },
  security: {
    nav: "Seguridad y arranque",
    kicker: "GUÍA / SEGURIDAD",
    title: "Cadena de arranque y modelo de seguridad",
    intro: "Desde el momento en que pulsas el botón de encendido, la consola ejecuta un relevo de verificación: cada etapa comprueba la siguiente antes de entregarle el control. Esta cadena de confianza —junto con el cifrado, las firmas y el sandboxing— es lo que un jailbreak solo por software tendría que entender y de algún modo superar, sin abrir la consola.",
    facts: [
      ["Primer código", "BootROM dentro del SoC Tegra"],
      ["Ancla de confianza", "Claves grabadas en el silicio"],
      ["Firma de código", "Cada título y módulo está firmado"],
      ["Cifrado", "Contenido y almacenamiento cifrados por consola"],
      ["Anti-downgrade", "Los fusibles se queman con actualizaciones importantes"],
      ["Aislamiento", "Sandbox y permisos por título"],
    ],
    sections: [
      {
        heading: "La cadena de confianza",
        paragraphs: [
          "El primer código que se ejecuta es la BootROM, grabada en el chip Tegra en fábrica. No se puede cambiar. La BootROM carga la primera etapa del bootloader desde el almacenamiento, verifica su firma frente a claves grabadas en el silicio y solo entonces la ejecuta. Esa etapa verifica la siguiente, que prepara el monitor seguro y el kernel, que a su vez verifican cada módulo del sistema y cada juego.",
          "Si cualquier eslabón falla la verificación, la cadena se detiene. Por eso simplemente modificar archivos del sistema no funciona: la consola se niega a ejecutar código que Nintendo no firmó.",
        ],
        image: { src: "/images/boot-chain.svg", alt: "Diagrama de la cadena de arranque de la Switch, de la BootROM al bootloader, el kernel y los applets", tag: "BOOT CHAIN", caption: "BootROM → bootloader → monitor seguro → kernel → servicios → applets. Cada flecha es una comprobación de firma." },
      },
      {
        heading: "Claves en el silicio",
        paragraphs: [
          "Cada consola tiene claves únicas grabadas en su chip durante la fabricación. El cifrado del almacenamiento, el descifrado de contenido y la identidad derivan de ellas. El motor de seguridad dentro del Tegra realiza las operaciones criptográficas para que la CPU principal maneje datos cifrados y resultados, pero no las claves en bruto.",
          "Este diseño significa que copiar archivos cifrados de una consola a otra es inútil, y que conocer las claves de una consola no enseña nada sobre las de otra.",
        ],
      },
      {
        heading: "Contenido firmado y cifrado",
        paragraphs: [
          "Los juegos y los componentes del sistema se distribuyen como paquetes firmados y cifrados. Antes de que nada se ejecute, el sistema comprueba la firma (¿es realmente de Nintendo, sin modificar?) y lo descifra con claves que controla. Los metadatos declaran lo que el título puede hacer —con qué servicios puede hablar, cuánta memoria obtiene— y el kernel hace cumplir esa declaración.",
        ],
        bullets: [
          "Firma: demuestra origen e integridad",
          "Cifrado: el contenido es ilegible sin las claves de la consola",
          "Metadatos (NPDM): permisos declarados, aplicados por el kernel",
          "Tickets: derechos por título que desbloquean contenido concreto",
        ],
      },
      {
        heading: "Fusibles anti-downgrade",
        paragraphs: [
          "Las actualizaciones importantes de firmware queman fusibles físicos dentro del chip: un contador de un solo sentido. El bootloader compara el número de fusibles con la versión de firmware y se niega a arrancar software del sistema más antiguo. Esto impide volver a una versión con una debilidad conocida y ya corregida.",
          "Los fusibles son un buen ejemplo de política impuesta por el hardware: ningún ajuste de software puede desquemarlos.",
        ],
      },
      {
        heading: "Dónde se pone a prueba el modelo",
        paragraphs: [
          "Ninguna capa se estudia aislada. Los investigadores miran las costuras: parsers que manejan datos no confiables (páginas web, imágenes, amiibo, Bluetooth, USB, protocolos de red), servicios que aceptan peticiones de código menos privilegiado y mecanismos de actualización que reemplazan el propio sistema.",
          "PROJECT ZERO estudia estas superficies con información pública y métodos basados en la evidencia. El objetivo es comprender: un hallazgo demostrado y reproducible vale más que cien especulaciones.",
        ],
      },
    ],
  },
  firmware: {
    nav: "Firmware",
    kicker: "GUÍA / FIRMWARE",
    title: "Versiones de firmware y actualizaciones",
    intro: "Desde 2017, el software del sistema de la Switch ha crecido de la versión 1.0.0 a la serie 23.x. Cada actualización reemplaza componentes firmados del sistema, corrige errores —incluidos errores de seguridad— y a veces quema fusibles anti-downgrade. Comparar versiones es una de las herramientas de investigación más potentes que existen.",
    facts: [
      ["Primera versión", "1.0.0 (marzo de 2017)"],
      ["Serie actual", "23.x"],
      ["Origen de actualizaciones", "Paquetes firmados de servidores de Nintendo o tarjetas de juego"],
      ["Verificación", "Firmas comprobadas antes de la instalación"],
      ["Retroceso", "Bloqueado por fusibles anti-downgrade"],
      ["Valor para la investigación", "Las diferencias revelan qué cambió y qué se corrigió"],
    ],
    sections: [
      {
        heading: "Cómo funciona una actualización",
        paragraphs: [
          "La consola descarga un paquete de actualización, verifica sus firmas e instala los nuevos componentes del sistema. Como cada componente está firmado, una actualización manipulada se rechaza antes de que pueda ejecutarse. Tras la instalación, la consola reinicia en la nueva versión; si la actualización elevó el número de fusibles, las versiones antiguas ya no arrancarán.",
          "Las tarjetas de juego también pueden llevar actualizaciones del sistema, así que una consola que nunca se conecta puede actualizarse con un juego nuevo que requiera un firmware más reciente.",
        ],
        image: { src: "/images/update-flow.svg", alt: "Diagrama del flujo de actualización de firmware, de la descarga y verificación a la instalación y el reinicio", tag: "UPDATE FLOW", caption: "Descargar → verificar → instalar → reiniciar. Las firmas protegen cada paso." },
      },
      {
        heading: "Qué cambia entre versiones",
        paragraphs: [
          "La mayoría de actualizaciones las describe Nintendo solo como «mejoras generales de estabilidad del sistema». Bajo esa frase puede esconderse cualquier cosa: funciones nuevas, trabajo de rendimiento, motor de navegador actualizado, certificados renovados y correcciones de seguridad que nunca se anuncian en detalle.",
          "Por eso los investigadores comparan versiones componente a componente: qué módulos del sistema cambiaron, qué funciones se reescribieron, qué comprobaciones se añadieron. Un componente cambiado es una señal que apunta a donde Nintendo encontró algo que merecía corrección.",
        ],
        image: { src: "/images/firmware-timeline.svg", alt: "Cronología de versiones de firmware de Horizon OS, de 1.0.0 a 23.6.0", tag: "HORIZON OS", caption: "De 1.0.0 a la serie 23.x: una década de evolución del sistema." },
      },
      {
        heading: "Por qué la versión importa para la investigación",
        paragraphs: [
          "Un hallazgo en una versión de firmware no dice nada automático sobre otra. Una debilidad puede estar corregida, movida o haberse vuelto inalcanzable por cambios en otro sitio. Por eso PROJECT ZERO registra el modelo exacto de consola y el firmware en cada observación, y nunca transfiere resultados entre versiones sin evidencia coincidente.",
          "También por eso el firmware más reciente es el objetivo honesto: una ruta solo por software que solo funciona en una versión antigua e inalcanzable ayuda a casi nadie que hoy tenga una consola Mariko.",
        ],
      },
      {
        heading: "Certificados y servicios en línea",
        paragraphs: [
          "Las actualizaciones también mantienen la infraestructura de confianza: almacenes de certificados TLS, listas de bloqueo y las credenciales que la consola usa para hablar con los servidores de Nintendo. El servicio ssl y sus archivos de datos cambian en silencio entre versiones, y mantenerlos al día es parte de mantener confiable todo el sistema.",
        ],
        image: { src: "/images/wireless-module.svg", alt: "Módulo Wi-Fi y Bluetooth con antenas en una placa base, con brillo azul de señal", tag: "WIRELESS", caption: "Los servicios en línea, las actualizaciones y los mandos llegan por radios en las que el sistema no debe confiar a ciegas." },
      },
    ],
  },
  "jailbreak-history": {
    nav: "Historia del jailbreak",
    kicker: "GUÍA / HISTORIA",
    title: "Por qué Mariko aún espera un jailbreak solo por software",
    intro: "En la Switch original, un famoso fallo de la bootrom hizo posible un jailbreak solo por software. Nintendo corrigió ese fallo en el hardware, y para Mariko y cada modelo más nuevo, la única ruta de jailbreak conocida durante años ha sido un modchip: abrir la consola y soldar hardware extra. PROJECT ZERO existe para buscar la alternativa que falta: una ruta puramente por software, sin chip, sin soldar, sin abrir la consola.",
    facts: [
      ["2018", "Fusée Gelée: fallo de bootrom en unidades Erista originales"],
      ["2018–2019", "Unidades parcheadas y después la revisión Mariko (T210B01)"],
      ["Desde entonces", "Los modchips son la única ruta conocida en Mariko"],
      ["Modchip significa", "Abrir la consola, soldar, hardware añadido"],
      ["Solo software significa", "Sin chip, sin soldar, la consola permanece cerrada"],
      ["La misión", "Encontrar la ruta solo por software para Mariko"],
    ],
    sections: [
      {
        heading: "La era Erista: Fusée Gelée",
        paragraphs: [
          "En 2018 los investigadores divulgaron Fusée Gelée, un fallo en el modo de recuperación USB de la bootrom del Tegra X1. En las consolas originales «Erista» permitía ejecutar código sin firmar muy pronto en el arranque, antes de que la cadena de confianza pudiera detenerlo, y como el fallo vivía en una bootrom inmutable, Nintendo no podía corregirlo con una actualización de software en las unidades ya vendidas.",
          "Ese único fallo de hardware definió el homebrew de Switch durante años: un cable, un payload y la consola quedaba abierta. También enseñó a Nintendo exactamente dónde había estado el eslabón más débil.",
        ],
      },
      {
        heading: "La respuesta de Nintendo: unidades parcheadas y Mariko",
        paragraphs: [
          "Nintendo primero envió unidades con el fallo de bootrom parcheado y después reemplazó el propio chip: la revisión T210B01 «Mariko» cerró el agujero del modo de recuperación en el silicio y endureció el proceso de arranque. Cada Switch Lite, OLED y modelo estándar revisado desde entonces se construye sobre esta base reforzada.",
          "Con la puerta de la bootrom cerrada, la cadena de confianza funciona como fue diseñada: solo se ejecuta código firmado, los fusibles bloquean los downgrades y el sandbox aguanta. La ruta fácil por software simplemente ya no existe.",
        ],
        image: { src: "/images/exploded-view.svg", alt: "Vista explotada de una consola portátil separada en capas", tag: "MARIKO HARDWARE", caption: "Mariko cerró el agujero de la bootrom en el silicio: la corrección es física, no un parche." },
      },
      {
        heading: "Los años del modchip",
        paragraphs: [
          "Para Mariko y las consolas más nuevas, la única ruta de jailbreak conocida ha sido un modchip: una pequeña placa extra soldada dentro de la consola que interfiere con el proceso de arranque a nivel de hardware, normalmente haciendo glitching al procesador en un momento preciso. Funciona, pero significa abrir la consola, soldadura fina, coste añadido, riesgo de daño y garantía anulada.",
          "Para la mayoría de propietarios eso es un alto en seco. Una consola que no puedes abrir —o que no quieres arriesgar— permanece bloqueada, por mucho homebrew legítimo, preservación o investigación que quieras hacer en tu propio dispositivo.",
        ],
      },
      {
        heading: "Qué significaría «solo software»",
        paragraphs: [
          "Un jailbreak solo por software no necesita chip ni soldadura. Empezaría desde algo que la consola ya acepta —una página web, un servicio de red, un archivo multimedia, un applet del sistema— y encadenaría debilidades documentadas hasta que pudiera ejecutarse código sin firmar. La consola permanece cerrada; la ruta son datos, no hardware.",
          "Eso es exactamente hacia lo que PROJECT ZERO está construyendo. Estudiamos el sistema capa por capa, publicamos nuestra evidencia y seguimos presionando las costuras: los parsers, servicios y applets donde los datos no confiables se encuentran con código confiable.",
        ],
        bullets: [
          "Sin modchip, sin soldar, sin abrir la consola",
          "Empieza desde contenido que el sistema de serie ya procesa",
          "Debe superar la cadena de confianza, el sandbox y las actualizaciones",
          "El objetivo que impulsa cada experimento que hacemos",
        ],
      },
    ],
  },
  methods: {
    nav: "Métodos",
    kicker: "GUÍA / MÉTODOS DE INVESTIGACIÓN",
    title: "Cómo funciona la investigación",
    intro: "La investigación de seguridad es sobre todo paciencia hecha sistemática: mapear el sistema, formular una hipótesis, probarla con cuidado y anotar exactamente qué pasó. Estos son los métodos que PROJECT ZERO usa para estudiar Mariko, todo desde información pública y nuestros propios dispositivos.",
    facts: [
      ["Enfoque", "Evidencia primero, métodos reproducibles"],
      ["Fuentes", "Documentación pública, consolas propias, análisis propio"],
      ["Herramientas", "Análisis estático, comparación de versiones, pruebas cuidadosas"],
      ["Registro", "Modelo y firmware anotados en cada observación"],
      ["Compartir", "Hallazgos documentados en GitHub y Discord"],
    ],
    sections: [
      {
        heading: "Mapear antes de tocar",
        paragraphs: [
          "Antes de probar nada, mapeamos. Qué módulos del sistema existen, qué servicios exponen, qué applets analizan qué tipos de contenido, qué cambió en el firmware más reciente. Un buen mapa convierte un sistema enorme en una lista de preguntas concretas y muestra dónde los datos no confiables cruzan a código confiable.",
        ],
        image: { src: "/images/hardware-blocks.svg", alt: "Diagrama de bloques de los componentes de hardware de la consola y sus conexiones", tag: "HARDWARE BLOCKS", caption: "Cada componente y conexión, mapeados antes de cualquier experimento." },
      },
      {
        heading: "Análisis estático y comparación de versiones",
        paragraphs: [
          "El análisis estático significa leer código compilado sin ejecutarlo: seguir funciones, comprobar cómo se validan las longitudes de entrada, rastrear hasta dónde pueden llegar los datos de una página web o un archivo. Comparar dos versiones de firmware lado a lado resalta exactamente lo que Nintendo cambió, a menudo la señal más informativa disponible.",
          "Las herramientas de IA nos ayudan a leer más rápido y documentar mejor, pero cada afirmación la verifica una persona frente al código real. La velocidad es útil; la confianza sin verificar, no.",
        ],
      },
      {
        heading: "Pruebas dinámicas cuidadosas",
        paragraphs: [
          "Las hipótesis que sobreviven a la lectura estática se prueban en nuestras propias consolas con entradas controladas: contenido web preparado en el applet del navegador, respuestas de red inusuales, archivos multimedia de casos límite. Registramos el modelo de consola, el firmware, los pasos exactos y el comportamiento observado, incluidas las muchas veces en que la respuesta es simplemente «no pasó nada».",
          "Un cierre inesperado es un dato, no un trofeo. Nos dice que un parser llegó a un estado que sus autores no pretendían, y el trabajo es entender precisamente por qué.",
        ],
        image: { src: "/images/display-panel.svg", alt: "Detalle macro de la pantalla LCD de una consola portátil y sus capas de píxeles", tag: "DISPLAY", caption: "Lo que muestra la pantalla es el último paso de una cadena larga: rastreamos la cadena entera." },
      },
      {
        heading: "Estándares de evidencia",
        paragraphs: [
          "Cada observación se etiqueta por su fuerza: confirmada, observada, inferida, hipótesis, no probada, refutada. Los resultados nunca se transfieren entre versiones de firmware o modelos de consola sin evidencia coincidente. También se registran los resultados negativos, para que nadie repita callejones sin salida.",
        ],
        bullets: [
          "Modelo y firmware exactos para cada resultado",
          "Pasos que cualquiera del equipo puede repetir",
          "Registros y capturas adjuntos a las afirmaciones",
          "Hipótesis claramente separadas de los hallazgos",
        ],
      },
      {
        heading: "Investigación comunitaria",
        paragraphs: [
          "PROJECT ZERO lo lidera la comunidad: personas con distintas consolas, versiones de firmware y habilidades prueban las mismas preguntas desde ángulos diferentes. La coordinación ocurre en Discord y la documentación en GitHub. Si quieres ayudar a mapear, probar o documentar, ahí es exactamente donde empezar.",
        ],
      },
    ],
  },
  gallery: {
    nav: "Galería",
    kicker: "GUÍA / GALERÍA",
    title: "Dentro de Mariko: galería visual",
    intro: "Renders, diagramas y esquemas originales del hardware y el sistema que estudiamos, desde el dado de silicio hasta la cadena de arranque. Cada imagen de este sitio se creó para PROJECT ZERO.",
    facts: [
      ["Obra gráfica", "Renders y diagramas originales"],
      ["Temas", "Chip, placa, mandos, capas del sistema"],
      ["Diagramas", "Cadena de arranque, servicios, sandbox, actualizaciones"],
    ],
    sections: [
      {
        heading: "La consola",
        paragraphs: ["La plataforma objetivo en sus tres modos, y las capas de las que está construida."],
        image: { src: "/images/switch-hero.svg", alt: "Consola Nintendo Switch con mandos Joy-Con neón rojo y azul", tag: "MARIKO · HAC-001(-01)", caption: "La consola Mariko: la plataforma en la que se centra esta investigación." },
      },
      {
        heading: "Energía y puertos",
        paragraphs: ["Batería, gestión de energía y la conexión USB-C que carga, acopla en la base y habla con los accesorios."],
        image: { src: "/images/battery-power.svg", alt: "Batería de litio y circuitos de energía dentro de una consola portátil", tag: "BATTERY", caption: "4310 mAh y los circuitos que negocian energía, calor y rendimiento." },
      },
      {
        heading: "Puntos de conexión",
        paragraphs: ["USB-C lleva carga, vídeo y datos. Cada conector es también una interfaz que el sistema debe analizar a la defensiva."],
        image: { src: "/images/usb-c-port.svg", alt: "Vista macro de un puerto USB-C y contactos de acoplamiento en una consola", tag: "USB-C", caption: "Un puerto para energía, vídeo y datos, y un parser detrás de cada rol." },
      },
    ],
  },
  glossary: {
    nav: "Glosario",
    kicker: "GUÍA / GLOSARIO",
    title: "Glosario: el lenguaje del sistema",
    intro: "Bootrom, sysmodule, applet, fusible, sandbox: el vocabulario de la investigación de Switch, explicado en palabras claras.",
    facts: [
      ["Términos", "Fundamentos de hardware, sistema y seguridad"],
      ["Público", "Lectores curiosos, nuevos investigadores"],
    ],
    sections: [
      {
        heading: "Términos de hardware",
        paragraphs: ["La base física sobre la que se apoya todo lo demás."],
        bullets: [
          "SoC — sistema en un chip: CPU, GPU y controladores en una pieza de silicio (Tegra X1).",
          "Erista / Mariko — la revisión original del chip T210 y su sucesor reforzado T210B01.",
          "BootROM — primer código inmutable dentro del chip; inicia la cadena de confianza.",
          "Fusible — contador físico de un solo sentido en el chip; se usa para bloquear downgrades de firmware.",
          "eMMC — el almacenamiento flash interno que guarda sistema, juegos y partidas.",
          "HD Rumble — el sistema de vibración del Joy-Con con respuesta fina y con textura.",
        ],
      },
      {
        heading: "Términos del sistema",
        paragraphs: ["Cómo Horizon OS organiza el software."],
        bullets: [
          "Kernel — el pequeño núcleo privilegiado que gestiona memoria, procesos e IPC.",
          "Sysmodule — un servicio del sistema en segundo plano dueño de un dominio (archivos, red, entrada…).",
          "Applet — un programa del sistema con privilegios limitados: menú principal, ajustes, vistas web.",
          "IPC — comunicación entre procesos; cómo los juegos piden cosas a los servicios.",
          "Título — cualquier programa instalado: un juego, un applet o un componente del sistema.",
          "NPDM — metadatos que declaran lo que un título puede hacer.",
        ],
      },
      {
        heading: "Términos de seguridad",
        paragraphs: ["Los conceptos tras la puerta cerrada y la búsqueda de una llave de software."],
        bullets: [
          "Cadena de confianza — cada etapa de arranque verifica la siguiente antes de ejecutarla.",
          "Firma de código — prueba criptográfica de que el software es genuino y no está modificado.",
          "Sandbox — aislamiento que mantiene un título dentro de sus permisos declarados.",
          "Modchip — hardware añadido y soldado dentro de la consola para interferir con el arranque.",
          "Jailbreak solo por software — ejecutar código sin firmar solo mediante debilidades de software, con la consola sin abrir.",
          "Payload — código entregado para ejecutarse en una etapa temprana y privilegiada (era Erista).",
          "Parser — código que interpreta entrada estructurada; un lugar clásico para fallos.",
          "Comparación de firmware — comparar versiones para ver exactamente qué cambió.",
        ],
      },
    ],
  },
};

export const uiEs = {
  continueGuide: "SIGUE CON LA GUÍA",
  backToProjectZero: "Volver a PROJECT ZERO",
  footerDisclaimer: "PROJECT ZERO es un proyecto de investigación independiente centrado en un jailbreak solo por software para Nintendo Switch Mariko: sin modchip, sin soldar, sin abrir la consola.",
  independentResearch: "Investigación de seguridad independiente",
  galleryCaptions: [
    "La consola Mariko",
    "Chip NVIDIA Tegra X1",
    "Dentro del silicio",
    "La consola capa por capa",
    "Mapa de la placa base",
    "Diagrama de bloques del hardware",
    "Dentro de un Joy-Con",
    "Tres formas de jugar",
    "Acoplada a un televisor",
    "Tubos de calor y ventilador",
    "Capas de la pantalla",
    "Batería y circuitos de energía",
    "Módulo Wi-Fi / Bluetooth",
    "Tarjeta de juego y microSD",
    "USB-C y contactos de la base",
    "Diagrama de la cadena de confianza",
    "Capas del sistema operativo",
    "Mapa de servicios del sistema",
    "Modelo de sandbox de título",
    "Flujo de actualización de firmware",
    "Cronología de firmware",
  ],
  researchNotesKicker: "PROJECT ZERO / NOTAS DE INVESTIGACIÓN",
  updatedPrefix: "Investigación independiente · Actualizado",
  continueReading: "SIGUE LEYENDO",
  readResearchNote: "Leer la nota de investigación",
  home: {
    hwKicker: "HARDWARE / DENTRO DE MARIKO",
    hwTitle: "Dentro de la consola: chip, placa, capas",
    hwLead: "Visualizaciones originales del hardware que estudiamos, desde el chip NVIDIA Tegra y su interior de silicio hasta la consola desmontada capa por capa.",
    tegraCaption: "El corazón de la consola Mariko: la revisión T210B01 en la que se centra esta investigación.",
    siliconTitle: "Dentro del silicio",
    siliconCaption: "El interior del procesador: núcleos CPU, clústeres GPU, matrices de caché y buses de interconexión.",
    threeModesTitle: "Tres formas de jugar",
    threeModesCaption: "Portátil, sobremesa y TV: cada modo cambia cómo se comporta el sistema.",
    explodedTitle: "La consola, capa por capa",
    explodedCaption: "Pantalla, placa base, batería y carcasa: cada capa es su propia superficie de investigación.",
    motherboardTitle: "Mapa de la placa base",
    motherboardCaption: "Procesador, memoria LPDDR4, almacenamiento eMMC y módulos inalámbricos en una sola placa.",
    timelineTitle: "Cronología de firmware",
    timelineCaption: "De 1.0.0 a 23.6.0: comparar versiones muestra qué cambió realmente.",
    switchCaption: "La plataforma objetivo de la investigación de PROJECT ZERO.",
    guideKickerSuffix: "TODO EL SISTEMA",
    guideTitle: "Entiende toda la Switch: hardware, sistema, seguridad",
    guideLead: "Una guía completa de cómo funciona la consola, desde el silicio y la cadena de arranque, pasando por Horizon OS y sus servicios, hasta la historia del jailbreak y por qué Mariko aún espera una ruta solo por software sin modchip.",
    researchKicker: "BIBLIOTECA DE INVESTIGACIÓN / GUÍAS TÉCNICAS",
    researchTitle: "Explora la investigación de seguridad de Nintendo Switch Mariko",
    researchLead: "Lee notas de investigación centradas en el alcance de seguridad de Mariko, el análisis de firmware y los métodos que usa PROJECT ZERO. Cada página separa las observaciones documentadas de las hipótesis abiertas.",
    card1Title: "Investigación de seguridad de Nintendo Switch Mariko",
    card1Text: "Objetivos de investigación, alcance, metodología, estándares de evidencia y el estado actual del proyecto.",
    card1Link: "Leer el resumen de la investigación",
    card2Title: "Arquitectura de seguridad de Mariko",
    card2Text: "Alcance de hardware, distinciones de plataforma y los límites de aplicar hallazgos antiguos de Switch a Mariko.",
    card2Link: "Explorar la seguridad de Mariko",
    card3Title: "Análisis de firmware y BrowserDll",
    card3Text: "Mapeo de componentes, investigación de WebKit, comparaciones de versiones y evidencia de análisis estático.",
    card3Link: "Leer el análisis de firmware",
    altTegra: "Chip procesador NVIDIA Tegra X1 sobre una placa de circuito",
    altSilicon: "Interior de silicio de un chip procesador con bloques de CPU y GPU",
    altJoycon: "Ilustración de mandos Joy-Con rojo y azul junto a una consola acoplada en la base",
    altExploded: "Vista explotada de una consola portátil separada en capas de pantalla, placa base, batería y carcasa",
    altMotherboard: "Ilustración esquemática de la placa base de la consola con chips de procesador, memoria y almacenamiento",
    altTimeline: "Cronología de versiones de firmware de Horizon OS, de 1.0.0 a 23.6.0",
    altSwitch: "Consola Nintendo Switch con mandos Joy-Con neón rojo y azul",
  },
  supportNote: "Tus aportaciones financian directamente la investigación: suscripciones de IA, tokens y las herramientas que nos llevan hacia un jailbreak solo por software para Mariko.",
};

export const researchEs: Record<"research" | "mariko-security" | "firmware-analysis", { metaTitle: string; metaDescription: string; ogTitle: string; ogDescription: string; title: string; description: string; sections: { heading: string; paragraphs: string[]; bullets?: string[] }[] }> = {
  research: {
    metaTitle: "Investigación de seguridad de Nintendo Switch Mariko | PROJECT ZERO",
    metaDescription: "Explora la investigación independiente de PROJECT ZERO sobre la seguridad de Nintendo Switch Mariko, el análisis de firmware, los componentes del navegador, la ingeniería inversa y la investigación basada en la evidencia.",
    ogTitle: "Investigación de seguridad de Nintendo Switch Mariko",
    ogDescription: "Investigación independiente y guiada por la evidencia sobre la seguridad de Nintendo Switch Mariko.",
    title: "Investigación de seguridad de Nintendo Switch Mariko",
    description: "PROJECT ZERO es un esfuerzo independiente e impulsado por la comunidad para investigar la arquitectura de seguridad de la plataforma Nintendo Switch V2 / Mariko de serie. Esta página explica el alcance de la investigación, los métodos, los estándares de evidencia y las limitaciones actuales.",
    sections: [
      {
        heading: "Qué intenta establecer esta investigación",
        paragraphs: [
          "El proyecto trabaja hacia código nativo sin firmar y homebrew en un sistema Nintendo Switch V2 / Mariko de serie mediante una ruta solo por software, sin modchip ni modificación de hardware.",
          "La identidad exacta de hardware del objetivo físico no se ha verificado de forma independiente. Las referencias a versiones de firmware se tratan según su fuente de evidencia, en lugar de asumirlas como atestación criptográfica.",
        ],
      },
      {
        heading: "Áreas de investigación",
        paragraphs: [
          "El trabajo ha abarcado metadatos públicos del navegador y de applets, análisis de artefactos de BrowserDll y openWeb, comportamiento USB/MTP, herramientas de inspección binaria, afirmaciones públicas de exploits y pruebas diferenciales sintéticas. Cada área tiene límites probatorios distintos.",
        ],
        bullets: [
          "Análisis de componentes del navegador y WebKit, incluido el comportamiento de TLS, certificados y CRL.",
          "Comparación de versiones de firmware e inspección estática de artefactos suministrados.",
          "Revisión de la superficie de ataque de applets, servicios e IPC.",
          "Parsers del lado del host, herramientas de desensamblado y fixtures de prueba reproducibles.",
          "Revisión de afirmaciones públicas de vulnerabilidad frente al alcance exacto de hardware y firmware.",
        ],
      },
      {
        heading: "Cómo se evalúan los hallazgos",
        paragraphs: [
          "Un patrón de código o un resultado sospechoso de análisis estático no es automáticamente una vulnerabilidad. El equipo distingue metadatos de origen, observaciones estáticas, pruebas reproducibles del lado del host, observaciones en consola física, alcanzabilidad en tiempo de ejecución y una cadena de exploit completa.",
          "Los fixtures de prueba sintéticos solo validan las herramientas de investigación. No son evidencia de un defecto en Horizon OS. Las afirmaciones públicas que afectan a otras revisiones de Switch o versiones de firmware no se asumen aplicables a Mariko.",
        ],
      },
      {
        heading: "Estado actual de la investigación",
        paragraphs: [
          "El resumen de investigación consolidado más reciente, fechado el 16 de diciembre de 2026, informa de que PROJECT ZERO no ha demostrado una vulnerabilidad reproducible, una primitiva de exploit, una escalada de privilegios, un exploit de kernel ni una cadena completa de serie a homebrew en la configuración objetivo Mariko / HOS 23.0.1.",
          "Un patrón condicional de fallo de asignación estática identificado en material suministrado de BrowserDll sigue siendo una pista: la alcanzabilidad orientada a páginas y el impacto en tiempo de ejecución no se han establecido. Las rutas de certificados/CRL y parte del comportamiento IPC también requieren más validación.",
        ],
      },
      {
        heading: "Investigación responsable y reproducible",
        paragraphs: [
          "El proyecto prioriza la evidencia documentada, las afirmaciones acotadas, las pruebas repetibles del lado del host y las declaraciones claras de incertidumbre. Los materiales públicos evitan presentar hipótesis como vulnerabilidades confirmadas y no publican capturas privadas de consola ni artefactos propietarios de firmware.",
          "El repositorio de investigación mantiene el resumen detallado que es fuente de verdad, informes consolidados, código de prueba y evidencia de apoyo saneada. Consulta el repositorio del proyecto para el estado más reciente y la guía de contribución.",
        ],
      },
    ],
  },
  "mariko-security": {
    metaTitle: "Arquitectura de seguridad de Nintendo Switch Mariko | PROJECT ZERO",
    metaDescription: "Una visión guiada por la evidencia de la investigación de seguridad de Nintendo Switch Mariko: alcance de hardware, contexto de la cadena de arranque, componentes de firmware y por qué los hallazgos de Erista no se aplican automáticamente.",
    ogTitle: "Arquitectura de seguridad de Nintendo Switch Mariko",
    ogDescription: "Entender el alcance y los límites de la investigación independiente de seguridad de Mariko.",
    title: "Arquitectura de seguridad de Nintendo Switch Mariko",
    description: "Una visión orientada a la investigación del alcance de seguridad de Nintendo Switch Mariko, las distinciones de hardware y firmware, y la evidencia necesaria para fundamentar un hallazgo de seguridad por software.",
    sections: [
      {
        heading: "¿A qué se refiere Mariko?",
        paragraphs: [
          "Mariko es el nombre de plataforma comúnmente asociado a revisiones posteriores de hardware de Nintendo Switch, incluido el modelo V2. La investigación de seguridad debe distinguir este objetivo de la Switch V1 original basada en Erista, Switch Lite, OLED y Switch 2. Un resultado en una familia de hardware no es automáticamente transferible a otra.",
          "Para el objetivo físico de PROJECT ZERO, el modelo lo describe su propietario como Switch V2 / Mariko. La identidad exacta del silicio no se ha atestiguado de forma independiente, así que el proyecto conserva esa salvedad en sus informes.",
        ],
      },
      {
        heading: "Por qué importa el alcance de hardware",
        paragraphs: [
          "La cadena de arranque, las mitigaciones, los componentes del sistema y los prerrequisitos de vulnerabilidad pueden diferir entre revisiones de hardware. Las vulnerabilidades históricas que afectan a sistemas Erista sin parchear no pueden tratarse como evidencia de una ruta funcional en hardware Mariko parcheado.",
          "Una afirmación creíble debe identificar la familia exacta de dispositivo, la compilación de firmware, el componente afectado, los prerrequisitos y una demostración repetible.",
        ],
      },
      {
        heading: "Objetivo de investigación solo por software",
        paragraphs: [
          "El proyecto investiga si un sistema de serie podría alcanzar código nativo sin firmar sin modchip ni modificación física. Esto requiere más que un cierre del navegador o una ruta de código sospechosa: una cadena necesitaría un punto de entrada inicial demostrado y la progresión necesaria hasta el privilegio y el contexto de ejecución pretendidos.",
          "Construir esa cadena es la misión central de PROJECT ZERO: una ruta solo por software para Mariko, sin modchip y sin modificación de hardware.",
        ],
      },
      {
        heading: "Límites de la evidencia",
        paragraphs: [
          "La enumeración USB, los metadatos MTP estándar de solo lectura, los metadatos públicos de títulos, la inspección binaria estática y los resultados de pruebas sintéticas establecen cada uno solo lo que se observó directamente. Por ejemplo, un permiso de servicio listado en metadatos no prueba que el servicio se invoque ni que exponga una primitiva explotable.",
          "El proyecto registra la incertidumbre explícitamente y separa las observaciones en consola física del análisis de artefactos de firmware suministrados y metadatos de terceros.",
        ],
      },
    ],
  },
  "firmware-analysis": {
    metaTitle: "Análisis de firmware y BrowserDll de Nintendo Switch | PROJECT ZERO",
    metaDescription: "Cómo PROJECT ZERO estudia los metadatos de firmware de Nintendo Switch, BrowserDll, openWeb, los componentes WebKit, el manejo de certificados y la evidencia de análisis estático.",
    ogTitle: "Análisis de firmware y BrowserDll de Nintendo Switch",
    ogDescription: "Métodos y límites de la evidencia en la investigación independiente de firmware de Switch.",
    title: "Análisis de firmware y BrowserDll de Nintendo Switch",
    description: "Una introducción técnica al flujo de investigación de firmware de PROJECT ZERO, incluido el mapeo de componentes, el análisis de BrowserDll y openWeb, las comparaciones de versiones y la diferencia entre pistas estáticas y vulnerabilidades validadas.",
    sections: [
      {
        heading: "Mapear los componentes relevantes del sistema",
        paragraphs: [
          "El proyecto distingue el ejecutable del applet Wi-Fi Web Auth, openWeb, de BrowserDll, un componente compartido separado de SystemData. El mapeo correcto de componentes importa porque un ID de título, una revisión de paquete o una etiqueta de firmware pueden referirse a capas distintas del sistema.",
          "Los metadatos públicos de actualización son útiles para localizar componentes candidatos y entender cambios de versión. No equivalen a inspeccionar un ejecutable autenticado ni a probar que un componente está presente y sin cambios en una consola física concreta.",
        ],
      },
      {
        heading: "Análisis estático y comparación de versiones",
        paragraphs: [
          "El análisis estático puede identificar rutas de código, interfaces importadas, cadenas, patrones de flujo de control y cambios entre revisiones suministradas de artefactos. Estas observaciones ayudan a priorizar hipótesis, pero no establecen que una entrada esté controlada por un atacante, que una ruta sea alcanzable desde el applet o que un defecto tenga impacto de seguridad.",
          "PROJECT ZERO ha revisado material suministrado de BrowserDll etiquetado como HOS 23.0.0 y 23.5.0, junto con revisiones acotadas de openWeb y del sistema para HOS 23.0.1. Los hallazgos deben conservar sus etiquetas originales de artefacto y no atribuirse en silencio a otra versión de firmware.",
        ],
      },
      {
        heading: "WebKit, TLS y manejo de certificados",
        paragraphs: [
          "La investigación relacionada con el navegador incluye el comportamiento de WebCore, las rutas de aplicación de TLS y certificados/CRL, y las interacciones entre componentes del navegador. Los metadatos de certificados o una entrada en una lista de bloqueo por sí solos no demuestran un bypass; importan el análisis, la coincidencia, la decisión de política y la ruta de llamada en tiempo de ejecución.",
          "Algunas rutas de certificados y CRL siguen parcialmente sin resolver. El proyecto no afirma un bypass de TLS verificado ni una cadena de ejecución del navegador a código nativo.",
        ],
      },
      {
        heading: "De una pista estática a un hallazgo validado",
        paragraphs: [
          "Un patrón estático de fallo de asignación en material suministrado de BrowserDll 23.5.0 se trata actualmente como condicional. Su alcanzabilidad orientada a páginas y su impacto en tiempo de ejecución no se han establecido. Por tanto, es una pista para seguir investigando, no una vulnerabilidad confirmada.",
          "La validación requeriría un entorno de ejecución compatible y con el alcance adecuado, un disparador controlado, una observación fiable del modo de fallo relevante, repetibilidad y una demostración clara de impacto de seguridad. Los resultados de fixtures sintéticos o de un arnés de compatibilidad del lado del host no deben presentarse como ejecución en la consola objetivo.",
        ],
      },
      {
        heading: "Herramientas y reproducibilidad",
        paragraphs: [
          "El repositorio incluye parsers de artefactos del lado del host, herramientas de inspección ARM64, pruebas y fixtures sintéticos. Estas herramientas ayudan a inspeccionar metadatos acotados y a validar el comportamiento de los parsers. Sus limitaciones documentadas incluyen soporte de formatos incompleto y la ausencia de un cargador completo de Horizon o un entorno de ejecución de consola.",
          "Para la evidencia actual, las pistas cerradas, el estado de los artefactos y las prioridades, consulta RESEARCH_SUMMARY.md y el informe de investigación consolidado en el repositorio público.",
        ],
      },
    ],
  },
};
