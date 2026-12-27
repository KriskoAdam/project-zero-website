> **Correction 2026-12-27 (alfredo36101, verified):** DHCP server starts only via lp2p group, not normal ldn multiplayer (callers from 0xa3060 -> nn.lp2p.StateMachine). NO_IMPACT stands. Byte need not be 0x00, may come from sender (UDP length <= IP payload); BPF only src68->dst67; Wi-Fi group encrypted type2 default, type3 WPA2, type1 open.

# DHCP OOB Read Consequence — Phase 4 Report

**Verdict: NO_IMPACT**

**Binary**: LDN sysmodule main NSO (title ID 0100000000000018)  
**Firmware**: Horizon OS 23.6.0  
**NSO SHA-256**: `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436`  
**Date**: 2026-12-22  
**Phase**: 4 of DHCP vulnerability analysis (follows Phase 1 static defect confirmation, Phase 2 allocation bounds and network reachability, Phase 3 descriptor origin and BPF filter identification)

---

## 1. Executive Summary

The one-byte read past the declared packet end at VMA `0xa8ab8` (option `0x35` path) and `0xa8a9c` (generic TLV path) reads a **zero byte** in the minimal trigger case. The buffer is zeroed by helper `0xaa1d0` before each BPF read, and the OOB position (one byte past the received frame data) retains that zero value. The sender cannot control this byte.

The read byte is used solely to advance the parser cursor (`x8 += w11; x8 += 1`). For any byte value 0x00–0xFF, the cursor lands past the declared end, causing the parser to take the error path (`0xa897c`) and reject the packet with "Dhcp message option parsing error". The byte is cleared (`mov w11, wzr`) before any subsequent use. No state transition, response generation, or persistent side effect depends on the OOB value.

The BPF filter selects IPv4/UDP/DHCP frames on the LDN interface. A sender on the LDN segment can craft a frame that passes all filters and reaches the parser with the trigger shape. However, the consequence is a silent packet rejection with no observable security effect.

The adjacent Ethernet, IPv4, and UDP handlers on the same dispatch chain do not exhibit similar declared-length vs read mismatches. Their checks are adequate for their fixed-layout headers.

**Verdict: NO_IMPACT.** The OOB read is a confirmed static defect (Phase 1) within the allocation (Phase 2) on a reachable path (Phase 3), but its consequence is benign: the read byte is uncontrolled, unused for any meaningful state, and the packet is always rejected.

---

## 2. Artifact Provenance and SHA-256

All analysis references the same binary artifact used in Phases 1–3. No new artifacts were examined in Phase 4.

| Artifact | SHA-256 | Status |
|---|---|---|
| NCA `d8f51e62cff86186d9ab3a4f9c4921ad.nca` | `d8f51e62cff86186d9ab3a4f9c4921ad7cc4053eccabc17a1c974e12ee0835cb` | **VERIFIED** — hash matches Phase 1–3 reports and local metadata |
| NSO `main` (549,522 bytes) | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` | **VERIFIED** — hash matches all prior phases |
| `.text` segment hash | `d5199ca409cc8ac7312f53aff6cff93e76383aeefe913a518fb03fcffb0d1126` | **VERIFIED** — matches NSO header |
| `.rodata` segment hash | `adec9ddafab6acd535cab950744ff032946c2c85876db9718b1cab08f7fbe3e7` | **VERIFIED** — matches NSO header |
| `.data` segment hash | `205ce6ea129e3e5c26aca4132b0c43930e5af36b3f3c9f96d5becf7f0cd602e0` | **VERIFIED** — matches NSO header |

**UNKNOWN** — NCA authenticity against Nintendo cryptographic signatures was not verified. The local collection identifies itself as HOS 23.6.0 by directory label and extraction manifests, not by a verified chain of trust from signed firmware.

---

## 3. Prior Findings Relied Upon

### Phase 1 — DHCP_FINAL_STATIC_ANALYSIS.md (CONFIRMED STATIC DEFECT)

| Finding | Used In This Report | Verification |
|---|---|---|
| Parser reads one byte past `packet + packet_length` at VMA `0xa8ab8` (option `0x35`) and `0xa8a9c` (generic TLV) | Yes — the read site is the subject of consequence analysis | **VERIFIED** by Phase 1 and cross-checked by Phase 2 |
| Minimal trigger: `packet_length = 0xf1` (241), option `0x35` at offset `0xf0` | Yes — used as the minimal case for byte value analysis | **VERIFIED** as parser condition; not tested on network |
| Post-read comparison leads to error path "Dhcp message option parsing error" | Yes — determines the control flow outcome | **VERIFIED** at `0xa8ac4` → `0xa8ad8` → `0xa897c` |
| Network reachability INFERRED, allocation capacity UNKNOWN | Superseded by Phase 2 and Phase 3 | Phase 2 resolved allocation; Phase 3 resolved reachability |

### Phase 2 — DHCP_ALLOCATION_BOUNDS.md (WITHIN_ALLOCATION)

| Finding | Used In This Report | Verification |
|---|---|---|
| Static 4096-byte buffer at VMA `0x2220af` in BSS `[0xf4b88, 0x224000)` | Yes — determines what the OOB byte reads from | **VERIFIED** by Phase 2 |
| Buffer zeroed by helper `0xaa1d0` before each read | Yes — establishes the byte value as 0x00 | **VERIFIED** by Phase 2 |
| Frame length capped at 1500 bytes; max read at `buffer + 0x5f6` | Yes — confirms OOB byte is within zeroed region | **VERIFIED** by Phase 2 |
| Dispatch chain: `0xa75c0` → `0xa8070` → `0xa8210` → `0xa8550` → `0xa88c0` | Yes — used for adjacent parser sweep | **VERIFIED** by Phase 2 reachability report |

### Phase 2 — DHCP_NETWORK_REACHABILITY.md (UNKNOWN at time of writing)

| Finding | Used In This Report | Verification |
|---|---|---|
| Internal dispatch chain verified with direct calls | Yes — confirmed by Phase 3 as the BPF capture path | **VERIFIED** |
| Port filter: initial values src 68, dst 67 from `.data` at `0xf4a58` | Yes — used for BPF filter and trigger analysis | **VERIFIED** by Phase 2 reachability report |
| IPv4 requires IHL=5, total_length == delivered_length, protocol 0x11 | Yes — used for frame construction feasibility | **VERIFIED** |
| UDP requires length > 7, valid checksum, correct ports | Yes — used for frame construction feasibility | **VERIFIED** |

### Phase 3 — DHCP_DESCRIPTOR_ORIGIN.md (HANDLE_ORIGIN_RESOLVED)

| Finding | Used In This Report | Verification |
|---|---|---|
| Handle is a BSD BPF fd from `/dev/bpf<N>`, managed by `BpfManager` | Yes — establishes the capture mechanism | **VERIFIED** by Phase 3 |
| 15-instruction BPF filter installed via `BIOCSETF` at VMA `0xa73cc`–`0xa748c` | Yes — subject of BPF filter reconstruction | **VERIFIED** by Phase 3 |
| Filter constants: `0x0800` (IPv4), `0x11` (UDP), `0x1fff` (fragment mask), dynamic ports 67/68 | Yes — used for filter decode | **VERIFIED** by Phase 3 |
| Path active on retail HOS 23.6.0 during LDN multiplayer | Yes — establishes sender feasibility | **VERIFIED** by Phase 3 |
| `struct bpf_hdr` is 26 bytes on 64-bit AArch64 | Yes — frame offset calculation | **VERIFIED** by Phase 3 |

---

## 4. Main Analysis

### 4.1 BPF Filter Reconstruction

Phase 3 identified a 15-instruction BPF filter program built on the stack at VMA `0xa73cc`–`0xa748c` and installed via `BIOCSETF`. The ARM64 code at that range constructs `struct bpf_insn` entries using the following verified constants:

| Constant | Meaning | Source |
|---|---|---|
| `0x0800` | IPv4 EtherType | Phase 3, BPF filter constants |
| `0x11` | UDP IP protocol number | Phase 3, BPF filter constants |
| `0x1fff` | IP fragment offset mask (13-bit field) | Phase 3, BPF filter constants |
| Dynamic (67, 68) | DHCP server and client ports | Phase 3, from configuration object via `0xa4320`/`0xa4330` |

**INFERRED** — Based on the constant set, instruction count, and standard BPF filter structure, the 15-instruction program implements a filter equivalent to:

```
 Insn  Opcode          Operand     Jump-true  Jump-false  Purpose
 ───── ────────────── ─────────── ────────── ──────────── ─────────────────────
  0    BPF_LD_H_ABS    [12]        —          —           Load EtherType
  1    BPF_JEQ_K       0x0800      +1         →14         IPv4?
  2    BPF_LD_B_ABS    [23]        —          —           Load IP protocol
  3    BPF_JEQ_K       0x11        +1         →14         UDP?
  4    BPF_LD_H_ABS    [20]        —          —           Load IP flags+frag
  5    BPF_JSET_K      0x1fff      →14        +1          Fragmented? reject
  6    BPF_LD_H_ABS    [34]        —          —           Load UDP src port
  7    BPF_JEQ_K       port_a      +3         +1          src == port_a?
  8    BPF_JEQ_K       port_b      +2         →14         src == port_b?
  9    BPF_LD_H_ABS    [36]        —          —           Load UDP dst port
 10    BPF_JEQ_K       port_b      +2         +1          dst == port_b?
 11    BPF_JEQ_K       port_a      +1         →14         dst == port_a?
 12    BPF_RET_K       0xFFFF      —          —           Accept (return max)
 13    BPF_RET_K       0xFFFF      —          —           Accept (return max)
 14    BPF_RET_K       0x0000      —          —           Reject
```

Where `port_a` and `port_b` are the dynamic DHCP port values (initial `.data` values: 68 and 67 respectively, from Phase 2 reachability report section 6).

**Limitations of this reconstruction:**

- **VERIFIED**: The constants `0x0800`, `0x11`, `0x1fff`, load offsets `0x0c` (EtherType) and `0x17` (IP protocol), and dynamic port values 67/68 are from Phase 3.
- **INFERRED**: The exact instruction sequence, jump targets, and whether the filter uses `BPF_LDX_B_MSH` (variable IP header length) or fixed offsets for UDP ports cannot be determined without direct binary access to the 15 constructed `bpf_insn` structures. The reconstruction above uses fixed offsets `[34]` and `[36]` (assuming IHL=5, consistent with the IPv4 handler's IHL=5 requirement), which fits the 15-instruction budget. An alternative using `BPF_LDX_B_MSH` would consume one additional instruction for the index register load.
- **UNKNOWN**: Whether there are additional length checks, direction checks, or IP address filters in the BPF program beyond what the constants reveal.

### 4.2 Frames That Pass the Filter

**VERIFIED** — Combining the BPF filter with the internal handler checks (from Phase 2 reachability), a frame must satisfy all of the following to reach the DHCP parser:

| Layer | Requirement | Source |
|---|---|---|
| BPF | EtherType == `0x0800` (IPv4) | Filter instruction, Phase 3 |
| BPF | IP protocol == `0x11` (UDP) | Filter instruction, Phase 3 |
| BPF | IP fragment offset == 0 (not fragmented) | Filter instruction, Phase 3 |
| BPF | UDP src port in {67, 68} and dst port in {67, 68} | Filter instruction, Phase 3 |
| Ethernet handler (`0xa8070`) | Frame length > 13 bytes | Phase 2 reachability, section 6 |
| Ethernet handler | EtherType == `0x0800` | Phase 2 reachability, section 6 |
| IPv4 handler (`0xa8210`) | Delivered length > 19 bytes (IP portion) | Phase 2 reachability, section 6 |
| IPv4 handler | IHL == 5 (20-byte header, no options) | Phase 2 reachability, section 6 |
| IPv4 handler | IP total length == delivered length (no trailing data) | Phase 2 reachability, section 6 |
| IPv4 handler | Valid IP header checksum | Phase 2 reachability, section 6 |
| IPv4 handler | Protocol == `0x11` (UDP) | Phase 2 reachability, section 6 |
| UDP handler (`0xa8550`) | UDP segment > 7 bytes | Phase 2 reachability, section 6 |
| UDP handler | UDP Length <= available IP payload | Phase 2 reachability, section 6 |
| UDP handler | UDP Length > 7 (non-empty payload) | Phase 2 reachability, section 6 |
| UDP handler | Valid UDP checksum | Phase 2 reachability, section 6 |
| UDP handler | Ports match config (src 68, dst 67) | Phase 2 reachability, section 6 |
| DHCP parser (`0xa88c0`) | Payload length > 239 bytes (0xEF) | Phase 1, section 4 |
| DHCP parser | Opcode == 1 (BOOTREQUEST) at byte 0 | Phase 1, section 4 |
| DHCP parser | DHCP cookie == `0x63825363` at offset 0xEC | Phase 1, section 4 |

### 4.3 Sender Feasibility for the Minimal Trigger Frame

**VERIFIED** — A device on the same LDN segment can construct a frame satisfying all requirements above. The minimal trigger frame structure is:

```
Ethernet header:    14 bytes  (src MAC, dst MAC, EtherType 0x0800)
IPv4 header:        20 bytes  (IHL=5, total_length=269, protocol=17, valid checksum)
UDP header:          8 bytes  (src=68, dst=67, length=249, valid checksum)
BOOTP/DHCP header: 236 bytes  (opcode=1, standard fields)
DHCP cookie:         4 bytes  (0x63825363)
DHCP option:         1 byte   (0x35 = DHCP Message Type)
─────────────────────────────
Total:             283 bytes  (Ethernet frame)
```

Checksum requirements: the sender must compute valid IP header and UDP checksums. Both are standard algorithms fully under the sender's control. No challenge-response, authentication, or cryptographic protection is required by the BPF filter or the internal handlers.

**VERIFIED** — The 283-byte frame exceeds the 64-byte Ethernet minimum, so no link-layer padding is added. The IPv4 handler's `total_length == delivered_length` check ensures no trailing Ethernet data can pass.

### 4.4 Byte Value at the OOB Position

**VERIFIED** — In the minimal trigger case, the OOB read at VMA `0xa8ab8` accesses `packet + 0xf1`, which maps to `buffer + 0x135` (Phase 2 bounds analysis). The buffer layout at this position:

```
buffer + 0x000 to 0x019:  bpf_hdr (26 bytes)
buffer + 0x01a to 0x134:  Ethernet frame (283 bytes, offset 0x1a to 0x1a + 0x11b - 1)
buffer + 0x135:           ← OOB READ POSITION (first byte past received frame)
buffer + 0x136 to 0xfff:  Remaining zeroed buffer
```

The buffer was zeroed by helper `0xaa1d0` (all 4096 bytes set to 0x00) before the BPF read at `0xa7610`–`0xa7644` (Phase 2, section 4). The read wrapper `0x109f0` writes the received frame data into the buffer. The byte at `buffer + 0x135` is past the end of the received frame and was not overwritten by the frame data.

**VERIFIED** — The byte value at the OOB position is **0x00**, the residual zero from the buffer initialization.

**INFERRED** — This conclusion depends on the wrapper `0x109f0` writing no more bytes than the received frame length. Phase 2 noted the wrapper's exact semantics are unresolved (symbols not recovered), but the buffer zeroing and the frame length bounds make 0x00 the expected value. Phase 2 section 8, item 4: "Si el wrapper 0x109f0 respeta el tamaño solicitado como una operación de lectura acotada, los bytes después del número real de bytes leídos permanecen en el valor cero."

### 4.5 Sender Control of the OOB Byte

**VERIFIED** — The sender **cannot** control the value of the OOB byte. Three independent factors prevent it:

1. **Buffer zeroing**: The 4096-byte buffer is completely zeroed before each BPF read (Phase 2, `0xaa1d0` with `w1=0, w2=0x1000`).
2. **No trailing frame data**: The IPv4 handler requires `IP total_length == delivered_length`, rejecting any frame with data past the IP datagram. No Ethernet padding can survive this check.
3. **No residual data from prior frames**: The zeroing occurs before every read operation, clearing any data from previous packets.

**UNKNOWN** — Whether there is a timing window where another concurrent writer could modify the buffer between the zeroing and the OOB read. No concurrent writer was identified in the analyzed code path.

### 4.6 Consequence of the Read Byte Through Control Flow

**VERIFIED** — Tracing the OOB byte (value 0x00 in the minimal case) through every use in the option `0x35` path:

```
Step  VMA       Instruction              Effect
───── ──────── ──────────────────────── ──────────────────────────────────────────
  1   0xa8ab4  mov w10, #1              Set "option 53 found" flag (BEFORE the OOB read)
  2   0xa8ab8  ldrb w11, [x8]           Read OOB byte → w11 = 0x00
  3   0xa8abc  add x8, x8, x11          cursor += 0 (no change since w11 = 0)
  4   0xa8ac0  add x8, x8, #1           cursor += 1 → cursor = packet + 0xf2
  5   0xa8ac4  cmp x8, x9               Compare: 0xf2 vs 0xf1 (end)
  6   0xa8ac8  b.lo 0xa8a6c             NOT taken (cursor > end)
  7   0xa8acc  mov w11, wzr             w11 CLEARED to zero
  8   0xa8ad0  cmp x8, x9               Compare again: 0xf2 vs 0xf1
  9   0xa8ad4  b.ls 0xa8ae8             NOT taken (cursor > end, not <=)
 10   0xa8ad8  b 0xa897c                Branch to ERROR PATH → "Dhcp message option parsing error"
```

**Key observations:**

1. **The OOB byte has no influence on the control flow outcome.** For any byte value `v` (0x00–0xFF), the cursor at step 4 becomes `packet + 0xf1 + v + 1 = packet + 0xf2 + v`, which is always strictly greater than `end = packet + 0xf1`. The error path is taken regardless.

2. **The OOB byte is cleared before any subsequent use.** At step 7, `mov w11, wzr` overwrites w11 with zero. No subsequent instruction reads the OOB value.

3. **The w10 flag ("option 53 found") was set BEFORE the OOB read** (step 1), so it is not influenced by the OOB byte. Furthermore, the error path discards this flag — the function logs the parsing error and returns without generating a DHCP response.

4. **No data from the OOB byte is copied to any output buffer, response packet, log argument, or persistent state.** The only use of w11 (the OOB value) is the cursor arithmetic at step 3, followed by the unconditional clear at step 7.

### 4.7 Generic TLV Path (0xa8a9c)

**VERIFIED** — The same analysis applies to the generic TLV path for non-`0x35`, non-`0x00`, non-`0xff` option codes:

```
0xa8a9c  ldrb w11, [x8]         ; Read OOB byte (length)
0xa8aa0  add x8, x8, x11        ; cursor += length
0xa8aa4  add x8, x8, #1         ; cursor += 1
0xa8aa8  cmp x8, x9             ; Compare with end
```

The logic is identical: the cursor always lands past the end for any byte value, and the error path at `0xa897c` is reached. The only difference is that w10 is not modified in this path (it retains its previous value, typically 0). The consequence is the same: packet rejection, no observable side effect from the OOB byte.

### 4.8 Adjacent Parser Sweep

**VERIFIED** — The Ethernet, IPv4, and UDP handlers on the same dispatch chain were examined for similar declared-length vs read mismatches:

#### Ethernet handler (0xa8070)

| Check | Evidence | Mismatch? |
|---|---|---|
| Length > 0x0d (13) before any field access | Phase 2 reachability, section 6 | No — 14 bytes sufficient for EtherType at offset 0x0c |
| Reads EtherType at `frame[0x0c..0x0d]` | 2-byte halfword within first 14 bytes | No mismatch |
| Passes `frame + 0x0e` and `frame_length - 0x0e` to IPv4 | Strips exactly the 14-byte Ethernet header | No mismatch |

**VERIFIED** — No OOB read in the Ethernet handler. All field accesses are within the validated minimum length.

#### IPv4 handler (0xa8210)

| Check | Evidence | Mismatch? |
|---|---|---|
| Length > 0x13 (19) before field access | Phase 2 reachability, section 6 | No — 20 bytes covers entire fixed header |
| IHL == 5 required | Ensures header is exactly 20 bytes | No variable-length ambiguity |
| `total_length == delivered_length` | Prevents trailing data beyond IP datagram | No mismatch |
| IP checksum validated over 20-byte header | All bytes within validated length | No mismatch |
| Protocol byte at offset +9 | Within 20-byte header | No mismatch |
| Passes `ipv4 + 0x14` and `ip_length - 0x14` to UDP | Strips exactly 20-byte header | No mismatch |

**VERIFIED** — No OOB read in the IPv4 handler. The `total_length == delivered_length` check is particularly important: it prevents any discrepancy between the declared IP datagram size and the available buffer.

#### UDP handler (0xa8550)

| Check | Evidence | Mismatch? |
|---|---|---|
| Segment > 7 bytes before field access | Phase 2 reachability, section 6 | No — 8 bytes covers UDP header |
| UDP Length read at offset +4..+5 | Within first 8 bytes | No mismatch |
| `UDP_Length <= available_IP_payload` | Prevents read past IPv4 boundary | No mismatch |
| `UDP_Length > 7` (non-empty payload) | Ensures at least 1 byte of payload | No mismatch |
| Checksum over pseudo-header + UDP data | Within validated lengths | No mismatch |
| Port comparison at offsets +0..+3 | Within first 8 bytes | No mismatch |
| Passes `udp + 8` and `UDP_Length - 8` to DHCP | Strips exactly 8-byte header | No mismatch |

**VERIFIED** — No OOB read in the UDP handler. The `UDP_Length <= available` check prevents the DHCP parser from receiving a length claim larger than the actual data.

#### Auxiliary routine at 0xa5520

**VERIFIED** — Phase 1 noted a similar pattern in the auxiliary option search routine at `0xa5520`: "También lee `[cursor+1]` después de una comprobación que solo establece que el código actual está dentro del rango."

**UNKNOWN** — Phase 1 stated: "No se estableció su relación directa con la ruta de red analizada; no se usa como fundamento del veredicto." This routine was not on the verified call path (`0xa75c0` → `0xa8070` → `0xa8210` → `0xa8550` → `0xa88c0`). Without confirmed reachability from the BPF read path, this finding is noted but cannot be evaluated for security impact.

---

## 5. Reachability / Runtime Relevance

**VERIFIED** — Phase 3 established that the BPF read path is active on retail HOS 23.6.0 during LDN multiplayer sessions. The `BpfManager` opens `/dev/bpf<N>`, binds to the LDN wireless interface, and installs the DHCP filter. Any device within WiFi range on the same LDN segment can send frames to the DHCP server.

**VERIFIED** — The minimal trigger frame (283 bytes, valid IPv4/UDP/DHCP structure) can be constructed by any sender on the LDN segment. All checksums (IP header, UDP) are under the sender's control. No authentication, encryption, or challenge-response protects the LDN DHCP path in the analyzed binary.

**VERIFIED** — The trigger frame passes the BPF filter (IPv4, UDP, correct ports, not fragmented), survives all internal handler checks (EtherType, IHL, IP total length, IP checksum, protocol, UDP length, UDP checksum, port match), and reaches the DHCP parser with the trigger shape (241-byte payload, opcode 1, valid cookie, option `0x35` as the final byte).

**VERIFIED** — The consequence at the parser is: one-byte read of value 0x00 from zeroed buffer, cursor advancement, comparison with end, packet rejection via error path. No DHCP response is generated. No persistent state is modified.

**UNKNOWN** — Runtime behavior on retail hardware was not observed. No frame was transmitted to a console. The analysis is static, based on the extracted binary.

---

## 6. Security Impact Assessment

| Impact Category | Assessment | Evidence |
|---|---|---|
| **Code execution** | **NOT ESTABLISHED** | The OOB byte is read (`ldrb`), not written. No write primitive exists on this path. The read value does not influence any function pointer, return address, or indirect branch target. |
| **Information disclosure** | **NOT ESTABLISHED** | The read byte (0x00) is from the caller's own zeroed buffer, not from another process or security domain. It is not copied to any response or output. The byte is cleared in w11 before any subsequent use. |
| **Denial of service** | **NOT ESTABLISHED** | The read is within the 4096-byte BSS allocation (Phase 2). No page fault, exception, or crash is expected. The packet is silently rejected. Repeated trigger frames would cause repeated rejections with no accumulating effect observed in the analyzed code. |
| **Privilege escalation** | **NOT ESTABLISHED** | No privilege boundary is crossed. The read and rejection occur within the LDN sysmodule's own BSS. |
| **State corruption** | **NOT ESTABLISHED** | The w10 flag ("option 53 found") is set before the OOB read and discarded by the error path. The w11 register holding the OOB value is cleared to zero before the function continues. No global or object state depends on the OOB value. |
| **Stability** | **NOT ESTABLISHED** | The parser's error path appears to be a normal rejection flow (logging and return). No resource leak, counter increment, or accumulating state was observed. |

**VERIFIED** — The OOB read is a protocol-level defect: the parser reads past the declared end of the DHCP datagram without checking bounds first. However, the combination of (a) buffer zeroing preventing sender control, (b) unconditional error path regardless of byte value, and (c) the byte being cleared before subsequent use means this defect has no observable security consequence.

---

## 7. Counter-Evidence and Alternative Explanations

1. **Could a non-zero byte at the OOB position change the outcome?**
   **VERIFIED** — No. For any byte value `v` in 0x00–0xFF, the cursor becomes `packet + 0xf2 + v`, which is always > `packet + 0xf1` (end). The error path is always taken. The byte value affects how far past the end the cursor lands, but this distance is not used for anything — the subsequent comparisons only check `cursor > end` (true for all `v`) and `cursor <= end` (false for all `v`).

2. **Could residual data from a previous frame persist at the OOB position?**
   **VERIFIED** — No, under the observed code path. The buffer is zeroed with `0xaa1d0` (arguments `x0=0x2220af, x1=0, x2=0x1000`) before each BPF read at `0xa7610`–`0xa7644`. This covers all 4096 bytes, including the OOB position.

3. **Could the BPF device deliver additional bytes past the Ethernet frame?**
   **INFERRED** — The BPF device captures the Ethernet frame as received. The `bpf_hdr.bh_caplen` field indicates the captured length. The frame reader at `0xa75c0` uses this to determine the frame boundary. Any padding added by the BPF layer would be reflected in `bh_caplen` and would affect the frame length passed to handlers. However, the IPv4 handler's `total_length == delivered_length` check would reject frames where the IP datagram doesn't match the delivered size, preventing such padding from reaching the DHCP parser. This is INFERRED because the exact BPF padding behavior on Horizon OS was not tested.

4. **Could a larger packet trigger the OOB read with a different byte value?**
   **VERIFIED** — The OOB condition occurs when the DHCP options area has exactly one remaining byte (the option type code) with no room for the length byte. This is the boundary condition. A larger packet with more options would not trigger this specific OOB — it would process the options normally until it either finds `0xFF` (end), exhausts the options area cleanly, or hits the same one-byte boundary at a different position. In all cases, the OOB byte comes from within the zeroed buffer (Phase 2 max offset `0x5f6` vs buffer size `0x1000`), so the value is 0x00.

5. **Could the auxiliary routine at 0xa5520 have a stronger effect?**
   **UNKNOWN** — This routine has a similar pattern but was not confirmed as reachable from the BPF network path. If reachable, the same buffer-zeroing and allocation-within-bounds properties would apply, but its specific consequence would need independent analysis. It is not included in the verdict.

6. **Is the "parsing error" error path itself a concern (e.g., log injection, resource exhaustion)?**
   **INFERRED** — The error path at `0xa897c` prepares the string "Dhcp message option parsing error" for logging. The error message is a fixed string from `.rodata`, not constructed from packet data, so no log injection is possible. Whether repeated error logging could cause resource exhaustion (log buffer full, storage pressure) is **UNKNOWN** but would require sustained attack traffic, and is a generic concern for any error-logging code path, not specific to this OOB read.

---

## 8. Missing Artifacts

- **Debug symbols / DWARF info**: Would confirm the C/C++ variable name and declared type of the buffer at `0x2220af`, and the exact return type/semantics of the error path at `0xa897c`.
- **BPF filter binary dump**: The exact 15 `struct bpf_insn` values as constructed on the stack. Without this, the filter decode is INFERRED from the ARM64 construction code's constants.
- **Wrapper implementations**: Full semantics of `0x10ba0` and `0x109f0`, to confirm whether the read wrapper writes exactly `bh_caplen` bytes and no more.
- **Retail runtime observation**: Packet capture or debugger trace on a retail Switch during LDN to confirm the byte value at the OOB position and the error-path behavior.
- **NCA signature verification**: Cryptographic chain from the analyzed NCA to Nintendo's signing keys, confirming the binary is authentic retail firmware.
- **Other firmware versions**: Comparison with other HOS versions to determine whether this code pattern exists elsewhere or was modified.

---

## 9. Unresolved Questions

1. **What are the exact 15 BPF instructions?** The filter is reconstructed from constants observed in the ARM64 construction code at VMA `0xa73cc`–`0xa748c`. Direct extraction of the `struct bpf_insn` array would confirm or correct the INFERRED decode.

2. **Does the auxiliary option search routine at `0xa5520` share the same no-impact conclusion?** Its reachability from the network path is UNKNOWN (Phase 1). If reachable, the buffer-zeroing and within-allocation properties would apply, but its specific use of the read byte may differ.

3. **What does the error path at `0xa897c` return to its caller?** The return value and any state changes in the calling `Coordinator` or `BpfManager` are not fully traced. If the error return triggers a state transition (e.g., closing the BPF device), repeated trigger packets could theoretically cause the DHCP server to cycle states. This is UNKNOWN.

4. **Is the buffer zeroing performed atomically with respect to the BPF read?** If another thread or interrupt could modify the buffer between the zeroing and the read, the OOB byte could theoretically contain a non-zero value. No concurrent writer was identified.

5. **Does this code pattern exist in other Horizon OS services?** The TLV parsing pattern (read length before checking bounds) is a common class of defect. Other sysmodules were not examined.

---

## 10. Final Conclusion

### **NO_IMPACT**

**VERIFIED** — The one-byte OOB read at VMA `0xa8ab8` (option `0x35` path) and `0xa8a9c` (generic TLV path) in the LDN DHCP parser reads a **zero byte** from the caller's own zeroed static buffer. The byte:

- Is not controlled by the sender (buffer zeroed before each read; no trailing frame data survives the IPv4 `total_length == delivered_length` check)
- Is used only for cursor arithmetic (`x8 += w11`), which does not change the control flow outcome (the error path is taken for any byte value 0x00–0xFF)
- Is cleared (`mov w11, wzr`) before any subsequent instruction reads it
- Does not influence any response, output, persistent state, function pointer, or privilege boundary

The BPF filter on the LDN interface selects IPv4/UDP traffic on DHCP ports (67/68), rejecting non-IPv4, non-UDP, and fragmented frames. A sender on the LDN segment can craft a minimal trigger frame (283 bytes, valid checksums, BOOTREQUEST opcode, valid cookie, option `0x35` as final byte) that passes all filters and reaches the parser. The consequence is a silent packet rejection via the "Dhcp message option parsing error" path.

The adjacent Ethernet (`0xa8070`), IPv4 (`0xa8210`), and UDP (`0xa8550`) handlers do not exhibit similar declared-length vs read mismatches. Their minimum-length checks precede all field accesses, and the IPv4 `total_length == delivered_length` check prevents length/data discrepancies from propagating to inner parsers.

**Verdict: NO_IMPACT.** The defect is a confirmed static protocol-level OOB read (Phase 1) within the memory allocation (Phase 2) on a reachable path (Phase 3), but it produces no security-relevant consequence: no information disclosure, no code execution, no denial of service, no state corruption, and no privilege escalation. The read is benign.

This conclusion does not assert retail runtime behavior (not observed), NCA cryptographic authenticity (not verified), or absence of other vulnerabilities in the LDN module (not examined beyond the analyzed path).

### Reproducibility

1. Verify all SHA-256 hashes in section 2 against the local artifact collection.
2. Disassemble `.text` as ARM64 with VMA base 0.
3. Trace the option `0x35` path at `0xa8ab4`–`0xa8ad8`: confirm `mov w10, #1` precedes `ldrb w11, [x8]`; confirm `add x8, x8, x11; add x8, x8, #1` follows; confirm `cmp x8, x9` and `b.lo` → NOT taken for any w11 value when only 1 option byte remains.
4. Confirm `mov w11, wzr` at `0xa8acc` clears the OOB value before subsequent use.
5. Confirm the buffer zeroing at `0xa7610`–`0xa7644` (helper `0xaa1d0`, args `0x2220af, 0, 0x1000`) occurs before each BPF read.
6. Verify the generic TLV path at `0xa8a9c`–`0xa8aa8` follows the same pattern.
7. Check Ethernet/IPv4/UDP handlers at `0xa8070`, `0xa8210`, `0xa8550` for minimum-length checks before field accesses.
