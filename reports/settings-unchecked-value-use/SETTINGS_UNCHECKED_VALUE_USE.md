# Phase 7 Task 1.0 — Unchecked settings values: storage and downstream use

> **Correction 2026-12-28 (Alfredo's review, checked against 23.6.0):** `set:fd` command numbers in this report are **2 too low** — add 2 to every set:fd command ID below (handler `0x2D504` is command **11**, not 9). Of set:cal / set:fd / set:sys, **set:fd is the only one taking a value from the caller**; the other two only fill an output buffer. Addresses `0x21C308` / `0x21C390` should be **`0x21C308` / `0x21C390`**.


## Scope and address convention

This report addresses where the three values identified by the Phase 7 value-range audit are stored, who later reads them, and whether out-of-range values reach an index, size, enum switch, or privileged action.

**Address convention:** all code/data addresses below are flat decompressed NSO0 image offsets with image base `0x0` (`.text` begins at `0x0`). They are neither ELF VAs nor NRO addresses. No ELF VA or NRO address is asserted here. For the `set:sys` path, `0x21C308` and `0x21C390` are BSS/global flat-image offsets above file-backed `.data`.

## Artifact and provenance

| Item | Value | Evidence status |
|---|---|---|
| Exact named artifact | `e45f3f977092659c79e69562cd029efd.nca` | VERIFIED in the input report |
| NCA size | 300,544 bytes (`0x49600`) | VERIFIED in the input report |
| NCA SHA-256 | `e45f3f977092659c79e69562cd029efd3f2c7615b347a7e392bb82833b00e5be` | VERIFIED in the input report |
| Firmware origin | `Firmware.23.6.0.zip`, GitHub release `THZoria/NX_Firmware`, tag `23.6.0` | VERIFIED in the input report |
| Title / module | `0x0100000000000009`, `settings/main` | VERIFIED in the input reports |
| Compressed `main` size / SHA-256 | 293,878 bytes; `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` | VERIFIED in the input reports |
| Flat decompressed NSO0 size / SHA-256 | 708,936 bytes (`0xAD148`); `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed` | VERIFIED in the input reports |
| Build ID | `3fac10e68e9f03152f3fe54db6876ad88bfbb609` | VERIFIED in the input reports |
| Availability in this task workspace | The NCA/NSO binary is not present; only the two online report texts could be inspected. | VERIFIED workspace observation |

The dispatch report says the compressed `settings/main` binary is identical in firmware 23.5.0 and 23.6.0. This task's explicit provenance is the 23.6.0 NCA above. Instructions and paths below are reported by the supplied analysis reports; they were not independently re-disassembled in this workspace.

## Verdicts

| Path | Prior input-path classification | Downstream storage/use verdict |
|---|---|---|
| `set:cal` command 0, handler `0x2A378` | `VALUE_NOT_CHECKED` (input report) | **UNKNOWN** |
| `set:fd` command 11 (corrected; was listed as 9), handler `0x2D504` | `VALUE_NOT_CHECKED` (input report) | **UNKNOWN** |
| `set:sys` command 3, handler `0x2F3D0` | `VALUE_NOT_CHECKED` (input report) | **UNKNOWN** |

The three input reports' `VALUE_NOT_CHECKED` label means the client-value/range claim at the handler path is not validated. It does not by itself establish an unsafe downstream use. For this replacement task, `UNKNOWN` means downstream storage and the complete reader set cannot be established from the available evidence. No value-derived index is found in the functions the input report says it traced; that is a bounded observation, not a proof about all future readers.

## Path 1 — `set:cal` command 0

### What reaches the reported callee

The input report identifies the handler at `0x2A378`, registered under service `set:cal` (registration chain `0xAC128` → `0xA95A0` → wrapper `0x2A220`; inner dispatcher `0x2A330`). At `0x2A39C–0x2A3B4`, it reports the handler passing a stack output-buffer pointer to a getter via vtable slot `+0x20`, resolving to `0x8650` and then `0x3010`. The thunk at `0x8650` moves the pointer and branches to `0x3010`.

The report says `0x3010` reads an internal record at singleton `+0x220`, checks an internal checksum/status, and copies fixed output fields. Its account says no client scalar is passed to this getter. The first client-payload descriptor fetch is later at `0x2A3DC–0x2A3F0`; the handler then uses the returned length, including `cmp x9,#0x10` at `0x2A3F8`, `sub x9,x9,#0x16` at `0x2A404`, `cmn x9,#7` at `0x2A408`, and `b.hi` at `0x2A410`. The corrected input report says accepted length is `>=0x16`, with no upper bound, and the later writes at `0x2A600` and `0x2A604` are fixed offsets `+0x14` and `+0x10`.

### Storage and downstream readers

- **VERIFIED from input report:** the getter reads an internal record at global singleton `+0x220`; its six output bytes are copied into a stack buffer. This is not proof that a client-selected value is stored there.
- **VERIFIED from input report:** no client scalar enters `0x3010`; no client-derived index is described in the getter. The shown length is used for control flow and fixed-field copy setup, not as an index.
- **UNKNOWN:** whether the descriptor/payload corresponds to any persisted setting, the record's precise field offsets/layout beyond the reported singleton `+0x220`, every other reader of that record, and any later use of the copied output by another component.
- **UNKNOWN:** whether any caller besides the mapped `set:cal` IPC path invokes the same implementation method. The provided reports do not establish a retail caller chain for this getter.

### Counter-evidence and limits

The dispatch report's earlier description claimed an initial client setting key was passed to the getter. The later value-range report explicitly corrects that claim: the call at `0x2A3B4` receives a stack output buffer, and client-payload access happens afterward. This counter-evidence means the requested “unchecked value” is not established as a client scalar on this path. It does not establish all storage readers or downstream consumers.

## Path 2 — `set:fd` command 11 (corrected; was listed as 9)

### Setter call and local behavior

The input report maps `set:fd` registration through `[0xAC138] = 0xA95A8`, `[0xA95A8] = 0x2D380`, then dispatcher `0x2D490` to handler `0x2D504`. At `0x2D530–0x2D538`, the handler checks for a four-byte payload. It loads the payload pointer at `0x2D53C`, loads the client `u32` at `0x2D550`, loads a vtable function at `0x2D554`, and calls it at `0x2D558`; the input report resolves this method to `0x9E30`.

The report records these comparisons and branches:

- `0x9E38 cbz w1,0x9E54` handles value 0.
- `0x9E3C cmp w1,#4`; `0x9E40 b.ne 0x9E60` selects the non-4 path.
- The 4 path calls `0x1750` at `0x9E44`.
- The 0 path calls `0x1CC10` at `0x9E54`.
- Other values go through `0x9E60–0x9E64` to `0x9A30`, where `cmp w0,#1` at `0x9A30` and `b.ne 0x9A48` at `0x9A34` means only value 1 calls `0xC240` (`0x9A38–0x9A40`); others return 0.

The supplied report states no scaled/indexed access from this value in `0x9E30`, `0x9A30`, `0x1750`, `0x1CC10`, or `0xC240`, and states the helpers overwrite/do not consume the input value.

### Storage and downstream readers

- **VERIFIED from input report:** the `u32` reaches `0x9E30`; exact values 0, 4, and 1 choose the described helper/no-op paths; all other values return success/no-op through `0x9A48` according to the report.
- **UNKNOWN:** whether any of these branches persist a field, which object/global/offset is written, whether the accepted values trigger privileged actions, and every later reader of any written field. The report's fact that helper calls occur is not a storage map or complete callee side-effect audit.
- **UNKNOWN:** whether a retail caller can invoke command 9. `set:fd` is listed as hosted by the settings server, but the supplied applet comparison only establishes references for `set:sys`, not a retail caller for `set:fd`.
- **VERIFIED bounded negative:** no value-derived index is reported in the named functions above. The available evidence does not rule out value storage or downstream readers elsewhere in the module or other modules.

### Counter-evidence and limits

The input report corrects the dispatch report's omitted vtable load at `0x2D54C` and says this is a call on the settings implementation object, not a function address derived from the value. That supports the actual dispatch chain, but it does not identify the storage field or exhaustively enumerate readers.

## Path 3 — `set:sys` command 3

### Pointer-like value and local behavior

The input report maps `set:sys` registration to wrapper `0x2EA20`, inner dispatcher `0x2EB30`, and handler `0x2F3D0`. It says the handler initializes a local descriptor `{ptr=0,size=0x100}` at `0x2F3E4–0x2F3F0`, then calls an unresolved framework virtual method at `0x2F438` using vtable slot `+0x10`. It loads `[sp+0x10]` at `0x2F448`, selects implementation slot `+0x38` at `0x2F44C`, and calls at `0x2F450`.

The reported implementation is `0x26C10`, which moves `x1` into `x0`, sets `w1=1`, and branches to `0x280F0` (`0x26C10–0x26C18`). The input report says `0x280F0` null-checks `x0` at `0x2810C`; on non-null it copies a fixed `0x100` bytes from global `0x21C390` to the pointer in `x19` at `0x28134` (call to `0x71270`) and writes zero to `[x19,#5]` at `0x28144`. It also reports an initialization flag check at `0x28120` and a separate internal compare at `0x28178` unrelated to the candidate client value.

### Storage and downstream readers

- **VERIFIED from input report:** the passed item is a qword returned into a descriptor by the unresolved framework virtual method, not proven to be a scalar copied directly from payload bytes. `0x280F0` treats it as a base pointer; the reported write size is fixed `0x100` and the byte write is fixed offset `+5`.
- **UNKNOWN:** whether this pointer is client-influenced, what object/field the pointer represents, whether a writable 0x100-byte region is guaranteed, and whether the value denotes persistent setting storage.
- **UNKNOWN:** every reader of any storage modified by the copy/store, including any enum switch, size use, index, or privileged operation downstream.
- **VERIFIED bounded negative:** the report identifies no value-derived index or numeric range use in `0x26C10`/`0x280F0`; it describes a null check plus fixed-size/fixed-offset operations. This is insufficient to classify the complete downstream path as guarded.
- **UNKNOWN:** a retail setter caller. The dispatch report shows `systemWeb` and `openWeb` applet binaries reference `set:sys` and says the service is in the server's service-host list. It does not establish that either retail applet calls command 3 specifically, that session permissions permit that call, or that a user-controlled request reaches it. Treating a service string reference as a command-level retail caller would overstate the evidence.

### Counter-evidence and limits

The older dispatch report describes the `[sp+0x10]` item as a “client-supplied value” and a direct setter input. The value-range report corrects this: it is written by unresolved `objB.vtable+0x10` into a descriptor initialized as `{0,0x100}`; the direct client provenance and framework guarantee are unresolved. The fixed 0x100-byte copy could be a concern if a non-null invalid/undersized pointer is reachable, but the report itself leaves that reachability and provenance UNKNOWN. This is not enough to claim an unsafe use.

## Service access and callers

- **VERIFIED from input report:** the settings server registers `set`, `set:cal`, `set:fd`, and `set:sys`; the service registration block is reported at `0x28AC8–0x28CB0`.
- **VERIFIED from dispatch report:** `systemWeb` and `openWeb` contain a `set:sys` service reference. Their reported binary sizes are 12,369,928 and 12,341,248 bytes, respectively; the reported references are at `0x9DBA55` and `0x9D6255`. These applet addresses are from their respective analyzed applet binaries; the dispatch report does not supply their address convention in the excerpt used here, so no ELF/NRO interpretation is assigned.
- **UNKNOWN:** command-level retail caller evidence for these three specific commands, write permission/session authorization, and whether an external actor can cause each call. The applet service-name reference alone does not close these questions.

## Overall assessment

**No value-derived index is found in the functions and helper set described by the two input reports.** The `set:fd` path has a clear exact-value dispatch and a success/no-op default for other values; the `set:sys` path is a pointer-like framework return followed by a null check and fixed-size write; `set:cal`'s claimed client scalar does not reach the getter. However, the available evidence does not map persistent storage for these values, prove every reader, or establish complete downstream behavior and retail command reachability. Therefore the downstream verdict is **UNKNOWN** for all three paths. No `UNSAFE_USE_FOUND` claim is supported, and `DOWNSTREAM_GUARDED` would overstate the incomplete reader/storage coverage.

## Missing artifacts and evidence

1. The exact NCA/NSO binary is not in this task workspace, so the instructions, vtables, and data references above were not independently reproduced from bytes here.
2. No debug symbols, type information, framework implementation for the unresolved virtual methods, or runtime trace is available in the input reports.
3. No complete store-to-reader map is provided for any candidate stored field or buffer.
4. No command-level retail callsites for these three setters, session permission evidence, or runtime authorization behavior is supplied.
5. No cross-module reader sweep or evidence that the identified functions/helpers form the complete consumer set is supplied.

## Exact verdict set

- `set:cal` command 0: **UNKNOWN**
- `set:fd` command 11 (corrected; was listed as 9): **UNKNOWN**
- `set:sys` command 3: **UNKNOWN**

## Five-sentence simple summary

The reports show three paths where the input check is missing, but they do not prove that an unsafe use happens later. In `set:cal`, the supposed client value does not reach the getter at all, and the visible writes use fixed offsets. In `set:fd`, the 32-bit value selects special cases for 0, 1, and 4, while other values take a success path, and the traced functions show no value-based indexing. In `set:sys`, the item passed onward looks like a pointer returned by an unresolved framework method, and the visible code makes a fixed-size copy after checking only for null. Because storage locations, all later readers, and command-level retail callers are not fully established, the downstream verdict for each path is **UNKNOWN**.
