# PHASE 7 — FS.KIP1 / fsp-srv DISPATCH DECODE

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Task:** AI Task 3.0 — IPC One Service: FSP-SRV (FS.kip1) Dispatch Decode (Phase 7)
**Date:** 2026-12-28
**Analyst host:** Windows 11, Python 3.13.14, Capstone 5.x (AArch64), `cryptography` 50.0.2 (AES-CTR). Static analysis only; nothing was run on retail hardware.
**Firmware:** HOS **23.6.0**, source files on disk under `C:\Users\ruben.torres\Downloads\switch\switch\Firmware_23.6.0\`.

All hashes, offsets and instructions below were re-derived on disk in this task. Prior-report numbers were treated as claims to be re-checked. This report distributes **hashes and metadata only**, never Nintendo binary bytes.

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

---

## 3. Dispatch architecture (VERIFIED, partial)

- The sysmodule uses Nintendo's `nn::sf::cmif` server framework. Incoming sessions are serviced by the ServerManager loop at `0x3840`, which waits (`sub_1AA1F0`), reads the HIPC header from the thread message buffer, and routes to the per-session object's message processor.
- `.data` contains a large population of **C++ vtables** (pure 8-byte function-pointer arrays, RELR-relocated): 6,811 relocated pointer slots total, grouped into runs (e.g. 140-ptr arrays at `0x24E428` / `0x24E898`, a 131-ptr array at `0x24B100`, etc.).
- **`0x1DE0D0` is an abort/diagnostic stub** (VERIFIED): it loads an assert payload (`adr x0,#0x1E21EC`) and tail-calls a varargs panic formatter (captures `x1–x7`,`q0–q7`). It appears hundreds of times as the "unimplemented virtual / pure-virtual" filler inside vtables — which is why those arrays are vtables, not command tables.

---

## 4. Step 2 — Command ID → handler table (**NOT DECODED — UNKNOWN**)

**I could not produce a verified, exhaustive command-ID → handler table for `fsp-srv` (IFileSystemProxy) from these bytes, and I do not present an invented one.** What was tested and what it shows:

- **No inline CMIF meta table exists** in `.rodata` or `.data` in the classic `{u32 cmd_id, u32 pad, void* handler}` (16-byte) or `{u32 vmin, u32 vmax, u32 cmd_id, void* handler}` (24-byte) layouts. An exhaustive scan over strides {16,24,32,40,48} and id-offsets {0,4,8}, requiring an **ascending small command-id (<0x2000)** together with a **RELR-relocated `.text` pointer** elsewhere in the entry, returned **zero** candidates (`a9_meta.py`).
- **No parallel `{ids[N] in .rodata, handlers[N] in .data}` structure-of-arrays** was found: the longest strictly-ascending `u32` run in `.rodata` is 30 entries, and those decode to **entropy/bitstream decode tables** (the function at `0x41550` that references `0x1E832C`/`0x1E83A0` is a bit-reader, not an IPC dispatcher — VERIFIED), not command tables. Handler-pointer runs in `.data` have lengths (140,131,64,62,53,…) that match **no** `.rodata` id array.

**Most-supported interpretation (INFERRED, not proven):** this SDK build encodes CMIF handlers as **C++ pointer-to-member-functions that resolve through the interface vtables** (the handler field is a vtable byte-offset, not a direct code pointer), so the command metadata does not contain absolute `.text` handler pointers and is invisible to pointer-table scanning. Confirming this requires reconstructing the `nn::sf` pointer-to-member CMIF ABI for 23.6.0 and walking each interface vtable — a substantial manual effort not completed within this task's scope. Per the task rules I did not fabricate the table, callgraph edges, or command counts.

**For reference only (NOT binary-derived):** public documentation (SwitchBrew) lists `fsp-srv`/IFileSystemProxy at roughly 90–100+ commands spread over a sparse ID space (e.g. 0,1,2,7,8,11–19,21,51,200–205,400,500–523,600–630,1000–1020,1100–1110,1200,1300–1304,1500–1626,2000–2101). These are **not** verified against this image and are given only to characterize the surface.

---

## 5. Step 3 — Length/offset/handle checks in 3 handlers (**UNKNOWN**)

This step depends on Step 2 (binding a command ID to a specific handler function). Because that binding is not established, I cannot honestly attribute a given bounds/handle check to a specific `fsp-srv` command, and I do not guess. The only dispatch-layer safety fact verified here is that unimplemented vtable slots route to the abort stub `0x1DE0D0` (fail-closed), and that `RegisterServer` fails closed if name registration (`sub_1C8E40`) fails. A per-handler audit (e.g. of `OpenFileSystemWithId`, `OpenBisStorage`, `OpenSaveDataFileSystem` buffer/handle validation) was **not** performed.

## 6. Step 4 — Commands taking paths/buffers from the client (**UNKNOWN at the binary level**)

Not determinable without the command→handler binding. (Externally, IFileSystemProxy commands such as `OpenFileSystemWithId`, `OpenBisFileSystem`, `OpenSaveDataFileSystem`, `OpenHostFileSystem`, `CreateSaveDataFileSystem*` are documented to take `fs::Path`/buffer inputs — reference only, not verified here.)

---

## 7. VERIFIED / INFERRED / UNKNOWN

**VERIFIED**
- Full extraction chain reproduced; `package2 9c8f1ee8…`, `INI1 1aafddcf…`, `FS.kip1 f4800749…` and all 7 KIP hashes match the Phase-6 report; `package2_key_16`.
- FS.kip1 identity/layout: 1,379,748 B, flags 0x7F, prio 45 core 3, segment sizes as tabulated; MOD0 `0x1E1018`, `.dynamic 0x257F88`, RELR-only.
- FS hosts 3 ports — `fsp-srv`(0,59), `fsp-pr`(1,1), `fsp-ldr`(2,1) — via one ServerManager at `.bss 0xEECBB8` (ptr `0xFD2148`); `RegisterServer=sub_1C5B40`; exact callsites and instructions as in §2.
- `0x1DE0D0` is an abort/diagnostic (unimplemented-virtual) stub; the large `.data` pointer arrays are C++ vtables.
- The `0x41550` routine that references `0x1E832C/0x1E83A0` is a bitstream decoder, not IPC dispatch.

**INFERRED**
- CMIF handlers for this build are encoded as vtable-relative pointer-to-member functions (explains the absence of inline handler-pointer meta tables).
- The three `RegisterServer` `x0` operands are one and the same manager object.

**UNKNOWN**
- The exhaustive `fsp-srv` command-ID → handler mapping (Step 2).
- Per-handler length/offset/handle checks (Step 3) and per-command path/buffer inputs (Step 4) at the binary level.
- `fsp-pr`/`fsp-ldr` command surfaces (not decoded).

---

## 8. Counter-evidence & missing artifacts
- The abundance of vtable-shaped pointer arrays can masquerade as dispatch tables; two early heuristic "tables" were false positives (vtable low-words read as ids) — explicitly discarded.
- No separate `.data.rel.ro` segment exists in a KIP1, so const handler tables (if any) would sit in `.rwdata`; none with the expected signature were found.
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

Derived binaries (Nintendo code — **do NOT publish**, hashes/metadata only): `FS.kip1` (`f4800749…`), `FS_image.bin`/`FS_image_reloc.bin` (`548736ea…`, identical), `FS_text.bin` (`db70fc95…`), `FS_rodata.bin` (`7a95dd95…`), `FS_data.bin` (`56ce9664…`), `FS_meta.json` (`f5b3ab00…`).

---

## 10. VERDICT

**PARTIAL_MAP**

The extraction chain and the FS.kip1 identity are fully reproduced and hash-verified, and the service-registration binding (fsp-srv/fsp-pr/fsp-ldr → ports 0/1/2, 59/1/1 sessions, single ServerManager, `RegisterServer=sub_1C5B40`) is decoded with instruction-level evidence; the exhaustive per-command command-ID → handler table for `fsp-srv` was **not** decoded and is reported as UNKNOWN rather than invented.

---

## 11. Five-sentence plain summary

1. We took the encrypted "package2" blob from the Switch 23.6.0 firmware, decrypted it with the correct key, and pulled out the file-system program called **FS.kip1** — and our copy matches the official fingerprint exactly, so we know we have the right thing.
2. Inside FS we confirmed it opens **three doors** other programs can knock on: `fsp-srv` (the main file-system service, up to 59 callers at once), `fsp-pr`, and `fsp-ldr`, all managed by one traffic-controller object.
3. We found the exact code that registers those three doors and proved, with addresses and instructions, which door is which and how many visitors each allows.
4. We could **not** finish the second half — the full list of individual commands (like "open file", "read save data") matched to the exact code that handles each — because this firmware hides that mapping inside C++ object tables rather than a simple list, and we refused to guess.
5. So the result is a **partial map**: the front-door service wiring is solved and verified, but the per-command menu behind `fsp-srv` remains open work.
