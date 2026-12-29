# BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md

**AI TASK 3.0 — BSDSOCKET RETAIL COMMAND PATH AND CALLER CONSTRAINTS**
**Date:** 2026-12-29.
**Scope:** Horizon OS 23.6.0 `bsdsocket` server (`main` + `main.npdm`) and 23.6.0 `systemWeb`/`openWeb` applets, with 23.0.0/23.5.0 applet facts used only where an exact named report supplies them.
**Method:** static, read-only analysis of the six named inputs (two absent) plus local firmware artifacts. No console, emulator, or runtime IPC was used. No malformed request or access-control bypass was attempted.

---

## Plain-language summary

1. The server side is clear for commands `0x1d` and `0x1e`. In the 23.6.0 `bsdsocket` binary, the message-loop function `0x71e60` sends command `0x1d` to handler `0x75960` and command `0x1e` to handler `0x75b40`. I re-read these bytes locally and the chain is **VERIFIED**.
2. The browser applets `systemWeb` and `openWeb` are allowed to ask for the service name `bsd:a` (permission list). They contain that name string. **That is only permission plus a name string plus a static acquisition callsite in the named reports.**
3. It is still **not proven** that the applets send command `0x1d` or `0x1e` to `bsd:a`. The only client command-ID inventory in the named reports lists 22 constant IDs from one shared builder function. Neither `0x1d` nor `0x1e` is in that list. I re-scanned the 23.6.0 applet flat images for that same shared builder and got the same 22 IDs, with no `0x1d` and no `0x1e`.
4. Two required input reports are absent: `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` and `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md`. Those branches are **UNKNOWN**.
5. The link from the service name `bsd:a` to the socket message-loop function `0x71e60` is still **INFERRED** (class/vtable grouping and code locality), not a direct data link and not a runtime trace.
6. A retail client could supply the audited count and buffer-descriptor fields only if it first has a live `bsd:a` session routed to `0x71e60` and builds a valid request for `0x1d`/`0x1e`. That is a **hypothetical client**, not an observed one.
7. `nsd:u`/`nsd:a` are separate. They share registration function `0xe6c80` and message-loop function `0xe8e70` (26 handlers). They do not use `0x71e60`. `nsd:u`'s own command `0x1e` goes to `0xea080`, which is unrelated to the socket command `0x1e` at `0x75b40`.
8. **Required verdict: `RETAIL_PATH_NOT_ESTABLISHED`.** No vulnerability, crash, exploit primitive, privilege escalation, or jailbreak is claimed.

---

## 1. Inputs, identity and address convention

### 1.1 Named inputs (exact names and paths)

| Required input (repository path) | Status at named path | Bytes | SHA-256 | Source read |
|---|---|---:|---|---|
| `reports/bsdsocket-retail-service-reachability/BSDSOCKET_RETAIL_REACHABILITY.md` | Present in repository (commit `0daab15` / `1601430`); local root copy also read | 38,148 (repo copy); 37,820 (root copy) | `a6ff64adb5094b7cc2725c22df94bff9860ab4545947f545ea5ffc2cde8e08bc` (repo copy); `f0ed5f09e11f6e7b91092f8a022d4a07b15cead5b740a2fe52ac5c299d048925` (root copy) | Repo git object and root file. The repo copy adds one section, "Correction (review, 2026-12-29)" (143-handler reconciliation note). Otherwise identical. |
| `reports/bsdsocket-end-to-end-count-contract/BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | **ABSENT** — not in the workspace, not in `.pz_tmp/repo` HEAD, and not in any commit tree | — | — | Branch marked **UNKNOWN**. No substitute used. |
| `reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | **ABSENT** — same checks as above | — | — | Branch marked **UNKNOWN**. No substitute used. |
| `reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | Present in `.pz_tmp/repo` HEAD `9beb02d` | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` | Repo git object; matches input D of `IPC_DISPATCH_AUTH_BOUNDARIES.md` §1. |
| `reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | Present in `.pz_tmp/repo` HEAD `9beb02d` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | Repo git object; matches input C of `IPC_DISPATCH_AUTH_BOUNDARIES.md` §1. |
| `reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md` | Not in checked-out HEAD; exact-named blob present at repo commit `301b9ec` (path `reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md`) | 35,457 | `fd07afa7fc8efb6d921be3a1bc0a6aff2a06344e84876fccd3866ee795abae8e` | Repo git object at commit `301b9ec`; same size/hash recorded in `BSDSOCKET_RETAIL_REACHABILITY.md` §1.1. No similar file substituted. |

**Repository access note:** `.pz_tmp/repo` is a local clone of `KriskoAdam/project-zero-switch-mariko.git`. Its checked-out HEAD is `9beb02d` (2026-12-28). The exact-named report files were read from the git object store at the commits listed. The pre-existing `BSDSOCKET_RETAIL_REACHABILITY.md` was also read from the workspace root. Two named inputs were not found in any commit tree.

### 1.2 Supporting inputs used for cross-reference

| Supporting file | Bytes | SHA-256 | Use |
|---|---:|---|---|
| `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` | 31,064 | `da85191608ad49785c0008b59bab1eb5cc302ef6694277291be9615c6c30c7f7` | Count-field provenance, allocation arithmetic, sink `1..32` bound |
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | 34,783 | `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` | 143-handler reconciliation; handler dispatch slots |
| `BSDSOCKET_DISPATCH_143.tsv` | 7,199 | `10128767f1e75ce32dd370d2c024306b50195400fb953d2ee0cf889073053609` | 143-row handler table (PM, command, wrapper) |
| `BSDSOCKET_SELECTED_TRACE.tsv` | 3,299 | `c2f2a441850202014a84ffe3b67f2fb4d0cd0822ace8448d358a066992ec1526` | Field trace for `0x15`, `0x1d`, `0x1e` |
| `BSDSOCKET_MESSAGE_COUNT_TRACE.tsv` | 2,496 | `ff731bdd7f6766a297ed2f2e35246f79db1416eb567e0b9cc189af330c283487` | Stage trace for count handling |
| `BSDSOCKET_SERVICE_MAP.tsv` | 1,834 | `326cd282484d6d1818ee9b2266b12400f1f44b97821ae2211559b8c5effa6004` | Service-to-registration-to-PM map |
| Corrected bsdsocket dispatch report `reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md` at commit `045ef53` | 17,787 | `f198d65086f8d15c1a9d8892fd3ebecb3e2799b3496be1ff6c3b23a7a68c9ff2` | Cited through `BSDSOCKET_RETAIL_REACHABILITY.md` §2.3/§3.3; not treated as a named input |

### 1.3 Matching firmware artifacts

Paths relative to `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch`.

| Artifact | Build label | Bytes | SHA-256 | Verified locally here |
|---|---|---:|---|---|
| bsdsocket NCA `23.6.0/13e72855720adedf9ebdcf88a22f1e9d.nca` | 23.6.0 | 943,616 | `13e72855720adedf9ebdcf88a22f1e9dd27cc5199a20f11dd81bd38988fe2b14` (from `BSDSOCKET_REACHABILITY.log`; not re-hashed here) | Quoted |
| bsdsocket `main` (`.../0100000000000012_bsdsocket/.../section0/main`, NSO0 flags `0x3f`) | 23.6.0 | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`; build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` | Yes |
| bsdsocket `main.npdm` | 23.6.0 | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | Yes |
| systemWeb 23.6.0 `main.npdm` | 23.6.0 | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | Yes |
| openWeb 23.6.0 `main.npdm` | 23.6.0 | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | Yes |
| systemWeb 23.6.0 flat image `.pz_tmp/nifm_acq_work/systemWeb/main.flat.bin` | 23.6.0 | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` | Yes |
| openWeb 23.6.0 flat image `.pz_tmp/nifm_acq_work/openWeb/main.flat.bin` | 23.6.0 | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` | Yes |
| 23.0.0/23.5.0 applet `main.nso`/`main.npdm` | 23.0.0 / 23.5.0 | per named reports §2 | per named reports §2 | **Not re-hashed here**; used only through named report facts |

**Identity separation:**
- **Archive identity:** local hashes of the 23.6.0 `bsdsocket` binary/NPDM and 23.6.0 applet NPDMs/flat images match the named reports and `BSDSOCKET_REACHABILITY.log`.
- **Internal build consistency:** `bsdsocket` main/NPDM hashes and build-id match the corrected dispatch report and the v3 server-dispatch report; all are 23.6.0 artifacts. The 23.0.0/23.5.0 applets are a different build from the only available server binary (23.6.0).
- **Nintendo authenticity:** **NOT TESTED**. No signature or certificate-chain check was done.
- **Physical-console attribution:** **UNKNOWN / NOT TESTED**. No console or runtime log exists.

### 1.4 Address convention

| Convention | Used for |
|---|---|
| **Flat decompressed NSO0 VMA**, `.text` at `0x0` (`.rodata` `0x122000–0x172A54`, `.data` `0x173000–0x199F98`, `.bss` `0xB10068`) | Every `bsdsocket main` address in this report (PMs, wrappers, implementations, table entries, instruction VMAs, string VMAs, vtable VMAs) |
| **Flat decompressed NSO VMA**, `.text` at `0x0` | 23.6.0 applet `main.flat.bin` literal offsets and shared-marshaller callsite offsets |
| **NPDM file offset** | NPDM token offsets, stated only as file offsets (not re-tabulated here) |
| **NSO VMA (23.0.0/23.5.0 applet `main.nso`)** | Inherited facts quoted from named reports (e.g. `fsp-srv` literal, accessor addresses) |

No ELF VA, NRO VA, compressed-NSO offset, or runtime VA is mixed into these tables. Runtime VA = loader-chosen module base + VMA; no module base is known.

---

## 2. Task 1 — Trace: service acquisition, session creation, command construction, dispatch for `0x1d` and `0x1e`

### 2.1 Stage-by-stage trace

| Stage | Observed facts | Status | Evidence |
|---|---|---|---|
| **S0 — ACL declaration (client permission)** | 23.6.0 `systemWeb` and `openWeb` NPDMs contain `bsd:a=True`, `nsd:u=True`, `sfdnsres=True`; `bsd:u=False`, `bsd:s=False`, `bsd:nu=False`, `nsd:a=False`, `ifcfg=False`, `dns:priv=False`. 23.0.0/23.5.0 applet ACL lists are identical to each other and unchanged at 23.6.0 per named reports. | **VERIFIED** as declaration (local token check + named reports). **Permission only**: no command IDs, no authorization semantics. | `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log`; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.1; `IPC_SERVER_DISPATCH_DECODE.md` (v3) §4.1/§4.9; `IPC_CLIENT_CALLSITE_SURVEY.md` §4.2 |
| **S1 — Static service acquisition callsite** | `bsd:a` = DIRECT literal → acquire wrapper (`0x62a120` family), reported for 23.0.0/23.5.0 applets via report D §4.2 and report E §4.3 (quoted in `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.2). 23.6.0 applet flat images contain `bsd:a` literals at systemWeb `0x9dbdac`, openWeb `0x9d65ac`. | Static callsite: **VERIFIED (named reports, not re-disassembled here)** for 23.0.0/23.5.0. 23.6.0 literals: **VERIFIED locally**. 23.6.0 acquisition code path: **INFERRED** from acquired list (`IPC_SERVER_DISPATCH_DECODE.md` §4.1). Static only; no runtime acquisition. | Named reports above; `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log`; `BSDSOCKET_RETAIL_REACHABILITY.md` §4.1 |
| **S2 — Session creation / setup** | CMIF session-control stubs exist in 23.0.0/23.5.0 `systemWeb`: HIPC transport type `7` (ControlWithContext), CMIF command field `3` (sibling stub uses `0`). The stub is shared by ~70 service sessions; it is generic session plumbing, not a `bsd:a` command builder. | Generic control stub: **VERIFIED** (named report). Link from the `bsd:a` acquisition callsite to that stub being used for the `bsd:a` session: **INFERRED / UNKNOWN**. Live session creation: **NOT TESTED**. | `IPC_CLIENT_CALLSITE_SURVEY.md` §5, §7; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.2 |
| **S3 — Server registration / dispatch entry** | 23.6.0 `bsdsocket main`: `bsd:a` string `0x12c276`; ADR `0x70fc0 adr x8, #0x12c276` inside function `0x70f30`. `bsd:u` ADR `0x70f48` is in the same function. Vtable `0x1738c8+0x50 = 0x70f30` (registration) with session PMs `0x6fc40`/`0x6ff00`/`0x70520` at `+0x10/+0x18/+0x20`. Vtable `0x173ad0+0x30 = 0x71e60` (socket PM), and `0x173ad0+0x60 = 0x77920` (`bsd:s` registration). | Registration and vtable data links: **VERIFIED locally**. `bsd:a` → PM `0x71e60`: **INFERRED** (class/locality; `bsd:s` has the direct vtable link, `bsd:a` does not). `bsd:a` session bound to `0x71e60` at runtime: **UNKNOWN**. | `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log`; `BSDSOCKET_RETAIL_REACHABILITY.md` §3.2–§3.3, §6.2 U1 |
| **S4 — PM `0x71e60` header check and command table** | PM `0x71e60`: `0x71e70 ldp x8,x9,[x2]`; `0x71e78 subs x9,x9,#0x10`; `0x71e88` builds SFCI magic; `0x71e9c ldr w4,[x8,#8]` loads command word; request advanced by `0x10` at `0x71e80`. Table `0x12ba9e`: entry `0x12bad8` for cmd `0x1d` gives offset `0x72` → slot `0x7217c` → `0x72190 b #0x75960`. Entry `0x12bada` for cmd `0x1e` gives offset `0xe2` → slot `0x7233c` → `0x72350 b #0x75b40`. | **VERIFIED locally** (PM prologue, table entries, slot targets). | `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log`; `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` §2.1; `BSDSOCKET_DISPATCH_143.tsv` rows 21 and 30 |
| **S5 — Handler entry and field consumption** | **Cmd `0x1d` → wrapper `0x75960`:** raw length check `0x759d4 subs x8,x8,#0x20` (min `0x20`); `0x75a1c ldp w3,w5,[sp,#0x10]` loads fd and message count (post-header offset 4); `0x75a24 ldr w6,[sp,#0x18]` loads flags; timeout pair from payload `[16..32)` via `x7` (`0x75a3c`–`0x75a40`); buffer descriptor through context vtable `+0x10` at `0x75a08 ldr x8,[x8,#0x10]` / `0x75a0c blr x8`; dispatch slot `0x173350+0x108 = 0x6df20` → thunk `0x6df20 add x0,x0,#8; b #0x6b7f0`; implementation `0x6b814 mov w20,w5`, `0x6b818 sxtw x10,w20`, `0x6b838 mov w9,#0x38`; sink call `0x6bb8c bl #0x65700` → `0x517a0`.<br>**Cmd `0x1e` → wrapper `0x75b40`:** raw length check `0x75ba0 subs x8,x8,#0xc` (min `0xc`); `0x75bc0 ldp w22,w23,[x9]` loads fd and message count (post-header offset 4); flags at `0x75bc4 ldr w24,[x9,#8]`; buffer descriptor through context vtable `+0x10` at `0x75bcc ldr x8,[x8,#0x10]` / `0x75bd0 blr x8`; dispatch via `[x21]+0x110` at `0x75c04` / `0x75c08 blr x9`; slot `0x173350+0x110 = 0x6df30` → thunk `0x6df30 add x0,x0,#8; b #0x6be70`; implementation `0x6be90 mov w20,w5`, `0x6be9c sxtw x10,w20`, `0x6bea4 umulh x9,x10,x9`; sink call `0x6c1ec bl #0x65520` → `0x51290`. | Handler entry, raw-length checks, count/descriptor field sources, dispatch slots, thunks and sink call sites: **VERIFIED locally**. Downstream sink internals: **PARTIAL** (prior audit L1; `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` §5 traces sink count bound `1..32`). | `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log`; `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` §2.2–§2.3, §4.2–§4.3, §5; `BSDSOCKET_HANDLER_INPUT_AUDIT.md` §4.2–§4.3 |
| **S6 — Client command construction** | 23.6.0 applets: shared marshaller `0x2dad70` (systemWeb) / `0x2dace0` (openWeb) has 23 callsites per applet; 22 resolve to constant command IDs `{0x01,0x3e,0x41,0x64..0x67,0xcb,0x3a1,0x44c,0x2328}` and `{0x1f34..0x1f3f except 0x1f36}`. **No `0x1d`, no `0x1e`.** Interface-specific marshallers (~931 inline SFCI builders in 23.0.0 systemWeb) were not extracted. | Shared-marshaller subset: **VERIFIED locally** (matches named report). `0x1d`/`0x1e` client builder on `bsd:a`: **UNKNOWN — not observed**. | `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log`; `IPC_SERVER_DISPATCH_DECODE.md` §4.2; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.5, §7.1 item 5 |
| **S7 — Per-command authorization** | Only standard header checks (length ≥ `0x10`, SFCI magic, command range) are decoded for PM `0x71e60`. Wrapper calls context vtable `+0x0` precheck (descriptors `0x17aa10`/`0x17aa18`) and `+0x10` buffer descriptor; context vtable implementations are not decoded. No ProgramId/capability/session/handle/state check is established for `0x1d`/`0x1e`. | **UNKNOWN**. | `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.4, §7.1 items 1–2; `IPC_SERVER_DISPATCH_DECODE.md` §4.8; `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` §5 |
| **S8 — Runtime reachability** | No console/emulator run; no runtime log supplied. | **NOT TESTED**. | `BSDSOCKET_RETAIL_REACHABILITY.md` §4.1, §6.2 U7 |

### 2.2 nsd-related dispatch entries (kept separate)

The same 143-row inventory contains handlers for PM `0xe8e70` (`nsd:u`/`nsd:a`). In that PM, command `0x1e` (30) maps to handler `0xea080`; command `0x1d` is not present in PM `0xe8e70`. This is a different dispatch function and a different handler from the socket command `0x1e` at `0x75b40` in PM `0x71e60` (see §6).

---

## 3. Task 2 — Concrete retail clients vs hypothetical clients

| Category | Client / caller | What is observed | Status |
|---|---|---|---|
| **Retail applet (observed statically)** | `systemWeb` (ProgId `0100000000001042`), builds 23.0.0, 23.5.0, 23.6.0 | ACL declares `bsd:a`; `bsd:a` name literal present; static acquisition callsite reported for 23.0.0/23.5.0 (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.2 via D §4.2 / E §4.3); acquired list includes `bsd:a` (`IPC_SERVER_DISPATCH_DECODE.md` §4.1). No command `0x1d`/`0x1e` builder found in shared marshaller. | Observed **permission + acquisition + name literal**. Command builder for `0x1d`/`0x1e`: **UNKNOWN**. Runtime use: **NOT TESTED**. |
| **Retail applet (observed statically)** | `openWeb` (ProgId `0100000000001043`), builds 23.0.0, 23.5.0, 23.6.0 | Same facts as `systemWeb`; literals at openWeb `0x9d65ac` (23.6.0 flat), acquisition content per same reports. | Same as above. |
| **Retail title / system process (not examined)** | Any other process permitted `bsd:a` or `nsd:a` | Not examined in the named inputs. | **UNKNOWN**. |
| **Server-internal client code** | `bsdsocket main` itself contains client-side name references at `0xd5090` (`bsd:s`/`bsd:a`/`bsd:u`), `0xd92a0` (`bsd:s`), `0xe8060`/`0xe80f0` (`nsd:a`/`nsd:u`) (corrected dispatch report §6, via `BSDSOCKET_RETAIL_REACHABILITY.md`). | This is code inside the server binary that builds service-name references. It is not a retail browser-applet caller. No command ID `0x1d`/`0x1e` is tied to these sites in the named inputs. | **Not a retail client caller**. Command link **UNKNOWN**. |
| **Hypothetical client** | Any process that holds a `bsd:a` session routed to PM `0x71e60` and emits CMIF command `0x1d` or `0x1e` with a valid request | The server-side wire contract for both commands is decoded (§2, §5). By the decoded server code, such a request would reach wrapper `0x75960`/`0x75b40` and its implementation. | **Hypothetical** — not observed in any retail caller, not runtime-tested. |

**Distinction:** "Observed statically" means code/string/permission evidence exists in an extracted artifact. It does not mean the call executes on a console. "Hypothetical" means the server contract would accept such a request, but no client artifact is shown to construct it.

---

## 4. Task 3 — Separate fact layers

| Layer | Established facts | Not established (status) |
|---|---|---|
| **Service ACL declarations** | 23.6.0 `systemWeb`/`openWeb` NPDMs declare `bsd:a`, `nsd:u`, `sfdnsres` (local). 23.0.0/23.5.0 ACL lists identical per named reports. `bsd:u`, `bsd:s`, `bsd:nu`, `nsd:a`, `ifcfg`, `dns:priv` absent from these applet ACLs. | ACL is permission only; it carries no command ID and no per-command authorization (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.1, §7.3). |
| **Service registration / availability** | 23.6.0 `bsdsocket main` exists and hashes match. NPDM host list has nine names. `bsd:a` registers via function `0x70f30` (ADR `0x70fc0`, string `0x12c276`); `bsd:u` uses the same function. `nsd:u`/`nsd:a` share function `0xe6c80`. PM `0x71e60` exists in vtable `0x173ad0` together with `bsd:s` registration `0x77920`. PM `0xe8e70` exists in vtable `0x176878`. | `bsd:nu` registration string/ADR absent from `main` (**UNKNOWN**). PM `0xd1560` service name (**UNKNOWN**). No 23.0.0/23.5.0 `bsdsocket` server binary (**UNKNOWN** for those builds). `ProcessMana` KIP binary unavailable (**UNKNOWN**). |
| **Service-name → dispatch entry** | `bsd:a` → session PM group `0x6fc40`/`0x6ff00`/`0x70520` via vtable `0x1738c8` and shared registration function `0x70f30` (**VERIFIED data link**). `bsd:s` registration and PM `0x71e60` share vtable `0x173ad0` (**VERIFIED data link**). | `bsd:a` → socket PM `0x71e60`: **INFERRED** (class/locality; no direct link). Runtime session binding: **UNKNOWN**. |
| **Server command dispatch** | PM `0x71e60` cmd `0x1d` → `0x75960`, cmd `0x1e` → `0x75b40`; wrappers → implementations `0x6b7f0`/`0x6be70` → internal wrappers `0x65700`/`0x65520` → sinks `0x517a0`/`0x51290` (**VERIFIED locally to sinks**; downstream sink internals PARTIAL). PM `0xe8e70` has 26 handlers including cmd `0x1e` → `0xea080` (separate). | Sink final copy/index/syscall use: **PARTIAL** (prior audit L1). |
| **Per-command authorization** | Standard header checks only (input length ≥ `0x10`, SFCI magic, command range). | Authorization checks for `0x1d`/`0x1e` on `bsd:a`: **UNKNOWN**. Context vtable method implementations: **UNKNOWN**. |
| **Caller presence / command construction** | Applet ACL + name literals + static acquisition path exist. | Client builder for command `0x1d`/`0x1e` on `bsd:a`: **UNKNOWN** (not in 22 shared-marshaller IDs; interface-specific marshallers not extracted). Runtime caller: **NOT TESTED**. |
| **Count / descriptor contract branches** | Server handler consumes count at raw+4 and buffer descriptor via context vtable `+0x10` (VERIFIED statically). | `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md`: **input absent → UNKNOWN**. `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md`: **input absent → UNKNOWN**. |

---

## 5. Task 4 — Can the relevant client supply the audited count/descriptor fields?

### 5.1 Decoded server-side field contract

| Field | Command `0x1d` (wrapper `0x75960`) | Command `0x1e` (wrapper `0x75b40`) | Status |
|---|---|---|---|
| CMIF header | 16-byte SFCI header checked by PM `0x71e60`; command at SFCI+8 (`0x71e9c`); payload starts after `+0x10` | Same | **VERIFIED** |
| Raw payload minimum | `0x20` bytes (`0x759d4 subs x8,x8,#0x20`) | `0xc` bytes (`0x75ba0 subs x8,x8,#0xc`) | **VERIFIED** |
| fd / message count / flags | fd = `w3`, count = `w5` from `ldp w3,w5,[sp,#0x10]` (`0x75a1c`); count is payload bytes `[4..8)`; flags `w6` at `0x75a24` | fd = `w22`, count = `w23` from `ldp w22,w23,[x9]` (`0x75bc0`); count is payload bytes `[4..8)`; flags `w24` at `0x75bc4` | **VERIFIED** |
| Timeout pair | payload bytes `[16..32)` via `x7` (`0x75a3c`–`0x75a40`) | Not used | **VERIFIED** |
| Buffer descriptor (ptr/len) | Client buffer descriptor obtained through message-context vtable `+0x10` (`0x75a08`/`0x75a0c`), copied to `[sp]`, passed as `x4=sp` | Same at `0x75bcc`/`0x75bd0` | Source **VERIFIED**; descriptor transport rules **UNKNOWN** (named contract input absent) |
| Precheck | Wrapper calls context vtable `+0x0` with descriptor `0x17aa10` (`0x1d`) / `0x17aa18` (`0x1e`) and checks return | Same | **VERIFIED** call sites; precheck implementation **UNKNOWN** |
| Implementation arithmetic | `w20=w5`, `sxtw x10,w20`, `umulh`, `count*0x38`, `csinv` → alloc >0 via `0x120d00`, zero-fill `0x11cb70`; sink `0x517a0` accepts count `1..32` | Same; sink `0x51290` accepts count `1..32`; missing `0x400` iovec cap | **VERIFIED** statically; runtime **NOT TESTED** |

### 5.2 Preconditions for a client to supply the audited fields

A client must satisfy **all** of these:

1. **ACL permission** for `bsd:a` — observed for `systemWeb`/`openWeb` (VERIFIED declaration).
2. **Runtime acquisition** of `bsd:a` succeeds and returns a session handle — **NOT TESTED**.
3. The `bsd:a` session is routed to PM `0x71e60` — **INFERRED** statically; **UNKNOWN** at runtime.
4. It formats a valid SFCI request with command ID `0x1d` or `0x1e` and passes the per-command context precheck (`vtable+0x0`) — **client builder UNKNOWN**; not observed in the shared-marshaller subset.
5. Raw payload length ≥ `0x20` (`0x1d`) or ≥ `0xc` (`0x1e`) (VERIFIED server check).
6. It supplies a buffer descriptor through the message-context buffer mechanism (`vtable+0x10`) returning ptr/len (server-side source VERIFIED; transport rules UNKNOWN because the named contract input is absent).
7. Client-side `count` is a 32-bit field at post-header payload offset `4`; descriptor is the pointer/length pair the server receives via context vtable `+0x10` (VERIFIED server consumption).
8. No per-command authorization blocks it — **UNKNOWN** (not decoded).

**Answer:** The decoded server code **can accept** the audited count/descriptor fields from any client that meets preconditions 1–8. The named artifacts **do not show a concrete retail client** supplying them for `0x1d`/`0x1e` on `bsd:a`. Therefore:
- "The client can supply the fields" is **INFERRED protocol-wise for a hypothetical `bsd:a` client**.
- "A concrete retail client does supply them" is **UNKNOWN / NOT TESTED**.
- The two named contract branches (`BSDSOCKET_END_TO_END_COUNT_CONTRACT.md`, `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md`) are **ABSENT → UNKNOWN**.

---

## 6. Task 5 — `nsd:a`/`nsd:u` and build variants kept separate

### 6.1 `nsd:a` vs `nsd:u` vs `bsd:*`

| Item | `nsd:a` | `nsd:u` | `bsd:a` | `bsd:s` |
|---|---|---|---|---|
| NPDM host list | Present | Present | Present | Present |
| `main` string VMA | `0x13312f` | `0x133129` | `0x12c276` | `0x12c27c` |
| Registration function | `0xe6c80` (ADR `0xe6cb0`) | `0xe6c80` (ADR `0xe6c9c`) | `0x70f30` (ADR `0x70fc0`), shared with `bsd:u` | `0x77920` (ADR `0x77938`) |
| Dispatch group | PM `0xe8e70` (26 handlers), vtable `0x176878+0x10` | PM `0xe8e70` (26 handlers), same | Socket PM `0x71e60` **INFERRED**; session PM group `0x6fc40`/`0x6ff00`/`0x70520` **VERIFIED data link** | Socket PM `0x71e60` **VERIFIED data link** (vtable `0x173ad0+0x30`), session group **INFERRED** |
| Command `0x1d` | Not present in PM `0xe8e70` | Not present in PM `0xe8e70` | Handler `0x75960` in PM `0x71e60` (VERIFIED) | Same PM `0x71e60` (INFERRED reachability from name) |
| Command `0x1e` | Handler `0xea080` in PM `0xe8e70` (shared with `nsd:u`; separate from socket) | Handler `0xea080` in PM `0xe8e70` (separate) | Handler `0x75b40` in PM `0x71e60` (VERIFIED) | Same PM `0x71e60` (INFERRED reachability from name) |
| 23.6.0 browser applet ACL | Absent (`False`) | Present (`True`) | Present (`True`) | Absent (`False`) |
| 23.6.0 browser applet command builders | Not observed | Not observed | No `0x1d`/`0x1e` builder observed | No `0x1d`/`0x1e` builder observed |

**Key separation:** command number `0x1e` exists in **two different** message-loop functions: `0x71e60` → `0x75b40` (socket) and `0xe8e70` → `0xea080` (nsd). These are different handlers in different tables. A `nsd:u` ACL entry or `nsd` command number must not be used to infer a path to the socket handler `0x75b40`. No evidence links `nsd:*` to PM `0x71e60`.

### 6.2 Build variants

| Build | Client ACL / literals | Client command-builder evidence | Server binary available |
|---|---|---|---|
| 23.0.0 applets | ACL includes `bsd:a`, `nsd:u`, `sfdnsres` (named reports) | Static acquisition callsites reported for `bsd:a`/`nsd:u`; no per-command inventory for `0x1d`/`0x1e` | No 23.0.0 `bsdsocket` server |
| 23.5.0 applets | ACL identical to 23.0.0 (named reports) | Same as 23.0.0 | No 23.5.0 `bsdsocket` server |
| 23.6.0 applets | ACL identical (local NPDM token check); `bsd:a` literal local | Shared-marshaller 22 IDs, none `0x1d`/`0x1e` (local scan matches v3 §4.2) | 23.6.0 `bsdsocket` main only |

No claim of server-side command stability from 23.0.0/23.5.0 to 23.6.0 is possible because no matching older server binary exists (`IPC_SERVER_DISPATCH_DECODE.md` §4.9, §8; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.1 item 6). The 23.6.0 server dispatch for `0x1d`/`0x1e` is verified only for the 23.6.0 server build.

---

## 7. Task 6 — Reachability graph (every edge labelled)

Machine-readable copy: `BSDSOCKET_RETAIL_COMMAND_PATH_GRAPH.tsv`.

```
[systemWeb/openWeb NPDM ACL] --(E01 VERIFIED: declares bsd:a)------------------+
[systemWeb/openWeb NPDM ACL] --(E02 VERIFIED in named reports: 23.0.0/23.5.0)--+
[23.6.0 applet flat image]   --(E03 VERIFIED: "bsd:a" literal)----------------+
                                                                              v
[bsd:a literal (applets)] --(E04 VERIFIED in named reports: static acquire)--> [service acquisition wrapper]
                                                                              |
                                       (E05 NOT TESTED: runtime acquisition)  v
                                                                      [live bsd:a session]
                                                                              |
                                       (E06 VERIFIED generic / INFERRED bsd:a-specific: CMIF control stub cmd 3/0)
                                                                              |
[applet SFCI builder] --(E07 UNKNOWN: no observed 0x1d/0x1e builder)-------->|
                                                                              v
[bsdsocket main] --(E08 VERIFIED: bsd:a string 0x12c276, ADR 0x70fc0, fn 0x70f30)--> [bsd:a registration]
[bsd:a registration 0x70f30] --(E09 VERIFIED data link: vtable 0x1738c8+0x50)--> [session PMs 0x6fc40/0x6ff00/0x70520]
[bsd:a registration 0x70f30] --(E10 INFERRED: class/locality)-----------------> [socket PM 0x71e60]
[bsd:a session] --(E16 UNKNOWN / NOT TESTED: runtime routing to PM)-----------> [PM 0x71e60]
[PM 0x71e60] --(E11 VERIFIED: table 0x12bad8 -> slot 0x7217c -> b 0x72190)--> [handler 0x75960 (cmd 0x1d)]
[PM 0x71e60] --(E12 VERIFIED: table 0x12bada -> slot 0x7233c -> b 0x72350)--> [handler 0x75b40 (cmd 0x1e)]
[handler 0x75960] --(E13 VERIFIED: slot 0x173350+0x108 -> 0x6df20 -> 0x6b7f0 -> 0x65700)--> [sink 0x517a0]
[handler 0x75b40] --(E14 VERIFIED: slot 0x173350+0x110 -> 0x6df30 -> 0x6be70 -> 0x65520)--> [sink 0x51290]
[handlers 0x75960/0x75b40] --(E15 VERIFIED server consumption; client supply UNKNOWN)--> [count raw+4; descriptor via ctx vtable+0x10]
[PM 0x71e60 dispatch path] --(E17 UNKNOWN: per-command authorization not decoded)---> [authorization decision]
[nsd:u ACL in 23.6.0 applets] --(E18 INFERRED: shared reg 0xe6c80 -> PM 0xe8e70; NOT 0x71e60)--> [PM 0xe8e70 handlers]
[PM 0xe8e70 cmd 0x1e] --(E19 VERIFIED separate: -> 0xea080, unrelated to 0x75b40)--> [nsd handler]
[BSDSOCKET_END_TO_END_COUNT_CONTRACT.md branch] --(E20 UNKNOWN: input absent)------> [end-to-end count contract]
[BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md branch] --(E21 UNKNOWN: input absent)-> [descriptor transport contract]
```

**Summary of edge labels:**

| Label | Edges |
|---|---|
| VERIFIED | E01, E02 (named-report), E03, E04 (named-report), E06 (generic stub), E08, E09, E11, E12, E13, E14, E15 (server consumption), E19 |
| INFERRED | E10 (`bsd:a` → PM `0x71e60`), E06 (`bsd:a`-specific session use), E18 (`nsd:u` → PM `0xe8e70`; no link to `0x71e60`) |
| NOT TESTED | E05 (runtime acquisition), E16 runtime dispatch |
| UNKNOWN | E07 (client builder for `0x1d`/`0x1e`), E16 (runtime routing), E17 (per-command authorization), E20 (count contract input absent), E21 (descriptor transport contract input absent) |

---

## 8. Required verdict and rationale

| Candidate verdict | Applies? | Rationale |
|---|---|---|
| `RETAIL_PATH_CONFIRMED` | No | No observed retail client command builder for `0x1d`/`0x1e` on `bsd:a`; `bsd:a` → PM `0x71e60` is inferred, not proven; per-command authorization is unknown; no runtime observation; two contract inputs absent. |
| `RETAIL_PATH_NOT_ESTABLISHED` | **Yes** | Static server dispatch from PM `0x71e60` to wrappers `0x75960`/`0x75b40` is verified. Static client permission, name literal and acquisition callsite exist. But the full retail client → selected handler chain is not established: the client command-construction edge (E07), runtime binding edge (E16), runtime edge (E05), per-command authorization (E17), and the two absent contract branches (E20/E21) remain open. |
| `PARTIAL` | Describes static edge coverage only | Using `PARTIAL` as the overall verdict could imply partial retail reachability, which is not proven. Static coverage is partial; the overall retail conclusion is not established. |
| `UNKNOWN` | No (overall) | Many edges are verified statically; the result is more specific than wholly unknown. |

**Final verdict: `RETAIL_PATH_NOT_ESTABLISHED`.**

**Counter-evidence and corrections carried forward:**
- ACL presence for `bsd:a`/`nsd:u` is permission only; static literal/callsite presence is not runtime execution (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.3–§7.4; `IPC_CLIENT_CALLSITE_SURVEY.md` §4.2, §5).
- `IPC_SERVER_DISPATCH_DECODE.md` (v3) §4.7 and `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.3/§4.5 treat `bsdsocket` service-name binding as UNKNOWN. `BSDSOCKET_RETAIL_REACHABILITY.md` §3.3 adopts the later corrected dispatch report's bindings only as INFERRED where no direct vtable link exists. This report keeps that classification.
- `nsd:a` → PM `0xd1560` assignment in the old dispatch report is contradicted by shared registration function `0xe6c80` and by `BSDSOCKET_RETAIL_REACHABILITY.md` §2.3/§5; `0xd1560` remains UNKNOWN.
- The shared-marshaller command-ID set contains no `0x1d` or `0x1e`; this is not proof that no client anywhere sends them, because ~931 interface-specific builders were not extracted (`IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.1 item 5; `IPC_CLIENT_CALLSITE_SURVEY.md` §9 item 1).
- No malformed requests were sent; no access-control bypass was attempted. The count-validation observation in `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` is a static check-gap report, not a reachability or exploit finding.
- `RESEARCH_SUMMARY.md` line 706 (quoted via the named reports) records no retail caller, service permission path, or stock-state trigger for public `SendMMsgNoMem`/`RecvMMsgNoMem` leads; public documentation was not used to infer reachability.

**Missing prerequisites (to move the verdict):**
1. Extract the 23.6.0/23.5.0/23.0.0 applet interface-specific SFCI builders and search all of them for command IDs `0x1d`/`0x1e` bound to a `bsd:a` session (closes E07).
2. Prove `bsd:a` session → PM `0x71e60` wiring (constructor/static-init xref to vtable `0x173ad0` or benign runtime trace on the project-owned test setup with module base, requested name, session handle, PM entry) (closes E10/E16).
3. Decode per-command authorization checks in PM `0x71e60` and the context-vtable methods `[x8+0x0/+0x10]` (closes E17).
4. Supply the two absent named inputs (`BSDSOCKET_END_TO_END_COUNT_CONTRACT.md`, `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md`) or rerun those branches (closes E20/E21).
5. Benign runtime trace on the project-owned test setup (requested service name, result, session handle, PM entry, command ID, wrapper VMA) (closes E05/E16; no destructive or malformed testing).

---

## 9. Supporting files

| File | Purpose |
|---|---|
| `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` | This report |
| `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log` | Local verification log: artifact hashes, PM table entries/slots, wrapper and implementation instructions, dispatch slots/thunks, applet ACL tokens/literals, shared-marshaller command-ID scan |
| `BSDSOCKET_RETAIL_COMMAND_PATH_GRAPH.tsv` | Edge-labelled reachability graph (E01–E21) |
| `tools/bsdsocket_retail_cmd_path_audit.py` | Read-only verification script; run `python tools/bsdsocket_retail_cmd_path_audit.py` (exit 0) |
| `tools/bsdsocket_input_audit.py` | Existing read-only NSO0 loader/disassembler helper |

---

## 10. Self-review (original prompt, point by point)

| # | Requirement / check | Result | Evidence / honesty note |
|---|---|---|---|
| 1 | Trace service acquisition, session creation, command construction, dispatch for `0x1d`/`0x1e` using matching artifacts | **PARTIAL / DONE** | §2 stages S0–S8. Server dispatch fully traced and locally verified. Client acquisition traced from named reports; session creation generic; client command construction for `0x1d`/`0x1e` not observed (UNKNOWN); runtime not tested. |
| 2 | Identify concrete retail clients; distinguish observed callers from hypothetical clients | **DONE** | §3 table: observed `systemWeb`/`openWeb` permission/acquisition/literals; server-internal client references not retail applet callers; hypothetical client defined. |
| 3 | Reconcile ACLs, registration, dispatch, caller permissions, client callsites as separate facts | **DONE** | §4 layer table; §6 separate `nsd`/build facts. |
| 4 | Verify whether the relevant client can supply audited count/descriptor fields and preconditions | **DONE (with UNKNOWN branches)** | §5.1 decoded server contract; §5.2 eight preconditions; absent contract inputs marked UNKNOWN. |
| 5 | Keep `nsd:a`/`nsd:u` and build variants separate; do not infer client path from ACL/table entry | **DONE** | §6.1–§6.2; command `0x1e` in PM `0xe8e70` explicitly separated from PM `0x71e60`. |
| 6 | Reachability graph with every edge labelled VERIFIED/INFERRED/NOT TESTED/UNKNOWN | **DONE** | §7 and `BSDSOCKET_RETAIL_COMMAND_PATH_GRAPH.tsv` (E01–E21, all labelled). |
| 7 | Required verdict stated (`RETAIL_PATH_CONFIRMED`, `RETAIL_PATH_NOT_ESTABLISHED`, `PARTIAL`, `UNKNOWN`) | **DONE** | §8 → `RETAIL_PATH_NOT_ESTABLISHED`, matches evidence. |
| 8 | Work only from exact named reports/artifacts; absent input → stop branch, mark UNKNOWN, no substitution | **DONE** | §1.1: two named inputs ABSENT and marked UNKNOWN; four present exact-named files read (one from commit `301b9ec`, stated openly). No similarly named file substituted. |
| 9 | Record filename, firmware/build label, byte size, SHA-256 whenever available; separate archive identity, build consistency, Nintendo authenticity, console attribution | **DONE** (authenticity/console NOT TESTED) | §1.1–§1.3; identity layers separated. 23.6.0 `bsdsocket` main/NPDM and applet NPDMs/flat images hashed locally; 23.0.0/23.5.0 applet hashes not re-derived here and marked as inherited; bsdsocket NCA hash quoted from log, not re-hashed. |
| 10 | State address convention for every address; do not mix conventions | **DONE** | §1.4; all addresses labelled flat NSO0/NSO VMA; no runtime or file-offset addresses mixed. |
| 11 | Every material claim cites report section, path, hash, disassembly instruction, test or runtime log | **DONE** | Inline citations throughout; local claims backed by `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.log` and script. |
| 12 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | §2–§8 status columns, §7 edge labels, §8 counter-evidence and missing prerequisites. |
| 13 | Do not infer vulnerability from suspicious pattern; no crash/exploit/privilege escalation/jailbreak claim without complete chain | **DONE** | No such claim made. Count gap is cited only as static check-gap context. |
| 14 | No destructive console testing, no unauthorized targets, no access-control bypass; benign runtime only on project-owned setup | **DONE** | Static-only; no runtime test was run. |
| 15 | Deliver named report `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` and supporting tables/scripts/logs; plain-language summary; final self-review | **DONE** | This file; summary at top; supporting log, TSV and script; this section at end. |
| 16 | Verify every address, hash, count and quoted instruction against actual binary/files; say honestly what was not analyzed | **DONE / HONEST** | Re-verified locally: bsdsocket main/NPDM hashes, `bsd:a` string/ADR/vtables, PM `0x71e60` table entries and slot targets, wrapper/impl instructions and dispatch slots/thunks, applet NPDM tokens/literals/flat hashes, shared-marshaller scan (23 callsites, 22 IDs, no `0x1d`/`0x1e`). Not independently re-disassembled here: 23.0.0/23.5.0 applet acquisition callsites and CMIF control-stub details (`IPC_CLIENT_CALLSITE_SURVEY.md` §4.2/§5; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §4.2), downstream sink internals (`0x517a0`/`0x51290`, prior audit L1; `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` §5 reports count bound), context-vtable method implementations, `ProcessMana` KIP, 23.0.0/23.5.0 server binaries. |
| 17 | Fix anything wrong/missing that can still be fixed; list unfixable gaps openly | **DONE** | Corrected local script after two verification mismatches (slot stub is multi-instruction ending in `b`; `0x1e` wrapper loads dispatch slot via `[x21]+0x110`). All remaining gaps listed in §8 and §4. |
| 18 | Global self-review: checklist item by item with DONE/PARTIAL/MISSING and evidence | **DONE** | This table. Items 1 is honestly marked PARTIAL/DONE for the client command-construction/runtime stages; no item is hidden. |

**Self-review conclusion:** All prompt requirements are covered. The only intentionally incomplete areas are the ones the evidence cannot close: absent count/descriptor contract inputs (UNKNOWN), unobserved retail client builders for `0x1d`/`0x1e` (UNKNOWN), inferred `bsd:a` → PM `0x71e60` binding (INFERRED), undecoded per-command authorization (UNKNOWN), and no runtime test (NOT TESTED). The verdict `RETAIL_PATH_NOT_ESTABLISHED` matches this evidence.
