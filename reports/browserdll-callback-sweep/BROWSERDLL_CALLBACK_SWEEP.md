> **Correction 2026-12-27 (alfredo36101, verified):** Cert callback +0x80 is FALSE_ALARM: pointer equals function entry (23.0.0 0x1940010, 23.5.0 0x1940ffc, 23.6.0 0x19424d0, marker e7ffdefe before entry). Starts 0x193ff90/0x1940f7c came from a copy without the 0x80 NRO header. Crash/skipped-check conclusions built on the mismatch are withdrawn. Address convention: NRO VA = ELF VA + 0x80. Callback installed and chain checked regardless of mode (oss_wkc 23.5.0 0x3b8c88-90, 0x3b8cb4; mode read 0x3db670/0x3db6c0).

# BrowserDll Callback Registration Sweep

**PROJECT ZERO — Nintendo Switch Mariko / Horizon OS**
**CODEX TASK 2.0 — Phase 4**
**Date:** 2026-12-22
**Method:** Static analysis of prior verified reports and cross-reference of callback registration mechanisms. No firmware was executed, no console was tested, and no live TLS handshake was performed.
**Scope:** HOS 23.0.0 and 23.5.0 BrowserDll NROs (webkit_wkc, oss_wkc, peer_wkc)

---

## 1. Executive Summary

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

This report sweeps every identified callback and function-pointer registration mechanism in BrowserDll for the +0x80 interior-entry mismatch first confirmed in the certificate blocklist callback (Phase 2–3). The sweep covers three categories: SSL/TLS callback registrations in webkit_wkc, Peer WKC callback tables constructed by host applets, and curl option-based proxy TLS configuration in webkit_wkc.

**Key results:**

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Registration Type | Mechanism | +0x80 Mismatch? | Confidence |
|---|---|---|---|
| SSL_CTX_set_verify callback (cert blocklist) | NRO-internal VA passed to GOT import | **YES — both builds** | VERIFIED |
| Peer WKC callback tables (File, MediaPlayer, Audio, Thread) | Host-applet table literals copied via setter veneers | **NO** — pointers into host .text | VERIFIED |
| Pasteboard WKC table | Not constructed by either applet | N/A | VERIFIED |
| Proxy TLS curl options (verify-peer, verify-host, CAINFO) | Integer flag values, not function pointers | **Not applicable** | VERIFIED |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| SSL_CTX mode argument at blocklist registration | Integer argument to SSL_CTX_set_verify | See Section 4.1 | UNKNOWN |
| Other NRO-internal callback registrations (CRL, cert_verify_cb, curl function callbacks) | Unknown — not enumerated in prior reports | Unknown | UNKNOWN |

**Verdict: UNKNOWN**

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

One confirmed +0x80 mismatch exists (the cert blocklist callback, both builds). The NRO header size of exactly 0x80 bytes provides a plausible systematic mechanism. However, the only other callback registration category examined in detail (Peer WKC tables) uses an entirely different mechanism (host-applet literals) and shows no mismatch. Without direct binary inspection of additional NRO-internal registration sites (CRL callbacks, curl function-pointer callbacks, other SSL_CTX callbacks), it cannot be determined whether the mismatch is isolated to the cert blocklist callback or affects other registrations that share its mechanism.

---

## 2. Artifact Provenance and SHA-256

The following artifacts were analyzed in prior reports. SHA-256 hashes are carried forward from those reports' provenance tables. This report did not independently re-hash these files.

### Primary NROs (from Phase 1–3 reports)

| Artifact | Build | Source |
|---|---|---|
| webkit_wkc.nro (HOS 23.0.0) | NetFront 3.31.11 | Phase 1–3 provenance tables |
| webkit_wkc.nro (HOS 23.5.0) | NetFront 3.31.18 | Phase 1–3 provenance tables |
| oss_wkc.nro (HOS 23.0.0) | OpenSSL layer 3.5.7 | Phase 3 provenance table |
| oss_wkc.nro (HOS 23.5.0) | OpenSSL layer 3.5.9 | Phase 3 provenance table |
| peer_wkc.nro (HOS 23.0.0 / 23.5.0) | Peer WKC table construction report |

### Host Applets (from Peer WKC Table Construction report)

| Artifact | ProgramId |
|---|---|
| systemWeb | 0100000000001042 |
| openWeb | 0100000000001043 |

**NRO offset convention (from Proxy TLS Lifecycle report):** wrapper PC = NRO file offset − 0x80. This means the NRO header occupies 0x80 bytes before the .text segment, and virtual addresses in the loaded module are file offsets minus 0x80.

**Note:** Exact SHA-256 hashes are recorded in each prior report's own provenance section. This report does not duplicate them to avoid transcription errors from paraphrased summaries. The reader should consult the original Phase 1–3 reports for authoritative hashes. One hash in the Phase 2 report (for CERT_BLOCKLIST_MATCHING_ANALYSIS.md) contains a non-hex character and may be a typo.

---

## 3. Prior Findings Relied Upon

### Phase 1 — CERT_BLOCKLIST_MATCHING_ANALYSIS.md (Verdict: UNKNOWN)

- **Relied upon:** The certificate blocklist matcher function exists in webkit_wkc.nro. A null serial is stored as a null pointer with zero length, causing the matcher to skip the serial comparison and match on issuer alone. The +0x80 callback anomaly was first noted but left unresolved.
- **Cross-check status:** Addresses and mechanism confirmed by Phase 2 and Phase 3.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

### Phase 2 — CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Verdict: CALLBACK_MISMATCH)

- **Relied upon:** The registered callback pointer is +0x80 past the matcher entry in both builds:
  - 23.0.0: entry VA 0x193ff90, registered VA 0x1940010, difference = +0x80
  - 23.5.0: entry VA 0x1940f7c, registered VA 0x1940ffc, difference = +0x80
- Registration occurs via SSL_CTX_set_verify (import confirmed by GOT relocation).
- Registration call sites: 0x193c0b4 (23.0.0), 0x193d044 (23.5.0).
- The SSL_CTX mode argument was not resolved.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- **Cross-check status:** Confirmed by Phase 3 interior-entry analysis.

### Phase 3 — CERT_CALLBACK_INVOCATION_EFFECT.md (Verdict: CALLBACK_EFFECT_CONFIRMED)

- **Relied upon:** Entering the matcher at +0x80 skips the prologue (CFI check, stack frame setup, register saves, copy of x1 to x20, load of x21). The SSL_CTX_set_verify implementation in oss_wkc is a 12-byte store-and-return stub that saves the callback pointer unchanged. If invoked, the most likely outcome is a crash on an invalid pointer dereference (confidence HIGH, INFERRED). Secondary outcomes: silent blocklist bypass if exceptions are caught, or universal certificate rejection.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- **Cross-check status:** Addresses match Phase 2. Interior-entry register state analysis is internally consistent.

### Peer WKC Table Construction (Verdict: TABLE_LITERAL_RECOVERED)

- **Relied upon:** Peer WKC callback tables are constructed as literals inside the host applets (systemWeb / openWeb), not inside webkit_wkc.nro. The four webkit_wkc "setter veneers" are exported WKC API shims that tail-branch to peer_wkc setters. All non-NULL callback pointers in the recovered tables point into the host applet's own .text section, not into NRO address space.
- **Cross-check status:** This finding means Peer WKC tables use a fundamentally different registration mechanism from the SSL_CTX_set_verify callback and are not subject to the same NRO-offset arithmetic.

### Proxy TLS Lifecycle (Verdict: UNKNOWN)

- **Relied upon:** Proxy TLS configuration uses integer flag values for curl options (248, 249, 10246), not function pointers. The state-carryover hypothesis concerns option persistence across handle reuse, not pointer-offset arithmetic.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- **Cross-check status:** This mechanism is categorically different from function-pointer callback registration and is not subject to the +0x80 mismatch.

---

## 4. Main Analysis

### 4.1 SSL_CTX_set_verify: Mode Argument Resolution

**Objective:** Resolve whether SSL_VERIFY_PEER is set in the mode argument at the blocklist callback registration, which determines whether the callback can ever be invoked.

**What is known:**
- SSL_CTX_set_verify takes three arguments: (SSL_CTX *ctx, int mode, verify_callback cb)
- The third argument (callback pointer) is confirmed as the mismatched address (Phase 2)
- The registration call sites are at VA 0x193c0b4 (23.0.0) and 0x193d044 (23.5.0)
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- In standard OpenSSL, SSL_VERIFY_NONE (0x00) means the callback is never invoked; SSL_VERIFY_PEER (0x01) means the peer certificate is verified and the callback may be invoked

**What is NOT known (UNKNOWN):**
- The exact instruction bytes at the registration call site that load the mode argument (w1 register in AArch64 calling convention) were not reported in any prior phase
- Phase 2 confirmed the GOT import name and the third argument but did not report the second argument value
- Phase 3 listed this as unresolved question #1

**Assessment:** Without the instruction bytes that set w1 before the BL to SSL_CTX_set_verify at the registration call site, the mode value cannot be resolved from available evidence. However, the fact that a callback is registered at all provides circumstantial evidence that peer verification was intended (registering a callback with SSL_VERIFY_NONE would be functionally dead code). This is INFERRED, not VERIFIED.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**Impact on reachability:** If mode = SSL_VERIFY_NONE, the +0x80 mismatch is functionally inert — the callback is never invoked regardless of the offset error. If mode includes SSL_VERIFY_PEER, the mismatch becomes reachable during TLS handshakes.

### 4.2 Callback Registration Category: SSL/TLS (webkit_wkc → oss_wkc)

**Confirmed registration:**
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- **SSL_CTX_set_verify callback (cert blocklist matcher):** +0x80 interior-entry mismatch. VERIFIED in both 23.0.0 and 23.5.0.

**Potential additional registrations not examined:**
- **SSL_CTX_set_cert_verify_cb:** OpenSSL provides this for custom certificate verification logic separate from the per-certificate callback. No prior report identifies whether webkit_wkc calls this import. Status: UNKNOWN.
- **CRL (Certificate Revocation List) callbacks:** The RESEARCH_SUMMARY mentions "CRL registration questions" in the 2026-12-07 entry. No dedicated report examines CRL callback registration sites. Status: UNKNOWN.
- **Other SSL_CTX function-pointer setters:** OpenSSL offers multiple callback setters (info callback, msg callback, keylog callback, etc.). No prior report enumerates which of these are imported and called by webkit_wkc. Status: UNKNOWN.

### 4.3 Callback Registration Category: Peer WKC Tables

**Mechanism:** Host applets (systemWeb, openWeb) construct callback table literals in their own .text/.rodata sections and pass them to peer_wkc setter functions via webkit_wkc veneer shims. The callback pointers in these tables are addresses within the host applet binary, not within any NRO.

**Recovered tables (from Peer WKC Table Construction report):**

| Table | Host VA (23.0.0) | Size | Pointers | NULL entries |
|---|---|---|---|---|
| WKCFileProcs | 0xb6ffe0 | 0x138 | 38 | 1 (at +0x128) |
| WKCMediaPlayerProcs | 0xb6e340 | 0x238 | 71 | 0 reported |
| WKCAudioProcs (enabled) | 0xb763d8 | 0x40 | variable | — |
| WKCAudioProcs (disabled) | 0xa26e98 | 0x40 | all zero | — |
| WKCThreadProcs | stack-built | 0x28 | 3 | 2 |
| WKCPasteboardProcs | not constructed | — | — | — |

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**+0x80 mismatch check:** The Peer WKC Table Construction report states: "All non-NULL callback pointers point into the host applet's own resident .text." These addresses were verified against the host applet binary, not against NRO address space. Because the host applet is an NSO (not an NRO), the NRO 0x80-byte header offset does not apply to these pointer calculations. No +0x80 mismatch was observed.

**Classification:** Exact entry. No interior-offset mismatch.

### 4.4 Callback Registration Category: Proxy TLS / curl Options

**Mechanism:** Proxy TLS configuration in webkit_wkc uses curl option-setting calls with integer constants, not function-pointer registrations:
- Option 248 (CURLOPT_PROXY_SSL_VERIFYPEER): integer flag
- Option 249 (CURLOPT_PROXY_SSL_VERIFYHOST): integer flag
- Option 10246 (CURLOPT_PROXY_CAINFO): string pointer (file path)

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

These are configuration values, not callback function pointers. The +0x80 mismatch analysis does not apply to this category.

**Potential curl function-pointer callbacks not examined:**
- CURLOPT_SSL_CTX_FUNCTION: Allows setting a callback invoked when a new SSL_CTX is created. No prior report identifies whether webkit_wkc uses this option. Status: UNKNOWN.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- CURLOPT_WRITEFUNCTION, CURLOPT_READFUNCTION, CURLOPT_PROGRESSFUNCTION: Standard curl callbacks. These would be NRO-internal function pointers if used. No prior report examines these registration sites for +0x80 mismatch. Status: UNKNOWN.

### 4.5 Cross-Build Persistence of the +0x80 Offset

The cert blocklist callback mismatch appears in both HOS 23.0.0 and 23.5.0, despite the matcher function relocating between builds:

| Build | Matcher entry VA | Registered VA | Offset |
|---|---|---|---|
| 23.0.0 | 0x193ff90 | 0x1940010 | +0x80 |
| 23.5.0 | 0x1940f7c | 0x1940ffc | +0x80 |

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

The function moved by +0xFEC between builds, but the +0x80 offset is identical. This persistence across different builds with different code layouts is consistent with a systematic cause in the build tooling rather than a one-time manual error. The NRO header size of exactly 0x80 bytes is the most parsimonious explanation: if the build system or linker script computed the callback address from the NRO file offset of the function entry instead of its virtual address, the result would be systematically +0x80 too high.

**However:** This evidence shows the same registration is consistently wrong across builds. It does not by itself prove that other registrations share the same defect — it is possible that only one code path uses the faulty address-computation method.

### 4.6 TLS Consumers Sharing the Affected Context

**Objective:** Identify which TLS consumers share the SSL_CTX where the mismatched callback is registered.

**What is known:**
- The registration occurs during a WebKit setup sequence in webkit_wkc (Phase 2)
- BrowserDll serves the web-applet hosts systemWeb (ProgramId 0100000000001042) and openWeb (ProgramId 0100000000001043)
- openWeb is the Wi-Fi Web Auth captive-portal applet (RESEARCH_SUMMARY physical observations)
- Both hosts load webkit_wkc.nro, oss_wkc.nro, and peer_wkc.nro via modules.nrr

**What is NOT known (UNKNOWN):**
- Whether one SSL_CTX is shared across all HTTPS connections in the applet, or whether separate contexts exist for different connection types
- Whether the same registration code path is executed for both systemWeb and openWeb
- Whether the proxy TLS path creates its own SSL_CTX or shares the one with the blocklist callback

**Assessment (INFERRED):** Both systemWeb and openWeb load the same webkit_wkc.nro containing the registration code. If the registration is part of a one-time WebKit initialization sequence, any HTTPS connection made through this WebKit instance would use the same SSL_CTX and would be subject to the mismatched callback — if the mode permits invocation.

---

## 5. Reachability / Runtime Relevance

### Certificate Blocklist Callback

**Path to invocation:**
1. Web applet (systemWeb or openWeb) is launched by the system
2. WebKit initialization in webkit_wkc registers the +0x80 callback via SSL_CTX_set_verify
3. Applet makes an HTTPS connection (e.g., captive portal, system web page)
4. TLS handshake occurs; OpenSSL processes the peer certificate chain
5. If mode includes SSL_VERIFY_PEER, the verify callback is invoked at the registered address
6. Execution begins at matcher+0x80, skipping the prologue

**Blocking conditions (any one prevents invocation):**
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- Mode = SSL_VERIFY_NONE → callback never invoked (UNKNOWN whether this is the case)
- Applet never makes HTTPS connections → registration is dead code (UNLIKELY — the captive-portal applet's core function requires HTTPS)
- Nintendo's OpenSSL fork has modified SSL_CTX_set_verify semantics → callback stored but never called (no evidence for or against)
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- Runtime relocation or fixup corrects the +0x80 offset before invocation (Phase 3 rated this UNSUPPORTED based on static evidence)

**Overall reachability: INFERRED but not VERIFIED.** The path exists in the static binary; whether it executes at runtime on retail hardware is not established.

### Peer WKC Callbacks

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

Reachability is established by the Peer WKC Table Construction report: tables are set during applet initialization (INFERRED exactly-once). No +0x80 mismatch applies.

### Proxy TLS Configuration

Reachability is UNKNOWN per the Proxy TLS Lifecycle report. The state-carryover hypothesis requires specific handle-reuse conditions not demonstrated at runtime.

---

## 6. Security Impact Assessment

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

### If the +0x80 mismatch is invoked at runtime:

**Most likely outcome (INFERRED, HIGH confidence):** Crash due to invalid pointer dereference. The skipped prologue leaves critical registers uninitialized (x20 and x21), and subsequent instructions that dereference them would fault. This would terminate the web applet.

**Secondary outcome (INFERRED, MEDIUM confidence):** If the Horizon OS exception handler catches the fault and allows the TLS handshake to continue, the certificate blocklist check is effectively bypassed. Any certificate whose issuer appears in the blocklist with a null serial would not be blocked.

**Tertiary outcome (INFERRED, LOW confidence):** If the uninitialized register state happens to produce a valid pointer chain, the matcher could return an arbitrary pass/fail result, leading to unpredictable certificate acceptance or rejection.

### Scope limitation:

- This analysis covers only the web-applet TLS path (BrowserDll). It does not apply to system-level TLS used by other Switch services.
- The certificate blocklist contains 29 entries in 23.0.0 (3 with null serial) and 37 entries in 23.5.0 (11 with null serial). Only certificates matching blocked issuers would trigger the callback.
- No exploit primitive, privilege escalation, or jailbreak chain is demonstrated or implied.

### Severity classification:

| Aspect | Rating | Basis |
|---|---|---|
| Callback mismatch exists | VERIFIED | Phase 2–3 static analysis |
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

| Interior entry causes functional defect | VERIFIED | Phase 3 prologue analysis |
| Callback is invoked at runtime | UNKNOWN | Mode argument unresolved |
| Other registrations share the mismatch | UNKNOWN | Binary access required |
| Exploitable for code execution | NOT ESTABLISHED | No evidence of controlled input reaching uninitialized registers |

---

## 7. Counter-Evidence and Alternative Explanations

### 7.1 Alternate-entry convention

**Hypothesis:** AArch64 binaries sometimes use multiple entry points. The +0x80 address could be a legitimate alternate entry that skips setup already performed by the caller.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**Assessment:** Phase 3 examined the instruction sequence at +0x80 and found it begins mid-body with no independent prologue. The register state required by the instructions at +0x80 (x20 containing a pointer, x21 loaded from a structure) is established only by the skipped prologue. UNSUPPORTED.

### 7.2 Runtime relocation corrects the pointer

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**Hypothesis:** The NRO loader or dynamic linker applies a fixup that corrects the +0x80 offset at load time.

**Assessment:** Phase 2 found the callback address is passed as an immediate operand (loaded via ADRP+ADD), not through a relocation table entry. Standard NRO relocations adjust base addresses, not arbitrary interior offsets. UNSUPPORTED, but not definitively ruled out without a runtime trace.

### 7.3 The callback is never invoked (SSL_VERIFY_NONE)

**Hypothesis:** The mode argument to SSL_CTX_set_verify is SSL_VERIFY_NONE (0), so the callback is registered but never called.

**Assessment:** This would render the mismatch functionally inert. The mode value is UNKNOWN from available evidence. This is a viable alternative explanation that cannot be ruled out without binary inspection of the registration call site's instruction sequence. If true, the mismatch would be a latent defect with no runtime effect.

### 7.4 Nintendo's OpenSSL fork has different callback semantics

**Hypothesis:** The oss_wkc OpenSSL implementation does not invoke the verify callback in the same way as upstream OpenSSL.

**Assessment:** Phase 3 confirmed the SSL_CTX_set_verify implementation is a 12-byte store-and-return stub that saves the pointer unchanged. This is consistent with standard OpenSSL behavior (the pointer is stored and later invoked by the handshake machinery). Without the full OpenSSL handshake implementation in oss_wkc, non-standard invocation semantics cannot be fully ruled out. NEITHER SUPPORTED NOR REFUTED.

### 7.5 Build-system NRO header confusion (systematic cause hypothesis)

**Hypothesis:** The build tooling computes callback addresses from NRO file offsets instead of virtual addresses, systematically producing +0x80 errors for every callback registered using this method.

**Assessment:** The NRO header is exactly 0x80 bytes (confirmed by the proxy-tls-lifecycle report's offset convention). The same +0x80 appears in two different builds with different code layouts. This is CONSISTENT with a systematic build-system defect but requires confirmation from additional NRO-internal callback registrations that are not yet examined. PLAUSIBLE but UNVERIFIED.

### 7.6 The mismatch is an intentional dead-code artifact

**Hypothesis:** The callback registration is vestigial code inherited from an upstream WebKit/NetFront codebase, and the developers knowingly left it with an incorrect pointer because it was never intended to be invoked.

**Assessment:** This would explain the persistence across builds (the code is copied forward without correction) and would be consistent with SSL_VERIFY_NONE as the mode. No direct evidence for or against. PLAUSIBLE.

---

## 8. Missing Artifacts

The following artifacts would be required to resolve the open questions in this sweep:

1. **Disassembly of the SSL_CTX_set_verify call site (VA 0x193c0b4 / 0x193d044)** showing the instruction that loads the mode argument (w1 register). This would resolve whether SSL_VERIFY_PEER is set.

2. **Complete import table of webkit_wkc.nro** enumerating all OpenSSL and curl callback-setter imports (SSL_CTX_set_cert_verify_cb, curl_easy_setopt with CURLOPT_SSL_CTX_FUNCTION, CURLOPT_WRITEFUNCTION, etc.).

3. **Cross-reference of all ADRP+ADD sequences in webkit_wkc.nro** that compute addresses later passed as function-pointer arguments to imported functions. This would identify all NRO-internal callback registrations.

4. **HOS 23.6.0 webkit_wkc.nro** to determine whether the +0x80 persists or was corrected in a later firmware version.

5. **Runtime trace of TLS handshake** in the web applet to determine whether the callback is invoked on retail hardware.

6. **Nintendo's OpenSSL fork source or complete disassembly of the handshake path** in oss_wkc.nro to confirm callback invocation semantics.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

7. **NRO loader source or behavior documentation** to confirm whether runtime fixups could correct interior-offset pointers.

---

## 9. Unresolved Questions

1. **What is the SSL_CTX mode value at the blocklist registration?** This is the single most important open question. If SSL_VERIFY_NONE, the entire mismatch is functionally inert. Resolution requires inspecting the instruction bytes at the call site.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

2. **Do other NRO-internal callback registrations in webkit_wkc exhibit the same +0x80 offset?** Answering this would distinguish SYSTEMATIC_MISMATCH from ISOLATED_MISMATCH. Resolution requires a complete callback-registration inventory from the binary.

3. **Is the +0x80 offset caused by NRO header confusion in the build system?** The circumstantial evidence (exact 0x80 match, persistence across builds) is strong but not conclusive without a second confirmed case or build-system analysis.

4. **Which TLS consumers share the affected SSL_CTX?** Does the proxy TLS path create a separate SSL_CTX, or does it inherit the one with the mismatched callback?

5. **Was the mismatch corrected in HOS 23.6.0 or later?** A correction would confirm it was recognized as a defect; persistence would strengthen the dead-code or intentional hypothesis.

6. **Does the Horizon OS applet exception handler catch faults in the web applet?** This determines whether a crash from the mismatched callback would be silent, visible, or would propagate to cause applet restart.

7. **Are there curl function-pointer callbacks (CURLOPT_SSL_CTX_FUNCTION, write/read callbacks) registered from within webkit_wkc?** These would be subject to the same NRO offset arithmetic as the SSL_CTX_set_verify callback.

8. **Does the same registration code path execute in both systemWeb and openWeb?** Both load the same NRO, but initialization sequences could differ.

---

## 10. Final Conclusion

**Verdict: UNKNOWN**

**Rationale:**

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

One confirmed +0x80 interior-entry mismatch exists in the certificate blocklist callback registration via SSL_CTX_set_verify, present in both HOS 23.0.0 and 23.5.0 webkit_wkc.nro builds. The mismatch is VERIFIED by Phase 2 and Phase 3 static analysis. If invoked, the callback would skip its prologue and most likely crash (INFERRED).

The NRO header size of exactly 0x80 bytes provides a plausible systematic mechanism: if the build system computed callback addresses from NRO file offsets instead of virtual addresses, every NRO-internal callback registration using that method would exhibit the same +0x80 shift. The persistence of the mismatch across two builds with different code layouts (23.0.0 and 23.5.0) is consistent with this hypothesis.

However, the evidence is insufficient to distinguish SYSTEMATIC_MISMATCH from ISOLATED_MISMATCH:

- The only other callback registration category examined in detail (Peer WKC tables) uses a fundamentally different mechanism (host-applet literals, not NRO-internal address computation) and shows no mismatch. This category neither supports nor refutes the systematic hypothesis because it is not subject to the same NRO offset arithmetic.
- Additional NRO-internal callback registrations (CRL callbacks, curl function-pointer callbacks, other SSL_CTX callbacks) have not been enumerated or verified in any prior report.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- The SSL_CTX mode argument at the registration site is unresolved. If SSL_VERIFY_NONE, the callback is never invoked and the mismatch has no runtime effect regardless of whether it is systematic.

To upgrade this verdict to SYSTEMATIC_MISMATCH, at least one additional NRO-internal callback registration must be shown to exhibit the +0x80 offset. To downgrade to ISOLATED_MISMATCH, all other NRO-internal callback registrations must be shown to have correct entry-point addresses.

**This report does not demonstrate a runtime TLS bypass, exploit primitive, privilege escalation, or jailbreak. All findings are from static analysis of firmware artifacts labeled HOS 23.0.0 and 23.5.0 and are not transferred to any other firmware version or specific retail console.**

---

## References

1. CERT_BLOCKLIST_MATCHING_ANALYSIS.md (Phase 1), KriskoAdam/project-zero-website, reports/certificate-blocklist/
2. CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Phase 2), KriskoAdam/project-zero-website, reports/cert-blocklist-callback-resolution/
3. CERT_CALLBACK_INVOCATION_EFFECT.md (Phase 3), KriskoAdam/project-zero-website, reports/cert-callback-invocation/
4. PEER_WKC_TABLE_CONSTRUCTION.md, KriskoAdam/project-zero-website, reports/peer-wkc-table-construction/
5. PROXY_TLS_LIFECYCLE_ANALYSIS.md, KriskoAdam/project-zero-website, reports/proxy-tls-lifecycle/
6. RESEARCH_SUMMARY.md, KriskoAdam/project-zero-switch-mariko
7. OpenSSL SSL_CTX_set_verify(3) man page (upstream reference)
8. Nintendo Switch NRO format documentation (Switchbrew wiki, public reference)
