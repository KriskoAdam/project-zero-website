# PHASE 10 TASK 10.5 — IPC DESCRIPTOR, AUTHORIZATION AND OUTPUT-BUFFER AUDIT

**Target:** HOS 23.6.0 (primary). HOS 23.5.0 was not compared in this pass.
**Date:** 2026-12-31
**Mode:** Static, read-only byte analysis. No Nintendo binary was executed, no console/emulator IPC was sent, no firmware was updated, and no key, token, credential or secret is printed in this report.
**Workspace:** `C:/Users/ryad_/Documents/FreeBuff` (Git Bash on Windows); firmware tree `C:/Users/ryad_/Documents/Switch firmware 23.6.0/switch/switch`.

---

## 1. EXECUTIVE VERDICT

**Overall: PARTIAL — no complete attacker-controlled input → reachable path → unsafe operation → security consequence chain was proven.**

| # | Area | Verdict | One-line result |
|---|------|---------|-----------------|
| 1 | Settings command 10 (`set`, not `set:sys`) | **PARTIAL** | Client invocation, request construction, server dispatch, handler and implementation were located and verified; the implementation **ignores the 0x80-byte output descriptor** and no downstream reader was found. The caller's real allocation size above the CmifProxy wrapper and the kernel contract remain **UNKNOWN**. |
| 2 | CMIF descriptor wire layout / type / size / kernel interpretation | **PARTIAL / UNKNOWN** | Client-side 3-word buffer descriptor layout and HIPC header words were decoded for the `set` and `csrng` builders. **Kernel interpretation, validation and mapping are UNKNOWN** (no kernel descriptor parser located; kernel load base unknown). |
| 3 | Cross-service caller identity and command-level authorization | **UNKNOWN / PARTIAL** | Audited paths perform only CMIF framing checks (minimum size 0x10, SFCI magic, command ID); no caller PID/identity read was found in them. Identity source, kernel guarantees and per-command authorization for all other services are **UNKNOWN**; prior reports also found no per-command checks in the services they covered. |
| 4 | CSRNG / SPL output descriptor and client-allocation contract | **PARTIAL** | Client builder, SPL registration, registration table, dispatcher (command 0 only), descriptor retrieval and service-object call (`+0x20`) were verified. The actual random-writing implementation (`+0x20`), its write bounds, the client-side caller of the method and the physical allocation size are **UNKNOWN**. |
| 5 | IPC client callsite inventory joined to command IDs and server handlers | **PARTIAL** | 81 client interface tables (51 systemWeb, 30 openWeb; 71 resolve to CmifProxy names, 10 unnamed) were scanned and resolved to interface names where available, with command IDs and wrappers; full handler joins were re-verified only for `set` cmd 10 and `csrng` cmd 0. All other server joins are prior-report only or UNKNOWN. |

**Top confirmed facts**

1. In both 23.6.0 applets, the `set` interface method for command 10 is present and is distinct from `set:sys` command 10:
   - systemWeb `ISettingsServer` client vtable `0xb6d800`, entry `[14]` = `0x624bb0` (`add x0,x0,#8; mov w2,#0x80; mov w3,#0xa; b 0x16f670`).
   - openWeb `ISettingsServer` client vtable `0xb677f8`, entry `[14]` = `0x624c30` (`... mov w2,#0x80; mov w3,#0xa; b 0x16f5e0`).
   - `w3=0xa` is the SFCI command ID (10); `w2=0x80` is the declared output-buffer size.
2. `set` cmd 10 builder `0x16f670` (systemWeb; openWeb `0x16f5e0`) writes HIPC header `0x0000000800010006` (word0 `0x00010006`, word1 `8`), passes one argument pair `{caller ptr, 0x80}` with type word `0x16` to helper `0x6b20`/`0x6a90`, and then writes the SFCI request `{0x49434653, version 1, cmd 10, token}` at the aligned payload. The tail waits for the reply, checks the SFCO magic `0x4f434653`, reads result word at reply+8 and does **not** read the 0x80 buffer.
3. Server `settings` (flat, 23.6.0): dispatch case `0x28fe8` → handler `0x29bd0`. The handler requests one descriptor pair `{ptr=0, len=0x80}` through request-context vtable `+0x10`, then calls implementation vtable `0xA95D0` slot `+0x70` = `0x44fe0` with the translated pair in `x1`. `0x44fe0` **never references `x1`/`w1`** (48 instructions, verified) — it reconstructs vtable pointers, calls `[obj]+8` on member objects and calls `0x6b0d0` (teardown/cleanup semantics inferred, not proven), then tail-calls `0x3b0`. The request context is then used only to return a ≥0x10-byte SFCO reply (`+0x28`, minimum check `subs x8,x8,#0x10`, send via `+0x30`; error path `+0x48` with `w2=0x10`). **The 0x80 output descriptor has no consumer on this server path.**
4. `set:sys` command 10 is a different function: systemWeb `ISystemSettingsServer` table `0xb6d970` entry `[14]` = `0x625650` (`ldp x8,x9,[x2]; add x0,x0,#8; mov w4,#0xc; lsl x3,x9,#9; mov x2,x8; b 0x99cc`), i.e. command ID `0xc`, buffer type word `6`, size `caller_size << 9`. It must not be conflated with `set` command 10 (`0x624bb0`, command ID `0xa`, type word `0x16`, fixed size `0x80`).
5. CSRNG client (both applets): the string `csrng` is referenced at `0x1faa14` (systemWeb) / `0x1fa984` (openWeb); the created object uses custom client vtable `0xb4c448` / `0xb46440` (type string `...CmifProxyINS_3spl6detail16IRandomInterfaceE...`). Method entry `[4]` = `0x1fac10` / `0x1fab80` takes a caller-supplied `{ptr, size}` pair, sets command `0`, and tail-calls builder `0xdf3f0` / `0xdf360`. The builder uses argument type word `6`, passes `{ptr, caller_size}` unchanged, and sends SFCI command `0`; the tail checks only the SFCO header/result.
6. CSRNG server (SPL KIP1, 23.6.0): registration at `0x4b8` loads `csrng` string `0x19145`; `[0x21090] = 0x206b0`; `[0x206b0] = 0x1ef0` (dispatcher). Dispatcher checks SFCI size ≥ 0x10 (`0x1f08`), SFCI magic (`0x1f18`/`0x1f24`) and accepts **only command 0** (`ldr w8,[x8,#8]` at `0x1f2c`, `cbz w8,#0x1f84` at `0x1f38`); all other command IDs return error `0x001ba0a`. Command 0 calls helper `0x2010`, which retrieves the descriptor pair through context vtable `+0x10` (`0x2070`), calls service-object vtable `+0x20` (`0x208c`–`0x2094`) with `{ptr, len}`, and builds the reply through context `+0x28`/`+0x30` (minimum 0x10) or error `+0x48`. The `+0x20` writer implementation, its chunking/bounds, and kernel validation of the descriptor remain **UNKNOWN**.

**Negative / clarification results**

- No kernel HIPC/CMIF buffer-descriptor parser was located in `kernel.23.6.0.bin`; a raw scan for `cmp wN,#0x15/#0x16/#0x17` found only 1/1/2 hits and none was confirmed as IPC descriptor dispatch. Kernel guarantees are **UNKNOWN**, not assumed.
- No per-command caller identity check was found in the `set` cmd 10 handler/implementation or the CSRNG SPL dispatcher/helper. Standard SFCI framing checks exist.
- NPDM ACLs for systemWeb/openWeb list `set`, `set:sys`, `csrng` as client service names (string presence verified); ACL presence is **not** proof of per-command authorization.
- Exact named input reports several required were absent locally (see §2). Their local substitutes were used where available and are listed.
- Discord `#switch_zip` was not accessible (no Discord tool/integration in this environment); this input channel is **MISSING**.

---

## 2. INPUTS, PROVENANCE AND TOOLS

### 2.1 Required reports — availability

| Required name | Local status | Local substitute used |
|---|---|---|
| `PHASE9_04.md` | exact name absent | `PHASE9_04_NETWORK_TLS_BSD_SETTINGS_BLUETOOTH_AUDIT.md` (458 lines, read in prior turn) |
| `PHASE9_01.md` | **MISSING** (name search over workspace and `C:/Users/ryad_/Documents`) | none |
| `PHASE8_05_SETTINGS_CMD10_DOWNSTREAM_READER_AUDIT.md` | **MISSING** | none |
| `all-reports/.../IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | named path absent; content exists under task inputs | `.pz_tmp/task9_inputs/history/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` |
| `all-reports/.../IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md` | **MISSING** | none |
| `all-reports/.../IPC_DISPATCH_AUTH_BOUNDARIES.md` | named path absent; content exists | `.pz_tmp/task9_inputs/IPC_DISPATCH_AUTH_BOUNDARIES.md` |
| `phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md` | named path absent; content exists | `PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md` |
| `all-reports/.../CSRNG_HANDLER_OUTPUT_AUDIT.md` | **MISSING** | none |
| `all-reports/.../IPC_CSRNG_DISPATCH.md` | **MISSING** | none |
| `all-reports/.../IPC_CLIENT_CALLSITE_SURVEY.md` | named path absent; content exists | `.pz_tmp/task9_inputs/IPC_CLIENT_CALLSITE_SURVEY.md` |
| `all-reports/.../IPC_COMMAND_AUTH_MAPPING.md` | **MISSING** | none |

Other local reports used for context (read in earlier turns; not re-verified in this pass unless stated): `PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md`, `PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md`, `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md`, `.pz_tmp/settings_task5/IPC_SETTINGS_DISPATCH.md`, `.pz_tmp/p9/npdm_tables.md`, `.pz_tmp/task9_inputs/IPC_SERVER_DISPATCH_DECODE.md`.

### 2.2 Missing tools / channels

- No Discord integration or tool is connected → `#switch_zip` could not be checked. **MISSING.**
- `hactool`, `hactoolnet`, `Ghidra`, `rizin`, `radare2`, `llvm-objdump`, `ImHex`/`010 Editor` are not in `PATH`. Analysis used **Python 3.13.15 + Capstone 5.0.7 + lz4** (locally present). No tool was downloaded, so no external tool hash is claimed.
- Web search was unavailable in earlier turns; SwitchBrew/HIPC documentation was **not** fetched or used as implementation proof. All wire-layout statements below come from local bytes.

### 2.3 Artifact manifest (exact paths, sizes, full SHA-256)

Paths relative to workspace root unless absolute. Raw NSO hashes and build info marked "prior" are cited from `PHASE9_04_NETWORK_TLS_BSD_SETTINGS_BLUETOOTH_AUDIT.md` and were **not** independently re-hashed in this pass (raw NSO files were not re-opened).

| Artifact | Path | Size (bytes) | SHA-256 / build info |
|---|---|---|---|
| systemWeb main (raw NSO0) — prior | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234`; buildinfo revision 56242, date 2026-11-25 22:45, `nup_version:23.6.0` |
| systemWeb NPDM | `.pz_tmp/nifm_acq_work/systemWeb/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` (re-hashed PASS; title `0100000000001042`) |
| systemWeb flat image | `.pz_tmp/p9/systemWeb.23.6.0.flat.bin` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` (re-hashed PASS) |
| openWeb main (raw NSO0) — prior | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73`; buildinfo date 22:40, `nup_version:23.6.0` |
| openWeb NPDM | `.pz_tmp/nifm_acq_work/openWeb/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` (re-hashed PASS; title `0100000000001043`) |
| openWeb flat image | `.pz_tmp/p9/openWeb.23.6.0.flat.bin` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` (re-hashed PASS) |
| settings main (raw NSO0) — prior | `Firmware_23.6.0/titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872`; NSO0 build-id `3fac10e68e9f03152f3fe54db6876ad88bfbb609` |
| settings NPDM | `.../0100000000000009_settings/Program/.../section0/main.npdm` (prior table) | 1,000 | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` (prior, not re-hashed) |
| settings flat image | `.pz_tmp/settings_task5/settings.flat.bin` | 708,936 | `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` (re-hashed PASS) |
| Package2 plain (title `0100000000000819`) | `.pz_tmp/p9/pkg2/0100000000000819.package2.plain` | 2,888,192 | `54fac2aec6ba4f93ace4b2efd3a9137ba79c17a70da6d11bfb16fe21092efcc6` (re-hashed PASS); PK21 at `0x150`, section0 offset `0x60000`, size `0x2c1000` |
| SPL KIP1 | `.pz_tmp/p9/pkg2/0100000000000819.spl.kip1` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` (re-hashed PASS) |
| SPL flat (BLZ-decoded) | `.pz_tmp/p10_05/spl.23.6.0.flat.bin` | 139,472 | `2a98575bbcf1ef1a11585b2e05a2bb5e9962b1b94484384c10061ff192c7b357` (re-hashed PASS) |
| Kernel image | `.pz_tmp/p10_05/kernel.23.6.0.bin` | 2,494,464 | `e5d494c5dd471be302da710b35eea7e5467ff21a2cfa3fdabf6a956cc9e4061f` (re-hashed PASS) |
| NPDM inventory | `.pz_tmp/p9/npdm_inventory.json` | 148,343 | `cae6a79850006a2251b8b13896c776c1e1957a1d95e1ffe4fb2b765fa21972d0` (re-hashed PASS; 76 NPDM entries) |

Package2 extraction details: PK21 at `0x150`; section0 file offset `0x60000`, size `0x2c1000`; kernel then extracted as 2,494,464 bytes starting directly with AArch64 code (`mov x19,x0; add x0,x0,#0x60; bl ...`), no ELF/NSO header. No key was read or needed in this pass; the pre-existing decrypted Package2 plain and SPL KIP1 in `.pz_tmp/p9/pkg2/` were used.

SPL KIP1 BLZ sections (verified earlier in this task):

| Section | Output offset | Declared output size | Compressed size | Note |
|---|---|---|---|---|
| 0 (text) | `0x0` | `0x181d8` | `0xd6d8` | BLZ output actual `0x181c3`; `0x15` bytes short of declared |
| 1 (rodata) | `0x19000` | `0x676c` | `0x3170` | |
| 2 (data) | `0x20000` | `0x20d0` | `0x7cc` | flat image ends at `0x220d0` |

### 2.4 Analysis scripts and logs created in this task (for reproducibility)

| File | Size | SHA-256 |
|---|---|---|
| `tools/phase10_05_extract.py` | 2,756 | `47ec43feb97f15689b950f4aaf5cc6fec22799d28a9f16d1f65b1c39f7f879b3` |
| `tools/phase10_05_probe.py` | 3,354 | `35079dbd5c3dcdbd873e8d3c003247b8c42fa46a491587dc24c6d6394e87ad29` |
| `tools/phase10_05_spl_trace.py` | 2,684 | `d94556641fb6bf8f79ffabc3aa955cb27a9a95ea36cc6aed1ce62b13c4d2712a` |
| `tools/phase10_05_spl_xrefs.py` | 2,358 | `3f31be375948c99e27999c98dd56268b48453678c12624707e110e81e7a50878` |
| `tools/phase10_05_settings_client.py` | 2,694 | `fc4b9113c293f9f188d7a027e66d62cd3a052a53629fe559504a6f66499155c2` |
| `tools/phase10_05_proxy_tables.py` | 2,894 | `cf844ad19af68dec6ada680512da98fd911bb85dcbf8de05fdf3c9a45ae8cbbc` |
| `tools/phase10_05_verify.py` | 10,680 | `95caf6f8d4e081fd36c3d81d92f4d04360a97f89526fd3f49fd150d0e00ee102` |
| `.pz_tmp/p10_05_interface_tables.tsv` | 31,556 | `c0832b64d14180d18de195dbb65b5c69e4e30aacf7f308c56d69fb320f24c5e1` |
| `.pz_tmp/p10_05_extract.log` | 943 | `fce24eae0b8786582f3ccad93d4cb7f56b6074c19d4d698a9d5bd5d37fc04ba0` |
| `.pz_tmp/p10_05_probe.log` | 1,902 | `26ea90ba4cb077fe3312071267176a9372fb8a3843ab0a586183f6ac7623ac0e` |
| `.pz_tmp/p10_05_proxy_tables.log` | 58,736 | `8d9239c6ea9fc49dcd3f96d5c46911bc96a073138388e043f5b9837897791e08` |
| `.pz_tmp/p10_05_settings_client.log` | 5,670 | `17f8c9034f423e0ddb5d4f0a7989f52b4eeeae0aa5daacfb541fe8f94952bd87` |
| `.pz_tmp/p10_05_spl_trace.log` | 5,040 | `aba019ad208994fee95f475ce619b9d1ed10d27859e508953bffc022ab0bd81c` |
| `.pz_tmp/p10_05_spl_xrefs.log` | 2,705 | `e62189f7cda25fda68ca9d9804b13db507bad705df645081143abbe793499478` |
| `.pz_tmp/p10_05_verify.log` | 5,956 | `8f8cc7e6e4c1e780d1310c334a0b151af418527de1517bf83dfb7c5c0346d810` |

Logs are regenerated by the scripts; hashes above are for the files present when this report was written.

---

## 3. ADDRESS CONVENTIONS

- **Applet flat images (systemWeb / openWeb / settings):** addresses are offsets into the decompressed NSO0 flat image with `.text` at `0x0` (the same VMA convention used in `PHASE9_04` and the settings task). Raw NSO0 file offsets are NOT used. Settings sections: `.text` `0–0x78FF4`, `.rodata` `0x79000–0xA7468`, `.data` `0xA8000–0xAD148`.
- **SPL flat image:** addresses are KIP1 image-relative offsets with `.text` at `0x0` (BLZ-decoded sections at `0`, `0x19000`, `0x20000`). `adr`/`adrp` targets in SPL text resolve into this flat image. Data qwords in `.data` (e.g. `[0x206b0] = 0x1ef0`) are image-relative relocation addends that would be adjusted at load; `0x33e70` and `0x23000` are referenced addresses that lie beyond the decoded flat image (BSS/zero-initialized region or loader-created state).
- **Kernel image:** addresses are raw offsets in `kernel.23.6.0.bin` (base 0 in this report). The runtime load base, symbols and relocation state are **UNKNOWN**.
- All values are hexadecimal unless stated; AArch64 instructions are shown as `address: mnemonic op_str`.
- Data pointers in client/app images are flat offsets (e.g. typeinfo pointers, vtables). Vtable "typeinfo" pointer is at `vtable_address - 8`, and its `+8` qword points to the mangled C++ name string; all interface names in §4.5 were resolved this way.

---

## 4. FIVE FINDINGS SHEETS

### 4.1 Area 1 — Settings command 10 (`set` cmd 10)

**Scope distinction:** `set` (title `0100000000000009_settings`, service `set`) command 10 (`0x0a`) is a 0x80-byte output-buffer command. `set:sys` command 10 (command ID `0x0c`) is a different proxy entry and builder (§4.1.6). `set` has real commands `{0..12, 17}` in the client table; the `set:sys` client table `0xb6d970` has 235 command-position labels: 6 `None`, 229 non-`None` labels, 228 unique IDs (duplicate ID 72), IDs in `0..336` with 109 IDs absent from that range (see TSV). No other `set` variant was in scope.

#### 4.1.1 Client invocation (systemWeb and openWeb, 23.6.0)

| Item | systemWeb | openWeb |
|---|---|---|
| Interface | `CmifProxy<8settings15ISettingsServer>` | same |
| Client vtable address | `0xb6d800` | `0xb677f8` |
| Table entries `[0..3]` | `0x5d790`, `0x16df70`, `0x5d8a0`, `0x5914` (destructor/getter helpers) | `0x5d700`, `0x16dee0`, `0x5d810`, `0x5884` |
| Method entries `[4..17]` → commands | cmds `{0,1,2,3,4,5,6,7,8,9,10,11,12,17}` (no entries 13–16) | same command mapping |
| Entry `[14]` (cmd 10) | `0x624bb0` | `0x624c30` |
| Wrapper body | `add x0,x0,#8; mov w2,#0x80; mov w3,#0xa; b 0x16f670` | `add x0,x0,#8; mov w2,#0x80; mov w3,#0xa; b 0x16f5e0` |
| Builder | `0x16f670` | `0x16f5e0` |

The wrapper preserves `x1` (caller-supplied buffer pointer) and passes it into the builder unchanged; `x2 = 0x80` (declared buffer size) and `w3 = 0xa` (command ID). This is a real client invocation site for `set` command 10 in both 23.6.0 applets. The caller **above** this wrapper (which allocates the pointer passed in `x1`, and its actual allocation size) was not traced in this pass → **UNKNOWN**.

#### 4.1.2 Request construction (builder `0x16f670`; openWeb `0x16f5e0` identical by pattern)

Verified instruction sequence in systemWeb:

- `0x16f6a4` `ldr w20,[x0,#4]` — session handle.
- `0x16f6b4` `bl 0x62a150` — obtain thread-local message buffer; `x19 = x0`.
- `0x16f6c4–0x16f6d4`: load constants from `0x955688` (words `[0x955688]` and `[0x955698]`); set `sp+0x20 = 0xd0000`; `sp+0x10 = {8, [0x955698]}`; `sp+8 = [0x955688]`.
- `0x16f6d8–0x16f6e4`: `x10 = 6 | (0x100 << 16) | (8 << 32)` = `0x0000000800010006`; `0x16f700 str x10,[x0]` writes the 8-byte header at the message base.
- `0x16f6cc` / `0x16f714`: argument pair at `x29-0x20` = `{x23, x22}` = `{x1 (caller ptr), x2 (0x80)}`.
- `0x16f704` `mov w8,#0x16`; `0x16f718` `str w8,[x29,#0x1c]` — argument type word `0x16` (22).
- `0x16f71c` `bl 0x6b20` — descriptor/message builder with `w1=1` argument, `x2=&pair`, `x3=&type`, `w4=0`, `w5=0x20`.
- `0x16f724–0x16f740`: compute aligned payload pointer `x22` from message base plus byte count `[sp+0x2b?]` and `0xf` mask.
- `0x16f730–0x16f738`: `x9 = 0x49434653 | (1 << 32)` — SFCI magic `"SFCI"` (`0x49434653`) and version 1.
- `0x16f744–0x16f748`: `stp x9, x8, [x22]` with `w8 = w21 = 0xa` — SFCI header `{magic/version, cmd 10}`; token from `0x628a70` stored at `[x22,#0xc]`.
- `0x16f754–0x16f760`: `0x62a170(handle w20, msg x19, 0x100)` — send.
- Tail `0x16f768–0x16f7c4`: waits with `0x6744`, computes reply SFCO pointer from reply buffer, compares first word to `0x4f434653` (`SFCO` magic); mismatch → `0x001a80a`; on success loads result word `[reply+8]`; if nonzero converts via `0x628b30`; **no load/store from the 0x80-byte client buffer occurs in the builder or its tail**.

Wire values for this request (client-built): HIPC header word0 `0x00010006` (type 6, bits16–19 = 1), word1 `8`; payload at 0x10-aligned base: SFCI `{0x49434653, ver 1, cmd 0x0a, token}`; one additional buffer descriptor (3 words) produced by helper `0x6b20` for `{ptr, 0x80}` with type word `0x16` (§4.2).

#### 4.1.3 Server dispatch (`set`, settings.flat)

- Dispatch table case `0x28fe8`: `ldp x20,x19,[sp,#0x40]; mov x0,x8; ...; b 0x29bd0` → handler `0x29bd0`.
- Handler `0x29bd0`:
  - `0x29be4 mov w8,#0x80`; `0x29bf0 stp xzr,x8,[sp,#0x10]` → descriptor request pair `{ptr=0, len=0x80}`.
  - `0x29bf4–0x29c0c`: vtable `+0x00` precheck call (`[ctx]+0x00`, with `x1 = [0xac190]`); nonzero result returns early.
  - `0x29c28–0x29c38`: `[ctx]+0x10` called with `x1=sp+0x10` — request-context descriptor retrieval; result stored back into the pair at `sp+0x10`.
  - `0x29c40–0x29c50`: `x1 = [sp,#0x10]` (translated pointer from the pair); `[service]+0x70` called with `x0=service`, `x1=translated pointer` → implementation `0x44fe0` (vtable `0xA95D0` slot `+0x70` = `0x44fe0`). Note the service implementation receives the translated pointer in `x1`; it does **not** receive the length separately there.
  - `0x29c54–0x29c70`: low 9 bits of returned status compared to `0xa`; if nonzero/out of range → error path.
  - Success `0x29cd4–0x29d1c`: `[ctx]+0x28` obtains reply buffer; `subs x8,x8,#0x10; b.lo` requires reply length ≥ 0x10; stores `x9` (reply pointer) to `[x19]`; sends `{reply+0x10, len-0x10}` via `[ctx]+0x30`; returns 0.
  - Error path `0x29c74–0x29cb8`: `[ctx]+0x48` with `w2=0x10` obtains an error buffer of minimum 0x10 bytes; if pair length ≥ 0x10, returns buffer pointer.
- Implementation `0x44fe0` (verified 48 instructions, `0x44fe0–0x4509c`):
  - `0x44ff4 str x8,[x0]` with `x8 = 0xA96B0` (sets primary vtable pointer);
  - `0x44ffc–0x45000`: `x8 = 0xA96B0+0x78`, `str x8,[x0,#0x10]` (secondary vtable pointer);
  - `0x45004–0x45030`: loop `x20 = 0x1fe0` down by `0x88`, loads `[x19+x20+0x380]`, if nonzero calls `[obj]+8`;
  - `0x45034–0x45080`: loads `[x19+0x380]`, `[x19+0x308]`, `[x19+0x290]`, `[x19+0x218]` and, if nonzero, calls `[obj]+8` on each (cleanup/free-like semantics inferred, not proven);
  - `0x45084–0x45088`: `bl 0x6b0d0`; `0x45094 mov w1,#0x9c98`; `0x4509c b 0x3b0`.
  - **`x1`/`w1` is never read in the whole function** (the only write to `w1` is the tail-call argument `0x9c98`). The descriptor pair `{ptr, len}` is therefore ignored by this implementation.

#### 4.1.4 Downstream response-buffer consumer

- Server: no consumer of the 0x80 descriptor exists in the audited `set` cmd 10 path. `0x44fe0` ignores `x1`; the handler returns only the inline SFCO reply header/payload (≥0x10 bytes). No copy into the client buffer, no read of the client buffer, and no other call taking the pair was found in `0x29bd0`.
- Client: the builder tail reads only the reply buffer (SFCO header + result) and never reads or copies the 0x80 buffer.
- Result: **the 0x80 output buffer is declared but not written or consumed by the audited path**. This is a verified negative for the `set` cmd 10 handler/implementation and client wrapper. It does not prove that no other code in the applet/settings service touches the same caller buffer.

#### 4.1.5 Allocation vs declared size

- Declared size in the descriptor: `0x80` (hard-coded in wrapper `w2` and builder `x22`).
- Caller allocation: the pointer arrives from the caller of the CmifProxy method `[14]`; the allocation site and actual size were not located. **Declared size = real allocation is UNKNOWN.**
- Kernel behavior for a declared descriptor larger than the real client mapping is **UNKNOWN** (§4.2).

#### 4.1.6 `set:sys` command 10 — distinction only

- systemWeb `CmifProxy<8settings21ISystemSettingsServer>` vtable `0xb6d970` (235 entries; commands 0–4, 7..336).
- Entry `[14]` = `0x625650`: `ldp x8,x9,[x2]; add x0,x0,#8; mov w4,#0xc; lsl x3,x9,#9; mov x2,x8; b 0x99cc`.
- Builder `0x99cc`: header `0x0000000800010006`; argument pair `{x2=caller ptr, x3=(pair.qword1 << 9)}`; argument type word `6`; SFCI command `w22 = w4 = 0xc` (12), not `0xa`.
- Therefore the client proxy for `set:sys` command 10 uses a different command ID (`0x0c`), different argument type (`6` vs `0x16`) and a shifted size (`size << 9`). `set` cmd 10 (`0x624bb0` → cmd `0x0a`, type `0x16`, size `0x80`) must not be confused with it.
- Prior report `PHASE6_05` gives `set:sys` cmd 10 server handler `0x2FB00` with payload ≥0x28 and an implementation chain via slot `+0x60` → `0x26C60` → … → `0x23630`; this server chain was **not** re-verified in this pass. Status: PRIOR-REPORTED, not re-verified.

**Area 1 status:** **PARTIAL**. Confirmed: client invocation in both applets, request construction, wire words, handler, implementation, reply path, absence of descriptor consumer. Unknown: caller allocation size and identity; kernel contract; `set:sys` server chain (prior only).

---

### 4.2 Area 2 — CMIF descriptor wire layout, descriptor type, size and kernel interpretation

#### 4.2.1 Client-side HIPC/CMIF framing (verified)

All builders examined are in the 23.6.0 applet flat images (systemWeb unless noted). The 8-byte header is written as one 64-bit store `str x10,[x0]` (or `str x8,[x0]`).

| Builder (systemWeb) | Interface / command | word0 | word1 | Arg type word | Buffer pair | SFCI cmd | Source addresses |
|---|---|---|---|---|---|---|---|
| `0x16f670` (openWeb `0x16f5e0`) | `set` cmd 10 | `0x00010006` | `8` | `0x16` | `{caller ptr, 0x80}` | `0xa` | header `0x16f6d8–0x16f700`; pair `0x16f714`; type `0x16f718`; SFCI `0x16f730–0x16f748` |
| `0x99cc` | `set:sys` cmd 10 | `0x00010006` | `8` | `6` | `{caller ptr, x9<<9}` | `0xc` (`w4`) | header `0x9a38–0x9a60`; pair `0x9a74`; type `0x9a78`; SFCI `0x9a90+` |
| `0xdf3f0` (openWeb `0xdf360`) | `csrng` / `IRandomInterface` cmd 0 | `0x00010006` | `8` | `6` | `{caller ptr, caller size}` | `0` (`w3`→`w21`) | header `0xdf438–0xdf480`; pair `0xdf494`; type `0xdf498`; SFCI `0xdf4b0–0xdf4cc` |
| `0x73a60` (header-only example, nifm) | no buffer | `0x00000006` | `0xc` | — | — | caller `w1` | header `0x73ab8`/`0x73ac4` (`6 | 0xc<<32`); payload `0x73ae0–0x73af0` |
| `0x74630` (nifm `IRequest` example) | inline buffer type `0x1a` | `0x00000006` | `0xc0c` | `0x1a` | handled inline by helper | caller `w3` | header `0x746bc`/`0x746c0`; helper call `0x746f4`; SFCI `0x74714+` |

Observations (facts from bytes):

- For any builder with one buffer descriptor, word0 is `0x00010006`: type field `6` in bits 0–15, value `1` in bits 16–19. For no-buffer builders word0 is `6` (field zero). For the inline type-`0x1a` builder, word0 is also `6` because helper `0x6b20` takes a different branch for type `0x1a`.
- Word1 varies (`8`, `0xc`, `0xc0c`); its exact semantic (e.g. data-word count/flags) was **not** established from bytes. It is reported literally, not interpreted.
- The payload begins at a 16-byte-aligned offset after the descriptor area; the first payload words are the SFCI header `{0x49434653, version 1 (as 0x0000000149434653), cmd}` with a token at `+0xc`.

#### 4.2.2 Buffer descriptor produced by helper `0x6b20` (type words `6` and `0x16`)

Decoded control flow for argument type word `w7` in `{6, 0x16}` (both `0b00110` / `0b10110`):

- `0x6b98 tbnz w7,#2, 0x6c44` → taken (bit2=1).
- `0x6c44 tbnz w7,#0, 0x6d14` → not taken (bit0=0).
- `0x6c48 tbz w7,#1, 0x71c8` → not taken (bit1=1).
- `0x6c4c–0x6c90`: loads the pair `{x19=ptr, x20=size}` from `[x16,#-8]` (`ldp x19,x20,[x16,#-8]`; `x16` points at the argument pair passed via `x2`).
  - `w7` becomes: `sbfx w21,w7,#7,1; and w21,#3; tst w7,#0x40; csinc w7,w21,wzr,eq` → for bit6=0, bit7=0: base value `1` (bit6=1 would give 0; bit7 would give 2/3 — not observed here).
  - packed word `w7 = ((ptr>>4) & 0xf0000000) | ((ptr>>0x22) & 0xfc) | ((size>>8) & 0x0f000000) | base(1)`.
  - Word index base = `[message_struct+0x15]` (byte) + `3*w11` (`w23 = w11 + w11*2`; `w11` increments per buffer).
- `0x6d58–0x6d78` writes three 32-bit words at that base (via `[x0,#8]` = pointer to message words):
  - word 0 (`0x6d60`): `size` low 32 bits (`str w20`).
  - word 1 (`0x6d6c`): `ptr` low 32 bits (`str w19`).
  - word 2 (`0x6d78`): packed `w7` (upper pointer bits, upper size bits, base type bits).
- Loop advances `x9` by 1, `x16` by 0x10; compares with `x15` (argument count).
- For type `0x16` and type `6`, the helper's branch and the resulting three words are identical in the audited path; **bit4 (`0x10`) of the type word is not tested in this branch**. The semantic difference between type `6` and type `0x16` (e.g. direction/handling elsewhere) is **UNKNOWN** from this helper.

Descriptor word2 bit layout (verified calculation from `0x6c64–0x6c88`, `0x6d58`):

| Bits | Source |
|---|---|
| 0–1 | base type: `1` when type-word bit6 = 0 (and bit7 = 0; 0xb111/0xb110 would yield 2/3) |
| 2–7 | `(ptr >> 0x22) & 0xfc` — pointer bits 34–39 placed at bits 2–7 |
| 24–27 | `(size >> 8) & 0x0f000000` — size bits 12+ placed at bits 24–27 |
| 28–31 | `(ptr >> 4) & 0xf0000000` — pointer bits 36–39 placed at bits 28–31 |
| others | zero in this branch |

This is a literal layout of the words produced; whether the kernel or the server framework consumes these three words, and how, is not established here.

#### 4.2.3 Other helper branch (type `0x1a`, for context)

Type `0x1a` (`0b11010`: bit2=0, bit3=1, bit4=1) goes `0x6b98` not taken → `0x6b9c tbnz #3` taken → `0x6c94` branch: it aligns/copies data into the message itself, emits 16-bit entries (`0x6d08 strh w7,[x19,...]`), and checks `tbnz w7,#4, 0x6d7c`. The exact full semantics of type `0x1a` and of the `0x6d14` branch (bit0=1 types such as `0x15/0x17/0x07`) were not fully decoded; they are outside the `set`/`csrng` path and marked UNKNOWN.

#### 4.2.4 Server-side descriptor retrieval and kernel interpretation

- In the settings handler `0x29bd0`, the pair returned via `[ctx]+0x10` is `{ptr, len}` (translated pointer + length from the descriptor) and the service implementation receives the pointer in `x1`. In SPL helper `0x2010`, the same context slot `+0x10` returns the pair to `sp+0x10`, which is then passed as `x1` (pointer to the pair `{ptr,len}`) to service-object vtable `+0x20`. The implementation of context slot `+0x10` (server framework) and its use of the descriptor words/kernel mapping were not decoded → **UNKNOWN**.
- Kernel image `kernel.23.6.0.bin` (hash above): starts directly with AArch64 code; no header; runtime load base and symbol names **UNKNOWN**. A raw instruction scan for `cmp wN,#0x15` (1 hit at `0x13afdc`), `#0x16` (1 hit at `0x9f5ac`), `#0x17` (2 hits at `0xb9ec`, `0x119c5c`) found no confirmed IPC descriptor dispatch (the `0xb9ec` hit sits in an unrelated bit-mask routine; the others fall in regions where linear disassembly is unreliable or data). Printable-ASCII scan for IPC-related strings found only fragments (`4HipcSi` at `0x137aef`, `18Hipc` at `0x146eda`, `26Hipc` at `0x1a2267`, `Hipc*A` at `0x211f7e`, `Domain` fragments near `0x24c4e8–0x24d61f`) — not usable as parser identification.
- **Conclusion:** how the kernel validates descriptor type/size/pointer, maps the client pointer into the server address space, checks alignment/overflow, and prevents declared size > real allocation is **UNKNOWN** and not assumed.

**Area 2 status:** **PARTIAL / UNKNOWN**. Confirmed: client-built header words, argument type words, helper descriptor word layout for types `6`/`0x16`, SFCI placement. Unknown: word1 semantics, type `0x10` bit meaning, other type branches in full, context slot `+0x10` implementation, kernel parsing/validation/mapping.

---

### 4.3 Area 3 — Cross-service caller identity and command-level authorization semantics

#### 4.3.1 Identity source

- The audited server paths do not contain a visible caller-identity read:
  - settings `set` cmd 10 handler `0x29bd0` and implementation `0x44fe0`: only context calls `+0x00` (precheck), `+0x10` (descriptor pair), `+0x28`/`+0x30` (reply), `+0x48` (error); no process-ID/PID getter call or comparison.
  - SPL csrng dispatcher `0x1ef0` and helper `0x2010`: SFCI magic/size/cmd checks and context calls `+0x00`, `+0x10`, `+0x28`, `+0x30`, `+0x48`; no PID/identity comparison.
- How the server framework obtains caller identity (kernel-filled message/context state) was not located in the kernel or server framework code in this pass. **Identity source: UNKNOWN.**
- The HIPC header word0 `0x00010006` has a count field (bits 16–19 = 1) and word1 `8`; no client-filled PID field was identified in the builder. Whether the kernel inserts/validates identity fields outside the client-visible header is **UNKNOWN**.

#### 4.3.2 Checks that are present in audited paths

| Path | Checks observed | Result on failure |
|---|---|---|
| settings `set` cmd 10 handler `0x29bd0` | context precheck `[ctx]+0x00` with `x1=[0xac190]`; implementation status low 9 bits must equal `0xa` and status bounds check (`sub w8,w8,#0x320; cmp #0x64`) | error return; error reply via `[ctx]+0x48` with `w2=0x10` |
| SPL csrng dispatcher `0x1ef0` | message size ≥ `0x10` (`0x1f08 subs x9,x9,#0x10`); SFCI magic `0x49434653` (`0x1f18`/`0x1f24`); command ID must be 0 (`0x1f2c`/`0x1f38`) | `0x001940a` (short), `0x001a60a` (bad magic), `0x001ba0a` (bad command) |
| SPL helper `0x2010` | context precheck `+0x00`; result low 9 bits `== 0xa` and bounds check (`0x2098–0x20b4`); error reply via `+0x48`, returned buffer length checked ≥ `0x10` (`0x20e8–0x20fc`); success reply via `+0x28`, length checked with `subs x8,x8,#0x10` (`0x2130–0x2138`), sent via `+0x30` (`0x2154–0x215c`) | error `0x001940a` path via `+0x48` (min 0x10) |
| Applet-side proxy builders | SFCO magic check; result word handling | `0x001a80a` on bad magic |

These are framing/status checks; none compares caller identity or capability.

#### 4.3.3 Cross-service evidence (prior reports, not re-verified)

- `.pz_tmp/task9_inputs/IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.1–4.4: NPDM ACLs are client service-name permission lists with `server_allowed: false`; they do not encode command IDs or per-command authorization. For `bsdsocket`, `nifm`, `nsd`, prior audit verified only the standard prologue checks (size ≥ 0x10, SFCI magic, command range) and found **no per-command authorization defect**; per-command checks are UNKNOWN; `fsp-srv` server handler checks were unresolved at that time.
- `PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md`: six-service dispatch/auth reconciliation reports no per-command caller checks decoded.
- NPDM inventory (`.pz_tmp/p9/npdm_inventory.json`, 76 entries): both applets' ACL entries include `set`, `set:sys`, `csrng`; ACL string presence is verified, actual acquisition still requires the SMO/framework layer and runtime, and ACL presence is **not** proof that a specific command is authorized or reachable.
- Client acquisition for `csrng` was verified in both applet images (§4.4.1); `set`/`set:sys` client proxies exist and their vtables are verified (§4.1.1). Dispatch-table/proxy existence does not prove runtime reachability of specific command instances from attacker-controlled input.

**Area 3 status:** **UNKNOWN / PARTIAL**. Confirmed: standard framing checks and absence of caller-identity checks in audited `set` cmd 10 and `csrng` paths; ACL membership as listed. Unknown: identity source and kernel guarantees, authorization policy above the handler (framework/loader), all other services' per-command checks, runtime reachability.

---

### 4.4 Area 4 — CSRNG / SPL output descriptor and client-allocation contract

#### 4.4.1 Client acquisition and interface

- systemWeb: `csrng` string at flat `0x991ec8`; reference at `0x1faa14` (`adrp x1,#0x991000; add x1,x1,#0xec8`) followed by `0x1faa1c mov x0,sp; bl 0x62a320` (service-name get/acquisition helper), handle stored at `[sp]` and object constructed. OpenWeb: string at `0x98c6c8`, ref at `0x1fa984`, helper `0x62a3a0`.
- Created object vtable: systemWeb `0xb4c448` (secondary table pointer `0xb4c448+0x40 = 0xb4c488`), openWeb `0xb46440` (`+0x40 = 0xb46480`).
- Type string at systemWeb `0x991ece` / openWeb `0x98c6ce`: `N2nn2sf6detail39ObjectImplFactoryWithStatelessAllocatorINS0_4cmif6client6detail9CmifProxyINS_3spl6detail16IRandomInterfaceE...` → interface `nn::spl::detail::IRandomInterface`, a custom `ObjectImplFactory`/`CmifProxy` (not one of the standard tables in §4.5).
- Client method entry `[4]`:
  - systemWeb `0x1fac10`: `ldp x8,x2,[x1]; add x0,x0,#8; mov w3,wzr; mov x1,x8; b 0xdf3f0`.
  - openWeb `0x1fab80`: `ldp x8,x2,[x1]; add x0,x0,#8; mov w3,wzr; mov x1,x8; b 0xdf360`.
  - Input `x1` is a pointer to a caller-supplied pair `{buffer_ptr, size}`; `x8=ptr`, `x2=size`; command passed in `w3 = 0`.
- Callers of method `[4]` (the code that allocates the buffer and chooses `size`) were not traced → **UNKNOWN**. No fixed size is embedded in the wrapper or builder.

#### 4.4.2 Client builder `0xdf3f0` (openWeb `0xdf360`)

Verified systemWeb instructions:

- `0xdf424 ldr w20,[x0,#4]` — session handle; `w21=w3` (command 0); `x22=x2` (size); `x23=x1` (ptr).
- `0xdf434 bl 0x62a150`; header: `0xdf438–0xdf480` sets `x10 = 0x0000000800010006` and stores at `[x0]` (word0 `0x00010006`, word1 `8`).
- `0xdf494 stp x23,x22,[x29,#-0x20]` — descriptor pair `{ptr, size}`; `0xdf484 mov w8,#6`; `0xdf498 str w8,[x29,#0x1c]` — argument type word `6`.
- `0xdf49c bl 0x6b20` — helper with `w1=1`, `x4=0`, `w5=0x20`.
- SFCI: `0xdf4b0–0xdf4c8`: `x9 = 0x0000000149434653` written at aligned payload; `0xdf4c4 mov w8,w21` (cmd 0); `0xdf4cc bl 0x628a70` token stored at `[x22,#0xc]`.
- Send: `0xdf4d4–0xdf4e0` `0x62a170(w20, x19, 0x100)`.
- Reply tail `0xdf4e8–0xdf53c`: waits via `0x6744`; compares reply word to `0x4f434653`; mismatch → `mov w22,#0xa80a` at `0xdf53c` (only the low constant `0xa80a` is verified for the csrng builder; the upper-half extension to `0x001a80a` seen in the settings builder was not re-dumped for this builder); on success loads result `[reply+8]`, converts if nonzero (`0x628b30`); **does not read or verify the client buffer contents**, and does not check that the buffer was filled. The size passed to the server is exactly the caller-provided `x22` (no minimum/maximum in the builder).

#### 4.4.3 SPL registration (23.6.0)

- SPL flat strings: `spl:` `0x19140`, `csrng` `0x19145`, `spl:mig` `0x1914b`, `spl:fs` `0x19153`, `spl:ssl` `0x1915a`, `spl:es` `0x19162`, `spl:manu` `0x19169`.
- Service registration block `0x440–0x70c`: csrng registered at `0x4b8` with `adr x8,#0x19145` (`csrng`), session/object pair, `w3` max sessions `8`, registration/factory routine `0xc630`.
- Data tables: `[0x21090] = 0x206b0`; `[0x206b0] = 0x1ef0`; the `csrng` registration entry uses `adrp x10,#0x21000; ldr x10,[x10,#0x90]` and service pointer pair `{0x33e70, [0x21090]}` (with `x8=0x33e70`, `x10=0x206b0`). `0x33e70` and similar BSS targets are beyond the decoded flat image; they are zero-initialized/loader state at load and their runtime contents were not available statically.
- Other SPL services' dispatcher pointers (from data table at `0x206a8`): `[0x1550, 0x1ef0, 0x2180, 0x3170, 0x3af0, 0x4160, 0x50c0, 0x206e0]`; `[0x21090] → 0x206b0 → 0x1ef0` selects the csrng dispatcher. Eight SFCI magic check sites exist in SPL text at `0x1578, 0x1f18, 0x21a8, 0x3198, 0x3b18, 0x4188, 0x50e8, 0xe298`.

#### 4.4.4 SPL csrng dispatcher `0x1ef0` and command gate

- `0x1ef0–0x1f0c`: copies request pair `{x8,x9}` from `[x2]`; `subs x9,x9,#0x10; b.lo 0x1f54` → size < 0x10 returns `0x001940a`.
- `0x1f10–0x1f14`: advances pointer by `0x10` (`x10=x8+0x10`), stores pair `{payload ptr, size-0x10}` at `sp`.
- `0x1f18–0x1f28`: loads magic `0x49434653`, compares `[x8]`; mismatch → `0x001a60a` at `0x1f6c`. Note it re-reads `[x8]` (the original request pointer) for the magic.
- `0x1f2c ldr w8,[x8,#8]` — command ID; `0x1f34 str xzr,[x29,#0x18]`; `0x1f38 cbz w8,#0x1f84` → **only command 0 proceeds**; nonzero → `w0 = 0x001ba0a` at `0x1f3c–0x1f50`.
- `0x1f84`: `mov x1,x0` (dispatcher's `x0` = service object); `add x0,x29,#0x18` (out status pointer); `mov x3,sp` (request pair); `mov x2,x19` (context); `bl 0x2010`. Result checked at `0x1f98`: low 9 bits == `0xa`, bounds check `(w0>>9)&0x1ffc - 0x320 < 0x64`; on success returns to `0x1fa4` (write SFCO header as recorded in earlier log: magic `0x4f434653`, result, token `0xbde33ed4` at reply+8; `[ctx]+0x50` call), on error jumps `0x1fb8`.

#### 4.4.5 Helper `0x2010` and the unknown writer

- `0x2024–0x2048`: vtable `+0x00` precheck on context (`[x2]`; `x1=[0x210f8]`), nonzero → early return.
- `0x2064–0x2074`: `[ctx]+0x10` called with `x1=sp+0x10`; returns descriptor pair into `sp+0x10` (translated pointer/length).
- `0x207c–0x2094`: copies pair to `sp`; `x21` is the service object (`mov x21,x1` at `0x2028`); `x0=x21`; `x1=sp`; loads `[x21]+0x20` and `blr x8` — **service-object vtable slot `+0x20`** is called with a pointer to the `{ptr,len}` pair.
- `0x2098–0x20b4`: result check: low 9 bits `== 0xa`, bounds; on failure `w21=0x001940a`; if `w0==0` goes to `0x2118` (reply success region).
- Error path `0x20c0–0x2114`: `[ctx]+0x48` with `w2=0x10` obtains an error buffer; checks its length ≥ `0x10` at `0x20e8–0x20f0`; if so stores the buffer pointer to `[x19]` and returns the error status.
- Success path `0x2118–0x2164`: `[ctx]+0x28` obtains the reply buffer; requires reply length ≥ `0x10` (`0x2130 subs x8,x8,#0x10`, `0x2138 b.lo`); stores reply pointer to `[x19]` (`0x214c`); sends `{reply+0x10, len-0x10}` via `[ctx]+0x30` (`0x2140–0x215c`); returns 0 (`0x2160 mov w21,wzr`).
- **The actual random-byte writer at service-object vtable `+0x20` is not statically resolved**: the service object pointer originates from registration/BSS state (`0x33e70` region, and `0x23000` references), whose runtime vtable was not located in the decoded flat image; no chunk-write loop or size bound check for CSRNG was found in `0x1ef0`/`0x2010`.
- **Handler write bounds vs physical client allocation:** helper checks the result and reply size but performs no explicit bound against the client's descriptor length; the writer implementation and kernel checks are UNKNOWN. No conclusion about out-of-bounds writes is possible from the bytes audited.

**Area 4 status:** **PARTIAL**. Confirmed: acquisition, client vtable/method/builder, custom interface name, SPL registration/table/dispatcher/cmd-gate/helper/vtable slot, SFCI/SFCO conventions, caller-size pass-through. Unknown: method callers and chosen sizes, service-object vtable `+0x20` writer implementation and write bounds, kernel mapping/validation of the descriptor.

---

### 4.5 Area 5 — IPC client callsite inventory joined to command IDs and server handlers

#### 4.5.1 Scanner result

- Scanner `tools/phase10_05_proxy_tables.py` walks applet flat images for runs of ≥6 pointers that resolve to functions and projects command IDs from the entry pattern (destructor/getter header + method entries). It found **81 tables** in total: **51 in systemWeb**, **30 in openWeb** (the openWeb scan stopped after `0xb64898`; openWeb settings/ssl/socket/nsd tables beyond that were not in the scan output, a coverage limitation; openWeb `ISettingsServer` at `0xb677f8` was verified separately by `phase10_05_settings_client.py`). The full per-table output (commands, wrappers, details) is in `.pz_tmp/p10_05_interface_tables.tsv` (sha256 in §2.4) and `.pz_tmp/p10_05_proxy_tables.log`.
- Interface names were resolved by reading `[vtable-8]` → typeinfo → `+8` name string (mangled → short `CmifProxy<...>` form). **71 of 81** tables resolve to CmifProxy names. **10 tables are unnamed** (no typeinfo at `-8`): 8 in systemWeb (`0xb3c000` 103 entries, `0xb3c388` 75, `0xb6ac68` 33, `0xb6aee0` 34, `0xb6b378` 460, `0xb6c680` 28, `0xb947f0` 537, `0xb966b0` 21) and 2 in openWeb (`0xb36000` 102, `0xb36380` 75) — name UNKNOWN.
- Important negative: **no standard `CmifProxy` table was found for `spl`/`csrng`**; csrng uses the custom `ObjectImplFactory` vtable `0xb4c448` / `0xb46440` (§4.4), found via string xref, not via the table scanner.

#### 4.5.2 Interface inventory (systemWeb; openWeb has corresponding tables where scanned)

| Interface (short type name) | Table VA | Entries | Command IDs observed (first ones) | First method wrapper | Joins to server handler? |
|---|---|---|---|---|---|
| `CmifProxy<8settings15ISettingsServer>` | `0xb6d800` | 19 | cmds 0–12, 17 (in entries 4–17) | cmd0 `0x16f600`; cmd10 `0x624bb0` | **YES — verified** (§4.1) |
| `CmifProxy<8settings21ISystemSettingsServer>` | `0xb6d970` | 235 | 235 positions: 6 `None`, 229 non-`None` labels, 228 unique IDs (dup 72), IDs 0–336, 109 absent; see TSV | cmd0 `0x6254e0`; cmd10 `0x625650` | `set:sys` cmd10 handler prior-only (`0x2FB00`); others UNKNOWN |
| `CmifProxy<5fssrv2sf16IFileSystemProxy>` | `0xb49970` | 141 | per table (see TSV) | `0x1d0ef0` | prior reports only; UNKNOWN |
| `CmifProxy<7friends6detail3ipc14IFriendService>` | `0xb49000` | 115 | per table | `0x74000` | UNKNOWN |
| `CmifProxy<4nifm6detail15IGeneralService>` | `0xb6a4b0` | 61 | per table | `0x5de9a0` | prior report prologue checks only; specific joins UNKNOWN |
| `CmifProxy<4nifm6detail8IRequest>` | `0xb6a8a0` | 31 | per table | `0x74c20` | prior report only; UNKNOWN |
| `CmifProxy<6socket2sf7IClient>` | `0xb6e1f0` | 52 | per table | `0x633a20` | prior report includes bsdsocket PM table; specific joins UNKNOWN |
| `CmifProxy<6socket2sf7IClient>` (second proxy) | `0xb6e468` | 52 | per table | `0x638cf0` | same; UNKNOWN |
| `CmifProxy<6socket8resolver9IResolver>` | `0xb6e6c8` | 27 | per table | `0x641530` | libnx resolver/bsdsocket prior only; UNKNOWN |
| `CmifProxy<3nsd6detail8IManager>` | `0xb6c808` | 31 | per table | `0x607560` | prior report: nsd:u hosted in bsdsocket, no dedicated server; UNKNOWN |
| `CmifProxy<3ssl2sf11ISslService>` | `0xb6f028` | 17 | per table | `0x648980` | UNKNOWN (TLS strings/presence only in prior report) |
| `CmifProxy<3ssl2sf20ISslServiceForSystem>` | `0xb6e938` | 23 | per table | `0x648980` | UNKNOWN |
| `CmifProxy<3ssl2sf11ISslContext>` | `0xb6eaf8` | 19 | per table | `0x649220` | UNKNOWN |
| `CmifProxy<3ssl2sf14ISslConnection>` | `0xb6ec68` | 43 | per table | `0x6496a0` | UNKNOWN |
| `CmifProxy<3ssl2sf20ISslContextForSystem>` | `0xb6ee98` | 20 | per table | `0x649220` | UNKNOWN |
| `CmifProxy<5fssrv2sf11IFileSystem>` | `0xb49eb0` | 23 | per table | `0x1d4f20` | UNKNOWN |
| `CmifProxy<5fssrv2sf15IDeviceOperator>` | `0xb4b538` | 63 | per table | `0x1e0d70` | UNKNOWN |
| `CmifProxy<3hid10IHidServer>` / `15IHidDebugServer` / `16IHidSystemServer` | `0xb59580` / `0xb59da0` / `0xb5a360` | 167 / 157 / 224 | per table | `0x2d6ee0` / `0x16fb60` / `0x2e49f0` | UNKNOWN |
| `CmifProxy<2am7service...>` (ICommonStateGetter, ISelfController, etc.) | `0xb40398`…`0xb42e98` | 11–68 each | per table | per TSV | UNKNOWN |
| `CmifProxy<7account...>` (IProfile, IAccountServiceForSystemService, IManagerForSystemService) | `0xb3f5a0`/`0xb3fa50`/`0xb3fd88` | 13 / 40 / 38 | per table | per TSV | UNKNOWN |
| `CmifProxy<5audio6detail...>` (IAudioOut, IAudioRenderer, IAudioDevice) | `0xb44d28`/`0xb451b0`/`0xb45328` | 19 / 20 / 26 | per table | per TSV | UNKNOWN |
| `CmifProxy<3ldn6detail15IMonitorService>` | `0xb5b2c0` | 13 | per table | `0xd3f50` | UNKNOWN |
| `CmifProxy<4mmnv8IRequest>` | `0xb69910` | 13 | per table | `0x5d94f0` | UNKNOWN |
| `CmifProxy<7timesrv6detail7service...>` (IStaticService, ISteadyClock, ITimeZoneService) | `0xb6f170`/`0xb6f440`/`0xb6f578` | 26 / 12 / 19 | per table | per TSV | UNKNOWN |
| unnamed (`?`) tables | `0xb3c000` etc. | 28–460 | per TSV | per TSV | UNKNOWN |

All command-to-wrapper details and exact command lists are in `.pz_tmp/p10_05_interface_tables.tsv` (`detail=` column lists each command with its wrapper address).

#### 4.5.3 Per-command join table (verified against server bytes in this pass)

| Client (app) | Interface method / cmd | Wrapper → builder | Descriptor (type, size) | Server binary / dispatch | Handler → impl | Consumer | Status |
|---|---|---|---|---|---|---|---|
| systemWeb | `ISettingsServer` cmd 10 (`0x0a`) | `0x624bb0` → `0x16f670` | type `0x16`, size 0x80, header `0x0000000800010006` | settings flat, case `0x28fe8` | `0x29bd0`; ctx `+0x10` → impl vtable `0xA95D0+0x70 = 0x44fe0` (ignores arg) | none found (verified) | **VERIFIED** (client + handler + impl); caller allocation UNKNOWN |
| openWeb | `ISettingsServer` cmd 10 (`0x0a`) | `0x624c30` → `0x16f5e0` | type `0x16`, size 0x80 | settings flat (same server binary) | same `0x29bd0` → `0x44fe0` | none found | **VERIFIED** client instance; server same |
| systemWeb (openWeb not checked) | `ISystemSettingsServer` cmd 10 (`0x0c`) | `0x625650` → `0x99cc` | type `6`, size `caller_size<<9`, header `0x0000000800010006` | settings flat, handler `0x2fb00` (prior report) | chain per prior `PHASE6_05`; not re-verified | UNKNOWN | **PARTIAL / PRIOR-ONLY** |
| systemWeb | `IRandomInterface` (csrng custom) method `[4]` → cmd 0 | `0x1fac10` → `0xdf3f0` | type `6`, size = caller pair qword (`x22`), header `0x0000000800010006` | SPL flat, `[0x206b0]=0x1ef0`, cmd gate `0x1f2c/0x1f38` | `0x1ef0` → `0x1f84` → helper `0x2010`; ctx `+0x10`; writer `[svc]+0x20` = UNKNOWN | UNKNOWN (writer not located) | **PARTIAL** (client + server gate/helper verified) |
| openWeb | `IRandomInterface` (csrng custom) method `[4]` → cmd 0 | `0x1fab80` → `0xdf360` | type `6`, size = caller pair qword | SPL flat (same) | same | UNKNOWN | **PARTIAL** |
| Both applets | all other interface tables in §4.5.2 | per TSV | not decoded per command | server joins not re-verified | UNKNOWN | UNKNOWN | **UNKNOWN / PARTIAL** |

**Area 5 status:** **PARTIAL**. Confirmed: broad client interface/command-ID inventory (81 tables, names resolved, commands + wrappers tabulated); full client/server join re-verified for `set` cmd 10 and `csrng` cmd 0; prior-only/unknown for the rest.

---

## 5. CLIENT-TO-HANDLER MATRIX (FIVE-AREA SYNTHESIS)

| Area | Client | Service | Cmd ID | Descriptor types | Request / response sizes | Caller identity | Handler | Consumer | Status |
|---|---|---|---|---|---|---|---|---|---|
| 1 | systemWeb / openWeb `ISettingsServer` `[14]` → `0x624bb0` / `0x624c30` → `0x16f670` / `0x16f5e0` | `set` (settings.flat) | `0x0a` | arg type `0x16`; one buffer descriptor; header `0x00010006`/`8` | declared request buffer 0x80; response ≥0x10 (SFCO), result at +8 | none observed in client/handler; source UNKNOWN | `0x28fe8`→`0x29bd0`→`0x44fe0` | none (impl ignores `x1`; client tail reads only reply) | **PARTIAL** (allocation/kernel UNKNOWN) |
| 1/2 (distinction) | systemWeb `ISystemSettingsServer` `[14]` → `0x625650` → `0x99cc` | `set:sys` | `0x0c` | arg type `6`; header `0x00010006`/`8` | size `caller_size<<9`; response SFCO | none observed | handler `0x2fb00` (prior) | UNKNOWN | **PARTIAL / PRIOR-ONLY** |
| 2 | client builders generally (`0x16f670`, `0xdf3f0`, `0x99cc`, header-only `0x73a60`) | multiple | per builder | word0 `0x00010006` (or `6`), word1 8 / 0xc / 0xc0c; buffer descriptor 3 words {size, ptr_lo, packed} | 16-byte-aligned SFCI payload | n/a | n/a | n/a | **PARTIAL**: client wire layout decoded; kernel interpretation **UNKNOWN** |
| 3 | both applets ACL entries | `set`, `set:sys`, `csrng` | n/a | n/a | n/a | ACL = service-name permission only; caller identity source UNKNOWN | framing checks only in audited paths | n/a | **UNKNOWN / PARTIAL** |
| 4 | systemWeb `0x1fac10` / openWeb `0x1fab80` → `0xdf3f0` / `0xdf360` | `csrng` (SPL) | `0` | arg type `6`; one buffer descriptor; header `0x00010006`/`8` | request buffer size = caller pair qword (no fixed size); reply SFCO header ≥0x10 | none observed in dispatcher/helper; source UNKNOWN | `0x1ef0` (cmd0 gate `0x1f2c`/`0x1f38`) → `0x1f84` → `0x2010` → service `[+0x20]` UNKNOWN | UNKNOWN (writer impl not located) | **PARTIAL** |
| 5 | 81 client interface tables (51 systemWeb / 30 openWeb; 71 named, 10 unnamed) + csrng custom | multiple | per TSV | per builder (mostly not decoded) | not decoded per command | UNKNOWN | not re-verified except above | UNKNOWN | **PARTIAL** |

---

## 6. SCANNER AND HOTSPOT RESULTS

| Scan | Target | Result | Notes |
|---|---|---|---|
| Service registration / dispatch (SPL) | `spl.23.6.0.flat.bin` | 8 SFCI check sites (`0x1578, 0x1f18, 0x21a8, 0x3198, 0x3b18, 0x4188, 0x50e8, 0xe298`); csrng registration `0x4b8`; data tables `0x206a8`, `[0x21090]=0x206b0`, `[0x206b0]=0x1ef0` | 8 handler function starts `{0x1550, 0x1ef0, 0x2180, 0x3170, 0x3af0, 0x4160, 0x50c0, 0x206e0}` |
| Settings dispatch | `settings.flat.bin` | `set` dispatch case `0x28fe8`; handler `0x29bd0`; impl vtable `0xA95D0` slot `+0x70=0x44fe0` | 18-entry `set` client table; `set:sys` 235-entry table |
| Client proxy tables | systemWeb/openWeb flat | **81 tables** (51 + 30); **71 resolve to CmifProxy names; 10 unnamed** (8 systemWeb, 2 openWeb) | openWeb scan covered 30 tables only; TSV holds all entries |
| CSRNG client | both applets | 1 acquisition site per applet (`0x1faa14` / `0x1fa984`), custom vtable `0xb4c448` / `0xb46440`, method `[4]` `0x1fac10` / `0x1fab80`, builder `0xdf3f0` / `0xdf360` | no standard CmifProxy csrng table |
| Descriptor builder | helper `0x6b20` in systemWeb | 3-word descriptor write at `0x6d58–0x6d78`; type branches at `0x6b94–0x6c94` | only types `6`, `0x16` traced in full; `0x1a`/`0x15`/`0x17` partial |
| Caller identity scan | settings handler/impl, SPL dispatcher/helper | no PID/identity compare found in audited paths | cross-service only prior reports; kernel identity UNKNOWN |
| Kernel | `kernel.23.6.0.bin` | `cmp #0x15` 1 hit, `#0x16` 1 hit, `#0x17` 2 hits — none confirmed IPC; ASCII IPC strings only fragments | kernel parser **UNKNOWN**; load base unknown |
| NPDM ACL presence | `.pz_tmp/p9/npdm_inventory.json` | `set`, `set:sys`, `csrng` present as client ACL names | permission list only; not command authorization |

---

## 7. DEEP-READ EVIDENCE (instruction-level summary)

- **`set` cmd 10 client:** systemWeb `0xb6d800+0x70` = `0x624bb0`; openWeb `0xb677f8+0x70` = `0x624c30`; builder `0x16f670`/`0x16f5e0`; header store `0x16f700`; arg pair `0x16f714`; type `0x16f704`/`0x16f718`; helper call `0x16f71c`; SFCI header `0x16f730–0x16f748`; send `0x16f760`; SFCO check `0x16f784–0x16f7a4`; result load `0x16f7a8`; return path `0x16f7c4–0x16f7f8`. (The openWeb builder has the same instruction pattern; its addresses are shifted by the image layout and were verified by the second-pass script for the header, pair, type word, SFCI magic/SFCO check and `w3` handling.)
- **`set` cmd 10 server:** settings flat case `0x28fe8` → `b 0x29bd0`; handler `0x29be4–0x29bf0` size 0x80 pair; precheck `0x29c0c`; descriptor `+0x10` call `0x29c38`; impl call `0x29c40–0x29c50`; status checks `0x29c54–0x29c70`; error path `0x29c74–0x29cb8`; success path `0x29cd4–0x29d1c`; impl `0x44fe0` full body `0x44fe0–0x4509c` with no `x1` read.
- **`set:sys` cmd 10:** systemWeb `0xb6d970+0x70` = `0x625650`; builder `0x99cc` (`0x9a38–0x9a78` header/type/pair; SFCI at `0x9a90+`).
- **CSRNG client:** acquisition `0x1faa14–0x1faa20` (systemWeb) / `0x1fa984–0x1fa990` (openWeb); vtable `0xb4c448` / `0xb46440`; method `[4]` `0x1fac10` / `0x1fab80`; builder `0xdf3f0` / `0xdf360` (`0xdf438–0xdf4cc` header/type/pair/SFCI; `0xdf4e8–0xdf53c` reply check).
- **CSRNG server:** SPL registration `0x4b8–0x4d4`; table values `[0x21090]`, `[0x206b0]`; dispatcher `0x1ef0–0x1fa0`; command gate `0x1f2c`/`0x1f38`; helper `0x2010–0x20d0` (descriptor `+0x10` at `0x2070`, service `+0x20` at `0x2088–0x2094`, status checks `0x2098–0x20b4`).

---

## 8. SECOND-PASS VERIFICATION

### 8.1 Independent script re-check

`tools/phase10_05_verify.py` (written as a separate pass; reads raw bytes directly and re-derives landmarks; the proxy-table count checks read the scanner log/TSV) was run on the final artifacts. Log: `.pz_tmp/p10_05_verify.log`. **Result: 52 checks, 52 passed, 0 failed.** (Two checks were added after the §8.2 review: 71 named / 10 unnamed tables, and the `set:sys` label statistics.)

Checks performed (all PASS):

- Manifest: sizes and SHA-256 for package2.plain, spl.kip1, kernel, spl flat, settings flat, systemWeb flat, openWeb flat, NPDM inventory, both applet NPDMs (prefix/full checks as listed in the log; full hashes are in §2.3/§2.4).
- Area 1/2: case `0x28fe8` → `0x29bd0`; handler pair `{xzr,0x80}`; settings impl vtable slot `+0x70` = `0x44fe0`; `0x44fe0` never reads `x1`/`w1` memory.
- Area 2: both applet `ISettingsServer[14]` and wrapper constants (`w2=0x80`, `w3=0xa`, builder targets); builder arg type `0x16`, pair store and header constants (`x10 = 6 | 0x100<<16 | 8<<32`).
- Area 4: both applet csrng client vtable `[4]`, wrapper (`w3=wzr`, builder target), builder type `6`, pair store, SFCI magic `0x49434653`, SFCO check `0x4f434653`, command passed in `w3`→`w21`.
- SPL: `[0x21090]=0x206b0`, `[0x206b0]=0x1ef0`, registration string `0x19145`, dispatcher min-size 0x10 + SFCI magic, command gate `ldr w8,[x8,#8]; cbz w8,#0x1f84`, helper calls context `+0x10` and service `+0x20`.
- Area 5: table counts 51 systemWeb / 30 openWeb; selected table entry counts (0xb6d800=19, 0xb6d970=235, 0xb49970=141, 0xb49000=115, 0xb6a4b0=61, 0xb6e1f0=52, 0xb6f028=17, 0xb6c808=31); NPDM inventory string presence for `set`, `set:sys`, `csrng`.
- Matrix rebuild: independent walk of `0xb6d800` produced 14 command→wrapper joins with cmd 10 → `0x624bb0`; independent csrng join produced client vtable `[4]` = `0x1fac10` → builder `0xdf3f0` → cmd 0.

Limits of this verification: same-agent script pass, not a separate human reviewer; assertions cover only the landmarks listed, not every instruction in every function; raw NSO files were not re-hashed (hashes cited from prior report); kernel checks are negative results only.

### 8.2 Second reviewer challenge

A separate reviewer pass (`freebuff-auditor`, read-only) re-read the report and re-derived key claims from local bytes. Its result and how each point was resolved:

- **Confirmed by the reviewer (independent re-read):** settings vtable `0xA95D0+0x70 = 0x44fe0` and `0x44fe0` never reads `x1`/`w1`; case `0x28fe8` → `0x29bd0`; pair `{xzr,0x80}`; systemWeb `0xb6d800[14]=0x624bb0` → builder `0x16f670` (`w2=0x80`, `w3=0xa`, type `0x16`, header `0x00010006`/`8`); openWeb `0xb677f8` resolves to a CmifProxy typeinfo and `[14]=0x624c30`, `[4]=0x16f570`; `set:sys` `0xb6d970[14]=0x625650` → builder `0x99cc` (cmd `0xc`, type `6`); CSRNG joins `0xb4c448[4]=0x1fac10` → `0xdf3f0`, `0xb46440[4]=0x1fab80` → `0xdf360`, type `6`, cmd `0`; SPL `[0x21090]=0x206b0`, `[0x206b0]=0x1ef0`, cmd-0 gate at `0x1f2c`/`0x1f38`, helper `+0x10`/`+0x20` at `0x2070`/`0x2090`. It also found no statement that assumes declared size = real allocation or assumes kernel guarantees (both are labelled UNKNOWN), and agreed the authorization wording is correctly qualified.
- **Corrections raised and applied:**
  1. `set:sys` table `0xb6d970` is not "230 real commands with gaps at 5 and 6". Corrected to: 235 positions, 6 `None`, 229 non-`None` labels, 228 unique IDs (duplicate 72), IDs 0–336 with 109 absent in that range (§4.1, §4.1.6 row, §4.5.2).
  2. Unnamed table count was wrong ("six per image"). Corrected to 10 unnamed total (8 systemWeb: `0xb3c000, 0xb3c388, 0xb6ac68, 0xb6aee0, 0xb6b378, 0xb6c680, 0xb947f0, 0xb966b0`; 2 openWeb: `0xb36000, 0xb36380`), so 71 of 81 resolve to CmifProxy names (§1, §4.5.1, §5, §6, §10.1).
  3. "frees member objects"/"frees/uses objects" in `0x44fe0` was an inference; reworded as calls to `[obj]+8` and `0x6b0d0` with teardown/cleanup semantics explicitly marked inferred, not proven (§1, §4.1.3).
  4. §4.3.2 conflated the helper's status check (`0x2098–0x20b4`) with the error-path buffer-length check; split and corrected with the verified ranges (`0x20e8–0x20fc` error length, `0x2130–0x2138` success reply length, `0x2154–0x215c` send). §4.4.5 was expanded with the verified error/success path addresses (`0x20c0–0x2164`).
  5. CSRNG builder SFCO-mismatch constant: only `mov w22,#0xa80a` at `0xdf53c` is verified; the earlier "extended to `0x001a80a`" claim was removed for the csrng builder and marked not re-dumped (§4.4.2).
- **Remaining gaps the reviewer required to stay UNKNOWN/MISSING:** kernel descriptor parsing/validation/mapping and load base; context `+0x10` implementation; `set` cmd 10 caller allocation; `set:sys` cmd 10 server chain `0x2fb00` (prior-only); csrng `[svc]+0x20` writer and method callers; caller-identity source and all cross-service per-command authorization; helper type `0x1a`/bit0=1/bit4/word1 semantics; openWeb tables beyond the 30-table scan; the six named missing reports and Discord `#switch_zip`; 23.5.0 comparison. These are all recorded in §9/§10.2.
- **Reviewer scores at review time (before the patches above):** SPEC 7/10, DESIGN 7/10, CORRECTNESS 6/10, QUALITY 5/10. The reviewer's single highest-value next step (apply the five corrections, fill §8.2, rerun verification with the corrected counts) was performed; the verification script now includes the two added count checks and passes 52/52.

---

## 9. UNRESOLVED CONTRACTS

1. **Kernel HIPC/CMIF buffer-descriptor interpretation** — type bits (`word2` layout), size and pointer validation, 16-byte alignment handling, overflow checks, mapping to server address space, behaviour when declared size exceeds the client allocation: **UNKNOWN**.
2. **Server framework context vtable `+0x10` implementation** — how it parses the descriptor words and obtains/translates `{ptr,len}`, and whether it uses kernel services or user-space logic: **UNKNOWN**. The `+0x00` precheck payload (`[0xac190]` in settings, `[0x210f8]` in SPL) was not resolved.
3. **`set` cmd 10 caller above the CmifProxy wrapper** — which applet code allocates the buffer passed as `x1`, its physical size and lifetime: **UNKNOWN**.
4. **`set` cmd 10 descriptor consumer** — verified absent in handler `0x29bd0` and impl `0x44fe0`; no other consumer in the audited client/server paths. Any consumer in code not reached from this path: **UNKNOWN**.
5. **`set:sys` cmd 10 server chain** (`0x2fb00` and downstream) — prior report only, not re-verified in this pass: **PRIOR-ONLY**.
6. **CSRNG `IRandomInterface` method `[4]` callers** — allocation site and size argument(s): **UNKNOWN**.
7. **CSRNG service-object vtable `+0x20` writer** — implementation, per-call/chunk write size, bound checks, and whether it writes exactly `len` bytes or a different amount: **UNKNOWN**. The registration object lies in BSS/out-of-flat state (`0x33e70`, `0x23000`).
8. **Caller identity and authorization** — source of caller PID/identity (kernel/context), any framework-level policy checks, per-command authorization for all services other than the audited paths, and ACL-to-command mapping: **UNKNOWN** (prior reports found none in their six-service scope).
9. **Other argument types in helper `0x6b20`** — full semantics of type `0x1a` (`0x6c94` branch), bit0=1 types (`0x6d14`), bit6/bit7 base-type encodings, word1 of the HIPC header, and the meaning of type-word bit4 (`0x10`): **UNKNOWN**.
10. **OpenWeb interface table scan** — scan output covers 30 tables (stops at `0xb64898`); openWeb settings/ssl/socket/nsd tables beyond that were not enumerated in the same pass. openWeb `ISettingsServer` was verified separately; others: **UNKNOWN**.
11. **Kernel runtime base and symbols** — `kernel.23.6.0.bin` is headerless; no symbol table or load base was established: **UNKNOWN**.
12. **Missing inputs** — `PHASE9_01.md`, `PHASE8_05_SETTINGS_CMD10_DOWNSTREAM_READER_AUDIT.md`, `IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md`, `CSRNG_HANDLER_OUTPUT_AUDIT.md`, `IPC_CSRNG_DISPATCH.md`, `IPC_COMMAND_AUTH_MAPPING.md`, and Discord `#switch_zip`: **MISSING**; 23.5.0 comparison not performed.
13. **Runtime reachability** — no command was sent to a console or emulator; dispatch-table/proxy presence is not runtime reachability. Attacker-controlled reachability of any path: **NOT TESTED**.

---

## 10. GLOBAL SELF-REVIEW

### 10.1 Per-area status

| Area | Status | Reason |
|---|---|---|
| 1 — Settings command 10 (`set`) | **PARTIAL** | Client invocation, request construction, wire words, handler, implementation, reply path and absence of descriptor consumer verified. Caller allocation size, kernel contract and `set:sys` server chain unverified. |
| 2 — CMIF descriptor wire layout/type/size/kernel interpretation | **UNKNOWN** (client layout PARTIAL) | Client wire layout for types `6`/`0x16` decoded; type word1/bit4/other branches and **kernel interpretation** unverified. |
| 3 — Cross-service caller identity and command-level authorization | **UNKNOWN** (audited paths PARTIAL) | Framing checks verified; no identity check in audited paths; identity source, kernel guarantees and per-command authorization across services unverified. |
| 4 — CSRNG/SPL output descriptor and client-allocation contract | **PARTIAL** | Client builder, SPL registration/table/dispatcher/gate/helper/vtable-slot verified; writer implementation, write bounds, method callers and allocation contract unverified. |
| 5 — IPC client callsite inventory joined to command IDs and handlers | **PARTIAL** | 81 interface tables enumerated (71 CmifProxy-named, 10 unnamed) with commands/wrappers; full server joins only for `set` cmd 10 and `csrng` cmd 0; openWeb scan incomplete; other joins UNKNOWN/PRIOR-ONLY. |

### 10.2 Unverified items (explicit list)

- **Unverified clients:** callers above the `set` cmd 10 CmifProxy wrapper; callers of `IRandomInterface` method `[4]` in both applets; all interface tables in §4.5.2 other than the `ISettingsServer` cmd 10 entry and the csrng custom vtable; openWeb tables not covered by the scan; six unnamed systemWeb tables and their openWeb counterparts; any client code outside systemWeb/openWeb flat images.
- **Unverified descriptors:** real descriptor contents for every command not traced (all other interface commands); type word `0x1a`, bit0=1 types, word1, type-word bit4; csrng descriptor values at runtime (caller-dependent); `set` cmd 10 actual pointer/length after translation; `set:sys` cmd 10 descriptor in the server.
- **Unverified allocations:** physical size of the buffer passed to `set` cmd 10 by its caller; physical size/number of buffers passed to csrng method `[4]`; all other caller allocations; relation between declared size and mapped client memory for any command.
- **Unverified authorization checks:** caller PID/identity source and retrieval; any framework/loader check between IPC receipt and handler; per-command authorization checks in all services other than the framing checks audited here; ACL-to-command semantics; runtime SMO handling.
- **Unverified downstream consumers:** CSRNG writer `[svc]+0x20`; all commands other than `set` cmd 10; `set:sys` cmd 10 downstream per prior chain; kernel-side consumption of descriptors; any consumer of the client buffers outside audited paths.

### 10.3 Confirmations

- **Hashes/offsets/IDs:** all artifact hashes and sizes listed as re-hashed in §2.3, all command IDs, offsets, descriptor calculations, handler pointers and matrix joins in §4/§5 were recomputed from bytes by the separate verification script `tools/phase10_05_verify.py` (`52/52` checks pass; log `.pz_tmp/p10_05_verify.log`). Raw NSO hashes and prior-report-only joins are explicitly marked prior/not re-hashed. The second-reviewer challenge is recorded in §8.2.
- **No execution of binaries or report scripts:** only analysis scripts written in this task (`tools/phase10_05_*.py`, pure Python reading bytes and decoding with Capstone/lz4) were run. No Nintendo binary (NSO/NCA/KIP1/package2) was executed; no script from a report was executed; no IPC was sent to a live console; no firmware update or exploitation was attempted.
- **No secret exposure:** no `prod.keys`, credentials, tokens or secrets were read, printed or included. Package2 plain/SPL KIP1 used here were pre-existing derived artifacts in `.pz_tmp/p9/pkg2/`; this pass used no key material. The firmware tree's key file is not referenced in this report.
- **Facts vs inferences vs speculation:** §4/§5/§6/§7 statements tied to addresses and scripts are confirmed facts from local bytes; statements about runtime reachability, kernel/loader policy, identity source, and implementation of unresolved functions are explicitly labelled UNKNOWN/INFERRED; no speculative exploit or vulnerability claim is made.
- **Complete attack chain:** **NONE PROVEN.** No attacker-controlled input was shown to reach an unsafe operation with a security consequence. The verified negative (the `set` cmd 10 0x80 descriptor is ignored by `0x44fe0` and not read by the client tail) is a finding about absence of a consumer in the audited path, not a vulnerability, and does not rule out consumers or behaviour outside the audited path/kernel.

*End of report — PHASE 10 Task 10.5.*
