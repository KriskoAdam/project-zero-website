# Phase 6 Task 3 — Peer_WKC Cross-Variant Registration and Teardown Closure

- Report ID: `PHASE6_03_PEER_WKC_REGISTRATION_TEARDOWN`
- Date: 2026-12-30
- Device / firmware scope: own console dump `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch` (firmware builds 23.0.0, 23.5.0, 23.6.0; NRO NPDM core variants `core_3` and `core_0`).
- Method: static analysis only. Decoded NRO/NSO images were parsed and disassembled with the local script `tools/peer_wkc_teardown_audit.py` (Python 3.13, capstone 5.0.7). No payload, applet, emulator or console was run. No signature, load-path or runtime attribution was tested.
- Companion machine evidence: `reports/peer-wkc-teardown-closure/` (see [Evidence and provenance](#evidence-and-provenance)).
- Address convention: NRO VA = byte offset in the decoded `.nro`; host VA = load-relative VA in the NSO flat image (text at 0).

> **Context disclaimer.** The task seed describes a "0x98-byte object, vtable VA `0x7102e2b6c0`, callback slots `+0x10/+0x18/+0x20/+0x28`, ownership through `[x8+0x60]`". This report does **not** adopt that model: it is not supported by any binary inspected here (see Verdict and section 2). The binary evidence shows that Peer_WKC is a C-ABI callback registry of flat global tables. The task seed's 44 registration call sites are nevertheless real and are re-derived here from host imports (section 3).

---

## 1. Verdict

**NO MEMORY-SAFETY VULNERABILITY PROVEN for the inspected Peer_WKC registration, dispatch and teardown scope. The registration mechanism closes: callbacks are stored by value in process-resident BSS tables, every indirect call site reads the slot through a NULL check, callback targets are resident code addresses with no freed heap context, and no unregistration, table clearing or table-touching finalizer exists in any inspected variant.**

Status by acceptance item:

| Acceptance item | Status | Basis |
|---|---|---|
| All 44 host registration sites classified | DONE | `reports/peer-wkc-teardown-closure/host_registration_sites_44.tsv` (44 rows: 7 × 6 + 2 extra on `LibAppletOff`); section 3 |
| Every callback table slot has an ownership/lifetime verdict | DONE | 5 Peer_WKC tables (File, MediaPlayer, Audio, Pasteboard, Thread) + 12 (core_3) / 14 (core_0) single-slot globals; sections 2, 4, 5 |
| Teardown traced to final release | DONE (with one UNKNOWN) | peer_wkc `DT_FINI_ARRAYSZ=0`, no table references in `DT_INIT`/`DT_INIT_ARRAY`/`DT_FINI`; no clear/unregister export; unreachable Pasteboard table; residual module-unload/process-exit behavior UNKNOWN (sections 5, 12) |
| Cross-variant differences explicitly listed | DONE | section 8 (core_0 EPUB File-table re-registration in `WKCWebKitInitialize`, table sizes, extra core_0 single-slot setters, 44 vs 42+2 host sites) |
| Vulnerability claimed only with complete trigger-to-consequence chain | DONE (no claim) | no complete chain found; residual candidates are recorded as UNKNOWN in sections 10 and 12 |

Residual risk statements (not vulnerabilities):

1. **UNKNOWN — concurrency.** The setters, dispatchers and finalizers contain no locks, atomics, reference counts, generation counters or ordering barriers. If any host applet rewrites a table while another thread is inside a Peer_WKC dispatcher (or inside a callback), a torn table read is theoretically possible. No evidence of such concurrent use was found in the static call sites; runtime threading was not tested.
2. **UNKNOWN — module unload / process exit.** Host applets pass pointers into their own `.text`. Whether the loader can unload an NRR module or applet image while a Peer_WKC table still holds a pointer into it depends on OS loader behavior that is outside the inspected artifacts.
3. **UNKNOWN — single-slot callback payloads.** For the direct single-slot setters, arguments inspected in 23.0.0 `systemWeb` and 23.6.0 `LibAppletOff` are code pointers or boolean flags, not heap pointers. The remaining host/build combinations were not individually argument-traced; a heap context pointer passed in another build is not excluded, only unobserved.

---

## 2. Object, vtable, and ownership model

### 2.1 Confirmed facts (binary evidence)

- `peer_wkc` exposes a **C-style API**. In 23.5.0 `core_3` its dynamic symbol table has **175** focus symbols (C callback-related names; `peer_exports_focus.tsv`) of which the only C++-mangled exports are the 13 `nxLogPrint` logging methods (`negative_claims.txt`): `_ZN10nxLogPrint*`. There is no class, constructor, destructor, allocator or vtable symbol for a Peer_WKC object.
- **The claimed 0x98-byte object and vtable are not present in any inspected image.** Literal searches for `0x7102e2b6c0` (u64), `0x2e2b6c0` (u32) and `0x2e2b6c0` (u64) over `peer_wkc`, `webkit_wkc`, `oss_wkc` (all 6 module variants) and all 7 host main images return **0 hits** (`negative_claims.txt`; search code in `tools/peer_wkc_teardown_audit.py` lines 713-725).
- **Ownership model: process-global, static, per-module BSS tables copied by value from the caller.** Each table setter writes a block of caller-supplied bytes into a fixed address inside `peer_wkc`'s data/BSS image:

| Table (setter) | core_3 23.0.0 dest | core_3 23.5.0 = 23.6.0 dest | copy size | core_0 23.0.0 = 23.5.0 = 23.6.0 dest | copy size | copy mechanism |
|---|---|---|---|---|---|---|
| File (`wkcFileCallbackSetPeer`) | `0x128e08` | `0xf0e08` | `0x138` | `0x1546b0` | `0x100` | tail-call `memcpy` (PLT `0x1c5c0` c3-23.0, `0x19b90` c3-23.5/23.6, `0x24690` c0) |
| Audio (`wkcAudioCallbackSetPeer`) | `0x128d18` | `0xf0d18` | `0x40` | `0x1445c0` | `0x40` | c3 `memcpy`; c0 inline `ldp/stp` at `0xd320` |
| MediaPlayer (`wkcMediaPlayerCallbackSetPeer`) | `0x128f40` | `0xf0f40` | `0x238` | `0x1547b8` | `0x1e0` | tail-call `memcpy` |
| Pasteboard (`wkcPasteboardCallbackSetPeer`) | `0x141670` | `0x109670` | `0x48` | `0x164e88` | `0x48` | c3 `memcpy` with NULL check; c0 inline stores with NULL clear |
| Thread (`wkcThreadCallbackSetPeer`) | `0x14a868` | `0x112868` | `0x28` | `0x16e098` | `0x28` | tail-call `memcpy`; c0 inline stores |

  Evidence: `peer_setters.tsv`, `setter_fini_disasm.txt` (e.g. 23.5.0 core_3 `wkcFileCallbackSetPeer` @ `0xad10`: `mov x1,x0; adr x0,#0xf0e08; mov w2,#0x138; b #0x19b90` → `memcpy`, GOT slot `0xc1698`). The 23.5.0 and 23.6.0 `core_3` `peer_wkc` images are byte-identical (SHA-256 `c4426f6f…8e8a`); `core_0` 23.5.0 and 23.6.0 are also identical (`a1d7365f…6938`).

- **Table xrefs are read-only outside the setter.** `table_global_xrefs.tsv` and `table_xref_summary.tsv` cover all references to the 5 table base addresses in all 6 `peer_wkc` variants:

| Variant | File R/W | Media R/W | Audio R/W | Pasteboard R/W | Thread R/W |
|---|---|---|---|---|---|
| 23.5.0 core_3 | 78 / 0 | 73 / 0 | 8 / 0 | 10 / 0 | 5 / 0 |
| 23.5.0 core_0 | 32 / 0 | 62 / 0 | 6 / 7* | 10 / 8* | 2 / 6* |

  `*` All writes in core_0 are inline stores **inside the setter function body** (classified `WRITE` because they are not a `memcpy` tail call; the scanner's `WRITE_SETTER` tag covers the single setter entry reference; see `peer_setters.tsv` `stores` column for their addresses). No instruction outside a setter writes to any of the 5 tables. Read references are in dispatcher functions only; getters such as `wkcFileCallbackGetPeer` (`0xad28` core_3 23.5.0, `adr x0, #0xf0e08`) return the table address.
- **No dispatcher ever writes the table.** Example: `wkcFileOpenPeer` @ `0xad38` reads `[table + off]` with a plain `ldr` and `cbz` NULL guard.

### 2.2 The `+0x10/+0x18/+0x20/+0x28` offsets and `[x8+0x60]`

- The byte offsets `+0x10`, `+0x18`, `+0x20`, `+0x28` do exist **inside the flat tables** (they are slots 2–5 of the 0x28-byte and larger tables), but they are entries of a by-value struct in BSS, not fields of a heap object with a vtable. `[x8+0x60]` is not part of any Peer_WKC table or setter; the setters never dereference a context pointer: core_3 setters pass `x0` directly to `memcpy`, core_0 setters read fields from `[x0]` directly and do not call through a stored function pointer.
- **Strong inference.** The 0x98-object/vtable model belongs to a different object family (Phase 6 Task 1's WC-01 runtime vtable `0x7102e3cd90` is a similar-looking but different address; not localised here). It must be retired for Peer_WKC.

### 2.3 Single-slot callback globals (no table)

Exported single-slot setters in `peer_wkc` (`peer_setters.tsv`); all are `str x0,[adrp+off]; ret` (one `strb w0` flag), with no NULL check and no unregister:

| Setter (core_3 23.5.0 / core_0 23.5.0) | core_3 VA → global | core_0 VA → global |
|---|---|---|
| `wkcNetSetIsNetworkAvailableCallbackPeer` | `0xf208` → `0x109748` | `0x13910` → `0x164ee0` |
| `wkcNetSetSocketErrorCallbackPeer` | `0xf218` → `0x1096b8` | `0x13920` → `0x164ed8` |
| `wkcSetLoggingCallbackPeer` | `0xf868` → `0x109758` | (not exported in core_0 focus set) |
| `wkcSetReportAllocFailureCallbackPeer` | `0xf7b0` → `0x109750` | `0x13d40` → `0x164f78` |
| `wkcSetVirtualAddressCallbackEnabledPeer` | `0xaa20` → `0xf0df0` (`strb` bool) | `0xfa70` → `0x154680` (`strb`) |
| `wkcMemorySetCheckMemoryAllocatableProcPeer` | `0xc284` → `0xf15d0` | `0x10e50` → `0x164e18` |
| `wkcMemorySetAllocateMemoryPagesProcPeer` | `0xc294` → `0x109610` | `0x10e60` → `0x154da8` |
| `wkcMemorySetFreeMemoryPagesProcPeer` | `0xc2a8` → `0x109618` | `0x10e70` → `0x154db0` |
| `wkcMemorySetNotifyMemoryAllocationErrorProcPeer` | `0xc254` → `0xf15b8` | `0x10e20` → `0x164e00` |
| `wkcRegisterGetCurrentTimeProcPeer` | `0x99a4` → `0xf0d58` | `0xe9f0` → `0x154600` |
| `wkcDrawContextSetCallbacksPeer` (3 guarded slots, write-once-if-zero) | `0x5d34` → `0xdc9e0/0xdc9e8/0xdc9f0` | `0x4450` → `0x11d510/0x11d518/0x11d520` |
| `wkcLayerInitializeCallbacksPeer` (7 slots, unconditional) | `0x7218` → `0xf0ce0…0xf0d10` | `0x5580` → `0x131c08…0x131c38` |
| `wkcSetReportArrowFunctionCallbackPeer` (core_0 only) | — | `0x13ce0` → `0x164f68` |
| `wkcSetReportArrowFunctionThisCallbackPeer` (core_0 only) | — | `0x13d10` → `0x164f70` |
| `wkcNetSetPrefetchDNSCallbackPeer` (**no-op**) | `0xf1e0`: `ret` only | `0x138d0`: `ret` only |

Note: `wkcNetSetPrefetchDNSCallbackPeer` performs **no store at all** despite its name; it is not a registration path.

---

## 3. Registration-site inventory

### 3.1 Reconciliation of the 44 sites

All 44 sites are direct host-applet call sites to Peer_WKC registration entry points (either through `webkit_wkc`'s one-instruction `WKCWebKitSet*Procs` wrappers or directly to `peer_wkc` exports). Every host applet registers on startup with fixed templates:

| Host / build | `WKCWebKitSetFileSystemProcs` | `WKCWebKitSetMediaPlayerProcs` | `WKCWebKitSetThreadProcs` | `wkcAudioCallbackSetPeer` | `wkcNetSetSocketErrorCallbackPeer` | `wkcSetVirtualAddressCallbackEnabledPeer` | Extra core_0 arrow setters | Total |
|---|---|---|---|---|---|---|---|---|
| 23.0.0 systemWeb | `0x72e7f4` | `0x812780` | `0x7c2300` | `0x8127d4` (B) | `0x7410bc` | `0x72e7ac` | — | 6 |
| 23.0.0 openWeb | `0x7f7b0c` | `0x767b88` | `0x86a940` | `0x767bdc` (B) | `0x8bdae8` | `0x7f7ac4` | — | 6 |
| 23.5.0 systemWeb | `0x880ca0` | `0x7a9200` | `0x7d4938` | `0x7a9254` (B) | `0x838b24` | `0x880c58` | — | 6 |
| 23.5.0 openWeb | `0x86f790` | `0x86a770` | `0x8705ec` | `0x86a7c4` (B) | `0x7c52b8` | `0x86f748` | — | 6 |
| 23.6.0 systemWeb | `0x8a1ba0` | `0x86b340` | `0x8f527c` | `0x86b394` (B) | `0x8ae240` | `0x8a1b58` | — | 6 |
| 23.6.0 openWeb | `0x76782c` | `0x7602e0` | `0x88f574` | `0x760334` (B) | `0x87afc0` | `0x7677e4` | — | 6 |
| 23.6.0 LibAppletOff | `0x18d4a8` | `0x18daf8` | `0x81090` | `0x295fc` (B) | `0x158c7c` | `0x1a9ee0` | `0x1a9ed8` (ArrowCb), `0x1a9ecc` (ArrowThis) | 8 |
| **Total** | 7 | 7 | 7 | 7 | 7 | 7 | 2 | **44** |

Source: `host_registration_sites_44.tsv` (one row per site; columns build/host/symbol/provider/category/branch/GOT slot/callsite/info), generated from `host_registrations.tsv`. `summary.json` reports `direct_host_registration_sites: 44` and `host_summary` per host.

Classification per site (all 44):

1. **28 table-registration sites** = 7 hosts × 4 tables. File, MediaPlayer and Thread go through `webkit_wkc` exports `WKCWebKitSet{FileSystem,MediaPlayer,Thread}Procs` (each a 1-instruction tail branch to the `peer_wkc` setter, section 8.2); Audio calls the `peer_wkc` export `wkcAudioCallbackSetPeer` directly with a **tail `B`** from host code (visible in the 23.0.0 systemWeb context: `adr x0, #<host rodata template>` set up earlier, then a branch that never returns to the callsite).
2. **16 single-slot sites** = 7 hosts × 2 (`wkcNetSetSocketErrorCallbackPeer`, `wkcSetVirtualAddressCallbackEnabledPeer`) + 2 extra on `LibAppletOff` (`wkcSetReportArrowFunctionCallbackPeer`, `wkcSetReportArrowFunctionThisCallbackPeer`). The GOT slot is the loaded function address; in the host each is an ordinary `BL` to a PLT stub.

### 3.2 Owner, callback object, context pointer, lifetime per group

| Registration group | Static owner | Callback object | Context pointer | Lifetime guarantee | Teardown path |
|---|---|---|---|---|---|
| File / MediaPlayer / Thread via `WKCWebKitSet*Procs` (21 sites) | Host applet process; table bytes copied by value into `peer_wkc` BSS | Host `.text` function pointers + host rodata; templates are in host image (e.g. 23.0.0 systemWeb File: `adrp x1,#0xb6f000; add x1,x1,#0xfe0` → `0xb6ffe0`, `add x0,sp,#8; mov w2,#0x138; bl #0x703d80` (copy helper), `add x0,sp,#8; bl stub` at `0x72e7dc–0x72e7f4`; 23.6.0 LibAppletOff: `adrp x1,#0x9f6000; add x1,x1,#0x180; mov x0,sp; mov w2,#0x100; bl #0x7a24e0; mov x0,sp; bl #0x7b5160` at `0x18d490–0x18d4a8`) | None in recovered tables; tables are plain arrays of 8-byte pointers/sizes | Host process is alive by definition while it runs its own `.text` callbacks; `peer_wkc` BSS is writable data of a loaded module | None: no clear API is called; overwritten only by a later setter call |
| Audio direct (7 sites) | Same | Host `.text` callbacks in a 0x40-byte table | None observed in setter; pointer passed straight through | Same | None |
| Socket-error direct (7 sites) | Same | Host `.text` code pointer: 23.0.0 systemWeb `adr x0, #0x74124c; bl #0x8f7c20` (`0x7410b8–0x7410bc`); 23.6.0 LibAppletOff `adr x0, #0x158de0; bl #0x7b4ee0` (`0x158c78–0x158c7c`) | No heap context; direct code pointer | Host process | None |
| Virtual-address enabled direct (7 sites) | Same | Boolean flag (`mov w0,#1` at 23.0.0 systemWeb `0x72e7a8`), stored with `strb` | None | Static flag in `peer_wkc` BSS | None |
| Arrow-function direct (2 sites, `LibAppletOff` only) | Same | Code pointer (arguments in `registration_context_disasm.txt` @ `0x1a9ecc/0x1a9ed8`) | Not traced further | Host process | None |
| `webkit_wkc` core_0 internal File re-registration (3 builds × 1 site) | `webkit_wkc` `WKCWebKitInitialize` (see section 8.1) | `webkit_wkc` `.text` wrappers (static, never freed) | Static buffer `0x127bc40`/`0x127bd40` (webkit BSS) | Static module data | None |

### 3.3 Negative / coverage results

- Hosts never import `wkcPasteboardCallbackSetPeer` nor `WKCWebKitSetPasteboardProcs`; **the Pasteboard table is never registered by any inspected host**, although `peer_wkc` initializes it to zero and dispatchers NULL-check it.
- Hosts never call any of the other single-slot setters (`wkcMemorySet*`, `wkcRegisterGetCurrentTimeProcPeer`, `wkcDrawContextSetCallbacksPeer`, `wkcLayerInitializeCallbacksPeer`, `wkcNetSetIsNetworkAvailableCallbackPeer`, `wkcSetLoggingCallbackPeer`, `wkcSetReportAllocFailureCallbackPeer`).
- No host writes a NULL or zero to a Peer_WKC table or single-slot global; no host calls any `*Clear*`/`*Unset*`/`*Finalize*` registration teardown function.
- Each host imports a large WKC/WebKit surface (23.0.0 hosts 1613, 23.5.0/23.6.0 systemWeb+openWeb 1623, 23.6.0 LibAppletOff 1579 site rows in `host_registrations.tsv` / `host_summary.tsv`; most are ordinary WebKit API calls), but only the 44 rows above fall in the registration categories.

---

## 4. Callback invocation paths

### 4.1 Peer_WKC-side dispatch

- **Confirmed.** Every read reference to the five tables is a plain `ldr`/`ldp` from the table base followed by a NULL test (`cbz`) of the slot before the indirect branch, e.g.:
  - `wkcFileOpenPeer` @ `0xad38` (core_3 23.5.0): table slot loaded from `0xf0e08` region, `cbz` guard, then call.
  - `wkcPasteboardClearPeer` @ `0xe07c` (core_3 23.5.0): `adrp/ldr` table slot, `cbz`, `mov x17, <slot>`, tail branch through CFI veneer.
  - Indirect branches pass through the module's CFI/veneer check (the `adr x17, #0` style marker patterns in `peer_setters.tsv`/disasm), which enforces target authentication only, not lifetime.
- Read counts per table are in `table_xref_summary.tsv` (section 2.1 table). Because a NULL slot terminates dispatch via `cbz`, a zero-initialized or partially initialized table cannot call address 0.
- **Slot-level verdict:** every slot of all 5 tables is read only inside `peer_wkc`, with NULL check, under the table semantics above. For File/Media/Thread/Audio the populated targets are host `.text` code pointers; for Pasteboard no slot is ever populated in the inspected set (all zero).
- Slot offsets `+0x10/+0x18/+0x20/+0x28` (table entries 2–5) follow the same single code pattern as all other entries; no entry-specific difference exists in dispatch.

### 4.2 Host-side invocation of stored callbacks (selection)

- The `peer_wkc` dispatchers call back into host-supplied functions while webkit/browser code calls `peer_wkc` APIs. Callers of these APIs from `webkit_wkc` number 63 imported callback/callsite symbols (core_3) / 62 (core_0) with 102 / 97 static call sites in all builds (`webkit_summary.tsv`, `webkit_imports_sites.tsv`). These include normal data-path calls and module teardown calls (`wkcNetShutdownPeer`, `wkc*FinalizePeer`, `wkcSSLRegister*`/`Unregister*`), none of which writes the callback tables.
- Because the registered targets are resident host/module code and the tables hold no heap pointers, invoking a callback after the *registration-time stack buffer* (the table template copied in `memcpy`) is gone is safe: the setter copies bytes **by value** into BSS. The stack template is dead immediately after the setter returns and is never referenced again.

---

## 5. Teardown and finalization paths

### 5.1 peer_wkc module finalization

For all 6 variants, dynamic tags (`setter_fini_disasm.txt` "dynamic summary" lines; intros in `tools/peer_wkc_teardown_audit.py`):

| Variant | `DT_INIT` | `DT_FINI` | `DT_INIT_ARRAY` | `DT_FINI_ARRAY` size |
|---|---|---|---|---|
| core_3 23.0.0 | `0x1360` | `0x1550` | `0xf8000` (2 entries: `0x2050`, `0x6d8c`) | `0` |
| core_3 23.5.0/23.6.0 | `0x1360` | `0x1550` | `0xc0000` (2 entries: `0x2050`, `0x6d8c`) | `0` |
| core_0 23.0.0 | `0x23c20` | `0x23dd0` | `0x101000` (2 entries: `0x1860`, `0x51d0`) | `0` |
| core_0 23.5.0/23.6.0 | `0x23c20` | `0x23dd0` | `0x101000` (2 entries: `0x1860`, `0x51d0`) | `0` |

- `DT_FINI` is the compiler's standard C++ runtime finalizer (`__cxa_finalize` / empty fini-array loop then unregister-frame call): core_3 `0x1550–0x15dc`, core_0 `0x23dd0–0x23e5c`. Its `FINI_ARRAY` range is empty (`FINI_ARRAYSZ=0`), and **no instruction in `DT_FINI` references any of the 5 callback tables or any single-slot global** (it only touches addresses around `0xc0010`/`0x101ca8` and runtime helpers).
- `DT_INIT_ARRAY[0]` is the frame/EH registration thunk (`0x1860`/`0x2050`). `DT_INIT_ARRAY[1]` (`0x6d8c` core_3, `0x51d0` core_0) initializes an unrelated static object at `0xdca08` (core_3) or `0x11d930` (core_0); those ranges do not overlap any callback table (`0xf0d18…0x112868` core_3; `0x1445c0…0x16e098` core_0). `DT_INIT` likewise does not write the tables.
- **Conclusion:** no finalizer or initializer in `peer_wkc` clears, poisons or frees callback tables or single-slot globals. The tables live until the module's BSS disappears (module unload / process exit).

### 5.2 Registration teardown API surface

- There is **no exported unregister/clear/reset function** for the 5 tables in any variant (`peer_exports_focus.tsv`, 175/177 focus symbols per variant). The only way to change a table after registration is to call the setter again with a new block.
- The only NULL-tolerant paths are:
  - `wkcPasteboardCallbackSetPeer` (core_3 `0xe18c`: `cbz x0, #0xe1a4` → `memset(table, 0, 0x48)`; core_0 `0x12490` has a corresponding zeroing path). **No host or module calls it with NULL, or at all.**
- **Correction to earlier reports:** `wkcThreadCallbackSetPeer` does **not** have a NULL guard in any variant (core_3 23.5.0 `0x125e8`: `mov x1,x0; adrp x0,#0x112000; add x0,x0,#0x868; mov w2,#0x28; b memcpy`; core_0 23.5.0 `0x179d0`: `ldr x9,[x0]; str x9,[x8]` without `cbz`). Passing NULL to it would crash on `memcpy`/`ldr`, but no caller passes NULL.

### 5.3 Host-side teardown and final release trace

- Host applets register a fixed set of tables once per process during their WKC initialization path; no host teardown de-registers them (no calls, no writes). Since table storage is `peer_wkc` BSS and callback targets are host/module `.text`, **there is no heap release step at all** on the callback path: nothing is allocated for a callback registration, so there is no free to double-free or use after free.
- The only heap-like objects near this path are `webkit_wkc` core_0's EPUB objects (section 8.1): `EPUB::initialize` (`0xe2e530`) allocates `0x10` bytes via `0xd8eba0` and stores the pointer at global `0x127bc30`; `EPUB::finalize` (`0xe2e580`) frees those EPUB objects. Neither touches the File callback table; the table buffers `0x127bc40`/`0x127bd40` are static module BSS and are never freed.
- **Final release chain:** process applet startup → host copies template → `peer_wkc` table populated → dispatch uses slots → (if registration repeats) table overwritten with another resident template → process/module teardown drops BSS. No step frees memory that a stored callback or context can later reference.

---

## 6. Lifetime and concurrency analysis

| Mechanism | Presence in Peer_WKC registration/dispatch | Evidence |
|---|---|---|
| Reference counting | None | Setters/dispatchers disassembly (`peer_setters.tsv`, `table_global_xrefs.tsv`); no atomic/refcount ops |
| Locks / mutexes | None in setters/dispatchers/finalizers | No `ldaxr/stlxr`, `cas`, or lock calls near table accesses; table xrefs are plain `ldr/str/memcpy` |
| Atomics / generation counters / sequence locks | None | same |
| Nulling of slots | Only `wkcPasteboardCallbackSetPeer` NULL path; never reached by any inspected caller; zero-init at load | section 5.2 |
| Partial registration visibility | Table copies are not atomic (byte/word loops inside `memcpy`, or multiple `stp` stores). A concurrent dispatcher could observe a torn table. **No evidence of any concurrent writer/reader pairing was found**: setters are called from host initialization sequences, and `webkit_wkc`'s only internal setter call is in `WKCWebKitInitialize`. Runtime thread timing was not tested → UNKNOWN | `peer_setters.tsv`; `registration_context_disasm.txt`; `webkit_imports_sites.tsv` |
| Callback execution after owner destruction | Not reachable with freed target: targets are resident `.text`, no heap context. After *module* unload of a host, a pointer would dangle, but a host cannot call or be scheduled after its image unloads; cross-module unload timing (webkit ↔ host) is OS behavior → UNKNOWN | sections 3.2, 5.3, 12 |
| Callbacks during teardown | No callback invocations occur in `peer_wkc` `DT_FINI`/`DT_INIT_ARRAY`; no callback-table access there | `setter_fini_disasm.txt` |
| Type confusion | Callbacks are untyped `void*` slots called through CFI veneers; Peer_WKC does not validate the pointed-to function's type. This is a design property of a C callback API. Every populated slot in the inspected set receives a function pointer of the table's expected kind from the host/`webkit_wkc`'s own static wrapper, so no mismatch was observed. A wrong-type pointer would require a caller bug not present in the inspected binaries | `registration_context_disasm.txt`; `webkit_wrappers.tsv` |

---

## 7. Error and duplicate-registration paths

- **Setters return `void`** (or no meaningful status; `wkcDrawContextSetCallbacksPeer` returns `w0=1`). There is no failure result, no validation of the block contents, and no rollback. A failed registration therefore appears only as a NULL slot (already zero or never written), which dispatchers treat as "no callback".
- **Duplicate registration = overwrite.** Calling a table setter again copies the new block over the old one in place. Because readers are NULL-checked but not synchronized, duplicate registration concurrent with dispatch could expose a mixed table (UNKNOWN, section 6).
- **Partial registration**: if a table setter is never called, the table stays all-zero (BSS), and all dispatch sites NULL-check. If a caller supplied a partially filled block, unset entries would be NULL and are skipped. No fault occurs.
- **`webkit_wkc` core_0 re-registration chain** (the only replacement-registration sequence observed):
  1. `WKCWebKitInitialize` reads the current File table pointer with `wkcFileCallbackGetPeer` (returns `peer_wkc`'s global File table address).
  2. It passes it to `WKCWebView::EPUB::EPUBFileProcsWrapper` (`0xe31450` in 23.6.0 core_0; input pointer is `0x1253af0`-relative GOT-loaded in 23.6.0), which copies the `0x100`-byte File table into `webkit_wkc` BSS at `0x127bc40`/`0x127bd40`, patches the wrapper function pointers, and returns `0x127bd40`.
  3. It calls `wkcFileCallbackSetPeer` (`0xe2bdf4` in 23.5.0/23.6.0 core_0; `0xe2b4b4` in 23.0.0 core_0) with that pointer, replacing the host's File table with the wrapper table.
  - The getter result is always a valid non-NULL address (the `peer_wkc` global), so the wrapper's input is a live 0x100-byte block. The replacement table is in static `webkit_wkc` BSS. If the host registers File again after `WKCWebKitInitialize`, the host's table wins; order is static initialization order, not traced at runtime → UNKNOWN but no memory-safety consequence either way (both tables are live static data).
  - `EPUB::finalize` does not clear the File table or free its BSS copy (section 5.3).

---

## 8. Cross-variant comparison

### 8.1 Module and table differences

| Item | 23.0.0 core_3 | 23.5.0 core_3 | 23.6.0 core_3 | 23.0.0 core_0 | 23.5.0 core_0 | 23.6.0 core_0 |
|---|---|---|---|---|---|---|
| `peer_wkc` SHA-256 (short) | `00d7a18a…dece` | `c4426f6f…8e8a` | `c4426f6f…8e8a` (identical to 23.5.0) | `8c3375f2…8b92` | `a1d7365f…6938` | `a1d7365f…6938` (identical to 23.5.0) |
| Table globals | `0x128d18…0x14a868` | `0xf0d18…0x112868` | same as 23.5.0 | `0x1445c0…0x16e098` | same | same |
| File/Media/Thread table size | `0x138 / 0x238 / 0x28` | same | same | `0x100 / 0x1e0 / 0x28` | same | same |
| Thread setter NULL guard | none | none | none | none | none | none |
| Pasteboard setter NULL→memset | yes | yes | yes | yes (inline) | yes | yes |
| `wkcSetReportArrowFunction*Peer` exports | no | no | no | yes (`0x13ce0`, `0x13d10`) | yes | yes |
| `webkit_wkc` SHA-256 (short) | `dc479958…db9a` | `fb7d856a…3892` | `40cd225a…40f3` | `402ab635…5cb8` | `75e12c89…4e80` | `75e12c89…4e80` (identical to 23.5.0) |
| EPUB symbols + wrapper table in `webkit_wkc` | absent | absent | absent | present | present | present |
| `webkit_wkc` internal setter call sites | 0 | 0 | 0 | 1 (`wkcFileCallbackSetPeer` @ `0xe2b4b4`) | 1 (@ `0xe2bdf4`) | 1 (@ `0xe2bdf4`) |
| `webkit_wkc` callback imports / static sites | 63 / 102 | 63 / 102 | 63 / 102 | 62 / 97 | 62 / 97 | 62 / 97 |
| Host builds | systemWeb, openWeb (6+6 sites) | systemWeb, openWeb (6+6) | systemWeb, openWeb (6+6), LibAppletOff (8) | — | — | LibAppletOff (8 sites, core_0) |

### 8.2 `webkit_wkc` wrapper exports

`WKCWebKitSet{FileSystem,MediaPlayer,Pasteboard,Thread}Procs` are single-instruction wrappers (one `b` to the `peer_wkc` setter) in each build; 23.6.0 core_3 `0x1a9aa44→0x1aa47e0`, `0x1a9aa4c→0x1aa47f0`, `0x1a9aa54→0x1aa4800`, `0x1a9aa5c→0x1aa4810`; 23.6.0 core_0 `0xe2c8e0→0xe3a1d0`, `0xe2c8f0→0xe3a3b0`, `0xe2c900→0xe3a3c0`, `0xe2c910→0xe3a3d0`; full list in `webkit_wrappers.tsv`. The wrappers pass the caller's pointer straight through, so table setter behavior is identical in both paths.

### 8.3 Consistency assessment

- Ownership and teardown behavior is **consistent across all 6 module variants and all 7 host images** apart from:
  1. the core_0-only `webkit_wkc` EPUB File-table replacement (section 8.1/7) — still uses static storage, no free, so no lifetime inconsistency; it is the only case where two different modules write the same Peer_WKC table;
  2. the core_0-only extra single-slot setters (`wkcSetReportArrowFunctionCallbackPeer`, `wkcSetReportArrowFunctionThisCallbackPeer`) and the `LibAppletOff` host using them;
  3. core_3 vs core_0 table sizes/offsets and inline vs `memcpy` copy implementation (same by-value semantics).
- No variant has a clear-after-register path, a finalizer that touches the tables, or a setter reachable from an external input.

---

## 9. External-trigger analysis

- **Creation/registration trigger:** host applet process startup. The 44 static call sites lie in the applets' initialization code (`WKCWebKitSet*Procs` calls next to `WKCWebKitInitialize`-style setup; e.g. 23.6.0 `LibAppletOff` File registration copies a template from `0x9f6000+0x180` and calls the stub at `0x18d4a8`). The `webkit_wkc` core_0 re-registration is triggered inside `WKCWebKitInitialize`.
- **Invocation trigger:** `webkit_wkc`/`oss_wkc` browser operations call `peer_wkc` APIs; `peer_wkc` dispatches through the registered slots. Covered by the 102/97 static `webkit_wkc` call sites into Peer_WKC callback APIs (`webkit_imports_sites.tsv`).
- **Destruction trigger:** none found in the inspected call graph. The only teardown-related calls from `webkit_wkc` are normal `wkc*FinalizePeer`/`wkcNetShutdownPeer`/SSL register-unregister calls that do not write the callback tables. Module unload/process exit is the only remaining teardown event, and it is not represented in the NRO/NSO artifacts → UNKNOWN.
- **Attacker-controlled registration?** None found. No input parser, IPC handler, file, or network path reaches a Peer_WKC table setter in the inspected images; setters are exported from the NRO and called only by host-applet code (and core_0 `WKCWebKitInitialize`).
- No external trigger is claimed to create, invoke, or destroy a Peer_WKC "object" because no such object exists (section 2).

---

## 10. Candidate vulnerabilities or exact closure reasoning

### 10.1 Closure (why no vulnerability is claimed)

For a UAF, double free, stale-callback or type-confusion defect, a complete chain would need: a freed or attacker-influenced callback/context target stored in a table **and** a reachable dispatch **and** a timing/order that lets the stale value be used. Each link fails on binary evidence:

1. **No heap lifetime on the callback path.** Tables are by-value copies into `peer_wkc` BSS; callbacks are resident `.text` pointers; no allocated context is stored or freed by `peer_wkc` (sections 2, 3.2, 5.3).
2. **No table clearing or teardown free.** No clear/unregister export; `DT_FINI_ARRAYSZ=0`; `DT_FINI`/`DT_INIT` do not touch tables; the only NULL path (`wkcPasteboardCallbackSetPeer`) is never called (sections 5.1–5.2).
3. **Dispatch is NULL-safe.** Every dispatcher slot read is followed by a `cbz` (section 4.1); initial table state is all zero; partially registered tables skip unset entries (section 7).
4. **No external/attacker control of registration.** Fixed host templates; no input reaches a setter (section 9).
5. **No stale replacement.** Host registrations happen once at setup; core_0's re-registration writes a live static wrapper table via a valid pointer (section 7).
6. **No path stores an ephemeral stack/heap pointer as a callback.** Hosts pass code pointers or booleans; `webkit_wkc` wrappers are static functions.

### 10.2 Residual candidates (not claimed; UNKNOWN)

| Candidate | Why not claimed | What would close it |
|---|---|---|
| Torn table read during duplicate/concurrent registration | No concurrent writer/reader pairing observed statically; no locks in API by design | Runtime trace of applet startup vs WebKit threads; whether any host re-registers after `WKCWebKitInitialize` |
| Callback after host module unload | No unload path in inspected artifacts; host cannot execute after its own image unload without loader misuse | Loader/NRR lifetime documentation or runtime observation of applet teardown |
| `webkit_wkc` core_0 EPUB wrapper callbacks using EPUB state after `EPUB::finalize` | `EPUB::finalize` does not clear the File table, but whether wrapper callbacks dereference freed EPUB globals was not traced | Trace `EPUBFileProcsWrapper` target functions and `0x127bc30` object lifetime |
| Single-slot callback with heap context in an uninspected build | Only code pointer / bool arguments seen in sampled sites | Argument trace for all 16 single-slot host sites |

Explicit negative claim: **no candidate reaches the "complete trigger-to-consequence chain" threshold of the task and none is reported as a vulnerability.**

---

## 11. Corrections to earlier reports

1. **Retire the "0x98-byte object, vtable `0x7102e2b6c0`, slots `+0x10…+0x28`, ownership via `[x8+0x60]`" Peer_WKC ownership model.** No such object/vtable exists in any inspected binary (0 hits for the literal in all modules and hosts; no C++ class/ctor/dtor in `peer_wkc`; only `nxLogPrint` is C++). Peer_WKC registrations are flat BSS tables copied by value. The model likely belongs to a different object family and must not be quoted as current.
2. **`wkcThreadCallbackSetPeer` does NOT NULL-check its argument.** Only `wkcPasteboardCallbackSetPeer` has a NULL path. Any earlier report stating a thread NULL guard (e.g. the Phase 5 lifecycle summary line "Pasteboard and Thread add cbz NULL-guard") is refuted by disassembly in all 6 variants (`peer_setters.tsv`: core_3 `0x125e8`, core_0 `0x179d0`).
3. **`webkit_wkc` internal File-table registration exists in core_0.** Earlier statements that "no internal caller of a Peer_WKC setter exists in `webkit_wkc`" hold for core_3 only. In core_0 (23.0.0/23.5.0/23.6.0) `WKCWebKitInitialize` calls `wkcFileCallbackSetPeer` (`0xe2b4b4`, `0xe2bdf4`, `0xe2bdf4`) with a wrapper table from `WKCWebView::EPUB::EPUBFileProcsWrapper` (`0xe31450` in 23.6.0). See `webkit_imports_sites.tsv` / `summary.json` `webkit_internal_setter_callsites`.
4. **Table global addresses.** This report's verified values supersede differing ones in earlier drafts: 23.5.0/23.6.0 core_3 File `0xf0e08` (not `0xf0d88`), Audio `0xf0d18` (not `0xf0c98`), Media `0xf0f40` (not `0xf0ec0`), Pasteboard `0x109670` (not `0x1095f0`), Thread `0x112868` (not `0x112848`/`0x1128…`). These follow NRO-VA conventions and are listed in `peer_setters.tsv` for both `core` variants and all builds.
5. **`wkcNetSetPrefetchDNSCallbackPeer` is a no-op** (`ret` only at `0xf1e0` core_3 23.5.0 / `0x138d0` core_0). It must not be counted as a registration setter.
6. **`core_0` setter implementations are inline (`ldp/stp`, `str`)**, not `memcpy`; `core_0` `wkcPasteboardCallbackSetPeer` and `wkcThreadCallbackSetPeer` write via `ldp/stp` sequences (section 2.3). Earlier descriptions of all five setters as "tail-call memcpy" apply only to core_3 (and core_0 File/MediaPlayer).
7. The 44 registration-site count is confirmed, with the split 28 table-registration + 16 single-slot sites and the `LibAppletOff` extra two arrow setters (table in section 3.1).

---

## 12. Remaining unknowns

- **UNKNOWN:** runtime thread/order context — whether any registration occurs while another thread is inside a Peer_WKC dispatcher (concurrency/torn-table).
- **UNKNOWN:** NRR/applet module unload and process-teardown behavior at the OS loader level (no artifacts/observations in scope). All teardown statements stop at "module BSS disappears at unload/exit".
- **UNKNOWN:** full argument tracing of all 16 single-slot sites beyond the sampled builds (section 3.2); the sampled sites use code pointers or booleans, not heap contexts.
- **UNKNOWN:** whether other applet titles outside this artifact set register the Pasteboard or other unreferenced tables.
- **UNKNOWN:** whether `webkit_wkc` core_0 EPUB wrapper callbacks dereference EPUB objects after `EPUB::finalize` (not traced).
- **NOT TESTED:** runtime execution, emulators, physical console, signature/authentication of the firmware files, and any exploit/jailbreak/crash behavior. No defect is claimed.

---

## 13. Evidence and provenance

### 13.1 Analysis script and run

- Script: `tools/peer_wkc_teardown_audit.py` (regenerates all evidence below).
- Run: `python tools/peer_wkc_teardown_audit.py > reports/peer-wkc-teardown-closure/run.log 2>&1` → exit 0.
- Summary: `reports/peer-wkc-teardown-closure/summary.json`: `artifact_count: 65`, `missing_artifacts: []`, `host_rows: 11297`, `direct_host_registration_sites: 44`, `setter_rows: 111`, `table_xref_rows: 1041`; `run.log`.

### 13.2 Evidence files (SHA-256 prefix, full hash verifiable) and contents

| File (`reports/peer-wkc-teardown-closure/`) | SHA-256 prefix | Contents |
|---|---|---|
| `artifacts.tsv` | `c531253e36848a60` | 65 verified local artifacts (modules, hosts, NRR, NPDM, buildinfo) with full SHA-256, sizes, `VERIFIED_LOCAL_HASH` |
| `host_registration_sites_44.tsv` | `7261d7413ff3c73e` | The 44 host registration sites (7 × 6 + 2 `LibAppletOff`) |
| `host_registrations.tsv` | `9506d29320d6785d` | All 11297 host WKC-related import/site rows |
| `host_summary.tsv` | `61acb9714b06f86d` | Per-host import and category counts |
| `nrr_bindings.tsv` | `3d9f40c02260005f` | NRR module-hash bindings (5/5 matched per host) |
| `peer_exports.tsv` / `peer_exports_focus.tsv` | `ae1b3f7910fc04a2` / `1405b746b5e6f076` | peer_wkc export tables (175 core_3 / 177 core_0 focus symbols) |
| `peer_imports.tsv` | `0c017e7290c523f7` | peer_wkc imports |
| `peer_setters.tsv` | `2fa90d614a505753` | 111 setter rows across variants with dest/size/disasm |
| `table_global_xrefs.tsv` | `ac4f1908f7fa071c` | 1041 references to the 5 table globals |
| `table_xref_summary.tsv` | `ce61289ff79114d8` | Read/write counts per variant/table |
| `webkit_imports_sites.tsv` | `fb776a0ec6899f15` | webkit_wkc callback imports and static call sites |
| `webkit_summary.tsv` | `51a841b590fdc632` | 63/102 (core_3) and 62/97 (core_0) |
| `webkit_wrappers.tsv` | `4c9c90a30e850c20` | `WKCWebKitSet*Procs` wrapper disassembly |
| `negative_claims.txt` | `12c6e3a972601816` | 0 hits for the claimed vtable/offset patterns; `nxLogPrint`-only C++ exports |
| `registration_context_disasm.txt` | `5ffacf040ca20ebe` | Context disassembly for all 44 host sites + 3 core_0 internal setter calls |
| `setter_fini_disasm.txt` | `c7ee2201bd35447e` | Setter disassembly, `DT_INIT`/`DT_FINI`/`DT_INIT_ARRAY`, dynamic summaries |
| `summary.json` | `e7b7d1cee98acf5b` | Machine summary of all counts and negative checks |
| `run.log` | `9e683dfeca001b95` | Exit-0 run log |

### 13.3 Key binary hashes (from `artifacts.tsv`, full SHA-256)

| Artifact | SHA-256 |
|---|---|
| peer_wkc 23.0.0 core_3 (1,028,096 B) | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| peer_wkc 23.5.0 = 23.6.0 core_3 (798,720 B) | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| peer_wkc 23.0.0 core_0 (1,064,960 B) | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` |
| peer_wkc 23.5.0 = 23.6.0 core_0 (1,064,960 B) | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| webkit_wkc 23.0.0 core_3 (34,672,640 B) | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| webkit_wkc 23.5.0 core_3 (34,684,928 B) | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| webkit_wkc 23.6.0 core_3 (34,689,024 B) | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| webkit_wkc 23.0.0 core_0 (19,288,064 B) | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` |
| webkit_wkc 23.5.0 = 23.6.0 core_0 (19,296,256 B) | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |
| host 23.0.0 systemWeb main | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| host 23.0.0 openWeb main | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| host 23.5.0 systemWeb main | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| host 23.5.0 openWeb main | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| host 23.6.0 systemWeb main | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| host 23.6.0 openWeb main | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| host 23.6.0 LibAppletOff main | `b33bd3a263ad0b5436f42e77d381aa6c44e1bb22ebbe5ae512e8b3742ae636ae` |

Full paths and per-host NRR/NPDM hashes are in `artifacts.tsv`. NRR bindings matched 5/5 module hashes for all 7 hosts (`nrr_bindings.tsv`).

### 13.4 Prior reports considered

Phase 5/6 Peer_WKC reports were extracted from the project history into `.pz_tmp/git_inputs/` (`PHASE5_PEER_WKC_CALLBACK_LIFECYCLE.md`, `PHASE5_PEER_WKC_REGISTRATION_COVERAGE.md`, `PEER_WKC_LIFETIME_SOURCE_RECONCILIATION.md`, `PEER_WKC_REGISTRATION_CALLSITE_AUDIT.md`, `PEER_WKC_TABLE_CONSTRUCTION.md`, `PEER_WKC_PROVIDER_CALLERS.md`, `PEER_WKC_LIFECYCLE_OWNERSHIP.md`, `PEER_WKC_PROVIDER_LIFECYCLE.md`, `PEER_WKC_PROVIDER_TEARDOWN.md`, `PEER_WKC_CALLBACK_CALLERS.md`, `PEER_WKC_PASTEBOARD_LIFECYCLE.md`, `PEER_WKC_PASTEBOARD_NULL_DISPATCH.md`, `PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md`). Claims in this report were re-derived from the binaries by `tools/peer_wkc_teardown_audit.py`; where prior text differs, section 11 lists the correction. The task-seed 0x98-object model was not verified by any of those files or by any binary inspected here.

---

## 14. Self-review

Checklist against the original prompt (status / evidence):

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Inventory all Peer_WKC constructors, allocators, registration sites, unregistration sites, destructors, finalizers | DONE (negative results for ctor/alloc/dtor/unregister) | No class/ctor/dtor in `peer_exports_focus.tsv`; 44 host sites (`host_registration_sites_44.tsv`); no clear/unregister export; `DT_FINI`/`FINI_ARRAYSZ=0` in `setter_fini_disasm.txt`; sections 2, 3, 5 |
| 2 | For each of the 44 sites: owner, callback object, context pointer, lifetime guarantee, teardown path | DONE (grouped by site type with all 44 addresses listed) | Section 3.1 table (44 sites) + 3.2 group table; `host_registration_sites_44.tsv`; `registration_context_disasm.txt` |
| 3 | Trace slots `+0x10/+0x18/+0x20/+0x28` from registration to invocation | DONE (with model correction: they are flat-table entries, not object slots) | Section 2.2, 4.1; `table_global_xrefs.tsv`, `table_xref_summary.tsv` |
| 4 | Can callbacks run after owner destruction, during teardown, or concurrently with finalization? | DONE (no in inspected scope; concurrency/runtime UNKNOWN) | Sections 4, 5, 6; `setter_fini_disasm.txt` |
| 5 | Check ref counts, weak refs, locks, generation counters, nulling | DONE | Section 6 table; section 5.2 (only Pasteboard NULL path) |
| 6 | Duplicate, replacement, failed, partial registration paths | DONE | Section 7; core_0 `WKCWebKitInitialize` chain (`webkit_imports_sites.tsv`, `summary.json`) |
| 7 | Compare all firmware/module variants; list inconsistencies | DONE | Section 8 (6 module variants, 7 host images, table sizes, EPUB difference, extra core_0 setters) |
| 8 | Determine external trigger | DONE (applet startup; no attacker-controlled trigger; unload UNKNOWN) | Section 9; `registration_context_disasm.txt` |
| 9 | Reconcile prior reports; retire refuted ownership claims | DONE | Section 11 (items 1–7) |
| 10 | Required sections present | DONE | Verdict; Object/vtable/ownership; Registration inventory; Callback invocation; Teardown/finalization; Lifetime/concurrency; Error/duplicate; Cross-variant; External-trigger; Candidate vulnerabilities/closure; Corrections; Remaining unknowns; Evidence/provenance; Self-review |
| 11 | All 44 sites classified | DONE | Section 3.1 (28 table sites + 16 single-slot sites = 44) |
| 12 | Every callback slot has ownership and lifetime verdict | DONE | Section 4.1 (slot-level verdict) |
| 13 | Teardown traced to final release | DONE (residual module unload UNKNOWN disclosed) | Section 5.3 |
| 14 | Cross-variant differences explicitly listed | DONE | Section 8.1 |
| 15 | Vulnerability only with complete trigger-to-consequence chain | DONE (none claimed) | Section 10 |
| 16 | Cite exact functions, addresses, offsets, evidence files; mark negative results | DONE | Throughout; `negative_claims.txt`, sections 3.3, 5.2 |
| 17 | Separate confirmed facts, strong inferences, speculation | DONE | Sections 2.1 (confirmed), 2.2 (strong inference), 10.2/12 (unknowns) |
| 18 | Hashes/provenance and verdict at top | DONE | Header, Verdict, section 13 |
| 19 | Work only on own device/firmware; static analysis only; no untrusted payloads | DONE | Header scope; no execution performed |
| 20 | Address/hash/count/quoted-instruction verification | DONE (all addresses/hashes/counts read from generated TSVs and disassembly produced by own script; no external claim copied) | `reports/peer-wkc-teardown-closure/*`, hashes in 13.2/13.3 |

Self-review findings and fixes made during this task:
- Corrected `summary.json`/artifacts writing so all 65 artifacts (hosts included) appear in `artifacts.tsv`; added `host_registration_sites_44.tsv` and `table_xref_summary.tsv` so the 44-site count is auditable.
- Verified the prior "thread NULL guard" claim against disassembly and retired it (item 2, section 11).
- Verified the prior "no internal webkit_wkc setter caller" claim and corrected it for core_0 (item 3, section 11).
- Verified `wkcNetSetPrefetchDNSCallbackPeer` is a no-op (`ret`) and excluded it from registration counts.
- Items that could not be closed statically remain listed as UNKNOWN in sections 10.2 and 12 (concurrency timing, module unload, uninspected single-slot payloads, other applet titles, EPUB callback state after finalize).
