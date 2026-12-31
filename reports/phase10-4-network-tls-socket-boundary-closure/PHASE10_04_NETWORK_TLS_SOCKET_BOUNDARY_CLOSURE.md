# PROJECT ZERO — PHASE 10 TASK 10.4 — NETWORK, TLS AND SOCKET INPUT BOUNDARY CLOSURE

**Primary target:** Horizon OS **23.6.0** (local firmware tree)
**Comparison only:** HOS 23.5.0 where a verified matching artifact exists
**Date:** 2026-12-31
**Method:** static, read-only review. No Nintendo binary or report script was executed. No console, emulator, network packet, or TLS endpoint was used. No `prod.keys`, token, credential, or secret is included or was used. All runtime behavior is **NOT TESTED**.

**Evidence labels**

| Label | Meaning |
|---|---|
| **VERIFIED** | Read from the named bytes/instructions or recomputed by a named script in this pass. |
| **INFERRED** | Supported by code shape or prior verified facts, not proven end to end. |
| **PRIOR** | Taken from a prior report present locally; not re-derived here. |
| **UNKNOWN** | Required code, caller, mapping, or runtime state was not found. |
| **MISSING** | Required report or artifact was not present in the workspace. |
| **NOT TESTED** | Runtime behavior was not executed. |

**Address conventions**

- `bsdsocket`, `nifm`, `ldn`, `ssl`, `systemWeb`, `openWeb`: **flat decompressed NSO0 VMA**, `.text` at 0. The flat image is assembled from the three NSO0 segment headers by `tools/phase9_common.py:decode_nso_image` (source-address delete #0x100 etc. as shipped). Raw NSO0 segment offsets are listed in `.pz_tmp/p10/inventory.json`. Flat-image sizes/hashes below are the exact images disassembled. Prior reports assembled flat images with a different padding convention (e.g. 1,744,896 bytes for bsdsocket); VMA instruction addresses agree with this pass.
- `webkit_wkc.nro`, `peer_wkc.nro`, `oss_wkc.nro`: **NRO VA = file offset** in the decompressed `.nro` (code starts at 0x80, `NRO0` at 0x10). All webkit addresses below use this convention.
- Vtable offsets (`+0x10`) are byte offsets inside an object, not VMAs.
- All addresses are hexadecimal.

---

## 1. EXECUTIVE VERDICT

**No complete four-part vulnerability chain (attacker-controlled input → demonstrated reachable path → unsafe operation → demonstrated security consequence) is proven in any of the five areas.** No live test was authorized or performed. Negative results from earlier phases are preserved; one prior NIFM documentation error is corrected.

| Area | Verdict | Short reason |
|---|---|---|
| 1 — TLS/CRL | **PARTIAL — `REGISTRATION_ONLY_236` / `NO_RETAIL_CALLER_FOUND_236`** | 23.6.0 WebKit export wiring, `crls.pem` selection and the error-3 callback branch are re-verified. The only `X509_VERIFY_PARAM_set_flags` site still cannot set `CRL_CHECK`/`CRL_CHECK_ALL`. No retail caller fills the CRL registry in the examined 23.6.0 retail images. `crls.pem` file, `oss_wkc` internals and runtime flags are UNKNOWN. |
| 2 — bsdsocket descriptor / message boundary | **PARTIAL — `NO_PRE_HANDLER_DEFECT_PROVEN`** (preserved) | Server dispatch, wrappers, count arithmetic, first-byte-read ordering and the 0x1d iovec cap are re-verified. Request-context `+0x10` implementation, HIPC descriptor kind/direction, kernel mapping/permission and a client `0x1d`/`0x1e` builder are UNKNOWN. No OOB read/write claimed. |
| 3 — DHCP option parsing / UDP boundary | **PARTIAL — `PARSER_AND_PACKET_BOUND_VERIFIED` / `LOGICAL_BOUNDARY_READ_ONLY`** (new) | Fresh static work in 23.6.0 `bsdsocket`. Found DhcpClient receive path `0x91580` → BPF/UDP read `0x91df0` → IP/UDP check `0x92100` → copy into a 0x5c0-byte stack buffer guarded by `cmp (len-0x1c), #0x5c0; b.hi` → option TLV parser `0x94020`. Option 0x34 path and option-length reads can read up to 2 bytes past the 0x5c0 logical packet end but stay inside the 0x5e0 caller frame (20 bytes headroom) → **logical packet-boundary read, not physical allocation OOB**. UDP port binding / socket registration chain and a real remote reachability proof are UNKNOWN. Named DHCP reports are MISSING. |
| 4 — NIFM dispatch / client mapping | **PARTIAL — `DISPATCH_VERIFIED_236` / `CLIENT_MAPPING_PARTIAL`** | All six ProcessMessages re-derived directly from 23.6.0 bytes. Prior report's body addresses are 0x100 too high; top correction confirmed (PM2 = `0x81e50`). PM3 has 57 command slots; **command 3 maps to the default error block `0x82544`**, so 56 implemented, not 57. PM5 has 26 implemented + cmd 7 default error. **Total implemented = 98.** 23.6.0 `systemWeb`/`openWeb` contain `nifm:a/s/u` strings and CMIF proxy type names; per-command client builders were not extracted → UNKNOWN. |
| 5 — Proxy TLS state / reused easy handle | **PARTIAL — `SETTERS_AND_HANDLE_REUSE_VERIFIED` / `STALE_STATE_CONDITION_STATIC`** | WKCPrefs proxy setters write singleton fields (`+0x1b1`, `+0x1b8`, and via `0x1930f0c` `+0x180/+0x198/...`). Curl easy handle is stored at `[object+0x2e0]` and reused when non-null (`0x19348c8/0x19348d0`). Per-configuration proxy options are applied conditionally. If proxy is disabled after being set, the disable path skips `setopt(0x2714, NULL)`; if `verifyProxyCert` flips 0→1, options `0xf8/0xf9` are not re-enabled. Both are static stale-state conditions on a reused handle. Whether one handle sees multiple configuration passes after a preference change, and whether that is attacker-triggerable, is UNKNOWN. Named proxy reports are MISSING. |

**Named inputs not present (kept UNKNOWN, no substitute invented)**

- `all-reports/website-reports/crl-registration-and-enforcement/TLS_CRL_ENFORCEMENT_AUDIT.md` — path absent; read local root `TLS_CRL_ENFORCEMENT_AUDIT.md` (`2dd20d1c…`, same topic).
- `all-reports/website-reports/bsdsocket-zero-length-descriptor-provenance/BSDSOCKET_ZERO_LENGTH_DESCRIPTOR_PROVENANCE.md` — path absent; read local `.pz_tmp/p62/BSDSOCKET_ZERO_LENGTH_DESCRIPTOR_PROVENANCE.md` (`54d2a023…`).
- `all-reports/website-reports/dhcp-vulnerability/DHCP_FINAL_STATIC_ANALYSIS.md` — **MISSING**.
- `all-reports/website-reports/dhcp-network-reachability/DHCP_NETWORK_REACHABILITY.md` — **MISSING**.
- `all-reports/website-reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md` — **MISSING**.
- `all-reports/website-reports/proxy-preference-caller-hunt/PROXY_PREFERENCE_CALLER_HUNT.md` — **MISSING**.

The other named inputs were present at the workspace root or a local equivalent and were read (`PHASE9_04_NETWORK_TLS_BSD_SETTINGS_BLUETOOTH_AUDIT.md`, `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md`, `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md`, `.pz_tmp/task9_inputs/IPC_NIFM_DISPATCH.md`, `nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md`).

---

## 2. ARTIFACT MANIFEST AND PROVENANCE

Paths under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\`. Hashes recomputed in this pass by `tools/phase10_inventory.py` (log `.pz_tmp/p10_inventory.log`).

### 2.1 23.6.0 program images (primary evidence)

| Role | Relative path | Raw bytes | Raw SHA-256 | Flat bytes | Flat SHA-256 (this pass) | NSO0 flags / build-id | NPDM bytes / SHA-256 |
|---|---|---:|---|---:|---|---|---|
| bsdsocket main | `Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` | 1,679,256 | `8aa9ccd29770007aeba60f3e265bf6296203382d954dfd59180f4a70977c3ef3` | 0x3f / `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` | 1,196 / `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| nifm main | `Firmware_23.6.0/titles/010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` | 1,195,736 | `c36ba0e9a1d3999bda94ca89435d60be1316b7f7ca542bd2fd2023ba5cd82d33` | 0x3f / `2e29b2674bf76671333c96f3272b1ca6cecf8477000000000000000000000000` | 1,288 / `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` |
| ldn main | `Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` | 1,002,376 | `2f115bc0ce0c947a1907371016d112082ee2fc06b2fdfe737af855a76b535f0b` | 0x3f / `d8d2159043dc628fb5362ad5fd0b95836fef9849000000000000000000000000` | 1,160 / `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |
| ssl main | `Firmware_23.6.0/titles/0100000000000024_ssl/Program/04f8325497cee991e30157b4a891aa19.nca/section0/main` | 2,103,370 | `d6b72fa663568e2136806845d22b55aacece3233934d9ca1a012b24ed814d14b` | 3,312,472 | `df4fea82262a80c5f54d3686adc7f933338426b85bb3778133e7055ca4ea8266` | 0x3f / `fcbfcd484a9b4b6b6187cbbe4a838e9f064e694e000000000000000000000000` | 1,096 / `507d33e0bc6a83297df538cf75b9253accc2dd191610b4d4c30b4f719262aefc` |
| systemWeb main | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` | 0x3f / `e757e07673f4860eb57eb1ad154e9020a8520a08000000000000000000000000` | 1,552 / `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| openWeb main | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` | 0x3f / `41a9b91dedc94db13b33355c494297d9f752e1ec000000000000000000000000` | 1,456 / `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |

Flat images used are at `.pz_tmp/p10/<name>.flat.bin`. Segment layouts: bsdsocket text VMA 0 size 1,186,820 (0x121CC4), rodata VMA 0x122000; nifm text size 876,580, rodata VMA 0xD7000; ldn text size 727,140, rodata VMA 0xB2000.

### 2.2 23.6.0 WebKit NROs (decompressed, used)

| Role | Path | Bytes | SHA-256 |
|---|---|---:|---|
| webkit_wkc 23.6.0 core_3 | `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` (compressed `95b7ef5f…`, 16,411,829 B); decompressed copy `CERT_BLOCKLIST_support/webkit_wkc_23.6.0.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| peer_wkc 23.6.0 core_3 | `.../peer_wkc.nro.lz4` (compressed `794974db…`, 401,810 B); decompressed `CERT_BLOCKLIST_support/peer_wkc_23.6.0.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| oss_wkc 23.6.0 core_3 | `.../oss_wkc.nro.lz4` (compressed `513bae54…`, 5,154,969 B); decompressed `CERT_BLOCKLIST_support/oss_wkc_23.6.0.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |

`peer_wkc` and `oss_wkc` 23.6.0 hashes equal the 23.5.0 values recorded in `TLS_CRL_ENFORCEMENT_AUDIT.md` §2.1 (**PRIOR** byte-equality; hashes recomputed above for 23.6.0).

### 2.3 Prior reports read (documentary inputs)

| Report (local path) | Bytes | SHA-256 |
|---|---:|---|
| `PHASE9_04_NETWORK_TLS_BSD_SETTINGS_BLUETOOTH_AUDIT.md` | 59,463 | `e82aed6247ec3c57bea8731fa538cd2d87838c833c94a4aadb8cb7ea4efd277d` |
| `TLS_CRL_ENFORCEMENT_AUDIT.md` | 43,877 | `2dd20d1c8edf701b4328239f09ca865b4f8ff8a7f6594924f14d4b99bf0674aa` |
| `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | 32,114 | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` |
| `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | 32,885 | `579f4ac1736b2ae9b8a12e8422e9392ca4a8ccc42b4b2cfa1b191c2150e9eae7` |
| `.pz_tmp/p62/BSDSOCKET_ZERO_LENGTH_DESCRIPTOR_PROVENANCE.md` | 24,658 | `54d2a0234151eb629a22f290e180710c75dd83ad850032cd0695fd90d1e38135` |
| `.pz_tmp/task9_inputs/IPC_NIFM_DISPATCH.md` | 26,805 | `65d6d9ecadb988b1ae4c0eb8310596e7058da5f12b0190c3cde3741c90319632` |
| `nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md` | 33,828 | `7d1e11ccd7a65f364fc2cefde1e67343a20ad964c4ea766f5320b56dda696013` |

### 2.4 Scripts and logs produced in this pass

| File | Bytes | SHA-256 |
|---|---:|---|
| `tools/phase10_inventory.py` | — | `287d695949815a519e2aac28cf7997c778bae2d1fa807e1d4825c55cd851592a` |
| `tools/phase10_common.py` | — | `aa32b2d049c6f678b0cc4b96c956d1407bc77fef2744c9e5256e40c2aab44276` |
| `tools/phase10_nifm_verify.py` | — | `2643460bcbc911ee9aefaa0cb8a6661321a1871949e879ec08cc193f195a9100` |
| `tools/phase10_proxy_scan.py` | — | `3f3258900de4a2b9be28ac8b2e3dd5ffe5b380dcf4a911241c81057f7f61d2e3` |
| `tools/phase10_bsd_tls_verify.py` | — | `58c17fabb5c1da7a6705820f6385560a6ce5669348111cd2deb3602c618cb936` |
| `tools/phase10_second_pass.py` | — | `cb568747780ac81167839067826e497ee9e7b05a8441e6c8acb3ca086bb8421a` |
| `.pz_tmp/p10_inventory.log` | — | `8b8cbf06b2c290fc706ee494955d4f349557d5c273cc00acb32b0582df252160` |
| `.pz_tmp/p10_nifm_verify.log` | — | `5b052442633b5f9a0d9eaeea37dbcaa40e1bfc53c3e94f554c2904d7f9bd7f92` |
| `.pz_tmp/p10_proxy_scan.log` | — | `ade4fc792baa9b890c637022a582edc09e7501343af135f55d72b490e2f61b93` |
| `.pz_tmp/p10_bsd_tls_verify.log` | — | `7a44216c7829e96093b0446dd81da03d98fe96a7b1aeb618f49e250ce6bd85c1` |
| `.pz_tmp/p10_second_pass.log` | — | `8a4ae588e59327e65a7af9f42f96514b39358d03dbf72b85d3ab319385f0e59e` |
| `.pz_tmp/p10/nifm_dispatch.json` | — | `93a1e718dacaaf195ebe195ad14cf370df01d2274a08539c7d6ac044b79467fc` |
| `.pz_tmp/p10/proxy_scan.json` | — | `05e7ca205903c17163589efd99fb159dfa4d451b4967ccd600d1b1894c4899a4` |

Tools: Python 3.13.15, Capstone 5.0.7 (AArch64), `lz4.block`, Git Bash `sha256sum`. No new external tool was downloaded (Ghidra/hactool/Rizin were not needed for the targeted instruction checks; prior reports used them).

**Identity levels:** file hashes are verified. Internal build consistency is verified from NSO0 headers/build-ids. Nintendo authenticity (NCA signatures) and physical-console attribution are **NOT TESTED / UNKNOWN**.

---

## 3. ADDRESS CONVENTIONS AND METHOD

- Bulk scan: raw word scan for AArch64 encodings (ADRP+ADD/LDR, ADR, BL/B, MOVZ) written in `tools/phase10_common.py`; Capstone linear disassembly only at flagged hotspots. No function-name trust; all claims come from disassembled instructions at the stated VMAs.
- Logical packet-boundary vs physical allocation OOB is separated in Area 3 (the 0x5c0 logical end is checked against the 0x5e0 stack frame).
- CRL-file setup failure is separated from X.509 error 3 in Area 1.
- Nintendo fork semantics: option numbers are read as immediates in Nintendo's own code and passed to Nintendo's own `wkc_curl_easy_setopt` import stub. Upstream libcurl numbering is noted only as **INFERRED** context, never as proof of Nintendo's behavior.

---

## 4. FINDINGS SHEET — AREA 1: TLS / CRL REGISTRATION, ACTIVATION, CALLBACK AND RETAIL CALLER

| Item | Evidence (23.6.0 webkit NRO VA = file offset) | Status |
|---|---|---|
| CRL export thunks | `WKCWebKitSSLRegisterCRL` `0x1a9a7c8`, `Unregister` `0x1a9a7e8`, `DeleteAll` `0x1a9a808`; `0x1a9a7c8` = `adrp x8,#0x2137000` (singleton gate at `0x2137d10`) | **VERIFIED** (re-hashed NRO, thunk entry bytes) |
| `wkcOsslCRLIsRegistPeer` call in request setup | `0x193e220 bl #0x1aa0320`; `tbz w0,#0` skips the CRL option when false | **VERIFIED** |
| `crls.pem` option | `0x193e22c adrp x2,#0x1b76000; add x2,x2,#0x885`; string `|openssl_peer/crls.pem` at `0x1b76885` (`crls.pem` at `0x1b76893`); `0x193e234 mov w1,#0x27b9`; `bl #0x1aa0300`; `cbnz w0` → error path `0x193e2ac` | **VERIFIED** |
| Second setup path | `0x1916f80` region sets `0x2751` at `0x1916fdc`, `0x27b9` at `0x1916ffc` after the same peer predicate | **VERIFIED** (re-executed site scan in `tools/phase10_proxy_scan.py`) |
| Only `X509_VERIFY_PARAM_set_flags` site | `0x193e5a8 ldrb [x22,#0x4b5]`; `0x193e5b0 lsl x8,#0x18`; `0x193e5b4 ldrb [x22,#0x4b6]`; `0x193e5b8 orr x21,x8,x9,lsl#25`; `0x193e5c4 bl #0x1aa0ee0`. Flag bits are limited to bits 24–32; bits 2 (`0x4`) and 3 (`0x8`) cannot be set | **VERIFIED** |
| Verify callback | `0x19424d0` starts with integrity prologue (`ubfx/crc32x`); missing-CRL tail: `0x1942898 cbnz w19` (only when `preverify_ok==0`); `0x194289c ldr w8,[x20,#0xb0]`; `0x19428a0 cmp w8,#3`; `0x19428a8 mov w19,#1`; `0x19428ac str wzr,[x20,#0xb0]` | **VERIFIED** (static path) |
| Blocklist ordering | Blocklist checks occur before the error-3 tail (`0x1942858` helper call in prior report; callback body verified at tail) | **PRIOR / VERIFIED (tail)** |
| Retail caller | Zero hits for `WKCWebKitSSLRegisterCRL`, `wkcSSLRegisterCRLPeer`, `crls.pem` in 23.6.0 `systemWeb` and `openWeb` flat images (`tools/phase10_bsd_tls_verify.py` 6/6 PASS) | **VERIFIED (bounded negative)** |
| `crls.pem` file, `oss_wkc` internals, runtime flags | Not found/traced; peer guard word is `.bss` | **UNKNOWN / NOT TESTED** |

**Separation:** the `0x27b9` setopt result (`cbnz w0` → `0x193e2ac`) is a request/transport setup failure. The callback branch for error 3 at `0x194289c` is an X.509 verify result. They are different control-flow paths and must not be merged. Numeric curl error code of the Nintendo fork is **UNKNOWN**.

**Verdict Area 1:** PARTIAL. Registration and wiring are verified; CRL enforcement, a retail registry caller, and runtime flags are not proven. Prior negative findings are preserved.

---

## 5. FINDINGS SHEET — AREA 2: BSDSOCKET ZERO-LENGTH DESCRIPTOR / MESSAGE BOUNDARY

| Item | Evidence (bsdsocket flat VMA) | Status |
|---|---|---|
| PM header check | `0x71e60`; `subs x9,x9,#0x10` at `0x71e78` | **VERIFIED** |
| Dispatch `0x1d` | table base `0x12ba9e` (u16). Entry at `0x12ba9e+0x1d*2 = 0x12bad8` = `0x72` → slot `0x71fb4+0x72*4 = 0x7217c` → `0x72190 b #0x75960` | **VERIFIED** |
| Dispatch `0x1e` | entry at `0x12bada` = `0xe2` → slot `0x7233c` → `0x72350 b #0x75b40` | **VERIFIED** |
| Wrapper `0x1d` | `0x75960`; descriptor getter via context vtable `+0x10`: `0x75a08 ldr x8,[x8,#0x10]`; `0x75a0c blr x8` | **VERIFIED** |
| Wrapper `0x1e` | `0x75b40`; same `+0x10` pattern | **VERIFIED** |
| Impl `0x1d` | `0x6b7f0`; `ldp x23,x28,[x4]` → pointer/length; first-byte `0x6b868 ldrb w8,[x23]`; iovec count `0x6b8ec ldrsw x19,[x8]`; cap `0x6b8f0 cmp w19,#0x400` | **VERIFIED** |
| Impl `0x1e` | `0x6be70`; `ldp x23,x28,[x4]`; first-byte `0x6bee0 ldrb w8,[x23]`; `0x6bf60 ldrsw x26,[x8]`; next `0x6bf64 lsl x8,x26,#4` — no `0x400` cap | **VERIFIED** |
| Count arithmetic | `count*0x38` with `umulh`/`csinv` clamp, allocator `0x120d00`; no count-vs-payload check before it | **PRIOR** (unchanged bytes) |
| Descriptor check `0xcffd0` | reads `[ctx+0x4d]` gate | **VERIFIED** (byte read present) |
| Request-context `+0x10` body, HIPC kind/direction, kernel mapping/permission, client `0x1d`/`0x1e` builder | Not decoded in the image / not identified | **UNKNOWN** |

**Zero cases kept separate:** (1) total message size (`<0x10` rejected by PM); (2) inline payload (`0x1d` needs ≥0x20, `0x1e` ≥0x0c); (3) zero `{ptr,len}` descriptor length (no pre-read reject; `csel` zero base; first-byte read follows); (4) zero iovec/message count. Only (1)/(2) are proven rejections.

**Verdict Area 2:** PARTIAL — no pre-handler allocation defect or physical OOB read/write is proven. The first-byte load ordering and the missing `0x1e` 0x400 cap are static facts without demonstrated reachability or consequence.

---

## 6. SCANNER AND HOTSPOT RESULTS

| Area | Image(s) scanned | Bulk scan | Hotspots flagged | Deep-reviewed |
|---|---|---|---|---|
| 1 TLS/CRL | webkit 34,689,024 B; peer 798,720 B; systemWeb 12,369,672 B; openWeb 12,340,992 B; ssl 3,312,472 B | string/name scans, import/export parse (4,881 dynsyms), BL/B and ADRP scans | 3 CRL exports; 2 `crls.pem` setopt sites; 1 `set_flags` site; 1 error-3 callback tail; 0 retail CRL caller hits | thunks, `0x193e1c0–0x193e2ac`, `0x193e5a8–0x193e5c4`, `0x19428a0–0x19428b0` |
| 2 bsdsocket | bsdsocket flat 1,679,256 B, text 0x0–0x121CC4 | ADRP/ADR xrefs, BL callers, instruction checks | PM/table/wrappers/impls | 15 instruction checks, 0 FAIL |
| 3 DHCP | bsdsocket flat + ldn + nifm flat string scans | DHCP strings in bsdsocket (4 `DHCP`, 5 `Dhcp`, 3 `dhcp`, 2 `bootp`); ADRP/ADD and ADR xref scan | 10 callers of option helper `0x94020`; receive function `0x91580` (1 caller `0x90690`); `0x5c0` immediates at `0x906d8`, `0x90eb8`, `0x915e0` | `0x91580`, `0x91df0`, `0x92100`, `0x94020`, `0x90e04–0x90e90` |
| 4 NIFM | nifm flat 1,195,736 B | service-string ADR/ADRP scan; six PM re-derivation | PM1–PM6 checkers/tables | 57+27 table entries, PM2/PM3/5 correction |
| 5 Proxy | webkit 34,689,024 B | 126 `wkc_curl_easy_setopt` BL callers grouped by `w1`; 3 `easy_init`, 10 `easy_cleanup`, 4 `multi_add_handle` callers; imports resolved via reloc map | proxy options `0x2714`, `0x27c1`, `0x2806`, `0x65`, `0xf8`, `0xf9`; setters `0x1a83d9c/0x1a83fa4/0x1a83fc4` | `0x193480c` proxy block, `0x193571c–0x1935abc`, `0x1a83d9c`, `0x1a83fa4`, `0x1a83fc4` |

NIFM flat hash `c36ba0e9…` (this pass) matches the independently produced `.pz_tmp/nifm_acq_work/nifm_client_evidence_236.json` `flat_size_bytes` 1,195,736; the Phase 6 report's 1,195,992 differs by 256 bytes of padding only — instruction VMAs agree.

---

## 7. DEEP READ — AREA 3: DHCP OPTION PARSING, PACKET BOUNDARY, UDP RECEIVER

**Location finding:** the DHCP client (`DhcpClient`, `DhcpcMain`, `[dhcpc]`, `Failed To send DhcpProtMsgType_…`) is implemented inside the 23.6.0 **bsdsocket** image, not nifm or ldn. `ldn` and `nifm` contain no DHCP parser strings (only unrelated hits). Named DHCP reports are MISSING, so all Area 3 statements below are fresh static evidence.

### 7.1 Receive-to-parser chain (VERIFIED instructions)

1. `0x91580` is the DHCP receive routine (frame `sub sp,sp,#0x5e0` at `0x9159c`; local payload buffer at `sp+0xc`, cleared with length `0x5c0` at `0x915d4–0x915e4`). Only direct caller found: `0x90690 b #0x91580` (thunk in the DhcpClient object's method table; the caller at `0x90640–0x90684` sets up the BPF/socket object at `x19+0xf90` and logs on failure).
2. `0x91df0` reads one packet from the BPF ring object `x19+0xf90` (`w1=0x800`, destination `x19+0x2024`, copy cap `w3=0x5dc` at `0x915f8`, flags out). Inside `0x91df0`, the packet length is clamped twice: `0x91ec4 sub x9,x26,#0xe` and `0x91f00` region; copy is `0x91ecc cmp x9,x21; csel` → at most `0x5dc`.
3. `0x92100` validates the Ethernet/IP/UDP framing on a second `0x5dc` stack buffer (`0x92114 sub sp,#0x5e0`, memset `0x5dc` at `0x92148`): rejects `≤0x13` (`cmp x2,#0x13; b.hi`), copies capped at `0x5dc` (`0x92158–0x92168`), checks protocol (`0x92184 mov w1,#0x14; bl 0x93f60`), and checks UDP length `0x9219c cmp x19,w0,uxth; b.hs`.
4. `0x91630–0x91654`: takes received length `w0=[x19+0x2026]` → `bl 0xd3d70`; `and x8,x0,#0xffff`; **`0x91640 sub x2,x8,#0x1c`** (strip 28-byte IP+UDP header); **`0x91644 cmp x2,#0x5c0`**; **`0x91648 b.hi #0x916e4`** (error path logs `0x12515e "%s: packet greater than DHCP size from %s"`); then `0x9164c add x0,sp,#0xc; 0x91650 add x1,x19,#0x2040; 0x91654 bl 0x11c9f0` = memcpy of `len-0x1c` bytes (≤ `0x5c0`) into the `0x5c0` buffer.
5. `0x91658` checks magic cookie at buffer offset 0xec (`ldr w21,[sp,#0xf8]` = `sp+0xc+0xec`) against `0x63825363` (`0x9165c/0x91660`); `0x91690–0x916a4` extracts option `0x35` (message type) with helper `0x94320`; valid types (≤9, mask `0x265`) dispatch to `0x94c20` at `0x91720` with the buffer pointer.

**Allocation capacity evidence:** receive copy writes at most `0x5c0` bytes into the buffer at `sp+0xc`; the frame extends `0x5e0` bytes, so the buffer end is `sp+0x5cc` and there are `0x5e0-(0xc+0x5c0) = 0x14` (20) bytes of headroom in the same frame (`tools/phase10_second_pass.py` PASS).

### 7.2 Option TLV parser `0x94020` (VERIFIED)

- Signature by use: `x0`=out/context, `x1`=message base (`x22`), `w2`=wanted option id (`w23`), `x3`=out-length pointer. Exactly 10 direct BL callers (`0x8da7c`, `0x90dd8`, `0x90e54`, `0x94344`, `0x943cc`, `0x94448`, `0x94484`, `0x944cc`, `0x9450c`, `0x9454c`).
- Bound: `0x94070 add x26,x22,#0x5c0`; walk starts at `0x94074 mov w28,#0xf0` (240). Options region = `0x5c0-0xf0 = 0x4d0` (1,232) bytes.
- Main loop `0x94090`: `x20=x22+x28`; `cmp x20,x26; b.hs` exit; `0x9409c ldrb w27,[x20]` (code).
- Matching option (`w23==w27`): `0x940cc ldrb w21,[x20,#1]` (length); `0x940d0–0x940dc` computes `x9 = x8 + len + 1` and **`cmp x9,x26; b.hi #0x94224`** → returns 0 (reject) if option end is past `0x5c0`. Guard at `0x94148` passes remaining length to copy `0x11f500`.
- Pad (`code==0`): advances by 1 (`0x940f0–0x940fc`). End (`code==0xff`): terminates, or switches to overloaded regions when flag `w10` is set (`0x94118–0x941d0`).
- **Option 52 (`0x34`) overload**: `0x94104 cmp w27,#0x34; b.eq 0x94194`; `0x94198–0x9419c **ldrb w8,[x8,#2]**` reads the overload value byte with **no `len>=1` and no `x28+2 < x26` check**. The value byte is used only to select `file` (offset `0x6c..0xec`, bound `base+0x6c` at `0x94184` with `x28=0x2c`) or `sname` fields inside the same buffer.
- Other options: `0x941b0–0x941bc` reads length at `[x20,#1]` then advances `x28 = x28 + len + 2`; next loop compares against `x26` before the next code read.

### 7.3 Logical boundary vs physical allocation

| Read | Maximum address relative to buffer `B=x22` | Relative to 0x5c0 buffer | Relative to 0x5e0 frame (`B=sp+0xc`) | Classification |
|---|---|---|---|---|
| option code `0x9409c` | `B+0x5bf` | inside | `sp+0x5cb` | inside |
| option length `0x940cc` / `0x941b4` when code at `B+0x5bf` | `B+0x5c0` | +1 byte past logical end | `sp+0x5cc` (still < `sp+0x5e0`) | **logical boundary read, inside allocation** |
| overload value `0x9419c` when code at `B+0x5bf` | `B+0x5c1` | +2 bytes past logical end | `sp+0x5cd` (still < `sp+0x5e0`) | **logical boundary read, inside allocation** |
| matching option data copy | bounded by `x9 <= x26` (`0x940dc`) | inside | inside | bounded |

**Conclusion:** a malformed option stream can make the parser read up to 2 bytes past the `0x5c0` DHCP packet end, but those bytes are inside the same 0x5e0 stack frame (20 bytes of headroom). No physical out-of-bounds read or write is demonstrated. The bytes read are used only as an overload selector and option length; no disclosure or control primitive is shown. The 0x34 path is reached only if the parser encounters code 0x34 before an end/pad terminator within the option region.

**Reachability:** the DHCP client process/socket is part of the network stack; the receive routine is the parser's only feed in this function. The exact UDP port binding, BPF filter/attach call, and whether an off-link or unauthenticated sender can deliver a DHCP message to this client are **UNKNOWN** (no network test allowed). UDP receiver registration and parser callers are therefore **INFERRED from the receive routine**, not proven end to end.

**Verdict Area 3:** PARTIAL. Parser, packet bound and allocation capacity are VERIFIED. Only logical packet-boundary reads are shown, not physical OOB. Named DHCP reports are MISSING; real reachability is not demonstrated.

---

## 8. DEEP READ — AREA 4: NIFM SERVICE DISPATCH, CLIENT MAPPING

### 8.1 Verified dispatch (23.6.0 nifm flat VMA)

All six PMs were re-derived from bytes (`tools/phase10_nifm_verify.py`, `.pz_tmp/p10/nifm_dispatch.json`):

| PM | Entry (this pass) | Checker | Dispatch mechanism | Commands | Implemented |
|---|---:|---:|---|---:|---:|
| PM1 | `0x32550` | `0x32660` | compare chain → stubs | 0–4 | 5 (cmd0 `0x327bc`, cmd1 `0x32910`, cmd2 `0x32ab0`, cmd3 `0x326f4`, cmd4 `0x32c10`) |
| PM2 | **`0x81e50`** | inline (`0x81e6c` length, `0x81e78` magic `0x49434653`) | `cmp w8,#5/#4` | 4, 5 | 2 (cmd4 block `0x81eb8` → `bl 0x81f90`; cmd5 block `0x81efc`) |
| PM3 | `0x82330` | `0x82440` | `adr x9,#0xe5511`; byte table; `adr x10,#0x82464`; `ldrb`; `br x10`; range `sub w8,w4,#1; cmp #0x38` | 1–57 (57 slots) | **56**; cmd 3 byte = 56 → branch slot `0x82464+56*4 = 0x82544` = default error `mov w0,#0xba0a; movk #1; ret` |
| PM4 | `0x878c0` | `0x879d0` | compare chain | 0–5 | 6 (cmd0 `0x87b24`, cmd1 `0x87bdc`, cmd2 `0x87a0c`, cmd3 `0x87bc4`, cmd4 `0x87c50`, cmd5 `0x87a6c`) |
| PM5 | `0x88060` | `0x88170` | `adr x9,#0xe554a`; halfword table; `adr x10,#0x881bc`; `ldrh`; `br x10`; range `cmp w4,#0x1a` | 0–26 (27 slots) | 26; cmd 7 halfword 807 → `0x881bc+807*4 = 0x88e58` = default error |
| PM6 | `0x898a0` | `0x899b0` | compare chain | 0–2 | 3 (cmd0 `0x89b70`, cmd1 `0x89d20`, cmd2 `0x89a00`) |

**Total implemented = 5+2+56+6+26+3 = 98** (`tools/phase10_second_pass.py` PASS).

### 8.2 Corrections to the prior NIFM report (verified against bytes)

1. **Address shift:** the body of `IPC_NIFM_DISPATCH.md` lists handler/table/PM addresses 0x100 too high; its top correction note is right. This pass confirms PM2 = `0x81e50`, PM3 checker/table = `0x82440`/`0xe5511`, PM5 table/branch base = `0xe554a`/`0x881bc`, PM3 default = `0x82544`, PM5 default = `0x88e58`. The prior body's PM1/PM4 handler lists were wrong in the same way.
2. **PM3 command 3:** the prior table omitted cmd 3 and the prose claimed 57 implemented commands. The byte table proves cmd 3 maps to the default error block, so PM3 has **56 implemented + 1 default-error** (57 slots). Total 98 is correct.
3. PM1's PM binding to `nifm:a/s/u` remains **INFERRED** (registration at `0x80c44/0x80ca0/0x80cf4` via `bl 0x30ef0` in prior report; factory-to-vtable trace not completed here).

### 8.3 Descriptor consistency and client mapping

- The three sample handlers from the prior report (`PM1 cmd3`, `PM4 cmd5`, `PM5 cmd0`) call request-context vtable methods (`+0x20`, `+0x28`, `+0x48`, etc.), check the NN-style result (`and w8,w0,#0x1ff; cmp #0xa`), and compare returned buffer lengths against `0x10` before use (**PRIOR**, consistent with code shape seen here). The bounds arithmetic inside those context methods is in framework code not present in the nifm image → **UNKNOWN**.
- 23.6.0 `systemWeb`/`openWeb` contain `nifm:a/s/u` strings (e.g. systemWeb `0x9d7cad/0x9d7cb4/0x9d7cbb`), CMIF proxy type names (`nn::nifm::detail::IStaticService`, `IGeneralService`, `IScanRequest`, `IRequest`), and `GetCurrentProxySetting()` error strings; code references to the service strings exist at `0x5ddd60/0x5ddf10/0x5de0c0` (systemWeb) and equivalents in openWeb (`.pz_tmp/nifm_acq_work/nifm_client_evidence_236.json`).
- Per-command client builders sending specific NIFM command IDs were **not** extracted; the shared-marshaller survey found no NIFM-bound command. Client→command-ID map is **UNKNOWN**.

**Verdict Area 4:** PARTIAL — dispatch VERIFIED and corrected; client mapping and descriptor-method internals UNKNOWN.

---

## 9. DEEP READ — AREA 5: PROXY TLS VERIFICATION STATE AND REUSED EASY-HANDLE STALE-STATE

### 9.1 Preference setters (VERIFIED)

| Export / function | VA | Behavior |
|---|---:|---|
| `WKC::WKCPrefs::setProxy(bool, char const*, int, bool, char const*, char const*, char const*)` | `0x1a83d90` (export, size 8; body `0x1a83d9c`) | loads singleton `[0x2137d10]`; if non-null builds `WTF::String` copies and calls `0x1930f0c(instance, bool, type, port, strs…)`. Null strings use an internal empty string at `0x1b43e9b` |
| `setProxy(bool, char const*, int, ProxyType, …)` | `0x1a83d9c` (second overload, size 0x204) | same path |
| `WKCPrefs::verifyProxyCert(bool)` | `0x1a83fa4` | `and w9,w0,#1`; **`strb w9,[x8,#0x1b1]`** on the singleton |
| `WKCPrefs::setProxyRootCAFile(char const*)` | `0x1a83fc4` | copies `WTF::String` and stores at **`[x20+0x1b8]`**; releases old string |
| `0x1930f0c` (setter target) | `0x1930f0c` | stores proxy type at `[x19+0x180]` (default `0x50`) and string at `[x19+0x198]`; further fields follow. It is called only from `0x1a83ea8` (the setProxy body) |

### 9.2 Easy handle allocation and reuse (VERIFIED)

- `wkc_curl_easy_init` stub at `0x1aa02f0`; `wkc_curl_easy_setopt` stub at `0x1aa0300`; `cleanup` at `0x1aa0350` (resolved through the NRO reloc/GOT map in `tools/phase10_proxy_scan.py`).
- 3 direct `easy_init` callers: `0x1916df8`, `0x19348d0`, `0x193d8c8`. 10 `easy_cleanup` callers (e.g. `0x1934558`, `0x1934b5c`, `0x193c580`, `0x193d9ac`, `0x193da30`).
- In `0x193480c` request configuration: `0x19348c4 ldr x19,[x8,#0x10]`; `0x19348c8 ldr x8,[x19,#0x2e0]`; `0x19348cc cbnz x8,#0x19348dc`; otherwise `0x19348d0 bl #0x1aa02f0`; `0x19348d4 str x0,[x19,#0x2e0]`. **A non-null handle at object+0x2e0 is reused without cleanup or reset.**

### 9.3 Per-configuration proxy option writes (VERIFIED immediates)

All these are on the handle `[x19+0x2e0]` inside the configuration function starting at `0x193480c`:

| Option immediate | Site | Source | Condition |
|---:|---|---|---|
| `0x2714` (object pointer) | `0x1935750`/`0x1935760` (also `0x19171f4` in the second setup path) | `x22+0x178` string (copied to `sp+0x48`) | only when `[x19+0x312] bit0 == 0` and `[x22+0x178]` non-null and length ≠ 0. Null/empty/flag → branches to `0x19357d0`, **skipping** this setopt |
| `0x27c1` (object pointer) | `0x19357dc`/`0x19357e0` | constant string `0x1b768be` (`127.0.0.1, localhost` region) | on both proxy-enabled and proxy-disabled paths |
| `0x65` | `0x19359c4`/`0x19359e0` | `[x22+0x184]`: value 1 → `w2=1`; value 8 → `w2=8` (plus `0x54=1`); other → `0x1935a88` with `w2=0` | always read |
| `0x3b` | `0x19359b0` | `w2=[x22+0x180]` | always |
| `0xf8`, `0xf9` | `0x1935a70`/`0x1935a78`, `0x1935a84`/`0x1935a8c` | `x2=xzr` (0/0) | **only when `[x22+0x1b1] != 1`**; when it equals 1 the code instead checks `[x22+0x1b8]` and goes to set `0x2806` |
| `0x2806` (object pointer) | `0x1935a3c`/`0x1935a4c` | `x22+0x1b8` string | only when `[x22+0x1b1] == 1` and `[x22+0x1b8]` non-empty |
| `0x54` | `0x19359ec`/`0x19359f4` | `w2=1` | only in the `[x22+0x184]==1` branch |

Upstream numbering context (e.g. 10004=`CURLOPT_PROXY`, 10177=`CURLOPT_NOPROXY`, 10246=`CURLOPT_PROXY_CAINFO`, 101=`CURLOPT_PROXYTYPE`, 248/249=`CURLOPT_PROXY_SSL_VERIFYPEER/VERIFYHOST`) is **INFERRED** only; the verified facts are the immediates passed to Nintendo's own `wkc_curl_easy_setopt` stub.

### 9.4 Stale-state hypothesis result

**Proven static conditions (on a reused handle):**

1. **Proxy object not cleared** on the disable path: when `[x22+0x178]` becomes null/empty or flag `[x19+0x312] bit0` is set, the code jumps to `0x19357d0` and never executes `setopt(0x2714, NULL)`. A handle that previously received a non-null `0x2714` keeps it until another request configuration writes it or `easy_cleanup` runs.
2. **Proxy certificate verification not re-enabled** after a 0→1 change of `verifyProxyCert`: options `0xf8`/`0xf9` are only ever written with value 0 at `0x1935a70–0x1935a8c`; when `[x22+0x1b1]==1` they are skipped. If a handle was configured while `verifyProxyCert` was false, the zeros persist on the reused handle when the setting later becomes true, unless the branch sets them elsewhere (none found; only these two immediate sites in the whole text scan).

**Not proven:** whether one handle at object+0x2e0 is reused across multiple request configurations after a preference change. The handle is per `[x19+0x2e0]` object; its lifetime across requests and the caller of `0x193480c` (no direct BL callers; indirect call) are **UNKNOWN**. Whether a local preference change is attacker-controlled is **UNKNOWN** — proxy preferences are console settings, not remote input. No consequence (bypass of proxy TLS verification) is demonstrated; it is a static condition only.

**Verdict Area 5:** PARTIAL — setters, singleton fields, reused handle, and conditional option writes are VERIFIED; stale-state conditions are statically proven for a reused handle; handle-reuse reachability and security consequence are UNKNOWN. Named proxy reports are MISSING.

---

## 10. INDEPENDENT SECOND PASS

A second script (`tools/phase10_second_pass.py`) recomputed arithmetic and counts directly from the flat images, separate from the first-pass scripts:

- DHCP: frame `0x5e0`, memset `0x5c0`, recv cap `0x5dc`, header strip `0x1c`, guard `cmp x2,#0x5c0` with `b.hi`, headroom 20 bytes, options start `0xf0`, bound `0x5c0`, region `0x4d0`, option 0x34 compare and `ldrb [x8,#2]`, matched-option `cmp x9,x26` guard — **all PASS**.
- NIFM: PM3 slots 57, implemented 56, cmd 3 → `0x82544`; PM5 default-error set `[7]`, implemented 26; total 98; PM2 `0x81e50` contains SFCI magic `0x4943` — **all PASS**.
- Area 1/2 instruction checks (`tools/phase10_bsd_tls_verify.py`): 31 checks PASS, 0 FAIL (log `7a44216c…`). An earlier draft had two check-wording failures that were corrected (callback entry is an integrity prologue, not `nop`; `crls.pem` string slice trimmed of the NUL); the underlying instructions were valid in both runs.
- Hash checks were recomputed independently in the inventory run and in the final `sha256sum` pass.
- A separate reviewer-style challenge of reachability/consequence: no area has a confirmed attacker-controlled input path to the identified static conditions; no claim exceeds the evidence.

---

## 11. UNRESOLVED QUESTIONS

1. Retail caller of `WKCWebKitSSLRegisterCRL/Unregister/DeleteAll` or a config toggle that fills the CRL registry (Area 1).
2. Presence/resolution of `crls.pem` on console; `oss_wkc` internals; effective runtime `X509_VERIFY_PARAM` flags (Area 1).
3. Request-context `+0x10` implementation; HIPC descriptor kind/direction/size encoding; kernel mapping/permission and ownership; client `0x1d`/`0x1e` builder (Area 2).
4. DHCP UDP socket registration/port 68 binding/BPF filter and real remote reachability; whether the 2-byte logical read is observable in any behavior (Area 3).
5. Per-service NIFM client builders and command-ID→handler match for 23.6.0 applets; factory-to-vtable binding for PM1; request-context bounds methods (Area 4).
6. Lifetime/reuse of the easy handle at `[object+0x2e0]` across preference changes; indirect callers of `0x193480c` and second setup path; use of `verifyProxyCert` (`+0x1b1`) in other modules (Area 5).
7. Named DHCP and proxy input reports (4 files) were MISSING; prior certificate-blocklist report was used only as context.

---

## 12. STATUS PER AREA

| Area | Status |
|---|---|
| 1 TLS/CRL | **PARTIAL** — `REGISTRATION_ONLY_236`; `NO_RETAIL_CALLER_FOUND_236`; runtime UNKNOWN |
| 2 bsdsocket | **PARTIAL** — `NO_PRE_HANDLER_DEFECT_PROVEN`; vtable/kernel/client UNKNOWN |
| 3 DHCP | **PARTIAL** — parser and packet bound VERIFIED; logical-boundary read only; reachability UNKNOWN |
| 4 NIFM | **PARTIAL** — dispatch VERIFIED/corrected (`DISPATCH_VERIFIED_236`); client mapping UNKNOWN |
| 5 Proxy | **PARTIAL** — setters/reuse/conditional options VERIFIED; stale-state condition static; consequence UNKNOWN |

---

## 13. GLOBAL SELF-REVIEW

| Area | DONE / PARTIAL / UNKNOWN / MISSING |
|---|---|
| 1 TLS/CRL | **PARTIAL** (caller and runtime UNKNOWN; canonical path for the CRL input report MISSING locally, equivalent used) |
| 2 bsdsocket | **PARTIAL** (server-side DONE; vtable/kernel/client UNKNOWN) |
| 3 DHCP | **PARTIAL** (parser/bound DONE; named DHCP reports MISSING; UDP reachability UNKNOWN) |
| 4 NIFM | **PARTIAL** (dispatch DONE/verified and corrected; client mapping UNKNOWN) |
| 5 Proxy | **PARTIAL** (setters/reuse DONE; named proxy reports MISSING; handle-reuse conditions and consequence UNKNOWN) |

**Unresolved items explicitly listed**

- Unresolved callers: retail CRL registration caller; DHCP UDP receiver registration/BPF attach; per-service NIFM client builders; indirect callers of the proxy configuration `0x193480c` (and `0x1916f80`).
- Unresolved allocation capacities: DHCP buffer capacity is VERIFIED (0x5c0 buffer in 0x5e0 frame); no other capacity remains open for Area 3. Descriptor pointer provenance and kernel copy capacity for Area 2 remain UNKNOWN.
- Unresolved kernel mapping: Area 2 request-context `+0x10`, HIPC descriptor mapping/permissions and ownership remain UNKNOWN (no kernel artifact in scope).
- Unresolved runtime flags: `X509_VERIFY_PARAM` effective flags, `CRL_CHECK` activation, curl fork `0x27b9` handling — UNKNOWN / NOT TESTED.
- Unresolved descriptor contracts: Area 2 HIPC kind/direction/size encoding and the `[ctx+0x4d]` gate reachability — UNKNOWN; Area 4 request-context bounds methods — UNKNOWN.
- Unresolved handle-reuse condition: whether `[object+0x2e0]` sees multiple configuration passes after a proxy/verifyProxyCert preference change — UNKNOWN.

**Confirmations**

- All artifact hashes were independently recomputed with SHA-256 in this pass, and the key instruction addresses were independently rechecked by a second script (`tools/phase10_second_pass.py`, `tools/phase10_bsd_tls_verify.py`; 0 FAIL).
- **No Nintendo binary and no script from prior reports was executed.** Only my own Python analysis scripts were run, read-only, on local image files. No console, emulator, network packet, TLS endpoint, or firmware update was used.
- **No secret, key, token or credential was read, used or exposed.** `prod.keys` was not accessed.
- **A complete attacker-controlled input → reachable path → unsafe operation → security consequence chain was NOT proven** in any of the five areas. Confirmed facts are marked VERIFIED, strong inferences INFERRED, and stale-state consequence speculation is marked as not proven. Negative results from prior phases are preserved; the NIFM address/count correction is recorded.
