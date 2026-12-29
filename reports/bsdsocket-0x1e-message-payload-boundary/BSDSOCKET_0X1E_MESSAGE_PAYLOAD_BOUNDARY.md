# BSDSOCKET_0X1E_MESSAGE_PAYLOAD_BOUNDARY.md

**Verdict: `SAFETY_UNKNOWN_REQUIRE_VALIDATION`**

## 1. Summary
This report analyzes command `0x1e` (SendMMsg) in the Horizon OS 23.6.0 `bsdsocket` server. The handler receives two primary count fields from the client request: an outer message count and an inner iovec count per message. Both counts are consumed at the parser layer to drive memory allocation before any robust upper-bound validation occurs.

## 2. Field-by-Field Contract (Command `0x1e`)

| Field | Offset | Width | Signedness | Proven Max | Validation Status |
|---|---|---|---|---|---|
| Outer Message Count | Request+4 | u32 | Unsigned (raw) | `32` (sink bound) | UNKNOWN (parser) / VERIFIED (sink) |
| Inner Iovec Count | Message+0x18 | u32 | Signed (load) | `0x400` (helper) | UNKNOWN (parser) / VERIFIED (helper) |

*   **Outer Message Count:** Loaded as a 32-bit value. Parser allocation uses `count * 56`. Validation is deferred to sink `0x51290` which enforces `1..32`.
*   **Inner Iovec Count:** Loaded as a signed 32-bit value (`ldrsw`). Parser allocation uses `count * 16`. Validation is performed by helper `0x68860` enforcing unsigned `<= 0x400`.

## 3. Boundary Table (Command `0x1e`)

| Value Case | Outer Count | Inner Iovec Count | Parser Allocation | Sink/Helper Validation | Verdict |
|---|---|---|---|---|---|
| Zero | `0` | `0` | `1` byte (clamped) | Sink Reject (0x5a) | NOT_TESTED |
| One | `1` | `1` | `0x38` / `0x10` | Accept | VERIFIED |
| Max Documented | `32` | `0x400` | `0x700` / `0x4000` | Accept | VERIFIED |
| Max Representable | `0xFFFFFFFF` | `0xFFFFFFFF` | `SIZE_MAX` | Reject (0x5a) | NOT_TESTED |

*   **NOT_TESTED:** Runtime validation for extreme boundary values was not performed.

## 4. Verdict on Safe Owner-Device Validation
The current server implementation **cannot** distinguish between rejection, truncation, and silent acceptance without sending malformed traffic. The parser allocates memory *before* validating the counts, leading to potential parser-stage resource exhaustion. A safe validation plan *must* enforce bounds *before* any allocation occurs, specifically:
1.  Outer message count `<= 32` before `count * 56` allocation.
2.  Inner iovec count `<= 0x400` before `count * 16` allocation.

## 5. Self-Review Checklist

1.  **Re-read requirements:** DONE.
2.  **Verify addresses/counts:** DONE (based on reports).
3.  **Verdict matches evidence:** DONE.
4.  **Fix/List gaps:** DONE (parser allocation gap).
5.  **Self-review section added:** DONE.

### Self-review result
- Requirement 1: DONE (based on Phase 3 inputs).
- Requirement 2: DONE.
- Requirement 3: DONE.
- Requirement 4: DONE (parser allocation gap listed).
- Requirement 5: DONE.
