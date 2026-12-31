# PHASE 9 TASK 4 — NETWORK AND CONFIGURATION TRUST BOUNDARY AUDIT

**Project:** PROJECT ZERO — static security research, Nintendo Switch (Mariko / Horizon OS)
**Date:** 2026-12-31
**Primary target:** Horizon OS **23.6.0** (local firmware tree)
**Comparison only:** HOS 23.5.0 artifacts where a verified matching artifact exists
**Method:** static, read-only analysis. No Nintendo binary was executed. No console, emulator, over-the-air radio, or network was used. No keys or secrets are included. No runtime TLS handshake, IPC message, or Bluetooth packet was tested.

**Evidence labels used in this report**

| Label | Meaning |
|---|---|
| **VERIFIED** | Read directly from the named bytes/instructions or recomputed by the named script in this pass. |
| **INFERRED** | Supported by code shape or prior verified facts, not proven end to end. |
| **PRIOR** | Taken from an earlier report that is present locally; not re-derived here. |
| **UNKNOWN** | Required code, caller, mapping, or runtime state was not found. |
| **MISSING** | Required report or artifact was not present in the workspace/corpus. |
| **NOT TESTED** | Runtime behavior was not executed. |

**Address conventions**

- `webkit_wkc.nro`, `peer_wkc.nro`, `oss_wkc.nro`: **NRO VA = raw file offset** in the decompressed `.nro` file. The WebKit NRO has a 0x10 wrapper prefix; `NRO0` starts at 0x10, code starts at 0x80, and `MOD0` is at 0x1aa5064 for 23.6.0. All 23.6.0 NRO addresses below are in this convention.
- `bsdsocket main`, `settings main`, `btm main`, `bluetooth main`: **flat decompressed NSO0 VMA** with `.text` at 0x0 (as defined in each prior report and reproduced by the loader used here). Raw file offsets differ.
- Web applets (`systemWeb`, `openWeb`, `ssl`, `ns`): **NSO VA** in the decompressed NSO (`raw file offset = VA + 0x100` except where noted); this report quotes only raw scanned offsets where an NSO VA was not derived.
- Earlier ELF-wrapper addresses use `NRO VA = ELF VMA + 0x80`; they are never mixed with NRO VA here.

---

## 1. EXECUTIVE VERDICT

**No vulnerability is established in any of the four areas.** No area meets the four-part claim bar (attacker-controlled input, demonstrated reachable path, concrete unsafe/unauthorized operation, demonstrated security consequence). All runtime behavior remains **NOT TESTED**.

| Area | Verdict | Short reason |
|---|---|---|
| 1 — TLS / certificate / CRL | **PARTIAL — `REGISTRATION_ONLY_236` / `NO_RETAIL_CALLER_FOUND_236`** | 23.6.0 WebKit exports and wires the CRL registration API to the unchanged 23.5.0 `peer_wkc`. The only `X509_VERIFY_PARAM_set_flags` site still cannot set `CRL_CHECK` (0x4) or `CRL_CHECK_ALL` (0x8). A custom verify-callback branch for error 3 exists and forces success + clears the error, but no retail caller fills the CRL registry, `crls.pem` was not found in the corpus, and the `oss_wkc`/`ssl` internals were not traced. |
| 2 — bsdsocket zero-length descriptor / message boundary | **PARTIAL — `NO_PRE_HANDLER_DEFECT_PROVEN`** (preserved) | Server wrappers/implementations for `0x1d`/`0x1e`, first-byte-read ordering, count arithmetic and caps are verified in 23.6.0. The request-context vtable `+0x10` implementation, kernel descriptor mapping/permission contract, and a client command builder for `0x1d`/`0x1e` are **UNKNOWN**. No out-of-bounds read or write is claimed. |
| 3 — Settings command 10 | **PARTIAL — `HANDLER_VERIFIED_NO_CLIENT`** | `set` command 10 (`0x28fe8 → 0x29bd0`) is re-derived from the fresh 23.6.0 image. It requests a `{NULL,0x80}` buffer through request-context `+0x10`, calls impl slot `+0x70` (`0x44fe0`), and requires a response of at least `0x10` bytes. No client invocation and no downstream reader consuming the returned buffer were proven. (`set:sys` command 10 is a different command and is not the target of the prompt addresses; see §5.3.) |
| 4 — Bluetooth BTM / driver input | **PARTIAL — `ARTIFACTS_VERIFIED_NO_PARSER_PATH`** | 23.6.0 `btm` and `bluetooth` (driver) artifacts are located, hashed and scanned. Event-name strings show BLE/pairing surface names, and the driver embeds Broadcom BSA/UART configuration strings. No external-ingress-to-parser chain, no BLE advertising data parser, and no enabled scanning state were established. No over-the-air test was done. |

**Answer to the key trust-boundary questions**

- Does 23.6.0 retail code prove CRL enforcement? **No.** Registration API presence is verified; a retail caller and a path from stored bytes to `X509_STORE`/CRL parsing are not proven.
- Does 23.6.0 ignore a missing issuer CRL error? **Statically, yes, in one callback branch**: if the verify callback's `preverify_ok` is 0 and `X509_STORE_CTX` error field at `+0xb0` is `3`, the callback sets its return to 1 and clears the error at `0x194289c–0x19428b0`. This is a missing-CRL tolerance branch, not a CRL-enforcement mechanism, and it is exercised only if `CRL_CHECK` were enabled. It does not bypass the certificate blocklist path (which can still reject) and does not prove a TLS outcome.
- Is a CRL-file load failure the same as a missing issuer CRL? **No.** The `crls.pem` path is set as a cURL option (`0x27b9`) and its setopt return is checked at request setup (`0x193e23c`). That is a separate setup failure path from the X.509 verify error 3 handled inside the verify callback.
- Does a zero-length descriptor reach the first-byte read? **The instruction ordering is verified; reachability is not.** The descriptor comes from request-context vtable `+0x10`; its implementation, the kernel mapping, and a client builder are unknown.
- Does any retail client call Settings command 10? **Not proven.** Command presence and ACL are not invocation proof.
- Does Bluetooth scan arbitrary advertisements or accept all profiles? **Not assumed and not proven.** Event labels exist; the transport-to-parser path and the scan/connection states remain unknown.

---

## 2. EXACT ARTIFACT MANIFEST AND PROVENANCE

### 2.1 23.6.0 binaries used (primary evidence)

All hashes below were recomputed in this pass (`tools/phase9_tls_236.py`, `tools/phase9_area_verify.py`, `tools/phase9_bt_scan.py`, and `sha256sum`). Paths are under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\` unless noted.

| Role | Path (relative to firmware root) | Bytes | SHA-256 | Build identity |
|---|---|---:|---|---|
| WebKit NRO (archive entry) | `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | 23.6.0 BrowserDll |
| WebKit NRO (decompressed, used) | `FreeBuff/CERT_BLOCKLIST_support/webkit_wkc_23.6.0.nro` (decompressed from the entry above) | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | `NRO0` at 0x10; 4,881 dynsyms |
| peer NRO (archive entry) | `BrowserDll/BrowserDll_23.6.0/nro/.../peer_wkc.nro.lz4` | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` | 23.6.0 BrowserDll |
| peer NRO (decompressed) | `FreeBuff/CERT_BLOCKLIST_support/peer_wkc_23.6.0.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | **byte-identical to 23.5.0 peer** |
| oss NRO (archive entry) | `BrowserDll/BrowserDll_23.6.0/nro/.../oss_wkc.nro.lz4` | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` | 23.6.0 BrowserDll |
| oss NRO (decompressed) | `FreeBuff/CERT_BLOCKLIST_support/oss_wkc_23.6.0.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | **byte-identical to 23.5.0 oss**; contains `3.5.9` |
| systemWeb main (raw NSO) | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | buildinfo `revision:56242`, `date:2026-11-25 22:45`, `netfront_3:3.31.19`, `netfront_0:0.31.5`, `nup_version:23.6.0` |
| systemWeb main (decompressed) | `FreeBuff/CERT_BLOCKLIST_support/systemWeb_23.6.0_uncompressed.nso` | 12,369,928 | `2453c91f71d209461a88e6a2fe8fac142c87447151429ab037f7c9838f29e397` | NSO VA = file offset − 0x100 |
| systemWeb NPDM | `.../0100000000001042_systemWeb/Program/.../section0/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | ACL/DAC metadata only |
| openWeb main (raw NSO) | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | buildinfo same revision/date `22:40`, `nup_version:23.6.0` |
| openWeb main (decompressed, this pass) | `FreeBuff/.pz_tmp/openWeb_236_uncompressed.nso` | 12,341,248 | `eb30ab5d3f49debc1c2f602141cba65b43af275c3d333b98ec27f10a5637ef09` | flags 0x3f → decompressed |
| openWeb NPDM | `.../0100000000001043_openWeb/Program/.../section0/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | ACL/DAC metadata only |
| ssl service main (raw NSO) | `Firmware_23.6.0/titles/0100000000000024_ssl/Program/04f8325497cee991e30157b4a891aa19.nca/section0/main` | 2,103,370 | `d6b72fa663568e2136806845d22b55aacece3233934d9ca1a012b24ed814d14b` | title `0100000000000024` |
| ssl service main (decompressed) | `FreeBuff/.pz_tmp/ssl_236_uncompressed.nso` | 3,312,728 | `ad52eb4e39f783d4bdf2c0406725b2786caff3426a3e3b39a870dc8e298eb359` | flags 0x3f; strings only |
| ssl NPDM | `.../0100000000000024_ssl/Program/.../section0/main.npdm` | 1,096 | `507d33e0bc6a83297df538cf75b9253accc2dd191610b4d4c30b4f719262aefc` | metadata only |
| ns service main (decompressed, this pass) | `FreeBuff/.pz_tmp/ns_236_uncompressed.nso` | 3,875,600 | `84731e435701b44a2e4967576b7e4cf1534c23c5ba3d5507310e9ec24367e151` | raw `main` 1,880,527 bytes; flags 0x3f |
| bsdsocket main | `Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` | NSO0 flags 0x3f; build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` |
| bsdsocket NPDM | `.../0100000000000012_bsdsocket/Program/.../section0/main.npdm` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` | metadata only |
| settings main (raw NSO) | `Firmware_23.6.0/titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` | NSO0 flags 0x3f; build-id `3fac10e68e9f03152f3fe54db6876ad88bfbb609` |
| settings flat image (fresh decompression) | `FreeBuff/.pz_tmp/settings_task5/settings.flat.bin` (regenerated in memory by `settings_nso.load_flat`) | 708,936 | `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` | `.text` 0–0x78FF4, `.rodata` 0x79000–0xA7468, `.data` 0xA8000–0xAD148 |
| settings NPDM | `.../0100000000000009_settings/Program/.../section0/main.npdm` | 1,000 | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` | metadata only |
| btm main | `Firmware_23.6.0/titles/010000000000002a_btm/Program/516d6d6ff620f24b839451015e3f278c.nca/section0/main` | 252,988 | `2700127fbdd24526be8edb79130f1b0df5e4525731d6889c08531d8ad5b67a20` | NSO0 flags 0x3f; build-id `72fc67f6b4096661fdf4773527e84967b7d8a460000000000000000000000000`; flat 495,856 bytes, SHA-256 `e3d88ca5a2108925eafa1902f7abf7557533e2d2e3f2f379f0eaaea95da2f534` |
| btm NPDM | `.../010000000000002a_btm/Program/.../section0/main.npdm` | 1,064 | `46076a8660299f7ee7a8192de75dc017a136a57cef30a3d4c9cc7893195fd166` | metadata only |
| bluetooth driver main | `Firmware_23.6.0/titles/010000000000000b_bluetooth.autog/Program/744471ddf47fc51b06291043283adca4.nca/section0/main` | 900,008 | `9d7775dae8893cdb0b1e26e3c1709364fae6a56984292cbe4629451dfd814532` | NSO0 flags 0x3f; build-id `064521c83399e09105d9a190688bf8b8c2c7f17c000000000000000000000000`; flat 1,435,904 bytes, SHA-256 `c649ee551c4a2588f72077b7415d5f3a8996e8389684a64406cc163facd56590` |
| bluetooth driver NPDM | `.../010000000000000b_bluetooth.autog/Program/.../section0/main.npdm` | 1,036 | `acb1b93386128c16ff753f6d72824e506807b76be69f9ecc23d444e87a8645f3` | metadata only |
| certBlocklistCommon.json (23.6, BrowserDll) | `BrowserDll/BrowserDll_23.6.0/browser/certBlocklistCommon.json` | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` | 37 records: 26 string serials, 11 null serials |
| certBlocklistCommon.json (23.6, Firmware NCA) | `Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/browser/certBlocklistCommon.json` | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` | byte-identical copy |

**Identity levels:** Archive/file identity = the SHA-256/size values above. Internal build consistency = NSO/NRO headers, build IDs and buildinfo strings above. **Nintendo authenticity is NOT TESTED** (no NCA signature/certificate verification and no key use). **Physical-console attribution is UNKNOWN** (no console was read).

### 2.2 Verification scripts and logs produced in this pass

| File | Bytes | SHA-256 |
|---|---:|---|
| `tools/phase9_tls_236.py` | 8,032 | `2d79131c3397f8132effca967cce758ee05ccffa7130e43629ac718f059c6b15` |
| `tools/phase9_area_verify.py` | 2,767 | `e540491e3143ea6da75f8ea1354874a10e3b349bcc28e41cc1131383db11e1d9` |
| `tools/phase9_bt_scan.py` | 3,136 | `a2937bfc543ab1a4182239047c98f423e10e9339529a2266983a23d6a86ac6d7` |
| `.pz_tmp/phase9_tls_236.log` | 4,786 | `5be4a3d98497499d9aee90ddd070f9df762958df767445c2c8490333ad9de790` |
| `.pz_tmp/phase9_area_verify.log` | 12,644 | `f7370e9ea7ef03a6937c86313a097bdb0de67c2f43d61dfde55db20cd92bd88c` |
| `.pz_tmp/phase9_bt_scan.log` | 2,567 | `0f28bc54db1e777d62ae412767221ee31bcf875a4936427742122a5783d0b70b` |

Tool versions: Python 3.13.15; Capstone 5.0.7 (AArch64); `lz4.block` as installed locally; `sha256sum` (Git Bash). Existing reusable helpers: `CERT_BLOCKLIST_support/symlib.py`, `CERT_BLOCKLIST_support/nso_decompress.py`, `tools/bsdsocket_input_audit.py`, `.pz_tmp/settings_task5/settings_nso.py`. No new external tool was downloaded.

### 2.3 Prior reports read (present locally) and named inputs that are MISSING

Present and read as documentary inputs (not substitutes for binary checks):

| Report | Bytes | SHA-256 | Use |
|---|---:|---|---|
| `TLS_CRL_ENFORCEMENT_AUDIT.md` | 43,877 | `2dd20d1c8edf701b4328239f09ca865b4f8ff8a7f6594924f14d4b99bf0674aa` | 23.0.0/23.5.0 CRL baseline, gaps, `crls.pem` option semantics |
| `CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md` | 51,774 | `338209b57b6373ae5385ff167283947fb48c4d6040dd7a40b9f87bedf3555689` | 23.6.0 blocklist ABI, null-serial path, callback false-alarm correction |
| `PHASE6_02_BSD_PRE_HANDLER_ALLOCATION.md` | 42,058 | `44ca18903592a314e21af4a9809f3236a75dae45ab6b893b0812edb6558eaa37` | bsdsocket pre-handler allocation, dispatch, gaps |
| `BSDSOCKET_MESSAGE_COUNT_AUDIT.md` | 31,064 | `da85191608ad49785c0008b59bab1eb5cc302ef6694277291be9615c6c30c7f7` | count provenance/arithmetic, sink bound |
| `BSDSOCKET_HANDLER_INPUT_AUDIT.md` | 34,783 | `5e26c9ee2b18e8624062111e49c945382edb1ebe7f4b2c7899b266fb8fc2922c` | 143 handlers, selected handler inputs |
| `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | 32,114 | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` | descriptor/transport contract, `TRANSPORT_RULE_ONLY` |
| `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` | 41,368 | `f3ea96c2d55a4857ebf59a9604b747ca3af3114f3a905a4b9baea523ea5803fd` | `RETAIL_PATH_NOT_ESTABLISHED`, 22 shared client IDs |
| `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | 32,885 | `579f4ac1736b2ae9b8a12e8422e9392ca4a8ccc42b4b2cfa1b191c2150e9eae7` | downstream count contract |
| `.pz_tmp/p62/BSDSOCKET_ZERO_LENGTH_DESCRIPTOR_PROVENANCE.md` | — | `54d2a0234151eb629a22f290e180710c75dd83ad850032cd0695fd90d1e38135` | zero-length descriptor provenance (UNKNOWN/PARTIAL) |
| `.pz_tmp/p62/BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md` | 26,466 | `33f472d540c3541e2f644ee623d3c4724774e065d69ddd6e16ce05e52e284812` | zero-length rejection observability |
| `.pz_tmp/task9_inputs/history/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md` | 11,792 | `3b7980badd2c64c3dd03431074cb03446869980510f96f1d289b57478b183669` | zero-length buffer audit |
| `.pz_tmp/task9_inputs/history/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | 31,312 | `45a65b4523c71be1145000081a840b9bca3b12e22581513b19d8f91e16eefb3d` | CMIF descriptor boundary correction |
| `PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md` | 35,518 | `5616311a1a0dff56f13469165205e4c2b5b74ef05b7f35472758a44bd0e9dfbb` | Settings 299-handler map; `set:sys` 10 (different command) |
| `.pz_tmp/settings_task5/IPC_SETTINGS_DISPATCH.md` | — | `e51448be9ab3d4fa879d0af654b960f33397de80e27d045a813bff384b5e32fd` | service tables; note its `set:fd` label is superseded by Phase 6 correction |
| `.pz_tmp/settings_task5/SETTINGS_VALUE_RANGE_INTERNAL.md` | — | `820ad4317ba030e79d254504046e0cd0ffdb9caf6ce9947dc905f1c9736b82f8` | 23.6.0 settings raw provenance; value-range findings |
| `.pz_tmp/mariko/reports/bluetooth/bt.md` | — | `c6f9bb52f372ceb2cf6035b59d3857e95dfa8a23bd6a40eb5455551afdb73554` | Bluetooth stack map, prior BTM equality caveat |
| `.pz_tmp/mariko/reports/hypotheses/HYPOTHESIS_3_BLUETOOTH_RESEARCH.md` | — | `528ecabbd346f2497f9630369a34dae5d35e39b17017834fb0762f2ad16a9925` | Bluetooth hypothesis, offline AD corpus, NOT TESTED |
| `.pz_tmp/mariko/reports/hypotheses/HYPOTHESES_1_2_3_SUMMARY.md` | — | `2a3826ef7382a5b5728ea1df942961ebc310f2832e0f44371c127cfbb0852436` | summary of hypotheses |
| `.pz_tmp/mariko/reports/2026-12-13-independent-review/23.6_static_surface_triage.md` | — | `d873d19de79d00ac864b2c2f5e856474e9a5e4470782a73ebd266b35eb805e3d` | 23.6.0 BTM hash, HTTP/NFC/DHCP/USB triage |
| `.pz_tmp/mariko/reports/2026-12-09-team/inputs/D3_CertBlocklist_TLS_Assessment.md` | — | `071f5e05ec597d5e1359888540bbbc2459e7f62e9329ebf26ec252ed51f26511` | blocklist ABI/thunk analysis, 2026-12-27 correction |

**Named inputs that are MISSING (branches kept UNKNOWN; no substitute invented):**

- `phase6-current-set/PHASE6_06_TLS_CERTIFICATE_CRL_ENFORCEMENT.md`
- `phase7-reports/phase7-2-tls-missing-crl-activation-closure/Phase7_Task2_Partial_Documentary_Package.zip` (and its `PHASE7_02...`, `provenance_review.md`, `required_report_inventory.csv`)
- `all-reports/website-reports/certificate-blocklist-issuer-only-scope-audit/CERTIFICATE_BLOCKLIST_ISSUER_ONLY_SCOPE_AUDIT.md`
- `all-reports/website-reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md`
- `all-reports/website-reports/cert-callback-abi-and-behavior/CERT_CALLBACK_ABI_BEHAVIOR.md`
- `all-reports/website-reports/cert-callback-invocation/CERT_CALLBACK_INVOCATION_EFFECT.md`
- `all-reports/website-reports/proxy-preference-caller-hunt/PROXY_PREFERENCE_CALLER_HUNT.md` (absent locally; earlier TLS report cites an external `.gemini` path)
- `all-reports/website-reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md`
- `all-reports/website-reports/proxy-tls-stale-state/PROXY_TLS_STALE_STATE.md`
- `phase8-current-set/PHASE8_05_SETTINGS_CMD10_DOWNSTREAM_READER_AUDIT.md`
- `phase7-reports/phase7-6-settings-request-buffer-consumer-closure/PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md`
- `all-reports/website-reports/settings-unchecked-value-use/SETTINGS_UNCHECKED_VALUE_USE.md`
- `all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md`
- `all-reports/discord-reports/1580954473117777920-BT6_CONTROLLER_PAIRING.md`

Also absent from the workspace (confirmed by filename search): a 23.5.0 `bsdsocket`, `settings`, `btm`, `bluetooth` or `ssl` executable. 23.5.0 comparison is therefore limited to BrowserDll NROs and web applets (§8).

---

## 3. AREA 1 — TLS / CERTIFICATE / CRL ENFORCEMENT (23.6.0)

### 3.1 Artifact and import verification

- `webkit_wkc.nro` 23.6.0 has **4,881** dynamic symbols. The three exported CRL entry points are present (`shndx=2`): `WKCWebKitSSLRegisterCRL(char const*, int)` at **0x1a9a7c8** (size 0x1c), `WKCWebKitSSLUnregisterCRL(void*)` at **0x1a9a7e8** (0x1c), `WKCWebKitSSLCRLDeleteAll()` at **0x1a9a808** (0x18). **VERIFIED.**
- WebKit also imports `wkcSSLRegisterCRLPeer`, `wkcSSLUnregisterCRLPeer`, `wkcSSLCRLDeleteAllPeer`, `wkcOsslCRLIsRegistPeer`, `SSL_CTX_set_verify`, `X509_VERIFY_PARAM_set_flags` (dynsym `shndx=0`). **VERIFIED.**
- Thunks (NRO VA, disassembled in this pass):
  - Register: `0x1a9a7c8 adrp x8,#0x2137000; ... ldr x8,[x8,#0xd10]; cbz x8 → return 0; b 0x1aa0d30`. **VERIFIED.**
  - Unregister: same gate; `b 0x1aa0d40`; NULL-object path returns `-1`. **VERIFIED.**
  - Delete-all: same gate; `b 0x1aa0d50`; NULL-object path returns. **VERIFIED.**
- `peer_wkc` 23.6.0 is byte-identical to 23.5.0 (`c4426f…`). Export table confirmed: `wkcSSLRegisterCRLPeer` **0xd594** (0x54), `wkcSSLUnregisterCRLPeer` **0xd5ec** (0xc0), `wkcSSLCRLDeleteAllPeer` **0xd6b0** (0xb0), `wkcOsslCRLIsRegistPeer` **0xde60** (0x28). **VERIFIED.**
- `oss_wkc` 23.6.0 is byte-identical to 23.5.0 (`59ce51…`). Strings present: `X509_STORE_add_crl` at **0x658d77**, `PEM_read_bio_X509_CRL` at **0x5e9b02**, `X509_CRL_free` at **0x5e9091**, `3.5.9` at **0x660c04**. **VERIFIED (presence only).**
- `ssl` service 23.6.0 contains **111** `CRL` string matches (for example `CRL Distribution Points`, `CRLChecker`, `CKO_NSS_CRL`, `SEC_ERROR_CRL_INVALID`), but no `RegisterCRL`, `crls.pem`, `X509_STORE_add_crl`, `PEM_read_bio_X509_CRL`, or `CURLE_SSL_CRL_BADFILE` string. Role of these strings in the retail ssl service was **not traced → UNKNOWN.**

### 3.2 CRL registration and storage re-derived (23.6.0 `peer_wkc`, same bytes as 23.5.0)

`wkcSSLRegisterCRLPeer` at `0xd594`:

```
0xd594  adrp x8,#0x109000
0xd598  mov w9,#0xff79 ; 0xd59c movk w9,#0x2571,lsl#16   ; expect 0x2571ff79
0xd5a0  ldr w8,[x8,#0x648]                              ; BSS guard at 0x109648
0xd5a4  cmp w8,w9 ; 0xd5a8 ccmp x0,#0,#4,eq ; 0xd5ac b.ne 0xd5b8
0xd5b0  mov x0,xzr ; ret                                ; reject NULL ptr / bad guard
0xd5b8  mov w5,w1 ; cmp w1,#0x2e ; b.lt 0xd5b0          ; length must be >= 46
0xd5c8  adr x0,#0x109648 ; ... ; b 0xd240               ; shared list helper
```

- The guard word is in `.bss` (file size is 798,720 = 0xC3000, so `0x109648` is beyond the file image). It is runtime-initialized; reading the file does not show `0x2571ff79`. **VERIFIED (location/offset).**
- Helper `0xd240` copies the caller buffer into a heap node and inserts it in the `peer_wkc` registry list; `wkcOsslCRLIsRegistPeer` (`0xde60`) returns true only when the guard equals `0x2571ff79` and the list head at `[registry+0x20]` is not the sentinel. **VERIFIED** (also documented in `TLS_CRL_ENFORCEMENT_AUDIT.md` §4.2; same bytes; not re-disassembled line by line here beyond the entry/exit shown).
- No parse of the stored bytes occurs in these functions. **VERIFIED (scope: these functions).**

### 3.3 Caller and configuration analysis in 23.6.0

- **Internal/caller scan:** a pure-Python AArch64 `BL`/`B` scan over the WebKit text range `0x80–0x1aa5064` for targets `0x1a9a7c8`, `0x1a9a7e8`, `0x1a9a808` returned **0 callers**. **VERIFIED (bounded to direct branches in WebKit text).**
- **Other 23.6.0 modules:** decompressed all five BrowserDll `core_3` NROs and scanned for `RegisterCRL`, `UnregisterCRL`, `CRLDeleteAll`, `wkcSSLRegisterCRLPeer`, `crls.pem`:
  - `webkit_wkc.nro`: export/import names and `crls.pem` only (1 internal string hit).
  - `peer_wkc.nro`: export names and `crls.pem` (the `|openssl_peer/crls.pem` path at **0x27dda**).
  - `oss_wkc.nro`, `cairo_wkc.nro`, `libfont.nro`: none of these names.
  - **VERIFIED.**
- **systemWeb 23.6.0 (decompressed):** zero hits for `WKCWebKitSSLRegisterCRL`, `WKCWebKitSSLUnregisterCRL`, `WKCWebKitSSLCRLDeleteAll`, `wkcSSLRegisterCRLPeer`, `RegisterCRL`. Present: `browser/certBlocklistCommon.json` at raw **0x92d28a**; `WKCWebKitSSLRegisterBlackCert`/`UntrustedCertByDER` name area at **0x90b7db**; `Failed to load CRL file (path? access rights?, format?)` at **0x95ee8a**. **VERIFIED.**
- **openWeb 23.6.0 (decompressed):** zero hits for CRL registration names, `RegisterCRL`, `crls.pem`; it has `certBlocklistCommon.json` and `RegisterBlackCert` names only. **VERIFIED.**
- **ssl 23.6.0 and ns 23.6.0 (decompressed):** zero hits for `RegisterCRL`, `crls.pem`, `X509_STORE_add_crl`, `PEM_read_bio_X509_CRL`. ssl has 111 `CRL` string hits as noted. **VERIFIED (names only).**
- **Conclusion (caller):** no retail `systemWeb`/`openWeb`/`ssl`/`ns` import or direct caller of the CRL registration API is present in the examined 23.6.0 set. This is a bounded negative result; runtime symbol lookup and other titles were not excluded → **UNKNOWN** outside this scope.

**Configuration conditions for `crls.pem` (23.6.0 WebKit):**

Two request-setup sites configure the cURL handle. Both are verified:

1. `0x193e1c0` routine (curl request setup):
   - `0x193e1f4–0x193e204`: reads context fields; `0x193e200 mov w1,#0x2751`; `x2=0`; `bl 0x1aa0300` (wkc_curl_easy_setopt); `cbnz w0 → 0x193e2ac` (error).
   - `0x193e220 bl 0x1aa0320` (import `wkcOsslCRLIsRegistPeer`); `tbz w0,#0 → 0x193e240`.
   - If registry non-empty: `0x193e22c adrp x2,#0x1b76000; add x2,x2,#0x885` → string at **0x1b76885** = `"|openssl_peer/crls.pem"` (the `crls.pem` substring is at `0x1b76893`); `0x193e234 mov w1,#0x27b9`; `bl 0x1aa0300`; `cbnz w0 → error`.
   - Continues with option `0x275c` (string at `0x1bc8856`), `0x4e8c` (callback/value), etc.
2. `0x1916f80` routine (second setup path): `0x1916fcc…0x1916fe0` sets option `0x2751`; `0x1916fe4 bl 0x1aa0320`; if true, `0x1916fec–0x1916fff` sets `0x27b9` to the same **0x1b76885** string.

- The path is selected **only** by `wkcOsslCRLIsRegistPeer` returning true (guard valid and registry list non-empty). No preference/config bit at `[singleton+…]` gates this selection in the observed sites. The wrapper gate is only a non-null singleton at `0x2137d10`. **VERIFIED (instructions).**
- Upstream libcurl maps `CURLOPT_CRLFILE` to option 10169 = **0x27b9**; the Nintendo fork's acceptance/handling of `0x27b9` was **not** proven → **INFERRED**. The corpus contains no `crls.pem` file; runtime resolution is **UNKNOWN / NOT TESTED**.
- **Can retail configuration enable CRL?** On the examined 23.6.0 static evidence: the `crls.pem` option cannot be selected until the `peer_wkc` CRL registry is non-empty, and no retail caller that fills it was found. No retail config toggle that fills the registry was found. Therefore CRL configuration is **not shown to be reachable from retail code**, and is **UNKNOWN** at runtime.

### 3.4 Verify-flag mutation (23.6.0)

The only verify-param setup observed in the 23.6.0 WebKit image is at `0x193e5a8–0x193e5c4`:

```
0x193e5a8  ldrb w8,[x22,#0x4b5]
0x193e5b0  lsl  x8,x8,#0x18
0x193e5b4  ldrb w9,[x22,#0x4b6]
0x193e5b8  orr  x21,x8,x9,lsl#25
0x193e5bc  bl   #0x1aa0ef0        ; obtain verify param
0x193e5c0  mov  x1,x21
0x193e5c4  bl   #0x1aa0ee0        ; X509_VERIFY_PARAM_set_flags(param, flags)
```

- Flags can only set bits 24–32. They cannot set bit 2 (`X509_V_FLAG_CRL_CHECK = 0x4`) or bit 3 (`X509_V_FLAG_CRL_CHECK_ALL = 0x8`). **VERIFIED.**
- `0x193e58c–0x193e598` sets the verify callback pointer to **0x19424d0** (`SSL_CTX_set_verify` call `0x1aa0eb0`). **VERIFIED.**
- Effective runtime `X509_VERIFY_PARAM` flags (defaults or other mutation inside `oss_wkc`) are **NOT TESTED / UNKNOWN**. No default is assumed.

### 3.5 Custom verify-callback branch for error 3 and separation from CRL-file load failure

In the 23.6.0 verify callback `0x19424d0` (true function entry; prologue + integrity sequence at `0x19424d0–0x19424e8`):

- Entry saves `x20 = x1` (`X509_STORE_CTX*`) at `0x1942510` and `w19 = w0` (`preverify_ok`) at `0x1942518`. **VERIFIED.**
- Blocklist table checks occur first (`ctx+0x50` inline, `ctx+0x48` via helper `0x19414b4` called at `0x1942858`). If the untrusted-table path matches, it can set error `0x1b` (27) and return 0. **VERIFIED.**
- Tail branch for missing CRL (`0x1942898–0x19428b0`):

```
0x1942898  cbnz w19,#0x19428d4     ; only when preverify_ok == 0
0x194289c  ldr  w8,[x20,#0xb0]      ; verify error field
0x19428a0  cmp  w8,#3               ; X509_V_ERR_UNABLE_TO_GET_CRL
0x19428a4  b.ne #0x19428d0          ; otherwise return 0
0x19428a8  mov  w19,#1              ; force success
0x19428ac  str  wzr,[x20,#0xb0]     ; clear error
0x19428b0  b    #0x19428d4          ; return w19 (1)
```

- This is the custom branch for error **3**: **when reached with no prior blocklist hit**, a missing-CRL verify error is cleared and the callback returns success. **VERIFIED (static path).**
- It is **not** a CRL-enforcement bypass claim: it only runs when `preverify_ok` is already 0 and error is 3, occurs after blocklist checks (a blocklist match still returns 0 earlier), and requires `CRL_CHECK` to be active to be exercised. Effective flags remain unknown.
- **Separation:** the CRL file option (`0x27b9`, `0x193e234`/`0x1916ff8`) returns through `wkc_curl_easy_setopt`; a non-zero result branches to the request-setup error path `0x193e2ac` (and `0x1916eac`). That is a curl/transport setup failure (upstream analogue `CURLE_SSL_CRL_BADFILE`), **not** the X.509 verify error 3 handled at `0x194289c`. The numeric mapping of the Nintendo fork's curl error code was not verified. **VERIFIED (separate control-flow paths); numeric code UNKNOWN.**
- **Old `+0x80` false alarm reconciled:** `0x19424d0` is a real function start, not an interior instruction. The earlier "interior entry" appearance came from mixing ELF-VMA-shifted addresses with NRO addresses (`NRO VA = ELF VMA + 0x80`). No callback ABI defect is revived here. **VERIFIED.**

### 3.6 Null-serial certificate blocklist (separate from CRL)

- This path is independent of CRL registration and of the error-3 branch. `WKCWebKitSSLRegisterBlackCert` 23.6.0 thunk is at `0x1a9a8d4` → routine `0x1940358`; NULL/empty serial (`cbz x2` at `0x19403a8` → `0x1940484`) inserts an issuer-only record (serial pointer NULL, length 0) and returns 1 (`0x19404cc`). **VERIFIED (bytes in `CERT_BLOCKLIST_support/verify_evidence.log` PASS lines; prior report).**
- Matcher table A helper `0x19414b4` is called from the callback at `0x1942858`; a record with `[record+8]==NULL` skips the serial compare; a match sets flag bit 3 and leads to verify error `0x17` (23) and return 0. **VERIFIED (static).**
- Packaged 23.6.0 JSON has 37 records: 26 string serials, **11 null serials**, 0 empty/odd/non-hex; 11 issuer-only wildcard records. This causes over-blocking, **not** a bypass. **VERIFIED (JSON counts); runtime NOT TESTED.**

### 3.7 Area 1 unresolved links

1. Retail caller of `WKCWebKitSSLRegisterCRL` / `Unregister` / `DeleteAll` — not found in examined 23.6.0 binaries.
2. `crls.pem` file presence/resolution on console and the Nintendo curl fork's `0x27b9` handling.
3. `oss_wkc` internal calls to `PEM_read_bio_X509_CRL`/`X509_STORE_add_crl` (stripped internals; strings/exports only).
4. Role of NSS-style CRL strings in the 23.6.0 `ssl` service.
5. Effective runtime verify flags and any runtime handshake result.

---

## 4. AREA 2 — BSDSOCKET ZERO-LENGTH DESCRIPTOR AND MESSAGE BOUNDARY

### 4.1 Artifact and identity

- `bsdsocket main` 23.6.0: **935,108 bytes**, SHA-256 `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`, NSO0 flags `0x3f`, build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000`. NPDM: **1,196 bytes**, SHA-256 `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1`. **VERIFIED (recomputed).**
- Address convention: flat decompressed NSO0 VMA, `.text` at 0x0.

### 4.2 Re-derived dispatch and wrappers (VERIFIED bytes)

| Item | Value | Verified instruction evidence |
|---|---|---|
| Entry PM | `0x71e60` | `0x71e70 ldp x8,x9,[x2]`; `0x71e78 subs x9,x9,#0x10; b.lo`; `0x71e88–0x71e94` SFCI magic `0x49434653`; `0x71e9c ldr w4,[x8,#8]` (command) |
| Command table | `0x12ba9e` (u16 offsets), base `0x71fb4` | entry `0x1d = 0x72` → slot `0x7217c` → `0x72190 b 0x75960`; entry `0x1e = 0xe2` → slot `0x7233c` → `0x72350 b 0x75b40` |
| Wrapper `0x1d` | `0x75960` | `0x75978–0x759a0` request-context vtable `+0x00` precheck via `[x1+0x17aa10]`; `0x759d4 subs x8,x8,#0x20`; `0x75a08 ldr x8,[x8,#0x10]; blr x8` (descriptor getter); `0x75a34` copies descriptor; impl through vtable `+0x108` → thunk `0x6df20` (`add x0,x0,#8; b 0x6b7f0`) |
| Wrapper `0x1e` | `0x75b40` | `0x75b84` precheck; `0x75ba0 subs x8,x8,#0xc`; `0x75bcc ldr x8,[x8,#0x10]; blr x8`; impl through vtable `+0x110` → thunk `0x6df30` (`add x0,x0,#8; b 0x6be70`) |
| Implementation `0x1d` | `0x6b7f0` | `0x6b810 ldp x8,x9,[x7]`; `0x6b81c ldp x23,x28,[x4]` (descriptor pair); `0x6b838–0x6b854` `count*0x38` with `umulh`/`csinv` clamp then allocator `0x120d00`; **first byte read `0x6b868 ldrb w8,[x23]`** |
| Implementation `0x1e` | `0x6be70` | `0x6bea0 ldp x23,x28,[x4]`; `0x6be94–0x6becc` same `count*0x38` arithmetic/allocator; **first byte read `0x6bee0 ldrb w8,[x23]`** |

### 4.3 Contract and count findings (VERIFIED, preserved from prior phase)

- **Phase 6 result preserved:** the proposed attacker-sized **pre-handler** heap allocation was **not established**. Pre-handler code allocates stack frames/fixed words only; attacker-sized allocation starts inside `0x6b7f0`/`0x6be70` after the transport header, descriptor-record check (`0xcfce0`), wrapper raw-length check and descriptor check (`0xcffd0`). Do not repeat pre-handler allocation as a finding.
- **Outer count:** no maximum and no count-vs-payload check before `count*0x38` in either handler. Overflow becomes `SIZE_MAX` (`umulh`/`csinv`); allocation failure goes to `0x120d00` fatal/OOM path. No memory-safety primitive shown.
- **Per-message iovec count:** loaded with `ldrsw` (`0x6b8ec`, `0x6ba1c`, `0x6bf60`, `0x6c088`). `0x1d` enforces `cmp w19,#0x400; b.gt` at `0x6b8f0`/`0x6ba20`; `0x1e` does **not** have that cap at `0x6bf60`/`0x6c088` (positive counts up to 0x7fffffff give `count*16`). This is a count-check gap with no proven consequence.
- **Zero-length categories are distinct:** zero-length inline payload (wrapper rejects: `0x1d` needs ≥0x20, `0x1e` needs ≥0xc), zero-length CMIF/HIPC header (PM rejects <0x10 / bad magic), zero-length buffer descriptor (no explicit rejection seen before the byte read), zero iovec count (bounded loop path), zero message count (allocation/loop path). Rejection of one does not imply rejection of another.
- **First-byte ordering:** `0x6b868` / `0x6bee0` read `[x23]` before checking descriptor length or count. A zero descriptor length causes the descriptor to be normalized/base-zeroed without an explicit reject branch in the observed sequence. Whether a zero length or NULL/unmapped `x23` can reach these points is **UNKNOWN**.
- **Request-context `+0x10`:** both wrappers call request-context vtable slot `+0x10` with an output pair (`[x29,#-0x10]` for `0x1d`; `[sp,#0x10]` for `0x1e`), check the return, then pass `{ptr,len}` to the implementation (`0x75a08`, `0x75bcc`). The **implementation of that vtable method is not in the bsdsocket image as a decoded function in this pass**; its contract (returns `{ptr,len}`, permission/mapping semantics) remains **UNKNOWN**. `0xcffd0` (descriptor check) writes the output pair only when `[ctx+0x4d] != 0`; when that byte is 0 the wrapper's pair stays zeroed (`0x75984`). Whether a client can cause `[ctx+0x4d]==0` is **UNKNOWN**.
- **Client-side builders:** the 23.6.0 applet survey in `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` found 22 shared command IDs; neither `0x1d` nor `0x1e` is among them. `bsd:a` is in applet ACLs and the name is present; the `bsd:a → 0x71e60` routing edge is **INFERRED**, not directly traced. No HIPC descriptor type/direction for a client `0x1d`/`0x1e` request was decoded.
- **Kernel mapping/permission:** no kernel IPC mapping code is in the bsdsocket image; buffer ownership/mapping remains **UNKNOWN**.

### 4.4 Area 2 finding and unresolved links

**Finding:** no vulnerability established. Static instruction ordering and count-handling gaps exist; pointer provenance, valid mapping, reachability and consequence are not demonstrated. **Do not claim an out-of-bounds read or write.** Unresolved: vtable `+0x10` implementation; client builder and HIPC descriptor kind/direction; kernel mapping/permission checks; runtime behavior (`NOT TESTED`).

---

## 5. AREA 3 — SETTINGS COMMAND 10

### 5.1 Raw artifact verification (not the corrupted Phase 8 decompressed draft)

- Raw `settings` `main` (23.6.0): **293,878 bytes**, SHA-256 `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872`, NSO0 flags `0x3f`, build-id `3fac10e68e9f03152f3fe54db6876ad88bfbb609`. **VERIFIED (recomputed).**
- Fresh decompression in this pass (`settings_nso.load_flat()`): flat image **708,936 bytes**, SHA-256 `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` (matches the established provenance in `SETTINGS_VALUE_RANGE_INTERNAL.md`). **VERIFIED.**
- NPDM: **1,000 bytes**, SHA-256 `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c`. **VERIFIED.**
- Address convention: flat decompressed NSO0 VMA (`.text` 0x0–0x78FF4, `.rodata` 0x79000–0xA7468, `.data` 0xA8000–0xAD148).

### 5.2 `set` service cmds 0–17 jump table and command 10 re-derivation (VERIFIED)

The `set` inner dispatch base is `0x28f14`; the table at `0x8860e` consists of 18 halfword offsets (`target = 0x28f14 + entry*4`):

| Cmd | Entry | Target |
|---:|---:|---:|
| 0 | 0x000 | 0x28f14 |
| 1 | 0x096 | 0x2916c |
| 2 | 0x090 | 0x29154 |
| 3 | 0x061 | 0x29098 |
| 4 | 0x03b | 0x29000 |
| 5 | 0x055 | 0x29068 |
| 6 | 0x09c | 0x29184 |
| 7 | 0x0cb | 0x29240 |
| 8 | 0x0d7 | 0x29270 |
| 9 | 0x0d1 | 0x29258 |
| **10** | **0x035** | **0x28fe8** |
| 11 | 0x05b | 0x29080 |
| 12 | 0x04f | 0x29050 |
| 13–16 | 0x116 | 0x2936c (error) |
| 17 | 0x02f | 0x28fd0 |

- Case block `0x28fe8`: `0x28fe8 ldp x20,x19,[sp,#0x40]; 0x28fec mov x0,x8; ... 0x28ffc b #0x29bd0`. **VERIFIED.**
- Handler `0x29bd0`:
  1. `0x29be4 mov w8,#0x80`; `0x29bf0 stp xzr,x8,[sp,#0x10]` → 16-byte pair `{ptr=NULL, len=0x80}` at `sp+0x10`.
  2. `0x29bec adrp x1,#0xac000; 0x29c08 ldr x1,[x1,#0x190]`; `0x29c0c blr x8` where `x8` is context vtable slot `+0x00` (precheck); nonzero returns early.
  3. `0x29c28–0x29c38`: context vtable slot `+0x10` called with `x1 = sp+0x10`; nonzero returns early. The returned pair is the **descriptor** at `sp+0x10`.
  4. `0x29c40–0x29c50`: `x21` implementation object; `x1 = [sp+0x10]`; `ldr x8,[x8,#0x70]` → impl slot `+0x70`; `blr x8`. `set` implementation vtable is `0xA95D0`; slot `+0x70` = **0x44fe0**. **VERIFIED.**
  5. Result filter at `0x29c54–0x29c70` (module error range 800–899 / 0x320–0x383). 
  6. **Success path** (`w0==0` at `0x29c7c`): `0x29cd4–0x29ce8` calls context vtable slot `+0x28` with `x1 = sp`; `0x29cf0 subs x8,x8,#0x10; b.lo` → **response length must be ≥ 0x10**; then `x9=[sp]`; `x10=x9+0x10`; `[x19]=x9`; `{x10, len−0x10}` stored at `sp`; `0x29d18` calls context vtable slot `+0x30`; returns 0.
  7. **Error path** (`w0!=0`): `0x29c88 w3=w0`; `0x29c98 w2=0x10`; `0x29c9c stp xzr,xzr,[sp]`; `0x29ca0` calls context vtable slot `+0x48`; `0x29ca8 cmp x8,#0x10; b.lo` → **error response must be ≥ 0x10**; then stores `[sp]` at `[x19]` and returns the original error code (`w21`).
- **Impl target `0x44fe0` (deep read):** loads/stores object vtable fields (`0x44fec–0x45000`), then iterates pointers at `x19+0x380`, `+0x308`, `+0x290`, `+0x218` and calls `[obj]->[+8]` (cleanup pattern), calls `0x6b0d0`, and tail-branches to `0x3b0` with `w1=0x9c98`. It **does not read `x1`** (the descriptor) in the decoded body. Whether the object-teardown interpretation is the exact service semantics is **INFERRED**; the instruction fact that `x1` is unused is **VERIFIED**.
- **Descriptor type / request-context contract:** the handler uses context slots `+0x00`, `+0x10`, `+0x28`, `+0x30`, `+0x48`, and passes a 16-byte `{ptr,len}` pair. The implementation of these context slots (framework code) is not in the settings image; the HIPC descriptor kind/direction declared by a client for this command is **UNKNOWN**. The `0x80` pair is the initial buffer-size input to the `+0x10` getter. **PARTIAL.**
- **Clients and downstream reader:** no client builder for `set` command 10 was identified in the examined artifacts; presence of the interface method and `set` in applet `service_access` (PRIOR, `PHASE6_05`) is not invocation proof. No downstream reader of the `0x80` buffer was proven because the slot `+0x70` target does not consume the descriptor. **UNKNOWN client; no proven downstream data-flow link.**
- **Preserved closures:** commands 3 and 4 of `set:sys` remain closed per Phase 7 (no proven client-controlled pointer/size or unsafe downstream use); they are not re-opened here. `set:sys` command 10 (`0x2FB00`, 0x28-byte struct) is a **different** command from the prompt's `set` command 10 (`0x28fe8 → 0x29bd0`); the Phase 6 finding there (`struct-no-field-validation`) is preserved and not repeated as a new defect.

### 5.3 Corrections / notes for Area 3

- The prompt-level "0x80 struct ... 0x10 minimum" matches the `set` service command 10 handler `0x29bd0`. Earlier reports use "cmd 10" for `set:sys` as well; keep the service name explicit.
- `set:fd` command labels in `IPC_SETTINGS_DISPATCH.md` are shifted by −2; the Phase 6 correction (real IDs 2..27; `0x2D504` is cmd 11, not cmd 9) is preserved.
- The raw `settings` main was freshly decompressed for this pass; the flat hash matches `8b61f6…`. Do not reuse any earlier draft image with a different hash.

---

## 6. AREA 4 — BLUETOOTH BTM / DRIVER INPUT PATH

### 6.1 Artifact and build identity

| Role | Bytes | SHA-256 | Build/flat |
|---|---:|---|---|
| `btm` main (`010000000000002a_btm`) | 252,988 | `2700127fbdd24526be8edb79130f1b0df5e4525731d6889c08531d8ad5b67a20` | NSO0 flags 0x3f; build-id `72fc67f6b4096661fdf4773527e84967b7d8a460...`; flat 495,856 bytes `e3d88ca5...`; segments text 0x0/0x5c7a4, ro 0x5d000/0x1759c, data 0x75000/0x40f0 |
| `btm` NPDM | 1,064 | `46076a8660299f7ee7a8192de75dc017a136a57cef30a3d4c9cc7893195fd166` | metadata only |
| `bluetooth` main (`010000000000000b_bluetooth.autog`, driver) | 900,008 | `9d7775dae8893cdb0b1e26e3c1709364fae6a56984292cbe4629451dfd814532` | NSO0 flags 0x3f; build-id `064521c83399e09105d9a190688bf8b8c2c7f17c...`; flat 1,435,904 bytes `c649ee55...`; segments text 0x0/0x117d44, ro 0x118000/0x3f77c, data 0x158000/0x6900 |
| `bluetooth` NPDM | 1,036 | `acb1b93386128c16ff753f6d72824e506807b76be69f9ecc23d444e87a8645f3` | metadata only |

- 23.6.0 `btm` main hash `2700127f…` matches the value recorded in `23.6_static_surface_triage.md`. **VERIFIED.**
- **No version-equality claim is made.** The repository-reported "BTM NCA byte-identical across 23.0.0/23.0.1/23.5.0" is **not** accepted: no 23.5.0 or other BTM artifacts, hashes or comparison manifest are present locally. `HYPOTHESIS_3_BLUETOOTH_RESEARCH.md` and `bt.md` already mark this as repository-reported only. **UNKNOWN / NOT REPRODUCIBLE.**

### 6.2 Ingress map and string anchors

**btm (service/event layer):** 17 event-name strings form a contiguous table at flat offsets `0x5f006`–`0x5f190`:

`Discovery Event` (0x5f006), `Connected Device Condition Event` (0x5f016), `Register Device Info Event` (0x5f037), `Awake Request Event` (0x5f052), `Radio Event` (0x5f066), `Gamepad Pairing Event` (0x5f072), `Connection Trigger Event` (0x5f088), `BLE Scan Event` (0x5f0a1), `BLE Connection Event` (0x5f0b0), `BLE Pairing Event` (0x5f0c5), `BLE Service Discovery Event` (0x5f0d7), `BLE MTU Update Event` (0x5f0f3), `BLE Connection Parametr Update Event` (0x5f108), `Paired Audio Device Info Event` (0x5f12d), `Audio Connection Event` (0x5f14c), `Connection Disallowed` (0x5f163), `Pairing Count Update` (0x5f179). Service names: `btm:sys` (0x5d7d6), `btm:u` (0x5d7de), `btm:dbg` (0x5d7e4); strings `ble_scan`, `gamepad_pairing`, `bluetooth_mode`, `wlan_mode`, `ble_device_count`, `classic_device_count`, `audio_device_count`, `bluetooth_stack_recovery_enabled`. **VERIFIED (string presence).** Direct `ADRP+ADD` xrefs to these event strings were **not found**; they are likely indexed from a data table rather than addressed individually, so the consumer function was not anchored. No `GATT`, `L2CAP`, `RFCOMM`, `SDP`, `ATT` or `HCI` parser strings occur in btm.

**bluetooth driver (controller/transport layer):** strings include `BSA0106_01.60.00_` (0x11bbc7), `Hayward_T3_RC_20210224` (0x11bbd9), `BRCMcfgS`/`BRCMcfgD` (0x11d5b3/0x11d5fc), `!BCM4356A3 UART 37.4 MHz wlbga_bu` (0x11d60e), `UART` (0x11d619), `uart` (0x1297d4), `bluetooth`/`Bluetooth`/`btdrv` names, `Controller` (0x15981d), and `HID` (0x119e26, 0x11a132). **VERIFIED (string presence).** No `GATT`/`L2CAP`/`RFCOMM`/`SDP`/`HCI` parser string appears.

- **External ingress:** in this stack, the external radio path is controller firmware ↔ driver (`bluetooth` service) over UART/H4, then driver ↔ `btm` via IPC/events. The string anchors show UART/Broadcom BSA configuration and BTM BLE/event labels, but the concrete H4/UART receive function, its callers, and the controller-to-host handoff into any parser were **not identified**. **UNKNOWN.**
- **Parser candidates:** no BLE advertising data, pairing, connection, or profile message parser was identified by name or by a proven call chain. The event strings are labels, not parsers. **NOT ESTABLISHED.**
- **States/modes:** no evidence that the Switch scans arbitrary advertisements or accepts all profiles in stock state. Strings for `ble_scan`, `bluetooth_mode`, `wlan_mode`, `requested_wlan_mode` show state variables exist, but the state conditions permitting external input to reach a parser are **UNKNOWN**. No over-the-air action was taken. **NOT TESTED.**

### 6.3 Area 4 verdict

**PARTIAL.** Artifacts are verified and the string/surface map is recorded. No transport-to-parser path, no unsafe operation, and no security consequence are demonstrated. Keep the Bluetooth hypothesis **NOT TESTED**.

---

## 7. SCANNER METHODOLOGY, INPUT HASHES, HOTSPOT AND DEEP-REVIEW COUNTS

Bulk-scan method: identity/hash check → decompression (LZ4 / raw NSO0) → symbol/string inventory → fast raw-instruction pattern scans (AArch64 encodings: `ADRP+ADD/LDR`, `BL/B`, `MOVZ`, `LDRB`, `STP` pre-index, `BLR`, `CMP` immediate) → disassemble only flagged hotspots and direct neighbours with Capstone 5.0.7. Script hashes are in §2.2; inputs in §2.1.

| Area | Artifact(s) scanned | Bulk scan size | Hotspots flagged | Deep-reviewed functions/sites |
|---|---|---:|---:|---:|
| 1 — TLS/CRL | webkit 23.6.0 NRO (34,689,024 B; 4,881 dynsyms; text 0x80–0x1aa5064), peer 798,720 B, oss 8,634,368 B, systemWeb 12,369,928 B, openWeb 12,341,248 B, ssl 3,312,728 B, ns 3,875,600 B, 5 BrowserDll NRO names | all dynamics + 2 fast ADRP/ADD scans over WebKit text; string scans across 7 images | 9 (2 `crls.pem` setopt sites; 2 `wkcOsslCRLIsRegistPeer` calls; 1 `set_flags` site; 3 CRL exports; 1 error-3 callback branch) + 3 CRL-symbol call scans (0 hits) | 3 export thunks; peer `0xd594`/`0xde60`; WebKit request setup `0x193e1c0–0x193e29c` and `0x1916f80–0x1917004`; verify setup `0x193e540–0x193e5d8`; callback `0x19424d0–0x1942930` (error-3 tail) |
| 2 — bsdsocket | bsdsocket main 935,108 B flat, NPDM 1,196 B | PM/table/wrappers/impl + 16 listed landmark instructions | 8 (`0x6b868`, `0x6bee0`, `0x6b8ec/f0`, `0x6ba1c/20`, `0x6bf60`, `0x6c088`, `0xcffd0` flag, wrapper raw length checks) | 6 entry points/blocks (`0x71e60`, `0x75960`, `0x75b40`, `0x6b7f0` head, `0x6be70` head, `0xcfce0`/`0xcffd0` heads) |
| 3 — Settings cmd 10 | settings raw 293,878 B → flat 708,936 B; NPDM 1,000 B | 18-entry jump table; handler and neighbour blocks | 4 (`0x28fe8`, `0x29bd0`, context slots `+0x10/+0x28/+0x48`, impl `0x44fe0`) | 4 (`0x28fe8`, `0x29bd0`, `0x44fe0`, vtable `0xA95D0` slot check) |
| 4 — Bluetooth | btm raw 252,988 B / flat 495,856 B; bluetooth raw 900,008 B / flat 1,435,904 B | 30-keyword string scan; whole-image instruction classification | 17 BTM event-name strings + 6 driver transport/config strings (23 locations); no direct xref to event names | 2 string clusters + 2 NPDM identities; **0 parser bodies** (no parser anchor) |

**Instruction-class counts (whole flat images, not function counts):**

| Image | `STP` pre-index (prologue-like) | `LDRB` (unsigned imm) | `LDR` (unsigned imm) | `BLR` (indirect call) | `CMP` imm | `CBZ/CBNZ` |
|---|---:|---:|---:|---:|---:|---:|
| btm | 624 | 2,069 | 6,789 | 1,260 | 2,040 | 1,482 |
| bluetooth driver | 2,157 | 12,701 | 14,653 | 1,798 | 7,639 | 9,614 |

**Status separation:** static presence (strings/symbols/API) is distinguished from caller reachability (BL/B scans, import scans), runtime activation (not tested), and security consequence (not demonstrated) throughout.

---

## 8. 23.5.0 COMPARISON (only for matching verified artifacts)

Only artifacts that exist and were hashed for both versions are compared.

| Artifact | 23.5.0 | 23.6.0 | Comparison |
|---|---|---|---|
| `webkit_wkc.nro` (decompressed) | 34,684,928 B `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | 34,689,024 B `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | Changed; CRL exports shifted (+0x4d0): Register `0x1a992f8 → 0x1a9a7c8`, Unregister `0x1a99318 → 0x1a9a7e8`, DeleteAll `0x1a99338 → 0x1a9a808`; callback `0x1940ffc → 0x19424d0`; error-3 branch `0x19413cc (cmp w8,#3)` → `0x19428a0`; same mask logic and same two `crls.pem` setup patterns. |
| `peer_wkc.nro` (decompressed) | 798,720 B `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | 798,720 B `c4426f…` (same) | **Byte-identical**; register/unregister/delete/is-regist addresses and guard unchanged. |
| `oss_wkc.nro` (decompressed) | 8,634,368 B `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | 8,634,368 B `59ce51…` (same) | **Byte-identical**; `3.5.9` string and CRL strings identical. |
| `systemWeb` main (decompressed) | 12,369,928 B `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` | 12,369,928 B `2453c91f…` (different) | Both contain `certBlocklistCommon.json` and BlackCert names; 23.6.0 checked here has zero CRL registration names; 23.6.0 has `Failed to load CRL file...` at `0x95ee8a`. |
| `openWeb` main (decompressed) | 12,341,252 B `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` | 12,341,248 B `eb30ab5d…` (checked here) | 23.6.0 checked: zero CRL registration names. |
| `certBlocklistCommon.json` | 3,023 B `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` | same | Byte-identical 37-record file (11 null serials). |

`bsdsocket`, `settings`, `btm`, `bluetooth` and `ssl` 23.5.0 binaries were not present locally → no version comparison is claimed for those areas.

---

## 9. CORRECTIONS AND RECONCILIATIONS TO EARLIER REPORTS

1. **TLS 23.6.0 gap closed in part.** `TLS_CRL_ENFORCEMENT_AUDIT.md` marked all 23.6.0 statements UNKNOWN because 23.6.0 was not unpacked. This pass hashes and analyzes 23.6.0 `webkit_wkc`, `peer_wkc`, `oss_wkc`, `systemWeb`, `openWeb`, `ssl` and `ns`: the API exists, the peer and oss modules are unchanged from 23.5.0, the flag mask still excludes `CRL_CHECK*`, and the two `crls.pem` setup sites exist. The retail-caller result remains negative (bounded) and runtime remains NOT TESTED.
2. **Callback `+0x80` false alarm.** The old interior-entry/callback-ABI defect is a coordinate error (`ELF VMA` vs `NRO VA`). `0x19424d0` is a true function entry. Do not revive it as a defect. The callback's error-3 branch is a real static tolerance branch, not the old ABI claim.
3. **CRL-file failure vs missing issuer CRL.** Keep the curl setopt error path (`0x193e23c`/`0x1917000`, option `0x27b9`) separate from the X.509 verify error 3 branch in the callback (`0x19428a0`). `CURLE_SSL_CRL_BADFILE` is an upstream NSS/curl-style label; its exact numerical code in the Nintendo fork is unverified.
4. **`crls.pem` string location.** 23.6.0 WebKit points to full string `|openssl_peer/crls.pem` at `0x1b76885` (substring `crls.pem` at `0x1b76893`); the same string also exists in `peer_wkc` at `0x27dda`. The file itself is absent from the extracted corpus.
5. **Null-serial blocklist is not CRL enforcement.** It is a separate table/match path with 11 issuer-only wildcard records in 23.6.0; it causes over-blocking (error 23), not a bypass, and runtime is NOT TESTED.
6. **bsdsocket.** Preserve: no attacker-sized pre-handler allocation was established; dispatch is 143 handlers over 9 pre-methods (202-entry `set` PM table for one surface), not 1,184; iovec counts load with `ldrsw`, not `ldr w`; `0x1d` has the `0x400` cap, `0x1e` does not. No out-of-bounds claim without pointer/mapping/reachability proof.
7. **Settings.** Preserve the Phase 7 closure of `set:sys` commands 3 and 4. Preserve the `set:fd` −2 command-ID correction. The prompt's `set` command 10 handler `0x29bd0` is distinct from `set:sys` command 10 (`0x2FB00`, 0x28-byte struct). The raw settings main was freshly decompressed (`aff514… → 8b61f6…`); any earlier draft image with a different hash must not be reused.
8. **Bluetooth.** The repository's BTM cross-version byte-equality statement is unverified because no per-version BTM artifacts/hashes are supplied. This pass records only verified 23.6.0 hashes. No parser or runtime result is claimed.
9. **23.6.0 `ssl` service.** New unresolved lead: presence of NSS-style CRL strings (`CRLChecker`, `CKO_NSS_CRL`, `SEC_ERROR_CRL_INVALID`) without `RegisterCRL`/`crls.pem`/OpenSSL symbols. Presence only; its function and reachability are UNKNOWN.

---

## 10. GLOBAL SELF-REVIEW

| Area | Status | 23.6.0 artifacts found and hashed | Functions/handlers scanned | Hotspots | Deep-reviewed | Caller/input reachability | Validation/descriptor/config contract | Unresolved links | Reproducible security consequence? |
|---|---|---|---|---|---|---|---|---|---|
| 1 — TLS/CRL | **PARTIAL** | webkit/peer/oss NROs, systemWeb, openWeb, ssl, ns, NPDMs, JSON (all hashed) | 4,881 WebKit dynsyms; 3 CRL exports; 7 decoded modules string-scanned; all-text BL/B caller scan | 9 sites + 3 zero-caller scans | 3 thunks, peer entry/is-regist, 2 request-setup sites, 1 verify-flag site, callback error-3 tail | No retail caller/import found in examined set; registry empty without caller; `crls.pem` absent | Flag mask bits 24–32 excludes CRL_CHECK; error-3 branch clears missing-CRL error; crls.pem gated by non-empty registry; curl setopt failure separate | Retail caller; runtime `crls.pem` and fork option `0x27b9`; `oss_wkc` internals; ssl NSS CRL role; effective flags | **No** (registration-only + missing-caller; runtime NOT TESTED) |
| 2 — bsdsocket | **PARTIAL** | main + NPDM hashed | 202-entry PM table, 143-handler audit (PRIOR), 6 decoded entry blocks + landmark instructions | 8 | 6 | Server path `PM → wrapper → impl` verified; client builder for `0x1d`/`0x1e` absent (22 shared IDs); `bsd:a→0x71e60` inferred; kernel mapping unknown | Wrapper raw-length minima (`0x20`/`0xc`); vtable `+0x10` gives `{ptr,len}`; first-byte read before checks; caps on `0x1d` only; overflow clamped, OOM fatal path | vtable `+0x10` implementation; HIPC descriptor type/direction; kernel mapping/permissions; `[ctx+0x4d]` control; runtime | **No** (no pointer provenance/mapping/reachability/consequence proven) |
| 3 — Settings command 10 | **PARTIAL** | raw main + fresh flat + NPDM hashed | 18-entry jump table; 1 handler decoded (prior 299-handler map used only as context) | 4 | 4 | No client invocation proven; ACL/method presence not treated as invocation; impl target `0x44fe0` does not read the descriptor | `{NULL,0x80}` pair to context `+0x10`; impl slot `+0x70`; response minimum `0x10` on success (`+0x28`) and error (`+0x48`); context slots `+0x00/+0x30` | Client builder/invocation; context-slot implementation and HIPC descriptor type/direction; downstream reader (none linked at `0x44fe0`) | **No** (no client input path/consequence proven) |
| 4 — Bluetooth | **PARTIAL** | btm + bluetooth main + NPDMs hashed; flat images hashed | 624 + 2,157 prologue-like sequences; 30-keyword scan over both images | 23 string anchors (17 BTM events, 6 driver transport/config); 0 event-name direct xrefs | 2 string clusters + identities; **0 parser bodies** | External packet ingress path not identified; controller→host handoff and transport-to-parser chain UNKNOWN; scan/mode conditions UNKNOWN | No parser contract proven; event/status names show state exists; no validation checks examined | UART/H4 receive function; BTM IPC/event consumer; BLE advertising/connection/profile parser; state/mode gating; controller firmware identity | **No** (no path/parser/consequence; over-the-air NOT TESTED) |

**Global result:** four areas are **PARTIAL** (no MISSING target binary; several named reports are MISSING as listed in §2.3). No area is DONE because callers, descriptor implementations, runtime configuration or downstream readers remain unresolved. All four areas have **no reproducible security consequence** from this static-only pass.

**What would change a verdict**

1. TLS/CRL: a proven retail caller of `WKCWebKitSSLRegisterCRL`; a decoded path from stored bytes to `PEM_read_bio_X509_CRL`/`d2i_X509_CRL`/`X509_STORE_add_crl` or to curl option `0x27b9`; runtime flags; presence/resolution of `crls.pem`; trace of `ssl` NSS-style CRL code.
2. bsdsocket: decoded request-context vtable `+0x10` implementation; kernel HIPC buffer mapping/permission; a build-matched client builder for `0x1d`/`0x1e` with actual HIPC descriptor kind/direction; runtime reachability and `[ctx+0x4d]` state.
3. Settings: a client that issues `set` command 10 and the request-context descriptor contract; any downstream consumer of the returned buffer.
4. Bluetooth: a traced UART/H4 receive path and controller-to-host handoff into a BTM or driver parser; the exact state/mode gating for BLE scan/connection pairing; matching per-version BTM artifacts for any comparison.

**Honest limits:** no binary was executed; no console, emulator, over-the-air radio, IPC or TLS handshake was tested. NCA signatures/authenticity were not verified. Some prior reports named in the task were absent and are listed as MISSING. The Bluetooth parser map is limited to string/instruction-level scan because no parser anchor was found. No vulnerability, TLS bypass, certificate-validation bypass, OOB read/write, memory corruption, privilege escalation, code execution or jailbreak is claimed.
