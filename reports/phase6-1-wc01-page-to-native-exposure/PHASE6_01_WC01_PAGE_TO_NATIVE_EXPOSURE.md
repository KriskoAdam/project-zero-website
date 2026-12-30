# PHASE 6 TASK 1 — WC-01 Page-to-Native Execution and Exposure Closure

**Date:** 2026-12-30  
**Scope:** static analysis of the locally supplied HOS 23.6.0 browser artifacts (`BrowserDll_23.6.0` core_3/core_0 `webkit_wkc` NROs and 23.6.0 `systemWeb`/`openWeb` applet NSOs). No console, runtime test, malformed page, or payload was used.  
**Labels:** `VERIFIED` = directly observed in local bytes/files; `INFERRED` = supported by local observations but not proven end-to-end; `UNKNOWN` = not resolved; `NOT TESTED` = no runtime experiment performed.

## Verdict

**WC-01 is not demonstrated to be page-reachable or presently exploitable. The page-to-native chain is REFUTED as an established chain and remains UNKNOWN only where the object identity and runtime mapping are unresolvable from the local static artifacts.**

- **Closed/downgraded claim:** no complete browser-controlled input → WC-01 virtual call → unsafe memory operation → consequence chain exists in the evidence examined. Recommend closing the "page-to-native WC-01 exposure" claim and downgrading WC-01 to **not presently exploitable / not proven page-reachable**.
- **Exact blocking links:**
  1. No constructor, allocator, factory, deserializer, or publication path for a 4,704-byte (`0x1260`) WC-01 object was located in the analyzed 23.6.0 images (`VERIFIED` negative over the stated scans; `UNKNOWN` outside those scans).
  2. The claimed vtable address `0x7102e3cd90` could not be localized to an image offset in `webkit_wkc` core_3 under the only page-aligned base derived from the claimed call address (`VERIFIED` arithmetic contradiction below; `UNKNOWN` runtime module layout).
  3. The only vtable-slot-`+0x80` call candidate in `webkit_wkc` core_3 whose call address has the required page offset (`0xd00`) is ELF `0x133fd00`, an internal CFI-dispatched virtual call in a rendering/table-paint-related helper. It is not shown to be a serializer call, carries a locally constructed stack argument rather than a browser-controlled or service-name string, and has no demonstrated page/JS/DOM/IPC/network input path (`VERIFIED` instructions; `INFERRED` rendering context; `UNKNOWN` target class).
  4. The service-name-like strings found locally (`ldn:m`, `lp2p:m`, `nifm:s`, `nsd:u`, `sfdnsres`) exist in the 23.6.0 applet main NSOs and feed a service-access wrapper that dispatches through vtable slot **`+0x28`**, not `+0x80` (`VERIFIED`). No path from those strings to slot `+0x80` was found.
  5. No unsafe memory operation (unchecked length/count, integer overflow, OOB, UAF, double-free, type confusion, unchecked cast) is demonstrated at the candidate slot-`+0x80` call site or in the service-name wrapper. The old 23.5.0 XPath conditional-null allocation-failure finding is a separate static claim and is not tied to the new vtable/serializer assertion.

This verdict is consistent with the earlier 23.6.0 WC-01 verdict (`Collected/07_ProjectZero_Git_Repository/reports/wc01-2360-verdict.md`: UNKNOWN for the 23.5.0 XPath sink on 23.6.0). It adds a specific negative result for the new page-to-native/vtable claim.

## WC-01 object and vtable summary

### Claimed facts under test

The task context states, as prior findings:

| Claim | Status in this review |
|---|---|
| WC-01 is a real 4,704-byte (`0x1260`) object | **NOT INDEPENDENTLY VERIFIED** in the local 23.6.0 artifacts |
| WC-01 vtable VA is `0x7102e3cd90` | **UNRESOLVED / NOT LOCALIZED** in the local image mapping |
| Vtable slots `+0x70` through `+0x90` exist | **UNRESOLVED** because the vtable was not localized |
| A real serializer call exists at `0x71009b5d00` through slot `+0x80` | **UNRESOLVED**; the unique matching-page-offset candidate is a CFI virtual call in a rendering/table-paint helper, not shown to be a serializer |
| The original XPath hypothesis is refuted; slot `+0x80`'s XPath-like argument is a service-name-like string | **PARTIAL:** no XPath path to slot `+0x80` was found; however service-name literals locally feed slot `+0x28`, not `+0x80` |

### Local image facts (`VERIFIED`)

**Source image:** `cert_callback_analysis/webkit_wkc_23.6.0.nro`  
- Size: `34,689,024` bytes (`0x2115000`); SHA-256 `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3`.
- NRO header segment sizes: text `0x1aa5000`, rodata `0x499000` at `0x1aa5000`, data `0x1d7000` at `0x1f3e000`, BSS `0x2a000` (header fields `bssStart=0x2115000`, `bssEnd=0x213e938`).
- Address convention used in the prior WC-01 reports and here for code: `ELF VMA = NRO file offset − 0x80`; code is read at file offset `ELF VMA + 0x80`. Raw rodata string offsets are reported as NRO file offsets when quoted.

**Candidate slot-`+0x80` call site:**

- Function entry/region containing the call: `0x133f74c` (AArch64 ELF VMA in core_3).
- At `0x133fcf0`: `ldr x8, [x19, #0x0]` (load vtable from receiver `x19`).
- At `0x133fcf4`: `ldr x8, [x8, #0x80]` (load slot `+0x80`).
- At `0x133fd00`: `bl 0x1060` (enter shared CFI dispatcher with target in `x8`; `x0 = x19`, `x1 = x29 - 0x18`).
- At `0x133fd04`–`0x133fd10`: reload vtable and call slot `+0x68` on the same `x19` (`0x133fd04 ldr x8,[x19]`; `0x133fd0c ldr x8,[x8,#0x68]`; `0x133fd10 bl 0x1060`).
- Dispatcher `0x1060` checks the word at `[x8 - 4]` against `0xe7ffdefe` (`movz/movk` then `cmp`, `b.ne` slow path) and branches to `x8` only after the check.

**Page-offset scan result (`VERIFIED`):**

- A scan of core_3 text for the pattern "load vtable pointer from `[Xn]` into a register, then `ldr Xt,[Xt,#0x80]`, then a branch/call within 12 instructions" found **169** slot-`+0x80` virtual-call sites.
- Of those, exactly **one** call/branch instruction address has low 12 bits `0xd00`: `0x133fd00` (`bl 0x1060`).
- A second apparent match from a looser raw scan, `0xf1bce0`/`0xf1bd00`, was inspected and rejected: it is linked-list/tree traversal reading field `+0x80`, not a vtable slot call (`VERIFIED` instructions at `0xf1bc80`–`0xf1bd90`).

**Address-arithmetic contradiction with the claimed vtable:**

- If the claimed virtual call address `0x71009b5d00` is the call instruction at core_3 ELF `0x133fd00`, the implied page-aligned core_3 base is `0x71009b5d00 − 0x133fd00 = 0x70ff676000`.
- Under that base, claimed vtable VA `0x7102e3cd90` would have core_3 image offset `0x7102e3cd90 − 0x70ff676000 = 0x37c6d90`, which is far outside the core_3 image size `0x2115000` (`VERIFIED` arithmetic).
- Therefore either the vtable is in a different runtime module, the supplied addresses come from different/inconsistent bases, or the address is not a static image pointer. No runtime memory map or module-load log was available to resolve this (`UNKNOWN`). The vtable was not found in the core_3 data/rodata at a matching page offset (`0xd90`) with a verified slot-`+0x80` pointing to a serializer-like function.

**Object-size scan (`VERIFIED` negative):**

- No literal allocation of size `0x1260` was found in `webkit_wkc` core_3, core_0, `oss_wkc`, `peer_wkc`, `cairo_wkc`, `libfont`, or the 23.6.0 applet NSOs.
- In core_3, the ten `0x1260` immediates are at offsets `0x1816ec`, `0x19fe6d0`, `0x1a049fc`, `0x1a0b90c`, `0x1a1155c`, `0x1a176e8`, `0x1a19b58`, `0x1a1bfa0`, `0x1a1deb8`, and `0x1a2d400`; they occur as immediate operands in JSC-style initialization/field-address sequences, not as allocation sizes.
- In the applets, the `0x1260` immediates are offsets used in field address setup (`systemWeb`: `0x3f05a8`, `0x5d476c`, `0x5d5708`; `openWeb`: `0x3f0628`, `0x5d47ec`, `0x5d5788`), not allocation calls.
- This does not prove that no 4,704-byte object exists (it could be allocated by a computed size or a module outside the scan), but it disproves the simple "literal `0x1260` allocation in these images" hypothesis.

## Constructors and publication paths

**WC-01 object (`UNKNOWN`):** no constructor, allocator, factory, deserializer, or registration path for the claimed 4,704-byte object was found. Because the vtable VA and class are unresolved, no ownership/publication conclusion can be attached to WC-01.

**Related local object constructions found while checking the service-name context (`VERIFIED`, not WC-01):**

- In `systemWeb` 23.6.0 applet main, service-name callers use short-lived wrapper objects and a cached service-manager object:
  - `systemWeb` `0x311d00`–`0x311d34`: `movz w1,#0x20`; `bl 0x3143d0` (allocator); after null check, stores vtable-like pointer `0xb5b000 + 0x1b8` at `[x20]` (`0x311d24`–`0x311d2c`) and another pointer at `[x20,#0x10]`. These are `0x20`-byte wrapper objects, not 4,704-byte WC-01.
  - `openWeb` 23.6.0 `0x311d70`–`0x311db4`: the corresponding construction is `movz w1,#0x20` at `0x311d80`, allocator `bl 0x314450` at `0x311d84`, and vtable-like pointer `0xb55000 + 0x1b0` stored at `[x20]` (`0x311da4`–`0x311dac`).
- Generic service access wrapper:
  - `systemWeb` 23.6.0: `0x62a320` calls `0x62a3f0` at `0x62a354` with the service-name string; `0x62a3f0` reads global `[0xc3f7d8]` (`adrp x8,0xc3f000; ldr x0,[x8,#0x7d8]`), null-checks it (`cbz x0,0x62a46c` at `0x62a3fc`), and performs a further check (`ldr x8,[x19,#0x10]; ldr x8,[x8,#0x8]; bl 0x1a0` then `csel x0,x8,xzr`) before returning a pointer or null. Wrapper `0x62a358 cbz x0,0x62a398`; normal path loads vtable slot `+0x28` (`0x62a35c ldr x8,[x0]`; `0x62a36c ldr x3,[x8,#0x28]`) and jumps via `b 0x29c` at `0x62a394`.
  - `openWeb` 23.6.0: `0x62a3a0` calls `0x62a470` at `0x62a3d4`; `0x62a470` reads global `[0xc386d8]` (`adrp x8,0xc38000; ldr x0,[x8,#0x6d8]`) and has the corresponding null/guard check; wrapper `0x62a3d8 cbz x0,0x62a418`; normal path loads slot `+0x28` at `0x62a3ec` and jumps via `b 0x29c` at `0x62a414`.
  - The cached service-manager object's class, size, and constructor were not resolved. Static reference scans found reads from those BSS globals but did not resolve a direct initialization store inside the inspected NSO image; the runtime state and initializer remain `UNKNOWN`.
- **No relation to the claimed 4,704-byte WC-01 object was established for any of these constructions.**

## Complete slot-caller inventory

Because the WC-01 object/vtable was not localized, callers of its slots cannot be attributed with confidence. The required inventory is therefore explicit: every WC-01 slot caller is **UNRESOLVED** except for the single candidate call whose page offset matches the supplied call VA.

| WC-01 vtable slot | Attribution status | Evidence / candidate |
|---|---|---|
| `+0x70` | **UNRESOLVED** | No localized WC-01 vtable; no attributing caller found |
| `+0x78` | **UNRESOLVED** | No localized WC-01 vtable; no attributing caller found |
| `+0x80` | **UNRESOLVED as a WC-01 caller; one candidate** | Candidate ELF `0x133fd00` (`bl 0x1060` after `ldr x8,[x8,#0x80]` at `0x133fcf4`), in function entry `0x133f74c`. This is the only one of 169 core_3 slot-`+0x80` virtual-call sites whose call address has low page bits `0xd00`. It is not proven to be the claimed serializer or the claimed WC-01 vtable. |
| `+0x88` | **UNRESOLVED** | No localized WC-01 vtable; no attributing caller found |
| `+0x90` | **UNRESOLVED** | No localized WC-01 vtable; no attributing caller found |

**Candidate function local virtual calls (`VERIFIED`):**

- `0x133f850`: `ldr x8,[x8,#0x30]`; `0x133f854 bl 0x1060` (slot `+0x30` on receiver `x19`, loaded via `0x133f848 ldr x8,[x19]`).
- `0x133fd00`: slot `+0x80` call as listed above.
- `0x133fd10`: slot `+0x68` call on the same receiver.
- Callers of function `0x133f74c`: `0x132a7dc`, `0x133f564`, `0x13a47fc` (`VERIFIED` BL scan). These all reside in the same core_3 image and are internal callers; no external trigger reaches them through the inspected paths.

## External-trigger trace

### Candidate slot-`+0x80` call

- **Nearest external trigger:** not established. The candidate call is reached from internal callers `0x132a7dc`, `0x133f564`, `0x13a47fc` inside core_3. Its caller/machine code operates on a locally constructed stack object (`x1 = x29 − 0x18`) and a receiver pointer `x19`; no JavaScript/DOM/XPath binding, IPC command, file parser, or network string source was traced to `x19` or to the call target (`VERIFIED` local instructions; `UNKNOWN` full call graph).
- **Page reachability:** not demonstrated. The surrounding code is rendering/table-paint-related (type-name metadata in the same function region includes `RenderReplaced::paint` and `RenderTableSection`; `INFERRED` rendering context). Even if a page controls layout/render input, no path was shown from a page-controlled value to the virtual call's object identity, vtable, target, or argument.
- **Caveat:** `0x71009b5d00` might not be this call instruction if the supplied address refers to a target function or a different module/base. No other vtable slot-`+0x80` call at page offset `0xd00` exists in the inspected 23.6.0 NROs/applets; no runtime map was available (`UNKNOWN`).

### Service-name path

The only local "service-name-like" strings are in the 23.6.0 applet NSOs (`VERIFIED`):

| Artifact | String | File offset (NSO image offset) |
|---|---|---:|
| `systemWeb` main | `ldn:m` | `0x99e564` |
| `systemWeb` main | `lp2p:m` | `0x99fad1` |
| `systemWeb` main | `nifm:s` | `0x9d7cbb` |
| `systemWeb` main | `nsd:u` | `0x9d95dc` |
| `systemWeb` main | `sfdnsres` | `0x9dc950` |
| `openWeb` main | `ldn:m` | `0x998d68` |
| `openWeb` main | `lp2p:m` | `0x99a2d5` |
| `openWeb` main | `nifm:s` | `0x9d24bb` |
| `openWeb` main | `nsd:u` | `0x9d3ddc` |
| `openWeb` main | `sfdnsres` | `0x9d7150` |

- `systemWeb` reference example (`VERIFIED`): literal `ldn:m` referenced at `0x311cd8`; `x0 = &out`, `x1 = &"ldn:m"`, `bl 0x62a320` at `0x311ce0`.
- `openWeb` reference example (`VERIFIED`): literal `ldn:m` referenced at `0x311d58`; `bl 0x62a3a0` at `0x311d60`.
- The wrapper loads slot `+0x28` from the returned object's vtable (`systemWeb` `0x62a36c`; `openWeb` `0x62a3ec`) and jumps via the applet dispatcher `0x29c` (`systemWeb` `0x62a394`; `openWeb` `0x62a414`).
- These strings do **not** reach a slot-`+0x80` call in the inspected code. The service path is an applet-side static service lookup path; it is not evidence of a page-reachable WC-01 trigger.

## Receiver ownership and lifetime

**WC-01 receiver:** `UNKNOWN`.

- The claimed 4,704-byte receiver's allocation/constructor is not located; therefore its owner, reference count, destruction path, and possible stale-reference/UAF condition cannot be proven or refuted.
- For the candidate call at `0x133fd00`, `x19` is a non-owning argument/register value flowing from the rendering callers; no ownership transfer, retain/release, or free was observed at this call site. The subsequent slot-`+0x68` call at `0x133fd10` reuses the same `x19` without an observable intervening free in the straight-line path; this is consistent with an ordinary synchronous virtual method sequence but does not establish lifetime safety (`VERIFIED` straight-line code; `UNKNOWN` callers/callee lifetimes).
- The CFI dispatcher check (`0xe7ffdefe` at `[target - 4]`) is a compiler control-flow-integrity check for indirect branch targets, not a memory-safety or ownership proof.

**Service-manager receiver (`VERIFIED` access pattern, not WC-01):**

- `systemWeb` `0x62a3f0` and `openWeb` `0x62a470` fetch an object pointer from BSS globals `[0xc3f7d8]` / `[0xc386d8]`, returning null on failure after a guard/check sequence.
- The wrapper `systemWeb` `0x62a358` / `openWeb` `0x62a3d8` checks `cbz x0` and falls to an error path if null; the normal path uses the pointer without a visible retain/free around the dispatch.
- No proof of object lifetime, type confusion, UAF, or ownership transfer was found in the wrapper. The global's initializer is not visible in the inspected static image (`UNKNOWN`).

## Browser-controlled data trace

- **JavaScript/DOM/XPath → WC-01 slot `+0x80`:** no chain found. No XPath or JS binding metadata was traced to the candidate core_3 call. The old XPath conditional-null finding is separate and not shown to reach this virtual call (`INFERRED` negative from inspected paths; `NOT TESTED` on console).
- **Network/IPC → WC-01:** no chain found. Service-name strings in the applet are static literals used as arguments to the applet service-access wrapper, not browser-controlled data (`VERIFIED` static literal references; `UNKNOWN` runtime requests).
- **Page-controlled strings/lengths/counts/node types:** none shown to reach the candidate slot-`+0x80` argument or receiver. At `0x133fd00`, `x1` is computed locally as `x29 − 0x18` in the same function; no copy from a network string, DOM node, or service literal into that slot was demonstrated.
- **Candidate receiver `x19`:** its provenance from rendering callers is not traced to any page content. No attacker-controlled object identity, vtable replacement, or corruption was shown.

## Memory-safety analysis

- **Candidate slot-`+0x80` call (`VERIFIED` local instructions; `UNKNOWN` callee):** an indirect virtual call through a CFI-checked dispatcher with `x0 = receiver`, `x1 = stack-local object`. No unchecked length/count, integer overflow, unchecked pointer cast, out-of-bounds access, double-free, or stale-free operation is visible at the call site itself. The callee target was not resolved, so its internal safety remains `UNKNOWN`; no unsafe operation is claimed.
- **Slot `+0x30`, `+0x68`, `+0x70`, `+0x78`, `+0x88`, `+0x90` callees:** not identified for WC-01; no vulnerability conclusion can be drawn. For the candidate receiver, `+0x30` and `+0x68` are also CFI-dispatched and no local unsafe operation is shown.
- **Service-name wrapper (`VERIFIED` wrapper code; callee `UNKNOWN`):** null-checked getter followed by vtable slot `+0x28` dispatch with output pointer and static string. No unchecked copy or memory corruption is shown at wrapper level; the callee's memory behavior is `UNKNOWN`.
- **Old XPath conditional-null pattern (`UNKNOWN` for 23.6.0):** the earlier 23.5.0 report described an allocation-null result passed to an initializer after a no-memory helper call. That is a distinct sink; it was not revalidated on the 23.6.0 core_3 image in this task and no runtime fault was tested. It does not establish a consequence for the claimed WC-01 vtable/serializer object.
- **Consequence:** no crash, exploit, control-flow primitive, or jailbreak is demonstrated.

## Complete exploitability chain or exact broken link

| Required link | Result |
|---|---|
| 1. Attacker-controlled input (page/JS/DOM/XPath/IPC/network) | **BROKEN / NOT DEMONSTRATED** — no browser-controlled source traced |
| 2. WC-01 object constructor/publication | **BROKEN / UNKNOWN** — no 4,704-byte allocation/constructor found; object identity unresolved |
| 3. Receiver ownership/lifetime proven | **BROKEN / UNKNOWN** — no ownership or lifetime proof for WC-01; candidate call receiver provenance untraced |
| 4. Reachable WC-01 vtable slot (`+0x70`…`+0x90`) with attacker-relevant data | **BROKEN / UNKNOWN** — vtable `0x7102e3cd90` not localized; unique page-offset candidate `0x133fd00` is an internal rendering virtual call, not proven WC-01 serializer; service strings go to `+0x28`, not `+0x80` |
| 5. Reachable unsafe memory operation | **BROKEN / NOT DEMONSTRATED** — no unsafe operation shown at candidate; callee unresolved |
| 6. Memory-safety consequence (crash/UAF/OOB/control flow/privilege) | **BROKEN / NOT DEMONSTRATED** — no runtime test and no static consequence chain |

**Conclusion:** there is no complete exploitability chain. The exact missing link is at step 1–2: no page/JS/DOM/IPC input reaches a verified WC-01 receiver or its `+0x80` serializer call, and the claimed object/vtable cannot be tied to the local image mapping. WC-01 should be formally marked **not page-reachable / not presently exploitable** on present evidence, with object identity retained as `UNKNOWN` rather than asserted.

## Corrections to earlier reports

1. **Old XPath framing:** earlier WC-01 reports (`analysis/TASK2_4_FINAL_WC01_SECURITY_ASSESSMENT.md`, `C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md`, and `Collected/07_ProjectZero_Git_Repository/reports/2026-12-16-wc01-*`) addressed a 23.5.0-labeled XPath/serializer conditional allocation-failure pattern. The later 23.6.0 verdict (`wc01-2360-verdict.md`) correctly marked that sink **UNKNOWN** on 23.6.0. This review does not revive the XPath hypothesis and does not claim a page trigger for it.
2. **New vtable/serializer assertion:** the context claim that WC-01 is a verified 4,704-byte object with vtable `0x7102e3cd90` and a real serializer call at `0x71009b5d00` is **not independently reproducible** from the local 23.6.0 images. The only core_3 slot-`+0x80` candidate at page offset `0xd00` is a rendering/table-paint helper call, not a demonstrated serializer, and the vtable VA lies outside the core_3 image under the matching base. This claim must be corrected to **UNRESOLVED/UNVERIFIED**, not repeated as established fact.
3. **"Service-name-like argument" correction:** local 23.6.0 applet analysis shows service-name literals (`ldn:m`, `lp2p:m`, `nifm:s`, `nsd:u`, `sfdnsres`) passed to a generic service-access wrapper that dispatches slot **`+0x28`**. They are not shown to be arguments to slot `+0x80`. If an earlier report assigned a service-name string to slot `+0x80`, that slot attribution is unsupported and should be corrected.
4. **S2 service-map provenance:** the S2 report (`Collected/02_Research_Reports/reports december/S2_Research_Package/S2_IPC_Service_Map.md`, SHA-256 `8a71cab4d4a36651fde77ba91452e503deb987262dd490c2d8462d2e89824f17`) documented 23.0.0/23.5.0 applet service ACL/static paths and explicitly recorded runtime limits. Our 23.6.0 observations confirm the same kind of static service-wrapper path at shifted addresses (`systemWeb` wrapper `0x62a320`, `openWeb` wrapper `0x62a3a0`), not a WC-01 trigger and not proof of successful service acquisition or execution.
5. **Prior 23.5.0 hash:** `wc01-2360-verdict.md` quotes the 23.5.0 core_3 `webkit_wkc` decoded SHA-256 as `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892`; that is a quoted repository value, not a hash re-derived here. The 23.6.0 decoded image analyzed here is `40cd225a...` and is a different artifact.

## Remaining unknowns

- Exact class identity, allocation size provenance, constructor/factory, and publication path of the claimed 4,704-byte WC-01 object.
- Runtime module load bases / memory map that would place vtable `0x7102e3cd90` and call `0x71009b5d00` in a coherent relation; static page-aligned arithmetic does not fit them in the same core_3 module.
- Exact callee target of slot `+0x80` at the candidate call and its memory-safety behavior.
- All WC-01 slot callers for `+0x70`, `+0x78`, `+0x88`, `+0x90`, and any `+0x80` callers other than the unresolved candidate.
- Receiver ownership/refcount/destruction evidence for any real WC-01 object; stale-reference or type-confusion possibility.
- Whether any page/JS/DOM/XPath/IPC/network input can influence the candidate receiver, its vtable, or the slot-`+0x80` argument.
- Whether the old 23.5.0 XPath conditional-null pattern survives in 23.6.0; no byte-level re-audit of all 14 old sites was performed here.
- Runtime behavior, CFI enforcement outcome, crash handling, and service-manager object initialization/state; `NOT TESTED`.

## Evidence and provenance

### Files and hashes

| Artifact | Size | SHA-256 | Use |
|---|---:|---|---|
| `cert_callback_analysis/webkit_wkc_23.6.0.nro` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | Primary 23.6.0 core_3 image; candidate slot-`+0x80` code and scans |
| `cert_callback_analysis/webkit_wkc_core0_23.6.0.nro` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | 23.6.0 core_0 comparison; no slot-`+0x80` page-`0xd00` candidate |
| `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | Compressed source for core_3 decoded image |
| `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4` | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` | Compressed source for core_0 decoded image |
| `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | 23.6.0 systemWeb NSO; service strings and wrapper |
| `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | 23.6.0 openWeb NSO; service strings and wrapper |
| `Collected/02_Research_Reports/reports december/S2_Research_Package/S2_IPC_Service_Map.md` | 6,903 | `8a71cab4d4a36651fde77ba91452e503deb987262dd490c2d8462d2e89824f17` | Prior service-name context report (23.0.0/23.5.0) |
| `Collected/07_ProjectZero_Git_Repository/reports/wc01-2360-verdict.md` | — | not re-hashed in this run | Prior 23.6.0 WC-01 XPath verdict (quoted) |

### Method and tooling

- Parsed NRO/NSO segments with workspace tools `cert_callback_analysis/nro_tools.mjs`, `nso_tools.mjs`, `arm64.mjs`, and `lz4.mjs` (Bun 1.4.2).
- Decompressed 23.6.0 core_0 and the other 23.6.0 NROs into `cert_callback_analysis/` for comparison (local derived files; original compressed files unmodified).
- Slot-`+0x80` scan: decoded every text instruction; accepted a site when an `LDR Xt,[Xrn,#0x80]` was preceded within 8 instructions by a load of the same base register from memory (vtable load) and followed within 12 instructions by a `BL`/`B`/`BR`/`BLR`; recorded 169 core_3 sites; checked low 12 bits of the control-transfer instruction address against `0xd00`.
- The service-name call sites were found by resolving `ADRP`/`ADD` references to the literal string offsets in the applet NSO images and inspecting the surrounding instructions.
- Unresolved limitations: decoder covers a subset of AArch64 instructions (some SIMD/other instructions appear as raw hex); symbol table for 23.6.0 decrypted NSOs is limited; no runtime memory map; no console execution.

### Evidence-index notes

- Old XPath report set: `analysis/TASK2_3_WC01_ROOT_CAUSE_REPORT.md`, `analysis/TASK2_4_FINAL_WC01_SECURITY_ASSESSMENT.md`, `analysis/C3_WC01_XPATH_ALLOCATION_FAILURE_REPORT.md`, `analysis/TASK2_4_FINAL_WC01_FUNCTION_VALIDATION.tsv`, `Collected/07_ProjectZero_Git_Repository/reports/wc01-2360-verdict.md`.
- Service-name prior report: `Collected/02_Research_Reports/reports december/S2_Research_Package/S2_IPC_Service_Map.md` and its JSON companion files (not modified).
- This review created `PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md`; no firmware image, prior report, or decoded artifact was modified.

## Self-review

Checklist against the original Phase 6 Task 1 prompt:

| Requirement | Status | Evidence / gap |
|---|---|---|
| Verdict at top | **DONE** | Verdict section states page-to-native chain refuted/not established; downgrade recommendation |
| WC-01 object and vtable summary | **DONE (with unresolved facts marked)** | Section 1 records claimed vs locally verified facts, arithmetic contradiction, candidate call; object/vtable identity marked UNRESOLVED |
| Constructors and publication paths | **DONE (negative/partial)** | No WC-01 constructor/allocator found; service wrapper/short-lived applet wrappers documented; WC-01 paths marked UNKNOWN |
| Complete slot-caller inventory (`+0x70`…`+0x90`) | **DONE (unresolved explicitly marked)** | Table marks all slots unresolved; candidate `+0x80` call at `0x133fd00` listed with 169-site scan and unique page-`0xd00` result |
| External-trigger trace for each caller | **PARTIAL** | Candidate and service paths traced to internal/applet callers; no page/JS/IPC/network trigger established; unresolved items listed as UNKNOWN |
| Receiver ownership and lifetime | **DONE (UNKNOWN where unresolved)** | No ownership proof for WC-01; candidate non-owning `x19`; service getter null-check and BSS global documented |
| Browser-controlled data trace | **DONE (negative)** | No page-controlled string, count, node type, or identity traced to slot-`+0x80` or receiver; service literals are static |
| Memory-safety analysis of every slot/callee | **PARTIAL / UNKNOWN** | Candidate slot-`+0x80` site has no local unsafe op; callee and other WC-01 slots not resolved; old XPath sink not revalidated on 23.6.0 |
| Distinguish native internal API from page-exposed API | **DONE** | Candidate is internal core_3 rendering virtual call; service wrapper is applet static path; no page exposure claim |
| Reconcile/correct prior WC-01 reports | **DONE** | Corrections section addresses old XPath reports, new unverified vtable/serializer claim, service slot `+0x28` correction, provenance |
| Exact broken link / closure recommendation | **DONE** | Exploitability table marks each link and identifies input→object publication as missing; recommends closing/downgrading |
| No repeat of refuted XPath claim | **DONE** | XPath hypothesis not asserted; explicitly separated from new claim |
| Static first / no untrusted payload / no runtime fault injection | **DONE** | Only static local parsing/disassembly; no runtime test |
| Distinguish VERIFIED / INFERRED / NOT TESTED / UNKNOWN | **DONE** | Labels used throughout and in tables |
| Exact functions, addresses, offsets, evidence files, hashes/provenance | **DONE** | Candidate addresses/instructions, segment sizes, file hashes, NSO offsets, tool names included |
| Verify every address/hash/count/instruction against analyzed files | **DONE for included claims** | Hashes recomputed in-session for local files; candidate instructions read directly from decoded bytes; old quoted 23.5.0 hash explicitly marked quoted, not re-derived |
| Fix wrong/missing items that can still be fixed | **PARTIAL** | Fixed service slot attribution and vtable/base inconsistency; exact WC-01 class/vtable target and callee remain unresolvable without runtime map/source; listed openly as UNKNOWN |
| No defect/bug/jailbreak claim without proof | **DONE** | No vulnerability, crash, exploit, or jailbreak claimed; consequence explicitly absent |

**Self-review result:** the report satisfies the required structure and acceptance criteria to the extent the local static artifacts allow. The main unresolved items are the identity of the claimed 4,704-byte object and the runtime mapping of vtable `0x7102e3cd90`; both are stated as UNKNOWN and are the basis for not claiming reachability or exploitability.
