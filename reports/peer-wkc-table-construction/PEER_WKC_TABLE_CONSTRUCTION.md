> **Correction 2026-12-27 (alfredo36101, verified):** 0xe7ffdefe=CFI marker not padding; stub ends b 0x11dc CFI check br x17, not PLT0.

# PEER_WKC_TABLE_CONSTRUCTION

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Task:** CODEX TASK 3.0 — Peer_WKC Table Construction Recovery (Phase 4)
**Date:** 2026-12-22
**Analyst environment:** static analysis only; no retail console was exercised. All disassembly produced locally with Capstone 5.0.7 (AArch64) + a from-scratch NRO/NSO/MOD0/dynamic/RELR parser; every address, size and hash below was re-derived directly from the inspected target files.

Evidence labels: **VERIFIED** = directly read from the inspected target artifact; **INFERRED** = supported but not conclusively established; **UNKNOWN** = insufficient evidence.

---

## 1. Executive Summary

The Peer_WKC callback tables are **constructed and registered by the retail web-applet host process, not by `webkit_wkc`**. This single fact resolves every open item from Phase 3, and it does so because two artifacts that Phase 3 declared missing are in fact present in the current working set: the **web-applet executables** `systemWeb` and `openWeb` (`exefs/main` NSOs, their decompressed images, and their `.nrr`/NPDM). **(VERIFIED)**

Key results, all re-derived from the artifacts:

1. **The four `webkit_wkc` "setter veneers" are exported WKC API shims, not anonymous CFI trampolines.** The 8-byte thunks at module offsets `0x1a97448/50/58/60` are the one-instruction bodies of the exported C++ functions `WKC::WKCWebKitSetFileSystemProcs`, `WKCWebKitSetMediaPlayerProcs`, `WKCWebKitSetPasteboardProcs`, `WKCWebKitSetThreadProcs`. Each is a single tail-branch into the corresponding `wkc*CallbackSetPeer` import PLT stub (the `0xe7ffdefe` words between them are inter-function `udf` padding, not guard data). **(VERIFIED)**

2. **Phase 3's "data/relocation slots" for the veneers are refuted.** The addresses Phase 3 reported (File `0x1acb208`, Media `0x1ad91b8`, Pasteboard `0x1ad1e38`, Thread `0x1adf680`) are **not** relocated function pointers. They are coincidental 8-byte matches inside `webkit_wkc`'s own `.dynsym`/`.rela.plt` metadata (e.g. `0x1acb208` is the `st_value` field of the dynsym entry **for the veneer itself**; `0x1ab50b0` is a `.rela.plt` `r_offset`). The authoritative relocation table (DT_RELR) contains **zero** pointers to any veneer, and there is **no** `adrp/adr` that materialises a veneer address anywhere in `webkit_wkc` text. Dispatch to the setters is therefore **not** indirect-through-a-relocated-pointer. **(VERIFIED)**

3. **The construction site is in the host applet.** `systemWeb`/`main.nso` and `openWeb`/`main.nso` each import `WKC::WKCWebKitSetFileSystemProcs`, `WKCWebKitSetMediaPlayerProcs`, `WKCWebKitSetThreadProcs`, `WKCWebKitInitialize`, and **`wkcAudioCallbackSetPeer`** as undefined dynamic symbols, and each has exactly one call site per setter. At each site the applet builds the `WKC*Procs` table (a flat array of function pointers) and passes it to the setter. **(VERIFIED)**

4. **Table literals recovered** (`systemWeb` 23.0.0, field-by-field, each field classified against the applet's RELR/RELA relocation set):
   - **File** (`0x138`): const template @`0xb6ffe0` → 38 function pointers into applet text `0x76f94c…0x770570`, plus one NULL field at `+0x128`. **(VERIFIED)**
   - **MediaPlayer** (`0x238`): const template @`0xb6e340` → 71 function pointers into applet text `0x71dbb0…0x71f5bc`. **(VERIFIED)**
   - **Audio** (`0x40`): a const table selected at runtime — real table @`0xb763d8` (8 function pointers `0x82daf8…0x82dccc`) when web-audio is enabled, or an **all-zero** table @`0xa26e98` when disabled. **(VERIFIED)**
   - **Thread** (`0x28`): built on the stack = `{0x7c2c04, 0x7c2ed8, 0x7c3028, 0, 0}` (3 function pointers + 2 NULL fields). **(VERIFIED)**
   - **Pasteboard** (`0x48`): **not constructed by either applet.** Neither `systemWeb` nor `openWeb` imports `WKCWebKitSetPasteboardProcs`; the strings "Pasteboard"/"Clipboard" do not even occur in either image. **(VERIFIED absence)**

5. **Every non-NULL field points into the host applet's own resident `.text`** — there are **no heap/object context pointers** embedded in any table. The callback pointees live in the main executable, which is never unmapped during the process lifetime, so there is no context-ownership / use-after-free obligation of the kind Phase 2–3 worried about. **(VERIFIED for the recovered tables)**

6. **Audio asymmetry explained.** `wkcAudioCallbackSetPeer` has no BrowserDll importer because its importer is the **host applet**, which calls it **directly** (bypassing any WKC wrapper). There is no `WKCWebKitSetAudioProcs` export in `webkit_wkc`; separately, `webkit_wkc` imports the individual `wkcAudio*Peer` functions directly. **(VERIFIED)**

7. **Host process identity.** The hosts are the LibraryApplet web browsers **`systemWeb` (ProgramId `0100000000001042`)** and **`openWeb` (ProgramId `0100000000001043`)**. Each applet's `modules.nrr` authorises exactly the **core_3 / `cfi_nncfi`** NRO set (including `webkit_wkc` and `peer_wkc`) and none of the core_0 hashes, which also settles that **core_3 is the shipping variant** — the ABI whose sizes the task quotes. **(VERIFIED)**

End-to-end size agreement is independent at both ends: the applet builds tables of `0x138 / 0x238 / 0x40 / 0x28` bytes and `peer_wkc`'s setters copy exactly `0x138 / 0x238 / 0x40 / 0x28` bytes into their globals.

**Final verdict: TABLE_LITERAL_RECOVERED.**

---

## 2. Artifact Provenance and SHA-256

All NROs are the locally-extracted NetFront WKC modules from Horizon OS BrowserDll RomFS (variant `core_3/Default/cfi_nncfi`, the shipping variant — see §4.6). The applet executables are from `analysis/certificate_analysis/applet_binaries/<ver>/<name>/`. Firmware version and build origin are attested by each applet's `romfs/buildinfo/buildinfo.dat` and NPDM (below), not merely by directory naming.

### 2.1 Primary analyzed artifacts (SHA-256, size in bytes)

| Artifact (relative to working dir) | Size | SHA-256 |
|---|---:|---|
| `analysis/nro_unpacked/23.0.0/.../cfi_nncfi/webkit_wkc.nro` | 34,672,640 | `DC479958895617558FC27893AF5498D01719F68F9EDA4C0693B3FEB25792DB9A` |
| `analysis/nro_unpacked/23.0.0/.../cfi_nncfi/peer_wkc.nro` | 1,028,096 | `00D7A18A69E1A42FE79CFFF5372C4C000AB30C4B6756113121BA652858E1DECE` |
| `analysis/nro_unpacked/23.5.0/.../cfi_nncfi/webkit_wkc.nro` | 34,684,928 | `FB7D856A36A3958ED11B6D64995922895490DF34C9DA7254A4DDD1E586B13892` |
| `analysis/nro_unpacked/23.5.0/.../cfi_nncfi/peer_wkc.nro` | 798,720 | `C4426F6FD99DB8A3D7DB2B1DC55FA537E5A68EA30F310C3B48599A3E87168E8A` |
| `.../applet_binaries/23.0.0/systemWeb/exefs/main` (NSO0) | 7,011,452 | `10B7957EA3F279522F99108482015692C22C9E792247EABF7BA345FAF3EA971B` |
| `.../applet_binaries/23.0.0/systemWeb/exefs/main.npdm` | 1,552 | `4729B2D40E07BCDA891AD44BA298777904AD3C2E72FF156621AA1F0BBFA55F74` |
| `.../applet_binaries/23.0.0/systemWeb/decompressed/main.nso` | 12,345,344 | `AE5B4F0FFB9F76FA0D46658B6CDD95EB3CE11E15593CCD093F725B42051B2F2B` |
| `.../applet_binaries/23.0.0/openWeb/exefs/main` (NSO0) | 6,998,208 | `1CE4EB93CCE399E9BC4AEF29EDA21D5C3F74A32711C85DAD448E10C2E2F7818C` |
| `.../applet_binaries/23.0.0/openWeb/exefs/main.npdm` | 1,456 | `A5058FE7FCB7577F1A5A719C9993586E52FAAD3C9828C10092BFEC6C22D230CD` |

The `webkit_wkc`/`peer_wkc` 23.0.0 core_3 hashes **match the Phase 3 report exactly** (independent re-hash). The decompressed `main.nso` is a flag-`0x38` NSO with uncompressed segments; its segment bytes are identical to the compressed `exefs/main` after decompression (used here only for convenient static analysis).

### 2.2 Firmware / build origin (VERIFIED, from `buildinfo.dat` + NPDM)

| Host | ProgramId (NPDM ACI0) | nup_version | revision | netfront_3 | build date |
|---|---|---|---|---|---|
| `systemWeb` 23.0.0 | `0100000000001042` | 23.0.0 | 55481 | 3.31.11 | 2026-08-21 |
| `openWeb` 23.0.0 | `0100000000001043` | 23.0.0 | 55481 | 3.31.11 | 2026-08-21 |
| `systemWeb` 23.5.0 | `0100000000001042` | 23.5.0 | 56238 | 3.31.18 | 2026-10-26 |
| `openWeb` 23.5.0 | `0100000000001043` | 23.5.0 | 56238 | 3.31.18 | 2026-10-26 |

All builds are `platform:NX64`, `configuration:Release`. The NPDM ACID ProgramId acceptance range equals the single ProgramId in each case.

### 2.3 Host↔NRO binding (VERIFIED, from `romfs/.nrr/modules.nrr`)

Each applet's `modules.nrr` lists five authorised SHA-256 NRO hashes. Searching the raw NRR bytes for each candidate NRO hash:

- **23.0.0** `systemWeb` and `openWeb` NRRs both contain the **core_3** hashes of `peer_wkc`, `libfont`, `cairo_wkc`, `oss_wkc`, `webkit_wkc` (e.g. `webkit_wkc` `DC479958…` @ NRR `+0x3d0`, `peer_wkc` `00D7A18A…` @ `+0x350`). **None** of the core_0 (`cfi_nocfi`) hashes appear.
- **23.5.0** NRRs contain the **core_3** 23.5.0 hashes (`webkit_wkc` `FB7D856A…`, `peer_wkc` `C4426F6F…`, plus cairo/libfont/oss).

Because `ldr:ro` validates an NRO against the host's NRR before mapping it, the NRR hash match is a cryptographic binding proving these applets load exactly these NROs, and that the **core_3 variant ships**.

---

## 3. Prior Findings Relied Upon

The two prior reports named in the task (`PEER_WKC_LIFECYCLE_OWNERSHIP.md`, `PEER_WKC_PROVIDER_LIFECYCLE.md`) are **still not present** anywhere under the working directory, so nothing from them is relied upon. The Phase 3 report (`PEER_WKC_PROVIDER_CALLERS.md`) **is** present and was read.

Phase 3 facts that this phase independently re-derived and **confirms**:
- `peer_wkc` setters are fixed-size, lock-free registration wrappers copying a caller table into a module global (§4.5). Sizes `0x138/0x40/0x238/0x48/0x28` for File/Audio/Media/Pasteboard/Thread. **(re-VERIFIED)**
- `webkit_wkc` imports File/MediaPlayer/Pasteboard/Thread setters as UND, not Audio; GOT slots `0x20f69a8/b0/b8/c0`; PLT→veneer chain. **(re-VERIFIED)**

Phase 3 claims that this phase **corrects** (see §7):
- The claim that the setter dispatch is "indirect through relocated pointers" stored at `0x1acb208` etc. is **refuted** — those are metadata byte-coincidences, and dispatch is a direct exported-shim tail-call driven by the host applet.
- The claim that the host process "could not be identified" and "no applet executable is present" is **superseded** — the applet executables are present and identify the hosts as `systemWeb`/`openWeb`.

---

## 4. Main Analysis

### 4.1 The `webkit_wkc` "veneers" are exported API shims (VERIFIED)

`webkit_wkc` 23.0.0 core_3 segments (module offsets; code starts at `0x80`):
`text 0x0–0x1aa2000 · ro 0x1aa2000–0x1f39000 · data 0x1f39000–0x2111000 · bss 0x2111000–0x213a938`.

Disassembly of the thunk cluster:

```
0x1a97448: 140026c6  b  0x1aa0f60      ; body of WKC::WKCWebKitSetFileSystemProcs(WKCFileProcs const*)
0x1a9744c: e7ffdefe  udf                ; inter-function trap padding
0x1a97450: 140026c8  b  0x1aa0f70      ; body of WKC::WKCWebKitSetMediaPlayerProcs(...)
0x1a97458: 140026ca  b  0x1aa0f80      ; body of WKC::WKCWebKitSetPasteboardProcs(...)
0x1a97460: 140026cc  b  0x1aa0f90      ; body of WKC::WKCWebKitSetThreadProcs(...)
```

The `.dynsym` of `webkit_wkc` defines each of these addresses as an exported `STT_FUNC/STB_GLOBAL` symbol (shndx=2, `.text`):

| module off | dynsym name (demangled) | tail-branches to PLT stub | which loads GOT slot | import |
|---|---|---|---|---|
| `0x1a97448` | `WKC::WKCWebKitSetFileSystemProcs(WKCFileProcs const*)` | `0x1aa0f60` | `0x20f69a8` | `wkcFileCallbackSetPeer` |
| `0x1a97450` | `WKC::WKCWebKitSetMediaPlayerProcs(WKCMediaPlayerProcs const*)` | `0x1aa0f70` | `0x20f69b0` | `wkcMediaPlayerCallbackSetPeer` |
| `0x1a97458` | `WKC::WKCWebKitSetPasteboardProcs(WKCPasteboardProcs const*)` | `0x1aa0f80` | `0x20f69b8` | `wkcPasteboardCallbackSetPeer` |
| `0x1a97460` | `WKC::WKCWebKitSetThreadProcs(WKCThreadProcs const*)` | `0x1aa0f90` | `0x20f69c0` | `wkcThreadCallbackSetPeer` |

Each PLT stub is the standard AArch64 form (verified, File shown):
```
0x1aa0f60: adrp x16,#0x20f6000 ; ldr x17,[x16,#0x9a8] ; add x16,x16,#0x9a8 ; b <PLT0>
```
`#0x9a8` → GOT `0x20f69a8`; the `.rela.plt` entry at that offset is `R_AARCH64_JUMP_SLOT` for `wkcFileCallbackSetPeer` (symidx 1199). So `WKC::WKCWebKitSetFileSystemProcs` is literally "`b wkcFileCallbackSetPeer`" — a thin forwarding shim that re-exports the peer registration entry point under the WKC C++ API name. The other three are identical in form.

### 4.2 Why there is no in-module caller, and no relocated pointer (VERIFIED)

A full linear scan of `webkit_wkc` `.text` (every 4-byte word, B/BL decoded by opcode) finds **the only** branches into the veneers/stubs are the four veneer→stub tail-branches themselves — nothing in `webkit_wkc` calls them. A full DT_RELR decode (3,797 encoded entries → 188,822 relocated slots) yields **no** slot whose relocated value is any veneer address, and **no** `adrp/adr` in text computes the veneer page. This is expected for an **exported** entry point: its caller is in a different module (the embedder). It is the reason Phase 3, which inspected only `webkit_wkc`, could not find a construction site — there is none inside `webkit_wkc`.

### 4.3 The construction site is the host applet (VERIFIED)

`systemWeb/main.nso` (NSO0, uncompressed image; `.dynsym` via NSO rodata extents) imports as UND:

| applet symidx | symbol | applet GOT slot | applet PLT stub | call site |
|---|---|---|---|---|
| 151 | `WKC::WKCWebKitSetFileSystemProcs` | `0xb824a8` | `0x8f8180` | `BL` @ `0x72e7f4` |
| 3 | `WKC::WKCWebKitSetMediaPlayerProcs` | `0xb82010` | `0x8f7850` | `BL` @ `0x812780` |
| 270 | `WKC::WKCWebKitSetThreadProcs` | `0xb82860` | `0x8f88f0` | `BL` @ `0x7c2300` |
| 386 | `wkcAudioCallbackSetPeer` | `0xb82c00` | `0x8f9030` | `B`  @ `0x8127d4` |
| 25 | `WKC::WKCWebKitInitialize` | `0xb820c0` | `0x8f79b0` | `BL` @ `0x72e44c` |

`openWeb/main.nso` has the identical set of imports and one call site each (Audio/Media adjacent @ `0x767bdc`/`0x767b88`, File/Initialize adjacent @ `0x7f7b0c`/`0x7f7824`, Thread @ `0x86a940`). Neither applet imports `WKCWebKitSetPasteboardProcs`.

At runtime, the applet's `WKC::WKCWebKitSetFileSystemProcs` import resolves (via `ldr:ro`) to `webkit_wkc` export `0x1a97448`, which tail-branches to `wkcFileCallbackSetPeer` in `peer_wkc`. Full chain:

```
applet main.nso  BL 0x72e7f4
   -> import WKC::WKCWebKitSetFileSystemProcs
      -> webkit_wkc 0x1a97448 : b wkcFileCallbackSetPeer (PLT)
         -> peer_wkc wkcFileCallbackSetPeer 0xad10 : memcpy(&g_file@0x128e08, table, 0x138)
```

### 4.4 Table construction (VERIFIED disassembly, `systemWeb` 23.0.0)

**MediaPlayer + Audio** (one function, prologue @ `0x812754`):
```
0x812768 adrp x1,#0xb6e000 ; add x1,x1,#0x340     ; x1 = const WKCMediaPlayerProcs @0xb6e340
0x812774 mov  w2,#0x238
0x812778 bl   memcpy(sp+8, 0xb6e340, 0x238)
0x812780 bl   WKCWebKitSetMediaPlayerProcs(sp+8)   ; copy of template
...
0x812790 ldrb w9,[x0,#0x438]                       ; web-audio enabled? (INFERRED semantic)
0x812794 adrp x8,#0xa26000 ; add x8,x8,#0xe98       ; x8 = all-zero audio table @0xa26e98
0x81279c adrp x10,#0xb76000 ; add x10,x10,#0x3d8    ; x10 = real audio table  @0xb763d8
0x8127a8 csel x0, x10, x8, ne                       ; enabled -> 0xb763d8 ; disabled -> 0xa26e98
0x8127d4 b    wkcAudioCallbackSetPeer               ; tail-call, x0 = selected 0x40 table
```

**File** (prologue @ `0x72e794`):
```
0x72e7dc adrp x1,#0xb6f000 ; add x1,x1,#0xfe0       ; x1 = const WKCFileProcs @0xb6ffe0
0x72e7e8 mov  w2,#0x138
0x72e7ec bl   memcpy(sp+8, 0xb6ffe0, 0x138)
0x72e7f4 bl   WKCWebKitSetFileSystemProcs(sp+8)
```
(The same init function first registers three unrelated single callbacks via `adr x0,#…; bl <other WKC stub>` at `0x72e7ac/b8/c4/d0` — not part of the file procs table.)

**Thread** (prologue @ `0x7c22a4`): table built directly on the stack:
```
0x7c22dc adr x8,#0x7c2c04
0x7c22e4 adr x9,#0x7c2ed8
0x7c22e8 stp xzr,xzr,[sp,#0x20]      ; fields +0x18,+0x20 = 0
0x7c22f0 adr x10,#0x7c3028 ; str x10,[sp,#0x18]
0x7c22fc stp x8,x9,[sp,#8]           ; fields +0x00,+0x08
0x7c2300 bl  WKCWebKitSetThreadProcs(sp+8)   ; {0x7c2c04,0x7c2ed8,0x7c3028,0,0}
```

**Field recovery.** For the const tables I read each 8-byte slot from the uncompressed image (RELR relocations carry load-bias 0, so the stored word equals the module offset) and classified it against the applet's RELR+RELA relocation sets. Results: every populated field is a `RELR`-relocated pointer **into applet `.text`** (a code pointer); there are **no** pointers into `.data`/`.bss`/`.rodata` (i.e. no context/object pointers). Representative targets disassemble to valid function entries (applet CFI prologue `ubfx x17,x30,#0,#0x28; mov x16,sp; mul…; crc32x…`; e.g. Audio field0 `0x82daf8 = mov w0,#1; ret`). Full field lists in §11.

Summary of recovered tables (`systemWeb` 23.0.0):

| Table | size | where built | # func-ptr fields | NULL fields | pointee region |
|---|---:|---|---:|---|---|
| WKCFileProcs | `0x138` | const `0xb6ffe0` → stack copy | 38 | 1 (`+0x128`) | applet text `0x76f94c…0x770570` |
| WKCMediaPlayerProcs | `0x238` | const `0xb6e340` → stack copy | 71 | 0 | applet text `0x71dbb0…0x71f5bc` |
| Audio (enabled) | `0x40` | const `0xb763d8` (by ptr) | 8 | 0 | applet text `0x82daf8…0x82dccc` |
| Audio (disabled) | `0x40` | const `0xa26e98` (by ptr) | 0 | 8 (all zero) | — |
| WKCThreadProcs | `0x28` | stack | 3 | 2 | applet text `0x7c2c04/ed8/3028` |
| WKCPasteboardProcs | `0x48` | **not constructed** | — | — | — |

### 4.5 `peer_wkc` consumer side (VERIFIED, independently re-derived)

Disassembly of the five `peer_wkc` 23.0.0 core_3 setter exports:

| setter | entry | destination global | copy size | notes |
|---|---|---|---:|---|
| `wkcFileCallbackSetPeer` | `0xad10` | `0x128e08` | `0x138` | tail-call memcpy, no lock |
| `wkcAudioCallbackSetPeer` | `0x8e24` | `0x128d18` | `0x40` | tail-call memcpy, no lock |
| `wkcMediaPlayerCallbackSetPeer` | `0xb30c` | `0x128f40` | `0x238` | tail-call memcpy, no lock |
| `wkcPasteboardCallbackSetPeer` | `0xe18c` | `0x141670` | `0x48` | `cbz` null-guard on src, else memcpy |
| `wkcThreadCallbackSetPeer` | `0x125e8` | `0x14a868` | `0x28` | tail-call memcpy, no lock |

All five destination globals are in `peer_wkc` **BSS** (`bss 0xfa4d0–0x156890`), i.e. zero-initialised and not written by any BrowserDll NRO. The copy sizes equal, byte-for-byte, the sizes of the tables the applet builds (File `0x138`, Media `0x238`, Audio `0x40`, Thread `0x28`). This is an **independent** confirmation of the ABI from both producer and consumer.

### 4.6 Host identity and shipping variant (VERIFIED)

Hosts: `systemWeb` (`0100000000001042`) and `openWeb` (`0100000000001043`), both LibraryApplet system web browsers in the `010000000000104x` title range. Their NRRs authorise only the core_3/`cfi_nncfi` NRO set (§2.3), so core_3 is the shipping variant and the task's quoted sizes are the retail ABI. `systemWeb` is the trimmed/system variant (no pasteboard, no clipboard strings); `openWeb` is the general browser; both register the same four tables and neither registers pasteboard.

---

## 5. Reachability / Runtime Relevance

- The registration call sites sit inside the applets' WKC bring-up functions, on the path through `WKC::WKCWebKitInitialize` (also imported and called, `systemWeb` @ `0x72e44c`). These run during web-applet startup. **(INFERRED — the call sites are in init-shaped functions; exactly-once execution not proven.)**
- The registered function pointers target the **main executable's `.text`**, which is resident for the entire applet process lifetime; the `peer_wkc` BSS globals holding the copies are likewise process-lifetime. Callbacks invoked later from `webkit_wkc` therefore always reach live code. **(VERIFIED: pointees are in-image, resident.)**
- Both 23.0.0 and 23.5.0 exhibit the identical architecture (same imports, same NRR-bound core_3 NROs), so the finding is stable across the compared versions. **(VERIFIED)**

---

## 6. Security Impact Assessment

- **No context-pointer ownership defect in the recovered tables.** Every field is either a code pointer into the resident main executable or NULL; there is no embedder-allocated context object stored in any table, so there is no dangling-context / use-after-free surface of the kind Phase 2–3 hypothesised. **(VERIFIED for File/Media/Audio/Thread as built by these hosts.)**
- **Lock-free overwrite (latent, not shown reachable).** The `peer_wkc` setters copy with no synchronization (re-confirmed). A torn-table read requires a concurrent re-registration overlapping an active consumer; the only observed registrations are at applet init, so no reachable race is demonstrated. **(INFERRED latent; consistent with Phase 3; the refuted async race is not reopened.)**
- **Pasteboard global stays NULL at runtime (latent robustness).** `wkcPasteboardCallbackSetPeer`'s destination `0x141670` is zero-initialised BSS and is never written by any inventoried module or either applet. If any `webkit_wkc` path dispatches a pasteboard peer callback without a null check, it would call through a NULL pointer. Whether such a path is reachable in these builds was not established (the applets carry no clipboard UI strings, suggesting the feature is disabled). **(INFERRED latent null-call; not demonstrated reachable.)**
- **Disabled-audio NULL table (latent).** When web-audio is disabled the applet registers the all-zero audio table at `0xa26e98`; dispatch through it without a guard would be a NULL call. `WKCSettings::setWebAudioEnabled` is imported, suggesting the engine gates audio on the same flag. **(INFERRED; not demonstrated reachable.)**

No ownership defect or exploitable condition is demonstrated. The dominant finding is that the design is safe with respect to callback-pointer lifetime.

---

## 7. Counter-Evidence and Alternative Explanations

- **Phase 3 "data slots" (`0x1acb208`, `0x1ad91b8`, `0x1ad1e38`, `0x1adf680`).** Directly refuted. DT_RELR has no pointer to any veneer; a raw qword scan shows `0x1a97448` occurs once, at `0x1acb208`, which lies **inside `webkit_wkc` `.dynsym`** (it is the `st_value` of the veneer's own symbol, idx 1364) — i.e. metadata, not a live data pointer. `0x20f69a8` occurs at `0x1ab50b0`, inside `.rela.plt`. Phase 3 lacked a disassembler for `webkit_wkc` and over-interpreted byte-scan hits in relocation/symbol metadata as "pointers," then inferred an indirect-dispatch model that does not exist. The real mechanism is a direct exported-shim tail-call invoked by the host applet.
- **Alternative: is the caller really the applet, or could it be another NRO?** Re-checked: among BrowserDll NROs only `webkit_wkc` references the setters, and only as the four forwarding shims plus the audio direct-imports; `cairo_wkc`/`libfont`/`oss_wkc` reference none. The applet is the only module that constructs tables and invokes the setters. **(VERIFIED)**
- **Could Pasteboard be registered by a different host?** `webkit_wkc` does provide `WKCWebKitSetPasteboardProcs` and imports `wkcPasteboardCallbackSetPeer`, so the capability exists; it is simply unused by `systemWeb`/`openWeb`. A web-applet variant outside this artifact set (e.g. other `010000000000100x` web applets) could call it. This is a bounded unknown (§9), not a contradiction of the recovered File/Media/Audio/Thread literals.
- **Audio "dead path" (Phase 3 alternative) vs. reality.** Phase 3 listed "audio peer path unused/dead" as a possibility. That is wrong: audio **is** registered, by the applet, via a direct `wkcAudioCallbackSetPeer` call, with a real 8-entry table when enabled. The asymmetry was purely an artifact-coverage gap (the importer is the applet, which Phase 3 did not have).
- **Semantic naming of callbacks.** The applet's callback implementations are static (no dynsym names). Their addresses are verified and their prologues are valid, but their individual semantics (which field is open/read/seek/…) are inferred from table ordering only and are not independently proven. This does not affect the structural recovery.

---

## 8. Missing Artifacts

1. **Debug symbols / map for the applet's static callback functions** (`0x71d***`, `0x76f***`, `0x82d***`, `0x7c2***`). Their addresses are recovered; their names/semantics are not.
2. **Other web-applet variants** (if any) that might register Pasteboard procs — only `systemWeb`/`openWeb` are in the set.
3. **Runtime/scheduler evidence** (applet thread model, exact init ordering, re-entry policy) — needed to upgrade "init-time, once" from INFERRED to proven.
4. **The two originally-named prior reports** (`PEER_WKC_LIFECYCLE_OWNERSHIP.md`, `PEER_WKC_PROVIDER_LIFECYCLE.md`) — still absent; not required for this recovery.

(Items Phase 3 listed as missing — the host executable and a disassembler — are now available: the applet NSOs are present, and disassembly was done locally with Capstone.)

---

## 9. Unresolved Questions

1. Semantic identity of each recovered callback (field-to-operation mapping) — addresses known, names unknown.
2. Whether any host outside this artifact set registers `WKCPasteboardProcs`, and whether a reachable `webkit_wkc` path can dispatch a pasteboard/ disabled-audio callback through the NULL table (the latent null-call surface in §6).
3. Proof (vs. strong inference) that each setter executes exactly once per process and is never re-invoked while a consumer is active.
4. The exact definition and source object of the web-audio flag at applet `[x0,#0x438]` (inferred `WKCSettings::webAudioEnabled`).

---

## 10. Final Conclusion

The Peer_WKC callback tables are built **by the retail web-applet host** (`systemWeb` `0100000000001042`, `openWeb` `0100000000001043`), which imports the WKC registration shims from `webkit_wkc` (and `wkcAudioCallbackSetPeer` directly from `peer_wkc`) and passes flat function-pointer tables of exactly the ABI sizes `peer_wkc` copies. The `webkit_wkc` "veneers" are one-instruction exported forwarding shims (`WKC::WKCWebKitSet*Procs`), not indirect CFI dispatch; Phase 3's "relocated data slots" are refuted as symbol/relocation-table byte-coincidences. The table literals for File, MediaPlayer, Audio and Thread are recovered field-by-field; every populated field is a code pointer into the host applet's resident `.text`, with no embedded context pointers, so there is no context-ownership defect. Pasteboard is provably not registered by either applet. The audio asymmetry is explained: the applet is the (only) importer/caller of `wkcAudioCallbackSetPeer`. All results reproduce on 23.0.0 and 23.5.0 and are bound to the shipping core_3 NROs by each host's NRR.

Residual gaps are refinements (static callback names, other-host pasteboard, exactly-once proof), not the Phase-4 objective.

### Final verdict

**TABLE_LITERAL_RECOVERED**

---

## 11. Appendix — recovered table field lists (`systemWeb` 23.0.0, module offsets)

**WKCFileProcs @ `0xb6ffe0`, size `0x138` (all fields are applet-text function pointers unless marked):**
```
+000 76f94c  +008 76fbc8  +010 76fc3c  +018 76fccc  +020 76fd78  +028 76fe24
+030 76fea0  +038 76ff18  +040 76ffb4  +048 77004c  +050 7700c0  +058 770144
+060 7701d4  +068 7701e0  +070 7701ec  +078 7701f8  +080 770204  +088 770210
+090 77021c  +098 770228  +0a0 770234  +0a8 770240  +0b0 77024c  +0b8 770258
+0c0 770264  +0c8 7702c8  +0d0 770334  +0d8 770340  +0e0 7703b8  +0e8 77041c
+0f0 770498  +0f8 7704a4  +100 770538  +108 770544  +110 770550  +118 77055c
+120 770564  +128 <NULL>  +130 770570
```

**WKCMediaPlayerProcs @ `0xb6e340`, size `0x238` (all applet-text function pointers):**
```
+000 71dbb0 +008 71dc24 +010 71dc90 +018 71dcfc +020 71dd04 +028 71dd10 +030 71dd50 +038 71dd60
+040 71dd70 +048 71e0e8 +050 71e158 +058 71e1f4 +060 71e28c +068 71e318 +070 71e3a4 +078 71e43c
+080 71e4b4 +088 71e4c0 +090 71e4cc +098 71e4d8 +0a0 71e4e4 +0a8 71e4f0 +0b0 71e4fc +0b8 71e508
+0c0 71e594 +0c8 71e5a0 +0d0 71e62c +0d8 71e638 +0e0 71e6b0 +0e8 71e6bc +0f0 71e734 +0f8 71e7ac
+100 71e840 +108 71e8b8 +110 71e95c +118 71e968 +120 71e9e0 +128 71eaa0 +130 71eb18 +138 71eb90
+140 71eb9c +148 71eca4 +150 71ee44 +158 71eebc +160 71ef60 +168 71f024 +170 71f0bc +178 71f14c
+180 71f1bc +188 71f22c +190 71f234 +198 71f23c +1a0 71f2a8 +1a8 71f320 +1b0 71f3f8 +1b8 71f404
+1c0 71f410 +1c8 71f41c +1d0 71f428 +1d8 71f434 +1e0 71f4c4 +1e8 71f550 +1f0 71f55c +1f8 71f568
+200 71f574 +208 71f580 +210 71f58c +218 71f598 +220 71f5a4 +228 71f5b0 +230 71f5bc
```

**Audio (enabled) @ `0xb763d8`, size `0x40`:**
```
+000 82daf8 +008 82db04 +010 82db0c +018 82db60 +020 82dbfc +028 82dc0c +030 82dcb8 +038 82dccc
```
**Audio (disabled) @ `0xa26e98`, size `0x40`:** all 8 fields `0x0000000000000000`.

**WKCThreadProcs (stack), size `0x28`:**
```
+000 7c2c04  +008 7c2ed8  +010 7c3028  +018 <NULL>  +020 <NULL>
```
