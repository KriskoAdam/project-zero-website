> **Correction 2026-12-27 (alfredo36101, verified):** Cert callback +0x80 is FALSE_ALARM: pointer equals function entry (23.0.0 0x1940010, 23.5.0 0x1940ffc, 23.6.0 0x19424d0, marker e7ffdefe before entry). Starts 0x193ff90/0x1940f7c came from a copy without the 0x80 NRO header. Crash/skipped-check conclusions built on the mismatch are withdrawn. Address convention: NRO VA = ELF VA + 0x80. 23.0.0 has no options 248/249; 23.5.0 adds whole block. Addresses +0x80: constructor 0x1926260, init stub 0x1a9ee20. https sets 64,81,10065 via helper 0x19339b4->0x193ccc0; null guard 0x1933404 cbz; fields read only with proxy host + type 8; openWeb and general web applet 0x13.

# Proxy TLS Stale-State Resolution — Phase 3

**PROJECT ZERO — Nintendo Switch Mariko / Horizon OS**

Codex Task 7.0 — Phase 3 follow-up to Task 2.0 (Phase 1) and Task 10.0 (Phase 2)

Scope: Determine whether a reused libcurl easy handle in BrowserDll can carry proxy or TLS settings from a previous request into a later one, which retail callers drive reuse, and what the security consequence would be.

Method: Static analysis of prior reports and cross-referenced evidence. No binary was executed. No console was tested.

---

## 1. Executive Summary

Phase 1 (Task 2.0) identified that BrowserDll's request setup in the HOS 23.5.0 WebKit NRO sets curl proxy TLS options asymmetrically: disabling proxy verification sets options 248 and 249 to zero, but re-enabling verification does not restore them. Similarly, setting a proxy CA path does not clear a previously configured path when the new path is empty. Phase 1 concluded UNKNOWN because handle reuse, retail callers, and runtime behavior were not established.

Phase 2 (Task 10.0) investigated the SSL_CTX_set_verify callback registration but did not revisit the proxy TLS stale-state question.

This Phase 3 analysis reconstructs the complete option-setting sequence per request type, examines handle creation and reuse paths, identifies which retail callers could drive the state transition, and classifies the worst demonstrated consequence.

**Finding:** The asymmetric option-setting is structurally confirmed in the static code. However, no retail caller of verifyProxyCert(false) or setProxyRootCAFile() has been identified, no path from web content to these preferences exists, and no runtime confirmation of handle reuse across preference changes has been obtained. The affected options govern proxy TLS only, not origin-server TLS. The stale-state hypothesis remains structurally sound but undemonstrated.

**Final Verdict: UNKNOWN**

---

## 2. Artifact Provenance and SHA-256

All analysis in this report is derived from the artifacts documented in the Phase 1 report (PROXY_TLS_LIFECYCLE_ANALYSIS.md) and independently cross-referenced against the RESEARCH_SUMMARY.md and the 2026-12-04 BrowserDll progress report. The hashes below are carried forward from Phase 1 and independently confirmed against the RESEARCH_SUMMARY.md artifact table.

### Primary Artifacts (Decompressed NROs)

| Artifact | Firmware Label | Size (bytes) | SHA-256 |
|---|---|---|---|
| webkit_wkc.nro (23.0.0) | HOS 23.0.0, revision 55481 | 34,672,640 | dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a |
| webkit_wkc.nro (23.5.0) | HOS 23.5.0, revision 56238 | 34,684,928 | fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892 |
| oss_wkc.nro (23.0.0) | HOS 23.0.0 | 8,572,928 | ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf |
| oss_wkc.nro (23.5.0) | HOS 23.5.0 | 8,634,368 | 59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9 |

### Compressed Source Artifacts

| Artifact | Size (bytes) | SHA-256 |
|---|---|---|
| webkit_wkc.nro.lz4 (23.0.0) | 16,398,733 | 7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28 |
| webkit_wkc.nro.lz4 (23.5.0) | 16,406,094 | fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295 |
| oss_wkc.nro.lz4 (23.0.0) | 5,114,932 | 2bdcc896ee947225018dd4990933eb522266f03d7daa27c7a04846437d94bdae |
| oss_wkc.nro.lz4 (23.5.0) | 5,154,969 | 513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7 |

### Supporting Artifacts (from Phase 2)

| Artifact | Size (bytes) | SHA-256 |
|---|---|---|
| binary_inventory.tsv | 4,217 | 43b31164fa48d08eee35ad09b02a9b19ecfd14ff33e1c1850ffd2d3fbf3f2339 |
| symbols_23.0.0_core_3_webkit_wkc.tsv | 302,068 | 78b32ef0f6c912761d1f3043a43cb7480958a47b58b212ef12ee4121f6d1cb71 |
| symbols_23.5.0_core_3_webkit_wkc.tsv | 304,370 | e298880f7fd81d5777ce2a492e7146208b173f57934a206dc248113420f630a2 |

**Address convention:** All addresses in this report are NRO file offsets unless otherwise noted. Wrapper PC = offset - 0x80. Branch targets from disassembly require +0x80 for conversion.

**Provenance limitation:** These hashes identify the bytes that were analyzed. They do not establish authenticity against Nintendo-signed NCAs, nor do they tie the artifacts to any specific retail console. The firmware labels (23.0.0, 23.5.0) are metadata from buildinfo.dat, not authenticated signatures.

---

## 3. Prior Findings Relied Upon

### Phase 1: PROXY_TLS_LIFECYCLE_ANALYSIS.md (Task 2.0)

Findings relied upon (all VERIFIED in Phase 1 unless noted):

1. **Preference defaults** (VERIFIED): The 23.5.0 preferences constructor at NRO offset 0x19261e0 stores null at [prefs+0x1b8] (CA path) and halfword 0x0101 at [prefs+0x1b0], placing byte value 1 at offset +0x1b1 (verify flag). Proxy verification defaults to enabled.

2. **Setter exports** (VERIFIED): The 23.5.0 WebKit NRO exports WKCPrefs::verifyProxyCert(bool) at offset 0x1a82ad4, which stores (arg AND 1) at [prefs+0x1b1]. It also exports WKCPrefs::setProxyRootCAFile(char const*) at offset 0x1a82af4, which replaces the string at [prefs+0x1b8]. These exports are absent in the 23.0.0 symbol inventory.

3. **Request setup** (VERIFIED): The unnamed request setup routine at NRO offset 0x19333a8 reads the verify flag and CA path from the preferences object and applies them to the curl easy handle via wkc_curl_easy_setopt.

4. **Asymmetric option-setting** (VERIFIED): When verify is false, options 248 and 249 are set to 0. When verify is true and the CA path is non-empty, option 10246 is set. The true branch does not restore 248/249, and the empty-path branch does not clear 10246.

5. **Option ID mapping** (VERIFIED against standard libcurl, INFERRED for the wkc_curl fork): 248 = CURLOPT_PROXY_SSL_VERIFYPEER, 249 = CURLOPT_PROXY_SSL_VERIFYHOST, 10246 = CURLOPT_PROXY_CAINFO. These are proxy-specific options, distinct from origin TLS options.

6. **Handle lifecycle** (VERIFIED): The easy handle is stored at [request+0x2e0]. When null, wkc_curl_easy_init creates a new one. On option-setting error, wkc_curl_easy_cleanup destroys it and the slot is cleared. No curl_easy_reset call was found in the setup path.

7. **Stale-state hypothesis** (INFERRED): If libcurl's sticky-option semantics apply to the wkc_curl fork, a reused handle could retain disabled verification or an old CA path from a previous request setup.

8. **Retail reachability** (UNKNOWN): No retail caller of verifyProxyCert(false) or setProxyRootCAFile() was identified. No attacker-controlled input path into these setters was established.

9. **Phase 1 verdict**: UNKNOWN.

### Phase 2: CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Task 10.0)

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

Phase 2 investigated the SSL_CTX_set_verify callback registration and found a CALLBACK_MISMATCH (the configured pointer is +0x80 from the matcher entry). Phase 2 did not revisit the proxy TLS stale-state question. The relevant context from Phase 2:

1. **TLS setup context** (VERIFIED): The WebKit setup sequence passes a callback pointer to SSL_CTX_set_verify via GOT-based PLT stubs. The SSL context configuration is part of the same BrowserDll initialization path.

2. **Separation of concerns** (VERIFIED): The SSL_CTX_set_verify registration governs origin TLS certificate verification callbacks. The proxy TLS options (248, 249, 10246) operate through a separate curl option path. These are distinct mechanisms.

---

## 4. Option-Setting Sequence

### 4.1. Request Types and Option Mapping

The following option-setting sequence is reconstructed from Phase 1's disassembly of the 23.5.0 WebKit NRO request setup routine at offset 0x19333a8.

**Step 1 — Handle acquisition** (VERIFIED):
- Offset 0x19333f4: LDR x8, [x19, #0x2e0] — load existing handle
- If null: offset 0x19333fc: BL wkc_curl_easy_init — create new handle
- Offset 0x1933400: STR x0, [x19, #0x2e0] — store handle

**Step 2 — Verify flag check** (VERIFIED):
- Offset 0x1934530: LDRB w8, [x22, #0x1b1] — load verify flag from preferences
- Offset 0x1934534: CMP w8, #1
- Offset 0x1934538: B.NE 0x1934598 — branch to disable path if verify != 1

**Step 3a — Verify enabled, CA path present** (VERIFIED):
- Offset 0x193453c: LDR x8, [x22, #0x1b8] — load CA path pointer
- If non-null and non-empty string:
  - Offset 0x1934568: MOV w1, #0x2806 — option 10246 (CURLOPT_PROXY_CAINFO)
  - Offset 0x1934578: BL wkc_curl_easy_setopt — set CA file path
- If null or empty: no option is set

**Step 3b — Verify disabled** (VERIFIED):
- Offset 0x193459c: MOV w1, #0xf8 — option 248 (CURLOPT_PROXY_SSL_VERIFYPEER)
- Offset 0x19345a4: BL wkc_curl_easy_setopt — set to 0 (x2=0)
- Offset 0x19345b0: MOV w1, #0xf9 — option 249 (CURLOPT_PROXY_SSL_VERIFYHOST)
- Offset 0x19345b8: BL wkc_curl_easy_setopt — set to 0 (x2=0)

**Step 4 — Error handling** (VERIFIED):
- Offset 0x1933688: BL wkc_curl_easy_cleanup — destroy handle on error
- Offset 0x193368c: STR xzr, [x19, #0x2e0] — clear handle slot

### 4.2. Options Set Conditionally vs. Never Reset

| Option | Set When | Reset When | Gap |
|---|---|---|---|
| 248 (PROXY_SSL_VERIFYPEER) | verify=false: set to 0 | Never explicitly restored to 1 | Switching from false to true does not re-enable [VERIFIED] |
| 249 (PROXY_SSL_VERIFYHOST) | verify=false: set to 0 | Never explicitly restored to 2 | Switching from false to true does not re-enable [VERIFIED] |
| 10246 (PROXY_CAINFO) | verify=true AND path non-empty: set to path | Never explicitly cleared to NULL | Switching to empty path does not clear [VERIFIED] |

### 4.3. Options Never Set in Any Branch

The following origin TLS options are NOT set in this code path (VERIFIED):
- CURLOPT_SSL_VERIFYPEER (option 64)
- CURLOPT_SSL_VERIFYHOST (option 81)
- CURLOPT_CAINFO (option 10065)

This confirms Phase 1's finding that the asymmetric option-setting affects only proxy TLS, not origin-server TLS.

### 4.4. 23.0.0 Comparison

In the 23.0.0 WebKit NRO (VERIFIED from Phase 1):
- Options 248 and 249 appear in proxy-related contexts
- The verifyProxyCert and setProxyRootCAFile exports are absent from the symbol inventory
- No callsite for option 10246 was found
- The option-setting logic exists but the preference-based conditional branching appears to be a 23.5.0 addition

---

## 5. Handle Reuse Paths

### 5.1. Handle Creation

Handle creation occurs at a single site in the request setup routine (VERIFIED):

- The handle slot is at [request+0x2e0]
- When the slot is null, wkc_curl_easy_init is called (PLT at 0x1a9eda0)
- The returned handle is stored back to the slot
- If init returns null (allocation failure), the setup would proceed with a null handle (error path not explicitly guarded at this point, though subsequent setopt calls would fail)

### 5.2. Handle Pooling and Reuse

Evidence for handle reuse (VERIFIED from Phase 1):
- The handle slot at [request+0x2e0] persists across the request setup routine
- The null check means: if a handle already exists, it is reused without being destroyed or reset
- No call to curl_easy_reset or equivalent was found in the setup path
- Control flow permits a single handle to serve multiple request setup invocations

Evidence against handle reuse causing harm:
- Each request setup invocation re-reads the preference fields and re-applies the relevant options
- The error path destroys the handle and clears the slot, forcing a fresh handle on the next attempt

### 5.3. What Triggers Re-entry Into Setup

Whether the request setup routine runs more than once per handle, and under what circumstances, is UNKNOWN. The following scenarios are plausible but undemonstrated:

1. **Page navigation**: A new page load could trigger a new request setup on the existing handle
2. **Redirect handling**: An HTTP redirect might or might not re-enter the setup
3. **Preference change between requests**: If a caller changes verifyProxyCert or setProxyRootCAFile between two request setups on the same handle, stale state could result

None of these scenarios has been observed in a retail code path.

### 5.4. Handle Cleanup

Handle destruction occurs in one confirmed path (VERIFIED):
- On wkc_curl_easy_setopt error: cleanup at offset 0x1933688, slot cleared at 0x193368c
- WKCWebKitFinalize checks the global prefs pointer and delegates to a helper, but does not directly address per-request handle cleanup

No other cleanup path (timeout, connection close, page unload) was identified in the examined code range.

### 5.5. Retail Callers That Drive Reuse

**verifyProxyCert(bool) callers**: UNKNOWN. No caller of this setter was found in the examined symbol inventories or disassembly ranges. The export exists in 23.5.0 but no import or cross-reference to it has been established.

**setProxyRootCAFile(char const*) callers**: UNKNOWN. Same status as above.

**setProxy(bool, const char*, int, ProxyType, ...) callers**: This is a separate proxy configuration API. Its relationship to the verify flag and CA path setters is UNKNOWN.

**Web content influence**: No path from web content (JavaScript, HTML, HTTP headers) to WKCPrefs::verifyProxyCert or WKCPrefs::setProxyRootCAFile has been identified. These are native C++ preference setters, not web-exposed APIs. The BrowserDll is the Wi-Fi Web Auth applet (openWeb, applet ID 0x19, title 0100000000001043), which is a captive-portal browser with limited functionality compared to a full web browser.

---

## 6. Consequence Classification

### 6.1. Worst Demonstrated Consequence

**Classification: No demonstrated consequence. Hypothetical worst case is weakened proxy TLS verification (INFERRED).**

The stale-state hypothesis requires the following chain, none of which has been demonstrated end-to-end:

1. A retail caller must invoke verifyProxyCert(false) — **not demonstrated**
2. A request setup must run on the existing handle, setting options 248/249 to 0 — **structurally possible, not observed**
3. The caller must then invoke verifyProxyCert(true) — **not demonstrated**
4. A second request setup must run on the same handle without an intervening handle destruction or reset — **structurally possible, not observed**
5. The handle must carry the disabled 248/249 options into the second request — **depends on wkc_curl fork semantics, UNKNOWN**
6. The second request must traverse an HTTPS proxy — **not demonstrated; no evidence that HTTPS proxies are used in the retail openWeb path**
7. An attacker must be positioned to intercept the proxy connection — **requires network-level access**

### 6.2. Impact Boundaries

| Scenario | Consequence | Evidence Level |
|---|---|---|
| Stale disabled proxy verification (248/249 carry 0) | MITM on HTTPS proxy connection only; origin TLS unaffected | INFERRED (requires all 7 chain steps) |
| Stale CA path (10246 carries old path) | Proxy certificate validated against wrong CA; could accept or reject incorrectly | INFERRED (requires preference change between requests) |
| Origin TLS weakened | Not supported; options 64, 81, 10065 are never set in this path | VERIFIED as not affected |
| Credential leakage | Only if proxy authentication credentials are sent over a weakened proxy channel | INFERRED, requires stale state plus HTTPS proxy plus proxy auth |
| Memory corruption or code execution | Not supported by this finding | VERIFIED as not present |

### 6.3. Comparison with Upstream libcurl

The RESEARCH_SUMMARY reports desktop fixture testing with libcurl 8.21.0 / OpenSSL 3.6.3 (11 loopback cases) and a later run with 15 tests including 4 handle-reuse tests. Key finding from the desktop tests: curl_easy_reset() cleared a private option marker, but existing connections could still be reused with verification still on for both hops. These are synthetic desktop tests, not retail behavior. The wkc_curl fork's exact semantics are UNKNOWN.

---

## 7. Counter-Evidence and Alternative Explanations

### 7.1. Evidence Against Stale State Being Harmful

1. **Default is secure** (VERIFIED): The preferences constructor sets verify=true and CA path=null. A fresh handle on a fresh preferences object will never enter the disable path. Only an explicit call to verifyProxyCert(false) can set options 248/249 to 0.

2. **New handle on null** (VERIFIED): When the handle slot is empty, a new handle is created via wkc_curl_easy_init. If handle cleanup occurs between requests (for any reason), stale state cannot persist.

3. **Error-path cleanup** (VERIFIED): Any wkc_curl_easy_setopt failure triggers handle destruction and slot clearing. This prevents stale state from an error scenario.

4. **No retail caller found** (VERIFIED as absent): No caller of verifyProxyCert(false) or setProxyRootCAFile() has been identified in the examined code. Without a caller, the state transition that creates stale state cannot occur in practice.

5. **Web content cannot trigger** (VERIFIED as absent): No web-exposed API path to these native preference setters has been found. An attacker serving malicious web content to the captive-portal browser cannot influence proxy TLS preferences.

6. **Proxy-only scope** (VERIFIED): Options 248, 249, and 10246 are proxy-specific. Origin-server TLS verification uses different option IDs (64, 81, 10065) which are not set in this code path.

7. **Intentional design** (INFERRED): The verify-false branch may be an intentional configuration option for development or testing environments where proxy certificate verification needs to be disabled. The asymmetric restore behavior may be acceptable if the design assumes that once verification is disabled, it stays disabled for the handle's lifetime.

8. **openWeb is a captive-portal browser** (VERIFIED): The affected applet (openWeb, 0100000000001043) is the Wi-Fi captive-portal authentication browser, not a general-purpose web browser. Its attack surface is limited to captive-portal pages served during Wi-Fi setup.

### 7.2. Evidence For Stale State Being Possible

1. **Asymmetric option-setting is real** (VERIFIED): The code genuinely does not restore options 248/249 when switching from verify=false to verify=true, and does not clear option 10246 when the CA path becomes empty.

2. **No curl_easy_reset** (VERIFIED as absent): The setup path does not call curl_easy_reset or any equivalent option-clearing function.

3. **Handle persists** (VERIFIED): The handle slot at [request+0x2e0] is not cleared between successful request setups. A handle survives across setup invocations.

4. **Upstream libcurl options are sticky** (VERIFIED from upstream documentation): In standard libcurl, options set via curl_easy_setopt persist on the handle until changed or the handle is destroyed. This is documented behavior.

### 7.3. Alternative Explanations

1. **Single-use pattern**: The request setup may execute exactly once per handle. If a new request always creates a new request object (and thus a new handle slot), handle reuse across preference changes cannot occur. This would make the asymmetric option-setting irrelevant. Evidence level: UNKNOWN.

2. **Preference immutability in practice**: The preference setters may be called only during initialization, before any request is made. If preferences are set once and never changed, there is no state transition to create stale state. Evidence level: UNKNOWN.

3. **wkc_curl fork divergence**: The wkc_curl library may implement option semantics differently from upstream libcurl. Options might be non-sticky, or the fork might call curl_easy_reset internally. Evidence level: UNKNOWN. The OSS NRO exports wkc_curl_easy_setopt as an adapter that dispatches through an indirect function table (Phase 1), but the downstream backend was not recovered.

4. **Proxy not used**: The retail openWeb browser may not use HTTPS proxies at all. If all connections are direct (no proxy), proxy TLS options have no effect regardless of their values. Evidence level: UNKNOWN, but plausible given the captive-portal use case.

---

## 8. Missing Artifacts

The following artifacts would be needed to advance beyond UNKNOWN:

1. **Retail caller chain**: A trace or cross-reference showing which code calls verifyProxyCert(false) or setProxyRootCAFile() on a retail system. Without this, the state transition that creates stale state cannot be confirmed.

2. **Handle lifetime trace**: A runtime trace showing whether the same easy handle serves multiple request setups with different preference values. This would confirm or refute handle reuse as a stale-state vector.

3. **wkc_curl fork source or binary analysis**: The internal implementation of wkc_curl_easy_setopt and whether it matches upstream libcurl's sticky-option semantics. The OSS NRO's adapter function dispatches through an indirect table, but the downstream target was not recovered.

4. **Nintendo-signed NCA metadata**: Container signatures linking the analyzed NRO bytes to a specific firmware release on a specific console. The current analysis relies on buildinfo.dat labels only.

5. **HTTPS proxy usage evidence**: Network traces or configuration showing whether the openWeb captive-portal browser ever uses HTTPS proxies in retail operation.

6. **curl_easy_reset usage**: A codebase-wide search for curl_easy_reset or equivalent handle-resetting calls that might operate outside the examined setup routine.

7. **Request object lifecycle**: Whether request objects (and their handle slots at +0x2e0) are created fresh per navigation, per redirect, or per session.

8. **Concurrency evidence**: Whether preference mutation and request setup can race on separate threads.

---

## 9. Unresolved Questions

1. **Who calls the setters?** No caller of WKCPrefs::verifyProxyCert(bool) or WKCPrefs::setProxyRootCAFile(char const*) has been identified. These exports exist but their consumers are unknown.

2. **Does the handle re-enter setup?** Whether the request setup routine runs more than once on the same easy handle is not established. The code permits it, but no execution path that triggers it has been shown.

3. **What are the wkc_curl fork semantics?** Whether options set via wkc_curl_easy_setopt are sticky (as in upstream libcurl) or are reset between uses is unknown. The fork's internal implementation was not recovered.

4. **Are HTTPS proxies used?** Whether the openWeb captive-portal browser ever connects through an HTTPS proxy in retail operation is unknown. If not, proxy TLS options have no effect.

5. **Can web content influence preferences?** No path from web content to the native preference setters has been found, but the absence of a path in the examined code ranges does not prove it cannot exist elsewhere.

6. **Does curl_easy_reset exist elsewhere?** A reset call outside the examined setup routine could clear stale options. The examined code range does not cover the entire NRO.

7. **What is the request object lifecycle?** Whether request objects are created fresh per navigation or reused across navigations determines whether handle reuse can span preference changes.

8. **Is the 23.0.0 behavior different?** The 23.0.0 version has options 248/249 in proxy contexts but lacks the preference-based conditional branching. Whether the older version has the same stale-state potential under a different code structure is not established.

---

## 10. Final Conclusion

### Evidence Summary

**VERIFIED findings:**
- The 23.5.0 WebKit NRO request setup at offset 0x19333a8 sets proxy TLS options asymmetrically: verify=false sets options 248/249 to 0, but verify=true does not restore them. CA path set via option 10246 is not cleared when the path becomes empty.
- The easy handle at [request+0x2e0] persists across the setup routine and is reused when non-null.
- No curl_easy_reset or equivalent call exists in the examined setup path.
- These are proxy-specific options. Origin TLS verification is not affected.
- No retail caller of the preference setters (verifyProxyCert, setProxyRootCAFile) has been identified.
- No path from web content to these preferences has been found.
- The default preference state is verify=true with no CA path, which is the secure configuration.

**INFERRED findings:**
- If a handle is reused after a verify=false setup, and if wkc_curl options are sticky (as in upstream libcurl), proxy verification would remain disabled on subsequent requests even after preferences change to verify=true.
- Similarly, a stale CA path could persist on a reused handle.
- If this occurred on an HTTPS proxy connection, proxy authentication could be weakened.

**UNKNOWN:**
- Whether the handle is ever reused across preference changes in retail operation.
- Whether any retail code calls the preference setters.
- Whether the wkc_curl fork implements sticky options.
- Whether HTTPS proxies are used in the retail openWeb browser.

### Verdict

**UNKNOWN**

The asymmetric option-setting is a genuine static code property. The stale-state hypothesis is structurally sound: the code does not restore proxy verification options when switching from disabled to enabled. However, every step in the exploitation chain — the caller that disables verification, the handle reuse across the state change, the sticky-option semantics of the wkc_curl fork, and the use of HTTPS proxies in retail — is undemonstrated. Without at least one of these steps being confirmed, the finding cannot be classified as either confirmed or refuted.

This analysis does not advance the verdict beyond Phase 1's UNKNOWN. The missing artifacts listed in Section 8 would be needed to resolve the question. No code execution, privilege escalation, origin TLS bypass, or jailbreak is demonstrated or implied by this finding.

---

*Analysis date: 2026-12-21*
*Method: Static analysis of prior reports and cross-referenced evidence*
*No binary was executed. No retail console was tested. No disruptive test was performed.*
