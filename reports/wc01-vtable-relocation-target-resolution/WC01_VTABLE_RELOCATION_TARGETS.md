# WC-01 XPath Vtable Relocation and `+0xa0` Target Resolution

**Task:** AI TASK 4.0 — resolve the currently UNKNOWN target set for XPath-related virtual dispatch at vtable slot `+0xa0` using the exact matching relocation-bearing artifact.
**Date:** 2026-12-29
**Scope:** HOS 23.0.0 and 23.5.0 `core_3` (`cfi_nncfi`) `webkit_wkc.nro` — analyzed separately, per artifact hash. `core_0` recorded for separation only (not used as evidence).
**Static analysis only.** No binary was executed. No console, no OOM test, no crash test was performed.

---

## 0. Required verdict

**VERDICT: `VTABLE_TARGETS_RESOLVED`**

- The relocation-bearing region of both `core_3` `webkit_wkc.nro` images was recovered from the **DT_RELR** table (not from raw unrelocated bytes). 188,822 (23.0.0) and 188,734 (23.5.0) relative relocations were decoded and applied with load-bias convention `B = 0`.
- The complete vtable region was enumerated: **5,952 vtables (23.0.0)** and **5,948 vtables (23.5.0)**. Of these, **2,685 in each build** have at least 21 slots and therefore touch slot index 20 (**`+0xa0`**).
- The **slot `+0xa0` target set is complete: 148 unique targets in 23.0.0 and 148 unique targets in 23.5.0**. Every target has the CFI magic `0xe7ffdefe` at `NRO VA − 4` and an exact FDE boundary from `.eh_frame` (148/148 in both builds).
- The **XPath::Expression vtables** identifiable by symbol in 23.5.0 (36 vtables) have only **2 or 4 slots**. They have **no `+0xa0` slot**. A receiver whose vptr is an XPath expression vtable therefore cannot supply `+0xa0`.
- The earlier UNKNOWN edge **`vtable+0xa0 → XPath::evaluatePredicate` (23.0.0 NRO VA `0x195c024` / ELF VMA `0x195bfa4`)** is now **REFUTED** for both `core_3` builds: that NRO address occurs in **zero** vtable slots (any slot, not only `+0xa0`), in **zero** RELR relocation slots, and **zero** times as a raw 64-bit value in either NRO.
- Sub-status that stays partial/unknown: **class ownership of each vtable is UNKNOWN** because all typeinfo pointer fields are `0` (RTTI is stripped), and **symbol identity** is available for only **3 of 148 targets** per build (via embedded signature strings). These do not limit the target set itself, which is finite and enumerated.

Sub-verdicts:

| Question | Verdict |
|---|---|
| Relocation-bearing vtable region recovered | **CONFIRMED (static)** for 23.0.0 and 23.5.0 `core_3` |
| Full vtable enumeration and slot `+0xa0` target set | **CONFIRMED (static)**: 148 unique targets per build |
| XPath::Expression vtable has `+0xa0` slot | **REFUTED**: max 4 slots (23.5.0, 36 named vtables) |
| `vtable+0xa0 → 0x195c024` (23.0.0 `evaluatePredicate`) | **REFUTED (static, in-artifact)**: target is in no vtable slot |
| `vtable+0xa0 → 0x19ce6f4` (23.0.0 `+0xa0` dispatch function) | **REFUTED (static)**: not a vtable slot target |
| Receiver class identity for the 2,685 `+0xa0` vtables | **UNKNOWN**: RTTI/typeinfo stripped |
| Symbol names of the 148 targets | **PARTIAL**: 3/148 per build recovered; rest UNKNOWN |
| 23.0.0 XPath vtable symbolic naming | **UNKNOWN**: no 23.0.0 XPath symbol map; no cross-build offset transfer |
| Runtime behaviour / reachability / crash | **NOT TESTED** |

No claim of crash, exploit primitive, privilege escalation, sandbox escape, or jailbreak is made.

---

## 1. Inputs and artifact identity

### 1.1 Named input reports

The prompt names three report paths under `reports/…`. In this working tree the directory `reports/` does not exist. The **exact filenames** were located under the project's prior-task working folder `.pz_tmp/wc01_task5/`, and their SHA-256 values match the manifest `WC01_XPATH_PAGE_TO_SINK_support/inputs.sha256` and `inputs.sizes` byte for byte (no similarly named file was substituted):

| Named report (exact filename) | Located copy | Size (bytes) | SHA-256 (measured) | Manifest match |
|---|---|---:|---|---|
| `WC01_PAGE_REACHABILITY_AUDIT.md` | `.pz_tmp/wc01_task5/WC01_PAGE_REACHABILITY_AUDIT.md` | 25,875 | `2516b70ba57c08db83f6fc12f3f676ba77895d5ae308f0ebaf9ba4d9b5981843` | matches `inputs.sha256` + `inputs.sizes` |
| `WC01_XPATH_VIRTUAL_DISPATCH.md` | `.pz_tmp/wc01_task5/WC01_XPATH_VIRTUAL_DISPATCH.md` | 48,569 | `70436d31a2a46a5d619ea9680089a68fd7a3ac89a9c32932fb4d66c470b7d801` | matches |
| `WC01_SERIALIZER_BINDING_AUDIT.md` | `.pz_tmp/wc01_task5/WC01_SERIALIZER_BINDING_AUDIT.md` | 54,137 | `f1a8fa3a869ee9bb8c9a3ad008100b1dc102cba056a000e279eb57afd3343f63` | matches |

Path note: the prompt names `reports/<dir>/<file>`; those path segments are absent from this workspace, so the reports were read from the above exact-name copies under `.pz_tmp/wc01_task5/`. No content from a different-named report was used as a substitute.

### 1.2 Binary artifacts (own measurements, `sha256sum`)

All binaries are under the reference firmware folder `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\analysis\` (referred to below as `…/analysis/`).

| Role | File (relative to `…/analysis/`) | Size (bytes) | SHA-256 (own measurement) | Matches named report |
|---|---|---:|---|---|
| 23.0.0 `core_3` `webkit_wkc.nro` (`cfi_nncfi`) | `nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | `WC01_XPATH_VIRTUAL_DISPATCH.md` §1.1 (identical) |
| 23.5.0 `core_3` `webkit_wkc.nro` (`cfi_nncfi`) | `nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | idem (identical) |
| 23.0.0 `core_3` code ELF container | `webkit_peer/deep/core_3_23.0.0_webkit_wkc.elf` | 27,926,680 | `7b55e0fe32c9f3c5f802ab4aa24f7507ee15427e5883710537db1f020b3dc996` | idem |
| 23.5.0 `core_3` code ELF container | `webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf` | 27,934,872 | `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af` | idem |
| 23.0.0 `core_0` `webkit_wkc.nro` (`cfi_nocfi`), separation only | `nro_unpacked/23.0.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro` | 19,288,064 | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` | idem |
| 23.5.0 `core_0` `webkit_wkc.nro` (`cfi_nocfi`), separation only | `nro_unpacked/23.5.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | idem |

### 1.3 Internal build labels (`BrowserDll/BrowserDll_<ver>/buildinfo/buildinfo.dat`, read directly)

- **23.0.0:** `revision:55481 platform:NX64 configuration:Release date:2026-08-21 11:50 netfront_3:3.31.11 netfront_0:0.31.2 nup_version:23.0.0`
- **23.5.0:** `revision:56238 platform:NX64 configuration:Release date:2026-10-26 22:47 netfront_3:3.31.18 netfront_0:0.31.5 nup_version:23.5.0`

**Identity separation:** this report establishes **archive identity** (SHA-256) and **internal build consistency** (`buildinfo` + matching NRO/ELF/table content) only. **Nintendo cryptographic authenticity is NOT TESTED** (no signature/certificate verification was done). **Physical-console attribution is NOT ESTABLISHED** (no console was used). `core_3` and `core_0` are separate builds and are not merged; 23.0.0 and 23.5.0 are separate builds and no offset is transferred between them.

### 1.4 Address conventions

- **NRO VA** — byte offset in the unpacked `.nro` file (header included). In these files the `NRO0` header begins at file offset `0x10`; the `.text` bytes begin at file offset `0x80`; `TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv` confirms `ELF VMA = NRO VA − 0x80` (e.g., `XPath::evaluatePredicate`: NRO `0x19dbe9c` / ELF `0x19dbe1c`).
- **ELF VMA** — address in the code-only analysis ELF container. `ELF VMA = NRO VA − 0x80`.
- **File offset** — for these NROs, file offset equals NRO VA.
- No NSO offsets are used.

Vtable slot values (relocation addends) are stored in this same coordinate: they equal **NRO VA** of the target. Example: slot value `0x7061c` in 23.5.0 is ELF VMA `0x7059c`.

---

## 2. Relocation-bearing region recovery

### 2.1 Section layout from the NRO header (read at file 0x10)

| Field | 23.0.0 | 23.5.0 |
|---|---:|---:|
| `NRO0` header file offset | 0x10 | 0x10 |
| NRO total size | 0x2111000 (34,672,640) | 0x2114000 (34,684,928) |
| `.text` (file offsets used) | 0x80 .. 0x1aa2000 | 0x80 .. 0x1aa4000 |
| `.rodata` | 0x1aa2000 .. 0x1f39000 (size 0x497000) | 0x1aa4000 .. 0x1f3d000 (size 0x499000) |
| `.data` | 0x1f39000 .. 0x2111000 (size 0x1d8000) | 0x1f3d000 .. 0x2114000 (size 0x1d7000) |
| `.bss` size | 0x2a000 | 0x2a000 |
| `.dynamic` file offset | 0x20e9030 | 0x20ec688 |
| Dynamic entries found | 21 (ending with `DT_NULL`) | 21 |

### 2.2 Dynamic table (tags and values, direct read)

Same tag set in both builds; only offsets/sizes differ:

| Tag | Name | 23.0.0 value | 23.5.0 value |
|---|---|---:|---:|
| 0x7 | `DT_RELA` | 0x1aa20a8 | 0x1aa40a8 |
| 0x8 | `DT_RELASZ` | 0x8310 | 0x8310 |
| 0x9 | `DT_RELAENT` | 0x18 | 0x18 |
| 0x24 | **`DT_RELR`** | **0x1ab54e8** | **0x1ab7620** |
| 0x23 | **`DT_RELRSZ`** | **0x76a8** | **0x7680** |
| 0x25 | **`DT_RELRENT`** | **0x8** | **0x8** |
| 0x17 | `DT_JMPREL` | 0x1aaa3b8 | 0x1aac3b8 |
| 0x2 | `DT_PLTRELSZ` | 0xb130 | 0xb268 |
| 0x3 | `DT_PLTGOT` | 0x20f2fe8 | 0x20f5fe8 |
| 0x14 | `DT_PLTREL` | 0x7 (RELA) | 0x7 (RELA) |
| 0x6 | `DT_SYMTAB` | 0x1ac3220 | 0x1ac53b8 |
| 0xb | `DT_SYMENT` | 0x18 | 0x18 |
| 0x5 | `DT_STRTAB` | 0x1adf8e8 | 0x1ae1d50 |
| 0xa | `DT_STRSZ` | 0x3338c | 0x33a26 |
| 0x6ffffef5 | `DT_GNU_HASH` | 0x1abcb90 | 0x1abeca0 |
| 0x19 | `DT_INIT_ARRAY` | 0x1f39000 | 0x1f3d000 |
| 0x1b | `DT_INIT_ARRAYSZ` | 0x4b8 | 0x4b8 |

### 2.3 Relocation types actually used

- **`DT_RELA` (`rela.dyn`)**: 1,398 entries in both builds (`0x8310 / 0x18`). Types: `0x101` (`R_AARCH64_ABS64`, 1,372 entries) and `0x401` (`R_AARCH64_GLOB_DAT`, 26 entries). All are import-symbol relocations with `r_addend = 0` (dynsym names include `__cxa_pure_virtual`, `strlen`, `wkcMemoryNotifyNoMemoryPeer` import, etc.). **There are no `R_AARCH64_RELATIVE` entries in `DT_RELA`.**
- **`DT_JMPREL` (`rela.plt`)**: 1,890 (23.0.0) / 1,903 (23.5.0) entries, all type `0x402` (`R_AARCH64_JUMP_SLOT`), addend 0.
- **`DT_RELR`**: packed relative relocations; all entries are implicitly `R_AARCH64_RELATIVE` (packed bitmap form, no explicit type field). **This is the relocation table that holds all internal pointers, including every vtable slot.**

### 2.4 RELR decoding and reconstruction algorithm (implemented in `WC01_VTABLE_RELOCATION_support/full_analysis.py`)

```
read dynamic table at .dynamic file offset
relr = DT_RELR; size = DT_RELRSZ; ent = DT_RELRENT (=8); n = size / ent
online = []            # relocation slot addresses (NRO VA == file offset)
base = None
for each 8-byte little-endian entry e in [relr, relr+size):
    if (e & 1) == 0:               # address entry
        base = e
        online.append(e)
    else:                          # bitmap entry for the next 63 slots
        bits = e >> 1
        j = 1
        while bits:
            if bits & 1:
                online.append(base + 8*j)
            bits >>= 1; j += 1
        base += 63*8
```

Applying relocations in memory (analysis only, no execution):

```
for a in online:
    value = u64(file[a])            # stored addend = link-time NRO VA
    image[a] = (load_bias + value) & 0xffffffffffffffff
```

**Load-bias assumption:** the runtime slot content is `B + stored_addend`, where `B` is the NRO load base. All analyses here set **`B = 0`**, so the "relocated value" equals the stored addend, which is an NRO VA. The decoder output was cross-checked by requiring that stored addends resolve to code addresses whose `NRO VA − 4` equals `0xe7ffdefe` (91 %+ of first-5000 sampled relocations are code/rodata/data pointers; see `full_analysis.log`/`relr_check.py`).

### 2.5 RELR results

| Build | DT_RELR entries | Decoded relocations | Target range (NRO VA) | Target section |
|---|---:|---:|---|---|
| 23.0.0 | 3,797 | **188,822** | 0x1f39000 .. 0x2110908 | `.data` only |
| 23.5.0 | 3,792 | **188,734** | 0x1f3d000 .. 0x2113908 | `.data` only |

- Every RELR target lies in the `.data` segment (which includes the `INIT_ARRAY`, vtable region, and GOT-like tables). No RELR target lies in `.text` or `.rodata`.
- No zero-valued slots: every RELR target holds a non-zero NRO VA.
- Before relocation, the raw bytes at a RELR target hold the addend (e.g., 23.0.0 at `0x1f39000` holds `0x13d0`, the first init-array function). A vtable slot such as `+0xa0` therefore has **no meaningful value until the RELR relocation is applied** — this is why earlier scans that treated stored bytes as pointers were invalid.

---

## 3. Vtable enumeration

### 3.1 Layout observed (Itanium C++ ABI, RTTI stripped)

Each vtable address point (the object's `vptr`) is preceded by two words:

```
vtable_base = ap − 0x10 : offset-to-top (8 bytes, signed; always 0 in all enumerated vtables)
vtable_base + 0x8       : typeinfo pointer (8 bytes; always 0 in all enumerated vtables)
ap + 0x00               : slot 0  (virtual function pointer, NRO VA)
ap + 0x08               : slot 1
...
ap + 0xa0               : slot 20  ← the target of `ldr xT, [vptr, #0xa0]`
```

- **`offset-to-top = 0` and `typeinfo = 0` in every enumerated vtable**: typeinfo/RTTI is disabled in these builds. Zero words need no relocation, so they are not in the RELR list. **Class names cannot be recovered from vtables.**
- Every enumerated slot value is a RELR relocation target whose stored addend is an NRO VA with `0xe7ffdefe` at `NRO VA − 4`.

### 3.2 Enumeration algorithm (no raw unrelocated matching)

1. Decode RELR and build `relmap[slot_addr] = stored_addend` (equivalent to relocated value with `B = 0`).
2. Scan `.data` at 8-byte alignment for a candidate vtable base `o`:
   - `o + 16` is a RELR target;
   - `q0 = raw/reloc u64 at o` is **not** a CFI code pointer, is a multiple of 8, and is in `[-0x100000, 0x100000]`;
   - `q1 = u64 at o+8` is `0` or a data pointer (not a CFI code pointer);
   - the value at `o+16` is a code pointer: `NRO VA − 4` holds `0xe7ffdefe`.
   - Count `k` contiguous slots (`o+16+8*i` all RELR targets with CFI-valid code pointers).
   - Record vtable with `base = o`, `ap = o+16`, `nslots = k`; advance scan to `o + 16 + 8*k`.
3. Slot `+0xa0` exists iff `k > 20`; its target is `relmap[ap + 0xa0]`.
4. For each unique target: check exact FDE boundary from `.eh_frame` and CFI magic.

### 3.3 Results

| Metric | 23.0.0 | 23.5.0 |
|---|---:|---:|
| Vtable base range (NRO VA) | 0x1f38ff0 .. 0x210aec0 | 0x1f3cff0 .. 0x210dec0 |
| Address-point range (NRO VA) | 0x1f39000 .. 0x210aed0 | 0x1f3d000 .. 0x210ded0 |
| Vtables enumerated | **5,952** | **5,948** |
| Vtables with ≥ 21 slots (touch slot 20 / `+0xa0`) | **2,685** | **2,685** |
| Unique `+0xa0` targets | **148** | **148** |
| `+0xa0` vtable address-point range (NRO VA) | 0x1f39000 .. 0x20e8f48 | 0x1f3d000 .. 0x20ec5a0 |
| FDEs parsed from `.eh_frame` (whole image) | 70,965 | 70,983 |
| Targets with CFI magic at `NRO VA − 4` | 148/148 | 148/148 |
| Targets with exact FDE boundary | 148/148 | 148/148 |

Output files: `WC01_VTABLE_RELOCATION_support/vtables_23.0.0.tsv` and `vtables_23.5.0.tsv` (all 5,952 / 5,948 vtables: base, address point, offset-to-top, typeinfo, slot count, `+0xa0` target).

---

## 4. XPath vtables and slot `+0xa0`

### 4.1 XPath::XPath::Expression hierarchy vtables (23.5.0)

Using the 38 XPath symbol rows of `TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv` (23.5.0; the 23.0.0 rows are `UNRESOLVED`), **36 vtables** in 23.5.0 contain a mapped XPath symbol slot. Full table: `WC01_VTABLE_RELOCATION_support/xpath_vtables_23.5.0.tsv`.

- Range: vtable base `0x20e5588` .. `0x20e5d48`, address point `0x20e5598` .. `0x20e5d58` (NRO VA).
- Each has **2 or 4 slots**: slot 0 = `WebCore::XPath::Expression::~Expression()` (`NRO 0x19cfbf4`) or a subclass destructor (`Filter`, `LocationPath`, `Path`), slot 1 = complete-object destructor (`0x19d414c` for Expression subclasses), slot 2 = the class's `evaluate() const` (38 symbol hits across these vtables, e.g. `FunId::evaluate` `0x19cfe34`, `FunLocalName::evaluate` `0x19d0558`, `FunName::evaluate` `0x19d0958`, `LocationPath::evaluate` `0x19d9c88`, …), slot 3 = a small helper-thunk (`0x1402ac` or `0x159d2c`).
- **Maximum slot count = 4.** Therefore **none of these XPath vtables has a slot at index 20 (`+0xa0` = byte offset 0xa0 = slot 20)**. An object whose vptr is an XPath expression vtable cannot be the receiver whose `+0xa0` is loaded by the XPath code.
- Example slot layout (vtable base `0x20e5ce8`, ap `0x20e5cf8`, class `XPath::EqTestOp`):
  `[+0x00=0x19cfbf4 ~Expression, +0x08=0x19d414c ~EqTestOp, +0x10=0x19db79c EqTestOp::evaluate, +0x18=0x7061c (mov w0,#1; ret)]`, then `[0, 0]` starts the next vtable.

### 4.2 XPath code sites that load `[vptr, #0xa0]`

Verification by direct decode (Capstone, `sites.py` / `site_names.py`). ELF VMA = NRO VA − 0x80.

**23.0.0** — 14 sites listed in `WC01_XPATH_VIRTUAL_DISPATCH.md` §4.1, all verified at the stated ELF VMA:

| ELF VMA | NRO VA | Instruction | Containing function NRO VA (FDE size) | Symbol identity |
|---|---|---|---|---|
| 0x19c2620 | 0x19c26a0 | `ldr x20, [x8, #0xa0]` | 0x19c2294 (0x9c0) | UNKNOWN (no 23.0.0 sig string/map) |
| 0x19ce4cc | 0x19ce54c | `ldr x8, [x8, #0xa0]` | 0x19ce504 (0x124) | UNKNOWN |
| **0x19ce6bc** | **0x19ce73c** | **`ldr x8, [x8, #0xa0]`** | **0x19ce6f4 (0x1f4)** | UNKNOWN |
| 0x19cf478 | 0x19cf4f8 | `ldr x8, [x8, #0xa0]` | 0x19cf474 (0x2a0) | UNKNOWN |
| 0x19cf4ac | 0x19cf52c | `ldr x8, [x8, #0xa0]` | 0x19cf474 (0x2a0) | UNKNOWN |
| 0x19cfa48 | 0x19cfac8 | `ldr x8, [x8, #0xa0]` | 0x19cfa44 (0x22c) | UNKNOWN |
| 0x19cfaa4 | 0x19cfb24 | `ldr x8, [x8, #0xa0]` | 0x19cfa44 (0x22c) | UNKNOWN |
| 0x19d3eb0 | 0x19d3f30 | `ldr x0, [sp, #0xa0]` | 0x19d3b00 (0x1d68) | SP-based, not a vtable load |
| 0x19dcb74 | 0x19dcbf4 | `ldr x8, [x8, #0xa0]` | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcb8c | 0x19dcc0c | `ldr x8, [x8, #0xa0]` | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcbf8 | 0x19dcc78 | `ldr x8, [x8, #0xa0]` | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcc18 | 0x19dcc98 | `ldr x8, [x8, #0xa0]` | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcdc8 | 0x19dce48 | `ldr x8, [x8, #0xa0]` | 0x19dce14 (0x100) | UNKNOWN |
| 0x19ddbd0 | 0x19ddc50 | `ldr x27, [sp, #0xa0]` | 0x19dda90 (0x1f8) | SP-based, not a vtable load |

So 23.0.0 has **12 object `+0xa0` loads in 7 distinct functions** (plus 2 SP-based loads). The candidate dispatch function is NRO `0x19ce6f4` (ELF `0x19ce674`, FDE size `0x1f4`, CFI magic at NRO `0x19ce6f0` = `0xe7ffdefe`). Its instruction sequence at NRO `0x19ce73c..0x19ce760`:

```
0x19ce73c  ldr  x8, [x8, #0xa0]
0x19ce740  mov  x23, x1
0x19ce744  bl   #0x10e0              ; CFI dispatch stub for x8
0x19ce748  mov  w8, #1
0x19ce74c  mov  w9, #0x39e
0x19ce750  cmp  w0, #9
0x19ce754  lsl  w8, w8, w0
0x19ce758  and  w8, w8, w9
0x19ce75c  ccmp w8, #0, #4, ls
0x19ce760  b.eq #0x19ce8d4
```

This is a virtual call returning a small enum (0..9) then tested against bitmask `0x39e` — consistent with a node-type filter, but the receiver class is **not** statically named in the 23.0.0 NRO.

**23.5.0** — 12 sites listed in `WC01_XPATH_VIRTUAL_DISPATCH.md` §4.1; 11 verified as object `+0xa0` loads, **1 is not a `+0xa0` load**:

| ELF VMA | NRO VA | Instruction | Containing function NRO VA (FDE size) | Symbol identity |
|---|---|---|---|---|
| 0x19cf4dc | 0x19cf55c | `ldr x8, [x8, #0xa0]` | 0x19cf514 (0x124) | UNKNOWN |
| 0x19cf6cc | 0x19cf74c | `ldr x8, [x8, #0xa0]` | 0x19cf704 (0x1f4) | UNKNOWN |
| 0x19d0598 | 0x19d0618 | `ldr x8, [x8, #0xa0]` | 0x19d0558 (0x2b4) | `XPath::FunLocalName::evaluate() const` |
| 0x19d05cc | 0x19d064c | `ldr x8, [x8, #0xa0]` | 0x19d0558 (0x2b4) | `XPath::FunLocalName::evaluate() const` |
| 0x19d0bb8 | 0x19d0c38 | `ldr x8, [x8, #0xa0]` | 0x19d0bb4 (0x22c) | UNKNOWN |
| 0x19d0c14 | 0x19d0c94 | `ldr x8, [x8, #0xa0]` | 0x19d0bb4 (0x22c) | UNKNOWN |
| 0x19d547c | 0x19d54fc | **`bl #0x10e0`** — no `+0xa0` load here | 0x19d50b8 (0x1cf4) | prior list off; preceding `0x19d5478` is `ldr x8,[x8,#8]` (slot +8) |
| 0x19de244 | 0x19de2c4 | `ldr x8, [x8, #0xa0]` | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de25c | 0x19de2dc | `ldr x8, [x8, #0xa0]` | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de2c8 | 0x19de348 | `ldr x8, [x8, #0xa0]` | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de2e8 | 0x19de368 | `ldr x8, [x8, #0xa0]` | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de498 | 0x19de518 | `ldr x8, [x8, #0xa0]` | 0x19de4e4 (0x100) | UNKNOWN |

So 23.5.0 has **11 verified object `+0xa0` loads in 6 distinct functions**. One prior-listed 23.5.0 address (`0x19d547c`) is a CFI dispatch `bl` belonging to a slot `+8` virtual (`ldr x8,[x8,#8]` at `0x19d5478`); it is **not** a `+0xa0` site. This is recorded as a correction/counter-evidence item to the prior report.

In both builds, the **possible targets of these `+0xa0` loads are exactly the 148-target set** (nothing else can be stored at `vptr + 0xa0` for a vtable in the image):

- 23.0.0: `WC01_VTABLE_RELOCATION_support/plus_a0_targets_23.0.0.tsv` (148 rows).
- 23.5.0: `WC01_VTABLE_RELOCATION_support/plus_a0_targets_23.5.0.tsv` (148 rows).

---

## 5. Target verification

For every one of the 148 unique `+0xa0` targets per build, `full_analysis.py` records: NRO VA, ELF VMA (= NRO − 0x80), CFI magic at `NRO VA − 4`, magic value, FDE start (same NRO VA), FDE size, FDE end, next CFI entry, recovered signature-string name (if any), symbol-map name (if any), and number of vtables using it at slot 20.

### 5.1 Summary

| Check | 23.0.0 | 23.5.0 |
|---|---:|---:|
| Unique `+0xa0` targets | 148 | 148 |
| CFI magic `0xe7ffdefe` at `NRO VA − 4` | 148/148 | 148/148 |
| Exact FDE boundary (`.eh_frame`, start + size) | 148/148 | 148/148 |
| Target is in `.text` | 148/148 | 148/148 |
| Signature-string name recovered | 3/148 | 3/148 |
| Symbol-map name (TASK2_1 / dynsym) | 0/148 | 0/148 |

### 5.2 Most-referenced `+0xa0` targets (identical multiplicities in both builds, distinct addresses; per-build)

23.5.0 (NRO VA / ELF VMA / FDE size / vtables at slot `+0xa0`):

| NRO VA | ELF VMA | FDE size | Vtables at `+0xa0` | Notes |
|---|---|---:|---:|---|
| 0x159c420 | 0x159c3a0 | 0xcc | 1,934 | signature string: `Structure *JSC::StructureIDTable::get(StructureID)` |
| 0x7061c | 0x7059c | 0x8 | 193 | `mov w0, #1; ret` |
| 0x6ea4c | 0x6e9cc | 0x8 | 114 | `mov w0, wzr; ret` |
| 0x68e9c | 0x68e1c | 0x4 | 77 | `ret` |
| 0x2dff00 | 0x2dfe80 | 0x8 | 76 | `mov w0, wzr; ret` |
| 0x1523fe0 | 0x1523f60 | 0x20 | 31 | small getter |
| 0x53c8d8 | 0x53c858 | 0x10 | 22 | small thunk (`b #0x565694`) |
| 0xc6d8d4 | 0xc6d854 | 0x128 | 10 | not disassembled in this report |
| 0x15a874 | 0x15a7f4 | 0x8 | 8 | `mov w0, #9; ret` |
| 0x47b06c | 0x47afec | 0x8 | 8 | — |

23.0.0 (per-build; no offset transfer from 23.5.0):

| NRO VA | ELF VMA | FDE size | Vtables at `+0xa0` | Notes |
|---|---|---:|---:|---|
| 0x159abe0 | 0x159ab60 | 0xcc | 1,934 | signature string: `Structure *JSC::StructureIDTable::get(StructureID)` |
| 0x705ec | 0x7056c | 0x8 | 193 | — |
| 0x6ea1c | 0x6e99c | 0x8 | 114 | — |
| 0x68e6c | 0x68dec | 0x4 | 77 | — |
| 0x2dfeb0 | 0x2dfe30 | 0x8 | 76 | — |
| 0x1522a10 | 0x1522990 | 0x20 | 31 | — |
| 0x53c590 | 0x53c510 | 0x10 | 22 | — |
| 0xc6c1e4 | 0xc6c164 | 0x128 | 10 | — |
| 0x15a81c | 0x15a79c | 0x8 | 8 | — |
| 0x47ad44 | 0x47acc4 | 0x8 | 8 | — |

The remaining 138 targets per build are listed with the same fields in the per-version TSV.

### 5.3 Named targets (signature-string recovery, same method as `TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv`)

A name is assigned when an `ADRP+ADD` pair inside the function's FDE range references a human-readable signature string in `.rodata` (e.g., 23.5.0 `evaluatePredicate` references `0x1b9b027` at NRO `0x19dbef4`). Applied to the 148 `+0xa0` targets:

| Build | NRO VA (ELF VMA) | FDE size | Signature-string name | Vtables at `+0xa0` |
|---|---|---|---:|---:|
| 23.0.0 | 0x1000f98 (0x1000f18) | 0x210 | `void WebCore::EventSource::abortConnectionAttempt()` | 1 |
| 23.0.0 | 0x1553200 (0x1553180) | 0x6f0 | `void *JSC::IsoSubspace::allocate(VM &, size_t, GCDeferralContext *, AllocationFailureMode)` | 1 |
| 23.0.0 | 0x159abe0 (0x159ab60) | 0xcc | `Structure *JSC::StructureIDTable::get(StructureID)` | 1,934 |
| 23.5.0 | 0x100281c (0x100279c) | 0x210 | `void WebCore::EventSource::abortConnectionAttempt()` | 1 |
| 23.5.0 | 0x1554930 (0x15548b0) | 0x6fc | `void *JSC::IsoSubspace::allocate(VM &, size_t, GCDeferralContext *, AllocationFailureMode)` | 1 |
| 23.5.0 | 0x159c420 (0x159c3a0) | 0xcc | `Structure *JSC::StructureIDTable::get(StructureID)` | 1,934 |

Evidence class for these names: **INFERRED-medium** (same signature-string convention as the prior symbol map; not a compiler symbol table). The other 145 targets per build have **UNKNOWN** symbol identity; their bytes, CFI entry, and exact FDE boundary are confirmed.

**Note on the two named non-Structure targets:** `EventSource::abortConnectionAttempt` and `IsoSubspace::allocate` appear at slot `+0xa0` of exactly one vtable each. They are not XPath functions. The 1,934-vtable group sharing `StructureIDTable::get(StructureID)` at `+0xa0` is consistent with a large family of related vtables (e.g., JSC/DOM wrapper classes), but that family's class names are **UNKNOWN** (typeinfo stripped).

### 5.4 Does any `+0xa0` target match the WC-01 XPath allocation sites?

| Probe | Meaning | 23.0.0 `+0xa0` hits | 23.0.0 any-slot hits | 23.5.0 `+0xa0` hits | 23.5.0 any-slot hits |
|---|---|---:|---:|---:|---:|
| `0x195c024` | 23.0.0 `XPath::evaluatePredicate` candidate (NRO VA; ELF 0x195bfa4) | **0** | **0** | **0** | **0** |
| `0x195bfa4` | same address interpreted as NRO VA (ELF-VMA reading) | 0 | 0 | 0 | 0 |
| `0x19ce6f4` | 23.0.0 `+0xa0` dispatch function (NRO VA; ELF 0x19ce674) | **0** | **0** | **0** | **0** |
| `0x19ce674` | same as NRO-VA reading | 0 | 0 | 0 | 0 |
| `0x19ce6bc` | the `+0xa0` load instruction address | 0 | 0 | 0 | 0 |

Additional whole-file check (`neg_check.py`): in both NROs, the 8-byte little-endian patterns for `0x195c024`, `0x195bfa4`, `0x19ce6f4`, `0x19ce674` occur **0 times anywhere in the file** (raw bytes) and **0 times** as a RELR slot value. As a positive control, the real slot target `0x159c420` (23.5.0) / `0x159abe0` (23.0.0) occurs 1,962 times in RELR slots (1,934 at slot 20, 28 at other slots).

Also verified in 23.0.0: the allocation candidate NRO `0x195c024` is a CFI-valid entry (`0xe7ffdefe` at `0x195c020`, FDE `0x195c024..+0x134`), and the dispatch function NRO `0x19ce6f4` is a CFI-valid entry (FDE `0x19ce6f4..+0x1f4`). Neither is referenced by any vtable slot.

In 23.5.0, those 23.0.0 addresses correspond to unrelated code (no CFI magic at `0x195c024`, `0x19ce6f4`), consistent with build drift and with the no-cross-build-transfer rule.

---

## 6. Reconciliation of the earlier UNKNOWN finding, negative search, counter-evidence

1. **Why the earlier report reached UNKNOWN.** `WC01_XPATH_VIRTUAL_DISPATCH.md` §3.2 scanned the ELF text and two `*_rodata.bin` extracts for the candidate pointer and found 0 matches, then inferred correctly that those extracts do not contain the relocation-bearing vtable region. That inference is now **CONFIRMED**: all internal pointers live in `.data` (0x1f39000..0x2111000 / 0x1f3d000..0x2114000), not in `.rodata`, and their slot bytes hold link-time addends relocated only by **DT_RELR**, which the earlier scans did not apply. The raw stored addend for a slot at `+0xa0` is not a pointer until relocated, and the scan searched for the **ELF VMA** (`0x195bfa4`) rather than the **NRO VA addend** (`0x195c024`).
2. **What changes now.** Applying RELR and enumerating the complete vtable region shows the `+0xa0` target set is exactly 148 unique functions per build. The 23.0.0 `XPath::evaluatePredicate` candidate `0x195c024` is **not in the set and not in any vtable slot of any kind** (and not present as any relocated data pointer in the NRO). The earlier UNKNOWN edge `vtable+0xa0 → evaluatePredicate` is therefore **REFUTED** statically for both `core_3` builds, not left open.
3. **Negative-search coverage.**
   - Whole `.data` segment scanned at 8-byte alignment for vtable structure; 5,952 / 5,948 vtables enumerated.
   - All 188,822 / 188,734 RELR slots examined for value equality with the probes; 0 matches.
   - Whole-file raw byte search for the 8-byte probe patterns; 0 matches.
   - Positive controls pass (`0x159c420`/`0x159abe0`: 1,962 relocated references each; top targets have exact FDEs and CFI magic).
4. **Counter-evidence / corrections to prior report.**
   - 23.5.0 address `0x19d547c` (ELF VMA) listed in prior §4.1 is `bl #0x10e0` (CFI dispatch for slot `+8`), not an `ldr [x?, #0xa0]`; the `+0xa0` list for 23.5.0 has 11 object sites, not 12.
   - The 23.0.0 candidate function NRO `0x19ce6f4` has **no** vtable entry pointing to it (0 hits in any slot), so it is only reached by direct calls (prior report: two direct BL callers), not by a virtual dispatch.
   - XPath expression vtables cannot be the `+0xa0` receiver: they have at most 4 slots.
   - Class identity of the 2,685 `+0xa0` vtables cannot be named (typeinfo zero); any claim such as "Node vtable" remains **INFERRED**, not confirmed. The small targets (`mov w0,#1; ret`, `mov w0,#9; ret`, `ret`) are *consistent with* small-enum virtuals such as a node-type query, but the bitmask test in the 23.0.0 dispatch function (`0x39e`) alone does not prove the class.
5. **Residual UNKNOWN prerequisites.** Symbol names for 145/148 targets per build; class ownership of every vtable; identity of the 23.0.0 XPath functions containing the 12 `+0xa0` sites (no 23.0.0 signature strings/symbol map); runtime value of the receiver's vptr at those call sites. None of these changes the resolved 148-target set or the refutation of the `evaluatePredicate` edge.

---

## 7. Build and core separation

- All 23.0.0 statements are tied to `dc479958…92db9a` (34,672,640 bytes); all 23.5.0 statements are tied to `fb7d856a…b13892` (34,684,928 bytes). No address or slot mapping is transferred between them. (The 148-target multiplicity pattern is similar across builds, but each build has its own measured TSV and offsets.)
- `core_3` (`cfi_nncfi`) was analyzed. `core_0` (`cfi_nocfi`, 19,288,064 / 19,296,256 bytes, hashes in §1.2) was **not** analyzed for vtables and none of its bytes are used as evidence here. It has no CFI magic entries per prior report (`WC01_XPATH_VIRTUAL_DISPATCH.md` §8), so the CFI-validity test used here does not apply to it.
- 23.6.0 was not part of this task and was not analyzed.

---

## 8. Tooling and reproducibility

All scripts are host-side Python 3.13.15 with Capstone 5.0.7 (disassembly only). No binary execution, no console interaction, no decryption, no network access.

Support directory `WC01_VTABLE_RELOCATION_support/`:

| File | Purpose |
|---|---|
| `full_analysis.py` | Main pass: NRO parse, dynamic/RELR decode, RELR application (`B=0`), `.eh_frame` FDE parse, signature-string name recovery, vtable enumeration, `+0xa0` target verification; writes TSVs + `summary.json` + log |
| `full_analysis.log`, `summary.json` | Run log and totals |
| `vtables_23.0.0.tsv`, `vtables_23.5.0.tsv` | All enumerated vtables (base, address point, offset-to-top, typeinfo, slots, `+0xa0` target) |
| `plus_a0_targets_23.0.0.tsv`, `plus_a0_targets_23.5.0.tsv` | All 148 unique `+0xa0` targets with CFI, FDE, names, usage count |
| `xpath_vtables_23.5.0.tsv` | 36 XPath vtables with slots and symbol hits |
| `xpath_vtables_23.0.0.tsv` | Empty (header only: no 23.0.0 XPath symbol map) |
| `neg_check.py` | Whole-file and RELR value membership check for probes |
| `sites.py`, `site_names.py`, `site_sig.py` | XPath `+0xa0` site decode, containing-function FDE, signature-name check |
| `disasm_targets.py`, `inspect_vt25.py`, `check_sigctx.py` | Target and vtable-layout disassembly spot checks |
| `relr_check.py`, `dump_rela.py`, `inspect_nro.py` | Dynamic/RELR header verification |
| `extra_checks.py` | Vtable range and top-target signature-string reference verification |

Re-run: `python WC01_VTABLE_RELOCATION_support/full_analysis.py` (approx. 2–4 minutes; scans ~27 MB per image).

---

## 9. Plain-language summary

Earlier work could not tell what the XPath code's "call through vtable slot `+0xa0`" would jump to. The reason was mechanical: this cartridge image stores every internal pointer in its data section with the real value left in the **unrelocated** form, and a special compact table called RELR says which slots must be adjusted when the module loads. The earlier scans looked at code and read-only data, not this relocated data area, so they saw no value.

This report decoded the RELR table, reconstructed the relocated image, and listed every C++ virtual function table in both `core_3` builds (23.0.0 and 23.5.0). The result:

- Slot `+0xa0` exists in 2,685 tables in each build, and it can point to exactly **148 different functions** in each build. All 148 are real functions with the proper CFI marker and a precise boundary.
- The XPath expression tables themselves have only 2–4 entries, so they have no `+0xa0` slot at all; the `+0xa0` call must be on some other object (a DOM node, most likely, though the class name is stripped).
- The earlier suspect, the XPath `evaluatePredicate` allocation function in 23.0.0 (NRO `0x195c024`, ELF `0x195bfa4`), is **not** in slot `+0xa0`, **not** in any slot of any table, and appears nowhere in the relocated data. So the proposed virtual-dispatch path to that function does not exist in this image; it is reached only by ordinary direct calls.
- What is still unknown: the class names for the tables (RTTI is stripped) and symbol names for 145 of the 148 targets (only 3 per build carry an embedded function-name string).

No code was run, no console was touched, and no crash or vulnerability claim is made.

---

## 10. Self-review checklist

Re-read against AI TASK 4.0 and the project rules:

| # | Requirement / rule | Status | Evidence |
|---|---|---|---|
| 1 | Re-identify exact NROs by filename, build label, size, SHA-256 before analysis | **DONE** | §1.2 (sizes + SHA-256 measured with `sha256sum`; match named report §1.1), §1.3 (`buildinfo.dat` read directly), §1.4 (identity separation: archive/internal only; authenticity & console attribution not established) |
| 2 | Recover complete relocation-bearing vtable region; document relocation types, addends, load-bias assumption, reconstruction algorithm | **DONE** | §2 (RELR at 0x1ab54e8/0x1ab7620, entries, algorithm, `B=0`; `DT_RELA` types 0x101/0x401/0x402 with no RELATIVE) |
| 3 | Enumerate relevant XPath vtables and resolve every slot `+0xa0` target without raw unrelocated byte matches | **DONE** | §3–§5; 148 unique targets per build via RELR-relocated slots; 36 XPath vtables max 4 slots; TSVs `vtables_*`, `plus_a0_targets_*`, `xpath_vtables_23.5.0.tsv` |
| 4 | Verify each target's function boundary, CFI entry, symbol identity (if available), address convention | **DONE (symbol identity partial by nature)** | §5: 148/148 CFI magic + exact FDE per build; 3/148 signature-string names; NRO VA / ELF VMA convention stated for every address (§1.4) |
| 5 | Keep core_0/core_3 and firmware versions separate; no cross-build offset transfer | **DONE** | §1.2, §7; each build has own TSV; 23.0.0 addresses checked only in 23.0.0 |
| 6 | Reconcile earlier UNKNOWN; include negative-search coverage and counter-evidence | **DONE** | §6 (why UNKNOWN, REFUTED now, negative search coverage, `0x19d547c` correction, class-identity inference limits) |
| R | Required verdict from `{VTABLE_TARGETS_RESOLVED, TARGET_SET_PARTIAL, UNKNOWN}` | **DONE** | §0: `VTABLE_TARGETS_RESOLVED` (with explicit partial/unknown sub-status for class names and 145/148 symbols) |
| R | Static analysis only; no binary execution / OOM / crash tests | **DONE** | §8; no execution performed |
| R | Work only from exact named reports/artifacts; absent input → stop branch, UNKNOWN; no substitute | **DONE with path note** | §1.1: exact filenames found at `.pz_tmp/wc01_task5/`, hashes match project manifest `inputs.sha256`/`inputs.sizes`; `reports/…` paths absent from this workspace and recorded openly |
| R | Record filename, firmware/build label, size, SHA-256; separate archive identity, internal consistency, authenticity, console attribution | **DONE** | §1.2, §1.3 |
| R | Address convention for every address; no mixing | **DONE** | §1.4; all tables tag NRO VA and ELF VMA |
| R | Cite report section, path, hash, disassembly, or log for every material claim | **DONE** | §2–§6 cite file offsets, hashes, instruction bytes, TSV/log files, named report sections |
| R | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | §0 sub-verdict table, §5.3 (INFERRED names), §6 (counter-evidence), §6.5 (missing prerequisites) |
| R | No vulnerability claim from a suspicious pattern; no crash/exploit/privesc/jailbreak claim | **DONE** | §0, §6, §9 |
| R | Deliver named Markdown report + supporting tables/scripts/logs; plain-language summary; self-review at end | **DONE** | `WC01_VTABLE_RELOCATION_TARGETS.md`; support directory; §9; §10 |

Items I could not verify or that remain open (listed openly):

- Exact named report paths `reports/wc01-…/…` did not exist in this workspace; content came from exact-name copies under `.pz_tmp/wc01_task5/` whose SHA-256 matches the project manifest.
- Symbol names for 145/148 `+0xa0` targets per build: UNKNOWN (no RTTI; embedded signature strings cover only 3 targets).
- Class ownership of the 2,685 `+0xa0` vtables: UNKNOWN (all typeinfo pointers are zero).
- 23.0.0 XPath function identities at the `+0xa0` sites and 23.0.0 XPath vtable naming: UNKNOWN (TASK2_1 23.0.0 rows unresolved; no 23.0.0 signature strings).
- Runtime receiver type at the XPath `+0xa0` call sites and any runtime behaviour: NOT TESTED.
- The `+0xa0` enumeration relies on a structural vtable detector; exotic pointer tables that do not present `[q0][q1][CFI-valid slot]` could be missed. This cannot hide a pointer to the probed targets, because any stored internal pointer must appear in RELR (or raw bytes), and both searches returned 0 for the probes.
- Whether my identification of `0x159c420` as `JSC::StructureIDTable::get(StructureID)` is the compiler's true symbol is INFERRED from the signature-string convention, not from a symbol table.
