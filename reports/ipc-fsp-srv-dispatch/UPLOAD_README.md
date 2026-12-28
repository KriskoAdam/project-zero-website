# Phase 7 — fsp-srv (FS.kip1) Dispatch Decode — upload bundle

**Verdict: PARTIAL_MAP.** Firmware HOS 23.6.0, Nintendo Switch Mariko. Static analysis only.

## Contents (safe to publish)
- `PHASE7_FSP_SRV_DISPATCH_DECODE.md` — the report (evidence, VERIFIED/INFERRED/UNKNOWN, manifest, verdict, plain summary).
- `scripts/` — 14 Python tools used to produce the result:
  - `extract_fs.py` — package2 → INI1 → FS.kip1 extraction + BLZ decompress (verifies all hashes).
  - `reloc.py` — MOD0/.dynamic parse, RELR handling.
  - `pz.py` — capstone AArch64 harness (resync disassembly, ADRP/ADR xref builder).
  - `relr_dump.py`, `a1`–`a9`, `da.py` — string/xref/table/dispatch analysis passes.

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
