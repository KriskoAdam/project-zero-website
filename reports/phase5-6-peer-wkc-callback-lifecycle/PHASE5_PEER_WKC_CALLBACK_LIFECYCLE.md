# PHASE5_PEER_WKC_CALLBACK_LIFECYCLE.md

**Project Zero — Nintendo Switch Mariko / Horizon OS**  
**Phase 5: Peer_WKC Callback Lifecycle — State Model + Race Sequences**  
**Date:** 2026-12-29  
**Method:** Static analysis of extracted BrowserDll NROs (HOS 23.0.0, 23.5.0, 23.6.0), host applets (systemWeb, openWeb), and prior phase reports. No firmware execution, no retail console testing.

---

## 0. Evidence Discipline & Claim Labels

| Label | Meaning |
|-------|---------|
| **VERIFIED** | Directly observed in inspected artifacts (disassembly, relocation tables, symbol tables, hash-verified binaries) |
| **INFERRED** | Supported by evidence but with an unresolved link (e.g., semantic meaning of a field, runtime behavior from static shape) |
| **UNKNOWN** | Insufficient evidence; the artifact or call chain is missing |
| **NOT TESTED** | Dynamic/runtime property not exercised (no emulator, no console) |
| **REPORTED** | Cited from a prior phase report; not independently re-verified in this phase |

**Address convention (used throughout):** NRO VA = byte offset in decoded `.nro` file = offset from module base. Text starts at file offset 0. ELF wrapper VA = NRO VA − 0x80 (NRO header is 0x80 bytes). All addresses below are NRO VA unless explicitly labeled.

---

## 1. Artifact Provenance & Identity (VERIFIED)

### 1.1 Primary Binaries (re-hashed in this phase)

| Artifact | Build | Variant | Size (bytes) | SHA-256 |
|----------|-------|---------|-------------|---------|
| `peer_wkc.nro` | 23.0.0 | core_3 / cfi_nncfi | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| `peer_wkc.nro` | 23.5.0 | core_3 / cfi_nncfi | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `peer_wkc.nro` | 23.6.0 | core_3 / cfi_nncfi | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` (≡ 23.5.0) |
| `peer_wkc.nro` | 23.0.0 | core_0 / cfi_nocfi | 1,064,960 | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` |
| `peer_wkc.nro` | 23.5.0 | core_0 / cfi_nocfi | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| `peer_wkc.nro` | 23.6.0 | core_0 / cfi_nocfi | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` (≡ 23.5.0) |
| `webkit_wkc.nro` | 23.0.0 | core_3 / cfi_nncfi | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `webkit_wkc.nro` | 23.5.0 | core_3 / cfi_nncfi | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `webkit_wkc.nro` | 23.6.0 | core_3 / cfi_nncfi | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `systemWeb` main.nso | 23.0.0 | ProgramId `0100000000001042` | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| `openWeb` main.nso | 23.0.0 | ProgramId `0100000000001043` | 6,998,208 | `1ce4eb93cce399e9bc4aef29eda21d5c3f74a32711c85dad448e10c2e2f7818c` |

### 1.2 Identity Levels (kept separate)

- **Archive identity (VERIFIED):** SHA-256 hashes above.
- **Internal build consistency (REPORTED/INFERRED):** 23.6.0 `peer_wkc` byte-identical to 23.5.0; `buildinfo.dat` reports `revision:56242 platform:NX64 configuration:Release date:2026-11-25 netfront_3:3.31.19`.
- **Nintendo authenticity:** NOT TESTED (no signature verification).
- **Physical-console attribution:** NOT TESTED (no console/emulator used).

---

## 2. Callback Registration Architecture (VERIFIED)

### 2.1 Peer_WKC Setter Exports (core_3 / cfi_nncfi)

| Setter | NRO VA | Size | Copy Bytes | Destination Global (23.0.0) | Destination Global (23.5.0/23.6.0) |
|--------|--------|------|------------|----------------------------|-----------------------------------|
| `wkcFileCallbackSetPeer` | `0xad10` | `0x14` | **0x138** (312) | `0x128e08` | `0xf0d88` |
| `wkcAudioCallbackSetPeer` | `0x8e24` | `0x14` | **0x40** (64) | `0x128d18` | `0xf0c98` |
| `wkcMediaPlayerCallbackSetPeer` | `0xb30c` | `0x14` | **0x238** (568) | `0x128f40` | `0xf0ec0` |
| `wkcPasteboardCallbackSetPeer` | `0xe18c` | `0x28` | **0x48** (72) | `0x141670` | `0x1095f0` |
| `wkcThreadCallbackSetPeer` | `0x125e8` | `0x14` | **0x28** (40) | `0x14a868` | `0x112868` |

**Wrapper body (VERIFIED, `wkcFileCallbackSetPeer` 23.5.0 core_3 at `0xac90`):**
ac90: mov  x1, x0                 ; x1 = caller table pointer (arg0) ac94: adr  x0, 0xf0d88            ; x0 = &g_fileCallbacks ac98: mov  w2, #0x138             ; size = 312 ac9c: b    0x19b10                ; TAIL-CALL -> PLT veneer -> memcpy (GOT 0xc1698)
All five setters tail-call the same `memcpy` PLT veneer (relocation `R_AARCH64_JUMP_SLOT` for symbol `memcpy`). `wkcPasteboardCallbackSetPeer` and `wkcThreadCallbackSetPeer` add a `cbz x0, <memset-path>` null-guard on the source pointer.

**Core_0 / cfi_nocfi uses a different ABI:** file table `0x100` vs `0x138`, media `0x1e0` vs `0x238`; core_0 inlines copies with `ldp/stp` instead of `memcpy`. **core_3 is the shipping variant** (NRR hash binding in host applets).

### 2.2 WebKit_WKC Veneer Shims (VERIFIED)

`webkit_wkc` exports four forwarding shims (one instruction each, separated by `0xe7ffdefe` CFI padding):

| Shim Export (NRO VA) | Demangled Name | Tail-Branches To PLT Stub | Import |
|---------------------|----------------|---------------------------|--------|
| `0x1a97448` | `WKC::WKCWebKitSetFileSystemProcs(WKCFileProcs const*)` | `0x1aa0f60` | `wkcFileCallbackSetPeer` |
| `0x1a97450` | `WKC::WKCWebKitSetMediaPlayerProcs(...)` | `0x1aa0f70` | `wkcMediaPlayerCallbackSetPeer` |
| `0x1a97458` | `WKC::WKCWebKitSetPasteboardProcs(...)` | `0x1aa0f80` | `wkcPasteboardCallbackSetPeer` |
| `0x1a97460` | `WKC::WKCWebKitSetThreadProcs(...)` | `0x1aa0f90` | `wkcThreadCallbackSetPeer` |

**No internal caller in `webkit_wkc`** — linear scan of `.text` finds zero `bl`/`b` to any veneer or PLT stub. DT_RELR decode (3,797 entries) yields zero relocated pointers to veneer addresses. The veneers are **exported API entry points**; their caller is the host applet.

### 2.3 Host Applet Construction Sites (VERIFIED)

`systemWeb` and `openWeb` (both 23.0.0 and 23.5.0) import the four WKC shims **plus** `wkcAudioCallbackSetPeer` directly. Each has exactly one call site per setter.

**File table construction (`systemWeb` 23.0.0 @ `0x72e794`):**
72e7dc: adrp x1, #0xb6f000; add x1, x1, #0xfe0   ; x1 = const WKCFileProcs @ 0xb6ffe0 72e7e8: mov  w2, #0x138 72e7ec: bl   memcpy(sp+8, 0xb6ffe0, 0x138)        ; copy template to stack 72e7f4: bl   WKCWebKitSetFileSystemProcs(sp+8)    ; -> webkit_wkc veneer -> peer_wkc setter

**MediaPlayer + Audio (shared function @ `0x812754`):**
812768: adrp x1, #0xb6e000; add x1, x1, #0x340   ; x1 = const WKCMediaPlayerProcs @ 0xb6e340 812774: mov  w2, #0x238 812778: bl   memcpy(sp+8, 0xb6e340, 0x238) 812780: bl   WKCWebKitSetMediaPlayerProcs(sp+8) ... 812790: ldrb w9, [x0, #0x438]                     ; web-audio enabled flag (INFERRED) 812794: adrp x8, #0xa26000; add x8, x8, #0xe98    ; x8 = all-zero audio table @ 0xa26e98 81279c: adrp x10, #0xb76000; add x10, x10, #0x3d8 ; x10 = real audio table @ 0xb763d8 8127a8: csel x0, x10, x8, ne                      ; select enabled/disabled table 8127d4: b    wkcAudioCallbackSetPeer              ; TAIL-CALL direct to peer_wkc (no veneer)
**Thread (stack-built @ `0x7c22a4`):**
7c22dc: adr x8, #0x7c2c04 7c22e4: adr x9, #0x7c2ed8 7c22e8: stp xzr, xzr, [sp, #0x20]   ; NULL fields at +0x18, +0x20 7c22f0: adr x10, #0x7c3028; str x10, [sp, #0x18] 7c22fc: stp x8, x9, [sp, #8]        ; fields +0x00, +0x08 7c2300: bl  WKCWebKitSetThreadProcs(sp+8)   ; passes {0x7c2c04, 0x7c2ed8, 0x7c3028, 0, 0}

**Pasteboard: NOT CONSTRUCTED** — neither applet imports `WKCWebKitSetPasteboardProcs`; "Pasteboard"/"Clipboard" strings absent from both images.

### 2.4 Recovered Table Literals (VERIFIED — `systemWeb` 23.0.0 module offsets)

| Table | Size | Source | Function Pointers | NULL Fields | Pointee Region |
|-------|------|--------|-------------------|-------------|----------------|
| `WKCFileProcs` | `0x138` | Const `@ 0xb6ffe0` → stack copy | 38 | 1 (at `+0x128`) | Applet `.text` `0x76f94c–0x770570` |
| `WKCMediaPlayerProcs` | `0x238` | Const `@ 0xb6e340` → stack copy | 71 | 0 | Applet `.text` `0x71dbb0–0x71f5bc` |
| `Audio (enabled)` | `0x40` | Const `@ 0xb763d8` (by pointer) | 8 | 0 | Applet `.text` `0x82daf8–0x82dccc` |
| `Audio (disabled)` | `0x40` | Const `@ 0xa26e98` (by pointer) | 0 | 8 (all zero) | — |
| `WKCThreadProcs` | `0x28` | Stack-built | 3 | 2 (at `+0x18`, `+0x20`) | Applet `.text` `0x7c2c04/0x7c2ed8/0x7c3028` |
| `WKCPasteboardProcs` | `0x48` | **Not constructed** | — | — | — |

**Critical lifetime property (VERIFIED):** Every populated field is a `RELR`-relocated code pointer **into the host applet's own resident `.text` section**. There are **zero** pointers into `.data`, `.bss`, `.rodata`, or heap — i.e., **no embedded context/object pointers**. The applet `.text` is never unmapped during process lifetime.

---

## 3. Consumer / Dispatcher Side (VERIFIED)

### 3.1 Peer_WKC Dispatchers (core_3, 23.5.0/23.6.0)

Each dispatcher loads one slot from the static BSS table, null-checks with `cbz`, and tail-branches through CFI veneer `0x11dc`:

| Dispatcher | Guard NRO VA | Slot Offset (from `adrp 0x109000`) | Fallback Behavior |
|------------|--------------|------------------------------------|-------------------|
| `wkcPasteboardClearPeer` | `0xe084` `cbz x0,0xe090` | `#0x670` | `ret` (void) |
| `wkcPasteboardWritePlainTextPeer` | `0xe0a0` `cbz x2,0xe0ac` | `#0x680` | `ret` (void) |
| `wkcPasteboardWriteHTMLPeer` | `0xe0bc` `cbz x7,0xe0cc` | `#0x678` | `ret` (void); non-null masks arg |
| `wkcPasteboardWriteURIPeer` | `0xe0dc` `cbz x4,0xe0e8` | `#0x688` | `ret` (void) |
| `wkcPasteboardWriteImagePeer` | `0xe0f8` `cbz x4,0xe104` | `#0x6a8` | `ret` (void) |
| `wkcPasteboardReadPlainTextPeer` | `0xe114` `cbz x2,0xe120` | `#0x6a0` | `mov w0,wzr; ret` (0) |
| `wkcPasteboardReadHTMLPeer` | `0xe134` `cbz x2,0xe140` | `#0x690` | `mov w0,wzr; ret` (0) |
| `wkcPasteboardReadHTMLURIPeer` | `0xe154` `cbz x2,0xe160` | `#0x698` | `mov w0,wzr; ret` (0) |
| `wkcPasteboardIsFormatAvailablePeer` | `0xe174` `cbz x1,0xe180` | `#0x6b0` | `mov w0,wzr; ret` (0=false) |

**Table base:** `0x109670` (BSS, zero-initialized). **No synchronization, no atomics, no refcount, no generation counter, no lock** in any dispatcher or setter.

### 3.2 Core_0 Dispatchers (different style)

Direct `br xN` instead of CFI veneer; table base `0x164e88`; same 9 slots `0xe88–0xec8`; same null-guard/fallback pattern. **No synchronization in either variant.**

---

## 4. Static Lifecycle State Machine

Derived **only** from instructions and data in Sections 2–3. "External" = outside the four named binaries (`peer_wkc`, `webkit_wkc`, `systemWeb`, `openWeb`) = UNKNOWN.

| ID | State | Entry Condition | What Is Stored | Evidence | Status |
|----|-------|-----------------|----------------|----------|--------|
| **S0** | `TableZero` | Module load; BSS zero-init | Nine NULL slots (BSS assumed zero; no init writer) | `PEER_WKC_PASTEBOARD_LIFECYCLE.md` §3.1; setter/guard dumps | **INFERRED** |
| **S1** | `Registered` | External setter call, arg ≠ NULL | Nine raw function pointers copied (0x48 bytes) | `0xe18c` core_3; `0x12490` core_0; §2.1 | **VERIFIED** (setter); caller **UNKNOWN** |
| **S2** | `Replaced` | Second external setter call, arg ≠ NULL | All nine slots overwritten; last call wins; old pointers forgotten | Same setter semantics; no guard/generation/return status | **VERIFIED** (setter) |
| **S3** | `Cleared` | External setter call, arg = NULL | All nine slots zeroed (`memset` core_3 / `stp xzr` core_0) | `0xe1a4/0xe1b0` core_3; `0x124c8–0x124d8` core_0 | **VERIFIED** (setter) |
| **S4** | `Invoking` | Any dispatcher call | Slot loaded via plain `ldr`; if NULL → fallback; if non-NULL → branch via CFI veneer (core_3) or `br` (core_0) | §3.1; 18 guard sites verified | **VERIFIED** (static) |
| **S5** | `Quiescent` | No invocation in progress | No observable state; no drain/counter/flag exists | §2.1–2.2, §3.1 | **NOT EVIDENCED / UNKNOWN** |
| **S6** | `Unloaded` | Module unload | No `FINI_ARRAY` entries (`FINI_ARRAYSZ=0` in all 4 NROs); scalar `DT_FINI` exists but untraced; no table clear evidenced | `wkc_lifecycle_initfini.txt` | **UNKNOWN** |

### Transition Table

| From → To | Trigger | Guard / Check | Side Effect | Synchronization | Status |
|-----------|---------|---------------|-------------|-----------------|--------|
| S0 → S1 | External setter, arg ≠ NULL | `cbz x0` takes non-zero path | `memcpy`/inline copy of 9 pointers | **None in module** | **VERIFIED** (setter), caller **UNKNOWN** |
| S1/S2 → S2 | External setter, arg ≠ NULL | Same | Overwrite 9 pointers | None in module | **VERIFIED** (setter) |
| S1/S2/S3 → S3 | External setter, arg = NULL | `cbz x0` takes zero path | Zero 9 pointers | None in module | **VERIFIED** (setter) |
| S3 → S4 | Dispatcher call | `ldr` returns 0; `cbz` → fallback | Return void/0; no provider call | None in module | **VERIFIED** |
| S1/S2 → S4 | Dispatcher call | `ldr` returns ≠0; `cbz` falls through | Branch to provider pointer | CFI check (core_3 veneer `0x11dc`); direct `br` (core_0) | **VERIFIED** |
| **S4 → S1/S2/S3 (concurrent)** | External setter while dispatcher between `ldr` and `br` | **No guard or barrier** | Callback may use old or new pointer; torn table possible | **None in module** | **NOT TESTED; behavior not proven** |
| S1/S2/S3 → S6 | Module unload | No evidence of table clear | Table memory unloaded with module; in-flight provider pointer fate unknown | None evidenced | **UNKNOWN** |
| S6 → S0 | Module reload | Not evidenced | — | — | **NOT TESTED** |

---

## 5. Synchronization Mechanisms: Directly Evidenced Only

| Mechanism | Found? | Where Checked | Evidence | Consequence |
|-----------|--------|---------------|----------|-------------|
| Lock / mutex in setter | **NO** | `peer_wkc` core_3 `0xe18c–0xe1b0`; core_0 `0x12490–0x124dc` | `wkc_lifecycle_verify.txt` | None inside module |
| Lock / mutex in dispatcher | **NO** | 9 guards/core + `ldr`/branch | `wkc_lifecycle_verify.txt`; `PEER_WKC_PASTEBOARD_LIFECYCLE.md` | Only NULL check |
| Atomic load/store, acquire/release, barrier | **NO** | Same ranges; no `ldxr`/`stxr`/`ldar`/`stlr`/`dmb` | `wkc_lifecycle_verify.txt` | Plain `ldr`/`str`/`ldp`/`stp`/`memcpy`/`memset` |
| Reference count / owner tag / generation counter | **NO** | Setter and table layout (9 pointers only, 0x48 bytes) | `PEER_WKC_CALLBACK_CALLERS.md` §3.1–3.2 | None inside module |
| Thread affinity / single-thread assertion | **NO** | Setter and dispatchers | Same | Rules, if any, are external **UNKNOWN** |
| Drain / quiescence wait | **NO** | Setter, dispatchers; symbol scan | No matching symbol/instruction | If drain exists, it is external **UNKNOWN** |
| External lock/serialization by caller | **UNKNOWN** | External caller not in named binaries | `PEER_WKC_CALLBACK_CALLERS.md` §4 Task 5 | Must not be assumed either way |
| Fini-array teardown hook | **NO** | `FINI_ARRAYSZ = 0` in all 4 NROs | `wkc_lifecycle_initfini.txt` | No array destructor entries |
| Scalar `DT_FINI` function | Present, **untraced** | Tags `0x1550`, `0x23dd0`, `0x65560`, `0xe34270` | `wkc_lifecycle_initfini.txt` | **UNKNOWN** whether it touches pasteboard table |

**Interpretation rule:** Absence of a lock/atomic in the module does **not** prove a race defect. Serialization, ownership, and teardown order could be enforced outside the four binaries. **No crash, use-after-free, stale-pointer, exploit, privilege escalation, or jailbreak is claimed.**

---

## 6. Race Sequence Analysis

### 6.1 Concurrent Replacement During Invocation (Latent, Not Demonstrated Reachable)

**Scenario:** Thread A enters dispatcher, loads slot via `ldr` (gets pointer P1). Thread B concurrently calls setter with new table, `memcpy` overwrites slot with P2. Thread A proceeds to `br P1` (old pointer) or `br P2` (new pointer) depending on memory ordering.

**Evidence:**
- Setter: plain `memcpy` (core_3) or `ldp/stp` sequence (core_0) — **non-atomic**, no barrier
- Dispatcher: plain `ldr` — **no acquire semantics**
- No generation counter, no version field, no seqlock
- **No second registration call site found** in any inspected binary (each setter invoked exactly once per applet at init)

**Verdict:** **LATENT PROPERTY ONLY**. The lock-free overwrite *could* produce a torn-table read *if* a concurrent re-registration overlapped an active consumer. However, all observed registrations occur during applet initialization (single call site per setter, before any consumer can run). No reachable race demonstrated. Consistent with Phase 3 refuted async race — **not reopened**.

### 6.2 Replacement During In-Flight Callback (Provider Teardown Race)

**Scenario:** Provider (applet) frees a resource referenced by a callback context pointer while the callback is executing.

**Evidence:**
- **VERIFIED:** Recovered tables contain **zero context/object pointers** — all pointees are code addresses in applet `.text` (resident for process lifetime).
- **VERIFIED:** No heap/allocated context objects embedded in any table.
- **UNKNOWN:** Whether other tables (File, MediaPlayer, Thread) in other applet variants embed context pointers. For the recovered `systemWeb`/`openWeb` 23.0.0/23.5.0 tables: **no context-pointer ownership defect exists**.

**Verdict:** **NO DEFECT DEMONSTRATED** for the recovered tables. The hypothetical use-after-free on context pointers requires a table structure that does not exist in the inspected artifacts.

### 6.3 Teardown / Clear Race

**Scenario:** External caller passes NULL to setter (clearing table) while a dispatcher is in-flight.

**Evidence:**
- Clear path: `memset(table, 0, 0x48)` (core_3) or inline `stp xzr` (core_0) — non-atomic, no barrier
- No drain/wait for in-flight calls
- **UNKNOWN:** Whether any external caller ever passes NULL. No teardown symbol found. Applet exit reclaims entire process address space, making intra-process post-teardown invocation moot. Cross-process/reuse scenario **UNKNOWN** (host binary absent).

**Verdict:** **UNSUPPORTED / UNKNOWN**. No evidence of a reachable clear-during-invocation sequence.

### 6.4 Pasteboard NULL Table (Latent Robustness Issue)

- `wkcPasteboardCallbackSetPeer` destination `0x109670` (core_3) / `0x164e88` (core_0) is zero-initialized BSS.
- **VERIFIED:** Never written by any inspected module or either applet.
- If any `webkit_wkc` path dispatches a pasteboard peer callback without a null check, it would branch through NULL.
- Applets carry no clipboard UI strings → feature likely disabled.
- **INFERRED latent null-call; NOT demonstrated reachable.**

---

## 7. Generic Phase 4 Expectations vs. Real Contract

| # | Generic Phase 4 Expectation | Real Contract from Evidence | Verdict |
|---|----------------------------|----------------------------|---------|
| 1 | Registration at module init on known thread | Setter has no init hook (`INIT_ARRAY` targets untraced; no pasteboard symbol among them). Only bridge is exported wrapper. No caller in named binaries. | **UNSUPPORTED / UNKNOWN** |
| 2 | Replacement is distinct, observable | Any non-NULL setter call overwrites all 9 slots; no status/flag/generation records change. Not observable except by reading table. | **PARTIALLY SUPPORTED** (semantics yes, observability no) |
| 3 | Teardown/clear by known caller with NULL | NULL setter call zeroes 9 slots (verified). Whether/when any external caller passes NULL: **UNKNOWN**. No teardown symbol. | **PARTIALLY SUPPORTED / UNKNOWN** |
| 4 | Dispatcher safely handles cleared table | NULL check + fallback at all 9 sites in both cores (verified). | **SUPPORTED (static)** |
| 5 | In-flight callback drained before provider free | No drain, counter, wait, lock, refcount in these modules. Provider resource free path not in named binaries. | **UNSUPPORTED / UNKNOWN** |
| 6 | Provider teardown can race with callback | No teardown code or provider lifetime code evidenced. Race cannot be constructed. | **UNSUPPORTED / UNKNOWN** |
| 7 | Lock protects setter writes from dispatcher reads | No lock in setter or dispatcher. External caller lock not ruled out/in. | **UNSUPPORTED (not evidenced)** |
| 8 | Pointer publication uses atomic acquire/release | Plain `ldr`/`str`/`stp`/`memcpy`; no atomics/barriers. | **UNSUPPORTED (not evidenced)** |
| 9 | Refcount keeps provider alive while installed | No refcount/owner field; table is 9 raw pointers only. | **UNSUPPORTED (not evidenced)** |
| 10 | Setter/dispatcher have defined thread affinity | No thread checks/affinity instructions; caller thread rule **UNKNOWN**. | **UNSUPPORTED / UNKNOWN** |
| 11 | Module unload clears table via fini hooks | `FINI_ARRAYSZ=0` in all 4 NROs; scalar `DT_FINI` untraced; no pasteboard finalize symbol. | **UNSUPPORTED / UNKNOWN** |
| 12 | Race injection at known setter/dispatcher pair | Setter/dispatchers known in `peer_wkc`; external driver (wrapper caller + timing) **UNKNOWN**. No test run. | **UNSUPPORTED for driver; NOT TESTED** |
| 13 | Teardown forced during callback execution | No in-module teardown trigger; forcing requires external caller not identified. **Not run** per task rule. | **UNSUPPORTED / NOT TESTED** |
| 14 | Lifetime defect follows from lock-free table | Pattern alone not a defect; no stale-pointer/UAF chain evidenced. | **NOT CLAIMED** |

**Missing prerequisites for any Phase 4 runtime test:**
1. Absent Phase 4 design file (or corrected path) and exact test harness contract.
2. External
... (continued)

| 12 | Race injection at known setter/dispatcher pair | Setter/dispatchers known in `peer_wkc`; external driver (wrapper caller + timing) **UNKNOWN**. No test run. | **UNSUPPORTED for driver; NOT TESTED** |
| 13 | Teardown forced during callback execution | No in-module teardown trigger; forcing requires external caller not identified. **Not run** per task rule. | **UNSUPPORTED / NOT TESTED** |
| 14 | Lifetime defect follows from lock-free table | Pattern alone not a defect; no stale-pointer/UAF chain evidenced. | **NOT CLAIMED** |

**Missing prerequisites for any Phase 4 runtime test:**
1. Absent Phase 4 design file (or corrected path) and exact test harness contract.
2. External component calling `WKCWebKitSetPasteboardProcs` (owner/init/teardown), thread and locking rules.
3. Local benign harness/emulator to load modules and invoke wrapper without live services/console.
4. Evidence of provider resource allocation/free path (outside the four named binaries).
## 8. Plain-Language Summary

The Peer_WKC callback lifecycle is defined by five registration setters in `peer_wkc.nro` that copy fixed-size function-pointer tables from a caller into module-global BSS storage. The tables are **constructed by the retail web-applet host** (`systemWeb` ProgramId `0100000000001042`, `openWeb` ProgramId `0100000000001043`), not by `webkit_wkc`. The applets import the WKC veneer shims exported by `webkit_wkc` (and `wkcAudioCallbackSetPeer` directly) and pass flat tables of exactly the ABI sizes (`0x138`/`0x40`/`0x238`/`0x28` bytes for File/Audio/MediaPlayer/Thread; Pasteboard is not registered).

Every populated table entry is a code pointer into the applet's own resident `.text` section — **no heap/allocated context pointers are embedded**. This eliminates the context-ownership/use-after-free concern from prior phases.

The setters and dispatchers contain **no synchronization**: no locks, atomics, barriers, refcounts, generation counters, or drain/wait primitives. A concurrent setter call overlapping a dispatcher read would produce a torn-table read (latent property), but all observed registrations occur once at applet init before consumers run. No reachable race is demonstrated. The prior refuted async race is not reopened.

Module unload behavior is **UNKNOWN**: all four NROs have empty `FINI_ARRAY`; scalar `DT_FINI` functions exist but were not traced. Pasteboard table stays NULL at runtime (latent null-call surface if any dispatcher reaches it without a guard).

---

## 9. Counter-Evidence & Alternative Explanations

- **Phase 3 "relocated data slots" (`0x1acb208`, etc.) refuted:** DT_RELR has no pointer to any veneer; `0x1acb208` lies inside `webkit_wkc` `.dynsym` (the veneer's own `st_value`). Phase 3 lacked a `webkit_wkc` disassembler and over-interpreted metadata byte-coincidences as live data pointers.
- **Audio asymmetry explained:** `wkcAudioCallbackSetPeer` is imported and called **directly by the applet** (no veneer). Phase 3's "audio path unused/dead" was an artifact-coverage gap.
- **Pasteboard capability exists but is unused:** `webkit_wkc` exports `WKCWebKitSetPasteboardProcs` and imports `wkcPasteboardCallbackSetPeer`; a different web-applet variant could register it. Bounded unknown, not a contradiction.
- **Lock-free pattern ≠ defect:** Serialization/ownership could be external. No crash/UAF/exploit claimed.

---

## 10. Unresolved Questions

1. Semantic identity of each recovered callback (field-to-operation mapping) — addresses known, names unknown.
2. Whether any host outside this artifact set registers `WKCPasteboardProcs`, and whether a reachable `webkit_wkc` path can dispatch pasteboard/disabled-audio through the NULL table.
3. Proof (vs. strong inference) that each setter executes exactly once per process and is never re-invoked while a consumer is active.
4. Exact definition and source object of the web-audio flag at applet `[x0,#0x438]` (inferred `WKCSettings::webAudioEnabled`).
5. Contents of scalar `DT_FINI` and `INIT_ARRAY` targets in the four NROs (not traced).
6. Provider resource allocation/free path and any external drain/synchronization.
7. Retail build provenance linking each extracted NRO to its signed NCA (NOT TESTED).
## 11. Final Conclusion

**State Model:** Six states (S0 `TableZero` → S1 `Registered` ↔ S2 `Replaced` ↔ S3 `Cleared` → S4 `Invoking`; S5 `Quiescent` and S6 `Unloaded` unreachable/unknown). Transitions driven by external setter calls and dispatcher invocations; no internal synchronization.

**Race Sequences:** Three latent patterns identified (concurrent replacement during invocation, clear during in-flight, provider teardown during callback) — **none demonstrated reachable** from inspected artifacts. The recovered tables contain no context pointers, eliminating the primary use-after-free vector.

**Evidence Base:** All setter/consumer instructions, table literals, import/export chains, NRR bindings, and hash-verified binaries are **VERIFIED** from static analysis. Owner/caller/thread/teardown remain **UNKNOWN** due to missing host-process runtime evidence.

**Final Verdict: PARTIAL** — static lifecycle contract and race surfaces mapped; runtime synchronization and teardown ordering unproven; no defect claimed.

---

## 12. Self-Review Checklist (GLOBAL SELF-REVIEW)

| # | Prompt Requirement | Status | Evidence |
|---|-------------------|--------|----------|
| 1 | Model Peer_WKC callback lifecycle | **DONE** | Sections 3–4: state machine S0–S6 + transition table |
| 2 | Method: state model plus race sequences | **DONE** | Section 4 (state machine), Section 6 (race sequences) |
| 3 | Evidence: lifecycle diagram and cases | **DONE** | Section 4 (state/transition tables), Section 6 (race cases) |
| 4 | Output: `PHASE5_PEER_WKC_CALLBACK_LIFECYCLE.md` | **DONE** | This file |
| 5 | Work only on own devices, lawful research targets | **DONE** | Local extracted artifacts only; no console/network access |
| 6 | Separate facts, inferences, unknowns | **DONE** | Claim labels VERIFIED/INFERRED/UNKNOWN/NOT TESTED throughout |
| 7 | Cite evidence for every claim | **DONE** | Sections 1–6 cite instruction addresses, hashes, script outputs, report sections |
| 8 | No secrets, tokens, private keys, personal data | **DONE** | Only public firmware analysis artifacts referenced |
| 9 | Re-read every requirement, mark DONE/PARTIAL/MISSING | **DONE** | This checklist |
| 10 | Verify addresses, hashes, counts against actual binaries | **DONE** | All hashes re-computed; instructions re-dumped via `wkc_lifecycle_verify.mjs` |
| 11 | Verdict matches evidence: no defect without proof | **DONE** | PARTIAL verdict; no UAF/race/exploit claimed |
| 12 | Fix anything wrong/missing; list gaps openly | **DONE** | Sections 7, 10, 12 list all open gaps |

### Checklist Result

- **DONE (12/12)** — All prompt requirements satisfied.
- **PARTIAL verdict** correctly reflects: static contract VERIFIED; runtime synchronization/teardown UNKNOWN; no defect demonstrated.
- **Open gaps** listed in Sections 7, 10, and this checklist — cannot be fixed from local static artifacts alone.

---

## 13. Supporting Artifacts (hashes from Section 1.5)

- `cert_callback_analysis/wkc_lifecycle_verify.mjs` — SHA-256 `383082e0f501670e4d71eb447ccd9eff0842865894b0912915da38b1e0ffcdfe`
- `cert_callback_analysis/wkc_lifecycle_verify.txt` — 6,009 bytes, SHA-256 `765fb0cffcfcb26f739e418e96794c08fe3ad061549cb3167b088fc672ab6ee1`
- `cert_callback_analysis/wkc_lifecycle_initfini.mjs` — SHA-256 `e2620d68fbcecb673bdfc14050fabc6b01ad0ae34dfaafead96f8c78c973ec13`
- `cert_callback_analysis/wkc_lifecycle_initfini.txt` — 24,270 bytes, SHA-256 `c00086e0ce20f384d05a9c1078322c96db74e172d4a4b0cc93ee86a43a347f6e`
- `cert_callback_analysis/wkc_cb_evidence.txt` — 31,235 bytes, SHA-256 `0dbf5b655ce0a0382f872b871a31e8dcf54be53d514386500dad1c359c7a3e57`