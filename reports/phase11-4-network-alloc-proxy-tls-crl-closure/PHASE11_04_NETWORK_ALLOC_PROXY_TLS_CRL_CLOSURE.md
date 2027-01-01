# PHASE 11 TASK 11.4 — NETWORK PARSER ALLOCATIONS, PROXY REUSE AND TLS/CRL INVOCATION

**Project Zero — Horizon OS 23.6.0 closure report**
**Date:** 2027-01-01
**Scope:** static, read-only analysis of the owner's local 23.6.0 firmware dump. No console, emulator, runtime IPC, network test, malformed traffic, exploit or payload was used. **Runtime is NOT TESTED throughout.**

**Standing verdict (unchanged):** across all five areas, **no vulnerability, exploit, privilege escalation or jailbreak is proven**. Candidates and code properties are labelled separately from status; a candidate is not a vulnerability. The prior **`bsdsocket NO_PRE_HANDLER_DEFECT_PROVEN`** verdict stands: no byte evidence in this task contradicts it.

## Executive verdict

| Area | Status | Verdict in one paragraph |
|---|---|---|
| 1. DHCP parser caller allocations | **DONE (static)** | Eight of the ten direct `BL` sites to option parser `0x94020` are bounded by container arithmetic (stack frame `0x5e0`, base `sp+0xc`, `0x14` headroom; `0x4360` slot object, `0xBE5` headroom). The other two (`0x90dd8`, `0x90e54`) and the six `0x94380` calls (`0x90f00`) all sit inside `0x90ce0`, which the state handlers reach only through table slots for event types **10** (`0x8e484`, state 3) and **11** (`0x8e904`, `0x8eed0`, `0x8f514`, `0x8fa7c`, `0x903f4`). Round-2 enumeration (see §2 addendum): the `0x948c0` callback is installed at `[slot+0x70]` (`0x94844`) and invoked by `0x92a40` (`0x92c28`, `0x92c6c`) and `0x92cd0` (`0x92d84`); every event constructor in the image writes only types {1,2,5,8,9,13,14,15,16,17,18}; only `0x94c20` (type 9) fills `[event+0x10]`, node builders zero it and `0x90ce0` dereferences it at `0x90d04`. No producer of 10/11 exists; the one dynamic-type path (poll entry `+0x20`) yields payload 0 and faults before the parser. Conclusion: the two `0x90ce0` parser calls are statically dead-gated; residual UNKNOWN = writer of poll-entry `+0x20` (moot for the parser because payload is zero). |
| 2. NIFM dispatch reconciliation | **DONE** | 100 table rows = **98 implemented + 2 default-error rows**. PM1 5/5, PM2 2/2, PM3 57 rows / 56 implemented / cmd 3 default `0x82544`, PM4 6/6, PM5 27 rows / 26 implemented / cmd 7 default `0x88e58`, PM6 3/3. The non-PM3 implemented count is **42** (98−56), which reconciles the earlier “remaining 42”. Five rows have bounded static client/server pairs; the other 93 implemented rows (plus the 2 default rows) remain `CLIENT_EVIDENCE_UNKNOWN`. |
| 3. Proxy easy-handle reuse lifecycle | **PARTIAL** | 23.6.0 webkit has the asymmetric proxy-TLS option logic (`248/249` set to 0 when `ProxyType==8 && verify!=1`, never restored; `10246` not cleared when path empty), handle create/reuse, error-path cleanup and no `wkc_curl_easy_reset` in the 23.6.0 core_3 webkit/oss/peer files; the setters have no internal caller and no import in the 77 examined NSO0 images plus whole-tree grep, so the stale-state sequence is not reachable. **Round-2:** 23.6.0 applet `setProxy` ProxyType arguments traced — systemWeb `0x82ca14`/`0x82cb00`, openWeb `0x833700`/`0x8337ec`, all `w3=wzr` (ProxyType 0); callers parse the NIFM proxy reply (`0x83e128`) and pass `(enabled, host, port, 0, user, pass)`. Handle sites enumerated (3× init, 10× cleanup; setup entry `0x193487c`, 9 BL callers). Residual open: whether error-path cleanup `0x1934558`/`0x1934584` leaves `[req+0x2e0]` non-NULL for later reuse. Runtime UNKNOWN. |
| 4. TLS/CRL retail invocation | **DONE** | CRL registration export exists (`0x1a9a7c8`), has no internal caller and no import in the 77 examined NSO0 images plus core_0/core_3 BrowserDll NROs/whole-tree grep; the peer registry is therefore empty in the examined retail path, the `wkcOsslCRLIsRegistPeer` gate at `0x193e220` is false, `CURLOPT_CRLFILE` is not set, and curl takes the no-CRL path (`0x8000`, no `CRL_CHECK`). `switch.zip` contains no `crls.pem`/`cacerts.pem` file, so even an activated registry would hit fail-closed `0x52`, not the fail-open callback branch. Runtime is NOT TESTED. |
| 5. Settings network-configuration validation | **PARTIAL** | `set:sys` commands 1 and 2 are Set/GetNetworkSettings: fixed `0x1b0`-byte records, count clamped to `0x20`, every field copied at fixed width. **No length, type, enum, bitmask or range validation** is performed in the settings boundary for SSID/passphrase lengths, IP/DNS addresses, proxy server/user/pass strings, proxy port or MTU. NIFM copies records and clamps the SSID length to `0x20` at `0x8fbd0`. **Round-2/3:** NIFM `0x8fa10` converts a `0x190`-byte network-setting struct into the larger binary struct (flags byte-truncated, strings NUL-bounded, fixed `0xc2` copy at `0xce940` from src `0xcc`), `0x8fb10` is the inverse (binary wire→`0x190`), the applet `0x5e2120`→`0x5e2200` mirrors this and slices the `0xaa` proxy setting at `+0xe2`, and the applet request is nifm PM3 cmd 9 (`0x83110`). Record→profile setters clamp (passphrase 0x40, SSID 0x3e, proxy_server 0x62, user/pass 0x20, port/MTU u16). **PARTIAL; open:** the final identity join — whether the type-5 registry item used for the `0x190` snapshot (via `0x68d60`, `0x6dfc0`, `0x764e0`, `0x6aaf0`) is a settings-profile instance (vtable `0x115680`) and whether its container equals the settings-manager singleton `0x227320`. |

---

## 0. Workspace, inputs and provenance verification

- **Real `switch/` folder present:** `<workspace>/switch/` contains `Firmware_23.6.0/`, `extracted_nros/`, `analysis/`, `latest-reports/` and the prior reports used below.
- **Required local source reports present** (full path/size/SHA-256 in `phase11_04_evidence/PHASE11_04_INPUT_REPORTS.tsv`): `IPC_NIFM_DISPATCH_TABLE_REDERIVATION.md`, `DHCP_FINAL_STATIC_ANALYSIS.md`, `DHCP_ALLOCATION_BOUNDS.md`, `DHCP_DESCRIPTOR_ORIGIN.md`, `DHCP_NETWORK_REACHABILITY.md`, `DHCP_OOB_CONSEQUENCE.md`, `PROXY_PREFERENCE_CALLER_HUNT.md`, `PROXY_TLS_LIFECYCLE_ANALYSIS.md`, `PROXY_TLS_STALE_STATE.md`, `TLS_CRL_ENFORCEMENT_AUDIT.md`, `PHASE6_06_TLS_CERTIFICATE_CRL_ENFORCEMENT.md`, `TASK6_REPORT.md`, plus `PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md` and `PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md`.
- **Phase 10 report: PRESENT (added 2026-12-31).** Found in `<workspace>/project-zero-all-reports-2026-12-31-updated.zip` (8,774,988 B, SHA-256 `319d9d6ade4b6f226529eb1a25862d0d2b4be36e0263e319b25a4eb8e73d2dd1`), entry `phase10/reports/PHASE10_04_NETWORK_TLS_SOCKET_BOUNDARY_CLOSURE.md` (41,484 B, SHA-256 `98327f3f92497f75b32a6d0dac9590b209caece4ea1264fae71c8e4d89f5f6fa`). It confirms PM3 57 slots / cmd 3 default `0x82544` / 56 implemented / 98 total / prior addresses `0x100` high and PM2 dispatcher `0x81e50`; no discrepancy with this report. The user supplied `switch.zip` as the `#switch_zip` source; it was inspected for the 23.6.0 BrowserDll core_0/core_3 binaries (see below); no Discord login was needed.
- **`switch.zip`:** present at `<workspace>/switch.zip` (2,393,334,999 B, SHA-256 `fdbf0b3f9473fa83e3fd08061d864cefb5f9f4974cddcfdeae2c0b87a5e0273e`); the `switch/` folder is its unpacked form. The archive additionally contains the 23.6.0 `browserdll/nro/netfront` **core_0** and **core_3** NROs (the extracted `switch/` folder had only the core_3 `extracted_nros` copy).
- **Authenticity limits:** hashes establish identity of the local files only. Nintendo NCA signature/chain verification, a retail-console readback, and physical RAM mapping were **not** performed. No `prod.keys` content was read, copied or displayed (the extraction tree already existed).
- **No Nintendo binary and no script copied from a prior report was executed**; only our own read-only Python/Capstone scripts (hash reads, disassembly, arithmetic checks) were run on the bytes.

### Artifact manifest (primary files; full table in evidence)

| Kind | Component | Path (relative to `Project Zero/switch/`) | Bytes | SHA-256 |
|---|---|---|---:|---|
| NSO main | bsdsocket 0100000000000012 | `Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| NPDM | bsdsocket | `.../section0/main.npdm` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| NSO main | nifm 010000000000000f | `Firmware_23.6.0/titles/010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` |
| NPDM | nifm | `.../section0/main.npdm` | 1,288 | `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` |
| NSO main | settings 0100000000000009 | `Firmware_23.6.0/titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` |
| NRO (decompressed) | webkit_wkc 23.6.0 | `Firmware_23.6.0/extracted_nros/webkit_wkc.nro.decompressed` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| NRO (compressed) | webkit_wkc 23.6.0 | `Firmware_23.6.0/extracted_nros/webkit_wkc.nro` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| NRO (decompressed) | oss_wkc 23.6.0 | `Firmware_23.6.0/extracted_nros/oss_wkc.nro.decompressed` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| NRO (decompressed) | peer_wkc 23.6.0 | `Firmware_23.6.0/extracted_nros/peer_wkc.nro.decompressed` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| NSO main | systemWeb 0100000000001042 | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| NSO main | openWeb 0100000000001043 | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| NSO main | netConnect 0100000000001006 | `Firmware_23.6.0/titles/0100000000001006_netConnect/Program/4d9776c9950ee88ad8d81c4484ab5a2f.nca/section0/main` | 3,204,610 | `e31d4ce3de9861b3aed8da47e3a12222f45f13ee413c1ab83ee8b6105e91030b` |

Derived flat images (in the analysis scratch cache, recomputed and matched to the manifests):
- `bsdsocket_2360_flat.bin` 1,679,256 B `8aa9ccd29770007aeba60f3e265bf6296203382d954dfd59180f4a70977c3ef3`
- `nifm_2360_flat.bin` 1,195,736 B `c36ba0e9a1d3999bda94ca89435d60be1316b7f7ca542bd2fd2023ba5cd82d33`
- `settings_2360_flat.bin` 708,936 B `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed`
- `sysweb_2360_flat.bin` 12,369,672 B `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` (from `systemWeb` main `e671165c…`, 7,020,545 B)
- `openweb_2360_flat.bin` 12,340,992 B `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` (from `openWeb` main `7385809340…`, 7,007,154 B)

**Build IDs (NSO header `0x40..0x53`):** bsdsocket `4603b9b03eb98311f46d17e666810d68b4e1c023…`; nifm `2e29b2674bf76671333c96f3272b1ca6cecf8477…`; settings `3fac10e68e9f03152f3fe54db6876ad88bfbb609…`; systemWeb `e757e07673f4860eb57eb1ad154e9020a8520a08…`; openWeb `41a9b91dedc94db13b33355c494297d9f752e1ec…`; netConnect `2e38b309d99e24c7e5a17580e24d0f30b87f12d8…`.

### Address conventions

- **Sysmodules (bsdsocket, nifm, settings):** all addresses are **flat NSO0 VMA** (`.text` at 0, 0x100-byte NSO header removed); flat VMA equals the decompressed flat-file offset. The flat images were rebuilt from the compressed `main` NSO0 segments with LZ4 and hash-checked (see above). An older `nifm` report used a 1,195,992-byte image that retained the `0x100`-byte header, so its addresses were `0x100` too high; the current flat image is 1,195,736 bytes (difference `0x100`).
- **NROs (webkit/oss/peer):** addresses are NRO file offsets = runtime VMAs. The NRO header is `0x00..0x7F`; code starts at `0x80`. Branch targets in the decompressed NRO are already absolute in this coordinate system.
- ARM64, little-endian. `B` denotes the DHCP parser base pointer (first argument `x1` to `0x94020`).

---

## 1. METHOD — SCANNER / HOTSPOT WORKFLOW

- **Phase 1 (input/provenance):** hashed all used NSO/NRO/NPDM files; rebuilt flat NSO images and compared hashes to the Phase 6/7 manifests; read the Phase 10 network/TLS report from the added 2026-12-31 report archive; recorded input-report hashes.
- **Phase 2 (bulk scan):** raw 4-byte `BL/B` scans over the full `.text` of bsdsocket/nifm/webkit/oss/peer; table extraction (PM3 byte table, PM5 halfword table); full `set:sys` command 1/2 handler/consumer disassembly; decompressed and string-scanned **77 NSO0 images** (75 title `main` NSOs + `miiEdit` `rtld`/`sdk`; one `01008bb00013c000_Application` `main` was not an NSO0 and was skipped) for proxy/CRL registration names; raw grep of the whole `Firmware_23.6.0` tree for the registration/setter strings; raw string/relocation scan of 23.6.0 webkit/oss/peer NROs.
- **Phase 3 (deep read):** only flagged hotspots: DHCP parser and its 12 call/wrapper sites; NIFM six ProcessMessage dispatchers; webkit request setup proxy/TLS region and WKCPrefs; webkit SSL_CTX/verify callback and oss_wkc CRL loader; settings Set/GetNetworkSettings handlers and consumers.
- **Phase 4 (independent second pass):** a separate 81-check script (`PHASE11_04_SECOND_PASS.txt`) re-decoded every cited instruction, re-hashed every artifact, re-derived all table counts/offsets and re-ran the CRL-caller scan. **81 checks, 0 failures.** Round 2 added `PHASE11_04_verify_round2.py.txt` / `PHASE11_04_SECOND_PASS2.txt` (**50 checks, 0 failures**) for the callback invoker, event-producer enumeration, 23.6.0 applet `ProxyType`, and handle-lifecycle counts.
- **Phase 5 (synthesis):** per-area findings sheets and the verdict above.

**Hotspot inventory (machine-readable sheets in `phase11_04_evidence/`):**

| Area | Hotspot | Why flagged | Evidence sheet | Status |
|---|---|---|---|---|
| 1 | `0x94020` parser bound `B+0x5c0` / max read `B+0x5c1` | known logical-boundary read; other callers must not inherit conclusion | `PHASE11_04_DHCP_CALLER_HEADROOM.tsv`, `PHASE11_04_DHCP_SCANNER_CALLSITES.tsv`, `PHASE11_04_AREA1_ROUND2_INVOKERS.tsv`, `PHASE11_04_AREA1_ROUND2_PRODUCERS.tsv` | DONE (static) |
| 2 | NIFM PM1–PM6 dispatchers and 100 rows | count reconciliation, 2 default rows, client-evidence disposition | `PHASE11_04_NIFM_ALL_ROWS.tsv`, `..._PM3_TABLE.tsv`, `..._PM5_TABLE.tsv` | DONE |
| 3 | webkit request setup `0x19348c8`–`0x1935b30`; WKCPrefs setters/constructor | easy-handle reuse, no reset, asymmetric options | `PHASE11_04_PROXY_STATE.tsv` | PARTIAL |
| 4 | webkit `0x193e220` CRL gate → oss `0x956c0` flags → callback `0x19424d0` | retail CRL registration/caller and fail-open reachability | `PHASE11_04_CRL_GATE_CHAIN.tsv` | DONE |
| 5 | `set:sys` cmd 1/2 handlers, consumers `0x21980`/`0x21690`, field layout | no length/range/type validation; downstream delivery | `PHASE11_04_SETTINGS_NETWORK_FIELDS.tsv` | PARTIAL |

---

## 2. AREA 1 — DHCP CALLER-ALLOCATION AUDIT

### Findings sheet

**Parser (`bsdsocket` flat 23.6.0, `0x94020`):** scans a BOOTP/DHCP option stream from `B+0xf0` with hard upper bound `B+0x5c0` (`0x94070 add x26,x22,#0x5c0`; `0x94094 cmp x20,x26`; `0x94098 b.hs` exits). Before its bounds checks it reads:
- `0x9409c ldrb w27,[x20]` (option code, `x20 < B+0x5c0`),
- `0x940cc ldrb w21,[x20,#1]` (length byte; max address `B+0x5c0`),
- `0x9419c ldrb w8,[x8,#2]` (option 0x34 overload byte; max address `B+0x5c1` when `B+x28 < B+0x5c0`),
- `0x941b4 ldrb w8,[x8,#1]` (max `B+0x5c0`).

**Max read for every caller = `B+0x5c1`.**

**All 10 direct `BL` sites to `0x94020` (raw scan):** `0x8da7c`, `0x90dd8`, `0x90e54`, `0x94344`, `0x943cc`, `0x94448`, `0x94484`, `0x944cc`, `0x9450c`, `0x9454c`. The two wrapper call sites are `0x916a4` → `0x94320` (only caller) and `0x90f00` → `0x94380` (only caller).

| Call family | B (parser x1) | Container | Container size | B offset | Parser max read offset | Headroom after max read | Status |
|---|---|---|---:|---:|---:|---:|---|
| `0x916a4` → `0x94320` → `0x94344` | `sp+0xc` in `0x91580` | stack frame; `x29=sp+0x5e0` | `0x5e0` | `0xc` | `0x5cd` (frame) | `0x12` bytes to frame end | **WITHIN_FRAME_HEADROOM** |
| `0x90dd8`, `0x90e54` in `0x90ce0` | `[event+0x10]` (producer not located) | UNKNOWN (event type 10/11 handler path) | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | **UNKNOWN_EVENT_PRODUCER** |
| `0x90f00` → `0x94380` (6 calls: `0x943cc`..`0x9454c`) | `x19+0x31b9` | DHCP slot object | `0x4360` | `0x31b9` | `0x377a` | `0xBE5` bytes to slot end | **WITHIN_SLOT_HEADROOM** |
| `0x8da7c` in `0x8da00` | `x9+0x31b9`; `x9=base+0x5120+slot*0x4360` | DHCP slot object | `0x4360` | `0x31b9` | `0x377a` | `0xBE5` | **WITHIN_SLOT_HEADROOM** |

**Arithmetic and allocation evidence:**
- **Stack path:** `0x91580` does `sub sp,sp,#0x5e0` (`0x9159c`), zeroes `[sp+0xc, sp+0x5cc)` with length `0x5c0` (`0x915d4`, `0x915e0`), then `0x916a4` passes `x2=sp+0xc` to wrapper `0x94320`. The frame ends at `x29=sp+0x5e0`; the `0x5c0` buffer ends at `sp+0x5cc`; `B+0x5c0/0x5c1` = `sp+0x5cc/0x5cd`; `0x14` bytes of frame headroom exist from buffer end to `x29`, and `0x12` bytes remain after the last read. The prologue saves `x20..x29` at `[x29, x29+0x60)` above `x29`; `sp+0x5cd` stays `0x13` bytes below `x29`, so saved registers are not touched. The same `sp+0xc` buffer is passed to `0x94c20` at `0x91720` (`mov w1,#9`, `add x2,sp,#0xc`), which stores it as `event+0x10`. However, `0x94c20` builds **event type 9** (`stp w1,w8,[sp,#8]`), while the `0x90ce0` call in handler `0x8e360` requires **event type 10** (table index 9 → `0x8e484`), and the other five handler call sites require **event type 11** (`0x8e7d0` index 10 → `0x8e904`; `0x8ebd0` case `0xb` → `0x8eed0`; `0x8f3f0` index 10 → `0x8f514`; `0x8f900` index 10 → `0x8fa7c`; `0x8ff60` index 10 → `0x903f4`). The producer(s) of event types 10 and 11 are addressed in the round-2 addendum below (none exists in the image; the two `0x90ce0` direct calls are dead-gated).
- **0x90ce0 copy source:** before the six `0x94380` calls, `0x90ce0` copies `0x5c0` bytes from `x20=[event+0x10]` into `slot+0x31b9` (`0x90eb0`–`0x90ec0`). The six parser calls scan the bounded slot destination, but the **copy itself** reads `0x5c0` bytes from the `event+0x10` source; that source is dead-gated per the round-2 addendum (no producer of event type 10/11 exists; every node-derived event carries payload 0 and would fault at `0x90d04` before this copy).
- **Ghidra/REA cross-check:** Ghidra 12.2 pseudocode for `0x94c20` (type 9, only caller `0x91720`), `0x94a20` (dispatches incoming event; re-dispatches types 2 and 1 on state change), and `0x947b0` (initial type 1) shows only event types 1, 2 and 9 at the four `vtable+0x10` call sites (`0x948a4`, `0x94abc`, `0x94b80`, `0x94bd0`). No code at these sites constructs event type 10 or 11. The only unresolved route is callback `0x948c0` (`param_2+0x28` forwarded to `0x94a20`), whose invoker and event contents were not resolved at that time (`PHASE11_04_REA_GHIDRA_ADDENDUM.md`); the round-2 addendum below resolves the invoker and the producer question.
- **Slot path:** `0x8d470` constructs each `0x4360` DHCP slot object: `strb`/`memset` include `w20=0x3178` and `w2=0x601` (`0x8d5dc`, `0x8d624`), i.e. `[slot+0x3178, slot+0x3779)` zeroed. `0x90ce0` copies `0x5c0` bytes into `slot+0x31b9` (`0x90eb0` `#0x31b9`, `0x90eb8` `#0x5c0`) and calls `0x94380` with that B. `0x8da00` calls the parser with `x1=x9+0x31b9` (`0x8da5c`, `0x8da6c`); it has two callers, `b 0x8da00` at `0x929d0` (tail of `0x928f0`) and `bl 0x8da00` at `0x92ba0` (inside `0x92a40`), both computing `x9 = base + 0x5120 + slot*0x4360` with slot ≤ 1. `B+0x5c0 = slot+0x3779` is exactly the end of the zeroed `0x601` region; the maximum read `B+0x5c1 = slot+0x377a` is one byte beyond that region but `0xBE5` bytes before the end of the `0x4360` slot (`0x4360−0x377b`).
- **Container layout:** `0x8d3d0` initializes the global DHCP object at `0xbe2000`: it calls `0x8d470` at `+0x5120` and `0x9480` (`0x8d41c`, `0x8d428`) and constructs the next subobject at `+0xd7e0` via `0x88980` (`0x8d434`). `0x5120 + 2×0x4360 = 0xd7e0`: the two slots end exactly where the next subobject begins. `0x928f0` and `0x92a40` bound the slot index `[x1+4] ≤ 1` and compute `base + 0x5120 + slot*0x4360` (`0x92900`–`0x92914`; same arithmetic at `0x92ba0`).
- **Known path:** `0x916a4` → `0x94320` → `0x94020` passes the same `sp+0xc` stack buffer; the known read at `B+0x5c0/0x5c1` is inside frame headroom, not a physical out-of-bounds read. The eight bounded parser callers above were audited independently and do not inherit that conclusion by assumption; the two `0x90ce0` direct calls are dead-gated behind event types 10/11 (round-2 addendum below).

#### Round-2 addendum — callback invoker and event-type 10/11 producer (2027-01-01)

**Callback `0x948c0` invoker (VERIFIED).** `0x947b0` (DHCP slot initializer; called from `0x8d944`/`0x8d984`) installs the callback and its argument in the slot object:
- `0x94830 adr x12,#0x948c0`; `0x94844 stp x21,x12,[x20,#0x68]` -> `[slot+0x68]=slot+0x60` (list sentinel), **`[slot+0x70]=0x948c0`**.
- `0x9483c stp x20,x22,[x20,#0x78]` -> **`[slot+0x78]=slot`** (callback argument), `[slot+0x80]=slot+0x98` (0x50-byte node pool).
- `0x948c0` itself is a 2-instruction adapter: `add x1,x1,#0x28; b 0x94a20` (event at `node+0x28`).

The invoker is the DHCP worker loop `0x92a40` (thread entry `0x924c0` = `b 0x92a40`, created at `0x9245c` via `0x67290`):

| Site | Function | Sequence | Meaning |
|---|---|---|---|
| `0x92c28` | `0x92a40` | `ldp x8,x0,[x21,#0x10]; mov x1,x20; blr x8` | event-queue path; `x21=[node+0x10]=slot+0x60` -> `x8=[slot+0x70]=0x948c0`, `x0=[slot+0x78]=slot`, `x1=node` |
| `0x92c6c` | `0x92a40` | same | second queue path (sentinel `D+0x460`) |
| `0x92d84` | `0x92cd0` | `ldp x8,x0,[x23,#0x10]; mov x1,x20; blr x8` | timer-queue drain; `0x92cd0` is called from `0x92ab0` inside `0x92a40` |

So the callback is invoked as `0x948c0(slot, node)` and `0x94a20(slot, event)` dispatches through the slot vtable (`0x174a08+0x10 = 0x8db90`, state dispatcher).

**Event-type producers (VERIFIED enumeration).** All direct `BL`/`B` targets to every event constructor were enumerated by raw scan; no constructor is address-taken (no 8-byte pointer literal or table). One constructor has a mid-function entry (`0x94990`, after the `0x94984` assert thunk) and was found by scanning every call target in `0x94800..0x95000`:

| Constructor | Call sites | Event types | Payload `[event+0x10]` |
|---|---|---|---|
| `0x94a20` self (stack event) | `0x94b70`, `0x94bc0`, `0x9488c` | 2, 1 | stack temp |
| `0x94c20` | `0x91720` only (`w1=9`) | 9 | **non-zero**: `x2=slot+0xc` (0x5c0 buffer), `x3=sp+0x5cc` |
| `0x94910` | 10 sites: `0x8d9d8`(17), `0x8db4c`(13), `0x8e2c0`, `0x8ea60`, `0x8f328`, `0x8f75c`, `0x8fd8c`, `0x8fddc`, `0x90260`, `0x90488` (all 5) | 5, 13, 17 | 0 (`stp xzr,xzr,[x8,#0x30]`/`[#0x40]` at `0x9494c`/`0x94954`) |
| `0x94990` | 5 sites: `0x8e174`, `0x8ef80`, `0x8f3b4`, `0x8ff04`, `0x904d8` (all 18) | 18 | 0 (`stur xzr,[x8,#0x34]`/`[#0x3c]` at `0x949d0`/`0x949d4`) |
| `0x94c50` prebuilt nodes | `0x8d8c0`(5), `0x8d8d4`(8), `0x8d8e8`(14), `0x8d8fc`(15), `0x8d910`(16) | 5, 8, 14, 15, 16 | type fixed by builder |
| `0x94c80` timer insert | 11 sites | no type write | - |
| `0x94ca0` queue move | 48 sites | no type write | - |
| `0x939ec` poll completion (`0x936e0` from `0x92fd0`) | - | `[entry+0x20]` (field writer not located) | 0 (`stur xzr` `+0x2c/+0x34/+0x3c/+0x44`; `str wzr +0x4c`) |

No site in the image writes event type **10** (`0xa`) or **11** (`0xb`). `0x94a20` has exactly two call sites (`0x948c4`, `0x94c40`); `0x94c20` has exactly one (`0x91720`, immediate `w1=9`); `0x90ce0` has exactly six direct callers (`0x8e488`, `0x8e904`, `0x8eed0`, `0x8f514`, `0x8fa7c`, `0x903f4`), all inside state-handler event blocks for types 10/11 (state-3 table `0x12d996`: ev 10 -> `0x8e484`; state-4 table `0x12d9a8`: ev 11 -> `0x8e900`).

**Payload gate at `0x90ce0`.** `0x90cf8 ldp x20,x23,[x1,#0x10]`; `0x90d04 ldr w0,[x20,#4]`; `0x90de0 ldr w0,[x23]`. Only `0x94c20` (type 9) supplies a non-null `[event+0x10]`; every node-producing path (`0x94910`, `0x94990`, `0x939ec`) zeroes it and the prebuilt-node types are fixed to {5,8,14,15,16}. An event of type 10/11 from any located producer would therefore fault at `0x90d04` before the parser is called.

**Conclusion Area 1:** eight of the ten direct parser `BL` sites are bounded destination-wise (stack frame or slot object) and no physical out-of-bounds read is proven for them. The other two (`0x90dd8`, `0x90e54`) and the six `0x94380` calls from `0x90f00` are behind handler-table slots for event types 10/11 that no code in the 23.6.0 `bsdsocket` image constructs; the only dynamic-type route (poll entry `+0x20`) has payload 0. The `[event+0x10]` provenance question for this path is therefore **statically dead-gated**, not merely UNKNOWN. Residual: the writer of poll-entry `+0x20` was not located (UNKNOWN) and is moot for the parser because the payload is zero. The logical-boundary read at `B+0x5c0/0x5c1` remains a code property; no security consequence is demonstrated. **Status: DONE (static).**

---

## 3. AREA 2 — NIFM DISPATCH RECONCILIATION

### Findings sheet

**Artifact:** `nifm` flat image `c36ba0e9…` (653,260-byte main `c149c8dd…`). The six ProcessMessage functions and tables were re-derived from the flat bytes.

| PM | Command range | Rows | Implemented | Default-error rows | Evidence |
|---|---|---:|---:|---|---|
| PM1 | 0–4 | 5 | 5 | 0 | compare chain `0x32680`–`0x3269c` (`cmp w4,#1..#4`), dispatcher `0x32660`; targets `0x327bc, 0x32910, 0x32ab0, 0x326f4, 0x32c10` |
| PM2 | 4–5 | 2 | 2 | 0 | ProcessMessage `0x81e50` checks `[msg+8]` against 5 → `0x82130` and 4 → `0x81f90` (`0x81e9c`, `0x81ea4`) |
| PM3 | 1–57 | 57 | 56 | 1 (cmd 3) | `0x82440` `sub w8,w4,#1; cmp w8,#0x38; b.hi 0x82544`; byte table `0xe5511`, base `0x82464`; index 2 byte `0x38` → stub `0x82544` |
| PM4 | 0–5 | 6 | 6 | 0 | compare chain `0x879f0`–`0x87a64`; targets `0x87b24, 0x87bdc, 0x87a0c, 0x87bc4, 0x87c50, 0x87a6c` |
| PM5 | 0–26 | 27 | 26 | 1 (cmd 7) | `0x88190 cmp w4,#0x1a; b.hi 0x88e58`; u16 table `0xe554a`, base `0x881bc`; index 7 `0x0327` → `0x88e58` |
| PM6 | 0–2 | 3 | 3 | 0 | dispatcher `0x899b0`: `cmp w4,#2` → `0x89a00`, `cmp w4,#1` → `0x89d20`, `cbz w4` → `0x89b70`; default `0x1BA0A` at `0x89a3c` |
| **Total** | | **100** | **98** | **2** | |

- **Reconciliation of “57 / 56 / 98 / 42”:** PM3 has 57 in-range IDs, but command 3 is the default-error row (`0x82544`), so 56 implemented. Total implemented = 5+2+56+6+26+3 = **98**. The earlier “remaining 42” is exactly the implemented rows outside PM3: 5 (PM1) + 2 (PM2) + 6 (PM4) + 26 (PM5) + 3 (PM6) = **42**. No unreconciled remainder exists.
- **Default error value:** PM3 default `0x82544` sets `w0=0xba0a; movk w0,#1,lsl#16` → `0x0001BA0A`; PM5 enters `0x88e58` with `w0` already loaded as `0x0001BA0A` at `0x88188`. Both are error returns, not handlers. Stub arithmetic: PM3 `0x82464 + 4×0x38 = 0x82544`; PM5 `0x881bc + 4×0x327 = 0x88e58`.
- **Prior address convention:** the older 1,195,992-byte `nifm` image retained the `0x100` NSO header; addresses in that report were `0x100` high. This report uses the headerless 1,195,736-byte flat image. One prior mislabel was also corrected: the PM2 dispatcher is `0x81e50` (with `0x81f90` being the cmd 4 handler), not “dispatcher beginning `0x81f90`”.
- **Disposition of every row:** `PHASE11_04_NIFM_ALL_ROWS.tsv` has all 100 rows. The only static client evidence remains the bounded five-command matrix sample: PM3 cmd 1 (`0x82550`), PM3 cmd 5 (`0x82a30`), PM4 cmd 0 (`0x87b24`), PM4 cmd 2 (`0x87a0c`), PM4 cmd 5 (`0x87a6c`). These 5 are marked `P1-known-client-pair`; the other 93 implemented rows are `P2-unexamined-no-client-evidence` (client evidence UNKNOWN); the 2 default rows are `NO_HANDLER_DEFAULT_ERROR` (their `followup_priority` column is P2 by default and they have no handler).
- **No runtime claim:** a static table pair does not prove a client invokes the command at runtime; no runtime invocation is asserted.

**Conclusion Area 2:** counts reconcile exactly; **Status: DONE** for the dispatch-table audit. Client coverage beyond five bounded static pairs remains UNKNOWN by design.

---

## 4. AREA 3 — PROXY EASY-HANDLE REUSE LIFECYCLE

### Findings sheet (23.6.0 `webkit_wkc.nro.decompressed` `40cd225a…`, `oss_wkc` `59ce5118…`, `peer_wkc` `c4426f6f…`)

- **WKCPrefs defaults (constructor `0x19277d4`–`0x19277f4`):** `str xzr,[x19,#0x1b8]` (CA path NULL), `mov w8,#0x101; strh w8,[x19,#0x1b0]` → `+0x1b0=1`, `+0x1b1=1` (proxy verification enabled by default).
- **Setters:** `verifyProxyCert(bool)` `0x1a83fa4` masks `&1` and stores to `[prefs+0x1b1]`; `setProxyRootCAFile(const char*)` `0x1a83fc4` allocates a string, stores it at `[prefs+0x1b8]` and releases the old reference. **Internal calls: 0 BL/B; 1 pointer ref each = its own dynamic-symbol `st_value`.** **External imports: 0 in the 77 examined NSO0 images (plus whole-tree raw grep)**; systemWeb/openWeb/LibAppletOff import `setProxy` only.
- **Easy handle create/reuse:** request setup `0x19348c8` loads `[x19+0x2e0]`; if null, `0x19348d0 bl 0x1aa02f0` (`wkc_curl_easy_init`) and stores; if non-null (`0x19348cc cbnz`) it reuses the existing handle. There is **no `wkc_curl_easy_reset` symbol/export/import** in 23.6.0 core_3 webkit/oss/peer (the prior correction notes a reset exists in `core_0` `0xc640`; core_0 23.6.0 NROs were missing from `extracted_nros` but are present in `switch.zip`).
- **23.6.0 core_0 variant (from `switch.zip`):** core_0 `webkit_wkc` SHA-256 `75e12c89…` has `WKCPrefs::setProxy(bool, const char*, int, bool, const char*, const char*, const char*)` (fourth argument **bool**, not ProxyType) and **no** `verifyProxyCert` or `setProxyRootCAFile` symbols; it has `WKCWebKitSSLRegisterCRL` at `0xe2c7f0` but no `crls.pem`/`cacerts.pem` strings. core_0 `oss_wkc` (`3dcaf509…`) exports `wkc_curl_easy_reset` at `0xc640`, but core_0 webkit imports no such symbol and no BL/B call to `0xc640` was found in core_0 oss. The asymmetric verify/ProxyType path is therefore a **core_3** property; the reset export exists in core_0 oss but is not used by the examined core_0 webkit path.
- **Proxy object option `0x2714`:** set in the proxy block (`0x1935750`/`0x1935760`, and second setup path `0x19171f4`) only when the flag/bit condition and non-empty proxy string hold; when proxy is disabled/empty the branch at `0x19357d0` skips `setopt(0x2714, NULL)`. A previously-set proxy object can therefore remain on a reused handle (Phase10_04 confirmation).
- **Destroy:** on setopt error `0x1934b58 ldr x0,[x19,#0x2e0]; 0x1934b5c bl 0x1aa0350` (`wkc_curl_easy_cleanup`), then `str xzr,[x19,#0x2e0]` at `0x1934b60`. Other cleanup call sites exist (`0x1916eb8`, `0x1917864`, `0x1927d34`, `0x192eb90`, `0x1934558/84`, `0x193c580`, `0x193d9ac/da30`); not every request-destruction path was traced → PARTIAL.
- **Per-request zeroing:** after handle acquisition the routine clears request fields `[x19+0x2e8]`, `[x19+0x110]`, `[x19+0x2f0]`, `[x19+0x2f8]`; this does not reset the easy handle’s options.
- **Option application per setup (`0x1934898`–`0x1935b30`):** 49 `wkc_curl_easy_setopt` calls. Relevant IDs: `0x3b` (proxy port), `0x65` (proxy type, `ProxyType==8` → 8; `==1` → 1 plus `0x54` (HTTP_VERSION)=1; other → 101=0), `0x2806` (proxy CAINFO), `0xf8`/`0xf9` (proxy SSL verify peer/host), `0x2734` (10036), `0x2751` (CAINFO=10065), `0x27b9` (CRLFILE=10169), `0x275c`, `0x4e8c` (SSL_CTX_FUNCTION=20108), `0x277d`, `0x20`, `0xac`, plus 27 other option IDs (`PHASE11_04_PROXY_STATE.tsv`).
- **Asymmetry (code-verified):** verify branch at `0x1935a04`: if `+0x1b1==1` and `+0x1b8` non-null/non-empty → `setopt(10246, path)` at `0x1935a3c`; if `+0x1b1 != 1` → `setopt(248,0)` `0x1935a70/78` and `setopt(249,0)` `0x1935a84/8c`. The true branch neither restores 248/249 nor clears 10246 when the path is empty; the false branch does not restore an old 10246.
- **Proxy type gating:** only `ProxyType==8` (`0x19359c8 cmp w8,#8; beq 0x19359f8`) reaches the verify branch. `ProxyType==1` sets 101=1 and 84=1; all other types set 101=0 and skip the verify branch. Prior correction says retail applets pass type 0; **23.6.0 applet call arguments were not independently re-traced** (import-only scan) → PARTIAL.
- **Proxy auth:** `0x1935a94 ldrb w3,[x22,#0x1b0]; cmp #1; beq 0x1935ab0` skips the helper; otherwise calls `0x19364c4(handle, prefs+0x198)`. The prior correction describes `+0x1b0` as a login-method field, not an enabled flag; the gate is verified, the helper’s internal option IDs were not fully decoded.
- **Which state can survive on a reused handle:** every setopt is stored into the handle by the `wkc_curl_easy_setopt` adapter (`0x7a418` in oss → dispatcher `0x796a8`; 23.6.0 oss is byte-identical to 23.5.0, where 68 persistent handle stores were verified). Therefore, absent an overwrite or cleanup: proxy type is re-applied each setup (no stale type); proxy TLS `248/249` can remain 0 after a `false→true` transition; a previous `10246` CA path can remain when the path becomes empty; proxy credentials set by the auth helper can remain if `+0x1b0==1` later skips the helper; headers/cookies/connection-related options set via `setopt` persist on the handle (libcurl semantic), but the routine re-applies 49 options and the exact per-option mapping beyond the listed IDs was not fully decoded. **No reset API exists in the examined cards.**

**Round-2 — 23.6.0 applet `ProxyType` arguments (VERIFIED).** In the 23.6.0 `systemWeb` and `openWeb` flats the typed import `_ZN3WKC8WKCPrefs8setProxyEbPKciNS0_9ProxyTypeES2_S2_S2_` exists as an UND dynsym (idx 388 / 391) with one JUMP_SLOT (`0xb88c18` / `0xb81c30`) and PLT stubs `0x8fe790` / `0x8fa010`. Both applets have exactly two `BL` sites to the stub and both pass **`w3=wzr` (ProxyType 0)**:
- `systemWeb`: `0x82ca14` (enable: `w0=1`, `x1=host string`, `w2=u16 port`, `x4/x5` user/pass, `x6=0`) and `0x82cb00` (disable: `w0=0`, all pointer args 0).
- `openWeb`: `0x833700` and `0x8337ec`, same pattern.
The enable caller (systemWeb function `0x82c910`) takes the values from `0x83e128`, which parses the NIFM proxy-setting reply: enabled byte at `+0`, host string at `+8`, u16 port at `+0x18`, auth-mode byte at `+0x1a`, user string at `+0x20`, pass string at `+0x30`; when the auth-mode byte is not 1 the caller zeroes `x4`/`x5` (`0x82c978`–`0x82c9fc`). With ProxyType 0 the webkit request setup writes `0x65`->0 and the verify branch keeps its default (`+0x1b1=1`); the TLS-weakening branch is not reached.

**Round-2 — handle lifecycle sites (VERIFIED counts; one open error-path question).** In 23.6.0 `webkit_wkc`: `wkc_curl_easy_init` (import 0x1aa02f0) has 3 `BL` sites (`0x1916df8`, `0x19348d0` in request setup entry `0x193487c`, `0x193d8c8`); `wkc_curl_easy_cleanup` (import 0x1aa0350) has 10 `BL` sites (`0x1916eb8`, `0x1917864`, `0x1927d34`, `0x192eb90`, `0x1934558`, `0x1934584`, `0x1934b5c`, `0x193c580`, `0x193d9ac`, `0x193da30`); the setup entry has 9 `BL` callers. Most cleanup sites explicitly clear the handle pointer (`str xzr`), but the two error-path cleanups at `0x1934558`/`0x1934584` (function `0x193336c`..`0x19334c8`) show no store to `[x27+0x2e0]` in the nearby window; whether this leaves a stale handle pointer for a later reuse is **UNVERIFIED** (static open question, not a claim). No `wkc_curl_easy_reset` string in the image.

**Round-3 — error-path trace (`PHASE11_04_AREA3_ERRORPATH_TRACE.tsv`).** Full trace of the two cleanups: `0x1934554 ldr x0,[x27,#0x2e0]; 0x1934558 bl 0x1aa0350; 0x193455c cmp x20,x26; b.ne 0x1933414; b 0x1934594` → `bl 0x1aa0a20` → `b 0x1933414` → epilogue `0x1933490` → `ret 0x19334c8`; same shape at `0x1934580`–`0x193459c`. No store to `[x27,#0x2e0]` exists anywhere in the function (only loads at `0x1933648`, `0x1933828`, `0x1934554`, `0x1934580`) and no setup call (`0x193487c`) follows either cleanup. The setup entry is called 8× inside this function (`0x193361c`, `0x1933a28`, `0x1933ba4`, `0x1933bd4`, `0x1933cc0`, `0x1933cec`, `0x1933d00`, `0x19345a8`) plus once at `0x1930678`, all on entry/retry paths that complete before the cleanup branch. `0x193336c` has exactly one direct caller (`0x194358c`, in function `0x1943380`, itself called from `0x1206540`). So the dangling field is real on this exit path, but a *later reuse* needs a second invocation of `0x193336c` on the same impl — not demonstrated; remains UNVERIFIED.

**Conclusion Area 3:** the stale-option mechanism is real in code, but in the examined 23.6.0 artifacts no retail caller invokes `verifyProxyCert(false)` or `setProxyRootCAFile()`, only ProxyType 8 reaches the verify branch, and the 23.6.0 applets pass ProxyType 0, so the disabling sequence is not demonstrated; core_0 has no setters and uses a bool `setProxy` argument. The applet `ProxyType` question is closed; the create/reuse/no-reset/cleanup lifecycle sites are enumerated. **Status: PARTIAL (open: whether error-path cleanup at `0x1934558`/`0x1934584` leaves `[req+0x2e0]` non-NULL for later reuse; 49 setopt IDs partly decoded; fork defaults unknown; not shown to be a static limit); runtime UNKNOWN.** No TLS-bypass claim is made.

---

## 5. AREA 4 — TLS/CRL RETAIL INVOCATION

### Findings sheet

| Step | Address / artifact | Evidence | Status |
|---|---|---|---|
| Registration export | webkit `0x1a9a7c8` `WKCWebKitSSLRegisterCRL` (size `0x1c`) | export symbol; wrapper forwards to `wkcSSLRegisterCRLPeer` via GOT `0x20f8cb8` | VERIFIED |
| Internal callers of registration export | webkit `.text` | raw BL/B scan: **0**; one 8-byte pointer ref `0x1adcef0` = own symbol-table entry | VERIFIED |
| External imports | 77 NSO0 images + whole-tree raw grep | `WKCWebKitSSLRegisterCRL` absent from all; systemWeb/openWeb import only `WKCWebKitSSLRegisterBlackCert` + `WKCWebKitSSLRegisterRootCA`; LibAppletOff imports rootCA | VERIFIED (scope stated) |
| Peer writer | peer `0xd594` `wkcSSLRegisterCRLPeer` | raw BL/B scan in peer: 0 callers; checks sentinel, null, length≥0x2e, forwards to `0x0d1c0` helper | VERIFIED |
| Registry query | peer `0xde60` `wkcOsslCRLIsRegistPeer` | loads sentinel `0x2571ff79` at `0x109648`; reads head at `+0x20`; returns 0 when sentinel matches and head==head address (empty), 1 otherwise; arguments ignored | VERIFIED |
| CRL gate | webkit `0x193e220 bl 0x1aa0320`; `0x193e224 tbz w0,#0` | if bit0 set → `0x193e228-0x193e238` `setopt(10169, "\|openssl_peer/crls.pem" @ 0x1b76885)` | VERIFIED |
| Curl CRL load | oss `0x95668-0x95688` | CRL file configured (`x23!=0`): `X509_STORE_add_lookup` `0x43df9c`; `X509_load_crl_file(...,1)` `0x43b8e0` | VERIFIED (capstone, matches prior Ghidra) |
| CRL flags | oss `0x956c0`, `0x956e4`, `0x956dc` | loaded → `0x800c` (TRUSTED_FIRST\|CRL_CHECK\|CRL_CHECK_ALL); no CRL file → `0x8000` (TRUSTED_FIRST), optionally `0x80000` (PARTIAL_CHAIN); load failure → log + `0x52` = `CURLE_SSL_CRL_BADFILE` | VERIFIED |
| Explicit flags call in webkit | webkit `0x193e5b8`–`0x193e5c4` | mask = `[x22+0x4b5]<<24 \| [x22+0x4b6]<<25`; bits 0x4/0x8 (CRL_CHECK/ALL) never set at this call | VERIFIED |
| Verify callback | webkit `0x19424d0` (set at `0x193e598`, pointer `0x19424d0` via `0x193e590 add x2,#0x4d0`) | `0x19428a0 cmp w8,#3`; `0x19428a8 mov w19,#1`; `0x19428ac str wzr,[x20,#0xb0]`: if result is 0 and `ctx->error==3` (`UNABLE_TO_GET_CRL`), accept and clear error | VERIFIED |
| Shipped-path gate state | no caller of registration | registry empty → query returns 0 → `CURLOPT_CRLFILE` not set → oss takes no-CRL-file path `0x8000` → no CRL check → callback error-3 branch dormant | INFERRED from verified caller scan; runtime NOT TESTED |

- **Distinction:** CRL registration API exists and is verified in code, but **no retail caller was found** in the examined 23.6.0 title mains or inside webkit/peer. Therefore revocation checking is **not active** in the examined retail configuration (no CRL file configured).
- **If registration were activated** (e.g. a future/unexamined caller), the code path would load `|openssl_peer/crls.pem` and set `CRL_CHECK|CRL_CHECK_ALL`; a missing issuer CRL would then hit the callback’s error-3 override and **fail open** (accept), while a CRL file load failure returns `CURLE_SSL_CRL_BADFILE` (`0x52`) and is fail-closed. This is a code-proven **candidate**, runtime-unconfirmed and retail-unreached.
- **File availability:** the `switch.zip` namelist (136,372 entries) contains **no** `crls.pem` or `cacerts.pem` file; the strings occur only inside the webkit NRO. If `CRLFILE` were set by a future/unexamined registry, the load would hit the missing-file path (fail-closed `0x52`), not the fail-open callback branch.
- **Related config gate:** `wkcOsslCertfIsRegistPeer` bit0 (call at `0x193e620`) controls `cacerts.pem` loading; not re-traced further here. The `X509_VERIFY_PARAM_set_flags` call at `0x193e5c4` cannot set CRL bits by construction. Phase 10 confirms a **second setup path** at `0x1916f80` that sets `0x2751` at `0x1916fdc` and `0x27b9` at `0x1916ffc` after the same peer predicate; this is consistent with the gate above and does not add a caller.

**Conclusion Area 4:** registration verified; no retail caller; CRL_CHECK is not set at the examined webkit explicit-flags site, and the only CRL_CHECK-setting path is the curl CRL file path gated by the empty registry. The `crls.pem` file is absent from the `switch.zip` tree, so an activated registry would fail closed (`0x52`) before the fail-open callback can run. **Status: DONE (static); runtime NOT TESTED.**

---

## 6. AREA 5 — SETTINGS NETWORK-CONFIGURATION VALIDATION

### Findings sheet

**Binary evidence (settings flat `8b61f643…`):** `set:sys` dispatcher `0x2EB30` maps commands 1 and 2 through byte table `0x8873C`; cmd 1 handler `0x2F070`, cmd 2 handler `0x2F200` (the SwitchBrew/libnx context names them **SetNetworkSettings** and **GetNetworkSettings**). Binary proof of the record shape: 0x1b0-byte records built/copied field-by-field.

- **Handler cmd 1 (`0x2F070`):** obtains request `+0x10` descriptor `{ptr,size}`; computes count = `size / 0x1b0` using reciprocal multiply `0x97b425ed097b425f`, `umulh`, `lsr #8` (`0x2f0f8`, `0x2f0fc`); calls impl vtable `+0x28` → `0x26BF0` → `0x11A90` → `0x21980`.
- **Handler cmd 2 (`0x2F200`):** same count transform (`0x2f28c`, `0x2f294`); calls impl vtable `+0x30` → `0x26C00` → `0x11920` → `0x21690` (output path).
- **Consumer `0x21980` (Set):** clamps count `max(0,count)` then `min(count,0x20)` (`0x2199a0`–`0x2199a8`); loops `count` records of `0x1b0` bytes (`0x21c44`), copying a `0x400`-byte template (`0x219e4`) then each field at fixed width via `0x11270` (bounds-checked destination copy; nonzero return aborts). **No per-field value validation is present in this function.**
- **Consumer `0x21690` (Get):** clamps the requested count to `0x20`, reads stored records, writes fields to the client buffer at fixed widths; returns through the framework output descriptor.
- **Field map (offset/size, matches libnx `SetSysNetworkSettings`, 0x1B0 total):**

| Field | Off | Size | Settings boundary validation |
|---|---:|---:|---|
| name | `0x00` | `0x40` | fixed copy; no NUL/encoding check |
| uuid | `0x40` | `0x10` | fixed copy |
| connection_flags / wired_flag / connect_to_hidden | `0x50/54/58` | 4 each | copy only; no bitmask/range check |
| access_point_ssid | `0x5c` | `0x20` | fixed copy; no NUL check |
| access_point_ssid_len | `0x7c` | 4 | **copy only; no check ≤0x20** |
| access_point_security_type / standard | `0x80/84` | 4 each | copy only; no enum check |
| access_point_passphrase | `0x88` | `0x40` | fixed copy; no NUL check |
| access_point_passphrase_len | `0xc8` | 4 | **copy only; no check ≤0x40** |
| auto_settings | `0xcc` | 4 | copy only; no bitmask check |
| manual_ip_address / subnet / gateway | `0xd0/d4/d8` | 4 each | copy only; no IPv4/contiguous-mask check |
| primary_dns / secondary_dns | `0xdc/e0` | 4 each | copy only; no address check |
| proxy_flags | `0xe4` | 4 | copy only; no bitmask check |
| proxy_server | `0xe8` | `0x80` | fixed copy; no NUL/length check |
| proxy_port | `0x168` | 2 | copy only; no range check (u16) |
| proxy_autoauth_user / pass | `0x16c/18c` | `0x20` each | fixed copy; no NUL check |
| mtu | `0x1ac` | 2 | copy only; no range check (u16) |
| padding2 | `0x1ae` | 2 | not copied by `0x21980` field list |

- **Persistence:** cmd 1 consumer runs inside settings-store object acquisition (`0x1ceb0`), `0x112b0`/`0x10b20`/`0x10e10` commit path and dirty-event signalling; stored fields are the raw fixed-width copies. No semantic normalization/validation occurs before storage.
- **ACL / consumers:** 23.6.0 NPDMs contain `set:sys` in bsdsocket, nifm, wlan.autogen, netConnect, systemWeb and openWeb (NPDM string scan). NIFM contains code at `0x66d80` that builds `0x1b0`-byte records with the same field offsets from an array of internal objects (fields at `+0x50/+0x54/+0x58/+0x5c/+0x7c/+0x80/+0x84/+0x88/+0xc8/+0xcc/+0xd0/+0xd4/+0xd8/+0xdc/+0xe0/+0xe4/+0xe8/+0x168/+0x16c/+0x18c/+0x1ac`), consistent with NIFM being a producer/consumer of these records. The web applets read the NIFM proxy setting (`GetCurrentProxySetting` string in systemWeb/openWeb) and call `WKCPrefs::setProxy`; the exact data flow from `set:sys` fields → NIFM → DHCP/proxy is **not fully traced** in this task.
- **Downstream consumer found (NIFM):** functions `0x8f970`, `0x8fa10`, and `0x8fb10` copy NetworkSettings-style records into NIFM structures; at `0x8fbd0` the internal SSID length byte is clamped with `cmp #0x20; csel` before the `0xce940` copy, then the remainder is zero-padded (`0xceac0`); the passphrase bytes at `x19+0x13a` are copied fixed-width and its length byte (`x19+0x17a`) is stored without a length-driven copy. No unbounded copy in this consumer; the full `set:sys`→NIFM→DHCP/proxy chain remains **PARTIAL**.
- **Observation (candidate, not a vulnerability):** SSID/passphrase length fields, proxy strings/port/MTU and IP/DNS fields are persisted without length/range/type validation; unsafe downstream use requires a consumer that trusts these fields without clamping. The NIFM SSID consumer clamps; no unsafe consumer use is demonstrated here.
- **Unchecked details:** the handler derives count by `floor(size/0x1b0)` (magic multiply); whether non-multiple trailing bytes are rejected was not separately tested. `padding2` (`0x1ae`) is not copied by the `0x21980` field list; whether `0x21690` emits template/padding bytes was not verified.

**Round-2 — NIFM<->applet network-settings conversion (structure VERIFIED; full chain still open).**
- NIFM `0x8fa10` (callers `0x8aea4`, `0x8b568`) converts a `0x190`-byte network-setting struct (`x1`; built by `0x6f450` from the NIFM object field `+0x2fad0` in `0x8ae40`) into a larger binary struct (`x0`): flags at src `0x50`/`0x54` stored as bytes at `[x0+0x112]`/`[0x113]`, SSID copied NUL-bounded (cap 0x3e/0x3f) from src `0x59`, and the tail copied by `0xce940` with length `0xc2` from src `0xcc` to `x0+0x13a`. The layout shares offsets with the `0x1b0` `set:sys` record prefix but the source is `0x190` bytes, so the earlier "0x1b0 record → wire" label is corrected: `0x8fa10` is 0x190→binary; `0x8fb10` is the inverse binary→0x190. No semantic validation in these copies.
- NIFM `0x8fb10` (callers `0x8b608`, `0x8b854`, `0x8f3c0`) converts the wire struct to a `0x190` struct (same clamp `0x20` at `0x8fbd0` for SSID, `[x19+0x17a]` length stored without length-driven copy).
- Applet side: `0x5e2120` acquires a `0x17c`-byte NIFM reply through an IPC wrapper (`0x5dda80`/`0x5e2040` family), `0x5e2200` mirrors the `0x8fb10` conversion into a `0x190` struct; `0x5e2040` copies `0xaa` bytes from `sp+0xea` (= `0x190` struct offset `0xe2`) as the proxy-setting slice. The enable caller then parses that slice at `0x83e128` and calls `setProxy(1, host, port, ProxyType 0, user, pass)` (see Area 3 round-2).
- Still not traced: which NIFM function stores the `0x1b0` record into the object that the IPC reply reads, and the exact IPC command path that returns the `0x17c`/`0x190` struct.
- Round-3 (VERIFIED mapping; `PHASE11_04_AREA5_NIFM_0x17c_DISPATCH.tsv`): the NIFM PM3 dispatcher is `0x82330` (block `0x82440`: `sub w8,w4,#1; cmp w8,#0x38`, byte table `0xe5511`, base `0x82464`). Command mapping: cmd 5 → `0x82a30`, cmd 6 → `0x82ba0`, cmd 8 → `0x82f60`, cmd 9 → `0x83110`, cmd 14 → `0x838e0` (prior PM3 table rows, re-checked against the branches); PM6 cmd 0 → `0x89b70`. The handlers that build a `0x17c` reply buffer are `0x82a30` (`0x82a44 mov w8,#0x17c`), `0x82f60` (`0x82f74`), `0x83110` (`0x83124`), `0x838e0` (`0x838f4`) and `0x89b70` (`0x89b84`).
- Round-3 (VERIFIED): the applet (systemWeb) nifm client wrapper table `0xb6a4d0` has slot 3 = `0x5deb90` (cmd 5, `w2=0x17c; w3=5`), slot 6 = `0x5dec30` (cmd 8, `w2=0x17c; w4=8`), slot 7 (`+0x38`) = `0x5dec60` (`add x0,x0,#8; mov w3,#0x17c; mov w4,#9; b 0x5e08f0`). The proxy-read path `0x5e2120` calls `[obj]->vtable+0x38` at `0x5e218c` → **nifm PM3 command 9** → handler `0x83110` (0x17c reply). The reply is converted by `0x5e2200` (wire→`0x190`) and sliced at `+0xe2` as before.
- Round-3 (VERIFIED, new): NIFM itself links a `set:sys` `ISystemSettingsServer` CmifProxy (strings `set:sys` @`0xebe38`, `ISystemSettingsServer` @`0xebea7`, type name @`0xec14e`) with client wrappers for **set:sys cmd 1 (`0xb6070`: `w3=1`, `mul x2,x9,#0x1b0`) and cmd 2 (`0xb6090`: `w4=2`, `mul x3,x9,#0x1b0`)** in vtable `0x11a540` (cmd1 @`0x11a568`, cmd2 @`0x11a570`). So NIFM has the Set/GetNetworkSettings client pair (0x1b0×count). No direct `adrp`/literal xref to that vtable was found yet, so the call site inside NIFM is still open.
- Round-3 (correction): the NIFM field `+0x2fad0` is **not** a plain setting struct. `0x8af40` calls `0x6f8b0(x0=obj+0x2fad0, ...)`, which locks a mutex at `+0x1570`, iterates a list at `+0x20` (count `+0x1c`) and calls per-entry virtuals (`[vt+0x80]`/`[vt+0x90]`). `0x8ae40` uses `0x6f450(obj+0x2fad0, sp)` only to export a `0x190` snapshot for the wire conversion; the writer of the underlying per-interface state is not identified.
- **Round-3 (VERIFIED — set:sys → NIFM record apply, closes the storage half):** (`PHASE11_04_AREA5_SETSYS_RECORD_APPLY.tsv`) NIFM's settings-client object (`vtable 0x11a540`, `GOT 0x11cc78 → 0x11a530`, built at `0xb5f58` in getter `0xb5e20`) exposes set:sys **cmd 2 GetNetworkSettings** (`0xb5ac0` → `0xb5d10` → `[vt+0x30]`=`0x11a570` → `0xb6090`: `w4=2`, `count×0x1b0`) and **cmd 1 SetNetworkSettings** (`0xb5b00` → `0xb5da0` → `0xb6070`: `w3=1`, caller `0x670f4`). NIFM `0x66230` (called at `0x661f8` from `0x65a40`, the init of singleton `0x227320` via `0x65920` ← `0x65814`) calls `0xb5ac0(obj+0x28248, 0x20)` at `0x6627c` (0x3600 buffer = 32×0x1b0) and applies every field of each record: flags `+0x50` (`0x6aac0`/`0x6aae0`), `+0x54` (vtable+0x18), hidden `+0x58` (`0x69970`), passphrase `+0x88`/len `+0xc8` (`0x69780`), auto `+0xcc` bits (`0x6a250`/`0x6a290`), IP `+0xd0` (`0x6a260`), mask `+0xd4` (`0x6a270`), gw `+0xd8` (`0x6a280`), DNS1 `+0xdc` (`0x6a2a0`), DNS2 `+0xe0` (`0x6a2b0`), **proxy_flags `+0xe4` bit0 → `0x6a2c0`, bit1 → `0x6a320`; proxy_server `+0xe8` → `0x6a2e0` (bounded byte copy into obj+0x22); proxy_port `+0x168` (ldrh) → `0x6a2d0` (`strh w1,[x0,#0x20]`); user `+0x16c` → `0x6a330`; pass `+0x18c` → `0x6a630`; mtu `+0x1ac` (ldrh) → `0x6a930`**. The singleton is later used at `0x76334`, `0x766dc`, `0x76708` (request state machine, `vt+0x10`/`vt+0x18` with the request as x1). So the set:sys `0x1b0` proxy fields do reach NIFM per-profile objects; still open: which of those objects feeds the `0x190` snapshot (`+0x2fad0` manager, `0x6f450`) that the PM3 cmd 9 reply exports.
- **Round-3 (VERIFIED — snapshot source mechanics, `PHASE11_04_AREA5_SNAPSHOT_SOURCE.tsv`):** the `0x190` snapshot that `0x8ae40` copies from `obj+0x2fad0` is produced by `0x6f450`: lock `+0x1570`, iterate list `+0x20` (count `+0x1c`), call `0x77480(entry, out)` per entry. `0x77480`: lock `entry+0x10`; require `[entry]->vt+0x10 == 3`; if `[entry+0x14]==1` → `memcpy(out, entry+0x770, 0x190)` (return 0), if `==2` → `0xd86e`, else `0xd46e`. So the snapshot is an embedded `0x190` field at `entry+0x770` of the active manager entry. `entry+0x770` is filled by `0x764e0(entry, x1, src, x3)` → `0x6aaf0(src, entry+0x770)` (zero 0x190 then fill from `src`: string at `src+0x18` cap 0x3e ...). The only caller of `0x764e0` is `0x6e408` in function `0x6e28c`: it takes `x22=[list+idx*8]` from a list at `x20+0x970` (count `[x20]`), sets `x24=[x22+8]`, `x23=[x22+0x10]`, and calls `0x764e0(x27, x23, x24, x21)` — so the snapshot comes from the source object `x24`. **Open:** whether `x24=[x22+8]` is one of the settings-manager profile objects (vtable `0x115680`) from `0x66230` — not yet established.
- **Round-3 (VERIFIED — snapshot fill uses virtuals; `PHASE11_04_AREA5_SNAPSHOT_FILL_VIRTUALS.tsv`):** `0x6aaf0(src, dst0x190)` fills the snapshot through the `src` object's virtuals: vt+0x58 → pointer (+8), 16 bytes → dst+0; ssid string `src+0x18` (cap 0x3e) → dst+0x10; vt+0x38 (`w&0xff`, table `0xe1494`) → dst+0x50; vt+0x10 (`ldr w0,[x0,#0x5c]`) → dst+0x54; `ldrb src+0x58/+0x59` → dst+0x58/+0x59; vt+0x20 → ptr, then `0x699a0(ptr, dst+0x5c)`; vt+0x40 → `src+0xd8`, then `0x6a970` copies `[ptr+8, 0xc2]` → dst+0xcc. The profile class vtable `0x115680` has matching slots (`+0x58`=0x20500 `add x0,x0,#8`; `+0x10`=0x69690 `ldr w0,[x0,#0x5c]`; `+0x40`=0x696b0 `add x0,x0,#0xd8`; `+0x38`=0xe950; `+0x20`=0x357a0) and the `0x66230` setters write `+0x18` (ssid via `0x6aa70`) and `+0x58/+0x59` (`0x6aac0`/`0x6aae0`) — consistent. Still unproven that `x24=[x22+8]` (candidate list `x20+0x968`, built around `0x6e000`–`0x6e268`, entry is a different object type) is an instance of vtable `0x115680`.
- **Round-3 (VERIFIED partial — registry source path, `PHASE11_04_AREA5_PROFILE_FACTORY2.tsv`):** the snapshot source comes from a **registry container `[this+0x6810]`**: `0x68d60(container, type5, idx)` / `0x68e30(container, type5)`. Container layout: counts at `+0x141a4`/`+0x1787c`/`+0x27fd4` (pointer arrays `+8` later); type 0/1/2 = the three arrays, type 4 = sum of all, type 5 = sum+1; an index beyond all arrays with `w1==5` returns the container itself. The candidate builder `0x6dfc0` stores entries `{w23 idx, x25=0x68d60(...), candidate}` and `0x6e28c` feeds `entry+8` (`x25`) into `0x764e0`→`0x6aaf0` as the snapshot source. A **second profile factory** at `0x67734` builds `0x1a8` objects with vtable `0x115680` (`0x67784`/`0x67798`), secondary vtable at `+0x60`, `[obj+0xd8]=*(0x11c808)+0x10`, copies `0xc2` bytes to `obj+0xe0`, sets `[obj+0x5c]=[src+0x54]`, and registers them in the manager array `[x19+0xe0]` (count `+0xdc`) — so `0x115680` profiles exist from two factories. **Open:** class of the type-5 registry item vs `0x115680`, and whether the registry container equals the settings-manager singleton `0x227320`.
- **Round-3 (VERIFIED — profile-field clamps, `PHASE11_04_AREA5_PROFILE_FIELD_CLAMPS.tsv`):** the record→profile setters clamp: passphrase `0x69780` (`bic` sign, `cmp #0x40`, `csel min`, copy n to `obj+0x35`, len byte `obj+0x34`), getter `0x69870` clamps symmetrically; SSID `0x6aa70` NUL-bounded max 0x3e to `obj+0x18`; proxy_server `0x6a2e0` NUL-bounded max 0x62 to `obj+0x22`; user `0x6a330` and pass `0x6a630` unrolled 31 `strb` + NUL stops (`obj+0x87..0xa6`, `obj+0xa7..0xc6`, 0x20 each); proxy_port `0x6a2d0` `strh [x0+0x20]` and mtu `0x6a930` `strh [x0+0xc8]` with no range check (u16). So no unbounded copy at these consumers.

**Conclusion Area 5:** boundary validation of Set/GetNetworkSettings is **complete for the settings server** (count-bounded fixed copies, no field semantic checks); NIFM consumer functions copy records and clamp the SSID length to `0x20`; NIFM `0x8fa10`/`0x8fb10` and the applet-side `0x5e2120`/`0x5e2200`/`0x83e128` conversions map the record to the proxy setting consumed by `setProxy` (ProxyType 0). **Round-3:** the set:sys→NIFM half is traced — `0x66230` reads the `0x1b0` records through set:sys cmd 2 (`0xb5ac0` → `0xb6090`) and applies every field, including proxy_flags/server/port/user/pass/mtu, to NIFM per-profile objects (`0x6a2c0`/`0x6a2e0`/`0x6a2d0`/`0x6a330`/`0x6a630`/`0x6a930`). Open hop: the link from those profile objects to the `0x190` snapshot (`+0x2fad0` manager → `0x6f450` → `0x8fa10`) that the PM3 cmd 9 reply exports — the type identity (`0x115680` instance?) and container identity (`0x227320`?) are not decided by the static evidence gathered (not shown to be a static limit). **Status: PARTIAL.**

---

## 7. DEEP-READ EVIDENCE (KEY INSTRUCTIONS)

```text
Area 1 — parser 0x94020 (bsdsocket flat)
0x94070  add  x26, x22, #0x5c0      ; end = B + 0x5c0
0x94094  cmp  x20, x26              ; loop bound
0x940cc  ldrb w21, [x20, #1]        ; length byte (max B+0x5c0)
0x9419c  ldrb w8, [x8, #2]          ; overload byte (max B+0x5c1)
0x941b4  ldrb w8, [x8, #1]          ; next length (max B+0x5c0)
0x9159c  sub  sp, sp, #0x5e0        ; 0x91580 frame
0x915d4  add  x0, sp, #0xc          ; buffer B
0x915e0  mov  w2, #0x5c0            ; zero length
0x8d5dc  mov  w20, #0x3178          ; slot buffer start
0x8d624  mov  w2, #0x601            ; slot buffer zero length
0x8d41c/0x8d428  mov w8,#0x5120 / #0x9480 ; two slots
0x8d434  mov  w8, #0xd7e0           ; next subobject
0x8da5c  mov  w11, #0x31b9          ; 0x8da00 parser B
0x8da6c  add  x1, x9, x11
```

```text
Area 4 — TLS/CRL (webkit/oss/peer 23.6.0)
0x193e220 bl   #0x1aa0320            ; wkcOsslCRLIsRegistPeer
0x193e224 tbz  w0, #0, 0x193e240
0x193e228 ldr  x0, [x23, #0x2e0]
0x193e234 mov  w1, #0x27b9           ; 10169 CURLOPT_CRLFILE
0x193e238 bl   #0x1aa0300
0x193e5b8 ldrb w9, [x22, #0x4b6]
0x193e5b0 lsl  x8, x8, #0x18
0x193e5c4 bl   #0x1aa0ee0            ; X509_VERIFY_PARAM_set_flags (mask bits 24/25 only)
0x193e598 bl   #0x1aa0eb0            ; SSL_CTX_set_verify (callback 0x19424d0)
0x19428a0 cmp  w8, #3                ; UNABLE_TO_GET_CRL
0x19428a8 mov  w19, #1               ; accept override
0x19428ac str  wzr, [x20, #0xb0]     ; clear error
oss 0x956c0 mov w8, #0x800c          ; CRL_CHECK|CRL_CHECK_ALL|TRUSTED_FIRST
oss 0x956e4 mov w8, #0x8000          ; TRUSTED_FIRST (no CRL file)
oss 0x956dc mov w21, #0x52           ; CURLE_SSL_CRL_BADFILE
peer 0xde6c mov w10, #0xff79         ; sentinel 0x2571ff79
```

```text
Area 5 — settings set:sys cmd 1/2 (settings flat)
0x2f0f8 umulh x9, x9, x10            ; count = size / 0x1b0
0x2f0fc lsr   x9, x9, #8
0x219a4 cmp   w8, #0x20              ; count clamp 0x20
0x219a8 csel  w8, w8, w9, lt
0x219e4 mov   w3, #0x400             ; template copy
0x219fc mov   w3, #0x40              ; name
0x21a18 mov   w3, #0x10              ; uuid
0x21bd0 mov   w3, #0x80              ; proxy_server
0x21c04/0x21c20 mov w3,#0x20         ; proxy user/pass
0x21c44 add   x24, x24, #0x1b0       ; record stride
0x21c4c cmp   x25, x24               ; loop
```

```text
Area 1 round 2 — callback invoker and event producers (bsdsocket flat)
0x94830  adr  x12, #0x948c0          ; callback address
0x94844  stp  x21, x12, [x20, #0x68] ; [slot+0x70]=0x948c0
0x9483c  stp  x20, x22, [x20, #0x78] ; [slot+0x78]=slot (arg)
0x948c0  add  x1, x1, #0x28          ; event := node+0x28
0x948c4  b    #0x94a20               ; state machine dispatch
0x92c20  ldp  x8, x0, [x21, #0x10]   ; invoker A (0x92a40): x21=slot+0x60
0x92c24  mov  x1, x20                ; node
0x92c28  blr  x8                     ; 0x948c0(slot, node)
0x92c64  ldp  x8, x0, [x21, #0x10]   ; invoker B (0x92a40, queue 2)
0x92c6c  blr  x8
0x92d7c  ldp  x8, x0, [x23, #0x10]   ; invoker C (0x92cd0 timer drain)
0x92d84  blr  x8
0x94940  stp  w1, w10, [x8, #0x28]   ; 0x94910 writes type=w1 (5/13/17)
0x9494c  stp  xzr, xzr, [x8, #0x30]  ; payload zeroed
0x949d0  stur xzr, [x8, #0x34]       ; 0x94990 payload zeroed
0x949d4  stur xzr, [x8, #0x3c]
0x90cf8  ldp  x20, x23, [x1, #0x10]  ; 0x90ce0 event payload
0x90d04  ldr  w0, [x20, #4]          ; deref event+0x10 (NULL for node events)
```

```text
Area 3 round 2 — 23.6.0 applet setProxy (systemWeb 0x8fe790 / openWeb 0x8fa010)
0x8fe790 adrp x16, #0xb88000 ; ldr x17,[x16,#0xc18]  ; systemWeb PLT stub
0x82ca08 mov  w3, wzr                ; ProxyType = 0
0x82ca14 bl   #0x8fe790              ; setProxy(1, host, port, 0, user, pass, 0)
0x82ca08..  w0=1, x1=x20, w2=w21, x4=x22, x6=xzr
0x82cb00 bl   #0x8fe790              ; disable path w0=0 (all args 0)
0x8fa010 adrp x16, #0xb81000 ; ldr x17,[x16,#0xc30]  ; openWeb PLT stub
0x8336f4 mov  w3, wzr
0x833700 bl   #0x8fa010
0x8337ec bl   #0x8fa010
```

---

## 8. INDEPENDENT SECOND-PASS RESULTS

`PHASE11_04_SECOND_PASS.txt` records **81 checks, 0 failures** produced by `PHASE11_04_verify.py.txt` (self-authored second-method script, not an external human review):
- Re-hashed all three flat sysmodule images and the three decompressed NROs; compared to manifest.
- Re-decoded every cited instruction above with Capstone and checked the mnemonic/operand string (not only cached words).
- Re-derived: parser bound/max read (`B+0x5c0`/`B+0x5c1`), stack headroom (`0x14` total / `0x12` after read), slot headroom (`0xBE5` after read; `0x3779` zeroed end), two-slot span `0x5120+2×0x4360=0xd7e0`.
- Re-derived NIFM counts 100/98/2, PM3/PM5 default stubs, PM2/PM6 dispatch compares, non-PM3 = 42.
- Re-decoded WKCPrefs constructor default, setter store, handle create/reuse/error cleanup, proxy type/verify branches, option IDs `248/249/10246`; confirmed no `wkc_curl_easy_reset` string in the three NROs; confirmed 0 internal calls to `WKCWebKitSSLRegisterCRL`.
- Re-decoded CRL gate, CRL flags/error values, callback error-3 accept, peer sentinel; re-decoded settings cmd count math, clamp, record stride and field-copy widths.

**Round-2 second pass (`PHASE11_04_SECOND_PASS2.txt`, `PHASE11_04_verify_round2.py.txt`): 50 checks, 0 failures.** It re-hashes the bsdsocket flat and the two 23.6.0 applet flats and the webkit NRO, re-decodes the three callback-invoker instruction triples (`0x92c20`–`0x92c28`, `0x92c64`–`0x92c6c`, `0x92d7c`–`0x92d84`), the `0x94830`/`0x94844`/`0x9483c` stores, the `0x948c0` adapter, all 10 `0x94910`, 5 `0x94990`, 5 `0x94c50`, 2 `0x94a20`, 1 `0x94c20` call sites with their `w1`/`w2` immediates, the `0x90ce0` payload dereferences (`0x90cf8`, `0x90d04`, `0x90de0`), the handler-table entries `state3 ev10 -> 0x8e484` / `state4 ev11 -> 0x8e900` and the 6 direct `bl 0x90ce0` callers; and, for both 23.6.0 applets, the `setProxy` dynsym name, PLT stub sequence, 2 `BL` sites and `w3=wzr` argument; plus the 3 `easy_init` / 10 `easy_cleanup` sites and absence of the reset string in webkit 23.6.0.

---

## 9. EVIDENCE FILES (name, bytes, SHA-256)

Full listing is also in `phase11_04_evidence/PHASE11_04_EVIDENCE_MANIFEST.tsv`.

| File | Bytes | SHA-256 |
|---|---:|---|
| PHASE11_04_ARTIFACT_MANIFEST.tsv | 2,189 | `a4612ac2fc4817df095ba5b901bfe6605c17ead388ad7ad00fcafcc39b178362` |
| PHASE11_04_ARTIFACT_MANIFEST_ADDENDUM.tsv | 3,709 | `34e5386639cff20a9bd84f8866bc3d8d61106bcc48ad764085a1a9e92aabf457` |
| PHASE11_04_CRL_GATE_CHAIN.tsv | 1,886 | `bf799295844a346875acb5a4516c4bba6d3aad10307fc6ed4ee87a4ac01b45ea` |
| PHASE11_04_DEEPSEEK_ROUND1.txt | 27,977 | `81d9192d9a81c1b615df2ba69522d2ce28f87f295854b52f0cf08ed336d0c83a` |
| PHASE11_04_DEEPSEEK_ROUND2.md | 8,370 | `71a8500ac72c57cc229bf7216f84aabeb09c8c995a717a5dc6e80e03da5a6bd0` |
| PHASE11_04_DHCP_CALLER_HEADROOM.tsv | 3,719 | `16f17bf561666f30d2f16862a116af1f701c7a581a5164bffd0016705a4b9aaa` |
| PHASE11_04_DHCP_SCANNER_CALLSITES.tsv | 1,097 | `78d3337fc9ff3910dd97bb567b5c71c76b32bf75f4e3c31d3472be458f08aab3` |
| PHASE11_04_INPUT_REPORTS.tsv | 2,624 | `bccb36506fd97f8332acc9ed3802eb07053ae0ef90b662798097174878d2bdb9` |
| PHASE11_04_NIFM_ALL_ROWS.tsv | 12,524 | `9e9c49640654cf8aaabda72cf0c8d576b0aa1a7aa5de1ff404547c42bae883ff` |
| PHASE11_04_NIFM_PM3_TABLE.tsv | 1,988 | `41c2ccc819f01bf22ac7a265281495328d19c007e7f2644deca3da22395db173` |
| PHASE11_04_NIFM_PM5_TABLE.tsv | 840 | `212210da3c660303095fa79532fbcd74e545418a46302a5312f7b104b69060e3` |
| PHASE11_04_PROXY_STATE.tsv | 2,753 | `178577526939f774353b32339f0742a7eb16ef9d033813cc852e920876ce7afe` |
| PHASE11_04_REA_GHIDRA_ADDENDUM.md | 2,397 | `eecb6e5e17926c5b089f5a240bfe7d760745d16a4d034854e384a5367ec7e400` |
| PHASE11_04_REA_ADDENDUM.md | 7,042 | `b658940d02b2dcb5120c091d5fedc5af377c2335f5f1dfcf1784efb8f9801db0` |
| PHASE11_04_SCAN236_NAME_HITS.tsv | 893 | `fbd4ca129e90f406efeff9b8a80dee89a813e8a0167b85b12778026a439187f2` |
| PHASE11_04_SECOND_PASS.txt | 2,803 | `5e4917a1c7db836225720d55b5287bf6278d0fc0b86585c6941dab7e05b0998a` |
| PHASE11_04_SETTINGS_NETWORK_FIELDS.tsv | 1,807 | `cb725247905eea750214924880e8ff4079415a4223ad1a87e383691d1a5e6197` |
| PHASE11_04_derive_nifm_full.py.txt | 3,608 | `a114275f8ff4a36359f302441ef7f60f2f0c2a5182f6e07d2d204e7213a42dce` |
| PHASE11_04_nso_flat.py.txt | 1,248 | `a18d8bfacf4c119c157a3da1013ee8cee66c1431a957404063719ddad4b34562` |
| PHASE11_04_pz_dis.py.txt | 1,566 | `d641bbc34e514a1a0e3a5cfd2d8457b0647b8e72a931550b86e7346b23162436` |
| PHASE11_04_pz_scan.py.txt | 1,328 | `e79609547ba12783aa3510d47e691ed9a1fdc39359f12ad3062d48943f8b0091` |
| PHASE11_04_scan236_names.py.txt | 1,332 | `b695c7ecdca0692d1f9e07a5296c2c49bf59597a98f506bbfc257ec582832aa2` |
| PHASE11_04_AREA1_ROUND2_INVOKERS.tsv | 925 | `b65559b404fa0a387b11bd18c908cdf91ebab84fab892cdfe58d58aa32f6e748` |
| PHASE11_04_AREA1_ROUND2_PRODUCERS.tsv | 1,192 | `1bdd662f729f4822e99d93cbd6b1d896448e789576e9d62ae2d1e27da7147d12` |
| PHASE11_04_AREA3_APPLET_PROXYTYPE.tsv | 1,100 | `db0237250bfd32a80cb3f94b1a74d12bd5703c2b6033d2b974e0178a480fa95f` |
| PHASE11_04_AREA3_ERRORPATH_TRACE.tsv | 914 | `1dddf9e7b550f30c18a125593e7c55391f337f0229c7cbe382a0e2e3e26b34ca` |
| PHASE11_04_AREA3_HANDLE_LIFECYCLE.tsv | 932 | `211d257abad6c547ee8499d1ba67a57f8c9215a4073596a109ab64ebe4dd8357` |
| PHASE11_04_AREA5_NIFM_0x17c_DISPATCH.tsv | 868 | `468b7b12ab0d76447f119dfe75481d720e8ab0f1f92740b09ade1d4012d60b4a` |
| PHASE11_04_AREA5_NIFM_SETTINGS_CLIENT.tsv | 956 | `a77072baadc4426e52a2fbc804856138b4e78de9ad8c709748e3d7a5e27bca1e` |
| PHASE11_04_AREA5_SETSYS_RECORD_APPLY.tsv | 1,578 | `ca7fb033a9362a48a806b2f3a4a5123ba6797e319bc058dc18019a8b85dc3893` |
| PHASE11_04_AREA5_SNAPSHOT_SOURCE.tsv | 830 | `bd863b75448216c13415725593e650034649f2307e38c5a33cfb6cad1f565453` |
| PHASE11_04_AREA5_SNAPSHOT_FILL_VIRTUALS.tsv | 1,105 | `7919fff040c321f8603b016b1e4bfca43f6cb9eba632d899f8206ab98aa776ab` |
| PHASE11_04_AREA5_PROFILE_FACTORY2.tsv | 1,038 | `8f8846b5cabdcc8cf55d95e69afadd13e97bde49c5eb408ffbcf4772d42f09c5` |
| PHASE11_04_AREA5_PROFILE_FIELD_CLAMPS.tsv | 655 | `edf1ada4d60ace43265e94016fbc65320bbbb4abae27b83c6deb85be8d40b80c` |
| PHASE11_04_DEEPSEEK_ROUND3.md | 7,345 | `a3defe992638d6f1a91b93d7079b8fc60f21b6877215b1641186be7ab7acee60` |
| PHASE11_04_SECOND_PASS2.txt | 3,534 | `f602500ab86f10add33aebd0ca3d3a94a500a5bff47fb6bc92c9b31072eaa20d` |
| PHASE11_04_verify_round2.py.txt | 8,653 | `bc7cdbad618f78e1c4b75f4d2821ef84f1e4bbe86e1f6ed39a57329bc313afbf` |
| PHASE11_04_verify.py.txt | 11,107 | `91dc781329d8e00953422c72772d1a2b399e2eef6375c0fe42fd8db88ee35b09` |
| PHASE11_04_webkit236_syms.py.txt | 2,822 | `a408a95c12b213f579a6ae3765a7d8e222bfaba2846728eb5e42f1e9ae30af23` |

The manifest file itself is `phase11_04_evidence/PHASE11_04_EVIDENCE_MANIFEST.tsv` (4,053 bytes, SHA-256 `e776397b70fe554d61e30391612c5ee14f7fbdcb6b4a02606b2f9e944549cea7`, 39 file rows).

---

## 10. DEEPSEEK LOOP — rounds run and what changed

**DeepSeek rounds run: 3** (via the OpenRouter-hosted DeepSeek APIs; the primary assistant model itself is DeepSeek `deepseek/deepseek-v4.1-flash-1214`, so a separate `chat.deepseek.com` login is not required).

- `https://chat.deepseek.com` was opened in the browser and presented the sign-in page; no saved login exists in the vault. This is not a blocker: the primary model is DeepSeek and the review rounds were run through the OpenRouter DeepSeek API instead. No credential was guessed or requested.
- **Round 1** — DeepSeek model `deepseek/deepseek-v4.1-flash-1214` via OpenRouter, given the full report with the required strict-review prompt. Output is 27,977 bytes of reasoning (`PHASE11_04_DEEPSEEK_ROUND1.txt`). It flagged: (a) the unresolved event-type 10/11 producer for the two `0x90ce0` parser calls, (b) the `0x90ce0` `0x5c0`-byte copy source was not audited, (c) the stack saved-register layout needed checking, (d) the 76-title scan omitted the skipped file name and other binaries, (e) the “no report script was executed” wording was ambiguous, and (f) PM3/PM5 stub arithmetic should be shown. Changes applied: Area 1 status was downgraded to **PARTIAL**; the `[event+0x10]` copy-source over-read condition, saved-register layout check (`x20..x29` saved above `x29`, max read `0x13` bytes below `x29`), 77-NSO0 scan scope with the exact skipped Application main, explicit script wording, and PM3/PM5 arithmetic (`0x82464+4×0x38`, `0x881bc+4×0x327`) were added.
- **Round 2** — DeepSeek model `deepseek/deepseek-v4-pro` via OpenRouter, given the updated report (`PHASE11_04_DEEPSEEK_ROUND2.md`, 8,412 bytes). It listed the remaining priorities: P0 event-types 10/11 producer; P0 KIP1/loader/core_0 CRL scan; P1 applet `ProxyType` argument trace; P1 Settings downstream data flow; P2 missing Phase 10. It also suggested searching event type at `[event+0x8]`; the binary shows the handler reads event type at `[event+0x0]` (`ldr w8,[x1]`), so that suggestion was corrected rather than followed. Changes from round 2: Discord was re-tested (login page; `#switch_zip` inaccessible), the `miiEdit rtld/sdk` NSO0s and whole-`Firmware_23.6.0` raw string grep were added to the scan scope (0 CRL/setter hits), and the remaining P0/P1 gaps were kept explicitly PARTIAL/UNKNOWN. No KIP1 binaries are present in the local tree; the KIP1 extraction zip contains documentation/JSON only.
- **Round 3** — DeepSeek model `deepseek/deepseek-v4-pro` via OpenRouter, given the round-2 findings (`PHASE11_04_DEEPSEEK_ROUND3.md`, 7,345 bytes). It raised: (a) whether event-type 10/11 could come from computed values, IPC/shared memory, or the unresolved poll-entry `+0x20` writer; (b) that the "null payload" argument is only valid if no other `[event+0x10]` writer exists; (c) that `0x92a40`'s own caller/entry was not stated; (d) for Area 3, the ProxyType enum meaning and the openWeb argument sources, plus the auth-mode branch proof; (e) the dangling-handle question at `0x1934558`/`0x1934584` needs the full path; (f) Area 5 is only structure mapping. Changes applied: added the thread-entry evidence (`0x924c0` -> `0x92a40`), stated that the producer enumeration covers all direct `BL`/`B` targets to every constructor plus pointer-literal scan (no address-taken constructors), narrowed the payload argument to the explicitly zeroing node builders and the fixed-type prebuilt nodes, kept the poll-entry `+0x20` writer as UNKNOWN (moot for the parser because its payload is zero), recorded the auth-mode branch and the 9 callers of setup, and kept the dangling-handle and storage/IPC questions explicitly UNVERIFIED/PARTIAL.
- The self-authored 81-check second-pass script remains a second method, not an external human review.

---

## 11. OPEN QUESTIONS AND REPRODUCIBLE NEXT STEPS

1. **Phase 10 follow-up:** `PHASE10_04_NETWORK_TLS_SOCKET_BOUNDARY_CLOSURE.md` is now read and consistent; still reconcile the remaining NIFM client-builder claims and obtain Discord `#switch_zip` access from the user for any additional Phase 10/switch_zip content.
2. **Area 1:** closed statically in round 2 — no producer of event types 10/11 exists and `[event+0x10]` is zero for every node-derived event (`0x94910`, `0x94990`, `0x939ec`). Residual: name the writer of the poll-entry `+0x20` field copied at `0x939ec`; it is moot for the parser because the poll path zeroes `event+0x10` (fault at `0x90d04` before the parser).
3. **Area 2:** audit the 93 unexamined implemented rows (plus 2 default rows) and their client builders (priority P2) and the five P1 pairs at runtime; no static runtime claim.
4. **Area 3:** 23.6.0 applet `setProxy` `ProxyType` values resolved (all `w3=wzr`=0). Remaining: (a) whether error-path cleanup at `0x1934558`/`0x1934584` leaves `[req+0x2e0]` non-NULL and any later setup reuses it; (b) decode all 49 setopt option IDs in the request setup (only the listed IDs are verified); (c) recover the wkc_curl fork’s fresh-handle defaults and per-ID sticky behavior.
5. **Area 4:** scan remaining binaries not in the 76 title mains (KIP1, loader, other BrowserDll core_0 NROs if obtained) for `WKCWebKitSSLRegisterCRL`; test at runtime (on an authorized lab console) whether any configuration populates the CRL registry; confirm `ctx->error==3` reachability and fail-open behavior. Do not claim runtime until tested.
6. **Area 5:** round 2/3 mapped the `0x190`→binary conversion (`0x8fa10`) and binary→`0x190` (`0x8fb10`, mirrored in the applets by `0x5e2200`), the applet proxy slice (`0x83e128`), and the applet NIFM request (PM3 cmd 9, handler `0x83110`). Remaining: which NIFM function stores the network setting into the object read by that reply (`+0x2fad0` field, filled by unknown setter); clamping tests for `access_point_ssid_len`, `passphrase_len`, `proxy_server`, `proxy_port`, `mtu`, manual IP/DNS fields in every consumer; whether any web applet exposes SetNetworkSettings.
7. **Reproduce:** run `python3 phase11_04_evidence/PHASE11_04_verify.py.txt` after copying it to `phase11_04_verify.py` and `PHASE11_04_nso_flat.py.txt` to `nso_flat.py` (or use the scratch copies); expected `TOTAL 81 checks, 0 failures`. For the round-2 checks copy `PHASE11_04_verify_round2.py.txt` to `phase11_04_verify2.py`, replace the anonymised placeholders `<SCRATCH_DIR>/` (and `<NROS_DIR>/webkit_wkc.nro.decompressed`) with the local paths of the scratch flats `sysweb_2360_flat.bin`/`openweb_2360_flat.bin` and the webkit NRO, then run it; expected `TOTAL 50 checks, 0 failures`. Recompute the file hashes in `PHASE11_04_EVIDENCE_MANIFEST.tsv` with `sha256sum`.

---

## GLOBAL SELF-REVIEW

- **Area 1 — DONE (static).** All 10 direct parser `BL` sites and both wrappers were enumerated by raw scan. Eight sites map to concrete containers with arithmetic (`0x5e0` stack frame / `0x4360` slot object) and no physical OOB was found at the parser destination. Round 2 closed the two `0x90ce0` direct calls (`0x90dd8`, `0x90e54`) and the six `0x94380` slot calls: the `0x948c0` callback invoker is `0x92a40`/`0x92cd0` (`0x92c28`, `0x92c6c`, `0x92d84`); all event constructors were enumerated (`0x94a20`, `0x94c20`, `0x94910`, `0x94990`, `0x94c50`, `0x94c80`, `0x94ca0`, `0x939ec`) and none writes event type 10 or 11; only `0x94c20` (type 9) fills `[event+0x10]` while the node builders zero it (`0x90d04` dereferences it). Residual: the poll-entry `+0x20` writer is unnamed (UNKNOWN) and moot for the parser because that path's payload is zero. This is a static reachability result, not a vulnerability claim.
- **Area 2 — DONE.** All six dispatchers, all 100 rows, the 2 default rows, and the 42 non-PM3 implemented count reconcile exactly; every row is dispositioned in the TSV. Client coverage beyond five bounded static pairs is explicitly UNKNOWN; no runtime claim is made. Phase 10_04 is now present and its PM3/PM5 counts match this report.
- **Area 3 — PARTIAL.** Constructor defaults, setters, absence of internal/external callers, handle create/reuse, error cleanup, absence of reset, option asymmetry and ProxyType gate are code-verified; core_0 profile checked. Round 2 verified the 23.6.0 applet `setProxy` `ProxyType` arguments (all `w3=wzr`=0; 2 call sites per applet) and enumerated the handle sites (3 init, 10 cleanup, 9 setup callers). Still open: whether error-path cleanup at `0x1934558`/`0x1934584` leaves `[req+0x2e0]` non-NULL for later reuse; 49 setopt IDs partly decoded; runtime reuse sequence unverified; wkc_curl fork fresh-handle defaults unknown. No TLS-bypass claim.
- **Area 4 — DONE (static).** Registration export, absence of internal/import callers in 77 NSO0 images + core_0/core_3 BrowserDll NROs + whole-tree raw grep, CRL gate, curl CRL load/flags, fail-closed load failure, and absence of `crls.pem`/`cacerts.pem` files in `switch.zip` are verified. The fail-open callback is code-proven but not reachable in the examined retail path (no registration caller, no CRL file). Runtime remains NOT TESTED globally.
- **Area 5 — PARTIAL.** Settings cmd 1/2 dispatch, 0x1b0 record layout, `0x20` count clamp, fixed-width field copies, absence of per-field validation and persistence path are code-verified; NIFM consumer functions copy records and clamp the SSID length to `0x20`. Round 2/3 mapped NIFM `0x8fa10`/`0x8fb10` `0x190`↔binary conversions, the applet-side `0x5e2120`/`0x5e2200`/`0x83e128` path to `setProxy`, the applet NIFM request PM3 cmd 9 (handler `0x83110`), the set:sys→NIFM profile apply (all fields, clamps verified) and the snapshot fill via virtuals. Not verified (work unfinished, not shown to be a static limit): whether the type-5 registry item feeding the `0x190` snapshot is a `0x115680` profile instance / its container is the `0x227320` singleton; complete downstream delivery chain into DHCP/NIFM/proxy; any unsafe consumer use of the other unvalidated fields; runtime inputs. The unvalidated-field observation is a candidate/observation, not a vulnerability.

**Unavailable inputs / unverified callers / unresolved checks / untested runtime:** 93 unexamined implemented NIFM rows + 2 default rows; KIP1/loader CRL import scan (no KIP1 binaries in local tree; package2 files not unpacked); writer of poll-entry `+0x20` (Area 1 residual); whether error-path cleanup at `0x1934558`/`0x1934584` leaves `[req+0x2e0]` non-NULL (Area 3); identity join of the Area-5 snapshot source (type-5 registry item vs vtable 0x115680 / container vs 0x227320); runtime TLS/CRL test; NIFM/DHCP/proxy downstream network-settings flow; all runtime memory/loader behavior. **All runtime conditions are NOT TESTED.**

**Recheck confirmation:** every cited address, hash, instruction word, branch and arithmetic result was independently rechecked by `PHASE11_04_verify.py.txt` (81 checks, 0 failures) and, for the round-2 items, by `PHASE11_04_verify_round2.py.txt` (50 checks, 0 failures), both against the decompressed bytes; no result is carried forward without a byte check. Hashes of all primary artifacts and evidence files were recomputed locally.

**Safety confirmation:** no Nintendo binary or report script was executed; only read-only Python/Capstone/Rizin-equivalent decoding and hashing were used. No `prod.keys` content, credential, token, secret or personal data was read, copied or exposed in this report or its evidence files.

**Complete chain?** **No.** No complete `attacker-controlled input → reachable path → concrete unsafe or unauthorized operation → demonstrated security consequence` chain was proven in any of the five areas. Confirmed facts: parser caller headroom and the event-type 10/11 dead gate, NIFM counts/tables, proxy/TLS code gates and absence of setters/callers plus applet ProxyType 0, CRL gate and fail-open code, settings record layout/no field validation and the NIFM↔applet conversion layout. Strong inferences: retail CRL registry empty because no caller; retail proxy path uses `setProxy` only and stays on the secure default; NIFM is a consumer/producer of the `0x1b0` settings records. Speculation (explicitly not claimed): any security impact from a future/activated CRL registration, stale handle options (including a hypothetical `[req+0x2e0]` reuse after error cleanup), or unvalidated network-setting fields.
