# IPC Command and Authorization Audit

**Scope:** previously examined `systemWeb` and `openWeb` applets and their service ACLs, for supplied HOS 23.0.0 and 23.5.0 artifacts; also the existing `systemWeb` `fsp-srv`/certBlocklist command-7-associated callsites.  
**Method:** read-only review of the S2 IPC package, its artifact/xref manifests and source archive; cross-check of all 20 listed NPDM, ELF, NSO, buildinfo and NRR files against recorded sizes and SHA-256; ZIP CRC check; review of prior certBlocklist resource-loading evidence and project research instructions.  
**No runtime IPC, malformed request, retail-console test, or firmware execution was performed.**  
**Claim labels:** **VERIFIED** = directly supported within the stated artifact scope; **INFERRED** = supported but not conclusive; **UNKNOWN** = missing evidence.

## 1. Executive Summary

- **VERIFIED:** The prior S2 work inspected complete service ACLs for `systemWeb` and `openWeb` at labels HOS 23.0.0 and 23.5.0. `systemWeb` declares 44 service entries; `openWeb` declares 37. Their ACL lists are stable between the two supplied build labels. The full union is 45 distinct service names.
- **VERIFIED:** The earlier work traced static service-name references/wrapper paths for selected services. It did **not** enumerate IPC command IDs, handlers, wire payloads, service-side authorization, or validation. The S2 closure explicitly lists command IDs/arguments/responses as unmapped.
- **VERIFIED:** A separate static certBlocklist report shows calls with first argument `7` and path `/browser/certBlocklistCommon.json` in 23.0.0 and 23.5.0 `systemWeb`. It expressly leaves command-7 meaning, transport/descriptors, and the concrete file-operation method unresolved. The value `7` is therefore recorded as a **candidate command-associated argument**, not identified as an IPC command and not labelled `FileOpen`.
- **UNKNOWN:** No matching-build service-server binaries, complete IPC interface definitions, dispatch tables, or command-level server checks were found in the reviewed S2 package or the local IPC-related report set. Consequently payload layouts, authorization policy, and per-command validation cannot be established for any identified service.
- **UNKNOWN:** No unauthorized/lower-privileged command reachability or security impact is demonstrated. Client-side ACL permission and static acquisition paths do not establish server acceptance or bypass.

**Overall verdict: UNKNOWN.** The available evidence is insufficient to confirm or refute a command-level security defect. Per-command verdicts remain UNKNOWN wherever command IDs and server handlers are unavailable; no IDs are invented to fill the gaps.

## 2. Artifact Provenance and SHA-256

**VERIFIED:** The S2 source archive is `D:\Adam reports\S2_Research\files.zip` (57,844,956 bytes), SHA-256 `d03501290eda3f266c75a67867f135d1123bb18c68b12b856631bbc45fbf0037`. It has 109 members and its ZIP CRC check reports no bad member. The four applet/build sets below are labeled by local `buildinfo.dat` and NPDM identity; they are not independently authenticated against original Nintendo-signed NCAs.

Base directory: `D:\Adam reports\S2_Research\files\files\<build>\<applet>\`. Exact artifact subpaths are shown in the table. SHA-256 and byte sizes were recomputed against all 20 listed files and matched the S2 matrix.

| Build / applet | Artifact path below applet directory | Bytes | SHA-256 |
|---|---|---:|---|
| 23.0.0 `systemWeb` | `exefs/main.npdm` | 1,552 | `4729b2d40e07bcda891ad44ba298777904ad3c2e72ff156621aa1f0bbfa55f74` |
| 23.0.0 `systemWeb` | `decompressed/main_text.elf` | 9,412,200 | `eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f` |
| 23.0.0 `systemWeb` | `decompressed/main.nso` | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.0.0 `systemWeb` | `romfs/buildinfo/buildinfo.dat` | 129 | `75d83e98261d5942fce004ff137a7fdfe8534c38ec267843a29a15d6d7846771` |
| 23.0.0 `systemWeb` | `romfs/.nrr/modules.nrr` | 4,096 | `85a6ac455bb084a2d1e807b1c68630b8cc0dd43386ff944fd0dc3432ef9ff370` |
| 23.0.0 `openWeb` | `exefs/main.npdm` | 1,456 | `a5058fe7fcb7577f1a5a719c9993586e52faad3c9828c10092bfec6c22d230cd` |
| 23.0.0 `openWeb` | `decompressed/main_text.elf` | 9,393,736 | `590709d174dfe2ee9e613b0d536b2201fcb411db90f09bfd58f99161b181bfc3` |
| 23.0.0 `openWeb` | `decompressed/main.nso` | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| 23.0.0 `openWeb` | `romfs/buildinfo/buildinfo.dat` | 129 | `b2c9bed9214d01336f7a540df49761db1d630d754802be4c807476ea9b1631a7` |
| 23.0.0 `openWeb` | `romfs/.nrr/modules.nrr` | 4,096 | `2ad51294d6dc7a00d23f641e07fdf2832e4fafc72cc4f219998d59d2bc3d1e80` |
| 23.5.0 `systemWeb` | `exefs/main.npdm` | 1,552 | `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| 23.5.0 `systemWeb` | `decompressed/main_text.elf` | 9,434,584 | `ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208` |
| 23.5.0 `systemWeb` | `decompressed/main.nso` | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| 23.5.0 `systemWeb` | `romfs/buildinfo/buildinfo.dat` | 129 | `47ac709b61313f0f25ae1ca4bc633d7f862614beed4ab48634b51aafae86d8e5` |
| 23.5.0 `systemWeb` | `romfs/.nrr/modules.nrr` | 4,096 | `d9c7dedcaa50164af8d95178341c24352d5c72f4344b4c3d5344ad000a35257c` |
| 23.5.0 `openWeb` | `exefs/main.npdm` | 1,456 | `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |
| 23.5.0 `openWeb` | `decompressed/main_text.elf` | 9,416,232 | `ddae5ed1abb0d5226b80f564bd95e6662deeb6c604ae62f84638b2d1153685ed` |
| 23.5.0 `openWeb` | `decompressed/main.nso` | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| 23.5.0 `openWeb` | `romfs/buildinfo/buildinfo.dat` | 129 | `7d1f6c152aad20560b90dfb49adf8fa767c42aa897532497cd38cb327e826700` |
| 23.5.0 `openWeb` | `romfs/.nrr/modules.nrr` | 4,096 | `4e92243f8683083a2630fc12842046ec04d52c17c62ab163ff537adc79cbb9fe` |

**VERIFIED:** `buildinfo.dat` identifies 23.0.0 sets as revision 55481, NX64 Release, NetFront 3.31.11 / 0.31.2; 23.5.0 sets as revision 56238, NX64 Release, NetFront 3.31.18 / 0.31.5. NPDM process names/ProgramIds in the matrix are `systemWeb` / `0100000000001042` and `openWeb` / `0100000000001043`.  
**UNKNOWN:** The supplied archive integrity and internal build labels do not prove authenticity against signed NCAs or establish the firmware installed on a physical console.

## 3. Scope and Service Inventory

**VERIFIED:** Prior IPC-specific work is the S2 package at `D:\Adam reports\switch\switch\Collected\02_Research_Reports\reports december\S2_Research_Package\`. It parsed the entire NPDM service ACL for both applets in both labels and performed bounded static name-reference/service-wrapper analysis. The ACI0 ACL lists 44 names for `systemWeb` and 37 for `openWeb`; each applet list is identical between 23.0.0 and 23.5.0.

**VERIFIED:** A separate existing `certblocklist-resource-loading-evidence.md` records an `fsp-srv` acquisition sequence and calls passing `7` in the 23.0.0 and 23.5.0 `systemWeb` images. It does not determine the IPC service/command contract behind those calls. `fsp-srv` is therefore included as an additional previously examined service path, without treating command 7 as a known command.

**Scope boundary:** The 45 unique ACL service names below are included because the prior S2 task decoded all ACL entries. `fsp-srv` is already among them; its separate loader/command-associated evidence is called out. This report does not silently add services absent from those artifacts or claim that every ACL service has a static caller.

**VERIFIED — code-path extent only:** S2 records static service-name/wrapper evidence for `ldn:m`, `lp2p:m`, `nifm:s`, `nsd:u`, `sfdnsres`, `ssl`, and `bsd:a`. The earlier summary describes service references including these names; the dedicated S2 conclusion notes that `bsd:a` has two references in each applet/build that trace through helper functions to a generic service-access wrapper. S2 explicitly does not establish execution or successful service acquisition. `bsdcfg` is in the ACLs; no command-level use was mapped.

**UNKNOWN:** For other ACL names, the existence of an ACL entry is not evidence of a code callsite, service acquisition, command, or server-side policy.

## 4. Command ID Inventory

**VERIFIED:** The previous S2 closure says: “No se mapearon todos los IDs de comando IPC, argumentos y respuestas para cada servicio.” The reviewed package has no command-dispatch table or server-side interface definition that closes this gap. The following table records every distinct service ACL name and the command-level status. A value `not identified` is an explicit unknown, not an assertion that the service has zero commands.

| Service name | In `systemWeb` ACL | In `openWeb` ACL | Command IDs / handler evidence | Per-command verdict |
|---|---:|---:|---|---|
| `acc:u1` | Yes | Yes | Not identified | UNKNOWN |
| `appletAE` | Yes | Yes | Not identified | UNKNOWN |
| `audin:u` | Yes | Yes | Not identified | UNKNOWN |
| `audout:u` | Yes | Yes | Not identified | UNKNOWN |
| `audren:u` | Yes | Yes | Not identified | UNKNOWN |
| `banana` | Yes | Yes | Not identified | UNKNOWN |
| `bsd:a` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `bsdcfg` | Yes | Yes | Not identified | UNKNOWN |
| `caps:a` | Yes | No | Not identified | UNKNOWN |
| `caps:ss` | Yes | No | Not identified | UNKNOWN |
| `csrng` | Yes | Yes | Not identified | UNKNOWN |
| `erpt:c` | Yes | Yes | Not identified | UNKNOWN |
| `fatal:u` | Yes | Yes | Not identified | UNKNOWN |
| `friend:m` | Yes | No | Not identified | UNKNOWN |
| `fsp-srv` | Yes | Yes | Candidate call argument `7` in `systemWeb`; service/IPC binding unproven | UNKNOWN |
| `hid` | Yes | Yes | Not identified | UNKNOWN |
| `hid:sys` | Yes | Yes | Not identified | UNKNOWN |
| `htc` | Yes | Yes | Not identified | UNKNOWN |
| `htc:tenv` | Yes | Yes | Not identified | UNKNOWN |
| `hwopus` | Yes | Yes | Not identified | UNKNOWN |
| `irs` | Yes | Yes | Not identified | UNKNOWN |
| `ldn:m` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `ldr:ro` | Yes | Yes | Not identified | UNKNOWN |
| `lm` | Yes | Yes | Not identified | UNKNOWN |
| `lp2p:m` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `mm:u` | Yes | Yes | Not identified | UNKNOWN |
| `mnpp:web` | Yes | No | Not identified | UNKNOWN |
| `news:c` | Yes | No | Not identified | UNKNOWN |
| `nifm:s` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `nim:shp` | Yes | No | Not identified | UNKNOWN |
| `ns:sweb` | Yes | No | Not identified | UNKNOWN |
| `ns:vm` | Yes | Yes | Not identified | UNKNOWN |
| `ns:web` | No | Yes | Not identified | UNKNOWN |
| `nsd:u` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `ntc` | Yes | Yes | Not identified | UNKNOWN |
| `nvdrv:a` | Yes | Yes | Not identified | UNKNOWN |
| `pctl` | Yes | No | Not identified | UNKNOWN |
| `pl:u` | Yes | Yes | Not identified | UNKNOWN |
| `prepo:s` | Yes | Yes | Not identified | UNKNOWN |
| `set` | Yes | Yes | Not identified | UNKNOWN |
| `set:sys` | Yes | Yes | Not identified | UNKNOWN |
| `sfdnsres` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `ssl` | Yes | Yes | No command IDs or handlers identified | UNKNOWN |
| `time:u` | Yes | Yes | Not identified | UNKNOWN |
| `vi:s` | Yes | Yes | Not identified | UNKNOWN |

**UNKNOWN for all 45 rows:** service port/name-server registration details, session model, interface version, command dispatch mechanism, handler identity, and implemented/stubbed/deprecated/development-only/unreachable status were not available in the reviewed artifacts. The per-command-verdict column is therefore an explicit UNKNOWN for each service command surface, not a claim that an IPC command with an unknown numeric ID was identified. No numeric command inventory can be reconstructed from an ACL entry alone.
### Candidate command-associated value `7`

**VERIFIED:** The prior certBlocklist static report records `x0=7` immediately before helper calls at 23.0.0 `systemWeb` VMA `0x8d0fa0` → `0x86b758` and 23.5.0 `systemWeb` VMA `0x7f6a6c` → `0x8966b4`; adjacent setup uses a fixed path `/browser/certBlocklistCommon.json` and a cleared output object. The report also records a precheck with `w0=7` at 23.0.0 `0x8d0f80` and 23.5.0 `0x7f6a4c`.

**UNKNOWN:** Those instruction sequences do not prove that `7` is an IPC command ID, identify the service/session, or define the x1–x3 object layout and x4–x7 registers. The existing report explicitly warns not to call this `FileOpen` without matching-build interface semantics. The audit therefore assigns candidate `7` the verdict **UNKNOWN** and does not merge it into the `fsp-srv` command table as a confirmed IPC command.

## 5. Payload Structures and Sizes

**VERIFIED:** No command payload structure, wire size, descriptor layout, buffer mapping, handle/PID field, or service response structure was recovered in the S2 service-mapping package.

**VERIFIED (callsite-only, not IPC payload):** For the certBlocklist command-associated helper calls, the existing evidence records registers x0–x3 as `(7, pointer to cleared output object, fixed path pointer, 4)` at the two callsites cited above. It records x4–x7 as unknown. These are native callsite register values; absent a confirmed IPC wrapper/dispatch boundary, they must not be presented as the IPC wire payload.

| Surface | Size/field evidence | Bounds/validation conclusion |
|---|---|---|
| ACL service-name entry | Name and client/server flag only | Does not encode IPC command payload layout or lengths. |
| Generic service-access wrapper | Output location and service-name argument visible in the S2 xref summary; wrapper addresses differ by applet/build | Service lookup wrapper is not a command handler; payload unknown. |
| `fsp-srv` resource-loader path | Fixed path and the x0–x3 helper-call snapshot above | Output-object size, descriptor fields, transfer-buffer sizes, and server read semantics UNKNOWN. |
| Other service command surfaces | No handler/interface binaries or command schema in the reviewed bundle | Field offsets, integer widths, allocations/copies, output initialization, truncation/oversize behavior all UNKNOWN. |

**UNKNOWN:** No instruction-level proof of a payload size defect or data leak is possible without the matching command handler, its dispatch contract, and complete client/server data flow.

## 6. Wrapper Callers and Argument Provenance

**VERIFIED:** The S2 xref report maps service-name string references in four `main.nso` files to applet-specific generic service-access wrappers. The referenced strings are embedded constants; static appearance does not establish that the code executes or that acquisition succeeds. The wrapper function identities were behaviorally inferred because symbols were absent.
| Supplied build | Applet | Generic service-access wrapper | Example recorded reference/callsite evidence |
|---|---|---:|---|
| 23.0.0 | `systemWeb` | `0x62a120` | `ldn:m` ref `0x311c24`, nearby call `0x311c30`; `bsd:a` refs `0x62bc64`, `0x62bccc` with helper chains to wrapper |
| 23.0.0 | `openWeb` | `0x62a1a0` | `ldn:m` ref `0x311ca4`, nearby call `0x311cb0`; `bsd:a` refs `0x62bce4`, `0x62bd4c` with helper chains to wrapper |
| 23.5.0 | `systemWeb` | `0x62a320` | `ldn:m` ref `0x311cd4`, nearby call `0x311ce0`; `bsd:a` refs `0x62be64`, `0x62becc` with helper chains to wrapper |
| 23.5.0 | `openWeb` | `0x62a3a0` | `ldn:m` ref `0x311d54`, nearby call `0x311d60`; `bsd:a` refs `0x62bee4`, `0x62bf4c` with helper chains to wrapper |

**VERIFIED:** The full set of the previously reported service literal references and bounded helper-call observations is retained in `S2_23x_network_string_xrefs.json`. These are lookup-path observations, not command dispatch or runtime acquisition evidence. `bsdcfg` is present in the ACLs, but that report did not identify a command-level caller for it.

**VERIFIED:** The certBlocklist report maps a `systemWeb` loader in both supplied build labels. It forms the fixed string `/browser/certBlocklistCommon.json`, passes the literal value `7` at command-associated helper callsites, and tests several return/status values. It reports that full import relocation and exact concrete filesystem method remain unresolved.

**INFERRED:** The fixed service names, resource path, and integer constant are application/code constants at the observed callsites, not values shown to originate from network/page input. The bytes later read and parsed from a packaged resource may affect parser inputs, but the complete transport and file-read chain is not established.

**UNKNOWN:** No wrapper for any identified service command was recovered; no complete argument-origin trace reaches an IPC command boundary. Caller process privilege is known only at the supplied applet identity/build-label level; actual runtime call reachability is unverified. No raw-client versus wrapper-bypass analysis was possible.

## 7. Server-Side Authorization Matrix

**VERIFIED:** Each NPDM contains declared service ACL entries. The S2 parsed entries show `server: false` for the service-access entries shown in the provided `openWeb` ACL. The ACL is a process-level service access declaration; it is not a per-command server authorization check and does not reveal server policy.

| Authorization question | Evidence | Status |
|---|---|---|
| Which applet declares service access? | NPDM ACI0 ACL; `systemWeb` 44 entries, `openWeb` 37; exact labels/ProgramIds and hashes in §2 | VERIFIED |
| Does ACL prove a service was acquired? | Prior S2 reports expressly distinguish permission/reference from successful runtime acquisition | UNKNOWN at runtime |
| Does ACL prove a command is authorized by the server? | No server command handler/authorization code present in this evidence set | UNKNOWN |
| Does server inspect process ID, program ID, capability, handle owner, or session identity? | No matching server binary/interface trace located | UNKNOWN |
| Are checks done before payload processing or side effects? | No command handlers identified | UNKNOWN |
| Can session reuse, handle transfer, or identity confusion bypass checks? | No session model or server implementation available | UNKNOWN |
| Do development/debug commands exist in retail builds? | No command dispatch tables for target services | UNKNOWN |

**UNKNOWN:** Client ACL entries cannot be used to conclude that server-side authorization is absent or present. The decisive server enforcement evidence is missing.

## 8. Input Validation Analysis

**VERIFIED:** The supplied evidence contains static service-name and acquisition-wrapper observations, not the service command handlers. For the `fsp-srv` loader path, service-acquisition/generic-wrapper return values and command-associated status branches are checked at the client callsites as recorded in the existing certBlocklist report.

**UNKNOWN:** Client status checks do not establish how the server validates lengths, counts, offsets, handles, process identifiers, object state, or path/stream structures. The following were not determined for any identified command: signedness and arithmetic width; allocation/copy/read bounds; integer wrap/truncation; access to uninitialized output; short/truncated/oversized request behavior; and error cleanup.

**UNKNOWN:** No command-level defect is confirmed or refuted. No synthetic payload parser was built because the corresponding payload contract and handler have not been recovered; a model invented from callsite registers would not validate target semantics.

## 9. Retail Reachability Analysis

**VERIFIED:** The supplied applet artifacts are labelled NX64 Release builds with `systemWeb` ProgramId `0100000000001042` and `openWeb` ProgramId `0100000000001043`. Their service-name strings and static lookup paths exist in the analyzed text images.

**INFERRED:** These labels and package structure are consistent with retail applet artifacts, but the source archive was not authenticated against signed Nintendo NCAs.

**UNKNOWN:** Static callsites do not show actual execution, successful service acquisition, or which branch is taken on a retail device. For the command-7-associated path, the called helper’s matching-build IPC semantics and concrete service binding are unknown. NRR inclusion of a BrowserDll module hash in the supplied metadata is an authorization declaration, not proof that the module loaded or handled an IPC call.

**VERIFIED:** No malformed IPC was sent to a retail console and no disruptive service test was performed.

## 10. Security Impact Assessment

**VERIFIED:** The available records establish service ACL declarations, selected static lookup paths, and the command-7-associated callsite register observations. They establish no unauthorized command acceptance, invalid memory access, disclosure, denial of service, privilege-boundary crossing, or exploit primitive.

**UNKNOWN:** Because command IDs/handlers/server authorization are not established, no evidence chain connects an attacker-controlled argument to a server-side side effect or security consequence. Code execution or privilege escalation is not inferred from service permission, a fixed command-like number, or the presence of an IPC lookup wrapper.

## 11. Counter-Evidence and Alternative Explanations

- **VERIFIED:** The S2 package repeatedly warns that ACL presence, static service-name references, and NRR digest membership do not prove runtime service acquisition or module loading.
- **VERIFIED:** The prior certBlocklist report explicitly states that command 7’s meaning and transport layout are unresolved and warns against naming it `FileOpen` without matching-build semantics.
- **VERIFIED:** The four supplied applet text ELF/NSO pairs and the archive contents passed the recorded/recomputed integrity checks. This supports internal consistency of the supplied package, not Nintendo authenticity.
- **INFERRED:** A command-like integer may be an argument to a local helper, a wrapper, or an IPC function. Without its call target and matching interface, these alternatives remain open.
- **UNKNOWN:** No server-side authorization or validation code was found to contradict a hypothetical weakness; equally, no evidence supports such a weakness. Absence of server evidence is not proof of missing checks.
- **VERIFIED:** The repository records the prior `sm:hax` service access-control flaw as fixed before the current 23.x scope; this historical entry is not evidence of a current ACL bypass or a current service defect.

## 12. Unresolved Questions

1. Which exact service-server binaries implement each of the 45 declared service names for these supplied 23.0.0/23.5.0 build labels?
2. What are the matching-build service interface versions, command IDs, dispatch tables, and handlers for each service actually reached by these applets?
3. Which service/session is used by command-7-associated helper calls in the certBlocklist resource path, and does value `7` reach an IPC command buffer as an IPC command ID?
4. What are the complete descriptor, inline data, transfer-buffer, handle, PID, and response layouts for every confirmed command?
5. Which wrapper callers invoke each command, in what applet/process and privilege context, and which arguments originate from constants, user input, page/network data, or system state?
6. What process/session identity and capability checks does each server perform, and at what point relative to payload parsing and side effects?
7. Which validation checks govern sizes, arithmetic, offsets, handles, state transitions, and output initialization? What are the failure/cleanup paths?
8. Are service handles transferred, reused, or retained across applet/session lifecycle events, and what identity checks apply?
9. Can each relevant command be reached through a retail entry path on the exact target firmware, rather than only being declared in an ACL or present in a static caller?
10. Can the supplied binaries be independently linked to signed NCAs without disclosing or using secret keys in this report?

## 13. Final Conclusion

**VERIFIED:** The S2 evidence supports a bounded service ACL and selected service-lookup mapping for the supplied `systemWeb`/`openWeb` artifacts labelled HOS 23.0.0 and 23.5.0. Existing certBlocklist evidence supports a static `fsp-srv` setup and command-7-associated helper path, while expressly leaving the command meaning and descriptor semantics open.

**UNKNOWN:** No complete command inventory, payload schema, server-side authorization matrix, handler validation trace, or runtime reachability chain is available for the in-scope services. The command-associated value `7` remains unclassified. These limitations prevent a defensible `REFUTED` conclusion as well as a confirmed finding.

**Overall final verdict: UNKNOWN.** No IPC security defect, exploitability, privilege escalation, or jailbreak is demonstrated.

### Evidence reviewed

- `S2_Research_Package/S2_IPC_Service_Map.md`
- `S2_Research_Package/S2_Evidence_Register.md`
- `S2_Research_Package/S2_CIERRE.md`
- `S2_Research_Package/S2_23x_applet_artifact_matrix.json`
- `S2_Research_Package/S2_23x_network_string_xrefs.json`
- `S2_Research_Package/S2_23.5.0_openWeb_service_acl.json`
- `reports/2026-12-09-team/inputs/certblocklist-resource-loading-evidence.md`
- `reports/vulnerabilities.json` (historical `sm:hax` scope)
- Repository `AGENTS.md`, `AI_AGENTS.md`, `RESEARCH_SUMMARY.md`, `ROADMAP.md`, `research/knowledge/README.md`, and `research/knowledge/index.json`

