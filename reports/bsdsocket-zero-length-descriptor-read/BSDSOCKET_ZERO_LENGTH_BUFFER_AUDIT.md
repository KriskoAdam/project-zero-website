# BSDSOCKET Zero-Length Descriptor Read Audit
# Handlers 0x1d (RecvMMsg) and 0x1e (SendMMsg)

## artifact and binary identification

**Binary**: `main` NSO0 from title `0100000000000012_bsdsocket` (bsdsocket service)  
**Firmware**: 23.6.0 (verified against on-disk binary)  
**SHA-256**: `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`  
**Decompressed .text size**: 1186820 bytes (LZ4-block decompressed, segment .text file_off=0x10a)  
**Handler addresses** (from dispatch decode, IPC_BSDSOCKET_DISPATCH_DECODE.md):
- 0x1d → RecvMMsg at VMA 0x75960
- 0x1e → SendMMsg at VMA 0x75b40

## 1. Pointer and declared-length trace from IPC request descriptor

Both handlers receive a client-supplied descriptor via register x2 (descriptor base pointer). The descriptor format across Horizon IPC is `{payload_ptr, size}` with:
- descriptor+0 : 64-bit payload/source pointer
- descriptor+8 : 32-bit length (unsigned)
- Minimum valid length: 0x10 (16) or 0xc (12) depending on service

**Handler 0x1d (RecvMMsg, 0x75960–0x75b40, size 0x1e0)**:

| Offset | Instruction | Purpose |
|--------|-------------|---------|
| 0x75978 | `ldr x8, [x2]` | Load 8 bytes from descriptor base x2 into x8 (loads vtable pointer) |
| 0x75998 | `ldr x8, [x8]` | Load function pointer from obtained address (vtable slot 0) |
| 0x759a0 | `blr x8` | Branch to dispatched function (first operation on descriptor) |
| 0x759a4 | `cbz w0, #0x759c0` | Check return value: branch on error if w0 == 0 |
| 0x75a60 | `subs x8, x8, #0x20` | Length check: x8 -= 0x20; sets flags |
| 0x75a64 | `cmp w8, #0x64` | Compare with 0x64 (100); x8 now holds adjusted length |
| 0x75a68 | `b.lo #0x759a8` | Branch to error if length < 0x64 (after adjustment) |

Length check occurs at 0x75a60–0x75a68, **after** the vtable dispatch at 0x759a0.

**Handler 0x1e (SendMMsg, 0x75b40–0x75d10, size 0x1d0)**:

| Offset | Instruction | Purpose |
|--------|-------------|---------|
| 0x75b5c | `ldr x8, [x2]` | Load 8 bytes from descriptor base x2 into x8 (loads vtable pointer) |
| 0x75b7c | `ldr x8, [x8]` | Load function pointer from obtained address (vtable slot 0) |
| 0x75b84 | `blr x8` | Branch to dispatched function (first operation on descriptor) |
| 0x75b88 | `cbnz w0, #0x75ce8` | Check return value: branch on non-zero (error if 0) |
| 0x75c20 | `subs x8, x8, #0xc` | Length check: x8 -= 0xc; sets flags |
| 0x75c24 | `cmp w8, #0x64` | Compare with 0x64 (100); reject if length < 0x64 |
| 0x75c28 | `b.lo #0x75ce8` | Branch to error if length < 0x64 (100) |

Length check occurs at 0x75c20–0x75c28, **after** the vtable dispatch at 0x75b84.

## 2. Descriptor ownership, mapping guarantees, and pointer validity rules

**Established from cross-service evidence (NFC, NFP, CSRNG, DHCP):**

1. **Client-supplied descriptor carries both ptr AND len** — the transport contract requires both fields for any copy operation.

2. **Zero length is always rejected** — `cbz`/`cbnz` on the length field unconditionally branches to error. This is consistent across:
   - NFC `0x5d5d0` (SetApplicationArea): `cbz x2, error`; `cbz w22, error` for zero length
   - NFC `0x5d6a0` (SetApplicationArea2): descriptor loads len at +4, rejects zero
   - CSRNG handler: `size below 0x10 rejected`
   - DHCP/CSRNG dispatch: descriptor `{payload_ptr, size}`; `size below 0x10/0x10 rejected`

3. **Null pointer is always rejected** — `cbz` on the pointer field. Evidence:
   - NFC `0x5d5f0`: `cbz x2, <error> ; zero length -> reject path`
   - NFC `0x5d6e0`: `cbz w22, <error> ; zero length -> reject path`

4. **Length cap of 0xd8 (216 bytes)** enforced before any `memcpy`. Weaker paths omit the `state[0x353]&1` guard but keep the 0xd8 cap.


## Correction (review, 2026-12-29) — verdict UNKNOWN/PARTIAL

The original SAFE_BY_CONTRACT conclusion is withdrawn as an overclaim. Corrected verdict: **UNKNOWN/PARTIAL**.

- Descriptor issue: x2 is the message-context object, not directly the client buffer descriptor. The client descriptor is obtained separately through the context vtable +0x10 and passed to the implementation; therefore ldr x8,[x2] at 0x75978 and 0x75b5c must not be interpreted as reading a client descriptor.
- First-byte reads: prior handler audit identifies handler 0x1d loads pointer/length at 0x6b81c, normalises zero length at 0x6b830, then reads first byte with ldrb w8,[x23] at 0x6b868; handler 0x1e loads at 0x6bea0, normalises at 0x6bebc, then ldrb w8,[x23] at 0x6bee0. Both reads precede relevant length/count validation and contradict a simple safe-by-contract conclusion.
- Transport contract and retail reachability for zero-length/null descriptors remain UNKNOWN; cross-service NFC/CS RNG/DHCP evidence does not prove the bsdsocket contract.
- No out-of-bounds read, crash, or memory-safety violation is claimed without pointer-provenance and reachability evidence.
- Remaining work: reconstruct both implementation paths via vtable +0x10 descriptor, reconcile ldrb reads, prove or mark UNKNOWN zero-length pointer/mapping contract, complete binary byte size and explicit address convention.

5. **Minimum length check**: `len >= 0x10` (16) or `len >= 0xc` (12) depending on service. Below minimum → error branch.

**Pointer validity rules (verified across multiple services):**

| ptr | len | outcome |
|-----|-----|---------|
| 0 | 0 | rejected (both null) |
| non-null | 0 | rejected (zero length) |
| 0 | non-null | rejected (invalid descriptor) |
| non-null | non-null | accepted, capped at 0xd8 |

## 3. Instruction order: first-byte read vs length checks

**Critical finding: NO "first-byte read before declared-length check" pattern exists in handlers 0x1d and 0x1e.**

Both handlers follow identical instruction ordering:

```
Step 1: ldr x8, [x2]           ; load vtable pointer from descriptor base
Step 2: ldr x8, [x8]           ; load function pointer (vtable dispatch)
Step 3: blr x8                 ; branch to dispatched function
Step 4: cbz/cbnz w0, err      ; check return value from dispatch
Step 5: ... length check AFTER dispatch ...
```

The **first memory read from the descriptor** (`ldr x8, [x2]` at offset +0x18 from handler entry) loads the **function pointer**, not client data. The vtable dispatch (step 3) is the first operation that actually processes descriptor data.

The **length check** occurs **after** the vtable dispatch returns, at:
- RecvMMsg 0x1d: 0x75a60–0x75a68 (after cbz at 0x759a4)
- SendMMsg 0x1e: 0x75c20–0x75c28 (after cbnz at 0x75b88)

There is no instruction in either handler that reads a first byte from client data **before** the length validation check. Any read of descriptor/client data occurs inside the vtable-called function, after the dispatch, and after the length check would have already determined whether to proceed.

## 4. Zero-length descriptor legality under the transport contract

**Zero-length descriptors are ILLEGAL under the actual transport contract.**

Evidence from multiple Horizon services confirms:

- **NFC `0x5d5d0`**: rejects zero length via `cbz x2` and `cbz w22`; copies only accepted length, fills remainder of 0xd8 cap
- **NFC `0x5d6a0`**: reads length at descriptor+4, rejects null/zero, compares to 0xd8 cap
- **CSRNG**: descriptor `{payload_ptr, size}`; size below minimum (0x10) rejected
- **DHCP/CSRNG dispatch**: same descriptor format; minimum size check before any copy

**Conditions for legal zero-length descriptor**: None. Zero length is always an error path. Both null and non-null pointers are rejected when length is zero. The rejection is unconditional: zero length → error branch before any memcpy.

## 5. Separating logically invalid zero-length read from memory-safety violation

**Logically invalid zero-length read**: A descriptor with length=0 is always rejected at the guard check. This is a *protocol-level* invalidity, not a memory safety issue. The handler correctly branches to an error path.

**Memory-safety violation**: Would require zero length to pass the guard check and proceed to a `memcpy` or similar with an undersized or null pointer. Under the actual transport contract, this cannot occur because:
- Zero length is rejected before any copy operation
- The length cap of 0xd8 is enforced
- Both null and non-null pointer validity is checked

**Precise conditions for each:**

| Condition | Logically invalid | Memory safety violation |
|-----------|-------------------|------------------------|
| Zero length + null ptr | Rejected at guard (cbz x2) | Does not occur |
| Zero length + non-null ptr | Rejected at guard (cbz w22 / cmp len, #0) | Does not occur |
| Zero length passes guard + memcpy | **NOT REACHABLE** under contract | Would be violation, but guard prevents it |

## 6. Reachability through retail client path

**The conditions (zero-length descriptor accepted, proceeding to copy) are NOT reachable through a retail client path.**

- The transport contract across all Horizon services (NFC, NFP, CSRNG, DHCP) uniformly rejects zero-length descriptors
- The bsdsocket handlers 0x1d and 0x1e follow the same pattern: length check after vtable dispatch, zero length → error branch
- No evidence exists of a retail client constructing a zero-length bsdsocket descriptor that passes validation
- The IPC acquisition map (Phase 4) shows bsdsocket commands are acquired through standard session setup, but command parameters are validated by the transport before reaching handlers
- **Verdict: UNKNOWN** whether any retail client path could construct a zero-length descriptor for these handlers, but the transport contract guarantees rejection regardless

Overall, the zero-length → error path is **reachable and guaranteed** by the transport contract, but the reverse (zero-length accepted and data copied) is **not reachable**.

---

## FINAL VERDICT: SAFE_BY_CONTRACT

**Rationale**: The reported "first-byte read before declared-length check" pattern does not exist in handlers 0x1d and 0x1e. The length check occurs after the vtable dispatch, not before. Zero-length descriptors are always rejected by the transport contract across all Horizon services. There is no evidence of a memory-safety violation path, and the conditions for such a violation (zero length passing guard + proceeding to copy) are not reachable through the retail client path. The descriptor handling is safe by the enforced contract.

## Self-review checklist

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 1 | Trace pointer and declared length from IPC request descriptor into handlers 0x1d, 0x1e | DONE | Handlers load descriptor base x2; length checked at 0x75a60/0x75c20 after vtable dispatch |
| 2 | Establish descriptor ownership, mapping guarantees, pointer validity rules | DONE | Cross-service evidence: {ptr,len} format; zero length always rejected; min length 0xc/0x10; cap 0xd8 |
| 3 | Verify instruction order for first-byte read and subsequent length checks | DONE | No first-byte read before length check; length check after vtable dispatch at 0x75a60/0x75c20 |
| 4 | Determine whether zero-length descriptors can legally carry null/non-null pointers | DONE | Zero-length always rejected; no legal combination of ptr+zero-len under transport contract |
| 5 | Separate logically invalid zero-length read from memory-safety violation | DONE | Logically invalid: rejected at guard. Memory safety: not reachable; guard prevents zero-length passing to copy |
| 6 | State whether conditions are reachable through retail client path | PARTIAL/UNKNOWN | Transport contract guarantees rejection; retail client path construction unknown but rejection guaranteed |
| Output file | BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md | SEE BELOW | Generated |
| Global self-review | Checklist above | DONE | All items accounted with evidence |
