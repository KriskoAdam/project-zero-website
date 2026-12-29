# BSDSOCKET ZERO-LENGTH REJECTION OBSERVABILITY

**Phase 3 derived report — zero-length descriptor and zero-length iovec cases**
**Firmware:** Horizon OS 23.6.0
**Service:** bsdsocket (title `0100000000000012_bsdsocket`), commands `0x1d` (RecvMMsg label) and `0x1e` (SendMMsg label)
**Method:** static read-only re-audit of the two named Phase 3 reports plus the bsdsocket `main` NSO0 binary cited by them. No IPC was sent, no console or emulator was used.

---

## 0. Plain-language summary

This report answers which zero-length cases (zero-length client buffer descriptor, zero-length iovec array/count) can be observed safely on an owner-controlled console, and which error or result code each layer is expected to return. It separates three tiers:

1. **Documented behavior** — what the transport/header/in-line-payload checks do with zero-length input (proven from local disassembly of the 23.6.0 bsdsocket `main`).
2. **Phase 3 observations** — what the two named Phase 3 reports (`BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` and `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md`) and the five supporting bsdsocket reports establish about zero-length handling at each layer.
3. **UNKNOWN cases** — anything that requires client-side construction, request-context vtable implementation, kernel IPC mapping/ownership, or retail reachability that the named artifacts do not contain.

Key finding: zero-length **in-line payloads** and zero-length **CMIF/HIPC headers** are consistently rejected with defined error codes. Zero-length **buffer descriptors** (`{ptr,len}`) are NOT explicitly rejected by the handler — the code normalizes a zero length to a null bounds base via `csel` and then performs an unguarded first-byte read through the original pointer before any length/count check. Whether such a descriptor can be constructed by a client, whether the pointer is mapped/readable, and what error code the transport or kernel returns, is UNKNOWN. Zero-length **iovec count** reaches allocation before the shared helper rejects counts > `0x400`; count `0` itself is not rejected by any count check and results in a 1-byte allocation after the allocator clamp. Whether any retail path can trigger these cases is unresolved.

**Working verdict: UNRESOLVED** — not consistently rejected, not silently normalized; the zero-length descriptor contract at the transport/kernel boundary is not proven either way by the named artifacts.

---

## 1. Inputs and artifact identity

### 1.1 Exact named Phase 3 reports used

| Role | Exact-named file | Bytes | SHA-256 | Source |
|---|---|---:|---|---|
| Descriptor transport contract | `reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | reported by task input | recomputed on disk | task input |
| Retail command path proof | `reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` | reported by task input | recomputed on disk | task input |

The working copies located under `.pz_tmp/task9_inputs/` and `.pz_tmp/task10_inputs/` are byte-identical to the named reports per the contract report §1.1; those hashes are recorded below for reference.

| Role | Exact-named reference file | Bytes | SHA-256 | Notes |
|---|---|---:|---|---|
| Phase 2 zero-length audit | `.pz_tmp/task9_inputs/history/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md` | 11,792 | `3b7980badd2c64c3dd03431074cb03446869980510f96f1d289b57478b183669` | Contains 2026-12-29 correction; final verdict UNKNOWN/PARTIAL. |
| IPC server dispatch decode (v3) | `.pz_tmp/task10_inputs/IPC_SERVER_DISPATCH_DECODE.md`; identical copy at `.pz_tmp/task9_inputs/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f2081b4bd19c2d1616545bdeee31558c409e1ce5a1d1ec0c055` | Same hash for both copies. |
| Client callsite survey | `.pz_tmp/task9_inputs/IPC_CLIENT_CALLSITE_SURVEY.md` | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` | HOS 23.0.0 / 23.5.0 applets; verdict UNKNOWN. |
| Dispatch/auth boundaries | `.pz_tmp/task9_inputs/IPC_DISPATCH_AUTH_BOUNDARIES.md` | 35,457 | `fd07afa7fc8efb6d921be3a1bc0a6aff2a06344e84876fccd3866ee795abae8e` | Verdict PARTIAL_MAP. |

### 1.2 Binary artifact referenced by the named reports

| Artifact | Path | Bytes | SHA-256 | Build label |
|---|---|---:|---|---|
| bsdsocket `main` (NSO0, flags `0x3f`) | `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\Firmware_23.6.0\titles\0100000000000012_bsdsocket\Program\13e72855720adedf9ebdcf88a22f1e9d.nca\section0\main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` | Firmware 23.6.0 |
| bsdsocket `main.npdm` | same `section0` directory | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | Firmware 23.6.0 |
| bsdsocket NCA `13e72855720adedf9ebdcf88a22f1e9d.nca` | NCA parent directory | 943,616 | `13e72855720adedf9ebdcf88a22f1e9dd27cc5199a20f11dd81bd38988fe2b14` | Firmware 23.6.0 (quoted from `BSDSOCKET_REACHABILITY.log`, not re-hashed) |

**Identity separation:**
- **Archive identity:** SHA-256 and byte sizes in §1.1–§1.2; two dispatch-decode copies are byte-identical.
- **Internal build consistency:** `main` hash/size/build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` match the reports; LZ4 decompression succeeded; segment placement matches `.text` `0x0`, `.rodata` `0x122000`, `.data` `0x173000`.
- **Nintendo authenticity:** NOT TESTED (no signature or certificate verification).
- **Physical-console attribution:** UNKNOWN / NOT TESTED (no console or runtime trace).

### 1.3 Address convention

Every binary address in this report is a **VMA in the decompressed flat NSO0 image of the 23.6.0 bsdsocket `main`, with `.text` at VMA `0x0`**. These are not compressed NSO0 file offsets, not ELF VAs, not NRO VAs, and not runtime virtual addresses. Client-applet addresses quoted from supporting reports use those reports' conventions and are identified as report claims, not mixed into the server decode. All addresses are hexadecimal.

---

## 2. Zero-length cases — classification matrix

The matrix below separates **documented behavior** (proven from local disassembly and named-report instruction citations), **Phase 3 observations** (what the named Phase 3 reports and the five supporting bsdsocket reports establish), and **UNKNOWN** cases (evidence absent from the named artifacts). Two descriptor forms are distinguished:

- **Client buffer descriptor** — the `{ptr, len}` pair obtained through message-context vtable `+0x10` and passed to implementations `0x6b7f0` (`0x1d`) and `0x6be70` (`0x1e`).
- **Zero-length iovec count** — the client 32-bit message count / iovec count fields carried in the raw in-line payload and used for allocation sizing.

| # | Descriptor form | Layer | Documented behavior (PROVEN) | Phase 3 observation | UNKNOWN |
|---|---|---|---|---|---|
| Z1 | Client buffer descriptor `{ptr,len}` | HIPC/CMIF transport header (total input size) | PM `0x71e60` requires `>=0x10` bytes after CMIF header; zero/short input fails at `0x71e78` (`subs x9,x9,#0x10`; `0x71e7c b.lo #0x71eec`) → error `0x1940a`. | Contract report §4 table row 1; §7 table cmd `0x1d`/`0x1e` PM header checks. | Whether the client can construct a total message whose declared HIPC size is exactly zero while still carrying a valid SFCI header (the 16-byte minimum would already fail). |
| Z2 | Client buffer descriptor `{ptr,len}` | CMIF `SFCI` header (16 bytes) | Fixed 16-byte header; zero or short message rejected by same PM check. Bad magic → error `0x1a60a` (`0x71e90`–`0x71e98` → `0x71f04`). | Contract report §4 table row 2; §7 table. | None at this layer; header is server-validated before command dispatch. |
| Z3 | Client buffer descriptor `{ptr,len}` | Command-ID range | `0x1d`/`0x1e` are valid table entries (`0x12bad8`, `0x12bada`); commands `>0xc9` go to default/error. | Contract report §4 table row 3; §2.2. | None at this layer; `0x1d`/`0x1e` are accepted commands. |
| Z4 | Client buffer descriptor `{ptr,len}` | In-line raw payload words | `0x1d`: remaining length must be `>=0x20` (`0x759d4 subs x8,x8,#0x20`; `0x759d8 b.lo #0x759a8`) → error `0x100ce0a`. `0x1e`: `>=0xc` (`0x75ba0 subs x8,x8,#0xc`; `0x75ba4 b.lo #0x75ce8`) → error `0x100ce0a`. Zero-length or short payload returns `0x100ce0a` **before** descriptor retrieval. | Contract report §4 table row 4; §7 table wrapper raw payload checks. | Whether the client can send a zero-length in-line payload that still reaches the wrapper (the wrapper minimum check rejects it first). |
| Z5 | Client buffer descriptor `{ptr,len}` | Buffer descriptor retrieval (context vtable `+0x10`) | Wrapper calls vtable `+0x10` (`0x75a08`–`0x75a0c` for `0x1d`; `0x75bcc`–`0x75bd0` for `0x1e`), checks result, copies `{ptr,len}` to stack descriptor, passes `x4=sp` to implementation. No zero-length check at the wrapper. | Contract report §4 table row 5; §7 table descriptor retrieval column. | **What request-context vtable `+0x10` returns for len==0** — whether it accepts, rejects, or normalizes; what pointer `x23` holds when len==0; whether the client can supply such a descriptor through the IPC transport. Client-side construction and vtable method implementations are absent from named inputs. |
| Z6 | Client buffer descriptor `{ptr,len}` | Implementation zero-length normalization | `0x1d`: `0x6b82c cmp x28,#0`; `0x6b830 csel x21,xzr,x23,eq` — zero length normalizes bounds base `x21` to 0, **no reject branch**. `0x1e`: `0x6beb4 cmp x28,#0`; `0x6bebc csel x21,xzr,x23,eq` — same. | Contract report §5.2 table rows for `0x6b82c`–`0x6b830` and `0x6beb4`–`0x6bebc`; Handler Input Audit §4.2–§4.3 (G3: unguarded first-byte read). | Whether `len==0` is even reachable at this point (depends on Z5/Z4 outcomes). |
| Z7 | Client buffer descriptor `{ptr,len}` | Implementation first-byte read | `0x1d`: `0x6b868 ldrb w8,[x23]` reads first byte through **original pointer** before count check and before parse bounds. `0x1e`: `0x6bee0 ldrb w8,[x23]` — same. Both reads precede `cmp w20,#1` count check. | Contract report §5.2; Handler Input Audit G3 (`0x6b868`, `0x6bee0`); Zero-Length Buffer Audit correction §3 (reconciles first-read ordering). | Whether `x23` is null, mapped, or readable when `len==0`; pointer provenance and kernel mapping are absent from named inputs. |
| Z8 | Client buffer descriptor `{ptr,len}` | Parse bounds after first-byte read | For `len==0`, `x21=0` and `end=x21+x28=0`; parse loop immediately fails its bounds check if entered (`0x6b8a4`–`0x6b8d0`, `0x6b8cc cmp x11,x28; b.hi`). | Contract report §5.3. | Whether the parse loop is entered at all given the unguarded first-byte read at Z7. |
| Z9 | Zero-length iovec count | Message count field (raw payload offset 4) | Count is untrusted 32-bit wire field; no range check in PM `0x71e60` or wrappers. Count `0` → allocation size `0x0`, clamped to 1 byte by `0x120d00` (`cmp x0,#1`; `csinc x19,x0,xzr,hi`), zero-fill `0x11cb70` returns immediately for size 0. | Message Count Audit §3–§4; IOVEC Validation §5 table row "Count == 0". | Whether any retail/client path supplies count `0` for `0x1d`/`0x1e`; downstream kernel behavior for iovlen 0 is NOT TESTED. |
| Z10 | Zero-length iovec count | Per-message iovec count cap | `0x1d`: `cmp w19,#0x400; b.gt` at `0x6b8f0`/`0x6ba20` — rejects signed `>0x400`. `0x1e`: **no `0x400` cap** (`0x6bf60`–`0x6bf80`, `0x6c088`–`0x6c0a8`). Count `0` passes both parsers (loop skipped via `cmp w..,#1; b.lt`). | IOVEC Validation §3, §5, §8. Handler Input Audit G2. | What observable effect count `0` has at runtime (allocator behavior, sink `1..32` bound rejects count `0`, returns error `0x16`/`0x5a`). |
| Z11 | Zero-length iovec count | Shared helper `0x68860` effective bound | `cmp w1,#0x400; b.hi 0x688bc` — unsigned HI rejects count `>0x400`; count `0` passes. Returns error `0x5a` on rejection. Called after allocation/parse, before kernel-facing calls `0x51400`/`0x51110`. | IOVEC Validation §3.3, §8. | Kernel-side handling of count `0` at `0x51400`/`0x51110`; not present in named inputs. |

### 2.1 Expected error / result code per layer

| Layer | Zero-length input → expected code | Evidence |
|---|---|---|
| PM `0x71e60` total input size `< 0x10` (covers zero-length message) | `0x1940a` | `0x71e78 subs x9,x9,#0x10`; `0x71e7c b.lo #0x71eec`; Contract §4 table row 1 |
| PM `0x71e60` bad SFCI magic | `0x1a60a` | `0x71e90`–`0x71e98` → `0x71f04`; Contract §4 table row 2 |
| Wrapper `0x75960` (`0x1d`) in-line payload `< 0x20` | `0x100ce0a` | `0x759d4 subs x8,x8,#0x20`; `0x759d8 b.lo #0x759a8`; Contract §7 table |
| Wrapper `0x75b40` (`0x1e`) in-line payload `< 0xc` | `0x100ce0a` | `0x75ba0 subs x8,x8,#0xc`; `0x75ba4 b.lo #0x75ce8`; Contract §7 table |
| Buffer descriptor `len==0` at handler implementation | **No explicit error code** — `csel` normalization, no reject branch | `0x6b82c`/`0x6b830` (`0x1d`); `0x6beb4`/`0x6bebc` (`0x1e`); Contract §5.2 |
| First-byte read on descriptor with `len==0` | Not defined by code — depends on pointer validity | `0x6b868 ldrb w8,[x23]` (`0x1d`); `0x6bee0 ldrb w8,[x23]` (`0x1e`); Contract §5.2, Z7 |
| Message count `0` (zero-length iovec array) | Allocates 1 byte after clamp; parse loop skipped; sink rejects count `0` with errno `0x16` (`0x517a0` path) or `0x5a` (`0x51290` path) | Message Count Audit §4.1, §5; `0x120d00` clamp; `0x51814–0x51824`, `0x512ac–0x512c8` |
| Message count `>0x400` (signed, `0x1d` only) | Parser error `0x16` (`b.gt` → `0x6bb04`) | IOVEC Validation §3.1 |
| Message count `>0x400` (unsigned, shared helper) | Error `0x5a` from `0x68860` before kernel call | IOVEC Validation §3.3 |

---

## 3. Minimal non-destructive test sequence

This sequence is a **design-only** specification. It must not be executed against any console or target that is not the project-owned test setup. No malformed IPC, no access-control bypass, no destructive testing. The sequence is written so that each step is benign (observation of error codes from well-formed structural variants that the server already validates) and each step has an abort condition. No result is claimed unless the report evidence supports it; where evidence is absent the step is marked as producing UNKNOWN output.

### 3.1 Preconditions (all must hold; otherwise abort)

| # | Precondition | Status in named artifacts | Evidence |
|---|---|---|---|
| P1 | Project-owned test setup with firmware 23.6.0 bsdsocket `main` available for static analysis only. | VERIFIED (artifact present) | §1.2 hash `f1be57c1…59361`, size 935,108 |
| P2 | Ability to open a session to a bsdsocket service name that routes to PM `0x71e60` at runtime. | UNKNOWN — `bsd:a` → PM `0x71e60` binding is INFERRED, not proven | Retail Command Path Proof §8 verdict `RETAIL_PATH_NOT_ESTABLISHED`; Contract §10 PM-to-service-name binding UNKNOWN |
| P3 | A client capable of constructing CMIF/SFCI requests for commands `0x1d` and `0x1e` with controlled raw payload and controlled buffer descriptor `{ptr, len}`. | UNKNOWN — no bsdsocket client command builder in named inputs | Client Callsite Survey §9; Auth Boundaries §7.1 item 5 |
| P4 | Ability to observe the server's returned result code / errno without modifying console state. | NOT TESTED — no runtime log exists | Contract §8 missing item 17; Retail Proof §8 |
| P5 | No access-control bypass; no malformed requests beyond structural length variants the server already validates. | Required by project rules | Project Zero Research Rules |

**Abort precondition:** If any of P2–P4 cannot be satisfied on the project-owned test setup, stop the sequence and mark all dependent cases UNKNOWN. Do not attempt to bypass P2–P4.

### 3.2 Test steps

Each step lists the input, the expected server-layer reaction (from evidence), the expected log/code, the abort condition, and the cleanup.

| Step | Input variant | Target layer | Expected result (evidence-based) | Expected log/observable | Abort condition | Cleanup |
|---|---|---|---|---|---|---|
| T1 | Valid SFCI request, total message size `0` bytes (no header) | PM `0x71e60` header length check | Rejected; error `0x1940a` | PM error return `0x1940a` | If any code other than `0x1940a` is returned, abort and record actual code as UNKNOWN vs. documented | Close session |
| T2 | Valid SFCI header (16 bytes) with command `0x1d` or `0x1e`, zero in-line payload bytes after header | Wrapper raw payload minimum check | Rejected; error `0x100ce0a` | Wrapper error return `0x100ce0a` | If descriptor retrieval is reached instead, abort (contradicts documented ordering) | Close session |
| T3 | Valid SFCI header + minimum raw payload (`0x20` for `0x1d`, `0x0c` for `0x1e`), valid fd/count/flags fields, buffer descriptor `{ptr, len=0}` | Wrapper descriptor retrieval `vtable+0x10` → implementation | Wrapper accepts descriptor retrieval (no zero-length check at wrapper); implementation normalizes `x21=0` via `csel`; first-byte read `ldrb [x23]` occurs through original pointer | Whether the server returns an error or proceeds past the first-byte read — NOT CLAIMED; record actual outcome | If a crash, panic, or service termination is observed, abort immediately (destructive outcome; not permitted) | Close session; free any allocated client buffer |
| T4 | Same as T3 but buffer descriptor `{ptr=NULL, len=0}` | Implementation first-byte read | Code performs `ldrb w8,[x23]` with `x23=NULL` — outcome depends on whether the transport maps a zero page or faults; not proven by named artifacts | Record actual result; NULL dereference would be a fault, not a claimed exploit | Abort on any fault/crash | Close session; free client buffer |
| T5 | Valid request with message count `0` (zero-length iovec array), valid buffer descriptor `{ptr, len>=minimum}` | Parser allocation + sink count check | Parser allocates 1 byte (clamp), skips parse loop (`cmp w20,#1; b.lt`); sink rejects count `0` → errno `0x16` (`0x1d` path) or `0x5a` (`0x1e` path) | Sink error `0x16`/`0x5a` | If count `0` is accepted by sink, abort and record as contradicting documented sink bound | Close session; free allocated client memory |
| T6 | Valid request with message count `0x401` (signed-positive, `>0x400`) via `0x1e` only | Parser lacks `0x400` cap; shared helper rejects | Parser allocates `count*16` and loops; shared helper `0x68860` rejects with error `0x5a` before kernel call | Helper error `0x5a` | If allocation failure/fatal path triggers, abort immediately | Close session; free client memory |

### 3.3 Expected logs (evidence-anchored, not predicted outcomes)

- PM header check failure: `0x1940a` at PM `0x71e60` (`0x71e7c b.lo #0x71eec`) — Contract §4 row 1.
- SFCI magic failure: `0x1a60a` (`0x71e98 → 0x71f04`) — Contract §4 row 2.
- Raw payload too short: `0x100ce0a` at `0x759d8` (`0x1d`) or `0x75ba4` (`0x75ce8`) (`0x1e`) — Contract §7 table.
- Sink count `0` rejection: errno `0x16` (`0x517a0`, `0x51828–0x51834`) or `0x5a` (`0x51290`, `0x512cc–0x512d8`) — Message Count Audit §5.
- Helper count `>0x400` rejection: error `0x5a` from `0x68860` (`0x68868 b.hi 0x688bc`) — IOVEC Validation §3.3.

**Not predicted (UNKNOWN):** any result from steps T3–T4 (zero-length descriptor `{ptr,len=0}` reaching the implementation). The named artifacts do not establish whether the transport accepts such a descriptor, what `x23` points to, or whether the first-byte read faults or succeeds. Any observed result from T3–T4 is a Phase 4 observation, not a claim supported by the current reports.

### 3.4 Abort conditions (global)

- Any crash, service termination, console panic, or fault at any step → abort entire sequence; do not resume. Such an outcome is not a permitted result under the project rules and is not claimed.
- Any result code at T1/T2 other than those listed in §3.2 → abort and record the actual code; do not infer it matches documentation.
- If P2–P4 cannot be established → abort before T1; mark all steps UNKNOWN.

### 3.5 Cleanup

- Close any opened service session after each step.
- Free any client-allocated buffer used for `{ptr, len}` descriptors.
- No console state is modified by this sequence (static analysis + benign error-code observation only).
- No payload beyond structural length variants already validated by the server is sent.

---

## 4. Conclusion: rejected, normalized, or unresolved?

| Candidate | Applies? | Rationale |
|---|---|---|
| **Consistently rejected** | No | Zero-length in-line payloads and zero-length CMIF/HIPC headers are rejected (`0x100ce0a`, `0x1940a`, `0x1a60a`), and count `0` is rejected by the sink (`0x16`/`0x5a`). But zero-length **buffer descriptors** (`{ptr,len=0}`) are not rejected at the handler — `csel` normalizes and an unguarded first-byte read occurs. Whether the transport/kernel accepts or rejects such a descriptor is UNKNOWN. |
| **Silently normalized** | Partially, at handler only | The implementation normalizes `len==0` to bounds base `x21=0` via `csel` (`0x6b830`, `0x6bebc`) without an error branch. But this is not a full silent normalization contract: the first-byte read through the original pointer precedes it, and pointer validity/mapping for `len==0` is unproven. Calling it "silently normalized" would overclaim because the transport-level legality of `len==0` is unknown. |
| **UNRESOLVED** | **Yes** | The zero-length descriptor contract at the transport/kernel boundary (can a client supply `{ptr,len=0}`? is `x23` mapped? what error does the kernel/IPC layer return?) is absent from all named artifacts. Retail reachability for commands `0x1d`/`0x1e` is also not established (`RETAIL_PATH_NOT_ESTABLISHED`). Therefore zero-length handling cannot be declared consistently rejected or consistently normalized; it is unresolved pending client-builder, vtable-implementation, kernel-contract, and (optionally on project-owned setup) benign runtime evidence. |

**Final verdict: UNRESOLVED.** Zero-length handling is not consistently rejected (the handler does not reject `len==0`), not proven silently normalized (transport/kernel acceptance unknown), and remains unresolved for the buffer-descriptor form. The in-line-payload and header zero-length cases are consistently rejected with defined codes; the iovec-count `0` case is bounded by the sink check (`1..32`) after allocation.

---

## 5. Missing prerequisites (to move the verdict from UNRESOLVED)

1. Client command builder for bsdsocket commands `0x1d`/`0x1e` that can construct a `{ptr, len=0}` buffer descriptor (absent from named inputs).
2. Request-context vtable `+0x10` implementation — whether it accepts `len==0`, what pointer it returns, and whether mapping/copying occurs.
3. Kernel/IPC buffer-descriptor contract (mapping, ownership, copy-vs-map mode, zero-length acceptance).
4. `bsd:a` → PM `0x71e60` service-name binding (currently INFERRED only).
5. Benign runtime trace on the project-owned test setup (requested service name, session handle, PM entry, command ID, wrapper VMA, returned result) — only if P2–P4 preconditions are met.

---

## 6. Self-review (required)

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Use only the exact named reports/artifacts; absent input → UNKNOWN, no substitute | DONE | Exact-named Phase 3 reports used; supporting reference hashes from `.pz_tmp` copies; no variant substituted |
| 2 | Determine which zero-length descriptor and zero-length iovec cases are observable safely on owner-controlled console | PARTIAL | Documented rejection proven for headers/payloads; buffer-descriptor observability UNKNOWN (no client builder, no vtable impl, no runtime) |
| 3 | Which error/result code each layer is expected to return | DONE | §2.1 table maps each layer to `0x1940a`/`0x1a60a`/`0x100ce0a`/no-explicit-code/`0x16`/`0x5a` |
| 4 | Separate documented behavior, Phase 3 observations, UNKNOWN in one matrix | DONE | §2 matrix columns; per-row status |
| 5 | Define minimal non-destructive test sequence with preconditions, expected logs, abort conditions, cleanup | DONE | §3 sequence T1–T6 with preconditions, aborts, cleanup |
| 6 | Do not claim a result unless report evidence supports it | DONE | T3–T4 outcomes marked UNKNOWN; no crash/exploit claims; verdict UNRESOLVED |
| 7 | Conclude whether consistently rejected / silently normalized / still unresolved | DONE | §4 → UNRESOLVED |
| 8 | Record filename, firmware/build label, byte size, SHA-256 | DONE | §1.1–§1.2 with Phase 3 report hashes and binary hash/size/build-id |
| 9 | Distinguish archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | DONE | §1.2 identity separation; authenticity NOT TESTED; console attribution UNKNOWN |
| 10 | State address convention for every address; do not mix conventions | DONE | §1.3 flat decompressed NSO0 VMA, `.text` at `0x0` |
| 11 | Every material claim cites report section/path/hash/instruction | DONE | Inline citations throughout (Contract §2, §4, §5; Message Count Audit §3–§5; IOVEC Validation §3, §8; Handler Input Audit §4) |
| 12 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | DONE | §2 matrix; §5 missing prerequisites; counter-evidence addressed in matrix notes |
| 13 | No vulnerability/crash/exploit/privilege-escalation/jailbreak claim without complete chain | DONE | No such claims; abort on any crash; UNRESOLVED verdict |
| 14 | No destructive console testing, no unauthorized targets, no access-control bypass | DONE | §3 explicitly benign; abort conditions; project-owned setup only |
| 15 | Deliver named Markdown report `BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md` | DONE | This file |
| 16 | Short plain-language summary and self-review checklist at end | DONE | §0 summary; this §6 checklist |

**Self-review conclusion:** All prompt requirements are covered. The report does not overclaim: zero-length header/payload rejection is VERIFIED with instruction-level evidence; zero-length buffer-descriptor handling is VERIFIED at the handler ordering level (no reject branch, unguarded first-byte read) but UNKNOWN at the transport/kernel/client-construction level; the overall verdict is UNRESOLVED, matching the evidence. No defect, crash, exploit, privilege escalation, or jailbreak is claimed.
