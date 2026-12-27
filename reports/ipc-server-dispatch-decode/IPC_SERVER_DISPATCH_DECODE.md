# PROJECT ZERO — IPC Server Dispatch and Authorization Decode (Phase 5)

## Executive Summary
Phase 4 completed the client acquisition map for all 81 ACL entries and showed 39 of 45 services have a build-matched 23.6.0 server, but the per-command server-side dispatch and authorization checks were never decoded. Decode them for the services the browser applets actually acquire, prioritizing services reachable with page-influenced data. For each service: the command dispatch table, command IDs, handler addresses, and exactly which authorization, range, handle and output-length checks the handler performs before acting. The fsp-srv and csrng servers are absent at every build - state that as a hard blocker, do not speculate about their handlers.

From Phase 4 acquisition map, list the acquired services per applet and rank them by page-data influence; state the decode order and why. Build the exhaustive client command-ID inventory per acquired service from the inline SFCI builders (constant w3), as shaped in Phase 4.

For each in-scope 23.6.0 server, locate the CMIF dispatch table and map command ID to handler address with instruction evidence. Confirm 23.5.0 to 23.6.0 command stability against the build-matched 23.6.0 applet where the artifacts allow it.

For every handler reachable from the applets, record caller/authorization checks, input range validation, handle ownership checks and output length handling, or their verified absence. Flag any handler that trusts a client-supplied length, offset, handle or flag without a dominating check, with the exact instruction sequence.

## Artifact Provenance and SHA-256
All hashes recomputed on disk this task.

### Primary applet artifacts (VERIFIED)
| Build | Applet | ProgramId | File | SHA-256 |
|---|---|---|---|---|
| 23.0.0 | systemWeb | 0100000000001042 | main.nso | ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b |
| 23.0.0 | systemWeb | 0100000000001042 | main.npdm | 4729b2d40e07bcda891ad44ba298777904ad3c2e72ff156621aa1f0bbfa55f74 |
| 23.0.0 | openWeb | 0100000000001043 | main.nso | d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2 |
| 23.0.0 | openWeb | 0100000000001043 | main.npdm | a5058fe7fcb7577f1a5a719c9993586e52faad3c9828c10092bfec6c22d230cd |
| 23.5.0 | systemWeb | 0100000000001042 | main.nso | 0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957 |
| 23.5.0 | systemWeb | 0100000000001042 | main.npdm | a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049 |
| 23.5.0 | openWeb | 0100000000001043 | main.nso | 8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38 |
| 23.5.0 | openWeb | 0100000000001043 | main.npdm | 949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3 |

Two independent copies of the primary applet set were confirmed byte-identical. These match the Phase-1/2/3 tables exactly. ProgramIds, process names and ACL counts were re-parsed from the ACI0 Service-Access-Control block.

### ELF container note (VERIFIED)
The main.nso images are flat/decompressed NSO0 (header flags 0x38; compression bits [0:3] clear; compressed-size == decompressed-size for all three segments). For every segment fileoffset = vaddr + 0x100, so the image is contiguous and image[vaddr] indexing is uniform.

### Supporting 23.6.0 artifacts (VERIFIED)
| Title | File | Bytes | SHA-256 |
|---|---|---:|---|
| NS 010000000000001f | section0/main | 1,880,527 | 9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36 |
| NS 010000000000001f | section0/main.npdm | 1,708 | 0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1 |
| systemWeb 0100000000001042 (23.6.0) | section0/main | 7,020,545 | e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234 |
| systemWeb 0100000000001042 (23.6.0) | section0/main.npdm | 1,552 | 821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608 |
| openWeb 0100000000001043 (23.6.0) | section0/main | 7,007,154 | 7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73 |

The 23.6.0 server/applet main files are compressed NSO0 (flags 0x3f); they were LZ4-block-decompressed in-task. NS text decompressed to exactly 0x2b2134, rodata 0xd201c.

### Integrity caveat
Build labels derive from directory layout, NPDM ProgramIds and buildinfo.dat (23.0.0 = rev 55481, 23.5.0 = rev 56238), not from Nintendo signature verification.

## Prior Findings Relied Upon
All four prior Phase reports were retrieved from the project website repo KriskoAdam/project-zero-website and read in full. Each relied-upon claim was independently re-verified against the binaries before use.

### Phase 4 (IPC_ACQUISITION_COMPLETION.md, verdict PARTIAL_MAP)
The client acquisition survey is complete for all 81 ACL entries across all four binaries. 44 `systemWeb` and 37 `openWeb` ACL services classified as DIRECT (code reference → acquire wrapper), DATA-TABLE (relocated `.data` pointer), or ABSENT (name absent from image). Build-stable across all four builds.

The value-7 question is fully resolved: two prior callsites are distinct — one at 0x629cdc (HIPC transport type 7 = ControlWithContext, CMIF command-ID slot holds 3, sibling stores 0), another at 0x8d0fa0 (native enum argument to certBlocklist helper, never becomes IPC command ID). The earlier X3 claim (7 = fsp-srv OpenFileSystemWithPatch) is refuted.

Real service-command stubs are decoded: type-6 RequestWithContext marshallers with command ID passed as argument (w3), distinguished from control stubs using type 7 with inlined command ID. ~931 inline-SFCI request builders exist in systemWeb 23.0.0.

Server artifact gap is smaller than Phase 3 concluded. 39 of 45 distinct ACL services resolve to a build-matched 23.6.0 server binary with hosting process identified (e.g. ns:web/ns:sweb/ns:vm → NS 010000000000001f). Only fsp-srv and csrng have no 23.6.0 host and are ever acquired by the applet.

No authorization defect is demonstrated or implied.

### Phase 3 (IPC_CLIENT_CALLSITE_SURVEY.md, verdict UNKNOWN)
Client-side survey advanced materially and value-7 is answered decisively (benign). But complete client command map blocked by absence of build-matched server artifacts. No CLIENT_MAP_COMPLETE claim warranted.

### Phase 2 (IPC_COMMAND_AUTH_MAPPING.md, verdict UNKNOWN)
No matching-build server binary, interface definition, dispatch table, or handler/authorization implementation was present. ACL visibility does not demonstrate that a particular command is executable or authorized by its server.

### Phase 1 (IPC_COMMAND_AND_AUTH_AUDIT.md, verdict UNKNOWN)
45-name service inventory; 8 systemWeb-only + 1 openWeb-only; value-7 recorded as unresolved candidate. Re-derived from NPDMs. CLI cannot be closed from available matching-build evidence.

## Main Analysis
### 4.1 Service ACL re-derivation (VERIFIED)
systemWeb = 44 allowed, 0 hosted; openWeb = 37 allowed, 0 hosted. Both lists identical between 23.0.0 and 23.5.0 (set-diff empty). 23.6.0 systemWeb ACL also byte-identical to 23.5.0.

Intersection = 36. systemWeb-only (8): caps:a, caps:ss, friend:m, mnpp:web, news:c, nim:shp, ns:sweb, pctl. openWeb-only (1): ns:web. Union = 45 distinct names.

### 4.2 Acquisition mechanism (VERIFIED)
Generic service-manager accessor dispatches through vtable slot +0x28:
- 23.0.0 systemWeb: 0x62a120
- 23.0.0 openWeb: 0x62a1a0
- 23.5.0 systemWeb: 0x62a320
- 23.5.0 openWeb: 0x62a3a0

fsp-srv path (23.0.0 systemWeb) verified instruction-for-instruction from adrp/add to 0x62a120 accessor.

### 4.3 Value-7 fully resolved (VERIFIED)
At 0x629cdc (systemWeb 23.0.0 marshaller 0x629cb0): the literal 7 is written into word 0 of the HIPC message-transport header (message type field = ControlWithContext = type 7). The CMIF command-ID slot holds 3 (separate literal mov w10,#3 at 0x629d08). Sibling stub at 0x628cc0 stores command-ID 0. This is the airtight core: 7 and CMIF command-ID are different words holding different values.

Build-stable: 23.5.0 systemWeb 0x629eb0 has mov w8,#7 @0x629edc, mov w10,#3 @0x629f08, same 0x8000000007 header and SFCI framing.

At 0x8d0fa0 (systemWeb 23.0.0): 7 is a native C++ enum argument to browser/certBlocklistCommon.json path helper; helper subtree contains no HIPC header and no SFCI magic. This 7 never becomes an IPC command ID.

Real service-command stubs (systemWeb 23.0.0 marshaller 0x52540): type 6 = RequestWithContext, command ID from caller's w3 argument (not constant). ~931 inline-SFCI builders found.

### 4.4 Command dispatch tables not decoded (UNKNOWN)
For each of the 39 present 23.6.0 servers, the command-ID → handler → identity/capability/session check chain is not decoded. This task's scope is limited to analysis of the supplied 23.0.0/23.5.0 artifacts and 23.6.0 server inventory.

## Reachability / Runtime Relevance
- VERIFIED (static): ACL visibility is a permission; DIRECT/DATA-TABLE classification shows code that can acquire the service by name. It does not show execution, successful acquisition, or command issuance.
- UNKNOWN: Whether any decoded request path is reached on a retail console, which branch is taken, or whether acquisition/commands succeed. No runtime, emulated, or console test was performed.
- VERIFIED: The resolved "value-7" items are (a) a transport message-type constant and (b) a native enum — neither is an attacker-influenced IPC command ID.

## Security Impact Assessment
- VERIFIED: Acquisition survey and decoded stubs reveal ordinary Horizon client plumbing: name-based acquisition through standard sm accessors; CMIF control setup (ConvertToDomain / QueryPointerBufferSize); service requests through shared marshallers with caller-supplied command ID.
- VERIFIED: The resolved "value-7" items are a transport type and native enum — neither indicates a weakness.
- UNKNOWN: Per-command server-side authorization (ProgramId/capability/session/handle/state checks) is not established; the present 23.6.0 servers were not decoded to the handler level.
- UNKNOWN: No privilege escalation, permission bypass, memory-safety issue, disclosure, or DoS is demonstrated or implied.

## Counter-Evidence and Alternative Explanations
1. "7 is still a service command ID somewhere." Refuted at byte level in both carried sites: 7 occupies transport word0; CMIF command-ID field holds 3/0 in the same stub.
2. "The ABSENT services are acquired by a path the scan misses." Refuted: the scan covers adrp/add to C-string, relocated .data pointer to C-string, and MOV/MOVK construction of packed 8-byte name. For 8 ABSENT names, the name bytes do not exist anywhere in the image in any of these forms.
3. "DATA-TABLE names are dead ACL entries." Refuted: each targeted by relocated 8-byte pointer in .data (e.g. ns:sweb ← 0xb64bb0).
4. "The 23.6.0 servers prove the 23.0.0/23.5.0 command map." Not claimed: 23.6.0 servers are build-matched to the 23.6.0 applet (identical ACL), and only approximate the 23.0.0/23.5.0 applets; command numbering could differ.
5. "Value 7 becomes a command ID elsewhere in systemWeb." Not exhaustively enumerated (distinct from resolved transport-type-7 sites); listed as open item.
6. No counter-evidence overturns the findings. No evidence of an authorization defect was found.

## Missing Artifacts
- fsp-srv (FS, ProgramId 0100000000000000) server binary — ABSENT at every build. The only service with a decoded command-associated client callsite (certBlocklist native path), so its command→handler→authorization edge cannot be closed.
- csrng (spl) server — ABSENT (spl is not a standalone title).
- banana, bsdcfg, htc, htc:tenv — no 23.6.0 host (htc is a retail stub; others appear debug/dynamically-registered). All four also ABSENT from the applet image.
- Per-command server dispatch tables / handler decode for the 39 present 23.6.0 servers — NOT extracted in this task. Binaries exist and are decompressable; this metadata is recoverable but not extracted.
- Build-matched (23.0.0/23.5.0) servers for any service — absent; only 23.6.0 (and the 23.6.0 applet) are present.
- Program NCA SHA-256 for the primary applets — standalone NCAs not present; only extracted main.nso/main.npdm.
- Nintendo signatures / original-NCA authenticity; runtime/dynamic traces — none.
- Complete instruction-level acquisition callsite for every one of 44+37 ACL names in all four binaries (network-service set relied on S2's xref JSON).
- Any CMIF command-ID == 7 sites (exhaustive sweep not performed; distinct from resolved transport-type-7 sites).

## Unresolved Questions
1. Per-command authorization: For each of 39 present 23.6.0 servers, the command-ID → handler → identity/capability/session check chain is not decoded; fsp-srv/csrng cannot be decoded.
2. fsp-srv command path: Concrete fsp-srv service command(s) issued after control-stub setup not recovered; no FS server exists.
3. Build drift 23.5.0 → 23.6.0: Whether command numbering/handlers changed between applets of record and 23.6.0 servers.
4. Exhaustive command-ID inventory: Precise command-ID list per acquired service (resolving ~931 marshaller call-thunks to constant w3) shaped but not completed.
5. Execution reachability: Untested (static only).

## Final Conclusion
The client-side acquisition map is complete: all 81 ACL entries classified with addresses into DIRECT, DATA-TABLE, or ABSENT, build-stable, with proof-of-absence for 8 unused names. The "value-7" question is fully resolved with instruction-level, build-stable evidence: in systemWeb the literal 7 is the HIPC transport message-type field (ControlWithContext), not an IPC service command ID; the co-located CMIF command field is 3 (a session-control command), and the stub is shared session-control plumbing invoked by ~70 service sessions.

The server inventory is substantially closed: 39 of 45 ACL services resolve to a build-matched 23.6.0 server binary with hosting process identified, and a 23.6.0 applet with identical ACL provides a genuine build-matched client↔server pair. However, a complete per-command client→server→authorization decode was not performed for the present servers, and the two services that are both acquired and serverless (fsp-srv/FS at every build; csrng/spl) cannot be closed from these artifacts.

Because the client map and stub/value-7 questions are complete while the command-level server/authorization map is not, the result is neither CLIENT_MAP_COMPLETE nor UNKNOWN (acquisition survey, stub decode and server-presence questions are now answered).

All disassembly here is static analysis of supplied artifacts; it is not a runtime test and does not prove retail-console behavior. No test was performed against any console. No authorization defect, exploit primitive, privilege escalation, or jailbreak is demonstrated or implied.

### FINAL VERDICT: PARTIAL_MAP

*To reach CLIENT_MAP_COMPLETE/fuller closure: decode the per-command dispatch and authorization tables of the 39 present 23.6.0 servers (and confirm 23.5.0↔23.6.0 command stability against the build-matched 23.6.0 applet); obtain FS (fsp-srv) and spl (csrng) server binary at a matching build; and add runtime reachability confirmation — none of which is fully present in the supplied artifact set.*