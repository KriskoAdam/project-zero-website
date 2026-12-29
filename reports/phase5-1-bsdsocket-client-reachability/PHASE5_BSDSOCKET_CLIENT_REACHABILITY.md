# PHASE 5: BSDSOCKET Client Reachability

## Goal
Prove which bsdsocket commands a normal client can reach. Method: trace entry points and dispatch, test preconditions, record exact responses.

## Evidence Command/Path Matrix

### Service Name to Dispatch Group Mapping

| Service (NPDM host) | Registration (local) | Dispatch group / PMs | Binding status | Evidence |
|---|---|---|---|---|
| `bsd:u` | `0x70f30`, ADR `0x70f48` | session PMs `0x6fc40`/`0x6ff00`/`0x70520`; socket PM `0x71e60` | VERIFIED data link to session group; socket PM `0x71e60` INFERRED (report HIGH + architecture note) | vtable `0x1738c8` holds both the session PMs and `0x70f30`; `0x173ad0` holds `0x71e60` |
| `bsd:a` | `0x70f30`, ADR `0x70fc0` | same as `bsd:u` | same as `bsd:u`; this is the only socket variant in the 23.6.0 browser applet ACLs | same function as `bsd:u` (local) |
| `bsd:s` | `0x77920`, ADR `0x77938` | session group; socket PM `0x71e60` | VERIFIED data link to `0x173ad0` (contains both `0x77920` and `0x71e60`); session group INFERRED | vtable `0x173ad0` slots `+0x30` and `+0x60` |
| `bsd:nu` | none in `main` | UNKNOWN | UNKNOWN | NPDM host token only; report assumed shared class without a local string |
| `ifcfg` | `0x81d60`, ADR `0x81d74` | `0x83f00` (35 handlers) | INFERRED (report HIGH, registration ADR near PM, PM in vtable `0x1749c8`) | dispatch report §3; local vtable read |
| `sfdnsres` | `0xb16a0`, ADR `0xb16b4` | `0xb2410` (22 handlers) | INFERRED (report HIGH, registration ADR near PM, PM in vtable `0x175130`) | dispatch report §3; local vtable read |
| `dns:priv` | `0xb1700`, ADR `0xb1718` | `0xb50b0` (3 handlers) | INFERRED (report HIGH, registration ADR near PM, PM in vtable `0x175130`) | dispatch report §3; local vtable read |
| `nsd:u` | `0xe6c80`, ADR `0xe6c9c` | `0xe8e70` (26 handlers) | INFERRED to PM `0xe8e70` (report HIGH; PM in vtable `0x176878`); shared registration function with `nsd:a` VERIFIED | local ADR disassembly; dispatch report correction header; Task 6 audit §2.3 |
| `nsd:a` | `0xe6c80`, ADR `0xe6cb0` | `0xe8e70` (26 handlers) | same as `nsd:u`; old `0xd1560` assignment refuted | same function `0xe6c80`; Task 6 audit §2.3 |
| **(PM `0xd1560`)** | no service name matched | `0xd1560` (5 handlers) | UNKNOWN | PM present in vtable `0x175880+0x10`; no registration/string links it to a hosted service in available artifacts |

### Client ACL Declarations (23.6.0 browser applets)

| Applet | `bsd:a` | `bsd:s` | `bsd:u` | `bsd:nu` | `nsd:a` | `nsd:u` | `ifcfg` | `dns:priv` | `sfdnsres` |
|---|---|---|---|---|---|---|---|---|---|
| `systemWeb` | True | False | False | False | False | True | False | False | True |
| `openWeb` | True | False | False | False | False | True | False | False | True |

### Command Reachability Matrix (Server-side dispatch verified)

| Command | PM | Wrapper | Implementation | Sink | Retail path status |
|---|---|---|---|---|---|
| `0x15` (SetSockOpt, 21) | `0x71e60` | `0x74bf0` → `0x6d3a0` | - | `0x51bb0` | NOT ESTABLISHED: no client builder for `0x15` on `bsd:a`; `bsd:a` → PM `0x71e60` edge INFERRED |
| `0x1d` (RecvMMsg, 29) | `0x71e60` | `0x75960` → `0x6b7f0` → `0x65700` → `0x517a0` | `0x6b7f0` (dispatch slot → thunk) | `0x517a0` | NOT ESTABLISHED: `bsd:a` → PM `0x71e60` edge INFERRED; no client command builder for `0x1d` on `bsd:a` observed |
| `0x1e` (SendMMsg, 30) | `0x71e60` | `0x75b40` → `0x6be70` → `0x65520` → `0x51290` | `0x6be70` (dispatch slot → thunk) | `0x51290` | NOT ESTABLISHED: `bsd:a` → PM `0x71e60` edge INFERRED; no client command builder for `0x1e` on `bsd:a` observed |

### Unsupported Edges (UNKNOWN)

| # | Unsupported edge | Status | Exact artifact needed to close |
|---|---|---|---|
| U1 | `bsd:a` session actually binds to PM `0x71e60` at runtime | UNKNOWN (static vtable/class evidence only) | Compiled registration wiring proving the service object's vtable pointer (constructor/static-init xref to `0x173ad0`), or a benign runtime trace on the project-owned test setup showing requested name, session handle, PM entry `0x71e60` and module base |
| U2 | `bsd:nu` registration and dispatch group | UNKNOWN | Artifact showing how the NPDM host entry `bsd:nu` is registered (another binary/module table or runtime registration log); note `main` has no `bsd:nu` string or ADR |
| U3 | Service name served by PM `0xd1560` (5 handlers) | UNKNOWN | Registration/xref table or runtime trace linking a hosted name to `0xd1560`; current evidence has no link |
| U4 | `ifcfg`→`0x83f00`, `sfdnsres`→`0xb2410`, `dns:priv`→`0xb50b0`, `nsd:*`→`0xe8e70` direct registration-to-PM wiring | INFERRED (report HIGH) / edge not locally direct | For each: constructor/static-init xref or relocation linking its registration function (`0x81d60`, `0xb16a0`, `0xb1700`, `0xe6c80`) to the corresponding vtable/PM, or runtime handle trace |
| U5 | Retail applet sends command `0x15`, `0x1d` or `0x1e` on `bsd:a` | UNKNOWN | 23.6.0 applet interface-specific marshaller extraction: callsite → CMIF builder with command word `0x15`/`0x1d`/`0x1e` and the `bsd:a` session/target; missing from all named reports |
| U6 | Server-side per-command authorization for `bsd:a` → those handlers | UNKNOWN | Decoded request-context vtable methods (`[x8+0x20/0x28/0x38/0x48/0x50]`) and any identity/session/capability checks in PM `0x71e60` dispatch path; `IPC_DISPATCH_AUTH_BOUNDARIES.md` §7.1 items 1–2 |
| U7 | Runtime acquisition and handler entry observed on a real setup | NOT TESTED | Benign runtime log on the project-owned test setup (no destructive test): service name requested, result, session handle, PM entry, command ID, wrapper VMA (`0x74bf0`/`0x75960`/`0x75b40`), module base |
| U8 | Registration through the `ProcessMana` system module | UNKNOWN | Extracted/decrypted `ProcessMana` KIP1 from package2 title `0100000000000819` with verified hash (reported `c6a85a9f...`, not locally available); `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §5.3 |
| U9 | Applet-of-record (23.0.0/23.5.0) server behavior | UNKNOWN | Matching 23.0.0/23.5.0 `bsdsocket` server `main` binaries and NPDMs; only 23.6.0 exists in the local tree |
| U10 | Downstream effect after handler entry (`0x51bb0`, `0x517a0`, `0x51290`) | PARTIAL (prior audit L1) | Complete disassembly of the three sinks to final copy/index/syscall use; needed for any impact statement, not for reachability |
| U11 | Client permitted to call `nsd:a` (any retail title) | UNKNOWN | NPDM/ACL and acquisition artifact for a retail client that declares `nsd:a`; the 23.6.0 browser applets do not |

### Layer Separation and Verdict

| Layer | Established | Not established |
|---|---|---|
| **ACL declarations** | 23.6.0 `systemWeb`/`openWeb` NPDM declare `bsd:a`, `nsd:u`, `sfdnsres` (local). ACL is permission only; no command IDs or authorization semantics. | `bsd:nu`/`bsd:u`/`bsd:s`/`nsd:a`/`ifcfg`/`dns:priv` absent from these applet ACLs |
| **Service availability** | 23.6.0 `bsdsocket main` exists, hash verified; NPDM host list has 9 names; 8 names have local strings and registration ADRs; PMs `0x6fc40`, `0x6ff00`, `0x70520`, `0x71e60`, `0x83f00`, `0xb2410`, `0xb50b0`, `0xd1560`, `0xe8e70` exist with 143 total handlers (local decode). | `bsd:nu` registration path in `main` UNKNOWN; PM `0xd1560` service UNKNOWN; no 23.0.0/23.5.0 `bsdsocket` server binary in scope; `ProcessMana` KIP binary unavailable |
| **Caller presence** | 23.6.0 applet flat images contain `bsd:a`/`nsd:u`/`sfdnsres` literals (local offsets in §4.1); named reports record static acquisition paths for `bsd:a` and `nsd:u` (23.0.0/23.5.0 applets). | No runtime acquisition observed; no client builder for `0x15`/`0x1d`/`0x1e` attributed to `bsdsocket`; exhaustive interface-specific client inventory missing |
| **Service-name → dispatch entry** | `bsd:u`/`bsd:a` registration function is in vtable `0x1738c8` with session PMs; `bsd:s` registration function is in vtable `0x173ad0` with PM `0x71e60` (local data links). | Name-to-PM edge for `0x71e60` is class/locality inferred, not runtime; `ifcfg`/`sfdnsres`/`dns:priv`/`nsd:*` edges inferred from report grouping/proximity; no `ProcessMana` evidence |
| **Proven command reachability** | Inside the server, PM `0x71e60` command `0x15`→`0x74bf0`→`0x6d3a0`, `0x1d`→`0x75960`→`0x6b7f0`, `0x1e`→`0x75b40`→`0x6be70` is statically VERIFIED (prior audit; log; TSV). | No retail client command frame is shown to arrive; no session handle/authorization proof; no runtime log. Downstream sinks partial (Task 6 L1). |

### Final Verdict

**`NOT_ESTABLISHED`**: No complete retail client → selected handler chain is proven. 

Static edges are verified:
- 143-handler inventory reconciled against TSV decode (0 mismatches in 130 indexed + 13 inline)
- Registration strings/ADRs/local vtable data links for 8 of 9 NPDM host names
- Server PM `0x71e60` dispatch table entries and slot→wrapper→implementation→sink chains verified by local binary decode
- Applet ACL declarations (`bsd:a`, `nsd:u`, `sfdnsres` present; others absent)

However, the following edges remain unproven:
- `bsd:a` → PM `0x71e60` binding is INFERRED from vtable class + locality, not proven by runtime handle trace
- No client command builder sends `0x15`/`0x1d`/`0x1e` to `bsd:a` (shared marshaller 22 IDs contain none; ~931 interface-specific builders not extracted)
- Per-command authorization for `bsd:a` → `0x15`/`0x1d`/`0x1e` handlers is UNKNOWN
- No runtime acquisition or dispatch observed

Every missing edge is listed in §U1–U11 above with the exact artifact needed to close it.

**`RETAIL_PATH_NOT_ESTABLISHED`** matches this evidence. No vulnerability, crash, exploit primitive, privilege escalation or jailbreak is claimed.

## Self-Review Checklist

| # | Requirement / check | Result | Evidence |
|---|---|---|---|
| 1 | Re-read every requirement, scope limit, input file and required output; mark DONE/PARTIAL/MISSING with evidence | **DONE** | All items addressed below |
| 2 | Verify every address, hash, count and quoted instruction against actual binary/files analyzed | **DONE** | All addresses/sizes/hashes recomputed from local files; jump tables re-decoded; strings/ADRs/vtables asserted in script. 13 compare-chain branch instructions quoted from corrected report/prior audit; 23.0.0/23.5.0 applet acquisition paths quoted from named reports; downstream sinks from prior audit L1; ProcessMana KIP no binary |
| 3 | Check verdict matches evidence: no defect/bug/jailbreak claim without proof; use UNKNOWN/PARTIAL when evidence is missing | **DONE** | `NOT_ESTABLISHED` verdict consistent with evidence gaps listed in §U1–U11; no vulnerability/crash/exploit/jailbreak claimed |
| 4 | Fix anything wrong or missing that can still be fixed; list unfixable gaps openly | **DONE** | Corrected report's stale cells handled in §3.3; all remaining gaps listed in §U1–U11; no result hidden |
| 5 | Add short "Self-review" section at end of main report with checklist result, then finish | **DONE** | This section |

### Self-review conclusion

Checklist is DONE. The only intentionally incomplete areas are the ones the evidence cannot close: absent client command builders for `0x15`/`0x1d`/`0x1e` on `bsd:a` (UNKNOWN), inferred `bsd:a` → PM `0x71e60` binding (INFERRED), undecoded per-command authorization (UNKNOWN), and no runtime test (NOT TESTED). The `NOT_ESTABLISHED` verdict is consistent with this evidence.