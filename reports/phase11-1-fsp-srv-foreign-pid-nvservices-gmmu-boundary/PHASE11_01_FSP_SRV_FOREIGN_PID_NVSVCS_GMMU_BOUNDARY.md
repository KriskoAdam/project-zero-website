# Phase 11.1 — FSP-SRV and NVServices trust boundaries

## Executive verdict

**PARTIAL RESEARCH; NO COMPLETE SECURITY CHAIN PROVEN.** A recheck found an important omission in the Phase 10 account: it follows a value loaded from the request but leaves an intervening virtual call's role inferred; a separate Phase 7 report identifies that call as a method that overwrites the value from a received-message field. These reports need reconciliation; Phase 10 does not itself prove foreign-PID control. The local bytes support the existence of the call and the candidate method, but their actual runtime binding and kernel-side PID provenance were not independently established here. Consequently neither foreign-PID control nor its neutralization is established by this report. A request-field load, by itself, proves neither escalation nor disclosure. Runtime behavior was **NOT TESTED**.

**Workspace check.** `switch.zip` exists in the workspace root. The only extracted directory named `switch` found in the workspace is `phase9_01/switch`, a Phase 9 working tree, not a fully extracted copy of the archived tree. The Phase 9 report exists locally. The relevant Phase 10 and Phase 7 reports were located in the public website repository after the user identified that source. The visible Discord `#switch_zip` channel was checked; it points to shared archives, but did not itself establish a newer Phase 10 report. No firmware was downloaded. The game `main` is present as a 201,088-byte opaque input; usable game program code is **MISSING**, not proof of absence of a caller.

Statuses below describe this investigation, not assurances that the boundary is secure.

| Area | Status | Principal gap |
|---|---|---|
| 1. Foreign-PID usability and filtering | PARTIAL | Intermediate overwrite and its source not fully bound; downstream use and filtering unresolved |
| 2. Sibling-command provenance | PARTIAL | Prior command paths are available, but end-to-end identity provenance is not independently verified |
| 3. NVServices fd lifecycle | UNKNOWN | fd table, ownership, transfers and ioctl targets not reconstructed |
| 4. GMMU isolation | PARTIAL | Device and setting strings located; mapping and isolation semantics unresolved |
| 5. Game caller and ACLs | PARTIAL | Declarations and opaque client files available; actual game calls unavailable |

## Inputs, provenance, and conventions

`ROOT` denotes the workspace root. All paths below are relative to it. The local 23.6.0 identity is based on the Phase 9 artifact chain and matching published Phase 10 hashes; these hashes alone do not independently authenticate the firmware's origin. `switch.zip` is an input inventory, not a deliverable. No 23.5.0 artifact is used as 23.6.0 evidence. Sizes are bytes and hashes are complete SHA-256.

| Artifact | Size | SHA-256 |
|---|---:|---|
| `switch.zip` | 2,542,805,798 | `8778fb094881ac26241b5c680bc4bcf80f5e7fc658501ada4f393e7721c5c18a` |
| `phase9_01/switch/fs2360/FS.kip1` | 1,379,748 | `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` |
| `phase9_01/switch/fs2360/FS_image.bin` | 2,528,600 | `548736eaa6ccb2a02f2e03dc2acb986f531376f139bc2c8d9cc780305585187b` |
| `phase9_01/switch/npdm_sweep/0100000000000019/main` | 1,001,930 | `5e24caa19c43bfa1c2c9862cf9edb391a0dfa64bf50c653adc34ed3f6602b483` |
| `phase9_01/switch/npdm_sweep/0100000000000019/main.npdm` | 1,476 | `5c8c31d8b4c7d1fed3a83112577e8fddc90d24b7d486a2051debef0a7d840738` |
| `phase9_01/switch/nv0019_out/nv0019_image.bin` | 1,676,336 | `c35353b89ed4fc18653c26a5a661c109beda0a8597fcf979c449c2692491a000` |
| `phase9_01/switch/nv0019_out/seg_text.bin` | 761,204 | `e99423cd5a1da380df0586da5d8274c126bc9b4775d7b5b124041c850782998a` |
| `phase9_01/switch/pkg2_out/kernel_region_2360.bin` | 585,728 | `c8441eff8a132fa7178d14b1ae28dc07031b87679c9f1e4b0a945dcb2b98e313` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/main` | 201,088 | `b9b7d1d01b43b6386cce86f3d90993ac936123da03a97bfc8ffd565fcc01f447` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/main.npdm` | 1,444 | `97027befbbbbdaf23710a47d2288819861066e733f4b808633c05190c22824a9` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/rtld` | 12,995 | `0c79fdf7aad0b241b3ad2634b40d0233f881213070cdcbf2abbed148a4ea2cce` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/sdk` | 3,015,726 | `d60002e5391ff6e9172f56617f78d447459b154bf554ad32e7b1fabe2ff4aa7f` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/subsdk0` | 50,371 | `163daf1df202330a8cb02479f1babc4aa8acf0be17254872aab2d1dce3893cb5` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/subsdk1` | 882,421 | `f0026e80135f3cfb3f308c2656c0b931ca777d972d0d34b7eef2d725ba99fd4c` |
| `phase9_01/switch/npdm_sweep/01008bb00013c000/subsdk2` | 54,351 | `24f3258a9884f9feb0724e198cc40805ff35b4cc0ec8a540e8413128787ef483` |
| `phase9_01/switch/fs2360/phase9_deepread2.txt` | 76,051 | `635c9deac8d76f5325cd0ac942817de008a91afb7f19a43ccb9e47a7a3aa1977` |
| `phase9_01/switch/fs2360/phase9_fs_scan2_out.json` | 35,778 | `aad8db1ead0b92ba119a60fa64e6ff67019452c1180f82d9974f6922a13f1947` |
| `reports/PHASE9_01_PRIVILEGED_ENTRY_GPU_FS_BOUNDARY_AUDIT.md` | 118,456 | `abdc003769ed03754f462a02ed1e13be0da56455fe55893b5bb05d0bcb12fafa` |

The NVServices NSO header contains build ID `f83026d9726dd0f6b08851a7034810c986819aa6000000000000000000000000`. FS addresses refer to offsets in the flat FS image and, under the prior load-base-zero convention, KIP1 VAs. NVServices addresses refer to offsets in its flat image. NPDM addresses are file offsets. They are not offsets in compressed files. The Phase 10 report lists a different padded FS flat-image hash for the same KIP1, so whole-image equality is not assumed; the KIP1 hash matches and cited local bytes are taken from the local image.

Prior reports: [Phase 10.1](https://github.com/KriskoAdam/project-zero-website/blob/9b7b08d1c338cb994f7444d43d8cf1e3714fd6cc/reports/phase10-1-privileged-entry-fs-gmmu-gpu-closure/PHASE10_01_PRIVILEGED_ENTRY_FS_GMMU_GPU_CLOSURE.md) and [Phase 7.1 PID closure](https://github.com/KriskoAdam/project-zero-website/blob/9b7b08d1c338cb994f7444d43d8cf1e3714fd6cc/reports/phase7-1-fsp-srv-setcurrentprocess-pid-closure/PHASE7_01_FSP_SRV_SETCURRENTPROCESS_PID_CLOSURE.md). Their contents are prior analysis, not independently proven facts. The Phase 7 report asserts an overwrite and a kernel-stamped sender PID; its own stated limitation is that kernel stamping was not reverified. A newer or contrary claim is not automatically authoritative.

## 1. Foreign-PID usability and session filtering — PARTIAL

| Finding | Status | Evidence and limit |
|---|---|---|
| A request value is loaded and an intermediate virtual method is called before the service call | PRIOR disassembly, byte spot-checked | `0x5854` load; `0x585c`–`0x5864` virtual call; `0x5874` reload and `0x587c` service call. The existing Phase 9 disassembly is in `phase9_deepread2.txt`. |
| Candidate replacement method exists in local image | VERIFIED bytes; interpretation PRIOR | At `0x1c6430` through `0x1c644c` the image contains the candidate method bytes. A candidate vtable slot at `0x256a80` contains little-endian `0x1c6430`; the descriptor pointer at `0x2581b0` points to `0x1e2de8`, whose bytes include a nonzero fifth byte. Phase 7 interprets these as processor method and PID flag. Actual object/vtable selection is not proven here. |
| Input can select a foreign process after the intermediate call | UNKNOWN | The original request slot alone does not establish the value passed after the call. Message parsing, PID stamping and object selection need independent tracing. |
| Handle usability, returned foreign information, authorization and session filtering | UNKNOWN | Neither returned object use nor a complete filter-to-operation path was established. |

**Deep-read check.** The local bytes at `0x5854` begin `28 01 40 f9 a8 83 1f f8`; the subsequent indirect-call sequence at `0x585c` begins `88 02 40 f9 08 05 40 f9 00 01 3f d6`. At `0x1c6430`, the candidate method begins `08 08 40 f9 e0 03 1f 2a 09 69 40 39 08 01 40 f9 29 f5 7e d3 08 69 69 f8 28 00 00 f9 c0 03 5f d6`. These byte checks support reviewing the overwrite hypothesis but are not a fully independent disassembly or proof that this method is selected on every session. Phase 7's asserted neutralization is stronger than the evidence independently checked here; Phase 10 leaves the intervening call's role inferred and does not establish foreign-PID control. No foreign information or privileged operation was demonstrated.

## 2. Sibling-command provenance — PARTIAL

| Command | Dispatch index byte, independently read | Handler and provenance from Phase 10, PRIOR | Checks and conclusion |
|---|---:|---|---|
| 1 | 0 | `0x57e0`; service slot `+0x20`, wrapper `0x85020`, implementation `0x9be90` | Intermediate PID replacement and session selection still require binding. |
| 2 | 140 | `0x5970`; slot `+0x28`, `0x85030` → `0x9c1f0` → `0xa2c20` | Prior report says state check and stored-PID lookup; access control and lookup results remain open. |
| 200 | 33 | `0xc4f0`; slot `+0x218`, `0x85810` → `0x9c350` → `0xa3a70` | Prior report says stored state is used; complete authorization not checked here. |
| 203 | 133 | `0xca40`; slot `+0x230`, `0x858a0` → `0x9c9c0` | Prior report says stored state is used; complete authorization not checked here. |

Index bytes were read from `0x1e2551 + command - 1`; the listed handler addresses are the earlier scanner's results, not independently reconstructed by the byte read. They do not themselves prove a caller or a handle check. An apparent difference between initialization and later state use can be ordinary design; anomaly versus intentional design cannot be decided on this evidence.

## 3. NVServices fd ownership and lifecycle — UNKNOWN

| Finding | Status | Evidence and limit |
|---|---|---|
| Candidate ioctl wrapper | PRIOR | Phase 10 identifies `0x3b90` as decoding fd and ioctl identifier and forwarding through slot `+0x28`. Entry bytes `ff 43 02 d1 fd 7b 05 a9` were read from the local flat image; no independent semantic decode was completed. |
| Creation, duplicate/transfer, close, reuse | UNKNOWN | No owning fd table or lifetime path was established. |
| Per-ioctl ownership and validation | UNKNOWN | The indirect target, device-specific enforcement and transfer semantics remain unbound. No conclusion follows from the wrapper alone. |

**Hotspot:** bind the object and slot, then follow open, lookup, close and error paths for each device under review. Do not infer missing checks merely from an indirect call.

## 4. GMMU mapping and isolation — PARTIAL

| Finding | Status | Evidence and limit |
|---|---|---|
| Device/configuration names exist | VERIFIED byte-string search | `/dev/nvhost-as-gpu` at `0xbaa41`, `NV_GMMU_VA_PAGE_SPLIT` at `0xbaa69`, `NV_GMMU_VA_RANGE` at `0xbafc3` in the NVServices flat image. Strings alone do not prove their consumers. |
| Setup and ioctl candidate paths | PRIOR | Phase 10 identifies setup `0x73e80`, helpers `0x759e0` and `0x75db0`, and address-space ioctl dispatcher `0x611e0`. They were not independently disassembled in this pass. |
| Permission bits, VA ranges, context binding, invalidation and cross-device/process reach | UNKNOWN | No complete mapping lifecycle was traced and the settings' names do not establish register meaning. No isolation bypass or effective isolation is demonstrated. |

This is an **unfinished analysis**, not proof that the question cannot be solved statically. The Phase 9 early kernel map is not interchangeable with the GPU user address-space mapping path. A proper follow-up must bind device objects and their mapping handlers to page-table construction, permission checks, context ownership and invalidation, with failure paths.

## 5. Game caller and service ACLs — PARTIAL

| Finding | Status | Evidence and limit |
|---|---|---|
| The named game NPDM contains both service names | VERIFIED byte matches | `fsp-srv` appears at offsets `0x341` and `0x4d1`; `nvdrv` at `0x3b1` and `0x541`. String presence alone is not a parsed permission or successful connection. Phase 10 reports these are client declarations; this interpretation is PRIOR. |
| Game main is present but not recognizable as NSO/NRO | VERIFIED limited scan | First four bytes `c3 3d f1 3d`; no ASCII `NSO0` or `NRO0` anywhere; byte-frequency entropy approximately 7.99917 bits per byte. This does not identify its encoding or prove irrecoverability. |
| Other game modules | VERIFIED limited header check | `rtld`, `sdk`, `subsdk0`, `subsdk1`, `subsdk2` are present but their first four bytes are not `NSO0` or `NRO0`; the rest of their content was not analyzed. They are not assumed empty or unusable beyond this header check. |
| Actual caller, registration, session and privilege | UNKNOWN | No executable game callsite or service-manager authorization implementation was traced. ACL declarations cannot prove invocation, reachability, or permission for a specific command. |

The missing usable main and unexamined modules prevent closing the caller question **in this pass**; they do not prove permanent impossibility. A lawfully obtained matching readable client image and its provenance, or a defensible decoder for the existing format, would allow a further static comparison.

## Method, hotspot inventory, and independent review

The work inventoried the local archive and relevant extracted artifacts, read the prior Phase 9 disassembly and scan output, located the Phase 7 and Phase 10 reports, read selected raw bytes, searched selected strings, inspected headers, and computed entropy on the opaque game main. The existing scan output was reused as **prior evidence**, not run. Hotspots are collected in the five records of the accompanying JSON. This was not a comprehensive new bulk scan of all handlers, callers or checks; no complete new call graph was established. No scanner scripts are included in the deliverables.

Independent checks: artifact SHA-256 values other than the large archive were computed with two separate Windows hashing interfaces or compared against the independently published Phase 9/10 hashes; game module hashes were also checked with a second utility. The archive hash was computed initially and recomputed during review using the same Windows hashing interface. Selected dispatch bytes, instruction bytes, strings, header bytes and build ID were read from the local artifacts; these are not a second independent ARM64 disassembly. Every cited address, branch, instruction and semantic conclusion was **not** independently rederived. In particular, the prior reports' virtual-call binding, kernel provenance and command flows remain to be checked.

Capstone was not available in the accessible Python installation. An attempt to obtain the specified package from its normal package registry failed due to name resolution; no package was installed or downloaded. Ghidra and Rizin/radare2 were not located in the checked command paths. During the subsequent review, an installed AMD ROCm LLVM `llvm-objdump` reporting LLVM 21.0.0git was found; its registered targets list AMD GPU, SPIR-V and x86 targets, but not AArch64, so it was not used to decode these Switch images. The earlier version of this report said llvm-objdump was not found in the checked command paths; that statement did not establish it was absent from the system. These tool limits are not proof the evidence cannot be obtained elsewhere.

**Subsequent accuracy review:** the source reports were reread for the PID argument and call, the cited handler and candidate-method bytes and vtable pointer were reread, and all 18 rows in the artifact manifest were rehashed and their sizes checked. The JSON evidence hash and its five entries were also checked. This review corrects the original report's overly strong description of a direct conflict between the prior reports: Phase 10 leaves the intermediate method inferred, whereas Phase 7 supplies a proposed explanation. This is an evidentiary gap, not a proven security flaw. The raw-byte checks do not independently establish object binding or kernel PID stamping.

**DeepSeek rounds: 0.** Its sign-in page was reached, but no output was submitted and no review occurred. The user subsequently explicitly allowed the work to proceed without DeepSeek. No RedteamAgents round ran. There were no changes attributable to either service.

## Evidence file and next steps

| File alongside this report | Size | SHA-256 | Contents |
|---|---:|---|---|
| `PHASE11_01_FINDINGS.json` | 1,701 | `22e42737438fa42f9fc2c9551370d8a8d78f2d9a303c7bf6a67bd2b8ad43d3a8` | Five machine-readable preliminary findings and hotspots; no scripts. |

1. Independently disassemble the PID-processing method and both normal/domain object construction paths; establish actual virtual binding, request-buffer overwrite, special-data location and kernel sender identity provenance. Then follow filtered sessions through returned objects and error paths.
2. Reconstruct sibling handlers and all relevant identity and object-state checks from the same 23.6.0 image. Separately test the implications of a lookup miss and a found entry; do not infer a consequence from a PID alone.
3. Bind NVServices fd creation, lookup, transfer, destruction and reuse to each ioctl device path. Trace mapping permissions, address ranges, address-space binding and invalidation through both success and failure paths.
4. Parse the matching game NPDM and service manager authorization path independently. Obtain or decode authorized matching game modules, record provenance and hashes, and then search actual callsites. Keep all work static unless separately authorized.
5. Repeat the scans with an independent disassembler, rederive cited offsets and branches, and produce a complete findings sheet before labeling any boundary closed.

## GLOBAL SELF-REVIEW

- **Area 1 PARTIAL:** intermediate virtual-call candidate and its implications identified; binding, kernel stamping, downstream object usability, returned information, filtering and consequence remain unverified.
- **Area 2 PARTIAL:** four index bytes independently checked; identity provenance, all handler bindings and caller/handle/session checks remain unverified. No anomaly/design decision is justified.
- **Area 3 UNKNOWN:** fd creation, duplication, transfer, ownership, close/reuse, actual ioctl method and per-device validation remain unresolved.
- **Area 4 PARTIAL:** three relevant strings checked; mapping permissions, VA ranges, context/ASID binding, invalidation and cross-process/device reach remain unresolved.
- **Area 5 PARTIAL:** game main and NPDM plus companion modules are present; readable game code, actual caller and session reachability, service registration and enforcement checks remain missing or unverified. The module contents were not fully scanned.
- **Unavailable inputs/tools:** usable decoded game client; independently established kernel sender-PID provenance; independent ARM64 disassembler in the checked environment (the installed ROCm objdump does not list an AArch64 target); complete fresh scanner output and complete second pass. The extracted Phase 9 `switch` working tree is present, but a complete extracted archive tree was not found. Phase 7 and 10 reports are publicly available and are prior, not missing.
- **Runtime NOT TESTED:** all session, ACL, fd, mapping, invalidation, cross-process reach and consequence claims. No Nintendo binary or pre-existing report script was executed. No secret was intentionally read into, copied to, or exposed in the deliverables.
- **Independent recheck:** no, not every cited address, hash and instruction was independently rechecked; the archive hash was repeated with the same interface, and semantic paths have the limitations above. The cited prior report findings remain labeled PRIOR.
- **Complete attacker-controlled input → reachable path → unsafe operation → security consequence chain proven? NO.** No vulnerability, exploit, escalation or jailbreak is claimed. This is a preliminary record, not completion of all requested research.
