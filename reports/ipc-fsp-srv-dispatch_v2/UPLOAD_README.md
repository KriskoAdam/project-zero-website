# Phase 7 — FS.kip1 Dispatch Decode (fsp-srv · fsp-pr · fsp-ldr) — upload bundle

**Verdict: DISPATCH_DECODED.** Firmware HOS 23.6.0, Nintendo Switch Mariko. Static analysis only.
All three FS service ports are decoded:
- **fsp-srv** / IFileSystemProxy — 136-command ID→handler table (incl. 1400 -> 0x13620, corrected 2026-12-28) (report §4, `scripts/fsp_srv_cmdtable.json`).
- **fsp-pr** / IProgramRegistry and **fsp-ldr** / IFileSystemProxyForLoader — command IDs {0,1,2}→handler each (report §4b, `scripts/fsp_pr_ldr_cmdtable.json`).
The per-index object factory `0x43C0` binds each port to its dispatcher (and resolves the earlier port-0 residual).

## Contents (safe to publish)
- `PHASE7_FSP_SRV_DISPATCH_DECODE.md` — the report (evidence, VERIFIED/INFERRED/UNKNOWN, manifest, verdict, plain summary).
- `scripts/` — 46 Python tools + 2 decoded-table JSONs used to produce the result:
  - `extract_fs.py` — package2 → INI1 → FS.kip1 extraction + BLZ decompress (verifies all hashes).
  - `reloc.py` — MOD0/.dynamic parse, RELR handling.
  - `pz.py` — capstone AArch64 harness (resync disassembly, ADRP/ADR xref builder).
  - `relr_dump.py`, `a1`–`a9`, `da.py` — first-pass string/xref/table/dispatch analysis.
  - `b1`–`b9` (structure survey): table-layout scans (`b1`,`b3`,`b8`), CMIF-magic locator (`b2`), switch detectors (`b5`,`b7`), handler-thunk enumeration (`b9` → 203 thunks). These ruled out `{id,ptr}` layouts and motivated the vtable/jump-table trace.
  - `c1`–`c13` (runtime-vtable trace → decode): `c2_funcs.py` (function boundaries), `c3_vtable.py`/`c4_desc.py` (object vtables + CMIF descriptors), `c6_rtti.py` (RTTI identification of IFileSystemProxy), `c7_thunkptrs.py` (proves direct-branch dispatch), `c8`–`c10` (locate the jump-table dispatcher at `0x5580`), `c11_decode.py`/`c12_fulltable.py` (decode index table `0x1E2551` + trampolines `0x55A4` → cmd-id→handler), `c13_md.py` (emit the table). Output: `fsp_srv_cmdtable.json`.
  - `d1`–`d12` (fsp-pr / fsp-ldr decode): `d1`/`d5`/`d10`/`d11` enumerate & classify every CMIF dispatcher; `d6` enumerates all 80 ProcessMessage wrappers; `d7`–`d9` dump the ServerManager + object vtables and port-name xrefs; `d7`/`d8` locate the per-index object factory `0x43C0`; `d4`/`d12` decode the `fsp-pr`/`fsp-ldr` `{0,1,2}` switches and their CMIF arg-metadata. Output: `fsp_pr_ldr_cmdtable.json`.

## Deliberately EXCLUDED (Nintendo code — do NOT publish; hashes only)
| File | SHA-256 |
|---|---|
| FS.kip1 (1,379,748 B) | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| FS_image.bin (= _reloc) | `548736eaa6ccb2a02f2e03dc2acb986f531376f139bc2c8d9cc780305585187b` |
| FS_text.bin | `db70fc9559412fe4f6ce8b620870da7ede82cfc3ec5edc834a388b81458bdec5` |
| FS_rodata.bin | `7a95dd9596498ccfd14e0ffca7efb080fd97632e544062ee29611364c1abf745` |
| FS_data.bin | `56ce9664a43a7b58e9993cd7d5d4e0b55a00f540f4daf04214f43afa5bd0c328` |

## Reproduce
```
python scripts/extract_fs.py <path-to>/package2 <path-to>/prod.keys <outdir>
```
Source package2: NCA `6fbeea3424c73f1d8d0415601b148157.nca` RomFS `/nx/package2`
(SHA-256 `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc`), key `package2_key_16`.
Requires Python 3 with `capstone` and `cryptography`. `prod.keys` is NOT included.
