# CERTIFICATE_BLOCKLIST_ISSUER_ONLY_SCOPE_AUDIT.md

**Task:** Audit the Phase 4 finding that JSON `null`/empty serial data can become an issuer-only certificate blocklist record and that the matcher can compare issuer CN or fallback OU without a serial comparison.
**Date:** 2026-12-29
**Method:** Read-only static analysis of local JSON resources, NRO dynamic symbols/relocations, and NRO/NSO/ELF instruction streams. No console, emulator, external TLS endpoint, trust-store change or third-party certificate test was used.
**Overall verdict:** **OVERBROAD_MATCH_POSSIBLE**

Risk-neutral meaning: the packaged records are intentional issuer-wide entries, but the verified matching code identifies the issuer by CN (or by OU only when issuer CN is absent/empty) and skips the serial comparison for serial-less entries. A certificate whose issuer CN or fallback OU string equals one of these strings can therefore match even if it is not issued by the same physical CA object. This is a scope observation, not a proven vulnerability, crash or bypass.

---

## 1. Named inputs and missing-input handling

| Named input path (exact, as given) | Status | Action |
|---|---|---|
| `reports/certificate-blocklist-abi-null-serial/CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md` | **ABSENT** (no file; workspace has no `reports/` directory) | dependent branch marked **UNKNOWN**; not substituted |
| `reports/wc01-serializer-runtime-binding-exposure/WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md` | **ABSENT** (no file; workspace has no `reports/` directory) | dependent branch marked **UNKNOWN**; not substituted |

The two files were attempted directly and their directory was also checked with `list_directory`; the `reports` directory does not exist in this workspace. No similarly named file was substituted. The Phase 4 finding quoted in the task prompt is treated as a claim to test, not as evidence.

Direct local evidence used instead (each has its own identity in Section 3):
- the three `BrowserDll` ROMFS `browser/certBlocklistCommon.json` resources for 23.0.0, 23.5.0 and 23.6.0;
- build-matched `core_3` `webkit_wkc.nro` artifacts for 23.0.0, 23.5.0 and 23.6.0;
- extracted `systemWeb` applet `main.nso` / `main_text.elf` for 23.0.0 and 23.5.0;
- prior workspace report `CERT_CALLBACK_ABI_BEHAVIOR.md` (2026-12-28) for the SSL_CTX registration context and callback address cross-check, re-checked at instruction level where cited;
- prior workspace note `analysis/certificate_analysis/eight_new_entries.md` only as a pointer to historical context; every claim used for the verdict is re-derived below.

---

## 2. Address conventions

1. **NRO VA** (used for all `webkit_wkc.nro` addresses in this report): byte offset in the decoded `.nro` file = offset from module base. Examples: callback entry `0x19424d0` in 23.6.0 `webkit_wkc`.
2. **ELF VMA** (used only for `systemWeb` `main_text.elf`): virtual address in the wrapper ELF `.text` section (`sh_addr = 0`, file offset `0x40`); the section table was parsed by `cert_callback_analysis/cb_elf.mjs` (`.text` addr `0x0`, off `0x40`, size `0x8ff4c0` for 23.5.0 and `0x8f9d50` for 23.0.0).
3. **NSO VMA** (used only for `systemWeb` `main.nso` strings): module image address from the NSO segment mapping in `cert_callback_analysis/nso_tools.mjs` (`parseNso`), e.g. `issuer` at NSO VMA `0x931921` in 23.5.0.

No two conventions are mixed in one address claim.

---

## 3. Artifact identity

All hashes are SHA-256 computed in this session unless marked REPORTED.

### 3.1 Blocklist JSON resources (primary data)

| Build label | Path | Size (bytes) | SHA-256 |
|---|---|---:|---|
| 23.0.0 | `BrowserDll/BrowserDll_23.0.0/browser/certBlocklistCommon.json` (also `analysis/verification/23.0.0/browser/certBlocklistCommon.json`) | 2,512 | `1421c5425272ef959a8b935429ffc7cc5bac43d0f6d1b4d5d703e2a21e4649bc` |
| 23.5.0 | `BrowserDll/BrowserDll_23.5.0/browser/certBlocklistCommon.json` (also `analysis/verification/23.5.0/browser/certBlocklistCommon.json`) | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` |
| 23.6.0 | `BrowserDll/BrowserDll_23.6.0/browser/certBlocklistCommon.json`; also `Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/browser/certBlocklistCommon.json` | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` |

23.5.0 and 23.6.0 JSON files are byte-identical (verified by `diff` and by identical hashes).

### 3.2 Code artifacts analyzed

| Artifact | Build / module | Size (bytes) | SHA-256 |
|---|---|---:|---|
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.0.0 core_3 cfi_nncfi | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.5.0 core_3 cfi_nncfi | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `cert_callback_analysis/webkit_wkc_23.6.0.nro` (decoded) | 23.6.0 core_3 cfi_nncfi | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `analysis/certificate_analysis/applet_binaries/23.0.0/systemWeb/decompressed/main.nso` | 23.0.0 systemWeb | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| `analysis/certificate_analysis/applet_binaries/23.5.0/systemWeb/decompressed/main.nso` | 23.5.0 systemWeb | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| `analysis/certificate_analysis/applet_binaries/23.0.0/systemWeb/decompressed/main_text.elf` | 23.0.0 systemWeb (text wrapper) | 9,412,200 | `eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f` |
| `analysis/certificate_analysis/applet_binaries/23.5.0/systemWeb/decompressed/main_text.elf` | 23.5.0 systemWeb (text wrapper) | 9,434,584 | `ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208` |

**23.6.0 applet note:** no 23.6.0 `systemWeb`/`openWeb` `main.nso` or `main_text.elf` exists in the local tree (searched under `analysis/certificate_analysis/applet_binaries` and the firmware tree). The 23.6.0 applet JSON-parse path is therefore not re-disassembled here; the 23.6.0 JSON file and 23.6.0 `webkit_wkc` registration/matcher are analyzed directly.

### 3.3 Archive identity and internal build consistency

Archive identity (NCA containers; sizes/hashes measured this session):

| Build label | NCA | Size (bytes) | SHA-256 |
|---|---|---:|---|
| 23.0.0 | `BrowserDll – Candidate NCA Files for Comparison/6c9e6a19c7d6a8410c477e303fbc97ba.nca` (equals `Firmware/6c9e...nca`) | 42,174,464 | `6c9e6a19c7d6a8410c477e303fbc97bad67e7576776e7f38c82919ec88db09a0` |
| 23.5.0 | `BrowserDll – Candidate NCA Files for Comparison/6634e64a79d54e6569f4b600f96e8eac.nca` (equals `Firmware-2/6634...nca`) | 42,067,456 | `6634e64a79d54e6569f4b600f96e8eac0a483b0170a8d52ce9b3a012c666fc3d` |
| 23.6.0 | `23.6.0/d1863a4995912558a765d9d5a8ebde15.nca` | 42,073,088 | `d1863a4995912558a765d9d5a8ebde159adbbb23e9f05f11bda06cbbe8e4677a` |

Internal build consistency (`BrowserDll/BrowserDll_<label>/buildinfo/buildinfo.dat`, read this session):

| Folder label | `nup_version` | `revision` | `date` | `netfront_3` | `netfront_0` |
|---|---|---|---:|---|---|
| 23.0.0 | 23.0.0 | 55481 | 2026-08-21 11:50 | 3.31.11 | 0.31.2 |
| 23.5.0 | 23.5.0 | 56238 | 2026-10-26 22:47 | 3.31.18 | 0.31.5 |
| 23.6.0 | 23.6.0 | 56242 | 2026-11-25 22:49 | 3.31.19 | 0.31.5 |

This is internal consistency only. **Nintendo authenticity was not checked** (no signature verification was performed). **Physical-console attribution was not tested**; no console was used.

---

## 4. Actual null-serial records per build

Source: `cert_callback_analysis/cb_json_audit.mjs`, output `cert_callback_analysis/cb_json_audit.txt` (SHA-256 `677e0879e92d3ba49d5d1f6750f5120f0d573453e82240ab43e7e15556db5297`).

| Build | Records | JSON `serial: null` | Empty-string serial | Missing serial field | Exact duplicate records |
|---|---:|---:|---:|---:|---:|
| 23.0.0 | 29 | 3 | 0 | 0 | 0 |
| 23.5.0 | 37 | 11 | 0 | 0 | 0 |
| 23.6.0 | 37 | 11 | 0 | 0 | 0 |

### 4.1 Null-serial issuer strings

**23.0.0 (3):**
1. `DigiNotar Root CA`
2. `DigiNotar Root CA G2`
3. `CNNIC ROOT`

**23.5.0 (11):** the same three, plus:
4. `EM DV TLS CA - G3B`
5. `EM OV TLS CA - G3B`
6. `EM EV TLS CA - G3B`
7. `EM DV TLS CA - G3C`
8. `EM OV TLS CA - G3C`
9. `EM EV TLS CA - G3C`
10. `EM OV CS CA - G3B`
11. `EM OV CS CA - G3C`

**23.6.0 (11):** identical set to 23.5.0 (same file hash).

### 4.2 Provenance and change history

- The 23.0.0 file has 29 records: 26 issuer+serial records and the three null-serial records above.
- The 23.5.0 file adds exactly eight records, all with `"serial": null`; no old record was removed or changed. Verified by `analysis/text_diffs/browser__certBlocklistCommon.json.diff` and by direct comparison of the two JSON files.
- The 23.6.0 file is byte-identical to the 23.5.0 file (same size and SHA-256; also identical at the extracted `Firmware_23.6.0/.../section0/browser/certBlocklistCommon.json` copy).
- All 26 non-null records retain even-length hexadecimal serial strings (`non_even_hex_serials=0`).
- No null issuer appears more than once; the name repetition among non-null records (for example `UTN-USERFirst-Hardware` with 9 different serials) is intentional serial enumeration, not duplicate rows.

### 4.3 Intent, duplication or unexpected breadth (data layer)

- **Intentional and scoped to issuer names:** the three baseline null entries and the eight added null entries all use the same schema (`issuer` string, `serial: null`). The 23.5.0 change adds eight names in one step, with no empty-string serials and no unrelated field changes. That is consistent with a deliberate issuer-wide deny policy, not an accidental blank serial.
- **Not duplicated:** no exact duplicate JSON record and no duplicate null-serial issuer string in any build.
- **Not build drift:** 23.6.0 carries the same 11 null-serial entries as 23.5.0.
- **Data-layer breadth:** each record identifies only a textual issuer name, not a certificate serial, issuer DN, public key or fingerprint. Whether that is "unexpectedly broad" depends on the matching code, analyzed below.

---

## 5. Registration path: JSON null/empty serial to table entry

### 5.1 Applet-side JSON consumption (23.0.0 and 23.5.0)

All addresses in this subsection are **ELF VMA** unless marked NSO VMA.

**23.5.0 `systemWeb` (`main_text.elf` SHA-256 measured in Section 3; `main.nso` hash `0a6422...`):**
- Initialization caller `0x838a70` directly calls the registration worker at `0x838b08` (`bl 0x7f6a08`); verified in `cert_callback_analysis/sw235_init.txt`.
- Worker at `0x7f6a08` uses the resource path literal at NSO VMA `0x92d638` = `browser/certBlocklistCommon.json`; read/parse calls occur at `0x7f6a4c` (path check helper `0x89582c`), `0x7f6a6c` (reader `0x8966b4`), `0x7f6a98` (parser `0x8c1f28`).
- Record iteration uses `0x8c2aa8` and field lookup `0x8c29a0`. Field-key literals: `0x931921` = `issuer`, `0x94a6af` = `serial`.
- After finding the `serial` field, the code compares the value tag (`w8` loaded from `[x0+8]`, at `0x7f6b4c`) with `1` (`cmp w8,#1` at `0x7f6b50`; branch to `0x7f6b78` on not-equal).
- On the **type-1 branch** (`0x7f6b58`–`0x7f6b6c`), `x1` is set to NSO VMA `0x920775`, whose first byte is `0x00` (empty C string, verified by reading the NSO image); the issuer pointer is placed in `x0`; the branch calls stub `0x8fe0d0` at `0x7f6b6c`.
- On the **string branch** (`0x7f6b78`–`0x7f6bd4`), the code requires the `serial` field tag to be `6`, rejects serial lengths `>= 0x40` (`cmp x10,#0x40` at `0x7f6bb0`; branch at `0x7f6bb4`), selects issuer and serial data pointers into `x0`/`x1`, and calls the same stub `0x8fe0d0` at `0x7f6bd4`.
- The import stub bytes at `0x8fe0d0` are `50 14 00 d0 11 5e 44 f9 10 e2 22 91 70 08 dc 17` (adrp/ldr x17/add/b). The applet image contains the import-name string `WKCWebKitSSLRegisterBlackCertEPKcS1_`; the exact GOT-to-symbol binding was not independently rebuilt from a relocation table here, so attribution of this stub to `WKCWebKitSSLRegisterBlackCert` is **INFERRED/consistent** with the symbol string and prior analysis, not re-verified via NSO relocation metadata.

**23.0.0 `systemWeb` (`main.nso` SHA-256 `ae5b4f...`):**
- Same worker pattern at `0x8d0f40`–`0x8d1118`: path literal at NSO VMA `0x927fc3` = `browser/certBlocklistCommon.json`; `issuer` at `0x92c17f`; `serial` at `0x945552`; empty string at `0x91a61e` (first byte `0x00`).
- The same tag comparison (`cmp w8,#1` at `0x8d1084`) has the type-1 branch loading `x1 = 0x91a61e` and calling stub `0x8f9ab0` at `0x8d10a0`; the string branch rejects lengths `>= 0x40` and calls the same stub at `0x8d1108`.
- The stub bytes at `0x8f9ab0` are `50 14 00 d0 11 a2 40 f9 10 02 05 91 f8 19 dc 17`.

**Result (VERIFIED in 23.0.0 and 23.5.0; 23.6.0 applet not present):** JSON `serial: null` reaches the WKC registration call with `x1` pointing at a static empty-string byte. The empty string is not a JSON empty-string record; there are zero empty-string serial values in the JSON.

### 5.2 WKC black-certificate registration thunk and entry construction

All addresses in this subsection are **NRO VA** in `core_3 webkit_wkc`.

Thunk `WKCWebKitSSLRegisterBlackCert` (symbol values):
- 23.0.0: `0x1a972d8`, size `0x28`
- 23.5.0: `0x1a99404`, size `0x28`
- 23.6.0: `0x1a9a8d4`, size `0x28`

Verified instruction sequence (identical in all three builds, normalized comparison `cb_register`: 0 differing lines across builds):
- Loads the module context pointer from global `[0x2133000+0xe90]` (23.0.0), `[0x2136000+0xd00]` (23.5.0), `[0x2137000+0xd10]` (23.6.0).
- If the context is null, returns `0`.
- `mov x2, x1` (raw word `0xaa0103e2`, 64-bit move) and `mov x1, x0` (raw word `0xaa0003e1`, 64-bit move), then `bl`/tail branch to the internal registration function:
  - 23.0.0 → `0x193def4`
  - 23.5.0 → `0x193ee84`
  - 23.6.0 → `0x1940358`
- **Correction to prior workspace note:** the instruction is `mov x2, x1` (0xAA0103E2), not `mov w2, w1`. The prior `eight_new_entries.md` statement about 32-bit truncation at this boundary is a false alarm; both arguments are forwarded as 64-bit pointers. This is directly verified from raw words at `0x1a972e8`, `0x1a99414`, `0x1a9a8e4`.

Internal registration function (23.6.0 addresses; 23.0.0/23.5.0 corresponding functions have identical normalized instruction streams):
- `x0` = context, `x1` = issuer `char*`, `x2` = serial `char*`.
- `0x1940358 cbz x1, 0x194047c` rejects a null issuer.
- `0x1940394 ldr w8,[x1]`; `0x194039c cbz w8, 0x1940474` rejects an empty issuer (first 4 bytes zero).
- If `x2` is non-null (`0x19403a8`): `strlen(x2)` at `0x19403b0`; `cmp w22,#1` / `b.lt 0x1940484` at `0x19403b8`/`0x19403bc`. Therefore a serial string of length 0 **takes the no-serial path**.
- The no-serial path `0x1940484` sets `x21 = 0` (serial bytes pointer) and `w24 = 0` (serial length).
- The non-empty serial path rejects odd length (`tbnz w22,#0` at `0x19403c0` → `0x1940474` return 0), allocates `len/2` bytes with `wkcHeapMallocPeer` (`0x19403cc`), parses hex pairs, and rejects invalid hex (`0x1940414`/`0x1940430` → `0x194046c` free/return 0).
- At `0x194048c` it allocates a `0x18`-byte entry (`wkcHeapMallocPeer`), constructs the issuer string from `x20` at entry offset `+0x0` (`bl 0x199cde8`), stores serial bytes pointer at `[entry+8]` (`0x19404b8`), stores serial length at `[entry+0x10]` (`0x19404c0`), then inserts the entry into `context+0x48` via helper `0x4be47c` (`0x19404b4`–`0x19404c8`). It returns `1` on success (`0x19404cc`).

**Result (VERIFIED):** JSON `null` → applet empty string → WKC `strlen == 0` → entry with `[entry+8] == NULL` and `[entry+0x10] == 0`. The entry is an issuer-only record.

---

## 6. Verification callback and matcher semantics

### 6.1 Callback registration

`core_3 webkit_wkc` registers the callback through `SSL_CTX_set_verify` in the SSL context configuration path:

| Build | `SSL_CTX_set_verify` call NRO VA | Callback pointer passed in `x2` |
|---|---:|---:|
| 23.0.0 | `0x193c134` | `0x1940010` |
| 23.5.0 | `0x193d0c4` | `0x1940ffc` |
| 23.6.0 | `0x193e598` | `0x19424d0` |

For 23.6.0 the instruction sequence is in `cert_callback_analysis/setup_236.txt`: `0x193e584 bl SSL_CTX_get_verify_mode`, `0x193e588 mov w1,w0`, `0x193e58c adrp x2,0x1942000`, `0x193e590 add x2,x2,#0x4d0`, `0x193e594 mov x0,x20`, `0x193e598 bl SSL_CTX_set_verify`. The same registration facts for all three builds are in `CERT_CALLBACK_ABI_BEHAVIOR.md` Section 4 and its `setup_230/235/236.txt` logs.

Scope note: 23.6.0 `core_0 webkit_wkc` contains `RegisterBlackCert` symbols but no `SSL_CTX_set_verify` symbol (checked in this session with `parseNro` symbol-name sets). The verified registration-to-callback path is therefore in `core_3 webkit_wkc`.

### 6.2 Matcher instructions

The callback function boundaries/extents are the same function for all three builds; normalized disassembly comparison (`cert_callback_analysis/cb_compare.mjs cb_verify`) gives **0 differing lines of 272** between 23.0.0, 23.5.0 and 23.6.0. Raw dumps: `cb_verify_230.txt`, `cb_verify_235.txt`, `cb_verify_236.txt`.

Key address crosswalk (NRO VA):

| Event | 23.0.0 | 23.5.0 | 23.6.0 |
|---|---:|---:|---:|
| callback entry | `0x1940010` | `0x1940ffc` | `0x19424d0` |
| issuer CN extraction (`X509_NAME_get_text_by_NID`, `w1=#0xd`) | `0x19400a0` | `0x194108c` | `0x1942560` |
| OU fallback move (`w1=#0x12`) | `0x19400bc` | `0x19410a8` | `0x194257c` |
| OU extraction call | `0x19400c4` | `0x19410b0` | `0x1942584` |
| serial extraction (`X509_get_serialNumber`) | `0x19400d4` | `0x19410c0` | `0x1942594` |
| serial-null skip `cbz x0` (entry serial ptr) | `0x1940184` → `0x19401a4` | `0x1941170` → `0x1941190` | `0x1942644` → `0x1942664` |
| serial `memcmp` | `0x194019c` | `0x1941188` | `0x194265c` |
| issuer match branch target | `0x19402e0` | `0x19412cc` | `0x19427a0`/`0x19427a4` |

Verified control flow in 23.6.0 (identical pattern at the other addresses):
1. `0x1942524 ldr x8,[x25,#0x50]` loads the blocklist container data pointer; if null, skip.
2. `0x194252c ldr x21,[x20,#0xb8]` loads the current certificate from the `X509_STORE_CTX` pointer; if null, skip.
3. **Issuer name extraction (CN first, OU fallback only if CN fails):**
   - `0x1942550 bl X509_get_issuer_name`; `0x1942554 movz w1,#0xd`; `0x1942558 mov x2,x22` (buffer at `0x2137d58`); `0x194255c movz w3,#0x400`; `0x1942560 bl X509_NAME_get_text_by_NID`.
   - `0x1942564 cmp w0,#0`; `0x1942568 b.gt 0x1942590`. If the returned length is greater than zero, the code goes straight to serial extraction and **does not** try OU.
   - Only if `w0 <= 0`: `0x1942570 bl X509_get_issuer_name`; `0x194257c movz w1,#0x12`; `0x1942584 bl X509_NAME_get_text_by_NID`; `0x1942588 cmp w0,#1`; `0x194258c b.lt 0x19425fc` (skip matching when both CN and OU are empty/failed).
   - NID 13 = commonName and NID 18 = organizationalUnitName are standard OpenSSL NID constants; the mapping of numeric NIDs to names is **INFERRED** from OpenSSL definitions (the numeric immediates are VERIFIED).
4. **Serial extraction:** `0x1942594 bl X509_get_serialNumber`; `x21` becomes the `ASN1_INTEGER*`; `x22` becomes an internal string object built from the issuer CN/OU buffer by `0x199cde8` (`0x19425a8`, loaded at `0x1942630`).
5. **Entry iteration and comparison** (`0x194263c`–`0x1942680`):
   - `0x1942640 ldr x0,[x27,#8]` (entry serial bytes pointer); `0x1942644 cbz x0, 0x1942664`.
   - If `x0 != 0`: `0x1942648 ldr w2,[x21]` (cert serial length from `ASN1_INTEGER`), `0x194264c ldr w8,[x27,#0x10]` (entry serial length), `0x1942650 cmp w2,w8`, `0x1942654 b.ne 0x1942684` (next entry), `0x1942658 ldr x1,[x21,#8]` (cert serial bytes), `0x194265c bl memcmp`, `0x1942660 cbnz w0,0x1942684` (next entry).
   - If the entry serial pointer is zero, control goes directly to `0x1942664`: **serial comparison is skipped**.
   - Issuer compare: `0x1942664 ldr x0,[x27,#0]` (entry issuer); `0x1942668 cmp x0,x22`; `0x194266c b.eq 0x19427a0` (pointer equality shortcut); otherwise if either pointer is null skip; else `0x194267c bl 0x1997710` (internal string compare helper, returns boolean in bit 0) and `0x1942680 tbnz w0,#0, 0x19427a4` (content equality). The exact source name of helper `0x1997710` is not in the binary; its use as a boolean string comparison is **INFERRED** from the call context and branch.
6. **Post-match special handling:** on issuer equality the code at `0x19427a0`/`0x19427a4` extracts the first 8 characters of the issuer string (`0x199275c` with `w2=8`), compares with literal `0x1b716a5` = `GeoTrust` (`0x1997678`), sets `w23` to 1 or 2, clears a bit in `[X509_STORE_CTX+0x120]` (`0x19426d8 bic w8,w8,w23`), and then runs the callback's remaining flag/error logic. A later branch (`0x19426f8` onward) reloads the same container and compares the current certificate's subject CN (NID 13) with literal `0x1bce9d6` = `Apple IST` at `0x1942770`; that is a separate name-prefix special case, not the issuer/serial entry loop.
7. **Return values written by the callback (23.6.0):** `0x1942794 mov w19,wzr` with error value `0x1b` stored at `[x20+0xb0]` (`0x1942798`); `0x1942888 mov w19,wzr` with `0x17` stored via `0x1942890 stp w8,w9,[x20,#0xac]`; `0x19428a8 movz w19,#1` (`0x19428ac str wzr,[x20,#0xb0]`); `0x19428bc mov w19,wzr`; `0x19428d0 mov w19,wzr`; common return `0x19428d4 mov w0,w19`. These paths and the callback's normal preverify pass-through (`mov w19,w0` at `0x1942518`) are static code facts.

### 6.3 Certificate classes and call paths affected

- **Entry condition:** any certificate that the SSL verify callback evaluates for this SSL_CTX, where the certificate's issuer field supplies CN (NID 13), or supplies OU (NID 18) only when issuer CN is missing or empty, and that string equals an entry's issuer string.
- **Serial condition:** for the 11 null-serial entries there is no serial constraint; for the 26 serial entries the certificate's `ASN1_INTEGER` length and bytes must equal the stored entry serial length and bytes.
- **Certificate classes:** a leaf certificate directly issued by a CA whose subject CN (or, if CN absent/empty, subject OU) equals a record issuer string, and any other chain certificate whose issuer field gives that same string, can match. Whether the OpenSSL verifier calls this callback for every chain element and in every verification mode is set by the caller in `oss_wkc` and was **not traced to an invocation loop** here; the callback's own code is register-independent of chain position. Therefore "leaf only" or "every chain element" is **UNKNOWN**, while "matching uses the current certificate's issuer field" is **VERIFIED**.
- **Call path:** applet startup -> JSON registration worker -> WKC `WKCWebKitSSLRegisterBlackCert` -> internal entry insert at context+0x48; TLS verification -> `SSL_CTX_set_verify` callback at `webkit_wkc` `0x19424d0`/`0x1940ffc`/`0x1940010` -> blocklist container at context+0x50. This is the only blocklist consumer call path established by static analysis in the analyzed artifacts.
- **Code-signing rows:** two null-serial entries are named `EM OV CS CA - G3B` and `EM OV CS CA - G3C`. No separate X.509 code-signing validator call path consuming this container was found in the analyzed artifacts. Through the callback that was traced, those two rows would have the same issuer-name-only matching behavior as any other entry; whether any other verifier consumes them is **UNKNOWN**.
- **Core variant:** verified path is `core_3 webkit_wkc`. 23.6.0 `core_0 webkit_wkc` lacks the `SSL_CTX_set_verify` import symbol; its registration symbols exist but the callback path was not verified in this task.

### 6.4 Static matching semantics vs observed runtime rejection

- **VERIFIED static:** JSON null -> empty string -> entry serial pointer NULL; callback skips serial comparison when entry serial pointer is NULL; callback uses issuer CN, falls back to issuer OU only when CN length <= 0, and compares issuer strings for equality; non-null serial entries compare length then bytes with `memcmp`.
- **NOT TESTED / no runtime observation:** no console, emulator, handshake or TLS endpoint test was run. No runtime rejection log exists. The callback contains return paths that return 0 and writes error values 0x1b/0x17, but whether retail firmware reaches those paths for a matching certificate, and whether the caller honors the callback return, is **not observed** here (the return-value contract is INFERRED from the OpenSSL verify callback API). No claim of observed rejection, crash or bypass is made.
- **Local synthetic test design (not executed):** only local synthetic certificates would be appropriate. A benign design would generate a local synthetic CA with `openssl req -x509` using a test-only key, where the synthetic issuer CN equals `EM DV TLS CA - G3B`, and a leaf signed by it with an arbitrary serial; a second synthetic CA with a different CN but an OU equal to that string (and no CN) to exercise the OU fallback; a third synthetic CA with a different CN and the same OU (to check the CN-present case does not fall back). These tests would target an isolated offline harness only; they must not contact external TLS endpoints, modify system trust stores or use third-party certificates. Because no retail executable harness for this callback is available in the workspace, these tests were **not executed** and their results are not claimed.

---

## 7. Cross-build comparison (23.0.0, 23.5.0, 23.6.0)

| Check | 23.0.0 | 23.5.0 | 23.6.0 | Result |
|---|---:|---:|---:|---|
| JSON records / null-serial | 29 / 3 | 37 / 11 | 37 / 11 | data addition in 23.5.0; 23.6.0 identical to 23.5.0 |
| Matcher normalized instruction differences vs 23.0.0 | 0 of 272 | 0 of 272 | 0 of 272 | identical matching logic (layout-only address changes) |
| Registration function normalized differences vs 23.0.0 | 0 of 108 | 0 of 108 | 0 of 108 | identical entry construction and null/empty serial handling |
| Serial-less entry skip path present | yes (`cbz x0` at `0x1940184`) | yes (`0x1941170`) | yes (`0x1942644`) | same semantics |
| CN/OU fallback pattern present | yes (`#0xd` / `#0x12`) | yes | yes | same semantics |
| Applet JSON parse path | verified (`main_text.elf`) | verified (`main_text.elf`) | **not re-disassembled** (23.6.0 applet NSO absent); JSON identical | applet side 23.0/23.5 verified; 23.6 applet side UNKNOWN/unchanged-data |

No matcher or registration behavior change was found between builds; the only change in the audited scope is the eight added null-serial records in 23.5.0 carried into 23.6.0. Therefore **BUILD_DRIFT is not supported**.

---

## 8. Verdict and reasoning

**Verdict: OVERBROAD_MATCH_POSSIBLE**

Evidence chain:
1. **Intentional issuer-only records:** 3 null-serial records exist in 23.0.0 (`DigiNotar Root CA`, `DigiNotar Root CA G2`, `CNNIC ROOT`) and 11 in 23.5.0/23.6.0 (the same 3 plus 8 `EM ...` names). All are explicit JSON `null` values; none are empty-string or duplicate rows; the 8 added rows are the entire 23.5.0 change (Section 4).
2. **Null/empty serial becomes null serial pointer:** applet type-1 branch supplies an empty-string pointer (`0x920775` in 23.5.0, `0x91a61e` in 23.0.0); WKC registration turns `strlen == 0` into entry serial pointer `NULL`, length 0 (Section 5). The prior `mov w2,w1` ABI concern is corrected: the actual instruction is `mov x2,x1` (64-bit) in all three builds.
3. **Matcher skips serial when pointer is NULL and compares issuer CN (fallback OU) only:** `cbz x0` at serial-pointer check jumps to issuer compare; issuer CN NID `0xd` is tried first; OU NID `0x12` is tried only if CN length <= 0; comparison is string equality, not full-DN or key comparison (Section 6).
4. Consequently, any certificate whose issuer CN (or, when CN is empty/missing, issuer OU) is the same text as one of the 11 issuer strings matches the record regardless of serial and regardless of whether the CA key/full DN is the same object. That is a possible overbroad match by identifier scope. It is also consistent with an intentional issuer-name-only policy; no record/duplication defect or build drift was found. No runtime effect or vulnerability is claimed.

Alternative labels: `EXPECTED_ISSUER_POLICY` describes the record data intent alone and does not capture the CN/OU name-collision breadth; `BUILD_DRIFT` is contradicted by identical matcher/registration logic and identical 23.5/23.6 JSON; `UNKNOWN` is not used for the static code/questions, only for the absent named reports, 23.6 applet-side parse, and runtime behavior.

---

## 9. Counter-evidence, limits and unknowns

- **Named input reports absent** (Section 1): anything asserted only in `CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md` or `WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md` remains **UNKNOWN**.
- **23.6.0 applet binary absent:** 23.6.0 `systemWeb`/`openWeb` `main.nso` was not found; the applet JSON->empty-string branch was verified for 23.0.0 and 23.5.0 only. 23.6.0 JSON is identical to 23.5.0 and the 23.6.0 WKC registration/matcher code is verified.
- **Callback invocation policy:** the OpenSSL verifier loop in `oss_wkc` that calls the stored callback pointer and interprets its return value was not traced in this task; chain position and mode gating are **UNKNOWN**. Prior `CERT_CALLBACK_ABI_BEHAVIOR.md` also marks that caller contract as not traced.
- **NID mapping and helper names:** NID 13 = commonName and NID 18 = organizationalUnitName is **INFERRED** from standard OpenSSL definitions; internal helper names `0x1997710` (string compare), `0x199cde8` (string construct), `0x4be47c` (container insert) are **INFERRED** from usage, not symbol names.
- **Bounded buffers:** issuer CN/OU extraction writes into a `0x400`-byte stack buffer (`w3=0x400`); no buffer-overflow claim is made; behavior for names too long for the buffer is not tested.
- **Authenticity/console:** no Nintendo signature check, no physical-console attribution, no console/emulator run.
- **No vulnerability claim:** a matching policy limitation is not a defect or exploit. No crash, bypass, privilege escalation or jailbreak is claimed.

---

## 10. Plain-language summary

The browser packages a certificate blocklist file. In 23.0.0 it has 29 records, of which 3 have no serial (`DigiNotar Root CA`, `DigiNotar Root CA G2`, `CNNIC ROOT`). In 23.5.0 eight more records are added, all with no serial (`EM DV/OV/EV TLS CA - G3B/G3C` and `EM OV CS CA - G3B/G3C`), for 11 Serial-less records. 23.6.0 has the same 11 records and the same file bytes as 23.5.0.

The browser applet reads the JSON. A missing serial (`null`) is passed to the WebKit module as an empty string. The WebKit registration code turns an empty serial into a record with no serial pointer. During certificate verification, the WebKit callback checks the certificate's issuer name: it uses the issuer common name (CN), and tries the organizational unit (OU) only if CN is empty or missing. If the record has no serial, the callback skips the serial comparison and matches on the issuer name alone. This same logic is present in 23.0.0, 23.5.0 and 23.6.0 with only address changes.

The records look intentional, are not duplicated, and the list did not drift between 23.5.0 and 23.6.0. However, matching only by issuer name text means a certificate from a different CA with the same CN (or the same OU when CN is empty) could also match. That is why the verdict is `OVERBROAD_MATCH_POSSIBLE`. No runtime rejection was observed: no console, emulator or network test was run; the static matching behavior is verified, but the real verifier's invocation and return handling remain unknown.

---

## 11. Self-review (GLOBAL SELF-REVIEW)

Checklist against the original prompt:

| # | Requirement / self-review question | Status | Evidence |
|---|---|---|---|
| 1 | Re-read every requirement, scope limit, input file and required output; checklist with DONE/PARTIAL/MISSING and evidence | **DONE** | This checklist; Sections 1–10 |
| 2 | Exact canonical input paths used; absent files recorded, dependent branch stopped, no substitution | **DONE** | Section 1: both named reports absent, attempted paths recorded, branch UNKNOWN; no substitute file cited |
| 3 | Record artifact filename, build label, size, SHA-256; separate archive identity, internal build consistency, Nintendo authenticity, physical-console attribution | **DONE** | Section 3: JSON, NRO, NSO, NCA hashes/sizes; buildinfo; authenticity/console explicitly not tested |
| 4 | Every address tagged with convention (NRO VA, ELF VMA, NSO VMA); never mix | **DONE** | Section 2; subsections 5.1 (ELF/NSO VMA) and 5.2/6 (NRO VA) label conventions |
| 5 | Enumerate actual null-serial records in each available build, issuer strings and provenance | **DONE** | Section 4; `cb_json_audit.txt` hash in Section 4; exact 3 / 11 / 11 issuer strings |
| 6 | Determine whether records are intentionally scoped, duplicated or unexpectedly broad | **DONE** | Sections 4.3, 8: intentional issuer-scope, no duplicates, matching-level breadth possible |
| 7 | Trace registration table and verification callback; establish certificate classes and call paths affected | **DONE (static)** | Sections 5–6: applet->WKC registration entry layout; `SSL_CTX_set_verify` callback, CN/OU/serial logic, entry loop, return paths; chain-position invocation policy marked UNKNOWN |
| 8 | Distinguish static matching semantics from observed runtime rejection | **DONE** | Section 6.4: static matching VERIFIED; runtime rejection NOT TESTED; synthetic test design only, not executed |
| 9 | Verify same behavior in 23.0.0, 23.5.0, 23.6.0 using build-matched artifacts | **DONE for 23.0.0/23.5.0/23.6.0 core_3 WKC; PARTIAL for 23.6.0 applet (binary absent)** | Section 7; normalized 0/272 and 0/108 diffs; 23.6.0 JSON identical; 23.6.0 applet NSO absent and marked |
| 10 | Use only local synthetic certificate fixtures for any benign test design; no external TLS, trust-store changes or third-party certs | **DONE (no tests executed)** | Section 6.4 describes offline synthetic design only; no network/console/trust-store change performed |
| 11 | Every material claim cites report section, path, hash, instruction, script output or log | **DONE** | Sections 3–7 cite JSON hashes, artifacts, raw instruction words, dump/log filenames; Section 12 lists log hashes |
| 12 | Distinguish VERIFIED, REPORTED, INFERRED, NOT TESTED, UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Labels used throughout; Section 9 lists counter-evidence, limits, missing prerequisites; ABI prior-note correction in Section 5.2 |
| 13 | No suspicious pattern treated as vulnerability; no crash/exploit/privesc/jailbreak claim without evidence chain | **DONE** | Verdict is scope-level; no vulnerability claim; Section 9 explicit |
| 14 | Deliver exact named Markdown report and supporting tables/scripts/logs | **DONE** | This file plus `cert_callback_analysis/cb_*.mjs`, `cb_verify_*.txt`, `cb_register_*.txt`, `sw*_worker.txt`, `sw235_init.txt`, `cb_json_audit.txt` (hashes below) |
| 15 | Include plain-language summary and point-by-point self-review at end | **DONE** | Sections 10–11 |
| 16 | Global self-review 2: verify every address, hash, count and quoted instruction against actual files; state honestly what was not analyzed | **DONE with noted partials** | All counts from `cb_json_audit.mjs`; all instructions from `cb_audit.mjs` dumps; hashes measured in commands logged below; 23.6.0 applet not analyzed (absent); NCA/applet NCA source hashes and prior reports are not re-derived where marked; no copied claims substituted for own analysis except explicitly labeled prior-report context |
| 17 | Global self-review 3: verdict matches evidence; use UNKNOWN/PARTIAL where missing | **DONE** | Verdict OVERBROAD_MATCH_POSSIBLE supported by Sections 4–6; absent reports/applet/runner marked UNKNOWN/PARTIAL; no defect claim |
| 18 | Global self-review 4: fix what can be fixed; list what cannot openly | **DONE** | Corrected prior false `mov w2,w1` ABI claim (Section 5.2); missing 23.6.0 applet and runtime test listed in Section 9 |

**Honesty notes:** (a) the two named input reports were not present, so any claim that depends on their contents remains unknown; (b) the 23.6.0 applet executable was not present, so 23.6.0 applet-side empty-string passing was not re-disassembled; (c) no runtime test was executed; (d) NID-to-name mapping and helper function names are inferred from standard OpenSSL constants and call usage, not decoded from symbol tables.

---

## 12. Supporting scripts, logs and raw hash outputs

Created/used in `cert_callback_analysis/`:

| File | Purpose | SHA-256 (measured in this session) |
|---|---|---|
| `cb_audit.mjs` | NRO symbol/relocation parser + AArch64 instruction dump | `d21c4ebe36abc4d18b71fb5bbde0944136ca66194de4416cf1664475c1a208cd` |
| `cb_elf.mjs` | ELF wrapper section mapping + VMA dump | `23ce6d3a16b4be44f2670ef407cd2d79521b7b5140839775086132647403d4dc` |
| `cb_compare.mjs` | Build-to-build normalized instruction comparison | `6040a375bf3e9bf8c1348270b752f32d324a83f86dbdd81d88057554c9d3d9e8` |
| `cb_json_audit.mjs` | Null/empty/duplicate record inventory | `b60359f81ca95c59f57e3fd532c7f0cc1e8506899e0be1ac71db5910c15003e5` |
| `cb_verify_230.txt` | Callback dump, 23.0.0 | `db16674619651098cce73a3aaaf3665ea39ee37befbc119071c020a55dec49dd` |
| `cb_verify_235.txt` | Callback dump, 23.5.0 | `31d0c97eedc16dff62a3aeb4b140c365191055bc6e18485d8f37ed842fb2cd8a` |
| `cb_verify_236.txt` | Callback dump, 23.6.0 | `a32c24bb5abd9431f645be3420d53d742be672ea919ca40a78df471e5f765aad` |
| `cb_register_230.txt` | Registration function dump, 23.0.0 | `1fcae5e966c0f0946628d295220228528d091b3ec9aa45e62e6bd35c53dfea68` |
| `cb_register_235.txt` | Registration function dump, 23.5.0 | `a2de7bfafb69c4f4706b1249efd700a9ae262664c148248b5aea2a29dded926f` |
| `cb_register_236.txt` | Registration function dump, 23.6.0 | `02e21eba6c61c8c4ad4b9f7bf2276eb94bda31a2901d61f8704781bb7557cc0f` |
| `sw230_worker.txt` | `systemWeb` JSON registration worker, 23.0.0 (ELF VMA) | `56c2c8aa5fe3624c3c0ad0444b31a1bb985a615ae81ba813099ac3f7178eda16` |
| `sw235_worker.txt` | `systemWeb` JSON registration worker, 23.5.0 (ELF VMA) | `0d8176bda72727d9096d0a99a0675b62bba258c5ee480f8fa76fbe689fd14ce1` |
| `sw235_init.txt` | `systemWeb` caller window, 23.5.0 (ELF VMA) | (generated; not hash-claimed) |
| `cb_json_audit.txt` | JSON inventory output | `677e0879e92d3ba49d5d1f6750f5120f0d573453e82240ab43e7e15556db5297` |
| `reg_230.txt`, `reg_235.txt`, `reg_236.txt` | Early raw registration dumps | `affc1ab3a93b34005ba098831fe7a8f0360194954ff1d18398f90aff07846a84`, `790a67f0d7f900358181113c1c37f7c0cd042b1d44cdcc242ded3096eb469c3c`, `352d9dc44be81ad408cf58c1ae821c1addec632f4c466d9089a74b00940e356e` |

Raw hash command output for Section 3.2 (re-run after writing the draft):

```text
ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208 *analysis/certificate_analysis/applet_binaries/23.5.0/systemWeb/decompressed/main_text.elf
eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f *analysis/certificate_analysis/applet_binaries/23.0.0/systemWeb/decompressed/main_text.elf
```

All instruction and hash claims used for the verdict come from the fully printed values in Sections 3–7.
