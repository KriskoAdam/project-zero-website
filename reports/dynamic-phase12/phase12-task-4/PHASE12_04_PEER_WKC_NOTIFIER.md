# PHASE 12 - Task 4: peer_wkc Scan and Notifier Identity

| Field | Value |
|---|---|
| Discord username | not provided in this session (work folder used: `switch/dynamic-work/researcher`) |
| Task ID | Phase 12 - Task 4 (output `PHASE12_04_PEER_WKC_NOTIFIER.md`) |
| Date | 2027-01-02 |
| Revision | 1 |
| DeepSeek review rounds | **0** (the DeepSeek loop was not run in this environment; admitted honestly, nothing invented) |
| OpenCode verification | not run (no OpenCode session was driven in this environment) |
| Site upload | not performed by the agent; report file produced for the task Upload button |

## Headline verdict

- **Question A ("Does peer_wkc have genuine +0xa0 vtable calls?")**: **REFUTED**. The decompressed `peer_wkc` 23.6.0 module (`core_3`) contains **0 `blr` instructions** in the whole module. It has exactly **2** `ldr xN,[xM,#0xa0]` instructions, and neither is a `blr` virtual call: one (`0x18fa4`) is an import/PLT stub loading a GOT slot at `+0xa0` and tail-branching to the CFI dispatcher, the other (`0xb964`) is a CFI-guarded indirect-call thunk that loads a pointer from `[x8,#0xa0]` and tail-branches to the same CFI dispatcher (`b #0x11dc` -> `br x17` after a type check), not a `blr`. No writer of `[x?,#0xa0]` on a data base exists in the module. Under the task rule ("CONFIRMED only for a genuine +0xa0 dispatch proven with blr + writer") this candidate is REFUTED.
- **Question B ("Is the 23.6.0 notifier the same as 23.5.0?")**: **CONFIRMED same**. The 23.6.0 `core_3` source `.nro.lz4` is byte-identical to the 23.5.0 `core_3` source `.nro.lz4` (same compressed SHA-256), and the decompressed `peer_wkc` images are byte-identical (798,720 bytes, SHA-256 `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a`, 0 differing bytes). The notifier window `0xc2bc..0xc3a0` (228 bytes) is identical.
- **Carried item "16 KB stack guard at 0x594fe0"**: **CONFIRMED in `webkit_wkc` 23.6.0** (sink entry `0x594fe0`, `mov w0,#0x4000` at `0x595030`, `bl 0x1a9dfe0` at `0x59503c`). It is a `webkit_wkc` item, not a `peer_wkc` item.
- **Carried item "notifier addresses 0x11e864 / 0xf15b0"**: **CONFIRMED as `peer_wkc` BSS virtual addresses** (inside `peer_wkc` BSS `[0xc3000,0x11f000)`), referenced only by `peer_wkc` code (24 refs to `0x11e864`, 5 refs to `0xf15b0`). **REFUTED as `webkit_wkc` fields**: `webkit_wkc` 23.6.0 has **0** references to either VA, and both offsets fall inside `webkit_wkc`'s text range (ordinary code bytes). The earlier "webkit_wkc" attribution is wrong; the earlier "peer_wkc NRO 0x11e864 / 0xf15b0" wording is correct only as *linked VAs in peer_wkc BSS*, not as file offsets (file size is `0xc3000`).
- **Carried item "3,181-signature cross-version claim"**: **UNRESOLVED on the exact stated rule** (blocker below). The literal 3-instruction rule as written (`cbnz` skipping two insns / `movz w0,#size` / `bl PLT`) gives **9,921** (23.6.0), **9,920** (23.5.0), **9,922** (23.0.0) hits, not 3,181. However, the number **3,181** and its reported histogram are reproduced exactly as a subset restricted to allocation sizes `{0x18,0x28,0x38,0x40,0x48,0x60,0x90}`, identical across all three `core_3` hashes and 0 in `core_0`. The rule/script that selects those 7 sizes (`scratchpad/sweep.py`) is not available locally, so the 3,181 set cannot be reproduced from the *stated* signature alone.

## Artifact identity and provenance

Decompression format of `*.nro.lz4` (observed from the files and from the existing project notes): a little-endian `u32` decoded size followed by one raw LZ4 block. There is **no** NSO0 segment table in these files; the decompressed image is an NRO image with an embedded NRO header at `0x10` (magic `NRO0`). The script parses that header. Relevant header fields (from `area1_identity_scan.py` raw output):

| Artifact | Relative source path (in `switch/switch/`) | Compressed size | Decompressed size | Decompressed SHA-256 |
|---|---|---:|---:|---|
| `peer_wkc` 23.6.0 `core_3` | `Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 401,810 | **798,720** | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `webkit_wkc` 23.6.0 `core_3` | `.../section0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,411,829 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `oss_wkc` 23.6.0 `core_3` | `.../section0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,154,969 | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `peer_wkc` 23.5.0 `core_3` (comparison) | `BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 401,810 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `webkit_wkc` 23.5.0 `core_3` (comparison) | `BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,406,094 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `oss_wkc` 23.5.0 `core_3` (comparison) | `BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 5,154,969 | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |

The expected peer_wkc 23.6.0 size (798,720) and hash prefix/suffix (`c4426f6f...` / `...68e8a`) match. `peer_wkc` 23.6.0 NRO header: `size=0xc3000`, `flags=1`, `text_off=0x0`, `text_size=0x1a000`, `ro_off=0x1a000`, `ro_size=0xa6000`, `data_off=0xc0000`, `data_size=0x3000`, `bss_size=0x5c000` (mapped image `[0x0,0x11f000)`). `webkit_wkc` 23.6.0 NRO header: `size=0x2115000`, `text_size=0x1aa5000`, `ro_off=0x1aa5000`, `ro_size=0x499000`, `data_off=0x1f3e000`, `data_size=0x1d7000`, `bss_size=0x2a000`.

Work was done in a copy under `switch/dynamic-work/researcher/` with its own `.venv` (Python 3.13.15, `unicorn`, `capstone`, `lz4`; install test printed `ok`). Original binaries were not modified.

---

## Area 1 - peer_wkc identity, decompression, and whole-module scan

**Status: DONE. Candidate ("genuine +0xa0 vtable call in peer_wkc"): REFUTED.** 

Identity: decompressed from the 23.6.0 `core_3` `.nro.lz4` (u32 size = `0x000c3000` = 798,720, raw LZ4 block) to 798,720 bytes, SHA-256 `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a`, NRO0 at `0x10`.

Scan counts (whole module, 4-byte aligned, Capstone per word):
- `ldr xN,[xM,#0xa0]`: **2** sites - `0xb964` (`ldr x6,[x8,#0xa0]`) and `0x18fa4` (`ldr x17,[x16,#0xa0]`). Both are inside the text range `[0x0,0x1a000)`.
- `ldr` immediately followed by `blr xN` (same register): **0**.
- Total `blr` in the whole module: **0**. Total `br` in the whole module: **35** (all in the CFI/import-thunk/switch code, listed in the raw output).

### Script (`area1_identity_scan.py`)

```
import os, struct, hashlib, json, re
import lz4.block
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

HERE = os.path.dirname(os.path.abspath(__file__))
SWITCH = os.path.abspath(os.path.join(HERE, "..", "..", "switch"))
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)

SRC = {
  "peer_236_core3":  "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4",
  "webkit_236_core3":"Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
  "oss_236_core3":   "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4",
  "peer_235_core3":  "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4",
  "webkit_235_core3":"BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
  "oss_235_core3":   "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4",
}

def decompress_nro_lz4(path):
    d = open(path, "rb").read()
    size = struct.unpack_from("<I", d, 0)[0]
    out = lz4.block.decompress(d[4:], uncompressed_size=size)
    assert len(out) == size, (len(out), size)
    assert out[0x10:0x14] == b"NRO0", out[0x10:0x14]
    return out, d

def header(img):
    f = struct.unpack_from("<12I", img, 0x10)
    return {
      "magic": hex(f[0]), "version": f[1], "size": hex(f[2]), "flags": f[3],
      "text_off": hex(f[4]), "text_size": hex(f[5]),
      "ro_off": hex(f[6]), "ro_size": hex(f[7]),
      "data_off": hex(f[8]), "data_size": hex(f[9]),
      "bss_size": hex(f[10]),
    }

ident = {}
imgs = {}
for name, rel in SRC.items():
    p = os.path.join(SWITCH, rel)
    img, comp = decompress_nro_lz4(p)
    imgs[name] = img
    h = header(img)
    ident[name] = {
      "relative_source": rel,
      "compressed_size": len(comp),
      "compressed_sha256": hashlib.sha256(comp).hexdigest(),
      "decompressed_size": len(img),
      "decompressed_sha256": hashlib.sha256(img).hexdigest(),
      "nro_header": h,
    }
    outp = os.path.join(HERE, name + ".nro")
    open(outp, "wb").write(img)

print("=== IDENTITY ===")
print(json.dumps(ident, indent=2))

peer = imgs["peer_236_core3"]
N = len(peer)

# 1) whole-module (4-byte aligned) ldr xN,[xM,#0xa0]
ldr_a0 = []
for a in range(0, N - 3, 4):
    for i in MD.disasm(peer[a:a+4], a):
        if i.mnemonic == "ldr" and re.match(r"x\d+, \[x\d+, #0xa0\]$", i.op_str):
            ldr_a0.append({"addr": hex(a), "insn": i.mnemonic + " " + i.op_str})

# 2) ldr followed immediately by blr xN (same register)
ldr_blr = []
for a in range(0, N - 7, 4):
    r1 = list(MD.disasm(peer[a:a+4], a))
    r2 = list(MD.disasm(peer[a+4:a+8], a+4))
    if not r1 or not r2:
        continue
    i1, i2 = r1[0], r2[0]
    if i1.mnemonic == "ldr":
        m = re.match(r"x(\d+),", i1.op_str)
        if m and i2.mnemonic == "blr" and i2.op_str.strip() == "x" + m.group(1):
            ldr_blr.append({"addr": hex(a), "ldr": i1.op_str, "blr": i2.op_str})

# 3) total blr / br in whole module
blr_sites = []
br_sites = []
for a in range(0, N - 3, 4):
    for i in MD.disasm(peer[a:a+4], a):
        if i.mnemonic == "blr":
            blr_sites.append({"addr": hex(a), "op": i.op_str})
        elif i.mnemonic == "br":
            br_sites.append({"addr": hex(a), "op": i.op_str})

print("\n=== PEER_WKC 23.6.0 +0xa0 SCAN ===")
print(json.dumps({
  "module_size": N,
  "text_range": "[0x0, 0x%x)" % struct.unpack_from("<I", peer, 0x24)[0],
  "ldr_xN_xM_0xa0_count": len(ldr_a0),
  "ldr_xN_xM_0xa0": ldr_a0,
  "ldr_then_blr_same_reg_count": len(ldr_blr),
  "ldr_then_blr": ldr_blr,
  "total_blr_count": len(blr_sites),
  "total_blr": blr_sites,
  "total_br_count": len(br_sites),
  "total_br": br_sites,
}, indent=2))
```

### Command

```
.venv/Scripts/python.exe area1_identity_scan.py
```

### Raw output

```
=== IDENTITY ===
{
  "peer_236_core3": {
    "relative_source": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4",
    "compressed_size": 401810,
    "compressed_sha256": "794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080",
    "decompressed_size": 798720,
    "decompressed_sha256": "c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a",
    "nro_header": {
      "magic": "0x304f524e",
      "version": 0,
      "size": "0xc3000",
      "flags": 1,
      "text_off": "0x0",
      "text_size": "0x1a000",
      "ro_off": "0x1a000",
      "ro_size": "0xa6000",
      "data_off": "0xc0000",
      "data_size": "0x3000",
      "bss_size": "0x5c000"
    }
  },
  "webkit_236_core3": {
    "relative_source": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
    "compressed_size": 16411829,
    "compressed_sha256": "95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a",
    "decompressed_size": 34689024,
    "decompressed_sha256": "40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3",
    "nro_header": {
      "magic": "0x304f524e",
      "version": 0,
      "size": "0x2115000",
      "flags": 1,
      "text_off": "0x0",
      "text_size": "0x1aa5000",
      "ro_off": "0x1aa5000",
      "ro_size": "0x499000",
      "data_off": "0x1f3e000",
      "data_size": "0x1d7000",
      "bss_size": "0x2a000"
    }
  },
  "oss_236_core3": {
    "relative_source": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4",
    "compressed_size": 5154969,
    "compressed_sha256": "513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7",
    "decompressed_size": 8634368,
    "decompressed_sha256": "59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9",
    "nro_header": {
      "magic": "0x304f524e",
      "version": 0,
      "size": "0x83c000",
      "flags": 1,
      "text_off": "0x0",
      "text_size": "0x5d6000",
      "ro_off": "0x5d6000",
      "ro_size": "0x1cc000",
      "data_off": "0x7a2000",
      "data_size": "0x9a000",
      "bss_size": "0xd1000"
    }
  },
  "peer_235_core3": {
    "relative_source": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4",
    "compressed_size": 401810,
    "compressed_sha256": "794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080",
    "decompressed_size": 798720,
    "decompressed_sha256": "c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a",
    "nro_header": {
      "magic": "0x304f524e",
      "version": 0,
      "size": "0xc3000",
      "flags": 1,
      "text_off": "0x0",
      "text_size": "0x1a000",
      "ro_off": "0x1a000",
      "ro_size": "0xa6000",
      "data_off": "0xc0000",
      "data_size": "0x3000",
      "bss_size": "0x5c000"
    }
  },
  "webkit_235_core3": {
    "relative_source": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
    "compressed_size": 16406094,
    "compressed_sha256": "fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295",
    "decompressed_size": 34684928,
    "decompressed_sha256": "fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892",
    "nro_header": {
      "magic": "0x304f524e",
      "version": 0,
      "size": "0x2114000",
      "flags": 1,
      "text_off": "0x0",
      "text_size": "0x1aa4000",
      "ro_off": "0x1aa4000",
      "ro_size": "0x499000",
      "data_off": "0x1f3d000",
      "data_size": "0x1d7000",
      "bss_size": "0x2a000"
    }
  },
  "oss_235_core3": {
    "relative_source": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4",
    "compressed_size": 5154969,
    "compressed_sha256": "513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7",
    "decompressed_size": 8634368,
    "decompressed_sha256": "59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9",
    "nro_header": {
      "magic": "0x304f524e",
      "version": 0,
      "size": "0x83c000",
      "flags": 1,
      "text_off": "0x0",
      "text_size": "0x5d6000",
      "ro_off": "0x5d6000",
      "ro_size": "0x1cc000",
      "data_off": "0x7a2000",
      "data_size": "0x9a000",
      "bss_size": "0xd1000"
    }
  }
}

=== PEER_WKC 23.6.0 +0xa0 SCAN ===
{
  "module_size": 798720,
  "text_range": "[0x0, 0x1a000)",
  "ldr_xN_xM_0xa0_count": 2,
  "ldr_xN_xM_0xa0": [
    {
      "addr": "0xb964",
      "insn": "ldr x6, [x8, #0xa0]"
    },
    {
      "addr": "0x18fa4",
      "insn": "ldr x17, [x16, #0xa0]"
    }
  ],
  "ldr_then_blr_same_reg_count": 0,
  "ldr_then_blr": [],
  "total_blr_count": 0,
  "total_blr": [],
  "total_br_count": 35,
  "total_br": [
    {
      "addr": "0x1014",
      "op": "x0"
    },
    {
      "addr": "0x1030",
      "op": "x1"
    },
    {
      "addr": "0x104c",
      "op": "x2"
    },
    {
      "addr": "0x1068",
      "op": "x3"
    },
    {
      "addr": "0x1084",
      "op": "x4"
    },
    {
      "addr": "0x10a0",
      "op": "x5"
    },
    {
      "addr": "0x10bc",
      "op": "x6"
    },
    {
      "addr": "0x10d8",
      "op": "x7"
    },
    {
      "addr": "0x10f4",
      "op": "x8"
    },
    {
      "addr": "0x1110",
      "op": "x9"
    },
    {
      "addr": "0x112c",
      "op": "x10"
    },
    {
      "addr": "0x1148",
      "op": "x11"
    },
    {
      "addr": "0x1164",
      "op": "x12"
    },
    {
      "addr": "0x1180",
      "op": "x13"
    },
    {
      "addr": "0x119c",
      "op": "x14"
    },
    {
      "addr": "0x11b8",
      "op": "x15"
    },
    {
      "addr": "0x11d4",
      "op": "x16"
    },
    {
      "addr": "0x11f0",
      "op": "x17"
    },
    {
      "addr": "0x120c",
      "op": "x19"
    },
    {
      "addr": "0x1228",
      "op": "x20"
    },
    {
      "addr": "0x1244",
      "op": "x21"
    },
    {
      "addr": "0x1260",
      "op": "x22"
    },
    {
      "addr": "0x127c",
      "op": "x23"
    },
    {
      "addr": "0x1298",
      "op": "x24"
    },
    {
      "addr": "0x12b4",
      "op": "x25"
    },
    {
      "addr": "0x12d0",
      "op": "x26"
    },
    {
      "addr": "0x12ec",
      "op": "x27"
    },
    {
      "addr": "0x1308",
      "op": "x28"
    },
    {
      "addr": "0x1324",
      "op": "x29"
    },
    {
      "addr": "0x1340",
      "op": "x30"
    },
    {
      "addr": "0x152c",
      "op": "x16"
    },
    {
      "addr": "0x164c",
      "op": "x16"
    },
    {
      "addr": "0x15964",
      "op": "x10"
    },
    {
      "addr": "0x15c60",
      "op": "x10"
    },
    {
      "addr": "0x15eec",
      "op": "x10"
    }
  ]
}
```

---

## Area 2 - Disassembly of every genuine dispatch

**Status: DONE. Candidate ("genuine +0xa0 dispatch proven with blr + writer"): REFUTED.** There are **zero** `blr`-based `+0xa0` dispatches in `peer_wkc` 23.6.0. The two `+0xa0` load sites are disassembled verbatim below:

- Site A `0xb964` (`ldr x6,[x8,#0xa0]`): a CFI-guarded indirect-call thunk. It loads `x6` from `[x8,#0xa0]`, null-checks it, moves it to `x17`, and tail-branches to the CFI dispatcher `0x11dc`, which checks the type tag at `[x17,#-4] == 0xe7ffdefe` and then does `br x17`. This is an indirect transfer through field `+0xa0` via the CFI dispatcher (a `b`/`br`, **not** a `blr`). No `BL` caller of `0xb964` and no in-module writer of `[x8,#0xa0]` was found; the six `str/stp` instructions mentioning `#0xa0` are stack (`sp`/`x29`) or vector/other-base stores unrelated to `x8`. Whether `x8` is a vtable pointer and who writes `+0xa0` is **UNRESOLVED** from `peer_wkc` alone.
- Site B `0x18fa4` (`ldr x17,[x16,#0xa0]`): an import/PLT stub entry (`adrp x16,#0xc1000; ldr x17,[x16,#0xa0]; add x16,x16,#0xa0; b #0x11dc`). It loads GOT slot `+0xa0`; it is not a vtable call and is not followed by `blr`.

CFI dispatcher `0x11dc` is shown for completeness. Per the verdict rule, neither site is a genuine `blr` `+0xa0` vtable call, so no dispatch is CONFIRMED.

### Script (`area2_disasm.py`)

```
import os, struct, json
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

HERE = os.path.dirname(os.path.abspath(__file__))
peer = open(os.path.join(HERE, "peer_236_core3.nro"), "rb").read()
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)

def block(start, end):
    out = []
    for i in MD.disasm(peer[start:end], start):
        out.append("%#x  %s %s" % (i.address, i.mnemonic, i.op_str))
    return {"start": hex(start), "end_exclusive": hex(end), "length": end - start, "lines": out}

# Site 1: 0xb964 context (thunk) -> disassemble its own function region
b1 = block(0xb964, 0xb97c)
# Site 2: 0x18fa4 PLT/import stub context
b2 = block(0x18f90, 0x18fb0)
# CFI dispatcher that both `b #0x11dc` sites reach
b3 = block(0x11dc, 0x11f8)
# Find writer of [x?, #0xa0] anywhere in module
writers = []
for a in range(0, len(peer) - 3, 4):
    for i in MD.disasm(peer[a:a+4], a):
        if i.mnemonic in ("str", "stp", "stur") and "#0xa0]" in i.op_str:
            writers.append("%#x  %s %s" % (a, i.mnemonic, i.op_str))

print("=== SITE A 0xb964 (indirect thunk through field +0xa0) ===")
print(json.dumps(b1, indent=2))
print("=== SITE B 0x18fa4 (import/PLT stub slot +0xa0) ===")
print(json.dumps(b2, indent=2))
print("=== CFI DISPATCHER 0x11dc ===")
print(json.dumps(b3, indent=2))
print("=== ALL str/stp with [#0xa0] in peer 23.6.0 ===")
print(json.dumps(writers, indent=2))
```

### Command

```
.venv/Scripts/python.exe area2_disasm.py
```

### Raw output

```
=== SITE A 0xb964 (indirect thunk through field +0xa0) ===
{
  "start": "0xb964",
  "end_exclusive": "0xb97c",
  "length": 24,
  "lines": [
    "0xb964  ldr x6, [x8, #0xa0]",
    "0xb968  cbz x6, #0xb974",
    "0xb96c  mov x17, x6",
    "0xb970  b #0x11dc",
    "0xb974  mov x0, xzr",
    "0xb978  ret "
  ]
}
=== SITE B 0x18fa4 (import/PLT stub slot +0xa0) ===
{
  "start": "0x18f90",
  "end_exclusive": "0x18fb0",
  "length": 32,
  "lines": [
    "0x18f90  adrp x16, #0xc1000",
    "0x18f94  ldr x17, [x16, #0x98]",
    "0x18f98  add x16, x16, #0x98",
    "0x18f9c  b #0x11dc",
    "0x18fa0  adrp x16, #0xc1000",
    "0x18fa4  ldr x17, [x16, #0xa0]",
    "0x18fa8  add x16, x16, #0xa0",
    "0x18fac  b #0x11dc"
  ]
}
=== CFI DISPATCHER 0x11dc ===
{
  "start": "0x11dc",
  "end_exclusive": "0x11f8",
  "length": 28,
  "lines": [
    "0x11dc  ldur w13, [x17, #-4]",
    "0x11e0  mov x14, #0xdefe",
    "0x11e4  movk x14, #0xe7ff, lsl #16",
    "0x11e8  cmp w13, w14",
    "0x11ec  b.ne #0x11f4",
    "0x11f0  br x17",
    "0x11f4  udf #0xdead"
  ]
}
=== ALL str/stp with [#0xa0] in peer 23.6.0 ===
[
  "0x536c  str x24, [sp, #0xa0]",
  "0x6384  stp x29, x30, [sp, #0xa0]",
  "0x67b8  stp x22, x21, [sp, #0xa0]",
  "0x5d7ec  stp d9, d27, [x8, #0xa0]",
  "0x7d1b4  stp w19, w10, [x12, #0xa0]!",
  "0x7e178  stp s20, s4, [x5, #0xa0]"
]
```

---

## Area 3 - Notifier byte comparison 23.5.0 vs 23.6.0

**Status: DONE. Candidate ("23.6.0 notifier same as 23.5.0"): CONFIRMED.**

- Compressed sources: both 401,810 bytes, SHA-256 `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` (identical).
- Decompressed images: both 798,720 bytes, SHA-256 `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` (identical).
- Differing byte count over the full image: **0**; differing ranges: none.
- Notifier window `0xc2bc..0xc3a0` (length `0xe4` = 228 bytes): identical, SHA-256 `0be1d1b7b881ed59628b5ae18f79901a9812bd3bba476ed1a7d2cca0b3aa66ef` for both versions; 0 differing bytes.

### Script (`area3_compare.py`)

```
import os, struct, hashlib, json
import lz4.block

HERE = os.path.dirname(os.path.abspath(__file__))
SWITCH = os.path.abspath(os.path.join(HERE, "..", "..", "switch"))

P236 = "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4"
P235 = "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4"

def dec(rel):
    p = os.path.join(SWITCH, rel)
    d = open(p, "rb").read()
    size = struct.unpack_from("<I", d, 0)[0]
    out = lz4.block.decompress(d[4:], uncompressed_size=size)
    return d, out

c236, a = dec(P236)
c235, b = dec(P235)

print("=== SOURCE COMPRESSED .nro.lz4 ===")
print(json.dumps({
  "236_relative": P236, "236_size": len(c236), "236_sha256": hashlib.sha256(c236).hexdigest(),
  "235_relative": P235, "235_size": len(c235), "235_sha256": hashlib.sha256(c235).hexdigest(),
  "compressed_identical": c236 == c235,
}, indent=2))

print("=== DECOMPRESSED peer_wkc ===")
print(json.dumps({
  "236_size": len(a), "236_sha256": hashlib.sha256(a).hexdigest(),
  "235_size": len(b), "235_sha256": hashlib.sha256(b).hexdigest(),
  "identical": a == b, "length_equal": len(a) == len(b),
}, indent=2))

# byte diff (full image and notifier window)
def diff_ranges(x, y):
    if len(x) != len(y):
        return None
    diff = [i for i in range(len(x)) if x[i] != y[i]]
    ranges = []
    for i in diff:
        if ranges and i == ranges[-1][1] + 1:
            ranges[-1][1] = i
        else:
            ranges.append([i, i])
    return {"differing_bytes": len(diff), "ranges": [[hex(s), hex(e)] for s, e in ranges]}

full = diff_ranges(a, b)
# notifier window 0xc2bc..0xc3a0 (length 0xe4)
s, e = 0xc2bc, 0xc3a0
na, nb = a[s:e], b[s:e]
print("=== NOTIFIER WINDOW 0xc2bc..0xc3a0 (len 0xe4) ===")
print(json.dumps({
  "window": [hex(s), hex(e), e - s],
  "236_window_sha256": hashlib.sha256(na).hexdigest(),
  "235_window_sha256": hashlib.sha256(nb).hexdigest(),
  "window_identical": na == nb,
  "window_diff": diff_ranges(na, nb),
}, indent=2))
print("=== FULL IMAGE DIFF ===")
print(json.dumps(full, indent=2))
print("=== CONCLUSION ===")
print("same" if (a == b and c236 == c235) else "different")
```

### Command

```
.venv/Scripts/python.exe area3_compare.py
```

### Raw output

```
=== SOURCE COMPRESSED .nro.lz4 ===
{
  "236_relative": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4",
  "236_size": 401810,
  "236_sha256": "794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080",
  "235_relative": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4",
  "235_size": 401810,
  "235_sha256": "794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080",
  "compressed_identical": true
}
=== DECOMPRESSED peer_wkc ===
{
  "236_size": 798720,
  "236_sha256": "c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a",
  "235_size": 798720,
  "235_sha256": "c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a",
  "identical": true,
  "length_equal": true
}
=== NOTIFIER WINDOW 0xc2bc..0xc3a0 (len 0xe4) ===
{
  "window": [
    "0xc2bc",
    "0xc3a0",
    228
  ],
  "236_window_sha256": "0be1d1b7b881ed59628b5ae18f79901a9812bd3bba476ed1a7d2cca0b3aa66ef",
  "235_window_sha256": "0be1d1b7b881ed59628b5ae18f79901a9812bd3bba476ed1a7d2cca0b3aa66ef",
  "window_identical": true,
  "window_diff": {
    "differing_bytes": 0,
    "ranges": []
  }
}
=== FULL IMAGE DIFF ===
{
  "differing_bytes": 0,
  "ranges": []
}
=== CONCLUSION ===
same
```

---

## Area 4 - Re-verify stack guard 0x594fe0 and notifier 0x11e864 / 0xf15b0

**Status: DONE.**

1. **Stack guard `0x594fe0` -> CONFIRMED in `webkit_wkc` 23.6.0.** The function at `0x594fe0` is the serializer sink; it does `sub sp,sp,#0x90` at `0x594ffc`, `mov w0,#0x4000` (16 KB) at `0x595030`, `bl 0x1a9dfe0` at `0x59503c`, then `tbz w0,#0,#0x595068`. Byte range compared/disassembled: `webkit_wkc` 23.6.0 `0x594fe0..0x595068` (exclusive), length 136 bytes. The 23.5.0 equivalent at `0x593f0c..0x593f94` has the same shape (`mov w0,#0x4000` at `0x593f5c`, `bl 0x1a9cb10` at `0x593f68`). Note the module is `webkit_wkc`, not `peer_wkc`.

2. **Notifier addresses `0x11e864` / `0xf15b0` -> CONFIRMED as `peer_wkc` BSS VAs; REFUTED as `webkit_wkc` fields.**
   - Notifier routine is in `peer_wkc` 23.6.0 at `0xc2bc..0xc3a0` (length `0xe4` = 228 bytes): `adrp x8,#0x11e000; ldr w8,[x8,#0x864]` at `0xc2e8`/`0xc2ec` (flag VA `0x11e864`), and `adrp x8,#0xf1000; ldr x1,[x8,#0x5b0]` at `0xc334`/`0xc338` (slot VA `0xf15b0`). Setter `0xc244` stores `x0` to `[x8,#0x5b0]`; flag OR-setter `0x134d0`; init `0x12754` clears `[x8,#0x864]`.
   - `peer_wkc` mapped image is `[0x0,0x11f000)` (`0xc3000` file + `0x5c000` BSS). Both `0x11e864` and `0xf15b0` lie in `peer_wkc` BSS `[0xc3000,0x11f000)` (so they are zero-initialised linked VAs, not file offsets).
   - Xrefs: `peer_wkc` has 24 references to `0x11e864` and 5 to `0xf15b0`; `webkit_wkc` 23.6.0 has **0** references to either VA. In `webkit_wkc`, `0x11e864` and `0xf15b0` fall inside its text segment (`text_size=0x1aa5000`) and are ordinary code bytes (`a3c300d1e5630091a0835ef8e6e30091...` and `fedeffe7d19f40d3f0030091317e129b...`), not notifier fields. Therefore the carried "webkit_wkc carried item" attribution for these two addresses does not check out; the correct module is `peer_wkc`.

### Script (`area4_reverify.py`)

```
import os, struct, json
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

HERE = os.path.dirname(os.path.abspath(__file__))
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
web36 = open(os.path.join(HERE, "webkit_236_core3.nro"), "rb").read()
web35 = open(os.path.join(HERE, "webkit_235_core3.nro"), "rb").read()
peer36 = open(os.path.join(HERE, "peer_236_core3.nro"), "rb").read()

def block(buf, start, end):
    out = []
    for i in MD.disasm(buf[start:end], start):
        out.append("%#x  %s %s" % (i.address, i.mnemonic, i.op_str))
    return {"start": hex(start), "end_exclusive": hex(end), "length": end - start, "lines": out}

def nro_fields(img):
    f = struct.unpack_from("<12I", img, 0x10)
    return {"size": f[2], "text_size": f[5], "ro_off": f[6], "ro_size": f[7],
            "data_off": f[8], "data_size": f[9], "bss_size": f[10]}

hdr36 = nro_fields(web36)
hdr35 = nro_fields(web35)
hdrp = nro_fields(peer36)

print("=== HEADER FIELDS ===")
print(json.dumps({"webkit_236": {k: hex(v) for k, v in hdr36.items()},
                  "webkit_235": {k: hex(v) for k, v in hdr35.items()},
                  "peer_236": {k: hex(v) for k, v in hdrp.items()}}, indent=2))

print("=== AREA4 item 1: stack guard, webkit_wkc 23.6.0 @0x594fe0 ===")
print(json.dumps(block(web36, 0x594fe0, 0x595068), indent=2))

print("=== AREA4 item 1 comparison: webkit_wkc 23.5.0 @0x593f0c ===")
print(json.dumps(block(web35, 0x593f0c, 0x593f94), indent=2))

print("=== AREA4 item 2: peer_wkc 23.6.0 notifier 0xc2bc..0xc3a0 (len 0xe4) ===")
print(json.dumps(block(peer36, 0xc2bc, 0xc3a0), indent=2))

print("=== AREA4 item 2 writers/readers in peer_wkc 23.6.0 ===")
# setter 0xc244, force flag OR-setter 0x134d0, init 0x12754
print(json.dumps({
  "setter_0xc244": block(peer36, 0xc244, 0xc258)["lines"],
  "forceflag_setter_0x134d0": block(peer36, 0x134d0, 0x134e8)["lines"],
  "init_0x12754": block(peer36, 0x12740, 0x1275c)["lines"],
}, indent=2))

print("=== AREA4 item 2: module attribution for VA 0x11e864 / 0xf15b0 ===")
# peer BSS image range
peer_img_end = hdrp["size"] + hdrp["bss_size"]
web_text_end = hdr36["text_size"]
def refs(buf, target):
    res = []
    N = len(buf)
    for a in range(0, N - 7, 4):
        w = struct.unpack_from("<I", buf, a)[0]
        if (w & 0x9F000000) != 0x90000000:
            continue
        rd = w & 31
        immlo = (w >> 29) & 3; immhi = (w >> 5) & 0x7FFFF
        imm = (((immhi << 2) | immlo) ^ (1 << 20)) - (1 << 20)
        page = (a & ~0xfff) + (imm << 12)
        for j in range(a + 4, min(a + 20, N - 3), 4):
            w2 = struct.unpack_from("<I", buf, j)[0]
            if (w2 & 0xFFC00000) in (0xF9400000, 0xF9000000, 0xB9400000, 0xB9000000) and ((w2 >> 5) & 31) == rd:
                scale = 8 if (w2 & 0xFFC00000) in (0xF9400000, 0xF9000000) else 4
                va = page + ((w2 >> 10) & 0xfff) * scale
                if va == target:
                    res.append({"adrp": hex(a), "mem_insn": hex(j), "word": hex(w2),
                                "kind": "ldr" if (w2 & 0x00400000) else "str"})
                break
    return res

attr = {
  "peer_236_image_range": "[0x0, 0x%x)" % peer_img_end,
  "peer_236_bss_range": "[0x%x, 0x%x)" % (hdrp["size"], peer_img_end),
  "webkit_236_text_range": "[0x0, 0x%x)" % web_text_end,
  "0x11e864_in_peer_bss": hdrp["size"] <= 0x11e864 < peer_img_end,
  "0xf15b0_in_peer_bss": hdrp["size"] <= 0xf15b0 < peer_img_end,
  "peer_refs_0x11e864_count": len(refs(peer36, 0x11e864)),
  "peer_refs_0x11e864_sample": refs(peer36, 0x11e864)[:6],
  "peer_refs_0xf15b0_count": len(refs(peer36, 0xf15b0)),
  "peer_refs_0xf15b0": refs(peer36, 0xf15b0),
  "webkit_refs_0x11e864_count": len(refs(web36, 0x11e864)),
  "webkit_refs_0xf15b0_count": len(refs(web36, 0xf15b0)),
  "webkit_0x11e864_within_webkit_text": 0x11e864 < web_text_end,
  "webkit_0xf15b0_within_webkit_text": 0xf15b0 < web_text_end,
  "webkit_bytes_0x11e864_16": web36[0x11e864:0x11e864+16].hex(),
  "webkit_bytes_0xf15b0_16": web36[0xf15b0:0xf15b0+16].hex(),
}
print(json.dumps(attr, indent=2))
```

### Command

```
.venv/Scripts/python.exe area4_reverify.py
```

### Raw output

```
=== HEADER FIELDS ===
{
  "webkit_236": {
    "size": "0x2115000",
    "text_size": "0x1aa5000",
    "ro_off": "0x1aa5000",
    "ro_size": "0x499000",
    "data_off": "0x1f3e000",
    "data_size": "0x1d7000",
    "bss_size": "0x2a000"
  },
  "webkit_235": {
    "size": "0x2114000",
    "text_size": "0x1aa4000",
    "ro_off": "0x1aa4000",
    "ro_size": "0x499000",
    "data_off": "0x1f3d000",
    "data_size": "0x1d7000",
    "bss_size": "0x2a000"
  },
  "peer_236": {
    "size": "0xc3000",
    "text_size": "0x1a000",
    "ro_off": "0x1a000",
    "ro_size": "0xa6000",
    "data_off": "0xc0000",
    "data_size": "0x3000",
    "bss_size": "0x5c000"
  }
}
=== AREA4 item 1: stack guard, webkit_wkc 23.6.0 @0x594fe0 ===
{
  "start": "0x594fe0",
  "end_exclusive": "0x595068",
  "length": 136,
  "lines": [
    "0x594fe0  ubfx x17, x30, #0, #0x28",
    "0x594fe4  mov x16, sp",
    "0x594fe8  mul x17, x17, x18",
    "0x594fec  crc32x w17, w16, x17",
    "0x594ff0  mul x17, x17, x18",
    "0x594ff4  crc32x w17, wzr, x17",
    "0x594ff8  eor x30, x30, x17, lsl #40",
    "0x594ffc  sub sp, sp, #0x90",
    "0x595000  stp x29, x30, [sp, #0x30]",
    "0x595004  stp x28, x27, [sp, #0x40]",
    "0x595008  stp x26, x25, [sp, #0x50]",
    "0x59500c  stp x24, x23, [sp, #0x60]",
    "0x595010  stp x22, x21, [sp, #0x70]",
    "0x595014  stp x20, x19, [sp, #0x80]",
    "0x595018  add x29, sp, #0x30",
    "0x59501c  mov w22, w2",
    "0x595020  mov x19, x1",
    "0x595024  mov x20, x0",
    "0x595028  mov x1, sp",
    "0x59502c  sub x2, x29, #8",
    "0x595030  mov w0, #0x4000",
    "0x595034  mov x21, x4",
    "0x595038  mov x24, x3",
    "0x59503c  bl #0x1a9dfe0",
    "0x595040  tbz w0, #0, #0x595068",
    "0x595044  ldr x1, [sp]",
    "0x595048  adrp x3, #0x1b39000",
    "0x59504c  add x3, x3, #0x1be",
    "0x595050  ldur x2, [x29, #-8]",
    "0x595054  adrp x5, #0x1b57000",
    "0x595058  add x5, x5, #0xf47",
    "0x59505c  mov w0, #0x4000",
    "0x595060  mov w4, #0xda",
    "0x595064  bl #0x1a9dff0"
  ]
}
=== AREA4 item 1 comparison: webkit_wkc 23.5.0 @0x593f0c ===
{
  "start": "0x593f0c",
  "end_exclusive": "0x593f94",
  "length": 136,
  "lines": [
    "0x593f0c  ubfx x17, x30, #0, #0x28",
    "0x593f10  mov x16, sp",
    "0x593f14  mul x17, x17, x18",
    "0x593f18  crc32x w17, w16, x17",
    "0x593f1c  mul x17, x17, x18",
    "0x593f20  crc32x w17, wzr, x17",
    "0x593f24  eor x30, x30, x17, lsl #40",
    "0x593f28  sub sp, sp, #0x90",
    "0x593f2c  stp x29, x30, [sp, #0x30]",
    "0x593f30  stp x28, x27, [sp, #0x40]",
    "0x593f34  stp x26, x25, [sp, #0x50]",
    "0x593f38  stp x24, x23, [sp, #0x60]",
    "0x593f3c  stp x22, x21, [sp, #0x70]",
    "0x593f40  stp x20, x19, [sp, #0x80]",
    "0x593f44  add x29, sp, #0x30",
    "0x593f48  mov w22, w2",
    "0x593f4c  mov x19, x1",
    "0x593f50  mov x20, x0",
    "0x593f54  mov x1, sp",
    "0x593f58  sub x2, x29, #8",
    "0x593f5c  mov w0, #0x4000",
    "0x593f60  mov x21, x4",
    "0x593f64  mov x24, x3",
    "0x593f68  bl #0x1a9cb10",
    "0x593f6c  tbz w0, #0, #0x593f94",
    "0x593f70  ldr x1, [sp]",
    "0x593f74  adrp x3, #0x1b38000",
    "0x593f78  add x3, x3, #0x1be",
    "0x593f7c  ldur x2, [x29, #-8]",
    "0x593f80  adrp x5, #0x1b56000",
    "0x593f84  add x5, x5, #0xf4f",
    "0x593f88  mov w0, #0x4000",
    "0x593f8c  mov w4, #0xda",
    "0x593f90  bl #0x1a9cb20"
  ]
}
=== AREA4 item 2: peer_wkc 23.6.0 notifier 0xc2bc..0xc3a0 (len 0xe4) ===
{
  "start": "0xc2bc",
  "end_exclusive": "0xc3a0",
  "length": 228,
  "lines": [
    "0xc2bc  ubfx x17, x30, #0, #0x28",
    "0xc2c0  mov x16, sp",
    "0xc2c4  mul x17, x17, x18",
    "0xc2c8  crc32x w17, w16, x17",
    "0xc2cc  mul x17, x17, x18",
    "0xc2d0  crc32x w17, wzr, x17",
    "0xc2d4  eor x30, x30, x17, lsl #40",
    "0xc2d8  sub sp, sp, #0x1b0",
    "0xc2dc  stp x29, x30, [sp, #0x190]",
    "0xc2e0  stp x28, x19, [sp, #0x1a0]",
    "0xc2e4  add x29, sp, #0x190",
    "0xc2e8  adrp x8, #0x11e000",
    "0xc2ec  ldr w8, [x8, #0x864]",
    "0xc2f0  cbz w8, #0xc320",
    "0xc2f4  ldp x28, x19, [sp, #0x1a0]",
    "0xc2f8  ldp x29, x30, [sp, #0x190]",
    "0xc2fc  add sp, sp, #0x1b0",
    "0xc300  ubfx x17, x30, #0, #0x28",
    "0xc304  mov x16, sp",
    "0xc308  mul x17, x17, x18",
    "0xc30c  crc32x w17, w16, x17",
    "0xc310  mul x17, x17, x18",
    "0xc314  crc32x w17, wzr, x17",
    "0xc318  eor x30, x30, x17, lsl #40",
    "0xc31c  b #0x198a0",
    "0xc320  mov x19, x0",
    "0xc324  mov x0, sp",
    "0xc328  mov w1, #0x32",
    "0xc32c  mov w2, #1",
    "0xc330  bl #0x195a0",
    "0xc334  adrp x8, #0xf1000",
    "0xc338  ldr x1, [x8, #0x5b0]",
    "0xc33c  cbz x1, #0xc374",
    "0xc340  mov x0, x19",
    "0xc344  ldp x28, x19, [sp, #0x1a0]",
    "0xc348  ldp x29, x30, [sp, #0x190]",
    "0xc34c  add sp, sp, #0x1b0",
    "0xc350  ubfx x17, x30, #0, #0x28",
    "0xc354  mov x16, sp",
    "0xc358  mul x17, x17, x18",
    "0xc35c  crc32x w17, w16, x17",
    "0xc360  mul x17, x17, x18",
    "0xc364  crc32x w17, wzr, x17",
    "0xc368  eor x30, x30, x17, lsl #40",
    "0xc36c  mov x17, x1",
    "0xc370  b #0x11dc",
    "0xc374  ldp x28, x19, [sp, #0x1a0]",
    "0xc378  ldp x29, x30, [sp, #0x190]",
    "0xc37c  add sp, sp, #0x1b0",
    "0xc380  ubfx x17, x30, #0, #0x28",
    "0xc384  mov x16, sp",
    "0xc388  mul x17, x17, x18",
    "0xc38c  crc32x w17, w16, x17",
    "0xc390  mul x17, x17, x18",
    "0xc394  crc32x w17, wzr, x17",
    "0xc398  eor x30, x30, x17, lsl #40",
    "0xc39c  ret "
  ]
}
=== AREA4 item 2 writers/readers in peer_wkc 23.6.0 ===
{
  "setter_0xc244": [
    "0xc244  adrp x8, #0xf1000",
    "0xc248  str x0, [x8, #0x5b0]",
    "0xc24c  ret "
  ],
  "forceflag_setter_0x134d0": [
    "0x134d0  adrp x8, #0x11e000",
    "0x134d4  ldr w9, [x8, #0x864]",
    "0x134d8  orr w9, w9, w0",
    "0x134dc  str w9, [x8, #0x864]",
    "0x134e0  ret "
  ],
  "init_0x12754": [
    "0x12740  bl #0x19970",
    "0x12744  adrp x8, #0x11e000",
    "0x12748  adrp x0, #0x11e000",
    "0x1274c  add x0, x0, #0x868",
    "0x12750  mov x1, xzr",
    "0x12754  str wzr, [x8, #0x864]",
    "0x12758  bl #0x19550"
  ]
}
=== AREA4 item 2: module attribution for VA 0x11e864 / 0xf15b0 ===
{
  "peer_236_image_range": "[0x0, 0x11f000)",
  "peer_236_bss_range": "[0xc3000, 0x11f000)",
  "webkit_236_text_range": "[0x0, 0x1aa5000)",
  "0x11e864_in_peer_bss": true,
  "0xf15b0_in_peer_bss": true,
  "peer_refs_0x11e864_count": 24,
  "peer_refs_0x11e864_sample": [
    {
      "adrp": "0x8818",
      "mem_insn": "0x8820",
      "word": "0xb9486508",
      "kind": "ldr"
    },
    {
      "adrp": "0x8864",
      "mem_insn": "0x8868",
      "word": "0xb9486508",
      "kind": "ldr"
    },
    {
      "adrp": "0x88ac",
      "mem_insn": "0x88b4",
      "word": "0xb9486508",
      "kind": "ldr"
    },
    {
      "adrp": "0x8918",
      "mem_insn": "0x8920",
      "word": "0xb9486508",
      "kind": "ldr"
    },
    {
      "adrp": "0x8984",
      "mem_insn": "0x898c",
      "word": "0xb9486508",
      "kind": "ldr"
    },
    {
      "adrp": "0x89f8",
      "mem_insn": "0x8a00",
      "word": "0xb9486508",
      "kind": "ldr"
    }
  ],
  "peer_refs_0xf15b0_count": 5,
  "peer_refs_0xf15b0": [
    {
      "adrp": "0xc030",
      "mem_insn": "0xc034",
      "word": "0xf902d91f",
      "kind": "str"
    },
    {
      "adrp": "0xc0f4",
      "mem_insn": "0xc0f8",
      "word": "0xf902d91f",
      "kind": "str"
    },
    {
      "adrp": "0xc198",
      "mem_insn": "0xc19c",
      "word": "0xf902d91f",
      "kind": "str"
    },
    {
      "adrp": "0xc244",
      "mem_insn": "0xc248",
      "word": "0xf902d900",
      "kind": "str"
    },
    {
      "adrp": "0xc334",
      "mem_insn": "0xc338",
      "word": "0xf942d901",
      "kind": "ldr"
    }
  ],
  "webkit_refs_0x11e864_count": 0,
  "webkit_refs_0xf15b0_count": 0,
  "webkit_0x11e864_within_webkit_text": true,
  "webkit_0xf15b0_within_webkit_text": true,
  "webkit_bytes_0x11e864_16": "a3c300d1e5630091a0835ef8e6e30091",
  "webkit_bytes_0xf15b0_16": "fedeffe7d19f40d3f0030091317e129b"
}
```

---

## Area 5 - Re-run the 3,181-signature cross-version claim on core_3

**Status: PARTIAL. Candidate ("3,181 signature hits, identical across core_3, 0 in core_0"): UNRESOLVED for the exact stated rule; the 7-size subset is CONFIRMED.**

Literal stated signature: at address `A`, `cbnz` with target `A+12`; at `A+4`, `movz w0,#size` (Rd=0, shift 0); at `A+8`, a `BL`. Results:

| Image (core) | Decompressed SHA-256 | Literal 3-insn total | Subset `{0x18,0x28,0x38,0x40,0x48,0x60,0x90}` total |
|---|---|---:|---:|
| `webkit_wkc` 23.6.0 `core_3` | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | **9,921** | **3,181** |
| `webkit_wkc` 23.5.0 `core_3` | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | **9,920** | **3,181** |
| `webkit_wkc` 23.0.0 `core_3` | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | **9,922** | **3,181** |
| `webkit_wkc` 23.6.0 `core_0` | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | 0 | 0 |
| `webkit_wkc` 23.5.0 `core_0` | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | 0 | 0 |
| `webkit_wkc` 23.0.0 `core_0` | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` | 0 | 0 |

The 7-size subset histogram is identical in all three `core_3` images and matches the prior report exactly: `0x18:1595, 0x28:663, 0x38:456, 0x40:186, 0x48:119, 0x60:138, 0x90:24` (sum 3,181). `core_0` gives 0 for both the literal rule and the subset.

**Exact blocker:** the prior sweep tool `scratchpad/sweep.py` and any list/rule that restricts the signature to the 7 allocation sizes `{0x18,0x28,0x38,0x40,0x48,0x60,0x90}` is not present in the local material. The stated 3-instruction rule alone yields 9,921/9,920/9,922, so the exact 3,181 number is not reproducible from the stated rule; it is reproducible only by adding that undocumented size filter. Per the deployment correction, Area 5 is marked UNRESOLVED for the exact 3,181 set.

### Script (`area5_signature.py`)

```
import os, struct, json, hashlib
from collections import Counter
import lz4.block

HERE = os.path.dirname(os.path.abspath(__file__))
SWITCH = os.path.abspath(os.path.join(HERE, "..", "..", "switch"))

WEB236 = "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4"
IMAGES = {
  "core_3_23.6.0": WEB236,
  "core_3_23.5.0": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
  "core_3_23.0.0": "BrowserDll/BrowserDll_23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
  "core_0_23.6.0": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4",
  "core_0_23.5.0": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4",
  "core_0_23.0.0": "BrowserDll/BrowserDll_23.0.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4",
}
REPORTED_SIZES = {0x18, 0x28, 0x38, 0x40, 0x48, 0x60, 0x90}

def dec(rel):
    p = os.path.join(SWITCH, rel)
    d = open(p, "rb").read()
    size = struct.unpack_from("<I", d, 0)[0]
    out = lz4.block.decompress(d[4:], uncompressed_size=size)
    assert out[0x10:0x14] == b"NRO0"
    return out

def word(b, a): return struct.unpack_from("<I", b, a)[0]

def bl_target(w, pc):
    if (w & 0xFC000000) == 0x94000000:
        imm = w & 0x03FFFFFF
        if imm & 0x02000000: imm -= 0x04000000
        return pc + (imm << 2)
    return None

def cbnz_target(w, pc):
    if (w & 0x7F000000) == 0x35000000:
        imm = (w >> 5) & 0x7FFFF
        if imm & 0x40000: imm -= 0x80000
        return pc + (imm << 2)
    return None

def sweep(buf, text_end, bl_filter=None):
    total = 0
    hist = Counter()
    seven = Counter()
    for a in range(0, min(text_end, len(buf)) - 11, 4):
        w0 = word(buf, a)
        if cbnz_target(w0, a) != a + 12:
            continue
        w1 = word(buf, a + 4)
        # MOVZ w0, #imm16 with shift 0 (Rd=0, sf=0, opc=10, hw=0)
        if (w1 & 0xFF800000) != 0x52800000 or (w1 & 0x1F) != 0 or ((w1 >> 21) & 3) != 0:
            continue
        bt = bl_target(word(buf, a + 8), a + 8)
        if bt is None:
            continue
        if bl_filter is not None and bt != bl_filter:
            continue
        size = (w1 >> 5) & 0xFFFF
        total += 1
        hist[size] += 1
        if size in REPORTED_SIZES:
            seven[size] += 1
    return total, hist, seven

print("=== AREA 5: signature re-run (cbnz skip / movz w0,#size / bl PLT) ===")
out = {}
for name, rel in IMAGES.items():
    img = dec(rel)
    hdr = struct.unpack_from("<12I", img, 0x10)
    text_size = hdr[5]
    total, hist, seven = sweep(img, text_size)
    # also restrict BL to the notifier stub found in 23.6.0 core_3 (0x1a9e260)
    total_stub, hist_stub, seven_stub = sweep(img, text_size, bl_filter=0x1a9e260 if "23.6.0" in name and "core_3" in name else None) if ("23.6.0" in name and "core_3" in name) else (None, None, None)
    out[name] = {
      "relative": rel,
      "decompressed_size": len(img),
      "decompressed_sha256": hashlib.sha256(img).hexdigest(),
      "text_size": hex(text_size),
      "stated_signature_total": total,
      "stated_signature_size_histogram": {hex(k): v for k, v in sorted(hist.items())},
      "subset_reported_7_sizes_total": sum(seven.values()),
      "subset_reported_7_sizes_histogram": {hex(k): v for k, v in sorted(seven.items())},
    }
print(json.dumps(out, indent=2))
```

### Command

```
.venv/Scripts/python.exe area5_signature.py
```

### Raw output

```
=== AREA 5: signature re-run (cbnz skip / movz w0,#size / bl PLT) ===
{
  "core_3_23.6.0": {
    "relative": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
    "decompressed_size": 34689024,
    "decompressed_sha256": "40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3",
    "text_size": "0x1aa5000",
    "stated_signature_total": 9921,
    "stated_signature_size_histogram": {
      "0x1": 7,
      "0x4": 14,
      "0x8": 271,
      "0xc": 8,
      "0x10": 1384,
      "0x11": 47,
      "0x12": 4,
      "0x13": 7,
      "0x14": 64,
      "0x15": 5,
      "0x16": 10,
      "0x17": 8,
      "0x18": 1595,
      "0x19": 9,
      "0x1a": 4,
      "0x1b": 10,
      "0x1c": 4,
      "0x1d": 4,
      "0x1e": 3,
      "0x1f": 5,
      "0x20": 766,
      "0x21": 3,
      "0x22": 6,
      "0x23": 5,
      "0x24": 4,
      "0x25": 10,
      "0x26": 4,
      "0x27": 3,
      "0x28": 663,
      "0x29": 7,
      "0x2a": 5,
      "0x2b": 9,
      "0x2c": 17,
      "0x2d": 11,
      "0x2e": 14,
      "0x2f": 10,
      "0x30": 749,
      "0x31": 18,
      "0x32": 6,
      "0x33": 5,
      "0x34": 7,
      "0x35": 3,
      "0x36": 4,
      "0x37": 3,
      "0x38": 456,
      "0x39": 4,
      "0x3a": 3,
      "0x3b": 1,
      "0x3c": 2,
      "0x3e": 1,
      "0x3f": 1,
      "0x40": 186,
      "0x41": 1,
      "0x42": 2,
      "0x43": 2,
      "0x44": 4,
      "0x45": 3,
      "0x46": 1,
      "0x48": 119,
      "0x4b": 106,
      "0x4c": 5,
      "0x4e": 1,
      "0x4f": 1,
      "0x50": 469,
      "0x51": 2,
      "0x53": 3,
      "0x54": 2,
      "0x57": 2,
      "0x58": 166,
      "0x59": 1,
      "0x5a": 1,
      "0x5f": 1,
      "0x60": 138,
      "0x65": 2,
      "0x68": 50,
      "0x70": 325,
      "0x78": 65,
      "0x80": 51,
      "0x84": 1,
      "0x88": 73,
      "0x90": 24,
      "0x98": 138,
      "0xa0": 39,
      "0xa8": 46,
      "0xb0": 32,
      "0xb8": 61,
      "0xc0": 14,
      "0xc8": 18,
      "0xd0": 18,
      "0xd8": 20,
      "0xe0": 24,
      "0xe8": 25,
      "0xf0": 31,
      "0xf8": 15,
      "0x100": 36,
      "0x108": 22,
      "0x110": 25,
      "0x118": 18,
      "0x120": 29,
      "0x128": 29,
      "0x130": 24,
      "0x138": 22,
      "0x140": 16,
      "0x148": 27,
      "0x150": 16,
      "0x158": 14,
      "0x160": 648,
      "0x168": 17,
      "0x16c": 1,
      "0x170": 7,
      "0x178": 3,
      "0x180": 8,
      "0x188": 6,
      "0x190": 3,
      "0x1a0": 7,
      "0x1a8": 11,
      "0x1b0": 4,
      "0x1b8": 3,
      "0x1c0": 1,
      "0x1d0": 7,
      "0x1d8": 4,
      "0x1f0": 1,
      "0x1f8": 5,
      "0x200": 22,
      "0x208": 2,
      "0x228": 1,
      "0x230": 2,
      "0x238": 1,
      "0x240": 4,
      "0x248": 5,
      "0x250": 1,
      "0x268": 3,
      "0x270": 2,
      "0x278": 1,
      "0x280": 2,
      "0x288": 14,
      "0x290": 3,
      "0x2a8": 1,
      "0x2d8": 4,
      "0x338": 2,
      "0x340": 1,
      "0x368": 7,
      "0x378": 1,
      "0x3a8": 2,
      "0x3c8": 6,
      "0x3d8": 1,
      "0x3f0": 4,
      "0x3f8": 2,
      "0x408": 8,
      "0x418": 2,
      "0x420": 2,
      "0x430": 3,
      "0x448": 2,
      "0x458": 1,
      "0x480": 1,
      "0x4d0": 3,
      "0x500": 1,
      "0x510": 2,
      "0x518": 1,
      "0x548": 1,
      "0x5a8": 1,
      "0x5f0": 1,
      "0x600": 2,
      "0x6f8": 1,
      "0x788": 1,
      "0x798": 1,
      "0x800": 3,
      "0x808": 1,
      "0x810": 2,
      "0x818": 1,
      "0x958": 1,
      "0x9e8": 1,
      "0xa00": 2,
      "0xa18": 6,
      "0xa28": 14,
      "0xa30": 1,
      "0xa38": 3,
      "0xb18": 1,
      "0xb58": 1,
      "0xba8": 1,
      "0xc10": 1,
      "0xc88": 2,
      "0xcd0": 1,
      "0xd00": 1,
      "0xd60": 2,
      "0xe68": 3,
      "0xee8": 1,
      "0x1000": 157,
      "0x1060": 2,
      "0x1078": 1,
      "0x1080": 1,
      "0x1650": 1,
      "0x19e0": 1,
      "0x1a40": 1,
      "0x1a78": 1,
      "0x1ec0": 1,
      "0x1f40": 1,
      "0x2058": 1,
      "0x2724": 1,
      "0x3f30": 2,
      "0x4e34": 1,
      "0x5a20": 1,
      "0x8000": 2,
      "0xcc80": 4
    },
    "subset_reported_7_sizes_total": 3181,
    "subset_reported_7_sizes_histogram": {
      "0x18": 1595,
      "0x28": 663,
      "0x38": 456,
      "0x40": 186,
      "0x48": 119,
      "0x60": 138,
      "0x90": 24
    }
  },
  "core_3_23.5.0": {
    "relative": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
    "decompressed_size": 34684928,
    "decompressed_sha256": "fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892",
    "text_size": "0x1aa4000",
    "stated_signature_total": 9920,
    "stated_signature_size_histogram": {
      "0x1": 7,
      "0x4": 14,
      "0x8": 271,
      "0xc": 8,
      "0x10": 1383,
      "0x11": 47,
      "0x12": 4,
      "0x13": 7,
      "0x14": 64,
      "0x15": 5,
      "0x16": 10,
      "0x17": 8,
      "0x18": 1595,
      "0x19": 9,
      "0x1a": 4,
      "0x1b": 10,
      "0x1c": 4,
      "0x1d": 4,
      "0x1e": 3,
      "0x1f": 5,
      "0x20": 766,
      "0x21": 3,
      "0x22": 6,
      "0x23": 5,
      "0x24": 4,
      "0x25": 10,
      "0x26": 4,
      "0x27": 3,
      "0x28": 663,
      "0x29": 7,
      "0x2a": 5,
      "0x2b": 9,
      "0x2c": 17,
      "0x2d": 11,
      "0x2e": 14,
      "0x2f": 10,
      "0x30": 749,
      "0x31": 18,
      "0x32": 6,
      "0x33": 5,
      "0x34": 7,
      "0x35": 3,
      "0x36": 4,
      "0x37": 3,
      "0x38": 456,
      "0x39": 4,
      "0x3a": 3,
      "0x3b": 1,
      "0x3c": 2,
      "0x3e": 1,
      "0x3f": 1,
      "0x40": 186,
      "0x41": 1,
      "0x42": 2,
      "0x43": 2,
      "0x44": 4,
      "0x45": 3,
      "0x46": 1,
      "0x48": 119,
      "0x4b": 106,
      "0x4c": 5,
      "0x4e": 1,
      "0x4f": 1,
      "0x50": 469,
      "0x51": 2,
      "0x53": 3,
      "0x54": 2,
      "0x57": 2,
      "0x58": 166,
      "0x59": 1,
      "0x5a": 1,
      "0x5f": 1,
      "0x60": 138,
      "0x65": 2,
      "0x68": 50,
      "0x70": 325,
      "0x78": 65,
      "0x80": 51,
      "0x84": 1,
      "0x88": 73,
      "0x90": 24,
      "0x98": 138,
      "0xa0": 39,
      "0xa8": 46,
      "0xb0": 32,
      "0xb8": 61,
      "0xc0": 14,
      "0xc8": 18,
      "0xd0": 18,
      "0xd8": 20,
      "0xe0": 24,
      "0xe8": 25,
      "0xf0": 31,
      "0xf8": 15,
      "0x100": 36,
      "0x108": 22,
      "0x110": 25,
      "0x118": 18,
      "0x120": 29,
      "0x128": 29,
      "0x130": 24,
      "0x138": 22,
      "0x140": 16,
      "0x148": 27,
      "0x150": 16,
      "0x158": 14,
      "0x160": 648,
      "0x168": 17,
      "0x16c": 1,
      "0x170": 7,
      "0x178": 3,
      "0x180": 8,
      "0x188": 6,
      "0x190": 3,
      "0x1a0": 7,
      "0x1a8": 11,
      "0x1b0": 4,
      "0x1b8": 3,
      "0x1c0": 1,
      "0x1d0": 7,
      "0x1d8": 4,
      "0x1f0": 1,
      "0x1f8": 5,
      "0x200": 22,
      "0x208": 2,
      "0x228": 1,
      "0x230": 2,
      "0x238": 1,
      "0x240": 4,
      "0x248": 5,
      "0x250": 1,
      "0x268": 3,
      "0x270": 2,
      "0x278": 1,
      "0x280": 2,
      "0x288": 14,
      "0x290": 3,
      "0x2a8": 1,
      "0x2d8": 4,
      "0x338": 2,
      "0x340": 1,
      "0x368": 7,
      "0x378": 1,
      "0x3a8": 2,
      "0x3c8": 6,
      "0x3d8": 1,
      "0x3f0": 4,
      "0x3f8": 2,
      "0x408": 8,
      "0x418": 2,
      "0x420": 2,
      "0x430": 3,
      "0x448": 2,
      "0x458": 1,
      "0x480": 1,
      "0x4d0": 3,
      "0x500": 1,
      "0x510": 2,
      "0x518": 1,
      "0x548": 1,
      "0x5a8": 1,
      "0x5f0": 1,
      "0x600": 2,
      "0x6f8": 1,
      "0x788": 1,
      "0x798": 1,
      "0x800": 3,
      "0x808": 1,
      "0x810": 2,
      "0x818": 1,
      "0x958": 1,
      "0x9e8": 1,
      "0xa00": 2,
      "0xa18": 6,
      "0xa28": 14,
      "0xa30": 1,
      "0xa38": 3,
      "0xb18": 1,
      "0xb58": 1,
      "0xba8": 1,
      "0xc10": 1,
      "0xc88": 2,
      "0xcd0": 1,
      "0xd00": 1,
      "0xd60": 2,
      "0xe68": 3,
      "0xee8": 1,
      "0x1000": 157,
      "0x1060": 2,
      "0x1078": 1,
      "0x1080": 1,
      "0x1650": 1,
      "0x19e0": 1,
      "0x1a40": 1,
      "0x1a78": 1,
      "0x1ec0": 1,
      "0x1f40": 1,
      "0x2058": 1,
      "0x2724": 1,
      "0x3f30": 2,
      "0x4e34": 1,
      "0x5a20": 1,
      "0x8000": 2,
      "0xcc80": 4
    },
    "subset_reported_7_sizes_total": 3181,
    "subset_reported_7_sizes_histogram": {
      "0x18": 1595,
      "0x28": 663,
      "0x38": 456,
      "0x40": 186,
      "0x48": 119,
      "0x60": 138,
      "0x90": 24
    }
  },
  "core_3_23.0.0": {
    "relative": "BrowserDll/BrowserDll_23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4",
    "decompressed_size": 34672640,
    "decompressed_sha256": "dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a",
    "text_size": "0x1aa2000",
    "stated_signature_total": 9922,
    "stated_signature_size_histogram": {
      "0x1": 7,
      "0x4": 14,
      "0x8": 270,
      "0xc": 8,
      "0x10": 1385,
      "0x11": 47,
      "0x12": 4,
      "0x13": 7,
      "0x14": 71,
      "0x15": 5,
      "0x16": 10,
      "0x17": 8,
      "0x18": 1595,
      "0x19": 9,
      "0x1a": 4,
      "0x1b": 10,
      "0x1c": 4,
      "0x1d": 4,
      "0x1e": 3,
      "0x1f": 5,
      "0x20": 759,
      "0x21": 3,
      "0x22": 6,
      "0x23": 5,
      "0x24": 4,
      "0x25": 10,
      "0x26": 4,
      "0x27": 3,
      "0x28": 663,
      "0x29": 7,
      "0x2a": 5,
      "0x2b": 9,
      "0x2c": 17,
      "0x2d": 11,
      "0x2e": 14,
      "0x2f": 10,
      "0x30": 750,
      "0x31": 18,
      "0x32": 6,
      "0x33": 5,
      "0x34": 7,
      "0x35": 3,
      "0x36": 4,
      "0x37": 3,
      "0x38": 456,
      "0x39": 4,
      "0x3a": 3,
      "0x3b": 1,
      "0x3c": 2,
      "0x3e": 1,
      "0x3f": 1,
      "0x40": 186,
      "0x41": 1,
      "0x42": 2,
      "0x43": 2,
      "0x44": 4,
      "0x45": 3,
      "0x46": 1,
      "0x48": 119,
      "0x4b": 106,
      "0x4c": 5,
      "0x4e": 1,
      "0x4f": 1,
      "0x50": 469,
      "0x51": 2,
      "0x53": 3,
      "0x54": 2,
      "0x57": 2,
      "0x58": 167,
      "0x59": 1,
      "0x5a": 1,
      "0x5f": 1,
      "0x60": 138,
      "0x65": 2,
      "0x68": 50,
      "0x70": 325,
      "0x78": 66,
      "0x80": 50,
      "0x84": 1,
      "0x88": 73,
      "0x90": 24,
      "0x98": 138,
      "0xa0": 39,
      "0xa8": 46,
      "0xb0": 32,
      "0xb8": 61,
      "0xc0": 14,
      "0xc8": 18,
      "0xd0": 18,
      "0xd8": 20,
      "0xe0": 24,
      "0xe8": 25,
      "0xf0": 31,
      "0xf8": 15,
      "0x100": 36,
      "0x108": 22,
      "0x110": 25,
      "0x118": 18,
      "0x120": 29,
      "0x128": 29,
      "0x130": 24,
      "0x138": 22,
      "0x140": 654,
      "0x148": 27,
      "0x150": 16,
      "0x158": 14,
      "0x160": 10,
      "0x168": 17,
      "0x16c": 1,
      "0x170": 7,
      "0x178": 3,
      "0x180": 8,
      "0x188": 6,
      "0x190": 5,
      "0x1a0": 7,
      "0x1a8": 11,
      "0x1b0": 2,
      "0x1b8": 3,
      "0x1c0": 1,
      "0x1d0": 7,
      "0x1d8": 4,
      "0x1f0": 1,
      "0x1f8": 5,
      "0x200": 22,
      "0x208": 2,
      "0x228": 1,
      "0x230": 2,
      "0x238": 1,
      "0x240": 4,
      "0x248": 5,
      "0x250": 1,
      "0x268": 3,
      "0x270": 2,
      "0x278": 1,
      "0x280": 2,
      "0x288": 14,
      "0x290": 3,
      "0x2a8": 1,
      "0x2d8": 4,
      "0x330": 1,
      "0x338": 2,
      "0x368": 7,
      "0x378": 1,
      "0x3a8": 2,
      "0x3c8": 6,
      "0x3d8": 1,
      "0x3f0": 4,
      "0x3f8": 2,
      "0x408": 8,
      "0x418": 2,
      "0x420": 2,
      "0x430": 3,
      "0x448": 2,
      "0x458": 1,
      "0x480": 1,
      "0x4d0": 3,
      "0x500": 1,
      "0x510": 2,
      "0x518": 1,
      "0x548": 1,
      "0x5a8": 1,
      "0x5f0": 1,
      "0x600": 2,
      "0x6f8": 1,
      "0x788": 1,
      "0x798": 1,
      "0x800": 3,
      "0x808": 1,
      "0x810": 2,
      "0x818": 1,
      "0x958": 1,
      "0x9e8": 1,
      "0xa00": 2,
      "0xa18": 6,
      "0xa28": 14,
      "0xa30": 1,
      "0xa38": 3,
      "0xb18": 1,
      "0xb58": 1,
      "0xba8": 1,
      "0xc10": 1,
      "0xc88": 2,
      "0xcd0": 1,
      "0xd00": 1,
      "0xd60": 2,
      "0xe68": 3,
      "0xee8": 1,
      "0x1000": 156,
      "0x1060": 2,
      "0x1078": 1,
      "0x1080": 1,
      "0x1650": 1,
      "0x19e0": 1,
      "0x1a40": 1,
      "0x1a78": 1,
      "0x1ec0": 1,
      "0x1f40": 1,
      "0x2058": 1,
      "0x2724": 1,
      "0x3f30": 2,
      "0x4e34": 1,
      "0x5900": 1,
      "0x8000": 2,
      "0xc788": 4
    },
    "subset_reported_7_sizes_total": 3181,
    "subset_reported_7_sizes_histogram": {
      "0x18": 1595,
      "0x28": 663,
      "0x38": 456,
      "0x40": 186,
      "0x48": 119,
      "0x60": 138,
      "0x90": 24
    }
  },
  "core_0_23.6.0": {
    "relative": "Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4",
    "decompressed_size": 19296256,
    "decompressed_sha256": "75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80",
    "text_size": "0xe3b000",
    "stated_signature_total": 0,
    "stated_signature_size_histogram": {},
    "subset_reported_7_sizes_total": 0,
    "subset_reported_7_sizes_histogram": {}
  },
  "core_0_23.5.0": {
    "relative": "BrowserDll/BrowserDll_23.5.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4",
    "decompressed_size": 19296256,
    "decompressed_sha256": "75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80",
    "text_size": "0xe3b000",
    "stated_signature_total": 0,
    "stated_signature_size_histogram": {},
    "subset_reported_7_sizes_total": 0,
    "subset_reported_7_sizes_histogram": {}
  },
  "core_0_23.0.0": {
    "relative": "BrowserDll/BrowserDll_23.0.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4",
    "decompressed_size": 19288064,
    "decompressed_sha256": "402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8",
    "text_size": "0xe3a000",
    "stated_signature_total": 0,
    "stated_signature_size_histogram": {},
    "subset_reported_7_sizes_total": 0,
    "subset_reported_7_sizes_histogram": {}
  }
}
```

---

## Proven vs inferred vs unproven

**Proven (from my own decompression, Capstone disassembly, and scans on the stated hashes):**
- `peer_wkc` 23.6.0 `core_3` decompresses to 798,720 bytes, SHA-256 `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a`.
- `peer_wkc` contains 0 `blr`, 35 `br`, and exactly 2 `ldr xN,[xM,#0xa0]` sites (`0xb964`, `0x18fa4`); neither is followed by `blr`.
- `0xb964` is a CFI-guarded indirect-call thunk through `[x8,#0xa0]` (ends in `b #0x11dc` -> type check -> `br x17`); `0x18fa4` is an import/PLT stub slot `+0xa0`. No in-module writer of `[x8,#0xa0]`.
- `peer_wkc` 23.6.0 and 23.5.0 `core_3` sources and decompressed images are byte-identical; notifier window `0xc2bc..0xc3a0` is identical.
- `webkit_wkc` 23.6.0 `0x594fe0` is a serializer sink with a `0x4000` (16 KB) stack-guard call `bl 0x1a9dfe0` at `0x59503c`.
- `0x11e864` / `0xf15b0` are `peer_wkc` BSS VAs referenced by `peer_wkc` code; `webkit_wkc` references them 0 times.
- Literal 3-insn signature counts 9,921 / 9,920 / 9,922 for 23.6.0 / 23.5.0 / 23.0.0 `core_3`; the 7-size subset is 3,181 in each and 0 in `core_0`.

**Inferred:**
- `0xb964`'s `x8` is an object/table pointer and `[x8,#0xa0]` is a callback/function-pointer field (from the thunk shape and CFI tag check), but the object type and field writer are not resolved from `peer_wkc` alone.
- The `0x4000` value passed to `bl 0x1a9dfe0` is a stack-headroom check (name not present in the NRO; consistent with the prior write-up).

**Unproven / not tested:**
- Runtime values of `peer_wkc` BSS flag `0x11e864` and slot `0xf15b0`; no dynamic harness was run for this task (the task asked for scan/static proof; no dynamic execution was claimed).
- Whether `0xb964` is reached at runtime and from where.
- The exact selection rule behind the prior 3,181 count (blocker above).
- DeepSeek review rounds: 0 (not run). OpenCode verification: not run. Site upload: not performed by the agent.

---

## GLOBAL SELF-REVIEW

| Area | Status | Candidate verdict | Evidence present | Weakest point |
|---|---|---|---|---|
| 1 - peer_wkc identity + scan | DONE | `+0xa0` blr vtable call: **REFUTED** (0 blr; 2 non-blr `+0xa0` loads) | yes (script + command + raw output) | Linear per-word Capstone scan can in principle see data as instructions; both `+0xa0` loads are inside text, and `blr` count is a pure encoding count (0), so the conclusion is robust. |
| 2 - Dispatch disassembly | DONE | blr-based dispatch: **REFUTED**; CFI thunk `0xb964` identity/writer: **UNRESOLVED** | yes (script + command + raw output) | No in-module writer/caller for `0xb964` and no symbol table; `x8` provenance not established. |
| 3 - Notifier byte comparison | DONE | same 23.5.0 vs 23.6.0: **CONFIRMED** | yes (script + command + raw output) | Comparison is file-level for `core_3`; other cores not compared here (they are also byte-identical per header hashes). |
| 4 - Stack guard + notifier addresses | DONE | stack guard `0x594fe0` in `webkit_wkc`: **CONFIRMED**; `0x11e864`/`0xf15b0` as `peer_wkc` BSS: **CONFIRMED**; as `webkit_wkc` fields: **REFUTED** | yes (script + command + raw output) | Stack-guard call target semantics inferred from prior naming; BSS zero-init state is structural (not file bytes) and not runtime-observed. |
| 5 - 3,181-signature claim | PARTIAL | literal 3-insn = 3,181: **REFUTED** (gives 9,921/9,920/9,922); 7-size subset = 3,181 identical across `core_3`, 0 in `core_0`: **CONFIRMED**; exact 3,181 selection rule: **UNRESOLVED** | yes (script + command + raw output) | Prior `scratchpad/sweep.py` and the undocumented 7-size filter are missing, so the exact 3,181 set definition cannot be reproduced from the stated rule. |

## Exact next step

1. **Area 5:** obtain the prior `scratchpad/sweep.py` (or the 7-size allow-list definition) to confirm why only sizes `{0x18,0x28,0x38,0x40,0x48,0x60,0x90}` were counted; then re-run with that filter to close the 3,181 cross-version claim. Until then keep it UNRESOLVED.
2. **Area 2:** if the `+0xa0` thunk at `0xb964` matters, locate its writer and `x8` object type in the importing module (for example via relocation/import references), and run a read-only instrumented harness to observe whether `0xb964` is reached; a `blr`-free CFI thunk is not the `blr` vtable call described in the carried claim.
3. **Review/upload:** run the mandatory DeepSeek review loop (currently 0 rounds) and OpenCode verification, then upload `PHASE12_04_PEER_WKC_NOTIFIER.md` through the task Upload button.
