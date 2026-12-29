# AI TASK 7.0 — PEER_WKC CALLBACK SETTER CALLERS

Date: 2026-12-29
Scope: `wkcPasteboardCallbackSetPeer` in the 23.6.0 `peer_wkc` and `webkit_wkc` binaries (core_3 and core_0).
**Verdict: PARTIAL**

Why PARTIAL: the definition, the import, the only call bridge, and the registration/replacement/clearing semantics are verified directly from the four named binaries. The caller outside `peer_wkc`/`webkit_wkc`, the initialization order, the teardown trigger, and any thread or ownership guarantee are **UNKNOWN**: no caller exists inside the named binaries, and no source or symbol map for another component is a named input.

---

## 0. Input availability (checked first)

| Named input | Present? | Notes |
|---|---|---|
| `PEER_WKC_PASTEBOARD_LIFECYCLE.md` | **PRESENT** | Workspace root. Used for context (guard/table facts) and cross-checked where re-run. |
| Existing `peer_wkc` symbol maps (core_0, core_3) | **NOT PRESENT as separate files** | No `*symbols*` file exists in the workspace. I did **not** substitute another map file. Symbol names, values, sizes and binding come directly from the `.dynsym`/`.strtab` embedded in the named `peer_wkc` NRO binaries (verified with `nro_tools.mjs`). |
| Existing `webkit_wkc` symbol maps (core_0, core_3) | **NOT PRESENT as separate files** | Same. Embedded symbol tables of the named `webkit_wkc` NRO binaries were used. |
| Matching core_0 / core_3 binaries | **PRESENT** | `cert_callback_analysis/peer_wkc_core3_23.6.0.nro`, `peer_wkc_core0_23.6.0.nro`, `webkit_wkc_23.6.0.nro` (core_3), `webkit_wkc_core0_23.6.0.nro` (core_0). |
| Any caller component other than `peer_wkc`/`webkit_wkc` | **NOT NAMED / NOT PRESENT as input** | Caller analysis stops at the boundary of the named binaries and is marked **UNKNOWN**. |
| `oss_wkc_23.6.0.nro` | Present in workspace but **NOT a named input** | Not used for any claim or verdict. |

Consequence per the project rules: the branch "who outside these modules calls the exported bridge" is stopped and marked **UNKNOWN**. The binary-verification work below is my own static analysis, not report content.

---

## 1. Address convention

**All addresses in this report are NRO VA** = byte offset in the decoded `.nro` file = offset from the module base. The text segment starts at file offset 0 in all four files. No ELF-wrapper VA, NSO offset or raw file offset is mixed in. (The two `webkit_wkc` NROs and both `peer_wkc` NROs were decoded before this task; see Section 2.)

To read a cited instruction, take bytes at the NRO VA from the decoded `.nro` file.

---

## 2. Artifacts examined (hashes and sizes)

Hashes and sizes below were computed by me on the workspace files on 2026-12-29.

| Artifact (workspace path) | Core | Build label | Size (bytes) | SHA-256 (decoded) |
|---|---|---:|---:|---|
| `cert_callback_analysis/peer_wkc_core3_23.6.0.nro` | core_3 | BrowserDll 23.6.0 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| `cert_callback_analysis/peer_wkc_core0_23.6.0.nro` | core_0 | BrowserDll 23.6.0 | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| `cert_callback_analysis/webkit_wkc_23.6.0.nro` | core_3 | BrowserDll 23.6.0 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `cert_callback_analysis/webkit_wkc_core0_23.6.0.nro` | core_0 | BrowserDll 23.6.0 | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |

Section layout observed (start, size): `peer_wkc` core_3 text `0x0`/`0x1a000`, core_0 text `0x0`/`0x25000`; `webkit_wkc` core_3 text `0x0`/`0x1aa5000`, core_0 text `0x0`/`0xe3b000`.

Reported provenance (from `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 2 and `cert_callback_analysis/artifacts.tsv`; not re-extracted from archives in this task):
- `peer_wkc.nro.lz4` 23.6.0 core_3 packed size 401,810, SHA-256 `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080`; core_0 packed size 586,941, SHA-256 `a88fbfd34f4cc2d6a7b8a9dac2e8334255cd572db5a9eb8e1cb1cf7627f7af2f`.
- `webkit_wkc.nro.lz4` 23.6.0 core_3 packed size 16,411,829, SHA-256 `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a`; core_0 packed size 9,661,180, SHA-256 `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8`.
- `buildinfo.dat` 23.6.0 (129 bytes, SHA-256 `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef`): `revision:56242 platform:NX64 configuration:Release date:2026-11-25 22:49 netfront_3:3.31.19`.

### Identity levels (kept separate)

- **Archive identity (VERIFIED for the decoded files):** hashes above. Core_3 and core_0 are different binaries in both modules. `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 2 records that the 23.6.0 `peer_wkc` payloads equal the 23.5.0 payloads (not re-verified in this task).
- **Internal build consistency (OBSERVED / INFERRED):** all four files carry the 23.6.0 BrowserDll provenance given in the input report/manifest. The `webkit_wkc` core_3 and core_0 files differ in size, layout and CFI style (core_3 uses the CFI veneer; core_0 does not), which matches their `cfi_nncfi`/`cfi_nocfi` source paths in `artifacts.tsv`.
- **Nintendo authenticity:** NOT TESTED. No signature check was made.
- **Physical-console attribution:** NOT TESTED. All files are local extracted artifacts; no console was contacted.

Symbol table source: the embedded dynamic symbol table of each named NRO (parsed by `cert_callback_analysis/nro_tools.mjs`). Symbol binding/type from the ELF `st_info` byte: `0x12` = GLOBAL FUNC; `shndx=0` = undefined import; `shndx=2` = defined in text.

---

## 3. What the binaries show (VERIFIED static analysis)

Scripts and raw outputs are in `cert_callback_analysis/`: `wkc_cb_callers.mjs`, `wkc_cb_xref.mjs`, `wkc_cb_datarefs.mjs`, `wkc_cb_region.mjs`, `wkc_cb_checks.mjs`, `wkc_cb_peer_scan.mjs`, `wkc_cb_deepref.mjs`, `wkc_cb_misc.mjs`; combined log `cert_callback_analysis/wkc_cb_evidence.txt` (788 lines, SHA-256 `0dbf5b655ce0a0382f872b871a31e8dcf54be53d514386500dad1c359c7a3e57`).

Method per module: decode every 32-bit word of `.text`; match `B`/`BL` targets; match `ADRP` + `ADD/LDR/STR` near-window results; byte-wise scan `.rodata`/`.data` for 8-byte pointers to the target VAs; parse `JMPREL`/`RELA` relocations. Limits are listed in Section 5.

### 3.1 `peer_wkc` core_3 (23.6.0) — definition only, no internal callers

- Symbol: `sym[561] wkcPasteboardCallbackSetPeer`, value NRO VA `0xe18c`, size `0x28`, `shndx=2`, `info=0x12` (GLOBAL FUNC).
- Relocations to the symbol: **0**.
- Code references (`B`/`BL` to `0xe18c`, `ADRP+ADD`/`ADRP+LDR` to `0xe18c`): **0**.
- Literal pointer to `0xe18c`: one, at NRO VA `0x1ffc8` in `.rodata`, inside a 24-byte-stride table entry at `0x1ffb8` = `{0x1c, 0x0002001200003c5c, 0x000000000000e18c}`. This is a data/export-style table, not a code callsite. Its consumer is not in `peer_wkc` text (no code reference to the slot was found). **INFERRED** role: export/lookup table entry.
- Disassembly at `0xe18c`:

```
0xe18c: mov  x1, x0
0xe190: cbz  x0, 0xe1a4
0xe194: nop
0xe198: adr  x0, 0x109670          ; word 0x107da6c0 -> 0x109670 (table base)
0xe19c: movz w2, #0x48
0xe1a0: b    0x19b90               ; PLT stub
0xe1a4: nop
0xe1a8: adr  x0, 0x109670          ; word 0x107da640 -> 0x109670
0xe1ac: movz w2, #0x48
0xe1b0: b    0x19b80               ; PLT stub
```

- PLT/GOT proof: `0x19b90` loads GOT `0xc1698`, relocation target symbol `memcpy`; `0x19b80` loads GOT `0xc1690`, relocation target symbol `memset` (`peer_plt.mjs peer_wkc_core3_23.6.0.nro c1698 c1690`). Both stubs branch to the CFI veneer `0x11dc`.
- Semantics (VERIFIED from instructions): if `x0 != NULL`, copy `0x48` bytes from the caller structure into the static table at NRO VA `0x109670` via `memcpy(table, arg, 0x48)`. If `x0 == NULL`, `x1` still holds the NULL argument, so `memset(table, 0, 0x48)` clears the nine slots. No validation, no lock, no atomic instruction, no generation counter, no return value (tail calls).

### 3.2 `peer_wkc` core_0 (23.6.0) — definition only, no internal callers

- Symbol: `sym[561] wkcPasteboardCallbackSetPeer`, value NRO VA `0x12490`, size `0x50`, `shndx=2`, `info=0x12` (GLOBAL FUNC).
- Relocations: **0**. Code references: **0**.
- Literal pointer at NRO VA `0x2b328` in `.rodata`, entry at `0x2b318` = `{0x18, 0x0002001200004003, 0x0000000000012490}` (same table shape as core_3; **INFERRED** export/lookup entry).
- Disassembly at `0x12490`:

```
0x12490: adrp x8, 0x164000
0x12494: add  x8, x8, #0xe88        ; table base 0x164e88
0x12498: cbz  x0, 0x124c8
0x1249c: ldr  x9, [x0, #0x0]
0x124a0: str  x9, [x8, #0x0]
0x124a4: ldp  x9, x10, [x0, #0x8]
0x124a8: ldp  x11, x12, [x0, #0x18]
0x124ac: stp  x11, x12, [x8, #0x18]
0x124b0: stp  x9, x10, [x8, #0x8]
0x124b4: ldp  x9, x10, [x0, #0x28]
0x124b8: ldp  x11, x12, [x0, #0x38]
0x124bc: stp  x11, x12, [x8, #0x38]
0x124c0: stp  x9, x10, [x8, #0x28]
0x124c4: ret
0x124c8: stp  xzr, xzr, [x8, #0x38]
0x124cc: str  xzr, [x8, #0x0]
0x124d0: stp  xzr, xzr, [x8, #0x28]
0x124d4: stp  xzr, xzr, [x8, #0x18]
0x124d8: stp  xzr, xzr, [x8, #0x8]
0x124dc: ret
```

- Semantics (VERIFIED): same contract as core_3 but inlined: nine 8-byte pointers copied by value (`0x1249c`–`0x124c0`), or nine slots zeroed when `x0 == NULL` (`0x124c8`–`0x124d8`). No `memcpy`/`memset` call, no lock, no atomic, no generation counter. Returns void.

### 3.3 `webkit_wkc` core_3 (`webkit_wkc_23.6.0.nro`) — import, one PLT stub, one exported wrapper, no internal caller

- Import symbol: `sym[1204] wkcPasteboardCallbackSetPeer`, value `0x0`, size `0x0`, `shndx=0` (undefined), `info=0x10`.
- Relocations to it: **1**, `JMPREL` at GOT slot NRO VA `0x20faa20`, type `1026` (`R_AARCH64_JUMP_SLOT`), addend 0. `peer_plt.mjs` confirms `0x20faa20 -> sym[1204] wkcPasteboardCallbackSetPeer`.
- PLT stub at NRO VA `0x1aa4800`:

```
0x1aa4800: adrp x16, 0x20fa000
0x1aa4804: ldr  x17, [x16, #0xa20]   ; GOT slot 0x20faa20
0x1aa4808: add  x16, x16, #0xa20
0x1aa480c: b    0x11dc               ; CFI veneer
```

  The CFI veneer `0x11dc` loads the word before the resolved target pointer, compares it with `0xe7ffdefe`, branches to `0x11f4` (`0x0000dead`) if it differs, and executes `br x17` at `0x11f0`. (Raw words: `0xb85fc22d`, `0xd29bdfce`/`0xf2bcffee`, `0x6b0e01bf`, `0x54000041` -> `0x11f4`, `0xd61f0220` at `0x11f0`.)
- Exported wrapper: `sym[2397] _ZN3WKC27WKCWebKitSetPasteboardProcsEPK19WKCPasteboardProcs_` (demangles to `WKC::WKCWebKitSetPasteboardProcs(WKCPasteboardProcs const*)`; demangling is **INFERRED** from the mangled symbol), value NRO VA `0x1a9aa54`, size `0x4`, `shndx=2`, `info=0x12` (GLOBAL FUNC):

```
0x1a9aa54: b 0x1aa4800
```

  This is a pure tail branch with the argument registers unchanged. It is the **only callsite/bridge** to `wkcPasteboardCallbackSetPeer` inside the named binaries.
- References to the wrapper `0x1a9aa54`: no `B`/`BL`, no `ADRP+ADD/LDR` in text; one literal pointer at NRO VA `0x1ad4478` in `.rodata`, entry at `0x1ad4468` = `{0x10, 0x0002001200031a17, 0x0000000001a9aa54}` (same 24-byte-stride table shape; **INFERRED** export/lookup table entry, consumer not in module text).
- References to the PLT stub `0x1aa4800`: one `B` at `0x1a9aa54` (the wrapper above); no others.
- References to GOT slot `0x20faa20`: one code sequence at the PLT stub `0x1aa4800`; one literal pointer at `0x1ab8218` in `.rodata` inside a descriptor table pattern (`0x20faa18`, `0x000004b300000402`, `0x0`, `0x20faa20`, `0x000004b400000402`, ...).
- Conclusion for this core: `webkit_wkc` imports the setter, exposes it through the exported wrapper `WKCWebKitSetPasteboardProcs`, and does **not** call the wrapper, the PLT stub, or the GOT slot anywhere in its own text (VERIFIED by the scans above).

### 3.4 `webkit_wkc` core_0 (`webkit_wkc_core0_23.6.0.nro`) — import, one PLT stub, one exported wrapper, no internal caller

- Import symbol: `sym[851] wkcPasteboardCallbackSetPeer`, value `0x0`, size `0x0`, `shndx=0`, `info=0x10`.
- Relocations: **1**, `JMPREL` at GOT slot NRO VA `0x1253be8`, type `1026`, addend 0 (`peer_plt.mjs` confirms the symbol name).
- PLT stub at NRO VA `0xe3a3c0`:

```
0xe3a3c0: adrp x16, 0x1253000
0xe3a3c4: ldr  x17, [x16, #0xbe8]    ; GOT slot 0x1253be8
0xe3a3c8: add  x16, x16, #0xbe8
0xe3a3cc: br   x17                   ; no CFI veneer in this core_0 build
```

- Exported wrapper: `sym[3795] _ZN3WKC27WKCWebKitSetPasteboardProcsEPK19WKCPasteboardProcs_`, value NRO VA `0xe2c900`, size `0x4`, `shndx=2`, `info=0x12`:

```
0xe2c900: b 0xe3a3c0
```

- References to wrapper `0xe2c900`: no code refs; one literal pointer at NRO VA `0xe6b938` in `.rodata`, entry at `0xe6b928` = `{0x4, 0x000200120002a389, 0x0000000000e2c900}` (**INFERRED** export/lookup entry).
- References to PLT stub `0xe3a3c0`: one `B` at `0xe2c900`; no others. References to GOT slot `0x1253be8`: only stub `0xe3a3c0` and literal at `0xe49778` (descriptor table pattern).
- Conclusion: same structure as core_3, without the CFI veneer. No internal caller in `webkit_wkc` core_0 (VERIFIED).

### 3.5 Core comparison (all NRO VA)

| Item | peer core_3 | peer core_0 | webkit core_3 | webkit core_0 |
|---|---:|---:|---:|---:|
| Decoded SHA-256 (first 12 hex) | `c4426f6fd99d` | `a1d7365f928f` | `40cd225a745a` | `75e12c89ac08` |
| Setter value / size | `0xe18c` / `0x28` | `0x12490` / `0x50` | import | import |
| Symbol index | `561` | `561` | `1204` | `851` |
| Code refs to setter inside module | 0 | 0 | (via PLT) | (via PLT) |
| GOT slot | — | — | `0x20faa20` | `0x1253be8` |
| PLT stub | — | — | `0x1aa4800` | `0xe3a3c0` |
| Exported wrapper | — | — | `0x1a9aa54` | `0xe2c900` |
| Wrapper code | — | — | `b 0x1aa4800` (CFI) | `b 0xe3a3c0` (`br x17`) |
| Internal callsite of wrapper | — | — | none | none |
| Setter implementation | `memcpy`/`memset` via GOT `0xc1698`/`0xc1690` | inline copy/zero | imported | imported |
| Lock/atomic in setter/wrapper | none | none | none | none |

---

## 4. Task results

### Task 1 — Every import, reference and callsite

- **`peer_wkc` core_3:** definition `0xe18c`, no relocations, no code references, one `.rodata` table pointer `0x1ffc8`.
- **`peer_wkc` core_0:** definition `0x12490`, no relocations, no code references, one `.rodata` table pointer `0x2b328`.
- **`webkit_wkc` core_3:** undefined import `sym[1204]`, one JUMP_SLOT relocation `0x20faa20`, one PLT stub `0x1aa4800`, one exported wrapper `0x1a9aa54`, table pointers `0x1ad4478` and `0x1ab8218`; no internal caller of the wrapper.
- **`webkit_wkc` core_0:** undefined import `sym[851]`, one JUMP_SLOT relocation `0x1253be8`, one PLT stub `0xe3a3c0`, one exported wrapper `0xe2c900`, table pointers `0xe6b938` and `0xe49778`; no internal caller of the wrapper.
- **Outside these four binaries:** **UNKNOWN** (no other component symbol map or binary is a named input). No stale-pointer conclusion is drawn from this gap.

### Task 2 — Registering component and initialization sequence

- **VERIFIED:** the only registration bridge present in the named binaries is the exported `webkit_wkc` function `WKCWebKitSetPasteboardProcs(const WKCPasteboardProcs*)`, which tail-branches to the imported `wkcPasteboardCallbackSetPeer`. The setter itself has no constructor/init logic, no check of call order, and no state beyond the nine pointer slots.
- **UNKNOWN:** which component calls `WKCWebKitSetPasteboardProcs`, when it calls it, and in what sequence relative to module loading or page creation. No caller exists in `peer_wkc` or `webkit_wkc`. No source is present in the named inputs.

### Task 3 — Registration, replacement and clearing

- **Registration (VERIFIED from setter instructions):** caller passes a pointer to a 9-entry (0x48-byte) procedure structure; setter copies all nine pointers by value into the static table (`0x109670` in core_3 via `memcpy`, `0x164e88` in core_0 via inline `ldp/stp`).
- **Replacement (VERIFIED):** calling the setter again with a non-NULL pointer overwrites the same nine slots. There is no guard, compare, generation counter or return status; last call wins.
- **Clearing (VERIFIED):** calling with `x0 == NULL` zeroes all nine slots (`memset(table, 0, 0x48)` in core_3; `stp xzr`/`str xzr` in core_0).
- **Pointer validation:** none in the setter or wrapper (VERIFIED). The dispatcher NULL checks and fallbacks are recorded in `PEER_WKC_PASTEBOARD_LIFECYCLE.md` Section 3.2/3.4 and were not re-analyzed here beyond reading the cited report.

### Task 4 — During normal page operation or only setup/teardown

**UNKNOWN.** The setter/wrapper code imposes no timing restriction: any caller can invoke the export at any time. But the named binaries contain no callsite to the wrapper, so this task cannot show that normal page operation triggers registration/replacement/clearing, nor that it is limited to setup/teardown. That depends on the external caller, which is not in the named inputs.

### Task 5 — Ownership, synchronization and thread-affinity guarantees

- **VERIFIED from instructions:** the setter stores raw function pointers and does not record an owner, reference count or lifetime tag. The setter and wrapper contain no lock, no atomic/LDAR/STLR instruction and no memory barrier. The table is written as nine plain 8-byte stores (core_0) or by `memcpy`/`memset` (core_3).
- **From the prior report (cited, not re-analyzed here):** each dispatcher loads one slot with a plain `ldr` and checks only for NULL (`PEER_WKC_PASTEBOARD_LIFECYCLE.md` Sections 3.1, 3.2, 3.4).
- **UNKNOWN:** whether the external caller serializes registration against dispatcher use, whether calls are restricted to one thread, which thread affinity applies, and who owns the pointed-to functions or when they are freed. No source is present in the named inputs. Nothing here proves a race or a use-after-free.

### Task 6 — Web content influence over registration or teardown

**NOT DEMONSTRATED / UNKNOWN.** In the named binaries, `peer_wkc` only reads the static table, and `webkit_wkc` does not call the import or the wrapper from any code path. No path was found from web content to `wkcPasteboardCallbackSetPeer` or `WKCWebKitSetPasteboardProcs`. The wrapper is exported for an external caller; whether web content can influence that caller's timing or arguments is **UNKNOWN** because that caller is not in the named inputs. No influence is claimed.

---

## 5. VERIFIED / INFERRED / NOT TESTED / UNKNOWN

**VERIFIED (my own static decode of the four named binaries):**
- Hashes, sizes, symbol values/sizes/binding given in Sections 2–3.
- `peer_wkc` core_3 setter uses `memcpy`/`memset` through GOT `0xc1698`/`0xc1690` and table `0x109670`; core_0 setter copies/zeroes nine pointers inline at `0x164e88`.
- No internal code references or relocations to the setter in either `peer_wkc` core.
- `webkit_wkc` core_3 imports the setter via GOT `0x20faa20`, PLT stub `0x1aa4800` with CFI veneer `0x11dc`; core_0 via GOT `0x1253be8`, PLT stub `0xe3a3c0` with direct `br x17`.
- Both cores export `WKCWebKitSetPasteboardProcs` as a 4-byte tail branch (`0x1a9aa54`, `0xe2c900`) and contain no internal caller of it.
- No lock, atomic or memory barrier in the setter, PLT stub or wrapper.

**INFERRED:**
- The 24-byte-stride rodata entries holding the function pointers are export/lookup table entries; their consumer is not in module text.
- C++ demangling of the Itanium-mangled symbol name `_ZN3WKC27WKCWebKitSetPasteboardProcsEPK19WKCPasteboardProcs_`.
- Packed-file provenance and the 23.5.0 equality of `peer_wkc` come from the prior report/manifest, not re-extracted here.

**NOT TESTED:**
- Any runtime behavior, call order, thread behavior, page operation, teardown timing, or web-content reachability. No emulator, console or dynamic test was run.
- Authenticity and physical-console attribution.

**UNKNOWN:**
- The external caller/component that invokes `WKCWebKitSetPasteboardProcs`, and its initialization/teardown sequence.
- Whether registration can occur during normal page operation.
- Thread affinity and external synchronization/ownership of the procedure pointers.
- Whether web content can influence the external caller.
- Standalone symbol-map files are absent from the workspace; their contents were not read (embedded symbol tables were used instead).

**Counter-evidence / limits:**
- Absence of a caller in `peer_wkc`/`webkit_wkc` does not prove no caller exists at runtime. The wrapper is exported, which is consistent with an external caller.
- The export/lookup tables contain function pointers and their consumer was not found in module text; this was not pursued further.
- The scanner is a small hand-written decoder (`nro_tools.mjs`). All cited instructions were inspected at their raw words/bytes; undecoded `OTHER` words in unrelated regions do not affect the cited sites. Relocation and symbol data come from the NRO dynamic section of the same files.
- Dispatcher NULL checks and table-zero initialization are from `PEER_WKC_PASTEBOARD_LIFECYCLE.md`, not re-verified in this task.
- No vulnerability, crash, stale-pointer, exploit or jailbreak is claimed. A missing caller is not evidence of a defect.

---

## 6. Plain-language summary

In the browser binaries named for this task, `wkcPasteboardCallbackSetPeer` lives in `peer_wkc` and is exported, but nothing inside `peer_wkc` calls it. `webkit_wkc` imports it and provides a small exported wrapper named `WKCWebKitSetPasteboardProcs` that jumps straight to it; nothing inside `webkit_wkc` calls that wrapper either. Both cores show the same structure, with different addresses and with a CFI check in core_3 only.

The setter itself copies nine function pointers from the caller into a static table. A second call replaces all nine. A NULL argument clears all nine. There is no lock, no owner tracking and no return value.

The actual component that calls the wrapper, the time it does so, and any thread or teardown rule are not in the named inputs, so those parts are UNKNOWN. No web-content path was found. No defect is claimed.

---

## 7. Self-review

Checklist against the original AI TASK 7.0 prompt:

| # | Requirement / scope item | Status | Evidence |
|---:|---|---|---|
| 1 | Work only from named reports/artifacts; absent input -> UNKNOWN, no substitution | DONE | Section 0: `PEER_WKC_PASTEBOARD_LIFECYCLE.md` present; standalone symbol maps absent in workspace; embedded symbol tables of the named NRO binaries used; `oss_wkc` not used; external caller marked UNKNOWN. |
| 2 | Find every import, reference and callsite for `wkcPasteboardCallbackSetPeer` | DONE within named binaries / external UNKNOWN | Section 3, Section 4 Task 1. All four binaries scanned; one bridge wrapper found; no internal caller. |
| 3 | Registering component and initialization sequence | PARTIAL / UNKNOWN | Section 4 Task 2: wrapper identified; external caller and init order UNKNOWN. |
| 4 | Callback registration, replacement and clearing | DONE | Section 3.1–3.2, Section 4 Task 3: 0x48-byte copy, repeat overwrite, NULL clear. |
| 5 | Registration during normal page operation or only setup/teardown | UNKNOWN | Section 4 Task 4: no callsite in named binaries; setter has no timing guard. |
| 6 | Ownership, synchronization and thread-affinity guarantees from instructions or source | PARTIAL / UNKNOWN | Section 4 Task 5: raw pointer copy, no lock/atomic in setter/wrapper; caller and thread rules UNKNOWN; no source present. |
| 7 | Web-content influence over registration or teardown | NOT DEMONSTRATED / UNKNOWN | Section 4 Task 6: no path in named binaries; external caller UNKNOWN; no vulnerability claim. |
| 8 | Keep core-specific findings separate and record exact hashes | DONE | Sections 2, 3.1–3.5: four files, four hashes, per-core tables. |
| 9 | Required verdict from LIFECYCLE_CONFIRMED / PARTIAL / UNKNOWN | DONE | **PARTIAL** at top; matches evidence. |
| 10 | Record filename, build label, byte size and SHA-256; separate identity levels | DONE | Section 2, including archive vs build consistency vs authenticity vs console attribution. |
| 11 | State address convention for every address | DONE | Section 1: NRO VA only. |
| 12 | Every material claim cites report section, path, hash, disassembly instruction, test or log | DONE | Sections 2–4; raw log `cert_callback_analysis/wkc_cb_evidence.txt`. |
| 13 | Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; include counter-evidence and missing prerequisites | DONE | Section 5, Section 0. |
| 14 | No vulnerability from pattern alone; no crash/exploit/privesc/jailbreak claim without full chain | DONE | Sections 4–5; no defect claimed; missing caller explicitly not treated as a defect. |
| 15 | No destructive console testing, no unauthorized targets, no access-control bypass | DONE | No runtime or console test was run. |
| 16 | Deliver `PEER_WKC_CALLBACK_CALLERS.md` plus supporting tables/scripts/logs | DONE | This file; scripts and outputs in `cert_callback_analysis/` (listed in Section 3, evidence log hash in Section 3). |
| 17 | Short plain-language summary | DONE | Section 6. |
| 18 | Self-review section at the end, point by point, with honest statement of own analysis | DONE | This section. I decoded and scanned all four binaries myself; prior-report facts are labelled as cited. |

Verification of the report against the binaries: every address, hash, count and quoted instruction above was re-checked against the raw words/bytes and script outputs on 2026-12-29 (Sections 2–4; raw log `cert_callback_analysis/wkc_cb_evidence.txt`). One correction was made during review: the ADR instructions in the core_3 setter are at `0xe198` and `0xe1a8` (the preceding words at `0xe194`/`0xe1a4` are `nop`); both ADR targets decode to `0x109670`.

Items that remain missing and cannot be fixed from the named inputs (listed openly): standalone symbol-map files; the external caller of `WKCWebKitSetPasteboardProcs` and its init/teardown sequence; thread/ownership guarantees from source; any runtime or console verification.


## Correction (review, 2026-12-29)

Any statement that no component registers the callback should be read as: no internal caller was found in the four named binaries; the external registering component, its identity and timing remain UNKNOWN. PARTIAL remains.
