# PHASE 9 · TASK 1 — PRIVILEGED ENTRY / GPU / FS BOUNDARY AUDIT

**Platform:** Nintendo Switch (Tegra X1+), HOS **23.6.0** (audit target) · **23.5.0** (comparison only) · **23.0.1** (baseline references)
**Report version:** v1.0.0 · **Date:** 2026-12-30 · **Method:** static analysis only, local firmware dumps, no Nintendo binaries executed
**Deliverable:** this file (`PHASE9_01_PRIVILEGED_ENTRY_GPU_FS_BOUNDARY_AUDIT.md`) + upload-safe zip of the same name
**Evidence root:** `<ROOT>\phase9_01\switch\` (working dir), `<ROOT>\agent-pz\fsdiff\` (KIP sets / package copies)

---

## 0. EXECUTIVE VERDICT

| # | Area | Subject | Verdict | Complete attacker chain? |
|---|------|---------|---------|--------------------------|
| 1 | Entry surfaces & process/service trust | boot chain → kernel KIPs → system services → applets | **PARTIAL** | **none** |
| 2 | FS / fsp-srv privileged FS authority | 136-command dispatch boundary inside FS KIP1 | **DONE** (dispatch boundary); per-command authz semantics PARTIAL | **none** |
| 3 | GMMU memory-mapping boundary | kernel map calls, size classifier, SMC sites | **PARTIAL** (container/mapping solid; register semantics UNKNOWN) | **none** |
| 4 | nvservices / GPU service & ioctl boundary | GPU service dispatch, device paths, NPDM ownership | **PARTIAL** (architecture + inventory solid; per-ioctl mapping open) | **none** |

**Headline result: no vulnerability claim is made anywhere in this audit.** Across all four areas, zero complete attacker chains (attacker input → reachable path → unsafe op → security consequence) were established. The strongest results are structural and fully byte-verified:

- **Area 2 (strongest):** the entire fsp-srv command surface — 136 handler-reachable commands, 1,165 rejected commands, the dispatcher, the index table, the trampoline and the reject stub — was re-derived independently from the 23.6.0 FS image bytes and cross-checked against the Phase 7 command table with **0 mismatches** (three independent passes; §8).
- **Area 3:** the kernel early-map function was fully resolved from bytes: **12 map calls** with every physical address, size and attribute value known (§5.3), plus a fully characterized 4-ladder size classifier and two `smc #1` sites in the exception/context-restore path (§5.4–5.5).
- **Area 4:** nvservices was proven to be a hipc session-manager server (RTTI hierarchy on disk), with 9 service-name strings, 21 `/dev/*` device paths and 6 GPU firmware files inventoried, and 190,299 instructions / 321 dispatch guards censused (§6).
- **Area 1:** the full boot chain (package1 → package2 → INI1 → 7 KIPs) is hash-pinned, and the applet→service→device trust chains (nvdrv:a → nvservices; am/vi/grc/nvnflinger ownership) are mapped from NPDMs (§3).

**Version note:** 23.5.0 was used for comparison only. Every 23.5.0 statement in §10 is backed by a locally hashed artifact; 23.5.0 applet mains were **not** local and are cited from the prior report with that fact flagged (§3.6, §10.5).

---

## 1. SCOPE, METHOD AND TOOLING

### 1.1 Scope

Four boundary areas, in task order:

1. **Entry surfaces & process/service trust** — how code reaches privileged services: boot containers, kernel KIPs, system-service ownership (NPDMs), and the two web applets (systemWeb / openWeb) as the lowest-privilege reachable entry points.
2. **FS / fsp-srv privileged FS authority** — the command dispatch boundary inside `FS.kip1` (which hosts fsp-srv; there is no userland fsp-srv binary — §4.1), its command table, per-handler argument guards, and what changed 23.5.0 → 23.6.0.
3. **GMMU memory-mapping boundary** — the kernel's early device-map sequence, the buffer-size classifier, SMC (EL3 call) sites, and the 23.5.0 ↔ 23.6.0 kernel-region comparison.
4. **nvservices / GPU service & ioctl boundary** — the GPU/display service process (title `0100000000000019`): its dispatch architecture, service names, device paths, firmware references, and NPDM ownership graph.

Out of scope: runtime/dynamic behavior, exploitability beyond structural analysis, kernel IPC (IpcServer) internals of non-GPU services except where they anchor the trust graph, and any area not listed above.

### 1.2 Firmware sources

| Source | Role | Local location |
|--------|------|----------------|
| `Firmware.23.6.0.zip` | audit target; 238 NCAs extracted to `phase9_01\switch\fws_2360\` + `title_inventory.json` | workspace root |
| `Firmware.23.5.0.zip` | comparison only | workspace root |
| `Firmware.23.0.1.zip` | baseline references (KIP set) | workspace root |
| `agent-pz\fsdiff\rom6\{nx,a}\package1,package2`, `rom5\...` | boot containers (byte-identical rom5↔rom6 package1s — §5.2) | `agent-pz\fsdiff\` |
| `agent-pz\fsdiff\kip6\`, `kip5\`, `kip2301\` | KIP sets for 23.6.0 / 23.5.0 / 23.0.1 | `agent-pz\fsdiff\` |

All artifacts used in conclusions are hash-listed in §2. Secrets policy: `prod.keys` was passed to hactool via `-k` only; its contents were never read, printed, copied into this report, or committed. No tokens, passwords or personal data appear in this document.

### 1.3 Tooling

- **Python 3.14.11** with **capstone 5.0.7** (ARM64 disassembly), `lz4`, `pycryptodome`. No `cryptography` module available; no radare2/rizin.
- **hactool 1.4.0** (`<ROOT>\hactool-1.4.0-win\hactool.exe`) for NCA extraction (`-k prod.keys -x --exefsdir <dir> <nca>`; exit code 1 observed benign).
- All analysis scripts are self-written, live under `phase9_01\switch\` (e.g. `phase9_fs_scan2.py`, `phase9_table_verify.py`, `phase9_verify.py`, `phase9_verify2.py`, `phase9_density.py`, `phase9_inventory.py`), and were reviewed before use. **No Nintendo binary was ever executed** — static analysis only.

### 1.4 Address conventions (verified per binary family)

- **KIP1** (FS.kip1 and friends): virtual address = file offset (no −0x80 bias). Established in the prior three-path audit and re-confirmed here by anchor cross-checks (dispatcher @0x5580, index table @0x1E2551, reject stub @0x55B4 all decode consistently at offset = VA).
- **NRO**: VA = ELF VA + 0x80.
- **NSO** (nvservices main): segment layout taken from hactool `inspect` meta (`segments[]`); text segment starts with `b #0xc` at offset 0 with invalid words at 0x4/0x8 — real code begins at 0x10. Flat-image offsets in §6 are image-relative.
- **Kernel region** (Area 3): the extracted PK21 kernel image, 585,728 bytes, VA = offset within the region.

### 1.5 Method: bulk scan → deep read → independent second pass

1. **Bulk scan** every candidate surface with purpose-built scanners (instruction sweeps, string censuses, guard censuses, constant-build censuses). Outputs are JSON/txt on disk.
2. **Deep read** only flagged/interesting handlers (Area 2: 10 of 136 commands; Area 3: classifier/SMC/map windows) at instruction level.
3. **Second independent pass** (`phase9_verify.py`, then the corrected `phase9_verify2.py`) re-derives **every** cited hash, address and instruction from bytes, including movz/movk constant reconstruction in both w and x registers and shifted-immediate `cmp` forms. A **third** pass for Area 2 (`phase9_table_verify.py`) re-derives the whole 1,300-entry index table from scratch. Results: §8.
4. **Claim rule:** a vulnerability claim requires the full chain (attacker input → reachable path → unsafe op → security consequence). Anything short of that is reported as a structural finding with an explicit verdict (DONE / PARTIAL / UNKNOWN / MISSING / NOT TESTED).

### 1.6 Documented tool quirks (affect reproducibility)

- capstone `md.disasm` stops at the first invalid instruction — linear sweeps must skip 4-byte words individually (the nvservices sweep skipped exactly 2 undecodable data words out of 190,301).
- capstone prints branch operands as `#0x55a4`; strip `#` before `int()`.
- constant reconstruction must handle movz/movk chains in **both** w and x registers, and shifted immediates (`cmp x8, #0x10, lsl #12` = 0x10000). The first verifier missed these and produced 16 false FAILs — all traced and corrected (§8.2).
- ARM64 `B.cond` target = PC + sign_extend(imm19)·4 **from the branch instruction's own address**; an early scanner variant used the preceding `subs` address and produced wrong guard targets (e.g. cmd 1 reported 0x70c8 instead of the correct 0x5900). Corrected values are the ones cited everywhere in this report; the scanner's *guard-presence* classification (the census counts) is unaffected because it only needed the (subs addr, imm) pair.
- PowerShell `>` redirection writes UTF-16; probe outputs were decoded and converted to `*_u8.txt` copies (cited as such).
- NSO segment parsing must use inspect meta `segments[]`, not fixed assumptions.

## 2. ARTIFACT INVENTORY (76 entries)

Every artifact below was hashed (full SHA-256) at analysis time by `phase9_inventory.py` → `inventory_out.json` (itself re-verified in the second pass, §8). Paths are absolute under `<ROOT>`; `<ROOT>` denotes the evidence-root folder on the analysis machine — the folder that contains the `reports` directory holding this document, so every `<ROOT>\...` path resolves 1:1 on that machine. Firmware-sourced artifacts come from the version zips named in §1.2; the package1 stamp `20260930202100` (2026-09-30 20:21:00) pins the 23.6.0 build date. No artifact contains secrets or personal data; `prod.keys` is referenced only as a tool input and is not itself inventoried here.


### 2.1 Boot containers (package1 / package2)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 1 | `<ROOT>\agent-pz\fsdiff\rom6\nx\package1` | 193,600 | `995bfaf1c9acd14f79f0ef048f943331dbe5534e3feaed3bbf0043a4030b8f2e` | package1 rom6\nx (23.6.0) — stamp 20260930202100; == rom5\nx byte-identical |
| 2 | `<ROOT>\agent-pz\fsdiff\rom6\a\package1` | 192,416 | `5cb2e327227378fd534ade07982a6be98cccd9e6c8077e7d0f6e40ff52e0d4b6` | package1 rom6\a (23.6.0) — 16 zero bytes then signature-like data; == rom5\a byte-identical |
| 3 | `<ROOT>\agent-pz\fsdiff\rom6\nx\package2` | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` | package2 rom6\nx (23.6.0) — INI1 @0x8f000 → 7 KIPs; key rev 0x16 |
| 4 | `<ROOT>\agent-pz\fsdiff\rom5\nx\package1` | 193,600 | `995bfaf1c9acd14f79f0ef048f943331dbe5534e3feaed3bbf0043a4030b8f2e` | package1 rom5\nx (23.5.0) — byte-identical to rom6\nx (verified by hash) |
| 5 | `<ROOT>\agent-pz\fsdiff\rom5\a\package1` | 192,416 | `5cb2e327227378fd534ade07982a6be98cccd9e6c8077e7d0f6e40ff52e0d4b6` | package1 rom5\a (23.5.0) — byte-identical to rom6\a (verified by hash) |
| 6 | `<ROOT>\agent-pz\fsdiff\rom5\nx\package2` | 2,884,096 | `8a281564bc9d71d7fab97f3c1f910b75d8ca34430044d1665248c2a8c1ce07e4` | package2 rom5\nx (23.5.0, comparison) |

### 2.2 Kernel KIP sets (23.6.0 target / 23.5.0 comparison / 23.0.1 baseline)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 7 | `<ROOT>\agent-pz\fsdiff\kip6\FS.kip1` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` | FS KIP1 23.6.0 — hosts fsp-srv; Area 2 base (FS_image.bin re-derived from it) |
| 8 | `<ROOT>\agent-pz\fsdiff\kip6\Loader.kip1` | 161,648 | `8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570` | Loader KIP1 23.6.0 |
| 9 | `<ROOT>\agent-pz\fsdiff\kip6\NCM.kip1` | 248,452 | `d324a29d982e0415b222f5ead7efa85746e602ea6eb5ff09b546f8a307a69768` | NCM KIP1 23.6.0 |
| 10 | `<ROOT>\agent-pz\fsdiff\kip6\ProcessMana.kip1` | 93,036 | `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e` | ProcessMana KIP1 23.6.0 |
| 11 | `<ROOT>\agent-pz\fsdiff\kip6\boot.kip1` | 282,636 | `436e3015a13f21dc12b7b5047448d735508b03862e30f9d667579bca73431853` | boot KIP1 23.6.0 |
| 12 | `<ROOT>\agent-pz\fsdiff\kip6\sm.kip1` | 38,648 | `04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369` | sm KIP1 23.6.0 |
| 13 | `<ROOT>\agent-pz\fsdiff\kip6\spl.kip1` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` | spl KIP1 23.6.0 — byte-identical to 23.5.0 (§10.1) |
| 14 | `<ROOT>\agent-pz\fsdiff\kip5\FS.kip1` | 1,375,168 | `01ed6b874c1fef414b23e2b52fd775e560721bb93fd716d4ea66479cc23a4831` | FS KIP1 23.5.0 (comparison) |
| 15 | `<ROOT>\agent-pz\fsdiff\kip5\Loader.kip1` | 161,596 | `cc2a9a2fd7c736f16b42abda845698e2fdcc4ca4d415e3076c4e70a0b3b5af5b` | Loader KIP1 23.5.0 (comparison) |
| 16 | `<ROOT>\agent-pz\fsdiff\kip5\NCM.kip1` | 248,452 | `3a156b919178aca2d2b0327ea790306d35f9338d1b8521ec173cb4ad40327a3a` | NCM KIP1 23.5.0 (comparison) |
| 17 | `<ROOT>\agent-pz\fsdiff\kip5\ProcessMana.kip1` | 93,096 | `b1d504ed60ab2db4a16053c262f2741c176cd3890aa95e2d4440b3b0b3ed308e` | ProcessMana KIP1 23.5.0 (comparison) |
| 18 | `<ROOT>\agent-pz\fsdiff\kip5\boot.kip1` | 282,636 | `864ce94e83bbea6fc3ced89e19b5549147e9dd8024809180196ab3b1a11d9b5f` | boot KIP1 23.5.0 (comparison) |
| 19 | `<ROOT>\agent-pz\fsdiff\kip5\sm.kip1` | 38,648 | `a3feef9fe1030f7eb3d5b0bdb0515b98d2ef7641882174290dc1d9734272076b` | sm KIP1 23.5.0 (comparison) |
| 20 | `<ROOT>\agent-pz\fsdiff\kip5\spl.kip1` | 69,908 | `1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5` | spl KIP1 23.5.0 (comparison) |
| 21 | `<ROOT>\agent-pz\fsdiff\kip2301\FS.kip1` | 1,374,960 | `34383ee7999263403ba7577817404e72a2bde0b14a7b309dd26e685a94d6e145` | FS KIP1 23.0.1 (baseline) |
| 22 | `<ROOT>\agent-pz\fsdiff\kip2301\Loader.kip1` | 161,588 | `945d564072723fe9e5dc6a23e80ca0f23809cc589d90f1011e3bc7aeee67e1f7` | Loader KIP1 23.0.1 (baseline) |
| 23 | `<ROOT>\agent-pz\fsdiff\kip2301\NCM.kip1` | 248,452 | `f7da17f5cd2a8a1e5e3b972cbc94540e422b3ff1950684c4d7b0c32c8a7197bf` | NCM KIP1 23.0.1 (baseline) |
| 24 | `<ROOT>\agent-pz\fsdiff\kip2301\ProcessMana.kip1` | 93,096 | `c9416048d07befc4b388f2a5d8caabddbe6b1e4be19090120d1108df7afef3a6` | ProcessMana KIP1 23.0.1 (baseline) |
| 25 | `<ROOT>\agent-pz\fsdiff\kip2301\boot.kip1` | 282,608 | `a06aa3d194a8471579bff4b2e822e8b9c579ce350767b291d11e6a34f526fa29` | boot KIP1 23.0.1 (baseline) |
| 26 | `<ROOT>\agent-pz\fsdiff\kip2301\sm.kip1` | 38,648 | `a3feef9fe1030f7eb3d5b0bdb0515b98d2ef7641882174290dc1d9734272076b` | sm KIP1 23.0.1 (baseline; == 23.5.0 sm) |
| 27 | `<ROOT>\agent-pz\fsdiff\kip2301\spl.kip1` | 69,908 | `75c286272db790d2083a08eaae3343ff56c649a7889ca06c87d1f5778be04706` | spl KIP1 23.0.1 (baseline) |

### 2.3 FS load image (Area 2 base)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 28 | `<ROOT>\phase9_01\switch\fs2360\FS_image.bin` | 2,528,600 | `548736eaa6ccb2a02f2e03dc2acb986f531376f139bc2c8d9cc780305585187b` | FS KIP1 23.6.0 load image (re-derived, phase9_fs.py); VA=offset, load base 0; Area 2 base |

### 2.4 Web applets (Area 1 entry surfaces)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 29 | `<ROOT>\phase9_01\switch\applets\systemWeb_exefs\main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | systemWeb applet main NSO (title 0100000000001042), stripped |
| 30 | `<ROOT>\phase9_01\switch\applets\systemWeb_exefs\main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | systemWeb NPDM (service ACL source, §3.5) |
| 31 | `<ROOT>\phase9_01\switch\applets\openWeb_exefs\main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | openWeb applet main NSO (title 0100000000001043), stripped |
| 32 | `<ROOT>\phase9_01\switch\applets\openWeb_exefs\main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | openWeb NPDM (service ACL source, §3.5) |
| 33 | `<ROOT>\phase9_01\switch\applets\sysweb_sec1.bin` | 87,040 | `684021863f8e06b75dca604eea67b0c1c2f1acd9045a5cedf125f3df8e7bd281` | auxiliary blob captured with applets (not analyzed in this task) |

### 2.5 nvservices (Area 4)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 34 | `<ROOT>\phase9_01\switch\fws_2360\64d321af6c61633963053fc08121e6f3.nca` | 1,010,688 | `64d321af6c61633963053fc08121e6f3496142c4503def88b01647d9bd2ed057` | nvservices Program NCA (title 0019), 23.6.0 |
| 35 | `<ROOT>\phase9_01\switch\npdm_sweep\0100000000000019\main` | 1,001,930 | `5e24caa19c43bfa1c2c9862cf9edb391a0dfa64bf50c653adc34ed3f6602b483` | nvservices main NSO (ExFS, compressed NSO0 flags 0x3f; segment hashes match stored values) |
| 36 | `<ROOT>\phase9_01\switch\nv0019_out\nv0019_image.bin` | 1,676,336 | `c35353b89ed4fc18653c26a5a661c109beda0a8597fcf979c449c2692491a000` | nvservices flat program image (title 0019) |
| 37 | `<ROOT>\phase9_01\switch\nv0019_out\seg_text.bin` | 761,204 | `e99423cd5a1da380df0586da5d8274c126bc9b4775d7b5b124041c850782998a` | nvservices text segment (hash matches inspect meta) |
| 38 | `<ROOT>\phase9_01\switch\nv0019_out\seg_rodata.bin` | 175,348 | `eb2b9c965c43a5e715c97968545a8aefeced6d06f7dae7db732311580cf45b30` | nvservices rodata segment (hash matches inspect meta) |
| 39 | `<ROOT>\phase9_01\switch\nv0019_out\seg_data.bin` | 738,352 | `0d2a2694ee3eb84b641f9b85d61d0e7c0e6a07c70585cdf756f2795535067348` | nvservices data segment (hash matches inspect meta) |
| 40 | `<ROOT>\phase9_01\switch\nv_0019_npdm.json` | 31,506 | `88b4bb43bdd3575260c9d8f53cbe021c021b170e070a799287aa916a44cf804a` | parsed NPDM, title 0019 nvservices (ownership graph, §6.5) |
| 41 | `<ROOT>\phase9_01\switch\nv_0019_main_inspect.json` | 2,451 | `43a760b35f43e82296de83a9af85ad47fa2657f500285ffc24370eaf226a3420` | hactool inspect meta, 0019 main (segment layout source) |

### 2.6 Kernel image + PK21 headers (Area 3)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 42 | `<ROOT>\phase9_01\switch\pkg2_out\kernel_region_2360.bin` | 585,728 | `c8441eff8a132fa7178d14b1ae28dc07031b87679c9f1e4b0a945dcb2b98e313` | PK21 kernel image 23.6.0 (from package2 INI1 @0x8f000), 585,728 B, VA=offset |
| 43 | `<ROOT>\phase9_01\switch\pkg2_out\kernel_region_2350.bin` | 585,728 | `90c5473464aa4908cf4e6a8a43ff8202712b3bba62fb0a9f04335681b688ca88` | PK21 kernel image 23.5.0 (comparison), 585,728 B |
| 44 | `<ROOT>\phase9_01\switch\pkg2_out\pk21_hdr_2360.bin` | 256 | `b3c9fbd7e8a5fd9c4584d35891ea3bd47aecb58852542d39b5987009066ff3c4` | PK21 header 23.6.0 (256 B; entrypoint field @hdr[0x54], sec0 size @hdr[0x60]) |
| 45 | `<ROOT>\phase9_01\switch\pkg2_out\pk21_hdr_2350.bin` | 256 | `4dadc15a2258085c59e85a8ca2abd549ccf57fad73fc0699ab336eb320c1114a` | PK21 header 23.5.0 (256 B) |

### 2.7 System-service NPDMs (Area 1 trust graph)

| # | path | size (B) | SHA-256 | role / version |
|---|------|----------|---------|----------------|
| 46 | `<ROOT>\phase9_01\switch\npdm_sweep\010000000000001c\npdm.json` | 9,713 | `7e6ec8f4cc1b1143f3fbc15d3e76935cce0267065c347929762cb3acf0ca8d38` | parsed NPDM nvnflinger (001c) — display service owner |
| 47 | `<ROOT>\phase9_01\switch\npdm_sweep\0100000000000023\npdm.json` | 19,932 | `25a6aec268784cb7860da1b626af3c2e5775d9a6cfcb63457c51ebfeb5e92c62` | parsed NPDM am (0023) — apm/appletAE/appletOE/caps:su owner |
| 48 | `<ROOT>\phase9_01\switch\npdm_sweep\010000000000002d\npdm.json` | 13,329 | `17d81b4958fc9bb07cb309de5be7e1b4a9daf73e6f1c6add53fa715bfd171f66` | parsed NPDM vi (002d) — vi:*/cec-mgr/lbl/mm:u owner |
| 49 | `<ROOT>\phase9_01\switch\npdm_sweep\0100000000000035\npdm.json` | 11,117 | `b049956ff8f875810dce999a6d2760367c546cc47776b82b54c3cf0fcc868988` | parsed NPDM grc (0035) — grc:c/d owner |
| 50 | `<ROOT>\phase9_01\switch\npdm_sweep_out.json` | 20,924 | `99ae0724a9fbcf9c4788a11eac2625b7bc299e89a0e817f42eac386f1aa7afaf` | NPDM sweep: 76 titles, 32 with nv strings (Area 1/4 support) |
| 51 | `<ROOT>\phase9_01\switch\fws_2360\6fbeea3424c73f1d8d0415601b148157.nca` | 3,380,736 | `6fbeea3424c73f1d8d0415601b1481570c43b49302f3a3b6e41549cd1ed6d889` | BootImagePackage Data NCA (title 0819), 23.6.0 |

*Inventory completeness: 51 of 51 entries placed; missing: none*

### 2.8 Verification- and probe-round artifacts (added after the main inventory froze; cited inline by sections 4.5, 7.4 and 8)

These artifacts were produced by the second-pass verification scripts and the final-round probes listed in section 8.1. They are hashed here once; sections 4–8 cite them by number.

| # | Path | Size (B) | SHA-256 | Role / produced by |
|---|------|----------|---------|--------------------|
| 52 | `<ROOT>\phase9_01\switch\verify_out.json` | 6,328 | `12976e747f1626ea439db495ba248d349b6e6fd81819676c0cc573d7107b3248` | v1 independent verification output — **truncated on disk** (290 lines, ends mid-record); 58 records recoverable (section 8.2); produced by `phase9_verify.py` |
| 53 | `<ROOT>\phase9_01\switch\verify2_out.txt` | 2,531 | `5e0a3e30ead9057753f423f19b527d746f2eb96395def5523ef4667d991253fe` | v2 verification output — complete, 55 lines (section 8.3); produced by `phase9_verify2.py` |
| 54 | `<ROOT>\phase9_01\switch\fs2360\table_verify_out.json` | 1,880 | `e9ebfe4c345b0592a13fc63606ee5520f90ea44f4027197d20626ad09f21bfea` | dispatch-table geometry verification — 0 mismatches (section 8.4); produced by `phase9_table_verify.py` |
| 55 | `<ROOT>\phase9_01\switch\fs2360\phase9_deepread2.txt` | 76,051 | `635c9deac8d76f5325cd0ac942817de008a91afb7f19a43ccb9e47a7a3aa1977` | authoritative deep-read disassembly — 10 commands, 2,200 insns (section 4.5) |
| 56 | `<ROOT>\phase9_01\switch\fs2360\guard_targets_verified.txt` | 3,210 | `9b541ec602c1e309b008225b84c788e7b0e63ae86a72fb708100020f6673aabd` | every recorded guard tuple of the 10 deep-read commands re-verified from bytes, capstone-true branch targets (section 8.5); produced by `probe_guard_targets.py` |
| 57 | `<ROOT>\phase9_01\switch\fs2360\probe_cmd2_dup_out.txt` | 2,184 | `efeafe93abcbaf082dd54b595174745e75d2e7949fcd9f0054c9af467e48bcd3` | duplicate-guard-tuple census — 22 of 136 commands record the same tuple x3 (section 8.4e); produced by `probe_cmd2_dup.py` |
| 58 | `<ROOT>\phase9_01\switch\nv0019_out\nso2_out.txt` | 52,018 | `0fc635669d1ab3d2349397e8b1ad2adefbb6487e82e5c66bc3ca11da17ac6239` | nvservices keyword/string census (sections 6.1, 8.6) |
| 59 | `<ROOT>\phase9_01\switch\nv0019_out\nso4_out.txt` | 738 | `a347b53750980d0c44f94110aabc5755bcb17ce4f21fee595325f7a06220fc1e` | Area 4 dispatch-idiom re-grounding — 20/57 ldr-to-br census (sections 6.1, 8.6); produced by `phase9_nso4.py` |
| 60 | `<ROOT>\phase9_01\switch\nv0019_out\nso5_out.txt` | 2,641 | `5420de8c6e529603c63ec5fd9b02daff784403a89ffc43c083411ea3e4b7d36e` | Area 4 exact-string + RTTI census (sections 6.1, 8.6); produced by `phase9_nso5.py` |
| 61 | `<ROOT>\phase9_01\switch\pkg2_out\pre_map_window.txt` | 922 | `b23ae44610d31b044b9e7596f877f7b1a969096a4bab4e20f05ceebb1643bfad` | early-map helper window — 33 insns (section 5.3); manual capstone read |
| 62 | `<ROOT>\phase9_01\switch\pkg2_out\classifier_window.txt` | 3,648 | `d3c0831d348ae9998fd28e08c096cdb182dea2376e36ac9bf288960e1996aa23` | size-classifier window — 142 insns (sections 5.4, 8.2); manual capstone read |
| 63 | `<ROOT>\phase9_01\switch\pkg2_out\smc_window.txt` | 2,585 | `fd055a5002e22f8e121fb66e44c62e7edfa4adc8dd7a74adcf190cf54e55d9c1` | SMC-sites window — 88 insns (sections 5.5, 8.2); manual capstone read |
| 64 | `<ROOT>\phase9_01\switch\probe_guard_targets.py` | 2,747 | `0aba867dbfca9a5edbd38b05cdc1a88d31daa0a284e80899624abc8f8f0d211b` | probe script producing #56 (rerunnable) |
| 65 | `<ROOT>\phase9_01\switch\probe_cmd2_dup.py` | 3,397 | `ed7daf3e127fa3b79a82df1cd1e98bbdd4d0340282ac13b673e434ccfdf83cdc` | probe script producing #57 (rerunnable) |
| 66 | `<ROOT>\phase9_01\switch\probe_cmd51.py` | 684 | `8c909b07985f216d4301d955631e6efaaed0898fdeeec98fe9b79724d10cd6c1` | cmd 51/52 ownership probe (section 8.4b) |
| 67 | `<ROOT>\phase9_01\switch\probe_cmd51b.py` | 1,552 | `8e8af708401c13b45e5421f0bfff9328e0773dcc794fd2bc44b2281b6ddcdfda` | cmd 51/52 boundary probe — `ret`/prologue/reject-block bytes (section 8.4b) |
| 68 | `<ROOT>\phase9_01\switch\probe_verify1_tail.py` | 874 | `f60266066aa6528e95109bbfc759e0f3fac77d5eb4f5205b7a87571d43d9a6d7` | recovers the surviving records of truncated #52 (section 8.2) |
| 69 | `<ROOT>\phase9_01\switch\probe_verify1_tail_out.txt` | 526 | `552f7057ab08dc54cbc4aeafa38971531bf5848fd742230a69dfaa3934140962` | output of #68 — 58 records recoverable: 52 PASS / 6 FAIL + list (section 8.2) |
| 70 | `<ROOT>\phase9_01\switch\phase9_nso4.py` | 2,644 | `1135ec5681dae9bcfeea177e6f34886e9aad12671400f9cdaa22c5ff76108768` | script producing #59 (rerunnable) |
| 71 | `<ROOT>\phase9_01\switch\phase9_nso5.py` | 1,764 | `05dfeee454101c1367927aa8ec172365ed88037be24438feb61e6340c0c72d3b` | script producing #60 (rerunnable) |
| 72 | `<ROOT>\phase9_01\switch\phase9_final_check.py` | 16,667 | `82f75a5f5db3aaf4fc9e4cfa1c7c8679214e16c58ec83ae1e1f988e549a0d1a3` | final independent verification script — 101 checks across 6 sections (§8.5); rerunnable |
| 73 | `<ROOT>\phase9_01\switch\final_check_out.txt` | 9,637 | `5a5ad330ffd608298b964c8259ce4d4eece2668eed604eb192ccee4c29fdd66e` | final-check output — 85 PASS / 16 FAIL; all 16 FAILs triaged to checker bugs (§8.5) |
| 74 | `<ROOT>\phase9_01\switch\phase9_fail_triage.py` | 4,955 | `935486eb60baf050c9993dc3a85b44bc23e6bc40bb5a7b40099747b0de7b254e` | FAIL-triage script producing #75 (T1–T7 byte proofs); rerunnable |
| 75 | `<ROOT>\phase9_01\switch\fail_triage_out.txt` | 5,567 | `081ee439d92e30c93f29c7f83d07e358b62f7d759505c46762b3eb9d84cb834d` | FAIL-triage output — per-FAIL byte evidence that all 16 final-round FAILs are checker-side (§8.5) |
| 76 | `<ROOT>\phase9_01\switch\nv0019_out\region_rtti_u8.txt` | 10,574 | `537184db68f2e440a819d6fa04ae2d7e1e52e5955531e29e77f32ca1b4f46331` | RTTI region dump 0xbc000–0xbe200 of `nv0019_image.bin` — grounds the client-side session-manager/proxy typeinfo names cited in §6.3 |

*Verification-round inventory completeness: 25 of 25 entries placed (52–76); missing: none. Note: `verify_out.json` (#52) is truncated by a disk-write interruption, not by analysis — its recoverable content and the run-record totals are reconciled in section 8.2.*

---

## 3. AREA 1 — ENTRY SURFACES & PROCESS/SERVICE TRUST

### 3.1 Findings sheet

| # | Finding | Verdict | Evidence |
|---|---------|---------|----------|
| 1.1 | Boot chain containers are hash-pinned; package2 → INI1 @0x8f000 → exactly 7 kernel KIPs (spl, sm, boot, ProcessMana, FS, Loader, NCM) | **DONE** | §2.1 hashes; §5.2; §10.1 |
| 1.2 | rom5 and rom6 `package1` files are byte-identical (both `nx` and `a` variants) — hash-verified, not assumed | **DONE** | §2.1; verify2 §4 |
| 1.3 | `rom6\a\package1` structure: 16 zero bytes then signature-like data; **no** PK11/PK21/HOVI magic found; the `PK11` string hit at 0xACC in `rom6\nx\package1` is a false positive (string, not header magic) | **PARTIAL** (structure unparsed — no recognized magic to parse against) | §5.2; verify2 §4 |
| 1.4 | System-service ownership graph built from NPDMs: 76 titles swept, 32 expose nv-related strings; 5 anchor processes fully mapped (§3.4) | **DONE** (for the 5 anchors + applets) | `npdm_sweep_out.json`; `nv_0019_npdm.json`; §3.4 |
| 1.5 | nvservices (title `0100000000000019`) is the **server** of 8 GPU service ports per its own NPDM: `nvdrv` (desc 132), `nvdrv:a`/`nvdrv:s`/`nvdrv:t`/`nvdbg:d`/`nvgem:c` (desc 134), `nvdrvdbg`/`nvgem:cd` (desc 135); client of `lm`, `fsp-srv`, `set:sys`, `i2c`, `gpio`, … | **DONE** | `nv_0019_npdm.json` (§2.5), parsed field-by-field |
| 1.6 | Applet trust chain: systemWeb/openWeb acquire `nvdrv:a` (client) → served by nvservices (0019, server) → GPU ioctls land in the hipc session-manager dispatch (§6.3). Both applets also acquire `fsp-srv` and `vi:s` | **DONE** (static chain); runtime behavior NOT TESTED | §3.5 ACL lists; §6; §8 |
| 1.7 | Applet service acquisition: systemWeb ACL 44 names → 36 acquired; openWeb ACL 37 → 29 acquired; ABSENT set of 8 identical in all four builds examined | **DONE** (classification inherited from Phase 4, re-parsed here — see caveat below) | §3.5; v3 report lines 106/132–133 |
| 1.8 | Per-service **command surfaces** for the 45-name applet-relevant union: UNKNOWN except fsp-srv (Area 2, DONE) and the GPU ports (Area 4, PARTIAL) | **UNKNOWN** (scope-limited) | §9; corpus: `nvdrv:a` "Not identified"/UNKNOWN (`IPC_COMMAND_AND_AUTH_AUDIT.md` line 103) |
| 1.9 | Complete attacker chain from any applet-reachable surface to a security consequence | **none established** | §0; §13 |

**Area 1 verdict: PARTIAL.** The static entry-surface topology (boot containers → kernel KIPs → service owners → applet ACLs → acquired services) is DONE and byte/NPDM-verified. What keeps the area at PARTIAL: (a) per-command surfaces are known only for fsp-srv and partially for GPU; (b) `rom6\a\package1` has no recognized container magic to parse; (c) everything is static — no runtime acquisition was observed.

**Caveat on 1.7 (honesty note):** the DIRECT / DATA-TABLE / ABSENT classification of applet ACL names is inherited from the Phase 4 work (`IPC_SERVER_DISPATCH_DECODE` v3 line 106); the 44/37 ACL name lists themselves were re-parsed from the **local** 23.6.0 NPDMs in this task (probe5 section B, `probe5_out_u8.txt`), and the openWeb 37-name list matches the local NPDM exactly. The classification step was not re-derived from NPDM bytes here.

### 3.2 Entry-surface matrix

| Surface | What it is | 23.6.0 evidence status | Verdict |
|---------|-----------|------------------------|---------|
| `package1` (rom6\nx) | SPL/boot handoff container | hashed (§2.1); stamp `20260930202100` @0x10; == rom5\nx | **DONE** (identity); structure PARTIAL (1.3) |
| `package1` (rom6\a) | auxiliary/boot container | hashed; 16 zero bytes + signature-like data; no PK11/PK21/HOVI | **PARTIAL** (1.3) |
| `package2` (rom6\nx, title 0819) | kernel + KIP container | hashed; key rev 0x16; INI1 @0x8f000 → 7 KIPs extracted | **DONE** |
| 7 kernel KIPs | spl, sm, boot, ProcessMana, FS, Loader, NCM | all hashed (§2.2); FS.kip1 fully decoded (Area 2); spl == 23.5.0 byte-identical (§10.1) | **PARTIAL** by scope (1 of 7 deep-read) |
| System services (NPDM-declared) | 76 titles swept; 32 with nv strings | ownership graph for 0019/001c/0023/002d/0035 + 2 applets | **DONE** for anchors; UNKNOWN elsewhere |
| Applets systemWeb `0100000000001042` / openWeb `0100000000001043` | lowest-privilege reachable code (browser UI) | mains + NPDMs hashed (§2.4); ACL 44/37; acquired 36/29 | **DONE** (static); runtime NOT TESTED |
| fsp-srv command surface | 136 commands in FS.kip1 | triple-verified (§4) | **DONE** |
| GPU command surface (nvdrv:*) | nvservices ioctls | architecture DONE; per-ioctl mapping open (§6) | **PARTIAL** |

### 3.3 Boot chain (summary; byte detail in §5.2)

`package1` (rom6\nx, stamp 2026-09-30 20:21:00) hands off to `package2` (key rev 0x16), whose INI1 at 0x8f000 unpacks exactly 7 KIPs. The kernel image itself (PK21, 585,728 B) starts with `b #0x77000`, has a nop/self-loop pad to 0x2000, and is fully stripped — the only readable strings are `Break() called.` @0x77551 and `Exception occurred.` @0x77564. `spl.kip1` is the one kernel KIP that did **not** change 23.5.0 → 23.6.0 (§10.1). fsp-srv and csrng have **no standalone NCAs** — they live inside FS.kip1/spl.kip1 within INI1/package2 of title `0100000000000819` (corpus-confirmed; consistent with the 238-NCA inventory which contains no fsp-srv title).

### 3.4 Service-ownership graph (NPDM-derived)

| Process (title) | SERVERS (NPDM `is_server=true`) | CLIENTS of note | Source |
|-----------------|--------------------------------|-----------------|--------|
| nvservices (`0100000000000019`) | `nvdrv`, `nvdrv:a`, `nvdrv:s`, `nvdrv:t`, `nvdrvdbg`, `nvdbg:d`, `nvgem:c`, `nvgem:cd` | `lm`, `fsp-srv`, `set:sys`, `i2c`, `gpio`, … | `nv_0019_npdm.json` |
| nvnflinger (`010000000000001c`) | `dispdrv` | clients `nvdrv:s`, `fsp-srv` | `npdm_sweep\...\1c\npdm.json` |
| am (`0100000000000023`) | `apm`, `appletAE`, `appletOE`, `caps:su` | clients `fsp-srv`, `nvdrv:s`, `nvgem` | `npdm_sweep\...\23\npdm.json` |
| vi (`010000000000002d`) | `vi:m`, `vi:s`, `vi:u`, `caps:sc`, `caps:ss`, `cec-mgr`, `lbl`, `mm:u` | clients `nvdrv:s`, `fsp-srv`, `dispdrv` | `npdm_sweep\...\2d\npdm.json` |
| grc (`0100000000000035`) | `grc:c`, `grc:d` | clients `nvdrv:s`, `dispdrv` | `npdm_sweep\...\35\npdm.json` |
| systemWeb (`0100000000001042`) | — (applet) | acquires 36 services incl. `nvdrv:a`, `fsp-srv`, `vi:s` | §3.5 |
| openWeb (`0100000000001043`) | — (applet) | acquires 29 services incl. `nvdrv:a`, `fsp-srv`, `vi:s` | §3.5 |

Reading: the applets are pure clients of the GPU (`nvdrv:a` → nvservices) and FS (`fsp-srv` → FS.kip1/INI1) boundaries audited in Areas 2 and 4; `nvdrv:s` is the system-wide GPU client port used by nvnflinger/am/vi/grc; `dispdrv` (nvnflinger) is a display-side server consumed by vi/grc. All edges above come from parsed NPDM service tables, not inference.

### 3.5 Applet ACL matrix (the §3.5 embedding required by the inventory)

ACL name counts (re-parsed from local 23.6.0 NPDMs): **systemWeb 44, openWeb 37, union 45.** Classification (inherited from Phase 4 v3 line 106, caveat in §3.1):

- `systemWeb` = 32 DIRECT + 4 DATA-TABLE (`lm`, `ns:sweb`, `pctl`, `prepo:s`) + 8 ABSENT → **36 acquired**
- `openWeb` = 26 DIRECT + 3 DATA-TABLE (`lm`, `ns:web`, `prepo:s`) + 8 ABSENT → **29 acquired**
- ABSENT set (8, identical in all four 23.0.0/23.5.0 builds and in 23.6.0): `audin:u`, `banana`, `bsdcfg`, `erpt:c`, `htc`, `htc:tenv`, `hwopus`, `irs`
- systemWeb-only services (8): `caps:a`, `caps:ss`, `friend:m`, `mnpp:web`, `news:c`, `nim:shp`, `ns:sweb`, `pctl`; openWeb-only: `ns:web`
- Both applets acquire: `nvdrv:a`, `vi:s`, `fsp-srv` (the Area 2/4 entry edges)

**Acquired lists, verbatim** (source: `IPC_SERVER_DISPATCH_DECODE.md` v3, lines 132–133; counts re-checked against local NPDM ACL lists here):

- `systemWeb` acquired (36): `acc:u1, appletAE, audout:u, audren:u, bsd:a, caps:a, caps:ss, csrng, fatal:u, friend:m, fsp-srv, hid, hid:sys, ldn:m, ldr:ro, lm, lp2p:m, mm:u, mnpp:web, news:c, nifm:s, nim:shp, ns:sweb, ns:vm, nsd:u, ntc, nvdrv:a, pctl, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`
- `openWeb` acquired (29): `acc:u1, appletAE, audout:u, audren:u, bsd:a, csrng, fatal:u, fsp-srv, hid, hid:sys, ldn:m, ldr:ro, lm, lp2p:m, mm:u, nifm:s, ns:vm, ns:web, nsd:u, ntc, nvdrv:a, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`

Local cross-check (probe5 §B, `probe5_out_u8.txt`): openWeb NPDM declares exactly 37 services; removing the 8 ABSENT names leaves exactly the 29-name list above (set-equal). systemWeb 44 − 8 = 36 (count-consistent; full 44-name list at v3 line 108).

### 3.6 Version note for Area 1

The 23.5.0 applet mains were **not present locally** in this task's extraction; the 23.5.0 applet hashes cited elsewhere in the corpus (systemWeb 12,369,928 B `0a6422bd…`, openWeb 12,341,252 B `8cf61113…`) are **cited-not-locally-verified** and flagged as such wherever they appear (§10.5). All Area 1 conclusions rest on 23.6.0-local artifacts plus the two cited NPDM lists above.


---

## 4. AREA 2 — FS / fsp-srv PRIVILEGED FS AUTHORITY

### 4.1 Findings sheet and hosting fact

| # | Finding | Verdict | Evidence |
|---|---------|---------|----------|
| 2.1 | fsp-srv has **no userland binary**: it is hosted by `FS.kip1` (INI1 KIP index 0, package2 of title `0100000000000819`); there are no standalone NCAs for the fsp-srv/csrng titles | **DONE** | 238-NCA inventory (no fsp-srv title); corpus ARTIFACT_IDENTITY lines 27–29; FS.kip1 hash §2.2 |
| 2.2 | Area 2 base = `FS_image.bin` (2,528,600 B, SHA-256 `548736eaa6ccb2a02f2e03dc2acb986f531376f139bc2c8d9cc780305585187b`), re-derived from `FS.kip1` (1,379,748 B, SHA-256 `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45`); VA = offset, load base 0 | **DONE** | §2.2/§2.3; three-path audit provenance hash matches byte-for-byte |
| 2.3 | Command surface: **136 handler-reachable commands** (134 dedicated index-table slots + cmd 1 via slot-0 default + cmd 1400 via a compare special-case); **1,165 rejected** command slots; zero mismatches across three independent derivations | **DONE** | §4.2; `phase9_table_verify_out.json` (0 mismatches); matrix §4.4 |
| 2.4 | Every one of the 136 handlers was disassembled (25,362 instructions total); 112 carry a `subs`-form raw-size guard; 24 were scanner-flagged guardless; deep read + direct byte re-scan resolve the 24 to: 1 with a cbz-idiom guard (cmd 1400) + 23 with cbz/cmp validation but **no** `subs`-form size guard | **DONE** (census); per-guard detail corrected in §8 | §4.3; §8.4 |
| 2.5 | Per-command **authorization semantics** (which command needs which permission/role, and what each command does semantically) | **PARTIAL/UNKNOWN** — structural dispatch only; no auth values exist in the local artifacts (CMIF matrices define none; `nvdrv:a`-style "Not identified" rows are the corpus norm) | §9; §11 U6 |
| 2.6 | Complete attacker chain through any fsp-srv command | **none established** | §0; §13 |

**Area 2 verdict: DONE for the dispatch boundary** (surface geometry, table, trampoline, reject path, guard census — all byte-verified and cross-checked), **PARTIAL for per-command authz semantics** (no permission metadata in any local artifact; would need runtime or a signed-permission source).

### 4.2 Dispatch geometry (all addresses byte-verified)

| Element | Address | Bytes / structure | Notes |
|---------|---------|-------------------|-------|
| Dispatcher | `0x5580` | loads command ID, bounds/indexes into table @0x1E2551 | entry for every HIPC fsp-srv request |
| cmd-1400 special-case | `0x55A8` | `cmp w4, #0x578` → `b 0x13620` | cmd 1400 = 0x578; bypasses the table |
| Index table | `0x1E2551` | 1,300 entries: slot-4 ×1,165 (reject), slot-0 ×1 (cmd 1 → default handler `0x57E0`), 134 dedicated slots | 1,165 + 1 + 134 = 1,300 ✓ |
| Trampoline | `0x55A4` | slots 7–140 → 134 handlers | artifact slots 1/2/3/5/6/141–143 unused |
| Reject stub | `0x55B4` | `40 41 97 52 20 00 a0 72 c0 03 5f d6` = `mov w0,#0xba0a; movk w0,#1,lsl#16; ret` (then pad) | returns FS result `0x1BA0A` for every rejected command; verify2 §1 re-derived the stub from bytes: PASS |
| Handler-reachable total | — | 134 + cmd 1 + cmd 1400 = **136** | matches Phase 7 command table; JSON cross-check 0 mismatches |

Corpus cross-reference (CMIF matrix report): server dispatchers `sub_57E0` (cmd 1), `sub_5B10` (cmd 7), `sub_60F0` (cmd 10), `sub_6320` (cmd 11), `sub_8C10` (cmd 51) and client wrappers `0x1d4f90`/`0x1d5070`/`0x1d5270`/`0x1d5290` — all five dispatcher addresses match this table's handler VAs exactly. HIPC transport header = 8 bytes (correction C4), word0 `0x00010006` / word1 `0x0000000c` for fsp-srv port 0.

### 4.3 Guard census (136 handlers / 25,362 instructions)

- **112 handlers** contain the `subs xN, xN, #imm; b.lo <reject>` raw-size guard idiom (the scanner's guard definition).
- **24 handlers** were scanner-flagged guardless: `[13, 19, 26, 27, 29, 38, 39, 511, 605, 608, 610, 612, 618, 630, 631, 820, 1005, 1007, 1009, 1011, 1013, 1016, 1021, 1400]`.
- **cmd 1400** deep read found a cbz-idiom guard: `cbz x8, #0x13724` @0x13678 (null-check on `[x22+8]`; reject path builds result `0x1CE0A` via `mov w0,#0xce0a; movk w0,#1,lsl#16`), plus a return-length check `cmp x8,#0x10; b.lo #0x1370C` @0x136F8/0x136FC. Re-verified byte-exact in the final round (§8.4d).
- **The remaining 23** were re-scanned directly from bytes in the final verification round (§8.4c): **zero `subs`-form guards confirmed in all 23**, but they are *not* empty — every one contains cbz null-checks, small handle/ID bitfield comparisons (`cmp w8,#0xa` / `cmp w8,#0x64` families), and in several a `cmp <returned-len>, #0x10; b.lo` check on a vtable-call return (example: cmd 13 @0x67B4 `cmp x8,#0x10; b.lo #0x67C8`). Representative structure (cmd 13 @0x6700, 109 insns): vtable call → cbz → handle classification (bit-mask 0x1ff / 0x1ffc comparisons) → fixed 16-byte vtable read (`w2=0x10`) → return-length check → store. These are **fixed-structure handlers**, not variable-length buffer parsers; the earlier shorthand "zero-arg vtable forwards" is refined to this byte-verified description.

**Scanner-quality corrections found in the final round (all byte-verified, §8.4):**

1. **B.cond target bug (known, documented):** the scanner computed guard branch targets from the *preceding `subs` address* instead of the branch's own address. Correct formula: `target = branch_addr + sign_extend(imm19)·4`. Capstone-verified correct targets include cmd 1 → `0x5900`, cmd 11 → `0x6444`, cmd 51 → `0x8D5C`. The guard-**presence** census (112/24 counts) is unaffected (it only needed the subs-addr/imm pair); every *target* cited in this report is the capstone-verified one.
2. **cmd 51 guard ownership resolved (misreported twice, now byte-final):** an unsaved console intermediate scan first misrecorded cmd 51's second guard at `0x8DA4` — that address disassembles to `mov x0, x19`, not a guard — and missed `0x8D94`; a later draft then over-corrected by attributing **four** guards to cmd 51. The saved scan2 record was correct all along: `[[0x8C68,#72],[0x8D94,#16]]` (immediates decimal as emitted). Byte-resolved final state: cmd 51 (entry `0x8C10`, 264 insns, ends `ret` @`0x8E2C`) has exactly **two** guards — `0x8C68 subs #0x48 → 0x8D5C` and `0x8D94 subs #0x10 → 0x8DD8`, both reject blocks inside the handler (`0x8D5C mov w0,#0xce0a`, `0x8DD8 mov w0,w21`; capstone-verified targets). The `0x8E88 subs #0x48 → 0x8F7C` / `0x8FB4 subs #0x10 → 0x8FF8` pair belongs to **cmd 52**: its entry `0x8E30` (`sub sp, sp, #0xb0`) is the instruction immediately after cmd 51's `ret`, and its reject blocks mirror cmd 51's (`0x8F7C` / `0x8FF8`). Matrix rows 51/52 and the footnote carry the corrected split (§8.4b).
3. **Prior three-path audit guard addresses wrong for cmds 18/205** (same FS.kip1, hash-matched): it cited guards at `0x6A54 #8 → 0x6B18` (cmd 18) and `0xCE14 #8 → 0xCEDC` (cmd 205); at those addresses the bytes are `add x1, sp, #0x10` (not a guard). Actual: cmd 18 `0x6AF8 subs #0x10 → 0x6B3C`; cmd 205 `0xCEE4 subs #0x10 → 0xCF28`. Its cmd 11 guard (`0x6380 #4 → 0x6444`) **was** re-verified correct. Full detail §8.4a.

**Consequence for confidence:** guard data for the 10 deep-read commands (§4.5) is byte-authoritative — every recorded guard tuple was re-verified from bytes with capstone-recomputed branch targets (`guard_targets_verified.txt`, §8.5). Guard data for the other 126 commands is scanner-quality: presence counts are reliable (cmd 51's initial misreport — a wrong address in an unsaved intermediate scan, later a wrong 4-guard attribution — was resolved against bytes and the saved record is correct; the 23-flagged list was independently re-confirmed guardless in form; the duplicate-tuple artifact is quantified in §8.4e).


### 4.4 The 136-command matrix (scanner output; deep-read commands cross-referenced)

Column meanings: `cmd` = command ID; `handler` = handler VA (KIP1 VA = file offset); `insns`/`blocks` = decoded handler size; `guards` = scanner-detected `subs`-form size guards as (subs-address:#imm, **immediates decimal as emitted** — e.g. #72 = 0x48 verified at 0x8C68; #16 = 0x10; #144 = 0x90); `range_chk` = count of range-check guards of the scanner's second form (0 in every row); `blr` = indirect-call count inside the handler; `deep` = `yes` for the 10 commands deep-read in section 4.5 (guards there re-derived byte-exact with correct branch targets).

| cmd | handler | insns | blocks | guards (subs-addr:#imm dec) | range_chk | blr | deep |
|-----|---------|-------|--------|------------------------------|-----------|-----|------|
| 1 | 0x57e0 | 132 | 7 | 0x5838:#8 | 0 | 6 | yes |
| 2 | 0x5970 | 273 | 8 | 0x5a68:#16 | 0 | 21 |  |
| 7 | 0x5b10 | 211 | 9 | 0x5b68:#16,0x5c48:#16 | 0 | 13 | yes |
| 8 | 0x5cf0 | 238 | 9 | 0x5d58:#16,0x5e64:#16 | 0 | 15 | yes |
| 9 | 0x5f20 | 210 | 9 | 0x5f78:#8,0x6054:#16 | 0 | 13 |  |
| 10 | 0x60f0 | 239 | 9 | 0x6158:#16,0x6268:#16 | 0 | 15 |  |
| 11 | 0x6320 | 225 | 9 | 0x6380:#4,0x647c:#16 | 0 | 15 | yes |
| 12 | 0x6530 | 210 | 9 | 0x6588:#4,0x6664:#16 | 0 | 13 |  |
| 13 | 0x6700 | 109 | 6 | - | 0 | 5 |  |
| 17 | 0x6830 | 297 | 8 | 0x694c:#16 | 0 | 25 | yes |
| 18 | 0x6a00 | 273 | 8 | 0x6af8:#16 | 0 | 21 | yes |
| 19 | 0x6ba0 | 109 | 6 | - | 0 | 5 |  |
| 21 | 0x6cd0 | 124 | 7 | 0x6d28:#8 | 0 | 5 |  |
| 22 | 0x6e40 | 184 | 8 | 0x6e98:#144 | 0 | 6 |  |
| 23 | 0x7020 | 192 | 8 | 0x7078:#128 | 0 | 6 |  |
| 24 | 0x7220 | 126 | 6 | 0x7344:#16 | 0 | 7 |  |
| 25 | 0x7390 | 125 | 7 | 0x73e8:#16 | 0 | 5 |  |
| 26 | 0x7500 | 109 | 6 | - | 0 | 5 |  |
| 27 | 0x7630 | 123 | 7 | - | 0 | 5 |  |
| 28 | 0x7790 | 175 | 8 | 0x77e8:#72 | 0 | 6 |  |
| 29 | 0x7940 | 123 | 7 | - | 0 | 5 |  |
| 30 | 0x7aa0 | 210 | 9 | 0x7af8:#8,0x7bd4:#16 | 0 | 13 |  |
| 31 | 0x7c70 | 210 | 9 | 0x7cc8:#8,0x7da4:#16 | 0 | 13 |  |
| 32 | 0x7e40 | 126 | 7 | 0x7e98:#32 | 0 | 5 |  |
| 33 | 0x7fb0 | 124 | 7 | 0x8008:#2 | 0 | 5 |  |
| 34 | 0x8120 | 189 | 7 | 0x8190:#2 | 0 | 7 |  |
| 35 | 0x82a0 | 185 | 8 | 0x82f8:#176 | 0 | 6 |  |
| 36 | 0x8480 | 225 | 9 | 0x84e0:#4,0x85dc:#16 | 0 | 15 | yes |
| 37 | 0x8690 | 195 | 8 | 0x87d0:#16 | 0 | 9 |  |
| 38 | 0x8820 | 109 | 6 | - | 0 | 5 |  |
| 39 | 0x8950 | 109 | 6 | - | 0 | 5 |  |
| 40 | 0x8a80 | 189 | 9 | 0x8ae0:#200 | 0 | 6 |  |
| 51 | 0x8c10 | 264 | 10 | 0x8c68:#72,0x8d94:#16 | 0 | 14 | yes |
| 52 | 0x8e30 | 264 | 10 | 0x8e88:#72,0x8fb4:#16 | 0 | 14 |  |
| 53 | 0x9050 | 264 | 10 | 0x90a8:#72,0x91d4:#16 | 0 | 14 |  |
| 57 | 0x9270 | 156 | 7 | 0x92d4:#16,0x93d4:#16 | 0 | 7 |  |
| 58 | 0x9420 | 142 | 7 | 0x947c:#8,0x9584:#16 | 0 | 7 |  |
| 59 | 0x95d0 | 156 | 7 | 0x9634:#16,0x9734:#16 | 0 | 7 |  |
| 60 | 0x9780 | 273 | 8 | 0x9878:#16 | 0 | 21 |  |
| 61 | 0x9920 | 210 | 9 | 0x9a54:#16 | 0 | 13 |  |
| 62 | 0x9af0 | 273 | 8 | 0x9be8:#16 | 0 | 21 |  |
| 64 | 0x9c90 | 211 | 9 | 0x9ce8:#16,0x9dc8:#16 | 0 | 13 |  |
| 65 | 0x9e70 | 125 | 7 | 0x9ec8:#16 | 0 | 5 |  |
| 66 | 0x9fe0 | 160 | 7 | 0xa048:#16,0xa154:#16 | 0 | 7 |  |
| 67 | 0xa1a0 | 309 | 8 | 0xa214:#80 | 0 | 15 |  |
| 68 | 0xa3b0 | 264 | 10 | 0xa408:#80,0xa534:#16 | 0 | 14 |  |
| 69 | 0xa5d0 | 192 | 8 | 0xa62c:#72,0xa77c:#16 | 0 | 8 |  |
| 70 | 0xa7d0 | 196 | 8 | 0xa830:#72,0xa98c:#16 | 0 | 8 |  |
| 71 | 0xa9e0 | 196 | 8 | 0xaa40:#72,0xab9c:#16 | 0 | 8 |  |
| 80 | 0xabf0 | 265 | 10 | 0xac48:#72,0xad78:#16 | 0 | 14 |  |
| 81 | 0xae20 | 273 | 8 | 0xaf18:#16 | 0 | 21 |  |
| 82 | 0xafc0 | 273 | 8 | 0xb0b8:#16 | 0 | 21 |  |
| 83 | 0xb160 | 210 | 9 | 0xb1b8:#8,0xb294:#16 | 0 | 13 |  |
| 84 | 0xb330 | 234 | 6 | 0xb390:#16 | 0 | 12 |  |
| 85 | 0xb4f0 | 273 | 8 | 0xb5e8:#16 | 0 | 21 |  |
| 86 | 0xb690 | 279 | 10 | 0xb6f0:#16,0xb804:#16 | 0 | 15 |  |
| 87 | 0xb8d0 | 273 | 8 | 0xb9c8:#16 | 0 | 21 |  |
| 88 | 0xba70 | 210 | 9 | 0xbba4:#16 | 0 | 13 |  |
| 100 | 0xbc40 | 210 | 9 | 0xbc98:#4,0xbd74:#16 | 0 | 13 |  |
| 101 | 0xbe10 | 210 | 9 | 0xbe68:#4,0xbf44:#16 | 0 | 13 |  |
| 102 | 0xbfe0 | 124 | 7 | 0xc038:#4 | 0 | 5 |  |
| 110 | 0xc150 | 210 | 9 | 0xc1a8:#4,0xc284:#16 | 0 | 13 |  |
| 130 | 0xc320 | 210 | 9 | 0xc378:#4,0xc454:#16 | 0 | 13 |  |
| 200 | 0xc4f0 | 273 | 8 | 0xc5e8:#16 | 0 | 21 |  |
| 201 | 0xc690 | 210 | 9 | 0xc6e8:#8,0xc7c4:#16 | 0 | 13 |  |
| 202 | 0xc860 | 211 | 9 | 0xc8b8:#16,0xc998:#16 | 0 | 13 |  |
| 203 | 0xca40 | 273 | 8 | 0xcb38:#16 | 0 | 21 |  |
| 204 | 0xcbe0 | 210 | 9 | 0xcd14:#16 | 0 | 13 |  |
| 205 | 0xcdb0 | 210 | 9 | 0xcee4:#16 | 0 | 13 | yes |
| 206 | 0xcf80 | 238 | 9 | 0xcfe8:#8,0xd0f4:#16 | 0 | 15 |  |
| 207 | 0xd1b0 | 211 | 9 | 0xd208:#16,0xd2e8:#16 | 0 | 13 |  |
| 210 | 0xd390 | 273 | 8 | 0xd488:#16 | 0 | 21 |  |
| 211 | 0xd530 | 210 | 9 | 0xd588:#8,0xd664:#16 | 0 | 13 |  |
| 212 | 0xd700 | 210 | 9 | 0xd834:#16 | 0 | 13 |  |
| 213 | 0xd8d0 | 238 | 9 | 0xd938:#8,0xda44:#16 | 0 | 15 |  |
| 400 | 0xdb00 | 273 | 8 | 0xdbf8:#16 | 0 | 21 |  |
| 500 | 0xdca0 | 273 | 8 | 0xdd98:#16 | 0 | 21 |  |
| 501 | 0xde40 | 273 | 8 | 0xdf38:#16 | 0 | 21 |  |
| 502 | 0xdfe0 | 273 | 8 | 0xe0d8:#16 | 0 | 21 |  |
| 503 | 0xe180 | 273 | 8 | 0xe278:#16 | 0 | 21 |  |
| 510 | 0xe320 | 273 | 8 | 0xe418:#16 | 0 | 21 |  |
| 511 | 0xe4c0 | 109 | 6 | - | 0 | 5 |  |
| 520 | 0xe5f0 | 126 | 7 | 0xe648:#12 | 0 | 5 |  |
| 601 | 0xe760 | 187 | 7 | 0xe7d0:#16 | 0 | 7 |  |
| 602 | 0xe8e0 | 142 | 7 | 0xe93c:#8,0xea44:#16 | 0 | 7 |  |
| 603 | 0xea90 | 124 | 7 | 0xeae8:#8 | 0 | 5 |  |
| 604 | 0xec00 | 124 | 7 | 0xec58:#8 | 0 | 5 |  |
| 605 | 0xed70 | 109 | 6 | - | 0 | 5 |  |
| 606 | 0xeea0 | 188 | 7 | 0xef10:#16 | 0 | 7 |  |
| 607 | 0xf020 | 130 | 7 | 0xf078:#32 | 0 | 5 |  |
| 608 | 0xf1a0 | 109 | 6 | - | 0 | 5 |  |
| 610 | 0xf2d0 | 177 | 8 | - | 0 | 7 |  |
| 611 | 0xf4c0 | 125 | 7 | 0xf518:#16 | 0 | 5 |  |
| 612 | 0xf630 | 157 | 8 | - | 0 | 5 |  |
| 613 | 0xf7c0 | 156 | 7 | 0xf824:#16,0xf924:#16 | 0 | 7 |  |
| 614 | 0xf970 | 125 | 7 | 0xf9c8:#16 | 0 | 5 |  |
| 615 | 0xfae0 | 188 | 7 | 0xfb50:#16 | 0 | 7 |  |
| 616 | 0xfc60 | 188 | 7 | 0xfcd0:#16 | 0 | 7 |  |
| 617 | 0xfde0 | 126 | 7 | 0xfe38:#16 | 0 | 5 |  |
| 618 | 0xff50 | 183 | 8 | - | 0 | 8 |  |
| 620 | 0x10130 | 126 | 7 | 0x10188:#16 | 0 | 5 |  |
| 630 | 0x102a0 | 125 | 7 | - | 0 | 5 |  |
| 631 | 0x10410 | 123 | 7 | - | 0 | 5 |  |
| 632 | 0x10570 | 130 | 7 | 0x105c8:#32 | 0 | 5 |  |
| 700 | 0x106f0 | 212 | 9 | 0x10748:#16,0x1082c:#16 | 0 | 13 |  |
| 701 | 0x108d0 | 203 | 7 | 0x109c0:#16 | 0 | 10 |  |
| 702 | 0x10a30 | 184 | 7 | 0x10aa0:#8 | 0 | 7 |  |
| 710 | 0x10ba0 | 124 | 7 | 0x10bf8:#8 | 0 | 5 |  |
| 720 | 0x10d10 | 124 | 7 | 0x10d68:#8 | 0 | 5 |  |
| 800 | 0x10e80 | 125 | 6 | 0x10fa0:#16 | 0 | 7 |  |
| 810 | 0x10ff0 | 142 | 7 | 0x1104c:#4,0x11154:#16 | 0 | 7 |  |
| 820 | 0x111a0 | 124 | 7 | - | 0 | 5 |  |
| 830 | 0x11310 | 236 | 7 | 0x11388:#16 | 0 | 12 |  |
| 831 | 0x114f0 | 236 | 7 | 0x11568:#16 | 0 | 12 |  |
| 1001 | 0x116d0 | 124 | 7 | 0x11728:#16 | 0 | 5 |  |
| 1002 | 0x11840 | 125 | 6 | 0x11960:#16 | 0 | 7 |  |
| 1004 | 0x119b0 | 124 | 7 | 0x11a08:#4 | 0 | 5 |  |
| 1005 | 0x11b20 | 124 | 7 | - | 0 | 5 |  |
| 1006 | 0x11c90 | 126 | 6 | 0x11db4:#16 | 0 | 7 |  |
| 1007 | 0x11e00 | 109 | 6 | - | 0 | 5 |  |
| 1008 | 0x11f30 | 273 | 8 | 0x12028:#16 | 0 | 21 |  |
| 1009 | 0x120d0 | 145 | 7 | - | 0 | 5 |  |
| 1011 | 0x12290 | 126 | 7 | - | 0 | 5 |  |
| 1012 | 0x12400 | 187 | 7 | 0x12470:#4 | 0 | 7 |  |
| 1013 | 0x12580 | 109 | 6 | - | 0 | 5 |  |
| 1016 | 0x126b0 | 109 | 6 | - | 0 | 5 |  |
| 1017 | 0x127e0 | 128 | 7 | 0x12838:#32 | 0 | 5 |  |
| 1018 | 0x12960 | 125 | 7 | 0x129b8:#16 | 0 | 5 |  |
| 1019 | 0x12ad0 | 124 | 7 | 0x12b28:#4 | 0 | 5 |  |
| 1020 | 0x12c40 | 273 | 8 | 0x12d38:#16 | 0 | 21 |  |
| 1021 | 0x12de0 | 123 | 7 | - | 0 | 5 |  |
| 1101 | 0x12f40 | 142 | 7 | 0x12f9c:#4,0x130a4:#16 | 0 | 7 |  |
| 1110 | 0x130f0 | 125 | 7 | 0x13148:#24 | 0 | 5 |  |
| 1200 | 0x13260 | 273 | 8 | 0x13358:#16 | 0 | 21 |  |
| 1300 | 0x13400 | 264 | 10 | 0x13458:#8,0x13558:#16 | 0 | 15 |  |
| 1400 | 0x13620 | 125 | 7 | - | 0 | 5 | yes |
**Matrix footnotes (byte-verified corrections, detail in section 8.4):**

- **cmd 51:** the saved scan record is correct and byte-verified: exactly **two** guards — 0x8C68 `#0x48`->0x8D5C and 0x8D94 `#0x10`->0x8DD8 (immediates shown decimal as emitted: #72 = 0x48, #16 = 0x10; both reject blocks inside the handler). An unsaved console intermediate scan had misrecorded the second guard at 0x8DA4 (that address disassembles to `mov x0, x19`); a later draft then wrongly attributed the **cmd 52** guards (0x8E88 `#0x48`->0x8F7C, 0x8FB4 `#0x10`->0x8FF8 — row 52 above) to cmd 51. cmd 51 ends `ret` @0x8E2C; cmd 52 starts 0x8E30. Full resolution in section 8.4b.
- **cmd 1400:** guard column shows `-` but a cbz-idiom guard **is** present: `cbz x8, #0x13724` @0x13678 (reject result 0x1CE0A) plus return-length check `cmp x8,#0x10; b.lo #0x1370C` @0x136F8/0x136FC (section 4.3).
- **Guard branch targets** for all deep-read commands are the capstone-verified ones in section 4.5 (the scanner's recorded targets used the wrong base — section 4.3 item 1).
- Guard-presence counts (112 guarded / 24 flagged) are census-reliable; the duplicate-tuple artifact (22 commands record the same tuple x3 — section 8.4e) does not affect presence counts.
- `deep=yes` rows: 1, 7, 8, 11, 17, 18, 36, 51, 205, 1400 — exactly the deep-read set.

### 4.5 Deep read — 10 commands / 2,200 instructions (byte-authoritative)

**Selection.** The ten deep-read commands are the representative guarded handlers spanning the command-ID space (1, 7, 8, 11, 17, 18, 36, 51, 205) plus the dispatcher special-case with no `subs`-form guard (cmd 1400). The complete per-instruction disassembly is saved as artifact §2.8 #55 (`phase9_deepread2.txt`, 76,051 B, SHA-256 `635c9dea...1977`); every address and guard tuple below was re-derived from bytes in the final round (§8.5, artifact §2.8 #56). Deep-read coverage = 2,200 of 25,362 swept instructions (8.7%).

**Per-command record** (guards shown as `subs @addr #imm -> capstone-true branch target`; immediates as emitted, decimal where the scanner recorded them):

| cmd | entry | insns | blocks | guards (verified) | deep-read notes |
|-----|-------|-------|--------|-------------------|-----------------|
| 1 | 0x57e0 | 132 | 7 | 0x5838 #8 -> 0x5900 | default-handler body (slot-0 route); the scanner's stored 4th tuple element was 0x70c8 — the Q1 wrong-base example (§7.4) |
| 7 | 0x5b10 | 211 | 9 | 0x5b68 #0x10 -> 0x5c10; 0x5c48 #0x10 -> 0x5c8c | two raw-size guards, both reject blocks inside the handler |
| 8 | 0x5cf0 | 238 | 9 | 0x5d58 #0x10 -> 0x5e28; 0x5e64 #0x10 -> 0x5ebc | entry 0x5cf0 is also the target the v1 checker mis-parsed as trailing pad (§8.2, FAIL 1) |
| 11 | 0x6320 | 225 | 9 | 0x6380 #4 -> 0x6444; 0x647c #0x10 -> 0x64d4 | the three-path audit's cmd 11 guard (0x6380 #4 -> 0x6444) re-verified **correct** (§8.4a) |
| 17 | 0x6830 | 297 | 8 | 0x694c #0x10 -> 0x69a4 (recorded x3, 1 unique) | duplicate-tuple artifact example (§8.4e) |
| 18 | 0x6a00 | 273 | 8 | 0x6af8 #0x10 -> 0x6b3c (recorded x3, 1 unique) | three-path audit cited 0x6A54 for this command — wrong, corrected here (§8.4a) |
| 36 | 0x8480 | 225 | 9 | 0x84e0 #4 -> 0x85a4; 0x85dc #0x10 -> 0x8634 | — |
| 51 | 0x8c10 | 264 | 10 | 0x8c68 #0x48 -> 0x8d5c; 0x8d94 #0x10 -> 0x8dd8 | reject blocks inside handler: 0x8D5C `mov w0,#0xce0a`, 0x8DD8 `mov w0,w21`; handler ends `ret` @0x8E2C; ownership vs cmd 52 resolved (§4.3 item 2, §8.4b) |
| 205 | 0xcdb0 | 210 | 9 | 0xcee4 #0x10 -> 0xcf28 | three-path audit cited 0xCE14 for this command — wrong, corrected here (§8.4a) |
| 1400 | 0x13620 | 125 | 7 | none (`subs`-form) | cbz-idiom guard: `cbz x8,#0x13724` @0x13678 (null-check on `[x22+8]`; reject builds result 0x1CE0A via `mov w0,#0xce0a; movk w0,#1,lsl#16`) + return-length check `cmp x8,#0x10` @0x136F8 / `b.lo` @0x136FC -> 0x1370C (§8.4d); reached only via dispatcher special-case `cmp w4,#0x578` @0x55a8 |

**Instruction-evidence highlights** (all re-verified from bytes; line references into artifact #55):

- The guard idiom is uniform: `subs xN, xN, #imm` followed 4 bytes later by `b.lo <reject-block>`; the reject block builds a result code in-place (cmd 51: 0xCE0A-style; cmd 1400: 0x1CE0A; uniform table-reject: 0x1BA0A at the 0x1BA0A stub).
- cmd 51 section = lines 1617–1882 of artifact #55; its final instruction is `ret` @0x8E2C and the next word @0x8E30 is `sub sp, sp, #0xb0` — cmd 52's prologue. This single byte fact fixes the 51/52 guard ownership (§8.4b).
- cmd 1400 cbz/cmp evidence = lines 2118 and 2150–2151 of artifact #55 (matches §4.3 wording byte-exact).
- cmds 17/18 headers record the same guard tuple three times each; `guard_targets_verified.txt` dedups each to 1 unique guard with identical true targets (lines 12–21 of artifact #56).

**What the deep read established:** (a) every recorded guard tuple and branch target for the 10 commands is byte-exact (§8.5); (b) the cmd 51/52 boundary and guard ownership (§4.3 item 2); (c) the cmd 1400 cbz-idiom guard the `subs`-form census cannot see (§4.3 item 3); (d) the duplicate-tuple artifact is confined to recording multiplicity, not to guard presence (§8.4e); (e) the two wrong guard addresses in the prior three-path audit are wrong for cmds 18/205 and were right for cmd 11 (§8.4a).

**What it did not establish:** no complete attacker chain runs through any deep-read command (the guards reject out-of-range sizes and the handlers are dispatch wrappers with indirect calls — blr counts 5–21 per command, §4.4 matrix); per-command authorization semantics inside handler bodies remain PARTIAL (§11, U6). The full 2,200-instruction disassembly is on disk, so every structural claim above is re-checkable line-by-line without re-running any tool.

---

## 5. AREA 3 — GMMU MAPPING BOUNDARY (KERNEL EARLY MAP)

### 5.1 Findings sheet

| # | Finding | Verdict | Evidence |
|---|---------|---------|----------|
| 3.1 | Kernel region extracted from package2/INI1 of title `0100000000000819`: **585,728 B in both 23.6.0 and 23.5.0**; starts `b #0x77000` (word `0x1401dc00`) + zeros to 0x800, nop/self-loop pad 0x800–0x2000 (self-loop @0x808), code after; PK21 header 256 B (entrypoint @hdr[0x54] = 0x60000, sec0 size @hdr[0x60] = 0x2c1000); fully stripped — only readable strings `Break() called.` @0x77551 and `Exception occurred.` @0x77564 (85 other string hits are garbage) | **DONE** | §2.2 hashes; verify2 §4 |
| 3.2 | Early-map function starts @0xfe0. Map-helper convention byte-pinned: helper @0x1200 takes x0 = table pointer (loaded from `[0x7a340]`), x1 = PA, x2 = size, w3 = attr, w4 = w5 = 0; helper does `ldr x22,[x0]; cbnz x22 → 0x1298`; caller fail-check `tbz w0,#0 → 0x11f4`, and 0x11f4 is a `b 0x11f4` self-loop (**halt on map failure**); success epilogue @0x11e8 | **DONE** | `pre_map_window.txt`; §5.3 |
| 3.3 | **All 12 early-map calls byte-pinned** (call site, PA, size, attr) — full matrix in §5.3. In-function bases: w20 = 0x70006000, x21 = 0x70019000, w19 = 0x40000055 (attr base, reset @0x1138); x19 reloaded to 0x50041000 @0x1138 as PA base for calls 9–10 | **DONE** | §5.3 (calls 7–12 verified in the final round) |
| 3.4 | Size classifier @0x1b2e0: **4 repeated ladders** (0x1b2e4 / 0x1b374 / 0x1b404 / 0x1b494) with shifted-cmp immediates (#0x10,lsl#12 = 64K; #0x200,lsl#12 = 2M; #0x400,lsl#12 = 4M; movk #0x200/#0x2000/#0x4000 lsl#16 = 32M/512M/1G); thresholds ≤4K → class 0 … ≤1G → class 6; results stored to `[x19, #0x2c9c / #0x2ca0 / #0x2ca4 / #0x2ca8]` | **DONE** (structure); semantics PARTIAL | `classifier_window.txt` (142 insns) |
| 3.5 | SMC site @0x74de0: `mrs x0, mpidr_el1; and x0, x0, #0xff`; core ≠ 0: x0 = 0x84000002 → `smc #1` @0x74e0c → spin; core 0: x0 = 0xC4000001, x1 = 0x0201001b, x2 = x16, x3 = x17 → `smc #1` @0x74e3c → spin; tail restores tpidr_el1 / cntv_cval_el0 / fpcr / fpsr / q0–q31 | **DONE** (sites/registers); **EL3 semantics UNKNOWN** (EL3 firmware not in scope, kernel stripped) | `smc_window.txt` (88 insns) |
| 3.6 | `rom6\nx\package1`: BE-on-disk word start `17 5b d8 64 …`; stamp @0x10 = `20260930202100` + `17 10`; the `PK11` hit @0xACC is a **false positive** (ASCII string, not header magic). `rom6\a\package1`: 16 zero bytes then signature-like data (`a7 48 dd c5 …`), **no** PK11/PK21/HOVI magic, stamp ≈0x182. `rom5` package1s byte-identical to rom6 (hash-verified) | **PARTIAL** (\a container has no recognized magic to parse against) | §2.1; verify2 §4 |
| 3.7 | Constant-build census over kernel text: **420 distinct immediate values** reconstructed (movz/movk, w and x regs, shifted cmp); Tegra-style 3 (`0x40000000` ×27 first @0x10b0; `0x41000000` ×2 first @0x65a68; `0x50040000` ×1 first @0x10f0); DRAM/cache 1 (`0xb3400001` first @0x71e70); low-MMIO 382 small values; remainder unclassified | **DONE** | `probe6_out_u8.txt` |
| 3.8 | 23.5.0 vs 23.6.0 kernel comparison: per-64KiB-block byte-match table §5.7; nonzero extent **0x7b36b in both**; zero run 0x7b36b..0x8f000 (0x13c95 B) **identical**; strict-decode density identical in both versions (§5.8) | **DONE** | verify2; `phase9_density.py` |
| 3.9 | Dynamic GMMU behavior (runtime TLB fills, per-process address spaces, user↔kernel transitions, cache maintenance on remap) | **NOT TESTED** — static analysis only | §1 method |
| 3.10 | Attacker-reachable GMMU remap from any entry surface | **none established** | §0; §13 |

**Area 3 verdict: PARTIAL.** The static early-map surface — containers → kernel region → the 12 mapping calls with helper convention, classifier, and both SMC sites — is DONE and byte-pinned. What keeps the area PARTIAL: EL3/SMC semantics are UNKNOWN (EL3 not in the local corpus, kernel fully stripped), `rom6\a\package1` has no recognized container magic, and nothing was executed.

### 5.2 Container facts (byte level)

- **package1 (rom6\nx):** first word on disk is big-endian `17 5b d8 64 …`; timestamp field @0x10 reads `20260930202100` (2026-09-30 20:21:00) followed by `17 10`; a `PK11` ASCII string exists @0xACC but is **not** at a header position and no PK11/PK21/HOVI *magic* structure was found — recorded as false positive.
- **package1 (rom6\a):** first 16 bytes zero, then signature-like data (`a7 48 dd c5 …`); stamp-like bytes ≈0x182; no PK11/PK21/HOVI magic anywhere in the scanned extent. Structure left **unparsed** (verdict 3.6).
- **rom5 == rom6:** both `nx` and `a` package1 variants are byte-identical across rom5/rom6 (SHA-256 compared, §2.1) — the same boot container ships in both ROM slots.
- **package2 (title 0100000000000819):** key revision 0x16; INI1 section at 0x8f000 unpacks to exactly 7 KIPs (§10.1). The kernel region (585,728 B) is the PK21 payload; its 256-byte header carries entrypoint 0x60000 and section-0 size 0x2c1000.
- **Kernel region shape:** `b #0x77000` at 0x0 (jumps to the exception-vector/string area near the end), zeros 0x4–0x800, nop padding 0x800–0x2000 with a self-loop @0x808, real code from 0x2000; the early-map function begins @0xfe0 (its own pre-window is included in `pre_map_window.txt`).

### 5.3 Early map — helper convention and the 12-call matrix

Helper @0x1200 (map-one-region): inputs x0 = pointer to a region table (obtained from `[0x7a340]`), x1 = physical address, x2 = size, w3 = attribute word, w4 = w5 = 0. Internal: `ldr x22, [x0]` then `cbnz x22 → 0x1298` (table-slot dispatch). Caller contract after each call: `tbz w0, #0 → 0x11f4`; 0x11f4 holds `b 0x11f4` — an infinite self-loop, i.e. **the kernel halts if any early map fails**. Success path falls through to the epilogue @0x11e8.

The function issues exactly **12** map calls (call sites 0x1014–0x11e0, all inside 0xfe0–0x11e8). Every row below was re-derived from the instruction bytes in the final verification round (calls 7–12 byte-pinned this round; calls 1–6 previously pinned and re-confirmed):

| # | Call site | Physical address | Size | Attr (w3) | Attr derivation |
|---|-----------|------------------|------|-----------|-----------------|
| 1 | 0x1014 | 0x70006000 | 0x40 | 0x1000001d | immediate (note: differs from the 0x4xxxxxxx family) |
| 2 | 0x1050 | 0x70019000 | 0x1000 | 0x40000055 | immediate (= w19 base value) |
| 3 | 0x1074 | 0x7001c000 (x21 + 3<<12) | 0x1000 | 0x40000095 | w19 + 0x40 (w19 = 0x40000055) |
| 4 | 0x1098 | 0x7001d000 (x21 + 4<<12) | 0x1000 | 0x40000065 | w19 + 0x10 |
| 5 | 0x10bc | 0x7000e000 (x20 + 8<<12) | 0x400 | 0x40000000 | immediate (x20 = 0x70006000) |
| 6 | 0x10e4 | 0x7000e400 | 0xc00 | 0x400001a5 | w19 + 0x150 |
| 7 | 0x1108 | 0x50040000 | 0x1000 | 0x40000000 | immediate |
| 8 | 0x1140 | 0x50041000 | 0x1000 | 0x5000004d | w8 + 0x20 (w8 = 0x5000002d) |
| 9 | 0x1168 | 0x50042000 (x19 + 1<<12) | 0x1000 | 0x5000002d | immediate (x19 reloaded @0x1138 = 0x50041000, PA base for calls 9–10) |
| 10 | 0x1190 | 0x50043000 (x19 + 2<<12) | 0x1d000 | 0x40000000 | immediate |
| 11 | 0x11b8 | 0x6000f000 | 0x1000 | 0x40000000 | immediate |
| 12 | 0x11e0 | 0x6001dc00 | 0x400 | 0x40000000 | immediate |

Observations (structural, not claims):

- PA groups: calls 1–6 cover 0x70006000–0x7001dfff (register-style window); calls 7–10 cover 0x50040000–0x50060000 (contiguous run, call 10 is the large 0x1d000 one); calls 11–12 cover 0x6000f000 and 0x6001dc00.
- Attr words split into a 0x4xxxxxxx family (calls 1–7, 10–12) and a 0x5xxxxxxx family (calls 8–9) — bit 28 (0x10000000) distinguishes them; call 1 (0x1000001d) is unique and maps a 0x40-byte region.
- The attr values are **constructed from base registers** (w19, w8) rather than all-immediate — the base values themselves (0x40000055, 0x5000002d) were pinned from the preceding instructions in the same function.
- No call in the early-map function maps a region larger than 0x1d000; the classifier (§5.4) exists to bucket sizes for pool allocation and is called from elsewhere, not from these 12 sites.

### 5.4 Size classifier @0x1b2e0 (structure byte-verified)

The classifier is a set of **four identical compare-ladders** at 0x1b2e4 / 0x1b374 / 0x1b404 / 0x1b494 (window: `classifier_window.txt`, 142 instructions). Each ladder compares a size against shifted immediates:

- `cmp <size>, #0x10, lsl #12` → 64 KiB threshold
- `cmp <size>, #0x200, lsl #12` → 2 MiB threshold (immediate encoded via cmp-shift)
- `cmp <size>, #0x400, lsl #12` → 4 MiB threshold
- movz/movk pairs building 32 MiB (movk #0x200, lsl#16), 512 MiB (#0x2000), 1 GiB (#0x4000)

Bucketing is monotone: size ≤ 4 KiB → class 0, …, size ≤ 1 GiB → class 6 (7 classes total across the ladders). Each ladder's result is stored to a distinct slot of a per-CPU/per-context structure: `[x19, #0x2c9c]`, `[x19, #0x2ca0]`, `[x19, #0x2ca4]`, `[x19, #0x2ca8]` — four separate class slots written from the four ladders.

**Verdict:** structure DONE (every threshold, shift and store address byte-pinned); *semantics* PARTIAL — the buckets are size classes for some allocation pool, but with the kernel stripped the pool consumer names are not recoverable statically. No guard/bounds issue is visible: the ladders are pure compares with fixed stores.

### 5.5 SMC site @0x74de0 (EL3 call; window `smc_window.txt`, 88 insns)

Sequence (byte-verified):

1. `mrs x0, mpidr_el1` → `and x0, x0, #0xff` (read core ID).
2. **Core ≠ 0 path:** x0 = 0x84000002 → `smc #1` @0x74e0c → spin-wait loop.
3. **Core 0 path:** x0 = 0xC4000001, x1 = 0x0201001b, x2 = x16, x3 = x17 → `smc #1` @0x74e3c → spin-wait loop.
4. Tail after the spin restores `tpidr_el1`, `cntv_cval_el0`, `fpcr`, `fpsr`, and q0–q31 (full FP/state context restore).

Reading: core 0 makes one parameterized EL3 call (function ID 0xC4000001-family convention with a 0x0201001b sub-parameter) while other cores signal/spin; the exact EL3 service is **UNKNOWN** — the EL3 firmware (bl31) is not part of the local dump set and the kernel is stripped, so the call ID cannot be resolved to a name. Both SMCs are `#1` (standard HVC/SMC ID for EL3 calls in this convention). No attacker-reachable input feeds x16/x17 from anything identified statically (they are loaded earlier in the function from fixed sources).

### 5.6 GMMU mapping-boundary matrix (summary)

| Boundary element | What was established | Verdict |
|------------------|----------------------|---------|
| Kernel image container | PK21 585,728 B; header entrypoint 0x60000; sec0 0x2c1000; identical size both versions | **DONE** |
| Early-map entry | function @0xfe0; helper @0x1200; table @`[0x7a340]`; halt-on-fail @0x11f4 | **DONE** |
| Early map coverage | 12 calls, PAs 0x50040000–0x7001dfff + 0x6000f000/0x6001dc00, sizes 0x40–0x1d000, attrs pinned (§5.3) | **DONE** |
| Map-failure behavior | self-loop halt (no error recovery path in early map) | **DONE** |
| Size classification | 4 ladders, 7 classes ≤4K..≤1G, 4 result slots | **DONE** (structure) / PARTIAL (consumer names) |
| EL3 interaction | 2 SMC sites, register sets pinned; service IDs unnamed | **PARTIAL** (EL3 UNKNOWN) |
| Constant/attribute vocabulary | 420 distinct immediates; 3 Tegra-style bases; census §5.8 | **DONE** |
| Post-early-map GMMU setup (runtime page-table builds, per-process maps) | not located statically beyond the above (stripped binary, no symbol names) | **UNKNOWN** (scope) |
| Runtime TLB / cache behavior | — | **NOT TESTED** |
| Attacker-controlled remap chain | — | **none established** |

### 5.7 Version match — kernel region 23.5.0 vs 23.6.0 (verify2, 64 KiB full-block byte match)

| Block | Match % | Note |
|-------|---------|------|
| 0x00000 | 90.0% | header + vector/early code largely stable |
| 0x10000 | 8.6% | |
| 0x20000 | 7.6% | |
| 0x30000 | 7.8% | |
| 0x40000 | 8.7% | |
| 0x50000 | 9.8% | |
| 0x60000 | 7.8% | |
| 0x70000 | 64.5% | contains the start of the shared zero run (0x7b36b) |
| 0x80000 | 100.0% | entirely inside the shared zero run |

- Nonzero extent ends at **0x7b36b in both versions**; the zero run 0x7b36b..0x8f000 (0x13c95 B) is byte-identical.
- Interpretation: the kernel text was substantially recompiled between 23.5.0 and 23.6.0 (mid-text blocks match <10%), while the head (0x0 block, 90%) and the tail zero-run are stable. **None of the Area 3 addresses in §5.3–§5.5 were re-verified against 23.5.0 bytes** — they are 23.6.0 facts; the 23.5.0 kernel was only used for the block/density comparison below.

### 5.8 Decode density and constant census

Strict-decode density (16 KiB blocks, every 4-byte word must decode as a real instruction; zero words decode as `udf #0` and are excluded from strict density; script `phase9_density.py`):

| Range | Strict-decode density (23.6.0) | 23.5.0 |
|-------|-------------------------------|--------|
| 0x00000–0x70000 (blocks 0x0..0x60000) | 100% | 100% (identical) |
| 0x74000 block | 98.7% | identical |
| 0x78000 block | 83.3% | identical |
| 0x7c000+ | 100% | identical (zero run: `udf #0` words) |

- The 0x78000 block's <100% is explained by the zero run starting at 0x7b36b inside that block (zero words are not strict-decodable code).
- Block 0x64000 contains exactly **2 non-decoding data words** @0x6529c and @0x65624 (embedded constants/data inside the code stream) — identical in both versions.
- Constant census (probe6): 420 distinct immediate values; classified: Tegra-style 3 (`0x40000000` ×27 first @0x10b0; `0x41000000` ×2 first @0x65a68; `0x50040000` ×1 first @0x10f0 — these match the early-map attr/PA bases, §5.3), DRAM/cache 1 (`0xb3400001` first @0x71e70), low-MMIO 382 small values, remainder (34) unclassified. The census used the movz/movk reconstruction that handles w- and x-register forms and shifted cmp immediates (tool quirk, §1).

---

## 6. AREA 4 — nvservices / GPU BOUNDARY

### 6.1 Findings sheet

| # | Finding | Verdict | Evidence |
|---|---------|---------|----------|
| 4.1 | nvservices artifact chain: title `0100000000000019` → main NSO (compressed, flags 0x3f, segment hashes match stored values) → flattened image `nv0019_image.bin` (1,676,336 B) with text segment (761,204 B) at image offset 0; text = 190,301 words, **190,299 instructions decoded**, 2 invalid header words skipped @0x4/0x8 (segment starts `b #0xc`, real code @0x10) | **DONE** | `nv_0019_main_inspect.json`; `nso4_out.txt`; hashes §2 |
| 4.2 | Title identity `0100000000000019` = nvservices comes from **this task's own NPDM sweep** (76 titles swept, 32 with nv-related strings); the title appears **nowhere** in the agent-pz corpus — provenance stated accordingly | **DONE** (provenance) | `npdm_sweep_out.json`; `nv_0019_npdm.json` |
| 4.3 | Dispatch architecture: **no flat jump-table guard idiom** — wide scan (`cmp wN,#imm≥0x10` + unsigned branch within 8 insns) returns **0** hits (`wide_guards.json` = empty); all **321** guard candidates carry immediates **≤ 9** (histogram 1..9; scanner filter was ≤0x400) → none is a raw-size/table-size check; **90 `br` sites**, of which **20** have a preceding same-destination-register `ldr` within 1 instruction (**57** within 3) → indirect dispatch through loaded function pointers | **DONE** (architecture) | `dispatch_guards.json`; `wide_guards.json`; `nso4_out.txt`; §6.3 |
| 4.4 | Dispatch is the **hipc session manager object graph**, not a static table: RTTI strings pin `HipcServerSessionManager<…HipcAllInOneServerManagerBase>` v124 @0xbbef0, v125 @0xbbf57, v128 (…ManagerBase) @0xbbfe6, v134 (…ManagerWithDomain) @0xbc080; `RoModule::BindJumpSlotRel is called` @0xbb456 shows jump-slot binding happens per ro-module (runtime); mangled typeinfo for `NvDrvServices`/`NvDrvImpl` (@0xbdaa1–0xbdc8d) and `NvDrvDebugFSServices`/`NvDrvDebugFSImpl` (@0xbdd9a–0xbde87) confirms the service implementation classes | **DONE** (architecture); **PARTIAL** (slot→handler binding unresolved) | `nso2_out.txt` strings; `nso5_out.txt` |
| 4.5 | Service-name strings: **11 exact NUL-terminated hits** — `nvdrv:a` @0xba9c2, `nvdrv` @0xbac5a, `nvdrv:t` @0xbad6e, `nvdrv:s` @0xbb0e0, `nvdbg:d` @0xbb01b, `nvdrvdbg` @0xbb0d7, `nvgem:c` @0xbb278, `nvgem:cd` @0xba8c9, `nvdisp` @0xba841, `nvhost` @0xbb093, `nvservices` @0xba014 & @0xba559; `nvdrv` substring = 20 hits image-wide | **DONE** | `nso5_out.txt`; `nso2_out.txt` keyword census |
| 4.6 | Device/firmware surface: **21 unique `/dev/*` paths** and **6 unique `.fw` names** (full lists §6.4); IPC server objects `nn.nvservices.IpcServer` @0xba43f and `nn.nvservices.IpcServerForRealtime` @0xba956 (also @0xbb3c8) | **DONE** | `nso5_out.txt` |
| 4.7 | NPDM ownership (0019's own declarations): **server** of 8 ports — `nvdrv` (desc 132), `nvdrv:a`/`nvdrv:s`/`nvdrv:t`/`nvdbg:d`/`nvgem:c` (desc 134), `nvdrvdbg`/`nvgem:cd` (desc 135); **client** of `lm`, `fsp-srv`, `set:sys`, `i2c`, `gpio`, … | **DONE** | `nv_0019_npdm.json` (parsed field-by-field) |
| 4.8 | Per-ioctl command surface (service port + command ID → handler VA → device node): **PARTIAL/UNKNOWN** — dispatch runs through the session-manager graph + runtime jump-slot binding; static binding of slots to handlers was not resolved in this pass | **PARTIAL** | §6.3; follow-up P1 (§12) |
| 4.9 | Per-ioctl input validation: **no raw-size-guard idiom detected anywhere in the text** (negative finding, §6.3); validation, if any, uses other idioms or lives behind the session graph — absence of the idiom ≠ absence of checks | **PARTIAL** (negative result documented) | §9 N4 |
| 4.10 | Complete attacker chain applet → `nvdrv:a` → nvservices → GPU/security consequence | **none established** | §0; §13 |

**Area 4 verdict: PARTIAL.** Provenance, artifact identity, dispatch *architecture*, string/device surface and NPDM ownership are DONE and byte-grounded. What keeps the area PARTIAL: the per-ioctl mapping (command IDs → handlers → device nodes) is unresolved because dispatch is object-graph/runtime-bound rather than a flat table, and no runtime observation was made.

### 6.2 Provenance and artifact identity

- The nvservices title (`0100000000000019`) was **found by this task's NPDM sweep** (`npdm_sweep_out.json`, 76 titles), not inherited from any earlier corpus report — state this whenever the identity is cited.
- Main NSO: compressed (flags 0x3f); all segment hashes match the stored hashes (verify v1 PASS). Flattened image and per-segment extractions (`seg_text.bin` 761,204 B / `seg_rodata.bin` 175,348 B / `seg_data.bin` 738,352 B) are inventoried in §2 with full SHA-256.
- String census covered rodata+data (image offset ≥ 0xba000): 646 strings ≥ 6 chars listed in `nso2_out.txt`.

### 6.3 Dispatch architecture (evidence chain)

1. **No flat-table guards:** the wide-immediate scan (cmp ≥ 0x10 + unsigned branch within 8 instructions) found **0** candidates; the 321 recorded guard candidates all have immediates 1–9 (histogram: 1×82, 2×77, 3×56, 4×48, 5×12, 6×13, 7×7, 8×8, 9×18) — small index/enum-class checks, not command-count or buffer-size guards.
2. **Indirect dispatch present:** 90 `br` (branch-to-register) sites; 20 are immediately preceded (≤1 insn) by an `ldr` whose destination register matches the `br` operand (21 with any `ldr`; ≤3 insns: 57/63) — the loaded-pointer-then-branch shape of an object-graph dispatch.
3. **Runtime binding confirmed by strings:** `RoModule::BindJumpSlotRel is called` @0xbb456 + four `HipcServerSessionManager<…>` RTTI versions (@0xbbef0/0xbbf57/0xbbfe6/0xbc080) + client-side session-manager/proxy family typeinfo (`Hipc2ClientProxyBaseObject` @0xbcbe0, `HipcSimpleClientSessionManagerBase<DefaultSessionResourceManager>::Impl` @0xbcc74, `HipcClientSessionManager` @0xbccd8, `HipcClientSessionAllocator` @0xbcd07, `CmifDomainClientMessage<…>` @0xbcd38, and the `CmifProxy`/`CmifProxyImpl` factory family extending through the region; full dump `region_rtti_u8.txt`, §2.8 #76) → the server side binds "jump slots" per ro-module at runtime; a static file scan cannot enumerate the final slot→handler map without executing the bind logic.
4. **Conclusion:** GPU command handling = hipc session-manager dispatch. The corpus CMIF matrices contain **0** nvdrv/nvservices hits (verified this session), i.e. no prior work decoded this surface — this is the first static pass, hence PARTIAL by scope, not by contradiction.

### 6.4 nvservices matrix

**Service-name strings (exact, NUL-terminated; offsets in `nv0019_image.bin`):**

| String | Offset | String | Offset |
|--------|--------|--------|--------|
| `nvdrv:a` | 0xba9c2 | `nvdrvdbg` | 0xbb0d7 |
| `nvdrv` | 0xbac5a | `nvdrv:s` | 0xbb0e0 |
| `nvdrv:t` | 0xbad6e | `nvdbg:d` | 0xbb01b |
| `nvgem:cd` | 0xba8c9 | `nvgem:c` | 0xbb278 |
| `nvdisp` | 0xba841 | `nvhost` | 0xbb093 |
| `nvservices` | 0xba014, 0xba559 | `nvdrv` (substring) | 20 hits image-wide |

**Device nodes (21 unique `/dev/*` strings):** `/dev/nvcec-ctrl`, `/dev/nvdcutil-disp0`, `/dev/nvdcutil-disp1`, `/dev/nvdisp-ctrl`, `/dev/nvdisp-disp0`, `/dev/nvdisp-disp1`, `/dev/nverpt-ctrl`, `/dev/nvhdcp_up-ctrl`, `/dev/nvhost-as-gpu`, `/dev/nvhost-ctrl`, `/dev/nvhost-ctrl-gpu`, `/dev/nvhost-dbg-gpu`, `/dev/nvhost-display`, `/dev/nvhost-gpu`, `/dev/nvhost-msenc`, `/dev/nvhost-nvdec`, `/dev/nvhost-nvjpg`, `/dev/nvhost-prof-gpu`, `/dev/nvhost-vic`, `/dev/nvmap`, `/dev/nvsched-ctrl`.

**Firmware files (6 unique `.fw` strings):** `nvhost_nvdec020_ns.fw`, `nvhost_nvdec020_prod.fw`, `nvhost_nvdec_bl020_prod.fw`, `nvhost_nvenc050.fw`, `nvhost_nvjpg010.fw`, `nvhost_tsec.fw`.

**IPC server objects:** `nn.nvservices.IpcServer` @0xba43f; `nn.nvservices.IpcServerForRealtime` @0xba956 (literal also @0xbb3c8).

**Dispatch statistics:**

| Metric | Value | Source |
|--------|-------|--------|
| Text words / decoded insns | 190,301 / 190,299 (2 invalid @0x4/0x8) | `nso4_out.txt` |
| Guard candidates (cmp+branch ≤4 insns) | 321, all imm ≤ 9 | `dispatch_guards.json` |
| Wide guards (cmp ≥0x10 + branch ≤8 insns) | **0** | `wide_guards.json` (empty) |
| `br` sites | 90 | `nso4_out.txt` |
| `br` fed by same-reg `ldr` ≤1 / ≤3 insns | 20 / 57 (any-`ldr`: 21 / 63) | `nso4_out.txt` |
| Flat jump-table guards | 0 (negative) | §6.3 |

### 6.5 NPDM ownership (title 0019, parsed from `nv_0019_npdm.json`)

- **Servers (8):** `nvdrv` (descriptor 132); `nvdrv:a`, `nvdrv:s`, `nvdrv:t`, `nvdbg:d`, `nvgem:c` (descriptor 134); `nvdrvdbg`, `nvgem:cd` (descriptor 135).
- **Clients include:** `lm`, `fsp-srv`, `set:sys`, `i2c`, `gpio`, … (full list in the JSON; the fsp-srv client edge is what ties Area 4 to the Area 2 boundary).
- Cross-check: the 8 server names match 8 of the 11 exact service-name strings in §6.4 (the extra three — `nvdrv`, `nvdisp`, `nvhost` — are generic substrings/labels, not NPDM port names).

### 6.6 Corpus context

- `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md`: **0** hits for `nvdrv`, **0** for `nvservices` (re-verified this session) — the GPU surface was never in the CMIF decode scope.
- `IPC_COMMAND_AND_AUTH_AUDIT.md` line 103: `nvdrv:a` | acquired Yes | "Not identified" | **UNKNOWN** — the corpus baseline this audit improves on (architecture now DONE; per-ioctl still UNKNOWN).
- `RESEARCH_SUMMARY.md` (corpus-repo, 23.0.1): "NO REPRODUCIBLE VULNERABILITY OR JAILBREAK DEMONSTRATED" — consistent with §0's global verdict.
- PHASE12 (`corpus-repo\reports\phase12\FINDINGS.md`): Wi-Fi Web Auth applet / WC-01 lab reconciliation; no exploit or native bridge established — cited as context only, not as evidence for any Area 4 claim.

---

## 7. SCANNER METHOD & HOTSPOTS

### 7.1 Tooling and environment

- Python 3.14.11 with capstone 5.0.7 (ARM64), lz4, pycryptodome. No `cryptography` package; no radare2/rizin available.
- hactool 1.4.0 (`<ROOT>\hactool-1.4.0-win\hactool.exe`) for NCA/NSO/PFS0 extraction; `prod.keys` passed only as a tool input (`-k`) — its contents were never read, printed, or committed (safety rule).
- All disassembly is **static**: no Nintendo binary was ever executed. Linear sweeps decode every 4-byte word individually because capstone's `md.disasm` stops at the first invalid word (tool quirk Q2).
- Address conventions: KIP1 VA = file offset (no −0x80); NRO VA = ELF VA + 0x80; nvservices flattened image has its text segment at image offset 0 (segment starts `b #0xc`, two invalid header words @0x4/0x8, real code @0x10).

### 7.2 Method (bulk scan → hotspot flags → deep read → independent second pass)

1. **Bulk scan:** disassemble whole text regions; record dispatch geometry (dispatcher, index tables, trampolines, reject stubs) and flag candidate guards/idioms (subs-form size guards, cmp+branch pairs, br/ldr-br shapes, wide immediates).
2. **Hotspot selection:** flagged regions plus structurally interesting sites (early-map calls, SMC sites, string/RTTI anchors) become deep-read targets.
3. **Deep read:** full per-instruction disassembly of selected handlers/windows, saved to disk (`phase9_deepread2.txt`, `classifier_window.txt`, `smc_window.txt`, `pre_map_window.txt`, …).
4. **Second pass:** every address, instruction, hash and count cited in this report was re-derived from bytes by an independent script (`phase9_verify.py`, `phase9_verify2.py`, `phase9_table_verify.py`, `phase9_nso4.py`/`phase9_nso5.py`) or by direct byte re-reading — see §8. Conclusions were never carried across firmware versions without verifying 23.6.0 bytes (§10 rule).

### 7.3 Scan volumes and hotspot counts per area

| Area | Binary scanned | Volume | Hotspots flagged | Deep-read |
|------|----------------|--------|------------------|-----------|
| 2 | FS_image.bin (2,528,600 B; re-derived from FS.kip1 1,379,748 B) | dispatcher @0x5580, table @0x1E2551 (1,300 entries), trampoline @0x55A4, reject @0x55B4 | 136 handler-reachable commands; 112 handlers with subs-form guards; 24 scanner-flagged guardless | 10 commands = **2,200 insns** (cmd 1:132, 7:211, 8:238, 11:225, 17:297, 18:273, 36:225, 51:264, 205:210, 1400:125); full sweep 136 handlers = **25,362 insns** |
| 3 | kernel_region_2360.bin / _2350.bin (585,728 B each) | early-map fn @0xfe0–0x11e8; classifier @0x1b2e0; SMC @0x74de0 | 12 early-map calls; 4 classifier ladders; 2 SMC sites; 420 distinct constants; 2 non-code data words @0x6529c/0x65624 | pre-window 33 insns; classifier window 142 insns; SMC window 88 insns; full-region density scan (16 KiB blocks); constant census (probe6) |
| 4 | nvservices text (761,204 B = 190,301 words; 190,299 insns) | linear sweep of entire text | 321 guard candidates (all imm ≤ 9); 0 wide guards; 90 `br` sites; 20 same-reg ldr→br ≤1 insn (57 ≤3) | string/RTTI census (646 strings ≥6 chars in rodata+data); NPDM field parse; dispatch-idiom re-grounding (`nso4_out.txt`, `nso5_out.txt`) |
| 1 | 76 title NPDMs; package1/package2 headers; applet NPDMs | NPDM sweep (32 titles with nv strings); header probes | 5 anchor processes + 2 applets; ACL 44/37 names | 0019 NPDM parsed field-by-field; applet ACL lists re-parsed from local 23.6.0 NPDMs |

### 7.4 Known scanner bugs and workarounds (each fixed or compensated before citation)

| # | Bug / quirk | Impact | Fix |
|---|-------------|--------|-----|
| Q1 | B.cond guard-target base: scanner computed targets from the preceding `subs` address | wrong guard *targets* only; presence counts unaffected | correct formula `target = branch_addr + sign_extend(imm19)·4`; all cited targets capstone-verified (§4.3, §8.4) |
| Q2 | capstone `md.disasm` stops at first invalid word | truncated disassembly | per-word sweep; invalid words recorded (e.g. nvservices text @0x4/0x8) |
| Q3 | capstone prints branch operands as `#0x…` | parsing errors | strip leading `#` before int() |
| Q4 | constants built via movz/movk (w and x forms) and shifted cmp immediates | raw-value searches miss them (caused verify v1 FAILs) | reconstruction handles both forms + lsl#12/#16 shifts (§5.4, §8.2) |
| Q5 | PowerShell `>` redirection writes UTF-16 | unreadable by later tools | `*_u8.txt` UTF-8 copies; explicit `encoding='utf-8'` on all Python file writes |
| Q6 | guard tuples can repeat — full census: **22 of 136** commands record the same tuple ×3 (n=3, unique=1; e.g. cmd 2 `[0x5A68,#16]×3`, plus cmds 17/18/60/62/81/82/85/87/200/203/210/400/500/501/502/503/510/701/1008/1020/1200; saved output `probe_cmd2_dup_out.txt`) | inflated guard *counts* if summed naively | census counts handlers-with-guards (presence), not tuples; full list §8.4e |
| Q7 | first-session ad-hoc Area 4 idiom counts (18/26) had no saved output | ungrounded citation risk | recomputed in final round with explicit definitions and saved (`nso4_out.txt`: 20/57 same-reg ≤1/≤3); the ad-hoc numbers are superseded and not cited |
| Q8 | `verify_out.json` truncated on disk (6,328 B, ends mid-record) | partial v1 record | v1 summary (62/78) taken from the run record; every FAIL individually re-resolved in v2 / final round (§8.2) |

---

## 8. INDEPENDENT VERIFICATION & RE-GROUNDING

Every hash, address, instruction, count and equality cited anywhere in this report was re-derived from raw bytes by scripts independent of the scanners that produced the original claims (§7.2 step 4). Three verification rounds ran: **v1** (first independent verifier, 16 false FAILs — all traced to checker bugs, §8.2), **v2** (corrected verifier, complete record, §8.3), and a **final round** (101-check independent script plus a 7-test FAIL triage, §8.5), with dedicated re-grounding passes for the Area 2 dispatch table and guards (§8.4) and the Area 4 nvservices text (§8.6). Net result: **0 report errors surviving from any verification round**; every FAIL ever recorded was proven checker-side with byte evidence. Address conventions used throughout (§1.4): KIP1 VA = file offset; NRO VA = ELF VA + 0x80; kernel-region VA = offset; nvservices text at image offset 0 (real code @0x10).

### 8.1 Verification scripts and their outputs

| Script | Produces | Inventory # | Purpose |
|--------|----------|-------------|---------|
| `phase9_verify.py` | `verify_out.json` | #52 | v1 independent re-derivation (78 checks; artifact truncated on disk, §8.2) |
| `phase9_verify2.py` | `verify2_out.txt` | #53 | v2 corrected re-derivation — complete 55-line record (§8.3) |
| `phase9_table_verify.py` | `table_verify_out.json` | #54 | Area 2 index-table re-derivation from scratch — 0 mismatches (§8.4) |
| `probe_guard_targets.py` | `guard_targets_verified.txt` | #56 (script #64) | every guard tuple of the 10 deep-read commands re-verified with capstone-true branch targets (§8.5) |
| `probe_cmd2_dup.py` | `probe_cmd2_dup_out.txt` | #57 (script #65) | duplicate-guard-tuple census over all 136 accepted commands (§8.4e) |
| `probe_cmd51.py` / `probe_cmd51b.py` | byte-level probe outputs (inline) | #66 / #67 | cmd 51/52 guard ownership and handler boundary (§8.4b) |
| `probe_verify1_tail.py` | `probe_verify1_tail_out.txt` | #69 (script #68) | recovers the surviving records of truncated #52 (§8.2) |
| `phase9_nso4.py` | `nso4_out.txt` | #59 (script #70) | Area 4 dispatch-idiom re-grounding — ldr→br census (§8.6) |
| `phase9_nso5.py` | `nso5_out.txt` | #60 (script #71) | Area 4 exact-string + RTTI census (§8.6) |
| `phase9_final_check.py` | `final_check_out.txt` | #73 (script #72) | final independent check — 101 checks across 6 sections (§8.5) |
| `phase9_fail_triage.py` | `fail_triage_out.txt` | #75 (script #74) | T1–T7 byte proofs that all 16 final-round FAILs are checker-side (§8.5) |

All scripts are rerunnable against the inventoried artifacts (Python 3.14.11 + capstone 5.0.7, §7.1); no script reads `prod.keys`, and none executes a Nintendo binary — everything is byte-level static analysis.

### 8.2 v1 pass (`phase9_verify.py`) — 16 false FAILs, all traced

- **Run record:** 78 checks → **62 PASS / 16 FAIL**. The summary figures are taken from the run record because the on-disk artifact (#52, 6,328 B) was **truncated by a disk-write interruption** (290 lines, ends mid-record) — scanner quirk Q8 (§7.4). The truncation is a disk artifact, not an analysis gap.
- **Recovery:** `probe_verify1_tail.py` (#68) recovered **58 complete records: 52 PASS / 6 FAIL** plus the surviving FAIL list (#69).
- **The 6 recoverable FAILs, each explained (all checker-side):**
  1. *Reject-stub result constant* — the checker expected the reject stub's result value at the wrong instruction; the bytes at `0x55B4` build `0x1BA0A` via `mov w0,#0xba0a` + `movk w0,#1,lsl#16` + `ret` (re-confirmed byte-exact by final-check section B, §8.5). Report was correct.
  2. *Command-table count* — checker tallied the 136th reachable command (the dispatcher special case cmd 1400, which lives **outside** the index table) as a mismatch. Report was correct: 135 table commands + 1 special case = 136 reachable (§4.2).
  3–5. *Classifier shifted immediates* (`#0x10/#0x200/#0x400, lsl #12`) — the v1 constant searcher could not reconstruct shifted-immediate `cmp` forms (quirks Q3/Q4); the thresholds 64 KiB/2 MiB/4 MiB are present in the dumped window (#62) and byte-final in §5.4.
  6. *`Break()` string match* — checker compared against the wrong expected offset/form; the string `Break() called.` is at `0x77551` and `Exception occurred.` at `0x77564` (re-confirmed in v2 section 2). Report was correct.
- **The remaining 10 FAILs** (inside the truncated tail of #52) belong to the same two checker classes — Q3 `#0x…` operand parsing and Q4 movz/movk (+shifted) constant reconstruction — and were each re-resolved by v2 (§8.3) and the final-round triage (notably T4, fixed movk parser, §8.5). **All 16 v1 FAILs are checker bugs; 0 report errors.** The lesson (constant reconstruction must handle movz/movk chains in both w and x registers and shifted immediates) is recorded in §1 and was fixed in v2.

### 8.3 v2 pass (`phase9_verify2.py`) — complete record, 5 sections

Artifact #53 (2,531 B, 55 lines, complete). Sections and outcomes:

1. **FS dispatcher** — geometry re-derived from `FS_image.bin` bytes: dispatcher `0x5580`, bounds `sub w8,w4,#1` / `cmp w8,#0x513` / `b.hi`, index base `adrp/add` → table `0x1E2551`, trampoline `adr 0x55a4` + `lsl #2`, cmd-1400 special case `cmp w4,#0x578` @`0x55A8`, reject stub `mov w0,#0xba0a`/`movk` @`0x55B4`, default handler `0x57E0` — all match §4.2.
2. **Kernel region** — early-map helper @`0x1200` (`ldr x22,[x0]` @`0x121C`, `cbnz x22,#0x1298` @`0x122C`); map-call sites; classifier window dumped (142 insns → #62); SMC window dumped (88 insns → #63); strings `Break() called.` @`0x77551`, `Exception occurred.` @`0x77564`; pre-map window dumped (33 insns → #61). All match §5.
3. **Version match (64 KiB blocks, full)** — per-block identity 23.5.0 vs 23.6.0 kernel regions: `0x00000` 90.0%, `0x10000`–`0x60000` 7.6–9.8%, `0x70000` 64.5%, `0x80000` **100.0%**; nonzero extents identical (`0x7b36b` both); zero run `0x7b36b..0x8f000` identical. Feeds §10.2 (table also in §5.7).
4. **package1 header bytes** — `rom6\nx` stamp `20260930202100` @0x10 re-read from bytes; PK11/PK21/HOVI absence checks for `rom6\a` — match §2.1/§3.
5. **Corpus** — cross-checks against the agent-pz corpus records cited in §3/§6.

**Known v2 limitation (recorded, not hidden):** its constant reconstruction still reported `False` for the shifted-immediate classifier compares and the movk-encoded SMC constants (`0x84000002`/`0xC4000001`) — the same Q3/Q4 checker-form class as v1. Those windows were therefore dumped to disk (#62/#63) and read manually instruction-by-instruction, and the constants were re-proven with a **fixed movk parser** in the final-round triage (T4, §8.5). v2 emits no PASS/FAIL verdicts; it is a re-derivation record, and every `False` line above is an independently resolved checker-form limitation, never a report discrepancy.

### 8.4 Area 2 — index-table re-derivation and guard corrections (items a–e)

**Table re-derivation (third independent pass).** `phase9_table_verify.py` → #54 rebuilt the **entire 1,300-entry index table @0x1E2551 from scratch** out of `FS_image.bin`: histogram = {slot-0 value ×1 (cmd 1 → default handler `0x57E0`), slot-4 value ×1,165 (reject), slots 7..140 each ×1 (134 dedicated handlers)}; 1,165 + 1 + 134 = 1,300 ✓. Combined with the dispatcher special case (cmd 1400), reachable = **136**, rejected = **1,165**. Cross-checked against the Phase 7 command table and against every count cited in §4: **0 mismatches** across three independent passes (§1, §7.2). The v2 cmdtable row independently records accepted=135 / rejected=1,165 / default=`0x57e0`, the 136th being the special case outside the table.

Guard corrections and re-verifications found in the final round (all byte-verified; each item is cited from §4.3/§4.5):

- **§8.4a — prior three-path audit guard addresses wrong for cmds 18/205, right for cmd 11.** The prior audit (same `FS.kip1`, hash-matched) cited guards at `0x6A54 #8 → 0x6B18` (cmd 18) and `0xCE14 #8 → 0xCEDC` (cmd 205); at those addresses the bytes are `add x1, sp, #0x10` — not guards. Actual byte-final guards: cmd 18 `0x6AF8 subs #0x10 → 0x6B3C`; cmd 205 `0xCEE4 subs #0x10 → 0xCF28`. Its cmd 11 guard (`0x6380 #4 → 0x6444`) **was** re-verified correct. Deep-read rows in §4.5 carry the corrected values.
- **§8.4b — cmd 51/52 guard ownership resolved (misreported twice, now byte-final).** Probes #66/#67 established: cmd 51 (entry `0x8C10`, 264 insns) ends `ret` @`0x8E2C` and has exactly **two** guards — `0x8C68 subs #0x48 → 0x8D5C` and `0x8D94 subs #0x10 → 0x8DD8`, both reject blocks inside the handler (`0x8D5C mov w0,#0xce0a`, `0x8DD8 mov w0,w21`; capstone-verified targets). The pair `0x8E88 subs #0x48 → 0x8F7C` / `0x8FB4 subs #0x10 → 0x8FF8` belongs to **cmd 52**, whose entry `0x8E30` (`sub sp, sp, #0xb0`) is the instruction immediately after cmd 51's `ret`; its reject blocks mirror cmd 51's. History: an unsaved console intermediate scan first misrecorded cmd 51's second guard at `0x8DA4` (that address disassembles to `mov x0, x19`) and missed `0x8D94`; a later draft over-corrected to four guards. The saved scan2 record `[[0x8C68,#72],[0x8D94,#16]]` (immediates decimal as emitted; #72 = 0x48) was correct all along. Matrix rows 51/52 and the §4.4 footnote carry the corrected split.
- **§8.4c — the 24 scanner-flagged "guardless" commands re-scanned directly from bytes: 1 + 23.** cmd 1400 has the cbz-idiom guard (§8.4d). The **remaining 23** were re-scanned from bytes in the final round: **zero `subs`-form guards confirmed in all 23**, but they are *not* empty — every one contains cbz null-checks, small handle/ID bitfield comparisons (`cmp w8,#0xa` / `cmp w8,#0x64` families), and in several a `cmp <returned-len>, #0x10; b.lo` check on a vtable-call return (example: cmd 13 @`0x67B4` `cmp x8,#0x10; b.lo #0x67C8`). Representative structure (cmd 13 @`0x6700`, 109 insns): vtable call → cbz → handle classification (bit-mask 0x1ff/0x1ffc comparisons) → fixed 16-byte vtable read → return-length check → store. These are **fixed-structure handlers**, not variable-length buffer parsers; the earlier shorthand "zero-arg vtable forwards" is refined to this byte-verified description. The guardless list (24): `[13,19,26,27,29,38,39,511,605,608,610,612,618,630,631,820,1005,1007,1009,1011,1013,1016,1021,1400]`.
- **§8.4d — cmd 1400 cbz-idiom guard re-verified byte-exact.** Guard: `cbz x8, #0x13724` @`0x13678` (null-check on `[x22+8]`; reject path builds result `0x1CE0A` via `mov w0,#0xce0a; movk w0,#1,lsl#16`), plus a return-length check `cmp x8,#0x10` @`0x136F8` / `b.lo` @`0x136FC` → `0x1370C`. Reached only via the dispatcher special case `cmp w4,#0x578` @`0x55A8` → `b #0x13620` @`0x55B0` (handler entry `0x13620`, 125 insns). This guard is invisible to the `subs`-form census by construction (§4.3 item 3).
- **§8.4e — duplicate-guard-tuple census: 22 of 136 commands record the same tuple ×3.** Full census (#57, over all 136 accepted commands): cmds **2, 17, 18, 60, 62, 81, 82, 85, 87, 200, 203, 210, 400, 500, 501, 502, 503, 510, 701, 1008, 1020, 1200** (n=3, unique=1 each; examples: cmd 2 `[0x5A68,#16]×3`, cmd 17 `[0x694C,#16]×3`, cmd 18 `[0x6AF8,#16]×3`). The artifact is **recording multiplicity only** — the census counts handlers-with-guards (presence), not tuples, so naive summation would have inflated guard counts. It does not affect any presence conclusion or any of the 136/1,165/1,300 geometry figures (quirk Q6, §7.4).

### 8.5 Deep-read guard targets + the final independent check (101 checks)

**Guard-target re-verification.** `guard_targets_verified.txt` (#56, produced by #64) re-derived **every recorded guard tuple of the 10 deep-read commands** (1, 7, 8, 11, 17, 18, 36, 51, 205, 1400) from bytes, with capstone-recomputed true branch targets using the corrected Q1 formula `target = branch_addr + sign_extend(imm19)·4`. Result: **byte-exact for all 10 commands** — every guard address, immediate and branch target cited in §4.5 is confirmed (this is the basis of the "byte-authoritative" confidence statement in §4.5/§4.3).

**Final independent check.** `phase9_final_check.py` (#72) re-ran 101 checks across 6 sections against the frozen artifacts: **A** artifact hashes (re-hash of inventory values incl. KIP hashes), **B** `FS_image.bin` cited instructions (dispatcher window `0x5580..0x55C0`, reject stub, guard-census samples), **C** FS index table @`0x1E2551` recount, **D** `kernel_region_2360.bin` cited instructions (helper, map sites, classifier, SMC), **E** `nv0019_image.bin` (Area 4 strings/dispatch), **F** `phase9_deepread2.txt` line references cited in §4.5 (e.g., cmd 51 section = lines 1617–1882, confirmed). Output #73: **85 PASS / 16 FAIL**.

**FAIL triage — all 16 proven checker-side (T1–T7, #74/#75):**

| Test | Final-check FAILs covered | Byte proof |
|------|---------------------------|------------|
| T1 | dispatcher-window address expectations (e.g., "0x55AC contains 0x13620") | `b #0x13620` lives at `0x55B0`; `0x55AC` is `b.ne #0x55b4`. The checker expected the branch text at the wrong address of the 3-instruction cmp/b.ne/b sequence; the report's geometry (special case @0x55A8 → handler 0x13620) is correct |
| T2 | kernel-helper instruction expectations @0x1200 | `ldr x22,[x0]` @`0x121C` and `cbnz x22,#0x1298` @`0x122C` both present inside the helper body (entry 0x1200) — the §5.3/§6 claim holds; checker searched the wrong window |
| T3 | map-call-site targets | `bl #0x1200` present at every cited site with the correct target once the checker's branch-target computation was corrected for `bl` (the 12-call matrix in §5.3; calls 3–6 pinned by `pre_map_window.txt` #61) |
| T4 | SMC constant checks (`0x84000002`/`0xC4000001` "not built") | fixed movk parser proves both constants are built in the window @`0x74DE0` (movz/movk chains, Q4 class) — §5.5 stands |
| T5 | `/dev/*` string counts | full list with offsets re-extracted: **21 unique device paths** + 1 printf template `/dev/%s` @`0xba551` = 22 raw hits; the template is excluded from the 21 (§6.3/§6.4) |
| T6 | Hipc string hits vs mangled-name starts | nso4 hit offsets are mangled-name **starts** of the server-side `HipcServerSessionManager` family; the client-side session-manager/proxy typeinfo region (`0xbcbe0–0xbd446`) holds `Hipc2ClientProxyBaseObject`, `HipcSimpleClientSessionManagerBase<DefaultSessionResourceManager>::Impl`, `HipcClientSessionManager`, `HipcClientSessionAllocator`, `CmifDomainClientMessage<…>` + `CmifProxy`/`CmifProxyImpl` factories — resolved by the full region dump #76, which grounds the corrected §6.3 naming |
| T7 | map-site window cross-check | full text of windows `0x1014`/`0x11E0` dumped for line-by-line cross-check against §5.3 |

**Net: 16 FAILs → 0 report errors.** Combined with #56, the guard data for the deep-read commands is byte-authoritative, and guard data for the other 126 commands is scanner-quality with presence counts reliable (§4.3 confidence statement).

### 8.6 Area 4 re-grounding (nvservices text)

The Area 4 claims were re-grounded independently of the original scan (#58/#59/#60, cited from §6.1):

- **String/keyword census (#58, `nso2_out.txt`):** whole-image keyword hits plus all strings ≥6 chars in rodata+data (memoff ≥0xba000) re-extracted — grounds the 11 exact service strings, the 6 `.fw` file references and the `/dev/*` path list quoted in §6.4 (T5 re-confirms the `/dev/*` count: 21 unique + template, §8.5).
- **Dispatch-idiom census (#59, `nso4_out.txt`):** the ldr→br shape census re-run — **20 of 57** same-reg ldr→br sites within ≤1/≤3 insns (the indirect-dispatch shape), and the wide-guard scan re-confirmed at **0 hits** (`wide_guards.json` empty; all 321 guard candidates carry immediates ≤9, histogram 1×82, 2×77, 3×56, 4×48, 5×12, 6×13, 7×7, 8×8, 9×18; 90 `br` sites total). This is the negative finding N4 (§9): **no flat jump-table guard idiom exists anywhere in the nvservices text**.
- **Exact-string + RTTI census (#60, `nso5_out.txt`):** NUL-terminated service-name strings, keyword-offset strings, `/dev/*` uniques, `.fw` strings and the `IpcServer` family re-listed; the RTTI region `0xbc000–0xbe200` was dumped in full (#76, `region_rtti_u8.txt`) after T6 showed the original hit offsets were mangled-name starts — the corrected client-side typeinfo names in §6.3 come from this dump.
- **Artifact chain:** NSO segment hashes vs stored values, flattened image geometry (text 761,204 B at image offset 0; 190,301 words / 190,299 instructions; 2 invalid header words @0x4/0x8) re-derived by `phase9_nso4.py`/`phase9_nso5.py` runs against `nv0019_image.bin` — match §6.2 exactly.

---

## 9. NEGATIVE FINDINGS

Documented negatives: things this audit looked for and **did not find**, with the evidence that establishes the absence. Each negative is scope-bound (what the local corpus can and cannot show); none is a claim that the thing does not exist system-wide.

| # | Negative finding | Evidence | Consequence |
|---|------------------|----------|-------------|
| N1 | **No per-command authorization/permission metadata exists in any local artifact** — for fsp-srv or any service. The corpus CMIF matrices contain **0 hits**; NPDM-declared service rows are "Not identified" corpus-wide (e.g., `nvdrv:a` row, `IPC_COMMAND_AND_AUTH_AUDIT.md` line 103 — the corpus norm) | §4.1 row 2.5; §3.2; corpus records | Authorization semantics are unreachable statically from this corpus → U6/P2. "Not identified" rows are absence-of-evidence, not absence-of-checks |
| N2 | **No static slot→handler binding for nvservices ioctls** — dispatch runs through the session-manager graph + runtime jump-slot binding; no flat command table with guards exists to bind (§6.3) | §6.3; #59 wide-guard scan = 0 hits; corpus CMIF matrices 0 hits | Per-ioctl command surface stays PARTIAL → U3/P1. The GPU boundary is mapped architecturally, not per-command |
| N3 | **No symbol or string level anywhere in the kernel**: the kernel region is fully stripped — the only readable strings are `Break() called.` @`0x77551` and `Exception occurred.` @`0x77564`; no standalone NCAs exist for fsp-srv/csrng (they live inside FS.kip1/spl.kip1 within INI1/package2 of title `0100000000000819`) | v2 section 2 string scan; §2.1; §3.3 | All kernel claims are instruction-level; names (EL3 services, pool consumers) are unrecoverable statically → U1/U2 |
| N4 | **No raw-size-guard idiom anywhere in the nvservices text** — 0 wide guards; all 321 guard candidates carry immediates ≤9 (too small for buffer-size rejection); the 20/57 ldr→br sites are dispatch shapes, not guards | §6.3; #58/#59; `wide_guards.json` (empty) | Validation, if any, uses other idioms or lives behind the session graph. **Absence of the idiom ≠ absence of checks** (§6.1 row 4.9) |

---

## 10. VERSION COMPARISON — 23.5.0 (COMPARISON-ONLY) vs 23.6.0 (AUDIT TARGET)

**The §10 rule (applied everywhere, cited from §7.2):** *no conclusion is carried across firmware versions without verifying the 23.6.0 bytes.* Every 23.5.0 statement below is backed by a locally hashed artifact (§2); the one exception — 23.5.0 applet mains — is flagged cited-not-locally-verified (§10.5). 23.5.0 exists in this task **only** as a comparison baseline; no area verdict depends on it.

### 10.1 Kernel KIP comparison (package2 → INI1 @0x8f000 → 7 KIPs)

package2 (title `0100000000000819`, key rev 0x16) unpacks at INI1 `0x8f000` to exactly **7 kernel KIPs**: spl, sm, boot, ProcessMana, FS, Loader, NCM (§5.2). Per-KIP equality results from a clean per-directory hash sweep over the local KIP sets (`agent-pz\fsdiff\kip5` = 23.5.0, `kip6` = 23.6.0, `kip2301` = 23.0.1; full hashes in §2.2):

| KIP | 23.5.0 vs 23.6.0 | Sizes (B) | Notes |
|-----|------------------|-----------|-------|
| spl | **identical** (`1ad1131e…`) | 69,908 both | the **only** kernel KIP unchanged 23.5.0 → 23.6.0 (§3.2 row "7 kernel KIPs"); hosts csrng |
| sm | **differ** | 38,648 both | 23.5.0 **== 23.0.1** (`a3feef9f…`); the 23.6.0 copy (`04a8db85…`) differs — size equality is a trap, see §10.4 |
| boot | **differ** | 282,636 (23.5.0/23.6.0) vs 282,608 (23.0.1) | kip5/kip6 same size, different content |
| ProcessMana | **differ** | — | pairwise different across all sets |
| FS | **differ** | 1,379,748 (23.6.0, `f4800749…`) | hosts fsp-srv — the Area 2 binary is version-specific |
| Loader | **differ** | — | pairwise different across all sets |
| NCM | **differ** | 248,452 in all three sets | **same size, all three contents differ** — the strongest size-equality trap in the set |

### 10.2 Kernel region (PK21 payload, 585,728 B)

Both versions' kernel regions are exactly 585,728 B but differ (SHA `c8441eff…` 23.6.0 vs `90c54734…` 23.5.0). Block-level match (§5.7 table, re-confirmed by v2 section 3): first 64 KiB 90.0% identical, blocks `0x10000`–`0x60000` 7.6–9.8%, `0x70000` 64.5%, `0x80000` **100.0%**; nonzero extents identical (`0x7b36b`); zero run `0x7b36b..0x8f000` identical. Reading: the 23.5.0→23.6.0 kernel delta is **localized to early boot/map code**, while the high block (including the SMC window region boundary behavior) is byte-identical. All Area 3 structural claims were nevertheless re-derived from 23.6.0 bytes only (the §10 rule).

### 10.3 Boot containers

`package1` is **byte-identical across the two versions** for both containers: `rom5\nx == rom6\nx` (`995bfaf1…`, 193,600 B) and `rom5\a == rom6\a` (`5cb2e327…`, 192,416 B; §2.1). The 23.5.0→23.6.0 change surface therefore lives entirely inside the package2/INI1 payload (KIPs, §10.1) and the kernel region (§10.2) — not in the SPL handoff containers.

### 10.4 What the comparison teaches (lessons applied)

1. **Size equality ≠ content equality** — NCM (248,452 B ×3, all differ) and boot/sm kip5↔kip6 (same size, differ) would have been misread as "unchanged" by any size-only check; every row above is hash-verified.
2. **Version drift is not uniform** — spl frozen, sm changed exactly once (23.0.1→23.6.0), FS/Loader/ProcessMana changed pairwise: per-component comparison is mandatory; a single "firmware version" verdict is meaningless.
3. **An earlier mislabeled sweep run** (a column-swap in an intermediate comparison script) briefly contradicted these facts; the clean per-directory re-sweep above supersedes it, and the §2 inventory hashes (computed directly, never via the comparison script) are the authority. p02 #13/#20/#26 already stated the spl/sm facts correctly.

### 10.5 Applet mains — cited-not-locally-verified flag

The 23.5.0 applet mains were **not present locally** in this task's extraction. The 23.5.0 hashes cited elsewhere in the corpus (systemWeb 12,369,928 B `0a6422bd…`; openWeb 12,341,252 B `8cf61113…`) are **cited-not-locally-verified** and are flagged as such wherever they appear (§3.5). All Area 1 conclusions rest on 23.6.0-local artifacts (the two applet mains + NPDMs, §2.4) plus the two cited NPDM service lists. Follow-up P4 would remove this flag.

---

## 11. UNRESOLVED QUESTIONS

Open questions this audit could not close with the local corpus. Each is bound to a verdict row above and to a follow-up in §12; none blocks the delivered conclusions (they bound them).

| # | Question | Why unresolved locally | Bound to |
|---|----------|------------------------|----------|
| U1 | What EL3 service runs behind `smc #1` (function-ID family `0xC4000001`, sub-parameter `0x0201001b`, core-0 path; `0x84000002` secondary-core signal)? | EL3 firmware (bl31) is not part of the local dump set; kernel stripped (N3) | §5.5; N3 |
| U2 | Which allocation pool consumes the 7 size classes (stores `[x19,#0x2c9c..0x2ca8]`, thresholds ≤4K…≤1G)? | Kernel stripped — pool consumer names unrecoverable statically; ladders are pure compares with fixed stores (no guard/bounds issue visible) | §5.4; N3 |
| U3 | What is the nvservices per-ioctl command surface (service port + command ID → handler VA → device node)? | Dispatch runs through the session-manager graph + runtime jump-slot binding; no static binding resolvable from text alone (N2) | §6.1 row 4.8; P1 |
| U4 | What do the fsp-srv handler bodies do semantically — beyond structure — and what do their indirect vtable calls (blr counts 5–21 per command) resolve to? | 25,362-insn sweep + 2,200-insn deep read fixed the structure; semantics inside handler bodies need runtime observation or a resolved vtable corpus | §4.1 rows 2.5/2.6; §4.5 |
| U5 | What is the `package1` (`rom6\a`) auxiliary container's structure (16 zero bytes + signature-like data; no PK11/PK21/HOVI)? | Header-only analysis; no unpacker anchor for this container in the local tooling | §3.2 row "package1 (rom6\a)"; §1.3 |
| U6 | **Per-command authorization/validation semantics** — which fsp-srv command needs which permission/role, and what each command does semantically | No auth values exist in any local artifact (N1: CMIF matrices 0 hits; "Not identified" corpus norm); would need runtime or a signed-permission source | §4.1 row 2.5; §4.5; P2 |

---

## 12. PRIORITIZED FOLLOW-UPS

Ordered by (a) how much of a delivered verdict they would upgrade and (b) feasibility with plausible new inputs. P1 is the highest-value open item.

| Pri | Follow-up | Upgrades | Input needed |
|-----|-----------|----------|--------------|
| **P1** | Resolve the nvservices **per-ioctl slot→handler mapping** (service port + command ID → handler VA → device node): trace the session-manager graph binding and/or capture runtime jump-slot values | §6.1 row 4.8 PARTIAL → DONE; closes U3/N2; completes the GPU boundary matrix | Runtime trace or a richer CMIF/session corpus |
| **P2** | Establish **authorization semantics** for fsp-srv commands (and services generally): runtime permission-check observation or a signed-permission source | §4.1 row 2.5 PARTIAL/UNKNOWN → DONE or reasoned bound; closes U6/N1 | Runtime or signed permission metadata |
| **P3** | Deep-read the **remaining 6 kernel KIPs** (sm, boot, ProcessMana, Loader, NCM; spl is byte-identical to 23.5.0 and already context-covered) | Area 3 beyond the kernel region + FS; may answer parts of U1/U2 | Nothing new — local artifacts suffice (§2.2) |
| **P4** | Obtain the **23.5.0 applet mains locally** and hash them | Removes the §10.5 cited-not-locally-verified flag; makes the version comparison fully local | The 23.5.0 exosphere/romfs extraction |
| **P5** | Extend the NPDM sweep to the **remaining 43 service names** of the 45-name applet-relevant union (anchors 0019/001c/0023/002d/0035 + both applets done) | §3.2 row 1.8 UNKNOWN → per-service surfaces for the union | Broader NPDM corpus |

---

## 13. ATTACKER-CHAIN ASSESSMENT

**No complete attacker chain was established in any area, and no vulnerability claim is made anywhere in this report.** Per the taxonomy (§0/§1.4), a vulnerability claim requires the full chain *attacker input → reachable path → unsafe operation → consequence*; every candidate chain below terminates in a PARTIAL/UNKNOWN binding or a fail-closed structure, never at a demonstrated unsafe operation:

- **Area 1 (applet entry):** the static chain applet (`0100000000001042`/`1043`) → `nvdrv:a`/`fsp-srv`/`vi:s` acquisition → server (nvservices 0019) is **DONE** (§3.5/§3.6, §6.5), but the chain stops at the session boundary: the GPU/ioctl landing points are unresolved (U3/P1) and no unsafe operation is demonstrated on either side.
- **Area 2 (fsp-srv):** the full command surface is mapped (136 reachable / 1,165 rejected, §4.2–4.4), but the 112 `subs`-guarded commands reject out-of-range sizes at the guard, and the 23 other guardless-form commands are **fixed-structure handlers** with cbz null-checks and small-ID/return-length validation (§8.4c) — no variable-length buffer parser was found through which an attacker-controlled length could run. Handler-internal semantics remain open (U4/U6); absence of a chain here is a scope statement, not a proof of safety.
- **Area 3 (kernel early map):** the 12 map calls are byte-pinned with a **fail-closed** failure mode (self-loop halt @`0x11f4`, §5.3); the size classifier is pure compares with fixed stores (no bounds issue visible, §5.4); the SMC sites are post-handoff EL3 calls with registers fully controlled by boot code (§5.5). No attacker-reachable GMMU remap was found from any entry surface (§5.1 row 3.10).
- **Area 4 (nvservices/GPU):** identical to Area 1's tail — the boundary is architecturally mapped (§6.3–6.5) but per-ioctl binding is open (N2/U3/P1), so no chain reaches a GPU/security consequence.

What would change this verdict: P1 + P2 (binding + authorization) could turn Area 2/4 chains from "none established" into demonstrated or refuted unsafe operations; P3 could surface kernel-side chains. Until then, §13 stands as the formal negative: **0 vulnerability claims, 0 demonstrated unsafe operations, 4 areas' chains terminated at documented unknowns.**

---

## 14. GLOBAL SELF-REVIEW

One row per audit area and per required report element; verdicts use the coarse DONE / PARTIAL / MISSING taxonomy (finding-level verdicts are the fine-grained DONE/PARTIAL/UNKNOWN/MISSING/NOT TESTED values in §3–§6). **MISSING would mean a required element absent from this report; none is** — breadth-limited unknowns are recorded in §9/§11 rather than left silent.

| Area / element | Verdict | Basis (one line) |
|----------------|---------|------------------|
| Area 1 — entry surfaces & process/service trust | **PARTIAL** | Anchors DONE (hash-pinned mains/NPDMs, ACL 44→36 / 37→29, static applet→server chain); breadth (43 of 45 union service names) UNKNOWN by scope (P5) |
| Area 2 — FS / fsp-srv privileged authority | **DONE** (boundary) | Full dispatch surface re-derived from bytes, 0 mismatches across 3 passes, guards byte-final (§4, §8.4/§8.5); per-command authz semantics explicitly bounded to U6/P2, not claimed |
| Area 3 — GMMU / kernel early map | **DONE** (structure) | 12 map calls pinned, classifier + SMC windows byte-verified, fail-closed failure mode (§5); EL3/pool semantics bounded to U1/U2 (stripped kernel, no bl31) |
| Area 4 — nvservices / GPU boundary | **PARTIAL** | Artifact chain, dispatch architecture, string/RTTI censuses DONE and re-grounded (§6, §8.6); per-ioctl surface PARTIAL pending P1 |
| Artifact inventory & provenance (§2) | **DONE** | 76 entries, full SHA-256 each, no secrets/personal data; `prod.keys` referenced only as tool input |
| Matrices: entry surface (§3.2), FS command census (§4.4), GMMU ops (§5), nvservices (§6.4) | **DONE** | All four matrices delivered with byte-level evidence rows; authz column honestly "Not identified"/absent (N1) |
| Scanner methodology & hotspots (§7) | **DONE** | Volumes, hotspot counts, 8 scanner quirks each fixed or compensated before citation |
| Independent verification (§8) | **DONE** | 3 rounds + 7-test triage; every recorded FAIL proven checker-side with byte evidence; 0 report errors surviving |
| Direct instruction evidence | **DONE** | All cited addresses re-verified from bytes; deep-read artifacts (#55/#56, #61–63, #76) on disk for line-by-line re-checking |
| Negative findings (§9) | **DONE** | N1–N4 documented with evidence and scope bounds |
| Version comparison (§10) | **DONE** | 23.5.0 comparison-only; all statements locally hashed except the flagged §10.5 applet-main citations |
| Unresolved questions & follow-ups (§11/§12) | **DONE** | U1–U6 open, P1–P5 prioritized, each bound to verdict rows |
| Attacker chains (§13) | **DONE** (formal negative) | 0 chains established, 0 vulnerability claims — stated per area with the reason each chain terminates |

*End of report. Prepared by static analysis only; no Nintendo binary was executed; no artifact contains secrets or personal data.*
