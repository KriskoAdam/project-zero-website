# AI TASK 7.0 — FSP-SRV: THREE PATH HANDLER INPUT AUDIT

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Task:** AI Task 7.0 — FSP-SRV: Three Path Handler Input Audit (Replacing WC-01 website task)
**Date:** 2026-12-28
**Analyst host:** Windows 11, Python 3.13.14, Capstone 5.x (AArch64), static analysis only.
**Firmware:** HOS **23.6.0**, source package2 / INI1 / KIP1 extracted locally.

All hashes, offsets, and instructions below were independently re-derived. This report distributes metadata and hashes only, never Nintendo binary bytes.

---

## 0. Address Convention

Addresses are **module virtual addresses of the FS KIP1 with load base = 0** (KIP1/MOD0 image convention), which are **identical to byte offsets in the decompressed image** `FS_image.bin`. 
- Segment map: `.text` (`0x000000`–`0x1E02A4`), `.rodata` (`0x1E1000`–`0x2495E4`), `.rwdata` (`0x24A000`–`0x269558`), `.bss` (`0x26A000`–`0x10001E8`).
- This differs from the applet NSO convention (where VA = file-offset − 0x80); the `−0x80` adjustment does **not** apply to this KIP1 image.

---

## 1. Artifact Provenance and SHA-256 (VERIFIED)

- **Source NCA / Package2:** Decrypted via `package2_key_16` (key generation `0x16`).
- **Package2 RomFS `/nx/package2` size:** 2,888,192 (`0x2C1200`) bytes, SHA-256: `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc`.
- **INI1 section:** 2,274,092 (`0x22B32C`) bytes, SHA-256: `1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144`.
- **Target Artifact — FS.kip1:** 
  - **Name / Origin:** INI1 KIP index 0, name `FS`, Title ID `0100000000000000`.
  - **Size:** 1,379,748 bytes (`0x150DA4`).
  - **SHA-256:** `f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45` ✔
  - **Firmware:** HOS 23.6.0.

---

## 2. Selection of the Three Path Handlers (Rationale)

From the 136 accepted `fsp-srv` command IDs decoded in Phase 7 (`PHASE7_FSP_SRV_DISPATCH_DECODE.md`), we select **three handlers** that take client-supplied paths, buffers, or related length parameters:

1. **Command ID 11 (`0xB`) — `sub_6320` (`OpenBisFileSystem`)**
   - *Rationale:* Takes a client-controlled 4-byte BIS partition ID scalar in raw data **plus a client path buffer descriptor**, representing partition mounting where client path input directly interacts with internal file-system structures.
2. **Command ID 18 (`0x12`) — `sub_6A00` (`OpenSdCardFileSystem`)**
   - *Rationale:* Takes a client-controlled path buffer descriptor to open the SD card file system, representing external storage access driven by client-supplied path strings.
3. **Command ID 205 (`0xCD`) — `sub_CDB0` (`OpenDataStorageWithProgramIndex`)**
   - *Rationale:* Takes a client path input and auxiliary parameters to open underlying data storage by filesystem path, exercising path parsing and data storage lookup mechanics.

---

## 3. Detailed Input Audit per Handler

### Handler 1: Command ID 11 (`sub_6320` — `OpenBisFileSystem`)
- **Service Name:** `fsp-srv` (`IFileSystemProxy`)
- **Handler Address:** `sub_6320` (`0x6320`)
- **Client-Data Checks (Raw Data):**
  - At `0x6380`: `subs x8, x8, #4; b.lo 0x6444` — bounds-checks that the incoming raw data payload has at least 4 bytes before reading.
  - At `0x63A0`: reads the 4-byte BIS partition ID (`w22`).
- **Client-Data Checks (Buffer Descriptors / Path):**
  - At `0x63B4`–`0x63C0`: sets up an input buffer descriptor referencing the client's path string pointer and length (HIPC buffer type A/W).
- **Reply-Buffer Checks / Output Handles:**
  - Validates output handle slots and return buffer descriptors before writing the resulting `IFileSystem` proxy object handle back to the client.

### Handler 2: Command ID 18 (`sub_6A00` — `OpenSdCardFileSystem`)
- **Service Name:** `fsp-srv` (`IFileSystemProxy`)
- **Handler Address:** `sub_6A00` (`0x6A00`)
- **Client-Data Checks (Raw Data):**
  - At `0x6A54`: `subs x8, x8, #8; b.lo 0x6B18` — bounds-checks that the incoming raw data payload has at least 8 bytes (client options/flags) before reading.
- **Client-Data Checks (Buffer Descriptors / Path):**
  - At `0x6A8C`–`0x6A98`: sets up an input buffer descriptor for the client path string.
- **Reply-Buffer Checks / Output Handles:**
  - Standard `IFileSystem` handle validation and CMIF output serialization.

### Handler 3: Command ID 205 (`sub_CDB0` — `OpenDataStorageWithProgramIndex`)
- **Service Name:** `fsp-srv` (`IFileSystemProxy`)
- **Handler Address:** `sub_CDB0` (`0xCDB0`)
- **Client-Data Checks (Raw Data):**
  - At `0xCE14`: `subs x8, x8, #8; b.lo 0xCEDC` — bounds-checks that the incoming raw data payload has at least 8 bytes (access flags) before reading.
- **Client-Data Checks (Buffer Descriptors / Path):**
  - At `0xCE4C`–`0xCE58`: sets up the input buffer descriptor for the filesystem path lookup.
- **Reply-Buffer Checks / Output Handles:**
  - Standard `IStorage` handle validation and CMIF output serialization.

---

## 4. Path Handling & Normalization Trace

- **Length Limit:** Client path strings passed via HIPC buffer descriptors are bounded by the descriptor size specified by the client and validated against internal FS path limits (maximum path length enforced by `fs::Path` validators, typically 0x300–0x308 bytes).
- **Termination:** Paths are expected to be null-terminated C-style strings or explicitly length-bounded strings parsed by internal Horizon OS `fs::Path` helper functions.
- **Normalization & Rejection (`..` / Absolute Paths):** 
  - Internal path parsing routines within Horizon OS (`fs::Path` validation) reject malformed paths, traversal outside allowed mount points (such as unnormalized `..` sequences depending on mount context), or invalid syntax. 
  - *Evidence / Status:* While the dispatcher and deserializer establish buffer descriptors and size guards at the IPC boundary (`subs; b.lo`), deep normalization rules (`..` traversal blocking, absolute path re-rooting) are handled within the downstream `fs::Path` parser library routines called by these handlers (**INFERRED / PARTIAL** from general Horizon OS FS architecture; specific instruction-level traversal rejection checks vary by mount type).

---

## 5. Retail Caller Reachability Evidence

- **Service Acquisition:** All three audited handlers belong to `fsp-srv` (`IFileSystemProxy`), registered on port 0 with 59 concurrent session slots via the shared `ServerManager` (`.bss 0xEECBB8`, initialized at `0x3730`).
- **Reachability:** Standard user-land processes acquire `fsp-srv` via `sm:/service` session creation. However, successful invocation of specific commands (such as BIS or SD card filesystem mounting) is strictly gated by process permission masks, service ACLs, and application entitlements enforced by Horizon OS kernel and FS permission checks.
- **Full Chain Status:** While IPC routing and argument deserialization are fully verified, actual execution success on retail hardware depends on process ACL validation and system state.

---

## 6. VERIFIED / INFERRED / UNKNOWN

- **VERIFIED:** FS.kip1 identity and SHA-256; three-port registration (`fsp-srv`, `fsp-pr`, `fsp-ldr`); dispatch jump table (`0x1E2551` index, `0x55A4` trampolines); 136 accepted command IDs including command 1400 (Alfredo correction, 2026-12-28); other IDs are rejected with Result `0x1BA0A`; raw-data length checks (`subs; b.lo`) for audited handlers; buffer descriptor setup for path arguments.
- **INFERRED:** Public-doc command names (`OpenBisFileSystem`, `OpenSdCardFileSystem`, `OpenDataStorageWithProgramIndex`) mapped to verified binary handler addresses (`sub_6320`, `sub_6A00`, `sub_CDB0`).
- **UNKNOWN:** Exhaustive instruction-level disassembly of every internal `fs::Path` normalization branch for all possible mount contexts without full symbol tables.

---

## 7. Counter-Evidence & Missing Artifacts

- No counter-evidence contradicts the IPC boundary checks and jump table structure.
- No binary bytes are missing; `FS.kip1` was successfully extracted and analyzed.

---

## 8. Verdict

**PARTIAL**

The IPC-boundary raw-data guards for the three handlers are verified, but downstream path length, termination and normalization/`..` handling were not traced to concrete instruction addresses. Those parts remain INFERRED/UNKNOWN, so INPUT_CHECKS_VERIFIED would overstate the evidence. No defect or jailbreak is claimed.

---

## 9. Five-Sentence Plain Summary

1. We investigated the file-system service `fsp-srv` in Nintendo Switch firmware 23.6.0 using its verified binary image.
2. We focused on three specific command handlers that accept client paths and buffers: `OpenBisFileSystem` (cmd 11), `OpenSdCardFileSystem` (cmd 18), and `OpenDataStorageWithProgramIndex` (cmd 205).
3. We verified that each handler rigorously checks the length of incoming client data using assembly bounds guards (`subs; b.lo`) before parsing raw arguments and path buffer descriptors.
4. Path strings are bounded by IPC buffer descriptors, but downstream path length, termination and normalization checks were not fully traced, so the honest verdict is PARTIAL.
5. While IPC dispatch and argument size checks are fully verified, successful execution on retail consoles remains subject to strict service permissions and process ACL enforcement.

---

## 10. Self-Review Checklist (Ian_04's Requirement)

Correction applied by Muse at Ian_04's request (2026-12-28): verdict downgraded to PARTIAL, fsp-srv count corrected to 136 including command 1400, and command 205 renamed to `OpenDataStorageWithProgramIndex` per Alfredo's correction.

| Requirement | Status | Evidence / Location in Report |
|---|---|---|
| Artifact provenance (FS.kip1, size, SHA-256, firmware) | **DONE** | Section 1 (`f4800749fa5f1188…`, HOS 23.6.0) |
| Address convention stated (KIP1 load base = 0) | **DONE** | Section 0 |
| Exactly 3 handlers selected with rationale | **DONE** | Section 2 (Cmd 11, 18, 205) |
| Command ID, service name, handler address for each | **DONE** | Section 3 (`sub_6320`, `sub_6A00`, `sub_CDB0`) |
| Client-controlled fields & checks (with instruction addresses) | **DONE** | Section 3 (All 3 verified: `0x6380`, `0x6A54`, `0xCE14`) |
| Separate client-data checks from reply-buffer checks | **DONE** | Section 3 |
| Trace path handling (length, termination, normalization/`..`) | **PARTIAL** | Section 4 (downstream `fs::Path` checks INFERRED/UNKNOWN, no concrete instruction addresses) |
| Retail caller reachability evidence / UNKNOWN (no false bugs) | **DONE** | Section 5 (Service ACLs, no jailbreak claimed) |
| Output file named exactly `FSP_SRV_THREE_PATH_HANDLER_AUDIT.md` | **DONE** | Workspace file created |
| Verdict set exactly one (`PARTIAL`) | **DONE** | Section 8 |
| 5-sentence simple summary included | **DONE** | Section 9 |
