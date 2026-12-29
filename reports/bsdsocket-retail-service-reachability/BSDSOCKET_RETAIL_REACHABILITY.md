# BSDSOCKET_RETAIL_REACHABILITY.md

**AI TASK 4.0 — BSDSOCKET SERVICE BINDING AND RETAIL REACHABILITY**
**Date:** 2026-12-28. **Scope:** Horizon OS 23.6.0 `bsdsocket` server and 23.6.0 system applets, with 23.0.0/23.5.0 applet evidence only where a named report supplies it.
**Method:** static, read-only analysis of the named reports and local 23.6.0 artifacts. No console, emulator, or runtime IPC was used.

**Required verdict: `NOT_ESTABLISHED`.**
Static edges exist (service registration, ProcessMessage dispatch tables, ACL declarations, static acquisition callsites), but no complete chain from a retail client to command `0x15`, `0x1d` or `0x1e` is proven. The static edges are **PARTIAL**; every missing edge is marked **UNKNOWN** in §6.

---

## Plain-language summary

1. The 143-handler inventory is correct. The corrected dispatch report, the 143-row TSV and my own re-decode of the four jump tables agree: `1+3+1+47+35+22+3+5+26 = 143`.
2. The 23.6.0 `bsdsocket` main binary registers eight of its nine NPDM host service names in code. `bsd:nu` has no string or registration code in the binary; it appears only in the NPDM host list.
3. The three audited handlers (`0x15`, `0x1d`, `0x1e`) are statically reachable inside the server through ProcessMessage function (PM) `0x71e60`. Every supported mapping of PM `0x71e60` ties it to the `bsd:u` / `bsd:a` / `bsd:s` socket class. That name-to-PM binding is **INFERRED** from vtable grouping and code locality plus local vtable data links; it is not proven by a runtime handle trace.
4. `nsd:a` and `nsd:u` do **not** separate in the artifacts: both names come from the same registration function `0xe6c80` and both are assigned to PM `0xe8e70` (26 handlers). The old dispatch report's `nsd:a -> 0xd1560` MEDIUM assignment is contradicted. PM `0xd1560` (5 handlers) has no proven service name.
5. The 23.6.0 browser applets `systemWeb` and `openWeb` declare `bsd:a`, `nsd:u` and `sfdnsres` in their NPDM ACLs. They do **not** declare `bsd:u`, `bsd:s`, `bsd:nu`, `nsd:a`, `ifcfg` or `dns:priv`. An ACL entry is permission only.
6. No extracted client command builder for commands `0x15`, `0x1d`, `0x1e` on `bsd:a` was found. Per-command server authorization for `bsdsocket` is not decoded. No runtime log exists. Retail reachability is therefore **NOT ESTABLISHED**.

---

## 1. Inputs, identity and address convention

### 1.1 Named and supporting inputs

| Input | Location read | Bytes | SHA-256 | Notes |
|---|---|---:|---|---|
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | Workspace root | 34,783 | `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` | Prior-phase three-handler audit |
| `BSDSOCKET_DISPATCH_143.tsv` | Workspace root | 7,199 | `10128767f1e75ce32dd370d2c024306b50195400fb953d2ee0cf889073053609` | 143 handler rows |
| `BSDSOCKET_SELECTED_TRACE.tsv` | Workspace root | 3,299 | `c2f2a441850202014a84ffe3b67f2fb4d0cd0822ace8448d358a066992ec1526` | Field traces for `0x15`/`0x1d`/`0x1e` |
| `BSDSOCKET_HANDLER_INPUT_AUDIT.log` | Workspace root | 4,313 | `b1d97d38d8b0e43f57c6a422c41114f8549b1652f3d2d9e8c8399daacb25a7de` | Prior-phase script log |
| `IPC_DISPATCH_AUTH_BOUNDARIES.md` | `.pz_tmp/repo` git object `301b9ec90b85ac9ddb1a5d8afb76d2726427f016`, path `reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md` | 35,457 | `fd07afa7fc8efb6d921be3a1bc0a6aff2a06344e84876fccd3866ee795abae8e` | Exact named file; see note below |
| Corrected bsdsocket dispatch report `IPC_BSDSOCKET_DISPATCH_DECODE.md` | `.pz_tmp/repo` commit `045ef53d6b4c4e03ad92d9d5d6c8b6157b13e6f2`, path `reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md` | 17,787 | `f198d65086f8d15c1a9d8892fd3ebecb3e2799b3496be1ff6c3b23a7a68c9ff2` | Hash matches `BSDSOCKET_HANDLER_INPUT_AUDIT.log` recorded value; starts with the 2026-12-28 143-handler correction note |
| Dispatch report archive `IPC_BSDSOCKET_DISPATCH_DECODE.zip` | Same commit/path with `.zip` | 5,812 | `f578a2d21ae060ed9ae40d50de6edaa0161ffde652091c64037b4884cbc4e3a4` | Contains the old, superseded report |
| Server dispatch decode v3 `IPC_SERVER_DISPATCH_DECODE.md` | `.pz_tmp/repo` commit `301b9ec`, path `reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | Matches input C of the auth-boundaries report; states bsdsocket name binding UNKNOWN |
| `RESEARCH_SUMMARY.md` | `.pz_tmp/mariko` (local clone) | 130,375 | (not re-hashed here) | Lines 464–467 (S2 ACL/acquisition) and line 706 (public `SendMMsgNoMem`/`RecvMMsgNoMem` lead, no retail caller) |

**Note on `IPC_DISPATCH_AUTH_BOUNDARIES.md`:** it was not present in the working tree at repo HEAD. I located the exact-named file in the local git object database at commit `301b9ec` and read its blob. No similarly named file was substituted. Its content (AI Task 4.0, dispatch/authorization/request boundaries, verdict `PARTIAL_MAP`) matches the named input.

**Existing "Process Manager" evidence:** no separate Process Manager report exists in the scanned tree. In the supplied reports, "PM" means a **ProcessMessage function** inside `bsdsocket`. The separate system module `ProcessMana` is a KIP1 embedded in encrypted package2 (`ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §5.3, reported SHA-256 `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e`, supplied-report-only); no extracted binary is available. Any claim that depends on the `ProcessMana` module itself is **UNKNOWN**.

### 1.2 Matching 23.6.0 service and client artifacts

| Artifact | Path (relative to `.../switch/switch`) | Bytes | SHA-256 | Verified here |
|---|---|---:|---|---|
| bsdsocket NCA | `23.6.0/13e72855720adedf9ebdcf88a22f1e9d.nca` | 943,616 | `13e72855720adedf9ebdcf88a22f1e9dd27cc5199a20f11dd81bd38988fe2b14` | Yes, local hash |


## Correction (review, 2026-12-29)

The 143-handler inventory reconciles with the corrected dispatch report and the 143-row TSV. It was not independently re-disassembled for all 143 handlers: 13 compare-chain entries were not independently re-disassembled and rely on prior dispatch evidence. Verdict NOT_ESTABLISHED remains.
| bsdsocket `main` (NSO0, flags `0x3f`) | `Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` | Yes; build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` |
| bsdsocket `main.npdm` | same directory, `main.npdm` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | Yes, local hash |
| 23.6.0 `systemWeb` `main` | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | Yes |
| 23.6.0 `systemWeb` NPDM | same directory, `main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | Yes |
| 23.6.0 `openWeb` `main` | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | Yes |
| 23.6.0 `openWeb` NPDM | same directory, `main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | Yes (computed here; not listed in the matrix) |
| 23.6.0 `systemWeb` flat image (local helper copy) | `.pz_tmp/nifm_acq_work/systemWeb/main.flat.bin` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` | Yes; local decompressed NSO used only for string search |
| 23.6.0 `openWeb` flat image (local helper copy) | `.pz_tmp/nifm_acq_work/openWeb/main.flat.bin` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` | Yes; same use |
| `ProcessMana` KIP1 | Inside package2 title `0100000000000819` (encrypted INI1; not extracted locally) | 93,036 (reported) | `c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e` (reported only) | **No local binary; not tested** |

**Identity separation:**
- **Archive identity:** local hashes of NCA/main/NPDM/applets match the named reports and `ARTIFACT_IDENTITY_MATRIX.tsv`.
- **Internal build consistency:** `bsdsocket` main/NPDM hashes match the corrected dispatch report and v3 server-dispatch report; build-id recorded; applet NPDM/main hashes match the identity matrix; all are 23.6.0 artifacts.
- **Nintendo authenticity:** **NOT TESTED**. No signature or certificate chain check was done.
- **Physical-console attribution:** **UNKNOWN / NOT TESTED**. No console log or session ties these artifacts to a physical console.

### 1.3 Address convention

| Convention | Used for |
|---|---|
| **Flat decompressed NSO0 VMA**, `.text` at `0x0` (`.rodata` `0x122000–0x172A54`, `.data` `0x173000–0x199F98`, `.bss` `0xB10068`) | Every `bsdsocket main` address/VMA in this report (PM addresses, registration ADRs, string VMAs, vtable VMAs, handler VMAs) |
| **Flat decompressed NSO VMA**, `.text` at `0x0` | 23.6.0 applet string offsets quoted from `main.flat.bin` |
| **NPDM file offset** | NPDM token offsets (stated as file offsets) |

No ELF VA, NRO VA, compressed-NSO offset or runtime VA is mixed into these tables. Runtime VA would be loader-chosen module base + VMA; no module base is known here.

---

## 2. Task 1 — Reconciliation of the 143-handler inventory

### 2.1 Re-decode and TSV agreement

Verified locally with `tools/bsdsocket_reach_audit.py` (log `BSDSOCKET_REACHABILITY.log`): the four indexed dispatch tables were decoded again from the local `main` and compared against every row of `BSDSOCKET_DISPATCH_143.tsv`.

| PM (flat NSO0 VMA) | Mechanism | TSV rows | Re-decoded handlers | Default target | Mismatches vs TSV |
|---|---|---:|---:|---|---:|
| `0x6fc40` | compare-chain/inline | 1 | (not jump table) | — | 0 rows checked |
| `0x6ff00` | compare-chain/inline | 3 | (not jump table) | — | 0 rows checked |
| `0x70520` | compare-chain/inline | 1 | (not jump table) | — | 0 rows checked |
| `0x71e60` | halfword table `0x12ba9e`, base `0x71fb4`, range `0..0xc9` | 47 | 47 | `0x725c4` | 0 |
| `0x83f00` | byte table `0x12d43c`, base `0x84034`, range `0..0x64` | 35 | 35 | `0x840c0` | 0 |
| `0xb2410` | byte table `0x12e42c`, base `0xb2544`, range `0..0x68` | 22 | 22 | `0xb2584` | 0 |
| `0xb50b0` | compare-chain/inline | 3 | (not jump table) | — | 0 rows checked |
| `0xd1560` | compare-chain/inline | 5 | (not jump table) | — | 0 rows checked |
| `0xe8e70` | halfword table `0x1334ac`, base `0xe8fc4`, range `5..0x66` | 26 | 26 | `0xe9710` | 0 |
| **Total** | — | **143** | **130 indexed + 13 inline** | — | — |

TSV dispatch-kind counts: halfword-table 73, byte-table 57, compare-chain/inline 13; total 143. Log confirms `TOTAL_HANDLERS=143 expected=143 OK`.
The 13 compare-chain rows are taken from the corrected dispatch report and prior audit log; I did not re-verify each branch instruction in this run. Jump-table rows were re-decoded directly from the binary with zero mismatches.

### 2.2 Corrected missing groups

The corrected dispatch report header and `BSDSOCKET_HANDLER_INPUT_AUDIT.md` §2.2 list 27 previously omitted handlers:

| PM | Added command IDs (decimal) | Added count |
|---|---|---:|
| `0x6ff00` | 0 | 1 |
| `0x71e60` | 200, 201 | 2 |
| `0xb50b0` | 0 | 1 |
| `0xd1560` | 0, 1, 4 | 3 |
| `0xe8e70` | 12, 13, 15, 30, 31, 40–43, 50–52, 60–64, 100–102 | 20 |
| **Total** | — | **27** |

`116 + 27 = 143`. Every added row is present in the TSV and in the local decode.

### 2.3 Residual inconsistencies in the supplied dispatch report

The corrected report is authoritative for the count, but its tables still contain stale cells that this report does not copy:

- `0x71e60` is still labelled "45" commands; local decode gives **47**.
- `0xe8e70` is still labelled "6" commands; local decode gives **26**.
- `0xd1560` still lists `nsd:a` at MEDIUM confidence, while the same report's correction header says PM `0xe8e70` serves both `nsd:a` and `nsd:u`. Local evidence in §3.3 resolves this: `nsd:a` and `nsd:u` share registration function `0xe6c80`; `0xd1560` has no proven service name.
- `0x6ff00` old default `0x701e0` is a handler (command 0), not the error default; `BSDSOCKET_HANDLER_INPUT_AUDIT.md` §2.2 gives the true default `0x7009c`.

The old archived report's 114/116 counts and its 2-command `0xd1560` / 6-command `0xe8e70` tables are superseded and contradicted by the local decode.

### 2.4 Selected handlers

All three selected handlers belong to PM `0x71e60`:

| Cmd | TSV handler VMA | Label (report, not symbol-proven) |
|---:|---|---|
| `0x15` (21) | `0x74bf0` | SetSockOpt |
| `0x1d` (29) | `0x75960` | RecvMMsg |
| `0x1e` (30) | `0x75b40` | SendMMsg |

Their wrapper→implementation chains (`0x6d3a0`, `0x6b7f0`, `0x6be70`) are VERIFIED in `BSDSOCKET_HANDLER_INPUT_AUDIT.md` §4 and its log. Those labels are report labels, not proven API names.

---

## 3. Task 2 — Service names and PM registration mapped to dispatch groups

Terminology: **PM** = ProcessMessage dispatch function in `bsdsocket main`. The registration code in `main` is the server's own service-name registration; no `ProcessMana` KIP binary is available (§1.2).

### 3.1 NPDM host list and main-binary strings (VERIFIED locally)

The `main.npdm` host table contains nine service-name tokens at NPDM file offsets: `bsd:a` `0x2f1`, `bsd:nu` `0x2f7`, `bsd:s` `0x2fe`, `bsd:u` `0x304`, `dns:priv` `0x30a`, `ifcfg` `0x313`, `nsd:a` `0x319`, `nsd:u` `0x31f`, `sfdnsres` `0x325`. The same NPDM also contains client-ACL tokens such as `fatal:u`, `fsp-srv`, `psc:l`, `psc:m`, `set:sys`, `srepo:u`, `time:al`, `time:su` (file offsets `0x32e` onward); those are not host services.

In `main` (.rodata, flat NSO0 VMA), eight names are present and one is absent:

| Name | `main` string VMA | Registration ADR (instruction VMA) | Registration function |
|---|---|---|---|
| `bsd:u` | `0x12c270` | `0x70f48` `adr x8, #0x12c270` | `0x70f30` |
| `bsd:a` | `0x12c276` | `0x70fc0` `adr x8, #0x12c276` | `0x70f30` (same function) |
| `bsd:s` | `0x12c27c` | `0x77938` `adr x8, #0x12c27c` | `0x77920` |
| `bsd:nu` | **ABSENT** | none found | none found |
| `ifcfg` | `0x12614c` | `0x81d74` `adr x8, #0x12614c` | `0x81d60` |
| `sfdnsres` | `0x12e495` | `0xb16b4` `adr x8, #0x12e495` | `0xb16a0` |
| `dns:priv` | `0x12e49e` | `0xb1718` `adr x8, #0x12e49e` | `0xb1700` |
| `nsd:u` | `0x133129` | `0xe6c9c` `adr x9, #0x133129` | `0xe6c80` |
| `nsd:a` | `0x13312f` | `0xe6cb0` `adr x9, #0x13312f` | `0xe6c80` (same function) |

All eight ADR sites were disassembled and asserted locally (`BSDSOCKET_REACHABILITY.log`). `bsd:nu` is absent from `main` by byte search (`0x122000` onward). This does not prove `bsd:nu` cannot be served (the NPDM declares it), but no registration path for it exists in this binary.

### 3.2 Vtable-to-PM and vtable-to-registration data links (VERIFIED locally)

Each of these qwords was read from `main` at the stated flat VMA:

| Vtable base | Slot | Value | Meaning |
|---|---:|---|---|
| `0x1738c8` | `+0x10` | `0x6fc40` | session PM |
| `0x1738c8` | `+0x18` | `0x6ff00` | session PM |
| `0x1738c8` | `+0x20` | `0x70520` | session PM |
| `0x1738c8` | `+0x50` | `0x70f30` | **`bsd:u`/`bsd:a` registration function** |
| `0x173ad0` | `+0x30` | `0x71e60` | socket PM (selected handlers) |
| `0x173ad0` | `+0x60` | `0x77920` | **`bsd:s` registration function** |
| `0x1749c8` | `+0x10` | `0x83f00` | PM |
| `0x175130` | `+0x38` | `0xb2410` | PM |
| `0x175130` | `+0x40` | `0xb50b0` | PM |
| `0x175880` | `+0x10` | `0xd1560` | PM |
| `0x176878` | `+0x10` | `0xe8e70` | PM |

These links are direct: for `bsd:u`/`bsd:a` and `bsd:s`, the registration function pointer and the PM pointer sit in the same vtable. For `ifcfg`, `sfdnsres`, `dns:priv` and `nsd:u`/`nsd:a`, no registration-function pointer was found in the corresponding vtable by qword scan; the name-to-PM edge for those rests on the dispatch report's vtable-grouping + code-proximity method and is **INFERRED**.

### 3.3 Service-to-dispatch-group table

| Service (NPDM host) | Registration (local) | Dispatch group / PMs | Binding status | Evidence |
|---|---|---|---|---|
| `bsd:u` | `0x70f30`, ADR `0x70f48` | session `0x6fc40`/`0x6ff00`/`0x70520`; socket PM `0x71e60` | VERIFIED data link to session group; socket PM `0x71e60` INFERRED (report HIGH + architecture note) | vtable `0x1738c8` holds both the session PMs and `0x70f30`; `0x173ad0` holds `0x71e60`; dispatch report §3 Final Binding |
| `bsd:a` | `0x70f30`, ADR `0x70fc0` | same as `bsd:u` | same as `bsd:u`; this is the only socket variant in the 23.6.0 browser applet ACLs | same function as `bsd:u` (local) |
| `bsd:s` | `0x77920`, ADR `0x77938` | session group; socket PM `0x71e60` | VERIFIED data link to `0x173ad0` (contains both `0x77920` and `0x71e60`); session group INFERRED | vtable `0x173ad0` slots `+0x30` and `+0x60` |
| `bsd:nu` | none in `main` | UNKNOWN | **UNKNOWN** | NPDM host token only; report assumed shared class without a local string |
| `ifcfg` | `0x81d60`, ADR `0x81d74` | `0x83f00` (35 handlers) | INFERRED (report HIGH, registration ADR near PM, PM in vtable `0x1749c8`) | dispatch report §3; local vtable read |
| `sfdnsres` | `0xb16a0`, ADR `0xb16b4` | `0xb2410` (22 handlers) | INFERRED (report HIGH, registration ADR near PM, PM in vtable `0x175130`) | dispatch report §3; local vtable read |
| `dns:priv` | `0xb1700`, ADR `0xb1718` | `0xb50b0` (3 handlers) | INFERRED (report HIGH, registration ADR near PM, PM in vtable `0x175130`) | dispatch report §3; local vtable read |
| `nsd:u` | `0xe6c80`, ADR `0xe6c9c` | `0xe8e70` (26 handlers) | INFERRED to PM `0xe8e70` (report HIGH; PM in vtable `0x176878`); shared registration function with `nsd:a` VERIFIED | local ADR disassembly; dispatch report correction header; Task 6 audit §2.3 |
| `nsd:a` | `0xe6c80`, ADR `0xe6cb0` | `0xe8e70` (26 handlers) | same as `nsd:u`; old `0xd1560` assignment refuted | same function `0xe6c80`; Task 6 audit §2.3 |
| **(PM `0xd1560`)** | no service name matched | `0xd1560` (5 handlers) | **UNKNOWN** | PM present in vtable `0x175880+0x10`; no registration/string links it to a hosted service in available artifacts |

**Process Manager system module:** if "Process Manager registration" means registration performed by the `ProcessMana` KIP, that module's binary is not available (encrypted package2, §1.2), so that branch is **UNKNOWN**. The registration facts above are from `bsdsocket main` itself.

**Dispatch report vs auth-boundaries report:** `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.3 and `IPC_SERVER_DISPATCH_DECODE.md` §4.7 treat `bsdsocket` service-name-to-PM binding as UNKNOWN. The later corrected dispatch report supplies HIGH/MEDIUM bindings by vtable grouping and locality. This report adopts those bindings only as **INFERRED**, except where a direct local vtable data link exists (noted above).

---

## 4. Task 3 — Client service acquisition to dispatch entry and selected handler

### 4.1 Stage trace

| Stage | Evidence | Status |
|---|---|---|
| **S0 — ACL declaration (client permission)** | 23.6.0 `systemWeb` and `openWeb` NPDM ACL token checks (local): `bsd:a=True`, `nsd:u=True`, `sfdnsres=True`; `bsd:u=False`, `bsd:s=False`, `bsd:nu=False`, `nsd:a=False`, `ifcfg=False`, `dns:priv=False`. 23.0.0/23.5.0 applet ACL lists are identical to each other and unchanged at 23.6.0 per `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.1 and `RESEARCH_SUMMARY.md` S2 (lines 464–466). | VERIFIED as declaration; **permission only**, no command IDs or authorization semantics |
| **S1 — Static service acquisition callsite** | `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.2: `bsd:a` = DIRECT literal→acquire wrapper (NSO VMA, 23.0.0/23.5.0 applet evidence, report D §4.2/E §4.3); `nsd:u` = DIRECT literal `0x9d3ddc` → `0x6070f8` → `0x60a0f0` (report E §4.3). v3 server-dispatch report §4.1 acquired lists include `bsd:a`, `nsd:u`, `sfdnsres` for both 23.6.0 applets. Local 23.6.0 flat images contain the name literals: `systemWeb` `bsd:a` `0x9dbdac`, `nsd:u` `0x9d95dc`, `sfdnsres` `0x9dc950`; `openWeb` `bsd:a` `0x9d65ac`, `nsd:u` `0x9d3ddc`, `sfdnsres` `0x9d7150`. | VERIFIED literals and cited acquisition paths; **static only**, not runtime acquisition. `RESEARCH_SUMMARY.md` line 466 warns the same for `bsd:a`/`nsd:u`. |
| **S2 — Server registration / dispatch entry** | `bsdsocket main` hosts the services (NPDM host list); `bsd:a` registers through `0x70f30` at `0x70fc0`; PM `0x71e60` is in vtable `0x173ad0` with `bsd:s` registration `0x77920` (`+0x60`). PM `0x71e60` SFCI header checks and halfword dispatch reach `0x74bf0` (cmd `0x15`), `0x75960` (`0x1d`), `0x75b40` (`0x1e`) (`BSDSOCKET_HANDLER_INPUT_AUDIT.md` §4; log `TOTAL_HANDLERS=143`). | Dispatch entries VERIFIED statically; **`bsd:a` → PM `0x71e60` edge INFERRED** (vtable/class + locality), not proven by runtime handle trace |
| **S3 — Selected handler entry** | Wrappers `0x74bf0`, `0x75960`, `0x75b40` at TSV rows cmd 21/29/30; raw IPC length checks at `0x74c50` (`subs x8,x8,#0xc`), `0x759d4` (`#0x20`), `0x75ba0` (`#0xc`); implementation thunks resolve through `0x173350+0xc8/+0x108/+0x110` to `0x6d3a0`, `0x6b7f0`, `0x6be70`. | VERIFIED statically inside `main` (prior audit, log landmarks); downstream sinks `0x51bb0`/`0x517a0`/`0x51290` PARTIAL (Task 6 L1) |
| **S4 — Client command builder** | `IPC_DISPATCH_AUTH_BOUNDARIES.md` §5/§6.4 and v3 report §4.2: only a shared-marshaller subset of 22 constant command IDs was extracted from 23.6.0 applets; 11 bind to `ns:web`/`ns:sweb`, the other 11 have UNKNOWN service binding; none is attributed to `bsdsocket`; interface-specific marshallers were not extracted (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.1 item 5). | **UNKNOWN**: no client builder for `0x15`, `0x1d`, `0x1e` on `bsd:a` is shown |
| **S5 — Per-command authorization** | `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.4/§7.1 item 1: no server-side per-command authorization (ProgramId/capability/session/handle/state) established for `bsdsocket`; request-context vtable method implementations not decoded (item 2; v3 report §4.8). | **UNKNOWN** |
| **S6 — Runtime reachability** | No console/emulator run; no runtime log supplied; `RESEARCH_SUMMARY.md` line 706 reports no retail caller, service permission path or stock-state trigger for the public `SendMMsgNoMem`/`RecvMMsgNoMem` lead. | **NOT TESTED / UNKNOWN** |

### 4.2 Resulting end-to-end statement

A 23.6.0 browser applet is statically permitted (`bsd:a` ACL) and contains a static `bsd:a` acquisition path and the `bsd:a` literal. The server registers `bsd:a`, and PM `0x71e60` statically reaches wrappers `0x74bf0`/`0x75960`/`0x75b40`. **However:** (a) the `bsd:a` → PM `0x71e60` binding is inferred; (b) no client command builder sends `0x15`/`0x1d`/`0x1e` to `bsd:a`; (c) per-command authorization is not decoded; (d) no runtime acquisition or dispatch was observed. Therefore no complete retail client → selected handler chain is established. The selected-handler labels (SetSockOpt/RecvMMsg/SendMMsg) remain report labels, not symbol proof.

---

## 5. Task 4 — `nsd:a` versus `nsd:u`

| Item | `nsd:a` | `nsd:u` | Evidence |
|---|---|---|---|
| NPDM host list | Present (`0x319`) | Present (`0x31f`) | local NPDM token parse |
| `main` string | `0x13312f` | `0x133129` | local byte read |
| Registration function | `0xe6c80` (ADR `0xe6cb0`) | `0xe6c80` (ADR `0xe6c9c`) | local disassembly; same function |
| Dispatch group | PM `0xe8e70`, 26 handlers | PM `0xe8e70`, 26 handlers | Task 6 audit §2.3; corrected dispatch report header; local vtable `0x176878+0x10 = 0xe8e70` |
| Separate command table or permissions in `main`? | None shown | None shown | one registration function, one PM table |
| 23.6.0 browser applet ACL | **Absent** | **Present** | local NPDM token check (`nsd:a=False`, `nsd:u=True`) |
| Old dispatch-report assignment | `0xd1560` MEDIUM "by elimination" | `0xe8e70` | contradicted by same report's correction note + shared registration function; `0xd1560` binding stays UNKNOWN |

Conclusion: the artifacts show no separate `nsd:a` / `nsd:u` registration or command dispatch. They share the registration function and the 26-handler PM `0xe8e70`. The only observed permission difference is at the client ACL level: the 23.6.0 browser applets declare `nsd:u` but not `nsd:a`. Whether other retail clients are permitted `nsd:a` is **UNKNOWN** (no other client ACL was examined). Whether `nsd:u` and `nsd:a` sessions receive different server-side per-command authorization is **UNKNOWN** (not decoded).

---

## 6. Task 5 — Layer separation and unsupported edges

### 6.1 Layer separation

| Layer | Established | Not established |
|---|---|---|
| **ACL declarations** | 23.6.0 `systemWeb`/`openWeb` NPDM declare `bsd:a`, `nsd:u`, `sfdnsres` (local). 23.0.0/23.5.0 lists unchanged per named reports. `bsd:nu`/`bsd:u`/`bsd:s`/`nsd:a`/`ifcfg`/`dns:priv` absent from these applet ACLs. | ACL is not command permission and does not show a command or session reaches a handler (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.1, §7.3). |
| **Service availability** | 23.6.0 `bsdsocket main` exists, hash verified; NPDM host list has 9 names; 8 names have local strings and registration ADRs; PMs `0x6fc40`, `0x6ff00`, `0x70520`, `0x71e60`, `0x83f00`, `0xb2410`, `0xb50b0`, `0xd1560`, `0xe8e70` exist with 143 total handlers (local decode). | `bsd:nu` registration path in `main` UNKNOWN; PM `0xd1560` service UNKNOWN; no 23.0.0/23.5.0 `bsdsocket` server binary in scope (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.3, §7.1 item 6); `ProcessMana` KIP binary unavailable. |
| **Caller presence** | 23.6.0 applet flat images contain `bsd:a`/`nsd:u`/`sfdnsres` literals (local offsets in §4.1); named reports record static acquisition paths for `bsd:a` and `nsd:u` (23.0.0/23.5.0 applets) and acquired lists for 23.6.0 applets. | No runtime acquisition observed; no client builder for `0x15`/`0x1d`/`0x1e` attributed to `bsdsocket` (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §5, §6.4); exhaustive interface-specific client inventory missing. |
| **Service-name → dispatch entry** | `bsd:u`/`bsd:a` registration function is in vtable `0x1738c8` with session PMs; `bsd:s` registration function is in vtable `0x173ad0` with PM `0x71e60` (local data links). | Name-to-PM edge for `0x71e60` is class/locality inferred, not runtime; `ifcfg`/`sfdnsres`/`dns:priv`/`nsd:*` edges inferred from report grouping/proximity; no `ProcessMana` evidence. |
| **Proven command reachability** | Inside the server, PM `0x71e60` command `0x15`→`0x74bf0`→`0x6d3a0`, `0x1d`→`0x75960`→`0x6b7f0`, `0x1e`→`0x75b40`→`0x6be70` is statically VERIFIED (prior audit; log; TSV). | No retail client command frame is shown to arrive; no session handle/authorization proof; no runtime log. Downstream sinks partial (Task 6 L1). |

### 6.2 Unsupported edges (all UNKNOWN) and exact artifacts needed

| # | Unsupported edge | Status | Exact artifact needed to close |
|---|---|---|---|
| U1 | `bsd:a` session actually binds to PM `0x71e60` at runtime | UNKNOWN (static vtable/class evidence only) | Compiled registration wiring proving the service object's vtable pointer (constructor/static-init xref to `0x173ad0`), or a benign runtime trace on the project-owned test setup showing requested name, session handle, PM entry `0x71e60` and module base |
| U2 | `bsd:nu` registration and dispatch group | UNKNOWN | Artifact showing how the NPDM host entry `bsd:nu` is registered (another binary/module table or runtime registration log); note `main` has no `bsd:nu` string or ADR |
| U3 | Service name served by PM `0xd1560` (5 handlers) | UNKNOWN | Registration/xref table or runtime trace linking a hosted name to `0xd1560`; current evidence has no link |
| U4 | `ifcfg`→`0x83f00`, `sfdnsres`→`0xb2410`, `dns:priv`→`0xb50b0`, `nsd:*`→`0xe8e70` direct registration-to-PM wiring | INFERRED (report HIGH) / edge not locally direct | For each: constructor/static-init xref or relocation linking its registration function (`0x81d60`, `0xb16a0`, `0xb1700`, `0xe6c80`) to the corresponding vtable/PM, or runtime handle trace |
| U5 | Retail applet sends command `0x15`, `0x1d` or `0x1e` on `bsd:a` | UNKNOWN | 23.6.0 applet interface-specific marshaller extraction: callsite → CMIF builder with command word `0x15`/`0x1d`/`0x1e` and the `bsd:a` session/target; missing from `IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.1 item 5 |
| U6 | Server-side per-command authorization for `bsd:a` → those handlers | UNKNOWN | Decoded request-context vtable methods (`[x8+0x20/0x28/0x38/0x48/0x50]`) and any identity/session/capability checks in PM `0x71e60` dispatch path; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.1 items 1–2 |
| U7 | Runtime acquisition and handler entry observed on a real setup | NOT TESTED | Benign runtime log on the project-owned test setup (no destructive test): service name requested, result, session handle, PM entry, command ID, wrapper VMA (`0x74bf0`/`0x75960`/`0x75b40`), module base |
| U8 | Registration through the `ProcessMana` system module | UNKNOWN | Extracted/decrypted `ProcessMana` KIP1 from package2 title `0100000000000819` with verified hash (reported `c6a85a9f...`, not locally available); `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §5.3 |
| U9 | Applet-of-record (23.0.0/23.5.0) server behavior | UNKNOWN | Matching 23.0.0/23.5.0 `bsdsocket` server `main` binaries and NPDMs; only 23.6.0 exists in the local tree (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.3, §7.1 item 6) |
| U10 | Downstream effect after handler entry (`0x51bb0`, `0x517a0`, `0x51290`) | PARTIAL (prior audit L1) | Complete disassembly of the three sinks to final copy/index/syscall use; needed for any impact statement, not for reachability |
| U11 | Client permitted to call `nsd:a` (any retail title) | UNKNOWN | NPDM/ACL and acquisition artifact for a retail client that declares `nsd:a`; the 23.6.0 browser applets do not |

---

## 7. Task 6 — Verdict

| Candidate verdict | Applies? | Rationale |
|---|---|---|
| `RETAIL_REACHABILITY_CONFIRMED` | No | No client command builder, no runtime acquisition/dispatch log, no per-command authorization proof for `0x15`/`0x1d`/`0x1e` on `bsd:a`; name-to-PM binding inferred. |
| `NOT_ESTABLISHED` | **Yes** | Some static edges are verified (143 inventory, registration strings/ADRs, vtable data links, server dispatch to wrappers, applet ACL declarations), but no complete retail client → selected handler chain is proven. Every missing edge is listed in §6.2. |
| `PARTIAL` | Describes the static edge coverage, not the overall verdict | Static coverage is partial; using `PARTIAL` as the final verdict could be read as partial retail reachability, which is not proven. |
| `UNKNOWN` | No (not overall) | Many edges are verified statically; the overall result is more specific than wholly unknown and is recorded as not established. |

**Required verdict: `NOT_ESTABLISHED`.** No vulnerability, crash, exploit primitive, privilege escalation or jailbreak is claimed. The prior Task 6 input-validation check gaps are a separate static observation and do not establish retail reachability.

### 7.1 Counter-evidence and corrections applied

- Old dispatch report counts (114/116, 45/6/2 handlers) are contradicted by local decode (143; `0x71e60` 47; `0xe8e70` 26; `0xd1560` 5).
- Old `nsd:a -> 0xd1560` MEDIUM binding (assigned by elimination) is contradicted by the corrected report header and local shared registration function `0xe6c80`; `0xd1560` is left UNKNOWN.
- v3 server-dispatch report and `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.3/§6.5 treat `bsdsocket` service-name binding as UNKNOWN; this report accepts the later corrected report's bindings only as INFERRED unless a local direct vtable link exists.
- ACL presence for `bsd:a`/`nsd:u` is permission only; static literal/callsite presence is not runtime execution (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.3–§7.4; `RESEARCH_SUMMARY.md` line 466).
- The 23.6.0 browser applets do **not** list `bsd:u`, `bsd:s` or `bsd:nu` in their ACLs; only `bsd:a` among the socket variants is permitted. This narrows, and does not prove, the retail path.
- Public documentation was not used to infer reachability. `RESEARCH_SUMMARY.md` line 706 states public `SendMMsgNoMem`/`RecvMMsgNoMem` reports have no established retail caller, permission path or stock-state trigger.

---

## 8. Supporting tables, scripts and logs

| File | Purpose |
|---|---|
| `BSDSOCKET_RETAIL_REACHABILITY.md` | This report |
| `BSDSOCKET_REACHABILITY.log` | Read-only verification log: artifact hashes, TSV counts, jump-table re-decode comparisons, NPDM/main strings, registration ADR assertions, vtable qword assertions, applet ACL/string checks |
| `BSDSOCKET_SERVICE_MAP.tsv` | 10-row service-to-registration-to-dispatch-group map (9 NPDM host names plus unbound PM `0xd1560`) |
| `BSDSOCKET_DISPATCH_143.tsv` | Existing 143-row handler inventory (input) |
| `BSDSOCKET_SELECTED_TRACE.tsv` | Existing selected-handler field trace (input) |
| `tools/bsdsocket_reach_audit.py` | Reproduces the log and service map (`python tools/bsdsocket_reach_audit.py`, exit 0) |
| `tools/bsdsocket_input_audit.py` | Existing read-only NSO0 loader/disassembler helper |

---

## 9. Self-review checklist (prompt point by point)

| Requirement / check | Result | Evidence |
|---|---|---|
| Work only from exact named reports/artifacts; absent input branch -> UNKNOWN; no substitution | **DONE** | All named inputs read by exact filename; `IPC_DISPATCH_AUTH_BOUNDARIES.md` located as exact-named blob at commit `301b9ec` (35,457 B, `fd07af...`), not a substitute; no similarly named file used. No input branch was left missing. |
| Record filename, firmware/build label, byte size and SHA-256 for available artifacts; separate archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | **DONE** (authenticity/console NOT TESTED) | §1.1–§1.2 give size/SHA-256 for all read artifacts; §1.2 separates identity layers; Nintendo authenticity and console attribution explicitly NOT TESTED/UNKNOWN. `ProcessMana` KIP marked supplied-report-only. |
| State address convention for every address; do not mix conventions | **DONE** | §1.3: flat NSO0 VMA for `main` and applet flat images; NPDM file offsets for NPDM tokens; no ELF/NRO/compressed/runtime addresses mixed. |
| Cite report section, path, hash, disassembly, test or log for material claims | **DONE** (with inherited/report-only items labelled) | Inline citations to `IPC_DISPATCH_AUTH_BOUNDARIES.md` §, corrected dispatch report §, Task 6 audit §, log/TSV/script output, and local disassembly/qword reads. |
| Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | §3.3, §4.1, §6.1, §6.2, §7.1; counter-evidence in §2.3/§5/§7.1. |
| Task 1: Reconcile complete 143-handler inventory against supplied dispatch evidence | **DONE** | §2: TSV 143 rows; local re-decode of 4 jump tables matches 130 indexed rows with 0 mismatches; 13 compare-chain rows quoted from corrected report/audit; 27 corrected missing entries sum to 143. |
| Task 2: Map service names and Process Manager registration to dispatch groups | **DONE (with INFERRED/UNKNOWN edges)** | §3: 9 NPDM host names, 8 local strings/ADRs, vtable data links, dispatch-group table; `bsd:nu` and PM `0xd1560` UNKNOWN; `ProcessMana` KIP branch UNKNOWN. |
| Task 3: Trace client service acquisition to dispatch entry and selected handler | **PARTIAL** | §4: ACL, static acquisition and literals, server dispatch entry and selected wrappers traced; client command builder (S4), per-command authorization (S5) and runtime (S6) UNKNOWN/NOT TESTED; exact artifacts listed U1/U5/U6/U7. |
| Task 4: Distinguish `nsd:a` and `nsd:u` where artifacts show separate registrations/permissions | **DONE** | §5: shared function `0xe6c80`, shared PM `0xe8e70`; client ACL differs (`nsd:u` only); old `0xd1560` assignment refuted; other clients unknown. |
| Task 5: Separate ACL declarations, service availability, caller presence and proven command reachability | **DONE** | §6.1 layer table. |
| Task 6: Mark every unsupported edge UNKNOWN and list exact artifact needed to close it | **DONE** | §6.2 U1–U11 with exact artifacts. |
| Required verdict stated and matches evidence | **DONE** | `NOT_ESTABLISHED`; partial static coverage noted; no vulnerability/crash/exploit/privilege/jailbreak claim. |
| No inference of retail reachability from public documentation or ACL alone | **DONE** | §7.1: public docs not used; ACL treated as permission only; `RESEARCH_SUMMARY.md` line 706 quoted only for absence of established caller. |
| Verify addresses, hashes, counts and quoted instructions against actual binary/files; say honestly what was not analyzed | **DONE / HONEST** | All hashes/sizes in §1–§2 recomputed from local files or piped from git blobs; jump tables re-decoded; strings/ADRs/vtables asserted in script. Not independently re-disassembled here: the 13 compare-chain branch instructions (quoted from corrected report/prior audit), the 23.0.0/23.5.0 applet acquisition instruction paths (quoted from named reports; only 23.6.0 literal offsets and NPDM ACL tokens were checked locally), downstream sinks `0x51bb0`/`0x517a0`/`0x51290` (prior audit L1), and `ProcessMana` KIP (no binary). |
| Fix anything wrong or missing; list unfixable gaps openly | **DONE** | Corrected report's stale cells handled in §2.3; all remaining gaps in §6.2; no result hidden. |
| Required output file `BSDSOCKET_RETAIL_REACHABILITY.md` with plain-language summary and final Self-review | **DONE** | This file; summary at top; this section at end. Supporting log/TSV/script delivered. |

**Self-review conclusion:** Checklist is DONE except Task 3, which is honestly PARTIAL: the client command-builder, per-command authorization and runtime edges are not proven. The `NOT_ESTABLISHED` verdict is consistent with that evidence.
