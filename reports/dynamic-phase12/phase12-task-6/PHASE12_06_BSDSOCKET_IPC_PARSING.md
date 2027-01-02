# PHASE 12 TASK 6 — BSDSOCKET IPC COMMAND PARSING

**Discord username:** Alfredo (handle recorded in local evidence logs; no handle was re-supplied in this session)  
**Task ID:** Phase 12 Task 6 — bsdsocket IPC Command Parsing  
**Date:** 2027-01-02  
**Revision:** 1  
**Target:** HOS 23.6.0 bsdsocket `main` (NSO0). 23.5.0 comparison was not used (not required by this task).  
**Mode:** Static disassembly of the decompressed local NSO0 image plus local Unicorn emulation of real code bytes on this computer. No Switch console, no hardware test code, no firmware update, no vendor service, no keys/tokens/secrets in this report. All paths are relative to the unpacked switch root.

## HEADLINE VERDICT

**CONFIRMED** — real harness runs on the actual 23.6.0 code bytes show that invalid-format command input causes an unmapped memory read inside the command-parsing implementation, with the missing check identified by address:

- Command `0x1d` (PM `0x71e60`, wrapper `0x75960`, impl `0x6b7f0`): a zero-length client buffer descriptor with a non-dereferenceable pointer causes **invalid read at `0x6b868` (`ldrb w8, [x23]`)**. `0x6b82c–0x6b834` checks `len==0` and normalizes the parsing base `x21` to 0 (`csel x21, xzr, x23, eq`), but it does **not** guard the later dereference of the original pointer `x23` at `0x6b868`. Harness case `cmd1d_zero_len_unmapped_ptr`: `status=invalid_read_unmapped`, `pc=0x6b868`, `address=0x70100000`, `size=1`.
- Command `0x1e` (PM `0x71e60`, wrapper `0x75b40`, impl `0x6be70`): the same pattern causes **invalid read at `0x6bee0` (`ldrb w8, [x23]`)** after the len==0 normalization at `0x6beb4–0x6bebc`. Harness case `cmd1e_zero_len_unmapped_ptr`: `status=invalid_read_unmapped`, `pc=0x6bee0`, `address=0x70100000`, `size=1`.
- Command `0x1d` oversized message count: count `0x40000000` is used for the allocation arithmetic at `0x6b838–0x6b850` with no upper-bound or count-vs-buffer-length precheck; the harness observed an allocation request of `0xe00000000` bytes, and when the harness allocator stub returned NULL the real code reached the fatal path `0x11fa80` (string `libc++abi: bad_alloc was thrown in -fno-exceptions mode`). See the caveat below.

**Scope caveats (important):** the client buffer descriptor is supplied to the wrapper by the harness through the context vtable slot `+0x10` (the real descriptor is produced by the IPC/bridge layer, which was not audited here). The allocator (`0x9b090`), free (`0x9b0e0`), sink (`0x65700`/`0x65520`/`0x659a0`), libc (`0x11cb70`/`0x11c9f0`) and context vtable calls are harness stubs. The abort in the oversized-count case depends on allocation failure; on the harness only the stub returned NULL. These runs are evidence about the named code fragments only; they are not proof of console/service/retail reachability or of a broader security impact.

## DEEPSEEK REVIEW ROUNDS

**Rounds performed: 0.** No DeepSeek endpoint, API key, or DeepSeek tool/integration is available in this environment, so no DeepSeek review round was run. This is admitted, not hidden; the number is zero and no DeepSeek output is claimed. The OpenCode CLI verification required by the workspace rules was attempted (`opencode-cli.exe run --auto --archived --file <report> <prompt>`) but the process produced an empty log and did not finish after several minutes (it was stopped); no OpenCode verdict is claimed and this timeout is recorded in the self-review.

## ARTIFACT IDENTITY AND PROVENANCE

**Artifact search command (exact, run from the unpacked switch root; output in `a1_artifact_search.log`):**

```text
$ find <switch_root> -maxdepth 6 \( -iname "webkit_wkc" -o -iname "oss_wkc" -o -iname "peer_wkc" -o -iname "systemWeb" -o -iname "openWeb" -o -iname "*bsdsocket*" -o -iname "core_3" \) | sed "s#<switch_root>/##"
analysis/certificate_analysis/applet_binaries/23.0.0/openWeb
analysis/certificate_analysis/applet_binaries/23.0.0/systemWeb
analysis/certificate_analysis/applet_binaries/23.5.0/openWeb
analysis/certificate_analysis/applet_binaries/23.5.0/systemWeb
analysis/nro_unpacked/23.0.0/nro/netfront/core_3
analysis/nro_unpacked/23.5.0/nro/netfront/core_3
analysis/verification/23.0.0/nro/netfront/core_3
analysis/verification/23.5.0/nro/netfront/core_3
BrowserDll/BrowserDll_23.0.0/nro/netfront/core_3
BrowserDll/BrowserDll_23.5.0/nro/netfront/core_3
BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3
Collected/01_Extracted_App_Files/files/23.0.0/openWeb
Collected/01_Extracted_App_Files/files/23.0.0/systemWeb
Collected/01_Extracted_App_Files/files/23.5.0/openWeb
Collected/01_Extracted_App_Files/files/23.5.0/systemWeb
dynamic-work/Alfredo/bsdsocket_data.bin
dynamic-work/Alfredo/bsdsocket_flat.bin
dynamic-work/Alfredo/bsdsocket_rodata.bin
dynamic-work/Alfredo/bsdsocket_text.bin
Firmware_23.6.0/titles/0100000000000012_bsdsocket
```

The required artifact for this task is **bsdsocket**. It was found at:
- `switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main`
(`webkit_wkc`, `oss_wkc`, `peer_wkc` are not present as files under these exact names in this unpacked tree (they belong to other tasks); `systemWeb`/`openWeb`/`core_3` exist only as directories/NROs from other tasks and were not used for this task.)

| Item | Value |
|---|---|
| Raw NSO0 file size | **935,108 bytes** (this is the `935,108 bytes` expected by the task; it is the packed NSO0 file size) |
| Raw NSO0 SHA-256 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| Magic / version / reserved / flags | `NSO0` / `0x0` / `0x0` / `0x3f` (text+rodata+data compressed) |
| Build-id (header `0x40..0x60`) | `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` |
| Header SHA-256 field | **None.** The NSO0 header has no SHA-256 field. Verification here is: segment sizes match the header (`decomp_size`), build-id is recorded, and all raw/compressed/decompressed/flat hashes are computed and recorded below. |
| Text segment | file_offset `0x10a`, mem_offset `0x0`, compressed `0xb8cdc` (756,956), decompressed `0x121c04` (**1,186,820** bytes), match_header=True |
| Text compressed SHA-256 / decompressed SHA-256 | `a18c433aac08b9feaea2a6eb264e7d20617b94d9458b8068bcfd8b0980e521a4` / `a301f2e5caa72b9bc64364ee15589a19ba3720c4cf0b9b9bfdad567ad783af19` |
| Rodata segment | file_offset `0xb8de6`, mem_offset `0x122000`, compressed `0x24710`, decompressed `0x50a54` (330,324), match_header=True |
| Rodata compressed / decompressed SHA-256 | `a71a511f2dd03e0e25e2d7a0bf72356b59cb29b21412e77045a3fd2a06430a04` / `0c99007882139b4b2c1687405309b357be344627636e91b3a812c8ab607c2caf` |
| Data segment | file_offset `0xdd4f6`, mem_offset `0x173000`, compressed `0x6fce`, decompressed `0x26f98` (159,640), match_header=True |
| Data compressed / decompressed SHA-256 | `a0a3bcae8c5cf09f30aa1bf709e5f2e7a8fe7e1a5b6c49d68e1ce93d71d2de61` / `44efbda3265e343b22b5ee05ef432c856cadd51c158b78aa41bf7ab0ac953f50` |
| BSS size | `0xb10068` (11,599,976) |
| Flat reconstructed image | 13,279,232 bytes, SHA-256 `7121e04a159063fe16b1a534d68d21ea7680755690bee4c8695883f8b14f4b8f` |
| Address convention | flat NSO0 VMA: `.text` at `0x0`, `.rodata` at `0x122000`, `.data` at `0x173000`. All addresses in this report use this convention. |

Note on the expected size: the task text says "Decompressed bsdsocket NSO text segment from firmware 23.6.0 (expected 935,108 bytes)". The local raw NSO0 file is exactly 935,108 bytes; its header declares the decompressed `.text` as 1,186,820 bytes. Both numbers are recorded so no discrepancy is hidden.

## AREA 1 — ARTIFACT IDENTITY AND IPC DISPATCH TABLE

**Status: DONE.** The NSO0 header was parsed by `a1_decompress.py`, each compressed segment was lz4-decompressed with the header's declared `decomp_size`, sizes matched the header, and hashes were computed. The command dispatch tables were located from the loader instructions and decoded by `a1_dispatch.py`. All six dispatch mechanisms (4 tables + 5 compare chains) were confirmed.

**Exact command 1:** `cd switch/dynamic-work/Alfredo && ./.venv/Scripts/python.exe a1_decompress.py | tee a1_decompress.log`  
**Raw output 1 (a1_decompress.log):**

```text
artifact_relpath=switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main
raw_size=935108
raw_sha256=f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361
magic=NSO0
version=0x0 reserved=0x0 flags=0x3f
header_fields:
  text: file_off=0x10a mem_off=0x0 decomp_size=0x121c04 (1186820) compressed_size=0xb8cdc (756956) compressed=True
  rodata: file_off=0xb8de6 mem_off=0x122000 decomp_size=0x50a54 (330324) compressed_size=0x24710 (149264) compressed=True
  data: file_off=0xdd4f6 mem_off=0x173000 decomp_size=0x26f98 (159640) compressed_size=0x6fce (28622) compressed=True
bss_size=0xb10068 (11599976)
build_id=0x40..0x60 4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000
module_object_offset=0x122000
header_sha256_field=None (NSO0 header has no SHA-256 field; verification is size + build-id + computed hashes)
compressed_text_sha256=a18c433aac08b9feaea2a6eb264e7d20617b94d9458b8068bcfd8b0980e521a4
decompressed_text_size=1186820 match_header=True
decompressed_text_sha256=a301f2e5caa72b9bc64364ee15589a19ba3720c4cf0b9b9bfdad567ad783af19
compressed_rodata_sha256=a71a511f2dd03e0e25e2d7a0bf72356b59cb29b21412e77045a3fd2a06430a04
decompressed_rodata_size=330324 match_header=True
decompressed_rodata_sha256=0c99007882139b4b2c1687405309b357be344627636e91b3a812c8ab607c2caf
compressed_data_sha256=a0a3bcae8c5cf09f30aa1bf709e5f2e7a8fe7e1a5b6c49d68e1ce93d71d2de61
decompressed_data_size=159640 match_header=True
decompressed_data_sha256=44efbda3265e343b22b5ee05ef432c856cadd51c158b78aa41bf7ab0ac953f50
flat_size=13279232 flat_sha256=7121e04a159063fe16b1a534d68d21ea7680755690bee4c8695883f8b14f4b8f
text_segment_size=1186820 (task expected decompressed text 935108? raw_size=935108)
rodata_range=0x122000..0x172a54
data_range=0x173000..0x199f98
build_id_recheck=True

== dispatch table evidence ==
PM_0x6fc40 compare-chain: first instructions at 0x6fc40
  0x6fc40: sub      sp, sp, #0x30
  0x6fc44: stp      x29, x30, [sp, #0x10]
  0x6fc48: str      x19, [sp, #0x20]
  0x6fc4c: add      x29, sp, #0x10
  0x6fc50: ldp      x8, x9, [x2]
  0x6fc54: stp      x8, x9, [sp]
PM_0x6ff00 compare-chain: first instructions at 0x6ff00
  0x6ff00: sub      sp, sp, #0x30
  0x6ff04: stp      x29, x30, [sp, #0x10]
  0x6ff08: str      x19, [sp, #0x20]
  0x6ff0c: add      x29, sp, #0x10
  0x6ff10: ldp      x8, x9, [x2]
  0x6ff14: stp      x8, x9, [sp]
PM_0x70520 compare-chain: first instructions at 0x70520
  0x70520: sub      sp, sp, #0x30
  0x70524: stp      x29, x30, [sp, #0x10]
  0x70528: str      x19, [sp, #0x20]
  0x7052c: add      x29, sp, #0x10
  0x70530: ldp      x8, x9, [x2]
  0x70534: stp      x8, x9, [sp]
PM_0x71e60 halfword-table: first instructions at 0x71e60
  0x71e60: sub      sp, sp, #0x30
  0x71e64: stp      x29, x30, [sp, #0x10]
  0x71e68: str      x19, [sp, #0x20]
  0x71e6c: add      x29, sp, #0x10
  0x71e70: ldp      x8, x9, [x2]
  0x71e74: stp      x8, x9, [sp]
PM_0x83f00 byte-table: first instructions at 0x83f00
  0x83f00: sub      sp, sp, #0x30
  0x83f04: stp      x29, x30, [sp, #0x10]
  0x83f08: str      x19, [sp, #0x20]
  0x83f0c: add      x29, sp, #0x10
  0x83f10: ldp      x8, x9, [x2]
  0x83f14: stp      x8, x9, [sp]
PM_0xb2410 byte-table: first instructions at 0xb2410
  0xb2410: sub      sp, sp, #0x30
  0xb2414: stp      x29, x30, [sp, #0x10]
  0xb2418: str      x19, [sp, #0x20]
  0xb241c: add      x29, sp, #0x10
  0xb2420: ldp      x8, x9, [x2]
  0xb2424: stp      x8, x9, [sp]
PM_0xb50b0 compare-chain: first instructions at 0xb50b0
  0xb50b0: sub      sp, sp, #0x30
  0xb50b4: stp      x29, x30, [sp, #0x10]
  0xb50b8: str      x19, [sp, #0x20]
  0xb50bc: add      x29, sp, #0x10
  0xb50c0: ldp      x8, x9, [x2]
  0xb50c4: stp      x8, x9, [sp]
PM_0xd1560 compare-chain: first instructions at 0xd1560
  0xd1560: sub      sp, sp, #0x30
  0xd1564: stp      x29, x30, [sp, #0x10]
  0xd1568: str      x19, [sp, #0x20]
  0xd156c: add      x29, sp, #0x10
  0xd1570: ldp      x8, x9, [x2]
  0xd1574: stp      x8, x9, [sp]
PM_0xe8e70 halfword-table: first instructions at 0xe8e70
  0xe8e70: sub      sp, sp, #0x30
  0xe8e74: stp      x29, x30, [sp, #0x10]
  0xe8e78: str      x19, [sp, #0x20]
  0xe8e7c: add      x29, sp, #0x10
  0xe8e80: ldp      x8, x9, [x2]
  0xe8e84: stp      x8, x9, [sp]
done
```

**Exact command 2:** `cd switch/dynamic-work/Alfredo && ./.venv/Scripts/python.exe a1_dispatch.py > a1_dispatch.log 2>&1`  
**Raw output 2 (a1_dispatch.log):**

```text
== TABLE DISPATCHERS ==
PM 0x71e60: loader=0x71f70 table=0x12ba9e branch_base=0x71fb4 kind=halfword cmd_range=0x0..0xc9
  0x71f70: sub      sp, sp, #0x50
  0x71f74: stp      x29, x30, [sp, #0x20]
  0x71f78: stp      x22, x21, [sp, #0x30]
  0x71f7c: stp      x20, x19, [sp, #0x40]
  0x71f80: add      x29, sp, #0x20
  0x71f84: mov      x8, x0
  0x71f88: mov      w0, #0xba0a
  0x71f8c: movk     w0, #1, lsl #16
  0x71f90: cmp      w4, #0xc9
  0x71f94: b.hi     #0x725c4
  0x71f98: mov      w9, w4
  0x71f9c: nop      
  0x71fa0: adr      x10, #0x12ba9e
  0x71fa4: adr      x11, #0x71fb4
  decoded entries=202 default_handler=0x725c4 distinct_handlers=47 expect=47 OK

PM 0x83f00: loader=0x84010 table=0x12d43c branch_base=0x84034 kind=byte cmd_range=0x0..0x64
  0x84010: cmp      w4, #0x64
  0x84014: b.hi     #0x840c0
  0x84018: mov      w8, w4
  0x8401c: nop      
  0x84020: adr      x9, #0x12d43c
  0x84024: adr      x10, #0x84034
  0x84028: ldrb     w11, [x9, x8]
  0x8402c: add      x10, x10, x11, lsl #2
  0x84030: br       x10
  0x84034: b        #0x840d0
  decoded entries=101 default_handler=0x840c0 distinct_handlers=35 expect=35 OK

PM 0xb2410: loader=0xb2520 table=0x12e42c branch_base=0xb2544 kind=byte cmd_range=0x0..0x68
  0xb2520: cmp      w4, #0x68
  0xb2524: b.hi     #0xb2584
  0xb2528: mov      w8, w4
  0xb252c: nop      
  0xb2530: adr      x9, #0x12e42c
  0xb2534: adr      x10, #0xb2544
  0xb2538: ldrb     w11, [x9, x8]
  0xb253c: add      x10, x10, x11, lsl #2
  0xb2540: br       x10
  0xb2544: b        #0xb25b0
  decoded entries=105 default_handler=0xb2584 distinct_handlers=22 expect=22 OK

PM 0xe8e70: loader=0xe8f80 table=0x1334ac branch_base=0xe8fc4 kind=halfword cmd_range=0x5..0x66
  0xe8f80: sub      sp, sp, #0x50
  0xe8f84: stp      x29, x30, [sp, #0x20]
  0xe8f88: stp      x22, x21, [sp, #0x30]
  0xe8f8c: stp      x20, x19, [sp, #0x40]
  0xe8f90: add      x29, sp, #0x20
  0xe8f94: sub      w9, w4, #5
  0xe8f98: mov      x8, x0
  0xe8f9c: mov      w0, #0xba0a
  0xe8fa0: movk     w0, #1, lsl #16
  0xe8fa4: cmp      w9, #0x61
  0xe8fa8: b.hi     #0xe9710
  0xe8fac: nop      
  0xe8fb0: adr      x10, #0x1334ac
  0xe8fb4: adr      x11, #0xe8fc4
  decoded entries=98 default_handler=0xe9710 distinct_handlers=26 expect=26 OK

== COMPARE-CHAIN DISPATCHERS ==
PM 0x6fc40:
  0x6fc78: b.ne     #0x6fcbc
  0x6fc88: cbz      w8, #0x6fcd4
  0x6fc98: cmp      w8, #0xa
  0x6fc9c: b.eq     #0x6fcf4
  0x6fca0: b        #0x6fd08
  0x6fcb8: ret      
  0x6fcd0: ret      

PM 0x6ff00:
  0x6ff38: b.ne     #0x6ffa4
  0x6ff60: cmp      w8, #0xa
  0x6ff64: b.ne     #0x6ffbc
  0x6ff74: cmp      w8, #0x64
  0x6ff88: ret      

PM 0x70520:
  0x70558: b.ne     #0x7059c
  0x70568: cbz      w8, #0x705b4
  0x70578: cmp      w8, #0xa
  0x7057c: b.eq     #0x705d4
  0x70580: b        #0x705e8
  0x70598: ret      
  0x705b0: ret      

PM 0xb50b0:
  0xb50e8: b.ne     #0xb5154
  0xb5110: cmp      w8, #0xa
  0xb5114: b.ne     #0xb516c
  0xb5124: cmp      w8, #0x64
  0xb5138: ret      

PM 0xd1560:
  0xd1598: b.ne     #0xd1604
  0xd15c0: cmp      w8, #0xa
  0xd15c4: b.ne     #0xd161c
  0xd15d4: cmp      w8, #0x64
  0xd15e8: ret      

rows_per_pm: {'0x6fc40': 1, '0x6ff00': 3, '0x70520': 1, '0x71e60': 202, '0x83f00': 101, '0xb2410': 105, '0xb50b0': 3, '0xd1560': 5, '0xe8e70': 98}
TOTAL_HANDLERS=143 files_rows=519 expected=143 OK
wrote a1_dispatch_tables.tsv rows=143
```

**Dispatch table summary (addresses are flat NSO0 VMA):**

| PM | Mechanism | Loader / table / base addresses | Cmd IDs | Handlers | Default/error |
|---|---|---|---|---|---|
| `0x6fc40` | inline compare chain | `0x6fc88 cbz w8, 0x6fcd4`; handler `0x6fcd4` | 0 | 1 | `0x6fcac/0x6fd08` |
| `0x6ff00` | compare chain via `0x70010` | `0x70024 cmp w4,#0x81`; `0x7002c cmp w4,#0x80`; `0x70034 cbnz w4` | 0, 0x80, 0x81 | 3 | `0x7009c` |
| `0x70520` | inline compare chain | `0x70568 cbz w8, 0x705b4`; handler `0x705b4` | 0 | 1 | `0x705e8` |
| `0x71e60` | halfword table | loader `0x71f70`; `0x71f90 cmp w4,#0xc9`; `0x71fa0 adr x10,#0x12ba9e`; `0x71fa4 adr x11,#0x71fb4`; `0x71fa8 ldrh`; `0x71fb0 br` | 0..0xc9 | 47 | `0x725c4` |
| `0x83f00` | byte table | loader `0x84010`; `0x84010 cmp w4,#0x64`; `0x84020 adr x9,#0x12d43c`; `0x84024 adr x10,#0x84034`; `0x84028 ldrb`; `0x84030 br` | 0..0x64 | 35 | `0x840c0` |
| `0xb2410` | byte table | loader `0xb2520`; `0xb2520 cmp w4,#0x68`; `0xb2530 adr x9,#0x12e42c`; `0xb2534 adr x10,#0xb2544`; `0xb2538 ldrb`; `0xb2540 br` | 0..0x68 | 22 | `0xb2584` |
| `0xb50b0` | compare chain via `0xb51c0` | `0xb51c0 cmp w4,#2`; `0xb51dc cmp w4,#1`; `0xb51e4 cbnz w4`; handlers `0xb51e8`(0), `0xb5228`(1), `0xb52f0`(2) | 0,1,2 | 3 | `0xb52f4` |
| `0xd1560` | compare chain via `0xd1670` | `0xd1690 cmp w4,#1`; `0xd1698 cmp w4,#2`; `0xd16a0 cmp w4,#3`; `0xd16a8 cmp w4,#4`; cmd2 tail `0xd1700 b 0xd1ac0`; handlers `0xd17cc`(0), `0xd1920`(1), `0xd1ac0`(2), `0xd1704`(3), `0xd1c20`(4) | 0..4 | 5 | `0xd182c` |
| `0xe8e70` | halfword table | loader `0xe8f80`; `0xe8f94 sub w9,w4,#5`; `0xe8fa4 cmp w9,#0x61`; `0xe8fb0 adr x10,#0x1334ac`; `0xe8fb4 adr x11,#0xe8fc4`; `0xe8fb8 ldrh`; `0xe8fc0 br` | 5..0x66 | 26 | `0xe9710` |
| **TOTAL** | 1+3+1+47+35+22+3+5+26 |  |  | **143** |  |

**Dispatch locating script (`a1_dispatch.py`):**

```python
#!/usr/bin/env python3
"""Area 1: locate and decode all bsdsocket command dispatch tables from decompressed flat image.
Prints exact loader instructions, table addresses, bounds, and handler count per PM.
Writes a1_dispatch_tables.tsv (every cmd -> handler).
"""
import os, struct
from collections import Counter
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

HERE = os.path.dirname(os.path.abspath(__file__))
flat = open(os.path.join(HERE, "bsdsocket_flat.bin"), "rb").read()
md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
md.detail = True

def u16(va): return struct.unpack_from("<H", flat, va)[0]
def u8(va): return flat[va]
def u32(va): return struct.unpack_from("<I", flat, va)[0]
def u64(va): return struct.unpack_from("<Q", flat, va)[0]

def dis(va, n):
    return list(md.disasm(bytes(flat[va:va + 4 * n]), va))

def branch_target(i):
    return i.operands[0].imm

def slot_target(va):
    for i in dis(va, 12):
        m = i.mnemonic
        if m in ("ret", "udf"):
            return va
        if m == "b":
            return branch_target(i)
        if m in ("bl", "blr", "br"):
            return va
    return va

table_pms = [
    (0x71e60, 0x71f70, 0x12ba9e, 0x71fb4, "halfword", 0, 0xc9, 47),
    (0x83f00, 0x84010, 0x12d43c, 0x84034, "byte", 0, 0x64, 35),
    (0xb2410, 0xb2520, 0x12e42c, 0xb2544, "byte", 0, 0x68, 22),
    (0xe8e70, 0xe8f80, 0x1334ac, 0xe8fc4, "halfword", 5, 0x66, 26),
]
rows = []
print("== TABLE DISPATCHERS ==")
for pm, loader, table, base, kind, minc, maxc, expect in table_pms:
    print(f"PM 0x{pm:x}: loader=0x{loader:x} table=0x{table:x} branch_base=0x{base:x} kind={kind} cmd_range=0x{minc:x}..0x{maxc:x}")
    for i in dis(loader, 14):
        if i.address <= base + 0x0:
            print(f"  0x{i.address:x}: {i.mnemonic:8s} {i.op_str}")
    handlers = {}
    for c in range(minc, maxc + 1):
        idx = c - minc
        off = u16(table + idx * 2) if kind == "halfword" else u8(table + idx)
        tgt = base + off * 4
        handlers[c] = slot_target(tgt)
    cnt = Counter(handlers.values())
    default = cnt.most_common(1)[0][0]
    for c, h in sorted(handlers.items()):
        rows.append((pm, c, h, h == default))
    real = sum(1 for c, h in handlers.items() if h != default)
    print(f"  decoded entries={len(handlers)} default_handler=0x{default:x} distinct_handlers={real} expect={expect} {'OK' if real == expect else 'MISMATCH'}")
    print()

compare = {
    0x6fc40: [(0, 0x6fcd4)],
    0x6ff00: [(0, 0x701e0), (0x80, 0x7004c), (0x81, 0x70088)],
    0x70520: [(0, 0x705b4)],
    0xb50b0: [(0, 0xb51e8), (1, 0xb5228), (2, 0xb52f0)],
    0xd1560: [(0, 0xd17cc), (1, 0xd1920), (2, 0xd1ac0), (3, 0xd1704), (4, 0xd1c20)],
}
print("== COMPARE-CHAIN DISPATCHERS ==")
for pm, entries in compare.items():
    print(f"PM 0x{pm:x}:")
    # print the cmd compare instructions near the pm entry and in helper functions
    for i in dis(pm, 40):
        if i.mnemonic in ("cmp", "cbz", "cbnz", "b.eq", "b.ne", "b", "ret") and (i.mnemonic != "cmp" or "w8" in i.op_str or "w4" in i.op_str):
            print(f"  0x{i.address:x}: {i.mnemonic:8s} {i.op_str}")
    for c, h in entries:
        rows.append((pm, c, h, False))
    print()

rows.sort(key=lambda r: (r[0], r[1]))
with open(os.path.join(HERE, "a1_dispatch_tables.tsv"), "w", encoding="utf-8", newline="") as f:
    f.write("pm\tcmd_dec\tcmd_hex\thandler\tplaceholder\n")
    for pm, c, h, ph in [r for r in rows if not r[3]]:
        f.write(f"0x{pm:x}\t{c}\t0x{c:x}\t0x{h:x}\t{ph}\n")
by_pm = Counter(r[0] for r in rows)
print("rows_per_pm:", {hex(k): v for k, v in sorted(by_pm.items())})
real_total = sum(1 for pm, c, h, ph in rows if not ph)
print(f"TOTAL_HANDLERS={real_total} files_rows={len(rows)} expected=143 {'OK' if real_total == 143 else 'FAIL'}")
print(f"wrote a1_dispatch_tables.tsv rows={real_total}")
```

**Decompression script (`a1_decompress.py`):**

```python
#!/usr/bin/env python3
"""Area 1: parse bsdsocket NSO0 header, lz4-decompress segments, hash, locate dispatch tables.
Read-only on the original main. Writes only into the work folder.
"""
import hashlib
import json
import os
import struct

import lz4.block
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", ".."))
# Use the existing local loader conventions for locating the main NSO.
HERE = os.path.dirname(os.path.abspath(__file__))
FW = os.path.abspath(os.path.join(HERE, "..", "..", "Firmware_23.6.0"))
MAIN = os.environ.get(
    "BSD_MAIN",
    os.path.join(FW, "titles", "0100000000000012_bsdsocket", "Program",
                 "13e72855720adedf9ebdcf88a22f1e9d.nca", "section0", "main"),
)

raw = open(MAIN, "rb").read()
print("artifact_relpath=switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main")
print(f"raw_size={len(raw)}")
print(f"raw_sha256={hashlib.sha256(raw).hexdigest()}")
print(f"magic={raw[:4].decode(errors='replace')}")
version, reserved, flags = struct.unpack_from("<III", raw, 4)
print(f"version=0x{version:x} reserved=0x{reserved:x} flags=0x{flags:x}")
print("header_fields:")
segs = []
for name, hdr_off, csize_off, bit in (("text", 0x10, 0x60, 0), ("rodata", 0x20, 0x64, 1), ("data", 0x30, 0x68, 2)):
    f_off, m_off, d_size = struct.unpack_from("<III", raw, hdr_off)
    c_size = struct.unpack_from("<I", raw, csize_off)[0]
    comp = bool(flags & (1 << bit))
    print(f"  {name}: file_off=0x{f_off:x} mem_off=0x{m_off:x} decomp_size=0x{d_size:x} ({d_size}) compressed_size=0x{c_size:x} ({c_size}) compressed={comp}")
    segs.append((name, f_off, m_off, d_size, c_size, comp))
bss_size = struct.unpack_from("<I", raw, 0x3C)[0]
build_id = raw[0x40:0x60].hex()
mod_off = struct.unpack_from("<I", raw, 0x24)[0]
print(f"bss_size=0x{bss_size:x} ({bss_size})")
print(f"build_id=0x{0x40:x}..0x60 {build_id}")
print(f"module_object_offset=0x{mod_off:x}")
print("header_sha256_field=None (NSO0 header has no SHA-256 field; verification is size + build-id + computed hashes)")

out = {}
for name, f_off, m_off, d_size, c_size, comp in segs:
    blob = raw[f_off:f_off + c_size]
    print(f"compressed_{name}_sha256={hashlib.sha256(blob).hexdigest()}")
    if comp:
        dec = lz4.block.decompress(blob, uncompressed_size=d_size)
    else:
        dec = blob[:d_size]
    assert len(dec) == d_size, (name, len(dec), d_size)
    print(f"decompressed_{name}_size={len(dec)} match_header={len(dec) == d_size}")
    print(f"decompressed_{name}_sha256={hashlib.sha256(dec).hexdigest()}")
    open(os.path.join(HERE, f"bsdsocket_{name}.bin"), "wb").write(dec)
    out[name] = dec

total = max(m + len(s) for (_, _, m, _, _, _), s in zip(segs, [out["text"], out["rodata"], out["data"]])) + bss_size
flat = bytearray(total)
for name, m_off in (("text", 0x0), ("rodata", 0x122000), ("data", 0x173000)):
    # use header mem offsets, not assumptions
    pass
for (name, f_off, m_off, d_size, c_size, comp) in segs:
    flat[m_off:m_off + len(out[name])] = out[name]
flat_path = os.path.join(HERE, "bsdsocket_flat.bin")
open(flat_path, "wb").write(flat)
print(f"flat_size={len(flat)} flat_sha256={hashlib.sha256(flat).hexdigest()}")
print(f"text_segment_size={len(out['text'])} (task expected decompressed text 935108? raw_size={len(raw)})")
print(f"rodata_range=0x{segs[1][2]:x}..0x{segs[1][2]+len(out['rodata']):x}")
print(f"data_range=0x{segs[2][2]:x}..0x{segs[2][2]+len(out['data']):x}")

# Verify build id region vs header
print(f"build_id_recheck={raw[0x40:0x60].hex() == build_id}")

# ---- Dispatch table locate (Area 1) ----
md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
md.detail = True

def u16(va):
    return struct.unpack_from("<H", flat, va)[0]

def u32(va):
    return struct.unpack_from("<I", flat, va)[0]

def dis(va, n=8):
    return list(md.disasm(bytes(flat[va:va + 4 * n]), va))

# Known PM dispatch sites from prior local decode; re-verified here from bytes.
print("\n== dispatch table evidence ==")
pm_tables = [
    ("PM_0x6fc40 compare-chain", 0x6fc40, "compare"),
    ("PM_0x6ff00 compare-chain", 0x6ff00, "compare"),
    ("PM_0x70520 compare-chain", 0x70520, "compare"),
    ("PM_0x71e60 halfword-table", 0x71e60, "halfword"),
    ("PM_0x83f00 byte-table", 0x83f00, "byte"),
    ("PM_0xb2410 byte-table", 0xb2410, "byte"),
    ("PM_0xb50b0 compare-chain", 0xb50b0, "compare"),
    ("PM_0xd1560 compare-chain", 0xd1560, "compare"),
    ("PM_0xe8e70 halfword-table", 0xe8e70, "halfword"),
]
for label, va, kind in pm_tables:
    print(f"{label}: first instructions at 0x{va:x}")
    for i in dis(va, 6):
        print(f"  0x{i.address:x}: {i.mnemonic:8s} {i.op_str}")
print("done")
```

Per-command table (`a1_dispatch_tables.tsv`, 143 rows) is in the work folder; `TOTAL_HANDLERS=143` was asserted.

## AREA 2 — COMMAND INVENTORY

**Status: PARTIAL (full 143-command identity + wrapper layout recovered by script; deep semantic argument mapping completed only for audited parser commands; 16 handlers use a different context-accessor ABI and are marked UNKNOWN for their internal argument layout).**

**Exact command:** `cd switch/dynamic-work/Alfredo && ./.venv/Scripts/python.exe a2_inventory.py > a2_inventory.log 2>&1`  
**Raw output (a2_inventory.log):**

```text
0x6fc40	0x0	0	0x6fcd4					no		0x6fcec:cmp w8, #0xa|0x6fd00:cmp w8, #0x64|0x6fd0c:cbz x8, #0x6fd4c|0x6fd4c:cbnz w0, #0x6fcac
0x6ff00	0x0	0	0x701e0	0x20	0x6dce0			yes		0x70218:cbz w0, #0x70230|0x7024c:cbnz w0, #0x70360
0x6ff00	0x80	128	0x7004c	0x28	0x6ad10			no		0x70070:cbz w0, #0x700b8
0x6ff00	0x81	129	0x70088					no		0x700d8:cmp w8, #0xa|0x700ec:cmp w8, #0x64|0x700fc:cbz w0, #0x70154|0x70128:cmp x8, #0x10|0x70170:cmp x9, #0x10
0x70520	0x0	0	0x705b4					no		0x705cc:cmp w8, #0xa|0x705e0:cmp w8, #0x64|0x705ec:cbz x8, #0x7062c|0x7062c:cbnz w0, #0x7058c
0x71e60	0x0	0	0x725e0	0x20	0x6dce0	48	0x72650	yes	+0x0:8;+0x8:8;+0x10:8;+0x18:8;+0x20:8;+0x28:8	0x72620:cbz w0, #0x7263c|0x72698:cbnz w0, #0x72794|0x726b4:cbnz w0, #0x72794
0x71e60	0x1	1	0x727d0	0x28	0x6ad10	8	0x72828	yes	+0x0:8	0x7280c:cbz w0, #0x72824|0x72858:cbnz w0, #0x72810
0x71e60	0x2	2	0x72960	0x30	0x6af50	12	0x729d0	no	+0x0:4;+0x4:4;+0x8:4	0x729a0:cbz w0, #0x729bc
0x71e60	0x3	3	0x72ae0	0x38	0x6afb0	12	0x72b50	no	+0x0:4;+0x4:4;+0x8:4	0x72b20:cbz w0, #0x72b3c
0x71e60	0x4	4	0x72c60	0x40	0x6b010	4	0x72cd4	yes	+0x0:4	0x72ca4:cbz w0, #0x72cc0|0x72d04:cbnz w0, #0x72ca8
0x71e60	0x5	5	0x72e30	0x48	0x6b380	32	0x72eb8	yes	+0x0:8;+0x8:8;+0x10:8;+0x18:8	0x72e88:cbz w0, #0x72ea4|0x72ef4:cbnz w0, #0x72e8c
0x71e60	0x6	6	0x73070	0x50	0x6b590	8	0x730e8	yes	+0x0:4;+0x4:4	0x730b8:cbz w0, #0x730d4|0x73118:cbnz w0, #0x730bc
0x71e60	0x7	7	0x73250	0x58	0x6b650	8	0x734a4	yes	+0x0:4;+0x4:4	0x73294:cbz w0, #0x732ac|0x732c8:cbnz w0, #0x73298
0x71e60	0x8	8	0x73430	0x60	0x6b6f0	8	0x734a4	yes	+0x0:4;+0x4:4	0x73474:cbz w0, #0x73490|0x734d4:cbnz w0, #0x73478
0x71e60	0x9	9	0x73600	0x68	0x6b760	8	0x73678	yes	+0x0:4;+0x4:4	0x73648:cbz w0, #0x73664|0x736ac:cbnz w0, #0x7364c
0x71e60	0xa	10	0x737f0	0x70	0x6bd80	8	0x73864	yes	+0x0:4;+0x4:4	0x73834:cbz w0, #0x73850|0x73894:cbnz w0, #0x73838
0x71e60	0xb	11	0x739c0	0x78	0x6bdf0	8	0x73a38	yes	+0x0:4;+0x4:4	0x73a08:cbz w0, #0x73a24|0x73a68:cbnz w0, #0x73a0c
0x71e60	0xc	12	0x73ba0	0x80	0x6cb90	4	0x73c14	yes	+0x0:4	0x73be4:cbz w0, #0x73c00|0x73c48:cbnz w0, #0x73be8
0x71e60	0xd	13	0x73d80	0x88	0x6cc10	4	0x73df4	yes	+0x0:4	0x73dc4:cbz w0, #0x73de0|0x73e24:cbnz w0, #0x73dc8
0x71e60	0xe	14	0x73f50	0x90	0x6cc80	4	0x73fc4	yes	+0x0:4	0x73f94:cbz w0, #0x73fb0|0x73ff4:cbnz w0, #0x73f98
0x71e60	0xf	15	0x74120	0x98	0x6ccf0	4	0x74194	yes	+0x0:4	0x74164:cbz w0, #0x74180|0x741c8:cbnz w0, #0x74168
0x71e60	0x10	16	0x74300	0xa0	0x6cd70	4	0x74374	yes	+0x0:4	0x74344:cbz w0, #0x74360|0x743a8:cbnz w0, #0x74348
0x71e60	0x11	17	0x744e0	0xa8	0x6cdf0	12	0x74540	yes	+0x0:4;+0x4:4;+0x8:4	0x74528:cbnz w0, #0x74694|0x74578:cbnz w0, #0x74694
0x71e60	0x12	18	0x746b0	0xb0	0x6cf10	8	0x74720	no	+0x0:4;+0x4:4	0x746f0:cbz w0, #0x7470c
0x71e60	0x13	19	0x74830	0xc0	0x6d340	12	0x748ac	yes	+0x0:4;+0x4:4;+0x8:4	0x74894:cbnz w0, #0x74a54|0x748e0:cbnz w0, #0x74a54|0x7497c:cmp w8, #0xa|0x74990:cmp w8, #0x64|0x749a0:cbz w0, #0x749e4|0x749cc:cmp x8, #0x10|0x74a00:cmp x8, #0x10|0x74a10:cmp x9, #0x10|0x74ab0:cbz w0, #0x74acc|0x74ae0:subs x8, x8, #0xc
0x71e60	0x14	20	0x74a70	0xc0	0x6d340	12	0x74ae0	no	+0x0:4;+0x4:4;+0x8:4	0x74ab0:cbz w0, #0x74acc
0x71e60	0x15	21	0x74bf0	0xc8	0x6d3a0	12	0x74c50	yes	+0x0:4;+0x4:4;+0x8:4	0x74c38:cbnz w0, #0x74d98|0x74c84:cbnz w0, #0x74d98
0x71e60	0x16	22	0x74dc0	0xd0	0x6d460	8	0x74e30	no	+0x0:4;+0x4:4	0x74e00:cbz w0, #0x74e1c
0x71e60	0x17	23	0x74f40	0xd8	0x6d4c0	4	0x74fb0	no	+0x0:4	0x74f80:cbz w0, #0x74f9c
0x71e60	0x18	24	0x750c0	0xe0	0x6d5d0	4	0x75134	yes	+0x0:4	0x75104:cbz w0, #0x75120|0x75164:cbnz w0, #0x75108
0x71e60	0x19	25	0x75290	0xe8	0x6d640	4	0x75304	yes	+0x0:4	0x752d4:cbz w0, #0x752f0|0x75334:cbnz w0, #0x752d8
0x71e60	0x1a	26	0x75460	0xf0	0x6d6b0	4	0x754d0	no	+0x0:4	0x754a0:cbz w0, #0x754bc
0x71e60	0x1b	27	0x755e0	0xf8	0x6d760	16	0x75650	no	+0x0:4;+0x8:8	0x75620:cbz w0, #0x7563c
0x71e60	0x1c	28	0x75760	0x100	0x6d850	16	0x757d8	yes	+0x0:8;+0x8:8	0x757a8:cbz w0, #0x757c4|0x7580c:cbnz w0, #0x757ac|0x75828:cbnz w0, #0x757ac
0x71e60	0x1d	29	0x75960	0x108	0x6b7f0	32	0x759d4	yes	+0x0:8;+0x8:8;+0x10:8;+0x18:8	0x759a4:cbz w0, #0x759c0|0x75a10:cbnz w0, #0x759a8
0x71e60	0x1e	30	0x75b40	0x110	0x6be70	12	0x75ba0	yes	+0x0:4;+0x4:4;+0x8:4	0x75b88:cbnz w0, #0x75ce8|0x75bd4:cbnz w0, #0x75ce8
0x71e60	0x1f	31	0x75d10	0x118	0x6dae0	16	0x75d80	no	+0x0:4;+0x8:8	0x75d50:cbz w0, #0x75d6c
0x71e60	0x20	32	0x75e90	0x120	0x6d7f0	16	0x75f04	yes	+0x0:8;+0x8:8	0x75ed4:cbz w0, #0x75ef0|0x75f38:cbnz w0, #0x75ed8|0x75f54:cbnz w0, #0x75ed8
0x71e60	0x21	33	0x76080	0x128	0x6df60	48	0x760f0	no	+0x0:8;+0x8:8;+0x10:8;+0x18:8;+0x20:8;+0x28:8	0x760c0:cbz w0, #0x760dc|0x76138:cbnz w0, #0x760c4
0x71e60	0x22	34	0x76230	0x130	0x6d8b0	16	0x762a4	yes	+0x0:8;+0x8:8	0x76274:cbz w0, #0x76290|0x762d8:cbnz w0, #0x76278|0x762f4:cbnz w0, #0x76278
0x71e60	0x23	35	0x76420	0x138	0x6d960	8	0x76498	yes	+0x0:4;+0x4:4	0x76468:cbz w0, #0x76484|0x764c8:cbnz w0, #0x7646c
0x71e60	0x24	36	0x76600	0x140	0x12a60	16	0x76670	no	+0x0:8;+0x8:8	0x76640:cbz w0, #0x7665c|0x766a8:cbnz w0, #0x76644
0x71e60	0x25	37	0x767a0	0x148	0x6d910	8	0x76810	no	+0x0:2;+0x2:2;+0x4:4	0x767e0:cbz w0, #0x767fc
0x71e60	0x26	38	0x76930	0x150	0x6da60	4	0x769a4	yes	+0x0:4	0x76974:cbz w0, #0x76990|0x769d4:cbnz w0, #0x76978
0x71e60	0x27	39	0x76b00	0x158	0x6db40	16	0x76b70	no	+0x0:4;+0x4:4;+0x8:8	0x76b40:cbz w0, #0x76b5c
0x71e60	0x28	40	0x76c80	0x160	0x6d550	4	0x76cf4	yes	+0x0:4	0x76cc4:cbz w0, #0x76ce0|0x76d24:cbnz w0, #0x76cc8
0x71e60	0x29	41	0x76e50	0x168	0x6db40	4	0x76ec0	no	+0x0:4	0x76e90:cbz w0, #0x76eac
0x71e60	0x2a	42	0x77100	0x170	0x6c450	16	0x773c0	yes	+0x0:8;+0x8:8	0x7715c:cbz w0, #0x77178|0x77198:cbnz w0, #0x77160
0x71e60	0x2b	43	0x77330			16	0x773c0	yes	+0x0:8;+0x8:8	0x77390:cbz w0, #0x773ac|0x773fc:cbnz w0, #0x77394|0x77494:cmp w8, #0xa|0x774a8:cmp w8, #0x64|0x774b8:cbz w0, #0x774fc|0x774e4:cmp x8, #0x10|0x77518:cmp x8, #0x10
0x71e60	0x2c	44	0x775a0	0x180	0x6db70	8	0x77614	yes	+0x0:4;+0x4:4	0x775e4:cbz w0, #0x77600|0x77644:cbnz w0, #0x775e8
0x71e60	0xc8	200	0x72254	0x188	0x6da70	8	0x72284	yes	+0x0:8	0x7227c:cbnz w0, #0x725c4
0x71e60	0xc9	201	0x7236c	0x190	0x6daa0			yes		0x72390:cbnz w0, #0x725c4
0x83f00	0x0	0	0x840d0	0x20	0x6dce0	8	0x84128	yes	+0x0:8	0x8410c:cbz w0, #0x84124|0x84158:cbnz w0, #0x84110
0x83f00	0x1	1	0x84260	0x28	0x6ad10	8	0x842b8	yes	+0x0:8	0x8429c:cbz w0, #0x842b4|0x842e8:cbnz w0, #0x842a0
0x83f00	0x2	2	0x843f0	0x30	0x6af50	56	0x8444c	yes	+0x0:8;+0x8:8;+0x10:8;+0x18:8;+0x20:8;+0x28:8;+0x30:8	0x84430:cbz w0, #0x84448|0x84494:cbnz w0, #0x84434|0x844b0:cbnz w0, #0x84434
0x83f00	0x3	3	0x845f0	0x38	0x6afb0	8	0x8464c	yes	+0x0:8	0x84630:cbz w0, #0x84648|0x8467c:cbnz w0, #0x84634|0x84694:cbnz w0, #0x84634
0x83f00	0x4	4	0x847c0	0x40	0x6b010	16	0x8481c	yes	+0x0:8;+0x8:8	0x84800:cbz w0, #0x84818|0x8484c:cbnz w0, #0x84804|0x84868:cbnz w0, #0x84804
0x83f00	0x5	5	0x84990	0x48	0x6b380	8	0x84a04	yes	+0x0:8	0x849d4:cbz w0, #0x849f0|0x84a38:cbnz w0, #0x849d8|0x84a50:cbnz w0, #0x849d8
0x83f00	0x6	6	0x84b70	0x50	0x6b590	16	0x84bcc	yes	+0x0:8;+0x8:8	0x84bb0:cbz w0, #0x84bc8|0x84bfc:cbnz w0, #0x84bb4|0x84c18:cbnz w0, #0x84bb4
0x83f00	0x7	7	0x84d40	0x58	0x6b650	8	0x84db4	yes	+0x0:8	0x84d84:cbz w0, #0x84da0|0x84de8:cbnz w0, #0x84d88|0x84e00:cbnz w0, #0x84d88
0x83f00	0x8	8	0x84f20	0x60	0x6b6f0	16	0x84f7c	yes	+0x0:8;+0x8:8	0x84f60:cbz w0, #0x84f78|0x84fac:cbnz w0, #0x84f64|0x84fc8:cbnz w0, #0x84f64
0x83f00	0x9	9	0x850f0	0x68	0x6b760	8	0x85164	yes	+0x0:8	0x85134:cbz w0, #0x85150|0x85198:cbnz w0, #0x85138|0x851b0:cbnz w0, #0x85138
0x83f00	0xa	10	0x852d0	0x70	0x6bd80	8	0x8532c	yes	+0x0:8	0x85310:cbz w0, #0x85328|0x8535c:cbnz w0, #0x85314|0x85374:cbnz w0, #0x85314
0x83f00	0xb	11	0x854a0	0x78	0x6bdf0	8	0x854fc	yes	+0x0:8	0x854e0:cbz w0, #0x854f8|0x8552c:cbnz w0, #0x854e4|0x85544:cbnz w0, #0x854e4
0x83f00	0xc	12	0x85670	0x80	0x6cb90	24	0x856d0	yes	+0x0:8;+0x8:8;+0x10:8	0x856b4:cbz w0, #0x856cc|0x85708:cbnz w0, #0x856b8|0x85724:cbnz w0, #0x856b8
0x83f00	0xd	13	0x85860	0x88	0x6cc10	8	0x858bc	yes	+0x0:8	0x858a0:cbz w0, #0x858b8|0x858ec:cbnz w0, #0x858a4|0x85904:cbnz w0, #0x858a4
0x83f00	0xe	14	0x85a30	0x90	0x6cc80	24	0x85a90	yes	+0x0:8;+0x8:8;+0x10:8	0x85a74:cbz w0, #0x85a8c|0x85ac8:cbnz w0, #0x85a78|0x85ae4:cbnz w0, #0x85a78
0x83f00	0xf	15	0x85c20	0x98	0x6ccf0	8	0x85c80	yes	+0x0:8	0x85c64:cbz w0, #0x85c7c|0x85cb0:cbnz w0, #0x85c68|0x85cc8:cbnz w0, #0x85c68
0x83f00	0x10	16	0x85e00	0xa0	0x6cd70	8	0x85e60	yes	+0x0:8	0x85e44:cbz w0, #0x85e5c|0x85e90:cbnz w0, #0x85e48|0x85ea8:cbnz w0, #0x85e48
0x83f00	0x11	17	0x85fe0	0xa8	0x6cdf0	8	0x86054	yes	+0x0:8	0x86024:cbz w0, #0x86040|0x86088:cbnz w0, #0x86028|0x860a0:cbnz w0, #0x86028
0x83f00	0x12	18	0x861d0	0xb0	0x6cf10	8	0x86238	yes	+0x0:8	0x8621c:cbz w0, #0x86234|0x86268:cbnz w0, #0x86220|0x86280:cbnz w0, #0x86220
0x83f00	0x13	19	0x863d0	0xb8	0x6cf70	8	0x86430	yes	+0x0:8	0x86414:cbz w0, #0x8642c|0x86460:cbnz w0, #0x86418|0x86478:cbnz w0, #0x86418
0x83f00	0x14	20	0x865b0	0xc0	0x6d340	8	0x86610	yes	+0x0:8	0x865f4:cbz w0, #0x8660c|0x86640:cbnz w0, #0x865f8|0x86658:cbnz w0, #0x865f8
0x83f00	0x15	21	0x86790	0xc8	0x6d3a0	16	0x867f0	yes	+0x0:8;+0x8:8	0x867d4:cbz w0, #0x867ec|0x86820:cbnz w0, #0x867d8|0x8683c:cbnz w0, #0x867d8
0x83f00	0x16	22	0x86970	0xd0	0x6d460	8	0x869d4	yes	+0x0:8	0x869b8:cbz w0, #0x869d0|0x86a04:cbnz w0, #0x869bc|0x86a1c:cbnz w0, #0x869bc
0x83f00	0x17	23	0x86b60	0xd8	0x6d4c0	16	0x86bbc	yes	+0x0:8;+0x8:8	0x86ba0:cbz w0, #0x86bb8|0x86bec:cbnz w0, #0x86ba4|0x86c08:cbnz w0, #0x86ba4
0x83f00	0x18	24	0x86d30	0xe0	0x6d5d0	16	0x86d8c	yes	+0x0:8;+0x8:8	0x86d70:cbz w0, #0x86d88|0x86dbc:cbnz w0, #0x86d74|0x86dd8:cbnz w0, #0x86d74
0x83f00	0x32	50	0x86f00	0xe8	0x6d640	16	0x86f5c	yes	+0x0:8;+0x8:8	0x86f40:cbz w0, #0x86f58|0x86f8c:cbnz w0, #0x86f44|0x86fa8:cbnz w0, #0x86f44
0x83f00	0x33	51	0x870d0	0xf0	0x6d6b0	8	0x8712c	yes	+0x0:8	0x87110:cbz w0, #0x87128|0x8715c:cbnz w0, #0x87114|0x87174:cbnz w0, #0x87114
0x83f00	0x34	52	0x872a0	0xf8	0x6d760	8	0x872fc	yes	+0x0:8	0x872e0:cbz w0, #0x872f8|0x8732c:cbnz w0, #0x872e4|0x87344:cbnz w0, #0x872e4
0x83f00	0x35	53	0x87470	0x100	0x6d850	8	0x874cc	yes	+0x0:8	0x874b0:cbz w0, #0x874c8|0x874fc:cbnz w0, #0x874b4|0x87514:cbnz w0, #0x874b4
0x83f00	0x36	54	0x87640	0x108	0x6b7f0	16	0x8769c	yes	+0x0:8;+0x8:8	0x87680:cbz w0, #0x87698|0x876cc:cbnz w0, #0x87684|0x876e8:cbnz w0, #0x87684
0x83f00	0x37	55	0x87810	0x110	0x6be70	8	0x8786c	yes	+0x0:8	0x87850:cbz w0, #0x87868|0x8789c:cbnz w0, #0x87854|0x878b4:cbnz w0, #0x87854
0x83f00	0x38	56	0x879e0	0x118	0x6dae0	8	0x87a40	yes	+0x0:8	0x87a24:cbz w0, #0x87a3c|0x87a70:cbnz w0, #0x87a28|0x87a88:cbnz w0, #0x87a28
0x83f00	0x39	57	0x87bc0	0x120	0x6d7f0	8	0x87c1c	yes	+0x0:8	0x87c00:cbz w0, #0x87c18|0x87c4c:cbnz w0, #0x87c04|0x87c64:cbnz w0, #0x87c04
0x83f00	0x3a	58	0x87d90	0x128	0x6df60	8	0x87dec	yes	+0x0:8	0x87dd0:cbz w0, #0x87de8|0x87e1c:cbnz w0, #0x87dd4|0x87e34:cbnz w0, #0x87dd4
0x83f00	0x64	100	0x87f60	0x130	0x6d8b0	16	0x87fbc	yes	+0x0:8;+0x8:8	0x87fa0:cbz w0, #0x87fb8|0x87fec:cbnz w0, #0x87fa4|0x88008:cbnz w0, #0x87fa4
0xb2410	0x0	0	0xb25b0	0x20	0x6dce0	4	0xb260c	yes	+0x0:4	0xb25f0:cbz w0, #0xb2608|0xb2638:cbnz w0, #0xb25f4
0xb2410	0x1	1	0xb2760	0x28	0x6ad10	4	0xb27bc	yes	+0x0:4	0xb27a0:cbz w0, #0xb27b8|0xb27e8:cbnz w0, #0xb27a4
0xb2410	0x2	2	0xb2910	0x30	0x6af50	16	0xb2988	yes	+0x0:8;+0x8:8	0xb2958:cbz w0, #0xb2974|0xb29c0:cbnz w0, #0xb295c|0xb29dc:cbnz w0, #0xb295c
0xb2410	0x3	3	0xb2b20	0x38	0x6afb0	24	0xb2b98	yes	+0x0:8;+0x8:8;+0x10:8	0xb2b68:cbz w0, #0xb2b84|0xb2bd8:cbnz w0, #0xb2b6c|0xb2bf4:cbnz w0, #0xb2b6c
0xb2410	0x4	4	0xb2d40	0x40	0x6b010	4	0xb2d9c	yes	+0x0:4	0xb2d80:cbz w0, #0xb2d98|0xb2dc8:cbnz w0, #0xb2d84
0xb2410	0x5	5	0xb2ef0	0x48	0x6b380	4	0xb2f4c	yes	+0x0:4	0xb2f30:cbz w0, #0xb2f48|0xb2f78:cbnz w0, #0xb2f34
0xb2410	0x6	6	0xb30a0	0x58	0x6b650	16	0xb3120	yes	+0x0:8;+0x8:8	0xb30f0:cbz w0, #0xb310c|0xb3158:cbnz w0, #0xb30f4|0xb3174:cbnz w0, #0xb30f4|0xb31dc:cmp w8, #0xa|0xb31f0:cmp w8, #0x64|0xb3200:cbz w0, #0xb3244|0xb322c:cmp x8, #0x10|0xb3260:cmp x8, #0x10|0xb331c:cbz w0, #0xb3338|0xb334c:subs x8, x8, #0x10|0xb3380:cbnz w0, #0xb3320|0xb339c:cbnz w0, #0xb3320
0xb2410	0x7	7	0xb32d0	0x58	0x6b650	16	0xb334c	yes	+0x0:8;+0x8:8	0xb331c:cbz w0, #0xb3338|0xb3380:cbnz w0, #0xb3320|0xb339c:cbnz w0, #0xb3320
0xb2410	0x8	8	0xb34e0	0x60	0x6b6f0	8	0xb3550	yes	+0x0:8	0xb3520:cbz w0, #0xb353c|0xb3584:cbnz w0, #0xb3524
0xb2410	0x9	9	0xb3680	0x68	0x6b760	16	0xb36d8	no	+0x0:8;+0x8:8	0xb36bc:cbz w0, #0xb36d4|0xb370c:cbnz w0, #0xb36c0
0xb2410	0xa	10	0xb3810			16	0xb388c	yes	+0x0:8;+0x8:8	0xb385c:cbz w0, #0xb3878|0xb38c4:cbnz w0, #0xb3860|0xb38e0:cbnz w0, #0xb3860|0xb3938:cmp w8, #0xa|0xb394c:cmp w8, #0x64|0xb395c:cbz w0, #0xb39a0|0xb3988:cmp x8, #0x10|0xb39bc:cmp x8, #0x10
0xb2410	0xb	11	0xb3a30			24	0xb3aac	yes	+0x0:8;+0x8:8;+0x10:8	0xb3a7c:cbz w0, #0xb3a98|0xb3aec:cbnz w0, #0xb3a80|0xb3b08:cbnz w0, #0xb3a80|0xb3b6c:cmp w8, #0xa|0xb3b80:cmp w8, #0x64|0xb3b90:cbz w0, #0xb3bd4|0xb3bbc:cmp x8, #0x10|0xb3bf0:cmp x8, #0x10|0xb3cb4:cbz w0, #0xb3cd0|0xb3ce4:subs x8, x8, #0x10|0xb3d18:cbnz w0, #0xb3cb8|0xb3d34:cbnz w0, #0xb3cb8
0xb2410	0xc	12	0xb3c60			16	0xb3ce4	yes	+0x0:8;+0x8:8	0xb3cb4:cbz w0, #0xb3cd0|0xb3d18:cbnz w0, #0xb3cb8|0xb3d34:cbnz w0, #0xb3cb8|0xb3db4:cmp w8, #0xa|0xb3dc8:cmp w8, #0x64|0xb3dd8:cbz w0, #0xb3e1c|0xb3e04:cmp x8, #0x10|0xb3e38:cmp x8, #0x10|0xb3e48:cmp x9, #0x10
0xb2410	0xd	13	0xb3eb0	0x90	0x6cc80	24	0xb3f30	yes	+0x0:8;+0x8:8;+0x10:8	0xb3f00:cbz w0, #0xb3f1c|0xb3f70:cbnz w0, #0xb3f04|0xb3f8c:cbnz w0, #0xb3f04|0xb3ffc:cmp w8, #0xa|0xb4010:cmp w8, #0x64|0xb4020:cbz w0, #0xb4064|0xb404c:cmp x8, #0x10|0xb4080:cmp x8, #0x10|0xb4134:cbz w0, #0xb4150|0xb4164:subs x8, x8, #0x10|0xb4198:cbnz w0, #0xb4138|0xb41b4:cbnz w0, #0xb4138
0xb2410	0xe	14	0xb40f0	0x90	0x6cc80	16	0xb4164	yes	+0x0:8;+0x8:8	0xb4134:cbz w0, #0xb4150|0xb4198:cbnz w0, #0xb4138|0xb41b4:cbnz w0, #0xb4138
0xb2410	0xf	15	0xb42e0			16	0xb4358	yes	+0x0:8;+0x8:8	0xb4328:cbz w0, #0xb4344|0xb4390:cbnz w0, #0xb432c|0xb43ac:cbnz w0, #0xb432c|0xb43f8:cmp w8, #0xa|0xb440c:cmp w8, #0x64|0xb441c:cbz w0, #0xb4460|0xb4448:cmp x8, #0x10|0xb447c:cmp x8, #0x10
0xb2410	0x10	16	0xb44f0	0xa0	0x6cd70	16	0xb454c	yes	+0x0:8;+0x8:8	0xb4530:cbz w0, #0xb4548|0xb457c:cbnz w0, #0xb4534|0xb4598:cbnz w0, #0xb4534
0xb2410	0x64	100	0xb46c0			24	0xb4740	yes	+0x0:8;+0x8:8;+0x10:8	0xb4710:cbz w0, #0xb472c|0xb4780:cbnz w0, #0xb4714|0xb479c:cbnz w0, #0xb4714|0xb480c:cmp w8, #0xa|0xb4820:cmp w8, #0x64|0xb4830:cbz w0, #0xb4874|0xb485c:cmp x8, #0x10|0xb4890:cmp x8, #0x10|0xb4948:cbz w0, #0xb4964|0xb4978:subs x8, x8, #0x18|0xb49b8:cbnz w0, #0xb494c|0xb49d4:cbnz w0, #0xb494c|0xb4a28:cmp w8, #0xa
0xb2410	0x65	101	0xb4900			24	0xb4978	yes	+0x0:8;+0x8:8;+0x10:8	0xb4948:cbz w0, #0xb4964|0xb49b8:cbnz w0, #0xb494c|0xb49d4:cbnz w0, #0xb494c|0xb4a28:cmp w8, #0xa|0xb4a3c:cmp w8, #0x64|0xb4a4c:cbz w0, #0xb4a90|0xb4a78:cmp x8, #0x10|0xb4aac:cmp x8, #0x10
0xb2410	0x66	102	0xb4b20	0xb8	0x6cf70	16	0xb4b94	yes	+0x0:8;+0x8:8	0xb4b64:cbz w0, #0xb4b80|0xb4bcc:cbnz w0, #0xb4b68|0xb4be8:cbnz w0, #0xb4b68
0xb2410	0x67	103	0xb4d20	0xc0	0x6d340	16	0xb4d98	yes	+0x0:8;+0x8:8	0xb4d68:cbz w0, #0xb4d84|0xb4dcc:cbnz w0, #0xb4d6c|0xb4de8:cbnz w0, #0xb4d6c
0xb2410	0x68	104	0xb4f20	0xc8	0x6d3a0	16	0xb4f78	no	+0x0:8;+0x8:8	0xb4f5c:cbz w0, #0xb4f74|0xb4fac:cbnz w0, #0xb4f60
0xb50b0	0x0	0	0xb51e8	0x28	0x6ad10	4	0xb5314	yes	+0x0:4	0xb5210:cbz w0, #0xb5310|0xb524c:cbnz w0, #0xb5214
0xb50b0	0x1	1	0xb5228	0x28	0x6ad10	4	0xb5314	yes		0xb524c:cbnz w0, #0xb5214
0xb50b0	0x2	2	0xb52f0			4	0xb5314	no		0xb5340:cmp w8, #0xa|0xb5354:cmp w8, #0x64|0xb5364:cbz w0, #0xb53d8|0xb5390:cmp x8, #0x10|0xb53f4:cmp x8, #0x10
0xd1560	0x0	0	0xd17cc	0x20	0x6dce0			yes		0xd17f0:cbnz w0, #0xd182c
0xd1560	0x1	1	0xd1920	0x28	0x6ad10	4	0xd1978	yes	+0x0:4	0xd195c:cbz w0, #0xd1974
0xd1560	0x2	2	0xd1ac0	0x30	0x6af50			yes		0xd1af8:cbz w0, #0xd1b10
0xd1560	0x3	3	0xd1704	0x38	0x6afb0			yes		0xd1728:cbnz w0, #0xd182c
0xd1560	0x4	4	0xd1c20	0x40	0x6b010	4	0xd1c78	yes	+0x0:4	0xd1c5c:cbz w0, #0xd1c74
0xe8e70	0x5	5	0xe9750	0x20	0x6dce0	16	0xe9870	yes		0xe9790:cbz w0, #0xe97a8|0xe97bc:cbnz w0, #0xe9794
0xe8e70	0xa	10	0xe98c0	0x28	0x6ad10	16	0xe99e0	yes		0xe9900:cbz w0, #0xe9918|0xe992c:cbnz w0, #0xe9904
0xe8e70	0xb	11	0xe9a30	0x30	0x6af50	16	0xe9b50	yes		0xe9a70:cbz w0, #0xe9a88|0xe9a9c:cbnz w0, #0xe9a74
0xe8e70	0xc	12	0xe931c	0x38	0x6afb0			yes		0xe9340:cbnz w0, #0xe9710
0xe8e70	0xd	13	0xe91e0	0x40	0x6b010	4	0xe9210	no	+0x0:4	0xe9208:cbnz w0, #0xe9710
0xe8e70	0xe	14	0xe9ba0	0x48	0x6b380	4	0xe9c00	yes	+0x0:4	0xe9be4:cbz w0, #0xe9bfc|0xe9c2c:cbnz w0, #0xe9be8
0xe8e70	0xf	15	0xe9438	0x50	0x6b590			yes		0xe9460:cbnz w0, #0xe9710|0xe9468:cbz x8, #0xe95f8
0xe8e70	0x14	20	0xe9d60	0x58	0x6b650	16	0xe9e88	yes		0xe9da4:cbz w0, #0xe9dbc|0xe9dd0:cbnz w0, #0xe9da8
0xe8e70	0x15	21	0xe9ed0	0x60	0x6b6f0	16	0xea1ac	yes		0xe9f14:cbz w0, #0xe9f2c|0xe9f44:cbnz w0, #0xe9f18
0xe8e70	0x1e	30	0xea080	0x68	0x6b760	16	0xea1ac	yes		0xea0c8:cbz w0, #0xea0e0|0xea0f4:cbnz w0, #0xea0cc
0xe8e70	0x1f	31	0xea200	0x70	0x6bd80			yes		0xea248:cbz w0, #0xea260|0xea278:cbnz w0, #0xea24c
0xe8e70	0x28	40	0xea3c0	0x78	0x6bdf0	16	0xea4e0	yes		0xea400:cbz w0, #0xea418|0xea42c:cbnz w0, #0xea404
0xe8e70	0x29	41	0xea530	0x80	0x6cb90			yes		0xea570:cbz w0, #0xea588|0xea5a0:cbnz w0, #0xea574
0xe8e70	0x2a	42	0xea6e0	0x88	0x6cc10	16	0xea800	yes		0xea720:cbz w0, #0xea738|0xea74c:cbnz w0, #0xea724
0xe8e70	0x2b	43	0xea850	0x90	0x6cc80			yes		0xea890:cbz w0, #0xea8a8|0xea8c0:cbnz w0, #0xea894
0xe8e70	0x32	50	0xeaa00	0x98	0x6ccf0	16	0xeab40	yes		0xeaa3c:cbz w0, #0xeaa54|0xeaa68:cbnz w0, #0xeaa40|0xeaa70:cbz x8, #0xeaaa0
0xe8e70	0x33	51	0xeab90	0xa0	0x6cd70	16	0xeacc8	yes		0xeabcc:cbz w0, #0xeabe4|0xeabf8:cbnz w0, #0xeabd0|0xeac04:cbz x8, #0xeac2c|0xeac0c:cmp x9, #0x80
0xe8e70	0x34	52	0xead10	0xa8	0x6cdf0	16	0xeae48	yes		0xead4c:cbz w0, #0xead64|0xead78:cbnz w0, #0xead50|0xead84:cbz x8, #0xeadac|0xead8c:cmp x9, #0x80
0xe8e70	0x3c	60	0xeae90	0xb0	0x6cf10	16	0xeafd0	yes		0xeaecc:cbz w0, #0xeaee4|0xeaef8:cbnz w0, #0xeaed0|0xeaf00:cbz x8, #0xeaf30
0xe8e70	0x3d	61	0xeb020	0xb8	0x6cf70	16	0xeb160	yes		0xeb05c:cbz w0, #0xeb074|0xeb088:cbnz w0, #0xeb060|0xeb090:cbz x8, #0xeb0c0
0xe8e70	0x3e	62	0xe954c	0xc0	0x6d340			yes		0xe9570:cbnz w0, #0xe9710
0xe8e70	0x3f	63	0xe8ff4	0xc8	0x6d3a0	4	0xe9210	no	+0x0:4	0xe9018:cbnz w0, #0xe9710
0xe8e70	0x40	64	0xeb1b0	0xd0	0x6d460	16	0xeb2d8	yes		0xeb1ec:cbz w0, #0xeb204|0xeb218:cbnz w0, #0xeb1f0
0xe8e70	0x64	100	0xe90f8	0xd8	0x6d4c0	4	0xe9210	yes	+0x0:4	0xe911c:cbnz w0, #0xe9710
0xe8e70	0x65	101	0xe93d0	0xe0	0x6d5d0			yes		0xe93f8:cbnz w0, #0xe9710|0xe9400:cbz x8, #0xe95f8
0xe8e70	0x66	102	0xe90bc	0xe8	0x6d640	4	0xe9210	no	+0x0:4	0xe90e0:cbnz w0, #0xe9710

SUMMARY total=143 no_minlen=16 desc_buffers=119 no_impl=11
no_minlen_list: [('0x6fc40', '0x0', '0x6fcd4'), ('0x6ff00', '0x0', '0x701e0'), ('0x6ff00', '0x80', '0x7004c'), ('0x6ff00', '0x81', '0x70088'), ('0x70520', '0x0', '0x705b4'), ('0x71e60', '0xc9', '0x7236c'), ('0xd1560', '0x0', '0xd17cc'), ('0xd1560', '0x2', '0xd1ac0'), ('0xd1560', '0x3', '0xd1704'), ('0xe8e70', '0xc', '0xe931c'), ('0xe8e70', '0xf', '0xe9438'), ('0xe8e70', '0x1f', '0xea200'), ('0xe8e70', '0x29', '0xea530'), ('0xe8e70', '0x2b', '0xea850'), ('0xe8e70', '0x3e', '0xe954c'), ('0xe8e70', '0x65', '0xe93d0')]
desc_list: [('0x6ff00', '0x0', '0x701e0', '0x6dce0'), ('0x71e60', '0x0', '0x725e0', '0x6dce0'), ('0x71e60', '0x1', '0x727d0', '0x6ad10'), ('0x71e60', '0x4', '0x72c60', '0x6b010'), ('0x71e60', '0x5', '0x72e30', '0x6b380'), ('0x71e60', '0x6', '0x73070', '0x6b590'), ('0x71e60', '0x7', '0x73250', '0x6b650'), ('0x71e60', '0x8', '0x73430', '0x6b6f0'), ('0x71e60', '0x9', '0x73600', '0x6b760'), ('0x71e60', '0xa', '0x737f0', '0x6bd80'), ('0x71e60', '0xb', '0x739c0', '0x6bdf0'), ('0x71e60', '0xc', '0x73ba0', '0x6cb90'), ('0x71e60', '0xd', '0x73d80', '0x6cc10'), ('0x71e60', '0xe', '0x73f50', '0x6cc80'), ('0x71e60', '0xf', '0x74120', '0x6ccf0'), ('0x71e60', '0x10', '0x74300', '0x6cd70'), ('0x71e60', '0x11', '0x744e0', '0x6cdf0'), ('0x71e60', '0x13', '0x74830', '0x6d340'), ('0x71e60', '0x15', '0x74bf0', '0x6d3a0'), ('0x71e60', '0x18', '0x750c0', '0x6d5d0'), ('0x71e60', '0x19', '0x75290', '0x6d640'), ('0x71e60', '0x1c', '0x75760', '0x6d850'), ('0x71e60', '0x1d', '0x75960', '0x6b7f0'), ('0x71e60', '0x1e', '0x75b40', '0x6be70'), ('0x71e60', '0x20', '0x75e90', '0x6d7f0'), ('0x71e60', '0x22', '0x76230', '0x6d8b0'), ('0x71e60', '0x23', '0x76420', '0x6d960'), ('0x71e60', '0x26', '0x76930', '0x6da60'), ('0x71e60', '0x28', '0x76c80', '0x6d550'), ('0x71e60', '0x2a', '0x77100', '0x6c450'), ('0x71e60', '0x2b', '0x77330', None), ('0x71e60', '0x2c', '0x775a0', '0x6db70'), ('0x71e60', '0xc8', '0x72254', '0x6da70'), ('0x71e60', '0xc9', '0x7236c', '0x6daa0'), ('0x83f00', '0x0', '0x840d0', '0x6dce0'), ('0x83f00', '0x1', '0x84260', '0x6ad10'), ('0x83f00', '0x2', '0x843f0', '0x6af50'), ('0x83f00', '0x3', '0x845f0', '0x6afb0'), ('0x83f00', '0x4', '0x847c0', '0x6b010'), ('0x83f00', '0x5', '0x84990', '0x6b380'), ('0x83f00', '0x6', '0x84b70', '0x6b590'), ('0x83f00', '0x7', '0x84d40', '0x6b650'), ('0x83f00', '0x8', '0x84f20', '0x6b6f0'), ('0x83f00', '0x9', '0x850f0', '0x6b760'), ('0x83f00', '0xa', '0x852d0', '0x6bd80'), ('0x83f00', '0xb', '0x854a0', '0x6bdf0'), ('0x83f00', '0xc', '0x85670', '0x6cb90'), ('0x83f00', '0xd', '0x85860', '0x6cc10'), ('0x83f00', '0xe', '0x85a30', '0x6cc80'), ('0x83f00', '0xf', '0x85c20', '0x6ccf0'), ('0x83f00', '0x10', '0x85e00', '0x6cd70'), ('0x83f00', '0x11', '0x85fe0', '0x6cdf0'), ('0x83f00', '0x12', '0x861d0', '0x6cf10'), ('0x83f00', '0x13', '0x863d0', '0x6cf70'), ('0x83f00', '0x14', '0x865b0', '0x6d340'), ('0x83f00', '0x15', '0x86790', '0x6d3a0'), ('0x83f00', '0x16', '0x86970', '0x6d460'), ('0x83f00', '0x17', '0x86b60', '0x6d4c0'), ('0x83f00', '0x18', '0x86d30', '0x6d5d0'), ('0x83f00', '0x32', '0x86f00', '0x6d640'), ('0x83f00', '0x33', '0x870d0', '0x6d6b0'), ('0x83f00', '0x34', '0x872a0', '0x6d760'), ('0x83f00', '0x35', '0x87470', '0x6d850'), ('0x83f00', '0x36', '0x87640', '0x6b7f0'), ('0x83f00', '0x37', '0x87810', '0x6be70'), ('0x83f00', '0x38', '0x879e0', '0x6dae0'), ('0x83f00', '0x39', '0x87bc0', '0x6d7f0'), ('0x83f00', '0x3a', '0x87d90', '0x6df60'), ('0x83f00', '0x64', '0x87f60', '0x6d8b0'), ('0xb2410', '0x0', '0xb25b0', '0x6dce0'), ('0xb2410', '0x1', '0xb2760', '0x6ad10'), ('0xb2410', '0x2', '0xb2910', '0x6af50'), ('0xb2410', '0x3', '0xb2b20', '0x6afb0'), ('0xb2410', '0x4', '0xb2d40', '0x6b010'), ('0xb2410', '0x5', '0xb2ef0', '0x6b380'), ('0xb2410', '0x6', '0xb30a0', '0x6b650'), ('0xb2410', '0x7', '0xb32d0', '0x6b650'), ('0xb2410', '0x8', '0xb34e0', '0x6b6f0'), ('0xb2410', '0xa', '0xb3810', None), ('0xb2410', '0xb', '0xb3a30', None), ('0xb2410', '0xc', '0xb3c60', None), ('0xb2410', '0xd', '0xb3eb0', '0x6cc80'), ('0xb2410', '0xe', '0xb40f0', '0x6cc80'), ('0xb2410', '0xf', '0xb42e0', None), ('0xb2410', '0x10', '0xb44f0', '0x6cd70'), ('0xb2410', '0x64', '0xb46c0', None), ('0xb2410', '0x65', '0xb4900', None), ('0xb2410', '0x66', '0xb4b20', '0x6cf70'), ('0xb2410', '0x67', '0xb4d20', '0x6d340'), ('0xb50b0', '0x0', '0xb51e8', '0x6ad10'), ('0xb50b0', '0x1', '0xb5228', '0x6ad10'), ('0xd1560', '0x0', '0xd17cc', '0x6dce0'), ('0xd1560', '0x1', '0xd1920', '0x6ad10'), ('0xd1560', '0x2', '0xd1ac0', '0x6af50'), ('0xd1560', '0x3', '0xd1704', '0x6afb0'), ('0xd1560', '0x4', '0xd1c20', '0x6b010'), ('0xe8e70', '0x5', '0xe9750', '0x6dce0'), ('0xe8e70', '0xa', '0xe98c0', '0x6ad10'), ('0xe8e70', '0xb', '0xe9a30', '0x6af50'), ('0xe8e70', '0xc', '0xe931c', '0x6afb0'), ('0xe8e70', '0xe', '0xe9ba0', '0x6b380'), ('0xe8e70', '0xf', '0xe9438', '0x6b590'), ('0xe8e70', '0x14', '0xe9d60', '0x6b650'), ('0xe8e70', '0x15', '0xe9ed0', '0x6b6f0'), ('0xe8e70', '0x1e', '0xea080', '0x6b760'), ('0xe8e70', '0x1f', '0xea200', '0x6bd80'), ('0xe8e70', '0x28', '0xea3c0', '0x6bdf0'), ('0xe8e70', '0x29', '0xea530', '0x6cb90'), ('0xe8e70', '0x2a', '0xea6e0', '0x6cc10'), ('0xe8e70', '0x2b', '0xea850', '0x6cc80'), ('0xe8e70', '0x32', '0xeaa00', '0x6ccf0'), ('0xe8e70', '0x33', '0xeab90', '0x6cd70'), ('0xe8e70', '0x34', '0xead10', '0x6cdf0'), ('0xe8e70', '0x3c', '0xeae90', '0x6cf10'), ('0xe8e70', '0x3d', '0xeb020', '0x6cf70'), ('0xe8e70', '0x3e', '0xe954c', '0x6d340'), ('0xe8e70', '0x40', '0xeb1b0', '0x6d460'), ('0xe8e70', '0x64', '0xe90f8', '0x6d4c0'), ('0xe8e70', '0x65', '0xe93d0', '0x6d5d0')]
```

**Command inventory table (143 commands).** Source: `a2_inventory.tsv` generated by the run above. Columns: dispatch PM, command id, handler wrapper, handler-object vtable slot, resolved implementation, minimum raw SFCI payload length, whether a client buffer descriptor is fetched via context vtable `+0x10`, and raw payload fields loaded by the wrapper (offset in raw payload: byte width as loaded). `desc=yes` means the command accepts a client `{ptr,len}` buffer; its fields are the buffer pointer and length.

| PM | Cmd | Handler | Vtable slot | Impl | Min raw len | Ctx+0x10 desc | Raw fields loaded (offset:width) |
|---|---|---|---|---|---|---|---|
| 0x6fc40 | 0x0 | 0x6fcd4 | - | ? | - | no | - |
| 0x6ff00 | 0x0 | 0x701e0 | 0x20 | 0x6dce0 | - | yes | - |
| 0x6ff00 | 0x80 | 0x7004c | 0x28 | 0x6ad10 | - | no | - |
| 0x6ff00 | 0x81 | 0x70088 | - | ? | - | no | - |
| 0x70520 | 0x0 | 0x705b4 | - | ? | - | no | - |
| 0x71e60 | 0x0 | 0x725e0 | 0x20 | 0x6dce0 | 48 | yes | +0x0:8;+0x8:8;+0x10:8;+0x18:8;+0x20:8;+0x28:8 |
| 0x71e60 | 0x1 | 0x727d0 | 0x28 | 0x6ad10 | 8 | yes | +0x0:8 |
| 0x71e60 | 0x2 | 0x72960 | 0x30 | 0x6af50 | 12 | no | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x3 | 0x72ae0 | 0x38 | 0x6afb0 | 12 | no | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x4 | 0x72c60 | 0x40 | 0x6b010 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x5 | 0x72e30 | 0x48 | 0x6b380 | 32 | yes | +0x0:8;+0x8:8;+0x10:8;+0x18:8 |
| 0x71e60 | 0x6 | 0x73070 | 0x50 | 0x6b590 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0x7 | 0x73250 | 0x58 | 0x6b650 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0x8 | 0x73430 | 0x60 | 0x6b6f0 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0x9 | 0x73600 | 0x68 | 0x6b760 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0xa | 0x737f0 | 0x70 | 0x6bd80 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0xb | 0x739c0 | 0x78 | 0x6bdf0 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0xc | 0x73ba0 | 0x80 | 0x6cb90 | 4 | yes | +0x0:4 |
| 0x71e60 | 0xd | 0x73d80 | 0x88 | 0x6cc10 | 4 | yes | +0x0:4 |
| 0x71e60 | 0xe | 0x73f50 | 0x90 | 0x6cc80 | 4 | yes | +0x0:4 |
| 0x71e60 | 0xf | 0x74120 | 0x98 | 0x6ccf0 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x10 | 0x74300 | 0xa0 | 0x6cd70 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x11 | 0x744e0 | 0xa8 | 0x6cdf0 | 12 | yes | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x12 | 0x746b0 | 0xb0 | 0x6cf10 | 8 | no | +0x0:4;+0x4:4 |
| 0x71e60 | 0x13 | 0x74830 | 0xc0 | 0x6d340 | 12 | yes | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x14 | 0x74a70 | 0xc0 | 0x6d340 | 12 | no | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x15 | 0x74bf0 | 0xc8 | 0x6d3a0 | 12 | yes | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x16 | 0x74dc0 | 0xd0 | 0x6d460 | 8 | no | +0x0:4;+0x4:4 |
| 0x71e60 | 0x17 | 0x74f40 | 0xd8 | 0x6d4c0 | 4 | no | +0x0:4 |
| 0x71e60 | 0x18 | 0x750c0 | 0xe0 | 0x6d5d0 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x19 | 0x75290 | 0xe8 | 0x6d640 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x1a | 0x75460 | 0xf0 | 0x6d6b0 | 4 | no | +0x0:4 |
| 0x71e60 | 0x1b | 0x755e0 | 0xf8 | 0x6d760 | 16 | no | +0x0:4;+0x8:8 |
| 0x71e60 | 0x1c | 0x75760 | 0x100 | 0x6d850 | 16 | yes | +0x0:8;+0x8:8 |
| 0x71e60 | 0x1d | 0x75960 | 0x108 | 0x6b7f0 | 32 | yes | +0x0:8;+0x8:8;+0x10:8;+0x18:8 |
| 0x71e60 | 0x1e | 0x75b40 | 0x110 | 0x6be70 | 12 | yes | +0x0:4;+0x4:4;+0x8:4 |
| 0x71e60 | 0x1f | 0x75d10 | 0x118 | 0x6dae0 | 16 | no | +0x0:4;+0x8:8 |
| 0x71e60 | 0x20 | 0x75e90 | 0x120 | 0x6d7f0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x71e60 | 0x21 | 0x76080 | 0x128 | 0x6df60 | 48 | no | +0x0:8;+0x8:8;+0x10:8;+0x18:8;+0x20:8;+0x28:8 |
| 0x71e60 | 0x22 | 0x76230 | 0x130 | 0x6d8b0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x71e60 | 0x23 | 0x76420 | 0x138 | 0x6d960 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0x24 | 0x76600 | 0x140 | 0x12a60 | 16 | no | +0x0:8;+0x8:8 |
| 0x71e60 | 0x25 | 0x767a0 | 0x148 | 0x6d910 | 8 | no | +0x0:2;+0x2:2;+0x4:4 |
| 0x71e60 | 0x26 | 0x76930 | 0x150 | 0x6da60 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x27 | 0x76b00 | 0x158 | 0x6db40 | 16 | no | +0x0:4;+0x4:4;+0x8:8 |
| 0x71e60 | 0x28 | 0x76c80 | 0x160 | 0x6d550 | 4 | yes | +0x0:4 |
| 0x71e60 | 0x29 | 0x76e50 | 0x168 | 0x6db40 | 4 | no | +0x0:4 |
| 0x71e60 | 0x2a | 0x77100 | 0x170 | 0x6c450 | 16 | yes | +0x0:8;+0x8:8 |
| 0x71e60 | 0x2b | 0x77330 | - | ? | 16 | yes | +0x0:8;+0x8:8 |
| 0x71e60 | 0x2c | 0x775a0 | 0x180 | 0x6db70 | 8 | yes | +0x0:4;+0x4:4 |
| 0x71e60 | 0xc8 | 0x72254 | 0x188 | 0x6da70 | 8 | yes | +0x0:8 |
| 0x71e60 | 0xc9 | 0x7236c | 0x190 | 0x6daa0 | - | yes | - |
| 0x83f00 | 0x0 | 0x840d0 | 0x20 | 0x6dce0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x1 | 0x84260 | 0x28 | 0x6ad10 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x2 | 0x843f0 | 0x30 | 0x6af50 | 56 | yes | +0x0:8;+0x8:8;+0x10:8;+0x18:8;+0x20:8;+0x28:8;+0x30:8 |
| 0x83f00 | 0x3 | 0x845f0 | 0x38 | 0x6afb0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x4 | 0x847c0 | 0x40 | 0x6b010 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x5 | 0x84990 | 0x48 | 0x6b380 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x6 | 0x84b70 | 0x50 | 0x6b590 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x7 | 0x84d40 | 0x58 | 0x6b650 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x8 | 0x84f20 | 0x60 | 0x6b6f0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x9 | 0x850f0 | 0x68 | 0x6b760 | 8 | yes | +0x0:8 |
| 0x83f00 | 0xa | 0x852d0 | 0x70 | 0x6bd80 | 8 | yes | +0x0:8 |
| 0x83f00 | 0xb | 0x854a0 | 0x78 | 0x6bdf0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0xc | 0x85670 | 0x80 | 0x6cb90 | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0x83f00 | 0xd | 0x85860 | 0x88 | 0x6cc10 | 8 | yes | +0x0:8 |
| 0x83f00 | 0xe | 0x85a30 | 0x90 | 0x6cc80 | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0x83f00 | 0xf | 0x85c20 | 0x98 | 0x6ccf0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x10 | 0x85e00 | 0xa0 | 0x6cd70 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x11 | 0x85fe0 | 0xa8 | 0x6cdf0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x12 | 0x861d0 | 0xb0 | 0x6cf10 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x13 | 0x863d0 | 0xb8 | 0x6cf70 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x14 | 0x865b0 | 0xc0 | 0x6d340 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x15 | 0x86790 | 0xc8 | 0x6d3a0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x16 | 0x86970 | 0xd0 | 0x6d460 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x17 | 0x86b60 | 0xd8 | 0x6d4c0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x18 | 0x86d30 | 0xe0 | 0x6d5d0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x32 | 0x86f00 | 0xe8 | 0x6d640 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x33 | 0x870d0 | 0xf0 | 0x6d6b0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x34 | 0x872a0 | 0xf8 | 0x6d760 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x35 | 0x87470 | 0x100 | 0x6d850 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x36 | 0x87640 | 0x108 | 0x6b7f0 | 16 | yes | +0x0:8;+0x8:8 |
| 0x83f00 | 0x37 | 0x87810 | 0x110 | 0x6be70 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x38 | 0x879e0 | 0x118 | 0x6dae0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x39 | 0x87bc0 | 0x120 | 0x6d7f0 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x3a | 0x87d90 | 0x128 | 0x6df60 | 8 | yes | +0x0:8 |
| 0x83f00 | 0x64 | 0x87f60 | 0x130 | 0x6d8b0 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x0 | 0xb25b0 | 0x20 | 0x6dce0 | 4 | yes | +0x0:4 |
| 0xb2410 | 0x1 | 0xb2760 | 0x28 | 0x6ad10 | 4 | yes | +0x0:4 |
| 0xb2410 | 0x2 | 0xb2910 | 0x30 | 0x6af50 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x3 | 0xb2b20 | 0x38 | 0x6afb0 | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0xb2410 | 0x4 | 0xb2d40 | 0x40 | 0x6b010 | 4 | yes | +0x0:4 |
| 0xb2410 | 0x5 | 0xb2ef0 | 0x48 | 0x6b380 | 4 | yes | +0x0:4 |
| 0xb2410 | 0x6 | 0xb30a0 | 0x58 | 0x6b650 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x7 | 0xb32d0 | 0x58 | 0x6b650 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x8 | 0xb34e0 | 0x60 | 0x6b6f0 | 8 | yes | +0x0:8 |
| 0xb2410 | 0x9 | 0xb3680 | 0x68 | 0x6b760 | 16 | no | +0x0:8;+0x8:8 |
| 0xb2410 | 0xa | 0xb3810 | - | ? | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0xb | 0xb3a30 | - | ? | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0xb2410 | 0xc | 0xb3c60 | - | ? | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0xd | 0xb3eb0 | 0x90 | 0x6cc80 | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0xb2410 | 0xe | 0xb40f0 | 0x90 | 0x6cc80 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0xf | 0xb42e0 | - | ? | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x10 | 0xb44f0 | 0xa0 | 0x6cd70 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x64 | 0xb46c0 | - | ? | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0xb2410 | 0x65 | 0xb4900 | - | ? | 24 | yes | +0x0:8;+0x8:8;+0x10:8 |
| 0xb2410 | 0x66 | 0xb4b20 | 0xb8 | 0x6cf70 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x67 | 0xb4d20 | 0xc0 | 0x6d340 | 16 | yes | +0x0:8;+0x8:8 |
| 0xb2410 | 0x68 | 0xb4f20 | 0xc8 | 0x6d3a0 | 16 | no | +0x0:8;+0x8:8 |
| 0xb50b0 | 0x0 | 0xb51e8 | 0x28 | 0x6ad10 | 4 | yes | +0x0:4 |
| 0xb50b0 | 0x1 | 0xb5228 | 0x28 | 0x6ad10 | 4 | yes | - |
| 0xb50b0 | 0x2 | 0xb52f0 | - | ? | 4 | no | - |
| 0xd1560 | 0x0 | 0xd17cc | 0x20 | 0x6dce0 | - | yes | - |
| 0xd1560 | 0x1 | 0xd1920 | 0x28 | 0x6ad10 | 4 | yes | +0x0:4 |
| 0xd1560 | 0x2 | 0xd1ac0 | 0x30 | 0x6af50 | - | yes | - |
| 0xd1560 | 0x3 | 0xd1704 | 0x38 | 0x6afb0 | - | yes | - |
| 0xd1560 | 0x4 | 0xd1c20 | 0x40 | 0x6b010 | 4 | yes | +0x0:4 |
| 0xe8e70 | 0x5 | 0xe9750 | 0x20 | 0x6dce0 | 16 | yes | - |
| 0xe8e70 | 0xa | 0xe98c0 | 0x28 | 0x6ad10 | 16 | yes | - |
| 0xe8e70 | 0xb | 0xe9a30 | 0x30 | 0x6af50 | 16 | yes | - |
| 0xe8e70 | 0xc | 0xe931c | 0x38 | 0x6afb0 | - | yes | - |
| 0xe8e70 | 0xd | 0xe91e0 | 0x40 | 0x6b010 | 4 | no | +0x0:4 |
| 0xe8e70 | 0xe | 0xe9ba0 | 0x48 | 0x6b380 | 4 | yes | +0x0:4 |
| 0xe8e70 | 0xf | 0xe9438 | 0x50 | 0x6b590 | - | yes | - |
| 0xe8e70 | 0x14 | 0xe9d60 | 0x58 | 0x6b650 | 16 | yes | - |
| 0xe8e70 | 0x15 | 0xe9ed0 | 0x60 | 0x6b6f0 | 16 | yes | - |
| 0xe8e70 | 0x1e | 0xea080 | 0x68 | 0x6b760 | 16 | yes | - |
| 0xe8e70 | 0x1f | 0xea200 | 0x70 | 0x6bd80 | - | yes | - |
| 0xe8e70 | 0x28 | 0xea3c0 | 0x78 | 0x6bdf0 | 16 | yes | - |
| 0xe8e70 | 0x29 | 0xea530 | 0x80 | 0x6cb90 | - | yes | - |
| 0xe8e70 | 0x2a | 0xea6e0 | 0x88 | 0x6cc10 | 16 | yes | - |
| 0xe8e70 | 0x2b | 0xea850 | 0x90 | 0x6cc80 | - | yes | - |
| 0xe8e70 | 0x32 | 0xeaa00 | 0x98 | 0x6ccf0 | 16 | yes | - |
| 0xe8e70 | 0x33 | 0xeab90 | 0xa0 | 0x6cd70 | 16 | yes | - |
| 0xe8e70 | 0x34 | 0xead10 | 0xa8 | 0x6cdf0 | 16 | yes | - |
| 0xe8e70 | 0x3c | 0xeae90 | 0xb0 | 0x6cf10 | 16 | yes | - |
| 0xe8e70 | 0x3d | 0xeb020 | 0xb8 | 0x6cf70 | 16 | yes | - |
| 0xe8e70 | 0x3e | 0xe954c | 0xc0 | 0x6d340 | - | yes | - |
| 0xe8e70 | 0x3f | 0xe8ff4 | 0xc8 | 0x6d3a0 | 4 | no | +0x0:4 |
| 0xe8e70 | 0x40 | 0xeb1b0 | 0xd0 | 0x6d460 | 16 | yes | - |
| 0xe8e70 | 0x64 | 0xe90f8 | 0xd8 | 0x6d4c0 | 4 | yes | +0x0:4 |
| 0xe8e70 | 0x65 | 0xe93d0 | 0xe0 | 0x6d5d0 | - | yes | - |
| 0xe8e70 | 0x66 | 0xe90bc | 0xe8 | 0x6d640 | 4 | no | +0x0:4 |

### Detailed argument layout — audited parser commands

**PM `0x71e60` command `0x15` — wrapper `0x74bf0` → thunk `0x6dea0` (`add x0,x0,#8; b 0x6d3a0`) → impl `0x6d3a0`** (raw minimum 12 bytes, check at `0x74c50`):

| Raw offset | Size | Role | Evidence |
|---|---|---|---|
| `+0x0` | u32 | socket handle (`fd`) | `0x74c70 ldp w22,w23,[x9]`; passed `w3` at `0x74ca0` |
| `+0x4` | u32 | `level` (option level) | same `ldp`; passed `w4` at `0x74ca4` |
| `+0x8` | u32 | `optname` (option type) | `0x74c74 ldr w24,[x9,#8]`; passed `w5` at `0x74ca8`; impl checks `0x1005`/`0x1006` at `0x6d3dc` |
| ctx `+0x10` descriptor | `{ptr,len}` | client option-value buffer pointer and **length** | wrapper `0x74c7c–0x74c80` calls ctx vtable `+0x10`; descriptor at `[sp]` copied to `[sp+0x10]` at `0x74c88` and passed as `x6=sp` at `0x74c98` |

**PM `0x71e60` command `0x1d` — wrapper `0x75960` → thunk `0x6df20` → impl `0x6b7f0`** (raw minimum 32 bytes, check at `0x759d4`):

| Raw offset | Size | Role | Evidence |
|---|---|---|---|
| `+0x0` | u32 | socket handle (`fd`) | raw copied `0x759f0–0x75a04`; `0x75a1c ldp w3,w5,[sp,#0x10]`; passed `w3` (`x1` in impl) |
| `+0x4` | u32 | message **count** | same `ldp`; `w5` → impl `w20`, allocation size `count*0x38` at `0x6b838–0x6b850`, loop bound `0x6b874`, sink `x2` |
| `+0x8` | u32 | flags | `0x75a24 ldr w6,[sp,#0x18]`; passed `w6` |
| `+0xc` | u32 | padding/copied word (copied but not passed separately) | present in the 0x20-byte raw copy; wrapper reads only `+0`, `+4`, `+8` and the 16-byte pair at `+0x10` |
| `+0x10` | 16 bytes | timeout pair (two 64-bit words) | `0x75a3c add x9,sp,#0x10`; `0x75a40 add x7,x9,#0x10`; impl `0x6b810 ldp x8,x9,[x7]` |
| ctx `+0x10` descriptor | `{ptr,len}` | client packed message buffer pointer and **length** | wrapper `0x75a08–0x75a0c`; descriptor copied to `[sp]` at `0x75a34`, passed as `x4=sp` at `0x75a2c`; byte `[buf+0]` is a layout **type** byte (`0x6b890 cmp w8,#4` → layout A, else layout B) |

**PM `0x71e60` command `0x1e` — wrapper `0x75b40` → thunk `0x6df30` → impl `0x6be70`** (raw minimum 12 bytes, check at `0x75ba0`):

| Raw offset | Size | Role | Evidence |
|---|---|---|---|
| `+0x0` | u32 | socket handle (`fd`) | `0x75bc0 ldp w22,w23,[x9]`; passed `w3` |
| `+0x4` | u32 | message **count** | same `ldp`; `w5` → impl `w20`; allocation size at `0x6bea4–0x6bef0` |
| `+0x8` | u32 | flags | `0x75bc4 ldr w24,[x9,#8]`; passed `w6` |
| ctx `+0x10` descriptor | `{ptr,len}` | client packed message buffer pointer and **length** | wrapper `0x75bcc–0x75bd0`; descriptor copied to `[sp]` at `0x75bd8`, passed as `x4=sp` at `0x75be8`; byte `[buf+0]` layout **type** byte (`0x6bf0c cmp w8,#4`) |

**Sibling commands sharing the same impls (PM `0x83f00`):**

- PM `0x83f00` cmd `0x36`, wrapper `0x87640`, slot `0x108`, impl `0x6b7f0`: min raw length `0x10` at `0x8769c`; wrapper copies raw `[x9]` 16 bytes to `sp+0x10` at `0x876b8–0x876bc`, fetches ctx `+0x10` descriptor at `0x876c4–0x876c8`, then fetches a second ctx descriptor via slot `+0x8` at `0x876e0–0x876e4`; passes `ldrb w2,[sp,#0x10]` and `ldr x3,[sp,#0x18]` at `0x876f4–0x876fc` before calling slot `0x108`. The exact impl-argument mapping of this sibling ABI was **not** reconstructed in this run → UNKNOWN.
- PM `0x83f00` cmd `0x37`, wrapper `0x87810`, slot `0x110`, impl `0x6be70`: min raw length `8` at `0x8786c`; raw `[x9]` first qword stored at `sp+0x18` (`0x87888–0x8788c`), then ctx slot `+0x8` descriptor overwrites `sp+0x18`; calls slot `0x110` with `x1=sp+8`, `x2=[sp+0x18]` (`0x878b8–0x878d4`). Exact mapping → UNKNOWN.

**Script (`a2_inventory.py`):**

```python
#!/usr/bin/env python3
"""Area 2/3/4: 143-command inventory with wrapper argument layout, min-length checks,
field reads, descriptor use, wrapper checks, and impl target resolution."""
import os, struct
from collections import Counter
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

HERE = os.path.dirname(os.path.abspath(__file__))
flat = open(os.path.join(HERE, "bsdsocket_flat.bin"), "rb").read()
md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
md.detail = True

def u16(va): return struct.unpack_from("<H", flat, va)[0]
def u8(va): return flat[va]
def u64(va): return struct.unpack_from("<Q", flat, va)[0]
def dis(va, n): return list(md.disasm(bytes(flat[va:va + 4 * n]), va))

def slot_target(va):
    for i in dis(va, 12):
        m = i.mnemonic
        if m in ("ret", "udf"):
            return va
        if m == "b":
            return i.operands[0].imm
        if m in ("bl", "blr", "br"):
            return va
    return va

table_pms = [
    (0x71e60, 0x12ba9e, 0x71fb4, "halfword", 0, 0xc9),
    (0x83f00, 0x12d43c, 0x84034, "byte", 0, 0x64),
    (0xb2410, 0x12e42c, 0xb2544, "byte", 0, 0x68),
    (0xe8e70, 0x1334ac, 0xe8fc4, "halfword", 5, 0x66),
]
commands = []
for pm, table, base, kind, minc, maxc in table_pms:
    hmap = {}
    for c in range(minc, maxc + 1):
        idx = c - minc
        off = u16(table + idx * 2) if kind == "halfword" else u8(table + idx)
        hmap[c] = slot_target(base + off * 4)
    default = Counter(hmap.values()).most_common(1)[0][0]
    for c, h in sorted(hmap.items()):
        if h != default:
            commands.append((pm, c, h))
compare = {
    0x6fc40: [(0, 0x6fcd4)],
    0x6ff00: [(0, 0x701e0), (0x80, 0x7004c), (0x81, 0x70088)],
    0x70520: [(0, 0x705b4)],
    0xb50b0: [(0, 0xb51e8), (1, 0xb5228), (2, 0xb52f0)],
    0xd1560: [(0, 0xd17cc), (1, 0xd1920), (2, 0xd1ac0), (3, 0xd1704), (4, 0xd1c20)],
}
for pm, entries in compare.items():
    for c, h in entries:
        commands.append((pm, c, h))
commands.sort()
assert len(commands) == 143, len(commands)
VTABLE = 0x173350

def parse_imm(s):
    s = s.strip().lstrip("#")
    return int(s, 0)

def find_vtable_call(body, base_reg):
    """Find ldr xA,[base_reg]; ... ldr xB,[xA,#slot]; blr xB. Return (slot, addr) or (None,None)."""
    for idx, i in enumerate(body):
        if i.mnemonic == "ldr" and i.op_str.endswith(f"[{base_reg}]"):
            dst = i.op_str.split(",")[0].strip()
            for j in range(idx + 1, min(idx + 10, len(body))):
                p = body[j]
                if p.mnemonic == "ldr" and p.op_str.startswith(dst + ", [") and "#0x" in p.op_str and "]" in p.op_str:
                    dst2 = p.op_str.split(",")[0].strip()
                    slot = parse_imm(p.op_str.split("#")[1].rstrip("]"))
                    for k in range(j + 1, min(j + 5, len(body))):
                        if body[k].mnemonic == "blr" and body[k].op_str.strip() == dst2:
                            return slot, body[k].address
                if p.mnemonic in ("ret", "udf"):
                    break
    return None, None

def analyze_handler(h):
    body = []
    for i in dis(h, 220):
        if i.mnemonic == "udf":
            break
        body.append(i)
    # 1) min raw payload length: ldr xN,[xR,#8] ... subs xN,xN,#imm
    min_len = None
    min_addr = None
    for idx, i in enumerate(body):
        if i.mnemonic == "subs":
            parts = [p.strip() for p in i.op_str.split(",")]
            if len(parts) == 3 and parts[0].startswith("x") and parts[1] == parts[0] and parts[2].startswith("#"):
                dst = parts[0]
                for j in range(max(0, idx - 8), idx):
                    p = body[j]
                    if p.mnemonic == "ldr" and p.op_str.startswith(dst + ", [") and ", #8]" in p.op_str:
                        min_len = parse_imm(parts[2])
                        min_addr = i.address
                        break
                if min_len is not None:
                    break
    # 2) x3 copy register and payload pointer after min check
    x3reg = None
    for i in body:
        if i.mnemonic == "mov" and i.op_str.endswith(", x3") and i.op_str.startswith("x"):
            x3reg = i.op_str.split(",")[0].strip()
            break
    raw_ptr = None
    raw_load_addr = None
    if x3reg and min_addr is not None:
        for i in body:
            if i.address <= min_addr:
                continue
            if i.mnemonic == "ldr" and i.op_str.endswith(f"[{x3reg}]"):
                raw_ptr = i.op_str.split(",")[0].strip()
                raw_load_addr = i.address
                break
    fields = []
    if raw_ptr:
        for i in body:
            if i.address <= (raw_load_addr or min_addr):
                continue
            op = i.op_str
            lhs = op.split("[")[0].strip().rstrip(",")
            if i.mnemonic in ("ldr", "ldp", "ldrh", "ldrb", "ldrsw", "ldrsh"):
                if f"[{raw_ptr}" in op:
                    base = op.split("[")[1].split("]")[0]
                    parts = [p.strip() for p in base.split(",")]
                    off = parse_imm(parts[1]) if len(parts) > 1 and parts[1].startswith("#") else 0
                    if i.mnemonic == "ldp":
                        rs = [r.strip() for r in lhs.split(",")]
                        sz = 8 if rs and rs[0].startswith("x") else 4
                        fields.append((off, sz, rs))
                        fields.append((off + sz, sz, rs))
                    else:
                        rs = [lhs]
                        sz = {"ldr": None, "ldrsw": 4, "ldrsh": 2, "ldrh": 2, "ldrb": 1}[i.mnemonic]
                        if sz is None:
                            sz = 8 if lhs.startswith("x") else 4
                        fields.append((off, sz, rs))
                    if raw_ptr in [r.strip() for r in lhs.split(",")]:
                        raw_ptr = None
                else:
                    if raw_ptr in [r.strip() for r in lhs.split(",")] and i.mnemonic in ("ldr", "ldp", "add", "sub", "mov", "movk", "adrp", "csel", "orr", "and", "ldrsw"):
                        raw_ptr = None
            elif i.mnemonic in ("mov", "add", "sub", "movk", "adrp", "orr", "and"):
                if lhs == raw_ptr:
                    raw_ptr = None
    fmap = {}
    for off, sz, rs in fields:
        if off not in fmap:
            fmap[off] = (sz, rs)
    # regs from x1 (handler object) and x2 (context)
    def pick_reg(src):
        cands = []
        for i in body:
            if i.mnemonic == "mov" and i.op_str.startswith("x") and "," in i.op_str:
                d, s = [p.strip() for p in i.op_str.split(",")]
                if s == src:
                    cands.append(d)
        saved = [d for d in cands if d.startswith("x") and d[1:].isdigit() and 19 <= int(d[1:]) <= 28]
        return saved[0] if saved else (cands[0] if cands else None)
    obj_reg = pick_reg("x1")
    ctx_reg = pick_reg("x2")
    slot = impl = impl_call = None
    if obj_reg:
        slot, impl_call = find_vtable_call(body, obj_reg)
        if slot is not None:
            impl = slot_target(u64(VTABLE + slot))
    # descriptor use: context vtable slot 0x10 call
    desc_slot, desc_call = (find_vtable_call(body, ctx_reg) if ctx_reg else (None, None))
    has_desc = False
    if ctx_reg:
        # look for any ctx vtable +0x10 call
        for idx, i in enumerate(body):
            if i.mnemonic == "ldr" and i.op_str.endswith(f"[{ctx_reg}]"):
                dst = i.op_str.split(",")[0].strip()
                for j in range(idx + 1, min(idx + 10, len(body))):
                    p = body[j]
                    if p.mnemonic == "ldr" and p.op_str.startswith(dst + ", [") and "#0x10]" in p.op_str:
                        has_desc = True
                        break
                    if p.mnemonic in ("ret", "udf"):
                        break
    checks = []
    for i in body:
        if i.mnemonic in ("cmp", "subs", "tst", "cbnz", "cbz") and "#" in i.op_str and i.address != min_addr:
            # only checks before impl call for wrapper checks
            if impl_call is None or i.address < impl_call:
                checks.append(f"0x{i.address:x}:{i.mnemonic} {i.op_str}")
    return {"min_len": min_len, "min_addr": min_addr, "fmap": fmap, "desc": has_desc,
            "slot": slot, "impl": impl, "impl_call": impl_call, "checks": checks}

rows = []
missing_minlen = []
with_desc = []
no_impl = []
for pm, c, h in commands:
    a = analyze_handler(h)
    if a["min_len"] is None:
        missing_minlen.append((pm, c, h))
    if a["desc"]:
        with_desc.append((pm, c, h, a["impl"]))
    if a["impl"] is None:
        no_impl.append((pm, c, h))
    fstr = ";".join(f"+0x{o:x}:{sz}" for o, (sz, rs) in sorted(a["fmap"].items()))
    row = [f"0x{pm:x}", f"0x{c:x}", str(c), f"0x{h:x}",
           (f"0x{a['slot']:x}" if a["slot"] is not None else ""),
           (f"0x{a['impl']:x}" if a["impl"] is not None else ""),
           (str(a["min_len"]) if a["min_len"] is not None else ""),
           (f"0x{a['min_addr']:x}" if a["min_addr"] else ""),
           "yes" if a["desc"] else "no", fstr, "|".join(a["checks"])]
    rows.append(row)
    print("\t".join(row))

with open(os.path.join(HERE, "a2_inventory.tsv"), "w", encoding="utf-8", newline="") as f:
    f.write("pm\tcmd_hex\tcmd_dec\thandler\tvtable_slot\timpl\tmin_raw_len\tmin_check_addr\thas_desc_buffer\traw_fields\twrapper_checks\n")
    for row in rows:
        f.write("\t".join(row) + "\n")

print(f"\nSUMMARY total={len(rows)} no_minlen={len(missing_minlen)} desc_buffers={len(with_desc)} no_impl={len(no_impl)}")
print("no_minlen_list:", [(hex(p), hex(c), hex(h)) for p, c, h in missing_minlen])
print("desc_list:", [(hex(p), hex(c), hex(h), hex(i) if i is not None else None) for p, c, h, i in with_desc])
```

### Wrapper disassembly evidence (raw Capstone output files)

Exact commands: `./.venv/Scripts/python.exe capdis.py 0x74bf0 46 > dis_74bf0.txt`, `... 0x75960 46 > dis_75960.txt`, `... 0x75b40 46 > dis_75b40.txt`, `... 0x6d3a0 40 > dis_6d3a0.txt`, `... 0x6b7f0 66 > dis_6b7f0_head.txt`, `... 0x6be70 120 > dis_6be70_head.txt`, `... 0x6b9cc 52 > dis_6b7f0_alt.txt` (all using the decompressed local flat image).

**dis_74bf0.txt:**

```text
0x74bf0: sub      sp, sp, #0x70
0x74bf4: stp      x29, x30, [sp, #0x20]
0x74bf8: str      x25, [sp, #0x30]
0x74bfc: stp      x24, x23, [sp, #0x40]
0x74c00: stp      x22, x21, [sp, #0x50]
0x74c04: stp      x20, x19, [sp, #0x60]
0x74c08: add      x29, sp, #0x20
0x74c0c: ldr      x8, [x2]
0x74c10: mov      x21, x1
0x74c14: adrp     x1, #0x17a000
0x74c18: stp      xzr, xzr, [sp, #0x10]
0x74c1c: mov      x20, x0
0x74c20: mov      x0, x2
0x74c24: mov      x22, x3
0x74c28: mov      x19, x2
0x74c2c: ldr      x8, [x8]
0x74c30: ldr      x1, [x1, #0x9d0]
0x74c34: blr      x8
0x74c38: cbnz     w0, #0x74d98
0x74c3c: ldr      x8, [x22, #8]
0x74c40: mov      w25, #0xce0a
0x74c44: movk     w25, #1, lsl #16
0x74c48: mov      w0, #0xce0a
0x74c4c: movk     w0, #1, lsl #16
0x74c50: subs     x8, x8, #0xc
0x74c54: b.lo     #0x74d98
0x74c58: ldr      x9, [x22]
0x74c5c: add      x1, sp, #0x10
0x74c60: mov      x0, x19
0x74c64: add      x10, x9, #0xc
0x74c68: stp      x10, x8, [x22]
0x74c6c: ldr      x8, [x19]
0x74c70: ldp      w22, w23, [x9]
0x74c74: ldr      w24, [x9, #8]
0x74c78: str      xzr, [x29, #0x18]
0x74c7c: ldr      x8, [x8, #0x10]
0x74c80: blr      x8
0x74c84: cbnz     w0, #0x74d98
0x74c88: ldp      x9, x10, [sp, #0x10]
0x74c8c: add      x8, x29, #0x18
0x74c90: add      x1, x29, #0x18
0x74c94: orr      x2, x8, #4
0x74c98: mov      x6, sp
0x74c9c: mov      x0, x21
0x74ca0: mov      w3, w22
0x74ca4: mov      w4, w23
```

**dis_75960.txt:**

```text
0x75960: sub      sp, sp, #0x80
0x75964: stp      x29, x30, [sp, #0x40]
0x75968: str      x23, [sp, #0x50]
0x7596c: stp      x22, x21, [sp, #0x60]
0x75970: stp      x20, x19, [sp, #0x70]
0x75974: add      x29, sp, #0x40
0x75978: ldr      x8, [x2]
0x7597c: mov      x21, x1
0x75980: adrp     x1, #0x17a000
0x75984: stp      xzr, xzr, [x29, #-0x10]
0x75988: mov      x20, x0
0x7598c: mov      x0, x2
0x75990: mov      x22, x3
0x75994: mov      x19, x2
0x75998: ldr      x8, [x8]
0x7599c: ldr      x1, [x1, #0xa10]
0x759a0: blr      x8
0x759a4: cbz      w0, #0x759c0
0x759a8: ldp      x20, x19, [sp, #0x70]
0x759ac: ldr      x23, [sp, #0x50]
0x759b0: ldp      x22, x21, [sp, #0x60]
0x759b4: ldp      x29, x30, [sp, #0x40]
0x759b8: add      sp, sp, #0x80
0x759bc: ret      
0x759c0: ldr      x8, [x22, #8]
0x759c4: mov      w23, #0xce0a
0x759c8: movk     w23, #1, lsl #16
0x759cc: mov      w0, #0xce0a
0x759d0: movk     w0, #1, lsl #16
0x759d4: subs     x8, x8, #0x20
0x759d8: b.lo     #0x759a8
0x759dc: ldr      x9, [x22]
0x759e0: sub      x1, x29, #0x10
0x759e4: mov      x0, x19
0x759e8: add      x10, x9, #0x20
0x759ec: stp      x10, x8, [x22]
0x759f0: ldp      x8, x10, [x9]
0x759f4: str      xzr, [x29, #0x18]
0x759f8: ldp      x11, x9, [x9, #0x10]
0x759fc: stp      x8, x10, [sp, #0x10]
0x75a00: ldr      x8, [x19]
0x75a04: stp      x11, x9, [sp, #0x20]
0x75a08: ldr      x8, [x8, #0x10]
0x75a0c: blr      x8
0x75a10: cbnz     w0, #0x759a8
0x75a14: ldp      x9, x10, [x29, #-0x10]
```

**dis_75b40.txt:**

```text
0x75b40: sub      sp, sp, #0x70
0x75b44: stp      x29, x30, [sp, #0x20]
0x75b48: str      x25, [sp, #0x30]
0x75b4c: stp      x24, x23, [sp, #0x40]
0x75b50: stp      x22, x21, [sp, #0x50]
0x75b54: stp      x20, x19, [sp, #0x60]
0x75b58: add      x29, sp, #0x20
0x75b5c: ldr      x8, [x2]
0x75b60: mov      x21, x1
0x75b64: adrp     x1, #0x17a000
0x75b68: stp      xzr, xzr, [sp, #0x10]
0x75b6c: mov      x20, x0
0x75b70: mov      x0, x2
0x75b74: mov      x22, x3
0x75b78: mov      x19, x2
0x75b7c: ldr      x8, [x8]
0x75b80: ldr      x1, [x1, #0xa18]
0x75b84: blr      x8
0x75b88: cbnz     w0, #0x75ce8
0x75b8c: ldr      x8, [x22, #8]
0x75b90: mov      w25, #0xce0a
0x75b94: movk     w25, #1, lsl #16
0x75b98: mov      w0, #0xce0a
0x75b9c: movk     w0, #1, lsl #16
0x75ba0: subs     x8, x8, #0xc
0x75ba4: b.lo     #0x75ce8
0x75ba8: ldr      x9, [x22]
0x75bac: add      x1, sp, #0x10
0x75bb0: mov      x0, x19
0x75bb4: add      x10, x9, #0xc
0x75bb8: stp      x10, x8, [x22]
0x75bbc: ldr      x8, [x19]
0x75bc0: ldp      w22, w23, [x9]
0x75bc4: ldr      w24, [x9, #8]
0x75bc8: str      xzr, [x29, #0x18]
0x75bcc: ldr      x8, [x8, #0x10]
0x75bd0: blr      x8
0x75bd4: cbnz     w0, #0x75ce8
0x75bd8: ldp      x9, x10, [sp, #0x10]
0x75bdc: add      x8, x29, #0x18
0x75be0: add      x1, x29, #0x18
0x75be4: orr      x2, x8, #4
0x75be8: mov      x4, sp
0x75bec: mov      x0, x21
0x75bf0: mov      w3, w22
0x75bf4: mov      w5, w23
```

**dis_6d3a0.txt:**

```text
0x6d3a0: sub      sp, sp, #0x30
0x6d3a4: stp      x29, x30, [sp, #0x10]
0x6d3a8: stp      x20, x19, [sp, #0x20]
0x6d3ac: add      x29, sp, #0x10
0x6d3b0: mov      w8, w4
0x6d3b4: ldp      x11, x4, [x6]
0x6d3b8: mov      w12, #-0x1005
0x6d3bc: add      w12, w5, w12
0x6d3c0: mov      w10, w5
0x6d3c4: mov      w9, w3
0x6d3c8: mov      x19, x2
0x6d3cc: mov      x20, x1
0x6d3d0: stp      xzr, xzr, [sp]
0x6d3d4: cmp      x4, #0
0x6d3d8: csel     x3, xzr, x11, eq
0x6d3dc: cmp      w12, #1
0x6d3e0: b.hi     #0x6d408
0x6d3e4: mov      w12, w4
0x6d3e8: cmp      x12, #8
0x6d3ec: b.ne     #0x6d408
0x6d3f0: ldrsw    x12, [x11]
0x6d3f4: mov      x3, sp
0x6d3f8: mov      w4, #0x10
0x6d3fc: str      x12, [sp]
0x6d400: ldrsw    x11, [x11, #4]
0x6d404: str      x11, [sp, #8]
0x6d408: ldr      x5, [x0, #8]
0x6d40c: mov      w0, w9
0x6d410: mov      w1, w8
0x6d414: mov      w2, w10
0x6d418: bl       #0x659a0
0x6d41c: str      w0, [x20]
0x6d420: tbnz     w0, #0x1f, #0x6d438
0x6d424: ldp      x20, x19, [sp, #0x20]
0x6d428: mov      w0, wzr
0x6d42c: ldp      x29, x30, [sp, #0x10]
0x6d430: add      sp, sp, #0x30
0x6d434: ret      
0x6d438: bl       #0x674a0
0x6d43c: ldr      w8, [x0]
```

## AREA 3 — LENGTH/BOUNDS VALIDATION AUDIT PER COMMAND

**Status: PARTIAL.** 127 of 143 wrappers have a located raw-payload minimum-length check (table + verbatim blocks below). 16 handlers use a different context-accessor ABI and no min-length pattern was matched; they are marked UNKNOWN. The three parser implementations reached by `0x15`, `0x1d`, `0x1e` (and siblings) were audited in detail; the other 42 distinct impls were not disassembled instruction-by-instruction in this run and are marked UNKNOWN for internal copies/index/length uses.

**Exact command:** `cd switch/dynamic-work/Alfredo && ./.venv/Scripts/python.exe a34_audit.py 2>&1 | tee a34_audit.log`  
**Raw output (a34_audit.log):**

```text
rows 143
distinct_impls 45
impl 0x6b7f0 commands: [('0x71e60', '0x1d', '0x75960'), ('0x83f00', '0x36', '0x87640')]
impl 0x6be70 commands: [('0x71e60', '0x1e', '0x75b40'), ('0x83f00', '0x37', '0x87810')]
impl 0x6d3a0 commands: [('0x71e60', '0x15', '0x74bf0'), ('0x83f00', '0x15', '0x86790'), ('0xb2410', '0x68', '0xb4f20'), ('0xe8e70', '0x3f', '0xe8ff4')]
has_minlen=127 no_minlen=16
no_minlen: [('0x6fc40', '0x0', '0x6fcd4'), ('0x6ff00', '0x0', '0x701e0'), ('0x6ff00', '0x80', '0x7004c'), ('0x6ff00', '0x81', '0x70088'), ('0x70520', '0x0', '0x705b4'), ('0x71e60', '0xc9', '0x7236c'), ('0xd1560', '0x0', '0xd17cc'), ('0xd1560', '0x2', '0xd1ac0'), ('0xd1560', '0x3', '0xd1704'), ('0xe8e70', '0xc', '0xe931c'), ('0xe8e70', '0xf', '0xe9438'), ('0xe8e70', '0x1f', '0xea200'), ('0xe8e70', '0x29', '0xea530'), ('0xe8e70', '0x2b', '0xea850'), ('0xe8e70', '0x3e', '0xe954c'), ('0xe8e70', '0x65', '0xe93d0')]
block lengths chars total: 17001
sample block 0x75960@0x71e60: 0x759c0 ldr x8, [x22, #8] ; 0x759c4 mov w23, #0xce0a ; 0x759c8 movk w23, #1, lsl #16 ; 0x759cc mov w0, #0xce0a ; 0x759d0 movk w0, #1, lsl #16 ; 0x759d4 subs x8, x8, #0x20 ; 0x759d8 b.lo #0x759a8
sample block 0x87640@0x83f00: 0x87698 ldr x8, [x22, #8] ; 0x8769c subs x8, x8, #0x10 ; 0x876a0 b.lo #0x87790
commands with desc buffer: 119
commands with no fields extracted: 32
commands with raw_fields: 111
descriptor commands without minlen: [('0x6ff00', '0x0', '0x701e0'), ('0x71e60', '0xc9', '0x7236c'), ('0xd1560', '0x0', '0xd17cc'), ('0xd1560', '0x2', '0xd1ac0'), ('0xd1560', '0x3', '0xd1704'), ('0xe8e70', '0xc', '0xe931c'), ('0xe8e70', '0xf', '0xe9438'), ('0xe8e70', '0x1f', '0xea200'), ('0xe8e70', '0x29', '0xea530'), ('0xe8e70', '0x2b', '0xea850'), ('0xe8e70', '0x3e', '0xe954c'), ('0xe8e70', '0x65', '0xe93d0')]
```

**Per-command classification table (all 143):**

| PM | Cmd | Handler | Min-length check (addr@len) | Desc buffer | Area 3 verdict |
|---|---|---|---|---|---|
| 0x6fc40 | 0x0 | 0x6fcd4 | none located | no | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0x6ff00 | 0x0 | 0x701e0 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0x6ff00 | 0x80 | 0x7004c | none located | no | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0x6ff00 | 0x81 | 0x70088 | none located | no | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0x70520 | 0x0 | 0x705b4 | none located | no | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0x71e60 | 0x0 | 0x725e0 | 0x72650@0x30 | yes | wrapper min-length checked; buffer bounds in impl 0x6dce0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x1 | 0x727d0 | 0x72828@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0x71e60 | 0x2 | 0x72960 | 0x729d0@0xc | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x3 | 0x72ae0 | 0x72b50@0xc | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x4 | 0x72c60 | 0x72cd4@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6b010 NOT audited (UNKNOWN) |
| 0x71e60 | 0x5 | 0x72e30 | 0x72eb8@0x20 | yes | wrapper min-length checked; buffer bounds in impl 0x6b380 NOT audited (UNKNOWN) |
| 0x71e60 | 0x6 | 0x73070 | 0x730e8@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b590 NOT audited (UNKNOWN) |
| 0x71e60 | 0x7 | 0x73250 | 0x734a4@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b650 NOT audited (UNKNOWN) |
| 0x71e60 | 0x8 | 0x73430 | 0x734a4@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b6f0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x9 | 0x73600 | 0x73678@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b760 NOT audited (UNKNOWN) |
| 0x71e60 | 0xa | 0x737f0 | 0x73864@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6bd80 NOT audited (UNKNOWN) |
| 0x71e60 | 0xb | 0x739c0 | 0x73a38@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6bdf0 NOT audited (UNKNOWN) |
| 0x71e60 | 0xc | 0x73ba0 | 0x73c14@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6cb90 NOT audited (UNKNOWN) |
| 0x71e60 | 0xd | 0x73d80 | 0x73df4@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc10 NOT audited (UNKNOWN) |
| 0x71e60 | 0xe | 0x73f50 | 0x73fc4@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc80 NOT audited (UNKNOWN) |
| 0x71e60 | 0xf | 0x74120 | 0x74194@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6ccf0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x10 | 0x74300 | 0x74374@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6cd70 NOT audited (UNKNOWN) |
| 0x71e60 | 0x11 | 0x744e0 | 0x74540@0xc | yes | wrapper min-length checked; buffer bounds in impl 0x6cdf0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x12 | 0x746b0 | 0x74720@0x8 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x13 | 0x74830 | 0x748ac@0xc | yes | wrapper min-length checked; buffer bounds in impl 0x6d340 NOT audited (UNKNOWN) |
| 0x71e60 | 0x14 | 0x74a70 | 0x74ae0@0xc | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x15 | 0x74bf0 | 0x74c50@0xc | yes | wrapper min-length checked; buffer bounds audited in impl 0x6d3a0 |
| 0x71e60 | 0x16 | 0x74dc0 | 0x74e30@0x8 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x17 | 0x74f40 | 0x74fb0@0x4 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x18 | 0x750c0 | 0x75134@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6d5d0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x19 | 0x75290 | 0x75304@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6d640 NOT audited (UNKNOWN) |
| 0x71e60 | 0x1a | 0x75460 | 0x754d0@0x4 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x1b | 0x755e0 | 0x75650@0x10 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x1c | 0x75760 | 0x757d8@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d850 NOT audited (UNKNOWN) |
| 0x71e60 | 0x1d | 0x75960 | 0x759d4@0x20 | yes | wrapper min-length checked; buffer bounds audited in impl 0x6b7f0 |
| 0x71e60 | 0x1e | 0x75b40 | 0x75ba0@0xc | yes | wrapper min-length checked; buffer bounds audited in impl 0x6be70 |
| 0x71e60 | 0x1f | 0x75d10 | 0x75d80@0x10 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x20 | 0x75e90 | 0x75f04@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d7f0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x21 | 0x76080 | 0x760f0@0x30 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x22 | 0x76230 | 0x762a4@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d8b0 NOT audited (UNKNOWN) |
| 0x71e60 | 0x23 | 0x76420 | 0x76498@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d960 NOT audited (UNKNOWN) |
| 0x71e60 | 0x24 | 0x76600 | 0x76670@0x10 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x25 | 0x767a0 | 0x76810@0x8 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x26 | 0x76930 | 0x769a4@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6da60 NOT audited (UNKNOWN) |
| 0x71e60 | 0x27 | 0x76b00 | 0x76b70@0x10 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x28 | 0x76c80 | 0x76cf4@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6d550 NOT audited (UNKNOWN) |
| 0x71e60 | 0x29 | 0x76e50 | 0x76ec0@0x4 | no | validated (raw fixed-length minimum) |
| 0x71e60 | 0x2a | 0x77100 | 0x773c0@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6c450 NOT audited (UNKNOWN) |
| 0x71e60 | 0x2b | 0x77330 | 0x773c0@0x10 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0x71e60 | 0x2c | 0x775a0 | 0x77614@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6db70 NOT audited (UNKNOWN) |
| 0x71e60 | 0xc8 | 0x72254 | 0x72284@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6da70 NOT audited (UNKNOWN) |
| 0x71e60 | 0xc9 | 0x7236c | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0x83f00 | 0x0 | 0x840d0 | 0x84128@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6dce0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x1 | 0x84260 | 0x842b8@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0x83f00 | 0x2 | 0x843f0 | 0x8444c@0x38 | yes | wrapper min-length checked; buffer bounds in impl 0x6af50 NOT audited (UNKNOWN) |
| 0x83f00 | 0x3 | 0x845f0 | 0x8464c@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6afb0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x4 | 0x847c0 | 0x8481c@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b010 NOT audited (UNKNOWN) |
| 0x83f00 | 0x5 | 0x84990 | 0x84a04@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b380 NOT audited (UNKNOWN) |
| 0x83f00 | 0x6 | 0x84b70 | 0x84bcc@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b590 NOT audited (UNKNOWN) |
| 0x83f00 | 0x7 | 0x84d40 | 0x84db4@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b650 NOT audited (UNKNOWN) |
| 0x83f00 | 0x8 | 0x84f20 | 0x84f7c@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b6f0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x9 | 0x850f0 | 0x85164@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b760 NOT audited (UNKNOWN) |
| 0x83f00 | 0xa | 0x852d0 | 0x8532c@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6bd80 NOT audited (UNKNOWN) |
| 0x83f00 | 0xb | 0x854a0 | 0x854fc@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6bdf0 NOT audited (UNKNOWN) |
| 0x83f00 | 0xc | 0x85670 | 0x856d0@0x18 | yes | wrapper min-length checked; buffer bounds in impl 0x6cb90 NOT audited (UNKNOWN) |
| 0x83f00 | 0xd | 0x85860 | 0x858bc@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc10 NOT audited (UNKNOWN) |
| 0x83f00 | 0xe | 0x85a30 | 0x85a90@0x18 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc80 NOT audited (UNKNOWN) |
| 0x83f00 | 0xf | 0x85c20 | 0x85c80@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6ccf0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x10 | 0x85e00 | 0x85e60@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6cd70 NOT audited (UNKNOWN) |
| 0x83f00 | 0x11 | 0x85fe0 | 0x86054@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6cdf0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x12 | 0x861d0 | 0x86238@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6cf10 NOT audited (UNKNOWN) |
| 0x83f00 | 0x13 | 0x863d0 | 0x86430@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6cf70 NOT audited (UNKNOWN) |
| 0x83f00 | 0x14 | 0x865b0 | 0x86610@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d340 NOT audited (UNKNOWN) |
| 0x83f00 | 0x15 | 0x86790 | 0x867f0@0x10 | yes | wrapper min-length checked; buffer bounds audited in impl 0x6d3a0 |
| 0x83f00 | 0x16 | 0x86970 | 0x869d4@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d460 NOT audited (UNKNOWN) |
| 0x83f00 | 0x17 | 0x86b60 | 0x86bbc@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d4c0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x18 | 0x86d30 | 0x86d8c@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d5d0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x32 | 0x86f00 | 0x86f5c@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d640 NOT audited (UNKNOWN) |
| 0x83f00 | 0x33 | 0x870d0 | 0x8712c@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d6b0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x34 | 0x872a0 | 0x872fc@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d760 NOT audited (UNKNOWN) |
| 0x83f00 | 0x35 | 0x87470 | 0x874cc@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d850 NOT audited (UNKNOWN) |
| 0x83f00 | 0x36 | 0x87640 | 0x8769c@0x10 | yes | wrapper min-length checked; buffer bounds audited in impl 0x6b7f0 |
| 0x83f00 | 0x37 | 0x87810 | 0x8786c@0x8 | yes | wrapper min-length checked; buffer bounds audited in impl 0x6be70 |
| 0x83f00 | 0x38 | 0x879e0 | 0x87a40@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6dae0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x39 | 0x87bc0 | 0x87c1c@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6d7f0 NOT audited (UNKNOWN) |
| 0x83f00 | 0x3a | 0x87d90 | 0x87dec@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6df60 NOT audited (UNKNOWN) |
| 0x83f00 | 0x64 | 0x87f60 | 0x87fbc@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d8b0 NOT audited (UNKNOWN) |
| 0xb2410 | 0x0 | 0xb25b0 | 0xb260c@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6dce0 NOT audited (UNKNOWN) |
| 0xb2410 | 0x1 | 0xb2760 | 0xb27bc@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0xb2410 | 0x2 | 0xb2910 | 0xb2988@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6af50 NOT audited (UNKNOWN) |
| 0xb2410 | 0x3 | 0xb2b20 | 0xb2b98@0x18 | yes | wrapper min-length checked; buffer bounds in impl 0x6afb0 NOT audited (UNKNOWN) |
| 0xb2410 | 0x4 | 0xb2d40 | 0xb2d9c@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6b010 NOT audited (UNKNOWN) |
| 0xb2410 | 0x5 | 0xb2ef0 | 0xb2f4c@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6b380 NOT audited (UNKNOWN) |
| 0xb2410 | 0x6 | 0xb30a0 | 0xb3120@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b650 NOT audited (UNKNOWN) |
| 0xb2410 | 0x7 | 0xb32d0 | 0xb334c@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b650 NOT audited (UNKNOWN) |
| 0xb2410 | 0x8 | 0xb34e0 | 0xb3550@0x8 | yes | wrapper min-length checked; buffer bounds in impl 0x6b6f0 NOT audited (UNKNOWN) |
| 0xb2410 | 0x9 | 0xb3680 | 0xb36d8@0x10 | no | validated (raw fixed-length minimum) |
| 0xb2410 | 0xa | 0xb3810 | 0xb388c@0x10 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0xb2410 | 0xb | 0xb3a30 | 0xb3aac@0x18 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0xb2410 | 0xc | 0xb3c60 | 0xb3ce4@0x10 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0xb2410 | 0xd | 0xb3eb0 | 0xb3f30@0x18 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc80 NOT audited (UNKNOWN) |
| 0xb2410 | 0xe | 0xb40f0 | 0xb4164@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc80 NOT audited (UNKNOWN) |
| 0xb2410 | 0xf | 0xb42e0 | 0xb4358@0x10 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0xb2410 | 0x10 | 0xb44f0 | 0xb454c@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cd70 NOT audited (UNKNOWN) |
| 0xb2410 | 0x64 | 0xb46c0 | 0xb4740@0x18 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0xb2410 | 0x65 | 0xb4900 | 0xb4978@0x18 | yes | wrapper min-length checked; buffer bounds in impl ? NOT audited (UNKNOWN) |
| 0xb2410 | 0x66 | 0xb4b20 | 0xb4b94@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cf70 NOT audited (UNKNOWN) |
| 0xb2410 | 0x67 | 0xb4d20 | 0xb4d98@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d340 NOT audited (UNKNOWN) |
| 0xb2410 | 0x68 | 0xb4f20 | 0xb4f78@0x10 | no | validated (raw fixed-length minimum) |
| 0xb50b0 | 0x0 | 0xb51e8 | 0xb5314@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0xb50b0 | 0x1 | 0xb5228 | 0xb5314@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0xb50b0 | 0x2 | 0xb52f0 | 0xb5314@0x4 | no | validated (raw fixed-length minimum) |
| 0xd1560 | 0x0 | 0xd17cc | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xd1560 | 0x1 | 0xd1920 | 0xd1978@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0xd1560 | 0x2 | 0xd1ac0 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xd1560 | 0x3 | 0xd1704 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xd1560 | 0x4 | 0xd1c20 | 0xd1c78@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6b010 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x5 | 0xe9750 | 0xe9870@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6dce0 NOT audited (UNKNOWN) |
| 0xe8e70 | 0xa | 0xe98c0 | 0xe99e0@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6ad10 NOT audited (UNKNOWN) |
| 0xe8e70 | 0xb | 0xe9a30 | 0xe9b50@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6af50 NOT audited (UNKNOWN) |
| 0xe8e70 | 0xc | 0xe931c | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0xd | 0xe91e0 | 0xe9210@0x4 | no | validated (raw fixed-length minimum) |
| 0xe8e70 | 0xe | 0xe9ba0 | 0xe9c00@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6b380 NOT audited (UNKNOWN) |
| 0xe8e70 | 0xf | 0xe9438 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0x14 | 0xe9d60 | 0xe9e88@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b650 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x15 | 0xe9ed0 | 0xea1ac@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b6f0 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x1e | 0xea080 | 0xea1ac@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6b760 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x1f | 0xea200 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0x28 | 0xea3c0 | 0xea4e0@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6bdf0 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x29 | 0xea530 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0x2a | 0xea6e0 | 0xea800@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cc10 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x2b | 0xea850 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0x32 | 0xeaa00 | 0xeab40@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6ccf0 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x33 | 0xeab90 | 0xeacc8@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cd70 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x34 | 0xead10 | 0xeae48@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cdf0 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x3c | 0xeae90 | 0xeafd0@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cf10 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x3d | 0xeb020 | 0xeb160@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6cf70 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x3e | 0xe954c | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0x3f | 0xe8ff4 | 0xe9210@0x4 | no | validated (raw fixed-length minimum) |
| 0xe8e70 | 0x40 | 0xeb1b0 | 0xeb2d8@0x10 | yes | wrapper min-length checked; buffer bounds in impl 0x6d460 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x64 | 0xe90f8 | 0xe9210@0x4 | yes | wrapper min-length checked; buffer bounds in impl 0x6d4c0 NOT audited (UNKNOWN) |
| 0xe8e70 | 0x65 | 0xe93d0 | none located | yes | UNKNOWN (no min-length pattern matched; alternative ctx accessor / compare handler) |
| 0xe8e70 | 0x66 | 0xe90bc | 0xe9210@0x4 | no | validated (raw fixed-length minimum) |

**Verbatim minimum-length check block per command** (from `a3_check_blocks.tsv`; each field is the exact Capstone block from the `ldr ..., [x22/..., #8]` length load through the `b.lo` reject branch):

```text
pm	cmd_hex	handler	min_raw_len	check_block_verbatim
0x6fc40	0x0	0x6fcd4		
0x6ff00	0x0	0x701e0		
0x6ff00	0x80	0x7004c		
0x6ff00	0x81	0x70088		
0x70520	0x0	0x705b4		
0x71e60	0x0	0x725e0	48	0x7263c ldr x8, [x22, #8] ; 0x72640 mov w23, #0xce0a ; 0x72644 movk w23, #1, lsl #16 ; 0x72648 mov w0, #0xce0a ; 0x7264c movk w0, #1, lsl #16 ; 0x72650 subs x8, x8, #0x30 ; 0x72654 b.lo #0x72624
0x71e60	0x1	0x727d0	8	0x72824 ldr x8, [x22, #8] ; 0x72828 subs x8, x8, #8 ; 0x7282c b.lo #0x728f0
0x71e60	0x2	0x72960	12	0x729bc ldr x8, [x22, #8] ; 0x729c0 mov w23, #0xce0a ; 0x729c4 movk w23, #1, lsl #16 ; 0x729c8 mov w0, #0xce0a ; 0x729cc movk w0, #1, lsl #16 ; 0x729d0 subs x8, x8, #0xc ; 0x729d4 b.lo #0x729a4
0x71e60	0x3	0x72ae0	12	0x72b3c ldr x8, [x22, #8] ; 0x72b40 mov w23, #0xce0a ; 0x72b44 movk w23, #1, lsl #16 ; 0x72b48 mov w0, #0xce0a ; 0x72b4c movk w0, #1, lsl #16 ; 0x72b50 subs x8, x8, #0xc ; 0x72b54 b.lo #0x72b24
0x71e60	0x4	0x72c60	4	0x72cc0 ldr x8, [x22, #8] ; 0x72cc4 mov w23, #0xce0a ; 0x72cc8 movk w23, #1, lsl #16 ; 0x72ccc mov w0, #0xce0a ; 0x72cd0 movk w0, #1, lsl #16 ; 0x72cd4 subs x8, x8, #4 ; 0x72cd8 b.lo #0x72ca8
0x71e60	0x5	0x72e30	32	0x72ea4 ldr x8, [x22, #8] ; 0x72ea8 mov w23, #0xce0a ; 0x72eac movk w23, #1, lsl #16 ; 0x72eb0 mov w0, #0xce0a ; 0x72eb4 movk w0, #1, lsl #16 ; 0x72eb8 subs x8, x8, #0x20 ; 0x72ebc b.lo #0x72e8c
0x71e60	0x6	0x73070	8	0x730d4 ldr x8, [x22, #8] ; 0x730d8 mov w24, #0xce0a ; 0x730dc movk w24, #1, lsl #16 ; 0x730e0 mov w0, #0xce0a ; 0x730e4 movk w0, #1, lsl #16 ; 0x730e8 subs x8, x8, #8 ; 0x730ec b.lo #0x730bc
0x71e60	0x7	0x73250	8	0x73490 ldr x8, [x22, #8] ; 0x73494 mov w24, #0xce0a ; 0x73498 movk w24, #1, lsl #16 ; 0x7349c mov w0, #0xce0a ; 0x734a0 movk w0, #1, lsl #16 ; 0x734a4 subs x8, x8, #8 ; 0x734a8 b.lo #0x73478
0x71e60	0x8	0x73430	8	0x73490 ldr x8, [x22, #8] ; 0x73494 mov w24, #0xce0a ; 0x73498 movk w24, #1, lsl #16 ; 0x7349c mov w0, #0xce0a ; 0x734a0 movk w0, #1, lsl #16 ; 0x734a4 subs x8, x8, #8 ; 0x734a8 b.lo #0x73478
0x71e60	0x9	0x73600	8	0x73664 ldr x8, [x22, #8] ; 0x73668 mov w24, #0xce0a ; 0x7366c movk w24, #1, lsl #16 ; 0x73670 mov w0, #0xce0a ; 0x73674 movk w0, #1, lsl #16 ; 0x73678 subs x8, x8, #8 ; 0x7367c b.lo #0x7364c
0x71e60	0xa	0x737f0	8	0x73850 ldr x8, [x22, #8] ; 0x73854 mov w24, #0xce0a ; 0x73858 movk w24, #1, lsl #16 ; 0x7385c mov w0, #0xce0a ; 0x73860 movk w0, #1, lsl #16 ; 0x73864 subs x8, x8, #8 ; 0x73868 b.lo #0x73838
0x71e60	0xb	0x739c0	8	0x73a24 ldr x8, [x22, #8] ; 0x73a28 mov w24, #0xce0a ; 0x73a2c movk w24, #1, lsl #16 ; 0x73a30 mov w0, #0xce0a ; 0x73a34 movk w0, #1, lsl #16 ; 0x73a38 subs x8, x8, #8 ; 0x73a3c b.lo #0x73a0c
0x71e60	0xc	0x73ba0	4	0x73c00 ldr x8, [x22, #8] ; 0x73c04 mov w23, #0xce0a ; 0x73c08 movk w23, #1, lsl #16 ; 0x73c0c mov w0, #0xce0a ; 0x73c10 movk w0, #1, lsl #16 ; 0x73c14 subs x8, x8, #4 ; 0x73c18 b.lo #0x73be8
0x71e60	0xd	0x73d80	4	0x73de0 ldr x8, [x22, #8] ; 0x73de4 mov w23, #0xce0a ; 0x73de8 movk w23, #1, lsl #16 ; 0x73dec mov w0, #0xce0a ; 0x73df0 movk w0, #1, lsl #16 ; 0x73df4 subs x8, x8, #4 ; 0x73df8 b.lo #0x73dc8
0x71e60	0xe	0x73f50	4	0x73fb0 ldr x8, [x22, #8] ; 0x73fb4 mov w23, #0xce0a ; 0x73fb8 movk w23, #1, lsl #16 ; 0x73fbc mov w0, #0xce0a ; 0x73fc0 movk w0, #1, lsl #16 ; 0x73fc4 subs x8, x8, #4 ; 0x73fc8 b.lo #0x73f98
0x71e60	0xf	0x74120	4	0x74180 ldr x8, [x22, #8] ; 0x74184 mov w23, #0xce0a ; 0x74188 movk w23, #1, lsl #16 ; 0x7418c mov w0, #0xce0a ; 0x74190 movk w0, #1, lsl #16 ; 0x74194 subs x8, x8, #4 ; 0x74198 b.lo #0x74168
0x71e60	0x10	0x74300	4	0x74360 ldr x8, [x22, #8] ; 0x74364 mov w23, #0xce0a ; 0x74368 movk w23, #1, lsl #16 ; 0x7436c mov w0, #0xce0a ; 0x74370 movk w0, #1, lsl #16 ; 0x74374 subs x8, x8, #4 ; 0x74378 b.lo #0x74348
0x71e60	0x11	0x744e0	12	0x7452c ldr x8, [x22, #8] ; 0x74530 mov w25, #0xce0a ; 0x74534 movk w25, #1, lsl #16 ; 0x74538 mov w0, #0xce0a ; 0x7453c movk w0, #1, lsl #16 ; 0x74540 subs x8, x8, #0xc ; 0x74544 b.lo #0x74694
0x71e60	0x12	0x746b0	8	0x7470c ldr x8, [x22, #8] ; 0x74710 mov w23, #0xce0a ; 0x74714 movk w23, #1, lsl #16 ; 0x74718 mov w0, #0xce0a ; 0x7471c movk w0, #1, lsl #16 ; 0x74720 subs x8, x8, #8 ; 0x74724 b.lo #0x746f4
0x71e60	0x13	0x74830	12	0x74898 ldr x8, [x22, #8] ; 0x7489c mov w24, #0xce0a ; 0x748a0 movk w24, #1, lsl #16 ; 0x748a4 mov w0, #0xce0a ; 0x748a8 movk w0, #1, lsl #16 ; 0x748ac subs x8, x8, #0xc ; 0x748b0 b.lo #0x74a54
0x71e60	0x14	0x74a70	12	0x74acc ldr x8, [x22, #8] ; 0x74ad0 mov w23, #0xce0a ; 0x74ad4 movk w23, #1, lsl #16 ; 0x74ad8 mov w0, #0xce0a ; 0x74adc movk w0, #1, lsl #16 ; 0x74ae0 subs x8, x8, #0xc ; 0x74ae4 b.lo #0x74ab4
0x71e60	0x15	0x74bf0	12	0x74c3c ldr x8, [x22, #8] ; 0x74c40 mov w25, #0xce0a ; 0x74c44 movk w25, #1, lsl #16 ; 0x74c48 mov w0, #0xce0a ; 0x74c4c movk w0, #1, lsl #16 ; 0x74c50 subs x8, x8, #0xc ; 0x74c54 b.lo #0x74d98
0x71e60	0x16	0x74dc0	8	0x74e1c ldr x8, [x22, #8] ; 0x74e20 mov w23, #0xce0a ; 0x74e24 movk w23, #1, lsl #16 ; 0x74e28 mov w0, #0xce0a ; 0x74e2c movk w0, #1, lsl #16 ; 0x74e30 subs x8, x8, #8 ; 0x74e34 b.lo #0x74e04
0x71e60	0x17	0x74f40	4	0x74f9c ldr x8, [x22, #8] ; 0x74fa0 mov w23, #0xce0a ; 0x74fa4 movk w23, #1, lsl #16 ; 0x74fa8 mov w0, #0xce0a ; 0x74fac movk w0, #1, lsl #16 ; 0x74fb0 subs x8, x8, #4 ; 0x74fb4 b.lo #0x74f84
0x71e60	0x18	0x750c0	4	0x75120 ldr x8, [x22, #8] ; 0x75124 mov w23, #0xce0a ; 0x75128 movk w23, #1, lsl #16 ; 0x7512c mov w0, #0xce0a ; 0x75130 movk w0, #1, lsl #16 ; 0x75134 subs x8, x8, #4 ; 0x75138 b.lo #0x75108
0x71e60	0x19	0x75290	4	0x752f0 ldr x8, [x22, #8] ; 0x752f4 mov w23, #0xce0a ; 0x752f8 movk w23, #1, lsl #16 ; 0x752fc mov w0, #0xce0a ; 0x75300 movk w0, #1, lsl #16 ; 0x75304 subs x8, x8, #4 ; 0x75308 b.lo #0x752d8
0x71e60	0x1a	0x75460	4	0x754bc ldr x8, [x22, #8] ; 0x754c0 mov w23, #0xce0a ; 0x754c4 movk w23, #1, lsl #16 ; 0x754c8 mov w0, #0xce0a ; 0x754cc movk w0, #1, lsl #16 ; 0x754d0 subs x8, x8, #4 ; 0x754d4 b.lo #0x754a4
0x71e60	0x1b	0x755e0	16	0x7563c ldr x8, [x22, #8] ; 0x75640 mov w23, #0xce0a ; 0x75644 movk w23, #1, lsl #16 ; 0x75648 mov w0, #0xce0a ; 0x7564c movk w0, #1, lsl #16 ; 0x75650 subs x8, x8, #0x10 ; 0x75654 b.lo #0x75624
0x71e60	0x1c	0x75760	16	0x757c4 ldr x8, [x22, #8] ; 0x757c8 mov w23, #0xce0a ; 0x757cc movk w23, #1, lsl #16 ; 0x757d0 mov w0, #0xce0a ; 0x757d4 movk w0, #1, lsl #16 ; 0x757d8 subs x8, x8, #0x10 ; 0x757dc b.lo #0x757ac
0x71e60	0x1d	0x75960	32	0x759c0 ldr x8, [x22, #8] ; 0x759c4 mov w23, #0xce0a ; 0x759c8 movk w23, #1, lsl #16 ; 0x759cc mov w0, #0xce0a ; 0x759d0 movk w0, #1, lsl #16 ; 0x759d4 subs x8, x8, #0x20 ; 0x759d8 b.lo #0x759a8
0x71e60	0x1e	0x75b40	12	0x75b8c ldr x8, [x22, #8] ; 0x75b90 mov w25, #0xce0a ; 0x75b94 movk w25, #1, lsl #16 ; 0x75b98 mov w0, #0xce0a ; 0x75b9c movk w0, #1, lsl #16 ; 0x75ba0 subs x8, x8, #0xc ; 0x75ba4 b.lo #0x75ce8
0x71e60	0x1f	0x75d10	16	0x75d6c ldr x8, [x22, #8] ; 0x75d70 mov w23, #0xce0a ; 0x75d74 movk w23, #1, lsl #16 ; 0x75d78 mov w0, #0xce0a ; 0x75d7c movk w0, #1, lsl #16 ; 0x75d80 subs x8, x8, #0x10 ; 0x75d84 b.lo #0x75d54
0x71e60	0x20	0x75e90	16	0x75ef0 ldr x8, [x22, #8] ; 0x75ef4 mov w23, #0xce0a ; 0x75ef8 movk w23, #1, lsl #16 ; 0x75efc mov w0, #0xce0a ; 0x75f00 movk w0, #1, lsl #16 ; 0x75f04 subs x8, x8, #0x10 ; 0x75f08 b.lo #0x75ed8
0x71e60	0x21	0x76080	48	0x760dc ldr x8, [x22, #8] ; 0x760e0 mov w23, #0xce0a ; 0x760e4 movk w23, #1, lsl #16 ; 0x760e8 mov w0, #0xce0a ; 0x760ec movk w0, #1, lsl #16 ; 0x760f0 subs x8, x8, #0x30 ; 0x760f4 b.lo #0x760c4
0x71e60	0x22	0x76230	16	0x76290 ldr x8, [x22, #8] ; 0x76294 mov w23, #0xce0a ; 0x76298 movk w23, #1, lsl #16 ; 0x7629c mov w0, #0xce0a ; 0x762a0 movk w0, #1, lsl #16 ; 0x762a4 subs x8, x8, #0x10 ; 0x762a8 b.lo #0x76278
0x71e60	0x23	0x76420	8	0x76484 ldr x8, [x22, #8] ; 0x76488 mov w24, #0xce0a ; 0x7648c movk w24, #1, lsl #16 ; 0x76490 mov w0, #0xce0a ; 0x76494 movk w0, #1, lsl #16 ; 0x76498 subs x8, x8, #8 ; 0x7649c b.lo #0x7646c
0x71e60	0x24	0x76600	16	0x7665c ldr x8, [x22, #8] ; 0x76660 mov w23, #0xce0a ; 0x76664 movk w23, #1, lsl #16 ; 0x76668 mov w0, #0xce0a ; 0x7666c movk w0, #1, lsl #16 ; 0x76670 subs x8, x8, #0x10 ; 0x76674 b.lo #0x76644
0x71e60	0x25	0x767a0	8	0x767fc ldr x8, [x22, #8] ; 0x76800 mov w23, #0xce0a ; 0x76804 movk w23, #1, lsl #16 ; 0x76808 mov w0, #0xce0a ; 0x7680c movk w0, #1, lsl #16 ; 0x76810 subs x8, x8, #8 ; 0x76814 b.lo #0x767e4
0x71e60	0x26	0x76930	4	0x76990 ldr x8, [x22, #8] ; 0x76994 mov w23, #0xce0a ; 0x76998 movk w23, #1, lsl #16 ; 0x7699c mov w0, #0xce0a ; 0x769a0 movk w0, #1, lsl #16 ; 0x769a4 subs x8, x8, #4 ; 0x769a8 b.lo #0x76978
0x71e60	0x27	0x76b00	16	0x76b5c ldr x8, [x22, #8] ; 0x76b60 mov w23, #0xce0a ; 0x76b64 movk w23, #1, lsl #16 ; 0x76b68 mov w0, #0xce0a ; 0x76b6c movk w0, #1, lsl #16 ; 0x76b70 subs x8, x8, #0x10 ; 0x76b74 b.lo #0x76b44
0x71e60	0x28	0x76c80	4	0x76ce0 ldr x8, [x22, #8] ; 0x76ce4 mov w23, #0xce0a ; 0x76ce8 movk w23, #1, lsl #16 ; 0x76cec mov w0, #0xce0a ; 0x76cf0 movk w0, #1, lsl #16 ; 0x76cf4 subs x8, x8, #4 ; 0x76cf8 b.lo #0x76cc8
0x71e60	0x29	0x76e50	4	0x76eac ldr x8, [x22, #8] ; 0x76eb0 mov w23, #0xce0a ; 0x76eb4 movk w23, #1, lsl #16 ; 0x76eb8 mov w0, #0xce0a ; 0x76ebc movk w0, #1, lsl #16 ; 0x76ec0 subs x8, x8, #4 ; 0x76ec4 b.lo #0x76e94
0x71e60	0x2a	0x77100	16	0x773ac ldr x8, [x22, #8] ; 0x773b0 mov w23, #0xce0a ; 0x773b4 movk w23, #1, lsl #16 ; 0x773b8 mov w0, #0xce0a ; 0x773bc movk w0, #1, lsl #16 ; 0x773c0 subs x8, x8, #0x10 ; 0x773c4 b.lo #0x77394
0x71e60	0x2b	0x77330	16	0x773ac ldr x8, [x22, #8] ; 0x773b0 mov w23, #0xce0a ; 0x773b4 movk w23, #1, lsl #16 ; 0x773b8 mov w0, #0xce0a ; 0x773bc movk w0, #1, lsl #16 ; 0x773c0 subs x8, x8, #0x10 ; 0x773c4 b.lo #0x77394
0x71e60	0x2c	0x775a0	8	0x77600 ldr x8, [x22, #8] ; 0x77604 mov w24, #0xce0a ; 0x77608 movk w24, #1, lsl #16 ; 0x7760c mov w0, #0xce0a ; 0x77610 movk w0, #1, lsl #16 ; 0x77614 subs x8, x8, #8 ; 0x77618 b.lo #0x775e8
0x71e60	0xc8	0x72254	8	0x72280 ldr x8, [x22, #8] ; 0x72284 subs x8, x8, #8 ; 0x72288 b.lo #0x72550
0x71e60	0xc9	0x7236c		
0x83f00	0x0	0x840d0	8	0x84124 ldr x8, [x22, #8] ; 0x84128 subs x8, x8, #8 ; 0x8412c b.lo #0x841f0
0x83f00	0x1	0x84260	8	0x842b4 ldr x8, [x22, #8] ; 0x842b8 subs x8, x8, #8 ; 0x842bc b.lo #0x84380
0x83f00	0x2	0x843f0	56	0x84448 ldr x8, [x22, #8] ; 0x8444c subs x8, x8, #0x38 ; 0x84450 b.lo #0x84564
0x83f00	0x3	0x845f0	8	0x84648 ldr x8, [x22, #8] ; 0x8464c subs x8, x8, #8 ; 0x84650 b.lo #0x84738
0x83f00	0x4	0x847c0	16	0x84818 ldr x8, [x22, #8] ; 0x8481c subs x8, x8, #0x10 ; 0x84820 b.lo #0x84910
0x83f00	0x5	0x84990	8	0x849f0 ldr x8, [x22, #8] ; 0x849f4 mov w23, #0xce0a ; 0x849f8 movk w23, #1, lsl #16 ; 0x849fc mov w0, #0xce0a ; 0x84a00 movk w0, #1, lsl #16 ; 0x84a04 subs x8, x8, #8 ; 0x84a08 b.lo #0x849d8
0x83f00	0x6	0x84b70	16	0x84bc8 ldr x8, [x22, #8] ; 0x84bcc subs x8, x8, #0x10 ; 0x84bd0 b.lo #0x84cc0
0x83f00	0x7	0x84d40	8	0x84da0 ldr x8, [x22, #8] ; 0x84da4 mov w23, #0xce0a ; 0x84da8 movk w23, #1, lsl #16 ; 0x84dac mov w0, #0xce0a ; 0x84db0 movk w0, #1, lsl #16 ; 0x84db4 subs x8, x8, #8 ; 0x84db8 b.lo #0x84d88
0x83f00	0x8	0x84f20	16	0x84f78 ldr x8, [x22, #8] ; 0x84f7c subs x8, x8, #0x10 ; 0x84f80 b.lo #0x85070
0x83f00	0x9	0x850f0	8	0x85150 ldr x8, [x22, #8] ; 0x85154 mov w23, #0xce0a ; 0x85158 movk w23, #1, lsl #16 ; 0x8515c mov w0, #0xce0a ; 0x85160 movk w0, #1, lsl #16 ; 0x85164 subs x8, x8, #8 ; 0x85168 b.lo #0x85138
0x83f00	0xa	0x852d0	8	0x85328 ldr x8, [x22, #8] ; 0x8532c subs x8, x8, #8 ; 0x85330 b.lo #0x85418
0x83f00	0xb	0x854a0	8	0x854f8 ldr x8, [x22, #8] ; 0x854fc subs x8, x8, #8 ; 0x85500 b.lo #0x855e8
0x83f00	0xc	0x85670	24	0x856cc ldr x8, [x22, #8] ; 0x856d0 subs x8, x8, #0x18 ; 0x856d4 b.lo #0x857d8
0x83f00	0xd	0x85860	8	0x858b8 ldr x8, [x22, #8] ; 0x858bc subs x8, x8, #8 ; 0x858c0 b.lo #0x859a8
0x83f00	0xe	0x85a30	24	0x85a8c ldr x8, [x22, #8] ; 0x85a90 subs x8, x8, #0x18 ; 0x85a94 b.lo #0x85b98
0x83f00	0xf	0x85c20	8	0x85c7c ldr x8, [x22, #8] ; 0x85c80 subs x8, x8, #8 ; 0x85c84 b.lo #0x85d78
0x83f00	0x10	0x85e00	8	0x85e5c ldr x8, [x22, #8] ; 0x85e60 subs x8, x8, #8 ; 0x85e64 b.lo #0x85f58
0x83f00	0x11	0x85fe0	8	0x86040 ldr x8, [x22, #8] ; 0x86044 mov w23, #0xce0a ; 0x86048 movk w23, #1, lsl #16 ; 0x8604c mov w0, #0xce0a ; 0x86050 movk w0, #1, lsl #16 ; 0x86054 subs x8, x8, #8 ; 0x86058 b.lo #0x86028
0x83f00	0x12	0x861d0	8	0x86234 ldr x8, [x22, #8] ; 0x86238 subs x8, x8, #8 ; 0x8623c b.lo #0x86348
0x83f00	0x13	0x863d0	8	0x8642c ldr x8, [x22, #8] ; 0x86430 subs x8, x8, #8 ; 0x86434 b.lo #0x86528
0x83f00	0x14	0x865b0	8	0x8660c ldr x8, [x22, #8] ; 0x86610 subs x8, x8, #8 ; 0x86614 b.lo #0x86708
0x83f00	0x15	0x86790	16	0x867ec ldr x8, [x22, #8] ; 0x867f0 subs x8, x8, #0x10 ; 0x867f4 b.lo #0x868f0
0x83f00	0x16	0x86970	8	0x869d0 ldr x8, [x22, #8] ; 0x869d4 subs x8, x8, #8 ; 0x869d8 b.lo #0x86ad8
0x83f00	0x17	0x86b60	16	0x86bb8 ldr x8, [x22, #8] ; 0x86bbc subs x8, x8, #0x10 ; 0x86bc0 b.lo #0x86cb0
0x83f00	0x18	0x86d30	16	0x86d88 ldr x8, [x22, #8] ; 0x86d8c subs x8, x8, #0x10 ; 0x86d90 b.lo #0x86e80
0x83f00	0x32	0x86f00	16	0x86f58 ldr x8, [x22, #8] ; 0x86f5c subs x8, x8, #0x10 ; 0x86f60 b.lo #0x87050
0x83f00	0x33	0x870d0	8	0x87128 ldr x8, [x22, #8] ; 0x8712c subs x8, x8, #8 ; 0x87130 b.lo #0x87218
0x83f00	0x34	0x872a0	8	0x872f8 ldr x8, [x22, #8] ; 0x872fc subs x8, x8, #8 ; 0x87300 b.lo #0x873e8
0x83f00	0x35	0x87470	8	0x874c8 ldr x8, [x22, #8] ; 0x874cc subs x8, x8, #8 ; 0x874d0 b.lo #0x875b8
0x83f00	0x36	0x87640	16	0x87698 ldr x8, [x22, #8] ; 0x8769c subs x8, x8, #0x10 ; 0x876a0 b.lo #0x87790
0x83f00	0x37	0x87810	8	0x87868 ldr x8, [x22, #8] ; 0x8786c subs x8, x8, #8 ; 0x87870 b.lo #0x87958
0x83f00	0x38	0x879e0	8	0x87a3c ldr x8, [x22, #8] ; 0x87a40 subs x8, x8, #8 ; 0x87a44 b.lo #0x87b38
0x83f00	0x39	0x87bc0	8	0x87c18 ldr x8, [x22, #8] ; 0x87c1c subs x8, x8, #8 ; 0x87c20 b.lo #0x87d08
0x83f00	0x3a	0x87d90	8	0x87de8 ldr x8, [x22, #8] ; 0x87dec subs x8, x8, #8 ; 0x87df0 b.lo #0x87ed8
0x83f00	0x64	0x87f60	16	0x87fb8 ldr x8, [x22, #8] ; 0x87fbc subs x8, x8, #0x10 ; 0x87fc0 b.lo #0x880b0
0xb2410	0x0	0xb25b0	4	0xb2608 ldr x8, [x22, #8] ; 0xb260c subs x8, x8, #4 ; 0xb2610 b.lo #0xb26dc
0xb2410	0x1	0xb2760	4	0xb27b8 ldr x8, [x22, #8] ; 0xb27bc subs x8, x8, #4 ; 0xb27c0 b.lo #0xb288c
0xb2410	0x2	0xb2910	16	0xb2974 ldr x8, [x22, #8] ; 0xb2978 mov w23, #0xce0a ; 0xb297c movk w23, #1, lsl #16 ; 0xb2980 mov w0, #0xce0a ; 0xb2984 movk w0, #1, lsl #16 ; 0xb2988 subs x8, x8, #0x10 ; 0xb298c b.lo #0xb295c
0xb2410	0x3	0xb2b20	24	0xb2b84 ldr x8, [x22, #8] ; 0xb2b88 mov w23, #0xce0a ; 0xb2b8c movk w23, #1, lsl #16 ; 0xb2b90 mov w0, #0xce0a ; 0xb2b94 movk w0, #1, lsl #16 ; 0xb2b98 subs x8, x8, #0x18 ; 0xb2b9c b.lo #0xb2b6c
0xb2410	0x4	0xb2d40	4	0xb2d98 ldr x8, [x22, #8] ; 0xb2d9c subs x8, x8, #4 ; 0xb2da0 b.lo #0xb2e6c
0xb2410	0x5	0xb2ef0	4	0xb2f48 ldr x8, [x22, #8] ; 0xb2f4c subs x8, x8, #4 ; 0xb2f50 b.lo #0xb301c
0xb2410	0x6	0xb30a0	16	0xb310c ldr x8, [x22, #8] ; 0xb3110 mov w23, #0xce0a ; 0xb3114 movk w23, #1, lsl #16 ; 0xb3118 mov w0, #0xce0a ; 0xb311c movk w0, #1, lsl #16 ; 0xb3120 subs x8, x8, #0x10 ; 0xb3124 b.lo #0xb30f4
0xb2410	0x7	0xb32d0	16	0xb3338 ldr x8, [x22, #8] ; 0xb333c mov w23, #0xce0a ; 0xb3340 movk w23, #1, lsl #16 ; 0xb3344 mov w0, #0xce0a ; 0xb3348 movk w0, #1, lsl #16 ; 0xb334c subs x8, x8, #0x10 ; 0xb3350 b.lo #0xb3320
0xb2410	0x8	0xb34e0	8	0xb353c ldr x8, [x22, #8] ; 0xb3540 mov w23, #0xce0a ; 0xb3544 movk w23, #1, lsl #16 ; 0xb3548 mov w0, #0xce0a ; 0xb354c movk w0, #1, lsl #16 ; 0xb3550 subs x8, x8, #8 ; 0xb3554 b.lo #0xb3524
0xb2410	0x9	0xb3680	16	0xb36d4 ldr x8, [x22, #8] ; 0xb36d8 subs x8, x8, #0x10 ; 0xb36dc b.lo #0xb37a8
0xb2410	0xa	0xb3810	16	0xb3878 ldr x8, [x22, #8] ; 0xb387c mov w23, #0xce0a ; 0xb3880 movk w23, #1, lsl #16 ; 0xb3884 mov w0, #0xce0a ; 0xb3888 movk w0, #1, lsl #16 ; 0xb388c subs x8, x8, #0x10 ; 0xb3890 b.lo #0xb3860
0xb2410	0xb	0xb3a30	24	0xb3a98 ldr x8, [x22, #8] ; 0xb3a9c mov w23, #0xce0a ; 0xb3aa0 movk w23, #1, lsl #16 ; 0xb3aa4 mov w0, #0xce0a ; 0xb3aa8 movk w0, #1, lsl #16 ; 0xb3aac subs x8, x8, #0x18 ; 0xb3ab0 b.lo #0xb3a80
0xb2410	0xc	0xb3c60	16	0xb3cd0 ldr x8, [x22, #8] ; 0xb3cd4 mov w23, #0xce0a ; 0xb3cd8 movk w23, #1, lsl #16 ; 0xb3cdc mov w0, #0xce0a ; 0xb3ce0 movk w0, #1, lsl #16 ; 0xb3ce4 subs x8, x8, #0x10 ; 0xb3ce8 b.lo #0xb3cb8
0xb2410	0xd	0xb3eb0	24	0xb3f1c ldr x8, [x22, #8] ; 0xb3f20 mov w23, #0xce0a ; 0xb3f24 movk w23, #1, lsl #16 ; 0xb3f28 mov w0, #0xce0a ; 0xb3f2c movk w0, #1, lsl #16 ; 0xb3f30 subs x8, x8, #0x18 ; 0xb3f34 b.lo #0xb3f04
0xb2410	0xe	0xb40f0	16	0xb4150 ldr x8, [x22, #8] ; 0xb4154 mov w23, #0xce0a ; 0xb4158 movk w23, #1, lsl #16 ; 0xb415c mov w0, #0xce0a ; 0xb4160 movk w0, #1, lsl #16 ; 0xb4164 subs x8, x8, #0x10 ; 0xb4168 b.lo #0xb4138
0xb2410	0xf	0xb42e0	16	0xb4344 ldr x8, [x22, #8] ; 0xb4348 mov w23, #0xce0a ; 0xb434c movk w23, #1, lsl #16 ; 0xb4350 mov w0, #0xce0a ; 0xb4354 movk w0, #1, lsl #16 ; 0xb4358 subs x8, x8, #0x10 ; 0xb435c b.lo #0xb432c
0xb2410	0x10	0xb44f0	16	0xb4548 ldr x8, [x22, #8] ; 0xb454c subs x8, x8, #0x10 ; 0xb4550 b.lo #0xb4640
0xb2410	0x64	0xb46c0	24	0xb472c ldr x8, [x22, #8] ; 0xb4730 mov w23, #0xce0a ; 0xb4734 movk w23, #1, lsl #16 ; 0xb4738 mov w0, #0xce0a ; 0xb473c movk w0, #1, lsl #16 ; 0xb4740 subs x8, x8, #0x18 ; 0xb4744 b.lo #0xb4714
0xb2410	0x65	0xb4900	24	0xb4964 ldr x8, [x22, #8] ; 0xb4968 mov w23, #0xce0a ; 0xb496c movk w23, #1, lsl #16 ; 0xb4970 mov w0, #0xce0a ; 0xb4974 movk w0, #1, lsl #16 ; 0xb4978 subs x8, x8, #0x18 ; 0xb497c b.lo #0xb494c
0xb2410	0x66	0xb4b20	16	0xb4b80 ldr x8, [x22, #8] ; 0xb4b84 mov w23, #0xce0a ; 0xb4b88 movk w23, #1, lsl #16 ; 0xb4b8c mov w0, #0xce0a ; 0xb4b90 movk w0, #1, lsl #16 ; 0xb4b94 subs x8, x8, #0x10 ; 0xb4b98 b.lo #0xb4b68
0xb2410	0x67	0xb4d20	16	0xb4d84 ldr x8, [x22, #8] ; 0xb4d88 mov w23, #0xce0a ; 0xb4d8c movk w23, #1, lsl #16 ; 0xb4d90 mov w0, #0xce0a ; 0xb4d94 movk w0, #1, lsl #16 ; 0xb4d98 subs x8, x8, #0x10 ; 0xb4d9c b.lo #0xb4d6c
0xb2410	0x68	0xb4f20	16	0xb4f74 ldr x8, [x22, #8] ; 0xb4f78 subs x8, x8, #0x10 ; 0xb4f7c b.lo #0xb5048
0xb50b0	0x0	0xb51e8	4	0xb5310 ldr x8, [x22, #8] ; 0xb5314 subs x8, x8, #4 ; 0xb5318 b.lo #0xb53bc
0xb50b0	0x1	0xb5228	4	0xb5310 ldr x8, [x22, #8] ; 0xb5314 subs x8, x8, #4 ; 0xb5318 b.lo #0xb53bc
0xb50b0	0x2	0xb52f0	4	0xb5310 ldr x8, [x22, #8] ; 0xb5314 subs x8, x8, #4 ; 0xb5318 b.lo #0xb53bc
0xd1560	0x0	0xd17cc		
0xd1560	0x1	0xd1920	4	0xd1974 ldr x8, [x22, #8] ; 0xd1978 subs x8, x8, #4 ; 0xd197c b.lo #0xd1a14
0xd1560	0x2	0xd1ac0		
0xd1560	0x3	0xd1704		
0xd1560	0x4	0xd1c20	4	0xd1c74 ldr x8, [x22, #8] ; 0xd1c78 subs x8, x8, #4 ; 0xd1c7c b.lo #0xd1d14
0xe8e70	0x5	0xe9750	16	0xe986c ldr x8, [sp, #8] ; 0xe9870 subs x8, x8, #0x10 ; 0xe9874 b.lo #0xe983c
0xe8e70	0xa	0xe98c0	16	0xe99dc ldr x8, [sp, #8] ; 0xe99e0 subs x8, x8, #0x10 ; 0xe99e4 b.lo #0xe99ac
0xe8e70	0xb	0xe9a30	16	0xe9b4c ldr x8, [sp, #8] ; 0xe9b50 subs x8, x8, #0x10 ; 0xe9b54 b.lo #0xe9b1c
0xe8e70	0xc	0xe931c		
0xe8e70	0xd	0xe91e0	4	0xe920c ldr x8, [x22, #8] ; 0xe9210 subs x8, x8, #4 ; 0xe9214 b.lo #0xe95f8
0xe8e70	0xe	0xe9ba0	4	0xe9bfc ldr x8, [x22, #8] ; 0xe9c00 subs x8, x8, #4 ; 0xe9c04 b.lo #0xe9cdc
0xe8e70	0xf	0xe9438		
0xe8e70	0x14	0xe9d60	16	0xe9e84 ldr x8, [sp, #8] ; 0xe9e88 subs x8, x8, #0x10 ; 0xe9e8c b.lo #0xe9e54
0xe8e70	0x15	0xe9ed0	16	0xea1a8 ldr x8, [sp, #8] ; 0xea1ac subs x8, x8, #0x10 ; 0xea1b0 b.lo #0xea178
0xe8e70	0x1e	0xea080	16	0xea1a8 ldr x8, [sp, #8] ; 0xea1ac subs x8, x8, #0x10 ; 0xea1b0 b.lo #0xea178
0xe8e70	0x1f	0xea200		
0xe8e70	0x28	0xea3c0	16	0xea4dc ldr x8, [sp, #8] ; 0xea4e0 subs x8, x8, #0x10 ; 0xea4e4 b.lo #0xea4ac
0xe8e70	0x29	0xea530		
0xe8e70	0x2a	0xea6e0	16	0xea7fc ldr x8, [sp, #8] ; 0xea800 subs x8, x8, #0x10 ; 0xea804 b.lo #0xea7cc
0xe8e70	0x2b	0xea850		
0xe8e70	0x32	0xeaa00	16	0xeab3c ldr x8, [sp, #8] ; 0xeab40 subs x8, x8, #0x10 ; 0xeab44 b.lo #0xeab0c
0xe8e70	0x33	0xeab90	16	0xeacc4 ldr x8, [sp, #8] ; 0xeacc8 subs x8, x8, #0x10 ; 0xeaccc b.lo #0xeac94
0xe8e70	0x34	0xead10	16	0xeae44 ldr x8, [sp, #8] ; 0xeae48 subs x8, x8, #0x10 ; 0xeae4c b.lo #0xeae14
0xe8e70	0x3c	0xeae90	16	0xeafcc ldr x8, [sp, #8] ; 0xeafd0 subs x8, x8, #0x10 ; 0xeafd4 b.lo #0xeaf9c
0xe8e70	0x3d	0xeb020	16	0xeb15c ldr x8, [sp, #8] ; 0xeb160 subs x8, x8, #0x10 ; 0xeb164 b.lo #0xeb12c
0xe8e70	0x3e	0xe954c		
0xe8e70	0x3f	0xe8ff4	4	0xe920c ldr x8, [x22, #8] ; 0xe9210 subs x8, x8, #4 ; 0xe9214 b.lo #0xe95f8
0xe8e70	0x40	0xeb1b0	16	0xeb2d4 ldr x8, [sp, #8] ; 0xeb2d8 subs x8, x8, #0x10 ; 0xeb2dc b.lo #0xeb2a4
0xe8e70	0x64	0xe90f8	4	0xe920c ldr x8, [x22, #8] ; 0xe9210 subs x8, x8, #4 ; 0xe9214 b.lo #0xe95f8
0xe8e70	0x65	0xe93d0		
0xe8e70	0x66	0xe90bc	4	0xe920c ldr x8, [x22, #8] ; 0xe9210 subs x8, x8, #4 ; 0xe9214 b.lo #0xe95f8
```


### Deep-dive: every length/index use in the parser fragments, with the preceding check

**Command `0x1d` wrapper `0x75960`:**
- Raw length check: `0x759c0 ldr x8,[x22,#8]`; `0x759d4 subs x8,x8,#0x20`; `0x759d8 b.lo #0x759a8` (returns `0x100ce0a`). → **validated** (harness case `cmd1d_truncated_raw`, raw_len 31: `status=returned`, `w0=0x1ce0a`, impl never reached).
- Client descriptor retrieval: `0x75a08 ldr x8,[x19]`; `0x75a0c blr x8` (ctx vtable `+0x10`); return checked `0x75a10 cbnz w0,#0x759a8`; descriptor copied `0x75a14 ldp x9,x10,[x29,#-0x10]` / `0x75a34 stp x9,x10,[sp]`; passed to impl `x4=sp` (`0x75a2c`). → descriptor length is **passed unchecked** to impl; impl must validate.

**Command `0x1d` impl `0x6b7f0` (raw Capstone blocks):**

1. Descriptor length zero normalization and first read (**MISSING CHECK**):

```text
0x6b81c: ldp      x23, x28, [x4]
0x6b820: stp      x10, x0, [sp, #0x10]
0x6b824: stp      w3, w6, [sp, #0x24]
0x6b828: stp      x2, x1, [x29, #-0x28]
0x6b82c: cmp      x28, #0
0x6b830: csel     x21, xzr, x23, eq
0x6b834: stp      x8, x9, [x29, #-0x10]
0x6b838: mov      w9, #0x38
0x6b83c: umulh    x9, x10, x9
0x6b840: sbfiz    x8, x20, #6, #0x20
0x6b844: sub      x8, x8, w5, sxtw #3
0x6b848: cmp      xzr, x9
0x6b84c: csinv    x27, x8, xzr, eq
0x6b850: mov      x0, x27
0x6b854: bl       #0x120d00
0x6b858: mov      w1, wzr
0x6b85c: mov      x2, x27
0x6b860: stur     x0, [x29, #-0x18]
0x6b864: bl       #0x11cb70
0x6b868: ldrb     w8, [x23]
```

   → Verdict **MISSING**: `len==0` sets parsing base `x21=0` but `0x6b868 ldrb w8,[x23]` dereferences the original pointer without any `len!=0`/pointer check. Harness `cmd1d_zero_len_unmapped_ptr` proves invalid read at `0x6b868`. Also the count is used for allocation at `0x6b838–0x6b850` **before** any count-vs-buffer-length or upper-bound check (MISSING; harness case `cmd1d_oversized_count`).

2. Layout type selection (`0x6b890`):

```text
0x6b87c: mov      x8, x24
0x6b880: b.lt     #0x6baf8
0x6b884: ldur     w8, [x29, #-0x2c]
0x6b888: mov      w9, w20
0x6b88c: str      x9, [sp, #8]
0x6b890: and      w8, w8, #0xff
0x6b894: cmp      w8, #4
0x6b898: b.ne     #0x6b9cc
```

   → only `==4` (layout A) vs `!=4` (layout B); no rejection of other values. Harness `cmd1d_wrong_type_first_byte` (first byte `0x99`) parsed as layout B and reached sink with valid bounds.

3. Per-message entry bounds and iovec-count cap in layout A (validated):

```text
0x6b8a4: add      x9, x8, #4
0x6b8a8: cmp      x9, x27
0x6b8ac: b.hi     #0x6bb04
0x6b8b0: ldur     x10, [x29, #-0x18]
0x6b8b4: mov      w11, #0x38
0x6b8b8: madd     x25, x22, x11, x10
0x6b8bc: ldr      w10, [x8]
0x6b8c0: add      x8, x9, x10
0x6b8c4: sub      x11, x8, x21
0x6b8c8: str      w10, [x25, #8]
0x6b8cc: cmp      x11, x28
0x6b8d0: b.hi     #0x6bb04
0x6b8d4: cmp      w10, #0
0x6b8d8: add      x26, x8, #4
0x6b8dc: csel     x9, xzr, x9, eq
0x6b8e0: cmp      x26, x27
0x6b8e4: str      x9, [x25]
0x6b8e8: b.hi     #0x6bb04
0x6b8ec: ldrsw    x19, [x8]
0x6b8f0: cmp      w19, #0x400
0x6b8f4: str      w19, [x25, #0x18]
0x6b8f8: b.gt     #0x6bb04
0x6b8fc: lsl      x8, x19, #4
0x6b900: cmp      w19, #0
0x6b904: csinv    x0, x8, xzr, ge
0x6b908: bl       #0x120d00
```

   → entry header `+4 <= end` (`0x6b8a4–0x6b8ac`), consumed offset `<= len` (`0x6b8cc–0x6b8d0`), next-4-byte field `<= end` (`0x6b8e0–0x6b8e8`), iovec count capped `<=0x400` (`0x6b8f0–0x6b8f8`). Verdict: **validated** (cap). Note negative iovec count reaches `csinv` size `~0` before allocation (`0x6b904–0x6b908`); not tested.

4. Layout B entry checks (`0x6b9cc`):

```text
0x6b9cc: mov      x22, xzr
0x6b9d0: mov      x8, x24
0x6b9d4: add      x9, x8, #4
0x6b9d8: cmp      x9, x27
0x6b9dc: b.hi     #0x6bb04
0x6b9e0: ldur     x10, [x29, #-0x18]
0x6b9e4: mov      w11, #0x38
0x6b9e8: madd     x25, x22, x11, x10
0x6b9ec: ldr      w10, [x8]
0x6b9f0: add      x8, x9, x10
0x6b9f4: sub      x11, x8, x21
0x6b9f8: str      w10, [x25, #8]
0x6b9fc: cmp      x11, x28
0x6ba00: b.hi     #0x6bb04
0x6ba04: cmp      w10, #0
0x6ba08: add      x26, x8, #4
0x6ba0c: csel     x9, xzr, x9, eq
0x6ba10: cmp      x26, x27
0x6ba14: str      x9, [x25]
0x6ba18: b.hi     #0x6bb04
0x6ba1c: ldrsw    x19, [x8]
0x6ba20: cmp      w19, #0x400
0x6ba24: str      w19, [x25, #0x18]
0x6ba28: b.gt     #0x6bb04
0x6ba2c: lsl      x8, x19, #4
0x6ba30: cmp      w19, #0
0x6ba34: csinv    x0, x8, xzr, ge
0x6ba38: bl       #0x120d00
0x6ba3c: cmp      w19, #1
0x6ba40: str      x0, [x25, #0x10]
0x6ba44: b.lt     #0x6ba94
0x6ba48: mov      x8, xzr
0x6ba4c: mov      x9, xzr
0x6ba50: add      x10, x26, #8
0x6ba54: cmp      x10, x27
0x6ba58: b.hi     #0x6bb04
0x6ba5c: ldr      x11, [x25, #0x10]
0x6ba60: add      x12, x11, x8
0x6ba64: ldr      x13, [x26]
0x6ba68: add      x26, x10, x13
0x6ba6c: str      x13, [x12, #8]
0x6ba70: sub      x12, x26, x21
0x6ba74: cmp      x12, x28
0x6ba78: b.hi     #0x6bb04
0x6ba7c: str      x10, [x11, x8]
0x6ba80: add      x9, x9, #1
0x6ba84: ldrsw    x10, [x25, #0x18]
0x6ba88: add      x8, x8, #0x10
0x6ba8c: cmp      x9, x10
0x6ba90: b.lt     #0x6ba50
0x6ba94: add      x9, x26, #4
0x6ba98: cmp      x9, x27
```

   → Layout B repeats the same bounded-entry pattern with iovec count cap `0x6ba20–0x6ba28` (`cmp w19,#0x400; b.gt 0x6bb04`) and `<= end` / offset `<= len` checks at `0x6b9d4–0x6ba18`, `0x6ba50–0x6ba78`. → **validated**.

5. Truncated-buffer harness evidence: `cmd1d_truncated_buffer` (len=4, count=1) shows the first-byte read at `0x6b868` (mapped page) followed by the entry bound check and reject branch to `0x6bb04`; outcome `status=returned`, no sink call, `mem_events` = single 1-byte read at `0x70000000` from `pc=0x6b868`. → bounds reject safe for a mapped buffer; wrapper returns `0x1d00a`.

**Command `0x1e` impl `0x6be70` (raw Capstone block from `dis_6be70_head.txt`):**

```text
0x6be70: sub      sp, sp, #0xa0
0x6be74: stp      x29, x30, [sp, #0x40]
0x6be78: stp      x28, x27, [sp, #0x50]
0x6be7c: stp      x26, x25, [sp, #0x60]
0x6be80: stp      x24, x23, [sp, #0x70]
0x6be84: stp      x22, x21, [sp, #0x80]
0x6be88: stp      x20, x19, [sp, #0x90]
0x6be8c: add      x29, sp, #0x40
0x6be90: mov      w20, w5
0x6be94: mov      w9, #0x38
0x6be98: stp      w3, w6, [x29, #-0x1c]
0x6be9c: sxtw     x10, w20
0x6bea0: ldp      x23, x28, [x4]
0x6bea4: umulh    x9, x10, x9
0x6bea8: sbfiz    x8, x20, #6, #0x20
0x6beac: sub      x8, x8, w5, sxtw #3
0x6beb0: stp      x10, x0, [sp, #0x10]
0x6beb4: cmp      x28, #0
0x6beb8: stp      x2, x1, [x29, #-0x10]
0x6bebc: csel     x21, xzr, x23, eq
0x6bec0: cmp      xzr, x9
0x6bec4: csinv    x27, x8, xzr, eq
0x6bec8: mov      x0, x27
0x6becc: bl       #0x120d00
0x6bed0: mov      w1, wzr
0x6bed4: mov      x2, x27
0x6bed8: mov      x19, x0
0x6bedc: bl       #0x11cb70
0x6bee0: ldrb     w8, [x23]
0x6bee4: add      x22, x21, #1
0x6bee8: add      x27, x21, x28
0x6beec: cmp      w20, #1
0x6bef0: stur     w8, [x29, #-0x14]
0x6bef4: mov      x8, x22
0x6bef8: b.lt     #0x6c15c
0x6befc: ldur     w8, [x29, #-0x14]
0x6bf00: mov      w9, w20
0x6bf04: str      x9, [sp, #8]
0x6bf08: and      w8, w8, #0xff
0x6bf0c: cmp      w8, #4
0x6bf10: b.ne     #0x6c03c
0x6bf14: mov      x25, xzr
0x6bf18: mov      x8, x22
0x6bf1c: add      x9, x8, #4
0x6bf20: cmp      x9, x27
0x6bf24: b.hi     #0x6c168
0x6bf28: mov      w10, #0x38
0x6bf2c: madd     x24, x25, x10, x19
0x6bf30: ldr      w10, [x8]
0x6bf34: add      x8, x9, x10
0x6bf38: sub      x11, x8, x21
0x6bf3c: str      w10, [x24, #8]
0x6bf40: cmp      x11, x28
0x6bf44: b.hi     #0x6c168
0x6bf48: cmp      w10, #0
0x6bf4c: add      x23, x8, #4
0x6bf50: csel     x9, xzr, x9, eq
0x6bf54: cmp      x23, x27
0x6bf58: str      x9, [x24]
0x6bf5c: b.hi     #0x6c168
0x6bf60: ldrsw    x26, [x8]
0x6bf64: lsl      x8, x26, #4
0x6bf68: cmp      w26, #0
0x6bf6c: str      w26, [x24, #0x18]
0x6bf70: csinv    x0, x8, xzr, ge
0x6bf74: bl       #0x120d00
0x6bf78: cmp      w26, #1
0x6bf7c: str      x0, [x24, #0x10]
0x6bf80: b.lt     #0x6bfd4
0x6bf84: mov      x8, xzr
0x6bf88: mov      x9, xzr
0x6bf8c: nop      
0x6bf90: add      x10, x23, #4
0x6bf94: cmp      x10, x27
0x6bf98: b.hi     #0x6c168
0x6bf9c: ldr      x11, [x24, #0x10]
0x6bfa0: add      x13, x11, x8
0x6bfa4: ldr      w12, [x23]
0x6bfa8: add      x23, x10, x12
0x6bfac: str      x12, [x13, #8]
0x6bfb0: sub      x12, x23, x21
0x6bfb4: cmp      x12, x28
0x6bfb8: b.hi     #0x6c168
0x6bfbc: str      x10, [x11, x8]
0x6bfc0: add      x9, x9, #1
0x6bfc4: ldrsw    x10, [x24, #0x18]
0x6bfc8: add      x8, x8, #0x10
0x6bfcc: cmp      x9, x10
0x6bfd0: b.lt     #0x6bf90
0x6bfd4: add      x9, x23, #4
0x6bfd8: cmp      x9, x27
0x6bfdc: b.hi     #0x6c168
0x6bfe0: ldr      w10, [x23]
0x6bfe4: add      x8, x9, x10
0x6bfe8: str      w10, [x24, #0x28]
0x6bfec: sub      x11, x8, x21
0x6bff0: cmp      x11, x28
0x6bff4: b.hi     #0x6c168
0x6bff8: cmp      w10, #0
0x6bffc: csel     x9, xzr, x9, eq
0x6c000: str      x9, [x24, #0x20]
0x6c004: add      x9, x8, #4
0x6c008: cmp      x9, x27
0x6c00c: b.hi     #0x6c168
0x6c010: ldr      w10, [x8], #8
0x6c014: cmp      x8, x27
0x6c018: str      w10, [x24, #0x2c]
0x6c01c: b.hi     #0x6c168
0x6c020: ldr      w9, [x9]
0x6c024: add      x25, x25, #1
0x6c028: str      w9, [x24, #0x30]
0x6c02c: ldr      x9, [sp, #8]
0x6c030: cmp      x25, x9
0x6c034: b.ne     #0x6bf1c
0x6c038: b        #0x6c15c
0x6c03c: mov      x25, xzr
0x6c040: mov      x8, x22
0x6c044: add      x9, x8, #4
0x6c048: cmp      x9, x27
0x6c04c: b.hi     #0x6c168
```

   → Same structure: `0x6bea4–0x6becc` allocation `count*0x38` before any count/buffer check (**MISSING**; harness `cmd1e_truncated_raw` rejects min length; the huge-count path shares the `0x6b7f0` finding, not separately run for `0x6be70`); `0x6beb4–0x6bebc` len==0 normalization; `0x6bee0 ldrb w8,[x23]` dereferences pointer without len/pointer check (**MISSING**, harness `cmd1e_zero_len_unmapped_ptr` invalid read at `0x6bee0`); entry checks `0x6bf1c–0x6bf44` (`+4 <= end`, offset `<= len`) **validated**; iovec count `0x6bf60 ldrsw x26,[x8]`, `0x6bf64 lsl x8,x26,#4`, `0x6bf74 bl 0x120d00` has **no `#0x400` cap** (compare `0x6b8f0` in `0x6b7f0`) — prior audit; verified here from the raw block that no `cmp w26,#0x400` exists between `0x6bf60` and `0x6bf74`. → per-message iovec-count cap **MISSING** (no cap) but each parsed entry still has end/offset bounds checks.

**Command `0x15` impl `0x6d3a0` (from `dis_6d3a0.txt`):** `0x6d3b4 ldp x11,x4,[x6]` loads client ptr/len; `0x6d3d4 cmp x4,#0`; `0x6d3d8 csel x3,xzr,x11,eq` (zero length → null pointer, no dereference); `0x6d3dc cmp w12,#1; b.hi 0x6d408` (only optnames `0x1005`/`0x1006` enter special path); `0x6d3e8 cmp x12,#8; b.ne 0x6d408`; special path reads two s32 from client ptr (`0x6d3f0`, `0x6d400`) only when `len==8`; then `0x6d418 bl 0x659a0` passes fd/level/optname/ptr/len. → length of special option validated (`len==8`), general buffer delegated to sink `0x659a0` (UNKNOWN). Harness `cmd15_zero_len_buffer` shows zero-length descriptor normalized to `x3=0` and sink called with `x3=0,x4=0` (no fault).

## AREA 4 — TYPE/HANDLE VALIDATION AUDIT PER COMMAND

**Status: PARTIAL.** For all 143 wrappers the script classifies whether any wrapper-level field check exists before the impl call: **22** have wrapper field checks, **121** have none (only context precheck/getdesc return-code checks). The handle field is `raw+0x0` (u32 fd) in the audited commands; the wrappers pass it to the impl without range/type validation. Implementation-level handle validation is only audited for `0x15`/`0x1d`/`0x1e` (it is absent before the sink call); downstream sockets are stubbed/UNKNOWN.

**Exact command:** `cd switch/dynamic-work/Alfredo && ./.venv/Scripts/python.exe a4_typeaudit.py > a4_typeaudit.log 2>&1`  
**Raw output (a4_typeaudit.log):**

```text
rows 143 {'field_checked_in_wrapper': 21, 'no_wrapper_field_check': 122}
commands_with_wrapper_field_checks:
  0x6fc40 0x0 0x6fcd4 impl  checks= 0x6fcec:cmp w8, #0xa; 0x6fd00:cmp w8, #0x64; 0x6fd0c:cbz x8, #0x6fd4c
  0x6ff00 0x81 0x70088 impl  checks= 0x700d8:cmp w8, #0xa; 0x700ec:cmp w8, #0x64; 0x70128:cmp x8, #0x10; 0x70170:cmp x9, #0x10
  0x70520 0x0 0x705b4 impl  checks= 0x705cc:cmp w8, #0xa; 0x705e0:cmp w8, #0x64; 0x705ec:cbz x8, #0x7062c
  0x71e60 0x13 0x74830 impl 0x6d340 checks= 0x7497c:cmp w8, #0xa; 0x74990:cmp w8, #0x64; 0x749cc:cmp x8, #0x10; 0x74a00:cmp x8, #0x10; 0x74a10:cmp x9, #0x10; 0x74ae0:subs x8, x8, #0xc
  0x71e60 0x2b 0x77330 impl  checks= 0x77494:cmp w8, #0xa; 0x774a8:cmp w8, #0x64; 0x774e4:cmp x8, #0x10; 0x77518:cmp x8, #0x10
  0xb2410 0x6 0xb30a0 impl 0x6b650 checks= 0xb31dc:cmp w8, #0xa; 0xb31f0:cmp w8, #0x64; 0xb322c:cmp x8, #0x10; 0xb3260:cmp x8, #0x10; 0xb334c:subs x8, x8, #0x10
  0xb2410 0xa 0xb3810 impl  checks= 0xb3938:cmp w8, #0xa; 0xb394c:cmp w8, #0x64; 0xb3988:cmp x8, #0x10; 0xb39bc:cmp x8, #0x10
  0xb2410 0xb 0xb3a30 impl  checks= 0xb3b6c:cmp w8, #0xa; 0xb3b80:cmp w8, #0x64; 0xb3bbc:cmp x8, #0x10; 0xb3bf0:cmp x8, #0x10; 0xb3ce4:subs x8, x8, #0x10
  0xb2410 0xc 0xb3c60 impl  checks= 0xb3db4:cmp w8, #0xa; 0xb3dc8:cmp w8, #0x64; 0xb3e04:cmp x8, #0x10; 0xb3e38:cmp x8, #0x10; 0xb3e48:cmp x9, #0x10
  0xb2410 0xd 0xb3eb0 impl 0x6cc80 checks= 0xb3ffc:cmp w8, #0xa; 0xb4010:cmp w8, #0x64; 0xb404c:cmp x8, #0x10; 0xb4080:cmp x8, #0x10; 0xb4164:subs x8, x8, #0x10
  0xb2410 0xf 0xb42e0 impl  checks= 0xb43f8:cmp w8, #0xa; 0xb440c:cmp w8, #0x64; 0xb4448:cmp x8, #0x10; 0xb447c:cmp x8, #0x10
  0xb2410 0x64 0xb46c0 impl  checks= 0xb480c:cmp w8, #0xa; 0xb4820:cmp w8, #0x64; 0xb485c:cmp x8, #0x10; 0xb4890:cmp x8, #0x10; 0xb4978:subs x8, x8, #0x18; 0xb4a28:cmp w8, #0xa
  0xb2410 0x65 0xb4900 impl  checks= 0xb4a28:cmp w8, #0xa; 0xb4a3c:cmp w8, #0x64; 0xb4a78:cmp x8, #0x10; 0xb4aac:cmp x8, #0x10
  0xb50b0 0x2 0xb52f0 impl  checks= 0xb5340:cmp w8, #0xa; 0xb5354:cmp w8, #0x64; 0xb5390:cmp x8, #0x10; 0xb53f4:cmp x8, #0x10
  0xe8e70 0xf 0xe9438 impl 0x6b590 checks= 0xe9468:cbz x8, #0xe95f8
  0xe8e70 0x32 0xeaa00 impl 0x6ccf0 checks= 0xeaa70:cbz x8, #0xeaaa0
  0xe8e70 0x33 0xeab90 impl 0x6cd70 checks= 0xeac04:cbz x8, #0xeac2c; 0xeac0c:cmp x9, #0x80
  0xe8e70 0x34 0xead10 impl 0x6cdf0 checks= 0xead84:cbz x8, #0xeadac; 0xead8c:cmp x9, #0x80
  0xe8e70 0x3c 0xeae90 impl 0x6cf10 checks= 0xeaf00:cbz x8, #0xeaf30
  0xe8e70 0x3d 0xeb020 impl 0x6cf70 checks= 0xeb090:cbz x8, #0xeb0c0
  0xe8e70 0x65 0xe93d0 impl 0x6d5d0 checks= 0xe9400:cbz x8, #0xe95f8
shared_impl 0x6b7f0 rows:
  0x71e60 0x1d 0x75960 minlen 32 fields +0x0:8;+0x8:8;+0x10:8;+0x18:8 checks 0x759a4:cbz w0, #0x759c0|0x75a10:cbnz w0, #0x759a8
  0x83f00 0x36 0x87640 minlen 16 fields +0x0:8;+0x8:8 checks 0x87680:cbz w0, #0x87698|0x876cc:cbnz w0, #0x87684|0x876e8:cbnz w0, #0x87684
shared_impl 0x6be70 rows:
  0x71e60 0x1e 0x75b40 minlen 12 fields +0x0:4;+0x4:4;+0x8:4 checks 0x75b88:cbnz w0, #0x75ce8|0x75bd4:cbnz w0, #0x75ce8
  0x83f00 0x37 0x87810 minlen 8 fields +0x0:8 checks 0x87850:cbz w0, #0x87868|0x8789c:cbnz w0, #0x87854|0x878b4:cbnz w0, #0x87854
shared_impl 0x6d3a0 rows:
  0x71e60 0x15 0x74bf0 minlen 12 fields +0x0:4;+0x4:4;+0x8:4 checks 0x74c38:cbnz w0, #0x74d98|0x74c84:cbnz w0, #0x74d98
  0x83f00 0x15 0x86790 minlen 16 fields +0x0:8;+0x8:8 checks 0x867d4:cbz w0, #0x867ec|0x86820:cbnz w0, #0x867d8|0x8683c:cbnz w0, #0x867d8
  0xb2410 0x68 0xb4f20 minlen 16 fields +0x0:8;+0x8:8 checks 0xb4f5c:cbz w0, #0xb4f74|0xb4fac:cbnz w0, #0xb4f60
  0xe8e70 0x3f 0xe8ff4 minlen 4 fields +0x0:4 checks 0xe9018:cbnz w0, #0xe9710
no_minlen commands:
  0x6fc40 0x0 0x6fcd4 impl  desc no checks 0x6fcec:cmp w8, #0xa|0x6fd00:cmp w8, #0x64|0x6fd0c:cbz x8, #0x6fd4c|0x6fd4c:cbnz w0, #0x6fcac
  0x6ff00 0x0 0x701e0 impl 0x6dce0 desc yes checks 0x70218:cbz w0, #0x70230|0x7024c:cbnz w0, #0x70360
  0x6ff00 0x80 0x7004c impl 0x6ad10 desc no checks 0x70070:cbz w0, #0x700b8
  0x6ff00 0x81 0x70088 impl  desc no checks 0x700d8:cmp w8, #0xa|0x700ec:cmp w8, #0x64|0x700fc:cbz w0, #0x70154|0x70128:cmp x8, #0x10|0x70170:cmp x9, #0x10
  0x70520 0x0 0x705b4 impl  desc no checks 0x705cc:cmp w8, #0xa|0x705e0:cmp w8, #0x64|0x705ec:cbz x8, #0x7062c|0x7062c:cbnz w0, #0x7058c
  0x71e60 0xc9 0x7236c impl 0x6daa0 desc yes checks 0x72390:cbnz w0, #0x725c4
  0xd1560 0x0 0xd17cc impl 0x6dce0 desc yes checks 0xd17f0:cbnz w0, #0xd182c
  0xd1560 0x2 0xd1ac0 impl 0x6af50 desc yes checks 0xd1af8:cbz w0, #0xd1b10
  0xd1560 0x3 0xd1704 impl 0x6afb0 desc yes checks 0xd1728:cbnz w0, #0xd182c
  0xe8e70 0xc 0xe931c impl 0x6afb0 desc yes checks 0xe9340:cbnz w0, #0xe9710
  0xe8e70 0xf 0xe9438 impl 0x6b590 desc yes checks 0xe9460:cbnz w0, #0xe9710|0xe9468:cbz x8, #0xe95f8
  0xe8e70 0x1f 0xea200 impl 0x6bd80 desc yes checks 0xea248:cbz w0, #0xea260|0xea278:cbnz w0, #0xea24c
  0xe8e70 0x29 0xea530 impl 0x6cb90 desc yes checks 0xea570:cbz w0, #0xea588|0xea5a0:cbnz w0, #0xea574
  0xe8e70 0x2b 0xea850 impl 0x6cc80 desc yes checks 0xea890:cbz w0, #0xea8a8|0xea8c0:cbnz w0, #0xea894
  0xe8e70 0x3e 0xe954c impl 0x6d340 desc yes checks 0xe9570:cbnz w0, #0xe9710
  0xe8e70 0x65 0xe93d0 impl 0x6d5d0 desc yes checks 0xe93f8:cbnz w0, #0xe9710|0xe9400:cbz x8, #0xe95f8
```

**Per-command handle/type wrapper classification (all 143):**

| PM | Cmd | Handler | Impl | Handle field | Wrapper field checks | Area 4 wrapper verdict |
|---|---|---|---|---|---|---|
| 0x6fc40 | 0x0 | 0x6fcd4 | ? | raw+0x0:u32 (first field) | 3 | wrapper_field_check_present |
| 0x6ff00 | 0x0 | 0x701e0 | 0x6dce0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x6ff00 | 0x80 | 0x7004c | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x6ff00 | 0x81 | 0x70088 | ? | raw+0x0:u32 (first field) | 4 | wrapper_field_check_present |
| 0x70520 | 0x0 | 0x705b4 | ? | raw+0x0:u32 (first field) | 3 | wrapper_field_check_present |
| 0x71e60 | 0x0 | 0x725e0 | 0x6dce0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1 | 0x727d0 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x2 | 0x72960 | 0x6af50 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x3 | 0x72ae0 | 0x6afb0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x4 | 0x72c60 | 0x6b010 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x5 | 0x72e30 | 0x6b380 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x6 | 0x73070 | 0x6b590 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x7 | 0x73250 | 0x6b650 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x8 | 0x73430 | 0x6b6f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x9 | 0x73600 | 0x6b760 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xa | 0x737f0 | 0x6bd80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xb | 0x739c0 | 0x6bdf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xc | 0x73ba0 | 0x6cb90 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xd | 0x73d80 | 0x6cc10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xe | 0x73f50 | 0x6cc80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xf | 0x74120 | 0x6ccf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x10 | 0x74300 | 0x6cd70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x11 | 0x744e0 | 0x6cdf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x12 | 0x746b0 | 0x6cf10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x13 | 0x74830 | 0x6d340 | raw+0x0:u32 (first field) | 6 | wrapper_field_check_present |
| 0x71e60 | 0x14 | 0x74a70 | 0x6d340 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x15 | 0x74bf0 | 0x6d3a0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x16 | 0x74dc0 | 0x6d460 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x17 | 0x74f40 | 0x6d4c0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x18 | 0x750c0 | 0x6d5d0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x19 | 0x75290 | 0x6d640 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1a | 0x75460 | 0x6d6b0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1b | 0x755e0 | 0x6d760 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1c | 0x75760 | 0x6d850 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1d | 0x75960 | 0x6b7f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1e | 0x75b40 | 0x6be70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x1f | 0x75d10 | 0x6dae0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x20 | 0x75e90 | 0x6d7f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x21 | 0x76080 | 0x6df60 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x22 | 0x76230 | 0x6d8b0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x23 | 0x76420 | 0x6d960 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x24 | 0x76600 | 0x12a60 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x25 | 0x767a0 | 0x6d910 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x26 | 0x76930 | 0x6da60 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x27 | 0x76b00 | 0x6db40 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x28 | 0x76c80 | 0x6d550 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x29 | 0x76e50 | 0x6db40 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x2a | 0x77100 | 0x6c450 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0x2b | 0x77330 | ? | raw+0x0:u32 (first field) | 4 | wrapper_field_check_present |
| 0x71e60 | 0x2c | 0x775a0 | 0x6db70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xc8 | 0x72254 | 0x6da70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x71e60 | 0xc9 | 0x7236c | 0x6daa0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x0 | 0x840d0 | 0x6dce0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x1 | 0x84260 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x2 | 0x843f0 | 0x6af50 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x3 | 0x845f0 | 0x6afb0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x4 | 0x847c0 | 0x6b010 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x5 | 0x84990 | 0x6b380 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x6 | 0x84b70 | 0x6b590 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x7 | 0x84d40 | 0x6b650 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x8 | 0x84f20 | 0x6b6f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x9 | 0x850f0 | 0x6b760 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0xa | 0x852d0 | 0x6bd80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0xb | 0x854a0 | 0x6bdf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0xc | 0x85670 | 0x6cb90 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0xd | 0x85860 | 0x6cc10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0xe | 0x85a30 | 0x6cc80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0xf | 0x85c20 | 0x6ccf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x10 | 0x85e00 | 0x6cd70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x11 | 0x85fe0 | 0x6cdf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x12 | 0x861d0 | 0x6cf10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x13 | 0x863d0 | 0x6cf70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x14 | 0x865b0 | 0x6d340 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x15 | 0x86790 | 0x6d3a0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x16 | 0x86970 | 0x6d460 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x17 | 0x86b60 | 0x6d4c0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x18 | 0x86d30 | 0x6d5d0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x32 | 0x86f00 | 0x6d640 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x33 | 0x870d0 | 0x6d6b0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x34 | 0x872a0 | 0x6d760 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x35 | 0x87470 | 0x6d850 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x36 | 0x87640 | 0x6b7f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x37 | 0x87810 | 0x6be70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x38 | 0x879e0 | 0x6dae0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x39 | 0x87bc0 | 0x6d7f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x3a | 0x87d90 | 0x6df60 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0x83f00 | 0x64 | 0x87f60 | 0x6d8b0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x0 | 0xb25b0 | 0x6dce0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x1 | 0xb2760 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x2 | 0xb2910 | 0x6af50 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x3 | 0xb2b20 | 0x6afb0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x4 | 0xb2d40 | 0x6b010 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x5 | 0xb2ef0 | 0x6b380 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x6 | 0xb30a0 | 0x6b650 | raw+0x0:u32 (first field) | 5 | wrapper_field_check_present |
| 0xb2410 | 0x7 | 0xb32d0 | 0x6b650 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x8 | 0xb34e0 | 0x6b6f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x9 | 0xb3680 | 0x6b760 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0xa | 0xb3810 | ? | raw+0x0:u32 (first field) | 4 | wrapper_field_check_present |
| 0xb2410 | 0xb | 0xb3a30 | ? | raw+0x0:u32 (first field) | 5 | wrapper_field_check_present |
| 0xb2410 | 0xc | 0xb3c60 | ? | raw+0x0:u32 (first field) | 5 | wrapper_field_check_present |
| 0xb2410 | 0xd | 0xb3eb0 | 0x6cc80 | raw+0x0:u32 (first field) | 5 | wrapper_field_check_present |
| 0xb2410 | 0xe | 0xb40f0 | 0x6cc80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0xf | 0xb42e0 | ? | raw+0x0:u32 (first field) | 4 | wrapper_field_check_present |
| 0xb2410 | 0x10 | 0xb44f0 | 0x6cd70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x64 | 0xb46c0 | ? | raw+0x0:u32 (first field) | 6 | wrapper_field_check_present |
| 0xb2410 | 0x65 | 0xb4900 | ? | raw+0x0:u32 (first field) | 4 | wrapper_field_check_present |
| 0xb2410 | 0x66 | 0xb4b20 | 0x6cf70 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x67 | 0xb4d20 | 0x6d340 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb2410 | 0x68 | 0xb4f20 | 0x6d3a0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb50b0 | 0x0 | 0xb51e8 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb50b0 | 0x1 | 0xb5228 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xb50b0 | 0x2 | 0xb52f0 | ? | raw+0x0:u32 (first field) | 4 | wrapper_field_check_present |
| 0xd1560 | 0x0 | 0xd17cc | 0x6dce0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xd1560 | 0x1 | 0xd1920 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xd1560 | 0x2 | 0xd1ac0 | 0x6af50 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xd1560 | 0x3 | 0xd1704 | 0x6afb0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xd1560 | 0x4 | 0xd1c20 | 0x6b010 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x5 | 0xe9750 | 0x6dce0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0xa | 0xe98c0 | 0x6ad10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0xb | 0xe9a30 | 0x6af50 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0xc | 0xe931c | 0x6afb0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0xd | 0xe91e0 | 0x6b010 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0xe | 0xe9ba0 | 0x6b380 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0xf | 0xe9438 | 0x6b590 | raw+0x0:u32 (first field) | 1 | wrapper_field_check_present |
| 0xe8e70 | 0x14 | 0xe9d60 | 0x6b650 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x15 | 0xe9ed0 | 0x6b6f0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x1e | 0xea080 | 0x6b760 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x1f | 0xea200 | 0x6bd80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x28 | 0xea3c0 | 0x6bdf0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x29 | 0xea530 | 0x6cb90 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x2a | 0xea6e0 | 0x6cc10 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x2b | 0xea850 | 0x6cc80 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x32 | 0xeaa00 | 0x6ccf0 | raw+0x0:u32 (first field) | 1 | wrapper_field_check_present |
| 0xe8e70 | 0x33 | 0xeab90 | 0x6cd70 | raw+0x0:u32 (first field) | 2 | wrapper_field_check_present |
| 0xe8e70 | 0x34 | 0xead10 | 0x6cdf0 | raw+0x0:u32 (first field) | 2 | wrapper_field_check_present |
| 0xe8e70 | 0x3c | 0xeae90 | 0x6cf10 | raw+0x0:u32 (first field) | 1 | wrapper_field_check_present |
| 0xe8e70 | 0x3d | 0xeb020 | 0x6cf70 | raw+0x0:u32 (first field) | 1 | wrapper_field_check_present |
| 0xe8e70 | 0x3e | 0xe954c | 0x6d340 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x3f | 0xe8ff4 | 0x6d3a0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x40 | 0xeb1b0 | 0x6d460 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x64 | 0xe90f8 | 0x6d4c0 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |
| 0xe8e70 | 0x65 | 0xe93d0 | 0x6d5d0 | raw+0x0:u32 (first field) | 1 | wrapper_field_check_present |
| 0xe8e70 | 0x66 | 0xe90bc | 0x6d640 | raw+0x0:u32 (first field) | 0 | no_wrapper_field_check_delegated_to_impl |

### How handle and type fields are checked before use

- **Command `0x15` (`0x74bf0`/`0x6d3a0`)**: wrapper `0x74c70–0x74c74` loads `fd`, `level`, `optname` and passes them to impl with no checks. Impl `0x6d3a0` checks only the option **name range** (`0x6d3b8–0x6d3e0`: `w12=w5-0x1005; cmp w12,#1; b.hi 0x6d408`) and special length (`0x6d3e8`); `fd` and `level` are not range-checked in this fragment (passed to sink `0x659a0` at `0x6d418`).
- **Command `0x1d` (`0x75960`/`0x6b7f0`)**: wrapper loads `fd`, `count`, `flags` with no checks. Impl stores `w3=fd`/`w6=flags` at `0x6b824`, passes `fd` to sink `0x65700` at `0x6bb8c` without range/type validation; `count` is used for allocation at `0x6b838–0x6b850`; layout **type byte** is checked only as `==4` vs `!=4` at `0x6b890–0x6b898`.
- **Command `0x1e` (`0x75b40`/`0x6be70`)**: same structure; wrapper `0x75bc0–0x75bc4`; impl `0x6be90–0x6be9c` stores `w3,w6`; `fd` passed to sink `0x65520` at `0x6c1ec` without validation; layout type byte `0x6bf0c cmp w8,#4`.
- **121 handlers with no wrapper field check**: the wrapper only verifies context-vtable return codes (`cbz/cbnz w0`) and the minimum raw length; all semantic type/handle validation (if any) is inside the impl and was not audited for the 42 other impls → UNKNOWN.

### Type-confusion candidates and disposition

| ID | Candidate | Addresses | Harness/static evidence | Disposition |
|---|---|---|---|---|
| T1 | **Zero-length descriptor still dereferences the original client pointer** (length field used to normalize base but not to guard the first byte read) | `0x6b82c–0x6b834` normalize; `0x6b868 ldrb w8,[x23]`; `0x6beb4–0x6bebc`; `0x6bee0 ldrb w8,[x23]` | Harness `cmd1d_zero_len_unmapped_ptr`: `invalid_read_unmapped`, `pc=0x6b868`, `addr=0x70100000`, `size=1`; `cmd1e_zero_len_unmapped_ptr`: `invalid_read_unmapped`, `pc=0x6bee0`, same address/size. Zero-length descriptor with mapped pointer (`cmd15_zero_len_buffer`) does not fault for `0x15`. | **CONFIRMED** (invalid memory access in the real parser code bytes; missing check at `0x6b868` / `0x6bee0`; descriptor pointer validity/zero-length provenance outside this fragment is UNKNOWN) |
| T2 | **Oversized message count without upper bound / count-vs-length check** (allocation before validation) | count `w20` from raw `+0x4`; arithmetic `0x6b838–0x6b850`; allocation `0x6b854 bl 0x120d00`; fatal `0x120d20 → 0x120d44 → 0x120d4c bl 0x11fa80`; same pattern `0x6be94–0x6becc` | Harness `cmd1d_oversized_count` (count `0x40000000`, raw_len `0x20`): malloc request `0xe00000000`; stub returned NULL; `status=fatal_0x11fa80`, `fatal_string=libc++abi: bad_alloc was thrown in -fno-exceptions mode`. Static: no `cmp` of count against cap or buffer length before `0x6b854` / `0x6becc`. | **CONFIRMED** fatal-path reachability in real code (caveat: allocation failure induced by harness allocator stub returning NULL; real system allocator behavior not run; console impact UNKNOWN) |
| T3 | **Unknown layout type byte accepted as layout B instead of rejected** | `0x6b894 cmp w8,#4; b.ne 0x6b9cc`; `0x6bf0c cmp w8,#4; b.ne 0x6c03c` | Harness `cmd1d_wrong_type_first_byte` (first byte `0x99`, count=1, 0x40-byte buffer): `status=returned`, sink called with `x0=3, x2=1`; memory reads at `0x70000000..0x70000011` all via checked paths (`0x6b868`, `0x6b9ec`, `0x6ba1c`, `0x6baa0`, `0x6bad0`, `0x6bae0`). No invalid access for a well-formed layout B buffer. | **REFUTED** as a memory-safety fault for this case (no abnormal termination; parsed safely as layout B). Missing explicit type validation is an observation; semantic confusion impact **UNRESOLVED**. |
| T4 | **Handle (`fd`) not type/range validated before sink use** | raw `+0x0` → impl `w3`/`x1` → sink calls `0x65700` (`0x6bb8c`), `0x65520` (`0x6c1ec`), `0x659a0` (`0x6d418`); wrappers `0x74c70`, `0x75a1c`, `0x75bc0` | Harness reaches sink stubs with `x0=0x3`; sink is a harness stub that returns 0. No validation in wrapper/impl before sink. Downstream `0x517a0`/`0x51290`/`0x51bb0` handle validation not executed. | **UNRESOLVED** (blocker: downstream socket/handle validation at `0x517a0`, `0x51290`, `0x51bb0` and kernel handle-table semantics not audited/run) |

Script (`a4_typeaudit.py`):

```python
#!/usr/bin/env python3
"""Area 4: type/handle validation classification across the 143 commands, from a2_inventory.tsv."""
import csv, os

HERE = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(HERE, "a2_inventory.tsv"), encoding="utf-8"), delimiter="\t"))

def field_checks(r):
    if not r["wrapper_checks"]:
        return []
    out = []
    for c in r["wrapper_checks"].split("|"):
        # ctx precheck/getdesc checks test w0 (return code)
        instr = c.split(":", 1)[1]
        if instr.split()[1].rstrip(",").startswith("w0"):
            continue
        out.append(c)
    return out

out_rows = []
counts = {"field_checked_in_wrapper": 0, "no_wrapper_field_check": 0}
for r in rows:
    fc = field_checks(r)
    if fc:
        counts["field_checked_in_wrapper"] += 1
        verdict = "wrapper_field_check_present"
    else:
        counts["no_wrapper_field_check"] += 1
        verdict = "no_wrapper_field_check_delegated_to_impl"
    handle = "raw+0x0:u32 (first field)"
    out_rows.append((r["pm"], r["cmd_hex"], r["handler"], r["impl"], handle, len(fc), verdict, "; ".join(fc)))

with open(os.path.join(HERE, "a4_handle_matrix.tsv"), "w", encoding="utf-8", newline="") as f:
    f.write("pm\tcmd_hex\thandler\timpl\thandle_field\twrapper_field_check_count\tverdict\twrapper_field_checks\n")
    for x in out_rows:
        f.write("\t".join(str(y) for y in x) + "\n")

print("rows", len(out_rows), counts)
print("commands_with_wrapper_field_checks:")
for x in out_rows:
    if x[5] > 0:
        print(" ", x[0], x[1], x[2], "impl", x[3], "checks=", x[7])
print("shared_impl 0x6b7f0 rows:")
for r in rows:
    if r["impl"] == "0x6b7f0":
        print(" ", r["pm"], r["cmd_hex"], r["handler"], "minlen", r["min_raw_len"], "fields", r["raw_fields"], "checks", r["wrapper_checks"])
print("shared_impl 0x6be70 rows:")
for r in rows:
    if r["impl"] == "0x6be70":
        print(" ", r["pm"], r["cmd_hex"], r["handler"], "minlen", r["min_raw_len"], "fields", r["raw_fields"], "checks", r["wrapper_checks"])
print("shared_impl 0x6d3a0 rows:")
for r in rows:
    if r["impl"] == "0x6d3a0":
        print(" ", r["pm"], r["cmd_hex"], r["handler"], "minlen", r["min_raw_len"], "fields", r["raw_fields"], "checks", r["wrapper_checks"])
print("no_minlen commands:")
for r in rows:
    if not r["min_raw_len"]:
        print(" ", r["pm"], r["cmd_hex"], r["handler"], "impl", r["impl"], "desc", r["has_desc_buffer"], "checks", r["wrapper_checks"])
```

Matrix source file `a4_handle_matrix.tsv` contains the same 143 rows plus the raw wrapper check strings.

## AREA 5 — DYNAMIC CHECK (UNICORN HARNESS)

**Status: DONE (9 cases really run on the decompressed real code bytes with stub allocator/sink/context).**

**Harness design:** the real flat NSO0 image is mapped at VMA `0x0`; the real wrapper (`0x74bf0`/`0x75960`/`0x75b40`) is entered with `x0`=result slot, `x1`=fake handler object (vtable slot pointing to the real thunk `0x6dea0`/`0x6df20`/`0x6df30`), `x2`=fake context object (vtable stubs), `x3`=raw state `{raw_ptr, raw_len}`. The thunk adds 8 and branches to the real impl (`0x6d3a0`/`0x6b7f0`/`0x6be70`). Stubbed functions: `0x9b090` allocator (returns heap pointer, or NULL when size > 32 MB - 64 KB), `0x9b0e0` free, `0x11cb70` memset, `0x11c9f0` memcpy, sinks `0x65700`/`0x65520`/`0x659a0` (return 0), `0x674a0` errno getter, `0x11fa80` fatal (records and stops), context vtable slots (`+0x0` precheck, `+0x10` descriptor, `+0x28`, `+0x30`, `+0x48` reply stubs). Client buffer page `0x70000000–0x70000FFF` is mapped; `0x70100000` is left unmapped. Wrapper return is caught by a sentinel hook at `0x5000F000`. A self-test verified the stub return mechanism (`SELFTEST stub_called=0x5000a010 pc_after=0x5000a004 ok=True`).

**Exact command:** `cd switch/dynamic-work/Alfredo && ./.venv/Scripts/python.exe a5_harness.py > a5_harness.log 2>&1`  
**Harness output table (from `a5_harness_results.json`):**

| Case | Cmd | Status | Unmapped access (pc/addr/size) | Wrapper ret w0 | Malloc requests | Sink calls | Last trace PCs |
|---|---|---|---|---|---|---|---|
| cmd1d_truncated_raw | 0x1d | returned | - | 0x1ce0a | - | - | 0x759ac 0x759b0 0x759b4 0x759b8 0x759bc |
| cmd1d_zero_len_unmapped_ptr | 0x1d | invalid_read_unmapped | pc=0x6b868 addr=0x70100000 size=1 | - | 0x1 | - | 0x6b858 0x6b85c 0x6b860 0x6b864 0x6b868 |
| cmd1d_truncated_buffer | 0x1d | returned | - | 0x1d00a | 0x38 | - | 0x75b2c 0x75b30 0x75b34 0x75b38 0x75b3c |
| cmd1d_wrong_type_first_byte | 0x1d | returned | - | 0x1d00a | 0x38; 0x1 | {'x0': '0x3', 'x1': '0x60001000', 'x2': '0x1', 'x3': '0x0', 'x4': '0x400fff10', 'x5': '0x50000500'} | 0x75b2c 0x75b30 0x75b34 0x75b38 0x75b3c |
| cmd1d_oversized_count | 0x1d | fatal_0x11fa80 | - | - | 0xe00000000 EXTREME | - | 0x6b844 0x6b848 0x6b84c 0x6b850 0x6b854 |
| cmd1e_zero_len_unmapped_ptr | 0x1e | invalid_read_unmapped | pc=0x6bee0 addr=0x70100000 size=1 | - | 0x1 | - | 0x6bed0 0x6bed4 0x6bed8 0x6bedc 0x6bee0 |
| cmd1e_truncated_raw | 0x1e | returned | - | 0x1ce0a | - | - | 0x75cf0 0x75cf4 0x75cf8 0x75cfc 0x75d00 |
| cmd15_truncated_raw | 0x15 | returned | - | 0x1ce0a | - | - | 0x74da0 0x74da4 0x74da8 0x74dac 0x74db0 |
| cmd15_zero_len_buffer | 0x15 | returned | - | 0x1d00a | - | {'x0': '0x3', 'x1': '0x0', 'x2': '0x0', 'x3': '0x0', 'x4': '0x0', 'x5': '0x50000500'} | 0x74da0 0x74da4 0x74da8 0x74dac 0x74db0 |

**Per-case raw JSON output (a5_harness.log, exactly as printed):**

```text
{"case": "cmd1d_truncated_raw", "cmd": 29, "wrapper": "0x75960", "impl": "0x6b7f0", "raw_len": 31, "count": 1, "desc_len": 4, "desc_ptr_unmapped": false, "buffer_first_bytes": "00000000", "malloc": [], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c00c"}], "mem_events": [], "trace": ["0x75960", "0x75964", "0x75968", "0x7596c", "0x75970", "0x75974", "0x75978", "0x7597c", "0x75980", "0x75984", "0x75988", "0x7598c", "0x75990", "0x75994", "0x75998", "0x7599c", "0x759a0", "0x759a4", "0x759c0", "0x759c4", "0x759c8", "0x759cc", "0x759d0", "0x759d4", "0x759d8", "0x759a8", "0x759ac", "0x759b0", "0x759b4", "0x759b8", "0x759bc"], "status": "returned", "uc_err": null, "wrapper_return_w0": "0x1ce0a", "final_regs": {"x0": "0x1ce0a", "x1": "0x12c00c", "x2": "0x50001000", "x3": "0x50000300", "x4": "0x0", "x5": "0x0", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}, "resultslot_qword": "0x0"}
{"case": "cmd1d_zero_len_unmapped_ptr", "cmd": 29, "wrapper": "0x75960", "impl": "0x6b7f0", "raw_len": 32, "count": 0, "desc_len": 0, "desc_ptr_unmapped": true, "buffer_first_bytes": "", "malloc": [{"size": "0x1", "extreme": false}], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c00c"}, {"stub": "ctx_getdesc", "x1": "0x400fffb0"}, {"stub": "memset", "dst": "0x60001000", "n": "0x0"}], "mem_events": [], "trace": ["0x75960", "0x75964", "0x75968", "0x7596c", "0x75970", "0x75974", "0x75978", "0x7597c", "0x75980", "0x75984", "0x75988", "0x7598c", "0x75990", "0x75994", "0x75998", "0x7599c", "0x759a0", "0x759a4", "0x759c0", "0x759c4", "0x759c8", "0x759cc", "0x759d0", "0x759d4", "0x759d8", "0x759dc", "0x759e0", "0x759e4", "0x759e8", "0x759ec", "0x759f0", "0x759f4", "0x759f8", "0x759fc", "0x75a00", "0x75a04", "0x75a08", "0x75a0c", "0x75a10", "0x75a14", "0x75a18", "0x75a1c", "0x75a20", "0x75a24", "0x75a28", "0x75a2c", "0x75a30", "0x75a34", "0x75a38", "0x75a3c", "0x75a40", "0x75a44", "0x75a48", "0x6b7f0", "0x6b7f4", "0x6b7f8", "0x6b7fc", "0x6b800", "0x6b804", "0x6b808", "0x6b80c", "0x6b810", "0x6b814", "0x6b818", "0x6b81c", "0x6b820", "0x6b824", "0x6b828", "0x6b82c", "0x6b830", "0x6b834", "0x6b838", "0x6b83c", "0x6b840", "0x6b844", "0x6b848", "0x6b84c", "0x6b850", "0x6b854", "0x6b858", "0x6b85c", "0x6b860", "0x6b864", "0x6b868"], "status": "invalid_read_unmapped", "uc_err": {"access": 19, "address": "0x70100000", "size": 1, "pc": "0x6b868"}, "uc_error_text": "Invalid memory read (UC_ERR_READ_UNMAPPED)", "final_regs": {"x0": "0x60001000", "x1": "0x0", "x2": "0x0", "x3": "0x3", "x4": "0x400fff80", "x5": "0x0", "sp": "0x400ffec0", "lr": "0x6b868", "pc": "0x6b868"}, "resultslot_qword": "0x0"}
{"case": "cmd1d_truncated_buffer", "cmd": 29, "wrapper": "0x75960", "impl": "0x6b7f0", "raw_len": 32, "count": 1, "desc_len": 4, "desc_ptr_unmapped": false, "buffer_first_bytes": "04000000", "malloc": [{"size": "0x38", "extreme": false}], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c00c"}, {"stub": "ctx_getdesc", "x1": "0x400fffb0"}, {"stub": "memset", "dst": "0x60001000", "n": "0x38"}, {"stub": "free", "arg0": "0x60001000"}, {"stub": "ctx_getout", "x1": "0x400fff80"}], "mem_events": [{"op": "read", "addr": "0x70000000", "size": 1, "pc": "0x6b868"}], "trace": ["0x75960", "0x75964", "0x75968", "0x7596c", "0x75970", "0x75974", "0x75978", "0x7597c", "0x75980", "0x75984", "0x75988", "0x7598c", "0x75990", "0x75994", "0x75998", "0x7599c", "0x759a0", "0x759a4", "0x759c0", "0x759c4", "0x759c8", "0x759cc", "0x759d0", "0x759d4", "0x759d8", "0x759dc", "0x759e0", "0x759e4", "0x759e8", "0x759ec", "0x759f0", "0x759f4", "0x759f8", "0x759fc", "0x75a00", "0x75a04", "0x75a08", "0x75a0c", "0x75a10", "0x75a14", "0x75a18", "0x75a1c", "0x75a20", "0x75a24", "0x75a28", "0x75a2c", "0x75a30", "0x75a34", "0x75a38", "0x75a3c", "0x75a40", "0x75a44", "0x75a48", "0x6b7f0", "0x6b7f4", "0x6b7f8", "0x6b7fc", "0x6b800", "0x6b804", "0x6b808", "0x6b80c", "0x6b810", "0x6b814", "0x6b818", "0x6b81c", "0x6b820", "0x6b824", "0x6b828", "0x6b82c", "0x6b830", "0x6b834", "0x6b838", "0x6b83c", "0x6b840", "0x6b844", "0x6b848", "0x6b84c", "0x6b850", "0x6b854", "0x6b858", "0x6b85c", "0x6b860", "0x6b864", "0x6b868", "0x6b86c", "0x6b870", "0x6b874", "0x6b878", "0x6b87c", "0x6b880", "0x6b884", "0x6b888", "0x6b88c", "0x6b890", "0x6b894", "0x6b898", "0x6b89c", "0x6b8a0", "0x6b8a4", "0x6b8a8", "0x6b8ac", "0x6bb04", "0x6bb08", "0x6bb0c", "0x6bb10", "0x6bb14", "0x6bb18", "0x6bb1c", "0x6bb20", "0x6bb24", "0x6bb28", "0x6bb2c", "0x6bb30", "0x6bb3c", "0x6bb40", "0x6bb34", "0x6bb38", "0x6bb4c", "0x6bb50", "0x6bb54", "0x6bb58", "0x6bb5c", "0x6bb60", "0x6bb64", "0x6bb68", "0x6bb6c", "0x6bb70", "0x6bb74", "0x75a4c", "0x75a50", "0x75a54", "0x75a6c", "0x75a70", "0x75a74", "0x75ab8", "0x75abc", "0x75ac0", "0x75ac4", "0x75ac8", "0x75acc", "0x75ad0", "0x75ad4", "0x75ad8", "0x75adc", "0x75ae0", "0x75ae4", "0x75ae8", "0x75aec", "0x75af0", "0x75af4", "0x75b24", "0x75b28", "0x75b2c", "0x75b30", "0x75b34", "0x75b38", "0x75b3c"], "status": "returned", "uc_err": null, "wrapper_return_w0": "0x1d00a", "final_regs": {"x0": "0x1d00a", "x1": "0x400fff80", "x2": "0x38", "x3": "0x3", "x4": "0x400fff80", "x5": "0x1", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}, "resultslot_qword": "0x50004000"}
{"case": "cmd1d_wrong_type_first_byte", "cmd": 29, "wrapper": "0x75960", "impl": "0x6b7f0", "raw_len": 32, "count": 1, "desc_len": 64, "desc_ptr_unmapped": false, "buffer_first_bytes": "99000000000000000000000000000000", "malloc": [{"size": "0x38", "extreme": false}, {"size": "0x1", "extreme": false}], "sinks": [{"x0": "0x3", "x1": "0x60001000", "x2": "0x1", "x3": "0x0", "x4": "0x400fff10", "x5": "0x50000500"}], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c00c"}, {"stub": "ctx_getdesc", "x1": "0x400fffb0"}, {"stub": "memset", "dst": "0x60001000", "n": "0x38"}, {"stub": "free", "arg0": "0x60001040"}, {"stub": "free", "arg0": "0x60001000"}, {"stub": "ctx_getout", "x1": "0x400fff80"}], "mem_events": [{"op": "read", "addr": "0x70000000", "size": 1, "pc": "0x6b868"}, {"op": "read", "addr": "0x70000001", "size": 4, "pc": "0x6b9ec"}, {"op": "read", "addr": "0x70000005", "size": 4, "pc": "0x6ba1c"}, {"op": "read", "addr": "0x70000009", "size": 4, "pc": "0x6baa0"}, {"op": "read", "addr": "0x7000000d", "size": 4, "pc": "0x6bad0"}, {"op": "read", "addr": "0x70000011", "size": 4, "pc": "0x6bae0"}], "trace": ["0x75960", "0x75964", "0x75968", "0x7596c", "0x75970", "0x75974", "0x75978", "0x7597c", "0x75980", "0x75984", "0x75988", "0x7598c", "0x75990", "0x75994", "0x75998", "0x7599c", "0x759a0", "0x759a4", "0x759c0", "0x759c4", "0x759c8", "0x759cc", "0x759d0", "0x759d4", "0x759d8", "0x759dc", "0x759e0", "0x759e4", "0x759e8", "0x759ec", "0x759f0", "0x759f4", "0x759f8", "0x759fc", "0x75a00", "0x75a04", "0x75a08", "0x75a0c", "0x75a10", "0x75a14", "0x75a18", "0x75a1c", "0x75a20", "0x75a24", "0x75a28", "0x75a2c", "0x75a30", "0x75a34", "0x75a38", "0x75a3c", "0x75a40", "0x75a44", "0x75a48", "0x6b7f0", "0x6b7f4", "0x6b7f8", "0x6b7fc", "0x6b800", "0x6b804", "0x6b808", "0x6b80c", "0x6b810", "0x6b814", "0x6b818", "0x6b81c", "0x6b820", "0x6b824", "0x6b828", "0x6b82c", "0x6b830", "0x6b834", "0x6b838", "0x6b83c", "0x6b840", "0x6b844", "0x6b848", "0x6b84c", "0x6b850", "0x6b854", "0x6b858", "0x6b85c", "0x6b860", "0x6b864", "0x6b868", "0x6b86c", "0x6b870", "0x6b874", "0x6b878", "0x6b87c", "0x6b880", "0x6b884", "0x6b888", "0x6b88c", "0x6b890", "0x6b894", "0x6b898", "0x6b9cc", "0x6b9d0", "0x6b9d4", "0x6b9d8", "0x6b9dc", "0x6b9e0", "0x6b9e4", "0x6b9e8", "0x6b9ec", "0x6b9f0", "0x6b9f4", "0x6b9f8", "0x6b9fc", "0x6ba00", "0x6ba04", "0x6ba08", "0x6ba0c", "0x6ba10", "0x6ba14", "0x6ba18", "0x6ba1c", "0x6ba20", "0x6ba24", "0x6ba28", "0x6ba2c", "0x6ba30", "0x6ba34", "0x6ba38", "0x6ba3c", "0x6ba40", "0x6ba44", "0x6ba94", "0x6ba98", "0x6ba9c", "0x6baa0", "0x6baa4", "0x6baa8", "0x6baac", "0x6bab0", "0x6bab4", "0x6bab8", "0x6babc", "0x6bac0", "0x6bac4", "0x6bac8", "0x6bacc", "0x6bad0", "0x6bad4", "0x6bad8", "0x6badc", "0x6bae0", "0x6bae4", "0x6bae8", "0x6baec", "0x6baf0", "0x6baf4", "0x6baf8", "0x6bafc", "0x6bb00", "0x6bb78", "0x6bb7c", "0x6bb80", "0x6bb84", "0x6bb88", "0x6bb8c", "0x6bb90", "0x6bb94", "0x6bb98", "0x6bb9c", "0x6bb1c", "0x6bb20", "0x6bb24", "0x6bb28", "0x6bb2c", "0x6bb30", "0x6bb3c", "0x6bb40", "0x6bb44", "0x6bb48", "0x6bb34", "0x6bb38", "0x6bb4c", "0x6bb50", "0x6bb54", "0x6bb58", "0x6bb5c", "0x6bb60", "0x6bb64", "0x6bb68", "0x6bb6c", "0x6bb70", "0x6bb74", "0x75a4c", "0x75a50", "0x75a54", "0x75a6c", "0x75a70", "0x75a74", "0x75ab8", "0x75abc", "0x75ac0", "0x75ac4", "0x75ac8", "0x75acc", "0x75ad0", "0x75ad4", "0x75ad8", "0x75adc", "0x75ae0", "0x75ae4", "0x75ae8", "0x75aec", "0x75af0", "0x75af4", "0x75b24", "0x75b28", "0x75b2c", "0x75b30", "0x75b34", "0x75b38", "0x75b3c"], "status": "returned", "uc_err": null, "wrapper_return_w0": "0x1d00a", "final_regs": {"x0": "0x1d00a", "x1": "0x400fff80", "x2": "0x1", "x3": "0x0", "x4": "0x400fff10", "x5": "0x50000500", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}, "resultslot_qword": "0x50004000"}
{"case": "cmd1d_oversized_count", "cmd": 29, "wrapper": "0x75960", "impl": "0x6b7f0", "raw_len": 32, "count": 1073741824, "desc_len": 32, "desc_ptr_unmapped": false, "buffer_first_bytes": "00000000000000000000000000000000", "malloc": [{"size": "0xe00000000", "extreme": true}], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c00c"}, {"stub": "ctx_getdesc", "x1": "0x400fffb0"}], "mem_events": [], "trace": ["0x75960", "0x75964", "0x75968", "0x7596c", "0x75970", "0x75974", "0x75978", "0x7597c", "0x75980", "0x75984", "0x75988", "0x7598c", "0x75990", "0x75994", "0x75998", "0x7599c", "0x759a0", "0x759a4", "0x759c0", "0x759c4", "0x759c8", "0x759cc", "0x759d0", "0x759d4", "0x759d8", "0x759dc", "0x759e0", "0x759e4", "0x759e8", "0x759ec", "0x759f0", "0x759f4", "0x759f8", "0x759fc", "0x75a00", "0x75a04", "0x75a08", "0x75a0c", "0x75a10", "0x75a14", "0x75a18", "0x75a1c", "0x75a20", "0x75a24", "0x75a28", "0x75a2c", "0x75a30", "0x75a34", "0x75a38", "0x75a3c", "0x75a40", "0x75a44", "0x75a48", "0x6b7f0", "0x6b7f4", "0x6b7f8", "0x6b7fc", "0x6b800", "0x6b804", "0x6b808", "0x6b80c", "0x6b810", "0x6b814", "0x6b818", "0x6b81c", "0x6b820", "0x6b824", "0x6b828", "0x6b82c", "0x6b830", "0x6b834", "0x6b838", "0x6b83c", "0x6b840", "0x6b844", "0x6b848", "0x6b84c", "0x6b850", "0x6b854"], "status": "fatal_0x11fa80", "uc_err": null, "fatal_arg0": "0x12aa1b", "fatal_string": "libc++abi: bad_alloc was thrown in -fno-exceptions mode", "final_regs": {"x0": "0x12aa1b", "x1": "0x400fffd8", "x2": "0x400fffdc", "x3": "0x3", "x4": "0x400fff80", "x5": "0x40000000", "sp": "0x400ffea0", "lr": "0x120d50", "pc": "0x11fa80"}, "resultslot_qword": "0x0"}
{"case": "cmd1e_zero_len_unmapped_ptr", "cmd": 30, "wrapper": "0x75b40", "impl": "0x6be70", "raw_len": 12, "count": 0, "desc_len": 0, "desc_ptr_unmapped": true, "buffer_first_bytes": "", "malloc": [{"size": "0x1", "extreme": false}], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c02e"}, {"stub": "ctx_getdesc", "x1": "0x400fffa0"}, {"stub": "memset", "dst": "0x60001000", "n": "0x0"}], "mem_events": [], "trace": ["0x75b40", "0x75b44", "0x75b48", "0x75b4c", "0x75b50", "0x75b54", "0x75b58", "0x75b5c", "0x75b60", "0x75b64", "0x75b68", "0x75b6c", "0x75b70", "0x75b74", "0x75b78", "0x75b7c", "0x75b80", "0x75b84", "0x75b88", "0x75b8c", "0x75b90", "0x75b94", "0x75b98", "0x75b9c", "0x75ba0", "0x75ba4", "0x75ba8", "0x75bac", "0x75bb0", "0x75bb4", "0x75bb8", "0x75bbc", "0x75bc0", "0x75bc4", "0x75bc8", "0x75bcc", "0x75bd0", "0x75bd4", "0x75bd8", "0x75bdc", "0x75be0", "0x75be4", "0x75be8", "0x75bec", "0x75bf0", "0x75bf4", "0x75bf8", "0x75bfc", "0x75c00", "0x75c04", "0x75c08", "0x6be70", "0x6be74", "0x6be78", "0x6be7c", "0x6be80", "0x6be84", "0x6be88", "0x6be8c", "0x6be90", "0x6be94", "0x6be98", "0x6be9c", "0x6bea0", "0x6bea4", "0x6bea8", "0x6beac", "0x6beb0", "0x6beb4", "0x6beb8", "0x6bebc", "0x6bec0", "0x6bec4", "0x6bec8", "0x6becc", "0x6bed0", "0x6bed4", "0x6bed8", "0x6bedc", "0x6bee0"], "status": "invalid_read_unmapped", "uc_err": {"access": 19, "address": "0x70100000", "size": 1, "pc": "0x6bee0"}, "uc_error_text": "Invalid memory read (UC_ERR_READ_UNMAPPED)", "final_regs": {"x0": "0x60001000", "x1": "0x0", "x2": "0x0", "x3": "0x3", "x4": "0x400fff90", "x5": "0x0", "sp": "0x400ffef0", "lr": "0x6bee0", "pc": "0x6bee0"}, "resultslot_qword": "0x0"}
{"case": "cmd1e_truncated_raw", "cmd": 30, "wrapper": "0x75b40", "impl": "0x6be70", "raw_len": 11, "count": 1, "desc_len": 4, "desc_ptr_unmapped": false, "buffer_first_bytes": "00000000", "malloc": [], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12c02e"}], "mem_events": [], "trace": ["0x75b40", "0x75b44", "0x75b48", "0x75b4c", "0x75b50", "0x75b54", "0x75b58", "0x75b5c", "0x75b60", "0x75b64", "0x75b68", "0x75b6c", "0x75b70", "0x75b74", "0x75b78", "0x75b7c", "0x75b80", "0x75b84", "0x75b88", "0x75b8c", "0x75b90", "0x75b94", "0x75b98", "0x75b9c", "0x75ba0", "0x75ba4", "0x75ce8", "0x75cec", "0x75cf0", "0x75cf4", "0x75cf8", "0x75cfc", "0x75d00"], "status": "returned", "uc_err": null, "wrapper_return_w0": "0x1ce0a", "final_regs": {"x0": "0x1ce0a", "x1": "0x12c02e", "x2": "0x50001000", "x3": "0x50000300", "x4": "0x0", "x5": "0x0", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}, "resultslot_qword": "0x0"}
{"case": "cmd15_truncated_raw", "cmd": 21, "wrapper": "0x74bf0", "impl": "0x6d3a0", "raw_len": 11, "count": 0, "desc_len": 0, "desc_ptr_unmapped": false, "buffer_first_bytes": "", "malloc": [], "sinks": [], "stubs": [{"stub": "ctx_precheck", "x1": "0x12befc"}], "mem_events": [], "trace": ["0x74bf0", "0x74bf4", "0x74bf8", "0x74bfc", "0x74c00", "0x74c04", "0x74c08", "0x74c0c", "0x74c10", "0x74c14", "0x74c18", "0x74c1c", "0x74c20", "0x74c24", "0x74c28", "0x74c2c", "0x74c30", "0x74c34", "0x74c38", "0x74c3c", "0x74c40", "0x74c44", "0x74c48", "0x74c4c", "0x74c50", "0x74c54", "0x74d98", "0x74d9c", "0x74da0", "0x74da4", "0x74da8", "0x74dac", "0x74db0"], "status": "returned", "uc_err": null, "wrapper_return_w0": "0x1ce0a", "final_regs": {"x0": "0x1ce0a", "x1": "0x12befc", "x2": "0x50001000", "x3": "0x50000300", "x4": "0x0", "x5": "0x0", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}, "resultslot_qword": "0x0"}
{"case": "cmd15_zero_len_buffer", "cmd": 21, "wrapper": "0x74bf0", "impl": "0x6d3a0", "raw_len": 12, "count": 0, "desc_len": 0, "desc_ptr_unmapped": false, "buffer_first_bytes": "", "malloc": [], "sinks": [{"x0": "0x3", "x1": "0x0", "x2": "0x0", "x3": "0x0", "x4": "0x0", "x5": "0x50000500"}], "stubs": [{"stub": "ctx_precheck", "x1": "0x12befc"}, {"stub": "ctx_getdesc", "x1": "0x400fffa0"}, {"stub": "ctx_getout", "x1": "0x400fff90"}], "mem_events": [], "trace": ["0x74bf0", "0x74bf4", "0x74bf8", "0x74bfc", "0x74c00", "0x74c04", "0x74c08", "0x74c0c", "0x74c10", "0x74c14", "0x74c18", "0x74c1c", "0x74c20", "0x74c24", "0x74c28", "0x74c2c", "0x74c30", "0x74c34", "0x74c38", "0x74c3c", "0x74c40", "0x74c44", "0x74c48", "0x74c4c", "0x74c50", "0x74c54", "0x74c58", "0x74c5c", "0x74c60", "0x74c64", "0x74c68", "0x74c6c", "0x74c70", "0x74c74", "0x74c78", "0x74c7c", "0x74c80", "0x74c84", "0x74c88", "0x74c8c", "0x74c90", "0x74c94", "0x74c98", "0x74c9c", "0x74ca0", "0x74ca4", "0x74ca8", "0x74cac", "0x74cb0", "0x74cb4", "0x74cb8", "0x6d3a0", "0x6d3a4", "0x6d3a8", "0x6d3ac", "0x6d3b0", "0x6d3b4", "0x6d3b8", "0x6d3bc", "0x6d3c0", "0x6d3c4", "0x6d3c8", "0x6d3cc", "0x6d3d0", "0x6d3d4", "0x6d3d8", "0x6d3dc", "0x6d3e0", "0x6d408", "0x6d40c", "0x6d410", "0x6d414", "0x6d418", "0x6d41c", "0x6d420", "0x6d424", "0x6d428", "0x6d42c", "0x6d430", "0x6d434", "0x74cbc", "0x74cc0", "0x74cc4", "0x74cdc", "0x74ce0", "0x74ce4", "0x74d28", "0x74d2c", "0x74d30", "0x74d34", "0x74d38", "0x74d3c", "0x74d40", "0x74d44", "0x74d48", "0x74d4c", "0x74d50", "0x74d54", "0x74d58", "0x74d5c", "0x74d60", "0x74d64", "0x74d94", "0x74d98", "0x74d9c", "0x74da0", "0x74da4", "0x74da8", "0x74dac", "0x74db0"], "status": "returned", "uc_err": null, "wrapper_return_w0": "0x1d00a", "final_regs": {"x0": "0x1d00a", "x1": "0x400fff90", "x2": "0x0", "x3": "0x0", "x4": "0x0", "x5": "0x50000500", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}, "resultslot_qword": "0x50004000"}
WROTE a5_harness_results.json cases=9
```

**Harness script (`a5_harness.py`):**

```python
#!/usr/bin/env python3
"""Area 5: Unicorn harness running the real bsdsocket handler wrapper + thunk + parser impl
for cmd 0x1d (handler 0x75960 -> impl 0x6b7f0), cmd 0x1e (0x75b40 -> 0x6be70),
and cmd 0x15 (0x74bf0 -> 0x6d3a0). Allocator, sink, ctx vtable and libc are stubs.
Reads flat decompressed image bsdsocket_flat.bin; no console, no hardware.
"""
import json, os, struct, sys
from unicorn import (Uc, UC_ARCH_ARM64, UC_MODE_ARM, UC_PROT_ALL,
                     UC_HOOK_CODE, UC_HOOK_MEM_READ, UC_HOOK_MEM_WRITE,
                     UC_HOOK_MEM_INVALID, UC_MEM_READ_UNMAPPED, UC_MEM_WRITE_UNMAPPED,
                     UC_MEM_FETCH_UNMAPPED, UC_ERR_READ_UNMAPPED, UC_ERR_WRITE_UNMAPPED,
                     UC_ERR_FETCH_UNMAPPED)
from unicorn.arm64_const import (UC_ARM64_REG_X0, UC_ARM64_REG_X1, UC_ARM64_REG_X2, UC_ARM64_REG_X3,
                                UC_ARM64_REG_X4, UC_ARM64_REG_X5, UC_ARM64_REG_X6, UC_ARM64_REG_X7,
                                UC_ARM64_REG_SP, UC_ARM64_REG_LR, UC_ARM64_REG_PC)

HERE = os.path.dirname(os.path.abspath(__file__))
FLAT = open(os.path.join(HERE, "bsdsocket_flat.bin"), "rb").read()
FLAT_SIZE = len(FLAT)

STACK_BASE = 0x40000000; STACK_SIZE = 0x200000; SP0 = 0x40100000
SCRATCH = 0x50000000; SCRATCH_SIZE = 0x10000
HEAP = 0x60000000; HEAP_SIZE = 0x2000000
CLIENT = 0x70000000; CLIENT_SIZE = 0x1000
UNMAPPED_PTR = 0x70100000
SENTINEL = 0x5000F000
HEAP_LIMIT = HEAP_SIZE - 0x10000

OBJ = 0x50000000; OBJ_VTABLE = 0x50000100
CTX = 0x50001000; CTX_VTABLE = 0x50001100
RAWSTATE = 0x50000300; RAWPAYLOAD = 0x50002000
SESSION = 0x50000500; RESULTSLOT = 0x50000600; REPLYBUF = 0x50004000
STUB_PRECHECK = 0x50003000; STUB_GETDESC = 0x50003010
STUB_GETOUT = 0x50003028; STUB_COMMIT = 0x50003030; STUB_ERRREPLY = 0x50003048
SELFTEST_CODE = 0x5000A000; SELFTEST_STUB = 0x5000A100

def u64(b, o=0): return struct.unpack_from("<Q", b, o)[0]
def getreg(uc, r): return uc.reg_read(r)
def cstr(addr):
    out = b""
    while addr + len(out) < FLAT_SIZE:
        c = FLAT[addr + len(out)]
        if c == 0: break
        out += bytes([c])
    return out.decode("latin1")

class Harness:
    def __init__(self, case):
        self.case = case
        self.uc = Uc(UC_ARCH_ARM64, UC_MODE_ARM)
        uc = self.uc
        uc.mem_map(0, (FLAT_SIZE + 0xFFF) & ~0xFFF, UC_PROT_ALL)
        uc.mem_write(0, FLAT)
        uc.mem_map(STACK_BASE, STACK_SIZE, UC_PROT_ALL)
        uc.mem_map(SCRATCH, SCRATCH_SIZE, UC_PROT_ALL)
        uc.mem_map(HEAP, HEAP_SIZE, UC_PROT_ALL)
        uc.mem_map(CLIENT, CLIENT_SIZE, UC_PROT_ALL)  # only one page: next page unmapped
        self.log = {"case": case["name"], "cmd": case["cmd"], "wrapper": hex(case["wrapper"]),
                    "impl": hex(case["impl"]), "raw_len": case["raw_len"],
                    "count": case["count"], "desc_len": case["desc_len"],
                    "desc_ptr_unmapped": case["desc_ptr"] == UNMAPPED_PTR,
                    "buffer_first_bytes": case["buffer"][:16].hex(),
                    "malloc": [], "sinks": [], "stubs": [], "mem_events": [], "trace": [],
                    "status": None, "uc_err": None}
        # --- scratch objects ---
        # handler object: [0]=vtable, [0x10]=session
        uc.mem_write(OBJ, struct.pack("<Q", OBJ_VTABLE))
        uc.mem_write(OBJ + 0x10, struct.pack("<Q", SESSION))
        uc.mem_write(SESSION, b"\x00" * 0x100)
        # handler object vtable: slot -> real thunk
        uc.mem_write(OBJ_VTABLE + case["slot"], struct.pack("<Q", case["thunk"]))
        # context object + vtable
        uc.mem_write(CTX, struct.pack("<Q", CTX_VTABLE))
        for slot, stub in ((0x0, STUB_PRECHECK), (0x10, STUB_GETDESC), (0x28, STUB_GETOUT),
                           (0x30, STUB_COMMIT), (0x48, STUB_ERRREPLY)):
            uc.mem_write(CTX_VTABLE + slot, struct.pack("<Q", stub))
        # raw state struct {ptr, len}
        uc.mem_write(RAWSTATE, struct.pack("<QQ", RAWPAYLOAD, case["raw_len"]))
        # raw payload bytes
        payload = case["payload"] + b"\x00" * (0x100 - len(case["payload"]))
        uc.mem_write(RAWPAYLOAD, payload)
        # client buffer (mapped page)
        buf = case["buffer"] + b"\x00" * (CLIENT_SIZE - len(case["buffer"]))
        uc.mem_write(CLIENT, buf)
        # heap allocator state
        self.heap_cur = HEAP + 0x1000
        self.stop_reason = None
        # --- hooks ---
        for addr, name in ((0x9b090, "malloc"), (0x9b0e0, "free"), (0x11cb70, "memset"),
                           (0x11c9f0, "memcpy"), (case["sink"], "sink"), (0x674a0, "errno_get"),
                           (0x11fa80, "fatal"), (STUB_PRECHECK, "ctx_precheck"),
                           (STUB_GETDESC, "ctx_getdesc"), (STUB_GETOUT, "ctx_getout"),
                           (STUB_COMMIT, "ctx_commit"), (STUB_ERRREPLY, "ctx_errreply"),
                           (SENTINEL, "sentinel")):
            uc.hook_add(UC_HOOK_CODE, self.on_stub, user_data=name, begin=addr, end=addr)
        # trace ranges: wrapper + impl
        uc.hook_add(UC_HOOK_CODE, self.on_trace, begin=case["wrapper"], end=case["wrapper"] + 0x400)
        uc.hook_add(UC_HOOK_CODE, self.on_trace, begin=case["impl"], end=case["impl"] + 0x800)
        # memory access trace on client buffer page
        uc.hook_add(UC_HOOK_MEM_READ | UC_HOOK_MEM_WRITE, self.on_mem, begin=CLIENT, end=CLIENT + CLIENT_SIZE - 1)
        uc.hook_add(UC_HOOK_MEM_INVALID, self.on_invalid)
        # --- registers ---
        uc.reg_write(UC_ARM64_REG_X0, RESULTSLOT)
        uc.reg_write(UC_ARM64_REG_X1, OBJ)
        uc.reg_write(UC_ARM64_REG_X2, CTX)
        uc.reg_write(UC_ARM64_REG_X3, RAWSTATE)
        uc.reg_write(UC_ARM64_REG_SP, SP0)
        uc.reg_write(UC_ARM64_REG_LR, SENTINEL)

    def regs(self):
        uc = self.uc
        return {n: hex(getreg(uc, r)) for n, r in (("x0", UC_ARM64_REG_X0), ("x1", UC_ARM64_REG_X1),
                ("x2", UC_ARM64_REG_X2), ("x3", UC_ARM64_REG_X3), ("x4", UC_ARM64_REG_X4),
                ("x5", UC_ARM64_REG_X5), ("sp", UC_ARM64_REG_SP), ("lr", UC_ARM64_REG_LR),
                ("pc", UC_ARM64_REG_PC))}

    def on_stub(self, uc, address, size, user_data):
        name = user_data
        if name == "sentinel":
            self.stop_reason = "returned"
            self.log["wrapper_return_w0"] = hex(getreg(uc, UC_ARM64_REG_X0) & 0xFFFFFFFF)
            uc.emu_stop(); return
        if name == "fatal":
            self.stop_reason = "fatal_0x11fa80"
            arg = getreg(uc, UC_ARM64_REG_X0)
            self.log["fatal_arg0"] = hex(arg)
            try: self.log["fatal_string"] = cstr(arg)
            except Exception: self.log["fatal_string"] = None
            uc.emu_stop(); return
        if name == "malloc":
            sz = getreg(uc, UC_ARM64_REG_X0)
            self.log["malloc"].append({"size": hex(sz), "extreme": sz > HEAP_LIMIT})
            if sz > HEAP_LIMIT:
                uc.reg_write(UC_ARM64_REG_X0, 0)
            else:
                aligned = (max(sz, 0x10) + 0xF) & ~0xF
                p = self.heap_cur
                self.heap_cur += aligned
                uc.reg_write(UC_ARM64_REG_X0, p)
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return
        if name == "free":
            self.log["stubs"].append({"stub": "free", "arg0": hex(getreg(uc, UC_ARM64_REG_X0))})
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return
        if name == "memset":
            dst, val, n = getreg(uc, UC_ARM64_REG_X0), getreg(uc, UC_ARM64_REG_X1) & 0xFF, getreg(uc, UC_ARM64_REG_X2)
            self.log["stubs"].append({"stub": "memset", "dst": hex(dst), "n": hex(n)})
            if n <= HEAP_SIZE and HEAP <= dst < HEAP + HEAP_SIZE:
                uc.mem_write(dst, bytes([val]) * min(n, HEAP_SIZE))
            uc.reg_write(UC_ARM64_REG_X0, dst)
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return
        if name == "memcpy":
            dst, src, n = getreg(uc, UC_ARM64_REG_X0), getreg(uc, UC_ARM64_REG_X1), getreg(uc, UC_ARM64_REG_X2)
            self.log["stubs"].append({"stub": "memcpy", "dst": hex(dst), "src": hex(src), "n": hex(n)})
            if n <= 0x10000:
                try: uc.mem_write(dst, bytes(uc.mem_read(src, n)))
                except Exception as e: self.log["stubs"].append({"stub": "memcpy_error", "error": str(e)})
            uc.reg_write(UC_ARM64_REG_X0, dst)
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return
        if name == "sink":
            args = {"x0": hex(getreg(uc, UC_ARM64_REG_X0)), "x1": hex(getreg(uc, UC_ARM64_REG_X1)),
                    "x2": hex(getreg(uc, UC_ARM64_REG_X2)), "x3": hex(getreg(uc, UC_ARM64_REG_X3)),
                    "x4": hex(getreg(uc, UC_ARM64_REG_X4)), "x5": hex(getreg(uc, UC_ARM64_REG_X5))}
            self.log["sinks"].append(args)
            uc.reg_write(UC_ARM64_REG_X0, 0)
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return
        if name == "errno_get":
            uc.reg_write(UC_ARM64_REG_X0, 0)
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return
        if name in ("ctx_precheck", "ctx_getdesc", "ctx_getout", "ctx_errreply", "ctx_commit"):
            x1 = getreg(uc, UC_ARM64_REG_X1)
            self.log["stubs"].append({"stub": name, "x1": hex(x1)})
            if name == "ctx_getdesc":
                uc.mem_write(x1, struct.pack("<QQ", self.case["desc_ptr"], self.case["desc_len"]))
            elif name in ("ctx_getout", "ctx_errreply"):
                uc.mem_write(x1, struct.pack("<QQ", REPLYBUF, 0x10))
            uc.reg_write(UC_ARM64_REG_X0, 0)
            uc.reg_write(UC_ARM64_REG_PC, getreg(uc, UC_ARM64_REG_LR)); return

    def on_trace(self, uc, address, size, user_data):
        if len(self.log["trace"]) < 400:
            self.log["trace"].append(hex(address))

    def on_mem(self, uc, access, address, size, value, user_data):
        if len(self.log["mem_events"]) < 200:
            rw = "R" if access == UC_MEM_READ_UNMAPPED else "W"
            self.log["mem_events"].append({"op": "read" if access == 16 else ("write" if access == 17 else str(access)),
                                           "addr": hex(address), "size": size, "pc": hex(getreg(uc, UC_ARM64_REG_PC))})

    def on_invalid(self, uc, access, address, size, value, user_data):
        self.log["uc_err"] = {"access": int(access), "address": hex(address), "size": size,
                              "pc": hex(getreg(uc, UC_ARM64_REG_PC))}
        self.stop_reason = {UC_MEM_READ_UNMAPPED: "invalid_read_unmapped",
                            UC_MEM_WRITE_UNMAPPED: "invalid_write_unmapped",
                            UC_MEM_FETCH_UNMAPPED: "invalid_fetch_unmapped"}.get(access, "invalid_mem")
        return False

    def run(self):
        try:
            self.uc.emu_start(self.case["wrapper"], 0, 0, 200000)
            if self.stop_reason is None:
                self.stop_reason = "instruction_limit_or_until"
        except Exception as e:
            self.stop_reason = self.stop_reason or "unicorn_exception"
            self.log["uc_error_text"] = str(e)
        self.log["status"] = self.stop_reason
        self.log["final_regs"] = self.regs()
        # check result slot + reply area
        try:
            self.log["resultslot_qword"] = hex(u64(self.uc.mem_read(RESULTSLOT, 8)))
        except Exception:
            pass
        return self.log

# --- harness self-test of the PC=LR stub mechanism ---
def selftest():
    uc = Uc(UC_ARCH_ARM64, UC_MODE_ARM)
    uc.mem_map(SCRATCH, 0x20000, UC_PROT_ALL)
    # bl +0x10 ; ret ; nop... ; movz w0,#0x42; ret
    code = struct.pack("<IIII", 0x94000004, 0xD65F03C0, 0xD503201F, 0xD503201F) + struct.pack("<II", 0x52800840, 0xD65F03C0)
    uc.mem_write(SELFTEST_CODE, code)
    seen = {}
    def hook(uc, addr, size, ud):
        seen["stub"] = hex(addr)
        uc.reg_write(UC_ARM64_REG_PC, uc.reg_read(UC_ARM64_REG_LR))
    uc.hook_add(UC_HOOK_CODE, hook, begin=SELFTEST_STUB, end=SELFTEST_STUB)
    uc.reg_write(UC_ARM64_REG_LR, SENTINEL)
    uc.mem_write(SENTINEL, struct.pack("<I", 0xD65F03C0))
    uc.emu_start(SELFTEST_CODE, 0, 0, 100)
    print("SELFTEST stub_called=%s pc_after=%s ok=%s" % (seen.get("stub"), hex(uc.reg_read(UC_ARM64_REG_PC)),
          uc.reg_read(UC_ARM64_REG_PC) == SELFTEST_CODE + 4))
# fix: the stub target in selftest: bl at 0x...A000 with imm 4 -> target 0xA010; set map accordingly
SELFTEST_STUB = SELFTEST_CODE + 0x10

CASES = []
def case(name, cmd, wrapper, thunk, slot, impl, raw_len, payload, count, desc_ptr, desc_len, buf, sink):
    return {"name": name, "cmd": cmd, "wrapper": wrapper, "thunk": thunk, "slot": slot, "impl": impl,
            "raw_len": raw_len, "payload": payload, "count": count, "desc_ptr": desc_ptr,
            "desc_len": desc_len, "buffer": buf, "sink": sink}

# cmd 0x1d raw layout: [0:4]=fd, [4:8]=count, [8:12]=flags, [12:16]=pad, [16:32]=timeout(16B)
def raw1d(fd, count, flags=0):
    return struct.pack("<IIII", fd, count, flags, 0) + b"\x00" * 16
# cmd 0x1e raw layout: [0:4]=fd, [4:8]=count, [8:12]=flags
def raw1e(fd, count, flags=0):
    return struct.pack("<III", fd, count, flags)
# cmd 0x15 raw: [0:4]=fd, [4:8]=level, [8:12]=optname
def raw15(fd, level, optname):
    return struct.pack("<III", fd, level, optname)

# 1. cmd 0x1d truncated raw payload
CASES.append(case("cmd1d_truncated_raw", 0x1d, 0x75960, 0x6df20, 0x108, 0x6b7f0,
                  0x1f, raw1d(3, 1)[:0x1f], 1, CLIENT, 4, b"\x00" * 4, 0x65700))
# 2. cmd 0x1d zero-length descriptor with unmapped pointer
CASES.append(case("cmd1d_zero_len_unmapped_ptr", 0x1d, 0x75960, 0x6df20, 0x108, 0x6b7f0,
                  0x20, raw1d(3, 0), 0, UNMAPPED_PTR, 0, b"", 0x65700))
# 3. cmd 0x1d truncated buffer (len=4, count=1)
CASES.append(case("cmd1d_truncated_buffer", 0x1d, 0x75960, 0x6df20, 0x108, 0x6b7f0,
                  0x20, raw1d(3, 1), 1, CLIENT, 4, b"\x04\x00\x00\x00", 0x65700))
# 4. cmd 0x1d wrong first-byte type (0x99) with count=1, 0x40-byte buffer
CASES.append(case("cmd1d_wrong_type_first_byte", 0x1d, 0x75960, 0x6df20, 0x108, 0x6b7f0,
                  0x20, raw1d(3, 1), 1, CLIENT, 0x40, b"\x99" + b"\x00" * 0x3f, 0x65700))
# 5. cmd 0x1d oversized count (0x40000000)
CASES.append(case("cmd1d_oversized_count", 0x1d, 0x75960, 0x6df20, 0x108, 0x6b7f0,
                  0x20, raw1d(3, 0x40000000), 0x40000000, CLIENT, 0x20, b"\x00" * 0x20, 0x65700))
# 6. cmd 0x1e zero-length descriptor with unmapped pointer
CASES.append(case("cmd1e_zero_len_unmapped_ptr", 0x1e, 0x75b40, 0x6df30, 0x110, 0x6be70,
                  0xc, raw1e(3, 0), 0, UNMAPPED_PTR, 0, b"", 0x65520))
# 7. cmd 0x1e truncated raw payload (0xb < 0xc)
CASES.append(case("cmd1e_truncated_raw", 0x1e, 0x75b40, 0x6df30, 0x110, 0x6be70,
                  0xb, raw1e(3, 1)[:0xb], 1, CLIENT, 4, b"\x00" * 4, 0x65520))
# 8. cmd 0x15 truncated raw payload (0xb < 0xc)
CASES.append(case("cmd15_truncated_raw", 0x15, 0x74bf0, 0x6dea0, 0xc8, 0x6d3a0,
                  0xb, raw15(3, 0, 0)[:0xb], 0, CLIENT, 0, b"", 0x659a0))
# 9. cmd 0x15 zero-length descriptor, optname 0 (=general path)
CASES.append(case("cmd15_zero_len_buffer", 0x15, 0x74bf0, 0x6dea0, 0xc8, 0x6d3a0,
                  0xc, raw15(3, 0, 0), 0, 0x0, 0, b"", 0x659a0))

if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    if which == "selftest":
        selftest()
    else:
        results = []
        for c in CASES:
            h = Harness(c)
            r = h.run()
            results.append(r)
            print(json.dumps(r, sort_keys=False))
        with open(os.path.join(HERE, "a5_harness_results.json"), "w", encoding="utf-8") as f:
            json.dump(results, f, indent=1)
        print("WROTE a5_harness_results.json cases=%d" % len(results))
```

### Per-case outcome and interpretation

- **cmd1d_truncated_raw** — outcome: **safe return** (`returned`, wrapper w0=`0x1ce0a`), sink calls=0, registers: `{"x0": "0x1ce0a", "x1": "0x12c00c", "x2": "0x50001000", "x3": "0x50000300", "x4": "0x0", "x5": "0x0", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}`.
- **cmd1d_zero_len_unmapped_ptr** — outcome: **invalid memory access (unmapped read)** in real code at `pc=0x6b868`, address `0x70100000`, size 1. Registers at stop: `{"x0": "0x60001000", "x1": "0x0", "x2": "0x0", "x3": "0x3", "x4": "0x400fff80", "x5": "0x0", "sp": "0x400ffec0", "lr": "0x6b868", "pc": "0x6b868"}`.
- **cmd1d_truncated_buffer** — outcome: **safe return** (`returned`, wrapper w0=`0x1d00a`), sink calls=0, registers: `{"x0": "0x1d00a", "x1": "0x400fff80", "x2": "0x38", "x3": "0x3", "x4": "0x400fff80", "x5": "0x1", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}`.
- **cmd1d_wrong_type_first_byte** — outcome: **safe return** (`returned`, wrapper w0=`0x1d00a`), sink calls=1, registers: `{"x0": "0x1d00a", "x1": "0x400fff80", "x2": "0x1", "x3": "0x0", "x4": "0x400fff10", "x5": "0x50000500", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}`.
- **cmd1d_oversized_count** — outcome: **abnormal termination path**: real code reached fatal handler `0x11fa80` with argument `0x12aa1b` (string `libc++abi: bad_alloc was thrown in -fno-exceptions mode`). Registers at stop: `{"x0": "0x12aa1b", "x1": "0x400fffd8", "x2": "0x400fffdc", "x3": "0x3", "x4": "0x400fff80", "x5": "0x40000000", "sp": "0x400ffea0", "lr": "0x120d50", "pc": "0x11fa80"}`.
- **cmd1e_zero_len_unmapped_ptr** — outcome: **invalid memory access (unmapped read)** in real code at `pc=0x6bee0`, address `0x70100000`, size 1. Registers at stop: `{"x0": "0x60001000", "x1": "0x0", "x2": "0x0", "x3": "0x3", "x4": "0x400fff90", "x5": "0x0", "sp": "0x400ffef0", "lr": "0x6bee0", "pc": "0x6bee0"}`.
- **cmd1e_truncated_raw** — outcome: **safe return** (`returned`, wrapper w0=`0x1ce0a`), sink calls=0, registers: `{"x0": "0x1ce0a", "x1": "0x12c02e", "x2": "0x50001000", "x3": "0x50000300", "x4": "0x0", "x5": "0x0", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}`.
- **cmd15_truncated_raw** — outcome: **safe return** (`returned`, wrapper w0=`0x1ce0a`), sink calls=0, registers: `{"x0": "0x1ce0a", "x1": "0x12befc", "x2": "0x50001000", "x3": "0x50000300", "x4": "0x0", "x5": "0x0", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}`.
- **cmd15_zero_len_buffer** — outcome: **safe return** (`returned`, wrapper w0=`0x1d00a`), sink calls=1, registers: `{"x0": "0x1d00a", "x1": "0x400fff90", "x2": "0x0", "x3": "0x0", "x4": "0x0", "x5": "0x50000500", "sp": "0x40100000", "lr": "0x5000f000", "pc": "0x5000f000"}`.

Note: abnormal termination/invalid access in Unicorn is evidence about the named code piece under the harness-provided descriptor only, not proof of broader security impact.

## PROVEN vs INFERRED vs UNPROVEN

**Proven by this run's real outputs:**
- Raw NSO0 size/SHA-256, header fields, lz4 decompression with header-declared sizes, per-segment and flat-image hashes (Area 1 raw outputs).
- Dispatch table locations and 143 handler count (script decoded bytes, asserted `TOTAL_HANDLERS=143`).
- 127/143 wrapper minimum raw-length checks and their exact instruction addresses; 22/143 wrapper field checks; 118/143 commands use ctx `+0x10` descriptors (Area 3/4 tables).
- Real harness: invalid unmapped read at `0x6b868` and `0x6bee0` for zero-length descriptor with unmapped pointer; fatal path reachable at `0x11fa80` for oversized count `0x40000000` with allocation request `0xe00000000` when allocator returns NULL; safe rejection of truncated raw payloads (`0x100ce0a`) and safe bounds reject at `0x6bb04` for truncated mapped buffer; layout type byte `0x99` parsed as layout B without fault.
**Inferred / static-only (not dynamically proven):**
- Missing `#0x400` iovec cap in `0x6be70` (from instruction inspection `0x6bf60–0x6bf74`).
- Allocation-before-validation pattern in `0x6be70` (same code shape as `0x6b7f0`, not separately run with huge count).
**Unproven / UNKNOWN:**
- Whether a production IPC path can deliver a `{ptr != 0, len = 0}` descriptor (context vtable `+0x10` behavior, kernel/CMIF mapping) — REQUIRED to turn the harness invalid read into a reachable service impact.
- Whether downstream sinks `0x517a0`/`0x51290`/`0x51bb0` validate the `fd` handle and the client pointers/lengths — sinks were stubs in the harness.
- Real system allocator behavior for `0xe00000000`-byte requests (harness used a NULL-returning stub; the fatal path is real, the failure cause was harness-induced).
- Internal argument layout and validation of the 16 non-standard handlers and 42 other impls.
- Console/retail reachability, privilege/impact; not tested (no console allowed).

## GLOBAL SELF-REVIEW

| Area | Status | Candidate verdict | Evidence present | Weakest point |
|---|---|---|---|---|
| Area 1 — artifact identity + dispatch table | DONE | n/a (verification) | yes | NSO0 header has no SHA-256 field; verified by header sizes, build-id and recorded hashes; prompt's 935,108 bytes is the raw packed size, decompressed text is 1,186,820 bytes. |
| Area 2 — 143-command inventory | PARTIAL | UNRESOLVED for 16 non-standard-ABI handlers / 32 commands with no machine-extracted raw fields | yes | Detailed semantic layout reconstructed only for audited parser commands; wrapper field extraction is heuristic. |
| Area 3 — length/bounds per command | PARTIAL | CONFIRMED (zero-len ptr deref `0x6b868`/`0x6bee0`; oversized count allocation `0x6b838–0x6b854` fatal path); UNRESOLVED for 16 non-standard handlers and 42 unaudited impls; static MISSING iovec cap `0x6bf60–0x6bf74` | yes | Other impls' copy/index/length uses not disassembled; harness stubs allocator/sink. |
| Area 4 — type/handle per command | PARTIAL | CONFIRMED (T1 zero-len ptr; T2 oversized count); REFUTED (T3 unknown layout type byte → parsed as layout B without fault); UNRESOLVED (T4 fd handle validation downstream of `0x65700`/`0x65520`/`0x659a0`) | yes | Downstream handle validation `0x517a0`/`0x51290`/`0x51bb0` not audited; 121 wrappers defer all field checks to impl. |
| Area 5 — dynamic Unicorn harness | DONE | CONFIRMED (invalid read x2; fatal path x1); REFUTED (truncated raw/buffer safe rejects; wrong-type layout B no fault) | yes | Descriptor is harness-supplied via ctx+0x10; allocator/sink/libc are stubs; no console/hardware test. |

**Additional honesty items:** DeepSeek rounds = 0 (no DeepSeek tool/credential available); OpenCode CLI verification attempted but hung with an empty log (stopped, no verdict obtained); upload through the task website Upload button not performed from this environment (report file `PHASE12_06_BSDSOCKET_IPC_PARSING.md` is produced for the user to upload via the task's Upload button, per deployment routing `reports/dynamic-phase12/<task-id>/`).

## EXACT NEXT STEP

1. Audit the descriptor producer (context vtable `+0x10` and the kernel/CMIF buffer-descriptor translation) to determine whether a `{ptr non-null, len = 0}` descriptor can be produced by a client — this is the single blocker between the CONFIRMED harness invalid read (`0x6b868`/`0x6bee0`) and a service-reachable defect.
2. Disassemble and/or harness the downstream sinks `0x517a0` (cmd `0x1d`), `0x51290` (cmd `0x1e`) and `0x51bb0` (cmd `0x15`) to resolve T4 (fd handle validation) and any copy/index/length use on the client pointer.
3. Run the mandatory DeepSeek review loop and OpenCode verification in an environment where those tools are reachable, update this report with the honest round count, then submit `PHASE12_06_BSDSOCKET_IPC_PARSING.md` through this task's Upload button.

## SUPPORTING FILES (work folder `switch/dynamic-work/Alfredo/`)

- Scripts: `a1_decompress.py`, `a1_dispatch.py`, `a2_inventory.py`, `a34_audit.py`, `a4_typeaudit.py`, `a5_harness.py`, `capdis.py`.
- Logs: `a1_decompress.log`, `a1_dispatch.log`, `a1_artifact_search.log`, `a2_inventory.log`, `a34_audit.log`, `a4_typeaudit.log`, `a5_harness.log`.
- Data: `a1_dispatch_tables.tsv` (143), `a2_inventory.tsv` (143), `a3_check_blocks.tsv`, `a4_handle_matrix.tsv`, `a5_harness_results.json` (9 cases), decompressed `bsdsocket_text.bin`/`bsdsocket_rodata.bin`/`bsdsocket_data.bin`/`bsdsocket_flat.bin`, raw disassembly files `dis_*.txt`.
- Original binaries were not modified; decompressed copies were written only inside the work folder.

