> **Correction 2026-12-27 (alfredo36101, verified):** Buffer 0x2220af, not 0x222000af.

# DHCP_NETWORK_REACHABILITY

**PROJECT ZERO — CODEX TASK 8.0 / DHCP Network Reachability (Phase 2)**  
**Firmware bajo revisión:** HOS 23.6.0 (etiqueta de la colección local; ver límites de procedencia)  
**Veredicto requerido:** **UNKNOWN**

## 1. Executive Summary

**VERIFIED —** En el ejecutable LDN de la colección local etiquetada 23.6.0 hay una cadena interna de procesamiento de tramas que termina en una llamada directa al parser BOOTP/DHCP. La cadena de instrucciones verificada es: rutina de lectura asociada a un descriptor (`.text` `0xa75c0`) → parser de trama Ethernet (`0xa8070`) → parser IPv4 (`0xa8210`) → parser UDP (`0xa8550`) → parser BOOTP/DHCP (`0xa88c0`). Call sites y argumentos están detallados en la sección 5.

**VERIFIED —** La rutina en `0xa8550` filtra paquetes UDP por puertos de origen y destino comparados con campos de configuración que, en el `.data` inicial, contienen 68 y 67 respectivamente. También comprueba longitudes y checksum UDP antes de invocar el parser. La llamada directa a `0xa88c0` ocurre en `0xa8850`, con el puntero al payload UDP (`x21+8`) y la longitud de payload calculada (`udp_length−8`).

**UNKNOWN —** No se encontró una llamada directa ni una referencia estática reconstruible que demuestre quién invoca la rutina de lectura `0xa75c0`, quién crea/configura el descriptor utilizado en `[x19+0x0c]`, ni si ese descriptor es un socket UDP/IP, un endpoint de captura de tramas u otro tipo de interfaz. Por ello no se cierra el primer eslabón desde una interfaz de red externa hasta el descriptor. Tampoco se autenticó el NCA como contenido retail firmado ni se probó la habilitación en retail.

**Veredicto final: UNKNOWN.** El código demuestra el despacho interno condicionado desde una trama que llega al lector hasta el parser; no demuestra por sí solo que un emisor remoto pueda alimentar dicho lector en HOS 23.6.0 retail. No se infiere el eslabón que falta.

## 2. Artifact Provenance and SHA-256

Los archivos están en una colección local extraída. El nombre de carpeta y sus manifiestos etiquetan la colección como 23.6.0, pero no son una cadena criptográfica de autenticidad ni prueba de lectura desde una consola retail.

| Artefacto exacto | Origen / uso | Tamaño | SHA-256 | Estado |
|---|---|---:|---|---|
| `d8f51e62cff86186d9ab3a4f9c4921ad.nca` | NCA Program del título LDN `0100000000000018`, colección local `switch\23.6.0` | 556,032 | `d8f51e62cff86186d9ab3a4f9c4921ad7cc4053eccabc17a1c974e12ee0835cb` | **VERIFIED** hash local coincide con metadata; firma/autenticidad Nintendo **UNKNOWN** |
| `main` | Ejecutable extraído en `Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` | **VERIFIED** hash coincide con Fase 1; NSO/ARM64 inspeccionado |
| `DHCP_FINAL_STATIC_ANALYSIS.md` | Informe Fase 1 en `D:\Adam reports\DHCP_Research\DHCP_FINAL_STATIC_ANALYSIS.md` | 24,063 | `e0dd122ad971cc8434e1b2052de71127abb407facefb8b0ef9433116e9fa75b6` | **VERIFIED** leído y cotejado con el binario |
| `README.md` | Documentación de la colección extraída | 1,322 | `06c510059526e3633d1b351313a105f0639f6289f57bdbbf77039d354b678a35` | **VERIFIED** declara extracción 238/238; no hubo segundo extractor independiente |
| `NCA_METADATA.csv` | Metadata de extracción | 41,835 | `1afc1e35b007eebe1cb605a42270ca485fee9645b012ef3bb5282467f09936b7` | **VERIFIED** entrada Program/ExeFS, title ID `0100000000000018`, hactool exit 0 |
| `EXTRACTION_MANIFEST.csv` | Registro de extracción | 12,767 | `0d93ff895e90d2dddf785853a6cf27d3306f34004f4e20448b90ea78d95c3f14` | **VERIFIED** registra el NCA, 2 archivos/550,682 bytes y 0 marcadores de error |
| `EXTRACTED_FILES_MANIFEST.csv` | Inventario de archivos extraídos | 5,977,932 | `72d5e79d7b0c823734e081e4e806cdd477406b06b9eacd1e36c69c582d03dd78` | **VERIFIED** contiene `main` con hash coincidente |

**VERIFIED —** Recalculé el SHA-256 del NCA fuente y de `main`. Descomprimí los segmentos NSO según los flags/tamaños y confirmé los hashes de segmento referidos en Fase 1 y presentes en los campos de hash del encabezado NSO: `.text` `d5199ca409cc8ac7312f53aff6cff93e76383aeefe913a518fb03fcffb0d1126`; `.rodata` `adec9ddafab6acd535cab950744ff032946c2c85876db9718b1cab08f7fbe3e7`; `.data` `205ce6ea129e3e5c26aca4132b0c43930e5af36b3f3c9f96d5becf7f0cd602e0`. Para la comprobación local se usó `lz4` 4.4.5 y Capstone 5.0.7 en ARM64.

**UNKNOWN —** No se verificó firma NCA contra una raíz de confianza de Nintendo, origen retail del dump, readback de una consola, ni autenticidad de la etiqueta de versión más allá de la colección/manifiestos locales. No se sustituyó el objetivo por otra versión.

## 3. Phase 1 Findings Relied Upon

El informe de Fase 1 se llama `DHCP_FINAL_STATIC_ANALYSIS.md` (hash en la sección 2). Su conclusión de defecto estático fue cotejada con el mismo `main`.

| Hallazgo / afirmación de Fase 1 | Verificación en Fase 2 |
|---|---|
| Parser BOOTP/DHCP identificado por la lógica de opcode, cookie y opciones | **VERIFIED** en el ejecutable objetivo. Nombre descriptivo; no es símbolo recuperado. |
| Dirección reportada `0xa88c4` para el manejador | **CORREGIDO:** `0xa88c4` es la instrucción `stp` dentro del prólogo. El inicio de función es `0xa88c0`, que es el destino de llamada observado. |
| Copias de argumentos de entrada `x3`/`x4` a `x22`/`x23` | **VERIFIED** en `0xa88e8`–`0xa88ec`. La cadena interna de UDP prepara `x3` como payload y `x4` como longitud de payload. |
| Carga de longitud TLV previa a comprobación posterior | **VERIFIED** en `0xa8a9c`/`0xa8aa8` y `0xa8ab8`/`0xa8ac4`. Confirma lectura más allá del límite lógico si la longitud del parser permite esa condición; no prueba cruce de asignación física ni impacto runtime. |
| El informe de Fase 1 dejó sin demostrar recepción/despacho desde red | **ACTUALIZADO:** Fase 2 verifica varias llamadas directas internas hasta el parser, pero sigue sin identificar la creación del descriptor ni el origen externo del tráfico que llega a `0xa75c0`. |
| Cadena `OnUserDatagramPacket` | **VERIFIED** como referencia de logging desde la función que inicia en `0xa8550`; el nombre de cadena no establece origen del descriptor. |

La condición de lectura de Fase 1 y la alcanzabilidad condicionada dentro del ejecutable son hallazgos distintos. Esta tarea no demuestra lectura fuera de una asignación, efecto observable, explotación ni vulnerabilidad runtime.

## 4. UDP Socket and Reception Path

### Entrada al procesador de tramas

**VERIFIED —** En la función que comienza en `.text` `0xa75c0`, el código toma un handle de `[x19+0x0c]`, inicializa un búfer estático en la dirección referenciada `0x2220af` con longitud `0x1000`, y realiza llamadas a wrappers internos:

- `0xa75ec`–`0xa7604` prepara el handle, la constante `0x40044266`, un puntero local de salida y tamaño `4`, y llama a wrapper `0x10ba0` (thunk a `0x138a0`). El resultado local se trata como una longitud y se rechaza si supera `0x1000` (`0xa7648`–`0xa7650`).
- `0xa76c8`–`0xa76dc` prepara el mismo handle, el búfer y esa longitud, y llama a wrapper `0x109f0` (thunk a `0x12e20`). El resultado de esa llamada se compara con metadatos/longitudes posteriores en la misma rutina.
- El helper `0xaa1d0` llena el búfer con cero antes de su uso; sus argumentos son búfer, byte cero y tamaño `0x1000` (`0xa7610`–`0xa7644`).

**INFERRED —** La combinación de handle, consulta de tamaño y llamada con argumentos handle/búfer/longitud es compatible con una interfaz de lectura de paquetes. Los nombres/símbolos de los wrappers no están recuperados; no etiqueto `0x109f0` como `recv`, `recvfrom` ni `read` probado.

### Qué no se logró establecer

| Dato exigido | Hallazgo |
|---|---|
| Llamada `socket()`/creación de socket UDP y su callsite | **UNKNOWN.** No se identificó una llamada ni se recuperó un símbolo que pruebe creación de socket en esta cadena. |
| Semántica del handle `[x19+0x0c]` | **UNKNOWN.** Se pasa a wrappers de control/lectura; no se demostró que sea un socket BSD o UDP. |
| `bind`, dirección local, puertos locales configurados, opciones del socket | **UNKNOWN.** No hay callsite de socket/bind probado. Los filtros de puertos del parser UDP se exponen en sección 6 y no equivalen a un `bind`. |
| Interface física/virtual o estado de red requerido | **UNKNOWN.** No se recuperó el creador del handle ni el registro de la función de lectura. |
| Tamaño máximo del búfer entregado al wrapper de lectura | **VERIFIED, condicional a esta función:** buffer de 4096 bytes; longitudes mayores son rechazadas antes de la llamada. No se determinó si el wrapper trunca, bloquea o devuelve lecturas parciales. |
| Si estos bytes provienen de un emisor externo | **UNKNOWN.** El origen del handle y la función de entrada a `0xa75c0` no se probaron. |

**VERIFIED —** El `.rodata` contiene cadenas `socket` y `bind`, pero esas cadenas no están ligadas por sí solas a los wrappers anteriores ni demuestran su uso. No apareció la cadena literal `recvfrom` en la búsqueda realizada; eso no excluye una API sin símbolos, un wrapper o una interfaz distinta.

## 5. Dispatch Chain to the Parser

Las direcciones son VMA/offset dentro del `.text` descomprimido del NSO (base `0`). Los `BL` abajo son llamadas directas verificadas en este artefacto. La primera transición externa, hacia la función `0xa75c0`, sigue desconocida.

| Arista | Caller → callee | Evidencia del callsite y argumentos | Resultado |
|---|---|---|---|
| Entrada externa → rutina de lectura | **UNKNOWN → `0xa75c0`** | No se halló `BL` directo ni materialización estática ADRP+ADD del puntero a `0xa75c0` dentro de los segmentos examinados. La función usa `[x19+0x0c]` como handle y wrappers `0x10ba0`/`0x109f0`. | **UNKNOWN.** Posible invocación indirecta/registro externo no probado. |
| Lectura validada → parser Ethernet `0xa8070` | Rutina `0xa75c0` → `0xa8070` | En `0xa7888`–`0xa78ac`, bajo el flujo de validación local, prepara `x0=x19+0x18`, `x1=sp+0x18`, `x2=1`, `x3=x20+0x1a`, `x4=longitud_leída−0x1a`, y ejecuta `BL 0xa8070`. Se descuenta un prefijo de 26 bytes; su semántica exacta no está identificada. | **VERIFIED** arista interna y argumentos; dependencia de la entrada a `0xa75c0` permanece. |
| Ethernet → IPv4 `0xa8210` | `0xa8070` → `0xa8210` | Si la longitud pasa el mínimo y el campo EtherType en offset `+0x0c` es `0x0800`, `0xa8140`–`0xa8160` prepara `x3=frame+0x0e`, `x4=frame_length−0x0e`, contexto/estado en `x0`–`x2`, y ejecuta `BL 0xa8210`. | **VERIFIED** llamada directa y filtro/corte de 14 bytes. |
| IPv4/UDP → UDP handler `0xa8550` | `0xa8210` → `0xa8550` | Después de validar IPv4 (detallado en sección 6), `0xa84e8`–`0xa850c` prepara `x3=ipv4+0x14`, `x4=ipv4_length−0x14`, contexto/estado en `x0`–`x2`, y ejecuta `BL 0xa8550`. | **VERIFIED** llamada directa y corte de cabecera IPv4 fija de 20 bytes. |
| UDP handler → parser DHCP `0xa88c0` | `0xa8550` → `0xa88c0` | Tras validar longitud UDP, checksum y puertos, `0xa882c`–`0xa8850` prepara `x3=udp_header+8`, `x4=udp_length−8` (longitud del payload), contexto/estado en `x0`–`x2`, y ejecuta `BL 0xa88c0`. | **VERIFIED** llamada directa al inicio real del parser con puntero y longitud de payload. |

**VERIFIED —** El barrido de instrucciones alineadas de `.text` encontró las referencias directas relevantes: `0xa78ac → 0xa8070`, `0xa8160 → 0xa8210`, `0xa850c → 0xa8550` y `0xa8850 → 0xa88c0`. Las instrucciones de entrada y argumentos fueron inspeccionadas en el mismo `main` con hash de sección 2.

**UNKNOWN —** No se conectó `0xa75c0` con una rutina de creación de socket, registro de callback o receptor de red. No se presume el tipo de handle ni se completa esa arista a partir de nombres.

## 6. Packet Filtering and Trigger Conditions

### Filtros comprobados en la cadena interna

1. **Prefijo/longitud de entrada — VERIFIED:** la llamada a `0xa8070` recibe datos a partir de `x20+0x1a` y longitud `read_length−0x1a` (`0xa7888`–`0xa78ac`). El propósito del prefijo de 26 bytes es **UNKNOWN**.
2. **Ethernet — VERIFIED:** `0xa8070` requiere longitud mayor que `0x0d`, convierte/compara el halfword en offset `0x0c` con EtherType `0x0800` y pasa el contenido tras 14 bytes (`0xa8120`–`0xa8160`). Otros tipos toman rutas de error/retorno.
3. **IPv4 — VERIFIED:** `0xa8210` requiere longitud mayor que `0x13`, exige IHL igual a 5 (`byte[0]&0x0f`, `0xa82bc`–`0xa82c8`), exige que el total length convertido en offset `+2` coincida con la longitud pasada (`0xa82cc`–`0xa82d8`), valida el checksum de la cabecera (`0xa82dc`–`0xa83ec`) y exige protocolo `0x11`/UDP en offset `+9` (`0xa84d4`–`0xa84dc`). Luego elimina 20 bytes y llama al handler UDP.
4. **UDP longitud — VERIFIED:** `0xa8550` exige que el segmento tenga más de 7 bytes (`0xa85b4`–`0xa85b8`); lee y convierte UDP Length desde offset `+4` (`0xa86c8`–`0xa86d0`); exige que la longitud IP disponible sea al menos UDP Length (`0xa86d4`–`0xa86d8`); exige UDP Length mayor que 7 y que el payload no quede vacío (`0xa8710`–`0xa8748`). El payload length se calcula como `UDP Length−8`.
5. **UDP checksum — VERIFIED:** el flujo calcula el checksum usando campos del pseudoheader y los bytes del segmento (`0xa874c`–`0xa8784`); solo la rama de resultado válido alcanza el bloque de comparación de puertos (`0xa8788`–`0xa87e4`).
6. **Puertos — VERIFIED:** el código convierte los puertos de origen/destino de la cabecera UDP y los compara con getters en `0xa4320` y `0xa4330` (`0xa87e4`–`0xa8828`). El objeto en VMA `0xf4a58` tiene en `.data` inicial los halfwords `0x0044` (68) en `+0x58` y `0x0043` (67) en `+0x5a`; por tanto, los valores iniciales corresponden a origen 68 → destino 67. **INFERRED:** son los puertos DHCP client→server configurados si el estado no fue cambiado en runtime. El binario no prueba que permanezcan inmutables.
7. **Parser BOOTP/DHCP — VERIFIED:** la llamada pasa `udp_header+8` y `UDP Length−8`; el parser aplica sus propias comprobaciones de longitud mínima, opcode BOOTREQUEST, cookie y opciones (`0xa88fc`–`0xa8960`). No se exige aquí una prueba de `DHCP Message Type` antes de invocar el parser: la opción se analiza dentro de él.

### Lo que esos filtros no establecen

- Los bytes Ethernet/IP/UDP serían externamente controlables **solo si** el handle lector está alimentado desde una interfaz de red externa; ese origen es **UNKNOWN**.
- Aceptación broadcast/unicast, comparación de direcciones MAC/IP, VLAN, selección de interfaz, filtrado previo y estado de cliente DHCP: **UNKNOWN** en el tramo que antecede a los bytes entregados a `0xa75c0`.
- El path interno acepta el tipo Ethernet IPv4 y protocolo UDP, pero eso no prueba que sea un socket UDP/IP; la evidencia parece compatible con procesamiento de tramas desde un handle de entrada, cuya implementación de origen no se identificó.
- No se probó el comportamiento de red en ejecución ni se enviaron paquetes a una consola retail.

## 7. Retail vs Development Configuration

**VERIFIED —** El cuerpo analizado es el `main` extraído de un NCA Program para título LDN `0100000000000018` que la colección local etiqueta 23.6.0.

**UNKNOWN —** La autenticidad retail firmada del NCA, la instalación efectiva en una consola retail, el registro del lector/handle y si la ruta está habilitada en retail. El paquete local documenta extracción exitosa; no contiene una cadena verificada de firma ni un readback de consola para este artefacto.

**UNKNOWN —** No se encontró un flag retail/development ni comparación de builds que habilite/deshabilite la rutina de entrada. La presencia de código y de llamadas internas en un ejecutable extraído no demuestra por sí sola que la interfaz esté registrada o disponible en retail.

No se hicieron pruebas de red disruptivas o de agotamiento contra una Switch.

## 8. Counter-Evidence and Alternative Explanations

1. **VERIFIED —** Hay filtros robustos de formato, longitudes, checksums, protocolo y puertos antes de la llamada al parser. Esto acota la entrada interna; no prueba que la fuente sea red externa ni que la ruta llegue a estar registrada en retail.
2. **VERIFIED —** El direct call chain Ethernet→IPv4→UDP→parser demuestra una ruta de código desde una trama que ya llegó al lector. **No demuestra** la creación del socket ni la producción externa de esa trama.
3. **UNKNOWN —** El handle puede representar un socket, una interfaz de captura/driver, una cola de paquetes o un recurso distinto. Sin resolver `0x10ba0`/`0x109f0` y su inicialización, escoger una interpretación sería especulativo.
4. **VERIFIED —** El filtro de puertos usa valores configurables cuyo estado `.data` inicial es 68/67. **UNKNOWN —** si init/runtime cambia esos campos antes del procesamiento.
5. **VERIFIED —** El handler UDP pasa el puntero después de 8 bytes y longitud igual a UDP Length menos 8; en el código observado no se aprecia una discrepancia de longitud entre payload y parser.
6. **UNKNOWN —** La rutina de lectura puede tener restricciones de interfaz, estado, dirección o permisos anteriores a su entrada que hagan inalcanzable el caso desde un emisor remoto.
7. **VERIFIED —** La lectura fuera del límite lógico identificada por Fase 1 sigue siendo una condición de parser separada; la ruta interna no prueba cruce de asignación, fallo, filtración ni ejecución de código.

## 9. Missing Artifacts

Para cerrar la demostración de alcanzabilidad real aún se necesita:

- El call graph/cross-reference resuelto que identifique invocadores o registros de la rutina `0xa75c0`, incluidas tablas de callbacks/relocations si existen.
- El código o evidencia binaria que crea el handle `[x19+0x0c]`, indique su tipo y lo asocie a socket UDP, interfaz o mecanismo real de recepción.
- Argumentos/callsites de bind, selección de interfaz, direcciones/puertos locales, opciones y política de recepción, si existe socket.
- Implementación/símbolos de los wrappers `0x10ba0` → `0x138a0` y `0x109f0` → `0x12e20`, para establecer la semántica de control/lectura y truncamiento.
- Evidencia de la fuente de los bytes y filtros antes de `0xa75c0`, incluida broadcast/unicast y estado requerido.
- Evidencia que vincule por firma/verificación independiente este NCA al firmware retail 23.6.0 y demuestre que el handler está activo en esa configuración.

## 10. Unresolved Questions

1. ¿Qué componente crea y configura el handle de `[x19+0x0c]` y qué clase de recurso representa?
2. ¿Quién llama o registra `0xa75c0`? ¿Es una rutina periódica, callback de recepción o función activada por otra interfaz?
3. ¿Qué significan exactamente el control request `0x40044266` y el prefijo de 26 bytes antes de la trama Ethernet?
4. ¿Cuál es la interfaz física/virtual y qué estados permiten que se entreguen tramas IPv4/UDP a este procesador?
5. ¿Se mantienen los puertos iniciales 68→67 en runtime o los modifica la inicialización?
6. ¿Está todo el lector y el despacho activo en retail HOS 23.6.0 firmado, y puede un emisor en el mismo segmento alcanzar la condición del parser?
7. ¿El byte leído fuera del largo lógico permanece dentro de la asignación física? Esta cuestión corresponde al impacto de Fase 1 y sigue sin resolverse.

## 11. Final Conclusion

### **UNKNOWN**

**VERIFIED —** En el `main` local con hash `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` estático, se comprobó una cadena de llamadas internas desde la rutina de lectura asociada a un handle hasta el parser: `0xa75c0 → 0xa8070 → 0xa8210 → 0xa8550 → 0xa88c0`. La ruta comprueba Ethernet IPv4, estructura/checksum IPv4, protocolo UDP, longitud/checksum UDP y compara puertos cuyo estado inicial es origen 68/destino 67 antes de pasar el payload al parser.

**UNKNOWN —** No se demostró la creación/origen del handle, quién invoca o registra `0xa75c0`, si representa una recepción real de red accesible desde el mismo segmento, ni la activación retail del artefacto. Por tanto, aunque el despacho interno condicionado está probado, la proposición solicitada —alcanzabilidad desde entrada de red real en retail HOS 23.6.0— sigue sin resolverse. No se elige una conclusión positiva o negativa sin esa evidencia.

El resultado no afirma ni descarta una vulnerabilidad de ejecución, explotación, ejecución de código o jailbreak. No se transmitió tráfico ni se hizo prueba runtime en una consola.

### Reproducibilidad

1. Verificar hashes del NCA, `main`, informe de Fase 1 y manifiestos de la sección 2.
2. Descomprimir los segmentos NSO según flags/tamaños y comprobar los tres hashes de segmento indicados.
3. Desensamblar `.text` como ARM64 con VMA base `0`; revisar `0xa75c0`–`0xa78b8`, `0xa8070`–`0xa8210`, `0xa8210`–`0xa8550`, `0xa8550`–`0xa88c0` y `0xa88c0`–`0xa8ae0`.
4. Verificar los direct calls y argumentos en `0xa78ac`, `0xa8160`, `0xa850c`, `0xa8850`; revisar la carga de puertos en `0xa87e4`–`0xa8828` y los datos iniciales en VMA `0xf4ab0`.
5. Tratar cualquier conclusión sobre origen de red o runtime como UNKNOWN hasta resolver el creador del handle y su entrada/callback en la build retail correspondiente.

