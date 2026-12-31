# Project Zero - Phase 9 Task 2
# Applet, Browser and Game-Service Input Boundary Audit

**Target:** HOS 23.6.0 (primary), HOS 23.5.0 (comparison only)  
**Date:** 2026-12-31  
**Mode:** static analysis only. No Nintendo binary was executed. No console was contacted. No firmware was updated.  
**Output file:** `PHASE9_02_APPLET_BROWSER_GAME_NS_BOUNDARY_AUDIT.md`

## 0. Executive verdict

**Overall status: PARTIAL.** No vulnerability is proven in any of the four areas. The audit found conditional static defects and several concrete corrections, but no area has a proven attacker-controlled input reaching an unsafe operation with a demonstrated security consequence.

| Area | Status | Short verdict |
|---|---|---|
| 1. Browser / WebKit | **PARTIAL** | The 14-function allocation-failure family is confirmed in 23.6.0 `core_3` at **17 sites** (16 XPath sites plus 1 serializer site), not 16. The serializer binding and all allocation/notifier/reuse sites are statically confirmed. Page reachability, retail JS exposure, notifier-return state, and any security consequence remain UNKNOWN / NOT TESTED. |
| 2. Game-title `fsp-srv` permissions | **PARTIAL** | All 76 extracted Program NPDMs were parsed; 54 declare `fsp-srv`. Only one non-system Program exists (`01008bb00013c000`, name `Application`), and its `main` is high-entropy, non-NSO/NRO data, so no game command builder or command ID could be recovered. Four 23.6.0 multi-title `package2` images were decrypted and their `FS.kip1` extracted and hashed, but no client-to-dispatch mapping is proven. |
| 3. Album / PhotoViewer | **PARTIAL** | PhotoViewer `010000000000100d` main and NPDM are verified; ACL includes `caps:a`, `caps:ss`, and `fsp-srv`. Actual acquisition wrappers exist, but no `GetAlbumFileList`, `LoadAlbumFile`, Album RTTI, or decoder callsite was established. The five "image-dimension" sites are in PhotoViewer rendering/settings code, not WebKit and not a JPEG/PNG parser. Media-to-decoder reachability is UNKNOWN. |
| 4. NS web deep implementation | **PARTIAL** | NS 23.6.0 main/NPDM and client images are verified. The four named NS sites were disassembled. Two previously "unresolved data-copy" sites (`0xB2C24`, `0xC7C04`) resolve to non-copy code; `0xC9570` is a bounded loop dependent on a validated count; `0xEF1C0` calls a helper with an indirect global-object vtable dispatch one level deeper. The full Phase 8 binding closure, request-context vtable contract, and per-command indirect targets are not independently re-proven. |

**Key corrections at a glance**

1. The five addresses `0x4be770`, `0x4be9c0`, `0x4bea98`, `0x4bed04`, `0x4bee80` and `0xcc9c0` do **not** resolve to the WebKit image. They resolve to the **PhotoViewer 23.6.0 flat image**. They are rendering-buffer/allocation sites fed by a settings object, not by JPEG/PNG parser bytes.
2. The prior "14 functions / 16 allocation-failure sites" count is short by one if it is meant to cover all 14 named functions. The verified 23.6.0 count is **17 sites**: 16 in 13 XPath functions plus 1 in `MarkupAccumulator::serializeNodesWithNamespaces`.
3. `0xcc9c0` in PhotoViewer is a thunk to `0xca930`, a custom pool allocator wrapper, not libc `malloc` and not the WebKit code at the same numeric address in another image.
4. `0xB2C24` and `0xC7C04` in NS are not supported as "unresolved data-dependent copy" sites: the bytes show an equality/addressing helper and a fixed-size initialization/zeroing routine respectively.
5. Presence of `caps:a`, `image/jpeg`, `image/png`, or `OpenFile` strings in PhotoViewer is not evidence that an Album file-list/load command or user-supplied image reaches a decoder.

---

## 1. Scope, rules, path and address conventions

### 1.1 Paths used in this report

- Firmware root: `C:/Users/ryad_/Documents/Switch firmware 23.6.0/switch/switch` (abbreviated `SW`).
- Working/decoded artifacts: `C:/Users/ryad_/Documents/FreeBuff/.pz_tmp/p9` (abbreviated `UP`).
- Workspace root: `C:/Users/ryad_/Documents/FreeBuff` (abbreviated `WS`).
- Title root for NPDM tables: `SW/Firmware_23.6.0/titles/`. A table path such as `0100000000000008_boot2.ProdBoot/Program/.../section0/main.npdm` means `SW/Firmware_23.6.0/titles/<that path>`.

### 1.2 Address conventions

- **NRO VA:** virtual address in the decompressed NRO, where file offset equals VA and the `0x80` NRO header is included. Used for `webkit_wkc`, `peer_wkc`, `oss_wkc`.
- **Flat-image VA:** virtual address in the decoded flat NSO image; file offset equals VA. Used for `ns`, `systemWeb`, `openWeb`, `photoViewer`. This was produced by placing NSO segments at their segment VMAs. For NS, text is `0x0..0x2b2200`, rodata VMA `0x2b3000`, rwdata VMA `0x386000`.
- **KIP1 offset:** offset inside the extracted `FS.kip1` file, over its compressed KIP1 sections. No FS instruction-level dispatch audit was done, so KIP1 code addresses are not used.
- **Package2 offset:** offset in the decrypted `package2` file; `INI1` was found at offset `0x8f000` in the decrypted section buffer for all four 23.6.0 `SystemData` images.
- **ELF VMA:** not used as a primary convention. Where prior reports used ELF VMA, the relationship `NRO VA = ELF VMA + 0x80` is stated.

### 1.3 Evidence labels

- **CONFIRMED STATIC:** directly observed in the named artifact bytes at the cited address.
- **INFERRED:** supported by structure/bytes but not proven by a direct construction or runtime observation.
- **UNKNOWN:** the required link or value is not established.
- **MISSING:** the required target artifact or report is unavailable.
- **NOT TESTED:** runtime behavior was not observed.
- **REFUTED:** a prior characterization is contradicted by the bytes inspected.

---

## 2. Input accounting and missing named reports

The exact named report files in the task were searched in the local workspace and firmware tree. Most were **not present at the exact named paths**. The local substitutes below were read and are used with their own hashes and limitations. No absent report is claimed to have been read.

| Named report in task | Local status | Local substitute actually used |
|---|---|---|
| `phase8-current-set/PHASE8_01_BROWSER_ALLOCATION_SAFETY_CLOSURE.md` | **MISSING** at named path | `.pz_tmp/wc01_task5/WC01_PAGE_REACHABILITY_AUDIT.md` and `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` (plus TSV in `Collected/08_Current_Codex_Research_Artifacts/reports/task2_4/`). |
| `all-reports/website-reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md` | **MISSING** at named path | `WS/.pz_tmp/wc01_task5/WC01_PAGE_REACHABILITY_AUDIT.md`, 25,875 B, SHA-256 `2516b70ba57c08db83f6fc12f3f676ba77895d5ae308f0ebaf9ba4d9b5981843`. |
| `all-reports/website-reports/wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md` | **MISSING** at named path | `WS/.pz_tmp/wc01_task5/WC01_SERIALIZER_BINDING_AUDIT.md`, 54,137 B, SHA-256 `f1a8fa3a869ee9bb8c9a3ad008100b1dc102cba056a000e279eb57afd3343f63`. |
| `.../wc01-serializer-runtime-context-verification/WC01_SERIALIZER_RUNTIME_CONTEXT_VERIFICATION.md` | **MISSING** at named path | No exact substitute read. Runtime context remains NOT TESTED. |
| `.../wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` | **MISSING** at named path | `WS/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md`, 50,941 B, SHA-256 `83296649cecd014d26592a775a5dde3963fc29a8cbd50882597e3a86e4ce6c6c`; verdict `PATH_NOT_ESTABLISHED`. |
| `all-reports/research-repo/reports/2026-12-13-independent-review/23.6_static_surface_triage.md` | **MISSING** at named path | `WS/.pz_tmp/mariko/reports/2026-12-13-independent-review/23.6_static_surface_triage.md`, 9,558 B, SHA-256 `d873d19de79d00ac864b2c2f5e856474e9a5e4470782a73ebd266b35eb805e3d`. This substitute does **not** contain the five image-dimension addresses. |
| `all-reports/research-repo/RESEARCH_SUMMARY.md` and Discord report files | **MISSING** at named paths | Related repository copies exist under `SW/Collected/07_ProjectZero_Git_Repository/` and `SW/Collected/08_Current_Codex_Research_Artifacts/`; used only as context, not as proof for 23.6.0 bytes. |
| Area 2 IPC reports (`IPC_COMMAND_AUTH_MAPPING`, `IPC_DISPATCH_AUTH_BOUNDARIES`, `IPC_CLIENT_CALLSITE_SURVEY`, `FSP_SRV_THREE_PATH_HANDLER_AUDIT`, `PHASE7_FSP_SRV_DISPATCH_DECODE`, `PHASE7_01_...`, `TASK4_REPORT`) | **MISSING** at named paths | Local partial equivalents under `WS/.pz_tmp/ai3_inputs/` and `WS/.pz_tmp/task9_inputs/` were available as context only; none was treated as a 23.6.0 command-level proof. |
| Area 3 `NU5_B_ALBUM_RESEARCH.md`, `NU5_HYPOTHESES_COMBINED_COMPARISON.md` | **MISSING** at named paths | No exact substitute read; Album conclusions rest on the 23.6.0 PhotoViewer bytes in this report. |
| Area 4 `PHASE8_04_NS_WEB_IMPLEMENTATION_BINDING_AUDIT.md`, `PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md`, CMIF/server-dispatch reports | **MISSING** at named paths | Local partial context in `WS/.pz_tmp/ai3_inputs/server_dispatch_v3.md` and `WS/.pz_tmp/task9_inputs/`; the 595-child-command closure is retained as a prior corpus claim, not independently re-derived here. |

**Consequence:** the report does not claim to have read the absent Phase 8/Phase 7/Area 2/Area 3 reports. Where a prior claim is repeated, it is marked as retained prior context. All new address/instruction claims below were checked against the local 23.6.0 bytes.

---

## 3. Artifact manifest (exact sizes and full SHA-256)

Paths in this table are exact local paths. `UP` files are decoded working copies created by the Phase 9 helpers; the original firmware tree was not modified. All SHA-256 values are full 64-hex strings.

| Artifact | Path | Size (bytes) | SHA-256 |
|---|---|---:|---|
| WebKit `core_3` 23.6.0 compressed | `SW/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| WebKit `core_3` 23.6.0 decoded NRO | `UP/webkit_wkc.23.6.0.core_3.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `peer_wkc` `core_3` 23.6.0 compressed | `SW/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| `peer_wkc` `core_3` 23.6.0 decoded NRO | `UP/peer_wkc.23.6.0.core_3.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `oss_wkc` `core_3` 23.6.0 compressed | `SW/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |
| `oss_wkc` `core_3` 23.6.0 decoded NRO | `UP/oss_wkc.23.6.0.core_3.nro` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| WebKit `core_0` 23.6.0 compressed | `SW/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4` | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` |
| WebKit `core_0` 23.6.0 decoded NRO | `UP/webkit_wkc.23.6.0.core_0.nro` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |
| `peer_wkc` `core_0` 23.6.0 compressed/decoded | `.../core_0/.../peer_wkc.nro.lz4` / `UP/peer_wkc.23.6.0.core_0.nro` | 586,941 / 1,064,960 | `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` / `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| `oss_wkc` `core_0` 23.6.0 compressed/decoded | `.../core_0/.../oss_wkc.nro.lz4` / `UP/oss_wkc.23.6.0.core_0.nro` | 2,680,605 / 4,337,664 | `1074973da894b0ae7f780424fdcad102fef37accd32d6f690cfb86ab2db9775a` / `3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b` |
| NS 23.6.0 NPDM | `SW/Firmware_23.6.0/titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main.npdm` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| NS 23.6.0 main NSO (compressed NSO bytes) | `SW/Firmware_23.6.0/titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| NS 23.6.0 flat image | `UP/ns.23.6.0.flat.bin` | 3,875,344 | `586c3ec79db6668509ad5bd72834967d47b2b5e69da1a48f270f1788c093c38c` |
| `systemWeb` 23.6.0 NPDM | `SW/Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| `systemWeb` 23.6.0 main | `SW/Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| `systemWeb` 23.6.0 flat image | `UP/systemWeb.23.6.0.flat.bin` | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` |
| `openWeb` 23.6.0 NPDM | `SW/Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| `openWeb` 23.6.0 main | `SW/Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| `openWeb` 23.6.0 flat image | `UP/openWeb.23.6.0.flat.bin` | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` |
| PhotoViewer 23.6.0 NPDM | `SW/Firmware_23.6.0/titles/010000000000100d_photoViewer/Program/aa9a47bbb58a33731a3b92bc27fcaf9c.nca/section0/main.npdm` | 1,412 | `2f8da2981eb526399e317c7470b92d214d793a6d472fe356f887fbaae34fbee3` |
| PhotoViewer 23.6.0 main | `SW/Firmware_23.6.0/titles/010000000000100d_photoViewer/Program/aa9a47bbb58a33731a3b92bc27fcaf9c.nca/section0/main` | 5,725,431 | `58e0cd0f78304621eca2d88c14b25229b9b782c93a09d8de1db8c0e9ad7ee888` |
| PhotoViewer 23.6.0 flat image | `UP/photoViewer.23.6.0.flat.bin` | 9,122,084 | `a4996240cc06ffbbe9f15d06fabe6e3fdec06f183e613a445d5eaafc5d2f2e46` |
| `LibAppletWeb` 23.6.0 NPDM / main | `SW/Firmware_23.6.0/titles/010000000000100a_LibAppletWeb/.../section0/main.npdm` / `main` | 1,444 / 30,579 | `8f3cc818f8ae74a3c1b97223fc301f8879fbcd808e86086ff7d9805b84cdc538` / `eb84919c9bb37739e9bb28b60c0e74fb10f0fbdc6d5dabe9af50e026028c939b` |
| Game Program `Application` NPDM | `SW/Firmware_23.6.0/titles/01008bb00013c000_Application/Program/84e3c723c13a36002a7c5192af9886b0.nca/section0/main.npdm` | 1,444 | `97027befbbbbdaf23710a47d2288819861066e733f4b808633c05190c22824a9` |
| Game Program `Application` main | `SW/Firmware_23.6.0/titles/01008bb00013c000_Application/Program/84e3c723c13a36002a7c5192af9886b0.nca/section0/main` | 201,088 | `b9b7d1d01b43b6386cce86f3d90993ac936123da03a97bfc8ffd565fcc01f447` |
| 23.6.0 `SystemData` package2 `0819` encrypted source | `SW/Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2` | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` |
| 23.6.0 `SystemData` package2 `081a` encrypted source | `SW/Firmware_23.6.0/titles/010000000000081a/Data/777b3d9cbae5afedae02ffa3ffe2753b.nca/section0/nx/package2` | 3,719,680 | `505f2dfcd429ecc41199bbe4e30096dd296785cab52c09df8a5a7ae83e2eda1e` |
| 23.6.0 `SystemData` package2 `081b` encrypted source | `SW/Firmware_23.6.0/titles/010000000000081b/Data/6066969ccf80a9200910b6f0dfedaa92.nca/section0/nx/package2` | 2,925,056 | `7fb9d86374c59f583c0862a2fcf4a083b7fab6f1b70afdfecb7aa19bc29d6968` |
| 23.6.0 `SystemData` package2 `081c` encrypted source | `SW/Firmware_23.6.0/titles/010000000000081c/Data/24e2c7a0577cb7e8adec925e9de63bdf.nca/section0/nx/package2` | 3,756,544 | `f9160a32b549f9bcbf056e0742ba5d75fd9686950aa2b35224cd36baa1eff98c` |
| Extracted FS.kip1 from package2 `0819` | `UP/pkg2/0100000000000819.FS.kip1` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| Extracted FS.kip1 from package2 `081a` | `UP/pkg2/010000000000081a.FS.kip1` | 1,376,580 | `7f166d8fe7df00d2903c327deaf9210dabd990efe70e82c7354b22e783e9f70c` |
| Extracted FS.kip1 from package2 `081b` | `UP/pkg2/010000000000081b.FS.kip1` | 1,418,056 | `18a5c20aca04ad0c9bc539088317da48c350fe2226c9c1cbe76983165b9122ec` |
| Extracted FS.kip1 from package2 `081c` | `UP/pkg2/010000000000081c.FS.kip1` | 1,414,988 | `329b3648543314446d542584f5a4cf800bb731c02ee22066d61f8d297c7d98b4` |

### 3.1 23.5.0 comparison artifacts (comparison only)

| Artifact | Path / identity | Size (bytes) | SHA-256 |
|---|---|---:|---|
| WebKit `core_3` 23.5.0 compressed | `SW/BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,406,094 | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` |
| WebKit `core_3` 23.5.0 decoded | `SW/analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `peer_wkc` / `oss_wkc` 23.5.0 compressed | same paths under `BrowserDll_23.5.0` | 401,810 / 5,154,969 | `794974db...b080` / `513bae54...a2fb7` (byte-identical to 23.6.0) |
| `peer_wkc` / `oss_wkc` `core_3` 23.5.0 decoded | `.../23.5.0/.../peer_wkc.nro` / `oss_wkc.nro` | 798,720 / 8,634,368 | `c4426f6f...e8a` / `59ce5118...a9a9` (identical to 23.6.0) |
| `systemWeb` 23.5.0 main / NPDM | `SW/analysis/certificate_analysis/applet_binaries/23.5.0/systemWeb/exefs/main` / `main.npdm` | 7,016,662 / 1,552 | `87bf722fabfeb581c2758178197b3a1fd1f3929d75a11471f1bbff342836b7d2` / `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| `openWeb` 23.5.0 main / NPDM | `SW/analysis/certificate_analysis/applet_binaries/23.5.0/openWeb/exefs/main` / `main.npdm` | 7,004,413 / 1,456 | `bf9473a15bd085db73b7e83c7eccd8088cf9924bbde6a76f99618871ad956fa7` / `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |

No 23.5.0 PhotoViewer, NS, or matching FS.kip1 artifact was located in the analyzed local paths, so those are **not compared**.

### 3.2 Scanner and helper files (self-authored; reviewed before use)

| Tool | Path | Size | SHA-256 |
|---|---|---:|---|
| Common SHA/NPDM/NSO/NRO helpers | `WS/tools/phase9_common.py` | 5,204 | `d2a6b20109d081d5f1e0a4a1cf0bbf08291599ef064e0426c8aff2df5af9ecb1` |
| Inventory/hash/decode script | `WS/tools/phase9_inventory.py` | 4,416 | `34e23fda5e5038ea1dbcd9e4dd806afd1d1e91d4fca6318f2e00df1b88bfb642` |
| Focused disassembler | `WS/tools/phase9_disasm.py` | 2,517 | `b416b6e2d3b061b72cfcfb9bda3a75ab3f0aa7a65f49f45a9c94c686e28c383c` |
| ADRP+ADD literal-xref scanner | `WS/tools/phase9_xrefs.py` | 1,964 | `e632f8b1fec1a9c65beb501c5849a01b0b99c24b8f217b865137ce3b76fbe4a6` |
| Package2/INI1/FS.kip1 extractor | `WS/tools/phase9_pkg2.py` | 4,100 | `7abafd138107fe5dc82058e4ec290164ab2a2086fd31f11be8c53d2fdf4e0058` |
| Whole-image hotspot scanner | `WS/tools/phase9_scan.py` | 2,931 | `93010fe8740c79381a1b919264706ba3f4d9304d3289b8fdd77c1ed1fa166d54` |
| Scanner output | `UP/scanner_counts.json` | 3,126 | `1306e85b8c2433e88a569f110e41e90b9e2832b6b6a7107047ad76884b18700f` |

All tools are first-party Python scripts written for this task; no untrusted repository script was executed. `prod.keys` was read only to derive package2 keys in memory; no key value is included in this report.

---

## 4. Area 1 - Browser / WebKit findings sheet

### 4.1 Verified 23.6.0 WebKit images and build identity

- `webkit_wkc` `core_3` 23.6.0: compressed 16,411,829 B, SHA-256 `95b7ef...ab79a`; decoded NRO 34,689,024 B, SHA-256 `40cd225a...a40f3`.
- `peer_wkc` `core_3` 23.6.0: decoded 798,720 B, SHA-256 `c4426f6f...8e8a`; byte-identical to the 23.5.0 decoded peer image.
- `oss_wkc` `core_3` 23.6.0: decoded 8,634,368 B, SHA-256 `59ce5118...a9a9`; byte-identical to the 23.5.0 decoded oss image.
- `core_3` and `core_0` are separate builds. 23.6.0 `core_0` hashes match 23.5.0 `core_0` bytes (see table); no finding from `core_3` is transferred to `core_0`.
- NS build ID at `ns` NSO is `b7768a13bdc0c3c2dcd257379f02a3b45da53ca2000000000000000000000000`; `systemWeb` build ID `e757e07673f4860eb57eb1ad154e9020a8520a08000000000000000000000000`; `openWeb` build ID `41a9b91dedc94db13b33355c494297d9f752e1ec000000000000000000000000`; PhotoViewer build ID `3f4277a38df90d4bed3a77b5d46502afb4b1b153000000000000000000000000` (these IDs are recorded from the decoded NSO headers).

### 4.2 Reconciliation of the 14-function family and 17 sites in 23.6.0

The 23.5.0 TSV in `SW/Collected/08_Current_Codex_Research_Artifacts/reports/task2_4/TASK2_4_FINAL_WC01_FUNCTION_VALIDATION.tsv` lists 14 functions. Its `notifier_call` column contains 16 XPath sites plus 1 serializer site. The 23.6.0 bytes were mapped independently as follows:

- Method: for every 23.5.0 XPath notifier-site 36-byte instruction window (`notifier-0x10 .. notifier+0x14`), search the 23.6.0 `core_3` image for an exact byte match. All 16 XPath windows matched uniquely, each shifted by a uniform **+0x14d0**. The mapped windows include allocation call, save of result, `cbnz` success bypass, size setup, notifier call, and the first post-notifier instruction(s).
- For each mapped 23.6.0 site, disassembly confirms: allocation result is saved in a register; `cbnz` skips the notifier only on non-null; on null the code calls `bl 0x1a9e260`; after that call it writes through the saved pointer with **no second null check**.
- Allocator/notifier in 23.6.0: `0x1aa1300` (the `wkcHeapMallocPeer`-equivalent import stub in 23.6.0) is called before every XPath site; `0x1a9e260` is the `wkcMemoryNotifyNoMemoryPeer` import stub. Both are PLT-style stubs: `adrp x16,#0x20f7000/0x20f8000; ldr x17,[x16,#offset]; add x16,x16,#offset; b 0x11dc`. The notifier stub's GOT slot is `0x20f6750` (same GOT offset as the 23.5.0 helper at `0x1a9cd90`).
- The 23.6.0 serializer is a separate site: sink `0x594fe0`, stack guard call at `0x59503c` (`bl 0x1a9dfe0`, size `0x4000`), capacity selection at `0x595270-0x595278`, `ubfiz x26,x27,#4,#0x20` at `0x59527c`, `add x0,x26,#0x10` at `0x595280`, allocator call `bl 0x1aa1330` at `0x595284`, save `x23=x0` at `0x595288`, `cbnz x0,#0x595298` at `0x59528c`, notifier `bl 0x1a9e260` at `0x595294`, then `stp wzr,w25,[x23]` at `0x59529c` and `stp w8,w27,[x23,#8]` at `0x5952a4`.

The table below is the 23.6.0 mapping. For the 13 XPath functions, the function start and each notifier site are `23.5.0 address + 0x14d0`, confirmed by mapped site offset and matching instruction windows. The serializer row was mapped separately (23.5.0 sink `0x593f0c`, 23.5.0 notifier `0x5941c0`; 23.6.0 sink `0x594fe0`, 23.6.0 notifier `0x595294`). `Site` is the 23.6.0 notifier call address; `first post-notifier use` is the first instruction(s) after the notifier that lead to a write through the saved pointer.

| Function (14) | 23.5.0 start | 23.6.0 start | 23.6.0 notifier site(s) | First post-notifier use (23.6.0) | Status |
|---|---:|---:|---|---|---|
| `XPath::evaluatePredicate` | `0x19dbe9c` | `0x19dd36c` | `0x19dd440` | `0x19dd444` `fmov d0,d8`; `0x19dd448` `mov x0,x19`; `0x19dd44c` `bl 0x19dbc98` (initializer writes through null) | CONFIRMED STATIC |
| `XPath::FunConcat::evaluate` | `0x19d1248` | `0x19d2718` | `0x19d28f4` | `0x19d28fc` `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::FunId::evaluate` | `0x19cfe34` | `0x19d1304` | `0x19d18f4` | `0x19d18fc` `str xzr,[x20,#8]` | CONFIRMED STATIC |
| `XPath::FunLocalName::evaluate` | `0x19d0558` | `0x19d1a28` | `0x19d1b78`, `0x19d1c14` | `0x19d1b80` `str x20,[x21,#8]`; `0x19d1c1c` same | CONFIRMED STATIC (2 sites) |
| `XPath::FunName::evaluate` | `0x19d0958` | `0x19d1e28` | `0x19d1f04`, `0x19d1fbc` | `0x19d1f0c` `str w8,[x20]`; `0x19d1fc4` same | CONFIRMED STATIC (2 sites) |
| `XPath::FunNormalizeSpace::evaluate` | `0x19d23c0` | `0x19d3890` | `0x19d39b4` | `0x19d39bc` `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::FunString::evaluate` | `0x19d0eec` | `0x19d23bc` | `0x19d2474`, `0x19d24fc` | `0x19d247c` `str w8,[x20]`; `0x19d2504` same | CONFIRMED STATIC (2 sites) |
| `XPath::FunSubstring::evaluate` | `0x19d1e80` | `0x19d3350` | `0x19d35fc` | `0x19d3604` `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::FunSubstringAfter::evaluate` | `0x19d1be4` | `0x19d30b4` | `0x19d3258` | `0x19d3260` `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::FunSubstringBefore::evaluate` | `0x19d1954` | `0x19d2e24` | `0x19d3048` | `0x19d3050` `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::FunSum::evaluate` | `0x19d3068` | `0x19d4538` | `0x19d462c` | `0x19d4634` `str w24,[x20]` | CONFIRMED STATIC |
| `XPath::FunTranslate::evaluate` | `0x19d25a8` | `0x19d3a78` | `0x19d3d8c` | `0x19d3d94` `str x20,[x21,#8]` | CONFIRMED STATIC |
| `XPath::LocationPath::evaluate` | `0x19d9c88` | `0x19db158` | `0x19db33c` | `0x19db344` `str xzr,[x20,#8]` | CONFIRMED STATIC |
| `MarkupAccumulator::serializeNodesWithNamespaces` | `0x593f0c` | `0x594fe0` | `0x595294` | `0x59529c` `stp wzr,w25,[x23]` | CONFIRMED STATIC |

**Count correction:** 13 XPath functions contain 16 sites; the serializer adds 1 site; total **14 functions, 17 sites**. The prior corpus wording "14 functions / 16 sites" is short by one if it is intended as the full family count. The 23.6.0 bytes do not support reducing this to 16.

**Allocation size details:** The 23.6.0 XPath sites allocate `0x38` once (`evaluatePredicate`) and `0x28` at the other 15 XPath sites. The serializer allocation computes `capacity = max(computed_count, 8)` at `0x595270-0x595278`, then `x26 = capacity * 16` (`ubfiz x26,x27,#4,#0x20`) at `0x59527c` and calls the allocator with `x0 = x26 + 0x10` at `0x595280-0x595284`. This confirms the prior `capacity*16 + 0x10` arithmetic in the 23.6.0 bytes. The earlier Phase 8 "closed allocation-size arithmetic" is therefore preserved, not re-opened as a size overflow: the defect is post-failure null reuse.

### 4.3 Notifier return condition and reuse consequence

The 23.6.0 `peer_wkc` decoded image is byte-identical to 23.5.0 (`c4426f6f...8e8a`). The prior own-disassembly findings for that shared image are therefore retained as byte-identical evidence:

- no-memory notifier `wkcMemoryNotifyNoMemoryPeer` at `peer_wkc` NRO `0xc2bc`.
- force-terminate flag at `0x11e864`; if set, path tail-branches to termination at `0x198a0`.
- no-memory callback slot at `0xf15b0`; if null and flag clear, notifier reaches `ret` at `0xc39c` and returns to the failed caller.
- if a callback is non-null, callback dispatch can return and resume the caller.
- The callback slot and force flag are BSS-initialized zero but their retail values at any affected allocation are **UNKNOWN / NOT TESTED**.
- `0x1a9e260` is statically an import stub through GOT `[0x20f6750]`; the target is a load-time relocation. The `peer_wkc` identity and GOT offset make `wkcMemoryNotifyNoMemoryPeer` an INFERRED target, not a raw file-pointer value.

If the allocator returns null and the notifier returns, each of the 17 sites continues into a store through the null saved pointer. This is a **conditional null-use defect** (likely browser-thread fault). It is not a proven page-triggered vulnerability: allocator failure and notifier return are runtime conditions not observed, and page reachability/JS exposure are unresolved.

### 4.4 Serializer page binding and page-controlled input

- 23.6.0 descriptor: `serializeToString` literal at `0x1b3a195`; method descriptor at `0x2023228`; flags `0x100`; callback at `0xb7e3bc`. This matches the prior serializer binding audit's 23.6.0 row.
- Static direct-call closure: callback `0xb7e3bc` is the bound callback in descriptor `0x2023228`; the formerly cited serializer wrapper path reaches `MarkupAccumulator::serializeNodesWithNamespaces` at `0x594fe0`. The sink starts with `sub sp,sp,#0x90` at `0x594ffc`, contains the frame/capacity setup, and has a direct self-recursive `bl 0x594fe0` at `0x595468`. This pass re-verified the sink entry and internal allocator/notifier/use sequence; the full callback-to-wrapper edge is retained from the serializer binding audit and marked INFERRED here.
- Sink input is a DOM subtree/page document fragment; page can control subtree width/depth *if* `XMLSerializer` is exposed on the web applet's JS global. Retail exposure and JS enablement are **NOT TESTED / UNKNOWN**.
- Stack recursion is headroom-guarded by the `0x4000` check at `0x59503c` (allocator/stack-check import `0x1a9dfe0`), so unbounded stack growth is not demonstrated. The heap null-use remains conditional.
- XPath branch: the public `document.evaluate` / `XPathExpression.evaluate` -> evaluator binding remains **PATH_NOT_ESTABLISHED** in the local prior report; the missing edges are the `+0xa0` virtual-dispatch target and the complete page-binding-to-evaluator path. This audit did not close them in 23.6.0 and did not infer page reachability from static presence of the allocation sites.

### 4.5 "Five image-dimension sites" and allocator `0xcc9c0` - correction and findings

The five addresses and `0xcc9c0` do **not** belong to `webkit_wkc` 23.6.0 in the sense claimed. Byte checks at those offsets in WebKit, `systemWeb`, and `openWeb` produce unrelated instructions/data; only PhotoViewer's flat image has the matching code sequence. The local substitute triage file also does not contain an image-dimension section. This is a **major attribution correction** to the task premise and prior triage attribution.

| Site (PhotoViewer flat VA) | Instruction/sequence | Operand width / overflow | Allocator result and later use | Evidence status |
|---|---|---|---|---|
| `0x4be770` | `add w8,w8,#0x1f` in block from `0x4be76c`: loads `w8`,`w9` from `[x27+0x20]`,`[x27+0x24]`; rounds each to 32 bytes; `mul w8,w8,w9`; `add w0,w8,w8,lsl #1` (x3); `bl 0xcc9c0` at `0x4be788`; stores `[x26+0x16d0]`; `cbz x0` error exit | 32-bit unsigned arithmetic; no overflow check before multiply/shift; `w0` zero-extended to `x0` | Alloc returns pointer in `x0`; error path `0x4bf268` checks null; later buffer registration at `0x493090` uses `w3=w20` where `w20` is the same computed 32-bit size, not the original dimensions | CONFIRMED STATIC; no proven overwrite because allocation and registration use the same truncated size |
| `0x4be9c0` | `ldr w8,[x27,#0x50]; mov w9,#0x14; mov w10,#0xff; madd w8,w8,w9,w10; and w8,w8,#0xffffff00; add w20,w8,#0x100; str w20,[x28,#0x56c]; bl 0xcc9c0` | 32-bit `w8*20+255`, rounded/`+0x100`; wraps at 32 bits; no overflow check | Pointer stored at `[x28+0x574]`; `cbz x0` to `0x4bf264`; later uses `w20` as size | CONFIRMED STATIC; conditional arithmetic wrap, no proven allocator/write mismatch |
| `0x4bea98` | `ldr w8,[sp,#0x88]; add w8,w8,#1; and w8,w8,#0x3fffffe; mul w8,w23,w8; lsl w20,w8,#6; mov x0,x20; bl 0xcc9c0` | 32-bit multiply then logical shift left by 6; wraps; no overflow check | Pointer checked `cbz`; later `memset`/`0x493090` use `w20` | CONFIRMED STATIC; wrap possible, no proven overwrite |
| `0x4bed04` (block `0x4bed00-0x4bed20`) | `0x4bed00 lsl w8,w8,#2`; `0x4bed04 add w9,w9,#2`; `0x4bed08 add w8,w8,#0xc`; `0x4bed0c and w8,w8,#0xfffffff0`; `0x4bed10 madd w8,w8,w9,w10(0xff)`; `0x4bed14 and w20,w8,#0xffffff00`; `0x4bed20 bl 0xcc9c0` | Loads `[x27+0x38]`,`[x27+0x3c]`; 32-bit arithmetic; rounds; no overflow check | Pointer stored at `[x28+0x594]`; `cbz` error `0x4bf264`; later `0x493090` with `w3=w20` | CONFIRMED STATIC; wrap possible, no proven overwrite |
| `0x4bee80` | `mov w9,#0xc0; mov w10,#0xff; madd w8,w23,w8,w23` (with `w8=[sp,#0x88]`); `madd w8,w8,w9,w10`; `and w21,w8,#0xffffff00`; `bl 0xcc9c0` at `0x4bee9c` | 32-bit `(w23*input + w23)*0xc0 + 0xff`, rounded; wraps; no overflow check | Pointer checked `cbz x0,#0x4bf264`; `memset`/buffer registration use `w21` | CONFIRMED STATIC; wrap possible, no proven overwrite |

**Allocator `0xcc9c0`:** in PhotoViewer this address is a thunk: `mov x1,x0; adrp x0,#0x87b000; add x0,x0,#0x358; ldr x2,[x0]; br x2`. The qword at `0x87b358` is `0xca930`. Function `0xca930` is a singleton custom allocation wrapper: it lazily initializes an allocator object through `0xc6d00`, uses `x1` as the requested size, calls `0xc6e20` to obtain memory, and returns the pointer (or null). It is not libc `malloc`. The exact pool/object type is not named in the binary strings and is **INFERRED** to be a native/rendering memory pool.

**Checks and source:** In the caller function at `0x4baea0`, the main dimension pair `[x20+0x20]`,`[x20+0x24]` is checked against `[x19+0x1c40]`/`[x19+0x1c44]` at `0x4bb05c-0x4bb078` before some uses, and a second check at `0x4bb500-0x4bb514` compares the alternate pair `w2`/`w3` against `[x25]`/`[x19+0x1c44]`. However, the fields at `0x4bed04` (`[x27+0x38]`,`[x27+0x3c]`) are derived at `0x4be4bc-0x4be518` from `[x27+0x20]`/`[x27+0x24]` after shifts/rounding, and the `0x4be9c0` field `[x27+0x50]` is the product of the mip dimensions written at `0x4bc914-0x4bc918`; not every derived site has an independent bounds check. No write-length mismatch was proven because later stores/registrations use the same truncated `w20`/`w21` computed values.

**Source of the dimensions:** In function `0x4bc5f0` (start), `x27 = x19 + 0x5998`. At `0x4bc74c-0x4bc768` it loads `x1 = [x19+0x19520]`; if nonzero, it calls `0x49cee0` with a stack output at `sp+0x90`. `0x49cee0` is a key/value text parser: it allocates buffers, reads strings, compares delimiters (`\n` at `0x6ba7ea`), and populates a large output structure. The values later stored to `[x27+0x20]`/`[x27+0x24]` at `0x4bc7c4` come from `[sp+0x1b8]`/`[sp+0x1bc]` of that output. The settings object at `x19+0x19520` is populated by `0x4c04d0` from a descriptor containing multiple strings (`[x1+8]`, `[x1+0x10]`, etc.), not by JPEG/PNG byte parsing. The ultimate caller/resource that supplies that descriptor is **UNKNOWN** in this audit; it is not proven page-controlled or SD-card-controlled.

**Area 1 findings sheet**

| Finding | Address/function | Input | Sink | Checks | Result | Evidence status |
|---|---|---|---|---|---|---|
| XPath allocation null-reuse family | 13 functions, 16 sites, table §4.2; start `0x19dd36c` etc. | XPath expression/evaluation data; page control not established | 32-bit saved pointer used by stores/helpers after notifier | `cbnz` only before notifier; no post-notifier null recheck | Conditional null write if allocator fails and notifier returns | CONFIRMED STATIC defect; page reachability UNKNOWN |
| Serializer null-reuse | `0x594fe0`; alloc `0x59527c`; notifier `0x595294`; use `0x59529c` | DOM subtree via `XMLSerializer.serializeToString` if exposed | store through `x23`/recursive serialization | `0x4000` stack guard; no post-notifier null recheck | Conditional null write on allocation failure + notifier return | CONFIRMED STATIC; runtime exposure/trigger NOT TESTED |
| No-memory notifier semantics | `peer_wkc` `0xc2bc`; flag `0x11e864`; slot `0xf15b0` | allocator failure from 17 sites | return to failed caller | force flag / null callback branch | return possible when flag clear and slot null | CONFIRMED STATIC on byte-identical peer; retail state UNKNOWN |
| Five "image-dimension" sites | PhotoViewer `0x4be770`, `0x4be9c0`, `0x4bea98`, `0x4bed04`, `0x4bee80`; allocator `0xcc9c0` -> `0xca930` | Settings values via `0x49cee0`/`0x4c04d0`; not proven parser/page input | Custom pool allocation + `0x493090` buffer registration | 32-bit wrap; some bounds checks; same truncated size used later | Arithmetic wrap possible; no proven overflow; source unproven | CONFIRMED STATIC code/attribution; reachability UNKNOWN |

---

## 5. Area 2 - Game-title NPDM and `fsp-srv` permission matrix

### 5.1 Inventory method and results

- All extracted Program NPDMs under `SW/Firmware_23.6.0/titles` were parsed with the first-party SAC parser (`tools/phase9_common.py`), validating `ACI0`/`ACID` headers and the service access control list. Total: **76 Program NPDMs**; **54 declare `fsp-srv`**; **22 do not**.
- `TITLE_NAMES.csv` maps `01008bb00013c000` to `Application` and `010000000000100d` to `photoViewer`; other names in the tables come from extracted title directory names / NPDM title names (verifiable local labels only).
- Only **one non-system Program** is present: `01008bb00013c000` (`Application`). Its NPDM is 1,444 B, SHA-256 `97027be...24a9`, and declares `fsp-srv` (39 ACL entries total). Its main is 201,088 B, SHA-256 `b9b7d1...1f447`, first bytes `c33df13d87e27db8...`, entropy 7.999 bits/byte, 0.39% zero bytes, no `NSO0`/`NRO0` magic, and no `fsp-srv` string. It is **not a usable NSO/NRO image**; it is consistent with encrypted or nonstandard placeholder data. No service-acquisition, command-builder, or filesystem operation could be extracted from it. **UNKNOWN/MISSING** for command-level behavior.
- The other 75 Programs are system modules/applets. Many applets (including Web applets, PhotoViewer, `LibAppletWeb`) declare `fsp-srv`; this is a coarse service permission only.

### 5.1.1 Full Program NPDM matrix

Root for all paths below: `SW/Firmware_23.6.0/titles/`. Columns: title ID, verifiable local name, NPDM path under that root, NPDM byte size, full NPDM SHA-256. The 54 titles declaring `fsp-srv` are listed first; the 22 without are listed after them.

### 5.1.2 fsp-srv-declaring Program NPDMs (54 of 76)

| Title ID | Name | NPDM path under `titles/` | NPDM bytes | NPDM SHA-256 |
|---|---|---|---:|---|
| `0100000000000008` | boot2.ProdBoot | `0100000000000008_boot2.ProdBoot/Program/9d7556bb740ee7a90e972a8416e25f10.nca/section0/main.npdm` | 1000 | `a0bccd20b9a4b29dd9debfd07fd10ca533343cdf68857acdf968c769074d9913` |
| `0100000000000009` | settings | `0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main.npdm` | 1000 | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` |
| `010000000000000c` | bcat | `010000000000000c_bcat/Program/55c9089d8910ac96a868dc81bd52bcac.nca/section0/main.npdm` | 1452 | `238c3ed9d0bd201d0bcdaa0f84926947402ff513ddb4086624c408ef3f6b50c9` |
| `010000000000000e` | friends | `010000000000000e_friends/Program/87e98615e5907e7ac88f80536fd0b1cf.nca/section0/main.npdm` | 1288 | `87f1d5bc9b3bb351230213955ac829d32a3c76e810ce6874eaf2b9df8789af9c` |
| `010000000000000f` | nifm | `010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main.npdm` | 1288 | `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` |
| `0100000000000012` | bsdsocket | `0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main.npdm` | 1196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| `0100000000000013` | hid | `0100000000000013_hid/Program/268a19bf43f2973a4141bbbfb20460bf.nca/section0/main.npdm` | 1324 | `a8ccb6d74979e90db77d055ba48d6eb03a22d577c616cda257101f88f1cc6ae9` |
| `0100000000000019` | nvservices | `0100000000000019_nvservices/Program/64d321af6c61633963053fc08121e6f3.nca/section0/main.npdm` | 1476 | `5c8c31d8b4c7d1fed3a83112577e8fddc90d24b7d486a2051debef0a7d840738` |
| `010000000000001c` | nvnflinger | `010000000000001c_nvnflinger/Program/616e071c161b1eda9bbde3db2fbf7bb7.nca/section0/main.npdm` | 1064 | `ba24c9e01bebcdbe41d407e878166e5e71ceea33fe0ac05f3d9178668fb34826` |
| `010000000000001e` | account | `010000000000001e_account/Program/c76e989ee4451e15c11538585ddf2449.nca/section0/main.npdm` | 1324 | `a06246419643dcc605a5f1c3ee8e7b95560632466067c998af30ec6f79611187` |
| `010000000000001f` | ns | `010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main.npdm` | 1708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| `0100000000000020` | nfc | `0100000000000020_nfc/Program/183166177cd0bf2a516c61a2e3293238.nca/section0/main.npdm` | 1192 | `ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db` |
| `0100000000000022` | capsrv | `0100000000000022_capsrv/Program/0fcc9176e439cc5c1ac1cb09966d6795.nca/section0/main.npdm` | 1096 | `249237bb777c62fecb368a536bae8df0ca77feb5f23924052c8c93d786667b38` |
| `0100000000000023` | am | `0100000000000023_am/Program/cc84f42746477d2c47a1a25241413a06.nca/section0/main.npdm` | 1612 | `ee6dedebe075e0859778488c98ac1a62f32d24e9dcea8151e23c3eab4d775f3d` |
| `0100000000000024` | ssl | `0100000000000024_ssl/Program/04f8325497cee991e30157b4a891aa19.nca/section0/main.npdm` | 1096 | `507d33e0bc6a83297df538cf75b9253accc2dd191610b4d4c30b4f719262aefc` |
| `0100000000000025` | nim | `0100000000000025_nim/Program/19ec3c187597d26e205fd6171f7f0bc8.nca/section0/main.npdm` | 1260 | `d1d137576a0b8877e4cffe6d3dc7c8cb2664106f27503920fc48556a1ef4f069` |
| `010000000000002b` | erpt | `010000000000002b_erpt/Program/64c1378d5a0cec0841d0bd058cf5c95d.nca/section0/main.npdm` | 1096 | `45882b974d6fa71e1fd2cf67ba225a04cf55da38ceacdf2a4d51a840fbae6acc` |
| `010000000000002d` | vi | `010000000000002d_vi/Program/0f4193e43f59a7ac33aada3ef4576625.nca/section0/main.npdm` | 1196 | `52effbc617ecfe8dd068446a3640b61d5c2d5c185c84210579015bfdd70deb00` |
| `010000000000002e` | pctl | `010000000000002e_pctl/Program/31adc4a073028a322038765b781510e0.nca/section0/main.npdm` | 1288 | `fae8ef619a16d614599022ed1258e383443e467f36dfe812efde13befd1cba43` |
| `010000000000002f` | npns | `010000000000002f_npns/Program/23cce2ea69e2bd896aed33508ac2c2d9.nca/section0/main.npdm` | 1164 | `222ad00ad006fb020cbf5bd9f6076e1ddd36569b2812d72bf0f72fbe14b325ef` |
| `0100000000000031` | glue | `0100000000000031_glue/Program/4121a8a4c1aefbe65aec5e2f37135221.nca/section0/main.npdm` | 1292 | `4325e280762f7eee5c7bcfec5aaf2be1585e696d2ebf5ca26474ed1d42624989` |
| `0100000000000032` | eclct | `0100000000000032_eclct/Program/d873a3dea728a4fbb380d5428e7147f6.nca/section0/main.npdm` | 1224 | `d57db38d8db417423c5fa1bf073605ffa8b77d1e49a8cddfbce14800d5b5c5a1` |
| `0100000000000033` | es | `0100000000000033_es/Program/5a37bf120bfe194f1987ccef5e5f752b.nca/section0/main.npdm` | 1064 | `0b386776b5e0a6dc11608fd5f35dc7706d5546b58e9c8267d54ea94afa5f08a0` |
| `0100000000000034` | fatal | `0100000000000034_fatal/Program/718f52a943afdf011700b29d04d76937.nca/section0/main.npdm` | 1096 | `6c5364dbc9a6469e802c796f0bb99408877bf68e7c2998baef0771611baf3112` |
| `0100000000000039` | sdb | `0100000000000039_sdb/Program/150ad51cfa8848789713706a384b548d.nca/section0/main.npdm` | 1208 | `f602f04605e10b85a0e669a653a28e6d02e2f868575d9555d1f4f89707ec966d` |
| `010000000000003a` | migration | `010000000000003a_migration/Program/9b5a2b33230fe3c9eb6e1ef598934096.nca/section0/main.npdm` | 1324 | `6170e6805937dd31285b0f23a051851021ff47ca272b313630f1c8a9e0bc7183` |
| `010000000000003e` | olsc | `010000000000003e_olsc/Program/91e93b1037aeee6236fa189820775dc4.nca/section0/main.npdm` | 1292 | `9196d7da275a151e806967e01d29b2a1b17a87a5eac97202cfa7be1534b398d6` |
| `0100000000000042` | pgl | `0100000000000042_pgl/Program/fe9bef6a51181d77b816adc7ac11135b.nca/section0/main.npdm` | 1032 | `eaa98f6d852b3592714fcbb5d13a2418073fcdcbc33a4f5209a506b9a921fbf9` |
| `0100000000000045` | omm | `0100000000000045_omm/Program/820a534f1e15037628afd6e24b56a6a0.nca/section0/main.npdm` | 1484 | `544d7e349bd2a2243687f55bf7d8a0323580923955c8d89b5b27124327b6f381` |
| `0100000000000050` | ngc | `0100000000000050_ngc/Program/f8489e2a9d97538116d76185a59e0cf0.nca/section0/main.npdm` | 1032 | `cb58838562ebcf16f24916658163637da4baec3e7e85fe7eafb7718a18545952` |
| `0100000000001000` | qlaunch | `0100000000001000_qlaunch/Program/10807cc70767137a5e26e277e430e28d.nca/section0/main.npdm` | 1812 | `90255334025509261371210cadb03871e3bad5f16e521d4004af0342dc66787a` |
| `0100000000001001` | auth | `0100000000001001_auth/Program/7aa27a2dbbc67fd4641ba7869bcbfbc5.nca/section0/main.npdm` | 1380 | `f834f70487d5acdebafac7172f727664e2ea1d58953bae3d46c5b1c8f1f6eec2` |
| `0100000000001002` | cabinet | `0100000000001002_cabinet/Program/d6dce3a8bd63b2c182b9991fdf40fa6e.nca/section0/main.npdm` | 1444 | `a592df3f811a9de4046b08ebc4b75b9a01d295f9af8e92ffbeaaeb9639040d78` |
| `0100000000001003` | controller | `0100000000001003_controller/Program/335fa63864b1b487fac5a911a4793d80.nca/section0/main.npdm` | 1412 | `f6f2a4dd9fb979dd14cb09c9c14b0cf163988170926ebef11977b0f58e8516b1` |
| `0100000000001004` | dataErase | `0100000000001004_dataErase/Program/51793527a6f60b09ca044d5196d3236f.nca/section0/main.npdm` | 1412 | `112d32408d529d2d787c450204ae6c854745876a2cc2e31e5da7d0606ee1ea6e` |
| `0100000000001005` | error | `0100000000001005_error/Program/82fc5766da4eeb58801d4e919b346982.nca/section0/main.npdm` | 1380 | `2f54b3b1129bf76bcb1fc5a46d050a82aae52fbe9e06a62eb16b0dfb6d696a60` |
| `0100000000001006` | netConnect | `0100000000001006_netConnect/Program/4d9776c9950ee88ad8d81c4484ab5a2f.nca/section0/main.npdm` | 1412 | `1a2fa4e4572bd2bfbc9ab9664aa9f733982d98e61e72d4cd2fd14c0339737521` |
| `0100000000001007` | playerSelect | `0100000000001007_playerSelect/Program/e8882faa4633ee08f7edf0b65a67f40b.nca/section0/main.npdm` | 1492 | `a2706b263bc54e9dcbf1249f2c3159e5b6e638b70aaf5f7d1370d9f7eb4fe2d9` |
| `0100000000001008` | swkbd | `0100000000001008_swkbd/Program/10c233403c349ee0098d8a59cdf5e329.nca/section0/main.npdm` | 1316 | `7e24b105898ac8e8733f7d2d68d2b16c9547ab5efe07e828e16dced78504318d` |
| `0100000000001009` | miiEdit | `0100000000001009_miiEdit/Program/c5d032046782d4bd6fc4b5c012a4e110.nca/section0/main.npdm` | 1412 | `e9a170ac6e8976df798f361c836249be5cb90b6f2b5bff8d263798952da4d1c3` |
| `010000000000100a` | LibAppletWeb | `010000000000100a_LibAppletWeb/Program/cb52f5f38ddd5088de28af57a555ccef.nca/section0/main.npdm` | 1444 | `8f3cc818f8ae74a3c1b97223fc301f8879fbcd808e86086ff7d9805b84cdc538` |
| `010000000000100b` | LibAppletShop | `010000000000100b_LibAppletShop/Program/28b834870c5f9a87344d182b4914f03d.nca/section0/main.npdm` | 1508 | `88af1d7bf252c9bdd36b46367268248bb9bc0bc014e3972cf37d5a6ca2853be6` |
| `010000000000100c` | overlayDisp | `010000000000100c_overlayDisp/Program/fa402dbad86f1e30c43b10631f09aa7a.nca/section0/main.npdm` | 1572 | `b73976e562062cefb5e2a05b69423c7a466625a152a80dc3ff095f6ae0beeb42` |
| `010000000000100d` | photoViewer | `010000000000100d_photoViewer/Program/aa9a47bbb58a33731a3b92bc27fcaf9c.nca/section0/main.npdm` | 1412 | `2f8da2981eb526399e317c7470b92d214d793a6d472fe356f887fbaae34fbee3` |
| `010000000000100f` | LibAppletOff | `010000000000100f_LibAppletOff/Program/79b232b599a2f0c8129646c90ba14dca.nca/section0/main.npdm` | 1328 | `dd2a6084bd3ffa2d29454480c18c7796354a817d02a197a1db70ad9eca49f273` |
| `0100000000001010` | LibAppletLns | `0100000000001010_LibAppletLns/Program/20c2c361c675b3aa70f55e5b8a4e0bf5.nca/section0/main.npdm` | 1508 | `ab217e48ff74f797d2a29ecc23488390cde894d45b93a0539727235f6e848f0b` |
| `0100000000001011` | LibAppletAuth | `0100000000001011_LibAppletAuth/Program/4cbc2f75b9e56983a87770c7be5c63cc.nca/section0/main.npdm` | 1412 | `9521bc58b4b1d553a610b0daae8f546544eaa63d86f71b190c7ecf929a72791a` |
| `0100000000001012` | starter | `0100000000001012_starter/Program/ca6e167d711b924ba111ecb24f6a4ae0.nca/section0/main.npdm` | 1444 | `3dc8f1f380346846d99ac76d7d7c3ad806a06130731c11d6f8ba47159f524927` |
| `0100000000001013` | myPage | `0100000000001013_myPage/Program/d014d39bbef6146f536cecea42b062ca.nca/section0/main.npdm` | 1476 | `648702ee8af88be3f71fe101f7eb3796875c31868e2830e8e69e1e2077303abb` |
| `0100000000001015` | maintenance | `0100000000001015_maintenance/Program/7596489c598365b6ac5acc9c0696a6f3.nca/section0/main.npdm` | 1572 | `d4c692af3d8839b79b4facbb49593b5d196d0ef3006668edd05a8cd74cf98143` |
| `0100000000001042` | systemWeb | `0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm` | 1552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| `0100000000001043` | openWeb | `0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main.npdm` | 1456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| `0100000000001048` | splay | `0100000000001048_splay/Program/b837233731cc2c6b3bc384489be7d46a.nca/section0/main.npdm` | 1392 | `6dc91eb3efbdcde44cc9b60430a53f322aac18ac4c92d66993ab1d6fac337b40` |
| `01008bb00013c000` | Application | `01008bb00013c000_Application/Program/84e3c723c13a36002a7c5192af9886b0.nca/section0/main.npdm` | 1444 | `97027befbbbbdaf23710a47d2288819861066e733f4b808633c05190c22824a9` |

### 5.1.3 Program NPDMs without fsp-srv (22 of 76)

| Title ID | Name | NPDM path under `titles/` | NPDM bytes | NPDM SHA-256 |
|---|---|---|---:|---|
| `0100000000000006` | usb | `0100000000000006_usb/Program/f58d34633f85c93ccf0eef4d28aa8038.nca/section0/main.npdm` | 1220 | `f6fe671d2471d1c53ea3c8bfc7c3fc22402f942462ea01aadb9b70bd7f3b29f6` |
| `0100000000000007` | htc.stub | `0100000000000007_htc.stub/Program/558d28de8fad94ed979634d5b0fc3ff5.nca/section0/main.npdm` | 932 | `1574414944e9a48dcdddad763746609fced4a4ef091b9b1effa6be8dcef826d9` |
| `010000000000000a` | Bus | `010000000000000a_Bus/Program/f810431b7aadaeb135c378e499f0873d.nca/section0/main.npdm` | 1260 | `10ce70d7dade8225cb586f6a9fa2f8a7ddd15a730b13afd1144c4a077c99feed` |
| `010000000000000b` | bluetooth.autog | `010000000000000b_bluetooth.autog/Program/744471ddf47fc51b06291043283adca4.nca/section0/main.npdm` | 1036 | `acb1b93386128c16ff753f6d72824e506807b76be69f9ecc23d444e87a8645f3` |
| `0100000000000010` | ptm | `0100000000000010_ptm/Program/99eda77f7bf243bdc137965cbd80b602.nca/section0/main.npdm` | 1296 | `23cea41c87c1fbac281828cfb5b69b21f5b54fe199d5b42f6b715c62f3053e16` |
| `0100000000000014` | audio | `0100000000000014_audio/Program/2f40a38aea3bb4426beb4cff2c190073.nca/section0/main.npdm` | 1316 | `aaed0743d4236dab9cb4e032b1bc35e386f39adadd0aa5ec5dae4b3b0de35379` |
| `0100000000000015` | LogManager.Prod | `0100000000000015_LogManager.Prod/Program/751aaa3f586c8e866175af588aebc26e.nca/section0/main.npdm` | 936 | `ea931af9ab4d3c86ab24235c16c7fcaa45015867276972a0bf2fe6cf16307995` |
| `0100000000000016` | wlan.autogen | `0100000000000016_wlan.autogen/Program/39d58df75af1e2a7b5c744ad0a1240fe.nca/section0/main.npdm` | 1124 | `9b3516670a3134be69541578d9c379559f943ddc631a687c2e557d79d6c4b140` |
| `0100000000000018` | ldn | `0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main.npdm` | 1160 | `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |
| `010000000000001a` | pcv | `010000000000001a_pcv/Program/6b2d68265bbe184fdc395d1a0c042dfa.nca/section0/main.npdm` | 1224 | `f094b309b0cc72ad6c55e683d14bed2ac2441a7c8df2a4c7d28735985e9ff1ec` |
| `010000000000001b` | capmtp | `010000000000001b_capmtp/Program/fad78a11d5713a9ad7dd76c99f0aaaae.nca/section0/main.npdm` | 1004 | `e8357c892d2257e384050fa90e47599a3f4739a05694f98a17efafcf10859813` |
| `010000000000001d` | pcie | `010000000000001d_pcie/Program/03ec860c6ac6c17f5d90562700e30e7f.nca/section0/main.npdm` | 1128 | `0f58f1dc031f160d70ce835538e4ae716f027369fde9fb8fbc438240e5d90c0d` |
| `0100000000000021` | psc | `0100000000000021_psc/Program/a62108db6726a3d1b0a21718af5d10a4.nca/section0/main.npdm` | 1228 | `bb6a0da585a55a9bc829c31c4209d23d5e33d102f9fc97128e06d79eec59b764` |
| `010000000000002a` | btm | `010000000000002a_btm/Program/516d6d6ff620f24b839451015e3f278c.nca/section0/main.npdm` | 1064 | `46076a8660299f7ee7a8192de75dc017a136a57cef30a3d4c9cc7893195fd166` |
| `0100000000000030` | eupld | `0100000000000030_eupld/Program/bd6c93e8ec529b515eb5cc38503dcc23.nca/section0/main.npdm` | 1192 | `d4d1c16b94db65b6bfcaabe228180c43445e850192edc0808006dafd89fa72f3` |
| `0100000000000035` | grc | `0100000000000035_grc/Program/70ca668de1b12e6ea525148f09ff422b.nca/section0/main.npdm` | 1132 | `8a2ce6c631de0e29c500d8b20d1ce141b24708d296fb143733f4925a0ae5c7e0` |
| `0100000000000036` | creport | `0100000000000036_creport/Program/85dcf709e0a8db1627739663da3c658f.nca/section0/main.npdm` | 1004 | `9165f2a114ade099ed9ac9f5ae6cd6feec65c0cde93363f513f9cd1739163bbc` |
| `0100000000000037` | ro | `0100000000000037_ro/Program/dc52422918276f38dad48e3ff2ff9c28.nca/section0/main.npdm` | 1008 | `367581d7fc88eec56f862b58fdb3083221cb4f84e0041f07c5a7aa3a4780f35e` |
| `010000000000003b` | jit | `010000000000003b_jit/Program/5500fa7e04f1509f163c0fa57b898ddb.nca/section0/main.npdm` | 972 | `93eb3a4de923d5ed322b523ee737bbccd06d5639aba768e3046fbce76653c6e1` |
| `010000000000003c` | jpegdec | `010000000000003c_jpegdec/Program/1200b746290a1da555debfe56f194f25.nca/section0/main.npdm` | 968 | `637eff65002dd5f3d0da0f43e63767f8ff55ac3893e2d935070c82d4c08e6206` |
| `010000000000003d` | safemode | `010000000000003d_safemode/Program/e3820683d2dd1957c133ade91be3613f.nca/section0/main.npdm` | 976 | `eeca7850d59f02900230389e6a45f39e38fd7e13781cd37f2a1eeae2e8a070b6` |
| `0100000000000046` | eth | `0100000000000046_eth/Program/951af6ccc1c8346d799295f78e7b1b2b.nca/section0/main.npdm` | 1004 | `766de086d52fc7d0ee2d383e4db61ab30f8a68f025f1f9832b277f429f7b7889` |

### 5.2 ACL versus command access

The NPDM ACL entry `fsp-srv` grants the title the ability to open a service session; it is **not** proof that any particular FS command is accepted by the server, nor that the client constructs a valid command, acquires a session, or passes server-side authorization. The client must still issue a CMIF/IPC request with a valid command ID and wire frame, and `fsp-srv` must dispatch it with authorization. In this audit:

- For the only non-system Program, no command ID or wire frame could be recovered because `main` is unusable.
- The four 23.6.0 `SystemData` `package2` images were decrypted with the local key set and their INI1 KIPs parsed. A valid **FS.kip1** was extracted from each (`0819`..`081c`; hashes in §3). The KIP1 header is present and the kernel module code is available as compressed KIP sections, but no client callsite was mapped to its dispatch table because no game main supplied verified command IDs/wire frames.
- The Phase 7 command-1 arbitrary-PID theory is **not repeated**; it is outside this audit's proven scope.
- Therefore the matrix below proves **ACL declaration only**. Command access, session acquisition, and server authorization are **UNKNOWN**.

### 5.3 Game-title record (only non-system Program)

| Field | Value |
|---|---|
| Title ID | `01008bb00013c000` |
| Verifiable name | `Application` (from `TITLE_NAMES.csv` and title directory) |
| NPDM path | `SW/Firmware_23.6.0/titles/01008bb00013c000_Application/Program/84e3c723c13a36002a7c5192af9886b0.nca/section0/main.npdm` |
| NPDM size / SHA-256 | 1,444 B / `97027befbbbbdaf23710a47d2288819861066e733f4b808633c05190c22824a9` |
| Main path / size / SHA-256 | `.../section0/main` / 201,088 B / `b9b7d1d01b43b6386cce86f3d90993ac936123da03a97bfc8ffd565fcc01f447` |
| ACL | `acc:u0`, `aoc:u`, `apm`, `appletOE`, `audin:u`, `audout:u`, `audren:u`, `bsd:u`, `bsdcfg`, `csrng`, `friend:u`, `fsp-srv`, `hid`, `htc`, `htc:tenv`, `htcs`, `hwopus`, `irs`, `ldn:u`, `ldr:ro`, `lm`, `mii:u`, `mm:u`, `nfc:mf:u`, `nfc:user`, `nfp:user`, `nifm:u`, `nsd:u`, `ntc`, `nvdrv`, `pctl`, `pl:u`, `prepo:u`, `set`, `sfdnsres`, `ssl`, `time:u`, `tspm`, `vi:u` (includes `fsp-srv`) |
| Main format | High entropy 7.999; no `NSO0`/`NRO0`; no readable `fsp-srv`; code analysis blocked |

### 5.4 Four 23.6.0 FS.kip1 artifacts

| Source `SystemData` title | Encrypted package2 size / SHA-256 (first bytes) | Decrypted INI1 offset | FS.kip1 size / SHA-256 |
|---|---|---:|---|
| `0100000000000819` | 2,888,192 / `9c8f1ee8...afcc` | `0x8f000` | 1,379,748 / `f4800749...dd45` |
| `010000000000081a` | 3,719,680 / `505f2dfc...da1e` | `0x8f000` | 1,376,580 / `7f166d8f...f70c` |
| `010000000000081b` | 2,925,056 / `7fb9d863...6968` | `0x8f000` | 1,418,056 / `18a5c20a...22ec` |
| `010000000000081c` | 3,756,544 / `f9160a32...ff98c` | `0x8f000` | 1,414,988 / `329b3648...98b4` |

The four package2 images are distinct SystemData/package2 variants (their INI1 names include FS, Loader, NCM, ProcessManager, sm, spl, boot, and for `081a`/`081c` additional PCV/Bus/psc). Which one is the single booted 23.6.0 package2 on a specific unit is **not established**; all four are included to avoid an unsupported choice. The key index required for decryption was resolved at runtime from the local keyset; no key material is reported.

### 5.5 Area 2 findings sheet

| Finding | Artifact/address | Input | Sink | Checks | Result | Evidence status |
|---|---|---|---|---|---|---|
| Program NPDM ACL inventory | 76 `main.npdm` under `titles/`; 54 with `fsp-srv` | NPDM/ACL bytes | Client permission list | SAC parsed; ACL counts | `fsp-srv` declared by 54 titles | CONFIRMED STATIC |
| Non-system game Program | `01008bb00013c000` main/NPDM | `main` bytes | Unknown code path | NPDM parsed; main format check | Main unusable (high entropy, no NSO/NRO) | PARTIAL / command path MISSING |
| FS client dispatch mapping | 4 `FS.kip1` extracted | No verified client command IDs | FS server dispatch | No mapping without call frame | Not mapped | UNKNOWN |
| ACL to command authorization | NPDM `fsp-srv` vs FS server | ACL only | Service session / command dispatch | Coarse ACL is not authorization | Cannot infer command access | REFUTED assumption |

---

## 6. Area 3 - Album / PhotoViewer media-source-to-decoder trace

### 6.1 Verified title and ACL

- Title `010000000000100d` (`photoViewer`), NPDM 1,412 B `2f8da298...fbee3`; main 5,725,431 B `58e0cd0f...ee888`; flat image 9,122,084 B `a4996240...2e46`.
- ACL (33 entries): `acc:u1`, `appletAE`, `audout:u`, `audren:u`, `banana`, `bsd:a`, `bsdcfg`, `caps:a`, `caps:ss`, `fatal:u`, `fsp-srv`, `hid`, `hid:sys`, `htc`, `htc:tenv`, `htcs:sys`, `irs`, `lm`, `lp2p:sys`, `mm:u`, `ngc:u`, `ngct:u`, `nifm:u`, `ns:ro`, `nvdrv:a`, `pctl:s`, `pl:u`, `prepo:s`, `set`, `set:sys`, `sfdnsres`, `time:u`, `vi:s`.
- `caps:a` literal at flat VA `0x6bf23c`; `caps:ss` at `0x6bf2ec`; `fsp-srv` at `0x6d7950`.
- No literal `"Album"`, `"GetAlbumFileList"`, `"LoadAlbumFile"`, `"IAlbum"`, `"capsrv"`, or `"IAlbumAccessor"` exists in the PhotoViewer flat image. Only three `"ALBUM"` byte occurrences exist, with no established code xref to Album commands. The strings `image/jpeg` (`0x69bb50`, `0x742312`), `image/png` (`0x6af71d`), `OpenFile` (`0x69a79e`) are present but are **not proof of decoder reachability**.

### 6.2 Service acquisition callsites actually found

| Service literal | Code xref (flat VA) | Acquisition function | Caller / use |
|---|---:|---|---|
| `caps:a` | `0x21948` | function at `0x2190c`; builds with object `x19+0x1d0` and string literal; calls `0x21b10`; stores proxy at `x19+0x10` | called only from `0x209bc` (inside `0x20998`) |
| `caps:ss` | `0x21a20` | function at `0x219e4`; calls `0x25c9c`; stores proxy at `x19+8` | called from `0x209ec` (inside `0x20998`) |
| `fsp-srv` | `0x1747a4` | function around `0x174778+`; acquires via `0x218950`, then builds proxy via `0x217610` | sole xref; no direct BL caller found for the containing routine (likely lazy/virtual use) |

`0x20998` is an initialization routine that acquires `caps:a` and `caps:ss`, then calls an interface method through a vtable offset `+0xb0` with a small request object at `0x8b4960` / request descriptor `0x8b49e0` (these addresses lie in the image's BSS tail beyond the file-backed image; contents are uninitialized/static-zero in the flat file). This is an acquisition/initialization path, not an established `GetAlbumFileList` or `LoadAlbumFile` call. The concrete `caps:a` method/command ID and whether any method is Album file access are **UNKNOWN**. `fsp-srv` acquisition exists, but no album file read/write callsite or command frame was isolated.

### 6.3 Media source-to-decoder trace result

The actual bytes-to-decoder chain was **not established**:

1. **Source:** No verified `GetAlbumFileList`/`LoadAlbumFile` call, no Album client object construction, and no literal Album command name was found. Arbitrary SD-card import or album file read is **not assumed**.
2. **Parser/decoder:** Strings for JPEG/PNG/movie and `OpenFile` exist, but no call graph from a file/service read to a JPEG/PNG/movie parser was recovered. Exact decoder function entries, input lengths, dimension fields, allocation arithmetic, MAC/integrity checks, and error paths inside an image decoder are **UNKNOWN**.
3. **What is present:** Five rendering-buffer allocation sites in PhotoViewer and a settings parser (`0x49cee0`) that supplies their dimensions; these are not image decoders. The sites are detailed in §4.5.
4. **User/external media control:** **UNKNOWN**. No proof that a user-supplied image or externally introduced media reaches any decoder or the five allocation sites. No generic offline PNG fixture was used as firmware evidence.

### 6.4 Image-dimension allocation sites (PhotoViewer) - detailed trace

The five sites are inside one large function starting at `0x4bc5f0`, called only from `0x4bb248` inside the larger routine `0x4baea0`. The caller sets `x27=x19+0x5998` and checks `[x27+0x20]`/`[x27+0x24]` against object maximums `[x19+0x1c40]`/`[x19+0x1c44]` at `0x4bb05c-0x4bb078`; a second check at `0x4bb4d0-0x4bb514` uses a different pair (`w2`/`w3`). Inside `0x4bc5f0`, the object fields are populated from stack values:
- `0x4bc7c4`: `stp w18,w17,[x27,#0x20]` with `w18=[sp+0x1b8]`, `w17=[sp+0x1bc]`.
- `0x4bc8fc-0x4bc918`: mip dimensions `w2=(w8+w18)>>w0`, `w3=(w8+w17)>>w0`; stored at `+0x30/+0x34`; product stored at `+0x50`.
- `0x4be4bc-0x4be518`: half/dim variants stored at `+0x28/+0x2c`; further mip dims stored at `+0x38/+0x3c`; product stored at `+0x54`.
- `0x4bcaa8`: `[sp+0x88]` is set from `[sp+0x2e8]`; `w23=[sp+0x150]` is stored to `x24+0xe6` and later bit-masked.

The arithmetic and allocator behavior is summarized in §4.5. **Operand widths are 32-bit `w` registers**; every `x0` passed to `0xcc9c0` is zero-extended from `w0/w20/w21`. No signed comparison guards these multiplications; `mul`/`madd`/`lsl` wrap modulo 2^32. The allocation is checked for null (`cbz x0`), but the allocation-size overflow is not checked. However, the later buffer registration `0x493090` receives the same `w20`/`w21` size, and `memset`/free paths use that same value; no out-of-bounds write from a size mismatch is demonstrated. A semantic dimension/geometry error is possible if a caller supplies inconsistent dimensions, but the client-visible impact and whether the settings can be attacker-controlled are **UNKNOWN**.

**Media-source conclusion:** the five sites are **not** fed by parsed JPEG/PNG dimensions in the bytes inspected. They are fed by a settings text/descriptor object (`0x49cee0`, populated from `0x4c04d0`). The chain from Album media or external files to that settings object is **not established**. Therefore this audit does **not** claim a media-decoder vulnerability or an arbitrary-SD-card import path.

### 6.5 Area 3 findings sheet

| Finding | Address/function | Input | Sink | Checks | Result | Evidence status |
|---|---|---|---|---|---|---|
| PhotoViewer title identity | `010000000000100d`; NPDM `...main.npdm` | NPDM/main | - | SHA-256/size verified | 33 ACL entries incl. `caps:a`, `caps:ss`, `fsp-srv` | CONFIRMED STATIC |
| `caps:a`/`caps:ss` acquisition | `0x2190c`, `0x219e4` called from `0x20998` | Service strings | Proxy setup; one method call via vtable `+0xb0` | Acquisitions succeed/fail checked | Session initialization exists; Album command not identified | CONFIRMED STATIC for acquisition only |
| `fsp-srv` acquisition | `0x1747a4` / routine `0x174778+` | `fsp-srv` string | Proxy acquisition | No command frame | Service open path exists; filesystem command UNKNOWN | CONFIRMED STATIC only for string/acquire |
| Album file APIs | No literal `GetAlbumFileList`/`LoadAlbumFile` and no established callsite | - | - | - | Not established | NEGATIVE / UNKNOWN |
| Image decoders | Strings `image/jpeg`, `image/png`, `OpenFile`; no parser callsite | External media source unknown | Decoder unknown | MAC/integrity unknown | User media to decoder not proven | UNKNOWN |
| Five allocation sites | `0x4be770`, `0x4be9c0`, `0x4bea98`, `0x4bed04`, `0x4bee80`; `0xcc9c0` -> `0xca930` | Settings object via `0x49cee0`/`0x4c04d0` | Custom allocator + `0x493090` | Bounds on some fields; 32-bit wrap; no post-allocation mismatch proven | Conditional arithmetic truncation; no proven memory-safety consequence | CONFIRMED STATIC code; reachability UNKNOWN |

---

## 7. Area 4 - NS web deep implementation findings

### 7.1 Verified images and retained Phase 8 closure

- NS 23.6.0 main: 1,880,527 B, SHA-256 `9bbbd013...adb36`; flat image: 3,875,344 B, SHA-256 `586c3ec7...3c38c`; NPDM: 1,708 B, SHA-256 `0887d28d...c4fd1`; ACL has 46 entries including `fsp-srv`.
- Client images: `systemWeb` main 7,020,545 B `e671165c...92234`; NPDM 1,552 B `821cf8f8...3e608`; 44 ACL entries including `fsp-srv`, `caps:a`, `caps:ss`. `openWeb` main 7,007,154 B `73858093...04f73`; NPDM 1,456 B `9f12be45...fc1a1`; 37 ACL entries including `fsp-srv` but **not** `caps:a`/`caps:ss`.
- The exact Phase 8 closure of parent bindings and 595 child commands is retained as prior corpus context only; the named `PHASE8_04` report is missing locally and the complete closure was not re-derived in this pass. Per-command safety is not generalized from the sample below.

### 7.2 The four named data-dependent sites

**`0xB2C24` - resolved: not a data copy.**
- The function begins at `0xB2C24` (`stp x29,x30,[sp,#-0x40]!`), sole direct caller `0xB279C`. It preserves `x20=x1`, `x19=x2`, `x21=x0`; calls `0xB2ACC`; compares returned `x0`/`x1` with `x21` and `[x21+8]`; then calls `0xB2BBC` on `x21+0x10`. The bytes contain no dynamic-length copy or unchecked index; it is an equality/identifier helper. **REFUTED as a data-dependent copy site**; no unsafe operation.

**`0xC7C04` - resolved: fixed-size initialization/zeroing, not a data-dependent copy.**
- Function `0xC7C04..0xC7E40`, sole caller `0xC3BD8` (inside the routine around `0xC3B70`). It initializes fields and calls `0x2ADEC0` with fixed sizes `0x200` (`0xC7C60`) and `0x46D` (`0xC7C88`), then a computed tail zero length at `0xC7E00-0xC7E10`:
  `w8 = [x19+0x688] - w25`; `x8 = w8*5`; `x2 = x8*8`; `x0 = x19 + 0x2c8 + w25*0x28`; `bl 0x2ADEC0`.
  The loop at `0xC7D94-0xC7DE4` writes at most two entries (flags bit 1/bit 2) of fixed 0x28-byte records after checking indices; there is no client-length byte copy. The 0x46D and 0x200 values are compile-time constants. **REFUTED as a data-dependent copy site**; no unsafe operation identified in this function.

**`0xC9570` (two instructions) - bounded loop fed by a count validator.**
- Containing function starts at `0xC93F8`; site instructions: `0xC9570 add x20,x20,#0x18`, `0xC9574 cmp x20,x23`, `0xC9578 stp x8,x9,[x24],#0x10`, `0xC957C b.ne 0xC954C`.
- Before the loop, `0xC94E8` calls `0xC96AC` with `x0=&local_count`, `x1=x20=x19+0x8F8`, `w2=8`, `x3`/`x4` object fields. `0xC94F0` loads `w21=local_count`; if zero it takes default one-entry path; otherwise `x22=sxtw(w21)`, `x23=x19+0x8F8+0x18*w21`. The loop copies `w21` entries of 0x18 bytes each into an `0x80`-byte stack buffer (`sp+8`), 0x10 bytes per iteration, then `0xC9584-0xC9594` calls `0x2ADD40(dst=x19+0x240, src=sp+8, size=0x10*w22)`.
- The validator `0xC96AC` sets up a fixed `0xC0` local zero area, uses `w4=8` at `0xC9724` and calls `0xAF3DC`; it then writes counted entries into the caller's array and stores the count. The exact maximum enforcement and distinctness checks in `0xC96AC` were not fully proven; if the validator returned a count >8, the 0x80 stack buffer and 0x46D destination area would be overrun. No path returning >8 was demonstrated, and the caller passes a fixed 8 capacity. **PARTIAL; conditional on validator count bound; no proven attacker reachability.**

**`0xEF1C0` - direct helper call with indirect dispatch one level deeper.**
- `0xEF1C0` starts at `0xEF1C0` and ends at `0xEF2CC`; sole direct caller `0xEF188` inside `0xEF138`. It receives `x0=context`, `x1=out flag`, `x2=pointer`, `x3=buffer/base`, `x4=length/capacity`, `x5=flags`. At `0xEF208` it sets `x25=x5>>32`; at `0xEF210-0xEF228` it selects `w8=min(w25,w21=x4)` and sign-extends it into `x26`; it loops up to 101 calls (`w27=0x65`, decremented at `0xEF22C`), calling `0x2561E8` at `0xEF25C` with `x2=x26`, `x3=x24`, `x4=x21`, `w5=w6=w23`, `w7=w27`. If `w0==0` it branches to `0xEF288`; if `(w0 & 0x3FFFFF) == 0x7F0CE` and the retry counter is still `>1` it retries at `0xEF22C`; other error values branch to `0xEF2D0`. At `0xEF288-0xEF294` it loads `x2=[x22]`, sets `x1=x19+0x8F3BC`, `x0=x24`, and calls `0x2ADD40`, then releases the lock via `0x2EB50` at `0xEF2A8`.
- `0xEF1C0` itself contains **no indirect branch**. Its callee `0x2561E8` loads a global object pointer `x19 = [[0x3AA000+0x608]+8]`, then uses three indirect calls through that object's vtable: `blr x8` from `[x19]+0` at `0x256248`, `blr x8` from `[x19]+0x30` at `0x256280`, and `blr x8` from `[x19]+8` at `0x2562A0`. The concrete vtable/type and runtime target of this global object are not established from static construction in this pass; the target is **UNKNOWN**, not invented.
- The copy length at `0xEF294` is `[x22]` (the transport output length); whether it is guaranteed `<= x4` by `0x2561E8`/transport is not proven here. The max `0x4000` style comparison at `0xEF138` (`subs x4,x4,#0x4000`) suggests a bounded buffer contract, but the exact contract is **UNKNOWN**. No overflow is claimed.

### 7.3 Request-context vtable, 159 register-indexed operations, and 1,074 indirect calls

- The scoped prior counts (1,074 indirect calls, 159 register-indexed operations affecting client length/count/index, and the 595 child-command closure) are retained from Phase 8 context but **not independently reproduced** because the exact Phase 8 scope and report are unavailable. Whole-image 23.6.0 NS text (`0x0..0x2b2200`) heuristic scan finds **13,204 `blr`/`br` instructions** and **5,478 register-indexed memory operations** across 706,686 instructions; these are whole-image counts, not the scoped handler counts, and are not comparable one-to-one.
- Request-context vtable contract: the `0x2561E8` callee shows vtable slots `+0`, `+0x30`, `+8` on a global object, but no concrete constructor/type assignment was recovered. Therefore the full vtable contract remains **UNKNOWN**. No indirect target is claimed without construction evidence.

### 7.4 Area 4 findings sheet (NS web)

| Finding | Function/address | Input | Sink | Checks | Result | Evidence status |
|---|---|---|---|---|---|---|
| `0xB2C24` | function `0xB2C24`; caller `0xB279C` | two object/identifier references | none (comparison only) | two comparisons + `0xB2BBC` check | No dynamic copy; equality helper | CONFIRMED STATIC; prior data-copy label REFUTED |
| `0xC7C04` | function `0xC7C04..0xC7E40`; caller `0xC3BD8` | fixed configuration fields | `memset` `0x2ADEC0` | constant sizes 0x200/0x46D; tail size from fixed field | Initialization; no data-dependent copy | CONFIRMED STATIC; prior data-copy label REFUTED |
| `0xC9570` (2 instructions) | `0xC93F8`; loop `0xC954C..0xC957C`; validator `0xC96AC` | count from `0xC96AC` with fixed capacity 8 | stack buffer + `0x2ADD40` copy size `16*count` | count zero/default path; 0x80 stack buffer; fixed w4=8 in validator | Bounded if count <=8; validator bound not fully proven | PARTIAL |
| `0xEF1C0` | `0xEF1C0..0xEF2CC`; callee `0x2561E8` | min(x5>>32, x4); one retryable error `0x7F0CE` | `0x2561E8` retries (101 max) + `0x2ADD40` copy `[x22]` | length min; retry only for masked `w0==0x7F0CE`; other errors go to `0xEF2D0`; no indirect branch in `0xEF1C0` itself | Direct helper path; indirect vtable target in callee UNKNOWN | PARTIAL |
| Request-context vtable | `0x2561E8` global object `[[0x3AA000+0x608]+8]` | runtime global object | indirect slots +0/+0x30/+8 | no static construction recovered | Contract/targets UNKNOWN | UNKNOWN |
| 595 commands / 1,074 indirect / 159 indexed | prior Phase 8 scope | client-controlled IPC fields | NS handlers | not re-derived | Retained prior context; not proven in this pass | PARTIAL |

---

## 8. Scanner methodology and hotspot counts

### 8.1 Method

1. **Inventory:** parse/hash every target artifact listed in §3; decode NRO LZ4 containers and NSO/flat images with first-party helpers; parse all 76 Program NPDMs; decrypt and parse four package2 INI1 images to extract KIP1s.
2. **Bulk scan:** `tools/phase9_scan.py` walks each text region with Capstone AArch64, with `skipdata=True`, and counts instructions, direct `BL` targets, prologue candidates, indirect `blr/br`, register-indexed memory operands (base and index both nonzero), and multiply/divide/shift instructions. Candidate function count is a heuristic union of direct BL targets and prologue patterns, not a symbol table.
3. **Flagging:** specific flag sets: post-notifier unchecked allocations; calls to the custom allocator; literal xrefs to `caps:a`/`caps:ss`/`fsp-srv`; NS named sites and their callers/callees; `fsp-srv` ACL rows; package2/FS extraction.
4. **Deep review:** only flagged hotspots and direct callers/callees were disassembled and read instruction-by-instruction. The counts below are the actual deep-review counts; raw scan matches are not claimed as vulnerabilities.
5. **Limitations:** Capstone linear disassembly can drift over embedded data in large images; `skipdata` mitigates but does not eliminate false positives. The scanner cannot prove reachability, runtime values, or JS exposure.

### 8.2 Whole-image scan counts

| Image | Text bytes scanned | Instructions | Candidate functions (heuristic) | Raw indirect `blr/br` | Register-indexed mem ops | Mul/div/shift ops |
|---|---:|---:|---:|---:|---:|---:|
| `webkit3` 23.6.0 | 0x1b4b000 | 7,006,309 | 96,415 | 1,704 | 65,454 | 291,864 |
| `webkit0` 23.6.0 | 0x11e0000 | 4,179,722 | 70,529 | 26,876 | 29,970 | 25,800 |
| `peer3` 23.6.0 | 0xc3000 | 115,388 | 468 | 35 | 515 | 1,511 |
| `oss3` 23.6.0 | 0x400000 | 1,037,063 | 14,040 | 155 | 10,078 | 52,222 |
| PhotoViewer 23.6.0 | 0x694000 | 1,724,412 | 19,176 | 17,415 | 19,361 | 36,141 |
| NS 23.6.0 | 0x2b2200 | 706,686 | 12,452 | 13,204 | 5,478 | 7,274 |
| systemWeb 23.6.0 | 0x8ff000 | 2,330,132 | 36,140 | 195 | 21,033 | 133,203 |
| openWeb 23.6.0 | 0x8f8000 | 2,323,010 | 35,573 | 195 | 21,021 | 133,036 |

### 8.3 Targeted hotspot counts and deep review

| Area | Raw targeted pattern hits | Deep-reviewed hotspots | Deep-review result |
|---|---|---|---|
| Browser / WebKit | 12,101 `BL` to notifier stub `0x1a9e260`; 11,894 `BL` to allocator stub `0x1aa1300`; 382 `BL` to `0x1aa1330` (all in `core_3` text, Capstone exact) | 17 mapped post-notifier sites; serializer sink chain; allocator/notifier/stack-guard stubs; 23.5/23.6 comparison windows | 14 functions / 17 null-reuse sites confirmed; serializer binding structure confirmed; JS exposure and notifier-return runtime state not tested |
| PhotoViewer | 441 `BL` to `0xcc9c0`; 3 service-string xrefs; 5 named image-dimension sites; config parser call `0x4bc768` | 5 sites; allocator thunk `0xcc9c0` -> `0xca930`; caller `0x4baea0`; config parser `0x49cee0`; setter `0x4c04d0`; `caps:a`/`caps:ss`/`fsp-srv` acquisition functions | Attribution corrected; 32-bit wrap identified; no allocator/write mismatch proven; no Album decoder path |
| Game / FS | 76 NPDMs; 54 `fsp-srv`; 1 non-system Program; 4 package2 images / 4 FS.kip1 | 1 game NPDM+main; 4 package2/FS files; ACL matrix | ACL complete; command path blocked by unusable game main; no client-to-FS dispatch mapping |
| NS | 13,204 whole-image `blr/br`; 5,478 whole-image register-indexed memory ops; 4 named sites; 1 `BL` each to `0xB2C24`, `0xC7C04`, `0xEF1C0`; 1 to `0x2561E8`; 2 to `0xC96AC` | `0xB2C24`; `0xC7C04`; `0xC93F8` loop + `0xC96AC`; `0xEF1C0` + `0x2561E8`; `0xEF138` wrapper | Two prior copy sites refuted; one bounded loop partial; one direct+indirect helper path partial; vtable contract unresolved |

**Important count interpretation:** the raw 12,101 notifier `BL` sites and 11,894 allocator `BL` sites in `webkit3` are pattern counts across the whole image, not 12,101 vulnerabilities. The 17-site family is the specifically mapped 14-function WC-01 family from the corpus TSV plus bytes. The prior "3181 signature hits" and the present counts use different signature definitions and must not be equated.

---

## 9. 23.5.0 comparison (matching verified artifacts only)

| Property | 23.5.0 | 23.6.0 | Comparison result |
|---|---|---|---|
| WebKit `core_3` compressed / decoded | 16,406,094 / 34,684,928; `fd2e...` / `fb7d...` | 16,411,829 / 34,689,024; `95b7...` / `40cd...` | Different builds; +4,096 decoded bytes |
| `peer_wkc` `core_3` compressed/decoded | 401,810 / 798,720; `7949...` / `c442...` | identical | Byte-identical; notifier logic at `0xc2bc` retained |
| `oss_wkc` `core_3` compressed/decoded | 5,154,969 / 8,634,368; `513b...` / `59ce...` | identical | Byte-identical |
| `core_0` WebKit/peer/oss | same as 23.6.0 | same hashes | Byte-identical; not merged with `core_3` |
| XPath family shift | 13 functions, 16 sites; starts `0x19dbe9c` ... | same functions shifted +0x14d0, 16 sites; allocator `0x1aa1300`, notifier `0x1a9e260` | Structure and defect pattern persist; addresses re-based |
| Serializer sink | `0x593f0c`; recursive call `0x594394`; allocator/notifier helpers `0x1a9fe30`/`0x1a9cd90` (23.5 family) | `0x594fe0`; allocation at `0x59527c`; notifier `0x1a9e260`; stack guard `0x1a9dfe0` | Binding/recursion and null-reuse pattern persist; addresses re-based |
| `systemWeb` main / NPDM | 7,016,662 `87bf...` / 1,552 `a91b...` | 7,020,545 `e671...` / 1,552 `821c...` | Different builds; ACL still includes `fsp-srv`, `caps:a`, `caps:ss` |
| `openWeb` main / NPDM | 7,004,413 `bf94...` / 1,456 `949f...` | 7,007,154 `7385...` / 1,456 `9f12...` | Different builds; `fsp-srv` present; `caps:a`/`caps:ss` absent in both |
| PhotoViewer / NS / FS | not located for 23.5.0 in analyzed paths | 23.6.0 verified | Not compared; no cross-version inference |

**23.6.0-specific conclusions:** the WebKit XPath and serializer conditional null-use defect persists in 23.6.0; the five "image-dimension" sites are not part of WebKit in either the 23.5.0 or 23.6.0 WebKit images. The 23.6.0 applet client images changed bytes, so no 23.5.0 command handoff is transferred.

---

## 10. Corrections to previous reports and to the task premise

1. **Misattribution of five image-dimension sites and `0xcc9c0`.** The addresses `0x4be770`, `0x4be9c0`, `0x4bea98`, `0x4bed04`, `0x4bee80` and `0xcc9c0` do not resolve to the WebKit image. They resolve to PhotoViewer's flat image and are rendering/settings-buffer setup code. The local `23.6_static_surface_triage.md` substitute contains no image-dimension section, so the prior attribution cannot be verified from that file. This changes Area 1's parser finding and reclassifies these sites under Area 3's rendering analysis.
2. **Site count correction.** The 14-function family contains **17** allocation-failure/reuse sites in 23.6.0 (16 in the 13 XPath functions plus 1 in `MarkupAccumulator::serializeNodesWithNamespaces`), not 16 total. The 14-function list itself is correct; any statement that there are only 16 sites across all 14 functions is undercounted by one.
3. **`0xcc9c0` is not a generic libc allocator and is image-specific.** In PhotoViewer it is a thunk to `0xca930`, a custom singleton allocator wrapper. Same numeric addresses in WebKit/systemWeb/openWeb are unrelated code and must not be mixed.
4. **Notifier family scale clarification.** The 23.6.0 `core_3` image has 12,101 direct `BL` instructions to the notifier stub `0x1a9e260` and 11,894 to allocator stub `0x1aa1300`. The 17 confirmed sites are a narrowly mapped WC-01 family, not the total number of allocation/notifier uses. Different signature counts in prior reports are not direct contradictions unless the signature definition is matched.
5. **Album API names absent as literals.** PhotoViewer contains no `GetAlbumFileList`, `LoadAlbumFile`, `IAlbumAccessor`, or `capsrv` literal strings in the decoded image. The presence of `caps:a`/`caps:ss` and one generic interface call does not prove Album file access.
6. **NS site reclassification.** `0xB2C24` is an equality/addressing helper and `0xC7C04` is a fixed-size initialization/zeroing routine; neither is a data-dependent copy. `0xC9570` is a bounded loop dependent on the `0xC96AC` count validation, and `0xEF1C0` has no indirect branch itself; the indirect dispatch is in its callee `0x2561E8` through an unresolved global-object vtable.
7. **Game-title scope.** Only `01008bb00013c000` (`Application`) is a non-system Program in the extracted 23.6.0 tree. Its main is not a usable NSO/NRO, and no other actual game Program NCA/NPDM was present in the analyzed paths. A "game-title `fsp-srv` permission survey" is possible at ACL level, but command-level game behavior is not proven.

---

## 11. Evidence tables (instruction/data excerpts)

### 11.1 Browser / WebKit

| Address (NRO VA, 23.6.0 `core_3`) | Evidence |
|---|---|
| `0x594fe0` | `MarkupAccumulator::serializeNodesWithNamespaces` sink start; `sub sp,sp,#0x90` at `0x594ffc`; stack guard call `bl 0x1a9dfe0` with `w0=0x4000` at `0x59503c`. |
| `0x59527c`-`0x59529c` | `ubfiz x26,x27,#4,#0x20`; `add x0,x26,#0x10`; `bl 0x1aa1330`; `mov x23,x0`; `cbnz x0,#0x595298`; `bl 0x1a9e260`; `stp wzr,w25,[x23]` (null pointer still used). |
| `0x19dd440` | `evaluatePredicate` 23.6.0 notifier site; context: `bl 0x1aa1300; mov x19,x0; cbnz x0,#0x19dd444; mov w0,#0x38; bl 0x1a9e260; fmov d0,d8; mov x0,x19; bl 0x19dbc98`. |
| `0x1a9e260` | Import stub: `adrp x16,#0x20f7000; ldr x17,[x16,#0x750]; add x16,x16,#0x750; b 0x11dc`; prior notifier target `peer_wkc` `0xc2bc` is INFERRED via GOT relocation and peer identity. |
| `0x1aa1300` / `0x1aa1330` | Import stubs: `0x1aa1300`: `adrp x16,#0x20f8000; ldr x17,[x16,#0xfa0]; add x16,x16,#0xfa0; b 0x11dc`; `0x1aa1330`: same with GOT offset `0xfb8`. The serializer uses `0x1aa1330`; the XPath sites use `0x1aa1300`. |
| `0x1aa1330` | Import stub: `adrp x16,#0x20f8000; ldr x17,[x16,#0xfb8]; add x16,x16,#0xfb8; b 0x11dc`; used by serializer allocation. |
| `0x595284` vs `0x595294` | Separately, allocator is called before null test; notifier is called only on null; post-notifier stores have no `cbnz`/`cbz` on `x23`. |
| `peer_wkc` `0xc2bc` / `0xc39c` | Shared 23.5/23.6 notifier: load force flag `0x11e864`, load callback slot `0xf15b0`, return path at `0xc39c` (prior own-disassembly, image hash identical). |

### 11.2 PhotoViewer

| Address (flat VA, 23.6.0) | Evidence |
|---|---|
| `0x4bc5f0` | Large rendering/setup function start; `x27=x0+0x5998` at `0x4bc630-0x4bc634`; `ldr x1,[x20]` where `x20=x25+0x53c` and `x25=x0+0x18fe4` -> `x0+0x19520`; `bl 0x49cee0` at `0x4bc768`. |
| `0x4bc7c4` | `stp w18,w17,[x27,#0x20]` from stack parser output `[sp+0x1b8]`/`[sp+0x1bc]`. |
| `0x4be770` | `add w8,w8,#0x1f`; multiply/`lsl` size; `bl 0xcc9c0` at `0x4be788`; null check `cbz x0,#0x4bf268`; `x20` used later by `0x493090`. |
| `0x4be9c0`-`0x4be9ec` | `ldr w8,[x27,#0x50]`; `madd` by `0x14` plus `0xff`; round/`+0x100`; `str w20,[x28,#0x56c]`; `bl 0xcc9c0`; store `[x28+0x574]`; `cbz x0,#0x4bf264`. |
| `0x4bea98` | `ldr w8,[sp,#0x88]`; `add w8,w8,#1`; mask `0x3fffffe`; `mul w8,w23,w8`; `lsl w20,w8,#6`; `bl 0xcc9c0`. |
| `0x4bed00`-`0x4bed2c` | `lsl w8,w8,#2`; `add w9,w9,#2`; round with `0xff`; `and w20,w8,#0xffffff00`; `str w20,[x28,#0x59c]`; `bl 0xcc9c0`; store `[x28+0x594]`; `cbz`. |
| `0x4bee80`-`0x4beea0` | `madd w8,w23,w8,w23`; `madd w8,w8,#0xc0,#0xff`; `and w21,w8,#0xffffff00`; `bl 0xcc9c0`; `cbz x0,#0x4bf264`; null check before `memset`. |
| `0xcc9c0` -> `0xca930` | `mov x1,x0; adrp x0,#0x87b000; add x0,x0,#0x358; ldr x2,[x0]; br x2`; qword at `0x87b358` = `0xca930`; `0xca930` reads size from `x1`, initializes object via `0xc6d00`, allocates via `0xc6e20`, returns pointer or null. |
| `0x49cee0` | Settings key/value parser: allocates `0x98` via `0xcc9c0`, allocates `0x7530` scratch buffers, parses text lines (`0x6ba7ea` `"\n"`), calls `0x49c7d0` per key/service target. |
| `0x2190c` / `0x219e4` / `0x174778+` | `caps:a`, `caps:ss`, `fsp-srv` acquisition functions; literals at `0x6bf23c`, `0x6bf2ec`, `0x6d7950`; callers `0x209bc`, `0x209ec`; `fsp-srv` xref at `0x1747a4`. |

### 11.3 NS

| Address (flat VA, 23.6.0) | Evidence |
|---|---|
| `0xB2C24` | Prologue; `mov x20,x1; str x1,[x29,#0x18]; ... bl 0xB2ACC; mov x23,x0; mov x22,x1; cmp x0,x21; ... cmp x22,[x21+8]`; no copy loop. |
| `0xC7C04` | Prologue; `add x0,x0,#0x28; mov w1,wzr; mov w2,#0x200; bl 0x2ADEC0`; `add x0,x19,#0x240; mov w2,#0x46d; bl 0x2ADEC0`; later computed tail zero length from `[x19+0x688]`; ends `ret` at `0xC7E40`. |
| `0xC93F8` / `0xC954C`-`0xC957C` | Constructor/init; calls `0xC96AC`; loop copies 0x18-byte records into stack buffer, `stp x8,x9,[x24],#0x10`, bounded by `cmp x20,x23`; then `lsl x2,x22,#4` and `bl 0x2ADD40` at `0xC9594`. |
| `0xC96AC` | Validator/parser: fixed locals, `mov w4,#8` at `0xC9724`, calls `0xAF3DC`; writes counted records to `x20` and stores count at `[x19]`; exact upper-bound enforcement not fully proven. |
| `0xEF1C0` | `sub sp,sp,#0x90`; `mov w8,#0xf3b8; movk w8,#8,lsl#16; add x0,x0,x8; bl 0x2EB30`; `w27=0x65` retry loop; `bl 0x2561E8` at `0xEF25C`; `and w8,w0,#0x3fffff; mov w10,#0xf0ce; movk w10,#7,lsl#16; cmp w8,w10; b.ne 0xEF2D0`; `ldr x2,[x22]; add x1,x19,#0x8f3bc; mov x0,x24; bl 0x2ADD40` at `0xEF294`; `ret` at `0xEF2CC`. |
| `0x2561E8` | Loads `x19=[[0x3AA000+0x608]+8]`; if nonzero calls `blr [x19->0]`; then `blr [x19->0x30]` at `0x256280` with args including x2 length; finally `blr [x19->8]` at `0x2562A0`; indirect targets not resolved statically. |

---

## 12. Unresolved questions and next steps

### Area 1 - Browser/WebKit

- **Unresolved:** whether the retail web applet exposes `XMLSerializer` and the relevant XPath APIs on its JS global; whether the XPath `+0xa0` virtual-dispatch target reaches the mapped caller in 23.6.0; whether the allocator can be made to fail in the affected path; retail values of force-terminate flag and callback slot; whether any other of the 12,101 notifier `BL` uses has an unchecked post-notifier use outside the mapped 14-function family.
- **Next step:** a controlled, instrumented observation on the exact 23.6.0 `core_3` hash (read-only breakpoints at `0xb7e3bc`, `0x594fe0`, `0x19dd440`, `0x19dbc98`; passive reads of `0x11e864`/`0xf15b0`), without inducing retail OOM; and a virtual-dispatch target-resolution trace for the XPath binding.

### Area 2 - Game-title `fsp-srv`

- **Unresolved:** a usable real game Program main binary; game client command IDs/wire frames; mapping to the 23.6.0 FS.kip1 dispatch table; which of the four SystemData package2 images corresponds to the booted 23.6.0 package2; server-side authorization for `fsp-srv` commands.
- **Next step:** obtain/decrypt a verified real game Program main (or a valid NSO/NRO test Program with `fsp-srv`) from the user's own dump, then log service open + CMIF command frames and compare with the extracted FS.kip1 dispatch. Preserve the ACL-only vs command-authorization distinction.

### Area 3 - Album/PhotoViewer

- **Unresolved:** actual `caps:a` method/command IDs used at `0x20a44`; whether any PhotoViewer code path implements `GetAlbumFileList`/`LoadAlbumFile`; whether user/external media can reach a JPEG/PNG/movie decoder; exact decoder functions, dimensions, integrity/MAC checks, error paths; origin of the settings descriptor passed to `0x4c04d0`/`0x49cee0`.
- **Next step:** resolve `caps:a` proxy vtable and all call sites, inspect `nn::capsrv` client command IDs against the documented Album protocol, and trace the settings descriptor owner backward to its loader/resource. Test only with synthetic/benign media in a controlled environment, not by arbitrary SD-card assumptions.

### Area 4 - NS web

- **Unresolved:** exact `0xC96AC` count enforcement beyond capacity 8; full `0x2561E8` global-object type/vtable constructor and the `[x22]` output-length bound at `0xEF294`; the scoped Phase 8 1,074 indirect calls/159 register-indexed operations and request-context vtable contract; per-command NS handlers across the retained 595 child commands.
- **Next step:** re-run the Phase 8 handler inventory with the exact report scope, then classify each indirect target using concrete constructors/vtables and prove or refute each dynamic copy bound. Do not infer all 595 commands from the four sampled sites.

---

## 13. Global self-review

### 13.1 Browser / WebKit - **PARTIAL**

- **Required artifacts found and hashed:** yes. 23.6.0 `webkit_wkc`, `peer_wkc`, `oss_wkc` compressed and decoded; `core_0` comparison; 23.5.0 matching artifacts; applet/client images. All hashes in §3.
- **Total functions/handlers scanned:** heuristic candidate inventory 96,415 functions in `core_3`; 7,006,309 instructions. Raw targeted calls: 12,101 to notifier stub `0x1a9e260`, 11,894 to allocator stub `0x1aa1300`, 382 to `0x1aa1330`.
- **Hotspots found:** 17 mapped allocation/reuse sites across 14 functions; serializer sink chain; notifier/allocator/stack-guard stubs; 5 supposed image-dimension sites (refuted as WebKit).
- **Hotspots deeply reviewed:** all 17 mapped sites, serializer `0x594fe0` alloc/notifier/use sequence, stubs, and the 5 PhotoViewer-corrected sites (with allocator/config parser).
- **Paths closed/refuted:** 23.6.0 XPath site mapping (uniform +0x14d0); serializer allocation arithmetic `capacity*16+0x10`; `0xcc9c0` misattribution; 16-site undercount.
- **Unresolved paths:** page-to-XPath binding; retail JS exposure; runtime notifier return/allocator failure; whether other notifier uses beyond the mapped family are unchecked; security consequence.
- **Input reachability and security consequence proven?** **No.** Static conditional null-use is proven; runtime reachability and impact are not.

### 13.2 Game-title `fsp-srv` permissions - **PARTIAL**

- **Required artifacts found and hashed:** 76 Program NPDMs and mains under `titles/`; the single non-system Program NPDM/main; four 23.6.0 package2 source files and extracted FS.kip1 files. Hashes in §3 and §5.
- **Total functions/handlers scanned:** 76 NPDM ACLs parsed; 54 `fsp-srv` holders; 1 non-system Program main inspected; 4 package2/INI1 structures parsed (FS, Loader, NCM, ProcessManager, sm, spl, boot, and optional PCV/Bus/psc).
- **Hotspots found:** `fsp-srv` ACL rows; unusable game main; four FS.kip1 variants.
- **Hotspots deeply reviewed:** `01008bb00013c000` main/NPDM; package2 header/section decryption and INI1/FS extraction validation.
- **Paths closed/refuted:** ACL inventory and count; coarse-ACL-to-command assumption refuted; game main is not analysable NSO/NRO.
- **Unresolved paths:** actual game command IDs/wire frames; `fsp-srv` dispatch mapping; server authorization; which package2 variant is booted; absence of a real game title in the local dump.
- **Input reachability and security consequence proven?** **No.** Only ACL declarations are proven; the game command path is **MISSING/UNKNOWN**.

### 13.3 Album / PhotoViewer - **PARTIAL**

- **Required artifacts found and hashed:** PhotoViewer NPDM, main, flat image; ACL; service-string xrefs; allocator/config parser bytes. `caps:a`/`caps:ss`/`fsp-srv` literals verified.
- **Total functions/handlers scanned:** heuristic 19,176 functions; 1,724,412 instructions; 441 `BL` sites to `0xcc9c0`; 3 service-string xrefs; 5 named image sites.
- **Hotspots found:** 5 allocation sites; allocator `0xcc9c0`; caller `0x4baea0`; config parser `0x49cee0`; setter `0x4c04d0`; `caps:a`/`caps:ss`/`fsp-srv` acquisition functions.
- **Hotspots deeply reviewed:** all five sites and caller bounds; allocator path `0xcc9c0` -> `0xca930`; config parser; acquisition callers `0x20998`; string/xref negative checks for Album names.
- **Paths closed/refuted:** five-site attribution corrected from WebKit to PhotoViewer; `0xcc9c0` is a custom pool allocator; no literal Album API names; `image/jpeg`/`OpenFile` do not prove reachability; arithmetic is 32-bit wrapped but later size use matches allocation size.
- **Unresolved paths:** actual Album client command; media source; decoder entrypoints/dimensions/MAC/error paths; settings descriptor origin; page/user media reachability.
- **Input reachability and security consequence proven?** **No.** No media-to-decoder path and no security consequence are proven.

### 13.4 NS web deep implementation - **PARTIAL**

- **Required artifacts found and hashed:** NS main/flat/NPDM; `systemWeb` and `openWeb` main/NPDM/flat images; 23.5.0 client hashes for comparison.
- **Total functions/handlers scanned:** heuristic 12,452 candidate functions; 706,686 instructions; whole-image 13,204 `blr/br` and 5,478 register-indexed memory ops; 4 named sites plus caller/callee paths.
- **Hotspots found:** `0xB2C24`, `0xC7C04`, `0xC93F8`/`0xC9570` loop + `0xC96AC`, `0xEF1C0` + `0x2561E8`, and the unresolved global-object vtable.
- **Hotspots deeply reviewed:** all four sites, `0xB2ACC`/`0xB2BBC` calls, `0xC7C04`/`0xC7E40` full function, `0xC96AC` validator and `0xC954C` loop, `0xEF1C0` loop and `0x2561E8` indirect-dispatch function.
- **Paths closed/refuted:** `0xB2C24`/`0xC7C04` dynamic-copy labels refuted; `0xC9570` is a fixed-capacity loop conditional on validator count; `0xEF1C0` has no indirect branch itself; indirect vtable exists deeper in `0x2561E8`.
- **Unresolved paths:** validator bound >8 not fully proven; `0x2561E8` global object/vtable construction and `[x22]` length bound; request-context vtable contract; Phase 8 595-child/1,074-indirect/159-indexed closure not re-derived; per-command safety not generalized.
- **Input reachability and security consequence proven?** **No.** No unsafe copy or indirect target consequence is demonstrated.

### 13.5 Overall self-review statement

- **Confirmed facts** are labeled CONFIRMED STATIC with local path/hash/address/instructions.
- **Strong inferences** (for example GOT-target inference for `wkcMemoryNotifyNoMemoryPeer`, native/rendering pool role of `0xca930`, or the vtable target family) are labeled INFERRED.
- **Speculation** is not used as a finding; unresolved paths are UNKNOWN/MISSING/NOT TESTED.
- **What was not visually or runtime verified:** no browser page was loaded, no applet was executed, no console was attached, no runtime allocation failure was induced, no firmware update was performed, no Nintendo binary was executed, and no Nintendo signature authenticity or installation attribution was established. All decoded/decrypted working files are local analysis artifacts; original firmware files were not modified.
- **No secrets/keys/tokens/personal data** are included. The local `prod.keys` file was used only in memory to derive package2 keys; no key material is reported.

---

*End of report.*
