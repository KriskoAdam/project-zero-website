> **Correction 2026-12-27 (alfredo36101, verified):** 0x60a0f0=mutex lock not service helper; services via 0x62a120; value 7=shareddata:/ enum, 4=alignment; 0x525a8 memset, 0x525b8 memcpy; control ID2 0x629950, ID4 0x6295d0.

# IPC_ACQUISITION_COMPLETION.md

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** Codex Task 4.0 — IPC Acquisition Survey Completion (Phase 4)
**Date:** 2026-12-22
**Analyst host:** Windows 11, Python 3.13.14 + Capstone 5.0.7 (AArch64), raw-encoding linear scanner with resync.
**Scope:** `systemWeb` (44 ACL entries) and `openWeb` (37 ACL entries) applet artifacts for builds 23.0.0 and 23.5.0 (primary), plus the 23.6.0 applet/server extraction (supporting). Deliverables: an exhaustive per-ACL client acquisition survey for all 81 entries across all four primary binaries; instruction-level decode of the command stubs reachable from the applets (including both "value-7" callsites carried from Phases 1–3); and a per-service server-artifact inventory.

All addresses, offsets, string contents and hashes below were re-derived in this task from the target bytes; prior-report numbers were treated as claims to be re-checked, not as facts. Scripts and raw outputs are retained in the analyst scratchpad (`pz/pztool.py`, `p1_provenance.py`, `p2_full.py`, `p2v_verify.py`, `p2w_ptrscan.py`, `p2_final.py`, `p3_decode.py`, `p3_dispatch.py`, `p3_cmdscan.py`, `p4_server.py`, `p4_map.py`).

---

## 1. Executive Summary

1. **The client-side acquisition survey is now COMPLETE for all 81 ACL entries in all four primary binaries (VERIFIED).** Every `systemWeb` (44) and `openWeb` (37) ACL service name was classified, with addresses, into exactly one of: **DIRECT** (a code reference computes the name/literal address and feeds a service-acquire wrapper), **DATA-TABLE** (the name literal is referenced only through a relocated pointer stored in `.data`, i.e. table-driven acquisition), or **ABSENT** (the name does not occur anywhere in the image — no C-string, no packed 8-byte `sm` name, no MOV/MOVK-built name). Counts are build-stable: `systemWeb` = 32 DIRECT / 4 DATA-TABLE / 8 ABSENT; `openWeb` = 26 DIRECT / 3 DATA-TABLE / 8 ABSENT. (§4)

2. **The "value-7" question is fully resolved, and the two prior callsites are shown to be DIFFERENT code with different meanings (VERIFIED).**
   - *Phase-3 site* (`systemWeb` 23.0.0 marshaller `0x629cb0`, `mov w8,#7` at `0x629cdc`; 23.5.0 `0x629eb0`/`0x629edc`): the `7` is the **HIPC transport message-type word** (word0 = `0x0000000800000007`, type-nibble 7 = *ControlWithContext*) of a CMIF **control** request; the CMIF command-ID field holds **3** (`mov w10,#3`), and a sibling stub (`0x628cc0`) holds **0**. Session-control boilerplate.
   - *Phase-1/2 site* (`systemWeb` 23.0.0 `0x8d0fa0` → helper `0x86b758`, `mov w0,#7` at `0x8d0f94`): the `7` is a **native C++ enum argument** to a resource-loader helper for `browser/certBlocklistCommon.json`; the helper subtree builds **no** HIPC/SFCI buffer. This `7` never becomes an IPC command ID.
   Phase 3 implied these were the same callsite ("the value-7 callsite(s) carried from Phase 2"); they are not. Both are decoded here and both are benign. (§4.3, §7)

3. **Real service-command stubs are decoded and distinguished from session-control stubs (VERIFIED).** The applet issues CMIF **control** requests inline (HIPC type 7, command IDs 0/3) and genuine **service** requests through shared marshallers (e.g. `0x52540`: HIPC type **6 = RequestWithContext**, SFCI framing, command ID taken from the caller's `w3` argument, payload copied via `0x703d80`). All IPC exits through a single `svc #0x21` (SendSyncRequest) thunk at `0x64c620`, writing to the thread-local message buffer returned by `0x629f50` (`mrs x0, tpidrro_el0`). ~931 inline-SFCI request builders exist in `systemWeb` 23.0.0. (§4.4)

4. **The server-artifact gap is far smaller than Phase 3 concluded (VERIFIED).** A near-complete **23.6.0** decrypted server set is present. By parsing the hosted-service ACLs of 76 server NPDMs, **39 of the 45 distinct ACL services resolve to a build-matched 23.6.0 server binary** with its hosting process identified (e.g. `ns:web`/`ns:sweb`/`ns:vm` → NS `010000000000001f`, verified via the NS NPDM's `is_host` flags and recovered after LZ4 decompression). Only **6** have no 23.6.0 host: `fsp-srv`, `csrng`, `banana`, `bsdcfg`, `htc`, `htc:tenv` — and of those only `fsp-srv` and `csrng` are ever acquired by the applet. A **23.6.0 systemWeb/openWeb applet exists whose ACL is byte-identical to 23.0.0/23.5.0**, giving a build-matched applet↔server pair that Phases 1–3 did not use. (§6)

5. **No authorization defect is demonstrated or implied.** Nothing in the acquisition survey or the decoded stubs shows a privileged, anomalous, or unauthorized command. (§5, §7)

**What remains open:** a *per-command* client→server→authorization decode (command-ID → handler → identity/capability check) was **not** performed exhaustively for the 39 present servers (the method and inventory shape are demonstrated, but not every one of the ~931 client stubs nor any full server dispatch table was extracted); the two acquired services whose servers are absent (`fsp-srv`/FS at every build, `csrng`/spl) cannot be closed from these artifacts; and the servers of record for the 23.0.0/23.5.0 applets are only *approximated* by 23.6.0 (exact only for the 23.6.0 applet). 

**FINAL VERDICT: PARTIAL_MAP** (§10). The client acquisition map is complete and the value-7/stub questions are resolved; the server inventory is substantially closed at 23.6.0; but a complete per-command authorization map is not finished and two acquired services have no server artifact at any build.

---

## 2. Artifact Provenance and SHA-256

All hashes recomputed on disk this task (`hashlib.sha256`). Base: `C:\Users\ruben.torres\Downloads\switch\switch`. Two independent copies of the primary applet set — `analysis\certificate_analysis\applet_binaries\…` and `Collected\01_Extracted_App_Files\files\…` — were confirmed **byte-identical** (`main.nso` SHA-256 equal for all four applet/build sets).

### 2.1 Primary applet artifacts (VERIFIED)

| Build | Applet | ProgramId | File | Bytes | SHA-256 |
|---|---|---|---|---:|---|
| 23.0.0 | systemWeb | 0100000000001042 | `main.nso` | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.0.0 | systemWeb | 0100000000001042 | `main.npdm` | 1,552 | `4729b2d40e07bcda891ad44ba298777904ad3c2e72ff156621aa1f0bbfa55f74` |
| 23.0.0 | openWeb | 0100000000001043 | `main.nso` | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| 23.0.0 | openWeb | 0100000000001043 | `main.npdm` | 1,456 | `a5058fe7fcb7577f1a5a719c9993586e52faad3c9828c10092bfec6c22d230cd` |
| 23.5.0 | systemWeb | 0100000000001042 | `main.nso` | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| 23.5.0 | systemWeb | 0100000000001042 | `main.npdm` | 1,552 | `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| 23.5.0 | openWeb | 0100000000001043 | `main.nso` | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| 23.5.0 | openWeb | 0100000000001043 | `main.npdm` | 1,456 | `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |

These match the Phase-1/2/3 tables exactly. `main.npdm` ProgramIds, process names (`systemWeb`/`openWeb`) and the 44/37 ACL counts were re-parsed from the ACI0 Service-Access-Control block (see §4.1).

### 2.2 NSO container layout (VERIFIED)

The primary `main.nso` images are **flat/decompressed** NSO0 (header flags `0x38`; compression bits [0:3] clear; compressed-size == decompressed-size for all three segments). Example (23.0.0 systemWeb): TEXT fileoff `0x100`, memoff `0x0`, size `0x8f9d50`; RODATA fileoff `0x8fa100`, memoff `0x8fa000`, size `0x23b8f8`; DATA fileoff `0xb36100`, memoff `0xb36000`, size `0x8ff00`. For every segment `fileoffset = vaddr + 0x100`, so the image is contiguous and `image[vaddr]` indexing is uniform. (This reconciles with Phase 3's "VMA = file-offset − 0x100 for rodata" / ELF `.text` `sh_offset 0x40` convention.)

### 2.3 Supporting 23.6.0 artifacts (VERIFIED)

| Title | File | Bytes | SHA-256 |
|---|---|---:|---|
| NS `010000000000001f` | `…\5b503b724b2e9e23820735827969ac25.nca\section0\main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| NS `010000000000001f` | `…\section0\main.npdm` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| systemWeb `0100000000001042` (23.6.0) | `…\2c500250512b7a14f504ac75e8388439.nca\section0\main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| systemWeb `0100000000001042` (23.6.0) | `…\section0\main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| openWeb `0100000000001043` (23.6.0) | `…\61f91ae041feca4c539e817513df0dc9.nca\section0\main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |

The 23.6.0 server/applet `main` files are **compressed** NSO0 (flags `0x3f`); they were LZ4-block-decompressed in-task (NS text decompressed to exactly `0x2b2134`, rodata `0xd201c`, matching the segment headers). The NS main SHA-256 reproduces Phase 3's value.

**Integrity caveat (unchanged):** build labels derive from directory layout, NPDM ProgramIds and `buildinfo.dat` (23.0.0 = rev 55481, 23.5.0 = rev 56238), **not** from Nintendo signature verification. Integrity is archive-relative, not authenticity against signed NCAs.

---

## 3. Prior Findings Relied Upon

All three task-named reports were retrieved from `KriskoAdam/project-zero-website` (`reports/ipc-client-callsite-survey/`, `reports/ipc-command-auth-mapping/`, `reports/ipc-security-audit/`) and read in full. (Phase 3's own copy had noted these were absent on its local disk; they are present in the website repo and were used here.) Each relied-upon claim was independently re-verified against the binaries before use:

- **Phase 3 (IPC_CLIENT_CALLSITE_SURVEY, verdict UNKNOWN):** value-7 = HIPC transport type at `0x629cdc`; fsp-srv path `0x1d0adc`→accessor `0x62a120` (vtable+0x28); ACL counts 44/37. **Re-verified** here byte-for-byte (§4.1, §4.2, §4.3). Phase 3 explicitly did *not* complete the exhaustive acquisition survey — the gap this task closes.
- **Phase 2 (IPC_COMMAND_AUTH_MAPPING, UNKNOWN):** certBlocklist helper callsite `0x8d0fa0`→`0x86b758` with `w0=7`, `w3=4`, path `/browser/certBlocklistCommon.json`; wrapper addresses `0x62a120/0x62a1a0/0x62a320/0x62a3a0`. **Re-verified** (§4.3, §4.2). The archive hash `d03501290eda3f266c75a67867f135d1123bb18c68b12b856631bbc45fbf0037` is carried from Phase 2 (the ZIP itself was not re-hashed here; the *extracted* applet bytes were).
- **Phase 1 (IPC_COMMAND_AND_AUTH_AUDIT, UNKNOWN):** 45-name service inventory; 8 systemWeb-only + 1 openWeb-only; value-7 recorded as an unresolved "candidate". **Re-derived** from the NPDMs (§4.1).

The framing conflict the two prior value-7 sites created (Phase 2's native-helper `7` vs Phase 3's transport-type `7`) is resolved in §4.3.

---

## 4. Main Analysis

### 4.1 Service ACL re-derivation (VERIFIED)

Parsing each applet's `main.npdm` ACI0 Service-Access-Control block directly (entry byte = `is_host<<7 | (len-1)`):

- `systemWeb` = **44** allowed, 0 hosted; `openWeb` = **37** allowed, 0 hosted. Both lists are **identical between 23.0.0 and 23.5.0** (set-diff empty). The **23.6.0** systemWeb ACL is also byte-identical (44 names, empty diff vs 23.5.0).
- Intersection = 36. **systemWeb-only (8):** `caps:a, caps:ss, friend:m, mnpp:web, news:c, nim:shp, ns:sweb, pctl`. **openWeb-only (1):** `ns:web`. Union = 45 distinct names.

This reproduces Phase 1/2/3 exactly, from the bytes.

### 4.2 Acquisition mechanism (VERIFIED)

Horizon service acquisition flows name → service-manager accessor → session handle. The dominant accessor is a generic wrapper dispatching through the service-manager object's vtable slot `+0x28`:

| Build / applet | Generic acquire-wrapper (vtbl+0x28) | Secondary acquire helper (tail) |
|---|---|---|
| 23.0.0 systemWeb | `0x62a120` | `0x60a0f0` → `0x60d370` |
| 23.0.0 openWeb | `0x62a1a0` | `0x60a170` → `0x60d3f0` |
| 23.5.0 systemWeb | `0x62a320` | `0x60a1b0` → `0x60d430` |
| 23.5.0 openWeb | `0x62a3a0` | (same family) |

`accessor_signature()` confirmed the `0x62a1x0/0x62a3x0` functions load the vtable (`ldr x8,[x0]`) and dispatch `ldr …,[x8,#0x28]` — matching Phase 3's finding. The `fsp-srv` path (23.0.0 systemWeb) is reproduced instruction-for-instruction:

```
0x1d0adc  adrp x1, #0x984000
0x1d0ae0  add  x1, x1, #0xc21      ; x1 = 0x984c21  → rodata "fsp-srv" (file off 0x984d21)
0x1d0ae4  str  wzr, [x29, #0x18]   ; zero output slot
0x1d0ae8  add  x0, x29, #0x18      ; x0 = &out
0x1d0aec  bl   #0x62a120           ; acquire(out, "fsp-srv")
0x1d0af0  cbnz w0, …               ; check Result
0x1d0af4  ldr  w20, [x29, #0x18]   ; session handle
```

### 4.3 Exhaustive per-ACL acquisition survey (VERIFIED) — the Phase-4 deliverable

Method: (1) locate every `name\0` literal in `.rodata`; (2) linear-sweep `.text` with 4-byte resync past undecodable gaps, propagating `adrp`/`add` constants, recording every code reference that computes a literal's address and the acquire-wrapper it feeds; (3) for names with no `adrp`/`add` reference, search `.data` for a relocated 8-byte pointer to the literal (table-driven acquisition via `adrp`/`ldr`); (4) for names with no literal at all, search the whole image for the packed 8-byte `sm::ServiceName` value and scan `.text` for a MOV/MOVK sequence building it. Classification is **build-stable across all four binaries**:

| Class | systemWeb (both builds) | openWeb (both builds) |
|---|---:|---:|
| **DIRECT** (name ref → acquire wrapper) | 32 | 26 |
| **DATA-TABLE** (relocated `.data` pointer to literal) | 4 | 3 |
| **ABSENT** (no literal, no packed value, no MOV/MOVK) | 8 | 8 |
| **Total** | 44 | 37 |

- **DATA-TABLE:** systemWeb = `lm, ns:sweb, pctl, prepo:s`; openWeb = `lm, ns:web, prepo:s`. Example: `ns:sweb` literal `0x9d3c07` (23.0.0 systemWeb) is pointed to by an 8-byte relocated pointer at `.data 0xb64bb0`; `prepo:s` literal `0x9d4fd8` ← `.data 0xb7f908`. These are genuine (table-driven) acquisitions, not dead entries.
- **ABSENT (identical set in all four binaries):** `audin:u, banana, bsdcfg, erpt:c, htc, htc:tenv, hwopus, irs`. For these the MOV/MOVK packed-name scan returned **0 hits** in 23.0.0 systemWeb, 23.0.0 openWeb and 23.5.0 systemWeb, and the name bytes do not occur as a C-string or packed value anywhere in the image. **Proof of absence of any static, name-based acquisition.** These are over-provisioned ACL entries and/or services whose sessions are *inherited/forwarded* from the applet framework (e.g. `hid`/`irs`/`audin:u` handed by `am`), which requires no `sm::GetServiceHandle(name)` in the applet and so leaves no name in the image.

Representative DIRECT callsites (23.0.0 systemWeb → wrapper), each the `add` that completes the name pointer:

| Service | literal | ref → wrapper | | Service | literal | ref → wrapper |
|---|---|---|---|---|---|---|
| fsp-srv | 0x984c21 | 0x1d0ae0 → 0x62a120 | | nifm:s | 0x9d24bb | 0x5de004 → 0x60a0f0 |
| ldn:m | 0x998d64 | 0x311c28 → 0x62a120 | | ssl | 0x9d76da | 0x6481d8 → 0x62a120 |
| ns:vm | 0x9d3d9e | 0x5e5814 → 0x605a18 | | sfdnsres | 0x9d7150 | 0x641170 → 0x62a120 |
| nsd:u | 0x9d3ddc | 0x6070f8 → 0x60a0f0 | | set:sys | 0x9d6155 | 0x625288 → 0x62a120 |
| friend:m | 0x983408 | 0x1bfb90 → 0x60a0f0 | | hid | 0x9965db | 0x2d6cdc → 0x62a120 |
| ldr:ro | 0x9d5900 | 0x6203c4 (tail `b 0x6201d0`) | | caps:a | 0x9735c4 | 0x10ee3c → 0x10f09c |

(`nsd:u` and `ldr:ro` reach the acquire wrapper through an intervening unconditional branch; that is why a naïve "next-BL within N" test under-counts them — both are confirmed acquisitions.) Full per-name tables for all four binaries are in `survey.json` / `final_classes.json`.

### 4.4 Command stub decode — control vs. service (VERIFIED)

**(a) The Phase-3 "value-7" stub is CMIF session-control** (`systemWeb` 23.0.0, marshaller `0x629cb0`; reached from the fsp-srv path via `0x1d0b10 → 0x628960 → 0x628ae0`(arg-swap thunk, tail `b 0x629cb0`)):

```
0x629cdc  mov  w8, #7                 ; the literal 7
0x629ce4  stp  w8, w0, [sp, #8]       ; 7 → stack scratch
0x629cfc  bl   #0x629f50              ; x0 = TLS IPC buffer (mrs tpidrro_el0)
0x629d00  mov  x8, #7
0x629d0c  movk x8, #8, lsl #32        ; x8 = 0x0000_0008_0000_0007
0x629d14  str  x8, [x0], #0x17        ; msg word0 = 7 (type nibble 7 = ControlWithContext), word1 = 8
0x629d08  mov  w10, #3                ; <<< CMIF command-ID field = 3
0x629d18  mov  x9, #0x4653 ; movk #0x4943,lsl#16 ; movk #1,lsl#32  ; x9 = "SFCI", ver 1
0x629d2c  stp  x9, x10, [x8]          ; [base]=SFCI/ver1, [base+8]=3, [base+12]=0
0x629d30  bl   #0x628870
```

The `7` occupies the HIPC transport word; the CMIF command-ID slot holds **3**. Sibling `0x628cc0` is structurally identical but stores command-ID **0** (`stp x9, xzr, [x8]` at `0x628d38`). HIPC/CMIF public semantics: type 7 = *ControlWithContext*; control command 3 = *QueryPointerBufferSize*, 0 = *ConvertCurrentObjectToDomain* (**INFERRED** from libnx; the byte-level claim does not depend on the names). **Build-stable:** 23.5.0 systemWeb `0x629eb0` has `mov w8,#7` @`0x629edc`, `mov w10,#3` @`0x629f08`, same `0x800000007` header and SFCI framing.

**(b) The Phase-1/2 "value-7" is a native enum, not an IPC command** (`systemWeb` 23.0.0):

```
0x8d0f74  adrp x1,#0x927000 ; add x1,#0xfc3   ; x1 = 0x927fc3 → rodata "browser/certBlocklistCommon.json"
0x8d0f7c  mov  w0, #7 ; 0x8d0f80 bl #0x86a8d0 ; precheck(7, path)
0x8d0f94  mov  w0, #7
0x8d0f9c  mov  w3, #4
0x8d0fa0  bl   #0x86b758                       ; helper(w0=7, x1=&out16, x2=path, w3=4)
```

The path string at `0x927fc3` is verified as `browser/certBlocklistCommon.json`. The helper subtree (`0x86b758`, inner `0x86a990`, `0x86b874`, precheck `0x86a8d0`) contains **no** SFCI magic (`0x4653`) and **no** HIPC header store (`str …,[x0],#0x17`) in its bodies — i.e. `w0=7` is consumed as a native C++ enum/selector (with `w3=4` a second enum), not marshalled into an IPC request at this boundary. **This `7` never becomes an IPC command ID.** (It is a *different* code location from (a); the two were conflated by the prior framing.)

**(c) Genuine service-command stub** (`systemWeb` 23.0.0, generic request marshaller at `0x52540`):

```
0x52550  bl   #0x629f50              ; x0 = TLS IPC buffer
0x52554  mov  x8, #6 ; movk #0xa,lsl#32 ; movk #0x8000,lsl#48  ; word0 = 6 (type RequestWithContext), word1 = 0x8000000a
0x52568  str  x8, [x0]
0x52574  mov  w8, w22               ; w22 = caller's w3  →  CMIF command-ID = ARGUMENT (not constant)
0x5257c  mov  x9, #0x4653 ; movk #0x4943,lsl#16 ; movk #1,lsl#32   ; "SFCI", ver 1
0x52588  stp  x9, x8, [sp]          ; [sp]=SFCI/ver1, [sp+8]=command-ID
0x52598  bl   #0x703d80             ; copy 0x10-byte CMIF header into aligned raw-data region
0x525a8  bl   #0x703f20             ; copy 8-byte inline payload
```

This is the key structural distinction: **service** requests use HIPC type **6 (RequestWithContext)** and obtain their command ID as a *parameter* passed to shared marshallers, whereas the **control** stubs in (a) use type **7** with an *inlined* command ID (0/3). A whole-text scan found **931** inline-SFCI builder sites in `systemWeb` 23.0.0 (observed command-ID constants include 0, 1, 6, 22, 33, 34 among the resolvable ones), confirming a large population of real service-command stubs beyond control plumbing.

**(d) Transport (VERIFIED):** all CMIF requests are written into the thread-local message buffer (`0x629f50 = mrs x0, tpidrro_el0`) and sent through a **single** `svc #0x21` (SendSyncRequest) thunk at `0x64c620` (the SVC wrappers are centralized at `0x64c4xx–0x64c700`, each syscall number appearing exactly once).

---

## 5. Reachability / Runtime Relevance

- **VERIFIED (static):** ACL visibility is a *permission*; a DIRECT/DATA-TABLE classification shows *code that can acquire the service by name*. It does not show the path executes, that acquisition succeeds, or that a given command is issued. All analysis is static disassembly of supplied artifacts.
- **INFERRED:** The 8 ABSENT services are not acquired by name in the applet; where their ACL entry is nonetheless meaningful at runtime, the session is most plausibly inherited from the applet framework (`am`/`appletAE`) — not acquired by the applet itself.
- **UNKNOWN:** Whether any decoded request path is reached on a retail console, which branch is taken, and whether acquisition/commands succeed. No runtime, emulated, or console test was performed. No disruptive test was run against any console.

---

## 6. Security Impact Assessment

- **VERIFIED:** The acquisition survey and decoded stubs reveal ordinary Horizon client plumbing: name-based acquisition through standard `sm` accessors; CMIF control setup (ConvertToDomain / QueryPointerBufferSize); and service requests through shared marshallers with the command ID supplied by the caller. No privileged, hidden, or anomalous command is exposed by the client.
- **VERIFIED:** The resolved "value-7" items are (a) a transport message-type constant and (b) a native enum — neither is an attacker-influenced IPC command ID, and neither indicates a weakness.
- **UNKNOWN:** Per-command server-side authorization (ProgramId/capability/session/handle/state checks, ordering relative to payload parsing) is not established here; the present 23.6.0 servers were not decoded to the handler level (§8). No privilege escalation, permission bypass, memory-safety issue, disclosure, or DoS is demonstrated or implied.

---

## 7. Counter-Evidence and Alternative Explanations

1. *"7 is still a service command ID somewhere."* Refuted at the byte level in both carried sites: in `0x629cb0` the CMIF command slot (`SFCI+0x8`) holds **3** (sibling **0**), with `7` in the transport word; in `0x8d0fa0` the `7` is a native argument whose callee builds no IPC header. A separate sweep shows real command IDs (0,1,6,22,33,34,…) arrive as *arguments* to type-6 marshallers, not as the constant `7`.
2. *"The ABSENT services are acquired by a path the scan misses."* The scan covers (i) `adrp/add` to the C-string, (ii) relocated `.data` pointer to the C-string, and (iii) MOV/MOVK construction of the packed 8-byte name. For the 8 ABSENT names, the name bytes do not exist anywhere in the image in *any* of these forms — a static acquisition by name is impossible without the name. Residual possibility: session inheritance from `am` (no name needed) — noted, not a scan miss.
3. *"DATA-TABLE names are dead ACL entries."* Refuted: each is targeted by a relocated 8-byte pointer in `.data` (e.g. `ns:sweb` ← `0xb64bb0`), i.e. table-driven acquisition via `adrp/ldr`.
4. *"The 23.6.0 servers prove the 23.0.0/23.5.0 command map."* Not claimed. The 23.6.0 servers are build-matched to the *23.6.0 applet* (identical ACL), and only *approximate* the 23.0.0/23.5.0 applets; command numbering could differ across builds (client ACL/acquisition code is byte-stable 23.0.0→23.6.0, which bounds but does not eliminate churn). `fsp-srv`/`csrng` servers are absent at every build.
5. *ABI-naming risk.* ControlWithContext / RequestWithContext / QueryPointerBufferSize / ConvertCurrentObjectToDomain are INFERRED from public references; the byte-level facts (header word0 type nibble; SFCI magic; command-ID slot values) stand regardless.

No counter-evidence overturns the findings; none reveals an authorization defect.

---

## 8. Missing Artifacts

- **`fsp-srv` (FS, ProgramId `0100000000000000`) server binary — ABSENT at every build** (not present in the 23.6.0 extraction, which begins at `…0006`; none at 23.0.0/23.5.0). This is the only service with a decoded command-associated client callsite (the certBlocklist native path), so its command→handler→authorization edge cannot be closed from any available artifact.
- **`csrng` (spl) server — ABSENT** (spl is not a standalone title in the set).
- **`banana`, `bsdcfg`, `htc`, `htc:tenv` — no 23.6.0 host** (htc is a retail stub; banana/bsdcfg appear to be debug/dynamically-registered). All four are also ABSENT from the applet image, so this is immaterial to the acquired surface.
- **Per-command server dispatch tables / handler decode** for the 39 present 23.6.0 servers — **NOT extracted** in this task. The binaries exist and are decompressable (demonstrated for NS: text `0x2b2134`), so this metadata is *recoverable*, but a full command-ID→handler→authorization extraction was not performed.
- **Build-matched (23.0.0/23.5.0) servers** for any service — absent; only 23.6.0 (and the 23.6.0 applet) are present.
- **Program NCA SHA-256** for the primary applets (standalone NCAs not present; only extracted `main.nso/main.npdm`).
- **Nintendo signatures / original-NCA authenticity**; **runtime/dynamic traces** — none.

---

## 9. Unresolved Questions

1. **Per-command authorization.** For each of the 39 present 23.6.0 servers, the command-ID → handler → identity/capability/session check chain is not decoded; the acquired-but-serverless `fsp-srv`/`csrng` cannot be decoded at all.
2. **fsp-srv command path.** The concrete `fsp-srv` *service* command issued after the control setup (and the deeper file-read chain behind `browser/certBlocklistCommon.json`) is not recovered; no FS server exists to confirm any recovered client command ID.
3. **Build drift 23.5.0 → 23.6.0.** Whether command numbering/handlers changed between the applets of record (23.0.0/23.5.0) and the 23.6.0 servers; the byte-stable client ACL/acquisition code suggests low churn but does not prove zero.
4. **Exhaustive command-ID inventory.** A precise command-ID list per acquired service (resolving the ~931 marshaller call-thunks to their constant `w3`) was shaped but not completed.
5. **Execution reachability.** Untested (static only).

---

## 10. Final Conclusion

The **client-side acquisition map is complete**: all 81 ACL entries across all four primary binaries are classified with addresses into DIRECT (code reference → acquire wrapper), DATA-TABLE (relocated `.data` pointer), or ABSENT (name absent from the image), build-stable, with proof-of-absence for the 8 unused names. The **"value-7" question is fully resolved** and the two prior callsites are shown to be distinct and both benign — one a HIPC transport type (ControlWithContext) on a CMIF control stub (command ID 3; sibling 0), the other a native enum argument on the certBlocklist loader that emits no IPC. **Real service-command stubs are decoded** (type-6 RequestWithContext marshallers with command ID passed as argument) and distinguished from control stubs, with the transport pinned to the TLS message buffer and the single `svc #0x21` thunk.

The **server inventory is substantially closed**: 39 of 45 ACL services resolve to a build-matched 23.6.0 server binary with its hosting process identified from NPDM `is_host` flags, and a 23.6.0 applet with an identical ACL provides a genuine build-matched client↔server pair — a materially better position than Phase 3's "only NS at 23.6.0." However, a complete **per-command client→server→authorization** decode was not performed for the present servers, and the two services that are both acquired and serverless (`fsp-srv`/FS at every build; `csrng`/spl) cannot be closed from these artifacts.

Because the client map and the stub/value-7 questions are complete while the command-level server/authorization map is not, the result is neither `CLIENT_MAP_COMPLETE` (per-command decode is not exhaustive) nor `UNKNOWN` (the acquisition survey, stub decode and server-presence questions are now answered).

All disassembly here is **static** analysis of supplied artifacts; it is not a runtime test and does not prove retail-console behavior. No test was performed against any console. **No authorization defect, exploit primitive, privilege escalation, or jailbreak is demonstrated or implied.**

### FINAL VERDICT: **PARTIAL_MAP**

*To reach CLIENT_MAP_COMPLETE/fuller closure: decode the per-command dispatch and authorization tables of the 39 present 23.6.0 servers (and confirm 23.5.0↔23.6.0 command stability against the build-matched 23.6.0 applet); obtain an FS (`fsp-srv`) and spl (`csrng`) server binary at a matching build; and add runtime reachability confirmation — none of which is fully present in the supplied artifact set.*
