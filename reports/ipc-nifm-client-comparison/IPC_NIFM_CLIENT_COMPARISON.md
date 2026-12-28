# IPC_NIFM_CLIENT_COMPARISON.md

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** AI Task 5.0 — nifm Client vs Server Command Comparison (Phase 7)
**Date:** 2026-12-28
**Firmware in scope:** Horizon OS 23.6.0 (nifm server and the named 23.6.0 web applets)
**Analyst host:** Windows 11; Git Bash, Windows `curl`, Python 3; report-text parsing and JSON checks only. No binary disassembly was possible in this task.

**Claim labels used in this report:**
- **VERIFIED (document)** — directly supported by the fetched text of a named report or by a fetch result of the named repository/task page. This is not byte-level verification of a Nintendo binary.
- **VERIFIED (bytes)** — directly supported by inspected bytes of the named binary artifact at the stated address. **No claim in this report has this label**, because no nifm or applet binary was available.
- **CARRIED FORWARD** — stated by a prior report and quoted here as a prior claim. It was **not** re-verified against bytes in this task.
- **INFERRED** — supported by evidence but not conclusively established.
- **UNKNOWN** — insufficient evidence in the available artifacts.

---

## 0. Address Convention

- **Server addresses** (nifm) in this report are VMAs in the **LZ4-decompressed flat NSO image** of the nifm `main` file (NSO0, ProgramId `010000000000000f`). In that image `.text` starts at VMA `0x0`. They are **not** file offsets in the compressed NSO0 container and **not** runtime VAs (runtime VA = loader-chosen module base + VMA). Every server address below is quoted from `IPC_NIFM_DISPATCH.md`; **no server address was newly derived here**.
- **Client callsite addresses** quoted from `IPC_SERVER_DISPATCH_DECODE.md` are VMAs in the **decompressed NSO0 image** of the 23.6.0 applet `main` files (`.text` at `0x0`), same convention. **No client address was newly derived or re-verified here.**
- All addresses are hexadecimal.

---

## 1. Executive Summary

The task asks: *which nifm commands do retail clients actually send, and do client and server command sets match?*

**Principal results:**

1. **VERIFIED (document): the task's two inputs exist, but they name no client binary that is available.** `reports/ipc-nifm-dispatch/IPC_NIFM_DISPATCH.md` names only nifm **server** artifacts (compressed `main`, decompressed image, `main.npdm`). `reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md` names 23.6.0 client artifacts (the `systemWeb` and `openWeb` `main` NSO0 images and the BrowserDll NRO set) with sizes and SHA-256. **None of those client binaries exists in the `KriskoAdam/project-zero-website` repository tree, none was present in the task workspace, and none was attached to the task page.** The task page (live site) offers only a drag-and-drop upload box and no download.

2. **Step 1 could not be performed: 0 nifm client command builders were extracted.** Without the 23.6.0 applet binaries (or any other retail client binary), an instruction-level extraction of per-service client builders is impossible. `IPC_NIFM_DISPATCH.md` itself records "Client comparison: UNKNOWN — per-service client builders not available".

3. **The server-side baseline is quoted, not re-verified.** The Phase 6 report publishes 6 ProcessMessage functions and **99 command-table rows: 98 implemented handlers + 1 default-error slot** (PM5 command 7). The report text, however, says PM3 implements 57 commands (IDs 1–57) while its published PM3 table has only **56 rows and no row for command ID 3**. This internal inconsistency is flagged in §4.2 and §9.

4. **Known retail client IDs do not reach a nifm comparison.** The only retail client command IDs known from prior reports are the 22 unique IDs extracted from the shared marshaller of both 23.6.0 applets (23 callsites each). Of these, 11 (`0x1f34`–`0x1f3f` minus `0x1f36`) are bound to NS `ns:web`/`ns:sweb`; the other 11 (`0x01, 0x3e, 0x41, 0x64`–`0x67`, `0xcb`, `0x3a1`, `0x44c`, `0x2328`) have **UNKNOWN** service binding. **No known retail client command ID is attributed to nifm.** Only `0x01` numerically coincides with a nifm server command ID (command 1 in PM1, PM3 and PM5); this is a number collision with no client-to-nifm evidence behind it.

5. **Result:** the comparison table (§5) lists all published server command rows with client evidence = **UNKNOWN (no client binary)**. Server commands without retail client evidence = all 98 implemented commands (this means "not observable", not "not used"). Client commands without a server handler = none can be identified for nifm. Mismatches with addresses = **none can be flagged**.

**FINAL VERDICT: UNKNOWN** (see §12).

---

## 2. Artifact Provenance

### 2.1 Input reports consulted (fetched 2026-12-28 from `raw.githubusercontent.com/KriskoAdam/project-zero-website/main/`)

| Repository path | Bytes | SHA-256 of fetched file | Git blob SHA | Label |
|---|---:|---|---|---|
| `reports/ipc-nifm-dispatch/IPC_NIFM_DISPATCH.md` | 26,540 | `536f35219232144fd4a20db15a3c84ead7e7ea0bf63f2c3c352b808c211d7ecb` | `ac00be5c08a4a32c1944546f7135193f70d2cfea` | VERIFIED (document) |
| `reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md` | 10,722 | `ef882f7d9a5d0d756962359a9f872b1958fa7e37e947d953cacfc16c4282769f` | `426c360c77ee37b2337d02a841f9b79349fd3990` | VERIFIED (document) |
| `reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` (Phase 5; source of the 22 shared-marshaller IDs and client callsites) | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | `0076d1c0eb57d8b589d2ad3f94e57a6b3561d8fa` | VERIFIED (document) |

The fetched sizes match the `size` values returned by the GitHub contents API for `IPC_NIFM_DISPATCH.md` and `ARTIFACT_ACQUISITION_236.md`, and the computed git blob SHA-1 of `IPC_NIFM_DISPATCH.md` matches the API `sha`. The `ARTIFACT_ACQUISITION_236.md` text includes a correction note dated 2026-12-28. `reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` (Phase 3) was also read as background; it does not contain nifm client builders.

### 2.2 Server artifacts named by `IPC_NIFM_DISPATCH.md` (not client artifacts)

| Artifact (as named) | ProgramId | Form | Bytes | SHA-256 (from report) | Present in repo / workspace? | Re-hashed here? |
|---|---|---|---:|---|---|---|
| nifm `main` (NSO0, compressed) | `010000000000000f` | NSO0 (flags `0x3f`) | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` | No | No |
| nifm `main.npdm` | `010000000000000f` | NPDM | 1,288 | `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` | No | No |
| `nifm_main.uncompressed` (decompressed flat image; path in report `NU5_EVIDENCE/23.6.0/nifm_main.uncompressed`) | `010000000000000f` | flat | 1,195,992 | `c926fe58fa8c7d91077980c0f7feb470017f9d24175b2f552a4a61c97702c546` | No | No |

**Client binaries named by `IPC_NIFM_DISPATCH.md`: none.** Its §2.2 only lists the nifm NPDM's hosted services (`nifm:a`, `nifm:s`, `nifm:u`) and the NPDM's own service-access list. Its §9 lists "Per-service nifm client builders from applets" as a missing artifact.

### 2.3 Client artifacts named by `ARTIFACT_ACQUISITION_236.md` (§2.1, §2.2)

| Artifact | ProgramId / title | Bytes | SHA-256 (from report) | Origin stated in report | Present in repo / workspace? |
|---|---|---:|---|---|---|
| `systemWeb` `main` (23.6.0, NSO0 decompressed) | `0100000000001042` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | NCA `2c500250512b7a14f504ac75e8388439.nca` → section0 → LZ4-decompressed NSO0 | No |
| `openWeb` `main` (23.6.0, NSO0 decompressed) | `0100000000001043` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | NCA `61f91ae041feca4c539e817513df0dc9.nca` → section0 → LZ4-decompressed NSO0 | No |
| `webkit_wkc.nro` (23.6.0, core_3 / `cfi_nncfi`) | BrowserDll | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | `BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | No |
| `oss_wkc.nro` (23.6.0) | BrowserDll | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | same directory, `.nro.lz4` | No |
| `peer_wkc.nro` (23.6.0) | BrowserDll | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | same directory, `.nro.lz4` | No |
| `cairo_wkc.nro` (23.6.0) | BrowserDll | 479,232 | `d453d0ed9df2a321073652b4b076c851b967e092743af8ce8e79763ca056f78f` | same directory, `.nro.lz4` | No |
| `libfont.nro` (23.6.0) | BrowserDll | 323,584 | `9485b213a121f789e36d6b1102273ad20c73f71ed921ca94f990eff280117cda` | same directory, `.nro.lz4` | No |

Additionally, `ARTIFACT_ACQUISITION_236.md` names the 23.6.0 NPDMs `systemWeb main.npdm` (1,552 bytes, `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608`) and `openWeb` NPDM (the Phase 5 v3 report gives the `systemWeb` NPDM hash; the `openWeb` NPDM hash was not listed in §2.2 of v3). The 23.0.0 and 23.5.0 applet `main.nso` files (sizes 12,345,344 / 12,320,772 / 12,369,928 / 12,341,252; SHA-256 listed in Phase 3 §2.1) are also absent and are **wrong-build** for the 23.6.0 nifm server. The `openWeb` 23.6.0 `main.npdm` is named in the Phase 5 v3 report but no hash was listed there; do not rely on an unlisted hash.

### 2.4 Availability check performed in this task (VERIFIED, document/repository level)

- **Repository tree:** the full recursion of `KriskoAdam/project-zero-website` (`main`) was listed through the GitHub API. Under `reports/` there are only Markdown files, `.zip` bundles, and a few text/script evidence files. No `.nso`, `.nro`, `main` (no extension), `.nca`, or firmware image is stored. `reports/ipc-nifm-client-comparison/` does not exist yet (HTTP 404 on the expected output path), and the live task page lists TASK 5.0 `ipc-nifm-client-comparison` as an active task.
- **Task workspace:** no file matching `*nifm*`, `*.nso`, `*.nro`, `*qlaunch*`, or `*NU5*` exists in the task workspace; the workspace is a Roblox/Rojo project unrelated to the Switch corpus.
- **Consequence:** 0 of the named client binaries are available. All hash and size values in §2.2–§2.3 are quoted from the prior reports; they were **not** independently re-derived here.

---

## 3. Steps Performed Against the Task Steps

| Task step | Status | What was done / why not |
|---|---|---|
| 1) Extract nifm client command builders from retail artifacts | **NOT PERFORMED — blocked** | No retail client binary is available (§2.3–§2.4). No builder, callsite, or command ID was extracted. |
| 2) Table: command ID \| client evidence \| server handler | **Done for the server side (quoted); client column = UNKNOWN** | §5. Server rows are transcribed from `IPC_NIFM_DISPATCH.md` and are included in full in this report. A local text check against the fetched report matched 99/99 rows with 0 handler mismatches; the table in §5 is the complete result. |
| 3) List server commands with no retail client; client commands with no server handler | **Done within available evidence** | §6. All server commands lack client evidence; no nifm client command can be named. |
| 4) Flag any mismatch with addresses | **Done within available evidence: none flagged** | §7. No mismatch can be shown; the only numeric coincidence (`0x01`) is listed with its server addresses and is not treated as evidence. |

**How step 1 would be done if the binaries were supplied** (method note, not a result): take the decompressed 23.6.0 `systemWeb`/`openWeb` `main` images (verify SHA-256 `e671165c…` / `73858093…`), scan for `bl` targets `0x2dad70` / `0x2dace0` with a nearby `mov w2,#imm` to enumerate the shared-marshaller IDs, then enumerate interface-specific SFCI-header builders and follow the session-acquisition path for the `nifm:s` literal to bind a command ID to nifm. None of these addresses or callsites is newly claimed here.

---

## 4. Scope Notes on the Server Baseline (quoted, not re-verified)

### 4.1 ProcessMessage set (CARRIED FORWARD)

| PM | ProcessMessage VMA | Stated role in `IPC_NIFM_DISPATCH.md` | Commands (published) | Confidence in source report |
|---|---|---|---|---|
| PM1 | `0x32550` | Initial-session `IStaticService` for `nifm:a`, `nifm:s`, `nifm:u` | 0–4 (5) | PM1 = PM for initial session is **INFERRED** in the source report (factory-to-vtable trace not completed) |
| PM2 | `0x81f50` | Standalone SFCI-validating function, not in the sub-object vtable | 4, 5 (2) | Role **UNKNOWN** in the source report |
| PM3 | `0x82330` | `IGeneralService` sub-object | published table: 56 rows (1–57, no row for 3) | Source report text contradicts its own table count |
| PM4 | `0x878c0` | Sub-object | 0–5 (6) | Quoted |
| PM5 | `0x88060` | Sub-object | 0–26; command 7 default error (26 implemented) | Quoted |
| PM6 | `0x898a0` | Sub-object | 0–2 (3) | Quoted |

### 4.2 Count inconsistency in the server baseline (VERIFIED, document)

A local text parse of the published tables in `IPC_NIFM_DISPATCH.md` §4.3–§4.8 (performed for this task; the counting result is stated here) gave:

- 99 data rows total: PM1 5, PM2 2, PM3 56, PM4 6, PM5 27 (26 implemented + command 7 default error), PM6 3.
- Implemented handlers = 98 (5 + 2 + 56 + 6 + 26 + 3). This reproduces the report's "Total: 98 implemented".
- The report's own prose says PM3 implements **57** commands (IDs 1–57) and calls the PM3 table "56 implemented commands"; a correction paragraph says "index 2 → cmd 3" and "All 57 entries (cmds 1–57)", but **the table has no command 3 row and no handler address for command 3**. If PM3 had 57 implemented commands, the total would be 99, not 98.
- Therefore: **PM3 command 3's server handler = UNKNOWN** from the published report, and the server command total is 98 implemented per the tables (99 if the prose is right). This must be re-checked against the nifm binary before any client/server match verdict could be called.

---

## 5. Command Comparison Table

**Self-contained note:** this Markdown file is the only file submitted for this task. Every count, hash, command row and address used by the conclusions is written in this file. No external script, JSON file, or spreadsheet is needed to read it.

**Client evidence column:** "UNKNOWN — no 23.6.0 (or other) retail client binary was available for builder extraction; no nifm client callsite is published in the named reports."  
**Server handler column:** VMA in the decompressed flat nifm `main` NSO image (`.text` at `0x0`), quoted from `IPC_NIFM_DISPATCH.md` §4.3–§4.8 (CARRIED FORWARD; not re-verified). The table includes the PM5 command 7 default-error slot and the PM3 command 3 gap row.

| PM | Cmd ID (dec) | Cmd ID (hex) | Client evidence | Server handler (VMA) | Server status |
|---|---:|---|---|---|---|
| PM1 | 0 | `0x00` | UNKNOWN — no client binary | `0x328bc` | Implemented |
| PM1 | 1 | `0x01` | UNKNOWN — no client binary | `0x32a10` | Implemented |
| PM1 | 2 | `0x02` | UNKNOWN — no client binary | `0x32bb0` | Implemented |
| PM1 | 3 | `0x03` | UNKNOWN — no client binary | `0x327f4` | Implemented |
| PM1 | 4 | `0x04` | UNKNOWN — no client binary | `0x32d10` | Implemented |
| PM2 | 4 | `0x04` | UNKNOWN — no client binary | `0x82090` | Implemented |
| PM2 | 5 | `0x05` | UNKNOWN — no client binary | `0x82230` | Implemented |
| PM3 | 1 | `0x01` | UNKNOWN — no client binary | `0x82650` | Implemented |
| PM3 | 2 | `0x02` | UNKNOWN — no client binary | `0x827c0` | Implemented |
| PM3 | 3 | `0x03` | UNKNOWN — no client binary | UNKNOWN — no row in published PM3 table; no handler address given | UNKNOWN (gap in source report) |
| PM3 | 4 | `0x04` | UNKNOWN — no client binary | `0x82960` | Implemented |
| PM3 | 5 | `0x05` | UNKNOWN — no client binary | `0x82b30` | Implemented |
| PM3 | 6 | `0x06` | UNKNOWN — no client binary | `0x82ca0` | Implemented |
| PM3 | 7 | `0x07` | UNKNOWN — no client binary | `0x82e70` | Implemented |
| PM3 | 8 | `0x08` | UNKNOWN — no client binary | `0x83060` | Implemented |
| PM3 | 9 | `0x09` | UNKNOWN — no client binary | `0x83210` | Implemented |
| PM3 | 10 | `0x0a` | UNKNOWN — no client binary | `0x833c0` | Implemented |
| PM3 | 11 | `0x0b` | UNKNOWN — no client binary | `0x83530` | Implemented |
| PM3 | 12 | `0x0c` | UNKNOWN — no client binary | `0x83700` | Implemented |
| PM3 | 13 | `0x0d` | UNKNOWN — no client binary | `0x83870` | Implemented |
| PM3 | 14 | `0x0e` | UNKNOWN — no client binary | `0x839e0` | Implemented |
| PM3 | 15 | `0x0f` | UNKNOWN — no client binary | `0x83be0` | Implemented |
| PM3 | 16 | `0x10` | UNKNOWN — no client binary | `0x83d60` | Implemented |
| PM3 | 17 | `0x11` | UNKNOWN — no client binary | `0x83ed0` | Implemented |
| PM3 | 18 | `0x12` | UNKNOWN — no client binary | `0x84030` | Implemented |
| PM3 | 19 | `0x13` | UNKNOWN — no client binary | `0x841a0` | Implemented |
| PM3 | 20 | `0x14` | UNKNOWN — no client binary | `0x84310` | Implemented |
| PM3 | 21 | `0x15` | UNKNOWN — no client binary | `0x84470` | Implemented |
| PM3 | 22 | `0x16` | UNKNOWN — no client binary | `0x84620` | Implemented |
| PM3 | 23 | `0x17` | UNKNOWN — no client binary | `0x84780` | Implemented |
| PM3 | 24 | `0x18` | UNKNOWN — no client binary | `0x848b0` | Implemented |
| PM3 | 25 | `0x19` | UNKNOWN — no client binary | `0x849e0` | Implemented |
| PM3 | 26 | `0x1a` | UNKNOWN — no client binary | `0x84b50` | Implemented |
| PM3 | 27 | `0x1b` | UNKNOWN — no client binary | `0x84cc0` | Implemented |
| PM3 | 28 | `0x1c` | UNKNOWN — no client binary | `0x84e30` | Implemented |
| PM3 | 29 | `0x1d` | UNKNOWN — no client binary | `0x84fa0` | Implemented |
| PM3 | 30 | `0x1e` | UNKNOWN — no client binary | `0x85110` | Implemented |
| PM3 | 31 | `0x1f` | UNKNOWN — no client binary | `0x85280` | Implemented |
| PM3 | 32 | `0x20` | UNKNOWN — no client binary | `0x853e0` | Implemented |
| PM3 | 33 | `0x21` | UNKNOWN — no client binary | `0x85550` | Implemented |
| PM3 | 34 | `0x22` | UNKNOWN — no client binary | `0x85680` | Implemented |
| PM3 | 35 | `0x23` | UNKNOWN — no client binary | `0x857f0` | Implemented |
| PM3 | 36 | `0x24` | UNKNOWN — no client binary | `0x859c0` | Implemented |
| PM3 | 37 | `0x25` | UNKNOWN — no client binary | `0x85b30` | Implemented |
| PM3 | 38 | `0x26` | UNKNOWN — no client binary | `0x85c60` | Implemented |
| PM3 | 39 | `0x27` | UNKNOWN — no client binary | `0x85e10` | Implemented |
| PM3 | 40 | `0x28` | UNKNOWN — no client binary | `0x85f80` | Implemented |
| PM3 | 41 | `0x29` | UNKNOWN — no client binary | `0x860f0` | Implemented |
| PM3 | 42 | `0x2a` | UNKNOWN — no client binary | `0x86260` | Implemented |
| PM3 | 43 | `0x2b` | UNKNOWN — no client binary | `0x86390` | Implemented |
| PM3 | 44 | `0x2c` | UNKNOWN — no client binary | `0x86500` | Implemented |
| PM3 | 45 | `0x2d` | UNKNOWN — no client binary | `0x86660` | Implemented |
| PM3 | 46 | `0x2e` | UNKNOWN — no client binary | `0x867c0` | Implemented |
| PM3 | 47 | `0x2f` | UNKNOWN — no client binary | `0x86930` | Implemented |
| PM3 | 48 | `0x30` | UNKNOWN — no client binary | `0x86b10` | Implemented |
| PM3 | 49 | `0x31` | UNKNOWN — no client binary | `0x86c40` | Implemented |
| PM3 | 50 | `0x32` | UNKNOWN — no client binary | `0x86db0` | Implemented |
| PM3 | 51 | `0x33` | UNKNOWN — no client binary | `0x86f10` | Implemented |
| PM3 | 52 | `0x34` | UNKNOWN — no client binary | `0x870f0` | Implemented |
| PM3 | 53 | `0x35` | UNKNOWN — no client binary | `0x87260` | Implemented |
| PM3 | 54 | `0x36` | UNKNOWN — no client binary | `0x873c0` | Implemented |
| PM3 | 55 | `0x37` | UNKNOWN — no client binary | `0x87530` | Implemented |
| PM3 | 56 | `0x38` | UNKNOWN — no client binary | `0x876a0` | Implemented |
| PM3 | 57 | `0x39` | UNKNOWN — no client binary | `0x87850` | Implemented |
| PM4 | 0 | `0x00` | UNKNOWN — no client binary | `0x87c24` | Implemented |
| PM4 | 1 | `0x01` | UNKNOWN — no client binary | `0x87cdc` | Implemented |
| PM4 | 2 | `0x02` | UNKNOWN — no client binary | `0x87b0c` | Implemented |
| PM4 | 3 | `0x03` | UNKNOWN — no client binary | `0x87e90` | Implemented |
| PM4 | 4 | `0x04` | UNKNOWN — no client binary | `0x87d50` | Implemented |
| PM4 | 5 | `0x05` | UNKNOWN — no client binary | `0x87b6c` | Implemented |
| PM5 | 0 | `0x00` | UNKNOWN — no client binary | `0x882bc` | Implemented |
| PM5 | 1 | `0x01` | UNKNOWN — no client binary | `0x889b0` | Implemented |
| PM5 | 2 | `0x02` | UNKNOWN — no client binary | `0x885f0` | Implemented |
| PM5 | 3 | `0x03` | UNKNOWN — no client binary | `0x88974` | Implemented |
| PM5 | 4 | `0x04` | UNKNOWN — no client binary | `0x88610` | Implemented |
| PM5 | 5 | `0x05` | UNKNOWN — no client binary | `0x8882c` | Implemented |
| PM5 | 6 | `0x06` | UNKNOWN — no client binary | `0x88ab8` | Implemented |
| PM5 | 7 | `0x07` | UNKNOWN — no client binary | `0x88f58` | Default error (unimplemented) |
| PM5 | 8 | `0x08` | UNKNOWN — no client binary | `0x88b14` | Implemented |
| PM5 | 9 | `0x09` | UNKNOWN — no client binary | `0x88d6c` | Implemented |
| PM5 | 10 | `0x0a` | UNKNOWN — no client binary | `0x88c9c` | Implemented |
| PM5 | 11 | `0x0b` | UNKNOWN — no client binary | `0x88594` | Implemented |
| PM5 | 12 | `0x0c` | UNKNOWN — no client binary | `0x88914` | Implemented |
| PM5 | 13 | `0x0d` | UNKNOWN — no client binary | `0x8871c` | Implemented |
| PM5 | 14 | `0x0e` | UNKNOWN — no client binary | `0x88444` | Implemented |
| PM5 | 15 | `0x0f` | UNKNOWN — no client binary | `0x88b70` | Implemented |
| PM5 | 16 | `0x10` | UNKNOWN — no client binary | `0x88c3c` | Implemented |
| PM5 | 17 | `0x11` | UNKNOWN — no client binary | `0x88ee8` | Implemented |
| PM5 | 18 | `0x12` | UNKNOWN — no client binary | `0x88e1c` | Implemented |
| PM5 | 19 | `0x13` | UNKNOWN — no client binary | `0x88354` | Implemented |
| PM5 | 20 | `0x14` | UNKNOWN — no client binary | `0x8877c` | Implemented |
| PM5 | 21 | `0x15` | UNKNOWN — no client binary | `0x88fdc` | Implemented |
| PM5 | 22 | `0x16` | UNKNOWN — no client binary | `0x88424` | Implemented |
| PM5 | 23 | `0x17` | UNKNOWN — no client binary | `0x8864c` | Implemented |
| PM5 | 24 | `0x18` | UNKNOWN — no client binary | `0x88538` | Implemented |
| PM5 | 25 | `0x19` | UNKNOWN — no client binary | `0x88a5c` | Implemented |
| PM5 | 26 | `0x1a` | UNKNOWN — no client binary | `0x88518` | Implemented |
| PM6 | 0 | `0x00` | UNKNOWN — no client binary | `0x89c70` | Implemented |
| PM6 | 1 | `0x01` | UNKNOWN — no client binary | `0x89e20` | Implemented |
| PM6 | 2 | `0x02` | UNKNOWN — no client binary | `0x89b00` | Implemented |

**Table notes:**
- `PM5 cmd 7` → `0x88f58` is the default/error target according to the source report ("DEFAULT ERROR (unimplemented)"), not an implemented handler.
- `PM3 cmd 3` has no published row and no published handler address (see §4.2).
- The server-side evidence lines (compare chains and branch instructions at specific addresses) are in `IPC_NIFM_DISPATCH.md` §4.3–§4.8 and are not duplicated here. They were not re-checked because the nifm binary is absent.

---

## 6. Orphan Lists

### 6.1 Server commands with no retail client evidence

**All 98 published implemented commands (and the one default-error slot) have no client evidence.** This is a *missing-artifact* result, not a finding that retail clients do not use them.

| PM | Command IDs with no retail client evidence (available evidence only) |
|---|---|
| PM1 | 0, 1, 2, 3, 4 |
| PM2 | 4, 5 |
| PM3 | 1, 2, 4, 5, …, 57 (all 56 table rows); command 3 has no published handler row |
| PM4 | 0, 1, 2, 3, 4, 5 |
| PM5 | 0–6, 8–26 (26 implemented); command 7 is the default-error slot |
| PM6 | 0, 1, 2 |

### 6.2 Client commands with no server handler

**None can be identified.** For the 22 known shared-marshaller client IDs from the 23.6.0 applets:

- **11 IDs (`0x1f34, 0x1f35, 0x1f37`–`0x1f3f`)** are bound in Phase 5 to NS `ns:web`/`ns:sweb`, with NS server handlers at `0x17e658`, `0x17e7c8`, `0x17e938`, `0x17eaa8`, `0x17ec18`, `0x17ed88`, `0x17eef8`, `0x17f068`, `0x17f1d8`, `0x17f348`, `0x17f4b8` respectively (CARRIED FORWARD, not re-verified). They are not nifm commands. NS command `0x1f36` has no client builder and maps to NS error block `0x17e64c` — an NS observation, not a nifm mismatch.
- **11 IDs (`0x01, 0x3e, 0x41, 0x64`–`0x67`, `0xcb`, `0x3a1`, `0x44c`, `0x2328`)** have UNKNOWN service binding. None has published evidence of being sent to nifm, so none can be called a "client command with no server handler" in nifm.

---

## 7. Mismatch Flags

**No mismatch is flagged.** A mismatch requires a client command ID attributed to nifm together with a server-side absence or different handler. No client command ID is attributed to nifm in the available evidence.

The only numeric coincidence is listed here for completeness and is **not** a mismatch finding:

| Known client ID (shared marshaller, 23.6.0 applets) | Service binding of client ID | nifm server command slots with the same numeric ID (VMA) | Assessment |
|---|---|---|---|
| `0x01` | UNKNOWN | PM1 cmd 1 → `0x32a10`; PM3 cmd 1 → `0x82650`; PM5 cmd 1 → `0x889b0` | Numeric coincidence only. The shared marshaller is generic and can carry any ID to any connected service. No callsite, session, or builder evidence links this ID to nifm. **Not evidence of a match or mismatch.** |

All other 21 known client IDs (`0x3e`=62, `0x41`=65, `0x64`–`0x67`=100–103, `0xcb`=203, `0x3a1`=929, `0x44c`=1100, `0x2328`=9000, and NS-bound `0x1f34`–`0x1f3f`=7988–7999) lie outside every published nifm command range (largest published nifm command ID = 57).

---

## 8. Call Graph (available portion only)

**Client-side call graph: UNKNOWN / not producible** — no client binary was available, so no client function, builder, marshaller callsite, or service-acquisition edge was derived here.

**Server-side chain (CARRIED FORWARD from `IPC_NIFM_DISPATCH.md`; not re-verified):**

```
nifm main init (entry near 0x80b34)
  ├─ adr x8, #0xe56a7 (0x80c44) -> bl 0x30ef0 (0x80c6c)  : register "nifm:a"  (max sessions 2)
  ├─ adr x8, #0xe56ae (0x80ca0) -> bl 0x30ef0 (0x80cc0)  : register "nifm:s"  (max sessions 21)
  └─ adr x8, #0xe56b5 (0x80cf4) -> bl 0x30ef0 (0x80d14)  : register "nifm:u"  (max sessions 5)
        │  (factory-object -> vtable binding INFERRED, not fully traced)
        ▼
  PM1 0x32550 (vtable 0x114100 +0x20) — commands 0..4  [initial session / IStaticService]
        │  creates sub-objects
        ▼
  vtable 0x116700 sub-object:
        +0x38 0x81e50 destructor (NOT a PM)
        +0x40 0x82330 PM3  — sub-object commands (table rows 56; cmd 3 gap)
        +0x48 0x878c0 PM4  — commands 0..5
        +0x50 0x88060 PM5  — commands 0..26 (cmd 7 default error)
        +0x58 0x898a0 PM6  — commands 0..2
  standalone: 0x81f50 PM2 — commands 4, 5 (relationship to the above UNKNOWN)
```

No `nifm:s` client → PM edge is established. The source report marks the PM1-to-service-name binding INFERRED and the PM2 role UNKNOWN.

---

## 9. Counter-Evidence and Alternative Explanations

1. **The absence of a client builder is not evidence that clients do not call nifm.** Both 23.6.0 applets list `nifm:s` in their NPDM service-access (ACL) sets (Phase 5 v3 §4.1: `systemWeb` 44 ACL entries, `openWeb` 37; both include `nifm:s`). ACL entry is a permission, not proof of acquisition or of any command call, but it makes it plausible that nifm builders exist in those binaries. The blocker is artifact availability, not a negative finding.
2. **The 22 shared-marshaller IDs are explicitly non-exhaustive.** Phase 5 estimates ~931+ inline SFCI builders in 23.0.0 `systemWeb`; nifm builders may exist among the un-extracted interface-specific builders. Scanning only the shared marshaller cannot prove that no client sends nifm commands.
3. **Command-ID coincidence is weak evidence.** `0x01` coincides with nifm command 1 in three PMs; because the marshaller is shared across services and only the NS-bound 11 IDs have a resolved service, ID overlap alone cannot attribute a command to nifm. Treating `0x01` as a nifm command would be unsupported.
4. **The server baseline itself has a document inconsistency** (§4.2: PM3 table has 56 rows, command 3 missing; text claims 57 commands and totals 98). Even with client binaries, a `CLIENT_SERVER_MATCH` or `MISMATCH_FOUND` verdict would be premature until PM3 command 3 and the 56/57 count are re-checked against the nifm binary.
5. **Build matching:** the nifm server is 23.6.0. The only client IDs quoted here are from the 23.6.0 applets' shared marshaller (Phase 5 v3 §4.2). The older 23.0.0/23.5.0 applet binaries are wrong-build for this server and are absent anyway.
6. **Alternative artifact sources:** the named inputs are the two reports and the client artifacts they name. The repository tree, the task page, and the workspace contain no client binaries, and the task page exposes no download. No substitute source was used or guessed.

---

## 10. Missing Artifacts

| Missing artifact | Needed for | Present in inputs? |
|---|---|---|
| `systemWeb` 23.6.0 `main` (7,020,545 bytes; SHA-256 `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234`) | Extracting 23.6.0 client builders, incl. any for `nifm:s` | **No** |
| `openWeb` 23.6.0 `main` (7,007,154 bytes; SHA-256 `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73`) | Same | **No** |
| 23.6.0 BrowserDll NRO set (`webkit_wkc.nro`, `oss_wkc.nro`, `peer_wkc.nro`, `cairo_wkc.nro`, `libfont.nro`) | Checking whether browser-core code builds nifm requests (lower priority; the applet `main` files are the primary client targets) | **No** |
| 23.6.0 `systemWeb` / `openWeb` NPDMs | Confirming ACL and ProgramIds from the binaries | **No** |
| nifm `main` (NSO0), decompressed image, `main.npdm` | Re-verifying the server command table, resolving PM3 command 3 and the 56/57 count | **No** |
| Any other retail client binary (e.g. `qlaunch`, system applets) | Checking clients other than the two web applets | Not named in inputs; not analyzed |
| Runtime trace of nifm IPC | Confirming which commands are actually sent at runtime | No (out of scope; no console test performed) |

---

## 11. Unresolved Questions

1. Which command IDs do the 23.6.0 `systemWeb` / `openWeb` applets (or any other retail client) send to `nifm:s` / `nifm:a` / `nifm:u`, and from which builder addresses?
2. Which ProcessMessage serves `nifm:s` specifically (the source report's PM1 binding is INFERRED; the sub-object PM chain is not bound to a service name)?
3. What is the server handler for PM3 command 3, and does PM3 implement 56 or 57 commands?
4. What is PM2's role (`0x81f50`, commands 4 and 5)?
5. Do nifm builders exist among the un-extracted interface-specific SFCI builders in the applets?
6. Are any nifm commands reachable with arguments derived from remote page content? (Not investigated; no defect is implied.)
7. Does the server command table match a 23.6.0 retail client command-for-command? Cannot be answered from the available artifacts.

---

## 12. Final Conclusion

- **Server side (CARRIED FORWARD, not re-verified):** `IPC_NIFM_DISPATCH.md` publishes 6 ProcessMessages (`0x32550`, `0x81f50`, `0x82330`, `0x878c0`, `0x88060`, `0x898a0`) and 99 table rows = **98 implemented handlers + 1 default-error slot** (PM5 cmd 7). PM3 command 3 has no published row/handler; the report text's "57 commands" contradicts its 56-row table.
- **Client side:** no retail client binary was available. **0 nifm client command builders were extracted.** The only known retail client command IDs (22 shared-marshaller IDs from the 23.6.0 applets) are either bound to NS `ns:web`/`ns:sweb` (11) or have unknown service binding (11); none is attributed to nifm.
- **Comparison:** all 98 implemented server commands have client evidence = UNKNOWN. No client command can be shown to lack a server handler. No mismatch can be flagged with addresses.
- **What would change the verdict:** supply the 23.6.0 `systemWeb`/`openWeb` `main` images (verified against the SHA-256 values in §10), plus the nifm binary to resolve the PM3 command-3 gap; then extract the nifm-bound builders and join against §5.

*Static document analysis only. No test was performed against any console. No authorization defect, exploit primitive, privilege escalation, or jailbreak is demonstrated or implied. All work here is document/report analysis; no console or emulator was used.*

### FINAL VERDICT: **UNKNOWN**

**Simple summary:**
The previous report listed the commands of the Switch's network-configuration service (nifm), but it did not say which commands apps send to it.
This task was meant to read the browser app binaries from firmware 23.6.0 (systemWeb and openWeb) and pull out the commands they send to nifm.
Those app binaries are not stored in the shared report website and were not provided here, so no client command could be extracted or compared.
The only app commands known from older reports are not tied to nifm, and the single matching number (command 0x01) has no evidence linking it to that service.
So the answer is UNKNOWN: neither a match nor a mismatch can be shown until the 23.6.0 app binaries are supplied.
