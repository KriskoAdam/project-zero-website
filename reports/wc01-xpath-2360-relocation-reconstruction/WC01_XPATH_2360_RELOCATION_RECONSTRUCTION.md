# WC01 XPath 23.6.0 Relocation Reconstruction

## Plain-language summary

**Overall verdict: `TARGET_UNKNOWN`.** The canonical reports and matched 23.0.0, 23.5.0, and 23.6.0 `core_3` images are available in the `switch 1 codex` project. I independently decoded each image’s packed `DT_RELR` table and verified example `+0xa0` slot contents. The 23.6.0 image is internally matched to its build label.

I cannot safely claim the exact target used by the XPath dispatch receiver. The XPath code loads a function pointer from `[vptr, #0xa0]`, but static evidence does not identify the receiver’s runtime vptr. Also, my independent vtable enumeration recovers 123 candidate targets for each build, while the canonical 23.0.0/23.5.0 report claims a complete set of 148. That unresolved count discrepancy prevents treating the target set as independently reproduced. No target is inferred from an analogous build, and no vulnerability claim is made.

## Inputs and Phase 4 reconciliation

I used the exact three canonical paths under `C:\Users\ianbo\Desktop\switch 1 codex`:

| Canonical input | Size (bytes) | SHA-256 | Status |
|---|---:|---|---|
| `reports/wc01-vtable-relocation-target-resolution/WC01_VTABLE_RELOCATION_TARGETS.md` | 38,682 | `9b7198489f46a07ff04936b41a2cf0d9b6c837bbe4397b975891ed1b41e54283` | VERIFIED present and read |
| `reports/wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` | 50,941 | `83296649cecd014d26592a775a5dde3963fc29a8cbd50882597e3a86e4ce6c6c` | VERIFIED present and read |
| `reports/wc01-xpath-target-identity-cross-check/WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md` | 23,103 | `864ec9eed1b90ad654b8ad5c0d8d168231a0d9b8a7e84ad84502cabe4b3b86f5` | VERIFIED present and read |

The Phase 4 cross-check report’s “absent” statement was scoped to a different checkout/root (`C:\Users\ryad_\Documents\FreeBuff`) and, in places, to different filenames. Its §1.1 says `WC01_XPATH_VTABLE_RELOCATION.md` and `WC01_SERIALIZER_RUNTIME_BINDING.md` were absent. Its §1.2 explicitly records `WC01_VTABLE_RELOCATION_TARGETS.md` as present but excluded because the filename differed from that earlier task’s expected name. The page-to-sink report §1.1 also says the canonical vtable report was absent from its then-current repository tree. In the project supplied for this task, the exact canonical path exists; its measured size and SHA-256 match the file identity recorded by the cross-check report. This is a **path/root and filename mismatch across task runs**, not evidence of different bytes. The obsolete filenames were not used as substitutes.

The older reports do not include the supporting vtable TSVs or the original `full_analysis.py` in this project tree. The vtable report describes those files and its algorithm, but the report’s claimed full enumeration could not be rerun byte-for-byte from those missing support files. This matters because my independent enumeration did not reproduce its totals.

## Artifacts and build identity

All rows below refer to `core_3`, `cfi_nncfi`, `webkit_wkc.nro`. Sizes and hashes were measured from the files in the project; the 23.6.0 compressed image was decompressed in the task workspace for analysis.

| Build | Artifact | Size (bytes) | SHA-256 | Internal build identifier |
|---|---|---:|---|---|
| 23.0.0 | `switch/switch/analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | revision 55481; `nup_version:23.0.0`; `netfront_3:3.31.11` |
| 23.5.0 | `switch/switch/analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | revision 56238; `nup_version:23.5.0`; `netfront_3:3.31.18` |
| 23.6.0 | `switch/switch/BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` (compressed) | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | revision 56242; `nup_version:23.6.0`; `netfront_3:3.31.19` |
| 23.6.0 | Decompressed NRO, task-workspace copy used for direct reads | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | Same internal label as compressed source |

The 23.6.0 `buildinfo.dat` is 129 bytes, SHA-256 `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef`, and reads `revision:56242 platform:NX64 configuration:Release date:2026-11-25 22:49 netfront_3:3.31.19 netfront_0:0.31.5 nup_version:23.6.0`. The decompressed hash agrees with the 23.6.0 value quoted in the page-to-sink report’s artifact inventory. This establishes **archive/file identity** and **internal build consistency** only. Nintendo authenticity/signature verification and physical-console attribution are **NOT TESTED / NOT ESTABLISHED**.

`core_0` was not included in this relocation reconstruction. No result is transferred between `core_0` and `core_3`.

## Address conventions

- **NRO VA** is the address/offset in the decompressed NRO; for the inspected files it equals file offset.
- **ELF VMA** follows the report mapping `ELF VMA = NRO VA − 0x80`. Where this report refers to a `.text` instruction, I label the address as NRO VA unless explicitly marked ELF VMA.
- **File offset** means a byte offset in an artifact. The string offset below is a file offset.
- **DT_RELR r_offset** and slot locations are NRO VA (and therefore equal file offset here). RELR is packed relative relocation data; it has no per-entry explicit symbol field. The implicit addend is the 64-bit word stored at each relocated slot.
- No NSO VA, KIP1 offset, or runtime address was used. `B=0` below is the report’s analysis convention; it is not an observed runtime load address.

## Relocation reconstruction

The independent parser found the dynamic tag values, decoded packed `DT_RELR` entries, and read the addend from each relocated slot. Relocation type is the implicit **`R_AARCH64_RELATIVE`** represented by `DT_RELR`; no symbol is used for a relative relocation. Applying the analysis convention gives slot value `B + addend`, with `B=0`.

| Build | `DT_RELR` table NRO VA | `DT_RELRSZ` | `DT_RELRENT` | Packed entries | Decoded relative relocations | Load bias convention |
|---|---:|---:|---:|---:|---:|---|
| 23.0.0 | `0x1ab54e8` | `0x76a8` | `8` | 3,797 | 188,822 | `B=0` |
| 23.5.0 | `0x1ab7620` | `0x7680` | `8` | 3,792 | 188,734 | `B=0` |
| 23.6.0 | `0x1ab8620` | `0x7680` | `8` | 3,792 | 188,740 | `B=0` |

These relocation counts were independently decoded by [the reconstruction script](WC01_XPATH_RECONSTRUCTION_ANALYSIS.py); see [the analysis log](WC01_XPATH_RECONSTRUCTION_ANALYSIS.log) and [JSON summary](WC01_XPATH_RELOCATION_SUMMARY.json). The 23.0.0/23.5.0 table values and counts also agree with the canonical vtable report §2.2–2.5.

### Exact example slots

These are independently read, relocated candidate vtable slots, not proof that a particular XPath invocation used that vtable. Each row gives the slot `r_offset`, stored addend, and result under `B=0`.

| Build | Candidate vptr / address point (NRO VA) | `+0xa0` slot / `r_offset` (NRO VA) | Stored addend | Slot value at `B=0` | Target CFI word at target−4 |
|---|---:|---:|---:|---:|---:|
| 23.0.0 | `0x1f3b9c0` | `0x1f3ba60` | `0x159abe0` | `0x159abe0` | `0xe7ffdefe` |
| 23.5.0 | `0x1f3f9c0` | `0x1f3fa60` | `0x159c420` | `0x159c420` | `0xe7ffdefe` |
| 23.6.0 | `0x1f409c0` | `0x1f40a60` | `0x159d750` | `0x159d750` | `0xe7ffdefe` |

For 23.0.0 and 23.5.0, the canonical vtable report §5.3 labels the first two target functions `Structure *JSC::StructureIDTable::get(StructureID)` using embedded signature strings (INFERRED, medium confidence, not a linker symbol). In 23.6.0, the NRO contains the string `StructureIDTable::get(StructureID)` at **file offset `0x1b513d5`**, but I did not establish a direct reference from target `NRO VA 0x159d750` to that string. Its function identity therefore remains **UNKNOWN** here. The relative relocation itself has no symbol name.

## XPath dispatch and independent cross-checks

A raw AArch64 instruction-word scan of each `.text` found the XPath-region loads listed by the canonical vtable report and corresponding relocated-build instructions in 23.6.0. For example, 23.0.0 NRO VA `0x19ce73c` contains `ldr x8, [x8, #0xa0]` (word `0xf9405108`), as recorded in the canonical report §4.2. The 23.6.0 scan found `ldr x8, [x8, #0xa0]` at NRO VAs `0x19d0a2c`, `0x19d0c1c`, `0x19d1ae8`, `0x19d1b1c`, `0x19d2108`, `0x19d2164`, `0x19df794`, `0x19df7ac`, `0x19df818`, `0x19df838`, and `0x19df9e8`, plus other nearby `+0xa0` loads whose receiver semantics need their enclosing-function context. These instructions establish that a function pointer is loaded from a `+0xa0` offset; they do not identify the runtime vptr value.

For the 23.6.0 high-multiplicity candidate target `NRO VA 0x159d750`, direct disassembly begins with `ldr x8, [x0, #8]`, followed by checks and table accesses; the CFI marker at `0x159d74c` is `0xe7ffdefe`. A full `.text` BL scan found **24 direct BL callers** to `0x159d750`. This is call-graph-neighbor evidence for a real function, not a binding between the XPath callsite and this target. The embedded string at file offset `0x1b513d5` was found, but no reference from this function was proven. Thus the disassembly, string, and caller checks corroborate the candidate’s code presence but do not resolve the dispatch receiver’s exact target.

The canonical vtable report §0/§3 reports **148 unique `+0xa0` targets** and 2,685 vtables with slot 20 for both 23.0.0 and 23.5.0. Its named XPath expression vtables have only 2–4 slots (23.5.0 §4.1); those objects cannot themselves provide a `+0xa0` entry. It also reports that the 23.0.0 candidate `XPath::evaluatePredicate` at NRO VA `0x195c024` is absent from all vtable slots. Those are **REPORTED** findings from the canonical report, not independently reproduced full target-set results here.

My independent scan recovers a high-multiplicity target in each build and independently verifies its `+0xa0` slot bytes, but its overall enumeration yields **123 targets / 2,630 slot-20 candidates** for 23.0.0, 23.5.0, and 23.6.0. That does **not** match the canonical report’s 148 / 2,685 for 23.0.0 and 23.5.0. This is material counter-evidence to completeness. The parser, hashes, and RELR counts were checked; I have not established whether the discrepancy comes from the prior report’s vtable-identification method or an incomplete condition in my independent scan. The supporting TSV files are consequently labeled `candidate`, not a complete target inventory.

## Evidence status and limits

- **VERIFIED:** The three canonical files exist at the exact paths and hashes in the input table. The 23.6.0 compressed NRO and build label match the decompressed NRO hash and its internal release label. All three RELR tables decoded to the counts shown. The three example slot words/addends and CFI marker words were read directly. The 23.6.0 function bytes, string occurrence, and 24 direct BL callers were scanned directly.
- **REPORTED:** The complete 148-target set and 2,685 vtable count for 23.0.0/23.5.0; the signature-string names for two targets per build; the XPath expression vtable sizes and refutation of the `evaluatePredicate` vtable edge. These are claims in the canonical vtable report §§0, 3–5, tied there to the listed image hashes.
- **INFERRED:** The repeated 23.6.0 target at `0x159d750` may be analogous in role to the prior builds’ high-multiplicity `StructureIDTable::get` candidate. No offset or symbol identity was transferred; the report does not use this inference to resolve the XPath target.
- **NOT TESTED:** Runtime vptr value at an XPath callsite; the object’s class; Nintendo authenticity; signed NCA/CNMT provenance; physical console attribution; runtime behavior; allocator failure; crash or exploitability.
- **UNKNOWN:** Exact function selected by each XPath virtual dispatch in each build; complete target set for 23.6.0; complete independent reproduction of the 23.0.0/23.5.0 reported 148-target sets; 23.6.0 binding from target to embedded signature string.

No crash, vulnerability, exploit primitive, privilege escalation, jailbreak, or page-to-sink reachability claim is made. The page-to-sink report’s overall verdict remains `PATH_NOT_ESTABLISHED`; resolving a candidate slot would not by itself establish page reachability or runtime sink behavior.

## Supporting artifacts

- [Independent parser and reconstruction script](WC01_XPATH_RECONSTRUCTION_ANALYSIS.py)
- [Run log](WC01_XPATH_RECONSTRUCTION_ANALYSIS.log)
- [Per-build JSON summary](WC01_XPATH_RELOCATION_SUMMARY.json)
- [23.0.0 candidate target table](WC01_XPATH_23.0.0_candidate_plus_a0.tsv)
- [23.5.0 candidate target table](WC01_XPATH_23.5.0_candidate_plus_a0.tsv)
- [23.6.0 candidate target table](WC01_XPATH_23.6.0_candidate_plus_a0.tsv)

The tables are explicitly exploratory because their counts conflict with the canonical report’s completeness claim. They must not be treated as the final exact XPath target set.

## Self-review

| Prompt requirement | Status | Evidence / open item |
|---|---|---|
| Use the three exact canonical input paths; do not substitute obsolete names | DONE | Input table above; all exact paths read, hashes recorded; obsolete filenames excluded |
| Reconstruct each available build, prioritizing 23.6.0 | PARTIAL | RELR decoded and example slot recorded for all three; exact XPath receiver target remains unknown |
| Obtain exact relocation-bearing image and matching build identifiers | DONE | Artifact table; 23.6.0 compressed and decompressed hashes plus revision 56242 buildinfo |
| Record relocation type, addend, symbol/target, load bias, and slot contents | PARTIAL | RELATIVE/RELR, sample offsets/addends/targets, `B=0`; relative relocation has no symbol; receiver-specific target unresolved |
| Independently cross-check with disassembly, symbol/string references, and call-graph neighbors | PARTIAL | 23.6.0 target disassembly/CFI and 24 callers; string found but not xref-bound; counts mismatch canonical target report |
| Keep 23.0.0, 23.5.0, and 23.6.0 separate | DONE | Separate rows and files throughout |
| Reconcile Phase 4 absent-input claim; record hashes and filename/path mismatch | DONE | Reconciliation section explains older root and old expected filenames; hashes measured |
| Separate archive identity, internal consistency, Nintendo authenticity, and console attribution | DONE | Artifact identity section distinguishes all four; authenticity and attribution not established |
| Tag all addresses by convention | DONE | Address-conventions section; rows label NRO VA or file offset |
| Cite material claims and distinguish evidence labels; give counter-evidence and prerequisites | PARTIAL | Canonical report sections and supporting files cited; enumeration discrepancy and remaining unknowns disclosed |
| Avoid unsupported exploit/security claims and live testing | DONE | Static read-only analysis only; no runtime or exploit claim |
| Deliver exact report and supporting tables/scripts/logs | DONE | This report plus linked script, log, JSON, and three explicitly candidate TSVs |
| Recheck addresses, hashes, counts, and instructions | PARTIAL | Direct byte/hash checks and script outputs recorded; target-set total does not match the canonical report and is not silently reconciled |
| Verdict matches evidence | DONE | `TARGET_UNKNOWN` because receiver target and complete set are not independently established |

**Self-review result:** The required report and supporting artifacts are present. I completed the identity and relocation checks that the supplied files allow, but I did not resolve the exact runtime XPath target. The target-count conflict remains visible, and the final verdict stays `TARGET_UNKNOWN`.
