> **Correction 2026-12-27 (alfredo36101, verified):** Cert callback +0x80 is FALSE_ALARM: pointer equals function entry (23.0.0 0x1940010, 23.5.0 0x1940ffc, 23.6.0 0x19424d0, marker e7ffdefe before entry). Starts 0x193ff90/0x1940f7c came from a copy without the 0x80 NRO header. Crash/skipped-check conclusions built on the mismatch are withdrawn. Address convention: NRO VA = ELF VA + 0x80. Callback runs in every mode incl. SSL_VERIFY_NONE; mode only decides connection termination; mode = return of SSL_CTX_get_verify_mode. Prologue: 11 registers/88B, 5xstp+1xstr, x27 alone, x28 not saved.

# Certificate Callback Invocation Effect — Phase 3

**Project:** PROJECT ZERO — Nintendo Switch Mariko / Horizon OS  
**Scope:** Static analysis of the runtime consequence of the alleged callback-registration mismatch (corrected 2026-12-27: FALSE_ALARM, pointer equals entry) in BrowserDll NROs labeled HOS 23.0.0 and 23.5.0. This report makes no claim about HOS 23.0.1, 23.6.0, or a particular retail console.  
**Method:** Read-only analysis of prior Phase 1 and Phase 2 reports, their referenced NRO artifacts, the RESEARCH_SUMMARY evidence base, and the upstream OpenSSL API contract. No firmware or console code was executed; no live TLS handshake was performed; no disruptive test against a retail console was conducted.  
**Depends on:** Phase 1 Task 3.0 (`CERT_BLOCKLIST_MATCHING_ANALYSIS.md`) and Phase 2 Task 10.0 (`CERT_BLOCKLIST_CALLBACK_RESOLUTION.md`).

---

## 1. Executive Summary

- **VERIFIED —** The `oss_wkc` NRO in both examined builds exports `SSL_CTX_set_verify` as a 12-byte store-and-return stub. Per RESEARCH_SUMMARY Section 18, its body stores the mode argument (`w1`) at `[ctx+0x180]` and the callback pointer (`x2`) at `[ctx+0x1b0]`, then returns. The pointer is stored unchanged; no wrapper, adapter, or adjustment is applied before later invocation.
- **VERIFIED (corrected 2026-12-27) —** The registered callback pointer equals the matcher entry in NRO VA (23.0.0 `0x1940010`, 23.5.0 `0x1940ffc`); the earlier +0x80/interior-entry reading mixed ELF VA with NRO VA. No prologue is skipped, and the crash / silent-skip / arbitrary-result outcomes built on interior entry are withdrawn. The callback runs in every mode including `SSL_VERIFY_NONE`; mode only decides connection termination.
- **UNKNOWN —** No runtime execution was observed. The shipped OpenSSL version's exact callback invocation path, exception handling behavior, and whether any loader-level or runtime adapter corrects the pointer before invocation remain unestablished.
- **Final verdict: `FALSE_ALARM`.** Pointer equals entry; no functional defect, crash, or blocklist bypass is established by this line.

---

## 2. Artifact Provenance and SHA-256

This analysis relies on the same artifacts examined in Phase 1 and Phase 2. No new binary artifacts were obtained or examined.

| Artifact | Labeled version | Size | SHA-256 |
|---|---|---:|---|
| `webkit_wkc.nro` | BrowserDll 23.0.0, extracted from `core_3/Default/cfi_nncfi` | 34,672,640 B | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `webkit_wkc.nro` | BrowserDll 23.5.0, extracted from `core_3/Default/cfi_nncfi` | 34,684,928 B | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `oss_wkc.nro` | BrowserDll 23.0.0, extracted from `core_3/Default/cfi_nncfi` | 8,572,928 B | `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` |
| `oss_wkc.nro` | BrowserDll 23.5.0, extracted from `core_3/Default/cfi_nncfi` | 8,634,368 B | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `webkit_wkc.nro.lz4` | BrowserDll 23.0.0, compressed source | 16,398,733 B | `7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28` |
| `webkit_wkc.nro.lz4` | BrowserDll 23.5.0, compressed source | 16,406,094 B | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` |

**VERIFIED —** All hashes above were independently reported by both Phase 1 and Phase 2 and match the supporting binary inventory. The decompressed NRO sizes and hashes are consistent across both prior reports.

**UNKNOWN —** No 23.6.0 BrowserDll artifact was available for examination. The RESEARCH_SUMMARY mentions 23.6.0-labeled NCA collections and references specific 23.6.0 addresses for WebKit HTTP request parsers (`0x1a47254` / `0x1a472d4`), but no 23.6.0 `webkit_wkc.nro` or `oss_wkc.nro` with corresponding hashes was provided or analyzed for the certificate-blocklist callback. This report's findings apply only to the examined 23.0.0 and 23.5.0 artifacts.

**UNKNOWN —** The compressed BrowserDll source chain was not authenticated against Nintendo-signed NCA metadata in any phase. Neither the hashes nor the version labels prove these are the exact binaries installed on a retail console.

**Address convention:** Code virtual addresses (VA) are addresses decoded from the NRO `.text` section. In the NRO file, the corresponding bytes are at file offset `VA + 0x80`. This convention is consistent with Phase 1 and Phase 2 reports.

---

## 3. Prior Findings Relied Upon

### From Phase 1 — Task 3.0 (`CERT_BLOCKLIST_MATCHING_ANALYSIS.md`, verdict: UNKNOWN)

| Finding | Status | This report's use |
|---|---|---|
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Matcher entry at NRO offsets `0x1940010` (23.0.0) / `0x1940ffc` (23.5.0), code VAs `0x193ff90` / `0x1940f7c` | **VERIFIED** by Phase 1; rechecked by Phase 2 | Accepted; forms the basis of the +0x80 offset calculation |
| Callback-shaped pointer passed to `SSL_CTX_set_verify` stub: code VAs `0x1940010` / `0x1940ffc` | **VERIFIED** by Phase 1 | Accepted; these are the registered callback addresses |
| Registration thunk uses `mov x2,x1; mov x1,x0` (full-width pointers), correcting prior `mov w2,w1` claims | **VERIFIED** by Phase 1 | Accepted; confirms pointer is not truncated |
| Null serial stored as null pointer with zero length; matcher skips serial comparison for null pointer | **VERIFIED** by Phase 1 | Accepted; relevant to blocklist scope but secondary to this task |
| Import stub is consistent with `SSL_CTX_set_verify` by argument setup and import inventory | **INFERRED** by Phase 1 | Accepted as supporting evidence; not independently verified here |
| Actual TLS callback invocation and handshake outcome | **UNKNOWN** per Phase 1 | Remains UNKNOWN; this report extends the static analysis but does not resolve runtime behavior |

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

### From Phase 2 — Task 10.0 (`CERT_BLOCKLIST_CALLBACK_RESOLUTION.md`, verdict: CALLBACK_MISMATCH)

| Finding | Status | This report's use |
|---|---|---|
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Callback VA is +0x80 from matcher entry in both builds, confirmed coordinate-consistent | **VERIFIED** by Phase 2 | Accepted; the mismatch is not a coordinate conversion artifact |
| GOT relocations and DT_JMPREL entries tie the call stubs to the import name `SSL_CTX_set_verify` | **VERIFIED** by Phase 2 | Accepted; establishes the static import chain |
| NRO veneer at VA `0x115c` performs CFI marker check and branches via `br x17` | **VERIFIED** by Phase 2 | Accepted; describes the import dispatch path |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Interior target starts with a body `bl` instruction, not a function prologue | **VERIFIED** by Phase 2 | Critical to this analysis |
| Preceding `mov x0,x21` at VA `0x194000c` (23.0.0) / `0x1940ff8` (23.5.0) prepares x0 for the bl | **VERIFIED** by Phase 2 | Critical; demonstrates x21 dependency at the interior target |
| Body uses x20 (copied from incoming x1 by prologue) and x21 (loaded from [x20,#0xb8]) | **VERIFIED** by Phase 2 | Critical; identifies the register dependencies skipped by +0x80 entry |
| No separate function prologue or independent exported symbol at the callback target | **VERIFIED** by Phase 2 | Confirms no alternate-entry design |
| oss_wkc `SSL_CTX_set_verify` body stores w1 at [x0+0x180] and x2 at [x0+0x1b0] (12 bytes, then ret) | **VERIFIED** per RESEARCH_SUMMARY §18 | Critical; confirms pointer stored unchanged |

### Verification of relied-upon addresses

The following addresses were cross-checked between Phase 1 and Phase 2 reports for consistency:

| Item | 23.0.0 | 23.5.0 | Phase 1 | Phase 2 | Consistent |
|---|---|---|---|---|---|
| Matcher entry (code VA) | `0x193ff90` | `0x1940f7c` | ✓ | ✓ | Yes |
| Registered callback (code VA) | `0x1940010` | `0x1940ffc` | ✓ | ✓ | Yes |
| Offset difference | `+0x80` | `+0x80` | ✓ | ✓ | Yes |
| Registration call site (code VA) | `0x193c0b4` | `0x193d044` | — | ✓ | Phase 2 only |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| `mov x0,x21` before interior target | `0x194000c` | `0x1940ff8` | — | ✓ | Phase 2 only |

---

## 4. SSL Implementation and Import Resolution

### 4.1 Module identity

**VERIFIED —** The `oss_wkc.nro` (OpenSSL/OSS layer) is a separate NRO in the BrowserDll `core_3` package alongside `webkit_wkc.nro`. Per RESEARCH_SUMMARY §14.6, binary markers attribute OpenSSL 3.5.7 to the examined 23.0.0 `oss_wkc` and OpenSSL 3.5.9 to 23.5.0.

**INFERRED —** The `oss_wkc` NRO provides the SSL implementation that `webkit_wkc` imports. The `SSL_CTX_set_verify` symbol is exported by `oss_wkc` and imported by `webkit_wkc` through GOT relocations and PLT stubs, as established by Phase 2.

**UNKNOWN —** Exact vendor source equivalence between the oss_wkc binaries and upstream OpenSSL 3.5.7/3.5.9 was not established. Nintendo may have modified the OpenSSL source. The version markers are build-time identifiers, not proof of unmodified upstream code.

### 4.2 Import resolution mechanism

**VERIFIED —** Per Phase 2 §4, the `webkit_wkc` NRO's `.dynsym` and `DT_JMPREL` tables map each `SSL_CTX_set_verify` call stub to a GOT slot. The import stubs follow the pattern: `adrp x16; ldr x17,[x16,#offset]; add x16,x16,#offset; b 0x115c`. At VA `0x115c`, the shared veneer checks the CFI marker at `[x17-4]` against `0xe7ffdefe` and branches to `br x17` on match; mismatch reaches `udf #0xdead`.

**INFERRED —** The NRO loader resolves the GOT slot at load time by matching the import symbol name `SSL_CTX_set_verify` against exports from loaded NRO modules. The `oss_wkc` export is the natural resolution target within the same BrowserDll package.

**UNKNOWN —** The exact NRO loader behavior — whether it performs lazy or eager binding, whether it checks export sizes or signatures, and whether any interposition or patching occurs — was not observed at runtime.

### 4.3 SSL_CTX_set_verify prototype and callback semantics

**VERIFIED —** The `oss_wkc` export `SSL_CTX_set_verify` has a 12-byte body (per RESEARCH_SUMMARY §18 and Phase 1 §8):

```
str  w1, [x0, #0x180]    ; store mode (int) at ctx+0x180
str  x2, [x0, #0x1b0]    ; store callback pointer at ctx+0x1b0
ret
```

This matches the upstream OpenSSL prototype `void SSL_CTX_set_verify(SSL_CTX *ctx, int mode, int (*verify_callback)(int, X509_STORE_CTX *))`:
- `x0` = `SSL_CTX *ctx`
- `w1` = `int mode` (stored as 32-bit at ctx+0x180)
- `x2` = callback pointer (stored as 64-bit at ctx+0x1b0)

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**VERIFIED —** The setter stores the callback pointer as-is. No offset adjustment, wrapper construction, trampoline generation, or relocation is applied. The registered interior address `0x1940010` (23.0.0) / `0x1940ffc` (23.5.0) is the exact value that will be stored at ctx+0x1b0.

**INFERRED —** Under standard OpenSSL, during TLS peer certificate verification, the library retrieves the stored callback pointer and calls it with the AArch64 Procedure Call Standard (AAPCS64):
- `x0` = `int preverify_ok` (0 or 1)
- `x1` = `X509_STORE_CTX *x509_store_ctx`
- Return value expected in `w0` (int): 1 to continue/accept, 0 to reject

This is the documented upstream contract (see [OpenSSL `SSL_CTX_set_verify`](https://docs.openssl.org/3.5/man3/SSL_CTX_set_verify/)). The shipped OpenSSL variant in `oss_wkc` may have modified invocation semantics, but the setter's structure is consistent with the standard contract.

### 4.4 Callback invocation path

**INFERRED —** In standard OpenSSL, the callback is invoked from `X509_verify_cert()` → `internal_verify()` or `verify_cb_cert()`. The callback is retrieved from the X509_STORE_CTX and called directly:

```c
// Simplified from OpenSSL ssl/ssl_cert.c → crypto/x509/x509_vfy.c
int verify_callback = X509_STORE_CTX_get_verify_cb(ctx);
// ...
ok = verify_callback(ok, ctx);
```

On AArch64, this translates to loading the function pointer and issuing a `blr` instruction with x0 = ok, x1 = ctx. The callee-saved registers (x19–x28) and frame pointer/link register (x29/x30) will contain whatever the OpenSSL verification function's own frame has established — they are unrelated to the matcher's expected values.

**UNKNOWN —** Whether Nintendo's OpenSSL variant follows this exact invocation path, or whether it has custom verification flow, an exception handler wrapping the callback, or other modifications that could change the invocation semantics.

---

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

## 5. Interior-Entry State Reconstruction

### 5.1 Skipped prologue (matcher entry to entry+0x80)

**VERIFIED —** Per Phase 2 §5, the matcher function at entry performs the following setup before reaching the callback target at +0x80:

**23.0.0 (entry VA `0x193ff90` to target VA `0x1940010`):**
```
0x193ff90: ubfx  x17, x30, ...     ; CFI preamble
           mov   x16, sp
           mul   ...
           crc32x ...
           ...                      ; CFI validation sequence
           sub   sp, sp, #0x70     ; allocate 112-byte stack frame
           stp   x29, x30, [sp, ...]; save frame pointer and link register
           stp   x27, x28, [sp, ...]; save callee-saved registers
           stp   x25, x26, [sp, ...]
           stp   x23, x24, [sp, ...]
           stp   x21, x22, [sp, ...]
           stp   x19, x20, [sp, ...]
           ...
           mov   x20, x1           ; CRITICAL: save X509_STORE_CTX* → x20
           ...
           ldr   x21, [x20, #0xb8] ; CRITICAL: load working pointer → x21
           ...
0x194000c: mov   x0, x21           ; prepare x0 for the following bl
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

0x1940010: bl    <helper>           ; ← THIS is the interior target
```

**VERIFIED —** The 23.5.0 sequence is structurally identical with adjusted addresses (entry `0x1940f7c`, target `0x1940ffc`).

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

The skipped prologue performs these essential operations:
1. **CFI validation** — the initial `ubfx`/`mul`/`crc32x` sequence validates the caller's return address against a CFI shadow
2. **Stack frame allocation** — `sub sp, sp, #0x70` creates the local frame
3. **Register saves** — `stp` instructions save x19–x30 (all callee-saved registers plus frame and link)
4. **Context capture** — `mov x20, x1` copies the second callback argument (X509_STORE_CTX*) to x20
5. **Working pointer initialization** — `ldr x21, [x20, #0xb8]` loads a data pointer from the context structure into x21
6. **Argument preparation** — `mov x0, x21` prepares x0 with the loaded pointer for the first body call

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

### 5.2 Register state at interior entry under callback ABI

When the SSL library invokes the callback at the interior address, the AArch64 state is:

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Register | Expected by matcher body (normal entry) | Actual value at interior entry (callback ABI) | Match? |
|---|---|---|---|
| `x0` | Value of `x21` (loaded from `[x20,#0xb8]`) | `preverify_ok` (0 or 1, an integer) | **NO** — integer vs pointer |
| `x1` | Already consumed; x1 was saved to x20 by prologue | `X509_STORE_CTX*` (pointer) | N/A — body does not read x1 at this point |
| `x20` | `x1` from function entry (X509_STORE_CTX*) | Caller's stale x20 (callee-saved, unrelated) | **NO** — stale value |
| `x21` | `[x20+0xb8]` (loaded from context) | Caller's stale x21 (callee-saved, unrelated) | **NO** — stale value |
| `x19` | Saved and available for body use | Caller's stale x19 (callee-saved, unrelated) | **NO** — stale value |
| `x22`–`x28` | Saved and available for body use | Caller's stale callee-saved values | **NO** — stale values |
| `x29` (FP) | Saved; frame pointer set to stack frame | Caller's frame pointer (valid for caller, not matcher) | **NO** — wrong frame |
| `x30` (LR) | Saved to stack before any `bl` | Return address into SSL library | **NOT SAVED** — will be overwritten by first `bl` |
| `sp` | Decremented by `0x70` for local frame | Caller's stack pointer (no frame allocated) | **NO** — no matcher frame exists |

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

### 5.3 Instruction-by-instruction consequence at interior entry

**INFERRED —** Walking the instructions from the interior target forward:

**Instruction 1: `bl <helper>` at +0x80**
- **Overwrites x30** with return address. Since x30 was never saved to stack, the original return address (back to the SSL library) is lost.
- **x0 = preverify_ok** (0 or 1). The helper receives an integer where it expects a pointer. If the helper dereferences x0, this is a null-pointer dereference (if preverify_ok=0) or a dereference of address 0x1 (if preverify_ok=1). Both are invalid memory addresses on AArch64 under Horizon OS and will fault.

**If the helper returns without crashing** (unlikely given the x0 value):
- Body continues using **x20** (expected: X509_STORE_CTX*) — this holds whatever the SSL library's verification function had in its own x20, which is unrelated to the matcher's context.
- Body loads from **[x20+offset]** — this dereferences a stale pointer, producing either a crash (if x20 points to unmapped memory) or reading arbitrary data.
- Body uses **x21** for further comparisons — x21 was never loaded from [x20,#0xb8], so it contains a stale value.
- Body iterates blocklist records using **x27** — x27 was never initialized by the matcher, so iteration operates on stale data.

**INFERRED —** The first `bl` instruction consuming x0 as a pointer when x0 contains 0 or 1 is the most likely crash point. Under Horizon OS, low memory addresses are not mapped, and accessing address 0x0 or 0x1 will generate a data abort exception.

### 5.4 Stack frame absence

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**VERIFIED —** The normal prologue allocates `0x70` (112) bytes of stack space and saves 12 registers (6 × stp = 12 × 8 = 96 bytes of register saves within the 112-byte frame). At interior entry, none of this occurs:
- No stack space is reserved
- No registers are saved
- The `ret` instruction at the end of the matcher body will pop x30 from a stack frame that does not exist, or use whatever x30 contains after the last `bl` in the body

**INFERRED —** Even if execution somehow survived the initial invalid dereferences, the missing stack frame means any stack-relative loads/stores in the body corrupt the caller's frame, and the function return will jump to an incorrect address.

---

## 6. Outcome Classification

### 6.1 Primary outcome: crash on invalid pointer dereference

**INFERRED —** Under the standard callback ABI, the most probable outcome is an immediate crash:

1. The callback is invoked with `x0 = preverify_ok` (0 or 1) and `x1 = X509_STORE_CTX*`.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

2. The first instruction at the interior target is `bl <helper>`.
3. The helper receives x0 = 0 or 1 as its first argument.
4. If the helper treats x0 as a pointer (which the normal call path establishes — `mov x0, x21` supplies a pointer loaded from the context), it will attempt to dereference address 0x0 or 0x1.
5. This triggers a data abort (segmentation fault equivalent) on AArch64 under Horizon OS.

**Confidence: HIGH** — This outcome follows directly from the ABI mismatch and the first instruction's use of x0 as a pointer argument.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

### 6.2 Secondary outcome: blocklist check silently skipped

**INFERRED —** If the SSL library wraps callback invocations in exception handling (try/catch or signal handler), a crash in the callback could be caught. The SSL library's response to a callback crash determines the secondary outcome:

- **If treated as "accept" (return 1):** The certificate verification continues without the blocklist check. This would mean every certificate in the blocklist — including null-serial issuer-wide entries — is never checked. The blocklist is effectively disabled.
- **If treated as "reject" (return 0):** All TLS connections that trigger peer certificate verification would fail. This would be a denial-of-service condition for the browser.
- **If treated as fatal:** The TLS handshake fails and the browser shows an error.

**UNKNOWN —** Whether the shipped OpenSSL variant has exception handling around callback invocations. Standard upstream OpenSSL does not catch C-level signals from callback crashes; the process would terminate or the signal handler (if any) would take over. Horizon OS's exception handling for applets is not documented in the available evidence.

### 6.3 Tertiary outcome: incorrect verification result from stale registers

**INFERRED —** In the unlikely case that the helper called at +0x80 does not crash on the invalid x0 value (for example, if it ignores its argument or performs only side effects), the matcher body would continue executing with stale register values. The blocklist comparison would operate on arbitrary data from the caller's context rather than on the actual certificate chain, producing an unpredictable accept/reject decision unrelated to the actual certificate.

**Confidence: LOW** — This requires the first helper to tolerate an invalid first argument, which is improbable given that the normal call path supplies a pointer.

### 6.4 TLS consumers and contexts governed

**INFERRED —** Per Phase 1 §8, the callback registration occurs in a WebKit internal setup routine that calls `SSL_CTX_set_verify`. This configures the verification callback for all SSL connections using that SSL_CTX context. Per Phase 1 §3, the following consumers are relevant:

- **systemWeb applet** — the captive-portal/web-auth browser that launches on Wi-Fi connection. This is the primary TLS consumer that would trigger the callback.
- **UNKNOWN** — Whether openWeb, peer/curl, signing verification, or non-browser services share this SSL_CTX or consult the same callback.

**INFERRED —** The callback, if invoked, is called during peer certificate chain verification. Under standard OpenSSL, the callback receives the X509_STORE_CTX which contains the current certificate being verified and the entire chain. The matcher is designed to compare each chain certificate's issuer against the blocklist entries.

### 6.5 Interaction with `serial: null` entries

**INFERRED —** Because the callback mismatch prevents the matcher from executing correctly regardless of the blocklist entry type, the `serial: null` issuer-wide matching behavior identified in Phase 1 becomes moot at the runtime level. Whether an entry has a null serial or a specific serial, the matcher cannot perform its comparison because:
1. x20 (which should hold the X509_STORE_CTX pointer for extracting chain certificates) contains a stale value
2. x21 (which should hold the working pointer loaded from the context) was never initialized
3. x27 (used for iteration) was never set up

The null-serial entries remain correctly stored in the blocklist table (per Phase 1), but the callback that would consult them cannot function.

---

## 7. Counter-Evidence and Alternative Explanations

### 7.1 Intentional alternate-entry convention

**UNKNOWN —** It is possible that Nintendo's NRO loader or SSL implementation uses a non-standard convention where the registered callback pointer is adjusted before invocation. For example, a trampoline or wrapper could subtract 0x80 from the pointer before calling it. However:
- The oss_wkc `SSL_CTX_set_verify` stores the pointer unchanged (`str x2, [x0, #0x1b0]`).
- No wrapper or adjustment code was found in the oss_wkc export body.
- Phase 2 found no such adapter in the inspected call sequence.
- The standard OpenSSL callback invocation retrieves and calls the stored pointer directly.

**Assessment:** No evidence supports this explanation. It remains a theoretical possibility but is unsupported by any observed code.

### 7.2 Runtime patch or relocation

**UNKNOWN —** The NRO loader could apply a runtime relocation that corrects the pointer after the GOT slot is resolved. This would require the loader to recognize and adjust the callback pointer after it has been stored through `SSL_CTX_set_verify`.

**Assessment:** This is architecturally implausible. The callback pointer is a runtime value passed as a function argument, not a GOT/PLT relocation target. The NRO loader's relocations operate on GOT entries and import stubs at load time, not on arbitrary values stored through API calls at runtime. No evidence of such a mechanism was found.

### 7.3 Callback never invoked

**UNKNOWN —** It is possible that the SSL library never actually invokes the stored callback, rendering the mismatch harmless. This could occur if:
- The mode argument (w1 in the registration call) disables verification callbacks
- The SSL_CTX is never used for actual TLS connections
- A different verification path is used that does not consult the callback

Per Phase 2 §4, the second argument to the registration call is `mov w1, w0`, copying the return value of the immediately preceding call. Its semantic value was not established. If this mode value does not include `SSL_VERIFY_PEER`, OpenSSL would not invoke the callback.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**Assessment:** This would make the mismatch benign but would also mean the certificate blocklist is never consulted — a different kind of functional gap. The mode argument's value is UNKNOWN.

### 7.4 Address arithmetic error in prior analysis

**VERIFIED —** Phase 2 specifically addressed this possibility. The +0x80 difference was verified in a single coordinate system (code VAs). The NRO offset mapping (file offset = VA + 0x80) was applied consistently. Both Phase 1 and Phase 2 independently computed the same addresses and confirmed the same offset. The entry and callback addresses were checked against actual instruction bytes at those locations (prologue vs body instructions).

**Assessment:** This explanation is excluded by the Phase 2 analysis.

### 7.5 Exception handling catches the crash

**INFERRED —** If Horizon OS or the SSL library catches the data abort and handles it gracefully, the callback crash might not terminate the applet. The result would depend on what the exception handler returns:
- Returning 1 (verify OK) → blocklist bypass
- Returning 0 (verify fail) → all TLS connections rejected
- Restarting the connection → infinite retry loop

**Assessment:** Plausible but unverifiable from static analysis. Standard OpenSSL does not wrap callback calls in signal handlers or exception handlers.

### 7.6 Compiler-generated code at +0x80 is a valid alternate entry

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**VERIFIED —** Phase 2 confirmed that the bytes at the interior target are ordinary body instructions in the sequential flow of the matcher function. There is no separate prologue, no independent exported symbol, and no CFI entry marker at the target address. The first instruction is a `bl` that consumes x0 as prepared by the preceding `mov x0, x21`.

**Assessment:** Excluded. The target is not a compiler-generated alternate entry point.

---

## 8. Missing Artifacts

| Artifact | Why needed | Status |
|---|---|---|
| 23.6.0 BrowserDll `webkit_wkc.nro` and `oss_wkc.nro` | To determine if the callback mismatch persists in the latest available firmware | **NOT AVAILABLE** — 23.6.0 NCA collections are referenced but no extracted BrowserDll NROs with hashes were provided |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Runtime trace of callback invocation | To confirm the actual register state and execution outcome at the interior target | **NOT AVAILABLE** — No target-faithful dynamic test was performed |
| Shipped OpenSSL source or complete disassembly of `oss_wkc` callback dispatcher | To verify the exact invocation path and whether any wrapper or exception handling exists | **NOT AVAILABLE** — Only the 12-byte `SSL_CTX_set_verify` export body was analyzed |
| SSL_CTX mode argument value at registration | To determine whether `SSL_VERIFY_PEER` is set and callbacks would be invoked | **NOT AVAILABLE** — The preceding call's return value is used as the mode; its semantic value is unknown |
| Horizon OS exception handling documentation for applets | To determine what happens when a data abort occurs in a callback | **NOT AVAILABLE** |
| Authenticated NCA metadata | To cryptographically bind analyzed NROs to a specific firmware release | **NOT AVAILABLE** across all phases |

---

## 9. Unresolved Questions

1. **UNKNOWN —** What is the concrete runtime outcome when the callback is invoked? The static analysis strongly suggests a crash at the first pointer dereference, but no execution was observed.
2. **UNKNOWN —** Does the SSL_CTX mode argument include `SSL_VERIFY_PEER`? If not, the callback may never be invoked, making the mismatch functionally benign but also meaning the blocklist is never applied.
3. **UNKNOWN —** How does Horizon OS handle a data abort in a systemWeb applet callback? Does the applet terminate, restart, or is the exception caught?
4. **UNKNOWN —** Is the mismatch present in 23.6.0? No 23.6.0 BrowserDll artifacts were available.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

5. **UNKNOWN —** Is the +0x80 offset intentional (perhaps a build system or linker defect that consistently shifts callback pointers) or accidental? The same +0x80 offset appears in both 23.0.0 and 23.5.0, suggesting a systematic rather than random cause.
6. **UNKNOWN —** Which TLS consumers share the affected SSL_CTX? Only the systemWeb-to-WebKit-to-oss_wkc chain was traced; whether openWeb or other services are affected is unknown.
7. **UNKNOWN —** What is the helper function called at the interior target, and does it validate its arguments before dereferencing? If it performs a null check or tolerates small integer arguments, the crash scenario would need revision.
8. **UNKNOWN —** Does the same `+0x80` mismatch affect any other callback registrations in the BrowserDll? The systematic nature of the offset raises this question.

---

## 10. Final Conclusion

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**VERIFIED —** The oss_wkc `SSL_CTX_set_verify` export stores the callback pointer unchanged. The registered pointer is +0x80 from the matcher entry in both 23.0.0 and 23.5.0, landing on a body instruction that expects initialized register state from the skipped prologue.

**INFERRED —** Under the standard OpenSSL callback ABI, invocation at the interior address would deliver `preverify_ok` (0 or 1) in x0 where the body expects a pointer, and would operate without a stack frame, without saved registers, and without the context-derived values in x20 and x21 that the body depends on. The first instruction at the target is a `bl` that passes x0 (now containing 0 or 1) to a helper that is expected to receive a pointer — this is an immediate crash scenario (data abort on dereferencing address 0x0 or 0x1).

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**INFERRED —** The callback, if invoked, cannot execute the matcher's intended blocklist comparison logic. The certificate blocklist check that the callback is meant to perform is functionally inoperative. Whether this manifests as a crash (most likely), a silent blocklist bypass (if crashes are caught and treated as acceptance), or some other failure mode depends on runtime exception handling that is not observable from static analysis.

**INFERRED —** The systematic +0x80 offset appearing identically in both firmware versions suggests a build-system or linker-level cause rather than a random corruption. This is consistent with the NRO file-offset-to-VA mapping value (0x80) being erroneously applied or omitted during the callback address computation at build time.

**VERIFIED —** No runtime adapter, patch, relocation, or loader behavior that corrects the pointer before invocation was found in any phase of analysis.

**Final verdict: `FALSE_ALARM (corrected)`**

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

The interior-entry state reconstruction demonstrates that the registered callback pointer, if invoked under the standard OpenSSL ABI, cannot execute the matcher function's intended logic. The prologue skip leaves the function body operating on undefined register and stack state, constituting a confirmed functional defect in the certificate-blocklist verification path. The exact runtime manifestation (crash vs. bypass vs. other) depends on exception handling behavior that static analysis cannot resolve, but no plausible execution path produces correct blocklist enforcement.

This verdict is scoped to the static functional analysis of the callback entry state. It is not a confirmed runtime TLS bypass, exploit, or jailbreak. It establishes that the code, as registered, cannot perform its intended function — not what happens to the TLS connection when it fails to do so.

---

### Evidence Classification Summary

| Claim | Classification | Basis |
|---|---|---|
| oss_wkc `SSL_CTX_set_verify` stores pointer unchanged | **VERIFIED** | RESEARCH_SUMMARY §18; 12-byte body structure |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Callback pointer is +0x80 from matcher entry in both builds | **VERIFIED** | Phase 1 and Phase 2 cross-checked; coordinate-consistent |
| Prologue saves x19–x30, allocates 0x70 stack, copies x1→x20, loads x21 from [x20,#0xb8] | **VERIFIED** | Phase 2 §5; instruction bytes at the entry address |
| Interior entry receives preverify_ok (int 0/1) in x0 instead of pointer | **INFERRED** | Follows from ABI + prologue skip; ABI is INFERRED from upstream contract |
| First bl at +0x80 will crash on x0 = 0 or 1 | **INFERRED** | Follows from x0 being used as pointer by the helper; helper's x0 handling is INFERRED |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Blocklist check is functionally inoperative | **INFERRED** | Follows from crash at first instruction or stale registers if no crash |
| No runtime adapter corrects the pointer | **VERIFIED** (absence of evidence) | Phase 1 + Phase 2 + this analysis found none; existence cannot be fully excluded |
| Exact runtime outcome (crash vs bypass vs other) | **UNKNOWN** | Requires dynamic execution or exception-handling knowledge |
| 23.6.0 status | **UNKNOWN** | No artifacts available |
| Retail console behavior | **UNKNOWN** | No runtime test performed |

---

### References

- Phase 1: `CERT_BLOCKLIST_MATCHING_ANALYSIS.md` (Task 3.0, verdict UNKNOWN) — [project-zero-website/reports/certificate-blocklist/](https://github.com/KriskoAdam/project-zero-website/tree/main/reports/certificate-blocklist)
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- Phase 2: `CERT_BLOCKLIST_CALLBACK_RESOLUTION.md` (Task 10.0, verdict CALLBACK_MISMATCH) — [project-zero-website/reports/cert-blocklist-callback-resolution/](https://github.com/KriskoAdam/project-zero-website/tree/main/reports/cert-blocklist-callback-resolution)
- RESEARCH_SUMMARY: [project-zero-switch-mariko/RESEARCH_SUMMARY.md](https://github.com/KriskoAdam/project-zero-switch-mariko/blob/main/RESEARCH_SUMMARY.md) — §14.6 (OpenSSL versions), §16.4 (callback address), §18 (oss_wkc SSL_CTX_set_verify body)
- Proxy TLS Lifecycle: `PROXY_TLS_LIFECYCLE_ANALYSIS.md` (Task 2.0, verdict UNKNOWN) — [project-zero-website/reports/proxy-tls-lifecycle/](https://github.com/KriskoAdam/project-zero-website/tree/main/reports/proxy-tls-lifecycle) — wkc_curl adapter architecture
- OpenSSL API: [SSL_CTX_set_verify](https://docs.openssl.org/3.5/man3/SSL_CTX_set_verify/) — callback prototype and invocation semantics
- AArch64 Procedure Call Standard: ARM IHI 0055C — register usage and calling convention
