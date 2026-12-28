# AI TASK 9.0 — PEER_WKC PASTEBOARD GUARDS AND PROVIDER LIFECYCLE

Date: 2026-12-28
Scope: `peer_wkc.nro` core_0 / core_3, pasteboard dispatchers and the pasteboard provider table.
**Verdict: PARTIAL** (guards verified directly from the binaries; provider caller / lifecycle / locking evidence UNKNOWN because all five named input reports are absent).

---

## 0. Input availability (checked first)

The task names six inputs. **Five are absent from the machine.**

| Named input (relative path as given) | Present? | Notes |
|---|---|---|
| `reports/peer-wkc-pasteboard-null-dispatch/PEER_WKC_PASTEBOARD_NULL_DISPATCH.md` | **ABSENT** | not found in the workspace, in `C:\Users\ISS\Documents\firmware switch`, or elsewhere under `C:\Users\ISS` (name search, `PEER_WKC_*.md` and `*pasteboard*`). |
| `reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md` | **ABSENT** | same search. |
| `reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md` | **ABSENT** | same search. |
| `reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md` | **ABSENT** | same search. |
| `reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md` | **ABSENT** | same search. |
| `RESEARCH_SUMMARY.md` correction dated 2026-12-28 | **NOT FOUND** | Two files named `RESEARCH_SUMMARY.md` exist under `Collected/` (`07_ProjectZero_Git_Repository/RESEARCH_SUMMARY.md`, 72,503 bytes, sha256 `1795167fcd5edb80dd3eb5316dee050aab1f480398816545d9d857d7d4952ff0`, mtime 2026-12-16; and `Project_Zero_X1_B5_CRL_Packet/Research/RESEARCH_SUMMARY.md`). Neither contains a 2026-12-28 correction, and neither mentions `pasteboard`, `0xe174` or a pasteboard provider. They were **not** used as a substitute. |

Consequence, per the project rules ("if an input is absent, stop that branch and mark it UNKNOWN; do not substitute a similarly named file"):

- The consolidation of the five report claims is **UNKNOWN**. I did not read those reports.
- I did **not** stop the whole task. The underlying binary artifacts ARE present, so I verified tasks 1 and 2 and the tables **directly from the binaries** and labelled that work as my own static analysis, not as report content.
- Tasks 3, 4 and 5 (report-based provider caller / lifecycle / ownership / table-construction mapping, web-content reachability, report coverage) are **UNKNOWN** except for what the `peer_wkc` binary itself shows (Section 3).

---

## 1. Address conventions (kept separate throughout)

| Convention | Definition | Used for |
|---|---|---|
| **NRO VA** | Byte offset in the decoded `.nro` file = offset from module base. Text segment starts at file offset 0 (text size `0x1a000` core_3, `0x1a000` core_0 — see Section 2 header dump: text `{off 0, size 0x1a000}`). The NRO header `NRO0` is at file offset `0x10`. | All offsets in this report's guard tables, symbol TSV values, and the prompt's `0xe174`. |
| **ELF wrapper VA** | Address in the one-section wrapper ELF used by the prior `objdump` runs. `.text` data = `NRO[0x80:]`, so **ELF_VA = NRO_VA − 0x80** and **NRO_VA = ELF_VA + 0x80**. | Only where explicitly labelled "ELF VA". |

Verification of the convention: decoded core_3 NRO at NRO VA `0xe16c` is `adrp; ldr x1,[x8,#0x6b0]; cbz x1, 0xe180; ...` and the `analysis/webkit_peer/objdump/core_3_23.5.0_peer_wkc.disasm` listing shows the same byte sequence at **ELF VA `0xe0ec`** (`0xe16c − 0x80`), while at ELF VA `0xe174` that listing shows `mov x0, xzr; ret`, which is NRO VA `0xe1f4` (return stub).

**Consequence for the prompt's "IsFormatAvailable at 0xe174":** `0xe174` is the **NRO VA** of the `cbz x1, 0xe180` guard inside `wkcPasteboardIsFormatAvailablePeer` (function starts at NRO VA `0xe16c`, symbol TSV size `0x1c`). Under the ELF-wrapper convention the same instruction is at `0xe0f4`.

The symbol TSV values (`analysis/webkit_peer/deep/symbols_*.tsv`) match the decoded NRO bytes at those offsets, so they are NRO VA.

---

## 2. Artifacts examined (hashes, sizes)

All hashes computed by me with `sha256sum` / Bun `crypto` on 2026-12-28. `peer_wkc_core3_23.6.0.nro` and `peer_wkc_core0_23.6.0.nro` were decoded by me from the `.nro.lz4` files with the existing project decoder (`cert_callback_analysis/lz4.mjs`; layout: 4-byte little-endian decoded size + raw LZ4 block). I did not independently verify the decoder with a second tool.

| Artifact | Firmware label | Size (bytes) | SHA-256 | Notes |
|---|---|---:|---|---|
| `BrowserDll_23.6.0/.../core_3/.../peer_wkc.nro.lz4` | 23.6.0 | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` | packed |
| `BrowserDll_23.6.0/.../core_0/.../peer_wkc.nro.lz4` | 23.6.0 | 586,941 | `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` | packed |
| `Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/.../core_3/.../peer_wkc.nro.lz4` | 23.6.0 | 401,810 | `794974db…` (same) | identical copy of the BrowserDll 23.6.0 file |
| `Firmware_23.6.0/titles/.../core_0/.../peer_wkc.nro.lz4` | 23.6.0 | 586,941 | `a88fbfd3…` (same) | identical copy |
| decoded `peer_wkc_core3_23.6.0.nro` (my output) | 23.6.0 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | text `0x1a000`, rodata `0xa6000`, data `0x3000`, bss `0x5c000` |
| decoded `peer_wkc_core0_23.6.0.nro` (my output) | 23.6.0 | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` | |
| `BrowserDll_23.5.0/.../core_3/.../peer_wkc.nro.lz4` | 23.5.0 | 401,810 | `794974db…` (same as 23.6.0 core_3) | packed hash identical to 23.6.0 |
| `BrowserDll_23.5.0/.../core_0/.../peer_wkc.nro.lz4` | 23.5.0 | 586,941 | `a88fbfd3…` (same as 23.6.0 core_0) | packed hash identical to 23.6.0 |
| `analysis/nro_unpacked/23.5.0/.../core_3/.../peer_wkc.nro` | 23.5.0 | 798,720 | `c4426f6f…` (same as 23.6.0 decoded core_3) | |
| `analysis/nro_unpacked/23.5.0/.../core_0/.../peer_wkc.nro` | 23.5.0 | 1,064,960 | `a1d7365f…` (same as 23.6.0 decoded core_0) | |
| `BrowserDll_23.0.0/.../core_3/.../peer_wkc.nro.lz4` | 23.0.0 | 556,320 | `d5471168a6db524fb7c308c07084560dc9180bb749c61dc663aeb88450d241a5` | packed |
| `BrowserDll_23.0.0/.../core_0/.../peer_wkc.nro.lz4` | 23.0.0 | 586,938 | `ed10b7344624de687a5d58c08c6bc93b2402f3f7ce6db333d2e48d53c3e90fcd` | packed |
| `analysis/nro_unpacked/23.0.0/.../core_3/.../peer_wkc.nro` | 23.0.0 | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | |
| `analysis/nro_unpacked/23.0.0/.../core_0/.../peer_wkc.nro` | 23.0.0 | 1,064,960 | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` | |
| `BrowserDll/BrowserDll_23.6.0/buildinfo/buildinfo.dat` | 23.6.0 | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` | text: `revision:56242 platform:NX64 configuration:Release date:2026-11-25 22:49 netfront_3:3.31.19` |

### Identity levels (kept separate)

- **Archive identity (VERIFIED):** hashes above. The 23.6.0 BrowserDll `peer_wkc` files are byte-identical to the 23.6.0 `Firmware_23.6.0/titles/...` copies, and byte-identical to the 23.5.0 `peer_wkc` files (packed and decoded). 23.0.0 differs (sizes and hashes).
- **Internal build consistency (OBSERVED):** `buildinfo.dat` for 23.6.0 reports `netfront_3:3.31.19` and date 2026-11-25. The 23.6.0 `peer_wkc` payload equals 23.5.0. That is consistent with "no change in this NRO between 23.5.0 and 23.6.0", but this is INFERRED; I did not verify extraction provenance beyond the hashes above.
- **Nintendo authenticity:** NOT TESTED. No signature verification performed.
- **Physical-console attribution:** NOT TESTED. All files are local extracted artifacts; no console was contacted.

---

## 3. What the binary shows (VERIFIED, static, my own analysis)

Scripts and outputs are in `cert_callback_analysis/` of this workspace: `peer_scan.mjs` (disassembly + ADRP/ADD reference scan), `peer_guards.mjs` (scan for guarded indirect-dispatch sites), `peer_plt.mjs` (NRO relocation lookup), `peer_guards_core3_23.6.0.txt` (full output). Decoder: the existing `nro_tools.mjs` subset. No emulator or console run.

### 3.1 Dispatch pattern in core_3 (23.6.0; identical to 23.5.0)

Each pasteboard dispatcher loads a function pointer from a static table in `.bss`, null-checks it, and either tail-calls it through a CFI veneer or returns a fallback value. Example (`wkcPasteboardIsFormatAvailablePeer`, NRO VA `0xe16c`):

```
0xe16c: adrp x8, 0x109000
0xe170: ldr  x1, [x8, #0x6b0]      ; provider slot 8 (IsFormatAvailable)
0xe174: cbz  x1, 0xe180            ; NULL guard  <-- the prompt's 0xe174
0xe178: mov  x17, x1
0xe17c: b    0x11dc                ; CFI veneer: checks x17, then br x17 (0x11f0)
0xe180: mov  w0, wzr               ; fallback: return 0 (false)
0xe184: ret
```

The table base is NRO VA `0x109670`. Wrapper slot offsets `0x670`..`0x6b0` relative to the `adrp` page `0x109000` give `0x109670`..`0x1096b0`; `wkcPasteboardCallbackSetPeer` at `0xe18c` computes the same base with `adr` (`objdump` ELF VA `0xe118`: `adr x0, 0x1095f0`, i.e. NRO VA `0xe198 + 0xfb4d8 = 0x109670`). The byte sequence is in 3.3. The table is in `.bss` (file has no bytes for it: file size `0xc3000`, BSS extends to `0x11f000`; **INFERRED** initial content is all zero).

### 3.2 The nine core_3 guard sites (all nine VERIFIED)

Addresses are NRO VA. "Slot" = table address `0x109000 + imm`. Fallback stub addresses are NRO VA.

| # | Function (symbol TSV) | Func NRO VA | Guard instruction NRO VA | Slot | Fallback stub | Fallback behavior |
|---:|---|---:|---:|---|---:|---|
| 1 | `wkcPasteboardClearPeer` | `0xe07c` | `0xe084` `cbz x0, 0xe090` | `[0x109000,#0x670]` | `0xe090` | `ret` (void) |
| 2 | `wkcPasteboardWritePlainTextPeer` | `0xe098` | `0xe0a0` `cbz x2, 0xe0ac` | `[#0x680]` | `0xe0ac` | `ret` (void) |
| 3 | `wkcPasteboardWriteHTMLPeer` | `0xe0b4` | `0xe0bc` `cbz x7, 0xe0cc` | `[#0x678]` | `0xe0cc` | `ret` (void); non-null path masks arg (`and w6,w6,#1` at `0xe0c0`) then calls x7 |
| 4 | `wkcPasteboardWriteURIPeer` | `0xe0d4` | `0xe0dc` `cbz x4, 0xe0e8` | `[#0x688]` | `0xe0e8` | `ret` (void) |
| 5 | `wkcPasteboardWriteImagePeer` | `0xe0f0` | `0xe0f8` `cbz x4, 0xe104` | `[#0x6a8]` | `0xe104` | `ret` (void) |
| 6 | `wkcPasteboardReadPlainTextPeer` | `0xe10c` | `0xe114` `cbz x2, 0xe120` | `[#0x6a0]` | `0xe120` | `mov w0, wzr; ret` (returns 0) |
| 7 | `wkcPasteboardReadHTMLPeer` | `0xe12c` | `0xe134` `cbz x2, 0xe140` | `[#0x690]` | `0xe140` | `mov w0, wzr; ret` (returns 0) |
| 8 | `wkcPasteboardReadHTMLURIPeer` | `0xe14c` | `0xe154` `cbz x2, 0xe160` | `[#0x698]` | `0xe160` | `mov w0, wzr; ret` (returns 0) |
| 9 | `wkcPasteboardIsFormatAvailablePeer` | `0xe16c` | `0xe174` `cbz x1, 0xe180` | `[#0x6b0]` | `0xe180` | `mov w0, wzr; ret` (returns 0 = false) |

All nine guard sites exist in core_3 23.6.0. The same nine sites and offsets exist in 23.5.0 (byte-identical file) and in 23.0.0 core_3 (checked at `0xe16c`–`0xe184`: same instruction words; 23.0.0 table base is `0x141670`, from `adrp x8,0x141000`).

Note on `WriteHTML`: its guard at `0xe0bc` was not counted by my script's strict pattern (it has the `and` before `mov x17`), but the `cbz x7, 0xe0cc` guard is present at `0xe0bc`. Counting it, all nine dispatch wrappers are guarded.

The guarded call targets are **not** named by the decoder here; the target is the function pointer stored in the slot. The symbols that fill those slots are supplied by the caller of `wkcPasteboardCallbackSetPeer`, not by these wrappers. The wrapper-to-slot assignment above is from the disassembly itself (VERIFIED); the semantic name of each slot (Clear, WriteHTML, …) follows the order of the symbol table and `wkcPasteboardCallbackSetPeer` copying a single 0x48-byte structure (INFERRED from layout, not from a caller).

### 3.3 Core_3 provider registration (`wkcPasteboardCallbackSetPeer`, NRO VA `0xe18c`, size `0x28`)

```
0xe18c: mov x1, x0
0xe190: cbz x0, 0xe1a4
0xe194: nop ; adr x0, <table 0x109670 in NRO VA space>
0xe19c: movz w2, #0x48
0xe1a0: b 0x19b90     ; PLT veneer -> GOT 0xc1698 -> symbol memcpy (relocation lookup: 0xc1698 -> memcpy)
0xe1a4: nop ; adr x0, <table 0x109670>
0xe1ac: movz w2, #0x48
0xe1b0: b 0x19b80     ; PLT veneer -> GOT 0xc1690 -> symbol memset (relocation lookup: 0xc1690 -> memset)
```

- Registration copies exactly `0x48` bytes (9 pointers) from a caller-supplied `WKCPasteboardProcs`-style structure into the static `.bss` table. `x0 == NULL` clears the 9 slots with `memset(table, 0, 0x48)`.
- The structure is **copied by value**, but the pointer values are not validated or wrapped. No nulling of individual entries, no ownership tag, no generation counter and **no lock/atomic instruction** is present in this function (VERIFIED from the instruction sequence).
- Relocation proof: `peer_plt.mjs` on the decoded core_3 NRO: `0xc1690 -> sym memset`, `0xc1698 -> sym memcpy`.
- Callsites of `wkcPasteboardCallbackSetPeer` inside `peer_wkc` were not found (only the exported symbol entry). `webkit_wkc` 23.5.0 imports the symbol (`symbols_23.5.0_core_3_webkit_wkc.tsv`: `0x0 ... wkcPasteboardCallbackSetPeer`), i.e. the setter is called from outside `peer_wkc` (INFERRED); caller analysis is outside the verified scope here.

### 3.4 Core_0 (23.6.0 = 23.5.0; NOT identical to core_3)

Core_0 is a different binary (hash, size, text layout, table address, dispatch style). It is **not** covered by core_3 conclusions.

- Symbols (NRO VA, from `symbols_23.5.0_core_0_peer_wkc.tsv`): `wkcPasteboardClearPeer 0x12370`, `WritePlainText 0x12390`, `WriteHTML 0x123b0`, `WriteURI 0x123d0`, `WriteImage 0x123f0`, `ReadPlainText 0x12410`, `ReadHTML 0x12430`, `ReadHTMLURI 0x12450`, `IsFormatAvailable 0x12470`, `CallbackSetPeer 0x12490`.
- Dispatch style: direct `br xN` instead of the CFI veneer `b 0x11dc`; table base **`0x164e88`** (`adrp x8,0x164000; ldr/br [x8,#0xe88..]`), same 9 slots `0xe88..0xec8` (0x48 bytes). Null guards and fallbacks (VERIFIED):

| # | Function | Func NRO VA | Guard NRO VA | Slot | Fallback NRO VA | Fallback behavior |
|---:|---|---:|---:|---|---:|---|
| 1 | Clear | `0x12370` | `0x12378` `cbz x0, 0x12380` | `#0xe88` | `0x12380` | `ret` (void) |
| 2 | WritePlainText | `0x12390` | `0x12398` `cbz x2, 0x123a0` | `#0xe98` | `0x123a0` | `ret` (void) |
| 3 | WriteHTML | `0x123b0` | `0x123b8` `cbz x7, 0x123c4` | `#0xe90` | `0x123c4` | `ret` (void); non-null path has `and w6,w6,#1` at `0x123bc` |
| 4 | WriteURI | `0x123d0` | `0x123d8` `cbz x4, 0x123e0` | `#0xea0` | `0x123e0` | `ret` (void) |
| 5 | WriteImage | `0x123f0` | `0x123f8` `cbz x4, 0x12400` | `#0xec0` | `0x12400` | `ret` (void) |
| 6 | ReadPlainText | `0x12410` | `0x12418` `cbz x2, 0x12420` | `#0xeb8` | `0x12420` | `mov w0, wzr; ret` |
| 7 | ReadHTML | `0x12430` | `0x12438` `cbz x2, 0x12440` | `#0xea8` | `0x12440` | `mov w0, wzr; ret` |
| 8 | ReadHTMLURI | `0x12450` | `0x12458` `cbz x2, 0x12460` | `#0xeb0` | `0x12460` | `mov w0, wzr; ret` |
| 9 | IsFormatAvailable | `0x12470` | `0x12478` `cbz x1, 0x12480` | `#0xec8` | `0x12480` | `mov w0, wzr; ret` |

- Core_0 `wkcPasteboardCallbackSetPeer` (`0x12490`): inline 9-pointer copy (ldr/str + ldp/stp, `0x1249c`–`0x124c0`), inline clear of 9 slots with `stp xzr`/`str xzr` (`0x124c8`–`0x124d8`). No `memcpy`/`memset` call, no lock/atomic in the setter.
- Core_0 `IsFormatAvailable` guard is at `0x12478`, **not** `0xe174`. Core_0 `0xe174` is unrelated code inside a loop over 1,024 entries (`cmp x22, #0x400` at `0xe240`).
- 23.0.0 core_0 pasteboard region: hashes differ from 23.5.0 (`8c3375f2…` vs `a1d7365f…`); the `IsFormatAvailable` guard at `0x12478` and table base `0x164e88` are present with the same encoding as 23.5.0 (spot-checked at `0x12470`–`0x12484`).

### 3.5 Core_0 / core_3 comparison table (23.6.0, NRO VA)

| Item | core_3 | core_0 |
|---|---|---|
| Packed artifact | `peer_wkc.nro.lz4`, 401,810 B, sha256 `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` | `peer_wkc.nro.lz4`, 586,941 B, sha256 `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` |
| Decoded artifact | 798,720 B, sha256 `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | 1,064,960 B, sha256 `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| Identical to 23.5.0? | Yes (packed + decoded hash equal) | Yes (packed + decoded hash equal) |
| Pasteboard table (BSS) | `0x109670` (slots `0x670`–`0x6b0`) | `0x164e88` (slots `0xe88`–`0xec8`) |
| Dispatch style | `mov x17, xN; b 0x11dc` (CFI veneer) | `br xN` |
| Clear / WritePlainText / WriteHTML / WriteURI / WriteImage offsets | `0xe07c / 0xe098 / 0xe0b4 / 0xe0d4 / 0xe0f0` | `0x12370 / 0x12390 / 0x123b0 / 0x123d0 / 0x123f0` |
| ReadPlainText / ReadHTML / ReadHTMLURI / IsFormatAvailable offsets | `0xe10c / 0xe12c / 0xe14c / 0xe16c` | `0x12410 / 0x12430 / 0x12450 / 0x12470` |
| Presumed guard instruction offset (IsFormatAvailable) | `0xe174` (cbz) | `0x12478` (cbz) |
| NULL guards present on all 9? | Yes (VERIFIED) | Yes (VERIFIED) |
| Registration `CallbackSetPeer` | `0xe18c`, outlier call to `memcpy`/`memset` via GOT | `0x12490`, inline copy/clear |
| Evidence coverage | full nine-site disassembly, method, setters | full nine-site disassembly |
| Named reports coverage | **UNKNOWN** (all five reports absent) | **UNKNOWN** (all five reports absent) |

The table above answers the "core_0/core_3 comparison table with hashes, function offsets and evidence coverage" requirement only for what I could verify; the report-coverage column is UNKNOWN by absence of inputs.

---

## 4. Task-by-task status

| Task | Status | Evidence |
|---|---|---|
| 1. Verify nine core_3 null-check sites, targets, return behavior | **DONE (binary), report consolidation UNKNOWN** | Section 3.1–3.2. All nine guards and fallbacks verified in decoded 23.6.0 (same bytes 23.5.0); target = pointer from static slot; call targets themselves not identified by name (needs caller data, see 3.3). |
| 2. Verify core_0 separately, record hash, no transfer from core_3 | **DONE** | Section 3.4–3.5: core_0 hashes, offsets, slots, `br` style, own guard offsets. |
| 3. Map callback registration, invocation, clearing, locking, provider lifetime only where callsites prove it | **PARTIAL / UNKNOWN** | Peer-local facts verified (3.3–3.4): registration = 0x48-byte table copy, clearing = NULL arg clears the 9 slots, no lock in setter. Invocation callsites inside `webkit_wkc`, clearing callers, provider lifetime ownership: **UNKNOWN** — the named reports are absent and I did not exfiltrate them from other files. |
| 4. Web-content path to callback pointer or stale provider resource | **NOT PROVEN / UNKNOWN** | No such path was established. `peer_wkc` only loads the static table slot and calls it; nothing in the verified code takes the pointer from web content. Whether web content can influence `CallbackSetPeer` or teardown timing was not established (missing input reports). No vulnerability claimed. |
| 5. Core_0/core_3 comparison table with hashes, offsets, evidence coverage | **DONE** | Section 3.5. |

### VERIFIED / INFERRED / NOT TESTED / UNKNOWN

- **VERIFIED (static, my decode):** hashes and sizes; nine core_3 guard instructions and fallbacks; core_0 nine guards, slots, fallbacks; `CallbackSetPeer` copy/clear sequences; no lock/atomic in the setters; core_3 `memcpy`/`memset` GOT targets; 23.6.0 `peer_wkc` equals 23.5.0; 23.0.0 hashes differ.
- **INFERRED:** table initial content zero (BSS); slot ordering to semantic names; registration is invoked from `webkit_wkc` (import present in symbol TSV).
- **NOT TESTED:** runtime behavior, concurrency, whether a callback can actually run after provider teardown, authenticity signatures, console behavior, any dynamic check. No crash, exploit, escalation or jailbreak is claimed.
- **UNKNOWN:** contents of the five named reports and the 2026-12-28 `RESEARCH_SUMMARY.md` correction (absent); webkit_wkc callsites of `CallbackSetPeer`; whether any provider resource is freed while a callback pointer stays installed; whether any lock exists around table use in the caller; whether a web-content-controlled path exists.

### Counter-evidence / limits

- The guards do **not** make a stale pointer safe: a non-null pointer to a freed provider function would still be called. The guard only proves a NULL check exists at each site.
- Absence of a lock in `CallbackSetPeer` is not proof of a race defect: the caller could serialize access. I have no caller evidence.
- My decoder is a small hand-written subset (`nro_tools.mjs`). `OTHER` instructions in the listings are not decoded by that script; the copied bytes above were cross-checked against the existing `objdump` listings for the same 23.5.0 files where those exist.
- 23.6.0 `peer_wkc` being byte-identical to 23.5.0 is an observation about these local files; provenance beyond hashes was not verified.
- The prompt says "all nine null checks … are present in core_3" — my binary check confirms that. It does **not** say core_0 lacks them, and core_0 in fact also has nine guards, at different offsets.

---

## 5. Plain-language summary

The five reports this task was meant to consolidate do not exist on this machine. I did not invent them or substitute other files. Instead I looked at the actual browser `peer_wkc` binary for firmware 23.5.0/23.6.0 and 23.0.0.

In core_3 (23.5.0 and 23.6.0 are the same file), all nine pasteboard functions check a function pointer for NULL before calling it and return a safe value (nothing, or 0/false) if it is NULL. `IsFormatAvailable` at `0xe174` is one of them. The pointers live in a 9-entry table that `wkcPasteboardCallbackSetPeer` copies from the caller or zeroes when given NULL. There is no lock in that setter.

Core_0 is a different binary with different hashes, offsets, table address and call style, but it also has nine NULL guards. Because the named caller/lifecycle reports are absent, I could not map who registers, replaces or frees the providers, and I found no proof of a web-content path to the pointers. No defect or bug is claimed.

---

## 6. Self-review checklist (prompt requirements)

| Requirement | Status | Evidence |
|---|---|---|
| Work only from named reports/artifacts; absent input → UNKNOWN, no substitution | DONE | Section 0: five named reports absent; two unrelated `RESEARCH_SUMMARY.md` not used; binary verification clearly labelled as own analysis. |
| Verify nine core_3 null-check sites, call targets, return behavior | DONE (binary) / UNKNOWN (report claims) | Section 3.2 table; each `cbz` and fallback shown. |
| Verify core_0 separately, record exact hash, no transfer | DONE | Sections 3.4, 3.5. |
| Map registration, invocation, clearing, locking, provider lifetime only where proven | PARTIAL/UNKNOWN | Section 3.3–3.4 peer-local only; callsites outside `peer_wkc` UNKNOWN. |
| Reachability of callback pointer / stale provider from web content | NOT PROVEN / UNKNOWN | Section 4; no vulnerability claim. |
| Comparison table with hashes, offsets, evidence coverage | DONE | Section 3.5. |
| Required verdict from the four allowed values | DONE | **PARTIAL** at top. |
| Artifact filename, build label, size, SHA-256; separate identity levels | DONE | Section 2, including archive vs build consistency vs authenticity vs console. |
| Address convention stated for every address | DONE | Section 1 (NRO VA throughout; ELF VA noted where used). |
| Material claims cite section/path/hash/disassembly | DONE | Sections 2–3; scan outputs saved in `cert_callback_analysis/peer_guards_core3_23.6.0.txt`. |
| Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; counter-evidence and missing prerequisites | DONE | Section 4. |
| No vulnerability from pattern alone; no crash/exploit claim | DONE | No defect claimed. |
| No destructive console testing, no unauthorized targets | DONE | No runtime test run at all. |
| Deliver named Markdown report + supporting tables/scripts/logs | DONE | This file; `cert_callback_analysis/peer_scan.mjs`, `peer_guards.mjs`, `peer_plt.mjs`, `peer_guards_core3_23.6.0.txt`, decoded NROs. |
| Short plain-language summary | DONE | Section 5. |
| Honest statement that binary was/was not analysed by me | DONE | I analysed it myself (Section 3); report contents were not available. |
| Verdict matches evidence | DONE | PARTIAL: guards verified, lifecycle/callers UNKNOWN. |
| Missing items listed openly | DONE | Sections 0 and 4. |

Remaining gaps (cannot fix without the missing inputs): the five named reports and the 2026-12-28 `RESEARCH_SUMMARY.md` correction; webkit_wkc callsites for `wkcPasteboardCallbackSetPeer` and pasteboard provider teardown paths; any dynamic/console verification.
