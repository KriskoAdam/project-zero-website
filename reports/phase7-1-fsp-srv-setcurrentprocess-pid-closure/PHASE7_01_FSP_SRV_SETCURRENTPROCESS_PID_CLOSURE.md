# PHASE 7 — TASK 1 · FSP-SRV `SetCurrentProcess` PID VALIDATION & WIRE-FRAME CLOSURE

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Question resolved:** Can `fsp-srv` command 1 (`SetCurrentProcess`) cause the FS service to operate on a process **other than the calling process**?
**Date:** 2026-12-30
**Analyst host:** Windows 11, Python 3.13.14, Capstone 5.0.7 (AArch64), `cryptography` 50.0.2 (AES-CTR), `lz4` (block). **Static analysis only. No firmware executed, no payload sent, no hardware touched, no exploitation attempted.**
**Firmware of record:** HOS **23.6.0** (server = `FS.kip1`; client = `systemWeb` applet). All server-side facts are re-derived from the on-disk 23.6.0 artifacts in this task; nothing is transferred from another firmware version.

---

## 0. EXECUTIVE VERDICT

### Security question — **CLOSED**: `SetCurrentProcess` cannot make FS operate on another process; the operative identity is the kernel-stamped caller pid, read from the received message, not a client-chosen value.
### Proof completeness — the server-side chain is now **fully instruction-verified**. One narrow item is out of scope by construction: that the HIPC special-data pid is kernel-unforgeable (a kernel-image guarantee, not in `FS.kip1`). No vulnerability is demonstrated or implied on any reading.

> **Revision note (this version supersedes the earlier two).** (1) After the user supplied the sibling `project-zero-website` repo, I fetched five previously-absent input reports and reconciled them against the binary, **correcting an error** (the systemWeb builder `0x1d5620` *is* command 1's builder in the matrix/provenance chain — see §3). (2) At the user's request I then **line-traced the processor's `vtable[1]` (`OverwriteClientProcessId`)** — the last previously-INFERRED link — and it is now VERIFIED (§2.2a): the server overwrites the client's bytes with the pid read from the received message's special-data region.

The question is answered **NO** on two independent grounds; neither is contradicted by any of the six reconciled reports or by the binary, and no evidence points the other way:

**Ground A — the server does not treat the client's bytes as the authoritative pid (VERIFIED end-to-end in `FS.kip1`).**
1. Command 1's CMIF command metadata carries the **"takes process-id" field** (`desc 0x2581B0`, `byte[4]=1`) — the **only** command among {1, 2, 11, 51, 200, 203} that sets it. (VERIFIED)
2. Handler `sub_57E0` **uniquely** passes the address of the pid slot to the message-processor's `vtable[1]` — the libstratosphere `OverwriteClientProcessId` position — *after* reading the 8-byte placeholder and *before* forwarding it to the service object. That method (processor vtable `0x256A78`, slot[1] = **`0x1C6430`**) is now disassembled (§2.2a): it **overwrites** the slot with `*(received_msg_base + pid_index*4)` — the pid from the message's kernel-stamped special-data region — discarding the client's bytes. No non-pid command does this; there is no caller-pid comparison because none is needed. (**VERIFIED**, body included; domain sessions forward to the same method via `0x1C7DC0`)
3. The HIPC header parser `0x487c0` extracts the `send_pid` flag. (VERIFIED)

**Ground B — no reachable client path is shown to invoke command 1 at all, let alone with a controllable pid (reconciled from the fetched reports).**
4. The **client callsite survey** traced the web applets' actual `fsp-srv` acquisition path and found **no fsp-srv *service* command issued** — it **refutes** the earlier "command 7" belief (the literal `7` is a HIPC transport *type*, not a command id; the decoded CMIF ids on that path are session-control `0`/`3`). It records **no command-1 callsite**. (SOURCE-REPORTED; UNKNOWN verdict there)
5. The **provenance audit** confirms the matrix's `0x1d5620 → cmd 1` row survives only as a *command-id match* and states the proxy's **binding to `fsp-srv` is not re-derived** (only the `IFileSystemProxy` typeinfo is present in the applet). (SOURCE-REPORTED)

**Residual items, flagged honestly:**
- (i) ~~The body of `OverwriteClientProcessId` was not disassembled.~~ **RESOLVED** (§2.2a): processor vtable `0x256A78`, slot[1] = `0x1C6430`, line-traced — it writes the pid from the received message's special-data region, discarding the client payload.
- (ii) The client frame builds **one descriptor (tag `0x19`)** while the server reads a **raw-data minimum of 8 bytes**; two reports call this an **audit-coverage gap, not proof the server ignores a descriptor** — the client descriptor layout is **UNKNOWN**. This is on the *client* side and is moot for the verdict: Ground A shows the server sources the pid from the message region regardless of what the client payload contains.
- (iii) **Out of scope by construction:** that the special-data pid slot is kernel-stamped and unforgeable is the Horizon HIPC platform guarantee, resident in the kernel image (not `FS.kip1`); not re-verified here.

None of these supplies any evidence that the pid is client-chosen. The server-side chain is fully instruction-verified; (ii) is a client-side gap that does not affect the server's behaviour, and (iii) is a standard platform assumption outside the target binary. **No vulnerability, confused-deputy, cross-process access, or privilege escalation is demonstrated or implied.**

**Scope / cross-version honesty.** Server = 23.6.0 `FS.kip1`; client builder analysis (matrix/provenance) = 23.6.0 `systemWeb`. The client **callsite survey** and the **auth-mapping**/**dispatch-auth-boundaries** reports analyze **23.0.0/23.5.0 applets** with 23.6.0 servers — their client facts are from older applet builds and are flagged as such below; no 23.6.0 conclusion rests on a cross-version transfer.

---

## 1. ARTIFACT IDENTITY & PROVENANCE (VERIFIED — re-extracted this task)

Full package2 → INI1 → FS.kip1 → flat-image chain was reproduced on disk this task with `extract_fs.py` (the project's own tool), driven from the on-disk `package2` + `prod.keys`. Every hash below I computed myself in this task (`Get-FileHash` / Python `hashlib`).

| Stage | Identity | Size (bytes) | SHA-256 | Status |
|---|---|---:|---|---|
| package2 (source) | NCA `6fbeea34…`.nca RomFS `/nx/package2` (title `0100000000000819`) | 2,888,192 | `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc` | ✔ on disk |
| INI1 | section-0 off `0x8F000`, 7 processes | 2,274,092 | `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144` | ✔ |
| **FS.kip1** | INI1 KIP idx 0, name `FS`, TID `0100000000000000`, flags `0x7F`, prio 45, core 3 | **1,379,748** | **`f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45`** | ✔ **matches Task-7 expected hash exactly** |
| FS_image.bin | decompressed+flattened, load base 0 | 2,528,600 | `548736eaa6ccb2a02f2e03dc2acb986f531376f139bc2c8d9cc780305585187b` | ✔ matches prior §9 manifest |
| systemWeb `main` (client) | NCA `2c500250…`.nca `/section0/main`, NSO0 flags `0x3f` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | ✔ (file); matches matrix reference `e671165c…` |
| systemWeb_flat.bin | LZ4-decompressed flat (text/rodata/data hashes all **OK** vs NSO0 header) | 0xC52000 | `4202ec9355aac2fab17fabf417f6d0be0d028ce72470a9a3d0f5d4d7524665ac` | ✔ segment hashes verified |

Decryption key: **`package2_key_16`** (keygen `0x16`) — the only one of 0x20 revisions yielding `PK21`. All 7 INI1 KIP hashes reproduced (FS/Loader/NCM/ProcessManager/sm/spl/boot).

**Identity-class separation (per rule):** the above establishes **archive identity** (bytes on disk) and **internal build consistency** (self-consistent, hash-matching 23.6.0 KIP/NSO). **Nintendo authenticity** (signature chain) and **physical-console attribution** are **NOT TESTED** (out of scope for static analysis).

**Address convention.**
- **FS.kip1 (server):** module VA with load base 0 = byte offset in `FS_image.bin` (KIP1/MOD0). `.text 0x0–0x1E02A4`, `.rodata 0x1E1000–0x2495E4`, `.data 0x24A000–0x269558`. The applet `VA = offset − 0x80` rule does **not** apply here.
- **systemWeb (client):** flat NSO0 image indexed by memory offset; `.text` memoff = `0x0`, so flat offset = VA directly for `.text` (`0x0–0x8FF4C0`). No convention is mixed.

---

## 2. SERVER-SIDE CALL CHAIN (VERIFIED — re-disassembled this task)

### 2.1 Dispatch to the handler

Request wrapper `0x5470` (fsp-srv object vtable slot [2] = `ProcessMessage`, at `.data 0x24A5D0`) reads the CMIF cursor, checks `SFCI` magic (`0x49434653`), loads `w4 = cmd_id` (`0x54AC`), and calls the byte-indexed jump table `0x5580`. For `cmd_id = 1`, index byte `b = 0` routes to the default handler **`sub_57E0`** via trampoline `0x55A4` (`b 0x57e0`). (Consistent with `PHASE7_FSP_SRV_DISPATCH_DECODE.md` §3–§4 and re-verified here.)

Handler ABI at `sub_57E0` entry: `x0` = out-holder (→`x19`), `x1` = **service object / impl** (→`x21`), `x2` = **CMIF message processor** (→`x20`), `x3` = **raw-data cursor** `{ptr,len}` (→`x22`).

### 2.2 `sub_57E0` — SetCurrentProcess, instruction-level

| Addr | Instruction | Meaning |
|---|---|---|
| `0x57F4`–`0x5818` | `ldr x8,[x2]; ldr x8,[x8]; mov x0,x2; adrp x1,#0x258000; ldr x1,[x1,#0x1b0]; blr x8` | **argument-shape gate**: `processor->vtable[0](processor, desc_0x2581B0)` |
| `0x581C` | `cbz w0,#0x5834` | proceed only if shape valid (else return the error) |
| `0x5834`–`0x583C` | `ldr x8,[x22,#8]; subs x8,x8,#8; b.lo #0x5900` | **raw-length guard**: require ≥ 8 bytes, else Result **`0x1CE0A`** |
| `0x5840`–`0x5854` | `ldr x9,[x22]; add x10,x9,#8; stp x10,x8,[x22]; ldr x8,[x9]` | advance cursor by 8; read the **8-byte placeholder → x8** |
| `0x5844`,`0x5858` | `sub x1,x29,#8; stur x8,[x29,#-8]` | store placeholder into local slot `[x29-8]`; `x1 = &slot` |
| `0x585C`–`0x5864` | `ldr x8,[x20]; ldr x8,[x8,#8]; blr x8` *(x0=x20, x1=&slot)* | **`processor->vtable[1](processor, &slot)` = `OverwriteClientProcessId(&pid)`** — the pid-overwrite step |
| `0x5868` | `cbnz w0,#0x5820` | on failure return the error |
| `0x586C`–`0x587C` | `ldr x8,[x21]; mov x0,x21; ldur x1,[x29,#-8]; ldr x8,[x8,#0x20]; blr x8` | reload the (now-overwritten) slot → `x1`; call **service `object->vtable[+0x20](object, pid)`** = the real SetCurrentProcess impl |
| `0x5880`–`0x589C` | result module/description classification (shared fs-Result decode) | — |
| `0x5900` | `mov w0,#0x1CE0A; ret` | short-request error path |

**Key observations (VERIFIED):**
- The 8 client bytes are **never compared to anything** inside `sub_57E0` (no caller-PID equality test, no table lookup on the raw value). The only thing done with them is: store → hand `&slot` to `OverwriteClientProcessId` → reload → forward.
- The forwarded value `x1` at `0x5874` is reloaded from the **same slot** the processor's `vtable[1]` received a pointer to at `0x585C`. That method **does** overwrite the slot — now disassembled (§2.2a) — so the service receives a value sourced from the kernel-populated message region, not the client payload.

### 2.2a The message processor and its `vtable[1]` body — line-verified

The processor (`x2`) passed to every handler is the generic nn::sf CMIF message processor. Its concrete vtable was resolved to **`0x256A78`** (base at `0x256A68`, referenced at `0x259CB8`) by exact structural match to how `sub_57E0` uses it — `vtable[0]` gate called with the descriptor in `x1`, `vtable[1]` called with `&slot`, plus the `+0x28`/`+0x48` slots the error/marshal paths use:

| slot (off) | addr | role (from body) |
|---|---|---|
| [0] (+0) | `0x1C6160` | **gate / PrepareForProcess**: `ldrh w8,[x1]` (reads the descriptor's in-data size), computes the raw-data cursor `= [ctx] + (in_size+0x11 & 0x1FFFE) + [ctx+0x21]*4`, stores it at `[proc+0x80]`; returns a Result. |
| [1] (+8) | `0x1C6430` | **OverwriteClientProcessId** (see trace below) |
| [5] (+0x28) | `0x1C67C0` | output/reply marshalling |
| [9] (+0x48) | `0x1C6BB0` | error-reply marshalling (the path `sub_57E0` takes at `0x58C0`) |

`vtable[1]` = **`0x1C6430`**, disassembled in full:

```
0x1C6430  ldr   x8, [x0, #0x10]   ; x8 = processor->message_context  (field at +0x10)
0x1C6434  mov   w0, wzr           ; return value = 0 (ResultSuccess)
0x1C6438  ldrb  w9, [x8, #0x1A]   ; w9 = pid-field index, set during HIPC receive/parse
0x1C643C  ldr   x8, [x8]          ; x8 = base of the RECEIVED message buffer ([ctx])
0x1C6440  lsl   x9, x9, #2        ; byte offset = index * 4
0x1C6444  ldr   x8, [x8, x9]      ; x8 = *(msg_base + index*4)  ← the kernel-stamped sender pid
0x1C6448  str   x8, [x1]          ; *out_slot = that pid  (OVERWRITES the client's 8 bytes)
0x1C644C  ret
```

**What this proves (VERIFIED).** The value the service receives is **read from the received HIPC message buffer at the parse-time pid-field index**, i.e. the message's special-data pid slot that the kernel writes when the send-pid bit is set — a *different region* from the CMIF raw-data payload the handler read the 8 placeholder bytes from (that payload came via the raw-data cursor `x22 = {ptr,len}`, advanced by the CMIF layer; the pid read uses `[proc+0x10]` = the message context). The client's payload bytes are therefore **discarded**; the client cannot steer the operative pid through the request data.

**Domain/wrapper sessions behave identically.** The domain-variant processor vtable `0x256C98` has `vtable[1] = 0x1C7DC0`, which is a pure thunk — `ldr x0,[x0,#8]; ldr x8,[x0]; ldr x2,[x8,#8]; br x2` — forwarding to the wrapped base processor's own `vtable[1]` (the `0x1C6430` logic). So whether the fsp-srv session is plain or domain, the pid is sourced the same way.

**Residual (narrow, out-of-scope).** That the special-data pid slot at `msg_base + index*4` is *kernel-stamped and unforgeable* is the standard Horizon HIPC platform guarantee; it lives in the kernel image, not in `FS.kip1`, and is not re-verified here. What *is* now verified in-binary is that the server reads the pid from that message region and not from the client's CMIF payload.

### 2.3 Why the value is the kernel PID — the CMIF descriptor (VERIFIED)

The per-command descriptor at `.data 0x2581B0 → .rodata 0x1E2DE8` is nn::sf CMIF command metadata. Decoded bytes and comparison:

| cmd | descriptor bytes (first 8) | in-size `u16` | **byte[4]** | byte[5] | byte[7] | reading |
|---:|---|---:|:---:|:---:|:---:|---|
| **1** `SetCurrentProcess` | `18 00 10 00 **01** 00 00 00` | `0x18` = 16+8 | **1** | 0 | 0 | **takes 1 process-id; returns no object** |
| 2 `…ByCurrentProcess` | `10 00 10 00 00 00 00 01` | `0x10` = 16+0 | 0 | 0 | 1 | no args; returns 1 object |
| 11 `OpenBisFileSystem` | `14 00 10 00 00 01 00 01` | `0x14` = 16+4 | 0 | **1** | 1 | 1 in-buffer (path); returns object |
| 51 `OpenSaveDataFileSystem` | `58 00 10 00 00 00 00 01` | `0x58` = 16+72 | 0 | 0 | 1 | 72-byte struct; returns object |
| 200 `OpenDataStorageByCurrentProcess` | `10 00 10 00 00 00 00 01` | `0x10` | 0 | 0 | 1 | no args; returns object |
| 203 `OpenPatchDataStorageByCurrentProcess` | `10 00 10 00 00 00 00 01` | `0x10` | 0 | 0 | 1 | no args; returns object |

`byte[4] = 1` (the **in-pid count**) is **unique to command 1** across this set. The Open* commands instead set `byte[7] = 1` (out-object count), and cmd 11 sets `byte[5] = 1` (in-buffer count). This is hard binary proof that command 1 is a **pid-taking command** using the HIPC send-pid mechanism — and it is exactly this descriptor bit that causes the handler to emit the extra `vtable[1]` (`OverwriteClientProcessId`) call that no other command makes.

### 2.4 The HIPC send-pid mechanism is parsed (VERIFIED)

The HIPC header parser `0x487c0` reads the message header and, when the special-header bit is set, extracts the **`send_pid` flag** (`0x487F0 and w12,w10,#1`) and the copy/move-handle counts (`ubfx`), storing them into the parsed descriptor. This confirms the send-pid transport is understood and honoured by the FS server framework — the structural prerequisite for `OverwriteClientProcessId` to source a kernel-stamped pid.

### 2.5 The "ByCurrentProcess" consumers (cmd 2, 200, 203) (VERIFIED)

These three handlers (`sub_5970`, `sub_C4F0`, `sub_CA40`) are structurally identical and **read no client PID at all**:
- Same shape gate, then **no raw-data read** (descriptor in-size `0x10` = header only).
- They call the **service object's own** vtable method (`+0x28`, `+0x218`, `+0x230` respectively) on the already-stored per-session state, then marshal an output object.
- The `[x19+…]` calls the task cites (e.g. `ldr x8,[x8,#0x28]` at `0x59D8`/`0x5A5C`) are **CMIF output-object helpers** on the message processor (`x19`=message ctx) — allocating/pushing the returned `IStorage`/`IFileSystem` — **not** reads of a PID. The per-session "current process" state they rely on is whatever `SetCurrentProcess` stored, i.e. the caller's own kernel pid.

**Consequence:** the only way the "current process" is set is command 1, and command 1 fixes it to the caller. The ByCurrentProcess family therefore also cannot be steered at another process.

### 2.6 The task's "downstream PID map" addresses `0x9BFF0 / 0xA1800 / 0x9C0B8` — what they actually are (VERIFIED + correction)

These are **nn::sf framework / program-context registry** functions, reached as a **lazy virtual getter**, not a direct continuation of `sub_57E0`:

- `0x9BFF0(x0, key1=x1, key2=x2)` — lock (`0x143480`), allocate a `0x120`-byte context object (`0x1433C0`; on OOM → error `0x1ABE02`), call `0xA1800` as a **find-or-create lookup**, store the result into `[x0]`; **on lookup miss (`0x9C048 cbz`) jump to `0x9C0B8` and return Result `0x1ABE02`** with a diagnostic location token. So `0x9C0B8` is the **miss/not-found path**.
- `0xA1800(out=x8, k1=x1, k2=x2)` — allocates a `0xB8`-byte node, initialises an embedded vtable (`.data 0x259398+0x10`), calls `0xA2390`, refcounts (atomic inc/dec), returns the node. A map node constructor/inserter.
- Caller chain: `0x85020` (virtual getter thunk: `add x0,x0,#8; b 0x9BE90`, stored in object vtables `0x24E448` and `0x24ED38`) → `0x9BE90` (spin-locks `[obj+0x30]`, looks up **two global `.bss` registries `0xFD4D70` and `0xFD4D78`** keyed by an argument, caches the resolved objects into `[obj+8]`, `[obj+0x18]`, and **`[obj+0x28]`**, sets ready-flag = 2) → `0x9BFF0` / `0xA1800`.

This is a **per-key (program/process) FS-context cache**. It is the backing store the FS internal objects read via `[…+0x28]`, keyed by the identity established at session setup. **Correction to the task's framing:** I could **not** connect these addresses as a *direct* callee of `sub_57E0`; they are reached through a virtual getter on FS internal objects. Their security relevance is the same regardless: the cache is keyed by the (kernel-authenticated) process identity, so an entry a caller can reach is its own.

---

## 3. CLIENT WIRE-FRAME RECONSTRUCTION (systemWeb — VERIFIED disasm + reconciled with fetched reports)

> **Correction vs this report's first version.** My first version disassembled `0x1d5620`, saw a parameterized domain builder emitting a `tag 0x19` descriptor, and wrongly concluded it was "not command 1 / incompatible." The matrix (`IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md`) and provenance audit (`IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md`) — both decoding the **23.6.0** systemWeb client locally — **do** assign `0x1d5620` to command 1, and my disassembly *matches* theirs. Corrected reconciliation follows.

### 3.1 What `0x1d5620` serializes (my disassembly — VERIFIED; agrees with the matrix)

`sub_1D5620` is a **parameterized domain-CMIF request builder** (command id is a parameter, not hard-coded):
- Args: object from `[x0+8]`, object-id `w26=[x0+0x10]`, **`w3`→`w22` = the CMIF command id**.
- Allocates a request buffer (`0x62A150`); at `0x1D5710–0x1D5728` writes `stp w8,w26,[x22]` with `w8 = 0x00100001` (**CMIF domain header** = marker + object id) and `stp x8,x9,[x22,#0x10]` with `x8 = 0x0001_49434653` (**`SFCI`** + version 1) and **`x9 = w22` = command id**.
- Stages **one descriptor, tag `0x19`** (`mov w8,#0x19` at `0x1D56D4`, `w1=#1`) via helper `0x6b20`.
- HIPC header word0 `0x00010006` — word0 type field = **6 = RequestWithContext** (the context-carrying request form), word1 `0x00000c…`.

### 3.2 How the fetched reports tie it to command 1 (SOURCE-REPORTED)

- **Matrix:** proxy table `0xb49eb0[6] = wrapper 0x1d4f90` (`w2=0x301, w3=1`) → **builder `0x1d5620`**; server carried-forward as dispatcher `0x5580 → sub_57E0` (cmd 1). Sibling rows: cmd 7 = `0x1d5070 → 0x1d5a40`; cmd 11 = `0x1d5290 → 0x1d6b20`; cmd 10 = `0x1d5270 → 0x73a60` (0 descriptors). Matrix verdict **PARTIAL**; it flags the client-one-descriptor-vs-server-8-raw-bytes mismatch as a **coverage gap, "not proof that the server ignores a descriptor."**
- **Provenance audit:** re-verifies the `0x1d5620 → cmd 1` row as a **command-id match only**, **descriptor layout UNKNOWN**, and states the proxy's **binding to `fsp-srv` is not re-derived** — only that the `N2nn5fssrv2sf16IFileSystemProxyE` typeinfo "exists in the 23.6.0 systemWeb/openWeb flats, which shows the type exists, not that this proxy is bound to it." Verdict **PROVENANCE_AUDIT_PARTIAL**; §8 records **no pid attribution was tested**.

### 3.3 Reconciliation — what this does and does not establish

- **Established (VERIFIED/SOURCE-REPORTED):** a 23.6.0 systemWeb proxy slot builds a command-1-shaped domain-CMIF frame via `0x1d5620`, carrying one `tag 0x19` descriptor and a `RequestWithContext` header.
- **UNKNOWN (two reports agree):** the **descriptor layout** of that one argument pair — so whether/how a pid travels in it cannot be reconciled against the server's 8-raw-byte read from static evidence. A *coverage gap*, not evidence the client controls the pid.
- **UNCONFIRMED:** that this proxy is actually **bound to `fsp-srv`** (only the interface typeinfo's presence is shown). "`0x1d5620` builds an fsp-srv cmd-1 frame" is the matrix's **inference**, not a proven binding.
- **Not observed at any callsite:** the **callsite survey** (23.0.0/23.5.0 applets) traced the applets' real `fsp-srv` path (`0x1d0adc` loads the `"fsp-srv"` string → accessor `0x62a120` → `0x628960`/`0x628ae0` → marshaller `0x629cb0`) and decoded **session-control** CMIF ids (`0`, `3`; domain-conversion / pointer-buffer-size class, INFERRED), **no fsp-srv service command**, and **no command 1**. It **refutes** the "command 7" belief (the `7` is a transport *type*, not a command id). No applet build on record is shown to issue `SetCurrentProcess`.

### 3.4 The "`0x301`" constant — reattributed (reconciled)

`0x301` is an **undecoded client proxy-table constant** (`w2=0x301` for cmd 1's wrapper `0x1d4f90`; `w3=0x301` for cmd 7's `0x1d5070` and cmd 11's `0x1d5290`); the matrix and provenance audit both record its semantics as **UNKNOWN** and state such observed constants are **not** a descriptor-type or ownership proof. Server-side, `0x301` is staged locally only by **command 11** (`sub_6320` `0x6334 mov w8,#0x301`). **It is not a process id.** (My first version's claim that it is "unrelated to command 1" was half-right: it is *not a pid*, but it *does* appear as command 1's wrapper constant `w2=0x301`.)

### 3.5 Bottom line on the wire frame

Whether the 8-byte server pid can be *supplied* through a client frame is **UNKNOWN at the descriptor level**, **unconfirmed at the binding level**, and **never observed at a callsite**. It does not change the verdict: by Ground A (§2), the server replaces whatever occupies the pid slot via the pid-taking (`byte[4]=1`) `OverwriteClientProcessId` path, so a client cannot choose the operative pid even with a well-formed frame.

---

## 4. CALLER-IDENTITY & AUTHORISATION ANALYSIS

- **Per-command gate is *shape* validation, not authorization.** The `vtable[0]` gate (`desc_0x258xxx`) validates request shape (in-size/buffers/objects); it carries no capability bits, program-id, or ACL reference (confirmed by the descriptor decode, §2.3, and consistent with `FSP_SRV_HANDLER_INPUT_AUDIT.md` §5.1).
- **Identity is established by the send-pid mechanism, kernel-side.** Command 1 is the sole pid-taking command in the audited set; the handler sources the pid via `OverwriteClientProcessId`, i.e. from the kernel-stamped sender pid, which the client cannot forge. FS access-control for the session is thereafter keyed to that identity (the per-key context cache, §2.6).
- **No caller-PID equality comparison exists or is needed.** A check "is the supplied pid == my pid?" would be meaningless here because the supplied placeholder is discarded in favour of the kernel pid. Its absence is therefore *expected*, not a gap.

---

## 5. REACHABILITY ANALYSIS (each link assessed separately)

| # | Question | Finding | Basis |
|---|---|---|---|
| **A** | Can a web applet open `fsp-srv`? | **YES** | openWeb service-ACL lists `fsp-srv` (`S2_23.5.0_openWeb_service_acl.json:64`); 23.6.0 systemWeb links the `fsp-srv` client proxy (string `.rodata 0x98A421`). |
| **B** | Can it invoke command 1? | **NOT SHOWN / UNKNOWN** | The server accepts cmd 1 on any `fsp-srv` session, and the matrix infers a cmd-1 builder (`0x1d5620`) exists — but the **callsite survey found no applet actually issues an fsp-srv service command** (it refutes the old "command 7" belief; decoded ids on the real path are session-control `0`/`3`), and the proxy's binding to `fsp-srv` is **unconfirmed** (§3). No command-1 client callsite is on record. |
| **C** | Can it control the PID the server consumes? | **NO** | By Ground A (§2): cmd 1 is a pid-taking command (`byte[4]=1`) and the server replaces the pid slot via `OverwriteClientProcessId` before use. The client cannot choose the operative pid. The client-frame descriptor layout is UNKNOWN (§3.3) but is moot — the server sources the pid, not the client. **This is the decisive break.** |
| **D** | Can the server use that PID to reach another process's FS state? | **NO** | The pid is the caller's own; the per-session/per-key FS context (§2.5–§2.6) is therefore the caller's own. No path accepts a foreign pid. |
| **E** | Demonstrated security consequence? | **NONE** | No cross-process access, no confused deputy, no primitive. |

A positive **A** does not imply **B** (and **B is not shown**); even granting **B**, **C is NO**, which severs the chain before **D/E**. The chain thus breaks at **two** independent points.

---

## 6. CONSEQUENCE ANALYSIS

The hypothesised consequence (FS acting on another process via a client-chosen pid) **requires client control of the operative pid (link C)**, for which there is no evidence — the server sources the pid via the pid-taking `OverwriteClientProcessId` path (§2). There is no evidenced memory-safety issue in `sub_57E0` either: the single raw read is length-guarded (`subs #8; b.lo`), and the value is handed to a framework method and a service vtable call, with no arithmetic on attacker data. **No crash, overflow, OOB, type-confusion, or escalation is evidenced or implied.** All six reconciled reports concur that no defect is demonstrated.

---

## 7. CORRECTIONS TO EARLIER / NAMED REPORTS

0. **Self-correction (supersedes this report's first version).** My first version claimed `0x1d5620` was "not command 1 / incompatible with command 1." **That was wrong.** The matrix and provenance audit (both local 23.6.0 client decodes) assign `0x1d5620` to command 1 (proxy table `0xb49eb0[6]` → wrapper `0x1d4f90` `w3=1` → builder `0x1d5620`), and my own disassembly agrees. The corrected position is in §3: `0x1d5620` *is* the matrix's cmd-1 builder; its descriptor layout is **UNKNOWN**, its binding to `fsp-srv` is **unconfirmed**, and the pid question is resolved on the **server** side (Ground A), not by refuting the client builder.
1. **The "`0x301` argument pair" is an undecoded client proxy-table constant, not a PID.** It appears as cmd 1's wrapper constant (`w2=0x301`) and as cmd 7/11's (`w3=0x301`); the matrix and provenance audit record its meaning as UNKNOWN. Server-side it is staged only by command 11 (`0x6334`). My first version's "unrelated to command 1" was half-right (not a pid) but wrong that it never appears for cmd 1 (§3.4).
2. **The "command 7 is the applet's fsp-srv use" belief is REFUTED** by the client callsite survey: on the applets' real `fsp-srv` path the literal `7` is a HIPC transport *type*, not a command id, and the decoded CMIF ids are session-control (`0`/`3`). No fsp-srv *service* command — and no command 1 — is observed at a callsite (§3.3, §5-B). (My first version had cited cmd 7 as the plausible real use; that is withdrawn.)
3. **The task's "downstream PID map lookup `0x9bff0` / state op `0xa1800` / miss path `0x9c0b8`" are a program-context registry reached via a virtual getter (`0x85020`→`0x9BE90`), not a direct callee of `sub_57E0`.** `0x9C0B8` is the lookup-miss path returning Result `0x1ABE02` (§2.6). Their labels as "downstream of cmd 1" are only loosely correct (same identity-keyed subsystem, different entry).
4. **Command count:** the local `PHASE7_FSP_SRV_DISPATCH_DECODE.md` states **135** accepted ids; the binary (and `FSP_SRV_HANDLER_INPUT_AUDIT.md` §2.1) show **136** (command **1400 → `sub_13620`** via the out-of-range special case at `0x55A8`). Not material to cmd 1, recorded for completeness. The provenance audit corroborates the 136-count generation (`…_DECODE_v2.md`).
5. **Upstream report verdicts (reconciled, SOURCE-REPORTED).** matrix = **PARTIAL** (descriptor layouts UNKNOWN); provenance audit = **PROVENANCE_AUDIT_PARTIAL** (9 rows survive as command-id matches, 0 with verified descriptor layout, proxy→fsp-srv binding not re-derived); callsite survey = **UNKNOWN** (no fsp-srv service command decoded; no AUTHORIZATION_DEFECT); auth-mapping = **UNKNOWN**; dispatch-auth-boundaries = **PARTIAL_MAP**. None claims a defect. All are consistent with the server-side CLOSED finding and none contradicts it.

---

## 8. EVIDENCE TABLE

| Claim | Evidence (addr / instruction / value) | Binary | Label |
|---|---|---|---|
| FS.kip1 identity | SHA-256 `f4800749…`, 1,379,748 B; `package2_key_16` | FS.kip1 | VERIFIED |
| FS_image / systemWeb_flat hashes | `548736ea…` / `4202ec93…` (segs OK); systemWeb file `e671165c…` | both | VERIFIED |
| cmd 1 → `sub_57E0` | jump table `0x5580`, index `0x1E2551`, trampoline `0x55A4 b 0x57e0` | FS.kip1 | VERIFIED |
| raw-len guard ≥8 | `0x5838 subs x8,x8,#8; b.lo 0x5900`→Result `0x1CE0A` | FS.kip1 | VERIFIED |
| 8-byte placeholder read | `0x5854 ldr x8,[x9]; 0x5858 stur x8,[x29,#-8]` | FS.kip1 | VERIFIED |
| pid-overwrite call (position) | `0x585C ldr x8,[x20]; ldr x8,[x8,#8]; blr x8` with `x1=&slot`; unique to cmd 1 | FS.kip1 | VERIFIED |
| processor vtable identified | `0x256A78` (base `0x256A68`, ref @`0x259CB8`); slot[0]=`0x1C6160` gate (`ldrh w8,[x1]`), slot[1]=`0x1C6430`, slot[9]=`0x1C6BB0` | FS.kip1 | VERIFIED |
| `OverwriteClientProcessId` body writes msg-region pid | `0x1C6430 ldr x8,[x0,#0x10]; ldrb w9,[x8,#0x1a]; ldr x8,[x8]; ldr x8,[x8,x9,lsl#2]; str x8,[x1]; mov w0,wzr; ret` — reads `*(recv_msg_base + idx*4)`, overwrites slot | FS.kip1 | **VERIFIED** |
| domain sessions forward to same method | `0x256C98` slot[1]=`0x1C7DC0` thunk → base processor `vtable[1]` | FS.kip1 | VERIFIED |
| special-data pid slot is kernel-stamped | lives in kernel image, not FS.kip1 | — | NOT TESTED (platform guarantee) |
| forward to service impl | `0x5874 ldur x1,[x29,#-8]; 0x5878 ldr x8,[x8,#0x20]; blr x8` | FS.kip1 | VERIFIED |
| no caller-PID compare in handler | full `sub_57E0` disasm shows none | FS.kip1 | VERIFIED |
| cmd 1 descriptor pid-flag | `.data 0x2581B0 → .rodata 0x1E2DE8` = `18 00 10 00 01 00 00 00`; `byte[4]=1` unique | FS.kip1 | VERIFIED |
| Open*/ByCurrentProcess descriptors | cmd 2/11/51/200/203 `byte[4]=0` (see §2.3 table) | FS.kip1 | VERIFIED |
| HIPC `send_pid` parsed | `0x487F0 and w12,w10,#1` in parser `0x487C0` | FS.kip1 | VERIFIED |
| ByCurrentProcess read no pid | `sub_5970/ C4F0/ CA40`: no raw read; call service vtable `+0x28/+0x218/+0x230` | FS.kip1 | VERIFIED |
| registry miss path | `0x9BFF0`→`0xA1800`; `0x9C048 cbz`→`0x9C0B8` Result `0x1ABE02` | FS.kip1 | VERIFIED |
| registry reached via getter, not from `sub_57E0` | `0x85020`(vtables `0x24E448/0x24ED38`)→`0x9BE90`→`0x9BFF0` | FS.kip1 | VERIFIED |
| client builder `0x1d5620` = parameterized domain builder, cmd_id=w3, one tag-`0x19` descriptor | `0x1D5728 stp x8,x9,[x22,#0x10]` (`x9=w22`); `0x1D56D4 mov w8,#0x19`; hdr word0 `0x00010006` | systemWeb | VERIFIED (disasm) |
| `0x1d5620` assigned to fsp-srv **cmd 1** | proxy `0xb49eb0[6]`→`0x1d4f90`(`w2=0x301,w3=1`)→`0x1d5620` | systemWeb | SOURCE-REPORTED (matrix/prov. audit) |
| `0x1d5620` descriptor layout / whether a pid travels in it | not reconcilable with server 8-byte read | — | **UNKNOWN** (two reports concur) |
| proxy bound to `fsp-srv` | only `IFileSystemProxy` typeinfo present in applet | systemWeb | **UNCONFIRMED** |
| no applet issues an fsp-srv service cmd / cmd 1 | callsite path `0x1d0adc→0x62a120→0x629cb0` decodes session-control ids `0`/`3`; `7`=transport type | 23.0.0/23.5.0 applets | SOURCE-REPORTED |
| `0x301` = undecoded proxy-table constant (NOT a pid) | client `w2/w3=0x301` (cmd 1/7/11); server `0x6334 mov w8,#0x301` only in cmd 11 | both | VERIFIED value / UNKNOWN meaning |
| fsp-srv in applet ACL / linked | `S2_23.5.0_openWeb_service_acl.json:64`; systemWeb `.rodata 0x98A421 "fsp-srv"` | — | VERIFIED |

**Source paths.** FS.kip1 source: `…\Firmware_23.6.0\titles\0100000000000819\Data\6fbeea34….nca\section0\nx\package2`. systemWeb source: `…\Firmware_23.6.0\titles\0100000000001042_systemWeb\Program\2c500250….nca\section0\main`. Keys: `…\switch\prod.keys` (used locally only; **not reproduced here**).

---

## 9. INPUTS ACTUALLY READ / BINARIES INSPECTED, AND WHAT WAS MISSING

**Named input reports — availability and resolution (per rule, stated explicitly). After the user supplied the sibling `project-zero-website` repo, five previously-absent reports were fetched (raw GitHub) and reconciled against the binary.**

| # | Named input | Status | Resolution |
|---|---|---|---|
| 1 | `phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md` | **NOT OBTAINED** | not in the `project-zero-website/reports` tree; not fetched |
| 2 | `phase6-current-set/PHASE6_09_REPORT.md` | **NOT OBTAINED** | not in that tree; not fetched |
| 3 | `ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | **FETCHED & reconciled** | assigns `0x1d5620`→cmd 1; verdict PARTIAL; flags 1-descriptor-vs-8-byte coverage gap (§3.2) |
| 4 | `ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | **FETCHED & reconciled** | re-verifies cmd-1 row as command-id match only; descriptor UNKNOWN; proxy→fsp-srv binding not re-derived; verdict PROVENANCE_AUDIT_PARTIAL (§3.2) |
| 5 | `ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | **FETCHED & reconciled** | no fsp-srv service command / no cmd-1 callsite; refutes "cmd 7"; 23.0.0/23.5.0 applets; verdict UNKNOWN (§3.3, §5-B) |
| 6 | `ipc-command-auth-mapping/…` | **FETCHED & reconciled** | no server impl decoded; verdict UNKNOWN; no defect |
| 7 | `ipc-dispatch-auth-boundaries/…` | **FETCHED & reconciled** | confirms 136 cmds; never mentions send-pid; verdict PARTIAL_MAP |
| 8 | `ipc-fsp-srv-dispatch/PHASE7_FSP_SRV_DISPATCH_DECODE.md` | **ON DISK** | `reports\phase7-fsp-srv-dispatch-upload\…` (135-count generation), read in full, re-verified on the binary |
| 9 | `ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md` | **not separately fetched** | the matrix/provenance audit corroborate its 136-count content; local copy is the 135-count generation |

Reports #3–#7 are **third-party model-generated analyses** (some with unverifiable correction banners, e.g. the callsite survey's), treated as **SOURCE-REPORTED** data, not primary evidence; I did not adopt any claim from them without either binary corroboration or an explicit label. Reports #1, #2, #9 were not obtained; I did **not** reconstruct them or substitute look-alikes.

**On-disk reports read:** `reports\phase7-fsp-srv-dispatch-upload\PHASE7_FSP_SRV_DISPATCH_DECODE.md`; `reports\fsp-srv-handler-input-audit\FSP_SRV_HANDLER_INPUT_AUDIT.md`; `reports\IPC_NIFM_FSP_DESCRIPTOR_CONSISTENCY.md`; `SWITCH_RESEARCH_INDEX.md`.

**Binaries actually inspected (first-hand, this task):** `FS.kip1` / `FS_image.bin` (23.6.0, re-extracted, `f4800749…`) and `systemWeb` `main` / flat image (23.6.0, re-decompressed, `e671165c…`). Scripts used: project `extract_fs.py`; my `fsdis.py`, `xref.py`, `desc2.py`, `nsodec.py` (scratchpad). **Comparison with the compressed-NSO applet-offset convention from 23.0.0/23.5.0 was *not* used for any conclusion** — the client analysed is 23.6.0, matching the server.

---

## 10. UNRESOLVED QUESTIONS

1. ~~`OverwriteClientProcessId` callee body.~~ **RESOLVED this task** (§2.2a): processor vtable `0x256A78`, slot[1] = `0x1C6430`, fully disassembled — it writes `*(received_msg_base + pid_index*4)` (the message's special-data pid) into the slot, discarding the client bytes. The only part not in `FS.kip1` is the kernel's stamping of that special-data slot (platform guarantee, see §2.2a residual).
2. **Whether any systemWeb/openWeb client path actually issues command 1, and the descriptor layout of the `0x1d5620` frame.** A matrix-inferred cmd-1 builder (`0x1d5620`) exists, but its single-descriptor layout is UNKNOWN, its binding to `fsp-srv` is unconfirmed, and the callsite survey found no applet that issues any fsp-srv service command (§3.3). So link B is **NOT SHOWN**. Moot for the verdict (link C is NO regardless of B), but it is the second-largest residual gap after #1.
3. **The service object's SetCurrentProcess impl (`object->vtable[+0x20]`) internals**, and its exact wiring to the per-key context cache (§2.6), were not fully traced (the service vtable is a runtime object).
4. **Kernel-side send-pid authentication** is treated as the standard Horizon platform guarantee; it was not re-verified inside the kernel image in this task (out of scope: FS is the target binary).

---

## 11. NEXT-STEP RECOMMENDATION

The previously-recommended step — line-tracing the processor `vtable[1]` — **is done** (§2.2a); the server-side chain is now fully instruction-grounded and the **CLOSED** verdict stands. Remaining avenues, all low priority and none capable of overturning the verdict:
- **Kernel send-pid authentication (the only link outside `FS.kip1`).** Verify in the kernel image that the HIPC special-data pid slot is kernel-written and unforgeable when the send-pid bit is set. This is the documented platform guarantee; confirming it would close item (iii) but requires the kernel binary, a different target.
- **Client descriptor layout (moot).** Decode the single `tag 0x19` descriptor the `0x1d5620` frame emits to close the client-side coverage gap (ii); it does not change server behaviour.
- **Reachability (moot).** Enumerate systemWeb's `fsp-srv` stubs to confirm no web-content path issues cmd 1 (the callsite survey already found none on 23.0.0/23.5.0 applets).

---

## 12. GLOBAL SELF-REVIEW

1. **Addresses vs binary/convention.** All FS.kip1 addresses are load-base-0 VAs = `FS_image.bin` offsets; all systemWeb addresses are flat `.text` (memoff 0) offsets. The two conventions are never mixed; the applet `−0x80`/`−0x100` rules are not applied to either binary used here.
2. **Hashes/sizes.** Every hash and size in §1/§8 was computed by me this task from the actual files.
3. **Labelling.** Each claim is marked VERIFIED / INFERRED / NOT TESTED / UNKNOWN (§8, §10); identity classes separated (§1).
4. **Client frame not inferred from a name or a constant, and a prior error corrected.** `0x1d5620` was disassembled first-hand (command id is a *parameter*, one tag-`0x19` descriptor). My first version over-reached in calling it "not command 1"; this version adopts the matrix/provenance-audit assignment (cmd 1) while labelling the descriptor layout UNKNOWN and the fsp-srv binding unconfirmed (§3). No claim rests on the `0x301` constant, whose meaning is UNKNOWN.
5. **Cross-version handling.** Server = 23.6.0 FS.kip1; client-builder analysis = 23.6.0 systemWeb. The callsite survey and auth-mapping/dispatch-boundaries reports cover **23.0.0/23.5.0 applets**; their client facts are labelled as older-build and no 23.6.0 conclusion rests on a cross-version transfer (§0, §9).
6. **No vulnerability/escalation/confused-deputy claimed** — the attacker-control link (C) has no supporting evidence and link B is not shown, so no chain exists (§5, §6); all six reconciled reports concur.
7. **Inputs read / binaries inspected** are listed in full (§9), including the five fetched reports, the on-disk files, the first-hand binaries, and the scripts.
8. **Status of each named input stated, not reconstructed** (§9): five of nine were fetched and reconciled; two (`PHASE6_07/09`) and the `_v2` dispatch copy were not obtained and were not reconstructed. Fetched reports are treated as SOURCE-REPORTED, third-party, model-generated data. No secrets, keys, tokens, or personal data appear in this report; Nintendo binary bytes are referenced by hash only.

---

## 13. PLAIN-LANGUAGE SUMMARY

1. I rebuilt the 23.6.0 file-system program (`FS.kip1`, fingerprint `f4800749…` — an exact match) and the 23.6.0 web-browser applet (`systemWeb`) from the firmware on disk, and disassembled both myself.
2. Command 1 ("set current process") reads 8 bytes from the caller, but those 8 bytes are a **placeholder**. I disassembled the exact system routine the handler calls next (processor method at `0x1C6430`): it **throws the caller's 8 bytes away** and instead writes the sender's process id that it reads out of the received message's kernel-controlled area — a value the caller cannot fake. The command is also flagged in the firmware's own command table as a "takes process-id" command, matching that behaviour.
3. So the service always acts on **the caller itself**; there is no check comparing the pid to the caller because none is needed, and the "by current process" commands (2/200/203) simply reuse that caller identity.
4. The web applet *can* reach the file-system service. The builder the task pointed at (`0x1d5620`) is — per two reports that decoded the client, and my own disassembly — command 1's builder (I corrected my first version, which wrongly said it was not). But its one argument's internal layout could not be decoded, its link to the file-system service is unconfirmed, and a survey of the applets' real calls found **no file-system service command issued at all** (the long-assumed "command 7" turned out to be a transport code, not a command). So there is no evidence any applet even issues command 1.
5. **Verdict: CLOSED.** Command 1 cannot make the file system operate on another process, on two independent grounds (the server sources the process id itself, now proven instruction-by-instruction; and no reachable client path even issues the command). The one thing I could not open — because it lives in the kernel, not the file-system program — is the kernel's own guarantee that the message's process-id slot cannot be forged; that is the standard platform behaviour. **No security hole is claimed, and all six cross-checked reports agree none is demonstrated.**
