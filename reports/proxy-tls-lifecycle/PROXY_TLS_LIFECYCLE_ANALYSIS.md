> **Correction 2026-12-27 (alfredo36101, verified):** 23.0.0 never sets 248/249, new in 23.5.0; addresses +0x80: constructor 0x1926260, helper 0x1929870, stubs 0x1a9ee30/20/80.

# PROXY TLS LIFECYCLE — BROWSERDLL STATE ANALYSIS

**Project:** PROJECT ZERO — Nintendo Switch Mariko  
**Scope:** BrowserDll `core_3` WebKit and OSS NROs labeled HOS 23.0.0 and 23.5.0  
**Method:** Static inspection of local NRO artifacts, metadata, dynamic symbols/relocations, and AArch64 instructions; no retail console or target binary was run.  
**Status:** Static lead identified; runtime reachability and security impact remain unverified.

## 1. Executive Summary

**VERIFIED —** The inspected 23.5.0 WebKit NRO exports `WKCPrefs::verifyProxyCert(bool)` and `WKCPrefs::setProxyRootCAFile(char const*)`. Its preferences constructor initializes the verification preference to `true` and the custom proxy CA path to null. A request-setup path obtains or reuses a per-request curl easy handle and, when the preference is false, calls the imported option adapter with numeric options 248 and 249 set to zero. When the preference is true and the CA path is nonempty, it passes the path with option 10246. The true branch contains no explicit calls setting options 248/249 back to their enabled values, and the empty-path branch contains no explicit NULL reset for option 10246.

**INFERRED —** If the same easy handle can reach this setup path more than once, first with verification disabled and later with verification enabled, and if Nintendo’s adapter/backend preserves upstream libcurl’s sticky option semantics, the later setup may leave proxy peer and host verification disabled. Similarly, an old custom proxy CA path may remain on a reused handle when the preference is enabled but the current path is empty. This is a static state-carryover hypothesis, not proof that the sequence occurs in retail firmware.

**UNKNOWN —** The reviewed evidence does not establish that one easy handle is configured repeatedly after preference changes, that a retail caller can change these fields, that this setup handles an HTTPS proxy in the affected sequence, or that Nintendo’s `wkc_curl` fork implements these option IDs and defaults exactly like current upstream libcurl. No browser-page-to-setter data flow or console runtime behavior was demonstrated.

**Final verdict: UNKNOWN.** The binaries show asymmetric option-setting logic and a possible stale-state condition, but the necessary repeated-handle sequence and retail reachability are not established. No code execution, privilege escalation, or general browser-origin TLS bypass is demonstrated.

## 2. Artifact Provenance and SHA-256

**VERIFIED —** The compared artifacts are the local extracted BrowserDll trees below. Their `buildinfo/buildinfo.dat` labels are consistent with the stated version scope:

| Label | Build metadata | Target NRO (compressed artifact) | Bytes | SHA-256 |
|---|---|---|---:|---|
| HOS 23.0.0 | `revision:55481`; `NX64`; `Release`; `2026-08-21 11:50`; 
etfront_3:3.31.11`; 
etfront_0:0.31.2`; 
up_version:23.0.0` | `BrowserDll_23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,398,733 | `7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28` |
| HOS 23.0.0 | same build metadata | `.../core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,114,932 | `2bdcc896ee947225018dd4990933eb522266f03d7daa27c7a04846437d94bdae` |
| HOS 23.5.0 | `revision:56238`; `NX64`; `Release`; `2026-10-26 22:47`; 
etfront_3:3.31.18`; 
etfront_0:0.31.5`; 
up_version:23.5.0` | `BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,406,094 | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` |
| HOS 23.5.0 | same build metadata | `.../core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |

**VERIFIED —** Recomputed SHA-256 values for the decompressed `webkit_wkc.nro` files are 23.0.0 `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` (34,672,640 bytes) and 23.5.0 `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` (34,684,928 bytes). The decompressed `oss_wkc.nro` values are 23.0.0 `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` (8,572,928 bytes) and 23.5.0 `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` (8,634,368 bytes). These match the existing local binary inventory.

**VERIFIED —** The original compressed inputs inspected are under `D:\Adam reports\switch\switch\BrowserDll\BrowserDll_23.0.0\...` and `D:\Adam reports\switch\switch\BrowserDll\BrowserDll_23.5.0\...`; decoded working copies are under `D:\Adam reports\switch\switch\analysis\nro_unpacked\{23.0.0,23.5.0}\...`. Hashes were recomputed from those files during this investigation. The relevant local evidence records are under `D:\Adam reports\switch\switch\analysis\webkit_peer\`.

**UNKNOWN —** `buildinfo.dat` is metadata, not cryptographic proof of firmware origin. The reviewed materials do not provide a verified chain from these extracted NROs to Nintendo-signed NCAs or to a particular console installation. The hashes establish identity of the inspected local bytes only; they do not establish authenticity.

**VERIFIED —** Addresses in this report are **NRO file offsets**. The analysis ELF wrappers used for AArch64 decoding omit the NRO’s first `0x80` bytes, so the wrapper PC is `NRO offset − 0x80`. Branch destinations printed by that disassembler are wrapper PCs and must also be adjusted by `+0x80` before being reported as NRO offsets. The TLS instructions below were decoded directly from the hashed decompressed NROs to avoid carrying forward unadjusted branch destinations.

## 3. Relevant Function Inventory

| Version / NRO offset | Function or code | Finding | Status |
|---|---|---|---|
| 23.5.0 WebKit `0x1a82ad4` | `WKCPrefs::verifyProxyCert(bool)` | Reads global preference pointer at `0x2136d00`; if non-null, masks argument bit 0 and stores one byte to `[prefs+0x1b1]` at NRO offset `0x1a82ae8`. | VERIFIED |
| 23.5.0 WebKit `0x1a82af4` | `WKCPrefs::setProxyRootCAFile(char const*)` | Builds/replaces a string-like preference at `[prefs+0x1b8]` and releases the previous reference. No file-open or certificate-parse operation is visible in the setter body. | VERIFIED |
| 23.5.0 WebKit `0x1a828cc` | `WKCPrefs::setProxy(bool, const char*, int, ProxyType, const char*, const char*, const char*)` | Exported setter uses the global preference pointer and delegates field/string updates to internal helpers. Its mangled symbol exposes proxy enable/host/port/type and string parameters; exact semantic mapping for every stored field was not independently recovered. | VERIFIED / UNKNOWN mapping detail |
| 23.5.0 WebKit `0x19261e0` | Preferences constructor | Stores null at `[prefs+0x1b8]` and halfword `0x0101` at `[prefs+0x1b0]`; on little-endian AArch64 the byte at `+0x1b1` is `1`. | VERIFIED |
| 23.5.0 WebKit `0x19297f0` | Preferences allocation/initialization helper | Requests `0x340` bytes, calls the constructor, then initializes the object through additional helpers. | VERIFIED |
| 23.5.0 WebKit `0x19333a8` | Unnamed internal request-setup routine | NRO offset corresponding to wrapper PC `0x1933328`; obtains or creates a `wkc_curl_easy` handle in `[request+0x2e0]`, then applies request/proxy/TLS-related options. No reliable function name is present in the parsed dynamic symbol table. | VERIFIED code / UNKNOWN semantic name |
| 23.5.0 WebKit `0x1934530`–`0x19345b8` | Proxy TLS option branch inside request setup | Reads preference byte and CA path; applies option IDs 10246, 248, and 249 under the branches described below. | VERIFIED instructions |
| 23.5.0 WebKit PLT `0x1a9edb0` | `wkc_curl_easy_setopt` import stub | Relocation maps to GOT `0x20f77a0`; the `core_3` OSS NRO exports `wkc_curl_easy_setopt` at `0x7a418`, size `0x138`. | VERIFIED relocation/export |
| 23.5.0 WebKit PLT `0x1a9eda0` | `wkc_curl_easy_init` import stub | Called if `[request+0x2e0]` is null. | VERIFIED |
| 23.5.0 WebKit PLT `0x1a9ee00` | `wkc_curl_easy_cleanup` import stub | Called on option-setup error before the handle field is cleared. | VERIFIED |
| 23.0.0 WebKit | Proxy-related `wkc` option wrapper contexts | Numeric IDs 248 and 249 occur in examined 23.0.0 proxy-related contexts. No dynamic exports named `verifyProxyCert` or `setProxyRootCAFile` were found in the parsed 23.0.0 `core_3` WebKit symbol inventory. | VERIFIED within inspected images |
| 23.0.0 OSS `core_3` `0x7dd60` | `wkc_curl_easy_setopt` export, size `0xdc` | Adapter export exists in the 23.0.0 image; the exact downstream option backend and its relation to the separately inspected local wrapper call sites were not fully reconstructed. | VERIFIED export / UNKNOWN backend mapping |
| 23.0.0 WebKit | Proxy CAINFO option 10246 | No matching call site was found in the examined 23.0.0 contexts. This is not proof that no other path exists anywhere in firmware. | UNKNOWN beyond examined scope |

**VERIFIED —** The 23.5.0 OSS `wkc_curl_easy_setopt` export is an adapter. Its inspected body dispatches into internal option-handling code using an indirect function table. The full downstream TLS backend and the precise Nintendo curl fork/version were not recovered from the available evidence.

## 4. Proxy TLS Configuration Model

**VERIFIED —** The 23.5.0 preference object stores a boolean-like proxy certificate preference at offset `+0x1b1` and a string-like proxy CA path at `+0x1b8`. The constructor default is `verifyProxyCert=1`, `proxyRootCAPath=null`.

**VERIFIED —** `setProxy(bool, const char*, int, ProxyType, ...)` is a separate general proxy configuration API. It is not the same setting as `verifyProxyCert` and the proxy CA path. Its exported signature shows host/type/port and additional strings, but the mapping of every parameter to request fields is not fully established here.

**VERIFIED —** The request setup routine accesses configuration through `x22`; it reads `[x22+0x1b1]` and `[x22+0x1b8]`. The request’s easy-handle pointer is `[x19+0x2e0]`. The instructions establish these accesses and object offsets.

**INFERRED —** The two fields read through `x22` correspond to the `WKCPrefs` values written by the named setters, based on matching offsets, code layout, constructor initialization, and paired access patterns. Direct pointer identity or a complete setter-to-request caller chain was not recovered; the report therefore does not treat the entire API-to-request chain as verified.

**VERIFIED —** The option IDs correspond to standard libcurl proxy TLS controls: `248` is `CURLOPT_PROXY_SSL_VERIFYPEER`, `249` is `CURLOPT_PROXY_SSL_VERIFYHOST`, and `10246` is `CURLOPT_PROXY_CAINFO`. These are proxy TLS options, distinct from the origin-server options `CURLOPT_SSL_VERIFYPEER`, `CURLOPT_SSL_VERIFYHOST`, and `CURLOPT_CAINFO`.

**INFERRED —** The libcurl documentation describes these options as applying to HTTPS proxy certificate verification, proxy-hostname checking, and the CA bundle for an HTTPS proxy. Nintendo’s adapter/backend source is unavailable, so the documentation establishes upstream semantics, not conclusive behavior of this firmware fork. [CURLOPT_PROXY_SSL_VERIFYPEER](https://curl.se/libcurl/c/CURLOPT_PROXY_SSL_VERIFYPEER.html), [CURLOPT_PROXY_SSL_VERIFYHOST](https://curl.se/libcurl/c/CURLOPT_PROXY_SSL_VERIFYHOST.html), [CURLOPT_PROXY_CAINFO](https://curl.se/libcurl/c/CURLOPT_PROXY_CAINFO.html).

## 5. Setter and Getter Call Graph

**VERIFIED —** The statically supported portion of the graph is:

```text
23.5.0 WebKit global preference slot (0x2136d00)
  ├─ WKCPrefs::verifyProxyCert(bool) [0x1a82ad4]
  │    └─ stores (arg & 1) at [prefs + 0x1b1]
  ├─ WKCPrefs::setProxyRootCAFile(char const*) [0x1a82af4]
  │    └─ replaces string-like value at [prefs + 0x1b8]
  └─ WKCPrefs::setProxy(...) [0x1a828cc]
       └─ updates general proxy configuration through helpers

Unnamed WebKit request setup [0x19333a8]
  ├─ [request + 0x2e0] == null → wkc_curl_easy_init
  ├─ [request + 0x2e0] != null → existing easy handle is reused
  ├─ read configuration byte [x22 + 0x1b1]
  ├─ read CA path [x22 + 0x1b8]
  └─ wkc_curl_easy_setopt PLT [0x1a9edb0]
       └─ core_3 OSS export [0x7a418] → internal option dispatcher/backend unknown
```

**UNKNOWN —** No getter for the proxy TLS preference or CA-path value was identified in the reviewed symbol/record set. A complete API caller chain from retail WebKit consumers into these setters, and a direct proof that the request configuration pointer is the same global `WKCPrefs` instance, remain unavailable.

**VERIFIED —** In the 23.5.0 setup code, an option error branches to `wkc_curl_easy_cleanup` at NRO offset `0x1933688`, then stores zero in `[request+0x2e0]` at `0x193368c`. The successful continuation keeps the handle pointer. These observations describe this setup path only; they do not prove how all later request completion, cancellation, or destruction paths manage it.
**VERIFIED — Instruction-level excerpt (addresses are NRO file offsets; bytes are little-endian):**

```text
0x19333f4  687241f9  LDR  x8, [x19, #0x2e0]       ; inspect request easy-handle slot
0x19333fc  89ae0594  BL   wkc_curl_easy_init       ; reached only when slot was null
0x1933400  607201f9  STR  x0, [x19, #0x2e0]       ; retain new handle
0x1934530  c8c64639  LDRB w8, [x22, #0x1b1]       ; read verifyProxyCert preference
0x1934534  1f050071  CMP  w8, #1
0x1934538  01030054  B.NE 0x1934598               ; false branch: proxy verify options
0x193453c  c8de40f9  LDR  x8, [x22, #0x1b8]       ; read proxy CA path
0x1934568  c1008552  MOV  w1, #0x2806             ; option 10246 / proxy CAINFO
0x1934578  2eaa0594  BL   wkc_curl_easy_setopt
0x193459c  011f8052  MOV  w1, #0xf8               ; option 248 / proxy verify-peer
0x19345a4  23aa0594  BL   wkc_curl_easy_setopt, x2=0
0x19345b0  211f8052  MOV  w1, #0xf9               ; option 249 / proxy verify-host
0x19345b8  1eaa0594  BL   wkc_curl_easy_setopt, x2=0
0x1933688  fead0594  BL   wkc_curl_easy_cleanup   ; setup-error cleanup
0x193368c  7f7201f9  STR  xzr, [x19, #0x2e0]      ; clear request handle slot
```

**VERIFIED —** The saved file `proxy_tls/23.5.0_proxy_tls_request_setup.disasm` covers only an earlier portion of the setup code and ends before this TLS block. The excerpt above was independently decoded from the hashed uncompressed NRO listed in Section 2. Branch targets in the excerpt have been converted from wrapper-PC coordinates to NRO offsets.


**VERIFIED —** The top-level `WKCWebKitFinalize` export checks the global preference pointer and delegates into a helper when it is non-null. The examined finalizer does not itself directly clear slot `0x2136d00`; the helper’s complete effect on that slot, repeated initialization, and possible handle/config teardown was not established.

## 6. Lifecycle and State-Transition Table

**VERIFIED —** The following table separates observed firmware writes from consequences that depend on handle reuse and backend semantics.

| Prior handle state | Preference and path at setup | Observed 23.5.0 operation | State consequence |
|---|---|---|---|
| New easy handle | Constructor default `true`, path null | No explicit 248/249 set in this true/empty-path branch; no 10246 call | **VERIFIED:** this branch performs no such option call. **INFERRED:** upstream defaults would apply on a fresh upstream libcurl handle. Firmware fork behavior is unknown. |
| Existing handle, previously configured with verify=false | Preference becomes true; path empty/null | No explicit 248/249 re-enable and no explicit 10246 NULL reset | **VERIFIED:** no reset call appears in the inspected branch. **INFERRED:** prior option values could remain if handle reuse and upstream sticky semantics apply. |
| Existing handle | Preference true; nonempty CA path | Calls option 10246 with path | **VERIFIED:** path is passed to adapter. **INFERRED:** an existing verification-disabled state is not restored by this call alone. |
| Existing handle, previously given CA path A | Preference true; current path empty/null | No explicit 10246 NULL call | **VERIFIED:** no explicit clearing call in this branch. **INFERRED:** path A could remain if the same handle is reused and upstream semantics apply. |
| Existing handle | Preference false | Calls option 248 with zero and option 249 with zero | **VERIFIED:** both zero values are passed. **INFERRED:** upstream libcurl disables proxy certificate and hostname checks; Nintendo fork not independently proven. |
| Any handle | One of the setup option calls returns nonzero | Calls cleanup and clears request handle field | **VERIFIED:** observed error handling in this path. |

**INFERRED —** Upstream `curl_easy_setopt` options are sticky across transfers on the same easy handle, and `curl_easy_reset` is the documented operation that resets options to defaults. This makes the asymmetric branch a legitimate state-carryover lead if the firmware fork follows upstream behavior and the same handle re-enters setup. [curl_easy_setopt](https://curl.se/libcurl/c/curl_easy_setopt.html), [curl_easy_reset](https://curl.se/libcurl/c/curl_easy_reset.html).

**UNKNOWN —** No evidence establishes that the shown request setup is invoked again for the same request handle after a preference change, that no alternate reset/configuration path runs, or that a `setProxy`/verification setter call occurs between transfers. Therefore the table’s inferred stale-state outcomes are not demonstrated retail outcomes.

## 7. Easy-Handle Reuse Analysis

**VERIFIED —** At the beginning of the 23.5.0 request setup, the code loads `[request+0x2e0]`; if null it calls `wkc_curl_easy_init` and stores the result. If non-null, it continues using the existing handle rather than unconditionally creating a new one. This proves that reuse is allowed by the routine’s control flow.

**VERIFIED —** The proxy TLS branch applies option 248/249 only in the `verifyProxyCert != 1` branch. When the preference is exactly `1`, the code checks the CA path and only applies option 10246 when the path object and its length are nonzero. It does not explicitly set 248/249 to `1`/`2` in that branch and does not explicitly set option 10246 to null when the path is absent/empty.

**INFERRED —** Combining those instructions with upstream libcurl’s documented sticky-option semantics yields a possible false→true carryover and a possible CA-path carryover on a reused handle. This is a conditional model; it requires repeated setup of the same handle with changed preference state and compatible downstream semantics.

**UNKNOWN —** The reviewed call graph does not establish whether a normal request lifecycle reaches setup more than once per handle, whether redirects/retries use this exact routine again, whether each request is guaranteed a fresh handle, or whether another wrapper resets options. No same-handle transition test was performed against a Switch or firmware runtime.

**VERIFIED —** Option failures cause handle cleanup in this path. This is counter-evidence against persistence after a failed configuration attempt, but it does not address successful setup followed by a later changed preference.

## 8. Retail Reachability Analysis

**VERIFIED —** `verifyProxyCert`, `setProxyRootCAFile`, and `setProxy` are dynamic exports in the inspected 23.5.0 `core_3` WebKit NRO. The 23.0.0 `core_3` WebKit symbol inventory has no dynamic export with the first two names, although proxy-related code using option IDs 248/249 is present in examined 23.0.0 contexts.

**UNKNOWN —** An export proves the symbol is available at the module boundary; it does not prove which retail callers invoke it or what user action controls it. No confirmed import/call reference from another packaged NRO, browser UI setting, system configuration service, page script, network response, or externally controlled field into `verifyProxyCert(false)` was established.

**UNKNOWN —** No complete flow was proven from web content or a remote network actor through a retail setter call, into the exact request-setup branch, then onto an HTTPS proxy connection. The input is a browser preference/configuration value in the local code model; treating it as attacker-controlled would be unsupported.

**VERIFIED —** No target binary was run, and no disruptive network test against a retail console was performed. The current evidence is static and does not establish runtime reachability or exploitability.

## 9. Security Impact Assessment

**INFERRED —** If the suspected false→true carryover occurs in a real HTTPS-proxy transfer, an inherited zero for the proxy-peer and proxy-host checks could weaken authentication of the proxy connection and expose that connection to interception. The inference depends on upstream option semantics and an unverified repeated-handle sequence.

**VERIFIED —** These option IDs are proxy-specific. The inspected instructions do not show them changing the separate origin-server TLS verification options. The evidence therefore does not demonstrate that ordinary HTTPS origin certificate verification is disabled.

**UNKNOWN —** Whether the firmware uses HTTPS proxies in the affected retail path, whether the option backend honors the standard meanings, whether a previously disabled state survives the request transition, and whether an attacker can cause that state are all unresolved.

**VERIFIED —** The code evidence does not establish memory corruption, arbitrary code execution, privilege escalation, persistence, or a console jailbreak. No vulnerability or runtime exploitability is claimed by this report.

## 10. Counter-Evidence and Alternative Explanations

- **VERIFIED —** The 23.5.0 constructor initializes the preference to enabled (`+0x1b1 = 1`) and the custom CA path to null. This is inconsistent with a claim that the default preference is disabled.
- **VERIFIED —** The 23.5.0 request path creates a handle when absent and cleans it on option-setup errors. A new handle may avoid the suspected stale state; exact backend defaults remain unknown.
- **UNKNOWN —** The code may be called once per handle, may use a separate handle for each request, or may have an unreviewed reset path. Any of these would prevent the hypothesized transition, but none is established by the inspected slice.
- **VERIFIED —** The false branch explicitly requests zero for the proxy verification options. This may implement intentional configurable behavior, not an accidental defect by itself.
- **VERIFIED —** Proxy TLS verification is distinct from origin TLS verification. No inference about general browser HTTPS validation should be drawn from the proxy-specific options.
- **VERIFIED —** The 23.0.0 image already contains proxy-related option IDs 248 and 249 in analyzed contexts. The feature should not be described as entirely introduced in 23.5.0. The named preference API and observed CA-path handoff are 23.5.0 findings in the reviewed artifacts.
- **INFERRED —** Upstream documentation supports the option mapping and sticky-state model, but cannot substitute for Nintendo’s exact `wkc_curl` fork source or binary backend behavior.
- **UNKNOWN —** The source extraction’s authenticity against signed NCAs and its relationship to any one retail console are not verified.

**VERIFIED —** The earlier local evidence file `proxy_tls/23.5.0_proxy_tls_request_setup.disasm` is a partial decode that ends before the TLS option block; it does not independently show the cited 23.5.0 TLS instructions. This report re-decoded the instructions from the decompressed NRO whose hash is listed in Section 2. Some older notes also mix wrapper-PC and NRO-offset coordinates, especially around cleanup blocks. The corrected NRO offsets in this report use the explicit `+0x80` mapping described in Section 2.

## 11. Unresolved Questions

1. **UNKNOWN —** Which retail components call the exported proxy preference setters, and under what user/system configuration paths?
2. **UNKNOWN —** Does the exact request setup receive the same preference object modified by the exported setters, or a copied/snapshotted object? The matching fields support the relationship but do not prove pointer identity.
3. **UNKNOWN —** Can the same request easy handle re-enter this setup after `verifyProxyCert` or the CA path changes? What is its full lifetime across redirects, retries, cancellation, and completion?
4. **UNKNOWN —** Does any path call `curl_easy_reset`, apply 248/249 as enabled, clear 10246 to null, or recreate the easy handle before a later transfer?
5. **UNKNOWN —** What exact curl-compatible option enum mapping, default values, and CA path semantics does Nintendo’s `wkc_curl` adapter/backend implement?
6. **UNKNOWN —** Is the affected path actually used for HTTPS proxies in retail firmware, and can any untrusted input influence the relevant preference state?
7. **UNKNOWN —** Can the local BrowserDll NROs be cryptographically tied to signed NCAs and a specific installed firmware image?
8. **UNKNOWN —** Are there concurrency or synchronization constraints around preference mutation and request setup that alter the state transition?

## 12. Final Conclusion

**VERIFIED —** The 23.5.0 `core_3` WebKit binary contains an enabled-by-default proxy verification preference, an optional proxy CA path, a conditional request setup branch, and a reusable easy-handle slot. The false branch passes zero for options 248 and 249; the true branch passes option 10246 only for a nonempty path and does not explicitly restore those verification options or clear an absent CA path in the inspected branch. Proxy-related 248/249 use also exists in inspected 23.0.0 code.

**INFERRED —** On a reused handle, if upstream sticky-option semantics apply, a prior disabled proxy verification state or prior CA path may survive a later setup whose preference/path branch does not overwrite it. This is a plausible static lifecycle issue requiring confirmation.

**UNKNOWN —** Same-handle reconfiguration after preference changes, the backend’s exact semantics, retail setter reachability, and exposure of an HTTPS-proxy transfer are not proven. The inspected evidence is insufficient to declare the defect confirmed or refuted.

**Final verdict: UNKNOWN**

The current evidence supports a reproducible static state-carryover hypothesis only. It does not demonstrate a runtime vulnerability, an origin TLS bypass, or a jailbreak.

---

### References

- Local artifact inventory and prior evidence: `D:\Adam reports\switch\switch\analysis\webkit_peer\deep\binary_inventory.tsv`, `proxy_tls\evidence_ledger.md`, `proxy_tls\call_graph.md`, `final_proxy_tls_assessment.md`, and `deep\symbols_23.0.0_core_3_webkit_wkc.tsv` / `deep\symbols_23.5.0_core_3_webkit_wkc.tsv`.
- Official libcurl documentation: [CURLOPT_PROXY_SSL_VERIFYPEER](https://curl.se/libcurl/c/CURLOPT_PROXY_SSL_VERIFYPEER.html), [CURLOPT_PROXY_SSL_VERIFYHOST](https://curl.se/libcurl/c/CURLOPT_PROXY_SSL_VERIFYHOST.html), [CURLOPT_PROXY_CAINFO](https://curl.se/libcurl/c/CURLOPT_PROXY_CAINFO.html), [curl_easy_setopt](https://curl.se/libcurl/c/curl_easy_setopt.html), [curl_easy_reset](https://curl.se/libcurl/c/curl_easy_reset.html).