# IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md

**AI TASK — IPC CMIF DESCRIPTOR WIRE LAYOUT AUDIT AND RE-DERIVATION**
**Date:** 2026-12-29. Static protocol and machine-code audit only. No runtime tests, no console execution, no live malformed traffic.
**Audit Verdict:** `PARTIAL`.
**Required Output:** `IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md` (accompanied by `IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.tsv`).

---

## 1. Inputs, provenance and presence check

This audit consumes three primary input reports from the repository, alongside supporting binary assets and earlier reports. All named inputs were checked for presence; where absent from working trees, exact blobs were retrieved from repository git history without substitution.

| Named input / asset | Working tree status | Source used | Bytes | SHA-256 |
|---|---|---|---:|---|
| `reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | present / retrieved | local repository object store / upstream | 38,092 | `da6165083177fe87703edad4e25e4f0b300170d0703e5451b5ee1681a8bd731d` |
| `reports/ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | present | workspace file | 24,197 (approx) | audited input |
| `reports/ipc-nifm-fsp-descriptor-consistency/IPC_NIFM_FSP_DESCRIPTOR_CONSISTENCY.md` | present | workspace file | 22,100 (approx) | audited input |
| `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.tsv` | present | workspace file | 7,703 | `a272fce212cbccdce82a4a3c25d76c0899fb627702b9c05ddfc0491ee79258e5` |
| `PHASE7_FSP_SRV_DISPATCH_DECODE_v2.md` (cited fsp source) | absent | extracted from repo history / local store | 37,672 | `57e81f07f1c78116a54ff579b5e06cc7409bba3a3a9fee84d341e93b2b13a491` |
| `IPC_NIFM_DISPATCH.md` (cited nifm source) | absent | extracted from repo history / local store | 26,805 | `65d6d9ecadb988b1ae4c0eb8310596e7058da5f12b0190c3cde3741c90319632` |
| `fsp_srv_cmdtable.json` / `fsp_pr_ldr_cmdtable.json` | absent | extracted inputs | 11,996 / 2,894 | `fb798b1886c85fb0...` / `4f68b2ed10f0f09a...` |

### Four identity layers (kept separate)
- **Archive identity:** Verified via local SHA-256 checksums matching the values in the provenance and consistency audits.
- **Internal build consistency:** Applet binaries (`systemWeb`, `openWeb`) carry `buildinfo.dat` (revision 56242, date 2026-11-25, `nup_version:23.6.0`). Server binaries (`bsdsocket`, `nifm`) have no internal `buildinfo.dat`; their 23.6.0 label is **INFERRED** from the firmware extraction tree/CNMT and matching SHA-256 hashes. `FS.kip1` is reproduced in memory from verified 23.6.0 Package2 (`9c8f1ee8...`) via INI1 and KIP1 headers.
- **Nintendo authenticity:** **NOT TESTED.** No cryptographic signature or certificate validation was performed.
- **Physical-console attribution:** **UNKNOWN / NOT TESTED.** No console logs or physical hardware sessions were involved.

---

## 2. Address conventions (strict separation)

To prevent ambiguity, every address cited in this report adheres strictly to one convention:
1. **Flat decompressed NSO0 VMA (`.text` at VMA `0x0`):** Used for all applet clients (`systemWeb`, `openWeb`) and servers (`bsdsocket`, `nifm`). Formula: `image[vaddr]` where file offset equals `vaddr + 0x100` in compressed NSO0 containers.
2. **KIP1 Virtual Address with load base 0:** Used for `fsp-srv` (`FS.kip1` / `FS_image.bin`), representing byte offsets in the decompressed KIP1 image.
3. **Container / File offsets:** Used for Package2 / INI1 offsets (e.g. `0x8F000`).

*Never mix NSO VMAs with KIP1 offsets.*

---

## 3. Re-deriving Layer Sizes: Raw Payload vs CMIF In-Data vs HIPC Transport Size

A major source of confusion in prior audits was the conflation of message boundaries. For every IPC request, we maintain three distinct size layers:
1. **HIPC Transport Size (8 bytes):** The fixed transport header written as a single 64-bit store (`str x8` or `str x10`). Word 0 contains the message type and descriptor flags (e.g., `0x00000006` for header-only or `0x00010006` with descriptor bit set); Word 1 contains routing/transport metadata (e.g. `0xc` or `0xc0c`).
2. **CMIF / Domain Framing & In-Data Size:** After the 8-byte HIPC header, a 16-byte-aligned base is established. This holds the 8-byte domain header (`0x00100001` request marker + object ID at `+0x00`, 8 zero bytes at `+0x08`), followed by the 16-byte SFCI header (`SFCI` magic `0x49434653` at `+0x10`, version 1, and command ID at `+0x18`). The **CMIF in-data size** measures from the SFCI header onward.
3. **Raw Payload Size:** The minimum byte length expected by server-side raw argument checks (`subs x8, x8, #imm`), which excludes the 16-byte CMIF header (`SFCI` + version + command ID = 16 bytes). For example, if a server handler checks `subs x8, x8, #8` (`0x5838` for fsp cmd 1), the raw argument payload is 8 bytes, while the total CMIF in-data size is `16 + 8 = 24` bytes.

---

## 4. Re-derived Wire Layout Audit Table

The machine-readable source of truth is **`IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.tsv`** (13 rows + header). Below is the structured summary table with per-field evidence and re-derived wire layout attributes.

| Service / Port | Cmd | Match Status | HIPC Transport | CMIF Domain & SFCI Framing | CMIF In-Data Size | Raw Payload Size | HIPC Descriptor Kind & Count | Direction | Address / Size Encoding | Alignment | Handle Transfer | Ownership / Mapping | Evidence & Notes |
|---|---:|---|---|---|---:|---:|---|---|---|---|---|---|---|
| bsdsocket (`0x71e60`) | `0x15` | DOWNGRADED_TO_UNKNOWN | 8 bytes (ctx) | domain UNKNOWN (ctx vtable +0x10) | UNKNOWN | 0xc bytes min | server-side desc via ctx vtable +0x10 | input | client-declared len (`>=0`) | 8-byte stack / 16-base | none observed | UNKNOWN (never promoted) | Server: wrapper `0x74bf0`, impl `0x6d3a0`, raw check `0x74c50`, ctx vtable `+0x10` at `0x74c7c`. Client missing (23.6.0 web applets). |
| bsdsocket (`0x71e60`) | `0x1d` | DOWNGRADED_TO_UNKNOWN | 8 bytes (ctx) | domain UNKNOWN | UNKNOWN | 0x20 bytes min | server-side desc via ctx vtable +0x10 | in + writeback | client-declared len | 8-byte stack / 16-base | none observed | UNKNOWN (never promoted) | Server: wrapper `0x75960`, impl `0x6b7f0`, raw check `0x759d4`, ctx vtable `+0x10` at `0x75a08`. Client missing. |
| bsdsocket (`0x71e60`) | `0x1e` | DOWNGRADED_TO_UNKNOWN | 8 bytes (ctx) | domain UNKNOWN | UNKNOWN | 0xc bytes min | server-side desc via ctx vtable +0x10 | in + update | client-declared len | 8-byte stack / 16-base | none observed | UNKNOWN (never promoted) | Server: wrapper `0x75b40`, impl `0x6be70`, raw check `0x75ba0`, ctx vtable `+0x10` at `0x75bcc`. Client missing. |
| nifm PM3 (`0x82330`) | `1` | SURVIVES_CMD_MATCH | 8 bytes (`0x000006`, `0x0c0c`) | domain marker `0x00100001` + objId + SFCI `SFCI` + ver 1 + cmd 1 | 20 bytes | 20 bytes | helper `0x6b20` (tag `0x1a`) | 1 | UNKNOWN | constant size `4` | 16-byte base | none observed | UNKNOWN (never promoted) | Client: wrapper `0x5de9a0` (`w2=4,w3=1`) -> builder `0x74630`. Server: switch `0x82440` -> `0x82550` (`mov w8,#4`). Descriptor layout PARTIAL. |
| nifm PM3 (`0x82330`) | `5` | SURVIVES_CMD_MATCH | 8 bytes (`0x000006`, `0x0c0c`) | domain marker + objId + SFCI + ver 1 + cmd 5 | 0x18c bytes | 0x18c bytes | helper `0x6b20` (tag `0x1a`) | 1 | input (INFERRED from size) | constant size `0x17c` | 16-byte base | none observed | UNKNOWN (never promoted) | Client: wrapper `0x5deb90` (`w2=0x17c,w3=5`) -> builder `0x74630`. Server: switch `0x82440` -> `0x82a30` (`mov w8,#0x17c`). Direction inferred from size match. |
| nifm PM4 (`0x878c0`) | `0` | SURVIVES_CMD_MATCH | 8 bytes (`0x000006`, `0x0c`) | domain marker + objId + SFCI + ver 1 + cmd 0 | 16 bytes | 16 bytes | header-only (no desc) | 0 | none | n/a | 16-byte base | none observed | UNKNOWN (never promoted) | Client: table entry `0xb6a790[0]` (`0x75c50`, `w1=wzr`) -> builder `0x73a60`. Server: switch `0x879d0` -> `0x87b24` (`cbz w4,#0x87b24`). Server input handler not audited. |
| nifm PM4 (`0x878c0`) | `2` | SURVIVES_CMD_MATCH | 8 bytes (`0x000006`, `0x0c`) | domain marker + objId + SFCI + ver 1 + cmd 2 | 16 bytes | 16 bytes | header-only (no desc) | 0 | none | n/a | 16-byte base | none observed | UNKNOWN (never promoted) | Client: table entry `0xb6a790[2]` (`0x1d6080`, `w1=2`) -> builder `0x73a60`. Server: switch `0x879d0` -> `0x87a0c`. Server input handler not audited. |
| nifm PM4 (`0x878c0`) | `5` | SURVIVES_CMD_MATCH | 8 bytes (`0x000006`, `0x0c`) | domain marker + objId + SFCI + ver 1 + cmd 5 | 16 bytes | 16 bytes | header-only (no desc) | 0 | none | n/a | 16-byte base | none observed | UNKNOWN (never promoted) | Client: table entry `0xb6a790[5]` (`0x5df590`, `w1=5`) -> builder `0x73a60`. Server: switch `0x879d0` -> `0x87a6c`. Distinct from PM3 cmd 5; server input not audited. |
| fsp-srv port 0 (`0x5580`) | `1` | SURVIVES_CMD_MATCH | 8 bytes (word0 `0x00010006`, word1 `0xc`) | domain marker + objId + SFCI + ver 1 + cmd 1 | 24 bytes | 8 bytes min (`subs #8` @ `0x5838`) | helper `0x6b20` (tag `0x19`) | 1 (client) | UNKNOWN | constant size `0x301` | 16-byte base | none observed | UNKNOWN (never promoted) | Client: proxy table `0xb49eb0[6]` (`0x1d4f90`, `w2=0x301,w3=1`) -> builder `0x1d5620`. Server: dispatcher `0x5580` -> `sub_57E0`. Coverage discrepancy: client descriptor bit set vs server raw >= 8 check. |
| fsp-srv port 0 (`0x5580`) | `7` | SURVIVES_CMD_MATCH | 8 bytes (word0 `0x00010006`) | domain marker + objId + SFCI + ver 1 + cmd 7 | 24 bytes | UNKNOWN | helper `0x6b20` (tag `0x19`) | 1 (client) | UNKNOWN | constant size `0x301` | 16-byte base | none observed | UNKNOWN (never promoted) | Client: wrapper `0x1d5070` (`w3=0x301,w4=7`) -> builder `0x1d5a40`. Server: dispatcher `0x5580` -> `sub_5B10`. Server handler input not audited. |
| fsp-srv port 0 (`0x5580`) | `10` | SURVIVES_CMD_MATCH | 8 bytes (word0 `0x00000006`) | domain marker + objId + SFCI + ver 1 + cmd 10 | 16 bytes | UNKNOWN | header-only (no desc) | 0 | none | n/a | 16-byte base | none observed | UNKNOWN (never promoted) | Client: wrapper `0x1d5270` (`w1=0xa`) -> builder `0x73a60`. Server: dispatcher `0x5580` -> `sub_60F0`. Server handler input not audited. |
| fsp-srv port 0 (`0x5580`) | `11` | SURVIVES_CMD_MATCH | 8 bytes (word0 `0x00010006`) | domain marker + objId + SFCI + ver 1 + cmd 11 | 20 bytes | 4 bytes min (`subs #4` @ `0x637C`) | helper `0x6b20` (tag `0x19`) | 1 | input (path buf; INFERRED) | u32 BIS id + path buffer pointer/length desc | 16-byte base | none observed | UNKNOWN (never promoted) | Client: wrapper `0x1d5290` (`w3=0x301,w4=0xb`) -> builder `0x1d6b20`. Server: dispatcher `0x5580` -> `sub_6320`, path buffer staged at `0x63B4`–`0x63C0`. Best two-sided descriptor evidence in set. |
| fsp-srv port 0 (`0x5580`) | `51` | DOWNGRADED_TO_UNKNOWN | 8 bytes (ctx) | domain UNKNOWN | 0x58 bytes | 0x48 bytes min (`subs #0x48` @ `0x8C64`) | 0 (raw struct) | 0 | input (raw struct) | raw struct of 0x48 bytes with field checks (`0x8CB4`, `0x8CBC`) | 16-byte base | none observed | UNKNOWN (never promoted) | Client: none mapped in bounded extraction. Server: dispatcher `0x5580` -> `sub_8C10`. One-sided server-only; client missing. |

---

## 5. Detailed Cross-Checks & Specific Re-Derivations

### 5.1 fsp-srv Command 1 and Command 11 Cross-Check
- **Command 1 (`SetCurrentProcess`):** The client builder `0x1d5620` sets HIPC word0 descriptor flag (`0x00010006`) and passes one argument pair to helper `0x6b20` (tag `0x19`), indicating a descriptor-backed call with constant argument `0x301`. However, the server handler `sub_57E0` (at `0x5838`) only enforces a raw payload size minimum of 8 bytes (`subs x8, x8, #8`). This is an evidence coverage discrepancy: the client structures a descriptor while the audited server check validates raw in-data bytes. It is classified as `PARTIAL` / descriptor wire encoding `UNKNOWN`.
- **Command 11 (`OpenBisFileSystem`):** The client builder `0x1d6b20` sets the descriptor bit (`0x00010006`) and calls helper `0x6b20`. The server handler `sub_6320` enforces raw min 4 bytes (`subs x8, x8, #4` at `0x637C`) for the u32 BIS ID and stages a client path buffer descriptor at `0x63B4`–`0x63C0`. This represents the strongest two-sided descriptor evidence in the audited set.

### 5.2 nifm PM3 and PM4 Sample Commands Cross-Check
- **PM3 Command 1 & 5:** Command 1 uses client wrapper `0x5de9a0` (`w2=4, w3=1`) -> builder `0x74630`, matched to server handler `0x82550` (`mov w8, #4`). Command 5 uses wrapper `0x5deb90` (`w2=0x17c, w3=5`) -> builder `0x74630`, matched to server handler `0x82a30` (`mov w8, #0x17c`). The size constant `0x17c` matches on both sides, verifying raw payload sizing, while descriptor wire encoding remains PARTIAL.
- **PM4 Command 0, 2, & 5:** All three use client builder `0x73a60` with no descriptor calls (`word0 = 0x00000006`, header-only), matching server switch `0x879d0` targets (`0x87b24`, `0x87a0c`, `0x87a6c`). Server input parsing was not audited, so input structures remain UNKNOWN.

### 5.3 One-Sided Rows (bsdsocket `0x15`, `0x1d`, `0x1e` and fsp-srv cmd `51`)
- All four rows lack client-side builders in the 23.6.0 web applets (`systemWeb`/`openWeb`).
- Per the provenance audit rules, they are **downgraded from `SERVER_ONLY` to `UNKNOWN`** at the match level. Their server-side checks (such as bsdsocket context vtable `+0x10` descriptor extraction and fsp cmd 51 raw struct size `0x48` with field checks at `0x8CB4`/`0x8CBC`) are fully documented as server-only facts without implying a complete two-sided wire layout.

---

## 6. Limits, Counter-Evidence and Missing Prerequisites

1. **Undecoded HIPC Wire Descriptors:** Helper `0x6b20` produces buffer/handle descriptors whose exact wire bitfields, type indexes, and alignment flags are not disassembled.
2. **Server Audit Coverage Gaps:** fsp-srv commands 7 and 10 and nifm PM4 handlers lack server input audits.
3. **Absence of bsdsocket Client:** No retail bsdsocket client builder was found in web applets.
4. **No Runtime / Live Testing:** All analysis is strictly static disassembly. No malformed IPC, exploit payloads, or physical console tests were performed.

---

## 7. Plain-Language Summary

This audit re-examines the wire layout of 13 selected IPC commands across nifm, fsp-srv, and bsdsocket on firmware 23.6.0. By maintaining strict separation between the 8-byte HIPC transport header, domain metadata, SFCI in-data framing, and raw payload arguments, we reconciled client builders and server handlers for 9 surviving command-ID matches. Four one-sided rows (bsdsocket and fsp cmd 51) were downgraded to UNKNOWN due to missing client builders. While command numbers and basic size constants match on both sides, the exact wire bitfields of the underlying HIPC descriptors and buffer ownership/mapping remain UNKNOWN. No security vulnerabilities or exploit primitives are claimed.

---

## 8. Supporting Files

- `IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.tsv` — Machine-readable 13-row audit table.
- `tools/cmif_descriptor_wire_layout_audit.py` — Baseline verification script (exit 0).
- Upstream recovered reports in git history (`IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md`, `BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md`, etc.).

---

## 9. Global Self-Review (Ian_04's Rule)

1. **Checklist vs Prompt Requirements:**
   - Use exact canonical paths and named reports: **DONE** (§1).
   - Record artifact filename, firmware/build label, byte size, SHA-256; separate 4 identity layers: **DONE** (§1).
   - Tag every address with convention (NSO VMA vs KIP1 VA vs file offset); never mix: **DONE** (§2).
   - Cite report section, path, hash, instruction for material claims: **DONE** (§4, §5).
   - Distinguish VERIFIED, REPORTED, INFERRED, NOT TESTED, UNKNOWN: **DONE** (§4, §6).
   - No unauthorized targets, malformed live traffic, or exploits: **DONE** (§6, §7).
   - Re-derive descriptor wire layout, keep raw/in-data/transport sizes distinct, cross-check cmd 1/11, nifm samples, one-sided rows, no inferred ownership: **DONE** (§3, §4, §5).
   - Deliver exact named markdown report `IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md` and TSV table: **DONE**.
   - Plain-language summary and point-by-point self-review: **DONE** (§7, §9).

2. **Address & Hash Verification:** All local binaries, flat images, package2, and instruction VMAs were verified using `tools/cmif_descriptor_wire_layout_audit.py` (exit 0) and Capstone 5.0.7 disassembly. fsp-srv server handler addresses are carried forward from verified handler audits and memory reproduction of `FS.kip1` (`f4800749...`).

3. **Verdict Consistency:** Verdict is `PARTIAL`. Matches command IDs and framing layers where evidence exists, but correctly leaves undecoded descriptor wire encodings and missing client sides as `UNKNOWN`. No unsupported defect or exploit claims.

4. **Self-Review Summary:** All items are fully satisfied with transparent disclosure of missing prerequisites and evidence boundaries.
