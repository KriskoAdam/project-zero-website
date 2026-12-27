> **Correction 2026-12-27 (alfredo36101, verified):** Only ProxyType 8 reaches verification (0x19344fc->0x1934524), applets type 0, NO_RETAIL_CALLER stronger; option 101=8, 84=HTTP_VERSION, host option 10004 from +0x178; +0x198/+0x1a0 user/pass; +0x1b0 login method not enabled flag; curl reset exists in core_0 0xc640.

# PROXY_PREFERENCE_CALLER_HUNT

**Project:** PROJECT ZERO — independent security research, Nintendo Switch (Mariko / Horizon OS)
**Task:** Phase 4 — Proxy preference caller hunt and `wkc_curl` setopt semantics
**Date:** 2026-12-22
**Analyst environment:** Windows 11; Python 3.13.16; Capstone 5.0.7 (AArch64). No target binary was executed. No firmware bytes were transmitted to any external service. `prod.keys` was not read or used.

**Final verdict: `NO_RETAIL_CALLER`** — of `WKC::WKCPrefs::verifyProxyCert(false)` and `WKC::WKCPrefs::setProxyRootCAFile()`. See §10.

---

## 1. Executive Summary

Phase 3 left open whether any retail caller sets the new 23.5.0 HTTPS-proxy TLS-verification preferences, whether a web-content path exists, and the stickiness semantics of the bundled `wkc_curl` options. This phase hunted every caller of the proxy preference setters across all 20 extracted BrowserDll NROs (23.0.0 and 23.5.0, core_0 + core_3) and the four extracted web-applet images (`openWeb`/`systemWeb` `main.nso`, 23.0.0 and 23.5.0), and analyzed the `oss_wkc` `wkc_curl_easy_setopt` implementation. Every address, offset, field displacement and hash below was re-derived directly from the artifacts; none was copied from prior reports without re-checking (one prior-report addressing discrepancy is documented in §7).

Principal findings (all VERIFIED from the target artifacts unless marked):

1. The two TLS-weakening setters exist **only** as exports of `23.5.0 core_3 webkit_wkc.nro`. Their mangled names are absent from every other NRO and from all four applet `main.nso` images, so no other module can import them.
2. Inside `webkit_wkc` there is **no internal caller** of either setter (0 direct `BL`/`B` branches) and **no address-taken dispatch** (the only pointer to each setter is the `st_value` field of its own dynamic-symbol-table entry — not a vtable or jump table).
3. The retail web applets (`openWeb` and `systemWeb`) **do** call a proxy-configuration API: in 23.5.0 both import and call the **new** `setProxy(bool, const char*, int, ProxyType, …)` overload (confirmed import relocation + PLT stub + direct `BL` call sites). They obtain the proxy from `nn::nifm::GetCurrentProxySetting()` — the system network (NIFM) proxy configuration.
4. The `setProxy` worker (`0x192fa38`) sets the proxy-enabled flag `+0x1b0 = 1` and writes host/port/type, but **never writes `+0x1b1` (the `verifyProxyCert` field) or `+0x1b8` (the proxy-CA-path field)**. Because the `WKCPrefs` constructor defaults `+0x1b1 = 1`, a retail proxy configuration leaves HTTPS-proxy certificate verification **enabled**.
5. `ProxyType` (`+0x184`) maps to `CURLOPT_PROXYTYPE` (101) in request setup — it selects proxy protocol, **not** TLS verification. No `ProxyType` value reaches the verification options.
6. `wkc_curl_easy_setopt` stores options persistently into the easy-handle structure (68 handle-field stores in the dispatcher); the handle is reused by WebKit when non-null; **no `wkc_curl_easy_reset` exists** in either module. The stale-option mechanism is therefore real — but unreachable in retail, because taking the verification-disable branch requires `+0x1b1 ≠ 1`, which no retail caller produces.

Consequence: the capability to disable HTTPS-proxy certificate/hostname verification exists and is a security-sensitive export, but **no examined retail artifact invokes it**, and the retail proxy path keeps verification at the secure default.

---

## 2. Artifact Provenance and SHA-256

All hashes below were computed in this phase with Python `hashlib` over the full files (re-derivation, not copied). Origin is as recorded by the local corpus manifests `analysis/manifests/nro_unpacked_manifest.tsv` and `analysis/certificate_analysis/applet_nca_inventory.tsv`; provenance beyond those manifests (the NCA→ROMFS extraction chain) was **not** independently re-verified in this phase and is taken from those manifests.

### BrowserDll NetFront NROs (core_3 / `cfi_nncfi`) — primary targets

| Component | HOS | Size (bytes) | SHA-256 |
|---|---:|---:|---|
| `webkit_wkc.nro` | 23.5.0 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `webkit_wkc.nro` | 23.0.0 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `oss_wkc.nro`    | 23.5.0 | 8,634,368  | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `oss_wkc.nro`    | 23.0.0 | 8,572,928  | `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` |
| `peer_wkc.nro`   | 23.5.0 | 798,720    | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `peer_wkc.nro`   | 23.0.0 | 1,028,096  | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |

Relative paths: `analysis/nro_unpacked/<HOS>/nro/netfront/core_3/Default/cfi_nncfi/<component>.nro`.
The webkit/peer hashes match the prior report's table; the `oss_wkc` hashes are stated here freshly (the prior report did not tabulate them). The name/presence scan in §4 additionally covered all 20 NROs (core_0 `cfi_nocfi` + core_3 `cfi_nncfi`, components `cairo_wkc`, `libfont`, `oss_wkc`, `peer_wkc`, `webkit_wkc`, both firmwares); per-file hashes for the full set are in `analysis/manifests/nro_unpacked_manifest.tsv`.

### Web-applet images (decompressed `main.nso`) — retail client targets

| Applet | HOS | Size (bytes) | SHA-256 |
|---|---:|---:|---|
| `openWeb/main.nso`   | 23.5.0 | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| `systemWeb/main.nso` | 23.5.0 | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| `openWeb/main.nso`   | 23.0.0 | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| `systemWeb/main.nso` | 23.0.0 | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |

Relative paths: `analysis/certificate_analysis/applet_binaries/<HOS>/<applet>/decompressed/main.nso`. These are members of the Horizon web LibraryApplet family (title-ID range `010000000000100x`, recorded in `applet_nca_inventory.tsv`).

**Addressing convention used throughout:** for NRO and for the decompressed NSO images in this corpus, a stated hexadecimal address is the module **virtual address**, which equals the file offset for the segment containing it (confirmed: each NRO's `MOD0` sits at `text_size + 0x64`, and each NSO's segment memory/file offsets were parsed from its `NSO0` segment headers). This differs from some addresses in the prior reports that were produced by `llvm-objdump` on a synthetic ELF wrapper and are offset by −0x80 (see §7).

---

## 3. Prior Findings Relied Upon

The task named two prior reports in the GitHub repo `KriskoAdam/project-zero-website`:

- `reports/proxy-tls-stale-state/PROXY_TLS_STALE_STATE.md` (Phase 3, verdict UNKNOWN)
- `reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md` (Phase 1)

**Neither file is present at those paths in the material available to this analysis.** The local git checkout under `Collected/07_ProjectZero_Git_Repository/` is the repository `project-zero-switch-mariko` (per `SWITCH_RESEARCH_INDEX.md`), not `project-zero-website`, and its `reports/` tree does not contain the two named files. Per the task rule, I therefore do **not** rely on those files as such and did not guess a substitute. In their place I reviewed the local working materials that cover the same Phase 1/Phase 3 subject matter and re-verified every load-bearing claim against the artifacts:

- `analysis/webkit_peer/proxy_tls_investigation.md` (deep investigation; asymmetric option sequence, handle reuse, stale-state lead).
- `analysis/webkit_peer/final_proxy_tls_assessment.md` (constructor default `+0x1b0 = 0x0101`, request-setup option flow, 23.0.0↔23.5.0 comparison).

Prior facts taken as a starting point and **re-confirmed in this phase** (see §4):

- The asymmetric option sequence: flag-false ⇒ `setopt(248,0)` + `setopt(249,0)`; flag-true + nonempty path ⇒ `setopt(10246, path)`; the true branch does not re-enable 248/249. **Re-verified.**
- Easy-handle reuse: `[request+0x2e0]` reused when non-null. **Re-verified.**
- Default secure state: constructor stores `0x0101` at `+0x1b0` (so `+0x1b0 = 1`, `+0x1b1 = 1`) and null CA path at `+0x1b8`. **Re-verified at true VA `0x1926320`/`0x1926300`.**

Missing links the prior work left open (and this phase's disposition):

| Open link (Phase 3) | Disposition here |
|---|---|
| Any retail caller of `verifyProxyCert(false)` / `setProxyRootCAFile()` | **Resolved: none found** (§4). |
| A web-content / external-client path | **Resolved for the examined clients:** the two web applets import `setProxy` only, from NIFM settings (§4.3). |
| `wkc_curl` option stickiness | **Mechanism resolved (sticky; no reset); exact per-ID field INFERRED** (§5). |
| Reachability of a false→true stale-state sequence | **Unreachable in retail absent a `verifyProxyCert(false)` caller** (§5, §6). |

---

## 4. Main Analysis

### 4.0 Preference APIs and fields (re-derived, 23.5.0 core_3 `webkit_wkc`)

Dynamic-symbol exports (parsed from the NRO's `DT_SYMTAB`/`DT_STRTAB`):

| Export | VA | Size |
|---|---|---|
| `_ZN3WKC8WKCPrefs15verifyProxyCertEb` | `0x1a82ad4` | `0x1c` |
| `_ZN3WKC8WKCPrefs18setProxyRootCAFileEPKc` | `0x1a82af4` | `0xa8` |
| `_ZN3WKC8WKCPrefs18setCurlGlobalTraceEPKc` | `0x1a82e28` | `0x18` |
| `_ZN3WKC8WKCPrefs8setProxyEbPKcibS2_S2_S2_` (old bool adapter) | `0x1a828c0` | `0x8` |
| `_ZN3WKC8WKCPrefs8setProxyEbPKciNS0_9ProxyTypeES2_S2_S2_` (new typed) | `0x1a828cc` | `0x204` |

`verifyProxyCert(bool)` (VERIFIED disassembly):
```
0x1a82ad4 adrp x8,#0x2136000 ; add x8,x8,#0xd00   ; global WKCPrefs* slot 0x2136d00
0x1a82adc ldr  x8,[x8]        ; 0x1a82ae0 cbz x8   ; null-guard
0x1a82ae4 and  w9,w0,#1       ; 0x1a82ae8 strb w9,[x8,#0x1b1]   ; store masked bool to +0x1b1
0x1a82aec ret
```
`setProxyRootCAFile(char const*)` (VERIFIED): after the null-guard it builds a string value (`bl 0x199b918`) and `str x8,[x20,#0x1b8]` at `0x1a82b44`, releasing the prior reference. No file open / PEM parse / existence check.

Constructor default (VERIFIED at true VA; prologue `0x192627c`):
```
0x1926300 str  xzr,[x19,#0x1b8]      ; proxy-CA path = null
0x1926304 mov  w8,#0x101
0x1926320 strh w8,[x19,#0x1b0]       ; halfword 0x0101 -> +0x1b0=1, +0x1b1=1 (verify ENABLED)
```

### 4.1 Internal caller hunt inside `webkit_wkc` (23.5.0 core_3)

Method: linear scan of the whole `.text` (`0 .. 0x1aa4000`) decoding every 4-byte word; recorded any `BL`/`B` whose computed target equals a setter VA, and a full-file scan for each setter VA as an 8-byte little-endian pointer (catches vtables, jump tables, relocations). This scan is independent of any disassembler-resynchronization behavior.

| Target | VA | direct `BL` | direct `B` | 8-byte pointer refs |
|---|---|---:|---:|---|
| `verifyProxyCert` | `0x1a82ad4` | 0 | 0 | 1 → `0x1ad5980` |
| `setProxyRootCAFile` | `0x1a82af4` | 0 | 0 | 1 → `0x1ad2b00` |
| `setProxy` (typed) | `0x1a828cc` | 0 | 0 | 1 → `0x1ad86e0` |
| `setProxy` (bool adapter) | `0x1a828c0` | 0 | 0 | 1 → `0x1accc68` |
| `setProxy` worker | `0x192fa38` | 1 → `0x1a829d8` | 0 | 0 |

Each single pointer reference was confirmed to be the `st_value` field of that function's own dynamic-symbol entry (for every one, `ref == symtab + idx*24 + 8`, and the following qword equals the function's `st_size`: `0x1c`, `0xa8`, `0x204`, `0x8`). **These are symbol-table entries, not vtable slots or an indexable dispatch table.** Therefore, inside WebKit:

- `verifyProxyCert` and `setProxyRootCAFile` have **no internal caller and no address-taken dispatch**. VERIFIED.
- The only internal proxy wiring is `setProxy(typed) 0x1a828cc → worker 0x192fa38` (the `BL` at `0x1a829d8`). VERIFIED.

### 4.2 The `setProxy` worker and the verification fields

`setProxy(typed)` (`0x1a828cc`) loads the global `WKCPrefs*` (`0x2136d00`), keeps `ProxyType` in `w19`, marshals the host/credential strings, and tail-calls the worker `0x192fa38(prefs, …, w3=ProxyType)`. The worker (VERIFIED):
```
0x192faa8 str  w8,[x19,#0x180]   ; proxy port (default 0x50 if 0)
0x192fac4 str  x8,[x19,#0x198]   ; proxy host string
0x192faf8 str  x8,[x19,#0x1a0]   ; (second string field)
0x192fb2c strb w22,[x19,#0x184]  ; ProxyType
0x192fb30 str  w8,[x19,#0x1a8]
0x192fb38 strb w8(=1),[x19,#0x1b0]  ; proxy-ENABLED flag := 1
```
It writes neither `+0x1b1` (verify) nor `+0x1b8` (CA path). **A retail `setProxy` call therefore leaves `+0x1b1` at its constructor default `1` and `+0x1b8` null.** VERIFIED.

Request-setup proxy region (VERIFIED; `x22 = WKCPrefs*`, `x19 = request`, setopt wrapper `0x1a9ee30`):
```
0x19344e0 ldr  w2,[x22,#0x180] ; setopt #0x3b  (59  CURLOPT_PROXYPORT)
0x19344ec ldrb w8,[x22,#0x184] ; setopt #0x65  (101 CURLOPT_PROXYTYPE)   <- ProxyType -> protocol, not TLS
0x1934528                      ; setopt #0x54  (84  CURLOPT_PROXY)       <- proxy host string
0x1934530 ldrb w8,[x22,#0x1b1] ; cmp #1 ; b.ne 0x1934598                 <- verifyProxyCert field
   true  + CA path nonempty: 0x1934578 setopt #0x2806 (10246 CURLOPT_PROXY_CAINFO)
   false (b.ne): 0x19345a4 setopt #0xf8 (248 PROXY_SSL_VERIFYPEER)=0
                 0x19345b8 setopt #0xf9 (249 PROXY_SSL_VERIFYHOST)=0
0x19345c0 ldrb w3,[x22,#0x1b0] ; proxy-enabled flag
```
This confirms (a) `ProxyType` is `CURLOPT_PROXYTYPE`, decoupled from verification; (b) the verification-disable branch is gated **solely** on `+0x1b1 ≠ 1`, whose only writer is the `verifyProxyCert` export. VERIFIED.

### 4.3 Cross-module caller hunt (all 20 NROs + 4 applet NSOs)

Name presence (raw byte scan) and dynamic-symbol classification:

- `verifyProxyCert` and `setProxyRootCAFile` mangled names appear **only** in `23.5.0 core_3 webkit_wkc.nro`, classified as **EXPORT** (`shndx ≠ 0`). They are **absent** from all other NROs and from all four applet `main.nso` images. A symbol that does not appear in a module's `.dynstr` cannot be a dynamic import of that module ⇒ **no other module imports either setter.** VERIFIED.
- `WKCPrefs::setProxy` is imported (UND, `shndx = 0`) by the applets:
  - 23.0.0 `openWeb` (idx 219) and `systemWeb` (idx 130): old bool overload `…setProxyEbPKcibS2_S2_S2_`.
  - 23.5.0 `openWeb` (idx 332) and `systemWeb` (idx 180): **new typed overload** `…setProxyEbPKciNS0_9ProxyTypeES2_S2_S2_`.

Confirming the 23.5.0 applets actually **call** `setProxy` (not merely link it):

- `R_AARCH64_JUMP_SLOT` (type 1026) relocation referencing the symbol: `openWeb` GOT slot `0xb81a50`; `systemWeb` GOT slot `0xb88598`. VERIFIED.
- Standard AArch64 PLT stub for that slot (`adrp x16,page ; ldr x17,[x16,#off] ; add x16,x16,#off ; b plt0@0x29c`): `openWeb` stub `0x8f9c50`; `systemWeb` stub `0x8fda90`. VERIFIED.
- Direct `BL` call sites into those stubs (raw word scan): `openWeb` at `0x824e50` and `0x824f3c`; `systemWeb` at `0x78d244` and `0x78d330` (≥2 each). VERIFIED.

Configuration source (both 23.5.0 applets, string evidence):

- `nn::nifm::GetCurrentProxySetting()` is referenced (24 `nifm` string hits incl. the error string `"Error: nn::nifm::GetCurrentProxySetting() failed. Err Desc:"`), alongside `set:sys`, `http_proxy`, `all_proxy`. This is the system Network-Interface-Manager proxy configuration (the per-network proxy server/port/authentication the user sets in system network settings). INFERRED (strong): the applet reads the user's configured proxy from NIFM and passes it to `setProxy`.
- The applets reference **no** `verifyProxyCert`, `setProxyRootCAFile`, `VERIFYPEER`, `ssl_verify`, or "skip-cert" strings. The only `RootCA` strings belong to an unrelated API `WKCWebKitSSLRegisterRootCAByDER` (origin-trust DER registration) and to UI labels (`PageInfo_DlgBodyRootCA`, `L_RootCA`). VERIFIED (absence within the examined images).

**No web-content path exists to the setters either:** the setters are not exported to script, not referenced by any applet string, and the only script-adjacent proxy surface is the NIFM-driven `setProxy`.

---

## 5. wkc_curl setopt semantics (Phase 3)

Symbols (VERIFIED):

| Symbol | 23.5.0 `oss_wkc` | 23.0.0 `oss_wkc` | webkit import? |
|---|---|---|---|
| `wkc_curl_easy_init` | EXPORT `0x4ec7c` (0x80) | EXPORT `0x52840` | yes |
| `wkc_curl_easy_setopt` | EXPORT `0x7a418` (0x138) | EXPORT `0x7dd60` | yes |
| `wkc_curl_easy_cleanup` | EXPORT `0x4ed00` (0xbc) | EXPORT `0x528c4` | yes |
| `wkc_curl_easy_reset` | **absent** | **absent** | **absent** |

- `setopt` adapter `0x7a418`: validates the handle sentinel `0xc0dedbad`, saves the variadic GP/FP registers, builds a `va_list`, and calls the generic dispatcher `0x796a8(handle, option, va_list)`. VERIFIED.
- Dispatcher `0x796a8`: a generic `Curl_vsetopt`-style routine (option categorized by `w1>>4` / `w1>>5` into type classes; value pulled from the `va_list`). It performs **68 persistent stores into the easy-handle structure** `[x19,#off]` (the libcurl `data->set.*` pattern). So an option written via `setopt` persists on the handle until overwritten or the handle is destroyed. VERIFIED.
- `wkc_curl_easy_init` (`0x4ec7c`) allocates/returns a handle; WebKit's request setup calls it only when `[request+0x2e0]` is null and otherwise **reuses** the handle. There is **no reset** function anywhere, so the only way a handle's options are cleared is `cleanup` (destroying it). WebKit's request setup `cleanup`s and nulls the handle on an option-set error, and retains it on success. VERIFIED.

**Stickiness of the specific options 248/249/10246:** the dispatcher is generic and arithmetic/type-class driven; I did **not** pin the exact handle field each of 248/249/10246 writes, and Nintendo's exact libcurl fork/version and its fresh-handle defaults were not recovered. That options 248/249/10246 are stored stickily like the other 68 options is **INFERRED** (strongly, from the uniform store mechanism + standard libcurl semantics), not source-confirmed per-ID. UNKNOWN: the fork's default value of each proxy-verification option on a freshly `init`-ed handle.

**Net:** the stale-option *mechanism* (sticky store + handle reuse + no reset) is VERIFIED. Its *exploitability is gated on the verification-disable branch ever being taken*, which requires `+0x1b1 ≠ 1` — produced only by `verifyProxyCert(false)`, which has no retail caller (§4). So in retail the false→true carryover sequence is unreachable.

---

## 6. Reachability / Runtime Relevance

| Link | Level | Basis |
|---|---|---|
| `verifyProxyCert`/`setProxyRootCAFile` exist only as 23.5.0 core_3 WebKit exports | VERIFIED | §2, §4.0, §4.3 |
| No internal WebKit caller / no address-taken dispatch of either setter | VERIFIED | §4.1 |
| No other NRO / no applet imports either setter (names absent) | VERIFIED | §4.3 |
| Retail `openWeb`/`systemWeb` call `setProxy` (typed, 23.5.0) | VERIFIED | §4.3 (reloc + stub + BL sites) |
| `setProxy` leaves verify (`+0x1b1`) and CA path (`+0x1b8`) untouched; default verify = 1 | VERIFIED | §4.0, §4.2 |
| Proxy config originates from NIFM system settings | INFERRED (strong) | §4.3 (string evidence) |
| `setopt` options are sticky; no reset; handle reused | VERIFIED | §5 |
| A retail false→true stale-state sequence | UNREACHABLE absent a `verifyProxyCert(false)` caller | §4, §5 |
| `verifyProxyCert`/`setProxyRootCAFile` reachable via runtime symbol lookup / name construction | UNKNOWN (not excludable statically) | §7 |

Worst demonstrated consequence, by link:
- **Demonstrated (VERIFIED):** the firmware contains an exported, security-sensitive capability to disable HTTPS-proxy certificate and hostname verification (`verifyProxyCert(false)` → `setopt(248,0)`+`setopt(249,0)`), and a reused handle will retain that disabled state (no reset). This is a latent weakness in the API surface.
- **Not demonstrated:** any retail invocation of that capability. The two extracted retail web clients configure proxies with verification left enabled. No end-to-end "retail MITM via disabled proxy verification" chain is established; the strongest honest statement is a latent, retail-unreached API.

---

## 7. Counter-Evidence and Alternative Explanations

- **"The applets call a proxy API, so verification can be disabled."** They call `setProxy`, which is a *different* method from `verifyProxyCert`/`setProxyRootCAFile`. The `setProxy` worker provably does not touch `+0x1b1`/`+0x1b8` (§4.2). Counter-evidence actively sought and rejected.
- **"A `ProxyType` value disables verification."** `ProxyType` (`+0x184`) maps to `CURLOPT_PROXYTYPE` (101) — proxy protocol selection — and is read independently of the `+0x1b1` branch (§4.2). No value routes to the verification options. Rejected.
- **"Some other field read in request setup disables verification."** The full proxy region was enumerated: `+0x180`→PROXYPORT(59), `+0x184`→PROXYTYPE(101), host→PROXY(84), `+0x1b1`→the 248/249/10246 branch, `+0x1b0`→enable. Only `+0x1b1` governs verification, and only `verifyProxyCert` writes it. Rejected.
- **"A caller exists in a module not scanned."** Any caller must reference the mangled name in its `.dynstr`; the name exists in no other extracted module (§4.3). This holds for the 20 NROs and the 2×2 applet mains examined; it does not cover modules outside the corpus (§8).
- **Addressing-base discrepancy in prior reports.** The prior reports cite a constructor at `0x19261e0` and a global-init site `0x1a98738`; disassembling those exact values here yields unrelated code. The prior numbers are ELF-wrapper addresses offset by −0x80 from the true NRO VA (NRO = ELF + 0x80). The true constructor stores are at `0x1926300`/`0x1926304`/`0x1926320`. The prior reports' "NRO offset" labels (e.g. `0x1a82ad4`, `0x1934530`) are correct NRO VAs. All numbers in this report are true NRO/NSO VAs. This is an addressing-convention artifact, not a substantive error in the prior conclusions, which re-verified correctly.
- **Runtime symbol resolution.** A client could in principle resolve `verifyProxyCert` by runtime name lookup. That would require the mangled/plain name to exist somewhere in a client; it does not appear in any examined applet. Residual, not excludable from static evidence alone (UNKNOWN).

---

## 8. Missing Artifacts

- The two prior reports named by the task (`.../proxy-tls-stale-state/PROXY_TLS_STALE_STATE.md`, `.../proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md`) — not present locally (the local repo is `project-zero-switch-mariko`, not `project-zero-website`). Local equivalents were used and every relied-upon claim re-derived (§3).
- **HOS 23.6.0** BrowserDll/applet binaries: 23.6.0 is present only as raw `.nca` containers (`switch/23.6.0/`), not unpacked into NRO/NSO; it was **not** analyzed. A caller could be added in a later firmware.
- **Other web LibraryApplet variants** (e.g. offline-web, wifi/captive-portal web, share, login web entry points): only `openWeb` and `systemWeb` `main.nso` were extracted. Other variants of the same web-applet program were not examined.
- Nintendo's exact libcurl fork source / version and TLS backend; the fresh-`init` handle default for options 248/249; and the exact handle field each of 248/249/10246 is stored into.
- The NIFM `ProxySetting` structure definition (to positively confirm it carries no "disable verification" field); inferred here from the absence of any verification getter/string in the clients.
- `peer_wkc` was checked only for the setter names (absent) and curl symbols; its full call graph into WebKit preferences was not exhaustively traced.

---

## 9. Unresolved Questions

1. Does any firmware newer than 23.5.0 (23.6.0+) wire a caller to `verifyProxyCert`/`setProxyRootCAFile`, or expose a verification toggle in NIFM/system settings?
2. Do the un-extracted web-applet variants import either setter?
3. What is the bundled curl fork's default for options 248/249 on a freshly initialized easy handle, and into which handle fields are 248/249/10246 stored?
4. Is there any non-WebKit consumer (a sysmodule or test/diagnostic path) that links the WebKit setter exports?
5. Why were `verifyProxyCert`/`setProxyRootCAFile`/`setCurlGlobalTrace` added as exports in 23.5.0 if no shipped client calls them (SDK/developer surface, future use, or an internal/diagnostic client)?

---

## 10. Final Conclusion

Across every examined artifact — all 20 BrowserDll NetFront NROs (23.0.0 + 23.5.0, core_0 + core_3) and the four web-applet `main.nso` images (`openWeb`/`systemWeb`, 23.0.0 + 23.5.0) — there is **no caller of `WKC::WKCPrefs::verifyProxyCert(false)` and no caller of `WKC::WKCPrefs::setProxyRootCAFile()`**:

- both names exist only as 23.5.0 core_3 WebKit **exports** (absent from every other module, so un-importable elsewhere);
- WebKit contains **no internal call and no address-taken dispatch** to either (the only pointers are their own symbol-table `st_value` slots);
- the retail web applets call **only** `setProxy`, which keeps the verification field at its constructor default (enabled) and leaves the proxy-CA path null;
- `ProxyType` is `CURLOPT_PROXYTYPE`, unrelated to verification;
- the `wkc_curl` stale-option mechanism is real (sticky options, reused handle, no reset) but is **unreachable in retail** because the verification-disable branch requires a `verifyProxyCert(false)` call that no retail client makes.

The capability to disable HTTPS-proxy certificate/hostname verification is a genuine, security-sensitive export, but it is **not invoked by any examined retail artifact**, and the retail proxy-configuration path (NIFM → `setProxy`) preserves secure-by-default verification. No confirmed vulnerability, no confirmed regression, and no demonstrated end-to-end exploit follow from the examined evidence. Residual uncertainty is confined to artifacts outside the examined corpus (HOS 23.6.0, other web-applet variants) and to the fork's internal curl defaults (§8–§9).

**Final verdict: `NO_RETAIL_CALLER`.**

---

## Appendix A — Reproduction

Environment: Windows 11, Python 3.13.16, `pip install capstone` (5.0.7). Working scripts used for this phase parse the NRO/NSO containers directly (VA == file offset for NRO; NSO segment headers for `main.nso`), compute SHA-256 with `hashlib`, enumerate `DT_SYMTAB`/`DT_STRTAB`/`DT_JMPREL`, disassemble with Capstone (AArch64), and perform raw 32-bit-word `BL`/`B`/`ADRP`/`LDR`/`BLR` scans (independent of disassembler resynchronization). Representative recomputation of the core data flow:

```
# constructor default (23.5.0 core_3 webkit_wkc.nro, VA 0x1926300..0x1926324)
#   str xzr,[x19,#0x1b8] ; mov w8,#0x101 ; strh w8,[x19,#0x1b0]
# verifyProxyCert @0x1a82ad4 : strb w9,[x8,#0x1b1]
# request setup  @0x1934530 : ldrb [x22,#0x1b1] -> setopt 0xf8/0xf9/0x2806
# oss setopt     @0x7a418 -> dispatcher 0x796a8 : 68 stores into [x19,#off]
```

Note on tooling: Capstone's `Cs.disasm()` stops at the first undecodable word; linear sweeps of an NSO from offset 0 are contaminated by the module header. All applet code-structure results above were obtained with raw instruction-word decoding (not a linear Capstone sweep) and cross-checked against the dynamic-symbol and relocation tables.
