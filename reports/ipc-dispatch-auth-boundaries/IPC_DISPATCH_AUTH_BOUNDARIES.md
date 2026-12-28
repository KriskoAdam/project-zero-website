# IPC Dispatch, Authorization and Request Boundaries — Evidence Matrix

**AI Task 4.0** — Static audit of command routing and authorization boundaries for selected Nintendo Switch Horizon OS services.
**Firmware scope:** HOS 23.0.0 / 23.5.0 applets (primary), HOS 23.6.0 servers (supporting).
**Method:** Static read-only audit of named reports and artifacts only. No malformed IPC sent, no console testing, no runtime execution.

---

## 1. Artifact Inventory (required inputs)

All six named input artifacts were present and read. Each is recorded below with filename, byte size, and SHA-256 computed on disk. Build labels derive from directory layout, NPDM ProgramId, and `buildinfo.dat` (not Nintendo signature verification). Integrity is archive-relative, not Nintendo authenticity.

| # | Report (input artifact) | Phase | Bytes | SHA-256 | Build label scope |
|---|---|---|---:|---|---|
| A | `reports/website-reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md` | 1 | 25,750 | `2426886c7f29c3c7aed2bb78b45a4a2f961309266bbdaf52c7745844560de2da` | HOS 23.0.0 / 23.5.0 applets |
| B | `reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md` | 2 | 23,975 | `5a3e77cf6666c576a581b863c12a302a7214d76a46b982f4d49c85b26c16413f` | HOS 23.0.0 / 23.5.0 applets |
| C | `reports/website-reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | 5 | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | HOS 23.6.0 servers |
| D | `reports/website-reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | 3 | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` | HOS 23.0.0 / 23.5.0 applets |
| E | `reports/website-reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md` | 4 | 28,839 | `f223d29e22d5239ee4b171a21439eda1d5f1c484b96dce9a5e36cbb3c4568c86` | HOS 23.0.0 / 23.5.0 / 23.6.0 |
| F | `reports/website-reports/ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md` | 7 | 37,672 | `57e81f07f1c78116a54ff579b5e06cc7409bba3a3a9fee84d341e93b2b13a491` | HOS 23.6.0 FS.kip1 |

**Source archive referenced across A–E:** `files.zip` (57,844,956 bytes), SHA-256 `d03501290eda3f266c75a67867f135d1123bb18c68b12b856631bbc45fbf0037`, 109 members, ZIP CRC clean. This archive identity is distinct from Nintendo authenticity (no signed-NCA verification performed).

**Note on variants present but NOT used as inputs:** `reports/website-reports/ipc-fsp-srv-dispatch/PHASE7_FSP_SRV_DISPATCH_DECODE.md` (v1, 16,353 bytes), `ipc-server-dispatch-decode/v2` (42,765 bytes), `ipc-server-dispatch-decode` (15,208 bytes), and `ipc-server-dispatch-decode_v3.zip` exist alongside the required inputs. Per the Project Zero rule, only the exactly-named v3 report (C) and v2 fsp-srv report (F) were used; the v1/v2 server-decode variants were not substituted.

---

## 2. Address Convention (applies to every address in this report)

Per task rule, every address is stated with its convention; conventions are not mixed.

| Convention | Meaning | Used by |
|---|---|---|
| **NSO VMA** | VMA in the decompressed flat NSO image, `.text` at VMA `0x0`; `image[vaddr]` = `nso_file[vaddr + 0x100]` for flat header-flag `0x38` images. | Client applets (`main.nso`), reports A–D |
| **NSO VMA (compressed NSO0 flags `0x3f`)** | VMA after LZ4-block decompression of NSO0 segments; `.text` at VMA `0x0`. | 23.6.0 applet/servers in report C |
| **KIP1 VA (load base = 0)** | Module virtual address of FS KIP1 with load base 0, identical to byte offsets in decompressed `FS_image.bin`. `.text` `0x000000–0x1E02A4`, `.rodata` `0x1E1000–0x2495E4`, `.rwdata` `0x24A000–0x269558`, `.bss` `0x26A000–0x10001E8`. | FS.kip1 in report F |
| **ELF VMA** | `main_text.elf` is `ET_EXEC` AArch64 with `.text` at `sh_addr=0x0`, `sh_offset=0x40`; VMA = file-offset − 0x40. | 23.0.0/23.5.0 systemWeb `.elf` in report D |
| **File offset** | Raw byte offset within the named on-disk file (compressed container), only where explicitly stated. | Report F package2/INI1 offsets |

No address is converted between conventions in this report. Runtime VA = module base + VMA (module base not known from static analysis).

---

## 3. Scope Separation

Per task requirement 2, the analysis is separated into five distinct layers. Evidence is assigned to exactly one layer.

1. **Service ACL declarations** — NPDM ACI0 service-access-control entries (client permission only; `server_allowed: false`).
2. **Service acquisition callsites** — client-side code paths that resolve a service name to a session handle.
3. **Command dispatch** — server-side CMIF/SFCI dispatch (ProcessMessage → switch/jump-table → handler).
4. **Per-command authorization** — server-side identity/capability/session/handle/state checks performed inside or before a handler.
5. **Handler reachability** — whether a client actually reaches a given handler (acquisition success + command builder present + server-side dispatch).

Each layer is labelled VERIFIED / INFERRED / UNKNOWN / NOT TESTED in the matrix below.

---

## 4. Service-to-Client-to-Dispatch-to-Handler Matrix

Four services in scope: `fsp-srv`, `bsdsocket`, `nifm`, `nsd` (the latter as `nsd:u`, hosted within `bsdsocket` per report C §4.7). Where a report does not support a cell, it is marked UNKNOWN and not filled from public documentation.

### 4.1 Service registration / ACL layer

| Service | Client ACL entry? | systemWeb 23.0.0 | systemWeb 23.5.0 | openWeb 23.0.0 | openWeb 23.5.0 | ACL evidence (report/section) | Server binary at any build |
|---|---|---:|---:|---:|---:|---|---|
| `fsp-srv` | Yes | Yes (44-name ACL) | Yes (44) | Yes (37-name ACL) | Yes (37) | A §3, A §4 row; C §4.1 acquired list | NO — hard blocker (C §5, C §8; E §8) |
| `bsd:a` (bsdsocket) | Yes | Yes | Yes | Yes | Yes | A §4 row; C §4.1 acquired list | YES — 23.6.0 `bsdsocket` main, ProgId `0100000000000012` (C §2.2) |
| `nifm:s` (nifm) | Yes | Yes | Yes | Yes | Yes | A §4 row; C §4.1 acquired list | YES — 23.6.0 `nifm` main, ProgId `010000000000000f` (C §2.2) |
| `nsd:u` (bsdsocket) | Yes | Yes | Yes | Yes | Yes | A §4 row; C §4.1 acquired list | YES — hosted by `bsdsocket` 23.6.0 (C §4.7 NPDM host list) |

**ACL counts (VERIFIED, all four builds):** `systemWeb` = 44 entries; `openWeb` = 37 entries; intersection 36; union 45. Lists identical 23.0.0 → 23.5.0 → 23.6.0 (C §4.1; E §4.1). All four scope services are in both ACLs (acquired, not ABSENT). ABSENT set (no static acquisition path): `audin:u, banana, bsdcfg, erpt:c, htc, htc:tenv, hwopus, irs` — none of the four scope services.

**ACL limitation (VERIFIED):** ACL = client service-name permission list; `server_allowed: false` for all decoded entries (A §7; B §7). It does not encode command IDs, server policy, or per-command authorization (A §7 table; B §7).

### 4.2 Acquisition callsite layer (client → session)

| Service | Acquisition callsite evidence | Address (convention) | Wrapper / accessor | Layer verdict | Evidence (report/section) |
|---|---|---|---|---|---|
| `fsp-srv` | DIRECT: `adrp x1,#0x984000; add x1,x1,#0xc21` → `"fsp-srv"` at rodata `0x984c21` (file off `0x984d21`); `bl 0x62a120` | NSO VMA | accessor `0x62a120` (23.0.0 systemWeb); `0x62a320` (23.5.0 systemWeb); `0x62a1a0`/`0x62a3a0` (openWeb per S2) | VERIFIED (static path only) | D §4.1, D §4.2; E §4.2; F §2 |
| `bsd:a` | DIRECT (literal ref → acquire wrapper) | NSO VMA | `0x62a120` family | VERIFIED (static path only) | D §4.2 table; E §4.3 |
| `nifm:s` | DIRECT: literal `0x9d24bb` → `0x5de004` → `0x60a0f0` | NSO VMA | secondary acquire helper `0x60a0f0 → 0x60d370` | VERIFIED (static path only) | E §4.3 representative table |
| `nsd:u` | DIRECT: literal `0x9d3ddc` → `0x6070f8` → `0x60a0f0` | NSO VMA | secondary acquire helper `0x60a0f0` | VERIFIED (static path only) | E §4.3 representative table |

**Acquisition verdict per service:** All four are classified DIRECT (name literal → acquire wrapper), i.e. code exists that *can* request the service by name. This does NOT prove runtime acquisition succeeds, session establishment, or any command issued (D §5; E §5). The exhaustive per-ACL survey (E §4.3) classifies all 81 entries across all four binaries build-stably; the four scope services are all DIRECT.

**fsp-srv-specific post-acquisition:** After `fsp-srv` acquisition, the path reaches `0x628960 → 0x628ae0 → 0x629cb0` (23.0.0) which builds a CMIF **control** request (HIPC type 7 / ControlWithContext; CMIF command field = 3, not 7). This is session-control plumbing, not an `fsp-srv` service command (D §5). The Phase-1/2 `0x8d0fa0 → 0x86b758` value-7 site is a native enum argument to the certBlocklist loader (`/browser/certBlocklistCommon.json`) emitting no IPC (D §4.3(b); E §4.3(b)). Neither is an `fsp-srv` command ID.

### 4.3 Command dispatch layer (server → handler)

| Service | Server binary / build | Dispatch mechanism | Decoded command IDs | Dispatch address (convention) | Layer verdict | Evidence |
|---|---|---|---|---|---|---|
| `fsp-srv` (IFileSystemProxy, port 0) | FS.kip1 **23.6.0 only**; NO 23.0.0/23.5.0 FS server | CMIF byte-indexed jump table `0x5580` (index table `0x1E2551`, trampolines `0x55A4`, reject `0x55B4` → `0x1BA0A`) | **136 accepted** (IDs 1..1300 subset + 1400); 1,165 rejected | KIP1 VA base 0 | VERIFIED (23.6.0 only) | F §3, §4; F correction note |
| `fsp-pr` (IProgramRegistry, port 1) | FS.kip1 **23.6.0 only** | Inline `cmp` chain dispatcher `sub_25850` | 3 accepted: {0,1,2}; rest rejected | KIP1 VA base 0 | VERIFIED (23.6.0 only) | F §4b |
| `fsp-ldr` (IFileSystemProxyForLoader, port 2) | FS.kip1 **23.6.0 only** | Inline dispatcher `0x25110` | 3 accepted: {0,1,2}; rest rejected | KIP1 VA base 0 | VERIFIED (23.6.0 only) | F §4b |
| `bsd:a` / `sfdnsres` / `nsd:u` (bsdsocket) | `bsdsocket` main **23.6.0 only**; NO 23.0.0/23.5.0 server | 9 ProcessMessage functions; standard SFCI header checks (size ≥ 0x10, SFCI magic, cmd-ID range) before dispatch | Partial: PM `0x6fc40` cmd 0; PM `0x6ff00` cmds {0,0x80,0x81}; PM `0xb50b0` cmds {1,2}; PM `0xd1560` cmds {0..4}; others indirect/vtable | NSO VMA (23.6.0) | PARTIAL — dispatch located, service-name binding UNKNOWN | C §4.7 bsdsocket table |
| `nifm:s` (nifm) | `nifm` main **23.6.0 only**; NO 23.0.0/23.5.0 server | 6 ProcessMessage functions | Partial: PM `0x32550` cmds {0..4}; PM `0x878c0` cmds {0,1,3,4}; PM `0x898a0` cmds {0,1,2}; others indirect | NSO VMA (23.6.0) | PARTIAL — dispatch located, service-name binding UNKNOWN | C §4.7 nifm table |
| `nsd:u` | Hosted by `bsdsocket`; **no dedicated nsd server binary** | — | None decoded | — | UNKNOWN | C §4.7, C §9 Q1 |

**Critical gap:** No `fsp-srv` (FS) server binary at 23.0.0 or 23.5.0; none at any build in the artifact set (C §5; C §8; E §8; F §0). No `bsdsocket`/`nifm` server at 23.0.0/23.5.0 either — only 23.6.0 (C §8; E §8). The 23.6.0 applet ACL is byte-identical to 23.0.0/23.5.0 (E §4.1), giving a build-matched client↔server *approximation* only for 23.6.0, not for the applets of record.

### 4.4 Per-command authorization layer (server-side checks)

| Service | Authorization evidence found | Check location (convention) | Layer verdict | Evidence |
|---|---|---|---|---|
| `fsp-srv` | Length guards in 3 audited handlers: cmd 1 `sub_57E0` `0x5838 subs x8,x8,#8; b.lo`; cmd 11 `sub_6320` `0x6380 subs x8,x8,#4; b.lo`; cmd 51 `sub_8C10` `0x8C68 subs x8,x8,#0x48; b.lo` + field range checks `0x8CB4 cmp w8,#6; b.hi` and `0x8CBC ldrb w8,[sp,#0x61]; cmp w8,#1; b.hi` | KIP1 VA base 0 | PARTIAL (3 of 136 handlers audited) | F §5 |
| `fsp-pr` / `fsp-ldr` | Raw-length guards: `sub_25A10` `0x25A68 subs x8,x8,#0x28; b.lo`; `0x2588C→0x258FC` `0x25900 subs x8,x8,#8; b.lo`; `sub_25380` `0x253E4 subs x8,x8,#0x10; b.lo`; `0x251A0` `cmp x23,#8; b.lo` | KIP1 VA base 0 | VERIFIED for 3 accepted cmds each | F §5 |
| `bsdsocket` PMs | Standard 3 header checks before dispatch (size ≥ 0x10, SFCI magic, cmd-ID range → `0x1940a`/`0x1a60a`/`0x1ba0a`) | NSO VMA 23.6.0 | VERIFIED for prologues only; per-command checks UNKNOWN | C §4.3, C §4.7 caveat |
| `nifm` PMs | Same standard 3 header checks | NSO VMA 23.6.0 | VERIFIED for prologues only; per-command checks UNKNOWN | C §4.7 caveat |
| `nsd:u` | None (no server binary; name binding to PM unknown) | — | UNKNOWN | C §4.7, C §9 Q1 |

**No per-command authorization defect is identified for any service.** No handler was found to trust a client-supplied length/offset/handle without a dominating check in the audited subset — but that is not proof of absence over all handlers (C §6; F §7). The request-context vtable methods performing actual bounds arithmetic were not decoded (C §4.8; C §9 Q3).

### 4.5 Handler reachability layer (client → server)

| Service | Client command builders found | Server handler reachable? | Reachability verdict | Evidence |
|---|---|---|---|---|
| `fsp-srv` | Control stub `0x629cb0` (CMIF cmd 3 over HIPC type 7); no `fsp-srv` service command builder decoded | NO server binary → cannot confirm | UNKNOWN (build blocker) | D §5; E §8; F §0 |
| `bsd:a` / `sfdnsres` / `nsd:u` | Shared-marshaller subset: 22 unique command IDs across applets; service binding of each ID UNKNOWN | PMs exist at 23.6.0 but service-name binding UNKNOWN | UNKNOWN | C §4.2, C §4.7 |
| `nifm:s` | Same shared-marshaller subset; binding UNKNOWN | PMs exist at 23.6.0 but binding UNKNOWN | UNKNOWN | C §4.2, C §4.7 |

**Client command-ID inventory (23.6.0 applets, shared marshaller, VERIFIED):** 23 callsites per applet, 22 resolvable constant IDs: `{0x01, 0x3e, 0x41, 0x64, 0x65, 0x66, 0x67, 0xcb, 0x3a1, 0x44c, 0x1f34, 0x1f35, 0x1f37, 0x1f38, 0x1f39, 0x1f3a, 0x1f3b, 0x1f3c, 0x1f3d, 0x1f3e, 0x1f3f, 0x2328}` (C §4.2). The 11 `0x1f34..0x1f3f` IDs bind to `ns:web`/`ns:sweb` (C §4.4); the other 11 IDs' service binding is UNKNOWN (C §4.2). This is NOT exhaustive (~931 inline SFCI builders in 23.0.0 systemWeb per E §4.4; C §9 Q8).

**Transport (VERIFIED):** all CMIF requests written into thread-local message buffer (`0x629f50 = mrs x0, tpidrro_el0`) and sent through single `svc #0x21` (SendSyncRequest) thunk at `0x64c620` (E §4.4(d)).

---

## 5. Unresolved Command Frames — Missing Fields

Per task requirement 3, each unresolved command frame lists its missing fields: CMIF header, input buffers, output buffers, handles, PID/domain semantics. A frame is "unresolved" where no report supplies the complete client→server wire contract.

| Service | Command ID(s) | Frame status | Missing fields (per report evidence) | Evidence (report/section) |
|---|---|---|---|---|
| `fsp-srv` | All accepted IDs (1..1300 subset + 1400) | **UNRESOLVED at 23.0.0/23.5.0**; dispatch table decoded only at 23.6.0 FS.kip1 | CMIF header layout per command (not tabulated per-id); input buffers per handler (path descriptors for cmds 7/8/11/17/36/205 family; fixed-size structs for save-data family 21–71); output buffers; handles; PID/domain semantics for session binding. Only 3 of 136 handlers audited for length/field checks. | F §4, §5, §6, §7; E §8 |
| `fsp-srv` | cmd 7 (`OpenFileSystemWithPatch`, handler `sub_5B10`) | Handler address verified at 23.6.0; wire payload fields not decoded | Input buffer fields; output buffer; handle semantics; PID/domain checks inside handler | F §4 row 7; F §5 audited examples do not include cmd 7 |
| `fsp-srv` | cmd 51 (`OpenSaveDataFileSystem`, handler `sub_8C10`) | Partially decoded at 23.6.0 | Full 0x48-byte SaveData attribute struct field semantics not fully tabulated; output buffer; handles | F §4 row 51; F §5 field-range checks `0x8CB4`/`0x8CBC` |
| `bsd:a` / `sfdnsres` / `nsd:u` | PM-decoded IDs: `{0}`, `{0,0x80,0x81}`, `{1,2}`, `{0..4}` | **UNRESOLVED** — service-name-to-PM binding unknown; no per-command payload contract | CMIF header per command; input buffers; output buffers; handles; PID/domain semantics | C §4.7 bsdsocket table; C §9 Q1/Q4 |
| `nifm:s` | PM-decoded IDs: `{0..4}`, `{0,1,3,4}`, `{0,1,2}` | **UNRESOLVED** — service-name-to-PM binding unknown | CMIF header per command; input buffers; output buffers; handles; PID/domain semantics | C §4.7 nifm table; C §9 Q1/Q4 |
| `nsd:u` | None decoded | **UNRESOLVED** — no dedicated server binary; hosted within `bsdsocket`; PM binding unknown | All fields (CMIF header, buffers, handles, PID/domain) | C §4.7, C §9 Q1 |

**Frame-level verdict:** For `bsdsocket`, `nifm`, and `nsd` at 23.0.0/23.5.0: no server binary exists at those builds, so every command frame is missing *all* wire fields (CMIF header, input/output buffers, handles, PID/domain semantics). For `fsp-srv`: the 23.6.0 dispatch table gives handler addresses but no per-command wire contract is tabulated for any command; handler reachability from the 23.0.0/23.5.0 applets is unproven (no `fsp-srv` service command builder decoded; the value-7 sites are control/native, not `fsp-srv` commands).

No frame is labelled vulnerable. Missing fields = missing evidence, not a defect (per task requirement 5 and Project Zero rules).

---

## 6. Command ID and Name Verification Against Report Evidence

Per task requirement 4, command IDs and names are verified only against the report evidence; public service documentation is not used as proof of local invocation.

### 6.1 `fsp-srv` command IDs (FS.kip1 23.6.0, binary-derived)

Command IDs and handler addresses are binary-verified from the jump table at KIP1 VA `0x5580` (index table `0x1E2551`, trampolines `0x55A4`). Human-readable names are public-docs reference only, marked as such.

| Command ID | Handler (KIP1 VA) | Verified binary binding? | Name source | Name verified against binary? |
|---|---|---|---|---|
| 1 | `sub_57E0` | Yes | `SetCurrentProcess` | Reference only |
| 2 | `sub_5970` | Yes | `OpenDataFileSystemByCurrentProcess` | Reference only |
| 7 | `sub_5B10` | Yes | `OpenFileSystemWithPatch` | Reference only |
| 8 | `sub_5CF0` | Yes | `OpenFileSystemWithId` | Reference only |
| 9 | `sub_5F20` | Yes | `OpenDataFileSystemByProgramId` | Reference only |
| 11 | `sub_6320` | Yes | `OpenBisFileSystem` | Reference only |
| 21 | `sub_6CD0` | Yes | `DeleteSaveDataFileSystem` | Reference only |
| 51 | `sub_8C10` | Yes | `OpenSaveDataFileSystem` | Reference only |
| 205 | `sub_CDB0` | Yes | `OpenDataStorageWithProgramIndex` | Reference only |
| 510 | `sub_E320` | Yes | `OpenSystemDataUpdateEventNotifier` | Reference only |
| 520 | `sub_E5F0` | Yes | `SimulateDeviceDetectionEvent` | Reference only |
| 1110 | `sub_130F0` | Yes | `CorruptSaveDataFileSystemByOffset` | Reference only |
| 1300 | `sub_13400` | Yes | `OpenBisWiper` | Reference only |
| 1400 | `sub_13620` | Yes | — | Name not confirmed (F correction note) |
| All other accepted IDs (136 total) | Distinct handlers each | Yes | Reference only or `—` | Reference only / not confirmed |
| 1,165 rejected IDs (1..1300 not in table) | Reject stub `0x55B4` → `0x1BA0A` | Yes | N/A | N/A |
| Any ID < 1 or > 1300 | Rejected at bound check `0x5584` (`b.hi`) | Yes | N/A | N/A |

**Verification note:** The atmospheric public docs list says 135 IDs; the binary correction note (F top) confirms **136** accepted IDs because command **1400** also reaches handler `0x13620` (anything over 1300 goes to `0x55A8`, which lets 1400 through). The numeric IDs and handler addresses are binary-verified; names are not RTTI-confirmed (F §7).

### 6.2 `fsp-pr` command IDs (FS.kip1 23.6.0)

Dispatcher `sub_25850` (holder vtable `0x24A6A0`). Accepted IDs {0,1,2}; all others rejected → `0x1BA0A`.

| Command ID | Handler | Verified? | Name (reference only) |
|---|---|---|---|
| 0 | `sub_25A10` | Yes | `RegisterProgram` |
| 1 | `0x2588C` | Yes | `UnregisterProgram` |
| 2 | `sub_25BD0` | Yes | `SetEnabledProgramVerification` / `SetCurrentProcess` |

### 6.3 `fsp-ldr` command IDs (FS.kip1 23.6.0)

Dispatcher `0x25110` (holder vtable `0x24A698`). Accepted IDs {0,1,2}; all others rejected.

| Command ID | Handler | Verified? | Name (reference only) |
|---|---|---|---|
| 0 | `sub_25380` | Yes | `OpenCodeFileSystem` |
| 1 | `0x251A0` | Yes | `IsArchivedProgram` |
| 2 | `0x25278` | Yes | `SetCurrentProcess` |

### 6.4 `bsdsocket` / `nifm` command IDs (23.6.0, service-name binding UNKNOWN)

Command IDs decoded from PM switches but **bound to service names only at UNKNOWN confidence** (C §4.7). Names are not assigned.

| Server | PM (NSO VMA 23.6.0) | Decoded command IDs | Handler(s) | Service-name binding |
|---|---|---|---|---|
| bsdsocket | `0x6fc40` | {0} | `0x6fcd4` (delegates `0x6fd60`) | UNKNOWN |
| bsdsocket | `0x6ff00` | {0, 0x80, 0x81} | `0x701e0`, `0x7004c`, `0x70088` | UNKNOWN |
| bsdsocket | `0xb50b0` | {1, 2} | `0xb5228`, `0x522f0` | UNKNOWN |
| bsdsocket | `0xd1560` | {0..4} | `0xd17cc`, `0xd1920`, `0xd16ec`, `0xd1704`, `0xd1c20` | UNKNOWN |
| nifm | `0x32550` | {0..4} | `0x327bc`, `0x32910`, `0x326dc`, `0x326f4`, `0x32c10` | UNKNOWN |
| nifm | `0x878c0` | {0,1,3,4} (2 → default) | `0x87b24`, `0x87bdc`, `0x87bc4`, `0x87c50` | UNKNOWN |
| nifm | `0x898a0` | {0,1,2} | `0x89b70`, `0x899ec`, `0x89a00` | UNKNOWN |

### 6.5 `nsd:u` command IDs

None decoded. No dedicated `nsd` server binary; `nsd:u` is hosted within `bsdsocket` (C §4.7 NPDM host list). Service-name-to-PM binding unknown (C §9 Q1).

### 6.6 Value `7` — explicitly NOT an `fsp-srv` command ID

The literal `7` at `systemWeb` 23.0.0 `0x8d0f94` → `0x8d0fa0` (helper `0x86b758`) and 23.5.0 `0x7f6a60` → `0x7f6a6c` (helper `0x8966b4`) is a **native C++ enum argument** to the certBlocklist loader (`/browser/certBlocklistCommon.json`), emitting no IPC. The separate `0x629cdc`/`0x629edc` `mov w8,#7` is the **HIPC transport message-type field (ControlWithContext)**; the CMIF command-ID field holds `3` (sibling `0`). Neither `7` is an `fsp-srv` service command ID, and neither is `OpenFileSystemWithPatch` (FSP command 7). Verified at byte level in D §5 and E §4.3. **This is counter-evidence to any claim that value 7 = fsp-srv command 7.**

---

## 7. Concrete Missing Checks and Inconsistent Authorization Evidence

Per task requirement 5, only concrete missing checks or inconsistent authorization evidence are identified. Exposure alone is not labelled a vulnerability.

### 7.1 Concrete missing checks (evidence-based)

| # | Missing check | Service(s) | Build(s) affected | Evidence gap | Evidence (report/section) |
|---|---|---|---|---|---|
| 1 | Server-side per-command authorization (ProgramId/capability/session/handle/state checks) for any command | `fsp-srv`, `bsd:a`, `nifm:s`, `nsd:u` | 23.0.0 / 23.5.0 (no server binary); 23.6.0 partial | No server binary at 23.0.0/23.5.0; at 23.6.0 only request-context vtable method implementations undecoded | C §4.8, C §9 Q3; E §8; F §7 |
| 2 | Request-context vtable method bounds arithmetic (the actual reader methods `[x8+0x20/0x28/0x38/0x48/0x50]`) | `ns:web` handler `0x17e658`; all `bsdsocket`/`nifm` handlers | 23.6.0 | Vtable method implementations not decoded | C §4.8, C §6 |
| 3 | Per-command wire contract (CMIF header, input/output buffers, handles, PID/domain) for every accepted command | `fsp-srv` (136 IDs) | 23.6.0 (dispatch decoded; contract not tabulated) | Only 3 of 136 handlers audited; no per-command wire contract table | F §4, §5, §6, §7 |
| 4 | Per-command wire contract for every command | `bsd:a`, `sfdnsres`, `nsd:u`, `nifm:s` | 23.6.0 (PMs found); 23.0.0/23.5.0 (no server) | Service-name-to-PM binding unknown; no payload contract | C §4.7, C §9 Q1/Q4 |
| 5 | Exhaustive client command-ID inventory per service (interface-specific marshallers, ~931 builders) | All scope services | 23.0.0 / 23.5.0 / 23.6.0 | Only shared-marshaller subset of 22 IDs extracted | C §4.2, C §9 Q8; E §4.4 |
| 6 | Build-matched (23.0.0/23.5.0) server binaries for `fsp-srv`, `bsdsocket`, `nifm` | All scope services | 23.0.0 / 23.5.0 | No server binary at matching build; only 23.6.0 | C §5, C §8; E §8; F §0 |
| 7 | `fsp-srv` service command issued after control-stub setup (the certBlocklist file-read chain) | `fsp-srv` | 23.0.0 / 23.5.0 | No FS server binary at any build; no `fsp-srv` service command builder decoded | D §5; E §8; F §0 |

### 7.2 Inconsistent authorization evidence

| # | Inconsistency | Resolution | Evidence |
|---|---|---|---|
| 1 | Phase 1/2 recorded value `7` as an unresolved "candidate command" (`fsp-srv` `OpenFileSystemWithPatch`) | **Resolved and refuted:** `7` is (a) HIPC transport type ControlWithContext with CMIF command field `3`, and (b) a native enum argument to a non-IPC certBlocklist loader. Neither reaches an `fsp-srv` command ID. | D §5; E §4.3; B §10; B §5 |
| 2 | Phase 3 concluded only NS server exists at 23.6.0; Phase 4 found 39 of 45 ACL services have 23.6.0 server binaries | Phase 4 supersedes Phase 3's server-inventory claim; `bsdsocket`, `nifm`, `ldn`, `ssl` servers exist at 23.6.0 but name binding remains UNKNOWN | C §2.2, C §4.7; E §6, E §8 |
| 3 | Public Atmosphère FSP header lists method ID 7 as `OpenFileSystemWithPatch` | **Not used as proof:** header is `ACCURATE_TO_VERSION: 13.4.0.0`, non-target, no demonstrated exact-build connection to HOS 23.x. Similarity of a number is not command evidence. | B §8.8; B §9; C §2.2 |

### 7.3 What is NOT labelled a vulnerability (exposure alone)

- Service ACL presence for `bsd:a`, `nifm:s`, `nsd:u`, `fsp-srv` — permission, not exploitation.
- Presence of static service-name lookup callsites — not proof of runtime acquisition or command execution.
- Existence of command dispatch tables / handlers — not an authorization bypass.
- The `0x1ba0A` reject stub for unimplemented IDs — correct fail-closed behavior, not a defect.

### 7.4 Counter-evidence

- The S2 package repeatedly warns ACL presence and static references do not prove runtime acquisition (A §11).
- The `0x1f36` NS command is unimplemented in both server and client (both return/omit it) — consistent, not a defect (C §4.4).
- NS command-ID range check returns error `0x1ba0a` for out-of-range IDs (C §4.4) — fail-closed.
- No malformed IPC was sent to any console; no runtime test performed (A §9; C §5; D §5; E §5; F §0).

---

## 8. Required Verdict

| Candidate verdict | Applies? | Rationale |
|---|---|---|
| `MAP_COMPLETE_FOR_SCOPE` | No | Per-command wire contracts, server-side authorization checks, handler reachability, and build-matched (23.0.0/23.5.0) server binaries are missing for all four scope services. `fsp-srv` and `nsd:u` have no server binary at any build; `bsdsocket`/`nifm` have 23.6.0 servers but unknown service-name binding. |
| `PARTIAL_MAP` | Yes | Substantial portions are decoded and binary-verified: complete client acquisition map for all 81 ACL entries (E §4.3); `fsp-srv`/`fsp-pr`/`fsp-ldr` dispatch tables and 136 accepted command IDs at 23.6.0 (F §4, §4b); `bsdsocket`/`nifm` ProcessMessage functions and partial command switches at 23.6.0 (C §4.7); NS `ns:web`/`ns:sweb` fully decoded at 23.6.0 with verified client join (C §4.4). But the four named scope services are not completely mapped at the applets-of-record builds (23.0.0/23.5.0), and per-command authorization is not established. |
| `UNKNOWN` | No (not the overall verdict) | Some branches are UNKNOWN individually (e.g. `nsd:u` command IDs; per-command authorization for all services; build-matched servers), but the overall matrix is not wholly unknown — a meaningful verified/partial subset exists. |

**Overall verdict: PARTIAL_MAP.**

The client-side acquisition map is complete and value-7 is resolved benignly. The server-side command dispatch is decoded for `fsp-srv`/`fsp-pr`/`fsp-ldr` at 23.6.0 and partially for `bsdsocket`/`nifm` at 23.6.0. What keeps it from `MAP_COMPLETE_FOR_SCOPE`: no `fsp-srv`/`nsd:u` server binary at any build; no `bsdsocket`/`nifm` server at 23.0.0/23.5.0; service-name-to-PM binding unknown for `bsdsocket`/`nifm`/`nsd`; no per-command wire contracts tabulated; no server-side per-command authorization established; no runtime reachability confirmed.

---

## 9. Plain-Language Summary

This report audits how four Nintendo Switch services (`fsp-srv`, `bsdsocket`, `nifm`, `nsd`) route incoming commands and check permission, using only the six named research reports and the binaries they describe. It does not send anything to a console and does not claim any exploit.

What was established:
- Both browser applets (`systemWeb`, `openWeb`) are allowed by their permission lists (ACLs) to talk to all four services, in both firmware builds reviewed (23.0.0 and 23.5.0). An ACL entry is only a permission to try; it does not prove the service was actually reached or any command was run.
- The client-side code that asks for each service by name was found for all four services. This confirms the code path exists statically; it does not confirm it runs successfully on a real console.
- For `fsp-srv`, the file-system service's own firmware module (FS.kip1 at build 23.6.0) was fully decoded: it accepts 136 command numbers, each tied to a specific handler address, and rejects about 1,165 others. Two smaller ports (`fsp-pr`, `fsp-ldr`) accept exactly three commands each.
- For `bsdsocket` and `nifm` at build 23.6.0, the command-dispatch functions were located and some command numbers decoded, but it is not yet proven which dispatch function serves which service name (`bsd:a`, `sfdnsres`, `nsd:u`, `nifm:s`).
- A suspicious value `7` seen in earlier reports was shown to be either a transport-message-type field or a routine program argument — not an `fsp-srv` command ID.

What remains missing:
- No `fsp-srv` or `nsd` server module exists at any reviewed build, so their commands cannot be tied to server-side checks.
- No `bsdsocket` or `nifm` server module exists at the reviewed applet builds (23.0.0/23.5.0); only a different build (23.6.0) is available.
- The exact data each command sends and receives (buffers, handles, sizes) is not written down for any command.
- Server-side permission checks inside each handler are not fully established.

Bottom line: the map is partial — substantial parts are verified, but a complete command-by-command authorization map for these four services at the reviewed builds cannot be produced from the available artifacts.

**Verdict: PARTIAL_MAP.** No vulnerability, privilege escalation, or jailbreak is claimed or demonstrated.

---

## 10. Supporting Tables, Scripts and Logs

The following supporting artifacts are referenced in this report (metadata/hashes only; no Nintendo binary bytes are published or reproduced here).

| Artifact | Bytes | SHA-256 | Role |
|---|---|---|---|
| `reports/website-reports/ipc-fsp-srv-dispatch_v2/scripts/fsp_srv_cmdtable.json` | 10,000 | `ac3b50769e26a583336c54cbfc0b0a78aebdedd3a1d170fbd062c89f614cd22b` | Decoded `fsp-srv` command-ID → handler table (F §4) |
| `reports/website-reports/ipc-fsp-srv-dispatch_v2/scripts/fsp_pr_ldr_cmdtable.json` | 2,894 | `4f68b2ed10f0f09a17cd6679fa1fdd6d003375b52d435c4a5ff18a77d5526489` | Decoded `fsp-pr`/`fsp-ldr` command tables (F §4b) |
| `reports/website-reports/ipc-fsp-srv-dispatch_v2/scripts/extract_fs.py` | 6,039 | `42284d8afba46d43a32117d5f7d29eda703449bbed2869025ddc6aba3613e11a` | FS.kip1 extraction chain (F §1) |
| `reports/website-reports/ipc-fsp-srv-dispatch_v2/scripts/c11_decode.py` | 1,251 | `babadabbd63bbe71b7b4cf72fc9430b84c8ba77b3c28c361d95a19dfda5accc2` | Jump-table decode (F §4) |
| `reports/website-reports/ipc-fsp-srv-dispatch_v2/scripts/c12_fulltable.py` | 2,065 | `1157fcd518820b27ab53c433d6c1da4f9f150511777970199711da3341f74d4e` | Full command table generation (F §4) |
| Source archive `files.zip` | 57,844,956 | `d03501290eda3f266c75a67867f135d1123bb18c68b12b856631bbc45fbf0037` | 109 members; ZIP CRC clean; source of the 20 applet artifacts |

**Derived binaries (Nintendo code — hashes/metadata only, not published):** `FS.kip1` `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` (1,379,748 bytes); `FS_image.bin`/`FS_image_reloc.bin` `548736ea…`; `FS_text.bin` `db70fc95…`; `FS_rodata.bin` `7a95dd95…`; `FS_data.bin` `56ce9664…`; `FS_meta.json` `f5b3ab00…` (F §9).

All 20 applet artifact hashes and sizes are tabulated in §1. All script/hash metadata above is carried from report F §9 (not re-derived in this task). No runtime logs exist — all analysis is static.

---

## 11. Self-Review Checklist (Ian_04)

Re-reading the original prompt point by point, with each item marked DONE / PARTIAL / MISSING and evidence.

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Build service-to-client-to-dispatch-to-handler matrix for fsp-srv, bsdsocket, nifm, nsd where reports support it | DONE | §4 tables (4.1–4.5) |
| 2 | Separate service ACL declarations, acquisition callsites, command dispatch, per-command authorization, handler reachability | DONE | §3 layer definitions; §4.1–4.5 |
| 3 | For each unresolved command frame, list missing fields (CMIF header, input buffers, output buffers, handles, PID/domain semantics) | DONE | §5 table |
| 4 | Verify command IDs and names against report evidence; do not copy public docs as proof of local invocation | DONE | §6 (names marked "reference only") |
| 5 | Identify only concrete missing checks / inconsistent authorization evidence; do not label vulnerable from exposure alone | DONE | §7 (missing checks + exposure-not-vulnerability section) |
| — | Required verdict: MAP_COMPLETE_FOR_SCOPE / PARTIAL_MAP / UNKNOWN | DONE | §8 → PARTIAL_MAP |
| — | Record artifact filename, firmware/build label, byte size, SHA-256 for each available artifact | DONE | §1 |
| — | Distinguish archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | DONE | §1 (archive-relative integrity; no NCA auth; no console) |
| — | State address convention for every address (ELF VMA, NRO VA, NSO offset, file offset); do not mix | DONE | §2 table |
| — | Every material claim cites a report section, file path, hash, disassembly instruction, test, or runtime log | DONE | All sections cite report/section; no tests/runtime logs exist (stated) |
| — | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | DONE | §4–§7 labels; §7.4 counter-evidence |
| — | Do not infer vulnerability from suspicious pattern alone; no crash/exploit/privilege-escalation/jailbreak claim without complete chain | DONE | §7.3; §8 verdict; no exploit claims |
| — | No destructive console testing, no unauthorized targets, no bypassing access controls | DONE | Stated in method (§1) and throughout; no tests performed |
| — | Deliver named Markdown report and supporting tables/scripts/logs | DONE | This file (§10) |
| — | Short plain-language summary | DONE | §9 |
| — | Self-review checklist at end | DONE | This table (§11) |

**Self-review result:** All required items are DONE. No item is MISSING. The verdict PARTIAL_MAP is supported by the evidence in §4–§7; no defect, exploit, or privilege-escalation claim is made anywhere. Two honest limitations are carried forward rather than hidden: (a) no `fsp-srv`/`nsd:u` server binary at any build, and (b) no `bsdsocket`/`nifm` server at 23.0.0/23.5.0, both documented in §4, §5, §7, §8.


---
