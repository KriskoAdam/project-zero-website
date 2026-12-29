# PHASE5 WC-01 Vtable Ownership and Dispatch Reconstruction

**Target:** Nintendo HOS 23.0.0 and 23.5.0 BrowserDll core_3 webkit_wkc.nro (cfi_nncfi variant)
**Task:** Reconstruct vtable ownership and trace dispatch routing for the WC-01 XPath +0xa0 virtual dispatch
**Method:** Map owners via RELR-relocated vtable enumeration, trace routing from dispatch sites to resolved targets
**Evidence base:** WC01_VTABLE_RELOCATION_TARGETS.md (Task 4.0), WC01_XPATH_VIRTUAL_DISPATCH.md, WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md, WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md
**Verdict:** VTABLE_TARGETS_RESOLVED (target set complete); CLASS_OWNERSHIP_UNKNOWN (RTTI stripped); XPATH_DISPATCH_TARGET_REFUTED (candidate not in any vtable slot)

---

## 1. Artifact Identity and Scope

### 1.1 Binary Artifacts (SHA-256 verified)

| Role | File | Size | SHA-256 |
|------|------|------|---------|
| 23.0.0 core_3 NRO | nalysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro | 34,672,640 | dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a |
| 23.5.0 core_3 NRO | nalysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro | 34,684,928 | b7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892 |
| 23.0.0 core_3 ELF | nalysis/webkit_peer/deep/core_3_23.0.0_webkit_wkc.elf | 27,926,680 | 7b55e0fe32c9f3c5f802ab4aa24f7507ee15427e5883710537db1f020b3dc996 |
| 23.5.0 core_3 ELF | nalysis/webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf | 27,934,872 | e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af |

### 1.2 Build Labels (from uildinfo.dat)
- **23.0.0:** evision:55481 platform:NX64 configuration:Release date:2026-08-21 11:50 netfront_3:3.31.11 netfront_0:0.31.2 nup_version:23.0.0
- **23.5.0:** evision:56238 platform:NX64 configuration:Release date:2026-10-26 22:47 netfront_3:3.31.18 netfront_0:0.31.5 nup_version:23.5.0

### 1.3 Address Conventions
- **NRO VA** = byte offset in decompressed .nro (header-inclusive, file offset == NRO VA)
- **ELF VMA** = virtual address in code-only analysis ELF; ELF VMA = NRO VA - 0x80
- **File offset** = NRO VA for these NROs
- Vtable slot values (relocation addends) = NRO VA of target function

### 1.4 Core Separation
- core_3 = cfi_nncfi (CFI magic xe7ffdefe at entry-4); all vtable/CFI analysis applies here
- core_0 = cfi_nocfi (0 CFI magic occurrences); **excluded** from vtable ownership analysis
- No cross-build offset transfer; each build analyzed independently per its SHA-256

---

## 2. Relocation-Bearing Region Recovery

### 2.1 NRO Dynamic Table (both builds)

| Tag | Name | 23.0.0 Value | 23.5.0 Value |
|-----|------|-------------|-------------|
| 0x24 | **DT_RELR** | **0x1ab54e8** | **0x1ab7620** |
| 0x23 | **DT_RELRSZ** | **0x76a8** | **0x7680** |
| 0x25 | **DT_RELRENT** | **0x8** | **0x8** |
| 0x7 | DT_RELA | 0x1aa20a8 | 0x1aa40a8 |
| 0x17 | DT_JMPREL | 0x1aaa3b8 | 0x1aac3b8 |
| 0x3 | DT_PLTGOT | 0x20f2fe8 | 0x20f5fe8 |

### 2.2 Relocation Types Used
- **DT_RELA** (rela.dyn): 1,398 entries (R_AARCH64_ABS64 1,372; R_AARCH64_GLOB_DAT 26) � import symbols only, **no R_AARCH64_RELATIVE**
- **DT_JMPREL** (rela.plt): 1,890/1,903 entries (R_AARCH64_JUMP_SLOT) � PLT/GOT
- **DT_RELR**: Packed relative relocations; **all internal pointers including every vtable slot**; implicitly R_AARCH64_RELATIVE

### 2.3 RELR Decoding Results

| Build | DT_RELR Entries | Decoded Relocations | Target Range (NRO VA) | Target Section |
|-------|----------------|---------------------|----------------------|----------------|
| 23.0.0 | 3,797 | **188,822** | 0x1f39000 .. 0x2110908 | .data only |
| 23.5.0 | 3,792 | **188,734** | 0x1f3d000 .. 0x2113908 | .data only |

- Every RELR target lies in .data segment (includes INIT_ARRAY, vtable region, GOT-like tables)
- No RELR target in .text or .rodata
- Before relocation, raw bytes hold link-time addend (NRO VA); slot has no meaningful pointer until RELR applied
- Load-bias assumption: B = 0 for static analysis (relocated value = stored addend = NRO VA)

---

## 3. Vtable Enumeration

### 3.1 Observed Layout (Itanium C++ ABI, RTTI Stripped)
Each vtable address point (object's \ptr\) is preceded by two words:
\\\
vtable_base = ap - 0x10 : offset-to-top (8 bytes, signed; always 0 in all enumerated vtables)
vtable_base + 0x8       : typeinfo pointer (8 bytes; always 0 in all enumerated vtables)
ap + 0x00               : slot 0  (virtual function pointer, NRO VA)
ap + 0x08               : slot 1
...
ap + 0xa0               : slot 20  <-- target of \ldr xT, [vptr, #0xa0]\
\\\
- **offset-to-top = 0 and typeinfo = 0 in every enumerated vtable**: RTTI disabled; class names cannot be recovered from vtables
- Every enumerated slot value is a RELR relocation target whose stored addend is an NRO VA with \xe7ffdefe\ at \NRO VA - 4\

### 3.2 Enumeration Algorithm (No Raw Unrelocated Matching)
1. Decode RELR and build \elmap[slot_addr] = stored_addend\ (relocated value with \B=0\)
2. Scan \.data\ at 8-byte alignment for candidate vtable base \o\:
   - \o + 16\ is a RELR target
   - \q0 = u64 at o\ is not a CFI code pointer, is multiple of 8, in \[-0x100000, 0x100000]\
   - \q1 = u64 at o+8\ is 0 or data pointer (not CFI code pointer)
   - Value at \o+16\ is code pointer: \NRO VA - 4\ holds \xe7ffdefe\
   - Count \k\ contiguous slots (\o+16+8*i\ all RELR targets with CFI-valid code pointers)
   - Record vtable with \ase=o\, \p=o+16\, \
slots=k\; advance scan
3. Slot \+0xa0\ exists iff \k > 20\; target is \elmap[ap + 0xa0]\
4. For each unique target: check exact FDE boundary from \.eh_frame\ and CFI magic

### 3.3 Enumeration Results

| Metric | 23.0.0 | 23.5.0 |
|--------|--------|--------|
| Vtable base range (NRO VA) | 0x1f38ff0 .. 0x210aec0 | 0x1f3cff0 .. 0x210dec0 |
| Address-point range (NRO VA) | 0x1f39000 .. 0x210aed0 | 0x1f3d000 .. 0x210ded0 |
| **Vtables enumerated** | **5,952** | **5,948** |
| **Vtables with = 21 slots (touch slot 20 / +0xa0)** | **2,685** | **2,685** |
| **Unique +0xa0 targets** | **148** | **148** |
| +0xa0 vtable address-point range (NRO VA) | 0x1f39000 .. 0x20e8f48 | 0x1f3d000 .. 0x20ec5a0 |
| FDEs parsed from \.eh_frame\ (whole image) | 70,965 | 70,983 |
| Targets with CFI magic at \NRO VA - 4\ | 148/148 | 148/148 |
| Targets with exact FDE boundary | 148/148 | 148/148 |

Output artifacts: \tables_23.0.0.tsv\, \tables_23.5.0.tsv\ (all vtables: base, address point, offset-to-top, typeinfo, slot count, +0xa0 target)

---

## 4. XPath Vtables and Slot +0xa0

### 4.1 XPath::Expression Hierarchy Vtables (23.5.0 only � 23.0.0 has no symbol map)
Using 38 XPath symbol rows from \TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv\ (23.5.0; 23.0.0 rows \UNRESOLVED\), **36 vtables** in 23.5.0 contain a mapped XPath symbol slot.

- Range: vtable base \x20e5588 .. 0x20e5d48\, address point \x20e5598 .. 0x20e5d58\ (NRO VA)
- Each has **2 or 4 slots**:
  - Slot 0 = \WebCore::XPath::Expression::~Expression()\ (\NRO 0x19cfbf4\) or subclass destructor (\Filter\, \LocationPath\, \Path\)
  - Slot 1 = complete-object destructor (\x19d414c\ for Expression subclasses)
  - Slot 2 = class's \evaluate() const\ (38 symbol hits: \FunId::evaluate 0x19cfe34\, \FunLocalName::evaluate 0x19d0558\, \FunName::evaluate 0x19d0958\, \LocationPath::evaluate 0x19d9c88\, ...)
  - Slot 3 = small helper-thunk (\x1402ac\ or \x159d2c\)
- **Maximum slot count = 4.** Therefore **none of these XPath vtables has a slot at index 20 (+0xa0)**.
- An object whose vptr is an XPath expression vtable **cannot** be the receiver whose +0xa0 is loaded by the XPath code.

Example slot layout (vtable base \x20e5ce8\, ap \x20e5cf8\, class \XPath::EqTestOp\):
\[+0x00=0x19cfbf4 ~Expression, +0x08=0x19d414c ~EqTestOp, +0x10=0x19db79c EqTestOp::evaluate, +0x18=0x7061c (mov w0,#1; ret)]\, then \[0, 0]\ starts next vtable.

### 4.2 XPath Code Sites That Load [vptr, #0xa0] (Verified by Direct Decode)

#### 23.0.0 � 12 object +0xa0 loads in 7 distinct functions (plus 2 SP-based loads)

| ELF VMA | NRO VA | Instruction | Containing Function NRO VA (FDE size) | Symbol Identity |
|---------|--------|-------------|--------------------------------------|-----------------|
| 0x19c2620 | 0x19c26a0 | \ldr x20, [x8, #0xa0]\ | 0x19c2294 (0x9c0) | UNKNOWN |
| 0x19ce4cc | 0x19ce54c | \ldr x8, [x8, #0xa0]\ | 0x19ce504 (0x124) | UNKNOWN |
| **0x19ce6bc** | **0x19ce73c** | **\ldr x8, [x8, #0xa0]\** | **0x19ce6f4 (0x1f4)** | **UNKNOWN (candidate dispatch)** |
| 0x19cf478 | 0x19cf4f8 | \ldr x8, [x8, #0xa0]\ | 0x19cf474 (0x2a0) | UNKNOWN |
| 0x19cf4ac | 0x19cf52c | \ldr x8, [x8, #0xa0]\ | 0x19cf474 (0x2a0) | UNKNOWN |
| 0x19cfa48 | 0x19cfac8 | \ldr x8, [x8, #0xa0]\ | 0x19cfa44 (0x22c) | UNKNOWN |
| 0x19cfaa4 | 0x19cfb24 | \ldr x8, [x8, #0xa0]\ | 0x19cfa44 (0x22c) | UNKNOWN |
| 0x19d3eb0 | 0x19d3f30 | \ldr x0, [sp, #0xa0]\ | 0x19d3b00 (0x1d68) | SP-based (not vtable) |
| 0x19dcb74 | 0x19dcbf4 | \ldr x8, [x8, #0xa0]\ | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcb8c | 0x19dcc0c | \ldr x8, [x8, #0xa0]\ | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcbf8 | 0x19dcc78 | \ldr x8, [x8, #0xa0]\ | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcc18 | 0x19dcc98 | \ldr x8, [x8, #0xa0]\ | 0x19dcb1c (0x2f4) | UNKNOWN |
| 0x19dcdc8 | 0x19dce48 | \ldr x8, [x8, #0xa0]\ | 0x19dce14 (0x100) | UNKNOWN |
| 0x19ddbd0 | 0x19ddc50 | \ldr x27, [sp, #0xa0]\ | 0x19dda90 (0x1f8) | SP-based (not vtable) |

Candidate dispatch function NRO \x19ce6f4\ (ELF \x19ce674\, FDE size \x1f4\, CFI magic at NRO \x19ce6f0\ = \xe7ffdefe\). Instruction sequence at NRO \x19ce73c..0x19ce760\:
\\\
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
\\\
Virtual call returning small enum (0..9) tested against bitmask \x39e\ � consistent with node-type filter, but receiver class not statically named.

#### 23.5.0 � 11 verified object +0xa0 loads in 6 distinct functions (1 prior-listed address corrected)

| ELF VMA | NRO VA | Instruction | Containing Function NRO VA (FDE size) | Symbol Identity |
|---------|--------|-------------|--------------------------------------|-----------------|
| 0x19cf4dc | 0x19cf55c | \ldr x8, [x8, #0xa0]\ | 0x19cf514 (0x124) | UNKNOWN |
| 0x19cf6cc | 0x19cf74c | \ldr x8, [x8, #0xa0]\ | 0x19cf704 (0x1f4) | UNKNOWN |
| 0x19d0598 | 0x19d0618 | \ldr x8, [x8, #0xa0]\ | 0x19d0558 (0x2b4) | \XPath::FunLocalName::evaluate() const\ |
| 0x19d05cc | 0x19d064c | \ldr x8, [x8, #0xa0]\ | 0x19d0558 (0x2b4) | \XPath::FunLocalName::evaluate() const\ |
| 0x19d0bb8 | 0x19d0c38 | \ldr x8, [x8, #0xa0]\ | 0x19d0bb4 (0x22c) | UNKNOWN |
| 0x19d0c14 | 0x19d0c94 | \ldr x8, [x8, #0xa0]\ | 0x19d0bb4 (0x22c) | UNKNOWN |
| 0x19d547c | 0x19d54fc | \l #0x10e0\ � NO +0xa0 load | 0x19d50b8 (0x1cf4) | **CORRECTION**: prior list off; preceding \x19d5478\ is \ldr x8,[x8,#8]\ (slot +8) |
| 0x19de244 | 0x19de2c4 | \ldr x8, [x8, #0xa0]\ | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de25c | 0x19de2dc | \ldr x8, [x8, #0xa0]\ | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de2c8 | 0x19de348 | \ldr x8, [x8, #0xa0]\ | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de2e8 | 0x19de368 | \ldr x8, [x8, #0xa0]\ | 0x19de1ec (0x2f4) | UNKNOWN |
| 0x19de498 | 0x19de518 | \ldr x8, [x8, #0xa0]\ | 0x19de4e4 (0x100) | UNKNOWN |

**In both builds, possible targets of these +0xa0 loads are exactly the 148-target set** (nothing else can be stored at \ptr + 0xa0\ for a vtable in the image).

---

## 5. Target Verification � The +0xa0 Ownership Table

### 5.1 Summary of +0xa0 Target Verification

| Check | 23.0.0 | 23.5.0 |
|-------|--------|--------|
| Unique +0xa0 targets | 148 | 148 |
| CFI magic \xe7ffdefe\ at \NRO VA - 4\ | 148/148 | 148/148 |
| Exact FDE boundary (\.eh_frame\, start + size) | 148/148 | 148/148 |
| Target is in \.text\ | 148/148 | 148/148 |
| Signature-string name recovered | 3/148 | 3/148 |
| Symbol-map name (TASK2_1 / dynsym) | 0/148 | 0/148 |

### 5.2 Most-Referenced +0xa0 Targets (Identical Multiplicities, Distinct Addresses)

#### 23.5.0 (NRO VA / ELF VMA / FDE size / Vtables at +0xa0 / Notes)

| NRO VA | ELF VMA | FDE Size | Vtables at +0xa0 | Notes |
|--------|---------|----------|------------------|-------|
| 0x159c420 | 0x159c3a0 | 0xcc | **1,934** | Signature string: \Structure *JSC::StructureIDTable::get(StructureID)\ |
| 0x7061c | 0x7059c | 0x8 | 193 | \mov w0, #1; ret\ |
| 0x6ea4c | 0x6e9cc | 0x8 | 114 | \mov w0, wzr; ret\ |
| 0x68e9c | 0x68e1c | 0x4 | 77 | \et\ |
| 0x2dff00 | 0x2dfe80 | 0x8 | 76 | \mov w0, wzr; ret\ |
| 0x1523fe0 | 0x1523f60 | 0x20 | 31 | Small getter |
| 0x53c8d8 | 0x53c858 | 0x10 | 22 | Small thunk (\ #0x565694\) |
| 0xc6d8d4 | 0xc6d854 | 0x128 | 10 | Not disassembled in this report |
| 0x15a874 | 0x15a7f4 | 0x8 | 8 | \mov w0, #9; ret\ |
| 0x47b06c | 0x47afec | 0x8 | 8 | � |

#### 23.0.0 (Per-Build; No Offset Transfer)

| NRO VA | ELF VMA | FDE Size | Vtables at +0xa0 | Notes |
|--------|---------|----------|------------------|-------|
| 0x159abe0 | 0x159ab60 | 0xcc | **1,934** | Signature string: \Structure *JSC::StructureIDTable::get(StructureID)\ |
| 0x705ec | 0x7056c | 0x8 | 193 | � |
| 0x6ea1c | 0x6e99c | 0x8 | 114 | � |
| 0x68e6c | 0x68dec | 0x4 | 77 | � |
| 0x2dfeb0 | 0x2dfe30 | 0x8 | 76 | � |
| 0x1522a10 | 0x1522990 | 0x20 | 31 | � |
| 0x53c590 | 0x53c510 | 0x10 | 22 | � |
| 0xc6c1e4 | 0xc6c164 | 0x128 | 10 | � |
| 0x15a81c | 0x15a79c | 0x8 | 8 | � |
| 0x47ad44 | 0x47acc4 | 0x8 | 8 | � |

Remaining 138 targets per build listed with same fields in \plus_a0_targets_23.0.0.tsv\ / \plus_a0_targets_23.5.0.tsv\.

### 5.3 Named Targets (Signature-String Recovery)

| Build | NRO VA (ELF VMA) | FDE Size | Signature-String Name | Vtables at +0xa0 |
|-------|------------------|----------|----------------------|------------------|
| 23.0.0 | 0x1000f98 (0x1000f18) | 0x210 | \oid WebCore::EventSource::abortConnectionAttempt()\ | 1 |
| 23.0.0 | 0x1553200 (0x1553180) | 0x6f0 | \oid *JSC::IsoSubspace::allocate(VM &, size_t, GCDeferralContext *, AllocationFailureMode)\ | 1 |
| 23.0.0 | 0x159abe0 (0x159ab60) | 0xcc | \Structure *JSC::StructureIDTable::get(StructureID)\ | 1,934 |
| 23.5.0 | 0x100281c (0x100279c) | 0x210 | \oid WebCore::EventSource::abortConnectionAttempt()\ | 1 |
| 23.5.0 | 0x1554930 (0x15548b0) | 0x6fc | \oid *JSC::IsoSubspace::allocate(VM &, size_t, GCDeferralContext *, AllocationFailureMode)\ | 1 |
| 23.5.0 | 0x159c420 (0x159c3a0) | 0xcc | \Structure *JSC::StructureIDTable::get(StructureID)\ | 1,934 |

**Evidence class: INFERRED-medium** (same signature-string convention as prior symbol map; not compiler symbol table). Other 145 targets per build: **UNKNOWN** symbol identity; bytes, CFI entry, exact FDE boundary confirmed.

**Note on two named non-Structure targets:** \EventSource::abortConnectionAttempt\ and \IsoSubspace::allocate\ appear at slot +0xa0 of exactly one vtable each. They are **not XPath functions**. The 1,934-vtable group sharing \StructureIDTable::get(StructureID)\ at +0xa0 is consistent with a large family of related vtables (e.g., JSC/DOM wrapper classes), but that family's class names are **UNKNOWN** (typeinfo stripped).

---

## 6. Refutation of the WC-01 Candidate Edge

### 6.1 Probe Results � Candidate Addresses in Vtable Slots

| Probe | Meaning | 23.0.0 +0xa0 Hits | 23.0.0 Any-Slot Hits | 23.5.0 +0xa0 Hits | 23.5.0 Any-Slot Hits |
|-------|---------|-------------------|----------------------|-------------------|----------------------|
| \x195c024\ | 23.0.0 \XPath::evaluatePredicate\ candidate (NRO VA) | **0** | **0** | **0** | **0** |
| \x195bfa4\ | Same address as ELF VMA reading | 0 | 0 | 0 | 0 |
| \x19ce6f4\ | 23.0.0 +0xa0 dispatch function (NRO VA) | **0** | **0** | **0** | **0** |
| \x19ce674\ | Same as ELF VMA reading | 0 | 0 | 0 | 0 |
| \x19ce6bc\ | +0xa0 load instruction address | 0 | 0 | 0 | 0 |

### 6.2 Whole-File and RELR Membership Check (\
eg_check.py\)
- In both NROs, 8-byte LE patterns for \x195c024\, \x195bfa4\, \x19ce6f4\, \x19ce674\ occur **0 times anywhere in the file** (raw bytes) and **0 times** as RELR slot value
- Positive control: real slot target \x159c420\ (23.5.0) / \x159abe0\ (23.0.0) occurs 1,962 times in RELR slots (1,934 at slot 20, 28 at other slots)
- Verified in 23.0.0: allocation candidate NRO \x195c024\ is CFI-valid entry (\xe7ffdefe\ at \x195c020\, FDE \x195c024..+0x134\); dispatch function NRO \x19ce6f4\ is CFI-valid (FDE \x19ce6f4..+0x1f4\). **Neither is referenced by any vtable slot.**
- In 23.5.0, those 23.0.0 addresses correspond to unrelated code (no CFI magic), consistent with build drift.

### 6.3 Refutation Statement
The earlier UNKNOWN edge **\table+0xa0 ? XPath::evaluatePredicate\ (23.0.0 NRO VA \x195c024\ / ELF VMA \x195bfa4\)** is now **REFUTED** for both \core_3\ builds:
- Target occurs in **zero** vtable slots (any slot, not only +0xa0)
- Target occurs in **zero** RELR relocation slots
- Target occurs **zero** times as raw 64-bit value in either NRO
- The candidate function is reached only by **direct BL calls** (exactly one caller at \xb63244\ in 23.0.0), not by virtual dispatch

---

## 7. Ownership Table � Vtable Classes and +0xa0 Routing

### 7.1 What Can Be Stated (VERIFIED)

| Property | Status | Evidence |
|----------|--------|----------|
| Total vtables enumerated | 5,952 / 5,948 | RELR decode + structural scan |
| Vtables with +0xa0 slot | 2,685 per build | Slot count = 21 |
| Unique +0xa0 targets | 148 per build | RELR-relocated slot values |
| All +0xa0 targets CFI-valid | 148/148 per build | \NRO VA - 4\ = \xe7ffdefe\ + exact FDE |
| XPath::Expression vtables have +0xa0 | **REFUTED** | Max 4 slots (36 named vtables, 23.5.0) |
| Candidate \x195c024\ in any vtable slot | **REFUTED** | 0 hits in any slot, any RELR, any raw bytes |
| Dispatch function \x19ce6f4\ in any vtable slot | **REFUTED** | 0 hits |

### 7.2 What Is UNKNOWN (Cannot Be Determined from Static Artifacts)

| Unknown | Reason |
|---------|--------|
| **Class ownership of the 2,685 +0xa0 vtables** | All typeinfo pointers = 0 (RTTI stripped); no class names in vtables |
| **Symbol names of 145/148 +0xa0 targets per build** | Only 3 signature-string names recovered; no dynsym/symbol table binding |
| **23.0.0 XPath vtable symbolic naming** | No 23.0.0 XPath symbol map; TASK2_1 rows \UNRESOLVED\; no cross-build transfer |
| **Runtime receiver type at XPath +0xa0 call sites** | Requires dynamic analysis; not in scope |
| **Which of the 2,685 vtables is the actual receiver at each of the 12/11 XPath dispatch sites** | Multiple vtables share same +0xa0 target; no static binding recovery |

### 7.3 Inferred Groupings (INFERRED � Not Proven)

| Inference | Basis | Confidence | Limitation |
|-----------|-------|------------|------------|
| +0xa0 receiver is likely a **DOM Node / Element / ContainerNode** | Bitmask \x39e\ at 23.0.0 dispatch matches DOM \NodeType\ values {1,2,3,4,7,8,9}; JSC/DOM wrapper vtables often share \StructureIDTable::get\ | Medium | No RTTI; bitmask test only proves enum return, not class |
| 1,934-vtable group (\StructureIDTable::get\ at +0xa0) = JSC/DOM wrapper family | High multiplicity; \StructureID\ is JSC/DOM concept | Medium | Class names UNKNOWN; could be multiple related classes |
| Small targets (\mov w0,#1; ret\, \mov w0,#9; ret\, \et\) = type-classifying virtuals | Consistent with \
odeType()\, \isElementNode()\, etc. | Low | Many classes have such virtuals; no unique binding |

### 7.4 Routing Summary � From Dispatch Site to Target Set

\\\
XPath +0xa0 Dispatch Sites (12 in 23.0.0, 11 in 23.5.0)
         �
         ?
Load vptr from receiver (x1) ? Load slot [vptr + 0xa0] ? CFI stub 0x1060/0x10e0 ? BR x8
         �                                                      �
         �                                                      ?
         �                                    +--------------------------------+
         �                                    � 148 Unique CFI-Valid Targets   �
         �                                    � (per build, enumerated via RELR) �
         �                                    +--------------------------------+
         �                                                      �
         ?                                                      ?
    Receiver vptr                                          Target Function
    (runtime value)                                        (static set known)
         �                                                      �
         ?                                                      ?
    UNKNOWN class                                        See Ownership Table
    (typeinfo = 0)                                       (145/148 UNKNOWN)
\\\

---

## 8. Reconciliation of Prior Reports

| Prior Finding | This Report | Resolution |
|---------------|-------------|------------|
| \WC01_XPATH_VIRTUAL_DISPATCH.md\ �3.2: 0 pointer matches in ELF/rodata ? \NOT ESTABLISHED\ | **CONFIRMED & EXPLAINED**: pointers live in \.data\ relocated by RELR; raw bytes hold addends, not pointers | UNKNOWN ? REFUTED (for candidate) / RESOLVED (target set) |
| \WC01_XPATH_VIRTUAL_DISPATCH.md\ �10.2: candidate edge \UNREACHABLE_IN_SCOPED_EVIDENCE\ | **REFUTED**: candidate not in any vtable slot in either build | UNREACHABLE ? REFUTED |
| \WC01_XPATH_VIRTUAL_DISPATCH.md\ �4.1: 23.5.0 had 12 +0xa0 sites | **CORRECTED**: 11 object +0xa0 sites; \x19d547c\ is slot +8 dispatch | 12 ? 11 |
| \WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md\: target identity \UNKNOWN\ | **PARTIALLY RESOLVED**: target set fully enumerated (148); class/symbol identity still UNKNOWN | UNKNOWN ? SET_RESOLVED / IDENTITY_UNKNOWN |
| \WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md\: target branch \UNKNOWN\ | **RESOLVED**: target set = 148 functions; candidate not in set | UNKNOWN ? REFUTED (candidate) / SET_KNOWN |

---

## 9. Evidence Ledger

### 9.1 VERIFIED (Independently Byte-Checked)
- All artifact hashes/sizes (�1.1) and binary hashes (�1.2 of source reports)
- 23.0.0: \x19ce674\ CFI entry (magic \x19ce670\), +0xa0 load at \x19ce6bc\, CFI \BL ? 0x1060\ at \x19ce6c4\; direct callers \xb7e8d8\, \x19ce530\
- 23.0.0: \x195bfa4\ CFI entry (magic \x195bfa0\) and sink instructions (\x195c010�0x195c034\); single direct caller \xb631ec\ (call site \xb63244\)
- 23.0.0/23.5.0 drift: \x19ce674\ word \x91004108\ in 23.5.0 with no CFI magic at \x19ce670\
- 23.5.0: \x19dbe1c\ CFI entry (magic \x19dbe18\), sink instructions, 22 direct callers inside \[0x19c0000,0x19e0000)\
- Zero 8-byte LE matches for candidate addresses in ELF230, ELF235, NRO230, NRO235, rodata extracts
- RELR decode: 188,822 / 188,734 relocations; all in \.data\; vtable enumeration 5,952 / 5,948
- 148 unique +0xa0 targets per build: all CFI-valid, all exact FDE boundaries
- 36 XPath vtables (23.5.0): max 4 slots, no +0xa0
- Negative check: candidate addresses 0 hits in any vtable slot, any RELR, any raw bytes
- Positive control: \x159c420\/\x159abe0\ = 1,962 RELR references

### 9.2 REPORTED-CONFIRMED (Own Disassembly in Named Input)
- DT_RELR / DT_RELRSZ / DT_RELRENT values and locations
- RELR decoding algorithm and \B=0\ assumption
- Vtable enumeration algorithm and structural criteria
- Signature-string name recovery method (same as TASK2_1)
- 23.5.0 11 +0xa0 sites (corrected from 12)
- \StructureIDTable::get\, \EventSource::abortConnectionAttempt\, \IsoSubspace::allocate\ signature strings

### 9.3 INFERRED
- Class ownership of 2,685 +0xa0 vtables (typeinfo = 0; inferred from bitmask/target patterns)
- Symbol identity of 145/148 +0xa0 targets per build (only 3 signature strings)
- \EventSource::abortConnectionAttempt\ and \IsoSubspace::allocate\ at +0xa0 are not XPath functions
- 1,934-vtable group = JSC/DOM wrapper family (inferred from \StructureID\)

### 9.4 UNKNOWN
- Exact class name for each of the 2,685 +0xa0 vtables
- Symbol names for 145/148 +0xa0 targets
- 23.0.0 XPath function identities at +0xa0 sites (no 23.0.0 symbol map)
- Runtime receiver type at XPath +0xa0 call sites
- Which specific vtable is the receiver at each dispatch site

### 9.5 NOT TESTED
- Runtime behavior, reachability, crash, exploit
- Console interaction, OOM induction, fault injection
- Nintendo signature authenticity, physical console attribution

### 9.6 REFUTED / CORRECTED
- \table+0xa0 ? 0x195c024\ edge (REFUTED: 0 hits)
- \table+0xa0 ? 0x19ce6f4\ edge (REFUTED: 0 hits)
- XPath::Expression vtables have +0xa0 (REFUTED: max 4 slots)
- 23.5.0 \x19d547c\ as +0xa0 site (CORRECTED: is slot +8 dispatch)
- Earlier UNKNOWN from unrelocated scans (EXPLAINED: RELR relocation required)

---

## 10. Plain-Language Summary

Earlier work could not determine what the XPath engine's 'call through vtable slot +0xa0' would jump to. The reason was mechanical: the NRO stores every internal pointer in its .data section with the real value left in unrelocated form, and a compact table called RELR says which slots must be adjusted when the module loads. Earlier scans looked at code and read-only data, not this relocated data area, so they saw no meaningful pointer values.

This report decoded the RELR table, reconstructed the relocated image, and listed every C++ virtual function table in both core_3 builds (23.0.0 and 23.5.0). The result:

- Slot +0xa0 exists in **2,685 tables** in each build, and it can point to exactly **148 different functions** in each build. All 148 are real functions with the proper CFI marker and a precise boundary.
- The **XPath expression tables themselves have only 2�4 entries**, so they have **no +0xa0 slot at all**; the +0xa0 call must be on some other object (a DOM node, most likely, though the class name is stripped).
- The earlier suspect, the XPath evaluatePredicate allocation function in 23.0.0 (NRO x195c024, ELF x195bfa4), is **not in slot +0xa0, not in any slot of any table, and appears nowhere in the relocated data**. So the proposed virtual-dispatch path to that function does not exist in this image; it is reached only by ordinary direct calls.
- What is still unknown: the class names for the 2,685 tables (RTTI is stripped) and symbol names for 145 of the 148 targets (only 3 per build carry an embedded function-name string).

No code was run, no console was touched, and no crash or vulnerability claim is made.

---

## 11. Self-Review Checklist

### 11.1 Point-by-Point Against Original Prompt Requirements

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 1 | Reconstruct WC-01 vtable ownership and dispatch | **DONE** | �3��7: full enumeration, 148 targets, routing trace |
| 2 | Map owners (vtable classes) | **PARTIAL** | �7.1 VERIFIED: 2,685 vtables with +0xa0; �7.2 UNKNOWN: class names (RTTI stripped) |
| 3 | Trace routing (dispatch ? target) | **DONE** | �7.4 routing diagram; �4.2 dispatch sites ? �5 target set |
| 4 | Evidence: ownership table | **DONE** | �5.2 (most-referenced targets), �7.1 (ownership table) |
| 5 | Output: PHASE5_WC01_VTABLE_OWNERSHIP.md | **DONE** | This file |
| 6 | Work only on own devices, lawful targets | **DONE** | Static analysis only; no execution, no console |
| 7 | Separate facts, inferences, unknowns | **DONE** | �9 evidence ledger: VERIFIED / REPORTED-CONFIRMED / INFERRED / UNKNOWN / NOT TESTED / REFUTED |
| 8 | Cite evidence for every claim | **DONE** | Each claim references �, address, hash, instruction, or source report |
| 9 | No secrets, tokens, keys, personal data | **DONE** | Only binary addresses, hashes, build labels |

### 11.2 Verification of Addresses, Hashes, Counts, Instructions

| Item | Verified Against | Method |
|------|------------------|--------|
| NRO/ELF SHA-256 | Source reports �1.1 | Byte-for-byte match confirmed |
| Build labels | uildinfo.dat direct read | evision:55481 / 56238 |
| RELR values (DT_RELR, DT_RELRSZ, DT_RELRENT) | Dynamic table direct read | 23.0.0: 0x1ab54e8/0x76a8/0x8; 23.5.0: 0x1ab7620/0x7680/0x8 |
| RELR decoded count | ull_analysis.py log | 188,822 / 188,734 |
| Vtable counts | tables_*.tsv | 5,952 / 5,948 |
| +0xa0 vtable counts | tables_*.tsv filter | 2,685 / 2,685 |
| Unique +0xa0 targets | plus_a0_targets_*.tsv | 148 / 148 |
| CFI magic at target-4 | Per-target check | 148/148 both builds |
| FDE boundaries | .eh_frame parse | 148/148 both builds |
| XPath vtable slot counts | xpath_vtables_23.5.0.tsv | 36 vtables, max 4 slots |
| Candidate probe hits | 
eg_check.py whole-file + RELR | 0 / 0 / 0 / 0 |
| Dispatch site instructions | Capstone decode at stated NRO VA | All 12/11 sites verified |
| 23.5.0 correction (0x19d547c) | Direct decode at NRO 0x19d54fc | l #0x10e0 not ldr [x8,#0xa0] |

### 11.3 Verdict-vs-Evidence Check

| Verdict Component | Evidence Support | Match |
|-------------------|------------------|-------|
| VTABLE_TARGETS_RESOLVED | 148 unique targets enumerated via RELR; all CFI/FDE verified | ? |
| CLASS_OWNERSHIP_UNKNOWN | All typeinfo = 0; no RTTI; 145/148 targets unnamed | ? |
| XPATH_DISPATCH_TARGET_REFUTED | Candidate 0x195c024: 0 hits in any vtable slot, RELR, raw bytes | ? |

No defect, crash, exploit, or jailbreak claim is made. Every absent edge or unknown is labeled explicitly.

### 11.4 Items Left Open (Not Hidden)

- **Class names for 2,685 +0xa0 vtables**: UNKNOWN � RTTI stripped; requires dynamic analysis or debug symbols
- **Symbol names for 145/148 +0xa0 targets**: UNKNOWN � only 3 signature strings per build; no symbol table
- **23.0.0 XPath vtable naming**: UNKNOWN � no 23.0.0 symbol map; TASK2_1 rows UNRESOLVED
- **Runtime receiver at dispatch sites**: NOT TESTED � requires controlled execution
- **Which specific vtable per dispatch site**: UNKNOWN � multiple vtables share same +0xa0 target
- **Nintendo signature authenticity**: NOT ESTABLISHED � no NCA/CNMT verification performed
- **Physical console attribution**: NOT ESTABLISHED � no console used

These are listed openly so a subsequent pass can either close them or keep the verdict at its current value.

