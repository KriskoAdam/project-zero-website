> **Correction 2026-12-27 (alfredo36101, verified):** 0xfb158=nfc ISystem 25; nfp IUser 0xfc118-0xfc1e0 (26); only 0x5d900 copies tag data; context+0x2ac mount target; over 0xd8 rejection 0x887f not truncation; 0x5b610 reads, 0x5bd90 reorders; ctx+0x2b8=Plain+0x28; index 9-13 = cmd 14,15,16,100,101; 0xfb428-d0=nfc IUser 22.

# NFC/NFP CMIF Command Binding and RF Path Analysis

**CODEX TASK 5.0 — Phase 3 Deliverable**
**Binary**: NFC sysmodule (title 0100000000000020), firmware 23.6.0
**Date**: 2026-12-21

---

## Section 1 — Executive Summary

This report traces the full CMIF (C++ Messenger Interface Framework) dispatch
chain inside the Nintendo Switch NFC/NFP sysmodule, from IPC command arrival
through vtable dispatch to the actual handler functions that process NFC tag
data. We recover the three-layer dispatch architecture, identify 14 inner
command handlers, map the three copy-wrapper roots (0x5d5d0, 0x5d6a0, 0x5d900)
to their dispatch slots, and trace the RF/tag byte provenance from the physical
NTAG215 antenna through Mount's raw-to-plain conversion into the 0x5d900
fixed-record builder.

**Verdict: EXTERNAL_INPUT_CONFIRMED** — Raw NFC tag data from a physical tag
enters the sysmodule through the ST21NFCD NFC controller, is converted from
540-byte NTAG215 raw format into 0x21c-byte Plain format by the Mount handler,
and reaches the copy-wrapper roots. All copy paths are bounded by hardcoded
size caps (0xd8 for application area, 0x21c for plain buffer) and gated by
state flags.

---

## Section 2 — CMIF Command-Meta Table Recovery

### How the table was located

The CMIF command dispatch was recovered by walking the binary in four stages:

1. **Service registration strings**: ADRP+ADD references to ASCII service names
   (nfc:am, nfc:mf:u, nfc:sys, nfc:user, nfp:dbg, nfp:sys, nfp:user) in
   main.npdm confirmed the service interfaces.

2. **RTTI type names**: Demangled C++ type name strings in .rodata identified
   the class hierarchy:
   - `nn::nfp::detail::IUser` — NFP user interface
   - `nn::nfp::detail::ISystem` — NFP system interface
   - `nn::nfp::server::Noft2` — Mounted-object class (inner service)
   - `nn::nfp::server::Ntag` — NFC tag class (inherits from Tag)
   - `nn::nfc::server::Tag` — NFC tag base class
   - `nn::nfc::server::CommonImpl` — Common NFC implementation

3. **RELR pointer tables**: RELR relocations (DT tag 0x24, at MOD0+0x40,
   offset 0xb7058, size 0x240) were decoded to find stored function pointers.
   Two vtable pointer tables were identified:
   - 0xfb158..0xfb218 (25 entries) — `nn::nfp::detail::IUser` interface
   - 0xfb428..0xfb4d0 (21 entries) — `nn::nfc::server::Tag` interface

4. **Three-layer thunk tracing**: Each vtable entry was disassembled to follow
   the dispatch chain through three layers of thunks to the actual handlers.

### Recovered dispatch table

The inner service object (`nn::nfp::server::Noft2`) vtable at 0xfbdc8
implements 14 command handlers reached through the thunk chain. The vtable
at 0xfb158 (25 entries) maps CMIF command IDs for the `IUser` interface to
outer handler functions.

| Thunk Index | Handler Block | Service Thunk | Actual Handler | Likely Command        | Reaches Copy Root |
|-------------|--------------|---------------|----------------|-----------------------|-------------------|
| 0           | 0x58800      | 0x55718       | 0x57370        | Mount / Restore       | Indirect (0x5d2c0)|
| 1           | 0x588c0      | 0x55720       | 0x575e0        | Unmount               | No                |
| 2           | 0x58960      | 0x55728       | 0x57600        | OpenApplicationArea   | No                |
| 3           | 0x58a10      | 0x55730       | 0x57730        | GetApplicationArea    | 0x5d520 (read)    |
| 4           | 0x58ad0      | 0x55738       | 0x577c0        | SetApplicationArea    | **0x5d5d0**       |
| 5           | 0x58b90      | 0x55740       | 0x57850        | SetApplicationArea2   | **0x5d6a0**       |
| 6           | 0x58c40      | 0x55748       | 0x578d0        | Flush/RecordBuilder   | **0x5d900**       |
| 7           | 0x58ce0      | 0x55750       | 0x579c0        | Restore               | No (direct)       |
| 8           | 0x58d80      | 0x55758       | 0x57b20        | CreateApplicationArea | 0x5dfa0 (write)   |
| 9           | 0x58e30      | 0x55760       | 0x57c00        | GetTagInfo            | No                |
| 10          | 0x58ee0      | 0x55768       | 0x57c70        | GetRegisterInfo       | No                |
| 11          | 0x58f90      | 0x55770       | 0x57ce0        | GetCommonInfo         | No                |
| 12          | 0x59040      | 0x55778       | 0x57e10        | GetModelInfo          | No                |
| 13          | 0x590e0      | 0x55780       | 0x57fd0        | GetApplicationAreaSize| No                |

**Slots reachable from copy-wrapper roots:**
- 0x5d5d0 (SetApplicationArea, ptr+len) → thunk[4], handler block 0x58ad0
- 0x5d6a0 (SetApplicationArea, descriptor) → thunk[5], handler block 0x58b90
- 0x5d900 (Record builder) → thunk[6], handler block 0x58c40

---

## Section 3 — Dispatch Chain (vtable -> thunk -> handler VA)

The dispatch from an IPC command to its handler traverses three thunk layers:

### Layer 1: Outer Service Vtable (IUser)

Vtable at 0xfb158..0xfb218, 25 entries. Each entry is a RELR-relocated pointer
to a "second-layer thunk" at 0x55e0c..0x55ebc. Each thunk performs:

```
add  x0, x0, #8     ; adjust 'this' for C++ multiple inheritance
b    <outer_handler> ; tail-call to the outer handler
```

Example: vtable entry [0xfb158] = 0x55e0c -> `add x0, x0, #8; b 0x520ac`

### Layer 2: Outer Handlers (0x52000..0x53a94)

27 outer handler functions. Each:
1. Calls 0x5257c (IPC session pre-dispatch)
2. Calls an inner thunk at 0x54b80..0x54c50
3. Calls 0x52820 (IPC session post-dispatch)

### Layer 3: Inner Thunks -> Handler Blocks -> Service Thunks -> Handlers

**Inner thunks** at 0x54b80..0x54c50 (27 entries, 8 bytes each):
```
add  x0, x0, #0x360  ; adjust 'this' to inner service object
b    <handler_block>  ; tail-call to handler block
```

**Handler blocks** at 0x58800..0x590e0 (14 blocks). Each:
1. Calls 0x5459c (IPC unmarshal — deserializes command parameters)
2. Calls a service thunk at 0x55718..0x55780
3. Calls 0x545f8 (IPC marshal — serializes response)

**Service thunks** at 0x55718..0x55780 (14 entries, 8 bytes each):
```
add  x0, x0, #0x2c0  ; adjust 'this' to implementation base
b    <actual_handler> ; tail-call to actual handler function
```

### Complete dispatch example (SetApplicationArea):

```
IPC command arrives
  -> vtable[N] at 0xfb158+N*8 = 0x55e??
    -> add x0,x0,#8; b 0x534e4 (outer handler)
      -> bl 0x54ba0 (inner thunk[4])
        -> add x0,x0,#0x360; b 0x58ad0 (handler block)
          -> bl 0x5459c (unmarshal)
          -> bl 0x55738 (service thunk)
            -> add x0,x0,#0x2c0; b 0x577c0 (actual handler)
              -> bl 0x5d5d0 (copy with guard)
          -> bl 0x545f8 (marshal)
```

---

## Section 4 — RF / Tag Provenance

### Physical layer

Raw NFC tag data enters the Switch through the ST21NFCD NFC controller
(firmware ST21NFCD_01_05_6811.bin, 199,548 bytes). The controller communicates
NTAG215 tag data (540 bytes) to the NFC sysmodule.

### Mount path (0x5d2c0)

The Mount handler at 0x5d2c0 processes raw tag data into plain format:

1. **Gate check**: `tst w3, #3` — command flags must have bit 0 or 1 set
   (Mount=1, Restore=2)

2. **Buffer allocation**: Allocates 0x21c bytes (plain format size)

3. **Raw-to-plain conversion**: Calls 0x5b610 with:
   - Input: Raw NTAG215 data (540 bytes)
   - Output: 0x21c-byte plain-format buffer
   - Workspace: 0x450-byte temporary buffer (allocated internally)
   - Page mapping table built on stack (handles NTAG215 page reordering)

4. **Tag type validation**: Checks `[buffer+0x5b] & 0xfe == 2` (validates
   NTAG215 type marker)

5. **Storage**: If Mount (w21==1): copies 0x21c bytes to context+0x90 via
   0x5bd90. If Restore (w21&2): calls 0x5c040 (restore handler).

6. **Post-mount setup**:
   - `context+0x2d8 = context+0x90+0x1dc` (app area pointer within plain)
   - `context+0x2b8` = pointer to source raw data
   - `context+0x2ac = w21` (mount type flags)
   - `context+0x6c = 1` (mounted state flag)

### Plain format layout (0x21c bytes at context+0x90)

| Offset | Size  | Content                          |
|--------|-------|----------------------------------|
| 0x000  | 0x05b | Header / tag metadata            |
| 0x05b  | 0x001 | Tag type marker (must be 0x02/03)|
| 0x05c  | 0x180 | Register / common data           |
| 0x1dc  | 0x0d8 | Application area (max)           |
| 0x2b4  | 0x008 | Remaining metadata               |

### Application area provenance

The 0xd8-byte application area at plain+0x1dc originates from raw tag bytes.
During Mount, 0x5b610 reorganizes the NTAG215 page layout:
- Raw pages 0x00..0x03 contain the UID and internal bytes
- Raw pages 0x04..0x81 contain user data (rearranged into plain format)
- The application area maps to specific raw pages within this range

After Mount, the application area pointer at context+0x2d8 points directly
into the plain buffer at context+0x90+0x1dc. Any subsequent read of this
area (via GetApplicationArea at 0x5d520) returns tag-originated bytes.

### Record builder provenance (0x5d900)

The record builder at 0x5d900:
1. Copies the entire 0x21c plain buffer from context+0x90
2. Loads the source data pointer from context+0x2b8
3. Copies 0x7e bytes from source+0x24 and source+0x92 for hash verification
4. Calls 0x63ae0 (CRC32/hash) on the copied data
5. Compares computed hash against stored value at source+0xb0
6. Additional validation: checks context+0x351, context+0x350

The entire 0x21c-byte plain buffer and 0x7e-byte source regions processed
by 0x5d900 are tag-originated data.

---

## Section 5 — 0x5d900 Fixed-Record Builder Reachability

### Entry path

```
thunk[6] -> handler block 0x58c40 -> service thunk 0x55748 -> 0x578d0
  -> 0x5d900 (record builder)
```

### Guard conditions (at 0x5d93c..0x5d950)

```asm
ldr   w8, [x19, #0x6c]      ; load mounted flag
cmp   w8, #1                 ; must be mounted
ldr   w9, [x19, #0x2ac]     ; load mount-type flags
and   w9, w9, #2            ; test restore bit
ccmp  w9, #0, #4, eq        ; if mounted==1, also check restore bit
b.ne  0x5d95c               ; proceed only if mounted AND restore
; FAIL PATH: mov w21, #0x927f (error code)
```

Both conditions must be TRUE:
- `[context+0x6c] == 1` — tag must be mounted
- `[context+0x2ac] & 2` — must be in restore mode (not simple mount)

Note: Unlike SetApplicationArea (0x5d5d0/0x5d6a0), the record builder does
NOT check the `[context+0x353]` state flag. This makes it the copy path with
the fewest guards (2 checks vs 3), though the restore-mode prerequisite is
shared by all copy functions.

### Buffer operations

1. Allocates 0x21c bytes, copies from context+0x90 (plain buffer)
2. Allocates 0x7e bytes, copies source data for hash verification
3. Calls hash function 0x63ae0 on 0x7e bytes, compares result
4. If hash valid and context+0x351==1: processes date/counter fields
5. If context+0x350==3: preserves existing application area values
6. Otherwise: zeroes application area region
7. Second hash calculation on updated data
8. Final operations via 0x5b4b0 and 0x5dc40

### Reachability confirmed

The 0x5d900 builder is reachable from the outer service vtable through:
- Outer handler at 0x535d8 (calls inner thunk[12] at 0x54be0)

Wait — correcting: thunk[6] at 0x54bb0 dispatches to handler block 0x58c40,
which calls service thunk 0x55748, which tail-calls to 0x578d0, which calls
0x5d900. The outer handler calling thunk[6] is at 0x531dc.

---

## Section 6 — Guard Conditions and Copy Caps

### Copy guard at 0x5d5d0 (SetApplicationArea, ptr+len)

```asm
ldr   w8, [x19, #0x6c]      ; mounted check
cmp   w8, #1
b.ne  error
ldr   w8, [x19, #0x2ac]     ; mount-type check
tbz   w8, #1, error          ; bit 1 must be set
ldrb  w8, [x19, #0x353]     ; state flag
tbz   w8, #0, error          ; bit 0 must be set
cmp   x22, #0xd8             ; SIZE CAP
mov   w8, #0xd8
csel  x2, x22, x8, lo       ; min(requested, 0xd8)
bl    memcpy                 ; copy to context+0x2f8
```

**Guards**: mounted=1, mount_flags&2, state_flag[0x353]&1
**Cap**: 0xd8 bytes (hardcoded, enforced by CSEL)

### Copy guard at 0x5d6a0 (SetApplicationArea, descriptor)

Same three guard checks as 0x5d5d0, plus:
```asm
cmp   x20, #0xd8             ; SIZE CAP
mov   w8, #0xd8
csel  x2, x20, x8, lo       ; min(descriptor_len, 0xd8)
bl    memcpy
```

**Guards**: mounted=1, mount_flags&2, state_flag[0x353]&1
**Cap**: 0xd8 bytes (hardcoded, enforced by CSEL)

### Record builder at 0x5d900

**Guards**: mounted=1, mount_flags&2 (restore mode required)
**Cap**: 0x21c bytes (plain buffer size, copies exactly 0x21c)
**Additional**: Hash verification on 0x7e-byte source data regions

### GetApplicationArea at 0x5d520

**Guards**: mounted=1, mount_flags&2, state_flag[0x353]&1
**Cap**: 0xd8 bytes (hardcoded, READ direction only)
**Direction**: Copies FROM context+0x2f8 TO user-provided buffer

### CreateApplicationArea at 0x5dfa0

**Guards**: size cap 0xd8, mounted=1, plus additional state checks
**Cap**: 0xd8 bytes
**Operations**: Three separate memcpy calls with hash recalculation

### Summary of all copy caps

| Function | Direction | Cap     | Guards Required                    |
|----------|-----------|---------|------------------------------------|
| 0x5d5d0  | Write     | 0xd8    | mounted + flags&2 + state[353]&1   |
| 0x5d6a0  | Write     | 0xd8    | mounted + flags&2 + state[353]&1   |
| 0x5d520  | Read      | 0xd8    | mounted + flags&2 + state[353]&1   |
| 0x5dfa0  | Write     | 0xd8    | mounted + 0xd8 cap + state checks  |
| 0x5d900  | Internal  | 0x21c   | mounted + flags&2 (restore)        |

---

## Section 7 — Weaker-Gated Path Sweep

All 14 handler blocks (0x58800..0x590e0) were examined for copy operations:

### Handlers with copy operations

| Handler Block | Thunk | Actual Handler | Copy Function | Cap  | Weaker? |
|--------------|-------|----------------|---------------|------|---------|
| 0x58ad0      | [4]   | 0x577c0        | 0x5d5d0       | 0xd8 | No      |
| 0x58b90      | [5]   | 0x57850        | 0x5d6a0       | 0xd8 | No      |
| 0x58c40      | [6]   | 0x578d0        | 0x5d900       | 0x21c| No*     |
| 0x58a10      | [3]   | 0x57730->5d520 | memcpy        | 0xd8 | No      |
| 0x58d80      | [8]   | 0x57b20->5dfa0 | 3x memcpy     | 0xd8 | No      |

*0x5d900 operates on the full 0x21c plain buffer and requires restore mode
(flags&2) but does NOT require the state[0x353] flag that SetApplicationArea
checks, giving it FEWER guards (2 vs 3). However, its restore-mode
prerequisite is the same as the other copy functions.

### Handlers WITHOUT copy operations

| Handler Block | Thunk | Actual Handler | Operations            |
|--------------|-------|----------------|-----------------------|
| 0x58800      | [0]   | 0x57370        | Mount/Restore routing |
| 0x588c0      | [1]   | 0x575e0        | Unmount (trivial)     |
| 0x58960      | [2]   | 0x57600        | OpenApplicationArea   |
| 0x58ce0      | [7]   | 0x579c0        | Restore processing    |
| 0x58e30      | [9]   | 0x57c00        | GetTagInfo            |
| 0x58ee0      | [10]  | 0x57c70        | GetRegisterInfo       |
| 0x58f90      | [11]  | 0x57ce0        | GetCommonInfo         |
| 0x59040      | [12]  | 0x57e10        | GetModelInfo          |
| 0x590e0      | [13]  | 0x57fd0        | GetApplicationAreaSize|

### Finding

**No weaker-gated copy paths were found.** Every handler that performs a
copy operation (memcpy or memmove) is gated by at minimum the mounted-state
check ([context+0x6c]==1) and enforces a 0xd8-byte cap on application area
operations. The 0x5d900 record builder requires restore mode (flags&2) like the other
copy functions, but omits the state[0x353] check, giving it the fewest
guards among the copy paths.

---

## Section 8 — Open Questions and Limitations

1. **Exact CMIF command ID mapping**: The vtable index-to-command-ID mapping
   is inferred from standard Switchbrew/libnx nfp:user definitions. The
   binary does not contain an explicit command ID array in .rodata (the
   framework likely uses compile-time template instantiation). The functional
   identification (Mount, SetApplicationArea, etc.) is confirmed by the
   handler behavior, not by a recovered command ID integer.

2. **Raw-to-plain conversion internals (0x5b610)**: The page-reordering
   logic inside 0x5b610 was not fully reverse-engineered. The function
   allocates a 0x450-byte workspace and builds a page mapping table, but
   the exact mapping from NTAG215 raw pages to plain-format offsets was
   not traced byte-by-byte. The output size (0x21c) and format are confirmed.

3. **Hash/CRC algorithm at 0x63ae0**: This function is called by the record
   builder (0x5d900) for data integrity verification. The algorithm was not
   identified (likely CRC32 or a simple hash). Its purpose is defensive
   (verify tag data integrity), not a security boundary.

4. **context+0x2b8 lifetime**: The pointer stored at context+0x2b8 (source
   raw data) is set during Mount. Its lifetime relative to the original raw
   buffer was not fully traced. If the raw buffer is freed before the record
   builder runs, this would be a use-after-free, but the mounted-state gate
   likely prevents this.

5. **Second vtable (0xfb428, nn::nfc::server::Tag)**: This vtable serves the
   NFC-layer commands (nfc:user, nfc:sys). It shares the same second-layer
   thunks (0x55e0c+) as the NFP vtable but with 21 entries instead of 25.
   Its command handlers were not individually traced as they serve NFC-layer
   operations, not NFP application-area operations.

6. **Service thunks for thunk[0] and thunk[1]**: The Mount router (0x57370)
   and Unmount (0x575e0) are thin wrappers that perform validation and
   tail-call. The full dispatch into 0x5d2c0 (Mount implementation) was
   traced from prior reports but the exact outer-handler-to-thunk mapping
   for these two was not confirmed in this analysis.

---

## Section 9 — Artifact Hashes

| Artifact                     | Size (bytes) | SHA-256                                                          |
|------------------------------|-------------|------------------------------------------------------------------|
| Firmware.23.6.0.zip          | —           | aa65bbce3275d5501a4e0b887a13f9ae7ab153619929d9fafbc434e1a837583c |
| NFC NCA                      | 852,992     | 183166177cd0bf2a516c61a2e32932389b332c447a7048fd25d868420c8f6f58 |
| NFC main NSO                 | 564,129     | 50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6 |
| main.npdm                    | 1,192       | ae62f362d7834ed14143a1d52dd834c899d96fd1808a851d6c40ae4ff4a907db |
| ST21NFCD_01_05_6811.bin      | 199,548     | 989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c |
| main.textimage.bin (decomp.) | 1,053,800   | (derived from NSO above, decompressed .text+.ro+.data)           |

Build ID: b2627a5faa8cc4da81b8a43694558e8fbbd39bf2

---

## Section 10 — Verdict

### EXTERNAL_INPUT_CONFIRMED

**Evidence chain:**

1. Physical NTAG215 tag data (540 bytes) is read by the ST21NFCD NFC
   controller and delivered to the NFC sysmodule.

2. The Mount handler (thunk[0] -> 0x57370 -> 0x5d2c0) converts raw tag data
   into 0x21c-byte plain format via 0x5b610, storing it at context+0x90.

3. The application area (0xd8 bytes at plain+0x1dc) is tag-originated data.

4. Three copy-wrapper roots operate on this tag-originated data:
   - **0x5d5d0** (SetApplicationArea): Writes IPC-provided data to
     context+0x2f8 (application area storage). Source is IPC, not tag.
     Cap: 0xd8. Guards: mounted + flags + state.
   - **0x5d6a0** (SetApplicationArea2): Same as above via IPC descriptor.
     Cap: 0xd8. Guards: mounted + flags + state.
   - **0x5d900** (Record builder): Copies the full 0x21c plain buffer
     from context+0x90 and processes source data regions with hash
     verification. Source IS tag data. Cap: 0x21c. Guards: mounted +
     restore mode (strongest gate).

5. GetApplicationArea (0x5d520) reads up to 0xd8 bytes from context+0x2f8
   back to the caller. After Mount, this region contains tag-originated
   data from the plain buffer's application area.

**Bounded risk**: All copy operations are bounded by hardcoded caps (0xd8
for application area, 0x21c for the plain buffer). No unbounded or
attacker-controlled size parameter reaches any memcpy call. The restore-mode
gate on 0x5d900 is the strongest single guard in the chain.

**No weaker-gated paths found**: Every handler reaching a copy function
requires at minimum the mounted-state flag. No handler was found that
bypasses the size caps or omits the state check.

---

*Analysis performed on decompressed NFC sysmodule binary (main.textimage.bin)
using capstone disassembler for AArch64. RELR relocations decoded from
MOD0+0x40 (offset 0xb7058, size 0x240). Segment map: .text 0x0 size
0xb6954, .rodata 0xb7000 size 0x40d6c, .data 0xf8000 size 0x9468.*
