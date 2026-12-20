# PEER_WKC Provider Lifecycle: Registration, Callback and Teardown Analysis

**Scope:** static review of extracted BrowserDll `peer_wkc` NROs for HOS 23.0.0 and 23.5.0.  
**Method:** local artifact inventory, SHA-256 verification, exported-symbol comparison, and inspection of existing AArch64 disassembly and reports. No firmware execution or retail-console experiment was performed.  
**Claim labels:** **VERIFIED** = directly visible in the inspected artifacts; **INFERRED** = supported but not fully established; **UNKNOWN** = evidence is insufficient.

## 1. Executive Summary

- **VERIFIED:** The inspected `peer_wkc` modules expose multiple callback registration APIs. In the 23.5.0 core_3 image, the `wkcFileCallbackSetPeer` wrapper passes a fixed global destination, the caller's table pointer, and `0x138` bytes to an indirect helper; `wkcFileCallbackGetPeer` returns the address of that global storage. This is consistent with a process-global callback-table copy, but the indirect helper’s resolved implementation was not recovered here, so a copy is **INFERRED**, not proven.
- **VERIFIED:** Representative file-operation wrappers read callback slots from global storage, return an error when a slot is null, and otherwise transfer control through the module’s CFI dispatch gate. This proves an indirect-call interface, not that its callback context remains valid for an operation’s full lifetime.
- **VERIFIED:** The SSL root-CA/CRL registration paths examined in earlier local analysis make owned copies of input bytes, link internal records, and unlink/free matching records on unregister. The earlier pass found no concrete double-free or dangling-list-node sequence in those paths.
- **UNKNOWN:** Provider/client object ownership, initialization and teardown ordering across the retail applet boundary; whether an in-flight call can race with callback-table replacement; whether contexts are borrowed, owned, or refcounted; and whether all callback providers are registered exactly once or can be replaced.
- **UNKNOWN:** The task states that a previous asynchronous race was refuted, but the inspected local report set did not contain the source report or primary evidence for that refutation. Per instruction, this report does not reopen that race; its exact prior proof cannot be independently reproduced from the files found.

**Final verdict: UNKNOWN.** The inspected artifacts do not establish a provider-lifecycle defect, but the complete registration caller, client teardown, and in-flight synchronization chain are missing. This is not a vulnerability finding and does not establish runtime exploitability.

## 2. Artifact Provenance and SHA-256

**VERIFIED:** The following extracted NRO files were present and their sizes and SHA-256 values were recomputed during this review. The firmware/build labels below are the local directory labels; signed-NCA authenticity and a cryptographic link from these files to an installed retail console were not verified.

| Claimed build | Variant | Local artifact (relative to `switch/analysis/nro_unpacked`) | Bytes | SHA-256 |
|---|---|---|---:|---|
| HOS 23.0.0 | core_0 / cfi_nocfi | `23.0.0/nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro` | 1,064,960 | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` |
| HOS 23.0.0 | core_3 / cfi_nncfi | `23.0.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| HOS 23.5.0 | core_0 / cfi_nocfi | `23.5.0/nro/netfront/core_0/Default/cfi_nocfi/peer_wkc.nro` | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| HOS 23.5.0 | core_3 / cfi_nncfi | `23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |

**VERIFIED:** Relevant local comparison and disassembly records are under `analysis/webkit_peer/deep/` and `analysis/webkit_peer/objdump/`, including `symbols_23.0.0_core_3_peer_wkc.tsv`, `symbols_23.5.0_core_3_peer_wkc.tsv`, `all_core3_peer_function_comparison.tsv`, and `core_3_23.5.0_peer_wkc.disasm`.  
**UNKNOWN:** The repository copy has no evidence in this review that cryptographically authenticates these extracted NROs against signed NCAs. No keys were read or used.

**Scope limitation:** Detailed callback-table instruction inspection below is strongest for the 23.5.0 core_3 artifact. Core_0 and 23.0.0 artifacts were hash-checked and their exported-symbol comparison reviewed, but this report does not claim a full per-instruction lifecycle reconstruction for every variant.

## 3. Relevant Function Inventory

Addresses are NRO offsets unless explicitly labeled otherwise. Names/offsets come from the local dynamic-symbol tables and comparison records.

| Function / interface | core_3 NRO offset and size | Static observation | Status |
|---|---:|---|---|
| `wkcFileCallbackSetPeer` | `0xad10 / 0x14` | Wrapper passes global destination, caller table pointer and `0x138` length to an indirect helper. | VERIFIED for arguments; helper semantics UNKNOWN |
| `wkcFileCallbackGetPeer` | `0xad28 / 0x0c` | Returns address of the global callback-table storage. | VERIFIED |
| `wkcFileOpenPeer` | `0xad38 / 0x114` | Reads a global callback slot; null slot follows an error path; non-null slot uses CFI dispatch. | VERIFIED |
| `wkcAudioCallbackSetPeer` | `0x8e24 / 0x14` | Callback registration export. | VERIFIED presence; table semantics/caller UNKNOWN |
| `wkcMediaPlayerCallbackSetPeer` | `0xb30c / 0x14` | Callback registration export. | VERIFIED presence; table semantics/caller UNKNOWN |
| `wkcPasteboardCallbackSetPeer` | `0xe18c / 0x28` | Callback registration export. | VERIFIED presence; table semantics/caller UNKNOWN |
| `wkcThreadCallbackSetPeer` | `0x125e8 / 0x14` | Callback registration export. | VERIFIED presence; table semantics/caller UNKNOWN |
| `wkcNetSetPrefetchDNSCallbackPeer` | `0xf1e0 / 0x4` | Callback setter export. | VERIFIED presence; stored representation/caller UNKNOWN |
| `wkcNetSetIsNetworkAvailableCallbackPeer` | `0xf208 / 0x0c` | Callback setter export. | VERIFIED presence; stored representation/caller UNKNOWN |
| `wkcNetSetSocketErrorCallbackPeer` | `0xf218 / 0x0c` | Callback setter export. | VERIFIED presence; stored representation/caller UNKNOWN |
| `wkcSetLoggingCallbackPeer` | `0xf868 / 0x0c` | Callback setter export. | VERIFIED presence; stored representation/caller UNKNOWN |
| `wkcSetReportAllocFailureCallbackPeer` | `0xf7b0 / 0x0c` | Callback setter export. | VERIFIED presence; stored representation/caller UNKNOWN |
| `wkcSSLRegisterRootCAPeer` / `wkcSSLUnregisterRootCAPeer` | `0xd1ec / 0x54`; `0xd41c / 0xc0` | Linked registration records; owned byte storage; unregister removes and frees a match. | VERIFIED from prior local disassembly analysis |
| `wkcSSLRegisterCRLPeer` / `wkcSSLUnregisterCRLPeer` | `0xd594 / 0x54`; `0xd5ec / 0xc0` | Corresponding CRL list operations. | VERIFIED from prior local disassembly analysis |

**VERIFIED:** The 23.0.0 and 23.5.0 core_3 function-comparison TSV contains matching names and ranges for the listed callback APIs. This is not semantic equivalence: the comparison flags several setters as not byte-identical and not instruction-shape-identical.  
**UNKNOWN:** This inventory is a targeted callback/lifecycle inventory, not proof that every callback-like function, vtable, client handle, or indirect registration path in all four NROs has been enumerated.

## 4. Provider and Callback Model

**VERIFIED:** `peer_wkc` exposes WKC “Peer” APIs and stores callback-related state in module-global addresses. The callback is invoked indirectly by a WKC wrapper; CFI dispatch checks the indirect target’s code marker before branching. CFI provides indirect-call integrity in the observed dispatch sequence; it does not itself establish provider lifetime, ownership, or mutual exclusion.

**VERIFIED:** For file callbacks, `wkcFileCallbackGetPeer` returns a global address, and the setter wrapper supplies a global address as its first helper argument. This supports a singleton/global-table model within the module image.

**INFERRED:** Because the setter also supplies the caller’s table pointer and a fixed length (`0x138`) to that helper, the likely contract is a table copied into module-owned global storage, rather than a retained provider object pointer. The helper target was not resolved to a named function in this review, so copying, validation, partial-update behavior, and atomicity are not asserted as verified.

**UNKNOWN:** The callback-table layout, per-entry signatures, context fields, provider/client identity, replacement policy, table versioning, and whether a callback table embeds borrowed context pointers. No vtable or C++ provider-object ownership chain was recovered from the reviewed artifacts.

## 5. Registration and Ownership Analysis

### Callback table

**VERIFIED:** The file setter wrapper constructs helper arguments equivalent to `(global_destination, caller_pointer, 0x138)` and tail-transfers through an indirect CFI helper gate. The getter returns the global storage address. The visible wrapper has no explicit provider allocation/free, reference increment/decrement, lock acquisition, or generation counter.

**INFERRED:** The global address is likely the destination of a table-copy operation. The wrapper’s lack of a visible refcount or lock does not prove that the helper or caller has none; nor does a setter wrapper alone establish that callback contexts are copied or owned.

**UNKNOWN:** Whether registering twice overwrites all bytes, merges entries, validates nulls, or rejects duplicate registration; whether a failed registration leaves partially updated state; whether a lock is held by an outer caller; and whether replacement can happen while callbacks are in flight.

### SSL/CRL registration records (separate mechanism)

**VERIFIED:** Prior local evidence in `analysis/FINAL_VULNERABILITY_HUNT_REPORT.md` and `analysis/vulnerability_hunt/evidence.md` describes registration as allocating internal storage, copying caller bytes, linking an internal record, and unregistering by searching/unlinking/freeing a matching internal record. The observed path does not retain the caller’s original input buffer or free a caller-provided node.

**VERIFIED:** That earlier inspection found no concrete double unlink, dangling list node, or double-free sequence in the reviewed SSL/CRL functions. This is scoped to those functions and is not a proof about unrelated callback tables.

**UNKNOWN:** Whether a separate caller-level synchronization regime protects concurrent registration/unregistration and SSL reads; the local report characterized root/CRL native API caller provenance as incomplete. These SSL/CRL records must not be conflated with the file/audio/media/network callback tables.

## 6. Callback Validity and Teardown

**VERIFIED:** A representative file-operation wrapper loads a callback slot from global module storage, checks for null, and passes a non-null target through the CFI dispatch gate. This establishes null handling and an indirect call at the wrapper level.

**UNKNOWN:** The wrapper does not demonstrate an atomic snapshot of the callback plus context, a reference acquired on a provider, a lock covering callback execution, or a teardown barrier. Conversely, the absence of such operations in one wrapper does not exclude synchronization in the caller, shared helper, or provider implementation.

**UNKNOWN:** No complete call chain was recovered from provider creation/registration through callback execution to provider/client destruction. Consequently no concrete post-destruction invocation, double invocation, stale function-table call, or reachable use-after-free interleaving is established.

**UNKNOWN:** Error and partial-initialization teardown paths for the embedder that supplies these tables are not available in the reviewed evidence set.

## 7. Provider Disconnection During Use

**UNKNOWN:** No initiating retail disconnect event was connected to a specific callback-table replacement or teardown function. The inspected peer exports alone do not identify whether network loss, applet shutdown, process exit, or another event triggers provider disconnection.

**UNKNOWN:** Effects on active operations, queued callbacks, pending results, reconnect behavior, and reuse versus recreation of provider state cannot be determined without the registering/owning process and runtime call chain.

**INFERRED:** Since the callback table is represented by global module storage in the observed file API, replacement of that storage could affect later wrapper invocations. The evidence does not show whether replacement is allowed after initialization or whether an already loaded function pointer remains safe during concurrent replacement.

## 8. Retail Reachability Analysis

**VERIFIED:** The NRO artifacts reside under the extracted BrowserDll `nro/netfront` directory for the claimed HOS builds. This identifies their packaging location in the provided extracted tree.

**UNKNOWN:** The local evidence reviewed here does not include the `systemWeb`/openWeb program binaries and NPDM needed to establish the exact retail process initialization that supplies peer callback tables. A separate local report, `analysis/certificate_analysis/eight_new_entries.md`, records the absence of those applet program artifacts and states that the upstream registration caller for a generic peer file callback was not established. The peer export’s existence is not proof that a page, network packet, or remote actor can register/replace it.

**INFERRED:** Callback setup is an embedder/native integration interface. No page-script binding or direct web-content setter path was identified in the reviewed callback evidence. This does not exclude an indirect retail path through an uninspected native caller.

**UNKNOWN:** Classification of each registration caller as retail, development-only, test-only, or unknown remains unresolved; the current justified classification is **unknown**.

## 9. Security Impact Assessment

**VERIFIED:** The reviewed material supports callback dispatch through global slots and separate SSL/CRL list ownership operations. It does not show an invalid callback target being invoked, a stale context being dereferenced, a duplicate free, or a race-induced memory error.

**UNKNOWN:** Use-after-free, double-free, type confusion, attacker-influenced callback context, denial of service, deadlock, inconsistent state, or privilege-boundary crossing are not established. No input-to-provider-lifecycle chain from a remote/page-controlled input was recovered.

**INFERRED:** If an embedder can replace callback storage concurrently with a wrapper reading it, a race would be worth evaluating only after the actual call contract, helper semantics, and owner synchronization are recovered. This is a conditional audit question, not a defect claim and not new evidence that reopens the prior refuted asynchronous race.

No code execution or privilege escalation is inferred from callback indirection or the existence of lifecycle APIs.

## 10. Status of the Previously Refuted Async Race

**VERIFIED:** The supplied Task 4.0 instructions explicitly state that an asynchronous race in this area was investigated and refuted and require that it not be reopened without genuinely new evidence. This review found no new evidence that overturns that instruction.

**UNKNOWN:** The original race report, exact interleaving, prior refutation evidence, and artifact/version binding were not located in the inspected local report set. The searchable peer/WKC reports present include `analysis/webkit_peer/deep_analysis_report.md`, `analysis/webkit_peer/research_notes.md`, `analysis/FINAL_VULNERABILITY_HUNT_REPORT.md`, and `analysis/vulnerability_hunt/evidence.md`; they cover other topics and do not provide the required primary async-race refutation chain. Therefore the prior refutation is recorded as a supplied constraint, not independently re-proven here.

This report does not re-evaluate, challenge, or claim new evidence against the refuted race. To independently audit that historical conclusion later, the exact prior report or evidence bundle and its target hash/build must be provided or located.

## 11. Counter-Evidence and Alternative Explanations

- **VERIFIED:** The file callback getter exposes global storage, and the setter wrapper directs an indirect helper to that global address. This may mean the callback table is copied into module-owned state rather than retained as a provider object pointer.
- **VERIFIED:** The inspected file wrapper checks for a null callback slot before dispatch. A null/unregistered callback therefore follows an error path in this wrapper.
- **VERIFIED:** The CFI gate validates an indirect branch target marker. It is a control-flow constraint, not a lifetime mechanism.
- **VERIFIED:** The earlier SSL/CRL path duplicates input bytes and frees records it unlinks; prior analysis did not identify an unsafe list lifetime sequence in the reviewed functions.
- **UNKNOWN:** The fixed-size helper may perform a copy, validation, or another operation; its resolved target and semantics were not established. No conclusion about atomicity or partial replacement should be drawn from the wrapper shape.
- **UNKNOWN:** Synchronization may live outside `peer_wkc`, in an embedder, scheduler, or runtime protocol absent from the local artifacts. Lack of a lock in one callback shim cannot refute that possibility.
- **UNKNOWN:** Static symbol names may hide indirect call sites or internal/private routines. The symbol inventory is not a complete source-level call graph.

## 12. Unresolved Questions

1. What exact firmware/NCA and extraction manifest produced each NRO, and can those NROs be matched to authenticated signed NCAs?
2. What is the resolved destination of the CFI helper used by `wkcFileCallbackSetPeer`; does it copy exactly `0x138` bytes, validate the table, and update state atomically?
3. What is the callback-table layout and which fields are function pointers, context pointers, or lifetime tokens?
4. Which retail applet/provider implementation calls each registration API, in what order, and under what process/thread restrictions?
5. Can registration be repeated or replaced after initialization? What happens on null, duplicate, partial, and failed registration?
6. Are table reads and replacement synchronized by an outer lock or lifecycle barrier? Are in-flight calls drained before teardown?
7. Who owns callback contexts and client handles, and how are they released on disconnect, process shutdown, and error paths?
8. What are the actual disconnect/reconnect entry points and the behavior of active/queued operations during teardown?
9. What is the primary evidence bundle for the previously refuted asynchronous race, including its original binary hashes and exact refutation reasoning?
10. Do core_0 and core_3 or CFI/non-CFI variants implement materially different registration semantics beyond the exported names and ranges?

## 13. Final Conclusion

**VERIFIED:** The inspected peer binaries expose callback registration and dispatch interfaces, including a file callback table addressed through global module storage, and separate SSL/CRL registration lists with owned copies and unlink/free behavior in the reviewed routines. Exact target hashes and byte lengths are recorded above.

**UNKNOWN:** The evidence does not reconstruct the complete provider-owner lifecycle or the retail registration/disconnect path. It cannot prove that callback/context pointers outlive providers, nor can it prove that synchronization prevents such a condition. The original evidence for the task’s previously refuted asynchronous race was not found, and the stated constraint was preserved without reopening it.

**Final verdict: UNKNOWN**

The inspected artifacts do not confirm a provider lifecycle defect. Missing applet/provider binaries, resolved callback-helper semantics, complete cross-module callers, and teardown synchronization prevent a defensible `REFUTED` conclusion as well. No runtime vulnerability or jailbreak is demonstrated.

### Evidence references

- `analysis/webkit_peer/deep/symbol_inventory_summary.txt`
- `analysis/webkit_peer/deep/symbols_23.0.0_core_3_peer_wkc.tsv`
- `analysis/webkit_peer/deep/symbols_23.5.0_core_3_peer_wkc.tsv`
- `analysis/webkit_peer/deep/all_core3_peer_function_comparison.tsv`
- `analysis/webkit_peer/objdump/core_3_23.5.0_peer_wkc.disasm` (callback wrapper instructions around ELF offsets `0xac90–0xad38`; SSL/CRL list routines around `0xd028–0xd628`)
- `analysis/FINAL_VULNERABILITY_HUNT_REPORT.md` (SSL/CRL registration/unregistration review)
- `analysis/vulnerability_hunt/evidence.md` (prior static evidence ledger)
- `analysis/certificate_analysis/eight_new_entries.md` (peer file callback architecture and missing upstream registration caller / applet program artifacts)
