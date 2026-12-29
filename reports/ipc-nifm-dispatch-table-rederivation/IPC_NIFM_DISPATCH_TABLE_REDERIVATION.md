# IPC NIFM Dispatch Table Rederivation

**Scope:** Static, read-only re-derivation of the Horizon 23.6.0 `nifm` ProcessMessage dispatch tables and reconciliation with the specified 23.6.0 client reports. No console, emulator, runtime IPC, malformed traffic, access-control bypass, or exploit testing was performed.

## Plain-language summary

I decompressed and inspected the exact local 23.6.0 `nifm` `main` NSO0. The dispatch table has six ProcessMessage functions and **100 table rows**: **98 implemented commands** and **two default-error rows**. PM3 spans IDs 1–57, but command 3 goes to its default-error block, so it has **56 implemented commands plus one default-error slot**. The previously missing PM3 command-3 handler is not another handler: the command is in range but rejected by the table's error arm.

The earlier client comparison's “0 builders” described its evidence set at that time; it did not inspect the later build-matched client sample. The later matrix verifies **five specific systemWeb builder/server command-ID pairs** (PM3 commands 1 and 5; PM4 commands 0, 2 and 5). Those five are a bounded sample, not coverage of all 100 server rows. Every remaining command row has client evidence **UNKNOWN**. No static match establishes that a command is invoked at runtime.

No vulnerability or security defect is claimed.

## 1. Scope and exact input reports

All four requested paths exist in the workspace and were read. Sizes and SHA-256 values below were computed locally for this task.

| Exact input path | Bytes | SHA-256 | Use |
|---|---:|---|---|
| `reports/ipc-nifm-fsp-descriptor-consistency/IPC_NIFM_FSP_DESCRIPTOR_CONSISTENCY.md` | 33,767 | `b53c59311e2e71b35fa1f51e7c52cd98aaed14265ede10576a7f1d61730ad724` | Prior issue inventory, address convention, sample reconciliation |
| `reports/ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | 46,786 | `69129acea32ca2ed65ac33dc4e6f1534f9d1f1069284dbca9ea19df20ef12a2a` | Artifact provenance, image hashes, 0x100 legacy header discrepancy |
| `reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` | 38,092 | `da6165083177fe87703edad4e25e4f0b300170d0703e5451b5ee1681a8bd731d` | Five sampled nifm client/server builder rows (§5–§7) |
| `reports/ipc-nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md` | 33,729 | `b365a8dd9cc001b74295fe63abf4965b49e1e28a036d4680ee42837749e293a2` | Historical zero-builder scope and known 56/57 discrepancy (§§2, 4–6) |

The matrix-provenance report hash above is the locally computed SHA-256. The supplemental historical dispatch report `reports/ipc-nifm-dispatch/IPC_NIFM_DISPATCH.md` (26,805 bytes; SHA-256 `65d6d9ecadb988b1ae4c0eb8310596e7058da5f12b0190c3cde3741c90319632`, as recorded by the matrix-provenance audit §2.2) is cited only to explain prior wording; current command rows use local binary bytes.

## 2. Artifact identity and extraction

### 2.1 Analyzed artifacts

| Artifact and firmware/build label | Filename and exact workspace location | Bytes | SHA-256 | Build identifier / identity evidence |
|---|---|---:|---|---|
| nifm server, Firmware tree 23.6.0 (label inferred from tree/CNMT) | `main` — `switch/switch/Firmware_23.6.0/titles/010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` | NSO0 build-id `2e29b2674bf76671333c96f3272b1ca6cecf8477000000000000000000000000` |
| nifm server, reconstructed flat image | Derived in memory by the supporting script from `main` above | 1,195,736 | `c36ba0e9a1d3999bda94ca89435d60be1316b7f7ca542bd2fd2023ba5cd82d33` | Derived; flat `.text` begins at VMA 0 |
| systemWeb client, Firmware tree 23.6.0 | `main` — `switch/switch/Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` | build-id `e757e07673f4860eb57eb1ad154e9020a8520a08000000000000000000000000`; report records `buildinfo.dat` revision 56242, `nup_version:23.6.0` |
| openWeb client, Firmware tree 23.6.0 | `main` — `switch/switch/Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` | build-id `41a9b91dedc94db13b33355c494297d9f752e1ec000000000000000000000000`; report records `buildinfo.dat` revision 56242, `nup_version:23.6.0` |

The server `main` hash/size/build-id and the two applet hashes/build-ids match `IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` §2.2. The systemWeb build metadata is also cited at matrix provenance §2.2. The NCA section0 files were already present in the workspace extraction tree; this task did not re-extract the containing NCA. The analyzer recomputed the three `main` hashes locally. It reconstructed the nifm flat image by reading the NSO0 segment file offsets, memory offsets and uncompressed sizes, then applying LZ4 block decompression to the three compressed segments (`lz4` 4.4.5). The resulting byte count and hash match the provenance audit's `main.flat.bin` row. Capstone 5.0.7 AArch64 was used to inspect instruction boundaries/targets. No firmware bytes or secrets were sent externally.

#### 2.2 Evidence labels

- **VERIFIED:** directly recomputed from local file bytes or instructions by this task's script/inspection.
- **REPORTED:** stated by a named prior report; this task did not independently repeat that particular derivation.
- **INFERRED:** interpretation from stated evidence, with the reasoning given.
- **NOT TESTED:** a check was not performed.
- **UNKNOWN:** available evidence does not resolve the question.

Each derived table row has its source address/table evidence in the TSV. The five client wrapper/builder addresses are REPORTED from the named matrix; the server dispatch rows and artifact hashes are VERIFIED in this re-derivation.
### 2.3 Identity categories and limits

- **Local artifact identity — VERIFIED:** the compressed byte hashes and the reconstructed flat hash match the listed values. This establishes identity of the local files analyzed.
- **Internal build consistency — VERIFIED for applets / INFERRED for nifm:** both applet buildinfo records name 23.6.0 and revision 56242 (matrix provenance §2.2). The nifm server has no `buildinfo.dat`; its 23.6.0 label follows its location in the extracted Firmware_23.6.0 title tree and the recorded title/CNMT association. Its NSO build-id is recorded above.
- **Nintendo authenticity — NOT TESTED:** no NCA signature/certificate-chain verification was performed for this report.
- **Physical-console attribution — UNKNOWN / NOT TESTED:** no console identifier or runtime log binds these bytes to a particular physical device.
- **Archive/container identity — PARTIAL:** the extracted `main` files are located under the named NCA directory and their file hashes were verified. This report does not re-hash or cryptographically authenticate the enclosing NCA/firmware distribution container.

## 3. Address conventions and dispatch derivation

Every `handler_nso_vma` in the generated table and every address in this section is a **flat decompressed NSO VMA**, with `.text` at `0x0`; flat byte offset equals VMA. These are not compressed-file offsets and not runtime VAs. The script does not add a runtime module base. It intentionally does not use KIP1 offsets.

The older `IPC_NIFM_DISPATCH.md` reports a 1,195,992-byte “decompressed” image with hash `c926fe58fa8c7d91077980c0f7feb470017f9d24175b2f552a4a61c97702c546`; the provenance audit §3 says that image retained the 0x100-byte NSO header and its addresses were 0x100 high. The re-derivation instead uses the 1,195,736-byte headerless flat image and confirms its hash as `c36ba0e9…`. This explains why historical address values in that report do not all match the current rows. No address conversion is silently applied: the table uses only the newly reconstructed headerless flat convention.

The supporting script is [derive_nifm_dispatch.py](derive_nifm_dispatch.py). It decompresses the local NSO, reconstructs PM3's byte-relative table and PM5's halfword-relative table, resolves each table stub branch, and writes [IPC_NIFM_DISPATCH_TABLE.tsv](IPC_NIFM_DISPATCH_TABLE.tsv) plus [IPC_NIFM_DISPATCH_TABLE_DERIVATION.json](IPC_NIFM_DISPATCH_TABLE_DERIVATION.json). For PM1/PM2/PM4/PM6 it records the command arms and direct branch/call targets from their compare chains. The TSV contains every row and evidence note.

### 3.1 PM3 command 3 and the 56-versus-57 question

At **NSO VMA `0x82440`**, PM3 computes `w8 = command_id - 1`, compares `w8` with `0x38`, and branches out of range only when it is above that limit. Therefore command IDs **1 through 57 are in range** (57 slots). The jump table is addressed at **NSO VMA `0xe5511`**. For command 3, index `2` reads byte `0x38`; the relative stub base is `0x82464`, so its stub is `0x82464 + 4*0x38 = 0x82544`. At `0x82544`, the instruction is `mov w0, #0xba0a`, followed by `movk w0, #1, lsl #16; ret` (verified in the reconstructed flat bytes). This is the default-error return, not a command handler.

Thus PM3 has **57 in-range IDs, 56 implemented commands, and one default-error row at command 3**. The previous report's “missing handler” was a missing table row in its published list; the actual binary resolves that slot to the default-error block. The correction does not establish client behavior for command 3.

### 3.2 Counts and default-error rows

| ProcessMessage | IDs/rows | Implemented | Default-error rows | Binary evidence (all addresses NSO VMA) |
|---|---:|---:|---:|---|
| PM1 | 5 (0–4) | 5 | 0 | compare chain at `0x32680`–`0x3269c` after checker `0x32660` |
| PM2 | 2 (4–5) | 2 | 0 | command checks/call targets in dispatcher beginning `0x81f90` |
| PM3 | 57 (1–57) | 56 | 1: command 3 | `0x82440`, byte table `0xe5511`, default stub `0x82544` |
| PM4 | 6 (0–5) | 6 | 0 | compare chain begins `0x879f0`; PM4 checker `0x879d0` |
| PM5 | 27 (0–26) | 26 | 1: command 7 | `0x88190` bounds check, halfword table `0xe554a`, default stub `0x88e58` |
| PM6 | 3 (0–2) | 3 | 0 | compare chain at `0x89ac4`–`0x89ad4` |
| **Total** | **100** | **98** | **2** | Six ProcessMessage functions |

PM5 command 7's u16 table entry is at **NSO VMA `0xe5558`**, value `0x0327`; with base `0x881bc`, it resolves to stub **`0x88e58`**, which is the PM5 default-error block. This independently confirms the earlier PM5 default-error classification at the corrected flat convention.

PM3 IDs are the gapless range 1–57, but table targets can include the default-error return. “In range” is therefore not synonymous with “implemented.” The generated TSV is the complete command table; blank handler addresses mark the two default-error rows.

## 4. Reconciliation with client evidence

### 4.1 Why “zero builders” and “five commands” both appear

`IPC_NIFM_CLIENT_COMPARISON.md` §§2.4 and 5–6 says its extraction produced zero **per-service nifm builders** because the client binaries were unavailable in that report's evidence context. Its conclusion is appropriately UNKNOWN. Later, the build-matched matrix uses the local 23.6.0 systemWeb binary and records a bounded five-row sample in `IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md` §§5–7. The provenance report §2.2 records matching applet artifact hashes/build metadata. These statements describe different evidence coverage and are not contradictory: the later sample adds five verified static pairs; it does not retroactively make the earlier analysis a full scan or establish complete coverage.

### 4.2 Five bounded static builder/server pairs

Addresses below are **flat decompressed NSO VMA**. Wrapper/builder and server table facts are cited to matrix §§5–7; they are not described as runtime invocations.

| PM / command | systemWeb wrapper → builder | nifm dispatch arm → handler | Static result |
|---|---|---|---|
| PM3 / 1 | `0x5de9a0` → `0x74630` | switch `0x82440` → `0x82550` | Command-ID pair in bounded matrix sample |
| PM3 / 5 | `0x5deb90` → `0x74630` | switch `0x82440` → `0x82a30` | Command-ID pair; matrix also reports matching `0x17c` size constant |
| PM4 / 0 | table `0xb6a790[0]` / wrapper `0x75c50` → `0x73a60` | compare chain `0x879d0` → `0x87b24` | Command-ID pair in bounded matrix sample |
| PM4 / 2 | table wrapper `0x1d6080` → `0x73a60` | compare chain `0x879d0` → `0x87a0c` | Command-ID pair in bounded matrix sample |
| PM4 / 5 | wrapper `0x5df590` → `0x73a60` | compare chain `0x879d0` → `0x87a6c` | Command-ID pair in bounded matrix sample |

The client-builder addresses and five sampled server handlers above are **REPORTED/VERIFIED in the matrix's local-binary audit** (matrix §5–§7; provenance audit §2.2/§3). This task independently re-verified the three NSO artifact identities and re-derived the server table. It did not independently retrace each client wrapper from raw applet instructions. The openWeb image is hashed and build-matched, but no additional openWeb nifm builder is asserted here. Descriptor direction/encoding remains outside this dispatch-table conclusion; the matrix leaves aspects PARTIAL/UNKNOWN.

For every other server row, `client_builder_match` is **UNKNOWN** in the TSV, including PM3 command 3 and PM5 command 7. A static table cannot establish whether a client invokes any row, and no runtime invocation is inferred.

## 5. Findings, counter-evidence, and prerequisites

1. **VERIFIED:** the local nifm NSO0 reconstructs to the expected flat size/hash; the script reproduces the three LZ4-decompressed segments and the table counts.
2. **VERIFIED:** PM3 command 3 maps to default-error block `0x82544`; it has no implemented handler in this table.
3. **VERIFIED:** PM5 command 7 maps to default-error block `0x88e58`.
4. **VERIFIED:** total is 100 rows = 98 implemented + 2 default-error rows. The earlier “98 implemented” total is confirmed; the associated “one default error” count was incomplete because PM3/3 was omitted.
5. **REPORTED (bounded) / UNKNOWN (all other client rows):** the matrix documents five client/server static command-ID pairs. No evidence proves runtime invocation or service use beyond those static builder associations.
6. **NOT TESTED:** Nintendo authenticity, physical-console attribution, any runtime behavior, and whether other clients contain additional nifm builders.

Counter-evidence/limits: the older dispatch report explicitly says PM3 has 56 implemented commands and PM5 one default-error row; that total supports 98 implemented, and the newly observed PM3 default row explains why the earlier default count was short. Its listed PM3 table has a row omission and stale address convention, so its per-row list is not relied on where current binary bytes disagree. The matrix sample only covers PM3 1/5 and PM4 0/2/5; absence of other client rows is not evidence that they are unused.

## 6. Self-review

| Original requirement | Result | Evidence / limit |
|---|---|---|
| Use the four exact canonical report paths; do not silently substitute | DONE | §1 records all four exact paths, sizes and locally computed hashes; all existed |
| Rebuild complete 23.6.0 nifm ProcessMessage/command table from exact server binary | DONE | §§2–3; full 100-row TSV; script reconstructs exact local `main` |
| Use matching client artifacts and reconcile the earlier zero-builder result with later five-command sample | DONE | §4; two applet images hashed/build-matched; five matrix sample pairs called bounded; earlier context preserved |
| Resolve PM3 command 3, total command counts, default-error rows, handler addresses | DONE | §3.1–3.2; PM3/3 → `0x82544` default; PM5/7 → `0x88e58`; all handlers in TSV |
| Mark every command without both sides UNKNOWN | DONE | TSV `client_builder_match=UNKNOWN` on every row beyond five sampled pairs; PM3/3 and PM5/7 also UNKNOWN client side |
| Record artifact hashes, decompression/extraction, build identifiers, address conventions | DONE | §§2–3; script JSON log; archive/container identity separately limited |
| Do not infer runtime invocation | DONE | §§4–5; only static builder/dispatch pair evidence is stated |
| Respect read-only and no exploit/live testing limits | DONE | Static extraction/disassembly only; §5 explicitly lists untested runtime and impact areas |
| Separate archive identity, internal build consistency, Nintendo authenticity, and physical-console attribution | DONE | §2.2 assigns separate labels; enclosing archive auth and console attribution are explicitly not established |
| Do not treat suspicious patterns as vulnerabilities; do not claim crash/exploit/escalation/jailbreak without proof | DONE | Plain-language summary and §5 make no defect or impact claim |
| Cite material claims and distinguish VERIFIED, REPORTED, INFERRED, NOT TESTED and UNKNOWN | DONE | §§2–5 label provenance; §2.2 defines labels; TSV gives evidence for every server row |
| Include plain-language summary and point-by-point self-review | DONE | Opening summary and this section |
| Check all hashes, counts, addresses and instruction statements against analyzed files | DONE with scope limit | Hashes/counts/table target calculations recomputed by `derive_nifm_dispatch.py`; PM3 branch and PM5 table specifics inspected in flat image. Five client wrapper addresses remain matrix-reported, not newly retraced |
| Verdict proportional to evidence; no unsupported defect claim | DONE | §5: no vulnerability claim; client coverage/runtime UNKNOWN |

**Self-review result:** all requested requirements are DONE within the stated static scope. The one material limitation is explicit: the five client wrapper/builder rows are taken from the named matrix's binary audit rather than independently retraced in this re-derivation. No additional client coverage or runtime invocation is claimed.


