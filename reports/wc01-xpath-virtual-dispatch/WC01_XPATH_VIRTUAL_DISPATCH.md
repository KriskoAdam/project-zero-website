# WC-01 XPath Virtual Dispatch Resolution

**Target image(s):** Nintendo HOS 23.0.0 and 23.5.0 — `BrowserDll` `core_3` `webkit_wkc.nro` (and `core_0` for separation only)
**Task:** AI TASK 5.0 — resolve the candidate vtable slot at `+0xa0` in the WC-01 XPath page-to-allocation investigation
**Verdict (overall, after folding in the external audit — §0.1):** **STATIC_ONLY** (consistent with the external audit's own label; see §10.1 for the full, labelled breakdown).
**Verdict (specific candidate edge `vtable+0xa0 → ELF 0x195bfa4 / NRO 0x195c024` — the edge this report was asked to resolve):** **UNREACHABLE_IN_SCOPED_EVIDENCE** (my independent byte-level check: no vtable pointer to that target found in artifacts in scope); the external audit records the same edge as **UNKNOWN** (incomplete trace, not static absence). See §6.3 and §10.2.
**Runtime status:** NOT TESTED (no console interaction performed; runtime validation not part of this work).
**No claim of crash, exploit primitive, privilege escalation or jailbreak is made.**

---

## 0. Status of the named inputs

The task names three input categories. Each is handled below.

| Input (named by the task) | Status | Resolution for this report |
|---|---|---|
| `WC01_PAGE_REACHABILITY_AUDIT.md` | **ABSENT from the local working tree** (`find -iname` returned nothing on 2026-12-28). **PRESENT in the user-supplied external repository** at `https://github.com/KriskoAdam/project-zero-website/tree/main/reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md`, fetched during this report (see §0.1). | Audit is treated as an external input and cross-checked against the local artifacts; it is cited, not substituted. Addresses it states are independently decoded byte-for-byte from the local NRO/ELF where feasible. |
| Existing WebKit and BrowserDll reports | Present locally. | Cited explicitly with file path. The ones used are listed in §1. |
| Exact matching `core_3` binary, vtable scans and address maps | `core_3` ELFs and NRO files are present and hashed (§1). Vtable pointer references for the candidate function `0x19ce674` are not recoverable from the supplied ELF text segment or from the two supplied `*_rodata.bin` extracts (see §4). | The vtable-slot target that resolves `+0xa0` for any given receiver type cannot be fully resolved from static evidence in scope (§3.2, §6.1). |

### 0.1 External audit — scope of use in this report

- **Location consulted:** `https://github.com/KriskoAdam/project-zero-website/tree/main/reports/wc01-page-reachability/` (sibling file listing + raw file). Fetch run via web-fetch subagent, this session, 2026-12-28. The returned document was ~25,600 characters of Markdown; no `WC01_PAGE_REACHABILITY_AUDIT.md` SHA-256 was included in the fetched text, so this report cannot cite one. Any future revision should mirror the file locally and record its hash alongside the ELF/NRO hashes in §1.1.
- **Artifact-identity cross-check:** the audit records the HOS 23.0.0 and 23.5.0 `core_3` `webkit_wkc.nro` sizes and SHA-256 identical to §1.1 of this report (34,672,640 / `DC479958…` and 34,684,928 / `FB7D856A…`). **CONFIRMED (byte-level match, this report):** the artifact identities agree.
- **Scope of use:** the audit's own measurements on code it did not include in scope (notably JavaScript-binding-to-parser edges, and the "candidate's direct caller" identity at ELF `0x0b63208`) are reported here **as the audit's statements**, with one discrepancy documented in §5.1. This report makes no new claim about anything the audit itself labels `UNKNOWN`.
- **What does change** from the pre-fetch draft: the overall verdict moves from `UNKNOWN` to **STATIC_ONLY**, matching the audit's own overall label, because the audit's static-sink evidence closes the "no-reachability-audit" gap I previously flagged. The specific `+0xa0 → 0x195bfa4` edge stays at `UNREACHABLE_IN_SCOPED_EVIDENCE` under my byte-level check and at `UNKNOWN` under the audit's own text — the two labels are consistent (the audit treats the trace as incomplete rather than blocked).

Nothing on this page infers a vulnerability from a suspicious pattern alone. Every material claim below cites the exact binary offset, file, SHA-256, disassembly line, or external-audit section used.

---

## 1. Scope, artifacts and tooling

### 1.1 Artifacts and SHA-256

| Role | Path (relative to working tree root `C:\Users\Mrami\Downloads\switch\switch`) | Size (bytes) | SHA-256 |
|---|---|---:|---|
| 23.0.0 `core_3` NRO (CFI variant `cfi_nncfi`) | `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| 23.0.0 `core_3` ELF container (code extracted via `disassemble_nro_text.py`) | `analysis/webkit_peer/deep/core_3_23.0.0_webkit_wkc.elf` | 27,926,680 | `7b55e0fe32c9f3c5f802ab4aa24f7507ee15427e5883710537db1f020b3dc996` |
| 23.0.0 `core_3` webkit rodata (supplied extract) | `analysis/webkit_peer/deep/core_3_webkit_wkc_23.0.0_rodata.bin` | 4,812,800 | `6c1da61f3b122e00dfe3d7b988a0d77cc6ee04b94a10116c87c19cd3d8268bc4` |
| 23.0.0 `core_3` peer rodata | `analysis/webkit_peer/deep/core_3_peer_wkc_23.0.0_rodata.bin` | 897,024 | `8292f616207dd2e0f3c200ec9a55bde585e05c3ddb353595869a38404c7d1e96` |
| 23.5.0 `core_3` NRO (CFI variant `cfi_nncfi`) | `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| 23.5.0 `core_3` ELF container | `analysis/webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf` | 27,934,872 | `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af` |
| 23.5.0 `core_3` webkit rodata | `analysis/webkit_peer/deep/core_3_webkit_wkc_23.5.0_rodata.bin` | 4,820,992 | `e8fc0e9c7353bb34fc2972a4e2b992350d3e8d8685b27921d082099b17c77524` |
| 23.5.0 `core_3` peer rodata | `analysis/webkit_peer/deep/core_3_peer_wkc_23.5.0_rodata.bin` | 679,936 | `7618a599934cdfb3a969207dfcd898ab17b81a990fa720161fcc0b6ede5e8468` |
| 23.0.0 `core_0` NRO (CFI variant `cfi_nocfi`) | `analysis/nro_unpacked/23.0.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro` | 19,288,064 | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` |
| 23.5.0 `core_0` NRO (CFI variant `cfi_nocfi`) | `analysis/nro_unpacked/23.5.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |
| 23.0.0 BrowserDll `buildinfo.dat` | `BrowserDll/BrowserDll_23.0.0/buildinfo/buildinfo.dat` | — | `57598e286250ad84074cb69a3cc300801ff2d4872ff32733afa86d3a1b6b6a03` |
| 23.5.0 BrowserDll `buildinfo.dat` | `BrowserDll/BrowserDll_23.5.0/buildinfo/buildinfo.dat` | — | `d55983cc268291846a48689633b9427e11e6ee16c38b80fe994de9698911d034` |

### 1.2 Internal build labels (from `buildinfo.dat`, direct read)

- **23.0.0:** `revision:55481 platform:NX64 configuration:Release date:2026-08-21 11:50 netfront_3:3.31.11 netfront_0:0.31.2 nup_version:23.0.0`
- **23.5.0:** `revision:56238 platform:NX64 configuration:Release date:2026-10-26 22:47 netfront_3:3.31.18 netfront_0:0.31.5 nup_version:23.5.0`

**Distinct identities tracked:** archive identity (hash above), internal build label (revision/netfront versions), Nintendo authenticity (**NOT ESTABLISHED** in this report — NCA signature verification is outside scope), physical-console attribution (**NOT ESTABLISHED** — no console interaction performed; no Mariko-only claim is made here, and no HOS 23.0.1 target artifact exists in the supplied set).

### 1.3 Address convention

All addresses in this report are explicitly tagged. Only two conventions are used:

- **NRO offset** — byte offset inside the raw `*.nro` file (header-inclusive).
- **ELF VMA** — virtual address inside the `*_webkit_wkc.elf` container produced by `analysis/webkit_peer/disassemble_nro_text.py`.

The relationship is `ELF VMA = NRO offset − 0x80`, because `disassemble_nro_text.py` places NRO bytes starting at NRO offset `0x80` (first byte of `.text`) into the ELF `.text` section whose section-address is `0`, and the disassembler then labels each instruction by its offset-from-section-start.

**Verification (direct byte check, this report):** NRO 23.0.0 `core_3` offset `0x19ce6f4` contains `d1 9f 40 d3`, which is the same word (`ubfx x17, x30, #0, #0x28`) printed by the ELF disassembly at ELF VMA `0x19ce674`. Confirmed by `scratchpad/verify_nro.py`.

### 1.4 Tooling (host-side only)

- Python 3.15.3 (from `py` launcher)
- `capstone` 5.0.7 (Python bindings, AArch64)
- Local `sha256sum` (coreutils in Git-for-Windows)
- No external service, no console interaction, no firmware/NCA decryption.

All helper scripts live in the session scratchpad at `C:\Users\Mrami\AppData\Local\Temp\claude\s\287650562848\scratchpad\` (`disasm_webkit.py`, `scan_vtable.py`, `func_bound.py`, `cfi_stub.py`, `scan_rodata.py`, `trace_predicate.py`, `verify_nro.py`, `scan_core0.py`, `callers_674.py`, `find_callers.py`, `trace_targets.py`, `func_analysis.py`, `scan_vtable_refs.py`, `scan_vtable_refs2.py`).

### 1.5 Prior repository reports consulted (cited only, not re-interpreted)

- `analysis/C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md`
- `analysis/TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv`
- `analysis/TASK2_4_FINAL_WC01_FUNCTION_VALIDATION.tsv`
- `Collected/07_ProjectZero_Git_Repository/reports/wc01-2301-final-xpath-resolution.md` (**Note:** this prior report is labelled "23.0.1" but no 23.0.1 artifact exists in the supplied set; its code claims apply, if anywhere, to the hashes in §1.1, not to any Mariko-only "23.0.1" that is unverified here.)
- `Collected/07_ProjectZero_Git_Repository/reports/wc01-2360-verdict.md`

---

## 2. Resolution of the candidate vtable slot at `+0xa0`

### 2.1 Candidate as recorded by the prior Project Zero note

Prior report `wc01-2301-final-xpath-resolution.md` states (translated): "the disassembly instruction at address `0x19ce674` loads a pointer from `[x1, #0xa0]` and passes it through the CFI dispatcher (Control Flow Integrity check at address `0x1060`)." This is the candidate under review.

The external `WC01_PAGE_REACHABILITY_AUDIT.md` (fetched per §0.1) reaches the same site and labels it: it says the generated `XPathExpression.evaluate` callback calls ELF VMA `0x19ce674`, which dispatches through the expression object's vtable slot `+0xa0`, and explicitly records as `UNKNOWN` whether that slot resolves to the candidate's direct caller. The two sources therefore agree on the *site*; the disagreement in §2.4 is only about which exact instruction inside the function performs the slot load.

### 2.2 Which binary the candidate address applies to

`0x19ce674` is an **ELF VMA**. It matches the 23.0.0 `core_3` ELF (SHA-256 `7b55e0fe…`) only. In the 23.5.0 `core_3` ELF (SHA-256 `e1fb4201…`), the same ELF VMA lies inside a completely different function (prologue `stp x29, x30, [sp, #-0x20]!` at `0x19ce65c`, and the word at `0x19ce674` is `08 41 00 91` → `add x8, x8, #0x10`, not a vtable load). Verified by direct disasm in both files (`scratchpad/disasm_webkit.py`). See counter-evidence §7 for this cross-version drift.

### 2.3 Is `0x19ce674` a valid function entry at all (23.0.0 `core_3`)?

**Yes.** The `core_3` variant is `cfi_nncfi`: every CFI-reachable function entry is preceded by the 4-byte CFI magic `0xe7ffdefe` (LE bytes `fe de ff e7`) at `entry − 4`, and the CFI stub at `0x1060` validates this before indirect branches (see §3.1).

Direct byte evidence (23.0.0 ELF, `scratchpad/func_bound.py`):

```
0x19ce66c: c0 03 5f d6     ret                      // end of prior function
0x19ce670: fe de ff e7                              // CFI MAGIC — marks CFI entry at +4
0x19ce674: d1 9f 40 d3     ubfx x17, x30, #0, #0x28 // <-- CFI entry; function start
0x19ce678: f0 03 00 91     mov  x16, sp
0x19ce67c: 31 7e 12 9b     mul  x17, x17, x18
0x19ce680: 11 4e d1 9a     crc32x w17, w16, x17
0x19ce684: 31 7e 12 9b     mul  x17, x17, x18
0x19ce688: f1 4f d1 9a     crc32x w17, wzr, x17
0x19ce68c: de a3 11 ca     eor  x30, x30, x17, lsl #40   // CRC prologue (LR hash write)
0x19ce690: ff 83 01 d1     sub  sp, sp, #0x60             // frame setup
```

**CONFIRMED (static, this report):** `0x19ce674` is a CFI-valid function entry.

### 2.4 The `+0xa0` vtable slot load — exact instruction and context

Inside the same function, the +0xa0 load is at **ELF VMA `0x19ce6bc`**, not `0x19ce674`. The prior note's claim that the slot load is at `0x19ce674` conflated the function-entry address with the vtable-load site inside it (direct byte check, `scratchpad/disasm_webkit.py`, 23.0.0 ELF):

```
0x19ce6ac: 28 00 40 f9     ldr  x8, [x1]           // load vtable from receiver x1
0x19ce6b0: f6 03 00 aa     mov  x22, x0
0x19ce6b4: e0 03 01 aa     mov  x0, x1
0x19ce6b8: f4 03 02 2a     mov  w20, w2
0x19ce6bc: 08 51 40 f9     ldr  x8, [x8, #0xa0]    // <== +0xa0 slot load (slot index 20)
0x19ce6c0: f7 03 01 aa     mov  x23, x1
0x19ce6c4: 67 ca 98 97     bl   #0x1060            // CFI dispatch via x8
```

**CONFIRMED (static, this report):** the +0xa0 dispatch exists; it is a **classic C++ virtual call pattern** — vtable from `[x1]`, slot at `[vtable+0xa0]`, dispatch via the per-register CFI stub at `0x1060` (which validates `x8`, see §3.1).

Note: `slot +0xa0 / 8 = 20` (20th slot of 8-byte entries). Any claim about *which* virtual method this slot names is a statement about the vtable layout of whatever class owns the receiver at `x1`, not about this instruction.

### 2.5 Function boundary of the caller of `+0xa0`

Function body in 23.0.0 `core_3` ELF: **`0x19ce674` → `0x19ce...`**. The CFI prologue (`0x19ce674`–`0x19ce68c`), the frame setup at `0x19ce690`, and the `+0xa0` dispatch at `0x19ce6bc` all belong to this single function. End-of-function cannot be conclusively identified from the window shown but the next CFI entry occurs at `0x19ce86c` (prior CFI magic at `0x19ce868`), bounding this function strictly within `[0x19ce674, 0x19ce86c)`. Inside that window the function has one additional call site to `0x19ce9fc` (a shared XPath helper — see §4.2).

### 2.6 Direct callers of `0x19ce674` (23.0.0 `core_3`)

`scratchpad/callers_674.py` scans every `BL` in the ELF text:

- **2 direct BL callers of `0x19ce674`:**
  - `bl @ ELF 0xb7e8d8` → `0x19ce674`
  - `bl @ ELF 0x19ce530` → `0x19ce674`

The function therefore has a *non-virtual* entry surface too (it is not called only through vtables). Verified: in 23.5.0 ELF the address `0x19ce674` resolves to unrelated code, so the direct-caller set changes across builds.

---

## 3. CFI dispatch mechanism (shared context)

### 3.1 Per-register CFI stubs at `0x1060..0x1120+`

Direct disasm of ELF range `0x1060..0x1120` (23.0.0 and 23.5.0 identical in structure, `scratchpad/cfi_stub.py`):

```
0x1060: ldur w16, [x8, #-4]
0x1064: mov  x17, #0xdefe
0x1068: movk x17, #0xe7ff, lsl #16   // x17 := 0xe7ffdefe
0x106c: cmp  w16, w17
0x1070: b.ne #0x1078
0x1074: br   x8                     // dispatch on verification
0x1078: udf  #0xdead                 // trap on failure
// identical stubs follow for x9 (0x107c), x10 (0x1098), x11 (0x10b4), x12 (0x10d0),
// x13 (0x10ec), x14 (0x1108), x15 (0x1124)…
```

**CONFIRMED (static, this report):** the CFI stubs validate each indirect-call target by checking the 4-byte word immediately before the target entry is exactly `0xe7ffdefe`; any other value traps with `udf #0xdead`. Any vtable entry callable here must therefore be a true function address whose `[entry-4]` is this magic.

### 3.2 Why vtable function-pointer targets cannot be resolved here

`scratchpad/scan_rodata.py` and `scratchpad/scan_vtable_refs2.py` scan both `core_3` ELF text segments and both supplied `webkit`/`peer` rodata extracts for 8-byte little-endian occurrences of:

- `0x19ce674` (the candidate function entry) — **0 matches** in every scanned file.
- Known XPath virtuals (23.5.0 TSV: `FunId::evaluate 0x19cfdb4`, `LocationPath::evaluate 0x19d9c08`, `evaluatePredicate 0x19dbe1c`, …) — **0 matches** in every scanned file for ELF VMA; **0 matches** when probed as `NRO offset = VMA+0x80` too.

**INFERRED (this report):** the supplied `*_rodata.bin` extracts do not contain the `.data.rel.ro`/vtable region whose relocations resolve at NRO load time; the vtable entries pointing to `0x19ce674` (or to any XPath virtual-method entry) are therefore not statically present as little-endian pointers in the artifacts in scope. Without the NRO's relocation table (not expanded in this report), the specific class/receiver type whose `+0xa0` slot addresses `0x19ce674` is **NOT ESTABLISHED** from the scoped evidence.

---

## 4. XPath area survey of `+0xa0` dispatches and XPath::evaluatePredicate

### 4.1 All `ldr xT, [xN, #0xa0]` in the XPath region

Full-text scan `scratchpad/scan_vtable.py`, XPath window `[0x19c0000, 0x19e0000)`:

| ELF VMA (23.0.0) | Instruction | `bl #0x1060` CFI dispatch within 24 bytes? |
|---|---|---|
| `0x19c2620` | `ldr x20, [x8, #0xa0]` | No (no CFI dispatch; different use) |
| `0x19ce4cc` | `ldr x8, [x8, #0xa0]` | **Yes** (`bl @ 0x19ce4dc`) |
| **`0x19ce6bc`** | `ldr x8, [x8, #0xa0]` | **Yes** (`bl @ 0x19ce6c4`) — candidate |
| `0x19cf478` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19cf4ac` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19cfa48` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19cfaa4` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19d3eb0` | `ldr x0, [sp, #0xa0]` | **Yes** (note: Rn = SP, not an object load) |
| `0x19dcb74` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19dcb8c` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19dcbf8` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19dcc18` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19dcdc8` | `ldr x8, [x8, #0xa0]` | **Yes** |
| `0x19ddbd0` | `ldr x27, [sp, #0xa0]` | No (stack reload, not vtable) |

23.5.0 `core_3` ELF has the same count but at shifted VMAs: `0x19cf4dc, 0x19cf6cc, 0x19d0598, 0x19d05cc, 0x19d0bb8, 0x19d0c14, 0x19d547c, 0x19de244, 0x19de25c, 0x19de2c8, 0x19de2e8, 0x19de498` (plus 2 SP-based loads).

**OBSERVED:** multiple XPath functions share this `+0xa0` virtual-call shape. **NOT ESTABLISHED (in scope):** which concrete class's vtable each one resolves at run time (see §3.2).

### 4.2 Shared XPath helper at `0x19ce9fc` (23.0.0)

The function at `0x19ce674` calls `0x19ce9fc` (via `bl @ 0x19ce6e4`). `scratchpad/callers_674.py` reports **38 direct BL callers** of `0x19ce9fc` in 23.0.0 — all in the XPath region (`0x19ce6e4, 0x19cec50, 0x19cecc4, 0x19ceefc, 0x19cf468, 0x19cf6f8, 0x19cf818, 0x19cfd8c, 0x19d0ed4, 0x19d103c, …`). The precise identity of this helper is not established here; what is established is that the candidate function's own non-virtual call tree stays inside XPath.

### 4.3 XPath::evaluatePredicate (23.5.0) — direct-call reachability

From `TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv` (23.5.0 only; 23.0.0 entry marked `UNRESOLVED` in that TSV): `XPath::evaluatePredicate` is at NRO `0x19dbf1c` / ELF `0x19dbe1c`, 0x224 bytes.

`scratchpad/trace_predicate.py` scan of the 23.5.0 ELF finds **22 direct BL callers** of `0x19dbe1c`: `0x19d9b20, 0x19dce7c, 0x19dcf18, 0x19dd074, 0x19dd12c, 0x19dd1ac, 0x19dd294, 0x19dd380, 0x19dd450, 0x19dd568, 0x19dd64c, 0x19dd73c, 0x19dd87c, 0x19dd9a0, 0x19ddb0c, 0x19ddb94, 0x19ddca0, 0x19dddb0, 0x19dde5c, 0x19ddf9c, 0x19de064, 0x19de118` — every caller is inside the XPath region.

Allocation + null-use pattern inside `evaluatePredicate` (direct disasm, 23.5.0 ELF):

```
0x19dbed8: 00 07 80 52   mov  w0, #0x38          // allocation size
0x19dbedc: 08 40 60 1e   fmov d8, d0
0x19dbee0: b4 0f 03 94   bl   #0x1a9fdb0          // allocator (direct BL, not vtable+0xa0)
0x19dbee4: f3 03 00 aa   mov  x19, x0
0x19dbee8: 60 00 00 b5   cbnz x0, #0x19dbef4
0x19dbeec: 00 07 80 52   mov  w0, #0x38
0x19dbef0: 88 03 03 94   bl   #0x1a9cd10          // notifier helper (direct BL)
0x19dbef4: 00 41 60 1e   fmov d0, d8
0x19dbef8: e0 03 13 aa   mov  x0, x19             // x19 may still be NULL here
0x19dbefc: 13 fa ff 97   bl   #0x19da748          // first use of possibly-NULL pointer (direct BL)
```

**CONFIRMED (static, 23.5.0 only, this report):** the WC-01 allocation / notifier / unchecked-use triple inside `evaluatePredicate` is implemented with **direct BL instructions**. It does **not** route through the `+0xa0` vtable slot.

Further down the same function, there is one virtual call via vtable slot **`+8` (slot 1 — deleting destructor in the Itanium C++ ABI)** at:

```
0x19dbf78: 08 00 40 f9   ldr  x8, [x0]        // load vptr
0x19dbf7c: 08 05 40 f9   ldr  x8, [x8, #8]    // slot +8 (not +0xa0)
0x19dbf80: 38 94 98 97   bl   #0x1060         // CFI dispatch
```

This is **not** the candidate `+0xa0` slot, and it is reached *after* the null-use already occurred.

**NOT ESTABLISHED (this report):** a corresponding function in the **23.0.0** `core_3` ELF — the 23.5.0 symbol map does not safely map to 23.0.0 at this site (TSV rows for 23.0.0 are `UNRESOLVED`), and the layout drift between the two builds (see §7.1) prevents transfer by offset alone.

---

## 5. The prior report's named allocation target `ELF 0x0b63208`

### 5.0 Cross-check against the external audit — allocation site (CONFIRMED match)

The external audit (§0.1) names the 23.0.0 candidate as `XPath::evaluatePredicate` at **NRO VA `0x195C024`**. Under the address convention of §1.3 that is **ELF VMA `0x195bfa4`** (`0x195C024 − 0x80 = 0x195BFA4`). This report's byte-level scan independently identified the same function at the same ELF address (§5.3, §5.4). The audit's per-instruction offsets agree with the direct disasm here:

| Role | Audit NRO VA | Expected ELF VMA | My direct byte check (23.0.0 `core_3` ELF `7b55e0fe…`) |
|---|---|---|---|
| `0x38` allocation call | `0x195C094` | `0x195c014` | `0x195c014: bl #0x1a9daa0`  — **MATCH** |
| Null-branch instruction | `0x195C09C` | `0x195c01c` | `0x195c01c: cbnz x0, #0x195c028` — **MATCH** |
| Notifier call | `0x195C0A4` | `0x195c024` | `0x195c024: bl #0x1a9aa30` — **MATCH** |
| Post-notifier first store | `0x195C0AC` | `0x195c02c` | `0x195c02c: str w8, [x20]` — **MATCH** |

**CONFIRMED (static, this report, 23.0.0 `core_3` ELF `7b55e0fe…`):** the audit's `0x195C024` candidate function is the same bytes as this report's `0x195bfa4`, and the per-instruction labels in the audit are correct for each offset listed. This also closes the "23.0.0 identity of `0x195bfa4`" question I had left open in §5.3 — per the audit it is `XPath::evaluatePredicate`; the audit itself labels this as `INFERRED (medium confidence)` from signature pattern, and this report does not strengthen that label.

### 5.1 `0x0b63208` is not a function head

`scratchpad/trace_targets.py` direct disasm (23.0.0 ELF):

```
0xb631d8 .. 0xb631e4: e0 03 14 aa / e3 03 13 aa / ec f4 24 94 / ef ff ff 17   // mid-function
// … function tail with CRC epilogue and 'ret' at 0xb631c8 …
0xb6316c (new function start, CFI-prefixed at 0xb6316c−4):
0xb6316c..0xb63170: — new frame (sub sp, sp, #0x30; stp x29, x30, [sp, #0x10]; …)
0xb63244 lies inside that caller function.
```

ELF VMA `0x0b63208` falls in a CRC-epilogue section (`ubfx x17, x30…; crc32x…; eor x30, x30, x17, lsl #40; ret`) of the function that *ends* just before `0xb63214`. It is **not** a function entry and is **not** preceded by the `0xe7ffdefe` CFI magic. The prior note's label "potential allocation function at address NRO `0x195c024` (start of block from ELF `0x0b63208`)" is therefore a misnomer.

**Discrepancy with the external audit (cf. §0.1).** The external audit states "ELF VMA `0x0b63208` is the candidate's direct caller. It calls the candidate at ELF VMA `0x0b63244` (NRO VA `0x0b632c4`)." Under the §1.3 convention, `0x0b632c4 − 0x80 = 0x0b63244` — the call-*site* address agrees. The claim that `0x0b63208` is the *caller function's entry* does **not** agree with the local byte check: in ELF `7b55e0fe…` the four words at `0x0b63200..0x0b6320c` are `11 4e d1 9a / 31 7e 12 9b / f1 4f d1 9a / de a3 11 ca`, which is a CRC epilogue, followed by `ret` at `0x0b63210`. The actual function containing the `bl #0x195bfa4` at `0x0b63244` starts earlier (the fragment visible in `scratchpad/trace_targets.py` begins at `0x0b63150` with `sub sp, sp, #0x30; stp x29, x30, [sp, #0x10]; stp x20, x19, [sp, #0x20]`). I therefore report the audit's `0x0b63208` as **likely a transcription slip for the caller's function head** (or an alignment-based estimate); the *call-site* identification `0x0b63244` is **CONFIRMED** here. This report does not re-identify the caller function by signature.

### 5.2 Call-site `0xb63244` and its real target

Direct disasm, 23.0.0 ELF:

```
0xb63240: 00 58 47 f9   ldr  x0, [x0, #0xeb0]
0xb63244: 58 e3 37 94   bl   #0x195bfa4           // actual target
```

`bl @ 0xb63244 → 0x195bfa4` (confirmed by instruction-level decode in `scratchpad/trace_targets.py`).

### 5.3 What `0x195bfa4` actually is (23.0.0 `core_3`)

Direct disasm:

```
0x195bfa4 (CFI-prefixed: magic at 0x195bfa0 — verified by matching prior-function `ret` at 0x195bf9c)
0x195bfa4..0x195bfbc: standard CRC prologue
0x195bfc0: sub sp, sp, #0x60; stp x29, x30, [sp, #0x30]; …
…
0x195c010: 00 07 80 52   mov  w0, #0x38           // allocation size
0x195c014: a3 06 05 94   bl   #0x1a9daa0           // allocator
0x195c018: f4 03 00 aa   mov  x20, x0
0x195c01c: 60 00 00 b5   cbnz x0, #0x195c028
0x195c020: 00 07 80 52   mov  w0, #0x38
0x195c024: 83 fa 04 94   bl   #0x1a9aa30           // notifier
0x195c028: 28 00 80 52   mov  w8, #1
0x195c02c: 88 02 00 b9   str  w8, [x20]            // first use (NULL-store if x20 == 0)
0x195c030: e8 27 41 a9   ldp  x8, x9, [sp, #0x10]
0x195c034: 95 a2 00 a9   stp  x21, x8, [x20, #8]   // NULL + 8 store if x20 == 0
```

**CONFIRMED (static, 23.0.0 only, this report):** the function at `ELF 0x195bfa4` exhibits the same WC-01 shape (0x38 allocation → null branch → notifier call → unchecked store through saved pointer). It is a plausible analogue of the 23.5.0 `XPath::evaluatePredicate` structural pattern, but **identity as `XPath::evaluatePredicate` is NOT ESTABLISHED** in this report (no 23.0.0 symbol or signature match is present in `TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv`, and the function sits outside the 23.5.0 XPath region `[0x19c0000, 0x19e0000)`).

### 5.4 Caller surface of `0x195bfa4` (23.0.0 `core_3`)

Full-text BL scan (`scratchpad/find_callers.py`): **exactly one direct BL caller — `0xb63244`**. No other call site reaches this function via direct BL. In 23.5.0 the address `0x195bfa4` resolves to unrelated code (mid-function) and has **zero direct BL callers**.

---

## 6. Trace and the missing edge

### 6.1 Does `vtable+0xa0` statically resolve to `ELF 0x195bfa4`?

The resolution requires that **some class's `+0xa0` vtable slot contains the pointer `0x195bfa4`**. Direct scan (`scratchpad/scan_vtable_refs.py` / `scan_vtable_refs2.py`): **0 occurrences of `0x195bfa4` (or `0x195c024 = VMA+0x80`) as an 8-byte LE value** in either `core_3` ELF text or in either supplied `webkit`/`peer` rodata extract.

**In-scope static edge from `vtable+0xa0` to `0x195bfa4`:** **NOT PRESENT.**

The only in-scope static edge *into* `0x195bfa4` is the single direct BL from `0xb63244`, which itself is called from a non-XPath caller (the function containing `0xb63244` reads a field at `[x0, #0xeb0]`, consistent with a large object such as `Document`/`FrameLoader`/`Page`, not an XPath `Expression` which is a small object with no such offset).

### 6.2 Caller chain on the XPath side

Direct BL callers of the candidate function `0x19ce674` (23.0.0 `core_3`):

- `bl @ 0xb7e8d8` → outside XPath region. The caller function at `0xb7e...` is not XPath-scoped; its identity is not resolved here.
- `bl @ 0x19ce530` → inside XPath region. The function at `0x19ce5c8` (identified as a CFI entry with magic at `0x19ce5a8`) calls `0x19ce674` as part of a Value-construction sequence (visible in the disasm at `0x19ce5c0..0x19ce66c`): allocate 0x10, branch on flag, fill Value struct, call `0x19ce86c`. This caller itself has 2 direct BL callers (`0xb7cefc` outside XPath and `0x19ce508` inside) — not traced further here.

**Page-controlled reachability:** the connection from JavaScript `document.evaluate()` / `XPathEvaluator.createExpression()` through the WebCore XPath parser and expression tree to any of these `+0xa0` sites is **NOT ESTABLISHED** in scope. The named reachability audit (`WC01_PAGE_REACHABILITY_AUDIT.md`) is **ABSENT** (§0), and prior reports (`wc01-2360-verdict.md` §2; `TASK2_4_FINAL_WC01_FUNCTION_VALIDATION.tsv`) explicitly record "JavaScript binding and parser handoff not recovered" as **UNKNOWN**.

### 6.3 The missing edge, explicitly stated

Scoped static evidence does **not** support the chain *(a) page-controlled XPath input → (b) XPath virtual dispatch through `vtable+0xa0` at `0x19ce6bc` → (c) allocation site at `0x195bfa4` → (d) unchecked-pointer use*. Specifically:

1. The **(a)→(b)** edge — JavaScript binding-to-parser-to-virtual-dispatch — is **UNKNOWN** (no reachability audit in scope).
2. The **(b)→(c)** edge — `vtable+0xa0` slot resolving to `0x195bfa4` — is **UNREACHABLE_IN_SCOPED_EVIDENCE**: no vtable pointer to `0x195bfa4` is present in the scanned artifacts, and the only direct caller of `0x195bfa4` (0xb63244) is itself inside a non-XPath function.
3. The **(c)→(d)** edge — the null-use shape inside `0x195bfa4` — is **CONFIRMED (static)** in 23.0.0 (§5.3); the identity of that function as `XPath::evaluatePredicate` is **NOT ESTABLISHED**.

The 23.5.0 `evaluatePredicate` demonstrates (§4.3) that the WC-01 null-use shape in XPath *does* exist and *is* reached from 22 direct in-XPath BL callers, but does so with **direct** BLs rather than through any `+0xa0` vtable slot. That is a separate static finding, not a resolution of the `+0xa0` candidate.

---

## 7. Counter-evidence and alternative dispatch targets

### 7.1 Cross-version drift of the candidate address

The ELF VMA `0x19ce674`:

- **23.0.0 `core_3`:** CFI entry; function containing the `+0xa0` slot load.
- **23.5.0 `core_3`:** mid-function instruction `add x8, x8, #0x10`; **not** a CFI entry (no magic at `0x19ce670` in 23.5.0 — different function layout). Verified by `scratchpad/disasm_webkit.py`.

Any statement about "the candidate" at `0x19ce674` therefore does **not** carry across the 23.0.0 → 23.5.0 build. In 23.5.0 the analogous XPath `+0xa0` sites are the 12 addresses listed in §4.1 (23.5.0 column). This is counter-evidence against any narrative that treats a single "WC-01 `+0xa0` candidate" as stable across builds.

### 7.2 Alternative interpretations of `vtable+0xa0`

The `+0xa0` slot could belong to any one of multiple vtables; without the NRO relocation table expanded, the receiver class is undetermined. Non-exhaustive alternatives consistent with the scoped evidence:

- **Node / ContainerNode / Element** virtual (e.g., a type-classifying virtual such as `nodeType` or a tree-walk helper). The branch pattern at `0x19ce6c8..0x19ce6e0` (`mov w8, #1; lsl w8, w8, w0; and w8, w8, #0x39e`) tests a returned 0..n integer against bitmask `0x39e` — the exact bit set of DOM `NodeType` values that WebCore's XPath axes commonly accept (`{1,2,3,4,7,8,9}`). This is **consistent with**, but does not prove, Node-type-based filtering; it is **not** evidence of a path to the allocation site.
- **XPath::Expression** subclass virtual. XPath Expression vtables in WebCore are usually small, so slot 20 (`+0xa0`) is unusual for this class. Not supported here.
- **CSSValue / Range / Document** virtual. Also plausible by shape; also unestablished.

None of these alternatives yields a static edge into `0x195bfa4`.

### 7.3 In the opposite direction

The allocation function `0x195bfa4` (23.0.0 only) has exactly one direct BL caller (`0xb63244`) and zero in-scope indirect references. The simplest reading is that it is **not** itself a virtual method; the caller at `0xb63244` dispatches on a `[x0, #0xeb0]` field that is characteristic of a large host object (`Document` / `Page` / `FrameLoader` / `DocumentLoader`), not an XPath `Expression`.

---

## 8. Keep `core_0` and `core_3` evidence separate

### 8.1 `core_0` is `cfi_nocfi`

`scratchpad/scan_core0.py` direct byte scan:

| File | SHA-256 | CFI magic `fe de ff e7` occurrences |
|---|---|---:|
| `23.0.0/…/core_0/Default/cfi_nocfi/webkit_wkc.nro` | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` | 0 |
| `23.5.0/…/core_0/Default/cfi_nocfi/webkit_wkc.nro` | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | 0 |

Because `core_0` is `cfi_nocfi`, none of §3.1 applies to it: indirect dispatch does not go through the `0x1060` family of stubs; the whole `0x19ce674`-anchored line of evidence belongs to `core_3` only. The `core_0` disasms in `analysis/webkit_peer/objdump/` are for the `peer_wkc` sidecar, not the `webkit_wkc` text — no `core_0` `webkit_wkc` disasm is used here.

### 8.2 Separation rule used in this report

Every §2–§7 statement is specifically about `core_3` `webkit_wkc` and is hash-anchored to the ELF SHA-256 given in §1.1. No `core_0` byte is used as evidence in those sections. `core_0` hashes are recorded only for artifact identity.

---

## 9. Benign, bounded validation test (proposed only — NOT performed)

The static evidence in scope is **insufficient** to establish either page-to-dispatch or dispatch-to-allocation reachability. The following static test would move the verdict without any runtime contact with a console.

### 9.1 Objective

Decide, from already-available bytes only, whether any `+0xa0` vtable slot in the shared BrowserDll `webkit_wkc` NRO resolves (post-relocation) to a function that contains the WC-01 allocation/notifier/null-use pattern (0x38-byte alloc, `wkcMemory{…}NoMemoryPeer`, no null recheck before next pointer store).

### 9.2 Inputs (must already be available locally; nothing fetched)

- The `core_3` NRO files already in `analysis/nro_unpacked/` (§1.1).
- An NRO relocation parser that reads the NRO header's dynamic segment and applies R_AARCH64 `RELATIVE`/`ABS64` relocations to produce an in-memory image where vtable entries hold true pointers.

### 9.3 Procedure (static, no execution)

1. Parse the NRO dynamic table from `.dynamic` (offsets inside `.rodata`/`.data.rel.ro` part of the mapped NRO); extract `DT_RELA`, `DT_RELASZ`, `DT_RELAENT`, `DT_PLTGOT`, `DT_PLTREL` if present. Record their offsets and sizes. If any of this is absent, **stop and mark UNKNOWN**.
2. Apply only `R_AARCH64_RELATIVE` relocations to a copy of the NRO bytes in memory (no execution). Record the total count of relocations applied and the resulting SHA-256 of the fully-relocated `.rodata` region.
3. Locate vtable regions. A vtable is a sequence of 8-byte values each of which, after relocation, equals some CFI-magic-preceded function address (i.e., `img[v-4:v]` == `fe de ff e7` for every slot).
4. For each identified vtable, read slot `[+0xa0]`. Collect the set of **unique** function targets `T` at that slot across all vtables.
5. For each `t ∈ T`, inspect the first 0x80 bytes of code starting at `t`:
   - Does it contain `mov w0, #0x38`, an allocator-shaped BL, a null-branch, a second BL to the notifier, and an unchecked store through the saved pointer?
   - Record yes/no.
6. If any `t ∈ T` matches the WC-01 shape, report its identity (via nearest symbol if available in `TASK2_1_WEBCORE_SYMBOL_MAPPING.tsv`) and the vtable(s) in which slot `+0xa0` points to it.

### 9.4 Stop rule

Stop immediately and report `UNKNOWN` if:

- the NRO dynamic segment is not present or is malformed,
- the NRO relocation types used are outside `R_AARCH64_RELATIVE` and cannot be resolved from the file alone,
- the relocated image's text-hash does not match the prior ELF text-hash (§1.1),
- the step would require loading, running, or attaching to a Nintendo-signed binary, or any console interaction.

**This test is a proposal. It was not performed in this report.** No console, no OOM harness, no page content was constructed or submitted.

---

## 10. Verdict and evidence labels

### 10.1 Overall verdict

**STATIC_ONLY** — with the external `WC01_PAGE_REACHABILITY_AUDIT.md` now in scope (§0.1) and its artifact identities independently matched to §1.1, the WC-01 static sinks are established (the audit's labelled set, and this report's CONFIRMED match at §5.0/§5.3), while page-controlled reachability remains **UNKNOWN** (the audit itself does not reach `PAGE_REACHABLE`, and this report found no additional static edge that would). Runtime status is **NOT TESTED**. The label `STATIC_ONLY` is used in exactly the sense defined by the task statement, and matches the external audit's own overall label.

### 10.2 Verdict on the specific prior candidate edge (`vtable+0xa0 → ELF 0x195bfa4 / NRO 0x195c024`)

**UNREACHABLE_IN_SCOPED_EVIDENCE** (this report's own byte-level finding). The only direct edge into `0x195bfa4` is the single BL at `0xb63244`, which is inside a non-XPath caller; no vtable pointer to `0x195bfa4` is present in the scanned ELF text or supplied `webkit`/`peer` rodata extracts (§3.2, §5.4, §6.1). The external audit labels the same edge as **UNKNOWN** (incomplete trace, not static absence); the two labels are consistent (`UNREACHABLE_IN_SCOPED_EVIDENCE` is a strict subset of `UNKNOWN`). Resolving the vtable targets (§9) could flip this to `STATIC_ONLY` or `PAGE_REACHABLE`, or leave it unchanged. No crash, exploit or jailbreak claim is made under either label.

### 10.3 Evidence labels on key claims

- **CONFIRMED (static, 23.0.0 `core_3` ELF `7b55e0fe…`):** `0x19ce674` is a CFI-valid function entry; the `+0xa0` slot load is at `0x19ce6bc`; CFI dispatch via `bl #0x1060`.
- **CONFIRMED (static, 23.5.0 `core_3` ELF `e1fb4201…`):** `XPath::evaluatePredicate` at `0x19dbe1c` has 22 direct BL callers inside XPath; its allocation/notifier/unchecked-use triple is implemented with direct BLs (not vtable+0xa0).
- **CONFIRMED (static, 23.0.0 `core_3` ELF):** `0x195bfa4` exhibits the WC-01 allocation/notifier/unchecked-store shape; exactly one direct BL caller (`0xb63244`).
- **OBSERVED (repository):** the WC-01 pattern is recorded for 14 XPath functions plus `MarkupAccumulator::serializeNodesWithNamespaces` in 23.5.0 (`TASK2_4_FINAL_WC01_FUNCTION_VALIDATION.tsv`); 23.0.0 rows are marked `UNRESOLVED`.
- **INFERRED (this report):** supplied `*_rodata.bin` extracts do not cover the relocation-bearing vtable region; this is why the zero pointer matches in §3.2 are not evidence of absence of vtables.
- **NOT ESTABLISHED:** which class and which virtual method `+0xa0` resolves to; whether any `+0xa0` slot resolves to `0x195bfa4`; the 23.0.0 analogue function of `XPath::evaluatePredicate` by signature; page-controlled reachability from JS binding to the virtual dispatch; retail notifier/callback state at the allocation time; physical-console behavior.
- **REFUTED (this report, about the prior note's wording):** the claim that `0x19ce674` is itself the vtable-load instruction (it is the function entry; the load is at `0x19ce6bc`); the claim that `0x0b63208` is a function head (it is a CRC-epilogue instruction).
- **NOT TESTED:** everything runtime. No console contact, no OOM harness, no page constructed.

### 10.4 Explicit scope limits

This report makes no claim of crash, exploit primitive, sandbox escape, privilege escalation, or jailbreak. It makes no 23.0.1 (Mariko) finding — the "23.0.1" label in `wc01-2301-final-xpath-resolution.md` is not matched to any artifact present in this tree, and this report does not transfer a 23.0.0 or 23.5.0 result to 23.0.1 or 23.6.0 by offset or filename.

---

## 11. Plain-language summary

The prior Project Zero note proposed that a particular C++ "virtual call" inside WebKit's XPath engine jumps to a buggy memory-allocation routine. When you check the actual bytes of the binary, you find:

- The virtual-call pattern (at vtable slot offset `0xa0`, which is the 20th entry) really does exist in the WebKit NRO, in several XPath-related functions.
- The named allocation routine does exist too, and does have the WC-01 shape (asks for memory, calls a "no memory" helper if it fails, but doesn't re-check for null before writing through the pointer).
- But the static binary evidence we have does **not** connect those two. The allocation routine has exactly one direct caller, and that caller is not inside the XPath code. The vtable entries that *would* resolve the slot-`0xa0` dispatch to some concrete function are stored in a part of the NRO (relocation-applied read-only data) that is not included in the two "rodata" extracts we were given. Without those relocations, we can see the call pattern but can't see the target.
- The actual WC-01 null-use site inside `XPath::evaluatePredicate` (23.5.0) is reached through ordinary direct function calls, not through the slot-`0xa0` dispatch; the one virtual call in that function is at slot `+8` (the deleting destructor), not at `+0xa0`.

The named file `WC01_PAGE_REACHABILITY_AUDIT.md` isn't in the local tree, but the user pointed us to a public copy in a GitHub repository, and we fetched and cross-checked it (§0.1). The two agree on the exact SHA-256 of the 23.0.0 and 23.5.0 `core_3` `webkit_wkc.nro` files, and all the audit's per-instruction addresses for the 23.0.0 candidate allocation pattern (alloc / null-branch / notifier / first store) match the local bytes one-for-one (§5.0). There is one disagreement on where the caller function starts — the audit's `0x0b63208` points at a CRC epilogue in these bytes, so the call-site address `0x0b63244` holds but the "function entry" label does not (§5.1). Overall verdict is therefore **STATIC_ONLY** (the WC-01 sinks are there in the binary; whether a page can reach them is still open), with the specific slot-`0xa0`-to-allocation edge recorded as **UNREACHABLE_IN_SCOPED_EVIDENCE** under this report's byte check and **UNKNOWN** under the audit's own label.

No console testing was done, and nothing in this report proves or implies a crash or exploit.

---

## 12. Self-review (per the global prompt requirement)

Checklist against every requirement, scope limit, input and required output of AI TASK 5.0:

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Resolve candidate vtable slot at `+0xa0` using the exact matching artifact | **DONE** | §2.3–§2.4; specific bytes checked in 23.0.0 ELF `7b55e0fe…`. |
| 2 | Verify target function, function boundary, and address convention | **PARTIAL** | §2.3 (function boundary via CFI magic), §1.3 (address convention, verified in §1.3). **PARTIAL** because the *virtual target* at slot `+0xa0` is not resolvable in scope (§3.2); the containing function's boundary and the dispatch instruction are resolved. |
| 3 | Trace caller and XPath evaluation path to the virtual call | **PARTIAL** | §6.2 (two direct BL callers of candidate; one inside XPath, one outside — further up-trace not done). |
| 4 | Establish whether page-controlled XPath input reaches the candidate target; otherwise identify the missing edge | **PARTIAL (external input now fetched)** | §0.1 brings in the external `WC01_PAGE_REACHABILITY_AUDIT.md`; its overall label is `STATIC_ONLY` and §10.1 of this report now carries that same label. §6.1 and §6.3 keep the specific missing edge as `UNREACHABLE_IN_SCOPED_EVIDENCE` under my byte check / `UNKNOWN` under the audit — the full JS-binding-to-sink chain is **not** proven and no page-reachability claim is made. |
| 5 | Keep `core_0` and `core_3` evidence separate and record hashes | **DONE** | §1.1 (hashes); §8 (separation rule). |
| 6 | Document counter-evidence and alternative dispatch targets | **DONE** | §7. |
| 7 | Propose only a benign, bounded validation test if static evidence is insufficient; do not perform it | **DONE** | §9 proposes a static-only, no-execution test with stop rules; §9 explicitly states the test was **not performed**. |
| R | Required verdict from the given set | **DONE** | §10.1 overall `UNKNOWN`; §10.2 candidate-edge `UNREACHABLE_IN_SCOPED_EVIDENCE`. |
| R | No crash/exploit/jailbreak claim | **DONE** | Repeated in §10.4 and §11. |
| R | Address-convention explicit on every address | **DONE** | §1.3 and in-text tagging ("ELF VMA", "NRO offset"). |
| R | Separate CONFIRMED / INFERRED / NOT TESTED / UNKNOWN and include counter-evidence | **DONE** | §10.3, §7. |
| R | Output file `WC01_XPATH_VIRTUAL_DISPATCH.md` | **DONE** | This file. |
| R | Record artifact filenames, build labels, byte sizes, SHA-256 | **DONE** | §1.1, §1.2. |
| R | Record archive identity, internal build, Nintendo authenticity, physical attribution as distinct | **DONE** | §1.2; authenticity and attribution recorded as **NOT ESTABLISHED**. |
| R | Cite every material claim | **DONE** | Each claim cites specific file, hash, address, instruction or prior report path. |
| R | No destructive console testing, no unauthorized targets, no bypass of access controls | **DONE** | §9 and §10.4. |
| R | Plain-language summary and self-review at end | **DONE** | §11, §12. |

Items I would still need to flip the `+0xa0 → 0x195bfa4` edge from `UNREACHABLE_IN_SCOPED_EVIDENCE`/`UNKNOWN` to `STATIC_ONLY` (or further to `PAGE_REACHABLE`):

- ~~`WC01_PAGE_REACHABILITY_AUDIT.md` — currently MISSING~~ — **resolved 2026-12-28 via the user-supplied external repository (§0.1).** Local mirroring with a recorded SHA-256 is still desirable; currently the audit is cited by URL only.
- Expanded NRO relocation data for the `core_3` `webkit_wkc` NRO, enabling identification of each `+0xa0` slot's resolved function target (§3.2, §9). Without this the specific `+0xa0 → 0x195bfa4` edge cannot be proven either direction.
- 23.0.0 identity of the function at `0x195bfa4` — the external audit calls it `XPath::evaluatePredicate` (INFERRED, medium confidence per the audit); this report byte-matches the allocation shape (§5.0) but does not independently confirm the symbol.
- Independent reconciliation of the audit's `0x0b63208` caller-function-head address with the local byte evidence (§5.1), either by locating the correct CFI entry for the caller or by accepting the audit's label as an alignment-based approximation.

These are listed openly so a subsequent pass can either close them or keep the specific-edge verdict at its current value.


## Correction (review, 2026-12-29)

This correction supersedes any contrary statement above, including §10.2 and any plain-language summary wording. The +0xa0 virtual target is UNKNOWN / UNREACHABLE_IN_SCOPED_EVIDENCE, not STATIC_ONLY and not PAGE_REACHABLE. The XPath::evaluatePredicate symbol identity and any page-reachability claim remain INFERRED/UNKNOWN and are not independently proven by this report; §9 was proposed only and was not performed. No crash, exploit, or page-reachability claim is made.


## Correction (review, 2026-12-29, final)

This correction supersedes the contradictory statements in Sections 6.1, 6.2, 10.2, 12 and the plain-language summary where applicable, and supersedes the earlier appended correction where it differs.

WC01_PAGE_REACHABILITY_AUDIT.md is available in the project repository at reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md and was retrieved and used in Section 0.1. Section 6.2 must not describe this report as absent from the project or treat its contents as unavailable.

The concrete target of the XPath vtable+0xa0 slot remains UNKNOWN. The zero-match scan covers the supplied ELF text and rodata extracts, but those extracts do not include the relocation-bearing vtable region. Consequently, the absence of a matching pointer in those scanned files does not establish that the slot cannot resolve to 0x195bfa4. Replace the specific-edge verdict UNREACHABLE_IN_SCOPED_EVIDENCE with UNKNOWN.

The overall verdict remains STATIC_ONLY: static XPath-related callsites and allocation patterns are documented, but the complete page-controlled path through the candidate virtual dispatch is not established.

The self-review's required-verdict row is corrected to STATIC_ONLY for the overall report and UNKNOWN for the specific virtual-dispatch target. No page-reachability, crash or exploit claim is made.
