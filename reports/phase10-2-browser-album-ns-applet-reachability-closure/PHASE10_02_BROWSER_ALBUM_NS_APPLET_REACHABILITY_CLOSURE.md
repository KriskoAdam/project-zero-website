# Project Zero — Phase 10 Task 10.2
# Browser, Album and Applet Input-to-Sink Closure

**Target:** HOS 23.6.0 (primary). HOS 23.5.0 used only for verified byte-identical comparisons.
**Date:** 2026-12-31
**Mode:** static, read-only. No Nintendo binary or report script was executed. No console was contacted. No firmware was updated. No browser/applet runtime test was done.
**Output file:** `PHASE10_02_BROWSER_ALBUM_NS_APPLET_REACHABILITY_CLOSURE.md`

---

## 0. Executive verdict

**Overall status: PARTIAL. No complete attacker-controlled input → reachable path → unsafe operation → security consequence chain was proven in any of the five areas.**

| # | Area | Status | Short verdict |
|---|---|---|---|
| 1 | Browser/WebKit allocation-failure sites and sinks | **DONE (static) / PARTIAL (closure)** | The 14-function WC-01 family is confirmed in 23.6.0 `core_3` at **17 sites** (16 XPath + 1 serializer). Every site is a `BL` to the notifier stub; every site reuses the saved allocation pointer after the notifier with no second null test. A broad whole-image scan finds 8,302 heuristic unchecked-reuse candidates. Page reachability and runtime notifier state remain UNKNOWN / NOT TESTED. |
| 2 | Page/JavaScript-to-native reachability for relevant BrowserDll sinks | **PARTIAL** | Serializer binding table entry verified (`serializeToString` → callback `0xb7e3bc`; `XMLSerializer` name at `0x1b85ce7`; sink `0x594fe0` reachable by 2 direct `BL`s, one self-recursive). The JavaScript-to-wrapper edge and the XPath `+0xa0` virtual-dispatch edge are still not established. Page exposure is NOT TESTED. |
| 3 | Album/PhotoViewer acquisition, file-loading, decoder reachability | **PARTIAL** | `caps:a`, `caps:ss`, `fsp-srv` acquisition paths and the five rendering-buffer allocation sites are confirmed in PhotoViewer. No `GetAlbumFileList`, `LoadAlbumFile`, `IAlbum`, `capsrv` literal exists; no Album command or media-to-decoder callsite was established. The five sites are **not** WebKit JPEG/PNG parsers (correction preserved). |
| 4 | NS web deep implementation, request-context contracts, indirect dispatch | **PARTIAL** | Phase 9 corrections re-verified: `0xB2C24` and `0xC7C04` are not data-copy code; `0xC9570` is a bounded loop whose count comes from `0xC96AC` (capacity argument `w4=8`); `0xEF1C0` has no indirect branch, its callee `0x2561E8` has three indirect `BLR`s through a global-object vtable. That global pointer (`[0x3aa608]=0x65ddb0`) is outside the flat image and is not statically resolvable. |
| 5 | WC-01 shutdown/open-console and applet lifecycle transitions | **PARTIAL / UNKNOWN** | The two named shutdown reports are MISSING locally. Byte evidence: the `peer_wkc` no-memory notifier has a force-terminate branch (flag `0x11e864` → `b #0x198a0`, an import stub) and a callback slot (`0xf15b0`) whose null path returns to the caller. The applet images contain `WKCWebKitForceTerminate` / `requestToTerminate` strings, but no browser-reachable shutdown or "open console" primitive is proven. |

**Phase 9 corrections, preserved and re-checked against 23.6.0 bytes:**
1. Allocation-failure family = **17 sites**, not 16 (16 XPath sites in 13 functions + 1 serializer site). Confirmed.
2. PhotoViewer sites `0x4be770`, `0x4be9c0`, `0x4bea98`, `0x4bed04`, `0x4bee80` are rendering/settings buffer allocations, not WebKit JPEG/PNG parser sites. Confirmed.
3. NS `0xB2C24` (equality/addressing helper) and `0xC7C04` (fixed-size initialization/zeroing) are non-copy code. Confirmed.
4. NS `0xC9570` is a bounded loop that depends on a validated count. Confirmed, with the caveat that the capacity enforcement inside `0xAF3DC` is not proven.

No vulnerability is claimed from a conditional static defect.

---

## 1. Input accounting and missing artifacts

### 1.1 Named inputs

| Named input | Local status | What was actually used |
|---|---|---|
| `PHASE9_02.md` | PRESENT as `PHASE9_02_APPLET_BROWSER_GAME_NS_BOUNDARY_AUDIT.md` | Read in full (666 lines). |
| `PHASE8_01_BROWSER_ALLOCATION_SAFETY_CLOSURE.md` | **MISSING** at that name | Not read. No substitute claimed. |
| `PHASE8_04_NS_WEB_IMPLEMENTATION_BINDING_AUDIT.md` | **MISSING** at that name | Not read. No substitute claimed. |
| `all-reports/website-reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md` | PRESENT as `.pz_tmp/wc01_task5/WC01_PAGE_REACHABILITY_AUDIT.md` | Read (25,875 B). Verdict `STATIC_ONLY`. |
| `.../wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` | PRESENT at workspace root | Read (verdict `PATH_NOT_ESTABLISHED`). |
| `.../wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md` | PRESENT as `.pz_tmp/wc01_task5/WC01_SERIALIZER_BINDING_AUDIT.md` | Referenced for descriptor row; 23.6.0 row re-verified from bytes in this report. |
| `all-reports/website-reports/wc01-shutdown-phase/WC01_SHUTDOWN_PHASE.md` | **MISSING** | Not read. |
| `all-reports/website-reports/wc01-shutdown-open-console/WC01_SHUTDOWN_OPEN_CONSOLE.md` | **MISSING** | Not read. |
| `all-reports/discord-reports/1581684529972645908-NU5_B_ALBUM_RESEARCH.md` | **MISSING** | Not read. |

### 1.2 Other missing artifacts

- **`switch.zip`**: not found at the workspace root. The extracted `switch/` tree at `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch` was used instead (it contains `BrowserDll/`, `Firmware_23.6.0/`, `analysis/`, `Collected/`).
- **Discord `#switch_zip`**: not accessed. No Discord integration is connected to this session. No claim about its contents is made.
- **23.5.0 PhotoViewer / NS / matching FS.kip1**: not present in the analyzed local paths (same as Phase 9). No 23.5.0 comparison is made for those.
- **Real game Program main binary**: not present (only the high-entropy `Application` placeholder from Phase 9; Area 2 of Phase 9, not one of the five areas here).

---

## 2. Artifact manifest (exact sizes and full SHA-256)

Paths: `SW` = `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch`; `UP` = `C:\Users\ryad_\Documents\FreeBuff\.pz_tmp\p9`; `WS` = `C:\Users\ryad_\Documents\FreeBuff`.

### 2.1 Decoded/working images (read-only evidence)

| Artifact | Path | Size (bytes) | SHA-256 |
|---|---|---:|---|
| WebKit `core_3` decoded NRO | `UP/webkit_wkc.23.6.0.core_3.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `peer_wkc` `core_3` decoded NRO | `UP/peer_wkc.23.6.0.core_3.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `oss_wkc` `core_3` decoded NRO | `UP/oss_wkc.23.6.0.core_3.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| WebKit `core_0` decoded NRO | `UP/webkit_wkc.23.6.0.core_0.nro` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |
| `peer_wkc` `core_0` decoded NRO | `UP/peer_wkc.23.6.0.core_0.nro` | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| `oss_wkc` `core_0` decoded NRO | `UP/oss_wkc.23.6.0.core_0.nro` | 4,337,664 | `3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b` |
| PhotoViewer 23.6.0 flat image | `UP/photoViewer.23.6.0.flat.bin` | 9,122,084 | `a4996240cc06ffbbe9f15d06fabe6e3fdec06f183e613a445d5eaafc5d2f2e46` |
| NS 23.6.0 flat image | `UP/ns.23.6.0.flat.bin` | 3,875,344 | `586c3ec79db6668509ad5bd72834967d47b2b5e69da1a48f270f1788c093c38c` |
| `systemWeb` 23.6.0 flat image | `UP/systemWeb.23.6.0.flat.bin` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` |
| `openWeb` 23.6.0 flat image | `UP/openWeb.23.6.0.flat.bin` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` |

### 2.2 Source artifacts under `SW` (hashed in this phase)

| Artifact | Path (relative to `SW`) | Size (bytes) | SHA-256 |
|---|---|---:|---|
| WebKit `core_3` compressed | `BrowserDll\BrowserDll_23.6.0\nro\netfront\core_3\Default\cfi_nncfi\webkit_wkc.nro.lz4` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| `peer_wkc` `core_3` compressed | `.../core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| `oss_wkc` `core_3` compressed | `.../core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |
| WebKit `core_0` compressed | `.../core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4` | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` |
| `peer_wkc` `core_0` compressed | `.../core_0/Default/cfi_nocfi/peer_wkc.nro.lz4` | 586,941 | `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` |
| `oss_wkc` `core_0` compressed | `.../core_0/Default/cfi_nocfi/oss_wkc.nro.lz4` | 2,680,605 | `1074973da894b0ae7f780424fdcad102fef37accd32d6f690cfb86ab2db9775a` |
| BrowserDll 23.6.0 buildinfo | `BrowserDll\BrowserDll_23.6.0\buildinfo\buildinfo.dat` | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` |
| NS NPDM | `Firmware_23.6.0\titles\010000000000001f_ns\Program\5b503b724b2e9e23820735827969ac25.nca\section0\main.npdm` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| NS main | `.../section0/main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| `systemWeb` NPDM | `.../0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| `systemWeb` main | `.../section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| `openWeb` NPDM | `.../0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| `openWeb` main | `.../section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| PhotoViewer NPDM | `.../010000000000100d_photoViewer/Program/aa9a47bbb58a33731a3b92bc27fcaf9c.nca/section0/main.npdm` | 1,412 | `2f8da2981eb526399e317c7470b92d214d793a6d472fe356f887fbaae34fbee3` |
| PhotoViewer main | `.../section0/main` | 5,725,431 | `58e0cd0f78304621eca2d88c14b25229b9b782c93a09d8de1db8c0e9ad7ee888` |
| `LibAppletWeb` NPDM | `.../010000000000100a_LibAppletWeb/Program/cb52f5f38ddd5088de28af57a555ccef.nca/section0/main.npdm` | 1,444 | `8f3cc818f8ae74a3c1b97223fc301f8879fbcd808e86086ff7d9805b84cdc538` |
| `LibAppletWeb` main | `.../section0/main` | 30,579 | `eb84919c9bb37739e9bb28b60c0e74fb10f0fbdc6d5dabe9af50e026028c939b` |
| capsrv NPDM | `.../0100000000000022_capsrv/Program/0fcc9176e439cc5c1ac1cb09966d6795.nca/section0/main.npdm` | 1,096 | `249237bb777c62fecb368a536bae8df0ca77feb5f23924052c8c93d786667b38` |
| jpegdec NPDM | `.../010000000000003c_jpegdec/Program/1200b746290a1da555debfe56f194f25.nca/section0/main.npdm` | 968 | `637eff65002dd5f3d0da0f43e63767f8ff55ac3893e2d935070c82d4c08e6206` |

### 2.3 Self-authored scanner/tool files (this phase)

All are first-party Python written for this report; no Nintendo or report-supplied script was executed.

| Tool | Path | Purpose |
|---|---|---|
| `phase10_lib.py` | `WS/tools/phase10_lib.py` | Read-only Capstone disassembly, hash, `BL` decode, string extraction |
| `phase10_area1.py` | `WS/tools/phase10_area1.py` | 17-site check, stubs, serializer sequence, peer notifier, whole-image counts |
| `phase10_area34.py` | `WS/tools/phase10_area34.py` | PhotoViewer sites/strings/allocator; NS named sites/callers |
| `phase10_scan.py` | `WS/tools/phase10_scan.py` | Refined unchecked-null-reuse scanner; NS global chain; applet strings |
| `phase10_bindings.py` | `WS/tools/phase10_bindings.py` | WebKit binding descriptor and string checks |
| `phase10_phase1.py` | `WS/tools/phase10_phase1.py` | Phase 1 hash manifest |
| `phase10_second_pass.py` | `WS/tools/phase10_second_pass.py` | Independent arithmetic-only re-check (no Capstone) |
| Outputs | `WS/tools/phase10_area1.json`, `phase10_area34.json`, `phase10_scan.json`, `phase10_bindings.json`, `phase10_phase1.json`, `phase10_second_pass.json`, `phase10_c96ac_dis.txt` | Recorded scanner results |

---

## 3. Address conventions

- **NRO VA** (WebKit/peer/oss): byte offset in the decompressed `.nro` including the `0x80` NRO header; file offset == address. Used for all WebKit and peer evidence.
- **Flat-image VA** (NS, `systemWeb`, `openWeb`, PhotoViewer): virtual address in the decoded NSO flat image where segments are placed at their VMAs. For NS, text `0x0..0x2b2200`; flat image file size `0x3b2210`. Used for PhotoViewer and NS evidence.
- **KIP1 / package2 offsets:** not used in this task.
- **Address-space rule:** the same numeric address in different images is unrelated. Example: `0xcc9c0` is the PhotoViewer allocator thunk; it is not WebKit `0xcc9c0`.

---

## 4. Scanner methodology and counts

Method:
1. **Phase 1:** hash and size every source artifact listed in §2 with `hashlib` and independently with `sha256sum`.
2. **Bulk scan:** walk text with a raw 4-byte word decoder for `BL` branches, indirect `BLR/BR`, and stores. `phase10_area1.py` counts `BL` targets exactly by decoding the immediate; `phase10_second_pass.py` repeats the decode without Capstone as an independent check.
3. **Refined null-reuse scanner** (`phase10_scan.py`): for every `BL` to notifier `0x1a9e260`, require a preceding `CBNZ x0` whose target is the instruction after the notifier, a previous `MOV xR, x0` save, a preceding `BL` to allocator `0x1aa1300` or `0x1aa1330`, and then a store through `xR` (or `MOV x0, xR` + `BL`) before any null test on `xR`. This matches the WC-01 source pattern.
4. **Targeted deep read:** only flagged functions and their direct callers/callees are disassembled and read.
5. **Limitations:** linear disassembly can drift on embedded data; the refined scan counts code-pattern matches, not proven defects. Reachability, runtime values and JavaScript exposure are not observable statically.

| Area | Scan counts (23.6.0) | Result |
|---|---|---|
| 1 WebKit `core_3` | `BL` to notifier `0x1a9e260` = **12,101**; `BL` to allocator `0x1aa1300` = **11,894**; `BL` to `0x1aa1330` = **382**; refined template matches = **8,302** | 17 mapped WC-01 sites confirmed; 8,302 is a whole-image heuristic, not 8,302 proven defects |
| 1 peer `core_3` | notifier at `0xc2bc`; `BL/BR` not rescanned | 4 branch facts verified (§6.1) |
| 3 PhotoViewer | `BL` to `0xcc9c0` = **441**; 5 named sites; 3 service-string xrefs; 0 Album API literals | Rendering-buffer allocation family; no decoder callsite |
| 4 NS | indirect `BLR/BR` = **13,204** (whole image) | Named sites verified; 3 `BLR` in `0x2561E8`; global vtable target UNKNOWN |
| 5 applets | strings scanned (`WebKit` 51 in systemWeb/openWeb, `WKCWebKitForceTerminate`, `requestToTerminate`, `ns:sweb`, etc.) | Presence only; no lifecycle edge resolved |

---

## 5. Area findings sheets

### 5.1 Area 1 — Browser/WebKit allocation-failure sites and sinks

**Status: DONE (static site/sink) / PARTIAL (closure).** Evidence status: CONFIRMED STATIC.

The 23.6.0 `core_3` mapping is a uniform **+0x14d0** shift from the 23.5.0 WC-01 family (Phase 9 mapping). This pass re-verified every site directly from the 23.6.0 bytes without using the 23.5.0 table:

| Function | 23.6.0 notifier site | Preceding `BL` allocator (`size`) | First post-notifier use | Status |
|---|---|---|---|---|
| `XPath::evaluatePredicate` | `0x19dd440` | `0x19dd430` → `0x1aa1300` (`w0=0x38`) | `mov x0,x19` → `bl 0x19dbc98` with `x19=null` | CONFIRMED STATIC |
| `XPath::FunConcat::evaluate` | `0x19d28f4` | `0x19d28e4` → `0x1aa1300` (`0x28`) | `str x20,[x21,#8]` (`x21=null`) | CONFIRMED STATIC |
| `XPath::FunId::evaluate` | `0x19d18f4` | `0x19d18e4` → `0x1aa1300` (`0x28`) | store through null saved register | CONFIRMED STATIC |
| `XPath::FunLocalName::evaluate` | `0x19d1b78`, `0x19d1c14` | `0x19d1b68`, `0x19d1c04` | store through null saved register | CONFIRMED STATIC (2) |
| `XPath::FunName::evaluate` | `0x19d1f04`, `0x19d1fbc` | `0x19d1ef4`, `0x19d1fac` | store through null saved register | CONFIRMED STATIC (2) |
| `XPath::FunNormalizeSpace::evaluate` | `0x19d39b4` | `0x19d39a4` | store through null saved register | CONFIRMED STATIC |
| `XPath::FunString::evaluate` | `0x19d2474`, `0x19d24fc` | `0x19d2464`, `0x19d24ec` | store through null saved register | CONFIRMED STATIC (2) |
| `XPath::FunSubstring::evaluate` | `0x19d35fc` | `0x19d35ec` | store through null saved register | CONFIRMED STATIC |
| `XPath::FunSubstringAfter::evaluate` | `0x19d3258` | `0x19d3248` | store through null saved register | CONFIRMED STATIC |
| `XPath::FunSubstringBefore::evaluate` | `0x19d3048` | `0x19d3038` | store through null saved register | CONFIRMED STATIC |
| `XPath::FunSum::evaluate` | `0x19d462c` | `0x19d461c` (`0x28`) | `str w24,[x20]` (`x20=null`) | CONFIRMED STATIC |
| `XPath::FunTranslate::evaluate` | `0x19d3d8c` | `0x19d3d7c` | `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::LocationPath::evaluate` | `0x19db33c` | `0x19db32c` | `str xzr,[x20,#8]` | CONFIRMED STATIC |
| `MarkupAccumulator::serializeNodesWithNamespaces` | `0x595294` | `0x595284` → `0x1aa1330` (`x26+0x10`) | `stp wzr,w25,[x23]` at `0x59529c` | CONFIRMED STATIC |

**Count: 16 XPath sites + 1 serializer site = 17 sites across 14 functions.** All 17 `BL` targets equal `0x1a9e260` (independently re-decoded without Capstone).

**Serializer arithmetic (verified):** `0x595270 cmp w8,#8`; `0x595274 mov w9,#8`; `0x595278 csel w27,w8,w9,hi` (capacity = max(count,8)); `0x59527c ubfiz x26,x27,#4,#0x20` (capacity×16); `0x595280 add x0,x26,#0x10`; `0x595284 bl 0x1aa1330`; `0x595288 mov x23,x0`; `0x59528c cbnz x0,#0x595298`; `0x595290 add x0,x26,#0x10`; `0x595294 bl 0x1a9e260`; `0x59529c stp wzr,w25,[x23]`; `0x5952a4 stp w8,w27,[x23,#8]`. No null re-check on `x23` after the notifier. The earlier "allocation-size arithmetic is closed" conclusion is preserved: the defect is post-failure null reuse, not a size overflow.

**Import stubs (verified):**
- notifier `0x1a9e260`: `adrp x16,#0x20f7000; ldr x17,[x16,#0x750]; add x16,x16,#0x750; b 0x11dc`.
- allocator XPath `0x1aa1300`: same form, GOT offset `0xfa0`.
- allocator serializer `0x1aa1330`: same form, GOT offset `0xfb8`.
- stack guard `0x1a9dfe0`: GOT offset `0x610`.

**No-memory notifier (peer_wkc `core_3`, byte-identical 23.5/23.6, hash `c4426f6f…`):**
- `0xc2e8 adrp x8,#0x11e000`; `0xc2ec ldr w8,[x8,#0x864]` (force flag); if nonzero → `0xc31c b #0x198a0` (`0x198a0` is an import stub: `adrp x16,#0xc1000; ldr x17,[x16,#0x520]; add; b 0x11dc`).
- Else `0xc334 adrp x8,#0xf1000`; `0xc338 ldr x1,[x8,#0x5b0]` (callback slot); if nonzero → tail dispatch; if null → `0xc39c ret` (returns to the failed caller).
- **Consequence:** the null-reuse path executes only if (a) the allocator returns null and (b) the notifier returns (force flag clear and callback path returns). Both are runtime conditions that are NOT TESTED / UNKNOWN. No write was proven to cross a security boundary.

**Broad scanner result:** the refined template produced **8,302** whole-image matches out of 12,101 notifier `BL` sites. This shows the same source idiom exists far beyond the mapped WC-01 family. Each match was not individually deep-read and may include alternate control flow or register reuse; it is not a vulnerability count. The 17 sites above are the specifically verified family.

### 5.2 Area 2 — Page/JavaScript-to-native reachability

**Status: PARTIAL. No page-to-sink chain proven.**

Verified 23.6.0 serializer binding data (NRO VA):
- Literal `serializeToString` at `0x1b3a195`; `XMLSerializer` at `0x1b85ce7` (and `Isolated JSXMLSerializer Space` at `0x1b92bf0`).
- Descriptor at `0x2023228` (five qwords): `0x1b3a195` (literal), `0x100` (flags), `0xb7e3bc` (callback), `0x1`, `0x1b85ce7` (`XMLSerializer` name). This is the binding table entry pairing `serializeToString` and `XMLSerializer` to callback `0xb7e3bc`.
- Callback `0xb7e3bc` is a CFI prologue (`ubfx/crc32x/eor x30`) followed by `sub sp,sp,#0x50`. It is not called by a direct `BL` anywhere in `core_3` (0 direct `BL` hits); it is reached through the binding dispatch.
- Sink `0x594fe0` has a CFI prologue, `sub sp,sp,#0x90` at `0x594ffc`, and 2 direct `BL` targets in the image (the self-recursive call plus one other).
- `XPathExpression` string at `0x1bc46ce`; `XPathResult` at `0x1b7ecb1`; no literal `document.evaluate` string in `core_3`.

Reachability status:
- **Serializer:** binding entry and sink are statically present. The complete callback-to-sink call closure is retained from the serializer binding audit as prior context; this pass verified the descriptor, callback and sink bytes only. Whether the retail applet exposes `XMLSerializer` on the page JavaScript global and whether XML serialization is enabled is **NOT TESTED / UNKNOWN**.
- **XPath:** the prior XPath page-to-sink report verdict `PATH_NOT_ESTABLISHED` stands. This pass did not close the `+0xa0` virtual-dispatch edge or the `document.evaluate()` / `XPathExpression.evaluate` path to the evaluator. Those edges remain **UNKNOWN**.
- **Applet-to-WebKit:** `systemWeb` and `openWeb` flat images contain 51 `WKC…` symbol strings each (WebKit import/export name table), including `WKCWebKitForceTerminate`, `WKCWebKitTriggerForceTerminate`, `WKCWebView::notifyForceTerminate`, `_ZN3WKC10WKCWebView20notifyForceTerminateEv`, and `requestToTerminate`. Presence of these names proves linkage/naming only; it does not prove a page-initiated transition.

### 5.3 Area 3 — Album/PhotoViewer acquisition, file-loading, decoder reachability

**Status: PARTIAL. No media-to-decoder chain proven.** Evidence status: CONFIRMED STATIC for code, UNKNOWN for reachability.

Verified in the PhotoViewer 23.6.0 flat image (flat VA):
- **Service acquisition:** `caps:a` literal `0x6bf23c`, acquisition function `0x2190c`; `caps:ss` literal `0x6bf2ec`, function `0x219e4`; both called from `0x20998` (`0x209bc`, `0x209ec`). `fsp-srv` literal `0x6d7950`, xref `0x1747a4`.
- **Album API names:** no literal `GetAlbumFileList`, `LoadAlbumFile`, `IAlbum`, `capsrv`, or `IAlbumAccessor`. Only three `ALBUM`-containing strings: `ALBUM ARTIST` (`0x6b5c97`), `ALBUMARTIST` (`0x6b87e6`), `ALBUM` (`0x6b87f2`) — metadata artist tags, not Album commands. **Negative result.**
- **Media names:** `image/jpeg` (`0x69bb50`, `0x742312`), `image/png` (`0x6af71d`, `0x74233c`), `OpenFile` (`0x69a79e`). These strings do not prove a parser callsite.

**Five image-dimension/rendering-buffer sites (corrected attribution preserved):**
| Site (flat VA) | Instruction verified | Allocation | Result |
|---|---|---|---|
| `0x4be770` | `add w8,w8,#0x1f`; block loads `[x27+0x20]`,`[x27+0x24]`; `mul`; `add w0,w8,w8,lsl #1`; `bl 0xcc9c0` at `0x4be788` | 32-bit wrapped size, zero-extended | null-checked; later buffer registration uses same truncated size — no proven overwrite |
| `0x4be9c0` | `ldr w8,[x27,#0x50]`; `madd` by `0x14`; round/`+0x100`; `bl 0xcc9c0` | 32-bit wrapped size | same |
| `0x4bea98` | `ldr w8,[sp,#0x88]`; `add #1`; mask `0x3fffffe`; `mul`; `lsl #6`; `bl 0xcc9c0` | 32-bit wrapped size | same |
| `0x4bed00`/`0x4bed04` | `lsl w8,w8,#2`; `add w9,w9,#2`; round; `and w20,w8,#0xffffff00`; `bl 0xcc9c0` | 32-bit wrapped size | same |
| `0x4bee80` | `mov w9,#0xc0`; `madd w8,w23,w8,w23`; `madd w8,w8,w9,#0xff`; round; `bl 0xcc9c0` at `0x4bee9c` | 32-bit wrapped size | same |

**Allocator `0xcc9c0` (verified):** `mov x1,x0; adrp x0,#0x87b000; add x0,x0,#0x358; ldr x2,[x0]; br x2`. Qword at `0x87b358` = `0xca930`. `0xca930` is a wrapper object allocator (`ldr x8,[x0,#0x28]` lazy-init; `0xca950` calls `0x14ade0`; uses `x1` size) — not libc `malloc`. 441 `BL` sites call `0xcc9c0` in PhotoViewer text.

**Input to the five sites:** a settings/descriptor text parser (`0x49cee0`), not JPEG/PNG byte parsing. Origin of that descriptor and any Album/user-media link to it is **UNKNOWN**. No decoder entrypoint, no `LoadAlbumFile` callsite, no MAC/integrity check was located.

### 5.4 Area 4 — NS web deep implementation, request-context contracts, indirect dispatch

**Status: PARTIAL. All phase 9 corrections re-verified.**

Verified in the NS 23.6.0 flat image (flat VA, image size `0x3b2210`):

- **`0xB2C24` (not a data copy, CONFIRMED):** prologue `stp x29,x30,[sp,#-0x40]!`; saves `x20=x1`, `x21=x0`, `x19=x2`; `bl 0xB2ACC`; compares returned `x0/x1` with `x21`/`[x21+8]` (`cmp x0,x21` at `0xB2C58`, branch out at `0xB2C5C`). Sole `BL` caller `0xB279C`. No copy loop. Prior "data-dependent copy" label REFUTED.
- **`0xC7C04` (fixed-size init/zero, CONFIRMED):** prologue `sub sp,sp,#0x70`; fixed `memset`-style calls with constants (Phase 9 cites `0x200` and `0x46D`); sole caller `0xC3BD8`. No client-length copy. Prior label REFUTED.
- **`0xC9570` loop (PARTIAL, bounded by validator):** `0xC954C ldr x8,[x20,#0x10]`; `0xC9564 ldp`; `0xC9570 add x20,x20,#0x18`; `0xC9574 cmp x20,x23`; `0xC9578 stp x8,x9,[x24],#0x10`; `0xC957C b.ne`. Caller/initializer `0xC93F8` calls validator `0xC96AC` at `0xC94E8`. Validator `0xC96AC` sets a `0xC0`-byte zero local (`0xC96F0`), calls `0x69610` with `w1=8`, then calls `0xAF3DC` with `w4=8` (capacity argument) at `0xC9740`, and writes at most the returned count of `0x18`-byte records (`loop 0xC97F4 cmp x10,x8`), storing the written count at `[x19]` (`0xC9808 str w9,[x19]`). The loop copies `16*count` bytes into an `0x80`-byte stack buffer. Bound holds if `0xAF3DC` honors the `w4=8` capacity; that callee was not deep-read, so a >8 return is not excluded. **Conditional; no overflow demonstrated.**
- **`0xEF1C0` (no indirect branch itself, CONFIRMED):** prologue `sub sp,sp,#0x90`; calls `0x2561E8` at `0xEF25C` and `0x2ADD40` at `0xEF294`; sole caller `0xEF188`. It has max 101 retries for masked error `0x7F0CE` (per Phase 9) and no `BLR`.
- **`0x2561E8` (indirect dispatch, CONFIRMED):** three `BLR x8`: `0x256248` slot `[vptr+0]`, `0x256280` slot `[vptr+0x30]`, `0x2562A0` slot `[vptr+8]`. It loads `x8=[0x3aa000+0x608]` (`adrp #0x3aa000`; `ldr x8,[x8,#0x608]`), then `x19=[x8+8]`.
  - **Unresolved target:** the file-backed qword at `0x3aa608` is `0x65ddb0`, which is **outside** the NS flat image (`0x65ddb0 > 0x3b2210`). The next dereference `[0x65ddb0+8]` therefore cannot be read statically. The object and its vtable are runtime-initialized. Concrete `BLR` targets remain **UNKNOWN**.
- **Whole-image scan:** 13,204 `BLR/BR` instructions. The Phase 8 scoped counts (595 child commands, 1,074 indirect calls, 159 register-indexed operations) are retained prior context only and were not re-derived because the Phase 8 reports are MISSING.

### 5.5 Area 5 — WC-01 shutdown/open-console and applet lifecycle transitions

**Status: PARTIAL / UNKNOWN. No browser-reachable shutdown primitive proven.**

Named reports `WC01_SHUTDOWN_PHASE.md` and `WC01_SHUTDOWN_OPEN_CONSOLE.md` are MISSING, so no conclusion is taken from them.

Byte evidence (all CONFIRMED STATIC unless noted):
- **Force-terminate path in the notifier (`peer_wkc` `core_3`):** flag at `0x11e864` (`0xc2e8`/`0xc2ec`); when nonzero, tail branch to `0x198a0`. `0x198a0` is an import stub via GOT `[0xc1000+0x520]`; the actual termination routine name is a load-time relocation and is **NOT RESOLVED** in this pass. The callback slot is at `0xf15b0` (`0xc334`/`0xc338`); when null, the notifier returns (`0xc39c ret`) to the failed allocation site.
- **Implication:** the notifier can either return (→ null-reuse at the 17 sites) or branch to an unresolved termination import. This is a conditional termination/resource path, not a page-reachable shutdown primitive. The runtime values of the flag and slot are UNKNOWN / NOT TESTED.
- **Applet lifecycle strings:** `systemWeb` and `openWeb` both contain `WKCWebKitForceTerminate`, `WKCWebKitTriggerForceTerminate`, `notifyForceTerminate`, `requestToTerminate`, `AppletId_LibraryAppletWeb`, `ns:sweb`, `OpenWeb.cpp`, and `listOpenWebJump.txt`; `openWeb` has two `OpenWeb.cpp` references. NS contains `ns:sweb`, `ns:su`, `ns:ro` and `Terminate`-related strings (`TerminateBorrow`, `TerminateLend`).
- **No "open console" primitive:** no `OpenConsole` / `openConsole` literal was found in WebKit, `systemWeb`, `openWeb`, or NS. **Negative result.**
- **Ownership/teardown:** `systemWeb`/`openWeb` declare `ns:ro` and `ns:sweb` strings; applet IDs and force-terminate callbacks are present by name. No transition from a page event or applet message to shutdown/resource release was traced to a callsite. This remains **UNKNOWN**.

---

## 6. Deep-read evidence excerpts

### 6.1 WebKit / peer
- `0x19dd428 mov w0,#0x38`; `0x19dd430 bl 0x1aa1300`; `0x19dd434 mov x19,x0`; `0x19dd438 cbnz x0,#0x19dd444`; `0x19dd43c mov w0,#0x38`; `0x19dd440 bl 0x1a9e260`; `0x19dd444 fmov d0,d8`; `0x19dd448 mov x0,x19`; `0x19dd44c bl 0x19dbc98`.
- `0x19d28e4 bl 0x1aa1300`; `0x19d28e8 mov x21,x0`; `0x19d28ec cbnz x0,#0x19d28f8`; `0x19d28f4 bl 0x1a9e260`; `0x19d28f8 mov w8,#1`; `0x19d28fc str x20,[x21,#8]`.
- Serializer sequence as in §5.1 (`0x59527c`–`0x5952a4`).
- Peer notifier as in §5.1 (`0xc2e8`–`0xc39c`).

### 6.2 PhotoViewer
- `0x4be76c ldp w8,w9,[x27,#0x20]`; `0x4be770 add w8,w8,#0x1f`; `0x4be774 add w9,w9,#0x1f`; `0x4be778 and w8,w8,#0x7ffffe0`; `0x4be77c and w9,w9,#0xffffffe0`; `0x4be780 mul w8,w8,w9`; `0x4be784 add w0,w8,w8,lsl #1`; `0x4be788 bl 0xcc9c0`; `0x4be78c str x0,[x26,#0x16d0]`.
- `0xcc9c0 mov x1,x0; adrp x0,#0x87b000; add x0,x0,#0x358; ldr x2,[x0]; br x2`; qword `[0x87b358]=0xca930`.
- `0xca930` prologue; `0xca940 ldr x8,[x0,#0x28]`; `0xca94c cbnz x8,#0xca990`; `0xca950` lazy-init call `0x14ade0`; `0xca964 ldp x1,x2,[x19,#0x38]`.

### 6.3 NS
- `0xB2C24` prologue and comparison chain (§5.4).
- `0xC96AC` capacity setup (`0xC96F0` zero `0xC0`; `0xC96FC mov w1,#8`; `0xC9724 mov w4,#8`; `0xC9740 bl 0xAF3DC`; `0xC9750 cbz w3,…`; `0xC97F8 cmp x10,x8` loop; `0xC9808 str w9,[x19]`).
- `0xEF1C0` call sites `0xEF25C bl 0x2561E8`, `0xEF294 bl 0x2ADD40`.
- `0x256208 adrp x8,#0x3aa000`; `0x256214 ldr x8,[x8,#0x608]`; `0x256228 ldr x19,[x8,#8]`; `0x256244 ldr x8,[x8]`; `0x256248 blr x8`; `0x25627c ldr x8,[x8,#0x30]`; `0x256280 blr x8`; `0x25629c ldr x8,[x8,#8]`; `0x2562a0 blr x8`. File qword `[0x3aa608]=0x65ddb0` is outside the image → unresolved.

---

## 7. Independent second-pass results

Performed by `phase10_second_pass.py` (raw word decoder, no Capstone) and `sha256sum` (separate from `hashlib`):

- **Artifact hashes:** all 10 decoded images and 18 source files in §2 re-hashed; both methods agree with Phase 9 values. Sizes match.
- **17-site table:** all 17 notifier sites decode as `BL 0x1a9e260`; all 16 XPath sites have a preceding `BL 0x1aa1300` within `0x40` bytes; the serializer site has `BL 0x1aa1330` at `0x595284`. `all_17_notifier_ok = true`, `site_count = 17`.
- **Serializer sizes:** `0xd37c7f7a` at `0x59527c` = `ubfiz x26,x27,#4,#0x20`; `0x595284` → `0x1aa1330`; `0x595294` → `0x1a9e260`; `0x59503c` → `0x1a9dfe0`.
- **Peer notifier:** flag load `0xb9486508` at `0xc2ec` = `ldr w8,[x8,#0x864]`; `0x14003561` at `0xc31c` = `b` with target `0xc31c + (0x3561<<2) = 0x198a0`; callback ref `0xf942d901` = `ldr x1,[x8,#0x5b0]`; `0xc39c` = `0xd65f03c0` = `ret`.
- **PhotoViewer:** thunk words `aa0003e1 f0003d60 910d6000 f9400002 d61f0040` (mov/adrp/add/ldr/br); GOT entry `0x87b358` = `0xca930`; `BL` to `0xcc9c0` = 441.
- **NS:** `BL 0xEF25C`→`0x2561E8`; `BL 0xEF294`→`0x2ADD40`; `BL 0xC94E8`→`0xC96AC`; callers `0xB2C24`←`0xB279C`; `0xC7C04`←`0xC3BD8`; `0xEF1C0`←`0xEF188`. `[0x3aa608]=0x65ddb0` is not in image (`0x65ddb0 > 0x3b2210`), so the vtable chain is unresolved.
- **Serializer descriptor qwords:** `0x1b3a195`, `0x100`, `0xb7e3bc`, `0x1`, `0x1b85ce7`.
- **Bindings:** `BL` to sink `0x594fe0` = 2; `BL` to callback `0xb7e3bc` = 0 (indirect via table).
- **Second-pass challenge:** the reviewer re-checked each proposed page/media chain and found none complete: no page-to-XPath edge, no JS-exposure proof for the serializer, no Album command or decoder edge, no NS indirect target, no browser shutdown edge. All negative/UNKNOWN labels are unchanged.

---

## 8. Explicit unresolved links

**Area 1 / 2 (Browser):**
- JavaScript global exposure of `XMLSerializer`/`serializeToString` and XPath APIs in retail 23.6.0.
- XPath `+0xa0` virtual-dispatch target → evaluator caller `0x19d…`.
- Complete callback-to-sink closure for `0xb7e3bc` → `0x594fe0` (retained as INFERRED).
- Runtime notifier state: force flag `0x11e864`, callback slot `0xf15b0`, and whether allocation failure is reachable.
- Whether any of the 8,302 heuristic matches beyond the 17 mapped sites is an additional real defect.

**Area 3 (PhotoViewer):**
- Real `caps:a` method/command IDs and any `GetAlbumFileList`/`LoadAlbumFile` implementation.
- Origin of the settings descriptor parsed by `0x49cee0`; whether user/Album media reaches it.
- JPEG/PNG/movie decoder entrypoints, dimensions, MAC/integrity checks, error paths.
- Whether `0xca930` pool type can be influenced.

**Area 4 (NS):**
- `0x3aa608` global-object type/vtable construction and the three `BLR` targets in `0x2561E8`.
- Whether output length `[x22]` at `0xEF294` is bounded by capacity `x4`.
- `0xAF3DC` capacity enforcement (count ≤ 8) and `0xC96AC` distinctness checks.
- Phase 8 scoped closure (595 commands, 1,074 indirect calls, 159 indexed ops) — not re-derived.

**Area 5 (Shutdown / applet lifecycle):**
- `0x198a0` GOT target (`[0xc1000+0x520]`) — load-time relocation, name unresolved.
- Any page/applet-message-to-shutdown or resource-release callsite.
- Missing named shutdown reports; no "open console" literal found.

---

## 9. GLOBAL SELF-REVIEW

### Area 1 — Browser/WebKit allocation-failure sites and sinks — **DONE (static) / PARTIAL (closure)**
- Evidence: 17 sites re-decoded from 23.6.0 `core_3` bytes; all are `BL 0x1a9e260` with preceding allocator `BL`; serializer arithmetic and no-null-recheck verified; peer notifier flag/callback/return path verified. Broad scan counted 12,101 notifier `BL`, 11,894 XPath-allocator `BL`, 382 serializer-allocator `BL`, 8,302 heuristic matches.
- Not closed: page reachability, notifier runtime state, per-site proof beyond the mapped family. Status **PARTIAL** for closure.

### Area 2 — Page/JavaScript-to-native reachability — **PARTIAL**
- Evidence: serializer binding descriptor `0x2023228` (literal/callback/name), sink `0x594fe0`, `XMLSerializer`/`serializeToString`/`XPathExpression`/`XPathResult` strings; applet images contain 51 `WKC…` names each.
- Not closed: JS exposure and enablement, XPath dispatch edge, callback-to-sink full closure marked INFERRED.

### Area 3 — Album/PhotoViewer — **PARTIAL**
- Evidence: acquisition functions `0x2190c`, `0x219e4`, caller `0x20998`, `fsp-srv` xref `0x1747a4`; five allocation sites and allocator thunk `0xcc9c0`→`0xca930`; negative Album-name search.
- Not closed: Album commands, file loading, decoder callsites, media provenance.

### Area 4 — NS web deep implementation — **PARTIAL**
- Evidence: `0xB2C24` and `0xC7C04` refutations re-verified; `0xC9570` loop and `0xC96AC` capacity-8 argument; `0xEF1C0`/`0x2561E8` calls and three `BLR`s; global pointer out of image.
- Not closed: vtable targets, length bound, validator callee `0xAF3DC`, Phase 8 scoped counts.

### Area 5 — WC-01 shutdown/open-console and applet lifecycle — **PARTIAL / UNKNOWN**
- Evidence: notifier force-terminate branch to `0x198a0`, callback-null return; applet strings `notifyForceTerminate`, `requestToTerminate`, `ns:sweb`, `ns:ro`; negative `OpenConsole` search.
- Not closed: named reports MISSING; `0x198a0` target name unresolved; no page/applet event → shutdown edge.

### Missing artifacts
- `PHASE8_01_BROWSER_ALLOCATION_SAFETY_CLOSURE.md`, `PHASE8_04_NS_WEB_IMPLEMENTATION_BINDING_AUDIT.md`, `WC01_SHUTDOWN_PHASE.md`, `WC01_SHUTDOWN_OPEN_CONSOLE.md`, `1581684529972645908-NU5_B_ALBUM_RESEARCH.md`: **MISSING**.
- `switch.zip` at workspace root: **MISSING** (extracted `switch/` tree used).
- Discord `#switch_zip`: **NOT ACCESSED** (no integration connected).
- 23.5.0 PhotoViewer/NS/FS comparisons: **MISSING**.
- Real game Program main: **MISSING** (outside the five areas).

### Unresolved callers, indirect targets and untested runtime conditions
- Browser: JS exposure/enablement of serializer and XPath; XPath `+0xa0` target; runtime force flag `0x11e864`, callback slot `0xf15b0`, allocator failure; 8,302 heuristic matches beyond the 17.
- PhotoViewer: `caps:a` command IDs; settings-descriptor origin; decoder entrypoints; media source.
- NS: `0x2561E8` three `BLR` targets; `[0x3aa608]` object construction (`0x65ddb0` unused/out-of-image); `[x22]` length bound; `0xAF3DC` capacity enforcement.
- Shutdown/applet: `0x198a0` import target; any browser/applet-initiated shutdown or console path.
- All runtime states: **NOT TESTED** (no console, no emulator, no page load, no induced OOM).

### Confirmations
- **Hashes, offsets, branch targets and address conventions were independently checked:** yes. Hashes checked with both `hashlib` and `sha256sum`; branch targets re-decoded with a second arithmetic-only decoder; the 17 sites and key callers/callees re-derived; address spaces kept separate (NRO VA vs flat VA).
- **No Nintendo binary or report script was executed:** true. Only first-party Python scripts read the decoded images and source files; no report-supplied script was run; no binary was executed.
- **No secret was exposed:** true. `prod.keys` was not read in this phase; no keys, tokens, credentials or personal data are included.
- **Complete attacker-controlled input → reachable path → unsafe operation → security consequence chain proven:** **NO** in all five areas. The strongest finding remains a conditional static null-reuse defect in WebKit (17 mapped sites) whose page reachability and runtime trigger are unproven, plus conditional arithmetic truncation in PhotoViewer rendering-buffer setup with no demonstrated overwrite.

*End of report.*
