> **Correction 2026-12-27 (alfredo36101, verified):** File-open callback never moved: setter writes 0xf0e08 (0xad18), wkcFileOpenPeer reads 0xf0e08 (0xad80), first slot as in 23.0.0. Destinations +0x80: 0xf0d18, 0xf0e08, 0xf0f40, 0x109670. Null path memset clears pasteboard table (0xe124-130, size 0x48).

# PEER_WKC Lifecycle and Ownership — Phase 2

**Scope:** static follow-up of the supplied Phase 1 `peer_wkc` analysis, focused on callback-table registration, the indirect helper, visible consumers, and lifecycle/ownership evidence for HOS-labeled 23.0.0 and 23.5.0 core_3 artifacts.

**Method:** recomputed SHA-256 hashes; inspected the extracted NRO bytes, existing symbol TSVs, and AArch64 disassembly; parsed the NRO dynamic relocation tables for the import reached by the callback setters. No binaries were executed, no retail-console test was performed, and no keys or proprietary files are included here.

**Claim labels:** **VERIFIED** means directly visible in the named inspected artifact; **INFERRED** means a supported interpretation with an unresolved link; **UNKNOWN** means the necessary evidence is absent. “VERIFIED” describes static artifact evidence, not signed-NCA authenticity or runtime execution.

## 1. Executive Summary

- **VERIFIED:** In both core_3 builds, `wkcFileCallbackSetPeer` receives a source pointer in `x0`, sets `x1=x0`, prepares a module-global destination and `x2=0x138` (312 bytes), then tail-branches through a CFI veneer whose dynamic relocation names `memcpy`. The destination is returned by `wkcFileCallbackGetPeer`.
- **VERIFIED:** The other inspected callback-table setters for audio, media player, pasteboard, and thread also prepare global destinations and fixed byte counts and tail-branch to the same `memcpy` import veneer. Their sizes are 0x40, 0x238, 0x48, and 0x28 bytes, respectively. This establishes static byte-copy registration wrappers; it does not establish provider ownership of memory referenced by pointer fields within those byte ranges.
- **VERIFIED:** `wkcFileOpenPeer` reads a non-null candidate callback pointer from global storage and transfers to it via a CFI gate; the null case returns `-1`. The observed file callback storage relationship differs between builds: the function-pointer-sized value is read at the beginning of the setter’s destination in 23.0.0, and at destination `+0x80` in 23.5.0. The report does not infer that this difference is erroneous.
- **VERIFIED:** The setter wrappers shown here contain no visible lock, refcount operation, provider allocation/free, or teardown operation. **UNKNOWN:** whether callers or other code provide synchronization, what objects are stored in the table, whether contexts are borrowed/refcounted, and what replacement/teardown does.
- **UNKNOWN:** The registration helper’s imported implementation is identified as `memcpy`, but its runtime resolution/implementation is not executed or independently verified here. No applet-side registration caller, provider lifecycle, deregistration path, or in-flight call barrier was found in this evidence set.

**Final verdict: UNKNOWN.** Static inspection demonstrates fixed-size table copying and indirect callback dispatch, but does not establish ownership of referenced contexts or a complete initialization/replacement/teardown/concurrency lifecycle. No ownership defect, race, or use-after-free is demonstrated. The previously refuted asynchronous race is not reopened.

## 2. Artifact Provenance and SHA-256

The target names below are local extracted-tree labels. **UNKNOWN:** the supplied evidence does not cryptographically bind these NROs to signed NCAs or a particular retail console installation. No conclusion about authenticity follows from the directory names.

| Target label | Variant / local extracted-tree origin | Bytes | SHA-256 | Use in this report |
|---|---|---:|---|---|
| HOS 23.0.0 | `23.0.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | Directly inspected; dynamic relocation and code evidence |
| HOS 23.5.0 | `23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | Directly inspected; dynamic relocation and code evidence |

**Artifact origin:** both target files are `peer_wkc.nro` modules in the locally supplied extracted BrowserDll/NRO tree; the `23.0.0` and `23.5.0` labels are the extraction-tree firmware labels. **UNKNOWN:** the extraction provenance chain and signed-NCA authenticity are not established by the files inspected for this report.

Supporting analysis records inspected (these are generated analysis files, not firmware artifacts):

| Record | SHA-256 |
|---|---|
| `core_3_23.0.0_peer_wkc.disasm` | `8125aade0d6b85530d0fe0a6b44b51bcebe31ca1cb54c9c3fd3e5b9ad834d01b` |
| `core_3_23.5.0_peer_wkc.disasm` | `0a5ca1a6f1eada5d32acc9e4e8afb9cf172b409741c76c6ea5af1e1b81da92cd` |
| `symbols_23.0.0_core_3_peer_wkc.tsv` | `9b31d8a1c4da1e597e4f17997e36a60538b6668a03dabf1ec91ee0c968fce05e` |
| `symbols_23.5.0_core_3_peer_wkc.tsv` | `6cb52f03caba0d7aad576dab127b5a0dde26a3df2dbc5edd11add55193ba45e2` |
| Phase 1 `PEER_WKC_PROVIDER_LIFECYCLE.md` | `dfbb3831672490bb6f3c4d360f856f8a0f8360b829dd4f05163f381a5b3ae219` |

**VERIFIED:** The Phase 1 report was read and its target NRO hashes agree with recomputation for the two core_3 files above. **UNKNOWN:** the Phase 1 report itself does not supply signed-NCA proof. Core_0 variants were not used to establish the Phase 2 call or lifecycle claims and are outside the direct Phase 2 instruction-level scope.

### Address convention

The existing symbol TSVs report NRO symbol values. The disassembly addresses used below are code virtual addresses in the ELF wrapper generated from the NRO `.text`; for these inputs, the code-file offset is VA + `0x80`. Thus, for example, symbol NRO value `0xad10` corresponds to disassembly VA `0xac90`. All instruction-level addresses below are explicitly disassembly VAs, not file offsets. This convention follows the inspected wrapper and is not a claim about runtime load addresses.

## 3. Phase 1 Findings Relied Upon

- **VERIFIED (Phase 1 report):** Phase 1 identified `wkcFileCallbackSetPeer` and `wkcFileCallbackGetPeer`, an apparent global callback-table destination, a `0x138` size, and indirect callback dispatch in a file-operation wrapper.
- **VERIFIED (Phase 1 report):** Phase 1 left the helper unresolved and treated copying as inferred. This Phase 2 review resolves the static import target as `memcpy` through dynamic relocation metadata, strengthening the copy conclusion.
- **UNKNOWN:** Phase 1 had no complete embedder/applet registration caller, provider object teardown, ownership of table-referenced contexts, or synchronization/in-flight call chain.
- **VERIFIED (task constraint):** The supplied Phase 2 task says the earlier async race was refuted and instructs not to reopen it absent new evidence. This report does not reopen or reassess that race.

## 4. Registration Helper Implementation

### 4.1 `wkcFileCallbackSetPeer`

The symbol TSV labels the function at NRO value `0xad10`, size `0x14`; corresponding disassembly entry is VA `0xac90`.

| Build | VA | Instruction | Static meaning |
|---|---:|---|---|
| 23.0.0 | `0xac90` | `mov x1, x0` | Preserve incoming source pointer as argument 2 |
| 23.0.0 | `0xac94–0xac98` | `adrp x0, 0x128000`; `add x0, x0, #0xe08` | Destination `0x128e08` |
| 23.0.0 | `0xac9c` | `mov w2, #0x138` | Copy length 312 bytes |
| 23.0.0 | `0xaca0` | `b 0x1c540` | Tail-transfer to import veneer |
| 23.5.0 | `0xac90` | `mov x1, x0` | Preserve incoming source pointer as argument 2 |
| 23.5.0 | `0xac98` | `adr x0, 0xf0d88` | Destination `0xf0d88` |
| 23.5.0 | `0xac9c` | `mov w2, #0x138` | Copy length 312 bytes |
| 23.5.0 | `0xaca0` | `b 0x19b10` | Tail-transfer to import veneer |

**VERIFIED:** Each veneer loads its function pointer from a GOT slot and branches through the CFI gate at VA `0x115c`. The corresponding dynamic relocation is `R_AARCH64_JUMP_SLOT` (`0x402`), addend 0, for symbol `memcpy`: 23.0.0 relocation target `0xf9698`; 23.5.0 target `0xc1698`. The dynamic symbol index is 172 in both inspected NROs. The veneer’s GOT indirection and the relocation are directly present in the analyzed artifacts.

**VERIFIED (static call contract):** The wrapper passes the destination in `x0`, source in `x1`, and 312 in `x2` to the imported function. **INFERRED:** Under the standard `memcpy` ABI/semantics, this is a fixed-size byte copy. The imported runtime implementation was not executed; no claim is made about runtime resolver state or invalid source-pointer handling.

### 4.2 Other callback-table setter wrappers and helper callers

The following named peer setter wrappers also tail-branch to the same build-specific `memcpy` PLT veneer. The instruction destinations and lengths are visible directly in the corresponding core_3 disassembly; symbol names/ranges are in the TSV.

| API | 23.0.0 setter VA → PLT | 23.0.0 destination / bytes | 23.5.0 setter VA → PLT | 23.5.0 destination / bytes |
|---|---|---|---|---|
| `wkcAudioCallbackSetPeer` | `0x8da4 → 0x1c540` | `0x128d18` / `0x40` | `0x8da4 → 0x19b10` | `0xf0c98` / `0x40` |
| `wkcFileCallbackSetPeer` | `0xac90 → 0x1c540` | `0x128e08` / `0x138` | `0xac90 → 0x19b10` | `0xf0d88` / `0x138` |
| `wkcMediaPlayerCallbackSetPeer` | `0xb28c → 0x1c540` | `0x128f40` / `0x238` | `0xb28c → 0x19b10` | `0xf0ec0` / `0x238` |
| `wkcPasteboardCallbackSetPeer` | `0xe10c → 0x1c540` | `0x141670` / `0x48` (only after non-null check) | `0xe10c → 0x19b10` | `0x1095f0` / `0x48` (only after non-null check) |
| `wkcThreadCallbackSetPeer` | `0x12568 → 0x1c540` | `0x14a868` / `0x28` | `0x12568 → 0x19b10` | `0x112868` / `0x28` |

**VERIFIED:** These are direct callsites visible in disassembly, and all five functions appear in both symbol TSVs. The pasteboard setter checks `x0` for zero and returns along its alternate path before the import call. There are additional general `memcpy` callsites in each module; they are not all callback-registration APIs, so this table lists the identified callback-setter callers, not every use of the standard library import.

**UNKNOWN:** Whether other non-exported or applet-side code copies tables through another helper, and whether any caller wraps these setters with locks, remains unestablished.

## 5. Callback Table Copying and Ownership

### File table storage and getter

- **VERIFIED, 23.0.0:** `wkcFileCallbackGetPeer` (NRO symbol `0xad28`, size `0x0c`; disassembly VA `0xaca8`) forms address `0x128e08` and returns it (`adrp x0, 0x128000`; `add x0, x0, #0xe08`; `ret`). This equals the destination passed by its setter.
- **VERIFIED, 23.5.0:** The same getter forms `0xf0d88` and returns it (`adr x0, 0xf0d88`; `ret` at VA `0xacb0`). This equals the setter destination.
- **VERIFIED:** The setter passes a source pointer and 0x138-byte length to `memcpy`; the module-owned global destination is therefore populated with bytes from the supplied source under the standard import contract.
- **VERIFIED, 23.0.0:** `wkcFileOpenPeer` loads `x4` from `0x128e08`, the beginning of the setter’s destination, tests it for null (`cbz x4, 0xad3c`), and for the non-null path transfers via `x17=x4` and the CFI gate. The null path sets `w0=-1`.
- **VERIFIED, 23.5.0:** `wkcFileOpenPeer` loads `x4` from `0xf0e08`, which is destination `0xf0d88 + 0x80`, tests it for null, and on the non-null path reaches the indirect CFI dispatch. The null path sets `w0=-1`.

The two builds therefore expose a statically observable slot-location difference (`+0` versus `+0x80`) for the callback consumed by `wkcFileOpenPeer`. **UNKNOWN:** the formal table layout/version contract, whether other entries moved correspondingly, and whether this is expected ABI evolution. It is not treated as a mismatch or defect without the provider-side structure definition and registration evidence.

### Shallow copy versus pointee ownership

**VERIFIED:** The import arguments establish a byte-copy operation for the specified table-sized region. This is a value copy of the bytes in the source range, not evidence of recursively copying objects referenced by pointer-valued bytes.

**INFERRED:** Any pointer fields inside that region would be copied as pointer values by ordinary `memcpy`. **UNKNOWN:** the table field map, which fields are pointers, whether any pointed-to context is embedded/owned/refcounted, and whether the source table may be temporary. The 0x138 size alone does not establish table schema or ownership policy.

## 6. Context Object Lifetime

- **VERIFIED:** The setter wrappers inspected do not themselves allocate or free provider contexts or adjust visible reference counts. The file setter is only a short argument-preparation/import wrapper.
- **UNKNOWN:** Allocation origin, owner, retain/release behavior, destructor, and lifetime of any context pointer reachable from a callback table. No context field offsets or complete provider type were established from the inspected symbols and callsites.
- **UNKNOWN:** Whether a context is copied, borrowed for process lifetime, refcounted, or owned by a separate applet cannot be decided from copying the table bytes.

## 7. Initialization, Replacement and Teardown

- **VERIFIED:** The peer NRO exports setters/getters and consumer functions. Setter invocation is possible in the interface represented by the module; presence of an export is not proof of a retail caller.
- **UNKNOWN:** Initialization order, number/order of registrations, duplicate registration behavior, replacement policy, deregistration, and teardown order. The target evidence available here contains no caller chain from systemWeb/openWeb or another provider into `wkcFileCallbackSetPeer` and no owner destructor chain.
- **UNKNOWN:** Whether the library is unloaded only at process termination, remains resident across provider teardown, or is reset/reinitialized on applet boundaries.
- **VERIFIED:** The setter wrapper itself does not visibly clear the global table before copying, and it contains no error-return branch around the `memcpy` tail call. **UNKNOWN:** whether outer callers serialize registration or validate the source table first.

## 8. Synchronization and In-Flight Calls

- **VERIFIED:** In the shown file setter and `wkcFileOpenPeer` code regions, no lock, atomic exchange, refcount acquisition, epoch, or explicit quiescence operation is visible. `wkcFileOpenPeer` loads the candidate target into `x4` before null-checking and indirect dispatch.
- **UNKNOWN:** Synchronization may exist in callers, initialization-thread confinement, or provider code not present in the reviewed evidence. The absence of a lock in these functions alone does not establish concurrent replacement.
- **UNKNOWN:** Whether callback invocation can overlap registration/replacement or provider teardown; whether another thread can retain a loaded callback pointer; and whether table writes are observed atomically. The artifact does not provide a complete inter-thread execution/lifetime proof.
- **VERIFIED (scope constraint):** The prior async race remains out of scope because the task says it was refuted. This report does not reframe the race as an open finding, defect, or new hypothesis.

No race, use-after-free, or unsafe in-flight replacement is claimed.

## 9. Counter-Evidence and Alternative Explanations

- **VERIFIED counter-evidence to “setter retains the source table pointer”:** the setter passes a global destination, the incoming pointer as the source, and a finite size to a relocation naming `memcpy`; the getter returns that destination. This supports copying the table bytes rather than retaining only the table’s top-level address.
- **VERIFIED limit to the counter-evidence:** a byte copy does not establish ownership of referenced contexts or the source pointer’s required lifetime if pointers are stored within the table.
- **VERIFIED alternative to a lifecycle defect:** missing lock/refcount instructions in the wrapper could be explained by serialized registration, immutable-after-init state, thread confinement, or outer synchronization; none is confirmed here.
- **VERIFIED alternative to the build slot-offset difference being an error:** ABI/table layout may have changed between builds. No authoritative structure definition, caller-side build match, or regression evidence was available to decide.
- **UNKNOWN:** whether the dynamic loader’s runtime `memcpy` resolution or the consumer’s callback slot matches these static expectations on a particular retail device.

## 10. Missing Artifacts

1. Provider/embedder binaries and symbols (including relevant systemWeb/openWeb program binaries and NPDM) that register the peer callbacks.
2. Matching source or authoritative ABI definitions for the callback tables, including field offsets and context semantics.
3. The owner/provider initialization, replacement, deregistration, and destructor call chains.
4. Cross-thread callsites and synchronization primitives beyond the inspected wrappers, or an explicit single-thread/immutability contract.
5. Retail build provenance linking each extracted NRO to its signed NCA and the target console build.
6. Primary evidence for the earlier async-race refutation, if independent reproduction of that prior conclusion is required. This task’s constraint is respected; the race was not reopened.

## 11. Unresolved Questions

- What exact structures and callback/context fields are represented by the 0x138-byte file table and the other setter lengths?
- Why does `wkcFileOpenPeer` read at table offset 0 in the 23.0.0 artifact and at offset 0x80 in 23.5.0, and do the corresponding provider structures match each build?
- Which retail process calls each setter, and at what initialization stage?
- Are tables immutable after initialization, or can they be replaced or cleared while consumers are active?
- What owns each pointed-to context, and what proves that it outlives every callback call?
- What synchronization or quiescence contract governs applet teardown and in-flight callbacks?

## 12. Final Conclusion

**VERIFIED:** For both inspected core_3 artifacts, the file-callback setter prepares a module-global destination, source pointer, and 0x138-byte length and tail-branches through a CFI import veneer whose dynamic relocation identifies `memcpy`. The getter returns the same destination. The four other callback-table setters examined use the same import veneer with fixed table lengths. `wkcFileOpenPeer` dispatches a non-null global callback target through CFI and returns `-1` on its observed null path. The callback slot location differs between the two build-labeled artifacts.

**UNKNOWN:** This evidence does not identify provider-side table schemas, ownership of pointees, caller/app boundaries, initialization/replacement/deregistration/teardown, or concurrency behavior. It neither confirms nor refutes a lifecycle ownership defect.

**Final verdict: UNKNOWN**

No `OWNERSHIP_DEFECT` is demonstrated. No `SAFE_OWNERSHIP` conclusion is justified without the missing provider/context lifetime and synchronization chain. No runtime exploitability, race, or use-after-free is claimed.

