# PHASE 7 — FS.KIP1 / fsp-srv · fsp-pr · fsp-ldr DISPATCH DECODE

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Task:** AI Task 3.0 — IPC One Service: FSP-SRV (FS.kip1) Dispatch Decode (Phase 7)
**Date:** 2026-12-28
**Analyst host:** Windows 11, Python 3.13.14, Capstone 5.x (AArch64), `cryptography` 50.0.2 (AES-CTR). Static analysis only; nothing was run on retail hardware.
**Firmware:** HOS **23.6.0**, source files on disk under `C:\Users\<removed>\Downloads\switch\switch\Firmware_23.6.0\`.

All hashes, offsets and instructions below were re-derived on disk in this task. Prior-report numbers were treated as claims to be re-checked. This report distributes **hashes and metadata only**, never Nintendo binary bytes.

> **Correction 2026-12-28 (Alfredo's review, checked against 23.6.0):** fsp-srv has **136** accepted command IDs, not 135. Command **1400** also reaches handler `0x13620` (anything over 1300 goes to `0x55A8`, which lets 1400 through). Corrected documented names: 205 = `OpenDataStorageWithProgramIndex`, 510 = `OpenSystemDataUpdateEventNotifier`, 520 = `SimulateDeviceDetectionEvent`; 502 is not in Atmosphere's list, so its name below is not confirmed. The author's Windows username was removed from the firmware path line for privacy.


---

## 0. Address convention (stated per task rule)

Addresses are **module virtual addresses of the FS KIP1 with load base = 0** (KIP1/MOD0 image convention), which are **identical to byte offsets in my decompressed image** `FS_image.bin`. Segment map (from the KIP1 section headers, decompressed):

| Segment | VA range | size |
|---|---|---|
| `.text`   | `0x000000`–`0x1E02A4` | `0x1E02A4` |
| `.rodata` | `0x1E1000`–`0x2495E4` | `0x0685E4` |
| `.rwdata` (`.data`) | `0x24A000`–`0x269558` | `0x01F558` |
| `.bss`    | `0x26A000`–`0x10001E8` | ≈`0xD96000` |

`.text` is padded to `0x1E1000` before `.rodata` begins (`align(0x1E02A4,0x1000)=0x1E1000`), so there is no overlap. MOD0 header is at `0x1E1018`; `.dynamic` at `0x257F88`; relocations are **RELR only** (`DT_RELR=0x1E1058`, `RELRSZ=0x430`, no RELA). Because load base = 0, RELR relocations do not change stored values, so pointers in `.data` are already final in the image.

This differs from the applet NSO convention used in earlier phases (where VA = file-offset − 0x80); the `−0x80` adjustment does **not** apply to this KIP1 image.

---

## 1. Artifact provenance and SHA-256 (VERIFIED — full chain independently reproduced)

I reproduced the Phase-6 Task-7.0 extraction chain end-to-end with my own tooling (`extract_fs.py`) and every intermediate hash matches the extraction report in `KriskoAdam/project-zero-website` `reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md`.

| Stage | Name / origin | Size (bytes) | SHA-256 |
|---|---|---:|---|
| Source NCA | `…/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca` | 3,380,736 | *(container; not re-hashed)* |
| package2 | NCA RomFS `/nx/package2` | 2,888,192 (`0x2C1200`) | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` |
| INI1 | section-0 offset `0x8F000`, 7 processes | 2,274,092 (`0x22B32C`) | `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` |
| **FS.kip1** | **INI1 KIP index 0, name `FS`, TID `0100000000000000`** | **1,379,748 (`0x150DA4`)** | **`f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45`** ✔ |

**Decryption parameters (VERIFIED):** package2 header CTR at file offset `0x100`, PK21 magic at decrypted offset `0x150`; the matching key is **`package2_key_16`** (key generation `0x16`) — tried all 0x20 revisions, only `0x16` yields the `PK21` magic. Section 0 (`size 0x2C1000`, load `0x60000`) decrypted with its section CTR; `package_size == 0x200 + section_sizes[0]` holds exactly.

**All 7 INI1 KIP1 hashes match the report** (`extract_fs.py` output): FS, Loader (`8d29d0eb…`), NCM (`d324a29d…`), ProcessManager (`c6a85a9f…`), sm (`04a8db85…`), spl (`1ad1131e…`), boot (`436e3015…`).

**FS.kip1 layout (VERIFIED):** flags `0x7F` (all segments BLZ-compressed), priority 45, default core 3. Decompressed sizes match the report exactly: `.text 0x1E02A4` (comp `0x1041D4`), `.rodata 0x685E4` (comp `0x36EA0`), `.rwdata 0x1F558` (comp `0x15C30`). BLZ backward-decompression implemented per hactool `kip.c:kip1_blz_uncompress`; the decompressed image is self-consistent (valid A64 at entry, MOD0 present, RELR parses).

---

## 2. Step 1 — Service registration per name (VERIFIED)

FS registers **exactly three** service ports through a **single `nn::sf` ServerManager** object. The names live consecutively in `.rodata`:

| String | VA | ASCII |
|---|---|---|
| `fsp-srv` | `0x1E2DD1` | `fsp-srv\0` |
| `fsp-pr`  | `0x1E2DD9` | `fsp-pr\0` |
| `fsp-ldr` | `0x1E2DE0` | `fsp-ldr\0` |
| `fsp-srv` (2nd) | `0x1E8DF8` | used at `0x460C4` (separate site) |

The ServerManager singleton is constructed in the init function ending at `0x3828`; its C++ vtable `0x24A468` is stored at `[manager]` (`0x3774: adrp x8,#0x24a000; add x8,#0x468; str x8,[x19]`). The object is in `.bss` at **`0xEECBB8`** (`x19`), and a pointer to it is cached at `.bss` **`0xFD2148`** (`0x37A0: str x19,[x1]`, `x1=0xFD2148`). A session-slot init loop (`0x3730`, `w10=#0x3D=61` iterations, stride `0x88`) pre-allocates **61** session slots = 59 + 1 + 1.

Each port is registered via **`RegisterServer` = `sub_1C5B40`** with signature `RegisterServer(manager /*x0*/, port_index /*w1*/, max_sessions /*w2*/, &PortInfo{name_ptr, is_managed_name} /*x3*/)`:

| Service | Callsite | port_index (w1) | max_sessions (w2) | manager (x0) | Evidence |
|---|---|---:|---:|---|---|
| **fsp-srv** | `0x37D0` | **0** | **0x3B = 59** | `x19` (=`0xEECBB8`) | `0x37AC adrp x8,#0x1e2000; 0x37B0 add x8,#0xdd1` (fsp-srv); `0x37B8 mov w20,#1`; `0x37C0 str w20,[sp,#8]`; `0x37C8 mov w1,wzr`; `0x37CC mov w2,#0x3b`; `0x37D0 bl #0x1c5b40` |
| **fsp-pr** | `0x3800` | **1** | **1** | `0xEECBB8` | `0x37DC/E0 add x8,#0xdd9` (fsp-pr); `0x37E8/EC adrp x0,#0xeec000; add x0,#0xbb8`; `0x37F8 mov w1,#1`; `0x37FC mov w2,#1`; `0x3800 bl #0x1c5b40` |
| **fsp-ldr** | `0x3D5C` | **2** | **1** | `[0xFD2148]` (=`0xEECBB8`) | `0x3D3C ldr x0,[x8,#0x148]`; `0x3D40/44 add x8,#0xde0` (fsp-ldr); `0x3D50 mov w1,#2`; `0x3D58 mov w2,#1`; `0x3D5C bl #0x1c5b40` |

The three `x0` operands (`x19`, `0xEECBB8`, `[0xFD2148]`) are the **same manager object** (confirmed: `[0xFD2148]=x19`, and the init at `0x3754` touches `[0xF114F0] = 0xEECBB8 + 0x24938`, a field of the same object).

`RegisterServer` internals (VERIFIED, `sub_1C5B40`→`sub_1C5BA0`): it validates/claims the service name through `sub_1C8E40` (name-registration; on failure returns the error and aborts the port), then calls manager-vtable slot `[+0x38]` to allocate a Server node, writes the name descriptor to `node+0x68`, the port index to `node+0x50`, and links the node via `sub_1C5A90`. `is_managed_name = 1` for all three (the 8-byte packed `sm` service name form).

**Binding result (VERIFIED):** the FS sysmodule's HIPC/`sf` port layer binds **port 0 → `fsp-srv`, port 1 → `fsp-pr`, port 2 → `fsp-ldr`**, one shared ServerManager, 59/1/1 concurrent sessions. The manager's message/accept loop begins at `0x3840` (`sub_1AA1F0` = wait-any; results dispatched by `cmp x0,#1/#2/#3`).

**Per-index root-object factory (VERIFIED — binds each port to its service object):** on session accept the manager invokes **manager-vtable slot [+0x30] = `0x43C0`**, a `switch(port_index)` that constructs the correct root object per port (`0x43D8 cmp w1,#2; b.eq 0x44D8` → idx 2; `0x43E0 cmp w1,#1; b.eq 0x444C` → idx 1; `0x43E8 cbnz w1,…` else → idx 0). Each branch builds the object and registers it with its CMIF **holder-dispatch vtable** via `sub_1C4F50(object, holder_vtable)`:

| port_index | Service | object ctor | holder-dispatch vtable | ProcessMessage / dispatcher |
|---:|---|---|---|---|
| 0 | fsp-srv (IFileSystemProxy) | `0x43EC` (`sub_84D40`) | `.data` (fsp-srv) | `0x53E0` → jump table `0x5580` |
| 1 | fsp-pr (IProgramRegistry) | `0x444C` (`sub_84ED0`) | **`0x24A6A0`** | `0x25740` → `sub_25850` |
| 2 | fsp-ldr (IFileSystemProxyForLoader) | `0x44D8` (`sub_84DD0`) | **`0x24A698`** | `0x25110` (inline) |

This factory is what resolves the one residual from the task-3.0 report: port 0's object **is** bound to dispatcher `0x5580` here by explicit construction (`idx 0` branch), not merely by fingerprint.

---

## 3. Dispatch architecture (VERIFIED — fully traced)

The dispatch path was traced instruction-by-instruction from the receive loop down to the per-command handler:

1. **Receive loop (`0x3840`).** The ServerManager waits with `sub_1AA1F0` (wait-any) and branches on the message class (`cmp x0,#1/#2/#3`). A request loads the session object (`x27`) and calls the generic request processor `sub_9B5B0`.
2. **CMIF processor (`0x486B0`).** Validates the HIPC header (`sub_487C0` is the bitfield parser), reads the **command id** from the message (`0x486D4 ldr w20,[x0,#0x10]`), stores it, then calls the interface's server-message routine via the object vtable (`0x4879C blr`).
3. **IFileSystemProxy server dispatcher (`0x5580`), reached with `cmd_id` in `w4`.** Its wrapper (`0x54C0`…) writes the `SFCO` (`0x4F434653`) response header at `0x5534` — proving this is the **server** side. The dispatcher is a byte-indexed jump table:

   ```
   0x5580  sub  w8, w4, #1          ; idx = cmd_id - 1
   0x5584  cmp  w8, #0x513          ; 0x513 = 1299  (cmd_id 1..1300)
   0x5588  b.hi #0x55A8             ; out of range
   0x558C  adrp/add x9 = 0x1E2551   ; 1-byte-per-id INDEX TABLE in .rodata (0x514 bytes)
   0x5594  adr  x10, #0x55A4        ; trampoline base B
   0x5598  ldrb w11, [x9, x8]       ; b = index_table[cmd_id-1]
   0x559C  add  x10, x10, x11, lsl #2
   0x55A0  br   x10                 ; -> trampoline B + b*4  ( a `b <handler>` )
   ```

   - **Index table** `0x1E2551` (`.rodata`, 1300 bytes, one byte per command id).
   - **Trampolines** at `0x55A4`: each slot is `b <handler>`.
   - **Reject stub** `0x55B4` (`mov w0,#0xBA0A; movk w0,#1,lsl16; ret` → Result **`0x1BA0A`**): every unimplemented id maps here (index byte `b=4`).
   - **Default** `sub_57E0` (index byte `b=0`, used by cmd 1).

   **This is why the earlier blind scans missed the table:** the mapping is *not* a `{id,ptr}` array — it is a 1-byte-per-id index in `.rodata` plus a `b`-trampoline array in `.text`. (Each handler in turn tail-calls one of the shared CMIF marshaller thunks — 203 of them, 404 `SFCI`/`SFCO` pairs — enumerated by `b9_thunks.py`.) The interface was positively identified from its RTTI string `N2nn5fssrv2sf16IFileSystemProxyE` at `0x1E9298` (`c6_rtti.py`); its command set and the fact that its range (max id 1300) is the widest of all FS interface dispatchers confirm it is the fsp-srv root interface.

---

## 4. Step 2 — Command ID → handler table (**DECODED**)

Decoded directly from the jump table at `0x5580` (index `0x1E2551`, trampolines `0x55A4`) by `c11_decode.py`/`c12_fulltable.py`. **136 command IDs are accepted** (135 in the 1..1300 jump table below, plus command 1400 -> `0x13620`; see correction note at the top), each routed to a distinct handler; **1,165** of the 1,300 id slots route to the reject stub `0x55B4` (Result `0x1BA0A`). The **Command ID → Handler** binding below is binary-derived (VERIFIED). The *Documented name* column is public SwitchBrew reference only (not binary-derived; names can shift between firmware versions) and is left `—` where not confidently known — the numeric id and handler address are the verified facts.

Address convention: handler `sub_XXXX` = VA = offset in `FS_image.bin` (load base 0).

| Command ID | Handler address | Documented name (public docs, reference) |
|---:|---|---|
| 1 | sub_57E0 | SetCurrentProcess |
| 2 | sub_5970 | OpenDataFileSystemByCurrentProcess |
| 7 | sub_5B10 | OpenFileSystemWithPatch |
| 8 | sub_5CF0 | OpenFileSystemWithId |
| 9 | sub_5F20 | OpenDataFileSystemByProgramId |
| 10 | sub_60F0 | — |
| 11 | sub_6320 | OpenBisFileSystem |
| 12 | sub_6530 | OpenBisStorage |
| 13 | sub_6700 | InvalidateBisCache |
| 17 | sub_6830 | OpenHostFileSystem |
| 18 | sub_6A00 | OpenSdCardFileSystem |
| 19 | sub_6BA0 | FormatSdCardFileSystem |
| 21 | sub_6CD0 | DeleteSaveDataFileSystem |
| 22 | sub_6E40 | CreateSaveDataFileSystem |
| 23 | sub_7020 | CreateSaveDataFileSystemBySystemSaveDataId |
| 24 | sub_7220 | RegisterSaveDataFileSystemAtomicDeletion |
| 25 | sub_7390 | DeleteSaveDataFileSystemBySaveDataSpaceId |
| 26 | sub_7500 | FormatSdCardDryRun |
| 27 | sub_7630 | IsExFatSupported |
| 28 | sub_7790 | DeleteSaveDataFileSystemBySaveDataAttribute |
| 29 | sub_7940 | — |
| 30 | sub_7AA0 | OpenGameCardStorage |
| 31 | sub_7C70 | OpenGameCardFileSystem |
| 32 | sub_7E40 | ExtendSaveDataFileSystem |
| 33 | sub_7FB0 | DeleteCacheStorage |
| 34 | sub_8120 | GetCacheStorageSize |
| 35 | sub_82A0 | CreateSaveDataFileSystemWithHashSalt |
| 36 | sub_8480 | OpenHostFileSystemWithOption |
| 37 | sub_8690 | — |
| 38 | sub_8820 | — |
| 39 | sub_8950 | — |
| 40 | sub_8A80 | — |
| 51 | sub_8C10 | OpenSaveDataFileSystem |
| 52 | sub_8E30 | OpenSaveDataFileSystemBySystemSaveDataId |
| 53 | sub_9050 | OpenReadOnlySaveDataFileSystem |
| 57 | sub_9270 | ReadSaveDataFileSystemExtraDataBySaveDataSpaceId |
| 58 | sub_9420 | ReadSaveDataFileSystemExtraData |
| 59 | sub_95D0 | WriteSaveDataFileSystemExtraData |
| 60 | sub_9780 | OpenSaveDataInfoReader |
| 61 | sub_9920 | OpenSaveDataInfoReaderBySaveDataSpaceId |
| 62 | sub_9AF0 | OpenSaveDataInfoReaderOnlyCacheStorage |
| 64 | sub_9C90 | OpenSaveDataInternalStorageFileSystem |
| 65 | sub_9E70 | — |
| 66 | sub_9FE0 | WriteSaveDataFileSystemExtraDataWithMask |
| 67 | sub_A1A0 | FindSaveDataWithFilter |
| 68 | sub_A3B0 | OpenSaveDataInfoReaderWithFilter |
| 69 | sub_A5D0 | — |
| 70 | sub_A7D0 | — |
| 71 | sub_A9E0 | ReadSaveDataFileSystemExtraDataWithMaskBySaveDataAttribute |
| 80 | sub_ABF0 | OpenSaveDataMetaFile |
| 81 | sub_AE20 | — |
| 82 | sub_AFC0 | — |
| 83 | sub_B160 | — |
| 84 | sub_B330 | — |
| 85 | sub_B4F0 | — |
| 86 | sub_B690 | — |
| 87 | sub_B8D0 | — |
| 88 | sub_BA70 | — |
| 100 | sub_BC40 | OpenImageDirectoryFileSystem |
| 101 | sub_BE10 | OpenBaseFileSystem |
| 102 | sub_BFE0 | — |
| 110 | sub_C150 | OpenContentStorageFileSystem |
| 130 | sub_C320 | — |
| 200 | sub_C4F0 | OpenDataStorageByCurrentProcess |
| 201 | sub_C690 | — |
| 202 | sub_C860 | OpenDataStorageByDataId |
| 203 | sub_CA40 | OpenPatchDataStorageByCurrentProcess |
| 204 | sub_CBE0 | — |
| 205 | sub_CDB0 | OpenDataStorageWithProgramIndex |
| 206 | sub_CF80 | — |
| 207 | sub_D1B0 | — |
| 210 | sub_D390 | — |
| 211 | sub_D530 | — |
| 212 | sub_D700 | — |
| 213 | sub_D8D0 | — |
| 400 | sub_DB00 | OpenDeviceOperator |
| 500 | sub_DCA0 | OpenSdCardDetectionEventNotifier |
| 501 | sub_DE40 | OpenGameCardDetectionEventNotifier |
| 502 | sub_DFE0 | — (not in Atmosphere's list; name unconfirmed) |
| 503 | sub_E180 | — |
| 510 | sub_E320 | OpenSystemDataUpdateEventNotifier |
| 511 | sub_E4C0 | — |
| 520 | sub_E5F0 | SimulateDeviceDetectionEvent |
| 601 | sub_E760 | — |
| 602 | sub_E8E0 | — |
| 603 | sub_EA90 | — |
| 604 | sub_EC00 | — |
| 605 | sub_ED70 | — |
| 606 | sub_EEA0 | — |
| 607 | sub_F020 | — |
| 608 | sub_F1A0 | — |
| 610 | sub_F2D0 | — |
| 611 | sub_F4C0 | — |
| 612 | sub_F630 | — |
| 613 | sub_F7C0 | — |
| 614 | sub_F970 | — |
| 615 | sub_FAE0 | — |
| 616 | sub_FC60 | — |
| 617 | sub_FDE0 | — |
| 618 | sub_FF50 | — |
| 620 | sub_10130 | — |
| 630 | sub_102A0 | — |
| 631 | sub_10410 | — |
| 632 | sub_10570 | — |
| 700 | sub_106F0 | — |
| 701 | sub_108D0 | — |
| 702 | sub_10A30 | — |
| 710 | sub_10BA0 | — |
| 720 | sub_10D10 | — |
| 800 | sub_10E80 | — |
| 810 | sub_10FF0 | — |
| 820 | sub_111A0 | — |
| 830 | sub_11310 | — |
| 831 | sub_114F0 | — |
| 1001 | sub_116D0 | — |
| 1002 | sub_11840 | — |
| 1004 | sub_119B0 | SetGlobalAccessLogMode |
| 1005 | sub_11B20 | GetGlobalAccessLogMode |
| 1006 | sub_11C90 | OutputAccessLogToSdCard |
| 1007 | sub_11E00 | — |
| 1008 | sub_11F30 | — |
| 1009 | sub_120D0 | — |
| 1011 | sub_12290 | — |
| 1012 | sub_12400 | — |
| 1013 | sub_12580 | — |
| 1016 | sub_126B0 | — |
| 1017 | sub_127E0 | — |
| 1018 | sub_12960 | — |
| 1019 | sub_12AD0 | — |
| 1020 | sub_12C40 | — |
| 1021 | sub_12DE0 | — |
| 1101 | sub_12F40 | — |
| 1110 | sub_130F0 | CorruptSaveDataFileSystemByOffset |
| 1200 | sub_13260 | OpenMultiCommitManager |
| 1300 | sub_13400 | OpenBisWiper |
| 1400 | sub_13620 | — (added 2026-12-28, Alfredo) |

**Rejected / unimplemented IDs (per task Step 5):** every command id in `1..1300` that is **not** in the table above (1,165 ids) maps to the reject stub **`0x55B4`**, which returns Result **`0x1BA0A`** without invoking a handler. Any id `> 1300` or `< 1` fails the bound check at `0x5584` (`b.hi`) and is likewise rejected. So the table is exhaustive: no accepted id is omitted, and no id is left blank.

---

## 4b. Step 2 (extension) — `fsp-pr` and `fsp-ldr` command tables (**DECODED**)

Both secondary ports were decoded with the *same* method, anchored by the per-index object factory `0x43C0` (§2) — so the service→dispatcher binding is explicit, not inferred. Both are small interfaces that dispatch with an inline `cmp w4,#imm` chain (not a jump table). Command **numbers and handler addresses are binary-verified**; interface/command **names are public-doc reference only**.

### `fsp-pr` — IProgramRegistry (port 1, 1 session)

Object ctor `sub_84ED0`; CMIF holder-dispatch vtable **`0x24A6A0`**; ProcessMessage `0x25740` (reads `SFCI` magic `0x49434653`, loads `w4=cmd_id` from `[payload+8]` at `0x2577C`, 2nd response word `0xDA73738C`) → command switch **`sub_25850`**:

| Command ID | Handler address | What it does (ref name) |
|---:|---|---|
| 0 | `sub_25A10` | RegisterProgram — reads ≥0x28 (40) raw bytes (flags u8, program-id u64, storage/location u64…) + map-alias buffers |
| 1 | `0x2588C` | UnregisterProgram — reads ≥8 raw bytes (program-id u64); meta `0x1E56AE` |
| 2 | `sub_25BD0` | SetEnabledProgramVerification / SetCurrentProcess (reference-only; no raw args parsed in dispatcher) |
| any other id | — | **rejected**, Result `0x1BA0A` (`0x2585C sub…; 0x25874 cbnz w4 → 0x258E0`) |

Switch evidence: `0x25864 cmp w4,#2; b.eq 0x258CC(→sub_25BD0)`; `0x2586C cmp w4,#1; b.eq 0x2588C`; `0x25874 cbnz w4,#0x258E0(reject)` ⇒ `w4==0` falls through to `0x25888 b sub_25A10`.

### `fsp-ldr` — IFileSystemProxyForLoader (port 2, 1 session)

Object ctor `sub_84DD0`; CMIF holder-dispatch vtable **`0x24A698`**; ProcessMessage / dispatcher **`0x25110`** (reads `SFCI` magic, `w8=cmd_id` from `[payload+8]` at `0x2515C`, 2nd response word `0xDC92EE15`):

| Command ID | Handler address | What it does (ref name) |
|---:|---|---|
| 0 | `sub_25380` | OpenCodeFileSystem — reads ≥0x10 raw bytes (content-attributes u8, u8, program-id u64) + **a path buffer** (`0x1E5626` meta); returns an `IFileSystem` subobject + verification data |
| 1 | `0x251A0` | IsArchivedProgram — reads ≥8 raw bytes (program-id u64); meta `0x1E5648` |
| 2 | `0x25278` | SetCurrentProcess (reference-only) |
| any other id | — | **rejected** (`0x25164 cmp w8,#2`; `0x2516C cmp w8,#1`; `0x25178 cbnz w8 → 0x25298` default; bad magic → Result `0x1A60A` at `0x25194`) |

Switch evidence: `0x25164 cmp w8,#2; b.eq 0x25278`; `0x2516C cmp w8,#1; b.eq 0x251A0`; `0x25178 cbnz w8,#0x25298` ⇒ `w8==0` → `0x2518C bl sub_25380`.

Both tables are exhaustive and fail closed: the three accepted ids each reach a distinct handler; every other id is rejected (no row left blank).

---

## 5. Step 3 — Length/offset/handle checks (VERIFIED)

All three audited handlers begin by calling an argument-descriptor validator, then **bounds-check the client raw-data length before reading each argument** (the nn::sf deserializer's per-argument guard `subs xN,xN,#len ; b.lo <error>`):

- **cmd 1 → `sub_57E0`:** `0x5838 subs x8,x8,#8 ; b.lo 0x5900` — requires ≥ 8 bytes of in-raw-data before reading an 8-byte argument; then forwards via the object vtable.
- **cmd 11 (OpenBisFileSystem) → `sub_6320`:** `0x6380 subs x8,x8,#4 ; b.lo 0x6444` — requires ≥ 4 bytes, reads a 4-byte id (`w22`, the BIS partition id at `0x63A0`), and sets up an **input buffer descriptor** (`0x63B4`–`0x63C0`) for the path argument.
- **cmd 51 (OpenSaveDataFileSystem) → `sub_8C10`:** `0x8C68 subs x8,x8,#0x48 ; b.lo 0x8D5C` — requires ≥ 0x48 (72) bytes (the SaveData attribute struct), then **range-validates two fields**: `0x8CB4 cmp w8,#6 ; b.hi` (a space-id/type ≤ 6) and `0x8CBC ldrb w8,[sp,#0x61] ; cmp w8,#1 ; b.hi` (a bool/enum ≤ 1), rejecting out-of-range values before use.

The dispatcher itself also fails closed: out-of-range ids and the 1,165 unmapped ids return Result `0x1BA0A` (§4) without reaching any handler.

The `fsp-pr` / `fsp-ldr` handlers use the identical per-argument guard:
- **fsp-pr cmd 0 (RegisterProgram) `sub_25A10`:** `0x25A68 subs x8,x8,#0x28 ; b.lo 0x25B50` — requires ≥ 0x28 (40) bytes before reading the 40-byte descriptor.
- **fsp-pr cmd 1 (UnregisterProgram) `0x2588C`→`0x258FC`:** `0x25900 subs x8,x8,#8 ; b.lo 0x259A8` — requires ≥ 8 bytes (program-id).
- **fsp-ldr cmd 0 (OpenCodeFileSystem) `sub_25380`:** `0x253E4 subs x8,x8,#0x10 ; b.lo 0x254C0` — requires ≥ 0x10 bytes before reading the attributes + program-id.
- **fsp-ldr cmd 1 (IsArchivedProgram) `0x251A0`:** `0x251D0 cmp x23,#8 ; b.lo 0x252A0` — requires ≥ 8 bytes (program-id).

## 6. Step 4 — Commands taking paths/buffers from the client (VERIFIED examples)

Handlers consume client input in two forms, both visible in the deserialization code: **in-raw-data** scalars (bounds-checked as in §5) and **HIPC buffer descriptors** (pointer+size pairs staged on the stack and passed on). Verified from the audited handlers:

- **cmd 11 `sub_6320`** takes a `u32` BIS partition id (raw) **plus a path buffer** (buffer descriptor assembled at `0x63B4`).
- **cmd 51 `sub_8C10`** takes a 0x48-byte SaveData-attribute struct in raw data (no path buffer).
- **cmd 1 `sub_57E0`** takes an 8-byte scalar in raw data (no buffer).
- **fsp-ldr cmd 0 `sub_25380` (OpenCodeFileSystem)** takes a 0x10-byte raw header (content-attributes + program-id) **plus a path buffer** (buffer descriptor assembled at `0x25420`–`0x2542C`) and returns an `IFileSystem` subobject.
- **fsp-pr cmd 0 `sub_25A10` (RegisterProgram)** takes a 0x28-byte raw descriptor **plus map-alias input buffers** (program-location data staged at `0x25AA4`+).

Generally, the `Open*FileSystemWith*` / `Open*Storage*ByPath` family (cmds 7, 8, 11, 17, 36, 205, …) assemble buffer descriptors for an `fs::Path` input; the `*SaveData*` family (21–71) pass fixed-size attribute structs in raw data. A full per-command input classification for all 136 handlers was not exhaustively tabulated, but the mechanism and representative cases are verified.

---

## 7. VERIFIED / INFERRED / UNKNOWN

**VERIFIED**
- Full extraction chain reproduced; `package2 9c8f1ee8…`, `INI1 1aafddcf…`, `FS.kip1 f4800749…` and all 7 KIP hashes match the Phase-6 report; `package2_key_16`.
- FS.kip1 identity/layout: 1,379,748 B, flags 0x7F, prio 45 core 3, segment sizes as tabulated; MOD0 `0x1E1018`, `.dynamic 0x257F88`, RELR-only.
- FS hosts 3 ports — `fsp-srv`(0,59), `fsp-pr`(1,1), `fsp-ldr`(2,1) — via one ServerManager at `.bss 0xEECBB8` (ptr `0xFD2148`); `RegisterServer=sub_1C5B40`; exact callsites and instructions as in §2.
- Dispatch path fully traced: recv loop `0x3840` → `sub_9B5B0` → CMIF processor `0x486B0` (reads cmd_id `0x486D4`) → IFileSystemProxy server dispatcher `0x5580`.
- IFileSystemProxy identified by RTTI `N2nn5fssrv2sf16IFileSystemProxyE` @ `0x1E9298`; its server dispatcher at `0x5580` is a byte-indexed jump table (index `0x1E2551`, trampolines `0x55A4`, reject stub `0x55B4` → Result `0x1BA0A`, default `sub_57E0`) keyed on cmd_id 1..1300.
- **Command-ID → handler table decoded (§4):** 136 accepted ids each → a distinct handler; 1,165 ids → reject stub; table is exhaustive over the 1..1300 range.
- **Per-index object factory `0x43C0` (manager-vtable [+0x30]) binds each port to its root object** (`idx 0→sub_84D40`/fsp-srv, `idx 1→sub_84ED0`/fsp-pr, `idx 2→sub_84DD0`/fsp-ldr), each registered with its holder-dispatch vtable via `sub_1C4F50` (§2). This closes the former port-0→dispatcher residual.
- **`fsp-pr` command table decoded (§4b):** holder vtable `0x24A6A0`, dispatcher `sub_25850`, 3 accepted ids {0→`sub_25A10`, 1→`0x2588C`, 2→`sub_25BD0`}, all others → Result `0x1BA0A`.
- **`fsp-ldr` command table decoded (§4b):** holder vtable `0x24A698`, dispatcher `0x25110`, 3 accepted ids {0→`sub_25380`, 1→`0x251A0`, 2→`0x25278`}, all others rejected.
- Step 3/4 for both secondary ports: raw-length guards (`subs; b.lo`) on cmds 0/1; fsp-ldr cmd 0 and fsp-pr cmd 0 consume client buffers (§5, §6).
- Step 3: `sub_57E0`, `sub_6320`, `sub_8C10` each bounds-check client raw-data length before reading (and `sub_8C10` range-validates fields); dispatcher fails closed on unknown ids (§5).
- Step 4: `sub_6320` (cmd 11) consumes a client path buffer + u32 id; `sub_8C10` (cmd 51) a 0x48-byte struct; `sub_57E0` (cmd 1) an 8-byte scalar (§6).
- 203 CMIF marshaller thunks (404 SFCI/SFCO) are the shared serialization helpers the handlers tail-call; `0x1DE0D0` is the abort/diagnostic stub; the large `.data` pointer arrays (6,811 relocated slots) are C++ vtables / client `CmifProxy` descriptors.

**INFERRED**
- The *Documented name* columns in §4 and §4b (public SwitchBrew) — every cmd-id→handler **address** binding is binary-verified; the human-readable name/purpose per id is reference only and may vary by firmware version. For `fsp-pr`/`fsp-ldr` the command **numbers** {0,1,2} and handler addresses are verified from the binary; the names (RegisterProgram/…, OpenCodeFileSystem/…) are the public interface specs and are not RTTI-confirmed (these server interfaces carry no RTTI string in the image).
- The three `RegisterServer` `x0` operands are one and the same manager object.

**UNKNOWN**
- Exhaustive per-command input (path/buffer) classification for all 136 `fsp-srv` handlers (only the mechanism + audited examples are verified; the `fsp-pr`/`fsp-ldr` surfaces are small enough to be fully covered above).
- For `fsp-pr` cmd 2 and `fsp-ldr` cmd 2: no raw arguments are parsed in the dispatcher, so the precise semantics beyond "accepted, forwarded to the object" are not pinned from the dispatcher alone (handler addresses are verified).

---

## 8. Counter-evidence & missing artifacts
- The table was missed by all pointer/metadata scans because it is **not** a `{id,ptr}` array: it is a 1-byte-per-id index array in `.rodata` (`0x1E2551`) plus a `b`-trampoline array in `.text` (`0x55A4`). Scans that required an 8-byte handler pointer (`b1`,`b3`) or a 32-bit offset pair (`b8`) therefore found only vtables / geometric data — all correctly discarded, and none was mistaken for the answer.
- Early heuristic "tables" (vtable low-words read as ids) were false positives — explicitly discarded.
- The jump table lives at the start of the FS.kip1 `.rodata` text-adjacent region; the dispatcher wrapper (`0x54C0`) writes `SFCO` and is keyed on `w4=cmd_id`, which is how server vs client was disambiguated (the same interface also has a client-side `CmifProxy` with its own domain dispatch — not confused with the server table).
- The former port-0→dispatcher residual is now **resolved**: the per-index factory `0x43C0` (§2, §4b) explicitly constructs the fsp-srv object for `idx 0` and registers it, so the binding is by construction, not fingerprint.
- `fsp-pr`/`fsp-ldr` dispatch was decoded by anchoring on that same factory (`idx 1`→`sub_84ED0`, `idx 2`→`sub_84DD0`), not by guessing among look-alike sub-interface dispatchers — several small sub-interface dispatchers of the same `{0,1,2}` shape exist (e.g. `0x24AB0`, `0x255B0`) and were explicitly *excluded* because their CMIF arg-metadata lives in the fsp-srv sub-interface region (`0x1E55xx`) and they are not reached by the port factory.
- These server-side interfaces (IProgramRegistry, IFileSystemProxyForLoader) carry **no RTTI string** in the image (only the client-side `CmifProxy` names were present), so their names are assigned from the public interface specs; the command numbers/addresses are binary-verified.
- No separate `.data.rel.ro` segment exists in a KIP1.
- The 23.0.0 FS.kip1 was not available in Phase 6 (archive absent); this analysis is 23.6.0 only.
- hactool is present only as source (not built); extraction/relocation/disassembly were implemented independently in Python and cross-checked against hactool's structures and the Phase-6 hashes.

---

## 9. Generated files (for upload to the project website — hashes/metadata only)

Scripts (safe to publish) under the analyst scratchpad:

| File | Bytes | SHA-256 |
|---|---:|---|
| `extract_fs.py` | 6039 | `42284d8afba46d43a32117d5f7d29eda703449bbed2869025ddc6aba3613e11a` |
| `pz.py` | 3076 | `53ebb1810e4afc960d7d4f19591f88c4b0dcb227dfebdb8d4ed18bc34d04e235` |
| `reloc.py` | 1973 | `f43afc2e00aa2295f513178cb3410c78071b5a87a8e3daaf900c622ca6b238bb` |
| `relr_dump.py` | 1168 | `a459ca77f8fb0f4d0cf06a44c8ac3dc74b21443e0e69e749c480d5a688ac2e3f` |
| `a1_strings.py` | 1095 | `acbb2d773ecc36fb49c09e634baad6b2a56a516da6d7d726f605615169e2cd43` |
| `a2_tables.py` | 2635 | `5e79574421704b0cb1fe7dd0e0d5f58a9c578d1f9a6fe2710fbfc7f4a7d3bc76` |
| `a3_dbg.py` | 1151 | `7775be7189431114e0d7ea9175e7b700dd516fe82227af9bfb30094caec16fd8` |
| `a4_corr.py` | 2125 | `3930c6f6c405437e8414f91d22adb6bf3bbf36e00c2bf5156ccd073b128823fa` |
| `a5_cmif.py` | 1579 | `fbe75a76020deffaee7cc6816aac9c65d52d7af1fef1b58ee4165c59c12c54a7` |
| `a6_desc.py` | 1264 | `ad8d020356b43139a882cdd303aa4dd34ec775076c1205c6b218e1b90bf4ed8a` |
| `a7_hex.py` | 606 | `41651acceccf08aee55d0bf909972643acc56c1c1882bf33376876820d4a7f33` |
| `a8_u32.py` | 267 | `bfdbbdc3e57b6fc0ce360df84aee3ce55c439e9ff7f6feb6d2174f5ff156fa40` |
| `a9_meta.py` | 1834 | `71280c7a74042d48be6b35d90470e313164619a5606389eb706db4639ec230ce` |
| `da.py` | 1487 | `b489ba2122fe885ee5198a43cb23f984783b84ebbac73b669434b6672b4177de` |
| `b1_tablescan.py` | 1964 | `79a40bdf42e962b43ee2aea372026c30c87df7e6612eaef33b3e3b5e8f32057a` |
| `b2_magic.py` | 1992 | `77796e2a415201442847b9d4e485a4401867ede5f3c382dc4a3b0220601b4062` |
| `b3_cmifmeta.py` | 2148 | `616e1716e207382a06b390dabdb9261fdb6d4a2a15317f3c5460ec339ba72843` |
| `b5_switch.py` | 1175 | `ee9e638d3d13dd48572cef7f3fda0a5147287282736dddc64005086b2b1bf2ad` |
| `b7_bsearch.py` | 1277 | `58f3751a46e018db06b96ba5a7818286c1720ecde29e37100b065e68982513b4` |
| `b8_reloff.py` | 1205 | `d42b84c6579888c6a8ffa4ff57018d425fe05e2c7c327edb6787492b352b6d3b` |
| `b9_thunks.py` | 1588 | `8d59426b84e26263220c0b9a5771ae106a9ca2207279c86a2f34a46308b2eb80` |
| `c1_thunkcallers.py` | 1357 | `0198f9990253b797b8690bec3e8aaeca392b9a235e73f5fa12f9368fb089a6b9` |
| `c2_funcs.py` | 1965 | `a5efdfc2a34b150a63c5b377805805a336f002e5a51132d70f7b46b6d11c4ed5` |
| `c3_vtable.py` | 609 | `2a7ef546e103f953850afcd44f4f1879cc5411e6050a05bf51f1ddbb82ca2570` |
| `c4_desc.py` | 586 | `549295d844aae07592e5dda67c32ac47832ba31ac6308a69789835910bce0237` |
| `c5_table.py` | 347 | `7aef4b54a65986fc945fd1cbd2fee2322752c4d74755c70b173c3f70dc54678f` |
| `c6_rtti.py` | 1253 | `9c98e9d98fca05fe9cdc01c514cf74d0a95930b56722d9671737d0093256c2e8` |
| `c7_thunkptrs.py` | 1643 | `61600b5fa4bdf885d934f7e1d4b96e6e01bd0242fc3bb46e69b0af65c7e6d604` |
| `c8_extract.py` | 1732 | `cd1c7d207efcc43581917d3528d9ec224bf1bc790778fad623a4ba0881ed1409` |
| `c9_jumptab.py` | 956 | `aec050ba0d27e736445701e4932ffe57fb0ba137d2ba3b4e18e08288008da606` |
| `c10_jtscan.py` | 1075 | `7ac23d05f3b57ac2a85179508cf2fc6c652ab3d4efd358504cc121d4a64f1408` |
| `c11_decode.py` | 1251 | `babadabbd63bbe71b7b4cf72fc9430b84c8ba77b3c28c361d95a19dfda5accc2` |
| `c12_fulltable.py` | 2065 | `1157fcd518820b27ab53c433d6c1da4f9f150511777970199711da3341f74d4e` |
| `c13_md.py` | 2666 | `462454290df58adfcffbc17f8bd1d66eced0ffbd629427d833e4621ca949f11f` |
| `fsp_srv_cmdtable.json` (decoded table, metadata) | 10000 | `ac3b50769e26a583336c54cbfc0b0a78aebdedd3a1d170fbd062c89f614cd22b` |
| `d1_alldispatch.py` | 2775 | `bd367e24909ec644d2967f92217cdd616191cd10fae5751d948e27c670c84e07` |
| `d2_small.py` | 1281 | `5d9a202c4f963fde8e5801291ed423b69555ceb63de021e3ce1f534b1086b897` |
| `d3_w4.py` | 999 | `6967ce516861360e72098fb61bfe82178c0c72599c450d1129b258de64064a4e` |
| `d4_decode.py` | 1613 | `cdcf6d88341f70c9bc9aed6093dab7a97e4e58fd7fbb70c0d488891376170239` |
| `d5_find.py` | 2040 | `bd55707a1dc020f4602cdd247c501509a83b7a1fb51496650d88e54feaf006ed` |
| `d6_wrappers.py` | 1828 | `adae37181cbe82a232b9ea328ef1a56de729bc9975107803af6d2b87aec83503` |
| `d7_vtab.py` | 1333 | `67fc17d967c7d588875232b64b9a525ef448da5b3a47fc2e4b53b6b989eb2513` |
| `d8_objs.py` | 1845 | `1eaf0c66672fc2a85ae02ac9160dc6d06317e0f847d565639e9c65d0f21e05cd` |
| `d9_mgrvt.py` | 721 | `d39b9d3d344dc2490ca2f0b18f28bf83f14225d88a87b5145b0d751cbf999bb3` |
| `d10_pm.py` | 1916 | `3c3c31d7387b0eaac0dd0c32de7618ff0f5f920eb7fe4c2f3d14df05fa271ced` |
| `d11_cat.py` | 2526 | `f98bf65990a340237682a33f538b51928f1ca6dab0c0b00cd208612edb38dfcb` |
| `d12_str.py` | 419 | `71eb24e215853c8c4033d20f7fa71ddb6ddfd983db1314a355d1d6049b4797bb` |
| `fsp_pr_ldr_cmdtable.json` (decoded tables, metadata) | 2894 | `4f68b2ed10f0f09a17cd6679fa1fdd6d003375b52d435c4a5ff18a77d5526489` |

Derived binaries (Nintendo code — **do NOT publish**, hashes/metadata only): `FS.kip1` (`f4800749…`), `FS_image.bin`/`FS_image_reloc.bin` (`548736ea…`, identical), `FS_text.bin` (`db70fc95…`), `FS_rodata.bin` (`7a95dd95…`), `FS_data.bin` (`56ce9664…`), `FS_meta.json` (`f5b3ab00…`).

---

## 10. VERDICT

**DISPATCH_DECODED**

The extraction chain and FS.kip1 identity are reproduced and hash-verified; the three-port registration (fsp-srv/fsp-pr/fsp-ldr → ports 0/1/2, 59/1/1 sessions, one ServerManager, `RegisterServer=sub_1C5B40`) is decoded with instruction-level evidence; the dispatch path is traced end to end (recv loop `0x3840` → `sub_9B5B0` → CMIF processor `0x486B0` → IFileSystemProxy dispatcher `0x5580`); and the **command-ID → handler table is decoded** (§4): **136 accepted command IDs** each bound to a distinct handler address, **1,165** IDs routed to the reject stub (`0x55B4`, Result `0x1BA0A`), the table exhaustive over the 1..1300 range. Three handlers were audited for length/field validation (§5) and client path/buffer inputs were confirmed (§6). The mapping was read directly from the binary's jump table (index `0x1E2551` + trampolines `0x55A4`); command *numbers* and *handler addresses* are binary-verified, while human-readable command *names* are public-doc reference only.

**Both secondary ports are also decoded (§4b):** the per-index object factory `0x43C0` (manager-vtable [+0x30]) was traced, binding `idx 0→fsp-srv`, `idx 1→fsp-pr` (`sub_84ED0`, holder vtable `0x24A6A0`, dispatcher `sub_25850`), `idx 2→fsp-ldr` (`sub_84DD0`, holder vtable `0x24A698`, dispatcher `0x25110`). `fsp-pr` (IProgramRegistry) and `fsp-ldr` (IFileSystemProxyForLoader) each accept exactly command IDs {0,1,2} → distinct handlers, all other IDs rejected. This factory also **resolves the task-3.0 residual**: port 0's object is bound to `0x5580` by explicit construction. The only remaining limits are honest and minor: the two server interfaces have no RTTI (names are from public specs, numbers verified), and cmd 2 of each parses no raw args in the dispatcher.

---

## 11. Five-sentence plain summary

1. We took the encrypted "package2" blob from the Switch 23.6.0 firmware, decrypted it with the correct key, and pulled out the file-system program **FS.kip1** — our copy matches the official fingerprint exactly.
2. Inside FS we confirmed it opens **three doors** other programs can use — `fsp-srv` (the main one, up to 59 callers at once), `fsp-pr`, and `fsp-ldr` — all run by one traffic-controller object, and we proved which door is which with exact code.
3. For the main door `fsp-srv`, we found the exact dispatcher code and the little lookup table it uses, and from it we read off **every command number the service accepts (136 of them) and the exact address of the code that handles each** — plus the fact that ~1,165 unused numbers all bounce to a single "not supported" stub.
4. We then followed the code that decides, per door, which object to build for an incoming connection, and used it to decode the two smaller doors too: `fsp-pr` (the program registry) and `fsp-ldr` (the loader's file-system access) each accept exactly three commands (0, 1, 2) with the handler address for each, everything else rejected — and that same code proves the main door really is wired to the big table.
5. The result is a **full command map of all three FS services**, decoded straight from the firmware rather than guessed: every accepted command number is tied to the exact handler that runs it, the handlers were checked to size-guard the caller's data, and the few honest gaps (two commands with no parsed arguments, and interface names taken from public specs because the firmware keeps none) are called out explicitly.
