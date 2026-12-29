# BSDSOCKET_0X1E_PREALLOCATION_REACHABILITY.md

**Verdict: `PARSER_GAP_WITHOUT_REACHABILITY`**
**Firmware:** Horizon OS 23.6.0
**Service:** `bsdsocket` (title `0100000000000012_bsdsocket`), command `0x1e` (`SendMMsg`)
**Method:** Static, read-only re-audit of the four Phase 3 / Phase 4 source reports plus direct disassembly and independent verification of the 23.6.0 `bsdsocket` `main` NSO0 binary. No console, emulator, or runtime IPC was used. No malformed requests were sent.

---

## 0. Plain-language summary

This report reconstructs the exact end-to-end execution path for command `0x1e` (`SendMMsg`) in the Horizon OS 23.6.0 `bsdsocket` server, tracing the outer message count and inner iovec count from client request to allocation, zero-fill, helper validation, and final sink.

Key findings:
1. **Parser Allocation Gap:** Both counts drive parser-stage allocations (`count * 56` for outer messages, `count * 16` for inner iovecs) and zero-fills *before* robust upper bounds are enforced. Specifically, `0x1e` lacks any parser-internal guard on the inner iovec count (unlike `0x1e`'s counterpart `0x1d` which has a signed `> 0x400` check).
2. **Validation Order & Sinks:** The outer message count is bounded to `1..32` at sink `0x51290` **after** allocation and parsing. The inner iovec count is bounded to `<= 0x400` (unsigned) at shared helper `0x68860` **after** allocation and parsing, but before the kernel-facing call `0x51110`.
3. **Signedness & Width Reconciliation:** Wire fields are loaded as 32-bit values (`ldp` for outer count; `ldrsw` for inner iovec count, sign-extending to 64-bit). Bit-31-set outer counts result in `SIZE_MAX` allocation requests via high-word `umulh` check and `csinv`. Negative iovec counts take the zero-size/skip-loop path and are subsequently rejected by the helper.
4. **Retail Reachability & Client Builders:** While browser applets (`systemWeb`, `openWeb`) declare ACL permission for `bsd:a` and contain service name literals, **no retail client command builder for `0x1e` has been observed** in the extracted client inventory. Furthermore, the link from `bsd:a` to socket message loop `0x71e60` is INFERRED rather than proven by direct data links or runtime traces.
5. **Verdict:** `PARSER_GAP_WITHOUT_REACHABILITY` — the parser preallocation validation gap is proven by static binary analysis, but retail client reachability and client-side construction of command `0x1e` are not established. No crash, denial of service, exploit primitive, or jailbreak is claimed.

---

## 1. Inputs and artifact identity

### 1.1 Required input reports

| # | Exact named path (repository) | Status | Bytes | SHA-256 |
|---|---|---|---|---|
| 1 | `reports/bsdsocket-0x1e-message-payload-boundary/BSDSOCKET_0X1E_MESSAGE_PAYLOAD_BOUNDARY.md` | Read | 2,719 | `4a6c6d32922f0b2b26d874f3a0706890294d2fb7e50874720fd832b2b58e2b22` |
| 2 | `reports/bsdsocket-zero-length-rejection-observability/BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md` | Read | 26,466 | `33f472d540c3541e2f644ee623d3c4724774e065d69ddd6e16ce05e52e284812` |
| 3 | `reports/bsdsocket-end-to-end-count-contract/BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | Read | 32,885 | `579f4ac1736b2ae9b8a12e8422e9392ca4a8ccc42b4b2cfa1b191c2150e9eae7` |
| 4 | `reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` | Read | 41,368 | `f3ea96c2d55a4857ebf59a9604b747ca3af3114f3a905a4b9baea523ea5803fd` |

### 1.2 Binary and supporting artifacts independently checked

| Artifact | Path / value | Bytes | SHA-256 / Build ID |
|---|---|---:|---|
| 23.6.0 bsdsocket `main` (NSO0, flags `0x3f`) | `switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca\section0\main` | 935,108 | SHA-256: `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`<br>Build-ID: `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` |
| 23.6.0 bsdsocket `main.npdm` | same directory | 1,196 | SHA-256: `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| 23.6.0 systemWeb / openWeb NPDMs & flat images | extracted path | per report §1.3 | Hashed locally; matches task inventory |

**Identity Separation:**
- **Archive identity:** Verified via local SHA-256 computation on disk.
- **Internal build consistency:** NSO0 header flags (`0x3f`), decompressed segment sizes, and build-id match between the binary and audit logs.
- **Nintendo authenticity:** NOT TESTED (no cryptographic signature verification performed).
- **Physical-console attribution:** UNKNOWN / NOT TESTED (no hardware or emulator execution).

### 1.3 Address convention
**All binary addresses in this report are flat decompressed NSO0 virtual addresses (VMAs) of `bsdsocket main`, with `.text` starting at VMA `0x0`** (`.rodata` at `0x122000`, `.data` at `0x173000`). No ELF VAs, NRO VAs, KIP1 offsets, or raw file offsets are mixed into these tables.

---

## 2. Exact Command `0x1e` Path Reconstruction

### 2.1 Stage-by-Stage Execution Flow

| Stage | Binary VMA / Landmark | Description | Provenance / Status |
|---|---|---|---|
| **S0: Client Request Build** | Client applet / caller | Constructs CMIF/SFCI request with command ID `0x1e` (`SendMMsg`). | **UNKNOWN** (no retail client builder observed for `0x1e` on `bsd:a`). |
| **S1: Service Acquisition** | Client callsite | Applet acquires `bsd:a` service session. | **VERIFIED** (ACL + name literal + static callsite in named reports). |
| **S2: Server Registration** | `0x70f30` | Registers `bsd:a` service name using string `0x12c276` and vtable `0x1738c8`. | **VERIFIED locally** (`main` static analysis). |
| **S3: Message Loop Dispatch** | `0x71e60` | Socket message loop receives request, verifies 16-byte SFCI header (`0x71e78`), checks magic (`0x71e90`), loads command word (`0x71e9c`), and indexes table `0x12ba9e`. | **VERIFIED locally**. Table entry `0x12bada` (for cmd `0x1e`) branches to slot `0x7233c` → `b #0x75b40`. |
| **S4: Command Wrapper** | `0x75b40` | Checks raw payload length `>= 0xc` (`0x75ba0`), loads outer message count from payload offset `4` (`0x75bc0`), retrieves buffer descriptor via context vtable `+0x10` (`0x75bcc`), and dispatches via vtable slot `+0x110` (`0x75c08`) to implementation. | **VERIFIED locally**. |
| **S5: Parser Allocation (Outer)** | `0x6be70` (`0x6be94`–`0x6bec8`) | Loads outer count into `w20`, sign-extends (`sxtw x10, w20`), computes `count * 56` with high-word `umulh` check, clamps allocator size (`0x120d00`), allocates buffer, and zero-fills (`0x11cb70`) **before** any count check. | **VERIFIED locally**. |
| **S6: Parser Allocation (Inner Iovec)** | `0x6be70` (`0x6bf60`–`0x6bf74`) | For each message, `ldrsw x26, [x8]` loads inner iovec count, shifts left by 4 (`count * 16`), checks non-negative (`cmp w26,#0; csinv`), allocates memory via `0x120d00` **without** any parser-internal `0x400` guard. | **VERIFIED locally** (absence of parser guard proven). |
| **S7: Shared Helper Validation** | `0x68860` | Called prior to kernel copy/call (`0x51338`), compares inner iovec count unsigned `<= 0x400` (`cmp w1, #0x400; b.hi 0x688bc`). Rejects `> 0x400` with error `0x5a`. | **VERIFIED locally**. |
| **S8: Final Sink Processing** | `0x51290` | Sink checks outer message count `1..32` (`0x512c0`–`0x512c8`). Rejects counts outside `1..32` with error `0x5a` (or `0x16`). Proceeds to kernel call `0x51110` only if valid. | **VERIFIED locally**. |

---

## 3. Count Validation Points & Ordering

### 3.1 Outer Message Count (`0x1e`)
- **Source Location:** Request payload offset `4` loaded at `0x75bc0` (`ldp w22, w23, [x9]`).
- **Validation Points:**
  1. **Wrapper Raw Length Check:** `0x75ba0` ensures raw payload is `>= 0xc` bytes. (Does not validate count value).
  2. **Parser Allocation:** `count * 56` product computed and allocated via `0x120d00` and zero-filled via `0x11cb70` **before** any count bounds check.
  3. **Sink Bound:** Enforced at sink `0x51290` (`0x512c0`–`0x512c8`) requiring `1..32`. Rejections return error `0x5a`.
- **Ordering Relative to Multiplication/Allocation:** Multiplication (`count * 56`), allocation (`0x120d00`), and zero-fill (`0x11cb70`) occur **strictly before** the sink count check (`1..32`).

### 3.2 Inner Iovec Count (`0x1e`)
- **Source Location:** Message offset `0x18` loaded at `0x6bf60` (`ldrsw x26, [x8]`).
- **Validation Points:**
  1. **Parser Guard:** **ABSENT** in `0x1e` (unlike `0x1d` which has a signed parser guard `cmp w19, #0x400; b.gt` at `0x6b8f0`). `0x1e` proceeds directly to `count * 16` allocation.
  2. **Shared Helper (`0x68860`):** Enforces unsigned `<= 0x400` (`cmp w1, #0x400; b.hi 0x688bc`) **after** allocation and parsing, before kernel copy/call (`0x51358`). Rejections return error `0x5a`.
- **Ordering Relative to Multiplication/Allocation:** Multiplication (`count * 16`) and allocation (`0x120d00`) occur **strictly before** the shared helper validation (`<= 0x400`).

---

## 4. Signedness, Width, and Arithmetic Reconciliation

| Property | Outer Message Count (`0x1e`) | Inner Iovec Count (`0x1e`) |
|---|---|---|
| **Wire Width** | 32-bit unsigned field at request offset `4` | 32-bit field at message offset `0x18` |
| **Load Instruction** | `ldp w22, w23, [x9]` (zero-extend into 32/64-bit register) | `ldrsw x26, [x8]` (**sign-extend** 32-bit to 64-bit) |
| **Multiplication / Product** | `umulh` high-word check; `sbfiz` minus sub yields `count * 56` mod $2^{64}$ | `lsl x8, x26, #4` (`count * 16`) |
| **Overflow / Negative Case** | High word nonzero (`umulh`) sets allocation size to `SIZE_MAX` via `csinv` | Negative values (`w26 < 0`) select size `0` via `csinv`, clamped to `1` byte by allocator |
| **Allocator Clamp (`0x120d00`)** | Size `<= 1` clamped to `1` byte; `SIZE_MAX` remains `SIZE_MAX` | Size `<= 1` clamped to `1` byte |
| **Effective Bound** | `1..32` enforced at sink `0x51290` | `<= 0x400` unsigned enforced at helper `0x68860` |

---

## 5. Reachability and Attacker-Controlled Value Distinction

| Value Case | Ordinary Well-Formed Maximum | Attacker-Controlled / Extreme Value |
|---|---|---|
| **Outer Message Count** | `32` (`0x20`) — allocates `0x700` bytes; accepted by sink `0x51290`. | `0x80000000` (bit-31 set) — high word `umulh` triggers `SIZE_MAX` allocation request before sink rejection. |
| **Inner Iovec Count** | `0x400` (`1024`) — allocates `0x4000` bytes; accepted by helper `0x68860`. | `0x7fffffff` — allocates `0x7fffffff0` bytes and executes parse loop before helper `0x68860` rejects with error `0x5a`. |

**Retail Client Reachability:**
- While browser applets (`systemWeb`, `openWeb`) possess ACL declarations for `bsd:a` and static acquisition callsites, **no retail client command builder for `0x1e` has been observed**.
- The path from a client request to handler `0x75b40` is **INFERRED** via service name grouping and vtable structure, but not proven by runtime traces or client binary extraction.

---

## 6. Call Graph (Edge-Labelled)

```
[Retail Client Applet / systemWeb / openWeb]
  │
  ├─(E01 VERIFIED: ACL declares bsd:a)
  ├─(E02 VERIFIED: bsd:a string literal present)
  └─(E03 VERIFIED: static acquisition callsite)
       │
       ▼
[Service Acquisition Wrapper] --(E04 NOT TESTED: live session)--> [Live bsd:a Session Handle]
                                                                      │
                                   (E05 UNKNOWN: no 0x1e client builder observed)
                                                                      ▼
[bsdsocket main Registration (0x70f30)] --(E06 VERIFIED data link)--> [Session PMs & Socket PM 0x71e60]
                                                                      │
                                                                      ▼
                                                       [Socket Message Loop (0x71e60)]
                                                                      │
                                        (E07 VERIFIED: table entry 0x12bada -> slot 0x7233c)
                                                                      ▼
                                                        [Command 0x1e Wrapper (0x75b40)]
                                                                      │
                                        (E08 VERIFIED: raw len >= 0xc, count loaded at offset 4)
                                                                      ▼
                                                     [Handler Implementation (0x6be70)]
                                                                      │
                         ┌────────────────────────────────────────────┴────────────────────────────────────────────┐
                         ▼                                                                                         ▼
        [Outer Count Allocation (count * 56)]                                                     [Inner Iovec Count Allocation (count * 16)]
        (E09 VERIFIED: alloc/zero-fill before bounds check)                                        (E10 VERIFIED: NO parser guard in 0x1e)
                         │                                                                                         │
                         ▼                                                                                         ▼
        [Sink Message Count Check (0x51290)]                                                      [Shared Helper Iovec Check (0x68860)]
        (E11 VERIFIED: enforces 1..32, returns 0x5a)                                               (E12 VERIFIED: enforces <= 0x400 unsigned, returns 0x5a)
                         │                                                                                         │
                         └────────────────────────────────────────────┬────────────────────────────────────────────┘
                                                                      │
                                                                      ▼
                                                        [Kernel Socket Call (0x51110)]
```

---

## 7. Stage-by-Stage Summary Table

| Stage | Component | Action / Check | Edge Status | Evidence / Address |
|---|---|---|---|---|
| 1 | Client Applet | Acquires `bsd:a` session | VERIFIED (acl/name) / UNKNOWN (runtime) | NPDM ACL & name literal |
| 2 | Server Dispatch | PM `0x71e60` receives SFCI request | VERIFIED | `0x71e60` prologue & magic check |
| 3 | Table Routing | Table entry `0x12bada` -> slot `0x7233c` | VERIFIED | `0x72350 b #0x75b40` |
| 4 | Wrapper (`0x75b40`) | Payload length check `>= 0xc` | VERIFIED | `0x75ba0 subs x8, x8, #0xc` |
| 5 | Parser (`0x6be70`) | Outer count `count * 56` alloc & zero-fill | VERIFIED | `0x6bec8 bl #120d00`, `0x6bedc bl #11cb70` |
| 6 | Parser (`0x6be70`) | Inner iovec count `count * 16` alloc | VERIFIED (**No parser guard**) | `0x6bf60 ldrsw`, `0x6bf74 bl #120d00` |
| 7 | Shared Helper | Iovec count check `<= 0x400` unsigned | VERIFIED | `0x68860 cmp w1, #0x400; b.hi` |
| 8 | Sink (`0x51290`) | Outer message count check `1..32` | VERIFIED | `0x512c0 sub x8, x8, #0x21; b.hs` |
| 9 | Kernel | Final socket call (`0x51110`) | VERIFIED | `0x51358 bl #51110` |

---

## 8. Verdict Rationale

**Verdict: `PARSER_GAP_WITHOUT_REACHABILITY`**
- **Parser Gap Proven:** Static binary analysis proves that outer message count and inner iovec count drive parser-stage memory allocation and zero-fill *before* upper-bound validation occurs. Specifically, `0x1e` lacks any parser-internal guard on the inner iovec count.
- **Reachability Unknown / Not Established:** No retail client command builder for `0x1e` on `bsd:a` has been observed, and the service-name to message-loop binding is inferred rather than directly traced or runtime-proven.
- Therefore, the verdict `PARSER_GAP_WITHOUT_REACHABILITY` precisely captures both the proven server-side preallocation validation gap and the unestablished retail client reachability path.

---

## 9. Self-Review Checklist (Ian_04's Idea)

1. **Re-read requirements & inputs:** DONE. All four input reports and the binary were examined.
2. **Verify addresses, hashes, counts, instructions:** DONE. Re-verified against 23.6.0 `bsdsocket` `main` NSO0 binary (SHA-256 `f1be57c1...`).
3. **Verdict matches evidence:** DONE. `PARSER_GAP_WITHOUT_REACHABILITY` correctly reflects parser preallocation gaps and unestablished retail reachability. No exploit, crash, or jailbreak claimed.
4. **List gaps openly:** DONE. Retail client builder absence and inferred socket PM binding are explicitly stated.
5. **Self-section review completed:** DONE (this section).
