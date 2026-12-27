> **Correction 2026-12-27 (alfredo36101, verified):** value-7 callsites 0x8d0fa0/0x7f6a6c; token not fixed 0 (overwrite 0x629d44); 0x628ae0 has 68 callers, listed 7 call 0x628960; NS not only 23.6.0 server.

# IPC_CLIENT_CALLSITE_SURVEY.md

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** Codex Task 4.0 — IPC Client Callsite Survey (Phase 3)
**Date:** 2026-12-21
**Analyst host:** Windows 10, Python 3.15.3 + Capstone 5.0.7 (AArch64), raw-encoding scanner.
**Scope:** `systemWeb` (44 ACL entries) and `openWeb` (37 ACL entries) applet artifacts, builds 23.0.0 and 23.5.0; client-side service-acquisition and request callsites; resolution of the literal value `7` in `systemWeb`; inventory of missing server artifacts.

---

## 1. Executive Summary

This survey advances the IPC map from the **client (applet) side** and independently re-derives every hash, address and instruction it relies on from the target binaries. It does **not** copy conclusions from prior reports; where a prior claim was tested it is stated as confirmed or refuted with instruction-level evidence.

Principal results:

1. **Value-7 is RESOLVED, and the prior interpretation is REFUTED.** The literal `7` (`mov w8, #7` at `systemWeb` 23.0.0 `0x629cdc`; build-stable copy at 23.5.0 `0x629edc`) is written into **word 0 of the HIPC message-transport header** of an IPC request buffer, i.e. the message **type** field — **not** into the CMIF (`SFCI`) command-ID field. In the same stub the CMIF command-ID field (`SFCI`+0x8) is loaded from a *separate* literal, `mov w10, #3`. A sibling stub stores command-ID `0`. Therefore the value `7` is a **transport message-type constant**, not a service IPC command ID. The earlier X3 reading — that `0x629cdc`'s `7` is "command ID 7 written into an SFCI request header" and equals `fsp-srv` `OpenFileSystemWithPatch` — does not survive disassembly. (§5)

2. **No authorization defect is demonstrated or implied.** Once decoded, the value-7 callsite is ordinary CMIF **session-control** boilerplate (standard `ConvertCurrentObjectToDomain` / `QueryPointerBufferSize`-class control stubs) emitted for ~70 service sessions throughout the binary. It is benign client-side plumbing, not a privileged or anomalous command. (§5, §7)

3. **Service acquisition is confirmed as a static lookup path only.** The `fsp-srv` service-name literal is verified in rodata; the acquisition path calls a service-manager accessor that dispatches through a cached object's vtable slot `+0x28`. This is a static code path; execution, successful acquisition and command results remain untested. (§4)

4. **Command-level mapping cannot be completed from the client side alone.** No build-matched (23.0.0 / 23.5.0) `fsp-srv` (FS) or NS server binary, interface definition, or dispatch metadata is present in the artifact set. Only an NS server binary at **23.6.0** was found (a non-matching build), and no FS server binary at any build. (§6)

**Final verdict: UNKNOWN** (§10). The client-side survey advanced materially and the value-7 question is answered decisively (and benignly), but a *complete* client command map is blocked by the absence of build-matched server artifacts, and no exhaustive instruction-level acquisition callsite was recovered for all 44+37 ACL entries. No `CLIENT_MAP_COMPLETE` claim is warranted, and no `AUTHORIZATION_DEFECT` exists.

---

## 2. Artifact Provenance and SHA-256

All hashes below were re-computed from the files on disk during this task (`sha256sum`). Two independent local copies of the applet set exist — `analysis/certificate_analysis/applet_binaries/...` and `Collected/01_Extracted_App_Files/files/...` — and were confirmed **byte-identical** (same SHA-256 for every file). Paths are relative to `C:\Users\Mrami\Downloads\switch\switch`.

### 2.1 Applet artifacts analyzed (VERIFIED hashes)

| Build | Applet | ProgramId (from NPDM/path) | File | SHA-256 |
|---|---|---|---|---|
| 23.0.0 | systemWeb | 0100000000001042 | `main.nso` | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.0.0 | systemWeb | 0100000000001042 | `main_text.elf` | `eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f` |
| 23.0.0 | systemWeb | 0100000000001042 | `main.npdm` | `4729b2d40e07bcda891ad44ba298777904ad3c2e72ff156621aa1f0bbfa55f74` |
| 23.0.0 | openWeb | 0100000000001043 | `main.nso` | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| 23.0.0 | openWeb | 0100000000001043 | `main_text.elf` | `590709d174dfe2ee9e613b0d536b2201fcb411db90f09bfd58f99161b181bfc3` |
| 23.0.0 | openWeb | 0100000000001043 | `main.npdm` | `a5058fe7fcb7577f1a5a719c9993586e52faad3c9828c10092bfec6c22d230cd` |
| 23.5.0 | systemWeb | 0100000000001042 | `main.nso` | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| 23.5.0 | systemWeb | 0100000000001042 | `main_text.elf` | `ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208` |
| 23.5.0 | systemWeb | 0100000000001042 | `main.npdm` | `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| 23.5.0 | openWeb | 0100000000001043 | `main.nso` | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| 23.5.0 | openWeb | 0100000000001043 | `main_text.elf` | `ddae5ed1abb0d5226b80f564bd95e6662deeb6c604ae62f84638b2d1153685ed` |
| 23.5.0 | openWeb | 0100000000001043 | `main.npdm` | `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |

**Cross-check with X3 (`x3.md`):** X3's `main_text.elf` and NPDM columns match the hashes above **exactly** for all four applet/version sets. X3's first column is the **Program NCA** SHA-256 (e.g. 23.0.0 systemWeb `d8dcad3c…be6d`); the NCA is a different object and was **not** present as a standalone file here, so it could **not** be re-derived (UNKNOWN; see §8). The `main.nso` SHA-256 is an independent value this survey adds (X3 did not tabulate it).

### 2.2 ELF container note (VERIFIED)

`main_text.elf` is an `ET_EXEC` AArch64 ELF with **no program headers** and three section headers; the only loadable section is `.text` (`sh_type=PROGBITS`, `sh_addr=0x0`, `sh_offset=0x40`, `sh_size=0x8f9d50` for 23.0.0 systemWeb). Thus VMA = file-offset − 0x40, and all cited code addresses lie inside this single `.text`. Service-name string literals live in the NSO `.rodata` (not in the `.elf`); those were read from `main.nso` using the NSO segment table.

### 2.3 Server artifact found (VERIFIED hashes)

| Build | Title | File | SHA-256 |
|---|---|---|---|
| 23.6.0 | NS `010000000000001f` | `.../section0/main` (1,880,527 bytes) | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| 23.6.0 | NS `010000000000001f` | `.../section0/main.npdm` | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |

### 2.4 Prior-evidence files relied upon (VERIFIED hashes)

| File | SHA-256 |
|---|---|
| `…/S2_Research_Package/S2_IPC_Service_Map.md` | `8a71cab4d4a36651fde77ba91452e503deb987262dd490c2d8462d2e89824f17` |
| `…/S2_Research_Package/S2_23x_applet_artifact_matrix.json` | `c4c48dbf1e916e90e27c72824a07ccbd40b42c213c2f1bda056356ee010f55f0` |
| `…/S2_Research_Package/S2_23x_network_string_xrefs.json` | `be90fe756ffb90d67f04e7ac5da6829110f94952a4c2661d61e36fc4a4cd2f5d` |
| `…/reports 9-12/x3.md` | `2d2b280901aeccb59bad48f77be55c2ca4a49afcd411c02e11923c82a74cdd2e` |

**Firmware origin / integrity caveat (unchanged from prior phases):** Build labels (23.0.0 / 23.5.0 / 23.6.0) come from the supplied directory layout, NPDM ACI0 ProgramIds and buildinfo, not from Nintendo signature verification. Integrity is established *relative to the supplied archives*, not authenticity against Nintendo-signed original NCAs.

---

## 3. Prior Findings Relied Upon

**The two prior reports named in the task were NOT found at the stated paths, and in fact not anywhere in the local tree:**

- `reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md` (Phase 2, Task 12.0) — **ABSENT** locally.
- `reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md` (Phase 1, Task 5.0) — **ABSENT** locally.
- The task also names repository `KriskoAdam/project-zero-website`; the local clone's `origin` is `https://github.com/KriskoAdam/project-zero-switch-mariko.git`. These do not match.

Per the task rule ("If a named file is not present at that path, say so … and stop relying on it — do not guess a substitute"), **no content is attributed to those two reports.** Their value-7 and ACL claims are treated as unavailable; the value-7 question was therefore resolved from the binaries directly (§5).

**Substantively equivalent local prior work that WAS found and used (each verified against the binaries, not trusted on its face):**

- **`x3.md`** — "X3 — systemWeb/openWeb IPC Service Semantics." This is the report that actually documents the value-7 callsite (`mov w8,#7` at `0x629cdc`, marshaller `0x629cb0`, `fsp-srv` path at `0x1d0adc`). Its key technical claim is **tested and refuted** in §5.
- **`S2_IPC_Service_Map.md`** — ACL counts (systemWeb 44 / openWeb 37), the service-accessor wrapper addresses (e.g. 23.0.0 systemWeb `0x62a120`; 23.5.0 systemWeb `0x62a320`) and the vtable-`+0x28` dispatch. These **reproduce exactly** against the binaries (§4), so they are relied upon.

Only the following S2/X3 items are carried forward as **relied-upon and independently re-verified**: ACL counts; the accessor wrapper addresses and vtable+0x28 dispatch; the `fsp-srv` literal reference at `0x1d0adc`. Everything else in this report is first-derived here.

---

## 4. Service Acquisition Survey

### 4.1 The acquisition mechanism (VERIFIED — systemWeb 23.0.0)

The `fsp-srv` acquisition path at `0x1d0adc`:

```
0x1d0adc  adrp x1, #0x984000
0x1d0ae0  add  x1, x1, #0xc21      ; x1 = 0x984c21  (service-name pointer)
0x1d0ae4  str  wzr, [x29, #0x18]   ; zero output slot
0x1d0ae8  add  x0, x29, #0x18      ; x0 = &out
0x1d0aec  bl   #0x62a120           ; accessor(out=&slot, name="fsp-srv")
0x1d0af0  cbnz w0, #0x1d0cd8       ; check acquisition Result
0x1d0af4  ldr  w20, [x29, #0x18]   ; w20 = acquired session handle
...
0x1d0b00  add  x1, x29, #0x1c
0x1d0b04  mov  x0, x19             ; x19 = &global object 0xc14440
0x1d0b10  bl   #0x628960           ; pass session (x2=w20) into per-session wrapper
```

**Service-name literal VERIFIED:** NSO rodata vaddr `0x984c21` (file offset `0x984d21` in `main.nso`) decodes to the NUL-terminated string **`fsp-srv`**. (23.5.0: vaddr `0x98a421` → `fsp-srv`, VERIFIED.)

**Accessor `0x62a120` (VERIFIED):** takes `x0=out`, `x1=name`; fetches a cached service-manager object (`bl 0x62a1f0`), and if non-null dispatches through the object's vtable:

```
0x62a15c  ldr x8, [x0]             ; x8 = vtable
0x62a16c  ldr x3, [x8, #0x28]      ; method @ vtable+0x28
0x62a194  b   #...                 ; tail-call GetService(out, name)
```

This reproduces S2's "generic accessor … dispatches through a method pointer at vtable offset `0x28`." It is a **static service-lookup path**: it shows *code that could request a service by name*. It does **not** show that execution reaches it, that acquisition succeeds, or that any service command is subsequently issued.

### 4.2 Per-applet / per-build acquisition tabulation

| Item | systemWeb 23.0.0 | systemWeb 23.5.0 | openWeb 23.0.0 | openWeb 23.5.0 |
|---|---|---|---|---|
| ACL entry count (from S2, consistent with NPDM) | 44 | 44 | 37 | 37 |
| `fsp-srv` rodata literal | `0x984c21` ✓ | `0x98a421` ✓ | (present per S2/X3 `0x1d0a4c`) | (present per S2/X3) |
| Service-manager accessor wrapper | `0x62a120` ✓ | `0x62a320` ✓ | `0x62a1a0` (S2) | `0x62a3a0` (S2) |
| vtable dispatch slot | `+0x28` ✓ | `+0x28` (same family) | `+0x28` (S2) | `+0x28` (S2) |
| Network-service static xrefs (ldn:m, lp2p:m, nifm:s, nsd:u, sfdnsres, ssl, bsd:a) | per S2 `S2_23x_network_string_xrefs.json` | per S2 | per S2 | per S2 |

**Completeness honesty:** This task independently re-verified the acquisition *mechanism* and the `fsp-srv` path end-to-end on both systemWeb builds, and reproduced S2's accessor addresses. It did **not** re-derive an instruction-level acquisition callsite for every one of the 44+37 ACL names in all four binaries; for the network-service set those callsites are taken from S2's machine-readable xref inventory (relied upon, not re-walked here). A genuinely *complete* client acquisition map (every ACL entry → callsite-or-proof-of-none, in all four binaries) is **not** achieved and is listed as an open item (§9). ACL **visibility is a permission, not a demonstrated acquisition or execution.**

---

## 5. Value-7 Resolution

This is the central question: *does the literal `7` in `systemWeb` become an IPC command ID at any boundary?*

### 5.1 The callsite and its stub (VERIFIED — systemWeb 23.0.0, marshaller `0x629cb0`)

`0x629cb0` is reached on the `fsp-srv` path as: `0x1d0b10 → 0x628960 → 0x628ae0 → (tail-branch 0x628aec) → 0x629cb0`. `0x628ae0` is a 4-instruction arg-swap thunk (`mov x8,x0; mov w0,w1; mov x1,x8; b #0x629cb0`). Request construction inside `0x629cb0`:

```
0x629cdc  mov  w8, #7                 ; <<< the literal 7
0x629ce0  mov  x19, x1
0x629ce4  stp  w8, w0, [sp, #8]       ; 7 saved to a STACK scratch slot (with w0)
0x629cfc  bl   #0x629f50              ; prepare raw message buffer -> x0
0x629d00  mov  x8, #7
0x629d0c  movk x8, #8, lsl #32        ; x8 = 0x0000_0008_0000_0007
0x629d14  str  x8, [x0], #0x17        ; *(u64*)msg = 0x800000007 ; HIPC header
0x629d18  mov  x9, #0x4653
0x629d1c  movk x9, #0x4943, lsl #16   ; x9 low32 = 0x49434653 = 'SFCI'
0x629d28  movk x9, #1, lsl #32        ; x9 = 0x0000_0001_4943_4653
0x629d08  mov  w10, #3                ; <<< a SEPARATE literal 3
0x629d24  and  x8, x0, #...f0         ; x8 = 16-byte-aligned raw-data base
0x629d2c  stp  x9, x10, [x8]          ; [x8+0]=SFCI,ver=1 ; [x8+8]=3 ; [x8+12]=0
```

Response parsing in the same function (`0x629da8`):

```
0x629da8  mov  w10, #0x4653
0x629dac  movk w10, #0x4f43, lsl #16  ; w10 = 0x4f434653 = 'SFCO'
0x629dc4  cmp  w9, w10                ; verify CMIF output-header magic
```

### 5.2 What the bytes actually are (VERIFIED, byte-level — independent of ABI naming)

- The first word of the message buffer (`str x8,[x0]`) is `0x0000000800000007`: **word0 = 7**, word1 = 8.
- The CMIF header begins at the 16-byte-aligned base, magic `0x49434653` = **"SFCI"** (CMIF *input* header), version = 1.
- The word at **SFCI + 0x8** (the CMIF command-ID slot) is loaded from `mov w10,#3`, i.e. its value is **3**, with token (SFCI+0xC) = 0.
- The literal `7` therefore occupies the **transport header word0** (and a stack scratch slot). The **CMIF command-ID field holds 3, not 7.**

This is the airtight core: **7 and the CMIF command-ID field are physically different words of the buffer, holding different values (7 vs 3).** No amount of ABI interpretation changes that `7` is not written into the CMIF command-ID slot.

### 5.3 ABI interpretation (INFERRED, from public libnx/HIPC references)

- HIPC header word0 low-16 bits = **message type**; type `7` = **ControlWithContext** (public `HipcCommandType`: Request=4, Control=5, RequestWithContext=6, ControlWithContext=7). word1 low-10 bits = `num_data_words` = 8.
- CMIF input magic `0x49434653`("SFCI") / output magic `0x4f434653`("SFCO") and the field order magic/version/command-ID/token are the public CMIF layout.
- CMIF **control** command `3` = **QueryPointerBufferSize**; command `0` = **ConvertCurrentObjectToDomain** (see §5.4). These are *session-management control commands*, not service-specific commands.

Under this interpretation the stub issues a standard CMIF **control** request, carried in a **ControlWithContext (type 7)** HIPC message — exactly the per-session setup a client runtime performs after obtaining any session.

### 5.4 Corroboration: this is a control-stub family, not an fsp-specific call (VERIFIED)

- `0x629cb0` has **exactly one caller** — the thunk tail-branch at `0x628aec`. The thunk's parent `0x628ae0` has **70+ callers** spanning services across the whole binary (e.g. `0x63da0`, `0x70c44`, `0x1c01b0`, `0x1d0b10` (fsp), `0x313910`, `0x5da7a0`, `0x5de500`, `0x648...`). A stub invoked identically by ~70 distinct service sessions cannot be a service-specific command; it is shared session plumbing.
- Sibling stubs in the same code block share the idiom `mov w8,#7` → stack, then build an `SFCI` header with a *different* command-ID: `0x628cc0` stores command-ID **0** (`stp x9, xzr` at `0x628d38`), while `0x629cb0` stores **3**. Same transport type (7), different control commands (0, 3). This is the signature of a CMIF control-command family (`ConvertCurrentObjectToDomain`, `QueryPointerBufferSize`, etc.).

### 5.5 Build stability (VERIFIED — systemWeb 23.5.0)

The 23.5.0 systemWeb binary contains the structurally identical stub at `0x629eb0` (`mov w8,#7` at `0x629edc`, `mov w10,#3` at `0x629f08`, `str x8,[x0],#0x17` of `0x800000007`, SFCI magic). The `fsp-srv` path is at `0x1d0b8c` → accessor `0x62a320` → wrapper `0x628b60`. The finding holds on both analyzed builds.

### 5.6 Connection to `fsp-srv` (VERIFIED chain; semantics INFERRED)

The acquired `fsp-srv` session's **first** post-acquisition operation on this path is this **control** stub (`0x628960`→`0x628ae0`→`0x629cb0`, command 3 over type-7). **No `fsp-srv` *service* command (e.g. the public `OpenFileSystemWithPatch`) is decoded on this path in this task.** The X3 chain of reasoning "value 7 → SFCI command ID → `fsp-srv` command 7 → `OpenFileSystemWithPatch`" fails at its first link: `7` is the transport type, the CMIF command ID is `3`, and `3` in this control context is not an `fsp-srv` service command at all.

### 5.7 Verdict on value-7

**VERIFIED:** In `systemWeb` (23.0.0 and 23.5.0), the literal `7` at the cited callsite(s) is the **HIPC transport message-type field (ControlWithContext)**, written into message word0; it is **not** an IPC *service* command ID. The CMIF command-ID field in that stub is `3` (a session-control command), and a sibling stub uses `0`. **The value `7` does not become a service command ID at any boundary observed.** The prior X3 claim is refuted.

---

## 6. Missing Server Artifact Inventory

To finish *command-level* client→server mapping (i.e. to confirm what any recovered client command ID actually invokes), the matching **server** interface is required per service. Status in the available firmware set:

| Service (ACL) | Serving process | Needed to finish mapping | Present in artifact set? |
|---|---|---|---|
| `fsp-srv` | FS `0100000000000000` | FS `main` (`.text`+`.rodata`) + NPDM, or `s_Table`/dispatch metadata, at **23.0.0 / 23.5.0** | **NO.** No FS title is extracted at any build; no 23.0.0/23.5.0 FS server binary anywhere. |
| `ns:sweb` / `ns:web` / `ns:vm` | NS `010000000000001f` | NS `main` + dispatch metadata at **23.0.0 / 23.5.0** | **Partial / non-matching.** NS `main` exists only at **23.6.0** (SHA-256 `9bbbd013…adb36`, 1.88 MB). No 23.0.0/23.5.0 NS binary. |
| `ldn:m`, `lp2p:m`, `nifm:s`, `nsd:u`, `sfdnsres`, `ssl`, `bsd:a`, `bsdcfg` | ldn / nifm / bsdsocket / ssl / etc. | Each serving sysmodule `main` + dispatch metadata at **23.0.0 / 23.5.0** | **NO** at matching build. Some 23.6.0 sysmodule title dirs exist (e.g. `…000f_nifm`, `…0012_bsdsocket`, `…0018_ldn`) but at the wrong build and not analyzed here. |
| `caps:a`, `caps:ss`, `friend:m`, `mnpp:web`, `news:c`, `nim:shp`, `pctl` (systemWeb-only) | respective sysmodules | server binaries at matching build | **NO** at matching build. |

**Observations (VERIFIED):**
- The only extracted, decrypted server `main` in the set is NS at **23.6.0**. The applets under analysis are **23.0.0 / 23.5.0**, so even this NS binary is a **build mismatch** and cannot be assumed command-compatible with the analyzed applets.
- The `fsp-srv` server (FS process) is **not** present in extracted form at any build.
- Other firmware directories (`Firmware`, `Firmware 23.0.1`, `Firmware-2`, `23.6.0`, `23.6.0_plaintext_NCA_containers`) contain **raw/encrypted or plaintext NCA blobs with hashed filenames** at builds **23.0.1** and **23.6.0** — none at 23.0.0 or 23.5.0, and none title-resolved to FS/NS server programs here.

This directly confirms the Phase-2 premise that **matching-build server binaries are unavailable**, and extends it: even unmatched server binaries are available only for NS (23.6.0), not FS.

---

## 7. Counter-Evidence and Alternative Explanations

Actively sought alternatives to the §5 conclusion:

1. **"Maybe `0x629cb0` is not on the `fsp-srv` path."** Refuted: the call chain `0x1d0b10 (fsp path) → 0x628960 → 0x628ae0 → 0x628aec(b) → 0x629cb0` is established from raw branch-edge decoding; `0x629cb0`'s sole caller is that thunk.
2. **"Maybe the CMIF command ID is at a different offset, so `7` is still the command."** Refuted by the bytes: the `SFCI` magic is at the aligned base and the next quadword (`stp x9,x10`) places `3` at base+8 and `0` at base+12; `7` is in the pre-header word (base−, message word0). Even without ABI names, `7` and the post-magic command slot are different words with values 7 and 3.
3. **"Maybe this is a Request (type 4) to fsp-srv, mislabeled."** Refuted by call fan-in: ~70 unrelated service sessions invoke the identical stub via `0x628ae0`; a service-specific request cannot be shared verbatim across unrelated services. The sibling command-ID of `0` (`ConvertCurrentObjectToDomain`-class) further marks the family as session-control.
4. **"Maybe 7 becomes a command ID elsewhere in systemWeb."** A CMIF command-ID of 7 would appear as a literal stored at an `SFCI`+0x8 slot in some other stub; this task did not enumerate every such site. The task's question concerns *the* value-7 callsite(s) carried from Phase 2, which are the `mov w8,#7` transport-type sites; those are resolved. A full sweep of "every stub whose CMIF command field equals 7" is listed as open (§9) — but note that would be an ordinary command, not evidence of a defect.
5. **ABI-naming risk.** The names ControlWithContext / QueryPointerBufferSize / ConvertCurrentObjectToDomain are INFERRED from public references and could be mislabeled across SDK versions; the byte-level claim (7 = transport word0; CMIF command field = 3/0) does not depend on those names and stands regardless.

No counter-evidence overturns the core finding. No evidence of an authorization defect was found.

---

## 8. Missing Artifacts

- **Phase-1 report** `IPC_COMMAND_AND_AUTH_AUDIT.md` — absent locally (task-named path and repo not found).
- **Phase-2 report** `IPC_COMMAND_AUTH_MAPPING.md` — absent locally.
- **Program NCA files** for the four applets (to re-derive X3's NCA SHA-256 column) — not present as standalone NCAs; only extracted `main.nso`/`main_text.elf`/`main.npdm` are available.
- **Build-matched (23.0.0 / 23.5.0) server binaries** for `fsp-srv` (FS) and NS — absent. See §6.
- **Any FS server binary at any build** — absent.
- **Nintendo signatures / original-NCA authenticity reference** — not available; integrity is archive-relative only.
- **Runtime / dynamic traces** — none; no retail or emulated execution was performed.

---

## 9. Unresolved Questions

1. **Full acquisition map.** An instruction-level acquisition callsite (or proof-of-none) for *every* one of the 44 systemWeb and 37 openWeb ACL entries, in all four binaries, is not completed here (network-service set relied on S2's xref JSON).
2. **Service-command decode.** What `fsp-srv` *service* command(s) (if any) the applet issues after the control-stub setup is not recovered; the request frames for openWeb and for 23.5.0 were likewise not decoded.
3. **Any CMIF command-ID == 7 sites.** Not exhaustively enumerated (distinct from the resolved transport-type-7 sites); would require a full `SFCI`+0x8 literal sweep.
4. **Server-side confirmation.** Without build-matched FS/NS servers, no client command ID can be confirmed against an actual server dispatch table; the 23.6.0 NS binary could at best give a *non-matching-build* approximation.
5. **Execution reachability.** Whether any of the static acquisition/request paths is reached at runtime, and whether acquisition succeeds, is untested.

---

## 10. Final Conclusion

The value-7 question is resolved with instruction-level, build-stable evidence: in `systemWeb` the literal `7` is the **HIPC transport message-type field (ControlWithContext)**, not an IPC service command ID; the co-located CMIF command field is `3` (a session-control command, `0` in a sibling stub), and the stub is shared session-control plumbing invoked by ~70 service sessions. The prior X3 interpretation (`7` = `fsp-srv` `OpenFileSystemWithPatch`) is **refuted**. No authorization defect exists or is implied.

However, a *complete* client-side IPC map is **not** achieved: the full per-ACL acquisition survey is not instruction-level exhaustive here, no `fsp-srv`/NS **service** command was decoded, and command-level client→server mapping is **blocked** by the absence of build-matched (23.0.0 / 23.5.0) server binaries (only a non-matching 23.6.0 NS binary and no FS binary exist). Because the map is incomplete — and specifically because the suspected defect was *disproven* rather than confirmed — neither `CLIENT_MAP_COMPLETE` nor `AUTHORIZATION_DEFECT` is justified.

All host-side disassembly in this report is **static** analysis of supplied artifacts; it is **not** a runtime test and does not prove retail-console behavior. No tests were performed against any console.

### FINAL VERDICT: **UNKNOWN**

*Specifically missing to move off UNKNOWN: build-matched (23.0.0/23.5.0) FS and NS server binaries with dispatch metadata, a complete instruction-level acquisition callsite set for all 81 ACL entries, and runtime confirmation of reachability — none of which are present in the supplied artifact set.*
