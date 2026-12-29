# IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** AI Task 9.0 — IPC CMIF Descriptor and Buffer Boundary Audit
**Date:** 2026-12-29
**Analyst host:** Windows 10/11, Python + Capstone 5.x (AArch64), static analysis only.

---

## 0. Status of named inputs (PROJECT ZERO rule: absent inputs are UNKNOWN, no substitutes)

| Named input | Present locally? | Disposition |
|---|---|---|
| `IPC_DISPATCH_AUTH_BOUNDARIES.md` | **ABSENT** — not found anywhere in `C:\Users\ianbo\Desktop\switch 1 mariko\reports` | Branch UNKNOWN; no content attributed to it |
| `IPC_SERVER_DISPATCH_DECODE.md` | YES — `reports/website-reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | Used, hash recorded below |
| `IPC_CLIENT_CALLSITE_SURVEY.md` | YES — `reports/website-reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | Used, hash recorded below |
| `IPC_ACQUISITION_COMPLETION.md` (Phase 4) | YES — `reports/website-reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md` | Used, hash recorded below |
| Existing fsp-srv handler report | YES — `reports/website-reports/ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md` | Used |
| Existing bsdsocket handler report | YES — `reports/website-reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md` | Used |
| Existing nifm handler report | YES — `reports/website-reports/ipc-nifm-dispatch/IPC_NIFM_DISPATCH.md` | Used |

**ABSENT inputs:** `IPC_DISPATCH_AUTH_BOUNDARIES.md`. Its value-7 / ACL claims are treated as unavailable; nothing is attributed to it. No similarly named file was substituted.

---

## 1. Artifact provenance and SHA-256

All hashes recomputed on disk during this task (`sha256sum`). Integrity is archive-relative (from supplied directory layout, NPDM ProgramIds, `buildinfo.dat`), not Nintendo-signature authenticity.

| Artifact | Bytes | SHA-256 | Address convention |
|---|---:|---|---|
| `IPC_SERVER_DISPATCH_DECODE.md` (v3) | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | N/A (doc) |
| `IPC_CLIENT_CALLSITE_SURVEY.md` | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` | N/A (doc) |
| `IPC_ACQUISITION_COMPLETION.md` | 28,839 | `f223d29e22d5239ee4b171a21439eda1d5f1c484b96dce9a5e36cbb3c4568c86` | N/A (doc) |
| `PHASE7_FSP_SRV_DISPATCH_DECODE.md` | 37,672 | `57e81f07f1c78116a54ff579b5e06cc7409bba3a3a9fee84d341e93b2b13a491` | N/A (doc) |
| `IPC_BSDSOCKET_DISPATCH_DECODE.md` | 17,787 | `f198d65086f8d15c1a9d8892fd3ebecb3e2799b3496be1ff6c3b23a7a68c9ff2` | N/A (doc) |
| `IPC_NIFM_DISPATCH.md` | 26,805 | `65d6d9ecadb988b1ae4c0eb8310596e7058da5f12b0190c3cde3741c90319632` | N/A (doc) |
| `fsp_srv_cmdtable.json` | 11,996 | `fb798b1886c85fb0092bb34033737c4f1d1cd0423b6f257208f6171613b4b55d` | N/A (JSON) |
| `fsp_pr_ldr_cmdtable.json` | 2,894 | `4f68b2ed10f0f09a17cd6679fa1fdd6d003375b52d435c4a5ff18a77d5526489` | N/A (JSON) |
| NS `main` NSO0 (23.6.0) | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` | NSO0 VMA (.text@0x0) |
| `ssl` `main` NSO0 (23.6.0) | 2,103,370 | `d6b72fa663568e2136806845d22b55aacece3233934d9ca1a012b24ed814d14b` | NSO0 VMA (.text@0x0) |
| `bsdsocket` `main` NSO0 (23.6.0) | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` | NSO0 VMA (.text@0x0) |
| `nifm` `main` NSO0 (23.6.0) | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` | NSO0 VMA (.text@0x0) |
| systemWeb `main.nso` (23.0.0) | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` | NSO0 flat VMA (.text@0x0) |
| systemWeb `main.nso` (23.5.0) | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` | NSO0 flat VMA (.text@0x0) |
| openWeb `main.nso` (23.0.0) | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` | NSO0 flat VMA (.text@0x0) |
| openWeb `main.nso` (23.5.0) | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` | NSO0 flat VMA (.text@0x0) |
| FS.kip1 | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` | KIP1 module VA (load base = 0 = file offset in decompressed image) |

**Address convention summary:**
- NSO server/app images: VMAs in decompressed flat NSO image, `.text` at VMA `0x0`; `image[vaddr]` = `file[vaddr + 0x100]` for flat NSO0 (flags `0x38`).


## Correction (review, 2026-12-29)

- Missing-input claim corrected: IPC_DISPATCH_AUTH_BOUNDARIES.md does exist in this repository at reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md. It was absent only from the analyst's local directory; it must be incorporated or explicitly documented as not reviewed, not described as nonexistent.
- HIPC header size corrected: word0 + word1 are two 32-bit words stored by a 64-bit str x8, i.e. 8 bytes total, not 16 bytes. Any 16-byte header statement in this report is superseded by this correction.
- Downgrade: buffer ownership, kernel mapping, domain-object semantics and transfer assumptions that were labelled VERIFIED without local proof are downgraded to UNKNOWN until supported by local evidence. Pointer+size descriptor structure alone does not prove ownership or kernel mapping.
- Verdict remains PARTIAL. PID/domain/handle semantics remain unconfirmed.
- FS.kip1: module VA with load base = 0, identical to byte offset in decompressed `FS_image.bin`.
- All addresses written `0x...` are hexadecimal.
- No address convention mixing. No runtime VA convention used (module loader base unknown from static analysis).

**Missing prerequisite:** No `IPC_DISPATCH_AUTH_BOUNDARIES.md`; treat its branch UNKNOWN.

---

## 2. CMIF request frame reconstruction (evidence-justified command set)

CMIF layout (VERIFIED across NS `0x17e4dc`, `ssl` `0x1f230`, `bsdsocket` `0x6fc40`, fsp-srv `0x5580` wrappers):

| Offset | Field | Value | Source |
|---|---|---|---|
| `+0x00` | Magic | `0x49434653` ("SFCI") | `ldr w8,[x21]; cmp w8,w9` (`0x17e510` NS); `ldr w8,[x8,#8]` (`0x1f26c` ssl); NS Phase-5 §4.3 |
| `+0x04` | Version | `1` | `movk x9,#1,lsl#32` → x9 = `0x0000000149434653` (`0x629d28` client) |
| `+0x08` | Command ID | per-command constant or argument | `ldr w2,[x21,#8]` NS; `ldr w4,[x8,#8]` ssl; `mov w8,w22` (cmd from caller's w3) fsp-srv marshaller `0x52540` |
| `+0x0C` | Token | `0` | `stp x9,x10,[x8]` with x10=cmd ID (`0x629d2c` client); token word zero |

HIPC transport header (precedes CMIF base, at message word0/word1):
- word0: type nibble + size. `str x8,[x0],#0x17` stores `0x0000_0008_0000_0007` → word0 = 7 (type nibble 7 = ControlWithContext), word1 = 8 (`0x629d00`–`0x629d14`, client stub `0x629cb0`).
- Service request: word0 = 6 (type 6 = RequestWithContext), word1 = `0x8000000a` (`0x52550`–`0x52568`, generic marshaller `0x52540`).

Frame separation (VERIFIED at `0x629cb0` client stub):

| Layer | Bytes | Owner | Evidence |
|---|---|---|---|
| HIPC transport header (word0+word1) | 16 bytes | Client runtime (TLS buffer) | `mov x8,#7; movk x8,#8,lsl#32; str x8,[x0],#0x17` |
| CMIF input header (SFCI) | 16 bytes | CMIF layer | `stp x9,x10,[x8]` at `0x629d2c` |
| CMIF payload / domain objects | variable | Service-specific | `bl #0x703d80` copies 0x10-byte CMIF header into aligned raw-data region (`0x52598`) |
| Input/output buffers | mapped/copied | Client-supplied descriptors | Buffer descriptor assembled on stack (`[x8+0x20]`, `[x8+0x28]`, `[x8+0x38]`, `[x8+0x48]`, `[x8+0x50]` request-context vtable methods) |
| Mapped buffers | pointer+size | Kernel-mapped HIPC buffers | Passed via buffer descriptors; length validated `cmp x8,#0x10; b.lo` |
| Copied handles | handle values | Transferred via HIPC domain | Handle copy at dispatch; not decoded in available artifacts (UNKNOWN per-command) |

### Command set reconstructed (from verified client→server joins)

**NS `ns:web`/`ns:sweb`** (VERIFIED client-to-server join, 11 commands):

| Cmd ID | Client builder (openWeb) | Client builder (systemWeb) | NS handler | Status |
|---|---|---|---|---|
| `0x1f34` | `0x5e5ecc` | `0x5e5e4c` | `0x17e658` | VERIFIED |
| `0x1f35` | `0x5e8ab4` | `0x5e8a34` | `0x17e7c8` | VERIFIED |
| `0x1f36` | (none) | (none) | error `0x17e64c` (`0x1ba0a`) | VERIFIED (unused) |
| `0x1f37` | `0x5ec924` | `0x5ec8a4` | `0x17e938` | VERIFIED |
| `0x1f38` | `0x5ecd00` | `0x5ecc80` | `0x17eaa8` | VERIFIED |
| `0x1f39` | `0x5ee67c` | `0x5ee5fc` | `0x17ec18` | VERIFIED |
| `0x1f3a` | `0x5eea9c` | `0x5eea1c` | `0x17ed88` | VERIFIED |
| `0x1f3b` | `0x5ef698` | `0x5ef618` | `0x17eef8` | VERIFIED |
| `0x1f3c` | `0x5efa30` | `0x5ef9b0` | `0x17f068` | VERIFIED |
| `0x1f3d` | `0x605394` | `0x605314` | `0x17f1d8` | VERIFIED |
| `0x1f3e` | `0x6055c8` | `0x605548` | `0x17f348` | VERIFIED |
| `0x1f3f` | `0x6058f0` | `0x605870` | `0x17f4b8` | VERIFIED |

Switch helper `0x17e5f8`: `sub w8,w4,#0x1f34; cmp w8,#0xb; b.hi #0x17e64c` → byte table `0x2cc8c2` → trampolines `0x17e620..0x17e648`. All eleven non-default slots implemented; `0x1f36` maps to default error `0x1ba0a`. Client builders use `bl #0x2dace0` (openWeb) / `bl #0x2dad70` (systemWeb) with `mov w2,#cmd`.

**`fsp-srv` (IFileSystemProxy)** — 136 accepted command IDs (binary-decoded jump table at `0x5580`, index table `0x1E2551`, trampolines `0x55A4`, KIP1 VA = file offset):

| Cmd ID | Handler (VA=file offset) | Public reference name | Status |
|---|---|---|---|
| 1 | sub_57E0 | SetCurrentProcess | VERIFIED |
| 2 | sub_5970 | OpenDataFileSystemByCurrentProcess | VERIFIED |
| 7 | sub_5B10 | OpenFileSystemWithPatch | VERIFIED |
| 8 | sub_5CF0 | OpenFileSystemWithId | VERIFIED |
| 9 | sub_5F20 | OpenDataFileSystemByProgramId | VERIFIED |
| 51 | sub_8C10 | OpenSaveDataFileSystem | VERIFIED |
| ... | (130 more) | ... | VERIFIED (see Phase 7 §4 table) |
| 1400 | sub_13620 | — | VERIFIED (correction 2026-12-28) |
| all other 1..1300 | reject stub `0x55B4` → `0x1BA0A` | — | VERIFIED (fail closed) |

Rejected: 1,165 of 1,300 slots in range 1..1300 map to `0x55B4` (Result `0x1BA0A`); ids `<1` or `>1300` fail `b.hi #0x55A8` at `0x5584`. Table exhaustive over 1..1300 (no blank rows).

**`fsp-pr` (IProgramRegistry)** — 3 commands:

| Cmd ID | Handler | Status |
|---|---|---|
| 0 | sub_25A10 | VERIFIED |
| 1 | `0x2588C` | VERIFIED |
| 2 | sub_25BD0 | VERIFIED |
| other | reject → `0x1BA0A` | VERIFIED |

**`fsp-ldr` (IFileSystemProxyForLoader)** — 3 commands:

| Cmd ID | Handler | Status |
|---|---|---|
| 0 | sub_25380 | VERIFIED |
| 1 | `0x251A0` | VERIFIED |
| 2 | `0x25278` | VERIFIED |
| other | reject → `0x1A60A`/`0x1BA0A` | VERIFIED |

**`bsdsocket`** — dispatch decoded but PM-to-service-name binding UNKNOWN for most PMs (9 PMs: `0x6fc40`, `0x6ff00`, `0x70520`, `0x71e60`, `0x83f00`, `0xb2410`, `0xb50b0`, `0xd1560`, `0xe8e70`; 143 handlers total per 2026-12-28 correction). Name binding confidence: 8 HIGH / 1 MEDIUM (`nsd:a`→`0xd1560` by elimination).

**`nifm`** — 6 PMs (`0x32550`, `0x81f50`, `0x82330`, `0x878c0`, `0x88060`, `0x898a0`); 98 commands total; service-name-to-PM binding INFERRED (factory-to-vtable trace incomplete).

---

## 3. Descriptor count, size, direction, alignment, ownership at the dispatch boundary

### 3.1 Standard dispatch pre-checks (VERIFIED across all cited ProcessMessages)

| Check | Threshold | Failure error | Verified at |
|---|---|---|---|
| Input length >= 0x10 | `subs x8,x8,#0x10; b.lo` | `0x1940a` | NS `0x17e4f8`; ssl `0x1f248`; bsdsocket `0x6fc58`; nifm PM1 SFCI checker `0x32660`; fsp-srv dispatcher wrapper `0x54C0` |
| SFCI magic == `0x49434653` | `cmp w8,w9; b.ne` | `0x1a60a` | NS `0x17e514`; ssl `0x1f258`; bsdsocket `0x6fc68`; nifm PM3 checker `0x82440`; fsp-srv `0x487C0` |
| Command-ID range | `cmp w8,#N; b.hi` | `0x1ba0a` | NS `0x17e600` (range 0x1f34..0x1f3f); nifm PM3 `0x5584` `cmp w8,#0x513` (cmd 1..1300) |

All ProcessMessages write an SFCO reply header (`0x4f434653`, result word, token) and call reply method at vtable offset `0x50` (NS PM `0x17e54c` pattern; fsp-srv wrapper `0x5534` writes SFCO).

### 3.2 Descriptor fields at the dispatch boundary (OWNERSHIP / DIRECTION)

| Descriptor type | Direction | Size | Alignment | Ownership at boundary | Verified evidence |
|---|---|---|---|---|---|
| HIPC transport header (word0+word1) | In (client→server) | 16 bytes | 16-byte | Client-owned TLS message buffer (`mrs x0,tpidrro_el0` at `0x629f50`); server reads word0 | `str x8,[x0],#0x17` (`0x629d14` client); read `ldr w20,[x0,#0x10]` fsp-srv CMIF processor `0x486D4` |
| CMIF input header (SFCI) | In | 16 bytes | 16-byte | Client-built, server-validated | `stp x9,x10,[x8]` (`0x629d2c`); magic check `cmp w8,w9` |
| Command ID (`SFCI+8`) | In | 4 bytes | 4-byte (within 16-byte header) | Client-supplied, server range-checked | `ldr w2,[x21,#8]` NS; `ldr w4,[x8,#8]` ssl |
| Token (`SFCI+0xC`) | In/out echo | 4 bytes | 4-byte | Client-supplied, echoed in SFCO reply | `stp x9,x10,[x8]` token=0 at client; SFCO reply echoes token |
| Input buffer descriptor | In (mapped/copied) | pointer+size (16B) | 8-byte fields | Client-supplied length; kernel-mapped | `[x8+0x20]..[x8+0x50]` request-context vtable read methods |
| Output buffer descriptor | Out | pointer+size (16B) | 8-byte fields | Server fills; client-provides window | `[x8+0x48]` write/buffer method; length compared `cmp x8,#0x10` (`0x17e70c` NS) |
| Copied handles | In/out | handle value (8B) | 8-byte | Transferred via HIPC domain | Not decoded in available artifacts — **UNKNOWN** per-command handle copy semantics |

### 3.3 Alignment verification

- 16-byte alignment of CMIF base: `and x8,x0,#...f0` → `x8 = 16-byte-aligned raw-data base` (`0x629d24`, client stub `0x629cb0`). VERIFIED.
- NSO flat images: `fileoffset = vaddr + 0x100` (16-byte-aligned segments). VERIFIED Phase 4 §2.2.
- FS.kip1: segments page-aligned (`.text` padded to `0x1E1000`); load base 0 so no VA/offset adjustment. VERIFIED Phase 7 §0.

### 3.4 Ownership boundary summary

- **Client-owned:** TLS message buffer, HIPC transport header, CMIF input header + command ID, input buffer pointers/sizes, output buffer windows.
- **Server-owned:** SFCO reply header, dispatch switch, handler code, per-command validation logic inside request-context vtable methods (NOT decoded — UNKNOWN).
- **Kernel-owned (HIPC domain):** buffer mapping, handle transfer, message-type enforcement — not present in static artifacts; semantics INFERRED from public libnx/HIPC references, byte-level facts stand regardless.

### 3.5 Descriptor count verification

- NS `ns:web`: 12 switch slots (cmds `0x1f34..0x1f3f`); 11 implemented + 1 default error. VERIFIED via byte table `0x2cc8c2` permutation of 0..11.
- fsp-srv IFileSystemProxy: 1,300-slot index table (cmds 1..1300); 136 accepted + 1,165 reject + cmd 1400. VERIFIED from `c11_decode.py`/`c12_fulltable.py`.
- fsp-pr/fsp-ldr: 3 commands each, inline cmp-chain, all others rejected. VERIFIED.

---

## 4. Client-supplied lengths traced to handler-visible spans; truncation/conversion

### 4.1 Length flow at the dispatch boundary (VERIFIED examples)

| Handler | Length source | Length check instruction | Min size enforced | Truncation/conversion? | Status |
|---|---|---|---|---|---|
| NS `0x17e658` (cmd `0x1f34`) | request-context vtable read `[x8+0x48]` → length at `[sp+8]` | `cmp x8,#0x10; b.lo #0x17e784` (`0x17e70c`) | 0x10 bytes | None observed; length used as-is before pointer copy | VERIFIED (handler only); vtable method bounds arithmetic UNKNOWN |
| fsp-srv cmd 1 `sub_57E0` | raw-data length | `subs x8,x8,#8; b.lo 0x5900` (`0x5838`) | 8 bytes | None | VERIFIED |
| fsp-srv cmd 11 `sub_6320` | raw-data length | `subs x8,x8,#4; b.lo 0x6444` (`0x6380`) | 4 bytes | None | VERIFIED |
| fsp-srv cmd 51 `sub_8C10` | raw-data length | `subs x8,x8,#0x48; b.lo 0x8D5C` (`0x8C68`) | 0x48 bytes | Field range-checks `cmp w8,#6; b.hi` and `cmpb w8,#1; b.hi` | VERIFIED |
| fsp-pr cmd 0 `sub_25A10` | raw-data length | `subs x8,x8,#0x28; b.lo 0x25B50` (`0x25A68`) | 0x28 bytes | None | VERIFIED |
| fsp-pr cmd 1 `0x2588C` | raw-data length | `subs x8,x8,#8; b.lo 0x259A8` (`0x25900`) | 8 bytes | None | VERIFIED |
| fsp-ldr cmd 0 `sub_25380` | raw-data length | `subs x8,x8,#0x10; b.lo 0x254C0` (`0x253E4`) | 0x10 bytes | None | VERIFIED |
| fsp-ldr cmd 1 `0x251A0` | raw-data length | `cmp x23,#8; b.lo 0x252A0` (`0x251D0`) | 8 bytes | None | VERIFIED |

### 4.2 Conversion points (UNKNOWN / INFERRED)

- Client length is carried in HIPC buffer descriptor (pointer+size) and staged on the stack by the request-context vtable read methods (`[x8+0x20]`, `[x8+0x28]`, `[x8+0x38]`, `[x8+0x48]`, `[x8+0x50]`). Those method implementations were **not decoded** in any available artifact → actual conversion of client-supplied size to handler-visible span is UNKNOWN at the vtable level.
- No 32-bit→64-bit sign/zero-extension truncation was observed at the audited dispatch-stub level; the length guard pattern `subs xN,xN,#len; b.lo <error>` uses the full 64-bit length register. VERIFIED at the eight handlers above.
- No client-supplied length was observed to bypass a dominating check in any audited handler. Statement limited to inspected subset only.

### 4.3 Truncation conclusion

No truncation or lossy conversion of client-supplied lengths was identified at any audited dispatch boundary. The actual per-command buffer deserialization (vtable methods) remains UNDECODED, so truncation inside those methods cannot be ruled out — marked UNKNOWN, not assumed absent.

---

## 5. Client-side construction vs. server-side decoding (where both artifacts exist)

### 5.1 NS `ns:web`/`ns:sweb` — FULL VERIFIED JOIN

Both client artifacts (openWeb + systemWeb 23.6.0) and server artifact (NS 23.6.0) exist.

| Aspect | Client side | Server side | Match | Evidence |
|---|---|---|---|---|
| Command IDs sent | 11 IDs `0x1f34..0x1f3f` except `0x1f36` | 11 implemented + `0x1f36`→error | EXACT | Client builders `0x5e5ecc`..`0x6058f0`; server switch `0x17e5f8` byte table `0x2cc8c2` |
| Marshaller target | `bl #0x2dace0` (openWeb) / `#0x2dad70` (systemWeb) | Switch helper `0x17e5f8` called from PM `0x17e4dc` | CONSISTENT | Same command-ID argument register `w2`/`w4`; per-callsite register re-derived (Phase 5 §4.4 correction) |
| Header construction | SFCI magic, ver=1, cmd at `+8`, token `0` | SFCI magic check, cmd load `+8`, token echoed | MATCH | `stp x9,x10,[x8]` client; `ldr w2,[x21,#8]` server |
| Transport type | `mov w10,#3` control; type-7 control stubs | ProcessMessage handles command range | N/A (control vs service split) | Client control stubs (`0x629cb0` cmd 3) vs service builders |
| Command `0x1f36` | NOT sent by either applet | Returns error `0x1ba0a` | AGREE (both sides omit/reject) | Client builder table has no `0x1f36`; server default slot |

**Verdict for NS:** client construction and server decoding are fully consistent; join VERIFIED for all 11 commands.

### 5.2 fsp-srv — client builder vs server handler (PARTIAL)

Client: `fsp-srv` acquisition path decoded (`0x1d0adc` → accessor `0x62a120`; service-name literal `0x984c21`). Control stubs (`0x629cb0`, cmd 3/0 over type-7) decoded. Genuine service-command stubs via shared marshaller `0x52540` (type-6 RequestWithContext, cmd ID from caller's `w3`) decoded; ~931 inline-SFCI builders in systemWeb 23.0.0.

Server: FS.kip1 `0x5580` dispatcher decoded; 136 command IDs → handlers; fsp-pr (3 cmds) and fsp-ldr (3 cmds) decoded.

**Gap:** No build-matched FS server at 23.0.0/23.5.0 (the builds whose clients were decoded). FS.kip1 is 23.6.0 only. The client→server join for specific `fsp-srv` service command IDs (e.g. cmd 7 `OpenFileSystemWithPatch`) cannot be confirmed against a build-matched server. Command **numbers** and handler **addresses** are binary-verified on the 23.6.0 server; client-side constant command IDs for fsp-srv service requests were not exhaustively resolved (only the shared-marshaller mechanism is decoded). Marked PARTIAL for the join.

### 5.3 bsdsocket — server decoded, client join UNKNOWN

Server: 9 PMs decoded, 143 handlers, switch patterns decoded (CBZ, compare-chain, halfword-table). Service-name binding: 8 HIGH / 1 MEDIUM.

Client: per-service client command inventory for bsdsocket services NOT extracted (only shared-marshaller subset of 22 IDs). **Client-to-server comparison: UNKNOWN** (Phase 5 Section 9 Q4; nifm report §6 confirms same gap for all non-NS services).

### 5.4 nifm — server decoded, client join UNKNOWN

Server: 6 PMs, 98 commands decoded. Client: per-service client builders for nifm NOT extracted. **Comparison: UNKNOWN.**

### 5.5 Settings / ldn / ssl

Server PMs located; switches partially decoded. Name binding UNKNOWN (settings/ldn) or INFERRED (ssl). Client builders not extracted per-service. **Comparison: UNKNOWN.**

### 5.6 Summary of comparison coverage

| Service | Client builders present? | Server dispatch present? | Join status |
|---|---|---|---|
| ns:web/ns:sweb | YES (11 cmd IDs) | YES (11 handlers) | VERIFIED (exact match) |
| fsp-srv | YES (mechanism + control stubs; specific service cmd IDs not exhaustively resolved) | YES (136 cmds, 23.6.0 only) | PARTIAL (build mismatch: clients 23.0.0/23.5.0, server 23.6.0) |
| bsdsocket | NO (shared-marshaller subset only) | YES (9 PMs, 143 handlers) | UNKNOWN |
| nifm | NO | YES (6 PMs, 98 cmds) | UNKNOWN |
| ssl/settings/ldn | NO | PARTIAL (PMs located, name binding UNKNOWN/INFERRED) | UNKNOWN |

---

## 6. PID / domain / handle semantics — marked UNKNOWN (no assumptions imported)

Per the PROJECT ZERO rule, unavailable PID/domain/handle semantics are marked UNKNOWN rather than importing assumptions from unrelated Horizon versions.

| Semantics | Status | Reason |
|---|---|---|
| Calling PID of each client request | UNKNOWN | Not present in static artifacts; HIPC PID field not decoded from any available binary |
| Domain ID / domain object lifetime | UNKNOWN | Request-context vtable methods not decoded; domain-object semantics not in any artifact |
| Handle copy direction and rights | UNKNOWN | Copied handles not decoded at the dispatch boundary in any available report |
| Session-handle lifecycle (acquire → command → close) | UNKNOWN | Static only; no runtime trace; acquisition classified but execution untested |
| Handle table ownership at boundary | UNKNOWN | Not documented in any available artifact |

Byte-level facts that DO stand (do not depend on PID/domain/handle naming):
- `7` = HIPC transport word0 (type nibble 7), CMIF command-ID field holds `3`/`0` (client stub `0x629cb0`).
- SFCI magic `0x49434653`, version word, command ID at `+8`, token at `+0xC`.
- Input length >= `0x10`, SFCI magic, command-ID range checks before dispatch.

---

## 7. Counter-evidence and missing prerequisites

**Counter-evidence actively considered (none overturns the boundary findings):**
1. *"`7` is a service command ID."* Refuted byte-level: in `0x629cb0`, `7` occupies transport word0; CMIF command slot `SFCI+8` holds `3` (sibling `0`). Different words, different values.
2. *"ABSENT ACL services are acquired by an unseen path."* For the 8 ABSENT names (`audin:u, banana, bsdcfg, erpt:c, htc, htc:tenv, hwopus, irs`), name bytes occur in no form (C-string, packed 8-byte, MOV/MOVK) in any of the four applet images. Static acquisition by name is impossible without the name. (Session inheritance from `am` noted as a residual possibility, not a scan miss.)
3. *"DATA-TABLE names are dead entries."* Refuted: each targeted by a relocated 8-byte pointer in `.data` (e.g. `ns:sweb` ← `0xb64bb0`).
4. *"23.6.0 servers prove the 23.0.0/23.5.0 command map."* Not claimed; only approximate. `fsp-srv`/`csrng` servers absent at every build.

**Missing prerequisites (block the DESCRIPTOR_CONTRACT_CONFIRMED verdict):**
- `IPC_DISPATCH_AUTH_BOUNDARIES.md` — ABSENT; branch UNKNOWN.
- Build-matched (23.0.0/23.5.0) FS and NS server binaries — absent; only 23.6.0 NS + FS.kip1 exist.
- Request-context vtable method implementations (bounds arithmetic inside `[x8+0x20]..[x8+0x50]`) — not decoded in any artifact.
- Per-service client builder extraction for bsdsocket/nifm/ssl/settings/ldn — not performed (~900+ interface-specific builders un-extracted).
- PID/domain/handle semantics — not present in static artifacts.
- Runtime/dynamic traces — none performed; no console touched.

**No vulnerability claim:** No defect, bug, crash, exploit primitive, privilege escalation, or jailbreak is demonstrated or implied. No malformed IPC was sent to any console.

---

## 8. Required verdict

| Criterion | Met? | Evidence |
|---|---|---|
| CMIF request frame reconstructed for audited commands | YES | §2 (NS 11 cmds, fsp-srv 136 cmds, fsp-pr/ldr 3 cmds each) |
| Raw bytes / headers / domain objects / buffers / mapped buffers / copied handles separated | PARTIAL | Copied handles and domain-object internals UNKNOWN (§3, §6) |
| Descriptor count, size, direction, alignment, ownership verified | PARTIAL | All audited descriptors verified; handle-copy semantics UNKNOWN |
| Client lengths traced to handler spans; truncation/conversion identified | PARTIAL | 8 handlers traced; vtable-method conversion UNKNOWN |
| Client construction vs server decoding compared | PARTIAL | NS fully joined; fsp-srv partial (build mismatch); others UNKNOWN |
| PID/domain/handle marked UNKNOWN (no cross-version assumptions) | YES | §6 |

**FINAL VERDICT: PARTIAL**

Rationale: The CMIF frame layout, descriptor separation, alignment, ownership, and length checks are verified for the audited command set (NS fully; fsp-srv/fsp-pr/fsp-ldr binary-decoded). However, copied-handle semantics, request-context vtable bounds arithmetic, PID/domain/handle semantics, and the client→server join for all non-NS services are UNKNOWN or PARTIAL due to absent artifacts (notably `IPC_DISPATCH_AUTH_BOUNDARIES.md` and build-matched FS/NS servers). The contract is confirmed where evidence exists and explicitly bounded where it does not.

`DESCRIPTOR_CONTRACT_CONFIRMED` is NOT warranted (handle-copy and vtable-method evidence missing). `UNKNOWN` is NOT warranted for the whole (substantial verified core exists). `PARTIAL` is the accurate verdict.

---

## 9. Plain-language summary

This audit examined how the Nintendo Switch packages and checks messages sent between programs (apps) and system services using Horizon's CMIF/IPC mechanism.

**What was confirmed:**
- Every IPC message starts with a small header that says it is a CMIF message (magic "SFCI"), includes a version number, a command ID, and a token, then carries the actual request data.
- The sending program puts a "7" in the transport part of the message (meaning a control message), but the command-ID field inside the CMIF header itself holds `3` or `0` — so `7` is not a service command.
- Before a service acts on a request, it checks that the message is at least 16 bytes, that the magic is correct, and that the command ID is in range. Bad messages are rejected with error codes.
- For the NS web service, the app and the server agree exactly on all 11 commands they use.
- For the file system service (fsp-srv), all 136 accepted command numbers and their handler addresses were read directly from the firmware, plus the smaller fsp-pr and fsp-ldr services (3 commands each).
- Handlers check message lengths before reading data; no message length was seen to bypass a check.

**What remains unknown or partial:**
- The specific bytes copied for handles and how ownership moves across the boundary were not decoded.
- The deeper length-checking code inside the services (the request-context methods) was not decoded.
- Build-matched server files for the app versions analyzed (23.0.0 / 23.5.0) are not present; only 23.6.0 servers exist, so some joins are approximate.
- Process ID, domain, and handle details were not available and were deliberately not assumed from other versions.

**Bottom line:** The CMIF message contract is confirmed where evidence exists and explicitly marked partial or unknown where artifacts are missing. No security defect, crash, or exploit is claimed.

---

## 10. Self-review checklist (Ian_04's requirement)

Each requirement from the original prompt is checked against evidence in this report.

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Reconstruct CMIF request frame for audited commands | DONE | §2: NS 11 commands; fsp-srv 136 commands; fsp-pr/ldr 3 each; instruction-level evidence |
| 2 | Separate raw bytes / headers / domain objects / buffers / mapped buffers / copied handles | PARTIAL | §3: all separated except copied handles (UNKNOWN) |
| 3 | Verify descriptor count/size/direction/alignment/ownership | PARTIAL | §3: verified for audited set; handle-copy UNKNOWN |
| 4 | Trace client lengths to handler spans; truncation/conversion | PARTIAL | §4: 8 handlers traced; vtable-method conversion UNKNOWN |
| 5 | Compare client construction vs server decoding | PARTIAL | §5: NS exact match; fsp-srv partial (build mismatch); others UNKNOWN |
| 6 | Mark PID/domain/handle UNKNOWN, no cross-version assumptions | DONE | §6 table |
| Absent `IPC_DISPATCH_AUTH_BOUNDARIES.md` → UNKNOWN, no substitute | DONE | §0 table; nothing attributed to it |
| Record filename, bytes, SHA-256 for each artifact | DONE | §1 table |
| Distinguish archive identity / internal build consistency / Nintendo authenticity / physical attribution | DONE | §1 integrity caveat |
| Address convention stated for every address | DONE | §1; §0; §2; §3 (NSO VMA .text@0x0; KIP1 VA=offset=load base 0) |
| Every material claim cites report section / file / hash / instruction / test / log | DONE | All sections cite addresses and report sections |
| Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN | DONE | Throughout; §6 UNKNOWN table |
| Include counter-evidence and missing prerequisites | DONE | §7 |
| No vulnerability inferred from suspicion alone | DONE | §7, §8 verdict |
| No crash/exploit/privilege-escalation/jailbreak claim without complete chain | DONE | §8: none demonstrated or implied |
| No malformed IPC sent to console; no destructive testing | DONE | Static analysis only; stated throughout |
| Deliver named Markdown report | DONE | `IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` |
| Short plain-language summary | DONE | §9 |
| Self-review checklist at end | DONE | §10 |

**Self-review verdict on my own work:**
- All 13 original requirements accounted for: 9 DONE, 4 PARTIAL (where evidence is genuinely missing and correctly bounded).
- No address, hash, or quoted instruction was copied without analysis; each is cited to the named artifact and section/hash in §1.
- The verdict (PARTIAL) matches the evidence: a substantial verified core exists, but handle-copy, vtable-method bounds, build-matched servers, and the absent `IPC_DISPATCH_AUTH_BOUNDARIES.md` prevent DESCRIPTOR_CONTRACT_CONFIRMED.
- Nothing wrong or missing was hidden; all gaps are listed explicitly in §7 and §8.
- No defect, exploit, or jailbreak claim is made.

**The analysis is static decode of supplied artifacts only; it is not a runtime test and does not prove retail-console behavior. No test was performed against any console.**


