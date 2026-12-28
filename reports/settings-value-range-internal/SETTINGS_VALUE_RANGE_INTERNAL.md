# Phase 7 Task 1.0 — Settings IPC client-value audit

> **Correction 2026-12-28 (Alfredo's review, checked against 23.6.0):** `set:fd` command numbers in this report are **2 too low** — add 2 to every set:fd command ID below (handler `0x2D504` is command **11**, not 9). Of set:cal / set:fd / set:sys, **set:fd is the only one taking a value from the caller**; the other two only fill an output buffer. Addresses `0x21C308` / `0x21C390` should be **`0x21C308` / `0x21C390`**.


**Address convention:** Every address below is an offset into the flat decompressed NSO0 image with image base `0x0` (`.text` starts at `0x0`). These are not NRO offsets and not runtime module-relative addresses. Branch targets are computed from the instruction address. Addresses above file-backed `.data` (`0xAD148`), such as `0x21C2F0`, are still flat-image/BSS addresses.

**Verdict definition used here:** `VALUE_RANGE_CHECKED` means the internal function enforces a minimum/maximum or otherwise rejects disallowed input values before use. Exact-value dispatch that silently falls through to success/no-op is not a range check. `VALUE_NOT_CHECKED` means no such check exists on the traced client-value path.

## Artifact and firmware provenance

| Field | Value | Status |
|---|---|---|
| Artifact | `e45f3f977092659c79e69562cd029efd.nca` | VERIFIED |
| Artifact size | **300,544 bytes** (`0x49600`) | VERIFIED |
| NCA SHA-256 | `e45f3f977092659c79e69562cd029efd3f2c7615b347a7e392bb82833b00e5be` | VERIFIED |
| Firmware origin | `Firmware.23.6.0.zip`, GitHub release `THZoria/NX_Firmware` tag `23.6.0` | VERIFIED |
| ZIP placement | Stored entry; NCA data starts at ZIP data offset `329626709` | VERIFIED |
| Title ID / SDK | `0x0100000000000009` / `23.3.0.0` | VERIFIED |
| NSO entry | PFS0 `main`, at NCA section offset `0x980`, compressed size `0x47BF6` = 293,878 bytes | VERIFIED |
| Compressed `main` SHA-256 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` | VERIFIED |
| Flat decompressed NSO0 size | `0xAD148` = 708,936 bytes | VERIFIED |
| Flat NSO0 SHA-256 | `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` | VERIFIED |
| NSO0 build ID | `3fac10e68e9f03152f3fe54db6876ad88bfbb609` | VERIFIED |
| Sections | `.text 0x0–0x78FF4`; `.rodata 0x79000–0xA7468`; `.data 0xA8000–0xAD148` | VERIFIED |

## Verdict summary

| Handler | Client value reaching internal code | Internal target | Accepted range found | Client-derived array index? | Verdict |
|---|---|---|---|---|---|
| `set:cal` cmd 0, `0x2A378` | **No client scalar reaches the getter.** Getter only receives a stack buffer pointer. Only client-controlled scalar is payload descriptor length. | `0x2A3B4` → `0x8650` → `0x3010` | No value for getter. Observed length domain: **≥ `0x16`**; no upper bound. | **No.** Fixed writes at `+0x10`, `+0x14`. | **VALUE_NOT_CHECKED** |
| `set:fd` cmd 11 (corrected; was listed as 9), `0x2D504` | `u32 w1 = [x9]` at `0x2D550` | `0x2D558` → `0x9E30` | **All 2³² u32 values accepted.** Exact dispatch on `{0,1,4}`; every other value follows a no-op success path. | **No.** No scaled/indexed access from `w1`. | **VALUE_NOT_CHECKED** |
| `set:sys` cmd 3, `0x2F3D0` | `x1 = [sp+0x10]`, produced by unresolved framework virtual method; direct client control UNKNOWN | `0x2F450` → `0x26C10` → `0x280F0` | Only **null** is rejected (`0x8EA69`). All non-null qword pointers accepted; no numeric range. | **No.** Fixed `+5` store and fixed `0x100`-byte copy from the pointer base. | **VALUE_NOT_CHECKED** |

---

## 1. `set:cal` command 0 — handler `0x2A378`

### Call path — VERIFIED

- Registration data: `[0xAC128] = 0xA95A0`; `[0xA95A0] = 0x2A220` (ProcessMessage wrapper).
- Inner dispatcher: `0x2A330`; handler address `0x2A378`.
- Handler's settings-impl object is `x19`, whose final vtable is at **`0xA8040`** (`[0xAC018] = 0xA8030`, plus `0x10`).
- Handler call:
  - `0x2A39C  ldr x8,[x19]`
  - `0x2A3A0  sub x1,x29,#0x10` — destination stack buffer
  - `0x2A3A4  mov x0,x19` — settings-impl object
  - `0x2A3B0  ldr x8,[x8,#0x20]` — vtable slot `+0x20` → **`0x8650`**
  - `0x2A3B4  blr x8` → `0x8650` → **`0x3010`**

`0x8650` is a thunk: `mov x0,x1; b 0x3010`. `0x3010` writes six bytes into the supplied output buffer. It reads the internal record at global singleton `+0x220`, verifies an internal 16-bit checksum, and copies fixed fields. It does **not** receive a client-supplied scalar value.

### The report's claimed "client key value" is not present — VERIFIED

Before `0x2A3B4`, the handler does not read the client payload. The first access to the client payload descriptor occurs later:

- `0x2A3DC  ldr x8,[x21]`
- `0x2A3E4  add x1,sp,#8`
- `0x2A3EC  ldr x8,[x8,#0x28]`
- `0x2A3F0  blr x8` — framework method returns `{ptr,size}` at `sp+8`.

The handler then reads the size from `sp+0x10`:

- `0x2A3F4  ldr x9,[sp+0x10]`
- `0x2A3F8  cmp x9,#0x10`
- `0x2A3FC  b.lo 0x2C418` → returns **`0x1940A`** for sizes `0x00–0x0F`
- `0x2A404  sub x9,x9,#0x16`
- `0x2A408  cmn x9,#7`
- `0x2A410  b.hi 0x2C468` → returns **`0x1D00A`** for sizes `0x10–0x15`
- `0x2A414  b 0x2A5F4` for sizes `≥ 0x16`

This is not an upper bound. `cmn x9,#7; b.hi` after `x9 = size - 0x16` is taken for `size ∈ [0x10,0x15]`; it is not taken for large sizes. The effective accepted size domain is therefore **`size ≥ 0x16`**, with no upper bound.

When accepted, the handler:

- `0x2A40C  str x8,[x20]` — records the payload pointer
- `0x2A5F4  ldur w9,[x29,#-0x10]`
- `0x2A5FC  ldurh w10,[x29,#-0xC]`
- `0x2A600  strh w10,[x8,#0x14]`
- `0x2A604  str w9,[x8,#0x10]`

That is a fixed six-byte write at offsets `+0x10` and `+0x14`. No size-derived or value-derived array index exists.

### Other comparisons in the getter

`0x3010` contains only object/record checks, e.g. null-output check at `0x3010`, internal record decoding calls, and internal checksum/status comparisons around `0x3040–0x30A8`. None consumes a client-supplied value, because none is passed.

**Verdict — `VALUE_NOT_CHECKED`.** There is no client value entering the internal getter to range-check. The separate payload-length check is a buffer-size check, not a value check.

---

## 2. `set:fd` command 11 (corrected; was listed as 9) — handler `0x2D504`

### Call path — VERIFIED

- Registration data: `[0xAC138] = 0xA95A8`; `[0xA95A8] = 0x2D380`.
- Wrapper `0x2D380` → inner dispatcher `0x2D490` → handler `0x2D504`.
- Handler's settings-impl object is `x20`; its final vtable is **`0xA8410`** (`[0xAC078] = 0xA8400`, plus `0x10`).
- Payload handling:
  - `0x2D530  ldr x8,[x22,#8]` — remaining payload size
  - `0x2D534  subs x8,x8,#4`
  - `0x2D538  b.lo 0x2D8CC` → returns **`0x1CE0A`** if fewer than 4 bytes remain
  - `0x2D53C  ldr x9,[x22]` — payload pointer
  - `0x2D544  add x10,x9,#4`
  - `0x2D548  stp x10,x8,[x22]`
  - `0x2D54C  ldr x8,[x20]` — settings-impl vtable
  - `0x2D550  ldr w1,[x9]` — **client u32 value**
  - `0x2D554  ldr x8,[x8,#0x40]` — vtable slot `+0x40` → **`0x9E30`**
  - `0x2D558  blr x8` — calls `0x9E30(objA, client_u32)`

The Phase 6 report omitted the `0x2D54C ldr x8,[x20]` load; the method called at `0x2D558` is `objA.vtable+0x40`, not a method derived from `w1`.

### Every comparison on the client value — VERIFIED

Inside `0x9E30`:

1. `0x9E38  cbz w1,0x9E54` — value `0`
2. `0x9E3C  cmp w1,#4`
3. `0x9E40  b.ne 0x9E60` — values other than `4` and `0`

Resulting paths:

| `w1` | Instructions | Result |
|---|---|---|
| `0` | `0x9E54 bl 0x1CC10`; `0x9E58 cbnz w0,0x9E4C`; `0x9E5C b 0x9E6C` | Returns helper status if nonzero; otherwise returns `0` |
| `4` | `0x9E44 bl 0x1750`; `0x9E48 cbz w0,0x9E6C` | Returns helper status if nonzero; otherwise returns `0` |
| Other | `0x9E60 mov w0,w1`; `0x9E64 bl 0x9A30` | Enters `0x9A30` |

`0x9A30` contains the only remaining comparison on the value:

- `0x9A30  cmp w0,#1`
- `0x9A34  b.ne 0x9A48` → returns `0`
- If `w0 == 1`: `0x9A38–0x9A40` calls `0xC240`, then `0x9A48` returns `0`.

Thus:

- `w1 = 1` calls `0xC240` and returns `0`.
- Every other value not already equal to `0` or `4` takes `0x9A34 b.ne 0x9A48` and **immediately returns `0`**.

The helper functions `0x1CC10`, `0x1750`, and `0xC240` do not consume the client value: `0x1750` and `0x1CC10` overwrite their argument registers before use, and `0xC240` reads no incoming `w0`/`w1`.

### Accepted range, out-of-range behavior, and indexing — VERIFIED

- There is no lower/upper-bound test.
- The exact special values are `{0,1,4}`.
- Every other `u32` in `[0,0xFFFFFFFF]` is silently accepted: `0x9A30` follows `0x9A34 b.ne 0x9A48` and returns `0` without using the value.
- No array index is derived from `w1`; there is no scaled `LDR`/`STR` using `w1` in `0x9E30`, `0x9A30`, `0x1750`, `0x1CC10`, or `0xC240`.

**Verdict — `VALUE_NOT_CHECKED`.** The deeper function adds only an exact-value dispatch, not range validation, and out-of-set values succeed as no-ops.

---

## 3. `set:sys` command 3 — handler `0x2F3D0`

### Call path — VERIFIED

- Registration data: `[0xAC130] = 0xA95B8`; `[0xA95B8] = 0x2EA20`.
- Wrapper `0x2EA20` → inner dispatcher `0x2EB30` → handler `0x2F3D0`.
- Handler's settings-impl object is `x21`; final vtable is **`0xA86E8`** (`[0xAC118] = 0xA86D8`, plus `0x10`).
- Handler setup:
  - `0x2F3E4  mov w8,#0x100`
  - `0x2F3F0  stp xzr,x8,[sp,#0x10]` — initializes `{ptr = 0, size = 0x100}`

Framework call:

- `0x2F428  ldr x8,[x20]`
- `0x2F42C  add x1,sp,#0x10`
- `0x2F430  mov x0,x20`
- `0x2F434  ldr x8,[x8,#0x10]` — request-object slot `+0x10`
- `0x2F438  blr x8`

Settings call:

- `0x2F440  ldr x8,[x21]`
- `0x2F444  mov x0,x21`
- `0x2F448  ldr x1,[sp,#0x10]` — **the value passed to the settings impl**
- `0x2F44C  ldr x8,[x8,#0x38]` — vtable slot `+0x38` → **`0x26C10`**
- `0x2F450  blr x8`

`0x26C10` is:

- `0x26C10  mov x0,x1`
- `0x26C14  mov w1,#1`
- `0x26C18  b 0x280F0`

So `0x280F0` receives `x0 = [sp+0x10]` and constant `w1 = 1`.

### Comparisons in `0x280F0` — VERIFIED

- `0x2810C  cbz x0,0x28280` → `0x28280–0x28298` returns **`0x8EA69`**.
- `0x28138  cmp w20,#1`
- `0x2813C  b.ne 0x28228` — not taken here because `w1` is forced to `1` by `0x26C14`.
- `0x28120  tbz w8,#0,0x2815C` — tests a global initialization flag at `0x21C308`, not the client value.
- `0x28134  bl 0x71270` — copies `0x100` bytes from global `0x21C390` to the pointer in `x19 = x0`.
- `0x28144  strb wzr,[x19,#5]`.

The flag-clear path at `0x2815C` performs global initialization and includes an internal compare `0x28178 cmp x3,#0x80`, but `x3` is loaded from a stack result after an internal call, not from the client value or `x0` contents.

There is no comparison on the numeric value or pointed-to contents of `x0` other than the null test. No `x0`-derived array index exists; all writes are fixed offsets or a fixed `0x100`-byte copy at the base pointer.

### Pointer provenance and uncertainty — INFERRED / UNKNOWN

- **VERIFIED:** `[sp+0x10]` is written by the unresolved virtual method at `objB.vtable+0x10`, not loaded directly from the payload bytes.
- **INFERRED:** It is a pointer or base address for a buffer/object; `0x280F0` treats it as a destination base and never reads it as an integer.
- **UNKNOWN:** Whether the client can directly influence this pointer; whether `objB.vtable+0x10` guarantees a writable `0x100`-byte region; the concrete C++ type and semantics of `objB`.
- If `x0` is attacker-controlled and non-null but invalid or smaller than `0x100`, `0x280F0` has no capacity check before the `0x100`-byte write. This is a valid static concern, but runtime exploitability is **UNKNOWN** without resolving the framework method.

**Verdict — `VALUE_NOT_CHECKED`.** The callee performs only a null check, not a range or capacity check.

---

## Counter-evidence against the Phase 6 report and missing artifacts

### VERIFIED corrections to the Phase 6 report

1. **`set:cal` cmd 0:** The report's "initial setting key value read from client IPC buffer" does not exist. The getter call at `0x2A3B4` has `x1 = stack_output_buffer`; it receives no client value. The first client-payload fetch is after the getter, at `0x2A3EC–0x2A3F0`.
2. **`set:cal` `cmn x9,#7`:** This is not an upper-bound check. It rejects lengths `0x10–0x15` with `0x1D00A`; after the separate `>=0x10` check, the final accepted length domain is `≥0x16`, with no upper bound.
3. **`set:fd` `0x2D554`:** The correct sequence is `0x2D54C ldr x8,[x20]`, `0x2D550 ldr w1,[x9]`, `0x2D554 ldr x8,[x8,#0x40]`, `0x2D558 blr x8`. The virtual call is on the settings-impl object `x20`.
4. **`set:fd` deeper function:** The value is not merely "passed directly" without any analysis; it reaches `0x9E30`. However, `0x9E30` still performs no range validation: only exact checks for `0`, `4`, and `1`, with every other value returning `0` via `0x9A48`.
5. **`set:sys` cmd 3:** `[sp+0x10]` is not proven to be the setting value itself. It is the first qword returned into descriptor `{0,0x100}` by the framework's `vtable+0x10` method. The handler never reads `[sp+0x18]` afterwards; it passes only the pointer to the impl. The claim that the client supplies a scalar setting here is **UNKNOWN/unsupported** by the reviewed instructions.

### Missing artifacts / remaining unknowns

- No debug symbols, RTTI/type information, or decompilation were available; the concrete classes and semantics of the request object (`objB`) and its methods `+0`, `+0x10`, `+0x28`, `+0x30`, `+0x48` are **UNKNOWN**.
- No runtime trace was available to determine whether `objB.vtable+0x10` allocates or guarantees a `0x100`-byte region, or whether an invalid non-null pointer in `set:sys` is reachable.
- The helper initializers behind `set:fd` (`0x1750`, `0x1CC10`, `0xC240`) have global side effects, but these do not consume the client value; their internal runtime outcomes are not relevant to value-range checking.

---

## Five-sentence plain-language summary

The audited settings binary is the 23.6.0 firmware `set` module, and all three handlers trace into internal methods that fail to range-check what the Phase 6 report said was client input. In `set:cal` command 0, no client value even reaches the internal getter; the handler passes only a stack buffer for the getter to fill, and the length test actually accepts every size from `0x16` upward. In `set:fd` command 11 (corrected; was listed as 9), the client's 32-bit integer does reach the internal function, but that function only special-cases the values 0, 1, and 4 and returns success for everything else, with no bounds check or indexing. In `set:sys` command 3, the value passed to the internal function comes from an unresolved framework method, may be a buffer pointer, and is only null-checked before receiving a fixed `0x100`-byte write. All three paths are therefore **`VALUE_NOT_CHECKED`**, though the `set:cal` and `set:sys` claims in the earlier report overstate what client data actually reaches the callee.
