# Phase 8 Task 5 — Settings cmd 10 Downstream Reader Audit

Firmware target: 23.6.0. Static analysis only. No vulnerability or jailbreak is claimed.

## Executive verdict

| Sub-Question | Verdict | Justification / Evidence |
|---|---|---|
| A. set:sys dispatcher & cmd 10 handler identification | **PARTIAL** | Six SFCI dispatchers were located in the settings text segment; the cmds 0–17 dispatcher at `0x28ed0` (`cmp w4, #0x11` at `0x28ef0`, jump table `0x8860e`, base `0x28f14`) is the strongest set:sys candidate, but the supplied decompressed image has a corrupted rodata/jump-table region, so the exact cmd 10 case block cannot be proven from this image alone. |
| B. Cmd 10 request parsing & descriptors | **UNKNOWN** | The candidate dispatcher family validates an SFCI header and a minimum `0x10`-byte request span (e.g. `0x2d390`–`0x2d3bc` in the cmds 2–27 dispatcher), but cmd 10's own descriptor types could not be assigned without the intact jump table or the raw settings main. |
| C. Cmd 10 source/destination capacities & copy lengths | **UNKNOWN** | No copy length can be honestly attributed to cmd 10 from the corrupted image; confirmed bounds arithmetic for the dispatcher and candidate case blocks is given in Bounds and arithmetic, and the cmd 10 row remains UNKNOWN pending the raw settings main (reported raw size 293,878 bytes). |
| D. Downstream consumers of cmd 10 output | **PARTIAL** | All six clients are confirmed set:sys clients with code xrefs to the `set:sys` string (e.g. ns VA `0x2eb998`, xref `adr` at `0x29782c`), but no client was proven to invoke specifically command 10. |
| E. Clients reading SystemVersion file & validation | **PARTIAL** | All six clients contain `SystemVersion` strings, but as task/class/callback names (e.g. ns `nn.nssrv.AsyncSafeSystemVersionTask` at `0x2b747e`), not file paths; no client showed `/SystemVersion`, `SystemVersionFile`, or `bis:/` in its decompressed image, which does not prove absence of a dynamically built path. |
| F. Runtime reachability | **NOT TESTED** | Static evidence only: client ACLs in npdm list `set:sys` as a client service for all six clients (e.g. ns main.npdm SHA-256 `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1`); runtime invocation was not tested. |

Overall verdict: **PARTIAL**. The earlier draft's central downstream claim was wrong and is corrected below. A later correction pass with the intact raw settings main (see Correction addendum) identifies the cmd 10 case block and handler; downstream cmd 10 invocation by clients remains UNKNOWN, so no complete trigger-to-consequence chain exists and no vulnerability is claimed.

## Input reports actually read

| File | Size | Status | Search performed if missing |
|---|---|---|---|
| PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md | — | MISSING | Searched the workspace recursively for `PHASE7_06*`, `PHASE6_05*`, and `*SETTINGS*.md`; only the defective Phase 8 draft itself matched. Contents were not invented. |
| PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md | — | MISSING | Same bounded search as above; zero matches. Contents were not invented. |
| Earlier settings IPC reports in the corpus | — | MISSING | Same bounded search as above; no earlier settings IPC report was present. |
| Defective Phase 8 draft by OpenCode | 6,166 bytes class | READ | Read completely; corrected in this report. |
| Ultra-specific Phase 8 prompt (v2) | — | READ | Read completely, including the mandatory checklist points 2–7 and the original Task 5 prompt. |

Prompt-provided context, attributed to the prompt and not verified here: Phase 7 Task 6 closed set:sys cmd 3/4 with a server-global `0x100`-byte SystemVersion cache, no client bytes, destination bounded; Alfredo correction: settings set:fd+2; `0x2D504` command 11.

## Artifact identities

Version evidence: LibAppletOff, systemWeb, and openWeb RomFS buildinfo contains `nup_version:23.6.0` (container offset `0x15e7a`), so the `Firmware_23.6.0/` prefix is used for those three. For ns, nim, miiEdit, and settings, 23.6.0 is a reasonable inference from a single dump set (keygen/sdk_addon consistency) but is not proven title-by-title from the supplied files; their paths are given without the version prefix and the version column says so.

| Artifact | Package-relative path | Size | SHA-256 | Version |
|---|---|---:|---|---|
| settings main, decompressed image as supplied (corrupted rodata, see below) | `titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` (decompressed form) | 705,879 | `dfb81b79988f570c8e1f99343e1793a17f2b33137ca9e66fefadbab6d8905d5e` | 23.6.0 inferred, not proven |
| settings main, raw NSO | `titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` | 293,878 reported | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` reported, unverified | MISSING from supplied files |
| settings container | `titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca` | — | — | MISSING from supplied files |
| ns container (plaintext) | `titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca` | 1,892,864 | `f64563fd1f4d20758422b765dde4078b6da01bcb4230159ff95d1d44a75edbd5` | 23.6.0 inferred |
| ns main raw NSO | `titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` | 23.6.0 inferred |
| ns main decompressed image | same main, segments decompressed per NSO header | 3,875,344 | `586c3ec79db6668509ad5bd72834967d47b2b5e69da1a48f270f1788c093c38c` | 23.6.0 inferred |
| nim container (plaintext) | `titles/0100000000000025_nim/Program/19ec3c187597d26e205fd6171f7f0bc8.nca` | 1,281,536 | `42e73ff321f0c3e61b67a90c07fa22645857d63df92005cb7334763f863615e3` | 23.6.0 inferred |
| nim main raw NSO | `titles/0100000000000025_nim/Program/19ec3c187597d26e205fd6171f7f0bc8.nca/section0/main` | 1,271,872 | `5aa7d2d07255e0d8bc1fffeb1f397f9898a44c0ca63742b7945d0d48dd55aa44` | 23.6.0 inferred |
| nim main decompressed image | same main, segments decompressed per NSO header | 2,507,080 | `915d02d2a1db21837c76a8be6ce693816ae79f6f75685897a5c3ccfda165ae3e` | 23.6.0 inferred |
| miiEdit container (plaintext) | `titles/0100000000001009_miiEdit/Program/c5d032046782d4bd6fc4b5c012a4e110.nca` | 16,103,424 | `89af4368f9674c989379aa935354b8f7727cb47ff6cfa047014e84c9136a07f5` | 23.6.0 inferred |
| miiEdit main raw NSO | `titles/0100000000001009_miiEdit/Program/c5d032046782d4bd6fc4b5c012a4e110.nca/section0/main` | 3,184,079 | `af98da8e3ea90ab9cd60135b815aec12d8b4a9b2cbdd51fd1b48a6408cb0000b` | 23.6.0 inferred |
| miiEdit main decompressed image | same main, segments decompressed per NSO header | 5,968,304 | `d97d91e1ecb11abef369b18ad83dc8ae012e05cdf376cc9a4cb061f215c4827e` | 23.6.0 inferred |
| LibAppletOff container (plaintext) | `Firmware_23.6.0/titles/010000000000100f_LibAppletOff/Program/79b232b599a2f0c8129646c90ba14dca.nca` | 7,009,792 | `a260935c41feb07ea7a187069aeff0f4e3262a8c47a42c90b0fa50988bf6b034` | 23.6.0 confirmed by buildinfo |
| LibAppletOff main raw NSO | `Firmware_23.6.0/titles/010000000000100f_LibAppletOff/Program/79b232b599a2f0c8129646c90ba14dca.nca/section0/main` | 6,904,554 | `b33bd3a263ad0b5436f42e77d381aa6c44e1bb22ebbe5ae512e8b3742ae636ae` | 23.6.0 confirmed |
| LibAppletOff main decompressed image | same main, segments decompressed per NSO header | 10,997,168 | `51eaa3875970826eb8bba4543ce90d1c7d644e152b64de7869adda134523d49a` | 23.6.0 confirmed |
| systemWeb container (plaintext) | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca` | 7,126,528 | `fde7d2edd4bffda3735274e97966c443afb8093db19cd5c235b5fc1d485772d3` | 23.6.0 confirmed by buildinfo |
| systemWeb main raw NSO | `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | 23.6.0 confirmed |
| systemWeb main decompressed image | same main, segments decompressed per NSO header | 12,369,672 | `713f083844dd552ab915ec27b1b27d78df92775beada7d1e9770fa1e9c9fe654` | 23.6.0 confirmed |
| openWeb container (plaintext) | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca` | 7,112,704 | `b66e15ab082895b38511e302e887c494780def984dd5f424b576730f056ba1f5` | 23.6.0 confirmed by buildinfo |
| openWeb main raw NSO | `Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | 23.6.0 confirmed |
| openWeb main decompressed image | same main, segments decompressed per NSO header | 12,340,992 | `81db50e6be13aa8d2cbda3f8ab7883fb3ba5ce0cc1885bff11fb3da15c0c37d6` | 23.6.0 confirmed |

NSO decompression method for clients (CONFIRMED): header `NSO0`, flags `0x3f`; text/ro/data each decompressed separately with its own compressed size from the header; SHA-256 of all 18 decompressed segments matched the header hashes. The earlier scripts' method, `lz4.block.decompress(data[0x109:])` as one block, fails on all six client mains because text starts at file offset `0x101`–`0x10a`, not `0x109`; those scripts then fell back to scanning compressed data, producing false negatives.

Settings image integrity (CONFIRMED problem): the supplied decompressed settings image has coherent text-segment code but a corrupted rodata region: no `MOD0`, fused strings, a repeated `yzyz` pattern, and jump-table bytes at `0x8860e`, `0x88632`, `0x88722`, and `0x8873c` that decode to wild targets outside the case blocks. It is consistent with single-block LZ4 decompression continuing past the text segment into compressed ro/data. Therefore string offsets in that region (`set:cal` at file offset `0x88a2d`, `set:fd` at `0x8900d`, `set:sys` at `0x891f1` in the supplied image) are not reliable virtual addresses, and command-to-case mapping via jump tables cannot be proven from this image.

## Dispatcher and cmd 10 handler

Six SFCI dispatchers were located in the settings text segment by searching for the SFCI magic construction (`mov w10, #0x4653` / `movk w10, #0x4943, lsl #16`) at `0x28de8`, `0x2a248`, `0x2d3a8`, `0x2e538`, `0x2ea48`, and `0x6cda8`. Their switch functions are:

| Switch | Command range (CONFIRMED from code) | Jump table / base | Interface assignment |
|---|---|---|---|
| `0x28ed0` | cmds 0–17 (`cmp w4, #0x11` at `0x28ef0`, `b.hi 0x2936c`) | table `0x8860e`, base `0x28f14`, `ldrh` entries | INFERENCE: set:sys candidate (18 commands; case blocks load sequential globals `0xac140`–`0xac1a8`) |
| `0x2a330` | cmds 0–119 (`cmp w4, #0x77` at `0x2a350`) | table `0x88632`, base `0x2a378`, `ldrh` entries | INFERENCE: large settings interface (set) |
| `0x2d490` | cmds 2–27 (`sub w9, w4, #2` at `0x2d4a4`, `cmp w9, #0x19` at `0x2d4b4`) | table `0x88722`, base `0x2d4d4`, `ldrb` entries | INFERENCE: set:fd candidate (numbering starts at 2, matching the Alfredo note's `set:fd+2`) |
| `0x2e620` | cmds 0, 1, 2 by compare chain (`cmp w4, #2` at `0x2e620`) | no jump table | UNKNOWN interface |
| `0x2eb30` | cmds 0–`0x150` sparse (`cmp w4, #0x150` at `0x2eb30`) | table `0x8873c`, base `0x2eb54`, `ldrb` entries | UNKNOWN interface |
| `0x6ce90` | cmds 0–4 by compare chain (`cmp w4, #1/#2/#3/#4` at `0x6ceb0`–`0x6cec8`) | no jump table | UNKNOWN interface |

Interface assignment is INFERENCE, not CONFIRMED: the service-name strings sit in the corrupted rodata region and have no adrp/add xrefs in the supplied image, so no dispatcher can be tied to a service name by xref from this image alone. Command ranges and switch mechanics are CONFIRMED from text-segment code.

Cmd 10 handler: UNKNOWN as a proven address. In the set:sys candidate switch at `0x28ed0`, case blocks in layout order start at `0x28f14`, `0x28fd0` (tail-call `0x2a060`), `0x28fe8` (tail-call `0x29bd0`), `0x29000`, `0x29050` (tail-call `0x29eb0`), `0x29068` (tail-call `0x29740`), `0x29080` (tail-call `0x29d40`), `0x29098`, `0x29154` (tail-call `0x295c0`), `0x2916c` (tail-call `0x29410`), `0x29184`, `0x29240` (tail-call `0x298f0`), `0x29258` (tail-call `0x29a60`), and `0x29270`. Layout order is not proof of command order, and the jump table that would prove it is corrupted, so no block is claimed as cmd 10.

Alfredo correction check: **NOT CONFIRMED**. Instruction at `0x2D504` is `mov x19, x8`, the start of a case block inside the cmds 2–27 switch at `0x2d490` (it loads global `0xac310`, reads a u32 input after a `subs x8, x8, #4` length check at `0x2d534`, and calls vtable offset `0x40` at `0x2d554`). Whether that block is command 11 cannot be proven from the corrupted jump table at `0x88722`; decoding that table as-is gives wild targets (for example cmd 11 would land mid-block at `0x2d69c`), which is evidence the table bytes are corrupted, not evidence of the mapping. The `set:fd+2` part is consistent with this switch's numbering starting at 2 (INFERENCE).

Related confirmed backend: function `0x280f0` copies a `0x100`-byte server-global cache at VA `0x21c390` to a caller buffer (`mov w2, #0x100` at `0x28130`, call at `0x28134`) when a cache-valid flag at `0x21c308` is set, otherwise it opens a file whose path string VA is `0x885f4` (contents corrupted in the supplied image), reads `0x100` bytes into the cache (`mov w3, #0x100` at `0x28250`), sets the flag, and copies out. This matches the prompt-provided Phase 7 description of a `0x100`-byte SystemVersion cache; which commands reach `0x280f0` is UNKNOWN because it has no direct `bl` caller in the text segment (vtable-dispatched).

## Cmd 10 request/response trace

What is CONFIRMED for the dispatcher family, from text-segment code:

- Request span validation: the SFCI wrapper loads the request pointer/length pair, requires at least `0x10` bytes (`subs x9, x9, #0x10` / `b.lo` error, e.g. `0x2d398`–`0x2d39c`), checks the SFCI magic `0x49434653` (`0x2d3a8`–`0x2d3b8`), and reads the command ID from request offset `0x8` (`ldr w4, [x8, #8]` at `0x2d3bc`).
- Response construction: on the error/response path the wrapper writes the SFCO magic `0x4f434653` and a result code into the response buffer (e.g. `0x2d444`–`0x2d458`).
- Case-block pattern in the set:sys candidate: each inline block first calls vtable offset `0x0` with a sequential global object (`0xac140`–`0xac1a8`), then a typed accessor (vtable offsets `0x20`/`0x38`/`0x40`/`0x50`/`0x60` in the inline blocks), then obtains a response descriptor with a `0x10`-byte minimum check (`cmp x9, #0x10`, e.g. `0x28f94`–`0x28f98`) before storing the result pointer.
- Input length checks in the cmds 2–27 switch blocks: u32 inputs require at least 4 bytes (`subs x8, x8, #4` at `0x2d534`, error `0x2d8cc`); bool inputs require at least 1 byte and mask with `and w1, w9, #1` (`0x2d614`–`0x2d630`).

What remains UNKNOWN for cmd 10 specifically: descriptor types accepted, source buffer address/capacity/origin, destination buffer address/capacity/owner, every copy offset and length, and each limit check. Bounded search performed: full text-segment disassembly of the supplied image, all six SFCI dispatchers located, all case blocks of the cmds 0–17 switch enumerated, jump tables at `0x8860e`/`0x88632`/`0x88722`/`0x8873c` decoded and found corrupted. Without the raw settings main, attributing any specific block to cmd 10 would be speculation.

## Bounds and arithmetic

| Case | Source offset | Length | End offset | Destination capacity | Within bounds? YES/NO/UNKNOWN |
|---|---|---|---|---|---|
| SFCI request header check (dispatcher family, e.g. `0x2d390`) | 0x0 | 0x10 required minimum | 0x0 + 0x10 = 0x10 | request span length from descriptor | YES if span ≥ 0x10, else error branch `0x2d40c` |
| set:sys candidate command range (`0x28ef0`) | cmd ID at request +0x8 | cmds 0–17 accepted | 17 + 1 = 18 commands | jump table 18 entries at `0x8860e` (corrupted) | UNKNOWN (table corrupted) |
| cmds 2–27 switch range (`0x2d4a4`–`0x2d4b4`) | cmd ID − 2 | 0–0x19 accepted | 2 + 0x19 = 27 max command | jump table 26 entries at `0x88722` (corrupted) | UNKNOWN (table corrupted) |
| u32 input case block (`0x2d504`) | request payload +0x0 | 4 required (`subs x8, x8, #4`) | 0 + 4 = 4 | input span | YES if span ≥ 4, else error `0x2d8cc` |
| bool input case block (`0x2d5dc`) | request payload +0x0 | 1 required, masked `& 1` | 0 + 1 = 1 | input span | YES if span ≥ 1, else error `0x2d8cc` |
| Response descriptor minimum (set:sys candidate blocks, e.g. `0x28f94`) | response +0x0 | 0x10 required (`cmp x9, #0x10`) | 0 + 0x10 = 0x10 | response span | YES if span ≥ 0x10, else error path |
| SystemVersion cache copy backend (`0x280f0`) | cache VA `0x21c390` + 0x0 | 0x100 (`mov w2, #0x100` at `0x28130`) | 0x21c390 + 0x100 = 0x21c490 | caller buffer, capacity set by caller | UNKNOWN (caller not identified) |
| Cmd 10 copy operations | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |

## Downstream consumers

All six clients were decompressed correctly per NSO header (see Artifact identities) and searched in the decompressed image. Offsets below are virtual addresses (image base 0). Function starts estimated from the preceding `ret` are INFERENCE; string VAs and xref instructions are CONFIRMED.

| Client | `set:sys` VA / code xref | `SystemVersion` context | Classification |
|---|---|---|---|
| ns | `0x2eb998` / `adr` at `0x29782c` (function ≈ `0x297730`) | `0x2b7490` inside `nn.nssrv.AsyncSafeSystemVersionTask` (`0x2b747e`); also `system_version` at `0x2b4982`, `0x2b7a3e` | set:sys client CONFIRMED; cmd 10 invocation UNKNOWN; file read no evidence |
| nim | `0x1df316` / `adr` at `0x1a1abc` (function ≈ `0x1a19c0`); also `set:cal` `0x1defd6` / `adr` at `0x1a04fc` | `0x1ca51d` inside `nn.nim.SafeSystemVersionTask` (`0x1ca512`) | set:sys client CONFIRMED; cmd 10 invocation UNKNOWN; file read no evidence |
| miiEdit | `0x479b56` / adrp `0x32e7a8` + add `0x32e7ac` (function ≈ `0x32e698`) | `0x3fb232` inside `_SystemVersion` (`0x3fb231`) | set:sys client CONFIRMED; cmd 10 invocation UNKNOWN; file read no evidence |
| LibAppletOff | `0x891985` / adrp `0x6f2628` + add `0x6f262c` (function ≈ `0x6f2530`) | `_SystemVersion` at `0x7d8cf7`; `SafeSystemVersionChecker.cpp` path at `0x7db265`; `onSystemVersionCheckFailure` at `0x7e1e84` | set:sys client CONFIRMED; cmd 10 invocation UNKNOWN; file read no evidence |
| systemWeb | `0x9db955` / adrp `0x625344` + add `0x625348` (function ≈ `0x625218`) | `_SystemVersion` at `0x9263f7`; `SafeSystemVersionChecker.cpp` at `0x9292cd` with xref adrp `0x319a0` + add `0x31a0c`; `onSystemVersionCheckFailure` at `0x92fdb9` | set:sys client CONFIRMED; cmd 10 invocation UNKNOWN; file read no evidence |
| openWeb | `0x9d6155` / adrp `0x6253c4` + add `0x6253c8` (function ≈ `0x625298`) | `_SystemVersion` at `0x9211bc`; `SafeSystemVersionChecker.cpp` at `0x924230`; `onSystemVersionCheckFailure` at `0x92a21f` | set:sys client CONFIRMED; cmd 10 invocation UNKNOWN; file read no evidence |

In every client the `set:sys` string is surrounded by CMIF client-proxy RTTI for `nn::settings::ISystemSettingsServer` (plus `ISettingsServer` in ns/miiEdit/web and `IFactorySettingsServer` in nim), supporting the classification as set:sys clients. No client image contains `/SystemVersion`, `SystemVersionFile`, `bis:/`, or `GetSystemVersion` as strings; that is a bounded negative result over decompressed images, not proof that no file is read via a dynamically built path or another service. The earlier draft's ns offset `0x168db3` is an offset inside the compressed ro segment of the raw ns main, not a decompressed VA; the real VA is `0x2eb998`. The earlier draft's zero-hit claims for the other five clients are retracted: they were artifacts of scanning compressed data.

Which clients read the SystemVersion file directly: no evidence for any of the six; the settings server itself reads a file into the `0x100`-byte cache in backend `0x280f0` (path string VA `0x885f4`, contents corrupted in the supplied image). How clients validate SystemVersion contents: UNKNOWN; the `SafeSystemVersionChecker` names in LibAppletOff/systemWeb/openWeb and `SafeSystemVersionTask` names in ns/nim indicate version-check logic exists, but its validation was not traced to instruction level in this pass.

## Reachability

Static level (CONFIRMED): all six clients list `set:sys` as a client service in their npdm ACL (ns also `set`; nim also `set:cal` without `set`; miiEdit/LibAppletOff/systemWeb/openWeb also `set`). npdm SHA-256 values: ns `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1`, nim `d1d137576a0b8877e4cffe6d3dc7c8cb2664106f27503920fc48556a1ef4f069`, miiEdit `e9a170ac6e8976df798f361c836249be5cb90b6f2b5bff8d263798952da4d1c3`, LibAppletOff `dd2a6084bd3ffa2d29454480c18c7796354a817d02a197a1db70ad9eca49f273`, systemWeb `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608`, openWeb `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1`. Settings npdm is MISSING with its container.

Runtime reachability, actual cmd 10 invocation by any client, and dynamic behaviour: **NOT TESTED**.

## Corrections to prior reports

- The earlier Phase 8 draft's claim of zero `set:sys`/`SystemVersion` hits in nim, miiEdit, LibAppletOff, systemWeb, and openWeb is false; all six contain both strings after correct per-segment NSO decompression, with code xrefs listed above.
- The earlier draft's ns offset `0x168db3` is a raw-file offset inside compressed data, not a virtual address; the decompressed VA is `0x2eb998`.
- The earlier draft's artifact hashes are hashes of raw mains, not decompressed images; the settings row mixed raw size, decompressed size, and one unverified hash, now separated above.
- The earlier draft's settings string offsets `0x88a2d`/`0x8900d`/`0x891f1` come from a corrupted decompression and are not reliable VAs.
- The earlier draft's GLOBAL SELF-REVIEW marked rules DONE that were not done, including the no-local-paths rule while local paths were present in its input-report table; this report contains no local absolute paths and its self-review is corrected below.
- No correction to Phase 6/Phase 7 reports is established from binary evidence here, because those reports were MISSING; the Alfredo note is evaluated as NOT CONFIRMED above.

## Evidence table

| Claim | Evidence (file + address/offset) | Status |
|---|---|---|
| Six SFCI dispatchers exist in settings text | SFCI magic constructions at `0x28de8`, `0x2a248`, `0x2d3a8`, `0x2e538`, `0x2ea48`, `0x6cda8` in supplied settings image `dfb81b79...` | CONFIRMED |
| Cmds 0–17 switch at `0x28ed0` | `cmp w4, #0x11` at `0x28ef0`; table `0x8860e`; base `0x28f14` | CONFIRMED |
| Cmds 0–17 switch is set:sys | Command count and sequential globals `0xac140`–`0xac1a8`; no service-name xref available | INFERENCE |
| Cmds 2–27 switch at `0x2d490` | `sub w9, w4, #2` at `0x2d4a4`; `cmp w9, #0x19` at `0x2d4b4`; table `0x88722` | CONFIRMED |
| Instruction at `0x2D504` is `mov x19, x8`, start of a case block | Settings image disassembly at `0x2d504` | CONFIRMED |
| `0x2D504` is command 11 (Alfredo) | Jump table `0x88722` corrupted; decoding gives wild mid-block targets | UNKNOWN / NOT CONFIRMED |
| Jump tables/rodata in supplied settings image are corrupted | Table bytes at `0x8860e`, `0x88632`, `0x88722`, `0x8873c` decode outside case blocks; fused strings; no `MOD0` | CONFIRMED |
| `0x100`-byte cache copy backend at `0x280f0` | `mov w2, #0x100` at `0x28130`; cache VA `0x21c390`; flag `0x21c308` | CONFIRMED |
| All six clients contain `set:sys` with code xrefs | VAs/xrefs in Downstream consumers table | CONFIRMED |
| All six clients list `set:sys` in npdm ACL | npdm hashes in Reachability | CONFIRMED |
| Any client invokes cmd 10 specifically | Proxy method command IDs not yet traced | UNKNOWN |
| Any client reads the SystemVersion file directly | No path strings in decompressed images; dynamic paths not excluded | UNKNOWN |
| Firmware 23.6.0 for LibAppletOff/systemWeb/openWeb | RomFS buildinfo `nup_version:23.6.0` at container offset `0x15e7a` | CONFIRMED |
| Firmware 23.6.0 for ns/nim/miiEdit/settings | Same dump set, keygen/sdk consistency only | INFERENCE |
| Settings raw main hash `aff514ad...` | Pattern match with six verified raw-main hashes; file itself MISSING | INFERENCE |

## Unresolved questions

1. Which case block in the cmds 0–17 switch at `0x28ed0` is command 10, once the intact jump table at `0x8860e` is available from the raw settings main?
2. What are cmd 10's descriptor types, source/destination capacities, and copy lengths?
3. Is the cmds 0–17 switch definitively set:sys, proven by a service-registration xref in an intact image?
4. Is the case block at `0x2D504` command 11 of the cmds 2–27 interface, per the Alfredo note?
5. Which set:sys command IDs do the six clients' `ISystemSettingsServer` proxy methods actually send, and does any send cmd 10?
6. Does any client read the SystemVersion file directly, or only through the settings server cache backend at `0x280f0`?
7. What is the exact file path string at VA `0x885f4` read by backend `0x280f0`?

## Exact next validation step

Upload the raw settings main (`section0/main`, reported 293,878 bytes, reported SHA-256 `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872`) and its `main.npdm` from title `0100000000000009_settings`, then: (1) verify the hash, (2) parse the NSO header and decompress text/ro/data per segment, verifying segment hashes, (3) decode the jump table at `0x8860e` to map cmds 0–17 to case blocks and identify cmd 10, (4) decode the table at `0x88722` to settle whether `0x2D504` is command 11, and (5) trace cmd 10 descriptors, buffers, and copies with the arithmetic table completed. Until that file is available, cmd 10 specifics stay UNKNOWN and must not be filled in by layout-order guessing.

## Files and binaries actually inspected

- Defective Phase 8 draft report and ultra-specific Phase 8 prompt v2 (read completely).
- Supplied decompressed settings image, 705,879 bytes, SHA-256 `dfb81b79988f570c8e1f99343e1793a17f2b33137ca9e66fefadbab6d8905d5e` (text segment disassembled; rodata found corrupted).
- OpenCode scripts: `search_downstream.py`, `search_downstream2.py`, `search_downstream3.py`, `search_downstream4.py`, `search_all_downstream.py`, `search_all_downstream_strings.py`, `check_header.py`, `dump_ns.py`, `check_ns_size.py`, `find_set_sys_ref.py`, `analyze_set_sys_ns.py`, `find_dispatch_table.py`, `disasm_settings.py` (read; not executed as-is).
- Client containers (plaintext), raw mains, npdm files, and per-segment decompressed images for ns, nim, miiEdit, LibAppletOff, systemWeb, and openWeb, as listed in Artifact identities.
- The remaining uploaded containers were inventoried by program ID to establish that the settings container is absent; they were not individually analysed.

## GLOBAL SELF-REVIEW

| Requirement | Status DONE/PARTIAL/MISSING | Evidence |
|---|---|---|
| Phase 1: Read input reports | PARTIAL | Phase 6/7 reports MISSING with bounded search recorded; draft and prompt read completely |
| Phase 2: Verify artifacts | PARTIAL | Six clients fully hashed (container, raw main, decompressed image); settings container/raw main/npdm MISSING |
| Phase 3: Settings cmd 10 analysis | PARTIAL | Six dispatchers located and ranges proven; cmd 10 block, descriptors, and copies UNKNOWN due to corrupted jump table |
| Phase 4: Downstream consumers | PARTIAL | All six clients decompressed correctly, strings/xrefs/ACL confirmed; cmd 10 invocation and file-read validation UNKNOWN |
| Phase 5: Verdicts A–F | DONE | One verdict per sub-question, each with address or hash justification; single overall verdict PARTIAL |
| Rule 1: Firmware 23.6.0 only | PARTIAL | Confirmed by buildinfo for three clients; inference labelled for the rest; no other-version evidence used |
| Rule 2: Static analysis only | DONE | No payload executed, no external server contacted |
| Rule 3: No secrets or local absolute paths in report | DONE | No local paths, secrets, keys, tokens, or personal data in this report |
| Rule 4: Separate facts/inferences/speculation | DONE | CONFIRMED/INFERENCE/UNKNOWN labels throughout and in evidence table |
| Rule 5: Cite exact files, hashes, addresses, offsets | DONE | Full SHA-256 values, sizes, VAs, and instruction addresses cited |
| Rule 6: Honest UNKNOWN/PARTIAL, no unproven vulnerability | DONE | No vulnerability, crash, primitive, or jailbreak claimed |
| Rule 7: Mark missing inputs with exact search | DONE | Input reports and settings container marked MISSING with searches stated |
| Rule 8: Small steps / command budget | DONE | Bounded searches and disassembly ranges only |
| Rule 9: Stop on repeated errors | DONE | Corrupted-image blocker identified and reported instead of retrying blindly |
| Checklist 2: Search binary before declaring missing | DONE | All six dispatchers and case blocks searched in text segment before declaring cmd 10 unassignable |
| Checklist 3: Size and SHA-256 table | DONE | Artifact identities table with full hashes |
| Checklist 4: Derive arithmetic, all cases | PARTIAL | All provable cases computed with sums; cmd 10 row honestly UNKNOWN |
| Checklist 5: Proven vs unproven separated | DONE | Candidate/interface assignments labelled INFERENCE; missing proof stated |
| Checklist 6: GLOBAL SELF-REVIEW DONE/PARTIAL/MISSING | DONE | This table, including checklist and final-check rows |
| Checklist 7: Pre-upload check for unsupported claims, bad numbers, local paths | DONE | Earlier false negatives retracted; numbers rechecked; no local paths present |
| Final check: addresses rechecked against correct image | PARTIAL | Text-segment addresses verified; rodata VAs in supplied settings image flagged unreliable |
| Final check: hashes full 64-hex and matching | DONE | Client hashes verified against extracted files; settings raw hash flagged unverified |
| Final check: English report, verdict at top, exact structure | DONE | Sixteen sections in the required order |


## Correction addendum (Muse check, 2026-12-30)

The raw settings main was verified against the firmware 23.6.0 tree:
`titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main`,
293,878 bytes, SHA-256 `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` — exactly the reported size and hash, so that row is CONFIRMED, not unverified. Per-segment NSO decompression (text file offset `0x109`, decompressed `0x78ff4`; ro `0x79000`/`0x2e468`; data `0xa8000`/`0x5148`) gives an intact image of 708,936 bytes, SHA-256 `8b61f6436be5967034a72507800afa89a37984a0d874a9ab1d5db51038820bed`. The supplied 705,879-byte image was indeed corrupted past the text segment.

With the intact rodata, the jump tables decode cleanly:

- Cmds 0-17 switch, table `0x8860e`, base `0x28f14`, `ldrh` entries: cmd 0=`0x28f14`, 1=`0x2916c`, 2=`0x29154`, 3=`0x29098`, 4=`0x29000`, 5=`0x29068`, 6=`0x29184`, 7=`0x29240`, 8=`0x29270`, 9=`0x29258`, **10=`0x28fe8`**, 11=`0x29080`, 12=`0x29050`, 13-16=`0x2936c` (error/default), 17=`0x28fd0`.
- **Cmd 10 handler: case block `0x28fe8` tail-calls `0x29bd0`.** Handler `0x29bd0` loads the sequential global at `0xac190`, calls vtable offset `0x0`, then vtable offset `0x10` with a stack struct `{0, 0x80}` (`mov w8, #0x80` at `0x29be4`, `stp xzr, x8, [sp, #0x10]` at `0x29bf0`), validates the returned result code (mask `0x1ff`, compare `0xa`, range check at `0x29c54`-`0x29c70`), and on success obtains a response descriptor with a `0x10`-byte minimum (`mov w2, #0x10` at `0x29c98`, `cmp x8, #0x10` at `0x29ca8`) before storing the result pointer. Bounds: struct size `0x80`, response minimum `0x10`; no client-controlled copy length is visible in the handler itself. Descriptor types beyond this remain PARTIAL.
- Cmds 2-27 switch, table `0x88722`, base `0x2d4d4`, `ldrb` entries: index 9 (command 2+9=11) = `0x2d504`. **The Alfredo correction is CONFIRMED: `0x2D504` is command 11**, and numbering starting at 2 is consistent with `set:fd+2`.
- Correct string VAs in the intact image: `SystemVersion` at `0x885f4` (the filename read by backend `0x280f0`, `adr x0, #0x885f4` at `0x28188`), `set:cal` at `0x88a6e`, `set:fd` at `0x8904e`, `set:sys` at `0x89232`. The earlier offsets from the corrupted image are superseded.
- Verdict updates: A (dispatcher and cmd 10 handler) is now CONFIRMED for the handler address; B/C are PARTIAL (handler struct `0x80`, response minimum `0x10`, no client copy length in handler; descriptor types not fully assigned); D/E/F unchanged (no client proven to invoke cmd 10, runtime NOT TESTED). Overall verdict remains **PARTIAL**, no vulnerability claimed.
- The accompanying `Adjuntos.rar` archive was not extracted or executed during this check; only the .md report was reviewed. Python scripts must never be executed as evidence; upload them as text only if needed.
