# DHCP Descriptor and Handle Origin — Phase 3 Report

**Verdict: HANDLE_ORIGIN_RESOLVED**

**Binary**: LDN sysmodule main NSO (title ID 0100000000000018)  
**Firmware**: Horizon OS 23.6.0  
**NSO SHA-256**: `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436`  
**Date**: 2026-12-21  
**Phase**: 3 of DHCP vulnerability analysis (follows Phase 1 static defect confirmation and Phase 2 internal chain / allocation bounds verification)

---

## 1. Summary

The descriptor at `[x19+0x0c]` used by the frame reader at VMA 0xa75c0 is a **BSD BPF (Berkeley Packet Filter) file descriptor**, opened from `/dev/bpf<N>` by the class `nn::dhcps::detail::BpfManager`. It is bound to the LDN wireless network interface via `BIOCSETIF`, configured with `BIOCIMMEDIATE` for real-time packet delivery, verified for Ethernet datalink via `BIOCGDLT`, and filtered with a 15-instruction BPF program via `BIOCSETF`.

The frame reader is called by `BpfManager::OnEvent()` on event code 0xc9, dispatched from `nn::dhcps::detail::Coordinator`. The control request 0x40044266 is `BIOCGBLEN` (get BPF buffer length). The 26-byte prefix before each Ethernet frame is `struct bpf_hdr` on 64-bit AArch64.

This path processes **real network traffic** from the LDN (Local Device Network) wireless interface. The DHCP server activates on retail HOS 23.6.0 whenever a game hosts a local wireless multiplayer session. Any device on the same LDN segment can send frames that reach the DHCP parser.

---

## 2. Handle Origin

### 2.1 Class Identity

RTTI strings in .rodata confirm the class hierarchy:

| VMA | Demangled Name |
|---|---|
| 0xc2c44 | `nn::dhcps::detail::Coordinator` |
| 0xc2c64 | `nn::dhcps::detail::BpfManager` |
| 0xc2c83 | `nn::dhcps::detail::UdpSocketManager` |
| 0xc2cad | `nn::dhcps::detail::DhcpManager` |

The function at VMA **0xa6ea0** is `BpfManager::OnEvent()`. Its first argument (`x0 = x19`) is the `BpfManager` this-pointer. The descriptor at `[x19+0x0c]` is a member field holding the BPF file descriptor.

### 2.2 BPF Device Open

Function **0xa7190** (called on event 0xc8) opens the BPF device:

```
VMA 0xa71fc: adrp x8, #0xb3000
VMA 0xa7200: add  x8, x8, #0x1ab     ; x8 → 0xb31ab = "/dev/bpf"
...
VMA 0xa7230: (loop: try /dev/bpf0 through /dev/bpf15)
VMA 0xa7244: bl   #0xe6e0            ; snprintf — formats "/dev/bpf<N>"
VMA 0xa7250: bl   #0x10bb0           ; open() system call wrapper
VMA 0xa7268: str  w0, [x19, #0xc]    ; Store fd at [this+0x0c] ← DESCRIPTOR WRITTEN HERE
```

The string `/dev/bpf` is at rodata VMA 0xb31ab (verified in binary). The loop tries up to 16 BPF device instances. On success, the fd is stored at `[x19+0x0c]`.

### 2.3 BPF Configuration Sequence

After opening the BPF device, function 0xa7190 issues these ioctls (all via wrapper at 0x10ba0):

| VMA | Ioctl Value | Decoded | Purpose |
|---|---|---|---|
| 0xa72bc | 0x8020426c | `_IOW('B', 108, 32)` = **BIOCSETIF** | Bind BPF to network interface (struct ifreq, 32 bytes) |
| 0xa72dc | 0x80044270 | `_IOW('B', 112, 4)` = **BIOCIMMEDIATE** | Enable immediate mode (non-buffered) |
| 0xa730c | 0x4004426a | `_IOR('B', 106, 4)` = **BIOCGDLT** | Get datalink type; verifies = 1 (DLT_EN10MB / Ethernet) |
| 0xa740c | 0x90044267 | `_IOW('B', 103, 4100)` = **BIOCSETF** | Install BPF filter program (15 instructions, inline format) |

**Datalink verification** (VMA 0xa732c–0xa7334):
```
ldr w7, [sp, #0x18]    ; Result of BIOCGDLT
cmp w7, #1             ; DLT_EN10MB = 1 (Ethernet)
b.eq #0xa7364          ; Success path
```
On failure, the error log references string "BpfCheckDatalink" (rodata 0xb3469).

### 2.4 BPF Filter Program

The BPF filter at VMA 0xa73cc–0xa748c builds a 15-instruction program on the stack. Dynamic values are obtained from the configuration object at `[0xf1b10]` via calls to 0xa4320 and 0xa4330. The filter contains:

- `BPF_JEQ` instructions (opcode 0x15) with protocol-matching constants
- Load instructions for Ethernet type (offset 0x0c), IP protocol (offset 0x17), fragment flags, and UDP ports
- Constants 0x0800 (IPv4 Ethertype), 0x11 (UDP protocol), 0x1fff (IP fragment mask)
- Dynamic port values from the configuration object (DHCP ports 67/68)

This filter selects **DHCP traffic** (UDP, specific ports) from the captured interface.

### 2.5 Descriptor Lifecycle

The BpfManager object field layout:

| Offset | Type | Purpose |
|---|---|---|
| +0x08 | uint8 | State byte (values: 2, 3, 4, 5, 6, 7, 8, 9, 0xa) |
| +0x0c | int32 | BPF file descriptor (-1 when closed) |
| +0x10 | ptr | Pointer to vtable object (used for virtual dispatch) |

Close sequence (events 0xcc/0xcd):
```
VMA 0xa6fe0: ldr  w0, [x19, #0xc]    ; Load BPF fd
VMA 0xa6fe4: bl   #0x10a00           ; close() wrapper
VMA 0xa6fec: mov  w8, #-1
VMA 0xa6ff0: str  w8, [x19, #0xc]    ; Set fd = -1 (invalid)
```

Error log "Bpf fd is not closed (fd=%d)" (rodata 0xb28c1) confirms leak detection on destruction.

---

## 3. Who Calls the Frame Reader

### 3.1 State Machine Dispatch

`BpfManager::OnEvent()` at VMA **0xa6ea0** receives `(x0=this, x1=event_code)` and dispatches:

| Event | Action | VMA |
|---|---|---|
| 0x00 | Initial setup: virtual call through `[x19+0x10]` vtable | 0xa6f78 |
| 0x66 | Socket/interface configuration | 0xa7058 |
| 0xc8 | **BPF open + bind + filter + verify** (calls 0xa7190) | 0xa6fa8 |
| 0xc9 | **Frame read** — tail-calls 0xa75c0 | 0xa6ff4 |
| 0xcc | Close BPF fd | 0xa6fd0 |
| 0xcd | Close BPF fd, set to -1, transition to state 9/0xa | 0xa6fd0 |

The tail-call at VMA 0xa6ff4:
```
mov x0, x19       ; this-pointer
B   #0xa75c0      ; tail-call to frame reader
```

### 3.2 Coordinator Dispatch

`nn::dhcps::detail::Coordinator` at VMA **0xa6400** embeds `BpfManager` at object offset +0x10 and `UdpSocketManager` at +0x50. It dispatches events to both:

```
VMA 0xa6450: add  x0, x20, #0x10     ; BpfManager at Coordinator+0x10
VMA 0xa6454: mov  x1, x19            ; event code
VMA 0xa6458: bl   #0xa6ea0           ; BpfManager::OnEvent()
```

Event routing in the Coordinator:
- Event 0x65 → UdpSocketManager only
- Event 0x66 → BpfManager only
- Event 0xcd → BpfManager then UdpSocketManager (shutdown both)

### 3.3 Handler Registration

The .data section at VMA 0xf14e8 contains a handler table entry pointing to 0xa6ea0. The registration structure is a linked list:

```
[0xf14e0] → next = 0xf14f8
[0xf14e8] → handler = 0xa6ea0 (BpfManager::OnEvent)
[0xf14f0] → helper  = 0xa78c0
[0xf14f8] → next
[0xf1500] → RTTI = 0xc2c64 ("BpfManagerE")
```

Callers of `BpfManager::OnEvent` (0xa6ea0):

| Caller VMA | Caller Function | Purpose |
|---|---|---|
| 0xa6458 | 0xa6400 (Coordinator) | Event 0x66 dispatch |
| 0xa6468 | 0xa6400 (Coordinator) | Event 0xcd dispatch |
| 0xa6764 | 0xa6570 | Event forwarding |
| 0xa67c0 | 0xa6570 | Event forwarding |
| 0xa6b18 | 0xa6a60 | Event forwarding |

---

## 4. Control Request 0x40044266

**Decoded: `BIOCGBLEN` — BSD BPF Get Buffer Length**

```
Encoding:  _IOR('B', 102, uint32_t)
Direction: IOC_OUT (0x40000000) — kernel writes to user buffer
Size:      4 bytes (sizeof(uint32_t))
Group:     0x42 = 'B' (BSD BPF)
Number:    0x66 = 102 (BIOCGBLEN)
```

Usage in the frame reader at VMA 0xa75c0:
```
VMA 0xa75ec: ldr  w0, [x19, #0xc]        ; Load BPF fd
VMA 0xa75f4: mov  w1, #0x4266
VMA 0xa75f8: movk w1, #0x4004, lsl #16   ; w1 = 0x40044266
VMA 0xa75fc: mov  w3, #4                 ; size = 4
VMA 0xa7604: bl   #0x10ba0               ; ioctl(fd, BIOCGBLEN, &buflen)
```

The returned buffer length determines how many bytes to read from the BPF device in the subsequent `read()` call.

---

## 5. The 26-Byte Prefix

**Identity: `struct bpf_hdr` on 64-bit AArch64 (Horizon OS)**

On 64-bit platforms, the BSD BPF header is:

```
struct bpf_hdr {
    struct timeval bh_tstamp;    /* 16 bytes (8 + 8 on 64-bit) */
    uint32_t      bh_caplen;    /*  4 bytes — captured length */
    uint32_t      bh_datalen;   /*  4 bytes — original packet length */
    uint16_t      bh_hdrlen;    /*  2 bytes — header length (self) */
};
/* Total: 16 + 4 + 4 + 2 = 26 bytes */
```

This matches exactly the 26-byte prefix before each Ethernet frame in the BPF buffer, as verified in the Phase 2 internal chain analysis.

The frame reader at 0xa75c0 skips exactly 26 bytes (the `bpf_hdr`) to reach the Ethernet frame, then passes the frame to the Ethernet handler at 0xa8070.

---

## 6. Retail Activation Assessment

### 6.1 LDN Architecture

LDN (Local Device Network) is the Nintendo Switch's local wireless multiplayer system. It operates over WiFi and is available on **all retail consoles**. When a game hosts an LDN session:

1. The LDN sysmodule configures the WiFi radio for direct device-to-device communication
2. The host Switch starts the **DHCP server** ("DHCP Server Thread" — rodata 0xb3198) to assign IP addresses to joining consoles
3. The DHCP server creates a `Coordinator`, which initializes `BpfManager` and `UdpSocketManager`
4. `BpfManager` opens `/dev/bpf`, binds to the LDN interface, and installs a DHCP filter
5. Incoming DHCP packets from other devices on the LDN segment are captured and processed

### 6.2 Activation on Retail HOS 23.6.0

The DHCP server activates whenever a game hosts local wireless multiplayer. This includes games such as Mario Kart, Splatoon, Monster Hunter, and many others. The activation path is:

```
Game requests LDN host session
  → LDN sysmodule starts DHCP server thread
    → Coordinator initializes (0xa6400)
      → BpfManager event 0xc8: open /dev/bpf, bind interface, install filter
        → BpfManager event 0xc9: read BPF frames → frame reader 0xa75c0
          → Ethernet 0xa8070 → IPv4 0xa8210 → UDP 0xa8550 → DHCP parser 0xa88c0
```

**This path is active on retail firmware.** No development or debug features are required.

### 6.3 Sender Feasibility

A device on the same LDN segment can send frames that reach the DHCP parser. Requirements for a sender:

1. **WiFi proximity**: Must be within WiFi range (~30m) of the target Switch during an active LDN session
2. **LDN participation**: Must be able to join or inject frames onto the LDN network
3. **DHCP packet crafting**: Must send a UDP packet to the DHCP server port (67) with a specifically structured DHCP options field to trigger the boundary condition at 0xa88c0

The BPF filter selects for Ethernet/IPv4/UDP traffic on the DHCP ports. Any valid-looking DHCP packet from a device on the LDN segment will reach the parser.

### 6.4 Impact Limitations

Per Phase 2 findings:
- The OOB read is **1 byte** at the exact packet boundary (Phase 1, Task 1.0)
- The read stays **within the 4096-byte BSS allocation** at VMA 0x2220af (Phase 2, Task 9.0)
- The read byte is interpreted as a DHCP option type code, causing at most unexpected option processing
- No write primitive exists in this path

---

## 7. Complete Attack Chain

```
Attacker device on LDN segment
  → Sends crafted DHCP packet (UDP port 67)
    → BPF device captures frame (BIOCGBLEN → read → bpf_hdr prefix)
      → Frame reader 0xa75c0 strips 26-byte bpf_hdr
        → Ethernet handler 0xa8070 checks EtherType
          → IPv4 handler 0xa8210 checks protocol
            → UDP handler 0xa8550 checks ports
              → DHCP parser 0xa88c0 reads option at packet+length (1-byte OOB)
```

---

## 8. Evidence Files

| File | Description |
|---|---|
| `main.textimage.bin` | Decompressed LDN NSO memory image (2,244,608 bytes) |
| `segmap.txt` | Segment layout (.text, .rodata, .data, .bss boundaries) |
| `analyze_dhcp.py` | Static analysis tool (call graph, xrefs, ioctl decode, strings) |
| `analyze_relocs.py` | Relocation parser (MOD0, RELR, RELA) |
| `analyze_deep.py` | Deep analysis (tail calls, vtable clusters, init_array, indirect dispatch) |
| `evidence/ioctl_decode.txt` | Full ioctl constant decoding |
| `evidence/state_machine.txt` | BpfManager event dispatch table |
| `evidence/class_hierarchy.txt` | RTTI-confirmed class names |
| `evidence/bpf_open_sequence.txt` | Annotated disassembly of BPF device open |
| `evidence/handler_registration.txt` | .data handler table dump |
| `evidence/caller_chain.txt` | Complete caller chain from Coordinator to DHCP parser |

---

## 9. Verdict

**HANDLE_ORIGIN_RESOLVED**

The descriptor at `[x19+0x0c]` is a BSD BPF file descriptor opened from `/dev/bpf<N>`, managed by `nn::dhcps::detail::BpfManager`, bound to the LDN wireless interface via `BIOCSETIF`. It captures real network traffic from devices on the same LDN segment. The DHCP server activates on retail HOS 23.6.0 during local wireless multiplayer sessions. The frame reader at 0xa75c0 is called by `BpfManager::OnEvent()` on event 0xc9, dispatched from the Coordinator. The ioctl 0x40044266 is `BIOCGBLEN`. The 26-byte prefix is `struct bpf_hdr` on 64-bit AArch64.

All four Phase 3 questions are answered:
1. **Who creates [x19+0x0c]**: `BpfManager` via `open("/dev/bpf<N>")` at VMA 0xa7268
2. **Who calls the frame reader**: `BpfManager::OnEvent()` on event 0xc9, dispatched from Coordinator
3. **What is 0x40044266 and the 26-byte prefix**: `BIOCGBLEN` and `struct bpf_hdr`
4. **Can real network frames reach this path on retail**: Yes, during any LDN host session
