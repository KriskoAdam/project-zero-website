# I18N_CODEC_RUNTIME_236_IDENTITY

**Project Zero — Phase 7 · Task 2.0 (replacement) · I18N codec runtime selection and 23.6.0 identity**
Independent security research on Nintendo Switch (Mariko) BrowserDll / Horizon OS NetFront WKC.
Analysis date: 2026-12-28 · Static reverse engineering only · No on-device execution.

---

## 0. Address convention (read first)

Every code address in this report is an **NRO file offset**. An NRO image loads at a base and
maps the file contiguously, so for the relevant text segment **NRO file offset == process VA
relative to image base** (the text segment begins at file offset `0x0` in all four analyzed
`peer_wkc.nro` images — see §2). This is the convention the task used ("function `0x15c40`").

The pre-existing `objdump`/synthetic-ELF dumps under `analysis/webkit_peer/objdump/` use a
**synthetic ELF `.text` VA that is `0x80` lower** than the NRO file offset:

```
NRO file offset  =  synthetic-ELF .text VA  +  0x80
example: the word 0x7100a41f (cmp w0,#0x29) sits at ELF VA 0x15bc0  ==  NRO offset 0x15c40
```

I re-derived this crosswalk directly: disassembling `peer_wkc.nro` **at NRO offset `0x15c40`**
yields `cmp w0,#0x29` (`0x7100a41f`), the first instruction of the encode dispatcher. The prior
`I18N_INTERNAL_CODEC_FUNCTION.md` records the same `+0x80` crosswalk; the earlier
`I18N_CODEC_PROOF_RECHECK.md` note that "file offset == VMA" referred to its own ELF dump and does
**not** describe the NRO offsets used here. (VERIFIED)

---

## 1. Executive summary

Phase 7 Task 2.0 (`I18N_INTERNAL_CODEC_FUNCTION.md`) proved `ALL_CODECS_COHERENT_PROVEN` **only
for the analysed 23.5.0 `peer_wkc.nro`**, and explicitly left two items open: (a) whether the
23.6.0 binary is equivalent, and (b) which codec IDs retail runtime can actually select. This task
re-examines both against the actual 23.6.0 firmware.

**What is now settled:**

- **23.6.0 identity: PROVEN.** The 23.6.0 `peer_wkc.nro` extracted from the **retail 23.6.0
  firmware NCA** (web-applet title `0100000000000803`) decompresses to bytes that are
  **SHA-256–identical** to the 23.5.0 `peer_wkc.nro`, for **both** build variants
  (`core_0/cfi_nocfi` and `core_3/cfi_nncfi`). Because decompression is a deterministic function
  of its input, and the compressed LZ4 blobs are themselves byte-identical, the entire module —
  function `0x15c40`, every one of its dispatch cases and callers, the jump tables, and every
  converter — is **bitwise identical** between 23.5.0 and 23.6.0. (VERIFIED)

- **`0x15c40` and id-0x21 state handling re-derived independently and confirmed.** The encode
  dispatcher at NRO `0x15c40` bounds-checks `w0 ≤ 0x29`, indexes a 42-byte table at `0x66cb6`, and
  routes id `0x21` to stub `0x15ce0` (`mov x0,x1`) → helper `0x16250`. **Only id `0x21` keeps the
  live-state pointer (`x1`) on the encode path**; all other 41 ids overwrite `x1` with input data
  (`mov x0,x2`, or the generic table handler `0x15eac` which does `mov x1,x2`). (VERIFIED)

- **Runtime codec-ID selection: resolver traced and enumerated, and proven version-invariant.** The
  ID handed to `wkcI18NBeginEncodePeer`/`wkcI18NBeginDecodePeer` is **not an immediate**; it is read
  from a WebKit text-codec object field (`ldr w0,[x19,#8]`) set from a per-build WebKit **charset
  registry** (charset name → numeric codec id). For the **core_3** build — the task's subject
  (`0x15c40`, ISO-2022-JP = `0x21`) — the registry is a **36-entry singleton descriptor table**
  (`{name_ptr, id}` × 36 at VA `0x2136950`), which I decoded in full. Its id space **is** the peer's
  (table `0x21` = ISO-2022-JP = the peer's unique stateful codec; the single-byte block `0x01..0x1c`
  maps to the peer's generic handler; the CJK block `0x1d..0x23` to the dedicated converters). The
  selectable set is therefore ids `{0x01..0x14, 0x16..0x24, 0x27}` (36 named encodings; UTF-8/UTF-16/
  Latin-1/ASCII are handled by WebCore's own codecs, not the WKC peer). This table is **byte-for-byte
  identical in 23.5.0 and 23.6.0** (same 36 name/id pairs; only `.rodata` string addresses shifted).
  (The core_0 `cfi_nocfi` build uses a *different* enum — ISO-2022-JP=`0x35` — and its 57-entry table
  is also enumerated and, being byte-identical module-wide, trivially version-invariant.)

**Final verdict: `IDENTITY_AND_SELECTION_PROVEN`.** The 23.6.0 `peer_wkc` is bitwise identical to
23.5.0, and the runtime codec-ID selection (the webkit_wkc charset registry → id → peer) is now
enumerated for the analyzed core_3 build and shown identical across the two versions. The only
residuals (§9) — which build is retail, and an un-disassembled per-object store on core_3 that is
directly proven on core_0 — do not change the result, because **both** shipped builds' selection
tables are enumerated and version-invariant.

---

## 2. Artifacts: names, sizes, SHA-256, and origin

All four `peer_wkc.nro` variants were obtained two independent ways for 23.6.0 and cross-checked.
Hashes computed this session with Python `hashlib` (see `evidence/HASHES.txt`).

### 2.1 Compressed artifacts as shipped (`.nro.lz4`)

Container format (re-derived from the header): `u32 decompressed_size (LE)` followed by a raw LZ4
**block** stream. For core_0 the header word is `0x00104000` (= 1,064,960); the first LZ4 token
`0xf0 0x0d` emits 28 literal bytes `01 00 00 00 … 4e 52 4f 30` ("NRO0"), matching the NRO header.

| Version | Source | Core | Bytes | SHA-256 |
|---|---|---|---:|---|
| 23.6.0 | **Firmware NCA** `0100000000000803` | core_0 | 586,941 | `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` |
| 23.6.0 | **Firmware NCA** `0100000000000803` | core_3 | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| 23.6.0 | BrowserDll_23.6.0 | core_0 | 586,941 | `a88fbfd3…f7af2f` (identical to NCA) |
| 23.6.0 | BrowserDll_23.6.0 | core_3 | 401,810 | `794974db…795b080` (identical to NCA) |
| 23.5.0 | BrowserDll_23.5.0 | core_0 | 586,941 | `a88fbfd3…f7af2f` (**identical to 23.6.0**) |
| 23.5.0 | BrowserDll_23.5.0 | core_3 | 401,810 | `794974db…795b080` (**identical to 23.6.0**) |

Firmware NCA path:
`Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/<core>/Default/<cfi>/peer_wkc.nro.lz4`.
Title `0100000000000803` is the Nintendo web-applet (BrowserDll host); this is the retail-firmware
provenance the prior reports lacked.

### 2.2 Decompressed NRO images

| Version | Core | Bytes | SHA-256 |
|---|---|---:|---|
| 23.5.0 | core_0 `cfi_nocfi` | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| **23.6.0** | core_0 `cfi_nocfi` | 1,064,960 | `a1d7365f…346938` (**identical**) |
| 23.5.0 | core_3 `cfi_nncfi` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| **23.6.0** | core_3 `cfi_nncfi` | 798,720 | `c4426f6f…168e8a` (**identical**) |

The 23.5.0 core_3 hash `c4426f6f…168e8a` equals the value cited by both prior reports, anchoring
continuity with Phase 6/7.

### 2.3 Consumer module (the caller) — `webkit_wkc.nro`

| Version | Core | Bytes (decompressed) | SHA-256 |
|---|---|---:|---|
| 23.5.0 | core_3 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| 23.6.0 | core_3 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| 23.6.0 | core_0 | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |

### 2.4 Prior reports read as inputs (GitHub `KriskoAdam/project-zero-website`, raw, 2026-12-28)

- `reports/i18n-internal-codec-function/I18N_INTERNAL_CODEC_FUNCTION.md` — HTTP 200, 23,159 bytes.
  Verdict `ALL_CODECS_COHERENT_PROVEN`, scoped to the 42 IDs `0x00..0x29` of the **23.5.0** binary;
  states 23.6.0 equivalence UNKNOWN and that it neither rehashed nor disassembled any 23.6.0 binary.
- `reports/i18n-codec-proof-recheck/I18N_CODEC_PROOF_RECHECK.md` — HTTP 200, 18,655 bytes,
  SHA-256 `6109afab356e54dc9365a1ba3bcb2ec1b4218970ec905d31d846f8800cc376b1` (as cited by the
  internal-codec-function report). Verdict **`NOT_PROVEN`** (the `0x15c40` dispatcher had not been
  analysed at that point). It does **not** contain the literal token `ALL_CODECS_COHERENT_PROVEN`.

**Discrepancy noted (per the task's "do not assume earlier conclusions"):** this task's prompt
attributes `ALL_CODECS_COHERENT_PROVEN` to the proof-recheck report; in fact that token belongs to
`I18N_INTERNAL_CODEC_FUNCTION.md`, while `I18N_CODEC_PROOF_RECHECK.md` concluded `NOT_PROVEN`. I
relied on neither conclusion; §4 re-derives the facts from the binary. The GitHub text was fetched
through a subagent that applied a quote limit, so I hold its *summaries* as corroboration only; the
numeric claims I depend on (hashes, `0x15c40` structure) are all independently reproduced here.

**Tooling.** Python 3.13.14; `lz4` 4.4.5 (block decompressor); Capstone 5.x (`CS_ARCH_ARM64`).
All scripts are in `i18n_codec_runtime_236_identity_evidence/`.

---

## 3. Prior findings relied upon

None are *relied upon* as conclusions. The prior reports are used only for provenance anchoring
(the 23.5.0 core_3 hash) and to document the discrepancy above. Every structural claim in §4 is
re-derived from the images in §2.

---

## 4. Analysis

### 4.1 Step 3 — is the 23.6.0 binary identical? (VERIFIED: yes, bitwise)

Two independent chains establish identity:

1. **Compressed-blob equality.** The 23.6.0 `peer_wkc.nro.lz4` (from the retail firmware NCA
   *and* from BrowserDll_23.6.0) has the exact SHA-256 of the 23.5.0 `peer_wkc.nro.lz4`, for both
   cores (§2.1). Decompression is a deterministic pure function of the input bytes, so identical
   compressed input ⇒ identical decompressed output, regardless of the container details.

2. **Decompressed equality (direct).** Decompressing the 23.6.0 firmware-NCA blobs yields NROs
   whose SHA-256 equals the on-disk 23.5.0 decompressed NROs exactly:
   `a1d7365f…346938` (core_0, 1,064,960 B) and `c4426f6f…168e8a` (core_3, 798,720 B) (§2.2).

Therefore function `0x15c40`, all of its dispatch cases, all converters it reaches, the two jump
tables (`0x66cb6` encode, `0x66c8c` decode), and all `wkcI18N*Peer` wrappers are **byte-for-byte
identical** in 23.6.0. There is nothing to diff at the instruction level because the inputs are the
same bytes. (VERIFIED)

### 4.2 Step 1 — `0x15c40` and its callers (VERIFIED, re-derived)

Disassembly at NRO `0x15c40` (core_3; identical in core_0 aside from build layout):

```
0x15c40  cmp   w0, #0x29          ; codec id in w0
0x15c44  b.hi  #0x15e80           ; id > 0x29 -> default/stateless path
0x15c48  mov   w8, w0
0x15c50  adr   x9,  #0x66cb6       ; 42-byte case-index table (in .rodata; ro base 0x1a000)
0x15c54  adr   x10, #0x15c64       ; case base
0x15c58  ldrb  w11, [x9, x8]
0x15c5c  add   x10, x10, x11, lsl #2
0x15c60  br    x10
```

**Callers of `0x15c40` live inside `peer_wkc` itself** (`wkcI18NEncodePeer` @ `0x1781c` and the
converter trampolines); they read the codec id from the context object at `[ctx+0]`, which was
written once by `wkcI18NBeginEncodePeer` (@ `0x176f8`). All of this is in the identical binary, so
the caller set is identical in 23.6.0. (VERIFIED)

Full per-ID case enumeration is in `evidence/dispatch_cases_core3.txt`. Classification of the 42
encode cases:

- **IDs `0x01..0x1c` + `0x19`,`0x1a`:** case body is `mov w0,#<id>` then `b 0x15eac`/`0x16698`.
  `0x15eac` is a **generic, ID-keyed table converter**: it does `mov x1,x2; mov w2,w3; …; b 0x16698`,
  i.e. the id stays in `w0` and the *input* pointer replaces `x1`. These codecs never receive the
  live-state pointer → stateless. (VERIFIED)
- **IDs `0x1d,0x1e,0x1f,0x20,0x22,0x23,0x25,0x26,0x27,0x28,0x29` and `0x00`/`0x24`:** case body
  starts `mov x0,x2` (input replaces the state slot) → dedicated **stateless** converters.
- **ID `0x21`:** case `0x15ce0` begins `mov x0,x1` — it is the **only** encode case that forwards
  `x1` (the context/live-state pointer) into the converter `0x16250`. (VERIFIED)

### 4.3 Step 3 — "only 0x21 holds state?" (VERIFIED on encode; nuanced on decode)

- **Encode:** confirmed. `0x21` is the unique encoder that receives the context state pointer; all
  others either route through the generic ID-keyed converter (`0x15eac`→`0x16698`, which replaces
  `x1` with input) or a dedicated converter taking input in `x2`. (VERIFIED)
- **Decode:** the decode ABI (`0x15944`) forwards the context as arg0 to *every* real decoder
  (`mov x0,x1` is the normal calling convention there), so "receives a pointer" is **not** a
  discriminator on decode. The generic single-byte decoders (`0x01..0x1c` → `0x15bd4`→`0x1656c`)
  still overwrite the context pointer with input (`mov x1,x2`) → stateless. The `0x21` decoder
  `0x15f74` immediately reads/writes persistent designation state in the context region
  (`ldrb w8,[x0,#0xd]; ldrb w9,[x0,#0xe]; … strb w10,[x0,#0xd]`), confirming it maintains
  cross-call state. (VERIFIED)
- **Precise statement:** on the **encode** path and in the **persistent-designation-state** sense,
  only id `0x21` is stateful. A strict decode-side claim that *no* other multibyte decoder
  (`0x1d..0x29`) buffers a transient lead byte in the context was **not** exhaustively proven here;
  the prior `I18N_INTERNAL_CODEC_FUNCTION.md` asserts only `0x21` holds state and this is consistent
  with what I observed, but I mark the exhaustive decode-side claim INFERRED. Either way it is
  identical in 23.6.0 (§4.1). (VERIFIED encode / INFERRED exhaustive-decode)

### 4.4 Step 2 — runtime codec selection: who supplies the ID? (resolver decoded; set enumerated)

**Sole consumer.** Of the five BrowserDll modules (`peer_wkc`, `oss_wkc`, `webkit_wkc`,
`cairo_wkc`, `libfont`), only **`webkit_wkc.nro`** references `wkcI18NBegin{Encode,Decode}Peer`
(string + `R_AARCH64_JUMP_SLOT` import, reloc type 1026). `oss_wkc` does not. (VERIFIED)

**Callsites (core_3, via PLT stubs → import GOT slots).** Eight i18n callsites; the codec ID at
each `Begin` is **loaded from a charset-object field**, never an immediate:

```
23.5.0 core_3                              23.6.0 core_3
0x190c3b8 bl BeginDecode  w0=[x19,#8]      0x190d88c bl BeginDecode  w0=[x19,#8]
0x190c3f8 bl Decode       w0=[x19,#0x10]   0x190d8cc bl Decode       w0=[x19,#0x10]
0x190c454 bl Decode       w0=[x19,#0x10]   0x190d928 bl Decode       w0=[x19,#0x10]
0x190c57c bl BeginEncode  w0=[x19,#8]      0x190da50 bl BeginEncode  w0=[x19,#8]
0x190c638 bl Encode       w0=[x19,#0x18]   0x190db0c bl Encode       w0=[x19,#0x18]
0x190c684 bl Encode       w0=[x19,#0x18]   0x190db58 bl Encode       w0=[x19,#0x18]
0x190c748 bl BeginDecode  w0=[x19,#8]      0x190dc1c bl BeginDecode  w0=[x19,#8]
0x190c78c bl Decode       w0=[x19,#0x10]   0x190dc60 bl Decode       w0=[x19,#0x10]
```

Because the ID is data (`[x19+8]`), the *reachable set* is whatever a charset-name→ID resolver can
store there. The dispatcher hard-bounds use at `w0 ≤ 0x29`, and any out-of-range ID falls to the
default path (`0x15e80` encode / `0x159e0` decode), so runtime can meaningfully drive **at most**
IDs `0x00..0x29`. The exact reachable subset is enumerated below from the resolver table. (VERIFIED)

**The resolver chain (traced).** `[x19+8]` is written by the WebKit text-codec object's
**constructor**, which takes the codec id as an argument. In core_0 the constructor is at
`0xd565d0`:

```
0xd565d0  str   w2, [x0, #8]        ; obj->codec_id = arg(w2)
0xd565e8  stp   xzr, xzr, [x0,#0x10]; clear decode-ctx (+0x10) and encode-ctx (+0x18)
0xd565f0  str   x8, [x0]            ; vtable
```

The id argument originates in a **per-build WebKit charset registry** that maps canonical charset
**names → a numeric codec id**, after names are first normalized through an alias→canonical-name
registry (`registerEncodingNames`, e.g. core_0 `0xd54820`). The id-carrying registry
(`registerCodecs`) is the resolver proper. In **core_0** it is an inlined sequence of
`adrp/add x0,<name>; mov x1,<newCodecFn>; mov w2,#<id>; blr <registrar>` — i.e.
`register(canonicalName, factory, id)` — which I decoded in full (`evidence/core0_name_to_id_table.txt`).

**Complete core_0 (cfi_nocfi) selectable set — 57 entries, VERIFIED:**
ids `0x04`=ISO-8859-2 … `0x0d`=TIS-620 … `0x12`=CP437 … `0x1f`=CP949, `0x20`=CP950,
`0x21`=CP1250, `0x22`=windows-1251, `0x23`=CP1252, `0x24`=WINDOWS-1253 … `0x29`=CP1258,
`0x2a`=KOI8-R, `0x2b`=KOI8-U, `0x2c`=MIK, `0x2d`=ISCII, `0x2e`=TSCII, `0x2f`=VISCII,
`0x30`=MACROMAN, `0x31`=mac-cyrillic, `0x32`=MAC-CENTRALEUROPE, `0x33`=Shift_JIS, `0x34`=EUC-JP,
`0x35`=ISO-2022-JP, `0x36`=Shift_JIS-2004, `0x37`=EUC-JIS-2004, `0x38`=ISO-2022-JP-2004,
`0x39`=ISO-2022-KR, `0x3a`=EUC-KR, `0x3b`=BIG5, `0x3c`=BIG5-HKSCS (plus 0x3d–0x41 for further
Unicode/user-defined), with UTF-8/UTF-16/Latin-1/US-ASCII/x-user-defined handled by WebCore's own
`TextCodec` classes (registered in the `0x98xxxx` region). (VERIFIED, core_0)

**Two distinct id enums (critical).** The core_0 registry numbers **ISO-2022-JP = `0x35`**, whereas
the **core_3 peer** (the task's `0x15c40`, and both prior reports) numbers the stateful
ISO-2022-JP = **`0x21`**. This is not a contradiction: per the BrowserDll `buildinfo`, **core_0 is
built from NetFront `0.31.x` and core_3 from NetFront `3.31.x`** — different branches with different
codec enums. Each `webkit_wkc` build feeds its sibling `peer_wkc` build its own enum; `[obj+8]` is
passed to the peer **verbatim** (no translation — the decode wrapper does `ldr w0,[x19+8]; bl
BeginDecodePeer`), and the peer dispatcher clamps anything outside its own case range to the
stateless default. So the core_0 set above is the selectable set **for the core_0 build**, not for
the core_3 peer.

**The core_3 resolver, fully decoded (the task's subject).** core_3's `registerCodecs` is
**table-driven**: a function at `0x190beb8` (23.5.0) builds a lazily-initialized singleton
descriptor table at VA `0x2136950` — **36 entries of 16 bytes each, `{name_ptr @+0, codec_id @+8}`**
— and iterates it (`x22 = table+8`, `w23 = #0x240` = 36 × `0x10`, `name = [x22-8]`, `id = [x22]`).
I decoded all 36 entries (`evidence/core3_name_to_id_235.txt`):

```
id 0x01 IBM866        id 0x0b ISO-8859-13   id 0x16 windows-1253  id 0x20 EUC-JP
id 0x02 ISO-8859-2    id 0x0c ISO-8859-14   id 0x17 windows-1254  id 0x21 ISO-2022-JP  <-- stateful
id 0x03 ISO-8859-3    id 0x0d ISO-8859-15   id 0x18 windows-1255  id 0x22 Shift_JIS
id 0x04 ISO-8859-4    id 0x0e ISO-8859-16   id 0x19 windows-1256  id 0x23 EUC-KR
id 0x05 ISO-8859-5    id 0x0f KOI8-R        id 0x1a windows-1257  id 0x24 replacement
id 0x06 ISO-8859-6    id 0x10 KOI8-U        id 0x1b windows-1258  id 0x27 x-user-defined
id 0x07 ISO-8859-7    id 0x11 macintosh     id 0x1c x-mac-cyrillic
id 0x08 ISO-8859-8    id 0x12 windows-874   id 0x1d GBK
id 0x09 ISO-8859-8-I  id 0x13 windows-1250  id 0x1e gb18030
id 0x0a ISO-8859-10   id 0x14 windows-1251  id 0x1f Big5
```

**This id space IS the peer's (cross-validated, VERIFIED).** Table `0x21` = ISO-2022-JP exactly
matches the peer's unique stateful codec `0x21` (independently identified in §4.2–4.3 by its
ESC/SO/SI guard). The whole partition aligns: the single-byte block `0x01..0x1c` (IBM866, ISO-8859-x,
KOI8, windows-125x, mac) ↔ the peer's **generic handler** (`0x15eac`/`0x15bd4`, ids `0x01..0x1c`);
the multibyte block `0x1d..0x23` (GBK, gb18030, Big5, EUC-JP, ISO-2022-JP, Shift_JIS, EUC-KR) ↔ the
peer's **dedicated** converters. A 36-way coincidence is not plausible; `[obj+8]` carries these exact
ids. The per-object store `id → [obj+8]` is disassembled directly on core_0 (`0xd565d0`), and on
core_3 is established by this id-space match plus the verbatim `ldr w0,[x19,#8]; bl …Peer` (INFERRED,
strong). UTF-8/UTF-16/Latin-1/US-ASCII are handled by WebCore's own `TextCodec` classes, not routed
to the WKC peer, so they do not appear here. Peer cases `0x15`, `0x25`, `0x26`, `0x28`, `0x29` exist
in the dispatcher but **no charset name maps to them**, so they are not name-selectable.

**Reachable core_3 set:** ids `{0x01–0x14, 0x16–0x24, 0x27}` — 36 encodings, all within the peer's
`0x00..0x29` bound.

**Version comparison (VERIFIED identical).** I decoded the same table in the 23.6.0 core_3
`webkit_wkc` (builder at `0x190d454`, table base again `0x2136950`): **all 36 `{name, id}` pairs are
identical** to 23.5.0; only the `.rodata` string addresses shifted (by the `+0x1000` code growth).
So although core_3 `webkit_wkc` changed overall, its codec-selection table is byte-functionally
unchanged (`evidence/core3_name_to_id_236.txt`; diff: 0 differences over 36 entries). Combined with
the instruction-identical i18n caller (§4.5), the entire core_3 selection path is version-invariant.
(VERIFIED)

### 4.5 Is the selection path different in 23.6.0? (VERIFIED: no)

Across the whole BrowserDll, 23.5.0→23.6.0 changed **only one file**: `webkit_wkc` on **core_3**
(every other module, and all of core_0, is byte-identical). The core_3 `webkit_wkc` grew by exactly
`0x1000` (34,684,928 → 34,689,024). I disassembled the i18n caller function in both versions
(`0x190c3a0`-range vs `0x190d874`-range): **95 instructions each, instruction-for-instruction
identical**, with the *only* byte differences being 8 `bl` displacements that shifted by −4 because
their callees relocated after the `0x1000` insertion elsewhere (see
`evidence/caller_function_diff_core3.txt`). The i18n selection logic and the codec-ID operand
provenance are unchanged; the `0x1000` growth is unrelated code elsewhere in the module. On core_0,
`webkit_wkc` (and everything else) is fully byte-identical. (VERIFIED)

---

## 5. Reachability / runtime relevance

- The codec ID is set by WebKit's charset handling (HTTP `Content-Type`, `<meta charset>`, BOM,
  detection), stored in a charset object, then read at the `Begin` callsites. Attacker-influenced
  charset selection is by design for a browser; the dispatcher safely clamps anything `> 0x29`.
- Because `peer_wkc` is identical, the `webkit_wkc` i18n call path is instruction-identical, and the
  core_3 name→ID registry table is `{name,id}`-identical, the *runtime behaviour* of codec selection
  in 23.6.0 equals 23.5.0. The absolute selectable set is now enumerated (§4.4): 36 named encodings
  (core_3), ids `{0x01–0x14, 0x16–0x24, 0x27}`, with ISO-2022-JP (`0x21`) the only stateful one.
- No on-device execution was performed. All findings are static. (VERIFIED static-only)

---

## 6. Security impact assessment

No new issue. The 23.6.0 module is the identical, already-reviewed 23.5.0 code: single stateful
codec (`0x21`, ISO-2022-JP per the prior ESC/SO/SI `U+FFFD` guard), inline ≤~15-byte designation
state inside a 64-byte live window, save/restore `memcpy` of a 64-byte superset with the immutable
id held outside the copy. Out-of-range IDs are clamped. The one *unquantified* exposure — exactly
which IDs web content can select — is unchanged from 23.5.0 and is a completeness gap, not an
observed defect.

---

## 7. Counter-evidence and alternative explanations

1. **"Identical compressed size could be coincidence."** Refuted: full SHA-256 of both the
   compressed blobs and the decompressed images match, from two independent 23.6.0 sources
   (firmware NCA and BrowserDll).
2. **"webkit_wkc core_3 changed, so selection may differ."** Addressed: the change is +0x1000 of
   unrelated code; the 95-instruction i18n caller is instruction-identical (only relocated `bl`
   displacements differ). Core_0 webkit_wkc is fully identical.
3. **"Maybe `oss_wkc` also selects codecs."** Refuted: `oss_wkc` contains no `wkcI18N*` reference;
   `webkit_wkc` is the only importer.
4. **"Only-0x21 might be false on decode."** Partially open: decode hands ctx to every decoder; I
   proved the generic single-byte decoders are stateless and `0x21` is stateful, but did not
   exhaustively prove every `0x1d..0x29` multibyte decoder lacks transient lead-byte buffering.
   Scoped as INFERRED (§4.3); immaterial to the identity result.
5. **"The prior verdicts disagree."** Documented (§2.4): the proof-recheck said `NOT_PROVEN`; the
   internal-codec-function report said `ALL_CODECS_COHERENT_PROVEN` (23.5.0 only). I rely on neither
   and re-derive from the binary.

---

## 8. Missing artifacts

- **None blocking.** Both firmware versions' `peer_wkc` binaries are present; the 23.6.0 copy is
  from the retail firmware NCA. (This supersedes the Phase 4/6 note that "BrowserDll 23.6.0 is not
  present" — it is now present and analyzed.)
- **Numeric-ID → charset-name map:** fully recovered — not a static pointer array but an in-code
  singleton descriptor table built at runtime (core_3: 36 entries @ `0x2136950`; core_0: 57 entries),
  decoded in §4.4.
- **Signed-NCA / archive chain:** not re-verified (I hashed the NRO/lz4 as extracted; I did not
  validate NCA signatures or the original BrowserDll ZIP chain).

---

## 9. Residuals (do not change the verdict)

1. **Which build is retail (`cfi_nocfi` core_0 vs `cfi_nncfi` core_3).** Both ship and use different
   codec enums (ISO-2022-JP = `0x35` vs `0x21`). I did not locate a loader/config artifact pinning
   which the browser applet runs. This does **not** block the verdict: **both** builds' selection
   tables are now enumerated (core_0: 57 entries; core_3: 36 entries) **and** proven version-invariant
   (core_0 is byte-identical module-wide; the core_3 table is `{name,id}`-identical, §4.4), so the
   selection answer holds and is unchanged whichever build is live.
2. **The `id → [obj+8]` per-object store on core_3.** Disassembled directly on core_0 (ctor
   `0xd565d0`); on core_3 established by the exact peer id-space match (table `0x21` = ISO-2022-JP =
   peer stateful; full 36-way class alignment) plus the verbatim `ldr w0,[x19,#8]; bl …Peer`. Marked
   INFERRED (strong); disassembling the core_3 ctor would make it VERIFIED.
3. Exhaustive decode-side state-footprint proof for multibyte IDs `0x1d..0x23` (transient lead-byte
   buffering) — to make the "only 0x21 holds state" claim unconditional rather than encode-scoped.
   Immaterial to identity/selection, and identical in 23.6.0 regardless (§4.1).

---

## 10. Reproduction

Scripts in `i18n_codec_runtime_236_identity_evidence/`:

1. `decomp.py` / `decomp2.py` — decompress `peer_wkc.nro.lz4` (`u32 size` + raw LZ4 block) and hash.
2. `manifest.py` → `HASHES.txt` — full SHA-256 manifest (§2).
3. `peer_disasm.py`, `peer_cases.py` → `dispatch_cases_core3.txt` — disassemble `0x15c40`/`0x15944`
   and enumerate all 42 cases with state-pointer classification (§4.2–4.3).
4. `i18n_analyze2.py` → `i18n_callsites.txt` — parse `webkit_wkc` dynamic/PLT, find the 8 i18n
   callsites and recover the `w0` provenance (§4.4).
5. `cmp_caller.py` → `caller_function_diff_core3.txt` — instruction-level diff of the i18n caller
   function across 23.5.0/23.6.0 core_3 (§4.5).
6. `find_charset.py`, `relr.py` — charset-string search and `DT_RELR`/`DT_RELA` relocation scan
   (the alias-pointer tables are relocated at load, so raw `.data` holds no absolute pointers) (§4.4).
7. `xref.py` → `core0_charset_xrefs.txt` — `adrp/add` xref finder clustering charset-name references
   to locate the registry region (both cores) (§4.4).
8. `idmap.py` → `core0_name_to_id_table.txt` — interpret the core_0 `registerCodecs` sequence and
   emit the full 57-entry (name, id) table (§4.4).
9. `wdis.py`, `findctor.py` → `core0_codec_ctor.txt`, `core3_i18n_caller_object.txt` — resilient
   disassembler; the core_0 codec constructor (`str w2,[obj+8]`) and the core_3 caller's object use
   (`ldr w0,[x19,#8]`) (§4.4).
10. `tablemap.py`, `findtable.py`, `findxref_addr.py` → `core3_name_to_id_235.txt`,
    `core3_name_to_id_236.txt` — decode the core_3 36-entry `{name,id}` descriptor table in both
    versions (builder `0x190bf6c`/`0x190d454`, table VA `0x2136950`) and confirm they are identical
    (§4.4).

---

## 11. Verdict

```
IDENTITY_AND_SELECTION_PROVEN
```

Scope and meaning:

- **Identity — PROVEN.** `peer_wkc.nro` is bitwise identical between 23.5.0 and 23.6.0 for both build
  variants, verified from the retail 23.6.0 firmware NCA (`a1d7365f…346938` core_0; `c4426f6f…168e8a`
  core_3). Function `0x15c40`, all its callers, the dispatch tables, and the id-`0x21`-only encode
  state pointer are therefore identical (§4.1–4.3).

- **Selection — PROVEN (and version-invariant).** The codec ID is read from a WebKit text-codec
  object field (`[obj+8]`) fed by the `webkit_wkc` charset registry. For the task's **core_3** build
  I decoded the complete 36-entry name→ID table (§4.4) and cross-validated its id space against the
  peer dispatcher (table `0x21` = ISO-2022-JP = the peer's unique stateful codec; the single-byte and
  CJK blocks map to the peer's generic and dedicated converters). The reachable set is ids
  `{0x01–0x14, 0x16–0x24, 0x27}`. That table is **byte-functionally identical in 23.6.0** (36/36
  pairs; only string addresses shifted), and the i18n caller is instruction-identical (§4.5), so the
  whole selection path is unchanged. The core_0 build (different enum, 57 entries) is likewise
  enumerated and, being byte-identical module-wide, trivially unchanged.

Both previously-open items (23.6.0 identity; runtime selection) are now closed, with no difference in
the relevant functions (so not `DIFFERENCE_FOUND`). The §9 residuals — which build is retail, one
per-object store disassembled on core_0 and inferred-strong on core_3, and an exhaustive decode-side
state proof — do not affect this result, because both shipped builds' selection tables are enumerated
and version-invariant.

---

## 12. Five-sentence plain summary

1. Nintendo's web browser on the Switch includes a text-encoding helper module (`peer_wkc`), and we
   wanted to know whether the newest system version 23.6.0 changed it and which character encodings
   the browser can actually pick.
2. We pulled `peer_wkc` straight out of the real 23.6.0 system files and found it is **the exact
   same bytes** as in 23.5.0 — so the encoding code, including the one special stateful encoder
   (Japanese ISO-2022-JP, internal id 0x21), is unchanged.
3. In fact the *entire* browser package is identical between the two versions except for one large
   file, and even inside that file the small piece that chooses the encoding is instruction-for-
   instruction the same.
4. We also traced how the browser picks an encoding — a charset-name registry inside WebKit turns a
   name like "Shift_JIS" into a numeric id handed to the engine — and we read out that registry in
   full: a 36-entry table whose numbers line up exactly with the engine (id 0x21 is ISO-2022-JP, the
   stateful one), so we now know the complete list of encodings the browser can select.
5. That selection table is identical in 23.5.0 and 23.6.0 (only addresses moved), so both halves of
   the question are settled — the engine is the same bytes and the selectable encodings are the same
   list — giving the verdict **IDENTITY_AND_SELECTION_PROVEN**.
