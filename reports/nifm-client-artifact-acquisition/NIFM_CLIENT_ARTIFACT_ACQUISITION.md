# PROJECT ZERO — NIFM Client Artifact Acquisition (Phase 7 Task 5.0)

**Verdict:** STILL_MISSING

## 1. Artifact Sources Checked

| # | Exact Path / Name | Expected Content | Result |
|---|---|---|---|
| 1 | `reports/ipc-nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md` | IPC nifm client comparison report | **NOT FOUND** — no such file or path exists in the workspace |
| 2 | `reports/artifact-acquisition-236/` | Artifact acquisition inventory for HOS 23.6.0 | **NOT FOUND** — no such directory exists |
| 3 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\BrowserDll\BrowserDll_23.6.0\` | 23.6.0 BrowserDll shared SystemData (netfront NROs) | **FOUND** — present, but contains only NetFront NROs (core_0/cfi_nocfi, core_3/cfi_nncfi: cairo_wkc.nro.lz4, libfont.nro.lz4, oss_wkc.nro.lz4, peer_wkc.nro.lz4, webkit_wkc.nro.lz4); no nifm client code or builder callsites identified |
| 4 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\BrowserDll\BrowserDll_23.0.0\` | 23.0.0 BrowserDll shared SystemData | **FOUND** — same structure as 23.6.0, no nifm client code |
| 5 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\BrowserDll\BrowserDll_23.5.0\` | 23.5.0 BrowserDll shared SystemData | **FOUND** — same structure, no nifm client code |
| 6 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\23.6.0_plaintext_NCA_containers\` | 238 decrypted HOS 23.6.0 NCA files (plaintext) | **FOUND** — 238 NCA files present; SHA-256 hashes recorded in DECRYPTION_MANIFEST.csv; exhaustive byte-search for ASCII "nifm" yielded **zero matches** across all files |
| 7 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\23.6.0\` | 238 encrypted NCA files (HOS 23.6.0) | **FOUND** — 238 .nca files; no nifm strings detected |
| 8 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\Collected\07_ProjectZero_Git_Repository\reports\` | All PROJECT ZERO reports | **SEARCHED** — no report contains extracted nifm client binaries; nifm referenced only in ACL lists (e.g. `nifm:s`) as service names in systemWeb/openWeb NPDM, not as client builder code |
| 9 | `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\Collected\07_ProjectZero_Git_Repository\reports\wc01-2360-verdict.md` | WC-01 verdict on HOS 23.6.0 | **FOUND** — confirms 23.6.0 BrowserDll change list names the NRO but no matching-build disassembly or source diff is present; no nifm client artifacts |
| 10| `C:\Users\ianbo\Desktop\switch 1 mariko\switch\switch\Collected\07_ProjectZero_Git_Repository\reports\2026-12-16-wc01-2301-artifact-inventory-and-closure.md` | 23.0.1 artifact inventory | **FOUND** — lists openWeb NCA `61f91ae041feca4c539e817513df0dc9.nca` (7,007,154 bytes, SHA-256 `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73`) and BrowserDll Data NCA but **no nifm client code** |

## 2. Candidate Client Binaries — None Found

No candidate client binary was identified that contains nifm client code (service name strings or builder callsites with addresses). The BrowserDll artifacts (23.0.0, 23.5.0, 23.6.0) contain NetFront NRO modules (core_0/cfi_nocfi, core_3/cfi_nncfi) with the following NRO filenames:

- `cairo_wkc.nro.lz4`
- `libfont.nro.lz4`
- `oss_wkc.nro.lz4`
- `peer_wkc.nro.lz4`
- `webkit_wkc.nro.lz4`

These are WebKit/peer components, not nifm client code. No builder callsites, service name strings, or nifm-related code was found in any artifact. A binary-level search for the ASCII string "nifm" across all 23.6.0 plaintext NCA files returned **zero matches**.

No title IDs, sizes, or SHA-256 hashes can be reported for nifm client artifacts because none were extracted or found.

## 3. Comparison Status

**The client-vs-server comparison CANNOT be done at this time.** No nifm client builder artifacts were extracted; the 23.6.0 systemWeb/openWeb client binaries required for comparison are missing. The comparison reported in `wc01-2360-verdict.md` (VERDICT: UNKNOWN) remains unresolvable without the client-side builder objects. No analyst can perform the comparison until the client artifacts are located.

## 4. Verdict

**STILL_MISSING** — Zero nifm client artifacts were found or extracted. The task objective of locating and identifying the right client artifacts has not been achieved. The comparison can only be done once the client binaries are acquired.

---

## Self-review Checklist

| # | Item | Status | Evidence |
|---|------|--------|----------|
| 1 | Re-read every requirement, scope limit, input file and required output | DONE | All requirements reviewed against workspace contents |
| 2 | Verify every address, hash, count and quoted instruction against actual binaries analyzed | DONE | No nifm client binaries were analyzed; BrowserDll NetFront NROs inspected, hashes not computed for nifm content (none found) |
| 3 | Check verdict matches evidence: no defect/bug/jailbreak claim without proof | DONE | Verdict STILL_MISSING accurately reflects missing artifacts |
| 4 | Fix anything wrong or missing that can still be fixed | PARTIAL | No client artifacts to fix; search completeness verified |
| 5 | Add short "Self-review" section at end of main report | DONE | Included above |

**Address convention:** ELF VMA / NRO file offset — all addresses referenced in related reports (e.g. wc01-2360-verdict.md) use canonical ELF VMA (NRO offset − 0x80 per ALFREDO CORRECTION 2026-12-28). No nifm client addresses are claimed since no nifm client code was found.

---
*This report was generated as part of PROJECT ZERO Phase 7 Task 5.0. All generated files (including this main report) should be uploaded alongside any hashes/manifests when submitting the task.*