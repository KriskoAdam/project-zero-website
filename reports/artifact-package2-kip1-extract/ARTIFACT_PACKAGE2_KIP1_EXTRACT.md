# CODEX TASK 7.0 - Package2 KIP1 Extraction (Phase 6)

Date: 2026-12-27
Firmware: HOS 23.6.0
Platform: Nintendo Switch Mariko

## Verdict

**EXTRACTED_BOTH**

## Summary

FS.kip1 and spl.kip1 were successfully extracted from the package2 payload inside NCA title 0100000000000819 in the 23.6.0 firmware archive. The extraction chain was: Firmware.23.6.0.zip > 6fbeea3424c73f1d8d0415601b148157.nca (NCA3, content_type Data, AES-CTR RomFS) > /nx/package2 (2,888,192 bytes) > AES-CTR decryption with package2_key_16 > INI1 at section offset 0x8f000 (2,274,092 bytes, 7 KIP1 entries) > FS and spl KIP1 blobs. Both KIP1 entries have valid magic, title IDs, segment layouts, and BLZ-compressed payloads. Firmware 23.0.0 was not available locally; only 23.5.0 and 23.6.0 archives were present.

## Provenance Chain

```
Firmware.23.6.0.zip
  └─ 6fbeea3424c73f1d8d0415601b148157.nca   (title 0100000000000819, Data NCA)
       └─ NCA3 header decrypted (AES-XTS, header_key)
       └─ RomFS section 0 (AES-CTR, key_area_key_application_00)
            └─ /nx/package2                   (2,888,192 bytes)
                 └─ PK21 header decrypted (AES-CTR, package2_key_16)
                 └─ Body section 0 (AES-CTR, section CTR from header)
                      └─ INI1 at offset 0x8f000  (2,274,092 bytes, 7 processes)
                           ├─ KIP1 #0: FS           (title 0100000000000000)
                           ├─ KIP1 #1: Loader       (title 0100000000000001)
                           ├─ KIP1 #2: NCM          (title 0100000000000002)
                           ├─ KIP1 #3: ProcessMana  (title 0100000000000003)
                           ├─ KIP1 #4: sm           (title 0100000000000004)
                           ├─ KIP1 #5: spl          (title 0100000000000028)
                           └─ KIP1 #6: boot         (title 0100000000000005)
```

## Package2 NCA

| Field | Value |
|-------|-------|
| NCA filename | 6fbeea3424c73f1d8d0415601b148157.nca |
| NCA total size | 3,380,736 bytes |
| Title ID | 0100000000000819 |
| Content type | 4 (Data) |
| Crypto type | 0/0 |
| Key area index | 0 (Application) |
| Rights ID | zero (no titlekey) |
| CNMT NCA | 900ec47620951fa5d189dda6ed71789f.cnmt.nca |

### RomFS Contents

| Path | Size (bytes) | SHA-256 |
|------|-------------|---------|
| /a/bct | 10,240 | 173efd4b5bd67ac0999cf9a5fe41419e84e0b007f307230b161988338a77046b |
| /a/package1 | 192,416 | 5cb2e327227378fd534ade07982a6be98cccd9e6c8077e7d0f6e40ff52e0d4b6 |
| /nx/bct | 10,240 | 1759a2ee20236aaf6891f750647afc7533828a60e85a2343e899222ed49d2084 |
| /nx/package1 | 193,600 | 995bfaf1c9acd14f79f0ef048f943331dbe5534e3feaed3bbf0043a4030b8f2e |
| /nx/package2 | 2,888,192 | 9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc |

## Package2 Header

| Field | Value |
|-------|-------|
| Magic | PK21 (0x31324B50) |
| Key generation | package2_key_16 (rev 0x16) |
| Version byte | 32 |
| Entrypoint | 0x60000 |
| Section 0 size | 0x2C1000 (2,891,776 bytes) |
| Section 0 encryption | AES-128-CTR |
| Body encryption | verified (body is single section, entire kernel + INI1) |

## INI1

| Field | Value |
|-------|-------|
| Offset in decrypted section | 0x8f000 |
| Size | 2,274,092 bytes (0x22B32C) |
| SHA-256 | 1aafddcf4af4a18b7e6ed649e1ab80cd7822d7a46c73c78dae73105b0c51f144 |
| Process count | 7 |

## KIP1 Entries

### FS.kip1 (fsp-srv)

| Field | Value |
|-------|-------|
| Name | FS |
| Title ID | 0100000000000000 |
| KIP1 total size | 1,379,748 bytes (0x150DA4) |
| SHA-256 | f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45 |
| Offset in INI1 | 0x10 |
| Flags | 0x7F (all segments BLZ-compressed) |
| Priority | 45, CPU 3 |
| .text | decomp 0x1E02A4, comp 0x1041D4 |
| .rodata | decomp 0x685E4, comp 0x36EA0 |
| .data | decomp 0x1F558, comp 0x15C30 |
| .bss | 0x26A000 |
| Stack | 0xC000 |

### spl.kip1 (csrng / spl)

| Field | Value |
|-------|-------|
| Name | spl |
| Title ID | 0100000000000028 |
| KIP1 total size | 69,908 bytes (0x11114) |
| SHA-256 | 1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5 |
| Offset in INI1 | 0x1D520C |
| Flags | 0x7F (all segments BLZ-compressed) |
| Priority | 27, CPU 3 |
| .text | decomp 0x181D8, comp 0xD6D8 |
| .rodata | decomp 0x676C, comp 0x3170 |
| .data | decomp 0x20D0, comp 0x7CC |
| .bss | 0x23000 |
| Stack | 0x1000 |

### All KIP1 Entries (complete inventory)

| # | Name | Title ID | Size (bytes) | SHA-256 |
|---|------|----------|-------------|---------|
| 0 | FS | 0100000000000000 | 1,379,748 | f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45 |
| 1 | Loader | 0100000000000001 | 161,648 | 8d29d0ebf56ef92ac9a5d4b446b489866e8de2df2d4a53245e722a996dd33570 |
| 2 | NCM | 0100000000000002 | 248,452 | d324a29d982e0415b222f5ead7efa85746e602ea6eb5ff09b546f8a307a69768 |
| 3 | ProcessMana | 0100000000000003 | 93,036 | c6a85a9f076d4da9b6c394525e3bc95c5e11c0d6e601483a574ff0aafb21276e |
| 4 | sm | 0100000000000004 | 38,648 | 04a8db85580cdae7aca2f858ad80ad8200fde767ceb83c4bfedfb4738404e369 |
| 5 | spl | 0100000000000028 | 69,908 | 1ad1131e9bbd10305069f4f0223a3f8da56c3e5c91c94f7d959d750eb0e207e5 |
| 6 | boot | 0100000000000005 | 282,636 | 436e3015a13f21dc12b7b5047448d735508b03862e30f9d667579bca73431853 |

## 23.0.0 Status

Firmware 23.0.0 archive was not available locally. Only Firmware.23.5.0.zip and Firmware.23.6.0.zip were present. Per Alfredo's correction, 23.0.0 also contains FS.kip1 and spl.kip1 inside INI1 in package2 (title 0100000000000819), but those hashes cannot be provided without the firmware archive. Status: **SOURCE_UNAVAILABLE** for 23.0.0.

## Build Evidence

- NCA decryption verified by IVFC master hash check (key_area_key_application_00)
- PK21 magic confirmed at offset 0x150 in decrypted package2 header
- package2_key_16 (key generation 0x16) used for header and body decryption
- INI1 magic (0x494E4931) confirmed at section offset 0x8f000
- All 7 KIP1 entries have valid KIP1 magic (0x3150494B), valid title IDs, and consistent segment sizes
- KIP1 total sizes (header 0x100 + compressed segments) sum correctly within INI1 boundaries
- All segments marked BLZ-compressed (flags bit 0-2 set)
- No copyrighted binaries included; hashes and metadata only
- Analysis is static; nothing was executed on retail hardware

## Method

1. Scanned all 238 NCAs in Firmware.23.6.0.zip by decrypting NCA3 headers with header_key (AES-XTS)
2. Identified two NCAs with title ID 0100000000000819: data NCA (6fbeea3424c73f1d8d0415601b148157.nca) and CNMT NCA (900ec47620951fa5d189dda6ed71789f.cnmt.nca)
3. Decrypted the data NCA RomFS (AES-CTR, key verified by IVFC master hash)
4. Extracted /nx/package2 (2,888,192 bytes) from the RomFS
5. Decrypted package2 header using package2_key_16 with AES-CTR (counter at offset 0x100)
6. Confirmed PK21 magic at offset 0x150
7. Decrypted body section 0 using section CTR from decrypted header
8. Located INI1 blob at section offset 0x8f000 (7 processes)
9. Parsed each KIP1 entry sequentially: header (0x100 bytes) + compressed .text/.ro/.data segments
10. Computed SHA-256 of each complete KIP1 blob (header + compressed segments)
