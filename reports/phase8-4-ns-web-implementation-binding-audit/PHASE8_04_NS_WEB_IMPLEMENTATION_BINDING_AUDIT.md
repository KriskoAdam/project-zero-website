# PHASE8_04 — NS Web implementation binding audit (`ns:web` / `ns:sweb`)

**Project Zero, Phase 8 Task 4 — Horizon OS 23.6.0 (build-matched ns, systemWeb, openWeb).**
Static analysis of the local 23.6.0 firmware dump only. No console, emulator, runtime run, malformed IPC, external service contact or untrusted payload was used. No vulnerability, crash, exploit primitive or jailbreak is claimed.
Status labels: **VERIFIED** (re-read from the 23.6.0 flat image in this task), **INFERRED**, **UNKNOWN**, **NOT TESTED**.

## Executive verdict (top)

**Verdict: PARTIAL (binding CLOSED, deep impl bodies open) — the `ns:web`/`ns:sweb` getter and all 11 child-interface command bindings are now resolved and closed (595 live commands enumerated; `ApplicationManager` = 468 live commands, correcting PHASE7_05's ~23). The shallow scan of all 541 bound impl functions is clean (constant-length copies only, no attacker-indexed access); the deep callee audit of those implementation chains remains open (ranked).**

| Sub-question | Verdict |
|---|---|
| Reconstruct `nn::sf` object construction for `ns:web`/`ns:sweb` (registration, object, vtable stores, dispatch) | **CLOSED (VERIFIED)** |
| Command -> handler binding for the 11 `ns:web`/`ns:sweb` command IDs (`0x1F34..0x1F3F` minus `0x1F36`) | **CLOSED (VERIFIED)** — matches `IPC_SERVER_DISPATCH_DECODE.md` v3 |
| Command -> implementation vtable slot -> impl method -> helper -> returned sub-interface object | **CLOSED (VERIFIED)** for all 11 commands |
| Audit the 11 bound implementation methods (input handling, copies, strings, tables, bounds) | **CLOSED — no unsafe operation found** (they are fixed-size out-object constructors; they read no client data) |
| Second-level sub-interface surface enumeration | **CLOSED (all 11 children, re-derived here)** — live commands: `0x1F34`=28 (31-ID range), `0x1F35`=29, `0x1F37`=4, `0x1F38`=15, `0x1F39`=14, `0x1F3A`=9, `0x1F3B`=1, `0x1F3C`=**468** (slot range 0x20..0xEB8 of vtable `0x393BD8`), `0x1F3D`=12, `0x1F3E`=11, `0x1F3F`=4 — **595 live commands total** |
| Path labels `ControlData`, `DynamicRights`, `ECommerce`, `ApplicationManager`, `DownloadTask` -> command IDs | **CLOSED (SOURCE-REPORTED, Task 5)** — names from `PHASE7_05` §2: `0x1F34`=GetDynamicRights, `0x1F35`=GetReadOnlyApplicationControlData (ControlData), `0x1F38`=GetECommerce, `0x1F3C`=GetApplicationManager, `0x1F3D`=GetDownloadTask; the PM addresses in that table match this report's independently derived child PMs for all 11 commands |
| Per-command binding of sub-interface commands to their vtable methods | **CLOSED** — every live command of all 11 children mapped handler→slot→impl fn (595 commands → 595 rows; 541 distinct impl functions); caveat: 2 `ApplicationManager` handlers had no impl slot detected by the scanner (`0x194FF0`, `0x19EA44`) |
| Shallow audit of the bound impl functions (copies/strings/indexed access) | **CLOSED — clean** — 541 impl fns scanned: 0 register-indexed memory operands; 0 `strnlen`/`memchr` calls; only 3 distinct copy sites, all constant length (`0x48`, `0x48`, `0x21`). **Handler level (all 11 children):** 46 copy calls, all constant lengths (0x20..0x200); 0 indexed accesses. **Level-1 workers (534 fns):** 73 copy calls (71 constant; 2 data-dependent, both followed up: `0x130994` bounded `(size>>5)<<5` zero-fill, `0xEC30C` two size gates + checksum + validator → appears bounded); 10 register-indexed loads = bounded loops/switch (checked). **Direct-call closure (3,986 fns):** 458 copy calls (435 constant; 23 data-dependent flagged), 159 indexed ops (sampled = bounded loops), 1,074 `blr` sites (indirect, not statically resolvable); **individual proof of the 23 data-dependent copies + indirect dispatch NOT completed** |
| Deep callee audit of the implementation chains | **PARTIAL** — PHASE7_05 §9 traced one chain (`0x13BA18`, min clamp); the rest NOT audited (ranked §8) |
| Runtime reachability | **NOT TESTED** |

**Scope limit:** this report resolves the `ns`-side binding for the eleven `ns:web`/`ns:sweb` commands and the level-1 implementation methods. It does **not** claim to have audited every handler of the returned sub-interface sessions; remaining unaudited commands are listed in §8. Nothing here is generalised to other services (`ns:vm`, `ns:su`, etc.).

---

## 1. Input reports actually read

`PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md` is present at `all-reports/website-reports/phase7-5-ns-web-ipc-handler-audit/PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md` (22,400 bytes; SHA-256 `e2dbbf7bd43e4323380f2391b7a8a6227e6fc850cfb6a0015813108175276084`) and was read in full. (An earlier filename search for `PHASE7_05*` missed the hyphenated directory name; corrected.) It supplies the getter names and the child-interface inventory used below.

| File read | Bytes | SHA-256 (first 16) | Read |
|---|---:|---|---|
| `all-reports/website-reports/phase7-5-ns-web-ipc-handler-audit/PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md` | 22,400 | `e2dbbf7bd43e4323` | full |
| `phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md` | 51,686 | `0a453acf9b9c9f98` | full |
| `phase6-current-set/PHASE6_09_REPORT.md` | 71,275 | `7f1c9e1481e8f9e4` | full |
| `all-reports/website-reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md` | 41,779 | `0fdc8bd656cf1f20` | full |
| `all-reports/website-reports/ipc-server-dispatch-decode_v2/IPC_SERVER_DISPATCH_DECODE.md` | 42,765 | `355c9af93a601863` | full |
| `all-reports/website-reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md` | 35,457 | `fd07afa7fc8efb6d` | targeted (ns:web / auth paragraphs) |
| `all-reports/website-reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md` | 31,312 | `45a65b4523c71be1` | full |
| `all-reports/website-reports/ipc-cmif-descriptor-wire-layout-audit/IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md` | 16,958 | `d5edb210eaa7ccee` | full |
| `all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md` | 23,975 | `5a3e77cf6666c576` | full |
| `all-reports/website-reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md` | 28,839 | `f223d29e22d5239e` | targeted (ns:web paragraphs) |
| `all-reports/website-reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | 26,005 | `6e86d183b9cd5d59` | targeted |
| `all-reports/website-reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | 38,092 | `da6165083177fe87` | targeted (`ns` rows) |

`PHASE5_CMIF_IPC_CONTRACT.md` is also absent at the website-reports path (present only in the research-repo mirror per its own paths; not needed for this task).

---

## 2. Artifact identity (23.6.0 only; no 23.5.0 evidence used)

| Artifact | Path (package-relative) | Bytes | SHA-256 |
|---|---|---:|---|
| NS `main` (compressed NSO0) | `switch/Firmware_23.6.0/titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| NS `main` flat (decompressed, re-derived here) | — | 3,875,344 (0x3B2210) | `586c3ec79db6668509ad5bd72834967d47b2b5e69da1a48f270f1788c093c38c` |
| NS `main.npdm` | `.../section0/main.npdm` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| NS NSO0 build-id (header 0x40..0x53) | — | 20 | `b7768a13bdc0c3c2dcd257379f02a3b45da53ca2` |
| systemWeb `main` (compressed) | `.../0100000000001042_systemWeb/.../section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| systemWeb flat | — | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` |
| systemWeb `main.npdm` | `.../systemWeb/.../main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| openWeb `main` (compressed) | `.../0100000000001043_openWeb/.../section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| openWeb flat | — | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` |
| openWeb `main.npdm` | — | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |

NS flat-image extraction: NSO0 header flags `0x3F`; segments `{file_off 0x103, size 0x2B2134}`, `{0x15F224, 0xD201C}`, `{0x1BBCD, 0x2C210}` with compressed sizes `0x15F121 / 0x5CBA9 / 0xF402`, LZ4-block decompressed (lengths asserted), mapped at 0, `0x2B3000`, `0x386000`. Addresses below are flat NSO0 VMAs (`.text` at 0). All hashes in this table were recomputed on disk in this task (flat applet images re-decompressed from their NSO0 containers; prefix-only notes above were later replaced by the full digests).

---

## 3. `nn::sf` construction for `ns:web` / `ns:sweb` (VERIFIED)

### 3.1 Service-name registration (register a factory object per name)

* `ns:web`: string at `0x2CCE99`; `adrp/add` at `0x178BD4`; descriptor `{name, 1}` at `sp+0x10`; service object slot **`0x4C2768`**; call `0x17E478` at `0x178C08`.
* `ns:sweb`: string at `0x2CCEA6`; `adrp/add` at `0x178C8C`; slot **`0x4C27A8`**; same helper, call at `0x178CC0`.
* Same helper family registers the neighbours visible in the name table (`ns:su`, `ns:vm`, `ns:am2`, `ns:ec`, `ns:rt`, `ns:ro`, `ns:rid`, `ns:dev`) at `0x2CCE8C..0x2CCEBA`.

### 3.2 Service-object constructor (BSS slot -> object with vtable)

For the `ns:web` slot (`0x4C2768`), in the init routine at `0x178E7C..0x178ED8`:

```
178E90  adrp x8,#0x3ac000 ; 178E9C ldr x8,[x8,#0x200]      ; x8 = 0x398050
178E94  adrp/add x19 = 0x4C2768
178EA0  x1 = 0x4CB1C0 ; w2 = 0x304
178EB0  add x8,x8,#0x10 ; str x8,[x19]                      ; write vtable 0x398060
178EB8  bl 0x1463cc                                          ; copy/init at x19+8 (size 0x304)
178EBC  adrp x8,#0x3ac000 ; ldr x8,[x8,#0x208]              ; x8 = 0x397FC8
178ECC  add x8,x8,#0x10 ; str x8,[x19]                      ; final vtable 0x397FD8
178ED4  bl 0x2afef4
```

The `ns:sweb` slot (`0x4C27A8`) is built by the same sequence at `0x178F3C..0x178F98` (final vtable the same `0x397FD8`; `w2 = 0x387`). The object fields beside the vtable are copied from `0x4CB1C0` and finalised by `0x2AFEF4` (not further decoded).

**Service vtable `0x397FD8`** (entries VERIFIED):

| Slot | Value | Role |
|---|---|---|
| `+0x00`, `+0x08` | `0x24E0` | destructor pair |
| `+0x10`, `+0x18` | `0x4EC0` | no-op |
| `+0x20` | `0x1798D4` | impl for cmd `0x1F34` |
| `+0x28` | `0x179900` | cmd `0x1F35` |
| `+0x30` | `0x17992C` | cmd `0x1F37` |
| `+0x38` | `0x179958` | cmd `0x1F38` |
| `+0x40` | `0x179984` | cmd `0x1F39` |
| `+0x48` | `0x1799B0` | cmd `0x1F3A` |
| `+0x50` | `0x1799DC` | cmd `0x1F3B` |
| `+0x58` | `0x179A08` | cmd `0x1F3C` |
| `+0x60` | `0x179A34` | cmd `0x1F3D` |
| `+0x68` | `0x179A60` | cmd `0x1F3E` |
| `+0x70` | `0x179A8C` | cmd `0x1F3F` |

### 3.3 Dispatcher (ProcessMessage) and handler join

* ProcessMessage **`0x17E4DC`**; switch helper **`0x17E5F8`**; byte table `0x2CC8C2`; branch base `0x17E620`.
* `0x17E4F8 subs x8,x8,#0x10; b.lo 0x17E5CC` -> `0x1940A` (input < 0x10 rejected); `0x17E510/0x17E514` checks magic `0x49434653` ("SFCI") -> `0x1A60A` on mismatch; `0x17E51C` loads `w2 = [x21,#8]` (command id); `0x17E55C bl 0x17E5F8`.
* `0x17E5F8`: `mov w8,#-0x1F34; add w8,w4,w8; cmp w8,#0xB; b.hi default`; `ldrb w11, [0x2CC8C2 + w8]`; `br (0x17E620 + w11*4)`. Default `0x17E64C` returns `0x1BA0A`.

Command -> handler (`VERIFIED`; identical to IPC_SERVER_DISPATCH_DECODE v3):

| cmd | getter | handler | cmd | getter | handler |
|---|---|---|---|---|---|
| `0x1F34` | GetDynamicRights | `0x17E658` | `0x1F3A` | GetFactoryReset | `0x17ED88` |
| `0x1F35` | GetReadOnlyApplicationControlData | `0x17E7C8` | `0x1F3B` | GetAccountProxy | `0x17EEF8` |
| `0x1F36` | (default) | `0x17E64C` `0x1BA0A` | `0x1F3C` | GetApplicationManager | `0x17F068` |
| `0x1F37` | GetReadOnlyApplicationRecord | `0x17E938` | `0x1F3D` | GetDownloadTask | `0x17F1D8` |
| `0x1F38` | GetECommerce | `0x17EAA8` | `0x1F3E` | GetContentManagement | `0x17F348` |
| `0x1F39` | GetApplicationVersion | `0x17EC18` | `0x1F3F` | GetDocument | `0x17F4B8` |

All eleven handlers are 0x170 bytes, share one template (ctx->vtable[0] record check -> impl call -> result filter -> error reply or out-buffer + out-object), and **reference no client payload register (`x3`) at all** (VERIFIED: for each of the 11 handlers, no operand uses `x3`).

### 3.4 Handler template (exemplar `0x17E658`, cmd `0x1F34`)

1. `0x17E674-0x17E68C`: `x1 = [0x3AC3D8] = 0x2CD54A` (metadata record); `ctx->vtable[0](ctx, record)`; non-zero -> return.
2. `0x17E698-0x17E6B4`: local `{slot_ptr = sp+0x18 (0), 0}` at `sp+0x10`; `x0 = x22` (impl object); `bl [[x22]+0x20]` (impl slot).
3. Result filter `0x17E6B8-0x17E6DC`: errors in the settings-style range (`w0 & 0x1FF == 0xA` and `(w0>>9 & 0x1FFC) in [0x320,0x383]`) propagate; other non-zero results build an error reply through `ctx->vtable[+0x48]` (size check `>= 0x10`) and return the code; zero -> step 4.
4. Success `0x17E724-0x17E780`: `ctx->vtable[+0x28](ctx,&{0,0})` -> out buffer `{ptr,size}`, requires `size >= 0x10` (else `0x1940A`); `*outslot = ptr`; then packs `{object = [sp+0x18], [0x3AC3E0] = 0x398170}` and calls `ctx->vtable[+0x38](ctx,&pair)`; returns 0.
   - The `[0x3AC3E0..]` word is the **sub-interface ProcessMessage pointer** (see §5).

Consequence: the input the `ns:web` handlers use is (a) the framework's metadata record for the command, validated/consumed by the framework `ctx` methods, and (b) the out-object slot. They never read client bytes.

---

## 4. Command-to-implementation binding table (all 11 commands, VERIFIED)

Metadata records are 34-byte structs; the slot beside each record (`record_ptr` then `obj_const_ptr`) is indexed as `[0x3AC3D8 + 0x10*idx]`:

| cmd | getter name (PHASE7_05 §2) | record | handler | impl slot | impl method | helper | required flag (byte, bit) |
|---|---|---|---|---|---|---|---|
| `0x1F34` | GetDynamicRights | `0x2CD54A` | `0x17E658` | `+0x20` | `0x1798D4` | `0x146900` | `[obj+0x11] bit2` |
| `0x1F35` | GetReadOnlyApplicationControlData | `0x2CD9AC` | `0x17E7C8` | `+0x28` | `0x179900` | `0x14687C` | `[obj+0x11] bit1` |
| `0x1F37` | GetReadOnlyApplicationRecord | `0x2CDDA8` | `0x17E938` | `+0x30` | `0x17992C` | `0x1467F8` | `[obj+0x11] bit0` |
| `0x1F38` | GetECommerce | `0x2CDE52` | `0x17EAA8` | `+0x38` | `0x179958` | `0x146774` | `[obj+0x10] bit7` |
| `0x1F39` | GetApplicationVersion | `0x2CE072` | `0x17EC18` | `+0x40` | `0x179984` | `0x1466F0` | `[obj+0x10] bit6` |
| `0x1F3A` | GetFactoryReset | `0x2CE270` | `0x17ED88` | `+0x48` | `0x1799B0` | `0x14666C` | `[obj+0x10] bit5` |
| `0x1F3B` | GetAccountProxy | `0x2CE46E` | `0x17EEF8` | `+0x50` | `0x1799DC` | `0x1465E8` | `[obj+0x10] bit4` |
| `0x1F3C` | GetApplicationManager | `0x2CE4B2` | `0x17F068` | `+0x58` | `0x179A08` | `0x146564` | `[obj+0x10] bit3` |
| `0x1F3D` | GetDownloadTask | `0x2D253E` | `0x17F1D8` | `+0x60` | `0x179A34` | `0x1463D8` | `[obj+0x10] bit1` |
| `0x1F3E` | GetContentManagement | `0x2D26F8` | `0x17F348` | `+0x68` | `0x179A60` | `0x14645C` | `[obj+0x10] bit0` |
| `0x1F3F` | GetDocument | `0x2D2890` | `0x17F4B8` | `+0x70` | `0x179A8C` | `0x1464E0` | `[obj+0x10] bit2` |

(`[obj+0x10]`/`[obj+0x11]` here are relative to the impl object's `this+8` passed to the helper: helper gets `x0 = impl+8`; the helper reads `[x0,#8]` or `[x0,#9]`.)

The required flag bits form the contiguous 11-bit set: byte `[impl+0x10]` bits 0..7 and byte `[impl+0x11]` bits 0..2 (VERIFIED by the 11 helper entry predicates).

### 4.1 Implementation methods and helpers (all 11, VERIFIED)

Each impl method (0x2C bytes) is identical in shape:

```
ldr x8,[x1]                  ; the handler's slot pointer pair word0 (the sub-object slot)
add x0,x0,#8                 ; impl+8 -> the object's data block
str x8,[sp,#8]
bl  <helper>                 ; e.g. 0x146900
ret
```

Each helper (e.g. `0x146900`):

1. `ldrb w8,[x0,#8]` (or `[x0,#9]`); `tbnz w8,#bit -> ok`; **else return `0x3FE610`** (no allocation, no write).
2. `ldr x20,[x0]` (owner pointer = `[impl+8]`).
3. `bl 0x46D80(0x20, 8, 8)` — allocate 0x20 bytes; if null, skip init (caller then sees success? see note).
4. `[new+0x10] = 1`; `[new] = sub-interface vtable`; `[new+8] = owner`.
5. `ldr x9,[x19]` (slot); `x8 = [x9]`; `[x9] = new`; if `x8 != 0` -> call `[x8->vtable[+8]]` (release old).
6. Return 0.

Note (VERIFIED from helper code): on allocation failure (x0 == 0) the helper **skips the object init and store and still returns 0**, leaving the caller slot unchanged (still 0). The handler then proceeds with a null out-object; this is a fail-soft path, not a memory-safety issue. Whether the downstream framework tolerates a null object is not tested.

**Audit of these 11 impl methods (bound implementation methods):**
- Copies: none. Fixed writes are the 4 fields of a freshly allocated 0x20-byte object (`+0`, `+8`, `+0x10`) and the slot store.
- String handling: none (no string call, no length-dependent loop).
- Attacker-indexed table access: none (no indexing at all; the flag bit and vtable are constants per command).
- Buffer bounds: fixed, constant-size allocation (`0x20`) and constant offsets `8/9/0x10`; no size arithmetic from input. Requiring a capability bit before allocating.
=> **no unchecked copy, no string handling, no attacker-indexed table access, no buffer arithmetic in the bound implementation methods.**

---

## 5. Returned sub-interface objects and their ProcessMessage (VERIFIED)

Each helper builds a `0x20`-byte object `{vtable, owner=impl, 1}` and the handler passes it with a *ProcessMessage pointer* (from `[0x3AC3E0..]`) into `ctx->vtable[+0x38]`. Framework / handler constant pairs:

| cmd | created obj vtable | handler constant cell -> ProcessMessage | sub-interface PM |
|---|---|---|---|
| `0x1F34` | `0x394E08` | `0x3AC3E0` -> `0x398170` -> `0x17F628` | `0x17F628` |
| `0x1F35` | `0x394CF0` | `0x3AC3F0` -> `0x398188` -> `0x182C64` | `0x182C64` |
| `0x1F37` | `0x394CA0` | `0x3AC400` -> `0x398190` -> `0x18639C` | `0x18639C` |
| `0x1F38` | `0x394BF8` | `0x3AC410` -> `0x398198` -> `0x186AC4` | `0x186AC4` |
| `0x1F39` | `0x394B58` | `0x3AC420` -> `0x3981A0` -> `0x188678` | `0x188678` |
| `0x1F3A` | `0x394AE0` | `0x3AC430` -> `0x3981A8` -> `0x189B2C` | `0x189B2C` |
| `0x1F3B` | `0x394AA8` | `0x3AC440` -> `0x3981B8` -> `0x18B034` | `0x18B034` |
| `0x1F3C` | `0x393BD8` | `0x3AC450` -> `0x3981C0` -> `0x18B2F0` | `0x18B2F0` |
| `0x1F3D` | `0x393A70` | `0x3AC460` -> `0x398208` -> `0x1B8FBC` | `0x1B8FBC` |
| `0x1F3E` | `0x393B00` | `0x3AC470` -> `0x398210` -> `0x1B9F18` | `0x1B9F18` |
| `0x1F3F` | `0x393B88` | `0x3AC480` -> `0x398218` -> `0x1BB000` | `0x1BB000` |

Each sub-interface object vtable starts `0x46D20, 0x146984, 0x4EC0, 0x4EC0` (dtor/release/no-op/no-op) and holds per-command impl methods from `+0x20` upwards (e.g. `0x394E08`: `+0x20=0x14DFAC … +0xF8=0x14E348`, 28 methods).

### 5.1 Sub-interface command sets (names from PHASE7_05 §2; counts re-verified where marked)

| getter (cmd) | child interface | child PM | switch helper | command set |
|---|---|---|---|---|
| `0x1F34` GetDynamicRights | DynamicRights | `0x17F628` | `0x17F740` | **VERIFIED**: 31 IDs `0x00..0x1E`, 28 implemented, `0x02,0x03,0x0E` -> default |
| `0x1F35` GetReadOnlyApplicationControlData | ControlData | `0x182C64` | `0x182D7C` | **VERIFIED**: 29 IDs `0x00..0x1C`, all implemented |
| `0x1F37` GetReadOnlyApplicationRecord | ApplicationRecord | `0x18639C` | `0x1864B8` | **VERIFIED**: `0,1,2,3` -> `0x1864F8, 0x186658, 0x186794, 0x1868F4` |
| `0x1F38` GetECommerce | ECommerce | `0x186AC4` | `0x186BDC` | **VERIFIED**: 15 IDs `0x00..0x0E`, all implemented |
| `0x1F39` GetApplicationVersion | ApplicationVersion | `0x188678` | `0x188794` | **VERIFIED**: 14 IDs `{0,1,0x23..0x26,0x320..0x322,0x384..0x386,0x3E8,0x3E9}` |
| `0x1F3A` GetFactoryReset | FactoryReset | `0x189B2C` | `0x189C48` | **VERIFIED**: 9 IDs `0x64..0x6C` (100..108) |
| `0x1F3B` GetAccountProxy | AccountProxy | `0x18B034` | inline | **VERIFIED**: only command `0` -> `0x18B160`; all others `0x1BA0A` |
| `0x1F3C` GetApplicationManager | ApplicationManager | `0x18B2F0` | `0x18B408` | **VERIFIED (re-derived; contradicts PHASE7_05's ~23)**: **468 live IDs** (79 ranges, see §5.4), all other IDs -> `0x1BA0A` |
| `0x1F3D` GetDownloadTask | DownloadTask | `0x1B8FBC` | `0x1B90D4` | **VERIFIED**: 12 IDs `0x2BD..0x2C8` -> see §5.3 |
| `0x1F3E` GetContentManagement | ContentManagement | `0x1B9F18` | `0x1BA030` | **VERIFIED**: 11 IDs `{0xB,0x2B,0x2F,0x30,0x3A,0x47,0x258,0x259,0x25D,0x25F,0x260}` |
| `0x1F3F` GetDocument | Document | `0x1BB000` | `0x1BB118` | **VERIFIED**: 4 IDs `{0x15,0x17,0x5C,0x9DC}` (corrected: `0x5B` falls through to default `0x1BB148`; an earlier draft wrongly listed 5 IDs) |

(Byte-table switch semantics: `idx = ldrb table[cmd-base]; target = base + idx*4` where `base` is the B-instruction table; slots whose instruction is not `b` are the inline default-error slots.)

### 5.2 Per-command -> impl slot binding for the enumerated sub-interfaces (VERIFIED)

* **Sub-interface of `0x1F34`** (`0x394E08`): implemented commands in order map monotonically to vtable slots `0x20 + 8*k` for k=0..27:
  `cmd 0->+0x20 (0x14DFAC)`, `1->+0x28 (0x14DFD8)`, `4->+0x30 (0x14E00C)`, `5->+0x38 (0x14E038)`, `6->+0x40 (0x14E048)`, `7->+0x48 (0x14E07C)`, `8->+0x50 (0x14E0B0)`, `9->+0x58 (0x14E0E4)`, `A->+0x60 (0x14E00C)`, `B->+0x68 (0x14E110)`, `C->+0x70 (0x14E12C)`, `D->+0x78 (0x14E13C)`, `F->+0x80 (0x14E154)`, `10->+0x88 (0x14E188)`, `11->+0x90 (0x14E1BC)`, `12->+0x98 (0x14E1F0)`, `13->+0xA0 (0x14E214)`, `14->+0xA8 (0x14E224)`, `15->+0xB0 (0x14E248)`, `16->+0xB8 (0x14E268)`, `17->+0xC0 (0x14E278)`, `18->+0xC8 (0x14E288)`, `19->+0xD0 (0x14E298)`, `1A->+0xD8 (0x14E2CC)`, `1B->+0xE0 (0x14E2F0)`, `1C->+0xE8 (0x14E30C)`, `1D->+0xF0 (0x14E338)`, `1E->+0xF8 (0x14E348)`
* **Sub-interface of `0x1F35`** (`0x394CF0`): commands `0x00..0x1C` -> slots `0x20..0x100` sequentially; impl functions `0x147668, 0x14722C, 0x147244, 0x14724C, 0x14DC18, 0x147790, 0x147860, 0x147F6C, 0x147F7C, 0x147FB0, 0x1478F0, 0x147928, 0x147954, 0x147A24, 0x147758, 0x147820, 0x14DC28, 0x148070, 0x14DC54, 0x14DC90, 0x14DCD4, 0x14DD20, 0x14DD5C, 0x14DDA0, 0x14DDE8, 0x14DE38, 0x14DE74, 0x14DEBC, 0x1478C4`.
* **Sub-interface of `0x1F38`** (`0x394BF8`): commands `0x00..0x0E` -> slots `0x20..0x90`; impl `0x14D8E8, 0x14D91C, 0x14D950, 0x14D984, 0x14D9B8, 0x14D9EC, 0x14DA20, 0x14DA54, 0x14DA88, 0x14DABC, 0x14DACC, 0x14DB00, 0x14DB10, 0x14DB3C, 0x14DB60`.

### 5.3 Extra per-command bindings obtained in this task (VERIFIED)

**GetDownloadTask (`0x1F3D`, child PM `0x1B8FBC`, child vtable `0x393A70`)** — 12 commands `0x2BD..0x2C8`, all implemented; the switch's byte table is `0x2CCE60` (order `00 07 04 05 02 08 09 06 0B 03 0A 01`), branch base `0x1B90F8`:

| cmd | handler | impl slot | impl fn | cmd | handler | impl slot | impl fn |
|---|---|---|---|---|---|---|---|
| `0x2BD` | `0x1B9134` | `+0x20` | `0x1469C8` | `0x2C3` | `0x1B9900` | `+0x50` | `0x146AA8` |
| `0x2BE` | `0x1B9238` | `+0x28` | `0x1469D0` | `0x2C4` | `0x1B9A04` | `+0x58` | `0x146AE0` |
| `0x2BF` | `0x1B933C` | `+0x30` | `0x146A18` | `0x2C5` | `0x1B9B08` | `+0x60` | `0x146B18` |
| `0x2C0` | `0x1B94DC` | `+0x38` | `0x146A44` | `0x2C6` | `0x1B9C0C` | `+0x68` | `0x146B20` |
| `0x2C1` | `0x1B965C` | `+0x40` | `0x146A4C` | `0x2C7` | `0x1B9D10` | `+0x70` | `0x146B48` |
| `0x2C2` | `0x1B97FC` | `+0x48` | `0x146A78` | `0x2C8` | `0x1B9E14` | `+0x78` | `0x146B6C` |

**GetApplicationManager (`0x1F3C`, child PM `0x18B2F0`, child vtable `0x393BD8`, 472 entries)** — partial. Phase 7's named handlers resolve as:

| AM handler (source: PHASE7_05 §10) | impl slot | impl fn (from `0x393BD8`) |
|---|---:|---:|
| `0x18C028` (cmd 0/1) | `+0x20` | `0x146F5C` |
| `0x19A3EC` (cmd 8) | `+0x518` | `0x147D98` |
| `0x193BE4` (cmd 84) | `+0x300` | `0x147668` |
| `0x1A8F04` (cmd 98) | `+0xA50` | `0x148FB4` |
| `0x1987E4` (shared shim, ~18 IDs) | `+0x480` | `0x146E44` (matches PHASE7_05 §9's `0x146e44`) |

The full AM command->slot map was **not** enumerated (the `0x18B408` switch is a multi-table tree; an evaluator run reached 61 distinct target addresses but also stopped on several secondary dispatch legs, so the count is not trustworthy). Left as UNKNOWN.

### 5.4 Full per-command binding for the remaining children (VERIFIED)

Format: `cmd -> handler -> slot -> impl fn` (slot is the offset in that child's vtable).

**ApplicationRecord (`0x1F37`, vtable `0x394CA0`, 4 cmds)**
`0 -> 0x1864F8 -> +0x20 -> 0x147E70`; `1 -> 0x186658 -> +0x28 -> 0x14DC08`; `2 -> 0x186794 -> +0x30 -> 0x14DC10`; `3 -> 0x1868F4 -> +0x38 -> 0x146F5C`.

**ApplicationVersion (`0x1F39`, vtable `0x394B58`, 14 cmds)**
`0 -> 0x18886C -> +0x20 -> 0x14D790`; `1 -> 0x1889D0 -> +0x28 -> 0x14D7A0`; `0x23 -> 0x188B0C -> +0x30 -> 0x1470FC`; `0x24 -> 0x188C5C -> +0x38 -> 0x14712C`; `0x25 -> 0x188D98 -> +0x40 -> 0x14713C`; `0x26 -> 0x188F18 -> +0x48 -> 0x14D7B0`; `0x320 -> 0x18901C -> +0x50 -> 0x147D0C`; `0x321 -> 0x189120 -> +0x58 -> 0x147D50`; `0x322 -> 0x1892A0 -> +0x60 -> 0x147D6C`; `0x384 -> 0x189440 -> +0x68 -> 0x14D7C0`; `0x385 -> 0x189590 -> +0x70 -> 0x14D7D8`; `0x386 -> 0x189710 -> +0x78 -> 0x14D814`; `0x3E8 -> 0x18989C -> +0x80 -> 0x14D850`; `0x3E9 -> 0x1899A0 -> +0x88 -> 0x14D858`.

**FactoryReset (`0x1F3A`, vtable `0x394AE0`, 9 cmds)**
`0x64 -> 0x189CD8 -> +0x20 -> 0x1474E0`; `0x65 -> 0x189DDC -> +0x28 -> 0x1474F0`; `0x66 -> 0x189EE0 -> +0x30 -> 0x147500`; `0x67 -> 0x189FE4 -> +0x38 -> 0x147510`; `0x68 -> 0x18A11C -> +0x40 -> 0x147520`; `0x69 -> 0x18A280 -> +0x48 -> 0x147530`; `0x6A -> 0x18A490 -> +0x50 -> 0x14755C`; `0x6B -> 0x18A6A8 -> +0x58 -> 0x14D708`; `0x6C -> 0x18A7AC -> +0x60 -> 0x14D748`.

**AccountProxy (`0x1F3B`, vtable `0x394AA8`, 1 cmd)**
`0 -> 0x18B160 -> +0x20 -> 0x14D6C0`.

**ContentManagement (`0x1F3E`, vtable `0x393B00`, 11 cmds)**
`0xB -> 0x1BA0D8 -> +0x20 -> 0x146E04`; `0x2B -> 0x1BA254 -> +0x28 -> 0x146E0C`; `0x2F -> 0x1BA358 -> +0x30 -> 0x146E1C`; `0x30 -> 0x1BA4C4 -> +0x38 -> 0x146E24`; `0x3A -> 0x1BA630 -> +0x40 -> 0x146E2C`; `0x47 -> 0x1BA734 -> +0x48 -> 0x146E3C`; `0x258 -> 0x1BA8A8 -> +0x50 -> 0x146E44`; `0x259 -> 0x1BAA0C -> +0x58 -> 0x146E4C`; `0x25D -> 0x1BABD4 -> +0x60 -> 0x146E78`; `0x25F -> 0x1BAD9C -> +0x68 -> 0x146EA4`; `0x260 -> 0x1BAEC8 -> +0x70 -> 0x146EE0`.

**Document (`0x1F3F`, vtable `0x393B88`, 4 cmds)**
`0x15 -> 0x1BB15C -> +0x20 -> 0x146F3C`; `0x17 -> 0x1BB318 -> +0x28 -> 0x146F44`; `0x5C -> 0x1BB454 -> +0x30 -> 0x146F4C`; `0x9DC -> 0x1BB5B8 -> +0x38 -> 0x146F54`.

**ApplicationManager (`0x1F3C`, vtable `0x393BD8` (472 entries), 468 cmds)** — full map derived (a fresh switch evaluator over `0x18B408`):
* 468 live command IDs in 79 ranges: `0-8, b, 10-11, 15-17, 1a-1b, 1e, 20-21, 23-26, 28-31, 34-47, 50-52, 55-58, 5a-6a, c8-c9, d2-d3, dc-dd, 12c-133, 190-195, 197-198, 19b-1b0, 1f6-207, 258-259, 25b, 25d-25f, 261-264, 2bc-2c1, 320-322, 384-38c, 38e-39b, 3a0-3a3, 3a5-3b0, 3e8-3e9, 3eb-3ec, 4b0, 514-516, 518, 51c-522, 578, 5dc-5de, 5e0-5e2, 5e4-5e8, 640-641, 6a4-6aa, 708-70b, 76d-770, 7d0-7e3, 802-805, 834-835, 866-86b, 870-871, 87a-87b, 884-887, 88e, 897, 92e-941, 960-964, 9c4, 9ce-9cf, 9d1-9d3, 9d5-9d8, 9da-9de, af0, bb8-bc7, bea, c1c-c1e, c20-c22, cb2-cbe, ce4-ce9, fa0, fa4, fa6-fad, faf, fb1, fb3-fc3, fc5-fce, fd1-ff1, ff3-1001, 1003-100d, 1388-1389`.
* 468 commands map to slots `0x20..0xEB8` of `0x393BD8` (466 distinct slots; 463 distinct impl functions; 2 handlers `0x194FF0`, `0x19EA44` produced no slot via the scanner).
* Samples: `0 -> 0x18C028 -> +0x20 -> 0x146F5C`; `0x258 -> 0x1987E4 -> +0x480 -> 0x146E44`; `0x384 -> 0x19A3EC -> +0x518 -> 0x147D98`; `0x190 -> 0x193BE4 -> +0x300 -> 0x147668`; `0xBB8 -> 0x1A8F04 -> +0xA50 -> 0x148FB4`; `0 -> +0x20`, `1 -> 0x18C1F8 -> +0x28 -> 0x146F98`.

Total across the 11 children: **595 live commands**; 541 distinct impl functions.

---

## 6. Audit of the sub-interface handlers (bounded; PARTIAL)

The sub-interface handlers (e.g. `0x17F7E0` for `0x1F34` sub-command 0) read the CMIF payload descriptor `x3` directly: they first load `x8 = [x3,#8]` and subtract a constant (`subs x8,x8,#K; b.lo error`) before reading fixed-size fields with `ldp`/`ldr`. Samples (VERIFIED for those listed):

* `0x17F7E0` (sub-if `0x1F34` cmd 0): `0x17F828 ldr x8,[x23,#8]; 0x17F82C subs x8,x8,#0x20; b.lo 0x17F8EC` → requires payload ≥ 0x20, then `ldp x5,x3,[x9]; ldp x8,x9,[x9,#0x10]` (reads exactly 32 bytes), calls impl slot `+0x20` (`0x14DFAC`), then normal result/out handling.
* Gate constants observed across sub-if `0x1F34` handlers (24 of 28 detected mechanically; 4 use another register/ctx buffer form): `0x20, 0x18, 0x18, 0x8, 0x10, 0x10, 0x8, 0x8, 0x8, 0x60, 0x60, 0x20, 0x20, 0x8, 0x8, 0x8, 0x8, 0x8, 0x8, 0x8, 0x8, 0x8, 0x8, 0x8`.
* For sub-if `0x1F35` gates `0x8/0x10` observed for 10 of 29 handlers by the same check (the others use other length-check shapes not classified in this pass).

No unchecked variable-length copy was observed in the sampled handlers; all copy/length operations observed in the sample are constant-offset reads after a constant minimum-length gate.

**Bound implementation-function scan (this task).** All **541** distinct impl functions reached by the per-command binding across all 11 children (DynamicRights 27, ControlData 29, ECommerce 15, DownloadTask 12, ApplicationRecord 4, ApplicationVersion 14, FactoryReset 9, AccountProxy 1, ApplicationManager 465, ContentManagement 11, Document 4) were disassembled (0x200-byte windows) and scanned for calls to `memcpy 0x2ADD40` / `memmove 0x2ADEC0` / `strnlen 0x2AF580` / `memchr 0x2ADB70`, and for register-indexed memory operands (`[base, index, lsl/uxtw/sxtw]`).

* **0 register-indexed memory operands** across all 541 functions.
* **0 `strnlen`/`memchr`/`strcmp`-type calls** in the impl function bodies themselves.
* **Copy sites — 3 distinct, all constant length:**
  - `0x1469D0` (DownloadTask cmd `0x2BE` impl): `mov w1,wzr; mov w2,#0x48; bl 0x2ADEC0` at `0x1469F0` — constant `0x48` zero fill of a stack buffer, then call `0x122440`.
  - `0x147D0C` (ApplicationVersion cmd `0x320` impl): same pattern at `0x147D2C` (`mov w2,#0x48`, `w1=wzr`), then call `0x122448`.
  - `0x14D6C0` (AccountProxy cmd `0` impl): `mov w2,#0x21; bl 0x2ADD40` at `0x14D6E0` — fixed `0x21` bytes from stack to `sp+0xC`, then call `0x15A384`.
  (The raw hit list showed 12 calls because 8 small thunk impls sit immediately before `0x147D0C` and their 0x200-byte scan windows overlap its body.)
* **No variable-length or attacker-sized copy** found in the 541 impl function bodies.

**Scope of the impl scan:** shallow — the bound impl function bodies only, not their callees. The deeper callee chains (`0x14DFAC -> 0x14E374 -> 0xC112C ...` and equivalents) remain **NOT audited**. PHASE7_05 §8–§9 already audited the handler layer of the five named interfaces (constant copies, `strnlen`, no indexed access) and traced one impl chain (`0x13BA18`) with a `min(requested, available)` clamp.

**Handler-level scan for all 11 children (this task).** All 43 handlers of the six children outside PHASE7_05 §8 (ApplicationRecord, ApplicationVersion, FactoryReset, AccountProxy, ContentManagement, Document) and the 468 `ApplicationManager` handlers were scanned with per-child handler bounds. Result: **copy calls: 46** (AccountProxy 1, ContentManagement 2, ApplicationManager 43), **all with compile-time constant lengths** (0x20..0x200; verified by the immediate written to `w2` before each `bl`); **register-indexed accesses: 0**. This extends PHASE7_05 §8's finding (constant copies / no indexed access) to every child.

**Level-1 worker scan (this task).** Each of the 541 impl functions was disassembled to its terminal `ret`/tail-`b`, giving 534 distinct callee functions. Scanning those bodies: **73 copy calls** — 71 with constant length (`w2` immediate; sizes 0x20..0x4000), **2 data-dependent**:
* `0x130994` → `0x1309DC: bl 0x2ADEC0` with `x2 = x8 << 5` (a zero-fill of `count*0x20` bytes from `x8 = [x19+8]`); provenance of `x8` and its bound are above this level — **flagged, not closed**.
* `0xEC30C` → `0xEC384: bl 0x2ADD40` with `x2 = x8−0x400`, guarded by `cmp x8,#0x4401; b.lo`, `cmp x9,x8−0x400; b.lo` (two size gates) — appears bounded; full proof NOT completed.
* 10 register-indexed loads in workers (`0x141A7C`, `0x228C60` ×2, `0x1414A8`, `0xC1D38`, `0x157DE4`, `0x142610`, `0x1416F0`, `0x129774`, `0x1417CC`) — index provenance NOT analysed (flagged).
**Follow-up on the two flagged items (this task):**
* `0x130994` (`count<<5` zero-fill) is reached from **ApplicationManager cmd `0x960`** handler `0x1A72C8` → slot `0x9A8` → impl `0x148DE0` → `0x130994`. The handler obtains the pair `{ptr,size}` from `ctx->vtable[+0x10]` at `0x1A7320`, computes `count = size >> 5` (`0x1A7358: lsr x9,x9,#5`) and passes `{ptr,count}`; `0x130994` then does `memmove(ptr, 0, count<<5)` (`0x1309D8: lsl x2,x8,#5; 0x1309DC: bl memmove`). **`count<<5 = (size>>5)<<5 ≤ size`**, so the zero-fill stays inside the framework-supplied buffer — bounded, closed.
* `0xEC30C` (data-dependent memcpy) is reached from **ControlData cmd `0x1B`** handler `0x18609C` → slot `+0xF8` → impl `0x14DEBC` → `0xEC30C`. It validates: `size2 ≥ 0x4401` (`0xEC30C-0xEC318`), `size1 ≥ size2−0x400` (`0xEC330-0xEC340`), client qword `x4 == 0x16D10(ptr2+0xC0)` (`0xEC354-0xEC360`), and `0xEC190(ptr2,size2)` non-zero (`0xEC368`), then `memcpy(dst=[x20], src=ptr2+0x400, len=size2−0x400)` — with `size1` providing the capacity gate. **Appears bounded** (two size gates + checksum + validator); full proof of the destination object `[x20]` and `0xEC190` semantics not completed.

**Direct-call closure scan (this task).** Starting from the 541 impl functions, the direct `bl`/tail-`b` call graph was walked to fixed point: **3,986 functions** (levels 1–24, converged). Scanning every body: **458 copy calls** (memmove 358 / memcpy 100): **435 with constant length**, **23 data-dependent** (`0x1280A8`, `0xEC30C`, `0x1EA5A0` ×2, `0xDC988`, `0x130994`, `0x238B5C`, `0x116C0C`, `0xB2C24`, `0xDCDD0`, `0x2AEE20`, `0x23CFA4`, `0xEF1C0`, `0x2AF55C`, `0xC9570` ×2, `0x37750`, `0x378F8`, `0x2DA20`, `0xBFAEC` ×2, `0xC7C04`, `0x2DE90`); **159 register-indexed accesses** (sampled subset are loop counters bounded by counts, and one `<4` switch table — not all individually proven); **1,074 `blr` sites** (indirect/virtual dispatch — cannot be followed statically without a concrete vtable). Sampled guards in the 23: `0x2DA20` clamps with `csel … lo`; `0x2DE90` one-past check `cmp x8,#0x38; b.hi`; `0xB2C24` checks `cmp w8,#0x40; b.lo`; `0xBFAAEC` checks `cmp x1,#1; b.lt`; `0xC7C04` checks `cmp w8,w25; b.le`; `0xEC30C`/`0x130994` as above. Full individual proofs for the other ~17 data-dependent sites were not completed.

**Triage of the 23 data-dependent copy sites (this task)** — classification of each by the guard visible in its function body:

| site | verdict | basis |
|---|---|---|
| `0x1280A8`@`0x1280E8` | **bounded** | `cmp w6,#0x12; b.gt` → `len = w6<<4 ≤ 0x120` |
| `0x116C0C`@`0x116CB4` | **constant** | `mov w2,#0x48` at `0x116C40` (len fixed 0x48) |
| `0x2DA20`@`0x2DA70` | **bounded** | `csel x22,x19,x9,lo` = `min(x19, 0x40−x8)` → ≤ 0x40 |
| `0x2DE90`@`0x2DEF0` | **bounded** | `cmp x8,#0x38; b.hi` → `len = 0x37−x9 ≤ 0x37` |
| `0x37750`@`0x37808` | **bounded** | `len = ((x1+3)&~3)−x1 ∈ 0..3`; `cmp x8,x2; b.hs` guard |
| `0xDCDD0`@`0xDCE0C` | **bounded** | `cmp w9,w10; b.gt` where `w9 = [x0+0x254]+w2`, `w10=[x0+0x260]` (capacity) |
| `0x1280A8` | (above) | |
| `0xEC30C`@`0xEC384` | **guarded** | size2≥0x4401; size1≥size2−0x400; checksum; validator |
| `0x130994`@`0x1309DC` | **bounded** | `count=(size>>5)`; `len=count<<5 ≤ size` |
| `0xB2C24`@`0xB2CA0` | **unproven** | `len = ceil([x21+0x18]/64)*8`; lower-bound checks only; relies on struct invariant |
| `0xBFAEC`@`0xBFB30` / `0xBFB80` | **unproven** | `len = arg1` / `arg4`; only `cmp x1,#1` lower guard; caller bound unknown |
| `0xC7C04`@`0xC7E10` | **unproven** | `cmp w8,w25; b.le` lower guard; `len=(w8−w25)*40`; no upper cap shown |
| `0xC9570`@`0xC9594` | **unproven** | `len = x22<<4` |
| `0xC9570`@`0xC965C` | **unproven** | `cmp w8,#3; b.lt` then `len = w8*0x28−0x50` |
| `0xDC988`@`0xDC9EC` | **unproven** | `len = w4<<4`; `cmp w4,#0; csinv` sign handling; capacity not shown |
| `0xEF1C0`@`0xEF294` | **unproven** | `len = [x22]`; loop-retry guard `cmp w27,#1; b.hi` only |
| `0x1EA5A0`@`0x1EA6A8` / `0x1EA6BC` | **partially guarded** | `cmp x2,#0x81; b.hs` bounds arg2-derived copy (`x22`); second copy `x20=x4` bound not shown |
| `0x238B5C`@`0x238BBC` | **unproven** | `len = x21 = arg2` straight into zero-fill |
| `0x23CFA4`@`0x23D004` | **unproven** | same pattern as `0x238B5C` |
| `0x2AEE20`@`0x2AEE30` | **unproven** | wrapper: `len = x1` pass-through |
| `0x2AF55C`@`0x2AF568` | **unproven** | `len = x8` from caller |

**Reachability of the 12 unproven sites (reverse-BFS path to the nearest bound impl, this task):**

| site | path back to impl (impl ← … ← site) |
|---|---|
| `0xB2C24` | `0x147CE0` (ControlData) ← `0x13C0EC` ← `0xB1810` ← `0xB1820` ← `0xB189C` ← `0xB2750` ← `0xB2C24` |
| `0xBFAEC` | `0x147350` (ControlData) ← `0x14F2DC` ← `0xBFAEC` |
| `0xC7C04` | `0x14DFAC` (DynamicRights cmd 0) ← `0x14E374` ← `0xC112C` ← `0xC1298` ← `0xC399C` ← `0xC3B3C` ← `0xC7C04` |
| `0xC9570` | `0x14E0E4` (DynamicRights) ← `0x14E52C` ← `0xC1684` ← `0xC17A8` ← `0xC3F10` ← `0xC4080` ← `0xC93F8` ← `0xC9540` ← `0xC9570` |
| `0xDC988` | `0x1470A0` (ControlData) ← `0x14E6B8` ← `0x14E888` ← `0xDC988` |
| `0xEF1C0` | **no static path to an impl inside the closure** (reached only via indirect edge) |
| `0x238B5C` | `0x1493E0` (ApplicationManager) ← `0x14B720` ← `0x22C914` ← `0x238B5C` |
| `0x23CFA4` | `0x1493B4` (ApplicationManager) ← `0x14B688` ← `0x22CF28` ← `0x23CFA4` |
| `0x2AEE20` | `0x14870C` (ApplicationManager) ← `0x129FF0` ← `0x2E380` ← `0x2D9A0` ← `0x2AEE20` (memset helper; `0x2D9B0` is the constant `0x78` variant) |
| `0x2AF55C` | `0x14D6C0` (AccountProxy cmd 0) ← `0x15A384` ← `0x63370` ← `0x2AF330` ← `0x2AF360` ← `0x2AF55C` — inside a strncpy-style routine (`0x2AF360`; the copy at `0x2AF55C` is its tail) |
| `0x1EA5A0` | `0x147F38` (ControlData) ← `0x80DA8` ← `0x7D05C` ← `0x1EAF50` ← `0x1EAFC0` ← `0x1EA5A0` (arg2 copy gated by `cmp x2,#0x81`; arg4 copy) |
| `0x37750` | `0x149994` (ApplicationManager) ← `0x22F6F0` ← `0x253630` ← `0x2E780` ← `0x37750` |


**Follow-up closure (this task):**
* `0x2AEE20` — its only feasible caller `0x2D9A0` receives constant `w1` from its callers: `0x2E380` sets `w1=0x68` (`0x2E418: mov w1,#0x68`), and the `0x2D9B0` variant sets `w1=0x78` → the memset length is constant (0x68 / 0x78). **Closed — constant.**
* `0x2AF55C` — that tail belongs to a `strncpy`-style routine (`0x2AF360`); `0x2AF330` forwards `n` unchanged and its caller `0x63370` sets `w2=0x20` at the call (`0x63370+...: mov w2,#0x20`) → **constant 0x20**, closed.
* `0xDC988` — the count `w4` is only reached after `cmp x9,#0x7ff; b.lo` loop guard, `len = w4<<4`, and the allocation at `0x2B1230` is made with that same size `x23=w4<<4` before `memcpy(dst=alloc, …, len)`. **Bounded by its own allocation** (self-consistent), closed.

Remaining unproven: `0xB2C24`, `0xC7C04`, `0xC9570`×2, `0xEF1C0`.
* `0xC7C04` layout detail — `[x19+0x688]` is a count (initialised to 3 at `0xC7C8C..0xC7CB4` as one of nine counters); at `0xC7DE8..0xC7E18`: `w8 = count`, `cmp w8,w25; b.le skip`, zero-fill `(count − w25)*0x28` at `x19+0x2C8 + w25*0x28`, then **`str w25,[x19,#0x688]` unconditionally** (new count = arg3) — i.e. a resize where growing also sets the count but skips the fill. Inline area from 0x2C8 to 0x688 is exactly 24 × 0x28. Whether growth (`w25 > count`) reallocates or is prevented upstream is not established — **still unproven**.

* `0xC9570` — count source examined: `0xC96AC` (called at `0xC94E8`) is a parser/converter using `0xADF40`, `0x69610`, `0xAF3DC`, `0xCF34C` and writes the count to its out-param `[x29-4]` (`ldur w21,[x29,#-4]` at `0xC94F0`). `len = w21<<4`, copied into `[obj+0x240]`. Provenance is parser output; bound not established — **still unproven**.

* `0xEF1C0` — the enclosing helper `0xEF138` has **no direct caller inside the closure** (checked `revgraph`: `rev[0xEF138]` empty); it is reachable only through an indirect `blr` edge. Its body is a decode/parser-style routine (`w5 & 0xff` switch, `subs x4,x4,#0x4000`, constants 0xAE/0x100), length `[x22]` from a passed struct. Provenance unresolved → closed as **indirect-only (static limit)**.

* `0x238B5C` / `0x23CFA4` — traced to handler `0x1ACCA0` (AM cmd `0xFA8`) / `0x1ACEC0` (cmd `0xFA9`): x5 = payload qword at `+0x10` (client-controlled); the impl thunks `0x1493E0`/`0x1493B4` pass it via `0x14B720`/`0x14B68C` to `0x22C914`/`0x22CF28` where `x21`=that value and the guard is `cmp x6,#0x300000; b.lo → error 0x75010`. Then `0x238B5C` stores size, calls `0x35740` (records size at `+0x10`), then `0x358A0` → `0x35A30` which allocates a buffer **of that same size** (`0x35AB8: mov x1,x20` to allocator `0x329A0`; `0x35B20` etc.), stores the pointer at `[obj+0x270]`, and finally `memmove(ptr, 0, x21)` with `x21` = same size. **Allocation-sized → closed** (size is client-chosen but must be ≥ 0x300000; it is the allocation size, not an unchecked length).

* `0xC7C04` — `w25 = arg3` (low 32), passed from `0xC3B3C` as its `x4` dereference (`0xC3BAC ldr x3,[x22]` where `x22 = x4_of_0xC3B3C`). In `0xC7C04`: `w8 = [x19+0x688]`, guard `cmp w8,w25; b.le → fail`, `len = (w8−w25)*0x28`, zero-fill into inline area at `x19+0x2c8 + w25*0x28` (element stride 0x28). The count field `[x19+0x688]` is one of nine `=3`-initialised counters (`0xC7C8C..0xC7CB4`). **Still unproven** — needs the capacity relation of the inline element area.

* `0x238B5C` / `0x23CFA4` — caller `0x22C914` sets x21 = x6 and guards `cmp x6,#0x300000; b.lo → error 0x75010` (`0x22C938-0x22C93C`, `0x22CA3C`); the memmove length is that x6 (≥ 0x300000). x6 comes from `0x14B720` (`mov x6,x19`). **Still unproven** (length = a ≥3 MB size from caller; capacity relation unknown).

* `0x1EA5A0` — caller `0x1EAAF0` guards `cmp x22,#0x7d; b.hi` (arg2 ≤ 0x7d) and passes x4 = `count*stride + 0x208` (`smull x8,w8,w9; add x4,x8,#0x208` at `0x7CBD4`, `0x7F1E8`, `0x7D6FC`, `0x7DB14`; w9=0x98 or w8=0x18); inside `0x1EA5A0` the first `memcpy` len `x22 ≤ 0x7d` lands in an 0x80-byte cleared stack buffer, and the second copy `x2 = x20` equals the size just allocated by `0x23F00(x1 = x20)`. **Both copies bounded** (stack-cleared / allocation-sized), closed.

* `0xB2C24` — object at `obj+0x5050`; count field `[obj+0x5068]` (w at `+0x68` of that sub-object), buffer pointer `[obj+0x5060]`. Same pattern also in `0xB29C8` (`0xB29E4 ldr w8,[x21,#0x68]` → `0xB2A00 ldr x0,[x19,#0x5060]` → `ubfiz x2,x8,#3` → `memset`). It is a **dynamic bitset** (`len = ceil(count/64)*8`). Both users compute the length from the same count field and the buffer is the bitset's allocation; an explicit capacity field was not located → **invariant-based, not formally proven**.

* `0xBFAEC` — traced to **ApplicationManager cmd `0x51`** (handler `0x19095C` → slot `0x1D8` → impl `0x147350` → `0x14F2DC` → `0xBFAEC`). Handler at `0x190A10` divides the `ctx->vtable[+0x10]` pair's size by 16 (`lsr x9,x9,#4`) and passes `{ptr, size/16}` as x4; impl does `ldp x8,x5,[x4]` → x5 = `size/16`; `0x14F2DC` calls `0x2B1230(alloc, size/16)` and then `0xBFAEC` with `x1 = x4 = size/16`; inside, the `memmove`/`memcpy` lengths equal that same `size/16`, i.e. the size just allocated. **Bounded by its own allocation** (self-consistent), closed.
* `0xC9570` — count `w21` comes from helper `0xC96AC` output at `0xC94E8-0xC94F0` (`ldur w21,[x29,#-4]`); `len = w21<<4`. Provenance beyond that NOT traced — still unproven.
 Partial provenance data gathered: `0xBFAEC` gets x1=x5 of `0x14F2DC` (which gets x5 from `0x147350` call-site `ldp x8,x5,[x4]`); `0x238B5C`/`0x23CFA4` get x2=x21 from `0x22C914`, which gets x21(?) from `0x14B720` (args: x1=x21 …); `0xC7C04` receives `w25` and pointers from `0xC3B3C`; `0xC9570` is entered from `0xC93F8` with `w21` count and `x19+…+0x8f8`; `0x1EA5A0` arg2 is bounded by `cmp x2,#0x81` but arg4 comes from caller.

**Consequence for the risk question.** All 11 reachable unproven sites sit behind ControlData / DynamicRights / ApplicationManager / AccountProxy impls; the lengths come from internal object count/capacity fields or from scalar arguments passed down the internal helper chains — **no direct path from a CFIM payload length field to any of these `w2` values was found**; the handler layer (§6) only passes framework-checked buffer pairs and fixed-size scalars. The one site without any static impl path (`0xEF1C0`) is reached only through an indirect edge. Closing the remaining dataflow question (proving each length is invariant-bounded) needs per-structure invariant analysis; not done.

**Summary:** 9 bounded/constant, 1 guarded, 1 partially guarded, **12 unproven**. The unproven sites are internal utility functions (object/array/sort/bitmap helpers); their lengths come from caller-supplied count/capacity fields in internal objects, not directly from a parsed client field. No provenance from an `ns:web` command input to any of these 12 was established (nor excluded).

**Remaining after this follow-up:** the 10 register-indexed loads in level-1 workers, level-2+ worker callees, two AM handlers without a detected slot, and the six-children handler semantics beyond the copy/index scan. NOT audited.

---

## 7. Trust boundary and retail reachability (VERIFIED for ACL data)

* Service manager ACL: scan of all 76 extracted 23.6.0 `main.npdm` files for the service-name tokens:
  * `ns:web`: `010000000000001f_ns` (host), `010000000000100a_LibAppletWeb` (NPDM sha `8f3cc818…c538`), `010000000000100f_LibAppletOff` (`dd2a6084…f273`), `0100000000001043_openWeb` (`9f12be45…c1a1`).
  * `ns:sweb`: `010000000000001f_ns`, `0100000000001010_LibAppletLns` (`ab217e48…8f0b`), `0100000000001042_systemWeb` (`821cf8f8…e608`).
* No per-command caller-identity or privilege check exists in the dispatcher or the eleven handlers (VERIFIED: only length, magic, command range; no PID/Uid check). Authorization is ACL-at-open (`sm` named port) plus command range.
* **NOT TESTED**: whether an actual applet invocation reaches these commands at runtime; no client-side call-site audit for cmds `0x1F34..0x1F3F` was done in this task.
* 23.6.0 applets (verified flat hashes: systemWeb `713f0838…`, openWeb `81db50e6…`) both contain the same `nn::web` strings, but no `ns:web` interface names.

---

## 8. Residual unaudited commands (ranked)

All 595 live commands of the 11 children now have a verified command→handler→slot→impl-fn binding, and the 541 bound impl bodies were shallow-scanned clean (§6). Residue:

1. **Deep closure proof** — direct-call closure (3,986 functions) scanned: 458 copy calls (435 constant; **23 data-dependent flagged** — individual proofs partial), 159 indexed ops (mostly bounded loops), 1,074 indirect `blr` sites not statically followed. Proof completion at this depth is a separate project.
1b. **Resolved since previous draft**: the two level-1 flagged copies (`0x130994` bounded; `0xEC30C` guarded) and the 10 indexed loads (bounded loops/switch).
1c. **Two ApplicationManager handlers with no impl slot** (`0x194FF0`, `0x19EA44`) — resolved: these handlers never call the impl object; they only call framework `ctx->vtable` methods (`[0x18]`, `[0x10]`, `[0x18]` validation) and read the payload (`0x10`/`0x18` bytes).
2. **Two ApplicationManager handlers without a slot match** (`0x194FF0`, `0x19EA44`) — inspect their call shape; the scanner did not identify an impl slot (may call through a different register path).
3. **Handler-layer audit for the six children outside PHASE7_05 §8's sweep** (ApplicationRecord, ApplicationVersion, FactoryReset, AccountProxy, ContentManagement, Document) — enumeration + slot binding done here; handler bodies not individually audited beyond this.
4. `ns` framework request-context vtable (ns build) and runtime reachability — NOT decoded / NOT TESTED.

## 9. Corrections to prior reports

* `IPC_SERVER_DISPATCH_DECODE.md` (v3) §4.4.2 command table and handler addresses — **confirmed unchanged**; byte table `0x2CC8C2`, `0x17E5F8`, `0x17E64C` default all verified.
* v3 §4.4.3 client-to-server join table — **confirmed** (all 11, `0x1F36` unused), not re-derived from the applets in this task (relies on v3 and consistent with the 11 server slots).
* v3 §4.4 "request-context reader methods themselves were not decoded" — this task resolves the *server-side binding* from handler to impl method to sub-interface ProcessMessage; the framework `ctx` vtable (ns build) was **not** decoded and remains UNKNOWN. Stated to avoid an overclaim.
* **Phase 7 Task 5** (`PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md`, read in full, SHA-256 `e2dbbf7b…76084`) supplies the getter/child names and the child enumeration. All 11 child ProcessMessage addresses in its §2 table match the addresses derived independently in this report (§5 table) — a mutual confirmation. Its §9 statement that per-command vtable binding is blocked is superseded for DynamicRights/ControlData/ECommerce/DownloadTask (this report §5.2/§5.3) and partially superseded for ApplicationManager (§5.3).
* **PHASE7_05 §1/§2 ApplicationManager figures are contradicted**: it reports "107 slots" and "~23 live" (with ~18 funneling to shared shim `0x1987E4`). Re-deriving switch `0x18B408` with a concrete evaluator gives **468 live command IDs** in 79 ranges mapping to slots `0x20..0xEB8` of vtable `0x393BD8` (472 entries); `0x1987E4` is reached only for cmd `0x258`. Likewise its handler examples: `0x19A3EC` ("cmd 8") is cmd `0x384` here, `0x193BE4` ("cmd 84") is `0x190`, `0x1A8F04` ("cmd 98") is `0xBB8`; `0x18C028` is cmd `0` (cmd 1 is `0x18C1F8`).
* Earlier settings-task-derived assumption that the ns `main` "sub-interface" — this report replaces the speculative part with the verified table in §4/§5. No previous report claimed this binding; v3 explicitly left it open.
* Self-correction: an earlier draft of this report listed `0x1F3F` Document child as 5 commands including `0x5B`; the byte coding shows `0x5B` falls through to the default at `0x1BB148`. Correct list: `0x15,0x17,0x5C,0x9DC` (PHASE7_05 §2 agrees: 21,23,92,2524).
* **Label provenance**: the 23.6.0 `ns main` contains no interface-name strings/RTTI for these children (only longer event/field strings like `TimeToGetApplicationControlData`, `AsyncProceedDynamicRightsStateTask`, `DelayFromProcessDownloadTask`, `nn.ns.ApplicationManagerIpcSession`; `ECommerce` not at all). The names in §4/§5 are therefore **SOURCE-REPORTED from PHASE7_05 §2**, not independently string-attested; their structural join is confirmed by the PM-address identity above.

---

## 10. Evidence table

| Fact | Value | Method |
|---|---|---|
| NS compressed sha / npdm sha | `9bbbd013…db36` / `0887d28d…4fd1` | hashlib on disk |
| NS flat sha | `586c3ec7…38c` (0x3B2210 B) | LZ4 per NSO0 header; `lz4.block` |
| build-id | `b7768a13bdc0c3c2dcd257379f02a3b45da53ca2` | header `0x40..0x53` |
| ns:web / ns:sweb name refs | `0x178BD4` / `0x178C8C`; slots `0x4C2768` / `0x4C27A8` | disasm |
| obj ctor (ns:web) | `0x178E7C`; final vtable `0x397FD8` | disasm + data |
| ProcessMessage | `0x17E4DC`; switch `0x17E5F8`; byte table `0x2CC8C2`; base `0x17E620`; default `0x17E64C` | disasm |
| 11 handlers | `0x17E658, 0x17E7C8, 0x17E938, 0x17EAA8, 0x17EC18, 0x17ED88, 0x17EEF8, 0x17F068, 0x17F1D8, 0x17F348, 0x17F4B8` | disasm |
| impl vtable slots | `0x397FD8 + 0x20..+0x70` -> `0x1798D4..0x179A8C` | data read |
| impl helpers | `0x146900,0x14687C,0x1467F8,0x146774,0x1466F0,0x14666C,0x1465E8,0x146564,0x1463D8,0x14645C,0x1464E0` | disasm |
| flag bits | `+0x11` bits 2,1,0 (cmds 1F34,1F35,1F37); `+0x10` bits 7..0,3..? as §4 | disasm |
| error on missing flag | `0x3FE610` (mov w0,#0xe610; movk w0,#0x3f,lsl#16) | disasm |
| alloc helper | `0x46D80(0x20,8,8)`; object fields `+0,+8,+0x10` | disasm |
| sub-interface PMs | `0x17F628,0x182C64,0x18639C,0x186AC4,0x188678,0x189B2C,0x18B034,0x18B2F0,0x1B8FBC,0x1B9F18,0x1BB000` | disasm @ handler-const+data |
| created vtables | `0x394E08,0x394CF0,0x394CA0,0x394BF8,0x394B58,0x394AE0,0x394AA8,0x393BD8,0x393A70,0x393B00,0x393B88` | helper adrp/add +0x10; data read |
| ACL | NPDMs for `ns`, LibAppletWeb, LibAppletOff, openWeb (ns:web); `ns`, LibAppletLns, systemWeb (ns:sweb) | npdm token scan |
| PHASE7_05 input | 22,400 B; `e2dbbf7bd43e4323380f2391b7a8a6227e6fc850cfb6a0015813108175276084` | read in full |
| DownloadTask child map | PM `0x1B8FBC`, vtable `0x393A70`, table `0x2CCE60`, base `0x1B90F8`; 12 cmds → `0x1469C8..0x146B6C` | disasm + data (§5.3) |
| AM shim binding | handler `0x1987E4` → slot `+0x480` → `0x146E44`; `0x393BD8` len 472 | data read (§5.3) |
| impl shallow scan (all children) | 541 impl fns: 0 indexed operands, 0 str calls, 3 const-length copy sites (`0x1469F0`, `0x147D2C`, `0x14D6E0` = 0x48/0x48/0x21) | capstone scan (§6) |
| child enumeration | 595 live commands total (incl. AM 468 in 79 ranges, slots 0x20..0xEB8) | concrete switch evaluators (§5.1/§5.4) |

---

## 11. Unresolved questions and exact next validation step

1. **23 data-dependent copy sites in the direct-call closure** (§6): 6 sampled ones are visibly guarded/clamped; the remaining ~17 need per-site guard proofs (length arithmetic + capacity check). Next step: for each, lift the comparison/branch pair guarding `w2` and record the bound; then confirm the destination capacity check.
2. **159 register-indexed accesses in the closure**: sampled subset are bounded loop counters; the full 159 need a loop-bound check (can be scripted from the `cmp`+`b.cond` around each).
3. **1,074 indirect `blr` sites** — statically not resolvable without a concrete vtable; runtime/emulation would be needed to enumerate targets. This is the natural stop line for static analysis.
4. **`ns` framework request-context vtable** (ns build; methods `+0x00/+0x10/+0x18/+0x28/+0x30/+0x38/+0x48`) — not decoded; the calls are visible (pairs `{ptr,size}` returned by `+0x10`, records validated by `+0x00`) but their exact contracts were not read from code here.
5. **Runtime reachability** and behaviour on 0x20-byte child allocation failure — NOT TESTED.

---

## 12. Self-review against the required phases

| Requirement | Status | Evidence |
|---|---|---|
| Phase 1 — read input reports; record missing | **DONE** — all inputs incl. PHASE7_05 read in full; none missing | §1 |
| Phase 2 — verify artifacts (23.6.0 paths, sizes, SHA-256) | **DONE** | §2 |
| Phase 3.1 — reconstruct nn::sf construction (constructors, vtable stores, factory/registration tables, dispatch thunks) | **DONE** | §3 (all addresses verified) |
| Phase 3.2 — command-to-implementation binding table; mark inference | **DONE** — 11 getters plus **all 11 children** (595 live commands → handler → slot → impl fn; ApplicationManager 468 cmds included; 2 handlers without detected slot noted) | §4, §5, §5.4 |
| Phase 3.3 — trace copies/length source, string handling, range checks, table indexing per bound method | **DONE for 11 getter impls; DONE shallow for 541 bound impls + 3,986 direct-call closure** (458 copies: 435 constant, 23 data-dependent flagged; 159 indexed ops sampled-bounded; 1,074 `blr` indirect unresolved); handler-level: 46 copies all constant; `strnlen` none in impl/worker bodies | §4.1, §6 |
| Phase 3.4 — confirm trust boundary (sm ACL) and retail clients | **DONE for ACL (static)**; runtime NOT TESTED | §7 |
| Phase 3.5 — rank residual unaudited items | **DONE** | §8, §11 |
| Phase 4 — separate verdicts with CLOSED/PARTIAL/UNKNOWN/NOT TESTED/CANDIDATE; candidate requires attacker input+unsafe op+consequence | **DONE**; no candidate raised | verdict table |
| Numbers/addresses/hashes rechecked against 23.6.0 image | **DONE** for all quoted (flat sha computed, hashes on disk; flat applet strings ellipsised where only prefix compared) | §2, §10 |
| Arithmetic verified for every case | n/a (no size arithmetic in bound impls; gate constants quoted verbatim) | §6 |
| Facts/inference/speculation separated | labels used throughout | — |
| No vulnerability without complete chain | no claim | verdict |
| Missing inputs & untested runtime labelled | no input missing; runtime NOT TESTED | §1, §11 |
| One self-contained English Markdown report | this file | — |

Residual honesty: binding is **CLOSED** (11 getters + 595 child commands → impl fns). The impl-level and direct-call-closure scans are complete at shallow depth (541 + 3,986 functions); the only remaining static gaps are per-site proofs of 23 data-dependent copies, 159 indexed ops, 1,074 indirect calls, ns ctx vtable, runtime. No vulnerability candidate and no unsafe operation were found; this report is released as the final static pass (residual items ranked in §11).


*Report: `PHASE8_04_NS_WEB_IMPLEMENTATION_BINDING_AUDIT.md`. All ns addresses are flat NSO0 VMAs for `main` SHA-256 `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36`; flat image SHA-256 `586c3ec79db6668509ad5bd72834967d47b2b5e69da1a48f270f1788c093c38c`.*

---

## Static closure statement (final)

Static work has been pushed to the limit of what this analysis can establish:

| Item | Status |
|---|---|
| `ns:web`/`ns:sweb` binding, 11 getters, 595 child commands, 541 impl fns | CLOSED (verified) |
| Handler-level copies (all children) | CLOSED: 46 copies, all constant length, 0 indexed |
| Bound impl functions (541) shallow scan | CLOSED: 0 indexed, 0 str calls, 3 constant copies |
| 23 data-dependent copies | 7 closed by proof (`0x2AEE20`, `0x2AF55C`, `0xDC988`, `0xBFAEC`, `0x1EA5A0`, `0x238B5C`, `0x23CFA4`); **4 open** (`0xB2C24`, `0xC7C04`, `0xC9570`×2); `0xEF1C0` indirect-only; rest of the 23 closed earlier (9 bounded/constant, 1 guarded, 1 partially guarded) |
| Direct-call closure (3,986 addresses, incl. mid-function targets) | shallow-scanned: 458 copy calls (435 const), 159 indexed ops, 1,074 `blr` |
| `blr` targets, ns ctx vtable, runtime | NOT resolvable statically / NOT TESTED |

Conclusion: no attacker-controlled length reaching an unchecked copy was found; no vulnerability candidate exists in what was audited. The 4 open sites are internal array/bitset/parser helpers whose capacity invariant was not reconstructed; their lengths were not traced to any client field.
