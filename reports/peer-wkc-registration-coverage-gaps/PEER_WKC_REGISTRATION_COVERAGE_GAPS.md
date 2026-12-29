# PEER_WKC Registration Coverage Gaps

**Date:** 2026-12-29  
**Task:** Rebuild the host-applet registration inventory from `PEER_WKC_HOST_APPLET_REGISTRATION.md` (Phase 3), reconcile names/IDs/versions, identify coverage gaps, and report a direct-evidence-only coverage percentage.  
**Required named input:** `PEER_WKC_HOST_APPLET_REGISTRATION.md` — **MISSING** (no substitute used).  
**Direct-evidence-only coverage:** **0 / 7 applicable applet-build rows = 0.0%** (`UNKNOWN` for every applicable row).

---

## Plain-language summary

The exact Phase 3 file named in the task, `PEER_WKC_HOST_APPLET_REGISTRATION.md`, does not exist in the workspace or in the project repository at the inspected commit. Under the project rules I did not replace it with the similarly named `PEER_WKC_HOST_REGISTRATION_COVERAGE.md`. The branch that uses the Phase 3 report is therefore stopped and marked **UNKNOWN**.

I did a separate, read-only artifact pass. I hashed every applet artifact I could find, parsed NRR and `buildinfo.dat`, and matched NRR module hashes to directly hashed NROs. This rebuilds the host-applet inventory and exposes the version/name facts, but it does not show runtime registration. Static binding and static strings are not proof that an applet registers Peer_WKC callbacks.

Results:

- 12 applet-build rows are in the rebuilt inventory: 7 bind `peer_wkc` and `webkit_wkc` (applicable, registration status **UNKNOWN**) and 5 have no NRR/wkc marker and are **NOT APPLICABLE** candidates.
- A previously unlisted applicable host was found: **`LibAppletOff` (title `010000000000100f`, 23.6.0)**. Its NRR binds the **core_0** module set (all 5 hashes match directly decoded core_0 NROs). It has 21 `wkc*`/`WKC*` string markers in its compressed main image. It is not in the systemWeb/openWeb-only scope of prior extraction folders.
- All 7 applicable rows have **no directly observed registration** (neither "registered" nor "not registered" observed). Coverage counts only directly evidenced rows, so it is **0/7 = 0.0%**.
- Least invasive way to close the gaps: first restore the exact Phase 3 report (or let the owner formally confirm whether the adjacent file is the same document). After that, do read-only static call-site checks on the already-extracted local mains. Runtime checks on the project-owned fixture come last, only if static evidence is still ambiguous.

No crash, exploit, privilege-escalation, jailbreak, or vulnerability claim is made.

---

## 1. Input status and provenance (no substitution)

### 1.1 Exact named input

| Field | Value |
|---|---|
| Required filename | `PEER_WKC_HOST_APPLET_REGISTRATION.md` |
| Expected Phase 3 source | Phase 3 report delivery |
| Workspace result | **MISSING** — not at project root; recursive filename search returned 0 matches |
| Git result at `origin/main` `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2` | **MISSING** — `git cat-file -e` exit 128 for root path and for `reports/peer-wkc-host-applet-registration/PEER_WKC_HOST_APPLET_REGISTRATION.md`; tree grep returned no match |
| Byte size / SHA-256 | **N/A — file absent** |
| Firmware / build label | **UNKNOWN — file absent** |
| Evidence use in this report | **NONE** for registration verdicts |

### 1.2 Adjacent file — disambiguation only, NOT a substitute

A similarly named file exists. It is recorded here only so that a filename mismatch is not mistaken for the required input. Its contents do not set any row status or coverage count in this report.

| Field | Value |
|---|---|
| Path | `PEER_WKC_HOST_REGISTRATION_COVERAGE.md` |
| Origin | `.pz_tmp/repo` `origin/main` `b869ebe0a744c7ee1acea1512ad0bf35d6a818e2`; added by commit `8249f6210d667c4ad25e3720b6575ae7498a0f5e` (`2026-12-29T13:49:47+01:00`, "Add report for Task 7.0 (Peer_WKC: Host-Applet Registration Coverage) by zarko_vii (Discord)") |
| Workspace bytes / SHA-256 | 32,403 bytes / `8422e29a050d25859315849c7202fef9d0f614520fbfe8853db80713910d2259` |
| Git blob bytes / SHA-256 at `origin/main` | 32,403 bytes / `8422e29a050d25859315849c7202fef9d0f614520fbfe8853db80713910d2259` (identical) |
| Use in this report | **NONE — not accepted as the named Phase 3 input** |

Also present: `.pz_tmp/remote_phase3.md` (51,900 bytes, SHA-256 `dfd49522b7f6dad9fc9ea0f9e691a4998eebbd938a7d6ed1bf3fe41f52aaca68`) is byte-identical to workspace `PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md`. It is the Task 8.0 lifetime report, not a host-applet registration report, and was not used.

If the project owner confirms that the adjacent `PEER_WKC_HOST_REGISTRATION_COVERAGE.md` is the intended Phase 3 document, that decision must be recorded in a new revision before its row data is used. Until then this report keeps the **UNKNOWN** branch.

### 1.3 Identity levels (kept separate)

| Identity level | Status |
|---|---|
| Archive identity of named input | **UNKNOWN — file absent** |
| Archive identity of local artifacts in §3 | **VERIFIED** locally (SHA-256 and byte size computed from the files for every row in the TSVs) |
| Internal build consistency | **VERIFIED** for the inspected applet rows: NRR program IDs equal title IDs; `buildinfo.dat` `nup_version` equals the build directory label; 23.6.0 applet buildinfos share revision 56242. Some titles have no NRR/buildinfo in the extracted tree (recorded as ABSENT). |
| Nintendo authenticity | **NOT TESTED** — no signature or certificate validation performed |
| Physical-console attribution | **NOT TESTED / UNKNOWN** — no console log or runtime was used |

---

## 2. Address convention

This report cites **no ELF VA, NRO VA, NSO offset, or AArch64 instruction address**. I did not disassemble any binary.

- Paths are file paths relative to `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\` (shown in TSVs; abbreviated in the report as `AB/` for `analysis/certificate_analysis/applet_binaries/` and `FW/titles/` for `Firmware_23.6.0/titles/`).
- Byte sizes and SHA-256 are of on-disk files.
- NRR header fields are read at **NRR file offsets**: `ProgramId` at `0x330` (u64 LE), `Size` at `0x338`, `NrrKind` at `0x33C`, `HashListOffsetAddress` at `0x340`, `NumHash` at `0x344`, hash list at the stated offset (observed `0x350`, 5 hashes of 32 bytes). These are offsets inside each `modules.nrr` file.
- NRR module hashes were matched to SHA-256 values computed from directly hashed NRO files (unpacked core_0/core_3 `.nro` for 23.0.0/23.5.0; in-memory LZ4 block decode of `BrowserDll_23.6.0` core_0/core_3 `.nro.lz4`, 4-byte size prefix, for 23.6.0). No address conversion was performed.

---

## 3. Rebuilt host-applet inventory (independent artifact observation)

Machine-readable files:

- `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_HOST_APPLET_INVENTORY_GAPS.tsv` (12 rows: build, applet, title ID, hashes, buildinfo, NRR binding, variant, markers, status, citation)
- `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_HOST_APPLET_ARTIFACTS_GAPS.tsv` (52 artifact rows: 42 VERIFIED_LOCAL_HASH, 10 ABSENT)
- `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_REGISTRATION_COVERAGE_GAPS_SUMMARY.json`
- `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_REGISTRATION_COVERAGE_GAPS_RUN.log` (script exit 0)
- `tools/peer_wkc_registration_coverage_gaps.py` (reproducible read-only script)

Status labels used: **UNKNOWN** (applet binds Peer_WKC modules, but no registration observed), **NOT APPLICABLE** (no NRR and no `wkc*`/`WKC*` markers; no observed Peer_WKC dependency), **REGISTERED** / **NOT REGISTERED** (no row qualifies: neither was directly observed).

### 3.1 Inventory table (12 applet-build rows)

| # | Build | Applet | Title ID | Main bytes / SHA-256 (short) | NPDM bytes / SHA-256 (short) | buildinfo (rev, date, netfront_3, nup_version) | NRR ProgramId | NRR module match | wkc markers | Registration status | Cited source |
|---:|---|---|---|---|---|---|---|---|---:|---|---|
| 1 | 23.0.0 | systemWeb | 0100000000001042 | 12,345,344 / `ae5b4f0f…b2f2b` (decompressed NSO) | 1,552 / `4729b2d4…5f74` | 55481, 2026-08-21 11:47, 3.31.11, 23.0.0 | 0x100000000001042 | 5/5 core_3 (`peer_wkc`, `webkit_wkc`, `oss_wkc`, `cairo_wkc`, `libfont`) | 547 | **UNKNOWN** | Inventory TSV row 1; `AB/23.0.0/systemWeb/decompressed/main.nso`, `AB/23.0.0/systemWeb/romfs/.nrr/modules.nrr`, `AB/23.0.0/systemWeb/romfs/buildinfo/buildinfo.dat` |
| 2 | 23.0.0 | openWeb | 0100000000001043 | 12,320,772 / `d2c2592e…036d2` | 1,456 / `a5058fe7…30cd` | 55481, 2026-08-21 11:42, 3.31.11, 23.0.0 | 0x100000000001043 | 5/5 core_3 | 547 | **UNKNOWN** | Inventory TSV row 2; `AB/23.0.0/openWeb/decompressed/main.nso`, `…/romfs/.nrr/modules.nrr`, `…/romfs/buildinfo/buildinfo.dat` |
| 3 | 23.5.0 | systemWeb | 0100000000001042 | 12,369,928 / `0a6422bd…0a957` | 1,552 / `a91b540c…81049` | 56238, 2026-10-26 22:43, 3.31.18, 23.5.0 | 0x100000000001042 | 5/5 core_3 | 550 | **UNKNOWN** | Inventory TSV row 3; `AB/23.5.0/systemWeb/decompressed/main.nso`, `…/romfs/.nrr/modules.nrr`, `…/romfs/buildinfo/buildinfo.dat` |
| 4 | 23.5.0 | openWeb | 0100000000001043 | 12,341,252 / `8cf61113…10b38` | 1,456 / `949f659f…b7d9d3` | 56238, 2026-10-26 22:38, 3.31.18, 23.5.0 | 0x100000000001043 | 5/5 core_3 | 550 | **UNKNOWN** | Inventory TSV row 4; `AB/23.5.0/openWeb/decompressed/main.nso`, `…/romfs/.nrr/modules.nrr`, `…/romfs/buildinfo/buildinfo.dat` |
| 5 | 23.6.0 | auth | 0100000000001001 | 2,956,326 / `e0a6013f…284c` | 1,380 / `f834f704…eec2` | none in extracted tree | — (no NRR) | — | 0 | **NOT APPLICABLE** | Inventory TSV row 5; `FW/titles/0100000000001001_auth/Program/7aa27a2dbbc67fd4641ba7869bcbfbc5.nca/section0/main` (no NRR/buildinfo file present) |
| 6 | 23.6.0 | LibAppletWeb | 010000000000100a | 30,579 / `eb84919c…c939b` | 1,444 / `8f3cc818…4dc538` | none in extracted tree | — (no NRR) | — | 0 | **NOT APPLICABLE** | Inventory TSV row 6; `FW/titles/010000000000100a_LibAppletWeb/Program/cb52f5f38ddd5088de28af57a555ccef.nca/section0/main` |
| 7 | 23.6.0 | LibAppletShop | 010000000000100b | 30,578 / `54c04139…4cad8` | 1,508 / `88af1d7b…53be6` | none in extracted tree | — (no NRR) | — | 0 | **NOT APPLICABLE** | Inventory TSV row 7; `FW/titles/010000000000100b_LibAppletShop/Program/28b834870c5f9a87344d182b4914f03d.nca/section0/main` |
| 8 | 23.6.0 | **LibAppletOff** | 010000000000100f | 6,904,554 / `b33bd3a2…636ae` | 1,328 / `dd2a6084…9f273` | 56242, 2026-11-25 22:49, 3.31.19, 23.6.0 | 0x10000000000100f | **5/5 core_0** (`peer_wkc`, `webkit_wkc`, `oss_wkc`, `cairo_wkc`, `libfont`) | 21 | **UNKNOWN** | Inventory TSV row 8; `FW/titles/010000000000100f_LibAppletOff/Program/79b232b599a2f0c8129646c90ba14dca.nca/section0/main`, `…/section1/.nrr/modules.nrr`, `…/section1/buildinfo/buildinfo.dat` |
| 9 | 23.6.0 | LibAppletLns | 0100000000001010 | 30,579 / `6b545613…58b3` | 1,508 / `ab217e48…48f0b` | none in extracted tree | — (no NRR) | — | 0 | **NOT APPLICABLE** | Inventory TSV row 9; `FW/titles/0100000000001010_LibAppletLns/Program/20c2c361c675b3aa70f55e5b8a4e0bf5.nca/section0/main` |
| 10 | 23.6.0 | LibAppletAuth | 0100000000001011 | 30,592 / `e2568322…57339e` | 1,412 / `9521bc58…2791a` | none in extracted tree | — (no NRR) | — | 0 | **NOT APPLICABLE** | Inventory TSV row 10; `FW/titles/0100000000001011_LibAppletAuth/Program/4cbc2f75b9e56983a87770c7be5c63cc.nca/section0/main` |
| 11 | 23.6.0 | systemWeb | 0100000000001042 | 7,020,545 / `e671165c…92234` (compressed ExeFS) | 1,552 / `821cf8f8…3e608` | 56242, 2026-11-25 22:45, 3.31.19, 23.6.0 | 0x100000000001042 | 5/5 core_3 | 22 | **UNKNOWN** | Inventory TSV row 11; `FW/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main`, `…/section1/.nrr/modules.nrr`, `…/section1/buildinfo/buildinfo.dat` |
| 12 | 23.6.0 | openWeb | 0100000000001043 | 7,007,154 / `73858093…e04f73` | 1,456 / `9f12be45…5fc1a1` | 56242, 2026-11-25 22:40, 3.31.19, 23.6.0 | 0x100000000001043 | 5/5 core_3 | 19 | **UNKNOWN** | Inventory TSV row 12; `FW/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main`, `…/section1/.nrr/modules.nrr`, `…/section1/buildinfo/buildinfo.dat` |

Notes:

- **Marker counts are not comparable across image formats.** 23.0.0/23.5.0 counts come from the full decompressed `main.nso` (12 MB class); 23.6.0 counts come from the compressed ExeFS `main` (7 MB class), where only text-visible regions contribute. A count of 0 in 23.6.0 means no marker matched in the scanned file, not that the code never references WKC.
- 23.6.0 decompressed/flat images were not written for these extra applet titles; NRR hash matching used the delivered compressed `main` only as a file identity anchor (size/hash), not as disassembly input.
- `LibAppletOff` buildinfo SHA-256 is `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` (see §4 collision list).
- Exact files for the 23.6.0 NRR files: systemWeb `6d1a1554…baf0` (4,096 B), openWeb `566f085e…ebbf` (4,096 B), LibAppletOff `9e33c989…dcfad` (4,096 B); full hashes are in the artifacts TSV.

---

## 4. Name / ID / version reconciliation and naming collisions

### 4.1 Reconciliation results

- **Title ID ↔ NRR ProgramId**: consistent in all 7 applicable rows. NRR ProgramId equals the title ID in the directory name (`0x100000000001042` ↔ `0100000000001042`; `0x100000000001043` ↔ `0100000000001043`; `0x10000000000100f` ↔ `010000000000100f`).
- **Build label ↔ `buildinfo.dat` `nup_version`**: consistent in all 6 rows that have buildinfo (23.0.0, 23.5.0, 23.6.0 systemWeb/openWeb; 23.6.0 LibAppletOff). 23.6.0 rows share revision 56242; 23.5.0 rows share revision 56238; 23.0.0 rows share revision 55481.
- **Binding variant**: systemWeb/openWeb (all three builds) bind **core_3** (`cfi_nncfi`) modules; 23.6.0 LibAppletOff binds **core_0** (`cfi_nocfi`) modules. Both variants match on the same five module names. This is a variant split, not two names for the same thing.
- **5/5 hash match**: every NRR hash in the 7 applicable rows matched a directly hashed NRO; 0 unmatched hashes.

### 4.2 Naming and identity collisions (flagged)

| ID | Collision / mismatch | Evidence | Risk |
|---|---|---|---|
| C1 | **Required input filename mismatch**: named `PEER_WKC_HOST_APPLET_REGISTRATION.md` vs existing Task 7.0 file `PEER_WKC_HOST_REGISTRATION_COVERAGE.md` (same subject title "Host-Applet Registration Coverage") | §1.1–§1.2; commit `8249f621…8a0f5e` | High: treating the adjacent file as the named input would silently convert an UNKNOWN branch into a present-input branch. Not done here. |
| C2 | **"Web" name cluster**: `systemWeb` (1042), `openWeb` (1043), `LibAppletWeb` (100a), `LibAppletOff` (100f) all relate to web applets; `LibAppletWeb` is only a 30,579-byte stub with no NRR/wkc markers, while `LibAppletOff` is a 6.9 MB host that binds the core_0 Peer_WKC set | §3.1 rows 6, 8, 11, 12 | High: an inventory keyed on the substring "Web" misses the real core_0 host `LibAppletOff`. |
| C3 | **"Auth" name collision**: `auth` (1001) and `LibAppletAuth` (1011) are distinct title IDs; neither has NRR/wkc markers in the extracted tree | §3.1 rows 5, 10 | Medium: names alone cannot distinguish them; title IDs must be the key. |
| C4 | **Variant collision on module names**: both `core_0` and `core_3` provide `peer_wkc`/`webkit_wkc`/`oss_wkc`/`cairo_wkc`/`libfont`; same names, different hashes and different NRR bindings | §3.1 rows 1–4, 8, 11–12; hash-match columns | High: checking only core_3 hashes incorrectly labels LibAppletOff as non-binding. |
| C5 | **Build-label payload reuse**: 23.6.0 core_0 NRO hashes equal 23.5.0 core_0 hashes for all five modules (confirmed by the direct decode used here); 23.6.0 core_3 `peer_wkc` equals 23.5.0 core_3 `peer_wkc`; only 23.6.0 core_3 `webkit_wkc` differs | Dynamic hash map in `tools/peer_wkc_registration_coverage_gaps.py`; 23.6.0 NRR match on LibAppletOff (core_0) and systemWeb/openWeb (core_3) | Medium: a "23.6.0" label does not imply a new `peer_wkc` payload. Keep build label and module hash separate. |
| C6 | **Buildinfo byte reuse**: 23.6.0 `LibAppletOff` `buildinfo.dat` (129 B, `735787e0…a2ef`) is byte-identical to the BrowserDll 23.6.0 `buildinfo.dat` (same revision 56242, date 22:49, netfront 3.31.19/0.31.5), while 23.6.0 systemWeb/openWeb have distinct buildinfo hashes (`e0b72d09…`, `a61658d1…`) | Artifacts TSV row for LibAppletOff buildinfo; `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §3.2 buildinfo table | Medium: buildinfo does not identify the applet; pair it with main/NPDM/NRR hashes. |
| C7 | **Build-scope gap**: pre-extracted `applet_binaries/` has only 23.0.0/23.5.0 and only `systemWeb`/`openWeb`; no `LibAppletOff` for those two builds. A `Firmware 23.0.1/` raw NCA folder is referenced in `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §4.2 but has no extracted applet binaries in this pass | Inventory TSV rows 5–12 (23.6.0 only); `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §4.2 | Medium: version coverage is uneven across builds. |

---

## 5. Coverage gaps: inferred vs observed

### 5.1 What counts as directly evidenced

A row counts as directly evidenced only if the artifact or runtime record shows the registration outcome itself: an observed registration call/run (registered) or an observed proof that the applet cannot register (not registered). All other rows are **UNKNOWN** and do not count toward coverage. `NOT APPLICABLE` rows are excluded from the applicable denominator.

Observed in this pass for the applicable rows:

- NRR binds the `peer_wkc` and `webkit_wkc` NRO hashes (5/5 hashes matched) — **dependency/binding observed**, not registration.
- Static `wkc*`/`WKC*` string markers exist in the image — **name presence observed**, not registration.
- No registration site, no setter argument flow, and no runtime observation was checked in this pass.

**Inference warning:** none of these observations is sufficient to mark a row "registered". If the adjacent Task 7.0 report is later accepted as the named input, its static import/relocation/call-site facts still would not by themselves be a runtime registration observation. Any row inferred from static presence must stay separated from rows with observed registration.

### 5.2 Per-row gaps and least invasive evidence to close each

Ordering principle: least invasive first — document restoration → read-only static check on local files → local extraction from already-held firmware → benign project-owned runtime observation (last, only if still ambiguous). No step needs a retail console or a destructive action.

| Gap ID | Row(s) | Observed (evidence) | Not observed (gap) | Least invasive evidence to close |
|---|---|---|---|---|
| G0 | All 7 applicable rows | Named Phase 3 input absent (§1.1) | Phase 3 row list, status definitions, per-row citations | Restore/provide `PEER_WKC_HOST_APPLET_REGISTRATION.md` with bytes and SHA-256; or record an owner decision that the adjacent file is the intended document. No binary or console work. |
| G1 | 23.0.0 systemWeb (0100000000001042) | NRR 5/5 core_3 binding; main `ae5b4f0f…` | Registration call/run; row verdict | From the Phase 3 report, cite the row. If it lacks a call site, read-only static scan of already-extracted `main.nso` for calls to the setters; record address convention explicitly. No execution. |
| G2 | 23.0.0 openWeb (0100000000001043) | NRR 5/5 core_3 binding; main `d2c2592e…` | Registration call/run; row verdict | Same as G1 on `AB/23.0.0/openWeb/decompressed/main.nso`. |
| G3 | 23.5.0 systemWeb (0100000000001042) | NRR 5/5 core_3 binding; main `0a6422bd…` | Registration call/run; row verdict | Same as G1 on `AB/23.5.0/systemWeb/decompressed/main.nso`. |
| G4 | 23.5.0 openWeb (0100000000001043) | NRR 5/5 core_3 binding; main `8cf61113…` | Registration call/run; row verdict | Same as G1 on `AB/23.5.0/openWeb/decompressed/main.nso`. |
| G5 | 23.6.0 systemWeb (0100000000001042) | NRR 5/5 core_3 binding; main `e671165c…`; 22 markers | Registration call/run; row verdict | Decompress `main` in memory (read-only), scan imported setter symbols and call sites; pair with the restored Phase 3 row. No execution. |
| G6 | 23.6.0 openWeb (0100000000001043) | NRR 5/5 core_3 binding; main `73858093…`; 19 markers | Registration call/run; row verdict | Same as G5 on the openWeb main. |
| G7 | 23.6.0 **LibAppletOff** (010000000000100f) | NRR 5/5 **core_0** binding; main `b33bd3a2…`; buildinfo 56242; 21 markers; not enumerated by earlier systemWeb/openWeb-only scope | Entire row: no Phase 3 row; no setter import/call observed in this pass | Add the row to scope. Read-only static check of its main against the bound core_0 `webkit_wkc`/`peer_wkc` for setter imports and call sites (especially pasteboard). This is the strongest candidate for the external registration caller left open in prior phases. No console. |
| G8 | `LibAppletOff` 23.0.0 and 23.5.0 | Not present in `AB/23.0.0` or `AB/23.5.0` (only systemWeb/openWeb extracted) | Inventory presence, hashes, version comparison | Extract `010000000000100f` from the local raw NCA sets (`Firmware/`, `Firmware-2/`) with the owner's existing authorized local setup; record main/NPDM/NRR hashes. No console. |
| G9 | 23.0.1 build label | `Firmware 23.0.1/` raw NCA set exists per `ARTIFACT_IDENTITY_FILESYSTEM_GAP.md` §4.2; no extracted applet binaries | Whether any 23.0.1 host applet exists or registers | Clarify whether 23.0.1 is in scope. If yes, extract the same applet titles from that set and add rows. No console. |
| G10 | 5 NOT APPLICABLE candidates (`auth`, `LibAppletWeb`, `LibAppletShop`, `LibAppletLns`, `LibAppletAuth`) | No NRR and 0 markers in extracted tree | Confirmation against the missing Phase 3 row list | Cite the restored Phase 3 report's rows for these titles. No binary or console work needed for the "not applicable" label. |

If a *runtime-observed* registration record is required after static evidence: use only a project-owned emulator/homebrew test fixture, with hash/build labels logged, benign callbacks, no malformed inputs, no race injection, and no unauthorized targets. This is the most invasive option and is **NOT TESTED** here.

---

## 6. Coverage percentage (direct evidence only)

| Metric | Value |
|---|---:|
| Applet-build rows inventoried | 12 |
| Applicable rows (bind `peer_wkc` + `webkit_wkc`) | 7 |
| Rows with directly evidenced registration outcome (REGISTERED or NOT REGISTERED) | **0** |
| Rows with UNKNOWN registration status | 7 |
| Rows marked NOT APPLICABLE (excluded from denominator) | 5 |
| **Direct-evidence-only coverage** | **0 / 7 = 0.0%** |

The 0.0% is a coverage statement, not a defect finding. It reflects that the required Phase 3 report is absent and no registration outcome was observed at runtime.

---

## 7. Missing prerequisites, counter-evidence, and limits

1. **Missing named input** is the primary blocker (§1.1). The adjacent report is not a substitute.
2. **No runtime observation** was made; no emulator or console was used; no binary was executed.
3. **No disassembly** was done in this pass. Import tables, relocations, call sites, and argument flow were not re-derived here; prior reports are not used for row verdicts.
4. **Counter-evidence to "NRR binding means registered":** NRR binding proves only that the applet's NRR lists the module hashes. It is compatible with registration, non-registration, or registration by a different component (for example the bound `webkit_wkc` wrapper). Static markers are compatible with many uses beyond callback registration.
5. **Counter-evidence to "LibAppletWeb is the web host":** `LibAppletWeb` has no NRR and no wkc markers (30,579-byte main); `LibAppletOff` binds all five core_0 modules and contains wkc markers. Names are not proof of role.
6. **Marker counting limit:** 23.6.0 mains are compressed ExeFS images; marker counts are lower and not directly comparable with the decompressed 23.0.0/23.5.0 NSOs (§3.1 notes).
7. **23.6.0 core_0 hashes** were derived by in-memory LZ4 decode of `BrowserDll_23.6.0/nro/netfront/core_0/Default/cfi_nocfi/*.nro.lz4`; they match the LibAppletOff NRR hashes. They are locally computed, not report-copied.
8. **Missing 23.0.0/23.5.0 `LibAppletOff`** and **23.0.1** remain inventory gaps (G8, G9).
9. **Authenticity and console attribution** remain NOT TESTED / UNKNOWN.
10. No vulnerability, crash, exploit primitive, privilege escalation, or jailbreak is claimed.

---

## 8. Deliverables

| File | Content |
|---|---|
| `PEER_WKC_REGISTRATION_COVERAGE_GAPS.md` | This report |
| `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_HOST_APPLET_INVENTORY_GAPS.tsv` | 12 applet-build rows with hashes, buildinfo, NRR binding, variant, markers, status, citations |
| `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_HOST_APPLET_ARTIFACTS_GAPS.tsv` | 52 artifact rows (42 verified local hash, 10 absent) |
| `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_REGISTRATION_COVERAGE_GAPS_SUMMARY.json` | Counts and coverage calculation |
| `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_REGISTRATION_COVERAGE_GAPS_RUN.log` | Script run output (exit 0) |
| `tools/peer_wkc_registration_coverage_gaps.py` | Read-only reproducible audit script (hashes artifacts, parses NRR/buildinfo, matches core_0/core_3, writes TSVs) |

Generated file identities: inventory TSV 11,580 B SHA-256 `9f5b7af0…c393`; artifacts TSV 11,209 B `faf270ab…e0`; summary JSON 329 B `eb95acf4…bd2`; script `78c9a59a…fc9f7`. (Full hashes recomputed by `sha256sum`; the short forms above are for traceability.)

---

## 9. Self-review checklist (against the original prompt)

| # | Requirement / scope item | Result | Evidence |
|---:|---|---|---|
| 1 | Use `PEER_WKC_HOST_APPLET_REGISTRATION.md` from Phase 3; absent input → stop branch, mark UNKNOWN, no substitution | **DONE** | §1.1 exact file absent in workspace and git `origin/main`; §1.2 adjacent file recorded only for disambiguation and explicitly not used; §5–§6 keep all applicable rows UNKNOWN |
| 2 | Rebuild the host-applet inventory | **DONE** | §3.1 (12 rows); inventory TSV; artifacts TSV (52 rows) |
| 3 | Mark every applet registered / not registered / not applicable / UNKNOWN with a cited source for each row | **DONE** | §3.1 status column + cited source column for all 12 rows; 0 registered, 0 not registered, 7 UNKNOWN, 5 NOT APPLICABLE |
| 4 | Highlight coverage gaps where registration was inferred rather than observed | **DONE** | §5.1 inference warning; §5.2 G0–G10; no row marked registered from static inference |
| 5 | Propose the least invasive evidence needed to close each gap | **DONE** | §5.2 "Least invasive evidence to close" for G0–G10, ordered document → static read-only → local extraction → benign project-owned fixture |
| 6 | Reconcile applet names, IDs and versions across sources; flag naming collisions | **DONE** | §4.1 reconciliation; §4.2 collisions C1–C7 (including C1 filename mismatch, C2 web-name cluster, C5 build-label reuse, C6 buildinfo reuse) |
| 7 | Finish with a coverage percentage that counts only directly evidenced rows | **DONE** | §6: 0/7 = 0.0%; only directly evidenced REGISTERED/NOT REGISTERED rows counted |
| 8 | Record artifact filename, build label, byte size and SHA-256 where available; separate identity levels | **DONE** | §3.1, artifacts TSV (size + SHA-256 + build), §1.3 identity-level table; absent artifacts marked ABSENT/NA |
| 9 | State the address convention for every address; do not mix conventions | **DONE** | §2: no ELF/NRO/NSO/instruction addresses cited; NRR header fields explicitly labeled as NRR file offsets; hashes/sizes clearly labeled |
| 10 | Cite report section, path, hash, instruction, test or log for every material claim | **DONE** | Every inventory row has source paths; §4 cites hashes/commits; TSV/json/log cited; no instruction-level claims made |
| 11 | Separate VERIFIED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | §1.3, §3, §5, §7 (limits and counter-evidence); §7 lists missing prerequisites |
| 12 | Do not claim a vulnerability/crash/exploit/privilege escalation/jailbreak without proof; no destructive console testing | **DONE** | Plain-language summary; §7 item 10; no console/emulator/runtime work performed |
| 13 | Create the exact required output file `PEER_WKC_REGISTRATION_COVERAGE_GAPS.md` and supporting tables/scripts/logs | **DONE** | This file at project root; §8 deliverables; script run log exit 0 |
| 14 | Plain-language summary and self-review at the end | **DONE** | Summary at top; this §9 at end |

**Honesty note:** I did not analyze any binary's code, did not disassemble, did not execute anything, and did not use the adjacent Phase 3 file as a substitute. All hashes, sizes, NRR bindings, and buildinfo values in this report were computed directly from the local artifact files by `tools/peer_wkc_registration_coverage_gaps.py` (exit 0 log included). The coverage percentage is 0.0% because the named Phase 3 input is absent and no registration outcome was directly observed; this is a coverage gap, not evidence that any applet fails to register.
