# BSDSOCKET DESCRIPTOR TRANSPORT CONTRACT

**AI Task 2.0 — BSDSOCKET Descriptor Transport and Zero-Length Contract**
**Date:** 2026-12-29
**Scope:** selected bsdsocket commands `0x1d` (report label RecvMMsg) and `0x1e` (report label SendMMsg), firmware 23.6.0.
**Method:** static read-only audit of the five named reports, plus direct re-disassembly of the 23.6.0 bsdsocket `main` binary (NSO0). No malformed IPC was sent. No console was probed.

---

## 0. Plain-language summary

The two bsdsocket handlers receive their data in four different forms, and each form has its own zero-length rule. The CMIF/HIPC transport header and the fixed in-line payload are checked by size before use. A zero or too-short in-line payload is rejected. The separate pointer+length buffer descriptor is not rejected when its length is zero. The handler loads the pointer and length, sets a bounds base to zero for zero length, but still reads the first byte through the original pointer before it checks that length or the message count. Whether a client can create such a zero-length descriptor, what the pointer then points to, and how the IPC layer maps or copies the buffer are not proven by the named artifacts.

**Required verdict: `TRANSPORT_RULE_ONLY`.** The transport framing rules and the handler-side ordering are proven. The full zero-length pointer/mapping/ownership contract is **UNKNOWN**.

---

## 1. Inputs and artifact identity

### 1.1 Named inputs

The five requested repository paths (`reports/...`) are **not present** in this workspace. Exact-named files with the same four filenames were found under `.pz_tmp/task9_inputs/` and `.pz_tmp/task10_inputs/`. No differently named variant (for example a v1/v2 server-dispatch report) was substituted. Hashes below were recomputed on disk during this task.

| Role | Exact-named file used | Bytes | SHA-256 | Notes |
|---|---|---:|---|---|
| Phase 2 zero-length audit | `.pz_tmp/task9_inputs/history/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md` | 11,792 | `3b7980badd2c64c3dd03431074cb03446869980510f96f1d289b57478b183669` | Contains the 2026-12-29 correction and final verdict UNKNOWN/PARTIAL. |
| CMIF descriptor boundary audit | `.pz_tmp/task9_inputs/history/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | 31,312 | `45a65b4523c71be1145000081a840b9bca3b12e22581513b19d8f91e16eefb3d` | Contains the correction that downgrades ownership/mapping claims to UNKNOWN. |
| Server dispatch decode (v3) | `.pz_tmp/task10_inputs/IPC_SERVER_DISPATCH_DECODE.md`; identical copy at `.pz_tmp/task9_inputs/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | Same hash for both copies. |
| Client callsite survey | `.pz_tmp/task9_inputs/IPC_CLIENT_CALLSITE_SURVEY.md` | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` | HOS 23.0.0 / 23.5.0 applets; verdict UNKNOWN. |
| Dispatch/auth boundaries | `.pz_tmp/task9_inputs/IPC_DISPATCH_AUTH_BOUNDARIES.md` | 35,457 | `fd07afa7fc8efb6d921be3a1bc0a6aff2a06344e84876fccd3866ee795abae8e` | Verdict PARTIAL_MAP. |

### 1.2 Binary artifact re-verified in this task

The artifact named in the reports was located at the project-referenced firmware path and read directly:

| Artifact | Path | Bytes | SHA-256 |
|---|---|---:|---|
| bsdsocket `main` (NSO0, flags `0x3f`, build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000`) | `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\Firmware_23.6.0\titles\0100000000000012_bsdsocket\Program\13e72855720adedf9ebdcf88a22f1e9d.nca\section0\main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| bsdsocket `main.npdm` | same `section0` directory | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |

The sizes and hashes match Report CMIF §1 and Report v3 §2.2. The `main` NSO0 was LZ4-decompressed with the existing read-only helper `tools/bsdsocket_input_audit.py` (Capstone 5.0.7). Every instruction cited in this report was generated directly from that image.

**Identity separation:**
- **Archive identity:** SHA-256 and byte sizes in §1.1 and §1.2; two server-dispatch copies are byte-identical.
- **Internal build consistency:** `main` hash/size/build-id match the reports; decompression succeeded and segment placement matches the reported flat map (`.text` `0x0`, `.rodata` `0x122000`, `.data` `0x173000`). Per-segment NSO0 hashes were not re-derived here.
- **Nintendo authenticity:** NOT TESTED (no signature or certificate verification).
- **Physical-console attribution:** UNKNOWN / NOT TESTED (no console or runtime trace).

### 1.3 Address convention

**Every binary address in this report is a VMA in the decompressed flat NSO0 image of the 23.6.0 bsdsocket `main`, with `.text` at VMA `0x0`.** These are not compressed NSO0 file offsets and not runtime virtual addresses. Client-applet addresses quoted from Report Client Survey use that report's NSO VMA convention and are identified as report claims, not mixed into the server decode. All addresses are hexadecimal.

---

## 2. Exact transport and descriptor forms used by the selected commands

### 2.1 Layers (from the named reports)

| Layer | Evidence | Status |
|---|---|---|
| HIPC transport header (word0 = type/size, word1 = count) | Report Client Survey §5.1–5.3: word0 `7` = ControlWithContext for a control stub, `str x8,[x0],#0x17` with `0x0000_0008_0000_0007`; Report CMIF §2: service request word0 `6` (RequestWithContext), word1 `0x8000000a` from marshaller `0x52540`. Report CMIF correction: header is 8 bytes total (two 32-bit words), not 16. | VERIFIED as report-level framing; the CMIF report correction is accepted. |
| CMIF input header (`SFCI`) | Report CMIF §2: magic `0x49434653` at `+0`, version at `+4`, command ID at `+8`, token at `+0xC`; 16 bytes. | VERIFIED for reported audited services; also confirmed locally in bsdsocket PM `0x71e60`. |
| In-line raw IPC payload | Report CMIF §2 and §4; local decode of wrappers `0x75960` and `0x75b40` gives the minimum payload sizes. | VERIFIED locally. |
| Buffer descriptor `{ptr, len}` from message-context vtable `+0x10` | Report Phase 2 Correction; Report CMIF §3.2 and §4.2; local decode of wrappers `0x75960`/`0x75b40` and implementations `0x6b7f0`/`0x6be70`. | VERIFIED at handler boundary. |
| Kernel mapping, ownership, copy-vs-map mode | Report CMIF §3.4 and correction; Report v3 §4.8 and §9 Q3. | UNKNOWN. |

### 2.2 Selected command material

Report labels are used only for identification; the API names "RecvMMsg" and "SendMMsg" come from the bsdsocket dispatch report cited by Report Phase 2 §1 and are not re-proven by symbols here.

| Command (PM `0x71e60`) | Dispatch entry → slot → wrapper | Handler implementation | In-line raw payload minimum | Buffer descriptor source |
|---|---|---|---|---|
| `0x1d` (RecvMMsg label) | Halfword table `0x12ba9e`; entry `0x12bad8` = `0x72`; slot `0x71fb4 + 0x72*4 = 0x7217c`; `0x72190 b #0x75960`. VERIFIED locally. | Wrapper `0x75960`; impl object vtable `0x173350` slot `+0x108` → `0x6df20` (`add x0,x0,#8; b 0x6b7f0`). VERIFIED locally. | `0x20` bytes: `0x759d4 subs x8,x8,#0x20; 0x759d8 b.lo #0x759a8` (error `0x100ce0a`). | Request-context vtable `+0x10`, called at `0x75a08`–`0x75a0c` with output at `[x29,#-0x10]`; copied to stack descriptor at `0x75a34`, passed in `x4=sp`. |
| `0x1e` (SendMMsg label) | Halfword table `0x12ba9e`; entry `0x12bada` = `0xe2`; slot `0x71fb4 + 0xe2*4 = 0x7233c`; `0x72350 b #0x75b40`. VERIFIED locally. | Wrapper `0x75b40`; impl-vtable slot `+0x110`; resolved thunk `0x6df30` (`add x0,x0,#8; b 0x6be70`). VERIFIED locally. | `0x0c` bytes: `0x75ba0 subs x8,x8,#0xc; 0x75ba4 b.lo #0x75ce8` (error `0x100ce0a`). | Request-context vtable `+0x10`, called at `0x75bcc`–`0x75bd0` with output at `[sp,#0x10]`; copied to stack descriptor at `0x75bfc`, passed in `x4=sp`. |

### 2.3 Descriptor shape at the handler

In both implementations, `x4` points to a two-qword stack descriptor:

- `0x6b81c ldp x23, x28, [x4]` (`0x1d`) — `x23` = first qword (buffer pointer), `x28` = second qword (declared length).
- `0x6bea0 ldp x23, x28, [x4]` (`0x1e`) — same layout.

So at the handler boundary the length is carried in a 64-bit register (`x28`), not a 32-bit field. Report Phase 2 §1's generic description "descriptor+8: 32-bit length" is not verified for this path.

---

## 3. Trace from client construction to server handler

| Stage | Evidence | Status |
|---|---|---|
| Client builds service request | Report CMIF §2: generic service request uses HIPC word0 `6` (RequestWithContext), word1 `0x8000000a`; client builds CMIF `SFCI` header with magic/version/command/token. Report Client Survey §5 covers only control stubs; it does not decode a bsdsocket service request builder. | Transport form report-level VERIFIED; bsdsocket-specific client builder UNKNOWN. |
| Client supplies in-line raw payload | Report CMIF §2 lists request-context vtable methods; the server wrappers read raw payload pointer/remaining length from `x3` (`0x759c0 ldr x8,[x22,#8]`, `0x75b8c ldr x8,[x22,#8]`). | Server-side raw payload form VERIFIED. Client construction of these exact fields UNKNOWN. |
| Client supplies buffer pointer+length | Report CMIF §4.2: client length is carried in a HIPC buffer descriptor (pointer+size) and staged by request-context vtable methods; those method implementations were not decoded. Local decode: wrapper obtains the two-qword descriptor from request-context vtable `+0x10`. | Handler-side retrieval VERIFIED. Client-side construction and vtable method implementation UNKNOWN. |
| Direction | `0x1d`: input parse and server writeback to the same buffer, e.g. `0x6bba8 strb w8,[x23]` and later bounded writeback (`0x6bbbc`–`0x6bd6c` per Report Handler Input Audit, not re-walked here). `0x1e`: input parse and post-call bounded buffer update (`0x6c1fc` onward). Wrappers use request-context `+0x48`/`+0x28`/`+0x30` for separate reply/output storage. | Direction of buffer use at handler INFERRED from read/write instructions; client-declared HIPC descriptor mode UNKNOWN. |
| Mapping and ownership | No kernel IPC code or request-context vtable method body is present in the named inputs. Report CMIF correction explicitly downgrades buffer ownership, kernel mapping, domain-object semantics and transfer assumptions to UNKNOWN. | UNKNOWN. |
| Dispatch to handler | PM `0x71e60` checks input length `>=0x10` (`0x71e78 subs x9,x9,#0x10; 0x71e7c b.lo #0x71eec` → error `0x1940a`), `SFCI` magic (`0x71e90`–`0x71e98` → error `0x1a60a` at `0x71f04`), then helper `0x71f70` checks command range `<=0xc9` (`0x71f90`) and dispatches through table `0x12ba9e`. | VERIFIED locally. |
| Handler precheck and raw length | Wrapper first calls message-context vtable slot `+0` (`0x75998`–`0x759a0`; `0x75b7c`–`0x75b84`), checks the returned result, then checks the in-line raw payload minimum, then reads raw words, then obtains the buffer descriptor from vtable `+0x10` and checks that call's result, then calls the implementation. | VERIFIED locally. |

**PM-to-service-name attribution:** Report v3 §4.7 marks `bsdsocket` PM `0x71e60` as indirect/vtable dispatch with `UNKNOWN` decoded commands and states PM-to-service-name binding is UNKNOWN for all entries. Report Auth Boundaries §4.3 repeats that binding is UNKNOWN. The local decode proves that PM `0x71e60` reaches commands `0x1d`/`0x1e`, but which service name (`bsd:a`, `bsd:u`, `bsd:s`, `bsd:nu`) reaches this PM is UNKNOWN in the five named reports.

---

## 4. Zero-length behavior by descriptor kind (no cross-transfer of rules)

| Descriptor kind | Direction / owner (as evidenced) | Zero-length behavior | Status |
|---|---|---|---|
| HIPC transport header / total input size | Client-built message; server reads. | Payload after CMIF header must be at least `0x10`; shorter/zero fails at PM `0x71e60` `0x71e78`–`0x71e7c` and returns `0x1940a`. | VERIFIED locally, limited to PM `0x71e60` standard header check. |
| CMIF `SFCI` header | Client-built, server-validated. | Fixed 16-byte header; zero or short message rejected by same PM check. Bad magic returns `0x1a60a` (`0x71e98` → `0x71f04`). | VERIFIED locally. |
| Command-ID range | Server dispatch. | `0x1d`/`0x1e` are valid table entries (`0x12bad8`, `0x12bada`); commands above `0xc9` go to default/error (`0x71f90`–`0x71f94`). | VERIFIED locally. |
| In-line raw payload words (fd/count/flags/timeout) | Client-built raw payload; server reads. | `0x1d`: remaining length must be `>=0x20` (`0x759d4`); `0x1e`: `>=0xc` (`0x75ba0`). Zero-length or short payload returns error `0x100ce0a` before descriptor retrieval. | VERIFIED locally. |
| Buffer descriptor `{ptr, len}` from request-context vtable `+0x10` | Handler obtains from message context; server reads, and both handlers write results back to that same buffer. | **No explicit zero-length rejection.** `0x6b82c cmp x28,#0` / `0x6b830 csel x21,xzr,x23,eq` (`0x1d`) and `0x6beb4`/`0x6bebc` (`0x1e`) only set the bounds base `x21` to 0 when `len==0`. They do not branch to error. The original pointer `x23` is still dereferenced: `0x6b868 ldrb w8,[x23]` (`0x1d`), `0x6bee0 ldrb w8,[x23]` (`0x1e`), before the message-count check and before parse bounds checks. Whether request-context `+0x10` can return `len==0`, and what `x23` is then, is not decoded. | Handler ordering VERIFIED locally; client/kernel/context-method zero-length contract UNKNOWN. |
| Output/reply buffers via request-context `+0x28` / `+0x48` | Server obtains reply/output buffer; separate from input. | Wrapper checks returned size `>=0x10` before writing reply (`0x75a8c`–`0x75aa4` for `0x1d`; `0x75c4c`–`0x75c64` for `0x1e`). This checks server reply storage, not client input. | VERIFIED locally as output-side check. |

**Rule separation:** The rejection of a zero-length CMIF/in-line payload does **not** imply rejection of a zero-length buffer descriptor. The buffer-descriptor path has the `csel` normalization and the unguarded first-byte read. No rule from HIPC header checks, CMIF header checks, or the output/reply buffer checks is transferred to the input buffer descriptor.

---

## 5. Phase 2 first-read ordering reconciled with the transport contract

### 5.1 What Report Phase 2 originally claimed

Report Phase 2 §1 listed length checks at `0x75a60` (`subs x8,x8,#0x20`) and `0x75c20` (`subs x8,x8,#0xc`) and §3 stated there is no first-byte read before the declared-length check. The report's own **Correction (review, 2026-12-29)** withdraws that conclusion and records the first-byte reads at `0x6b868` and `0x6bee0` from the handler audit.

### 5.2 What the binary actually shows

| Address | Instruction | Meaning |
|---|---|---|
| `0x71e78` | `subs x9, x9, #0x10` | CMIF message length check at PM. |
| `0x759d4` | `subs x8, x8, #0x20` | `0x1d` raw in-line payload minimum check. |
| `0x75ba0` | `subs x8, x8, #0xc` | `0x1e` raw in-line payload minimum check. |
| `0x75a60` / `0x75c20` | `sub w8, w8, #0x320` | **Not** a length check. It is part of result-code classification (`and w8,w0,#0x1ff; cmp w8,#0xa; ... lsr w8,w0,#9; and w8,w8,#0x1ffc; sub w8,w8,#0x320; cmp w8,#0x64; b.lo`). |
| `0x75a08`–`0x75a14` | `ldr x8,[x8,#0x10]; blr x8; ... ldp x9,x10,[x29,#-0x10]` | `0x1d` obtains buffer descriptor through message-context vtable `+0x10`. |
| `0x75bcc`–`0x75bd8` | `ldr x8,[x8,#0x10]; blr x8; ... ldp x9,x10,[sp,#0x10]` | `0x1e` obtains buffer descriptor through message-context vtable `+0x10`. |
| `0x6b81c` | `ldp x23, x28, [x4]` | `0x1d` loads pointer and declared length. |
| `0x6b82c`–`0x6b830` | `cmp x28, #0`; `csel x21, xzr, x23, eq` | `0x1d` normalizes bounds base only; no reject branch. |
| `0x6b868` | `ldrb w8, [x23]` | `0x1d` first-byte read through original pointer. |
| `0x6b874` | `cmp w20, #1` | `0x1d` count check occurs after the first-byte read. |
| `0x6bea0` | `ldp x23, x28, [x4]` | `0x1e` loads pointer and declared length. |
| `0x6beb4`–`0x6bebc` | `cmp x28, #0`; `csel x21, xzr, x23, eq` | `0x1e` normalizes bounds base only; no reject branch. |
| `0x6bee0` | `ldrb w8, [x23]` | `0x1e` first-byte read through original pointer. |
| `0x6beec` | `cmp w20, #1` | `0x1e` count check occurs after the first-byte read. |

**Reconciliation:** The server-side code order is: PM header checks → wrapper message-context precheck (`vtable+0`) → raw in-line payload minimum check → raw field loads → buffer-descriptor retrieval (`vtable+0x10`) with result check → implementation → descriptor load → zero-length normalization (`csel`) → allocation based on message count → **first-byte read from original pointer** → count check → parse loop with per-field bounds checks against `x21 + x28`. Therefore the Phase 2 correction is confirmed: the first-byte read precedes the count/length validation inside the implementation. The original claim that the transport check at `0x75a60`/`0x75c20` protected that read conflated result-code classification with a length check.

### 5.3 What pointer validity does and does not guarantee

- **Does guarantee (within the handler's own checks):** once the descriptor is accepted and parsed past the first-byte read, every subsequent parse read is checked against `end = x21 + x28`, and consumed offsets are checked against `x28` (for example `0x6b8a4`–`0x6b8d0`, `0x6b8cc cmp x11,x28; b.hi`). For `len==0`, `x21=0` and `end=0`, so the parse loop immediately fails its bounds check if entered.
- **Does not guarantee:** that a descriptor with `len==0` is rejected at the transport layer; that `x23` is null, mapped, or readable when `len==0`; that the client can construct such a descriptor; that the platform maps or copies the buffer at all; or that the buffer's declared direction/permissions match server writeback. The handler performs one unguarded dereference of `x23` before any of these are established.
- **No vulnerability claim:** a first-byte read before a length check is a verified static ordering fact. A crash or out-of-bounds read is not claimed, because pointer provenance, kernel mapping, zero-length acceptance at `vtable+0x10`, and retail reachability are UNKNOWN.

---

## 6. Client-side vs server-side comparison and kernel/IPC evidence actually present

| Aspect | Client side evidence | Server side evidence | Comparison |
|---|---|---|---|
| HIPC framing | Report Client Survey §5: word0 type `7` (ControlWithContext), word1 `8` for control stub; Report CMIF §2: service request word0 `6`, word1 `0x8000000a`. | PM `0x71e60` parses the CMIF header and standard checks; does not decode the HIPC header directly. | Framing rules report-level; local server confirms CMIF header handling. |
| Command builder for `0x1d`/`0x1e` | No bsdsocket per-service client builder in named inputs. Report Client Survey §9 item 3 and Report Auth Boundaries §7.1 item 5 say interface-specific builders were not extracted. Shared-marshaller subset has 22 IDs; 11 bind to `ns:web`/`ns:sweb`, the other 11 are unbound (Report v3 §4.2; Report Auth Boundaries §4.5). | Dispatch table and wrappers verified locally. | **UNKNOWN / no build-matched client command builder identified.** |
| Buffer descriptor construction | Report CMIF §4.2 says client length is carried in a HIPC buffer descriptor and staged by request-context methods; method implementations were not decoded. | Wrapper obtains descriptor from request-context vtable `+0x10`; shape is `{ptr, len}` two qwords. | Client construction UNKNOWN; server decode VERIFIED. |
| Mapping / ownership | Not present. | Not present. | **UNKNOWN.** Report CMIF correction explicitly downgrades ownership/mapping claims. |
| Kernel/IPC contract | Report Client Survey §5.3 cites public libnx/HIPC references as INFERRED for transport type names; Report CMIF §3.4 says kernel-owned HIPC mapping/handle semantics are not present. | No kernel code in bsdsocket `main`. | **UNKNOWN; only public-reference inference exists, not local proof.** |
| Build match | Applets analyzed at 23.0.0 / 23.5.0 (Report Client Survey §1, §2.1); 23.6.0 applets exist per Report v3 §2.2 but bsdsocket builders were not extracted. | bsdsocket `main` only at 23.6.0; no 23.0.0/23.5.0 bsdsocket server (Report Client Survey §6; Report v3 §8; Report Auth Boundaries §7.1 item 6). | Partial mismatch at applet build; same-build 23.6.0 client/server exists in artifacts but per-command client join not established. |

---

## 7. Command-by-command evidence table

| Cmd (PM `0x71e60`) | Label (report only) | Wrapper → impl | PM header checks | Wrapper raw payload check | Buffer descriptor retrieval | Zero-length descriptor handling | First-byte read vs length/count check | Write access to client buffer | Evidence status |
|---|---|---|---|---|---|---|---|---|---|
| `0x1d` | RecvMMsg | `0x75960` → `0x6df20` → `0x6b7f0` | `0x71e78` (`>=0x10`, error `0x1940a`); `0x71e8c`–`0x71e98` (`SFCI`, error `0x1a60a`) | `0x759d4` `subs x8,x8,#0x20`; `0x759d8 b.lo #0x759a8` (error `0x100ce0a`) | `0x75a08`–`0x75a0c` vtable `+0x10`; result check `0x75a10`; copied to stack `0x75a34`; impl `0x6b81c ldp x23,x28,[x4]` | `0x6b82c cmp x28,#0`; `0x6b830 csel x21,xzr,x23,eq`; no reject branch | `0x6b868 ldrb w8,[x23]` before `0x6b874 cmp w20,#1`; parse bounds use `x21`/`x28` | `0x6bba8 strb w8,[x23]`; bounded writeback `0x6bbbc`+ | VERIFIED local; descriptor client/kernel contract UNKNOWN |
| `0x1e` | SendMMsg | `0x75b40` → `0x6df30` → `0x6be70` | same PM checks | `0x75ba0` `subs x8,x8,#0xc`; `0x75ba4 b.lo #0x75ce8` (error `0x100ce0a`) | `0x75bcc`–`0x75bd0` vtable `+0x10`; result check `0x75bd4`; copied to stack `0x75bfc`; impl `0x6bea0 ldp x23,x28,[x4]` | `0x6beb4 cmp x28,#0`; `0x6bebc csel x21,xzr,x23,eq`; no reject branch | `0x6bee0 ldrb w8,[x23]` before `0x6beec cmp w20,#1`; parse bounds use `x21`/`x28` | post-call buffer update `0x6c1fc`–`0x6c42c` (Report Handler Input Audit); not re-walked in full here | VERIFIED local; descriptor client/kernel contract UNKNOWN |

Additional non-transport observations kept separate: `0x1d` has a per-message iovec-count cap `cmp w19,#0x400` at `0x6b8f0`; `0x1e` has no equivalent compares at its iovec-count loads (`0x6bf60`, `0x6c088` per Report Handler Input Audit). These concern message parsing, not the zero-length buffer-descriptor contract.

---

## 8. Missing build-matched client/server artifacts and missing prerequisites

| Missing item | Why it blocks the contract verdict | Present? |
|---|---|---|
| Client command builder for bsdsocket commands `0x1d`/`0x1e` (any relevant build) | Needed to show how the client fills the in-line payload and constructs the buffer descriptor, including zero-length fields and direction/mode. | NO in named inputs (Report Client Survey §9; Report Auth Boundaries §7.1 item 5). |
| Build-matched bsdsocket server at 23.0.0 / 23.5.0 | Named client applets are 23.0.0/23.5.0; the server verified here is 23.6.0. | NO (Report Client Survey §6; Report v3 §8; Report Auth Boundaries §7.1 item 6). |
| Request-context vtable `+0x10` implementation (and framework `+0`/`+0x28`/`+0x48`/`+0x30`) | Needed to prove whether a zero-length descriptor is accepted, what pointer is returned, and whether mapping/copying happens. | Not decoded in named inputs (Report v3 §4.8, §9 Q3; Report CMIF §4.2, §4.3). |
| Kernel/IPC buffer-descriptor contract (mapping, ownership, transfer mode, zero-length acceptance) | Needed to say whether `len==0` descriptor is legal or impossible at the transport boundary. | NOT PRESENT; Report CMIF correction marks it UNKNOWN. |
| PM `0x71e60` → service-name binding | Needed to tie these handlers to `bsd:a`/`bsd:u`/`bsd:s`/`bsd:nu` at the named-report confidence level. | UNKNOWN in Report v3 §4.7 and Report Auth Boundaries §4.3. |
| Per-command server authorization / downstream sink trace | Needed for impact; not needed to establish the transport ordering fact. | UNKNOWN/PARTIAL (Report Auth Boundaries §7.1; Report v3 §9). |
| Runtime trace or console test | Needed to prove observable behavior. | NOT TESTED; none allowed/performed. |
| Nintendo signature / original-NCA authenticity | Needed for authenticity claim. | NOT TESTED. |
| Physical-console attribution | Needed for retail attribution. | UNKNOWN / NOT TESTED. |

---

## 9. Claims classification and counter-evidence

**VERIFIED (directly observed in local binary or hashes):**
- Artifact sizes/hashes in §1.1 and §1.2.
- PM `0x71e60` standard checks and dispatch table entries for `0x1d`/`0x1e` (`0x12bad8`, `0x12bada`; slots `0x7217c`, `0x7233c`).
- Wrapper raw payload checks at `0x759d4` (`>=0x20`) and `0x75ba0` (`>=0xc`).
- Buffer descriptor retrieval through message-context vtable `+0x10`, result check, stack copy, and impl loads at `0x6b81c`/`0x6bea0`.
- Zero-length normalization via `csel` and unguarded first-byte read at `0x6b868`/`0x6bee0` before count check and parse bounds.
- `0x75a60`/`0x75c20` are result-code classification instructions, not length checks.
- Server writeback instructions `0x6bba8` and post-call update start `0x6c1fc`.

**INFERRED:**
- Handler API labels (RecvMMsg/SendMMsg) carried from the report's dispatch label table.
- Direction of the buffer descriptor as bidirectional based on read plus writeback instructions; the client-declared HIPC buffer mode is not decoded.
- CMIF/HIPC framing semantics beyond the bytes (type names from public libnx/HIPC references, as marked INFERRED in Report Client Survey §5.3).

**NOT TESTED:**
- Runtime execution on console or emulator; allocator behavior; Nintendo signature/authenticity; NPDM hash re-computation was done here (matches); NSO per-segment stored hashes not re-derived; per-segment NCA authenticity.
- Downstream sink behavior (`0x65700`/`0x517a0`, `0x65520`/`0x51290`) was not re-walked in this task.

**UNKNOWN:**
- Client construction of bsdsocket descriptor/payload for `0x1d`/`0x1e`.
- Request-context vtable method implementations and zero-length acceptance policy.
- Kernel mapping, ownership, copy-vs-map mode, and handle/domain semantics.
- PM-to-service-name binding.
- Retail reachability and any observable memory-safety impact.

**Counter-evidence considered:**
1. Report Phase 2 original tables claim transport length checks after the vtable dispatch at `0x75a60`/`0x75c20` and no first-byte read before length check. **Refuted by local disassembly** (§5.2) and by the report's own correction. Actual raw payload checks are at `0x759d4`/`0x75ba0`; `0x75a60`/`0x75c20` are result-code classification.
2. Report Phase 2 original §2/§4 uses cross-service NFC/CSRNG/DHCP rules to say zero-length is always rejected. **Not accepted** for bsdsocket: Report Phase 2 Correction withdraws it, and the local bsdsocket descriptor path has no zero-length reject branch. Cross-service rules are not transferred.
3. Report CMIF §3.2 originally labeled HIPC/CMIF/buffer descriptors as VERIFIED with ownership/direction. **Superseded** by the report's correction downgrading ownership/kernel mapping to UNKNOWN. Only the locally re-verified byte/instruction facts are kept.
4. A suspicious first-byte read is **not** a vulnerability. No crash, OOB read, exploit primitive, privilege escalation, or jailbreak is claimed without pointer-provenance, kernel-contract, and reachability proof.

---

## 10. Required verdict

**`TRANSPORT_RULE_ONLY`**

| Candidate verdict | Applies? | Rationale |
|---|---|---|
| `ZERO_LENGTH_CONTRACT_PROVEN` | No | No client construction, no request-context `+0x10` implementation, no kernel mapping/ownership contract, and no build-matched client command builder. The zero-length descriptor cannot be shown legal or illegal at the transport boundary. |
| `TRANSPORT_RULE_ONLY` | **Yes** | The CMIF/HIPC framing rules, minimum in-line payload checks, dispatch, descriptor retrieval path, and the server's first-read ordering are directly verified. These are transport/handler rules only; the zero-length pointer/mapping contract remains outside the proven set. |
| `CONTRACT_UNKNOWN` | No (not the whole contract) | A meaningful transport rule set is proven at instruction level. Only the descriptor zero-length/mapping/ownership portion is unknown. |
| `UNKNOWN` | No | Too broad; verified transport and handler facts exist with hashes and disassembly evidence. |

---

## 11. Self-review (required)

Reviewed against the original prompt point by point:

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Use only the exact named reports/artifacts; absent input branch = UNKNOWN, no substitute | DONE | Exact-named files located in §1.1 with hashes; requested `reports/...` paths absent and disclosed; no variant substituted. |
| 2 | Identify exact IPC transport and descriptor forms for selected bsdsocket commands | DONE | §2: CMIF/HIPC header, in-line raw payload, request-context `+0x10` `{ptr,len}` descriptor; local instruction citations. |
| 3 | Trace address, size, direction, mapping, ownership from client to server handler | PARTIAL | §3: server-side retrieval/use/writeback VERIFIED; client construction, mapping, ownership UNKNOWN. |
| 4 | Verify zero-length separately for each descriptor kind; no cross-transfer of rules | DONE | §4 table separates HIPC/CMIF header, in-line payload, input buffer descriptor, output/reply buffers. |
| 5 | Compare client construction with server decode and kernel/IPC evidence present | DONE (with UNKNOWN result) | §6; named reports state client bsdsocket builders and vtable methods not decoded; kernel contract absent. |
| 6 | Reconcile Phase 2 first-read ordering with transport contract; state pointer-validity guarantees | DONE | §5; corrects `0x75a60`/`0x75c20` misread and confirms `0x6b868`/`0x6bee0` ordering; states what validity does/does not guarantee. |
| 7 | Command-by-command evidence table | DONE | §7 for `0x1d` and `0x1e`. |
| 8 | Identify missing build-matched client/server artifacts | DONE | §8. |
| 9 | Required verdict from the four allowed values | DONE | §10: `TRANSPORT_RULE_ONLY`. |
| 10 | Record filename, firmware/build label, byte size, SHA-256; separate archive/build/authenticity/console identity | DONE (authenticity/console NOT TESTED) | §1.1–1.2. |
| 11 | State address convention; do not mix | DONE | §1.3: flat decompressed NSO0 VMA for all local binary addresses. |
| 12 | Cite report section/path/hash/instruction for every material claim | DONE | Inline citations throughout; local instruction addresses. |
| 13 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence | DONE | §9; counter-evidence in §5 and §9. |
| 14 | No vulnerability/crash/exploit claim from suspicion alone | DONE | §5.3, §9, §10; explicit non-claims. |
| 15 | No malformed IPC, console probing, or unrelated-version assumptions | DONE | Static read-only analysis only; report-only cross-version limits noted in §6. |
| 16 | Verify addresses, hashes, counts, instructions against actual files analyzed | DONE | All binary instructions re-generated from local `main` (SHA-256 `f1be57c1…9361`); report hashes recomputed; helper `tools/bsdsocket_input_audit.py`, Capstone 5.0.7. NSO per-segment hashes/NCA authenticity NOT TESTED and stated. |
| 17 | Verdict matches evidence; use UNKNOWN/PARTIAL when missing | DONE | §10 `TRANSPORT_RULE_ONLY`; §8 lists missing items. |
| 18 | Fix wrong/missing items; list unfixable items openly | DONE | Corrected Phase 2 address/instruction misread in §5; all unfixable gaps listed in §8/§9. |
| 19 | Output file `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | DONE | This file. |
| 20 | Short plain-language summary and self-review at end | DONE | §0 and §11. |

**Self-review note:** I re-analyzed the 23.6.0 bsdsocket `main` directly for all cited server instructions; I did not re-analyze the client applets or any kernel/IPC implementation. Claims about those remain report-derived and are marked UNKNOWN where the named reports say they were not decoded. No defect, crash, exploit, privilege escalation, or jailbreak is claimed.
