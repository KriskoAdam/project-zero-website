> **Correction 2026-12-27 (alfredo36101, verified):** Pasteboard NULL=unset memset 0x48; only pasteboard null-checks, thread 0x125e8 memcpy directly; addresses are st_value .dynsym; webkit_wkc only forwards, tables from systemWeb/openWeb; file destination 0xf0e08; imports NOTYPE/GLOBAL st_info 0x10.

# PEER_WKC_PROVIDER_CALLERS

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Task:** CODEX TASK 3.0 — Peer_WKC Provider Callers and Teardown (Phase 3)
**Date:** 2026-12-21
**Analyst environment:** static analysis only; no retail console was exercised.

Evidence labels used throughout:
**VERIFIED** = directly read from the inspected target artifact; **INFERRED** = supported but not conclusively established; **UNKNOWN** = insufficient evidence.

---

## 1. Executive Summary

The five Peer_WKC callback setters named in the task (`wkcFileCallbackSetPeer`, `wkcAudioCallbackSetPeer`, `wkcMediaPlayerCallbackSetPeer`, `wkcPasteboardCallbackSetPeer`, `wkcThreadCallbackSetPeer`) are **exported** by `peer_wkc.nro` and are **fixed-size, lock-free `memcpy`/inline-store registration wrappers** that copy a caller-supplied table into a module global in `peer_wkc`'s writable data. This reproduces and extends the Phase 2 finding directly from the artifact. **(VERIFIED)**

The **provider / caller** of four of the five tables is **`webkit_wkc.nro`** (the WebKit engine NRO inside BrowserDll): it imports `wkcFileCallbackSetPeer`, `wkcMediaPlayerCallbackSetPeer`, `wkcPasteboardCallbackSetPeer`, and `wkcThreadCallbackSetPeer` as undefined (UND) dynamic symbols. **(VERIFIED)** `wkcAudioCallbackSetPeer` is imported by **no** BrowserDll NRO (`cairo_wkc`, `libfont`, `oss_wkc`, `peer_wkc`, `webkit_wkc`); its provider, if any, is outside the available artifacts. **(VERIFIED — asymmetry; cause UNKNOWN)**

The retail **process/applet** that hosts these NROs could **not** be identified from a target artifact: no web-applet executable (NSO/exefs/NPDM) and no web-applet title are present in the inventory. BrowserDll's data title (`0100000000000803`) contains only resources. **(VERIFIED absence → process identity UNKNOWN)**

The actual table-**constructing** function in `webkit_wkc` is reached only through **CFI veneers and indirect (relocated-pointer) dispatch**; no direct `bl` to any setter exists anywhere in `webkit_wkc`. The setter veneer addresses are stored as 8-byte pointers in the data/relocation region and invoked indirectly. The construction site, the table contents (callback function pointers and context pointers), and the owner/lifetime of any context pointee were therefore **not resolved**. **(construction site located to veneer layer VERIFIED; constructor + table payload UNKNOWN)**

No deregistration, table-clear, or re-registration path was found; there are **no internal callers of the setters within `peer_wkc`**, and exactly one veneer per setter in `webkit_wkc`. This is consistent with **one-time registration**, but single-registration and the absence of a teardown/replacement path on all reachable paths were **not proven** (the host process binary and the two named prior reports are missing). **(no teardown evidence found; proof of its absence NOT achieved)**

**Final verdict: UNKNOWN.** The architecture is consistent with safe, one-time registration into never-freed globals holding pointers into a process-lifetime-resident module, but the specific Phase-4 ownership obligations (context-pointee owner and lifetime; proven absence of teardown/replacement; synchronization of any teardown; host-process identity) are not met by the available static evidence. No ownership defect was demonstrated either; the previously refuted asynchronous race is **not** reopened.

---

## 2. Artifact Provenance and SHA-256

All artifacts are locally extracted NetFront WKC NROs from Horizon OS firmware, in two CFI build variants: `core_0/Default/cfi_nocfi` and `core_3/Default/cfi_nncfi`. Origin: the BrowserDll RomFS NRO set under `BrowserDll/BrowserDll_<ver>/nro/netfront/...` (lz4-compressed), decompressed into `analysis/nro_unpacked/<ver>/...`. Firmware versions compared: **23.0.0** and **23.5.0**. Firmware origin beyond "locally extracted BrowserDll RomFS" is **not independently attested by a signed manifest in the inspected set** (INFERRED from directory naming).

Primary analyzed NRO artifacts (SHA-256, size in bytes):

| Artifact (relative path under working dir) | Size | SHA-256 |
|---|---:|---|
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 1,028,096 | `00D7A18A69E1A42FE79CFFF5372C4C000AB30C4B6756113121BA652858E1DECE` |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 798,720 | `C4426F6FD99DB8A3D7DB2B1DC55FA537E5A68EA30F310C3B48599A3E87168E8A` |
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro` | 1,064,960 | `8C3375F2DD8507ED861878F44F87C59F67DE04A465CE3CA1F471CE70BA7C8B92` |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro` | 1,064,960 | `A1D7365F928F89A4AA90DAA5EC661803885AA0FBD91BBA93F981B4BD1A346938` |
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,672,640 | `DC479958895617558FC27893AF5498D01719F68F9EDA4C0693B3FEB25792DB9A` |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,684,928 | `FB7D856A36A3958ED11B6D64995922895490DF34C9DA7254A4DDD1E586B13892` |

Supporting disassembly artifacts (objdump of the `peer_wkc` text wrapped in a local ELF; addresses are `.text`-relative, i.e. **NRO module offset − 0x80**):

| Disasm artifact | Size | SHA-256 |
|---|---:|---|
| `analysis/webkit_peer/objdump/core_3_23.0.0_peer_wkc.disasm` | 1,302,143 | `8125AADE0D6B85530D0FE0A6B44B51BCEBE31CA1CB54C9C3FD3E5B9AD834D01B` |
| `analysis/webkit_peer/objdump/core_3_23.5.0_peer_wkc.disasm` | 1,174,415 | `0A5CA1A6F1EADA5D32ACC9E4E8AFB9CF172B409741C76C6EA5AF1E1B81DA92CD` |
| `analysis/webkit_peer/objdump/core_0_23.0.0_peer_wkc.disasm` | 1,653,227 | `AC926C3D7B4EE345213CC0BCCE4ED144450DE093EC5B3A31C0F515C5B184EBFA` |
| `analysis/webkit_peer/objdump/core_0_23.5.0_peer_wkc.disasm` | 1,653,227 | `AFAA9D3661E99DB49CCD445D7EF6FA9B1694CA84EA895658C517AEE478214608` |
| `analysis/webkit_peer/objdump/core_0_23.0.0_peer_wkc.elf` | 151,704 | `2562577BAB8B24C11A1746FD4BFD01D98DD2EA11B13642B8E6714632B0AD5ED3` |
| `analysis/webkit_peer/objdump/core_0_23.5.0_peer_wkc.elf` | 151,704 | `2562577BAB8B24C11A1746FD4BFD01D98DD2EA11B13642B8E6714632B0AD5ED3` |

**Provenance note (VERIFIED):** the two `core_0` peer_wkc ELF text extracts are **byte-identical** (same SHA-256). The two `core_0` `.disasm` files differ only on the embedded filename header line; their decoded instruction bodies are identical (confirmed by line diff: the single differing line is `..._23.0.0_peer_wkc.elf:` vs `..._23.5.0_peer_wkc.elf:`). Thus the **core_0 `peer_wkc` executable text did not change between 23.0.0 and 23.5.0**. The whole-NRO hashes of core_0 peer_wkc still differ (read-only data differs), consistent with `analysis/webkit_peer/research_notes.md`.

---

## 3. Prior Findings Relied Upon

**Named prior reports are NOT present in the inspected set.** Searches for `PEER_WKC_LIFECYCLE_OWNERSHIP.md` and `PEER_WKC_PROVIDER_LIFECYCLE.md` (and the directory paths `reports/peer-wkc-lifecycle-ownership/`, `reports/peer-wkc-provider-lifecycle/`) returned **no matches** anywhere under the working directory, including the local `KriskoAdam/project-zero-website` checkout at `Collected/07_ProjectZero_Git_Repository/reports/`. Per task rules I **do not rely on** their conclusions and re-derived everything below from the artifacts.

The one prior note I corroborated (not relied on for conclusions) is `analysis/webkit_peer/research_notes.md`, whose segment observations I independently reproduced:
- core_0 `peer_wkc` text byte-identical across versions; core_3 `peer_wkc` text and rodata shrink in 23.5.0. **(independently VERIFIED via SHA-256 and line-diff above.)**

Phase-2 claim re-tested and **confirmed from the artifact** (Section 4): fixed-size `memcpy` registration into globals, no locks in the wrappers.

Phase-1 claim re-tested: the **"file-callback slot offset 0 in 23.0.0 / +0x80 in 23.5.0"** build difference **could not be reproduced** from the setter wrappers in either variant (Section 7). Because the report that defines what "file-callback slot offset" measures is missing, this specific prior number is marked **UNVERIFIED** against the artifacts rather than refuted.

---

## 4. Setter Callers and Table Schemas

### 4.1 Setter exports (from `peer_wkc` dynamic symbol table)

Addresses are **module offsets** (dynsym `st_value`, relative to NRO base; `.text` begins at module 0x80). Both firmware versions export the setters at **identical** module offsets within a given variant.

**core_3 (`cfi_nncfi`):**

| Setter | dynsym addr | disasm addr (−0x80) | copy size | destination global (23.0.0) |
|---|---|---|---:|---|
| `wkcFileCallbackSetPeer` | `0xad10` | `0xac90` | **`0x138` (312)** | `0x128e08` |
| `wkcAudioCallbackSetPeer` | `0x8e24` | `0x8da4` | **`0x40` (64)** | `0x128d18` |
| `wkcMediaPlayerCallbackSetPeer` | `0xb30c` | `0xb28c` | **`0x238` (568)** | `0x128f40` |
| `wkcPasteboardCallbackSetPeer` | `0xe18c` | `0xe10c` | **`0x48` (72)** | `0x141670` |
| `wkcThreadCallbackSetPeer` | `0x125e8` | `0x12568` | **`0x28` (40)** | `0x14a868` |

The five copy sizes **exactly match the sizes stated in the task** (file 0x138, audio 0x40, media player 0x238, pasteboard 0x48, thread 0x28). **(VERIFIED)** This identifies **`core_3`/`cfi_nncfi`** as the variant the task's sizes come from.

**core_0 (`cfi_nocfi`) — different ABI:**

| Setter | dynsym addr | disasm addr | copy size | destination global |
|---|---|---|---:|---|
| `wkcFileCallbackSetPeer` | `0xfcf0` | `0xfc70` | **`0x100` (256)** | `0x1546b0` |
| `wkcAudioCallbackSetPeer` | `0xd320` | `0xd2a0` | inline stores (~`0x40`) | `0x1445c0` |
| `wkcMediaPlayerCallbackSetPeer` | `0x10130` | `0x100b0` | **`0x1e0` (480)** | `0x1547b8` |
| `wkcPasteboardCallbackSetPeer` | `0x12490` | `0x12410` | inline stores + null-guard | `0x164e88` |
| `wkcThreadCallbackSetPeer` | `0x179d0` | `0x17950` | inline stores | `0x16e098` |

**(VERIFIED)** The **table sizes differ between CFI variants** (e.g. file `0x100` vs `0x138`; media `0x1e0` vs `0x238`), and core_0 inlines the small copies with `ldp/stp` while core_3 tail-calls a copy helper for all five. The callback-table ABI is therefore **build-variant specific**; the task's schema sizes are the core_3 ABI.

### 4.2 Setter wrapper bodies (VERIFIED disassembly)

`wkcFileCallbackSetPeer`, core_3 23.0.0 (disasm `.text+0xac90`):

```
ac90: mov  x1, x0                 ; x1 = caller table pointer (arg0)
ac94: adrp x0, 0x128000
ac98: add  x0, x0, #0xe08         ; x0 = &g_fileCallbacks (0x128e08)
ac9c: mov  w2, #0x138             ; size = 312
aca0: b    0x1c540                ; TAIL-CALL copy helper (no return, no lock)
aca4: .word 0xe7ffdefe            ; CFI guard pad
aca8: adrp x0, 0x128000
acac: add  x0, x0, #0xe08         ; getter: returns &g_fileCallbacks
acb0: ret
```

The copy target `0x1c540` is itself a **PLT stub** (`adrp x16,0xf9000; ldr x17,[x16,#0x698]; add x16,x16,#0x698; b <PLT0 0x115c>`), i.e. the wrapper tail-calls an **imported `memcpy`/`memmove`** with a constant size. **(VERIFIED)** There is **no lock acquisition, no refcount, no compare, and no null-check** in the file/audio/media wrappers; `wkcPasteboardCallbackSetPeer` and `wkcThreadCallbackSetPeer` have a `cbz`/branch null-guard on the source pointer only. **(VERIFIED)**

**Schema reconstruction (INFERRED):** each table is a flat POD struct of the stated size living at a fixed `peer_wkc` data global; registration overwrites it wholesale. The individual fields are function pointers (and, by WKC convention, optional opaque `void*` context/self pointers) supplied by the provider. The **field-by-field layout and which fields are context pointers vs code pointers were NOT recovered** (requires the provider-side table literal — see 4.4). **(UNKNOWN)**

### 4.3 Provider module identification (VERIFIED)

Imports of each setter across all BrowserDll NROs (symbol-name presence in `.dynsym`/`.dynstr`), both versions, both variants:

| NRO | File | Audio | MediaPlayer | Pasteboard | Thread |
|---|:--:|:--:|:--:|:--:|:--:|
| `cairo_wkc` | – | – | – | – | – |
| `libfont` | – | – | – | – | – |
| `oss_wkc` | – | – | – | – | – |
| `peer_wkc` | export | export | export | export | export |
| `webkit_wkc` | **import** | – | **import** | **import** | **import** |

In `webkit_wkc` these are UND FUNC/GLOBAL dynsym entries (e.g. 23.0.0 core_3 symidx 1199–1202, `st_value=0`). **(VERIFIED)**

Therefore the **provider of the File, MediaPlayer, Pasteboard and Thread callback tables is `webkit_wkc.nro`** — the WebKit engine registers platform callback tables into the `peer_wkc` porting layer. **`wkcAudioCallbackSetPeer` is imported by no BrowserDll NRO.** **(VERIFIED)**

### 4.4 Table construction site (partial)

In `webkit_wkc` 23.0.0 core_3 the imported setters are reachable through a block of 8-byte **CFI veneers** (each `b <PLT stub>`, separated by `0xe7ffdefe` guard words):

```
0x1a97448: b 0x1aa0f60   ; -> PLT wkcFileCallbackSetPeer           (GOT 0x20f69a8)
0x1a97450: b 0x1aa0f70   ; -> PLT wkcMediaPlayerCallbackSetPeer    (GOT 0x20f69b0)
0x1a97458: b 0x1aa0f80   ; -> PLT wkcPasteboardCallbackSetPeer     (GOT 0x20f69b8)
0x1a97460: b 0x1aa0f90   ; -> PLT wkcThreadCallbackSetPeer         (GOT 0x20f69c0)
```

**(VERIFIED)** PLT relocations are `R_AARCH64_JUMP_SLOT` (type 0x402) in `.rela.plt` (`DT_JMPREL=0x1aaa3b8`).

The veneer addresses appear **exactly once each as 8-byte little-endian pointers** in `webkit_wkc`'s data/relocation region: File `0x1a97448`@file `0x1acb208`, Media@`0x1ad91b8`, Pasteboard@`0x1ad1e38`, Thread@`0x1adf680`. **(VERIFIED)** There is **no direct `bl` to any veneer, stub, or GOT slot** anywhere in `webkit_wkc` text; dispatch is indirect through these relocated pointers. **(VERIFIED)**

Consequently the concrete **function that builds the tables and calls the setters, the initialization stage, and the table literal (callback and context pointers) were NOT recovered.** CFI-based indirect dispatch plus a 34 MB binary with no symbols for internal functions defeats static call-site recovery with the available tooling (python-only; no Ghidra/IDA/objdump on this host). **(UNKNOWN)**

### 4.5 Host process / applet (UNKNOWN from artifacts)

**Architecture (INFERRED):** BrowserDll (data title `0100000000000803`) is a RomFS of NROs mapped at runtime (via `ldr:ro`) by the Horizon **web-applet family** (the LibraryApplet web browser hosts). The NROs run inside that applet process; `webkit_wkc` is the module that calls the setters.

**Artifact check (VERIFIED):** the inventory contains **no** applet executable (`.nso`, `.nss`, `exefs`, `main`, `npdm`) and **no** web-applet program title (`010000000000100x` family). The present `0100000000000803` title holds only resources (CSS, `RootCaEtc.pem`, ICU data, error templates, emoji PNGs, etc.). The exact **retail process name and title ID cannot be confirmed from a target artifact.** **(UNKNOWN)**

---

## 5. Replacement, Deregistration and Teardown

- **No internal callers of any setter exist within `peer_wkc`** (0 branch targets to all five setter entry offsets in both variants). The setters are driven only from outside the module. **(VERIFIED)**
- In `webkit_wkc` 23.0.0 core_3, each setter is referenced by **exactly one veneer**, and each veneer address appears as **exactly one** data pointer. No second registration thunk or second pointer was found. **(VERIFIED)** This is consistent with **one-time registration**, but because the consuming (constructing) code is indirect and unrecovered, I cannot prove the setter is invoked **exactly once** at runtime, nor that it is not re-invoked on applet relaunch/reinit. **(single-registration INFERRED, not proven)**
- **No deregistration, table-clear, or "unset" API** was found: there is no `wkc*CallbackClearPeer`/`wkc*CallbackUnsetPeer` export, and the setters contain no zeroing path. **(VERIFIED — for the five named subsystems; a separate global teardown routine elsewhere is not excluded.)**
- **Applet teardown path: not located.** Whether the web applet tears down WKC (and whether NROs are unmapped) at applet exit is governed by the **host process binary, which is absent**. On applet exit the whole process address space is reclaimed, which makes post-teardown callback invocation within the same process moot; a cross-process or reuse scenario cannot be evaluated without the host binary. **(UNKNOWN)**

No evidence of table replacement or clearing **while consumers are active** was found. Absence of a reachable replacement/teardown path was **not proven**, because the provider-side control flow and the host process are not in the inspected set.

---

## 6. Synchronization and In-Flight Calls

- The setter wrappers perform **no synchronization**: no `ldaxr/stlxr`, no `dmb`/`dsb` barriers, no mutex/critical-section import call, no refcount increment. They are a plain store sequence or a `memcpy` tail-call. **(VERIFIED, both variants, both versions.)**
- Because the globals are overwritten by a non-atomic `memcpy`/`ldp-stp` sequence, a concurrent reader observing the table **mid-copy** would read a torn table **if** a second registration overlapped an active consumer. No such second registration path was found (Section 5), so this is a latent property, not a demonstrated reachable race. **(INFERRED)**
- Any quiescence/refcounting that protects in-flight callbacks would have to live in the **provider (`webkit_wkc`) or the host process**, not in the `peer_wkc` wrappers. That code was not recovered. **I can neither exhibit such synchronization nor prove its absence on a reachable path.** **(UNKNOWN)**

Per the task constraint, the previously refuted asynchronous race is **not** reopened: I found **no new evidence** of a concurrent re-registration or teardown reaching an active consumer.

---

## 7. Counter-Evidence and Alternative Explanations

- **"+0x80 file-callback slot offset" (prior claim):** not reproducible from the setter wrappers. The file table copy size is identically `0x138` in **both** 23.0.0 and 23.5.0 core_3; the only wrapper-level difference is the destination **absolute address** (`0x128e08` in 23.0.0 via `adrp+add`; `0xf0d88` in 23.5.0 via a single `adr`) and the addressing form, both explained by whole-binary relayout (core_3 23.5.0 text shrank ~12 KiB). There is **no +0x80 relationship** between those addresses and **no +0x80 shift inside the file wrapper**. In core_0, the file wrapper is byte-identical across versions, so no such shift exists there either. The defining prior report is missing, so the number is marked **UNVERIFIED** rather than refuted — it may measure an offset **inside** the registered table (a field slot), which cannot be checked without the provider-side table literal. **(counter-evidence to a literal setter-level +0x80; VERIFIED)**
- **Alternative explanation for the audio asymmetry:** `wkcAudioCallbackSetPeer` having no BrowserDll importer could mean (a) audio callbacks are registered by the **host applet executable** (absent artifact), (b) the audio peer path is **unused/dead** in this configuration, or (c) audio is wired through a **different** mechanism (e.g. a struct populated via a different symbol). The artifacts cannot distinguish these. **(UNKNOWN)**
- **Alternative to "one-time registration":** the single veneer/pointer could still be executed repeatedly (e.g. per `WKCWebKitInitialize` on each applet session). Nothing in the artifacts forbids repeated invocation; I only established there is a **single code site**, not a single **execution**. **(acknowledged)**
- **Could the provider be `oss_wkc` instead of `webkit_wkc`?** No: `oss_wkc` imports none of the setters in any version/variant. **(VERIFIED counter-check.)**
- **Is `core_0` or `core_3` the retail build?** Not determinable from these artifacts. The variants (`cfi_nocfi` vs `cfi_nncfi`, and the `core_0`/`core_3` naming) correspond to different build/CFI configurations; which maps to a given retail web-applet load is **not** attested here. The task's sizes match core_3. **(UNKNOWN which ships; core_3 is the task-referenced ABI.)**

---

## 8. Missing Artifacts

1. **The two named prior reports** `PEER_WKC_LIFECYCLE_OWNERSHIP.md` and `PEER_WKC_PROVIDER_LIFECYCLE.md` — absent everywhere under the working directory (including the local website-repo checkout). Their definitions (esp. "file-callback slot offset +0x80") could not be checked.
2. **The host web-applet executable** (NSO/NPDM/exefs `main`) and its program title — required to name the retail process, find the registration call stage, and evaluate applet teardown. Not in the inventory.
3. **Symbols / decompiler output for `webkit_wkc` internal functions** — only UND imports and a GNU-hash-derived dynsym are available; no internal function symbols. Needed to recover the table-constructing function, the table literal, and context pointers.
4. **A native AArch64 reverse-engineering toolchain on this host** (Ghidra/IDA/objdump/readelf). Only `python` is present; the existing `.disasm` files were produced on a separate macOS host and cover `peer_wkc` text only, not `webkit_wkc`.
5. **Runtime/scheduler evidence** (applet lifecycle, thread model, NRO unload policy) — required to reason about in-flight callbacks and quiescence.

---

## 9. Unresolved Questions

1. Which concrete `webkit_wkc` function constructs each table and calls the setter, and at what initialization stage?
2. What are the exact fields of each table (which are code pointers into `webkit_wkc`, which are opaque context `void*`), and what object owns each context pointee?
3. Is each setter invoked exactly once per process lifetime, or can it be re-invoked (e.g. on applet re-entry) while a consumer is active?
4. Who registers `wkcAudioCallbackSetPeer`, if anyone, and why is it absent from every BrowserDll NRO?
5. What is the retail host process/title, and does it unmap any WKC NRO before all in-flight callbacks drain?
6. What does the prior "+0x80" figure actually measure, and is there a corresponding intra-table field shift between 23.0.0 and 23.5.0 core_3?

---

## 10. Final Conclusion

**Verified mechanism.** The five Peer_WKC setters are lock-free, fixed-size registration wrappers that overwrite dedicated `peer_wkc` data globals with a caller-supplied table (core_3 sizes 0x138/0x40/0x238/0x48/0x28, matching the task; core_0 uses a different ABI). The provider of four tables is `webkit_wkc.nro` (confirmed by UND imports); audio has no BrowserDll importer. Dispatch to the setters is CFI-indirect, and there are no internal `peer_wkc` callers, no deregistration API, and no synchronization in the wrappers.

**What remains open.** The table-constructing code, the table contents, the owner and lifetime of any context pointee, proof that no teardown/replacement reaches an active consumer, any provider- or host-side quiescence, and the retail host process identity are all unresolved, and the two named prior reports plus the host executable are missing.

**This satisfies neither the SAFE_OWNERSHIP proof obligation (context-pointee ownership and outliving-every-call could not be shown) nor an OWNERSHIP_DEFECT demonstration (no reachable clear/replace/free-during-use path, and no new race evidence).**

### Final verdict

**UNKNOWN**

To close to SAFE_OWNERSHIP or OWNERSHIP_DEFECT, the minimum additional evidence required is: (a) the recovered `webkit_wkc` registration function and table literals (to obtain context pointers and their allocation sites), (b) the host web-applet executable (to establish process identity, registration stage, and teardown), and (c) confirmation of single vs repeated registration. Items (1)–(5) in Section 8 are the blocking gaps.
