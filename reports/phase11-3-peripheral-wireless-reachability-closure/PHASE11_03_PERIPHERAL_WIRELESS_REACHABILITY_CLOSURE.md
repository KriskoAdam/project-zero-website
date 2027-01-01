# PHASE 11.3 — PERIPHERAL AND WIRELESS REACHABILITY CLOSURE

| Field | Value |
|---|---|
| Task | Phase 11 Task 11.3 — Peripheral and Wireless Reachability Closure |
| Target | Nintendo Switch HOS **23.6.0** (primary); 23.5.0 used for comparison only |
| Method | Static, read-only. No Nintendo binary was executed; no report-embedded script was run. Only our own Python analysis scripts under `E:\Mariko work\phase11_03_work\scripts\` were executed by us on this PC. |
| Date | 2026-12-31 |
| Workspace | `E:\Mariko work` (not a git repository; nothing committed this phase) |
| Prior phase | PHASE10_03 (peripheral/wireless input closure); standing verdict carried forward |
| Second pass | Independent recheck: **122 PASS / 0 FAIL** (`evidence\recheck_independent.txt`, 173 lines, 12,846 B, SHA-256 `4EA6F775BD2C2011079BCC0AB173CC35C6C212C9176FF9ECB0CC60639D8CFA2C`) |
| Second pass (addendum) | Composition-time recheck of every report-cited instruction not already covered above: **64 PASS / 0 FAIL** (`evidence\recheck_composition_live.txt`, 90 lines, 7,733 B, SHA-256 `0F1F3EB427719A141E8B34E7D4E418A806A4C5ACAC8CFDA6E2A1D9F5AE9DA360`; see section 7) |
| DeepSeek loop | **0 rounds ran** (see section 9) |

Status vocabulary used throughout: **VERIFIED** (re-derived this pass from the bytes, with evidence file + line citation), **INFERRED** (reasoned from verified facts, not directly observed), **PRIOR** (established in an earlier phase report, cited not re-derived), **UNKNOWN** (not established either way), **MISSING** (input or artifact absent), **NOT TESTED** (runtime condition never exercised), **REFUTED** (earlier candidate disproven — cited, never re-chased). A *candidate* is a labelled lead; the candidate label is separate from the status and is never a vulnerability claim.

---

## 0. EXECUTIVE VERDICT

**No proven vulnerability, exploit, privilege escalation, or jailbreak primitive was found in any of the five Phase 11.3 areas.** This is a static-analysis closure of *parser identification and reachability evidence*, not a runtime security proof.

- **A complete attacker-input → reachable-path → unsafe-op → security-consequence chain was NOT proven in any area** (see GLOBAL SELF-REVIEW).
- **No race claim is made anywhere**: peer_wkc has 0 PLT stubs and unmapped import-call edges, so threading/locking edges are UNKNOWN, and no caller/thread/locking/teardown evidence exists to support a race claim (rule: no race claim without that evidence).
- **Parser presence is NOT retail reachability** — applied in every area below.
- The Phase 8.3 **C1 over-read candidate is REFUTED** (PHASE8_03 report, lines 92–100: only the `w11 == 0` branch reaches the C1 call `0x62bd0`, and for the two live selector cases the end offset `x19+0x208` is within the checked `0x21c` bound). It is cited here, **never re-chased**; the mask word and selector arithmetic were nonetheless independently rechecked (section 7).
- **Runtime: NOT TESTED.** Everything below is static (file bytes + disassembly + symbol tables). No emulator, no console, no trace.
- **DeepSeek loop: 0 rounds ran.** All analysis was done by the own-AI Phases 1–5 path (inventory → scan → deep-read → cross-check → recheck).

### Area status summary

| # | Area (TASK) | Status | One-line reason |
|---|---|---|---|
| 1 | NFC/NFP parsers outside the refuted C1 path | **DONE** | Tag/URI dispatch, setter/notify helpers, copy helper and stub table identified and re-verified; C1 refutation re-confirmed at the byte level |
| 2 | USB HID report-descriptor parser identification | **PARTIAL** | Call chain, framed-buffer entry, bounded copy and 21-case jump table identified; a byte-level report-descriptor item walker was NOT identified (MISSING) |
| 3 | Bluetooth parser reachability | **PARTIAL** | btm/bluetooth censuses complete; 1 + 34 bounded byte-loops catalogued as candidates; retail caller chain NOT proven |
| 4 | LP2P kernel mapping | **PARTIAL** | Kernel region fully mapped/diffed and sm.kip1 fully parsed with all-zero service-name negatives + positive control; no kernel-side LP2P parser identified; lifecycle UNKNOWN |
| 5 | peer_wkc caller + threading model | **PARTIAL** | Symbol census, decodability, 2 tail-branch edges and applet string hits established; retail callers and threading/locking model NOT established |

---

## 1. PRESENCE VERIFICATION (done first, before any analysis claim)

| Input | Path | Present? | Notes |
|---|---|---|---|
| `switch/` folder (archive location) | `E:\Mariko work\switch\` | **YES** | Contains `switch.zip` (2,393,233,499 B) and `REPLY_TO_ASSESSMENT.md` (8,209 B). Re-checked 2026-12-31. |
| `switch/` folder (extracted tree) | `E:\Mariko work\phase9_01\switch\` | **YES** | 7 subfolders: `applets`, `fs2360`, `fws_2360`, `npdm_sweep`, `nv0019_out`, `pkg2_out`, `report_parts`. Source of artifacts 10, 13–16, 19–24 in section 2. |
| Archive copy at workspace root | `E:\Mariko work\switch.zip` | **NO (MISSING)** | `Test-Path` = False at final recheck (`recheck_independent.txt:27`). Honest note below. |
| Archive copy under `Switch\` | `E:\Mariko work\Switch\switch.zip` | **YES** | 2,393,233,499 B (`recheck_independent.txt:28`). |
| Prior report PHASE9_03 | `E:\Mariko work\PHASE9_03_NFC_LP2P_PEER_WKC_USB_HID_CLOSURE.md` | **YES** | 56,985 B, SHA-256 `52962ec65928d1e8493233c21e94854a4d7c3da81c0c06acea0afe39f3a0d0a1` (re-hash PASS, `recheck_independent.txt:18`). |
| Prior report PHASE10_03 | `E:\Mariko work\agent-pz\repo-website\reports\phase10-3-peripheral-wireless-input-closure\PHASE10_03_PERIPHERAL_WIRELESS_INPUT_CLOSURE.md` | **YES** | 46,388 B, SHA-256 `8877d3bc1fb558b4a119893e2c5466f6fb281254a404355403c06600760cf0ee` (re-hash PASS, `recheck_independent.txt:19`). |
| Prior report PHASE8_03 (C1 refutation anchor) | `E:\Mariko work\agent-pz\repo-website\reports\phase8-3-nfc-c1-allocation-consumer-closure\PHASE8_03_NFC_C1_ALLOCATION_AND_CONSUMER_CLOSURE.md` | **YES** | Cited at lines 53, 57, 91–100, 107–123, 145, 171, 190, 209–210 for the C1 facts. |
| peer_wkc symbol TSV | `E:\Mariko work\Nutasks\i-want-you-to-perform-a\NU4_EVIDENCE\23.6.0\core_3\cfi_nncfi\peer_wkc_symbols.tsv` | **YES** | 38,637 B; 877 lines = 1 header + 876 data rows (`recheck_independent.txt:119`). |

**switch.zip honest note (VERIFIED, two facts, do not conflate):** the artifact manifest (`evidence\artifact_manifest.json`, key `switch_zip`) recorded `E:\Mariko work\switch.zip` at **2,542,805,798 B** when it was first inventoried (full-file SHA not recomputed then — 2.5 GB). At final recheck that root path is **absent**, and `E:\Mariko work\Switch\switch.zip` is present at **2,393,233,499 B** — the user-confirmed **updated** version of the archive; the old-size version is no longer on disk. All 24 derived artifacts listed in section 2 were nonetheless hash-verified present and matching this pass (`recheck_independent.txt:2–26`, 24/24 PASS, `manifest entries=24 missing=0`), so the archive replacement does not weaken any finding in this report. The full SHA-256 of the 2,393,233,499 B archive remains **NOT COMPUTED** (honest gap; recorded as such).

---

## 2. ARTIFACT MANIFEST

All 24 artifacts were re-hashed fresh during the independent second pass: **24/24 size+SHA-256 match, 0 missing** (`evidence\recheck_independent.txt:2–26`; source of record `evidence\artifact_manifest.json`, `"mismatches": []`). Full SHA-256 (lower-case hex, as recorded):

### 2.1 Analysis inputs (hash-verified this pass)

| # | Role | Path | Size (B) | SHA-256 |
|---|---|---|---|---|
| 1 | nfc_flat | `E:\Mariko work\phase9_03_work\artifacts\nfc_main.textimage.bin` | 1,053,800 | `eaf4c3192da89afbf45a052faab72dc4b4391529361852042c7e9bd73e76690b` |
| 2 | ldn_flat | `E:\Mariko work\phase9_03_work\artifacts\ldn_main.textimage.bin` | 1,002,376 | `2f115bc0ce0c947a1907371016d112082ee2fc06b2fdfe737af855a76b535f0b` |
| 3 | usb_flat | `E:\Mariko work\phase9_03_work\artifacts\usb_main.textimage.bin` | 856,232 | `7dee1228ec00b1ccc0533995ba3f8ca6dfe20618946c32d0bfb71bac02b38df5` |
| 4 | hid_flat | `E:\Mariko work\phase9_03_work\artifacts\hid_main.textimage.bin` | 2,257,544 | `89a9e61eeb7abe614a4c4152386f219d609da4544b70e659b6e465446175f4e9` |
| 5 | btm_flat | `E:\Mariko work\phase11_03_work\extracted\btm.flat.bin` | 495,856 | `e3d88ca5a2108925eafa1902f7abf7557533e2d2e3f2f379f0eaaea95da2f534` |
| 6 | bt_flat | `E:\Mariko work\phase11_03_work\extracted\bluetooth.flat.bin` | 1,435,904 | `c649ee551c4a2588f72077b7415d5f3a8996e8389684a64406cc163facd56590` |
| 7 | st21nfcd_blob | `E:\Mariko work\phase11_03_work\extracted\nfc_sec1\ST21NFCD_01_05_6811.bin` | 199,548 | `989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c` |
| 8 | btm_main_nso | `E:\Mariko work\phase11_03_work\extracted\btm\main` | 252,988 | `2700127fbdd24526be8edb79130f1b0df5e4525731d6889c08531d8ad5b67a20` |
| 9 | bt_main_nso | `E:\Mariko work\phase11_03_work\extracted\bluetooth\main` | 900,008 | `9d7775dae8893cdb0b1e26e3c1709364fae6a56984292cbe4629451dfd814532` |
| 10 | kernel_region_2360 | `E:\Mariko work\phase9_01\switch\pkg2_out\kernel_region_2360.bin` | 585,728 | `c8441eff8a132fa7178d14b1ae28dc07031b87679c9f1e4b0a945dcb2b98e313` |
| 11 | peer_wkc_core3_nro | `E:\Mariko work\Nutasks\i-want-you-to-perform-a\NU4_EVIDENCE\23.6.0\core_3\cfi_nncfi\peer_wkc.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| 12 | webkit_wkc_nro | `E:\Mariko work\tools\webkit_wkc_23.6.0.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| 13 | systemweb_main_exefs | `E:\Mariko work\phase9_01\switch\applets\systemWeb_exefs\main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| 14 | systemweb_npdm | `E:\Mariko work\phase9_01\switch\applets\systemWeb_exefs\main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| 15 | openweb_main_exefs | `E:\Mariko work\phase9_01\switch\applets\openWeb_exefs\main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| 16 | openweb_npdm | `E:\Mariko work\phase9_01\switch\applets\openWeb_exefs\main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| 17 | prior_phase9_03_report | `E:\Mariko work\PHASE9_03_NFC_LP2P_PEER_WKC_USB_HID_CLOSURE.md` | 56,985 | `52962ec65928d1e8493233c21e94854a4d7c3da81c0c06acea0afe39f3a0d0a1` |
| 18 | prior_phase10_03_report | `E:\Mariko work\agent-pz\repo-website\reports\phase10-3-peripheral-wireless-input-closure\PHASE10_03_PERIPHERAL_WIRELESS_INPUT_CLOSURE.md` | 46,388 | `8877d3bc1fb558b4a119893e2c5466f6fb281254a404355403c06600760cf0ee` |
| 19 | nca_source_0100000000000020_nfc | `E:\Mariko work\phase9_01\switch\fws_2360\183166177cd0bf2a516c61a2e3293238.nca` | 852,992 | `183166177cd0bf2a516c61a2e32932389b332c447a7048fd25d868420c8f6f58` |
| 20 | nca_source_0100000000000018_ldn | `E:\Mariko work\phase9_01\switch\fws_2360\d8f51e62cff86186d9ab3a4f9c4921ad.nca` | 556,032 | `d8f51e62cff86186d9ab3a4f9c4921ad7cc4053eccabc17a1c974e12ee0835cb` |
| 21 | nca_source_0100000000000006_usb | `E:\Mariko work\phase9_01\switch\fws_2360\f58d34633f85c93ccf0eef4d28aa8038.nca` | 546,304 | `f58d34633f85c93ccf0eef4d28aa80382a2ad11f9b8d752a6d4881c41ff0dbe5` |
| 22 | nca_source_0100000000000013_hid | `E:\Mariko work\phase9_01\switch\fws_2360\268a19bf43f2973a4141bbbfb20460bf.nca` | 1,167,872 | `268a19bf43f2973a4141bbbfb20460bf2435de9ed1bba6ff36f138c424c5b867` |
| 23 | nca_source_010000000000002a_btm | `E:\Mariko work\phase9_01\switch\fws_2360\516d6d6ff620f24b839451015e3f278c.nca` | 259,584 | `516d6d6ff620f24b839451015e3f278c1a90e5352b4023407a195a3daded6872` |
| 24 | nca_source_010000000000000b_bluetooth | `E:\Mariko work\phase9_01\switch\fws_2360\744471ddf47fc51b06291043283adca4.nca` | 907,776 | `744471ddf47fc51b06291043283adca4669d6775fcb854f978a4252943e99af9` |

### 2.2 Comparison-only inputs (23.5.0) and full hashes computed this pass

| Role | Path | Size (B) | SHA-256 (full, computed this pass) |
|---|---|---|---|
| sm.kip1 23.6.0 (kip6) | `E:\Mariko work\agent-pz\fsdiff\kip6\sm.kip1` | 38,648 | `04A8DB85580CDAE7ACA2F858AD80AD8200FDE767CEB83C4BFEDFB4738404E369` |
| sm.kip1 23.5.0 (kip5) | `E:\Mariko work\agent-pz\fsdiff\kip5\sm.kip1` | 38,648 | `A3FEEF9FE1030F7EB3D5B0BDB0515B98D2EF7641882174290DC1D9734272076B` |
| kernel_region_2360 | `E:\Mariko work\phase9_01\switch\pkg2_out\kernel_region_2360.bin` | 585,728 | `C8441EFF8A132FA7178D14B1AE28DC07031B87679C9F1E4B0A945DCB2B98E313` |
| kernel_region_2350 | `E:\Mariko work\phase9_01\switch\pkg2_out\kernel_region_2350.bin` | 585,728 | `90C5473464AA4908CF4E6A8A43FF8202712B3BBA62FB0A9F04335681B688CA88` |

### 2.3 Flat-image build IDs and segment maps (`artifact_manifest.json` → `flat_builds`)

| Flat image | Build ID (20 bytes hex) | Segment map (seg, offset, size) | Size (B) |
|---|---|---|---|
| btm | `72fc67f6b4096661fdf4773527e84967b7d8a4` + `600000000000000000000000000` | text @0x0/378,788; ro @0x5d000/95,644; data @0x75000/16,624 | 495,856 |
| bluetooth | `064521c83399e09105d9a190688bf8b8c2c7f17c` + `000000000000000000000000000` | text @0x0/1,146,180; ro @0x118000/259,964; data @0x158000/26,880 | 1,435,904 |

### 2.4 Archive note

`switch_zip`: recorded path `E:\Mariko work\switch.zip`, recorded size 2,542,805,798 B, note "input archive; full-file SHA not recomputed this pass (2.5 GB); presence + size verified". See the honest update note in section 1 (archive now lives at `E:\Mariko work\Switch\switch.zip`, 2,393,233,499 B, updated version, full SHA NOT COMPUTED).

---

## 3. ADDRESS CONVENTIONS

Every address in this report belongs to exactly one of these conventions; mixing them is the most common way static reports go wrong, so it is stated up front and enforced in the recheck:

1. **Flat text images** (`nfc_main.textimage.bin`, `ldn_main.textimage.bin`, `usb_main.textimage.bin`, `hid_main.textimage.bin`, `btm.flat.bin`, `bluetooth.flat.bin`): addresses are **offsets into the flat file**, text starting at 0x0. For the two Bluetooth-family flats the segment map is given in section 2.3 (btm text = [0x0, 378,788), ro = 0x5d000, data = 0x75000; bluetooth text = [0x0, 1,146,180), ro = 0x118000, data = 0x158000). String addresses quoted from the ro/data segments (e.g. `0x5d29e ble_scan`) are flat-file offsets.
2. **peer_wkc.nro**: TSV/census addresses are **segment-relative**. The mapping used by `scripts\p11_area3_peerwkc.py` (lines 14, 39, 64) and re-verified byte-for-byte by `scripts\p11_fail_triage.py` section B is: **file offset = 0x1000 + segment address**. Example ground truth: segment 0xE07C decodes at file offset 0xF07C as `adrp x8, #0x108000` (`recheck_independent.txt:127–128`). NRO header first 8 bytes: `01 00 00 00 64 a0 01 00` (`recheck_independent.txt:118`).
3. **KIP1 modules** (sm.kip1 and the 7 modules in the area-4d negative scan): addresses are relative to the **decompressed section output** after KIP1 header parse + section decompression (`area4b_sm_kip1.txt` records "KIP1 at 0x0" and the header dump).
4. **kernel_region_2360.bin / kernel_region_2350.bin**: addresses are **raw file offsets** inside the 585,728-byte (0x8F000) region; the region head is `b #0x77000` (`area4_kernel_map.txt:6`).
5. **NCA files**: cited by SHA-256-derived filename only; no internal addresses quoted.

---

## 4. SCANNER METHODOLOGY + HOTSPOT INVENTORY

### 4.1 Detectors used (exact, reproducible)

| Detector | Definition | Where used |
|---|---|---|
| Full-text capstone decode | Every 4-byte word in the text region decoded with capstone ARM64 little-endian; instruction-slot counts and decodability percentages derived from this | all flat images + peer_wkc |
| bl/b reference census | Scan decoded stream for `bl`/`b` whose target equals a watched address; record site address + instruction text | TASK 2/3/5 call chains |
| adrp+add xref census | `adrp` sites landing on a given page, plus paired `add` immediates | NFC tag-string pages (TASK 1), btm 0x78000 page (TASK 3) |
| Raw pointer search | Scan data segment for 8-byte little-endian words equal to a target address | NFC pointer table (TASK 1) |
| String scan | Regex `[ -~]{5,}` over the whole image, then `KEY.search` against a keyword list (ble/bt/wkc/lp2p/ldn/nfc/usb/hid/service names) | TASK 1/3/4/5 |
| cmp census | Decoded instruction mnemonic `cmp` with operand matching `^[wx]\d+, #0x(1f|ff)$` (classic Bluetooth length bounds 31/255) | TASK 3 |
| Bounded byte-loop census | Backward-scan from `cmp wN, #0x1f/0xff` + conditional branch to find loops whose bound register is compared against a 0x1f/0xff constant; report loop range + bound operands; **no dedup** (overlapping ranges kept as separate candidates) | TASK 3 (area5_bt_tlv) |
| Kernel decodability map | Per 4 KiB block: `pct = ok*100//1024` (decodable words / 1024); classify ≥80 high, <20 low; merge ≥60 blocks into ranges | TASK 4 (143 blocks) |
| Positive control | Run the same keyword scan over a module known to contain hits (FS.kip1 sec1 → 80 hits, `area4c_sm_decomp.txt:263–268`) to prove the scanner works, so a 0-hit result is a true negative | TASK 4 |
| Negative-result record | Every all-zero scan written to its own evidence file with explicit "GRAND TOTALS" line (`area4d_negative.txt:20`) | TASK 4 |

### 4.2 Hotspot inventory (what the scans found, per module)

| Module | Text size | Insns | Keyword strings | cmp #0x1f | cmp #0xff | Bounded byte-loops (0x1f/0xff) | adrp hot pages |
|---|---|---|---|---|---|---|---|
| btm.flat.bin | 0x790F0 | 112,565 | 43 | 11 | 15 | **1** — loop 0x16C18..0x16C5C, bound `w8, #0xff` | page 0x78000 ×3 (0x1B398/0x1B3E8/0x1B430); page 0x5F000 ×0 |
| bluetooth.flat.bin | 0x15E900 | 320,593 | 47 | 55 | 316 | **34** — first 0xA0D0..0xA150 (bounds `w8/w9, #0xff`); 0x1f-bounded loops at 0x707BC, 0xC3550, 0xCD440, 0xCF070, 0xCF3B0, 0xCFA60, 0xCFB40, 0xCFC10 (+ others, full list `area5_bt_tlv.txt`) | page 0x5F000 ×0 |
| nfc_main.textimage.bin | 0xB6954 | 186,963 | (tag/URI/NFP keyword set) | n/a | n/a | n/a (pointer-table + xref method) | 0 adrp refs to pages 0xB7000/0xCF000 (`recheck_independent.txt:59–60`) |
| hid_main.textimage.bin | — | — | (HID keyword set) | n/a | n/a | framed-copy + 0x79 end-marker scan (TASK 2) | n/a |
| peer_wkc.nro | text [0x1000,0x1B000) file | 25,699/26,624 slots decode = **96.53%** | 745 interesting strings incl. build path | n/a | n/a | n/a (symbol/edge method) | n/a |
| kernel_region_2360.bin | 0x8F000 | 143 blocks: **142 ≥80% decodable, 1 range ≥60% = 0x0..0x8F000, 0 <20%** | 8 strings ≥8 chars (mostly noise + `Break() called.` / `Exception occurred.`) | n/a | n/a | n/a | n/a |
| sm.kip1 (both versions) | 38,648 B each | — | **74 strings, 0 keyword/cmd-id hits** (0x120/0x128/0x138 word hits = 0/0/0) | n/a | n/a | n/a | n/a |

Negative results are recorded as negatives: the area-4d service-name prefix scan (`ldn:`, `lp2p:`, `arp:`, `btm:`, `nifm:`, `wlan:`, bare `ldn`, `lp2p`) returned **all zeros across 7 KIP1s (sm, NCM, boot, ProcessMana, spl, Loader, FS) + kernel_region_2360** — `GRAND TOTALS: {'ldn:': 0, 'lp2p:': 0, 'arp:': 0, 'btm:': 0, 'nifm:': 0, 'wlan:': 0, 'ldn': 0, 'lp2p': 0}` (`area4d_negative.txt:20`). The FS.kip1 positive control (80 hits in sec1, `area4c_sm_decomp.txt:268`) proves the 0-hit results are true negatives, not scanner failure.

---

## 5. FIVE AREA FINDING SHEETS

### 5.0 Evidence-filename ↔ task-area mapping

The evidence files were produced by area-numbered scripts whose numbering does not match the task numbering (the script author used a different area order). The mapping is explicit and fixed; original filenames are kept so the hash chain in `evidence_hashes.txt` stays valid:

| Task (this report) | Evidence files |
|---|---|
| TASK-1 NFC/NFP | `area1_nfc_scan.txt`, `area1_nfc_detail.txt`, `area1_nfc_uri.txt`, `area1_nfc_uritbl.txt`, `area1_nfc_disp.txt`, `area1_nfc_final.txt` |
| TASK-2 USB HID | `area2_hid_top.txt`, `area2_hid_chain.txt`, `area2_hid_dispatch.txt`, `area2_hid_provenance.txt` |
| TASK-3 Bluetooth | `area5_bt_scan.txt`, `area5_bt_table_consumers.txt`, `area5_bt_tlv.txt` |
| TASK-4 LP2P kernel | `area4_kernel_map.txt`, `area4b_sm_kip1.txt`, `area4c_sm_decomp.txt`, `area4c_sm_detail.txt`, `area4d_negative.txt` |
| TASK-5 peer_wkc | `area3_peerwkc_census.txt`, `area3_peerwkc_callers.json`, `area3_applet_scan.txt`, `area3_applet_wkc_strings.txt` |
| Manifest | `artifact_manifest.json` |

---

### 5.1 TASK-1 — NFC/NFP parsers outside the refuted C1 path — status: **DONE**

**Goal.** Identify NFC/NFP parser entry points and dispatch structure in `nfc_main.textimage.bin` that are reachable *outside* the C1 path, without re-chasing the REFUTED C1 over-read candidate.

**Inputs.** Artifact 1 (`nfc_main.textimage.bin`, 1,053,800 B, hash section 2.1); C1 refutation anchor PHASE8_03 lines 91–100 (PRIOR).

**Method.** Full-text capstone decode (186,963 instruction slots in text [0, 0xB6954) — `area1_nfc_detail.txt:1`, re-verified `recheck_independent.txt:58`); adrp+add xref census; raw pointer search into the data segment; bl-xref census of setter/notify/copy helpers; stub-table extent scan; byte-level re-verification of the C1 mask word and selector arithmetic.

**Findings.**

1. **Tag-string pointer table (VERIFIED).** Five tag-string pointer slots in the data segment, all re-verified byte-by-byte (`recheck_independent.txt:46–54`): `0x1011D0 → 0x000B747F 'data:/nfp_backup.dat'`, `0x1011D8 → 0x000B7458 'data:/nfc_terminal_id.dat'`, `0x1011E0 → 0x000B747F`, `0x1011E8 → 0x000B7458`, `0x1012F8 → 0x000B7773 'urn:epc:tag:'`. Two further table slots `0x1011F0 → 0x000CF1E1` and `0x1011F8 → 0x000CF1E8` point at **binary data, not strings** (triage ground truth, `scripts\p11_fail_triage.py` section A; `recheck_independent.txt:51–52,56–57`). Source: `area1_nfc_detail.txt:12–15` (raw pointer search: 0x0B7458 ×2 at 0x1011D8/0x1011E8, 0x0B747F ×2 at 0x1011D0/0x1011E0, 0x0B7773 ×1 at 0x1012F8).
2. **Six stored-pointer slots (VERIFIED).** `area1_nfc_uritbl.txt:1–8`: `0x1001A8→0x1011D8`, `0x1001C8→0x1011E0`, `0x1001D0→0x1011D0`, `0x1003C0→0x1011F0`, `0x1003D8→0x1011F8`, `0x1003E8→0x101200` — 6/6 re-verified (`recheck_independent.txt:55`). These are *distinct claims* from the 5 tag-string pointers; both were re-verified and both hold.
3. **No direct code references to the string pages (VERIFIED negative).** 0 adrp sites land on pages 0xB7000/0xCF000 (`recheck_independent.txt:59–60`); the strings are reached only through the pointer tables above. This is a clean negative result, recorded as such.
4. **Dispatch gate on a tag-type byte (VERIFIED).** The pattern `ldrb w8, [x20, #0x38]` / `cmp w8, #1` / `b.ne` gates parser selection at 0x51098–0x510A0 and 0x51108–0x51110 (`area1_nfc_uri.txt:189–191,217–219`) and at 0x504A4–0x504AC (`area1_nfc_disp.txt:12–14`). The `tag-type == 1` branch calls the tag setters (`bl #0x45CAC` / `#0x45D5C` / `#0x45BFC`), the other branch calls the generic builders (`bl #0x50CFC` / `#0x50F00`). Setter targets decode as claimed (`recheck_independent.txt:34–35`: 0x45CAC = `stp x29, x30, [sp, #-0x20]!`, 0x50CFC = `stp x29, x30, [sp, #-0x30]!`).
5. **Helper census (VERIFIED).** `area1_nfc_final.txt:183–190`: gate helper 0x038A70 has 10 direct refs; setter 0x045CAC (0x228→obj+0x8F8) 1 ref @0x504B8; setter 0x045D04 (0x128→obj+0xF5C) 1 ref @0x5103C; setter 0x045D5C (0x228→obj+0x1084) 1 ref @0x510AC; notify helper 0x045ED8 9 refs; builder+poll 0x050CFC 1 ref @0x504C8; **copy helper 0x0B33B0 has 158 direct refs** (the workhorse copy routine); poll stub 0x0A0810 1 ref @0x50D7C. Census method (ground truth `scripts\p11_area1c_nfc.py:56`): a "direct ref" is a decoded `bl` **or** `b` targeting the helper — bl+b combined. The composition addendum re-ran the full-text census and every claimed set matches exactly, including 0x038A70 = 10 (9 `bl` + 1 `b` tail branch @0x45B0C — a bl-only recount sees 9 and is the wrong method) and 0x0B33B0 = 158 bl+b (`recheck_composition_live.txt:36–48`). Note the copy-helper entry itself decodes as `b #0xB4100` (`recheck_composition_live.txt:32`) — a tail-branch trampoline, recorded as observed.
6. **Stub table (VERIFIED, corrected at composition time).** `area1_nfc_final.txt:192–194`: 7 stub slots at 16-byte stride from 0x0A0810, last at 0x0A0870; the evidence sampled only entry 0's target, which decodes as `b #0xA0E30` (`recheck_independent.txt:40`). The composition addendum re-walked the table with the original method (`scripts\p11_area1c_nfc.py:61–80`: stride 16, a slot counts only if it decodes to `b #0x…`, stop at first non-`b`; TEXT_END 0xB6954 per `:15`) and live-decoded **all 7 targets — they are 7 distinct bodies**, not one (`recheck_composition_live.txt:50–58`): 0x0A0810→0x0A0E30, 0x0A0820→0x0A0EA0, 0x0A0830→0x0A0F10, 0x0A0840→0x0A0F80, 0x0A0850→0x0A1000, 0x0A0860→0x0A1080, 0x0A0870→0x0A1100. (An earlier draft of this sheet read the single sampled entry as "all forwarding `b #0x0A0E30`"; that over-interpretation is corrected here — the count/extent claims were always right, the fan-out was not.) The body at 0x0A0E30 (27 instructions, `ret` @0x0A0E98; the evidence section header records a 120-insn scan window) is disassembled in `area1_nfc_final.txt:1–28`: it resolves a vtable-style object via `bl #0xAB310` @0x0A0E50, then makes two vtable indirect calls — `ldr x8,[x0]` / `ldr x8,[x8,#0xD0]` / `blr x8` @0x0A0E60–0x0A0E68 and `ldr x9,[x8]` / `ldr x9,[x9,#8]` / `blr x9` @0x0A0E74–0x0A0E84, re-decoded instruction-by-instruction (`recheck_composition_live.txt:60–69`). The other bodies inside the evidence window have the same wrapper shape with different vtable slots (evidence-text level, not live re-decoded): 0x0A0EA0 → slot `#0xE8` (`area1_nfc_final.txt:30–56`, slot word @`:43`), 0x0A0F10 → `#0xF0` (`:58–84`, @`:71`), 0x0A0F80 → `#0x120` (`:86–116`, @`:100`); 0x0A1000 is only partially visible (`:118–129`, window ends mid-function) and 0x0A1080 / 0x0A1100 were not disassembled this pass — their slots are UNKNOWN (open question, section 10). **The vtable targets behind all of those indirect calls were NOT resolved this pass** (honest gap → section 10).
7. **C1 refutation re-confirmed at byte level (PRIOR + recheck).** The C1 over-read is **REFUTED** per PHASE8_03:92–100 (only the `w11 == 0` branch reaches call `0x62BD0`; live selector cases `w26 = -0x7A` and `-0x7F` end at `x19+0x208`, within the `0x21C` bound checked by 0x5D1A0). Independently rechecked this pass: raw word @0x5CAAC == `0x927E1684` (`recheck_independent.txt:41`), which decodes as `and x4, x20, #0xFC` (`:42`); selector arithmetic −0x7A → x20=0x22C, x4=0x2C and −0x7F → x20=0x240, x4=0x40, both ending `x19+0x208 ≤ 0x21C` (`:44–45`). **Not re-chased further** — cited and closed.

**Negative results.** 0 adrp refs to string pages (item 3); C1 candidate REFUTED (item 7).

**Verdict.** **DONE** — parser identification outside C1 is complete: tag/URI dispatch gate, three setters + one builder+poll path, notify helper, 158-ref copy helper, and the 7-entry stub table are all identified, cited and re-verified. What is *not* claimed: retail reachability of any specific parser from an attacker-controlled tag (no input→path chain — see GLOBAL SELF-REVIEW), and the unresolved vtable targets of item 6.

---

### 5.2 TASK-2 — USB HID report-descriptor parser identification — status: **PARTIAL**

**Goal.** Identify the USB HID report-descriptor parser in `hid_main.textimage.bin` and its call chain, or prove absence.

**Inputs.** Artifact 4 (`hid_main.textimage.bin`, 2,257,544 B, hash section 2.1); config parser 0x40690 (PRIOR, PHASE9_03).

**Method.** bl/b reference census over the full text; framed-buffer entry disassembly; store-scanner census over struct offsets +0x290/+0x2C8/+0x4C8; jump-table byte decode; memset-helper size grading.

**Findings.**

1. **Call chain (VERIFIED, all edges re-checked `recheck_independent.txt:64–79`).**
   - `0x1344D0 ← 0x1342A4` — a **tail branch** (`b #0x1344D0`, `area2_hid_chain.txt:6`; recheck `:73`).
   - `0x1381B0 ← {0x134508, 0x135638, 0x1714E4}` — all three are `bl` calls (`area2_hid_chain.txt:42,53`; recheck `:65,74–76`). 0x1381B0 is the **bounded-copy helper** (`sub sp, sp, #0x30`, recheck `:83`).
   - `0x135750 ← 0x1345C0` (`bl`; recheck `:66,77`); entry decodes `cmp x2, #8` (recheck `:84–85`).
   - `0x1355F0 ← 0x137834` (`bl`; recheck `:67,78`) — the **framed-buffer entry** (item 2).
   - `0x135C10 ← 0x1345F0` (`bl`; recheck `:68,79`).
   - `0x196D30 ← 9 refs` {0xBA60, 0xBB7F4, 0x134584, 0x134608, 0x1356C0, 0x1356F8, 0x1526AC, 0x1715B0, 0x1715F8} (recheck `:69,72`); entry decodes `cmp x0, x1` (recheck `:88–89`) — a compare/memcmp-style helper.
   - **Negative:** functions `0x133730` and `0x134220` have **0 callers** inside the image (recheck `:70–71`) — dead code or reached only via unresolved indirect calls; recorded as negative, not as proof of absence.
2. **Framed-buffer entry 0x1355F0 (VERIFIED).** Prologue `sub sp, sp, #0x50` @0x1355F0 (recheck `:92`); loads current fill offset `ldr x24, [x0, #0x4C8]` @0x135608 (recheck `:94`); buffer base `add x23, x0, #0x2C8` @0x135610 (recheck `:95`); **capacity cap `mov w8, #0x200` @0x135614** (`area2_hid_dispatch.txt:44`, `area2_hid_chain.txt:120`); free-space math `add x3, x22, #0x290` / `sub x2, x8, x24` @0x13562C–0x135630 (recheck `:96–97`); then `bl #0x1381B0` (bounded copy) @0x135638. After the copy, an end-marker scan compares each byte against **0x79** (`cmp w10, #0x79` @0x135684, `area2_hid_dispatch.txt:72`) and updates the fill offset with `str x8, [x22, #0x4C8]` @0x135668 and `str x10, [x22, #0x4C8]` @0x135694 (`area2_hid_dispatch.txt:65,76`).
3. **Store census corrected (VERIFIED; scanner bug found and fixed).** The first-pass scan reported "0 stores" to these offsets — a **confirmed scanner bug** (`scripts\p11_area2_chain.py` lines 67–71 matched `pat.match(str(i))` against capstone's `'<CsInsn 0x...>'` string prefix, so it could never match). Corrected scan: **22 stores at +0x290, 33 at +0x2C8, 20 at +0x4C8** (`recheck_independent.txt:107–110`), including `str x8, [x22, #0x4C8]` @0x135668 and `str x10, [x22, #0x4C8]` @0x135694 inside the framed entry (the 0x4C8 preview list truncates at 12 sites — see GLOBAL SELF-REVIEW exceptions; 0x135668 was additionally re-decoded live in the bug demo, `recheck_independent.txt:106`). **No security conclusion changes** — the bug affected only the census tooling, and the corrected numbers strengthen (not weaken) the bounded-copy story.
4. **Dispatch jump table (VERIFIED).** Handler 0x1377D4 (`stp x29, x30, [sp, #0x110]`, recheck `:90–91`) reads a case byte (`ldr w8, [x0, #4]`), guards it (`cmp w8, #0x14` / `b.hi #0x1378B4`, `area2_hid_chain.txt:71–72`; recheck `:103`), then dispatches through a **21-case byte table @0x1B752F**: `adr x9, #0x1B752F` / `adr x10, #0x137814` / `ldrb w11, [x9, x8]` / `add x10, x10, x11, lsl #2` / `br x10` @0x1377F8–0x137810 (`area2_hid_chain.txt:74–80`; recheck `:98–102`). Table bytes: `00 20 22 00 28 00 28 24 00 28 00 28 00 00 28 00 00 28 00 00 00` — all 21 match the evidence map (`recheck_independent.txt:104–105`). Cases route to memset (`bl #0x196EA0` with size 0x102), to the framed entry (`bl #0x1355F0` @0x137834), to counter increments (`ldr w8, [x19, #0x450]`), or to the fail path.
5. **Size-graded memset helper (VERIFIED).** 0x196EA0 grades its size argument with `cmp x2, #3` / `#7` / `#9` (`recheck_independent.txt:111–114`) — small-size specialisation, consistent with a fixed-shape record clearer.
6. **Report-descriptor item walker: MISSING.** No byte-level report-descriptor item walker (the HID descriptor "short item / long item / global-local" parser structure) was identified anywhere in the hid text this pass. The 0x79 scan (item 2) is an **end-marker byte scan on a framed buffer**, not a descriptor item parser. The config parser at 0x40690 is PRIOR (PHASE9_03), not re-derived here. **This absence is a search result, not a proof of absence** — the descriptor may be parsed in usb_main (artifact 3) or via a data-driven table; both are open questions (section 10).

**Negative results.** 0 callers at 0x133730/0x134220 (item 1); first-pass "0 stores" was a tooling bug, corrected (item 3).

**Verdict.** **PARTIAL** — the call chain, framed-buffer entry with 0x200 capacity cap, bounded copy helper, end-marker scan, 21-case dispatch table and size-graded memset are all identified and re-verified; the report-descriptor *item* parser itself was not identified (MISSING), so descriptor-walker reachability stays open.

---

### 5.3 TASK-3 — Bluetooth parser reachability — status: **PARTIAL**

**Goal.** Determine whether Bluetooth parse loops in `btm` / `bluetooth` are reachable from retail (controller/stack) input, i.e. tie candidate parser loops to a caller chain.

**Inputs.** Artifacts 5–6 (`btm.flat.bin` 495,856 B; `bluetooth.flat.bin` 1,435,904 B) and 8–9 (the two NSO `main` modules), build IDs + segment maps in section 2.3.

**Method.** Full-text decode + keyword-string census + cmp census (#0x1f/#0xff) + bounded byte-loop census (no dedup) + adrp page census (`area5_bt_scan.txt`, `area5_bt_table_consumers.txt`, `area5_bt_tlv.txt`; all censuses re-verified `recheck_independent.txt:135–158`).

**Findings.**

1. **btm census (VERIFIED).** 112,565 instruction slots; 43 keyword-matching strings including `ble_scan` @0x5D29E, `bluetooth_crash` @0x5D2BA, `ble_device_count` @0x5D2CA, `connection_failed` @0x5D2FA, `gamepad_pairing` @0x5D31E, `bluetooth_mode` @0x5D607, `auto_pairing_device_name0..11` @0x5EECC.., `Connected Device Condition Event` @0x5F016 (`area5_bt_scan.txt:3–28`); cmp #0x1f ×11, cmp #0xff ×15; **exactly 1 bounded byte-loop**: 0x16C18..0x16C5C with bound `w8, #0xff` (`area5_bt_tlv.txt:1–2`; recheck `:140–141`); 3 adrp sites land on page 0x78000 (0x1B398/0x1B3E8/0x1B430 — recheck `:142`), 0 on page 0x5F000 (recheck `:143`).
2. **bluetooth census (VERIFIED).** 320,593 instruction slots; 47 keyword strings; cmp #0x1f ×55, cmp #0xff ×316; **34 bounded byte-loops**, first at 0xA0D0..0xA150 (bounds `w8/w9, #0xff`) (`area5_bt_tlv.txt:4–5`; recheck `:149`); the 0x1f-bounded loops sit at 0x707BC, 0xC3550, 0xCD440, 0xCF070, 0xCF3B0, 0xCFA60, 0xCFB40, 0xCFC10 among others (full list `area5_bt_tlv.txt:20–31`; presence re-checked `recheck_independent.txt:150–157`); 0 adrp sites on page 0x5F000 (recheck `:158`).
3. **Interpretation (INFERRED, labelled).** The 0x1f (31) and 0xff (255) bounds are classic Bluetooth length/field limits (e.g. BD_ADDR-adjacent lengths, extended-inquiry response sizes), so these loops are **candidates** for TLV/length-bounded record parsers. Candidate label only — none is proven to consume attacker-controlled bytes, and "bounded loop present" is not "parser reachable".
4. **Retail chain NOT proven (UNKNOWN).** No caller/thread evidence was gathered that ties a retail input source (controller event, pairing UI, stack message) to any of the 35 loops. The keyword strings show the *topics* the modules handle (pairing, connection, crash recovery); they do not establish a reachability path. This is the explicit reason the area is PARTIAL, not DONE.

**Negative results.** 0 adrp refs to page 0x5F000 in both modules (recheck `:143,158`).

**Verdict.** **PARTIAL** — censuses are complete and re-verified and the candidate loop inventory is exact; the reachability half of the task (retail caller chain) is NOT proven.

---

### 5.4 TASK-4 — LP2P kernel mapping — status: **PARTIAL**

**Goal.** Map the kernel region for LP2P-related code, and determine whether any LP2P/LDN/service-name parsing exists kernel-side (sm.kip1 + 7 KIP1s + kernel region).

**Inputs.** Artifacts 10 + comparison 2350 region (section 2.2); sm.kip1 both versions (section 2.2); 7 KIP1s decompressed in-place by the scan scripts.

**Method.** Per-4KiB-block capstone decodability map; 2360-vs-2350 byte diff; KIP1 header parse + section decompress + string/keyword/cmd-id-word scan; exact service-name prefix scan with positive control.

**Findings.**

1. **Kernel region map (VERIFIED).** kernel_region_2360.bin = 585,728 B = 0x8F000; head instruction `b #0x77000` (`area4_kernel_map.txt:6`); **143 blocks total: 142 ≥80% decodable, 0 blocks <20%, and the ≥60% blocks form 1 range 0x0..0x8F000** (`area4_kernel_map.txt:24–27`; recheck `:169–171`). Entry point 0x60000 disassembled cleanly (`area4_kernel_map.txt:29–33`: `mov x19, x0` / `add x0, x0, #0x60` / `bl #0x39B60`...). The region is therefore *mapped and decodable* — a foundation, not yet a parser inventory.
2. **2360-vs-2350 diff (VERIFIED).** 173 merged byte-diff ranges, **433,532 differing bytes of 0x8F000** (`area4_kernel_map.txt:69–71`); diff sites cluster at small offsets (0xA04.., 0x1CD8.., 0x2F24.., 0x4048.. etc.). Comparison-only use, as required.
3. **sm.kip1 parse (VERIFIED, both versions).** KIP1 header at 0x0, magic `KIP1sm` (`area4b_sm_kip1.txt:5,8`; recheck `:163,166`); 38,648 B each, versions differ (`identical: False`, `area4b_sm_kip1.txt:4`); **74 strings ≥5 chars, 0 keyword hits, and 0 hits for command-id words 0x120/0x128/0x138** in both (`area4b_sm_kip1.txt:10–11,87–90`). The string dump is dominated by C++ runtime/typeinfo fragments (`_ArchDat`, `LookupGl`, `obalManu`, `alFuncti`, `onPointe`... — `area4b_sm_kip1.txt:43–82`), i.e. sm.kip1 carries no visible LP2P/LDN service-name surface.
4. **sm.kip1 version diff detail (VERIFIED).** rodata 2360-vs-2350 diff = **19 bytes at 0x2BD8..0x2BEB**, sitting right after a `GNU\0` marker — a build-hash-style field, not code (`area4c_sm_detail.txt:41–46`); **sec0 diff 0/45,328 and sec2 diff 0/28,480** (`area4c_sm_detail.txt:119–120`). Conclusion: the two sm.kip1 versions are functionally identical for our purposes; the only delta is a build identifier.
5. **Service-name negative scan (VERIFIED negative + positive control).** Exact prefix scan for `ldn:`, `lp2p:`, `arp:`, `btm:`, `nifm:`, `wlan:`, bare `ldn`, `lp2p` across **7 KIP1s (sm, NCM, boot, ProcessMana, spl, Loader, FS) + kernel_region_2360: GRAND TOTALS all zero** (`area4d_negative.txt:1–20`). Positive control: the same scanner over FS.kip1 sec1 returns **80 keyword hits** (e.g. `bufferPool`, `AllocateFetchBuffer`, `CmifProxy...IFileS` — `area4c_sm_decomp.txt:263–274`), proving the 0-hit results are true negatives, not a broken scanner. sm.kip1 itself shows 46 keyword hits only in the *generic* decomp sweep (`area4c_sm_decomp.txt:262`) — none service-name related.
6. **Kernel HIPC/LP2P hunt (VERIFIED negative-ish).** Only 8 strings ≥8 chars in the kernel region, mostly decode noise plus `Break() called.` / `Exception occurred.` (`area4_kernel_map.txt:56–64`); command-id word 0x120 occurs ×2 (0x78700, 0x78880), 0x128 ×0, 0x138 ×2 (0x4CCF, 0x78B89) (`area4_kernel_map.txt:65–67`) — isolated words, no structure identified. **Kernel module lifecycle (load/unload/restart) is UNKNOWN** — no lifecycle mapping was attempted beyond the decodability map.

**Verdict.** **PARTIAL** — the kernel region is mapped, decodable, diffed and entry-disassembled; sm.kip1 is fully parsed with a proven-true negative on service names; but **no kernel-side LP2P parser was identified** and the lifecycle model is UNKNOWN. A negative map is a result, not a closure of reachability.

---

### 5.5 TASK-5 — peer_wkc caller + threading model — status: **PARTIAL**

**Goal.** Establish who calls into the watched peer_wkc functions and what the threading/locking model looks like, from the NRO + symbol TSV + applet string evidence.

**Inputs.** Artifact 11 (`peer_wkc.nro`, 798,720 B) + `peer_wkc_symbols.tsv` (877 lines); artifacts 13–16 (applet mains + npdms); artifact 12 (webkit_wkc NRO, census context only).

**Method.** TSV parse + classification recount; segment-relative disassembly (file offset = 0x1000 + segment address, section 3.2); internal bl/b edge census; PLT-stub detection; interesting-string census; applet main string scans.

**Findings.**

1. **Symbol census (VERIFIED with one explained discrepancy).** TSV: 701 defined / 173 imports / 1 other (`area3_peerwkc_census.txt:3`). An address-based recount says 702 "defined" — the difference is **exactly one symbol: `gNXLog` @0xC25A8, type=1 section=26**, which the census classifies as 'other' (type≠2) while the address-based recount classifies it as defined (addr≠0). Both counts are right under their own rule; the discrepancy is fully explained (`recheck_independent.txt:120–121`). NRO first 8 bytes `01 00 00 00 64 a0 01 00` (recheck `:118`).
2. **Decodability (VERIFIED).** Text region [0x1000, 0x1B000) file: **25,699 of 26,624 slots decode = 96.53%**, above the 95% bar (`area3_peerwkc_census.txt:5`; recheck `:131–132`).
3. **PLT stubs: 0 (VERIFIED negative).** `plt_stubs: {}` (`area3_peerwkc_callers.json:2`); "functions calling PLT stubs: 0 (total stub-call edges 0)" (`area3_peerwkc_census.txt:13–14`). Consequence: **import call edges are unmapped**, so which functions call the 173 imports (including any mutex/thread imports) is UNKNOWN. This is why no threading claim can be made.
4. **Watched-function caller edges (VERIFIED, with honest wording).** `wkcPasteboardClearPeer` (TSV 0xE07C, size 0x18 — recheck `:122`) has **1 caller edge: 0xE074 inside `wkcOsslRandFileWritePeer`**, and that edge decodes as a **B-family tail branch `b #0xE07C`** (not `bl` — recheck `:125`); `wkcLightCondInitializePeer` (TSV 0x140A4, size 0x90 — recheck `:123`) has **1 caller edge: 0x14128, also a B-family tail branch `b #0x140A4`** (recheck `:126`), and 0x14128 lies *inside the function's own range* — i.e. a self/re-entrant tail edge, recorded exactly as observed without inventing intent. Entry disassembly (ground truth, recheck `:127–130`; both stub bodies live-redecoded at report composition by `scripts\p11_stub_check.py` and re-recorded in `evidence\recheck_composition_live.txt`): 0xE07C = `adrp x8, #0x108000` followed by `str w0, [x8, #0x740]` @0xE080 (a global-store stub shape; also `area3_peerwkc_census.txt:99–100`); 0x140A4 = `mov w0, #7` with `ret` immediately after at 0x140A8 (word `d65f03c0`) — a constant-return stub shape. Both watched functions are **thin stubs**, not parsers.
5. **Build provenance string (VERIFIED).** `F:\BrowserEngineRelease\Source\applications\cruiser_sample\build\NX64\Release\peer_wkc.nrs` (`area3_peerwkc_census.txt:17`) — the NRO was built from the cruiser_sample BrowserEngine tree.
6. **Threading vocabulary present, structure absent (VERIFIED strings / UNKNOWN structure).** The interesting-string census (745 strings) contains the full mutex vocabulary — `wkcLightMutexInitializePeer`, `wkcLightMutexFinalizePeer`, `wkcLightMutexLockPeer`, `wkcLightMutexUnlockPeer`, `TracksMutex.isLockedByCurrent`, `Mutex().iD`, `Connection reset by peer;` (`area3_peerwkc_census.txt:18–28`) — but with 0 PLT stubs and unmapped import edges, **the locking model (who locks what, on which thread) is NOT established**. Applet-side corroboration: systemWeb main contains `wkcAudio` @5,491,967; openWeb main contains `wkcAudio` @5,475,146 and `WKCWebKit` @5,472,467 (`area3_applet_scan.txt`); the raw string `asteboard` (pasteboard fragment) has **0 hits in both applet mains** (`area3_applet_wkc_strings.txt:64,130`), while wkc/mutex/peer strings are abundant (`peer_wkcu` @0x5479B0, `peer_wkc.` @0x550DE4, `webkit_wkc.` @0x552196, `getpeername()` @0x5597A0/0x556B58, `oss_wkc`, `Remote peer r3`, etc. — `area3_applet_wkc_strings.txt:35–63,120–129`).
7. **Retail callers NOT established (UNKNOWN).** The only two internal edges found are the stub-shaped tail branches of item 4. No external (other-module) caller of peer_wkc was identified this pass; the applet string hits show the *vocabulary* is shared, not a call path.

**Verdict.** **PARTIAL** — census, decodability, edge inventory, stub shapes and applet string evidence are all established and re-verified; the retail caller chain and the threading/locking model remain UNKNOWN, so no race or lifecycle claim is made anywhere in this area.

---

## 6. DEEP-READ EVIDENCE INDEX

Every instruction-level claim of section 5 is indexed here: address → decoded instruction/fact → evidence file:line → independent recheck. Shorthand: **RC** = `evidence\recheck_independent.txt` (main independent recheck, 122 PASS / 0 FAIL, produced by `scripts\p11_recheck_final.py`); **RCL** = `evidence\recheck_composition_live.txt` (composition-time addendum, 64 PASS / 0 FAIL; line numbers cite the shipped 90-line file, SHA-256 `0F1F3EB4…`). Evidence files live in `E:\Mariko work\phase11_03_work\evidence\`; sizes + full hashes in section 8. Address conventions per section 3 (flat images = file offsets, text @0x0; peer_wkc = segment address, file offset = 0x1000 + segment). Tier markers: **(L)** = instruction live-re-decoded from the bytes by RC/RCL; **(T)** = verified at evidence-text level (evidence-file line citation), not live-re-decoded — the tier gap is stated, not hidden.

### 6.1 TASK-1 — NFC/NFP (`nfc_main.textimage.bin`, flat offsets)

| # | Address / fact | Instruction or claim | Evidence | Recheck |
|---|---|---|---|---|
| 1 | 0x51098–0x510A0 | gate 1 (L): `ldrb w8,[x20,#0x38]` / `cmp w8,#1` / `b.ne #0x510b4` | uri.txt:189–191 | RCL:6–8 |
| 2 | 0x51108–0x51110 | gate 2 (L): same triple, `b.ne #0x51124` | uri.txt:217–219 | RCL:9–11 |
| 3 | 0x504A4–0x504AC | gate 3 (L): same triple, `b.ne #0x504c0` | disp.txt:12–14 | RCL:12–14 |
| 4 | 0x504B8 | (L) `bl #0x45cac` — setter 0x228→obj+0x8F8 | disp.txt:12–17 | RCL:15 |
| 5 | 0x504C8 | (L) `bl #0x50cfc` — builder+poll 0x218 | disp.txt:12–17 | RCL:16 |
| 6 | 0x5103C | (L) `bl #0x45d04` — setter 0x128→obj+0xF5C | uri.txt:165–166; disp.txt:60,75; final.txt:185 | RCL:17 |
| 7 | 0x510AC | (L) `bl #0x45d5c` — setter 0x228→obj+0x1084 | uri.txt:194 | RCL:18 |
| 8 | 0x510BC | (L) `bl #0x50f00` — generic-builder branch | uri.txt:198 | RCL:19 |
| 9 | 0x5111C | (L) `bl #0x45bfc` — third setter call | uri.txt:222 | RCL:20 |
| 10 | 0x50D7C | (L) `bl #0xa0810` — poll-stub ref | final.txt:189; detail.txt:659 | RCL:21 |
| 11 | helper entries | (L) first-insn decodes: 0x38A70/0x45CAC/0x45D04/0x45D5C/0x45BFC/0x45ED8/0x50CFC/0x50F00 = `stp x29,x30,…` prologues; 0xB33B0 = `b #0xB4100` trampoline; 0xA0810 = `b #0xA0E30`; 0xA0E30 = `sub sp,sp,#0x30` | final.txt:183–190 | RCL:24–34 (trampoline :32) |
| 12 | bl+b census | (L) 0x38A70=10 (9 `bl` + 1 `b` @0x45B0C), 0x45CAC=1, 0x45D04=1, 0x45D5C=1, 0x45ED8=9, 0x50CFC=1, 0xA0810=1, 0xB33B0=158 bl+b (bl-only recount = 151, wrong method) | final.txt:183–190 | RCL:36–48; method `p11_area1c_nfc.py:56` |
| 13 | stub table | (L) 7 slots, 16-byte stride, 0xA0810..0xA0870; targets = **7 distinct bodies** (new info from addendum) | final.txt:192–194 (entry 0 sampled at :194) | RCL:50–58; method `p11_area1c_nfc.py:61–80`, TEXT_END `:15` |
| 14 | 0xA0E30 body | (L) 27 insns, `ret` @0xA0E98; `bl #0xAB310` @0xA0E50; vtable calls slot `#0xD0` (`blr x8` @0xA0E68) and slot `#8` (`blr x9` @0xA0E84) | final.txt:1–28 | RCL:60–69 |
| 15 | 0xA0EA0/F10/F80 bodies | (T) same wrapper shape, vtable slots `#0xE8` @final.txt:43, `#0xF0` @:71, `#0x120` @:100 | final.txt:30–56, 58–84, 86–116 | — (tier gap, stated) |
| 16 | 0xA1000 body | (T) partially visible; evidence window ends mid-function @0xA102C | final.txt:118–129 | — |
| 17 | pointer table | (L bytes) tag strings 0x1011D0..0x1012F8; 0x1011F0→0xCF1E1 / 0x1011F8→0xCF1E8 = binary data, not strings | final.txt:131–180; detail.txt:12–15 | RC:46–57; triage A |
| 18 | stored slots | (L) 6/6 stored-pointer slots 0x1001A8..0x1003E8 | uritbl.txt:1–8 | RC:55 |
| 19 | adrp negative | (L census) 0 code refs landing on the string/URI-table pages | area1_nfc_scan.txt (census) | RC:58–60 |
| 20 | C1 arithmetic | mask word @0x5CAAC = `0x927E1684` = `and x4,x20,#0xFC` (L); selectors −0x7A/−0x7F end `x19+0x208 ≤ 0x21C` (L); call anchor 0x62BD0 = PRIOR, not re-chased | PHASE8_03:92–100 | RC:41–45 |

### 6.2 TASK-2 — USB HID (`hid_main.textimage.bin`, flat offsets)

| # | Address / fact | Instruction or claim | Evidence | Recheck |
|---|---|---|---|---|
| 1 | 0x1377D4 handler | (L) guard `ldr w8,[x0,#4]` / `cmp w8,#0x14` / `b.hi #0x1378b4`; table jump `adr x9,#0x1B752F` / `adr x10,#0x137814` / `ldrb w11,[x9,x8]` / `add x10,x10,x11,lsl #2` / `br x10` | chain.txt:69–80 | RC:98–103; RCL:76–78 |
| 2 | table @0x1B752F | (L) 21 case bytes, all match the evidence map | chain.txt; dispatch.txt:1–20+ | RC:104–105 |
| 3 | case 0x07 | (T) `ldr w8,[x19,#0x450]` / `add w8,w8,#1` — counter at +0x450 | dispatch.txt:9 | — |
| 4 | 0x135614 | (L) `mov w8, #0x200` — 512 cap | dispatch.txt:44; chain.txt:120 | RCL:72 |
| 5 | 0x135638 | (L) `bl #0x1381b0` — bounded copy call | dispatch.txt:53 | RC:65,75 |
| 6 | 0x135668 | (L) `str x8,[x22,#0x4c8]` — cursor store | dispatch.txt:65 | RCL:73 |
| 7 | 0x135684 | (L) `cmp w10, #0x79` — delimiter scan loop 0x135680–0x1356A8 | dispatch.txt:71–81 | RCL:74 |
| 8 | 0x135694 | (L) `str x10,[x22,#0x4c8]` — second cursor store | dispatch.txt:76 | RCL:75 |
| 9 | 0x13781C / 0x137820 | (L) `mov w2, #0x102` / `bl #0x196ea0` | chain.txt:83–84 | RCL:79–80 |
| 10 | memset helper 0x196EA0 | (L) `cbz x2,#0x196f68`; size dispatch `cmp x2,#3` / `#7` / `#9` | area2_hid_provenance.txt | RC:111–114 |
| 11 | store scan | (L) `[x?,#0x290]`=22, `[x?,#0x2c8]`=33, `[x?,#0x4c8]`=20 sites; "prior 0-stores result was a scanner bug" | — | RC:107–110 |
| 12 | zero-ref helpers | (L census) BL/B refs to 0x133730 = [] and 0x134220 = [] | area2_hid_provenance.txt | RC:70–71 |
| 13 | entry decodes | (L) prologues of 0x1344D0 / 0x1381B0 / 0x135750 / 0x135C10 / 0x196D30 / 0x1377D4 | area2_hid_chain.txt | RC:80–91 |

### 6.3 TASK-3 — Bluetooth (census-level claims)

`btm`: RC:136–143 — 112,565 slots; 43 keyword strings; `cmp #0x1f` ×11, `cmp #0xff` ×15; exactly 1 bounded byte-loop 0x16C18..0x16C5C on `w8,#0xff` (RC:140–141); adrp→page 0x78000 = 3 sites 0x1B398/0x1B3E8/0x1B430 (RC:142). `bluetooth`: RC:144–158 — 320,593 slots; 47 keyword strings; `cmp #0x1f` ×55, `cmp #0xff` ×316; 34 bounded loops; 0x1f-loop presence checks (RC:150–157); adrp→page 0x5F000 = 0 (RC:158). Keyword strings themselves: `area5_bt_scan.txt:3–28`. No instruction-level deep-read beyond these; the parser loops remain caller-less (section 5.3) — recorded as the area's PARTIAL reason.

### 6.4 TASK-4 — LP2P / kernel (byte-level claims)

Hashes/sizes: RC:161–166 (sm.kip1 both versions, 38,648 B each) and RC:167–171 (kernel region: 143 × 4KiB blocks, 142 ≥80% decodable, 0 <20%). rodata diff: 19 bytes @0x2BD8..0x2BEB after `GNU\0` (`area4c_sm_detail.txt:41–46,119–120`). Kernel diff: 173 merged ranges, 433,532 B of 0x8F000 (`area4_kernel_map.txt:69–71`). Positive control (proves the decompress/string-extract pipeline works, so absence-of-hits results are informative): FS NCA sec1 = 1018 strings, 80 keyword hits, e.g. `AllocateFetchBuffer` / `buffer error` (`area4c_sm_decomp.txt:263–276`).

### 6.5 TASK-5 — peer_wkc (`peer_wkc.nro`, segment addresses)

TSV symbols 0xE07C / 0x140A4 / 0xE048 (RC:122–124); caller edges `b #0xE07C` @0xE074 and `b #0x140A4` @0x14128 — both B-family **tail branches**, not `bl` (RC:125–126); entries `adrp x8,#0x108000` @0xE07C and `mov w0,#7` @0x140A4 (RC:127–130); stub bodies completed at composition: 0xE080 `str w0,[x8,#0x740]`, 0xE084 `mov w0,w19`, 0x140A8 `ret`, 0x14128 `b #0x140a4` (L, RCL:83–88); decodability 25,699/26,624 = 96.53% ≥ 95% bar (RC:131–132); `gNXLog`@0xC25A8 classification diff fully explained (RC:120–121); NRO header first bytes `01 00 00 00 64 a0 01 00` (RC:117–118).

---

## 7. INDEPENDENT SECOND PASS

Two independent rechecks plus one composition-time hash verification stand behind every claim in this report. Both recheck records are frozen text files with recorded SHA-256 hashes, so every line-number citation below is stable for any reader holding the same files (section 8).

### 7.1 Pass 1 — main independent recheck (122 PASS / 0 FAIL)

- Script: `scripts\p11_recheck_final.py` (own code; static, read-only over artifact bytes).
- Output: `evidence\recheck_independent.txt` — 173 lines, 12,846 B, SHA-256 `4EA6F775BD2C2011079BCC0AB173CC35C6C212C9176FF9ECB0CC60639D8CFA2C` (frozen; hash re-verified at composition time, section 7.4).
- Method: re-decode every instruction cited by the evidence files directly from the source artifact bytes (capstone ARM64 decoder), recompute every census (slot counts, keyword counts, loop counts, adrp reference sets, store scans), re-verify the 24-artifact manifest (presence + size), and re-derive the disputed numbers independently of the scripts that produced the evidence.
- Result: **122 PASS / 0 FAIL** (summary line `recheck_independent.txt:173`). Coverage highlights with line map: artifacts 24/24 present (:2–26); C1 mask-word decode + selector arithmetic (:41–45); pointer dumps incl. the 5 tag-string slots (:46–54) and 6/6 stored-pointer slots (:55); binary-data note for 0x1011F0/F8 (:56–57); 186,963 decode slots with 0 adrp references landing on the string pages (:58–60); helper reference sets (:64–69); zero-reference facts for 0x133730 and 0x134220 (:70–71); HID jump table + 21 cases (:98–105); store-scan correction (:106–110); memset-helper dispatch (:111–114); peer_wkc TSV symbols (:122–124); tail-branch caller edges (:125–126); decodability 96.53% ≥ 95% (:131–132); Bluetooth censuses (:136–158); sm/kernel byte facts (:160–171).

### 7.2 Pass 2 — composition-time addendum (64 PASS / 0 FAIL)

- Script: `scripts\p11_composition_recheck.py` — live-decodes, from the bytes, every instruction cited in the report that Pass 1 does not already cover. Its header (`:4–11`) lists the scope: NFC dispatch gates 0x51098/0x51108/0x504A4 + setter/builder call sites, NFC bl-xref census recount, stub-table extent + the 0xA0E30 body, HID framed-entry instructions 0x135614/0x135668/0x135684/0x135694, HID handler 0x1377D4 case-byte read/guard/memset-size site, peer_wkc stub bodies.
- Output: `evidence\recheck_composition_live.txt` — 90 lines, 7,733 B, SHA-256 `0F1F3EB427719A141E8B34E7D4E418A806A4C5ACAC8CFDA6E2A1D9F5AE9DA360` (frozen; full line map used by section 6).
- Result: **64 PASS / 0 FAIL**. Sections: gates + setters :5–21; helper entries :23–34 (trampoline 0xB33B0 `b #0xB4100` at :32, stub entry 0xA0810 at :33); bl+b census :36–48 (186,963 slots at :38; 0xB33B0 bl-only-151 vs bl+b-158 at :47–48); stub walk :50–58 (all 7 targets listed at :53); 0xA0E30 body :60–69; HID :71–80; peer_wkc stub bodies :82–88; summary :90.

### 7.3 What the second pass changed (honest corrections)

1. **bl+b census method.** The ground truth counts `bl` and `b` together (`scripts\p11_area1c_nfc.py:56`). An intermediate draft recount used `bl` only and got 151 for helper 0xB33B0; the correct bl+b count is 158 (`recheck_composition_live.txt:47–48`). The total-slot figure (186,963) and the adrp-negative result were never affected (`recheck_independent.txt:58–60`).
2. **Stub-table fan-out.** The original evidence sampled only entry 0 of the 7-slot stub table; the draft over-read that single sample as "all forwarding `b #0x0A0E30`". The composition walk (method per `scripts\p11_area1c_nfc.py:61–80`: 16-byte stride from 0xA0810, a slot counts only if it decodes `b #0x…`, stop at first non-`b`, TEXT_END 0xB6954 per `:15`) resolved **7 distinct targets** (`recheck_composition_live.txt:50–58`). The count/extent claims (7 entries, last 0xA0870) were always correct; the fan-out correction is recorded in section 5, sheet 1, item 6.
3. **Store-scan bug.** An intermediate evidence draft reported "0 stores" for the HID cursor offsets; that was a scanner bug, corrected to 22 sites at `#0x290`, 33 at `#0x2C8`, 20 at `#0x4C8` (`recheck_independent.txt:107–110`, bug note at :110).
4. **Tail-branch precision.** The peer_wkc caller edges into 0xE07C and 0x140A4 are `b` tail branches, not `bl` calls (`recheck_independent.txt:125–126`); recorded as such everywhere they appear (section 6.5).
- Triage support: `scripts\p11_fail_triage.py` classified intermediate-draft discrepancies into categories A/B/C; its section-A ground truth (pointer slots 0x1011F0/0x1011F8 point at binary data, not strings) is cited in section 5, sheet 1, item 1.

### 7.4 Composition-time hash verification (26/26)

`scripts\p11_verify_hashes.py` re-hashed, at report-composition time: all 23 evidence files against `evidence_hashes.txt`, plus the three record files (the two recheck outputs and `evidence_hashes.txt` itself) against the sizes/hashes stated in this report. Result: **26/26 match, 0 FAIL**. The zip builder (`scripts\p11_make_zip.py`) re-runs this verification and aborts on any mismatch before writing the archive (section 11).

### 7.5 Residual tier gap (stated, not hidden)

A small number of citations are verified at evidence-text level (tier **(T)** in section 6) rather than live re-decoded: the vtable slot words of the 0xA0EA0/0xA0F10/0xA0F80 wrapper bodies and the partially-visible 0xA1000 body (evidence window ends mid-function). Every instruction-level citation is therefore either live-re-decoded (tier **(L)**, with an RC/RCL line) or explicitly marked **(T)** with its evidence-file line citation. The gap is disclosed, not papered over, and feeds open question 10.1.

---

## 8. EVIDENCE FILE LIST

All paths relative to `E:\Mariko work\phase11_03_work\`. The 23 files below are exactly the set recorded in `evidence_hashes.txt` (frozen record: 2,244 B, SHA-256 `0E984098B347E26DB5B403E5B51872373AB9ACB28144D6550F3D528D500F7CEB`); sizes and full SHA-256 hashes are copied verbatim from that record and were re-verified at composition time (section 7.4, 26/26 match). Filename → task-area mapping is documented in section 5.0; original filenames are kept so the hash chain to `evidence_hashes.txt` stays intact.

### 8.1 Hashed evidence files (23)

| # | File | Size (B) | SHA-256 |
|---|---|---|---|
| 1 | `evidence\area1_nfc_detail.txt` | 25756 | `b41529408128661e221373bf54c83955e5abce251c8392238e9c81e94fe877aa` |
| 2 | `evidence\area1_nfc_disp.txt` | 3678 | `453e6cdd1d775e2d475395441258ca343428b8806031903e8fdb471fc4119bf1` |
| 3 | `evidence\area1_nfc_final.txt` | 7315 | `5b23412770f6c3683a4368147bbfb20da0057181ce02fb2394d8e824eee3a3d9` |
| 4 | `evidence\area1_nfc_scan.txt` | 20110 | `0e0ae871db7c05e7933876e512d2a26be3a041d33cb971a4d81d41cacbeb4b35` |
| 5 | `evidence\area1_nfc_uri.txt` | 12709 | `ef68a719b45a621d1659ed252b218a5025c0da421fabc98a34ae2603a9fbbddf` |
| 6 | `evidence\area1_nfc_uritbl.txt` | 1599 | `e2ddc9a0583655624b8d9f323406cb8f12af469af8e0a414d8007a5698c40405` |
| 7 | `evidence\area2_hid_chain.txt` | 5299 | `6b8935ec0b4b6429e9b14371c13875e7759e2cbe61780fdde3c300dc2d813234` |
| 8 | `evidence\area2_hid_dispatch.txt` | 4557 | `9fff304cf7306b2edb6013c781e7ee7668fb356cb0deedd8bf00da7741441bd5` |
| 9 | `evidence\area2_hid_provenance.txt` | 10766 | `b1a19d0a95dbdbe6945f3eba7283940498fe1c73fba6da2ae40b6483ecdeb682` |
| 10 | `evidence\area2_hid_top.txt` | 2265 | `85971b1466bc9bb9c00cd464d2943fb07e88b3131b65c2b98a6b5a4d17f4391a` |
| 11 | `evidence\area3_applet_scan.txt` | 149 | `3d10ffd1bc04fd75857d4e70c5cab2d620b7eae7f9b02dffc412df03ffebc75b` |
| 12 | `evidence\area3_applet_wkc_strings.txt` | 3768 | `47a50e27e8f3d5ca633fbd949969ebe48a8c17671606cac7a2dc65270e388b50` |
| 13 | `evidence\area3_peerwkc_callers.json` | 412 | `1ce2d72e3fef57782df212d7de9ef4a584802126783d588977d4d0813e70aea3` |
| 14 | `evidence\area3_peerwkc_census.txt` | 3823 | `18d3400d1780fb7bc3ab63fc53f87c59e76ec1899d76fcffdab4f34776155954` |
| 15 | `evidence\area4_kernel_map.txt` | 4354 | `7720529951d919cf6d8b4eb6614bfb3fcebe8967250b7010b2459ba7e34e1dbf` |
| 16 | `evidence\area4b_sm_kip1.txt` | 2034 | `a8accd2a547a2121cff13cc5735fe2ad57efbc46e57f5fcca5bcd28dd0345f6a` |
| 17 | `evidence\area4c_sm_decomp.txt` | 28099 | `121d87d6fa6b37fd6c7fda255e137bd48c6a8c367b605c7a3ebb6da0bce0db4e` |
| 18 | `evidence\area4c_sm_detail.txt` | 8823 | `f195826a11692563d6c1d112c95de9484413c16cb4ed46b00c5a7b17553b9b62` |
| 19 | `evidence\area4d_negative.txt` | 1223 | `21717fae4cf7d97e65c8dc23e89294dce06ef31a2d962819ec2a4e2fb6ac4f0c` |
| 20 | `evidence\area5_bt_scan.txt` | 10305 | `b3a2372a0f28ad562a5503d8585d24fcd15a2f2ecd2c07d3a4b2266f822d7f51` |
| 21 | `evidence\area5_bt_table_consumers.txt` | 5276 | `17ed4a2ba9b1c862906b53ca7d8663beae1716850a4c19cee0c3d6a969f71ef2` |
| 22 | `evidence\area5_bt_tlv.txt` | 2084 | `e50836a2f792fa52c255ae618945d7d3bd660c18311c601e5c8abae6d916e4c2` |
| 23 | `evidence\artifact_manifest.json` | 8783 | `481efac8950fd518a1ada402ca6ce01f90b41013987646b6560fe5a260d66895` |

### 8.2 Recheck records (3) — separate frozen records, not part of the 23-file set

| File | Size (B) | SHA-256 | Content |
|---|---|---|---|
| `evidence\recheck_independent.txt` | 12846 | `4EA6F775BD2C2011079BCC0AB173CC35C6C212C9176FF9ECB0CC60639D8CFA2C` | Pass-1 recheck, 122 PASS / 0 FAIL, 173 lines (section 7.1) |
| `evidence\recheck_composition_live.txt` | 7733 | `0F1F3EB427719A141E8B34E7D4E418A806A4C5ACAC8CFDA6E2A1D9F5AE9DA360` | Pass-2 addendum, 64 PASS / 0 FAIL, 90 lines (section 7.2) |
| `evidence_hashes.txt` (work root) | 2244 | `0E984098B347E26DB5B403E5B51872373AB9ACB28144D6550F3D528D500F7CEB` | The 23-file hash record above |

### 8.3 Notes

- **This report itself** cannot contain its own size/hash (a file cannot embed its own hash). Its size and SHA-256 are recorded outside the archive — in the session's final message and build log; section 11 lists it as the archive's single `.md` member.
- **Scripts are not evidence and are not zipped.** Every analysis script this report cites lives in `E:\Mariko work\phase11_03_work\scripts\` (e.g. `p11_area1c_nfc.py`, `p11_recheck_final.py`, `p11_composition_recheck.py`, `p11_fail_triage.py`, `p11_verify_hashes.py`, `p11_make_zip.py`) and is referenced by path in sections 6, 7 and 10. They stay in the workspace per the upload-safety rule (section 11): the zip carries `.md` + `.txt` + `.json` only.
- **Source binaries are not zipped either.** The Nintendo-side inputs (flat textimage extractions, `peer_wkc.nro`, sm.kip1, kernel regions) are listed with full hashes in the artifact manifest (section 3 and `evidence\artifact_manifest.json`); only text extractions derived from them ship in the zip.

---

## 9. DEEPSEEK VERIFICATION LOOP — ROUND COUNT

**Rounds run: 0.** Stated honestly, as the task spec requires.

- The task spec (`agent-pz\repo-website\lib\tasks.ts:14`) makes the DeepSeek cross-check loop optional for this closure. No DeepSeek API round was executed for PHASE11.3: no prompts were sent, no external model reviewed any finding, and no cost was incurred on that channel.
- The "independent second pass" requirement was met instead by two own-script rechecks against the source artifact bytes — Pass 1 (`scripts\p11_recheck_final.py`, 122 PASS / 0 FAIL) and the composition-time addendum (`scripts\p11_composition_recheck.py`, 64 PASS / 0 FAIL) — plus composition-time hash verification (26/26, section 7.4). These are independent of the evidence-producing scripts in the sense that matters here: they re-derive every cited number from the bytes rather than trusting the first-pass outputs, and they caught three real defects (section 7.3).
- Consequence for the reader: findings carry the weight of one analyst plus mechanical byte-level re-derivation, not a second model's judgment. Where that gap could matter, it is marked (tier **(T)** in section 6, or an open question in section 10).

## 10. OPEN QUESTIONS AND REPRODUCIBLE NEXT STEPS

Statuses here match section 5 exactly: A1 NFC = **DONE** (open items are depth, not closure), A2/A3/A4/A5 = **PARTIAL** (each has a named gap below). Nothing in this section is a vulnerability claim; these are what a follow-up pass would resolve.

### 10.1 TASK-1 — NFC/NFP (area DONE; depth items open)

- **Q1 (unresolved): vtable targets behind the wrapper bodies' indirect calls.** The 0xA0E30 wrapper calls through vtable slots `#0xD0` (`blr x8` @0xA0E68) and `#8` (`blr x9` @0xA0E84); sibling wrappers use slots `#0xE8`/`#0xF0`/`#0x120` (`area1_nfc_final.txt:43,71,100`). The vtable *objects* those slot indices belong to were never located, so the final callees are UNKNOWN.
  - Next step: search the data segment for `adrp`+`str` pairs that store one of the seven body addresses (0xA0E30…0xA1100) into a table — that table is the vtable; dump its slots and map each to a function start. Reproduce with the decode pattern of `scripts\p11_composition_recheck.py` section 5 (extended to scan for stored addresses).
- **Q2 (unresolved): bodies 0xA1080 and 0xA1100 were never disassembled**, and 0xA1000 is only partially visible (evidence window ends mid-function @0xA102C, `area1_nfc_final.txt:118–129`). Their vtable slots are UNKNOWN.
  - Next step: widen the disassembly window past 0xA102C and run the same body decode on all seven targets (method: `scripts\p11_area1c_nfc.py:61–80` stub walk + `p11_composition_recheck.py` §5 body decoder). TEXT_END remains 0xB6954 (`p11_area1c_nfc.py:15`).
- Why these do not change DONE: the task's question — parser reachability outside the refuted C1 path — is answered with live-decoded gates, setters, and a resolved 7-target stub table; C1 is cited as REFUTED and was not re-chased (section 5.1).

### 10.2 TASK-2 — USB HID (PARTIAL: parser identification incomplete)

- **Q1 (MISSING, verified negative within scanned ranges): the report-descriptor parser/walker was not identified.** The dispatch machinery is fully mapped (handler 0x1377D4, 21-case jump table @0x1B752F, cap 0x200 @0x135614, cursor stores, delimiter 0x79 scan, memset helper 0x196EA0 — section 6.2), but no code was found that consumes HID report *descriptors* (the parser-table structure USB HID uses).
  - Next step: examine the usb_main-side artifact listed in `evidence\artifact_manifest.json` and the data-driven tables surveyed in `area2_hid_provenance.txt`; look for descriptor-shaped byte tables (report-ID → length → item streams) rather than code. The two zero-caller helpers 0x133730 and 0x134220 (`recheck_independent.txt:70–71`) are either dead code or reached only indirectly — check whether any data table stores their addresses (same technique as 10.1 Q1).
- **Q2 (unresolved): report-ID → parser mapping.** Case bytes 0x00–0x14 dispatch exists; which report IDs carry descriptor data vs raw reports is UNKNOWN.
  - Next step: cross-reference the 21 case targets (`area2_hid_dispatch.txt:1–20+`) against the provenance survey's table addresses.

### 10.3 TASK-3 — Bluetooth (PARTIAL: caller chains unproven)

- **Q1 (unverified callers): the bounded parser loops have no proven caller chain to a retail-reachable entry point.** censuses are complete and re-verified (btm: 112,565 slots, 1 bounded loop 0x16C18..0x16C5C on `w8,#0xff`, `recheck_independent.txt:136–143`; bluetooth: 320,593 slots, 34 bounded loops, 0x1f-loop presence checks :144–158), but "parser presence is NOT retail reachability" — upward tracing was not done.
  - Next step: for each bounded loop, identify the containing function start, then bl+b-census callers of that function using the ground-truth method (`scripts\p11_area1c_nfc.py:56`: count `bl` AND `b` together); walk upward until a service-dispatch entry or an unreferenced boundary is hit. Scripts to extend: `scripts\p11_area5_bt.py`, `p11_area5_bt2.py`, `p11_area5_bt3.py`, `p11_area5_bt_tlv.py`.
- **Q2 (unresolved): whether the 0x1f/0xff loops parse attacker-influenced length fields at all** (vs fixed-size buffers). The loop bounds are verified; the *source* of the bound register was not traced.
  - Next step: data-flow the bound register (`w8` in the btm loop) backwards to its defining instruction.

### 10.4 TASK-4 — LP2P kernel mapping (PARTIAL: parser + lifecycle UNKNOWN)

- **Q1 (unavailable input): no kernel symbol table.** The kernel region was analyzed byte-wise only: 143 × 4KiB blocks, 142 ≥80% decodable (`recheck_independent.txt:167–171`); the 23.5.0↔23.6.0 diff is 173 merged ranges / 433,532 B of 0x8F000 (`area4_kernel_map.txt:69–71`) but is not attributed to subsystems, and the LP2P parser + its lifecycle (who calls it, when it is torn down) remain UNKNOWN.
  - Next step: load the kernel region into a disassembler with the 173 diff ranges marked; any symbol source for 23.6.0 kernel (e.g. a matching PSC/extracted symbol map) would convert this from byte-diff to function-level mapping. Note: prior report PHASE7_04 is MISSING (`agent-pz\repo-website\reports\phase8-3-nfc-c1-allocation-consumer-closure\PHASE8_03_NFC_C1_ALLOCATION_AND_CONSUMER_CLOSURE.md:57`) — if it existed, it may have carried kernel mapping work.
- **Q2 (unresolved): the sm.kip1 rodata diff (19 bytes @0x2BD8..0x2BEB, after the `GNU\0` marker, `area4c_sm_detail.txt:41–46,119–120`) looks build-hash-style but is not confirmed as such.**
  - Next step: check whether neighboring rodata fields shift consistently with a version-string block; the positive control (FS NCA sec1: 1018 strings, 80 keyword hits, `area4c_sm_decomp.txt:263–276`) proves the extraction pipeline works, so absence-of-hits results elsewhere are informative.

### 10.5 TASK-5 — peer_wkc (PARTIAL: retail callers + threading UNKNOWN)

- **Q1 (unmapped): import call edges.** The NRO has **0 PLT stubs** (`area3_peerwkc_callers.json:2`; `area3_peerwkc_census.txt:13–14`), so which of the 702 defined functions call the 173 imports — including any mutex/thread imports — is UNKNOWN. Watched-function edges that *were* verified are tail branches (`recheck_independent.txt:125–126`).
  - Next step: parse the NRO's dynamic-relocation information (`.dynamic` / RELR entries; probe scripts exist: `scripts\p11_nro_dyn_probe.py`, `p11_nro_probe.py`, `p11_nro_base.py`) to bind import slots to symbol names from `peer_wkc_symbols.tsv` (877 lines; 702 defined / 173 imports / 1 other, with the `gNXLog`@0xC25A8 classification diff fully explained at `recheck_independent.txt:120–121`), then bl+b-census callers of those import targets.
- **Q2 (unresolved): threading model.** With import edges unmapped, there is no caller/thread/locking/teardown evidence — which is exactly why **no race claim is made** (task rule: no race claim without caller/thread/locking/teardown evidence).
  - Next step: after 10.5 Q1, check whether any mutex import is called from more than one caller-reachable function; only then can a threading question be posed at all.
- Consumer-side lead: applet-side strings referencing wkc were surveyed (`area3_applet_wkc_strings.txt`, 3,768 B; `area3_applet_scan.txt` is a 149 B negative/short result) — the applet consumer chain is the natural place to look for retail callers.

### 10.6 Cross-area gap

- **switch.zip full SHA-256 was not computed.** The archive was re-verified present at `E:\Mariko work\Switch\switch.zip` (2,393,233,499 B) while the root-level copy is absent, and all 24 derived artifacts hash-verify present; the *new* archive's own full hash is recorded as a gap (section 3, and `recheck_independent.txt:27–28` for the original 2,542,805,798 B manifest record).
  - Next step: one `Get-FileHash` run over the 2.4 GB archive (a few minutes, read-only) would close it; it changes no finding, only the manifest's completeness.

---

## 11. UPLOAD ZIP MANIFEST

- **Archive:** `E:\Mariko work\phase11_03_work\PHASE11_03_UPLOAD.zip`
- **Members: 27, flat names** (no subfolders). Extension whitelist: `.md` + `.txt` + `.json` only → **1 `.md` + 24 `.txt` + 2 `.json` = 27**. No `.py`, no executables, no Nintendo binaries, no RAR, no secrets, no personal data. Analysis scripts stay in the workspace and are referenced by path (section 8.3); source binaries are listed by hash in section 3 / `artifact_manifest.json` but never shipped.
- **Build verification:** `scripts\p11_make_zip.py` re-hashes all 26 frozen members against the records in section 8 **before** writing, aborts on any mismatch, then verifies the written archive's member count and extension whitelist. Its output (member list, archive size, archive SHA-256) is the build log for this section.
- **The archive's own size and SHA-256** cannot be stored inside the archive; they are recorded in the session's final message / build log (same rule as section 8.3 for this report's own hash).

| # | Member (flat name) | Size (B) | SHA-256 |
|---|---|---|---|
| 1 | `PHASE11_03_PERIPHERAL_WIRELESS_REACHABILITY_CLOSURE.md` | this file — recorded externally (8.3) | recorded externally (8.3) |
| 2 | `area1_nfc_detail.txt` | 25756 | `b41529408128661e221373bf54c83955e5abce251c8392238e9c81e94fe877aa` |
| 3 | `area1_nfc_disp.txt` | 3678 | `453e6cdd1d775e2d475395441258ca343428b8806031903e8fdb471fc4119bf1` |
| 4 | `area1_nfc_final.txt` | 7315 | `5b23412770f6c3683a4368147bbfb20da0057181ce02fb2394d8e824eee3a3d9` |
| 5 | `area1_nfc_scan.txt` | 20110 | `0e0ae871db7c05e7933876e512d2a26be3a041d33cb971a4d81d41cacbeb4b35` |
| 6 | `area1_nfc_uri.txt` | 12709 | `ef68a719b45a621d1659ed252b218a5025c0da421fabc98a34ae2603a9fbbddf` |
| 7 | `area1_nfc_uritbl.txt` | 1599 | `e2ddc9a0583655624b8d9f323406cb8f12af469af8e0a414d8007a5698c40405` |
| 8 | `area2_hid_chain.txt` | 5299 | `6b8935ec0b4b6429e9b14371c13875e7759e2cbe61780fdde3c300dc2d813234` |
| 9 | `area2_hid_dispatch.txt` | 4557 | `9fff304cf7306b2edb6013c781e7ee7668fb356cb0deedd8bf00da7741441bd5` |
| 10 | `area2_hid_provenance.txt` | 10766 | `b1a19d0a95dbdbe6945f3eba7283940498fe1c73fba6da2ae40b6483ecdeb682` |
| 11 | `area2_hid_top.txt` | 2265 | `85971b1466bc9bb9c00cd464d2943fb07e88b3131b65c2b98a6b5a4d17f4391a` |
| 12 | `area3_applet_scan.txt` | 149 | `3d10ffd1bc04fd75857d4e70c5cab2d620b7eae7f9b02dffc412df03ffebc75b` |
| 13 | `area3_applet_wkc_strings.txt` | 3768 | `47a50e27e8f3d5ca633fbd949969ebe48a8c17671606cac7a2dc65270e388b50` |
| 14 | `area3_peerwkc_callers.json` | 412 | `1ce2d72e3fef57782df212d7de9ef4a584802126783d588977d4d0813e70aea3` |
| 15 | `area3_peerwkc_census.txt` | 3823 | `18d3400d1780fb7bc3ab63fc53f87c59e76ec1899d76fcffdab4f34776155954` |
| 16 | `area4_kernel_map.txt` | 4354 | `7720529951d919cf6d8b4eb6614bfb3fcebe8967250b7010b2459ba7e34e1dbf` |
| 17 | `area4b_sm_kip1.txt` | 2034 | `a8accd2a547a2121cff13cc5735fe2ad57efbc46e57f5fcca5bcd28dd0345f6a` |
| 18 | `area4c_sm_decomp.txt` | 28099 | `121d87d6fa6b37fd6c7fda255e137bd48c6a8c367b605c7a3ebb6da0bce0db4e` |
| 19 | `area4c_sm_detail.txt` | 8823 | `f195826a11692563d6c1d112c95de9484413c16cb4ed46b00c5a7b17553b9b62` |
| 20 | `area4d_negative.txt` | 1223 | `21717fae4cf7d97e65c8dc23e89294dce06ef31a2d962819ec2a4e2fb6ac4f0c` |
| 21 | `area5_bt_scan.txt` | 10305 | `b3a2372a0f28ad562a5503d8585d24fcd15a2f2ecd2c07d3a4b2266f822d7f51` |
| 22 | `area5_bt_table_consumers.txt` | 5276 | `17ed4a2ba9b1c862906b53ca7d8663beae1716850a4c19cee0c3d6a969f71ef2` |
| 23 | `area5_bt_tlv.txt` | 2084 | `e50836a2f792fa52c255ae618945d7d3bd660c18311c601e5c8abae6d916e4c2` |
| 24 | `artifact_manifest.json` | 8783 | `481efac8950fd518a1ada402ca6ce01f90b41013987646b6560fe5a260d66895` |
| 25 | `recheck_independent.txt` | 12846 | `4ea6f775bd2c2011079bcc0ab173cc35c6c212c9176ffb9ecb0cc60639d8cfa2c` |
| 26 | `recheck_composition_live.txt` | 7733 | `0f1f3eb427719a141e8b34e7d4e418a806a4c5acac8cfda6e2a1d9f5ae9da360` |
| 27 | `evidence_hashes.txt` | 2244 | `0e984098b347e26db5b403e5b51872373ab9acb28144d6550f3d528d500f7ceb` |

Member-count check: 1 (`.md`) + 21 (`.txt` evidence) + 2 (`.json`) + `recheck_independent.txt` + `recheck_composition_live.txt` + `evidence_hashes.txt` = 1 + 24 + 2 = **27**. ✓

---

## GLOBAL SELF-REVIEW

Date: 2026-12-31. Scope: Nintendo Switch HOS **23.6.0** only (23.5.0 inputs used comparison-only). Method: static, read-only analysis of extracted artifact bytes; no Nintendo code was run. Status vocabulary used throughout: VERIFIED / INFERRED / PRIOR / UNKNOWN / MISSING / NOT TESTED; candidate labels are kept separate from status; negative results are marked as such. This section states, per area, the final status and why, then every gap, then the confirmations the task spec requires.

### Per-area status and why

- **TASK-1 — NFC/NFP parsers outside the refuted C1 path: DONE.** Why: three dispatch gates (0x51098/0x51108/0x504A4) and every setter/builder call site were live-decoded from the bytes (RCL:6–21); the helper entry set and bl+b census were recounted with the ground-truth method (186,963 slots; 0xB33B0 = 158 bl+b, RCL:36–48); the stub table was fully resolved to **7 distinct wrapper bodies** (RCL:50–58) and the 0xA0E30 body decoded instruction-by-instruction (RCL:60–69); pointer tables re-verified (5 tag-string slots + 6/6 stored slots + the binary-data correction); the adrp-negative and zero-caller results were independently recomputed (RC:58–60, :70–71). The C1 over-read is cited as **REFUTED** (PHASE8_03:92–100) and was deliberately not re-chased. Depth items left open (vtable targets behind indirect calls; 0xA1080/0xA1100 bodies) are recorded as 10.1 and do not block closure of the task question.
- **TASK-2 — USB HID report-descriptor parser identification: PARTIAL.** Why: the dispatch machinery is VERIFIED down to instruction level (handler 0x1377D4, 21-case table @0x1B752F, cap 0x200, cursor stores 0x2C8/0x4C8, delimiter-0x79 scan, memset helper 0x196EA0 — RC:98–114, RCL:71–80), but the **report-descriptor parser/walker is MISSING** — a verified negative within all scanned ranges (10.2). Parser identification is therefore incomplete, which is exactly what PARTIAL means here.
- **TASK-3 — Bluetooth parser reachability: PARTIAL.** Why: both module censuses are complete and re-verified (btm 112,565 slots / 1 bounded loop; bluetooth 320,593 slots / 34 bounded loops — RC:136–158), but **no caller chain from those parser loops to a retail-reachable entry point is proven** (10.3). Parser presence is NOT retail reachability, so the area stops at PARTIAL.
- **TASK-4 — LP2P kernel mapping: PARTIAL.** Why: the 23.5.0↔23.6.0 diffs are mapped at byte-range level with full hashes and a working positive control (sm.kip1 rodata diff 19 B; kernel diff 173 merged ranges / 433,532 B of 0x8F000 — RC:160–171, area4c_sm_detail.txt:41–46, area4_kernel_map.txt:69–71), but the **LP2P parser and its lifecycle are UNKNOWN** — the kernel binary carries no symbol table and PHASE7_04 is missing (phase8-3:57; 10.4).
- **TASK-5 — peer_wkc caller + threading model: PARTIAL.** Why: the symbol census is VERIFIED with its one classification diff fully explained (702/173/1, `gNXLog`@0xC25A8 — RC:120–124), decodability clears the bar (25,699/26,624 = 96.53% ≥ 95% — RC:131–132), and the watched-function edges/entries are verified with tail-branch precision (RC:125–130, RCL:82–88). But **retail callers are UNKNOWN and the threading model is UNKNOWN**: 0 PLT stubs means import call edges are unmapped (area3_peerwkc_callers.json:2; census:13–14; 10.5).

### Gaps inventory (everything not closed)

- **Unavailable inputs:** kernel symbol table (absent — blocks 10.4); prior report PHASE7_04 (MISSING, phase8-3:57); vtable object contents behind the NFC wrappers' indirect calls (10.1 Q1); full SHA-256 of the re-verified `Switch\switch.zip` (2,393,233,499 B present; root-level copy absent; original 2,542,805,798 B manifest record at RC:27–28 — 10.6); NRO dynamic-relocation parse not yet performed (10.5 Q1).
- **Unverified callers (negative or open):** helpers 0x133730 / 0x134220 — zero BL/B references found, a VERIFIED negative within scanned ranges, but indirect/data references were not ruled out (RC:70–71); BT bounded-loop containing functions — upward caller trace not done (10.3 Q1); peer_wkc's 173 imports — callers unmapped (10.5 Q1); vtable slot targets #0xD0/#0x8/#0xE8/#0xF0/#0x120 — unresolved (10.1 Q1).
- **Unresolved checks / tier-(T) items:** vtable slot words of bodies 0xA0EA0/0xA0F10/0xA0F80 and the partially-visible 0xA1000 body are verified at evidence-text level, not live re-decoded (final.txt:43,71,100,118–129; disclosed in 6 and 7.5); bodies 0xA1080/0xA1100 never disassembled.
- **Untested runtime conditions: ALL of them.** No emulator run, no hardware run, no dynamic trace, no fuzzing. Every reachability statement in this report is a static-structure statement; runtime behavior is NOT TESTED everywhere without further qualification.

### Confirmations

- **Independent recheck of every cited address/hash/instruction: CONFIRMED, with the disclosed tier-(T) exception.** Pass 1 re-derived 122 checks from the bytes (RC, frozen, 122/0); Pass 2 live-decoded every report-cited instruction Pass 1 did not cover (RCL, frozen, 64/0); composition-time hash verification re-hashed all 26 frozen evidence/record files (26/26, section 7.4). Every section-6 citation maps to an RC/RCL line number or is explicitly marked tier (T) with its evidence-file line. The second pass caught and fixed three real defects before freeze (bl-only vs bl+b method, stub fan-out over-interpretation, store-scan bug — 7.3); no corrected claim remains in the report in its old form.
- **No Nintendo binary or report-embedded script was executed: CONFIRMED.** Everything run was own Python under `phase11_03_work\scripts\` (capstone-based static decoders over extracted bytes, hash utilities, triage, zip builder). No NRO, no kip, no Nintendo code of any kind was loaded or executed; no script is embedded in or required from this report — all are workspace files referenced by path.
- **No secret exposed: CONFIRMED.** `prod.keys` was never read; `github-token.txt` was never opened; no token, password, or personal data appears in any evidence file, in this report, or in the zip (text extractions and hashes only). The working folder is not a git repository, so nothing was committed or pushed anywhere.

### The chain question, answered explicitly

**Was a complete attacker-input → reachable-path → unsafe-op → security-consequence chain proven in any area? NO — not in TASK-1, TASK-2, TASK-3, TASK-4, or TASK-5.** No area produced all four links: input surfaces were located in some areas (NFC file/URI handling, HID report bytes, BT length-bounded loops, peer_wkc pasteboard symbols) but the retail-reachable path, an unsafe operation on attacker-influenced data, and a security consequence were never jointly established. Therefore this report makes **no vulnerability claim, no exploit claim, no privilege-escalation claim, and no jailbreak claim** anywhere. Candidate observations are labeled as candidates, separate from status, and every PARTIAL/UNKNOWN/MISSING result above is the honest ceiling of static analysis on these inputs.

**Race-condition statement:** no race claim is made in any area. peer_wkc's threading model is UNKNOWN (import edges unmapped), and the task rule — no race claim without caller/thread/locking/teardown evidence — was applied strictly.

**Closing:** with this section, the report is complete: executive verdict and artifact manifest at the top (sections 0–3), five area finding sheets (5), scanner methodology and hotspot inventory (4), deep-read index (6), independent second pass (7), evidence list with hashes (8), DeepSeek round count stated as 0 (9), open questions with reproducible next steps (10), and the upload-zip manifest (11). The companion archive `PHASE11_03_UPLOAD.zip` carries exactly the 27 members listed in section 11.
