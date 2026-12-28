# AI TASK 6.0 — BSDSOCKET THREE-HANDLER INPUT AUDIT

**Verdict: `CHECK_GAP_FOUND`** — static input-validation gaps were found in the selected handlers. This is **not** a vulnerability, crash, exploit, privilege-escalation or jailbreak finding: safe-use impact downstream of the sinks and service/retail caller reachability are not proven.

**Plain-language summary.** I re-read the local 23.6.0 bsdsocket `main` binary (its SHA-256 matches the corrected report) and re-decoded all dispatch tables. The corrected count of **143 handlers** is correct: the old report had 116 handler rows plus 27 missing handlers; its 114 verdict was stale. I selected three handlers that accept client data: command `0x15` (old report label SetSockOpt), command `0x1d` (RecvMMsg) and command `0x1e` (SendMMsg). All three wrappers check the raw IPC payload length and pass client fields to implementation code. The implementations contain real bounds checks on the packed message buffer. However, the two message-vector handlers (`0x1d`, `0x1e`) use a client-controlled message count to size a heap allocation before checking the buffer; `0x1e` also lacks the `0x400` per-message iovec cap that `0x1d` has. Both read the first byte of the buffer before checking the declared length. I did not test on a console and did not prove a reachable exploit, so these are recorded as check gaps / partial trace, not vulnerabilities.

## 1. Inputs, artifact identity and address convention

### 1.1 Named inputs used

| Input | Location used | Identity / evidence |
|---|---|---|
| Corrected dispatch report | `reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md` (website clone, `origin/main` `045ef53d6b4c4e03ad92d9d5d6c8b6157b13e6f2`) | 17,787 bytes, SHA-256 `f198d65086f8d15c1a9d8892fd3ebecb3e2799b3496be1ff6c3b23a7a68c9ff2`; begins with the 2026-12-28 correction note |
| Dispatch report archive | `reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.zip` | 5,812 bytes, SHA-256 `f578a2d21ae060ed9ae40d50de6edaa0161ffde652091c64037b4884cbc4e3a4`; contains the **old** Markdown only: 17,231 bytes, SHA-256 `efab55219a931f2dd1e8f5e88124eb1b79b97cd39ff4b9a3e803cbd6ee3b699e` |
| Alfredo correction 2026-12-28 | Prompt correction and corrected report header line 3 | States 143 handlers and the missing groups; states PM `0xe8e70` serves both `nsd:a` and `nsd:u` |
| Research summary | `RESEARCH_SUMMARY.md` (mariko clone `origin/main` `ba750dc6376e8049e33bb3e9c22597d0a9de9ddf`, 2026-12-28 corrections header) | Reviewed: its 2026-12-28 header covers NFC/fsp-srv/I18N/pasteboard items; its bsdsocket row (local line 706) records public `SendMMsgNoMem`/`RecvMMsgNoMem` OOB descriptions with **no retail caller, service permission path, or stock-state trigger established**. It does not itself contain the 143-handler count line; that line is the prompt/header correction above. |
| `main` binary | `...\Firmware_23.6.0\titles\0100000000000012_bsdsocket\Program\13e72855720adedf9ebdcf88a22f1e9d.nca\section0\main` | **935,108 bytes**, SHA-256 `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`; NSO0 flags `0x3f`; build-id string `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` |
| NCA / title | `13e72855720adedf9ebdcf88a22f1e9d.nca` | 943,616 bytes; SHA-256 `13e72855720adedf9ebdcf88a22f1e9dd27cc5199a20f11dd81bd38988fe2b14`; title `0100000000000012`, Program ExeFS |
| NPDM | Report lists `main.npdm`, 1,196 bytes, SHA-256 `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | **NOT TESTED** independently in this run; value is quoted from the corrected report, not re-hashed here |

The versioned `reports/ipc-bsdsocket-dispatch/` directory at `origin/main` `045ef53d6b4c4e03ad92d9d5d6c8b6157b13e6f2` contains exactly these two files (Markdown and ZIP); no other versioned evidence file exists in that directory.

**Identity separation:** the archive identity is the ZIP/Markdown hashes above; internal build consistency is the matching report/binary SHA-256 plus decoded instruction bytes; **Nintendo authenticity is NOT TESTED** (no signature/certificate verification was performed); **physical-console attribution is UNKNOWN/NOT TESTED** (no console or retail runtime was accessed).

### 1.2 Address convention

**Every address/VMA in this report is an offset in the decompressed flat NSO0 image of `main`, with `.text` at `0x0`** (`.rodata` `0x122000–0x172A54`, `.data` `0x173000–0x199F98`, `.bss` size `0xB10068`), matching the report. No ELF/NRO/file-offset addresses are mixed in. All instruction citations below are VMAs in that convention. Reproducible verification: `tools/bsdsocket_handler_audit.py`, output `BSDSOCKET_HANDLER_INPUT_AUDIT.log`; the full decoded handler list is `BSDSOCKET_DISPATCH_143.tsv`.

## 2. Reconciliation of the 143-handler dispatch table

### 2.1 Re-decoded handler counts from local binary

Decoded directly from the local `main` image with Capstone (see `BSDSOCKET_HANDLER_INPUT_AUDIT.log`):

| PM VMA | Dispatch mechanism (verified) | Handlers |
|---|---|---:|
| `0x6fc40` | inline SFCI cmd compare, `cbz w8, 0x6fcd4` (`0x6fc88`); handler calls `0x6fd60` | 1 |
| `0x6ff00` | compare chain via `0x70010` (`cmp w4,#0x81`/`#0x80`; cmd0 -> `0x701e0`; default error `0x7009c` -> `0x100ba0a`) | 3 |
| `0x70520` | inline SFCI cmd compare, `cbz w8, 0x705b4` (`0x70568`); handler calls `0x70640` | 1 |
| `0x71e60` | halfword table `0x12ba9e`, branch base `0x71fb4`, max `0xc9`; default `0x725c4` | 47 |
| `0x83f00` | **byte** table `0x12d43c`, branch base `0x84034`, max `0x64`; default `0x840c0` | 35 |
| `0xb2410` | **byte** table `0x12e42c`, branch base `0xb2544`, max `0x68`; default `0xb2584` | 22 |
| `0xb50b0` | compare chain via `0xb51c0`: cmd0 inline `0xb51e8`, cmd1 `0xb5228`, cmd2 `0xb52f0`; default error `0xb52f4` | 3 |
| `0xd1560` | compare chain via `0xd1670`: cmd0 `0xd17cc`, cmd1 `0xd1920`, cmd2 `0xd16ec` -> `0xd1ac0`, cmd3 `0xd1704`, cmd4 `0xd1c20`; default `0xd182c` | 5 |
| `0xe8e70` | halfword table `0x1334ac`, branch base `0xe8fc4`, index `w4-5`, max index `0x61` (cmd `5..102`); default `0xe9710` | 26 |
| **Total** | **1+3+1+47+35+22+3+5+26** | **143** |

Handler counts are verified in `BSDSOCKET_HANDLER_INPUT_AUDIT.log` (`TOTAL_HANDLERS=143 expected=143 OK`). Every dispatch slot was followed through its branch-slot stub to the final handler VMA; the 143 rows are in `BSDSOCKET_DISPATCH_143.tsv`.

### 2.2 Corrected missing groups (all 27 verified present)

| PM | Added command IDs (decimal) | Handler VMAs (flat NSO0) | Status |
|---|---|---|---|
| `0x6ff00` | `0` | `0x701e0` | VERIFIED (`0x70034 cbnz w4,#0x7009c`, `0x70048 b 0x701e0`); old default `0x701e0` mislabeled — true error default is `0x7009c` (`0x100ba0a`) |
| `0x71e60` | `200`, `201` (`0xc8`, `0xc9`) | `0x72254`, `0x7236c` | VERIFIED; inline handler slots reached from halfword entries, not tail-stubs |
| `0xb50b0` | `0` | `0xb51e8` | VERIFIED (`0xb51e4 cbnz w4,#0xb52f4`; fallthrough cmd0 at `0xb51e8`); old table omitted cmd0 |
| `0xd1560` | `0`, `1`, `4` | `0xd17cc`, `0xd1920`, `0xd1c20` | VERIFIED (`0xd16c8 cbz w4,#0xd17cc`; cmd1 `0xd16e8 b 0xd1920`; cmd4 `0xd16c4 b 0xd1c20`); true error default is `0xd182c` |
| `0xe8e70` | `12,13,15,30,31,40–43,50–52,60–64,100–102` (20 commands) | `0xc->0xe931c`, `0xd->0xe91e0`, `0xf->0xe9438`, `0x1e->0xea080`, `0x1f->0xea200`, `0x28->0xea3c0`, `0x29->0xea530`, `0x2a->0xea6e0`, `0x2b->0xea850`, `0x32->0xeaa00`, `0x33->0xeab90`, `0x34->0xead10`, `0x3c->0xeae90`, `0x3d->0xeb020`, `0x3e->0xe954c`, `0x3f->0xe8ff4`, `0x40->0xeb1b0`, `0x64->0xe90f8`, `0x65->0xe93d0`, `0x66->0xe90bc` | VERIFIED; 6 old entries + 20 corrected = 26 |

Total added: `1+2+1+3+20 = 27`; `116 + 27 = 143`. The old archive's embedded report says 116 table rows while its §8 verdict says 114; both are superseded by the corrected report and by the local binary decode.

### 2.3 `nsd:a` and `nsd:u` share PM `0xe8e70`

VERIFIED locally: registration function `0xe6c80` references `0x133129` ("nsd:u\0") at `0xe6c9c` and `0x13312f` ("nsd:a\0") at `0xe6cb0` (strings verified in `BSDSOCKET_HANDLER_INPUT_AUDIT.log`); data vtable `0x176878` has `0xe8e70` at slot `+0x10` (`BSDSOCKET_HANDLER_INPUT_AUDIT.log`). Both names therefore reach the same PM and the same 26 command handlers.

### 2.4 Additional report corrections (counter-evidence)

- The old report described `0x83f00` and `0xb2410` as halfword tables (`0x125b98`/`0x12ddae`); local decode shows **byte** tables at `0x12d43c` and `0x12e42c`.
- The old report's §5 "Handler Audit" inspected only three thin wrappers (`0x725e0`, `0x727d0`, `0x72960`) and inferred validation from a `CBZ` after a vtable call. It did not decode the implementation methods; it is not evidence that input checks exist or are absent. The selected handlers below are more meaningful because they carry client buffers, addresses/options and counts.
- The old report's vtable `0x173ad0` is not the command-method table used by the selected handlers. Local evidence: the command dispatch object's factory at `0x6dc40` sets its vtable pointer to `0x173350` and secondary pointer `0x1734f8` (`0x6dc54..0x6dc64`: `adrp x8,#0x173000; add x8,x8,#0x340; add x9,x8,#0x10; add x8,x8,#0x1b8; stp x9,x8,[x21]`). Calling slot `+0x30` from `0x173ad0` would read `0x71e60` itself (observed qword at `0x173b00`), which is recursion for command `0x2`, so that base cannot be the command-method table. Selected resolutions:
  - cmd `0x15`: `vtable 0x173350 + 0xc8 = 0x173408` -> `0x6dea0` -> thunk `add x0,x0,#8; b 0x6d3a0`.
  - cmd `0x1d`: `vtable 0x173350 + 0x108 = 0x173458` -> `0x6df20` -> `add x0,x0,#8; b 0x6b7f0`.
  - cmd `0x1e`: `vtable 0x173350 + 0x110 = 0x173460` -> `0x6df30` -> `add x0,x0,#8; b 0x6be70`.
  These resolutions are asserted in `BSDSOCKET_HANDLER_INPUT_AUDIT.log` (`selected_handler_resolution`).

## 3. Selection of exactly three handlers

The report's "Likely BSD Function" labels are guesses; I retain the report labels for identification and audit observable behavior, not the labels, as proof.

| Cmd (PM `0x71e60`) | Wrapper VMA | Report label | Client fields accepted | Why best audit candidate |
|---|---|---|---|---|
| `0x15` | `0x74bf0` -> impl `0x6d3a0` | SetSockOpt | fd/level/optname scalar words + client option-value pointer/length | Only selected handler that checks socket-option level/name and special option length (`0x1005`/`0x1006`, len 8) before reading client bytes; directly exercises option value/length validation |
| `0x1d` | `0x75960` -> impl `0x6b7f0` | RecvMMsg | fd, message count, flags, timeout pair, packed buffer of message headers/iovecs/addresses | Largest client-controlled structured buffer: nested per-message counts, iovec lengths, address lengths, offsets, allocation and bounded writeback; highest-value parser audit |
| `0x1e` | `0x75b40` -> impl `0x6be70` | SendMMsg | fd, message count, flags, packed buffer of message headers/iovecs/addresses | Direct sibling of `0x1d` on the input/send path; allows differential check of validation and exposes missing cap in `0x1e` |

I did not select the old report's three wrappers (`0x725e0`, `0x727d0`, `0x72960`) because their bodies are shallow dispatch wrappers and do not themselves carry the substantive client buffer/option parsing.

### 3.1 Shared handler contract observed

All three wrappers use the same CMIF/message-context pattern:
- `x0` = service result-slot pointer; `x1` = handler implementation object used for `[x21]` vtable dispatch; `x2` = message-context object with vtable; `x3` = raw-IPC pointer/length state.
- Before parsing, each calls message-context vtable slot `+0x0` with a descriptor from `.data` (`0x17a9d0` for `0x15`, `0x17aa10` for `0x1d`, `0x17aa18` for `0x1e`) and checks the return; this is an input/framework precheck, not semantic field validation.
- Each checks the raw IPC payload length and returns `0x100ce0a` on too-short input (`0x74c50`/`0x759d4`/`0x75ba0`).
- Each obtains a client buffer descriptor through message-context vtable `+0x10` and passes it as the buffer argument to the implementation.
- Post-call result classification and reply-buffer handling are separate from input checks (see §5).

## 4. Field-by-field traces

### 4.1 Command `0x15` — handler `0x74bf0` (SetSockOpt label)

**Dispatch chain (VERIFIED):** PM `0x71e60` halfword entry -> wrapper `0x74bf0` -> `0x173350+0xc8` -> slot `0x6dea0` -> thunk `0x6dea0` (`add x0,x0,#8; b 0x6d3a0`) -> implementation `0x6d3a0` -> internal `0x659a0` -> `0x51bb0`.

**Client fields and input checks:**
- **Raw IPC payload length:** wrapper `0x74c50 subs x8,x8,#0xc`; `0x74c54 b.lo 0x74d98` returns `0x100ce0a` (too short). Only after this check does `0x74c58 ldr x9,[x22]` read payload and advance it by `0xc` (`0x74c64`–`0x74c68`). VERIFIED.
- **fd (u32, raw+0), level (u32, raw+4):** loaded by `0x74c70 ldp w22,w23,[x9]`; **optname (u32, raw+8):** `0x74c74 ldr w24,[x9,#8]`. Wrapper passes them as `w3,w4,w5` to implementation (`0x74ca0`–`0x74ca8`). VERIFIED.
- **Client option-value buffer (ptr,len):** wrapper calls message-context vtable `+0x10` at `0x74c7c`–`0x74c80` with `x1=sp+0x10`, checks return; copies descriptor to `[sp]` (`0x74c88`, `0x74cac`) and passes `x6=sp` (`0x74c98`). VERIFIED as the source of ptr/len.
- **Implementation checks `0x6d3a0`:**
  - `0x6d3b4 ldp x11,x4,[x6]` loads client ptr (`x11`) and declared length (`x4`); `0x6d3d4 cmp x4,#0`; `0x6d3d8 csel x3,xzr,x11,eq` normalises a zero-length descriptor to a null pointer. VERIFIED.
  - Option name range check: `0x6d3b8`–`0x6d3dc` computes `w12=w5-0x1005` and `cmp w12,#1; b.hi 0x6d408`. Thus only optname `0x1005`/`0x1006` enter the special path; all other option names go to the general path. VERIFIED.
  - Special path (`0x6d3e8`–`0x6d404`): requires `len == 8` (`0x6d3e8 cmp x12,#8; b.ne 0x6d408`); if equal, it reads two signed 32-bit words from the client pointer (`0x6d3f0 ldrsw x12,[x11]`; `0x6d400 ldrsw x11,[x11,#4]`), stores them in a 16-byte stack pair and replaces `x3=sp`, `x4=0x10`. If `len != 8`, it does **not** reject: it falls back to `0x6d408` with the original client ptr/len. VERIFIED.
  - General path: `0x6d408 ldr x5,[x0,#8]` (implementation/session pointer), then `0x6d418 bl 0x659a0` with `w0=fd`, `w1=level`, `w2=optname`, `x3=value ptr (or 0 for len 0 / stack pair for special len 8)`, `w4=value length (0x10 for special copy)`, `x5=[x0+8]`. `0x659a0` copies these fields into a local request struct (`0x65a14`–`0x65a30`) and calls `0x51bb0` (`0x65a38`). VERIFIED to the `0x51bb0` sink; **0x51bb0 internal copy/index/syscall use was not fully disassembled (PARTIAL)**.
- **Output/reply checks (separate):** wrapper post-call classifies `w0` (`0x74cbc`–`0x74cd8`); on non-zero result it builds a 16-byte error reply via context vtable `+0x48` (`0x74ce8`–`0x74d08`), checks reply size `>=0x10` (`0x74d0c`–`0x74d14`) and stores 8 bytes to caller result (`0x74d20`); on zero result it obtains an output buffer via context vtable `+0x28` (`0x74d28`–`0x74d3c`), checks output size `>=0x10` (`0x74d40`–`0x74d48`), writes 8 bytes and commits via context vtable `+0x30` (`0x74d78`–`0x74d84`). These check server reply storage, not client input.

**Field trace:** fd -> `0x659a0 w0`; level -> `0x659a0 w1`; optname -> checked at `0x6d3dc`, then `0x659a0 w2`; value ptr/len -> optional 8-byte read at `0x6d3f0`/`0x6d400` or direct ptr/len at `0x6d408`–`0x6d418` -> `0x659a0` `0x51bb0`. See `BSDSOCKET_SELECTED_TRACE.tsv` rows `0x74bf0/0x15`.

### 4.2 Command `0x1d` — handler `0x75960` (RecvMMsg label)

**Dispatch chain (VERIFIED):** PM `0x71e60` halfword entry -> wrapper `0x75960` -> `0x173350+0x108` -> slot `0x6df20` -> thunk `0x6df20` -> implementation `0x6b7f0` -> `0x65700` -> `0x517a0`.

**Client fields and input checks:**
- **Raw IPC payload length:** `0x759d4 subs x8,x8,#0x20`; `0x759d8 b.lo 0x759a8` returns `0x100ce0a`. VERIFIED (see `BSDSOCKET_HANDLER_INPUT_AUDIT.log` landmark `0x759d4`).
- **Raw payload word fields:** wrapper copies the 0x20-byte raw payload to `sp+0x10..0x30` (`0x759f0`–`0x75a04`): `w3 = low32(payload[0..4])` (fd) and `w5 = low32(payload[4..8])` (message count) via `0x75a1c ldp w3,w5,[sp,#0x10]`; `w6 = low32(payload[8..12])` (flags) via `0x75a24`; `x7 = sp+0x20` (`0x75a3c`–`0x75a40`) points at raw payload `[16..32]` (16-byte timeout pair). VERIFIED.
- **Client buffer (ptr,len):** wrapper calls context vtable `+0x10` at `0x75a08`–`0x75a0c`, copies descriptor to `[sp]` (`0x75a14`, `0x75a34`) and passes `x4=sp`, `x1=&local`, `x2=&local+4`, `x7` as above to `0x6b7f0`. VERIFIED.
- **Implementation checks `0x6b7f0`:**
  - `0x6b81c ldp x23,x28,[x4]` loads client buffer ptr (`x23`) and len (`x28`); `0x6b82c cmp x28,#0`; `0x6b830 csel x21,xzr,x23,eq` normalises zero len to base 0; `0x6b834` saves timeout pair `x8,x9` from `[x7]`; `0x6b868 ldrb w8,[x23]` reads the first byte of the original client pointer **without rejecting len==0 and before the count check** (CHECK GAP G3).
  - **Message count:** `w20=w5` (client message count from raw payload). It is sign-extended to `x10` at `0x6b818`; allocation size is computed as `0x38 * w20` at `0x6b838`–`0x6b84c` (including `umulh` overflow detection and `csinv x27,x8,xzr,eq`), then `0x6b850 bl 0x120d00` allocates `x27`; `0x6b864 bl 0x11cb70` zero-fills `x27` bytes. There is **no upper bound or count-versus-buffer-length check before allocation** (CHECK GAP G1). `0x120d00` clamps size <1 to 1 (`0x120d0c`–`0x120d10`) and on allocation failure reaches the fatal path (`0x120d44`/`0x120d48` string `0x12aa1b`/`0x120d4c bl 0x11fa80`); no null return is checked at the call site.
  - **Parsing loop:** `0x6b874 cmp w20,#1; b.lt 0x6baf8` skips message parsing when count <1. For each message, every header field read is preceded by an end-of-buffer check (`0x6b8a4 add x9,x8,#4; 0x6b8a8 cmp x9,x27; b.hi 0x6bb04`, similarly at `0x6b8e0`, `0x6b924`, `0x6b964`, `0x6b9d4`, etc.), and every consumed offset is checked `sub ...,x21; cmp ...,x28; b.hi 0x6bb04`. VERIFIED.
  - **Per-message iovec count:** branch on first byte `==4` (4-byte lengths) vs other layout (8-byte lengths). Both branches load a signed iovec count (`0x6b8ec ldrsw x19,[x8]` / `0x6ba1c ldrsw x19,[x8]`) and check `cmp w19,#0x400; b.gt 0x6bb04` (`0x6b8f0`–`0x6b8f8`, `0x6ba20`–`0x6ba28`), limiting each message's iovec count to 1024; it then allocates `w19 * 16` (`0x6b8fc lsl x8,x19,#4; 0x6b908 bl 0x120d00`) and parses each iovec length with `+4 <= end` and offset `<= len` checks (`0x6b920`–`0x6b960`). VERIFIED cap and bounds checks; negative iovec count yields a non-`ge` `csinv` size (`x0 = ~0`) before allocation — not tested at runtime.
  - **Address and trailing fields:** address length and data pointer are validated (`+4 <= end`, offset `<= len` at `0x6b970`–`0x6b990`), trailing words read with `+4`/`+8` end checks (`0x6b994`–`0x6b9b8`), then the loop repeats for `w20` messages. VERIFIED.
  - **Sink call:** after final `offset <= len` check at `0x6baf8`–`0x6bb00`, `0x6bb78`–`0x6bb8c` loads fd/flags from saved raw fields, passes `x1=allocated parsed array`, `x2=count`, `w3=flags`, `x4=&timeout pair at x29-0x10`, `x5=session [this+8]`, and calls `0x65700(fd,array,count,flags,timeout,session)`. `0x65700` copies the request fields into a local struct (`0x65774`–`0x65790`) and calls `0x517a0` (`0x6579c`). VERIFIED to `0x517a0`; **downstream `0x517a0` handling of the client pointer/array is not fully disassembled (PARTIAL)**.
  - **Post-call and writeback (output side):** if `0x65700` returns negative, errno is read via `0x674a0` and stored; if zero it frees per-message arrays and the main array (`0x6bb1c`–`0x6bb50`); if positive, it writes `8` to the buffer's first byte (`0x6bba8`) and writes back message/iovec/address results into the same client buffer with explicit `<= end` checks (`0x6bbbc`–`0x6bd6c`) and `memcpy` calls to `0x11c9f0`. These are output-write checks on the client-provided storage, distinct from parsing input bounds. VERIFIED.
- Handler outer reply checks mirror `0x15`: result classification at `0x75a4c`–`0x75a64`; the same context `+0x48` error reply (`size >=0x10`), `+0x28` success output (`size >=0x10`) and `+0x30` commit pattern follows in the wrapper.

**Field trace:** fd -> `0x65700 w0`; message count -> allocation size at `0x6b838`–`0x6b84c`, parse loop count, and `0x65700 x2`; flags -> `0x65700 w3`; timeout pair -> `0x65700 x4`; buffer ptr/len -> parse bounds checks and `0x65700 x1`/writeback. See `BSDSOCKET_SELECTED_TRACE.tsv` rows `0x75960/0x1d`.

### 4.3 Command `0x1e` — handler `0x75b40` (SendMMsg label)

**Dispatch chain (VERIFIED):** PM `0x71e60` halfword entry -> wrapper `0x75b40` -> `0x173350+0x110` -> slot `0x6df30` -> thunk `0x6df30` -> implementation `0x6be70` -> `0x65520` -> `0x51290`.

**Client fields and input checks:**
- **Raw IPC payload length:** `0x75ba0 subs x8,x8,#0xc`; `0x75ba4 b.lo 0x75ce8` returns `0x100ce0a`; pointer advanced by `0xc` (`0x75bb4`–`0x75bb8`). VERIFIED.
- **Raw payload word fields:** `0x75bc0 ldp w22,w23,[x9]` loads fd (`w22`) and message count (`w23`); `0x75bc4 ldr w24,[x9,#8]` loads flags (`w24`); wrapper passes `w3=w22`, `w5=w23`, `w6=w24`, `x4=sp` buffer descriptor (`0x75bd8`–`0x75c08`). VERIFIED.
- **Client buffer:** context vtable `+0x10` descriptor copied to `[sp]` (same pattern as `0x75960`); no timeout pointer is passed (implementation `0x6be70` does not use `x7`). VERIFIED.
- **Implementation checks `0x6be70`:**
  - `0x6bea0 ldp x23,x28,[x4]` loads ptr/len; `0x6beb4 cmp x28,#0`; `0x6bebc csel x21,xzr,x23,eq`; `0x6bee0 ldrb w8,[x23]` reads first byte **before** count/length checks (CHECK GAP G3).
  - **Message count:** `w20=w5`; allocation size `0x38 * w20` at `0x6bea4`–`0x6bec4`, `0x6becc bl 0x120d00`, zero fill `0x6bedc bl 0x11cb70`. No upper/count-vs-length check before allocation (CHECK GAP G1).
  - **Parsing loop:** same two layouts selected by first byte (`0x6bf0c cmp w8,#4`); entry reads and offsets checked against `x27=ptr+len` and `x28=len` (`0x6bf20`–`0x6c0f4`, error branch `0x6c168` with `-1`/errno `0x16`); per-message header parses iovec lengths, address length/data, and trailing words with bounds checks. VERIFIED.
  - **Per-message iovec count missing cap:** at `0x6bf60 ldrsw x26,[x8]` (and alternate layout `0x6c088 ldrsw x26,[x8]`) the count is loaded, stored, and used for `x26 * 16` allocation (`0x6bf64 lsl x8,x26,#4; 0x6bf74 bl 0x120d00`), but there is **no `cmp w26,#0x400; b.gt` guard** (unlike `0x6b7f0` at `0x6b8f0`/`0x6ba20`). Negative counts produce the `csinv` non-`ge` size (`~0`) before allocation. This is CHECK GAP G2. VERIFIED by instruction sequence inspection.
  - **Sink call:** after final offset check `0x6c15c`–`0x6c164`, `0x6c1dc`–`0x6c1ec` loads fd/flags/session and calls `0x65520(fd,array,count,flags,session)`. `0x65520` copies fields into a local struct (`0x6558c`–`0x655a8`) and calls `0x51290` (`0x655b0`). VERIFIED to `0x51290`; **downstream `0x51290` copy/index/syscall use is not fully disassembled (PARTIAL)**.
  - **Post-call buffer update (output side):** on success/positive result, `0x6c1fc`–`0x6c42c` walks messages, computes write positions and checks `x22 <= x27` (`0x6c300`, `0x6c410`) before writing result words into the client buffer; out-of-range goes to `0x6c438`. VERIFIED bounds checks.
- Handler outer reply checks mirror the same context `+0x48`/`+0x28`/`+0x30` reply patterns (`0x75c0c`–`0x75cfc`).

**Field trace:** fd -> `0x65520 w0`; message count -> allocation size and parse loop and `0x65520 x2`; flags -> `0x65520 w3`; buffer ptr/len -> parse bounds checks and post-call bounded buffer update. See `BSDSOCKET_SELECTED_TRACE.tsv` rows `0x75b40/0x1e`.

## 5. Input checks vs reply/output-buffer checks

**Input-side checks (covered above):** raw IPC length minimums (`0xc`/`0x20`/`0xc`), message-context precheck (`vtable+0x0`), buffer descriptor pointer/len recovery via `vtable+0x10`, option-name/length special checks in `0x15`, packed-header end/offset bounds and `0x400` iovec cap in `0x1d`, packed-header end/offset bounds in `0x1e`.

**Reply/output-side checks (not input validation):** each wrapper classifies the implementation result word, checks/creates a 16-byte error reply through context `+0x48` (requiring returned size `>=0x10`), or gets a reply buffer through context `+0x28`, checks its size `>=0x10`, writes the 8-byte result, and commits it through context `+0x30`. `0x1d`/`0x1e` also perform bounded writeback/update into the client-supplied buffer after the internal call; those write bounds are output-side guards and do not retroactively validate input.

## 6. Findings, check gaps and limitations

| ID | Observation | Evidence | Safe-use / vulnerability status |
|---|---|---|---|
| G1 | In both `0x1d` and `0x1e`, a client 32-bit message count is used to compute and allocate `0x38*count` bytes **before** checking the buffer has that many entries or any plausible cap. Overflow/negative handling yields a huge size (`-1` on overflow via `csinv`), and allocator failure reaches a fatal path. | `0x6b818`–`0x6b864`; `0x6be9c`–`0x6bedc`; `0x120d00` -> `0x120d44`/`0x120d48`/`0x120d4c bl 0x11fa80` | **Check gap verified statically. No exploit/crash/DoS claim:** allocator behavior and downstream use are only partially traced; service/retail reachability is UNKNOWN. |
| G2 | `0x1e` lacks the `0x400` per-message iovec-count cap present in `0x1d`; its iovec count is used for a `count*16` allocation and a loop before validating all entries against the buffer. | `0x6bf60`–`0x6bf74` and `0x6c088`–`0x6c09c` have no `#0x400` compare; compare `0x6b8f0` and `0x6ba20` in `0x1d` | **Check gap verified statically. No memory-safety/vulnerability claim.** Each parsed iovec still has end/offset bounds checks; negative count reaches allocator failure path; reachability UNKNOWN. |
| G3 | Both `0x1d` and `0x1e` read `ldrb [x23]` (first client buffer byte) before checking `x28` (declared length) or message count; zero-length descriptors or the descriptor pointer's validity for len 0 are not checked at this read. | `0x6b868`, `0x6bee0`; descriptor provenance from context `+0x10` not fully specified in named inputs | **Check gap verified statically as an unguarded first-byte read; no crash/OOB claim** without proving descriptor pointer/len-0 behavior and reachability. |
| G4 | `0x15` special-cases optnames `0x1005`/`0x1006` only when length is 8; other lengths fall through to the general `0x659a0` path rather than being rejected at `0x6d3a0`. | `0x6d3dc`–`0x6d408` | Observation only; downstream `0x659a0`/`0x51bb0` may validate further (not fully traced). |
| L1 | Downstream sinks `0x51bb0` (`0x15`), `0x517a0` (`0x1d`), and `0x51290` (`0x1e`) were not fully disassembled to final copy/index/syscall use. | call sites `0x65a38`, `0x6579c`, `0x655b0` | **PARTIAL**: client fields verified through intermediate request structs only. |

No crash, exploit primitive, privilege escalation, information leak, or jailbreak is claimed. The flag `CHECK_GAP_FOUND` means the static validation chain has gaps relative to the requested verification; it is not a vulnerability severity verdict.

## 7. Service and retail caller reachability

- **Static command dispatch reachability: VERIFIED.** PM `0x71e60` validates the SFCI header (`0x71e88`–`0x71e98` magic `0x49434653`), reads the command word, dispatches through halfword table/branch slots, and reaches wrappers `0x74bf0`, `0x75960`, `0x75b40` for commands `0x15`, `0x1d`, `0x1e` respectively. Those wrappers call the implementation methods resolved above (`BSDSOCKET_HANDLER_INPUT_AUDIT.log`).
- **Service-name binding for PM `0x71e60` / selected handlers: INFERRED/UNKNOWN.** The named corrected report associates this PM with the BSD socket interface, and the NPDM/report lists `bsd:u`, `bsd:a`, `bsd:s`, `bsd:nu`, but the named evidence does not directly establish a registration ADR or runtime service-name->PM binding for `0x71e60`. I therefore mark direct service reachability of these handlers **UNKNOWN**.
- **Retail caller reachability: UNKNOWN / NOT TESTED.** No retail title/module artifacts or runtime logs are in the named inputs; no console runtime testing was performed. The existence of a client-side command builder or a service name does not prove that a retail process can reach commands `0x15`, `0x1d`, or `0x1e`. `RESEARCH_SUMMARY.md` (checked at `origin/main` `ba750dc`, local line 706) likewise records for the public `SendMMsgNoMem`/`RecvMMsgNoMem` OOB descriptions that **no retail caller, service permission path, or stock-state trigger was established from the checked artifacts**, and marks runtime transfer NOT TESTED. That is consistent with this audit's UNKNOWN reachability and non-vulnerability caveat.
- **Prerequisites missing for any impact claim:** direct service binding evidence, runtime dispatch/caller log, allocator/runtime behavior for large sizes, and completed trace through `0x51bb0`/`0x517a0`/`0x51290`.

## 8. Claims classification and counter-evidence

- **VERIFIED:** local main hash/build-id; 143 handler count and all 27 corrected missing entries; byte-table corrections for `0x83f00`/`0xb2410`; `nsd:a`/`nsd:u` shared `0xe8e70`; selected handler vtable resolution `0x173350`; wrapper raw-length checks; option `0x1005`/`0x1006` length check; packed-buffer bounds checks and `0x1d` `0x400` iovec cap; `0x1e` absence of that cap; first-byte read before length check; call chains to internal sinks; reply-buffer checks.
- **INFERRED:** handler semantic labels (SetSockOpt/RecvMMsg/SendMMsg) come from the old report's "Likely" table; the dispatch and parser behavior are verified, but exact API names are not re-proven from symbols. Service association of `0x71e60` is inferred from the report, not directly proven.
- **NOT TESTED:** runtime execution on console/emulator; NPDM hash re-computation; Nintendo signature/authenticity; retail caller presence; allocator behavior for crafted sizes; output behavior of `0x51bb0`/`0x517a0`/`0x51290`.
- **UNKNOWN:** direct service-name binding for PM `0x71e60`; retail reachability; whether any check gap can produce an observable failure or memory-safety impact.
- **Counter-evidence / older claims checked:** old report's 114/116 counts are contradicted by local decode (143) and by the correction note; old report's thin wrapper audit did not inspect semantic implementations; old report's vtable `0x173ad0` is not the command-method table for the selected handlers; old report's halfword table descriptions for `0x83f00`/`0xb2410` are contradicted by local byte-table decode.

## 9. Supporting files and reproducibility

| File | Purpose |
|---|---|
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | This report |
| `BSDSOCKET_DISPATCH_143.tsv` | 143 decoded handler rows: PM, cmd (hex/dec), final handler VMA, dispatch kind, correction source |
| `BSDSOCKET_SELECTED_TRACE.tsv` | 16 field-trace rows for the three selected handlers |
| `BSDSOCKET_HANDLER_INPUT_AUDIT.log` | Script verification log: hashes, counts, missing groups, nsd strings/shared vtable, selected resolutions, instruction landmarks |
| `tools/bsdsocket_input_audit.py` | Read-only NSO0 loader / Capstone disassembler helper |
| `tools/bsdsocket_handler_audit.py` | Reproduces the TSV/log outputs and assertions (`python tools/bsdsocket_handler_audit.py`) |

All conclusions above are from static disassembly of the local `main` and the named report/correction; no destructive, live, or unauthorized console testing was done.

## 10. Self-review checklist

| Requirement / check | Result | Evidence |
|---|---|---|
| Re-read named inputs; if input absent stop branch and mark UNKNOWN | DONE | Corrected report + archive hashed (§1.1); `RESEARCH_SUMMARY.md` (origin/main `ba750dc`) reviewed, including its bsdsocket reachability row; the 143-handler correction is the prompt/report-header 2026-12-28 note. No substitute file used for absent inputs. |
| Record artifact filename, build label, size, SHA-256; distinguish archive/build/authenticity/console identity | DONE (authenticity/console NOT TESTED) | §1.1 hashes/sizes; main hash independently verified; NPDM hash quoted from report, not re-hashed; Nintendo authenticity and physical-console attribution explicitly NOT TESTED/UNKNOWN. |
| State address convention for every address; no mixed conventions | DONE | §1.2 and all tables use flat decompressed NSO0 VMA (.text 0x0). |
| Cite report section/path/hash/disassembly/test/log for material claims | DONE (with PARTIAL sinks noted) | Inline VMAs/instruction text throughout; script/log and TSV files; §9. |
| Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; include counter-evidence | DONE | §8; per-row statuses in §4/§6; old-report counter-evidence in §2.4/§8. |
| Reconcile 143 handler table and corrected missing groups | DONE | §2 counts sum 143; 27 missing entries all present; TSV 143 rows; log assertions OK. |
| Select exactly three handlers accepting client buffers/lengths/addresses/options and state why | DONE | §3: `0x15` option buffer/len, `0x1d` packed msghdr buffer, `0x1e` packed msghdr buffer. |
| Trace every client-controlled field through validation to allocation/copy/index/socket use | **PARTIAL** | §4 traces all selected fields to intermediate sinks; downstream `0x51bb0`/`0x517a0`/`0x51290` not fully disassembled (L1, §6). |
| Distinguish client input checks from reply/output buffer checks | DONE | §5 and per-handler output/reply paragraphs. |
| Establish service and retail reachability or mark UNKNOWN | DONE as UNKNOWN for service/retail; static dispatch VERIFIED | §7: static PM->handler path verified; direct service binding and retail callers UNKNOWN/NOT TESTED. |
| Do not infer vulnerability from suspicious pattern; no crash/exploit/privilege/jailbreak claim without proof | DONE | §6 verdict caveat; `CHECK_GAP_FOUND` limited to static check gaps; no vulnerability/impact claim. |
| Include plain-language summary, supporting tables/scripts/logs, final Self-review | DONE | Summary at top; §9 files; this section at end. |
| Verify addresses, hashes, counts and quoted instructions against actual binary/files | DONE (NPDM NOT TESTED) | `tools/bsdsocket_handler_audit.py` assertions and log; local file SHA-256; all quoted instructions generated from local `main`; NPDM not independently verified (§1.1). |
| Verdict matches evidence; use UNKNOWN/PARTIAL when evidence missing | DONE | `CHECK_GAP_FOUND` supported by G1–G3 static checks; downstream and reachability marked PARTIAL/UNKNOWN. |
| Fix anything wrong/missing; list unfixable gaps openly | DONE | Corrected old table anomalies; open gaps G1–G4/L1 and missing prerequisites listed in §6/§7. |

