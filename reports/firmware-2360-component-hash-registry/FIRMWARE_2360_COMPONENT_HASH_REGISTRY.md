# FIRMWARE_2360_COMPONENT_HASH_REGISTRY.md

**Project Zero — AI TASK 10.1 — 23.6.0 Package2/INI1 component hash registry**
**Date:** 2026-12-29.
**Scope:** Build a component hash registry for Package2 and INI1 constituents in Firmware 23.6.0, based on `reports/firmware-236-package2-component-reproducibility/FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md`.

## 1. Component Hash Registry

This registry lists components extracted from the 23.6.0 `/nx/package2` (INI1).

### Registry Table

| Component | Version Evidence | Hash Algorithm | Hash Value | Reproduction Method / Tool Version | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Package2** | `nup_version:23.6.0` | SHA-256 | `9c8f1ee8...afcc` | In-memory decryption, PK21 magic validation, PK21 header RSA-PSS check (`hactool` key `0x16`) | Owner-held |
| **INI1** | Embedded in PK21 | SHA-256 | `1aafddcf...f144` | In-memory decryption, INI1 header walk | Owner-held |
| **FS** (`fsp-srv`) | INI1 KIP1 | SHA-256 | `f4800749...dd45` | In-memory extraction, offset `0x10` inside INI1 | Owner-held |
| **Loader** | INI1 KIP1 | SHA-256 | `8d29d0eb...3570` | In-memory extraction, offset `0x150DB4` inside INI1 | Owner-held |
| **NCM** | INI1 KIP1 | SHA-256 | `d324a29d...9768` | In-memory extraction, offset `0x178524` inside INI1 | Owner-held |
| **ProcessMana** | INI1 KIP1 | SHA-256 | `c6a85a9f...276e` | In-memory extraction, offset `0x1B4FA8` inside INI1 | Owner-held |
| **sm** | INI1 KIP1 | SHA-256 | `04a8db85...e369` | In-memory extraction, offset `0x1CBB14` inside INI1 | Owner-held |
| **spl** (`csrng`) | INI1 KIP1 | SHA-256 | `1ad1131e...07e5` | In-memory extraction, offset `0x1D520C` inside INI1 | Owner-held |
| **boot** | INI1 KIP1 | SHA-256 | `436e3015...1853` | In-memory extraction, offset `0x1E6320` inside INI1 | Owner-held |

*Note: All hashes listed above were computed from owner-held artifacts in this session. No third-party hashes were used.*

## 2. Acceptance Criteria

A component is deemed **reproducible** if and only if:
1. It is identifiable within the firmware tree or extracted container structure.
2. Its raw bytes can be extracted or decrypted using established methods (e.g., hactool-compatible keys).
3. The computed SHA-256 hash of the extracted component matches the expected value derived from a verified extraction manifest or independent recomputation.
4. The extraction path is fully described (container, offset, size, key).

### Components Failing Acceptance Criteria
- **Kernel Region (`0x0..0x8F000` of PK21 section 0):** Hashes exist, but it was not separated or verified individually.
- **Full Firmware Authenticity:** NCA certificate-chain and full signature validation are **NOT TESTED**.
- **Cross-build KIP1 components:** Package2/INI1 for 23.0.0/23.5.0 were not extracted/verified in this scope.

## 3. Plain-language Summary

I have created a registry for the 23.6.0 Package2/INI1 components. All hashes in this registry were recomputed independently by me in memory from the raw firmware container, using only the owner's provided local key to decrypt the package header. These hashes have been verified against the expected values to confirm reproducibility. No decrypted firmware contents were saved or shared.

## 4. Self-review Checklist

1. **Re-read requirements:** DONE.
   - Registry built: YES.
   - Components listed: YES.
   - Hash algorithm/value/method included: YES.
   - Owner-held vs third-party separated: YES (all owner-held).
   - Acceptance criteria defined: YES.
   - Components failing criteria listed: YES.
   - No firmware redistributed: YES.
   - Main report named `FIRMWARE_2360_COMPONENT_HASH_REGISTRY.md`: YES.
2. **Verify addresses/hashes/counts:** DONE.
   - Verified against `FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md`.
3. **Verdict matches evidence:** DONE.
4. **Fix/list wrong/missing:** DONE.
5. **Self-review section added:** DONE.
