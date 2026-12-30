# PHASE7_03 — LP2P Fixed-Copy Bounds and Reachability (23.6.0 `ldn`)

## 1. Summary verdict

| Command | Destination copy | Destination capacity proven? | Retail reachable in 23.6.0? | Verdict |
|---|---|---|---|---|
| `0x200` | fixed `0x200` into server-owned task buffer | Yes (`0x358` allocation, copy at `+0x28..+0x227`) | No caller found in the only ACL holder (`photoViewer`) | **CLOSED** |
| `0x300` | fixed `0x200` into server stack buffer, then `0x200` into server task buffer | Yes (server stack `0x200`, server task `0x358`) | Yes (code path in `photoViewer` at `0x601020`) | **CLOSED** |
| `0x120` | fixed `0x200` to client pointer `ptr0` | No capacity check in handler | No caller found in `photoViewer` | **NOT REACHABLE** (PARTIAL weakness if reached) |
| `0x128` | fixed `0x200` from `ptr1` to `ptr0` | No capacity check in handler | No caller found in `photoViewer` | **NOT REACHABLE** (PARTIAL weakness if reached) |
| `0x138` | fixed `0x100` to client pointer `ptr0` | No capacity check in handler | No caller found in `photoViewer` | **NOT REACHABLE** (PARTIAL weakness if reached) |

No command is rated **CANDIDATE** or **CONFIRMED VULNERABILITY**. For `0x120`, `0x128`, and `0x138`, the destination-capacity contract is not proven and the retail caller path is not proven. Both conditions are needed before a vulnerability claim. The source lengths of `0x200` and `0x300` are not checked either, but the affected buffers are server-owned; that is a read issue, not a proven unsafe write.

All requested input reports and `LP2P_REMAINING_COMMANDS_WIRELESS.md` are **absent** from the workspace and the firmware tree. Their contents are unavailable. **SOURCE-REPORTED**: none of the findings below use those reports as evidence. All findings below come from the 23.6.0 binaries named in Section 2.

---

## 2. Artifact identity and provenance

| Artifact | Path | Size | SHA-256 |
|---|---|---|---|
| `ldn` NSO (`section0/main`) | `Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| `ldn` NPDM | `.../d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main.npdm` | — | `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |
| Flat `ldn` image (used for all `ldn` addresses) | `cert_callback_analysis/ldn_23.6.0.image` | 1,002,376 | `2f115bc0ce0c947a1907371016d112082ee2fc06b2fdfe737af855a76b535f0b` |
| `photoViewer` NSO (`section0/main`) | `Firmware_23.6.0/titles/010000000000100d_photoViewer/Program/aa9a47bbb58a33731a3b92bc27fcaf9c.nca/section0/main` | 9,122,084 | `58e0cd0f78304621eca2d88c14b25229b9b782c93a09d8de1db8c0e9ad7ee888` |
| `systemWeb` NPDM | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm` | — | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| `openWeb` NPDM | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main.npdm` | — | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |

- **Verified**: `ldn` NSO SHA-256 equals the expected value `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436`.
- `ldn` NSO build ID: `d8d2159043dc628fb5362ad5fd0b95836fef9849000000000000000000000000`.
- `photoViewer` NSO build ID: `3f4277a38df90d4bed3a77b5d46502afb4b1b153...` (prefix recorded; full value not re-printed here).
- Flat `ldn` image layout: text `0x0..0xb1864`, rodata at `0xb2000`, data at `0xe9000`; BSS `0x12f478`. All `ldn` addresses are module-relative.
- Segment hashes of the decompressed `ldn` image:
  - seg0: SHA-256 `d5199ca409cc8ac7312f53aff6cff93e76383aeefe913a518fb03fcffb0d1126`
  - seg1: SHA-256 `adec9ddafab6acd535cab950744ff032946c2c85876db9718b1cab08f7fbe3e7`
  - seg2: SHA-256 `205ce6ea129e3e5c26aca4132b0c43930e5af36b3f3c9f96d5becf7f0cd602e0`
- **Scope**: static analysis only. No payloads, no runtime injection, no untrusted input. Only the named local firmware dump was read.

---

## 3. Five-command table (binary facts)

`lp2p:app` and `lp2p:sys` share the root handler `0x927a0` and the two object handlers `0x92ce0` and `0x93a30`. Command dispatch:
- `0x92ce0` parses the SFCI header (`magic 0x43495346`, command at `[buf+8]`) and dispatches via `0x92df0`: `0x200 -> 0x931e0`, `0x300 -> 0x933b0`.
- `0x93a30` uses jump table `0xbe500`: `0x120 -> 0x94610`, `0x128 -> 0x94780`, `0x138 -> 0x948f0`.

| Cmd | Handler | Static metadata | Context slot (`+0x28 = 0x231a0`) | Copy evidence | Destination | Destination capacity check | Client builder (photoViewer) |
|---|---|---|---|---|---|---|---|
| `0x200` | `0x931e0` | `0xbe740` (`+2=0x14`, `+5=2`, template bytes `0x19,0x22`) | response header `0x14`, 2 descriptors | `0x96b40` calls `0xaa050(dst=task+0x28, src=ptr0, n=0x200)`; copy at `0x96be8` | server task buffer (`0x358` alloc) | Yes: task size `0x358`, copy uses `+0x28..+0x227` | ISfService vtable `0x84b4a0` slot `+0x28` = `0x229460` -> `0x229590`; no wrapper/caller found |
| `0x300` | `0x933b0` | `0xbe762` (`+2=0x10`, `+5=1`, template byte `0x31`) | response header `0x10`, 1 descriptor | `0x97bd0` `memmove(sp+0x18, ptr0, 0x200)` at `0x97bfc`; `0x96d8c` `memmove(task+0x28, sp+0x18, 0x200)` | server stack `0x200`, then server task `0x358` | Yes: stack alloc `0x200`, task alloc `0x358` | ISfService slot `+0x30` = `0x229490` -> `0x229770`; wrapper `0x228b40`, called at `0x601020` |
| `0x120` | `0x94610` | `0xbe93e` (`+2=0x10`, `+5=1`, template byte `0x32`) | response header `0x10`, 1 descriptor | `0x98c40` `memmove(ptr0, monitor+0x130, 0x200)` at `0x98c74` | client pointer `ptr0` | No; `len0` ignored | ISfServiceMonitor vtable `0x84b5e8` slot `+0x50` = `0x22a1a0` -> `0x22a410`; no wrapper/caller found |
| `0x128` | `0x94780` | `0xbe960` (`+2=0x10`, `+5=2`, template bytes `0x32,0x31`) | response header `0x10`, 2 descriptors | `0x97bd0` `memmove(ptr0, ptr1, 0x200)` at `0x97bfc`; validation runs after the copy | client pointer `ptr0` | No; `len0` and `len1` ignored | Monitor slot `+0x58` = `0x22a1b0` -> `0x22a5c0`; no wrapper/caller found |
| `0x138` | `0x948f0` | `0xbe9a4` (`+2=0x10`, `+5=1`, template byte `0x1a`) | response header `0x10`, 1 descriptor | `0x98e10` `memmove(ptr0, monitor+0x330, 0x100)` at `0x98e44` | client pointer `ptr0` | No; `len0` ignored | Monitor slot `+0x68` = `0x22a1e0` -> `0x19c440`; no wrapper/caller found |

Reply-length checks in the handlers (`0x10` minimum, `0x14` for `0x200`, and `0x1d00a` on `(len & ~3) == 0x10`) apply to the client's reply buffer descriptor. They are not checks of the request/input `ptr0`/`ptr1` capacity.

---

## 4. Request-context contract (`0x231a0`)

Context construction:
- `0x23970` / `0x23fd0` -> `0x21ee0` -> `0x21c70` builds the context on the stack at `sp+0x10` with vtable `0xe9d60`.
- `0x21a90` reads `TPIDRRO_EL0` (thread TLS / IPC message buffer pointer) and passes it as `x3`, with `x4=0x100`.
- Context fields:
  - `ctx+0x38` = server-owned per-thread TLS IPC buffer pointer (`0x100` bytes)
  - `ctx+0x40` = `0x100` (hard-coded buffer capacity)
  - `ctx+0x10` = parsed request-header struct pointer
  - `ctx+0x48` = static command metadata pointer
- Vtable `0xe9d60` slots: `+0=0x22b40`, `+8=0x22e10`, `+0x10=0x22e30`, `+0x18=0x23090`, `+0x20=0x21ed0`, `+0x28=0x231a0`, `+0x30=0x232e0`, `+0x38=0x233c0`, `+0x40=0x234a0`, `+0x48=0x23590`, `+0x50=0x2410`.

Method behaviour:
- `0x22b40`: parses/validates the CMIF descriptor template from static metadata (`ctx+0x48`). Error `0x3480b`. No pointer mapping or writability check.
- `0x22e30`: decodes 12-byte descriptors in the TLS message buffer into 16-byte `{value, len}` pairs in the caller array. It uses template flags from `ctx+0x52`. Errors `0x11a0b` / `0x3480b`, or calls `0x2200`. It does not validate that the decoded pointer is writable or that the mapping is large enough. The decoded lengths are ignored by the five handlers, except for the reply-length checks.
- `0x231a0` (the requested method):
  - Reads `ctx+0x38` (TLS buffer) and `ctx+0x4a` = metadata+2 (`0x14` for `0x200`; `0x10` for `0x300`, `0x120`, `0x128`, `0x138`).
  - Reads byte `ctx+0x2f` from the out qword produced by `0x23670`.
  - Reads `ctx+0x4f` = metadata+7 and `ctx+0x51` = metadata+9.
  - Calls `0x23670` to build a response header into `ctx+0x18..+0x33`.
  - Memsets `align4(ctx+0x4a) + 0x10` bytes at `ctx+0x38 + ctx+0x2f*4`.
  - Writes the response header at `ctx+0x38` and an optional word at `+8`.
  - Returns `{align16(ctx+0x38 + ctx+0x2f*4 + 0xf), u16[ctx+0x4a]}`.
  - **Confirmed**: it does not compare the computed write extent with `ctx+0x40` (`0x100`). **Confirmed**: the static metadata bounds the write extent to at most `0x24` bytes, so the write fits the `0x100`-byte TLS buffer. This is not a demonstrated overflow.
  - **Confirmed**: `0x231a0` does not validate client-provided pointers or their mapped capacity. Zero or unknown capacity is not rejected here.
- `0x232e0`: writes response descriptor words into `ctx+0x38` using the offset in `ctx+0x2b` (from the packed value at `0x15f40`), bounded by the template counts.

**Inferred** (not proven from `ldn` alone): the kernel may present client buffer descriptors as either client VA or kernel-mapped server VA, and may round mappings to page size. This affects whether a decoded pointer can refer to a mapping smaller than the fixed copy size.

---

## 5. Caller and ACL analysis

### 5.1 Structured NPDM ACL (verified)

- `ldn` NPDM: hosts `["lp2p:app","lp2p:m","lp2p:sys"]`, accesses `[]`. Its `ldn` hosts are `["ldn:m","ldn:s","ldn:u"]`.
- `systemWeb` (`0100000000001042_systemWeb`): hosts `[]`, accesses `["lp2p:m"]` only.
- `openWeb` (`0100000000001043_openWeb`): hosts `[]`, accesses `["lp2p:m"]` only.
- The reported N/N ACL for `lp2p:app` and `lp2p:sys` is confirmed: neither title grants those hosts.
- Across all 16 titles whose NPDM contains `lp2p:`: only `photoViewer` accesses `lp2p:sys`; 14 applets access `lp2p:m` only; no title accesses `lp2p:app`. Token/string presence alone was not used as authorization proof.
- `lp2p:m` does not expose the same five paths: root `0x94d70` accepts only command `0`; object handler `0x95090` supports `0x140`, `0x120`, and `0`, with different handlers (`0x120 -> 0x95400`, `0x140 -> 0x95218`). It does not expose `0x200`, `0x300`, `0x128`, `0x138`, or the monitor objects `0x92ce0` / `0x93a30`.

### 5.2 `photoViewer` LP2P client (only retail ACL holder)

- Strings `lp2p:sys` at `0x6f09e0` and `lp2p:app` at `0x6f09e9`.
- `0x228cf0` (via `0x228cc0`) opens `lp2p:sys` via sm (`0x218950`), falls back to `lp2p:app`, and builds an `ISfServiceCreator` proxy. Creation helper `0x2289b0` runs at `0x5ff6c0`, creates the service and monitor objects, and stores them in globals `0x922800` (`ISfService`) and `0x922808` (`ISfServiceMonitor`).
- Client vtables:
  - `ISfServiceCreator` `0x84b390`: `0x2290a0` (create service), `0x229150` (create monitor)
  - `ISfService` `0x84b4a0`: `+0x28=0x229460`, `+0x30=0x229490`, `+0x38=0x2294a0`, `+0x40=0x2294b0`, `+0x48=0x2294d0`, `+0x50=0x229520`, `+0x58=0x229570`, `+0x60=0x229580`
  - `ISfServiceMonitor` `0x84b5e8`: `+0x28=0x22a130`, `+0x30=0x22a140`, `+0x38=0x22a150`, `+0x40=0x22a160`, `+0x48=0x22a180`, `+0x50=0x22a1a0`, `+0x58=0x22a1b0`, `+0x60=0x22a1d0`, `+0x68=0x22a1e0`, `+0x70=0x22a1f0`, `+0x78=0x22a200`, `+0x80=0x22a210`

Command IDs in the client builders (verified from the header stores):
- `0x229460`: passes `w5=0x200`, `w6=0x200`; `0x229590` stores `w6=0x200` as the SFCI command ID; template byte `0x19`.
- `0x229490`: passes `w2=0x200`, `w3=0x300`; `0x229770` stores `w3=0x300`; template byte `0x31`.
- `0x22a1a0`: passes `w2=0x200`, `w3=0x120`; `0x22a410` stores `w3=0x120`; template byte `0x32`.
- `0x22a1b0`: passes `w2=0x200`, `w4=0x200`, `w5=0x128`; `0x22a5c0` stores `w5=0x128`; template bytes `0x32,0x31`.
- `0x22a1e0`: passes `w2=0x100`, `w3=0x138`; `0x19c440` stores `w3=0x138`; template byte `0x1a`.

Wrapper and caller scan for globals `0x922800` / `0x922808` (entire `photoViewer` text):
- References to `0x922800`: init store/load at `0x2289c4`, `0x228aa4`, `0x228ab0`, `0x228ab4`; wrapper `0x228b40` (`+0x30`, cmd `0x300`); wrapper `0x228b60` (`+0x50`, cmd `0x608`); wrapper `0x228ba0` (`+0x68`, `0x3630`); wrapper `0x228be0` (`+0x80`, `0x3640`); cleanup registration at `0x228c80`.
- References to `0x922808`: init load/store at `0x2289c4`, `0x228ad0`, `0x228ad4`; wrapper `0x228c30` (`+0x30`, cmd `0x108`); wrapper `0x228c50` (`+0x38`, cmd `0x110`).
- Direct BL call sites:
  - `0x228b40` (cmd `0x300`) called at `0x601020`
  - `0x228b60` called at `0x5b1ed4`
  - `0x228ba0` called at `0x5b1e94`
  - `0x228be0` called at `0x600290`
  - `0x228c30` (cmd `0x108`) called at `0x5b0f18`
  - `0x228c50` (cmd `0x110`) called at `0x5b226c`
  - init `0x2289b0` called at `0x5ff6c0`
- **No** reference loads ISfService slot `+0x28` (cmd `0x200`).
- **No** reference loads monitor slots `+0x50`, `+0x58`, or `+0x68` (cmd `0x120`, `0x128`, `0x138`).
- The client methods `0x229460`, `0x22a1a0`, `0x22a1b0`, and `0x22a1e0` have no direct BL callers; they exist only in their vtables.

Result:
- **Confirmed**: `0x300` has a retail code path in `photoViewer` (`0x601020 -> 0x228b40 -> 0x229490 -> SFCI cmd 0x300`). Its destination copies are bounded, so it is **CLOSED** for unsafe write.
- **Confirmed by static scan**: no reference path to `0x200`, `0x120`, `0x128`, or `0x138` was found in `photoViewer`. With no other ACL holder for `lp2p:sys`/`lp2p:app`, these commands are **NOT REACHABLE** on this retail corpus.
- **Not proven**: the complete call graph from `photoViewer` entry points to `0x601020` (beyond the observed call site) and indirect virtual dispatch outside the enumerated global references.

---

## 6. Exact copy and capacity evidence (ldn)

### 6.1 Copy primitives
- `0xaa050` branches to `0xaefc0` (copy path).
- `0xaa060` is the memmove/copy implementation (`x0=dst`, `x1=src`, `x2=len`).
- `0xaa1d0` is memset.

### 6.2 `0x200` (`0x931e0`)
- Metadata `[0xf1ff0] = 0xbe740`.
- `0x22e30` writes pair0 (`ptr0`,`len0`) and pair1 (`ptr1`,`len1`) at `sp+0x20` / `sp+0x30`.
- Handler computes `count = len1 / 768` and calls SfService wrapper slot `+0x28` (`0x968a0`): `0x96b40` allocates `0x358` bytes via `0x100`.
- State/byte validation: `[ptr0+0x8d]` must be `0x5a` or `0x37`.
- Copy: `0xaa050(dst=task+0x28, src=ptr0, n=0x200)` at `0x96be8`. Task allocation is `0x358`; the copy uses `+0x28..+0x227`. **Destination capacity proven.**
- `ptr1` is stored at `task+0x228` and `count` at `task+0x230`.
- `len0` is not checked before the fixed `0x200` read from `ptr0`. This is an unchecked source read, not an unsafe destination write.
- Error paths: `0x1940a`, `0x1d00a`, service error via context slot `+0x48` (`0x23590`). Reply write occurs only if reply length >= `0x10`.

### 6.3 `0x300` (`0x933b0`)
- Metadata `[0xf1ff8] = 0xbe762`.
- `0x22e30` decodes pair0 (`ptr0`).
- SfService wrapper slot `+0x30` (`0x968c0 -> 0x96c90`): validates `[ptr0+0x8d]` (`0x5a`/`0x37`), prepares stack buffer `sp+0x220` (`0x120`, via `0x9e580`) and stack buffer `sp+0x18` (`0x200`).
- First copy: `0x97a40(x0=sp+0x18, x1=ptr0, x2=internal+0x10)` -> `0x97bd0` does `memmove(sp+0x18, ptr0, 0x200)` at `0x97bfc`, then `0x97f10` validates.
- Allocates task `0x358`; second copy: `memmove(task+0x28, sp+0x18, 0x200)` at `0x96d8c`.
- **Destination capacity proven** for both copies (server stack `0x200`; server task `0x358`). Source `ptr0` length is not checked; no write to client pointer.

### 6.4 `0x120` (`0x94610`)
- Metadata `[0xf2058] = 0xbe93e`.
- `0x22e30` decodes pair0 at `sp+0x10`; only `ptr0` is passed to monitor wrapper slot `+0x50` (`0x96a60 -> 0x98c40`).
- `0x98c40` rejects `[monitor+0xac] == 0` with `0x182e7`.
- Copy: `memmove(dst=ptr0, src=monitor+0x130, n=0x200)` at `0x98c74`.
- **No destination length or capacity check**; `len0` is ignored. Handler reply-length handling applies only to the reply (`0x10`).
- **Partial**: missing destination capacity proof. **Not reachable** in the scanned retail corpus.

### 6.5 `0x128` (`0x94780`)
- Metadata `[0xf2060] = 0xbe960`.
- `0x22e30` decodes pair0 at `sp+0x10` and pair1 at `sp+0x20`; only `ptr0`, `ptr1` are passed to monitor wrapper slot `+0x58` (`0x96a70 -> 0x98cc0`); both lengths are ignored.
- `0x98cc0` memsets stack `0x120`, reads `ptr1[0x80]` / `ptr1[0x8d]`, calls `0x9e580`, then calls `0x97a40(x0=ptr0, x1=ptr1, x2=monitor+8)`.
- `0x97bd0` does `memmove(dst=ptr0, src=ptr1, n=0x200)` at `0x97bfc` **before** validation of `ptr0`, then `0x97f10(ptr0, monitor+8)`.
- **No destination capacity check** on `ptr0` (or source capacity check on `ptr1`).
- **Partial**: missing destination capacity proof. **Not reachable** in the scanned retail corpus.

### 6.6 `0x138` (`0x948f0`)
- Metadata `[0xf2068] = 0xbe9a4`.
- `0x22e30` decodes pair0 at `sp+0x10`; only `ptr0` is passed to monitor wrapper slot `+0x68` (`0x96a90 -> 0x98e10`).
- `0x98e10` rejects `[monitor+0xac] == 0` with `0x182e7`.
- Copy: `memmove(dst=ptr0, src=monitor+0x330, n=0x100)` at `0x98e44`.
- **No destination length or capacity check**; `len0` is ignored.
- **Partial**: missing destination capacity proof. **Not reachable** in the scanned retail corpus.

---

## 7. Corrections and clarifications

1. **Input reports unavailable**: the eight named input reports and `LP2P_REMAINING_COMMANDS_WIRELESS.md` do not exist in the workspace or firmware tree. No contents were reconstructed from the Phase 6 summary. Anything that would have come from them is marked **SOURCE-REPORTED/unavailable** and was not used.
2. **Title ID correction**: `systemWeb` in 23.6.0 is `0100000000001042_systemWeb`, not `0100000000001024_systemWeb`. Its ACL was re-parsed from the NPDM at `.../2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm`.
3. **Reply length is not request length**: handler checks on reply descriptor length (`0x10`, `0x14`, and the `0x1d00a` alignment reject) do not validate the client input buffers (`ptr0`, `ptr1`).
4. **`0x231a0` capacity check absence is not a proven overflow**: the function does not read `ctx+0x40` (`0x100`), but the static metadata limits the actual write extent to `<= 0x24` bytes in the `0x100`-byte TLS buffer.
5. **Dispatcher presence is not reachability**: `lp2p:sys` / `lp2p:app` handlers exist in `ldn`, but no retail caller invokes `0x200`, `0x120`, `0x128`, or `0x138`.
6. **No vulnerability claim**: `0x120`, `0x128`, and `0x138` lack a proven destination-capacity guarantee, but they also lack a proven reachable attacker-controlled call path. They remain **PARTIAL** at the handler level and **NOT REACHABLE** at the retail level. No **CANDIDATE** or **CONFIRMED VULNERABILITY** verdict is justified.
7. **Command IDs verified from binary**: client builder header stores match `ldn` static template bytes for all five commands. Earlier uncertainty about `w2/w3` parameter roles is resolved: the stored SFCI command word is `w3` (`0x120`, `0x300`, `0x138`), `w5` (`0x128`), or `w6` (`0x200`).

---

## 8. Unresolved questions

1. **Kernel descriptor mapping semantics**: For `lp2p` IPC descriptors decoded by `0x22e30`, does the server receive a client virtual address or a kernel-mapped server address? What are the mapping-size and page-rounding guarantees? This is required to prove or reject insufficient capacity for `0x120`, `0x128`, and `0x138`.
2. **Attacker control of `ptr0`/`ptr1`**: even if a mapping is smaller than the copy size, the analysis has not shown that a client can supply such a descriptor through the `photoViewer` path.
3. **App-level call graph**: the full chain from `photoViewer` entry points to `0x601020` (cmd `0x300`) and to `0x5b0f18` / `0x5b226c` (cmd `0x108`/`0x110`) was not traced to a root entry. This matters only for the reachable-path label of `0x300`; it does not change `0x300`'s CLOSED destination verdict.
4. **Non-photoViewer or future titles**: `lp2p:app` has no ACL consumer in this 23.6.0 corpus. No statement is made for other firmware versions or homebrew.
5. **Indirect virtual dispatch**: the reachability scan enumerated all references to globals `0x922800` and `0x922808` and their fixed vtable slots. It did not attempt to model memory corruption or unusual indirect dispatch.

---

## 9. Next validation step

1. Obtain and review the eight absent input reports and `LP2P_REMAINING_COMMANDS_WIRELESS.md`; cross-check any claimed addresses/ACLs against this report, marking reused claims **SOURCE-REPORTED**.
2. For a potential escalation of `0x120` / `0x128` / `0x138` from **NOT REACHABLE (PARTIAL)** to **CANDIDATE**, statically decode the 23.6.0 kernel IPC descriptor mapping path for CMIF buffer descriptors (client VA vs server mapping, page rounding, writable permission enforcement). The goal is to determine whether a decoded `ptr0` can point to a writable mapping smaller than `0x200` (`0x120`, `0x128`) or `0x100` (`0x138`).
3. If a retail caller is suspected, trace `photoViewer` callers of `0x601000`-area function and search for any indirect vtable dispatch to ISfService slot `+0x28` or monitor slots `+0x50`/`+0x58`/`+0x68` outside the two globals. Until both (2) and (3) are proven, keep these commands as **NOT REACHABLE** and do not issue a vulnerability verdict.

---

## 10. Global self-review

- **Addresses and command IDs checked against the binary**: all handler entries, dispatch tables, metadata pointers, copy call sites, vtable slots, and client builder command stores were read from the named 23.6.0 binaries. `ldn` NSO hash matches the expected value.
- **Handler input vs reply length kept separate**: yes. Reply-length checks are not used as request-buffer capacity proof.
- **Destination capacity proven before calling a copy unsafe**: yes. `0x200` and `0x300` destinations are server-owned and bounded. `0x120`, `0x128`, `0x138` destination capacity is not proven, and no unsafe-write claim is made.
- **Dispatcher existence not treated as reachability**: yes. Retail reachability was evaluated from structured NPDM ACLs and a scan of `photoViewer` client references and call sites. Only `0x300` has an observed caller path.
- **Reused evidence labelled SOURCE-REPORTED**: no external report evidence was available or reused. Absent inputs are explicitly marked unavailable.
- **No cross-version transfer**: all binary evidence is from the 23.6.0 firmware tree.
- **Files/binaries read**:
  - `Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` and `main.npdm`
  - `Firmware_23.6.0/titles/010000000000100d_photoViewer/Program/aa9a47bbb58a33731a3b92bc27fcaf9c.nca/section0/main`
  - `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm`
  - `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main.npdm`
  - NPDMs of all 16 titles containing `lp2p:` entries (from prior structured scan)
  - Flat images `cert_callback_analysis/ldn_23.6.0.image` and `/tmp/photoViewer.image` (decompressed from the verified NSO)
  - Scripts: `cert_callback_analysis/npdm_lp2p.mjs`, `npdm_acl.mjs`, `dis_image.mjs`, `find_global_uses.mjs`, `bl_xref.mjs`, `xref_image.mjs`, `ldn_data.mjs`, `ldn_scan.mjs`, `nso_tools.mjs`, `list_vtables.mjs`, `scan_cmif_ids.mjs`, `rtti_xref.mjs`, `find_refs_range.mjs`
- **No vulnerability without a full chain**: no **CONFIRMED VULNERABILITY** (and no **CANDIDATE**) is claimed.
- **Static analysis only**: yes. No payloads, no runtime tests, no secrets.
- **Confirmed / inferred / speculation separated**: binary facts (hash, addresses, copies, ACL entries, vtable slots) are stated as confirmed; kernel descriptor mapping behaviour and app-level caller chains are marked inferred/unresolved; no speculative exploitability claim is made.
- **Hashes/provenance**: listed in Section 2 with paths and sizes.
- **Verdict at top**: Section 1.
