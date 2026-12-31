# PHASE9_03 — NFC, LP2P, Peer_WKC and USB HID Input Boundary Closure (HOS 23.6.0)

Date: 2026-12-31
Scope: owner-held local Nintendo Switch firmware 23.6.0 (`Firmware_23.6.0` tree under `C:/Users/ISS/Documents/firmware switch/switch/switch`), plus already-decoded 23.6.0 NRO artifacts in the project workspace.
Method: static analysis only. No Nintendo binary or archived script was executed. No console was contacted. No payload was built or run. No secret, key or token value is included in this report.

---

## 1. Executive verdict

**Overall status: PARTIAL.** No area is DONE. No vulnerability is claimed.

| Area | Verdict | Short reason |
|---|---|---|
| 1 — NFC / NFP | **PARTIAL** | 23.6.0 `nfc` main and ST21NFCD blob are hashed. The `0x21c` request-size gate and the `0x5c690 -> 0x62bd0 -> 0x55f38` path are verified from bytes. The `0xa2` 6-byte packet and the two branches of `0x5047c` are decoded. The controller blob is opaque (no ASCII strings, no decoded protocol), so controller internals and the physical sink remain **UNKNOWN**. No disclosure or memory corruption is claimed. |
| 2 — LP2P HIPC descriptors | **PARTIAL** | 23.6.0 `ldn` and kernel artifacts are hashed. Commands `0x120`, `0x128`, `0x138` and the fixed copies are re-verified. Request-context method `+0x10` (`0x22e30`) is decoded. The kernel text is stored compressed (`0..0x77000`) and was **not** decompressed; the kernel HIPC receive / descriptor-mapping path is therefore **UNKNOWN** from bytes in this task. The Phase 7 "no retail caller" finding is preserved. |
| 3 — PEER_WKC | **PARTIAL** | 23.6.0 `peer_wkc` core_3 and core_0 are hashed; setter, nine dispatchers, exported wrapper, PLT stubs, atomics/locks absence and `DT_FINI` are verified from bytes. The external caller, its thread, and its teardown timing are **UNKNOWN**. No concrete concurrent schedule was demonstrated. |
| 4 — USB HID report descriptor | **UNKNOWN / PARTIAL** | 23.6.0 `usb` and `hid` are hashed and scanned. USB configuration-descriptor / USB quirk code and HID state-ring code were found. A HID **report-descriptor** parser was **not** identified in the examined `usb`/`hid` binaries. Parser bounds and generic external HID reachability remain **UNKNOWN**. |

**Evidence rule:** the required Phase 6/7/8 input reports, the Phase 8 Task 6 archive, and the Phase 7 Task 7/Task 8 ZIP packages are **absent** from the workspace and from the `switch` tree. They were not reconstructed. Every fact below comes from the named 23.6.0 binaries or from explicitly named workspace files (`PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md`, `PEER_WKC_CALLBACK_CALLERS.md`, `PEER_WKC_LIFETIME_SOURCE_RECONCILIATION.md`, `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md`) which are labelled **SOURCE-REPORTED** where reused.

---

## 2. Exact artifact manifest

All SHA-256 values are full 64-character hex and were recomputed on the local files during this task, except where marked CITED.

### 2.1 Firmware binaries (HOS 23.6.0 tree)

| Artifact | Path (title-relative under `Firmware_23.6.0/titles/`) | Size (bytes) | SHA-256 |
|---|---|---:|---|
| `nfc` NSO main | `0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main` | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` |
| `nfc` NPDM | `.../183166177cd0bf2a516c61a2e3293238.nca/section0/main.npdm` | 1,192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` |
| ST21NFCD blob | `.../183166177cd0bf2a516c61a2e3293238.nca/section1/ST21NFCD_01_05_6811.bin` | 199,548 | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` |
| `usb` NSO main | `0100000000000006_usb/Program/f58d34633f85c93ccf0eef4d28aa8038.nca/section0/main` | 539,709 | `806daefe3a3f2d730f9cebf525e241382b7ba3ac6af97b7d6e3b9fc05a7bc0b2` |
| `usb` NPDM | `.../f58d34633f85c93ccf0eef4d28aa8038.nca/section0/main.npdm` | 1,220 | `f6fe671d2471d1c53ea3c8bfc7c3fc22402f942462ea01aadb9b70bd7f3b29f6` |
| `hid` NSO main | `0100000000000013_hid/Program/268a19bf43f2973a4141bbbfb20460bf.nca/section0/main` | 1,158,662 | `904011a42614bb37e2bff82f6576e6386541501ac6cf9a61dece512c6f5efa6e` |
| `hid` NPDM | `.../268a19bf43f2973a4141bbbfb20460bf.nca/section0/main.npdm` | 1,324 | `a8ccb6d74979e90db77d055ba48d6eb03a22d577c616cda257101f88f1cc6ae9` |
| `ldn` NSO main | `0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| `ldn` NPDM | `.../d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main.npdm` | 1,160 | `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |

`ldn` main SHA-256 equals the expected value from Phase 7. NSO build IDs (from the NSO header, verified):
- `nfc`: `b2627a5faa8cc4da81b8a43694558e8fbbd39bf2000000000000000000000000`
- `usb`: `1dbd36057473928b76875e8b209a17fdb3e4c231000000000000000000000000`
- `hid`: `d209357bf939276179ef943c8dc88e482c7f588e000000000000000000000000`

### 2.2 Flat decompressed images used for disassembly (project workspace)

NSO segments were decompressed with the project's `cert_callback_analysis/nso_tools.mjs` (raw LZ4). All three segment SHA-256 values matched the NSO header hashes.

| Image | Size (bytes) | SHA-256 | Convention |
|---|---:|---|---|
| `phase9_analysis/nfc_23.6.0.image` | 1,053,800 | `eaf4c3192da89afbf45a052faab72dc4b4391529361852042c7e9bd73e76690b` | module-relative offset (text `0..0xb6954`) |
| `phase9_analysis/usb_23.6.0.image` | 856,232 | `7dee1228ec00b1ccc0533995ba3f8ca6dfe20618946c32d0bfb71bac02b38df5` | module-relative offset (text `0..0x68f54`) |
| `phase9_analysis/hid_23.6.0.image` | 2,257,544 | `89a9e61eeb7abe614a4c4152386f219d609da4544b70e659b6e465446175f4e9` | module-relative offset (text `0..0x1a56c4`) |
| `cert_callback_analysis/ldn_23.6.0.image` | 1,002,376 | `2f115bc0ce0c947a1907371016d112082ee2fc06b2fdfe737af855a76b535f0b` | module-relative offset (text `0..0xb1864`) |
| `cert_callback_analysis/peer_wkc_core3_23.6.0.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | NRO VA = file offset |
| `cert_callback_analysis/peer_wkc_core0_23.6.0.nro` | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` | NRO VA = file offset |
| `cert_callback_analysis/webkit_wkc_23.6.0.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | NRO VA = file offset |
| `cert_callback_analysis/webkit_wkc_core0_23.6.0.nro` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | NRO VA = file offset |

### 2.3 Kernel / Package2 (23.6.0 BootImagePackage `0100000000000819`)

| Artifact | Size (bytes) | SHA-256 | Status |
|---|---:|---|---|
| Saved `nx/package2` | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` | CITED from `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md` Section 3.1 |
| Decrypted kernel region (Package2 section 0) | 2,887,680 | `d63fc451ae39c9e164fd12f711f894f55117d9f0f088e572df3102e6240c7131` | Recomputed from in-memory decryption (`d63fc451...` matches the provenance manifest) |
| Kernel map | offset `0x771e8` | — | Verified CITED (provenance report) |
| INI1 | package2 offset `0x8f200` (kernel offset `0x8f000`) | `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` | CITED (provenance report) |
| Kernel text region | kernel offset `0x0..0x77000` (487,424 B) | stored **compressed** at rest; first word `0x1401dc00` branches to `0x77000` | Verified from bytes; text not decompressed |

Kernel decryption used the local `prod.keys` Package2 entry in memory only. No key value was printed or written.

### 2.4 Workspace reports used (explicitly labelled)

| File | Size (bytes) | SHA-256 | Use |
|---|---:|---|---|
| `PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md` | 24,007 | (not recomputed here) | Phase 7 LP2P findings and caller/ACL result (SOURCE-REPORTED) |
| `PEER_WKC_CALLBACK_CALLERS.md` | 26,059 | `063ed67d0a0ba1d97f0d5007df1c009d8672db1bff32e5a49e50607f34d3e863` (cited from the sibling report) | Peer_WKC setter/dispatcher/wrapper facts |
| `PEER_WKC_LIFETIME_SOURCE_RECONCILIATION.md` | 28,981 | not recomputed | Peer_WKC lifecycle facts |
| `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md` | 41,776 | not recomputed | Kernel hashes/ranges |

### 2.5 Scripts created in this task (`phase9_analysis/`)

| Script | SHA-256 | Purpose |
|---|---|---|
| `dump_kernel.mjs` | `43790a3173938b9c33da1f921fba11ab97fca1394e45a4dc186c77f2e881080f` | Decrypt Package2 section 0 to system temp (no keys printed) |
| `hotspot_scan.mjs` | `9c25824184884379aeafba25075a7220d8aa6eb00b1116083c8db205db3642df` | Function-prologue discovery + hotspot rules |
| `scan_tools.mjs` | `d4de8ca46472c43cd634a5bd776134a8dc7a0f58044a1689fc4cdd5132314294` | String, BL-xref, qword scans |
| `scan_imms.mjs` | `a9dd785fbb3c297775ac3ba5212ea552f7eb586c71f92e8a8e4d925df338a8d1` | Immediate-based function candidates |
| `find_cmp.mjs` | `ec17703a11545a7d296f6f9c9ec15ccde0d1a4ace3fc5dcc55f0f46f0b9365ee` | CMP-immediate sites |
| `rtti_walk.mjs` | `10b1e55debb6b0e213b80e5ecac7de953b27a84b6447bc25daab95cedf891983` | RTTI/type-name pointer walk |
| `xref_va.mjs` | `0b4d5f7ad1e452dfd4c77d67256425dc1a396d5b3517f4088dbd9cafca522d5b` | ADRP+ADD/LDR and qword xrefs |
| `hid_scan.mjs` | `9ba099944a30011734f547458d7d9d1f976d92f24401a587a085d934d68b4188` | AND #3 + CMP candidate scan |

Scanner version: `hotspot_scan.mjs` v1 (prologue heuristic A + rules CALL/INDIRECT/INDEXED_MEM/MASK/SHIFT_ARITH/CMP_IMM/ATOMIC/LOOP). Script hashes above. Input hashes: Section 2.2.

---

## 3. Four independent findings sheets

### 3.1 Area 1 — NFC / NFP

| Item | Result |
|---|---|
| Artifacts found and hashed | `nfc` main, NPDM, ST21NFCD blob (Section 2.1) |
| Total functions scanned | 1,271 (heuristic prologue starts in text `0..0xb6954`) |
| Hotspots | 754 |
| Deep-reviewed functions | `0x5c690`, `0x5d1a0`, `0x5ca74` region, `0x62bd0`, `0x55f38`, `0x4c544`, `0x5613c`, `0x5047c`, `0x47370`, `0x45cac`, `0x50cfc`, plus three callers (`0x5deb4`, `0x5e988`, `0x60280`) |
| Caller/reachability status | Three code callers of `0x5c690` exist at `0x5deb4`, `0x5e988`, `0x60280`; each sets the request length register (`w4`) to `0x21c`. The external input source (physical tag/RF) and each caller's integrity gate are **UNKNOWN**. |
| Bounds / sink contract | `0x21c` is enforced at `0x5c690` (`cmp x4,#0x21c`) and at `0x5d1a0` (`cmp x3,#0x21c`). The 6-byte packet path is verified. The controller-side sink is **UNKNOWN** (opaque blob). |
| Unresolved links | Tag/RF physical origin; ST21NFCD protocol; HMAC/integrity gates per caller; whether `0x21c` payload is compared/discarded beyond the decoded fields; whether `0x4e880 -> 0x5047c` is the only final dispatch path. |
| Reproducible security consequence | **None demonstrated.** No disclosure, OOB write, or memory corruption is proven. |

### 3.2 Area 2 — LP2P HIPC descriptor mapping

| Item | Result |
|---|---|
| Artifacts found and hashed | `ldn` main + NPDM; kernel Package2/kernel region (Section 2.1, 2.3) |
| Total functions scanned | `ldn` 1,048 functions (`0..0xb1864`); kernel: not scanned (text compressed, not decompressed) |
| Hotspots | `ldn` 654; kernel 0 (not scanned) |
| Deep-reviewed functions | `0x22e30` (vtable `+0x10`), `0x98c40`, `0x98e10`, `0x98cc0`, `0x97bd0`, and dispatch entries `0x931e0`/`0x933b0`/`0x94610`/`0x94780`/`0x948f0` (handler routing per Phase 7, re-checked against the same image hash) |
| Caller/reachability status | Phase 7 result preserved **SOURCE-REPORTED and unchanged on new evidence**: no retail caller found for `0x120`, `0x128`, `0x138` in `photoViewer`; `0x300` has a retail path and bounded server destinations. No new caller evidence was found in this task. |
| Bounds / lifecycle contract | Fixed copies re-verified from bytes (see Section 5). Destination capacity for `0x120`/`0x128`/`0x138` is still not proven because the kernel descriptor mapping contract is **UNKNOWN**. |
| Unresolved links | Kernel HIPC receive + descriptor mapping (logical length, mapped extent, permissions, alignment, lifetime). Kernel text compression prevented byte-level tracing in this task. |
| Reproducible security consequence | **None demonstrated.** No CANDIDATE or CONFIRMED vulnerability. |

### 3.3 Area 3 — PEER_WKC

| Item | Result |
|---|---|
| Artifacts found and hashed | `peer_wkc` core_3/core_0 NROs and `webkit_wkc` core_3/core_0 NROs (Section 2.2) |
| Total functions scanned | `peer_wkc` core_3 43, core_0 63 |
| Hotspots | core_3 26, core_0 47 (includes unrelated module functions; the relevant setter/dispatchers have no ATOMIC/INDIRECT flags) |
| Deep-reviewed functions | Setter `0xe18c` (core_3) / `0x12490` (core_0); nine dispatcher guards (`0xe084..0xe180` / `0x12378..0x12480`); wrapper `0x1a9aa54` / `0xe2c900`; PLT stubs `0x1aa4800` / `0xe3a3c0`; `DT_FINI` `0x1550` / `0x23dd0` |
| Caller/reachability status | No caller of `wkcPasteboardCallbackSetPeer` inside `peer_wkc` or `webkit_wkc`; external caller **UNKNOWN**. Export wrapper exists. |
| Bounds / lifecycle contract | Setter copies 9 pointers (`0x48` bytes); NULL clears 9 slots; no lock/atomic/refcount/drain in module; `DT_FINI` does not reference the table base `0x109670` / `0x164e88`; fini arrays `FINI_ARRAYSZ = 0` (SOURCE-REPORTED, re-checked by inspection of `DT_FINI`). |
| Unresolved links | External caller, its thread, external synchronization and teardown order; provider resource free path; whether a concurrent schedule is reachable. |
| Reproducible security consequence | **None demonstrated.** A concrete concurrent schedule was not proven. |

### 3.4 Area 4 — USB HID report-descriptor parser

| Item | Result |
|---|---|
| Artifacts found and hashed | `usb` main + NPDM; `hid` main + NPDM (Section 2.1) |
| Total functions scanned | `usb` 540; `hid` 2,519 |
| Hotspots | `usb` 351; `hid` 1,610 |
| Deep-reviewed functions | `usb`: string/config xrefs (`UsbConfigDescriptor` `0x69373` xrefs at `0x412f8`, `0x41c70...`; `ReportRing` `0x699dd` xrefs at `0x3b01c`, `0x3badc`; `HidGamepadWhitelist` JSON blob `0x69d58..`; `ReadDeviceDescriptor` string `0x7454b`) and candidate report-item scans (`find_cmp` 0xfe, `hid_scan` AND#3+CMP sites `0x1349a0`, `0x173990`, etc.). `hid`: candidates `0xa01b0`, `0xa0d90`, `0x1317d0` (determined to be JSON/config/state-ring code, not report-descriptor item parsing). |
| Caller/reachability status | USB enumeration and quirk parsing exist. A HID **report-descriptor** parser was not identified. Generic external HID peripheral reachability is **UNKNOWN**. |
| Bounds / lifecycle contract | **UNKNOWN** (parser not identified). Configuration-descriptor parsing is a separate path and was not conflated with report-descriptor parsing. |
| Unresolved links | First actual report-descriptor parser, its callers, item length/cursor/report-size/count/collection/allocation checks. |
| Reproducible security consequence | **None demonstrated.** |

---

## 4. NFC C1 arithmetic and final sink analysis

### 4.1 Verified constants and gates

- `0x5c690` first instruction block: `sub sp, sp, #0x90 ... cmp x4, #0x21c` at `0x5c6b0`; `b.ne 0x5d190` rejects any length other than `0x21c`. (Bytes: `0xf108709f`, `0x540056e1`.)
- `0x5d1a0` entry: `cmp x3, #0x21c` at `0x5d1b0`; `b.ne 0x5d2b4` rejects other lengths.
- Three call sites of `0x5c690`: `0x5deb4`, `0x5e988`, `0x60280`. Each loads `w4 = 0x21c` immediately before the call:
  - `0x5deac movz w4,#0x21c` -> `0x5deb4 bl 0x5c690`
  - `0x5e980 movz w4,#0x21c` -> `0x5e988 bl 0x5c690`
  - `0x60278 movz w4,#0x21c` -> `0x60280 bl 0x5c690`
- **Preserved Phase 8 fact (SOURCE-REPORTED):** the three callers request exactly `0x21c` bytes. This report does not repeat the allocation-size derivation as new evidence; it verifies the constant and the three call sites from bytes.

### 4.2 Path `0x5c690 -> 0x62bd0 -> 0x55f38`

- `0x5c690` reaches `0x5d1a0` at `0x5ca74..0x5ca84` with `w3=0x21c` (`movz w3,#0x21c` at `0x5ca80`).
- `0x5c690` calls `0x62bd0` at `0x5cabc` (`bl 0x62bd0`, word `0x94001845`).
- `0x62bd0` builds one 6-byte packet per 4-byte element:
  - `x25 = x19 >> 2` (count of 4-byte elements), loop over `x24 = 0..x26-1` where `x26 = (x4 >> 2)` (32-bit).
  - Packet at `[x29,#0x18]`: byte 0 = `0xa2` (`movz w27,#0xa2` at `0x62c24`, stored at `0x62c38`); byte 1 = `(w2 + i) & 0xff` (`0x62c30 add w8,w21,w24`, `0x62c3c str b8`); bytes 2..5 = little-endian `u32` from array element `[x20 + i*4]` (`0x62c40`, `0x62c68 str w8` at `[x29,#0x1a]`).
  - Call arguments: `x4 = packet`, `w5 = 6` (`movz w5,#6`), `w6 = 1` (`movz w6,#1`), `w7 = 0x77359400` (constant, `movz/movk` at `0x62c60/0x62c64`).
  - `bl 0x55f38` at `0x62c70`.
- `0x55f38`:
  - Null-checks `x1, x2, x4, x5, x6` at `0x55f5c..0x55f7c` (returns error otherwise).
  - Allocates `0x228` bytes (`movz w0,#0x228; bl 0x100` at `0x55fa0..0x55fa4`), zeroes it (`0x55fa8..0x55fb4`).
  - Copies `x26` (packet length, `w5=6`) into a `0x200` cap: `cmp x26,#0x200` at `0x55fd4`, `csel x2, x26, x8, cond(cc)` at `0x5600c`; store `w2` at `[x19+0x24]`; `bl 0xb33b0` (copy) at `0x56014`. With the verified caller `x26 = 6`, so only the 6 packet bytes are copied.
  - Subsequent `0x4c544` call at `0x5603c` receives the `0x228` object and processes/dispatches it. `0x4c544` reaches `0x4e8b0` (`bl 0x4e8b0` at `0x4c5c8`), which reaches `0x4e880 bl 0x5047c` (`0x4e880 -> 0x5047c`). `0x4e880` is the only BL to `0x5047c` found in text.

### 4.3 Command family `0xa2` and the two branches of `0x5047c`

- Family byte `0xa2` is verified at `0x62c24`/`0x62c38`. The 6-byte packet is `{0xa2, index, u32 LE}`.
- `0x5047c` loads `[x20+0x38]`:
  - `cmp w8,#1`; if equal (`b.ne 0x504c0` not taken): `bl 0x47370`, then `0x45cac(x0=result, x1=x19)` at `0x504b8`.
  - else: `ldr x1,[x20,#0x8]`; `0x50cfc(x0=x19, x1=that)` at `0x504c8`.
- Branch targets:
  - `0x45cac` checks a state flag (`bl 0x38a70` on `[x0+0x12b8]`); if set, copies `0x228` bytes (`movz w2,#0x228` at `0x45cd8`) from `x1` into `[x19+0x8f8]` (`bl 0xb33b0` at `0x45cdc`), then calls `0x45ed8(..., 4)`. This is a fixed `0x228` copy into a struct member; the source is the `0x228` packet/response object created by `0x55f38`.
  - `0x50cfc` allocates `0x218` (`movz w0,#0x218; bl 0x100` at `0x50d10..0x50d18`), copies header fields from `[x21]` and then copies `0x200` bytes from `[x21+0x28]` to `[x19+0x18]` (`movz w2,#0x200` at `0x50d4c`, `bl 0xb33b0` at `0x50d54`), and calls `0xa0810` at `0x50d7c`. The `0x200` copy stays within the allocated `0x218` object (`0x18 + 0x200 = 0x218`).
- `0x5047c` returns through `0x563e0` (lock release) at `0x504d4`.

### 4.4 What happens to the extra `0x1ec` bytes

Arithmetic: `0x21c = 540` bytes requested; the verified controller command frames are 6 bytes (`0xa2` packet) and 5 bytes (`0x1b` packet in `0x5d1a0`). `0x21c - 0x30 = 0x1ec` (492), or `0x21c - 6 = 0x216`; the task's "extra `0x1ec`" refers to bytes beyond the 0x30-byte region used by the decode. Verified facts:
- **Not bulk-copied to the controller.** Only `min(len, 0x200)` is copied into the `0x228` command object, and the callers pass `5` or `6`. The `0xa2` sender loops only over `x4` bytes (multiple of 4) supplied by `0x5c690`; `0x55f38` does not transmit the `0x21c` buffer as a whole.
- **Fixed-size response handling.** `0x45cac` copies exactly `0x228` bytes into state storage; `0x50cfc` copies exactly `0x200` bytes from the `0x228` object into a `0x218` object. Both destinations are sized for the copy.
- **Discard/compare of remaining bytes is not proven.** No code in the examined chain compares the full `0x21c` request against a tag, and no output path returns the `0x21c` buffer. Whether unused bytes are discarded, ignored, or used elsewhere in the three callers is **UNKNOWN**; this task did not fully reverse each caller's surrounding logic.

### 4.5 ST21NFCD controller blob

The `ST21NFCD_01_05_6811.bin` blob (199,548 bytes, SHA `989cfa7c...`) yields no meaningful ASCII strings (only random printable runs) and was not decoded. Therefore:
- Controller memory layout, command interpretation and any MCU-side bounds are **UNKNOWN**.
- The `0xa2`/`0x1b` packets are proven only at the host (`nfc` NSO) boundary.
- The `0x228` and `0x200` copies are host-side only.

### 4.6 HMAC and integrity gates

No HMAC/SHA/AES identification could be tied to the three call sites from the `nfc` NSO alone: the image contains 5 occurrences of the ASCII string `Crypto` and one `mAc`, with no `HMAC`, `SHA256`, or `sign` strings. The function `0x5ead0` is called by caller 2 (`0x5e960`) before `0x5c690`, but its role is not identified. **Per-caller HMAC/integrity-gate status: UNKNOWN.** No claim is made that any caller verifies or does not verify tag authenticity.

---

## 5. LP2P kernel descriptor mapping contract

### 5.1 Re-derived `ldn` handlers (23.6.0, same image hash as Phase 7)

- `0x98c40` (command `0x120` wrapper):
  - Loads `[x0]` and calls `0x15d00`, then `0x97950`.
  - Checks `[x19+0xac] != 0` (`ldr b8,[x19,#0xac]; cbz w8, 0x98c94`).
  - `add x1, x19, #0x130`; `x0 = x20` (client pointer); `movz w2, #0x200`; `bl 0xaa050` at `0x98c74`. This resolves to `0xaa060` (copy) per Phase 7. **No destination-length or capacity check; `len0` is not used.**
- `0x98e10` (command `0x138` wrapper):
  - Same `[x19+0xac]` test.
  - `add x1, x19, #0x330`; `x0 = x20`; `movz w2, #0x100`; `bl 0xaa050` at `0x98e44`. **No destination-length or capacity check.**
- `0x98cc0` (command `0x128` wrapper):
  - Zeroes `0x120` bytes of stack (`movz w2,#0x120; bl 0xaa1d0` at `0x98cf0..0x98cf4`).
  - Reads `[x20+0x80]` and `[x20+0x8d]` (source pointer `ptr1` fields), calls `0x9e580`.
  - `x2 = x21+8`; `x0 = x19` (`ptr0`); `x1 = x20` (`ptr1`); `bl 0x97a40` at `0x98d24`.
  - `0x97bd0` does `movz w2,#0x200` at `0x97bf4` and `bl 0xaa060` at `0x97bfc` **before** validation of `ptr0`. **No destination capacity check on `ptr0`.**
- `0xaa050` branches to the copy path and `0xaa060` is the copy primitive; `0xaa1d0` is memset (re-checked from Phase 7 and consistent with the disassembly).
- Command routing (`0x120 -> 0x94610`, `0x128 -> 0x94780`, `0x138 -> 0x948f0`) is preserved from Phase 7; `ldn` main hash is unchanged (`e11fbc98...`), so the prior routing remains valid on the same artifact.

### 5.2 Request-context `+0x10` method (`0x22e30`)

Disassembly at `0x22e30` (vtable `0xe9d60` slot `+0x10` per Phase 7):
- Reads `[x0+0x70]` pair (`x9`, `x10`) and tests `[x0+0x4d]`; if zero, branches to `0x23080` (error path).
- Iterates template descriptors indexed by `x11`:
  - Reads a template byte `[x16 + x11]` where `x16 = x0 + 0x52`, and a bitmask word `[x18 + (x11>>5)*4] >> x11`.
  - For each present descriptor, reads a 64-bit raw descriptor `x6` and decodes:
    - `x19 = (x6 >> 32)` with bitfield insertions (`ubfm x6,#12,#63`, `ubfm x6,#6,#63`, `bfm` at `0x22eb4`/`0x22ebc`),
    - `x20 = (x6 >> 16) & 0xffff` (`ands x20, x2, x6, lsr #16` at `0x22eb0`/`0x22ecc`),
    - computes `x7 = x19 + x20` (`0x22ec0`),
    - compares with the total `x9` and uses `csel` to cap the stored value (`0x22ec4..0x22ed0`),
    - writes a 16-byte pair `{decoded_ptr, decoded_len}` to the caller array `[x1-8]` / `[x1]` (`stp x19, x19, [x1,#-8]` at `0x22ed4`, then `add x1,x1,#0x10`).
- **Confirmed:** the decoder decodes raw CMIF descriptors into `{value, length}` pairs and applies a length cap against the message total. It does **not** perform a destination-object capacity check for the client pointer.
- **Unknown:** whether the decoded `value` is a client virtual address or a kernel-mapped server address, and what size/permission/alignment the kernel enforces. That requires the kernel HIPC receive path.

### 5.3 Kernel HIPC receive and descriptor mapping

- Kernel artifact: Package2 `0100000000000819`, section 0 decrypted in memory, SHA `d63fc451...`; kernel map at `0x771e8`; text `0x0..0x77000`.
- **Verified from bytes:** kernel offset `0x0` holds word `0x1401dc00` (branch to `0x77000`). `0x77000` is real code that loads the kernel map (`adr x1, 0x771e8`) and calls a routine in the post-INI1 tail (`0x771e0 + 0x243e20 = 0x2bb000`). The text region `0x0..0x77000` contains compressed data (first word branches over it; printable runs are compression artifacts, not plaintext). The tail at `0x2bb000` is a boot-loader-style routine that validates the `INI1` magic (`0x31494e49`) at `0x8f000`.
- **Not achieved:** decompression of kernel text `0x0..0x77000`. Consequently, the kernel functions for `svcRecv`/IPC descriptor parsing (`Buffer B` client-VA mapping, `Buffer X/A/C/D` handling), page rounding, permission checks and mapping lifetime were **not traced from bytes** in this task.
- **Contract status:** UNKNOWN. Logical descriptor length, mapped extent, permissions, alignment and lifetime remain separately unresolved. Page rounding is **not** assumed to prove object capacity.

### 5.4 Consequence for commands `0x120` / `0x128` / `0x138`

The handler-level weakness (a fixed `0x200`/`0x100` write to a client pointer without a destination capacity check) is confirmed from `ldn` bytes. Whether the descriptor decoder plus kernel mapping can present a writable mapping smaller than the copy size is **UNKNOWN** until the kernel path is traced. Even if that were shown, Phase 7 found no retail caller for these three commands in the examined `photoViewer` corpus, and no new caller evidence was found. **Verdict unchanged: NOT REACHABLE (PARTIAL weakness if reached).**

---

## 6. Peer_WKC concurrency and unload analysis

### 6.1 Re-verified code facts (from bytes in the decoded NROs)

| Fact | core_3 | core_0 |
|---|---|---|
| Setter `wkcPasteboardCallbackSetPeer` | `0xe18c`, size `0x28` | `0x12490`, size `0x50` |
| Non-NULL path | `memcpy(0x109670, arg, 0x48)` via GOT `0xc1698` | inline nine pointer copies to `0x164e88` |
| NULL path | `memset(0x109670, 0, 0x48)` via GOT `0xc1690` | inline nine zero stores (`0x124c8..0x124d8`) |
| Lock / atomic / barrier | none in setter | none in setter |
| Dispatcher guards | nine plain `ldr` + `cbz` sites `0xe084..0xe180`; only NULL check | nine sites `0x12378..0x12480`; only NULL check |
| Wrapper `WKCWebKitSetPasteboardProcs` | `webkit` core_3 `0x1a9aa54` -> PLT `0x1aa4800` (GOT `0x20faa20`) | `webkit` core_0 `0xe2c900` -> PLT `0xe3a3c0` (GOT `0x1253be8`) |
| Caller inside named modules | none | none |
| `DT_FINI` | `0x1550` (calls `0x16f0` with `x0=0xc0010`, then loops destructors) | `0x23dd0` (calls `0x23f30` with `x0=0x101ca0`, then loops destructors) |
| `DT_FINI` references table base? | **No** (`0x109670` not used in `0x1550..0x15c4`) | **No** (`0x164e88` not used in `0x23dd0..0x23e40`) |
| FINI_ARRAYSZ | 0 (SOURCE-REPORTED) | 0 (SOURCE-REPORTED) |

### 6.2 Concurrency assessment

- The table is written by plain stores or `memcpy`/`memset` with no lock, atomic, acquire/release or barrier.
- Each dispatcher performs a plain load and only a NULL check, then branches through the pointer (CFI veneer in core_3, direct `br` in core_0).
- **Static observation:** an unsynchronized writer and reader can interleave between the load and the branch. However, no concrete feasible schedule was demonstrated: the external caller that invokes the wrapper, its thread, its timing and any external serialization are **UNKNOWN** (no caller exists in `peer_wkc`/`webkit_wkc`).
- **Not claimed:** a race defect, use-after-free, stale-pointer use, or exploit. The lock-free pattern alone is not a defect.

### 6.3 Unload assessment

- Both modules have no fini-array entries and their scalar `DT_FINI` does not touch the callback table base. Therefore the module's own teardown does not clear the nine pointers.
- If the module unloads while a dispatcher is active or while another module retains a function pointer, the table memory would be unmapped with the module; the loader's guarantee for in-flight calls and the lifetime of the provider functions are **UNKNOWN**.
- No module reload or unload schedule was tested.

---

## 7. USB HID parser discovery and bounds analysis

### 7.1 What was found in the 23.6.0 binaries

- `usb` title (`0100000000000006_usb`) contains:
  - USB host-controller / XHCI state-machine strings (`Host-Xusb`, `Device-Xusb`, `HostControllerDriverEndpoint`, `DmaEventTrbs`, etc.).
  - `UsbConfigDescriptor` string at `0x69373` (referenced by code at `0x412f8`, `0x41c70...`).
  - `ReportRing` string at `0x699dd` (referenced at `0x3b01c` and `0x3badc`).
  - `ReadDeviceDescriptor` string at `0x7454b`.
  - An embedded JSON quirk table starting near `0x69d58` listing `vid`/`pid` pairs (e.g., `0F0D:0092`, `00AA`, `00AB`, `00C1`, `00F0..00F4`, ...) with quirk name `HidGamepadWhitelist`.
- `hid` title (`0100000000000013_hid`) contains:
  - `nn.hid.*`, `nn.hidbus.*`, `nn.xcd.detail.UsbHidDriver`, `UsbHidManager`, `UsbHidAccessor`, `BleHidAccessor`, `NwcpHidAccessor`, `SioDriver`, `XcdDriver` type/class strings.
  - `controller_gamepad_usage` string at `0x1a6f01`.
  - No `ReportDescriptor`, `report_descriptor`, `UsagePage`, or HID report-item parser name string.

### 7.2 Search for the report-descriptor parser

Reproducible scans performed (script hashes in Section 2.5):
1. String scan over the full `usb` and `hid` images for report/descriptor/usage/collection/field/item terms. Only configuration-descriptor/quirk/state-machine strings were found.
2. CMP-immediate `0xfe` scan (`find_cmp.mjs`): `usb` total 0; `hid` matches at `0xa01b0`, `0xa0d90`, `0x1317d0`, `0x1320c0`. Disassembly showed these are JSON/config string parsers (0xfe = 254-byte string-length bound, `bl 0x196ff0` string search) and state/ring code, **not** HID report-item parsing.
3. AND #3 + CMP #3/4 candidate scan (`hid_scan.mjs`): `hid` 15 functions, `usb` 10 functions. Deep review of the strongest candidates (`hid` `0x1349a0`, `0x173990`) showed 0x4c-byte ring-buffer state machines with modulo-4 indexing, **not** HID item length/tag parsing.
4. RTTI walk for `nn::xcd::detail::UsbHidDriver` (`0x1ba2e9`), `UsbHidManager` (`0x1ba2c9`), `UsbHidAccessor` (`0x1ba80a`) produced type-name pointer references (`0x21a0c8` region) but did not yield a verified report-descriptor parser entry from the rodata/data layout in this pass.

**Result:** the first actual HID **report-descriptor** parser function was **not identified** in the examined 23.6.0 `usb` and `hid` binaries in this task. The configuration-descriptor parsing path (`UsbConfigDescriptor`) is explicitly kept separate and is not used as evidence for report-descriptor parsing.

### 7.3 Reachability and bounds status

- USB enumeration and configuration-descriptor handling exist (strings and code xrefs verified).
- `HidGamepadWhitelist` is an embedded quirk table keyed by `vid`/`pid`. This suggests that HID-gamepad handling is limited to listed devices, but the code that reads this table and gates HID class handling was not fully traced; this is an **INFERENCE**, not a proven gate.
- No report-item cursor/length/report-size/report-count/collection-nesting/allocation check was re-derived because the parser was not located.
- **Generic external HID peripheral reachability to a report-descriptor parser: UNKNOWN.**
- No descriptor was transmitted to a Switch. The Python reader's 18/18 test result (from the absent Phase 7 report) is not Nintendo firmware evidence and was not used.

---

## 8. Scanner methodology and hotspot counts

Method (all four areas):
1. Decompress each NSO to a flat module image with `nso_tools.mjs` and verify every segment SHA-256 against the NSO header.
2. Discover function starts with a fixed prologue heuristic (`hotspot_scan.mjs`): `stp x29,x30,[sp,#-N]!` or `sub sp,sp,#imm` followed by `stp x29,x30,[sp,#imm]`. Non-prologue functions that do not match are missed; counts are lower bounds on function count, not exact symbol counts.
3. Bulk-scan each window with these reproducible rules: `CALL` (BL), `INDIRECT` (BLR/BR), `INDEXED_MEM` (register-offset load/store), `MASK` (logical immediate), `SHIFT_ARITH` (shifted-register add/sub), `CMP_IMM`, `ATOMIC` (load/store-exclusive pattern), `LOOP` (backward conditional branch).
4. Flag a function as a hotspot if it has `INDIRECT`, `INDEXED_MEM`, `ATOMIC`, or `SHIFT_ARITH`.
5. Deep-read only flagged functions plus their direct callers/callees needed for the area question.
6. Keep static code evidence separate from protocol/prior-report claims.

Hotspot counts (from `phase9_analysis/hotspot_*.txt`; full JSON in `phase9_analysis/hotspots_*.json`):

| Input | Image SHA-256 | Functions | Hotspots | CALL | INDIRECT | INDEXED_MEM | MASK | SHIFT_ARITH | ATOMIC | LOOP | Deep-reviewed |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `nfc` | `eaf4c319...` | 1,271 | 754 | 1,169 | 608 | 172 | 831 | 66 | 98 | 322 | 12 |
| `ldn` | `2f115bc0...` | 1,048 | 654 | 1,005 | 503 | 152 | 665 | 55 | 170 | 273 | 6 |
| `usb` | `7dee1228...` | 540 | 351 | 491 | 275 | 150 | 351 | 47 | 43 | 209 | 8 |
| `hid` | `89a9e61e...` | 2,519 | 1,610 | 1,974 | 1,290 | 388 | 1,632 | 112 | 182 | 1,066 | 7 |
| `peer_wkc` core_3 | `c4426f6f...` | 43 | 26 | 42 | 3 | 21 | 28 | 14 | 5 | 22 | 12 |
| `peer_wkc` core_0 | `a1d7365f...` | 63 | 47 | 63 | 21 | 37 | 44 | 28 | 2 | 50 | 12 |
| kernel region | `d63fc451...` | not scanned | — | — | — | — | — | — | — | — | — | — |

Note: the function-start heuristic is a coarse approximation; `peer_wkc` has more true functions than the prologue count because some start with different prologues. Hotspot counts are triage counts, not defect counts.

---

## 9. Corrections to Phase 7 / Phase 8 claims

1. **Kernel mapping is still open.** Phase 7 listed the kernel descriptor mapping semantics as unresolved. This task confirms the kernel text is compressed at rest (`0x1401dc00` branch at offset `0x0` to `0x77000`; text `0x0..0x77000` is not plaintext). The kernel mapping contract remains **UNKNOWN**; do not treat page rounding or descriptor length caps as capacity proof.
2. **NFC C1 `0x21c` constant is verified in two places.** The `0x21c` check in both `0x5c690` (`0x5c6b0`) and `0x5d1a0` (`0x5d1b0`) is confirmed. The Phase 8 "three callers request `0x21c`" is consistent with the three call sites found (`0x5deb4`, `0x5e988`, `0x60280`); the Phase 8 derivation itself was not re-run and is treated as SOURCE-REPORTED because the Phase 8 report is absent.
3. **Command family `0xa2` packet layout:** verified as 6 bytes `{0xa2, index, u32 LE}` at `0x62bd0`, and the downstream copy is bounded to `min(len, 0x200)` at `0x55f38`. The extra bytes are **not** sent to the controller as a bulk block in this path. No disclosure or overflow follows from the `0x21c` request alone.
4. **Phase 7 Peer_WKC heap-object/vtable theory is not repeated.** The verified facts are the static nine-pointer callback table, the plain load/store dispatchers, and the absence of in-module locks/atomics/refcounts/drains. No heap-object/vtable ownership claim is made.
5. **Peer_WKC unload:** `DT_FINI` in both `peer_wkc` cores does not reference the callback table base, and both modules have no fini-array entries. Any unload-time table lifetime guarantee must come from outside these binaries and is **UNKNOWN**.
6. **USB HID parser:** configuration-descriptor parsing must not be presented as report-descriptor parsing. In this task the report-descriptor parser was not identified; the USB HID area remains **UNKNOWN/PARTIAL**, not DONE.
7. **Input reports absent:** all named Phase 6/7/8 input reports, the Phase 8 Task 6 archive, and the Phase 7 Task 7/Task 8 ZIP packages are absent. No content was reconstructed from summaries or prompts. Nothing in this report depends on them except explicitly labelled SOURCE-REPORTED facts.

---

## 10. HOS 23.5.0 comparison (verified only where checked)

| Artifact | 23.5.0 | 23.6.0 | Result |
|---|---|---|---|
| `peer_wkc.nro.lz4` core_0 | 586,941 B, SHA `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` | same size and SHA | **Byte-identical** (verified this task) |
| `peer_wkc.nro.lz4` core_3 | 401,810 B, SHA `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` | same size and SHA | **Byte-identical** (verified this task) |

All other 23.5.0 system binaries (`nfc`, `usb`, `hid`, `ldn`, kernel) were **not compared** in this task (the local tree did not provide 23.5.0 copies for those titles in the examined paths). No cross-version transfer of any 23.6.0 finding was made.

---

## 11. Evidence tables

### 11.1 Key verification table

| Claim | Evidence (artifact, offset) | Status |
|---|---|---|
| `nfc` `0x21c` gate | `nfc_23.6.0.image` `0x5c6b0` `cmp x4,#0x21c`; `0x5d1b0` `cmp x3,#0x21c` | VERIFIED |
| Three `0x21c` callers | `0x5deac`->`0x5deb4`; `0x5e980`->`0x5e988`; `0x60278`->`0x60280` | VERIFIED |
| `0x5c690 -> 0x62bd0` | `0x5cabc bl 0x62bd0` | VERIFIED |
| `0xa2` packet layout | `0x62c24 movz w27,#0xa2`; `0x62c38`; `0x62c30/0x62c3c`; `0x62c40/0x62c68` | VERIFIED |
| `0x62bd0 -> 0x55f38` args `w5=6, w6=1` | `0x62c54`, `0x62c5c`, `0x62c70` | VERIFIED |
| Bounded packet copy `min(x5,0x200)` | `0x55f38`: `0x55fd4 cmp x26,#0x200`; `0x5600c csel`; `0x56014 bl 0xb33b0` | VERIFIED |
| `0x5047c` both branches | `0x504a4` `ldr b8,[x20,#0x38]`; branch 1 -> `0x45cac`; branch 2 -> `0x50cfc` | VERIFIED |
| `0x45cac` fixed `0x228` copy | `0x45cd8 movz w2,#0x228`; `0x45cdc bl 0xb33b0` to `[x19+0x8f8]` | VERIFIED |
| `0x50cfc` fixed `0x200` copy into `0x218` object | `0x50d10 movz w0,#0x218`; `0x50d4c movz w2,#0x200`; `0x50d54 bl 0xb33b0` -> `[x19+0x18]` | VERIFIED |
| ST21NFCD blob opaque | no meaningful ASCII strings in the 199,548-byte blob | VERIFIED (negative) |
| `0x120` copy `0x200` to client ptr | `ldn` `0x98c74 bl 0xaa050` with `w2=0x200` (`0x98c70`) | VERIFIED |
| `0x138` copy `0x100` to client ptr | `ldn` `0x98e44 bl 0xaa050` with `w2=0x100` (`0x98e40`) | VERIFIED |
| `0x128` copy `0x200` before validation | `ldn` `0x98d24 -> 0x97a40 -> 0x97bfc bl 0xaa060` | VERIFIED |
| Request-context `+0x10` decoder caps length vs total | `ldn` `0x22ec4..0x22ed4` (`cmp`, `csel`, `stp`) | VERIFIED |
| Kernel text compressed at rest | `kernel_0819.bin` offset `0x0` word `0x1401dc00` = B to `0x77000`; `0x77000` is code; `0..0x77000` not plaintext | VERIFIED |
| Kernel HIPC mapping path | not traced (kernel text not decompressed) | UNKNOWN |
| Peer_WKC setter/dispatchers | `0xe18c` / `0x12490`; guards `0xe084..` / `0x12378..`; no atomic/lock | VERIFIED (also cited in `PEER_WKC_CALLBACK_CALLERS.md`) |
| Peer_WKC `DT_FINI` does not touch table | core_3 `0x1550..0x15c4`; core_0 `0x23dd0..0x23e40`; table bases `0x109670`/`0x164e88` not referenced | VERIFIED |
| Peer_WKC external caller | absent in `peer_wkc`/`webkit_wkc` | UNKNOWN (negative within named binaries) |
| USB HID report-descriptor parser | not identified in `usb`/`hid` scans | UNKNOWN (negative) |
| USB quirk whitelist | JSON at `usb` image ~`0x69d58` with `vid`/`pid` and `HidGamepadWhitelist` | VERIFIED string/data |
| 23.5.0 vs 23.6.0 `peer_wkc` equality | packed `.lz4` sizes/SHA identical for core_0 and core_3 | VERIFIED |

### 11.2 Files/binaries read

- `Firmware_23.6.0/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main` and `main.npdm`
- `Firmware_23.6.0/titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section1/ST21NFCD_01_05_6811.bin`
- `Firmware_23.6.0/titles/0100000000000006_usb/Program/f58d34633f85c93ccf0eef4d28aa8038.nca/section0/main` and `main.npdm`
- `Firmware_23.6.0/titles/0100000000000013_hid/Program/268a19bf43f2973a4141bbbfb20460bf.nca/section0/main` and `main.npdm`
- `Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` and `main.npdm`
- `Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2` (decrypted in memory only)
- `BrowserDll/BrowserDll_23.5.0/nro/netfront/core_{0,3}/.../peer_wkc.nro.lz4` and `BrowserDll/BrowserDll_23.6.0/...` (hashed)
- Flat images and decoded NROs listed in Section 2.2
- Workspace reports listed in Section 2.4
- Scripts listed in Section 2.5

---

## 12. Unresolved questions and follow-up recommendations

1. **NFC / ST21NFCD:** decode the ST21NFCD blob protocol (or obtain its documentation) to establish the controller-side sink for the `0x1b`, `0xa2` packets and any `0x21c`-derived data. Until then controller internals stay UNKNOWN.
2. **NFC callers:** reverse the three callers (`0x5deb4`, `0x5e988`, `0x60280`) and identify any HMAC/integrity verification (`0x5ead0`, `0x5d1a0` callers) for each entry path. Determine the physical origin of the `0x21c` buffer (tag read vs host request).
3. **LP2P kernel mapping:** decompress the 23.6.0 kernel text (blz/KIP1-style or the in-region loader at `0x2bb000`) and trace the HIPC receive and descriptor-type dispatch. Resolve client VA vs kernel mapping, page rounding, permissions and lifetime for `0x120`/`0x128`/`0x138`.
4. **LP2P callers:** re-scan `photoViewer` (and any new 23.6.0 title) for indirect dispatch to ISfService/Monitor vtable slots. Current finding remains NOT REACHABLE on the examined corpus.
5. **Peer_WKC:** identify the external caller of `WKCWebKitSetPasteboardProcs`, its thread, its initialization/teardown order, and whether any external lock or drain exists. Only then can a concrete concurrent schedule be evaluated.
6. **USB HID:** continue parser discovery using vtable/RTTI resolution of the `UsbHidDriver`/`UsbHidManager` classes and the code that reads the `HidGamepadWhitelist` JSON. Establish whether the report-descriptor parser exists in `usb`, `hid`, or another title, and whether non-whitelisted HID devices can reach it.
7. **Inputs:** obtain the absent Phase 6/7/8 reports, the Phase 8 Task 6 `LP2P research.rar`, and the Phase 7 Task 7/Task 8 ZIP packages to cross-check SOURCE-REPORTED facts and to resolve the gaps listed above.

---

## 13. Global self-review

### 13.1 Per-area DONE / PARTIAL / MISSING

**Area 1 — NFC: PARTIAL**
- Exact 23.6.0 artifacts found and hashed: `nfc` main, NPDM, ST21NFCD blob (full SHA-256, sizes).
- Total functions/handlers scanned: 1,271; hotspots 754.
- Deep-reviewed functions: `0x5c690`, `0x5d1a0`, `0x62bd0`, `0x55f38`, `0x5047c`, `0x45cac`, `0x50cfc`, `0x4c544`, `0x5613c`, three callers.
- Caller/reachability status: three `0x21c` call sites verified; external/tag origin and per-caller HMAC gates UNKNOWN.
- Bounds/lifecycle contract status: host-side bounds verified; controller-side sink UNKNOWN.
- Unresolved links: ST21NFCD internals; caller integrity gates; origin of `0x21c` data.
- Reproducible security consequence: none demonstrated.

**Area 2 — LP2P: PARTIAL**
- Exact artifacts found and hashed: `ldn` main/NPDM; kernel Package2/kernel region.
- Total functions scanned: `ldn` 1,048 (hotspots 654); kernel not scanned (compressed text).
- Deep-reviewed: `0x98c40`, `0x98e10`, `0x98cc0`, `0x97bd0`, `0x22e30`.
- Caller/reachability status: Phase 7 "no retail caller" preserved (SOURCE-REPORTED; no new caller evidence).
- Bounds/lifecycle contract status: fixed copies verified; destination capacity unresolved (kernel mapping UNKNOWN).
- Unresolved links: kernel HIPC receive/descriptor mapping.
- Reproducible security consequence: none demonstrated.

**Area 3 — Peer_WKC: PARTIAL**
- Exact artifacts found and hashed: `peer_wkc` core_3/core_0; `webkit_wkc` core_3/core_0.
- Total functions scanned: 43 (core_3) + 63 (core_0); hotspots 26 + 47 (triage).
- Deep-reviewed: setter, nine guards per core, wrapper, PLT stubs, `DT_FINI`.
- Caller/reachability status: no in-module caller; external caller UNKNOWN.
- Bounds/lifecycle contract status: setter/dispatcher and unload (DT_FINI) verified; external synchronization/teardown UNKNOWN.
- Unresolved links: external caller and schedule.
- Reproducible security consequence: none demonstrated.

**Area 4 — USB HID: PARTIAL / UNKNOWN**
- Exact artifacts found and hashed: `usb` main/NPDM; `hid` main/NPDM.
- Total functions scanned: `usb` 540 (hotspots 351); `hid` 2,519 (hotspots 1,610).
- Deep-reviewed: `usb` config/quirk/xref functions; `hid` candidate `0xa01b0`, `0xa0d90`, `0x1317d0`, `0x1349a0`, `0x173990` (found to be JSON/config/state-ring code, not report-item parsing).
- Caller/reachability status: enumeration/config path present; report-descriptor parser and generic HID reachability UNKNOWN.
- Bounds/lifecycle contract status: UNKNOWN for report-descriptor parser.
- Unresolved links: first parser function, callers, item bounds checks.
- Reproducible security consequence: none demonstrated.

### 13.2 Checklist

- **Required report name and location:** `PHASE9_03_NFC_LP2P_PEER_WKC_USB_HID_CLOSURE.md` at the project root.
- **Required sections present:** executive verdict; artifact manifest; four findings sheets; NFC C1 arithmetic and sink; LP2P kernel mapping contract; Peer_WKC concurrency/unload; USB HID parser discovery/bounds; scanner methodology and counts; corrections; 23.5.0 comparison; evidence tables; unresolved questions; global self-review.
- **Hashes/offsets/addresses checked against bytes:** yes for every claimed offset in Sections 3–8. Kernel text was not decompressed, and that limit is stated wherever it affects a conclusion.
- **The three kept-open Phase 7 packages were not marked DONE:** correct; no area is DONE.
- **Inputs absent:** recorded; not reconstructed.
- **Static analysis only:** yes. No binary/archived script executed; no console/USB/NFC interaction; no secrets or key values printed.
- **Confirmed vs inferred vs speculation separated:** binary facts are marked VERIFIED; quirk-gating role of `HidGamepadWhitelist` is marked INFERRED; controller internals, external caller, and kernel mapping are UNKNOWN; no speculation is presented as fact.
- **No vulnerability without a full chain:** no vulnerability, disclosure, overflow, race exploit or privilege-escalation claim is made.
- **Self-review found limitations:** the function-start heuristic is approximate; `peer_wkc` counts are lower bounds; the kernel text is compressed and not decoded; the USB HID report-descriptor parser was not found; no dynamic or console evidence exists for any area.
