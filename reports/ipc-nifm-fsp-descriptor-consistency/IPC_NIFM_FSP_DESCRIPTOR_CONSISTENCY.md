# IPC NIFM / FSP-SRV DESCRIPTOR CONSISTENCY

**Project Zero — Nintendo Switch V2 / Mariko / Horizon OS**
**Task:** Cross-report descriptor/buffer/handle consistency check — `nifm` vs `fsp-srv`, client expectations vs dispatch-side handling.
**Date:** 2026-12-29
**Analyst host:** Windows 11, PowerShell. This task did **no new disassembly**: it is a *documentary* consistency audit over the named reports. Firsthand work here = (a) recomputing SHA-256 of every local input and of the two upstream reports after downloading them (user-provided URL), and (b) reconciling their claims against each other and against local, binary-verified evidence. Where a fact traces to binary disassembly, it is the **cited report's** disassembly, not mine this task — tiered explicitly throughout.
**Firmware of record:** HOS 23.6.0 for all three services' server sides and for the 23.6.0 web applets; the nifm client-comparison also discusses 23.0.0/23.5.0 applets as wrong-build and absent.
**Security verdict preview:** NO vulnerability, crash, exploit primitive, privilege escalation, or jailbreak is demonstrated or implied. This is a consistency map.

---

## 0. Address-convention declaration (per task rule)

| Convention | Applies to | Rule |
|---|---|---|
| **KIP1 load-base-0** | `fsp-srv` / FS.kip1 (23.6.0) | module VA = byte offset in `FS_image.bin` (load base 0). |
| **Flat NSO0 VMA** | `nifm` server and the applet clients | `.text` at VMA `0x0` in the **LZ4-decompressed flat** image; **VA = file_offset − 0x100** relative to the compressed NSO0 container (`IPC_ACQUISITION_COMPLETION.md` §2.2: `file_offset = vaddr + 0x100`). |
| **CMIF/HIPC byte layering** | descriptor/raw sizes | three distinct layers (F2): 8-byte HIPC transport header; client domain metadata; 16-byte CMIF/`SFCI` in-data header. A raw-size number is meaningless without stating which layer it includes. |

Every address below is tagged with the report and convention that produced it. The `0x100` nifm handler-address correction (F3) is the Flat-NSO relation above, **not** the KIP1 convention; the two are never mixed.

---

## 1. Input resolution and provenance

The task names three inputs. No similarly-named file was substituted for any of them; each was resolved to its exact-named artifact. Identity classes (archive identity / internal build consistency / Nintendo authenticity / physical-console attribution) are kept separate.

### 1.1 `ipc-fsp-srv-dispatch_v2` — **PRESENT locally; firsthand-hashed**

| Property | Value |
|---|---|
| Canonical slug | `reports/ipc-fsp-srv-dispatch_v2/` (confirmed to exist upstream on `KriskoAdam/project-zero-website@main`) |
| Local artifact | `phase7-fsp-srv-dispatch-upload\PHASE7_FSP_SRV_DISPATCH_DECODE.md` |
| Size / SHA-256 (recomputed this task) | 36,965 B · `ca960a9e49f0622b91f6a1a8d5ff5fc98a36ea0fdf2c770592a06c2eabea4f02` |
| Local decoded-table artifacts (hashed this task) | `scripts\fsp_srv_cmdtable.json` 10,000 B `ac3b50769e26a583336c54cbfc0b0a78aebdedd3a1d170fbd062c89f614cd22b`; `scripts\fsp_pr_ldr_cmdtable.json` 2,894 B `4f68b2ed10f0f09a17cd6679fa1fdd6d003375b52d435c4a5ff18a77d5526489` |
| Identity scope | Archive identity + internal-build-consistency. Hash `ca960a9e…` **matches** the value recorded in `FSP_SRV_HANDLER_INPUT_AUDIT.md` §1.1 → the local slug alias is intact. Nintendo authenticity / console attribution: **NOT TESTED** (a Markdown report). |

**Alias note (not a substitution):** `ipc-fsp-srv-dispatch_v2` is a report *slug*; its canonical file is `PHASE7_FSP_SRV_DISPATCH_DECODE.md`. This mapping was already established and hash-checked in `FSP_SRV_HANDLER_INPUT_AUDIT.md` §1.1 — documented, not guessed. See F9 for a distinct `..._DECODE_v2.md` the matrix cites.

### 1.2 Stronger local source for the fsp-srv dispatch side (used for cross-check, not as a named input)

`reports\fsp-srv-handler-input-audit\FSP_SRV_HANDLER_INPUT_AUDIT.md` — 39,402 B · `479ccd1ee3ccb6197b072193bddf4ce4c6cd1fa9beb27e8e4673c9f3d1b370a4` (hashed this task). The binary-reverified follow-up to `ipc-fsp-srv-dispatch_v2`: re-ran the FS.kip1 extraction (`f4800749…`, FS_image.bin `548736ea…`) and **decoded per-command CMIF descriptors for 8 fsp-srv commands** (§4). It is the authority used below to cross-check the dispatch report and the descriptor matrix against the actual binary. Its disassembly is cited; I did not re-run it this task.

### 1.3 `ipc-nifm-client-comparison` and `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` — **ABSENT locally; retrieved verbatim from the project repo (user-provided URL); firsthand-hashed**

Neither exists in the local working tree (exhaustive filename + content scan, venvs excluded). The local tree is a clone of **`project-zero-switch-mariko`** (git remote `origin = https://github.com/KriskoAdam/project-zero-switch-mariko.git`); the `ipc-*` slug reports live in the sibling **`project-zero-website`** repo, as Phase 4 (`IPC_ACQUISITION_COMPLETION.md` §3) and the handler audit (§2.4) also found. The user supplied `https://github.com/KriskoAdam/project-zero-website/tree/main/reports`; both files were downloaded from that repo and hashed **this task**:

| Named input | Upstream path (branch `main`) | Size (bytes) | SHA-256 (my download) |
|---|---|---:|---|
| `ipc-nifm-client-comparison` | `reports/ipc-nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md` | 33,729 | `b365a8dd9cc001b74295fe63abf4965b49e1e28a036d4680ee42837749e293a2` |
| `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | `reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | 38,092 | `da6165083177fe87703edad4e25e4f0b300170d0703e5451b5ee1681a8bd731d` |

Quarantined at `…\scratchpad\upstream_reports\`. **Identity caveat:** these are **reports (documents), not binaries.** Their *own* claims are tiered by each report's labels (the nifm comparison uses "VERIFIED (document)", "CARRIED FORWARD", "UNKNOWN"; it states plainly that **no claim in it is byte-verified**). fsp-srv server claims in the matrix are "report-only" there (its workspace lacked FS.kip1) — but are cross-checkable in **this** tree (§4, F7). No SHA-256 of any Nintendo binary is asserted from my own extraction; binaries are referenced by the hashes the reports record, noted as such.

### 1.4 "from Phase 3" attribution

The task calls the matrix "`IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` from Phase 3." The file's own header reads **"AI TASK 9.0 … IPC BUILD-MATCHED CMIF COMMAND AND DESCRIPTOR MATRIX. Date: 2026-12-29."** It *consumes* Phase-3 material (`ipc-client-callsite-survey`) but is itself a Task-9.0 / 2026-12-29 artifact. The named file exists and was used; the "Phase 3" label in the prompt is imprecise (recorded as provenance note F9, not a defect).

---

## 2. What each input actually provides (scope map)

| Side of the contract | `nifm` | `fsp-srv` |
|---|---|---|
| **Client expectations** | `ipc-nifm-client-comparison` → **verdict UNKNOWN**, **0 client builders extracted** (it ran in "a Roblox/Rojo project unrelated to the Switch corpus" with no binaries, §2.4). **Superseded for 5 commands** by the matrix (F8). | No named input covers the fsp-srv *client* generically; the matrix supplies client builders for cmds 1,7,10,11 (5 incl. server-only 51). |
| **Dispatch-side handling** | nifm server baseline **carried-forward from `IPC_NIFM_DISPATCH.md`, not re-verified** in the comparison: 6 ProcessMessages, **98 implemented + 1 default-error** (99 rows). Matrix §7 C1 **independently re-derived** the nifm PM/handler addresses on the local nifm binary (partially closes F6). | `ipc-fsp-srv-dispatch_v2` — binary-decoded: **135** accepted IDs (its §4), **corrected to 136** on the binary by the handler audit and by the matrix's own "136 total" (F1). Per-command CMIF descriptors decoded for 8 commands (handler audit §4). |
| **Descriptor matrix (cross-cut)** | matrix nifm rows: **PM3 cmd 1, 5; PM4 cmd 0, 2, 5** (5 of ~98), client+server, locally verified on the nifm/applet binaries. | matrix fsp-srv port-0 rows: **cmd 1, 7, 10, 11 + server-only 51** (5 of 136); server side "report-only" there, **cross-checked here** against the binary-verified handler audit (F7). |

**Structural consequence.** A full "client-expectation vs dispatch-handling" reconciliation needs both columns per service. The named inputs now jointly supply: a strong fsp-srv dispatch side (binary), a 5-command two-sided matrix sample for nifm and fsp-srv, and an (otherwise) UNKNOWN nifm client side. The comparison is therefore **groundable for the ~10 matrix-sampled commands and the fsp-srv dispatch set, and UNKNOWN for the remaining ~96 nifm and ~131 fsp-srv commands** — stated plainly, not papered over.

---

## 3. Comparison: descriptor counts, buffer types, handle usage

Tiers: **[V-local]** recomputed/established by me this task; **[V-cite]** binary-derived in a local hash-verified report (disassembly shown there; not re-run by me); **[doc]** stated in a named report now held verbatim (document-level, not byte-verified unless noted); **[doc+bin]** stated in the matrix and verified by the matrix's own script on binaries whose hashes match this tree.

### 3.1 Command-count baselines

| Service | Dispatch command count | Source | Matrix descriptor rows |
|---|---:|---|---:|
| `fsp-srv` port 0 | **135** (dispatch_v2 §4) → **136** on binary | `ipc-fsp-srv-dispatch_v2` §4 [doc]; `FSP_SRV_HANDLER_INPUT_AUDIT` §2.1 [V-cite]; matrix §3 "136 total" [doc] | 5 (cmd 1,7,10,11,51) |
| `fsp-pr` / `fsp-ldr` | 3 each (ids 0,1,2) | `ipc-fsp-srv-dispatch_v2` §4b [V-cite] | 0 |
| `nifm` | **99 rows = 98 implemented + 1 default-error**, 6 ProcessMessages | `ipc-nifm-client-comparison` §4/§5 [doc, carried-forward]; matrix §7 C1 [doc+bin for addresses] — internal 56-vs-57 conflict (F5) | 5 (PM3 1,5; PM4 0,2,5) |

### 3.2 fsp-srv per-command descriptor/buffer/handle — **[V-cite]** (local binary) with matrix cross-check

| cmd | in-size `u16` (header-incl.) | raw-arg bytes | length guard | buffer descriptors | handles | matrix agree? |
|---:|---:|---:|---|---|---|---|
| 1 SetCurrentProcess | 0x18 (24)¹ | 8 | `subs #8` @0x5838 | matrix: client desc-bit set, 1 arg pair (C6) | none observed | see F2/C6 — client shows 1 descriptor, server audits raw≥8 only |
| 7 OpenFileSystemWithPatch | n/a² | n/a | — | matrix: client builder `0x1d5a40`, 1 desc (tag 0x19) | — | server input not audited (both) |
| 10 | n/a² | n/a | header-only | matrix: builder `0x73a60`, **0 descriptors** | none | — |
| 11 OpenBisFileSystem | **0x14 (20)** | **4** | `subs #4` @0x637C | **1 fs::Path input buffer** @0x63AC–0x63D4 (audit) / @0x63B4–0x63C0 (matrix) | none observed | **YES — consistent** (see F7) |
| 51 OpenSaveDataFileSystem | **0x58 (88)** | **72** | `subs #0x48` @0x8C64 | **0** (raw struct); 2 field checks @0x8CB4/0x8CBC | none observed | **YES — consistent** (F7) |
| 18 | 0x10 (16) | 0 | (none) | 0 | — | (not in matrix) |
| 205 | 0x11 (17) | 1 | `cbz`→≥1 | 0 | — | (not in matrix) |
| 502 / 510 | 0x10 (16) | 0 | (none) | 0 | output object | (not in matrix) |
| 520 | 0x1c (28) | 12 | `subs #0xc` | 0 | — | (not in matrix) |
| 1400 | 0x11 (17) | 1 | `cbz`→≥1 | 0 | — | (not in matrix) |

¹ cmd 1: handler audit §4 lists guard `subs #8` (8 arg bytes); PHASE7 §5 confirms `0x5838 subs x8,x8,#8`. In-size = 16+8 = 24. ² cmds 7/10 not in the handler audit's 8-command descriptor set; only the matrix's client-side builder facts are available.
**Handle usage (honest scope):** across every fsp-srv command examined, **no copy/move-handle transfer instruction was observed** (matrix §4.4; handler audit shows none). The descriptor trailing block *encodes* object/handle counts but was **not** numerically decoded in any local report → fsp-srv per-command handle counts beyond "0 observed" are **NOT TESTED**.

### 3.3 nifm per-command descriptor/buffer/handle — **[doc / doc+bin]** (matrix §5; comparison has no such columns)

The nifm **client-comparison has no buffer-type, descriptor-byte, or handle-count columns at all** (its §5 is PM | cmd | client-evidence=UNKNOWN | server-handler-VMA). The **only** nifm descriptor data in any named input is the matrix's 5 rows:

| PM / cmd | client wrapper → builder (23.6.0 systemWeb VMA) | server handler (nifm VMA) | HIPC header | desc count | desc size | direction |
|---|---|---|---|---:|---|---|
| PM3 cmd 1 | `0x5de9a0` (w2=4, w3=1) → `0x74630` | switch `0x82440` → `0x82550` | `0x00000c0c00000006` | 1 (tag 0x1a) | constant 4 | UNKNOWN |
| PM3 cmd 5 | `0x5deb90` (w2=0x17c, w3=5) → `0x74630` | switch `0x82440` → `0x82a30` (`mov w8,#0x17c`) | `0x00000c0c00000006` | 1 (tag 0x1a) | 0x17c; **matches server immediate** | input (INFERRED from size match) |
| PM4 cmd 0 | table `0xb6a790`[0] `0x75c50` (w1=0) → `0x73a60` | switch `0x879d0` → `0x87b24` | `0x0000000c00000006` | 0 | n/a | none (header-only) |
| PM4 cmd 2 | `0x1d6080` (w1=2) → `0x73a60` | → `0x87a0c` | `0x0000000c00000006` | 0 | n/a | none |
| PM4 cmd 5 | `0x5df590` (w1=5) → `0x73a60` | → `0x87a6c` | `0x0000000c00000006` | 0 | n/a | none |

nifm handle usage: none observed (matrix §4.4). The ~93 remaining nifm commands have **no descriptor/buffer/handle data in any named input** → UNKNOWN.

---

## 4. The one hard cross-check that both sides allow: fsp-srv cmd 11 & 51

The matrix's fsp-srv server rows are "report-only" in *its* workspace (no FS.kip1). They are **binary-verifiable in this tree** via `FSP_SRV_HANDLER_INPUT_AUDIT.md` (which re-derived FS.kip1 `f4800749…`). Result — **consistent on every shared field**, once the F2 header convention is applied:

| Field | Matrix [doc] | Handler audit [V-cite] | Verdict |
|---|---|---|---|
| cmd 11 handler | `sub_6320` | `sub_6320` | ✓ |
| cmd 11 raw-min | 4 @`0x6380` | ≥4, `subs #4` @`0x637C`; in-size `0x14`=16+4 | ✓ (4 = 0x14−0x10 header) |
| cmd 11 buffer | 1 path-buffer descriptor @`0x63B4–0x63C0` | fs::Path input buffer @`0x63AC–0x63D4` | ✓ (1 path buffer) |
| cmd 11 constant | client `w3=0x301` | server stages `mov w8,#0x301` @`0x6334` | ✓ (two-sided 0x301 match) |
| cmd 51 handler | `sub_8C10` | `sub_8C10` | ✓ |
| cmd 51 raw-min | `0x48` @`0x8C68` | ≥0x48, `subs #0x48`; in-size `0x58`=16+72 | ✓ (0x48 = 0x58−0x10) |
| cmd 51 field checks | `0x8CB4` / `0x8CBC` | `0x8CB4` (≤6) / `0x8CBC` (≤1) | ✓ exact |
| cmd 51 buffer | 0 (raw struct) | no path buffer | ✓ |

This both **closes the matrix's own "FS.kip1 report-only, not re-verified" gap** (its C9/§9) using this tree's binary evidence, and **confirms F2**: the apparent size disagreements (4-vs-0x14, 0x48-vs-0x58) are the ±0x10 CMIF-header convention, not contradictions.

---

## 5. Inconsistencies flagged (classified)

### F1 — fsp-srv count **135 vs 136** → **documentation error (undercount), RESOLVED**
`ipc-fsp-srv-dispatch_v2` §4 + local `fsp_srv_cmdtable.json` (10,000 B) state **135**. `FSP_SRV_HANDLER_INPUT_AUDIT.md` §2.1 [V-cite] disassembles the out-of-range path (`0x55A8 cmp w4,#0x578; 0x55B0 b #0x13620`) proving command **1400 → `sub_13620`** → **136**. The matrix independently uses "136 total" (§3). So the binary (136), the handler audit (136) and the matrix (136) agree; the **local `ipc-fsp-srv-dispatch_v2` artifact (135) is the stale one.** Impact low (1 debug/wiper-class command).

### F2 — header layering: "**HIPC 8 B**" (matrix) vs "**16-byte CMIF in-header**" (audit) vs client **domain** framing → **genuine contract ambiguity, RESOLVED into a 3-layer model**
Verbatim evidence reconciles three layers: (a) **8-byte HIPC transport header** — matrix §4.1/C4 [doc+bin], one 64-bit store (`str x8`), corroborated by `IPC_ACQUISITION_COMPLETION.md` §4.4 [V-cite] (`0x0000000800000007`); (b) **client domain metadata** — matrix §4.2: `+0x00` domain marker `0x00100001`+objid, `+0x08` zero; (c) **16-byte CMIF/`SFCI` in-data header** at domain-base `+0x10`/`+0x18` (matrix §4.2) = the handler audit's "16-byte CMIF in-header" (`SFCI`+ver+cmd-id) [V-cite]. **Risk:** any raw-size comparison must state its layer, or client and server counts appear to differ by 8–16 bytes spuriously (exactly the cmd 11/51 case, §4). Left as *ambiguity* (terminology), now with an explicit layering model; the earlier "16-byte HIPC header" was a layer conflation the matrix corrected.

### F3 — nifm handler addresses **0x100 too high** → **documentation error (NSO offset/VMA convention), RESOLVED; the two inputs agree after correction**
`ipc-nifm-client-comparison`'s banner says "subtract 0x100," yet its §5 **table still prints the uncorrected values** (PM2 `0x81f50`, PM3 cmd1 `0x82650`, cmd5 `0x82b30`, PM4 cmd0 `0x87c24`, cmd2 `0x87b0c`, cmd5 `0x87b6c`). The matrix §5/§7 C1 prints the **corrected** values (`0x81e50`, `0x82550`, `0x82a30`, `0x87b24`, `0x87a0c`, `0x87a6c`). Difference = **exactly 0x100 on all six** [V-local arithmetic]. The matrix **re-derived** the corrected addresses on the local nifm binary (C1) [doc+bin]. Root cause = the Flat-NSO relation `file_offset = vaddr + 0x100` (`IPC_ACQUISITION_COMPLETION.md` §2.2). So the two inputs are consistent once the comparison's own banner is applied; the residual error is that the comparison **left uncorrected addresses in its table body**.

### F4 — nifm **client column UNKNOWN** in its named report → **version drift / missing-prerequisite, SUPERSEDED for 5 commands and actionable locally**
`ipc-nifm-client-comparison` extracted **0** client builders (verdict UNKNOWN) solely because its workspace (a Roblox/Rojo project, §2.4) contained no Switch binaries. **Counter-evidence:** (i) the matrix (F8) extracted 5 nifm client commands from the 23.6.0 systemWeb binary; (ii) that binary is present in **this** tree (`e671165c…`, recorded in `IPC_ACQUISITION_COMPLETION.md` §2.3 and matrix §2.1 — not re-hashed by me); (iii) the nifm server binary is present (`Firmware_23.6.0\titles\010000000000000f_nifm\`, and the matrix decompressed it locally: `c149c8dd…`/flat `c36ba0e9…`). So the UNKNOWN is an artifact-availability gap this tree closes — the basis for §7.

### F5 — nifm **56 vs 57 / PM3 cmd 3 gap** → **documentation error (self-inconsistent), UNRESOLVED, present in both inputs**
Both named inputs carry it: the comparison §4.2/§5 shows PM3 prose "57 commands (IDs 1–57)" but a 56-row table with **no command-3 row/handler**; totals reconcile to 98 implemented only if PM3 = 56. The matrix inherits the same baseline and does not resolve cmd 3. → **PM3 cmd 3 server handler = UNKNOWN**; the 98-vs-99 implemented count hinges on it. Needs a nifm-binary re-derivation.

### F6 — nifm dispatch baseline **carried-forward, not re-verified** → **UNKNOWN, PARTIALLY closed**
The comparison's 98/6 baseline is from `IPC_NIFM_DISPATCH.md` (not a named input) and explicitly un-reverified. **Partially closed:** the matrix §7 C1 independently re-derived the nifm **PM entry points and several handler addresses** on the local nifm binary (e.g. PM2 `0x81e50`, PM3 switch `0x82440`, PM3 cmd1 `0x82550`/cmd2 `0x826c0`/cmd5 `0x82a30`, PM4 switch `0x879d0`) [doc+bin]. The **full 98-row table and cmd-3 gap remain** un-reverified → UNKNOWN for the remainder.

### F7 — matrix fsp-srv cmd 11/51 vs local binary → **CROSS-CHECK EXECUTED: CONSISTENT** (not an inconsistency; the one positive reconciliation)
See §4. Both services' overlapping rows agree exactly after F2 normalization; this also validates the matrix's "report-only" fsp-srv data against this tree's binary.

### F8 — the two named inputs **disagree on whether nifm client builders are extractable** → **version drift (workspace-dependent), RESOLVED in the matrix's favor**
`ipc-nifm-client-comparison` (Task 5.0, 2026-12-28): "**0 nifm client command builders were extracted**," verdict UNKNOWN. `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` (Task 9.0, 2026-12-29) §6/§7 **C2** extracted 5 nifm client commands and explicitly states its correction "**supersedes**" the "nifm client builders not extracted / join UNKNOWN" claim — because the Task-9.0 workspace had the 23.6.0 applet binaries the Task-5.0 workspace lacked. A clean, dated supersession between the two task inputs; the divergence is availability, not a true contract conflict.

### F9 — provenance / version drift in the fsp-srv dispatch artifacts → **version drift / provenance, recorded (no substantive conflict surfaced)**
(a) The matrix is self-labelled **Task 9.0 / 2026-12-29**, not "Phase 3" as the prompt attributes it (§1.4). (b) The matrix cites, as its fsp-srv source, **`PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md`** (`57e81f07…`, 37,672 B) and **`fsp_srv_cmdtable.json`** (`fb798b18…`, 11,996 B) — both **different** from the local `PHASE7_FSP_SRV_DISPATCH_DECODE.md` (`ca960a9e…`, 36,965 B, = slug `ipc-fsp-srv-dispatch_v2`) and local `fsp_srv_cmdtable.json` (`ac3b5076…`, 10,000 B). The local pair is the **135-count** generation; the `_v2.md`/larger-json pair is **136-aligned**. (`fsp_pr_ldr_cmdtable.json` is byte-identical across both: `4f68b2ed…`.) No *factual* conflict emerged (both describe dispatcher `0x5580`, FS.kip1 `f4800749…`, cmd 11/51 identically); the drift is in count (F1) and artifact versioning only.

**Out of scope but recorded:** the matrix's third correction (bsdsocket `x2` = message-context object, not the client descriptor; obtained via ctx vtable `+0x10`) is a buffer/handle-type misclassification the matrix fixed — **bsdsocket**, outside nifm/fsp-srv scope.

---

## 6. VERIFIED / INFERRED / NOT TESTED / UNKNOWN

**VERIFIED (firsthand this task)** — SHA-256 + size of all local inputs (§1.1–§1.2) and of both downloaded upstream reports (§1.3); the local `ipc-fsp-srv-dispatch_v2` alias is intact (hash matches handler audit); the 0x100 nifm-address arithmetic (F3); the fsp-srv cmd 11/51 matrix↔handler-audit field-by-field agreement (§4); absence of both reports locally and their presence upstream.

**V-cite (binary-derived in a local hash-verified report; not re-run by me)** — fsp-srv 136 count (F1); §3.2 per-command descriptors/buffers; the HIPC-8/CMIF-16 layers (F2); the Flat-NSO `+0x100` relation (F3); local presence of the 23.6.0 nifm client binaries (F4).

**doc / doc+bin (held verbatim; document-level unless matrix-script-verified on hash-matching binaries)** — the nifm server table and PM structure (comparison §5, carried-forward); the 5 nifm matrix rows and their client builders (matrix §5/§6, doc+bin); the matrix's nifm-address re-derivation (F6, doc+bin).

**NOT TESTED** — any new disassembly (none this task); fsp-srv per-command copy/move handle counts (descriptor trailing block not numerically decoded anywhere); the matrix's HIPC wire descriptor type/alignment encoding (its §4.3 leaves it UNKNOWN); Nintendo authenticity / console attribution.

**UNKNOWN (stopped per rule; not substituted)** — nifm client side for the ~93 commands outside the matrix sample (F4); nifm PM3 cmd 3 and the 56-vs-57 count (F5); the un-reverified remainder of the nifm server table (F6); fsp-srv client side for the ~131 commands outside the matrix sample; which commands are actually sent at runtime (no console).

---

## 7. Recommendation — re-derive **`nifm`** first

**Re-derive `nifm` first:** extract the full nifm client builder set from the local 23.6.0 `systemWeb`/`openWeb` `main` NSOs (`e671165c…` / `73858093…`, present here) and re-derive the nifm **server** command table from the local nifm `main` (`010000000000000f`, present at `Firmware_23.6.0\titles\010000000000000f_nifm\`).

Evidence-based rationale:
1. **nifm is the weaker side on every axis.** Its named client-comparison is UNKNOWN with 0 builders (F4); its server baseline is carried-forward-not-reverified (F6); it carries an unresolved internal 56-vs-57 / PM3-cmd-3 gap (F5); and the two named inputs even **disagree** about it (F8). fsp-srv's dispatch side is binary-verified (136, F1) with cmd 11/51 two-sided-consistent (§4).
2. **The blocker nifm declared is present here.** The comparison's UNKNOWN rests entirely on "23.6.0 client binaries unavailable" — those binaries, and the nifm server binary, are in this tree (F4). Re-derivation is immediately actionable with no new acquisition; the matrix already proved 5 nifm client commands extract cleanly here.
3. **It closes the most findings for the least cost:** resolves F4 and F5, closes F6's remainder, and validates F8 — all from binaries already on disk.
4. **Secondary (cheap):** extend the §4 cross-check to the matrix's remaining fsp-srv client rows (cmds 1,7,10) and formally fold the 136 correction into the local `fsp_srv_cmdtable.json`/`PHASE7_FSP_SRV_DISPATCH_DECODE.md` (F1/F9), since the local 135-generation artifact is the stale one.

`fsp-srv` is **not** recommended first: its dispatch side is the best-verified surface in the whole input set; its open item (client side for the un-sampled commands) is lower-value than closing nifm's double-sided UNKNOWN.

---

## 8. Counter-evidence & missing prerequisites

- **Against trusting the reports as byte-truth:** the nifm comparison states outright that **no claim in it is byte-verified**; fsp-srv server rows in the matrix are report-only there. Precedent that upstream text can be wrong: the handler audit §2.4 showed `FSP_SRV_THREE_PATH_HANDLER_AUDIT`'s instruction claims not reproducing on the binary. Hence firm findings here are anchored to the local binary-verified handler audit (§4), and report-only claims are labelled.
- **Against the F4/§7 recommendation:** the 23.6.0 applet NSOs are compressed (flags 0x3f) and need LZ4 decompression (the matrix did this successfully → flat `713f0838…`); a 23.5.0→23.6.0 command-numbering drift (`IPC_ACQUISITION_COMPLETION.md` §9) could leave residual UNKNOWNs even after re-derivation.
- **Missing prerequisites:** a byte-level nifm *dispatch* re-derivation to resolve F5/F6; the matrix's `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.tsv` and `cmif_command_matrix_audit.py` (named in its §11, **not** fetched here — only the `.md` was retrieved); the HIPC wire descriptor encoding (undecoded in the matrix); fsp-srv per-command handle counts; the `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` body (F9) for a full count-reconciliation.

---

## 9. Safety / rules of engagement

Documentary audit over on-disk reports plus a **user-requested** read-only download of two Markdown reports from the project's own public GitHub repo (URL supplied by the user). The two files were quarantined, treated as untrusted data, read not executed. No disassembly, no firmware decryption, no console, no network target beyond the user-named repo, no access-control bypass. An earlier attempt to lift a sub-agent's quote limit was declined by auto-mode and abandoned (not re-routed); the user then provided the URL, under which the plain download proceeded. No Nintendo binary bytes are reproduced; binaries are referenced by hash only.

---

## 10. VERDICT

**PARTIAL — CONSISTENCY-MAPPED, with one clean two-sided cross-check and eight classified findings.**

The fsp-srv dispatch side is binary-grounded and self-consistent after F1 (136). The descriptor matrix's fsp-srv cmd 11/51 rows **cross-check consistent** against this tree's binary (§4, F7), which also resolves the header-size confusion (F2) as a layering artifact. The nifm side is only partially groundable: its named client-comparison is UNKNOWN (0 builders, F4), superseded for 5 commands by the matrix (F8); its server baseline is carried-forward with an unresolved PM3 cmd-3 / 56-vs-57 gap (F5, F6); and a 0x100 address-convention error (F3) plus artifact version drift (F9) are present but resolvable. Findings: **F1 doc-error/resolved; F2 contract-ambiguity/resolved-as-layering; F3 doc-error/resolved; F4 version-drift/superseded+actionable; F5 doc-error/open; F6 UNKNOWN/partially-closed; F7 consistent (cross-check); F8 version-drift/resolved; F9 version-drift+provenance/recorded.** No defect, crash, or jailbreak is claimed. Single recommended re-derivation: **nifm (client builders + server table) first.**

---

## 11. Self-review (required — Ian_04)

**(1) Requirement checklist vs the original prompt**

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Use `ipc-nifm-client-comparison` | **DONE** | §1.3 — retrieved verbatim (user URL), hashed `b365a8dd…`; read in full; findings F3–F8 cite it by section. |
| 2 | Use `ipc-fsp-srv-dispatch_v2` | **DONE** | §1.1 — local alias `PHASE7_FSP_SRV_DISPATCH_DECODE.md`, hashed `ca960a9e…`; reinforced by binary-reverified handler audit §1.2. |
| 3 | Use `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` (Phase 3) | **DONE (attribution noted)** | §1.3 — retrieved verbatim, hashed `da616508…`; §1.4 notes it is a Task-9.0/2026-12-29 artifact, not Phase 3. |
| 4 | Compare descriptor counts / buffer types / handle usage, nifm & fsp-srv | **DONE (bounded)** | §3.1–§3.3 + §4; fsp-srv [V-cite] with numbers; nifm from the matrix's 5 rows; un-sampled commands marked UNKNOWN; handle counts honestly "0 observed / not decoded." |
| 5 | Flag every inconsistency, client vs dispatch | **DONE within held evidence** | §5 F1–F9 (F7 is the consistency pass). |
| 6 | Classify each: doc error / version drift / contract ambiguity / UNKNOWN | **DONE** | §5 each finding carries a class; §10 recap. |
| 7 | Recommend one service to re-derive first + why | **DONE** | §7 — nifm, four-point rationale grounded in local artifact presence. |
| 8 | Defensive, evidence-based | **DONE** | §6 tiers; §8 counter-evidence; no vuln (§10). |
| 9 | Address convention per address; no mixing | **DONE** | §0; conventions tagged per report; F2 layering; F3 the 0x100 artifact. |
| 10 | Filename/build/size/SHA-256; identity classes separate | **DONE** | §1 — all inputs hashed firsthand this task; authenticity/attribution NOT TESTED. |
| 11 | Separate VERIFIED/INFERRED/NOT TESTED/UNKNOWN | **DONE** | §6 with explicit tiers incl. [V-cite]/[doc]/[doc+bin]. |
| 12 | No vuln from pattern alone; no unproven claim | **DONE** | §10 — none claimed; report-only vs binary-verified labelled. |
| 13 | No destructive/unauthorized testing | **DONE** | §9 — user-requested public download only. |
| Out | Deliver `IPC_NIFM_FSP_DESCRIPTOR_CONSISTENCY.md` + summary + checklist | **DONE** | this file; §12; §11. |

**(2) Verification of my own numbers.** Every SHA-256/size in §1 I recomputed this task with `Get-FileHash` (local files and both downloaded reports). The 0x100 differences in F3 I computed from the two reports' own address tables. The §4 cross-check compares the matrix's verbatim rows against the local handler audit's disassembly. I did **not** re-run any disassembly; fsp-srv descriptor numbers are the handler audit's [V-cite], and I say so. nifm numbers are the matrix's/comparison's; I did not re-derive them and labelled them [doc]/[doc+bin].

**(3) Verdict vs evidence.** PARTIAL matches the evidence: one service's dispatch side is binary-solid with a passing cross-check; the other's client side is UNKNOWN in its own named report. No defect asserted. Resolved findings (F1,F3,F7,F8) rest on binary or arithmetic; open ones (F5) and partially-closed ones (F6) are marked.

**(4) Fixed what I could; listed what I couldn't.** Fixed/closed: F1 (136 on binary), F2 (layering model), F3 (exact 0x100 arithmetic), F7 (two-sided cross-check), F8 (supersession). Could not fix (listed openly): F5 (PM3 cmd 3 / 56-vs-57 — needs nifm binary), F6 remainder, the un-sampled nifm/fsp-srv commands, fsp-srv handle counts, the HIPC wire encoding, and the `_v2.md`/TSV artifacts not fetched (§8) — all left UNKNOWN/NOT TESTED, not guessed.

**(5) This section present.** Yes.

---

## 12. Plain-language summary

1. Of the three named sources, one (the **fsp-srv dispatch decode**) is in this project folder and I checked its fingerprint; the other two (a **nifm client-vs-server comparison** and a **CMIF descriptor matrix**) live in the project's public website repo. You gave me that repo's address, so I downloaded both and read them in full.
2. The strongest result: the descriptor matrix's two overlapping file-system commands (**open-BIS** and **open-save-data**) line up **exactly** with what this project's own binary analysis found — same handler code, same length checks, same path-buffer — once you account for a 16-byte header that one report counts and the other doesn't. That header confusion ("8 vs 16 bytes") is really three *different* headers stacked together, now spelled out.
3. I found and classified nine items. Highlights: fsp-srv actually has **136** commands, not the 135 one file prints (already fixed on the binary); several nifm addresses were "0x100 too high" and the two reports now agree once you apply the stated fix; and — most telling — the **two named reports disagree about nifm**: the older one couldn't read any app code (it was run in the wrong folder, with no Switch files) and said "unknown," while the newer one *did* read 5 nifm commands. The newer one wins.
4. My recommendation: **re-do nifm first.** The report that gave up on it did so only because it lacked the app binaries — and those binaries (plus the nifm service binary) are sitting in this folder. Redoing nifm is easy here and clears up the most unknowns, including a spot where the nifm command list disagrees with itself (does it have 56 or 57 commands?). fsp-srv is already the solid one.
5. **No security hole, crash, or jailbreak is claimed.** This is a map of where the reports agree, where they don't, and what to check next — with every gap marked honestly instead of filled in.
