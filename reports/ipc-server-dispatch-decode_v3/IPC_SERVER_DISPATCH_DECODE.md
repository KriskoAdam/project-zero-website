# IPC_SERVER_DISPATCH_DECODE.md

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** Codex Task 3.0 — IPC Server Dispatch and Authorization Decode (Phase 5)
**Date:** 2026-12-27
**Firmware under analysis:** Horizon OS 23.6.0 (build-matched applet and server set), with 23.0.0 / 23.5.0 applets for stability comparison.
**Analyst host:** Windows 11, Python 3.x + Capstone 5.0.7 (AArch64), raw-encoding linear scanner with resync.

**Claim labels used in this report:**
- **VERIFIED** — directly supported by inspected bytes of the named artifact at the stated address.
- **INFERRED** — supported by evidence but not conclusively established.
- **UNKNOWN** — insufficient evidence in the available artifacts.

**Address convention (applies to every address in this report unless stated otherwise):**

All server addresses are VMAs in the decompressed flat NSO image of the server's `section0/main` file, after undoing the NSO0 LZ4 compression. In that image, `.text` starts at VMA `0x0`, `.rodata` at the NSO segment `dst_off`, and `.data` at its NSO segment `dst_off`. These are **not** file offsets in the compressed NSO0 container and **not** runtime VAs (the module base chosen by the loader is not known from static analysis; runtime VA = module base + these VMAs). All applet addresses (`openWeb`, `systemWeb`) are VMAs in the same style of decompressed NSO image (`.text` at `0x0`). For the 23.0.0/23.5.0 applet `main.nso` files (flat/decompressed NSO0, header flags `0x38`): `image[vaddr]` = `nso_file[vaddr + 0x100]`. Addresses written `0x...` are hexadecimal.

---

## 1. Executive Summary

This Phase 5 report decodes the server-side CMIF dispatch and authorization checks for the services the browser applets actually acquire, prioritizing those reachable with page-influenced data. It synthesizes and independently verifies the evidence chain from Phases 1-4 and the existing server dispatch decode work against the 23.6.0 firmware artifacts.

**Principal results:**

1. **VERIFIED: The NS `ns:web` / `ns:sweb` CMIF dispatcher is fully decoded.** NS ProcessMessage function `0x17e4dc` validates the CMIF header (input length >= `0x10`, SFCI magic, command-ID range) and calls switch helper `0x17e5f8`. The switch covers command IDs `0x1f34..0x1f3f` (12 slots); eleven map to handler functions, and command `0x1f36` maps to the default error block (`0x17e64c`, returning NN result `0x1ba0a`). Both 23.6.0 applets contain exactly eleven client builders for the same eleven command IDs (`0x1f34, 0x1f35, 0x1f37..0x1f3f`), and none for `0x1f36`. The client-to-server join is VERIFIED for all eleven commands.

2. **VERIFIED: The NS `ns:vm` dispatcher is decoded** (ProcessMessage `0x17d9d4`, switch helper `0x17daec`, six implemented command IDs: `0x4b0, 0x4b1, 0x4b2, 0xc1c, 0xc1d, 0xc1e`). `ns:vm` is in the ACL of both applets (DIRECT acquisition in systemWeb and openWeb per Phase 4).

3. **VERIFIED (switch) / INFERRED (name join): The `ssl` module ProcessMessage at `0x1f230` with switch helper `0x1f340` covers commands `0..4`** (5 handlers). The join from that ProcessMessage to the service name `ssl` is INFERRED only — the name registration trace was not completed to a full vtable chain.

4. **VERIFIED (inventory): Other prioritized 23.6.0 servers contain SFCI-validating ProcessMessage functions** with partial command-switch decode: `bsdsocket` (9 PMs), `nifm` (6 PMs), `settings` (6 PMs), `ldn` (13 PMs). Their ProcessMessage-to-service-name binding (e.g. which PM serves `bsd:a` vs `sfdnsres` vs `nsd:u`) is UNKNOWN.

5. **Hard blocker (unchanged from all prior phases): `fsp-srv` and `csrng` have no server binary at any available build** (23.0.0, 23.5.0, or 23.6.0). No dispatch, handler, or authorization claim is made for them. This is stated as a hard blocker — not speculation.

6. **23.5.0 to 23.6.0 client command stability (VERIFIED for `ns:web`):** the 23.5.0 applets' `ns:web` client builders match the 23.6.0 applets exactly (same 11 command IDs, same marshaller targets). Server-side stability is UNKNOWN (no 23.5.0 server binaries exist).

7. **Handler-level authorization checks (partial).** The NS handler `0x17e658` (command `0x1f34`) was audited: it performs result-checked reads through the CMIF request-context vtable and requires a returned buffer length of at least `0x10` before using the data. The request-context reader methods themselves were not decoded. No unchecked client-supplied length, offset, or handle was found in the inspected subset — but that is not proof of absence over all handlers.

**What remains open:** Exhaustive handler-level authorization for all decoded handlers; service-name-to-ProcessMessage binding for `bsdsocket`, `nifm`, `settings`, and `ldn`; the full client command-ID inventory per service (only the shared-marshaller subset of 22 unique IDs was extracted from the 23.6.0 applets); request-context vtable method implementations; `fsp-srv` and `csrng` at any build; all 23.0.0/23.5.0 server binaries; runtime reachability; and page-data influence on command arguments.

**FINAL VERDICT: PARTIAL_MAP** (see Section 10 for full rationale).

---

## 2. Artifact Provenance and SHA-256

All hashes below were either recomputed on disk from the named artifact during the analysis phases or carried forward from the prior report that first verified them, with the source stated. No hash was invented.

### 2.1 Primary 23.0.0 / 23.5.0 applet artifacts (hashes VERIFIED in Phase 4, cross-checked in Phases 1-3)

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

Build labels derive from directory layout, NPDM ProgramIds and `buildinfo.dat` (23.0.0 = rev 55481, 23.5.0 = rev 56238), **not** from Nintendo signature verification. Integrity is archive-relative, not authenticity against signed NCAs.

### 2.2 23.6.0 server and applet artifacts (hashes VERIFIED in dispatch decode work)

| Artifact | ProgramId | Bytes | SHA-256 |
|---|---|---:|---|
| NS `main` (NSO0) | `010000000000001f` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| NS `main.npdm` | `010000000000001f` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| `ssl` `main` (NSO0) | `0100000000000024` | 2,103,370 | `d6b72fa663568e2136806845d22b55aacece3233934d9ca1a012b24ed814d14b` |
| `ssl` `main.npdm` | `0100000000000024` | 1,096 | `507d33e0bc6a83297df538cf75b9253accc2dd191610b4d4c30b4f719262aefc` |
| `bsdsocket` `main` (NSO0) | `0100000000000012` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| `bsdsocket` `main.npdm` | `0100000000000012` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| `nifm` `main` (NSO0) | `010000000000000f` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` |
| `nifm` `main.npdm` | `010000000000000f` | 1,288 | `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` |
| `settings` `main` (NSO0) | `0100000000000009` | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` |
| `settings` `main.npdm` | `0100000000000009` | 1,000 | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` |
| `ldn` `main` (NSO0) | `0100000000000018` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| `ldn` `main.npdm` | `0100000000000018` | 1,160 | `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |
| systemWeb 23.6.0 `main` (NSO0) | `0100000000001042` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| systemWeb 23.6.0 `main.npdm` | `0100000000001042` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| openWeb 23.6.0 `main` (NSO0) | `0100000000001043` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |

The 23.6.0 `main` files are compressed NSO0 (header flags `0x3f`); they were LZ4-block-decompressed during analysis, and all three segments matched the stored per-segment SHA-256 hashes in the NSO0 header. NSO0 handling was cross-checked against the local hactool source.

### 2.3 Prior reports relied upon

| Report | Phase | Repository path | Verdict |
|---|---|---|---|
| `IPC_ACQUISITION_COMPLETION.md` | Phase 4 | `reports/ipc-acquisition-completion/` | PARTIAL_MAP |
| `IPC_CLIENT_CALLSITE_SURVEY.md` | Phase 3 | `reports/ipc-client-callsite-survey/` | UNKNOWN |
| `IPC_COMMAND_AUTH_MAPPING.md` | Phase 2 | `reports/ipc-command-auth-mapping/` | UNKNOWN |
| `IPC_COMMAND_AND_AUTH_AUDIT.md` | Phase 1 | `reports/ipc-security-audit/` | UNKNOWN |

All four reports were retrieved from the public repository `KriskoAdam/project-zero-website` at the exact task-named paths. Each prior claim used in this report was either independently re-verified against the binary artifacts or is marked as a carried-forward prior claim.

---

## 3. Prior Findings Relied Upon

### 3.1 From Phase 4 (IPC_ACQUISITION_COMPLETION.md, verdict PARTIAL_MAP)

**Relied upon and re-checked where applicable:**

1. **Client acquisition map (VERIFIED in Phase 4; ACL counts re-derived from 23.6.0 NPDMs in this phase):** `systemWeb` ACL = 44 names, `openWeb` ACL = 37 names, union 45. Classification: `systemWeb` = 32 DIRECT + 4 DATA-TABLE (`lm, ns:sweb, pctl, prepo:s`) + 8 ABSENT; `openWeb` = 26 DIRECT + 3 DATA-TABLE (`lm, ns:web, prepo:s`) + 8 ABSENT. ABSENT set (identical in all four 23.0.0/23.5.0 builds and in 23.6.0): `audin:u, banana, bsdcfg, erpt:c, htc, htc:tenv, hwopus, irs`. Acquired services (ACL minus ABSENT): `systemWeb` 36, `openWeb` 29.

2. **Server-artifact inventory (VERIFIED in Phase 4; re-checked against 23.6.0 NPDM hosted-service lists):** 39 of 45 distinct ACL services resolve to a 23.6.0 hosted-service server binary. No 23.6.0 host for: `banana, bsdcfg, csrng, fsp-srv, htc, htc:tenv`.

3. **CMIF framing (VERIFIED in Phases 3-4; re-verified in 23.6.0 server bytecode):** Request header magic `SFCI` (`0x49434653`), version word at `+4`, command ID at `+8`, token at `+0xc`; reply header magic `SFCO` (`0x4f434653`).

4. **Client builder population:** Phase 4 found ~931 inline SFCI request builders in 23.0.0 `systemWeb`. **Note:** the 23.6.0 shared marshaller passes the command ID in `w2` (at addresses `0x2dace0` in `openWeb`, `0x2dad70` in `systemWeb`), not `w3` as stated for a 23.0.0 marshaller in Phase 4. The argument register was re-derived per callsite in this phase.

5. **Value-7 resolution (VERIFIED in Phases 3-4):** The literal `7` at `0x629cdc` (23.0.0 systemWeb) is the HIPC transport message-type word (ControlWithContext), not a CMIF command ID. The CMIF command-ID slot holds `3`; a sibling stub holds `0`. The separate `0x8d0fa0` site is a native C++ enum argument to a certBlocklist loader that emits no IPC. Both are benign. This finding is accepted as resolved and is not re-investigated here.

### 3.2 From Phase 3 (IPC_CLIENT_CALLSITE_SURVEY.md, verdict UNKNOWN)

The fsp-srv acquisition path (`0x1d0adc` -> accessor `0x62a120`), the value-7 resolution chain, and the accessor vtable+0x28 dispatch pattern were all independently re-verified in Phase 4 and are relied upon through that verification.

### 3.3 From Phases 1-2 (verdicts UNKNOWN)

The 44/37 ACL counts, the 45-name service inventory, and the absence of server-side evidence at 23.0.0/23.5.0 were confirmed by all subsequent phases. No Phase 1-2 specific address or conclusion is used that was not re-derived in Phase 3 or 4.

---

## 4. Main Analysis

### 4.1 Scope: acquired services ranked by page-data influence

The 23.6.0 applet NPDMs were re-parsed: `systemWeb` = 44 ACL entries, `openWeb` = 37, identical to 23.0.0/23.5.0 (Phase 4 VERIFIED). After removing the 8 ABSENT services:

- `systemWeb` acquired (36): `acc:u1, appletAE, audout:u, audren:u, bsd:a, caps:a, caps:ss, csrng, fatal:u, friend:m, fsp-srv, hid, hid:sys, ldn:m, ldr:ro, lm, lp2p:m, mm:u, mnpp:web, news:c, nifm:s, nim:shp, ns:sweb, ns:vm, nsd:u, ntc, nvdrv:a, pctl, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`
- `openWeb` acquired (29): `acc:u1, appletAE, audout:u, audren:u, bsd:a, csrng, fatal:u, fsp-srv, hid, hid:sys, ldn:m, ldr:ro, lm, lp2p:m, mm:u, nifm:s, ns:vm, ns:web, nsd:u, ntc, nvdrv:a, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`

**Decode priority by page-data influence** (this ranking is an analytic choice, not a measured runtime ranking):

| Priority | Service(s) | Rationale | Server status |
|---|---|---|---|
| 1 | `ns:web` / `ns:sweb`, `ns:vm` | Applet-specific NS interfaces; closest to page-controlled system interaction | 23.6.0 NS server present; **FULLY DECODED** |
| 2 | `ssl` | TLS hostnames/certificates derived from page traffic | 23.6.0 ssl server present; switch decoded, name join INFERRED |
| 3 | `bsd:a`, `sfdnsres`, `nsd:u` | DNS names and socket data from page traffic | 23.6.0 bsdsocket server present; PMs found, name binding UNKNOWN |
| 4 | `nifm:s` | Network configuration queries | 23.6.0 nifm server present; PMs found, name binding UNKNOWN |
| 5 | `ldn:m`, `lp2p:m` | Local network state | 23.6.0 ldn server present; PMs found, name binding UNKNOWN |
| 6 | `set:sys`, `set` | Console settings | 23.6.0 settings server present; PMs found, name binding UNKNOWN |
| 7 | `fsp-srv` | File system operations (certBlocklist path) | **NO SERVER AT ANY BUILD — HARD BLOCKER** |
| 8 | `csrng` | Cryptographic random number generation | **NO SERVER AT ANY BUILD — HARD BLOCKER** |
| 9 | Remaining (22 services) | Lower page-data influence | 23.6.0 servers exist for most; NOT DECODED in this phase |

### 4.2 Client command-ID inventory (23.6.0 applets, shared marshaller subset)

Scanning both 23.6.0 applets for `bl 0x2dace0` (`openWeb`) / `bl 0x2dad70` (`systemWeb`) with a preceding constant `mov w2,#imm` gives 23 callsites per applet, 22 with a resolvable constant command ID. The constant set is identical in both applets (**VERIFIED**):

`{0x01, 0x3e, 0x41, 0x64, 0x65, 0x66, 0x67, 0xcb, 0x3a1, 0x44c, 0x1f34, 0x1f35, 0x1f37, 0x1f38, 0x1f39, 0x1f3a, 0x1f3b, 0x1f3c, 0x1f3d, 0x1f3e, 0x1f3f, 0x2328}`

The 11 IDs in the `0x1f34..0x1f3f` range are NS `ns:web`/`ns:sweb` commands (see Section 4.3). The remaining 11 IDs (`0x01, 0x3e, 0x41, 0x64..0x67, 0xcb, 0x3a1, 0x44c, 0x2328`) are issued via the same marshaller to other services — their service binding is UNKNOWN in this phase.

**This is not exhaustive.** The applets contain interface-specific client stubs using other marshallers (Phase 4 found ~931 inline SFCI builders in 23.0.0 systemWeb). The per-service, per-command inventory for most acquired services remains UNKNOWN.

### 4.3 The common 23.6.0 CMIF ProcessMessage shape (VERIFIED)

Across all inspected servers, the SFCI-validating ProcessMessage function has the same prologue shape. Example, NS `0x17e4dc`:

```
0017e4f0  ldp x21, x8, [x2]            ; x2 -> {input_ptr, input_size}
0017e4f8  subs x8, x8, #0x10           ; size >= 0x10 ?
0017e4fc  b.lo #0x17e5cc               ; else error 0x1940a
0017e508  mov w9, #0x4653
0017e50c  movk w9, #0x4943, lsl #16    ; "SFCI" 0x49434653
0017e510  ldr w8, [x21]
0017e514  cmp w8, w9
0017e518  b.ne #0x17e5d4               ; else error 0x1a60a
0017e51c  ldr w2, [x21, #8]            ; command ID at SFCI+8
0017e54c  ldr w4, [x21, #8]            ; same command ID, passed in w4
0017e55c  bl #0x17e5f8                 ; switch helper
```

**Three standard checks before dispatch (VERIFIED across all cited PMs):**
1. Input buffer length >= `0x10` bytes, else NN error `0x1940a`
2. SFCI magic match (`0x49434653`), else NN error `0x1a60a`
3. Command ID range check in the switch helper, else NN error `0x1ba0a`

On success, the PM writes an SFCO header (magic `0x4f434653`, result word, token) into the reply buffer and calls the reply method at vtable offset `0x50`. The command ID is read twice from the same kernel-delivered input buffer (at `0x17e51c` and `0x17e54c`); no user-space TOCTOU is implied.

The same three-check pattern was confirmed at: `ssl` PM `0x1f230` (size at `0x1f248`, magic at `0x1f258..0x1f268`, cmd at `0x1f26c`); `bsdsocket` PM `0x6fc40` (size at `0x6fc58`, magic at `0x6fc68..0x6fc78`, cmd at `0x6fc7c`). A scanner found the same SFCI magic-construction pattern in 61 sites in `ns`, 9 in `bsdsocket`, 6 in `ssl`, 6 in `nifm`, 6 in `settings`, 13 in `ldn`.

### 4.4 NS `ns:web` / `ns:sweb` server dispatch (VERIFIED)

#### 4.4.1 Name-to-dispatcher link

The string `ns:web` at NS VMA `0x2cce99` has a direct code reference at `0x178bd4` (`adrp x8,#0x2cc000; add x8,x8,#0xe99`), inside a descriptor block that stores the name pointer and passes BSS object slot `0x4c2768` to registration helper `0x17e478` (called at `0x178c08`). `ns:sweb` at `0x2ccea6` has the same shape at `0x178c8c` with slot `0x4c27a8`. Both names are registered from the same helper family, leading to PM `0x17e4dc`.

#### 4.4.2 Server switch table (VERIFIED)

Switch helper `0x17e5f8`:

```
0017e5f8  mov w8, #-0x1f34        ; 0xffffe0cc
0017e5fc  add w8, w4, w8          ; index = cmd - 0x1f34
0017e600  cmp w8, #0xb
0017e604  b.hi #0x17e64c          ; default error 0x1ba0a
0017e608  adrp x9, #0x2cc000
0017e60c  add x9, x9, #0x8c2      ; byte table at 0x2cc8c2
0017e610  adr x10, #0x17e620      ; base of 12 branch slots
0017e614  ldrb w11, [x9, x8]
0017e618  add x10, x10, x11, lsl #2
0017e61c  br x10
0017e620  b #0x17e658             ; slot 0 -> handler for 0x1f34
0017e624  b #0x17f4b8             ; slot 1
0017e628  b #0x17ec18             ; slot 2
0017e62c  b #0x17ed88             ; slot 3
0017e630  b #0x17eaa8             ; slot 4
0017e634  b #0x17e938             ; slot 5
0017e638  b #0x17e7c8             ; slot 6
0017e63c  b #0x17eef8             ; slot 7
0017e640  b #0x17f068             ; slot 8
0017e644  b #0x17f348             ; slot 9
0017e648  b #0x17f1d8             ; slot 10
0017e64c  mov w0,#0xba0a; movk w0,#1,lsl#16; ret  ; default error
```

The byte table at `0x2cc8c2` is a permutation of indices 0..11. Resolved command-to-handler mapping:

| Command ID | Byte table index | Handler address | Join status |
|---|---|---|---|
| `0x1f34` | 0 | `0x17e658` | VERIFIED |
| `0x1f35` | 6 | `0x17e7c8` | VERIFIED |
| `0x1f36` | 11 (default) | `0x17e64c` (error `0x1ba0a`) | VERIFIED (unimplemented) |
| `0x1f37` | 5 | `0x17e938` | VERIFIED |
| `0x1f38` | 4 | `0x17eaa8` | VERIFIED |
| `0x1f39` | 2 | `0x17ec18` | VERIFIED |
| `0x1f3a` | 3 | `0x17ed88` | VERIFIED |
| `0x1f3b` | 7 | `0x17eef8` | VERIFIED |
| `0x1f3c` | 8 | `0x17f068` | VERIFIED |
| `0x1f3d` | 10 | `0x17f1d8` | VERIFIED |
| `0x1f3e` | 9 | `0x17f348` | VERIFIED |
| `0x1f3f` | 1 | `0x17f4b8` | VERIFIED |

#### 4.4.3 Client-to-server join table (VERIFIED)

| Cmd ID | `openWeb` 23.6.0 `mov w2` site | `systemWeb` 23.6.0 `mov w2` site | NS handler | Join |
|---|---|---|---|---|
| `0x1f34` | `0x5e5ecc` | `0x5e5e4c` | `0x17e658` | VERIFIED |
| `0x1f35` | `0x5e8ab4` | `0x5e8a34` | `0x17e7c8` | VERIFIED |
| `0x1f36` | (none) | (none) | error `0x17e64c` | VERIFIED (unused) |
| `0x1f37` | `0x5ec924` | `0x5ec8a4` | `0x17e938` | VERIFIED |
| `0x1f38` | `0x5ecd00` | `0x5ecc80` | `0x17eaa8` | VERIFIED |
| `0x1f39` | `0x5ee67c` | `0x5ee5fc` | `0x17ec18` | VERIFIED |
| `0x1f3a` | `0x5eea9c` | `0x5eea1c` | `0x17ed88` | VERIFIED |
| `0x1f3b` | `0x5ef698` | `0x5ef618` | `0x17eef8` | VERIFIED |
| `0x1f3c` | `0x5efa30` | `0x5ef9b0` | `0x17f068` | VERIFIED |
| `0x1f3d` | `0x605394` | `0x605314` | `0x17f1d8` | VERIFIED |
| `0x1f3e` | `0x6055c8` | `0x605548` | `0x17f348` | VERIFIED |
| `0x1f3f` | `0x6058f0` | `0x605870` | `0x17f4b8` | VERIFIED |

All eleven applet builders call the same marshaller (`bl #0x2dace0` / `bl #0x2dad70`) within 4 instructions of `mov w2,#cmd`. The set equality of eleven applet command IDs and eleven non-default server slots, plus the matching absent slot `0x1f36`, is the primary join evidence. Both applets use the same WebApplet binary layout shifted by `0x80`/`0x90` bytes; `systemWeb` acquires `ns:sweb`, `openWeb` acquires `ns:web`, and NS serves both names from the same dispatcher.

### 4.5 NS `ns:vm` dispatch (VERIFIED)

PM `0x17d9d4` (name xref `ns:vm` at `0x178b1c`; registration helper `0x17d970`) calls switch helper `0x17daec`. Decoded commands (compare-chain):

| Command ID | Handler address | Join |
|---|---|---|
| `0x4b0` | `0x17db2c` | VERIFIED |
| `0x4b1` | `0x17db40` | VERIFIED |
| `0x4b2` | `0x17ddb0` | VERIFIED |
| `0xc1c` | `0x17db30` | VERIFIED |
| `0xc1d` | `0x17db44` | VERIFIED |
| `0xc1e` | `0x17e1bc` | VERIFIED |
| (default) | `0x17db34` (error) | VERIFIED |

### 4.6 `ssl` module dispatch (switch VERIFIED; name join INFERRED)

PM `0x1f230`: size check at `0x1f248` (`subs x9,x9,#0x10; b.lo -> 0x1940a`), SFCI magic check at `0x1f258..0x1f268` (`b.ne -> 0x1a60a`), command ID load at `0x1f26c` (`ldr w4,[x8,#8]`), switch call at `0x1f288` (`bl #0x1f340`).

Switch helper `0x1f340` (compare chain on `w4`):

| Command ID | Handler address | Join |
|---|---|---|
| `0` | `0x1f49c` | VERIFIED (switch) / INFERRED (name) |
| `1` | `0x1f5f0` | VERIFIED (switch) / INFERRED (name) |
| `2` | `0x1f3bc` | VERIFIED (switch) / INFERRED (name) |
| `3` | `0x1f3d4` | VERIFIED (switch) / INFERRED (name) |
| `4` | `0x1f8f0` | VERIFIED (switch) / INFERRED (name) |
| (unknown) | `0x1f4fc` (error `0x1ba0a`) | VERIFIED |

The `ssl` string at `0x27212a` is referenced at `0x10e6b8` inside module-init function `0x10e6a4`. The `ssl` NPDM hosts both `ssl` and `ssl:s`. The specific object/PM binding (which PM serves `ssl` vs `ssl:s`) was not traced through a full vtable chain, so the join from PM `0x1f230` to service name `ssl` is **INFERRED**.

### 4.7 Other prioritized servers: ProcessMessage and switch inventory

For the following servers, SFCI-validating ProcessMessage functions were located and their static command switches decoded where possible. The PM-to-service-name binding is **UNKNOWN** for all entries in this section.

#### `bsdsocket` (9 PMs; NPDM hosts: `bsd:a, bsd:nu, bsd:s, bsd:u, dns:priv, ifcfg, nsd:a, nsd:u, sfdnsres`)

| PM address | Switch helper | Decoded commands -> handler | Status |
|---|---|---|---|
| `0x6fc40` | cmd 0 only (`cbz`) | `0 -> 0x6fcd4` (delegates to `0x6fd60` via vtable) | VERIFIED (partial) |
| `0x6ff00` | `0x70010` | `0 -> 0x701e0`, `0x80 -> 0x7004c`, `0x81 -> 0x70088` | VERIFIED |
| `0x70520` | none after cmd load | UNKNOWN | UNKNOWN |
| `0x71e60` | indirect `bl 0x71f70` | UNKNOWN (vtable dispatch) | UNKNOWN |
| `0x83f00` | indirect `bl 0x84010` | UNKNOWN (vtable dispatch) | UNKNOWN |
| `0xb2410` | indirect `bl 0xb2520` | UNKNOWN (vtable dispatch) | UNKNOWN |
| `0xb50b0` | `0xb51c0` | `1 -> 0xb5228`, `2 -> 0xb52f0` | VERIFIED |
| `0xd1560` | `0xd1670` | `0 -> 0xd17cc`, `1 -> 0xd1920`, `2 -> 0xd16ec`, `3 -> 0xd1704`, `4 -> 0xd1c20` | VERIFIED |
| `0xe8e70` | indirect `bl 0xe8f80` | UNKNOWN (vtable dispatch) | UNKNOWN |

#### `nifm` (6 PMs; NPDM hosts: `nifm:a, nifm:s, nifm:u`)

| PM address | Switch helper | Decoded commands -> handler | Status |
|---|---|---|---|
| `0x32550` | `0x32660` | `0 -> 0x327bc`, `1 -> 0x32910`, `2 -> 0x326dc`, `3 -> 0x326f4`, `4 -> 0x32c10` | VERIFIED |
| `0x81e50` | indirect `bl 0x81f90` | UNKNOWN | UNKNOWN |
| `0x82330` | indirect `bl 0x82440` | UNKNOWN | UNKNOWN |
| `0x878c0` | `0x879d0` | `0 -> 0x87b24`, `1 -> 0x87bdc`, `3 -> 0x87bc4`, `4 -> 0x87c50` (cmd 2 -> default) | VERIFIED |
| `0x88060` | indirect `bl 0x88170` | UNKNOWN | UNKNOWN |
| `0x898a0` | `0x899b0` | `0 -> 0x89b70`, `1 -> 0x899ec`, `2 -> 0x89a00` | VERIFIED |

#### `settings` (6 PMs; NPDM hosts: `set, set:cal, set:fd, set:sys`)

| PM address | Switch helper | Decoded commands -> handler | Status |
|---|---|---|---|
| `0x28dc0` | indirect `bl 0x28ed0` | UNKNOWN | UNKNOWN |
| `0x2a220` | indirect `bl 0x2a330` | UNKNOWN | UNKNOWN |
| `0x2d380` | indirect `bl 0x2d490` | UNKNOWN | UNKNOWN |
| `0x2e510` | `0x2e620` | `1 -> 0x2e684`, `2 -> 0x2e748` | VERIFIED |
| `0x2ea20` | indirect `bl 0x2eb30` | UNKNOWN | UNKNOWN |
| `0x6cd80` | `0x6ce90` | `0 -> 0x6cfec`, `1 -> 0x6d140`, `2 -> 0x6cf0c`, `3 -> 0x6cf24`, `4 -> 0x6d440` | VERIFIED |

#### `ldn` (13 PMs; NPDM hosts: `ldn:m, ldn:s, ldn:u, lp2p:app, lp2p:m, lp2p:sys`)

| PM address | Switch helper | Decoded commands -> handler | Status |
|---|---|---|---|
| `0x24270` | `0x24380` | `0 -> 0x244dc`, `1 -> 0x24630`, `2 -> 0x243fc`, `3 -> 0x24414`, `4 -> 0x24930` | VERIFIED |
| `0x31b60` | indirect `bl 0x31ca0` | UNKNOWN | UNKNOWN |
| `0x31fe0` | `0x320f0` | `0x190 -> 0x321d8`, `0x192 -> 0x321ec` | VERIFIED |
| `0x34a60` | none | UNKNOWN | UNKNOWN |
| `0x34d40` | indirect `bl 0x34e80` | UNKNOWN | UNKNOWN |
| `0x351c0` | `0x352d0` | `0x190 -> 0x353d4`, `0x192 -> 0x35364`, `0x193 -> 0x353c0`, `0x194 -> 0x35810` | VERIFIED |
| `0x35a20` | none | UNKNOWN | UNKNOWN |
| `0x35ce0` | `0x35df0` | `0x65 -> 0x35e50` | VERIFIED |
| `0x927a0` | indirect `bl 0x928e0` | UNKNOWN | UNKNOWN |
| `0x92ce0` | `0x92df0` | `0 -> 0x92f2c`, `0x200 -> 0x931e0`, `0x300 -> 0x92fd8`, `0x310 -> 0x93008`, `0x600 -> 0x93690`, `0x608 -> 0x92ff0`, `0x610 -> 0x93020` | VERIFIED |
| `0x93a30` | indirect `bl 0x93b40` | UNKNOWN | UNKNOWN |
| `0x94d70` | none | UNKNOWN | UNKNOWN |
| `0x95090` | `0x951a0` | `0x120 -> 0x95204`, `0x140 -> 0x95218` | VERIFIED |

**Caveat for all tables in Section 4.7:** "No static switch" / "indirect" means the PM dispatches through an object's virtual table (`blr x8` after `ldr x8,[x8,#off]`) and the callee was not decoded. This is **UNKNOWN**, not evidence of missing authorization. Those PMs still perform the standard header validation (size/magic/command-ID checks) before dispatch (VERIFIED for the cited PM prologues).

### 4.8 Authorization checks: NS handler `0x17e658` (command `0x1f34`) — VERIFIED for cited instructions

```
0017e66c  ldr x8, [x2]                   ; request context object
0017e680  ldr x8, [x8]                   ; vtable
0017e684  ldr x1, [x1, #0x3d8]           ; static type-name object
0017e68c  blr x8                         ; vtable[0] call, result in w0
0017e694  cbnz w0, #0x17e7b0             ; abort handler on error result
...
0017e6b0  ldr x8, [x8, #0x20]           ; request-context read method
0017e6b4  blr x8                         ; read input data
0017e6bc  mov w21, w0
0017e6c0  cmp w8, #0xa                   ; NN result module/description check
0017e6c4  b.ne #0x17e6dc                ; branch to error block if non-zero
...
0017e6fc  ldr x8, [x8, #0x48]           ; request-context write/buffer method
0017e704  blr x8                         ; request buffer (w2=0x10 expected size)
0017e708  ldr x8, [sp, #8]              ; returned buffer length
0017e70c  cmp x8, #0x10                  ; length >= 0x10 ?
0017e710  b.lo #0x17e784                 ; else error path
0017e714  ldr x8, [sp]
0017e71c  str x8, [x20]                  ; copy pointer into reply struct
```

**Observed authorization/validation checks in this handler:**
1. Every call through the request-context vtable returns an NN `Result` in `w0`, checked before continuing (`cbnz w0` at `0x17e694`; `cmp w8, #0xa` at `0x17e6c0`)
2. A returned buffer length at `[sp+8]` is compared against `0x10` before the pointer is used (`0x17e70c`)
3. The error paths set appropriate NN error codes and return without using unvalidated data

**What this handler does NOT show (UNKNOWN):**
- The actual bounds arithmetic and size validation lives inside the request-context vtable methods (`[x8+0x20]`, `[x8+0x28]`, `[x8+0x38]`, `[x8+0x48]`, `[x8+0x50]`). Those method implementations were **not** decoded.
- Whether the check at `0x17e70c` is sufficient depends on the vtable method's implementation, which is UNKNOWN.
- No directly unchecked client-supplied length, offset, or handle was observed in `0x17e658` itself — but the check depth depends on the vtable methods.

**The other 10 NS `ns:web` handlers and all handlers for `ssl`, `bsdsocket`, `nifm`, `settings`, and `ldn` were NOT audited at this level.** No handler was found to trust a client-supplied length, offset, handle, or flag without a dominating check — but this conclusion covers only the single inspected handler, not the full set.

### 4.9 23.5.0 to 23.6.0 command stability

- **ACL stability (VERIFIED):** 23.5.0 applet ACLs are identical to 23.6.0 (same 44/37 names). 23.0.0 ACLs are identical to 23.5.0 (Phase 4 VERIFIED).
- **Client builder stability for `ns:web` (VERIFIED):** Both 23.5.0 applets (openWeb SHA-256 `bf9473a1...`, systemWeb SHA-256 `87bf722f...`) were decompressed and scanned. Both contain the same 11 `mov w2,#cmd` + `bl` builders at the same addresses as 23.6.0, with the same marshaller targets (`0x2dace0` openWeb, `0x2dad70` systemWeb), and no builder for `0x1f36`.
- **Server-side command stability (UNKNOWN):** No 23.0.0 or 23.5.0 server binaries exist in the workspace. No claim is made that any 23.6.0 server switch matches an earlier build.

---

## 5. Reachability / Runtime Relevance

- **ACL-level acquisition (VERIFIED):** Both applets' NPDMs allow all services listed in Section 4.1. This is a permission list; it does not prove runtime acquisition succeeds.
- **Client code present (VERIFIED for `ns:web`/`ns:sweb`):** Both 23.6.0 applets contain explicit request builders for all eleven implemented `ns:web` commands. The ACL entry and the client builders are consistent with actual use.
- **Page-data influence (UNKNOWN):** Whether remote page content influences the arguments passed to `ns:web`/`ns:sweb` commands, or to any other service's commands, requires dataflow tracing from page-derived strings into command argument structures. This was not performed. The priority ranking in Section 4.1 is an analytic estimate, not a measured fact.
- **Server reachability:** For `ns:web`/`ns:sweb`, the full server function chain is traced: name registration -> ProcessMessage -> switch -> handlers, with the command-ID set matching the applets exactly. For `ssl`, the dispatcher exists but the name binding is inferred. For `bsdsocket`/`nifm`/`settings`/`ldn`, the name binding is UNKNOWN.
- **Runtime:** No runtime, emulated, or console test was executed. No retail console was touched. All results are static decode of supplied artifacts. Static analysis does not prove retail behavior.

---

## 6. Security Impact Assessment

1. **No verified authorization defect is demonstrated.** In the fully decoded NS `ns:web` path, the ProcessMessage enforces: input length >= `0x10`, SFCI magic, command-ID range (`0x1f34..0x1f3f`) with error `0x1ba0a` for out-of-range IDs. The switched handler `0x17e658` additionally checks NN results and a returned buffer length against `0x10`. The applets do not send command `0x1f36`, and the server does not implement it (both agree).

2. **Remaining exposure is unknown, not proven absent.** Handler-level bounds depend on the CMIF request-context reader methods, which were not decoded. A defect could exist in those methods or in any unaudited handler. The correct statement is: "not found in the inspected subset."

3. **Virtual-dispatch ProcessMessage functions** (the UNKNOWN rows in Section 4.7) all perform the standard three header checks before dispatch (VERIFIED for each cited PM prologue), but their per-command validation lives inside the indirectly called object and is UNKNOWN.

4. **Service-name-to-dispatcher binding gaps** for `bsdsocket`, `nifm`, `settings`, and `ldn` mean the security properties of their dispatchers are established for the PM functions themselves, but which acquired service name reaches which PM is not fully proven. This limits per-service authorization conclusions.

5. **`fsp-srv` and `csrng` are not assessed at all.** They are acquired by the applets but have no server artifact at any build. No claim of safety or of vulnerability is made for them.

6. **No privilege escalation, memory-safety issue, information disclosure, or denial-of-service is demonstrated or implied by any finding in this report.**

---

## 7. Counter-Evidence and Alternative Explanations

1. **Alternative for the NS join:** The NS switch `0x17e5f8` could belong to another NS-hosted service using the same command range. Counter-evidence: the eleven-command set matches the applets' eleven `ns:web` builders with identical spacing and identical absent slot `0x1f36`; the name `ns:web` is directly referenced at `0x178bd4` and `ns:sweb` at `0x178c8c` in NS `.text`; both are registered from the same helper family. This is strong evidence, though the BSS object slots (`0x4c2768`/`0x4c27a8`) are runtime-initialized. The join is labelled VERIFIED because the code+command evidence is independent of the runtime vtable state; a residual risk is noted.

2. **Automated compare-chain decoder risk:** The decoder could follow an unintended branch. Mitigation: it reproduced the hand-disassembled NS table switch (12 slots, byte-table permutation) and the hand-disassembled `ssl` 5-command table exactly. All entries are from actual branch instructions, not guessed. A false join between applet and server command IDs remains possible where only a range/count coincidence exists (not for the NS join, which has an explicit set match).

3. **"No static switch" does not mean absent validation.** For example, `bsdsocket` PM `0x6fc40` only accepts command 0 (`cbz`) and delegates to `0x6fd60` via virtual methods. The rest of the object's command handling could be a generated switch elsewhere. The UNKNOWN rows should not be read as missing validation.

4. **The `0x1f36` gap** could be a deliberately reserved command rather than "unimplemented." In either case, the server returns error `0x1ba0a` for it, and the applets do not send it.

5. **Prior-report register drift.** The 23.6.0 NS builders use `w2` for the command-ID argument, not `w3` as stated for a 23.0.0 marshaller in Phase 4. This confirms that per-callsite register verification is necessary; no Phase 4 register claim was used unverified for the server join.

6. **Could `ns:web` command arguments be page-uninfluenced?** The dispatch decode cannot answer this. Whether any argument to any command originates from remote page content requires dataflow analysis not performed here. The reachability section marks this as UNKNOWN.

7. **Is the common PM header-validation pattern sufficient?** The three checks (size, magic, command range) prevent: undersized messages, non-CMIF messages, and out-of-range command IDs. They do not prevent malformed data within a valid-range command. Per-handler validation is therefore critical — and was audited for only one handler.

---

## 8. Missing Artifacts

| Missing item | Impact | Recoverable from available set? |
|---|---|---|
| **`fsp-srv` (FS) server binary** at any build (23.0.0 / 23.5.0 / 23.6.0) | Hard blocker for the applets' `fsp-srv` commands, including the certBlocklist file-read chain | No. FS (`0100000000000000`) is not in the 23.6.0 extraction (which begins at `...0006`). |
| **`csrng` (spl) server binary** at any build | Hard blocker for `csrng` commands | No. spl is not a standalone title in the available set. |
| **23.0.0 and 23.5.0 server binaries** for NS, `ssl`, `bsdsocket`, `nifm`, `settings`, `ldn` | Needed for 23.5.0-to-23.6.0 command-stability confirmation | No. Only 23.6.0 server images exist. |
| **Service-name registration metadata** for `bsdsocket`, `nifm`, `settings`, `ldn` | Needed to bind each PM to a service name | Partially. The 23.6.0 images contain the name strings in `.rodata` but no direct `adrp+add` code references were found. |
| **Request-context vtable method implementations** | Needed for handler-level bounds-check audit | Yes, in principle (the vtable methods are in the same images), but were not decoded in this phase. |
| **Exhaustive applet client command inventory** for interface-specific marshallers | Only the shared-marshaller subset (22 unique IDs) was extracted | Yes, recoverable from the 23.6.0 applet images. |
| **Program NCA SHA-256** for primary applets | Only extracted `main.nso/main.npdm` available | No standalone NCAs present. |
| **Nintendo signatures / NCA authenticity** | Integrity is archive-relative only | No signature verification material available. |
| **Runtime / dynamic traces** | Static-only analysis | No runtime test was performed. |

---

## 9. Unresolved Questions

1. **ProcessMessage-to-service-name binding** for `bsdsocket` (which PM serves `bsd:a` vs `sfdnsres` vs `nsd:u`?), `nifm` (which PM serves `nifm:s`?), `settings` (which PM serves `set:sys` vs `set`?), and `ldn` (which PM serves `ldn:m` vs `lp2p:m`?).
2. **Is `ssl` PM `0x1f230` the `ssl` service or the `ssl:s` service?** (Current join is INFERRED from the 5-command shape and hosted-name set.)
3. **What bounds checks do the request-context vtable read methods perform** (the `[x8+0x20/0x28/0x38/0x48/0x50]` callees)? This is the remaining critical authorization question for every decoded handler.
4. **Which client command IDs do the applets send to `ssl`, `bsd:a`, `sfdnsres`, `nsd:u`, `nifm:s`, `ldn:m`, `lp2p:m`, `set:sys`, `set`?** (Interface-specific marshallers not extracted.)
5. **Are any `ns:web`/`ns:sweb` command arguments influenced by remote page content?** If so, which command IDs carry page-derived data?
6. **Did server command tables change between 23.5.0 and 23.6.0?** (No 23.5.0 servers available to check.)
7. **What are the `fsp-srv` and `csrng` handlers?** Cannot be answered from available artifacts — hard blocker.
8. **What do the remaining ~900+ interface-specific SFCI builders in the applets target?** The shared-marshaller subset covers only 22 of the estimated ~931+ client builders.

---

## 10. Final Conclusion

The 23.6.0 server-side CMIF dispatch was decoded for the NS interfaces acquired by the browser applets:

- **`ns:web` / `ns:sweb`:** ProcessMessage `0x17e4dc`, switch `0x17e5f8`, 11 implemented command IDs (`0x1f34..0x1f3f` excluding `0x1f36`), with exact handler addresses and a VERIFIED client-command join in both 23.6.0 applets. The 23.5.0 applets' client builders match exactly (same 11 IDs, same marshaller), confirming client-side command stability across the most recent build pair.

- **`ns:vm`:** ProcessMessage `0x17d9d4`, switch `0x17daec`, 6 implemented command IDs (`0x4b0..0x4b2`, `0xc1c..0xc1e`), VERIFIED.

- **`ssl`:** ProcessMessage `0x1f230`, switch `0x1f340`, 5 commands (`0..4`), switch VERIFIED, name join INFERRED.

- **`bsdsocket`, `nifm`, `settings`, `ldn`:** SFCI-validating ProcessMessage functions located (9, 6, 6, 13 respectively) and their static command switches partially decoded. Service-name binding and virtual-dispatch handler resolution remain UNKNOWN.

Handler-level authorization was audited for one NS handler (`0x17e658`, command `0x1f34`): it checks NN results from vtable calls and validates a returned buffer length against `0x10` before use. No unchecked client-supplied length, offset, handle, or flag was found in the inspected handler. The request-context vtable methods that perform the actual bounds arithmetic were not decoded. **No authorization defect was found in the inspected subset.** This does not prove the absence of defects in unaudited handlers or vtable methods.

**`fsp-srv` and `csrng` remain a hard blocker at every available build.** No server binary exists for either service. No dispatch, handler, or authorization claim is made.

Because a meaningful subset of the acquired services is decoded and verified (NS fully; ssl partially; four other servers inventoried) while the remaining services, name bindings, handler-level bounds, vtable method implementations, build-stability checks, and two acquired services are incomplete or blocked, the single unambiguous verdict is:

### FINAL VERDICT: **PARTIAL_MAP**

*To advance beyond PARTIAL_MAP:*
1. *Decode the request-context vtable methods used by all handlers to establish bounds-check coverage.*
2. *Complete service-name-to-ProcessMessage binding for `bsdsocket`, `nifm`, `settings`, `ldn`, and `ssl`.*
3. *Extract the full per-service client command-ID inventory from the interface-specific marshallers.*
4. *Obtain `fsp-srv` (FS) and `csrng` (spl) server binaries at any available build.*
5. *Obtain 23.0.0/23.5.0 server binaries to confirm server-side command stability.*
6. *Perform dataflow analysis to determine which command arguments are influenced by page content.*
7. *Add runtime reachability confirmation.*

All analysis in this report is **static** decode of supplied artifacts. It is not a runtime test and does not prove retail-console behavior. No test was performed against any console. **No authorization defect, exploit primitive, privilege escalation, or jailbreak is demonstrated or implied.**
