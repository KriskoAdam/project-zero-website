# AI TASK 7.0 — PEER_WKC HOST-APPLET REGISTRATION COVERAGE

Date: 2026-12-29
Scope: shipped web applet hosts (`systemWeb`, `openWeb`) in the available artifact set from `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch` (builds 23.0.0, 23.5.0, 23.6.0).

## Plain-language summary

The five named input reports do not exist in this workspace. Per the task rules I did not replace them with other reports, so the branches that depend on them are **UNKNOWN**: which five callback setters the earlier work selected, how each host builds/passes/zeroes the callback tables, and whether registration happens exactly once at runtime.

I did run an independent binary-artifact pass on the six available host instances (systemWeb and openWeb for 23.0.0, 23.5.0 and 23.6.0). Verified results:

- All six hosts have an NRR that binds the same five core_3 modules: `peer_wkc`, `webkit_wkc`, `oss_wkc`, `cairo_wkc`, `libfont`. All 30 NRR hashes match locally hashed NRO bytes.
- Each host `main` imports three Peer_WKC callback-related setters (Audio, Net socket-error, VirtualAddress) plus four `wkc_*alloc/free` symbols, each with one JUMP_SLOT relocation.
- Neither host `main` imports any pasteboard symbol. Pasteboard registration symbols, including `wkcPasteboardCallbackSetPeer`, are imported by `webkit_wkc` (13 callback/pasteboard-related Peer_WKC imports per build, each with one JUMP_SLOT).
- Static presence of import/relocation/stub is **not** proof of runtime registration, exactly-once execution, or zero-initialization of tables. No runtime test was done.

**Required verdict: `UNKNOWN`**

`UNKNOWN` is chosen because the five required input reports are absent, so the exact five-setter enumeration, table construction/passing/zeroing, and exactly-once behavior cannot be established without substitution. The partial independent facts below are labeled separately.

---

## 1. Input reports: exact status (no substitution)

Checked in the project workspace `C:\Users\ryad_\Documents\FreeBuff`. All five exact paths are absent (`[FILE_DOES_NOT_EXIST]` from direct read; `glob *peer-wkc*` returned 0 files; recursive filename search returned no match).

| # | Required input path | Status | Effect |
|---|---|---|---|
| 1 | `reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md` | **MISSING** | Five-setter definition/selection and prior caller enumeration = UNKNOWN |
| 2 | `reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md` | **MISSING** | Table construction/zero-init/clear analysis = UNKNOWN |
| 3 | `reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md` | **MISSING** | Provider-side callsite context = UNKNOWN |
| 4 | `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` | **MISSING** | Provider lifecycle context = UNKNOWN |
| 5 | `reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md` | **MISSING** | Lifecycle ownership context = UNKNOWN |

Similarly named files exist in the workspace (for example `PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md` and files under `.pz_tmp/task10_inputs/`). They were **not** read as substitutes for the five named inputs. Workspace files `ARTIFACT_IDENTITY_MATRIX.tsv` / `REPRODUCIBILITY_MANIFEST.tsv` were used only as an optional hash cross-check for the 23.6.0 BrowserDll NRO decode; every hash and count in this report was recomputed locally from the binary files.

Because inputs 1–5 are absent, the exact identity of “all five callback setters” is **UNKNOWN**. The independent pass below therefore enumerates *all* callback/pasteboard-related Peer_WKC imports in each available host and in the bound `webkit_wkc` module, and labels them as such, not as the missing report's five.

## 2. Address conventions

No convention is mixed in a single column. Tables state the convention explicitly.

- **host VA**: load-relative virtual address in the host `main` NSO flat image (`.text` starts at 0, `.rodata` and `.data` at their NSO header memory offsets). Used for host dynsym/JMPREL GOT slots and host code addresses. `host fault` is not claimed.
- **NRO offset**: byte offset relative to the NRO start (also the NRO load-relative address for these core_3 NROs). The MOD0 `DT_*` table values and relocation `r_offset` values are absolute NRO offsets for these files. Used for `webkit_wkc` / `peer_wkc` symbols, GOT slots, stubs, branches, and data hits.
- **file offset**: byte offset in the on-disk artifact (used for NRR fields, NSO header fields, and hashes).
- NRR hash table starts at file offset `0x350` (`HashListOffsetAddress` at `0x340`, `NumHash` at `0x344`, ProgramId at `0x330`, Size at `0x338`, NrrKind at `0x33C`). NRR header offset 0x330 values are `0x0001000000001042` (systemWeb) and `0x0001000000001043` (openWeb).

## 3. Task 1 — Artifact inventory (VERIFIED)

Full machine-readable inventory: `reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_INVENTORY.tsv` (44 rows, 0 missing files). Supporting script: `tools/peer_wkc_host_registration_audit.py`; run log: `reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_AUDIT_RUN.log`.

### 3.1 Host NSO, NPDM, NRR, buildinfo

All hashes are SHA-256 of the named on-disk artifact; sizes in bytes. For 23.0.0/23.5.0 the host NSO is the pre-extracted decompressed NSO (`analysis/certificate_analysis/applet_binaries/<ver>/<host>/decompressed/main.nso`). For 23.6.0 the delivered artifact is the compressed ExeFS `main` inside the firmware NCA (`Firmware_23.6.0/titles/<title>/Program/<nca>/section0/main`); the `.pz_tmp/nifm_acq_work/<host>/main` copy has the same size and SHA-256. The 23.6.0 `main.flat.bin` images were produced by decompressing the NSO segments locally (flagged lz4-compressed segment flags; decoded segment data used for analysis).

| Build | Host | Artifact | Bytes | SHA-256 |
|---|---|---|---:|---|
| 23.0.0 | systemWeb | main (decompressed NSO0, delivered) | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.0.0 | systemWeb | main.npdm | 1,552 | `4729b2d40e07bcda891ad44ba298777904ad3c2e72ff156621aa1f0bbfa55f74` |
| 23.0.0 | systemWeb | modules.nrr | 4,096 | `85a6ac455bb084a2d1e807b1c68630b8cc0dd43386ff944fd0dc3432ef9ff370` |
| 23.0.0 | systemWeb | buildinfo.dat | 129 | `75d83e98261d5942fce004ff137a7fdfe8534c38ec267843a29a15d6d7846771` |
| 23.0.0 | openWeb | main (decompressed NSO0, delivered) | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| 23.0.0 | openWeb | main.npdm | 1,456 | `a5058fe7fcb7577f1a5a719c9993586e52faad3c9828c10092bfec6c22d230cd` |
| 23.0.0 | openWeb | modules.nrr | 4,096 | `2ad51294d6dc7a00d23f641e07fdf2832e4fafc72cc4f219998d59d2bc3d1e80` |
| 23.0.0 | openWeb | buildinfo.dat | 129 | `b2c9bed9214d01336f7a540df49761db1d630d754802be4c807476ea9b1631a7` |
| 23.5.0 | systemWeb | main (decompressed NSO0, delivered) | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| 23.5.0 | systemWeb | main.npdm | 1,552 | `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| 23.5.0 | systemWeb | modules.nrr | 4,096 | `d9c7dedcaa50164af8d95178341c24352d5c72f4344b4c3d5344ad000a35257c` |
| 23.5.0 | systemWeb | buildinfo.dat | 129 | `47ac709b61313f0f25ae1ca4bc633d7f862614beed4ab48634b51aafae86d8e5` |
| 23.5.0 | openWeb | main (decompressed NSO0, delivered) | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| 23.5.0 | openWeb | main.npdm | 1,456 | `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |
| 23.5.0 | openWeb | modules.nrr | 4,096 | `4e92243f8683083a2630fc12842046ec04d52c17c62ab163ff537adc79cbb9fe` |
| 23.5.0 | openWeb | buildinfo.dat | 129 | `7d1f6c152aad20560b90dfb49adf8fa767c42aa897532497cd38cb327e826700` |
| 23.6.0 | systemWeb | main (compressed ExeFS, delivered) | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| 23.6.0 | systemWeb | main.npdm | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| 23.6.0 | systemWeb | modules.nrr | 4,096 | `6d1a1554252f1328112fe428f186da4ca8f68ddab6876bce60e814346dd6baf0` |
| 23.6.0 | systemWeb | buildinfo.dat | 129 | `e0b72d09df7d4d315005716a18e3865601764d6a88dbf9139e98a96024cc031e` |
| 23.6.0 | openWeb | main (compressed ExeFS, delivered) | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| 23.6.0 | openWeb | main.npdm | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| 23.6.0 | openWeb | modules.nrr | 4,096 | `566f085e7e1cf1df23c620747febb12812f4b4a910c27eb84e42ec2b7e02ebbf` |
| 23.6.0 | openWeb | buildinfo.dat | 129 | `a61658d1f7c580c5e59750682dcfec1e4bb4a00638e90c0934ad049d2c97d1dd` |

### 3.2 Bound module artifacts (core_3)

- 23.0.0 and 23.5.0: unpacked NRO files in `analysis/nro_unpacked/<ver>/nro/netfront/core_3/Default/cfi_nncfi/` (`peer_wkc.nro`, `webkit_wkc.nro`, `oss_wkc.nro`, `cairo_wkc.nro`, `libfont.nro`).
- 23.6.0: compressed `BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/<module>.nro.lz4` (raw LZ4 block after a 4-byte uncompressed-size prefix), decoded locally in memory.

| Build | Module | Artifact form | Bytes | SHA-256 |
|---|---|---|---:|---|
| 23.0.0 | peer_wkc | unpacked NRO | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| 23.0.0 | webkit_wkc | unpacked NRO | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| 23.5.0 | peer_wkc | unpacked NRO | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| 23.5.0 | webkit_wkc | unpacked NRO | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| 23.6.0 | peer_wkc | `.nro.lz4` 401,810 B `794974db…b080` → decoded | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| 23.6.0 | webkit_wkc | `.nro.lz4` 16,411,829 B `95b7ef5f…b79a` → decoded | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| 23.6.0 | oss_wkc | decoded | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| 23.6.0 | cairo_wkc | decoded | 479,232 | `d453d0ed9df2a321073652b4b076c851b967e092743af8ce8e79763ca056f78f` |
| 23.6.0 | libfont | decoded | 323,584 | `9485b213a121f789e36d6b1102273ad20c73f71ed921ca94f990eff280117cda` |

Note: `peer_wkc` 23.6.0 decoded bytes are identical to the 23.5.0 `peer_wkc.nro` (same SHA-256). `webkit_wkc` differs in 23.6.0.

### 3.3 Identity distinctions

- **Archive identity**: the exact firmware-tree paths above and their local SHA-256/size were verified by this audit. The `Firmware.23.6.0.zip` archive itself was not re-hashed in this pass (its SHA-256 `aa65bbce…583c` appears in `.pz_tmp/nifm_acq_work/extraction_summary.json`; not independently re-verified here).
- **Internal build consistency**: the 23.6.0 NRR hashes match the locally decoded 23.6.0 core_3 NRO hashes. NSO stored segment hashes in the NSO header were recorded by the script but not compared in this pass; NPDM/NRR signature checks were **not tested**.
- **Nintendo authenticity**: **NOT TESTED** (no signature/certificate verification performed).
- **Physical-console attribution**: **NOT TESTED / UNKNOWN** (no console runtime logs; nothing here is attributed to a physical console).

## 4. Task 5 — Missing applets and builds (explicit)

Available in this artifact set and enumerated:

- Hosts: `systemWeb` (title `0100000000001042`) and `openWeb` (title `0100000000001043`), builds 23.0.0, 23.5.0, 23.6.0 (six host instances).
- Only the core_3 `cfi_nncfi` module variants are bound by these hosts' NRRs; core_3 module images exist for all three builds.

NOT in the enumerated set (absence here means **not enumerated**, not “never registers”):

- Other web applet title directories exist in `Firmware_23.6.0/titles` (`010000000000100a_LibAppletWeb`, `100b_LibAppletShop`, `100f_LibAppletOff`, `1010_LibAppletLns`, `1011_LibAppletAuth`), but no extracted decompressed `main` NSO/NPDM for them was found under the audit artifact set; they were not analyzed.
- Pre-extracted applet binaries (`analysis/certificate_analysis/applet_binaries/`) exist only for 23.0.0 and 23.5.0 (`systemWeb`, `openWeb`); no pre-extracted 23.6.0 applet_binaries folder was used (23.6.0 came from the firmware tree). No other build labels (for example 23.0.1 web applet bytes) were present/enumerated.
- `core_0` NRO variants exist under `BrowserDll` for these builds but were not enumerated; the six NRRs match core_3 hashes, and no NRR hash was left unmatched among the five core_3 modules checked.
- No other web-applet hosts were present in scope.

## 5. Task 3 — NRR binding of each host to peer_wkc / webkit_wkc (VERIFIED)

Source: `reports/peer-wkc-host-registration-coverage/PEER_WKC_NRR_BINDINGS.tsv` (30 rows = 6 hosts × 5 hashes). NRRs are `NrrKind 0`, size 4096, 5 hashes at file offset `0x350`, flagged in the NRR header. Each hash equals SHA-256 of the decoded NRO file.

| Build | Host | NRR ProgramId | peer_wkc hash bound | webkit_wkc hash bound | Hashes matched |
|---|---|---|---|---|---:|
| 23.0.0 | systemWeb | `0x100000000001042` | `00d7a18a…dece` | `dc479958…db9a` | 5/5 |
| 23.0.0 | openWeb | `0x100000000001043` | `00d7a18a…dece` | `dc479958…db9a` | 5/5 |
| 23.5.0 | systemWeb | `0x100000000001042` | `c4426f6f…8e8a` | `fb7d856a…3892` | 5/5 |
| 23.5.0 | openWeb | `0x100000000001043` | `c4426f6f…8e8a` | `fb7d856a…3892` | 5/5 |
| 23.6.0 | systemWeb | `0x100000000001042` | `c4426f6f…8e8a` | `40cd225a…40f3` | 5/5 |
| 23.6.0 | openWeb | `0x100000000001043` | `c4426f6f…8e8a` | `40cd225a…40f3` | 5/5 |

Full hashes for all modules and hash-index order are in the TSV. For 23.6.0 the peer_wkc hash is the same as 23.5.0 (`c4426f6f…8e8a`) and the webkit_wkc hash is the new 23.6.0 decoded hash (`40cd225a…40f3`). No NRR hash was unmatched.

## 6. Task 2 — Independent imports, relocations, callsite observations (PARTIAL)

This is an independent artifact pass. It does **not** replace the missing reports and does **not** claim to know which five setters those reports named.

Parsing method (reproducible in `tools/peer_wkc_host_registration_audit.py`):

- Host: NSO0 header → `.rodata`-relative `dynstr`/`dynsym`; flat host image; 16-byte dynamic entries located by `DT_SYMTAB == dynsym VA`; `DT_JMPREL`/`DT_PLTRELSZ` and `DT_RELA`/`DT_RELASZ` relocations; GOT-slot references found by ADRP+LDR in `.text`; callsites found by BL and B targets to the referencing stub.
- NRO: MOD0 → dynamic table (`DT_SYMTAB`, `DT_STRTAB`, `DT_JMPREL`, `DT_RELA`), dynsym `st_shndx == 0` for imports; same ADRP+LDR and BL/B scan over the module image.
- No imports from the missing reports, no symbol names taken from prior reports.

### 6.1 Host `main` imports from Peer_WKC (VERIFIED at static level)

Every host imports the same 7 `wkc*` undefined symbols: three callback-related setters and four allocator functions. Each has exactly one `JMPREL` relocation with `r_type 0x402` (R_AARCH64_JUMP_SLOT). The complete table (42 rows = 6 hosts × 7 symbols) is `PEER_WKC_HOST_IMPORTS_RELOCS.tsv`.

Callback-related host imports (host VA convention):

| Build | Host | Symbol | dynsym idx | GOT slot (host VA) | Stub ADRP (host VA) | BL callsites (host VA) | B tail sites (host VA) |
|---|---|---|---:|---|---|---|---|
| 23.0.0 | systemWeb | `wkcAudioCallbackSetPeer` | 386 | `0xb82c00` | `0x8f9030` | — | `0x8127d4` |
| 23.0.0 | systemWeb | `wkcNetSetSocketErrorCallbackPeer` | 64 | `0xb821f8` | `0x8f7c20` | `0x7410bc` | — |
| 23.0.0 | systemWeb | `wkcSetVirtualAddressCallbackEnabledPeer` | 26 | `0xb820c8` | `0x8f79c0` | `0x72e7ac` | — |
| 23.0.0 | openWeb | `wkcAudioCallbackSetPeer` | 146 | `0xb7c488` | `0x8f3920` | — | `0x767bdc` |
| 23.0.0 | openWeb | `wkcNetSetSocketErrorCallbackPeer` | 546 | `0xb7d108` | `0x8f5220` | `0x8bdae8` | — |
| 23.0.0 | openWeb | `wkcSetVirtualAddressCallbackEnabledPeer` | 181 | `0xb7c5a0` | `0x8f3b50` | `0x7f7ac4` | — |
| 23.5.0 | systemWeb | `wkcAudioCallbackSetPeer` | 293 | `0xb88920` | `0x8fe1a0` | — | `0x7a9254` |
| 23.5.0 | systemWeb | `wkcNetSetSocketErrorCallbackPeer` | 369 | `0xb88b80` | `0x8fe660` | `0x838b24` | — |
| 23.5.0 | systemWeb | `wkcSetVirtualAddressCallbackEnabledPeer` | 506 | `0xb88fc0` | `0x8feee0` | `0x880c58` | — |
| 23.5.0 | openWeb | `wkcAudioCallbackSetPeer` | 112 | `0xb81378` | `0x8f8ea0` | — | `0x86a7c4` |
| 23.5.0 | openWeb | `wkcNetSetSocketErrorCallbackPeer` | 297 | `0xb81940` | `0x8f9a30` | `0x7c52b8` | — |
| 23.5.0 | openWeb | `wkcSetVirtualAddressCallbackEnabledPeer` | 456 | `0xb81e30` | `0x8fa410` | `0x86f748` | — |
| 23.6.0 | systemWeb | `wkcAudioCallbackSetPeer` | 458 | `0xb88e48` | `0x8febf0` | — | `0x86b394` |
| 23.6.0 | systemWeb | `wkcNetSetSocketErrorCallbackPeer` | 499 | `0xb88f90` | `0x8fee80` | `0x8ae240` | — |
| 23.6.0 | systemWeb | `wkcSetVirtualAddressCallbackEnabledPeer` | 477 | `0xb88ee0` | `0x8fed20` | `0x8a1b58` | — |
| 23.6.0 | openWeb | `wkcAudioCallbackSetPeer` | 117 | `0xb813a0` | `0x8f8ef0` | — | `0x760334` |
| 23.6.0 | openWeb | `wkcNetSetSocketErrorCallbackPeer` | 460 | `0xb81e58` | `0x8fa460` | `0x87afc0` | — |
| 23.6.0 | openWeb | `wkcSetVirtualAddressCallbackEnabledPeer` | 139 | `0xb81450` | `0x8f9050` | `0x7677e4` | — |

Additional host imports (same relocation pattern, one JUMP_SLOT each): `wkc_malloc`, `wkc_malloc_aligned`, `wkc_free`, `wkc_malloc_crashonfailure` (addresses in TSV).

Host `main` has **no** dynsym entry and no JUMP_SLOT for `wkcPasteboardCallbackSetPeer` or any other pasteboard symbol. This is absence of a direct host import in the enumerated `main` binaries only; it is **not** evidence that the host never causes pasteboard registration (registration can pass through the bound `webkit_wkc` module or through runtime table setup not visible as a host dynsym import).

Callsite caveat: “BL” and “B tail” are static branch instructions whose target is the PLT-style stub (`adrp x16, page; ldr x17, [x16, #slot]; add x16, x16, #slot; b <shared resolver>`). For example, 23.5.0 systemWeb stub `0x8fe1a0` for `wkcAudioCallbackSetPeer` is reached by the B at `0x7a9254`; the Net socket-error stub `0x8fe660` is reached by BL at `0x838b24`; the VirtualAddress stub `0x8feee0` is reached by BL at `0x880c58`. These static sites show reachability of the import stub in linked code, not that the callback executes at runtime, how many times it executes, or what table contents it writes.

### 6.2 `webkit_wkc` imports from Peer_WKC — callback/pasteboard-related (VERIFIED at static level)

For each build, `webkit_wkc` imports 13 callback/pasteboard-related `wkc*Peer` symbols; each has exactly one `JMPREL` reloc (`r_type 0x402`). Complete rows (39 = 3 builds × 13 symbols) are in `PEER_WKC_WEBKIT_IMPORTS_RELOCS.tsv`.

23.5.0 example (NRO offset convention; 23.0.0 and 23.6.0 have the same set with shifted addresses):

| Symbol | dynsym idx | GOT slot (NRO off) | Stub ADRP (NRO off) | BL callsites | B tail to stub |
|---|---:|---|---|---|---|
| `wkcDrawContextSetCallbacksPeer` | 387 | `0x20f6c68` | `0x1a9d7c0` | `0x1156d24` | — |
| `wkcNetSetPrefetchDNSCallbackPeer` | 1145 | `0x20f9848` | `0x1aa2f80` | — | `0x1a983c0` |
| `wkcNetSetIsNetworkAvailableCallbackPeer` | 1149 | `0x20f9868` | `0x1aa2fc0` | — | `0x1a983e0` |
| `wkcLayerInitializeCallbacksPeer` | 1196 | `0x20f99e0` | `0x1aa32b0` | — | `0x1a98fec` |
| `wkcFileCallbackSetPeer` | 1202 | `0x20f9a10` | `0x1aa3310` | — | `0x1a99574` |
| `wkcMediaPlayerCallbackSetPeer` | 1203 | `0x20f9a18` | `0x1aa3320` | — | `0x1a9957c` |
| **`wkcPasteboardCallbackSetPeer`** | **1204** | **`0x20f9a20`** | **`0x1aa3330`** | **—** | **`0x1a99584`** |
| `wkcThreadCallbackSetPeer` | 1205 | `0x20f9a28` | `0x1aa3340` | — | `0x1a9958c` |
| `wkcPasteboardClearPeer` | 971 | `0x20f7f00` | `0x1a9fcf0` | — | `0x194a7b0` |
| `wkcPasteboardWritePlainTextPeer` | 972 | `0x20f7f08` | `0x1a9fd00` | `0x194a838`, `0x194a85c` | — |
| `wkcPasteboardWriteURIPeer` | 973 | `0x20f7f10` | `0x1a9fd10` | `0x194a9c0`, `0x194a9ec` | — |
| `wkcPasteboardWriteImagePeer` | 974 | `0x20f7f18` | `0x1a9fd20` | `0x194abb4` | — |
| `wkcPasteboardIsFormatAvailablePeer` | 975 | `0x20f7f20` | `0x1a9fd30` | — | `0x194ac00` |

Notes on that table:

- The “B tail to stub” column records the address of an unconditional `B` instruction whose target is that row's Stub ADRP address; the “BL callsites” column records addresses of `BL` instructions to the same stub. Full per-build values for 23.0.0 and 23.6.0 are in the TSV.
- The PLT-style stub for `wkcPasteboardCallbackSetPeer` in 23.5.0 is at NRO offset `0x1aa3330`; it has a B (tail-branch) at `0x1a99584` (`b #0x1aa3330`). That thunk address occurs once as an 8-byte value in the module's data/relocation region at NRO offset `0x1ad3478`; I did not decode which table/structure consumes it. No direct BL/B callsite to the thunk address `0x1a99584` itself was found in the module text by this scan. Therefore I do **not** claim runtime reachability or a registration call for pasteboard. That remains **NOT TESTED / UNKNOWN**.
- Same pattern in 23.0.0 and 23.6.0: every one of the 13 symbols has one GOT slot and one stub; the seven other setter-like symbols (`wkcNetSetPrefetchDNSCallbackPeer`, `wkcNetSetIsNetworkAvailableCallbackPeer`, `wkcLayerInitializeCallbacksPeer`, `wkcFileCallbackSetPeer`, `wkcMediaPlayerCallbackSetPeer`, `wkcPasteboardCallbackSetPeer`, `wkcThreadCallbackSetPeer`) have 0 BL and 1 B to the stub; `wkcDrawContextSetCallbacksPeer` has 1 BL; pasteboard write operations have BL callsites in the ranges shown in the TSV.

### 6.3 `peer_wkc` exports (VERIFIED at static symbol level)

`peer_wkc` defines the callback/pasteboard Peer entry points (NRO VA from its dynsym; full list in `PEER_WKC_PEER_EXPORTS.tsv`, 69 rows across the 3 builds, 23.5.0 and 23.6.0 identical in symbol values because their NRO bytes match). 23.5.0/23.6.0 examples:

- `wkcPasteboardCallbackSetPeer` `0xe18c` (size `0x28`)
- `wkcPasteboardReadPlainTextPeer` `0xe10c`, `wkcPasteboardReadHTMLPeer` `0xe12c`, `wkcPasteboardReadHTMLURIPeer` `0xe14c`, `wkcPasteboardWritePlainTextPeer` `0xe098`, `wkcPasteboardWriteHTMLPeer` `0xe0b4`, `wkcPasteboardWriteURIPeer` `0xe0d4`, `wkcPasteboardWriteImagePeer` `0xe0f0`, `wkcPasteboardIsFormatAvailablePeer` `0xe16c`, `wkcPasteboardClearPeer` `0xe07c`
- `wkcFileCallbackSetPeer` `0xad10`, `wkcMediaPlayerCallbackSetPeer` `0xb30c`, `wkcThreadCallbackSetPeer` `0x125e8`, `wkcAudioCallbackSetPeer` `0x8e24`, `wkcNetSetSocketErrorCallbackPeer` `0xf218`, `wkcNetSetIsNetworkAvailableCallbackPeer` `0xf208`, `wkcNetSetPrefetchDNSCallbackPeer` `0xf1e0`, `wkcSetVirtualAddressCallbackEnabledPeer` `0xaa20`, `wkcDrawContextSetCallbacksPeer` `0x5d34`, `wkcLayerInitializeCallbacksPeer` `0x7218`, `wkcSetLoggingCallbackPeer` `0xf868`, `wkcSetReportAllocFailureCallbackPeer` `0xf7b0`

23.0.0 has the same set of setter exports (values differ; see TSV). This establishes that the setter symbols exist in every bound peer_wkc, not that any host-associated table is constructed or passed.

## 7. Task 4 / Task 6 — What is constructed, passed, zeroed, cleared; concept separation

**UNKNOWN** for the required question for every callback table:

| Question | Status | Reason |
|---|---|---|
| Which five setters were under study? | **UNKNOWN** | Inputs 1–5 absent; no substitution. Independent pass lists 3 host imports + 13 webkit callback/pasteboard imports, which is not claimed to be the five. |
| Which host constructs each Peer_WKC callback table? | **UNKNOWN** | No table construction/clear analysis from the named reports; this pass only verified imports/relocations and PLT-style stubs. |
| Which host passes the table to which setter? | **UNKNOWN** | Only static import/relocation and branch sites to stubs; no verified argument/table flow. |
| Which table is left zero-initialized? | **UNKNOWN** | Not established statically or dynamically. |
| Which table is cleared? | **UNKNOWN** | Not established. |
| Registration presence (static import/relocation) | **VERIFIED only for presence**: host main imports Audio/NetSocketError/VirtualAddress setters; webkit_wkc imports Pasteboard/File/MediaPlayer/Thread/Net/Layer/DrawContext setters and pasteboard ops | See §6; does not prove table registration. |
| Exactly-once behavior | **NOT TESTED / UNKNOWN** | No runtime instrumentation; static BL/B counts show one static site per setter stub in the scanned code, but that is not proof of exactly-once execution. |
| Runtime reachability of callback registration | **NOT TESTED / UNKNOWN** | No console/runtime logs; no emulator execution; `wkcPasteboardCallbackSetPeer` has a thunk/stub and a data occurrence but no verified link from code to that thunk was decoded. |

Task 6 separation:

1. **Applet identity**: `systemWeb` (`0100000000001042`) and `openWeb` (`0100000000001043`) are distinct host programs; each has its own NSO, NPDM, NRR, and build label. NRR ProgramId matches the title ID. Host `main` binaries differ between systemWeb and openWeb within each build.
2. **Registration presence**: separated into (a) host `main` dynsym/JMPREL imports (3 callback-related Peer_WKC setters), and (b) bound `webkit_wkc` dynsym/JMPREL imports (13 callback/pasteboard-related Peer_WKC symbols including `wkcPasteboardCallbackSetPeer`). These are static presence facts only.
3. **Exactly-once behavior**: NOT TESTED; static single-stub/single-thunk pattern is not proof.
4. **Runtime reachability**: NOT TESTED; no benign runtime check was performed and no complete data-flow chain was established.

## 8. Counter-evidence, limits, and missing prerequisites

- **Input absence is the main blocker**: five required reports are missing. If they exist elsewhere out of scope, they were not present at the exact paths and were not substituted.
- **Webkit is shared per build**: `webkit_wkc` 23.0.0/23.5.0/23.6.0 hashes are identical across systemWeb and openWeb NRRs, so any webkit-side Peer_WKC import or table setup is shared across both applets of that build. This is an inference from the NRR hash equality (VERIFIED) and does not imply same runtime behavior.
- **`peer_wkc` 23.6.0 equals 23.5.0 bytes** (`c4426f6f…`), while `webkit_wkc` changed in 23.6.0 (`40cd225a…`). Do not treat 23.6.0 as a new peer_wkc build without noting this identity.
- **No callsite found does not mean unreachable**: absence of direct BL/B to a thunk/setter in this scan is limited to the scanned code patterns (ADRP+LDR, B, BL). Indirect calls, runtime-resolved pointers, data tables, and callbacks invoked through function-pointer structures were not fully decoded. `wkcPasteboardCallbackSetPeer`'s thunk address appears in a data/relocation region; its consumer is not established.
- **No exploit/jailbreak/crash claim**: nothing in this report supports a crash, exploit primitive, privilege escalation, or jailbreak. The findings are static import/relocation/binding facts.
- **No console testing** was done. No runtime checks were done at all in this pass.
- **Address conventions**: host VAs and NRO offsets are not interchangeable. The tables label each.

## 9. Deliverables

| File | Content |
|---|---|
| `PEER_WKC_HOST_REGISTRATION_COVERAGE.md` | This report |
| `PEER_WKC_HOST_INVENTORY.tsv` | 44 artifact rows: build, role, path, bytes, SHA-256, status (0 missing) |
| `PEER_WKC_NRR_BINDINGS.tsv` | 30 rows: per-host NRR header fields and each hash matched to module |
| `PEER_WKC_HOST_IMPORTS_RELOCS.tsv` | 42 rows: host `main` Peer_WKC imports, JMPREL relocation, GOT slot, stub, BL/B sites |
| `PEER_WKC_WEBKIT_IMPORTS_RELOCS.tsv` | 39 rows: `webkit_wkc` callback/pasteboard imports, JMPREL relocation, GOT slot, stub, BL/B sites |
| `PEER_WKC_PEER_EXPORTS.tsv` | 69 rows: `peer_wkc` callback/pasteboard exports and NRO VAs |
| `PEER_WKC_HOST_AUDIT_SUMMARY.json` | Machine-readable summary counts and per-host NRR summary |
| `PEER_WKC_HOST_AUDIT_RUN.log` | Script run output |
| `tools/peer_wkc_host_registration_audit.py` | Reproducible independent audit script (reads firmware artifacts; creates tables in `.pz_tmp/peer_wkc_host_audit/`) |

Supporting table copies are also under `reports/peer-wkc-host-registration-coverage/`; the output report itself is at the project root (`FreeBuff/PEER_WKC_HOST_REGISTRATION_COVERAGE.md`).

## 10. Self-review

Checklist against the original prompt:

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Inventory all available web applet NSOs/NPDMs and build labels; record hashes and sizes | **DONE** | §3, `PEER_WKC_HOST_INVENTORY.tsv` (44 rows; 6 host main NSOs, 6 NPDMs, 6 NRRs, 6 buildinfo, 5 core_3 NROs × 3 builds, decoded 23.6.0 rows) |
| 2 | Enumerate imports, relocations, callsites for all five setters in every host | **PARTIAL** | §6: all Peer_WKC imports + JMPREL relocs + ADRP/LDR stubs + BL/B sites enumerated in 6 host mains (42 rows) and bound `webkit_wkc` (39 rows). The “five setters” identity is **UNKNOWN** (inputs 1–5 missing); no substitution. |
| 3 | Bind each host to exact peer_wkc/webkit_wkc NRO hashes using NRR or local evidence | **DONE** | §5, `PEER_WKC_NRR_BINDINGS.tsv`: 6 hosts × 5 hashes = 30/30 matched to locally decoded core_3 NRO SHA-256; 0 unmatched |
| 4 | Determine which callback tables are constructed, passed, zero-initialized, cleared by each host | **UNKNOWN** | §7: prerequisite reports missing; no static/dynamic proof established |
| 5 | Absence scoped to enumerated artifact set; list missing applets/builds explicitly | **DONE** | §4 lists available set and explicitly lists unenumerated applet titles (LibAppletWeb/Shop/Off/Lns/Auth), missing 23.6.0 pre-extracted applet_binaries, core_0, other builds |
| 6 | Separate applet identity, registration presence, exactly-once, runtime reachability | **PARTIAL** | §7 separates all four; identity and static presence VERIFIED; exactly-once and runtime reachability NOT TESTED/UNKNOWN |
| 7 | Required verdict one of the three | **DONE** | `UNKNOWN` at top; matches evidence (missing named inputs; no defect/exploit claim) |
| 8 | Work only from exact named reports/artifacts; absent input → UNKNOWN, no substitution | **DONE** | §1 records all five exact paths missing; shortcut reports not read/substituted; binary artifacts read directly and hashed |
| 9 | Record filename, build label, byte size, SHA-256; distinguish identity types | **DONE** | §3.1–§3.3 and inventory TSV; authenticity/physical-console attribution marked NOT TESTED/UNKNOWN |
| 10 | State address convention for every address; do not mix | **DONE** | §2 and every table column labels host VA / NRO offset / file offset |
| 11 | Cite report section, path, hash, instruction, test or log for every material claim | **DONE** | Sections cite TSVs, script, hashes, and specific instruction addresses (e.g., 23.5.0 systemWeb `0x8fe1a0`, `0x8fe660`, `0x8feee0`; webkit 23.5.0 `0x1aa3330`, `0x1a99584`, data hit `0x1ad3478`) |
| 12 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence/missing prerequisites | **DONE** | Labels throughout; §8 lists blockers and non-claims |
| 13 | No vulnerability/crash/exploit/jailbreak claim without proof; no console testing | **DONE** | §8 explicit; no console test performed |
| 14 | Deliver named Markdown report + supporting tables/scripts/logs | **DONE** | `PEER_WKC_HOST_REGISTRATION_COVERAGE.md`, tables/script/log listed in §9 |
| 15 | Short plain-language summary and self-review checklist at end | **DONE** | Summary near top; this section at end |

Honest notes on what I did not do:

- I did not analyze any binary “by hand” beyond the reproducible scripts; all counts/hashes/addresses above were recomputed from the files by `tools/peer_wkc_host_registration_audit.py` and verified in its TSV output.
- I did not verify NPDM/NRR signatures, did not re-hash the firmware ZIP, and did not compare NSO stored segment hash fields (recorded only).
- I did not determine which table consumes the `wkcPasteboardCallbackSetPeer` thunk address or whether any registration executes; those remain UNKNOWN/NOT TESTED.
- The verdict is `UNKNOWN`, not `HOST_COVERAGE_COMPLETE_FOR_SCOPE` or `REGISTRATION_PARTIAL`, because the named inputs needed to scope and complete the required five-setter/table analysis are absent.
