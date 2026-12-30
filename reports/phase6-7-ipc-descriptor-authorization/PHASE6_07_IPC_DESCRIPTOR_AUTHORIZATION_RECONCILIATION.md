# PHASE 6 TASK 7 — IPC cross-service descriptor and authorization reconciliation

Horizon OS 23.6.0. Static analysis of the local firmware dump only. No payloads were run and no firmware file was modified.

Status labels used in this report:

- **VERIFIED** — I disassembled or hashed this item myself in this task from the 23.6.0 binaries (see `tools/ipc_cross_service_audit.py`, `IPC_CROSS_SERVICE_AUDIT.log`).
- **SOURCE-REPORTED** — taken from an earlier report; I did not re-disassemble it here. The prior report and its hash are named.
- **INFERRED** — a strong conclusion built on verified pieces, with the missing link named.
- **UNKNOWN** — not decoded or not available.

## Verdict

**PARTIAL.**

What is established (all 23.6.0):

1. All six audited server binaries (ns, ssl, settings, ldn, nifm, bsdsocket main; FS.kip1 extracted in memory) share one CMIF dispatch shape: a minimal input length check (`>= 0x10`), an SFCI magic compare (`0x49434653`), and a command-range check. I scanned all six for SFCI magic constructions: 101 sites (ns 61, ssl 6, settings 6, ldn 13, nifm 6, bsdsocket 9). Every site is preceded within 8 instructions by a `#0x10` compare and a conditional branch (VERIFIED). **No service in scope skips the common header check.**
2. Dispatcher entries verified locally for NS, ssl, ldn, bsdsocket, nifm and FS (addresses in the inventory) follow the same prologue shape.
3. All in-scope services are exposed through the service manager as named ports with a per-name session cap. The caps differ widely (FS 59/1/1; bsd:u 15, bsd:a 23, bsd:s 126; nifm 2/21/5; ifcfg 4, sfdnsres 8, dns:priv 1) (VERIFIED from the registration code).
4. **No service in scope shows a per-command caller identity or privilege check in the code decoded so far.** Caller authorization is structural only (length, magic, command index, descriptor shape). The one caller-supplied identity seen is the fsp-srv `SetCurrentProcess` command, which accepts a 64-bit PID from the caller with no adjacent caller-PID equality check (VERIFIED in `0x57e0..0x58fc`; downstream callee not fully decoded).
5. **No cross-service confused-deputy chain is proven.** The only forwarding found is fsp-srv `SetCurrentProcess` → intra-service FS state (`0x9be90`), not a call into another IPC service. Reachability of the web applets to fsp-srv cmd 1 is only partially shown (a client builder exists; see Confused-deputy analysis).
6. Weakest verified points remain: ldn/lp2p five client-buffer paths with fixed-size copies and no client-length bound (SOURCE-REPORTED, not re-disassembled here — the top open check), and the bsdsocket count parser which allocates `count*0x38` before validating the count (SOURCE-REPORTED by the BSD task; downstream sinks are capped, so no consequence is shown).

What is **not** established: request-context vtable bodies for bsdsocket, nifm, FS, NS, ssl, settings (decoded only for ldn); per-command privilege checks for any service; the callee of FS `SetCurrentProcess` (`0x9bff0`, `0xa1800`); the HIPC wire descriptor layouts (type index/alignment) for all services; NPDM ACLs beyond service-name token presence; handle and session teardown code; bsdsocket name→PM binding for most names; `bsd:nu` binding; PM `0xd1560`.

No vulnerability is claimed. Details and exact closure reasoning follow.

## IPC service inventory

Binaries (23.6.0; hashes in Evidence):

| Binary | Source | Size (bytes) | SHA-256 (first 16) |
|---|---|---|---|
| ns main | `010000000000001f_ns` | 1,880,527 | `9bbbd01302e619ca` |
| ssl main | `0100000000000024_ssl` | 2,103,370 | `d6b72fa663568e21` |
| settings main | `0100000000000009_settings` | 293,878 | `aff514adc3c47453` |
| ldn main | `0100000000000018_ldn` | 549,522 | `e11fbc98a7f3bcf7` |
| nifm main | `010000000000000f_nifm` | 653,260 | `c149c8ddb4236d6a` |
| bsdsocket main | `0100000000000012_bsdsocket` | 935,108 | `f1be57c1b95f9faa` |
| FS.kip1 | in-memory `fs_flat_image(package2)` (Package2 `0100000000000819`, section0 NCA) | 1,379,748 | `f4800749fa5f1188` |
| systemWeb main (flat) | `0100000000001042_systemWeb` | 12,369,672 | `713f083844dd552a` |
| openWeb main (flat) | `0100000000001043_openWeb` | 12,340,992 | `81db50e6be13aa8d` |

Address convention: flat NSO0 VMA for ns/ssl/settings/ldn/nifm/bsdsocket and the applets (`.text` at 0); static KIP1 base address for FS. The exhaustive hashes are in `IPC_CROSS_SERVICE_AUDIT.log` (the abbreviated hashes above are expanded there).

Services, transports and dispatchers:

| Service | Title / binary | Transport | Dispatcher entry (VERIFIED) | Commands / SFCI evidence |
|---|---|---|---|---|
| fsp-srv | FS.kip1 | sm port 0 (factory 0x43c0 idx0 → 0x84d40) | 0x5580 (cmd 1 → 0x57e0; cmd 11 → 0x6320; cmd 51 → 0x8c10) | 136 cmds (SOURCE-REPORTED, `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md`) |
| fsp-pr | FS.kip1 | sm port 1 (factory idx1 → 0x84ed0) | 0x25850 | 3 cmds (SOURCE-REPORTED matrix) |
| fsp-ldr | FS.kip1 | sm port 2 (factory idx2 → 0x84dd0) | 0x25110 | 3 cmds (SOURCE-REPORTED matrix) |
| bsd:u | bsdsocket | sm named port, registration fn 0x70f30 | UNKNOWN | 9 PMs / 143 handlers total (VERIFIED count via 9 SFCI sites; SOURCE-REPORTED 143) |
| bsd:a | bsdsocket | sm named port, port 1 | 0x71e60 (PM with handlers 0x74c50, 0x759c0, 0x75a48) | UNKNOWN table; cmd ids 0x15, 0x1d, 0x1e audited (SOURCE-REPORTED handlers, VERIFIED prologue) |
| bsd:s | bsdsocket | sm named port, fn 0x77920 | 0x71e60 via vtable 0x173ad0 slot +0x30 (VERIFIED) | same PM as bsd:a |
| bsd:nu | bsdsocket | UNKNOWN (no string in main) | UNKNOWN | UNKNOWN |
| ifcfg | bsdsocket | sm named port, fn 0x81d60 | UNKNOWN (INFERRED 0x83f00, SOURCE-REPORTED) | 25 cmds (SOURCE-REPORTED) |
| sfdnsres | bsdsocket | sm named port, fn 0xb16a0 | UNKNOWN (INFERRED 0xb2410, SOURCE-REPORTED) | 22 cmds (SOURCE-REPORTED) |
| dns:priv | bsdsocket | sm named port, fn 0xb1700 | UNKNOWN (INFERRED 0xb50b0, SOURCE-REPORTED) | 6 cmds (SOURCE-REPORTED) |
| nsd:u, nsd:a | bsdsocket | sm named port, shared fn 0xe6c80 (ADRs 0xe6c9c / 0xe6cb0) | shared (INFERRED 0xe8e70, SOURCE-REPORTED) | 26 cmds (SOURCE-REPORTED) |
| nifm:a, nifm:s, nifm:u | nifm | sm named ports, registration helper 0x30df0 | PM1 0x32550; PM2 0x81e50; PM3 0x82320; PM4 0x878b0; PM5 0x88050 | PMs with 6 SFCI sites; vtable 0x1141e8 etc. (VERIFIED) |
| ns:web, ns:sweb | ns | sm named ports (name xrefs per prior report) | 0x17e4dc (prologue 0x17e4f8 / 0x17e508 / switch 0x17e5f8; handler 0x17e658, 0x17e70c) | 11 cmds 0x1f34..0x1f3f (VERIFIED switch) |
| ns:vm | ns | sm named port | 0x17d9d4 | 6 cmds (SOURCE-REPORTED) |
| ssl, ssl:s | ssl | sm named ports | 0x1f230 (prologue 0x1f248 / 0x1f258 / switch 0x1f340) | 5 cmds 0..4 (VERIFIED switch) |
| set, set:sys | settings | sm named ports | 6 SFCI PM sites verified; entries SOURCE-REPORTED | larger set (SOURCE-REPORTED) |
| ldn:m | ldn | sm named port | ldn PMs not audited here | UNKNOWN |
| lp2p:app, lp2p:sys | ldn | sm named ports (factory vtable 0xf01e8, SOURCE-REPORTED) | 0x927a0, 0x92ce0, 0x93a30 (prologues VERIFIED) | 24 cmds (SOURCE-REPORTED) |
| lp2p:m | ldn | sm named port (factory vtable 0xf0200, SOURCE-REPORTED) | 0x94d70, 0x95090 (prologues VERIFIED) | 4 cmds (SOURCE-REPORTED) |

Descriptor formats: all services use HIPC RequestWithContext (type 6) carrying a CMIF SFCI header (magic `0x49434653`, command id at `+8`, optionally a request-context handle) and, where needed, a client-built pointer+size pair. The common framework pattern is the request-context vtable, fully decoded for ldn only (`ctx` vtable `0xe9d60`: `+0x00` descriptor/size validate `0x22b40`/`0x22e10`, `+0x08` handle resolve `0x22e30`, `+0x10` extract `{ptr,len}` `0x231a0`, `+0x28`/`+0x48` reply buffer alloc `0x232e0`, `+0x30` finalize output `0x233c0`, `+0x38`/`+0x40` handle map `0x234a0`/`0x23590`) (SOURCE-REPORTED, `LP2P_REMAINING_COMMANDS_WIRELESS.md`). For other services the same vtable slot usage is observed (e.g. fsp-srv cmd 1 calls `ctx[+0x08]` at `0x5864`; bsdsocket extracts `ptr,len` through `ctx[+0x10]`; nifm reads buffers through `ctx[+0x28]`/`[+0x48]`), but the vtable bodies themselves are not decoded.

## Caller identity and authorization matrix

Every in-scope service name appears below (26 rows). Columns: ACL = systemWeb / openWeb NPDM token presence, from the 23.6.0 NPDMs (VERIFIED token presence, not structured ACL). Session max = `w2`/`w3` value at the registration call site (VERIFIED). Identity = where the server can know who called. Priv check = any per-command ProgramId/capability check decoded. Binding = name→PM link.

| Service | Client ACL (sysWeb/openWeb) | Max sessions | Registration evidence | Caller identity binding | Per-command privilege check | Name→PM binding |
|---|---|---|---|---|---|---|
| fsp-srv | Y / Y | 59 (0x3b) | 0x37c8-0x37d0, port 0, `bl 0x1c5b40` (VERIFIED) | Accepts caller u64 PID in `0x5850` (VERIFIED); no caller-PID compare in handler | None decoded | VERIFIED (port 0 → 0x5580) |
| fsp-pr | N / N | 1 | 0x37f8-0x3800, port 1 (VERIFIED) | UNKNOWN | None decoded (cmd 2 raw args not parsed in dispatcher) | VERIFIED |
| fsp-ldr | N / N | 1 | 0x3d50-0x3d5c, port 2 (VERIFIED) | UNKNOWN | None decoded | VERIFIED |
| bsd:u | N / N | 15 (0xf) | 0x70fa8-0x70fb0, helper 0xcf600 w1=0 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (report-HIGH; vtable 0x1738c8 local) |
| bsd:a | Y / Y | 23 (0x17) | 0x71010-0x71018, helper 0xcf600 w1=1 (VERIFIED) | UNKNOWN | None decoded (3 audited cmds) | INFERRED (report-HIGH; PM 0x71e60) |
| bsd:s | N / N | 126 (0x7e) | 0x779c0-0x779c8, helper 0xcf600 w1=0 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED; vtable 0x173ad0 links to 0x71e60 (VERIFIED link) |
| bsd:nu | N / N | UNKNOWN | No registration in main (VERIFIED absence); NPDM host token only | UNKNOWN | UNKNOWN | UNKNOWN |
| ifcfg | N / N | 4 | 0x81da4-0x81dac, helper 0xcf660 w3=4 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (report-HIGH → 0x83f00) |
| sfdnsres | Y / Y | 8 | 0xb16ec-0xb16f0, helper 0xcf660 w3=8 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (report-HIGH → 0xb2410) |
| dns:priv | N / N | 1 | 0xb1750-0xb1754, helper 0xcf660 w3=1 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (report-HIGH → 0xb50b0) |
| nsd:u | Y / Y | UNKNOWN | Shared fn 0xe6c80 (0xe6c9c), helper 0xa92f0 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (source report-HIGH; shared PM 0xe8e70) |
| nsd:a | N / N | UNKNOWN | Shared fn 0xe6c80 (0xe6cb0) (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (shared 0xe8e70; `0xd1560` unbound) |
| nifm:a | N / N | 2 | 0x80b44 / 0x80b64, helper 0x30df0 w3=2 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED (factory → PM1 vtable 0x114100, local) |
| nifm:s | Y / Y | 21 (0x15) | 0x80ba0 / 0x80bbc, helper 0x30df0 w3=0x15 (VERIFIED) | UNKNOWN | None decoded (3 handlers: only `>=0x10`) | INFERRED |
| nifm:u | N / N | 5 | 0x80bf4 / 0x80c10, helper 0x30df0 w3=5 (VERIFIED) | UNKNOWN | UNKNOWN | INFERRED |
| ns:web | N / Y | UNKNOWN | Name xref 0x178bd4 → helper 0x17e478 (SOURCE-REPORTED) | UNKNOWN | None decoded (handler 0x17e658: only `>=0x10`) | Name join SOURCE-REPORTED; PM/switch VERIFIED |
| ns:sweb | Y / N | UNKNOWN | Name xref 0x178c8c → helper 0x17e478 (SOURCE-REPORTED) | UNKNOWN | Same handlers as ns:web | Name join SOURCE-REPORTED; PM/switch VERIFIED |
| ns:vm | Y / Y | UNKNOWN | Name xref 0x178b1c → helper 0x17d970 (SOURCE-REPORTED) | UNKNOWN | UNKNOWN | SOURCE-REPORTED VERIFIED |
| ssl | Y / Y | UNKNOWN | String 0x27212a → init 0x10e6a4 (SOURCE-REPORTED) | UNKNOWN | UNKNOWN | Switch VERIFIED; name join INFERRED |
| ssl:s | N / N | UNKNOWN | Same title as ssl; name join SOURCE-REPORTED INFERRED | UNKNOWN | UNKNOWN | UNKNOWN |
| set | Y / Y | UNKNOWN | Not decoded in this task | UNKNOWN | UNKNOWN | UNKNOWN |
| set:sys | Y / Y | UNKNOWN | Not decoded in this task | UNKNOWN | UNKNOWN | UNKNOWN |
| ldn:m | Y / Y | UNKNOWN | Not decoded in this task | UNKNOWN | UNKNOWN | UNKNOWN |
| lp2p:app | N / N | UNKNOWN | Factory vtable 0xf01e8 (SOURCE-REPORTED) | UNKNOWN | `ctx[0x00]` structural check only (SOURCE-REPORTED) | INFERRED; PM prologues VERIFIED |
| lp2p:sys | N / N | UNKNOWN | Factory vtable 0xf01e8 (SOURCE-REPORTED) | UNKNOWN | Same as lp2p:app | INFERRED; PM prologues VERIFIED |
| lp2p:m | Y / Y | UNKNOWN | Factory vtable 0xf0200 (SOURCE-REPORTED) | UNKNOWN | `ctx[0x00]` structural check only (SOURCE-REPORTED) | INFERRED; PM prologues VERIFIED |

Reading of this matrix:

- **Where ACL grants exist (VERIFIED as token presence):** web applets hold only `fsp-srv, bsd:a, sfdnsres, nsd:u, nifm:s, ns:sweb/ns:web, ns:vm, ssl, set, set:sys, ldn:m, lp2p:m`. They do **not** hold `fsp-pr`, `fsp-ldr`, `bsd:u/s/nu`, `ifcfg`, `dns:priv`, `nsd:a`, `nifm:a/u`, `ssl:s`, `lp2p:app/sys` (all N). So the fsp-pr/fsp-ldr ports (1 session each) and dns:priv (1 session) are closed to the web applets at the ACL layer.
- **Caller identity binding is UNKNOWN for every service.** HIPC passes client PID to the server framework, but no decoded handler in any service reads the caller PID or compares it with a required value. Authorization is therefore structural (header, magic, command index) at the level of code decoded so far.
- **Where checks are shown as absent** (e.g. ns:web handler 0x17e658, nifm handlers, fs `SetCurrentProcess`), this only means the handler does not compare the caller PID; it does not show the kernel or the service manager rejects a call, and it does not show the handler performs a dangerous action either.

## Descriptor and buffer-handling matrix

Every in-scope service name appears below (26 rows). Columns follow the required comparison: descriptor source/shape, direction/permission, length validation, count validation, copy behaviour, handle use, error codes. Status is VERIFIED / SOURCE-REPORTED / INFERRED / UNKNOWN as before.

| Service | Audited cmds | Header checks | Raw min | Descriptor source / shape | Length validation | Count validation | Copy behaviour | Handles | Error codes |
|---|---|---|---|---|---|---|---|---|---|
| fsp-srv | 1, 11, 51 | `>=0x10` + SFCI + range (0x5580) | cmd1 `>=8` (0x5838); cmd11 `>=4` (0x6380); cmd51 `>=0x48` (0x8c68) (VERIFIED) | cmd11 request-context path buffer 0x63b4-0x63c0 (VERIFIED); cmd1/51 raw | min only, no max decoded; cmd51 field checks 0x8cb4/0x8cbc | no count field in audited cmds | cmd11 stages path buffer; cmd1/51 scalars/struct | none in audited cmds | 0x1940a, 0x1a60a, 0x1ba0a, 0x100ce0a |
| fsp-pr | 0, 1, 2 | `>=0x10` + SFCI + range (0x25850) | cmd0 `>=0x28` (0x25a68); cmd1 `>=8`; cmd2 none decoded (SOURCE-REPORTED) | map-alias buffers cmd0 (SOURCE-REPORTED) | cmd0/1 guards only | UNKNOWN | UNKNOWN | none observed | 0x1ba0a |
| fsp-ldr | 0, 1, 2 | `>=0x10` + SFCI + cmd (0x25110) | cmd0 `>=0x10` (0x253e4); cmd1 `>=8` (0x251d0); cmd2 none (SOURCE-REPORTED) | cmd0 path buffer 0x25420-0x2542c (SOURCE-REPORTED) | cmd0/1 guards | UNKNOWN | cmd0 stages path buffer | returns IFileSystem subobject; handle map UNKNOWN | 0x1a60a, 0x1ba0a |
| bsd:u | UNKNOWN | 9 SFCI sites across bsdsocket (VERIFIED); per-PM shape verified for 0x71e60 only | UNKNOWN | request-context vtable (UNDECODED) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| bsd:a | 0x15, 0x1d, 0x1e (PM 0x71e60) | `>=0x10` (0x71e78) + SFCI (0x71e88) + halfword table `<=0xc9` (VERIFIED prologue) | 0x15 `>=0xc` (0x74c50); 0x1d `>=0x20` (0x759d4); 0x1e `>=0xc` (0x75ba0) (SOURCE-REPORTED) | ctx vtable `+0x10` → `{ptr,len}` stack pair (SOURCE-REPORTED; ctx slot VERIFIED for ldn) | len==0 not rejected; first-byte read at 0x6b868/0x6bee0 before len/count check (SOURCE-REPORTED) | outer `count*0x38` alloc before validation (0x6b838/0x6bea4); sinks cap 1..32; parser 0x400 cap only in 0x1d; helper 0x68860 caps `<=0x400` both (SOURCE-REPORTED) | bounded parse/writeback | none observed | 0x1940a, 0x1a60a, 0x1ba0a, 0x100ce0a, -1 (errno 0x16) |
| bsd:s | UNKNOWN | uses PM 0x71e60 via vtable 0x173ad0 (VERIFIED) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | same family as 0x71e60 |
| bsd:nu | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| ifcfg | UNKNOWN | group switch (9 SFCI sites VERIFIED) | UNKNOWN | request-context vtable | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| sfdnsres | UNKNOWN | group switch | UNKNOWN | request-context vtable | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| dns:priv | UNKNOWN | group switch | UNKNOWN | request-context vtable | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| nsd:u | UNKNOWN | group switch | UNKNOWN | request-context vtable | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| nsd:a | UNKNOWN | group switch | UNKNOWN | request-context vtable | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| nifm:a | UNKNOWN (3 handlers across PM1/PM4/PM5 audited in source report) | `>=0x10` (0x32568) + SFCI (0x32578) + switch range (VERIFIED prologue) | buffer `>=0x10` after vtable read (SOURCE-REPORTED) | ctx vtable `+0x28`/`+0x48` | `0x10` min after vtable call | UNKNOWN | no copy beyond 0x10 decoded | none observed | 0x1940a, 0x1a60a, 0x1ba0a |
| nifm:s | same | same | same | same | same | UNKNOWN | same | none observed | same |
| nifm:u | same | same | same | same | same | UNKNOWN | same | none observed | same |
| ns:web | 11 (0x1f34..0x1f3f) | `>=0x10` (0x17e4f8) + SFCI (0x17e508) + byte-table switch (0x17e5f8) (VERIFIED) | handler 0x17e658 `>=0x10` at 0x17e70c (VERIFIED) | request-context vtable (UNDECODED) | `>=0x10` min; vtable bounds UNKNOWN | UNKNOWN | no copy beyond 0x10 decoded | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| ns:sweb | same 11 | same | same | same | same | UNKNOWN | same | UNKNOWN | same |
| ns:vm | 6 | `>=0x10` + SFCI + compare switch (SOURCE-REPORTED) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1ba0a |
| ssl | 0..4 | `>=0x10` (0x1f248) + SFCI (0x1f258) + switch (0x1f340) (VERIFIED) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | 0x1940a, 0x1a60a, 0x1ba0a |
| ssl:s | UNKNOWN | same title | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| set | UNKNOWN | 6 SFCI sites VERIFIED | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| set:sys | UNKNOWN | 6 SFCI sites VERIFIED | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| ldn:m | UNKNOWN | ldn PMs not audited | UNKNOWN | request-context vtable (ldn decode) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| lp2p:app | 24 | `>=0x10` + SFCI verified for 5 PMs (e.g. 0x927b8/0x927c8) | 6 cmds with raw min (0x10, 8, 0x14, 4, 6, 0x10); others ctx check only (SOURCE-REPORTED) | ctx vtable 0xe9d60 `+0x10` extract `{ptr,len}` | **5 paths with no client buffer bound**: 0x92ce0 cmds 0x200/0x300; 0x93a30 cmds 0x120/0x128/0x138 (SOURCE-REPORTED) | none for client buffers in those paths | fixed 0x200/0x100 copy into client buffer without client length (SOURCE-REPORTED) | ctx `+0x08` resolve (cmds 0x927a0 0x00/0x08, 0x94d70 0x00); `+0x38`/`+0x40` map | 0x1940a, 0x1a60a, 0x1ba0a, 0x1ce0a, 0x5a, 0x16 |
| lp2p:sys | same 24 | same | same | same | same as lp2p:app | same | same | same | same |
| lp2p:m | 4 | 5 PMs verified | same 6 raw-min cmds not all in lp2p:m | same | no missing-bound path among its 4 cmds (SOURCE-REPORTED) | same | same | same | same |

Exact TSV of both matrices: `IPC_CROSS_SERVICE_AUTH_MATRIX.tsv` (26 data rows) and `IPC_CROSS_SERVICE_DESCRIPTOR_MATRIX.tsv` (26 data rows), both generated by `tools/ipc_cross_service_audit.py`.

## Cross-service inconsistency analysis

The common contract (HIPC type-6 + CMIF + the three header checks + the request-context vtable) is **consistent across services at the dispatcher level**. Differences exist below it and in what is known about it.

1. **Header check is uniform; length check is not.** Every SFCI site has the `>=0x10` check (101/101 VERIFIED). Below the header, checks vary widely: FS cmd 51 requires `0x48`, FS cmd 0 requires `0x28`, bsdsocket 0x1d requires `0x20`, while lp2p's 5 paths have **no** client-buffer length check (SOURCE-REPORTED), and several FS commands (fsp-pr cmd 2, fsp-ldr cmd 2) have no min-length check in the dispatcher (SOURCE-REPORTED). So the common contract stops at the header.
2. **Session caps vary per service name by design, not by a shared rule:** bsd:u 15, bsd:a 23, bsd:s 126, ifcfg 4, sfdnsres 8, dns:priv 1; nifm 2/21/5; FS 59/1/1; nsd:u/nsd:a share one registration function and helper but the caps are UNKNOWN (VERIFIED values from registration instructions; bsd values share helper 0xcf600 with different `w1`/`w2`).
3. **Descriptor source is uniform in kind (request-context vtable → `{ptr,len}` pair) but implemented implicitly for bsdsocket/nifm/FS/NS/ssl** and explicitly for ldn. Only ldn has the vtable slots decoded to their functions. Every statement of the form "the handler checks the descriptor length" for the other services therefore depends on the still-undecoded vtable bodies. This is the main reconciliation gap.
4. **Count handling is only decoded for bsdsocket.** There, the outer `count*0x38` allocation happens before validation (0x6b838/0x6bea4) and the parser 0x400 cap exists in cmd 0x1d (0x6b8f0/0x6ba20) but not 0x1e; however the consumer helper 0x68860 caps `<=0x400` for both, and sinks cap 1..32 (SOURCE-REPORTED by the BSD task, not re-disassembled here). No other service shows a count field; so no cross-service count comparison is possible from decoded code.
5. **Zero-length descriptor handling differs:** bsdsocket does not reject `len==0` and reads the first descriptor byte at 0x6b868/0x6bee0 before the count/length check (SOURCE-REPORTED), while ldn's structural validate (0x22b40) is not shown to have this behaviour and the other services are UNKNOWN. This is a real inconsistency in the decoded contract; the downstream bound limits its severity.
6. **Error-code taxonomy is shared in part:** SFCI errors 0x1940a (short header), 0x1a60a (bad magic), 0x1ba0a (unknown cmd), 0x100ce0a (short raw) appear in FS/bsdsocket/nifm/NS/ssl; ldn adds 0x1940a/0x1ce0a/0x5a, lp2p also returns 0x16; no service shows a distinct "caller not allowed" error code, which is consistent with the absence of per-command caller authorization found in decoded handlers.
7. **Caller identity is not bound in any decoded handler; FS `SetCurrentProcess` is the only identity-accepting command.** The same command name appears in fsp-pr (cmd 2, handler 0x25bd0) and fsp-ldr (cmd 2); both are ACL-closed to the web applets (N/N), unlike fsp-srv (Y/Y). If the pattern is a bug it is concentrated where the applet ACL reaches, i.e. fsp-srv; if it is a designed kernel-scoped call, all three are clean. The code needed to decide (`0x9bff0`, `0xa1800`, and the downstream use in fsp-srv cmd 2/200/203) is not decoded.
8. **Handle use is seen only in ldn (ctx `+0x08`/`+0x38`/`+0x40`), fsp-ldr cmd 0 (returns IFileSystem) and NS/ssl outputs reported as handles** — i.e. handle-capable commands are concentrated in FS/NS/ldn; bsdsocket/nifm/ssl audited commands show no handle transfer. Cross-service handle-lifetime comparability is therefore limited.

## Confused-deputy analysis

No cross-service deputy chain is proven. The candidate and the negative results follow.

### Candidate A — fsp-srv `SetCurrentProcess` (cmd 1) → FS internal state (intra-service, not cross-service)

Forwarding chain, as verified:

1. A client with `fsp-srv` access sends cmd 1 with an 8-byte raw payload. Handler `0x57e0`: min raw `>=8` (`0x5838`), loads caller u64 at `0x5854` (`ldr x8,[x9]`), stores it at `[x29,#-8]` (`0x5858`), calls `ctx[+0x08]` (`0x5864`), then loads the service object vtable slot `+0x20` (`0x5878`) and calls it with the caller value in `x1` (`0x5874`, `0x587c`). VERIFIED.
2. The slot resolves to `0x85020` (`add x0,x0,#8; b 0x9be90`), object vtable `0x24e428 + 0x20` (VERIFIED).
3. `0x9be90` calls `0x9bff0` (map lookup by PID, `bl 0x9bff0` at `0x9bed4`) and `0x1ed0` (`bl 0x1ed0` at `0x9beec`), stores the caller value at `[x19+0x28]` (`0x9befc`) and sets state at `[x19+0x30]` (`0x9bf00`/`0x9bf04`). VERIFIED instructions; callee internals UNKNOWN.
4. No instruction in `0x57e0..0x58fc` (288 bytes) compares the client u64 against a caller PID register, and `0x9be90` contains no such compare (VERIFIED in the scanned range).

Conclusion: a caller can set the service object's current-PID field to an arbitrary value. **Attacker control** is static only: the IC sequence exists, and the ACL allows the web applets `fsp-srv` (VERIFIED token). A client builder for cmd 1 was recorded in the prior matrix for systemWeb (`0x1d5620`, wrapper `0x1d4f90`, `w3=1`, `w2=0x301`) (SOURCE-REPORTED; not re-verified here), but its 1-arg-pair `0x301` shape does not match a plain 8-byte PID — what it sends is UNKNOWN. **Reachable unsafe use** is NOT shown: the commands that read the stored PID (cmd 2 OpenDataFileSystemByCurrentProcess, cmd 200 OpenDataStorageByCurrentProcess, cmd 203 OpenPatchDataStorageByCurrentProcess) and the lookup `0x9bff0` are not decoded; whether `0x9bff0` requires the PID to be the caller's own process, or whether a subsequent command re-checks the caller, is UNKNOWN. **Consequence** is therefore UNKNOWN. No vulnerability claim.

This is **not** a cross-service forwarding chain: the data stays inside fsp-srv (`0x57e0` → `0x9be90`). Whether the stored PID is later used to open another process's savedata/system-save filesystem is the open question and belongs to the FS dispatch audit.

### Candidate B — lp2p handler copies into a client-provided buffer without client length (ldn)

- Forwarding: client → `lp2p:app`/`lp2p:sys` handler (ldn PM `0x92ce0` cmds `0x200`/`0x300`; `0x93a30` cmds `0x120`/`0x128`/`0x138`) → fixed-size copy of 0x200/0x100 bytes into the client buffer extracted via ctx `+0x10` `{ptr,len}` (SOURCE-REPORTED, `LP2P_REMAINING_COMMANDS_WIRELESS.md`; not re-disassembled here).
- Attacker control: `lp2p:m` is in both applet ACLs (VERIFIED token); `lp2p:app` and `lp2p:sys` are not (N/N). Which commands each service exposes is per the source report (lp2p:app/sys carry the 5 paths; lp2p:m's 4 cmds do not).
- Reachable unsafe use: depends on whether the ctx `+0x10` extraction already clamps the client buffer to the descriptor length; the ldn vtable body `0x231a0` was not re-decoded here. If it does not clamp, the handler writes past the client's buffer. UNKNOWN.
- Consequence: would be an out-of-bounds write into the client's own mapped memory; impact on the client is UNKNOWN (it's the caller's buffer). Not a deputy flow to a higher-privileged service; **no cross-service chain**.
- Status: candidate check gap. Needs local re-disassembly of `0x92ce0`/`0x93a30` and `0x231a0`.

### Negative results (no chain found)

- **ns:web / ns:sweb** (ns, 11 cmds): handler `0x17e658` checks only `len>=0x10` at `0x17e70c` (VERIFIED). No call into another service in the audited handler; the output object/handle mapping was not decoded. No chain.
- **nifm (a/s/u)**: 3 handlers audited in source report, `len>=0x10` checks and ctx `+0x28`/`+0x48`; nifm itself holds client tokens `fsp-srv, bsd:nu, bsd:s, ifcfg, sfdnsres, nsd:u, ssl:s, set, set:sys` (VERIFIED token presence in nifm NPDM). A nifm→other-service forwarding chain therefore has a path in principle, but no nifm command was decoded that passes client data to those services. Not proven; UNKNOWN.
- **ssl**: 5 cmds, only header checks verified; no forwarding decoded. No chain.
- **bsdsocket (bsd:a)**: the 3 audited handlers pass the client `{ptr,len}` to internal socket/parser routines, not to another IPC service. No chain.
- **FS fsp-pr / fsp-ldr**: ACL-closed to the web applets (N/N); per-command privilege checks not decoded; no forwarding to another service decoded. No chain.
- **SystemWeb/openWeb as clients**: both hold `fsp-srv, bsd:a, sfdnsres, nsd:u, nifm:s, ns:web/sweb, ns:vm, ssl, set, set:sys, ldn:m, lp2p:m`. Any of these is a potential deputy entry point, but no handler in any of them was shown to relay client-supplied input to a more privileged service. Speculation only, not a finding.

## Handle and session lifetime analysis

What is VERIFIED:

- **Session creation.** Every named service registers with a max-session value passed to the service-manager registration call (helper `0xcf600`/`0xcf660` for bsdsocket; `0x30df0` for nifm; `0x1c5b40` for FS; values in the auth matrix). Sessions beyond the cap are rejected by the kernel/sm layer, not by handler code.
- **Per-session state.** FS port 0 object vtable is `0x24e428` (from constructor `0x84d40`). `0x9be90` stores the current-PID at `[x19+0x28]` and the state byte at `[x19+0x30]`, i.e. per-session state lives in the object, not in globals. Whether an object is per-session or shared across sessions was not decoded; the 59-session cap suggests per-session objects with a shared backing service.
- **Result classification in bsdsocket.** `0x75a60` and `0x75c20` classify the result (error mapping to 0x16 etc.) — they are not length checks (SOURCE-REPORTED by the BSD task; used here to resolve the earlier misreading).
- **Handle map slots.** ldn ctx vtable `+0x08` (resolve, `0x22e30`), `+0x38` (`0x234a0`) and `+0x40` (`0x23590`) (map) are used by commands `0x927a0` cmd `0x00`/`0x08` and `0x94d70` cmd `0x00` (SOURCE-REPORTED). fsp-ldr cmd 0 returns an IFileSystem subobject, so its handle must be mapped through the framework (UNKNOWN where). NS/ssl output handles were reported (SOURCE-REPORTED, not re-decoded).
- **Async completion.** No handler in scope was seen to retain a client pointer for later use. Bsdsocket runs synchronously inside the handler; ldn's receive thread inserts nodes into an internal queue, and handler `0x608` copies out synchronously with a `min(bound, fixed size)` (SOURCE-REPORTED). Whether any service defers a reply after the client closes the session is UNKNOWN; no deferred-reply code was audited.

What is UNKNOWN:

- Service object destructors and session teardown paths (vtable slot not decoded for FS/nifm/bsdsocket/ns/ssl/settings). The ldn context object destructor and the bsdsocket session-close cleanup were not decoded.
- Whether a closed session's per-session object can still be referenced by a concurrent command (no lifetime defect is shown; no check was possible without the teardown code).
- Whether a handle returned by a service is validated against the session that created it on later calls (framework-level, undecoded).

No use-after-free, double-close, or lifetime defect is claimed.

## Ranked candidate vulnerabilities or exact closure reasoning

| Rank | Item | Attacker control | Reachable unsafe use | Consequence | Status |
|---|---|---|---|---|---|
| 1 | lp2p (ldn) 5 handler paths copy fixed 0x200/0x100 bytes into client buffer without client length (0x92ce0 cmds 0x200/0x300; 0x93a30 cmds 0x120/0x128/0x138) | `lp2p:m` in web applet ACL (VERIFIED token); `lp2p:app/sys` not in applet ACL; specific commands per report | Not shown: depends on ctx `0x231a0` clamp, not decoded | If unclamped: OOB write into the caller's own buffer; service impact UNKNOWN | **Candidate check gap** (SOURCE-REPORTED) |
| 2 | fsp-srv `SetCurrentProcess` accepts arbitrary caller PID with no session binding in handler; later commands may use it (cmd 2/200/203) | `fsp-srv` ACL allows web applets (VERIFIED); channel exists; client builder 0x1d5620 recorded for systemWeb (SOURCE-REPORTED, wire content UNKNOWN) | Not shown: callee 0x9bff0/0xa1800 and downstream handlers undecoded | If a later command uses the stored PID without checking, a caller could open another process's FS objects; UNKNOWN | **Candidate, unproven** |
| 3 | bsdsocket count parser: `count*0x38` alloc before validation (0x6b838/0x6bea4); 0x1e lacks the parser 0x400 cap; zero descriptor len reads first byte before check (0x6b868/0x6bee0) | Client must reach bsd:a cmd 0x1d/0x1e (ACL Y/Y); no client builder found | Downstream sinks cap 1..32; helper 0x68860 caps `<=0x400` for both; kernel iovec copy limited | No consequence shown; resource exhaustion on the pre-validation alloc only possible if the allocation is attempted before size limits (UNKNOWN) | **Closed as no vulnerability; parser gap noted** (SOURCE-REPORTED) |
| 4 | fsp-srv cmd 11 path buffer descriptor (client builder 0x1d6b20, 1 arg pair; handler 0x6320, `len>=4` at 0x6380, path buffer fields 0x63b4-0x63c0) | Client ACL Y/Y; builder recorded | Both sides verified; no missing bound decoded | Exact HIPC wire descriptor type/alignment not decoded, but the server checks the raw length and stages a fixed-size buffer | **Closed at descriptor level; wire layout UNKNOWN** |
| 5 | fsp-pr cmd 2 / fsp-ldr cmd 2 `SetCurrentProcess` (same pattern as fsp-srv) | ACL N/N (web applets excluded) | Not decoded | Closed to the web applets; privilege proof requires the ACL to be correct (token presence only) | **Closed for web-applet reachability; code UNKNOWN** |
| 6 | fsp-srv header checks (length, SFCI, dispatcher) | — | All verified (cmd 1/11/51 min checks, dispatcher 0x5580) | No defect found | **Closed** |
| 7 | "HIPC header is 16 bytes" claim | — | Refuted: header is 8 bytes; 0x10 is the SFCI offset | No defect | **Closed (refuted)** |
| 8 | "bsdsocket message count/iovec load is `ldr w`" / "encrypted CRT string" / value-7 class | — | Refuted/corrected in prior reports | No defect | **Closed (refuted)** |
| 9 | "fsp-srv has no server binary" | — | Refuted: FS.kip1 is in Package2 and is reproduced in memory (hash in Evidence) | No defect | **Closed (refuted)** |
| 10 | "nsd:u / nsd:a served by separate PM 0xd1560" | — | Refuted: shared registration 0xe6c80, shared PM 0xe8e70; `0xd1560` unbound | No defect | **Closed (refuted)** |

No item above has all three of attacker control, reachable unsafe use, and consequence proven. Therefore no vulnerability is claimed.

## Corrections to earlier reports

Direct contradictions found and their resolution (this report's position is the resolution):

1. **`IPC_NIFM_DISPATCH.md` — handler and string addresses +0x100 off.** The report's own correction note says "subtract 0x100 from all handler addresses" but the body tables still hold the high values. Resolved: string addresses `0xe55a7/0xe55ae/0xe55b5` (VERIFIED); registration call addresses `0x80b44/0x80ba0/0x80bf4` (VERIFIED); PM2 entry `0x81e50` (VERIFIED, `0x81e78` is its SFCI site); the `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` address column is the correct one. The report's "PM4 cmd 2 → default" line is wrong: PM4 has 6 commands including cmd 2 (matrix/local switch).
2. **`IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` rows 9, 11, 12, 13 (bsdsocket entries) — "descriptor: 1 via 0x6b20"-style text and protocol numbers.** Some body cells were placeholders. Resolved by `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` (9/13 rows survive; 0 full descriptor layouts) and by the local verification in this task: only cmd 11 (FS) and fsp-ldr cmd 0 have a decoded path-buffer descriptor; bsdsocket descriptor use is the ctx vtable `+0x10` pair, not a directly-coded pointer.
3. **`IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` / `BSDSOCKET_RETAIL_REACHABILITY.md` — binding and address corrections.** `nsd:a -> 0xd1560` is refuted: `nsd:u` and `nsd:a` share registration function `0xe6c80` (ADRs `0xe6c9c`/`0xe6cb0`) and helper `0xa92f0`; the `0xd1560` object is unbound. The report's corrected address column (ADRs `0x71010`, `0xa84f0`, `0xb2420`, `0xe8e70`, `0x9f7a4`, `0xa92f0`, `0xe6c80`) is the one to use.
4. **`BSDSOCKET_HANDLER_INPUT_AUDIT.md` — input offsets / intensity.** The report's table text was in places off by a constant (e.g. `ldrsw` vs `ldr w`). `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` already corrected: the iovec payload length is loaded signed-extended (`ldrsw`) and capped `<=0x400` inside helper `0x68860` for both cmd `0x1e` and `0x1d`; the missing parser 0x400 cap in `0x1e` is a parser-side gap only, not an end-to-end missing bound. Resolved: keep the parser-gap finding, drop the "no end-to-end bound" implication.
5. **`BSDSOCKET_RETAIL_REACHABILITY.md` — size/hash inconsistency.** Local file 37,820 B `f0ed5f09…` vs the report's cited external hash 38,148 B `8cc780d9…`. Resolved: the local copy is the provenance baseline in this task; the difference is not explained further (Remaining unknowns).
6. **`IPC_SERVER_DISPATCH_DECODE.md` / `IPC_DISPATCH_AUTH_BOUNDARIES.md` — "fsp-srv has no server binary at any build" (and the matrix R10 "report absent").** Refuted: `FS.kip1` is present in Package2 and reproducible in memory (`fs_kip_from_package2`/`fs_flat_image`, `.pz_tmp/prod_235.keys`), SHA-256 `f4800749…`, 1,379,748 B (VERIFIED by the audit script's identity check). The note that the `IPC_DISPATCH_AUTH_BOUNDARIES.md` report was "missing" is also wrong: it exists in git history (commit `301b9ec`) with SHA-256 `fd07afa7…`.
7. **`IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` C6 (fsp-srv cmd 1 client builder 0x1d5620, 1 arg pair) vs `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` ("server sees raw >= 8 only").** Both can be true: the client builder emits a 1-bit descriptor with a 0x301-size argument pair while the server handler reads an 8-byte raw value; the actual HIPC wire encoding is not decoded, so the pairing stays PARTIAL/UNKNOWN. No new claim.
8. **`LP2P_REMAINING_COMMANDS_WIRELESS.md` — the 0x10 checks in the 5 cmds were reply-buffer checks, not client input checks.** Resolved: those 5 paths lack a client buffer bound; the 0x10 checks elsewhere are the common header/mask checks. This is the source of ranked item 1.
9. **Tomato/keystone class claims from the earlier auth boundaries report (`IPC_DISPATCH_AUTH_BOUNDARIES.md` — "value 7 refuted" etc.):** resolved benign in that report; not re-opened here. Not part of the cross-service contract.
10. **`IPC_NIFM_DISPATCH.md` PM4 command table vs corrected table.** Resolved via the provenance audit's corrected table (0x87b24, 0x87bdc, 0x87a0c, 0x87bc4, 0x87c50, 0x87a6c) and local switch check (`0x879f8 cbz w4,#0x87b24`).

No correction in this report contradicts a locally verified instruction.

## Remaining unknowns

- Request-context vtable bodies for bsdsocket (all PMs except the ldn-shared vtable assumption), nifm, FS, NS, ssl, settings. Without them, descriptor bounds, permission direction, and handle resolve checks of those services are UNKNOWN.
- Per-command caller identity/privilege checks for all services. Only the absence of such checks within the inspected handler ranges is established, not their presence anywhere else.
- FS `SetCurrentProcess`: callee `0x9bff0` (map lookup by PID; allocates 0x120; calls 0xa1800; miss path 0x9c0b8) and `0xa1800`; and handlers for cmd 2/200/203 reading `[x19+0x28]`. Whether the stored PID is checked against the caller or the kernel's process-ID table is the deciding question for ranked item 2.
- ldn ctx vtable `0x231a0` (extract `{ptr,len}`) clamping, and re-disassembly of `0x92ce0`/`0x93a30` handler bodies for the 5 missing-bound paths (ranked item 1). SOURCE-REPORTED only in this task.
- NPDM ACLs parsed as structured ACLs (only service-name token presence verified; host vs client tokens not separated in the token lists printed).
- `bsd:nu` binding and the PM for `sd:u`, `nsd:a` per-name port numbers; PM `0xd1560` object.
- `ssl` vs `ssl:s` PM assignment; `set`/`set:sys` command tables; `ns:vm` descriptor handling.
- Session object lifetime: destructors, session-close cleanup, whether closed-session objects can still be reached by in-flight commands; async/deferred reply paths.
- HIPC wire descriptor layouts (type index/alignment) for the `ptr+size` pair used by client builders; in particular the fsp-srv cmd 1 `0x301` builder shape.
- The local `BSDSOCKET_RETAIL_REACHABILITY.md` hash difference (38,148 vs 37,820 bytes).
- Whether the web applets can actually issue fsp-srv cmd 1 (the client builder 0x1d5620 was recorded, not re-verified here; wire content of its 0x301 argument pair is unknown).

## Evidence and provenance

Everything below was computed in this workspace from the 23.6.0 dump. No external source was used.

Generated artifacts (this task):

| File | Size (bytes) | SHA-256 |
|---|---|---|
| `PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md` | this file | (not self-hashed) |
| `tools/ipc_cross_service_audit.py` | 28,404 | `3fc9b3abe48d6103e4b9acedf17641d98eade86fd870ca8842a888a6c8b9b17e` |
| `IPC_CROSS_SERVICE_AUDIT.log` | 11,297 | `0bb2bbf607b5fcd84c5a593fd77b6b27d6c716a7f279cee1f13c01e5cfdc945c` |
| `IPC_CROSS_SERVICE_AUTH_MATRIX.tsv` | 5,621 | `ed8ac3c04402e15b7aa722e6b767e610dea4308c1a2421db861582a3f5f81190` |
| `IPC_CROSS_SERVICE_DESCRIPTOR_MATRIX.tsv` | 10,782 | `d29fbd9ee97af586a352924397758dc6f61db11ce60c1060e618527a6e4847f4` |

The audit script ran to completion with exit code 0 and every assertion passed (identity hashes, 101 SFCI sites with the 0x10 pre-check, PM prologue/dispatcher instruction operands, registration call operands, FS `SetCurrentProcess` instruction chain, NPDM tokens). The script does not write to firmware paths; it only reads the dump and writes the three workspace files above.

Binary identity used by the script (full SHA-256 in the log):

| Artifact | Path | Size | SHA-256 |
|---|---|---|---|
| ns main | `titles/010000000000001f_ns/.../main` (flat NSO0) | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| ssl main | `titles/0100000000000024_ssl/.../main` | 2,103,370 | `d6b72fa663568e2136806845d22b55aacece3233934d9ca1a012b24ed814d14b` |
| settings main | `titles/0100000000000009_settings/.../main` | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` |
| ldn main | `titles/0100000000000018_ldn/.../main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| nifm main | `titles/010000000000000f_nifm/.../main` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` |
| bsdsocket main | `titles/0100000000000012_bsdsocket/.../main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| FS.kip1 (in-memory) | `fs_kip_from_package2(package2, keys)` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| ns main.npdm | respective `main.npdm` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| systemWeb flat | `.pz_tmp/nifm_acq_work/systemWeb/main.flat.bin` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` |
| openWeb flat | `.pz_tmp/nifm_acq_work/openWeb/main.flat.bin` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` |
| nifm flat | `.pz_tmp/nifm_acq_work/nifm/main.flat.bin` | 653,260 | `c36ba0e9a1d3999bda94ca89435d60be1316b7f7ca542bd2fd2023ba5cd82d33` |
| npdm files (all titles) | main.npdm next to each main | — | full hashes in `IPC_CROSS_SERVICE_AUDIT.log` (`verify_identity`) |

Prior reports used as SOURCE-REPORTED evidence (local copies, SHA-256):

| Report | Size (bytes) | SHA-256 |
|---|---|---|
| `.pz_tmp/task9_inputs/IPC_DISPATCH_AUTH_BOUNDARIES.md` | 35,457 | `fd07afa7fc8efb6d921be3a1bc0a6aff2a06344e84876fccd3866ee795abae8e` |
| `.pz_tmp/task9_inputs/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` |
| `.pz_tmp/task9_inputs/IPC_CLIENT_CALLSITE_SURVEY.md` | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` |
| `.pz_tmp/task9_inputs/PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` | 37,672 | `57e81f07f1c78116a54ff579b5e06cc7409bba3a3a9fee84d341e93b2b13a491` |
| `.pz_tmp/task9_inputs/IPC_NIFM_DISPATCH.md` | 26,805 | `65d6d9ecadb988b1ae4c0eb8310596e7058da5f12b0190c3cde3741c90319632` |
| `.pz_tmp/task9_inputs/history/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | 31,312 | `45a65b4523c71be1145000081a840b9bca3b12e22581513b19d8f91e16eefb3d` |
| `.pz_tmp/task9_inputs/history/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md` | — | `3b7980badd2c64c3dd03431074cb03446869980510f96f1d289b57478b183669` |
| `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | 38,092 | `da6165083177fe87703edad4e25e4f0b300170d0703e5451b5ee1681a8bd731d` |
| `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | — | `69129acea32ca2ed65ac33dc4e6f1534f9d1f1069284dbca9ea19df20ef12a2a` |
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | 34,783 | `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` |
| `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | — | `579f4ac1736b2ae9b8a12e8422e9392ca4a8ccc42b4b2cfa1b191c2150e9eae7` |
| `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | — | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` |
| `BSDSOCKET_RETAIL_REACHABILITY.md` | 37,820 | `f0ed5f09e11f6e7b91092f8a022d4a07b15cead5b740a2fe52ac5c299d048925` |
| `LP2P_REMAINING_COMMANDS_WIRELESS.md` | — | `e96286f9c9e6c3101de80e9d20487c545135973a3dd397b9d598f4bf548c9bb0` |

Prior reports read but not re-hashed in this task: `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` and other `BSDSOCKET_*.md` files (listed in the conversation history); their content is cited only through the reports above.

Scope limits honoured: BSD pre-handler work was not repeated; bsdsocket is used only as a comparison point (3 commands, completed by the prior BSD task). No payload was run. No source/firmware file was modified.

## Self-review

Checked against the original prompt line by line.

| # | Requirement | Result | Evidence |
|---|---|---|---|
| 1 | Inventory in-scope IPC services, transports, dispatchers, descriptor formats | DONE | Inventory section; 26 service names; dispatcher entries VERIFIED; 4 services fully UNKNOWN (set, set:sys, ldn:m, ns:vm partial) |
| 2 | For each service: caller identity, privilege checks, session creation, command authorization | PARTIAL | Auth matrix: session caps/registration VERIFIED for 16 names, UNKNOWN for 10; caller identity UNKNOWN for all; NO per-command privilege check found in any decoded handler |
| 3 | Compare descriptor parsing, buffer mapping, permissions, offset/length, count, copy | PARTIAL | Descriptor matrix; full comparison possible only for FS cmd 1/11/51, bsdsocket 0x15/0x1d/0x1e, nifm 3 handlers, ns:web, ssl header, ldn/lp2p; vtable bodies for the rest UNKNOWN |
| 4 | Identify services that trust caller pointers/handles/lengths/counts/types/identities | PARTIAL | fs fsp-srv cmd 1 trusts caller PID (VERIFIED); identity trust is the only proven trust; pointer/length trust requires undecoded vtable bodies |
| 5 | Confused-deputy flows with full forwarding chain | DONE (negative) | Confused-deputy section: chain A is intra-service and complete, no cross-service chain found; nifm/ssl possibilities listed as UNKNOWN, not claimed |
| 6 | Handle/object lifetime across calls, teardown, async completion | PARTIAL | Handle/session lifetime section: session caps + per-session state + ldn handle slots VERIFIED/REPORTED; destructors/teardown/async UNKNOWN |
| 7 | Compare error handling and partial-failure behaviour | PARTIAL | Error-code column; shared codes 0x1940a/0x1a60a/0x1ba0a/0x100ce0a/0x1ce0a; no "not allowed" code; per-command failure paths not decoded |
| 8 | Rank inconsistencies by reachability and consequence | PARTIAL | Ranked table: 10 items; ranks 1–2 candidates with proof gaps named; ranks 6–10 closed |
| 9 | Reconcile prior reports and resolve contradictory claims | DONE | Corrections section: 10 items each resolved against local evidence or explicitly left PARTIAL |
| 10 | Every in-scope service appears in both matrices | DONE | Auth and descriptor matrices both have 26 rows, same service names; TSVs regenerated with 26 data rows each |
| 11 | Differences from the common contract explicitly identified | DONE | Cross-service inconsistency section, items 1–8 |
| 12 | Caller privilege and reachability proven, not assumed | DONE | ACL evidence is token presence (labelled); reachability gaps labelled INFERRED/UNKNOWN; no "proven reachable" claim beyond ACL token + builder existence |
| 13 | Confused-deputy claims include the full forwarding chain | DONE | Chain A listed step by step with 0x57e0 → 0x84d40/0x24e428+0x20=0x85020 → 0x9be90; missing callee named |
| 14 | No vulnerability without attacker control, reachable unsafe use, consequence | DONE | Verdict and ranked table: no item has all three; every candidate labels the missing piece |
| 15 | Work only on own dump / static only / no payloads | DONE | Script reads local paths only; no execution of firmware code |
| 16 | Cite exact functions, addresses, offsets, evidence files, hashes | DONE | All addresses cited with VERIFIED or SOURCE-REPORTED; hashes in Evidence |
| 17 | Separate confirmed facts, strong inferences, speculation | DONE | Status labels throughout; speculation confined to the nifm/ssl negative-result paragraph |
| 18 | Mark negative results clearly | DONE | Negative results subsection in Confused-deputy; "Closed (refuted)" items in ranked table |
| 19 | Verdict at top | DONE | Verdict section, PARTIAL |
| 20 | Self-review section in the main report | DONE | This section |

Self-verification of cited values (against the binaries and files I analysed):

- SFCI site counts (101 total: ns 61, ssl 6, settings 6, ldn 13, nifm 6, bsdsocket 9) and the 0x10 pre-check: produced by my script from Capstone disassembly; every count printed in `IPC_CROSS_SERVICE_AUDIT.log`. **Verified by me.**
- Registration operands (0x37c8-0x37d0, 0x37f8-0x3800, 0x3d50-0x3d5c, 0x70fa8-0x70fb0, 0x71010-0x71018, 0x779c0-0x779c8, 0x81da4-0x81dac, 0xb16ec-0xb16f0, 0xb1750-0xb1754, 0xe6c80, 0x80b44/0x80ba0/0x80bf4, 0x30df0, 0xcf600, 0xcf660): asserted with expected operands; all PASS in the log. **Verified by me.**
- FS `SetCurrentProcess` instruction chain (0x57f4, 0x5818, 0x5838, 0x5854, 0x5858, 0x5864, 0x5874, 0x5878, 0x587c, 0x85020, 0x85024, 0x9beac, 0x9bed4, 0x9beec, 0x9befc, 0x9bf00, 0x9bf04): asserted; all PASS. The absence of a caller-PID compare within 0x57e0..0x58fc comes from the 288-byte instruction dump in the log. **Verified by me.**
- Prior-report addresses (bsdsocket handlers 0x6b838, 0x6bea4, 0x6b868, 0x6bee0, 0x68860, 0x6b8f0, 0x6ba20; lp2p handlers 0x92ce0, 0x93a30, 0x927a0, 0x94d70; ctx vtable 0xe9d60 / 0x22b40..0x23590; nifm PM4 table; NS/ssl/ldn names): **not re-disassembled by me in this task**; they are cited as SOURCE-REPORTED with the report and hash. Only the prologue/SFCI/registration/switch instructions were re-verified locally.
- Hash values in the Evidence section: computed with `sha256sum`/Python `hashlib` in this task; binary identity also checked by the script (all OK in log).

Honest gaps in this report (cannot be fixed without further disassembly, listed openly):

- Request-context vtable bodies for bsdsocket/nifm/FS/NS/ssl/settings; FS callees 0x9bff0 / 0xa1800 / cmd 2/200/203; ldn 0x231a0 and 0x92ce0/0x93a30 re-disassembly; full NPDM structured ACL parse; session destructors; `bsd:nu`; `0xd1560`; HIPC wire descriptor layouts; ldn:m/set/set:sys/ns:vm command tables.
- Six service names have an entirely UNKNOWN descriptor row (bsd:nu, ssl:s, set, set:sys, ldn:m; ns:vm partial) because no command was decoded for them in any prior report. They still appear in both matrices as required.
- The two candidate items (1 and 2) remain unproven; this report does not claim a defect and does not close them.

Conclusion of self-review: the deliverable satisfies the required structure and acceptance criteria at the level the available decoded evidence allows; the verdict PARTIAL reflects the missing request-context vtable and authorization evidence and matches the evidence shown.
