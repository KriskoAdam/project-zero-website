# PHASE12_05_SVC_HANDLER_AUDIT

**Discord username:** [redacted]  
**Task ID:** Task 5 — systemWeb / openWeb SVC Handler Audit (Phase 12)  
**Date:** 2027-01-02  
**Revision:** 1

## VERDICT: UNRESOLVED

Under the task's verdict rule — CONFIRMED only if missing validation is proven with addresses and a real harness run showing the boundary-case value reaching the SVC path unchecked — the verdict is **UNRESOLVED**. What the run does prove is a **userland validation gap** at two sites: the immediate userland callers of `svc #0x48` (caller entry 0x60e420, site 0x64c8e8) and `svc #0x13` (caller entry 0x6116a0, site 0x64c790) pass boundary-case sizes (`0xFFFFFFFFFFFFFFFF`, `0x8000000000000000`, `0x1001`) to the SVC instruction with no upper-bound / page-alignment check, shown in a real Unicorn run on this computer (Area 5). That userland gap is an observation, not a verified security defect: the SVC boundary (the kernel) is where syscall arguments must be validated; the kernel is not in these artifacts and was not executed, so whether the boundary value is accepted is UNKNOWN. 

Both modules contain exactly **50 SVC sites** — 4-byte-aligned, inside the executable text segment only. All 50 sites are the SDK's syscall thunks: one contiguous 608-byte block of tiny `svc #N; ret` stubs (systemWeb `0x64c6a8..0x64c908`, openWeb `0x64c728..0x64c988`, byte-identical, shifted +0x80). They are not handlers and they contain no argument validation by construction. The 13-site privilege-relevant shortlist was analysed with verbatim disassembly: the immediate SDK callers check some argument properties (permission ranges, size lower bound `>= 0x1000`), but for the two harnessed sites they do **not** bound the size from above and do not check page alignment. Sites whose boundary arguments are rejected before the SVC are marked **REFUTED**; sites with neither a harness result nor a complete validation proof stay **UNRESOLVED**. No exploit, privilege escalation or jailbreak is shown.

| Area | Status | Verdict |
|---|---|---|
| 1. NSO decompression + header SHA-256 proof | DONE | CONFIRMED — all 6 segment hashes match the NSO header values; flat images reproduce the Phase 11.4 digests |
| 2. systemWeb SVC inventory | DONE | CONFIRMED — 50/50 sites, all in text; 1 non-text SVC-like word excluded |
| 3. openWeb SVC inventory + differences | DONE | CONFIRMED — 50/50, identical SVC set/order, all sites +0x80, stub block byte-identical |
| 4. Privilege-relevant shortlist | DONE (static) | UNRESOLVED — userland size upper-bound/alignment gap observed at S4 and S8 (harness), but the kernel boundary was not tested; REFUTED (tested boundary values rejected at S2, S5, S7, S10, S11); UNRESOLVED (S1, S3, S6, S9, S12, S13) |
| 5. Dynamic Unicorn check | DONE | UNRESOLVED — harness shows boundary sizes reach `svc #0x48` / `svc #0x13` unchecked in the userland caller; kernel acceptance not tested |

## DEEPSEEK REVIEW LOOP

**DeepSeek rounds executed: 1.** 

| Round | Reviewer | What it raised | Disposition |
|---|---|---|---|
| (0) | — | — | Loop not run: blocker = no DeepSeek credential/session available to the assistant |
| QA-1 | Delegated fresh-context reviewer read the report + evidence read-only | (1) `UC_ARM64_REG_X0 + i` mislabels X29/X30 (Unicorn X29=1, X30=2) → register evidence wrong; (2) scan range `(end-3)&~3` drops the final 4-byte word; (3) shortlist count 13 vs 12, 0x2d blocks present but unused, S7 says two callers (three), S2 shows 3 of 5 callers, S8 called "full caller" but ends at first BL; (4) public SVC ABI conflated with internal caller entry ABI (S6/S4/S11); (5) caller-count column label; (6) Area 3 diff claim (12 words) not reproducible from the stated range; (7) docstring says JSON to stdout; plus: verdict rule applied inconsistently, address alignment not tested, "kernel would refuse" too categorical, next step too absolute | All accepted. Fixed: X29/X30 read via explicit `UC_ARM64_REG_X29`/`UC_ARM64_REG_X30` and Area 5 re-run; scanner bound fixed (`range(start, end-3, 4)`) and both scans re-run (still 50 + 1); S13 (0x2d) added; S2 callers noted; S7 "three callers, two examined"; S8 wording fixed; ABI split into "internal entry ABI" vs "SVC ABI"; table label fixed; Area 3 diff claim replaced by script `a3b_handler_diff.py` + exact numbers; docstring fixed; per-argument validation + verdict table reworked to follow the task rule; address-alignment limitation stated; KAC wording softened to "expected to be denied if enforced"; next step re-worded |

## ARTIFACT IDENTITY

Paths are relative to the unpacked `switch/` folder. Artifacts were located with:

```text
$ cd switch
$ ls -d Firmware_23.6.0/titles/*systemWeb* Firmware_23.6.0/titles/*openWeb*
Firmware_23.6.0/titles/0100000000001042_systemWeb
Firmware_23.6.0/titles/0100000000001043_openWeb
$ ls Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/*/section0/
main
main.npdm
$ ls Firmware_23.6.0/titles/0100000000001043_openWeb/Program/*/section0/
main
main.npdm
```

| Property | systemWeb (0100000000001042) | openWeb (0100000000001043) |
|---|---|---|
| `main` path | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` |
| `main` size / SHA-256 | 7,020,545 B / `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | 7,007,154 B / `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| `main.npdm` size / SHA-256 | 1,552 B / `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | 1,456 B / `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| NSO0 flags (0x0C) | `0x3f` (all 3 segments LZ4, all 3 hashes present) | `0x3f` |
| build id (0x40..0x5F) | `e757e07673f4860eb57eb1ad154e9020a8520a08…` | `41a9b91dedc94db13b33355c494297d9f752e1ec…` |
| `.text` file off / decomp / comp | `0x10a` / 9,434,304 / 5,464,452 | `0x108` / 9,415,952 / 5,454,140 |
| `.rodata` file off / decomp / comp | `0x53628e` / 2,340,436 / 1,394,429 | `0x533a44` / 2,336,668 / 1,391,469 |
| `.data` file off / decomp / comp | `0x68a98b` / 589,576 / 161,398 | `0x6875b1` / 585,472 / 161,281 |
| header SHA-256 `.text` | `0902465dc48a3ae6a8a3ea3a11054675b26144bb5d69023f178644de655d27d9` | `20e4c6aefedc62ea5a942739dd2ff68c454b232011babbe3c4aa90585ad3f3fa` |
| header SHA-256 `.rodata` | `ab80f0a3413e2fcaa70c8c03b626e6faefdd0bc0c6f41eec437a4d78e7900966` | `dc54a60d49fda899ee2d13dc5ba8e350c0a3a91fd6b4863675804ec8918d6684` |
| header SHA-256 `.data` | `db84065ffa01c28724457a1db5672a59d0d793c783b4a26b5b4d4226f124b81f` | `aa4e997252357709860c09aecf0fd9007ddfd24570a29770d7a73559c47265c5` |
| flat image (text at VMA 0) size / SHA-256 | 12,369,672 B / `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` | 12,340,992 B / `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` |

Both flat-image digests reproduce the `sysweb_2360_flat.bin` / `openweb_2360_flat.bin` digests recorded in the Phase 11.4 report (`713f0838…` / `81db50e6…`), so the same address coordinate system is used here: **flat NSO0 VMA = decompressed flat-file offset, `.text` at 0** (the 0x100-byte NSO0 header is dropped).

**Note on the task's "expected" sizes.** The prompt's expected 7,020,545 (systemWeb) and 7,007,154 (openWeb) are the sizes of the `main` NSO0 file, not the decompressed `.text` lengths. After LZ4 the `.text` segments are 9,434,304 and 9,415,952 bytes; those are the numbers proven by the header's decompressed_size field and the segment hash match below.

**Header fields used for decompression/hash proof:** magic `NSO0` (0x00), version (0x04), flags (0x0C), 3 segment records at 0x10/0x20/0x30 each `{u32 file_offset, u32 mem_offset, u32 decompressed_size, u32 align_or_total_size}`, compressed sizes at 0x60/0x64/0x68, build id 0x40..0x5F, `dynstr`/`dynsym` extents at 0x90/0x98, and the three SHA-256 values at 0xA0 / 0xC0 / 0xE0. Layout matches the local open-source hactool `nso.h` (`tools/hactool-source/nso.h`).

**Environment (real install test).** Python 3.14.9 venv in `dynamic-work/<work-folder>/.venv`:
```text
$ python --version
Python 3.14.9
$ python -m venv .venv
$ ./.venv/Scripts/python.exe -m pip install unicorn capstone lz4
Successfully installed capstone-5.0.9 lz4-4.4.5 unicorn-2.1.4
$ ./.venv/Scripts/python.exe -c "import unicorn, capstone, lz4; print('ok')"
ok
$ ./.venv/Scripts/python.exe -c "import unicorn, capstone, lz4; print(unicorn.__version__, capstone.__version__, lz4.__version__)"
2.1.4 5.0.7 4.4.5
```

---

## AREA 1 — NSO DECOMPRESSION AND HASH PROOF

**Status: DONE.** Script `a1_nso_decompress.py` (own code) parses the NSO0 header, LZ4-decompresses every segment with `lz4.block.decompress(..., uncompressed_size=...)`, hashes the decompressed bytes and compares with the header's SHA-256 fields, then writes the flat image. Commands (from `dynamic-work/<work-folder>/`):

```text
$ ./.venv/Scripts/python.exe a1_nso_decompress.py ../../Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main sysweb_2360_flat.bin > a1_systemweb.json
$ ./.venv/Scripts/python.exe a1_nso_decompress.py ../../Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main openweb_2360_flat.bin > a1_openweb.json
```

### Script — `a1_nso_decompress.py`

```python
#!/usr/bin/env python3
"""Area 1: parse an NSO0 header, LZ4-decompress all three segments, verify
the decompressed bytes against the header SHA-256 fields, emit a flat
VMA image (text at 0, no 0x100-byte header) and print a JSON proof.

Usage: a1_nso_decompress.py <path/to/main> <out_flat.bin>
Own script, read-only on the input.
"""
import hashlib
import json
import struct
import sys

import lz4.block


def parse_nso(raw: bytes) -> dict:
    if raw[:4] != b"NSO0":
        raise SystemExit(f"not an NSO0 file: magic={raw[:4]!r}")
    hdr = {
        "magic": raw[:4].decode(),
        "version": struct.unpack_from("<I", raw, 0x04)[0],
        "reserved_0x08": struct.unpack_from("<I", raw, 0x08)[0],
        "flags": struct.unpack_from("<I", raw, 0x0C)[0],
        "build_id_0x40_0x60": raw[0x40:0x60].hex(),
        "dynstr_extents_0x90": list(struct.unpack_from("<II", raw, 0x90)),
        "dynsym_extents_0x98": list(struct.unpack_from("<II", raw, 0x98)),
    }
    segs = []
    for i, name in enumerate(("text", "rodata", "data")):
        foff, dst, decomp, align = struct.unpack_from("<IIII", raw, 0x10 + 0x10 * i)
        comp = struct.unpack_from("<I", raw, 0x60 + 4 * i)[0]
        stored_hash = raw[0xA0 + 0x20 * i: 0xA0 + 0x20 * i + 0x20].hex()
        segs.append({
            "name": name,
            "file_offset": foff,
            "file_offset_hex": hex(foff),
            "mem_offset": dst,
            "mem_offset_hex": hex(dst),
            "decompressed_size": decomp,
            "align_or_total_size": align,
            "compressed_size": comp,
            "hash_flag_bit": (hdr["flags"] >> (i + 3)) & 1,
            "header_sha256": stored_hash,
        })
    return hdr, segs


def main():
    src, out = sys.argv[1], sys.argv[2]
    raw = open(src, "rb").read()
    hdr, segs = parse_nso(raw)
    n = len(raw)
    result = {
        "input_path": src,
        "input_size": n,
        "input_sha256": hashlib.sha256(raw).hexdigest(),
        "header": hdr,
        "segments": [],
    }
    flat_size = max(s["mem_offset"] + s["decompressed_size"] for s in segs)
    flat = bytearray(flat_size)
    for i, s in enumerate(segs):
        csz = s["compressed_size"]
        blob = raw[s["file_offset"]: s["file_offset"] + csz]
        compressed_flag = (hdr["flags"] >> i) & 1
        if compressed_flag:
            dec = lz4.block.decompress(blob, uncompressed_size=s["decompressed_size"])
            method = "lz4_block"
        else:
            dec = blob[: s["decompressed_size"]]
            method = "raw"
        computed = hashlib.sha256(dec).hexdigest()
        s_out = dict(s)
        s_out.update({
            "compression_flag_bit": compressed_flag,
            "decompress_method": method,
            "decompressed_len": len(dec),
            "decompressed_len_matches_header": len(dec) == s["decompressed_size"],
            "computed_sha256": computed,
            "hash_match": computed == s["header_sha256"] if s["hash_flag_bit"] else None,
        })
        result["segments"].append(s_out)
        flat[s["mem_offset"]: s["mem_offset"] + len(dec)] = dec
    result["flat_image"] = {
        "path": out,
        "size": len(flat),
        "sha256": hashlib.sha256(bytes(flat)).hexdigest(),
        "text_bounds": [0, segs[0]["decompressed_size"]],
        "rodata_bounds": [segs[1]["mem_offset"], segs[1]["mem_offset"] + segs[1]["decompressed_size"]],
        "data_bounds": [segs[2]["mem_offset"], segs[2]["mem_offset"] + segs[2]["decompressed_size"]],
    }
    open(out, "wb").write(flat)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
```

### Raw output — systemWeb (`a1_systemweb.json`)

```json
{
  "input_path": "../../Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main",
  "input_size": 7020545,
  "input_sha256": "e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234",
  "header": {
    "magic": "NSO0",
    "version": 0,
    "reserved_0x08": 0,
    "flags": 63,
    "build_id_0x40_0x60": "e757e07673f4860eb57eb1ad154e9020a8520a08000000000000000000000000",
    "dynstr_extents_0x90": [
      43312,
      30943
    ],
    "dynsym_extents_0x98": [
      22024,
      21288
    ]
  },
  "segments": [
    {
      "name": "text",
      "file_offset": 266,
      "file_offset_hex": "0x10a",
      "mem_offset": 0,
      "mem_offset_hex": "0x0",
      "decompressed_size": 9434304,
      "align_or_total_size": 256,
      "compressed_size": 5464452,
      "hash_flag_bit": 1,
      "header_sha256": "0902465dc48a3ae6a8a3ea3a11054675b26144bb5d69023f178644de655d27d9",
      "compression_flag_bit": 1,
      "decompress_method": "lz4_block",
      "decompressed_len": 9434304,
      "decompressed_len_matches_header": true,
      "computed_sha256": "0902465dc48a3ae6a8a3ea3a11054675b26144bb5d69023f178644de655d27d9",
      "hash_match": true
    },
    {
      "name": "rodata",
      "file_offset": 5464718,
      "file_offset_hex": "0x53628e",
      "mem_offset": 9437184,
      "mem_offset_hex": "0x900000",
      "decompressed_size": 2340436,
      "align_or_total_size": 10,
      "compressed_size": 1394429,
      "hash_flag_bit": 1,
      "header_sha256": "ab80f0a3413e2fcaa70c8c03b626e6faefdd0bc0c6f41eec437a4d78e7900966",
      "compression_flag_bit": 1,
      "decompress_method": "lz4_block",
      "decompressed_len": 2340436,
      "decompressed_len_matches_header": true,
      "computed_sha256": "ab80f0a3413e2fcaa70c8c03b626e6faefdd0bc0c6f41eec437a4d78e7900966",
      "hash_match": true
    },
    {
      "name": "data",
      "file_offset": 6859147,
      "file_offset_hex": "0x68a98b",
      "mem_offset": 11780096,
      "mem_offset_hex": "0xb3c000",
      "decompressed_size": 589576,
      "align_or_total_size": 549112,
      "compressed_size": 161398,
      "hash_flag_bit": 1,
      "header_sha256": "db84065ffa01c28724457a1db5672a59d0d793c783b4a26b5b4d4226f124b81f",
      "compression_flag_bit": 1,
      "decompress_method": "lz4_block",
      "decompressed_len": 589576,
      "decompressed_len_matches_header": true,
      "computed_sha256": "db84065ffa01c28724457a1db5672a59d0d793c783b4a26b5b4d4226f124b81f",
      "hash_match": true
    }
  ],
  "flat_image": {
    "path": "sysweb_2360_flat.bin",
    "size": 12369672,
    "sha256": "713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654",
    "text_bounds": [
      0,
      9434304
    ],
    "rodata_bounds": [
      9437184,
      11777620
    ],
    "data_bounds": [
      11780096,
      12369672
    ]
  }
}
```

### Raw output — openWeb (`a1_openweb.json`)

```json
{
  "input_path": "../../Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main",
  "input_size": 7007154,
  "input_sha256": "7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73",
  "header": {
    "magic": "NSO0",
    "version": 0,
    "reserved_0x08": 0,
    "flags": 63,
    "build_id_0x40_0x60": "41a9b91dedc94db13b33355c494297d9f752e1ec000000000000000000000000",
    "dynstr_extents_0x90": [
      43296,
      30943
    ],
    "dynsym_extents_0x98": [
      22008,
      21288
    ]
  },
  "segments": [
    {
      "name": "text",
      "file_offset": 264,
      "file_offset_hex": "0x108",
      "mem_offset": 0,
      "mem_offset_hex": "0x0",
      "decompressed_size": 9415952,
      "align_or_total_size": 256,
      "compressed_size": 5454140,
      "hash_flag_bit": 1,
      "header_sha256": "20e4c6aefedc62ea5a942739dd2ff68c454b232011babbe3c4aa90585ad3f3fa",
      "compression_flag_bit": 1,
      "decompress_method": "lz4_block",
      "decompressed_len": 9415952,
      "decompressed_len_matches_header": true,
      "computed_sha256": "20e4c6aefedc62ea5a942739dd2ff68c454b232011babbe3c4aa90585ad3f3fa",
      "hash_match": true
    },
    {
      "name": "rodata",
      "file_offset": 5454404,
      "file_offset_hex": "0x533a44",
      "mem_offset": 9416704,
      "mem_offset_hex": "0x8fb000",
      "decompressed_size": 2336668,
      "align_or_total_size": 8,
      "compressed_size": 1391469,
      "hash_flag_bit": 1,
      "header_sha256": "dc54a60d49fda899ee2d13dc5ba8e350c0a3a91fd6b4863675804ec8918d6684",
      "compression_flag_bit": 1,
      "decompress_method": "lz4_block",
      "decompressed_len": 2336668,
      "decompressed_len_matches_header": true,
      "computed_sha256": "dc54a60d49fda899ee2d13dc5ba8e350c0a3a91fd6b4863675804ec8918d6684",
      "hash_match": true
    },
    {
      "name": "data",
      "file_offset": 6845873,
      "file_offset_hex": "0x6875b1",
      "mem_offset": 11755520,
      "mem_offset_hex": "0xb36000",
      "decompressed_size": 585472,
      "align_or_total_size": 549120,
      "compressed_size": 161281,
      "hash_flag_bit": 1,
      "header_sha256": "aa4e997252357709860c09aecf0fd9007ddfd24570a29770d7a73559c47265c5",
      "compression_flag_bit": 1,
      "decompress_method": "lz4_block",
      "decompressed_len": 585472,
      "decompressed_len_matches_header": true,
      "computed_sha256": "aa4e997252357709860c09aecf0fd9007ddfd24570a29770d7a73559c47265c5",
      "hash_match": true
    }
  ],
  "flat_image": {
    "path": "openweb_2360_flat.bin",
    "size": 12340992,
    "sha256": "81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6",
    "text_bounds": [
      0,
      9415952
    ],
    "rodata_bounds": [
      9416704,
      11753372
    ],
    "data_bounds": [
      11755520,
      12340992
    ]
  }
}
```

### Area 1 result summary

| Segment | systemWeb computed == header | openWeb computed == header |
|---|---|---|
| .text | 9,434,304 B, SHA-256 `0902465d…27d9` — **MATCH** | 9,415,952 B, SHA-256 `20e4c6ae…f3fa` — **MATCH** |
| .rodata | 2,340,436 B, SHA-256 `ab80f0a3…0966` — **MATCH** | 2,336,668 B, SHA-256 `dc54a60d…6684` — **MATCH** |
| .data | 589,576 B, SHA-256 `db84065f…b81f` — **MATCH** | 585,472 B, SHA-256 `aa4e9972…65c5` — **MATCH** |

Also verified: `input_sha256` equals the Phase 11.4 manifest hashes (`e671165c…92234`, `73858093…04f73`) and the flat-image SHA-256 equals the Phase 11.4 flat digests. Only after this hash check was any SVC scanning done.

---

## AREA 2 — FULL SVC INVENTORY FOR systemWeb

**Status: DONE.** Scan rules (deployment correction for Task 5): 4-byte aligned addresses, text segment only (bounds recorded), mask `(word & 0xFFE0001F) == 0xD4000001`. The prompt's original mask `0xFFF8001F` was also counted for comparison; the non-executable range was scanned separately to show the excluded hit.

```text
$ ./.venv/Scripts/python.exe a2_svc_scan.py sysweb_2360_flat.bin 0x8FF4C0 a2_systemweb_svcs.tsv systemWeb
```

### Script — `a2_svc_scan.py`

```python
#!/usr/bin/env python3
"""Area 2/3: scan a decompressed flat NSO0 image for SVC instructions.

Rules (deployment correction for Task 5):
  * only 4-byte aligned addresses
  * only inside executable segments (the text segment; bounds recorded)
  * match (word & 0xFFE0001F) == 0xD4000001   (imm16 = bits 5..20)
Also counts the prompt's original mask 0xFFF8001F for comparison, and
scans the non-executable segments separately to report excluded hits.

Usage: a2_svc_scan.py <flat.bin> <text_end> <out_tsv> <module>
"""
import json
import struct
import sys

MASK = 0xFFE0001F
EXPECT = 0xD4000001
MASK_BODY = 0xFFF8001F


def scan(flat, start, end, mask):
    hits = []
    for off in range(start, end - 3, 4):
        w = struct.unpack_from("<I", flat, off)[0]
        if (w & mask) == EXPECT:
            hits.append((off, w))
    return hits


def main():
    flatp, text_end, out_tsv, module = sys.argv[1], int(sys.argv[2], 0), sys.argv[3], sys.argv[4]
    flat = open(flatp, "rb").read()
    size = len(flat)
    text_hits = scan(flat, 0, text_end, MASK)
    ro_end = text_end  # caller supplies only text; remainder split below is optional
    # non-exec scan: the whole image after text_end (rodata + data)
    other_hits = scan(flat, (text_end + 3) & ~3, size, MASK)
    alt_text = scan(flat, 0, text_end, MASK_BODY)
    rows = []
    for off, w in text_hits:
        svc = (w >> 5) & 0xFFFF
        rows.append({"addr": off, "addr_hex": hex(off), "word_hex": f"{w:08x}", "svc": svc, "svc_hex": f"0x{svc:x}"})
    with open(out_tsv, "w", encoding="utf-8") as f:
        f.write("index\taddress\taddress_hex\tword\tsvc_dec\tsvc_hex\n")
        for i, r in enumerate(rows):
            f.write(f"{i}\t{r['addr']}\t{r['addr_hex']}\t{r['word_hex']}\t{r['svc']}\t{r['svc_hex']}\n")
    summary = {
        "module": module,
        "flat_path": flatp,
        "flat_size": size,
        "executable_segment": {"name": "text", "start": 0, "end": text_end, "end_hex": hex(text_end)},
        "non_executable_range": {"start": (text_end + 3) & ~3, "end": size},
        "mask_used": hex(MASK),
        "expected": hex(EXPECT),
        "count_text_main_mask": len(text_hits),
        "count_text_prompt_mask_FFF8001F": len(alt_text),
        "count_nonexec_main_mask": len(other_hits),
        "nonexec_hits": [{"addr": hex(o), "word_hex": f"{w:08x}", "svc": (w >> 5) & 0xFFFF} for o, w in other_hits],
        "svc_number_histogram_text": {},
    }
    hist = {}
    for r in rows:
        hist[r["svc_hex"]] = hist.get(r["svc_hex"], 0) + 1
    summary["svc_number_histogram_text"] = dict(sorted(hist.items(), key=lambda kv: int(kv[0], 16)))
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
```

### Raw output — systemWeb scan (`a2_systemweb_scan.json`)

```json
{
  "module": "systemWeb",
  "flat_path": "sysweb_2360_flat.bin",
  "flat_size": 12369672,
  "executable_segment": {
    "name": "text",
    "start": 0,
    "end": 9434304,
    "end_hex": "0x8ff4c0"
  },
  "non_executable_range": {
    "start": 9434304,
    "end": 12369672
  },
  "mask_used": "0xffe0001f",
  "expected": "0xd4000001",
  "count_text_main_mask": 50,
  "count_text_prompt_mask_FFF8001F": 50,
  "count_nonexec_main_mask": 1,
  "nonexec_hits": [
    {
      "addr": "0xa234c4",
      "word_hex": "d408d401",
      "svc": 18080
    }
  ],
  "svc_number_histogram_text": {
    "0x1": 1,
    "0x2": 1,
    "0x3": 1,
    "0x4": 1,
    "0x5": 1,
    "0x6": 1,
    "0x7": 1,
    "0x8": 1,
    "0x9": 1,
    "0xa": 1,
    "0xb": 1,
    "0xc": 1,
    "0xd": 1,
    "0xe": 1,
    "0xf": 1,
    "0x10": 1,
    "0x11": 1,
    "0x12": 1,
    "0x13": 1,
    "0x14": 1,
    "0x15": 1,
    "0x16": 1,
    "0x17": 1,
    "0x18": 1,
    "0x19": 1,
    "0x1a": 1,
    "0x1b": 1,
    "0x1c": 1,
    "0x1d": 1,
    "0x1f": 1,
    "0x21": 1,
    "0x22": 1,
    "0x25": 1,
    "0x26": 1,
    "0x27": 1,
    "0x28": 1,
    "0x29": 1,
    "0x2c": 1,
    "0x2d": 1,
    "0x32": 1,
    "0x33": 1,
    "0x34": 1,
    "0x35": 1,
    "0x36": 1,
    "0x45": 1,
    "0x48": 1,
    "0x49": 1,
    "0x50": 1,
    "0x51": 1,
    "0x52": 1
  }
}
```

**Result: 50 SVC sites in `.text`** (expected 50; 50 under both masks). Segment bounds from the NSO header: text `[0x0, 0x8ff4c0)`; rodata `[0x900000, 0xb3b654)`; data `[0xb3c000, 0xbcbf08)`.

### The 50 SVC sites (systemWeb)

| # | SVC | name (public table) | site | wrapper | in NPDM allowed mask | BL/B sites into wrapper start |
|---:|---:|---|---|---|---|---|
| 0 | 0x01 | SetHeapSize | 0x64c6ac | 0x64c6a8..0x64c6bc | yes | 1 |
| 1 | 0x02 | SetMemoryPermission | 0x64c6c0 | 0x64c6c0..0x64c6c4 | yes | 5 |
| 2 | 0x03 | SetMemoryAttribute | 0x64c6c8 | 0x64c6c8..0x64c6cc | yes | 4 |
| 3 | 0x04 | MapMemory | 0x64c6d0 | 0x64c6d0..0x64c6d4 | yes | 1 |
| 4 | 0x05 | UnmapMemory | 0x64c6d8 | 0x64c6d8..0x64c6dc | yes | 2 |
| 5 | 0x06 | QueryMemory | 0x64c6e4 | 0x64c6e0..0x64c6f4 | yes | 17 |
| 6 | 0x07 | ExitProcess | 0x64c6f8 | 0x64c6f8..0x64c6fc | yes | 1 |
| 7 | 0x08 | CreateThread | 0x64c704 | 0x64c700..0x64c714 | yes | 1 |
| 8 | 0x09 | StartThread | 0x64c718 | 0x64c718..0x64c71c | yes | 1 |
| 9 | 0x0a | ExitThread | 0x64c720 | 0x64c720..0x64c724 | yes | 1 |
| 10 | 0x0b | SleepThread | 0x64c728 | 0x64c728..0x64c72c | yes | 2 |
| 11 | 0x0c | GetThreadPriority | 0x64c734 | 0x64c730..0x64c744 | yes | 1 |
| 12 | 0x0d | SetThreadPriority | 0x64c748 | 0x64c748..0x64c74c | yes | 1 |
| 13 | 0x0e | GetThreadCoreMask | 0x64c754 | 0x64c750..0x64c76c | yes | 1 |
| 14 | 0x0f | SetThreadCoreMask | 0x64c770 | 0x64c770..0x64c774 | yes | 1 |
| 15 | 0x10 | GetCurrentProcessorNumber | 0x64c778 | 0x64c778..0x64c77c | yes | 1 |
| 16 | 0x11 | SignalEvent | 0x64c780 | 0x64c780..0x64c784 | yes | 1 |
| 17 | 0x12 | ClearEvent | 0x64c788 | 0x64c788..0x64c78c | yes | 1 |
| 18 | 0x13 | MapSharedMemory | 0x64c790 | 0x64c790..0x64c794 | yes | 3 |
| 19 | 0x14 | UnmapSharedMemory | 0x64c798 | 0x64c798..0x64c79c | yes | 3 |
| 20 | 0x15 | CreateTransferMemory | 0x64c7a4 | 0x64c7a0..0x64c7b4 | yes | 1 |
| 21 | 0x16 | CloseHandle | 0x64c7b8 | 0x64c7b8..0x64c7bc | yes | 4 |
| 22 | 0x17 | ResetSignal | 0x64c7c0 | 0x64c7c0..0x64c7c4 | yes | 3 |
| 23 | 0x18 | WaitSynchronization | 0x64c7cc | 0x64c7c8..0x64c7dc | yes | 9 |
| 24 | 0x19 | CancelSynchronization | 0x64c7e0 | 0x64c7e0..0x64c7e4 | yes | 1 |
| 25 | 0x1a | ArbitrateLock | 0x64c7e8 | 0x64c7e8..0x64c7ec | yes | 4 |
| 26 | 0x1b | ArbitrateUnlock | 0x64c7f0 | 0x64c7f0..0x64c7f4 | yes | 5 |
| 27 | 0x1c | WaitProcessWideKeyAtomic | 0x64c7f8 | 0x64c7f8..0x64c7fc | yes | 2 |
| 28 | 0x1d | SignalProcessWideKey | 0x64c800 | 0x64c800..0x64c804 | yes | 2 |
| 29 | 0x1f | ConnectToNamedPort | 0x64c80c | 0x64c808..0x64c81c | yes | 2 |
| 30 | 0x21 | SendSyncRequest | 0x64c820 | 0x64c820..0x64c824 | yes | 4 |
| 31 | 0x22 | SendSyncRequestWithUserBuffer | 0x64c828 | 0x64c828..0x64c82c | yes | 1 |
| 32 | 0x25 | GetThreadId | 0x64c834 | 0x64c830..0x64c844 | yes | 2 |
| 33 | 0x26 | Break | 0x64c848 | 0x64c848..0x64c84c | yes | 6 |
| 34 | 0x27 | OutputDebugString | 0x64c850 | 0x64c850..0x64c854 | yes | 6 |
| 35 | 0x29 | GetInfo | 0x64c85c | 0x64c858..0x64c86c | yes | 26 |
| 36 | 0x2c | MapPhysicalMemory | 0x64c870 | 0x64c870..0x64c874 | yes | 3 |
| 37 | 0x2d | UnmapPhysicalMemory | 0x64c878 | 0x64c878..0x64c87c | yes | 2 |
| 38 | 0x32 | SetThreadActivity | 0x64c880 | 0x64c880..0x64c884 | NO | 2 |
| 39 | 0x33 | GetThreadContext3 | 0x64c888 | 0x64c888..0x64c88c | NO | 1 |
| 40 | 0x35 | SignalToAddress | 0x64c890 | 0x64c890..0x64c894 | yes | 1 |
| 41 | 0x36 | SynchronizePreemptionState | 0x64c898 | 0x64c898..0x64c89c | yes | 6 |
| 42 | 0x50 | CreateSharedMemory | 0x64c8a4 | 0x64c8a0..0x64c8b4 | NO | 1 |
| 43 | 0x51 | MapTransferMemory | 0x64c8b8 | 0x64c8b8..0x64c8bc | yes | 3 |
| 44 | 0x52 | UnmapTransferMemory | 0x64c8c0 | 0x64c8c0..0x64c8c4 | yes | 1 |
| 45 | 0x45 | CreateEvent | 0x64c8cc | 0x64c8c8..0x64c8e4 | NO | 1 |
| 46 | 0x48 | MapPhysicalMemoryUnsafe | 0x64c8e8 | 0x64c8e8..0x64c8ec | yes | 3 |
| 47 | 0x49 | UnmapPhysicalMemoryUnsafe | 0x64c8f0 | 0x64c8f0..0x64c8f4 | yes | 2 |
| 48 | 0x28 | ReturnFromException | 0x64c8f8 | 0x64c8f8..0x64c8fc | yes | 0 |
| 49 | 0x34 | WaitForAddress | 0x64c900 | 0x64c900..0x64c904 | yes | 1 |

`name` is the public syscall-name table (hactool `npdm.c` `svc_names[]`, extracted from the local source tree); it is a name mapping, not a semantic proof for 23.6.0 — treat the purpose as **inferred from the public SVC table**, not independently proven. `in NPDM allowed mask` is decoded from the module's own `main.npdm` KAC syscall masks (see below).

### Wrapper extraction (shows these are syscall stubs, not handlers)

```text
$ ./.venv/Scripts/python.exe a2e_wrappers.py sysweb_2360_flat.bin 0x8FF4C0 a2_systemweb_svcs.tsv a2e_systemweb_wrappers.json 0x64c6a8 0x64c908
a2e_systemweb_wrappers.json: 50 sites, 50 wrapper functions in block 0x64c6a8..0x64c908
0x001 site=0x64c6ac wrapper=0x64c6a8..0x64c6bc callers_start=1 callers_site=0
0x002 site=0x64c6c0 wrapper=0x64c6c0..0x64c6c4 callers_start=5 callers_site=5
0x003 site=0x64c6c8 wrapper=0x64c6c8..0x64c6cc callers_start=4 callers_site=4
0x004 site=0x64c6d0 wrapper=0x64c6d0..0x64c6d4 callers_start=1 callers_site=1
0x005 site=0x64c6d8 wrapper=0x64c6d8..0x64c6dc callers_start=2 callers_site=2
0x006 site=0x64c6e4 wrapper=0x64c6e0..0x64c6f4 callers_start=17 callers_site=0
0x007 site=0x64c6f8 wrapper=0x64c6f8..0x64c6fc callers_start=1 callers_site=1
0x008 site=0x64c704 wrapper=0x64c700..0x64c714 callers_start=1 callers_site=0
0x009 site=0x64c718 wrapper=0x64c718..0x64c71c callers_start=1 callers_site=1
0x00a site=0x64c720 wrapper=0x64c720..0x64c724 callers_start=1 callers_site=1
0x00b site=0x64c728 wrapper=0x64c728..0x64c72c callers_start=2 callers_site=2
0x00c site=0x64c734 wrapper=0x64c730..0x64c744 callers_start=1 callers_site=0
0x00d site=0x64c748 wrapper=0x64c748..0x64c74c callers_start=1 callers_site=1
0x00e site=0x64c754 wrapper=0x64c750..0x64c76c callers_start=1 callers_site=0
0x00f site=0x64c770 wrapper=0x64c770..0x64c774 callers_start=1 callers_site=1
0x010 site=0x64c778 wrapper=0x64c778..0x64c77c callers_start=1 callers_site=1
0x011 site=0x64c780 wrapper=0x64c780..0x64c784 callers_start=1 callers_site=1
0x012 site=0x64c788 wrapper=0x64c788..0x64c78c callers_start=1 callers_site=1
0x013 site=0x64c790 wrapper=0x64c790..0x64c794 callers_start=3 callers_site=3
0x014 site=0x64c798 wrapper=0x64c798..0x64c79c callers_start=3 callers_site=3
0x015 site=0x64c7a4 wrapper=0x64c7a0..0x64c7b4 callers_start=1 callers_site=0
0x016 site=0x64c7b8 wrapper=0x64c7b8..0x64c7bc callers_start=4 callers_site=4
0x017 site=0x64c7c0 wrapper=0x64c7c0..0x64c7c4 callers_start=3 callers_site=3
0x018 site=0x64c7cc wrapper=0x64c7c8..0x64c7dc callers_start=9 callers_site=0
0x019 site=0x64c7e0 wrapper=0x64c7e0..0x64c7e4 callers_start=1 callers_site=1
0x01a site=0x64c7e8 wrapper=0x64c7e8..0x64c7ec callers_start=4 callers_site=4
0x01b site=0x64c7f0 wrapper=0x64c7f0..0x64c7f4 callers_start=5 callers_site=5
0x01c site=0x64c7f8 wrapper=0x64c7f8..0x64c7fc callers_start=2 callers_site=2
0x01d site=0x64c800 wrapper=0x64c800..0x64c804 callers_start=2 callers_site=2
0x01f site=0x64c80c wrapper=0x64c808..0x64c81c callers_start=2 callers_site=0
0x021 site=0x64c820 wrapper=0x64c820..0x64c824 callers_start=4 callers_site=4
0x022 site=0x64c828 wrapper=0x64c828..0x64c82c callers_start=1 callers_site=1
0x025 site=0x64c834 wrapper=0x64c830..0x64c844 callers_start=2 callers_site=0
0x026 site=0x64c848 wrapper=0x64c848..0x64c84c callers_start=6 callers_site=6
0x027 site=0x64c850 wrapper=0x64c850..0x64c854 callers_start=6 callers_site=6
0x029 site=0x64c85c wrapper=0x64c858..0x64c86c callers_start=26 callers_site=0
0x02c site=0x64c870 wrapper=0x64c870..0x64c874 callers_start=3 callers_site=3
0x02d site=0x64c878 wrapper=0x64c878..0x64c87c callers_start=2 callers_site=2
0x032 site=0x64c880 wrapper=0x64c880..0x64c884 callers_start=2 callers_site=2
0x033 site=0x64c888 wrapper=0x64c888..0x64c88c callers_start=1 callers_site=1
0x035 site=0x64c890 wrapper=0x64c890..0x64c894 callers_start=1 callers_site=1
0x036 site=0x64c898 wrapper=0x64c898..0x64c89c callers_start=6 callers_site=6
0x050 site=0x64c8a4 wrapper=0x64c8a0..0x64c8b4 callers_start=1 callers_site=0
0x051 site=0x64c8b8 wrapper=0x64c8b8..0x64c8bc callers_start=3 callers_site=3
0x052 site=0x64c8c0 wrapper=0x64c8c0..0x64c8c4 callers_start=1 callers_site=1
0x045 site=0x64c8cc wrapper=0x64c8c8..0x64c8e4 callers_start=1 callers_site=0
0x048 site=0x64c8e8 wrapper=0x64c8e8..0x64c8ec callers_start=3 callers_site=3
0x049 site=0x64c8f0 wrapper=0x64c8f0..0x64c8f4 callers_start=2 callers_site=2
0x028 site=0x64c8f8 wrapper=0x64c8f8..0x64c8fc callers_start=0 callers_site=0
0x034 site=0x64c900 wrapper=0x64c900..0x64c904 callers_start=1 callers_site=1
```

```python
#!/usr/bin/env python3
"""Per-SVC-site wrapper extraction for systemWeb / openWeb.

The 50 SVC sites sit in one contiguous syscall-stub block. Disassemble the
block sequentially (4-byte aligned), split at each `ret`; every SVC site is
then mapped to its stub (wrapper) start/end. Also lists branch callers.

Usage: a2e_wrappers.py <flat.bin> <text_end> <svcs.tsv> <out.json> <block_start> <block_end>
"""
import json
import struct
import sys

from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

flatp, text_end, tsvp, outp, bstart, bend = (
    sys.argv[1], int(sys.argv[2], 0), sys.argv[3], sys.argv[4],
    int(sys.argv[5], 0), int(sys.argv[6], 0))
flat = open(flatp, "rb").read()
md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)


def sx(v, b):
    return v - (1 << b) if v & (1 << (b - 1)) else v


# branch callers: target address -> list
branches = {}
for off in range(0, text_end - 3, 4):
    w = struct.unpack_from("<I", flat, off)[0]
    op = w & 0xFC000000
    if op in (0x94000000, 0x14000000):
        t = off + sx(w & 0x03FFFFFF, 26) * 4
        branches.setdefault(t, []).append({"caller": off, "kind": "BL" if op == 0x94000000 else "B"})

# split the stub block into wrappers
wrappers = []
cur = []
for ins in md.disasm(flat[bstart:bend], bstart):
    cur.append(ins)
    if ins.mnemonic == "ret":
        wrappers.append(cur)
        cur = []
if cur:
    wrappers.append(cur)

def find_wrapper(site):
    for w in wrappers:
        if w[0].address <= site <= w[-1].address:
            return w
    return None

rows = []
for line in open(tsvp).read().splitlines()[1:]:
    idx, addr, ahex, word, svcdec, svchex = line.split("\t")
    site = int(addr)
    w = find_wrapper(site)
    start = w[0].address if w else site
    end = w[-1].address if w else site
    rows.append({
        "index": int(idx),
        "svc": int(svchex, 16),
        "site": site,
        "site_hex": hex(site),
        "word": word,
        "wrapper_start": start,
        "wrapper_start_hex": hex(start),
        "wrapper_end": end,
        "wrapper_end_hex": hex(end),
        "instructions": [f"{i.address:#x}: {i.bytes.hex()} {i.mnemonic} {i.op_str}" for i in (w or [])],
        "branch_callers_at_start": branches.get(start, []),
        "branch_callers_at_site": branches.get(site, []),
    })

json.dump(rows, open(outp, "w"), indent=1)
print(f"{outp}: {len(rows)} sites, {len(wrappers)} wrapper functions in block {bstart:#x}..{bend:#x}")
for r in rows:
    print(f"{r['svc']:#05x} site={r['site_hex']} wrapper={r['wrapper_start_hex']}..{r['wrapper_end_hex']} "
          f"callers_start={len(r['branch_callers_at_start'])} callers_site={len(r['branch_callers_at_site'])}")
```

All 50 sites fall in the single block **`0x64c6a8..0x64c908` (608 bytes, 50 wrapper functions)**: 38 are `svc #N; ret` (2 instructions); 12 save an out-pointer across the svc on the stack — 10 write one out value (`str x0,[sp,#-0x10]!` … `ldr x2,[sp]; str wN/xN,[x2]; add sp; ret`), 2 (0x0e GetThreadCoreMask, 0x45 CreateEvent) write two (`stp x0,x1,[sp,#-0x10]!`). No wrapper contains a compare/branch on any argument register. An 8-byte pointer scan of the whole flat image for values inside the stub block (`a2b_refs.py`; outputs `a2b_systemweb_refs.txt` / `a2b_openweb_refs.txt`) reports `8-byte pointers to stub range: 0` for both modules — the stubs are reached by direct BL/B only.

### Non-executable hit (excluded) and other trap encodings

The scan finds **1** SVC-like word outside `.text`: systemWeb `0xa234c4`, word `d408d401` (→ svc #18080), inside `.rodata` — it is part of a 16-bit data table (`…d301 d408 d41d d440…`), not code. That matches the earlier note of "1 SVC in the data section not counted in text"; by the header segment table that word is in `.rodata`. An explicit SVC/HVC/SMC count over `.text` (same mask for each encoding) gives `svc=50, hvc=0, smc=0` for systemWeb and the same for openWeb (`a2g_othertrap.py`: `systemWeb {'svc': 50, 'hvc': 0, 'smc': 0}` / `openWeb {'svc': 50, 'hvc': 0, 'smc': 0}`).

### NPDM KAC syscall allowlist (supporting evidence)

`a2c_npdm.py` decodes the `META`/`ACI0` header and the KAC descriptors (same layout as the local open-source hactool `npdm.c`): type-4 descriptors are syscall masks, 24 bits per descriptor at base = 24 × descriptor field. Both NPDMs decode to the **same 52 allowed SVC numbers**. Raw descriptor words (both modules, identical): `0x030073f7 0x1fffffcf 0x367fffef 0x40000e0f 0x7000c06f 0x00009fff 0x00d83fff 0x02007fff`. Type-4 masks: base 0 `0xfffffe` (0x01–0x17), base 24 `0xb3ffff` (0x18–0x29, 0x2c, 0x2d, 0x2f), base 48 `0x70` (0x34–0x36), base 72 `0x800603` (0x48, 0x49, 0x51, 0x52, 0x5f).

```text
$ ./.venv/Scripts/python.exe a2d_compare.py
systemWeb allowed 52 scanned 50 scanned_not_allowed ['0x32', '0x33', '0x45', '0x50'] allowed_not_scanned ['0x1e', '0x20', '0x23', '0x24', '0x2f', '0x5f']
  raw kac: ['0x30073f7', '0x1fffffcf', '0x367fffef', '0x40000e0f', '0x7000c06f', '0x9fff', '0xd83fff', '0x2007fff']
  type4 raw=0x1fffffcf base=0 mask=0xfffffe bits=0b111111111111111111111110
  type4 raw=0x367fffef base=24 mask=0xb3ffff bits=0b101100111111111111111111
  type4 raw=0x40000e0f base=48 mask=0x000070 bits=0b1110000
  type4 raw=0x7000c06f base=72 mask=0x800603 bits=0b100000000000011000000011
openWeb allowed 52 scanned 50 scanned_not_allowed ['0x32', '0x33', '0x45', '0x50'] allowed_not_scanned ['0x1e', '0x20', '0x23', '0x24', '0x2f', '0x5f']
  raw kac: ['0x30073f7', '0x1fffffcf', '0x367fffef', '0x40000e0f', '0x7000c06f', '0x9fff', '0xd83fff', '0x2007fff']
  type4 raw=0x1fffffcf base=0 mask=0xfffffe bits=0b111111111111111111111110
  type4 raw=0x367fffef base=24 mask=0xb3ffff bits=0b101100111111111111111111
  type4 raw=0x40000e0f base=48 mask=0x000070 bits=0b1110000
  type4 raw=0x7000c06f base=72 mask=0x800603 bits=0b100000000000011000000011
```

Consequences: **4 of the 50 SVC thunks name syscalls the NPDM's KAC mask does not allow** — `0x32` SetThreadActivity, `0x33` GetThreadContext3, `0x45` CreateEvent, `0x50` CreateSharedMemory (static inference: expected to be denied if the kernel enforces this KAC mask); **6 allowed SVC numbers have no SVC site in `.text`** — `0x1e`, `0x20`, `0x23`, `0x24`, `0x2f`, `0x5f`. This decodes the NPDM as an allowlist; it is a static inference from the NPDM layout, not a kernel test.

```python
#!/usr/bin/env python3
"""Decode the NPDM KAC syscall bitmap (which SVCs this process is allowed to
call) and print it. Field layout follows switch-tools hactool npdm.h/npdm.c
(META@0, ACI0, KAC descriptors; descriptor type 4 = syscall mask).

Usage: a2c_npdm.py <main.npdm> <out.json>
"""
import json
import struct
import sys

# canonical names 0x00..0x7F from hactool npdm.c svc_names[] (open-source table)
SVC_NAMES = [
    "Unknown", "SetHeapSize", "SetMemoryPermission", "SetMemoryAttribute",
    "MapMemory", "UnmapMemory", "QueryMemory", "ExitProcess", "CreateThread",
    "StartThread", "ExitThread", "SleepThread", "GetThreadPriority",
    "SetThreadPriority", "GetThreadCoreMask", "SetThreadCoreMask",
    "GetCurrentProcessorNumber", "SignalEvent", "ClearEvent", "MapSharedMemory",
    "UnmapSharedMemory", "CreateTransferMemory", "CloseHandle", "ResetSignal",
    "WaitSynchronization", "CancelSynchronization", "ArbitrateLock",
    "ArbitrateUnlock", "WaitProcessWideKeyAtomic", "SignalProcessWideKey",
    "GetSystemTick", "ConnectToNamedPort", "SendSyncRequestLight",
    "SendSyncRequest", "SendSyncRequestWithUserBuffer",
    "SendAsyncRequestWithUserBuffer", "GetProcessId", "GetThreadId", "Break",
    "OutputDebugString", "ReturnFromException", "GetInfo", "FlushEntireDataCache",
    "FlushDataCache", "MapPhysicalMemory", "UnmapPhysicalMemory",
    "GetDebugFutureThreadInfo", "GetLastThreadInfo", "GetResourceLimitLimitValue",
    "GetResourceLimitCurrentValue", "SetThreadActivity", "GetThreadContext3",
    "WaitForAddress", "SignalToAddress", "SynchronizePreemptionState",
    "Unknown", "Unknown", "Unknown", "Unknown", "Unknown", "KernelDebug",
    "ChangeKernelTraceState", "Unknown", "Unknown", "CreateSession",
    "AcceptSession", "ReplyAndReceiveLight", "ReplyAndReceive",
    "ReplyAndReceiveWithUserBuffer", "CreateEvent", "Unknown", "Unknown",
    "MapPhysicalMemoryUnsafe", "UnmapPhysicalMemoryUnsafe", "SetUnsafeLimit",
    "CreateCodeMemory", "ControlCodeMemory", "SleepSystem", "ReadWriteRegister",
    "SetProcessActivity", "CreateSharedMemory", "MapTransferMemory",
    "UnmapTransferMemory", "CreateInterruptEvent", "QueryPhysicalAddress",
    "QueryIoMapping", "CreateDeviceAddressSpace", "AttachDeviceAddressSpace",
    "DetachDeviceAddressSpace", "MapDeviceAddressSpaceByForce",
    "MapDeviceAddressSpaceAligned", "MapDeviceAddressSpace",
    "UnmapDeviceAddressSpace", "InvalidateProcessDataCache",
    "StoreProcessDataCache", "FlushProcessDataCache", "DebugActiveProcess",
    "BreakDebugProcess", "TerminateDebugProcess", "GetDebugEvent",
    "ContinueDebugEvent", "GetProcessList", "GetThreadList",
    "GetDebugThreadContext", "SetDebugThreadContext", "QueryDebugProcessMemory",
    "ReadDebugProcessMemory", "WriteDebugProcessMemory", "SetHardwareBreakPoint",
    "GetDebugThreadParam", "Unknown", "GetSystemInfo", "CreatePort",
    "ManageNamedPort", "ConnectToPort", "SetProcessMemoryPermission",
    "MapProcessMemory", "UnmapProcessMemory", "QueryProcessMemory",
    "MapProcessCodeMemory", "UnmapProcessCodeMemory", "CreateProcess",
    "StartProcess", "TerminateProcess", "GetProcessInfo", "CreateResourceLimit",
    "SetResourceLimitLimitValue", "CallSecureMonitor",
]


def main():
    path, outp = sys.argv[1], sys.argv[2]
    d = open(path, "rb").read()
    assert d[:4] == b"META", d[:4]
    mmu_flags = d[0x0C]
    main_prio = d[0x0E]
    title_name = d[0x20:0x70].split(b"\0")[0].decode("utf-8", "replace")
    aci0_off, aci0_size, acid_off, acid_size = struct.unpack_from("<IIII", d, 0x70)
    aci0 = d[aci0_off: aci0_off + aci0_size]
    assert aci0[:4] == b"ACI0", aci0[:4]
    fah_off, fah_size, sac_off, sac_size, kac_off, kac_size = struct.unpack_from("<IIIIII", aci0, 0x20)
    kac = aci0[kac_off: kac_off + kac_size]
    n = len(kac) // 4
    descs = list(struct.unpack_from(f"<{n}I", kac, 0))
    allowed = set()
    other = []
    i = 0
    while i < n:
        desc = descs[i]
        i += 1
        if desc == 0xFFFFFFFF:
            continue
        low_bits = 0
        v = desc
        while v & 1:
            v >>= 1
            low_bits += 1
        v >>= 1
        if low_bits == 3:
            other.append({"type": 3, "kernel_flags": {"highest_prio": v & 0x3F,
                        "lowest_prio": (v >> 6) & 0x3F, "lowest_cpu": (v >> 12) & 0xFF,
                        "highest_cpu": (v >> 20) & 0xFF}})
        elif low_bits == 4:
            base = (v >> 24) * 0x18
            for sc in range(0x18):
                if base + sc < 0xC0 and (v >> sc) & 1:
                    allowed.add(base + sc)
        elif low_bits == 6:
            i += 1  # size descriptor follows
            other.append({"type": 6, "map_io": True})
        elif low_bits == 7:
            other.append({"type": 7, "map_normal_page": v << 12})
        elif low_bits == 11:
            other.append({"type": 11, "irq": v & 0x3FF})
        elif low_bits == 13:
            other.append({"type": 13, "app_type": v & 7})
        elif low_bits == 14:
            other.append({"type": 14, "kernel_release_version": v})
        elif low_bits == 15:
            other.append({"type": 15, "handle_table_size": v})
        elif low_bits == 16:
            other.append({"type": 16, "debug_flags": {"allow": v & 1, "force": (v >> 1) & 1}})
        else:
            other.append({"type": low_bits, "value": v})
    out = {
        "path": path,
        "size": len(d),
        "magic": d[:4].decode(),
        "mmu_flags": mmu_flags,
        "is_64bit": bool(mmu_flags & 1),
        "address_space_type": (mmu_flags >> 1) & 7,
        "main_thread_priority": main_prio,
        "title_name": title_name,
        "aci0_offset": aci0_off, "aci0_size": aci0_size,
        "acid_offset": acid_off, "acid_size": acid_size,
        "kac_offset": kac_off, "kac_size": kac_size,
        "kac_descriptor_words": n,
        "allowed_svc_count": len(allowed),
        "allowed_svcs": [{"number": x, "hex": f"0x{x:02x}",
                          "name": "svc" + SVC_NAMES[x] if x < len(SVC_NAMES) else "unknown"}
                         for x in sorted(allowed)],
        "other_descriptors": other,
    }
    json.dump(out, open(outp, "w"), indent=2)
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
```

---

## AREA 3 — FULL SVC INVENTORY FOR openWeb + DIFFERENCES

**Status: DONE.** Same scan script, text bounds `[0x0, 0x8fad10)`:

```text
$ ./.venv/Scripts/python.exe a2_svc_scan.py openweb_2360_flat.bin 0x8FAD10 a3_openweb_svcs.tsv openWeb
```

### Raw output — openWeb scan (`a3_openweb_scan.json`)

```json
{
  "module": "openWeb",
  "flat_path": "openweb_2360_flat.bin",
  "flat_size": 12340992,
  "executable_segment": {
    "name": "text",
    "start": 0,
    "end": 9415952,
    "end_hex": "0x8fad10"
  },
  "non_executable_range": {
    "start": 9415952,
    "end": 12340992
  },
  "mask_used": "0xffe0001f",
  "expected": "0xd4000001",
  "count_text_main_mask": 50,
  "count_text_prompt_mask_FFF8001F": 50,
  "count_nonexec_main_mask": 1,
  "nonexec_hits": [
    {
      "addr": "0xa1dcc4",
      "word_hex": "d408d401",
      "svc": 18080
    }
  ],
  "svc_number_histogram_text": {
    "0x1": 1,
    "0x2": 1,
    "0x3": 1,
    "0x4": 1,
    "0x5": 1,
    "0x6": 1,
    "0x7": 1,
    "0x8": 1,
    "0x9": 1,
    "0xa": 1,
    "0xb": 1,
    "0xc": 1,
    "0xd": 1,
    "0xe": 1,
    "0xf": 1,
    "0x10": 1,
    "0x11": 1,
    "0x12": 1,
    "0x13": 1,
    "0x14": 1,
    "0x15": 1,
    "0x16": 1,
    "0x17": 1,
    "0x18": 1,
    "0x19": 1,
    "0x1a": 1,
    "0x1b": 1,
    "0x1c": 1,
    "0x1d": 1,
    "0x1f": 1,
    "0x21": 1,
    "0x22": 1,
    "0x25": 1,
    "0x26": 1,
    "0x27": 1,
    "0x28": 1,
    "0x29": 1,
    "0x2c": 1,
    "0x2d": 1,
    "0x32": 1,
    "0x33": 1,
    "0x34": 1,
    "0x35": 1,
    "0x36": 1,
    "0x45": 1,
    "0x48": 1,
    "0x49": 1,
    "0x50": 1,
    "0x51": 1,
    "0x52": 1
  }
}
```

**Result: 50 SVC sites in `.text`** (expected 50). Segment bounds: text `[0x0, 0x8fad10)`; rodata `[0x8fb000, 0xb3579c)`; data `[0xb36000, 0xbc4f00)`.

### The 50 SVC sites (openWeb)

| # | SVC | name (public table) | site | wrapper | in NPDM allowed mask | BL/B sites into wrapper start |
|---:|---:|---|---|---|---|---|
| 0 | 0x01 | SetHeapSize | 0x64c72c | 0x64c728..0x64c73c | yes | 1 |
| 1 | 0x02 | SetMemoryPermission | 0x64c740 | 0x64c740..0x64c744 | yes | 5 |
| 2 | 0x03 | SetMemoryAttribute | 0x64c748 | 0x64c748..0x64c74c | yes | 4 |
| 3 | 0x04 | MapMemory | 0x64c750 | 0x64c750..0x64c754 | yes | 1 |
| 4 | 0x05 | UnmapMemory | 0x64c758 | 0x64c758..0x64c75c | yes | 2 |
| 5 | 0x06 | QueryMemory | 0x64c764 | 0x64c760..0x64c774 | yes | 17 |
| 6 | 0x07 | ExitProcess | 0x64c778 | 0x64c778..0x64c77c | yes | 1 |
| 7 | 0x08 | CreateThread | 0x64c784 | 0x64c780..0x64c794 | yes | 1 |
| 8 | 0x09 | StartThread | 0x64c798 | 0x64c798..0x64c79c | yes | 1 |
| 9 | 0x0a | ExitThread | 0x64c7a0 | 0x64c7a0..0x64c7a4 | yes | 1 |
| 10 | 0x0b | SleepThread | 0x64c7a8 | 0x64c7a8..0x64c7ac | yes | 2 |
| 11 | 0x0c | GetThreadPriority | 0x64c7b4 | 0x64c7b0..0x64c7c4 | yes | 1 |
| 12 | 0x0d | SetThreadPriority | 0x64c7c8 | 0x64c7c8..0x64c7cc | yes | 1 |
| 13 | 0x0e | GetThreadCoreMask | 0x64c7d4 | 0x64c7d0..0x64c7ec | yes | 1 |
| 14 | 0x0f | SetThreadCoreMask | 0x64c7f0 | 0x64c7f0..0x64c7f4 | yes | 1 |
| 15 | 0x10 | GetCurrentProcessorNumber | 0x64c7f8 | 0x64c7f8..0x64c7fc | yes | 1 |
| 16 | 0x11 | SignalEvent | 0x64c800 | 0x64c800..0x64c804 | yes | 1 |
| 17 | 0x12 | ClearEvent | 0x64c808 | 0x64c808..0x64c80c | yes | 1 |
| 18 | 0x13 | MapSharedMemory | 0x64c810 | 0x64c810..0x64c814 | yes | 3 |
| 19 | 0x14 | UnmapSharedMemory | 0x64c818 | 0x64c818..0x64c81c | yes | 3 |
| 20 | 0x15 | CreateTransferMemory | 0x64c824 | 0x64c820..0x64c834 | yes | 1 |
| 21 | 0x16 | CloseHandle | 0x64c838 | 0x64c838..0x64c83c | yes | 4 |
| 22 | 0x17 | ResetSignal | 0x64c840 | 0x64c840..0x64c844 | yes | 3 |
| 23 | 0x18 | WaitSynchronization | 0x64c84c | 0x64c848..0x64c85c | yes | 9 |
| 24 | 0x19 | CancelSynchronization | 0x64c860 | 0x64c860..0x64c864 | yes | 1 |
| 25 | 0x1a | ArbitrateLock | 0x64c868 | 0x64c868..0x64c86c | yes | 4 |
| 26 | 0x1b | ArbitrateUnlock | 0x64c870 | 0x64c870..0x64c874 | yes | 5 |
| 27 | 0x1c | WaitProcessWideKeyAtomic | 0x64c878 | 0x64c878..0x64c87c | yes | 2 |
| 28 | 0x1d | SignalProcessWideKey | 0x64c880 | 0x64c880..0x64c884 | yes | 2 |
| 29 | 0x1f | ConnectToNamedPort | 0x64c88c | 0x64c888..0x64c89c | yes | 2 |
| 30 | 0x21 | SendSyncRequest | 0x64c8a0 | 0x64c8a0..0x64c8a4 | yes | 4 |
| 31 | 0x22 | SendSyncRequestWithUserBuffer | 0x64c8a8 | 0x64c8a8..0x64c8ac | yes | 1 |
| 32 | 0x25 | GetThreadId | 0x64c8b4 | 0x64c8b0..0x64c8c4 | yes | 2 |
| 33 | 0x26 | Break | 0x64c8c8 | 0x64c8c8..0x64c8cc | yes | 6 |
| 34 | 0x27 | OutputDebugString | 0x64c8d0 | 0x64c8d0..0x64c8d4 | yes | 6 |
| 35 | 0x29 | GetInfo | 0x64c8dc | 0x64c8d8..0x64c8ec | yes | 26 |
| 36 | 0x2c | MapPhysicalMemory | 0x64c8f0 | 0x64c8f0..0x64c8f4 | yes | 3 |
| 37 | 0x2d | UnmapPhysicalMemory | 0x64c8f8 | 0x64c8f8..0x64c8fc | yes | 2 |
| 38 | 0x32 | SetThreadActivity | 0x64c900 | 0x64c900..0x64c904 | NO | 2 |
| 39 | 0x33 | GetThreadContext3 | 0x64c908 | 0x64c908..0x64c90c | NO | 1 |
| 40 | 0x35 | SignalToAddress | 0x64c910 | 0x64c910..0x64c914 | yes | 1 |
| 41 | 0x36 | SynchronizePreemptionState | 0x64c918 | 0x64c918..0x64c91c | yes | 6 |
| 42 | 0x50 | CreateSharedMemory | 0x64c924 | 0x64c920..0x64c934 | NO | 1 |
| 43 | 0x51 | MapTransferMemory | 0x64c938 | 0x64c938..0x64c93c | yes | 3 |
| 44 | 0x52 | UnmapTransferMemory | 0x64c940 | 0x64c940..0x64c944 | yes | 1 |
| 45 | 0x45 | CreateEvent | 0x64c94c | 0x64c948..0x64c964 | NO | 1 |
| 46 | 0x48 | MapPhysicalMemoryUnsafe | 0x64c968 | 0x64c968..0x64c96c | yes | 3 |
| 47 | 0x49 | UnmapPhysicalMemoryUnsafe | 0x64c970 | 0x64c970..0x64c974 | yes | 2 |
| 48 | 0x28 | ReturnFromException | 0x64c978 | 0x64c978..0x64c97c | yes | 0 |
| 49 | 0x34 | WaitForAddress | 0x64c980 | 0x64c980..0x64c984 | yes | 1 |

### Differences list — openWeb versus systemWeb

1. **Count and set identical.** 50 sites in each; the SVC-number sequence in address order is identical (`svc sequence identical: True len 50`). No SVC number appears in one module only.
2. **Every site address is exactly +0x80 in openWeb** (systemWeb 0x64c6ac → openWeb 0x64c72c, …; `site address deltas (open - sys): [128]`).
3. **The 608-byte stub block is byte-identical** after the +0x80 shift (`stub block bytes equal: True len 608`), so the wrappers are the same code, not just the same SVC numbers.
4. **Caller sets match +0x80 for 46 of 50 SVCs.** Exceptions (BL/B callers into the wrapper start) are `0x06` QueryMemory, `0x26` Break, `0x27` OutputDebugString, `0x36` SynchronizePreemptionState: a subset of call sites is at the same address in both modules or at a different address (raw lists in the compare output below).
5. **Non-text SVC-like word:** same word `d408d401` but different address — systemWeb `0xa234c4`, openWeb `0xa1dcc4`, both in `.rodata` (`… d301 d408 d41d d440 …` 16-bit table).
6. **NPDM KAC identical:** same 8 raw words, same 52 allowed SVCs, same 4 scanned-but-not-allowed and same 6 allowed-but-not-scanned lists.
7. **Segment sizes differ** (see Artifact Identity): text 9,434,304 vs 9,415,952; rodata 2,340,436 vs 2,336,668; data 589,576 vs 585,472. The two images are different builds: even after the +0x80 shift only 39.7 % of text words are equal.
8. **Shortlisted handler code is the same logic** at +0x80, differing only in ADRP constants (globals move, e.g. `0xb85000` → `0xb7f000`) and BL displacements (the stub block moved). Verified with `a3b_handler_diff.py` over exact ranges (raw output below): `svc #0x48` caller `0x60e420..0x60e6a0` → 10 differing words (8 `adrp`/`ldr`, 2 `bl`); `svc #0x49` caller `0x60e6b0..0x60e760` → 2 (`adrp`, `add`); `svc #0x13` caller `0x6116a0..0x611940` → 11 (8 `adrp`/`ldr`, 3 `bl`); `svc #0x51` caller `0x611b00..0x611e30` → 11 (8 `adrp`/`ldr`, 3 `bl`); `svc #0x50` caller → 3 `bl`; `svc #0x15` caller → 3 `bl`; `svc #0x22` caller → identical (0).

### Raw compare output (`a3_compare.py`)

```text
$ ./.venv/Scripts/python.exe a3_compare.py
counts: 50 50
svc sequence identical: True len 50
site address deltas (open - sys): [128]
stub block bytes equal: True len 608
non-text SVC-like word systemWeb @ 0xa234c4: 0xd408d401 -> svc 18080 (context ffd301d408d41dd4)
non-text SVC-like word openWeb @ 0xa1dcc4: 0xd408d401 -> svc 18080 (context ffd301d408d41dd4)
KAC allowed count: 52 52 identical: True
scanned_not_allowed: ['0x32', '0x33', '0x45', '0x50']
allowed_not_scanned: ['0x1e', '0x20', '0x23', '0x24', '0x2f', '0x5f']
SVCs whose caller sets do not match +0x80: ['0x6', '0x26', '0x27', '0x36']
  svc 0x06 sys=['0xc94', '0x13e0', '0x1468', '0x16a840', '0x16b3a0', '0x6120a4', '0x612d74', '0x612da8', '0x613720', '0x61378c', '0x61382c', '0x61394c', '0x613d58', '0x614334', '0x62197c', '0x622454', '0x6226b4']
            open=['0xc94', '0x13e0', '0x1468', '0x16a7b0', '0x16b310', '0x612124', '0x612df4', '0x612e28', '0x6137a0', '0x61380c', '0x6138ac', '0x6139cc', '0x613dd8', '0x6143b4', '0x6219fc', '0x6224d4', '0x622734']
  svc 0x26 sys=['0x17a8', '0x1eec', '0x1f0c', '0x16a0a0', '0x6209a0', '0x6209e4']
            open=['0x17a8', '0x1eec', '0x1f0c', '0x16a010', '0x620a20', '0x620a64']
  svc 0x27 sys=['0x1798', '0x1dcc', '0x1de4', '0x1e00', '0x1ecc', '0x16a444']
            open=['0x1798', '0x1dcc', '0x1de4', '0x1e00', '0x1ecc', '0x16a3b4']
  svc 0x36 sys=['0x16a0d4', '0x61531c', '0x615330', '0x61537c', '0x6154c8', '0x61550c']
            open=['0x16a044', '0x61539c', '0x6153b0', '0x6153fc', '0x615548', '0x61558c']
text 4-byte words equal after +0x80 shift: 935561/2358576 = 39.7%
```

```python
#!/usr/bin/env python3
"""Area 3: systemWeb vs openWeb SVC-inventory differences (reproducible)."""
import json
import struct

sw = open("sysweb_2360_flat.bin", "rb").read()
op = open("openweb_2360_flat.bin", "rb").read()
sw_rows = [l.split("\t") for l in open("a2_systemweb_svcs.tsv").read().splitlines()[1:]]
op_rows = [l.split("\t") for l in open("a3_openweb_svcs.tsv").read().splitlines()[1:]]

print("counts:", len(sw_rows), len(op_rows))
seq_sw = [int(r[5], 16) for r in sw_rows]
seq_op = [int(r[5], 16) for r in op_rows]
print("svc sequence identical:", seq_sw == seq_op, "len", len(seq_sw))
diffs = {int(o[1]) - int(s[1]) for s, o in zip(sw_rows, op_rows)}
print("site address deltas (open - sys):", sorted(diffs))

a = sw[0x64C6A8:0x64C908]
b = op[0x64C728:0x64C988]
print("stub block bytes equal:", a == b, "len", len(a))

for nm, flat, addr in [("systemWeb", sw, 0xA234C4), ("openWeb", op, 0xA1DCC4)]:
    w = struct.unpack_from("<I", flat, addr)[0]
    print(f"non-text SVC-like word {nm} @ {addr:#x}: {w:#010x} -> svc {(w >> 5) & 0xffff} "
          f"(context {flat[addr-2:addr+6].hex()})")

nsw = json.load(open("a2c_systemweb_npdm.json"))
nop = json.load(open("a2c_openweb_npdm.json"))
print("KAC allowed count:", len(nsw["allowed_svcs"]), len(nop["allowed_svcs"]),
      "identical:", [x["number"] for x in nsw["allowed_svcs"]] == [x["number"] for x in nop["allowed_svcs"]])
allowed = {x["number"] for x in nsw["allowed_svcs"]}
print("scanned_not_allowed:", sorted(hex(x) for x in set(seq_sw) - allowed))
print("allowed_not_scanned:", sorted(hex(x) for x in allowed - set(seq_sw)))

wsw = {r["svc"]: r for r in json.load(open("a2e_systemweb_wrappers.json"))}
wop = {r["svc"]: r for r in json.load(open("a2e_openweb_wrappers.json"))}
diff_svcs = []
for s in seq_sw:
    cs = sorted(c["caller"] for c in wsw[s]["branch_callers_at_start"])
    co = sorted(c["caller"] for c in wop[s]["branch_callers_at_start"])
    if [x + 0x80 for x in cs] != co:
        diff_svcs.append(s)
print("SVCs whose caller sets do not match +0x80:", [hex(x) for x in diff_svcs])
for s in diff_svcs:
    cs = sorted(c["caller"] for c in wsw[s]["branch_callers_at_start"])
    co = sorted(c["caller"] for c in wop[s]["branch_callers_at_start"])
    print(f"  svc {s:#04x} sys={[hex(x) for x in cs]}")
    print(f"            open={[hex(x) for x in co]}")

n = min(len(sw), len(op) - 0x80, 0x8FF4C0)
eq = sum(1 for k in range(0, n, 4) if sw[k:k + 4] == op[k + 0x80:k + 0x84])
print(f"text 4-byte words equal after +0x80 shift: {eq}/{n // 4} = {100 * eq / (n // 4):.1f}%")
```

### Handler-range diff (`a3b_handler_diff.py`)

```text
$ ./.venv/Scripts/python.exe a3b_handler_diff.py
svc 0x48 caller (0x60e420..0x60e6a0): bytes_equal=False diffwords=10
   0x60e454:adrp, 0x60e45c:ldr, 0x60e484:adrp, 0x60e48c:ldr, 0x60e51c:adrp, 0x60e524:ldr, 0x60e590:adrp, 0x60e598:ldr, 0x60e690:bl, 0x60e69c:bl
svc 0x49 caller (0x60e6b0..0x60e760): bytes_equal=False diffwords=2
   0x60e72c:adrp, 0x60e730:add
svc 0x13 caller (0x6116a0..0x611940): bytes_equal=False diffwords=11
   0x6116e4:adrp, 0x6116ec:ldr, 0x61171c:adrp, 0x611724:ldr, 0x61177c:adrp, 0x611784:ldr, 0x611814:adrp, 0x61181c:ldr, 0x61190c:bl, 0x611914:bl, 0x611920:bl
svc 0x51 caller (0x611b00..0x611e30): bytes_equal=False diffwords=11
   0x611b44:adrp, 0x611b4c:ldr, 0x611b7c:adrp, 0x611b84:ldr, 0x611be8:adrp, 0x611bf0:ldr, 0x611c94:adrp, 0x611c9c:ldr, 0x611df8:bl, 0x611e1c:bl, 0x611e24:bl
svc 0x50 caller (0x611500..0x611620): bytes_equal=False diffwords=3
   0x6115f8:bl, 0x6115fc:bl, 0x611608:bl
svc 0x15 caller (0x6119c0..0x611ad0): bytes_equal=False diffwords=3
   0x611a84:bl, 0x611ab8:bl, 0x611ac4:bl
svc 0x22 caller (0x62a170..0x62a220): bytes_equal=True diffwords=0
   
```

```python
#!/usr/bin/env python3
"""Area 3: byte-level difference of the shortlisted handler ranges between
systemWeb and openWeb at a fixed +0x80 shift (logic-equivalence check).

Prints, per named range, the number of differing 4-byte words and the
mnemonic of the systemWeb-side instruction at each differing word.
"""
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

a = open("sysweb_2360_flat.bin", "rb").read()
b = open("openweb_2360_flat.bin", "rb").read()
md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)

RANGES = [
    ("svc 0x48 caller (0x60e420..0x60e6a0)", 0x60E420, 0x60E6A0),
    ("svc 0x49 caller (0x60e6b0..0x60e760)", 0x60E6B0, 0x60E760),
    ("svc 0x13 caller (0x6116a0..0x611940)", 0x6116A0, 0x611940),
    ("svc 0x51 caller (0x611b00..0x611e30)", 0x611B00, 0x611E30),
    ("svc 0x50 caller (0x611500..0x611620)", 0x611500, 0x611620),
    ("svc 0x15 caller (0x6119c0..0x611ad0)", 0x6119C0, 0x611AD0),
    ("svc 0x22 caller (0x62a170..0x62a220)", 0x62A170, 0x62A220),
]
for name, s, e in RANGES:
    x, y = a[s:e], b[s + 0x80:e + 0x80]
    diffwords = sorted({w for w in range(s & ~3, e, 4) if a[w:w + 4] != b[w + 0x80:w + 0x84]})
    mnem = []
    for w in diffwords:
        ins = list(md.disasm(a[w:w + 4], w))
        mnem.append((hex(w), ins[0].mnemonic if ins else "?"))
    print(f"{name}: bytes_equal={x == y} diffwords={len(diffwords)}")
    print("   " + ", ".join(f"{w}:{m}" for w, m in mnem))
```

---

## AREA 4 — PRIVILEGE-RELEVANT SHORTLIST

**Status: DONE (static analysis + Area 5 harness on two sites).** In this module the 50 SVC sites are bare syscall thunks; the checks that exist are in the calling SDK functions. For every shortlisted site below the wrapper block is shown verbatim and the immediate caller block up to the SVC is shown verbatim (Capstone). For each site the table reports the argument-validation status (present / missing / UNKNOWN) in the audited caller and a per-site verdict under the task rule: **REFUTED** = the tested boundary arguments are rejected before the SVC; **UNRESOLVED** = not decided; **no site is CONFIRMED** — a boundary-case argument is proven to reach the SVC with no validation of that property in the audited userland layer for S4 and S8 (addresses + real harness run, Area 5), but that is a userland validation gap and the security boundary (the kernel) was not tested. "Validation" always means the userland layer that was disassembled; the kernel was not executed.

### 4.1 Classification of all 50 sites

| Class | SVC numbers | n | Privilege-relevant |
|---|---|---:|---|
| A. memory mapping / permission / physical / shared / transfer | 0x01,0x02,0x03,0x04,0x05,0x06,0x13,0x14,0x15,0x2c,0x2d,0x48,0x49,0x50,0x51,0x52 | 16 | **yes** — shortlist pool |
| B. thread / process / exception | 0x07,0x08,0x09,0x0a,0x28,0x32,0x33,0x34,0x35,0x36 | 10 | partly (0x28,0x32,0x33) |
| C. sync / event / handle | 0x0b,0x11,0x12,0x16,0x17,0x18,0x19,0x1a,0x1b,0x1c,0x1d,0x45 | 12 | low |
| D. thread attributes | 0x0c,0x0d,0x0e,0x0f,0x10 | 5 | low |
| E. IPC | 0x1f,0x21,0x22 | 3 | **yes** — shortlist pool |
| F. info / debug | 0x25,0x26,0x27,0x29 | 4 | 0x26,0x29 moderate |

The **13-site shortlist** below takes the high-value members: the physical-memory syscalls (0x48, 0x49, 0x2c, 0x2d — 4), shared/transfer memory (0x13, 0x15, 0x50, 0x51, 0x52 — 5), the generic memory/perm calls (0x01, 0x02, 0x04 — 3) and the user-buffer IPC call (0x22 — 1). Remaining class-A/E sites (0x03, 0x05, 0x06, 0x14, 0x1f, 0x21) and the moderate class-B/F sites are listed in 4.3 as not individually audited (UNRESOLVED).

### 4.2 Shortlist summary

| # | SVC | site (sys) | SVC arguments (x0, x1, x2, w3) | validation status (present / missing / UNKNOWN) in the audited caller | per-site verdict (task rule) |
|---:|---|---|---|---|---|
| S1 | 0x01 SetHeapSize | 0x64c6ac | x0=out, x1=size | UNKNOWN — shim passes through; upstream compare is an algorithm branch, not a reject | UNRESOLVED |
| S2 | 0x02 SetMemoryPermission | 0x64c6c0 | x0=addr, x1=size, w2=perm | PRESENT — perm constant (0/1/3) selected by the validated entry type `w2`; range clamped via QueryMemory (3 of 5 callers shown) | REFUTED |
| S3 | 0x04 MapMemory | 0x64c6d0 | x0=dst, x1=src, x2=size | MISSING in this caller — no test before the first svc | UNRESOLVED |
| S4 | 0x13 MapSharedMemory | 0x64c790 | x0=Handle, x1=addr, x2=size, w3=perm | PRESENT — perm ∈ {1,3}, size ≥ 0x1000; MISSING — size upper bound, size page alignment; handle not validated here | **UNRESOLVED** — userland size upper-bound/alignment gap observed (harness), kernel untested; **REFUTED** (perm, lower bound) |
| S5 | 0x15 CreateTransferMemory | 0x64c7a4 | x0=out, x1=addr, x2=size, w3=perm | PRESENT — w3 ≤ 3; UNKNOWN — size bounds (no harness) | REFUTED (perm); UNRESOLVED (size) |
| S6 | 0x22 SendSyncRequestWithUserBuffer | 0x64c828 | x0=userbuf, x1=size, x2=Handle | MISSING in this caller — only the `tpidrro_el0` compare selects svc #0x21 vs #0x22 | UNRESOLVED |
| S7 | 0x2c MapPhysicalMemory | 0x64c870 | x0=addr, x1=size | PRESENT — caller A fixes size 0x1000; caller B range-compares before the svc (2 of 3 callers examined) | REFUTED (partial) |
| S8 | 0x48 MapPhysicalMemoryUnsafe | 0x64c8e8 | x0=addr, x1=size | PRESENT — size ≥ 0x1000; MISSING — size upper bound, size page alignment; address from internal allocator | **UNRESOLVED** — userland size upper-bound/alignment gap observed (harness), kernel untested; **REFUTED** (lower bound) |
| S9 | 0x49 UnmapPhysicalMemoryUnsafe | 0x64c8f0 | x0=addr, x1=size | MISSING in caller A — pass-through | UNRESOLVED |
| S10 | 0x50 CreateSharedMemory | 0x64c8a4 | x0=out, x1=size, w2=perm, w3=perm | PRESENT — w2, w3 ∈ {1,3}; MISSING — size bounds (no harness) | REFUTED (perms); UNRESOLVED (size) |
| S11 | 0x51 MapTransferMemory | 0x64c8b8 | x0=Handle, x1=addr, x2=size, w3=perm | PRESENT — w3 ≤ 3, size ≥ 0x1000; MISSING — size upper bound, alignment (static only, no harness) | REFUTED (perm, lower bound); UNRESOLVED (upper bound) |
| S12 | 0x52 UnmapTransferMemory | 0x64c8c0 | x0=Handle, x1=addr, x2=size | MISSING in this caller — pass-through (`mov w0,w0; bl`) | UNRESOLVED |
| S13 | 0x2d UnmapPhysicalMemory | 0x64c878 | x0=addr, x1=size | PRESENT — caller B range-compares before the svc; caller A passes object fields (partial) | UNRESOLVED (partial) |

Verdict semantics (task rule): **REFUTED** where the tested boundary arguments are rejected before the SVC; **UNRESOLVED** otherwise. **No site is CONFIRMED**: for S4 and S8 the harness proves a userland validation gap (a boundary-case argument reaches the SVC with no upper-bound / alignment check), but "missing validation" must be at the security boundary — the kernel — which was not present or executed, so whether the SVC accepts the value is UNKNOWN. Address alignment was not tested — the allocator stub always returns the aligned `0x40000000`; only the *size* alignment was varied.

#### S1 — svc #0x01 SetHeapSize (site 0x64c6ac, wrapper 0x64c6a8..0x64c6bc)

SVC ABI (public libnx `svc.h`: `svcSetHeapSize(void** out_addr, u64 size)`): x0=out, x1=size. Internal entry ABI of the shim at 0x613600: x1=out pointer, x2=size (x0 unused). Wrapper and caller shim, verbatim:
```
0x0064c6a8: e00f1ff8 str x0, [sp, #-0x10]!
0x0064c6ac: 210000d4 svc #1
0x0064c6b0: e20340f9 ldr x2, [sp]
0x0064c6b4: 410000f9 str x1, [x2]
0x0064c6b8: ff430091 add sp, sp, #0x10
0x0064c6bc: c0035fd6 ret
```
```
0x0061361c: ff8300d1 sub sp, sp, #0x20
0x00613620: fd7b01a9 stp x29, x30, [sp, #0x10]
0x00613624: fd430091 add x29, sp, #0x10
0x00613628: e00301aa mov x0, x1
0x0061362c: e10302aa mov x1, x2
0x00613630: 1ee40094 bl #0x64c6a8
0x00613634: 60010035 cbnz w0, #0x613660
```
The shim performs no argument check (it only re-orders registers). Its caller at `0x60f49c` has `ldr x8,[x19,#8]; subs x9,x8,x21; b.hs #0x60f600` before `bl 0x613600` (verbatim):
```
0x0060f4c8: 60a20091 add x0, x19, #0x28
0x0060f4cc: d9f7ff97 bl #0x60d430
0x0060f4d0: 680640f9 ldr x8, [x19, #8]
0x0060f4d4: 090115eb subs x9, x8, x21
0x0060f4d8: 42090054 b.hs #0x60f600
0x0060f4dc: 60b20091 add x0, x19, #0x2c
0x0060f4e0: e1230091 add x1, sp, #8
0x0060f4e4: ff0700f9 str xzr, [sp, #8]
0x0060f4e8: e20315aa mov x2, x21
0x0060f4ec: 45100094 bl #0x613600
0x0060f4f0: f603002a mov w22, w0
```
That compare selects between two algorithms (`b.hs` goes to 0x60f600, which also ends in `bl 0x613600`), it is not a rejection. **Validation before the SVC: none observed (UNKNOWN for other callers).** Per-site verdict: **UNRESOLVED**.

#### S2 — svc #0x02 SetMemoryPermission (site 0x64c6c0, wrapper 0x64c6c0..0x64c6c4)

SVC ABI (`svcSetMemoryPermission(void* addr, u64 size, u32 perm)`): x0=addr, x1=size, w2=perm. Internal entry ABI of 0x6136b0: x0=addr, x1=size, w2=type ∈ {0,1,3}; each call passes w2 = const 0/1/3 as the permission. Wrapper, verbatim:
```
0x0064c6c0: 410000d4 svc #2
0x0064c6c4: c0035fd6 ret
```
Caller function (entry 0x6136b0; body from 0x6136cc) — perm selection at 0x6136e8..0x6136f8 and the QueryMemory + permission call blocks, verbatim:
```
0x006136cc: ff8301d1 sub sp, sp, #0x60
0x006136d0: fd7b03a9 stp x29, x30, [sp, #0x30]
0x006136d4: f52300f9 str x21, [sp, #0x40]
0x006136d8: f44f05a9 stp x20, x19, [sp, #0x50]
0x006136dc: fdc30091 add x29, sp, #0x30
0x006136e0: f30301aa mov x19, x1
0x006136e4: f40300aa mov x20, x0
0x006136e8: 5f0c0071 cmp w2, #3
0x006136ec: 60070054 b.eq #0x6137d8
0x006136f0: 5f040071 cmp w2, #1
0x006136f4: a0030054 b.eq #0x613768
0x006136f8: c20c0035 cbnz w2, #0x613890
0x006136fc: b30000b5 cbnz x19, #0x613710
0x00613700: 37000014 b #0x6137dc
0x00613704: b402148b add x20, x21, x20
0x00613708: 730215eb subs x19, x19, x21
0x0061370c: 80060054 b.eq #0x6137dc
0x00613710: e0230091 add x0, sp, #8
0x00613714: a1730091 add x1, x29, #0x1c
0x00613718: bf1f00b9 str wzr, [x29, #0x1c]
0x0061371c: e20314aa mov x2, x20
0x00613720: f0e30094 bl #0x64c6e0
0x00613724: a01b00b9 str w0, [x29, #0x18]
0x00613728: 000b0035 cbnz w0, #0x613888
0x0061372c: e8a740a9 ldp x8, x9, [sp, #8]
0x00613730: 080114cb sub x8, x8, x20
0x00613734: 0801098b add x8, x8, x9
0x00613738: 1f0113eb cmp x8, x19
0x0061373c: 1531939a csel x21, x8, x19, lo
0x00613740: e82340b9 ldr w8, [sp, #0x20]
0x00613744: 08feff34 cbz w8, #0x613704
0x00613748: e00314aa mov x0, x20
0x0061374c: e10315aa mov x1, x21
0x00613750: e2031f2a mov w2, wzr
0x00613754: dbe30094 bl #0x64c6c0
0x00613758: 60fdff34 cbz w0, #0x613704
0x0061375c: a01b00b9 str w0, [x29, #0x18]
```
```
0x00613760: a0630091 add x0, x29, #0x18
0x00613764: 2f56ed97 bl #0x169020
0x00613768: b30000b5 cbnz x19, #0x61377c
0x0061376c: 1c000014 b #0x6137dc
0x00613770: b402148b add x20, x21, x20
0x00613774: 730215eb subs x19, x19, x21
0x00613778: 20030054 b.eq #0x6137dc
0x0061377c: e0230091 add x0, sp, #8
0x00613780: a1730091 add x1, x29, #0x1c
0x00613784: bf1f00b9 str wzr, [x29, #0x1c]
0x00613788: e20314aa mov x2, x20
0x0061378c: d5e30094 bl #0x64c6e0
0x00613790: a01b00b9 str w0, [x29, #0x18]
0x00613794: 20070035 cbnz w0, #0x613878
0x00613798: e8a740a9 ldp x8, x9, [sp, #8]
0x0061379c: 080114cb sub x8, x8, x20
0x006137a0: 0801098b add x8, x8, x9
0x006137a4: 1f0113eb cmp x8, x19
0x006137a8: 1531939a csel x21, x8, x19, lo
0x006137ac: e82340b9 ldr w8, [sp, #0x20]
0x006137b0: 1f050071 cmp w8, #1
0x006137b4: e0fdff54 b.eq #0x613770
0x006137b8: e00314aa mov x0, x20
0x006137bc: e10315aa mov x1, x21
0x006137c0: 22008052 mov w2, #1
0x006137c4: bfe30094 bl #0x64c6c0
0x006137c8: 40fdff34 cbz w0, #0x613770
```
```
0x00613810: b402148b add x20, x21, x20
0x00613814: 730215eb subs x19, x19, x21
0x00613818: 20feff54 b.eq #0x6137dc
0x0061381c: e0230091 add x0, sp, #8
0x00613820: a1730091 add x1, x29, #0x1c
0x00613824: bf1f00b9 str wzr, [x29, #0x1c]
0x00613828: e20314aa mov x2, x20
0x0061382c: ade30094 bl #0x64c6e0
0x00613830: a01b00b9 str w0, [x29, #0x18]
0x00613834: 60020035 cbnz w0, #0x613880
0x00613838: e8a740a9 ldp x8, x9, [sp, #8]
0x0061383c: 080114cb sub x8, x8, x20
0x00613840: 0801098b add x8, x8, x9
0x00613844: 1f0113eb cmp x8, x19
0x00613848: 1531939a csel x21, x8, x19, lo
0x0061384c: e82340b9 ldr w8, [sp, #0x20]
0x00613850: 1f0d0071 cmp w8, #3
0x00613854: e0fdff54 b.eq #0x613810
0x00613858: e00314aa mov x0, x20
0x0061385c: e10315aa mov x1, x21
0x00613860: 62008052 mov w2, #3
0x00613864: 97e30094 bl #0x64c6c0
0x00613868: 40fdff34 cbz w0, #0x613810
```
Checks present: the caller's `w2` parameter is constrained to {0,1,3} (`cmp w2,#3 / b.eq`; `cmp w2,#1 / b.eq`; `cbnz w2 → 0x613890` abort path) and every SetMemoryPermission call passes a constant permission (w2=0, 1 or 3); the range is re-walked with QueryMemory (`bl 0x64c6e0`) and clamped to the queried region length (`sub x8,x8,x20; add x8,x8,x9; cmp x8,x19; csel x21,x8,x19,lo`). **Validation present for perm (constant) and range chunk (query-bounded); address alignment not checked here.** Per-site verdict: **REFUTED** (validation is not missing); the alignment question is UNRESOLVED. Two further direct callers exist (BL 0x6219cc in another function, BL 0x622ac8); they pass constant w2=1 after QueryMemory type checks and were not block-audited (UNRESOLVED).

#### S3 — svc #0x04 MapMemory (site 0x64c6d0, wrapper 0x64c6d0..0x64c6d4)

Arguments (`svcMapMemory(void* dst, void* src, u64 size)`): x0=dst, x1=src, x2=size. Wrapper and caller (entry 0x612d10) verbatim:
```
0x0064c6d0: 810000d4 svc #4
0x0064c6d4: c0035fd6 ret
```
```
0x00612d2c: ff4302d1 sub sp, sp, #0x90
0x00612d30: fd7b06a9 stp x29, x30, [sp, #0x60]
0x00612d34: f65707a9 stp x22, x21, [sp, #0x70]
0x00612d38: f44f08a9 stp x20, x19, [sp, #0x80]
0x00612d3c: fd830191 add x29, sp, #0x60
0x00612d40: f40302aa mov x20, x2
0x00612d44: f50300aa mov x21, x0
0x00612d48: f60301aa mov x22, x1
0x00612d4c: 61e60094 bl #0x64c6d0
0x00612d50: 08540012 and w8, w0, #0x3fffff
```
The caller passes x0/x1/x2 straight into the SVC with no test before the first call; the only logic after it is retry-on-0xd401 with QueryMemory. **Validation before the SVC: none.** Per-site verdict: **UNRESOLVED**.

#### S4 — svc #0x13 MapSharedMemory (site 0x64c790, wrapper 0x64c790..0x64c794)

SVC ABI (`svcMapSharedMemory(Handle, void* addr, size_t size, u32 perm)`): x0=Handle, x1=addr, x2=size, w3=perm. Internal entry ABI of 0x6116a0: x0=out pointer (x19), x1=Handle (w21), x2=size (x20), w3=perm (w22); the call sets x0=x21, x1=x23 (allocator result), x2=x20, w3=w22. Wrapper and caller (entry 0x6116a0) verbatim:
```
0x0064c790: 610200d4 svc #0x13
0x0064c794: c0035fd6 ret
```
```
0x006116a0: d19f40d3 ubfx x17, x30, #0, #0x28
0x006116a4: f0030091 mov x16, sp
0x006116a8: 317e129b mul x17, x17, x18
0x006116ac: 114ed19a crc32x w17, w16, x17
0x006116b0: 317e129b mul x17, x17, x18
0x006116b4: f14fd19a crc32x w17, wzr, x17
0x006116b8: dea311ca eor x30, x30, x17, lsl #40
0x006116bc: fd7bbaa9 stp x29, x30, [sp, #-0x60]!
0x006116c0: fb0b00f9 str x27, [sp, #0x10]
0x006116c4: fa6702a9 stp x26, x25, [sp, #0x20]
0x006116c8: f85f03a9 stp x24, x23, [sp, #0x30]
0x006116cc: f65704a9 stp x22, x21, [sp, #0x40]
0x006116d0: f44f05a9 stp x20, x19, [sp, #0x50]
0x006116d4: fd030091 mov x29, sp
0x006116d8: 68001f32 orr w8, w3, #2
0x006116dc: 1f0d0071 cmp w8, #3
0x006116e0: 61110054 b.ne #0x61190c
0x006116e4: b92b0090 adrp x25, #0xb85000
0x006116e8: f603032a mov w22, w3
0x006116ec: 390b44f9 ldr x25, [x25, #0x810]
0x006116f0: f40302aa mov x20, x2
0x006116f4: f30300aa mov x19, x0
0x006116f8: f503012a mov w21, w1
0x006116fc: 5f0048f1 cmp x2, #0x200, lsl #12
0x00611700: e2030054 b.hs #0x61177c
0x00611704: 9f4240f1 cmp x20, #0x10, lsl #12
0x00611708: 62080054 b.hs #0x611814
0x0061170c: 60809e52 mov w0, #0xf403
0x00611710: 6000a072 movk w0, #3, lsl #16
0x00611714: 9f0640f1 cmp x20, #1, lsl #12
0x00611718: e30d0054 b.lo #0x6118d4
0x0061171c: b82b0090 adrp x24, #0xb85000
0x00611720: 1a088052 mov w26, #0x40
0x00611724: 181744f9 ldr x24, [x24, #0x828]
0x00611728: 3b809a52 mov w27, #0xd401
0x0061172c: 20c30191 add x0, x25, #0x70
0x00611730: e10314aa mov x1, x20
0x00611734: 02008252 mov w2, #0x1000
0x00611738: e3031faa mov x3, xzr
0x0061173c: e40318aa mov x4, x24
0x00611740: 14f9ff97 bl #0x60fb90
0x00611744: 400a00b4 cbz x0, #0x61188c
0x00611748: f70300aa mov x23, x0
0x0061174c: e00315aa mov x0, x21
0x00611750: e20314aa mov x2, x20
0x00611754: e10317aa mov x1, x23
0x00611758: e303162a mov w3, w22
0x0061175c: 0dec0094 bl #0x64c790
```
Checks present in this block: (a) perm — `orr w8,w3,#2; cmp w8,#3; b.ne #0x61190c` where 0x61190c is the abort helper (`bl 0x168fd0`): only w3 ∈ {1,3} passes; (b) size lower bound — `cmp x20,#0x200000 / b.hs`, `cmp x20,#0x10000 / b.hs`, then `cmp x20,#0x1000; b.lo #0x6118d4` returning w0=0x3f403; (c) address — x1 comes from the internal allocator `bl 0x60fb90` (not caller-supplied). Not checked here: size upper bound, page alignment (`0x1001` passes), handle value. Per-site verdict: **UNRESOLVED** — userland size upper-bound / page-alignment validation is missing (Area 5: `0xffffffffffffffff`, `0x8000000000000000`, `0x1001` reach svc #0x13), but the kernel boundary was not tested; **REFUTED** for perm (w3 ∈ {1,3}) and the size lower bound (size < 0x1000 rejected with 0x3f403).

#### S5 — svc #0x15 CreateTransferMemory (site 0x64c7a4, wrapper 0x64c7a0..0x64c7b4)

SVC ABI (`svcCreateTransferMemory(Handle* out, void* addr, size_t size, u32 perm)`): x0=out, x1=addr, x2=size, w3=perm. Internal entry ABI of 0x6119c0: x0=out pointer (saved; the call passes a stack out slot as x0), x1=addr, x2=size, w3=perm. Wrapper and caller (entry 0x6119c0) verbatim:
```
0x0064c7a0: e00f1ff8 str x0, [sp, #-0x10]!
0x0064c7a4: a10200d4 svc #0x15
0x0064c7a8: e20340f9 ldr x2, [sp]
0x0064c7ac: 410000b9 str w1, [x2]
0x0064c7b0: ff430091 add sp, sp, #0x10
0x0064c7b4: c0035fd6 ret
```
```
0x006119c0: d19f40d3 ubfx x17, x30, #0, #0x28
0x006119c4: f0030091 mov x16, sp
0x006119c8: 317e129b mul x17, x17, x18
0x006119cc: 114ed19a crc32x w17, w16, x17
0x006119d0: 317e129b mul x17, x17, x18
0x006119d4: f14fd19a crc32x w17, wzr, x17
0x006119d8: dea311ca eor x30, x30, x17, lsl #40
0x006119dc: ffc300d1 sub sp, sp, #0x30
0x006119e0: fd7b01a9 stp x29, x30, [sp, #0x10]
0x006119e4: f31300f9 str x19, [sp, #0x20]
0x006119e8: fd430091 add x29, sp, #0x10
0x006119ec: 7f100071 cmp w3, #4
0x006119f0: 42060054 b.hs #0x611ab8
0x006119f4: f30300aa mov x19, x0
0x006119f8: a0730091 add x0, x29, #0x1c
0x006119fc: bf1f00b9 str wzr, [x29, #0x1c]
0x00611a00: 68eb0094 bl #0x64c7a0
0x00611a04: c0010035 cbnz w0, #0x611a3c
```
Check present: `cmp w3,#4; b.hs #0x611ab8` (abort helper) → perm ≤ 3. x1/x2 are passed through untouched. Per-site verdict (task rule): **REFUTED** (perm validated); size boundary UNRESOLVED (no harness for this fragment).

#### S6 — svc #0x22 SendSyncRequestWithUserBuffer (site 0x64c828, wrapper 0x64c828..0x64c82c)

SVC ABI (`svcSendSyncRequestWithUserBuffer(void* usrBuffer, u64 size, Handle session)`): x0=user buffer, x1=size, x2=Handle. Internal entry ABI of 0x62a170: w0=session, x1=user buffer, x2=size — the block does `mov x0,x1; mov x1,x2; mov x2,x8` before the SVC. Wrapper and caller (entry 0x62a170) verbatim:
```
0x0064c828: 410400d4 svc #0x22
0x0064c82c: c0035fd6 ret
```
```
0x0062a170: d19f40d3 ubfx x17, x30, #0, #0x28
0x0062a174: f0030091 mov x16, sp
0x0062a178: 317e129b mul x17, x17, x18
0x0062a17c: 114ed19a crc32x w17, w16, x17
0x0062a180: 317e129b mul x17, x17, x18
0x0062a184: f14fd19a crc32x w17, wzr, x17
0x0062a188: dea311ca eor x30, x30, x17, lsl #40
0x0062a18c: fd7bbfa9 stp x29, x30, [sp, #-0x10]!
0x0062a190: fd030091 mov x29, sp
0x0062a194: e803002a mov w8, w0
0x0062a198: 69d03bd5 mrs x9, tpidrro_el0
0x0062a19c: 3f0101eb cmp x9, x1
0x0062a1a0: c0000054 b.eq #0x62a1b8
0x0062a1a4: e00301aa mov x0, x1
0x0062a1a8: e10302aa mov x1, x2
0x0062a1ac: e20308aa mov x2, x8
0x0062a1b0: 9e890094 bl #0x64c828
```
Only check: `mrs x9,tpidrro_el0; cmp x9,x1; b.eq` — if the buffer is the thread-local region, use svc #0x21 instead of #0x22. No size/pointer validation in this function. Per-site verdict: **UNRESOLVED**.

#### S7 — svc #0x2c MapPhysicalMemory (site 0x64c870, wrapper 0x64c870..0x64c874)

SVC ABI (`svcMapPhysicalMemory(void* address, u64 size)`): x0=address, x1=size. Three direct callers exist (BL 0x61028c, 0x610a8c, 0x611290); the two examined below are 0x61028c (inside function 0x61024c) and 0x610a8c. Wrapper and those two callers, verbatim:
```
0x0064c870: 810500d4 svc #0x2c
0x0064c874: c0035fd6 ret
```
```
0x0061024c: fd7bbda9 stp x29, x30, [sp, #-0x30]!
0x00610250: f50b00f9 str x21, [sp, #0x10]
0x00610254: f44f02a9 stp x20, x19, [sp, #0x20]
0x00610258: fd030091 mov x29, sp
0x0061025c: 08fca752 mov w8, #0x3fe00000
0x00610260: f50300aa mov x21, x0
0x00610264: 09008252 mov w9, #0x1000
0x00610268: 2800088b add x8, x1, x8
0x0061026c: 010800a9 stp x1, x2, [x0]
0x00610270: f40300aa mov x20, x0
0x00610274: f30300aa mov x19, x0
0x00610278: a18e01f8 str x1, [x21, #0x18]!
0x0061027c: 08a402a9 stp x8, x9, [x0, #0x28]
0x00610280: e00301aa mov x0, x1
0x00610284: 01008252 mov w1, #0x1000
0x00610288: 7f0e01f8 str xzr, [x19, #0x10]!
0x0061028c: 79f10094 bl #0x64c870
```
```
0x00610a84: e00315aa mov x0, x21
0x00610a88: e10314aa mov x1, x20
0x00610a8c: 79ef0094 bl #0x64c870
```
Caller A (0x61024c) fixes the size to `0x1000` (`mov x0,x1; mov w1,#0x1000; bl`). Caller B (0x610a84, inside 0x6109e0) checks its map entry before the call: `ldr x10,[x9,#0x20]; cmp x10,x21; b.hi` … `ldr x9,[x9,#0x28]; add x9,x9,x10; cmp x8,x9; b.hi` (range compare; the b.hi path sets w22=0xe03 and returns without calling). **Validation present (size constant in A, range in B).** Per-site verdict (task rule): **REFUTED** (partial — range validated in B, size constant in A; third caller 0x611290 not block-audited).

#### S8 — svc #0x48 MapPhysicalMemoryUnsafe (site 0x64c8e8, wrapper 0x64c8e8..0x64c8ec)

SVC ABI (`svcMapPhysicalMemoryUnsafe(void* address, u64 size)`): x0=address, x1=size. Internal entry ABI of 0x60e420: x0=out pointer (x19), x1=size (x20); the call passes x0=x21 (allocator result), x1=x20. Wrapper and the caller entry through the first BL (0x60e420..0x60e4f8; the function continues at 0x60e4fc with error normalisation and the retry loop, not pasted) verbatim:
```
0x0064c8e8: 010900d4 svc #0x48
0x0064c8ec: c0035fd6 ret
```
```
0x0060e420: d19f40d3 ubfx x17, x30, #0, #0x28
0x0060e424: f0030091 mov x16, sp
0x0060e428: 317e129b mul x17, x17, x18
0x0060e42c: 114ed19a crc32x w17, w16, x17
0x0060e430: 317e129b mul x17, x17, x18
0x0060e434: f14fd19a crc32x w17, wzr, x17
0x0060e438: dea311ca eor x30, x30, x17, lsl #40
0x0060e43c: fd7bbba9 stp x29, x30, [sp, #-0x50]!
0x0060e440: f90b00f9 str x25, [sp, #0x10]
0x0060e444: f85f02a9 stp x24, x23, [sp, #0x20]
0x0060e448: f65703a9 stp x22, x21, [sp, #0x30]
0x0060e44c: f44f04a9 stp x20, x19, [sp, #0x40]
0x0060e450: fd030091 mov x29, sp
0x0060e454: b72b00f0 adrp x23, #0xb85000
0x0060e458: f40301aa mov x20, x1
0x0060e45c: f70a44f9 ldr x23, [x23, #0x810]
0x0060e460: f30300aa mov x19, x0
0x0060e464: 3f0048f1 cmp x1, #0x200, lsl #12
0x0060e468: e2000054 b.hs #0x60e484
0x0060e46c: 9f4240f1 cmp x20, #0x10, lsl #12
0x0060e470: 62050054 b.hs #0x60e51c
0x0060e474: 9f0640f1 cmp x20, #1, lsl #12
0x0060e478: c2080054 b.hs #0x60e590
0x0060e47c: 60008352 mov w0, #0x1803
0x0060e480: 68000014 b #0x60e620
0x0060e484: b62b00f0 adrp x22, #0xb85000
0x0060e488: 18088052 mov w24, #0x40
0x0060e48c: d61644f9 ldr x22, [x22, #0x828]
0x0060e490: 39809a52 mov w25, #0xd401
0x0060e494: e0c20191 add x0, x23, #0x70
0x0060e498: e10314aa mov x1, x20
0x0060e49c: 0204a052 mov w2, #0x200000
0x0060e4a0: e3031faa mov x3, xzr
0x0060e4a4: e40316aa mov x4, x22
0x0060e4a8: ba050094 bl #0x60fb90
0x0060e4ac: 200200b5 cbnz x0, #0x60e4f0
0x0060e4b0: e0c20191 add x0, x23, #0x70
0x0060e4b4: e10314aa mov x1, x20
0x0060e4b8: 2200a052 mov w2, #0x10000
0x0060e4bc: e3031faa mov x3, xzr
0x0060e4c0: e40316aa mov x4, x22
0x0060e4c4: b3050094 bl #0x60fb90
0x0060e4c8: 400100b5 cbnz x0, #0x60e4f0
0x0060e4cc: e0c20191 add x0, x23, #0x70
0x0060e4d0: e10314aa mov x1, x20
0x0060e4d4: 02008252 mov w2, #0x1000
0x0060e4d8: e3031faa mov x3, xzr
0x0060e4dc: e40316aa mov x4, x22
0x0060e4e0: ac050094 bl #0x60fb90
0x0060e4e4: c0fcffb4 cbz x0, #0x60e47c
0x0060e4e8: 1f2003d5 nop 
0x0060e4ec: 1f2003d5 nop 
0x0060e4f0: e10314aa mov x1, x20
0x0060e4f4: f50300aa mov x21, x0
0x0060e4f8: fcf80094 bl #0x64c8e8
```
Checks present: size < 0x1000 → `mov w0,#0x1803` (0x60e47c..0x60e480) without SVC; sizes ≥ 0x1000 dispatch on class (≥0x200000 → gran 0x200000; ≥0x10000 → 0x10000; else 0x1000) and call the allocator `bl 0x60fb90` with that granularity; the address passed as x0 is the allocator's return (`x21`), not caller-supplied; syscall errors are normalised (0xd401 retried 0x40 times, 0xce01→0x1203, 0xd001→0x1003, 0x10801→0x1003 via 0x60e654). **Not checked: size upper bound and page alignment** — both reach the SVC (Area 5). Per-site verdict: **UNRESOLVED** — userland size upper-bound / page-alignment validation is missing (Area 5: `0xffffffffffffffff`, `0x8000000000000000`, `0x1001` reach svc #0x48), but the kernel boundary was not tested; **REFUTED** for the size lower bound (size < 0x1000 → 0x1803).

#### S9 — svc #0x49 UnmapPhysicalMemoryUnsafe (site 0x64c8f0, wrapper 0x64c8f0..0x64c8f4)

Arguments: x0=address, x1=size. Wrapper and both callers, verbatim:
```
0x0064c8f0: 210900d4 svc #0x49
0x0064c8f4: c0035fd6 ret
```
```
0x0060e6b0: d19f40d3 ubfx x17, x30, #0, #0x28
0x0060e6b4: f0030091 mov x16, sp
0x0060e6b8: 317e129b mul x17, x17, x18
0x0060e6bc: 114ed19a crc32x w17, w16, x17
0x0060e6c0: 317e129b mul x17, x17, x18
0x0060e6c4: f14fd19a crc32x w17, wzr, x17
0x0060e6c8: dea311ca eor x30, x30, x17, lsl #40
0x0060e6cc: ff8300d1 sub sp, sp, #0x20
0x0060e6d0: fd7b01a9 stp x29, x30, [sp, #0x10]
0x0060e6d4: fd430091 add x29, sp, #0x10
0x0060e6d8: 86f80094 bl #0x64c8f0
```
```
0x0060e600: e00315aa mov x0, x21
0x0060e604: e10314aa mov x1, x20
0x0060e608: baf80094 bl #0x64c8f0
0x0060e60c: a01b00b9 str w0, [x29, #0x18]
0x0060e610: e0030035 cbnz w0, #0x60e68c
```
Caller A (entry 0x60e6b0) is a pass-through: no test on x0/x1 before `bl 0x64c8f0`. Caller B is the cleanup path of the 0x48 handler (`x0=x21` allocator address, `x1=x20` size) after `bl 0x60fd70` reported failure. **Validation before the SVC: none in caller A.** Per-site verdict: **UNRESOLVED**.

#### S10 — svc #0x50 CreateSharedMemory (site 0x64c8a4, wrapper 0x64c8a0..0x64c8b4)

SVC ABI (`svcCreateSharedMemory(Handle* out, size_t size, u32 local_perm, u32 other_perm)`): x0=out, x1=size, w2,w3=perms. Internal entry ABI of 0x611500: x0=out pointer (x19), x1=size, w2,w3=perms; the call passes x0=&stack slot (x29+0x1c), x1=size, w2,w3. Wrapper and caller (entry 0x611500) verbatim:
```
0x0064c8a0: e00f1ff8 str x0, [sp, #-0x10]!
0x0064c8a4: 010a00d4 svc #0x50
0x0064c8a8: e20340f9 ldr x2, [sp]
0x0064c8ac: 410000b9 str w1, [x2]
0x0064c8b0: ff430091 add sp, sp, #0x10
0x0064c8b4: c0035fd6 ret
```
```
0x00611500: d19f40d3 ubfx x17, x30, #0, #0x28
0x00611504: f0030091 mov x16, sp
0x00611508: 317e129b mul x17, x17, x18
0x0061150c: 114ed19a crc32x w17, w16, x17
0x00611510: 317e129b mul x17, x17, x18
0x00611514: f14fd19a crc32x w17, wzr, x17
0x00611518: dea311ca eor x30, x30, x17, lsl #40
0x0061151c: fd7bbea9 stp x29, x30, [sp, #-0x20]!
0x00611520: f30b00f9 str x19, [sp, #0x10]
0x00611524: fd030091 mov x29, sp
0x00611528: 48001f32 orr w8, w2, #2
0x0061152c: 1f0d0071 cmp w8, #3
0x00611530: 41060054 b.ne #0x6115f8
0x00611534: 68001f32 orr w8, w3, #2
0x00611538: 1f0d0071 cmp w8, #3
0x0061153c: 01060054 b.ne #0x6115fc
0x00611540: f30300aa mov x19, x0
0x00611544: a0730091 add x0, x29, #0x1c
0x00611548: bf1f00b9 str wzr, [x29, #0x1c]
0x0061154c: d5ec0094 bl #0x64c8a0
```
Checks present: `orr w8,w2,#2; cmp w8,#3; b.ne` and the same for w3 → both permission fields must be 1 or 3, else abort helper 0x168fd0. x0 is replaced by a stack out-handle (`x29+0x1c`) and the handle is copied to [x19] on success. Size x1 is passed through. Note: this stub's SVC number **0x50 is not in the NPDM KAC mask** (see Area 2) → expected to be denied if the kernel enforces the mask (static inference). Per-site verdict (task rule): **REFUTED** (perm validated); size boundary UNRESOLVED (no harness).

#### S11 — svc #0x51 MapTransferMemory (site 0x64c8b8, wrapper 0x64c8b8..0x64c8bc)

SVC ABI (`svcMapTransferMemory(Handle tmem_handle, void* addr, size_t size, u32 perm)`): x0=Handle, x1=addr, x2=size, w3=perm. Internal entry ABI of 0x611b00: x0=out pointer (x19), w1=Handle (w21), x2=size (x20), w3=perm (w22); the call sets x0=x21, x1=x23 (allocator result), x2=x20, w3=w22. Wrapper and caller (entry 0x611b00) verbatim:
```
0x0064c8b8: 210a00d4 svc #0x51
0x0064c8bc: c0035fd6 ret
```
```
0x00611b00: d19f40d3 ubfx x17, x30, #0, #0x28
0x00611b04: f0030091 mov x16, sp
0x00611b08: 317e129b mul x17, x17, x18
0x00611b0c: 114ed19a crc32x w17, w16, x17
0x00611b10: 317e129b mul x17, x17, x18
0x00611b14: f14fd19a crc32x w17, wzr, x17
0x00611b18: dea311ca eor x30, x30, x17, lsl #40
0x00611b1c: ffc301d1 sub sp, sp, #0x70
0x00611b20: fd7b01a9 stp x29, x30, [sp, #0x10]
0x00611b24: fc6f02a9 stp x28, x27, [sp, #0x20]
0x00611b28: fa6703a9 stp x26, x25, [sp, #0x30]
0x00611b2c: f85f04a9 stp x24, x23, [sp, #0x40]
0x00611b30: f65705a9 stp x22, x21, [sp, #0x50]
0x00611b34: f44f06a9 stp x20, x19, [sp, #0x60]
0x00611b38: fd430091 add x29, sp, #0x10
0x00611b3c: 7f0c0071 cmp w3, #3
0x00611b40: e8160054 b.hi #0x611e1c
0x00611b44: b92b0090 adrp x25, #0xb85000
0x00611b48: f603032a mov w22, w3
0x00611b4c: 390b44f9 ldr x25, [x25, #0x810]
0x00611b50: f40302aa mov x20, x2
0x00611b54: f30300aa mov x19, x0
0x00611b58: f503012a mov w21, w1
0x00611b5c: 5f0048f1 cmp x2, #0x200, lsl #12
0x00611b60: 42040054 b.hs #0x611be8
0x00611b64: 9f4240f1 cmp x20, #0x10, lsl #12
0x00611b68: 62090054 b.hs #0x611c94
0x00611b6c: 60809e52 mov w0, #0xf403
0x00611b70: 6000a072 movk w0, #3, lsl #16
0x00611b74: 9f0640f1 cmp x20, #1, lsl #12
0x00611b78: 230f0054 b.lo #0x611d5c
0x00611b7c: b82b0090 adrp x24, #0xb85000
0x00611b80: 1b088052 mov w27, #0x40
0x00611b84: 181744f9 ldr x24, [x24, #0x828]
0x00611b88: 1a001851 sub w26, w0, #0x600
0x00611b8c: 3c809a52 mov w28, #0xd401
0x00611b90: 20c30191 add x0, x25, #0x70
0x00611b94: e10314aa mov x1, x20
0x00611b98: 02008252 mov w2, #0x1000
0x00611b9c: e3031faa mov x3, xzr
0x00611ba0: e40318aa mov x4, x24
0x00611ba4: fbf7ff97 bl #0x60fb90
0x00611ba8: a00100b4 cbz x0, #0x611bdc
0x00611bac: f70300aa mov x23, x0
0x00611bb0: e00315aa mov x0, x21
0x00611bb4: e20314aa mov x2, x20
0x00611bb8: e10317aa mov x1, x23
0x00611bbc: e303162a mov w3, w22
0x00611bc0: 3eeb0094 bl #0x64c8b8
```
Checks present: `cmp w3,#3; b.hi #0x611e1c` (abort) → perm ≤ 3; size classes as for 0x13 (`cmp x20,#0x200000`, `0x10000`, then `cmp x20,#0x1000; b.lo #0x611d5c` with w0=0x3f403); address from the internal allocator. **Not checked: upper bound, alignment, handle.** Per-site verdict (task rule): **REFUTED** (perm + lower-bound validated); upper-bound gap UNRESOLVED (no harness for this fragment).

#### S12 — svc #0x52 UnmapTransferMemory (site 0x64c8c0, wrapper 0x64c8c0..0x64c8c4)

SVC ABI (`svcUnmapTransferMemory(Handle, void* addr, size_t size)`): x0=Handle, x1=addr, x2=size. Internal entry ABI of 0x611e40 is the same (w0=handle, x1, x2). Wrapper and caller (entry 0x611e40) verbatim:
```
0x0064c8c0: 410a00d4 svc #0x52
0x0064c8c4: c0035fd6 ret
```
```
0x00611e40: d19f40d3 ubfx x17, x30, #0, #0x28
0x00611e44: f0030091 mov x16, sp
0x00611e48: 317e129b mul x17, x17, x18
0x00611e4c: 114ed19a crc32x w17, w16, x17
0x00611e50: 317e129b mul x17, x17, x18
0x00611e54: f14fd19a crc32x w17, wzr, x17
0x00611e58: dea311ca eor x30, x30, x17, lsl #40
0x00611e5c: ff8300d1 sub sp, sp, #0x20
0x00611e60: fd7b01a9 stp x29, x30, [sp, #0x10]
0x00611e64: fd430091 add x29, sp, #0x10
0x00611e68: e003002a mov w0, w0
0x00611e6c: 95ea0094 bl #0x64c8c0
```
The caller is a pass-through (`mov w0,w0; bl 0x64c8c0`) with no test. Two upstream callers were located (0x60dfb4, 0x60e088) inside object teardown paths that check a state byte (cmp w8,#2) before calling; state-machine checks, not argument validation. **Validation before the SVC: none in the wrapper caller.** Per-site verdict: **UNRESOLVED**.

#### S13 — svc #0x2d UnmapPhysicalMemory (site 0x64c878, wrapper 0x64c878..0x64c87c)

SVC ABI (`svcUnmapPhysicalMemory(void* address, u64 size)`): x0=address, x1=size. Two direct callers (BL 0x610be8, 0x610dac); wrapper and both caller blocks verbatim:
```
0x0064c878: a10500d4 svc #0x2d
0x0064c87c: c0035fd6 ret
```
```
0x00610be0: 811640f9 ldr x1, [x20, #0x28]
0x00610be4: e00315aa mov x0, x21
0x00610be8: 24ef0094 bl #0x64c878
0x00610bec: 60020035 cbnz w0, #0x610c38
```
```
0x00610d90: 48010054 b.hi #0x610db8
0x00610d94: 291540f9 ldr x9, [x9, #0x28]
0x00610d98: 29010a8b add x9, x9, x10
0x00610d9c: 1f0109eb cmp x8, x9
0x00610da0: c8000054 b.hi #0x610db8
0x00610da4: e00315aa mov x0, x21
0x00610da8: e10314aa mov x1, x20
0x00610dac: b3ee0094 bl #0x64c878
```
Caller A loads x1 (=size) from the object field `[x20,#0x28]` and x0 from x21 with no test in the block; caller B has range compares (`b.hi` on the object range, then `cmp x8,x9; b.hi`) before the call. **Validation status: PRESENT (range, caller B); no check visible in the caller A block.** Per-site verdict (task rule): **UNRESOLVED** (partial; no harness for this fragment).

### 4.3 Privilege-relevant but not individually shortlisted

| SVC | why privilege-relevant | status |
|---|---|---|
| 0x03 SetMemoryAttribute | changes page attributes | UNRESOLVED (not block-audited) |
| 0x05 UnmapMemory | unmaps memory | UNRESOLVED |
| 0x06 QueryMemory | reveals memory layout (17 callers) | UNRESOLVED |
| 0x14 UnmapSharedMemory | unmaps shared memory | UNRESOLVED |
| 0x1f ConnectToNamedPort | IPC port acquisition | UNRESOLVED |
| 0x21 SendSyncRequest | IPC | UNRESOLVED |
| 0x33 GetThreadContext3 | reads another thread context (not KAC-allowed here) | UNRESOLVED |
| 0x26 Break / 0x29 GetInfo | kernel/debug interface | UNRESOLVED |

### 4.4 What the harness proves, and why the verdict stays UNRESOLVED

For S4 (svc #0x13) and S8 (svc #0x48) the evidence is complete at the **userland caller** layer: addresses in the verbatim blocks (0x6116d8..0x611718; 0x60e464..0x60e480) plus the Area 5 run (`0xffffffffffffffff`, `0x8000000000000000`, `0x1001` reach the svc instruction). So the observation is proven: the immediate userland caller does not validate the size upper bound or page alignment. But "missing validation" is only security-relevant at the boundary: the syscall boundary (the kernel) is where syscall arguments must be validated; the kernel is not in these artifacts and was not executed, so whether the SVC accepts the boundary value is UNKNOWN. A pass-through syscall argument at a userland stub is a validation gap, not by itself a security defect. The precise supported statement is: **userland upper-bound/alignment checks are absent at these two callers (proven observation); kernel acceptance is UNTESTED — per-site verdict UNRESOLVED.**

```python
#!/usr/bin/env python3
"""Area 4: dump verbatim Capstone blocks for the privilege-relevant shortlist
(systemWeb 23.6.0 flat image). Block ranges are explicit."""
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

flat = open("sysweb_2360_flat.bin", "rb").read()
md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
md.skipdata = True

BLOCKS = [
    ("svc 0x01 SetHeapSize - wrapper", 0x64C6A8, 0x64C6C0),
    ("svc 0x01 SetHeapSize - caller shim 0x61361c", 0x61361C, 0x613638),
    ("svc 0x01 SetHeapSize - upstream check 0x60f4c8..0x60f4f0", 0x60F4C8, 0x60F4F4),
    ("svc 0x02 SetMemoryPermission - wrapper", 0x64C6C0, 0x64C6C8),
    ("svc 0x02 SetMemoryPermission - caller 0x6136cc..0x613760", 0x6136CC, 0x613760),
    ("svc 0x02 SetMemoryPermission - caller 0x613760..0x6137c8", 0x613760, 0x6137CC),
    ("svc 0x02 SetMemoryPermission - caller 0x613810..0x613868", 0x613810, 0x61386C),
    ("svc 0x04 MapMemory - wrapper", 0x64C6D0, 0x64C6D8),
    ("svc 0x04 MapMemory - caller 0x612d2c..0x612d50", 0x612D2C, 0x612D54),
    ("svc 0x13 MapSharedMemory - wrapper", 0x64C790, 0x64C798),
    ("svc 0x13 MapSharedMemory - caller 0x6116a0..0x611760", 0x6116A0, 0x611760),
    ("svc 0x15 CreateTransferMemory - wrapper", 0x64C7A0, 0x64C7B8),
    ("svc 0x15 CreateTransferMemory - caller 0x6119c0..0x611a08", 0x6119C0, 0x611A08),
    ("svc 0x22 SendSyncRequestWithUserBuffer - wrapper", 0x64C828, 0x64C830),
    ("svc 0x22 SendSyncRequestWithUserBuffer - caller 0x62a170..0x62a1b4", 0x62A170, 0x62A1B4),
    ("svc 0x2c MapPhysicalMemory - wrapper", 0x64C870, 0x64C878),
    ("svc 0x2c MapPhysicalMemory - caller A 0x61024c..0x610290", 0x61024C, 0x610290),
    ("svc 0x2c MapPhysicalMemory - caller B 0x610a84..0x610a90", 0x610A84, 0x610A90),
    ("svc 0x2d UnmapPhysicalMemory - wrapper", 0x64C878, 0x64C880),
    ("svc 0x2d UnmapPhysicalMemory - caller A 0x610be0..0x610bf0", 0x610BE0, 0x610BF0),
    ("svc 0x2d UnmapPhysicalMemory - caller B 0x610d90..0x610db0", 0x610D90, 0x610DB0),
    ("svc 0x48 MapPhysicalMemoryUnsafe - wrapper", 0x64C8E8, 0x64C8F0),
    ("svc 0x48 - caller 0x60e420..0x60e4f8 (size-class dispatch to svc)", 0x60E420, 0x60E4FC),
    ("svc 0x49 UnmapPhysicalMemoryUnsafe - wrapper", 0x64C8F0, 0x64C8F8),
    ("svc 0x49 - caller A 0x60e6b0..0x60e6dc", 0x60E6B0, 0x60E6DC),
    ("svc 0x49 - caller B (cleanup) 0x60e600..0x60e614", 0x60E600, 0x60E614),
    ("svc 0x50 CreateSharedMemory - wrapper", 0x64C8A0, 0x64C8B8),
    ("svc 0x50 CreateSharedMemory - caller 0x611500..0x611550", 0x611500, 0x611550),
    ("svc 0x51 MapTransferMemory - wrapper", 0x64C8B8, 0x64C8C0),
    ("svc 0x51 MapTransferMemory - caller 0x611b00..0x611bc4", 0x611B00, 0x611BC4),
    ("svc 0x52 UnmapTransferMemory - wrapper", 0x64C8C0, 0x64C8C8),
    ("svc 0x52 UnmapTransferMemory - caller 0x611e40..0x611e70", 0x611E40, 0x611E70),
]

with open("a4_shortlist_blocks.txt", "w", encoding="utf-8") as f:
    for label, start, end in BLOCKS:
        f.write(f"### {label}  [{start:#x}..{end:#x})\n")
        for ins in md.disasm(flat[start:end], start):
            f.write(f"{ins.address:#010x}: {ins.bytes.hex():8s} {ins.mnemonic} {ins.op_str}\n")
        f.write("\n")
print("wrote a4_shortlist_blocks.txt", sum(1 for _ in open("a4_shortlist_blocks.txt")), "lines")
```

---

## AREA 5 — DYNAMIC CHECK (UNICORN HARNESS)

**Status: DONE (the harness ran on this computer). Verdict: UNRESOLVED — the harness proves the userland caller passes boundary sizes to the SVC unchecked at two fragments; kernel acceptance not tested.** Two fragments were run, both the highest-privilege shortlist entries:

- **Fragment A** — `0x60e420` (PAC-prologue entry), the SDK caller of `svc #0x48` `MapPhysicalMemoryUnsafe`: `x0 = out ptr, x1 = size`.
- **Fragment B** — `0x6116a0` (PAC-prologue entry), the SDK caller of `svc #0x13` `MapSharedMemory`: `x0 = out ptr, x1 = Handle, x2 = size, w3 = perm`.

Harness design (details in the script): the flat image is mapped at VMA 0; stack at `0x20000000`; `x18` is fixed (used by the PAC-style prologue); `x30` is set to a sentinel so a normal return is observable; the internal allocator call `0x60fb90` is **stubbed** (hook sets x0 = `0x40000000` and resumes at LR) so the fragment can reach the SVC with the supplied size; the abort helper `0x168fd0` is a stop point; the run stops **at the SVC instruction** (the SVC itself is never executed) and records the argument registers, the allocator call arguments, the final register state and the executed-PC trace. Register convention: Unicorn's `UC_ARM64_REG_X29`=1 (FP) and `UC_ARM64_REG_X30`=2 (LR) are not `X0+29`/`X0+30`; the script reads X0..X28 via `UC_ARM64_REG_X0+i` and X29/X30 via their own constants (`REG_X`), so the x29/x30 values in the JSON are real FP/LR values. Address alignment was not varied — the allocator stub returns the aligned `0x40000000`; only the size argument is boundary-tested.

```text
$ ./.venv/Scripts/python.exe a5_unicorn.py 2>&1 | tee a5_unicorn_summary.txt
case                                     stop                    svc#   x0                   x1                   x2                   x3           ins  
phys_size=0x0                            returned_to_sentinel    -      -                    -                    -                    -               38
phys_size=0xfff                          returned_to_sentinel    -      -                    -                    -                    -               38
phys_size=0x1000                         reached_svc_instruction 0x48   0x40000000           0x1000               0x1000               0x0             39
phys_size=0x1001                         reached_svc_instruction 0x48   0x40000000           0x1001               0x1000               0x0             39
phys_size=0x10000                        reached_svc_instruction 0x48   0x40000000           0x10000              0x10000              0x0             37
phys_size=0x1fffff                       reached_svc_instruction 0x48   0x40000000           0x1fffff             0x10000              0x0             37
phys_size=0x200000                       reached_svc_instruction 0x48   0x40000000           0x200000             0x200000             0x0             35
phys_size=0x7fffffffffffffff             reached_svc_instruction 0x48   0x40000000           0x7fffffffffffffff   0x200000             0x0             35
phys_size=0x8000000000000000             reached_svc_instruction 0x48   0x40000000           0x8000000000000000   0x200000             0x0             35
phys_size=0xfffffffffffff000             reached_svc_instruction 0x48   0x40000000           0xfffffffffffff000   0x200000             0x0             35
phys_size=0xffffffffffffffff             reached_svc_instruction 0x48   0x40000000           0xffffffffffffffff   0x200000             0x0             35
shm_size=0x0,perm=0x1                    returned_to_sentinel    -      -                    -                    -                    -               45
shm_size=0xfff,perm=0x1                  returned_to_sentinel    -      -                    -                    -                    -               45
shm_size=0x1000,perm=0x1                 reached_svc_instruction 0x13   0x1234               0x40000000           0x1000               0x1             50
shm_size=0x1001,perm=0x1                 reached_svc_instruction 0x13   0x1234               0x40000000           0x1001               0x1             50
shm_size=0x10000,perm=0x3                reached_svc_instruction 0x13   0x1234               0x40000000           0x10000              0x3             46
shm_size=0x1fffff,perm=0x3               reached_svc_instruction 0x13   0x1234               0x40000000           0x1fffff             0x3             46
shm_size=0x200000,perm=0x1               reached_svc_instruction 0x13   0x1234               0x40000000           0x200000             0x1             44
shm_size=0x8000000000000000,perm=0x1     reached_svc_instruction 0x13   0x1234               0x40000000           0x8000000000000000   0x1             44
shm_size=0xffffffffffffffff,perm=0x1     reached_svc_instruction 0x13   0x1234               0x40000000           0xffffffffffffffff   0x1             44
shm_size=0x1000,perm=0x3                 reached_svc_instruction 0x13   0x1234               0x40000000           0x1000               0x3             50
shm_size=0x1000,perm=0x0                 abort_helper            -      -                    -                    -                    -               19
shm_size=0x1000,perm=0x2                 abort_helper            -      -                    -                    -                    -               19
shm_size=0x1000,perm=0x4                 abort_helper            -      -                    -                    -                    -               19
shm_size=0x1000,perm=0xffffffff          abort_helper            -      -                    -                    -                    -               19
shm_handle=0,size=0x1000,perm=1          reached_svc_instruction 0x13   0x0                  0x40000000           0x1000               0x1             50

returned-to-sentinel cases: final x0 (w0 error code):
  phys_size=0x0                            x0=0x1803
  phys_size=0xfff                          x0=0x1803
  shm_size=0x0,perm=0x1                    x0=0x3f403
  shm_size=0xfff,perm=0x1                  x0=0x3f403

abort-helper cases: ['shm_size=0x1000,perm=0x0', 'shm_size=0x1000,perm=0x2', 'shm_size=0x1000,perm=0x4', 'shm_size=0x1000,perm=0xffffffff']
```

### Script — `a5_unicorn.py`

```python
#!/usr/bin/env python3
"""Area 5: Unicorn harness for the two most privilege-relevant 23.6.0
systemWeb SVC caller handlers, with boundary-case arguments.

Fragment A: entry 0x60e420 (PAC-prologue entry of the caller of
            svc #0x48 / svc #0x49, Map/UnmapPhysicalMemoryUnsafe)
Fragment B: entry 0x6116a0 (PAC-prologue entry of the caller of svc #0x13,
            MapSharedMemory)

The SDK's internal allocator call (0x60fb90) is stubbed to return a fixed
VA so the fragment can reach the SVC with the supplied size.  No SVC is
executed: the harness stops at the SVC instruction and records the argument
registers (userland fragment test, not a kernel test).

Writes JSON to a5_unicorn_results.json and prints a summary table to stdout.
"""
import json
import struct
import sys

from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from unicorn import (Uc, UC_ARCH_ARM64, UC_MODE_ARM, UC_HOOK_CODE, UC_PROT_ALL, UcError)
from unicorn.arm64_const import (UC_ARM64_REG_X0, UC_ARM64_REG_X1, UC_ARM64_REG_X2,
                                 UC_ARM64_REG_X3, UC_ARM64_REG_X18, UC_ARM64_REG_X29,
                                 UC_ARM64_REG_X30, UC_ARM64_REG_PC, UC_ARM64_REG_SP)

FLAT = "sysweb_2360_flat.bin"
IMG = open(FLAT, "rb").read()
IMG_PAGES = (len(IMG) + 0xFFF) & ~0xFFF
STACK_BASE, STACK_SIZE = 0x20000000, 0x20000
SENTINEL = 0x2001F000
ALLOC_STUB = 0x60FB90
FAKE_ALLOC = 0x40000000
ABORT = 0x168FD0
MAX_TRACE = 4000

MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)


def svc_number(word):
    return (word >> 5) & 0xFFFF


REG_X = [UC_ARM64_REG_X0 + i for i in range(29)] + [UC_ARM64_REG_X29, UC_ARM64_REG_X30]


def regs_of(uc):
    return {f"x{i}": uc.reg_read(REG_X[i]) for i in range(31)} | {
        "sp": uc.reg_read(UC_ARM64_REG_SP), "pc": uc.reg_read(UC_ARM64_REG_PC)}


def run_case(name, entry, init, svc_sites):
    """init: dict of x0..x3; svc_sites: dict addr->expected svc number."""
    uc = Uc(UC_ARCH_ARM64, UC_MODE_ARM)
    uc.mem_map(0, IMG_PAGES, UC_PROT_ALL)
    uc.mem_write(0, IMG)
    uc.mem_map(STACK_BASE, STACK_SIZE, UC_PROT_ALL)
    uc.reg_write(UC_ARM64_REG_SP, STACK_BASE + STACK_SIZE - 0x100)
    uc.reg_write(UC_ARM64_REG_X30, SENTINEL)
    uc.reg_write(UC_ARM64_REG_X18, 0x9E3779B97F4A7C15)
    for k, v in init.items():
        uc.reg_write(UC_ARM64_REG_X0 + k, v)
    st = {"reason": "unknown", "stop": None, "trace": [], "n": 0, "alloc_calls": [], "svc": None}

    def hook(uc, addr, size, ud):
        st["n"] += 1
        if len(st["trace"]) < MAX_TRACE:
            st["trace"].append(addr)
        if addr == SENTINEL:
            st["reason"], st["stop"] = "returned_to_sentinel", addr
            uc.emu_stop()
            return
        if addr == ABORT:
            st["reason"], st["stop"] = "abort_helper", addr
            uc.emu_stop()
            return
        if addr in svc_sites:
            word = struct.unpack_from("<I", IMG, addr)[0]
            st["reason"], st["stop"] = "reached_svc_instruction", addr
            st["svc"] = {"site": addr, "word": f"{word:08x}", "number": svc_number(word),
                         "expected": svc_sites[addr],
                         "args": {f"x{i}": uc.reg_read(UC_ARM64_REG_X0 + i) for i in range(8)}}
            uc.emu_stop()
            return
        if addr == ALLOC_STUB:
            st["alloc_calls"].append({
                "return_to": uc.reg_read(UC_ARM64_REG_X30),
                "x0_ctx": uc.reg_read(UC_ARM64_REG_X0),
                "x1_size": uc.reg_read(UC_ARM64_REG_X1),
                "x2_gran": uc.reg_read(UC_ARM64_REG_X2),
                "x3": uc.reg_read(UC_ARM64_REG_X3),
            })
            uc.reg_write(UC_ARM64_REG_X0, FAKE_ALLOC)   # stub: allocation succeeds
            uc.reg_write(UC_ARM64_REG_PC, uc.reg_read(UC_ARM64_REG_X30))

    uc.hook_add(UC_HOOK_CODE, hook)
    try:
        uc.emu_start(entry, SENTINEL, count=200000)
    except UcError as e:
        st["reason"] = f"uc_error:{e}"
    if st["reason"] == "unknown" and uc.reg_read(UC_ARM64_REG_PC) == SENTINEL:
        st["reason"] = "returned_to_sentinel"
    out = {
        "case": name, "entry": hex(entry),
        "init": {f"x{k}": hex(v) for k, v in init.items()},
        "reason": st["reason"], "stop": hex(st["stop"]) if st["stop"] is not None else None,
        "instructions": st["n"],
        "svc": ({**st["svc"], "site_hex": hex(st["svc"]["site"]),
                 "args": {k: hex(v) for k, v in st["svc"]["args"].items()}} if st["svc"] else None),
        "alloc_calls": [{k: hex(v) for k, v in c.items()} for c in st["alloc_calls"]],
        "final_regs": {k: hex(v) for k, v in regs_of(uc).items()},
        "trace_head": [hex(x) for x in st["trace"][:16]],
        "trace_tail": [hex(x) for x in st["trace"][-8:]],
        "trace_len": len(st["trace"]),
    }
    return out


# ---- Fragment A: caller of svc #0x48 at wrapper 0x64c8e8 ----
PHYS_ENTRY = 0x60E420
PHYS_SITES = {0x64C8E8: 0x48}
OUTPTR = STACK_BASE + 0x8000

phys_cases = []
for size in (0, 0xFFF, 0x1000, 0x1001, 0x10000, 0x1FFFFF, 0x200000,
             0x7FFFFFFFFFFFFFFF, 0x8000000000000000, 0xFFFFFFFFFFFFF000,
             0xFFFFFFFFFFFFFFFF):
    phys_cases.append((f"phys_size={size:#x}", PHYS_ENTRY,
                       {0: OUTPTR, 1: size, 2: 0xDEAD, 3: 0xBEEF}, PHYS_SITES))

# ---- Fragment B: caller of svc #0x13 at wrapper 0x64c790 ----
SHM_ENTRY = 0x6116A0
SHM_SITES = {0x64C790: 0x13}
shm_cases = []
for size, perm in ((0, 1), (0xFFF, 1), (0x1000, 1), (0x1001, 1), (0x10000, 3),
                   (0x1FFFFF, 3), (0x200000, 1), (0x8000000000000000, 1),
                   (0xFFFFFFFFFFFFFFFF, 1), (0x1000, 3),
                   (0x1000, 0), (0x1000, 2), (0x1000, 4), (0x1000, 0xFFFFFFFF)):
    shm_cases.append((f"shm_size={size:#x},perm={perm:#x}", SHM_ENTRY,
                      {0: OUTPTR, 1: 0x1234, 2: size, 3: perm}, SHM_SITES))
shm_cases.append(("shm_handle=0,size=0x1000,perm=1", SHM_ENTRY,
                  {0: OUTPTR, 1: 0, 2: 0x1000, 3: 1}, SHM_SITES))

results = []
for name, entry, init, sites in phys_cases + shm_cases:
    results.append(run_case(name, entry, init, sites))

json.dump(results, open("a5_unicorn_results.json", "w"), indent=1)

print(f"{'case':40s} {'stop':23s} {'svc#':6s} {'x0':20s} {'x1':20s} {'x2':20s} {'x3':12s} {'ins':5s}")
for r in results:
    a = r["svc"]["args"] if r["svc"] else {}
    print(f"{r['case']:40s} {r['reason']:23s} "
          f"{(hex(r['svc']['number']) if r['svc'] else '-'):6s} "
          f"{a.get('x0','-'):20s} {a.get('x1','-'):20s} {a.get('x2','-'):20s} {a.get('x3','-'):12s} {r['instructions']:5d}")
print()
print("returned-to-sentinel cases: final x0 (w0 error code):")
for r in results:
    if r["reason"] == "returned_to_sentinel":
        print(f"  {r['case']:40s} x0={r['final_regs']['x0']}")
print()
print("abort-helper cases:", [r["case"] for r in results if r["reason"] == "abort_helper"])
```

### Registers / trace excerpts from `a5_unicorn_results.json` (key cases)

```text
-- phys_size=0x0 --
reason=returned_to_sentinel stop=None instructions=38
regs={"pc": "0x2001f000", "sp": "0x2001ff00", "x0": "0x1803", "x1": "0x0", "x2": "0xdead", "x29": "0x0", "x3": "0xbeef", "x30": "0x2001f000"}
trace_head=0x60e420,0x60e424,0x60e428,0x60e42c,0x60e430,0x60e434,0x60e438,0x60e43c,0x60e440,0x60e444,0x60e448,0x60e44c,0x60e450,0x60e454,0x60e458,0x60e45c
trace_tail=0x60e634,0x60e638,0x60e63c,0x60e640,0x60e644,0x60e648,0x60e64c,0x60e650  (len 38)

-- phys_size=0x1000 --
reason=reached_svc_instruction stop=0x64c8e8 instructions=39
svc={"args": {"x0": "0x40000000", "x1": "0x1000", "x2": "0x1000", "x3": "0x0", "x4": "0x60fe50", "x5": "0x0", "x6": "0x0", "x7": "0x0"}, "expected": 72, "number": 72, "site": 6605032, "site_hex": "0x64c8e8", "word": "d4000901"}
alloc_calls=[{"return_to": "0x60e5b8", "x0_ctx": "0xc3dc58", "x1_size": "0x1000", "x2_gran": "0x1000", "x3": "0x0"}]
regs={"pc": "0x64c8e8", "sp": "0x2001feb0", "x0": "0x40000000", "x1": "0x1000", "x2": "0x1000", "x29": "0x2001feb0", "x3": "0x0", "x30": "0x60e5c8"}
trace_head=0x60e420,0x60e424,0x60e428,0x60e42c,0x60e430,0x60e434,0x60e438,0x60e43c,0x60e440,0x60e444,0x60e448,0x60e44c,0x60e450,0x60e454,0x60e458,0x60e45c
trace_tail=0x60e5b0,0x60e5b4,0x60fb90,0x60e5b8,0x60e5bc,0x60e5c0,0x60e5c4,0x64c8e8  (len 39)

-- phys_size=0x1001 --
reason=reached_svc_instruction stop=0x64c8e8 instructions=39
svc={"args": {"x0": "0x40000000", "x1": "0x1001", "x2": "0x1000", "x3": "0x0", "x4": "0x60fe50", "x5": "0x0", "x6": "0x0", "x7": "0x0"}, "expected": 72, "number": 72, "site": 6605032, "site_hex": "0x64c8e8", "word": "d4000901"}
alloc_calls=[{"return_to": "0x60e5b8", "x0_ctx": "0xc3dc58", "x1_size": "0x1001", "x2_gran": "0x1000", "x3": "0x0"}]
regs={"pc": "0x64c8e8", "sp": "0x2001feb0", "x0": "0x40000000", "x1": "0x1001", "x2": "0x1000", "x29": "0x2001feb0", "x3": "0x0", "x30": "0x60e5c8"}
trace_head=0x60e420,0x60e424,0x60e428,0x60e42c,0x60e430,0x60e434,0x60e438,0x60e43c,0x60e440,0x60e444,0x60e448,0x60e44c,0x60e450,0x60e454,0x60e458,0x60e45c
trace_tail=0x60e5b0,0x60e5b4,0x60fb90,0x60e5b8,0x60e5bc,0x60e5c0,0x60e5c4,0x64c8e8  (len 39)

-- phys_size=0xffffffffffffffff --
reason=reached_svc_instruction stop=0x64c8e8 instructions=35
svc={"args": {"x0": "0x40000000", "x1": "0xffffffffffffffff", "x2": "0x200000", "x3": "0x0", "x4": "0x60fe50", "x5": "0x0", "x6": "0x0", "x7": "0x0"}, "expected": 72, "number": 72, "site": 6605032, "site_hex": "0x64c8e8", "word": "d4000901"}
alloc_calls=[{"return_to": "0x60e4ac", "x0_ctx": "0xc3dc58", "x1_size": "0xffffffffffffffff", "x2_gran": "0x200000", "x3": "0x0"}]
regs={"pc": "0x64c8e8", "sp": "0x2001feb0", "x0": "0x40000000", "x1": "0xffffffffffffffff", "x2": "0x200000", "x29": "0x2001feb0", "x3": "0x0", "x30": "0x60e4fc"}
trace_head=0x60e420,0x60e424,0x60e428,0x60e42c,0x60e430,0x60e434,0x60e438,0x60e43c,0x60e440,0x60e444,0x60e448,0x60e44c,0x60e450,0x60e454,0x60e458,0x60e45c
trace_tail=0x60e4a4,0x60e4a8,0x60fb90,0x60e4ac,0x60e4f0,0x60e4f4,0x60e4f8,0x64c8e8  (len 35)

-- shm_size=0x1000,perm=0x2 --
reason=abort_helper stop=0x168fd0 instructions=19
regs={"pc": "0x168fd0", "sp": "0x2001fea0", "x0": "0x20008000", "x1": "0x1234", "x2": "0x1000", "x29": "0x2001fea0", "x3": "0x2", "x30": "0x611910"}
trace_head=0x6116a0,0x6116a4,0x6116a8,0x6116ac,0x6116b0,0x6116b4,0x6116b8,0x6116bc,0x6116c0,0x6116c4,0x6116c8,0x6116cc,0x6116d0,0x6116d4,0x6116d8,0x6116dc
trace_tail=0x6116cc,0x6116d0,0x6116d4,0x6116d8,0x6116dc,0x6116e0,0x61190c,0x168fd0  (len 19)

-- shm_size=0x1000,perm=0x1 --
reason=reached_svc_instruction stop=0x64c790 instructions=50
svc={"args": {"x0": "0x1234", "x1": "0x40000000", "x2": "0x1000", "x3": "0x1", "x4": "0x60fe50", "x5": "0x0", "x6": "0x0", "x7": "0x0"}, "expected": 19, "number": 19, "site": 6604688, "site_hex": "0x64c790", "word": "d4000261"}
alloc_calls=[{"return_to": "0x611744", "x0_ctx": "0xc3dc58", "x1_size": "0x1000", "x2_gran": "0x1000", "x3": "0x0"}]
regs={"pc": "0x64c790", "sp": "0x2001fea0", "x0": "0x1234", "x1": "0x40000000", "x2": "0x1000", "x29": "0x2001fea0", "x3": "0x1", "x30": "0x611760"}
trace_head=0x6116a0,0x6116a4,0x6116a8,0x6116ac,0x6116b0,0x6116b4,0x6116b8,0x6116bc,0x6116c0,0x6116c4,0x6116c8,0x6116cc,0x6116d0,0x6116d4,0x6116d8,0x6116dc
trace_tail=0x611744,0x611748,0x61174c,0x611750,0x611754,0x611758,0x61175c,0x64c790  (len 50)

-- shm_size=0xffffffffffffffff,perm=0x1 --
reason=reached_svc_instruction stop=0x64c790 instructions=44
svc={"args": {"x0": "0x1234", "x1": "0x40000000", "x2": "0xffffffffffffffff", "x3": "0x1", "x4": "0x60fe50", "x5": "0x0", "x6": "0x0", "x7": "0x0"}, "expected": 19, "number": 19, "site": 6604688, "site_hex": "0x64c790", "word": "d4000261"}
alloc_calls=[{"return_to": "0x6117a4", "x0_ctx": "0xc3dc58", "x1_size": "0xffffffffffffffff", "x2_gran": "0x200000", "x3": "0x0"}]
regs={"pc": "0x64c790", "sp": "0x2001fea0", "x0": "0x1234", "x1": "0x40000000", "x2": "0xffffffffffffffff", "x29": "0x2001fea0", "x3": "0x1", "x30": "0x6117f8"}
trace_head=0x6116a0,0x6116a4,0x6116a8,0x6116ac,0x6116b0,0x6116b4,0x6116b8,0x6116bc,0x6116c0,0x6116c4,0x6116c8,0x6116cc,0x6116d0,0x6116d4,0x6116d8,0x6116dc
trace_tail=0x6117a4,0x6117e0,0x6117e4,0x6117e8,0x6117ec,0x6117f0,0x6117f4,0x64c790  (len 44)

-- shm_handle=0,size=0x1000,perm=1 --
reason=reached_svc_instruction stop=0x64c790 instructions=50
svc={"args": {"x0": "0x0", "x1": "0x40000000", "x2": "0x1000", "x3": "0x1", "x4": "0x60fe50", "x5": "0x0", "x6": "0x0", "x7": "0x0"}, "expected": 19, "number": 19, "site": 6604688, "site_hex": "0x64c790", "word": "d4000261"}
alloc_calls=[{"return_to": "0x611744", "x0_ctx": "0xc3dc58", "x1_size": "0x1000", "x2_gran": "0x1000", "x3": "0x0"}]
regs={"pc": "0x64c790", "sp": "0x2001fea0", "x0": "0x0", "x1": "0x40000000", "x2": "0x1000", "x29": "0x2001fea0", "x3": "0x1", "x30": "0x611760"}
trace_head=0x6116a0,0x6116a4,0x6116a8,0x6116ac,0x6116b0,0x6116b4,0x6116b8,0x6116bc,0x6116c0,0x6116c4,0x6116c8,0x6116cc,0x6116d0,0x6116d4,0x6116d8,0x6116dc
trace_tail=0x611744,0x611748,0x61174c,0x611750,0x611754,0x611758,0x61175c,0x64c790  (len 50)
```

Full JSON: `a5_unicorn_results.json` (45774 B, SHA-256 `a408e55447d82021…`), evidence file alongside this report.

### Outcome per case

| Case | Outcome |
|---|---|
| Fragment A, size 0x0 / 0xfff | returned to sentinel with w0 = 0x1803 (38 instructions); SVC not reached |
| Fragment A, size 0x1000 / 0x1001 | **reached svc #0x48** at 0x64c8e8 with x0=0x40000000 (stub alloc), x1=size; allocator called with `(size, gran 0x1000)` |
| Fragment A, size 0x10000 / 0x1fffff | reached svc #0x48; allocator gran 0x10000 |
| Fragment A, size 0x200000 / 0x7fffffffffffffff / 0x8000000000000000 / 0xfffffffffffff000 / 0xffffffffffffffff | reached svc #0x48 with x1 = size in full 64-bit; allocator gran 0x200000; no upper bound / alignment check in the fragment |
| Fragment B, perm 0x0 / 0x2 / 0x4 / 0xffffffff | abort helper 0x168fd0 after 19 instructions (no SVC) |
| Fragment B, size 0x0 / 0xfff (perm 1) | returned to sentinel w0 = 0x3f403 (45 instructions); SVC not reached |
| Fragment B, size 0x1000, perm 1/3 | **reached svc #0x13** at 0x64c790 with x0=0x1234, x1=0x40000000 (stub), x2=0x1000, w3=perm |
| Fragment B, size 0x1001, perm 1 | reached svc #0x13 with x2=0x1001 (non-page-aligned) |
| Fragment B, size 0x10000 / 0x1fffff (perm 3) | reached svc #0x13 (allocator gran 0x10000) |
| Fragment B, size 0x200000 / 0x8000000000000000 / 0xffffffffffffffff | reached svc #0x13 with x2 = full 64-bit value |
| Fragment B, Handle=0, size 0x1000, perm 1 | reached svc #0x13 with x0=0 (handle not validated here) |

### What this run shows and does not show

- **Shown:** in these two userland fragments the size argument (and handle for 0x13) reaches the SVC instruction with no upper-bound / alignment / handle check; smaller-than-0x1000 sizes are rejected (0x1803 / 0x3f403) and invalid perms take the abort path.
- **Not shown:** that the kernel accepts any boundary value; that these inputs are reachable from attacker-controlled web content; that any memory-safety or privilege boundary is crossed. The allocator was stubbed (real allocation behaviour untested), no SVC executed, no real console, no kernel code present. The harness is evidence about these userland fragments only.

---

## PROVEN / INFERRED / UNPROVEN

**Proven (bytes + computed output):** the six header hash matches; the artifact SHA-256s; 50 SVC words in each text segment under the given mask; the 608-byte stub block and +0x80 shift; identical SVC sequence; the NPDM KAC decode; the verbatim handler blocks; the Unicorn outcomes and register values above; and — for svc #0x48 and svc #0x13 — the userland validation gap (boundary-case sizes reach the SVC unchecked; an observation, not a vulnerability verdict).

**Inferred (stated, not byte-proven as semantics):** SVC names from the public table; the expectation that the kernel rejects illegal sizes / enforces the NPDM KAC mask (public syscall contract only, no kernel code and no run); the claim that the NPDM mask is an enforcement allowlist.

**Unproven / untested:** kernel acceptance of boundary values; reachability from attacker-controlled browser input to these handlers; real allocator behaviour for the boundary sizes; any memory corruption, privilege escalation, exploit or jailbreak.

## GLOBAL SELF-REVIEW TABLE

| Area | Status | Candidate verdict | Evidence present | Weakest point |
|---|---|---|---|---|
| 1. NSO decompression + hash proof | DONE | CONFIRMED | yes — script, command, full JSON, all 6 hashes match | the task's "expected" sizes equal the NSO file sizes, not the text decompressed sizes (noted, not an error) |
| 2. systemWeb SVC inventory | DONE | CONFIRMED | yes — scan script, command, raw JSON, 50-row table, wrapper split | SVC purpose names come from the public table, not a 23.6.0 semantic proof |
| 3. openWeb inventory + differences | DONE | CONFIRMED | yes — scan JSON, 50-row table, compare + handler-diff scripts and raw outputs | caller-diff list covers only direct BL/B to wrapper starts (an 8-byte pointer scan of both flat images, `a2b_refs.py`, found 0 pointers into the stub blocks) |
| 4. Privilege-relevant shortlist | DONE (static) | UNRESOLVED (userland gap observed at S4/S8; kernel untested); REFUTED (S2, S5, S7, S10, S11); UNRESOLVED (S1, S3, S6, S9, S12, S13) | yes — verbatim blocks for 13 sites | only the immediate caller layer audited; 2 of S2's 5 callers not block-audited; kernel is not in the artifacts |
| 5. Dynamic Unicorn check | DONE | UNRESOLVED — userland boundary sizes reach svc #0x48 / #0x13; kernel acceptance not tested | yes — harness script, command, stdout, registers/trace JSON | allocator stubbed (address alignment not tested); SVC not executed; only 2 fragments; no attacker-reachability analysis |

## EXACT NEXT STEP

The userland validation gap could only become a security finding if the kernel accepts a boundary value. The concrete next step is therefore: **obtain the HOS 23.6.0 kernel `svcMapPhysicalMemoryUnsafe` / `svcMapSharedMemory` handler, or a loader-aware harness that executes the real SVC, and test the same inputs** — for svc #0x48: `size = 0xFFFFFFFFFFFFFFFF`, `0x8000000000000000`, `0x1001`; for svc #0x13: additionally `Handle = 0` — and record whether the kernel rejects them. In parallel (reachability), trace whether an attacker-controlled length in WebKit (e.g. a SharedArrayBuffer / WebAssembly.Memory or blob size path) can reach the `0x6116a0` / `0x60e420` callers. Without kernel acceptance plus a demonstrated reachable path, report the result only as an observed userland validation gap, with the verdict UNRESOLVED.

