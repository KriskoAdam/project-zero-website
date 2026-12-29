# PEER_WKC LIFETIME SOURCE RECONCILIATION

Date: 2026-12-29
Scope: `peer_wkc` / `webkit_wkc` pasteboard callback table in BrowserDll 23.6.0 (core_3 and core_0), reconciled against the available local Phase 3 / Phase 4 reports and the generic Phase 4 teardown-race expectations in the task prompt.
**Overall status: PARTIAL — setter, consumer, invocation and clearing are verified from the binaries; the provider owner, external caller, thread rule and unload trigger are UNKNOWN; every teardown-race test expectation is UNSUPPORTED or UNKNOWN. No lifetime defect is claimed.**

---

## 0. Path mismatch resolution (checked first)

The task names two canonical input paths. **Both are absent.** I did not substitute a similarly named file silently.

| Named canonical path | Present? | Check |
|---|---|---|
| `reports/peer-wkc-callback-lifetime-synchronization/PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md` | **ABSENT** | `read_files` returned `[FILE_DOES_NOT_EXIST]`; no `reports/` directory exists in the workspace (`ls reports` -> "No such file or directory"); workspace glob `**/*PEER_WKC*` returns only the two root reports listed below. |
| `reports/peer-wkc-teardown-race-test-design/PEER_WKC_TEARDOWN_SYNCHRONIZATION_TEST_DESIGN.md` | **ABSENT** | same checks. A PowerShell recursive filename search of `C:\Users\ISS\Documents\firmware switch`, `C:\Users\ISS\Desktop` and `C:\Users\ISS\Downloads` for `*PEER_WKC_CALLBACK_LIFETIME*`, `*PEER_WKC_TEARDOWN*` and `*PEER_WKC*.md` returned no files. A wider `find /c/Users/ISS` timed out at 30 s and produced no results before timeout. |

### What actually exists in the workspace

| File | Size (bytes) | SHA-256 | Role in this report |
|---|---:|---|---|
| `PEER_WKC_CALLBACK_CALLERS.md` | 26,059 | `063ed67d0a0ba1d97f0d5007df1c009d8672db1bff32e5a49e50607f34d3e863` | **Explicitly used as the available local Phase 3 / Task 7.0 source.** It records the setter, import, PLT stub, exported wrapper, registration/replacement/clearing semantics and the missing external caller. |
| `PEER_WKC_PASTEBOARD_LIFECYCLE.md` | 24,692 | `1312be17b082331611a1454b366f283333a38ad3b92097962062dd0068558c93` | **Explicitly used as supporting local static analysis.** It records the nine dispatcher guards, table locations and provider-table layout. |

**Resolution statement:** the named Phase 3 canonical path does not exist. This report uses the two workspace-root reports above as the closest available local sources, names them explicitly, and labels every fact taken from them as REPORTED/CITED. The named Phase 4 design does not exist on the machine; I did not reconstruct it. The "Phase 4 generic expectations" compared in Section 6 are therefore the generic expectations stated in this task prompt (registration, replacement, invocation, quiescence, unload; locks, atomics, reference counts, thread affinity, drain), not quotations from an absent design document. **No claim in this report depends on the absent Phase 4 design.**

---

## 1. Artifacts, hashes, conventions and identity levels

### 1.1 Address conventions

- **NRO VA** = byte offset in the decoded `.nro` file = offset from the module base. All addresses in this report are NRO VA. Text starts at file offset 0 in all four NROs.
- ELF VMA, NSO VMA, KIP1 offset and raw file offset are **not used** in this report.

### 1.2 Binaries re-checked directly in this task

I re-computed the sizes and SHA-256 values with `cert_callback_analysis/wkc_lifecycle_verify.mjs` and `wkc_lifecycle_initfini.mjs` on the four decoded NROs. Results match the prior evidence log `cert_callback_analysis/wkc_cb_evidence.txt` (SHA-256 `0dbf5b655ce0a0382f872b871a31e8dcf54be53d514386500dad1c359c7a3e57`).

| Decoded artifact (`cert_callback_analysis/…`) | Build label | Core | Size (bytes) | SHA-256 |
|---|---|---:|---:|---|
| `peer_wkc_core3_23.6.0.nro` | BrowserDll 23.6.0 | core_3 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `peer_wkc_core0_23.6.0.nro` | BrowserDll 23.6.0 | core_0 | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| `webkit_wkc_23.6.0.nro` | BrowserDll 23.6.0 | core_3 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `webkit_wkc_core0_23.6.0.nro` | BrowserDll 23.6.0 | core_0 | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |

### 1.3 Reported provenance (CITED from `PEER_WKC_CALLBACK_CALLERS.md` Section 2, `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 2, and `cert_callback_analysis/artifacts.tsv`; not re-extracted in this task)

| Artifact | Build | Packed size (bytes) | SHA-256 |
|---|---|---:|---|
| `peer_wkc.nro.lz4` core_3 | 23.6.0 | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| `peer_wkc.nro.lz4` core_0 | 23.6.0 | 586,941 | `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f` |
| `webkit_wkc.nro.lz4` core_3 | 23.6.0 | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| `webkit_wkc.nro.lz4` core_0 | 23.6.0 | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` |
| `buildinfo.dat` | 23.6.0 | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` |

`buildinfo.dat` text (REPORTED): `revision:56242 platform:NX64 configuration:Release date:2026-11-25 22:49 netfront_3:3.31.19`.

### 1.4 Identity levels (kept separate)

- **Archive identity (VERIFIED):** decoded hashes in Section 1.2. Core_3 and core_0 are different files in both modules. `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 2 reports that the 23.6.0 `peer_wkc` payloads equal 23.5.0 and differ from 23.0.0; that equality was not re-extracted in this task.
- **Internal build consistency (REPORTED / INFERRED):** all four files are labeled 23.6.0 from the local BrowserDll extraction; `buildinfo.dat` reports revision 56242 and 2026-11-25. Extraction provenance was not re-verified here.
- **Nintendo authenticity:** NOT TESTED. No signature check was done.
- **Physical-console attribution:** NOT TESTED. No console, emulator or runtime test was used.

### 1.5 Evidence scripts and logs produced/read in this task

| File | Size (bytes) | SHA-256 | Purpose |
|---|---:|---|---|
| `cert_callback_analysis/wkc_lifecycle_verify.mjs` | — | `383082e0f501670e4d71eb447ccd9eff0842865894b0912915da38b1e0ffcdfe` | Direct word dump of setters, nine guards per core, wrappers, PLT stubs and GOT relocations. |
| `cert_callback_analysis/wkc_lifecycle_verify.txt` | 6,009 | `765fb0cffcfcb26f739e418e96794c08fe3ad061549cb3167b088fc672ab6ee1` | Output of the above (136 lines). |
| `cert_callback_analysis/wkc_lifecycle_initfini.mjs` | — | `e2620d68fbcecb673bdfc14050fabc6b01ad0ae34dfaafead96f8c78c973ec13` | Init/fini dynamic tags/arrays and teardown-like symbols for the four NROs. |
| `cert_callback_analysis/wkc_lifecycle_initfini.txt` | 24,270 | `c00086e0ce20f384d05a9c1078322c96db74e172d4a4b0cc93ee86a43a347f6e` | Output of the above. |
| `cert_callback_analysis/wkc_cb_evidence.txt` | 31,235 | `0dbf5b655ce0a0382f872b871a31e8dcf54be53d514386500dad1c359c7a3e57` | Prior Task 7.0 combined evidence log; inputs re-checked above. |

---

## 2. Extracted callback contract (setter, consumer, owner, invocation, teardown)

### 2.1 Setter — `wkcPasteboardCallbackSetPeer`

Verified by direct word dump (`wkc_lifecycle_verify.txt`) and `wkc_cb_evidence.txt`.

**`peer_wkc` core_3, NRO VA `0xe18c`, symbol size `0x28`:**

```
0xe18c: 0xaa0003e1  mov x1, x0
0xe190: 0xb40000a0  cbz x0, 0xe1a4
0xe194: 0xd503201f  nop
0xe198: 0x107da6c0  adr x0, 0x109670        ; table base
0xe19c: 0x52800902  movz w2, #0x48
0xe1a0: 0x14002e7c  b 0x19b90               ; PLT -> GOT 0xc1698 -> memcpy
0xe1a4: 0xd503201f  nop
0xe1a8: 0x107da640  adr x0, 0x109670
0xe1ac: 0x52800902  movz w2, #0x48
0xe1b0: 0x14002e74  b 0x19b80               ; PLT -> GOT 0xc1690 -> memset
```

- Non-NULL argument: `memcpy(0x109670, arg, 0x48)` — copies nine 8-byte function pointers.
- NULL argument: `memset(0x109670, 0, 0x48)` — clears nine slots. (The `mov x1,x0` at `0xe18c` preserves the NULL argument in `x1`.)
- The `adr` encodings target `0x109670` (`0xe198 + 0xfb4d8`; `0xe1a8 + 0xfb498`); PLT targets were verified in Task 7.0 via `peer_plt.mjs` (CITED, `PEER_WKC_CALLBACK_CALLERS.md` Sections 3.1, 3.3).

**`peer_wkc` core_0, NRO VA `0x12490`, symbol size `0x50`:**

```
0x12490: 0xd0000a88  adrp x8, 0x164000
0x12494: 0x913a2108  add  x8, x8, #0xe88     ; table base 0x164e88
0x12498: 0xb4000180  cbz  x0, 0x124c8
0x1249c..0x124c0: inline ldr/ldp from [x0] and str/stp into [x8] (nine pointers)
0x124c8..0x124d8: inline stp xzr/str xzr (nine slots cleared)
0x124c4, 0x124dc: ret
```

**Setter properties (VERIFIED):** copies all nine pointers by value; no pointer validation; no owner tag; no reference count; no generation counter; no lock; no atomic instruction (`ldxr`/`stxr`/`ldar`/`stlr` absent); no memory barrier; no return value. `PEER_WKC_CALLBACK_CALLERS.md` Section 3.1/3.2 and `wkc_lifecycle_verify.txt`.

### 2.2 Consumer — nine dispatchers in `peer_wkc`

Each dispatcher loads one slot from the static table with a plain `ldr`, tests only for NULL with `cbz`, then tail-branches through the CFI veneer `0x11dc` (core_3) or direct `br` (core_0). Core_3 table base `0x109670`, slots `0x670..0x6b0`; core_0 table base `0x164e88`, slots `0xe88..0xec8`.

Verified guards (word dump `wkc_lifecycle_verify.txt`; full table with fallback behavior in `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Sections 3.1–3.4):

| Dispatcher | core_3 guard NRO VA | core_3 slot | core_0 guard NRO VA | core_0 slot |
|---|---:|---|---:|---|
| Clear | `0xe084` `cbz x0,0xe090` | `[0x109000,#0x670]` | `0x12378` `cbz x0,0x12380` | `#0xe88` |
| WritePlainText | `0xe0a0` `cbz x2,0xe0ac` | `#0x680` | `0x12398` `cbz x2,0x123a0` | `#0xe98` |
| WriteHTML | `0xe0bc` `cbz x7,0xe0cc` | `#0x678` | `0x123b8` `cbz x7,0x123c4` | `#0xe90` |
| WriteURI | `0xe0dc` `cbz x4,0xe0e8` | `#0x688` | `0x123d8` `cbz x4,0x123e0` | `#0xea0` |
| WriteImage | `0xe0f8` `cbz x4,0xe104` | `#0x6a8` | `0x123f8` `cbz x4,0x12400` | `#0xec0` |
| ReadPlainText | `0xe114` `cbz x2,0xe120` | `#0x6a0` | `0x12418` `cbz x2,0x12420` | `#0xeb8` |
| ReadHTML | `0xe134` `cbz x2,0xe140` | `#0x690` | `0x12438` `cbz x2,0x12440` | `#0xea8` |
| ReadHTMLURI | `0xe154` `cbz x2,0xe160` | `#0x698` | `0x12458` `cbz x2,0x12460` | `#0xeb0` |
| IsFormatAvailable | `0xe174` `cbz x1,0xe180` | `#0x6b0` | `0x12478` `cbz x1,0x12480` | `#0xec8` |

Fallback behavior: void writers return; readers/IsFormatAvailable return 0 (`mov w0, wzr; ret` at `0xe120`/`0xe140`/`0xe160`/`0xe180` and `0x12420`/`0x12440`/`0x12460`/`0x12480`). The NULL check is the **only** guard at invocation; a non-NULL stale pointer would still be branched to. No type/lifetime/version check is made.

### 2.3 Invocation bridge — exported wrapper in `webkit_wkc`

Verified word dump (`wkc_lifecycle_verify.txt`) and `wkc_cb_evidence.txt`:

- core_3: wrapper `WKCWebKitSetPasteboardProcs` at NRO VA `0x1a9aa54` = `b 0x1aa4800`; PLT stub `0x1aa4800`: `adrp x16,0x20fa000; ldr x17,[x16,#0xa20]; add x16,x16,#0xa20; b 0x11dc` (CFI veneer); JUMP_SLOT relocation at GOT `0x20faa20` -> `wkcPasteboardCallbackSetPeer` (symbol `sym[1204]`, undefined).
- core_0: wrapper at `0xe2c900` = `b 0xe3a3c0`; PLT stub `0xe3a3c0`: `adrp x16,0x1253000; ldr x17,[x16,#0xbe8]; add x16,x16,#0xbe8; br x17`; JUMP_SLOT relocation at GOT `0x1253be8` -> `wkcPasteboardCallbackSetPeer` (symbol `sym[851]`, undefined).
- No code reference to the wrapper, PLT stub or GOT slot exists in `webkit_wkc` text other than the wrapper-to-stub branch (VERIFIED by prior scans in `PEER_WKC_CALLBACK_CALLERS.md` Section 3.3–3.4 and `wkc_cb_evidence.txt`). The wrapper is exported, and no caller exists inside the four named binaries.

### 2.4 Owner, thread affinity, quiescence, unload — status

| Question | Status | Evidence |
|---|---|---|
| Who owns the procedure table? | **UNKNOWN.** The table is module-static BSS in `peer_wkc`; no owner/refcount/lifetime tag is recorded. | Setter instructions (`0xe18c`, `0x12490`); `PEER_WKC_CALLBACK_CALLERS.md` Section 4 Task 5. |
| Who registers/replaces/clears and when? | **UNKNOWN.** The only bridge is the exported wrapper; external caller is outside named binaries. | Section 2.3; `PEER_WKC_CALLBACK_CALLERS.md` Section 4 Tasks 2, 4. |
| Which thread runs setter or dispatcher? | **UNKNOWN.** No thread ID check, lock or affinity instruction is present in these functions; caller rules are not in the binaries. | Setter/guard dumps. |
| Is there a quiescence/drain primitive? | **NOT EVIDENCED.** No counter, flag, wait loop, barrier or lock in the setter or dispatchers. | Sections 2.1–2.2. |
| Does module unload clear the table? | **NOT EVIDENCED / UNKNOWN.** All four modules have `FINI_ARRAYSZ = 0` (no fini-array entries). Each has a scalar `DT_FINI` (`0x1550` peer core_3, `0x23dd0` peer core_0, `0x65560` webkit core_3, `0xe34270` webkit core_0) that was **not disassembled** in this task. No defined symbol matching `Pasteboard` plus finalize/teardown was found; the 18/18/30/26 teardown-like symbols listed in `wkc_lifecycle_initfini.txt` include none with `Pasteboard` in the name. | `wkc_lifecycle_initfini.txt`; search of symbol names. |
| Is registration/replacement invoked during page operation? | **UNKNOWN.** No callsite in named binaries; no timing guard in setter. | `PEER_WKC_CALLBACK_CALLERS.md` Section 4 Task 4. |
| Is a table write visible to a concurrent dispatcher? | **NOT TESTED.** Plain stores/loads with no atomics or barrier; reordering and tearing behavior not measured. | Sections 2.1–2.2. |

---

## 3. Static lifecycle state machine

States and transitions are derived **only** from the instructions and data listed in Section 2. "External" means outside the four named binaries and therefore UNKNOWN.

| ID | State | Entry condition | What is stored | Evidence | Status |
|---|---|---|---|---|---|
| S0 | TableZero | Module load; BSS table initial content | Nine NULL slots (assumed zero because table lies in `.bss`; no init code stores to the table) | `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 3.1 (BSS, INFERRED zero); setter/guard dumps show no init writer | INFERRED |
| S1 | Registered | External call to `WKCWebKitSetPasteboardProcs(non-NULL)` -> setter | Nine raw function pointers copied from caller structure (`0x48` bytes) | `0xe18c` core_3; `0x12490` core_0; Section 2.1 | VERIFIED (setter); caller UNKNOWN |
| S2 | Replaced | A second external setter call with non-NULL | All nine slots overwritten; last call wins; old pointers forgotten | Same; no guard/generation/return status | VERIFIED (setter) |
| S3 | Cleared | External setter call with NULL | All nine slots zeroed (`memset`/`stp xzr`) | `0xe1a4`/`0xe1b0` core_3; `0x124c8`–`0x124d8` core_0 | VERIFIED (setter) |
| S4 | Invoking | Any call to one of the nine dispatchers | Slot loaded with plain `ldr`; if NULL, fallback return; if non-NULL, branch to pointer through CFI veneer (core_3) or `br` (core_0) | Section 2.2; 18 guard sites verified | VERIFIED (static) |
| S5 | Quiescent | No invocation in progress | No observable state; no drain/counter/flag exists in these modules | Sections 2.1–2.2 | NOT EVIDENCED / UNKNOWN |
| S6 | Unloaded | Module unload | No `FINI_ARRAY` entries in any of the four modules; scalar `DT_FINI` exists but untraced; no table clear is evidenced at unload | `wkc_lifecycle_initfini.txt` | UNKNOWN |

### Transition table

| From -> To | Trigger | Guard / check | Side effect | Synchronization | Status |
|---|---|---|---|---|---|
| S0 -> S1 | External setter call, arg != NULL | `cbz x0` takes non-zero path | `memcpy`/inline copy of 9 pointers | None in module | VERIFIED (setter), caller UNKNOWN |
| S1/S2 -> S2 | External setter call, arg != NULL | same | Overwrite 9 pointers | None in module | VERIFIED (setter) |
| S1/S2/S3 -> S3 | External setter call, arg == NULL | `cbz x0` takes zero path | Zero 9 pointers | None in module | VERIFIED (setter) |
| S3 -> S4 | Dispatcher call | `ldr` returns 0; `cbz` -> fallback | Return void/0; no provider call | None in module | VERIFIED |
| S1/S2 -> S4 | Dispatcher call | `ldr` returns non-zero; `cbz` falls through | Branch to provider pointer | CFI check in core_3 veneer `0x11dc`; direct `br` in core_0 | VERIFIED |
| S4 -> S1/S2/S3 (concurrent) | External setter call while a dispatcher is between `ldr` and `br` | No guard or barrier | Callback may use old or new pointer; no drain waits for S4 completion | None in module | **NOT TESTED; behavior not proven.** Plain load/store ordering is not a lifetime proof. |
| S1/S2/S3 -> S6 | Module unload | No evidence of table clear | Table memory unloaded with module; in-flight provider pointer fate unknown | None evidenced | UNKNOWN |
| S6 -> S0 | Not evidenced (no module reload test) | — | — | — | NOT TESTED |

---

## 4. Synchronization mechanisms: directly evidenced only

| Mechanism | Found? | Where checked | Evidence | Consequence |
|---|---|---|---|---|
| Lock / mutex in setter | NO | `peer_wkc` core_3 `0xe18c`–`0xe1b0`; core_0 `0x12490`–`0x124dc` | `wkc_lifecycle_verify.txt` | None inside module |
| Lock / mutex in dispatcher | NO | Nine guards per core plus surrounding `ldr`/branch | `wkc_lifecycle_verify.txt`; `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 3.2/3.4 | Only NULL check |
| Atomic load/store, acquire/release, barrier | NO | Same ranges; no `ldxr`/`stxr`/`ldar`/`stlr`/`dmb` in listed words | `wkc_lifecycle_verify.txt` | Plain `ldr`, `str`, `ldp`, `stp`, `memcpy`/`memset` |
| Reference count / owner tag / generation counter | NO | Setter and table layout (nine pointers only, `0x48` bytes) | `PEER_WKC_CALLBACK_CALLERS.md` Sections 3.1–3.2; Section 2.1 | None inside module |
| Thread affinity or single-thread assertion | NO | Setter and dispatchers | Same | Rules, if any, are external and UNKNOWN |
| Drain / quiescence wait | NO | Setter, dispatchers; symbol scan `wkc_lifecycle_initfini.txt` | No matching symbol or instruction | If drain exists, it is external and UNKNOWN |
| External lock/serialization by caller | **UNKNOWN** | External caller not in named binaries | `PEER_WKC_CALLBACK_CALLERS.md` Section 4 Task 5 | Must not be assumed either way |
| Fini-array teardown hook | NO | `FINI_ARRAYSZ = 0` in all four NROs | `wkc_lifecycle_initfini.txt` | No array destructor entries |
| Scalar `DT_FINI` function | Present, contents untraced | Tags `0x1550`, `0x23dd0`, `0x65560`, `0xe34270` | `wkc_lifecycle_initfini.txt` | UNKNOWN whether it touches the pasteboard table |

**Interpretation rule:** the absence of a lock or atomic in the module does **not** prove a race defect. Serialization, ownership and teardown order could be enforced outside the four binaries. No crash, use-after-free, stale-pointer, exploit, privilege escalation or jailbreak is claimed.

---

## 5. Incidental note: setter and table in the two cores differ in code style

Core_3 uses `memcpy`/`memset` via GOT `0xc1698`/`0xc1690` and the CFI veneer for dispatch; core_0 uses inline `ldp`/`stp` and direct `br`. Both implement the same nine-pointer contract, with no synchronization in either. Do not transfer core_3 addresses or the CFI behavior to core_0. (`PEER_WKC_CALLBACK_CALLERS.md` Sections 3.1–3.5; `wkc_lifecycle_verify.txt`.)

---

## 6. Generic Phase 4 expectations vs the real contract

Because the named Phase 4 design is absent (Section 0), the left column lists the generic expectations stated in this task prompt. "Supported" means the binary evidence establishes the contract that the expectation assumes; it does **not** mean the test was run.

| # | Generic Phase 4 expectation | Real contract from evidence | Verdict |
|---:|---|---|---|
| 1 | Registration happens at module initialization on a known thread | Setter has no init hook (`INIT_ARRAY` entries at `0xc0000`/`0x101000`/`0x1f3e000`/`0x1105000`; their targets were not traced and no pasteboard symbol appears among them). Only bridge is exported wrapper. No caller in named binaries. | **UNSUPPORTED / UNKNOWN** |
| 2 | Replacement is a distinct, observable operation | Any non-NULL setter call overwrites all nine slots; no status, flag or generation records the change. Not observable from module state except by reading table. | **PARTIALLY SUPPORTED** (semantics yes, observability no) |
| 3 | Teardown/clear is performed by a known caller with NULL | NULL setter call zeroes nine slots (verified). Whether/when any external caller passes NULL is UNKNOWN. No teardown symbol found. | **PARTIALLY SUPPORTED / UNKNOWN** |
| 4 | Dispatcher safely handles a cleared table | NULL check + fallback at all nine sites in both cores (verified). | **SUPPORTED (static)** |
| 5 | An in-flight callback is drained before provider resources are freed | No drain, counter, wait, lock or refcount in these modules. Provider resource free path not in named binaries. | **UNSUPPORTED / UNKNOWN** |
| 6 | Provider teardown can race with callback execution | No teardown code or provider lifetime code is evidenced in the named binaries. Race cannot be constructed from this evidence. | **UNSUPPORTED / UNKNOWN** |
| 7 | A lock protects setter writes from dispatcher reads | No lock in setter or dispatcher. External caller lock not ruled out or in. | **UNSUPPORTED (not evidenced)** |
| 8 | Pointer publication uses atomic acquire/release semantics | Plain `ldr`/`str`/`stp`/`memcpy`; no atomics or barriers in the listed functions. | **UNSUPPORTED (not evidenced)** |
| 9 | Reference counting keeps the provider alive while installed | No refcount or owner field; table is only nine raw pointers. | **UNSUPPORTED (not evidenced)** |
| 10 | Setter and dispatcher have a defined thread affinity | No thread checks or affinity instructions; caller thread rule UNKNOWN. | **UNSUPPORTED / UNKNOWN** |
| 11 | Module unload clears the table through fini hooks | No fini-array entries in any module (`FINI_ARRAYSZ = 0`); scalar `DT_FINI` untraced; no pasteboard finalize symbol. | **UNSUPPORTED / UNKNOWN** |
| 12 | Race injection can be aimed at a known setter/dispatcher pair | Setter and dispatchers are known in `peer_wkc`; the external driver that calls the wrapper (and its timing) is UNKNOWN. No test was run. | **UNSUPPORTED for a driver; NOT TESTED** |
| 13 | Teardown can be forced during callback execution | No in-module teardown trigger evidenced; forcing one would require an external caller not identified here. **Not run**, per task rule. | **UNSUPPORTED / NOT TESTED** |
| 14 | A lifetime defect follows from the lock-free table pattern | Pattern alone is not a defect; no stale-pointer or use-after-free chain is evidenced. | **NOT CLAIMED** |

### Missing prerequisites for any Phase 4 runtime test

1. The absent Phase 4 design file (or a corrected path) and its exact test harness contract.
2. The external component that calls `WKCWebKitSetPasteboardProcs` (owner/init/teardown), and its thread and locking rules.
3. A local, benign harness or emulator that can load the modules and invoke the wrapper without touching live services or a console.
4. Evidence of any provider resource allocation and free path, which is outside the four named binaries.

---

## 7. Plain-language summary

The two report paths named in the task do not exist on this machine. I did not pretend they do. Instead I used the two real workspace reports (`PEER_WKC_CALLBACK_CALLERS.md` and `PEER_WKC_PASTEBOARD_LIFECYCLE.md`) and checked the four browser binaries again myself.

The callback setter in `peer_wkc` copies nine function pointers from the caller into a static table. A second call with a non-NULL argument replaces all nine. A call with NULL clears all nine. There is no lock, no atomic, no reference count, no owner tag and no drain in the module. Each of the nine pasteboard functions loads one pointer with a normal load and checks only for NULL. `webkit_wkc` imports the setter and exports a tiny wrapper that jumps to it, but nothing inside `webkit_wkc` or `peer_wkc` calls that wrapper. The component that does call it, the thread it runs on and any teardown order are not in these binaries, so they are UNKNOWN.

All four modules have an empty fini array. A scalar fini function exists but I did not trace it, so unload behavior is UNKNOWN.

Most generic Phase 4 teardown-race expectations assume things the binaries do not show: a visible teardown step, a drain, a lock, atomics, a reference count, a thread rule or an unload hook. I marked those UNSUPPORTED or UNKNOWN. I did not run race injection or force teardown during a callback, and I claim no lifetime defect.

---

## 8. Self-review (GLOBAL SELF-REVIEW checklist)

| # | Prompt requirement | Status | Evidence |
|---:|---|---|---|
| 1 | Use exact canonical paths; if absent, record attempted path and stop only the dependent branch; no silent substitution | **DONE** | Section 0 lists both exact attempted paths, absence checks, and the explicit, named use of the two workspace-root reports as the only available local sources; absent Phase 4 design is not reconstructed. |
| 2 | Extract actual callback setter, consumer, owner, invocation and teardown evidence from the canonical report | **PARTIAL** | Setter, consumer and invocation extracted and re-verified (Sections 2.1–2.3). Canonical report absent; owner and teardown UNKNOWN (Section 2.4). |
| 3 | Build static lifecycle state machine for registration, replacement, invocation, quiescence and unload | **DONE** | Section 3: states S0–S6 and transition table; quiescence/unload marked NOT EVIDENCED/UNKNOWN. |
| 4 | Identify locks, atomics, reference counts, thread affinity and drain semantics only where directly evidenced | **DONE** | Section 4 separates evidenced absence inside the named modules from UNKNOWN external mechanisms. |
| 5 | Compare generic Phase 4 test design with real contract; mark every unsupported expectation | **DONE** | Section 6, 14 rows; absent design noted; each expectation marked SUPPORTED / PARTIALLY SUPPORTED / UNSUPPORTED / UNKNOWN / NOT CLAIMED. |
| 6 | Do not run race injection, force teardown during callback, or claim lifetime defect from lock-free pattern alone | **DONE** | No runtime test run; Sections 4 and 6 row 14 state no defect claim. |
| 7 | Record artifact filename, build label, size and SHA-256; separate archive identity, internal build consistency, authenticity, console attribution | **DONE** | Sections 1.2–1.4. |
| 8 | Tag every address with convention; never mix | **DONE** | Section 1.1: NRO VA throughout. |
| 9 | Every material claim cites report section, source path, hash, instruction, script output or runtime log | **DONE** | Sections 2–6 cite instruction addresses/raw words, `wkc_lifecycle_verify.txt`, `wkc_lifecycle_initfini.txt`, `wkc_cb_evidence.txt`, and the two local report sections. |
| 10 | Distinguish VERIFIED, REPORTED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Section 1.4, Section 2.4, Sections 3–4 status columns, Section 6 missing prerequisites, Section 5 counter-evidence note. |
| 11 | No unauthorized targets, live traffic, access-control bypass, destructive testing, exploit or jailbreak instructions | **DONE** | No test was run; no target or instruction included. |
| 12 | Deliver exact named Markdown report `PEER_WKC_LIFETIME_SOURCE_RECONCILIATION.md` plus supporting scripts/logs | **DONE** | This file; `cert_callback_analysis/wkc_lifecycle_verify.mjs`/`.txt`, `wkc_lifecycle_initfini.mjs`/`.txt` with hashes in Section 1.5. |
| 13 | Plain-language summary | **DONE** | Section 7. |
| 14 | Verify addresses, hashes, counts and quoted instructions against the actual binaries; state honestly if not analyzed | **DONE** | All four NRO hashes/sizes and all setter/guard/wrapper/stub/relocation words in Section 2 were re-dumped in `wkc_lifecycle_verify.txt` on 2026-12-29. Init/fini tags were re-read in `wkc_lifecycle_initfini.txt`. Packed-file sizes/hashes and prior `peer_plt.mjs` results are marked REPORTED / CITED, not re-verified. Scalar `DT_FINI` functions and `INIT_ARRAY` target functions were **not** disassembled and are marked UNKNOWN. |
| 15 | Verdict matches evidence; use UNKNOWN/PARTIAL where missing; fix what can be fixed and list gaps openly | **DONE** | Overall status PARTIAL. All remaining gaps are listed in Sections 2.4, 4, 6 and below. |

### Open gaps (cannot be fixed from local inputs)

- Both named canonical report paths, and therefore the Phase 4 design text.
- External caller/owner of `WKCWebKitSetPasteboardProcs`, initialization order, teardown sequence, locking and thread rules.
- Contents of scalar `DT_FINI` and `INIT_ARRAY` targets in the four NROs (not traced).
- Provider resource allocation/free path and any external drain or synchronization.
- Any dynamic or console verification; authenticity signature verification; physical-console attribution.
