# PHASE 11 TASK 11.5 — DESCRIPTOR TRUST, CALLER IDENTITY AND CSRNG WRITER BOUNDS

**Target:** Nintendo Switch Horizon OS 23.6.0. HOS 23.5.0 was not substituted.
**Scope:** Static, read-only analysis only. No Nintendo binary was executed. No key material, credential, token or personal data is included.
**Standing verdict through Phase 10:** no proven vulnerability, exploit, privilege escalation or jailbreak. Static analysis only; runtime NOT TESTED.

---

## 1. EXECUTIVE VERDICT

**Overall: PARTIAL / no vulnerability proven.**

- **Area 1 (kernel descriptor interpretation): PARTIAL.** The SVC entry path (exception vector → SVC64 dispatcher → SVC table at kernel offset `0x79518`) and the SVC 0x21 (`SendSyncRequest`) handle/capability validation path (`0x555b8 → 0x5c440`) were traced in the decrypted 23.6.0 kernel. The CMIF descriptor parser itself (descriptor type dispatch, length/alignment checks, mapping permissions, handle transfer and copy semantics) was **not** reached in this pass and remains **UNKNOWN**.
- **Area 2 (caller identity + authorization binding): PARTIAL.** An independent 23.6.0 bulk scan of all 76 `section0/main` images found 75 NSO0 images with 545 SFCI-header compare sites and 494 sites carrying the `0x1ba0a` unsupported-command error pattern; 1 non-NSO0 file was skipped and recorded. The Phase 10 “81 interface tables” corpus is missing, so that number cannot be reconciled. Kernel handle/session validation is evidenced; per-command caller identity/ACL enforcement was not found in the sampled wrappers, and service-manager/NPDM enforcement was not traced here.
- **Area 3 (CSRNG writer bounds): PARTIAL (SPL-side writer path characterized).** For `csrng` cmd 0 the handler reaches a writer via service-object vtable slot `+0x20` at thunk `0x820` (`ldp x0,x1,[x1]; b 0x10550`). Requested length is the descriptor pair length; the writer fills in chunks of at most `0x10000`, has a state-counter guard at `0x7ffffff0`, reseeds from SMC `0xC3000006` on failure, and can leave a partially written output buffer if a later chunk fails. Destination capacity is trusted from the CMIF context pair; whether the kernel validates/maps it is **UNKNOWN** (Area 1).
- **Area 4 (error-path + state consistency): PARTIAL.** Error returns for short message (`0x1940a`), bad SFCI magic (`0x1a60a`), unsupported command (`0x1ba0a`), handler failure and reply-length failures are evidenced in the `spl`/`csrng`/`settings` wrappers; the CSRNG handler is stack-only/stateless, while the PRNG state is global and mutates on successful calls. Full auditing of every command error path was not performed.
- **Area 5 (corpus corrections + claim traceability): PARTIAL.** Byte-verified in this pass: `set` table has **18 command slots** (`0x00..0x11`), and `set:sys` command range is **`0x00..0x150`** (bound `cmp w4,#0x150`). The Phase 10 report is **MISSING**; therefore the “descriptor bit-source arithmetic” and “unnamed count 10 not six” corrections are recorded as **PRIOR (source absent)** and the affected prior claims are **UNRESOLVED** pending recovery of that report. No attacker-controlled input → reachable path → unsafe/unauthorized operation → security consequence chain was proven.

**DeepSeek loop rounds run: 0.** No DeepSeek round (and no RedteamAgents fallback round) was run in this environment; chat.deepseek.com and the Project Zero workflow could not be operated from this workspace. Nothing in this report was changed by a DeepSeek round. This is stated honestly rather than claiming a loop that did not run.

---

## 2. INPUT VERIFICATION AND ARTIFACT MANIFEST

### 2.1 Workspace and corpus presence

- Real firmware tree present: `C:/Users/ISS/Documents/firmware switch/switch/switch/Firmware_23.6.0/` with **121 title directories** and **76 `section0/main` files** beneath `titles/`.
- A `switch.zip` archive and a `switch/` folder inside this project were **not** found in the workspace; the firmware tree above was the input used. Discord `#switch_zip` was not contacted (no Discord access in this environment).
- Prior reports present in the workspace: `PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md`, `PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md`, `PHASE9_03_NFC_LP2P_PEER_WKC_USB_HID_CLOSURE.md`, plus earlier provenance/audit reports.
- **Phase 10 report: MISSING** from the workspace. No Phase 10 file was reconstructed or invented. Phase 6/7/8/10 corpus reports required by the task are likewise not all present.
- Tooling actually used: Bun 1.4.2 scripts (plain JS) and a small ARM64 word decoder (`cert_callback_analysis/dis_image.mjs`), `xxd`, `sha256sum`. Ghidra, radare2/rizin, Capstone and hactool were **not** used in this pass. `node`, `python3` and `strings` were unavailable in the shell; Bun and custom scripts were used instead.

### 2.2 Exact artifact manifest (input artifacts)

| Artifact | Path | Size (bytes) | SHA-256 |
|---|---|---:|---|
| Settings NSO main | `C:/Users/ISS/Documents/firmware switch/switch/switch/Firmware_23.6.0/titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` | 293878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` |
| Settings flat image | `phase11_analysis/settings_23.6.0.image` | 708936 | `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` |
| package2 container | `C:/Users/ISS/Documents/firmware switch/switch/switch/Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2` | 2888192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` |
| Decrypted package2 body | `C:/Users/ISS/AppData/Local/Temp/kernel_0819.bin` | 2887680 | `d63fc451ae39c9e164fd12f711f894f55117d9f0f088e572df3102e6240c7131` |
| SPL flat image | `phase11_analysis/spl_23.6.0.image` | 225280 | `0b8e06c0434acc06a1fe6733422b1fc48cad0f64531785c9fb3d623861025d98` |

Notes:
- Settings NSO build ID (from NSO header): `3fac10e68e9f03152f3fe54db6876ad88bfbb609` (trailing zero padding in the 32-byte field omitted here as recorded by the tool). Text segment flat offset `0x0`, size `0x78ff4`; rodata `0x79000`, size `0x2e468`; data `0xa8000`, size `0x5148`.
- `kernel_0819.bin` is the decrypted package2 body; no key material is stored in or printed by this report. Kernel code/data occupies `0x0..0x8f000` as plaintext; INI1 starts at `0x8f000`; the SPL KIP is at INI1-related blob offset `0x26420c` (KIP title ID `0100000000000028`), unpacked to `spl_23.6.0.image`.
- The earlier Phase 9 statement that the kernel was compressed was corrected before this task: plaintext kernel instructions exist at `0x0`, `0x1000`, `0x40000`, `0x77000` etc.; that correction is retained here.
- No Nintendo binary was executed; the flat images were only read as data.

### 2.3 Address conventions

- Flat NSO/SPL images are **module-relative VAs starting at 0**; file offsets equal the low VA used in this report. SPL layout: text `@0x0`, rodata `@0x19000`, data `@0x20000`, BSS `@0x23000` (BSS not materialized).
- Settings flat image: text `@0x0`, rodata `@0x79000`, data `@0xa8000`.
- `kernel_0819.bin` offsets are blob offsets and equal low VA with text base 0. SVC handler table base is `0x79518` (0xc0 entries of 8-byte low VAs).
- All offsets are hexadecimal unless marked decimal. “qword” means little-endian 64-bit.

---

## 3. AREA FINDINGS SHEETS

### Area 1 — Kernel descriptor interpretation

**Status: PARTIAL. Core descriptor parser: UNKNOWN.**

Proven (VERIFIED from `kernel_0819.bin` bytes):
- Exception entry at `0x63c10`; `mrs x16, esr_el1` at `0x63c14` (opcode `0xd5385210`). EC paths branch to `0x63dc0` (0x11), `0x63dc8` (0x15 = SVC64) and others.
- The SVC64 path at `0x63dc8` branches to `0x65214`; the SVC dispatcher reads `esr_el1` at `0x65268` (opcode `0xd5385208`) and selects handlers from the table at `0x79518`.
- SVC table entries: `0x20 → 0x65154` (`SendSyncRequestLight`), `0x21 → 0x555b8` (`SendSyncRequest`), `0x22 → 0x555e4` (`SendSyncRequestWithUserBuffer`), `0x23 → 0x55610`, `0x7f → 0x65094`.
- SVC 0x21 stub `0x555b8` saves `x0..x7`, calls `0x5c440`, returns its result. SVC 0x22 stub `0x555e4` calls `0x5cc50`; the head of `0x5cc50` checks `x0`/`x1` user-buffer alignment (`ands sp,x0,#0xfff`; `and x8,x19,#0xfff`) and zero/size relationships before continuing.
- `0x5c440` performs handle/capability validation for the handle in `w0`: bits 30–31 must be zero (`ubfm w10,w0,#30,#31; cbnz → reject`); `w0 >= 0x8000`; index `w0 & 0x7fff` compared with the handle-table count at `[handle_table+0xb58]`; object pointer loaded from `[table+0xb50+index*8]`; generation check `ubfm w11,w0,#15,#31` against the per-entry generation word; object flags at `[object+0xc] & 0xd00` must be non-zero; object reference is taken. Failure returns `0xe401`; missing/zero object returns `0xe401` via `0x5c67c`.
- Invalid-handle/zero-object path calls `0x4c620`; success calls `0xf0e0` with the looked-up object.

Not proven / UNKNOWN:
- The actual HIPC/CMIF message and descriptor interpretation in kernel (how the 16-byte CMIF header and buffer descriptors are decoded, type dispatch, length/alignment bounds, destination mapping, copy direction, permission checks and handle transfer) was **not located**. `0xf0e0` is a large object/message setup routine and was not traced to the copy sink.
- Observation, unresolved: SPL’s wrapper at `0x14340` executes SVC `0x7f` (`0xd4000fe1`) after loading `x0..x7`; the kernel SVC 0x7f table entry is `0x65094`, whose instructions zero `x0..x7` and return. How SPL’s SMC-function-ID calls (e.g. `0xC3000006`) reach EL3 through this path is **UNKNOWN** and was not inferred further.

### Area 2 — Caller identity + authorization binding (and interface tables beyond set cmd 10 / csrng cmd 0)

**Status: PARTIAL.**

Independent bulk scan (`scanner_iface_scan.mjs`; output `interface_tables.tsv/json`):
- Input: 76 `section0/main` files under the 23.6.0 titles tree.
- 75 parsed as NSO0; **1 error**: `01008bb00013c000_Application/Program/.../section0/main` is not NSO0 (`ERROR:not NSO0`).
- Across the 75 parsed main images: **545** SFCI-magic compare-check sites (`movz #0x4653` + `movk #0x4943,lsl#16` followed by a compare using the same register), and **494** sites with the unsupported-command error pattern `0x1ba0a` (`movz #0xba0a` + `movk #1,lsl#16`). Highest counts: `ns` 61/46, `am` 51/46, `account` 33/18, `psc` 31/31, `bcat` 22/22, `glue` 21/20, `olsc` 17/12, `audio` 16/16.
- This is **not** equal to the prior “81 interface tables” figure. Because the Phase 10 report is MISSING, the prior figure’s definition (service count vs interface table count vs named/unnamed split) cannot be checked. Own count and prior count are reported separately; claim remains **UNRESOLVED**.

Settings service wrapper mapping (VERIFIED from `settings_23.6.0.image`):
- Object/wrapper pointer table at `0xa9598..`: `0xa9598=0x28dc0`, `0xa95a0=0x2a220`, `0xa95a8=0x2d380`, `0xa95b0=0x2e510`, `0xa95b8=0x2ea20`.
- Registration sites in `settings` text reference service strings: `0x8888d = "set"` (wrapper `0x28dc0`), `0x88a6e = "set:cal"` (wrapper `0x2a220`), `0x89232 = "set:sys"` (wrapper `0x2ea20`), `0x8904e = "set:fd"` (wrapper `0x2d380`). The remaining wrapper `0x2e510` (3 commands) and `0x6cd80` (5 commands) are settings server wrappers whose service-name binding was not resolved in this pass (UNKNOWN). `0x2e510` is referenced from the object-table area at `0xac348`.
- Dispatcher command bounds:
  - `set`: wrapper `0x28dc0` → dispatcher `0x28ed0`; `cmp w4,#0x11; b.hi default` at `0x28ef0/0x28ef4`; jump table `0x8860e`; command slots `0x00..0x11` (**18 entries**). Slots for `0xd..0x10` go to default `0x2936c`. The earlier closed set cmd 10 negative result is cited only as boundary: table slot `0xa` (`0x28fe8`) branches to `0x29bd0`; it was not reopened.
  - `set:cal`: wrapper `0x2a220` → dispatcher `0x2a330`; `cmp w4,#0x77; b.hi` at `0x2a350/0x2a354`; slots `0x00..0x77`.
  - `set:fd`: wrapper `0x2d380` → dispatcher `0x2d490`; `sub w9,w4,#2` at `0x2d4a4`, `cmp w9,#0x19; b.hi` at `0x2d4b4/0x2d4b8`; valid commands `0x02..0x1b` (commands 0/1 fall to default because of unsigned underflow).
  - `set:sys`: wrapper `0x2ea20` → dispatcher `0x2eb30`; `cmp w4,#0x150; b.hi` at `0x2eb30/0x2eb34`; jump table `0x8873c` (byte table); command range **`0x000..0x150`** (337 slots). The set vs set:sys cmd 10 distinction stands; set:sys cmd 10 was not re-audited in this pass.

Caller identity / authorization:
- Kernel SVC 0x21 handle check (Area 1) establishes capability validation for the session handle; it does not inspect PID/ACI.
- Sampled wrappers (`csrng` `0x1ef0`, `spl` `0x1550`, settings wrappers) receive `(x0=service object, x1=CMIF context, x2=message pair)` and check only message length, SFCI magic and command ID; no caller identity/ACI/PID check appears in these dispatch paths. Caller identity at service level is therefore expected to be bound at service connect / NPDM ACL (service manager), which was **not traced** here → authorization binding per command remains PARTIAL/UNKNOWN.
- NPDM ACL contents were noted only from prior context (settings NPDM allows hosts set/set:cal/set:fd/set:sys and uses accesses fatal:u, fsp-srv, spl:); no new independent NPDM parse was performed in this pass, so that item is PRIOR/not re-verified.

### Area 3 — CSRNG writer bounds

**Status: PARTIAL. SPL-side writer bounds characterized; upstream capacity enforcement UNKNOWN.**

Proven (VERIFIED from `spl_23.6.0.image`; excerpts in `spl_csrng_disasm.txt`):
- Server wrapper function-pointer table at `0x206a8..0x206e0`: `0x206a8=0x1550` (`spl:`), `0x206b0=0x1ef0` (`csrng`), `0x206b8=0x2180`, `0x206c0=0x3170`, `0x206c8=0x3af0`, `0x206d0=0x4160`, `0x206d8=0x50c0`.
- `csrng` wrapper `0x1ef0`: message length must be ≥ `0x10` (`sub x9,x9,#0x10; b.cc 0x1f54` → error `0x1940a`); SFCI magic `0x49434653` checked at `0x1f18..0x1f28` (mismatch → `0x1a60a`); command read from `[msg+8]` at `0x1f2c`; **only command 0 accepted** (`cbz w8,0x1f84`; else `0x1ba0a` at `0x1f3c`). Command 0 calls handler `0x2010` with the service object, CMIF context and output struct.
- Handler `0x2010`: calls CMIF context vtable `+0x0` (template parse with metadata pointer from `[0x210f8]`), then context vtable `+0x10` (descriptor decode into `sp+0x10`), loads the resulting pair `{x8,x9}` into `sp`, and calls service-object vtable slot `+0x20` with `x0=object, x1=sp` at `0x208c..0x2094`.
- Interface-data tables in SPL rodata (bases `0x200b0`, `0x20100`, `0x20150`, `0x20200`, `0x202d8`, `0x203a0`, `0x20498`) all have qword `0x820` at slot `+0x20` (second-pass check). The csrng service object’s actual vtable pointer was not dynamically resolved; that the invoked slot is the `0x820` writer is **INFERRED** from the shared-table evidence and handler call shape.
- Writer thunk `0x820`: `ldp x0,x1,[x1]` (loads `{ptr,len}` from the descriptor pair) then `b 0x10550`. Thus `x0=buffer pointer`, `x1=requested length`.
- `0x10550`: if length is zero returns `0` (`0x10644..0x10648`) without writing. Otherwise it loops, choosing a chunk of `min(remaining, 0x10000)` (`cmp x8,#0x10000; csel x22,x8,x24` at `0x105a8..0x105b4`), calling `0x10680(state=0x34788, dst+offset, chunk)`. On success it advances by chunk; on failure (`w0==0`) it attempts a reseed: SMC wrapper `0x14010` (SMC ID `0xC3000006`, GenerateRandomBytes) with size `0x20` at `0x105dc`; if that returns 0 it installs the reseeded state via `0x107f0` and retries `0x10680` (`0x10634`); if reseed fails it returns an error computed as `0x1a | (w0<<9)` or `0xca1a` (`0x1064c..0x1065c`).
- `0x10680` (PRNG fill): rejects chunk length `> 0x10000` (`cmp x2,#0x10000; b.ls` else return 0 at `0x10680..0x1068c`); rejects state counter `[state+0x110] > 0x7ffffff0` (`ldr w8,[x0,#0x110]; cmp w8,#0x7ffffff0; b.le` else return 0 at `0x106a8..0x106b8`); fills 16-byte blocks and copies the final partial block (`and x2,x20,#0xf` at `0x107a0`) with `0x145f0`; increments `[state+0x110]` and returns 1. On accepted input it writes exactly the chunk length.
- Requested vs written: on success the writer writes exactly the descriptor pair length; it has no separate destination-capacity field or check beyond the `len` it receives from the CMIF context decode. On mid-operation failure after ≥1 chunk, already-written bytes remain in the output buffer (partial write; no rollback/zeroization observed). The descriptor decode (`context vtable +0x10`) and kernel mapping/capacity enforcement are outside the traced SPL code → **UNKNOWN** (Area 1).
- Seed path: SMC ID scan over SPL found 17 wrappers with `0xC300xxxx` IDs; `0xC3000006` is at wrapper `0x14010`, which enforces `x1 ≤ 0x38` and status 0 before copying `x1` bytes from its stack result (`0x14050..0x14070`). Direct callers of `0x14010` are only `0x104dc` and `0x105dc` (RNG init/reseed), not every csrng request. The PRNG state is at `0x34788` in SPL BSS, initialized by `0x104b0` (called from SPL init at `0x10c7c`).

### Area 4 — Error-path + state consistency

**Status: PARTIAL.**

Proven:
- Wrapper common error mapping (SPL `0x1ef0`, settings wrappers `0x28dc0`, `0x2a220`, `0x2d380`, `0x2e510`, `0x2ea20`, `0x6cd80`): short message → `0x1940a`; wrong SFCI magic → `0x1a60a`; unsupported command → `0x1ba0a`; if a response pointer exists, the wrapper writes SFCO magic (`0x4f434653`) and error/result into the reply (`0x1fc0..`, `0x2a2e4..`, `0x2d444..`, `0x2e5d4..`, `0x2eae4..`, `0x6ce44..`) and calls context vtable `+0x50`; otherwise error path calls abort routine `0x78d0`/`0x49b10`.
- csrng handler `0x2010`: template/decode failure returns the context error directly; service-object method error (`w0 != 0`) enters `0x20c4`: calls context vtable `+0x48` with size `0x10`, checks returned buffer length ≥ `0x10`, stores the reply pointer or returns `0x1940a`, and propagates the original method error; success path calls context vtable `+0x28`, requires reply length ≥ `0x10`, writes the reply header/pointer, calls `+0x30`, and returns 0. On response pointer null with w0==0 it aborts via `0x78d0` (`0x1ffc..0x2000`).
- State: the csrng handler/wrapper uses stack storage and no per-session heap or persistent handle lookup in the traced path; repeated calls do not accumulate server-side per-client state. Global PRNG state at `0x34788` mutates on each successful chunk (counter at `+0x110`, block/state bytes at `+0xb0`, `+0xc0`, `+0xf0..0x10f`). Failure before any write leaves the PRNG counter unchanged for that call; successful chunks advance it even if a later chunk fails (reseed-failure error), leaving partial output as noted. No cleanup bug or use-after-free was observed in the traced slice; exhaustive audit of every command was not done.

### Area 5 — Corpus corrections + claim traceability

**Status: PARTIAL.**

| Prior claim / correction | Status after this pass | Evidence / note |
|---|---|---|
| Descriptor bit-source arithmetic (Phase 10 correction) | PRIOR, UNRESOLVED | Phase 10 report MISSING; bitfield decode for CMIF descriptors was not re-derived from bytes in this pass. Correction is accepted as prior project guidance only, not byte-verified here. |
| “Unnamed count 10 not six” (Phase 10 correction) | PRIOR, UNRESOLVED | Phase 10 report MISSING; own 23.6.0 scan found 545 SFCI compare sites / 494 unsupported-error sites across 75 parsed main images, which does not determine named/unnamed counts as defined by Phase 10. |
| `set` table 18 entries vs 19 | **RETAINED / CONFIRMED** | Dispatcher `0x28ed0`: `cmp w4,#0x11` → 18 slots `0x00..0x11`; 4 slots (`0xd..0x10`) default to `0x2936c`. `set` table has 18 entries, matching correction. |
| `set:sys` range (Phase 10 correction) | **NARROWED / CONFIRMED** | `set:sys` wrapper `0x2ea20` → dispatcher `0x2eb30`: `cmp w4,#0x150`, jump table `0x8873c`, command slots `0x000..0x150` (337). `set:cal` is `0x00..0x77`; `set:fd` is `0x02..0x1b`. |
| Set cmd 10 verified negative (0x80-byte output descriptor ignored, no downstream reader) | **RETAINED as CLOSED boundary** | Not reopened in this task; cited only as boundary. `set` cmd `0xa` handler target is `0x29bd0` (`0x28fe8` branch). Set vs set:sys cmd 10 distinction stands. |
| “81 interface tables” figure | UNRESOLVED | Phase 10 report MISSING; own scan count is 545 check sites / 494 error-pattern sites / 75 NSO0 titles, not 81. Definitions and scope cannot be reconciled from available files. |
| Phase 9 kernel-compression claim | **RETRACTED** (already corrected earlier, retained) | `kernel_0819.bin` contains plaintext kernel code at `0x0..0x8f000`; INI1 at `0x8f000`; tail code at `0x2bb000`. Not a new finding of this task; recorded for traceability. |
| No vulnerability / static only / runtime NOT TESTED | **RETAINED** | No attacker-controlled input → reachable path → unsafe operation → security consequence chain was demonstrated. |

---

## 4. SCANNER METHODOLOGY AND HOTSPOT INVENTORY

Method (Phase 2 bulk scan):
1. Walk every `section0/main` under the 23.6.0 titles tree; parse NSO0 with `cert_callback_analysis/nso_tools.mjs` (`parseNso`) to build the uncompressed flat image; compute SHA-256 of each flat image, NSO header size and build ID.
2. Scan 4-byte-aligned instructions for `movz wR,#0x4653` immediately followed by `movk wR,#0x4943,lsl#16` (SFCI magic builder), then look ahead ≤48 bytes for a register `cmp` using `wR` to classify it as a header check. Separately count sites with `movz #0xba0a` + `movk #1,lsl#16` (0x1ba0a unsupported-command error pattern).
3. Output one row per file to `interface_tables.tsv` and JSON with per-file image hash, size, and check PCs.

Hotspots flagged for deep read:
- Kernel SVC dispatcher / exception entry: `kernel_0819.bin` `0x63c10`, `0x65214`, SVC table `0x79518`, `0x555b8`, `0x5c440`, `0x5cc50` (Area 1).
- SPL `csrng` server path: `0x1ef0` wrapper, `0x2010` handler, interface tables around `0x200b0..0x20498`, writer thunk `0x820` → `0x10550` / `0x10680`, SMC wrapper `0x14010` (Areas 3/4).
- Settings service wrappers/dispatchers: `0x28dc0/0x28ed0` (`set`), `0x2a220/0x2a330` (`set:cal`), `0x2d380/0x2d490` (`set:fd`), `0x2e510` (unresolved), `0x2ea20/0x2eb30` (`set:sys`), `0x6cd80/0x6ce90` (unresolved) (Areas 2/5).

Limitations: the scanner is a byte-pattern heuristic; it does not prove which SFCI sites belong to server wrappers vs other protocol code, nor does it decode every jump table. It counts 545/494 sites across 75 images; a full function-level deduplication was not done.

---

## 5. DEEP-READ EVIDENCE (INSTRUCTIONS AND XREFS)

Key excerpts (full text in `spl_csrng_disasm.txt`, `kernel_svc_disasm.txt`, `settings_dispatch_disasm.txt`):

- **SPL `csrng` wrapper** (`0x1ef0`):
  - `0x1f08 sub x9, x9, #0x10` / `0x1f0c b.cc 0x1f54` → `0x1940a`.
  - `0x1f18 movz w10,#0x4653`; `0x1f1c movk w10,#0x4943,lsl#16`; `0x1f20 ldr w9,[x8]`; `0x1f24 cmp w9,w10`; `0x1f28 b.ne 0x1f6c` → `0x1a60a`.
  - `0x1f2c ldr w8,[x8,#8]`; `0x1f38 cbz w8,0x1f84`; else `0x1f3c movz w0,#0xba0a` + `0x1f40 movk w0,#1,lsl#16`.
  - `0x1f84` calls `0x2010`; `0x1fcc/0x1fd0` write SFCO magic `0x4f434653` at `[x8]`, result `w0` at `[x8+8]`, and constant `0xbde33ed4` at `[x8+0xc]`, then call context `+0x50`.
- **SPL handler** (`0x2010`): context `+0x0` at `0x2048`; context `+0x10` at `0x2074`; pair load `0x207c ldp x8,x9,[sp,#0x10]`; `0x208c ldr x8,[x21]`; `0x2090 ldr x8,[x8,#0x20]`; `0x2094 blr x8`; error path `0x20c4` (`context +0x48`, `w2=0x10`); success `0x2118` (`context +0x28`), `0x2130` length check ≥`0x10`, `0x2154` (`context +0x30`).
- **Writer** (`0x820`): `0x820 ldp x0,x1,[x1]`; `0x824 b 0x10550` (word `0x14003f4b`). **`0x10550`** chunk logic at `0x105a8` (`cmp x8,#0x10000`), `0x105b4 csel x22,x8,x24`; reseed branch at `0x105dc bl 0x14010`; error return `0x1064c..0x1065c`. **`0x10680`** checks `0x10680 cmp x2,#0x10000`; `0x106a8 ldr w8,[x0,#0x110]`; `0x106ac orr w9,wzr,#0x7ffffff0`; `0x106b4 cmp w8,w9`; tail copy `0x1079c..0x107a4`.
- **SPL SMC wrapper** (`0x14010`): `0x14028 movz w8,#6`; `0x1402c movk w8,#0xc300,lsl#16`; SVC-like dispatcher call `0x1404c bl 0x14340`; bounds `0x14054 cmp x19,#0x38`; result copy `0x1406c bl 0x145f0`.
- **Settings** wrappers: `0x28de8`, `0x2a248`, `0x2d3a8`, `0x2e538`, `0x2ea48`, `0x6cda8` share the `movz #0x4653` / `movk #0x4943,lsl#16` + `ldr w?,[msg]` + `cmp` check pattern; dispatcher bounds listed in Area 2.
- **Kernel** SVC handler: `0x555b8 stp x29,x30,[sp,#-16]!`; `0x555c4 bl 0x5c440`; `0x5c440` handle validation as in Area 1; SVC table at `0x79518` entries confirmed (second pass).

Cross-reference method: `blscan.mjs` (exact BL target scan), `brscan.mjs` (B/BL target range scan), `findref.mjs` (aligned 4/8-byte literal reference scan), `adrref.mjs` (ADR page+offset scan), `smcscan.mjs` (adjacent `movz`/`movk` SMC-ID scan). Raw `xxd` was used to read qword tables and string bytes.

---

## 6. INDEPENDENT SECOND PASS

A separate script (`second_pass.mjs`, output `second_pass_output.txt`) re-derived hashes and key constants by reading the raw image bytes independently of the first-pass disassembly listing. Results:
- Hashes reconfirmed: SPL `0b8e06c0434acc06a1fe6733422b1fc48cad0f64531785c9fb3d623861025d98` (225280 B); settings `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` (708936 B); kernel body `d63fc451ae39c9e164fd12f711f894f55117d9f0f088e572df3102e6240c7131` (2887680 B).
- SPL csrng immediates reconfirmed at `0x1f18/0x1f1c` (`0x4653`,`0x4943`), cmd `cbz` opcode `0x34000268` at `0x1f38`, error immediates `0xba0a`/`0x1` at `0x1f3c/0x1f40`, call target `0x2010` from `0x1f94`.
- All seven candidate interface tables (`0x200b0`, `0x20100`, `0x20150`, `0x20200`, `0x202d8`, `0x203a0`, `0x20498`) have qword `0x820` at `+0x20`; thunk instructions `0xa9400420` and `0x14003f4b` reconfirmed.
- SMC-ID mapping reconfirmed for 16 wrappers (`0xC3000006` at `0x14010`, etc.).
- Settings bounds reconfirmed: `set` `cmp w4,#0x11` at `0x28ef0`; `set:cal` `cmp w4,#0x77` at `0x2a350`; `set:sys` `cmp w4,#0x150` at `0x2eb30`; `set:fd` corrected by second pass to the `sub w9,w4,#2` + `cmp w9,#0x19` pattern (`0x51000889` at `0x2d4a4`, `0x7100653f` at `0x2d4b4`), which the first-pass “direct cmp w4” search had missed.
- Object-table qwords `0xa9598=0x28dc0`, `0xa95a0=0x2a220`, `0xa95a8=0x2d380`, `0xa95b0=0x2e510`, `0xa95b8=0x2ea20` reconfirmed.
- Kernel SVC table entries reconfirmed: `0x20→0x65154`, `0x21→0x555b8`, `0x22→0x555e4`, `0x23→0x55610`, `0x7f→0x65094`; `mrs esr_el1` opcodes `0xd5385210` at `0x63c14` and `0xd5385208` at `0x65268`.

Challenges to conclusions from the second pass:
- The first-pass claim of a direct `cmp w4` bound for `set:fd` was wrong; corrected to the subtract/unsigned compare form.
- The CSRNG service object’s literal vtable pointer was not observed being loaded at runtime; the slot-`+0x20` → `0x820` link is inferred from the shared table layout and handler call shape, not dynamically proven.

---

## 7. EVIDENCE FILES (NAME, SIZE, SHA-256)

All in `phase11_05_evidence/`:

| File | Size (bytes) | SHA-256 |
|---|---:|---|
| `artifact_manifest.tsv` | 2176 | `9a3ac2cc590442952c506752357b84111390a5dbece32a0cf5cb94d5e6939bfe` |
| `interface_tables.tsv` | 22283 | `88d3bea2ac763cecd399cc27b0972f9ce9f30cd9bf203d37bd3a36dd348cc7c0` |
| `interface_tables.json` | 35856 | `7f124031406811412b32b52dafa2be3ab19b2aabb7b4b3816d86027ace766175` |
| `spl_csrng_disasm.txt` | 12639 | `64d9b307832d6f7f963cd5bdb35958fe15c5b787129cc02a8c90a33da21e8a37` |
| `kernel_svc_disasm.txt` | 8336 | `d4f9dce98f7213e51109e10ff62bbb06c747ab24d73af3cdc9f29044b1b79d05` |
| `settings_dispatch_disasm.txt` | 3585 | `a15b4ea7e89caad032da0cdce1f6985aebc03bcad1869bb8faf328b5064edf83` |
| `second_pass.mjs` | 3052 | `55d8e2b09dc145ee5225ca3b4a87a30eb2313e7fd06c59cdae146ff8f89f3f1b` |
| `second_pass_output.txt` | 1635 | `06f7c6dc958d28d5fa59cb6b61b20252c1f4f57a665ad9d854839f5fd549d6f6` |
| `scanner_iface_scan.mjs` | 2716 | `832fe5ad859becf4bb2ce7bfb2f5725132fd2d41972a658970d3e920bdc0919b` |
| `scanner_smcscan.mjs` | 653 | `cdfc08c283111d88af4d5e44f4187baa3dfd3dff6ffbb3e25ebced1626b4bd17` |
| `scanner_blscan.mjs` | 455 | `93b609e6db1c2374792d2e24193b7c942ebb57ce91348f9caea9ba84ac8725eb` |
| `scanner_brscan.mjs` | 516 | `3c1a972e82594468ba147315508a094983e95573aa761fea8508cde1d0f01b7c` |
| `scanner_findref.mjs` | 427 | `1f420a80122eb7890b5ddb109caa85e153d4a2ae42b8de621673fd0ce2946db4` |
| `scanner_adrref.mjs` | 964 | `49c53d021294683bafc38e05804c4b8cba4573974900a5b9ec52435cc00401a3` |

All files are plain text; no binaries, archives or secrets are included. Scanner scripts are submitted as text only and were not executed by reviewers. Only Bun was used to run the project’s own analysis scripts; no report script or Nintendo binary was executed.

---

## 8. DEEPSEEK LOOP / REDTEAMAGENTS FALLBACK DISCLOSURE

- DeepSeek rounds run: **0**.
- RedteamAgents fallback rounds run: **0**.
- Reason: this environment has no interactive chat.deepseek.com session or RedteamAgents tool; the mandated loop could not be performed. No output was sent to DeepSeek and no prompt was received back. This report is the own-AI first pass only; independent second-pass checks were done locally with a separate byte-reading script.

---

## 9. PER-AREA STATUS

| Area | Status | Reason |
|---|---|---|
| 1. Kernel descriptor interpretation | **PARTIAL** | SVC entry/table and SVC 0x21 handle/session validation traced in bytes; descriptor parser/copy/validation not reached (UNKNOWN). |
| 2. Caller identity + authorization binding | **PARTIAL** | SVC 0x21 capability check evidenced; wrappers show no per-command identity check; service-manager/NPDM enforcement untraced; 545/494 scan counts do not reconcile with missing Phase 10 “81 tables”. |
| 3. CSRNG writer bounds | **PARTIAL** | SPL writer path, chunk/state bounds, reseed and partial-write behavior evidenced; descriptor capacity/kernel mapping upstream UNKNOWN; concrete vtable pointer inferred. |
| 4. Error-path + state consistency | **PARTIAL** | Wrapper and handler error paths plus PRNG state behavior evidenced in sampled code; exhaustive all-command audit not done. |
| 5. Corpus corrections + claim traceability | **PARTIAL** | set 18 entries and set:sys 0..0x150 byte-verified; Phase 10 report missing so bit-source arithmetic and unnamed count corrections are PRIOR/UNRESOLVED; 81 count unresolved. |

---

## 10. OPEN QUESTIONS AND REPRODUCIBLE NEXT STEPS

1. Recover the **Phase 10 report** (and missing Phase 6/7/8 corpus files) from Discord `#switch_zip` or the project archive; reconcile “81 interface tables”, “unnamed count 10 not six”, and “descriptor bit-source arithmetic” against the definitions used there.
2. Trace kernel SVC 0x21 `0x5c440 → 0xf0e0` (and SVC 0x22 `0x5cc50`) into the actual HIPC/CMIF message parser and descriptor copy/mapping code; identify descriptor type dispatch, length/alignment checks, permissions, and handle transfer with instruction addresses.
3. Identify the concrete CSRNG service-object vtable pointer (constructor/registration path for wrapper `0x1ef0`) and verify that slot `+0x20` always resolves to `0x820`; trace CMIF context vtable `+0x10` implementation to prove where the `{ptr,len}` pair comes from and whether the kernel enforces the destination mapping/capacity.
4. Trace SVC 0x7f (`0x65094` zeroing x0..x7) versus SPL `0x14340`/SMC wrappers to explain how SPL `0xC300xxxx` calls reach EL3; disassemble `0x650b8`/`0x61d80` and SPL boot flow.
5. Resolve settings wrappers `0x2e510` (object `0xa95b0`) and `0x6cd80` to service names; inspect `0x2eb30` set:sys jump table entry for cmd 10 and confirm distribution of set:sys vs set command 10 without reopening the closed `set` cmd 10 result.
6. Trace service connection and NPDM ACL enforcement (service manager) for caller identity/authorization per service; verify NPDM ACL entries independently rather than relying on prior notes.
7. If a runtime environment is later authorized, test descriptor error cases and CSRNG partial-failure behavior on own device/own dump only; static analysis first and no untrusted payloads.

---

## GLOBAL SELF-REVIEW

**Area verdicts and reasons**
1. **Kernel descriptor interpretation — PARTIAL.** The SVC64 entry, SVC table, SVC 0x21/0x22 entry stubs and the handle-table/capability validation in `0x5c440` were read and rechecked. The kernel CMIF descriptor parser (types, lengths, alignment, mapping, permissions, handle transfer, copy) was not reached; it remains UNKNOWN.
2. **Caller identity + authorization binding — PARTIAL.** A 23.6.0 scan of 76 main images (75 NSO0) produced 545 SFCI check sites and 494 unsupported-command error sites; sampled handlers contain no caller-identity check, while kernel handle validation is evidenced. Service-manager/NPDM authorization and reconciliation with the missing Phase 10 “81 interface tables” were not completed.
3. **CSRNG writer bounds — PARTIAL.** The SPL `csrng` cmd 0 path, writer thunk `0x820 → 0x10550`, PRNG fill `0x10680`, chunk bound `0x10000`, counter guard `0x7ffffff0`, SMC seed wrapper `0x14010` (`0xC3000006`), requested-vs-written behavior and partial-write-on-failure were evidenced from bytes. Destination capacity/mapping validation upstream in the kernel is UNKNOWN; the concrete vtable pointer was inferred, not dynamically observed.
4. **Error-path + state consistency — PARTIAL.** Wrapper error codes (`0x1940a`, `0x1a60a`, `0x1ba0a`), reply construction and csrng handler error/success flow were read; the handler is stateless per call while global PRNG state mutates and can leave partial output on later-chunk failure. No exhaustive audit of all commands was done.
5. **Corpus corrections + claim traceability — PARTIAL.** `set` 18-slot table (`0x00..0x11`) and `set:sys` range `0x000..0x150` were byte-verified; `set:cal` (`0x00..0x77`) and `set:fd` (`0x02..0x1b`) were also derived. The Phase 10 report is MISSING, so descriptor bit-source arithmetic and “unnamed count 10 not six” are recorded as PRIOR and UNRESOLVED; the 81-table count is UNRESOLVED against own 545/494 scan counts.

**Unavailable inputs, unverified callers, unresolved checks, untested runtime conditions**
- Unavailable/missing: Phase 10 report and Phase 6/7/8/10 corpus reports; `switch.zip` archive not found in workspace; no Discord access; full title-level mapping of every SFCI site to service names was not done; one main image (`01008bb00013c000_Application`) was not NSO0 and was skipped.
- Unverified callers: no dynamic call trace; client-side callers of the 545 SFCI sites were not enumerated beyond reading wrapper patterns; NPDM ACL consumers not traced.
- Unresolved checks: kernel descriptor parse/copy; CMIF context `+0x10` descriptor decode provenance; concrete CSRNG service vtable pointer; SVC 0x7f / SMC EL3 path; settings `0x2e510`/`0x6cd80` service names; set:sys and other command error paths outside sampled slices.
- Untested runtime conditions: no HOS 23.6.0 runtime testing, no execution of Nintendo binaries, no payload or exploit testing, HOS 23.5.0 comparison not performed.

**Independent recheck confirmation**
Every cited address, hash and instruction in the findings came from direct reads of the listed images with custom scripts and `xxd`; `second_pass.mjs` independently re-read the bytes and reconfirmed hashes, SPL csrng constants, seven vtable candidates, 16 SMC IDs, settings bounds and object-table qwords, and corrected the first-pass `set:fd` bound pattern. Deep-read disassembly excerpts are stored as text evidence. Items marked PRIOR (descriptor bit arithmetic, unnamed count, NPDM ACL detail) were not independently rechecked because their source report is missing. The `0x820`/vtable link is explicitly marked INFERRED, not byte-proven at runtime.

**Safety and secrecy confirmation**
No Nintendo binary or report script was executed. Only the project’s own Bun analysis scripts read local files as data. No `prod.keys`, keys, credentials, tokens or personal data were displayed, copied, stored or transmitted. No firmware was updated, no external target was contacted, and no exploit was attempted.

**Complete chain statement**
No complete attacker-controlled input → reachable path → unsafe or unauthorized operation → security consequence chain was proven. Confirmed facts are separated from strong inferences and speculation in the area sheets; negative results (no descriptor parser reached, no vulnerability proven, 0 DeepSeek rounds) are stated explicitly.
