# PHASE12_03_OSS_A0_CANDIDATES

**Discord username:** ian_bs  
**Task ID:** Dynamic Phase 12 — Task 3 (site label Task3.0)  
**Date:** 2027-01-02  
**Revision:** 1

## VERDICT (headline): UNRESOLVED

All eight re-derived `oss_wkc` 23.6.0 `core_3` x19-based `+0xa0` candidates were classified from their verbatim Capstone blocks. Six are **proven indirect dispatches through the loaded `+0xa0` value** (five vtable-slot reads dispatched through the CFI thunks `0x10e0`/`0x11dc`, and one dispatch through a function-pointer field at `[x19,#0xa0]`), and two are **plain data/field reads** (the loaded value is dereferenced as a data pointer, never called). One proven dispatch (`0x14238c`) was really run in a Unicorn harness with a controlled fake vtable and reached the fake target. However, **no writer of the `+0xa0` field/slot was proven at a concrete writer address** for any candidate (no store to `#0xa0` exists inside any candidate function, the specific object/vtable type of `x19` is not resolved in the stripped image, and the 261 global non-SP store sites to `#0xa0` cannot be attributed). Under the task verdict rule, the six dispatch candidates are therefore **UNRESOLVED** (genuine dispatch proven, writer not proven) and the two data-read candidates plus the two Revision-2 items (`0x5ebb68` text, `0xc49120` past EOF) are **REFUTED**. No vtable hijack is claimed.

**DeepSeek review rounds: 0.** No DeepSeek tool, API key or service access was available in this environment, so the mandatory DeepSeek loop was **not run**. This is admitted honestly; zero rounds were performed.

---

## Install test (before claiming)

Work folder (relative): `switch/dynamic-work/ian_bs`. Venv created with the system Python, then packages installed and the install test run with the venv interpreter.

```
$ python --version
Python 3.13.15

$ python -m venv .venv
$ .venv/Scripts/python.exe -m pip install --upgrade pip -q
$ .venv/Scripts/python.exe -m pip install unicorn capstone lz4 -q
$ .venv/Scripts/python.exe --version
Python 3.13.15
$ .venv/Scripts/python.exe -c "import unicorn, capstone, lz4; print('ok')"
ok
```

The venv interpreter (`.venv/Scripts/python.exe`) is the interpreter used for every run below.

---

## Artifact identity and provenance

Artifact names were searched in the unpacked switch folder (`switch/` = the local `switch` folder root). Relative paths found:

| Name | Relative path found | Present |
|---|---|---|
| `oss_wkc` 23.6.0 `core_3` (used here) | `switch/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | yes |
| `oss_wkc` 23.6.0 `core_3` firmware NCA copy | `switch/Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | yes |
| `webkit_wkc` 23.6.0 `core_3` | `switch/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | yes |
| `peer_wkc` 23.6.0 `core_3` | `switch/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | yes |
| `oss_wkc`/`webkit_wkc`/`peer_wkc` `core_0` (23.6.0) | `switch/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_0/Default/cfi_nocfi/` | yes |
| `systemWeb` | not found in the switch folder | **MISSING** |
| `openWeb` | not found in the switch folder | **MISSING** |
| `bsdsocket` (flat dumps only) | `switch/dynamic-work/Alfredo/bsdsocket_{text,rodata,data,flat}.bin` | flat dumps only, not a raw module |

23.5.0 comparison was not needed by this task; a 23.5.0 copy exists at `switch/BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` but no 23.5.0 analysis was performed here.

### Container format and NRO header

The `.nro.lz4` container is: 4-byte little-endian uncompressed size (`0x0083c000`) followed by one raw LZ4 block of the whole NRO (not a per-segment compression). After decompression, the NRO header sits at file offset `0x10` (magic `NRO0`, 0x10-byte prefix). The segment table parsed from the header is recorded below. **Address convention: NRO VA = file offset in the decompressed `.nro`.**

### Script: `decompress_oss.py`

```python
import struct, hashlib, lz4.block

SRC = '../../BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4'
OUT = 'oss_wkc_23.6.0_core3.nro'

raw = open(SRC, 'rb').read()
print('compressed file:', SRC)
print('compressed size:', len(raw), hex(len(raw)))
print('compressed sha256:', hashlib.sha256(raw).hexdigest())
# container: 4-byte LE uncompressed size + raw lz4 block
declared = struct.unpack_from('<I', raw, 0)[0]
print('declared uncompressed size (first 4 bytes LE):', declared, hex(declared))
dec = lz4.block.decompress(raw[4:], uncompressed_size=declared)
open(OUT, 'wb').write(dec)
print('decompressed size:', len(dec), hex(len(dec)))
print('decompressed sha256:', hashlib.sha256(dec).hexdigest())

# NRO header at 0x10
h = dec.find(b'NRO0')
print('NRO0 magic at file offset:', hex(h))
ver, size, flags = struct.unpack_from('<III', dec, h+4)
print('NRO0 header fields: version=0x%x size=0x%x flags=0x%x' % (ver, size, flags))
segs = struct.unpack_from('<7I', dec, h+0x10)
names = ['text_off', 'text_size', 'rodata_off', 'rodata_size', 'data_off', 'data_size', 'bss_size']
for n, v in zip(names, segs):
    print('  %-12s 0x%x (%d)' % (n, v, v))
print('code (text) range: 0x%x .. 0x%x' % (segs[0], segs[0] + segs[1]))
```

### Exact command

```
$ cd switch/dynamic-work/ian_bs && .venv/Scripts/python.exe decompress_oss.py
```

### Raw output

```
compressed file: ../../BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4
compressed size: 5154969 0x4ea899
compressed sha256: 513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7
declared uncompressed size (first 4 bytes LE): 8634368 0x83c000
decompressed size: 8634368 0x83c000
decompressed sha256: 59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9
NRO0 magic at file offset: 0x10
NRO0 header fields: version=0x0 size=0x83c000 flags=0x1
  text_off     0x0 (0)
  text_size    0x5d6000 (6119424)
  rodata_off   0x5d6000 (6119424)
  rodata_size  0x1cc000 (1884160)
  data_off     0x7a2000 (8003584)
  data_size    0x9a000 (630784)
  bss_size     0xd1000 (856064)
code (text) range: 0x0 .. 0x5d6000
```

Identity summary:

| Field | Value |
|---|---|
| Compressed source | `switch/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` |
| Compressed size / SHA-256 | 5,154,969 / `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |
| Decompressed size | 8,634,368 (`0x83c000`) — matches expected |
| Decompressed SHA-256 (full) | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` (starts `59ce5118`, ends `a9a9`) — matches expected |
| Code (text) end | `0x5d6000` — matches expected |
| Header segments | text `0x0..0x5d6000`, rodata `0x5d6000..0x7a2000`, data `0x7a2000..0x83c000`, bss `0xd1000` bytes |

---

## Candidate re-derivation (scan)

The exact 8 candidate addresses were **not present in the switch-folder notes** (no note in the unpacked switch folder contained them), so the set was re-derived with the scan below. The scan looks for the x19-based `+0xa0` virtual-call patterns in the executable text `[0x80, 0x5d6000)`:

- **Class A** — object in `x19` → vtable pointer loaded from `[x19]` → `ldr <dst>, [<vptr>, #0xa0]` in the same function.
- **Class B** — value loaded from `[x19, #0xa0]` and then reaching an indirect call/tail target (`blr/br`, or the CFI thunks `bl #0x10e0` on x8 / `b #0x11dc` on x17).

Register provenance is reset at each CFI function entry (word `0xe7ffdefe` before the entry). Union sorted ascending.

### Script: `scan_candidates.py`

```python
#!/usr/bin/env python3
"""Re-derive the oss_wkc 23.6.0 core_3 x19-based +0xa0 virtual-call candidates.

Rule (reproducible):
  * Work on the decompressed NRO (NRO VA = file offset, text = [0x80, 0x5d6000)).
  * Walk the text linearly with Capstone (skipdata=True).
  * Reset register provenance at each CFI function entry
    (word 0xe7ffdefe immediately before the entry).
  * Class A (vtable-slot read through an x19 object):
      - `ldr <vptr>, [x19]` (or [x19,#0]) in the function marks <vptr> as
        "vptr_of_x19";
      - a later `ldr <dst>, [<vptr>, #0xa0]` in the same function is a candidate.
  * Class B (dispatch through an x19 field):
      - `ldr <dst>, [x19, #0xa0]` marks <dst> as a value loaded from field +0xa0;
      - if that value reaches an indirect call target in the same function
        (`blr <reg>` / `br <reg>` / `bl #0x10e0` on x8 / `b #0x11dc` on x17 with
        the CFI register set from the value), the ldr is a candidate.
  * Candidate address = the ldr instruction address.
  * Union of Class A and Class B, sorted ascending, duplicates removed.
Dispositioned in Revision 2 and excluded:
  0x5ebb68 (ASCII string data in rodata), 0xc49120 (past EOF; file size 0x83c000).
"""
import re, sys
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

P = 'oss_wkc_23.6.0_core3.nro'
d = open(P, 'rb').read()
TEXT_START, TEXT_END = 0x80, 0x5d6000
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
MD.skipdata = True
instr = [(i.address, i.mnemonic, i.op_str) for i in MD.disasm(d[TEXT_START:TEXT_END], TEXT_START)]

CFI_MAGIC = 0xE7FFDEFE.to_bytes(4, 'little')
LDR_RE = re.compile(r'^(x\d+|w\d+),\s*\[(x\d+)(?:,\s*#(0x[0-9a-f]+|\d+))?\]$')
REG_RE = re.compile(r'^(x|w)(\d+)$')
W = ('ldr','ldrb','ldrh','ldrsb','ldrsh','ldrsw','ldur','mov','movz','movk','adrp',
     'add','adds','sub','subs','and','orr','eor','lsl','lsr','asr','mvn','csel','cset',
     'cinc','neg','mul','madd','sxtw','uxtw','ubfiz','ubfx','sbfx','rev','clz','ldp','ldpsw')

def norm(r):
    m = REG_RE.match(r.strip())
    return ('x'+m.group(2)) if m else None

def dst_reg(m, o):
    if m in W:
        return norm(o.split(',')[0])
    return None

def is_cfi_entry(a):
    return a >= TEXT_START + 4 and d[a-4:a] == CFI_MAGIC

prov = {}          # reg -> 'vptr_of_x19'
field = {}         # reg -> ldr address that loaded [x19,#0xa0]
class_a, class_b = [], []
for a, m, o in instr:
    if is_cfi_entry(a):
        prov, field = {}, {}
    # Class B dispatch uses
    if m in ('blr','br'):
        t = norm(o)
        if t and field.get(t):
            class_b.append((field[t], a, m+' '+o))
    if m == 'bl' and o == '#0x10e0' and field.get('x8'):
        class_b.append((field['x8'], a, 'bl #0x10e0 on x8'))
    if m == 'b' and o == '#0x11dc' and field.get('x17'):
        class_b.append((field['x17'], a, 'b #0x11dc on x17'))
    if m == 'ldr':
        mm = LDR_RE.match(o)
        if mm:
            dst, base, imms = mm.group(1), mm.group(2), mm.group(3)
            off = int(imms, 0) if imms else 0
            if base == 'x19' and off == 0:
                prov[norm(dst)] = 'vptr_of_x19'
                continue
            if base == 'x19' and off == 0xa0:
                field[norm(dst)] = a
                continue
            if off == 0xa0 and prov.get(base) == 'vptr_of_x19':
                class_a.append((a, o))
    if m in ('mov','orr') and ',' in o:
        parts = [x.strip() for x in o.split(',')]
        if len(parts) == 2:
            dd, ss = norm(parts[0]), norm(parts[1])
            if dd and ss and prov.get(ss) == 'vptr_of_x19':
                prov[dd] = 'vptr_of_x19'; continue
            if dd and ss and field.get(ss):
                field[dd] = field[ss]; continue
    w = dst_reg(m, o)
    if w:
        prov.pop(w, None)
        field.pop(w, None)

cand = {}
for a, o in class_a:
    cand[a] = ('A', o)
for a, site, how in class_b:
    cand.setdefault(a, ('B', 'ldr from [x19,#0xa0] -> ' + how + ' @0x%x' % site))

print('decompressed file size: %d (0x%x)' % (len(d), len(d)))
print('text range: 0x%x .. 0x5d6000' % TEXT_START)
print('Class A (vptr from [x19] -> ldr [vptr,#0xa0]) count: %d' % len(class_a))
for a, o in class_a: print('  A 0x%x: ldr %s' % (a, o))
print('Class B (ldr [x19,#0xa0] -> indirect call target) count: %d' % len(class_b))
for a, site, how in class_b: print('  B 0x%x -> %s @0x%x' % (a, how, site))
print('UNION candidate count: %d' % len(cand))
for a in sorted(cand):
    print('  0x%x  class %s' % (a, cand[a][0]))
for ex in (0x5ebb68, 0xc49120):
    if ex < len(d):
        print('excluded 0x%x: in-file bytes %s (rodata ASCII)' % (ex, d[ex:ex+8].hex()))
    else:
        print('excluded 0x%x: past EOF (file size 0x%x)' % (ex, len(d)))
print('exclusion check: 0x5ebb68 in set:', 0x5ebb68 in cand, '| 0xc49120 in set:', 0xc49120 in cand)
```

### Exact command

```
$ cd switch/dynamic-work/ian_bs && .venv/Scripts/python.exe scan_candidates.py
```

### Raw output

```
decompressed file size: 8634368 (0x83c000)
text range: 0x80 .. 0x5d6000
Class A (vptr from [x19] -> ldr [vptr,#0xa0]) count: 7
  A 0x14238c: ldr x8, [x8, #0xa0]
  A 0x142a58: ldr x8, [x8, #0xa0]
  A 0x1672d8: ldr x2, [x8, #0xa0]
  A 0x2aae1c: ldr x8, [x8, #0xa0]
  A 0x37b354: ldr x8, [x8, #0xa0]
  A 0x38fa54: ldr x8, [x8, #0xa0]
  A 0x59d020: ldr x2, [x8, #0xa0]
Class B (ldr [x19,#0xa0] -> indirect call target) count: 1
  B 0x27e710 -> bl #0x10e0 on x8 @0x27e728
UNION candidate count: 8
  0x14238c  class A
  0x142a58  class A
  0x1672d8  class A
  0x27e710  class B
  0x2aae1c  class A
  0x37b354  class A
  0x38fa54  class A
  0x59d020  class A
excluded 0x5ebb68: in-file bytes 54797065646f6e65 (rodata ASCII)
excluded 0xc49120: past EOF (file size 0x83c000)
exclusion check: 0x5ebb68 in set: False | 0xc49120 in set: False
```

**Resulting address list (sorted ascending):** `0x14238c`, `0x142a58`, `0x1672d8`, `0x27e710`, `0x2aae1c`, `0x37b354`, `0x38fa54`, `0x59d020`.

**Exclusion evidence:** Neither dispositioned address appears in the derived set. `0x5ebb68` is inside the rodata segment (`0x5d6000..0x7a2000`); bytes at that offset are ASCII (`54 79 70 65 64 6f 6e 65` = "Typedone…", part of a word list `"HTMLplanTypedonessavekeepflaglink…"`), so it is text/string data, not an instruction. `0xc49120` is larger than the file size `0x83c000`, so it is past EOF.

---

## AREA 1 — Candidates 1–2 (`0x14238c`, `0x142a58`)

### Candidate 1: `0x14238c` — verbatim Capstone block (±16 instructions)

```
0x14234c: ldur     x25, [x29, #-8]
0x142350: sub      w8, w9, w8
0x142354: ldrb     w9, [x19, #0x104]
0x142358: cmp      w8, w9
0x14235c: ldr      w22, [sp, #0xc]
0x142360: b.ge     #0x142404
0x142364: b        #0x142428
0x142368: mov      w0, #1
0x14236c: add      w0, w0, w20
0x142370: b        #0x142458
0x142374: mov      w8, #-7
0x142378: mov      w21, #1
0x14237c: b        #0x142448
0x142380: ldr      x8, [x19]
0x142384: mov      x0, x19
0x142388: mov      w1, #3
0x14238c: ldr      x8, [x8, #0xa0]  <== CANDIDATE
0x142390: bl       #0x10e0
0x142394: cmp      w25, w0
0x142398: b.ge     #0x1423a4
0x14239c: ldur     x25, [x29, #-8]
0x1423a0: b        #0x142428
0x1423a4: ldrb     w9, [x19, #0x104]
0x1423a8: mov      w8, #7
0x1423ac: add      w10, w24, #8
0x1423b0: sub      w8, w8, w27
0x1423b4: cmp      w8, w9
0x1423b8: sub      w9, w20, w25
0x1423bc: add      w9, w9, w25, lsl #3
0x1423c0: csel     w8, w10, w28, lt
0x1423c4: ldur     x25, [x29, #-8]
0x1423c8: add      w8, w9, w8
0x1423cc: ldr      w9, [sp, #0xc]
```

**Classification: vtable call (genuine CFI-guarded indirect dispatch).** `0x142380 ldr x8,[x19]` loads the vtable pointer from the `x19` object; `0x14238c ldr x8,[x8,#0xa0]` loads slot `+0xa0`; `0x142390 bl #0x10e0` calls the CFI thunk. Thunk `0x10e0` (disassembled): `ldur w16,[x8,#-4]; mov x17,#0xdefe; movk x17,#0xe7ff,lsl #16; cmp w16,w17; b.ne #0x10f8; br x8; 0x10f8: udf #0xdead`. So the loaded value is checked for CFI magic `0xe7ffdefe` and branched to (`br x8`, not a literal `blr`). Function bounds: `0x142088..0x142498`.

**Writer check:** no store to immediate `#0xa0` inside the function (see Area 5 writer output). The `+0xa0` slot is a vtable entry; the vtable address is not resolved because the runtime type of `x19` is unknown. No writer address is proven.

**Candidate verdict: UNRESOLVED** — genuine dispatch proven (including Unicorn run in Area 5), writer not proven.

### Candidate 2: `0x142a58` — verbatim Capstone block (±16 instructions)

```
0x142a18: mov      w2, wzr
0x142a1c: ldr      x8, [x19]
0x142a20: mov      x0, x19
0x142a24: mov      w1, w22
0x142a28: ldr      x8, [x8, #0x110]
0x142a2c: bl       #0x10e0
0x142a30: ldr      x8, [x21]
0x142a34: mov      w19, w0
0x142a38: mov      x0, x21
0x142a3c: ldr      x8, [x8, #8]
0x142a40: bl       #0x10e0
0x142a44: mov      w0, w19
0x142a48: b        #0x142ac4
0x142a4c: ldr      x8, [x19]
0x142a50: mov      x0, x19
0x142a54: mov      w1, w21
0x142a58: ldr      x8, [x8, #0xa0]  <== CANDIDATE
0x142a5c: bl       #0x10e0
0x142a60: ldr      x8, [x19]
0x142a64: mov      w22, w0
0x142a68: mov      x0, x19
0x142a6c: mov      w1, w21
0x142a70: ldr      x8, [x8, #0x80]
0x142a74: bl       #0x10e0
0x142a78: mov      w3, w0
0x142a7c: mov      x0, x19
0x142a80: mov      w1, w21
0x142a84: mov      w2, w22
0x142a88: ldp      x22, x21, [sp, #0x10]
0x142a8c: mov      x4, x20
0x142a90: ldp      x20, x19, [sp, #0x20]
0x142a94: ldp      x29, x30, [sp], #0x30
0x142a98: ubfx     x17, x30, #0, #0x28
```

**Classification: vtable call (genuine CFI-guarded indirect dispatch).** `0x142a4c ldr x8,[x19]`; `0x142a58 ldr x8,[x8,#0xa0]`; `0x142a5c bl #0x10e0` (CFI thunk → `br x8`). Neighbouring code also dispatches slots `+0x110` and `+0x80` through the same thunk. Function bounds: `0x142884..0x142b1c`.

**Writer check:** no store to `#0xa0` inside the function; vtable address not resolved; no writer address proven.

**Candidate verdict: UNRESOLVED** — dispatch proven, writer not proven.

---

## AREA 2 — Candidates 3–4 (`0x1672d8`, `0x27e710`)

### Candidate 3: `0x1672d8` — verbatim Capstone block (±16 instructions)

```
0x167298: mul      x17, x17, x18
0x16729c: crc32x   w17, wzr, x17
0x1672a0: eor      x30, x30, x17, lsl #40
0x1672a4: stp      x29, x30, [sp, #-0x20]!
0x1672a8: str      x19, [sp, #0x10]
0x1672ac: mov      x29, sp
0x1672b0: ldr      x8, [x1]
0x1672b4: mov      x19, x0
0x1672b8: mov      x0, x1
0x1672bc: ldr      x8, [x8, #0x20]
0x1672c0: bl       #0x10e0
0x1672c4: cbz      x0, #0x167304
0x1672c8: ldr      x8, [x19]
0x1672cc: mov      x1, x0
0x1672d0: mov      x0, x19
0x1672d4: ldr      x19, [sp, #0x10]
0x1672d8: ldr      x2, [x8, #0xa0]  <== CANDIDATE
0x1672dc: ldp      x29, x30, [sp], #0x20
0x1672e0: ubfx     x17, x30, #0, #0x28
0x1672e4: mov      x16, sp
0x1672e8: mul      x17, x17, x18
0x1672ec: crc32x   w17, w16, x17
0x1672f0: mul      x17, x17, x18
0x1672f4: crc32x   w17, wzr, x17
0x1672f8: eor      x30, x30, x17, lsl #40
0x1672fc: mov      x17, x2
0x167300: b        #0x11dc
0x167304: ldr      x19, [sp, #0x10]
0x167308: ldp      x29, x30, [sp], #0x20
0x16730c: ubfx     x17, x30, #0, #0x28
0x167310: mov      x16, sp
0x167314: mul      x17, x17, x18
0x167318: crc32x   w17, w16, x17
```

**Classification: vtable call (tail-call form, genuine CFI-guarded indirect dispatch).** `0x1672c8 ldr x8,[x19]` loads the vtable pointer; `0x1672d8 ldr x2,[x8,#0xa0]` loads slot `+0xa0`; `0x1672fc mov x17,x2; 0x167300 b #0x11dc` enters the CFI tail thunk `0x11dc` (`ldur w13,[x17,#-4]; mov x14,#0xdefe; movk x14,#0xe7ff,lsl #16; cmp w13,w14; b.ne #0x11f4; br x17; 0x11f4: udf #0xdead`). Function bounds: `0x167288..0x16732c`.

**Writer check:** no store to `#0xa0` inside the function; vtable address not resolved; no writer address proven.

**Candidate verdict: UNRESOLVED** — dispatch proven, writer not proven.

### Candidate 4: `0x27e710` — verbatim Capstone block (±16 instructions)

```
0x27e6d0: stp      x24, x23, [sp, #0x30]
0x27e6d4: stp      x22, x21, [sp, #0x40]
0x27e6d8: stp      x20, x19, [sp, #0x50]
0x27e6dc: mov      x29, sp
0x27e6e0: ldr      w8, [x1, #8]
0x27e6e4: mov      w9, #0x16
0x27e6e8: mov      w27, #1
0x27e6ec: mov      w22, #1
0x27e6f0: cmp      w8, #1
0x27e6f4: csinc    w20, w8, wzr, hi
0x27e6f8: cmp      w8, #0
0x27e6fc: csel     w26, w9, w8, eq
0x27e700: cmp      w20, w26
0x27e704: b.gt     #0x27e854
0x27e708: mov      x21, x1
0x27e70c: mov      x19, x0
0x27e710: ldr      x8, [x19, #0xa0]  <== CANDIDATE
0x27e714: str      wzr, [x29, #0x18]
0x27e718: cbz      x8, #0x27e738
0x27e71c: ldr      x0, [x19, #0xd8]
0x27e720: add      x2, x29, #0x18
0x27e724: mov      w1, w20
0x27e728: bl       #0x10e0
0x27e72c: ldr      w24, [x29, #0x18]
0x27e730: mov      x23, x0
0x27e734: b        #0x27e740
0x27e738: mov      w24, wzr
0x27e73c: mov      x23, xzr
0x27e740: ldr      x8, [x21, #0x18]
0x27e744: mov      w0, w24
0x27e748: str      wzr, [x29, #0x1c]
0x27e74c: ldr      x1, [x21, #0x38]
0x27e750: bl       #0x10e0
```

**Classification: indirect call through a function-pointer field (genuine CFI-guarded dispatch through the loaded value).** Unlike the Class A candidates, the base is the `x19` object itself, not a vptr: `0x27e710 ldr x8,[x19,#0xa0]` reads field `+0xa0`; `0x27e718 cbz x8` skips when zero; on the non-zero path `0x27e71c ldr x0,[x19,#0xd8]; 0x27e728 bl #0x10e0` calls it through the CFI thunk (`br x8` after magic check). It is a real dispatch through the loaded value, not a plain field read. Function bounds: `0x27e6a8..0x27e890`.

**Writer check:** no store to `#0xa0` inside the function. A global scan finds 261 non-SP store words to `[xN,#0xa0]` in text (e.g. `0x2c090 str x8,[x19,#0xa0]`, `0x30dc0 str x8,[x0,#0xa0]`, …), but none can be attributed to this object because the type of `x19` (first argument `x0` of `0x27e6a8`) is not resolved. No writer address is proven.

**Candidate verdict: UNRESOLVED** — dispatch proven, writer not proven.

---

## AREA 3 — Candidates 5–6 (`0x2aae1c`, `0x37b354`)

### Candidate 5: `0x2aae1c` — verbatim Capstone block (±16 instructions)

```
0x2aaddc: crc32x   w17, w16, x17
0x2aade0: mul      x17, x17, x18
0x2aade4: crc32x   w17, wzr, x17
0x2aade8: eor      x30, x30, x17, lsl #40
0x2aadec: stp      x29, x30, [sp, #-0x20]!
0x2aadf0: stp      x20, x19, [sp, #0x10]
0x2aadf4: mov      x29, sp
0x2aadf8: ldr      x8, [x0]
0x2aadfc: mov      x20, x1
0x2aae00: mov      x19, x0
0x2aae04: ldr      x9, [x8, #0x70]
0x2aae08: cbz      x9, #0x2aae1c
0x2aae0c: ldr      x0, [x19, #8]
0x2aae10: bl       #0x10fc
0x2aae14: cbz      w0, #0x2aae48
0x2aae18: ldr      x8, [x19]
0x2aae1c: ldr      x8, [x8, #0xa0]  <== CANDIDATE
0x2aae20: mov      x1, x20
0x2aae24: ldr      x0, [x19, #8]
0x2aae28: bl       #0x10e0
0x2aae2c: ldr      x8, [x19]
0x2aae30: mov      w20, w0
0x2aae34: ldr      x8, [x8, #0x78]
0x2aae38: cbz      x8, #0x2aae4c
0x2aae3c: ldr      x0, [x19, #8]
0x2aae40: bl       #0x10e0
0x2aae44: b        #0x2aae4c
0x2aae48: mov      w20, wzr
0x2aae4c: mov      w0, w20
0x2aae50: ldp      x20, x19, [sp, #0x10]
0x2aae54: ldp      x29, x30, [sp], #0x20
0x2aae58: ubfx     x17, x30, #0, #0x28
0x2aae5c: mov      x16, sp
```

**Classification: vtable call (genuine CFI-guarded indirect dispatch).** The vtable pointer is `[x0]` at entry (`0x2aadf8`), and `x0` is moved to `x19`; both paths to `0x2aae1c` (`cbz x9,#0x2aae1c` with `x8=[x0]`, or `0x2aae18 ldr x8,[x19]`) reach `0x2aae1c ldr x8,[x8,#0xa0]`; `0x2aae28 bl #0x10e0` dispatches through the CFI thunk (`br x8`). Function bounds: `0x2aadd0..0x2aae78`.

**Writer check:** no store to `#0xa0` inside the function; vtable address not resolved; no writer address proven.

**Candidate verdict: UNRESOLVED** — dispatch proven, writer not proven.

### Candidate 6: `0x37b354` — verbatim Capstone block (±16 instructions)

```
0x37b314: add      x23, x23, #0x567
0x37b318: mov      x0, x23
0x37b31c: bl       #0x5d4160
0x37b320: cbz      w0, #0x37b394
0x37b324: ldr      x1, [x22, #0x28]!
0x37b328: cbnz     x1, #0x37b318
0x37b32c: cbnz     x21, #0x37b3ac
0x37b330: b        #0x37b3e0
0x37b334: add      x8, x19, #0x118
0x37b338: add      x1, sp, #8
0x37b33c: str      x8, [sp, #8]
0x37b340: ldr      x8, [x19]
0x37b344: add      x2, x29, #0x18
0x37b348: add      x3, x19, #0x138
0x37b34c: mov      x0, x22
0x37b350: mov      w4, #5
0x37b354: ldr      x8, [x8, #0xa0]  <== CANDIDATE
0x37b358: ldr      w21, [x8, #0x10]
0x37b35c: str      x21, [x29, #0x18]
0x37b360: bl       #0x2d5898
0x37b364: cbz      w0, #0x37b388
0x37b368: ldr      x8, [x19, #0x138]
0x37b36c: cmp      x8, x21
0x37b370: b.ne     #0x37b388
0x37b374: ldr      x21, [x20]
0x37b378: cbnz     x21, #0x37b308
0x37b37c: b        #0x37b3e0
0x37b380: str      xzr, [x19, #0x110]
0x37b384: b        #0x37b3e4
0x37b388: mov      w0, wzr
0x37b38c: str      xzr, [x19, #0x138]
0x37b390: b        #0x37b3e4
0x37b394: add      x1, x19, #0x144
```

**Classification: plain data/field read (no dispatch through the loaded value).** `0x37b340 ldr x8,[x19]`; `0x37b354 ldr x8,[x8,#0xa0]`; then `0x37b358 ldr w21,[x8,#0x10]` dereferences the loaded value as a pointer to a data structure (reads a word at `+0x10`) and stores it to the stack. There is no indirect branch or CFI thunk call using `x8`; the next call `0x37b360 bl #0x2d5898` is a fixed direct call. Function bounds: `0x37b234..0x37b418`.

**Writer check:** no store to `#0xa0` inside the function; the loaded value is read-only data use; no writer proven.

**Candidate verdict: REFUTED** — proven data/field read, not a vtable dispatch.

---

## AREA 4 — Candidates 7–8 (`0x38fa54`, `0x59d020`)

### Candidate 7: `0x38fa54` — verbatim Capstone block (±16 instructions)

```
0x38fa14: crc32x   w17, wzr, x17
0x38fa18: eor      x30, x30, x17, lsl #40
0x38fa1c: ret      
0x38fa20: ldr      x9, [x19, #0x18]
0x38fa24: add      x1, sp, #8
0x38fa28: str      x9, [sp, #0x40]
0x38fa2c: ldr      x0, [x8, #0x300]
0x38fa30: bl       #0x4163a0
0x38fa34: str      x0, [x19, #8]
0x38fa38: cbz      x0, #0x38fa44
0x38fa3c: mov      w0, #1
0x38fa40: b        #0x38f9f4
0x38fa44: ldr      x8, [x19]
0x38fa48: add      x1, sp, #8
0x38fa4c: ldr      x9, [x19, #0x18]
0x38fa50: orr      x9, x9, #2
0x38fa54: ldr      x8, [x8, #0xa0]  <== CANDIDATE
0x38fa58: str      x9, [sp, #0x40]
0x38fa5c: ldr      x0, [x8, #0x300]
0x38fa60: bl       #0x4163a0
0x38fa64: cmp      x0, #0
0x38fa68: str      x0, [x19, #8]
0x38fa6c: cset     w0, ne
0x38fa70: b        #0x38f9f4
0x38fa74: .byte    0xfe, 0xde, 0xff, 0xe7
0x38fa78: ldr      x9, [x0, #0x80]
0x38fa7c: ldr      w8, [x0, #0xb0]
0x38fa80: ubfx     w8, w8, #1, #1
0x38fa84: ldr      x10, [x9, #0x78]
0x38fa88: cbz      x10, #0x38fa94
0x38fa8c: str      w8, [x10, #0x30]
0x38fa90: ldr      x9, [x0, #0x80]
0x38fa94: ldr      x9, [x9, #0x70]
```

**Classification: plain data/field read (no dispatch through the loaded value).** `0x38fa44 ldr x8,[x19]`; `0x38fa54 ldr x8,[x8,#0xa0]`; then `0x38fa5c ldr x0,[x8,#0x300]` dereferences the loaded value as a data-structure pointer, followed by the fixed direct call `0x38fa60 bl #0x4163a0`. No indirect branch or CFI thunk uses the loaded value. Function bounds: `0x38f97c..0x38fa74` (the `.byte 0xfe,0xde,0xff,0xe7` at `0x38fa74` is the CFI magic word before the next function entry `0x38fa78`).

**Writer check:** no store to `#0xa0` inside the function; no writer proven.

**Candidate verdict: REFUTED** — proven data/field read, not a vtable dispatch.

### Candidate 8: `0x59d020` — verbatim Capstone block (±16 instructions)

```
0x59cfe0: bl       #0x5aae60
0x59cfe4: b        #0x59d0b8
0x59cfe8: add      x9, x25, #3
0x59cfec: str      x9, [x8, #0x20]
0x59cff0: ldr      x8, [x19, #0x38]
0x59cff4: ldr      w9, [x8, #0x38]
0x59cff8: add      w9, w9, #3
0x59cffc: str      w9, [x8, #0x38]
0x59d000: ldr      x8, [x19, #0x38]
0x59d004: ldr      x8, [x8, #0x20]
0x59d008: ldrb     w8, [x8]
0x59d00c: cbnz     w8, #0x59d018
0x59d010: mov      x0, x19
0x59d014: bl       #0x5ab5f0
0x59d018: ldr      x8, [x19]
0x59d01c: cbz      x8, #0x59d030
0x59d020: ldr      x2, [x8, #0xa0]  <== CANDIDATE
0x59d024: cbz      x2, #0x59d030
0x59d028: ldr      w8, [x19, #0x14c]
0x59d02c: cbz      w8, #0x59d108
0x59d030: cbnz     x20, #0x59d0b8
0x59d034: ldp      x20, x19, [sp, #0x70]
0x59d038: ldp      x22, x21, [sp, #0x60]
0x59d03c: ldp      x24, x23, [sp, #0x50]
0x59d040: ldp      x26, x25, [sp, #0x40]
0x59d044: ldp      x28, x27, [sp, #0x30]
0x59d048: ldp      x29, x30, [sp, #0x20]
0x59d04c: add      sp, sp, #0x80
0x59d050: ubfx     x17, x30, #0, #0x28
0x59d054: mov      x16, sp
0x59d058: mul      x17, x17, x18
0x59d05c: crc32x   w17, w16, x17
0x59d060: mul      x17, x17, x18
```

**Classification: vtable call (tail-call form, genuine CFI-guarded indirect dispatch).** `0x59d018 ldr x8,[x19]`; `0x59d020 ldr x2,[x8,#0xa0]`; `0x59d024 cbz x2,#0x59d030`; on the path where `w8 = [x19,#0x14c]` is zero (`0x59d02c cbz w8,#0x59d108`), the function reaches `0x59d15c mov x17,x2; 0x59d160 b #0x11dc` → CFI tail thunk `0x11dc` checks `[x17-4]==0xe7ffdefe` then `br x17`. Function bounds: `0x59b078..0x5a1dc4`.

**Writer check:** no store to `#0xa0` inside the function; vtable address not resolved; no writer address proven.

**Candidate verdict: UNRESOLVED** — dispatch proven, writer not proven.

---

## AREA 5 — Summary of all 10 candidates + Unicorn run

### Summary table (8 re-derived + 2 Revision-2 items)

| # | Address | Location | Instruction / status | Classification | Writer | Candidate verdict |
|---|---|---|---|---|---|---|
| 1 | `0x14238c` | text, func `0x142088..0x142498` | `ldr x8,[x8,#0xa0]` (vptr from `[x19]` at `0x142380`), then `bl #0x10e0` → `br x8` | vtable call (genuine CFI dispatch) | none in function; not proven | **UNRESOLVED** |
| 2 | `0x142a58` | text, func `0x142884..0x142b1c` | `ldr x8,[x8,#0xa0]` (vptr from `[x19]` at `0x142a4c`), then `bl #0x10e0` → `br x8` | vtable call (genuine CFI dispatch) | none in function; not proven | **UNRESOLVED** |
| 3 | `0x1672d8` | text, func `0x167288..0x16732c` | `ldr x2,[x8,#0xa0]` (vptr from `[x19]` at `0x1672c8`), `mov x17,x2; b #0x11dc` → `br x17` | vtable call (tail form, genuine CFI dispatch) | none in function; not proven | **UNRESOLVED** |
| 4 | `0x27e710` | text, func `0x27e6a8..0x27e890` | `ldr x8,[x19,#0xa0]` (function-pointer field), then `bl #0x10e0` → `br x8` | indirect call through field +0xa0 (genuine CFI dispatch) | none in function; not proven | **UNRESOLVED** |
| 5 | `0x2aae1c` | text, func `0x2aadd0..0x2aae78` | `ldr x8,[x8,#0xa0]` (vptr from `[x19]`/`[x0]`), then `bl #0x10e0` → `br x8` | vtable call (genuine CFI dispatch) | none in function; not proven | **UNRESOLVED** |
| 6 | `0x37b354` | text, func `0x37b234..0x37b418` | `ldr x8,[x8,#0xa0]` then `ldr w21,[x8,#0x10]` (no call through value) | plain data/field read | none in function | **REFUTED** |
| 7 | `0x38fa54` | text, func `0x38f97c..0x38fa74` | `ldr x8,[x8,#0xa0]` then `ldr x0,[x8,#0x300]`, fixed `bl #0x4163a0` | plain data/field read | none in function | **REFUTED** |
| 8 | `0x59d020` | text, func `0x59b078..0x5a1dc4` | `ldr x2,[x8,#0xa0]` (vptr from `[x19]` at `0x59d018`), `mov x17,x2; b #0x11dc` → `br x17` | vtable call (tail form, genuine CFI dispatch) | none in function; not proven | **UNRESOLVED** |
| 9 | `0x5ebb68` | rodata `0x5d6000..0x7a2000` (ASCII string data) | not code — "text" (string table `"HTMLplanTypedonessavekeepflaglink…"`) | text (rodata string) | n/a | **REFUTED** (Revision 2, re-verified) |
| 10 | `0xc49120` | past EOF (file size `0x83c000`) | not in file | past EOF | n/a | **REFUTED** (Revision 2, re-verified) |

Exact per-candidate raw output of the classifier and the writer check:

### Script: `classify_candidates.py`

```python
"""Classify each candidate: indirect dispatch through the loaded value or data/field read."""
import re
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

d = open('oss_wkc_23.6.0_core3.nro', 'rb').read()
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
MD.skipdata = True
MAGIC = bytes.fromhex('fed effe7'.replace(' ', ''))

CANDS = [0x14238c, 0x142a58, 0x1672d8, 0x27e710, 0x2aae1c, 0x37b354, 0x38fa54, 0x59d020]

def func_bounds(a):
    p = a
    while p > 0x80 and d[p-4:p] != MAGIC:
        p -= 4
    start = p
    q = start + 4
    while q < 0x5d6000 and d[q-4:q] != MAGIC:
        q += 4
    return start, q - 4

for c in CANDS:
    fs, fe = func_bounds(c)
    ins = list(MD.disasm(d[fs:fe], fs))
    idx = next(i for i, x in enumerate(ins) if x.address == c)
    ci = ins[idx]
    dst = ci.op_str.split(',')[0].strip()
    result = None
    for x in ins[idx+1:]:
        m, o = x.mnemonic, x.op_str
        # 1. indirect call through the loaded value
        if m in ('blr', 'br') and o.strip() == dst:
            result = (x.address, f'{m} {o} (direct indirect branch through {dst})'); break
        if m == 'bl' and o == '#0x10e0' and dst == 'x8':
            result = (x.address, f'bl #0x10e0 (CFI thunk checks [x8-4]==0xe7ffdefe then br x8)'); break
        if m == 'mov' and [y.strip() for y in o.split(',')] == ['x17', dst]:
            # CFI tail thunk sequence: mov x17,dst ... b #0x11dc
            for y in ins[idx+1:]:
                if y.mnemonic == 'b' and y.op_str == '#0x11dc' and y.address > x.address:
                    result = (x.address, f'mov x17,{dst}; b #0x11dc (CFI tail thunk checks [x17-4]==0xe7ffdefe then br x17)'); break
            if result: break
        # 2. data use of the loaded value as a pointer base
        if re.search(r'\[' + dst + r'(?:,|\])', o) and m.startswith(('ldr', 'str', 'ldp', 'stp', 'ldrb', 'ldrh', 'strb', 'strh')):
            result = (x.address, f'{m} {o} (loaded value used as data pointer)'); break
        # 3. loaded register overwritten -> stop
        if m in ('ldr','mov','adrp','add','sub','ldp') and o.split(',')[0].strip() == dst:
            result = (x.address, f'{m} {o} (loaded value overwritten, no use found)'); break
    kind = 'INDIRECT_DISPATCH' if result and ('thunk' in result[1] or result[1].startswith(('blr','br'))) else 'DATA_FIELD_READ'
    print(f'cand 0x{c:x}: {ci.mnemonic} {ci.op_str}')
    print(f'  function: 0x{fs:x}..0x{fe:x} (size 0x{fe-fs:x})')
    print(f'  first use of {dst}: ' + (f'0x{result[0]:x}: {result[1]}' if result else 'NONE within function'))
    print(f'  classification: {kind}')
```

### Exact command

```
$ cd switch/dynamic-work/ian_bs && .venv/Scripts/python.exe classify_candidates.py
```

### Raw output

```
cand 0x14238c: ldr x8, [x8, #0xa0]
  function: 0x142088..0x142498 (size 0x410)
  first use of x8: 0x142390: bl #0x10e0 (CFI thunk checks [x8-4]==0xe7ffdefe then br x8)
  classification: INDIRECT_DISPATCH
cand 0x142a58: ldr x8, [x8, #0xa0]
  function: 0x142884..0x142b1c (size 0x298)
  first use of x8: 0x142a5c: bl #0x10e0 (CFI thunk checks [x8-4]==0xe7ffdefe then br x8)
  classification: INDIRECT_DISPATCH
cand 0x1672d8: ldr x2, [x8, #0xa0]
  function: 0x167288..0x16732c (size 0xa4)
  first use of x2: 0x1672fc: mov x17,x2; b #0x11dc (CFI tail thunk checks [x17-4]==0xe7ffdefe then br x17)
  classification: INDIRECT_DISPATCH
cand 0x27e710: ldr x8, [x19, #0xa0]
  function: 0x27e6a8..0x27e890 (size 0x1e8)
  first use of x8: 0x27e728: bl #0x10e0 (CFI thunk checks [x8-4]==0xe7ffdefe then br x8)
  classification: INDIRECT_DISPATCH
cand 0x2aae1c: ldr x8, [x8, #0xa0]
  function: 0x2aadd0..0x2aae78 (size 0xa8)
  first use of x8: 0x2aae28: bl #0x10e0 (CFI thunk checks [x8-4]==0xe7ffdefe then br x8)
  classification: INDIRECT_DISPATCH
cand 0x37b354: ldr x8, [x8, #0xa0]
  function: 0x37b234..0x37b418 (size 0x1e4)
  first use of x8: 0x37b358: ldr w21, [x8, #0x10] (loaded value used as data pointer)
  classification: DATA_FIELD_READ
cand 0x38fa54: ldr x8, [x8, #0xa0]
  function: 0x38f97c..0x38fa74 (size 0xf8)
  first use of x8: 0x38fa5c: ldr x0, [x8, #0x300] (loaded value used as data pointer)
  classification: DATA_FIELD_READ
cand 0x59d020: ldr x2, [x8, #0xa0]
  function: 0x59b078..0x5a1dc4 (size 0x6d4c)
  first use of x2: 0x59d15c: mov x17,x2; b #0x11dc (CFI tail thunk checks [x17-4]==0xe7ffdefe then br x17)
  classification: INDIRECT_DISPATCH
```

### Script: `writer_check.py`

```python
"""Writer check for the +0xa0 field/slot read by each candidate."""
import struct, re
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

d = open('oss_wkc_23.6.0_core3.nro', 'rb').read()
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
MD.skipdata = True
MAGIC = bytes.fromhex('fed effe7'.replace(' ', ''))
CANDS = [0x14238c, 0x142a58, 0x1672d8, 0x27e710, 0x2aae1c, 0x37b354, 0x38fa54, 0x59d020]

def func_bounds(a):
    p = a
    while p > 0x80 and d[p-4:p] != MAGIC:
        p -= 4
    start = p
    q = start + 4
    while q < 0x5d6000 and d[q-4:q] != MAGIC:
        q += 4
    return start, q - 4

# global aligned word scan: STR/STUR 64/32-bit with imm12*8 == 0xa0
print('=== global aligned store words to [xN, #0xa0] in text [0x80,0x5d6000) ===')
glob = []
for a in range(0x80, 0x5d6000, 4):
    w = struct.unpack_from('<I', d, a)[0]
    for pat, name in ((0xF9000000, 'str x'), (0xB9000000, 'str w'),
                      (0xF8000000, 'stur x'), (0xB8000000, 'stur w')):
        if (w & 0xFFC00000) == pat:
            imm = (w >> 10) & 0xFFF
            rn = (w >> 5) & 0x1F
            rt = w & 0x1F
            if imm * 8 == 0xa0:
                kind = 'stack' if rn == 31 else 'object'
                glob.append((a, name, rn, rt, kind))
obj = [g for g in glob if g[4] == 'object']
print('total store words with #0xa0:', len(glob), '| non-SP (object-relative):', len(obj))
print('first 25 non-SP store sites:')
for a, name, rn, rt, kind in obj[:25]:
    print('  0x%x: %s x%d, [x%d, #0xa0]' % (a, name, rt, rn))

print()
print('=== per-candidate function writer check ===')
for c in CANDS:
    fs, fe = func_bounds(c)
    writers = []
    for ins in MD.disasm(d[fs:fe], fs):
        if ins.mnemonic.startswith(('str', 'stp', 'stur')) and '#0xa0' in ins.op_str:
            writers.append((ins.address, ins.mnemonic, ins.op_str))
    print('cand 0x%x: function 0x%x..0x%x, stores to #0xa0 inside function: %d %s'
          % (c, fs, fe, len(writers), [(hex(a), m, o) for a, m, o in writers]))
```

### Exact command

```
$ cd switch/dynamic-work/ian_bs && .venv/Scripts/python.exe writer_check.py
```

### Raw output

```
=== global aligned store words to [xN, #0xa0] in text [0x80,0x5d6000) ===
total store words with #0xa0: 376 | non-SP (object-relative): 261
first 25 non-SP store sites:
  0x2c090: str x x8, [x19, #0xa0]
  0x30dc0: str x x8, [x0, #0xa0]
  0x30fe0: str x x8, [x0, #0xa0]
  0x31240: str w x14, [x15, #0xa0]
  0x31324: str w x14, [x15, #0xa0]
  0x3760c: str x x22, [x26, #0xa0]
  0x4abbc: str x x8, [x19, #0xa0]
  0x4abd0: str x x8, [x19, #0xa0]
  0x4ac2c: str x x9, [x19, #0xa0]
  0x4b3d0: str x x19, [x19, #0xa0]
  0x58270: str x x8, [x19, #0xa0]
  0x5a088: str x x8, [x19, #0xa0]
  0x5d4d4: str x x31, [x19, #0xa0]
  0x6f11c: str w x24, [x28, #0xa0]
  0x6fd2c: str x x8, [x19, #0xa0]
  0x824e4: str x x31, [x19, #0xa0]
  0x8d2e8: str x x8, [x22, #0xa0]
  0x916ac: str x x2, [x9, #0xa0]
  0x93eb8: str x x21, [x8, #0xa0]
  0xa24f4: str w x31, [x22, #0xa0]
  0xa269c: str w x31, [x22, #0xa0]
  0xafd08: str w x8, [x28, #0xa0]
  0xbd9d8: str x x31, [x8, #0xa0]
  0xda824: str w x8, [x0, #0xa0]
  0xdb8f4: str w x31, [x19, #0xa0]

=== per-candidate function writer check ===
cand 0x14238c: function 0x142088..0x142498, stores to #0xa0 inside function: 0 []
cand 0x142a58: function 0x142884..0x142b1c, stores to #0xa0 inside function: 0 []
cand 0x1672d8: function 0x167288..0x16732c, stores to #0xa0 inside function: 0 []
cand 0x27e710: function 0x27e6a8..0x27e890, stores to #0xa0 inside function: 0 []
cand 0x2aae1c: function 0x2aadd0..0x2aae78, stores to #0xa0 inside function: 0 []
cand 0x37b354: function 0x37b234..0x37b418, stores to #0xa0 inside function: 0 []
cand 0x38fa54: function 0x38f97c..0x38fa74, stores to #0xa0 inside function: 0 []
cand 0x59d020: function 0x59b078..0x5a1dc4, stores to #0xa0 inside function: 0 []
```

**Writer conclusion:** no candidate function writes `+0xa0` itself. For the vtable-slot class the `+0xa0` slot is static vtable data (relocated at load), but the concrete vtable address/type is not resolved from the stripped image, so no writer address is proven. For the field class (`0x27e710`), 261 object-relative store words to `#0xa0` exist in text, but none is attributable to this object without type information. Per the verdict rule, the six dispatch candidates stay **UNRESOLVED**.

### Unicorn run of one genuine dispatch (`0x14238c` path) with a controlled fake vtable

The harness maps the decompressed NRO at `0x10000000` (relative branches/thunks work unchanged), maps a fake region at `0x20000000`, builds a fake object `[x19] → fake vtable`, puts a fake target address in `fake vtable + 0xa0`, puts CFI magic `0xe7ffdefe` at `target-4`, and starts at `IMG+0x142380` (block `ldr x8,[x19]; mov x0,x19; mov w1,#3; ldr x8,[x8,#0xa0]; bl #0x10e0`). It stops when the fake target is reached. A negative control uses wrong magic.

### Script: `unicorn_dispatch_test.py`

```python
"""Unicorn harness: run the candidate 0x14238c vtable-slot dispatch with a controlled fake vtable."""
from unicorn import Uc, UcError, UC_ARCH_ARM64, UC_MODE_ARM, UC_HOOK_CODE, UC_ERR_EXCEPTION
from unicorn.arm64_const import UC_ARM64_REG_X19, UC_ARM64_REG_LR, UC_ARM64_REG_PC, UC_ARM64_REG_X8, UC_ARM64_REG_X0
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
import struct

d = open('oss_wkc_23.6.0_core3.nro', 'rb').read()
IMG = 0x10000000
FAKE = 0x20000000
MAGIC = 0xE7FFDEFE
MD = Cs(CS_ARCH_ARM64, CS_MODE_ARM)

def run_case(label, magic_word, target_insn=b'\x40\x00\x80\x52\xc0\x03\x5f\xd6'):
    # target_insn default: mov w0,#0x42 ; ret
    uc = Uc(UC_ARCH_ARM64, UC_MODE_ARM)
    uc.mem_map(IMG, 0x900000)
    uc.mem_write(IMG, d)
    uc.mem_map(FAKE, 0x10000)
    OBJ = FAKE + 0x100
    VTABLE = FAKE + 0x200
    TARGET = FAKE + 0x1000
    uc.mem_write(OBJ, struct.pack('<Q', VTABLE))               # [obj]      = fake vtable
    uc.mem_write(VTABLE + 0xa0, struct.pack('<Q', TARGET))      # [vtable+0xa0] = fake target
    uc.mem_write(TARGET - 4, struct.pack('<I', magic_word))     # CFI magic word before target
    uc.mem_write(TARGET, target_insn)
    uc.reg_write(UC_ARM64_REG_X19, OBJ)
    uc.reg_write(UC_ARM64_REG_LR, FAKE + 0x8000)
    trace = []
    hit = {'target': False}
    def hook(uc, address, size, user_data):
        trace.append(address)
        if address == TARGET:
            hit['target'] = True
            uc.emu_stop()
    uc.hook_add(UC_HOOK_CODE, hook)
    err = None
    try:
        uc.emu_start(IMG + 0x142380, 0, count=64)
    except UcError as e:
        err = repr(e)
    print(f'--- {label} ---')
    print('start: IMG+0x142380 (ldr x8,[x19]; mov x0,x19; mov w1,#3; ldr x8,[x8,#0xa0]; bl 0x10e0)')
    print('x19(fake obj)=0x%x  [obj]=fake vtable 0x%x  [vtable+0xa0]=0x%x  [target-4]=0x%x'
          % (OBJ, VTABLE, TARGET, magic_word))
    print('trace:')
    for a in trace:
        if IMG <= a < IMG + len(d):
            off = a - IMG
            ins = list(MD.disasm(d[off:off+4], off))
            txt = (ins[0].mnemonic + ' ' + ins[0].op_str) if ins else '?'
            print('  0x%x: %s' % (off, txt))
        else:
            print('  0x%x: <fake region>' % a)
    print('reached_fake_target:', hit['target'])
    print('exception:', err)
    print('final_pc: 0x%x' % uc.reg_read(UC_ARM64_REG_PC))
    print()

run_case('POSITIVE: correct CFI magic 0xe7ffdefe at fake target-4', MAGIC)
run_case('NEGATIVE CONTROL: wrong CFI magic 0x00000000 at fake target-4', 0x00000000)
```

### Exact command

```
$ cd switch/dynamic-work/ian_bs && .venv/Scripts/python.exe unicorn_dispatch_test.py
```

### Raw output

```
--- POSITIVE: correct CFI magic 0xe7ffdefe at fake target-4 ---
start: IMG+0x142380 (ldr x8,[x19]; mov x0,x19; mov w1,#3; ldr x8,[x8,#0xa0]; bl 0x10e0)
x19(fake obj)=0x20000100  [obj]=fake vtable 0x20000200  [vtable+0xa0]=0x20001000  [target-4]=0xe7ffdefe
trace:
  0x142380: ldr x8, [x19]
  0x142384: mov x0, x19
  0x142388: mov w1, #3
  0x14238c: ldr x8, [x8, #0xa0]
  0x142390: bl #0x10e0
  0x10e0: ldur w16, [x8, #-4]
  0x10e4: mov x17, #0xdefe
  0x10e8: movk x17, #0xe7ff, lsl #16
  0x10ec: cmp w16, w17
  0x10f0: b.ne #0x10f8
  0x10f4: br x8
  0x20001000: <fake region>
reached_fake_target: True
exception: None
final_pc: 0x20001000

--- NEGATIVE CONTROL: wrong CFI magic 0x00000000 at fake target-4 ---
start: IMG+0x142380 (ldr x8,[x19]; mov x0,x19; mov w1,#3; ldr x8,[x8,#0xa0]; bl 0x10e0)
x19(fake obj)=0x20000100  [obj]=fake vtable 0x20000200  [vtable+0xa0]=0x20001000  [target-4]=0x0
trace:
  0x142380: ldr x8, [x19]
  0x142384: mov x0, x19
  0x142388: mov w1, #3
  0x14238c: ldr x8, [x8, #0xa0]
  0x142390: bl #0x10e0
  0x10e0: ldur w16, [x8, #-4]
  0x10e4: mov x17, #0xdefe
  0x10e8: movk x17, #0xe7ff, lsl #16
  0x10ec: cmp w16, w17
  0x10f0: b.ne #0x10f8
  0x10f8: udf #0xdead
reached_fake_target: False
exception: UcError()
final_pc: 0x100010f8
```

**What this proves and does not prove:** in this controlled harness, the code at `0x142388..0x142390` loads a pointer from `[fake vtable+0xa0]` and branches to it via the CFI thunk when the CFI magic matches (positive), and traps at `udf #0xdead` when the magic does not match (negative). This is evidence about this code piece and its dispatch mechanism only. It does not prove that any real receiver's vtable can be replaced by an attacker, and it is not proof of a broader security impact.

---

## Proven vs inferred vs unproven

- **PROVEN (static bytes):** the 8 candidate addresses, their instruction words, the block text, the vtable-slot/field base derivation, the CFI thunk behaviour (`bl #0x10e0` → check `[x8-4]` for `0xe7ffdefe` → `br x8`; `b #0x11dc` → check `[x17-4]` → `br x17`), and that 6 candidates reach an indirect dispatch through the loaded `+0xa0` value while 2 only dereference it as data. Proven by Capstone blocks and the classifier output.
- **PROVEN (dynamic, this code piece only):** candidate `0x14238c` really dispatches to a fake target placed in `[fake vtable+0xa0]` in Unicorn, and the negative control traps when the CFI magic is wrong.
- **PROVEN (exclusions):** `0x5ebb68` lies in rodata and is ASCII string data; `0xc49120` is past EOF (`0x83c000`).
- **UNPROVEN:** the writer (construction/initialisation site) of the `+0xa0` slot/field for every candidate; the concrete vtable/object type of `x19`; any attacker control of the vtable/field; any runtime path to these functions.
- **NOT CLAIMED:** a vtable hijack, a vulnerability, exploitability, or any console/runtime behaviour. No console, no test code on hardware, no firmware update was used. Runtime behaviour of retail `oss_wkc` is **NOT TESTED**.

---

## GLOBAL SELF-REVIEW

| Area | Status | Candidate verdict(s) | Evidence present | Weakest point |
|---|---|---|---|---|
| 1 — Candidates 1–2 (`0x14238c`, `0x142a58`) | PARTIAL (block + classification DONE; writer not proven) | `0x14238c`: UNRESOLVED; `0x142a58`: UNRESOLVED | yes — script, command, raw output, verbatim ±16 blocks, classifier, in-function writer check | No writer of the `+0xa0` vtable slot at a concrete address; `x19` type unresolved |
| 2 — Candidates 3–4 (`0x1672d8`, `0x27e710`) | PARTIAL (block + classification DONE; writer not proven) | `0x1672d8`: UNRESOLVED; `0x27e710`: UNRESOLVED | yes — script, command, raw output, verbatim ±16 blocks, classifier, in-function writer check | No writer proven; for `0x27e710` 261 global `#0xa0` store sites exist but none attributable to the object |
| 3 — Candidates 5–6 (`0x2aae1c`, `0x37b354`) | PARTIAL (candidate 5 writer not proven; candidate 6 fully classified) | `0x2aae1c`: UNRESOLVED; `0x37b354`: REFUTED | yes — script, command, raw output, verbatim ±16 blocks, classifier, in-function writer check | `0x2aae1c` writer not proven; candidate 6 refutation is static only (no runtime) |
| 4 — Candidates 7–8 (`0x38fa54`, `0x59d020`) | PARTIAL (candidate 8 writer not proven; candidate 7 fully classified) | `0x38fa54`: REFUTED; `0x59d020`: UNRESOLVED | yes — script, command, raw output, verbatim ±16 blocks, classifier, in-function writer check | `0x59d020` writer not proven; candidate 7 refutation is static only |
| 5 — Summary of 10 + Unicorn run | DONE (summary + one real Unicorn run; overall verdict UNRESOLVED) | 6 dispatch: UNRESOLVED; `0x37b354`, `0x38fa54`, `0x5ebb68`, `0xc49120`: REFUTED | yes — table, summary script, classifier, writer output, Unicorn script/command/raw output | Only one of the six dispatch sites was dynamically run; the other five are static only; no writer proven; no literal `blr` exists (all dispatches are CFI-thunk `br`) |

**DeepSeek loop:** 0 rounds (not run; no DeepSeek access in this environment). **OpenCode check:** the local OpenCode CLI (`opencode-cli.exe`, `opencode v2.7.0`) was invoked on this report. Attempt 1 returned an empty answer with exit 0. Attempt 2 with the full review question timed out after ~289 s with no output. Attempt 3 (background, short prompt) produced a 0-byte log after ~90 s and was stopped. **No OpenCode review answer was obtained**, so the report was **not** independently verified by OpenCode. This is a blocker for the AGENTS.md verification step; the upload/claim step was not performed.

## Exact next step

Resolve the writer and the receiver type for the six dispatch candidates, starting with `0x14238c` (function `0x142088`) and `0x27e710` (function `0x27e6a8`): trace direct callers of each function, identify the concrete class/vtable constructor that writes `[object]` (vtable pointer) or `[object,#0xa0]` (function-pointer field), and then run the same controlled Unicorn harness with the real vtable bytes relocated from the image (DT_RELR applied) to confirm the actual `+0xa0` slot target. Do not call any candidate a vtable hijack until that writer address is proven. Also run the required DeepSeek review loop before any upload (not done in this pass).
