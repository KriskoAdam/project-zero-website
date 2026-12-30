# PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md

**PHASE 6 TASK 5 — Settings IPC value-to-consumer audit**
Date: 2026-12-30. Static analysis only. Own device / own 23.6.0 firmware dump. No console, emulator, runtime execution, malformed IPC, or untrusted payload was used. No vulnerability, crash, exploit primitive, privilege escalation, or jailbreak is claimed.

**Verdict: `PARTIAL` — NO VULNERABILITY DEMONSTRATED.**
Command IDs, privilege (NPDM ACL) and boundary handling are verified for the four services in the 23.6.0 `settings` binary. A client-supplied value reaches a fixed per-command consumer for all 167 input-bearing commands; 13 of them were examined at instruction level (10 reached a concrete consumer behaviour, 3 have a named first consumer but an unaudited body), the other 154 are traced to the consumer entry address only and are marked `UNRESOLVED` (body not individually audited). Two code paths remain open candidates (`set:sys` cmds 3 and 4 write a fixed 0x100 bytes to a pointer returned by an undecoded framework method; several setters store client values without semantic range checks). Neither has a proven client-controlled pointer/size or a proven unsafe downstream use, so neither is called a vulnerability.

---

## 1. Settings IPC inventory

Binary: `settings` `main` (title `0100000000000009`), 23.6.0 firmware tree, compressed NSO0 293,878 bytes, SHA-256 `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872`, build-id `3fac10e68e9f03152f3fe54db6876ad88bfbb609`. Flat decompressed image 708,936 bytes (`0xAD148`), SHA-256 `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed`. All addresses are flat NSO0 VMAs (`.text` = 0x0). Sections: `.text 0x0–0x78FF4`, `.rodata 0x79000–0xA7468`, `.data 0xA8000–0xAD148`, BSS 0x17AEB8.

### 1.1 Service registration (verified at 0x28AC8–0x28D3C)

| Service | Name string | Register call | Factory object | ProcessMessage | Inner dispatch | Index table | Table type | Base | Max cmd ID | Real cmds | Error/gap slots |
|---|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|
| `set` (ISettingsServer) | 0x8888D | 0x28AC8 | 0xA9598 | 0x28DC0 | 0x28ED0 | 0x8860E | LDRH | 0x28F14 | 17 (0x11) | 14 | 4 |
| `set:cal` (ISettingsCalibration) | 0x88A6E | 0x28B64 | 0xA95A0 | 0x2A220 | 0x2A330 | 0x88632 | LDRH | 0x2A378 | 119 (0x77) | 44 | 76 |
| `set:sys` (ISystemSettingsServer) | 0x89232 | 0x28C00 | 0xA95B8 | 0x2EA20 | 0x2EB30 | 0x8873C | LDRB→B-table | 0x2EB54 | 336 (0x150) | 230 | 107 |
| `set:fd` (ISettingsFactoryData) | 0x8904E | 0x28CB0 | 0xA95A8 | 0x2D380 | 0x2D490 | 0x88722 | LDRB | 0x2D4D4 | 27 (0x1B), cmd 2..27 | 11 | 15 table + cmds 0,1 rejected |

Each registration calls `0x6B290` (ServerManager::RegisterService) with max sessions 1. The `set` object is constructed with vtable `0xA95D0` (`0x2895C`), `set:cal` via `0x8590` (vtable `0xA8040`), `set:sys` via `0x26B30` (vtable `0xA86E8`), `set:fd` via `0x9BB0` (vtable `0xA8410`).

A fifth, unnamed dispatch surface exists at ProcessMessage `0x2E510` → inner `0x2E620` (3 commands: 0,1,2; SFCI magic check at 0x2E540). Its factory pointer `0xA95B0` is referenced only from data at `0xAC348`. No service name binding and no caller reachability were proven; it is **UNRESOLVED** and not counted in the 299 handlers.

### 1.2 Dispatch and framing (verified)

- ProcessMessage copies the raw message pair `{ptr,size}`, requires `size ≥ 0x10`, checks SFCI magic `0x49434653` at offset 0, reads command ID at +8, and hands `{ptr+0x10, size-0x10}` (payload descriptor) as argument `x3` to the inner dispatcher (`0x2EA20`–`0x2EA78` for `set:sys`; identical prologue `0x28DC0`, `0x2A220`, `0x2D380`, `0x2E510`).
- Handler calling convention observed: `x1` = service implementation object, `x2` = request context object (vtable methods used: `+0x10`, `+0x28`, `+0x30`, `+0x40`, `+0x48`), `x3` = payload descriptor `{ptr,size}`, `x8`/`x0` = result slot pointer.
- Inner dispatchers range-check the command ID and use a table (`set`, `set:cal`: halfword offset ×4 + base; `set:fd`: byte offset ×4 + base; `set:sys`: byte offset selects a `B` instruction at base). Out-of-range / gap slots go to the service error handler (`set` 0x2936C, `set:cal` 0x2C4B8, `set:fd` 0x2D808, `set:sys` 0x2EB5C, error code `0x0001BA0A`).
- **`set:fd` correction:** the dispatcher does `sub w9,w4,#2; cmp w9,#0x19; b.hi error` at `0x2D4A4`–`0x2D4B8`. Valid command IDs are therefore **2..27**, indexed by `cmd-2`. Commands 0 and 1 take the error path.
- Every handler has the same result-code filter `and w8,w0,#0x1ff; cmp w8,#0xa; ... cmp w8,#0x64` (checks settings-module error range 800–899 and decides whether to propagate). This filters return codes, not client inputs.
- Each real command dispatches to one fixed implementation vtable slot; the client cannot choose the slot/setting index. `set:sys` impl slots are `0x20 + 8×ordinal` in vtable `0xA86E8`; `set:cal` vtable `0xA8040`; `set:fd` vtable `0xA8410`; `set` vtable `0xA95D0`.

### 1.3 Accepted command IDs (verified from tables)

- `set`: real 0–12 and 17; error 13–16.
- `set:cal`: real 0–12, 14–43, 119; error 13 and 44–118.
- `set:sys`: 230 real IDs (0–4, 7–32, 35–... up to 336; 107 error slots: 5,6,33,34,119,211–220,223–250,253–262,265–281,284–288,290–299,302–305,308–314,316–318,322–323,329–334). Full ID→handler→consumer map is in `PHASE6_05_SETTINGS_IPC_VALUE_TRACE.tsv` (503 rows = 299 real handlers + 204 error rows).
- `set:fd`: real **2, 3, 4, 10, 11, 20, 21, 22, 23, 24, 27**; error cmds 0, 1 (range) and 15 table gaps (5–9, 12–19, 25, 26).
- Totals: 299 real handlers (unique entry addresses: 299; 4 shared error handlers), 202 table error slots, 2 range-rejected IDs (`set:fd` 0, 1).

### 1.4 Value types seen at the boundary

| Service | none (no client value) | raw payload (`x3`) | request `+0x10` | request `+0x40` | Total real |
|---|---:|---:|---:|---:|---:|
| `set` | 5 | 1 | 8 | 0 | 14 |
| `set:cal` | 32 | 2 | 10 | 0 | 44 |
| `set:fd` | 1 | 3 | 7 | 0 | 11 |
| `set:sys` | 94 | 86 | 46 | 4 | 230 |
| **Total** | **132** | **92** | **71** | **4** | **299** |

Raw payload commands read fixed minimum sizes (verified via `subs`/`cbz` guards): 1 byte masked to 1 bit; 4 bytes (u32, 24 commands); 8 bytes (u64, 8 commands); fixed structs of 0x0C, 0x10, 0x18, 0x20, 0x24, 0x28, 0x2C, 0x88 bytes; request `+0x10` commands pass a descriptor/pointer (or pointer+length pair) to the consumer; request `+0x40` commands (82, 93, 263, 300) are output-only getters in the inspected part and carry no client value.

---

## 2. Caller and authorization matrix

Privilege is taken from the NPDM of each caller, not from service naming. NPDM strings were read from the 23.6.0 `main.npdm` files (`PHASE6_05_SETTINGS_EVIDENCE.log`).

| Caller (NPDM) | SHA-256 (main.npdm) | `service_access` entries relevant to Settings | `set` | `set:cal` | `set:fd` | `set:sys` |
|---|---|---|---|---|---|---|
| `systemWeb` applet | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | `set`, `set:sys` | ALLOWED | NOT LISTED | NOT LISTED | ALLOWED |
| `openWeb` applet | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | `set`, `set:sys` | ALLOWED | NOT LISTED | NOT LISTED | ALLOWED |
| `settings` server (service_host) | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` | hosts `set`, `set:cal`, `set:fd`, `set:sys` | host | host | host | host |

Authorization checks inside the settings server and handlers:

- Dispatch checks only `cmd_id ≤ max` and table membership; the same code path is used for every caller. The common first call `[x2]->vtable[0](x2, descriptor_obj)` appears identically at the start of every handler (e.g., `0x28F34`, `0x2A394`, `0x2D528`, `0x2F40C`); its callee body and caller-identity check were **not decoded** (request/framework object). No handler reads a caller PID and no per-command privilege branch was found in the 299 handlers.
- Therefore, for a caller that holds `service_access` to a service, every accepted command ID in §1.3 is reachable at the dispatch level. No per-command authorization distinction between commands was observed.
- Claimed reachable set in this report is limited to **`systemWeb`/`openWeb` → `set` and `set:sys`** (all accepted IDs of those two services); this is proven at NPDM ACL level. Reachability of `set:cal` and `set:fd` from any lower-privileged caller is **not proven** (negative result: not in the two applet NPDMs). Other callers (system modules, applications, other applets) were **not audited**; their privilege is UNKNOWN.
- NPDM ACL proves permission to open the service, not runtime call success. No runtime execution was done.

---

## 3. Value-to-consumer trace table

Authoritative full table: **`PHASE6_05_SETTINGS_IPC_VALUE_TRACE.tsv`** (503 rows: 299 real commands, 204 error/rejected IDs; SHA-256 `d6c1159794b246b86d68d66d37621c535d9db1b781bf0c0e96b069a9dc4ae71c`). Columns: service, cmd, handler, status, input_class, req_input_methods, payload_min_bytes, impl_slot, impl_target, final_consumer, boundary_checks, consumer_check_status, notes.

Coverage split of the 299 real handlers:

| consumer_check_status | count | meaning |
|---|---:|---|
| `no_client_input_value` | 131 | getter/output-only or no client value feeds consumer |
| `getter-no-client-value` | 1 | `set:cal` cmd 0 (see below) |
| `UNRESOLVED_body_not_individually_audited` | 154 | value traced to consumer entry address; consumer body not audited |
| `unresolved-body` | 3 | named commands with known first consumer, body not audited |
| `whitelist` | 1 | `set:sys` cmd 0 |
| `clamped-count` | 4 | `set:sys` cmds 1, 2, 11, 12 |
| `candidate-unknown` | 2 | `set:sys` cmds 3, 4 |
| `masked-bool` | 1 | `set:sys` cmd 8 |
| `struct-no-field-validation` | 1 | `set:sys` cmd 10 |
| `exact-value-no-op` | 1 | `set:fd` cmd 11 |
| **Total** | **299** | |

### 3.1 Deep-traced commands (instruction-level)

| Service/cmd | Handler | Boundary read / check | Consumer path (fixed slot) | Final behaviour observed | Status |
|---|---|---|---|---|---|
| `set:sys` 0 | 0x2EF00 | `payload ≥ 8` (`0x2EF58 subs x8,x8,#8`); `u64 x1=[x9]` (`0x2EF74`) | impl `+0x20` → 0x26BE0 → 0x114E0 → 0x11650 | 8-byte value matched byte-for-byte against 18-entry table at **0x87BD8** (language codes `ja,en-US,fr,de,it,es,zh-CN,ko,nl,pt,ru,zh-TW,en-GB,fr-CA,es-419,zh-Hans,zh-Hant,pt-BR`); no match → error `0x0004E469`; match → proceeds (`0x114F8 tbz w0,#0`) | whitelist |
| `set:sys` 1 | 0x2F070 | request `+0x10` pair; second qword transformed (`0x2F0F8 umulh/ lsr #8`) | impl `+0x28` → 0x26BF0 → 0x11A90(ptr,len) → 0x21980 | `0x11A90` null checks; `0x21980`: `len` made non-negative and clamped to `min(len,0x20)` (`0x21998–0x219C0`); reads records at ptr, field copies by fixed sizes via `0x11270` | clamped-count |
| `set:sys` 2 | 0x2F200 | request `+0x10` pair; `x9 >> 3` (`0x2F28C–0x2F294`) | impl `+0x30` → 0x26C00 → 0x11920(out,ptr,len) → 0x21690 | `0x21690`: `min(len,0x20)` (`0x216E8–0x21708`), fixed-size field copies | clamped-count |
| `set:sys` 3 | 0x2F3D0 | `{ptr=0,size=0x100}` at sp+0x10 (`0x2F3E4–0x2F3F0`); request `+0x10` (`0x2F434–0x2F438`); `x1=[sp+0x10]` | impl `+0x38` → 0x26C10 → 0x280F0(item 1) | only `cbz x0` null test (`0x2810C`); copies **0x100 bytes** from global `0x21C390` to x0 via `0x71270` (`0x28124–0x28134`); `strb wzr,[x19,#5]`; returned size at `[sp+0x18]` is never read | candidate-unknown |
| `set:sys` 4 | 0x2F540 | same as cmd 3 | impl `+0x40` → 0x26C20 → 0x280F0(item 2) | same 0x100-byte copy; w1=2 skips the strb; no capacity check | candidate-unknown |
| `set:sys` 8 | 0x2F810 | `payload ≥ 1` (`0x2F868 cbz x8`); `ldrb w9,[x9]`; `and w1,w9,#1` (`0x2F88C`) | impl `+0x50` → 0x26C40 → 0x137F0 → 0x122F0 | boolean masked to 0/1 before consumer; callback path 0x122F0 | masked-bool |
| `set:sys` 10 | 0x2FB00 | `payload ≥ 0x28` (`0x2FB58`); copies 0x28-byte struct to stack (`0x2FB74–0x2FB8C`) | impl `+0x60` → 0x26C60 → 0x14550 → 0x145B0 → 0x21340 → 0x23630 | `0x14550` reads fields at 0,4,8,0x10,0x14,0x1C,0x20,0x24 (max offset 0x27) and calls `0x145B0`; `0x23630` stores six fixed-size fields (4,4,0xC,0xC,4,4 bytes) via `0x11270` under store lock; **no value-range check observed** | struct-no-field-validation |
| `set:sys` 11 | 0x2FC80 | request `+0x10` pair | impl `+0x68` → 0x26C70 → 0x12010 → 0x220E0 | `0x220E0`: `min(len,0x18)` (`0x220F8–0x2210C`); 0x200-byte elements | clamped-count |
| `set:sys` 12 | 0x2FDF0 | request `+0x10` pair | impl `+0x70` → 0x26C80 → 0x11EC0 → 0x21FE0 | `0x21FE0`: `min(len,0x18)`; 0x200-byte elements | clamped-count |
| `set:sys` 14 | 0x30110 | `payload ≥ 0x10` | impl `+0x80` → 0x26CA0 → 0x14930 | body not audited | unresolved-body |
| `set:cal` 0 | 0x2A378 | no client scalar. Getter called first: impl `+0x20` → 0x8650 → 0x3010 with stack output buffer only (`0x2A39C–0x2A3B4`). Then request `+0x28` returns output buffer {ptr,size} (`0x2A3DC–0x2A3F0`); size `>=0x10`, then `x9 = size-0x16; cmn x9,#7; b.hi` → rejects `0x10..0x15`, accepts every size `≥0x16` (no upper bound); writes 6 bytes at ptr+0x10/+0x14 (`0x2A5F4–0x2A604`) | N/A | no client value enters getter; 6-byte fixed output | getter-no-client-value |
| `set:cal` 10 | 0x2ACB4 | `payload ≥ 4`, `u32` | impl `+0x70` → 0x86F0 → 0x188C0 → 0x122F0 → callback 0x20540 | callback body not audited | unresolved-body |
| `set:cal` 11 | 0x2B358 | `payload ≥ 4`, `u32` | impl `+0x78` → 0x8720 → 0x189F0 → 0x122F0 → callback 0x205E0 | callback body not audited | unresolved-body |
| `set:fd` 11 | 0x2D504 | `payload ≥ 4` (`0x2D534 subs x8,x8,#4`); `ldr w1,[x9]` (`0x2D550`) | impl `+0x40` → 0x9E30 → 0x9A30 | exact checks for 0, 4 (`0x9E38–0x9E40`), then `cmp w0,#1` at `0x9A30`; every other u32 takes `b.ne` and returns 0 (success, no-op). No `w1`-derived index or scaled access in 0x9E30/0x9A30. **Command number is 11 (0x2D504), not 9** | exact-value-no-op |

### 3.2 Other input-bearing commands

The remaining 154 input-bearing commands are traced in the TSV to handler, boundary-minimum check, impl slot, impl target and final consumer entry address (thunks such as `0x26Cxx` carry a fixed setting/item ID and branch to a unique per-setting consumer; set:sys has 225 distinct final consumer functions, set:cal 44, set:fd 11). Their consumer bodies were **not** individually audited and are marked `UNRESOLVED`. No claim in this report depends on them.

Examples of consumer entries present in the TSV: `set:sys` 16/59/151/153 → 0x122F0; `set:sys` 19 → 0x15220; `set:sys` 21 → 0x13820; `set:sys` 22 → 0x13970; `set:sys` 24 → 0x13D70; `set:sys` 26 → 0x166B0; `set:sys` 182/184 → 0xF390; `set:cal` 8 → 0x3D30; `set:cal` 14 → 0x4330; `set:cal` 19 → 0x5080; `set:fd` 10 → 0x2DEE0 path; `set:fd` 20 → 0x2D5DC path; `set:fd` 24 → 0x2D730 path.

---

## 4. Validation-versus-consumer-assumption matrix

| Value class / path | Boundary validation (handler) | Consumer assumption (fixed consumer) | Match? |
|---|---|---|---|
| `set:sys` cmd 0: 8-byte language code | size ≥ 8 only | consumer requires membership in 18-entry table at 0x87BD8, else error 0x4E469 | **MATCH** — boundary size check + consumer semantic whitelist |
| `set:sys` cmd 8: boolean | size ≥ 1, `ldrb`, `and w1,w9,#1` | consumer receives 0/1 only | **MATCH** — masked at boundary |
| `set:sys` cmd 10: 0x28-byte struct | size ≥ 0x28, full 0x28 bytes copied to stack | consumer copies fixed field offsets 0..0x27 and stores them by fixed sizes; assumes only that 0x28 bytes exist | **SIZE MATCH; NO VALUE VALIDATION** at boundary or in 0x14550/0x23630 |
| `set:sys` cmds 1, 2, 11, 12: pointer + count from request `+0x10` | handler passes pair; count converted from second qword (`>>3` for cmd 2, magic multiply for cmd 1/2; cmd 11/12 use raw second qword) | consumer clamps count to 0x20 (cmds 1/2) or 0x18 (cmds 11/12) and reads record fields at fixed offsets from ptr | **COUNT BOUNDED; SOURCE BUFFER LENGTH UNKNOWN** — framework `+0x10` contract not decoded; if it returns a pointer to fewer bytes than count×element, consumer would read past it |
| `set:sys` cmds 3, 4: pointer from request `+0x10` with `{0,0x100}` | handler drops returned size; passes only `[sp+0x10]` | consumer `0x280F0` checks only non-null and writes 0x100 bytes | **MISMATCH (potential)** — no capacity check; pointer provenance/size UNRESOLVED |
| `set:cal` cmd 0: output buffer length | request `+0x28` {ptr,size}; accepts any size ≥ 0x16 (no upper bound) | consumer writes only fixed 6 bytes at +0x10/+0x14 within size ≥ 0x16 | **MATCH** — no client scalar; fixed write within accepted size |
| `set:cal` cmds 10, 11: u32 | size ≥ 4 | callback 0x20540 / 0x205E0 body not audited | **UNRESOLVED** |
| `set:fd` cmd 11 (0x2D504): u32 | size ≥ 4 | `0x9E30`: only exact values 0/4/1 dispatch; all others return success no-op; no indexing | **MATCH (no memory-safety use)** — anomaly: out-of-set values succeed silently |
| Other 154 input-bearing commands | size guard / request method; no per-value check found in handler | consumer body not audited | **UNRESOLVED** |

---

## 5. Persistent-value analysis

- Verified write path for inspected setters: client value → handler → impl slot → consumer → `0x11270` (field write helper) and `0x10B40` (field read helper); `0x11270` tail-calls `0xE810` then `0xE550` (settings field store) and `0x10B40` calls `0xE810`/`0xE610`. Calls are wrapped by mutex operations `0x64C70`/`0x64C80` on a store lock object (e.g., `0x21B0C42`; `0x145B0`, `0x114E0`, `0x122F0`, `0x18928`).
- Persistent storage identity: the `settings` module contains save-data/fs code strings (`WriteSaveDataFileSystemExtraData` 0x79741, `CommitImpl` 0x79639, `MountSystemSaveData` 0x7965C, `OpenSystemDataUpdateEventNotifier` 0x796DD, `SetSaveDataFlags` 0x7932D), and the constructor allocates per-field state. The exact commit/save trigger after a field write (immediate, deferred, or on shutdown) was **not traced**; persistence is **INFERRED**, not proven per command.
- Cross-privilege flow: web applets (`systemWeb`, `openWeb`) hold `service_access` to `set:sys` and `set` and can invoke every accepted setter of those services. Values accepted without semantic checks (e.g., `set:sys` cmd 10 struct fields; the 154 unaudited setters) are stored in the system settings store, which is later read by other system components (same-service getters and other privileged modules). Whether any privileged reader uses a stored value as an index/size/pointer without re-validation is **UNKNOWN** — those readers are outside the `settings` binary and were not audited. No cross-privilege consequence is claimed.
- `set:sys` cmd 0 is the one inspected persistent setter with a semantic whitelist; arbitrary language codes are rejected before storage.

---

## 6. Race and partial-update analysis

Static only; no runtime concurrency test was performed.

- Single-field writes (`0x11270` under store mutex) are serialized per field. No torn single field was found.
- Multi-field struct setter (`set:sys` cmd 10 → `0x14550` → `0x145B0` → `0x21340` → `0x23630`): `0x23630` issues six separate `0x11270` writes and returns on the first error (`cbnz w0`), so an internal failure mid-struct leaves earlier fields updated and later fields stale → **partial update possible on error (INFERRED)**. Whether the outer lock in `0x145B0`/`0x21340` makes the group atomic with respect to readers was not proven (the helpers take their own lock per call).
- Counted-array setters (`set:sys` cmds 1, 2, 11, 12): consumers loop and call `0x11270` per element, returning on first error (`0x21980`, `0x21690`, `0x220E0`, `0x21FE0`) → **partial array update possible on error (INFERRED)**. No rollback path observed in the inspected range.
- Validation-vs-use race: validation happens in the same handler/consumer call (cmd 0 whitelist, cmd 8 mask) before the locked write; no check-then-store window was observed for those. For the 154 unaudited commands no race conclusion is made (UNRESOLVED).

---

## 7. Candidate vulnerabilities or exact closure reasoning

### Candidate C1 — fixed 0x100-byte write to request `+0x10` pointer (`set:sys` cmds 3 and 4)
- Caller control: web applet can call `set:sys` cmd 3/4 (NPDM ACL proven).
- Reachable unsafe use: **UNPROVEN**. Handler builds `{ptr=0,size=0x100}`, calls request-context vtable `+0x10` (`0x2F434`/`0x2F5A4`), then passes only `[sp+0x10]` to `0x280F0`, which requires only non-null and writes 0x100 bytes from global `0x21C390`. The semantics of the request-context `+0x10` method (does it return a pointer to a framework-owned buffer of ≥0x100 bytes, a copy of client data, or a client-chosen address?) are not decoded; the handler's ignoring of the returned size is a real static gap, but the client's ability to make the pointer point to fewer than 0x100 writable bytes is not shown.
- Consequence: not demonstrated.
- Closure: resolve the framework request-object type/vtable and the `+0x10` implementation (outside the decoded range), then re-check whether size is a capacity guarantee. Status **candidate / UNKNOWN**.

### Candidate C2 — unvalidated struct fields persist (`set:sys` cmd 10 and 154 unaudited setters)
- Caller control: proven for `set:sys` cmd 10 (ACL); arbitrary field values up to the 0x28-byte struct are stored via fixed copies with no semantic checks.
- Reachable unsafe use: **UNPROVEN**. No indexing, pointer use, or size computation from these fields was found in the audited consumer (`0x14550`/`0x23630` only copy fixed sizes to fixed store keys). Unsafe behaviour would require a downstream privileged reader with an unchecked assumption; not audited.
- Closure: audit readers of these store keys outside the settings module. Status **candidate / UNKNOWN**.

### Candidate C3 — counted pointer reads rely on request `+0x10` pairing (cmds 1, 2, 11, 12)
- Counts are clamped (`min(len,0x20)` / `min(len,0x18)`), which prevents an unbounded loop. However the consumer does not itself know the byte length of the source buffer; it trusts the handler's conversion of the second qword to an element count. If the request method returns a buffer shorter than `count × element size`, the fixed-offset reads would go out of bounds. The request method contract and the element/divisor relation were not decoded, and the handler uses a size-derived conversion (e.g., `>>3` at `0x29490`), which is consistent with a count derived from actual byte size. Status **UNRESOLVED**, no defect claimed.

### Exact closure for the rest
- `set:sys` cmd 0: boundary size guard + consumer whitelist match; arbitrary input rejected. Closed.
- `set:sys` cmd 8: value masked to 1 bit before consumer. Closed.
- `set:cal` cmd 0: no client value enters getter; accepted length domain `≥0x16` is safe for the fixed 6-byte write at +0x10/+0x14 within the output buffer. Closed (no client-controlled scalar; prior over-claim corrected).
- `set:fd` cmd 11 (0x2D504): arbitrary u32 either dispatches exact values 0/4/1 or returns success as a no-op; no memory use. Closed as no memory-safety path (silent-success behaviour noted).
- 154 input-bearing commands: value traced to consumer entry; consumer body not audited → **UNRESOLVED**, not claimed safe or vulnerable.

---

## 8. Corrections to earlier reports

Prior inputs used (recovered from local git history `.pz_tmp/repo`, HEAD `9beb02d`):
`reports/ipc-settings-dispatch/IPC_SETTINGS_DISPATCH.md` (17,988 B, SHA-256 `e51448be9ab3d4fa879d0af654b960f33397de80e27d045a813bff384b5e32fd`) and `reports/settings-value-range-internal/SETTINGS_VALUE_RANGE_INTERNAL.md` (14,519 B, SHA-256 `820ad4317ba030e79d254504046e0cd0ffdb9caf6ce9947dc905f1c9736b82f8`). No prior file was modified.

1. **`set:fd` command numbering is wrong in both prior reports.** The dispatcher (`0x2D4A4`–`0x2D4B8`) subtracts 2 from the command ID and rejects `w9 > 0x19`. Valid IDs are **2..27**; commands 0 and 1 take the error path 0x2D808. Real commands are **2, 3, 4, 10, 11, 20, 21, 22, 23, 24, 27**. Earlier tables listed real command IDs `0,1,2,8,9,18,19,20,21,22,25` — every entry is shifted by −2. Consequently the widely quoted `set:fd` cmd 9 handler `0x2D504` is really **cmd 11**; the analysis of `0x2D504`/`0x9E30` in `SETTINGS_VALUE_RANGE_INTERNAL` §2 remains instruction-accurate but is mislabelled cmd 9 instead of cmd 11. Max command is 27, not 25.
2. **`set:cal` cmd 0:** verified independently: getter is called with a stack output buffer before any payload access (`0x2A39C–0x2A3B4`); length check is `cmp x9,#0x10` then `sub x9,x9,#0x16; cmn x9,#7; b.hi` → rejects 0x10–0x15, accepts every size ≥0x16 with no upper bound. Prior `IPC_SETTINGS_DISPATCH` §Table 3 statement that a “setting key value” is read from the client is unsupported; `SETTINGS_VALUE_RANGE_INTERNAL` already corrected it and I confirm its correction.
3. **`set:fd` `0x2D554` call sequence:** verified `0x2D54C ldr x8,[x20]; 0x2D550 ldr w1,[x9]; 0x2D554 ldr x8,[x8,#0x40]; 0x2D558 blr x8` (settings-impl vtable slot +0x40). Confirms `SETTINGS_VALUE_RANGE_INTERNAL` correction to `IPC_SETTINGS_DISPATCH`.
4. **`set:sys` cmd 3:** `[sp+0x10]` is produced by request-context vtable `+0x10` (`0x2F434`), not proven to be a client scalar; consumer is `0x280F0` with only a null check. Confirms `SETTINGS_VALUE_RANGE_INTERNAL` and invalidates the earlier “unchecked setting value passed to setter” wording.
5. **“Input validation at the IPC boundary: buffer bounds only; no value-range checks” is incomplete.** `set:sys` cmd 0 performs a consumer-level whitelist over the 8-byte value (`0x11650`, table `0x87BD8`), and `set:sys` cmd 8 masks the input byte to 1 bit at the handler (`0x2F88C`). Counted-array consumers clamp element counts. The correct statement: per-value checks are inconsistent and missing in many inspected setters, not universally absent.
6. **Prior “getter/setter pairs, even=get, odd=set” generalization is not verified and is not relied on.** Observed set:sys cmd 0 is an input setter (or validated-value command) while cmd 1–4 are also input commands; classification varies. Treat as unsupported.
7. **Applet access claim upgraded from string reference to ACL proof:** both `systemWeb` and `openWeb` NPDMs list `set` and `set:sys` in `service_access`; neither lists `set:cal` or `set:fd`. String references in applet binaries alone were not treated as permission proof.
8. **Base interface:** prior report called `0x2E510`/`0x2E620` “not a named service”. It is still referenced from data (`0xA95B0` → `0xAC348`). It is recorded here as a real dispatch surface with 3 commands and **UNKNOWN** reachability, not excluded.
9. **Unverified prior claim:** “identical binary in 23.5.0 and 23.6.0” was not re-verified in this task (only the 23.6.0 artifact was hashed and decoded).
10. **`set`/`set:cal` share vtable `0xA8040`?** Static evidence: `0x8650` (slot +0x20 of 0xA8040) occurs only at `0xA8060`, and both `set` cmd 0 and `set:cal` cmd 0 call impl `+0x20` with a getter pattern. The `set` object later registers with vtable `0xA95D0` in the constructor at `0x2895C`; the exact object passed to each handler for `set` vs `set:cal` was not fully reconciled. Recorded as **PARTIAL**; `set` consumer targets in the TSV use `0xA95D0`.

---

## 9. Remaining unknowns

- Request-context object vtable method semantics (`+0x10`, `+0x28`, `+0x30`, `+0x40`, `+0x48`) were not decoded; source-buffer length/capacity guarantees for request `+0x10` inputs are UNKNOWN.
- Consumer bodies for 154 input-bearing commands were not audited (full list and entry addresses in the TSV).
- Named unresolved bodies: `set:sys` cmd 14 (→0x14930), `set:cal` cmd 10 (→callback 0x20540), `set:cal` cmd 11 (→callback 0x205E0).
- `set` service (14 commands): handler→vtable slots mapped; consumer bodies not individually audited.
- Base dispatch surface `0x2E510`/`0x2E620`: caller reachability and service binding UNKNOWN.
- Persistent commit timing/path and downstream privileged readers of stored settings values (outside the settings module): UNKNOWN.
- Other callers' NPDM ACL (system modules, applications) not audited. Negative result only for the two web applets.
- `set:cal`/`set:fd` reachability from any untrusted caller: not proven.
- 23.5.0 binary identity and Nintendo signature/authenticity: NOT TESTED. Physical-console attribution: UNKNOWN.
- No runtime test, no console, no emulator, no malformed IPC was used.

---

## 10. Evidence and provenance

### 10.1 Artifacts (hashes computed in this task; full log in `PHASE6_05_SETTINGS_EVIDENCE.log`)

| Artifact | Bytes | SHA-256 | Notes |
|---|---:|---|---|
| `settings/main` (23.6.0, compressed NSO0) | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` | SHA-256 verified to equal prior report value; NSO0 build-id `3fac10e68e9f03152f3fe54db6876ad88bfbb609` |
| flat decompressed `settings` image | 708,936 | `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` | matches prior report flat hash; generated with `settings_nso.py` (lz4.block) |
| `settings/main.npdm` | 1,000 | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` | service_host `set,set:cal,set:fd,set:sys` |
| `systemWeb/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` | service_access includes `set`, `set:sys` |
| `openWeb/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` | service_access includes `set`, `set:sys` |
| `PHASE6_05_SETTINGS_IPC_VALUE_TRACE.tsv` | 46,999 | `d6c1159794b246b86d68d66d37621c535d9db1b781bf0c0e96b069a9dc4ae71c` | authoritative 503-row trace table |
| `PHASE6_05_SETTINGS_EVIDENCE.log` | — | `c3e42ada92029f6fd42a10099827b2baacb5fa1bd58546cee75a64cf9f2512b3` | hash log |
| `IPC_SETTINGS_DISPATCH.md` (prior, git `9beb02d` `reports/ipc-settings-dispatch/`) | 17,988 | `e51448be9ab3d4fa879d0af654b960f33397de80e27d045a813bff384b5e32fd` | exact blob extracted from local git history |
| `SETTINGS_VALUE_RANGE_INTERNAL.md` (prior, git `9beb02d` `reports/settings-value-range-internal/`) | 14,519 | `820ad4317ba030e79d254504046e0cd0ffdb9caf6ce9947dc905f1c9736b82f8` | exact blob extracted from local git history |

Local firmware path: `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\Firmware_23.6.0\titles\0100000000000009_settings\Program\e45f3f977092659c79e69562cd029efd.nca\section0\main`.

### 10.2 Methods and reproducibility

- Decompression: NSO0 segment slices (text `0x109..0x35F42`, rodata `0x35F42..0x45D77`, data `0x45D77..EOF`) with `lz4.block`; flat image verified by SHA-256.
- Disassembly: Capstone 5.0.7 AArch64, whole `.text` (123,901 instructions including 2 skipdata entries), CFG walker, per-handler classifier for request-context vs impl-vtable slots (`analyze.py`, `classify.py`, `build_trace.py`).
- Address convention: every address in this report is a flat decompressed NSO0 VMA (`.text` = 0x0). No ELF/NRO/KIP offset is mixed in.
- Identity layers: archive identity VERIFIED locally by hashes; internal build consistency INFERRED for `settings` from firmware tree/CNAS metadata (no `buildinfo.dat` checked for this title); Nintendo authenticity NOT TESTED; physical-console attribution UNKNOWN.
- Prior reports were read from the local repository's own history (working tree HEAD `9beb02d`, which reports itself as 217 commits behind `origin/main`); exact paths were used, no substitutes.
- Supporting scripts and TSV are read-only analysis artifacts; no firmware or repository file was modified.

---

## 11. Self-review

Checklist against the original task prompt:

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Inventory services, interfaces, commands, value types | DONE | §1 tables (4 services, 299 real handlers, 503 TSV rows); base surface noted |
| 2 | For each command: caller privilege, authorization, input structure, output structure | PARTIAL | §2 proves ACL for `set`/`set:sys` from web applets; per-command input class in §1.4/TSV; output structures not fully decoded; other callers UNKNOWN |
| 3 | Trace every variable-length, counted, indexed, enum, boolean, string, numeric value to final consumer or mark unresolved | PARTIAL | §3 + TSV: 299/299 traced to consumer entry; 10 input-bearing commands reached concrete consumer behaviour; 154 input-bearing + `set` 14 + 3 named bodies marked UNRESOLVED |
| 4 | Compare boundary validation with consumer assumptions explicitly | DONE | §4 matrix |
| 5 | Check integer range, signedness, truncation, enum, string termination/encoding/length/count/index | PARTIAL | Done for cmds 0,1,2,3,4,8,10,11,12, `set:cal`0/10/11, `set:fd`11; other 154 UNRESOLVED; string termination inside callbacks not checked |
| 6 | Identify persistent values later consumed by more privileged component | PARTIAL | §5: persistent store write path for inspected setters verified; downstream privileged readers UNKNOWN |
| 7 | Race conditions between validation, storage, notification, consumption | PARTIAL | §6 static reasoning; no runtime test; no notification path traced |
| 8 | Error paths for partial updates/inconsistent state | PARTIAL | §6: inferred partial struct/array writes on helper error; no rollback found in inspected range |
| 9 | Reconcile prior Settings reports; correct unsupported privilege/reachability claims | DONE | §8 items 1–10 |
| 10 | Caller privilege proven for every claimed reachable command | DONE (scoped) | Claim limited to NPDM ACL of web applets → `set`, `set:sys` (§2); no other caller claimed |
| 11 | No vulnerability claimed without caller control, reachable unsafe use, consequence | DONE | §7: C1–C3 marked candidates/UNRESOLVED, no vulnerability/exploit/jailbreak claim |
| 12 | Static only; no untrusted payload; own device/dump | DONE | No runtime/console/emulator used |
| 13 | Separate confirmed facts, strong inferences, speculation | DONE | Inline labels: VERIFIED, INFERRED, UNKNOWN, candidate |
| 14 | Exact functions, addresses, offsets, evidence files, hashes/provenance; verdict at top | DONE | §1–§10, evidence log, hashes |
| 15 | Negative results marked clearly | DONE | `set:cal`/`set:fd` not in applet ACL; no per-command auth found; no value checks in `0x14550`/`0x23630`; `set:cal` 0 accepts ≥0x16; `set:fd` 11 out-of-set no-op; 23.5.0 not verified |
| 16 | Self-review verifying every address/hash against actual binary; honest non-analysis | PARTIAL | Addresses verified by Capstone on local flat image (`aff514ad...`); prior-report claims not re-derived are labelled; `set` consumer bodies, 154 consumers, request-object methods, 0x2E510 reachability not analysed |
| 17 | Verdict matches evidence | DONE | `PARTIAL — NO VULNERABILITY DEMONSTRATED`; matches unresolved consumer bodies and candidates |
| 18 | Fix what can be fixed; list what cannot openly | DONE | §8 corrected `set:fd` numbering and earlier over-claims; §9 lists all unknowns |
| 19 | Required output filename | DONE | `PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md` at workspace root |

Self-review result: 12 DONE, 7 PARTIAL, 0 MISSING. The PARTIAL items are evidence limits (unresolved consumer bodies, framework request methods, runtime/downstream readers) and are stated in §7–§9; they are not hidden gaps.

