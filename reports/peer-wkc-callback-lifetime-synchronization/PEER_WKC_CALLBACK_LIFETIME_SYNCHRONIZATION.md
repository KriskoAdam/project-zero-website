# PEER_WKC Callback Lifetime and Teardown Synchronization

**Task:** AI TASK 8.0 — Peer_WKC callback lifetime and teardown synchronization
**Date:** 2026-12-29
**Method:** Document-level reconciliation and consistency check of the exact named reports. No binary was disassembled, executed or re-hashed in this task. No console or emulator was used.
**Required verdict:** **PARTIAL**

Short report names used below:

| Short name | Exact input path |
|---|---|
| T7 | `reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md` |
| T8 | `reports/peer-wkc-provider-teardown-lifetime/PEER_WKC_PROVIDER_TEARDOWN.md` |
| T3 | `reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md` |
| T2-OWN | `reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md` |
| T1-LIFE | `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` |

---

## Plain-language summary

The callback tables live in the `peer_wkc` module. The host browser applet builds them and passes them in at startup. For four tables (File, MediaPlayer, Audio, Thread), the reports show that every non-empty field is a function pointer into the applet's own code, which stays loaded for the whole process. No heap object or context pointer is in those four tables. So those function pointers do not dangle. This answers the main lifetime worry from Phase 2 for that scope.

The rest is not proven. Two of the five reports do not trace provider destruction or module unload. No report shows a lock, atomic operation, reference count, thread rule or drain of in-flight calls. Only the Pasteboard setter is described instruction by instruction, and only for 23.6.0. Its external caller is unknown. The host-coverage report is absent.

A callback probably cannot race with table replacement during normal startup, but the inputs do not prove that callers run only once, on one thread, before any consumer starts. No lifetime gap, use-after-free or race is proven. No such claim is made.

---

## 1. Input availability and artifact identity

### 1.1 Exact report files present

The local project clone of the project-zero website repository is at `.pz_tmp/repo`. Its `origin/main` was updated by `git fetch` during this task: from `045ef53d6b4c4e03ad92d9d5d6c8b6157b13e6f2` to `398110371e0029623c1e1c7634c239241537e919` (2026-12-29 10:21:44 +0100). The working tree had no `reports/` files. The files were read from the git object store at commit `398110371e0029623c1e1c7634c239241537e919`.

| Exact input path | Present | Bytes | SHA-256 of extracted file | Git blob | First added / last changed |
|---|---|---:|---|---|---|
| `reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md` | Yes | 26,321 | `e26a823fb260828d1d93b56ee93cdda623692170ec56f335c1d4c69f4d529443` | `64067d68ca0f6876e664619af3b3441faf58bcc0` | `967ddee` 2026-12-29 05:10:37 / `e3447c0` 2026-12-29 10:14:01 |
| `reports/peer-wkc-provider-teardown-lifetime/PEER_WKC_PROVIDER_TEARDOWN.md` | Yes | 6,720 | `d55f786a0e723b0f688baef67bdcab790e74c97bbbdbb26f1260b8c5cae5b1fa` | `c7ad487d73fbe6d8e3d60ddb90a59aebd29eba3b` | `31e804b` 2026-12-29 01:37:00 / `a07078d` 2026-12-29 01:41:36 |
| `reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md` | Yes | 29,037 | `92b4a529f172a31f02a411cbd47fa0f48f3730fde4b2d04c133a2b78e81b05fe` | `6f699796371ad74cc04f7540516fc700a823982b` | `9beb02d` 2026-12-28 19:41:49 / same |
| `reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md` | Yes | 18,931 | `71eaf6fdcaf592df14ae929210582dd74e53f8dea547ce4d7f0db76bff3b90ca` | `6540fe49be5e4d930ba2ac58aef6f8b6d0570200` | `9beb02d` 2026-12-28 19:41:49 / same |
| `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` | Yes | 21,051 | `dfbb3831672490bb6f3c4d360f856f8a0f8360b829dd4f05163f381a5b3ae219` | `9b06fd276dd38e6c76e1cb7d8277add11fcc141d` | `9beb02d` 2026-12-28 19:41:49 / same |
| `reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md` | **No** | — | — | — | Not in tree at `3981103`; no file with "host-registration" in its path |

Notes:

- **VERIFIED (this task):** sizes and hashes above were computed on the extracted files. T1-LIFE has the same SHA-256 (`dfbb3831…`) that T2-OWN §2 lists for the Phase 1 report it reviewed. T3, T2-OWN and T1-LIFE are unchanged between local commits `045ef53` and `3981103`.
- **VERIFIED (this task):** T7 and T8 were absent at local `origin/main` `045ef53`. They appeared after fetching `3981103` (T8 added 01:37, T7 added 05:10 on 2026-12-29). T8's own text says its inputs were missing when it was written and was later given a correction note; the correction keeps the UNKNOWN verdict.
- **UNKNOWN / stopped branch:** host-registration coverage. The optional T6 input does not exist at the inspected commit. The branch "which hosts register which tables" stays UNKNOWN for any host or variant not covered by T3/T7.

### 1.2 Report dates and version scope

| Report | Header date / label | Firmware or build scope in the report |
|---|---|---|
| T7 | 2026-12-29; "AI TASK 7.0", verdict PARTIAL | BrowserDll 23.6.0 `peer_wkc` and `webkit_wkc`, core_3 and core_0; Pasteboard setter only |
| T8 | 2026-12-29; required verdict UNKNOWN | No firmware conclusion; inventory of 23.0.0/23.5.0 `peer_wkc` disassembly files |
| T3 | 2026-12-22 header; "TASK 3.0", verdict TABLE_LITERAL_RECOVERED | 23.0.0 and 23.5.0, core_3; hosts `systemWeb`/`openWeb`; top correction dated 2026-12-27 |
| T2-OWN | "Phase 2", verdict UNKNOWN; top correction dated 2026-12-27 | 23.0.0 and 23.5.0 core_3 `peer_wkc`; scope statement says Phase 1 follows up |
| T1-LIFE | "Phase 1"/Phase 2 follow-up, verdict UNKNOWN | 23.0.0 and 23.5.0 core_3 (strongest detail for 23.5.0 core_3); 23.0.0/23.5.0 core_0 hash-checked |

### 1.3 Binary artifacts cited by the reports (not available as named inputs, not re-hashed here)

The task inputs are reports only. I did not possess, open or hash the NRO/NSO binaries in this task. The values below are copied from the named reports and are **report-cited, not independently verified**. They are listed for traceability.

| Artifact (as named in the report) | Build / core | Bytes | SHA-256 | Cited in |
|---|---|---:|---|---|
| `peer_wkc.nro` core_3 | BrowserDll 23.0.0 | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | T2-OWN §2, T1-LIFE §2, T3 §2.1 |
| `peer_wkc.nro` core_3 | BrowserDll 23.5.0 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | T2-OWN §2, T1-LIFE §2, T3 §2.1 |
| `peer_wkc.nro` core_0 | BrowserDll 23.0.0 | 1,064,960 | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` | T1-LIFE §2 |
| `peer_wkc.nro` core_0 | BrowserDll 23.5.0 | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` | T1-LIFE §2 |
| `peer_wkc_core3_23.6.0.nro` (decoded) | BrowserDll 23.6.0, core_3 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | T7 §2 |
| `peer_wkc_core0_23.6.0.nro` (decoded) | BrowserDll 23.6.0, core_0 | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` | T7 §2 |
| `webkit_wkc.nro` core_3 | BrowserDll 23.0.0 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | T3 §2.1 |
| `webkit_wkc.nro` core_3 | BrowserDll 23.5.0 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | T3 §2.1 |
| `webkit_wkc_23.6.0.nro` (decoded) | BrowserDll 23.6.0, core_3 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | T7 §2 |
| `webkit_wkc_core0_23.6.0.nro` (decoded) | BrowserDll 23.6.0, core_0 | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | T7 §2 |
| `systemWeb/exefs/main` (NSO0) | 23.0.0, ProgramId `0100000000001042` | 7,011,452 | `10b7957ea3f279522f99108482015692c22c9e792247eabf7ba345faf3ea971b` | T3 §2.1 |
| `systemWeb/decompressed/main.nso` | 23.0.0 | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` | T3 §2.1 |
| `openWeb/exefs/main` (NSO0) | 23.0.0, ProgramId `0100000000001043` | 6,998,208 | `1ce4eb93cce399e9bc4aef29eda21d5c3f74a32711c85dad448e10c2e2f7818c` | T3 §2.1 |
| `buildinfo.dat` | 23.6.0, revision 56242, netfront_3 3.31.19 | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` | T7 §2 |

Cross-report consistency observation (**INFERRED**, not independently verified): the 23.6.0 `peer_wkc` hashes in T7 equal the 23.5.0 `peer_wkc` hashes in T1-LIFE/T2-OWN for the matching core. This supports payload identity between those labels, as T7 §2 also records from another report. It does not prove authenticity or console attribution.

Other referenced artifacts, copied from reports:

- T3 §2.2 build origin from `buildinfo.dat` and NPDM: `systemWeb`/`openWeb` 23.0.0 nup_version 23.0.0, revision 55481, netfront_3 3.31.11, build date 2026-08-21; 23.5.0 revision 56238, netfront_3 3.31.18, build date 2026-10-26; all `platform:NX64`, `configuration:Release`.
- T3 §2.3: each applet `romfs/.nrr/modules.nrr` lists the core_3 hashes of `peer_wkc`, `libfont`, `cairo_wkc`, `oss_wkc`, `webkit_wkc`, and none of core_0. T3 concludes core_3 is the shipping variant.
- T7 §2 packed-file and `buildinfo` provenance (from a non-named report/manifest, not re-extracted by T7): `peer_wkc.nro.lz4` 23.6.0 core_3 401,810 bytes SHA-256 `794974db…`; core_0 586,941 bytes `a88fbfd3…`; `webkit_wkc.nro.lz4` core_3 16,411,829 bytes `95b7ef5f…`; core_0 9,661,180 bytes `316677eb…`; `buildinfo.dat` 23.6.0 revision 56242, netfront_3 3.31.19, date 2026-11-25 22:49:30 (T7 gives "date:2026-11-25 22:49").
- T8 evidence inventory (peer_wkc disassembly text files, only inventoried, not used for behavior): `core_0_23.0.0_peer_wkc.disasm` 1,653,227 bytes `ac926c3d…`; `core_0_23.5.0_peer_wkc.disasm` 1,653,227 bytes `afaa9d36…`; `core_3_23.0.0_peer_wkc.disasm` 1,302,143 bytes `8125aade…`; `core_3_23.5.0_peer_wkc.disasm` 1,174,415 bytes `0a5ca1a6…`.

### 1.4 Identity levels (kept separate)

- **Archive identity:** VERIFIED only for the five report files by the SHA-256 values in §1.1. For NRO files, archive identity is report-cited only (not re-hashed here).
- **Internal build consistency:** T7 §2 records that all four 23.6.0 binaries match the 23.6.0 BrowserDll provenance and that core_3/core_0 differ in size, layout and CFI style as expected. T3 §2.2/§2.3 records matching build metadata and NRR hash binding for 23.0.0/23.5.0. Both are report observations, not checked here.
- **Nintendo authenticity:** NOT TESTED. T3, T2-OWN, T1-LIFE, T7 and T8 all say no signature check was made. T2-OWN/T1-LIFE explicitly mark signed-NCA authenticity UNKNOWN.
- **Physical-console attribution:** NOT TESTED. T7 §2 and T8 say no console was contacted.

---

## 2. Address conventions

Each address in this report is quoted with the convention its source uses. I do not convert or merge them.

| Source | Convention stated by the source | Examples as printed by the source |
|---|---|---|
| T7 | **NRO VA only** = byte offset in decoded `.nro` file = offset from module base; text starts at file offset 0 | `peer_wkc` core_3 setter `0xe18c`, table `0x109670`, `webkit_wkc` wrapper `0x1a9aa54` |
| T3 | "Module offsets" for NRO modules; applet addresses are `systemWeb`/`openWeb` module offsets (NSO image offsets) | `webkit_wkc` thunk `0x1a97448`; `peer_wkc` setter `0xad10`; applet call site `0x72e7f4`; applet template `0xb6ffe0` |
| T2-OWN | Two conventions in one report: NRO symbol values (TSV) and "disassembly VAs" in an ELF wrapper, with **NRO VA = ELF VA + 0x80** (code-file offset = VA + 0x80) | symbol NRO value `0xad10` ↔ disassembly VA `0xac90`; body destinations like `0x128e08` are printed without a per-value label |
| T1-LIFE | "Addresses are NRO offsets unless explicitly labeled otherwise"; evidence references name ELF offsets `0xac90–0xad38` | setter NRO offset `0xad10`; ELF offset `0xac90` |
| T8 | No addresses cited | — |
| T2-OWN top correction (2026-12-27) | States the NRO/ELF relation as **NRO VA = ELF VA + 0x80** and raises four 23.5.0 destination values by +0x80 | `0xf0d18`, `0xf0e08`, `0xf0f40`, `0x109670`; setter writes `0xf0e08` (`0xad18`), `wkcFileOpenPeer` reads `0xf0e08` (`0xad80`) |
| T3 top correction (2026-12-27) | `0xe7ffdefe` is a CFI marker, not padding; the PLT stub ends with `b 0x11dc` CFI check then `br x17` | — |

**Convention residuals found (do not silently unify):**

1. T2-OWN prints the 23.0.0 File destination as `0x128e08` (instruction-level value in ELF-wrapper VA). T3 §4.3/§4.5 also prints `0x128e08` but labels its setter entry `0xad10` as a module offset (= NRO VA). Under NRO VA = ELF VA + 0x80, the NRO VA of that 23.0.0 global would be `0x128e88`. The inputs do not say which convention T3 used for the 23.0.0 global. This is an address-convention residual, not evidence of different behavior.
2. T2-OWN's correction raises four 23.5.0 destinations by +0x80 but does not list `wkcThreadCallbackSetPeer` (`0x112868` in the body table). Whether the thread destination has the same +0x80 offset is UNKNOWN from the inputs.

---

## 3. Setter write/clear behavior (every setter described in the inputs)

### 3.1 Five table setters, 23.0.0 / 23.5.0 core_3 `peer_wkc`

Source: T2-OWN §4.1–§4.2 (instruction-level), T1-LIFE §3/§5 (wrapper arguments), T3 §4.5 (re-derived). Values are quoted as printed by T2-OWN.

| Setter | 23.0.0 setter VA → PLT | 23.0.0 destination / bytes | 23.5.0 setter VA → PLT | 23.5.0 destination / bytes (after T2-OWN correction) | Write/clear behavior |
|---|---|---|---|---|---|
| `wkcFileCallbackSetPeer` | `0xac90 → 0x1c540` | `0x128e08` / `0x138` | `0xac90 → 0x19b10` | `0xf0e08` / `0x138` | `mov x1,x0`; form global destination; `mov w2,#0x138`; tail-branch through CFI veneer to import whose relocation names `memcpy` (23.0.0 target `0xf9698`; 23.5.0 target `0xc1698`; symidx 172). No null check before the copy. No clear path visible. |
| `wkcAudioCallbackSetPeer` | `0x8da4 → 0x1c540` | `0x128d18` / `0x40` | `0x8da4 → 0x19b10` | `0xf0d18` / `0x40` | Same wrapper form: destination, source, fixed size `0x40`, tail branch to `memcpy` veneer. No lock, clear, return value. |
| `wkcMediaPlayerCallbackSetPeer` | `0xb28c → 0x1c540` | `0x128f40` / `0x238` | `0xb28c → 0x19b10` | `0xf0f40` / `0x238` | Same wrapper form, size `0x238`. |
| `wkcPasteboardCallbackSetPeer` | `0xe10c → 0x1c540` | `0x141670` / `0x48` | `0xe10c → 0x19b10` | `0x109670` / `0x48` | Checks `x0` for zero; non-null goes to `memcpy`; null path returns before the import call and (per T2-OWN top correction) `memset` clears the pasteboard table (size `0x48`). |
| `wkcThreadCallbackSetPeer` | `0x12568 → 0x1c540` | `0x14a868` / `0x28` | `0x12568 → 0x19b10` | `0x112868` / `0x28` (not in correction list; see §2) | Same wrapper form, size `0x28`. |

- **VERIFIED (in T2-OWN §4.1–§4.2):** all five wrappers prepare a global destination, a source pointer and a fixed length, then tail-branch to the same per-build `memcpy` import veneer. The veneer loads a GOT slot and branches through the CFI gate at VA `0x115c` (23.0.0/23.5.0 ELF-wrapper convention).
- **INFERRED (T2-OWN §4.1, T1-LIFE §4):** under the standard `memcpy` ABI, the region is overwritten by a fixed-size byte copy. T1-LIFE §4/§11 marks helper resolution and semantics as not executed/not fully established in its own pass; T2-OWN resolves the import by relocation to `memcpy`.
- **VERIFIED (T2-OWN §4.1, §7):** the visible wrappers do not clear the global before copying and have no error return, lock, refcount, provider allocation/free, or teardown operation.
- **VERIFIED (T2-OWN §5):** `wkcFileCallbackGetPeer` returns the same destination (`0xad28 / 0x0c`, VA `0xaca8` in 23.0.0; 23.5.0 corrected to `0xf0e08`).

### 3.2 Pasteboard setter, 23.6.0 core_3 and core_0 `peer_wkc` (NRO VA convention)

Source: T7 §3.1–§3.2, §4 Task 3. This is the only setter in the named inputs with a complete both-core instruction-level write/clear description.

**core_3** (`peer_wkc_core3_23.6.0.nro`, NRO VA):

- Symbol `wkcPasteboardCallbackSetPeer` at `0xe18c`, size `0x28`, GLOBAL FUNC. No relocations, no code references inside `peer_wkc`. One literal pointer in `.rodata` at `0x1ffc8` (24-byte table entry at `0x1ffb8`), inferred export/lookup entry.
- Instructions (T7 §3.1):

```
0xe18c: mov  x1, x0
0xe190: cbz  x0, 0xe1a4
0xe194: nop
0xe198: adr  x0, 0x109670
0xe19c: movz w2, #0x48
0xe1a0: b    0x19b90        ; PLT -> GOT 0xc1698 -> memcpy -> CFI veneer 0x11dc
0xe1a4: nop
0xe1a8: adr  x0, 0x109670
0xe1ac: movz w2, #0x48
0xe1b0: b    0x19b80        ; PLT -> GOT 0xc1690 -> memset -> CFI veneer 0x11dc
```

- **VERIFIED (T7 §3.1):** non-NULL `x0` → copies `0x48` bytes from the caller structure into the static table at NRO VA `0x109670`; NULL `x0` → `memset(table, 0, 0x48)` clears all nine 8-byte slots. No validation, no return value, no lock, no atomic instruction, no generation counter.
- **VERIFIED (T7 §3.3):** `webkit_wkc` core_3 imports the setter (`sym[1204]`, undefined), one JUMP_SLOT at GOT NRO VA `0x20faa20`, PLT stub at `0x1aa4800` (loads GOT, `b 0x11dc` CFI veneer), and exports `WKC::WKCWebKitSetPasteboardProcs` at `0x1a9aa54` (4-byte `b 0x1aa4800` tail branch). No internal code caller of the wrapper, PLT stub or GOT slot in `webkit_wkc`.

**core_0** (`peer_wkc_core0_23.6.0.nro`, NRO VA):

- Symbol at `0x12490`, size `0x50`, GLOBAL FUNC. No relocations, no code references; one `.rodata` literal at `0x2b328`. No `memcpy`/`memset` call.
- **VERIFIED (T7 §3.2):** forms table base `0x164e88`; non-NULL `x0` copies nine 8-byte words by value with `ldr/ldp`+`str/stp` at `0x1249c–0x124c0`; NULL `x0` writes zero to all nine slots with `stp xzr`/`str xzr` at `0x124c8–0x124d8`; returns void (`ret`).
- **VERIFIED (T7 §3.4):** `webkit_wkc` core_0 imports the setter (`sym[851]`), one JUMP_SLOT at GOT NRO VA `0x1253be8`, PLT stub `0xe3a3c0` ending in direct `br x17` (no CFI veneer in core_0), exported wrapper `0xe2c900` (`b 0xe3a3c0`), no internal caller.

### 3.3 Other callback-related setters and separate mechanisms

Source: T1-LIFE §3 and §5; T3 §4.4; T7 §4.

- **Exported single-callback/other setter names, presence only (T1-LIFE §3, NRO offsets):** `wkcNetSetPrefetchDNSCallbackPeer` `0xf1e0/0x4`; `wkcNetSetIsNetworkAvailableCallbackPeer` `0xf208/0x0c`; `wkcNetSetSocketErrorCallbackPeer` `0xf218/0x0c`; `wkcSetLoggingCallbackPeer` `0xf868/0x0c`; `wkcSetReportAllocFailureCallbackPeer` `0xf7b0/0x0c`. Stored representation, write/clear behavior and callers are **UNKNOWN** in the inputs.
- **SSL/CRL register/unregister (separate mechanism):** `wkcSSLRegisterRootCAPeer`/`wkcSSLUnregisterRootCAPeer` (`0xd1ec/0x54`, `0xd41c/0xc0`) and `wkcSSLRegisterCRLPeer`/`wkcSSLUnregisterCRLPeer` (`0xd594/0x54`, `0xd5ec/0xc0`). T1-LIFE §5 reports prior local analysis: registration makes owned copies of input bytes, links internal records, unregister searches/unlinks/frees the matching internal record; no double unlink/double free found in the reviewed routines. T1-LIFE says these must not be conflated with the callback tables.
- **Three unrelated single callbacks in the applet init path (T3 §4.4):** at `0x72e7ac/b8/c4/d0`, `adr x0; bl <other WKC stub>` — not part of the file procs table. Not traced further in the inputs.

---

## 4. Consumer read/dispatch paths

| Consumer / path | What the inputs show | Status |
|---|---|---|
| `wkcFileOpenPeer` 23.0.0 | T2-OWN §5: function NRO symbol `0xad38`, size `0x114`, disassembly VA (ELF wrapper) loads `x4` from `0x128e08` (first slot of file table), `cbz x4, 0xad3c`; non-null path sets `x17=x4` and passes the CFI gate; null path sets `w0=-1`. | VERIFIED in T2-OWN |
| `wkcFileOpenPeer` 23.5.0 | T2-OWN §5 and top correction: loads `x4` from `0xf0e08` (NRO VA, instruction `0xad80`), same null test and CFI dispatch, null path sets `w0=-1`. | VERIFIED in T2-OWN (corrected) |
| Other file-table slots | T3 §4.4/§5: function pointers target applet `.text`; T3 states callbacks invoked later from `webkit_wkc` reach live code. It lists no per-slot consumer trace. | Target region VERIFIED in T3; individual read sites UNKNOWN |
| Applet-side callback targets (`0x76f***`, `0x71d***`, `0x82d***`, `0x7c2***`, `0x71dbb0…`) | T3 §4.4/§11 recovers 38 + 71 + 8 + 3 code pointers and valid function prologues; T3 §7/§8/§9 says names/semantics are inferred from table order only, static callback names unknown. | Addresses/code-pointer class VERIFIED in T3; semantics UNKNOWN |
| Pasteboard dispatcher | T7 §4 Task 5, §5 says each dispatcher loads one slot with a plain `ldr` and checks only for NULL, **citing `PEER_WKC_PASTEBOARD_LIFECYCLE.md` §§3.1/3.2/3.4 and stating it was not re-analyzed by T7**. That lifecycle report is not a named input to this task and was not read here. | Second-hand only — UNKNOWN for this task |
| Audio / MediaPlayer / Thread consumers | No consumer read/dispatch instruction is described in the named inputs. T3 §4.4 says the disabled-audio table is all zero and T3 §6 marks a dispatch through it without a guard as INFERRED latent only. | UNKNOWN |
| `webkit_wkc` internal calls to the table setters (23.0.0/23.5.0) | T3 §4.1–§4.2: the four `WKC::WKCWebKitSet*Procs` exports are single tail-branch shims to the peer setter imports; no call to them exists inside `webkit_wkc`; DT_RELR has no pointer to any veneer; no `adrp/adr` computes a veneer address in `webkit_wkc` text. | VERIFIED in T3 |
| Pasteboard wrapper calls (23.6.0) | T7 §3.3/§3.4: no internal caller of `WKCWebKitSetPasteboardProcs`, its PLT stub or its GOT slot in either core. | VERIFIED in T7 |
| Host applet call sites 23.0.0 (and imports 23.5.0) | T3 §4.3: `systemWeb` `BL` `0x72e7f4` → `WKCWebKitSetFileSystemProcs`; `BL` `0x812780` → `WKCWebKitSetMediaPlayerProcs`; `B` `0x8127d4` → `wkcAudioCallbackSetPeer`; `BL` `0x7c2300` → `WKCWebKitSetThreadProcs`; `BL` `0x72e44c` → `WKCWebKitInitialize`. `openWeb` has one site per setter: Audio/Media `0x767bdc`/`0x767b88`; File/Initialize `0x7f7b0c`/`0x7f7824`; Thread `0x86a940`. Neither imports `WKCWebKitSetPasteboardProcs`. | VERIFIED in T3 (23.0.0 disassembly; 23.5.0 same imports/NRR binding) |

---

## 5. Ownership of tables and pointer-valued fields

### 5.1 Table owner

- **VERIFIED (T3 §4.5):** all five destination globals are in `peer_wkc` BSS (T3 gives BSS range `0xfa4d0–0x156890` for 23.0.0), zero-initialised, and not written by any BrowserDll NRO. The setter copies into module-owned storage; the getter returns that storage. T1-LIFE §4 calls this a singleton/global-table model within the module image.
- **INFERRED (T2-OWN §9, T1-LIFE §4):** the table is copied by value; ownership is the `peer_wkc` module global, not the caller's buffer.
- **UNKNOWN:** which component supplies each table (except the four built by `systemWeb`/`openWeb` in T3's scope), and whether the caller keeps or frees anything referenced by the table.

### 5.2 Pointer-valued fields

**Recovered 23.0.0 `systemWeb` tables (T3 §4.4, §11, applet module offsets):**

| Table | Size | Built where | Pointer fields | NULL fields | Pointee class | Pointee region |
|---|---:|---|---:|---|---|---|
| `WKCFileProcs` | `0x138` | const template `0xb6ffe0` → stack copy (`0x812768`-style `memcpy`) → setter at `0x72e7f4` | 38 | 1 (`+0x128`) | code pointers into applet `.text` (RELR) | `0x76f94c…0x770570` |
| `WKCMediaPlayerProcs` | `0x238` | const template `0xb6e340` → stack copy → setter at `0x812780` | 71 | 0 | code pointers into applet `.text` | `0x71dbb0…0x71f5bc` |
| Audio (enabled) | `0x40` | const template `0xb763d8` selected at runtime | 8 | 0 | code pointers into applet `.text` | `0x82daf8…0x82dccc` |
| Audio (disabled) | `0x40` | const all-zero table `0xa26e98` | 0 | 8 (all zero) | — | — |
| `WKCThreadProcs` | `0x28` | stack-built at `0x7c22dc–0x7c2300` | 3 | 2 (`+0x18`, `+0x20`) | code pointers into applet `.text` | `0x7c2c04`, `0x7c2ed8`, `0x7c3028` |
| `WKCPasteboardProcs` | `0x48` | **not constructed by either applet** | — | — | — | — |

- **VERIFIED (T3 §4.4, §11):** every populated field is a RELR-relocated pointer into applet `.text`; there are no pointers into `.data`/`.bss`/`.rodata` (no context/object pointers) in these four tables. Pointees disassemble to valid applet CFI-prologue function entries (e.g., Audio field 0 `0x82daf8 = mov w0,#1; ret`).
- **VERIFIED (T3 §4.2, §4.4):** the field classification was done against the applet's RELR+RELA relocation sets; the const table stored word equals the module offset because RELR relocations carry load bias 0. T7's 23.6.0 analysis finds the same structure of raw pointers in the pasteboard table, but T7 does not classify those nine fields as code vs context pointers.
- **UNKNOWN:** whether the nine 23.6.0 Pasteboard slots are all code pointers or include context/object pointers. T7 §4 Task 5 only says the setter stores raw function pointers and does not record an owner, refcount or lifetime tag.
- **UNKNOWN (T1-LIFE §4, §12):** field signatures, per-slot schema, and whether any table version other than the recovered 23.0.0 `systemWeb` literals uses context pointers.
- **Open host/variant gap:** T3 §7/§9 says Pasteboard is not registered by `systemWeb`/`openWeb` in its scope; another web-applet variant outside the artifact set could call `WKCWebKitSetPasteboardProcs`. T7 confirms the 23.6.0 import/wrapper exists in `webkit_wkc` but finds no caller inside the two modules. T7's final correction says: no internal caller was found in the four named binaries; the external registering component, identity and timing remain UNKNOWN. Host-coverage input is absent.

---

## 6. Provider creation, retain/release, replacement, deregistration, destruction, module unload

| Lifecycle step | Evidence | Status |
|---|---|---|
| Provider / table creation (who builds table) | T3 §4.4–§4.6, §5: `systemWeb` (ProgramId `0100000000001042`) and `openWeb` (`0100000000001043`) build File, MediaPlayer, Audio and Thread tables in their bring-up function(s); call sites are in init-shaped functions; T3 labels "run during web-applet startup" INFERRED and "exactly-once execution" not proven. T7: for Pasteboard, caller is outside `peer_wkc`/`webkit_wkc` and UNKNOWN. | PARTIAL (hosts known for 4 tables in 23.0.0/23.5.0 scope; caller for Pasteboard UNKNOWN) |
| Provider object allocation / retain / release | T2-OWN §6: setters do not allocate/free provider contexts or adjust visible refcounts. T1-LIFE §5/§7: no provider allocation/free or refcount sequence recovered; no complete creation→registration→execution→destruction chain. T7 §4 Task 5: pasteboard setter records no owner, refcount or lifetime tag. | UNKNOWN (no ownership object identified) |
| Replacement | T7 §3.1–§3.2, §4 Task 3 (23.6.0 Pasteboard): a second non-NULL call overwrites all nine slots; last call wins; no guard, compare, generation counter or return status. T2-OWN §4.1–§4.2: all 23.0.0/23.5.0 table wrappers overwrite the fixed region by `memcpy` each call; T2-OWN §7 marks replacement policy and duplicate-registration behavior UNKNOWN. | VERIFIED overwrite semantics for Pasteboard 23.6.0 and fixed-copy semantics for the five wrappers; whether replacement happens at runtime is UNKNOWN |
| Deregistration / clearing | T7 §3.1–§3.2, §4 Task 3: `wkcPasteboardCallbackSetPeer(NULL)` zeroes all nine slots (`memset` core_3; inline `str/stp xzr` core_0). T2-OWN top correction: same null-path clear for 23.5.0 `wkcPasteboardCallbackSetPeer` (`memset`, size `0x48`). T2-OWN §7: no deregistration path shown for other tables; file setter has no visible clear path. T7 §4 Task 4: no callsite in named binaries shows when clearing is used. | VERIFIED clearing mechanism for Pasteboard; trigger/timing UNKNOWN; other tables UNKNOWN |
| Destruction of provider objects | T8: provider creation, ownership transfer, replacement, destruction, teardown paths all NOT TESTED/MISSING; T1-LIFE §6/§7: no destructor chain, no disconnect event connected to table replacement/teardown. | UNKNOWN |
| Module unload | T3 §5: pointees live in the main executable, resident for the whole applet process lifetime; `peer_wkc` BSS globals are process-lifetime. T2-OWN §7, T1-LIFE §12: whether the library is unloaded only at process termination or reset on applet boundaries is UNKNOWN; no module-unload or atexit handler trace in the inputs. T8: teardown/clearing not traced. | Resident-code part VERIFIED for 23.0.0/23.5.0 scope; module unload timing UNKNOWN |
| Error / partial-init teardown | T1-LIFE §6: error and partial-initialization teardown paths of the embedder are not available. T7 §5: no return value from setter, no validation, so partial-failure behavior is not defined by these instructions. | UNKNOWN |

---

## 7. Synchronization, atomics, refcounts, thread affinity, barriers, quiescence — searched scope

### 7.1 What was searched

| Scope actually inspected by the cited reports | What was found | Source |
|---|---|---|
| 23.0.0 & 23.5.0 core_3 `peer_wkc`: five setter wrappers, `wkcFileCallbackGetPeer`, `wkcFileOpenPeer` code regions | No visible lock, atomic exchange, refcount acquisition, epoch, barrier or quiescence operation. `wkcFileOpenPeer` does a plain load into `x4` before null check and indirect CFI dispatch. | T2-OWN §8 (VERIFIED for shown regions) |
| 23.0.0/23.5.0/23.6.0 `peer_wkc` wrappers; `webkit_wkc` wrapper/PLT/GOT (23.6.0 both cores) | No lock, no atomic/LDAR/STLR, no memory barrier in pasteboard setter or `WKCWebKitSetPasteboardProcs`; core_3 uses `memcpy`/`memset`, core_0 uses nine plain 8-byte `ldr/str`; wrapper is a 4-byte branch. CFI gates only validate a code marker. | T7 §3.1–§3.5, §4 Task 5, §5 |
| File/Media/Audio/Thread tables, 23.0.0 `systemWeb`; 23.5.0 same architecture by imports/NRR | Table literals read; call sites in init-shaped functions; no lock or thread evidence reported; T3 explicitly says "lock-free overwrite (latent, not shown reachable)" and that exactly-once/never-reinvoked is INFERRED not proven. | T3 §4.4–§4.5, §5, §6, §9 item 3 |
| Provider teardown / disconnect / module unload / in-flight drain | Not found in admissible inputs. T8 inventory only. T1-LIFE §7/§8/§12: no initiating disconnect event, no destruction interleaving, no cross-thread callsite or single-thread contract. | T8; T1-LIFE §6–§8, §12 |
| Host registration coverage (all hosts/variants) | Input absent. | §1.1 of this report |

### 7.2 What the CFI gate is and is not

- **VERIFIED (T1-LIFE §4, §11; T3 §4.1):** the CFI gate validates the indirect branch target marker (`0xe7ffdefe` per T3/T7 correction) before branching. T1-LIFE states it is a control-flow constraint, not a lifetime mechanism. T3 top correction confirms the marker is a CFI marker, not padding.
- It does not establish mutual exclusion, reference ownership or quiescence.

### 7.3 Limits of the negative observations

- **UNKNOWN (T2-OWN §8; T1-LIFE §8, §11; T7 §4 Task 5):** synchronization may exist in callers, init-thread confinement, outer locks, or provider code that the inputs do not contain. Absence of a lock in the wrappers or one load site does not prove absence of serialization or presence of a race.
- **UNKNOWN:** thread affinity and exact init ordering. T3 §5/§9 says runtime/scheduler evidence is missing; T7 §4 Task 4/5 says the setter imposes no timing restriction but the external caller and thread rule are UNKNOWN.
- **VERIFIED:** the only registration sites observed in the inputs are the `systemWeb`/`openWeb` bring-up call sites (four tables, 23.0.0/23.5.0 scope; T3 §4.3–§4.4). T3 §5 labels execution at startup INFERRED, not proven.

---

## 8. Can a callback execute concurrently with table mutation or provider destruction?

**Determination: UNKNOWN.** No reachable concurrency is shown; no mutual exclusion or quiescence is shown either.

- **Table mutation vs invocation:** the setters are lock-free plain copies/clears (T2-OWN §4/§8; T7 §3/§4 Task 5). The only observed registrations are at applet init (T3 §4.3–§4.4, INFERRED timing). T3 §6 states a torn-table read would require a concurrent re-registration overlapping an active consumer, and "no reachable race is demonstrated" (INFERRED latent). T7 §4 Task 4 says the setter has no timing guard, but no caller is in the named binaries, so registration during normal page operation is UNKNOWN. A reader loads a single slot with a plain load (T2-OWN §5; T7 §4 Task 5, second-hand for pasteboard). A 9-slot `memcpy`/sequence of stores is not a single atomic publish; whether that can overlap a read in retail is not established by any input.
- **Provider destruction vs invocation:** no provider destruction path, teardown trigger, quiescence barrier or in-flight call drain is described (T8; T1-LIFE §6–§7). T2-OWN §8 says whether callback invocation can overlap registration/replacement or provider teardown is UNKNOWN. T8: callback/teardown overlap is NOT TESTED/MISSING.
- **Why this is not a race/UAF claim:** the lock-free shape alone does not prove concurrent execution (T2-OWN §8; T1-LIFE §11; T7 §4 Task 5). There is no complete ownership, synchronization and reachability chain to a stale target. T3 §5/§6 says callback targets are resident main-executable code and no context pointer exists in the four recovered tables in its scope. T8 says no use-after-free claim is supported.
- **Prior race constraint:** T1-LIFE §10 and T2-OWN §3/§8 record the supplied task constraint that an earlier asynchronous race was investigated and refuted and must not be reopened without new evidence; neither found the original race report or new evidence. This report keeps that constraint and does not reopen the race.

---

## 9. Reconciliation of the Phase 2 UNKNOWN verdict with new evidence

| Question left open by Phase 2 (T2-OWN §6–§8, §11–§12; T1-LIFE §6–§8, §12) | New evidence in the other exact inputs | Reconciled status |
|---|---|---|
| Were there any provider/embedder binaries or registration callers? | T3 (2026-12-22 header, correction 2026-12-27) recovered `systemWeb`/`openWeb` binaries and the four init call sites, NRR hash binding and core_3 shipping variant. T7 (23.6.0) confirms an external bridge export for Pasteboard exists in `webkit_wkc` but finds no caller in the named binaries. | **Resolved for File/Media/Audio/Thread in 23.0.0/23.5.0 core_3 scope (T3).** **Still UNKNOWN** for Pasteboard host caller, other hosts, 23.6.0 applet registration and all other variants. |
| Are table fields function pointers or heap/context pointers? | T3 §4.4/§11 classifies every field of the 4 applet-built tables: 120 function pointers (File 38 + MediaPlayer 71 + Audio enabled 8 + Thread 3) and 3 NULL slots (File 1 + Thread 2) into applet `.text`; the alternative disabled-audio table is all-zero (8 NULL). No `.data/.bss/.rodata` pointers. T3 §6: no context-pointer ownership defect in recovered tables. | **Resolved negative for the four recovered 23.0.0 `systemWeb` tables and same architecture 23.5.0 (T3).** Pasteboard 9 fields UNKNOWN. |
| Do callback targets outlive callers / provider teardown? | T3 §5/§6/§10: pointees are in the main executable's `.text`, resident for the entire applet process lifetime; `peer_wkc` globals are process-lifetime. T2-OWN/T1-LIFE had no applet binaries. | **Resolved for the recovered code-pointer tables in that scope (static argument, T3).** Module unload/reset timing still UNKNOWN. |
| Who owns referents and how are they released? | T3: no referents to own beyond resident code; no context pointers in the recovered tables. T1-LIFE §5: SSL/CRL records are a separate mechanism with owned copies and unlink/free; no defect found. T7: Pasteboard setter records no owner/refcount/tag; pointee ownership UNKNOWN. | **Resolved negative for the 4 recovered tables; UNKNOWN for Pasteboard and other single-callback setters.** |
| Can a table be replaced or cleared while consumers are active? | T7: Pasteboard setter supports overwrite and NULL-clear at any time (no guard); external caller timing UNKNOWN. T3: for the 4 applet tables, only observed registration is at applet init (INFERRED); "exactly once / never re-invoked" not proven (T3 §9 item 3). T8: teardown/clearing trigger MISSING. | **Mechanism VERIFIED for Pasteboard 23.6.0; runtime trigger/timing and other tables UNKNOWN.** |
| What synchronization or thread-affinity rule governs registration/teardown? | None found in any inspected scope. T7/T2-OWN/T1-LIFE/T8 all mark caller-side thread, lock, quiescence and teardown rules UNKNOWN. | **UNKNOWN.** |
| The later teardown report (T8) itself | T8 concluded UNKNOWN because its exact inputs were absent; its review correction notes relevant `webkit_wkc` evidence existed in other reports but says provider creation/destruction, teardown, synchronization, callback overlap and delayed-callback questions remain MISSING. Its self-review makes no implementation claims. | **UNKNOWN remains correct.** Its "exact inputs missing" premise no longer applies to T7 (now present), but the teardown evidence gap it identifies is not closed by T7/T3. |

**Net reconciliation:** Phase 2's UNKNOWN was correct for its peer-only evidence set. T3 turns the target-pointer lifetime question negative for the four applet-built tables (resident code, no context pointers) and supplies the host identity and shipping variant binding. It does not close provider teardown, module unload, replacement timing or synchronization. T7 closes the setter mechanism for Pasteboard in 23.6.0 but explicitly stops at the module boundary for the caller. T8 and the absent host-coverage input leave teardown/concurrency and host coverage open. Therefore the Phase 2 UNKNOWN becomes **PARTIAL**, not LIFETIME_PROVEN_FOR_SCOPE and not LIFETIME_GAP_PROVEN.

### 9.1 Counterexamples and alternative safe designs

- **Counterexample to "no lock in wrapper = race":** if all setters run on the applet init thread before any WKC consumer runs, and are never called again, plain copies are safe; no lock is needed. T3 §4.3–§4.4 places the call sites in bring-up functions and says they run during applet startup (INFERRED). T3 §6 lists serialized registration, immutable-after-init state, thread confinement and outer synchronization as unconfirmed alternatives.
- **Counterexample to "copy is not atomic = torn read":** a reader loads one aligned 8-byte pointer with a single `ldr` (T2-OWN §5; T7 §4 Task 5 second-hand). If the table is written once before any reader runs, a torn multi-slot snapshot does not arise. The observed file-open reader only checks its one loaded slot for NULL.
- **Counterexample to "target can be freed":** targets are static functions in the applet main executable, not heap objects; the applet process lives as long as its callbacks can run (T3 §5–§6). A callback target cannot be freed by a provider object destructor because no provider object is referenced.
- **Safe design 1 (publish-once immutable table):** commit the table pointer with release semantics and read it with acquire (or keep the table read-only after init); never overwrite in place. This removes torn-table concerns even if a late registration existed.
- **Safe design 2 (atomic per-slot or generation counter / seqlock):** publish each callback slot with store-release and load-acquire, or add a generation counter and validate before/after use. This would be needed if replacement during active calls were intended.
- **Safe design 3 (teardown quiescence + refcount):** on teardown, block new invocations, wait for in-flight callbacks to finish (epoch/quiescence), then clear slots; or give each provider context a refcount that a callback takes before use and releases after. The inputs show no such mechanism, but they also do not show that one is absent outside the inspected wrappers and one reader.

---

## 10. Missing prerequisites and residual UNKNOWNs

1. `reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md` is absent at commit `3981103`. Host coverage for all applet variants/versions is UNKNOWN.
2. 23.6.0 host applet binaries (`systemWeb`/`openWeb` 23.6.0) are not among the named inputs. Whether they call `WKCWebKitSetPasteboardProcs` (or other setters), when, and on what thread is UNKNOWN.
3. The external caller of `WKCWebKitSetPasteboardProcs` in `webkit_wkc` (both cores) and the initialization sequence are UNKNOWN (T7 §4 Task 2/4).
4. Provider creation, retain/release, destructor, deregistration, disconnect and teardown trigger are not traced in any input (T8; T1-LIFE §6–§7; T2-OWN §7).
5. Module unload/reset timing for `peer_wkc`/`webkit_wkc` and applet teardown is UNKNOWN (T2-OWN §7).
6. Thread-affinity, outer locks, barriers, quiescence and exactly-once registration proof are UNKNOWN (T3 §8–§9; T7 §4 Task 5).
7. Names/semantics of the recovered applet callback functions are UNKNOWN; addresses and code-pointer class are known (T3 §4.4, §8, §9).
8. Consumer read/dispatch instructions exist in the named inputs only for `wkcFileOpenPeer`. Audio, MediaPlayer, Thread and (other) Pasteboard dispatcher paths are not traced in the named inputs. T7's statement about pasteboard dispatchers is second-hand from a report outside the named input set.
9. Pointer-field classification (code vs context) for the 9 Pasteboard slots is UNKNOWN (T7 does not classify them).
10. Other single-callback setters (`wkcNetSet*`, `wkcSetLoggingCallbackPeer`, `wkcSetReportAllocFailureCallbackPeer`) have only presence/offset evidence; write/clear behavior, storage and callers are UNKNOWN (T1-LIFE §3).
11. The underlying NRO/NSO binaries were not in the named input set and were not independently re-hashed or disassembled here. All binary hashes and instructions above are report-cited.
12. Two address-convention residuals remain (§2): 23.0.0 file global `0x128e08` in T3 vs T2-OWN's ELF/NRO convention; 23.5.0 thread destination not listed in T2-OWN's +0x80 correction.

---

## 11. Proposed benign project-owned test (not executed)

Only for the residual questions, only on the project-owned setup, and only after the static trace below.

1. **Static trace first (no execution):** obtain `systemWeb`/`openWeb` 23.6.0 (and confirm 23.5.0) images with hashes; locate calls to `WKCWebKitSetPasteboardProcs` and the other setters; inspect the caller's thread context, any lock, and the initialization/teardown function that contains each call; search for module-unload or process-exit handlers that touch `peer_wkc`/`webkit_wkc`; enumerate every read of the table slots. This directly targets items 2–8 and 10 in §10.
2. **Benign runtime observation only if static evidence is still ambiguous:** in a project-owned test environment (emulator or homebrew host harness that the project controls — not a retail console, no unauthorized target), provide a table of benign callbacks that only log and return. Register it once through the public setter at startup, run ordinary page operations, then trigger ordinary applet exit/teardown. Observe only: (a) whether the setter is called more than once, (b) whether the NULL-clear path is used at teardown, (c) whether each callback completes before teardown returns, (d) which thread invokes the setter and the callbacks. Do not inject races, do not pass malformed callbacks or invalid pointers, do not stress teardown. Record binary hashes and build labels in the log.

Until such evidence exists, no concurrency, stale-target, use-after-free or teardown claim is made.

---

## 12. Verdict

**PARTIAL**

- **Proven scope (static, report-cited):** for the four tables built by `systemWeb`/`openWeb` (`File`, `MediaPlayer`, `Audio`, `Thread`) in the 23.0.0/23.5.0 core_3 scope, the table storage is owned by `peer_wkc` module BSS/globals; every populated field is a function pointer into the host applet's resident `.text`; there are no context/object pointers; and the targets stay mapped for the process lifetime (T3 §4.4–§4.5, §5–§6, §10; T2-OWN §5–§6). The setters are fixed-size overwrite wrappers; Pasteboard additionally has a verified NULL-clear path and a verified copy/overwrite/NULL-clear mechanism in 23.6.0 both cores (T7 §3.1–§3.5, §4 Task 3).
- **Not proven:** external caller/init timing, exactly-once registration, provider object creation/destruction, teardown trigger, module unload timing, outer synchronization/thread affinity/quiescence, pointer classification of the Pasteboard fields, consumer paths beyond `wkcFileOpenPeer`, other hosts/variants (host-coverage input absent), and whether a callback can overlap mutation or destruction. T8 remains UNKNOWN.
- **No lifetime gap proven:** no input provides a complete ownership, synchronization and reachability chain to a stale callback target or freed provider object. No use-after-free, race, crash, exploit or jailbreak is claimed. The previously refuted asynchronous race is not reopened.

---

## 13. Evidence status ledger

**VERIFIED (by this task):**
- Existence, sizes, SHA-256 and git blob IDs of the five report files in §1.1; absence of the host-coverage path at commit `3981103`; fetch moved local `origin/main` from `045ef53` to `3981103`; T7 and T8 were absent at `045ef53` and present at `3981103`; T1-LIFE hash matches the hash T2-OWN §2 lists.

**VERIFIED (report-cited; not independently checked here against binaries):**
- Setter instructions, destinations, copy sizes and null paths in T2-OWN §4–§5, T7 §3.1–§3.5, T3 §4.4–§4.5.
- Host call sites and table field classifications in T3 §4.3–§4.4, §11.
- No lock/atomic/refcount/barrier in the inspected wrapper and reader regions (T2-OWN §8; T7 §4 Task 5, §5).
- CFI gate behavior (T3 §4.1 and corrections; T1-LIFE §4; T7 §3.3).

**INFERRED (report-cited):**
- Standard `memcpy` semantics for the tail-called import (T2-OWN §4.1; T1-LIFE §4).
- Registration call sites run once during applet startup (T3 §5, §6).
- Cross-label `peer_wkc` payload identity from matching SHA-256 values across T7 and T1-LIFE/T2-OWN (§1.3).
- Latent torn-read/null-call scenarios in T3 §6 are conditional and not reachable-demonstrated.

**NOT TESTED:**
- Any binary disassembly, emulation, runtime, console or test execution by this task.
- NRO/NSO authenticity or physical-console attribution.
- Provider creation/destruction/teardown, callback overlap, thread behavior.

**UNKNOWN:**
- All items in §10, plus the `PEER_WKC_PASTEBOARD_LIFECYCLE.md` facts that T7 cites second-hand (not a named input here).

**Counter-evidence / limits:**
- Absence of a lock in wrappers does not prove a race (T2-OWN §8; T1-LIFE §11).
- Absence of a caller in `peer_wkc`/`webkit_wkc` does not prove no caller exists at runtime (T7 §5).
- T3's table recovery covers 23.0.0 `systemWeb` field-by-field and says 23.5.0 shows the identical architecture; it does not print field lists for `openWeb` or 23.5.0.
- T8's missing-input premise was partly outdated after T7 appeared; its teardown UNKNOWN still stands per its correction.

---

## 14. Self-review (global checklist against the task 8.0 prompt)

| # | Requirement / scope item | Result | Evidence |
|---:|---|---|---|
| 1 | Reconstruct each setter's write/clear behavior and every observed consumer read/dispatch path | PARTIAL | §3–§4: all five 23.0.0/23.5.0 wrappers and 23.6.0 Pasteboard both cores described; consumers only `wkcFileOpenPeer` (plus second-hand pasteboard dispatcher); other consumers UNKNOWN. |
| 2 | Identify true owner of each table and every pointer-valued field; code vs context pointers | PARTIAL | §5: `peer_wkc` globals owner (T3 §4.5); 4 tables classified all code pointers/NULL (T3 §4.4/§11); Pasteboard 9 slots unclassified (T7); other setters UNKNOWN. |
| 3 | Trace provider creation, retain/release, replacement, deregistration, destruction, module unload | PARTIAL | §6: host creation/call sites + resident code (T3); replacement + NULL clear verified for Pasteboard (T7, T2-OWN correction); no provider destruction/module unload/teardown trace (T8, T1-LIFE). |
| 4 | Search locks, atomics, refcounts, thread affinity, barriers, quiescence; state exact inspected scope | DONE (negative result within scope) | §7: scope table lists exact functions/reports; no such primitive in inspected wrapper/reader regions; caller-side and teardown synchronization UNKNOWN. |
| 5 | Determine whether callback can execute concurrently with mutation or provider destruction; do not infer from lock-free alone | DONE (UNKNOWN determination) | §8: UNKNOWN; no reachable concurrency shown, no mutual exclusion shown; rationale and limits stated; prior race not reopened. |
| 6 | Reconcile Phase 2 UNKNOWN with new evidence; include counterexamples/alternative safe designs | DONE | §9 table and §9.1 counterexamples/safe designs. |
| 7 | Propose benign project-owned test only for residual questions; do not execute races/malformed callbacks | DONE | §11: static trace first; benign callback logging test in project-owned emulator/homebrew harness only; not executed. |
| 8 | Required verdict from the four allowed values | DONE | §12: PARTIAL; rationale given. |
| 9 | Use only exact named reports/artifacts; absent input -> UNKNOWN, no substitution | DONE | §1.1: five exact files read from git at `3981103`; host-coverage absent -> UNKNOWN; non-named reports (including `PEER_WKC_PROVIDER_CALLERS.md` and `PEER_WKC_PASTEBOARD_LIFECYCLE.md`) not read or substituted. |
| 10 | Record artifact filename, build label, bytes, SHA-256; distinguish archive/build/authenticity/console identity | DONE for report artifacts; report-cited for binaries | §1.1–§1.4. |
| 11 | State address convention for every address; do not mix | DONE with residuals flagged | §2 convention table; §2 residuals 1–2; every quoted address keeps its source convention. |
| 12 | Cite report section/path/hash/instruction for material claims; separate VERIFIED/INFERRED/NOT TESTED/UNKNOWN; counter-evidence and missing prerequisites | DONE | Inline citations throughout; §10 missing prerequisites; §13 ledger; §12 counter-evidence note. |
| 13 | No vulnerability/crash/exploit claim from pattern; no bypass/destructive testing; runtime benign only | DONE | No defect claimed; no runtime or console test executed; §11 limits the proposed test. |
| 14 | Deliver named Markdown report and supporting tables/logs; plain-language summary; self-review at end | DONE | This file `PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md`; tables embedded; plain-language summary at top; this self-review at end. |

**Global self-review item 2 (verification honesty):** I verified the five report files' sizes and SHA-256 myself and the git tree state at commit `3981103`. I did **not** analyze any NRO/NSO binary myself; every binary hash, address, count and instruction is copied from the cited report and labelled report-cited. One material cross-check passed: my T1-LIFE SHA-256 equals the value T2-OWN §2 records for that report.

**Global self-review item 3 (verdict matches evidence):** PARTIAL matches the split between proven target-pointer lifetime for the four recovered tables (T3) and the unproven provider teardown/synchronization/caller chain (T7, T8, absent host coverage). No defect, bug, race, UAF or jailbreak claim is made.

**Global self-review item 4 (fix/open listing):** Inputs T7 and T8 were initially absent at local `045ef53`; I fetched the moved remote `main` (`3981103`) and then read them at their exact paths. The host-coverage input remains absent and is listed as UNKNOWN. Remaining gaps are listed openly in §10 and §13; none is hidden.
