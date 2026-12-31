# PHASE 10 TASK 10.3 — PERIPHERAL AND WIRELESS INPUT BOUNDARY CLOSURE

**Project:** PROJECT ZERO — static security research, Nintendo Switch (Mariko / Horizon OS)
**Target:** HOS **23.6.0** (user's own local dump). 23.5.0 used only for verified comparison where an artifact is present; no 23.5.0 comparison of the five target binaries was possible in this pass.
**Date:** 2026-12-31
**Method:** static, read-only analysis. No Nintendo binary or report script was executed. No crafted payload, RF transmission, Bluetooth pairing, live USB test, console, emulator, key use or network access was performed. No key, token, credential or personal data is included.

**Evidence labels**

| Label | Meaning |
|---|---|
| **VERIFIED** | Read from the named 23.6.0 bytes/instruction words, or recomputed by the named script in this pass. |
| **INFERRED** | Supported by code shape or prior verified facts, not proven end to end. |
| **PRIOR** | Taken from an earlier report present locally; not re-derived here. |
| **UNKNOWN** | Required code, caller, mapping or runtime state was not found. |
| **MISSING** | Required report or artifact was not present. |
| **NOT TESTED** | Runtime behavior was not executed. |

**Address conventions**

- `nfc`, `ldn`, `usb`, `hid`, `btm`, `bluetooth`: **flat decompressed NSO0 VMA** (`.text` starts at 0x0), as written by `tools/phase10_03_inventory.py` to `.pz_tmp/p10_03/<name>.flat.bin`. Not raw file offsets.
- `peer_wkc` core_3 / core_0 and `webkit_wkc`: **NRO VA = byte offset in the decoded `.nro`**. `NRO0` starts at file offset 0x10.
- `package2` plain images: offsets in the decrypted `.package2.plain` file (0x200 header, then section 0 body containing kernel followed by `INI1` at 0x8f200).
- All hashes are SHA-256 of the complete file unless a byte range is named.

---

## 1. EXECUTIVE VERDICT

**No vulnerability chain is proven in any of the five areas.** None of the areas demonstrates all four required parts (attacker-controlled input, demonstrated reachable path, unsafe operation, demonstrated security consequence). All runtime behavior is **NOT TESTED**.

| Area | Status | Short verdict |
|---|---|---|
| 1 — NFC/NFP RF-to-host provenance and C1 downstream sink | **PARTIAL** | Host-side parser bounds are verified and **the prior C1 "over-read" is REFUTED**: the length is masked by `and x4,x20,#0xfc`, so the data window ends at `x19+0x208`, inside the `0x21c` buffer. The RF→controller boundary (`ST21NFCD` blob) and the final physical sink remain **UNKNOWN**. |
| 2 — LP2P HIPC descriptor receive/mapping path | **PARTIAL** | The 28-command dispatch, request-context vtable (`0xe9d60`), descriptor extraction (`0x22e30`), fixed-copy service paths and the separate receive thread (`0x9b4b0`) are verified. No direct branch from packet code to a PM/handler was found. Kernel descriptor mapping/permission contract remains **UNKNOWN**. |
| 3 — Peer_WKC callback registration, ownership, concurrency, teardown | **PARTIAL** | Setters, BSS table destinations, `DT_FINI_ARRAYSZ = 0`, absence of locks/atomics in the five table setters and the WebKit bridge are verified on both cores. External caller identity, init order, thread affinity and unload behavior remain **UNKNOWN**. |
| 4 — USB HID report-descriptor parser identification | **PARTIAL** | The USB configuration-descriptor parser `0x40690` is verified with length checks. HID report descriptors are **not shown to be parsed** by any located item parser: no "report descriptor" string exists in `usb` or `hid`; a fixed-stride table scan with class-descriptor-like values `0x20/0x21/0x22` exists at `0x4e060` but is not a HID report item parser and has no located caller. HID xcd USB-HID RTTI classes exist. The actual report-descriptor item parser is **NOT IDENTIFIED** in the examined scope. |
| 5 — Bluetooth BTM/driver external ingress, parser, scan-state reachability | **PARTIAL** | 23.6.0 `btm` and `bluetooth` are verified. A 17-entry relative-offset event-name table (`0x5f194`, pointer at `0x781d8`) is decoded. The driver creates the `BluetoothBcmHcisuThread` (xref `0x4c874`). No BLE AD/GATT/L2CAP/SDP parser anchor, no transport-to-parser chain and no scan/connection state gating were found. **UNKNOWN / NOT TESTED**. |

**Key corrections in this pass**

1. **C1 (NFC) prior over-read REFUTED.** `PHASE8_03_NFC_C1_ALLOCATION_AND_CONSUMER_CLOSURE.md` computed `x4 = 0x22c` / `0x240` and an end at `x19+0x408` (492 bytes past `0x21c`). Raw instruction decode at `0x5caac` is `and x4, x20, #0xfc` (word `0x927e1684`, N=1, immr=62, imms=5 → bitmask `0xfc`). With the prior `x20` values (`0x22c` / `0x240`), the result is `x4 = 0x2c` / `0x40`, so the read window ends at **`x19+0x208`**, 0x14 bytes **before** the end of the `0x21c` buffer. The same mask is used for the zeroing length at `0x5caa0` (`and x1, x20, #0xfc`). No out-of-bounds access occurs on this path in the verified instruction sequence. The prior report's arithmetic is corrected, not the disassembly.
2. **NFC C1 path data window** is 11 dwords (`w26=-0x7a`, start `0x1dc`) or 16 dwords (`w26=-0x7f`, start `0x1c8`), all inside `0x21c`.
3. **USB vs HID separation.** `usb` configuration-descriptor parsing (`0x40690`) is distinct from HID report-descriptor parsing. Values `0x22/0x21` in `usb 0x4e060` are a 6-bit field of a 0xd0-entry fixed-stride (`0x10`) table entry at `+0xc`, not a variable-length HID report item parser. No report-descriptor string and no report item parser were found.

---

## 2. EXACT ARTIFACT MANIFEST AND PROVENANCE

All hashes were recomputed in this pass by `tools/phase10_03_inventory.py` and again independently by `tools/phase10_03_verify.py` (151/151 PASS; `.pz_tmp/p10_03/verify.log`). Firmware root is `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\`. `titles/` means `Firmware_23.6.0/titles/`.

### 2.1 23.6.0 artifacts

| Role | Path (under firmware root) | Bytes | SHA-256 |
|---|---|---:|---|
| NFC main NSO0 | `titles/0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main` | 564,129 | `50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6` |
| NFC NPDM | `.../section0/main.npdm` | 1,192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` |
| NFC flat image (decoded in this pass) | `.pz_tmp/p10_03/nfc.flat.bin` | 1,053,800 | `eaf4c3192da89afbf45a052faab72dc4b4391529361852042c7e9bd73e76690b` |
| ST21NFCD controller blob | `.../section1/ST21NFCD_01_05_6811.bin` | 199,548 | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` |
| LDN main NSO0 | `titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| LDN NPDM | `.../section0/main.npdm` | 1,160 | `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |
| LDN flat image | `.pz_tmp/p10_03/ldn.flat.bin` | 1,002,376 | `2f115bc0ce0c947a1907371016d112082ee2fc06b2fdfe737af855a76b535f0b` |
| USB main NSO0 | `titles/0100000000000006_usb/Program/f58d34633f85c93ccf0eef4d28aa8038.nca/section0/main` | 539,709 | `806daefe3a3f2d730f9cebf525e241382b7ba3ac6af97b7d6e3b9fc05a7bc0b2` |
| USB NPDM | `.../section0/main.npdm` | 1,220 | `f6fe671d2471d1c53ea3c8bfc7c3fc22402f942462ea01aadb9b70bd7f3b29f6` |
| USB flat image | `.pz_tmp/p10_03/usb.flat.bin` | 856,232 | `7dee1228ec00b1ccc0533995ba3f8ca6dfe20618946c32d0bfb71bac02b38df5` |
| HID main NSO0 | `titles/0100000000000013_hid/Program/268a19bf43f2973a4141bbbfb20460bf.nca/section0/main` | 1,158,662 | `904011a42614bb37e2bff82f6576e6386541501ac6cf9a61dece512c6f5efa6e` |
| HID NPDM | `.../section0/main.npdm` | 1,324 | `a8ccb6d74979e90db77d055ba48d6eb03a22d577c616cda257101f88f1cc6ae9` |
| HID flat image | `.pz_tmp/p10_03/hid.flat.bin` | 2,257,544 | `89a9e61eeb7abe614a4c4152386f219d609da4544b70e659b6e465446175f4e9` |
| BTM main NSO0 | `titles/010000000000002a_btm/Program/516d6d6ff620f24b839451015e3f278c.nca/section0/main` | 252,988 | `2700127fbdd24526be8edb79130f1b0df5e4525731d6889c08531d8ad5b67a20` |
| BTM NPDM | `.../section0/main.npdm` | 1,064 | `46076a8660299f7ee7a8192de75dc017a136a57cef30a3d4c9cc7893195fd166` |
| BTM flat image | `.pz_tmp/p10_03/btm.flat.bin` | 495,856 | `e3d88ca5a2108925eafa1902f7abf7557533e2d2e3f2f379f0eaaea95da2f534` |
| Bluetooth driver main NSO0 | `titles/010000000000000b_bluetooth.autog/Program/744471ddf47fc51b06291043283adca4.nca/section0/main` | 900,008 | `9d7775dae8893cdb0b1e26e3c1709364fae6a56984292cbe4629451dfd814532` |
| Bluetooth NPDM | `.../section0/main.npdm` | 1,036 | `acb1b93386128c16ff753f6d72824e506807b76be69f9ecc23d444e87a8645f3` |
| Bluetooth flat image | `.pz_tmp/p10_03/bluetooth.flat.bin` | 1,435,904 | `c649ee551c4a2588f72077b7415d5f3a8996e8389684a64406cc163facd56590` |
| peer_wkc core_3 compressed | `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| peer_wkc core_3 decoded NRO | `.pz_tmp/p10_03/peer_wkc.23.6.0.core_3.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| peer_wkc core_0 compressed | `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro.lz4` | 586,941 | `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` |
| peer_wkc core_0 decoded NRO | `.pz_tmp/p10_03/peer_wkc.23.6.0.core_0.nro` | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| webkit_wkc core_3 decoded (local copy) | `CERT_BLOCKLIST_support/webkit_wkc_23.6.0.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| oss_wkc core_3 decoded (local copy) | `CERT_BLOCKLIST_support/oss_wkc_23.6.0.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| package2 0819 plain | `.pz_tmp/p9/pkg2/0100000000000819.package2.plain` | 2,888,192 | `54fac2aec6ba4f93ace4b2efd3a9137ba79c17a70da6d11bfb16fe21092efcc6` |
| package2 0819 kernel section (`0x200..0x8f200`, 585,728 B) | same file, byte range | 585,728 | `c8441eff8a132fa7178d14b1ae28dc07031b87679c9f1e4b0a945dcb2b98e313` |
| package2 0819 FS KIP1 | `.pz_tmp/p9/pkg2/0100000000000819.FS.kip1` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| package2 081a / 081b / 081c plain | `.pz_tmp/p9/pkg2/010000000000081a..081c.package2.plain` | 3,719,680 / 2,925,056 / 3,756,544 | `7ddd524665634ec7b2762ff20cfb2ff16f621deb73259bff3a0f8fcb037bbef6` / `7a7929e656149aa32915d236b59380ac4856f7750fc74cacb892c345b0357bce` / `e049ef67ca14502b2397804f1c4ddfa5fe958272279c2665214c5a0f742cade4` |

Build IDs (from NSO0 header at 0x40, verified): nfc `b2627a5faa8cc4da81b8a43694558e8fbbd39bf2000000000000000000000000`; ldn `d8d2159043dc628fb5362ad5fd0b95836fef9849000000000000000000000000`; usb `1dbd36057473928b76875e8b209a17fdb3e4c231000000000000000000000000`; hid `d209357bf939276179ef943c8dc88e482c7f588e000000000000000000000000`; btm `72fc67f6b4096661fdf4773527e84967b7d8a460000000000000000000000000`; bluetooth `064521c83399e09105d9a190688bf8b8c2c7f17c000000000000000000000000`. NCA signature authenticity was **NOT TESTED** (no key use).

**Kernel note.** No standalone kernel ELF is shipped in the extracted `titles/` tree. The 23.6.0 kernel was examined only through the decrypted package2 plain image (`0x200..INI1`), hashed above. Kernel IPC descriptor-mapping code was **not** decoded; this is the main `UNKNOWN` for Area 2.

### 2.2 Prior reports read, and named inputs missing

| Report | Status | Bytes / SHA-256 |
|---|---|---|
| `PHASE9_03.md` | **MISSING** (searched workspace, `.pz_tmp`, firmware tree) | — |
| `PHASE9_04_NETWORK_TLS_BSD_SETTINGS_BLUETOOTH_AUDIT.md` | PRESENT | 59,463 / `e82aed6247ec3c57bea8731fa538cd2d87838c833c94a4aadb8cb7ea4efd277d` |
| `PHASE8_03_NFC_C1_ALLOCATION_AND_CONSUMER_CLOSURE.md` | PRESENT (C1 arithmetic corrected here) | 39,084 / `0b8d488a53ef413ac2a178016adbb50a320a7f1e727adde87db90bada9234763` |
| `phase7-reports/phase7-3-lp2p-fixed-copy-bounds-reachability/PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md` | **MISSING** | — |
| `PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md` | PRESENT | 51,900 / `dfd49522b7f6dad9fc9ea0f9e691a4998eebbd938a7d6ed1bf3fe41f52aaca68` |
| `all-reports/website-reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md` | PRESENT locally at `.pz_tmp/git_inputs/PEER_WKC_CALLBACK_CALLERS.md` | 26,321 / `e26a823fb260828d1d93b56ee93cdda623692170ec56f335c1d4c69f4d529443` |
| `all-reports/research-repo/reports/2026-12-13-independent-review/23.6_usb_host_descriptor_audit.md` | PRESENT locally at `.pz_tmp/mariko/reports/2026-12-13-independent-review/23.6_usb_host_descriptor_audit.md` | 7,406 / `d9bbfb688cfed860fbe33b492bc912bee2be5b44426853a87df8219112098799` |
| `all-reports/research-repo/reports/hypotheses/HYPOTHESIS_3_BLUETOOTH_RESEARCH.md` | PRESENT locally at `.pz_tmp/mariko/reports/hypotheses/HYPOTHESIS_3_BLUETOOTH_RESEARCH.md` | 6,743 / `528ecabbd346f2497f9630369a34dae5d35e39b17017834fb0762f2ad16a9925` |
| `PHASE9_02_APPLET_BROWSER_GAME_NS_BOUNDARY_AUDIT.md` | PRESENT (context) | 94,819 / `1523ac0a6d95d3dbccd7e680bd5c5a530161e50975f3d749a75f4cbd7d1fd998` |
| `PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md` | PRESENT (context) | 50,055 / `efd7cfcee9fec8e3522194e940c0e091717c586aeb4a7977d7ba7150e79dc5d8` |
| `PHASE6_03_PEER_WKC_REGISTRATION_TEARDOWN.md` | PRESENT (context) | 46,663 / `c5266a6df248b1f91cf6a507fb23c7feffd2246bde63906ffe23ba5a82f3d457` |
| `LP2P_REMAINING_COMMANDS_WIRELESS.md` | PRESENT (context; no matching `PHASE7_03` file) | 51,479 / `e96286f9c9e6c3101de80e9d20487c545135973a3dd397b9d598f4bf548c9bb0` |

**23.5.0 comparison.** No 23.5.0 `nfc`, `ldn`, `usb`, `hid`, `btm`, `bluetooth` or kernel artifact was hashed in this pass. The earlier report's BTM equality statement remains repository-reported, not reproduced here → **MISSING / UNKNOWN**.

### 2.3 Evidence scripts and logs produced in this pass

| File | Bytes | SHA-256 |
|---|---:|---|
| `tools/phase10_03_common.py` | 4,873 | `4cfeaae46d9d4a19f7dda21b039557da41d1e08c22d42c5dec9955c98edb9ed1` |
| `tools/phase10_03_inventory.py` | ~7,000 | `ccb6aba2080d96c3fac4ae8efb8725a9784facc2f60eace1566b3a11eae4cf22` |
| `tools/phase10_03_scan.py` | ~17,000 | `1414f76a67ee744495f687445d0c8aaf8701b1c4f333de3b7687c418796b5c1a` |
| `tools/phase10_03_verify.py` | ~15,000 | `b0dbf176f5ffd1e2981aeb82ad098473b8eebd1a9f8e41b4880478a1a3a1cf12` |
| `.pz_tmp/p10_03/artifact_manifest.json` | — | `9d217fb8ff7810fc52294b3792afc18de14883a7d0ed0c61175009d0ff2459e3` |
| `.pz_tmp/p10_03/scan_results.json` | — | `ec8dfc1d349c9b8d6ecf42f3f45105e72be2808baa978c6bcada61708b96a067` |
| `.pz_tmp/p10_03/findings.json` | — | `6df37c3ee2732c3d10327e0c521e3eb4d3f7e0d1774483e4547d21d203dbd436` |
| `.pz_tmp/p10_03/verify.log` | — | `06776d87a948b32955ddaabda322f26f897ef075988284d02573aad093b98f7c` (151/151 PASS) |
| `.pz_tmp/p10_03_scan_run.log` | — | `ffcfd1edeb040fa0667bad6cde4c243f0063d7efd17f1aaedd18bbb32d589731` |
| `.pz_tmp/p10_03_inventory.log` | — | `7a8588ef03f6f40384d12a05758614dc23e7cd1ed811ab6d21ed560bc8111726` |
| `.pz_tmp/p10_03_verify_run.log` | — | `29fe2b109309413e0df3a35bef6fce9955fef14c7c3994593534921aedc906c0` |

Tool versions: Python 3.13, Capstone 5.0.7 (AArch64) for disassembly, plus hand-written bitfield decoders for the independent pass; `lz4.block`; SHA-256 via hashlib. No new tool or external artifact was downloaded. `prod.keys` was not read in this task (package2 plains were re-used from Phase 9 output `.pz_tmp/p9/pkg2/`).

---

## 3. AREA 1 — NFC/NFP RF-TO-HOST INPUT PROVENANCE AND C1 DOWNSTREAM SINK

### 3.1 What is verified

- Artifact identity and hashes in §2.1. `nfc` flat image build ID `b2627a5f…`.
- `0x5c690` is the semantic tag parser. It enforces `cmp x4,#0x21c; b.ne 0x5d190` at `0x5c6b0`/`0x5c6b4`.
- Exactly three direct callers of `0x5c690` exist (`BL` scan over text `0..0xb6954`): `0x5deb4`, `0x5e988`, `0x60280`. Each path allocates `0x21c` bytes (`mov w0,#0x21c; bl 0x100` at `0x5dd58`, `0x5dd64`, `0x5e938`, `0x6019c`; `0x5eb1c`/`0x5eb28` inside `0x5ead0`).
- Type check before the `0x5e900` path: `0x5eb54 ldrb w8,[x21,#0x5b]; and w9,w8,#0xfe; cmp w9,#2; b.ne 0x5ee14` (raw decode confirms mask `0xfe`, i.e. accepts type 2 and 3).
- The downstream chain from the C1 payload helper is verified by direct `BL` sites:
  - `0x62bd0` has exactly one caller: `0x5cabc`.
  - `0x62bd0` builds a 6-byte payload with command `0xa2` (`0x62c24 mov w27,#0xa2`; `0x62c38 strb w27,[x29,#0x18]`), loads a dword from `[x20,x24,lsl#2]` (`0x62c40`), and calls `0x55f38` at `0x62c70`.
  - `0x55f38` → `0x4c544` (`0x5603c`) → `0x4e8b0` (`0x4c5c8`) → `0x4e83c` (`0x4e9b4`) → `0x5047c` (`0x4e880`) → `0x45cac` (`0x4e9b4` path: `0x504b8`) or `0x50cfc` (`0x504c8`) → `0xa0810` (`0x50d7c`). All seven links are direct `BL` instructions (words `0x97ffd942`, `0x940008ba`, `0x97ffffa2`, `0x940006ff`, `0x97ffd5fd`, `0x9400020d`, `0x94013ea5`), confirmed in the independent disassembly.

### 3.2 C1 arithmetic — corrected (prior over-read REFUTED)

Selector setup in `0x5c690` (`0x5ca74..0x5cabc`), verified instruction by instruction:

```
0x5ca8c  sub  w8, w26, #0xf
0x5ca90  add  x25, x19, w8, uxtb #2        ; start = x19 + uxtb(w26-0xf)*4
0x5ca94  mov  w8, #0x44
0x5ca98  sub  w20, w8, w26, lsl #2         ; x20 = (0x44 - (w26<<2)) mod 2^32
0x5caa0  and  x1, x20, #0xfc               ; zeroing length = x20 & 0xfc
0x5caa8  add  w2, w26, #1                  ; first command byte
0x5caac  and  x4, x20, #0xfc               ; read length = x20 & 0xfc (word 0x927e1684)
0x5cab0  mov  x0, x21
0x5cab4  mov  x1, x27
0x5cab8  mov  x3, x25
0x5cabc  bl   #0x62bd0
```

Independent decode of word `0x927e1684` (logical immediate): sf=1, N=1, immr=62, imms=5 → bitmask `0x00000000000000fc`. Therefore:

| Case (w11==0 executes the call) | w26 (u8) | start `x19+` | x20 | x4 = x20 & 0xfc | end | Words | Inside `0x21c`? |
|---|---:|---:|---:|---:|---:|---:|---|
| w20!=0, w26=-0x7a | 0x86 | 0x1dc | 0x22c | **0x2c** | **0x208** | 11 | YES (0x14 bytes before end) |
| w20==0, w26=-0x7f | 0x81 | 0x1c8 | 0x240 | **0x40** | **0x208** | 16 | YES (0x14 bytes before end) |
| (not executed) w26=-0x6f | 0x91 | 0x208 | 0x200 | 0x00 | 0x208 | 0 | `0x62bd0` rejects x4==0 at `0x62bf0`; branch not taken |

**Result:** no read past the `0x21c` allocation. The prior report's `x4=0x22c/0x240` omitted the `&0xfc` mask. The C1 label as a static bounds anomaly is **withdrawn/refuted**; the command payload helper receives only in-buffer dwords.

### 3.3 Source-to-parser-to-sink (partial only; no complete attacker-controlled chain)

```
[RF tag / card]  --UNKNOWN-->  [ST21NFCD MCU blob]  --UNKNOWN-->  nfc service fetch (0x623e0 / 0x5b610)
      |                                                                |
      |                                                  0x21c tag buffer (3 callers, all 0x21c)
      |                                                                v
      |                                             0x5c690 semantic parser (x4==0x21c)
      |                                                                |
      |                                     type 3 + 0x5d1a0 profile check -> C1 helper 0x62bd0
      |                                                                |
      |                                      0xa2/cmd/word -> 0x55f38 -> 0x4c544 -> 0x4e8b0
      |                                                                |
      |                                       0x4e83c -> 0x5047c -> 0x45cac (MillauHCoreLoop+0x8f8)
      |                                                          \-> 0x50cfc -> 0xa0810
      |                                                                v
      |                                                        final physical sink UNKNOWN
```

- **RF→host provenance:** the ST21NFCD blob (199,548 B, measured byte entropy 7.9827 bits/byte, hash `989cfa7c…`) remains opaque; loaded from `rom:/ST21NFCD_01_05_6811.bin`. Its framing/parser behavior is **UNKNOWN**.
- **Physical sink:** command `0xa2` handling inside MillauH / controller is **UNKNOWN**. No proof that attacker-controlled tag data reaches any unsafe operation or observable consequence.

---

## 4. AREA 2 — LP2P HIPC DESCRIPTOR RECEIVE/MAPPING PATH

### 4.1 Verified facts

- `ldn` flat image hash/build ID per §2.1.
- PM functions `0x927a0`, `0x92ce0`, `0x93a30`, `0x94d70`, `0x95090` appear only as 64-bit pointers in factory vtables at `0xf01e8`, `0xf01f0`, `0xf01f8`, `0xf0200`, `0xf0208`. A direct `BL`/`B` scan over text `0..0xb1864` finds **zero** branches to any PM.
- Request-context vtable at `0xe9d60`, slots verified:
  - `+0x00` → `0x22b40` (structural client-message validation)
  - `+0x08` → `0x22e10` (handle resolve)
  - `+0x10` → `0x22e30` (descriptor extraction into `{ptr,len}`)
  - `+0x28` → `0x231a0` (success reply buffer)
  - `+0x30` → `0x232e0` (finalize output descriptors)
  - `+0x48` → `0x23590` (error reply buffer)
- Descriptor extraction `0x22e30`: per-descriptor bounds checks at `0x22fac`/`0x23038`; final consistency at `0x23054`. `0x22e30` reads `[x0+0x4d]` gate; `0x232e0` also reads `[x0+0x4d]`. **PRIOR/INFERRED:** how a client controls `[x0+0x4d]` is not resolved here.
- Fixed-copy service paths (previously `CHECK_MISSING`) are re-verified at instruction level:
  - `0x97bd0`: `0x97bf4 mov w2,#0x200; bl 0xaa060`.
  - `0x98c40` path: `0x98c68 add x1,x19,#0x130; mov x0,x20; mov w2,#0x200; bl 0xaa050`.
  - `0x98e10` path: `0x98e38 add x1,x19,#0x330; mov x0,x20; mov w2,#0x100; bl 0xaa050`.
  - Bounded receive path: `0x97164 cmp x8,#0x400; b.hi`; `0x973c4 cmp/csel/copy`.
- Receive thread: `0x9b4b0` reads into a stack buffer with `0x9b548 mov w6,#0x400`, calls parser vtable slot `+0x18` at `0x9b578`/`0x9b57c`. **No BL to any of the five PMs exists in the receive loop range `0x9b4b0..0x9b730`.**

### 4.2 HIPC descriptor receive/mapping path (evidenced portion)

```
client CMIF message -> PM (0x927a0/0x92ce0/0x93a30/0x94d70/0x95090; vtable-only entry)
  -> ctx->[0x00] 0x22b40 structural validation
  -> ctx->[0x10] 0x22e30 extract {ptr,len}; checks 0x22fac / 0x23038 / 0x23054
  -> handler (28 commands) -> service method copy (bounded or fixed 0x200/0x100)
wireless receive (separate): 0x9b4b0 -> stack buf (limit 0x400) -> parser slot +0x18 -> queue node
  (no static edge to PM/handlers; peer data -> client output via cmd 0x92ce0 0x608 is INFERRED/PRIOR)
```

**Unresolved:** kernel descriptor mapping/permission contract (package2 kernel section not decoded); whether a framework size guarantee covers the five fixed copies; whether peer payload from the receive queue reaches a client-visible output in the same instance (INFERRED only, PRIOR). No unsafe operation or consequence proven.

---

## 5. AREA 3 — PEER_WKC CALLBACK REGISTRATION, OWNERSHIP, CONCURRENCY, TEARDOWN

### 5.1 Verified facts (both cores)

| Item | core_3 | core_0 |
|---|---|---|
| NRO hash | `c4426f6f…` | `a1d7365f…` |
| `DT_FINI` / `DT_FINI_ARRAY` / `DT_FINI_ARRAYSZ` | `0x1550` / `0xc0010` / **0x0** | `0x23dd0` / `0x101010` / **0x0** |
| `DT_INIT_ARRAY` / `DT_INIT_ARRAYSZ` | `0xc0000` / `0x10` | `0x101000` / `0x10` |
| `wkcPasteboardCallbackSetPeer` | `0xe18c`, size `0x28` | `0x12490`, size `0x50` |
| `wkcFileCallbackSetPeer` | `0xad10`, `0x14` | `0xfcf0`, `0x14` |
| `wkcAudioCallbackSetPeer` | `0x8e24`, `0x14` | `0xd320`, `0x2c` |
| `wkcMediaPlayerCallbackSetPeer` | `0xb30c`, `0x14` | `0x10130`, `0x14` |
| `wkcThreadCallbackSetPeer` | `0x125e8`, `0x14` | `0x179d0`, `0x24` |
| `wkcFileCallbackGetPeer` | `0xad28`, `0xc` | `0xfd10`, `0xc` |

- Setter semantics re-verified: core_3 pasteboard setter `0xe18c` tests `cbz x0,0xe1a4`, then `0xe198 adr x0,#0x109670`, `0xe19c mov w2,#0x48`, `0xe1a0 b 0x19b90` (memcpy PLT); NULL path `0xe1a8 adr x0,#0x109670`, `0xe1ac mov w2,#0x48`, `0xe1b0 b 0x19b80` (memset PLT). Core_0 pasteboard `0x12490`: `adrp x8,#0x164000; add x8,x8,#0xe88` (table `0x164e88`), inline nine-pointer copy, NULL branch `0x12498 cbz x0,0x124c8` clears nine slots.
- Table destinations: core_3 pasteboard `0x109670` (`0x48`), file `0xf0e08` (`0x138`), media `0xf0f40` (`0x238`), audio `0xf0d18` (`0x40`), thread `0x112868` (`0x28`); core_0 pasteboard `0x164e88` (`0x48`), file `0x1546b0` (`0x100`), media `0x1547b8` (`0x1e0`), audio `0x1445c0` (`0x40`), thread `0x16e098` (`0x28`). These tables lie in BSS (outside the NRO file image for core_3 pasteboard at least), consistent with zero static initialization.
- No atomic/lock/barrier instruction exists inside the five table setter bodies (verified by opcode scan over exact symbol sizes).
- Table address reference scan (`find` of ADR/ADRP+ADD/LDR/STR to each table): core_3 references for pasteboard are `0xe07c`, `0xe198`, `0xe1a8` (dispatcher read plus setter copy/clear); file `0xad18`, `0xad24`; media `0xb314`, `0xb324`; audio `0x8e2c`, `0x8e3c`; thread `0x125ec`, `0x12c14`. Core_0 references are the analogous setter/getter pairs plus `0x17ba8`, `0x1a63c` for thread. No store site reaches a table outside its setter in the decoded references.
- WebKit bridge: `webkit_wkc` core_3 exported wrapper `0x1a9aa54 b 0x1aa4800` (PLT stub → GOT `0x20faa20` → imported `wkcPasteboardCallbackSetPeer`); zero direct `BL` to the wrapper in WebKit text. (PRIOR: same structure in core_0; not re-hashed in this pass.)

### 5.2 Ownership / caller / concurrency / teardown

- **Ownership:** callbacks are raw function pointers copied by value into process-global BSS tables. No owner field, refcount or generation counter. **VERIFIED.**
- **Teardown:** `DT_FINI_ARRAYSZ=0` in both cores; no unregister/clear export exists beyond calling the setter with NULL. Loader unload behavior and whether a module image can be unloaded while a table holds pointers into it: **UNKNOWN** (outside inspected artifacts).
- **Callers:** the only in-module code references to the setters are the setters/getters themselves; the wrapper is exported. The 44 host registration sites are **PRIOR** (`PHASE6_03`, re-listed in `PEER_WKC_CALLBACK_CALLERS.md` for pasteboard = none). No caller in `peer_wkc`/`webkit_wkc`. External registering component, init order, and call threading are **UNKNOWN**.
- **Concurrency:** no lock/atomic in setters or dispatchers; whether any host rewrites a table while another thread dispatches: **UNKNOWN**; no concrete reachable schedule is proven, therefore no race claim.

---

## 6. AREA 4 — USB HID REPORT-DESCRIPTOR PARSER IDENTIFICATION, BOUNDS, REACHABILITY

### 6.1 USB configuration-descriptor path (verified, separate from HID report descriptors)

- `usb` flat image build ID `1dbd3605…`. Prior independent review (`23.6_usb_host_descriptor_audit.md`, hash `d9bbfb68…`) matched.
- Verified parser `0x40690`:
  - `0x40690 subs x8,x2,#9; b.lo 0x4072c` (raw word verified).
  - `0x40698 ldrb w9,[x1]; cmp w9,#9; b.ne 0x4072c`; byte 1 must equal 2 (`0x406a4 ldrb w9,[x1,#1]; cmp w9,#2; b.ne 0x4072c`).
  - `0x406b0 ldrh w9,[x1,#2]; cmp x2,x9; b.ne 0x4072c` (wTotalLength == supplied length).
  - Nested loop: `0x406d4 cbz x8,0x40734`; `0x406dc cmp x8,#1; b.eq 0x4072c`; descriptor `bLength` at `0x406e4`, reject `<2`; `0x406f4 b.lo 0x40738` (bLength > remaining); interface descriptor requires `bLength==9` (`0x406f8 cmp w10,#9` / `b.eq` checks); endpoint descriptor length `>6` required (`0x4070c cmp w10,#6`).
  - Interface index `<8` at `0x40750`; descriptor byte 2 checked `<=7` at `0x407e0` (`cmp w16,#7; b.hi`).
  - Endpoint helper `0x478d0`: `ldrb w8,[x0]; cmp w8,#7; b.lo` (verified at `0x478d0`/`0x478d4`).
  - Completion path: `0x411d4` and `0x411e0` check first bytes `9` and `2`; `0x411fc` loads completion length `[x1+0x10]`; `0x4120c` calls `0x40690`; on success `0x412f8` obtains allocation `0x41308 bl 0x3140` sized from `w22>>1` and copies `x20` bytes at `0x4132c bl 0x61050` (`x2 = x20`).
- **Bound assessment:** configuration-descriptor parsing is length-bounded as described. Transfer completion length contract (controller-returned count vs `0x10000` request) is **NOT TESTED**.

### 6.2 HID report-descriptor parser search

- **Strings:** zero hits for `report descriptor`, `ReportDescriptor`, `report_desc` in both `usb` (text/rodata) and `hid`. `usb` has `UsbConfigDescriptor` at `0x69373` (xrefs include `0x412f8`, `0x41c88…`) and `ReportRing` at `0x699dd` (xrefs `0x3b01c`, `0x3badc`). `hid` has no report-descriptor string.
- **`usb 0x4e060` fixed-stride table scan:** iterates `0xd0` entries, stride `0x10`, base `[x19+0x130]`; reads `w8=[x20+0xc]`, checks bit 0 against `[x19+0x140]`, extracts `ubfx w8,w8,#0xa,#6`, compares `#0x22` (→ `0x4e0b0`), `#0x21` (→ `0x4e140`), `#0x20` (→ `0x4e280`). The `0x22` arm reads byte 3 of `[x20]` as an index and touches `[table+0x3f0]`; the `0x21` arm calls `0x4e580`, which validates `(byte-1)<=0x22` via a `0x23`-entry relative jump table at `0x7685c`/`0x4e5b4` returning error codes. **Assessment:** this is a fixed-stride record scan over a bounded table (`0xd0` entries), not a general variable-length HID report descriptor item parser; values `0x20/0x21/0x22` are consistent with class-descriptor numbers but do not prove HID report parsing. No direct `BL` caller and no 8-byte pointer reference to `0x4e060` were found → caller **UNKNOWN**.
- **HID sysmodule (`hid`) xcd USB-HID surface:** RTTI names present: `N2nn3xcd6detail13UsbHidManagerE` at `0x1ba2c9` (typeinfo name pointer at `0x21a088`, typeinfo `0x21a080`), `12UsbHidDriverE` at `0x1ba2e9` (ptr `0x21a0d0`), `14UsbHidAccessorE` at `0x1ba80a` (ptr `0x21a260`), `16BluetoothHidTaskE` at `0x1b9f8a`, `18BleHidAccessorImplE` at `0x1b9e4c`, `15NwcpHidAccessorE` at `0x1ba2a7`. Candidate vtables resolved at `0x21a050` (UsbHidManager methods `0x175f30`, `0x176000`, `0x176030`), `0x21a098` (UsbHidDriver methods `0x1536f0`, `0x177480`, `0x1774b0`), `0x21a1d8` (UsbHidAccessor). 32 `cmp` immediate `0x21/0x22` sites exist in HID text but none is tied to a descriptor-length loop; no report-descriptor item parser identified.
- **Conclusion:** the actual HID report-descriptor item parser is **NOT IDENTIFIED** in the examined `usb` and `hid` scope. Whether one exists inside `xcd`/`UsbHid*` code and how a device-supplied report descriptor reaches it remains **UNKNOWN**. This is a bounded negative result, not a proof of absence.

---

## 7. AREA 5 — BLUETOOTH BTM / DRIVER EXTERNAL INGRESS, PARSER, SCAN-STATE REACHABILITY

### 7.1 Verified facts

- `btm` flat image build ID `72fc67f6…`; `bluetooth` driver build ID `064521c8…`.
- **Event-name table (btm):** 17 NUL-terminated strings at `0x5f006..0x5f18d`; header at `0x5f18e`, signed 32-bit relative offsets at `0x5f194` with base `0x5f194`. Decoded entries (all verified):
  `Discovery Event` (`0x5f006`), `Connected Device Condition Event` (`0x5f016`), `Register Device Info Event` (`0x5f037`), `Awake Request Event` (`0x5f052`), `Radio Event` (`0x5f066`), `Gamepad Pairing Event` (`0x5f072`), `Connection Trigger Event` (`0x5f088`), `BLE Scan Event` (`0x5f0a1`), `BLE Connection Event` (`0x5f0b0`), `BLE Pairing Event` (`0x5f0c5`), `BLE Service Discovery Event` (`0x5f0d7`), `BLE MTU Update Event` (`0x5f0f3`), `BLE Connection Parametr Update Event` (`0x5f108`), `Paired Audio Device Info Event` (`0x5f12d`), `Audio Connection Event` (`0x5f14c`), `Connection Disallowed` (`0x5f163`), `Pairing Count Update` (`0x5f179`).
- The table header has a data pointer at `btm+0x781d8` → `0x5f18e`; no direct `ADRP+ADD` code xref to the table base or to any event string was found. Consumer function is **UNKNOWN**.
- BTM state-name strings present: `ble_scan` `0x5d29e`, `wlan_mode` `0x5d5ec`, `bluetooth_mode` `0x5d607`, `requested_wlan_mode` `0x5d653`, `btm:sys` `0x5d7d6`, `btm:u` `0x5d7de`, `btm:dbg` `0x5d7e4`. Presence of a state name is not proof that scanning is enabled.
- **Driver ingress thread:** string `BluetoothBcmHcisuThread` at `0x11a0b5`, xref at `0x4c874` inside thread-creation routine `0x4c790` (calls helper `0x49040` with name pointer, flags `w1=1`, stack base `x3=0x2ab000`, size `w4=0x4000`). Also creates `nn.bluetooth.UserialReader` (string `0x11a1d6`). Transport strings include `!BCM4356A3 UART 37.4 MHz wlbga_bu` (`0x11d60e`), `uart` (`0x1297d4`).
- **Parser search:** keyword count (`adv_data`, `ad_data`, `Advertising`, `advertisement`, `GATT`, `L2CAP`, `SDP`, `RFCOMM`) = **0** in `btm` and **0** in `bluetooth`. No AD structure parser, no GATT/L2CAP/SDP message parser anchor was found by name or by a proven call chain.

### 7.2 External ingress → parser (evidenced portions only)

```
[RF peer] --UNKNOWN--> [Broadcom BCM4356A3 controller FW] --UNKNOWN--> driver HCI/UART thread
   created at 0x4c790 / 0x4c874 (BluetoothBcmHcisuThread, entry arg 0x2ab000)
   --> HCI event framing/parse in thread body: NOT TRACED / UNKNOWN
   --> driver -> btm IPC/event delivery: NOT TRACED / UNKNOWN
   --> btm 17-entry event-name table (0x5f194) descriptor, consumer UNKNOWN
   --> BLE AD / pairing / profile parser: NOT IDENTIFIED
```

Scan/connection states that would enable the path (`ble_scan`, `bluetooth_mode`) exist as state names; conditions permitting external input to reach a parser are **UNKNOWN**. No over-the-air test was done → **NOT TESTED**.

---

## 8. BULK SCANNER RESULTS AND HOTSPOT INVENTORY

Scanners (`tools/phase10_03_scan.py`) scanned: NFC text `0..0xb6954`; LDN text `0..0xb1864` plus pointer scan over data; both Peer_WKC NROs whole file; USB text `0..0x68f54`; HID text `0..0x1a6400` (plus full-image string/pointer scans); BTM text `0..0x5c7a4`; Bluetooth text `0..0x117d44`. Raw output: `.pz_tmp/p10_03/scan_results.json`, findings `.pz_tmp/p10_03/findings.json` (11 rows).

| # | Area | Artifact | Offset | Function / site | Caller | Evidence | Status |
|---|---|---|---|---|---|---|---|
| 1 | 1-NFC | nfc.flat | `0x5c690` | tag semantic parser | `0x5deb4`, `0x5e988`, `0x60280` | `x4==0x21c` enforced; all 3 callers allocate `0x21c`; only one caller of `0x62bd0` (`0x5cabc`) | VERIFIED |
| 2 | 1-NFC | nfc.flat | `0x5ca8c–0x5cabc` | C1 selector | `0x5c690` | `and x4,x20,#0xfc` → x4=`0x2c`/`0x40`; window ends `x19+0x208` inside `0x21c`; prior `0x408` claim REFUTED | VERIFIED |
| 3 | 1-NFC | nfc.flat | `0x55f38/0x4c544/0x4e8b0/0x4e83c/0x5047c/0x45cac/0x50cfc/0xa0810` | MillauH request chain | `0x62bd0` → `0x55f38` | BL edges: `0x5603c→0x4c544`, `0x4c5c8→0x4e8b0`, `0x4e9b4→0x4e83c`, `0x4e880→0x5047c`, `0x504b8→0x45cac`, `0x504c8→0x50cfc`, `0x50d7c→0xa0810` | VERIFIED (final sink UNKNOWN) |
| 4 | 2-LP2P | ldn.flat | `0xe9d60` | request-context vtable | PM handlers | slots +0x00/+0x10 = `0x22b40`/`0x22e30`; descriptor checks `0x22fac`/`0x23038`/`0x23054` | VERIFIED (static) |
| 5 | 2-LP2P | ldn.flat | `0x97bf4`, `0x98c68`, `0x98e38`, `0x97164` | fixed copies / bounded receive | PM handlers | `mov w2,#0x200`/`#0x100` fixed copies; `cmp x8,#0x400`; receive thread `0x9b4b0`, buffer `0x400`, no PM call | VERIFIED (static) |
| 6 | 2-LP2P | ldn.flat | `0x927a0–0x95090` | 5 PMs, 28 handlers | factory vtables `0xf01e8`/`0xf0200` | zero direct BL/B to PMs; vtable-only entry | VERIFIED |
| 7 | 3-PEER | peer core_3/0 | `DT_FINI_ARRAYSZ` | `.fini` | loader | `0x0` both cores; setters copy `0x48/0x138/0x238/0x40/0x28`; no atomics/locks in five setters; tables in BSS | VERIFIED |
| 8 | 3-PEER | webkit_wkc core_3 | `0x1a9aa54` | `WKCWebKitSetPasteboardProcs` | exported wrapper | `b 0x1aa4800`; zero internal BL to wrapper | VERIFIED |
| 9 | 4-USB | usb.flat | `0x40690` | configuration descriptor parser | `0x4120c` | length ≥9, first desc 9/2, wTotalLength equality, nested bLength/rema checks, interface==9, endpoint>6, interface index<8 | VERIFIED |
| 10 | 4-USB/HID | usb.flat / hid.flat | `0x4e060` / xcd RTTI | table scan with 0x20/0x21/0x22 field; UsbHid* classes | none found / typeinfo refs | fixed-stride 0xd0-entry scan; no report-descriptor string; HID report item parser not identified | UNKNOWN |
| 11 | 5-BT | btm.flat / bluetooth.flat | `0x5f194` / `0x4c874` | event table / HCI thread creation | data ptr `0x781d8` / `0x49040` | 17 offsets decode to event names; `BluetoothBcmHcisuThread` created; no parser keywords; no scan-state proof | VERIFIED (surface), parser UNKNOWN |

**Hotspot totals:** 11 findings; 9 VERIFIED static, 2 UNKNOWN/limited negative (Area 4 parser identification, Area 5 event-table consumer is outside the finding row).

---

## 9. DEEP-READ INSTRUCTION EVIDENCE (selected raw disassembly)

All addresses below were re-decoded from freshly decompressed images in the second pass (§10).

**NFC**
```
0x5c6b0  cmp  x4, #0x21c
0x5c6b4  b.ne #0x5d190
0x5ca8c  sub  w8, w26, #0xf
0x5ca90  add  x25, x19, w8, uxtb #2
0x5caa0  and  x1, x20, #0xfc
0x5caac  and  x4, x20, #0xfc       ; word 0x927e1684 -> mask 0xfc
0x5cab8  mov  x3, x25
0x5cabc  bl   #0x62bd0
0x62c24  mov  w27, #0xa2
0x62c38  strb w27, [x29, #0x18]
0x62c40  ldr  w8, [x20, x24, lsl #2]
0x62c70  bl   #0x55f38
0x5eb54  ldrb w8, [x21, #0x5b]
0x5eb58  and  w9, w8, #0xfe
0x5eb5c  cmp  w9, #2
0x5eb60  b.ne #0x5ee14
```

**LP2P**
```
0x97bf4  mov  w2, #0x200
0x98c68  add  x1, x19, #0x130
0x98c70  mov  w2, #0x200
0x98e38  add  x1, x19, #0x330
0x98e40  mov  w2, #0x100
0x97164  cmp  x8, #0x400
0x9b548  mov  w6, #0x400
0x9b578  ldr  x8, [x8, #0x18]
0x9b57c  blr  x8
```

**Peer_WKC core_3 (NRO VA)**
```
0xe18c  mov  x1, x0
0xe190  cbz  x0, 0xe1a4
0xe198  adr  x0, 0x109670
0xe19c  mov  w2, #0x48
0xe1a0  b    0x19b90            ; memcpy PLT
0xe1a8  adr  x0, 0x109670
0xe1b0  b    0x19b80            ; memset PLT
```

**Peer_WKC core_0 (NRO VA)**
```
0x12490  adrp x8, 0x164000
0x12494  add  x8, x8, #0xe88     ; 0x164e88
0x12498  cbz  x0, 0x124c8
0x1249c  ldr  x9, [x0]
0x124a0  str  x9, [x8]
...
0x124c8  stp  xzr, xzr, [x8, #0x38]  ; NULL clears nine slots
```

**USB**
```
0x40690  subs x8, x2, #9
0x40694  b.lo 0x4072c
0x406b0  ldrh w9, [x1, #2]
0x406b8  b.ne 0x4072c
0x406d4  cbz  x8, 0x40734
0x406f8  cmp  w10, #9
0x4070c  cmp  w10, #6
0x478d0  ldrb w8, [x0]
0x478d4  cmp  w8, #7
0x4e110  cmp  w8, #0x22
0x4e118  cmp  w8, #0x21
0x4e120  cmp  w8, #0x20
```

**Bluetooth**
```
btm 0x5f194: 17 x s32 relative offsets; base 0x5f194; target = base + rel
  entry 7: rel -243 -> 0x5f0a1 "BLE Scan Event"
bluetooth 0x4c790: thread-creation routine; 0x4c874 references "BluetoothBcmHcisuThread"
  0x4c868..0x4c890: name/flags/stack/size args -> helper 0x49040
```

---

## 10. INDEPENDENT SECOND-PASS VERIFICATION

`tools/phase10_03_verify.py` re-decompresses each raw NSO0 from the firmware tree, recomputes every manifest hash, and re-decodes the cited words with hand-written bitfield decoders (no Capstone and no scanner JSON). Result: **151 PASS, 0 FAIL** (`.pz_tmp/p10_03/verify.log`, hash `06776d87…`). Checks included:

- All 28 artifact hashes/sizes in the manifest; six fresh flat-image hashes; both Peer_WKC NRO hashes; webkit/oss hashes; package2 plain hashes and the kernel-section hash `c8441eff…`; package2 `INI1` offset `0x8f200` equals `0x200 + 585,728`.
- NFC: `cmp x4,#0x21c`; `b.ne` target `0x5d190`; exactly three `BL` to `0x5c690`; four allocation immediates `0x21c`; unique `BL` to `0x62bd0`; `mov w27,#0xa2`; `strb w27,[x29,#0x18]`; `BL 0x55f38`; logical-immediate decode of `0x5caac`/`0x5caa0` = `0xfc`; corrected data window end `0x208 <= 0x21c` for all three selector values; all downstream `BL` edges; `0x5ead0` type mask `0xfe`; ST21NFCD entropy 7.9827.
- LP2P: five PM pointers; zero direct `BL`/`B` to any PM; six vtable slots; fixed-copy immediates; `cmp x8,#0x400` at `0x97164`; `mov w6,#0x400`; 28 handler entries in range; receive loop calls no PM.
- Peer_WKC: `DT_FINI_ARRAYSZ==0` both cores; setter symbol values/sizes; core_3 `adr` target `0x109670` twice; core_0 `adrp+add` target `0x164e88`; core_0 `cbz` target `0x124c8`; no atomic/barrier opcode in any of the five setter bodies; WebKit wrapper branch target and zero internal callers.
- USB/HID: configuration-parser checks (`0x40690`, `0x406b8` branch target `0x4072c`, `0x40750`, `0x406f8`, `0x406f4`, `0x4070c`, `0x478d4`); `0x40690` call from `0x4120c`; `UsbConfigDescriptor` xref `0x412f8`; `ReportRing` xrefs `0x3b01c`/`0x3badc`; zero `report descriptor`/`ReportDescriptor` strings; `0x4e060` has zero direct callers and zero 8-byte pointer references; HID RTTI string and typeinfo-name pointer checks; `0x4e110/0x4e118/0x4e120` constants.
- Bluetooth: all 17 table entries decode to the named strings; `0x781d8` points to `0x5f18e`; no code xref to table or `BLE Scan Event`; zero parser keywords both binaries; driver string bytes and xref `0x4c874`.
- Second-pass corrections applied during verification: three hand-decoder masks were fixed (MOVZ 32-bit, STRB unsigned-offset, CBZ 64-bit) and one address shifted (`0x98c70`, `0x97164`); the NFC C1 result is the corrected interpretation, not the prior report's.

A separate reviewer is the same agent re-running independent decoders against raw inputs; no second human reviewer was available. This is stated as a limit.

---

## 11. UNRESOLVED LINKS PER AREA

| Area | Unresolved link | Status |
|---|---|---|
| 1 | ST21NFCD controller framing/parser; RF tag → `0x623e0` bytes | UNKNOWN |
| 1 | Command `0xa2` semantics; whether `0x45cac`/`0x50cfc`→`0xa0810` reaches controller RAM, I2C or tag pages | UNKNOWN |
| 1 | Runtime value of `w11` (`0x60e80`) and `ctx[0x68]`; SF slot-30 numeric command ID/ACL | UNKNOWN |
| 2 | Kernel IPC descriptor mapping/permission guarantee (package2 kernel section not decoded) | UNKNOWN |
| 2 | Whether framework size guarantee covers five fixed-copy paths; client control of `[ctx+0x4d]` | UNKNOWN |
| 2 | Whether receive-queue data reaches client output `0x608` in same instance | INFERRED (PRIOR) |
| 3 | External component calling `WKCWebKitSetPasteboardProcs`; init/teardown order; thread affinity | UNKNOWN |
| 3 | Module unload/process-exit behavior; any concrete race schedule | UNKNOWN |
| 4 | Actual HID report-descriptor item parser location (if any) in `xcd`/`UsbHid*`; report data flow to gamepad mapping | UNKNOWN / NOT IDENTIFIED |
| 4 | Transfer completion-length invariant; live USB device behavior | NOT TESTED |
| 5 | HCI/UART receive loop body and controller→driver→BTM parser handoff | UNKNOWN / NOT TRACED |
| 5 | BLE AD/pairing/profile parser; scan/connection state gating; controller firmware identity | UNKNOWN / NOT TESTED |

---

## 12. GLOBAL SELF-REVIEW

| Area | Status | Basis |
|---|---|---|
| 1 — NFC/NFP RF provenance and C1 sink | **PARTIAL** | Host parser/bounds verified; prior C1 over-read REFUTED; RF/controller layer and final sink UNKNOWN. |
| 2 — LP2P HIPC descriptor receive/mapping | **PARTIAL** | Dispatch, vtable, descriptor extraction, fixed copies, receive thread verified; kernel mapping UNKNOWN. |
| 3 — Peer_WKC registration/lifetime/teardown | **PARTIAL** | Setters, BSS tables, `DT_FINI_ARRAYSZ=0`, no locks/atomics verified; external caller/threading/unload UNKNOWN. |
| 4 — USB HID report-descriptor parser | **PARTIAL** | Config parser verified; report-descriptor item parser NOT IDENTIFIED; `0x4e060` classified, caller UNKNOWN. |
| 5 — Bluetooth external ingress/parser/state | **PARTIAL** | Event table and HCI thread creation verified; no AD parser anchor, transport-to-parser chain and scan state UNKNOWN. |

**Unavailable artifacts / reports.** `PHASE9_03.md` and `phase7-reports/phase7-3-lp2p-fixed-copy-bounds-reachability/PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md` were not present locally and are **MISSING**. 23.5.0 comparison binaries for the five areas were not present/hashed in this pass → **MISSING**. `ST21NFCD_01_05_6811.bin` is present but opaque (not decoded). No standalone 23.6.0 kernel ELF; kernel section only in package2 plain (decoded only to hash). No `crls.pem` was relevant here.

**Unproven input sources.** NFC RF tag → ST21NFCD → host; LP2P wireless packet → IPC handler input; USB device report descriptor → HID parser; Bluetooth peer/controller → BTM parser; Peer_WKC external registration caller.

**Unresolved parsers.** ST21NFCD controller firmware (opaque); HID report-descriptor item parser (not identified); BLE advertising/profile parsers (not found); kernel HIPC descriptor mapper (not decoded).

**Untested runtime states.** All five areas: no console, emulator, over-the-air radio, pairing, live USB device, RF tag, or IPC runtime was tested. Heap adjacency/allocator state for NFC, actual kernel mapping for LP2P, thread scheduling for Peer_WKC, USB transfer completion counts, and Bluetooth scan/connection states are **NOT TESTED**.

**Verification confirmation.** Every SHA-256 in §2 was computed from the local files in this pass and recomputed by the independent verifier. Every cited offset/address/instruction was re-decoded from freshly decompressed raw inputs (151/151 PASS). The one prior arithmetic claim that failed independent recomputation (NFC C1) is explicitly corrected in this report.

**Safety confirmation.** No Nintendo binary was executed. No script from any prior report was executed as a binary; only the project's own Python verification scripts (`tools/phase10_03_*.py`) were run. No crafted payload was built or sent. No key material, token, credential, personal data or `prod.keys` content is included or exposed. Firmware was not updated and originals were not modified.

**Complete chain question.** **No** complete attacker-controlled input → reachable path → unsafe operation → security consequence chain was proven in any of the five areas. No vulnerability, exploit, memory corruption, out-of-bounds access, information disclosure, privilege escalation or jailbreak is claimed. The prior C1 NFC over-read anomaly is **refuted** by exact instruction decode.
