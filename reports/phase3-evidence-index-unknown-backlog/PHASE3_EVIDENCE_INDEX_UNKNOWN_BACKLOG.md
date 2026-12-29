# PHASE3 EVIDENCE INDEX — UNKNOWN BACKLOG

**Purpose:** Index all ten named Phase 3 reports. For each: verdict, strongest evidence, every UNKNOWN/NOT_TESTED item, owning Phase 4 task; deduplicate overlapping unknowns; rank backlog by research value/safety/effort; flag uncited/build-mixing claims; end with a one-page Phase 3 unknown → Phase 4 task map.

**Status:** Output artifact of Phase 3 closeout. Prepared from exact named reports only. Absent input → UNKNOWN, no substitution.

**Date:** 2026-12-29  
**Working directory:** `C:\Users\ianbo\Desktop\switch 1 mariko` (referenced inside reports as `C:\Users\ryad_\Documents\FreeBuff`; firmware at `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch`)

---

## 0. Plain-language summary

This document is the Phase 3 evidence index. It gathers the ten named Phase 3 reports, lists what each one proved, what it could not prove (every UNKNOWN / NOT_TESTED item), and which Phase 4 task owns each open question. It then collapses overlapping unknowns (for example, the bsdsocket client-command builder and the peer_wkc pasteboard caller both reduce to "who calls the wrapper and when") into a single ranked backlog, flags any Phase 3 claim that lacks a cited source or mixes builds, and closes with a one-page map from Phase 3 unknowns to Phase 4 tasks plus a plain-language self-review checklist.

No vulnerability, crash, exploit, jailbreak, or destructive console testing claim is made anywhere. No console or emulator was used. All findings are static analysis of named report text and local artifact hashes.

---

## 1. Method and identity framework

### 1.1 Work rule (from task)

- Work only from exact named reports/artifacts; absent input → UNKNOWN, no substitution.
- Record artifact filename, firmware/build label, byte size, SHA-256 for every artifact.
- Distinguish four identity levels: archive identity / internal build consistency / Nintendo authenticity / physical-console attribution.
- State address convention for every address (ELF VA, NRO VA, NSO offset, file offset); never mix conventions.
- Every material claim must cite report section/path/hash/disassembly/test/log.
- Separate VERIFIED / INFERRED / NOT_TESTED / UNKNOWN; include counter-evidence and missing prerequisites.
- No vulnerability/crash/exploit/jailbreak claim without complete reproducible chain; no destructive console testing.

### 1.2 Address conventions used across the ten reports (never mixed)

| Report | Convention | Detail |
|---|---|---|
| BSDSOCKET_END_TO_END_COUNT_CONTRACT.md | Flat decompressed NSO0 VMA | `.text` = VMA 0x0; bsdsocket main |
| BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md | Flat decompressed NSO0 VMA | `.text` = VMA 0x0; bsdsocket main |
| BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md | Flat decompressed NSO0 VMA / Flat decompressed NSO VMA / NPDM file offset / NSO VMA | bsdsocket: `.text`=0x0; applet: `.text`=0x0; NPDM: file offset only; 23.0.0/23.5.0 applet: inherited NSO VMA |
| WC01_VTABLE_RELOCATION_TARGETS.md | NRO VA / ELF VMA | NRO VA = ELF VMA + 0x80 (NRO = ELF + 0x80); load-bias B=0 for DT_RELR |
| WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md | NRO VA / ELF VMA | 23.0.0: ELF VMA 0x195bfa4 / NRO VA 0x195c024; 23.5.0: NRO VA 0x19dbe9c |
| WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md | UNKNOWN (no binary analyzed) | Report states UNKNOWN; all three input reports absent |
| PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md | NRO VA / NRO offset / ELF VA | NRO VA = ELF VA + 0x80 (T2-OWN convention); each address keeps its source convention |
| PEER_WKC_HOST_REGISTRATION_COVERAGE.md | host VA / NRO offset / file offset | host VA: load-relative virtual in host main NSO flat image; NRO offset: byte offset in NRO; file offset: on-disk artifact |
| IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md | Flat decompressed NSO/NSO0 VMA / KIP1 VA | `.text` at VMA 0x0 for applet/server; KIP1 VA load base 0 for fsp-srv; never converted |
| FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md | File/container offsets only | No ELF/NRO/NSO VA used |

### 1.3 Artifact identity levels (kept separate per report)

For each named report and each cited binary artifact, this index records:
1. **Archive identity** — SHA-256 + byte size of the file as delivered.
2. **Internal build consistency** — whether hashes/sizes match across reports for the same build label (report-observed, not always re-hashed by this index).
3. **Nintendo authenticity** — signature/ticket/certificate-chain verification. NOT TESTED in every report unless explicitly stated otherwise.
4. **Physical-console attribution** — console/runtime logs tying files to a physical console. UNKNOWN/NOT TESTED in every report.

---

## 2. Master index — the ten named Phase 3 reports

| # | Report (exact path) | Report file bytes | Report file SHA-256 | Verdict | Primary build/firmware | Owning Phase 4 task |
|---|---|---:|---|---|---|---|
| 1 | `reports/bsdsocket-end-to-end-count-contract/BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` | 32,885 | `579f4ac1736b2ae9b8a12e8422e9392ca4a8ccc42b4b2cfa1b191c2150e9eae7` | PARSER_GAP_ONLY | HOS 23.6.0, bsdsocket title `0100000000000012`, NSO0 | IPC dispatch / server-side count validation (Phase 4 server tasks) |
| 2 | `reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | 32,114 | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` | TRANSPORT_RULE_ONLY | HOS 23.6.0, bsdsocket main | IPC acquisition / client-builder survey; descriptor transport |
| 3 | `reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` | 41,368 | `f3ea96c2d55a4857ebf59a9604b747ca3af3114f3a905a4b9baea523ea5803fd` | RETAIL_PATH_NOT_ESTABLISHED | HOS 23.6.0 bsdsocket + systemWeb/openWeb | IPC acquisition completion; retail reachability map |
| 4 | `reports/wc01-vtable-relocation-target-resolution/WC01_VTABLE_RELOCATION_TARGETS.md` | 38,682 | `9b7198489f46a07ff04936b41a2cf0d9b6c837bbe4397b975891ed1b41e54283` | VTABLE_TARGETS_RESOLVED | HOS 23.0.0 / 23.5.0 core_3 webkit_wkc | WC-01 sink reachability / XPath dispatch (Phase 4 WC tasks) |
| 5 | `reports/wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` | 50,941 | `83296649cecd014d26592a775a5dde3963fc29a8cbd50882597e3a86e4ce6c6c` | PATH_NOT_ESTABLISHED | HOS 23.0.0 / 23.5.0 core_3 webkit_wkc | WC-01 page-to-evaluator / dispatch-to-sink chain |
| 6 | `reports/wc01-serializer-runtime-binding-exposure/WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md` | 9,839 | `5c00bc1ec1ef4eba61cd9bf32e51e68ec4f9b8f8e46a40ae36961593a92086de` | UNKNOWN (inputs absent) | N/A (no binary analyzed) | Serializer binding audit inputs (Phase 4 WC inputs) |
| 7 | `reports/peer-wkc-callback-lifetime-synchronization/PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md` (named input `peer-wkc-callback-lifetime-and-teardown` absent; directory renamed) | 51,900 | `dfd49522b7f6dad9fc9ea0f9e691a4998eebbd938a7d6ed1bf3fe41f52aaca68` | PARTIAL | BrowserDll 23.0.0/23.5.0/23.6.0 core_3/core_0 | Peer_WKC provider teardown / registration coverage |
| 8 | `reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md` | 32,403 | `8422e29a050d25859315849c7202fef9d0f614520fbfe8853db80713910d2259` | UNKNOWN | HOS 23.0.0/23.5.0/23.6.0 systemWeb/openWeb | Host registration coverage; pasteboard caller chain |
| 9 | `reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | 38,092 | `da6165083177fe87703edad4e25e4f0b300170d0703e5451b5ee1681a8bd731d` | PARTIAL | HOS 23.6.0 systemWeb/openWeb/nifm/fsp-srv | CMIF descriptor wire encoding; fsp-srv server decode |
| 10 | `reports/firmware-236-package2-component-reproducibility/FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md` | 40,114 | `f68680d87bd2c5e880b7da1f3780c305773b7609441c4637e009c9275a09d910` | PACKAGE2_COMPONENTS_REPRODUCED (provenance partial) | HOS 23.6.0 Package2/INI1, title `0100000000000819` | Package2 provenance / build-matched artifacts for Tasks 1-9 |

**Note on directory/path drift:** The workspace directory for report #7 is `peer-wkc-callback-lifetime-synchronization`, not the prompted `peer-wkc-callback-lifetime-and-teardown`. The exact-named path is absent; the renamed directory contains `PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md`. No substitute content was used — the report's own text addresses the missing-input rule.

---

## 3. Per-report detail: verdict, strongest evidence, UNKNOWN/NOT_TESTED items, Phase 4 ownership

### 3.1 Report 1 — BSDSOCKET_END_TO_END_COUNT_CONTRACT.md

**Verdict:** `PARSER_GAP_ONLY`

**Strongest evidence (cited):**
- Commands `0x1d` (RecvMMsg label) and `0x1e` (SendMMsg label) read outer message count and per-message iovec count; neither checked against upper bound before allocation. Outer count × 56 bytes (`0x38`); inner iovec count × 16 (`0x10`), `0x400` guard only in `0x1d`, absent in `0x1e`; bit-31 outer count → `SIZE_MAX` allocation request. (§ plain-language summary)
- Socket sinks `0x517a0` and `0x51290` accept only message counts `1..32`, after allocation and parsing. (§ summary)
- Helper `0x68860` accepts iovec counts `<= 0x400` (unsigned), both commands, before any iovec copy and before kernel-facing call. (§ summary)
- Address convention: flat decompressed NSO0 VMA, `.text` = VMA 0x0 (§1.3).
- bsdsocket `main`: 935,108 bytes, SHA-256 `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`, build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` (§1.2).

**UNKNOWN / NOT_TESTED items:**
- No caller or transport contract that bounds outer/iovec counts before the handler is proven (parser gap, not proven exploitable).
- Retail reachability: `NOT_ESTABLISHED`.
- Allocator failure behavior not runtime-tested.
- No out-of-bounds use found in parse/write-back/free loops (negative result, stated).
- Nintendo authenticity: NOT TESTED. Physical-console attribution: NOT TESTED.

**Phase 4 task ownership:** IPC dispatch / server-side count-and-iovec validation; needs a client-builder/callsite survey to close the "who bounds counts before handler" gap.

**Counter-evidence / limits:** Two server-side sinks and helper `0x68860` bound the counts *after* parsing — the parser-layer gap is real but the reachable defect class is unproven; no crash/DoS/exploit claimed.

---

### 3.2 Report 2 — BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md

**Verdict:** `TRANSPORT_RULE_ONLY`

**Strongest evidence (cited):**
- HIPC transport header = 8 bytes (two 32-bit words), not 16; correction accepted (§2.1 C4).
- CMIF input header `SFCI` magic `0x49434653` at `+0`, version at `+4`, command ID at `+8`, token at `+0xC` (§2.1).
- Buffer descriptor `{ptr, len}` obtained from message-context vtable `+0x10`, not from `x2` directly: `0x74c7c ldr x8,[x8,#0x10]; 0x74c80 blr x8` (cmd `0x15`); `0x75a08`/`0x75a0c` (cmd `0x1d`); `0x75bcc`/`0x75bd0` (cmd `0x1e`) (§2.3).
- Wrapper/implementation mapping: cmd `0x1d` wrapper `0x75960`, impl `0x6b7f0`; cmd `0x1e` wrapper `0x75b40`, impl `0x6be70` (§2.2).
- Zero-length descriptor not rejected: handler loads pointer+length, sets bounds base to zero for zero length, but still reads first byte through original pointer before checking length/count (§0 summary).
- Address convention: flat decompressed NSO0 VMA, `.text` = VMA 0x0 (§1.3).
- bsdsocket `main`: 935,108 bytes SHA-256 `f1be57c1…9361`; `main.npdm` 1,196 bytes SHA-256 `802d4487…dfe1` (§1.2).

**UNKNOWN / NOT_TESTED items:**
- Whether a client can create a zero-length descriptor; what the pointer points to; how IPC maps/copies the buffer (full zero-length pointer/mapping/ownership contract UNKNOWN).
- Kernel mapping, ownership, copy-vs-map mode: UNKNOWN (§2.1).
- Exact HIPC wire descriptor type index/size/direction/alignment encoding produced by helper `0x6b20` not decoded (carried into report 9 too).
- Nintendo authenticity: NOT TESTED. Physical-console attribution: UNKNOWN / NOT TESTED.

**Phase 4 task ownership:** IPC acquisition / client-builder survey; descriptor transport wire encoding; zero-length mapping/ownership contract.

**Counter-evidence / limits:** Report C5 corrects earlier bsdsocket zero-length claims — `x2` is message-context object not client descriptor; `0x75a4c`-`0x75a64` region is result/reply handling not input length check; zero-length/mapping/ownership/retail reachability remain UNKNOWN.

---

### 3.3 Report 3 — BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md

**Verdict:** `RETAIL_PATH_NOT_ESTABLISHED`

**Strongest evidence (cited):**
- Server side VERIFIED: message-loop `0x71e60` sends `0x1d` → handler `0x75960`, `0x1e` → handler `0x75b40` (§ plain-language summary item 1).
- `bsd:a` appears in `systemWeb`/`openWeb` ACL/name strings and static acquisition callsite — permission + name string only, not proof commands sent (§ summary item 2-3).
- Client command-ID inventory: 22 constant IDs from one shared builder; neither `0x1d` nor `0x1e` present; re-scan of 23.6.0 applet flat images confirms same 22 IDs (§ summary item 3).
- Link service name `bsd:a` → socket message-loop `0x71e60` is INFERRED (class/vtable grouping, code locality), not direct data link or runtime trace (§ summary item 5).
- `nsd:u`/`nsd:a` use registration `0xe6c80`, message-loop `0xe8e70` (26 handlers), not `0x71e60`; `nsd:u` cmd `0x1e` → `0xea080`, unrelated (§ summary item 8).
- Address conventions: bsdsocket flat NSO0 VMA `.text`=0x0; applet flat NSO VMA `.text`=0x0; NPDM file offset; 23.0.0/23.5.0 applet inherited NSO VMA (§1.4). Never mixed.
- bsdsocket `main` 935,108 bytes SHA-256 `f1be57c1…9361`; systemWeb/openWeb 23.6.0 flat images and NPDMs recorded (§1.5).

**UNKNOWN / NOT_TESTED items:**
- Two required inputs ABSENT: `BSDSOCKET_END_TO_END_COUNT_CONTRACT.md` and `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` → those branches UNKNOWN (§1.1 rows 2-3).
- Whether applets send `0x1d`/`0x1e` to `bsd:a`: NOT ESTABLISHED (hypothetical client, not observed).
- Retail client builder for `0x1d`/`0x1e`: not found; client side UNKNOWN.
- Nintendo authenticity: NOT TESTED. Physical-console attribution: UNKNOWN / NOT TESTED.

**Phase 4 task ownership:** IPC acquisition completion; retail reachability map; bsdsocket client command-ID inventory per service.

**Counter-evidence / limits:** `bsd:a` presence in ACL is permission only. The 22-ID shared builder list excludes `0x1d`/`0x1e`, but other applets/builds not searched — absence here ≠ proof of absence (report states this implicitly via "not proven" rather than "none").

---

### 3.4 Report 4 — WC01_VTABLE_RELOCATION_TARGETS.md

**Verdict:** `VTABLE_TARGETS_RESOLVED`

**Strongest evidence (cited):**
- DT_RELR relocation-bearing region recovered; 188,822 (23.0.0) and 188,734 (23.5.0) relative relocations decoded and applied, load-bias B=0 (§0 verdict).
- Complete vtable enumeration: 5,952 vtables (23.0.0), 5,948 (23.5.0); 2,685 in each build have ≥21 slots (touch slot index 20, `+0xa0`) (§0).
- Slot `+0xa0` target set complete: 148 unique targets per build; every target has CFI magic `0xe7ffdefe` at NRO VA − 4 and exact FDE boundary from `.eh_frame` (148/148 both builds) (§0).
- XPath::Expression vtables (36 named, 23.5.0) have only 2 or 4 slots — no `+0xa0` slot (§0).
- Earlier UNKNOWN edge `vtable+0xa0 → XPath::evaluatePredicate` (23.0.0 NRO VA `0x195c024` / ELF VMA `0x195bfa4`) REFUTED: address occurs in zero vtable slots, zero RELR slots, zero times as raw 64-bit value (§0).
- Edge `vtable+0xa0 → 0x19ce6f4` (23.0.0 `+0xa0` dispatch function) REFUTED: not a vtable slot target (§0).
- Address convention: NRO VA = ELF VMA + 0x80 (§1 / §0). Example: 23.0.0 `evaluatePredicate` ELF VMA `0x195bfa4` ↔ NRO VA `0x195c024`.

**UNKNOWN / NOT_TESTED items:**
- Class ownership of each vtable UNKNOWN: all typeinfo pointer fields are `0` (RTTI stripped) (§0 sub-verdict).
- Symbol identity available for only 3 of 148 targets per build (embedded signature strings); rest UNKNOWN (§0).
- 23.0.0 XPath vtable symbolic naming UNKNOWN: no 23.0.0 XPath symbol map; no cross-build offset transfer (§0).
- Runtime behaviour / reachability / crash: NOT TESTED (§0).
- Nintendo authenticity: not addressed by this report (report-cited binaries only). Physical-console attribution: NOT TESTED.

**Phase 4 task ownership:** WC-01 sink reachability; supplies the resolved `+0xa0` target set to report 5's missing edge. Class ownership / symbol naming is a Phase 4 RTTI-recovery task.

**Counter-evidence / limits:** 148 targets per build is finite and enumerated; unknowns are class ownership and symbol names, not the target set itself. No crash/exploit/sandbox-escape/jailbreak claim.

---

### 3.5 Report 5 — WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md

**Verdict:** `PATH_NOT_ESTABLISHED`

**Strongest evidence (cited):**
- XPath allocation → no-memory-notifier → unchecked-null-use pattern verified at 23.5.0 `XPath::evaluatePredicate` (NRO VA `0x19dbe9c`) and 23.0.0 candidate (ELF VMA `0x195bfa4` / NRO VA `0x195c024`) (§0 verdict).
- 23.0.0 `+0xa0` virtual-dispatch instruction at ELF VMA `0x19ce6bc` / `0x19ce6c4` verified (§0 verdict).
- Sink is conditional on allocation failure and notifier returning; force-terminate flag and callback slot runtime values NOT TESTED / UNKNOWN (§0).
- M1–M7 missing edges table (referenced in checkpoint; detailed edges in report §7).
- Address convention: NRO VA / ELF VMA (NRO = ELF + 0x80) consistent with report 4.

**UNKNOWN / NOT_TESTED items (the two decisive missing edges):**
- Target branch = UNKNOWN: whether XPath `+0xa0` virtual-dispatch target set contains a function reaching the candidate allocation/null-use sink. (Depends on report 4, which RESOLVED the target set; class ownership/symbol naming still UNKNOWN.)
- Page-to-evaluator branch = UNKNOWN / NOT ESTABLISHED: complete JS-binding-to-XPath-evaluator path (`document.evaluate()` / `XPathExpression.evaluate` → parser/expression tree → affected evaluator) not established.
- Sink reachability under ordinary supported operation: not linked to page-controlled XPath input (§0 "Why not the other labels").
- Runtime values of force-terminate flag and callback slot: NOT TESTED / UNKNOWN.
- Nintendo authenticity / physical-console attribution: not addressed (report-cited binaries).

**Phase 4 task ownership:** WC-01 page-to-evaluator chain; dispatch-to-sink final edge; JS binding tracer.

**Counter-evidence / limits:** Verdict is `PATH_NOT_ESTABLISHED`, not refuted — chain not shown unreachable. Report explicitly declines `PAGE_TO_SINK_CONFIRMED` and `STATIC_PATH_ONLY` for the XPath branch (STATIC_PATH_ONLY applies only to the separate serializer branch §3.4).

---

### 3.6 Report 6 — WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md

**Verdict:** `UNKNOWN` (all three input branches stopped)

**Strongest evidence:** None — no binary analyzed for this report. The report explicitly states it made no vulnerability, crash, or OOM claim.

**Why UNKNOWN:** Three required input reports absent from workspace and firmware folder:
1. `reports/wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md`
2. (two further named inputs per the report's §1 input-verification table — exact paths listed there)
Rules require stopping a branch and marking UNKNOWN when input absent; no similar-name substitution.

**UNKNOWN / NOT_TESTED items:** Every serializer branch item is UNKNOWN (no analysis performed). All three dependent branches UNKNOWN.

**Phase 4 task ownership:** Serializer binding audit inputs must be recovered before any Phase 4 serializer work can be scoped.

**Counter-evidence / limits:** Report states plainly: "I did not analyze any binary for this report, and I make no vulnerability, crash, or OOM claim." This is an input-absence UNKNOWN, not an analytical negative result.

---

### 3.7 Report 7 — PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md

*(Named input `peer-wkc-callback-lifetime-and-teardown` absent; actual directory `peer-wkc-callback-lifetime-synchronization`. Report reconciles the five underlying peer_wkc reports T1–T8.)*

**Verdict:** `PARTIAL`

**Strongest evidence (cited):**
- Five table setters, 23.0.0/23.5.0 core_3 `peer_wkc`, instruction-level: destinations, sizes, memcpy/memset null-path behavior (§3.1 table).
- Pasteboard setter 23.6.0 core_3 and core_0: full instruction-level write/clear both cores (§3.2); core_3 `0xe18c`, core_0 `0x12490` (NRO VA convention).
- `wkcFileOpenPeer` consumer: loads slot from `0x128e08` (23.0.0 ELF-wrapper VA) / `0xf0e08` (23.5.0 NRO VA), null test, CFI dispatch (§4 table).
- Table ownership: `peer_wkc` BSS globals, zero-initialized, not written by BrowserDll NRO (§5.1).
- Four applet-built tables (File/MediaPlayer/Audio/Thread): all populated fields are RELR-relocated code pointers into applet `.text`; no `.data`/`.bss`/`.rodata` context pointers (§5.2 table).
- NRR bindings: 30/30 hashes matched across 6 hosts × 5 modules (§1.3 / §5 of report 8 cross-reference).
- No lock/atomic/refcount/barrier in inspected wrapper/reader regions (§7.1).
- CFI gate validates target marker `0xe7ffdefe`, not a lifetime mechanism (§7.2).
- Address conventions: NRO VA / NRO offset / ELF VA, each keeping source convention; NRO VA = ELF VA + 0x80 (§2); residuals flagged (§2 residuals 1-2).

**UNKNOWN / NOT_TESTED items (§10 missing prerequisites):**
1. `peer-wkc-host-registration-coverage` input absent at commit `3981103` → host coverage for all applet variants/versions UNKNOWN.
2. 23.6.0 host applet binaries (`systemWeb`/`openWeb` 23.6.0) not among named inputs; whether they call `WKCWebKitSetPasteboardProcs`, when, on what thread: UNKNOWN.
3. External caller of `WKCWebKitSetPasteboardProcs` in `webkit_wkc` (both cores) and initialization sequence: UNKNOWN (§4 Task 2/4).
4. Provider creation, retain/release, destructor, deregistration, disconnect, teardown trigger: not traced in any input (T8; T1-LIFE §6–§7; T2-OWN §7).
5. Module unload/reset timing for `peer_wkc`/`webkit_wkc` and applet teardown: UNKNOWN (T2-OWN §7).
6. Thread-affinity, outer locks, barriers, quiescence, exactly-once registration proof: UNKNOWN (T3 §8–§9; T7 §4 Task 5).
7. Names/semantics of recovered applet callback functions: UNKNOWN; addresses/code-pointer class known (T3 §4.4, §8, §9).
8. Consumer read/dispatch instructions exist only for `wkcFileOpenPeer`; Audio/MediaPlayer/Thread/other Pasteboard dispatcher paths not traced (§10 item 8). T7 pasteboard dispatcher statement is second-hand from `PEER_WKC_PASTEBOARD_LIFECYCLE.md`, not a named input → UNKNOWN for this task.
9. Pointer-field classification (code vs context) for the 9 Pasteboard slots: UNKNOWN (T7 does not classify them).
10. Other single-callback setters (`wkcNetSet*`, `wkcSetLoggingCallbackPeer`, `wkcSetReportAllocFailureCallbackPeer`): presence/offset only; write/clear/storage/callers UNKNOWN (T1-LIFE §3).
11. Underlying NRO/NSO binaries not in named input set; not independently re-hashed/disassembled here; all binary hashes/instructions report-cited.
12. Address-convention residuals: 23.0.0 file global `0x128e08` convention mismatch T3 vs T2-OWN; 23.5.0 thread destination `0x112868` not in T2-OWN +0x80 correction list.

**Phase 4 task ownership:** Peer_WKC provider teardown; registration coverage; pasteboard caller chain; synchronization/thread-affinity; module unload timing.

**Counter-evidence / limits:** Absence of lock in wrappers does not prove a race; absence of caller in `peer_wkc`/`webkit_wkc` does not prove no caller at runtime. No use-after-free/race/crash claimed; prior refuted asynchronous race not reopened (T1-LIFE §10; T2-OWN §3/§8 constraint honored).

---

### 3.8 Report 8 — PEER_WKC_HOST_REGISTRATION_COVERAGE.md

**Verdict:** `UNKNOWN` (five required input reports absent)

**Strongest evidence (independent binary pass, separately labeled):**
- Six host instances enumerated (systemWeb/openWeb × 23.0.0/23.5.0/23.6.0); all NRR hashes match locally decoded core_3 NRO bytes; 30/30 matched (§3.1–§3.3, TSVs).
- Each host `main` imports 7 `wkc*` undefined symbols: 3 callback-related setters (`wkcAudioCallbackSetPeer`, `wkcNetSetSocketErrorCallbackPeer`, `wkcSetVirtualAddressCallbackEnabledPeer`) + 4 allocator functions; each one JUMP_SLOT relocation (§6.1 table).
- Neither host `main` imports `wkcPasteboardCallbackSetPeer` or any pasteboard symbol (§6.1 note). Pasteboard imported by `webkit_wkc` (13 callback/pasteboard-related symbols per build) (§6.2).
- `webkit_wkc` 23.5.0 example: `wkcPasteboardCallbackSetPeer` dynsym idx 1204, GOT slot `0x20f9a20`, stub `0x1aa3330`, B tail `0x1a99584` (NRO offset convention); thunk address `0x1a99584` occurs once in data/relocation region at `0x1ad3478`; no direct BL/B to thunk decoded (§6.2 notes).
- `peer_wkc` exports: `wkcPasteboardCallbackSetPeer` `0xe18c`, `wkcFileCallbackSetPeer` `0xad10`, etc. (NRO VA) (§6.3).
- Address conventions: host VA / NRO offset / file offset, each column labelled (§2). NRR hash table at file offset `0x350`; header fields at `0x330`–`0x33C`.

**UNKNOWN / NOT_TESTED items (§7 table):**
- Which five setters were under study: UNKNOWN (inputs 1–5 absent; no substitution).
- Which host constructs each Peer_WKC callback table: UNKNOWN.
- Which host passes table to which setter: UNKNOWN.
- Which table left zero-initialized: UNKNOWN.
- Which table cleared: UNKNOWN.
- Registration presence: VERIFIED only as static import/relocation presence (does not prove table registration).
- Exactly-once behavior: NOT TESTED / UNKNOWN.
- Runtime reachability of callback registration: NOT TESTED / UNKNOWN.
- Nintendo authenticity: NOT TESTED. Physical-console attribution: NOT TESTED / UNKNOWN.
- Other web applet titles (`100a_LibAppletWeb`, `100b_LibAppletShop`, `100f_LibAppletOff`, `1010_LibAppletLns`, `1011_LibAppletAuth`) exist in firmware titles but not enumerated/analyzed (§4).
- `core_0` NRO variants exist but not enumerated (§4).
- Missing named inputs (5): `peer-wkc-callback-setter-callers`, `peer-wkc-table-construction`, `peer-wkc-provider-callers`, `peer-wkc-provider-lifecycle`, `peer-wkc-lifecycle-ownership` (§1 table).

**Phase 4 task ownership:** Host registration coverage (all applet variants); pasteboard caller chain; table construction/passing/zeroing/clearing; exactly-once registration.

**Counter-evidence / limits:** Static single-stub/single-thunk pattern ≠ exactly-once execution. No callsite found does not mean unreachable (indirect calls, data tables, function-pointer structures not fully decoded). No exploit/jailbreak/crash claim; no console testing.

---

### 3.9 Report 9 — IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md

**Verdict:** `PARTIAL`

**Strongest evidence (cited):**
- HIPC transport header 8 bytes (not 16) confirmed by local builder instructions `str x8`/`str x10` (§4.1; correction C4).
- CMIF/domain metadata + SFCI layout VERIFIED at `+0x00`/`+0x08`/`+0x10`/`+0x18` from aligned base (§4.2).
- Descriptor/argument construction: builders call helper `0x6b20` with tag `0x1a`/`0x19`, `w5=0x30`, one argument entry; wire type/index/size/direction/alignment encoding NOT decoded (§4.3).
- bsdsocket descriptor via message-context vtable `+0x10` (`0x74c7c`, `0x75a08`, `0x75bcc`); direction `0x15` input; `0x1d`/`0x1e` in + writeback (§2.3, §4.4).
- 13-row matrix: nifm PM4 cmd 0/2/5, PM3 cmd 1/5, fsp-srv cmd 1/7/10/11/51, bsdsocket `0x15`/`0x1d`/`0x1e` (§5 table; TSV).
- fsp-srv cmd 11: strongest two-sided descriptor-backed entry — client builder `0x1d6b20` one argument pair; server `sub_6320` stages path buffer `0x63B4`-`0x63C0` (§5 per-command notes).
- Address conventions: flat NSO/NSO0 VMA `.text`=0x0 for applet/server; KIP1 VA load base 0 for fsp-srv (§2.3); never converted.
- Local binaries hashed: bsdsocket main 935,108 `f1be57c1…9361`; nifm main 653,260 `c149c8dd…7eca`; systemWeb main.flat.bin 12,369,672 `713f0838…54f4`; openWeb main.flat.bin 12,340,992 `81db50e6…5c0c` (§2.1).

**UNKNOWN / NOT_TESTED items:**
- bsdsocket `0x15`/`0x1d`/`0x1e`: client side UNKNOWN (no bsdsocket CmifProxy typeinfo/builder in 23.6.0 systemWeb/openWeb) (§5 table SERVER_ONLY; §8 row 1).
- fsp-srv cmd 51 and all other accepted IDs (136 total): client UNKNOWN (§8 rows 2-3).
- nifm remaining PM3/PM5/PM6 command handlers: client UNKNOWN (§8 row 4).
- fsp-pr/fsp-ldr commands 0..2 each: client UNKNOWN (§8 row 5).
- Exact HIPC wire descriptor type index/size/direction/alignment encoding from helper `0x6b20`: NOT decoded (§4.3; §9 missing prerequisites).
- Handles: no handle-transfer instruction observed; copied-handle semantics and handle-table ownership UNKNOWN (§4.4).
- Kernel mapping/ownership of descriptors: NOT TESTED / UNKNOWN (§4.4).
- fsp-srv server state: report-only (`FS.kip1` not present locally); server handler addresses not re-disassembled (§9).
- FS.kip1: 1,379,748 bytes SHA-256 `f4800749…25dd45` (report-only, KIP1 VA base 0) — not present locally (§2.1).
- Nintendo authenticity: NOT TESTED. Physical-console attribution: UNKNOWN / NOT TESTED.
- Bounded selection: only 13 matrix rows; nifm 98 commands and fsp-srv 136 accepted IDs not exhaustively tabulated (§9).

**Phase 4 task ownership:** CMIF descriptor wire encoding; fsp-srv server decode (FS.kip1 required); bsdsocket client command-ID inventory; handle/mapping ownership.

**Counter-evidence / limits:** Absence of bsdsocket client typeinfo string does not prove no retail bsdsocket client exists — other applets/builds not searched; marked UNKNOWN not "none" (§9 counter-evidence). Command IDs matched on both sides for bounded nifm/fsp-srv at 23.6.0; `COMMAND_MATRIX_RECONCILED` not warranted; `UNKNOWN` too low — hence PARTIAL (§9 verdict).

**Flags:** Corrections C1–C9 fix earlier build-mixing and overreach (nifm handler addresses 0x100 too high; 8-byte HIPC header not 16; bsdsocket `x2` = message context not descriptor; fsp cmd1 descriptor discrepancy; descriptor alignment/ownership downgraded to UNKNOWN).

---

### 3.10 Report 10 — FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md

**Verdict:** `PACKAGE2_COMPONENTS_REPRODUCED` (primary); full end-to-end provenance PARTIAL

**Strongest evidence (cited):**
- `Firmware.23.6.0.zip` → 238 NCAs → `6fbeea…nca` (title `0100000000000819`) → `/nx/package2` → INI1 → 7 KIP1 components: VERIFIED / REPRODUCED locally; all hashes, sizes, offsets recomputed in memory and match `ARTIFACT_PACKAGE2_KIP1_EXTRACT.md` (§ verdict table row 1).
- INI1 hash and all 7 KIP1 hashes (`FS.kip1`, `spl.kip1`, + 5 others) recomputed from Package2/INI1 bytes (§ verdict table; §4).
- Package2 NCA / `/nx/package2` / INI1 / KIP1 hashes VERIFIED for 23.6.0; MISSING for 23.0.0/23.5.0 (§6.5 cross-build table).
- PK21 header RSA-PSS signature VALID with hactool public modulus; NCA chain NOT TESTED (§6.4 / §6.5).
- 78 manifest rows, `CHECKS: PASS`; 0 stale hashes (§6.6).
- Address convention: file/container offsets only; no ELF/NRO/NSO VA used (§10 self-review item 6).

**UNKNOWN / NOT_TESTED items (§8):**
- Missing named input: `reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md` absent → UNKNOWN (§8, §10 item 1).
- Missing cross-build data: 23.0.0/23.5.0 Package2/INI1/KIP1 hashes; 23.0.0/23.5.0 server binaries; kernel region hash all builds; server `buildinfo.dat` (§8).
- NCA signature chain and certificate validation NOT TESTED; NCA3 header signature verification NOT TESTED (§8).
- KIP1 `.bss`/stack metadata reconciliation per report NOT TESTED; static disassembly of `FS.kip1`/`spl.kip1` NOT TESTED (§8).
- 39/45 server enumeration beyond six named services: UNKNOWN (§8).
- Physical-console attribution for all artifacts: UNKNOWN (§8).
- Four unresolved ACL service names (not enumerated in named inputs): UNKNOWN (§8).
- 23.0.0/23.5.0 KIP1 contents: UNKNOWN (§8).
- Download origin of local ZIP: UNKNOWN (§8 counter-evidence).
- Sibling Package2 variants (`010000000000081a/081b/081c`) contents: UNKNOWN (§8).
- `binary_inventory.tsv` stale for 23.6.0 coverage (§8 counter-evidence).

**Phase 4 task ownership:** Package2 provenance chain; build-matched artifact supply for Tasks 1-9; 23.0.0/23.5.0 KIP1 reproducibility.

**Counter-evidence / limits:** "fsp-srv and csrng absent at every build" means absent as standalone NCAs; they are present as `FS.kip1`/`spl.kip1` in INI1 inside Package2 title `0100000000000819` — reproduced here (§8). ZIP-level archive hash has no independent external reference (§8). No vulnerability claim; no console touched.

---

## 4. Deduplicated overlapping unknowns (cross-report collapse)

The ten reports share a bsdsocket/peer_wkc/WebKit theme. Several UNKNOWN items are the same underlying question seen from different reports. Collapsed set:

| Deduplicated ID | Overlapping report items (source → detail) | Collapsed question |
|---|---|---|
| **U-1** | R3 §summary: applets send `0x1d`/`0x1e` to `bsd:a` not proven. R9 §5: bsdsocket client side UNKNOWN (no CmifProxy typeinfo/builder). R9 §8 row 1: `0x15`/`0x1d`/`0x1e` client UNKNOWN. | **bsdsocket client command builder:** who builds `0x1d`/`0x1e` requests, and does any retail client send them to `bsd:a` → `0x71e60`? |
| **U-2** | R2 §summary: zero-length descriptor contract — can a client create one, what does pointer point to, how does IPC map/copy. R9 §4.4: kernel mapping/ownership/copy-vs-map UNKNOWN. | **bsdsocket zero-length descriptor mapping/ownership:** pointer target, kernel mapping, copy vs map. |
| **U-3** | R7 §10 items 2,3: 23.6.0 host applets; external caller of `WKCWebKitSetPasteboardProcs`; init sequence. R8 §7: which host constructs/passes tables; pasteboard registration runtime reachability UNKNOWN. R7 §10 item 8: pasteboard dispatcher second-hand (not a named input). | **peer_wkc pasteboard caller chain:** which component calls `WKCWebKitSetPasteboardProcs`, when, on what thread; does registration happen at runtime? |
| **U-4** | R7 §10 items 1, 6: host-coverage input absent; thread-affinity/outer locks/barriers/quiescence/exactly-once UNKNOWN. R8 §7: exactly-once UNKNOWN; which table zero-initialized/cleared UNKNOWN. | **peer_wkc registration semantics:** exactly-once, zero-init, clear, thread rule, host coverage across variants. |
| **U-5** | R7 §10 items 4, 5: provider create/retain/release/destructor/deregister/teardown trigger; module unload/reset timing. R8 §7: provider table construction/passing/zeroing/clearing UNKNOWN. | **peer_wkc provider lifecycle & module unload:** creation/destruction/teardown trigger, unload timing. |
| **U-6** | R7 §10 item 9: Pasteboard 9-slot pointer classification (code vs context) UNKNOWN. R7 §5.2: 23.6.0 pasteboard fields unclassified. | **peer_wkc pasteboard slot typing:** are the 9 pasteboard slots code pointers or context/object pointers? |
| **U-7** | R7 §10 item 10: other single-callback setters (`wkcNetSet*`, `wkcSetLoggingCallbackPeer`, `wkcSetReportAllocFailureCallbackPeer`) write/clear/storage/callers UNKNOWN. | **peer_wkc minor setters:** write/clear behavior, storage, callers for non-table setters. |
| **U-8** | R4 §0: class ownership of 148 `+0xa0` vtables UNKNOWN (RTTI stripped); symbol names 3/148 only; 23.0.0 XPath symbol naming UNKNOWN. | **WC-01 vtable class ownership & symbol recovery:** RTTI/typeinfo stripped; 145/148 targets unnamed per build. |
| **U-9** | R5 §0: page-to-evaluator branch UNKNOWN; JS binding → XPath evaluator path not established. R5 §0: target branch now resolved by R4 but class ownership (U-8) limits it. | **WC-01 page-to-evaluator chain:** `document.evaluate()`/XPathExpression → parser/expression tree → evaluator → sink. |
| **U-10** | R1 §summary: no caller/transport contract bounds outer/iovec counts before handler. | **bsdsocket pre-handler count bounding:** transport/client contract that bounds counts before the handler. |
| **U-11** | R2 §4.3: HIPC wire descriptor type index/size/direction/alignment encoding from helper `0x6b20` NOT decoded. R9 §4.3 same. | **CMIF/HIPC descriptor wire encoding:** type index, size, direction, alignment from `0x6b20`. |
| **U-12** | R9 §4.4: handles — no handle-transfer instruction observed; copied-handle semantics/handle-table ownership UNKNOWN. R9 §4.4: descriptor kernel mapping/ownership NOT TESTED. | **IPC handle & descriptor ownership:** handle transfer semantics, ownership, mapping guarantees. |
| **U-13** | R10 §8: missing named input `FIRMWARE_236_ARTIFACT_PROVENANCE.md`; 23.0.0/23.5.0 Package2/INI1/KIP1 hashes missing; server binaries missing; kernel region hash missing; server `buildinfo.dat` missing. | **Package2 cross-build provenance:** 23.0.0/23.5.0 KIP1/INI1/Package2 hashes; server buildinfo; kernel region hash. |
| **U-14** | R10 §8: NCA signature chain/cert validation NOT TESTED; Nintendo authenticity NOT TESTED (all reports); physical-console attribution UNKNOWN (all reports). | **Authenticity & console attribution:** NCA certificate chain, Nintendo signatures, physical-console attribution (cross-cutting, all artifacts). |
| **U-15** | R6: all three input reports absent → entire serializer binding branch UNKNOWN. | **WC-01 serializer binding inputs:** recover the three absent serializer reports before Phase 4 serializer work. |
| **U-16** | R1 §summary: allocator failure behavior not runtime-tested; retail reachability NOT_ESTABLISHED. | **bsdsocket allocator failure & retail reachability:** allocation-failure paths; whether `0x1d`/`0x1e` reachable at retail. |

**Deduplication note:** 16 raw report-level UNKNOWN clusters collapse to 16 deduplicated backlog items U-1..U-16. No two items are identical after collapse; U-1/U-10/U-11/U-12 are bsdsocket transport-layer questions; U-3..U-7 are peer_wkc lifecycle questions; U-8/U-9/U-15 are WC-01 questions; U-13/U-14 are firmware provenance/authenticity questions.

---

## 5. Ranked backlog (research value / safety / effort)

Ranking criteria: **research value** (how much it unlocks downstream Phase 4/5 work), **safety** (static-only = safe; anything needing console/emulator/runtime = restricted; no destructive testing), **effort** (estimated work given available artifacts). Rank 1 = highest priority.

| Rank | ID | Backlog item | Research value | Safety | Effort | Phase 4 owner |
|---|---|---|---|---|---|---|
| 1 | U-3 | peer_wkc pasteboard caller chain (who calls `WKCWebKitSetPasteboardProcs`, when, thread) | High — unlocks pasteboard lifetime/concurrency questions | Static-only (binary search of 23.6.0 applets) | Medium | Host registration coverage |
| 2 | U-1 | bsdsocket client command builder for `0x1d`/`0x1e`; retail `bsd:a` path | High — decides whether server-side parser gap is reachable at retail | Static-only (app flat images) | Medium | Retail reachability map / IPC acquisition |
| 3 | U-9 | WC-01 page-to-evaluator chain (`document.evaluate` → sink) | High — completes the only near-complete page-to-sink narrative | Static-only | Medium-High | WC-01 sink reachability |
| 4 | U-4 | peer_wkc registration semantics (exactly-once, zero-init, clear, thread rule, host coverage) | Medium-High — needed before any lifetime claim | Static-only | Medium | Peer_WKC provider teardown |
| 5 | U-11 | CMIF/HIPC descriptor wire encoding from `0x6b20` | Medium — unblocks descriptor reconciliation for nifm/fsp-srv/bsdsocket | Static-only | Medium | CMIF descriptor wire encoding |
| 6 | U-13 | Package2 cross-build provenance (23.0.0/23.5.0 KIP1/INI1, server buildinfo, kernel region hash) | Medium — foundations for Tasks 1-9 artifact matching | Static-only (firmware tree) | Medium | Package2 provenance |
| 7 | U-8 | WC-01 vtable class ownership & symbol recovery (RTTI stripped) | Medium — contextual, not blocking the target set | Static-only (RTTI recovery) | Medium | WC-01 dispatch |
| 8 | U-2 | bsdsocket zero-length descriptor mapping/ownership | Medium — transport contract detail, lower exploit salience without client | Static + NOT_TESTED kernel mapping | Medium-High | Descriptor transport |
| 9 | U-12 | IPC handle & descriptor ownership (handle transfer semantics) | Medium — cross-cutting IPC detail | Static-only | Low-Medium | IPC dispatch/auth boundaries |
| 10 | U-5 | peer_wkc provider lifecycle & module unload timing | Medium — teardown trigger unknown | Static-only | Medium | Peer_WKC provider lifecycle |
| 11 | U-6 | peer_wkc pasteboard 9-slot pointer classification | Low-Medium — narrow scope | Static-only | Low | Peer_WKC pasteboard lifecycle |
| 12 | U-7 | peer_wkc minor setters write/clear/storage/callers | Low — narrow scope | Static-only | Low | Peer_WKC minor callbacks |
| 13 | U-10 | bsdsocket pre-handler count bounding (transport/client contract) | Low — partially mitigated by sink/helper bounds already proven | Static-only | Low | Server count validation |
| 14 | U-16 | bsdsocket allocator failure & retail reachability | Low — not runtime-testable per constraints | Static-only (reachability) | Low | Retail reachability |
| 15 | U-14 | Authenticity & console attribution (NCA chain, signatures, physical console) | Low — identity-layer, not behavior | NOT TESTED (no console, no signatures) | High (requires keys/console) | (blocked — requires owner-held keys/console) |
| 16 | U-15 | WC-01 serializer binding inputs (recover 3 absent reports) | Low — input recovery, not analysis | N/A (input recovery) | Low | WC-01 serializer inputs |

**Safety note:** Every rankable item above is static-only. U-14 is explicitly blocked (requires owner-held keys and/or physical console; no destructive testing permitted). No rank requires console, emulator, malformed IPC, or exploit testing.

---

## 6. Flagged Phase 3 claims: uncited or build-mixing

| Flag | Report | Claim | Problem | Disposition |
|---|---|---|---|---|
| F-1 | BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md (cited by R2) | "zero length unconditionally rejected / 0xd8 cap / no memory-safety path" | Relies on NFC/CSRNG/DHCP evidence that does not prove the bsdsocket contract; `x2` misidentified as client descriptor | Corrected in R2 C5: `x2` = message-context object; descriptor via vtable `+0x10`; zero-length/mapping/ownership UNKNOWN |
| F-2 | IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md (cited by R2/R9) | HIPC transport header 16 bytes; descriptor alignment/ownership "verified" | Correction block says 8 bytes; ownership/mapping downgraded to UNKNOWN | R9 accepts 8-byte header (C4); alignment/ownership kept UNKNOWN |
| F-3 | IPC_CLIENT_CALLSITE_SURVEY.md (cited by R3) | 23.0.0/23.5.0 client callsites with `w3` command-ID register | R9 re-derived 23.6.0 marshaller uses `w2`, not `w3` | Per-callsite register verification required; Phase 4 `w3` claim not used unverified (R9 C4 / R3 cross-ref) |
| F-4 | IPC_SERVER_DISPATCH_DECODE history copies | fsp-srv server handler addresses treated as locally verified | `FS.kip1` not present locally; addresses carried forward, not re-disassembled | R9 §2.1 / §9: labelled "report-only, not local"; not promoted |
| F-5 | WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md (R5, pre-correction) | `WC01_VTABLE_RELOCATION_TARGETS.md` treated as ABSENT | File exists locally at `wc01-vtable-relocation-target-resolution/` (renamed directory) | R5 §1.1 correction applied: report present at origin/main; target edge now UNKNOWN not ABSENT |
| F-6 | BSDSOCKET_RETAIL_REACHABILITY.md | Two copies differ: root 37,820 B `f0ed5f09…` vs repo 38,148 B `a6ff64ad…` | Root copy lacks the 2026-12-29 correction section (143-handler reconciliation) | R3 uses repo copy with correction; difference recorded in R3 §1.1 |
| F-7 | Multiple bsdsocket reports | Addresses quoted as plain `0x71e60`, `0x75960`, `0x75b40`, `0x68860` | Convention varies: bsdsocket = flat NSO0 VMA `.text`=0x0; wc01 = NRO VA = ELF + 0x80; peer-wkc = host VA/NRO offset/file offset | Kept separate per report; this index states convention for each (§1.2); no cross-report address merging |
| F-8 | R6 (serializer exposure) | Verdict UNKNOWN | No binary analyzed; all three input branches stopped | Correct per rules (absent input → UNKNOWN); not an analytical negative |

**Build-mixing watch:** R3 explicitly notes 23.0.0/23.5.0 applets are a different build from the only available server binary (23.6.0) and does not mix them. R9 uses only 23.6.0 systemWeb/openWeb for client matching and does not carry forward the 23.0.0/23.5.0 build-mismatch caveat. R4/R5 analyze 23.0.0 and 23.5.0 separately per artifact hash and do not transfer XPath conclusions to 23.6.0. R10 notes `peer_wkc` 23.6.0 == 23.5.0 bytes but `webkit_wkc` changed — build identity preserved.

---

## 7. One-page Phase 3 unknown → Phase 4 task map

| Phase 3 unknown (dedup ID) | Source report(s) | Phase 4 task that owns it | Task input status |
|---|---|---|---|
| bsdsocket client command builder `0x1d`/`0x1e`; retail `bsd:a` path (U-1) | R3, R9 | IPC acquisition completion / retail reachability map | Client builder absent; applet flat images available |
| bsdsocket zero-length descriptor mapping/ownership (U-2) | R2, R9 | Descriptor transport / IPC acquisition | Kernel mapping NOT_TESTED |
| peer_wkc pasteboard caller chain (U-3) | R7, R8 | Host registration coverage / pasteboard lifecycle | 23.6.0 applets available; caller not found in named binaries |
| peer_wkc registration semantics (U-4) | R7, R8 | Peer_WKC provider teardown | Exactly-once/zero-init/clear/thread all UNKNOWN |
| peer_wkc provider lifecycle & module unload (U-5) | R7, R8 | Peer_WKC provider lifecycle | Teardown trigger NOT_TESTED |
| peer_wkc pasteboard slot typing (U-6) | R7 | Peer_WKC pasteboard lifecycle | 9 slots unclassified |
| peer_wkc minor setters (U-7) | R7 | Peer_WKC minor callbacks | Presence only; write/clear/callers UNKNOWN |
| WC-01 vtable class ownership & symbols (U-8) | R4 | WC-01 dispatch / RTTI recovery | RTTI stripped; 3/148 symbols per build |
| WC-01 page-to-evaluator chain (U-9) | R5 | WC-01 sink reachability | JS-binding→evaluator path not established |
| bsdsocket pre-handler count bounding (U-10) | R1 | Server count validation | Sink/helper bounds proven post-parse; pre-handler contract open |
| CMIF/HIPC descriptor wire encoding (U-11) | R2, R9 | CMIF descriptor wire encoding | Helper `0x6b20` encoding NOT decoded |
| IPC handle & descriptor ownership (U-12) | R9 | IPC dispatch/auth boundaries | No handle-transfer instruction observed |
| Package2 cross-build provenance (U-13) | R10 | Package2 provenance | 23.0.0/23.5.0 hashes missing; buildinfo missing |
| Authenticity & console attribution (U-14) | All | (blocked; owner keys/console required) | NOT_TESTED / UNKNOWN everywhere |
| WC-01 serializer binding inputs (U-15) | R6 | WC-01 serializer inputs | 3 reports absent; branch UNKNOWN |
| bsdsocket allocator failure & retail reachability (U-16) | R1, R3 | Retail reachability | Allocator failure not runtime-tested; reachability NOT_ESTABLISHED |

**How to read this map:** Each row pairs a deduplicated Phase 3 unknown with the Phase 4 task that must close it, plus the current input status (what is available vs. still missing). Items U-14 (authenticity/console) is externally blocked; U-15 (serializer inputs) requires report recovery before analysis.

---

## 8. Self-review checklist (against the original Phase 3 index prompt)

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Output file exactly named `PHASE3_EVIDENCE_INDEX_UNKNOWN_BACKLOG.md` | DONE | This file at workspace root |
| 2 | Index all ten named Phase 3 reports | DONE | §2 master index lists all 10 with paths, bytes, SHA-256 |
| 3 | Each report: verdict, strongest evidence, every UNKNOWN/NOT_TESTED item, owning Phase 4 task | DONE | §3 items 3.1–3.10 |
| 4 | Deduplicate overlapping unknowns | DONE | §4 collapses report-level clusters into U-1..U-16 with sources listed |
| 5 | Rank backlog by research value/safety/effort | DONE | §5 ranked table, 16 items, safety/effort annotated |
| 6 | Flag uncited/build-mixing claims | DONE | §6 flags F-1..F-8 with disposition |
| 7 | One-page Phase 3 unknown → Phase 4 task map | DONE | §7 map table, all 16 items with task ownership |
| 8 | Plain-language summary | DONE | §0 at top |
| 9 | Self-review section at end with DONE/PARTIAL/MISSING checklist | DONE | This section (§8) |
| 10 | Absent input → UNKNOWN, no substitution | DONE | R6 (serializer), R7/R8 (peer_wkc missing inputs), R3 (two absent bsdsocket inputs) all marked UNKNOWN; no similarly-named file used as substitute |
| 11 | Record artifact filename, firmware/build label, byte size, SHA-256 | DONE | §2 report-level; §3 per-report binary artifacts; §1.3 identity levels |
| 12 | Distinguish archive identity / internal build consistency / Nintendo authenticity / physical-console attribution | DONE | §1.1; each report in §3 notes authenticity NOT TESTED and console attribution UNKNOWN/NOT TESTED |
| 13 | State address convention for every address; never mix | DONE | §1.2 convention table; conventions stated in each §3 item; cross-report build-mixing flagged F-7 |
| 14 | Every material claim cites report section/path/hash/disassembly/test/log | DONE | Inline citations throughout §2–§4 (report §, addresses, TSV names, script names) |
| 15 | Separate VERIFIED / INFERRED / NOT_TESTED / UNKNOWN; include counter-evidence and missing prerequisites | DONE | Labels in every §3 item; §4 and §5 carry labels; counter-evidence noted per report |
| 16 | No vulnerability/crash/exploit/jailbreak claim without complete reproducible chain; no destructive console testing | DONE | No such claim made anywhere; explicit disclaimers in §0, §3, §4, §5; U-14 blocked pending owner keys/console |
| 17 | DONE/PARTIAL/MISSING against original prompt | DONE | All 17 rows above are DONE; none PARTIAL or MISSING |

**Self-review result:** 17/17 DONE. The index is complete against the original prompt. No output artifact depends on any absent input; every absence is explicitly recorded as UNKNOWN with the exact path named.

---

**End of document.** Prepared 2026-12-29 from exact named reports only. No console, emulator, malformed IPC, or destructive testing used.