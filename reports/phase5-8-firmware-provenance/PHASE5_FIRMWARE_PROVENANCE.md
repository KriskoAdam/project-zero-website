# PHASE5_FIRMWARE_PROVENANCE.md

**Purpose:** record locally evidenced firmware/build identifiers and the limits of their provenance. This is a read-only metadata and hash review. It does not assert Nintendo authenticity or physical-console origin.

## Findings and evidence standard

- **Verified here** means I inspected the stated local files in this turn and recomputed the listed size/hash or count.
- **Reported** means a prior local report supplies the claim; the underlying procedure/output was not repeated here.
- **Inference / unknown** marks labels or links that the local bytes do not establish.
- No secret material is reproduced. No device was accessed or tested.

## Per-build provenance table

| Claimed build | Local source set | Evidence recorded | Provenance assessment |
|---|---|---|---|
| 23.0.0 | `switch/switch/Firmware/` (117 `.nca` + 121 `.cnmt.nca`) | I counted the local files. The directory has no build identifier in the files inspected here and no verified Package2 extraction chain in the available evidence. | **UNKNOWN / PARTIAL.** Build label is not authenticated. Prior reports conflict: `FIRMWARE_236_ARTIFACT_PROVENANCE.md` §2.2 says 23.0.0 source unavailable, while `FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md` §6.5 describes `Firmware/` as a 23.0.0 raw set. Treat this folder’s version as unresolved. |
| 23.5.0 | `switch/switch/Firmware-2/` (117 `.nca` + 121 `.cnmt.nca`) | I counted the local files. No verified Package2/INI1/KIP1 extraction for this directory is evidenced by the reviewed files. | **UNKNOWN / PARTIAL.** The 23.5.0 label is supplied by report/directory context only. No official source archive digest, cryptographic signature result, or console binding is available in this review. |
| 23.6.0 | `switch/switch/23.6.0/`, `Firmware_23.6.0/`, and `23.6.0_plaintext_NCA_containers/` | Four BootImagePackage Data NCAs were directly re-hashed and match their filename prefixes and `NCA_METADATA.csv` rows: see table below. `Firmware_23.6.0/titles/0100000000000819/Data/.../section0/nx/package2` was directly re-hashed. Existing provenance reports describe CNMT→NCA and Package2→INI1/KIP1 checks; those deeper checks were not independently re-run in this turn. | **PARTIAL, internally consistent local artifacts.** “23.6.0” is a directory/report label, not a cryptographically authenticated release identity. NCA/certificate-chain authenticity and console attribution remain unverified. |

### 23.6.0 directly checked identifiers

| Title ID / variant (reported mapping) | NCA filename | Bytes | SHA-256 recomputed here | Additional local evidence |
|---|---|---:|---|---|
| `0100000000000819` / BootImagePackage | `6fbeea3424c73f1d8d0415601b148157.nca` | 3,380,736 | `6fbeea3424c73f1d8d0415601b1481570c43b49302f3a3b6e41549cd1ed6d889` | `NCA_METADATA.csv` row 112 identifies Data/RomFS; extracted `nx/package2` is 2,888,192 bytes, SHA-256 `9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc`. |
| `010000000000081a` / BootImagePackageSafe | `777b3d9cbae5afedae02ffa3ffe2753b.nca` | 4,212,224 | `777b3d9cbae5afedae02ffa3ffe2753b3c3ec6f1f9579f6cb2d6c0ea733c5ae1` | Hash and size match `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md` §3.1; CNMT/extraction linkage is reported there, not re-run here. |
| `010000000000081b` / BootImagePackage | `6066969ccf80a9200910b6f0dfedaa92.nca` | 3,417,600 | `6066969ccf80a9200910b6f0dfedaa9260dc5794e7160d28bd6bc30e18add007` | Hash and size match `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md` §3.1; CNMT/extraction linkage is reported there, not re-run here. |
| `010000000000081c` / BootImagePackageSafe | `24e2c7a0577cb7e8adec925e9de63bdf.nca` | 4,249,088 | `24e2c7a0577cb7e8adec925e9de63bdf182807f2e14460351e8698a5149d76d8` | `NCA_METADATA.csv` row 43 identifies Data/RomFS; hash and size match §3.1 of the kernel provenance report. |

The `0819` Package2 values above were independently recomputed from the actual local NCA and extracted file in this review using SHA-256. The INI1 and KIP1 component values in the prior provenance reports are **reported**, not independently verified in this turn. The local report `FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md` §3.1 lists all four NCA identities and §4–6 lists its in-memory Package2/kernel/INI1/KIP1 derivation; it also explicitly records that signature validation and physical-console attribution were not checked.

## Evidence locations and interpretation

- File counts: `switch/switch/Firmware/`, `switch/switch/Firmware-2/`, `switch/switch/23.6.0/`; each contains 117 `.nca` and 121 `.cnmt.nca` files in this workspace. The counts establish only the current local directory contents, not source or build authenticity.
- 23.6.0 NCA rows: `switch/switch/Firmware_23.6.0/NCA_METADATA.csv` (rows 43, 97, 112, 125 for title IDs 081c, 081b, 0819, 081a respectively). Hashes and byte sizes were also recomputed directly from the four raw `.nca` files.
- 23.6.0 `0819` Package2: `switch/switch/Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2`, directly hashed here.
- Existing source reports reviewed: `reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md`; `reports/firmware-236-package2-component-reproducibility/FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md`; `reports/firmware-2360-kernel-and-component-provenance/FIRMWARE_2360_KERNEL_COMPONENT_PROVENANCE.md`; and `reports/firmware-2360-component-hash-registry/FIRMWARE_2360_COMPONENT_HASH_REGISTRY.md`. Their claims are cited as prior report evidence, not silently elevated to independent verification.

## Facts, inferences, and unknowns

### Facts

- The three local source-set directories named above each contain 117 `.nca` and 121 `.cnmt.nca` files.
- The four listed 23.6.0 Package2-related NCA files exist and their sizes and SHA-256 values match the values shown above, checked directly in this turn.
- The `0819` extracted `nx/package2` file exists and its size and SHA-256 match the values shown above, checked directly in this turn.

### Inferences

- `Firmware/` and `Firmware-2/` appear in prior materials as candidate 23.0.0 and 23.5.0 sets, but this turn found no embedded build identity sufficient to confirm those assignments. The conflicting prior statements prevent a firm mapping.
- The 23.6.0 directory naming and internal CNMT/NCA/extraction consistency support a local 23.6.0 working label; they do not prove an official release origin.

### Unknowns / not checked

- Official download source and trusted digest for any source set.
- Nintendo NCA/CNMT signature and certificate-chain validation. A matching filename/hash or internally consistent manifest does not prove a trusted signature.
- Whether any set came from, is installed on, or was booted by a particular physical console.
- The correct build labels for the `Firmware/` and `Firmware-2/` sets.
- Cross-build Package2/INI1/KIP1 hashes for 23.0.0 and 23.5.0.
- Independent reproduction in this turn of the prior reports’ decrypted PK21/INI1/KIP1 analysis.

## Self-review

| Prompt requirement | Status | Evidence / limitation |
|---|---|---|
| Read-only firmware provenance work; no live hardware testing | **DONE** | Only local files and existing reports were inspected; no console or emulator was used. |
| Record identifiers and cross-check per build | **PARTIAL** | 23.6.0 four NCA IDs plus one extracted Package2 were hashed directly; 23.0.0/23.5.0 directory counts recorded, but build labels and Package2 chains remain UNKNOWN. |
| Provide a provenance table | **DONE** | “Per-build provenance table” and “23.6.0 directly checked identifiers.” |
| Cite evidence for claims and separate fact, inference, unknown | **DONE** | Evidence locations and separate classification sections; report-sourced checks clearly marked as reported. |
| Do not include secrets, tokens, private keys, or personal data | **DONE** | No secret values or personal data appear in this report. |
| Verify every hash/count stated as independently checked | **DONE** | File counts enumerated locally; four NCA hashes and the `0819` Package2 hash/size recomputed from local files. Other deeper extraction claims are labeled as prior-report evidence. |
| Verdict matches evidence; no unsupported defect/authenticity claim | **DONE** | Provenance is PARTIAL; signatures and console origin remain unverified; no bug or vulnerability is claimed. |
| Fix what can be fixed and expose remaining gaps | **DONE** | Directly hashed available 23.6.0 artifacts; ambiguous older build mapping and unperformed checks are listed as unknown. |
| Required output filename | **DONE** | `PHASE5_FIRMWARE_PROVENANCE.md`. |

**Self-review conclusion:** The report distinguishes directly checked local hashes from prior report claims and unresolved build labels. It does not establish full firmware provenance or Nintendo authenticity.
