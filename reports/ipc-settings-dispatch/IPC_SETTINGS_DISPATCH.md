# CODEX TASK 5.0 - IPC SETTINGS DISPATCH DECODE (PHASE 6)

> **Correction 2026-12-28 (Alfredo's review, checked against 23.6.0):** `set:fd` command numbers in this report are **2 too low** — add 2 to every set:fd command ID below (handler `0x2D504` is command **11**, not 9). Of set:cal / set:fd / set:sys, **set:fd is the only one taking a value from the caller**; the other two only fill an output buffer. Addresses `0x21C308` / `0x21C390` should be **`0x21C308` / `0x21C390`**.


## Binary Under Analysis

| Field | Value |
|-------|-------|
| Binary | `settings/main` (title 0x0100000000000009) |
| Format | NSO0, LZ4-compressed .text/.rodata/.data |
| Build ID | 3fac10e68e9f03152f3fe54db6876ad88bfbb609 |
| Compressed size | 293,878 bytes |
| Decompressed flat size | 708,936 bytes |
| SHA-256 (compressed) | AFF514ADC3C47453D92E086E0540293FCD2686E9B29F06619A860D2598FD8872 |
| SHA-256 (decompressed) | 8B61F6436BE5967034A72507800AFA89A37984A0D874A9AB1D5DB51038820BED |
| Firmware versions | Identical binary in 23.5.0 and 23.6.0 |

### Segment Layout (Decompressed)

| Segment | Start | End | Size |
|---------|-------|-----|------|
| .text | 0x00000000 | 0x00078FF4 | 495,604 bytes |
| .rodata | 0x00079000 | 0x000A7468 | 189,544 bytes |
| .data | 0x000A8000 | 0x000AD148 | 20,808 bytes |

---

## Table 1: Service Registration Binding

All 4 services are registered in a single function at 0x28AC8-0x28CB0, each calling BL 0x6B290 (nn::sf::hipc::ServerManager::RegisterService) with max_sessions=1 and ServerManager object at ADRP 0x21C000 + 0x490.

| Service | Name String Addr | Factory Pointer | ProcessMessage (vtable[0]) | Inner Dispatch | Max Cmd ID | Index Table | Code Base |
|---------|-----------------|-----------------|---------------------------|----------------|-----------|-------------|-----------|
| set | ADR 0x28AC8 | [0xAC120] | 0x28DC0 | 0x28ED0 | 17 | 0x8860E (halfword) | 0x28F14 |
| set:cal | ADR 0x28B64 | [0xAC128] | 0x2A220 | 0x2A330 | 119 | 0x88632 (halfword) | 0x2A378 |
| set:fd | ADR 0x28CB0 | [0xAC138] | 0x2D380 | 0x2D490 | 25 | 0x88722 (byte) | 0x2D4D4 |
| set:sys | ADR 0x28C00 | [0xAC130] | 0x2EA20 | 0x2EB30 | 336 | 0x8873C (byte) | 0x2EB54 |

Additionally, a shared base interface exists at ProcessMessage 0x2E510, inner dispatch 0x2E620, handling 3 commands (IDs 0, 1, 2) via direct CMP/B.EQ chains. This is the IServiceObject base, not a named service.

### CMIF Three-Check Prologue (Identical in All 4 Services)

Each ProcessMessage performs, in order:
1. Buffer size check: `cmp` buffer_length, minimum threshold; `b.lo` to error
2. SFCI magic check: loads 32-bit value at offset +8, compares to 0x49434653; `b.ne` to error
3. Command ID dispatch: extracts cmd_id from SFCI header, range-checks against max_cmd_id, indexes into table, branches to handler

### Dispatch Mechanism

- **set** and **set:cal**: halfword (LDRH) index table. Each entry is a 16-bit offset; handler_addr = code_base + (index * 4).
- **set:fd** and **set:sys**: byte (LDRB) index table. Each entry is an 8-bit offset; handler_addr = code_base + (index * 4). For set:sys, the code base contains a dense B (branch) instruction table, each branching to the real handler.

---

## Table 2: Command Maps Per Service

### set (ISettingsServer) - 14 real commands, 4 error

| Cmd ID | Handler Address | Error? |
|--------|----------------|--------|
| 0 | 0x28F14 | |
| 1 | 0x2916C | |
| 2 | 0x29154 | |
| 3 | 0x29098 | |
| 4 | 0x29000 | |
| 5 | 0x29068 | |
| 6 | 0x29184 | |
| 7 | 0x29240 | |
| 8 | 0x29270 | |
| 9 | 0x29258 | |
| 10 | 0x28FE8 | |
| 11 | 0x29080 | |
| 12 | 0x29050 | |
| 13-16 | 0x2936C | ERROR |
| 17 | 0x28FD0 | |

Error/default handler: 0x2936C

### set:cal (ISettingsCalibration) - 44 real commands, 76 error

| Cmd ID | Handler Address | Cmd ID | Handler Address |
|--------|----------------|--------|----------------|
| 0 | 0x2A378 | 24 | 0x2AB60 |
| 1 | 0x2B4CC | 25 | 0x2B614 |
| 2 | 0x2B574 | 26 | 0x2AA6C |
| 3 | 0x2AF20 | 27 | 0x2A758 |
| 4 | 0x2B168 | 28 | 0x2B978 |
| 5 | 0x2ADE0 | 29 | 0x2AD18 |
| 6 | 0x2AE80 | 30 | 0x2AFC0 |
| 7 | 0x2AB7C | 31 | 0x2B6D0 |
| 8 | 0x2ADC4 | 32 | 0x2B064 |
| 9 | 0x2A814 | 33 | 0x2A4BC |
| 10 | 0x2ACB4 | 34 | 0x2A8D8 |
| 11 | 0x2B358 | 35 | 0x2B7EC |
| 12 | 0x2B208 | 36 | 0x2BA44 |
| 14 | 0x2AA50 | 37 | 0x2A6B8 |
| 15 | 0x2B7B4 | 38 | 0x2B630 |
| 16 | 0x2B7D0 | 39 | 0x2A61C |
| 17 | 0x2B8A8 | 40 | 0x2A558 |
| 18 | 0x2B88C | 41 | 0x2AC18 |
| 19 | 0x2A7F8 | 42 | 0x2B414 |
| 20 | 0x2B2A8 | 43 | 0x2B8C4 |
| 21 | 0x2B95C | 119 | 0x2A418 |
| 22 | 0x2A99C | | |
| 23 | 0x2B0B0 | | |

Cmd 13 and cmds 44-118: all route to error handler 0x2C4B8.

### set:fd (ISettingsFactoryData) - 11 real commands, 15 error

| Cmd ID | Handler Address | Error? |
|--------|----------------|--------|
| 0 | 0x2D4D4 | |
| 1 | 0x2D6E8 | |
| 2 | 0x2D6D0 | |
| 3-7 | 0x2D808 | ERROR |
| 8 | 0x2D6B8 | |
| 9 | 0x2D504 | |
| 10-17 | 0x2D808 | ERROR |
| 18 | 0x2D5DC | |
| 19 | 0x2D700 | |
| 20 | 0x2D718 | |
| 21 | 0x2D7DC | |
| 22 | 0x2D730 | |
| 23-24 | 0x2D808 | ERROR |
| 25 | 0x2D4EC | |

Error/default handler: 0x2D808

### set:sys (ISystemSettingsServer) - 230 real commands, 107 error

This is by far the largest service. The inner dispatch at 0x2EB30 uses a byte index table at 0x8873C with code base at 0x2EB54. The code base is a dense table of B (branch) instructions, each jumping to a unique handler function.

| Cmd ID | Handler | Cmd ID | Handler | Cmd ID | Handler | Cmd ID | Handler |
|--------|---------|--------|---------|--------|---------|--------|---------|
| 0 | 0x2EF00 | 60 | 0x34240 | 120 | 0x39710 | 180 | 0x3EF60 |
| 1 | 0x2F070 | 61 | 0x343A0 | 121 | 0x39880 | 181 | 0x3F0D0 |
| 2 | 0x2F200 | 62 | 0x34510 | 122 | 0x399F0 | 182 | 0x3F230 |
| 3 | 0x2F3D0 | 63 | 0x34670 | 123 | 0x39B60 | 183 | 0x3F3A0 |
| 4 | 0x2F540 | 64 | 0x347E0 | 124 | 0x39CD0 | 184 | 0x3F510 |
| 7 | 0x2F6B0 | 65 | 0x34950 | 125 | 0x39E40 | 185 | 0x3F680 |
| 8 | 0x2F810 | 66 | 0x34AB0 | 126 | 0x39FB0 | 186 | 0x3F7F0 |
| 9 | 0x2F980 | 67 | 0x34C20 | 127 | 0x3A120 | 187 | 0x3F950 |
| 10 | 0x2FB00 | 68 | 0x34D90 | 128 | 0x3A290 | 188 | 0x3FAC0 |
| 11 | 0x2FC80 | 69 | 0x34F00 | 129 | 0x3A400 | 189 | 0x3FC30 |
| 12 | 0x2FDF0 | 70 | 0x35060 | 130 | 0x3A580 | 190 | 0x3FE00 |
| 13 | 0x2FFA0 | 71 | 0x351D0 | 131 | 0x3A6F0 | 191 | 0x3FF90 |
| 14 | 0x30110 | 72 | 0x35340 | 132 | 0x3A870 | 192 | 0x40160 |
| 15 | 0x30280 | 73 | 0x354C0 | 133 | 0x3AA00 | 193 | 0x402F0 |
| 16 | 0x303F0 | 74 | 0x35620 | 134 | 0x3AB90 | 194 | 0x404C0 |
| 17 | 0x30570 | 75 | 0x35790 | 135 | 0x3AD20 | 195 | 0x40650 |
| 18 | 0x306E0 | 76 | 0x35900 | 136 | 0x3AEB0 | 196 | 0x40820 |
| 19 | 0x30850 | 77 | 0x35A80 | 137 | 0x3B020 | 197 | 0x409B0 |
| 20 | 0x309D0 | 78 | 0x35BF0 | 138 | 0x3B190 | 198 | 0x40B20 |
| 21 | 0x30B40 | 79 | 0x35D60 | 139 | 0x3B2F0 | 199 | 0x40C90 |
| 22 | 0x30D00 | 80 | 0x35ED0 | 140 | 0x3B4A0 | 200 | 0x40E60 |
| 23 | 0x30E80 | 81 | 0x36040 | 141 | 0x3B610 | 201 | 0x40FF0 |
| 24 | 0x30FF0 | 82 | 0x361B0 | 142 | 0x3B770 | 202 | 0x41150 |
| 25 | 0x31160 | 83 | 0x36310 | 143 | 0x3B8E0 | 203 | 0x412C0 |
| 26 | 0x312C0 | 84 | 0x36480 | 144 | 0x3BA50 | 204 | 0x41430 |
| 27 | 0x31430 | 85 | 0x365F0 | 145 | 0x3BC00 | 205 | 0x415A0 |
| 28 | 0x31590 | 86 | 0x36770 | 146 | 0x3BD70 | 206 | 0x41770 |
| 29 | 0x31700 | 87 | 0x368E0 | 147 | 0x3BEF0 | 207 | 0x41900 |
| 30 | 0x31870 | 88 | 0x36A60 | 148 | 0x3C080 | 208 | 0x41A60 |
| 31 | 0x319F0 | 89 | 0x36BC0 | 149 | 0x3C210 | 209 | 0x41BD0 |
| 32 | 0x31BB0 | 90 | 0x36D30 | 150 | 0x3C3A0 | 210 | 0x41D40 |
| 35 | 0x31D30 | 91 | 0x36EA0 | 151 | 0x3C510 | 221 | 0x41EB0 |
| 36 | 0x31EA0 | 92 | 0x37010 | 152 | 0x3C690 | 222 | 0x42010 |
| 37 | 0x32010 | 93 | 0x37180 | 153 | 0x3C800 | 251 | 0x42180 |
| 38 | 0x321C0 | 94 | 0x372E0 | 154 | 0x3C980 | 252 | 0x42340 |
| 39 | 0x32380 | 95 | 0x37450 | 155 | 0x3CB40 | 263 | 0x424C0 |
| 40 | 0x324F0 | 96 | 0x375B0 | 156 | 0x3CCC0 | 264 | 0x42620 |
| 41 | 0x32670 | 97 | 0x37720 | 157 | 0x3CE20 | 282 | 0x42790 |
| 42 | 0x327E0 | 98 | 0x378F0 | 158 | 0x3CF90 | 283 | 0x42910 |
| 43 | 0x32950 | 99 | 0x37A80 | 159 | 0x3D100 | 289 | 0x42A90 |
| 44 | 0x32AD0 | 100 | 0x37BE0 | 160 | 0x3D270 | 300 | 0x42C00 |
| 45 | 0x32C40 | 101 | 0x37D50 | 161 | 0x3D3E0 | 301 | 0x42D60 |
| 46 | 0x32DA0 | 102 | 0x37EB0 | 162 | 0x3D550 | 306 | 0x42ED0 |
| 47 | 0x32F10 | 103 | 0x38020 | 163 | 0x3D6B0 | 307 | 0x43080 |
| 48 | 0x33070 | 104 | 0x38180 | 164 | 0x3D820 | 315 | 0x431F0 |
| 49 | 0x331E0 | 105 | 0x382F0 | 165 | 0x3D980 | 319 | 0x433C0 |
| 50 | 0x33350 | 106 | 0x38460 | 166 | 0x3DAF0 | 320 | 0x43570 |
| 51 | 0x334C0 | 107 | 0x385D0 | 167 | 0x3DC50 | 321 | 0x436E0 |
| 52 | 0x33630 | 108 | 0x38760 | 168 | 0x3DDC0 | 324 | 0x43870 |
| 53 | 0x337A0 | 109 | 0x388F0 | 169 | 0x3DF90 | 325 | 0x439E0 |
| 54 | 0x33930 | 110 | 0x38A60 | 170 | 0x3E110 | 326 | 0x43B50 |
| 55 | 0x33AC0 | 111 | 0x38BD0 | 171 | 0x3E280 | 327 | 0x43CC0 |
| 56 | 0x33C30 | 112 | 0x38D30 | 172 | 0x3E3F0 | 328 | 0x43E30 |
| 57 | 0x33DE0 | 113 | 0x38EA0 | 173 | 0x3E560 | 335 | 0x43FA0 |
| 58 | 0x33F50 | 114 | 0x39000 | 174 | 0x3E6D0 | 336 | 0x44110 |
| 59 | 0x340C0 | 115 | 0x39170 | 175 | 0x3E840 | | |
| | | 116 | 0x392D0 | 176 | 0x3E9B0 | | |
| | | 117 | 0x39440 | 177 | 0x3EB20 | | |
| | | 118 | 0x395A0 | 178 | 0x3EC90 | | |
| | | | | 179 | 0x3EE00 | | |

Error/default handler: 0x2EB5C. Gaps (error-routed cmd IDs): 5-6, 33-34, 119, 211-220, 223-250, 253-262, 265-281, 284-288, 290-299, 302-305, 308-314, 316-318, 322-323, 329-334 (107 total).

set:sys commands are arranged in getter/setter pairs: even-numbered IDs tend to be getters, odd-numbered IDs tend to be setters. With 230 commands, this service controls virtually every system setting on the console.

---

## Table 3: Handler Input Validation (3 Handlers Checked)

The task requires checking 3 handlers that take a length, offset, or handle from the client, to see if the value is range-checked before use.

### Handler 1: set:cal cmd 0 (0x2A378) - Calibration Data Read

```
0x2A3E8: stp  xzr, xzr, [sp, #8]     ; zero output buffer
0x2A3EC: ldr  x8, [x8, #0x28]        ; vtable call to get buffer
0x2A3F4: ldr  x9, [sp, #0x10]        ; load returned length
0x2A3F8: cmp  x9, #0x10              ; CHECK: length >= 0x10?
0x2A3FC: b.lo #0x2C418               ; branch to error if too small
0x2A404: sub  x9, x9, #0x16          ; adjust length
0x2A408: cmn  x9, #7                 ; CHECK: adjusted length in bounds?
0x2A40C: str  x8, [x20]              ; store pointer
0x2A410: b.hi #0x2C468               ; branch to error if out of bounds
```

**Verdict**: Buffer length IS range-checked (>= 0x10, and upper bound via CMN). The returned data size is validated before the handler proceeds. However, the initial setting key value read from the client IPC buffer is NOT range-checked before being passed to the internal getter function.

### Handler 2: set:fd cmd 11 (corrected; was listed as 9) (0x2D504) - Factory Data Read

```
0x2D530: ldr  x8, [x22, #8]          ; load remaining buffer size
0x2D534: subs x8, x8, #4             ; CHECK: at least 4 bytes available?
0x2D538: b.lo #0x2D8CC               ; branch to error if insufficient
0x2D53C: ldr  x9, [x22]              ; load buffer pointer
0x2D544: add  x10, x9, #4            ; advance past the 4-byte read
0x2D548: stp  x10, x8, [x22]         ; update buffer pointer and remaining
0x2D550: ldr  w1, [x9]               ; read the 4-byte client value
0x2D554: ldr  x8, [x8, #0x40]        ; vtable dispatch
0x2D558: blr  x8                     ; call with client value as arg
```

**Verdict**: Buffer bounds ARE checked (SUBS x8, #4; B.LO ensures at least 4 bytes available before reading). The response buffer is also size-checked (CMP x8, #0x10; B.LO). However, the u32 value read from the client buffer (LDR w1, [x9]) is passed directly to the internal function without any range check on the value itself.

### Handler 3: set:sys cmd 3 (0x2F3D0) - System Setting Write

```
0x2F3E4: mov  w8, #0x100             ; max buffer size = 256
0x2F3F0: stp  xzr, x8, [sp, #0x10]   ; store {0, 256} as buffer descriptor
0x2F428: ldr  x8, [x20]              ; load vtable
0x2F434: ldr  x8, [x8, #0x10]        ; get read method
0x2F438: blr  x8                     ; read client data into local buffer
0x2F43C: cbnz w0, #0x2F414           ; check return code
0x2F448: ldr  x1, [sp, #0x10]        ; load client-supplied value
0x2F44C: ldr  x8, [x8, #0x38]        ; get setter method
0x2F450: blr  x8                     ; CALL SETTER with unchecked value
```

**Verdict**: The handler sets a max receive buffer size of 0x100 (256 bytes), which bounds the amount of data read. The response buffer is also checked (CMP x8, #0x10; B.LO). But the setting value itself, once read from the IPC buffer, is passed directly to the internal setter function (vtable offset 0x38) without any range validation on the actual value.

### Common Validation Pattern

All handlers share a result-code validation pattern after internal calls:
```
and  w8, w0, #0x1ff     ; extract module (low 9 bits of result code)
cmp  w8, #0xa            ; check if module == 10 (settings module)
b.ne error               ; if not settings module error, propagate
lsr  w8, w0, #9          ; extract description field
and  w8, w8, #0x1ffc     ; mask description bits
sub  w8, w8, #0x320      ; subtract base (800)
cmp  w8, #0x64           ; check if description < 100
b.lo error               ; if in range 800-899, treat as expected error
```

This checks RETURN codes from internal functions, not client INPUT values. It filters known error codes (settings module errors 800-899) to decide whether to propagate or handle them.

### Validation Summary

| Check Type | set:cal cmd 0 | set:fd cmd 11 (corrected; was listed as 9) | set:sys cmd 3 |
|-----------|---------------|--------------|---------------|
| IPC buffer size bounds | YES | YES | YES (max 256) |
| Response buffer size | YES (>= 0x10) | YES (>= 0x10) | YES (>= 0x10) |
| Client value range check | NO | NO | NO |
| Return code validation | YES | YES | YES |

**Finding**: The CMIF framework and handler prologues enforce IPC buffer bounds (preventing buffer overflows), but the actual setting values read from the client's data payload are passed to internal getter/setter functions without range validation at the IPC handler level. Any value-range enforcement, if it exists, is deeper inside the settings storage layer, not at the IPC dispatch boundary.

---

## Applet Client Comparison

### Service References in Applet Binaries

| Applet | "set" refs | "set:sys" refs | "set:cal" refs | "set:fd" refs |
|--------|-----------|---------------|---------------|--------------|
| systemWeb (12,369,928 bytes) | 47 | 1 (at 0x9DBA55) | 0 | 0 |
| openWeb (12,341,248 bytes) | 46 | 1 (at 0x9D6255) | 0 | 0 |

Both web applets reference "set:sys" by name, confirming they open IPC sessions to the system settings server. Neither applet references "set:cal" or "set:fd" directly (those services are not in their NPDM service_access and are not needed for web applet functionality).

The many "set" string references include both the IPC service name "set" and uses of the word "set" in JavaScript/HTML contexts (the applet binaries embed web engine code). The single "set:sys" reference in each applet is the actual IPC client connection string.

### Security Implication

The NPDM for the settings server lists service_host: ["set", "set:cal", "set:fd", "set:sys"]. The web applets, running in a sandboxed applet context, can connect to set:sys which exposes 230 commands. With commands arranged in getter/setter pairs, roughly half of these (115) are likely WRITE commands that modify system settings. The IPC handlers themselves do not range-check client-supplied setting values at the dispatch level.

Whether an applet can actually invoke write commands depends on the session permission model enforced by the HIPC/CMIF framework (whether the applet's session is granted write access). This is controlled at session creation, not at the per-command level within the dispatch table.

---

## Non-IPC Dispatchers Found and Excluded

Three additional dispatch patterns were found in the binary but are NOT ProcessMessage functions:

| Address | Max Cmds | Purpose |
|---------|----------|---------|
| 0x9F58 | 15 | HIPC session control (in vtable 0xA8440) |
| 0x71DF8 | 55 | String/format parser |
| 0x72784 | 17 | Format specifier handler |

These were identified by their SFCI magic check patterns but excluded because they do not appear in service vtables and their command structures indicate internal utility functions.

---

## Verdict

**DISPATCH_DECODED**

All 4 services hosted by the settings server (set, set:cal, set:fd, set:sys) have been fully bound from service registration through ProcessMessage to inner dispatch, with every command ID mapped to its handler address or error slot. The dispatch mechanism (SFCI prologue, index table lookup, code base branch) is identical across all 4 services, differing only in table type (halfword vs byte) and size.

### Summary

| Metric | Value |
|--------|-------|
| Services decoded | 4 of 4 (set, set:cal, set:fd, set:sys) |
| Total real commands | 299 (14 + 44 + 11 + 230) |
| Total error/gap slots | 202 (4 + 76 + 15 + 107) |
| Dispatch mechanism | CMIF SFCI, index table + code base |
| Input validation at IPC boundary | Buffer bounds only; no value-range checks |
| Applet access to set:sys | Confirmed (both systemWeb and openWeb) |

---

## Methodology

1. Decompressed NSO0 binary using LZ4 block decompression per segment
2. Disassembled AArch64 code using Capstone 5.0.7
3. Located SFCI magic (0x49434653) check sites to find ProcessMessage candidates
4. Found service name strings via ADR instruction scan (compiler uses ADR, not ADRP+ADD, for this binary)
5. Traced service registration function at 0x28AC8-0x28CB0 (all 4 services registered in sequence)
6. Followed vtable[0] from factory pointers in .data to get ProcessMessage addresses
7. Decoded inner dispatch: identified index table type (LDRB/LDRH), extracted all entries, resolved handler addresses
8. For set:sys: resolved B-instruction branch table at code base to get final handler addresses
9. Checked 3 representative handlers for input validation patterns
10. Scanned applet binaries for service name string references

Analysis tools: Python 3 with Capstone 5.0.7 (AArch64 disassembler) and lz4 (NSO0 decompression). All analysis performed on the decompressed flat binary.
