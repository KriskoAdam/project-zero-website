# Phase 6 Task 2 — BSD Pre-Handler Allocation and Input Contract Closure

**Target:** Horizon OS 23.6.0 `bsdsocket` (title `0100000000000012`), NSO0 build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000`.  
**Method:** static analysis only of the local firmware dump. No payloads, console, or emulator were run.  
**Address convention:** all addresses are flat decompressed NSO0 VMAs (`.text` `0x0`–`0x122000`, `.rodata` `0x122000`–`0x173000`, `.data` from `0x173000`). Prompt addresses `0x710001a3c0` and `0x7100019f50` map to flat VMAs `0x1a3c0` and `0x19f50`.

---

## Verdict

**NO VULNERABILITY ESTABLISHED at the pre-handler boundary; verdict `NO_PRE_HANDLER_DEFECT_PROVEN` (allocation hardening gaps remain at handler entry and client reachability is not established).**

Confirmed here:

1. **The prompt's premise is wrong in two places.** The prompt says validation is in `0x710001a3c0` and that `0x7100019f50` is a safe copy helper. In this binary both are blocks inside IPv6 prefix-list code (`in_scrubprefix`/prefix hash-table logic around function `0x1a150` and function `0x19ce0`). They are not reachable from CMIF/HIPC dispatch and are not descriptor validators or copy helpers. The actual pre-handler validation is in `nn::sf::hipc::server::Hipc2ServerMessage`, vtable `0x175690` (`.data`), method slot `+0x00` = `0xcfce0` and slot `+0x10` = `0xcffd0`.
2. **The dispatch table is not 1,184 entries / ~1,175 handlers.** The `0x71e60` pre-method accepts command IDs `0x00..0xc9` (202 entries) through the halfword table at `0x12ba9e`, which resolves to 48 distinct thunks (155 entries share a destination). The broader local audit counts 143 handler functions across 9 pre-methods (`BSDSOCKET_DISPATCH_143.tsv`). No local or current remote BSD report contains a 1,184-entry table.
3. **No attacker-sized heap allocation occurs before handler entry.** Pre-handler code allocates only stack frames and copies fixed-size words. Attacker-sized heap allocations happen only inside command handlers `0x6b7f0` (`0x1d`) and `0x6be70` (`0x1e`), after the transport header check, the descriptor-record check (`0xcfce0`), the wrapper raw-length check, and the buffer-descriptor check (`0xcffd0`).
4. **The allocation size arithmetic does not silently wrap.** Outer `count * 0x38` uses `umulh` plus `csinv` to convert overflow into `SIZE_MAX`, and `0x120d00` aborts on allocation failure. Per-message iovec counts are sign-extended 32-bit values; negative values become `SIZE_MAX` (abort). Command `0x1d` caps iovec count at `0x400`; command `0x1e` does not.
5. **Remaining check gaps (no consequence proven):**
   - **G1** — outer `count` has no maximum and no count-versus-payload-length check before allocating `count * 0x38` in both handlers. A huge count can force an allocation attempt that ends in the fatal OOM path of `0x120d00` (sysmodule crash), not a memory-safety primitive.
   - **G2** — `0x1e` lacks the `cmp wN,#0x400; b.gt` cap for per-message iovec count that `0x1d` has at `0x6b8f0`/`0x6ba20`. Positive counts up to `0x7fffffff` give `count * 16` (up to 32 GiB) before any entry check.
   - **G3** — both handlers execute `ldrb w8,[x23]` (`0x6b868` / `0x6bee0`) before checking the descriptor length or count. New detail found here: `0xcffd0` writes the output descriptor pair only when `[ctx+0x4d] != 0`; when that byte is zero it returns without writing, and the wrapper's output pair stays `{0,0}` (wrapper zero-initializes it at `0x75984`). Whether a client can cause `[ctx+0x4d] == 0` for `0x1d`/`0x1e` is **UNKNOWN**, so a NULL read is not claimed.
6. **Reachability is still not established.** No client builder for command `0x1d`/`0x1e` was found; ACL evidence only shows browser applets can open `bsd:a`, not the service-side routing to these command IDs. Command authorization for internal `bsd:s` callers is incomplete.

---

## Complete receive-to-dispatch path

Legend: **C** = confirmed by direct disassembly in this task; **P** = confirmed in prior local reports and re-used here with hash; **I** = strong inference; **U** = unknown.

1. **Transport/session manager (I/P).** HIPC/CMIF carries the request. The server-side session manager parses CMIF/HIPC descriptors and fills the `Hipc2ServerMessage` context. Descriptor parser helpers exist at `0x1206e0`, `0x120830`, `0x120a60` etc.; they set context flag bytes `+0x4c`, `+0x4d`, `+0x4e`, counts at `+0x3c`/`+0x40`, and raw region/copy state. The complete caller chain from the receive syscall into the PM was not fully re-walked in this task (U).
2. **Method entry PM `0x71e60` (C).** `0x173ad0` is a 7-entry service vtable; `+0x30` points to `0x71e60` (`0x173ad0 + 0x30` at `0x173b00`). PM receives `x0`=service implementation object, `x1`=`Hipc2ServerMessage` context, `x2`=pair `{message_ptr, message_len}`.
   - `0x71e70` loads `{ptr,len}`; `0x71e78 subs x9,x9,#0x10; 0x71e7c b.lo 0x71eec` → error `0x1940a` (too short).
   - `0x71e80` advances pointer by `0x10`; `0x71e88`–`0x71e98` compares first word with `0x49434653` (`"SFCI"`) → error `0x1a60a` at `0x71f04`.
   - `0x71e9c ldr w4,[x8,#8]` = command ID; `0x71ea0` saves context in `x19`; calls `0x71f70` with `x0=&error_slot`, `x1=service object`, `x2=context`, `x3=&{ptr,len}`.
3. **Dispatch helper `0x71f70` (C).** `0x71f90 cmp w4,#0xc9; b.hi 0x725c4` (error `0x1ba0a`). Table base `0x12ba9e` (202 `u16` branch offsets), target base `0x71fb4`, branch via `br x11`.
   - Command `0x1d`: table entry at `0x12bad8` = `0x72` → slot `0x71fb4 + 0x72*4 = 0x7217c` → `0x72190 b 0x75960`.
   - Command `0x1e`: table entry at `0x12bada` = `0xe2` → slot `0x7233c` → `0x72350 b 0x75b40`.
4. **Wrapper `0x75960` for `0x1d` (C).**
   - `0x75978 ldr x8,[x2]`; `0x75998 ldr x8,[x8]`; `0x7599c ldr x1,[0x17aa10]` → record `0x12c00c`; `0x759a0 blr x8` = `Hipc2ServerMessage` slot `+0x00` → `0xcfce0` (descriptor-record validation). Result must be zero; non-zero is returned to the client.
   - `0x759c0 ldr x8,[x22,#8]`; `0x759d4 subs x8,x8,#0x20; 0x759d8 b.lo` → error `0x1ce0a`. This checks the in-line input after the 16-byte header against `0x20` bytes (record size `0x30` minus header).
   - Copies `0x20` bytes at `0x759f0`–`0x75a04`: first word = fd (`w3`), second = count (`w5`), third = flags (`w6`), timeout pair at `+0x10` (`x7`).
   - `0x75a00` calls context slot `+0x10` → `0xcffd0` with output at `[x29,#-0x10]`; `0x75a10` rejects non-zero.
   - `0x75a38` loads service vtable `0x173350` slot `+0x108` = `0x6df20` (`add x0,x0,#8; b 0x6b7f0`) and calls with `x0=service`, `x1=&outslot`, `x2=output-buf-desc ptr`, `x3=fd`, `x4=&{bufptr,buflen}`, `x5=count`, `x6=flags`, `x7=&timeout`.
5. **Wrapper `0x75b40` for `0x1e` (C).**
   - Same context slot `0x00` call at `0x75b84` with record `[0x17aa18]` = `0x12c02e`.
   - `0x75ba0 subs x8,x8,#0xc; 0x75ba4 b.lo` → error `0x1ce0a`.
   - `0x75bc0 ldp w22,w23,[x9]; 0x75bc4 ldr w24,[x9,#8]` = fd, count, flags.
   - `0x75bcc` calls context slot `+0x10` → `0xcffd0`; `0x75c04` uses service vtable `0x173350` slot `+0x110` = `0x6df30` → `0x6be70` with fd=`w3`, count=`w5`, flags=`w6`, buffer pair `x4`, no timeout.
6. **Post-call reply handling (C).** Both wrappers load service result bits (`and w8,w0,#0x1ff; cmp #0xa` special case), on error call context slot `+0x48` (`0xd0730`) with an error-code format, on success use context slot `+0x28` (`0xd0340`, output buffer) and slot `+0x30` (`0xd0480`, commit), requiring a returned buffer size `>= 0x10`. These are output-side operations, not input validation.

**Context vtable identity (C).** RTTI string `N2nn2sf4hipc6server18Hipc2ServerMessageE` is at `0x130e42`; its typeinfo is at `0x1756e8`; the vtable starts at `0x175690`. Slots used above: `+0x00=0xcfce0`, `+0x08=0xcffb0`, `+0x10=0xcffd0`, `+0x18=0xd0230`, `+0x20=0xced50`, `+0x28=0xd0340`, `+0x30=0xd0480`, `+0x38=0xd0560`, `+0x40=0xd0640`, `+0x48=0xd0730`, `+0x50=0x12a50` (stub). This resolves the "message-context vtable" that earlier reports marked UNKNOWN.

---

## Input and descriptor structures

### 1. CMIF/HIPC envelope (C/P)

- 16-byte header at message start: word 0 = magic `0x49434653` (`"SFCI"`), word 2 (offset 8) = command ID. The PM enforces length `>= 0x10` and the magic. It does not check a header version or flags beyond dispatch.
- After the 16-byte header, the message is the "in data" stream. For `0x1d` the fixed part is `0x20` bytes; for `0x1e` it is `0x0c` bytes. Remaining bytes are variable-length packed records.
- The message context also carries CMIF/HIPC buffer descriptors. The context's raw-region pair is `{ptr,len}` at context `+0x70`; flags/counts from parsed descriptors live at `+0x4c`, `+0x4d`, `+0x50`, `+0x51`, `+0x52...`, and bit masks at `+0x8c...`.

### 2. Static per-command descriptor record (C)

Each command has a 0x22-byte record in `.rodata`; the dispatch block loads a pointer from the table at `0x17a8d0`–`0x17aa58` and passes it as `x1` to `0xcfce0`. For `0x1d` and `0x1e`:

| Command | Record ptr table | Record VMA | Bytes |
|---|---|---|---|
| `0x1d` | `0x17aa10` | `0x12c00c` | `30 00 18 00 00 01 00 00 00 00 00 06 00 ... 00` |
| `0x1e` | `0x17aa18` | `0x12c02e` | `1c 00 18 00 00 01 00 00 00 00 00 06 00 ... 00` |

Field layout inferred from `0xcfce0` reads and copies:

| Offset | Size | Meaning | Value for `0x1d` / `0x1e` | Validation |
|---|---|---|---|---|
| `+0x00` | u16 | total in-data size including the 0x10 envelope | `0x30` / `0x1c` | Used to compute aligned size and pointer into metadata table; wrapper separately requires actual payload `>= size-0x10` |
| `+0x02` | u16 | alignment/offset field | `0x18` / `0x18` | Not compared in `0xcfce0`; copied to context `+0x4a` and later used by `0xd0340` when computing output buffer size (`ldrh [ctx+0x4a]; align4; +0x10`) |
| `+0x04` | u8 | expected count class | `0x00` / `0x00` | Compared for equality to metadata `[M+8]` |
| `+0x05` | u8 | number of attribute bytes at `+0x0a` | `0x01` / `0x01` | Used as loop count; each byte checked |
| `+0x08` | u8 | number of attribute bytes at `+0x12` | `0x00` / `0x00` | Used as loop count; each byte checked |
| `+0x0a` | u8[?] | per-entry attribute flags | `0x06` | Every byte must satisfy flag rules; bits 0/1 are mutually exclusive; bit2/bit3 entries update a bitmap; zero/invalid returns error `0x20b` |
| `+0x12` | u8[?] | extra attribute flags | empty | Same flag rules |
| `+0x20` | u16 | flags/aux word | `0x0000` | Not equality-checked by `0xcfce0`; copied to context `+0x68` |

The remainder of the record (`+0x06`, `+0x07`, `+0x09`, `+0x0b..+0x11`, `+0x14..+0x1f`, `+0x22..`) is zero for both records. `0xcfce0` copies the record's first qwords into context `+0x48`, `+0x50`, `+0x58`, `+0x60` and the word at `+0x20` into `+0x68`, then writes computed count to `+0x88`.

### 3. Handler raw-payload structures (C)

For `0x1d` (`0x6b7f0`, fixed part 0x20 bytes):

| Payload offset | Size | Meaning | Handling |
|---|---|---|---|
| `+0x00` | u32 | fd | Passed unchanged as `w0` to `0x65700`; no range check in handler/pre-handler |
| `+0x04` | u32 | message count | Signed 32-bit `w20`; used for allocation `count*0x38`, loop bound, and sink call; no upper bound (G1) |
| `+0x08` | u32 | flags | Passed as `w3` to `0x65700`; no validation noticed |
| `+0x0c` | u32 | reserved | Passed as part of flags/timeout area; not validated before dispatch |
| `+0x10` | 16 bytes | timeout pair (`{i64 sec, i64 nsec}` or equivalent) | Passed as `x7` to `0x6b7f0` (`0x6b810 ldp x8,x9,[x7]`); passed to sink via `0x6bb8c` |
| remaining | variable | packed message records | Parsed by `0x6b7f0` with bounds checks against `x21`/`x28`; see below |

For `0x1e` (`0x6be70`, fixed part 0x0c bytes): offsets `+0x00` fd (`w22`), `+0x04` count (`w23`, the `w20` in the handler), `+0x08` flags (`w24`), no timeout.

Variable packed record format in both handlers (C):

- First byte at variable start selects the entry layout: `==4` uses 4-byte length fields (branch at `0x6b89c`/`0x6bf14`), any other value uses 8-byte address/length fields (branch at `0x6b9cc`/`0x6c03c`). The first byte is read at `0x6b868`/`0x6bee0` before checking length or count (G3).
- Each of the `count` entries is 0x38 bytes in the outer array and contains: packed name/data length (`+8`), optional data pointer (`+0`), iovec count at `+0x18` (signed 32-bit), iovec array pointer at `+0x10` (allocated `count_iov * 16`), out-buffer length at `+0x28`, pointer at `+0x20`, and two 32-bit words at `+0x2c` and `+0x30`.
- Every entry length is checked with `next = ptr + len; next - base <= declared_len` using unsigned comparisons (`0x6b8a4`–`0x6b8e8`, `0x6b920`–`0x6b960`, etc.). No wrap check is needed because `ptr+len` is compared after 64-bit addition, but an overflowing `len` would make `next` wrap below `base` and fail `next-base <= len` (`next-base` huge) → error path. This is a safe pattern.
- Iovec array entries are 16 bytes: each entry's length is bounds-checked and its offset/payload pointer is checked against the declared entry region.

---

## Attacker-controlled allocation inventory

Search scope: all functions reachable from PM `0x71e60` up to and including handler entry for `0x1d`/`0x1e`, plus acknowledged downstream sinks from prior audit. No heap allocation exists in the PM, dispatch helper, wrappers, or context methods `0xcfce0`/`0xcffd0`/`0xd0340`/`0xd0480`/`0xd0730`; only stack frames are used.

| ID | Site | Size expression | Source of value | Arithmetic / signedness check | Min/max and failure handling | Status |
|---|---|---|---|---|---|---|
| A1 | `0x6b838`–`0x6b854`, `0x1d` outer array | `count * 0x38` (computed as `64*count - 8*count` plus `umulh` overflow test) | payload `+0x04`, u32 → sign-extended to `x10` | `umulh x9,x10,#0x38`; if high word nonzero, `csinv x27,x8,xzr,eq` yields `SIZE_MAX` | `0x120d00` clamps `<1` to 1, aborts on failure (no NULL return). Positive `count` ≤ `0x7fffffff` → ≤ 112 GiB; no upper bound or count-vs-length check (G1) | CONFIRMED |
| A2 | `0x6b8fc`–`0x6b908` and `0x6ba2c`–`0x6ba38`, `0x1d` per-entry iovec array | `n * 0x10`, `ldrsw` signed 32-bit | packed entry iovec count | `cmp w19,#0x400; b.gt` rejects `n > 0x400`; `lsl x8,x19,#4`; negative `n` yields `SIZE_MAX` via `csinv ... ge` | For `0..0x400` → ≤ `0x4000`; negative → `SIZE_MAX` → abort; `0x120d00` fatal on OOM | CONFIRMED |
| A3 | `0x6be94`–`0x6becc`, `0x1e` outer array | `count * 0x38`, same sequence as A1 | payload `+0x04`, u32 | `umulh` + `csinv` identical to A1 | Same as A1; no max/length check (G1) | CONFIRMED |
| A4 | `0x6bf60`–`0x6bf74` and `0x6c088`–`0x6c09c`, `0x1e` per-entry iovec array | `n * 0x10`, `ldrsw` signed 32-bit | packed entry iovec count | **No `cmp ...,#0x400` check**; only `cmp w26,#0; csinv x0,x8,xzr,ge` | Positive up to `0x7fffffff` → ≤ `0x7ffffff0` (~32 GiB) requested before entry validation; negative → `SIZE_MAX` → abort; `0x120d00` fatal on OOM (G2) | CONFIRMED |
| A5 | zero-fill `0x11cb70` after A1/A3 | same as A1/A3 | — | returns immediately if size 0 | no separate failure path | CONFIRMED |
| A6 | downstream sinks `0x517a0` (`0x1d`) / `0x51290` (`0x1e`) and copy helper `0x68860` (P) | count-derived arrays, copy sizes | parsed message/iovec counts | Prior audit: sinks accept count only `1..32`; helper `0x68860` rejects `> 0x400` in both paths | bounded ≤ 32 at sink; not re-disassembled in full in this task | SOURCE-REPORTED |
| A7 | `0x120d00` allocator itself | requested size | caller | clamps `<1` to 1; calls `0x9b090`; on failure calls OOM callback `[0xca9490]`, retries, then `0x11fa80` (`udf #0`) | never returns NULL; failure is fatal | CONFIRMED |

Negative result: no allocation in `0x71e60`, `0x71f70`, `0x75960`, `0x75b40`, `0x72190`/`0x72350`, `0xcfce0`, `0xcffd0`, `0xd0340`, `0xd0480`, or `0xd0730`. No multiplication is ever used as a copy length without a same-size cap; the only unbounded pre-validation sizes are A1/A3/A4, all ending in abort rather than memory corruption.

---

## Validation matrix

Columns: **Validated** (exact check and site), **Partially** (checked somewhere but not at the pre-handler boundary), **Unvalidated** (no check before handler dispatch). "Record" = static descriptor record; "context" = `Hipc2ServerMessage`.

| Field / condition | Status | Evidence and site |
|---|---|---|
| Total message `>= 0x10` (16-byte header) | Validated | `0x71e78 subs x9,x9,#0x10; 0x71e7c b.lo 0x71eec` → `0x1940a` |
| SFCI magic at offset 0 | Validated | `0x71e88`–`0x71e98` compare `0x49434653` → `0x1a60a` |
| Command ID in `0x00..0xc9` | Validated | `0x71f90 cmp w4,#0xc9; b.hi 0x725c4` → `0x1ba0a` |
| Command ID has a mapped dispatch thunk | Validated for `0x1d`/`0x1e` | `0x12ba9e + 2*cmd` → `0x7217c`/`0x7233c` |
| Per-command record pointer exists | Validated | Static pointer `0x17aa10`/`0x17aa18`; record is in `.rodata` |
| Record size (`+0`) vs static metadata size class | Validated | `0xcfce0` uses `(rec.size + 0x11) & 0x1fffe` to index metadata; mismatch later triggers `0x3480b` on total bound |
| Record `+2` alignment/offset field | Unvalidated | Copied to context `+0x4a`; used by `0xd0340` for output size; `0xcfce0` never compares it to a constant |
| Record `+4` expected count class | Validated | `0xcff14`: `ldrb w18,[M+8]; cmp w18,w2; b.ne 0xcff58` → `0x3480b` |
| Record `+5`/`+8` loop counts and attribute bytes | Validated | `0xcfd04`–`0xcfef4`: each flag must have bit0 or bit1; count sums checked against `[M+9..M+0xd]`; invalid → `0x20b` |
| Record `+0x20` word | Unvalidated | Copied to context `+0x68`; no comparison |
| Record total bound vs metadata `[M+0x10]` | Validated | `0xcff60`–`0xcff74`: `align4(align2(rec.size+0x11)+x17) <= u16 [M+0x10]`, else `0x3480b` |
| Actual raw in-line length vs record size | Validated at wrapper | `0x759d4` requires `>= 0x20` for `0x1d` (record 0x30 − 0x10); `0x75ba0` requires `>= 0xc` for `0x1e` (record 0x1c − 0x10); too short → `0x1ce0a` |
| Context existence and slot `0x00`/`+0x10` return | Validated | Wrappers check `cbz/cbnz w0` at `0x759a4`, `0x75a10`, `0x75b88`, `0x75bd4` |
| Client/HIPC buffer descriptor list vs context raw region | Validated by `0xcffd0` | Iterates `[ctx+0x4d]`, flags `[ctx+0x52]`, bitmap `[ctx+0x8c]`; computes entries from context `+0x70`; `0xd01f4`–`0xd0228` returns `0x11a0b`/`0x3480b` on mismatch; entries written as `{addr,size}` |
| Buffer descriptor zero count | Partially | If `[ctx+0x4d]==0`, `0xcffd0` returns without writing output (`0xd0220`); wrapper output pair remains `{0,0}` (`0x75984`). Whether `[ctx+0x4d]` can be zero at runtime is UNKNOWN |
| Buffer descriptor pointer validity / overlap / duplicate | Partially | `0xcffd0` checks sizes and computes addresses from `ctx+0x70` plus entries; duplicate or overlapping buffers are not rejected explicitly in decoded code |
| Handler fd (`+0x00`) | Unvalidated in pre-handler | Loaded at `0x75a1c`/`0x75bc0`; passed to `0x65700`/`0x65520`; no range check in handler before sink call |
| Handler count (`+0x04`) | Partially | Loaded u32; used in allocation (only overflow test, no max, G1); loop count; sink later caps 1..32 (A6) |
| Handler flags (`+0x08`) | Unvalidated in pre-handler | Passed to sink; no check decoded |
| Handler timeout words (`+0x10..0x1f` in `0x1d`) | Unvalidated | Copied to stack and passed via `x7`; no range check decoded |
| Variable packed records bounds | Validated in handler | All entry length and iovec offset checks use unsigned `next-base <= len` against `x21`/`x28` (`0x6b8a4`–`0x6b960`, `0x6b9d4`–`0x6ba90`, mirror in `0x6be70`) |
| Per-message iovec count upper bound | Partially | `0x1d` validates `<=0x400` at `0x6b8f0`/`0x6ba20`; `0x1e` does not (G2) |
| First byte of variable data read before length/count | Unvalidated ordering | `0x6b868 ldrb [x23]` executes after allocation and after `csel` zero-length normalization (`0x6b830`) but before `cmp w20,#1`; same at `0x6bee0` (G3) |

---

## Copy-path analysis

- **Pre-handler copies (C):** PM copies only the header pair into a stack struct (`0x71e70`). Wrappers copy fixed 0x20/0x0c payload bytes into stack buffers with prior length checks (`0x759f0`–`0x75a04`, `0x75bc0`–`0x75bc4`). `0xcffd0` writes at most `[ctx+0x4d]` fixed 16-byte descriptors into a caller-provided array; it does not copy attacker data.
- **Handler copies (C):** `0x1d`/`0x1e` parse packed records by pointer/length and store metadata values into their own 0x38-byte entries; they do not copy variable data into heap buffers during pre-allocation. The iovec arrays hold `{address_in_message, length}` pairs, not data copies. Post-call writebacks are bounds-checked against the descriptor end (`0x6bbbc`/`0x6c300` etc., P/C).
- **Zero-fill (C):** `0x11cb70` is called immediately after A1/A3 allocation with `size` equal to the allocation request; it returns without work for size 0.
- **Downstream copies (P):** source reports identify helper `0x68860` with `cmp w1,#0x400; b.hi` after parsing and sinks `0x517a0`/`0x51290`; I did not re-disassemble those two helpers in this task, so they are source-reported. Prior audit says both paths cap at `0x400` and sinks cap at 32.
- **No bypass of a "safe copy helper" found because `0x19f50` is not a copy helper (C).** `0x19f50` lies inside prefix-list state code (`tbnz w10,#1; tbnz w10,#3; ldrb [x19,#0x119]`), and `0x1a3c0` is inside `0x1a150` prefix lookup/update code (`ldr w9,[x21,#0x10c]`). Neither is called from any wrapper, PM, or context method. Copy paths that exist are: fixed stack copies in wrappers, inline packed-record loads/stores in `0x6b7f0`/`0x6be70`, zero-fill `0x11cb70`, and the post-parse helper `0x68860`/sink copies. The prompt's "copy helper 0x7100019f50" has no supporting call graph (negative result).

---

## Error-path lifetime analysis

- **Descriptor record errors in `0xcfce0`:** returns `0x20b` on invalid attribute flags, `0x3480b` on count/size mismatch. It does not allocate, so there is no leak or partial object.
- **Buffer descriptor errors in `0xcffd0`:** returns `0x11a0b` (built at `0xcffd4`–`0xcffd8`: `0x1a0b | (1<<16)`) if region end is below start, `0x3480b` if required vs actual buffer count/size mismatch. On error it may already have written some entries into the caller's array; the caller (wrapper) discards the array on non-zero return, and the array lives on the wrapper's stack (no heap object). No lifetime issue.
- **Handler parse error path `0x6bb04`–`0x6bb50` (`0x1d`) and `0x6c168`–`0x6c1b4` (`0x1e`):**
  - Writes `-1` to the result word and `0x16` to the errno word.
  - Outer array is zero-filled by `0x11cb70` before parsing (C), so unparsed entries have `+0x10 == 0`.
  - Cleanup loop iterates `w20` outer entries; for each non-NULL `[entry+0x10]` calls `0x120d50` (free) exactly once; then frees the outer array itself (`0x6bb4c`–`0x6bb50`; `0x6c1b0`–`0x6c1b4`). `0x1e` additionally zeros each freed pointer slot (`str xzr,[x21],#0x38`).
  - No double-free: each entry is freed once, then its parent array is freed once; the cleanup function returns. No UAF: pointers are not used after free in this path.
  - No leak on parse error: every successfully allocated iovec array is either referenced by its zero-initialized outer slot (and freed in the loop) or is NULL. On success, ownership transfers to the sink/target caller; not traced here.
  - Allocation failure: `0x120d00` does not return NULL; it aborts (`0x11fa80 udf #0`), so the cleanup path is not entered with a NULL outer allocation.
- **Partially initialized objects:** outer array zero-fill precedes any parsing; partially filled entries are safe for the cleanup loop. `0x1d` cleanup does not zero entries but frees the parent immediately after the loop, so no stale pointer survives.
- **Wrapper rejection paths:** non-zero context slot `0x00`/`+0x10` results return directly (`0x759a8`/`0x759bc`, `0x75ce8`); no heap objects exist to clean up.
- **One unresolved lifetime edge:** if `[ctx+0x4d]==0`, `0xcffd0` leaves the wrapper's output pair `{0,0}` and does not signal an error (it returns 0 when `x10 >= x9`, i.e., when `ctx+0x70.len >= 0`). The handler then executes `ldrb [x23]` with `x23=0`. This would be a NULL read/crash, not a UAF/leak, and its reachability is UNKNOWN (see G3).

---

## Reachability and authorization status

- **Client reachability (P/I):** Prior reports (`PHASE5_BSDSOCKET_CLIENT_REACHABILITY.md`, hash below) found that the browser applet ACLs include `bsd:a`, `nsd:u`, `sfdnsres`, but no client-side command builder for `0x1d`/`0x1e` was located, and `bsd:a` → PM `0x71e60` routing was INFERRED rather than proven. Verdict remains `NOT_ESTABLISHED` / `RETAIL_PATH_NOT_ESTABLISHED`.
- **Service routing (I):** Session PMs `0x6fc40`/`0x6ff00`/`0x70520` are linked to `bsd:u`/`bsd:a` by `0x70f30` and vtable `0x1738c8` (prior reports). `bsd:s` shares vtable `0x173ad0` with PM `0x71e60` (P). Which interface (`bsd:a` vs `bsd:s`) actually owns `0x1d`/`0x1e` is not proven in this task.
- **Internal vs privileged commands:** `0x1d` and `0x1e` look like internal message-receive/send batching commands (`RecvMMsg`/`SendMMsg` labels from prior reports). They have no representation in the browser's shared marshaller (22 command IDs, none `0x1d`/`0x1e`; P). A `bsd:s` internal or WSD call path cannot be excluded statically here (U).
- **Authorization:** ACL evidence does not distinguish per-command authorization. No per-command capability check was found in the pre-handler path (only interface-level ACL). No conclusion that `0x1d`/`0x1e` are accountable by `bsd:a` without a builder trace.

---

## Candidate vulnerabilities or exact closure reasoning

### Closure of the pre-handler boundary

For the commands studied (`0x1d`/`0x1e`), the boundary is closed as follows:

1. **Header/command gate:** `0x71e60` verifies `len >= 0x10` and magic `SFCI`; `0x71f70` verifies `cmd <= 0xc9` and uses a static halfword table, so no attacker index reaches outside the dispatch block. (C)
2. **Static descriptor record gate:** every thunk loads a fixed `.rodata` record; `0xcfce0` validates the record's fields and attribute flags against per-interface metadata `M` and rejects mismatch with `0x20b` or `0x3480b` before any wrapper continues. (C)
3. **Raw-length gate:** each wrapper requires the post-header in-line payload to be at least the record's fixed size (`0x20`/`0x0c`), rejecting shorter input with `0x1ce0a`, and copies only that fixed size. (C)
4. **Buffer-descriptor gate:** each wrapper calls `0xcffd0`, which checks the CMIF/HIPC descriptor list against metadata and the context's raw region and writes validated `{addr,size}` pairs; non-zero returns abort before handler entry. (C; caveat for zero descriptors: see G3)
5. **Control-flow gate:** the handler is selected by the service object's vtable `0x173350` at a fixed command slot (`+0x108`/`+0x110`) after all above checks; the handler receives only validated fixed words and the bounded descriptor pair. (C)
6. **No allocation before gate:** the only heap allocations in the path are inside `0x6b7f0`/`0x6be70` after the gates. (C)

### Candidate issues and why no vulnerability is claimed

| Candidate | Attacker control | Reachable unsafe operation | Consequence | Verdict |
|---|---|---|---|---|
| G1 — unbounded outer `count*0x38` allocation before count-vs-payload check (`0x6b7f0`/`0x6be70`) | Yes if a client can reach `0x1d`/`0x1e` with a large count word | Allocation attempt only; overflow handled with `umulh`→`SIZE_MAX`; allocator aborts on failure | Sysmodule crash / DoS (fatal OOM abort) if reachable; no heap overflow, no OOB, no UAF | **Candidate hardening gap, not a proven vulnerability** (reachability and crash not demonstrated) |
| G2 — `0x1e` missing `0x400` iovec count cap | Yes if reachable | `16*n` allocation attempt for positive 32-bit `n` before entry validation | Sysmodule crash / DoS on OOM abort; no wrap, no OOB | **Candidate hardening gap, not proven** |
| G3 — first-byte read at `0x6b868`/`0x6bee0` before length/count check | Depends on descriptor pair | Could read 1 byte past the declared variable region, or NULL if `0xcffd0` left `{0,0}` | Possible OOB read/Null read only if descriptor with zero variable length or zero buffer count is constructible | **UNKNOWN; no claim** (zero-length descriptor and `[ctx+0x4d]==0` reachability not proven) |
| 0x1a3c0/0x19f50 validation/copy bypass | None | Not on this path; belong to IPv6 prefix code | None for CMIF/HIPC | **Rejected premise** |

**Exact closure statement:** For an attacker-controlled request that passes the transport header and reaches `0x1d`/`0x1e`, the pre-handler does not allocate attacker-sized memory and validates the command ID, static record, fixed payload size, and buffer descriptor list before the handler runs. The remaining pre-dispatch risk is limited to the abort path caused by large allocation requests (if reachable) and the unresolved zero-descriptor first-byte read. No memory corruption, UAF, double-free, or leak was established.

---

## Corrections to earlier reports

1. **"1,184-entry dispatch table / approximately 1,175 populated handlers" (prompt premise):** contradicted. PM `0x71e60` covers 202 command IDs (`0..0xc9`) via table `0x12ba9e`; 48 distinct thunk targets in that block; the full local audit counts 143 handler functions across 9 PMs. No local or fetched remote BSD report was found that states 1,184/1,175. This report does not copy that claim.
2. **"Validation in `0x710001a3c0`" (prompt premise):** contradicted. `0x1a3c0` is a block inside prefix-list function `0x1a150`; it reads prefix hash-table object fields (`[x21,#0x10c]`, `[x21,#0x12c]`) and compares them. Actual pre-descriptor validation is `Hipc2ServerMessage` slot `+0x00` at `0xcfce0` (with metadata checks and `0x20b`/`0x3480b` errors), plus `0xcffd0` for buffer descriptors.
3. **"Safe copy helper `0x7100019f50`" (prompt premise):** contradicted. `0x19f50` is a branch block inside prefix-add/update function `0x19ce0`, not a copy routine and not called from any CMIF/HIPC path.
4. **"Descriptor-table-based buffer mapping / message-context vtable UNKNOWN" (prior local reports):** narrowed. The context is `nn::sf::hipc::server::Hipc2ServerMessage` (RTTI `0x130e42`, typeinfo `0x1756e8`, vtable `0x175690`); the wrapper's slot `+0x00` and `+0x10` calls are now resolved to `0xcfce0` and `0xcffd0`. Their validation logic is documented above.
5. **Prior `0x1e` preallocation report and message-count audit:** remain consistent: no pre-dispatch cap on outer count, no `0x400` cap in `0x1e`, first-byte reads exist. The new detail is the `0xcffd0` zero-count behavior (`[ctx+0x4d]==0` leaves `{0,0}`), which sharpens the zero-length descriptor question but does not resolve it.
6. **Wrapper too-short error constant:** prior reports quote `0x100ce0a`; the actual encoding at `0x759c4`/`0x759c8` and `0x75b90`/`0x75b94` is `mov wN,#0xce0a; movk wN,#1,lsl #16` = `0x1ce0a`. This report uses `0x1ce0a`; the prior text appears to contain a transcription artifact.
7. **Provenance distinction:** local root `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` and `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` are present with the hashes listed below; the fetched origin/main reports of the same names may differ in history. Prior Phase 5 reports used here come from `.pz_tmp/p62` extracts, not from the report root copies.

---

## Remaining unknowns

- **U1:** Where the CMIF/HIPC session manager constructs and initializes `Hipc2ServerMessage` (`+0x4c`, `+0x4d`, `+0x70`, `+0x8c`) — not fully traced. Specifically, whether `[ctx+0x4d]` can be zero for `0x1d`/`0x1e` is unresolved (G3).
- **U2:** Whether a client (browser or other applet) can route to `bsd:a` commands `0x1d`/`0x1e`; no command builder found. The `bsd:s` interface ownership of these commands is unproven.
- **U3:** Buffer-descriptor duplicate/overlap semantics in `0xcffd0` and the kernel/staging side: code checks sizes/addresses but duplicate detection was not identified. Whether overlaps have a security consequence is unknown.
- **U4:** Full semantics of metadata `M` (`[ctx+0x10]`): per-interface generation and the exact meaning of `M+8..M+0x10` were inferred from `0xcfce0` usage, not from the table generator.
- **U5:** Post-handler sink internals `0x65700`/`0x65520` → `0x517a0`/`0x51290` and helper `0x68860` were not re-disassembled here; their `1..32`/`0x400` caps are taken from prior audited reports.
- **U6:** Runtime OOM behavior: `0x120d00` aborts statically (calls `0x11fa80 udf #0`); the runtime OOM callback at `0xca9490` is initially zero in the file and may be installed at runtime; its behavior was not observed.
- **U7:** No console/emulator testing was done; no crash, allocation failure, or zero-descriptor request was executed.

---

## Evidence and provenance

### Target binary

| Artifact | Path / value |
|---|---|
| NSO0 `main` | `C:/Users/ryad_/Documents/Switch firmware 23.6.0/switch/switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` |
| Size / SHA-256 | 935,108 bytes / `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| Build-id | `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` |
| Flat analysis image (decompressed NSO0, `.text`+`.rodata`+`.data`/BSS) | 13,279,232 bytes / SHA-256 `7121e04a159063fe16b1a534d68d21ea7680755690bee4c8695883f8b14f4b8f` |

Note: the 935,108-byte file is the on-disk NSO0; `tools/bsdsocket_input_audit.py` builds the 13,279,232-byte flat VMA image used for all disassembly. Addresses in this report are flat VMAs.

### Reports and data used

| File | Bytes | SHA-256 | Use |
|---|---:|---|---|
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | 34,783 | `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` | Handler allocations, parse bounds, G1–G3 |
| `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` | 31,064 | `da85191608ad49785c0008b59bab1eb5cc302ef6694277291be9615c6c30c7f7` | Wrapper field mapping, dispatcher checks |
| `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | 32,114 | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` | Zero-length descriptor contract (re-read) |
| `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | 32,885 | `579f4ac1736b2ae9b8a12e8422e9392ca4a8ccc42b4b2cfa1b191c2150e9eae7` | Count contract (re-read) |
| `BSDSOCKET_DISPATCH_143.tsv` | 7,199 | `10128767f1e75ce32dd370d2c024306b50195400fb953d2ee0cf889073053609` | 143-handler audit table |
| `BSDSOCKET_SELECTED_TRACE.tsv` | 3,299 | `c2f2a441850202014a84ffe3b67f2fb4d0cd0822ace8448d358a066992ec1526` | Trace rows for `0x1d`/`0x1e` |
| `BSDSOCKET_SERVICE_MAP.tsv` | 1,834 | `326cd282484d6d1818ee9b2266b12400f1f44b97821ae2211559b8c5effa6004` | PM/interface mapping |
| `.pz_tmp/p62/PHASE5_BSDSOCKET_CLIENT_REACHABILITY.md` | 11,459 | `e84af2b905b3804f27db113b822da371a1e41f2266c5bca9d1dc6a2d69bcad58` | Reachability status |
| `.pz_tmp/p62/PHASE5_BSDSOCKET_DESCRIPTOR_VALIDATION.md` | 20,551 | `979e927e03aa099f05c4ea32f66f773eb01d3a611c093153afdc6eef1ab3432f` | Prior descriptor analysis |
| `.pz_tmp/p62/PHASE5_CMIF_IPC_CONTRACT.md` | 14,377 | `53d7511d6eea4f4cae62fca66af59388a900eda7d9f4c1394c4646b1381296ba` | CMIF envelope contract |
| `.pz_tmp/p62/BSDSOCKET_0X1E_MESSAGE_PAYLOAD_BOUNDARY.md` | 2,719 | `4a6c6d32922f0b2b26d874f3a0706890294d2fb7e50874720fd832b2b58e2b22` | `0x1e` payload boundary |
| `.pz_tmp/p62/BSDSOCKET_0X1E_PREALLOCATION_REACHABILITY.md` | 17,042 | `635b19a8bf2cb767abca99febeef2b5ed728a995d6e724bbb1e68a5a34307249` | `0x1e` preallocation reachability |
| `.pz_tmp/p62/BSDSOCKET_ZERO_LENGTH_DESCRIPTOR_PROVENANCE.md` | 24,658 | `54d2a0234151eb629a22f290e180710c75dd83ad850032cd0695fd90d1e38135` | Zero-length descriptor provenance |
| `.pz_tmp/p62/BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md` | 26,466 | `33f472d540c3541e2f644ee623d3c4724774e065d69ddd6e16ce05e52e284812` | Zero-length rejection observability |

### Key instructions re-verified in this task (flat VMA)

- PM: `0x71e78 subs x9,x9,#0x10; 0x71e7c b.lo 0x71eec`; `0x71e88`–`0x71e98` magic check; `0x71e9c ldr w4,[x8,#8]`.
- Dispatch: `0x71f90 cmp w4,#0xc9; b.hi 0x725c4`; `0x71fa0 adr x10,#0x12ba9e`; `0x71fa8 ldrh w12,[x10,x9,lsl #1]`; `0x12bad8=0x72` → `0x7217c` → `0x72190 b 0x75960`; `0x12bada=0xe2` → `0x7233c` → `0x72350 b 0x75b40`.
- Wrapper `0x1d`: `0x7599c ldr x1,[0x17aa10]`; `0x759a0 blr x8`; `0x759d4 subs x8,x8,#0x20`; `0x75a1c ldp w3,w5,[sp,#0x10]`; `0x75a44 ldr x10,[x10,#0x108]`; `0x75a48 blr x10`.
- Wrapper `0x1e`: `0x75b80 ldr x1,[0x17aa18]`; `0x75b84 blr x8`; `0x75ba0 subs x8,x8,#0xc`; `0x75bc0 ldp w22,w23,[x9]`; `0x75c04 ldr x9,[x9,#0x110]`.
- Context vtable `0x175690`: `0xcfce0`, `0xcffb0`, `0xcffd0`, `0xd0230`, `0xced50`, `0xd0340`, `0xd0480`, `0xd0560`, `0xd0640`, `0xd0730`, `0x12a50`.
- Validator `0xcfce0`: `0xcfcf0`–`0xcfd00` metadata pointer; `0xcfd2c`–`0xcfd40` flags; `0xcfd88`–`0xcfeac` per-entry processing; `0xcff14`–`0xcff58` equality checks; `0xcff60`–`0xcff74` total bound; `0xcff78`–`0xcffa0` record copy.
- Descriptor method `0xcffd0`: `0xcffdc ldrb w11,[x0,#0x4d]`; `0xcffe0 add x10,x10,x9`; `0xcffe4 cbz w11,#0xd0220`; `0xd0024`–`0xd0124` and `0xd0130`–`0xd01f0` entry computation/check; `0xd01f4`–`0xd0228` error returns (`0x11a0b`, `0x3480b`); `0xd0220`–`0xd0228` zero-count return without writing `x1`.
- Handlers: `0x6b810` load timeout; `0x6b81c ldp x23,x28,[x4]`; `0x6b830 csel x21,xzr,x23,eq`; `0x6b838`–`0x6b854` outer allocation; `0x6b868 ldrb w8,[x23]`; `0x6b8ec ldrsw x19,[x8]`; `0x6b8f0 cmp w19,#0x400`; `0x6b908 bl 0x120d00`; `0x6bb04`–`0x6bb50` cleanup; `0x6bea0 ldp x23,x28,[x4]`; `0x6becc bl 0x120d00`; `0x6bee0 ldrb w8,[x23]`; `0x6bf60 ldrsw x26,[x8]`; `0x6bf74 bl 0x120d00` (no `0x400` compare); `0x6c168`–`0x6c1b4` cleanup.
- Allocator `0x120d00`: size clamp, `0x9b090`, fatal `0x120d48`/`0x120d4c bl 0x11fa80`.
- Prefix-code correction: `0x1a3c0 ldr w9,[x21,#0x10c]; ldr w10,[x21,#0x12c]; and ...`; `0x19f50 tbnz w10,#1,...; ldrb w8,[x19,#0x119]`; neither appears in any call from the PM/wrapper/context vtable. No direct BL or vtable reference to them from the BSD dispatch path was found.

---

## Self-review

| # | Prompt requirement | Result | Evidence |
|---|---|---|---|
| 1 | Reconstruct complete BSD receive path from transport entry to command dispatch | **PARTIAL** | Transport header → PM → dispatch → wrapper → context validation → handler is reconstructed with exact instructions (§Complete path). The lowest transport/session-manager layer that fills `Hipc2ServerMessage` (`+0x4c/+0x4d/+0x70`) is identified only at descriptor-parser helper level, not end-to-end (U1). |
| 2 | Identify every attacker-sized allocation with size expression | **DONE (for decoded path)** | A1–A7 in §Allocation inventory; confirmed no allocation in PM/wrappers/context methods. Downstream sink/helper allocations A6 are source-reported, not re-disassembled. |
| 3 | Check overflow, truncation, signedness, alignment, min/max, allocation failure | **DONE** | `umulh`/`csinv` analysis, `ldrsw` signedness, `0x400` presence/absence, `0x120d00` clamp/fatal, zero-fill. |
| 4 | Reconstruct descriptor parsing/mapping: count, type, offset, length, permissions, duplicate/overlap | **PARTIAL** | Record `0x12c00c`/`0x12c02e` fields and `0xcfce0`/`0xcffd0` logic decoded; duplicate/overlap policy and kernel-side permission bits not fully resolved (U3). |
| 5 | Verify exactly which fields `0x710001a3c0` validates, which remain unvalidated | **DONE (corrected)** | `0x1a3c0` is not a validator; its actual reads are listed, and the real validator `0xcfce0`/`0xcffd0` field checks are in §Validation matrix. |
| 6 | Trace safe copy helper `0x7100019f50`; identify bypassing copy paths | **DONE (corrected)** | `0x19f50` is not a copy helper; all copy paths in this path are identified in §Copy-path analysis; downstream `0x68860` is source-reported. |
| 7 | Determine whether malformed input can reach dispatch with inconsistent header/descriptor/buffer state | **DONE (for decoded evidence)** | Gates at `0x71e60`, `0x71f70`, `0xcfce0`, wrappers, `0xcffd0` are verified; zero-descriptor edge is marked UNKNOWN. |
| 8 | Analyse error paths for leaks, double free, UAF, stale mappings, partial objects | **DONE (static)** | `0x6bb04`/`0x6c168` cleanup loops, zero-filled outer array, single free per iovec, fatal allocator; no double-free/UAF/leak found; `0xcffd0` zero-count case listed as unresolved. |
| 9 | Separate client-reachable from internal/privileged commands | **PARTIAL** | Reachability status and ACL evidence summarized; no client builder for `0x1d`/`0x1e`; `bsd:s` ownership unproven. |
| 10 | Reconcile prior reports and correct superseded claims | **DONE** | §Corrections lists the 1,184-table, `0x1a3c0`, `0x19f50` corrections and the newly resolved context-vtable identity; hashes for all cited prior reports given. |
| — | Every address/hash/count/instruction verified against the actual binary | **DONE for addresses re-checked in this task** | New disassembly and table counts performed with `tools/bsdsocket_input_audit.py`; file and flat-image hashes recomputed. Prior source-reported items are explicitly marked `P`/SOURCE-REPORTED (A6, downstream sinks, some reachability facts). |
| — | Verdict matches evidence; no vulnerability claimed without attacker control + reachable operation + consequence | **DONE** | Verdict `NO_PRE_HANDLER_DEFECT_PROVEN`; G1/G2/G3 are labeled candidate/unproven with reachability not established. |
| — | Required output filename and language | **DONE** | `PHASE6_02_BSD_PRE_HANDLER_ALLOCATION.md`, English, self-contained. |

**Unfixable gaps at this stage:** U1–U7 above; specifically runtime reachability, exact session-manager context initialization (zero `[ctx+0x4d]`), duplicate/overlap descriptor handling, and runtime OOM callback behavior. These are stated openly in §Remaining unknowns and are not hidden by the verdict.
