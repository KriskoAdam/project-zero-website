> **Correction 2026-12-27 (alfredo36101, verified):** 0x8d0f94/0x7f6a60=mov w0,#7; sub one instruction earlier.

# IPC Command and Authorization Mapping — Phase 2

**Target scope:** supplied applet artifacts labeled HOS 23.0.0 and 23.5.0 for `systemWeb` and `openWeb`, with the Phase 1 IPC audit as the baseline. The owner-reported 23.0.1 console and the separate 23.6.0 extraction are not substituted for these builds.

**Question:** Can the applets’ service ACL entries be connected to numeric IPC command IDs, dispatch handlers, payload contracts, and server-side authorization checks using the available matching-build evidence?

**Method:** read the Phase 1 report and S2 package; rehashed the listed files; verified the 109-member source archive and compared all 20 listed artifacts byte-for-byte with archive members; decoded the S2 ACL matrix; disassembled the relevant `systemWeb` AArch64 callsites in both builds with Capstone 5.0.7; inventoried local service-source and firmware trees. No target binary was executed and no IPC request was sent to a console.

**Claim labels:** **VERIFIED** = directly visible in the named inspected artifact; **INFERRED** = supported but not conclusive; **UNKNOWN** = required evidence is absent. These labels describe this static evidence scope only.

## 1. Executive Summary

- **VERIFIED:** The supplied S2 package contains `systemWeb` and `openWeb` client applet artifacts for HOS-labeled 23.0.0 and 23.5.0, including NPDM service ACLs, main NSO/ELF images, buildinfo and NRR metadata. The archive has 109 members, passes its CRC check, and all 20 artifacts listed in the S2 matrix match the archive members byte-for-byte.
- **VERIFIED:** The NPDM-derived service ACL lists contain 44 entries for `systemWeb` and 37 for `openWeb`; each applet’s list is unchanged between the supplied 23.0.0 and 23.5.0 labels. The lists differ by eight `systemWeb`-only names and one `openWeb`-only name. These are service-name ACL declarations; they do not encode command IDs or server-side permission checks.
- **VERIFIED:** Static disassembly confirms that `systemWeb` passes the integer value `7` at two helper callsites in each build while preparing a path and an output area. The value reaches an internal, unnamed helper. No matching-build interface or dispatch evidence proves that this value is an IPC command ID, identifies a service/session for those calls, or maps it to a server handler. It remains **UNKNOWN**.
- **VERIFIED:** No matching-build Nintendo service-server executable, IPC interface definition, command-dispatch table, or handler/authorization implementation was present in the reviewed S2 package or local 23.0.0/23.5.0 analysis set. The supplied main applet images are clients. A local Atmosphère FSP interface header provides a non-target comparison only; it is not used to assign a command ID to Nintendo’s applet calls.
- **UNKNOWN:** Command IDs, payload layouts, server dispatch, input validation, command-level authorization, and request reachability to server-side enforcement remain unknown for all listed services. No authorization defect or confirmed authorization policy is established.

**Final verdict: UNKNOWN.** ACL visibility does not demonstrate that a particular command is executable or authorized by its server. No server-side command map exists in the available matching-build evidence.

## 2. Artifact Provenance and SHA-256

The extracted files below came from the supplied S2 archive `files.zip` (57,844,956 bytes; SHA-256 `d03501290eda3f266c75a67867f135d1123bb18c68b12b856631bbc45fbf0037`). The archive contains 109 members; Python `zipfile.testzip()` returned no bad member. Each of the 20 files below was independently hashed and compared byte-for-byte with its archive member; all comparisons matched.

The version labels are supported by each applet’s `buildinfo.dat`; the NPDM process names and ProgramIds agree with `systemWeb` (`0100000000001042`) and `openWeb` (`0100000000001043`). These are labels and internal consistency checks, not signed-NCA authentication or attestation of the physical console.

| Build / applet | Artifact (relative to archive `files/files/<build>/<applet>/`) | Bytes | SHA-256 |
|---|---|---:|---|
| 23.0.0 systemWeb | `exefs/main.npdm` | 1,552 | `4729b2d40e07bcda891ad44ba298777904ad3c2e72ff156621aa1f0bbfa55f74` |
| 23.0.0 systemWeb | `decompressed/main_text.elf` | 9,412,200 | `eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f` |
| 23.0.0 systemWeb | `decompressed/main.nso` | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.0.0 systemWeb | `romfs/buildinfo/buildinfo.dat` | 129 | `75d83e98261d5942fce004ff137a7fdfe8534c38ec267843a29a15d6d7846771` |
| 23.0.0 systemWeb | `romfs/.nrr/modules.nrr` | 4,096 | `85a6ac455bb084a2d1e807b1c68630b8cc0dd43386ff944fd0dc3432ef9ff370` |
| 23.0.0 openWeb | `exefs/main.npdm` | 1,456 | `a5058fe7fcb7577f1a5a719c9993586e52faad3c9828c10092bfec6c22d230cd` |
| 23.0.0 openWeb | `decompressed/main_text.elf` | 9,393,736 | `590709d174dfe2ee9e613b0d536b2201fcb411db90f09bfd58f99161b181bfc3` |
| 23.0.0 openWeb | `decompressed/main.nso` | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| 23.0.0 openWeb | `romfs/buildinfo/buildinfo.dat` | 129 | `b2c9bed9214d01336f7a540df49761db1d630d754802be4c807476ea9b1631a7` |
| 23.0.0 openWeb | `romfs/.nrr/modules.nrr` | 4,096 | `2ad51294d6dc7a00d23f641e07fdf2832e4fafc72cc4f219998d59d2bc3d1e80` |
| 23.5.0 systemWeb | `exefs/main.npdm` | 1,552 | `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| 23.5.0 systemWeb | `decompressed/main_text.elf` | 9,434,584 | `ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208` |
| 23.5.0 systemWeb | `decompressed/main.nso` | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| 23.5.0 systemWeb | `romfs/buildinfo/buildinfo.dat` | 129 | `47ac709b61313f0f25ae1ca4bc633d7f862614beed4ab48634b51aafae86d8e5` |
| 23.5.0 systemWeb | `romfs/.nrr/modules.nrr` | 4,096 | `d9c7dedcaa50164af8d95178341c24352d5c72f4344b4c3d5344ad000a35257c` |
| 23.5.0 openWeb | `exefs/main.npdm` | 1,456 | `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |
| 23.5.0 openWeb | `decompressed/main_text.elf` | 9,416,232 | `ddae5ed1abb0d5226b80f564bd95e6662deeb6c604ae62f84638b2d1153685ed` |
| 23.5.0 openWeb | `decompressed/main.nso` | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| 23.5.0 openWeb | `romfs/buildinfo/buildinfo.dat` | 129 | `7d1f6c152aad20560b90dfb49adf8fa767c42aa897532497cd38cb327e826700` |
| 23.5.0 openWeb | `romfs/.nrr/modules.nrr` | 4,096 | `4e92243f8683083a2630fc12842046ec04d52c17c62ab163ff537adc79cbb9fe` |

Additional analyzed evidence and non-target comparison files:

| Artifact | Provenance / scope | Bytes | SHA-256 |
|---|---|---:|---|
| `IPC_COMMAND_AND_AUTH_AUDIT.md` | Phase 1 report in local `IPC_Research`; supplied labels 23.0.0/23.5.0 | 25,750 | `2426886c7f29c3c7aed2bb78b45a4a2f961309266bbdaf52c7745844560de2da` |
| `S2_Research_Package/README.md` | Local S2 evidence package | 1,311 | `13de397f85e8e368abb56a73b6661e12787eca2677e29f05fe2070e9fd2c6101` |
| `S2_23x_applet_artifact_matrix.json` | Derived ACL, artifact and build comparison | 41,690 | `c4c48dbf1e916e90e27c72824a07ccbd40b42c213c2f1bda056356ee010f55f0` |
| `S2_23x_network_string_xrefs.json` | Derived client service-name/xref observations | 21,871 | `be90fe756ffb90d67f04e7ac5da6829110f94952a4c2661d61e36fc4a4cd2f5d` |
| `S2_23.5.0_openWeb_service_acl.json` | Parsed openWeb ACL record | 3,134 | `8b66a595e80fdfca6396c2e4a008d31d6138aa0e67af48319d08d127a9582a81` |
| `S2_IPC_Service_Map.md` | Phase 1 service ACL/name-reference report | 6,903 | `8a71cab4d4a36651fde77ba91452e503deb987262dd490c2d8462d2e89824f17` |
| `S2_Evidence_Register.md` | Phase 1 S2 evidence register | 4,447 | `0a58fc6923ff9537321063423dab41aca8ff8aaf37dde292778559ef9ee7255a` |
| `S2_CIERRE.md` | Phase 1 S2 closure and limitations | 2,054 | `9f7a1d6c7185a09b5c6e6c40c538fed5f26ff6e664359161fbbcdfee8477db00` |
| `certblocklist-resource-loading-evidence.md` | Prior 23.0.0/23.5.0 systemWeb static callsite report | 10,244 | `3a9e0d6701fda4ad65b9b5770fdddb9844f77c1d72bf2a5f58654b4c2e32c247` |
| `area1_ipc_kernel_23_5_0_followup.md` | Local repository IPC/kernel historical follow-up; does not map web-app IPC commands | — | `ef4d96c27af9f7f10aece1ef3148514a32ae8e84ad202b814e21546cdd04b03c` |
| `fssrv_sf_i_file_system_proxy.hpp` | Local Atmosphère reference interface header; non-target comparison; declares `ACCURATE_TO_VERSION: 13.4.0.0` | 46,953 | `37357763975c8f4479e7887d338c753874e08c6dc460c093e56bdfd43a25387e` |
| `fssrv_file_system_proxy_impl.cpp` | Local Atmosphère reference implementation; non-target comparison | 19,018 | `0abeabf234194ceb2753e99c90af0742f36189cc055b37b8635669c1691c6878` |

**Origin limitation:** the supplied archive and buildinfo establish consistency with the supplied HOS labels, not authenticity against Nintendo-signed NCAs or linkage to a particular retail console. No keys were accessed. The 23.0.0 and 23.5.0 firmware directories outside the S2 package contain NCA containers, not extracted matching-build server dispatch artifacts used in this analysis. A separate 23.6.0 extraction was noticed but is out of scope and was not used to fill any 23.0.0/23.5.0 gap.

## 3. Phase 1 Findings Relied Upon

- **VERIFIED:** `IPC_COMMAND_AND_AUTH_AUDIT.md` recorded the 44/37 service counts, the 23.0.0/23.5.0 ACL comparison, selected client service-name references, and the absence of mapped command IDs, arguments, responses, server handlers, and per-command authorization evidence.
- **VERIFIED:** The S2 archive contains the four applet/build sets and the derived ACL/xref records listed in §2. Recomputed hashes and archive member comparisons agree with the S2 matrix.
- **VERIFIED, rechecked below:** The prior certBlocklist evidence labeled two `systemWeb` helper calls in each build as command-7-associated, while explicitly leaving the command meaning and service/transport relationship unresolved. The call instructions were independently disassembled in this pass; they confirm the literal argument value and call targets, not a command ID.
- **VERIFIED:** The earlier S2 closure says all command IDs, arguments and responses for each service remained unmapped. The local `area1_ipc_kernel_23_5_0_followup.md` discusses older IPC/BSD reports but does not supply target applet command-dispatch evidence.
- **UNKNOWN:** Phase 1’s claim that no matching server binary or interface definition was found was rechecked against the available local S2, extracted applet, firmware and source trees. No matching Nintendo server dispatch artifact was located. This is a bounded local inventory, not a claim that no such information exists elsewhere.

## 4. Server Binaries and Dispatch Tables

### Matching-build target inventory

**VERIFIED:** The S2 archive’s `systemWeb` and `openWeb` members contain client applet `main.npdm`, `main.nso`, `main_text.elf`, `buildinfo.dat`, and `modules.nrr` for each supplied build. It contains no service-server executable identified as implementing the ACL services, no server IPC interface definition, no server dispatch table, and no command handler metadata. The extracted ELF/NSO images are applet clients; their service lookup wrappers are not server handlers.

**VERIFIED:** Local extracted firmware folders labeled 23.0.0 and 23.5.0 expose NCA/CNMT containers; no decrypted matching-build service-server image or dispatch map was found in the reviewed IPC package/tree. The task’s exact build scope is therefore preserved; the 23.6.0 applet/service-module extraction is not substituted.

### Available non-target interface/source

**VERIFIED:** The local Atmosphère source tree contains `fssrv_sf_i_file_system_proxy.hpp` and an Atmosphère FSP implementation source. The header’s own version comment is `ACCURATE_TO_VERSION: 13.4.0.0`; the local source tree has no recorded Git commit available in this environment. It is a community compatibility/server implementation, not a Nintendo 23.0.0/23.5.0 server binary or matching-build dispatch artifact.

The Atmosphère header lists method ID 7 as `OpenFileSystemWithPatch` with its own declared argument signature. **UNKNOWN:** whether that interface definition is compatible with the supplied Nintendo HOS 23.x target or bears any relation to the observed `systemWeb` helper argument. It is recorded only as a non-target comparison and is not used to assign command ID 7 or a handler to the applet callsites.

## 5. Command ID and Handler Map

The only available target evidence is client-side. No server dispatch table exists in the matched-build evidence from which a command ID → handler edge can be verified.

| Target/build | Client-side observation | Confirmed IPC command ID | Server handler / address | Result |
|---|---|---|---|---|
| systemWeb 23.0.0 | Call at ELF VMA `0x8d0fa0` to helper `0x86b758`; `w0=7` is prepared at `0x8d0f94`, and `x1` is a cleared output area, `x2` is the path pointer, `w3=4` | **UNKNOWN** | **UNKNOWN** | Helper argument confirmed; IPC ID and dispatch are not |
| systemWeb 23.5.0 | Call at ELF VMA `0x7f6a6c` to helper `0x8966b4`; `w0=7` is prepared at `0x7f6a60`, with analogous output/path/size arguments | **UNKNOWN** | **UNKNOWN** | Helper argument confirmed; IPC ID and dispatch are not |
| openWeb 23.0.0 | No command call/dispatch mapping was identified in the reviewed S2 package | **UNKNOWN** | **UNKNOWN** | ACL only; command inventory absent |
| openWeb 23.5.0 | No command call/dispatch mapping was identified in the reviewed S2 package | **UNKNOWN** | **UNKNOWN** | ACL only; command inventory absent |
| Other declared ACL services | No matching service-server dispatch/handler artifact in this evidence set | **UNKNOWN** | **UNKNOWN** | No numeric IDs inferred |

### Independent disassembly check of the value-7 callsites

The `main_text.elf` images use `.text` VMA 0 and file offset `VMA + 0x40` in the Phase 1 evidence convention. Capstone 5.0.7 disassembly directly confirmed:

- **VERIFIED, 23.0.0 `systemWeb`:** `0x8d0f94: sub x1, x29, #0x10`; `0x8d0f98: stp xzr, xzr, [x29, #-0x10]`; `0x8d0f9c: mov w3, #4`; `0x8d0fa0: bl 0x86b758`. The earlier precheck at `0x8d0f7c` sets `w0=7` and calls `0x86a8d0` at `0x8d0f80`.
- **VERIFIED, 23.5.0 `systemWeb`:** `0x7f6a60: sub x1, x29, #0x10`; `0x7f6a64: stp xzr, xzr, [x29, #-0x10]`; `0x7f6a68: mov w3, #4`; `0x7f6a6c: bl 0x8966b4`. The earlier precheck at `0x7f6a48` sets `w0=7` and calls `0x89582c` at `0x7f6a4c`.
- **VERIFIED:** In 23.0.0, helper `0x86b758` forwards the incoming `w0` value to internal helper `0x86a990`; it later calls `0x86b874`. In 23.5.0, `0x8966b4` forwards the incoming value to `0x8958ec`; it later calls `0x8967d0`. These are code-address call edges visible in the two client ELFs.
- **UNKNOWN:** No recovered instruction or interface definition proves that the literal 7 is encoded into an IPC request header or selects a server command. The helper names are absent, and no server-side dispatch connects either call chain to a handler. Therefore 7 remains an ordinary observed helper argument, not an identified command ID.

No command IDs are assigned from wrapper names, argument values, public interface similarity, or service ACL entries.

## 6. Payload Formats and Validation

**VERIFIED, client callsite only:** At the 23.0.0 helper call, `x0` carries 7; `x1` points to a cleared 16-byte stack area at `[x29-0x10]`; `x2` points to the fixed path `/browser/certBlocklistCommon.json`; and `x3` carries 4. The 23.5.0 call has the analogous setup with its build-specific path pointer. These are native function arguments at client helper boundaries.

**UNKNOWN:** The records do not show that these arguments are the IPC wire payload. Descriptor type/count, inline request layout, transfer-buffer size, copied bytes, handles, PID fields, server response format, and bounds checks are unavailable. It would be invalid to label the 16-byte client stack output, the fixed path, or integer 4 as server payload fields without the missing helper-to-IPC and dispatch trace.

**UNKNOWN:** No command handler was identified for which integer widths, signedness, arithmetic, allocation, path validation, buffer bounds, handle validation, object state, short/truncated/oversized request handling, or error cleanup could be reconstructed. No synthetic target parser was invented from the client callsite.

## 7. Authorization Enforcement

- **VERIFIED:** The NPDM ACI0 service ACLs enumerate service names for the applet process. The S2 matrix records `server_allowed: false` for each decoded entry; this is an ACL field, not a per-command server policy.
- **VERIFIED:** The ACL records contain no numeric command IDs, command argument layout, handler address, process-identity check, capability check, or command-specific authorization predicate.
- **UNKNOWN:** No matching server implementation was available to determine whether a server checks client ProgramId/process identity, session ownership, capabilities, handles, state, or other permissions before executing a command.
- **UNKNOWN:** No evidence establishes whether checks occur before payload parsing or side effects, whether commands share a guarded prologue, or whether transport-level enforcement blocks a command independently of server code.
- **INFERRED:** A service ACL declaration can permit the client to request/open a named service under Horizon’s service access mechanism, but it cannot by itself establish successful runtime acquisition or permission to execute every command on that service. The task’s requested client-to-server authorization trace remains incomplete.

## 8. systemWeb vs openWeb Comparison

**VERIFIED, service ACL level:** Each applet’s ACL list is stable between the supplied 23.0.0 and 23.5.0 artifacts. `systemWeb` has 44 names; `openWeb` has 37. Their intersection is 36 names. `systemWeb` additionally lists `caps:a`, `caps:ss`, `friend:m`, `mnpp:web`, `news:c`, `nim:shp`, `ns:sweb`, and `pctl`; `openWeb` additionally lists `ns:web`.

Both ACLs include the same eight network-related names: `bsd:a`, `bsdcfg`, `ldn:m`, `lp2p:m`, `nifm:s`, `nsd:u`, `sfdnsres`, and `ssl`. Both also include `fsp-srv`.

**VERIFIED, selected client lookup evidence:** The S2 xref record maps generic service-access wrapper addresses to `systemWeb` 23.0.0 `0x62a120`, `openWeb` 23.0.0 `0x62a1a0`, `systemWeb` 23.5.0 `0x62a320`, and `openWeb` 23.5.0 `0x62a3a0`. It records selected service-name references and bounded helper paths. These are client lookup observations only, not server command dispatch.

**VERIFIED:** The certBlocklist resource-loader evidence has the `fsp-srv` service-setup and value-7 helper sequence in `systemWeb` for both supplied builds. The precise connection from that initial `fsp-srv` context to the value-7 call’s transport/handler remains unresolved in the source report and this review. No matching value-7 command chain was identified for `openWeb`.

**UNKNOWN:** There is no command-level inventory to compare between the two applets. It is not possible to say that one applet can execute a command unavailable to the other, or that server authorization is weaker for either applet, from the ACL difference alone.

## 9. Counter-Evidence and Alternative Explanations

- **VERIFIED:** The supplied ACLs are client service-name lists, and the prior S2 report explicitly separates ACL permission and static string references from successful runtime service acquisition.
- **VERIFIED:** The value 7 is directly observed at client helper callsites, but the helper chain is internal and unnamed. It may be an argument to a local helper or a wrapper selector; no request-header construction or server dispatch edge was recovered.
- **VERIFIED, non-target comparator:** The Atmosphère FSP interface header associates ID 7 with `OpenFileSystemWithPatch` in its own interface model and marks its accuracy through 13.4.0.0. It has no demonstrated exact-build connection to HOS-labeled 23.0.0/23.5.0 applet binaries. Similarity of a number is not command evidence.
- **VERIFIED:** The S2 archive CRC check passed and all 20 extracted artifacts match their archive members. This supports consistency with the supplied archive, not Nintendo signed-NCA authenticity.
- **UNKNOWN:** Missing server artifacts are compatible with multiple explanations: server code could be in omitted system modules, the command could be routed through a shared transport helper, or the local client helper could not be an IPC command wrapper. The current evidence cannot select among these possibilities.
- **VERIFIED:** No malformed IPC, runtime command test, or retail-console experiment was performed. No host-side or synthetic output is presented as retail behavior.

## 10. Missing Artifacts

1. Matching-build Nintendo service-server binaries and symbols for the ACL services relevant to these applets.
2. Matching-build IPC interface definitions or metadata tying numeric command IDs to service names, sessions, dispatch entries, and handlers.
3. Dispatch tables and handler entrypoints, including the server-side handler for the value-7 call if it is an IPC command.
4. The missing call edge from the value-7 client helper chain to a concrete IPC request/transport and to its service session.
5. Matching-build payload/descriptor schemas and response layouts for confirmed commands.
6. Server-side authorization code and evidence for client identity, capability, session/handle, state, and transport checks.
7. Full request-origin traces for command buffers/handles/paths and the validation/error paths at each server handler.
8. Authenticity evidence binding the supplied applet and any future server binaries to signed Nintendo NCAs; current hashes only identify the supplied local bytes.
9. A target-compatible runtime observation if static server paths cannot establish execution/reachability. No such test is required to preserve the current UNKNOWN result.

## 11. Unresolved Questions

- Does the value 7 in each `systemWeb` call become an IPC command ID at any later boundary, or is it consumed only by a local helper API?
- If it is an IPC command, which service/session receives it, and what are the matching-build dispatch ID and handler address?
- Is the value-7 path connected to the earlier `fsp-srv` service setup, and if so through what concrete code edges?
- What exact payload and descriptor layouts do the relevant handlers accept, and where are lengths, paths, handles, and object state validated?
- What authorization checks run at the service server, and how do `systemWeb` and `openWeb` differ at command level?
- Which ACL entries have static callsites beyond the bounded Phase 1 survey, and which services are acquired only through shared helpers or conditional paths?
- Can the matching target server artifacts be supplied without substituting 23.6.0 or unrelated Atmosphère code?

## 12. Final Conclusion

**VERIFIED:** The available evidence establishes the 23.0.0/23.5.0 applet service ACLs, the exact supplied applet artifact hashes, selected client service lookup paths, and direct client-side helper calls that pass the literal value 7 in `systemWeb`. It does not establish that 7 is an IPC command ID.

**UNKNOWN:** No matching-build service-server binary, IPC dispatch map, handler, payload contract, or server authorization check is available in the reviewed evidence. No client request is traced all the way to server-side enforcement, and the `systemWeb`/`openWeb` comparison cannot go beyond service ACL and selected client lookup differences.

**Final verdict: UNKNOWN**

No `AUTHORIZATION_DEFECT` is demonstrated, and `AUTHORIZATION_VERIFIED` is not justified. No server permission bypass, runtime behavior, exploitability, privilege escalation, or jailbreak is claimed.
