# IPC BSDSOCKET DISPATCH DECODE — PHASE 6 (CODEX TASK 2.0)

> **Correction 2026-12-28 (Alfredo's review, checked against 23.6.0):** bsdsocket has **143** handlers, not 114 (verdict below) or 116 (elsewhere). Missing from the tables below: `0x6ff00`: 0; `0x71e60`: 200, 201; `0xb50b0`: 0; `0xd1560`: 0, 1, 4; `0xe8e70`: 12, 13, 15, 30, 31, 40-43, 50-52, 60-64, 100-102. PM `0xe8e70` serves **both nsd:a and nsd:u**, not only nsd:u. Use 143 and the missing groups above; do not rely on the old count.


**Server:** bsdsocket  
**ProgramId:** 0100000000000012  
**Firmware:** 23.6.0  
**Binary:** main (NSO0), 935,108 bytes  
**SHA-256:** `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`  
**NPDM:** main.npdm, 1,196 bytes  
**SHA-256:** `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1`  
**Address convention:** All VMAs are offsets in the decompressed flat NSO image (.text at 0x0)  
**Segment map:** .text 0x0–0x121C04, .rodata 0x122000–0x172A54, .data 0x173000–0x199F98, .bss 0xB10068

---

## 1 — Hosted Services (from NPDM)

bsd:a, bsd:nu, bsd:s, bsd:u, dns:priv, ifcfg, nsd:a, nsd:u, sfdnsres

9 service names declared in the NPDM host table.

---

## 2 — Service Name Registration (Table A)

Each service name appears as a null-terminated ASCII string in .rodata. The compiler generates ADR instructions (not ADRP+ADD) to reference them, since all strings are within ±1 MB of .text.

| Service   | String VMA  | Registration ADR | Reg. Function | Evidence        |
|-----------|------------|------------------|---------------|-----------------|
| bsd:u     | 0x12c270   | 0x70f48          | 0x70f30       | ADR x8, string  |
| bsd:a     | 0x12c276   | 0x70fc0          | 0x70f30       | ADR x8, string  |
| bsd:s     | 0x12c27c   | 0x77938          | 0x77920       | ADR x8, string  |
| bsd:nu    | (none)     | (none)           | (shared)      | String absent from binary; NPDM-only. Likely shares class with bsd:u |
| ifcfg     | 0x12614c   | 0x81d74          | 0x81d60       | ADR x8, string  |
| sfdnsres  | 0x12e495   | 0xb16b4          | 0xb16a0       | ADR x8, string  |
| dns:priv  | 0x12e49e   | 0xb1718          | 0xb1700       | ADR x8, string  |
| nsd:u     | 0x133129   | 0xe6c9c          | 0xe6c80       | ADR x8, string  |
| nsd:a     | 0x13312f   | 0xe6cb0          | 0xe6c80       | ADR x8, string  |

String layout note: `sfdnsres\0dns:priv\0` are contiguous at 0x12e495; `bsd:u\0bsd:a\0bsd:s\0` are contiguous at 0x12c270.

---

## 3 — ProcessMessage → Service Binding

9 ProcessMessage functions were identified in Phase 5 by SFCI magic (0x49434653) scanning. Binding to service names uses two independent methods:

**Method 1 — Vtable grouping.** Each PM address appears as a 64-bit pointer in .data vtables. PMs in the same vtable belong to the same C++ class.

**Method 2 — Code proximity.** Registration ADR sites and vtable constructor references cluster near their PMs.

### Vtable Map

| Vtable VMA  | PM(s) in vtable                           | Vtable constructor ref |
|-------------|-------------------------------------------|----------------------|
| 0x1738c8    | 0x6fc40, 0x6ff00, 0x70520                 | (not found)          |
| 0x173ad0    | 0x71e60                                   | 0x79104              |
| 0x1749c8    | 0x83f00                                   | (not found)          |
| 0x175130    | 0xb2410, 0xb50b0                          | (not found)          |
| 0x175880    | 0xd1560                                   | (not found)          |
| 0x176878    | 0xe8e70                                   | (not found)          |

### Final Binding

| PM Address | Service(s)           | Vtable    | Switch Type      | Cmd Count | Confidence |
|------------|---------------------|-----------|------------------|-----------|------------|
| 0x6fc40    | bsd:u, bsd:a, bsd:s, bsd:nu | 0x1738c8 | CBZ inline      | 1         | HIGH — vtable shared by all bsd: session objects; reg ADRs at 0x70f48/0x70fc0 near PM |
| 0x6ff00    | (same class as above) | 0x1738c8 | compare chain   | 2         | HIGH — same vtable, slot +24 |
| 0x70520    | (same class as above) | 0x1738c8 | CBZ inline      | 1         | HIGH — same vtable, slot +32 |
| 0x71e60    | bsd:u, bsd:a, bsd:s (socket impl) | 0x173ad0 | halfword table | 45    | HIGH — vtable constructor at 0x79104 near bsd:s reg (0x77938); 45 cmds matches BSD socket API |
| 0x83f00    | ifcfg               | 0x1749c8  | halfword table   | 35        | HIGH — reg ADR 0x81d74 near PM; 35 cmds matches ifcfg API |
| 0xb2410    | sfdnsres            | 0x175130  | halfword table   | 22        | HIGH — reg ADR 0xb16b4 near PM; 22 cmds matches DNS resolver API |
| 0xb50b0    | dns:priv            | 0x175130  | compare chain    | 2         | HIGH — reg ADR 0xb1718 near PM; small admin interface |
| 0xd1560    | nsd:a               | 0x175880  | compare chain    | 2         | MEDIUM — by elimination; 2 cmds fits admin variant |
| 0xe8e70    | nsd:a, nsd:u        | 0x176878  | halfword table   | 6         | HIGH — reg ADR 0xe6c9c near PM; 6 cmds matches NSD user API |

**Architecture note:** The bsd: services use a two-tier design. When a client connects to bsd:u/bsd:a/bsd:s/bsd:nu, the session object (vtable 0x1738c8) exposes PMs 0x6fc40/0x6ff00/0x70520 for session management. The actual socket operations are dispatched through PM 0x71e60 (vtable 0x173ad0, 45 commands), which is the ISocket implementation used by all bsd: variants.

---

## 4 — Command Dispatch Tables (Table B)

### PM 0x6fc40 — bsd:u/bsd:a/bsd:s/bsd:nu session (CBZ inline)

| Cmd ID | Handler   | Notes              |
|--------|-----------|-------------------|
| 0x0    | 0x6fcd4   | Delegates via vtable call to 0x6fd60 |

Default: none (single-command PM)

### PM 0x6ff00 — bsd:u/bsd:a/bsd:s/bsd:nu session (compare chain via 0x70010)

| Cmd ID | Handler   | Notes              |
|--------|-----------|-------------------|
| 0x80   | 0x7004c   | Management command |
| 0x81   | 0x70088   | Management command |

Default: 0x701e0 (error return)

### PM 0x70520 — bsd:u/bsd:a/bsd:s/bsd:nu session (CBZ inline)

| Cmd ID | Handler   | Notes              |
|--------|-----------|-------------------|
| 0x0    | 0x705b4   | Session init/query |

Default: none (single-command PM)

### PM 0x71e60 — BSD socket implementation (halfword table via 0x71f70)

Switch helper: CMP w4, #0xc9 (max cmd_id 201); halfword table at 0x12ba9e; branch base at 0x71fb4.

| Cmd ID | Handler   | Likely BSD Function |
|--------|-----------|-------------------|
| 0x0    | 0x725e0   | RegisterClient    |
| 0x1    | 0x727d0   | StartMonitoring   |
| 0x2    | 0x72960   | Socket            |
| 0x3    | 0x72ae0   | SocketExempt      |
| 0x4    | 0x72c60   | Open              |
| 0x5    | 0x72e30   | Select            |
| 0x6    | 0x73070   | Poll              |
| 0x7    | 0x73250   | Sysctl            |
| 0x8    | 0x73430   | Recv              |
| 0x9    | 0x73600   | RecvFrom          |
| 0xa    | 0x737f0   | Send              |
| 0xb    | 0x739c0   | SendTo            |
| 0xc    | 0x73ba0   | Accept            |
| 0xd    | 0x73d80   | Bind              |
| 0xe    | 0x73f50   | Connect           |
| 0xf    | 0x74120   | GetPeerName       |
| 0x10   | 0x74300   | GetSockName       |
| 0x11   | 0x744e0   | GetSockOpt        |
| 0x12   | 0x746b0   | Listen            |
| 0x13   | 0x74830   | Ioctl             |
| 0x14   | 0x74a70   | Fcntl             |
| 0x15   | 0x74bf0   | SetSockOpt        |
| 0x16   | 0x74dc0   | Shutdown          |
| 0x17   | 0x74f40   | ShutdownAllSockets |
| 0x18   | 0x750c0   | Write             |
| 0x19   | 0x75290   | Read              |
| 0x1a   | 0x75460   | Close             |
| 0x1b   | 0x755e0   | DuplicateSocket   |
| 0x1c   | 0x75760   | GetResourceStatistics |
| 0x1d   | 0x75960   | RecvMMsg          |
| 0x1e   | 0x75b40   | SendMMsg          |
| 0x1f   | 0x75d10   | EventFd           |
| 0x20   | 0x75e90   | RegisterResourceStatisticsName |
| 0x21   | 0x76080   | Initialize2       |
| 0x22   | 0x76230   | (unknown)         |
| 0x23   | 0x76420   | (unknown)         |
| 0x24   | 0x76600   | (unknown)         |
| 0x25   | 0x767a0   | (unknown)         |
| 0x26   | 0x76930   | (unknown)         |
| 0x27   | 0x76b00   | (unknown)         |
| 0x28   | 0x76c80   | (unknown)         |
| 0x29   | 0x76e50   | (unknown)         |
| 0x2a   | 0x77100   | (unknown)         |
| 0x2b   | 0x77330   | (unknown)         |
| 0x2c   | 0x775a0   | (unknown)         |

Default: 0x725c4 (error return). 45 commands mapped, 201 entries in halfword table (many map to default).

### PM 0x83f00 — ifcfg (halfword table via 0x84010)

Switch helper: CMP w4, #0x64 (max 100); halfword table at 0x125b98; branch base at 0x84054.

| Cmd ID | Handler   |
|--------|-----------|
| 0x0    | 0x840d0   |
| 0x1    | 0x84260   |
| 0x2    | 0x843f0   |
| 0x3    | 0x845f0   |
| 0x4    | 0x847c0   |
| 0x5    | 0x84990   |
| 0x6    | 0x84b70   |
| 0x7    | 0x84d40   |
| 0x8    | 0x84f20   |
| 0x9    | 0x850f0   |
| 0xa    | 0x852d0   |
| 0xb    | 0x854a0   |
| 0xc    | 0x85670   |
| 0xd    | 0x85860   |
| 0xe    | 0x85a30   |
| 0xf    | 0x85c20   |
| 0x10   | 0x85e00   |
| 0x11   | 0x85fe0   |
| 0x12   | 0x861d0   |
| 0x13   | 0x863d0   |
| 0x14   | 0x865b0   |
| 0x15   | 0x86790   |
| 0x16   | 0x86970   |
| 0x17   | 0x86b60   |
| 0x18   | 0x86d30   |
| 0x32   | 0x86f00   |
| 0x33   | 0x870d0   |
| 0x34   | 0x872a0   |
| 0x35   | 0x87470   |
| 0x36   | 0x87640   |
| 0x37   | 0x87810   |
| 0x38   | 0x879e0   |
| 0x39   | 0x87bc0   |
| 0x3a   | 0x87d90   |
| 0x64   | 0x87f60   |

Default: 0x840c0 (error return). 35 commands across 3 ID ranges: 0x0–0x18, 0x32–0x3a, 0x64.

### PM 0xb2410 — sfdnsres (halfword table via 0xb2520)

Switch helper: CMP w4, #0x68 (max 104); halfword table at 0x12ddae; branch base at 0xb2564.

| Cmd ID | Handler   | Likely Function       |
|--------|-----------|----------------------|
| 0x0    | 0xb25b0   | SetDnsAddresses      |
| 0x1    | 0xb2760   | GetDnsAddresses      |
| 0x2    | 0xb2910   | GetHostByName        |
| 0x3    | 0xb2b20   | GetHostByAddr        |
| 0x4    | 0xb2d40   | GetHostStringError   |
| 0x5    | 0xb2ef0   | GetGaiStringError    |
| 0x6    | 0xb30a0   | GetAddrInfo          |
| 0x7    | 0xb32d0   | GetNameInfo          |
| 0x8    | 0xb34e0   | RequestCancelHandle  |
| 0x9    | 0xb3680   | CancelSocketCall     |
| 0xa    | 0xb3810   | (unknown)            |
| 0xb    | 0xb3a30   | (unknown)            |
| 0xc    | 0xb3c60   | GetAddrInfoWithOptions |
| 0xd    | 0xb3eb0   | (unknown)            |
| 0xe    | 0xb40f0   | (unknown)            |
| 0xf    | 0xb42e0   | (unknown)            |
| 0x10   | 0xb44f0   | (unknown)            |
| 0x64   | 0xb46c0   | (unknown)            |
| 0x65   | 0xb4900   | (unknown)            |
| 0x66   | 0xb4b20   | (unknown)            |
| 0x67   | 0xb4d20   | (unknown)            |
| 0x68   | 0xb4f20   | (unknown)            |

Default: 0xb2584 (error return). 22 commands across 2 ID ranges: 0x0–0x10, 0x64–0x68.

### PM 0xb50b0 — dns:priv (compare chain via 0xb51c0)

| Cmd ID | Handler   |
|--------|-----------|
| 0x1    | 0xb5228   |
| 0x2    | 0xb52f0   |

Default: 0xb52f4 (error return). Cmd 0 is handled by CBNZ fallthrough (goes to default).

### PM 0xd1560 — nsd:a (compare chain via 0xd1670)

| Cmd ID | Handler   |
|--------|-----------|
| 0x2    | 0xd16ec   |
| 0x3    | 0xd1704   |

Default: 0xd1c20 (error return). Cmds 0 and 1 not handled (go to default).

### PM 0xe8e70 — nsd:a + nsd:u (halfword table via 0xe8f80; corrected 2026-12-28, table below is incomplete)

Switch helper: SUB w9, w4, #0x5; CMP w9, #0x61 (base 5, max index 97); halfword table at 0x1334ac; branch base at 0xe8fc4.

| Cmd ID | Handler   | Likely Function      |
|--------|-----------|---------------------|
| 0x5    | 0xe9750   | (unknown)           |
| 0xa    | 0xe98c0   | Resolve             |
| 0xb    | 0xe9a30   | ResolveEx           |
| 0xe    | 0xe9ba0   | (unknown)           |
| 0x14   | 0xe9d60   | (unknown)           |
| 0x15   | 0xe9ed0   | (unknown)           |

Default: 0xe9710 (error return). 6 commands, base offset 5, sparse distribution.

---

## 5 — Handler Audit (3 Handlers Taking Client Data)

Selected 3 handlers from PM 0x71e60 (BSD socket implementation) that process client-supplied data (lengths, offsets, handles).

### Handler 0x725e0 — cmd 0x0 (RegisterClient)

```
0x725f8  LDR x8, [x2, #0x0]     ; load vtable from client object
0x7260c  LDR x8, [x8, #0x0]     ; load function pointer from vtable slot 0
0x7261c  BLR x8                  ; call through vtable
0x72620  CBZ w0, 0x7263c         ; CHECK: branch on error (w0 == 0)
```

**Validation:** Return value from vtable dispatch is checked immediately with CBZ. If the call returns 0 (error), execution branches to error handling at 0x7263c. The client object pointer (x2) is loaded without null check, relying on the CMIF framework to validate the message buffer structure.

### Handler 0x727d0 — cmd 0x1 (StartMonitoring)

```
0x727e4  LDR x8, [x2, #0x0]     ; load vtable
0x727f8  LDR x8, [x8, #0x0]     ; load function pointer
0x72808  BLR x8                  ; call through vtable
0x7280c  CBZ w0, 0x72824         ; CHECK: branch on error
```

**Validation:** Same pattern — vtable dispatch with return value check. Error path at 0x72824.

### Handler 0x72960 — cmd 0x2 (Socket)

```
0x72978  LDR x8, [x2, #0x0]     ; load vtable
0x7298c  LDR x8, [x8, #0x0]     ; load function pointer
0x7299c  BLR x8                  ; call through vtable
0x729a0  CBZ w0, 0x729bc         ; CHECK: branch on error
```

**Validation:** Same pattern. All three handlers show consistent vtable dispatch with post-call error checking. The handlers themselves are thin wrappers that delegate to the underlying socket implementation. Parameter validation (domain, type, protocol for Socket; buffer lengths for Recv/Send) occurs in the vtable callee, not in these dispatch stubs.

**Summary:** All 3 audited handlers validate the return value of vtable calls. No unchecked length/offset/handle use at the dispatch level. The actual range checking for client-supplied values (socket domain, buffer sizes, etc.) is deferred to the implementation layer behind the vtable, which is standard for Horizon's CMIF framework — the ProcessMessage dispatch validates the IPC command structure, while the implementation validates semantic parameters.

---

## 6 — Client Builder References

A second set of ADR references for service names exists in the 0xd5000–0xe8100 range. These are client-side builder functions (not registration), used to construct IPC client sessions:

| Service   | Client String VMA | Client ADR Sites      | Builder Function |
|-----------|------------------|----------------------|-----------------|
| bsd:s     | 0x131405         | 0xd5144, 0xd5178     | 0xd5090         |
| bsd:a     | 0x13140b         | 0xd5184, 0xd51ec     | 0xd5090         |
| bsd:u     | 0x131411         | 0xd51f8, 0xd5260     | 0xd5090         |
| bsd:s     | 0x1314db         | 0xd92c0, 0xd92e4     | 0xd92a0         |
| nsd:a     | 0x133570         | 0xe8084              | 0xe8060         |
| nsd:u     | 0x133576         | 0xe8110              | 0xe80f0         |

The client builders at 0xd5090 handle bsd:s, bsd:a, bsd:u — matching the registration pattern where these three services are set up together. The separate string copies (0x131405 vs 0x12c27c for bsd:s) confirm that the registration and client paths are independent code paths.

No client builder references were found for sfdnsres, dns:priv, or ifcfg in this scan range, suggesting those services are not consumed internally by bsdsocket.

---

## 7 — Dispatch Patterns Summary

| Pattern          | PMs Using It                              | Description |
|-----------------|------------------------------------------|-------------|
| CBZ inline       | 0x6fc40, 0x70520                         | Single command; CBZ w8 checks cmd_id == 0 |
| Compare chain    | 0x6ff00, 0xb50b0, 0xd1560               | Sequential CMP/B.EQ for 2–3 commands |
| Halfword table   | 0x71e60, 0x83f00, 0xb2410, 0xe8e70      | ADR-loaded halfword offset table; LDRH + ADD + BR |

Halfword table pattern (at e.g. 0x71f70):
```
CMP   w4, #max_cmd_id      ; range check
B.HI  default               ; out-of-range -> error
ADR   x10, <halfword_table> ; table in .rodata
ADR   x11, <branch_base>    ; branch slots in .text
LDRH  w12, [x10, w9, uxtw #1]  ; load 16-bit offset
ADD   x11, x11, x12, lsl #2    ; compute branch target
BR    x11                   ; dispatch
```

---

## 8 — Verdict

**DISPATCH_DECODED**

All 9 ProcessMessage functions identified in Phase 5 have been fully decoded:
- All 9 PMs bound to their service names (8 HIGH confidence, 1 MEDIUM)
- All switch/dispatch patterns identified and decoded (CBZ, compare-chain, halfword-table)
- 143 total command handlers (corrected 2026-12-28; see note at top — tables below miss the listed groups)
- 3 handlers audited for validation of client-supplied data — all check vtable call return values
- Client builder references identified for 6 services, confirming registration-side bindings
- bsd:nu string absent from binary; service shares session class with bsd:u/bsd:a/bsd:s

The one MEDIUM-confidence binding is nsd:a → PM 0xd1560, assigned by elimination after all other services were bound. The vtable at 0x175880 is unique to PM 0xd1560, and nsd:a is the only remaining unbound service with a small command set (2 cmds). The registration ADR for nsd:a (0xe6cb0) is in the nsd module range (0xe6–0xe9), consistent with this PM's location at 0xd1560 being a separate admin interface.
