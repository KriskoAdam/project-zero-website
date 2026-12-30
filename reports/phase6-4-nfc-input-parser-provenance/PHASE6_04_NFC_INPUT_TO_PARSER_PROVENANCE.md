# PHASE 6 TASK 4 — NFC PHYSICAL INPUT-TO-PARSER PROVENANCE CLOSURE

**Target:** HOS 23.6.0 NFC sysmodule (`0100000000000020`, program `main`, build ID `b2627a5faa8cc4da81b8a43694558e8fbbd39bf2000000000000000000000000`)
**Method:** static analysis of the user's own extracted 23.6.0 firmware, no firmware executed, no keys, no RF payloads
**Report date:** 2026-12-30
**Provenance rule:** `CONFIRMED` = read directly from the bytes/hashes below; `STRONG INFERENCE` = follows from disassembly but one link is unverified; `UNKNOWN` = evidence missing; `SPECULATION` = explicitly not claimed.

---

## 1. Verdict

**VERDICT: PARTIAL CLOSURE — NO CONFIRMED MEMORY-CORRUPTION VULNERABILITY FROM PHYSICAL NFC TAG DATA IN THE REVIEWED HOST-SIDE PARSERS; ONE STATIC BOUNDS ANOMALY (CANDIDATE C1, READ-ONLY, UNCONFIRMED) IN A TAG-HANDLING PATH; THE RF/CONTROLLER PARSER LAYER IS UNKNOWN.**

Confirmed facts:

1. **Physical tag data does reach host-side parsers.** The NFC sysmodule contains an NFP/NFC service that calls an internal service object (`[0xff7f8]`), receives a record carrying up to 540 (`0x21c`) bytes of tag image, and processes it in several functions: `0x5bd90` (tag-profile validation + HMAC), `0x5c040`/`0x5c360` (mount-time validation), `0x5c4f0` (type dispatch), `0x60160`/`0x603d0` (gated read/update), `0x5c690` (semantic field parser), `0x5e900`/`0x5ead0` (tag-info fetch). See §3 and §4.
2. **Every reviewed fixed-size copy is guarded.** Copies of the tag image use fixed lengths (`0x21c`, `0x168`, `0x40`, `0x20`, `0x34`, `0x30`, `0x1c`, `0x20`) with explicit length-equality checks that abort (`cmp x?, #0x21c` → `0x5d190`/`0x5c038`/`0x5c4e0`/`0x605f4` → `0x12110`), and application-area copies clamp to `0xd8`. See §6.
3. **No attacker-supplied length/count word was found to size an allocation or drive an unbounded copy.** The only variable run lengths found (`0x5c690`) are bounded by in-function counters (`< 0x3c` entries, scan limit `0x86`/`0x81`/`0x91`) and target a `0x404`-byte output object with hard-coded slot capacities.
4. **One static anomaly (Candidate C1) was found and is reported as unconfirmed.** In `0x5c690`, for tag type 3 under a specific state condition, the code calls `0x62bd0` with a source pointer into the `0x21c` tag buffer and a length such that the read region ends at `x19+0x408` — **492 bytes past the 540-byte allocation** (arithmetic in §8.1). This is a read-only over-read with a *fixed* length (not attacker-chosen), the reachability condition (`w11 == 0` from the internal service value 0x60e80 / 0xa0560) is not dynamically proven, and the consumer (`0x55f38` command transaction, command family `0xa2`) semantics are not fully proven. **It is not claimed as an exploitable vulnerability.**
5. **Exact blocking boundaries:**
   - **B1 (opaque RF/controller layer):** `section1/ST21NFCD_01_05_6811.bin` (199,548 bytes, SHA-256 `989cfa7c…344c`, entropy 7.983, no ASCII, not a plain ARM image) is loaded by the host driver (`rom:/ST21NFCD_01_05_6811.bin` string at `0xb7a01`, FS open path around `0x479ac`). Any framing, anti-collision, CRC, and command-response parsing inside the ST21NFCD MCU is **not analyzable statically from this dump** → **UNKNOWN**. Therefore "attacker RF data cannot reach an unsafe controller parser" is **not** proven and is **not** claimed.
   - **B2 (host parsers on 0x21c tag data):** the reviewed host parsers do **not** contain a proven length-driven unsafe operation; their inputs are fixed-offset fields of a fixed 540-byte image; attacker influence is limited to field *values* that select branches, flags, and 4-byte data words. The only deviation is C1 (§8.1), which is a fixed-size over-read.
   - **B3 (integrity gates):** `0x5bd90` and `0x5c360` verify an HMAC-like value (helpers `0x61a80`, `0x61a70`→`0x61170`, `0x61e30`) over the tag image before the image is accepted into the context; `0x60f60` verifies a CRC32 (`0x63ae0`, poly `0xedb88320`) over an internal record. Malformed images are rejected (`0x1647f`/`0x647f+1<<16`, `0x807f`, `0x927f`, `0x887f`, `0x407f+1<<16`). Whether a physical attacker can produce a valid HMAC is outside this report (key provisioning not analyzed) → **UNKNOWN**.
6. **No NDEF/APDU/TLV decoder was located in this binary.** Only an unreferenced 12-entry URI-prefix string table exists (`0x1012c0`–`0x101318`, strings `btspp://`=0xb7aa3 … `urn:nfc:`=0xb7aac). No code reference to it was found by ADRP/ADD scan; it is not proven to be an NDEF parser. Search for TLV/APDU/NDEF structure parsing in the reviewed code was negative → **NO PROVEN NDEF/TLV/APDU PARSER** (negative result; residual uncertainty due to indirect table access).

What would change the verdict: (a) decryption/extraction of the ST21NFCD blob; (b) a dynamic test showing C1's reachability or a crash/copy crossing a page boundary; (c) proof that command `0xa2` forwards the over-read words to the RF tag (which would turn C1 into a potential heap-disclosure-to-tag); (d) proof that a physical tag can carry a valid HMAC.

---

## 2. NFC component inventory

### 2.1 Analyzed files (user's own dump)

| File | Size | SHA-256 | Notes |
|---|---|---|---|
| `…/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main` | 564,129 B | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` | NSO0, build ID `b2627a5faa8cc4da81b8a43694558e8fbbd39bf2000000000000000000000000`, flags `0x3f` (LZ4 segments) |
| `…/section0/main.npdm` | 1,192 B | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` | NPDM |
| `…/section1/ST21NFCD_01_05_6811.bin` | 199,548 B | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` | controller firmware blob; entropy 7.983; **not analyzed → UNKNOWN** |

Unpacked working image (temp only, `.pz_tmp/nfc_audit/`, not shipped): text `0xb6954` B, rodata `0x40d6c` B @`0xb7000`, data `0x9468` B @`0xf8000`; decoded `MOD0` at `0xb7018`; `DT_RELR` at `0xb7058` size `0x240` (3,730 relocations). `image_reloc.bin` SHA-256 `eaf4c3192da89afbf45a052faab72dc4b4391529361852042c7e9bd73e76690b`. **All addresses below are NSO-relative VAs (= file offsets in `image_reloc.bin`).** NCA signature/authenticity was not verified; the binary came from the user's already-extracted tree.

### 2.2 NPDM services (evidence: `main.npdm` service list)
`nfc:am, nfc:mf:u, nfc:sys, nfc:user, nfp:dbg, nfp:sys, nfp:user, arp:r, fatal:u, fsp-srv, gpio, hid, hid:sys, i2c, prepo:s, psc:m, psm, set:sys, spl:mig, time:u`.

### 2.3 Named modules (RTTI strings in rodata)
| String | Address | Related code |
|---|---|---|
| `nn.nfc.Main` | `0x1e0` | init / service registration region `0x600`–`0xa00` |
| `nn.nfc.HipcServer` | `0x6ac`–`0xb18` | service names `nfc:user` 0x6ac, `nfc:sys` 0x72c, `nfp:user` 0x7ac, `nfp:sys` 0x82c, `nfp:dbg` 0x8ac, `nfc:am` 0x92c, `nfc:mf:u` 0x9ac |
| `nn.nfc.ServerManager` | `0x53e04` | `0x54xxx`–`0x59xxx` dispatch layer |
| `nn.nfc.CoreServerManager` | `0x4b05c` | `0x4a130`–`0x53xxx` layer |
| `nn.nfc.DriverMain` | `0x45ea8` | Millau host driver entry `0x45e50` |
| `nn.nfc.MillauHCoreLoop` | `0x4734c` | loop `0x47370` → state machine `0x47100` (11 jump-table states, table `adr 0xbea27`) |
| `nn.nfc.MillauHEventHander` | `0x9e1c4` | handler `0x9e1f0` |
| `rom:/ST21NFCD_01_05_6811.bin` | `0xb7a01` | referenced from `0x479ac` (controller FW load) |
| `not_locked_tag` | `0xb770d` | read in `0x5bd90` via settings helpers `0x79420`/`0x79460` |
| `nfp_tag_access` | `0xb7395` | only inside logging function `0x63400` (not a parser/service) |

Driver globals: `[0xff7f0]` (ref-counted atomic/flag pointer, initialized in `0x204`–`0x264`; refcount ops `0xb4754`/`0xb47d8`), `[0xff7f8]` (ref-counted internal service client object used by `0x4c304`, `0x4c424`, `0x4c784`, `0x4ca40`, `0x4ae84`). Also `[0x1002a8]`/`[0x1002b0]` (a second global client/manager used with `0x59ba0`/`0x59c00`/`0x59ff0` gates).

### 2.4 Interfaces / vtables
- `0xfb9c8` (44 slots): NFP/NFC service interface. Slots 4, 9–16, 18–20, 24, 26, 28–43: thunks `0x56f50`–`0x57120` → methods `0x521bc`…`0x53a44`.
- `0xfbe38`, `0xfc0f8`: two more interfaces sharing the same thunks (subsets), i.e. `nfp:user`/`nfp:sys`/`nfp:dbg` or `nfc:user`/`nfc:sys` variants (assignment not proven).
- `0xfbd50`: small dispatch vtable (`[0xfbd58]=0x57160`, `[0xfbd60]=0x57190`, `[0xfbd68]=0x587d0`), `0x57160`/`0x57190` are release/delete helpers.
- Method→handler map established by static chain following (thunk → method → `0x54bxx` tail → `0x58xxx` lock/dispatch wrapper → inner handler thunk `0x54bxx`/`0x557xx` → `0x57xxx`):

| Vtable slot | Method | Inner handler | Semantic (verified) |
|---|---|---|---|
| 9 | `0x5314c` | `0x57370` → `0x571c0` | **Mount** (alloc 0x358 ctx, `0x5d2c0`) |
| 10 | `0x531a0` | `0x575e0` | handler (state gate; not fully reviewed) |
| 11 | `0x5342c` | `0x57600` → `0x57670`, `0x5d450` | gated handler (state check; `0x5d450`) |
| 12 | `0x53478` | `0x57730` → `0x57670`, `0x5d520` | gated 3-arg handler (`0x5d520`) |
| 13 | `0x534e4` | `0x577c0` | application-area copy (≤`0xd8`) |
| 14 | `0x531dc` | `0x578d0` | builder (`0x5d900`/`0x5d980` record) |
| 15 | `0x53218` | `0x579c0` | handler |
| 16 | `0x53530` | `0x57b20` | handler |
| 18–20 | `0x53254`, `0x532e0`, `0x53370` | `0x57c00`, `0x57c70`, `0x57ce0` | handlers |
| 26 | `0x53400` | `0x59b90` | handler |
| 28 | `0x53584` | `0x57850` | application-area descriptor copy (≤`0xd8`) |
| 30 | `0x535d8` | `0x57e10` → `0x57f28` → `0x5e900` | **tag-info / tag parse** path |
| 31–40 | `0x53614`…`0x53964` | `0x57fd0`…`0x584d0` | handlers |
| 42/43 | `0x53a0c`/`0x53a44` | `0x58590` | handler |

**Command-ID binding:** the CMIF command-id→slot table was **not located**; SF command numbers are **UNKNOWN** (slot order above is *not* asserted to equal public command numbering). **CONFIRMED** only: slot9 chain is the mount path because it allocates the `0x358` context and calls `0x5d2c0`.

### 2.5 Crypto/utility helpers (used by gates)
- SHA-256 primitives: init `0x324e0`, update `0x32540`, final `0x324d0`/`0x324c0`, K table at `0xbd100`.
- AES table S-box at `0xbd21e`; AES-CMAC-like `0x61e30` (uses `0x32e50`, `0x62170`, `0x32e40`).
- HMAC-like `0x61a80` (2-buffer hash) and `0x61a70` → `0x61170`; used in `0x5bd90`, `0x5c360`, `0x603d0`.
- CRC32 `0x63ae0` (poly `0xedb88320`), also `0x63b90`/`0x63d10`/`0x63bf0`.
- Alloc/free: `0x100` = operator new(size in w0, allocator singleton `[0x182000]`) → `0x2aae0`, fatal on null (`0x12110`); `0x150` = same without null check; `0x160` = free; `0xb33b0` memcpy; `0xb3530` memset; `0x1b0` = empty stub (`ret`).
- Mutex helpers: `0x56374` lock, `0x56360` lock, `0x5636c`/`0x563e0` unlock; used on `ctx+0x38` and object `+0x330`/`+0x328`/`+0x280`.

---

## 3. Physical-input-to-parser data flow

Chain (each link labelled):

1. **Physical RF tag/card** supplies 13.56 MHz modulation and its memory pages (e.g. NTAG215-class 540-byte image; public format fact, not device-verified). *Attacker-controlled at RF level.*
2. **ST21NFCD controller MCU** runs `section1/ST21NFCD_01_05_6811.bin` (opaque; loaded from `rom:/` at `0x479ac`, `0x479ac` sits in the driver region near `0x4768c`/`0x476xx` FS read loop and `0x2a030`/`0x2a570`/`0x2a700` file helpers). All protocol/framing parsing inside this MCU is **UNKNOWN**. The host driver's I2C transport is visible: NPDM service `i2c`, driver config strings `"i2c"`/`"i2c:pcv"` at `0xcf336`/`0xcf41e` (data pointers `0x100430`/`0x100460`), driver state machine `0x47100` (states 0..0x11; callees `0x4645c`, `0x464cc`, `0x466bc`, `0x468c0`, `0x46d18`, `0x46e48`, `0x46e78`, `0x47060`, `0x48068`), core loop `0x47370`, event handler `0x9e1f0`. *Link 2 is UNKNOWN/opaque; Link host-driver→service is CONFIRMED only as far as code structure (state machine and event handler exist).*
3. **NFC service layer** (`nfc:*`/`nfp:*` HipcServer objects; interface vtables `0xfb9c8`/`0xfbe38`/`0xfc0f8`). Client SF call arrives at a method thunk → method → `0x58xxx` wrapper (locks, `0x5459c` prepare, inner handler, `0x545f8` reply).
4. **Internal fetch of the tag image**: `0x5b610(ctx, buf, x1, x2, len)` (only called from mount/prepare paths at `0x5d328`, `0x5dd84`, `0x5eb44`) builds a chunked request (header `0x7d0`, byte 1, count `w8=(len+0xef)/100`; `len=0x21c` → 7 chunks of 100 B) and calls `0x623e0(ctx, 0x450 obj, x2, template)` (`0x5b790`). `0x623e0` calls `0x4c304` on internal client object `[0xff7f8]` (via `0x56114` + `0x4c304`; response buffer `0x804`, type 3 or 7; type 3 checks response count `[x21+0x80]` equals the template count, copies `0x450` bytes from `x21+4`; type 7 → `0x55cac`). `0x5b610` then copies chunk data into the caller's `0x21c` buffer using the internally built count and per-entry lengths, clamped to remaining buffer (`0x5b7c0`–`0x5b800`, `memcpy 0xb33b0`), and checks total `== 0x21c` (`0x5b874`). **STRONG INFERENCE:** the `[0xff7f8]` client is the internal NFC tag-access service (the same sysmodule's `nfc:*`/`nfp:*` server-side object or the Millau driver bridge); the exact IPC target was **not** identified statically → **UNKNOWN**. Note `0x623e0`'s data is *service/driver data*, not privileged test data.
5. **0x21c tag buffer** (`x19` in downstream functions; allocated via `0x100` with size `0x21c` in `0x5dd58`, `0x5e938`, `0x6019c` — CONFIRMED allocations of exactly 0x21c requested bytes).
6. **Parsers** invoked on that buffer (each allocates/receives its own 0x21c copy):
   - Mount: `0x5d2c0` → `0x5b610` → type check `[buf+0x5b]&0xfe==2` → `0x5bd90(ctx+0x90, buf, 0x21c)` (if `w3==1`) → `0x5c040(ctx, buf, 0x21c)` (if `w3&2`) → `0x5c4f0` → `0x5a380`/`0x5a0d0`.
   - `0x5e900` (slot30 tag-info): `0x5ead0` → `0x5c690` → build output at `x20` from `x19` fixed offsets.
   - `0x60160` (state-gated read/update): `0x603d0` → `0x5c4f0` → `0x5c690`.
   - `0x5dd20` (helper): `0x5b610` → `0x5c360` → `0x5c690`.
7. **Result path:** `0x5c690` builds a `0x404`-byte output object and calls `0x625f0(ctx, x27, out)` (internal request through `[0xff7f8]` via `0x56114` + `0x4c424`, `0x804`-byte response) and returns/frees; caller-side replies use `0x55bac`.

**Separation of data origin:**
- Tag-origin (physical input): the `0x21c` bytes assembled from the internal fetch (`0x5b610`/`0x623e0`).
- Internally generated: chunk template/count `(len+0xef)/100` (fixed 7), response wrapper fields, CRC/HMAC computed values, ctx state fields, `0x60e80`/`0x9fa40` results, `ctx[0x68]` state.
- Privileged IPC input: the SF call arguments (e.g. application-area data ≤`0xd8` in `0x5d5d0`/`0x5d6a0`, the `0x7e` descriptor written by `0x5d900`/`0x5d980`, and the argument object passed as `x22`/`x27` into `0x5c690`/`0x60e80`). These are **not** treated as physical tag data. C1 is reachable from a tag-type-3 image and the parser condition, not from the privileged pointer itself (the pointer only affects the `0x60e80`/`0x9fa40` query).

---

## 4. Parser and record-format inventory

| ID | Function(s) | Input | Format handled | Attacker fields | Bound / gate | Status |
|---|---|---|---|---|---|---|
| P1 | `0x5b610` → `0x623e0` | internal 0x804 response | chunked tag-image request/response (count, 100-byte chunk entries, stride `0xf4` tag/len entries) | none from tag; response fields from service/driver | count equality `[resp+0x80]==template count`; per-chunk length `(b[i-3]-b[i-4])*4+4` clamped to remaining; final `==0x21c` check `0x5b874` | CONFIRMED bounds; internal-origin |
| P2 | `0x5bd90` | 0x21c buffer | tag profile (type 2 or 3) + HMAC tag record | `[+0x5b]` type, `[+0xa]`, `[+0x208]`, `[+0x20a]`, `[+0x20c]`, `[+0x210]`, `[+0x08..0x1f]` MAC | type selects static profile at `0xc0668`/`0xc064d`; fixed copies; `cmp len,#0x21c` abort `0x5c038`; MAC compare | CONFIRMED |
| P3 | `0x5c040` → `0x5c360` → `0x5bd90` | 0x21c buffer | mount validation + ctx setup | same fixed fields | re-validates via `0x5bd90`; `[+0x10]==0xa5` (`0x5c3dc`); 0x30/0x21c allocs; MAC compare; error `0x647f+1<<16` | CONFIRMED |
| P4 | `0x5c4f0` | 0x21c buffer (plain/validated) | type dispatch: type 3 → `0x5a380(ctx+0x10)`, type 2 → `0x5a0d0([0x1002b0])` | type byte | only `ctx[0x350]==3/2`, else `0x1647f` | CONFIRMED |
| P5 | `0x60160` → `0x603d0` | ctx copy 0x21c | protected read/modify | gate `ctx[0x6c]==1 && ctx[0x2ac]&2`; w3 (0/1/2) modifies `[+0x10]` or bit `[+0x80]` then `0x5c690(ctx,...,w5=1)` | `0x603d0` copies `ctx+0x90` 0x21c, MAC-checks, `cmp len,#0x21c` abort `0x605f4` | CONFIRMED |
| P6 | `0x5c690` | 0x21c buffer | semantic tag parser: bitfields `[+0xa]`, `[+0xb]`, `[+0x208]` → flags; builds `0x97`-byte table (151 B); then scans table bytes and copies runs of 4-byte words from the tag buffer into 3 slots of a `0x404` output (at +0x38, +0x12c, +0x314; each ≤ 60 entries = 0xf0 B); header fields copied to out | bitfield bits; table bytes derived from `[+0xa]`, `[+0xb]`, `[+0x208]`; indexed words from 0x21c buffer | entry count `< 0x3c`; index `<= w26` (`0x86`/`0x81`/`0x91`); `cmp len,#0x21c` at entry; out zeroed then bounded; **C1/C1b anomalies** | CONFIRMED structure; C1 unconfirmed |
| P7 | `0x5e900` → `0x5ead0` | 0x21c buffer | tag-info fetch/fill (`0x5ead0` calls `0x5b610` on 0x21c, then `0x5c690`, then copies fixed offsets into a 0x40 output at `x20`) | fixed fields | fixed copies; `0x5c690` checks | CONFIRMED |
| P8 | `0x5d5d0`, `0x5d6a0`, `0x5d540`, `0x5d900`/`0x5d980` | privileged SF input + ctx | application-area (0xd8) and descriptor (0x7e) copies | length fields | ≤`0xd8` clamp/min(`len,0xd8`); `0x7e` fixed record (last store +0x76); state gate `[+0x2ac]&2`, `[+0x353]&1`; `0x21c` copy | CONFIRMED (matches prior reports) |
| P9 | `0x60f60` | internal record (x21+0x24…) | `0x68` + `0x7e` record build with CRC32 | internal fields | CRC32 over 8 bytes compared with `rev([x22+0x8c])` (`0x5dc40` does same compare, increments counter `[x19+6]` on mismatch) | CONFIRMED |
| P10 | NDEF/URI/TLV/APDU | — | **not found** | — | URI-prefix table `0x1012c0`–`0x101318` (12 strings) has **no located code reference**; no TLV/APDU length/nesting code found | NEGATIVE / UNKNOWN |

**Record format observed on the 0x21c tag image** (CONFIRMED offsets from disassembly):
- `0x00..0x33`: device/header fields; `[+0x5b]` = NFP type (2 or 3, required by `0x5d2c0` at `0x5d3a0` region with error `0x807f`).
- `+0x08..+0x1f`: 24-byte region containing an 8-byte value (`0x5bec8`) and a 16-byte MAC compared against computed HMAC (`0x5bff0`–`0x5c034`).
- `+0x20..+0x30`: copied into output header at `+0x38`/`+0x40`/`+0x48`/`+0x30` (`0x5bef0`–`0x5bf0c`).
- `+0x34..+0x7b`: copied into `+0x1b4` region (`0x5bf14`–`0x5bf68`).
- `+0x80..+0x9f`: 32 bytes copied at `0x5bee0`–`0x5beec`.
- `+0xa0..+0x207`: 360 bytes (`0x168`) copied to output `+0x4c` and `+0x1b4`-area (`0x5becc`/`0x5bf10`); this is the amiibo/tag payload block.
- `+0x208..+0x21b`: tail words (`[0x208]` qword, `[0x210]` qword, `[0x218]` word) copied to output `+0x208`/`+0x210`/`+0x218`.
- `[+0x5b]`, `[+0xa]`, `[+0xb]`, `[+0x208]` drive the bitfield table in `0x5c690`; `[+0x10]` compared to `0xa5`; `[+0x0c]` compared to the profile word in `0x5d1a0` (`0xc0668` type 3, `0xc064d` type 2).

---

## 5. Attacker-controlled field matrix

Classification key: `VALIDATED` = rejected/branch-gated before use; `CLAMPED` = length bounded; `FIXED` = copied/read with constant size; `INDEX` = used in an index or loop bound; `UNCONFIRMED` = not proven safe/unsafe.

| # | Field (tag-buffer offset) | Where used | Role | Classification | Evidence |
|---|---|---|---|---|---|
| F1 | `+0x5b` (type) | `0x5c6dc`, `0x5c734`, `0x5d1b8`, `0x5d1c4` | selects parser branch; must be 2 or 3 | **VALIDATED** (`(t&0xfe)==2`; type 2/3 profile lookup else `0x807f`/error) | `0x5d2c0`, `0x5bd90` |
| F2 | `+0x10` (byte/word) | `0x5c3dc`, `0x5ca44`; copied to out `+0x28` | must equal `0xa5` in mount validation; later fixed copy | **VALIDATED** (gate) + FIXED copy | `0x5c360` |
| F3 | `+0x0c` (word) | `0x5d1ec` | compared with profile constant from rodata `0xc0668`/`0xc064d` | **VALIDATED** (mismatch → error) | `0x5d1a0` |
| F4 | `+0x08..+0x1f` (MAC) | `0x5bff0`–`0x5c034` | compared to computed HMAC over image | **VALIDATED** (mismatch → error `0x647f+1<<16`) | `0x5bd90`, `0x5c360` |
| F5 | `+0xa`, `+0xb` (bits) | `0x5c788`–`0x5c80c` | unpacked 1-bit flags into `0x97` table | **VALIDATED/CLASSIFIED** (bounded bit extraction); bits affect scan table only | `0x5c690` |
| F6 | `+0x208` (bits) | `0x5c794`–`0x5c830` | unpacked into flag table at `x22+0x50…` | **VALIDATED/CLASSIFIED** (bounded 16-entry bit writes); affects scan table; w26 selection via `w20`/`w11` not from this field | `0x5c690` |
| F7 | `+0x30` (word) | `0x5bef0`, `0x5ca44` | fixed copy to out `+0x24`/`+0x48` | **FIXED** (4 bytes) | `0x5bd90`, `0x5c690` |
| F8 | `+0x18`, `+0x20`, `+0x28` (qwords) | `0x5bef0`–`0x5bf0c`, `0x5ca14` | fixed copies to out header | **FIXED** | `0x5bd90`, `0x5c690` |
| F9 | `+0x34..+0x7f` | `0x5bf14`–`0x5bf68` | fixed copies to out `+0x1b4` block | **FIXED** | `0x5bd90` |
| F10 | `+0x80..+0x9f` | `0x5bee0`–`0x5beec` | fixed copies to out `+0x08..+0x20` | **FIXED** | `0x5bd90` |
| F11 | `+0xa0..+0x207` (0x168 B payload) | `0x5becc`/`0x5bf10` (0x168 copy); indexed 4-byte word reads in `0x5c690` at `0x5cc6c`/`0x5cd2c`/`0x5d09c` | payload data; part of HMAC input; source words copied into 3 output arrays | **FIXED copy**; indexed reads bounded by scan limit/count (≤60) — **C1b: source word index can reach ≤0x86/0x81/0x91 words; for the `0x91` limit (145 words > 135 words in buffer) an over-read of up to ~44 bytes is possible statically** | `0x5c690`; see §8.2 |
| F12 | `+0x208`, `+0x210`, `+0x218` | `0x5bf68`–`0x5bf7c`, `0x5ea58`–`0x5ea6c` | fixed copies to out `+0x208..+0x218` | **FIXED** | `0x5bd90`, `0x5e900` |
| F13 | `+0x00..+0x07`, `+0x03` | `0x5bf34`, `0x5ca2c` | fixed copy/flag byte | **FIXED** | `0x5c690` |
| F14 | application area (≤`0xd8`), descriptor record (`0x7e`) | `0x5d5d0`, `0x5d6a0`, `0x5d540`, `0x5d900` | privileged SF input, not physical tag input | **CLAMPED** (`min(len,0xd8)`) / FIXED (last store `+0x76`), state-gated | prior Task 5/13, re-checked |
| F15 | chunk template count `w8=(len+0xef)/100`, per-chunk lengths | `0x5b610`/`0x623e0` | internal request/response framing | **INTERNAL**, not attacker tag-controlled; clamped to buffer; final `==0x21c` | `0x5b610`, `0x623e0` |

**No length, count, or offset field taken from tag data was found that is used directly to size an allocation, set a loop bound, or copy a variable number of bytes.** The only tag-derived bounds-like quantities are the scan positions in `0x5c690`, which are constrained by constants (`0x3c`, `w26`).

---

## 6. Bounds and allocation analysis

### 6.1 Fixed buffers and guards (CONFIRMED)
| Site | Allocation | Guard | Error/abort |
|---|---|---|---|
| `0x5d2c0` | `0x21c` (`0x5d304`) | `0x5b610(...,0x21c)`; final `cmp #0x21c` in `0x5b610` (`0x5b874`) | `0x807f`, `0x827f` |
| `0x5bd90` | none (writes into caller buffer) | `cmp x22,#0x21c; b.ne 0x5c038` (`0x5bec0`) | `0x12110` (fatal) |
| `0x5c360` | `0x21c`, then `0x30` | `cmp x23,#0x21c; b.ne 0x5c4e0` | fatal |
| `0x5c040` | ctx field setup | `0x5c360` validates; context fields `0x2b8/0x2c0/0x2c8/0x2d0/0x2d8/0x2e0/0x2e8/0x2f0/0x2f8/0x300` set (capacity `0xd8`, offsets into tag buffer `+0x28`, `+0xdc`, `+0x1dc`) | — |
| `0x603d0` | `0x21c`, `0x30` | copies `ctx+0x90` 0x21c; `cmp x21,#0x21c; b.ne 0x605f4` | fatal |
| `0x5c690` | `0x97` table (`0x5c77c`), `0x404` output (`0x5c9c0`) | entry `cmp x4,#0x21c; b.ne 0x5d190`; output zeroed `0x3e4` B from `+0x20`; fixed end offsets (`0x38+0xf0=0x128`, `0x12c+0xf0=0x21c`, `0x314+0xf0=0x404`) | fatal on bad len; errors freed at `0x5d0e8` |
| `0x5e900` | `0x21c` ×2 | `0x5c690` checks | errors returned |
| `0x5d5d0`/`0x5d6a0`/`0x5d540` | 0xd8 capacity in ctx | `len ≤ 0xd8`, `min(len,0xd8)` | error `0x887f` on `len > 0xd8` (`0x5dfd4`) |
| `0x5d900`/`0x5d980` | `0x21c` copy + `0x7e` record | fixed record, last store at `+0x76` | — |

### 6.2 Integer overflow / recursion / nesting
- **Integer overflow:** all length arithmetic on attacker tag fields is absent (no multiply/add of tag values for sizes). The only arithmetic on lengths is `(len+0xef)/100` with internal `len=0x21c` (constant), and `(b[i-3]-b[i-4])*4+4` on internal chunk descriptors clamped to remaining bytes (`0x5b7c0`–`0x5b800`). No overflow observed.
- **Recursion/nesting:** no recursive parser, no nested record lengths, no TLV nesting in the reviewed code. Bitfield/flag parsing is flat and bounded (`< 0x3c` iterations).
- **Allocation sizing:** all allocation sizes (`0x21c`, `0x97`, `0x404`, `0x30`, `0x68`, `0x7e`, `0x450`, `0x804`, `0x358`) are compile-time constants; none is derived from tag bytes. `0x62bd0` allocates `len` bytes at `0x62ca4`–`0x62cb4` where `len` is the argument `x4` from `0x5c690` (a constant-derived value `0x200`/`0x22c`/`0x240`, not tag data).

### 6.3 Malformed / truncated records
- Truncated image: `0x5b610` enforces total `==0x21c`; `0x5bd90`/`0x5c360`/`0x5c690` enforce `len == 0x21c` (fatal abort path if violated, not a memory write). A shorter chunk set fails at `0x5b874` (error) or type/`0xa5`/MAC checks.
- Wrong type (`[+0x5b]` not 2/3): rejected at `0x5d2c0` (`0x807f`) or profile lookup null in `0x5d1a0` (`0x5d2a0` error `0x16273`+) or `0x5c6f0`→`0x5c760` (non-3 path sets flag and continues with `0x81` scan limit; still bounded).
- Bad MAC / bad profile word / bad `0xa5`: rejected (`0x1647f`, `0x807f`, `0x887f`, `0x927f`, etc.).
- Fixed-offset fields with garbage values only affect flags/branches, never buffer sizes.

---

## 7. Asynchronous lifetime analysis

**Verified structure (CONFIRMED):**
- **Context object:** mount (`0x571c0` → `0x5d2c0`) allocates a `0x358`-byte context (`0x57270`–`0x5727c`, allocator `0x150`), initializes it via `0x5b570` from the server object (`[x19+8]`), stores the pointer into the server object at `[x19+0x10]` (`0x572d4`), clears `[x19+0x1c]` and `[x19+0x18]` (`0x57304`–`0x57308`), then calls `0x54e78(server, 4)` and `0x55578(server, x19)` (`0x572ec`–`0x572fc`; the exact semantics of these two server helpers were not analyzed). Mount is gated by a lock at server object `+0x280` (`0x571ec`, `0x56374`) and `0x55874`/`0x555fc` request validation, and `0x62800` state predicate; on mount failure or reply failure the allocated context is destroyed via vtable slot `[x23]->[8]` (`0x57354`–`0x57364`) and the old `[x19+0x10]` is destroyed before replacement (`0x572d0`–`0x572e4`). **CONFIRMED:** new context is fully built before the old context is released; no use-after-free seen in this ordering.
- **Serialization:** every reviewed service handler locks `ctx+0x38` (`0x56374`/`0x56360`) for the duration of the parse and unlocks via `0x563e0` before return (`0x5c6c8`/`0x5d104–0x5d108`, `0x5dd44`/`0x5de74`, `0x5e920`/`0x5eaa4`, `0x60184`/`0x60218`). The service-side wrapper also locks server `+0x280`/`+0x328`. **CONFIRMED:** concurrent removals cannot mutate the `0x21c` copy being parsed while a handler holds the mutex; the parsed buffer is a heap copy (`0x5e938`, `0x5dd5c`) not a pointer into shared state.
- **State gates:** helper `0x57670` rejects when `[server_obj]` state is 3 (`0xc27f`) or not 4 (`0x927f`); for state 4 it calls `0x5d500(ctx)` and requires bit 0 (`0x5770c`–`0x57714`). `0x60160` requires `ctx[0x6c]==1` and `ctx[0x2ac]&2`. `0x5c74c` treats `ctx[0x68]` values 5/6 as "active" and other values as not; `0x5caf8` rejects `[ctx+0x68]-1 < 3` (i.e. states < 4) with `0x1647f`.
- **Tag removal / timeout / cancellation:** the specific tag-removal (deactivate/remove) notification handler and the unmount teardown function were **not fully identified** in the reviewed paths. What is verified is that `ctx[0x6c]`/`ctx[0x2ac]`/`ctx[0x350]` gate re-entry and all tag-buffer work runs on private heap copies under mutexes, and allocator frees happen on the error paths (`0x5d0e8` frees `x23` `0x404` and `x22` `0x97`; `0x5c9f4` etc.). **UNKNOWN:** whether a removal event can race with the C1 `0x62bd0` path or leave a dangling `ctx+0x2f8`/`ctx+0x2b8` pointer into a freed tag-image copy. No evidence of a dangling pointer was found; this remains UNKNOWN because the removal/unmount function was not disassembled. The event handler `0x9e1f0` (`nn.nfc.MillauHEventHander`) and `0x47100` state machine were located but not fully traced.

---

## 8. Candidate vulnerabilities or exact closure reasoning

### 8.1 Candidate C1 — fixed-size over-read in `0x5c690` → `0x62bd0` (STATIC, UNCONFIRMED)
**Status: candidate / bounds anomaly, not a proven vulnerability.**

Disassembly facts (all CONFIRMED from `image_reloc.bin`):
- `0x5c690(x0=ctx, x1=arg1, x2=arg2, x3=buf, x4=0x21c, w5=flag)` requires `x4 == 0x21c` (`0x5c6b0`–`0x5c6b4`; else fatal `0x5d190`/`0x12110`). It temporarily sets `x19 = x3` (tag buffer, `0x5c6d0`) and `x21 = x19` (`0x5c6e4`).
- For type 3 (`[x19+0x5b]==3`), `w11` (`[sp+0x18]`) comes from the `0x60e80`/`0xa0560` query (`0x5c6f8`–`0x5c734`, `0x5d0b8`–`0x5d16c`). `0x60e80` returns `(0xa0560(...) | 1<<32)` on success, `0` on internal-call failure (`0x60e80`–`0x60ef0`). `w11==0` when the returned low value has none of bits `0x29` set or the query failed.
- `w20 = w23 = ([type]==3) ? (ctx[0x68] ∈ {5,6}) : 0` (`0x5c74c`–`0x5c790`, stored `[x29-0x14]`, reloaded `0x5c9fc`).
- `w26 = (w20 != 0) ? ((w11 != 0) ? -0x6f : -0x7a) : -0x7f` (`0x5ca08`–`0x5ca40`).
- At `0x5ca4c`: `cbz w11, 0x5ca74` — when `w11==0` the code runs:
  - `0x5ca8c`: `sub w8, w26, #0xf`; `0x5ca90`: `add x25, x19, w8, uxtb #2` → `x25 = x19 + 0x1dc` (if `w26=-0x7a`) or `x19 + 0x1c8` (if `w26=-0x7f`).
  - `0x5ca94`–`0x5ca98`: `w20 = 0x44 - (w26 << 2)` → `0x22c` (for `-0x7a`) or `0x240` (for `-0x7f`); `0x5caac` masks with `0xfc`.
  - `0x5caa4` calls `0x1b0` which is an empty stub (`ret`).
  - `0x5cab0`–`0x5cabc`: `0x62bd0(ctx=x21, x1=x27, w2=w26+1, x3=x25, x4=w20&0xfc)`.
  - In both cases `x25 + x4 = x19 + 0x408` (`0x1dc+0x22c = 0x408`; `0x1c8+0x240 = 0x408`), i.e. past the end of the 540-byte (`0x21c`) allocation by **492 bytes (`0x1ec`)**.
- `0x62bd0` (confirmed): `x19 = x4`; `x25 = x4 >> 2`; `x20 = x3` (source pointer); loop `x24` from 0 to `(x4>>2)-1`: `ldr w8, [x20, x24, lsl #2]` (`0x62c40`, reads the word), builds a 6-byte command `{0xa2, cmd, value}` at `[x29+0x18]` with `cmd = (w2 low byte) + i` (`0x62c30`–`0x62c68`), calls `0x55f38(ctx, &buf, &len?, x3=x27, cmd, 6, 1, 0x77359400)` (`0x62c70`), and continues until count. Then `0x62810(...)` + `0xb4340(...)` (compare-like) and frees.
- `0x55f38` is the controller-command transaction helper (allocates `0x228`, locks `ctx+0x38`, calls `0x4c544` and `0x5613c`, `0x5603c`/`0x56078`). Whether command byte `0xa2` (and the `cmd` range) is a write-to-controller-RAM, write-to-tag-page, or a query is **not proven**.
- All three callers of `0x5c690` pass a buffer allocated with size `0x21c` (`0x5e938`; `0x5dd58`+`0x5dd60`; `0x6019c`), and their X3 is that same allocation (`0x5e97c`/`0x5e988`, `0x5de9c`/`0x5deb4`, `0x60280`).

Why it is **not** claimed as a vulnerability:
1. **Read-only, fixed size:** the over-read is 492 bytes past a 540-byte heap buffer; no write to the buffer or out-of-bounds write exists in this path. The length is derived from constants and `w11`/state, not from attacker-chosen tag bytes.
2. **Reachability unconfirmed:** it requires type 3 and `w11==0` (from `0x60e80`/`0xa0560`); the exact meaning and value distribution of `0xa0560` (checks value kind 8/0x10/0x20 and calls `0x9fa40`) was not fully analyzed. `w11==0` is plausible for normal type-3 images (it is the default when `lo & 0x29 == 0`), but this is not dynamically verified.
3. **Effect unconfirmed:** the over-read words are embedded in controller-command payloads sent via `0x55f38`; whether the controller writes them to the physical tag (disclosure to an attacker reading tag pages) or only to controller-internal state is not proven. Heap contents beyond the chunk are allocator-dependent (chunk rounding/neighbour objects not analyzed; allocator `0x2aae0` not fully analyzed).
4. **No crash proof:** reading 492 bytes beyond a heap chunk will normally stay inside mapped heap pages; a fault is possible only at page boundaries (not proven).

### 8.2 Candidate C1b — scan limit in `0x5c690` exceeds 135-word tag buffer for one state/flag combination (STATIC, lower confidence)
- In the main `0x5cb44` scan, the index `w28` is compared to `w26` (`cmp w8, w26, uxtb; b.hi 0x5d0e4`), with `w26` values `0x86` (134), `0x81` (129), or `0x91` (145) — see above. The source copies use word indices `(start - w25) … (end - w25)` (`sub w9, w9, w25; add x1, x19, w9, sxtw #2` at `0x5cc68`–`0x5cc6c`, `0x5cd24`–`0x5cd2c`, `0x5d094`–`0x5d09c`), where `w25` counts entries with low nibble `0x20` (`0x5cbc0`, `0x5ccf0`, `0x5ce48`).
- For `w26 = 0x86` (134) and `0x81` (129), `w26+1` equals 135/130 words, which fits the 135-word buffer. For `w26 = 0x91` (145), the scan can reach word index 145 (`146` words) with `w25 = 0` if no `0x20` entries are encountered, i.e. up to 11 words (44 bytes) past the buffer end.
- The `0x91` value occurs when `w20 != 0` (state ∈ {5,6}) and `w11 != 0`; the `0x5c690` `w5` flag/`0x60e80` path controls this. The runs depend on the low bit of table bytes, which are built from tag bits `[+0xa]`, `[+0xb]`, `[+0x208]`; all-zero bits would give a single run of at most 60 entries from index 5, so reaching index >134 requires particular table content.
- Because `w25` compensation and the actual reachable index sequence were not exhaustively enumerated (would require a small symbolic/enumeration model, not done here), C1b is reported as **low-confidence static observation** that needs confirmation, not as a second proven bug.

### 8.3 Exact closure reasoning for the rest
- All remaining copies/loops are constant-size or clamped with explicit comparisons; no attacker field supplies a length, count, or offset that exceeds a checked bound.
- Malformed/truncated records are rejected before any parser uses them (length check `== 0x21c`, type check, MAC check, `0xa5` check, state gates).
- The recursions/nesting do not exist (flat formats).
- Consequently, for the reviewed host paths, the **exact blocking boundary** against "memory-unsafe parser operation" is: (a) the fixed `0x21c`/`0xd8`/`0x7e` sizes plus length-equality/fatal guards; (b) the integrity gates; (c) the mutex + copy-before-parse lifetime discipline. C1/C1b are the only deviations found, both read-only and unconfirmed.

---

## 9. Corrections to earlier reports

1. **Task 5 (`2026-12-13-vulnerability-hunt/task-5-nfc-nfp/TASK5_REPORT.md`, `SAFE_IN_REVIEWED_PATH`):**
   - Its headline "safe in reviewed path" for the fixed-size copies (`0x5d5d0`, `0x5d6a0`, `0x5d540`, `0x5d900`) **holds in 23.6.0** as re-checked here (`min(len,0xd8)`, `len>0xd8 → 0x887f` at `0x5dfd4`, `0x7e` record last store `+0x76`).
   - The prior claim that historic offsets `0x22d8`/`0x2f1c` are wrong and that `0x5c040` is not a simple initializer is **confirmed**: in 23.6.0 `0x5c040` is a mount handler that sets up context fields and calls `0x5c360`.
   - **Addition:** Task 5 did not examine the `0x62bd0` call inside `0x5c690`; candidate C1/C1b are new and are not covered by its `SAFE_IN_REVIEWED_PATH` label. The label should be read as scoped to the copied functions only.
2. **Task 13 (`2026-12-20-task13-nfc-reachability/NFC_NFP_INPUT_REACHABILITY.md`, verdict `UNKNOWN`):**
   - Its reachability conclusion (`UNKNOWN`, RF→argument provenance unproven) is **still accurate for the RF/controller half** (B1 opaque controller blob).
   - Its statement that `0x5c040` initializes `context+0x16c` capacity `0xd8` is **not correct for 23.6.0**: `0x5c040` writes `ctx+0x2b8`, `ctx+0x2c0=0xb4`, `ctx+0x2c8=0x100`, `ctx+0x2d0=1`, `ctx+0x2d8=tag+0x1dc`, `ctx+0x2e0=7`, `ctx+0x2e8=0x101`, `ctx+0x2f0=2`, `ctx+0x2f8=tag+0xdc`, `ctx+0x300=0xd8` (the `0x16c` offset belongs to a different version or was a misread).
   - Its "no memory-safety defect" closes only the copies it reviewed; C1/C1b are new findings in a function (`0x5c690`) it did not analyze.
   - Its recovered dispatch vtable `0xfbd50` (`0x57160`, `0x57190`, `0x587d0`) is **confirmed**; the main service interface vtable is `0xfb9c8` (44 slots), with `0xfbe38`/`0xfc0f8` as siblings.
3. **Hypothesis 1 (`hypotheses/HYPOTHESIS_1_NFC_AMIIBO_RESEARCH.md`):** its format facts (NTAG215 540 B / 135 pages; NFP `0xd8` app area; raw→plain 0x21c with two HMACs) are **consistent** with the 0x21c size, the `0xd8` cap, and the two MAC checks seen here, but they are public-format background, not device-verified evidence from this firmware.
4. **"nfp_tag_access" string (`0xb7395`):** previously listed near service strings; here it is **confirmed to be inside logging function `0x63400`** (reads setting names `0xb7472`, `0xb791e`, NfpType/DeviceType fields), **not a service or parser**. Do not cite it as an attack surface.

---

## 10. Remaining unknowns

| # | Unknown | Why it matters | Status |
|---|---|---|---|
| U1 | RF/anti-collision/framing parser inside `ST21NFCD_01_05_6811.bin` | first parser an attacker's RF data hits; blob is high-entropy/encrypted | UNKNOWN (blocked) |
| U2 | Identity of internal service behind `[0xff7f8]` (`0x4c304`/`0x4c424`/`0x4c784`/`0x4ca40`) and the exact driver→service transfer of tag bytes | proves the "physical → 0x21c buffer" link end-to-end | UNKNOWN (STRONG INFERENCE it is the tag-access service) |
| U3 | SF command-ID ↔ vtable slot mapping | needed to label public commands (Mount/GetTagInfo/…) as `cmd N` | UNKNOWN (table not located) |
| U4 | Meaning/value distribution of `0xa0560`/`0x60e80` and hence reachability of `w11==0` (C1) | decides whether C1 is reachable on normal type-3 tags | UNKNOWN (partially analyzed) |
| U5 | Semantics of command `0xa2`/`cmd` payload in `0x55f38` (I2C/controller command) | decides whether C1 leaks heap bytes to the physical tag | UNKNOWN |
| U6 | Heap chunk usable size around `0x21c` allocations (allocator `0x2aae0`) | decides how much of C1 read is inside the same chunk | UNKNOWN |
| U7 | Tag-removal/deactivate notification and unmount teardown code | async lifetime/UAF analysis incomplete | PARTIAL/UNKNOWN |
| U8 | NDEF/TLV/APDU parsing anywhere via indirect tables (URI table `0x1012c0` unreferenced) | could hide a parser not reached by direct call scan | UNKNOWN (negative direct evidence) |
| U9 | Can a physical attacker supply a tag image passing the HMAC gate (key provisioning)? | gating strength of B3 | UNKNOWN |
| U10 | Runtime confirmation of any of the above (no console, no RF hardware, no execution) | static-only report | NOT DONE (out of scope) |
| U11 | 23.0.0/23.5.0 NFC binaries were not compared | version-specific drift | NOT DONE |

---

## 11. Evidence and provenance

### 11.1 Source/provenance
- Target title: `0100000000000020` (NFC sysmodule), program `main`, HOS 23.6.0, from the user's own dump at `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\Firmware_23.6.0\titles\0100000000000020_nfc\Program\183166177cd0bf2a516c61a2e3293238.nca\`.
- `main` SHA-256 `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6`, 564,129 B; `main.npdm` SHA-256 `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db`, 1,192 B; `section1/ST21NFCD_01_05_6811.bin` SHA-256 `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c`, 199,548 B.
- Unpack method: own Python LZ4 NSO unpack (text `0xb6954` B; ro `0x40d6c` B @`0xb7000`; data `0x9468` B @`0xf8000`), MOD0 `0xb7018`, DT_RELR `0xb7058` size `0x240` → 3,730 relocations. Outputs are temporary (`.pz_tmp/nfc_audit/`): `text.bin` SHA-256 `862345eb…d157`, `ro.bin` `8ff0abaf…4c38`, `data.bin` `8259d529…e99d`, `image_reloc.bin` `eaf4c319…690b`. No firmware was executed; no keys were used; the NCA signature was not verified.
- Helper scripts (project `tools/`): `nfc_disasm.py` (disassemble/callers/xref; SHA-256 `b227cd56…ebab`), `nfc_provenance_audit.py` (string/xref scanner; SHA-256 `e62803e4…db3f`). No firmware/reference files were modified.
- Prior reports read: `.pz_tmp/mariko/reports/2026-12-20-task13-nfc-reachability/NFC_NFP_INPUT_REACHABILITY.md`, `.pz_tmp/mariko/reports/2026-12-13-vulnerability-hunt/task-5-nfc-nfp/TASK5_REPORT.md`, `.pz_tmp/mariko/reports/hypotheses/HYPOTHESIS_1_NFC_AMIIBO_RESEARCH.md`.

### 11.2 Key address → evidence map (all from `image_reloc.bin`, NSO VA)
| Address | Evidence |
|---|---|
| `0x100` / `0x150` / `0x160` | alloc/free wrappers; `0x100` calls `0x2aae0` and `0x12160`/`0x12110` |
| `0x1b0` | empty stub (`ret`) |
| `0x1e0`–`0x278` | init of `[0xff7f0]`/`[0xff7f8]` (ref-counted flag and client object) |
| `0x204`–`0x264` | `[0xff7f0]`/`[0xff7f8]` refcount init/release pattern (`0xb4754`/`0xb47d8`/`0x4ae84`) |
| `0x47100`, `0x4734c`, `0x47370`, `0x9e1c4`, `0x9e1f0` | Millau driver state machine, core loop, event handler |
| `0x4c304`, `0x4c424`, `0x4c784`, `0x4ca40` | internal client calls on `[0xff7f8]` |
| `0x55f38` | controller-command transaction helper (locks, `0x4c544`, `0x5613c`) |
| `0x5b610` / `0x623e0` | chunked fetch and response processing; count equality at `0x623e0`; final `cmp #0x21c` `0x5b874` |
| `0x5bd90` | tag profile + HMAC validation; `cmp x22,#0x21c` at `0x5bec0`; MAC cmp `0x5bfe4`–`0x5c030`; abort `0x5c038` |
| `0x5c040` / `0x5c360` | mount validation (`[+0x10]==0xa5` at `0x5c3dc`; MAC; abort `0x5c4e0`) |
| `0x5c4f0` | type dispatch (`ctx[0x350]==3 → 0x5a380`, `==2 → 0x5a0d0`) |
| `0x5c690` | semantic parser; `cmp x4,#0x21c` `0x5c6b0`; alloc `0x97` `0x5c77c`; alloc `0x404` `0x5c9c0`; bitfield unpack `0x5c788`–`0x5c9b8`; scan loops `0x5cb44`–`0x5d0b4`; frees `0x5d0e8`–`0x5d100`; **C1 call `0x5ca74`–`0x5cabc`** |
| `0x5ca8c`–`0x5ca98`, `0x5caac` | C1 arithmetic: `x25 = x19 + uxtb(w26-0xf)*4`, `x4 = (0x44 - (w26<<2)) & 0xfc` |
| `0x62bd0` | word loop `0x62c20`–`0x62ca0`, `ldr w8,[x20,x24,lsl#2]` at `0x62c40`, command build `0x62c30`–`0x62c68`, call `0x55f38` |
| `0x5d2c0` | mount; alloc `0x21c` `0x5d304`; type check at `0x5d3a0`–`0x5d3d4` (error `0x807f`); `0x5bd90` / `0x5c040` calls; stores `ctx[0x350]`, `ctx[0x2ac]`, `ctx[0x6c]=1` |
| `0x5d1a0` | profile check: `cmp x3,#0x21c` `0x5d1b0`; `[+0x5b]` selects `0xc0668`/`0xc064d`; `[+0xc]` compared `0x5d1e8`–`0x5d1f4`; error `0x16273`+`0x40c` on mismatch (`0x5d1cc`/`0x5d280`) |
| `0x5d5d0`/`0x5d6a0`/`0x5d540`/`0x5d900` | app-area copies; `0x5dfd4` `cmp w8,#0xd8; b.ls` → `0x887f` |
| `0x5e900`/`0x5ea?`/`0x5c690` | slot30 tag-info path; alloc `0x21c` `0x5e938`; `0x5ead0` fills buffer; fixed-offset output build `0x5e994`–`0x5ea9c` |
| `0x60160` / `0x603d0` | gated update/read path; gate `ctx[0x6c]`, `ctx[0x2ac]&2`; `cmp x21,#0x21c` → `0x605f4` |
| `0x60e80` / `0xa0560` | query returning packed value; `0xa0560` checks `[x0]` ∈ {8,0x10,0x20} and calls `0x9fa40` |
| `0x623e0` | response handling: type 3 count `[x21+0x80]` vs template count, `0xf4`-stride entries, copy `0x450`; type 7 → `0x55cac`; errors `0xb07f` |
| `0xfb9c8` / `0xfbe38` / `0xfc0f8` | NFP/NFC interface vtables (44 slots / subsets, shared thunks `0x56f50`–`0x57120`) |
| `0xfbd50` | dispatch vtable (`0x57160`, `0x57190`, `0x587d0`) |
| `0x1012c0`–`0x101318` | NDEF URI-prefix string pointer table (no code xref found) |
| `0xcf336`, `0xcf41e` | `"i2c"` / `"i2c:pcv"` device config strings (data ptrs `0x100430`/`0x100460`) |
| `0xb7a01` | `"rom:/ST21NFCD_01_05_6811.bin"` (ref `0x479ac`) |
| `0xb770d` | `"not_locked_tag"` setting read in `0x5bd90` (`0x5bdb8`–`0x5bdd8`) |
| `0xb7395` | `"nfp_tag_access"` → logging function `0x63400` only |

---

## 12. Self-review

Checklist against the task prompt and the global self-review instructions (each item DONE / PARTIAL / MISSING with evidence):

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Inventory NFC modules, services, drivers, transports, parser entry points | **PARTIAL** | §2 has modules/RTTI strings, NPDM service list, driver functions, 3 vtables, slot→handler map, parser entry points. Missing: exact SF command IDs (U3), exact identity of `[0xff7f8]` (U2), full enumeration of every handler function (only slot→inner-handler pointers mapped, not every handler body disassembled). |
| 2 | Trace data from physical interface through firmware/driver/service to each parser | **PARTIAL** | §3 traces service → 0x5b610 → 0x623e0 → 0x21c → parsers with addresses. Physical RF → controller MCU is UNKNOWN (opaque `ST21NFCD` blob, B1); controller → I2C → Millau driver is only structurally confirmed (state machine/event handler located, transport not traced byte-for-byte). |
| 3 | Identify framing, APDU, NDEF, TLV, vendor-specific record parsing | **PARTIAL** | §4: vendor-specific NFP tag-image format documented (0x21c, chunk framing, profile/HMAC, app area 0xd8, 0x7e descriptor, 0x97/0x404 tuple format). NDEF/TLV/APDU: negative evidence only (URI table unreferenced, no code refs) → marked UNKNOWN (U8). |
| 4 | For each parser list attacker-controlled fields: lengths, counts, offsets, types, nested records, payloads | **DONE** | §5 matrix F1–F15 with validation status; no attacker length/count/offset found to size an allocation; type field F1, payload F11, MAC F4, etc. |
| 5 | Check bounds, integer overflow, recursion/nesting, allocation sizing, copying, error handling | **DONE** (host parsers) | §6 tables of guards/aborts; overflow analysis; all allocation sizes constant; errors `0x1647f`, `0x807f`, `0x887f`, `0x927f`, `0x407f+1<<16`, `0xb07f`; C1/C1b flagged. Residual: C1 reachability (U4) and heap chunk rounding (U6) not resolved. |
| 6 | Determine whether malformed/truncated records can reach unsafe operations | **DONE** (reviewed paths) | §6.3: length `==0x21c` checks (fatal on mismatch), type/`0xa5`/MAC gates reject; §8.3 closure. Not proven for opaque controller parser (U1). |
| 7 | Analyse lifetime across async events, tag removal, timeout, cancellation | **PARTIAL** | §7: mutex + private-copy discipline confirmed; mount replacement order confirmed; state gates `0x57670`/`0x5d500`/`ctx[0x2ac]`/`ctx[0x6c]` documented. Missing: deactivate/removal/unmount teardown handler not fully disassembled (U7); timeout/cancel path not traced. Listed openly. |
| 8 | Separate physical tag data from internally generated / privileged IPC data | **DONE** | §3 separation bullets; F14/F15; `nfp_tag_access` log-string correction. |
| 9 | Reconcile prior NFC reports; remove unsupported reachability claims | **DONE** | §9: Task 5, Task 13 (0x16c correction), Hypothesis 1, `nfp_tag_access`. Claims scoped; no unsupported claim kept. |
| 10 | Required sections present | **DONE** | §1 Verdict, §2 Inventory, §3 Data flow, §4 Parser inventory, §5 Field matrix, §6 Bounds/allocation, §7 Async lifetime, §8 Candidate/closure, §9 Corrections, §10 Remaining unknowns, §11 Evidence/provenance, §12 Self-review. |
| 11 | Every parser claim has a complete provenance chain | **PARTIAL** | Host-side claims cite exact VAs and disassembly ranges in §11.2/§4. The RF→host chain is not complete (U1/U2) and is stated as such; no claim depends on the missing link except where explicitly marked STRONG INFERENCE/UNKNOWN. |
| 12 | Every attacker-controlled length/count/offset classified by validation status | **DONE** | §5 F1–F15; table explicitly states no tag-derived size/count used for allocation/loop bounds; C1/C1b marked unconfirmed. |
| 13 | Tag-removal and async error paths analysed | **PARTIAL** | §7 error paths (unlock/free) confirmed; removal/unmount teardown UNKNOWN (U7); marked. |
| 14 | No vulnerability claimed from parser presence alone | **DONE** | §1, §8: C1 explicitly "candidate, not a proven vulnerability"; no exploit claim; parser presence only used to define attack surface. |
| 15 | If physical input cannot reach an unsafe parser, name exact blocking boundary | **DONE** (with caveat) | §1 item 5 B1/B2/B3; §8.3. Because B1 is UNKNOWN, the verdict is PARTIAL CLOSURE, not "no unsafe parser reachable". |
| 16 | Static only, no untrusted payloads, own dump only, no modification of originals | **DONE** | §11.1: no execution, no keys, temp unpack under `.pz_tmp/nfc_audit/`, tools in `tools/`; source files untouched. |
| 17 | Verify addresses/hashes/counts against actual files | **DONE** | SHA-256 re-run at report time (`sha256sum`) for `main`, `main.npdm`, `ST21NFCD…bin`; all addresses re-read from `image_reloc.bin` during this session (disassembly outputs `f_5c690_*.txt`, tool runs); hashes of unpacked images and tools recorded in §11.1. |
| 18 | Verdict matches evidence; use UNKNOWN/PARTIAL where evidence missing | **DONE** | §1 says PARTIAL CLOSURE; unknowns U1–U11 listed; no bug/jailbreak claim without proof. |
| 19 | Fix what can be fixed; list unfixable gaps openly | **DONE** | Fixed prior-report offset error (0x16c), corrected `nfp_tag_access` role, added C1/C1b; unfixable gaps (controller blob U1, no runtime U10, command IDs U3) are listed in §10, not hidden. |
| 20 | Short Self-review section at end | **DONE** | This section. |

**Self-review result: PASS WITH OPEN ITEMS.** The report satisfies the deliverable structure and acceptance criteria to the extent static analysis of the available files allows. The main unresolved items are the opaque ST21NFCD controller firmware (B1/U1), the exact internal service identity (U2), SF command-ID mapping (U3), C1 reachability/effect (U4/U5/U6), and the removal/unmount teardown path (U7). None of these is hidden; each is marked UNKNOWN/PARTIAL with the exact reason. No vulnerability is claimed; the two bounds anomalies are reported as unconfirmed static candidates.
