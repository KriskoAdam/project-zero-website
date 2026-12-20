# DHCP_ALLOCATION_BOUNDS

**PROJECT ZERO — CODEX TASK 9.0 / DHCP Allocation Bounds (Phase 2)**  
**Objetivo:** decidir si la lectura DHCP fuera del límite lógico de paquete cruza el límite del búfer de recepción.  
**Veredicto requerido:** **WITHIN_ALLOCATION**

## 1. Executive Summary

**VERIFIED —** El parser LDN carga un byte en el extremo exclusivo `packet + packet_length` en `.text` `0xa8ab8` para la opción DHCP `0x35` (y en `0xa8a9c` para otras opciones TLV). Es una lectura fuera del límite lógico del paquete que Fase 1 ya había identificado.

**VERIFIED —** El camino de entrada comprobado usa una región fija de recepción de `0x1000` (4096) bytes en VMA `0x2220af`. El código la pone a cero con el helper `0xaa1d0`, pasa ese mismo puntero a un wrapper de entrada (`0x109f0`) y limita la longitud del frame Ethernet antes de procesarlo a un máximo de `0x5dc` (1500) bytes. El NSO declara BSS en `[0xf4b88, 0x224000)`; tanto el búfer completo `[0x2220af, 0x2230af)` como todos los bytes de lectura analizados caben en ese BSS.

**VERIFIED —** La longitud del parser es el payload UDP (`UDP Length−8`) y su puntero es `buffer + 0x44`. Para la longitud máxima admitida, la lectura al extremo del paquete queda como máximo en `buffer + 0x5f6`, menor que el extremo del búfer `buffer + 0x1000`. En el caso mínimo de Fase 1 (241 bytes de payload), la dirección de lectura es `buffer + 0x135`: un byte después de los datos recibidos en ese caso, pero todavía dentro del búfer de 4096 bytes.

**VERIFIED —** No se observó una reserva dinámica por datagrama en esta ruta. El almacenamiento analizado es una región fija dentro del BSS del ejecutable, por lo que no hay llamada `malloc/new` ni fallo de asignación por paquete en el tramo examinado.

**Límite:** el objeto no tiene símbolo/debug info que revele su nombre C/C++ o declaración fuente, y no se observó el runtime retail ni la asignación física de páginas. La conclusión `WITHIN_ALLOCATION` se refiere a los límites de almacenamiento del búfer estático que el binario limpia/usa y a su región BSS declarada; no prueba el mapeo de DRAM ni autenticidad retail del NCA.

## 2. Artifact Provenance and SHA-256

La Fase 1 se cotejó con el artefacto local correspondiente a la colección etiquetada HOS 23.6.0. La colección documenta extracción local; no se verificó una cadena de firma Nintendo ni un readback de consola.

| Artefacto exacto | Origen / uso | Tamaño | SHA-256 |
|---|---|---:|---|
| `d8f51e62cff86186d9ab3a4f9c4921ad.nca` | NCA Program, título LDN `0100000000000018`, en `D:\Adam reports\switch\switch\23.6.0\` | 556,032 | `d8f51e62cff86186d9ab3a4f9c4921ad7cc4053eccabc17a1c974e12ee0835cb` |
| `main` | NSO extraído de `Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| `DHCP_FINAL_STATIC_ANALYSIS.md` | Fase 1 local: `D:\Adam reports\DHCP_Research\DHCP_FINAL_STATIC_ANALYSIS.md` | 24,063 | `e0dd122ad971cc8434e1b2052de71127abb407facefb8b0ef9433116e9fa75b6` |
| `README.md` | `Firmware_23.6.0`, documentación del conjunto extraído | 1,322 | `06c510059526e3633d1b351313a105f0639f6289f57bdbbf77039d354b678a35` |
| `NCA_METADATA.csv` | `Firmware_23.6.0`, inventario de NCA | 41,835 | `1afc1e35b007eebe1cb605a42270ca485fee9645b012ef3bb5282467f09936b7` |
| `EXTRACTION_MANIFEST.csv` | `Firmware_23.6.0`, registro de extracción | 12,767 | `0d93ff895e90d2dddf785853a6cf27d3306f34004f4e20448b90ea78d95c3f14` |
| `EXTRACTED_FILES_MANIFEST.csv` | `Firmware_23.6.0`, hashes de archivos extraídos | 5,977,932 | `72d5e79d7b0c823734e081e4e806cdd477406b06b9eacd1e36c69c582d03dd78` |

**VERIFIED —** El hash recalculado del NCA coincide con `NCA_METADATA.csv`; el hash recalculado de `main` coincide con `EXTRACTED_FILES_MANIFEST.csv` y Fase 1. La metadata identifica Program/ExeFS, title ID `0100000000000018`, y la extracción registra hactool exit 0.

**VERIFIED —** La ruta D:\project-zero-switch-mariko-main\reports\DHCP_FINAL_STATIC_ANALYSIS.md no existe en el checkout local revisado; para esta tarea se usó el informe local D:\Adam reports\DHCP_Research\DHCP_FINAL_STATIC_ANALYSIS.md, cuyo hash se indica arriba.

**VERIFIED —** En el encabezado NSO, `.data` comienza en VMA `0xe9000`, mide `0xbb88`, y BSS mide `0x12f478`. Por tanto, el fin de `.data`/inicio BSS es `0xf4b88` y el fin BSS es `0x224000`. Los hashes de segmento descomprimido que se cotejaron contra el encabezado NSO son: `.text` `d5199ca409cc8ac7312f53aff6cff93e76383aeefe913a518fb03fcffb0d1126`; `.rodata` `adec9ddafab6acd535cab950744ff032946c2c85876db9718b1cab08f7fbe3e7`; `.data` `205ce6ea129e3e5c26aca4132b0c43930e5af36b3f3c9f96d5becf7f0cd602e0`.

**UNKNOWN —** No se autenticó criptográficamente el NCA contra firmas Nintendo, ni se confirmó que proceda de firmware instalado en hardware retail. La presencia local y hashes autoconsistentes prueban identidad del archivo examinado, no su autenticidad.

## 3. Phase 1 Findings Relied Upon

| Hallazgo de Fase 1 | Estado tras cotejar con `main` |
|---|---|
| Parser BOOTP/DHCP candidato en LDN, argumentos de paquete/longitud en `x3`/`x4` y copiados a `x22`/`x23` | **VERIFIED** en `0xa88e8`–`0xa88ec`. La entrada real comienza en `0xa88c0`; `0xa88c4` es una instrucción del prólogo. |
| `packet_end = packet + packet_length` | **VERIFIED** en `0xa895c`–`0xa8960`: opciones empiezan en `x22+0xf0`; extremo exclusivo en `x22+x23`. |
| Carga de un byte de longitud antes de validar el cursor | **VERIFIED** en `0xa8ab8` antes de la comparación en `0xa8ac4`; ruta TLV ordinaria en `0xa8a9c` antes de `0xa8aa8`. |
| Caso mínimo informado | **VERIFIED como condición del parser, no como paquete probado en red:** `packet_length=0xf1` (241), encabezado/cookie válidos, y un único byte restante de opción `0x35` en offset `0xf0`. La carga de longitud ocurre en `packet+0xf1`. |
| Capacidad física del búfer | Fase 1 la dejó **UNKNOWN**; esta tarea la coteja contra el búfer real usado por el camino de recepción. |

El caso de Fase 1 no garantiza por sí solo que un frame con checksum Ethernet/IP/UDP válido alcance el parser. La prueba de límites aquí es estática y se aplica a los paquetes que sí pasan los filtros del binario.

## 4. Allocation Site and Capacity

### Sitio y tipo de almacenamiento

**VERIFIED —** La rutina que comienza en `.text` `0xa75c0` obtiene el destino de recepción mediante instrucciones PC-relative:

```asm
0xa7610  adrp  x0, #0x222000
0xa7614  add   x0, x0, #0xaf       ; VMA 0x2220af
0xa7618  mov   w1, wzr             ; byte de relleno = 0
0xa761c  mov   w2, #0x1000         ; 4096 bytes
0xa7644  bl    0xaa1d0             ; helper de relleno
```

El mismo puntero se vuelve a formar en `0xa76cc`–`0xa76d4` y se entrega como destino al wrapper de entrada en `0xa76dc`. La dirección correcta es `0x2220af` (`0x222000 + 0xaf`), no la concatenación `0x222000af`. Esta nota corrige la representación de dirección usada en el resumen anterior de Fase 2.

**VERIFIED —** `0xaa1d0` implementa un relleno por byte repetido: con `x0=0x2220af`, `x1=0` y `x2=0x1000`, sus stores cubren desde el primer byte hasta el último byte del rango de 4096 bytes. No es una llamada a allocator; la dirección es fija en el NSO.

**VERIFIED —** El rango solicitado por el código, `[0x2220af, 0x2230af)`, está completamente dentro del BSS declarado del NSO, `[0xf4b88, 0x224000)`. Quedan `0xf51` bytes entre el final de este rango de búfer y el final del BSS.

### Capacidad, alineación y fallos

| Propiedad | Hallazgo |
|---|---|
| Capacidad usada como búfer de entrada | **VERIFIED:** `0x1000` bytes; se limpia completo y el valor máximo pasado al wrapper de entrada se limita a 4096. |
| Clase de almacenamiento | **VERIFIED:** dirección fija dentro del BSS NSO; no es una reserva dinámica por datagrama. |
| Función/size de `malloc` o `new` | **VERIFIED:** no aparece una llamada de allocator en el tramo de recepción/parser analizado; la reserva aquí es estática. |
| Alineación | **VERIFIED:** el puntero termina en `0xaf` y no hay alineación explícita de allocator. El código usa byte stores/lecturas y carga el búfer. |
| Pool/allocator | **VERIFIED:** almacenamiento estático de imagen/BSS del módulo; no se identifica un heap pool para este búfer. |
| Fallo de asignación | No aplica a esta región estática. **VERIFIED:** el camino sí tiene ramas de error para el wrapper de control/entrada y para longitudes superiores a `0x1000` (`0xa7608`–`0xa760c`, `0xa7648`–`0xa7654`). |
| Límite del objeto C/C++ con símbolo de fuente | **UNKNOWN:** el binario no conserva símbolo ni fuente que nombre la variable. La capacidad operacional usada por el código y el contenedor BSS están verificados. |

## 5. Reception, Copying and Length Semantics

### Lector y límite de frame

**VERIFIED —** En `0xa75c0`, el código obtiene un handle desde `[x19+0x0c]` y llama a un wrapper de control `0x10ba0` con request `0x40044266`, puntero a un word local y tamaño 4 (`0xa75ec`–`0xa7604`). El valor recuperado se usa como longitud solicitada y se acepta para la siguiente llamada solo si `<=0x1000` (`0xa7648`–`0xa7650`). El nombre/semántica exacta de ese wrapper no está resuelto.

**VERIFIED —** El wrapper de entrada `0x109f0` recibe el handle, el búfer `0x2220af` y el tamaño acotado (`0xa76c8`–`0xa76dc`). El binario compara su resultado con campos del frame. **INFERRED:** es una operación de lectura de bytes; no se atribuye un nombre de API sin símbolos.

Después de esa llamada:

1. **VERIFIED:** halfword en `buffer+0x18` debe ser `0x1a` (`0xa76e8`–`0xa76f8`).
2. **VERIFIED:** dos words desde `buffer+0x10` deben coincidir (`0xa76fc`–`0xa770c`).
3. **VERIFIED:** el valor de longitud `frame_length` en `buffer+0x10`, más `0x1a`, debe coincidir con el número de bytes devuelto (`0xa7710`–`0xa7718`).
4. **VERIFIED:** `frame_length < 0x5dd`; por tanto, el máximo aceptado es `0x5dc` = 1500 bytes (`0xa771c`–`0xa7720`). El frame empieza en `buffer+0x1a`; el tamaño total recibido máximo para esta ruta es `0x5dc+0x1a=0x5f6` = 1526 bytes.
5. **VERIFIED:** el frame se procesa directamente desde `buffer+0x1a`; no se observa una copia a un objeto exacto al tamaño del datagrama (`0xa7888`–`0xa78ac`).

### Slices hasta el parser

**VERIFIED —** Las llamadas directas cortan el mismo búfer, sin una nueva reserva/copia identificada:

| Capa | Callsite → destino | Puntero y longitud pasados |
|---|---|---|
| Entrada → Ethernet | `0xa78ac → 0xa8070` | `x3=buffer+0x1a`, `x4=read_result−0x1a` |
| Ethernet → IPv4 | `0xa8160 → 0xa8210` | `x3=frame+0x0e`, `x4=frame_length−0x0e` |
| IPv4 → UDP | `0xa850c → 0xa8550` | `x3=ipv4+0x14`, `x4=ip_length−0x14` |
| UDP → DHCP/BOOTP | `0xa8850 → 0xa88c0` | `x3=udp_header+8`, `x4=udp_length−8` |

**VERIFIED —** La IPv4 debe tener IHL 5, total length igual al tamaño IP que se le entregó y protocolo UDP (`0xa82bc`–`0xa82d8`, checksum/IP checks `0xa82dc`–`0xa83ec`, protocol `0xa84d4`–`0xa84dc`). El handler UDP exige que el segmento disponible no sea menor al UDP Length, UDP Length > 7, payload no vacío y checksum UDP válido (`0xa86c8`–`0xa8788`). Luego coteja puertos iniciales 68→67 y llama al parser (`0xa87e4`–`0xa8850`).

**VERIFIED —** Como Ethernet frame length ≤1500, IPv4 header =20, Ethernet header=14, UDP header=8, y UDP Length ≤ payload IPv4, la longitud máxima entregada al parser es `1500−14−20−8=1458` (`0x5b2`) bytes. El parser empieza en `buffer+0x1a+0x0e+0x14+8 = buffer+0x44`.

**UNKNOWN —** Los símbolos de `0x10ba0`/`0x109f0` y el origen/creador del handle no están disponibles. El análisis sigue las direcciones, argumentos y límites que el código implementa; no afirma ejecución observada en una consola.

## 6. Bounds Arithmetic at the Read Site

### Lectura exacta

**VERIFIED —** La entrada del parser copia `x3→x22` y `x4→x23` (`0xa88e8`–`0xa88ec`). El parser hace:

```asm
0xa895c  add   x8, x22, #0xf0       ; inicio opciones
0xa8960  add   x9, x22, x23        ; end = packet + length
...
0xa8ab8  ldrb  w11, [x8]           ; byte de longitud de option 0x35
0xa8ac4  cmp   x8, x9              ; comparación posterior a la lectura
```

`ldrb` lee un byte no firmado. En el caso de Fase 1, `x23=0xf1`, y con código de opción `0x35` en `packet+0xf0`, el byte de longitud se carga desde `packet+0xf1`, igual al extremo lógico exclusivo.

### Comparación de extremos

Sea `B=0x2220af` el comienzo del búfer fijo. Con las capas Ethernet/IPv4/UDP ya verificadas:

- `packet = B + 0x44`.
- `parser_length = UDP_Length − 8`.
- `read_address = packet + parser_length = B + 0x44 + parser_length`.
- `buffer_end = B + 0x1000 = 0x2230af` (exclusivo).
- `read_address` máximo en paquetes que superan el límite de frame: `B + 0x5f6 = 0x2226a5`, que es menor que `buffer_end`.

| Variante | Payload/parser length | Tamaño Ethernet | Bytes recibidos con prefijo | Dirección leída fuera del payload | Offset respecto a `B` | Resultado físico respecto a 4 KiB |
|---|---:|---:|---:|---|---:|---|
| Caso mínimo Fase 1 | `0xf1` (241) | `0x11b` (283) | `0x135` (309) | `B+0x135 = 0x2221e4` | `0x135` | Dentro de `[B,B+0x1000)` |
| Máximo admitido | `0x5b2` (1458) | `0x5dc` (1500) | `0x5f6` (1526) | `B+0x5f6 = 0x2226a5` | `0x5f6` | Dentro de `[B,B+0x1000)` |

**VERIFIED —** En el caso mínimo, la lectura ocurre un byte después de los bytes recibidos/copied según la longitud UDP, pero está a offset `0x135`, dentro del scratch de 4096 bytes. En el máximo admitido, el read address puede coincidir con el fin de bytes recibidos, pero todavía está a offset `0x5f6`, no cerca del límite `0x1000` del scratch.

**VERIFIED —** Los lengths de frame/UDP se comparan o derivan en registros unsigned/32-bit según las instrucciones citadas; el campo UDP Length se carga como halfword y se convierte mediante `0x10b50`, y el payload se calcula restando 8 solo tras exigir UDP Length >7 (`0xa86c8`–`0xa8748`). La longitud de frame se resta por `0x1a` y sign-extends en `0xa7888`–`0xa7894`, pero el rango ya fue limitado a menos de `0x5dd`; no hay posibilidad de wrap/negativo en la rama que llama a Ethernet. La longitud del parser tiene máximo 1458 por las comprobaciones anteriores.

**UNKNOWN —** Esto no demuestra si existe un read beyond un subobjeto de fuente con tamaño distinto de 4096, porque no hay símbolos de fuente. Sí demuestra que el byte está dentro del rango de almacenamiento de 4096 bytes que este código trata como su búfer de entrada, y dentro del BSS del módulo.

## 7. Lifetime and Ownership

**VERIFIED —** El puntero es una dirección fija de BSS, no una reserva heap por paquete. Se limpia antes del uso y se reutiliza para la lectura/procesamiento de entrada. No hay `free/delete` asociado a este búfer en la ruta estática examinada; la región dura durante la vida del módulo/proceso y deja de existir al descargarlo.

**VERIFIED —** El búfer de 4 KiB termina en VMA `0x2230af`, todavía antes del fin del BSS `0x224000`. La lectura fuera del límite de protocolo no cruza al objeto o región posterior a esos 4096 bytes en ninguna longitud admitida por el filtro de 1500 bytes.

**UNKNOWN —** El nombre de variable, propietario C++ y estructura fuente que contiene el búfer no se recuperaron. Tampoco se determinó la página física de RAM ni la política del loader en un dispositivo retail; VMA/BSS son evidencia estática de imagen, no una observación runtime.

## 8. Counter-Evidence and Alternative Explanations

1. **VERIFIED —** El parser carece de un check local `cursor < end` antes de la carga del byte de longitud; esto sostiene el OOB lógico de paquete.
2. **VERIFIED —** La ruta upstream limita a 1500 el Ethernet frame, mientras el búfer de entrada tiene 4096 bytes. La lectura más allá del datagrama no se acerca al extremo del búfer físico usado por el binario.
3. **VERIFIED —** El NSO BSS declara un rango mayor que el scratch, y el scratch entero cabe en él. Por tanto, tampoco se observa que el byte cruce el límite de la región BSS declarada.
4. **INFERRED —** Si el wrapper `0x109f0` respeta el tamaño solicitado como una operación de lectura acotada, los bytes después del número real de bytes leídos permanecen en el valor cero colocado previamente por `0xaa1d0`. No se afirma el valor runtime porque el símbolo/semántica exacta del wrapper no se recuperó.
5. **UNKNOWN —** El caso mínimo de Fase 1 puede fallar checksums o filtros previos si se construye sin completar las cabeceras. La comparación física se hizo para su estructura ideal ya aceptada por la ruta, y también para el máximo genérico que puede superar las cotas internas.
6. **UNKNOWN —** Firma/autenticidad retail y comportamiento de runtime no fueron establecidos. Esto limita la atribución a retail, pero no cambia el cálculo estático de offsets del artefacto examinado.
7. **VERIFIED —** No se hizo harness host-side ni prueba de red; ninguna observación sintética se presenta como prueba del firmware.

## 9. Missing Artifacts

- Símbolos, DWARF o fuente correspondiente que nombre el objeto `0x2220af` y especifique su tipo/declaración exacta.
- Implementación/símbolos para identificar con certeza las APIs detrás de `0x10ba0` y `0x109f0`, y confirmar semántica de consulta/lectura parcial/truncamiento.
- Firma NCA verificada y procedencia autenticada del conjunto 23.6.0; la colección local sólo acredita su propia identidad/hash y registro de extracción.
- Readback retail o evidencia runtime que confirme mapeo del NSO y comportamiento del lector en hardware concreto.

## 10. Unresolved Questions

1. ¿Qué símbolo/clase fuente posee la región estática de 4096 bytes en `0x2220af`?
2. ¿Los wrappers de control/entrada tienen exactamente la semántica inferida de tamaño y lectura, o realizan alguna copia/transformación no visible en la interfaz de llamada?
3. ¿La región BSS se carga con las mismas direcciones/atributos en retail HOS 23.6.0? El binario por sí solo no prueba la instalación o firma retail.
4. ¿El caso de Fase 1 puede superar simultáneamente filtros de puerto y checksums en una entrada real? Eso afecta reachability, no la comparación de límites de este informe.
5. ¿Hay otra copia/versión de la rutina fuera del `main` LDN examinado? No se usó otro firmware/binario para sustituir el objetivo.

## 11. Final Conclusion

### **WITHIN_ALLOCATION**

**VERIFIED —** El parser lee un byte fuera del límite lógico del payload DHCP/UDP en el caso informado por Fase 1. Sin embargo, el puntero de paquete comienza en `buffer+0x44`, el scratch de recepción usado por el binario tiene 4096 bytes, y el camino de entrada limita el frame a 1500 bytes. Por tanto, el byte más lejano que puede leer esta cadena se encuentra a offset `0x5f6` desde el inicio del scratch, dentro del rango de 4096 bytes y del BSS NSO declarado.

**Veredicto:** **WITHIN_ALLOCATION** para la lectura que se analizó en el camino LDN 23.6.0. Esto refuta que ese byte cruce el límite del búfer estático de recepción, pero no elimina el OOB lógico respecto al datagrama. No demuestra impacto runtime, explotación, code execution ni jailbreak; tampoco autentica el binario como NCA retail firmado.

### Reproducibilidad

1. Recalcular hashes de `main`, NCA y Fase 1 indicados en la sección 2.
2. Leer los campos NSO de `.data` y BSS; verificar BSS `[0xf4b88,0x224000)` y hashes de segmentos.
3. Desensamblar ARM64 con VMA base 0; verificar `0xa7610`–`0xa7650`, `0xa76c8`–`0xa7720`, `0xa7888`–`0xa78ac`, `0xa8120`–`0xa8160`, `0xa84d4`–`0xa8850`, `0xa88e8`–`0xa8960` y `0xa8ab8`–`0xa8ac4`.
4. Confirmar la composición de punteros `buffer=0x2220af`, `packet=buffer+0x44`, el límite Ethernet `<0x5dd` y que `buffer+0x5f6 < buffer+0x1000`.


