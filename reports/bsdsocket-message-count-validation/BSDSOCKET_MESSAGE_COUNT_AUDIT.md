# AI TASK 1.0 — BSDSOCKET MESSAGE-COUNT VALIDATION AUDIT

**Verdict: `CHECK_GAP_CONFIRMED`** — the static message-count check gap for commands `0x1d` and `0x1e` is confirmed at the allocation/zero-fill stage. This report does **not** claim a vulnerability, crash, denial of service, exploit primitive, privilege escalation, or jailbreak: downstream socket sinks impose a `1..32` count bound, parser/free uses stay inside the allocation, and service/retail reachability remains UNKNOWN.

**Plain-language summary.** The client chooses a 32-bit message count in the IPC request payload. The wrappers copy that count without any range check. Both implementations use it to compute `count * 56` and allocate that much memory, then zero it, before checking the client buffer or asking the downstream sink whether the count is valid. Counts with the high bit set become an allocation request of `SIZE_MAX` (`0xffffffffffffffff`); the largest positive count (`0x7fffffff`) requests `0x1bffffffc8` bytes (about 120 GB). The allocator has a static fatal path and OOM-callback retry path on failure. I then traced every later use of the allocated array: the parser bounds each field read against the client buffer and indexes entries only up to the count; the downstream sinks `0x517a0` (RecvMMsg path) and `0x51290` (SendMMsg path) reject counts outside `1..32`; writeback and free loops also stay inside the allocated entries. So the input-validation gap is real, but no out-of-bounds use was found in those layers. Reachability and runtime consequences need separate proof.

## 1. Inputs, identity and address convention

### 1.1 Named inputs and artifacts

| Input / artifact | Identity | Status |
|---|---|---|
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` (prior task report) | 34,783 bytes, SHA-256 `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` | Read; used for prior handler mapping and audit context. The prior report marked downstream sinks `0x517a0`/`0x51290` as untraced (its L1); this report traces them. |
| Corrected dispatch report `IPC_BSDSOCKET_DISPATCH_DECODE.md` | 17,787 bytes, SHA-256 `f198d65086f8d15c1a9d8892fd3ebecb3e2799b3496be1ff6c3b23a7a68c9ff2` | Named dispatch report; command count tables and handler wrappers re-checked below. |
| Dispatch report archive `IPC_BSDSOCKET_DISPATCH_DECODE.zip` | 5,812 bytes, SHA-256 `f578a2d21ae060ed9ae40d50de6edaa0161ffde652091c64037b4884cbc4e3a4`; contains old Markdown 17,231 bytes, SHA-256 `efab55219a931f2dd1e8f5e88124eb1b79b97cd39ff4b9a3e803cbd6ee3b699e` | Older report; not used as authority over the corrected report. |
| Local 23.6.0 bsdsocket `main` | `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\Firmware_23.6.0\titles\0100000000000012_bsdsocket\Program\13e72855720adedf9ebdcf88a22f1e9d.nca\section0\main`; **935,108 bytes**, SHA-256 `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`; NSO0 flags `0x3f`; build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` | **Analyzed locally** with custom NSO0 loader and Capstone; script asserts size and SHA-256 match. |
| Reading helper `tools/bsdsocket_input_audit.py` | 3,319 bytes, SHA-256 `61e6fa95eadb41e104fe008abc0b17951a06deb8caeeda7545ce50bd1a38a005` | Read-only loader/disassembler used for this analysis. |
| `RESEARCH_SUMMARY.md` (2026-12-28 correction context) | mariko clone `origin/main` `ba750dc6376e8049e33bb3e9c22597d0a9de9ddf` | Checked for bsdsocket reachability context; its bsdsocket row records public `SendMMsgNoMem`/`RecvMMsgNoMem` OOB descriptions with **no retail caller, service permission path, or stock-state trigger established**. It does not contain the 143-handler correction; that is the prompt/corrected-report correction. |
| NPDM `main.npdm` | Prior report lists 1,196 bytes, SHA-256 `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | **NOT TESTED** independently in this run; not needed for message-count instruction analysis. |

**Identity separation:** archive identity is the ZIP/Markdown hashes; internal build consistency is the matching `main` SHA-256, size, build-id, and decoded instruction bytes; **Nintendo authenticity is NOT TESTED** (no signature/certificate verification); **physical-console attribution is UNKNOWN/NOT TESTED** (no console or retail runtime was used).

### 1.2 Address convention

**All addresses are VMAs in the decompressed flat NSO0 image of `main`, with `.text` at `0x0`** (`.rodata` `0x122000–0x172A54`, `.data` `0x173000–0x199F98`, `.bss` size `0xB10068`). No ELF, NRO, NSO header, or file offsets are mixed in. Reproducible verification is in `tools/bsdsocket_message_count_audit.py`, `BSDSOCKET_MESSAGE_COUNT_AUDIT.log`, and `BSDSOCKET_MESSAGE_COUNT_TRACE.tsv`.

## 2. Provenance of the client-controlled message count

### 2.1 Service dispatch to wrappers (VERIFIED)

The bsdsocket interface entry PM is `0x71e60` (prior report; flat VMA). It validates the 16-byte SFCI header: `0x71e70–0x71e74` loads the request pointer/length from `x2`, `0x71e78–0x71e7c` requires at least `0x10` bytes, `0x71e88–0x71e98` compares the first word to SFCI magic `0x49434653`, reads command at request offset `8` (`0x71e9c ldr w4,[x8,#8]`), advances the request by the 16-byte header (`0x71e80 add x10,x8,#0x10; 0x71e84 stp x10,x9,[sp]`), and dispatches. It imposes no message-count filter: the only request check before dispatch is header presence, magic, and command lookup.

Independent decode of the PM halfword table (`0x12ba9e`, branch base `0x71fb4`):

| Cmd | Table entry | Raw offset | Branch slot | Slot tail |
|---|---|---|---|---|
| `0x1d` (29) | `0x12bad8` | `0x72` | `0x7217c` | `0x72190 b #0x75960` |
| `0x1e` (30) | `0x12bada` | `0xe2` | `0x7233c` | `0x72350 b #0x75b40` |

Thus the wrappers `0x75960` (RecvMMsg label) and `0x75b40` (SendMMsg label) receive the post-SFCI request payload through handler argument `x3` (the raw IPC payload state with `[x3]` pointer and `[x3+8]` remaining length). Verified in `BSDSOCKET_MESSAGE_COUNT_AUDIT.log` (`PM 0x71e60 cmd=0x1d/0x1e`, `slot_tail`).

### 2.2 RecvMMsg (`0x1d`) count provenance (VERIFIED)

1. Handler `0x75960` stores `x3` in `x22` (`0x75990 mov x22,x3`).
2. It reads the remaining length `[x22+8]` (`0x759c0`) and requires `length >= 0x20` bytes (`0x759d4 subs x8,x8,#0x20; 0x759d8 b.lo` -> error `0x100ce0a`). There is no count check here.
3. It reads the raw payload pointer `[x22]` (`0x759dc`), advances the raw state by `0x20` (`0x759e8–0x759ec`), and copies the 0x20-byte request payload to `sp+0x10..0x30` (`0x759f0 ldp x8,x10,[x9]; 0x759f8 ldp x11,x9,[x9,#0x10]; 0x759fc/0x75a04 stp ...`).
4. It loads fd and **message count** from the copied payload by `0x75a1c ldp w3,w5,[sp,#0x10]`:
   - `w3` = low 32 bits of request bytes `[0..4)` (fd),
   - `w5` = low 32 bits of request bytes `[4..8)` (**client message count**).
   `0x75a24 ldr w6,[sp,#0x18]` loads flags from bytes `[8..12)`.
5. It obtains the client buffer descriptor through message-context vtable `+0x10` (`0x75a08–0x75a14`) and passes `x4=sp` (buffer ptr/len), `w5=count`, `w3=fd`, `w6=flags`, `x7=&payload[16]` (timeout pair) to the implementation through method slot `0x173350+0x108` -> thunk `0x6df20` -> `0x6b7f0` (`0x75a44–0x75a48 blr x10`).

### 2.3 SendMMsg (`0x1e`) count provenance (VERIFIED)

1. Handler `0x75b40` stores `x3` in `x22` (`0x75b74`).
2. It checks `[x22+8] >= 0xc` (`0x75ba0 subs x8,x8,#0xc; 0x75ba4 b.lo` -> error `0x100ce0a`). No count check.
3. It reads payload pointer `x9=[x22]` (`0x75ba8`), advances the raw state by `0xc` (`0x75bb4–0x75bb8`), and loads the first three payload words directly from `x9`:
   - `0x75bc0 ldp w22,w23,[x9]`: `w22` = low32 bytes `[0..4)` (fd), `w23` = low32 bytes `[4..8)` (**client message count**),
   - `0x75bc4 ldr w24,[x9,#8]`: flags.
4. It obtains the buffer descriptor through context vtable `+0x10` (`0x75bcc–0x75bd0`), copies ptr/len to `sp` (`0x75bd8–0x75bfc`), passes `w5=w23` count (`0x75bf4`) and `w3=w22`, `w6=w24`, `x4=sp` to method slot `0x173350+0x110` -> thunk `0x6df30` -> `0x6be70` (`0x75c00–0x75c08`).

**Provenance conclusion:** in both handlers the count is an untrusted 32-bit word at post-header request offset `4`. Loading into `w5`/`w23` zero-extends it to 64 bits in the wrapper (`x5` upper bits zero before the call); the implementation receives all 32 bits with no range check, no buffer/count correlation check, and no earlier count filter in PM `0x71e60` or the wrapper.

## 3. Signedness, extension, arithmetic and allocation size

Both implementations have the same arithmetic sequence; only register numbers/addresses differ:

| Step | RecvMMsg `0x6b7f0` | SendMMsg `0x6be70` | Meaning |
|---|---|---|---|
| Capture count | `0x6b814 mov w20,w5` | `0x6be90 mov w20,w5` | 32-bit value zero-extended into `x20`; domain `0..0xffffffff` |
| Signed extension | `0x6b818 sxtw x10,w20` | `0x6be9c sxtw x10,w20` | sign-extend 32-bit count to 64 bits; bit 31 becomes sign |
| Multiply high | `0x6b838 mov w9,#0x38; 0x6b83c umulh x9,x10,x9` | `0x6be94 mov w9,#0x38; 0x6bea4 umulh x9,x10,x9` | high 64 bits of unsigned `x10 * 56`; detects overflow/high-bit negative values |
| Product low | `0x6b840 sbfiz x8,x20,#6,#0x20; 0x6b844 sub x8,x8,w5,sxtw #3` | `0x6bea8 sbfiz x8,x20,#6,#0x20; 0x6beac sub x8,x8,w5,sxtw #3` | sign-extend 32-bit count, `*64`, minus `*8` => `count*56` modulo 2^64 |
| Overflow select | `0x6b848 cmp xzr,x9; 0x6b84c csinv x27,x8,xzr,eq` | `0x6bec0 cmp xzr,x9; 0x6bec4 csinv x27,x8,xzr,eq` | if high word is 0, size `x27=x8`; else `x27=~0 = 0xffffffffffffffff` |
| Allocate | `0x6b850 mov x0,x27; 0x6b854 bl 0x120d00` | `0x6bec8 mov x0,x27; 0x6becc bl 0x120d00` | call `0x120d00` with size `x27` |
| Zero fill | `0x6b858 w1=0; 0x6b85c x2=x27; 0x6b864 bl 0x11cb70` | `0x6bed0 w1=0; 0x6bed4 x2=x27; 0x6bedc bl 0x11cb70` | memset allocated pointer with 0 for `x27` bytes |

**Resulting sizes (verified by instruction arithmetic and script cases):**

| Client count (u32) | Signed 32-bit interpretation | `umulh` high word | Size passed to `0x120d00` | Allocator size after clamp |
|---:|---:|---:|---:|---:|
| `0x00000000` | `0` | `0` | `0x0` | `0x1` (clamped) |
| `0x00000001` | `1` | `0` | `0x38` (56) | `0x38` |
| `0x00000020` | `32` | `0` | `0x700` (1,792) | `0x700` |
| `0x00000021` | `33` | `0` | `0x738` (1,848) | `0x738` |
| `0x7fffffff` | `2147483647` | `0` | `0x1bffffffc8` (120,259,084,232) | `0x1bffffffc8` |
| `0x80000000` | `-2147483648` | `0x37` | `0xffffffffffffffff` | `0xffffffffffffffff` |
| `0xffffffff` | `-1` | `0x37` | `0xffffffffffffffff` | `0xffffffffffffffff` |

The count is an unsigned 32-bit wire field, but the implementation applies signed 32-bit extension in `sxtw`/`sbfiz`. Therefore counts `0x80000000..0xffffffff` take the overflow branch and request `SIZE_MAX`; counts `1..0x7fffffff` request up to `0x1bffffffc8` bytes; count `0` requests a 1-byte allocation after the allocator clamp. No check compares the count with the client buffer length, the packed-message layout, or a maximum before the allocation.

## 4. Allocation failure handling and every later use of the allocated array

### 4.1 Allocator path `0x120d00` (VERIFIED statically; runtime NOT TESTED)

- `0x120d00–0x120d10`: if requested size `x0 <= 1`, `csinc x19,x0,xzr,hi` selects `1`; otherwise keeps `x0`. Thus size `0` becomes a 1-byte allocation; size `SIZE_MAX` stays `SIZE_MAX`.
- `0x120d14–0x120d18`: calls `0x9b090` (malloc wrapper). `0x9b090` reads an allocator function pointer at flat VMA `0xbf1310`; if non-null it calls `0x9c300` (`0x9b0b0`) and returns a non-null result (`0x9b0b8–0x9b0bc`); if the pointer is null or allocation returns null it calls `0x118940`, stores errno `0xc` (ENOMEM), and returns `0` (`0x9b0c0–0x9b0d8`).
- `0x120d1c–0x120d38`: if malloc returns non-null, function returns it. If null, `0x120d20 bl 0x120d60` loads the OOM callback pointer from flat VMA `0xca9490` (`ldar x0,[x8]` at `0x120d68`; in the file this BSS slot is initially `0x0`, runtime may install a handler).
  - If callback pointer is zero (`0x120d24 cbz x0,#0x120d44`), it goes to `0x120d48 adr x0,#0x12aa1b` (string `libc++abi: bad_alloc was thrown in -fno-exceptions mode`, verified from `main`) and `0x120d4c bl 0x11fa80`; `0x11fa80` calls `0x798d0` (`0x11fae0`) and then executes `udf #0` (`0x11fae4`). This is a static fatal path.
  - If callback pointer is non-zero, `0x120d28 blr x0` calls it, then `0x120d2c–0x120d30` retries malloc. If retry returns null, `0x120d34 cbz x0,#0x120d20` loops to lookup/call the callback again; if non-null, it returns.
- **No path returns null from `0x120d00`:** success returns a non-null pointer; failure leads to the fatal path or the callback/retry loop. Then the handlers call zero-fill `0x11cb70` with the original `x27` size (`0x6b85c–0x6b864`, `0x6bed4–0x6bedc`); `0x11cb70` immediately returns when `x2==0` (`0x11cb70 cbz x2,#0x11cc38`).
- Consequence of size cases: count `0` allocates 1 byte and zero-fills 0 bytes; positive count `N` allocates/zero-fills `N*56` bytes; any count with bit 31 set requests `SIZE_MAX`, which will fail in the normal allocator and take the fatal/callback loop path. If an allocator were to return non-null for `SIZE_MAX`, the zero-fill would run `SIZE_MAX` bytes (`0x6b85c` / `0x6bed4`); no such runtime behavior was tested.

### 4.2 RecvMMsg (`0x1d`) uses of the allocated array

| Use | Evidence | Bounds / result |
|---|---|---|
| Save pointer and zero | pointer stored at `[x29,#-0x18]` (`0x6b860`); zero-fill call `0x6b864` | allocation size `x27` |
| First-byte read | `0x6b868 ldrb w8,[x23]` (client buffer first byte, not array) | occurs before length/count validation; prior G3 remains; not an array use |
| Parse loop | `0x6b874 cmp w20,#1; b.lt 0x6baf8`; loop count `[sp,#8]` = zero-extended `w20` (`0x6b888–0x6b88c`); entry address `madd x25,x22,x11,x10` with `x11=0x38` (`0x6b8b4–0x6b8b8`, alternate layout `0x6b9e4–0x6b9e8`); fields stored at offsets `0x00..0x30` within each `0x38` entry | index bounded by count; every client-buffer read checked `add <= end` and offset `<= len` (e.g. `0x6b8a4–0x6b8d0`, `0x6b920–0x6b960`, `0x6b964–0x6b9c4`); failure goes to `0x6bb04` (`-1`, errno `0x16`) |
| Per-message iovec arrays | entry `+0x10` pointer; allocation `0x6b8fc–0x6b908` / `0x6ba2c–0x6ba38`; per-entry fields checked (`0x6b920–0x6b960` / `0x6ba50–0x6ba90`) | iovec count capped `<=0x400` at `0x6b8f0–0x6b8f8` and `0x6ba20–0x6ba28`; each iovec length checked against input end/remaining length |
| Sink call | `0x6bb78–0x6bb8c`: `x1=array`, `x2=sxtw(count)`, `x0=fd`, `w3=flags`, `x4=timeout pair`, `x5=session`; calls `0x65700` -> `0x517a0` | wrapper `0x65700` stores array at request `+8`, count at `+0x10` (`0x65774–0x65790`) and calls `0x517a0`; sink count check below limits iteration to `1..32` |
| Sink array loop (output side) | `0x51990–0x51a4c`: `madd x0,x27,0x38,[x21,#8]`; copy 0x30 bytes; writes result at entry `+0x30` (`0x51a14`) | sink count check `0x51814–0x51824` accepts exactly `1..32`; for count `0` or `>=33` or negative, jumps to `0x51828` before any array iteration and returns wrapper result `-1` with errno `0x16` |
| Post-sink writeback | only after positive sink result (`0x6bb98–0x6bb9c`); marker byte `0x6bba8`; loop entries by count; uses `[entry]`, `[entry+8]`, `[entry+0x10]`, `[entry+0x18]`, `[entry+0x20]`, `[entry+0x28]`, `[entry+0x2c]`, `[entry+0x30]` (`0x6bbbc–0x6bd60`) | sink positive only for count `1..32`; every write into client buffer checked against end (`0x6bbec`, `0x6bc08`, `0x6bc68`, `0x6bcc8`, `0x6bd1c`, `0x6bd38`) and final offset `<= len` (`0x6bd64–0x6bd6c`); failure goes to `0x6bb04` |
| Free paths | `0x6bb1c–0x6bb50`: if count `>=1`, loop `w20` times over entry `+0x10` pointer (`ldr x0,[x21],#0x38`) and call `0x120d50` if non-zero; then free base `[x29,#-0x18]`; count `0` skips entry loop and frees 1-byte base | entry pointer offsets remain within `count*0x38` allocation; count is loop bound (`subs x20,x20,#1`) |

### 4.3 SendMMsg (`0x1e`) uses of the allocated array

| Use | Evidence | Bounds / result |
|---|---|---|
| Save pointer and zero | pointer stored in `x19` (`0x6bed8`); zero-fill call `0x6bedc` | allocation size `x27` |
| First-byte read | `0x6bee0 ldrb w8,[x23]` (client buffer first byte) | occurs before count/length checks; prior G3 remains; not an array use |
| Parse loop | `0x6beec cmp w20,#1; b.lt 0x6c15c`; loop count `[sp,#8]` = zero-extended `w20` (`0x6bf00–0x6bf04`); entry address `madd x24,x25,x10,x19` with `x10=0x38` (`0x6bf28–0x6bf2c`, alternate `0x6c050–0x6c054`); fields at offsets `0x00..0x30` | index bounded by count; each buffer read checked against end `x27=x21+x28` and offset `<=x28` (e.g. `0x6bf1c–0x6bf44`, `0x6bf90–0x6bfb8`, `0x6bfd4–0x6c034`); failure jumps `0x6c168` (`-1`, errno `0x16`) |
| Per-message iovec arrays | entry `+0x10` pointer; allocation `0x6bf64–0x6bf74` / `0x6c08c–0x6c09c`; per-entry checks at `0x6bf90–0x6bfd0` / `0x6c0b4–0x6c0f4` | **No `0x400` cap** on iovec count in either layout (prior gap G2; `ldrsw x26,[x8]` then `lsl x8,x26,#4; bl 0x120d00`); negative iovec count produces `csinv` size `SIZE_MAX`; separate from message-count arithmetic |
| Sink call | `0x6c1dc–0x6c1ec`: `x1=x19` array, `x2=sxtw(count)`, `x0=fd`, `w3=flags`, `x4=session`; calls `0x65520` -> `0x51290` | wrapper `0x65520` stores array at request `+8`, count at `+0x10`, flags at `+0x18` (`0x6558c–0x655ac`) and calls `0x51290`; sink count check limits iteration to `1..32` |
| Sink array loop | `0x51300–0x51390`: `madd x0,x24,0x38,[x20,#8]`; copies 0x30 bytes; calls `0x51110`; writes `[entry+0x30]` (`0x51384`) | count check `0x512ac–0x512c8` accepts exactly `1..32`; null array -> error `0x16`; count `0` or `>=33`/negative -> error `0x5a` before array loop; wrapper returns `-1` |
| Post-sink update | `0x6c1f8` negative result -> error branch `0x6c320`; on success `0x6c1fc` checks count `>=1`, loops entries using count, reads entry fields and iovec pointer, checks write position `x22 <= x27` (`0x6c300`, `0x6c410`), writes result word; out-of-range jumps `0x6c438` | successful sink result only for count `1..32`; update uses same count entries in allocated array; buffer destination bounds checked |
| Free paths | `0x6c180–0x6c1b4`: if count `>=1`, loop `w20` times over entry `+0x10`, free non-zero iov pointer (`0x120d50`), zero slot (`str xzr,[x21],#0x38`), then free base `x19`; count `0` skips loop and frees 1-byte base | entry loop counter bounded by allocated count; slots within `count*0x38` |

## 5. Earlier protocol, descriptor, wrapper and caller layers

- **PM layer `0x71e60`:** checks SFCI header minimum length (`0x71e78–0x71e7c`), magic (`0x71e88–0x71e98`), and command lookup; it does not inspect message count. VERIFIED.
- **Handler wrappers `0x75960` / `0x75b40`:** enforce raw payload minimum `0x20` / `0xc` (`0x759d4` / `0x75ba0`) and call message-context precheck vtable `+0x0` with descriptors `0x17aa10` / `0x17aa18`; they call vtable `+0x10` to obtain the buffer descriptor; both return values are checked non-zero. The wrappers contain no compare of count to any limit. The exact context-vtable implementations are not resolved/traced in this run; **no proven count bound exists there**, and the wrappers accept any count as long as the raw length and precheck succeed. VERIFIED for wrapper code; context implementation UNKNOWN.
- **Internal request wrappers `0x65700` (Recv) and `0x65520` (Send):** copy fd, array pointer, sign-extended count, flags (and timeout for Recv) into a local request and call `0x517a0` / `0x51290`; no count check (`0x65700`: `0x65748–0x6579c`; `0x65520`: `0x65560–0x655b0`). VERIFIED.
- **Downstream sink layer `0x517a0` / `0x51290` (proven bound, but after allocation/parse):**
  - Recv sink `0x517a0`: request count `+0x10`; `0x51818–0x51824` test: `sub x8,x8,#0x21; cmn x8,#0x21; b.hi 0x51838`. Arithmetic evaluation (script `recv_count_ok`) accepts exactly 64-bit values `1..32`, rejects `0`, `33..`, and negative/high-bit values. On reject it stores `-1` at `[x19,#0xd0]` and returns error `0x16` (`0x51828–0x51834`).
  - Send sink `0x51290`: request count `+0x10`; `0x512c0–0x512c8` test: `sub x8,x8,#0x21; cmn x8,#0x20; b.hs 0x512ec`. Evaluation (`send_count_ok`) accepts exactly `1..32`; rejects `0`, `33..`, and negative/high-bit values. On reject it stores `-1` at `[x19,#0xd0]` and returns error code `0x5a` (`0x512cc–0x512d8`), which wrapper `0x65520` stores as errno (`0x655c0–0x655cc`) and converts to return `-1`.
  - Both also reject a null array pointer before the count check (`0x51808/0x51814`, `0x512ac/0x512b4`).
- **Caller/service/retail layer:** no service-name -> PM `0x71e60` registration evidence, permission check, or retail caller trace exists in the named inputs. Service reachability and retail caller reachability are **UNKNOWN / NOT TESTED**; `RESEARCH_SUMMARY.md` also records no retail caller, service permission path, or stock-state trigger established for the public `SendMMsgNoMem`/`RecvMMsgNoMem` descriptions.

**Earlier-layer conclusion:** no **earlier** layer (PM, wrapper, raw descriptor length, or internal request wrapper) imposes a proven upper bound on the message count. A proven `<=32` bound exists only in the later socket sinks, after allocation, zero-fill, and parsing.

## 6. Comparison: inconsistent validation and common gap

| Item | RecvMMsg `0x1d` | SendMMsg `0x1e` | Assessment |
|---|---|---|---|
| Count provenance | raw post-header offset `4` -> `w5` (`0x75a1c`) | raw post-header offset `4` -> `w23` (`0x75bc0`) | same untrusted u32 source |
| Wrapper count range check | none | none | same gap |
| Allocation arithmetic | signed 32->64, `umulh`, `count*0x38`, `csinv` to `SIZE_MAX` on overflow/high bit | identical | same gap |
| Allocator failure | `0x120d00`: fatal or OOM callback/retry; no null return | identical | shared static fatal/retry path |
| Parse array bound | loop bound zero-extended count; entry `index*0x38`; every client field bounded | same | arrays indexed within allocated count entries |
| Per-message iovec count | capped `<=0x400` (`0x6b8f0`, `0x6ba20`) | **no cap** (`0x6bf60`, `0x6c088`) | inconsistent nested-count validation; prior G2 confirmed |
| Downstream sink count bound | `1..32`, errno `0x16` | `1..32`, errno `0x5a` | both bounded after allocation; differing errno only |
| Free loop | `w20` count entries, `entry+0x10`; base free | `w20` count entries, `entry+0x10`; base free | bounded by allocation |
| First client byte read | `0x6b868 ldrb w8,[x23]` before rejection of len 0/count check | `0x6bee0 ldrb w8,[x23]` before count check | prior G3 remains; not a message-count arithmetic issue |

## 7. Security consequence: what is proven and exact evidence still needed

**Proven statically:**
1. A client 32-bit message count reaches allocation without an upper bound or buffer correlation.
2. Counts with bit 31 set map to `SIZE_MAX`; positive counts up to `0x7fffffff` map to up to `0x1bffffffc8` bytes (`~120 GB`). Allocation/zero-fill occurs before the sink rejects counts outside `1..32`.
3. The allocator has a static fatal path (`libc++abi: bad_alloc...` -> `0x11fa80` -> `0x798d0`, `udf #0`) and OOM-callback retry loop; no null return path.
4. No out-of-bounds array access was found in the subsequent uses: parse/free loops are bounded by the count and allocated `count*0x38` entries, each parsed field is bounded by the client buffer, writeback/update destination checks exist, and both sinks cap iteration to `1..32`.
5. RecvMMsg and SendMMsg share the count gap; SendMMsg additionally lacks RecvMMsg's per-message iovec count cap.

**NOT TESTED / UNKNOWN (no vulnerability, crash, DoS, or exploit claim):**
- Runtime behavior of `0x120d00` on huge allocation: whether the OOM callback at `0xca9490` is installed at runtime, and whether the fatal path aborts the service, returns an error, retries indefinitely, or causes console/service restart. No console or emulator test was run.
- Whether a retail process can reach PM `0x71e60` commands `0x1d`/`0x1e` with the required service permissions. Static dispatch is verified only within `main`.
- Whether allocation/zero-fill cost for intermediate counts (e.g. `33..` large positive) can cause observable resource exhaustion under reachable permissions. Static work is proportional to `count*56` before rejection; no timing or runtime measurement.
- Whether nested iovec count in SendMMsg (`0x6bf60` no `0x400` cap) causes an observable effect; this was not the message-count goal and remains a separate static check gap.

**Exact evidence needed to determine whether the gap has a security consequence:**
1. Direct proof of service-name registration/binding for PM `0x71e60` and a permission/caller path from a retail process to commands `0x1d`/`0x1e` (named report/registration ADR, ACL/NPDM capability analysis, or retail caller trace).
2. A benign runtime test on the project-owned test setup (not malformed requests to a console) that observes boundary counts (`0`, `1`, `32`, `33`, and a high-bit count such as `0x80000000`) and records the returned error, service liveness, and allocator/OOM callback behavior.
3. Runtime proof of the value of `0xca9490` and the allocator implementation at `0xbf1310`, showing whether the `0x120d00` fatal path or callback retry is taken on large allocations.
4. For a memory-safety claim, proof of an out-of-bounds use that contradicts the bounded parse/sink/free paths above (for example, a sink path bypassing the `1..32` check, a count mismatch, or an undersized allocator return); none was found statically.
5. For a denial-of-service claim, a reachable caller plus measured resource impact on the project-owned setup.

## 8. Verdict rationale

**`CHECK_GAP_CONFIRMED`** matches the evidence: the client message count lacks an upper bound or buffer-correlation check before allocation/zero-fill in both handlers, and bit-31-set values take the `SIZE_MAX` path. The verdict is not `VALIDATED` because the count check gap is not fixed/closed; it is not `PARTIAL` because the provenance, arithmetic, allocator failure path, later array uses, sink bound, and comparison were traced through the available code; it is not `UNKNOWN` because the static gap itself is independently verified. The verdict is explicitly **not** a vulnerability or exploitability finding.

## 9. Supporting files and reproducibility

| File | Purpose |
|---|---|
| `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` | This report |
| `BSDSOCKET_MESSAGE_COUNT_TRACE.tsv` | Stage-by-stage trace comparison for both handlers |
| `BSDSOCKET_MESSAGE_COUNT_AUDIT.log` | Script verification log: artifact hashes, PM table entries, instruction landmarks, allocator path, arithmetic cases, sink count predicate tests |
| `tools/bsdsocket_message_count_audit.py` | Read-only verification script; run `python tools/bsdsocket_message_count_audit.py` to regenerate log and TSV and assert hashes/instructions/bounds |
| `tools/bsdsocket_input_audit.py` | Existing NSO0 loader/disassembler helper |

All conclusions are from static disassembly of the local `main` and the named reports; no console, retail runtime, or destructive testing was performed.

## 10. Self-review checklist

| Requirement / check | Result | Evidence |
|---|---|---|
| Work only from named reports/artifacts; stop branch and mark UNKNOWN if input absent | DONE | Used `BSDSOCKET_HANDLER_INPUT_AUDIT.md` (hash in §1.1), corrected dispatch report/archive, local 23.6.0 `main` (hash/size verified), helper, and `RESEARCH_SUMMARY.md` context; no substitute artifacts used. |
| Record filename, firmware/build label, size, SHA-256; distinguish archive/build/authenticity/console identity | DONE (authenticity/console NOT TESTED) | §1.1 table records sizes/hashes and build-id; main independently hashed by script; NPDM not re-hashed; Nintendo authenticity and physical-console attribution explicitly NOT TESTED/UNKNOWN. |
| State address convention for every address; no mixed conventions | DONE | §1.2 and all addresses are flat decompressed NSO0 VMAs with `.text` at `0x0`. |
| Cite report path/hash/disassembly/test/log for material claims | DONE | Inline VMAs and instructions throughout; `BSDSOCKET_MESSAGE_COUNT_AUDIT.log`; trace TSV; prior report hash. |
| Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence/missing prerequisites | DONE | §1–§7 label statuses; counter-evidence includes sink `1..32` bound and prior report's untraced-sink limitation; missing prerequisites listed in §7. |
| Reconstruct complete provenance of each client-controlled message count | DONE | §2: PM SFCI header -> PM table entry/slot tail -> wrapper raw payload offset 4 -> implementation `w5`/`w20`/`x10`. |
| Verify signedness, extension, arithmetic width, multiplication, overflow behavior, allocation size | DONE | §3 instruction sequence and size table; script asserts `umulh`, `csinv`, max positive size, high-bit `SIZE_MAX`, count 0 clamp. |
| Trace allocation failure handling and every subsequent use of allocated object | DONE (runtime NOT TESTED) | §4: allocator `0x120d00` clamp/malloc/OOM/fatal, `0x11cb70` zero-fill, save, parse, iovec arrays, sink use, writeback/update, free paths. Runtime behavior marked NOT TESTED. |
| Check whether earlier protocol, descriptor, wrapper or caller layer imposes a proven upper bound | DONE | §5: PM/wrappers/request wrappers have no count bound; context-vtable implementations not resolved (UNKNOWN); sink bound `1..32` is later than allocation; service/retail caller UNKNOWN. |
| Compare both handlers and identify inconsistent validation | DONE | §6: common count/allocation gap and common `1..32` sink bound; differing iovec cap (`0x400` only in Recv) and errno (`0x16` vs `0x5a`). |
| State exact evidence needed to determine security consequence; no exploit claim | DONE | §7 evidence list; verdict `CHECK_GAP_CONFIRMED`; no crash/exploit/DoS/privilege-escalation/jailbreak claim. |
| Do not send malformed requests to console; no destructive testing | DONE | Static-only analysis; no runtime console testing (§7–§9). |
| Verify every address, hash, count, quoted instruction against actual binary/files | DONE | `tools/bsdsocket_message_count_audit.py` asserts hashes, PM entries, landmarks, arithmetic cases, sink predicates; all quoted instructions generated from local `main`; NPDM not independently verified (§1.1). |
| Verdict matches evidence; use UNKNOWN/PARTIAL when evidence missing | DONE | `CHECK_GAP_CONFIRMED` supported by §2–§4; runtime impact/reachability marked NOT TESTED/UNKNOWN; no defect claim without proof. |
| Fix anything wrong/missing; list unfixable gaps openly | DONE | Corrected prior report's untraced sink limitation by tracing `0x517a0`/`0x51290`; open gaps/unknowns listed in §5/§7; no hidden claims. |
| Include plain-language summary and final Self-review section | DONE | Summary at top; this section at end. |
