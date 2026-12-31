# PHASE 10 — TASK 10.1: PRIVILEGED ENTRY, FILESYSTEM AND GPU BOUNDARY CLOSURE

Target: Nintendo Switch Horizon OS 23.6.0 (HOS 23.6.0). HOS 23.5.0 is comparison-only and was not used for any finding in this report.
Mode: static, read-only analysis. No Nintendo binary or report script was executed. No console or live test was used.
Report date: 2026-12-31.

## 1. Executive verdict

**PARTIAL / NO COMPLETE SECURITY CHAIN PROVEN.**

The static evidence proves the following for HOS 23.6.0:

1. **Process/service trust is declared, not proven at runtime.** The extracted Program NPDMs contain 76 records; 54 declare client access to `fsp-srv`, and only the non-system Application `01008bb00013c000` declares client access to `nvdrv`. `nvservices` (`0100000000000019`) has host permission for the `nvdrv` family, `nvdrvdbg`, `nvdbg:d`, `nvgem:c` and `nvgem:cd`, and its registration routine registers those names. NPDM capability and registration are declarations only; they do not prove invocation or authorization.
2. **`fsp-srv` command 1 does not compare the request PID with the caller.** Handler `0x57E0` validates the CMIF header and a minimum raw length of 8, loads an 8-byte PID from the raw buffer at `0x5854`, and calls the service object vtable slot `+0x20` (`0x587C` -> `0x85020` -> `0x9BE90`). No comparison with the caller's process ID was seen in that path. Later by-current-process commands use the PID stored by this command. Whether the downstream global process lookup can expose another live process's program information, and whether the service-manager connection gate limits callers to the `fsp-srv` ACL, was **not** proven in this pass.
3. **The GMMU setup boundary is reached through a setting-controlled routine, but register semantics remain unresolved.** `0x73E80` writes defaults `0x25` and `0x22` for `NV_GMMU_VA_RANGE` and `NV_GMMU_VA_PAGE_SPLIT`, then calls the `nv_<name>` setting getter `0x94850`. The exact register-level effect of the subsequent `0x759E0` / `0x75DB0` paths was not closed.
4. **The GPU service exposes four CMIF interface wrappers and many device ioctl dispatchers.** The 14-command wrapper at `0x33F0` maps commands 0..13 through jump table bytes at `0xBA2F0`. Command 1 (`0x3B90`) decodes `fd` and `ioctl_id` and forwards to service object vtable slot `+0x28`; the handler itself performs no per-ioctl allowlist. Per-device ioctl switches exist (for example `/dev/nvmap` at `0x8DA10` and `/dev/nvhost-as-gpu` at `0x611E0`), but the fd-to-device ownership check and per-ioctl validation inside the vtable callee were not closed.
5. **The game-title boundary is MISSING for real client code.** The `01008bb00013c000` NPDM declares `fsp-srv` (39 client ACL entries, including `nvdrv`), but its `main` is 201,088 bytes of high-entropy data (magic `c33df13d`, no `NSO0`/`NRO0`). No game fsp-srv command ID or client-to-dispatch path can be derived from the capability declaration.

No attacker-controlled input -> reachable path -> unsafe operation -> security consequence chain was proven.

## 2. Artifact manifest and provenance

All paths are local. Hashes are full SHA-256. The manifest is also stored at `.pz_tmp/p10/closure_manifest.json`.

| Role | Size (bytes) | Full SHA-256 | Path |
|---|---:|---|---|
| Primary FS KIP1, 23.6.0 build 0819 | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` | `C:/Users/ryad_/Documents/FreeBuff/.pz_tmp/p9/pkg2/0100000000000819.FS.kip1` |
| FS variant 081a | 1,376,580 | `7f166d8fe7df00d2903c327deaf9210dabd990efe70e82c7354b22e783e9f70c` | `.pz_tmp/p9/pkg2/010000000000081a.FS.kip1` |
| FS variant 081b | 1,418,056 | `18a5c20aca04ad0c9bc539088317da48c350fe2226c9c1cbe76983165b9122ec` | `.pz_tmp/p9/pkg2/010000000000081b.FS.kip1` |
| FS variant 081c | 1,414,988 | `329b3648543314446d542584f5a4cf800bb731c02ee22066d61f8d297c7d98b4` | `.pz_tmp/p9/pkg2/010000000000081c.FS.kip1` |
| FS flat image (KIP1, 0819) | 2,528,600 | `fd43992c8c8694f3e355a00db09e73bd2672016012026a396b857a2c1749f495` | `.pz_tmp/p10/FS.23.6.0.0819.flat.bin` |
| `nvservices` main (compressed NSO) | 1,001,930 | `5e24caa19c43bfa1c2c9862cf9edb391a0dfa64bf50c653adc34ed3f6602b483` | `C:/Users/ryad_/Documents/Switch firmware 23.6.0/switch/switch/Firmware_23.6.0/titles/0100000000000019_nvservices/Program/64d321af6c61633963053fc08121e6f3.nca/section0/main` |
| `nvservices` main NPDM | 1,476 | `5c8c31d8b4c7d1fed3a83112577e8fddc90d24b7d486a2051debef0a7d840738` | `.../0100000000000019_nvservices/Program/64d321af6c61633963053fc08121e6f3.nca/section0/main.npdm` |
| `nvservices` flat NSO image | 1,676,336 | `c35353b89ed4fc18653c26a5a661c109beda0a8597fcf979c449c2692491a000` | `.pz_tmp/p10/nvservices.23.6.0.flat.bin` |
| `nvnflinger` main (compressed NSO) | 625,457 | `63e6916ac5ed90d4ffbabc6c91f1de7ef0973b23095da49de36804db816650ec` | `.../010000000000001c_nvnflinger/Program/616e071c161b1eda9bbde3db2fbf7bb7.nca/section0/main` |
| `nvnflinger` main NPDM | 1,064 | `ba24c9e01bebcdbe41d407e878166e5e71ceea33fe0ac05f3d9178668fb34826` | `.../010000000000001c_nvnflinger/Program/616e071c161b1eda9bbde3db2fbf7bb7.nca/section0/main.npdm` |
| `nvnflinger` flat NSO image | 1,039,360 | `df4d39c2f9f918fc82ec56be89aede6422738efb1a6e598fefb51dbec2f95429` | `.pz_tmp/p10/nvnflinger.23.6.0.flat.bin` |
| Game Application NPDM `01008bb00013c000` | 1,444 | `97027befbbbbdaf23710a47d2288819861066e733f4b808633c05190c22824a9` | `.../01008bb00013c000_Application/Program/84e3c723c13a36002a7c5192af9886b0.nca/section0/main.npdm` |
| Game Application `main` | 201,088 | `b9b7d1d01b43b6386cce86f3d90993ac936123da03a97bfc8ffd565fcc01f447` | `.../01008bb00013c000_Application/Program/84e3c723c13a36002a7c5192af9886b0.nca/section0/main` |

Build identity observed in NSO headers (offset `0x40`, 32 bytes):

- `nvservices`: `f83026d9726dd0f6b08851a7034810c986819aa6000000000000000000000000`; NSO flags `0x10B`; text VMA 0, size `0xB9D74`.
- `nvnflinger`: `64fae929b8ebdc881c27285d97bcc2a16aa3cdfc000000000000000000000000`; NSO flags `0x10B`; text VMA 0, size `0xBF434`.

FS KIP1 0819 header facts: flags `0x7F`; `.text` out offset 0, output size `0x1E02A4`, compressed `0x1041D4`; `.rodata` out offset `0x1E1000`, size `0x685E4`; `.data` out offset `0x24A000`, size `0x1F558`. The decompressed image is zero-padded to declared output size (the BLZ stream is 26 bytes shorter than the declared `.text` size); this is pad bytes, not a corruption finding.

Known missing inputs:

- `PHASE9_01.md` at the workspace root: **MISSING** at the named path. Prior context used: `PHASE9_02_APPLET_BROWSER_GAME_NS_BOUNDARY_AUDIT.md` and `.pz_tmp/task9_inputs/PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md`.
- `phase7-reports/phase7-1-fsp-srv-setcurrentprocess-pid-closure/PHASE7_01_FSP_SRV_SETCURRENTPROCESS_PID_CLOSURE.md`: **MISSING** at the named path. Substituted by `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md`.
- `switch.zip`: **MISSING** locally; Discord `#switch_zip` is not reachable from this environment.
- Real game Program `main` code (usable NSO/NRO): **MISSING**; the extracted `Application` `main` is high-entropy placeholder-like data (see Area 5).
- Ghidra, hactool, hactoolnet, Rizin/radare2, llvm-objdump: **MISSING** from this environment (`command -v` returned not found). Only first-party Python + Capstone 5.0.7 and local source/text tools were used.

## 3. Address conventions

- **FS KIP1 image**: base 0; flat image file offset == KIP1 VA (load base 0). Text spans `0x0..0x1E02A4`; rodata from `0x1E1000`; data from `0x24A000`. Addresses below are file offsets in `.pz_tmp/p10/FS.23.6.0.0819.flat.bin` and equal KIP1 VAs.
- **nvservices / nvnflinger flat NSO images**: file offset == virtual address for the merged segment mapping. Text starts at 0; `nvservices` text ends at `0xB9D74`, rodata around `0xBA000..0xE4CF4`, data from `0xE5000`. This matches the prior Phase 9 convention for flat NSO applet images.
- **NPDM / SAC offsets** are file offsets inside `main.npdm`.
- Prior reports may quote short hashes; all hashes in this report are full SHA-256 recomputed from the local bytes.

## 4. Area 1 — Entry surfaces and process/service trust

### 4.1 Findings sheet

Machine-readable sheet: `.pz_tmp/p10/area1_process_service_trust.tsv` (76 NPDM rows + header) and `.pz_tmp/p10/area1_service_registration.tsv`.

| Claim | Evidence | Status |
|---|---|---|
| 76 Program NPDMs exist in the 23.6.0 title tree | independent scan of `titles/*/Program/*/section0/main.npdm`; alt parser in second pass gives 76 | VERIFIED |
| 54 Program NPDMs declare client ACL entry `fsp-srv` | parsed ACI0 SAC and ACID SAC; both parsers agree | VERIFIED |
| Only `01008bb00013c000` (Application) declares client `nvdrv` | parsed NPDM ACL; second parser agrees | VERIFIED |
| `fsp-srv` ACL does not encode per-command restrictions | NPDM SAC entries are service names only | VERIFIED (structure); per-command gate UNKNOWN |
| `nvservices` NPDM: client access `lm`, `fsp-srv`, `set:sys`, `i2c`, `gpio`, `clkrst`, `rgltr`, `pwm`, `psc:m`, `fatal:u`, `spl:`, `erpt:c`; host entries `nvdrv`, `nvdrv:a`, `nvdrv:s`, `nvdrv:t`, `nvdrvdbg`, `nvdbg:d`, `nvgem:c`, `nvgem:cd` | NPDM SHA-256 `5c8c...0738`; parsed ACL | VERIFIED declaration |
| `nvnflinger` NPDM: client `set`, `nvdrv:s`, `lm`, `fsp-srv`, `set:sys`, `set:cal`, `set:fd`, `clkrst`, `rgltr`, `psc:m`, `fatal:u`; host `dispdrv` | NPDM SHA-256 `ba24...4826`; parsed ACL | VERIFIED declaration |
| `nvservices` registers `nvdrvdbg`, `nvgem:c`, `nvgem:cd`, `nvdbg:d`, `nvdrv`, `nvdrv:a`, `nvdrv:s`, `nvdrv:t` | strings at `0xBB0D7`, `0xBB278`, `0xBA8C9`, `0xBB01B`, `0xBAC5A`, `0xBA9C2`, `0xBB0E0`, `0xBAD6E` referenced from the registration routine near `0x67C..0x798` (helper `0x15A90`) | VERIFIED string xref; routine/registration semantics INFERRED |
| `nvservices` registers `IpcServer` and `IpcServerForRealtime` thread/context names | strings at `0xBB068`, `0xBB3C8`; not proof of authorization | INFERRED |
| Entry surfaces are the CMIF service ports served by `fsp-srv`, `nvdrv` family, `nvdrvdbg`, `nvdbg:d`, `nvgem:c/cd`, `dispdrv` | NPDM host declarations + strings | INFERRED (not runtime-tested) |

### 4.2 Process/service diagram (static declarations)

```
Program processes (76 NPDMs)
  |-- 54 with fsp-srv client ACL -----------------> fsp-srv (FS KIP1; service registration PRIOR)
  |-- 01008bb00013c000 also has nvdrv client ACL --> nvservices (or nvdrv service host)
  |-- nvnflinger has nvdrv:s client ACL ----------> nvdrv:s host bound service
  |-- nvservices (client ACL: fsp-srv, lm, set:sys, i2c, gpio, clkrst, rgltr, pwm, psc:m, fatal:u, spl:, erpt:c)
        |-- registers (host entries): nvdrv, nvdrv:a, nvdrv:s, nvdrv:t, nvdrvdbg, nvdbg:d, nvgem:c, nvgem:cd
        `-- registers display/flip internal threads; nvnflinger registers dispdrv
```

This diagram shows **declared trust**, not observed invocation. In particular, the game's `nvdrv` ACL does not prove it opens a GPU channel, and an `fsp-srv` client ACL does not prove access to any particular `fsp-srv` command.

### 4.3 Negative results / untested

- No runtime service enumeration or connection test was performed (NOT TESTED).
- The service manager's ACL enforcement was not re-disassembled in this pass; prior corpus treats NPDM ACL as the connection gate (PRIOR).
- `fsp-srv` service registration was not re-derived here; prior substitute `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` supplies the dispatch-table context (PRIOR).

## 5. Area 2 — `fsp-srv` per-command authorization semantics

Dispatch-table reconstruction was intentionally not repeated. This area covers per-command behavior only.

### 5.1 Findings sheet

Machine-readable sheet: `.pz_tmp/p10/area2_fs_authorization_sites.tsv`.

| Site | Instruction / behavior | Meaning | Status |
|---|---|---|---|
| `0x57E0` | handler entry (cmd 1 slot) | SetCurrentProcess request path | VERIFIED entry |
| `0x5838` | `subs x8,x8,#8` | requires raw request length >= 8 | VERIFIED |
| `0x583C` | `b.lo 0x5900` | error path for short raw buffer; raw decode target `0x5900` | VERIFIED |
| `0x5854` | `ldr x8,[x9]` | loads 8-byte raw value (PID) | VERIFIED |
| `0x5864` | `blr` via context vtable slot `+8` | header/context validation call before service call | VERIFIED instruction; callee role INFERRED |
| `0x587C` | `blr` via service object vtable slot `+0x20` | calls object method with `x0=object`, `x1=PID` | VERIFIED |
| `0x85020` | `add x0,x0,#8; b 0x9BE90` | vtable slot `+0x20` target wrapper | VERIFIED |
| `0x9BE90` | store state/PID path | stores PID at `[x19+0x28]` (`obj+0x30`) after node setup; state byte set to 2 | VERIFIED instructions; semantics INFERRED |
| `0x9BFF0` | allocates `0x120` node; calls `0xA1800` | node creation for one table | VERIFIED call target |
| `0x1ED0` | allocates `0x128` node; calls `0x2E90` | node creation for second table | VERIFIED call target |
| `0xA2390` | builds node: key at `+0x18`, PID at `+0x20`, mutex/map/list fields | no PID validation seen | VERIFIED instructions |
| `0x5970` | cmd 2 handler | invokes service vtable slot `+0x28` (`0x85030`) | VERIFIED entry |
| `0x85030` | wrapper -> `0x9C1F0` | checks state == 2, then calls `0xA2C20` with stored state | VERIFIED |
| `0xA2C20` | lookup wrapper | `ldr x2,[x21,#0x20]` (stored PID) -> `0xAA110` | VERIFIED instructions |
| `0xA9F80` | `mov x8,#-1; str x8,[x0]; ret` | initializes lookup result placeholder | VERIFIED |
| `0xA9B10` | compares input against two globals (`0xFD4E00`, `0xFD4E08`) | range check, not caller identity | VERIFIED instructions; exact meaning INFERRED |
| `0xAA110` | `x0=[0xFD4EA0]; x0+=0x10; b 0xAAC50` | global map lookup by PID (`w2`) | VERIFIED control flow; map semantics INFERRED |
| `0xC4F0` | cmd 200 handler | invokes slot `+0x218` (`0x85810`) | VERIFIED entry |
| `0x85810` | wrapper -> `0x9C350` -> `0xA3A70` | by-current-process query using stored PID | VERIFIED call chain; exact query INFERRED |
| `0xCA40` | cmd 203 handler | invokes slot `+0x230` (`0x858A0` -> `0x9C9C0`) | VERIFIED entry |

### 5.2 Deep-read narrative

1. **Command 1 request translation.** `0x57E0` obtains the raw request through context helpers, applies the length check at `0x5838/0x583C`, and reads an 8-byte PID at `0x5854`. It then calls a context method (`0x5864`) and the service object method at `0x587C` with the PID. No comparison of the loaded PID against `tpidrro_el0`, a process handle, or any caller-derived value appears in the handler.
2. **State mutation.** Vtable slot `+0x20` is `0x85020`, a tail wrapper to `0x9BE90`. `0x9BE90` uses a spinlock/state byte on the object, creates two map/list nodes via `0x9BFF0` and `0x1ED0`, and, if both succeed, stores the supplied PID at object offset `+0x30` and sets state to 2. `0x9BFF0`/`0x1ED0` allocate nodes and call `0xA2390`; `0xA2390` writes the key and the supplied PID into the node with no visible validation.
3. **By-current-process commands.** Command 2 (`0x5970`) calls slot `+0x28` (`0x85030` -> `0x9C1F0`). `0x9C1F0` checks the stored state byte and calls `0xA2C20`. `0xA2C20` loads a PID from `[x21+0x20]` (the object field set by the earlier SetCurrentProcess path), initializes a lookup result via `0xA9F80`, and calls `0xAA110`; `0xAA110` tail-branches into `0xAAC50` on a global map rooted at `[0xFD4EA0]`. The key used is the stored PID, not a value read from the current command.
4. **Other by-current-process commands.** Command 200 (`0xC4F0` -> `0x85810` -> `0x9C350` -> `0xA3A70`) and command 203 (`0xCA40` -> `0x858A0` -> `0x9C9C0`) follow the same object-slot pattern and operate from the stored state. Their downstream program-info operations were only partially traced; no caller-PID comparison was seen in the handlers themselves.

### 5.3 What is proven vs. not proven

- **Proven:** the command-1 handler accepts an 8-byte PID from the request raw buffer; no caller-PID equality check exists in `0x57E0`, `0x85020`, `0x9BE90`, `0x9BFF0`, `0x1ED0`, `0xA2390`, or the by-current-process entry wrappers.
- **Not proven:** that a request PID can refer to a live foreign process in the global table, and that the returned program information belongs to that foreign process and is exposed to the caller. `0xA9B10` is a range/validity check against globals, not a caller-identity check; the table content and PID population rules were not reconstructed.
- **Not proven:** that the service manager allows every `fsp-srv` client to issue command 1. NPDM ACL grants the service, not per-command access (PRIOR). Session-level command filtering, if any, was not traced in FS.
- **Not proven:** any security consequence (read of another process's metadata, bypass of a limit, or write primitive). This report does not claim a vulnerability.

## 6. Area 3 — GMMU memory-mapping boundary and unresolved register semantics

### 6.1 Findings sheet

Machine-readable sheet: `.pz_tmp/p10/area3_gmmu_boundary.tsv`.

| Site | Evidence | Role | Status |
|---|---|---|---|
| `0x73E80` | GMMU/channel setup entry; checks byte `[x0+0x1778]&1`; writes `[x0+0x1228]=x0`; initializes `x0+0x1750` via `0x10600(...,0,0)`; sets `[x0+0x177C]=0x25` and calls `0x94850("NV_GMMU_VA_RANGE", x0+0x177C)`; sets `[x0+0x1780]=0x22` and calls `0x94850("NV_GMMU_VA_PAGE_SPLIT", x0+0x1780)`; sets `[x0+0x1230]=0x8000000`; calls `0x759E0` and `0x75DB0`; writes `[x0+0x14A8]=0x20000000` before a second `0x759E0`/`0x75DB0` sequence with string `"system"` | GMMU setup boundary | Entry VERIFIED; semantics of callees PARTIAL |
| `0x94850` | builds `"nv_"+name` using string at `0xBB312` ("nv") and helper `0x94520`; calls parser `0xB6120`; stores parsed integer into `*x1`; returns `0xB` on length/path mismatch class | settings integer getter for `NV_GMMU_VA_*` | VERIFIED control flow; parser error semantics PARTIAL |
| `0xBB312` | ASCII `"nv"` (followed by `"%s%d"` at `0xBB315`) | prefix for settings keys | VERIFIED string |
| `0xBAA69` | `"NV_GMMU_VA_PAGE_SPLIT"` | setting name | VERIFIED string |
| `0xBAFC3` | `"NV_GMMU_VA_RANGE"` | setting name | VERIFIED string |
| `0x759E0` | channel/context setup helper: calls object vtable `+0x4E0`; computes size with shifts; allocates via `0x94E20`; calls `0x8D3C0`, `0x77CA0`, `0x60320`; takes strings `"bar1"` (`0xBB343`) and `"system"` (`0xBB2CA`), sizes `0x10000`, `0x8000000` | mapping/channel allocation helper | PARTIAL |
| `0x75DB0` | second setup helper called after `0x759E0` | post-setup | PARTIAL |
| `0x611E0` | `/dev/nvhost-as-gpu` ioctl dispatcher; first compares `0x40284109`, then `0x40104107`, `0xC0284105`, `0xC0384109`, etc.; calls `0x618D0`, `0x616E0`, `0x75C90`, vtable methods | user-facing GPU address-space ioctl boundary | VERIFIED dispatch constants |
| `0xEE800` / descriptor | `/dev/nvmap` path string in device descriptor at `0xEE7D8`; ioctl slot points to `0x8DA10` | device mapping boundary | VERIFIED string/layout INFERRED |
| `0xED4C8` / `0xED4F0` | `/dev/nvhost-as-gpu` descriptor with `0x611E0` | GPU AS device | INFERRED layout |

### 6.2 Boundary description

The static path shows two distinct boundaries:

1. **Setting-controlled GPU configuration.** `0x73E80` initializes the object and asks `0x94850` for `nv_NV_GMMU_VA_RANGE` and `nv_NV_GMMU_VA_PAGE_SPLIT`, after writing defaults `0x25` and `0x22`. The settings store is read through `0x94520`/`0xB6120`. The call pattern is consistent with `GetInteger(name, &value)` where the default is overwritten by a configured value; its source store and privilege model were not located.
2. **User/kernel-facing mapping request.** The `/dev/nvhost-as-gpu` descriptor routes ioctl IDs (`0x40284109`, `0x40104107`, `0xC0284105`, `0xC0384109`, ...) from `0x611E0` into handler functions (`0x618D0`, `0x616E0`, `0x75C90`, vtable slots). These handlers are the candidate site for address-space allocation/mapping operations.

### 6.3 Unresolved register semantics

The following remain **UNKNOWN / PARTIAL** because no register-level trace or hardware documentation was matched to the code:

- Whether `0x759E0`/`0x75DB0` ultimately write GMMU page-directory/PTE/pinning registers, and which GPU registers those are; the path was only followed to its immediate allocation/setup calls.
- The exact units and clamping of the setting-derived `0x25` / `0x22` values and whether they bound user-controlled VA range/page-split parameters.
- The second setup sequence at `0x73E80` after `0x74158` (bar1/system sizes and `0x8000000`/`0x20000000` values): no register writes were confirmed.
- Whether ioctl `0x40284109` and peers validate buffer lengths, offsets, and mapping permissions before issuing GPU mapping operations. The command/delivery path is visible; per-argument checks and ownership were not deep-read.
- No hardware/runtime test was performed, so any statement about effective GMMU isolation is speculation and is not made here.

## 7. Area 4 — nvservices GPU service, device ownership and per-ioctl mapping

### 7.1 Findings sheet

Machine-readable sheet: `.pz_tmp/p10/area4_nvservices_dispatch.tsv`.

#### Service registration (all strings in `nvservices.flat.bin`, SHA-256 `c353...a000`)

| Service name | String address | Registration pattern | Status |
|---|---|---|---|
| `nvdrvdbg` | `0xBB0D7` | helper `0x15A90` call near `0x67C`, index 0, max 1 | VERIFIED string; registration INFERRED |
| `nvgem:c` | `0xBB278` | helper `0x15A90`, index 1, max 1 | VERIFIED string; registration INFERRED |
| `nvgem:cd` | `0xBA8C9` | helper `0x15A90`, index 2, max 2 | VERIFIED string; registration INFERRED |
| `nvdbg:d` | `0xBB01B` | manager `[x24+0x18]`, index 0, max 1 | VERIFIED string; registration INFERRED |
| `nvdrv` | `0xBAC5A` | helper `0x15A90`, index 3, max `0x1E` | VERIFIED string; registration INFERRED |
| `nvdrv:a` | `0xBA9C2` | helper `0x15A90`, index 4, max `0x1E` | VERIFIED string; registration INFERRED |
| `nvdrv:s` | `0xBB0E0` | helper `0x15A90`, index 5, max `0x1E` | VERIFIED string; registration INFERRED |
| `nvdrv:t` | `0xBAD6E` | helper `0x15A90`, index 6, max `0x1E` | VERIFIED string; registration INFERRED |

#### CMIF wrappers

The data table at `0xE5668` contains four handler pointers: `0x18E0`, `0x22E0`, `0x2DE0`, `0x33F0`. These are four server-side CMIF wrappers (inferred interface family; names not recovered from symbols):

| Wrapper | Header / command switch | Command range | Status |
|---|---|---|---|
| `0x18E0` | SFCI check at `0x1908`; switch `0x19F0` | 0..4 | VERIFIED switch; names INFERRED |
| `0x22E0` | SFCI check at `0x2308`; switch `0x23F0` | 0..5 explicit, branches for 6/7 observed near `0x2474`/`0x2484` | PARTIAL |
| `0x2DE0` | SFCI check at `0x2E08`; switch `0x2EF0` | 0..2 | VERIFIED switch |
| `0x33F0` | SFCI check at `0x3418`; switch `0x3500`, byte jump table at `0xBA2F0` | 0..13 (14 commands) | VERIFIED |

#### 14-command dispatch (jump table bytes `0xBA2F0..0xBA2FD`)

The dispatch computes `slot = 0x3538 + byte*4`; each slot is a small block ending in `b handler` (or continues inline for larger handlers). Decoded targets:

| Cmd | Table byte | Slot | Target |
|---:|---:|---|---|
| 0 | `0x00` | `0x3538` | `0x39D0` (Open-like: path/buffer handling) |
| 1 | `0x4E` | `0x3670` | `0x3B90` (Ioctl: `fd`, `ioctl_id`, input/output descriptors) |
| 2 | `0x3F` | `0x3634` | `0x3D70` (Close-like) |
| 3 | `0x44` | `0x3648` | `0x3EF0` (Initialize-like) |
| 4 | `0x0A` | `0x3560` | `0x40D0` |
| 5 | `0x53` | `0x3684` | `0x4290` |
| 6 | `0x87` | `0x3754` | inline handler at `0x3754` |
| 7 | `0x49` | `0x365C` | `0x4450` |
| 8 | `0xC0` | `0x3838` | inline block, exits to `0x45D0` |
| 9 | `0x14` | `0x3588` | inline handler at `0x3588` |
| 10 | `0xBB` | `0x3824` | inline block, exits to `0x4780` |
| 11 | `0x05` | `0x354C` | `0x4940` |
| 12 | `0x0F` | `0x3574` | `0x4B30` |
| 13 | `0x58` | `0x3698` | inline handler at `0x3698` |

Interface naming is **INFERRED**: command 1 semantics (`fd`, `ioctl_id`, in/out buffer descriptors, output length) match the nvdrv Ioctl shape, but no symbol or RTTI name was tied to `0x33F0`. The RTTI names found in the image are `N3nns5nvdrv14INvDrvServicesE` (strings near `0xBDC87`), `N3nns5nvdrv21INvDrvDebugFSServicesE` (`0xBDE6A`), and `N3nns5nvdrv22INvDrvDebugSvcServicesE` (`0xBE152`); associating each name with a specific wrapper was not proven.

#### Ioctl path (command 1 of wrapper `0x33F0`)

- `0x3B90` validates the SFCI header via context vtable slot `+0` (`0x3BC4..0x3BD4`), then checks raw length >= 8 (`0x3BF4..0x3C0C`).
- At `0x3C10`: `ldr x9,[x22]` (raw buffer pointer); `ldp w22,w23,[x9]` at `0x3C28` loads **`fd` (w22)** and **`ioctl_id` (w23)** from the first 8 raw bytes.
- It obtains an input buffer descriptor via context vtable slot `+0x10` (`0x3C30..0x3C38`), then calls the service object vtable slot **`+0x28`** at `0x3C64..0x3C6C` with `x0=object`, `w1=fd`, `w2=ioctl_id`, `x3=&input`, `x4=&output`, `x5=&out_len`.
- On success it writes a 0x14-byte response header (`out_len` at `+0x10`) and copies data through context vtable slot `+0x30`; error returns are translated to result codes.
- The CMIF wrapper itself contains **no per-ioctl allowlist and no fd ownership check**; those, if any, are inside the object vtable `+0x28` implementation. That implementation was not identified with certainty in this pass; candidate vtables with `Open`/`Ioctl`-like methods exist but none was confirmed by constructor/xref tracing. Status: **PARTIAL / UNKNOWN**.

#### Device descriptors and per-device ioctl dispatchers

The following path strings occur in data structures whose layout places a function pointer immediately after the path string. The pointer after the path (descriptor +0x18 from the string slot) is inferred to be the device ioctl dispatcher. These are candidate devices in nvservices; the layout inference is consistent across 21 entries but was not proven by constructor disassembly.

| Device path | Descriptor/path string site | Inferred ioctl slot target | Status |
|---|---|---|---|
| `/dev/nvmap` | `0xEE800` (string `0xBA699`) | `0x8DA10` | VERIFIED string; layout INFERRED; dispatcher verified |
| `/dev/nvhost-as-gpu` | `0xED4F0` (string `0xBAA41`) | `0x611E0` | VERIFIED string; layout INFERRED; dispatcher verified |
| `/dev/nvhost-ctrl` | `0xED410` (string `0xBAE4E`) | `0x5B6C0` | INFERRED |
| `/dev/nvhost-ctrl-gpu` | `0xED480` (string `0xBB3A5`) | `0x79690` | INFERRED |
| `/dev/nvhost-gpu` | `0xED170` (string `0xBB491`) | `0x5A9A0` (common host1x stub-style switch) | INFERRED |
| `/dev/nvhost-dbg-gpu` | `0xED560` (string `0xBA46B`) | `0x7E6B0` | INFERRED |
| `/dev/nvhost-prof-gpu` | `0xED5D0` (string `0xBA86C`) | `0x7E6B0` | INFERRED |
| `/dev/nvhost-vic` | `0xED330` (string `0xBA8E9`) | `0x5A9A0` | INFERRED |
| `/dev/nvhost-msenc` | `0xED1E0` (string `0xBADA9`) | `0x5A9A0` | INFERRED |
| `/dev/nvhost-nvjpg` | `0xED2C0` (string `0xBB243`) | `0x5A9A0` | INFERRED |
| `/dev/nvhost-nvdec` | `0xED250` (string `0xBB255`) | `0x5A9A0` | INFERRED |
| `/dev/nvhost-display` | `0xED3A0` (string `0xBAE22`) | `0x5A9A0` | INFERRED |
| `/dev/nvdisp-ctrl` | `0xEBA98` (string `0xBA3BA`) | `0x33080` | INFERRED |
| `/dev/nvdisp-disp0` | `0xEBB08` (string `0xBA8D2`) | `0x33450` | INFERRED |
| `/dev/nvdisp-disp1` | `0xEBB78` (string `0xBAEB0`) | `0x33450` | INFERRED |
| `/dev/nvdcutil-disp0` | `0xEBBE8` (string `0xBB29C`) | `0x33BF0` | INFERRED |
| `/dev/nvdcutil-disp1` | `0xEBC58` (string `0xBA457`) | `0x33BF0` | INFERRED |
| `/dev/nvcec-ctrl` | `0xEB9B8` (string `0xBAB9F`) | `0x32710` (layout offset differs) | INFERRED |
| `/dev/nverpt-ctrl` | `0xED090` (string `0xBAD22`) | `0x57070` (layout offset differs) | INFERRED |
| `/dev/nvhdcp_up-ctrl` | `0xEBA28` (string `0xBAE04`) | `0x32870` | INFERRED |
| `/dev/nvsched-ctrl` | `0x199228` (string `0xBAF3C`) | `0x9AF20` | INFERRED |

Per-ioctl constants verified in dispatchers:

- `/dev/nvmap` (`0x8DA10`): compares `0xC0200103`, `0xC008010D`, `0xC0080100`, `0xC0080101` -> `0x91250`, `0xC0080103` -> `0x912B0`, `0xC008010C`, `0xC004010D`, `0xC004010F`, `0xC008010E` -> `0x91110`, `0xC00C0109` -> `0x91300`, `0xC0100109`, `0xC0180105` -> `0x913F0`, `0xC0300105`, `0xC0300106`, `0x40100111` -> `0x90E80`? (dispatch block at `0x8DC00`), `0x40100112`, `0x40100113` -> `0x91080`, `0x40100114` -> `0x90F80`, `0x40040110`, `0xC0200104` -> `0x911F0`, `0xC008010D` etc.; unsupported returns `-0x19`. Raw first constant `0xC0200103` independently reconstructed from words at `0x8DA10`/`0x8DA14`.
- `/dev/nvhost-as-gpu` (`0x611E0`): compares `0x40284109`, `0x40104107` -> `0x616E0`, `0xC0284105`, `0xC0384109`, `0xC038410A`, `0xC0404108`, `0x40044101`, `0xC0184101`, `0xC0084105` -> `0x75C90`, `0xC0104103`, `0xC0184102`, `0xC0184104`, `0xC0284106`, `0xC030410B`; several paths call `0x5A160`, `0x618D0`, `0x5DF60` or object vtable methods. Raw first constant `0x40284109` independently reconstructed from words at `0x611F8`/`0x611FC`.

### 7.2 Device ownership and authorization status

- **Proven:** the nvservices image contains per-device path strings, per-device descriptor-like structures, per-device ioctl switch functions, and a generic CMIF command-1 path that forwards `fd` + `ioctl_id` + buffer descriptors to an object vtable method.
- **Not proven:** how `fd` is validated against the calling session/process, how device nodes are opened, and whether ioctl handlers enforce per-process permissions or buffer bounds. The generic `Open`/`Close`/`Ioctl` object implementation (`vtable +0x20`, `+0x28`, `+0x30`) was not closed.
- **Not proven:** that a game with `nvdrv` ACL can reach every `/dev/...` node or privileged ioctl; no invocation test was done.
- **Negative finding:** the CMIF wrapper `0x3B90` does not contain a command-specific allowlist beyond length checks; reliance on downstream object validation is an architectural observation, not a vulnerability.

## 8. Area 5 — Game-title fsp-srv permissions and client-to-dispatch reachability

### 8.1 Findings sheet

Machine-readable sheets: `.pz_tmp/p10/area5_fsp_holders.tsv` (54 fsp-srv holders) and `.pz_tmp/p10/area1_process_service_trust.tsv`.

| Item | Value | Status |
|---|---|---|
| Game title | `01008bb00013c000`, name `Application`, NPDM version 0, flags 1 | VERIFIED NPDM |
| Game NPDM SHA-256 / size | `97027befbbbbdaf23710a47d2288819861066e733f4b808633c05190c22824a9` / 1,444 | VERIFIED |
| Game client ACL entries | 39 total: `acc:u0`, `aoc:u`, `apm`, `appletOE`, `audin:u`, `audout:u`, `audren:u`, `bsd:u`, `bsdcfg`, `csrng`, `friend:u`, `fsp-srv`, `hid`, `htc`, `htc:tenv`, `htcs`, `hwopus`, `irs`, `ldn:u`, `ldr:ro`, `lm`, `mii:u`, `mm:u`, `nfc:mf:u`, `nfc:user`, `nfp:user`, `nifm:u`, `nsd:u`, `ntc`, `nvdrv`, `pctl`, `pl:u`, `prepo:u`, `set`, `sfdnsres`, `ssl`, `time:u`, `tspm`, `vi:u` | VERIFIED parsed SAC; both parsers agree |
| Game `main` size / SHA-256 / magic | 201,088 / `b9b7d1d01b43b6386cce86f3d90993ac936123da03a97bfc8ffd565fcc01f447` / `c33df13d` | VERIFIED bytes |
| NSO/NRO header present in game `main` | No (`magic != NSO0/NRO0`); high-entropy placeholder-like blob | VERIFIED magic; meaning MISSING |
| Game fsp-srv command IDs | None recovered; no usable game code | MISSING |
| Client-to-dispatch reachability (game) | Not demonstrated | UNKNOWN / NOT TESTED |

### 8.2 Client-builder candidate in systemWeb

In `systemWeb.23.6.0.flat.bin` at `0x1D5620`, a candidate IPC client builder constructs a request through helper `0x6B20` with `w1=1`, a stack/output layout, and a 0x30-byte request buffer; the request payload includes `0x100001` and a value from `[x0+0x10]`. This pattern is consistent with a CMIF command-1 request builder, but:

- the target service was not proven to be `fsp-srv`;
- the payload layout does not directly match the server-side 8-byte raw PID read at `0x5854` without the CMIF framing/header context;
- `systemWeb` has its own `fsp-srv` declaration; it is not the game title.

Therefore `0x1D5620` is recorded as an **INFERRED candidate only**. No command ID is inferred from the game's `fsp-srv` ACL, as required by the task.

### 8.3 Reachability verdict

The game declares `fsp-srv` and `nvdrv`, but its `main` is not a valid NSO/NRO in the local dump. There is no demonstrated game fsp-srv client call site, no client-to-dispatch path, and no runtime invocation test. Area 5 is **MISSING (real game code) / UNKNOWN (reachability)**.

## 9. Scanner methodology and hotspot inventory

### 9.1 Methodology

- **Decoding:** first-party Python (`tools/phase10_common.py`, `tools/phase10_dis.py`, `tools/phase10_closure_scan.py`) with Capstone 5.0.7 ARM64 decoding. `tools/phase10_second_pass.py` adds raw 32-bit instruction decoding and an alternate NPDM parser (`phase9_common.parse_npdm`) for independent comparison.
- **Container decoding:** KIP1 sections decompressed with a first-party BLZ decoder and zero-padded to the declared output size; NSO images decoded by segment VMA layout. No Nintendo code or report script was run.
- **NPDM scan:** all `titles/*/Program/*/section0/main.npdm` parsed for ACI0 and ACID SAC entries; both parsers produced 76 total and 54 with `fsp-srv`.
- **Hash scan:** 13 manifest files re-hashed with shell `sha256sum` and compared to the scanner's `hashlib` output; zero mismatches.
- **FS scan:** instruction decode around the SetCurrentProcess handler, its service vtable targets, object-state node creation, and by-current-process wrappers; xrefs via direct calls and literal loads.
- **nvservices scan:** string inventory, device-path qword scan in data, RTTI string scan, CMIF wrapper identification via SFCI/SFCO patterns and switch tables, service registration string xrefs, jump-table byte decode, ioctl compare-constant extraction.
- **Second pass:** raw ARM64 decode for jump-table targets and selected cited instructions; sample ioctl constants reconstructed from MOVZ/MOVK words; `sha256sum` cross-check; alternate NPDM parser.

### 9.2 Hotspot inventory

| Area | Artifact + SHA-256 (prefix) | Address / function | Reason flagged | Evidence status |
|---|---|---|---|---|
| 2 | FS flat `fd43992c...` | `0x57E0` cmd1 handler | accepts 8-byte PID, no caller-PID comparison seen | VERIFIED instructions; consequence UNKNOWN |
| 2 | FS flat `fd43992c...` | `0x9BE90` state/PID store | stores supplied PID into object state | VERIFIED instructions |
| 2 | FS flat `fd43992c...` | `0xA2C20` / `0xAA110` / `0xAAC50` | by-current lookup uses stored PID from global map | VERIFIED call chain; table semantics PARTIAL |
| 2 | FS flat `fd43992c...` | `0xA9B10` | range check on PID, not caller identity | VERIFIED instructions; meaning INFERRED |
| 2 | FS flat `fd43992c...` | `0xC4F0`/`0xCA40` | other by-current command paths | ENTRY VERIFIED; callees PARTIAL |
| 3 | nvservices flat `c35353b8...` | `0x73E80` | GMMU setup with setting lookups | ENTRY VERIFIED; register semantics UNKNOWN |
| 3 | nvservices flat `c35353b8...` | `0x94850` | `nv_<name>` integer setting getter | VERIFIED control flow |
| 3 | nvservices flat `c35353b8...` | `0x759E0` / `0x75DB0` | channel/mapping setup | PARTIAL |
| 3 | nvservices flat `c35353b8...` | `0x611E0` | `/dev/nvhost-as-gpu` ioctl switch | VERIFIED constants |
| 4 | nvservices flat `c35353b8...` | `0x33F0` + `0xBA2F0` jump table | 14-command CMIF interface | VERIFIED dispatch |
| 4 | nvservices flat `c35353b8...` | `0x3B90` cmd1 Ioctl | fd + ioctl + buffer descriptors forwarded to vtable `+0x28` | VERIFIED handler; callee UNKNOWN |
| 4 | nvservices flat `c35353b8...` | `0x8DA10` `/dev/nvmap` ioctl switch | per-device ioctl mapping | VERIFIED switch constants |
| 4 | nvservices flat `c35353b8...` | `0x611E0` `/dev/nvhost-as-gpu` ioctl switch | GPU AS mapping boundary | VERIFIED switch constants |
| 4 | nvservices flat `c35353b8...` | `0x67C..0x798` service registration | host permission and service names | STRING XREF VERIFIED; registration INFERRED |
| 1 | all 76 NPDMs | NPDM ACLs | declared trust and service surface | VERIFIED declarations |
| 5 | game NPDM `97027bef...` | `01008bb00013c000` | fsp-srv/nvdrv declarations | VERIFIED declaration; code MISSING |
| 5 | systemWeb flat | `0x1D5620` | candidate command-1 client builder | INFERRED, not proven fsp-srv |

## 10. Deep-read evidence (selected instructions and cross-references)

### 10.1 FS command 1 (`0x57E0`)

- `0x5838`: `subs x8, x8, #8`; raw word `0x082100f1`; `0x583C`: `b.lo 0x5900`; raw word `0x54000623`; raw decode confirms target `0x5900`.
- `0x5854`: `ldr x8, [x9]`; raw word `0x280140f9`; followed by `blr` calls at `0x5864` and `0x587C` (raw `0x00013fd6`).
- `0x85020`: `add x0, x0, #8; b 0x9BE90` (raw `0x00200091`).
- `0x9BE90`: state/PID store path; preceded by node setup `0x9BFF0` (allocate `0x120`, call `0xA1800`) and `0x1ED0` (allocate `0x128`, call `0x2E90`); both build nodes via `0xA2390` which writes key at `+0x18`, PID at `+0x20` and initializes mutex/map/list fields at `+0x28/+0x50/+0x78`.
- `0x85030`: ByCurrentProcess wrapper; checks state == 2, then calls `0xA2C20` with stored PID.
- `0xA2C20`: calls `0xA9F80` then `0xAA110` with `w2 = [x21+0x20]` (stored PID); `0xA9F80` is `mov x8,#-1; str x8,[x0]; ret`; `0xAA110` loads `[0xFD4EA0]` and tail-branches to `0xAAC50`.
- `0xA9B10`: compares input against globals at `0xFD4E00` and `0xFD4E08`; returns a range predicate; not a caller identity comparison.

### 10.2 nvservices command 1 (`0x3B90`)

- `0x3BC4`: `mov x22, x3` (saves raw-buffer descriptor argument).
- `0x3C14`: `sub x1, x29, #0x20`; `0x3C28`: `ldp w22, w23, [x9]` (raw `0x365d4029`) loads `fd` and `ioctl_id`.
- `0x3C64`: `ldr x8, [x21]`; `0x3C68`: `ldr x8, [x8, #0x28]`; `0x3C6C`: `blr x8` (raw `0x00013fd6`) calls the object method with `x0=x21`, `w1=fd`, `w2=ioctl_id`, `x3=&input`, `x4=&output`, `x5=&out_len`.
- `0x3CE0`: context vtable call to obtain output buffer; `0x3D34`: context vtable slot `+0x30` copy-out call; `0x3D48` return path.
- Result/error checks at `0x3C70..0x3C8C` inspect low result bits and map errors.

### 10.3 nvservices GMMU and ioctl boundaries

- `0x73E80` references strings `"NV_GMMU_VA_RANGE"` (`0xBAFC3`), `"NV_GMMU_VA_PAGE_SPLIT"` (`0xBAA69`), `"bar1"` (`0xBB343`), `"system"` (`0xBB2CA`).
- `0x94850`: calls `0x94520` with prefix string at `0xBB312` (`"nv"`) and name; parses with `0xB6120`; writes into `*x1`.
- `0x8DA10`: first MOVZ/MOVK pair reconstructs `0xC0200103`; compares and tail-branches to device handlers; unsupported value path returns `-0x19`.
- `0x611E0`: first MOVZ/MOVK pair reconstructs `0x40284109`; compares and dispatches `/dev/nvhost-as-gpu` ioctls; some commands call `0x75C90`, `0x616E0`, `0x618D0`, or vtable methods.

## 11. Independent second-pass results

Script: `tools/phase10_second_pass.py`; output: `.pz_tmp/p10/second_pass.json`.

| Check | Result | Status |
|---|---|---|
| `sha256sum` vs manifest hashes (13 files) | 0 mismatches | PASS |
| Alternate NPDM parser total | 76 | PASS |
| Alternate parser `fsp-srv` holders | 54 | PASS |
| Alternate parser `nvdrv` client holders | only `01008bb00013c000` | PASS |
| Game NPDM size/SHA-256 | 1,444 / `97027...24a9` | PASS |
| Game main size/SHA-256/magic | 201,088 / `b9b7...f447` / `c33df13d` | PASS |
| FS `b.lo` at `0x583C` raw decode | target `0x5900` | PASS |
| Jump-table targets (14 commands) raw branch decode | matches Section 7 table; cmds 6/9/13 inline, cmd8 -> `0x45D0`, cmd10 -> `0x4780` | PASS |
| nvmap first ioctl constant raw MOVZ/MOVK | `0xC0200103` | PASS |
| nvhost-as-gpu first ioctl constant raw MOVZ/MOVK | `0x40284109` | PASS |
| Raw words of selected cited instructions | recorded in `second_pass.json` (`0x57e0`, `0x5838`, `0x5854`, `0x5864`, `0x587C`, `0x85020`, `0x9BE90`, `0x3BC4`, `0x3C28`, `0x3C64`, `0x3C68`, `0x3C6C`, `0x8DA10`, `0x611E0`, etc.) | PASS |

### Second-reviewer challenge (static reviewer pass)

1. **Challenge:** "SetCurrentProcess lets any caller set another PID, so this is a vulnerability." **Response:** rejected as a vulnerability claim. The handler accepts an arbitrary 8-byte PID and lacks a caller-PID check, but a complete chain requires reaching a live foreign PID in the global table, getting foreign program information returned, and a concrete security consequence. Those steps were not demonstrated; several remain UNKNOWN.
2. **Challenge:** "The game has `fsp-srv` ACL, so it can invoke command 1." **Response:** rejected. NPDM ACL grants service access only. No game client code is present to show a command-1 request, and no per-command authorization map was proven.
3. **Challenge:** "The 14-command wrapper is `INvDrvServices`." **Response:** downgraded to INFERRED. The dispatch shape and ioctl semantics fit, but no symbol/RTTI binding was proven. RTTI strings exist for three `nvdrv` service classes; wrapper-to-name association is not proven.
4. **Challenge:** "Device descriptor slot +0x18 is definitely the ioctl function." **Response:** marked INFERRED. The consistent layout across 21 path-string records plus the verified `0x8DA10` and `0x611E0` switches support it, but constructor/use-site disassembly was not completed.
5. **Challenge:** "Address `0x8DA10` is called by a direct branch." **Response:** corrected. No direct branch caller was found; `0x8DA10` is a function pointer stored in the `/dev/nvmap` descriptor at `0xEE820` and reached indirectly.
6. **Challenge:** "The 8-byte raw buffer at `0x5854` matches the systemWeb builder at `0x1D5620`." **Response:** rejected as unproven. `0x1D5620` calls helper `0x6B20` with command 1 and a 0x30 layout; target service and frame compatibility with the FS raw PID read were not verified.
7. **Challenge:** "The `nvdrv` ACL appears only in the game, so the game can open all GPUs." **Response:** rejected. The ACL is a service declaration; device-node and ioctl ownership checks were not resolved. Also `nvnflinger` has `nvdrv:s`, and `nvservices` itself hosts `nvdrv`-family services.

## 12. Per-area status

| Area | Status | Reason |
|---|---|---|
| 1. Entry surfaces and process/service trust | **PARTIAL** | 76-NPDM ACL inventory and nvservices host-service registration names verified; service-manager runtime enforcement and actual connections not tested. |
| 2. fsp-srv per-command authorization semantics | **PARTIAL** | Command-1 PID path and by-current wrappers decoded; downstream global PID lookup constraints and session-level command authorization unresolved. |
| 3. GMMU mapping boundary and unresolved register semantics | **PARTIAL** | GMMU setup entry, setting lookups and `/dev/nvhost-as-gpu` ioctl switch verified; register-level mapping operations unresolved (UNKNOWN). |
| 4. nvservices GPU service, device ownership, per-ioctl mapping | **PARTIAL** | Service registration names, 14-command table, command-1 fd/ioctl path, 21 device descriptors and ioctl switches verified; fd ownership and object-vtable implementation UNKNOWN. |
| 5. Game-title fsp-srv permissions and client-to-dispatch reachability | **MISSING / UNKNOWN** | Game NPDM declaration verified, but real game client code is MISSING (high-entropy blob); reachability NOT TESTED and UNKNOWN. |

## 13. Open questions and reproducible next steps

1. **Global PID table semantics (Area 2).** Locate the global object at `[0xFD4EA0]` and reconstruct `0xAAC50` map key/value layout; test statically which fields `Windows`/callers populate and whether a PID from another process can return nonzero data. Do not execute code; use static data-flow only.
2. **Session/command filtering (Areas 2/5).** Disassemble the `fsp-srv` service manager connection path and check whether session creation restricts commands by client or only by service ACL (priors suggest only NPDM ACL, but re-verify only if a contradiction is needed).
3. **Object vtable for Open/Ioctl (Area 4).** Identify the C++ class whose vtable slots `+0x20`/`+0x28` implement Open/Ioctl/Close. Use constructor xrefs and the `ServiceObjectHolder` pattern, or RTTI typeinfo-to-vtable links, to close fd ownership and per-ioctl authorization.
4. **Per-device ioctl handlers (Areas 3/4).** Deep-read `0x618D0`, `0x616E0`, `0x75C90`, `/dev/nvmap` handlers `0x90E80..0x913F0`, and `nvhost-as-gpu` handlers for length/offset/ownership checks.
5. **GMMU register writes (Area 3).** Continue static trace through `0x759E0`/`0x75DB0` to find GPU register writes and tie them to known GMMU register definitions (if a lawful local documentation source is available; otherwise leave UNKNOWN).
6. **Game main (Area 5).** Obtain a lawful, complete local copy of the game Program main (or corresponding NSO/NRO) and record full SHA-256 before performing any client-to-dispatch analysis. If unavailable, keep MISSING. Do not derive command IDs from ACL presence.
7. **Missing reports/artifacts.** If `PHASE9_01.md`, the exact `PHASE7_01...` file, or `switch.zip` are later supplied locally, cross-check only the sections that affect these five areas and record their hashes.

## GLOBAL SELF-REVIEW

### Per-area status and reason

- **Area 1 — PARTIAL.** The 76 NPDM inventory, 54 `fsp-srv` clients, `nvdrv` client holder, and nvservices host-service names were verified from bytes and two independent parsers. Not DONE because service-manager enforcement, session creation, and actual connections were not statically closed or runtime tested.
- **Area 2 — PARTIAL.** The command-1 handler path, raw PID load, vtable calls, object-state storage, and by-current-process wrappers were decoded. Not DONE because the downstream PID lookup's reachable data and session command authorization remain unresolved.
- **Area 3 — PARTIAL.** The GMMU setup routine, setting getter, and as-gpu ioctl constants were verified. Not DONE because register-level mapping semantics stay UNKNOWN.
- **Area 4 — PARTIAL.** Four CMIF wrappers, the 14-command jump table, command-1 fd/ioctl forwarding, 21 device descriptors, and sample ioctl switches were verified. Not DONE because fd ownership and the object-vtable `Ioctl` implementation were not resolved.
- **Area 5 — MISSING / UNKNOWN.** Only the NPDM declaration is verified. The real game Program main is missing/placeholder-like, so no client code, command ID, or reachability path is available.

### Unavailable inputs

- `PHASE9_01.md` at the named path (MISSING; context taken from `PHASE9_02_APPLET_BROWSER_GAME_NS_BOUNDARY_AUDIT.md` and `.pz_tmp/task9_inputs/PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md`).
- `phase7-reports/phase7-1-fsp-srv-setcurrentprocess-pid-closure/PHASE7_01_FSP_SRV_SETCURRENTPROCESS_PID_CLOSURE.md` at the named path (MISSING; substitute `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` used).
- `switch.zip` (MISSING locally; Discord `#switch_zip` unavailable here).
- Real game Program main for `01008bb00013c000` (MISSING; local `main` is high-entropy `c33df13d...`).
- Ghidra, hactool/hactoolnet, Rizin/radare2, llvm-objdump binaries (MISSING in this environment; not installed or downloaded).
- HOS 23.5.0 comparison artifacts were not required for any finding and were not analyzed.

### Unverified callers and unresolved authorization checks

- Unverified callers: all game-title callers of `fsp-srv` and `nvdrv`; all `systemWeb` callers of the candidate builder `0x1D5620`; all callers of the object-vtable `Ioctl` method.
- Unresolved authorization checks: service-manager ACL enforcement at connection; per-command/session filtering in `fsp-srv`; whether `fsp-srv` command 1's arbitrary PID is usable for a foreign live process; fd-to-session/device ownership in `nvservices`; per-ioctl validation inside device handlers; nvservices device-open permissions; whether the `/dev/nvhost-as-gpu` ioctl path validates length/offset/permissions.
- Unresolved data: contents and population rules of the global PID/program map at `[0xFD4EA0]`; the object-vtable class for `Open`/`Ioctl`/`Close`; register-level effects of `0x759E0` and `0x75DB0`.

### Untested runtime conditions

- No service connection, command invocation, ioctl call, GPU channel creation, GMMU mapping, or game launch was tested (static-only task).
- No hardware GMMU/IOMMU isolation behaviour was tested.
- No console state was read or changed.

### Independent recheck confirmation

- **Hashes:** all 13 manifest entries (including primary artifact hashes, flat images, and the game NPDM/main) were independently re-hashed with shell `sha256sum` and matched the scanner output; 0 mismatches.
- **NPDM counts:** independently re-parsed with a second parser: 76 total, 54 `fsp-srv`, one `nvdrv` client (`01008bb00013c000`).
- **Key instructions:** selected cited addresses/instructions were re-decoded from raw 32-bit words (`0x5838`, `0x583C`, `0x5854`, `0x5864`, `0x587C`, `0x85020`, `0x9BE90`, `0x3BC4`, `0x3C28`, `0x3C64`, `0x3C68`, `0x3C6C`, `0x8DA10`, `0x611E0`, etc.), and the 14 jump-table targets were recomputed from raw bytes. **Not every address or instruction cited in this report was independently rechecked by a second disassembler**; non-rechecked sites rely on Capstone decode and direct byte/xref output from the first pass. No divergence was found at any rechecked site.
- **Contradictions:** earlier draft assumption that `0x8DA10` had a direct branch caller was corrected (no direct caller; function pointer at `0xEE820`). The 14-command table target arithmetic was corrected using raw `b` immediate decoding.

### Safety and secret-handling confirmation

- No Nintendo binary was executed. No script found in prior reports was executed. Only first-party Python scripts written for this analysis were run.
- No firmware update, network contact, exploitation attempt, or console state change was performed.
- No `prod.keys`, credentials, tokens, personal data, or secrets were read, displayed, copied, committed, or transmitted in this report; no key material is included.

### Complete-chain statement

**No complete attacker-controlled input -> reachable path -> unsafe operation -> security consequence chain was proven.**

- The closest confirmed static facts are: (a) `fsp-srv` command 1 accepts an 8-byte PID from the request and stores it without a caller-PID comparison; (b) the CMIF wrapper for nvdrv-style command 1 forwards `fd` and `ioctl_id` to an unresolved object vtable method; (c) `node` device descriptors expose ioctl switches for `/dev/nvmap` and `/dev/nvhost-as-gpu`; (d) the game declares `fsp-srv` and `nvdrv` access.
- These facts do not include a demonstrated reachable unsafe operation or a demonstrated security consequence. No vulnerability is claimed.

### Confirmed facts vs. strong inferences vs. speculation

- **Confirmed facts (VERIFIED):** all hashes/sizes in Section 2; NPDM counts and ACL lists; game main size/SHA-256/magic; FS handler instruction flow at the cited addresses; nvservices service-name strings and registration string xrefs; four wrapper addresses and 14-command jump-table targets; device path strings and descriptor string sites; ioctl constants in the two verified switches.
- **Strong inferences (INFERRED):** service registration semantics from string xrefs and helper patterns; RTTI/wrapper naming; descriptor slot `+0x18` as ioctl function; by-current-process lookup semantics; `0x94850` as an integer setting getter; `systemWeb` `0x1D5620` as a candidate command-1 builder.
- **Speculation / UNKNOWN (not claimed as fact):** that a foreign live PID is usable and returns foreign program information; that any game title reaches fsp-srv command 1 or nvhost-as-gpu ioctls; that any path gives privilege escalation, memory disclosure, or GPU memory corruption; exact register-level GMMU behaviour; runtime enforcement of any of the above.

### Evidence files created or used

- `tools/phase10_closure_scan.py`, `tools/phase10_second_pass.py`, `tools/phase10_dis.py`, `tools/phase10_unpack.py`.
- `.pz_tmp/p10/closure_manifest.json`, `.pz_tmp/p10/closure_scan_summary.json`, `.pz_tmp/p10/second_pass.json`.
- `.pz_tmp/p10/area1_process_service_trust.tsv`, `.pz_tmp/p10/area1_service_registration.tsv`, `.pz_tmp/p10/area2_fs_authorization_sites.tsv`, `.pz_tmp/p10/area3_gmmu_boundary.tsv`, `.pz_tmp/p10/area4_nvservices_dispatch.tsv`, `.pz_tmp/p10/area5_fsp_holders.tsv`.
- Disassembly outputs: `.pz_tmp/p10/nv_cmd1_ioctl.txt`, `.pz_tmp/p10/nv_ioctl_dispatch.txt`, `.pz_tmp/p10/sysweb_cmd1.txt`, `.pz_tmp/p10/fs_cmd1.txt`, `.pz_tmp/p10/fs_cmd2_200_203.txt`, `.pz_tmp/p10/nv_gmmu.txt`, and related prior outputs in `.pz_tmp/p10/`.
- Prior reports read: `PHASE9_02_APPLET_BROWSER_GAME_NS_BOUNDARY_AUDIT.md`, `.pz_tmp/task9_inputs/PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md`, `PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md`.
