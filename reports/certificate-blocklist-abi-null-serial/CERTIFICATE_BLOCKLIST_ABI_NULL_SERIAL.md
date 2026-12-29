# Certificate Blocklist ABI & Null Serial

**Task:** AI TASK 11 — Certificate Blocklist ABI & Null Serial  
**Date:** 2026-12-29  
**Primary evidence:** Local unpacked Nintendo Switch firmware corpus under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\` and files decompressed in `CERT_BLOCKLIST_support\`.  
**Support files:** `CERT_BLOCKLIST_support/verify_evidence.py`, `verify_evidence.log`, `evidence_artifacts.tsv`, `json_stats.tsv`, `abi_addresses.tsv`, `negative_controls.tsv`, and disassembly dumps `dis_*.txt`.

Labels used below: **VERIFIED** = checked directly in the binary bytes/instructions or file hash in this session; **INFERRED** = supported by code shape but not executed/proven end to end; **NOT TESTED** = no runtime execution; **UNKNOWN** = evidence is missing.

---

## 1. Plain-language summary

- The browser blocklist uses one imported function with two C strings: issuer and serial text. In `core_3` this is `WKCWebKitSSLRegisterBlackCert(char const* issuer, char const* serial)`. **VERIFIED**
- Serial text is hex. Pairs of hex characters become bytes in big-endian (MSB-first) order. The record stores a 32-bit byte length. **VERIFIED**
- An odd-length or non-hex serial is rejected and returns 0. **VERIFIED**
- A **NULL** serial pointer, or an **empty** serial string, is not rejected by the WebKit registration routine. It creates an **issuer-only record** with serial pointer NULL and length 0, then returns 1. **VERIFIED**
- The JSON worker passes the address of a static NUL byte for a JSON `"serial": null` token. The WebKit routine treats that as an empty serial and creates the same issuer-only record. **VERIFIED (static code)**; tag 1 = JSON null is **INFERRED** from parser behavior.
- In the verify callback, an issuer-only record skips the serial comparison. It matches every certificate whose issuer common name (CN), or fallback organizational unit (OU), equals the record issuer. For the table used by `RegisterBlackCert`, such a match leads to verify error 23 and return 0. **VERIFIED (static code)**; full runtime result **NOT TESTED**.
- The packaged files contain 3 null-serial records (23.0.0) and 11 null-serial records (23.5.0 and 23.6.0). Therefore the null-serial path is present in shipped data, not only in a synthetic input. **VERIFIED (JSON counts)**.
- A serial whose **value is zero** is different from a missing serial. Text `"0"` is rejected by `RegisterBlackCert` (odd length), text `"00"` is stored as one byte `0x00` of length 1, and the separate untrusted-cert pair helper accepts `"0"` as one byte `0x00`. **VERIFIED (23.5 code)**.
- **Verdict:** the null-serial path is statically reachable in 23.0.0, 23.5.0, and 23.6.0. No layer rejects JSON null or an empty serial. The JSON worker accepts it, the WebKit string routine accepts it as issuer-only, and the matcher treats it as an issuer-only wildcard. Runtime execution on an owner device was not performed. **NOT TESTED**.

---

## 2. Scope, provenance and artifact identity

### 2.1 What was analyzed

All claims about code come from direct Capstone disassembly and byte checks in this session. Prior reports were read for context only. They were not used as substitutes for missing binaries. Files analyzed:

| Artifact (role) | Firmware label | Bytes | SHA-256 |
|---|---:|---:|---|
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.0.0 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.5.0 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 23.6.0 archive | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| `CERT_BLOCKLIST_support/webkit_wkc_23.6.0.nro` (decompressed by us) | 23.6.0 | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `analysis/certificate_analysis/applet_binaries/23.0.0/systemWeb/decompressed/main.nso` | 23.0.0 | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| `analysis/certificate_analysis/applet_binaries/23.5.0/systemWeb/decompressed/main.nso` | 23.5.0 | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| `Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 23.6.0 compressed source | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| `CERT_BLOCKLIST_support/systemWeb_23.6.0_uncompressed.nso` (decompressed by us) | 23.6.0 | 12,369,928 | `2453c91f71d209461a88e6a2fe8fac142c87447151429ab037f7c9838f29e397` |
| `BrowserDll/BrowserDll_23.0.0/browser/certBlocklistCommon.json` | 23.0.0 | 2,512 | `1421c5425272ef959a8b935429ffc7cc5bac43d0f6d1b4d5d703e2a21e4649bc` |
| `BrowserDll/BrowserDll_23.5.0/browser/certBlocklistCommon.json` | 23.5.0 | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` |
| `BrowserDll/BrowserDll_23.6.0/browser/certBlocklistCommon.json` | 23.6.0 BrowserDll | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` |
| `Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/browser/certBlocklistCommon.json` | 23.6.0 Firmware NCA copy | 3,023 | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro` | 23.5.0 | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4` | 23.6.0 archive | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |
| `CERT_BLOCKLIST_support/oss_wkc_23.6.0.nro` (decompressed) | 23.6.0 | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro.lz4` | 23.6.0 archive | 401,810 | `794974db893099d417f9c42e594bd5d8c9966496af60962efc17fe41b795b080` |
| `CERT_BLOCKLIST_support/peer_wkc_23.6.0.nro` (decompressed) | 23.6.0 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |

The complete machine-generated table is `CERT_BLOCKLIST_support/evidence_artifacts.tsv`. All hashes above were recomputed by `verify_evidence.py` (**VERIFIED**, exit 0, log in `verify_evidence.log`).

### 2.2 Identity levels

- **Archive identity:** names and paths in the corpus above. 23.5.0 and 23.6.0 `oss_wkc.nro` have the same SHA-256 after decompression. The two 23.6.0 `certBlocklistCommon.json` copies (BrowserDll archive and Firmware NCA section) and the 23.5.0 copy are byte-identical. **VERIFIED**.
- **Internal build consistency:** 23.6.0 and 23.5.0 `core_3` symbols are shifted by a constant +0x4d0 for exports, and the 23.6.0 string routine/matcher have the same structure as 23.5.0. Build-info strings in systemWeb main NSO (seen during this session) show 23.6.0 revision 56242, date 2026-11-25, netfront_3 3.31.19; 23.5.0 revision 56238, netfront_3 3.31.18. **VERIFIED (string presence)**; not re-derived by the verification script.
- **Nintendo authenticity:** no signature chain, NCA header signature, or certificate chain was verified here. Authenticity is **UNKNOWN**.
- **Physical-console attribution:** no live console was read or tested. The files are local unpacked corpus artifacts. Attribution to a physical console is **UNKNOWN**.

### 2.3 Decompression method

- 23.6.0 `.nro.lz4` files use a 4-byte little-endian uncompressed-size prefix followed by a raw LZ4 block. This was verified by successful decompression and hash comparison (`webkit_wkc`: 16,411,829 → 34,689,024 bytes; `oss_wkc`: 5,154,969 → 8,634,368 bytes; `peer_wkc`: 401,810 → 798,720 bytes). **VERIFIED**.
- 23.6.0 systemWeb `main` was decompressed with `CERT_BLOCKLIST_support/nso_decompress.py` to 12,369,928 bytes. **VERIFIED** (SHA-256 above).

---

## 3. Address conventions

All addresses below carry one of these conventions. The same numeric value must not be read as another convention.

1. **NRO VA** — `core_3` NRO binaries (`webkit_wkc.nro`). In these NRO files, **NRO VA = raw file offset**. The NROs have no ELF header. All `core_3` addresses in this report are NRO VA unless stated.
2. **NSO VA** — systemWeb `main.nso` / decompressed main NSO. **Raw file offset = NSO VA + 0x100** for the decompressed NSO and for 23.5/23.0 `main.nso`. 23.6.0 decompressed main has the same +0x100 mapping. Code VA 0 is the start of the `.text` file offset (file offset 0x100).
3. **ELF VA** — only mentioned where a prior artifact is described. The ELF wrapper `main_text.elf` for 23.0.0 systemWeb has `.text` data at file offset 0x40, and ELF VA `A` holds the same bytes as `main.nso` at file offset `A + 0x100` (checked at `0x8d1000`: identical bytes `9244672 94fe0591b5030090b54a159118fd4493`). Thus for that file **ELF VA = NSO VA**, and file offset = ELF VA + 0x40. Prior reports that treated NRO/ELF addresses as interchangeable could have mixed these.
4. **File offset** — raw byte offset into the named file. Used explicitly for byte checks in `verify_evidence.py`.

The value `0x1940ffc` is NRO VA (23.5.0 webkit_wkc.nro), not an ELF VMA. The same function in 23.6.0 is NRO VA `0x19424d0`.

---

## 4. Reconstructed ABI

### 4.1 Exported entry points and thunks

Exports from `webkit_wkc.nro` (symbol names from the NRO symbol tables built in this session; key thunk bytes confirmed by `verify_evidence.py`):

| Function | 23.0.0 NRO VA | 23.5.0 NRO VA | 23.6.0 NRO VA | Arguments and return |
|---|---:|---:|---:|---|
| `WKCWebKitSSLRegisterBlackCert(char const*, char const*)` | `0x1a972d8` | `0x1a99404` | `0x1a9a8d4` | `x0=issuer`, `x1=serial`; returns `w0` bit0 = 1 on inserted record, 0 on rejected input or null context. Thunk sets internal `x2=x1`, `x1=x0`, `x0=[singleton+0x170]`. |
| `WKCWebKitSSLRegisterBlackCertByDER(char const*, int)` | `0x1a97304` | `0x1a99430` | `0x1a9a900` | `x0=DER buffer`, `w1=DER length`; thunk does `mov w2,w1`, `mov x1,x0`. Returns `w20 & 1` in 23.5.0. |
| `WKCWebKitSSLRegisterUntrustedCertByDER(char const*, int)` | not found in 23.0 symbol table | `0x1a9947c` | `0x1a9a94c` | `x0=DER`, `w1=length`; thunk target 23.5.0 `0x193f4d4`, 23.6.0 `0x19409a8`. |
| `WKCWebKitSSLBlackCertDeleteAll()` | `0x1a97330` | `0x1a9945c` | `0x1a9a92c` | no arguments; clears the blocklist table. 23.5.0 target `0x193c8d0`; 23.6.0 target `0x193dda4`. |

**Thunk details — VERIFIED:**

- 23.5.0 `0x1a99404`: loads global singleton pointer from `0x2136d00` (`adrp`/`add`/`ldr`), `cbz x8 -> 0x1a99424` returns `w0=0`; else `x2=x1`, `x1=x0`, `x0=[x8+0x170]`, `b #0x193ee84`. Bytes checked by `verify_evidence.py`; disassembly `CERT_BLOCKLIST_support/abi_addresses.tsv`.
- 23.0.0 `0x1a972d8`: same shape, global `0x2133e90`, target `0x193def4`.
- 23.6.0 `0x1a9a8d4`: same shape, global `0x2137d10`, target `0x1940358`.
- 23.5.0 `0x1a99430` (`ByDER`): `mov w2,w1` is present; target `0x193f038`. This is **not** the two-string function. Mixing these two thunks produced the old "ABI pointer-as-length" claim; the primary bytes show the direct string thunk preserves both pointers. **VERIFIED** (byte dump in `dis_235_string.txt`/thunk checks).

**Internal return semantics for direct string API — VERIFIED (23.0.0, 23.5.0, 23.6.0):**

- Return 0 when `issuer == NULL` (`cbz x1` at function entry), or `issuer[0] == 0` (empty issuer).
- Return 0 when serial is non-empty and has an odd number of characters or contains a non-hex character.
- Return 1 after inserting a record for a valid even-length hex serial.
- Return 1 after inserting an **issuer-only record** when `serial == NULL` or `serial[0] == 0` (empty serial). The record gets serial pointer NULL and 32-bit length 0.
- If the global singleton is NULL, the exported thunk returns 0 without calling the routine.

### 4.2 Direct string registration — 23.5.0 controlled decode

Function `0x193ee84` (23.5.0 NRO VA; saved disassembly `CERT_BLOCKLIST_support/dis_235_string.txt`):

1. `0193ee84: 210900b4 cbz x1, #0x193efa8` → issuer NULL returns 0 (0x193efa8: `mov w0,wzr; ret`).
2. `0193eec0: ldrb w8,[x1]; 0193eec8: cbz w8, #0x193efa0` → issuer empty returns 0.
3. `0193eecc: mov x23,x2; 0193eed4: cbz x2, #0x193efb0` → serial NULL goes to issuer-only path. At `0x193efb0`: `mov x21, xzr` (serial ptr NULL), `mov w24, wzr` (length 0).
4. If serial non-NULL, call `strlen` at `0x193eedc` (PLT `0x1a9bf10`). `0x193eee4 cmp w22,#1; 0x193eee8 b.lt #0x193efb0` → length 0 goes to the same issuer-only path.
5. `0x193eeec tbnz w22,#0,#0x193efa0` → odd length returns 0 before any buffer allocation.
6. Allocate `w24 = w22 >> 1` bytes with allocator `0x1a9fe30` (`wkcHeapMallocPeer`); if NULL, calls alloc-failure handler `0x1a9cd90`. `memset` via `0x1a9e9d0`.
7. Loop over pairs of characters: both characters must be `0-9`, `a-f`, or `A-F`; otherwise free buffer at `0x193ef98` and return 0. Each pair is written to a 3-byte stack buffer and parsed by `strtol(buf, NULL, 16)` (PLT `0x1a9f890`), then stored as one byte at `[x21+i]`. This yields MSB-first big-endian byte order for the pair.
8. Allocate a 0x18-byte record with `0x1a9fe30`.
9. `0x199b918(record, issuer)` is called: builds a reference-counted issuer string object from the issuer C string (see 4.4).
10. `str x21,[x22,#8]` stores serial byte pointer; `str w24,[x22,#0x10]` stores 32-bit byte count.
11. `add x0,x19,#0x48; ...; bl #0x4bd60c` inserts the record into the table whose pointer field is at `context + 0x48`.
12. `0193eff8: 20008052 mov w0,#1` and return.

23.0.0 (`0x193def4`, disassembly `dis_230_string.txt`) and 23.6.0 (`0x1940358`, disassembly `dis_236_string.txt`) have the same control flow:
- 23.0.0: `0x193df44 cbz x2 -> 0x193e020`; `0x193e020 mov x21,xzr`; `0x193e050 add x0,x19,#0x48`; `0x193e068 mov w0,#1`.
- 23.6.0: `0x19403a8 cbz x2 -> 0x1940484`; `0x1940484 mov x21,xzr`; `0x19404b4 add x0,x19,#0x48`; `0x19404cc mov w0,#1`.
All three are byte-checked by `verify_evidence.py` (see `verify_evidence.log`).

### 4.3 Other entry points (status per version)

- **23.5.0 `RegisterBlackCertByDER`** (`0x193f038`, `dis_235_bvder.txt`): parses DER with `d2i_X509(NULL,&ptr,sxtw(w2))` via PLT `0x1a9f7c0`; takes issuer CN (NID 13) with fallback OU (NID 18) via `X509_NAME_get_index_by_NID`/`get_text_by_NID`; obtains serial with `X509_get0_serialNumber` → `ASN1_INTEGER_to_BN` → `BN_bn2hex`; calls direct string routine `0x193ee84` at `0x193f110`; returns `w20 & 1`; frees BIGNUM/X509 temporaries. **VERIFIED (23.5.0)**. The 23.0.0 and 23.6.0 thunks are verified, but their DER parser bodies were not fully re-disassembled in this pass → **PARTIAL/UNKNOWN** for the DER path on 23.0.0/23.6.0.
- **23.5.0 `RegisterUntrustedCertByDER`** (`0x193f4d4`): DER parse then calls pair helper `0x193f1b0` at `0x193f5ac`. Pair helper (`dis_235_zonef4.txt`, `dis_235_funcf4d4.txt`) parses serial hex with a special case: if `strlen(serial)==1` and `serial[0]=='0'`, it allocates 1 byte, stores `0x00`, sets length 1, and inserts. Non-`"0"` odd or non-hex serial → return 0. Empty/NULL serial → issuer-only (length 0, ptr NULL). It inserts into the table whose pointer field is at `context + 0x50` (`0x193f364: ldr x8,[x19,#0x50]!`). **VERIFIED (23.5.0)**. 23.6.0 thunk exists and targets `0x19409a8`; pair helper body on 23.6.0 was not fully disassembled → **PARTIAL**.
- **`RegisterCRL`** (`23.5.0 NRO VA 0x1a992f8`) is a separate export for CRL data. It is not part of the issuer/serial blocklist record ABI and was not analyzed here → **UNKNOWN/out of scope**.
- **`BlackCertDeleteAll` (23.5.0 `0x193c8d0`, `dis_235_deleteall.txt`)**: calls `0x9d840` on `context+0x48` to iterate; for each record: frees `[record+8]` with `0x1a9fe10` (`wkcHeapFreePeer`); decrements refcount of `[record]` string object (value 2 → `0x1990418` destructor + free via `0x1a9fe10`); frees record with `0x1a9fe10`; sets `[context+0x48]=0`; frees bucket array with `0x1a9fe10`. **VERIFIED (23.5.0)**.
- Other internal call to `0x193c8d0` was found at NRO VA `0x193c60c` (BL). This looks like a context destructor/cleanup caller, but its enclosing function was not fully analyzed → **INFERRED**.

### 4.4 Record layout, issuer encoding, serial encoding, ownership

Record size = `0x18` bytes (allocation via `wkcHeapMallocPeer`, 23.5.0 `0x193efb8`/`0x1a9fe30`):

| Offset | Field | Encoding |
|---:|---|---|
| `+0x00` | Issuer object pointer | Pointer to reference-counted string object built by helper `0x199b918` (from this binary). Object layout observed by compare helpers: refcount `u32` at `+0`; length `u32` at `+4`; data pointer at `+8`; flags byte at `+0x10`. Compare code uses 16-bit units (`ldrh`) for stored text. **VERIFIED (fields and accesses)**; exact character encoding/UTF conversion is **INFERRED/UNKNOWN** beyond 2-byte units. |
| `+0x08` | Serial bytes pointer | NULL for issuer-only record; otherwise heap buffer from `0x1a9fe30`, length `ceil(hexlen/2)`. |
| `+0x10` | Serial length | `u32` (written with `str w24`); zero for issuer-only record; matched with signed 32-bit candidate length via `ldrsw x2,[x21]` and `cmp w2,w8`. |

- **Issuer encoding:** Input is a C string (UTF-8/ASCII JSON string in the packaged files). The WebKit routines do not store the input pointer. `0x199b918` builds a new reference-counted object using `0x19911a0` (`strlen`, then helper `0x1990d9c` with string and length). The comparison helper `0x1996240` compares length at `+4` and data at `+8`; for strings shorter than 4? it compares 16-bit elements (`ldrh`) and flags; helper `0x19961a8` compares an object to a C string byte by byte (`ldrb` vs `ldrh`). For ASCII issuer names this is an exact case-sensitive match. Non-ASCII issuer behavior (for example the `TÜRKTRUST ...` entry) was not runtime-tested → **NOT TESTED/UNKNOWN**.
- **Serial encoding:** Input is an ASCII hex C string. Even length required. Each two characters encode one byte, most significant nibble first. Example: `047E` → bytes `04 7E`, length 2. `047ECBE9...` → 16 bytes in big-endian order. **VERIFIED (23.5.0 strtol loop and insertion; 23.0.0/23.6.0 equivalent loops)**.
- **Caller length limits (systemWeb worker):** issuer string length must be `< 0x41` (≤ 64 bytes) or the entry is skipped. For tag-6 serial: `sub x10,x10,#1; cmp x10,#0x40; b.hs skip`; therefore serial string lengths 1..64 are passed to the API, length 0 underflows and is skipped, and lengths ≥65 are skipped. **VERIFIED** (23.0.0 `0x8d1044..0x8d105c`/`0x8d10cc..0x8d10e8`; 23.5.0 `0x7f6b..`; 23.6.0 `0x7684b4..`/`0x7684ec..`).
- **Buffer ownership:** Input strings are borrowed; the registration routine copies issuer text into a new object and allocates its own serial buffer. The record and buffers are owned by the context table and freed by `BlackCertDeleteAll`/cleanup. Calling code may free its input strings after the call returns. **VERIFIED** for 23.5.0; same allocation helpers are called in 23.0.0 and 23.6.0. **VERIFIED (allocation/insert directions), destructor semantics verified for 23.5.0 only**.

### 4.5 Matcher (verify callback) behavior

The callback is installed with `SSL_CTX_set_verify` (23.5.0 setup at NRO VA `0x193d0b8`, callback pointer `0x1940ffc`; 23.0.0 callback `0x1940010`; 23.6.0 callback `0x19424d0`). All three callback entries start with a full prologue/integrity sequence; they are true function entries, not interior addresses. **VERIFIED** (23.0.0/23.5.0/23.6.0 prologues; the older interior-entry claim used VMA-shifted addresses and is a false alarm).

Inputs: `w0 = preverify_ok`, `x1 = X509_STORE_CTX*` (saved as `x20` in 23.5.0). The callback reads:

- context pointer: `[ [global_singleton] + 0x170 ]` (23.5.0 global pointer table `0x20f5720`);
- current X509 pointer: `[x20 + 0xb8]`; used as the certificate argument to `X509_get_issuer_name` and `X509_get_serialNumber` → **INFERRED as `X509_STORE_CTX.current_cert`** (field name not taken from headers here).
- two record tables:
  - inline loop at `0x1941050` loads `[context+0x50]`; this table is populated by the **untrusted/pair helper** (`0x193f1b0`).
  - helper `0x193ffe0` (called at `0x1941384`) reads `[context+0x48]`; this is the table populated by **`RegisterBlackCert` direct string API**. 23.6.0 equivalent helper is `0x19414b4` (called at `0x1942858`; byte checks pass).

Issuer extraction in both the inline loop and helper (`0x193ffe0`):
1. `X509_get_issuer_name(cert)` (PLT `0x1a9f6f0`).
2. `X509_NAME_get_text_by_NID(name, 13 /* CN */, buf, 0x400)` (PLT `0x1a9f930`, BSS buffer `0x2136d48` in 23.5.0).
3. If return value ≤ 0, retry with NID 18 (OU). If return value < 1, skip the record lookup. **VERIFIED**.
4. Wrap the buffer with `0x199b918` into a string object for comparison.

Serial extraction:
- `X509_get_serialNumber(cert)` (PLT `0x1a9f940`) returns an ASN1_STRING-like pointer (`x21`).
- Length read as signed 32-bit `[x21]` (`ldrsw x2,[x21]`); data pointer at `[x21+8]`; compared with record `+0x10` and `memcmp(record_serial, candidate_data, length)` (PLT `0x1a9c180`). **VERIFIED** (23.5.0 and equivalent 23.6.0).

Record matching for table A (`0x193ffe0`, 23.5.0):
- iterate records; if `[record+8] == NULL` (`0x19400e0 ldr x0,[x24,#8]; 0x19400e4 cbz x0, #0x1940104`) skip serial length/memcmp;
- compare issuer object pointer equality or `0x1996240(record_issuer, candidate_issuer)`;
- on issuer match set `w20=1` (`0x19401b0 mov w20,#1`) and return 1;
- on no match return 0.
**VERIFIED** (23.5.0, byte-checked; 23.6.0 helper structure checked at entry and table offset only → equivalent logic **INFERRED** for 23.6.0).

Matcher outcome paths (23.5.0):
- Inline table B (`ctx+0x50`) match: if candidate issuer pointer is NULL, set `w23=1`; if not NULL, compare first 8 chars against rodata `"GeoTrust"` (`0x1b706ad`). Non-GeoTrust match sets `w23=1`; GeoTrust match sets `w23=2` and enters a special subject-CN check against `"Apple IST"` (`0x1bcd902`). Then `[store_ctx+0x120] |= w23`. If bit0 is set → `[store_ctx+0xb0]=0x1b` (27), `w19=0`, return 0. **VERIFIED (instructions at `0x19412bc..0x19412c8`, `0x19412d0..0x1941364`)**; complete semantic meaning of the GeoTrust/Apple IST exception is **PARTIAL/UNKNOWN**.
- No inline match reaches `0x1941368`, calls helper `0x193ffe0(context, current_cert)` at `0x1941384`. If helper returns 1: sets bit3 in `[store_ctx+0x120]` and copies `[store_ctx+0xac]` to `[store_ctx+0x128]`. Then at `0x19413a0`: `and w8,w8,#0xa; cmp w8,#8`; if bit1 is clear and bit3 is set → `w19=0; w9=0x17` (23); `stp w8,w9,[x20,#0xac]`; return 0. **VERIFIED (static path)**.
- If no hit: bit3 remains clear; callback proceeds to generic tail (`0x19413c4..0x1941400`) and returns `w19` (initialized to `preverify_ok` at `0x1941048`), with a possible override if `preverify_ok==0` and `[store_ctx+0xb0]==3` (`w19=1`, error cleared). The exact initial state of `[store_ctx+0x120]` and the generic tail conditions are not runtime-tested → **PARTIAL/UNKNOWN** for final TLS error result; the blocklist match/no-match behavior above is **VERIFIED statically**.

23.0.0 matcher at `0x1940010` (`dis_230_matcher2.txt`) uses the same structure for the beginning (`[ctx+0x50]`, `[store_ctx+0xb8]`, CN then OU, serial length/memcmp, issuer compare). Its tail was not fully decoded in this pass → **PARTIAL**.

---

## 5. Callers

### 5.1 systemWeb JSON worker (primary external caller)

The systemWeb main NSO contains the resource path `"browser/certBlocklistCommon.json"` at NSO VA `0x927fc3` (23.0.0), `0x92d638` (23.5.0), `0x92d182` (23.6.0) and worker code that iterates a parsed JSON array. Worker address ranges (NSO VA):

- 23.0.0: `0x8d1024..0x8d1118` (disassembled from `main_text.elf` VMA, byte-identical to `main.nso` at VA; raw NSO offset = VA + 0x100).
- 23.5.0: `0x7f6a08..0x7f6c00`.
- 23.6.0: `0x7683e0..0x7685f0` (`CERT_BLOCKLIST_support/systemWeb_23.6.0_uncompressed.nso`).

For each array element, the worker resolves `"issuer"` (string key pointer at NSO VA `0x92c17f`/`0x931921`/`0x93133b` for 23.0/23.5/23.6) and requires value tag `6` and non-NULL pointer. It computes string length using the libc++ string layout (`ldrb` flags; `ldr x9,[ptr,#8]`; `lsr x10,w8,#1`; conditionally selects short/long length) and requires length `< 0x41` (`cmp x8,#0x41; b.hs skip`). **VERIFIED**.

It then resolves `"serial"` (key pointer `0x945552`/`0x94a6af`/`0x94a324`):

| JSON value condition | Tag check (address, version) | Action | Evidence |
|---|---|---|---|
| property missing | helper returns tag 0; `cbz w8` at 23.5.0 `0x7f6b3c`, 23.0.0 `0x8d1070`, 23.6.0 `0x768498` | skip entry; **no API call** | **VERIFIED** |
| JSON `null` | tag == 1 compare/branch at 23.0.0 `0x8d1084`, 23.5.0 `0x7f6b50`/`0x7f6b54`, 23.6.0 `0x7684ac`/`0x7684b0` | load static single-NUL byte pointer (23.0.0 `0x91a61e`, 23.5.0 `0x920775`, 23.6.0 `0x92076d`); call import stub 1 | **VERIFIED**; byte value 0x00 checked by `verify_evidence.py` |
| JSON string | tag == 6 compare/branch at 23.0.0 `0x8d10bc`, 23.5.0 `0x7f6b88`/`0x7f6b8c`, 23.6.0 `0x7684e4`/`0x7684e8` | if ptr non-NULL, compute length; skip if empty (size−1 underflows) or if size ≥ 65; else call import stub 1 | **VERIFIED** |
| other tag | falls through to skip path | no API call | **VERIFIED** |

Import stub 1 calls (stub addresses are NSO VA; stub-to-symbol binding by dynsym index was not resolved in this pass, so identity is **INFERRED** from argument shape + dynstr name presence):

- 23.0.0: call sites `0x8d10a0` and `0x8d1108` → stub `0x8f9ab0` (`verify_evidence.py` bytes `84a20094`, `6aa20094`).
- 23.5.0: call sites `0x7f6b6c` and `0x7f6bd4` → stub `0x8fe0d0` (bytes `591d0494`, `3f1d0494`).
- 23.6.0: call sites `0x7684c8` and `0x768530` → stub `0x8fd3e0` (bytes `c6530694`, `ac530694`).
- In each case the check is `tbz w0,#0` to an error/diagnostic path. The error path's continuation (abort vs next entry) was not fully decoded → **UNKNOWN**.
- The systemWeb dynstr contains both mangled names `_ZN3WKC29WKCWebKitSSLRegisterBlackCertEPKcS1_` and `_ZN3WKC38WKCWebKitSSLRegisterUntrustedCertByDEREPKci` adjacent at raw offset `0x90db6c` area (23.5.0) / `0x90b7c7` area (23.6.0). Exact GOT slot to name binding is **INFERRED**, not proven here.

Second loop in the same worker (23.5.0 `0x7f6c14..0x7f6c78`; 23.6.0 `0x768570..0x7685d4`):
- calls a second import stub with `(x0 = pointer, w1 = length)`:
  - 23.5.0 call `0x7f6c60` → stub `0x8fe0e0`;
  - 23.6.0 call `0x7685bc` → stub `0x8fd3f0`.
- The stub and call shape are **VERIFIED**. Its data source (the list enumerator before `0x7f6c3c`/`0x768598`) and exact import symbol binding were not traced; by argument shape and the adjacent dynstr name it is likely `WKCWebKitSSLRegisterUntrustedCertByDER`, but that is **INFERRED/UNKNOWN**. This loop is separate from the `certBlocklistCommon.json` issuer/serial loop.

### 5.2 Other callers found by branch-target scan (23.5.0)

A BL/B scan of the 23.5.0 `webkit_wkc.nro` for targets inside `core_3` found:

| Target NRO VA | Caller NRO VA | Meaning | Status |
|---:|---:|---|---|
| `0x193ee84` direct string routine | `0x1a99420` (export thunk B), `0x193f110` (inside `RegisterBlackCertByDER`) | API entry and DER parse path | **VERIFIED** |
| `0x193f1b0` pair helper | `0x193f5ac` (inside `RegisterUntrustedCertByDER`) | untrusted DER path | **VERIFIED** |
| `0x193f4d4` untrusted DER wrapper | `0x1a99498` (export thunk B) | API entry | **VERIFIED** |
| `0x193f038` black DER routine | `0x1a9944c` (export thunk B) | API entry | **VERIFIED** |
| `0x193ffe0` table-A matcher helper | `0x1941384` (verify callback) | blocklist check path | **VERIFIED** |
| `0x193c8d0` DeleteAll | `0x1a99470` (export thunk B), `0x193c60c` (enclosing cleanup function) | API entry and internal cleanup call | **VERIFIED** for call sites; enclosing function **INFERRED** as destructor |

Limits: this scan covered 23.5.0 `webkit_wkc.nro` and the systemWeb worker call sites for 23.0.0/23.5.0/23.6.0. It did not cover every NRO/applet in the firmware (for example `core_0`, `oss_wkc`, or other titles). Any additional callers outside those files are **UNKNOWN**.

### 5.3 JSON resource counts

`json_stats.tsv` (produced by `verify_evidence.py`):

| Build | Records | `serial: null` | String serials | Empty | Odd length | Non-hex | Serial length histogram |
|---|---:|---:|---:|---:|---:|---:|---|
| 23.0.0 | 29 | 3 | 26 | 0 | 0 | 0 | 4:5, 6:1, 8:11, 32:9 |
| 23.5.0 | 37 | 11 | 26 | 0 | 0 | 0 | 4:5, 6:1, 8:11, 32:9 |
| 23.6.0 BrowserDll | 37 | 11 | 26 | 0 | 0 | 0 | 4:5, 6:1, 8:11, 32:9 |
| 23.6.0 Firmware NCA | 37 | 11 | 26 | 0 | 0 | 0 | 4:5, 6:1, 8:11, 32:9 |

- All JSON objects use only two keys: `issuer` and `serial`. There are no duplicate `(issuer, serial)` pairs and no zero-only serial strings. **VERIFIED**.
- 23.0.0 null serial issuers: `DigiNotar Root CA`, `DigiNotar Root CA G2`, `CNNIC ROOT`.
- 23.5.0/23.6.0 add eight null serial issuers: `EM DV TLS CA - G3B`, `EM OV TLS CA - G3B`, `EM EV TLS CA - G3B`, `EM DV TLS CA - G3C`, `EM OV TLS CA - G3C`, `EM EV TLS CA - G3C`, `EM OV CS CA - G3B`, `EM OV CS CA - G3C`.
- All 26 string serials have even length, are valid hex, and are at most 32 characters (16 bytes). One issuer contains non-ASCII characters (`TÜRKTRUST ...`). **VERIFIED (stats)**; its comparison behavior is **NOT TESTED**.

---

## 6. Null, zero, empty and truncated serial handling

### 6.1 Definitions

- **Fail open (blocklist):** the check creates no matching record or no rejection; normal certificate verification proceeds.
- **Fail closed (blocklist):** the check forces or causes a rejection. The issuer-only wildcard is treated as **effective fail closed / over-block**, because it can reject certificates that would otherwise pass.
- **Input rejection (return 0):** the API refuses to create a record. This is not itself a certificate decision; the effect on verification depends on whether the caller aborts or continues.

### 6.2 Representation table

| Serial representation | systemWeb JSON worker | WebKit registration layer | Record stored | Matcher behavior | Classification |
|---|---|---|---|---|---|
| **Missing property** (no `"serial"` key) | tag 0; `cbz w8`; skip entry, no API call (**VERIFIED** 23.0/23.5/23.6) | not called | none | no match from this entry | **Fail open** (no record) |
| **JSON `null`** (`"serial": null`) | tag 1; passes pointer to static NUL byte (**VERIFIED**; tag 1 = null **INFERRED**) | `strlen=0`; issuer-only path; returns 1 (**VERIFIED** 23.0/23.5/23.6) | serial ptr NULL, len 0 | issuer-only: any candidate with matching issuer CN/OU matches; table-A hit leads to verify error 23 + return 0 (**VERIFIED static**, runtime **NOT TESTED**) | **Registration accepts; effective fail closed / over-block** |
| **Empty string** (`"serial": ""`) | tag 6; size−1 underflows; `>=0x40` skip; no API call (**VERIFIED**) | not called from JSON worker | none | no match from this entry | **Fail open** from packaged JSON path |
| **Direct API `serial == NULL`** | n/a | `cbz x2` → issuer-only; returns 1 (**VERIFIED** 23.0/23.5/23.6) | serial ptr NULL, len 0 | same issuer-only wildcard behavior | **Registration accepts; effective fail closed / over-block** |
| **Direct API empty string** (`""`) | n/a (unless caller bypasses JSON worker guard) | length 0 → issuer-only; returns 1 (**VERIFIED**) | serial ptr NULL, len 0 | issuer-only wildcard | **Registration accepts; effective fail closed / over-block** |
| **Zero value, text `"00"`** | tag 6; length 2 ≤ 64; call API | even length; decode 1 byte `0x00`; returns 1 (**VERIFIED**) | serial ptr non-NULL, len 1, byte `00` | compares length 1 and byte `00`; **does not match** a different serial | **Normal present serial**; only exact 1-byte zero serial matches |
| **Zero value, text `"0"`** | tag 6; length 1 ≤ 64; call API | odd length 1 → free, return 0 (**VERIFIED** for `RegisterBlackCert`) | none (table A) | no record from direct API | **API rejects odd text**; caller error path (continuation **UNKNOWN**) |
| **Zero value via untrusted pair helper** (`"0"`) | not from this JSON worker path | pair helper special-cases `"0"` → 1 byte `00`, len 1, returns 1 (**VERIFIED 23.5.0**) | serial ptr non-NULL, len 1, byte `00` | matches only a candidate serial content `00` | **Present zero serial in table B**; not a missing serial |
| **Zero serial from DER in `RegisterBlackCertByDER`** | n/a | `BN_bn2hex(0)` yields `"0"`; direct string routine rejects odd length, returns 0 (**INFERRED** from OpenSSL BN behavior; target DER path verified for 23.5.0) | none | no record | **Expected API reject**; runtime **NOT TESTED** |
| **Odd / truncated hex**, e.g. `"047"` | tag 6; length 3 ≤ 64; call API | odd length → frees buffer, returns 0 (**VERIFIED**) | none | no match from this entry | **Registration rejects entry; fail open for this entry**; caller continuation **UNKNOWN** |
| **Non-hex characters**, e.g. `"04ZZ"` | tag 6; length 4 ≤ 64; call API | invalid hex pair → frees buffer, returns 0 (**VERIFIED**) | none | no match from this entry | **Registration rejects entry**; caller continuation **UNKNOWN** |
| **Even truncated hex**, e.g. `"047E"` | tag 6; length 4 ≤ 64; call API | valid hex; 2 bytes `04 7E`; returns 1 (**VERIFIED**) | serial ptr non-NULL, len 2 | matches only length 2 serial `04 7E`; does **not** match full 16-byte serial `047E...` | **Normal present serial** (shorter); fail open for full serial certificate |
| **Oversized serial string** (≥65 chars) | tag 6; size−1 ≥ 0x40; skip; no API call (**VERIFIED**) | not called from JSON worker | none | no match from this entry | **Fail open** (entry skipped) |
| **Oversized direct API serial** | n/a | direct routine has no 64-char limit; allocates `len/2` bytes (**VERIFIED** from loop; allocation-failure path unverified) | record with full length | normal serial match | **Normal present serial** if allocation succeeds; failure semantics **UNKNOWN** |
| **Issuer NULL or empty** | JSON issuer non-string/null/empty skipped before serial processing; worker tests tag 6 + ptr + length (**VERIFIED** for tag/len) | direct API: `cbz x1`/`issuer[0]==0` → return 0 (**VERIFIED**) | none | no match | **Registration rejects** |

### 6.3 Missing serial vs serial whose value is zero

- Missing serial is the absence of a serial constraint: JSON missing property skips the entry, while JSON null/empty creates a record with **serial pointer NULL** and **length 0** (issuer-only). **VERIFIED (static)**.
- A zero-valued serial is a present serial: `"00"` (and the pair helper's `"0"`) stores a non-NULL pointer to one byte `0x00` with length 1. The matcher then requires candidate ASN.1 serial length 1 and byte `00`. It does not become an issuer-only record. **VERIFIED (23.5.0 static)**.
- Blocklist membership is never inferred from a similarly named field. Matching uses the JSON `issuer` string against the X.509 issuer CN/OU and the JSON `serial` against the X.509 serial number content. Issuer-only records are the only case where serial is not checked; the code path that skips serial comparison is the NULL serial pointer check. **VERIFIED**.

---

## 7. Negative-control expected-result matrix (pre-registered)

**Status of owner-device check: NOT TESTED.** No Nintendo Switch, owner test device, or emulator was available or used. The matrix below states the expected result from static analysis **before** any owner-device check. Machine-readable copy: `CERT_BLOCKLIST_support/negative_controls.tsv`. "Matching issuer" means a certificate whose issuer CN (or fallback OU) equals the control issuer string.

| ID | Control | Issuer input | Serial input | Expected systemWeb layer | Expected WebKit registration | Expected matcher / verification result | Status |
|---|---|---|---|---|---|---|---|
| NC-01 | Listed serial | `UTN-USERFirst-Hardware` | `047ECBE9FCA55F7BD09EAE36E10CAE1E` | pass to API | accept, 16 bytes MSB-first, return 1 | matches that exact serial + issuer → table-A hit → expected verify error 23, return 0 | NOT TESTED |
| NC-02 | Unlisted serial, same issuer | `UTN-USERFirst-Hardware` | `047ECBE9FCA55F7BD09EAE36E10CAE1F` | pass to API | accept, 16 bytes, return 1 | no match for NC-01 certificate → no blocklist rejection | NOT TESTED |
| NC-03 | Listed serial, different issuer | `CNNIC ROOT` | `047ECBE9FCA55F7BD09EAE36E10CAE1E` | pass to API | accept, return 1 | certificate with UTN issuer does not match because issuer differs | NOT TESTED |
| NC-04 | Missing serial property | `UTN-USERFirst-Hardware` | property absent | tag 0 skip | not called | no record; no blocklist rejection | NOT TESTED |
| NC-05 | JSON null serial | `UTN-USERFirst-Hardware` | `null` | tag 1; static NUL pointer; call API | accept as issuer-only, return 1 | any certificate with UTN issuer CN/OU matches → expected verify error 23, return 0 | NOT TESTED |
| NC-06 | Empty string serial | `UTN-USERFirst-Hardware` | `""` | tag 6; skip due to length underflow | not called | no record; no blocklist rejection | NOT TESTED |
| NC-07 | Single-character zero | `UTN-USERFirst-Hardware` | `"0"` | pass to API | odd length → return 0 | no record; error path | NOT TESTED |
| NC-08 | Two-character zero | `UTN-USERFirst-Hardware` | `"00"` | pass to API | accept, 1 byte `00`, return 1 | matches only a candidate with serial content exactly `00`; no match for NC-01 certificate | NOT TESTED |
| NC-09 | Odd/truncated hex | `UTN-USERFirst-Hardware` | `"047"` | pass to API | odd length → return 0 | no record; error path | NOT TESTED |
| NC-10 | Even truncated hex | `UTN-USERFirst-Hardware` | `"047E"` | pass to API | accept, 2 bytes `04 7E`, return 1 | matches only a candidate whose serial content is exactly `04 7E`; no match for NC-01 certificate | NOT TESTED |
| NC-11 | Direct API NULL serial | `UTN-USERFirst-Hardware` | `(char*)NULL` | n/a | accept as issuer-only, return 1 | any certificate with UTN issuer matches → expected verify error 23, return 0 | NOT TESTED |
| NC-12 | Oversized serial string | `UTN-USERFirst-Hardware` | 65 hex characters | skip | not called | no record; no blocklist rejection | NOT TESTED |
| NC-13 | Non-hex serial | `UTN-USERFirst-Hardware` | `"04ZZ"` | pass to API | hex validation fails → return 0 | no record; error path | NOT TESTED |
| NC-14 | Empty issuer | `""` | `null` | issuer skipped | direct API would return 0 | no record | NOT TESTED |

For owner-device testing (when available and authorized), each control should be loaded in a benign test setup with a certificate chain that matches the control issuer. Record the worker result, whether the API returned 0 or 1, and the verify callback result. Do not use destructive tests or untrusted targets.

---

## 8. Reachability verdict and missing evidence

### 8.1 Verdict on the null-serial path

**Reachable (static code path), runtime NOT TESTED.**

1. **Packaged data uses it:** 23.0.0 has 3 `"serial": null` entries; 23.5.0 and 23.6.0 have 11. **VERIFIED**.
2. **systemWeb worker accepts tag 1 and calls the API** with pointer to a static NUL byte, in 23.0.0 (`0x8d1084..0x8d10a0`), 23.5.0 (`0x7f6b54..0x7f6b6c`), and 23.6.0 (`0x7684ac..0x7684c8`). **VERIFIED (instructions)**; tag 1 = JSON null is **INFERRED** from parser behavior.
3. **WebKit registration accepts empty serial**: `RegisterBlackCert` direct string routine maps NULL or length-0 serial to serial ptr NULL, length 0, inserts the record, and returns 1. Verified in 23.0.0 (`0x193e020`), 23.5.0 (`0x193efb0`), 23.6.0 (`0x1940484`). **VERIFIED**.
4. **Matcher accepts issuer-only record as wildcard**: table-A helper `0x193ffe0` (called from callback at `0x1941384`; 23.6.0 helper `0x19414b4` called at `0x1942858`) skips serial comparison when `[record+8] == NULL`, matches on issuer, and returns 1. **VERIFIED (23.5.0, key bytes also checked for 23.6.0)**.
5. **Outcome on match**: non-GeoTrust table-A hit sets flag bit3 and the static path sets verify error 23 and returns 0. **VERIFIED (static 23.5.0 paths)**; actual TLS verification outcome depends on runtime state and is **NOT TESTED**.

### 8.2 Which layer rejects or accepts each case

- **JSON layer:**
  - missing `serial`: skips entry (no API call) → no record.
  - `serial: null`: accepts and forwards empty C string → API.
  - `serial: ""`: skips entry (length underflow) → no API call.
  - `serial` string length > 64: skips entry → no API call.
  - valid string 1..64 chars: forwards to API.
- **WebKit registration layer:**
  - accepts NULL/empty serial as issuer-only record, returns 1;
  - rejects NULL/empty issuer, odd-length serial, and non-hex serial, returns 0;
  - accepts even-length valid hex, stores big-endian bytes and 32-bit byte length.
  - the untrusted pair helper additionally accepts the one-character `"0"` as byte `0x00`, length 1.
- **Matcher layer:**
  - treats serial pointer NULL (length 0) as no serial constraint and matches by issuer only;
  - compares length and exact bytes when serial pointer is non-NULL;
  - checks issuer CN (NID 13) then fallback OU (NID 18), exact string comparison;
  - table-A hit path leads to rejection error 23; table-B hit path uses error 27 and has a GeoTrust/Apple IST exception that is only partly decoded.

### 8.3 Counter-evidence and corrections to prior claims

- **Old claim: "empty serial is rejected."** Contradicted by primary instructions in 23.0.0 `0x193df54..0x193df58`, 23.5.0 `0x193eee4..0x193efb0`, 23.6.0 `0x19403b8..0x19403bc` and the insertion/return paths. The branch for `strlen < 1` goes to the issuer-only record path, not to return 0. **VERIFIED**.
- **Old claim: "ABI mismatch / pointer passed as length."** This came from confusing the two-string thunk (`mov x2,x1; mov x1,x0`) with the `RegisterBlackCertByDER` thunk (`mov w2,w1`). The direct string thunk preserves both pointers in 23.0.0 (`0x1a972e8..0x1a972f4`), 23.5.0 (`0x1a99414..0x1a99420`), and 23.6.0 (`0x1a9a8e4..0x1a9a8f0`). **VERIFIED**.
- **Old claim: "callback entry is an interior address."** The callback entries `0x1940010` (23.0.0), `0x1940ffc` (23.5.0), and `0x19424d0` (23.6.0) are true function starts with prologue and integrity sequence. The interior appearance came from mixing ELF VMA-shifted addresses with NRO addresses. **VERIFIED**.
- **Correction to prior matcher model:** direct `RegisterBlackCert` inserts into the table at `context+0x48` (helper `0x4bd60c`), which the callback checks through helper `0x193ffe0`/`0x19414b4`, not with the inline `context+0x50` loop. The inline loop checks the table populated by the untrusted pair helper. This distinction is required to follow the null-serial record from the API to the matcher. **VERIFIED**.
- **Counter-evidence to a "trivially exploitable" reading:** the null-serial record causes rejection, not bypass. The callback match path returns 0 (reject) with error 23 in the ordinary path. This is over-blocking behavior, not a demonstrated crash, privilege escalation, or jailbreak. No such claim is made. **VERIFIED (static)**; runtime **NOT TESTED**.
- **Limits of static conclusions:** initial value of `[X509_STORE_CTX+0x120]`, interaction with OpenSSL preverify errors, the GeoTrust/Apple IST exception, and the generic callback tail are only partly decoded. Any final TLS decision must be checked at runtime. **PARTIAL/UNKNOWN**.

### 8.4 Missing prerequisites and open evidence

1. **No owner-device or emulator execution.** None of the negative controls in Section 7 were run. All runtime outcomes are **NOT TESTED**. Required for completion: an authorized, benign project-owned setup that loads the packaged JSON / crafted test JSON and observes worker return, API return, callback invocation, and TLS result.
2. **Import name binding not proven by index.** The dynstr contains the two mangled names, and the call sites/argument shapes match, but the exact GOT/relocation symbol-index mapping was not resolved. Stub-to-symbol identity is **INFERRED**.
3. **Tag numbering not proven from parser source.** Tag 1 is inferred to be JSON null because the worker branches to the static NUL pointer exactly on tag 1, while tag 0 and tag 6 match missing/string behavior. Parser source or a runtime dump would close this gap.
4. **Second systemWeb loop data source and import.** Stub `0x8fe0e0` (23.5.0) / `0x8fd3f0` (23.6.0) receives pointer + integer from a second list; its resource source and exact symbol are **UNKNOWN**.
5. **Incomplete per-version coverage.** 23.5.0 was disassembled most completely. 23.0.0 and 23.6.0 have verified thunks/routines/worker branches, but their DER parser bodies, full callback tail, and destructor bodies were only partly re-verified. 23.0.0 `RegisterUntrustedCertByDER` was not found in the symbol table.
6. **Authenticity and console attribution.** No Nintendo signature verification and no physical-console provenance check were done. Both are **UNKNOWN**.
7. **Non-ASCII issuer comparison.** The string objects use 16-bit units and the comparisons were decoded only for the ASCII path. Behavior for `TÜRKTRUST ...` is **NOT TESTED/UNKNOWN**.
8. **Allocation-failure and error-callbacks.** The alloc-failure handler (`0x1a9cd90`/`0x1a9e260`) and the systemWeb diagnostic path after a 0 return were not fully decoded.

### 8.5 Evidence still needed to close open items

- Owner-device or emulator run of NC-01 through NC-14 with logs/screenshots and certificate chain setup on a project-owned console.
- Full symbol/import resolution for systemWeb dynsym/GOT (or runtime resolver log) to prove stub names.
- Parser source or runtime trace for JSON tag values and second-loop list source.
- Full disassembly of 23.0.0/23.6.0 DER bodies, callback tails, and destructor cleanup.
- Signature/material provenance check if Nintendo authenticity attribution is required.

---

## 9. Self-review checklist

Re-read against the task prompt and the five-point global self-review.

| # | Requirement / check | Result | Evidence |
|---|---|---|---|
| 1 | Named output file `CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md` created in workspace root | **DONE** | This file, `C:\Users\ryad_\Documents\FreeBuff\CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md` |
| 2 | Exact inputs reconstructed (`issuer`, `serial`, types, order) | **DONE** | Section 4; thunk bytes checked by `verify_evidence.py`; ABI table `abi_addresses.tsv` |
| 3 | Issuer and serial encoding, serial length and byte order | **DONE** | Section 4.2/4.4; 23.5.0 `0x193ef28..0x193ef8c` hex-pair loop and `strtol`; 16-bit issuer object fields documented |
| 4 | Buffer ownership | **DONE (23.5.0 verified; 23.0/23.6 same helpers partially verified)** | Section 4.4; DeleteAll `0x193c8d0` frees serial/object/record; `0x199b918` copy |
| 5 | Return values | **DONE** | Section 4.1/4.2; 1 on insert, 0 on reject/null context; bit0 checks in caller |
| 6 | Every caller | **PARTIAL** | Section 5.1/5.2: systemWeb 23.0/23.5/23.6, 23.5.0 internal scan, export thunks; other firmware modules/core_0 and exact import-index binding remain UNKNOWN |
| 7 | Null/zero/empty/truncated serial representation and fail-open/fail-closed/UNKNOWN per case | **DONE (static; runtime NOT TESTED)** | Section 6.2 table and 7 matrix |
| 8 | Separate missing serial from zero-valued serial; no inference from similarly named field | **DONE** | Section 6.2/6.3; NULL pointer/len 0 vs bytes `00` len 1 |
| 9 | Benign negative controls for listed, unlisted and each null-like representation, expected result stated before owner-device check | **DONE (pre-registered; NOT TESTED)** | Section 7 and `negative_controls.tsv` (NC-01..NC-14) |
| 10 | Verdict on null-serial reachability, accepting/rejecting layer, missing evidence | **DONE** | Section 8; verdict: statically reachable, accepted by JSON tag-1 path and WebKit routine, treated as wildcard by matcher; runtime NOT TESTED |
| 11 | Artifact filename, firmware/build label, bytes, SHA-256; four identity levels | **DONE** | Section 2; `evidence_artifacts.tsv`; hashes recomputed by `verify_evidence.py` |
| 12 | Address convention declared for every address; no mixing | **DONE** | Section 3; `abi_addresses.tsv` records convention per address |
| 13 | Cite path/address/hash/instruction/test for material claims | **DONE** | Inline citations throughout; `verify_evidence.log` PASS lines |
| 14 | Labels VERIFIED / INFERRED / NOT TESTED / UNKNOWN with counter-evidence | **DONE** | Labels throughout; Section 8.3 counter-evidence and 8.4 missing evidence |
| 15 | No unjustified vulnerability/crash/jailbreak/privilege-escalation claim | **DONE** | Explicitly restrained in Section 8.3; only static reachability and over-block behavior claimed |
| 16 | Plain-language summary | **DONE** | Section 1 |
| 17 | Verify addresses, hashes, counts, instructions against binaries; be honest if not analyzed | **DONE (with listed partials)** | `verify_evidence.py` 35/35 checks pass; all hashes recomputed; items not fully analyzed are marked PARTIAL/UNKNOWN in Sections 4.3/4.5/5.1/8.4 |
| 18 | Fix anything wrong or missing; list unfixable items openly | **DONE** | Corrections recorded in Section 8.3; missing items in 8.4/8.5 |
| 19 | Self-review section at end of main report | **DONE** | This section |

**Overall self-review result:** The main report satisfies the requested static reconstruction and negative-control pre-registration. Runtime behavior remains **NOT TESTED** due to absence of an authorized owner-device/emulator setup. Partial items are the DER bodies/tails for 23.0.0 and 23.6.0, exact import symbol-index binding, the second systemWeb loop source, and non-ASCII issuer comparison. These are listed openly and are not hidden. No claim of vulnerability, crash, exploit primitive, privilege escalation, or jailbreak is made.

---

## 10. Supporting files

All generated in `C:\Users\ryad_\Documents\FreeBuff\CERT_BLOCKLIST_support\`:

- `verify_evidence.py` — reproducible hash/stats/opcode check script.
- `verify_evidence.log` — actual run output (all checks PASS, exit 0).
- `evidence_artifacts.tsv` — artifact filename/source, bytes, SHA-256, path.
- `json_stats.tsv` — JSON counts, length histogram, null-serial issuers, hashes.
- `abi_addresses.tsv` — per-version function/site addresses with address convention and evidence note.
- `negative_controls.tsv` — pre-registered negative-control matrix (owner-device status NOT TESTED).
- Disassembly dumps used: `dis_230_string.txt`, `dis_235_string.txt`, `dis_236_string.txt`, `dis_235_bvder.txt`, `dis_235_funcf4d4.txt`, `dis_235_zonef4.txt`, `dis_235_matcher2.txt`, `dis_235_matcher_tail.txt`, `dis_230_matcher2.txt`, `dis_235_helper_ffe0.txt`, `dis_235_insert.txt`, `dis_235_deleteall.txt`, `dis_235_sslsetup.txt`, `dis_230_sslsetup.txt`, plus `webkit_wkc_23.6.0.nro`, `oss_wkc_23.6.0.nro`, `peer_wkc_23.6.0.nro`, `systemWeb_23.6.0_uncompressed.nso` and helper scripts `dump.py`, `symlib.py`, `pltfix.py`, `nso_decompress.py`.

Prior reports read for context (not used as primary evidence): `TLS_CRL_ENFORCEMENT_AUDIT.md`, `.pz_tmp/mariko/reports/2026-12-09-team/inputs/certblocklist-resource-loading-evidence.md`, `.pz_tmp/mariko/reports/2026-12-09-team/inputs/D3_CertBlocklist_TLS_Assessment.md`, `Collected/08_Current_Codex_Research_Artifacts/outputs/FINAL_CERTBLOCKLIST_REPORT.md`, `FINAL_CERTBLOCKLIST_FINDINGS.json`, `FINAL_CERTBLOCKLIST_STATUS.md`, `C4_CERTBLOCKLIST_REGISTRATION_CALLBACK_REPORT.md`, `task 2.md`, `task 3.md`, and `Collected/04_Reference_Documents/From_Documents/Final CertBlocklist Investigation.md`.
