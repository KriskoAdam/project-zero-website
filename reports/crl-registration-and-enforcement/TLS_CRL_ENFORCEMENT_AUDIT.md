# AI TASK 9.0 — TLS/CRL REGISTRATION, PARSING AND ENFORCEMENT

**Project:** PROJECT ZERO — static security research, Nintendo Switch (Mariko / Horizon OS)
**Date:** 2026-12-28
**Analyst environment:** Windows 11; Python 3.13.15; Capstone 5.0.7 (AArch64). No target binary was executed. No console was contacted. `prod.keys` was not used.
**Required verdict:** **`REGISTRATION_ONLY`** (secondary reachability finding: `NO_RETAIL_CALLER_FOUND`)

---

## Plain-language summary

The firmware implements a CRL (Certificate Revocation List) registration API. The API checks basic guards, copies the caller's data, and keeps it in a list owned by a second module (`peer_wkc`). Callers can ask to remove one entry or to delete all entries. This part is verified in the binary.

The examined code does **not** show that these stored bytes are ever parsed as a CRL, added to an X.509 certificate store, or used to make a verification decision. The only observed `X509_VERIFY_PARAM_set_flags` call builds its flags from bits 24 and above. It cannot set bit 2 (`CRL_CHECK`, 0x4) or bit 3 (`CRL_CHECK_ALL`, 0x8). No retail `openWeb`/`systemWeb` program imports or calls the registration API. No runtime behavior was tested.

Therefore the static evidence proves **registration and list storage only**. It does not prove certificate revocation enforcement. Three named input reports were absent; the branches that depend on them are marked **UNKNOWN** below.

---

## 1. Inputs, presence check, and provenance

### 1.1 Required inputs

| Required input (as named in prompt) | Found? | Location actually used | Bytes | SHA-256 |
|---|---|---|---|---|
| `reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md` | **ABSENT** | not present anywhere under `C:\Users\ryad_\Documents` or `C:\Users\ryad_\.gemini` | — | — |
| `reports/proxy-tls-stale-state/PROXY_TLS_STALE_STATE.md` | **ABSENT** | not present | — | — |
| `reports/proxy-preference-caller-hunt/PROXY_PREFERENCE_CALLER_HUNT.md` | Found, **different path** | `C:\Users\ryad_\.gemini\antigravity\brain\bdd6994f-4bb9-46bd-b32b-654f793a577f\scratch\inputs\PROXY_PREFERENCE_CALLER_HUNT.md` | 27,608 | `15f862fd89e68418a0dacfb1ca4719701eeb72f757799e4954ba07dc4daed00f` |
| `reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md` | **ABSENT** | not present | — | — |
| `FINAL_RESEARCH_REPORT.md` — sections on CRL registration and trust-store enforcement | Found (two content versions) | A: `...\FreeBuff\.pz_tmp\mariko\FINAL_RESEARCH_REPORT.md`<br>B: `...\Switch firmware 23.6.0\switch\switch\Collected\07_ProjectZero_Git_Repository\FINAL_RESEARCH_REPORT.md` (byte-identical copy in `...\Collected\Project_Zero_X1_B5_CRL_Packet\Research\FINAL_RESEARCH_REPORT.md`) | A: 26,929<br>B: 25,971 | A: `e66f70b3b46bb73b0e67aff15db49f424eee83a8601b740a6fdbc880dde70a82`<br>B: `727fd91b9c425d929062bf3413122e953301070dc2990a833d40f2e65aa53e2f` |

**Absent-input handling (per task rule):**

- `PROXY_TLS_LIFECYCLE_ANALYSIS.md` and `PROXY_TLS_STALE_STATE.md`: branch stopped → **UNKNOWN**. No substitute file was used as an authority. The `PROXY_PREFERENCE_CALLER_HUNT.md` report itself records these two files as absent locally (§3, §8 of that file), which is consistent with this check.
- `CERT_BLOCKLIST_MATCHING_ANALYSIS.md`: branch stopped → **UNKNOWN**. It concerns the certificate blocklist, not CRL bytes; it is not needed for the CRL storage trace below.
- `FINAL_RESEARCH_REPORT.md`: difference between A and B is only a 2026-12-27 correction note at the top (certificate-blocklist callback `+0x80` false alarm), a "Superseded" marker on two paragraphs, and line endings. Section **§3.5 (CRL registration, trust store, and enforcement)** is textually identical in A and B. Evidence below cites the §3.5 lines and re-verifies each claim against the binaries.
- `PROXY_PREFERENCE_CALLER_HUNT.md`: used only for its verified proxy-preference findings (separate from the CRL path) and for its negative-search scope/method note. Its own correction note (2026-12-27) is noted.

### 1.2 Input file hashes of analysis scripts produced here

| File | Bytes | SHA-256 |
|---|---:|---|
| `tools/tls_crl_audit.py` | 11,405 | `9f240d902b801c3c0aedae8f5ce4bf362496f133a974eda4831de19988df9b07` |
| `tools/tls_crl_callsites.py` | 4,758 | `ef4f0434eadde62b4af98102ce0ae56f522cee3cd0e1123d92618dc9f37e0a96` |

(Sizes from `stat`; hashes from `sha256sum`.)

---

## 2. Artifact inventory (unpacked BrowserDll corpus)

All files below are under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch\`. Relative base for NROs: `analysis/nro_unpacked/<HOS>/nro/netfront/<core>/Default/<subdir>/`. Sizes and SHA-256 were computed here with Python/`sha256sum` (not copied from a manifest). The corpus manifest `analysis/manifests/nro_unpacked_manifest.tsv` agrees with these values.

### 2.1 BrowserDll NetFront NROs (20 files, 23.0.0 and 23.5.0)

| Label | core | Module | Bytes | SHA-256 |
|---|---|---|---:|---|
| 23.0.0 | core_0 | webkit_wkc.nro | 19,288,064 | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` |
| 23.0.0 | core_0 | peer_wkc.nro | 1,064,960 | `8c3375f2dd8507ed861878f44f87c59f67de04a465ce3ca1f471ce70ba7c8b92` |
| 23.0.0 | core_0 | oss_wkc.nro | 4,337,664 | `1330924ae27d14cd681f558f55af23ccfecc635bb54fd1944374a14e1709fbe7` |
| 23.0.0 | core_0 | cairo_wkc.nro | 483,328 | `f4d6828ab07a30cfa0919c897fc74f9f16fe9a278faa1723ef442b2f2e492073` |
| 23.0.0 | core_0 | libfont.nro | 294,912 | `fe46717bfd8660df1a2a472df07434e59d9d121e8b176be8531dfb55414dfd34` |
| 23.0.0 | core_3 | webkit_wkc.nro | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| 23.0.0 | core_3 | peer_wkc.nro | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` |
| 23.0.0 | core_3 | oss_wkc.nro | 8,572,928 | `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` |
| 23.0.0 | core_3 | cairo_wkc.nro | 479,232 | `51b3bce5e852fdc482fcd67602418087f3ce08dd5a8f87023650fcf46f464eb7` |
| 23.0.0 | core_3 | libfont.nro | 323,584 | `44a7880b05a4235ebc67f22b1ad67a11c57cc84a16ac766decc2e2054f564b17` |
| 23.5.0 | core_0 | webkit_wkc.nro | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |
| 23.5.0 | core_0 | peer_wkc.nro | 1,064,960 | `a1d7365f928f89a4aa90daa5ec661803885aa0fbd91bba93f981b4bd1a346938` |
| 23.5.0 | core_0 | oss_wkc.nro | 4,337,664 | `3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b` |
| 23.5.0 | core_0 | cairo_wkc.nro | 483,328 | `a7d1ae7c09ef7ce3da5f609f7bbe2c0d403417ffca733fb3dfc7b4db100f1596` |
| 23.5.0 | core_0 | libfont.nro | 294,912 | `79f802bca662f48cb0b9bca08b54a3c8dfc436eba2680df536db189890253bf8` |
| 23.5.0 | core_3 | webkit_wkc.nro | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| 23.5.0 | core_3 | peer_wkc.nro | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` |
| 23.5.0 | core_3 | oss_wkc.nro | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| 23.5.0 | core_3 | cairo_wkc.nro | 479,232 | `d453d0ed9df2a321073652b4b076c851b967e092743af8ce8e79763ca056f78f` |
| 23.5.0 | core_3 | libfont.nro | 323,584 | `9485b213a121f789e36d6b1102273ad20c73f71ed921ca94f990eff280117cda` |

### 2.2 Web-applet images (4 files, `analysis/certificate_analysis/applet_binaries/<HOS>/<applet>/decompressed/main.nso`)

| Label | Applet | Bytes | SHA-256 |
|---|---|---:|---|
| 23.0.0 | openWeb | 12,320,772 | `d2c2592e5cfd366d2ba110e87b74424701a396e853d582fd4e93702715c036d2` |
| 23.0.0 | systemWeb | 12,345,344 | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.5.0 | openWeb | 12,341,252 | `8cf6111339f07b6d86df8c51cb1da999e8fc854e8c40b8bde42847485a310b38` |
| 23.5.0 | systemWeb | 12,369,928 | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |

### 2.3 Provenance and identity limits

- **Archive identity:** NOT independently re-verified here. Files were hashed after unpacking. `FINAL_RESEARCH_REPORT.md` §2 states the supplied archives passed ZIP CRC/SHA-256 checks and matched member hashes; that statement is accepted only as report context.
- **Internal build consistency:** Report §2/§3.1 states build metadata: revision 55481, NetFront 0.31.2 / 3.31.11 (23.0.0) and revision 56238, NetFront 0.31.5 / 3.31.18 (23.5.0). Not re-verified here.
- **Nintendo authenticity:** NOT verified. No signature/chain to a signed NCA/CNMT was checked here.
- **Physical-console attribution:** NOT attested. No console was used.
- **23.6.0 artifacts:** present as `.lz4` files under `BrowserDll/BrowserDll_23.6.0/nro/...` (10 files) but **not unpacked or analyzed** in this task because no named input covers 23.6.0. All 23.6.0 statements are **UNKNOWN**.
- **Input report `FINAL_RESEARCH_REPORT.md` scope:** 23.0.0/23.5.0 artifacts (plus bounded 23.0.1 openWeb note). This audit uses that same scope.

---

## 3. Address conventions used in this report

- **NRO VA:** virtual address in the unpacked `.nro` file. For this corpus, NRO VA equals the file offset (verified: NRO header at file offset 0, `MOD0` offset field at header +0x4 points to `text_size + 0x64`; code bytes start at offset 0x80; every cited instruction was decoded from the file at the same numeric offset). All addresses in this report are **NRO VA** unless marked otherwise.
- **ELF VMA:** the convention used in `FINAL_RESEARCH_REPORT.md` (`llvm-objdump` on a synthetic ELF wrapper). Conversion confirmed on the cited CRL flag site: **NRO VA = ELF VMA + 0x80**. Example: report ELF `0x193c0c4–0x193c0e0` = NRO VA `0x193c144–0x193c160`; the `BL X509_VERIFY_PARAM_set_flags` is at NRO `0x193c160`, ELF `0x193c0e0`. All report addresses below are shown in NRO VA and converted where cited.
- **NSO / applet images:** only **file-offset** byte scans were done (no NSO VA claims). Raw byte-search location in `main.nso` is given as a file offset, not as a VA.
- **GOT/PLT:** relocation offsets (`r_offset`) and PLT stub addresses are NRO VA / ELF virtual addresses as labeled in `DT_RELA`/`DT_JMPREL`.

---

## 4. Task 1 — Register, unregister, delete-all: API trace, storage ownership, validation

### 4.1 WebKit exported wrappers (core_3; 23.0.0 and 23.5.0)

Dynamic symbols (from `DT_SYMTAB`/`DT_STRTAB`):

| Symbol (mangled) | 23.0.0 NRO VA (size) | 23.5.0 NRO VA (size) |
|---|---|---|
| `_ZN3WKC23WKCWebKitSSLRegisterCRLEPKci` | `0x1a971cc` (0x1c) | `0x1a992f8` (0x1c) |
| `_ZN3WKC25WKCWebKitSSLUnregisterCRLEPv` | `0x1a971ec` (0x1c) | `0x1a99318` (0x1c) |
| `_ZN3WKC24WKCWebKitSSLCRLDeleteAllEv` | `0x1a9720c` (0x18) | `0x1a99338` (0x18) |

`WKCWebKitSSLRegisterCRL(const char*, int)` — VERIFIED disassembly, 23.5.0 (`0x1a992f8`):

```
01a992f8  adrp x8, #0x2136000
01a992fc  add  x8, x8, #0xd00
01a99300  ldr  x8, [x8]           ; load global object pointer (0x2136d00)
01a99304  cbz  x8, #0x1a9930c
01a99308  b    #0x1a9f860          ; PLT stub
01a9930c  mov  x0, xzr
01a99310  ret
```

23.0.0 (`0x1a971cc`) is the same structure with global slot `0x2133e90` and branch target PLT stub `0x1a9d570`.

PLT/`DT_JMPREL` resolution (VERIFIED):

| Build | Import (UND dynsym) | GOT slot | PLT stub | Wrapper → stub |
|---|---|---|---|---|
| 23.0.0 | `wkcSSLRegisterCRLPeer` | `0x20f4cb0` (JMPREL, type 1026) | `0x1a9d570` | `B` at `0x1a971dc` |
| 23.0.0 | `wkcSSLUnregisterCRLPeer` | `0x20f4cb8` | `0x1a9d580` | `B` at `0x1a971fc` |
| 23.0.0 | `wkcSSLCRLDeleteAllPeer` | `0x20f4cc0` | `0x1a9d590` | `B` at `0x1a9721c` |
| 23.5.0 | `wkcSSLRegisterCRLPeer` | `0x20f7cb8` | `0x1a9f860` | `B` at `0x1a99308` |
| 23.5.0 | `wkcSSLUnregisterCRLPeer` | `0x20f7cc0` | `0x1a9f870` | `B` at `0x1a99328` |
| 23.5.0 | `wkcSSLCRLDeleteAllPeer` | `0x20f7cc8` | `0x1a9f880` | `B` at `0x1a99348` |

So the wrapper only gates on a global object pointer being non-null and tail-calls the peer export with the original arguments. It does not copy, store or validate the buffer itself. (The global `0x2136d00` is the `WKCPrefs*` slot identified in `PROXY_PREFERENCE_CALLER_HUNT.md` §4.0; 23.0.0 uses `0x2133e90`.) **VERIFIED** for the branch/stub chain; object identity of `0x2133e90` is **INFERRED** by analogy.

**core_0 is different (VERIFIED):** the core_0 `webkit_wkc.nro` wrappers are fixed no-ops:

- 23.0.0 `0xe2beb0`: `mov x0,xzr; ret`; `0xe2bec0`: `mov w0,#-1; ret`; `0xe2bed0`: `ret`.
- 23.5.0 `0xe2c7f0`: `mov x0,xzr; ret`; `0xe2c800`: `mov w0,#-1; ret`; `0xe2c810`: `ret`.
- No core_0 webkit imports `wkcSSLRegisterCRLPeer` (raw dynsym scan: name absent from core_0 `webkit_wkc.nro`). The peer core_0 exports exist (`0x11c30`, `0x11c90`, `0x11d10`) but are not imported by core_0 webkit.

### 4.2 `peer_wkc` exports (storage implementation)

| Export | 23.0.0 core_3 | 23.5.0 core_3 | 23.0.0 core_0 | 23.5.0 core_0 |
|---|---:|---:|---:|---:|
| `wkcSSLRegisterCRLPeer` | `0xd594` (0x54) | `0xd594` (0x54) | `0x11c30` (0x54) | `0x11c30` (0x54) |
| `wkcSSLUnregisterCRLPeer` | `0xd5ec` (0xc0) | `0xd5ec` (0xc0) | `0x11c90` (0x7c) | `0x11c90` (0x7c) |
| `wkcSSLCRLDeleteAllPeer` | `0xd6b0` (0xb0) | `0xd6b0` (0xb0) | `0x11d10` (0x6c) | `0x11d10` (0x6c) |
| `wkcOsslCRLIsRegistPeer` | `0xde60` (0x28) | `0xde60` (0x28) | `0x12260` (0x28) | `0x12260` (0x28) |

#### Register (NRO VA `0xd594`, core_3; identical logic both versions) — VERIFIED

23.5.0 disassembly (`0x109648` = registry global; 23.0.0 uses `0x141648`):

```
0000d594  adrp  x8, #0x109000
0000d598  mov   w9, #0xff79
0000d59c  movk  w9, #0x2571, lsl #16
0000d5a0  ldr   w8, [x8, #0x648]     ; registry guard word (expect 0x2571ff79)
0000d5a4  cmp   w8, w9
0000d5a8  ccmp  x0, #0, #4, eq        ; also require buffer pointer != NULL
0000d5ac  b.ne  #0xd5b8               ; continue only if guard OK and ptr != NULL
0000d5b0  mov   x0, xzr
0000d5b4  ret                         ; reject: return NULL
0000d5b8  mov   w5, w1                ; x5 = caller length
0000d5bc  cmp   w1, #0x2e
0000d5c0  b.lt  #0xd5b0               ; reject: length < 46 (0x2e)
0000d5c4  mov   x4, x0                ; x4 = caller buffer
0000d5c8  adr   x0, #0x109648          ; x0 = &registry
0000d5d0  adrp  x1, ...; add x1,...    ; rodata string argument
0000d5d8  adrp  x2, ...; add x2,...    ; rodata string argument
0000d5e0  mov   w3, #0x16
0000d5e4  b     #0xd240               ; shared registration helper
```

- **Input validation (VERIFIED):** rejects null buffer, uninitialized/incorrect registry guard word (`!= 0x2571ff79`), and length `< 0x2e` (46). It does **not** inspect the bytes' content (no DER tag check, no ASN.1 parsing in this function).
- **Shared helper `0xd240` (VERIFIED instructions):** allocates `len+1` (`add w0,w5,#1`, `bl` allocator at `0x10e0`/fallback `0x1bf90`), copies the caller buffer (`bl 0x1c5c0` = memcpy-like at `0xd2c0`), NUL-terminates (`0xd2cc`), then derives a keyed/duplicated entry, allocates a node, copies data into `node+0x28` (`memcpy` at `0xd380`), writes `0x0d` and `0x0a` then NUL at `0xd384–0xd3a0`, stores buffer pointer at `[node+8]`, length at `[node+0x10]`, deduplicates against existing nodes (length compare at `0xd32c–0xd334`, memcmp at `0xd344/0xd348`), and links the node into the registry list (`0xd3ac–0xd3bc`). It returns the node pointer in `x0` (`0xd3e0`). The exact key construction from the two rodata strings and the input is not fully decoded.
- **Storage ownership (VERIFIED):** the registry is a static global inside `peer_wkc` (core_3: `0x141648` in 23.0.0, `0x109648` in 23.5.0; core_0 23.5.0: `0x164e60`). List nodes and their byte buffers are heap allocations made by `peer_wkc`. WebKit stores no copy. The returned pointer (`x23`) is the handle a caller would pass to unregister. **INFERRED (strong, from return value + unregister comparison).**

#### Unregister (`0xd5ec`, core_3) — VERIFIED

- Checks the same guard (`ldr w9,[...]; cmp w9,#0x2571ff79; b.ne 0xd670` → returns `-1` if not initialized).
- Walks the list from `[registry+0x20]` (`0xd638–0xd640`) until the head sentinel. If a node equals the argument (`cmp x0,x8` at `0xd644`): unlinks it (`0xd64c–0xd658`: updates `+0x20` and `+0x18` links), then calls the module free dispatch (`0xd65c–0xd668`: callback slot `0x129590` in 23.0.0 / `0xf1590` in 23.5.0; if null → fallback `0x1bfa0` / `0x19570`), returns `0` (`0xd684`). If not found returns `-1` (`0xd678`).
- Core_0 version (`0x11c90`) has the same guard, list walk, unlink and free (`bl 0x241a0`), returns `0`/`-1`.

#### Delete-all (`0xd6b0`, core_3) — VERIFIED

- Checks guard (`b.ne 0xd75c` → return if not initialized).
- Empty check: `ldr x8,[registry+0x18]; cmp x8, &registry; b.eq 0xd75c` → return.
- Sets `[x8+0x20] = 0` (`0xd704`), then walks from `[registry+0x20]` via each node's `+0x20` next pointer (`0xd70c–0xd734`), freeing each node with the same free dispatch. Core_0 version (`0x11d10`) has the same structure.

**Storage conclusion (VERIFIED):** the register/unregister/delete-all APIs operate on a `peer_wkc`-owned list of heap nodes. Validation is limited to guard state, non-null pointer and a minimum length of 46 bytes. No parsing of the stored bytes occurs in these functions. This confirms `FINAL_RESEARCH_REPORT.md` §3.5 bullet 1 and adds the core_0 no-op distinction.

---

## 5. Task 2 — Search for CRL decode, X509_STORE insertion, verification-flag mutation

### 5.1 WebKit dynamic imports (core_3, both versions) — VERIFIED

Negative search over the full `DT_SYMTAB` of `webkit_wkc.nro` (23.0.0 and 23.5.0, core_3; also checked core_0 by name): **no** import or symbol for any of:

- `d2i_X509_CRL`, `PEM_read_bio_X509_CRL`, `X509_CRL_*`, `X509_STORE_add_crl`, `X509_STORE_CTX_set0_crls`, `X509_STORE_CTX_set_crl`, `X509_CRL_verify`, `PEM_X509_INFO_read_bio` (this one **is** imported; it returns `X509_INFO` items, but see below), `X509_VERIFY_PARAM_set1_flags`, `X509_VERIFY_PARAM_clear_flags`, `X509_VERIFY_PARAM_inherit`.

CRL-related imports that **are** present (and their only call sites):

| Import | 23.0.0 GOT → only call site(s) | 23.5.0 GOT → only call site(s) |
|---|---|---|
| `wkcOsslCRLIsRegistPeer` | GOT `0x20f47a0` → `0x19147f0`, `0x193bdbc` | GOT `0x20f77b0` → `0x1915b10`, `0x193cd4c` |
| `wkcSSLRegisterCRLPeer` | GOT `0x20f4cb0` → wrapper `0x1a971dc` only | GOT `0x20f7cb8` → wrapper `0x1a99308` only |
| `wkcSSLUnregisterCRLPeer` | GOT `0x20f4cb8` → wrapper `0x1a971fc` only | GOT `0x20f7cc0` → wrapper `0x1a99328` only |
| `wkcSSLCRLDeleteAllPeer` | GOT `0x20f4cc0` → wrapper `0x1a9721c` only | GOT `0x20f7cc8` → wrapper `0x1a99348` only |

(For the 23.0.0 first entry, earlier scanner output with a symbol-index off-by-one showed `0x19147d0`/`0x193c1bc`; corrected values are `0x19147f0` and `0x193bdbc`. The 23.5.0 values `0x1915b10`/`0x193cd4c` match the report's ELF conversion: `0x193cd4c − 0x80 = 0x193cccc`, the address cited in §3.5 bullet 5.)

### 5.2 CRL decode / store insertion — VERIFIED partial + UNKNOWN internal scope

- **`oss_wkc` (the OpenSSL-linked module) dynsym** (23.0.0 and 23.5.0 core_3) exports: `PEM_read_bio_X509_CRL`, `X509_CRL_free`, `X509_STORE_add_cert`, `X509_VERIFY_PARAM_set_flags`, `PEM_read_bio_X509`, `d2i_X509`. It does **not** export `X509_STORE_add_crl`, `d2i_X509_CRL`, `X509_CRL_verify`, or `X509_STORE_CTX_set0_crls` by exact dynsym name. Raw strings do contain `"X509_STORE_add_crl"` (23.0.0 file offset `0x647a0d`; 23.5.0 `0x658d77`) and `"X509_CRL"`/`"PEM_read_bio_X509_CRL"`/`"X509_CRL_free"`. So CRL-handling code is linked in some form in `oss_wkc`. Whether it is reachable **inside** `oss_wkc` could not be resolved from dynsym/strings alone (local/static symbols are stripped/not in dynsym): **UNKNOWN**.
- **Trust-store setup in WebKit (VERIFIED instructions):** the same function that sets verify flags (entry 23.0.0 NRO `0x193c0a0`; 23.5.0 NRO `0x193d030`) does:
  - Add certificates: `X509_STORE_add_cert` at `0x193c198` (23.0.0) / `0x193d128` (23.5.0), in a loop over a stack/array (`ldp w9,w8,[x22+0x28]` … count at `[x22+0x2c]`).
  - If that stack is empty, call `wkcOsslCertfIsRegistPeer` (`bl 0x1a9cb40` at `0x193c1bc`; `bl 0x1a9ee40` at `0x193d14c`), and only if true load `"|openssl_peer/cacerts.pem"` (`0x1b3417e` / `0x1b360f4f`), parse via `PEM_X509_INFO_read_bio` (`0x193c1ec` / `0x193d17c`), iterate items, load the **first** pointer of each `X509_INFO` (`ldr x0,[x0]` at `0x193c220` / `0x193d1b0`, i.e. the `x509` field), duplicate with `X509_dup`, and push into the cert stack.
  - No `X509_CRL` field (`X509_INFO->crl`) access, no `X509_STORE_add_crl` call, no CRL store insertion appears in this function or anywhere in the WebKit import scan. **VERIFIED absence** within webkit core_3 23.0/23.5 dynamic imports and observed call sites; internal `oss_wkc` behavior remains **UNKNOWN**.

### 5.3 Verification-flag mutation (`X509_VERIFY_PARAM_set_flags`) — VERIFIED

Only **one** call site exists in each core_3 webkit image (scan of all `BL`/`B` to the PLT stub, plus dynsym check that no other `X509_VERIFY_PARAM_*` setter is imported):

- 23.0.0: PLT stub `0x1a9d700`, `BL` at NRO VA **`0x193c160`** (ELF `0x193c0e0`).
- 23.5.0: PLT stub `0x1a9fa10`, `BL` at NRO VA **`0x193d0f0`** (ELF `0x193d070`).

23.0.0 disassembly (`x22` = object obtained from `ldr x22,[x2,#0x10]` at `0x193c0b8`; `x20` = arg1):

```
0193c144  ldrb  w8, [x22, #0x4b5]
0193c148  mov   x0, x20
0193c14c  lsl   x8, x8, #0x18        ; byte[0x4b5] << 24  -> bit 24+
0193c150  ldrb  w9, [x22, #0x4b6]
0193c154  orr   x21, x8, x9, lsl #25 ; byte[0x4b6] << 25
0193c158  bl    #0x1a9d710           ; X509_VERIFY_PARAM_get0? (getter of verify param ptr)
0193c15c  mov   x1, x21              ; flags argument
0193c160  bl    #0x1a9d700           ; X509_VERIFY_PARAM_set_flags(param, flags)
```

23.5.0 disassembly at `0x193d0d4–0x193d0f0` is the same sequence (`ldrb w8,[x22,#0x4b5]; lsl x8,x8,#0x18; ldrb w9,[x22,#0x4b6]; orr x21,x8,x9,lsl #25; ... bl 0x1a9fa10`).

Therefore the explicit flags value passed at this site can only set bits **24 through 32** (bits 24..31 from byte `0x4b5`, bits 25..32 from byte `0x4b6`). It can never set bits 0..23. No other mutation of these flags was found in the examined WebKit images.

---

## 6. Task 3 — Retail `systemWeb`/`openWeb` caller reachability

### 6.1 Public API availability — VERIFIED

`WKCWebKitSSLRegisterCRL`, `WKCWebKitSSLUnregisterCRL`, `WKCWebKitSSLCRLDeleteAll` are **exported** (`shndx != 0`) by `webkit_wkc.nro`:
- core_3: 23.0.0 and 23.5.0 (addresses in §4.1), reachable to `peer_wkc` exports through `DT_JMPREL`.
- core_0: 23.0.0 and 23.5.0 only as trivial no-op stubs (§4.1); no peer import.

So the symbols are part of the exported API surface of the WebKit module (in core_3, functionally wired; in core_0, inert).

### 6.2 Actual caller reachability in examined artifacts — VERIFIED negative (bounded scope)

- **Inside `webkit_wkc` core_3:** scanning all `BL`/`B` instructions in the text for targets equal to each wrapper VA gives **0 internal callers** for all three wrappers in both versions. The only 8-byte references to wrapper VAs are their own `DT_SYMTAB` `st_value` entries:
  - 23.0.0: `0x1ad7d78` = `symtab + idx(3534)*24 + 8` (Register); `0x1acefa0` = idx 2021 (Unregister); `0x1ad6b48` = idx 3340 (DeleteAll).
  - 23.5.0: `0x1adbef0` = idx 3874; `0x1ad37f0` = idx 2434; `0x1ad8e00` = idx 3352.
  No vtable/jump-table/dispatch reference exists.
- **Other NROs (all 20, both versions, core_0 + core_3):** raw file scan for `WKCWebKitSSLRegisterCRL`, `WKCWebKitSSLUnregisterCRL`, `WKCWebKitSSLCRLDeleteAll` finds the names only in `webkit_wkc.nro` (core_0 and core_3). `wkcSSLRegisterCRLPeer` appears only in `peer_wkc.nro` (definition) and in the core_3 `webkit_wkc.nro` dynamic string/symbol table (import). No other NetFront module imports or names the API.
- **Retail web applets (4 images: `openWeb`/`systemWeb`, 23.0.0/23.5.0 `decompressed/main.nso`):** raw byte scan finds **zero** occurrences of `WKCWebKitSSLRegisterCRL`, `WKCWebKitSSLUnregisterCRL`, `WKCWebKitSSLCRLDeleteAll`, `wkcSSLRegisterCRLPeer`, or `RegisterCRL`. Each applet contains one string `"failed to load CRL file (path? access rights?, format?)"` (file offsets 23.0.0 openWeb `0x954c5a`, systemWeb `0x95948a`; 23.5.0 openWeb `0x95968a`, systemWeb `0x95ee8a`) and one `WKCWebKitSSLRegisterBlackCert` symbol reference. A string is not an import or a call site, and the applet dynstr has no CRL registration name; therefore **no applet import of the CRL API exists**, and no caller is established from the applets.
- **`wkcOsslCRLIsRegistPeer` call sites (2 per webkit core_3 build)** are *not* registration callers. They are read-only queries of the peer registry:
  - 23.0.0 `0x19147f0` and `0x193bdbc`; 23.5.0 `0x1915b10` and `0x193cd4c`.
  - At `0x193bd4c` (23.0.0) / `0x193ccdc` (23.5.0) the request-setup routine calls `wkc_curl_easy_setopt(handle, 0x2751, 0)` (`bl 0x1a9cb30`/`0x1a9ee30`), checks the result, then calls `wkcOsslCRLIsRegistPeer()`; if it returns true, it calls `wkc_curl_easy_setopt(handle, 0x27b9, "|openssl_peer/crls.pem")` (`0x193bdcc–0x193bdd4` / `0x193cd58–0x193cd64`), then continues with options `0x275c`, `0x4e8c` (function pointer `0x193c084`/`0x193d014`), `0x277d`, `0x20`, `0xac`, etc.
  - `wkcOsslCRLIsRegistPeer` (peer `0xde60`, both versions) returns true only when the registry guard equals `0x2571ff79` and the list is non-empty (`ldr w9,[x8]; cmp ...; ldr x9,[x8,#0x20]; ccmp x9,x8,#4,eq; cset w0,ne`).
  - **Interpretation:** this shows request setup conditions one cURL option on the CRL registry being non-empty. It is **INFERRED** that option `0x27b9` (10169 = `CURLOPT_CRLFILE` in upstream libcurl; confirmed against upstream curl header: `CURLOPT(CURLOPT_CRLFILE, CURLOPTTYPE_STRINGPOINT, 169)`) targets the file `"|openssl_peer/crls.pem"`. It does **not** pass the registered bytes to a parser. The file `crls.pem` was **not found** in the extracted corpus (`find` over the Switch folder returned no `crls.pem` and no `cacerts.pem` file; BrowserDll romfs `BrowserDll_23.5.0/browser` lists `RootCaEtc.pem`, `RootCaSdkAdditional.pem`, `certBlocklistCommon.json`, etc.). Whether the path resolves at runtime, whether the file exists on the console, and whether Nintendo's `wkc_curl` fork maps `0x27b9` to CRL handling are **UNKNOWN / NOT TESTED**.
  - The report's phrase "suspicious static register state after a cURL option call" (§3.5 bullet 5) was checked at the cited address. The call site itself is a clean, argument-free `bl wkcOsslCRLIsRegistPeer` after `cbnz w0` on the preceding option-set result; no ABI/register anomaly was found in this review beyond the fact that it is called with no explicit argument setup (the callee reads only its own BSS). The report's wording is **not reproduced as a defect** here.

**Conclusion (Task 3):** Availability of an exported CRL registration API is **VERIFIED**. A caller in a retail `systemWeb`/`openWeb` or in any examined BrowserDll module is **not proven**; the bounded negative search found none. Runtime symbol lookup by name, other applet variants, and newer firmware are not excluded → **UNKNOWN** for those.

---

## 7. Task 4 — Preference bitmask vs `CRL_CHECK` and `CRL_CHECK_ALL`

- OpenSSL verification flag constants (as cited in `FINAL_RESEARCH_REPORT.md` §3.5): `X509_V_FLAG_CRL_CHECK = 0x4` (bit 2), `X509_V_FLAG_CRL_CHECK_ALL = 0x8` (bit 3).
- At the only observed `X509_VERIFY_PARAM_set_flags` call site in each build (§5.3), the flags argument is built **exclusively** from:
  `flags = (byte[obj+0x4b5] << 24) | (byte[obj+0x4b6] << 25)`
  with `obj = [x2 + 0x10]`. This shift can only affect bits 24..32. It **cannot** set bit 2 (0x4) or bit 3 (0x8) regardless of the preference byte values. **VERIFIED.**
- The preference bytes at `+0x4b5`/`+0x4b6` are **not** the `WKCPrefs` proxy fields (`+0x1b0`/`+0x1b1`/`+0x1b8` analyzed in `PROXY_PREFERENCE_CALLER_HUNT.md`). They are two bytes of a different object reached through `[x2+0x10]` (object type not fully resolved here; **INFERRED** to be a WebKit SSL/verification preference structure). Do not confuse the proxy verification preference with the X.509 verify-parameter flags.
- **No assumption about defaults is made:** the task requires not assuming OpenSSL defaults. The binary shows only that *this explicit call* does not request CRL checking. The initial/effective `X509_VERIFY_PARAM` flag value after runtime setup, and any internal mutation inside `oss_wkc`, were **NOT TESTED** and are **UNKNOWN**. Therefore: explicit flag request excludes CRL_CHECK bits (VERIFIED); effective runtime verification flags including any CRL check (UNKNOWN).

---

## 8. Task 5 — Evidence-backed path from CRL bytes to a verification decision

### 8.1 Verified links

```
CRL bytes (caller buffer)
  └─ [GAP 1: no caller found]
WKCWebKitSSLRegisterCRL(const char*, int)            webkit core_3 23.0/23.5 (exported; wrapper)
  └─ gate: global [0x2133e90]/[0x2136d00] != NULL
wkcSSLRegisterCRLPeer(ptr, len)                      peer core_3 0xd594 (import via DT_JMPREL)
  └─ validation: ptr != NULL, registry guard == 0x2571ff79, len >= 0x2e (46)
shared helper 0xd240                                 peer core_3
  └─ heap copy + node allocation + dedup + list insert; returns node handle (INFERRED handle semantics)
registry list in peer_wkc BSS                        (owned by peer; no parsing)
  └─ wkcOsslCRLIsRegistPeer 0xde60: returns (guard OK && list non-empty)
  └─ [GAP 2: no consumer found that reads the stored bytes]
```

### 8.2 Separate possible path observed (not fed by registered bytes)

```
WebKit request setup (23.0 NRO 0x193bd4c; 23.5 NRO 0x193ccdc)
  └─ wkc_curl_easy_setopt(handle, 0x2751, 0)
  └─ wkcOsslCRLIsRegistPeer()
       └─ if true: wkc_curl_easy_setopt(handle, 0x27b9, "|openssl_peer/crls.pem")
  └─ [GAP 3: crls.pem not present in extracted corpus]
  └─ [GAP 4: wkc_curl fork mapping/acceptance of option 0x27b9 not proven (upstream CURLOPT_CRLFILE=10169)]
  └─ [GAP 5: oss_wkc exports PEM_read_bio_X509_CRL/X509_CRL_free but no proven callsite from this option]
```

### 8.3 Other verified facts on the path to a verification decision

- WebKit trust-store setup calls `X509_STORE_add_cert` (23.0.0 `0x193c198`; 23.5.0 `0x193d128`) and parses `"|openssl_peer/cacerts.pem"` via `PEM_X509_INFO_read_bio` (23.0.0 `0x193c1ec`; 23.5.0 `0x193d17c`), duplicating only the `X509_INFO->x509` field. No CRL-field read or CRL-store insertion is visible.
- WebKit `SSL_CTX_set_verify` call: 23.0.0 `0x193c134` (callback `0x1940010`), 23.5.0 `0x193d0c4` (callback `0x1940ffc`); mode argument comes from the preceding getter call. Not further traced here.
- `X509_VERIFY_PARAM_set_flags` mask excludes `0x4`/`0x8` (§7).

### 8.4 Gaps (explicit)

1. Caller of `WKCWebKitSSLRegisterCRL` / `Unregister` / `DeleteAll` in retail code: **no caller found** (bounded search).
2. Parser of the stored CRL bytes: **not found**; `peer_wkc` only stores them; WebKit has no CRL decode import.
3. Connection from `peer_wkc` list to any `X509_CRL`/`X509_STORE` insertion: **not found**.
4. Presence and resolution of `"|openssl_peer/crls.pem"`: **not found** in extracted files; runtime **NOT TESTED**.
5. `wkc_curl` handling of option `0x27b9`: **UNKNOWN** (Nintendo fork internals not recovered; PROXY_PREFERENCE_CALLER_HUNT §5 documents a generic dispatcher and unresolved per-option mappings).
6. Effective runtime verification flags/defaults: **UNKNOWN**.
7. `oss_wkc` internal calls to CRL functions: **UNKNOWN** (dynsym only; stripped internals).

---

## 9. Task 6 — OpenSSL 3.5.7 / 3.5.9 relative-CRLDP lead (conditional)

- **Verified here:** `oss_wkc.nro` 23.0.0 core_3 contains the standalone string `"3.5.7\0"` (one occurrence); 23.5.0 core_3 contains `"3.5.9\0"` (one occurrence). No `"OpenSSL 3.5.7"` full version banner string was found; the bare version string is consistent with `OPENSSL_VERSION_STR`. This supports only a **label-level** correspondence to upstream 3.5.7 / 3.5.9, not source equivalence.
- **Upstream comparison (external, conditional):** OpenSSL 3.5.9 release notes and the OpenSSL advisory list `CVE-2026-35189` — "Excessive Memory Allocation in Relative CRLDP Processing": a certificate with many `nameRelativeToCRLIssuer` CRL distribution points causes disproportionate heap growth when OpenSSL caches X.509 extensions; affected upstream versions include 3.5.0 before 3.5.9; fixed in 3.5.9 (and other branches). Sources: `https://github.com/openssl/openssl/releases/tag/openssl-3.5.9`, `https://www.openssl-library.org/news/secadv/20260929.txt`, `https://www.cve.org/CVERecord?id=CVE-2026-35189`.
- **Assessment:** if (and only if) Nintendo's `oss_wkc` in 23.0.0 is built from unmodified upstream OpenSSL 3.5.7 code containing this logic, and if a retail TLS path parses attacker-influenced certificates and caches their CRLDP extensions, then the affected version range would include it. None of those prerequisites is demonstrated here: no source/build equivalence proof, no certificate-extension parsing path or trust-store reachability recovered for this code, and no runtime test. The 23.5.0 module carries the 3.5.9 label. Moreover, the upstream issue is a memory-exhaustion/DoS condition, not a certificate-revocation-check bypass.
- **Conclusion:** conditional review lead only. **No Nintendo exposure, vulnerability, crash, or exploit is claimed.**

---

## 10. Evidence classification table

| Finding | Class | Evidence |
|---|---|---|
| WebKit core_3 23.0.0/23.5.0 export `WKCWebKitSSLRegisterCRL/Unregister/DeleteAll` | VERIFIED | dynsym; §4.1 VAs, sizes, hashes |
| Register wrapper gates on global object and tail-calls `wkcSSLRegisterCRLPeer` via JMPREL | VERIFIED | §4.1 disasm; GOT/PLT table |
| Peer register rejects NULL ptr, bad guard, len < 0x2e; uses helper `0xd240` | VERIFIED | §4.2 disasm 0xd594–0xd5e4 |
| Helper copies data into heap node, dedups, inserts into peer list | VERIFIED (core steps); key semantics PARTIAL | §4.2 disasm 0xd240–0xd3e4 |
| Unregister unlinks matching node and frees it | VERIFIED | §4.2 disasm 0xd5ec–0xd6a8 |
| Delete-all walks and frees list | VERIFIED | §4.2 disasm 0xd6b0–0xd75c |
| Register return value is the node handle for unregister | INFERRED (strong) | `0xd3e0` returns x23; `0xd644` compares x0 against nodes |
| core_0 webkit wrappers are no-ops; no peer import | VERIFIED | §4.1 disasm `0xe2beb0` etc.; raw name scan |
| WebKit core_3 imports no CRL decode/store insertion API | VERIFIED (dynsym scope) | §5.1; full dynsym search |
| `oss_wkc` exports `PEM_read_bio_X509_CRL`, `X509_CRL_free`; string `X509_STORE_add_crl` present | VERIFIED (presence only) | §5.2; dynsym + strings |
| `oss_wkc` internal CRL callsite reachability | UNKNOWN | stripped internals; not traced |
| Only one `X509_VERIFY_PARAM_set_flags` call per build; mask = byte[+0x4b5]<<24 \| byte[+0x4b6]<<25; excludes 0x4/0x8 | VERIFIED | §5.3 disasm `0x193c144–0x193c160`, `0x193d0d4–0x193d0f0` |
| Effective runtime verify flags (defaults/other mutation) | UNKNOWN | not tested; not assumed |
| Trust store adds certs via `X509_STORE_add_cert`; cacerts loop duplicates only `X509_INFO->x509`; no CRL insertion visible | VERIFIED (observed code); no hidden call excluded | §5.2 disasm `0x193c190–0x193c268` |
| Retail `openWeb`/`systemWeb` import or call CRL API | VERIFIED absent in 4 examined `main.nso` images | §6.2 raw scan; zero name hits |
| Any internal caller of WebKit CRL wrappers | VERIFIED absent in webkit core_3 text; qword refs = own symtab entries | §6.2 xref scan |
| Request setup calls `wkcOsslCRLIsRegistPeer`; if true sets option `0x27b9` to `"\|openssl_peer/crls.pem"` | VERIFIED (calls/strings); option semantics INFERRED | §6.2; strings at `0x1b723b6`/`0x1b7588d` |
| `crls.pem` exists in extracted romfs | VERIFIED absent from extracted corpus; console state UNKNOWN | `find` over corpus; `BrowserDll_23.5.0/browser` listing |
| Option `0x27b9` = `CURLOPT_CRLFILE` in Nintendo `wkc_curl` | INFERRED from upstream libcurl (10169); NOT TESTED for Nintendo fork | upstream curl.h + `PROXY_PREFERENCE_CALLER_HUNT.md` §5 |
| OpenSSL version strings `3.5.7` / `3.5.9` in `oss_wkc` | VERIFIED (standalone string) | §9; file offsets |
| Upstream CVE-2026-35189 in OpenSSL 3.5.9 notes | VERIFIED external advisory; Nintendo exposure UNKNOWN/NOT demonstrated | §9 URLs |
| Runtime behavior, parser reachability, TLS revocation outcome | NOT TESTED | no runtime; static only |

---

## 11. Counter-evidence and alternative explanations considered

1. **"CRL code exists in `oss_wkc`, so CRLs must be parsed."** Presence of `PEM_read_bio_X509_CRL` / `X509_CRL_free` exports and the `X509_STORE_add_crl` string shows the library contains CRL-related code. It is not proof of a call from WebKit, of a store insertion, or of flag enablement. Rejected as proof; remains an open gap.
2. **"The request sets `CURLOPT_CRLFILE`-like option 0x27b9, so verification uses CRLs."** It is only set when the CRL registry is non-empty, points to a separate file (`|openssl_peer/crls.pem`) not found in extracted files, and its handling by the Nintendo curl fork is unproven. It does not consume the registered bytes. Rejected as proof.
3. **"The verify-flag mask includes preference bits, so one of them may be CRL_CHECK."** The mask starts at bit 24; CRL_CHECK/CRL_CHECK_ALL are bits 2/3. No shift or OR can lower them. Rejected.
4. **"The applet error string about CRL files proves an applet CRL path."** A localized/error string is not an import or call site; the applet dynstr has no CRL API name. Rejected.
5. **"Defaults are off, so enforcement is definitely off."** Not assumed. Effective runtime flags are UNKNOWN; the conclusion rests on the explicit mask and the absent parse/store chain, not on defaults.
6. **"23.0.0 has OpenSSL 3.5.7 so it is vulnerable to CVE-2026-35189."** Version string alone does not prove source equivalence or reachability; advisory issue is DoS, not CRL bypass. Conditional only.

---

## 12. Missing prerequisites / what would change the verdict

To upgrade to `ENFORCEMENT_CONFIRMED` or a vulnerability finding, one would need:
- A proven retail caller of `WKCWebKitSSLRegisterCRL` (or a runtime trace of the list being filled), and evidence that stored bytes reach `d2i_X509_CRL`/`PEM_read_bio_X509_CRL` and `X509_STORE_add_crl` (or `CURLOPT_CRLFILE` processing) in the Nintendo build.
- Runtime observation of the effective `X509_VERIFY_PARAM` flags (or proof that another code path sets `0x4`/`0x8`), since defaults were not assumed.
- Extraction/inspection of the virtual path `|openssl_peer/crls.pem` and the Nintendo `wkc_curl` option table (`0x27b9`).
- Unpacked 23.6.0 artifacts and other web-applet variants; only then can newer-firmware reachability be assessed.
- For the OpenSSL lead: source/build equivalence and a demonstrable certificate-parsing path with extension caching.

---

## 13. Self-review checklist (prompt requirements)

| # | Requirement / scope item | Status | Evidence |
|---|---|---|---|
| 1 | Work only from named reports/artifacts; absent inputs stop that branch → UNKNOWN; no substitutes | **DONE** | §1.1: three named reports absent → branch UNKNOWN; `PROXY_PREFERENCE_CALLER_HUNT.md` found at alternate path with hash; FINAL §3.5 used with both hashes |
| 2 | Record filename, firmware/build label, bytes, SHA-256 for available artifacts; distinguish archive/internal/authenticity/console | **DONE** | §1, §2 (all 20 NROs + 4 applets + input docs + scripts); §2.3 provenance split |
| 3 | State address convention for every address; do not mix | **DONE** | §3: NRO VA = file offset; report ELF VMA = NRO VA − 0x80 (checked at `0x193c160`/`0x193d0f0`); applets file offsets only |
| 4 | Every material claim cites report section, path, hash, disassembly, or log | **DONE** | §4–§9 cite FINAL §3.5/§3.4 and exact VAs/instructions; §9 external URLs clearly labeled |
| 5 | Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; counter-evidence and missing prerequisites | **DONE** | §10 table; §11 counter-evidence; §12 prerequisites |
| 6 | Task 1: trace register/unregister/delete-all to storage ownership and input validation | **DONE** | §4: wrappers, peer exports, helper `0xd240`, guard `0x2571ff79`, len ≥ 0x2e, list ownership; core_0 no-ops |
| 7 | Task 2: search WebKit/peer/OSS for CRL decode, X509_STORE insertion, verify-flag mutation; exact imports/callsites; negative-search scope | **DONE** | §5.1–5.3: dynsym, GOT/PLT, unique callsites, negative list, oss_wkc scope caveat |
| 8 | Task 3: retail systemWeb/openWeb caller; public API availability vs caller reachability | **DONE** | §6: exported API vs 0 applet hits, 0 internal callers, qword refs = symtab; UNKNOWN residual |
| 9 | Task 4: reconcile bitmask with CRL_CHECK(0x4)/CRL_CHECK_ALL(0x8); no defaults assumed | **DONE** | §7: mask bits 24..32 cannot set bits 2/3; effective flags UNKNOWN |
| 10 | Task 5: evidence-backed path from CRL bytes to verification decision with visible gaps | **DONE** | §8: path diagram, 7 numbered gaps |
| 11 | Task 6: OpenSSL 3.5.7/3.5.9 relative-CRLDP as conditional upstream comparison; no Nintendo exposure claim | **DONE** | §9: strings verified; upstream advisory cited; prerequisites listed |
| 12 | Required verdict from the four options | **DONE** | Header + §14: `REGISTRATION_ONLY` (secondary `NO_RETAIL_CALLER_FOUND`) |
| 13 | No vulnerability/crash/exploit claim without proof; benign static only | **DONE** | No runtime or console action; §9/§11 reject exposure claims |
| 14 | Deliver named Markdown report + supporting scripts/logs | **DONE** | `TLS_CRL_ENFORCEMENT_AUDIT.md`, `tools/tls_crl_audit.py`, `tools/tls_crl_callsites.py` |
| 15 | Plain-language summary + self-review section | **DONE** | Top "Plain-language summary"; this section |
| 16 | Verify every address/hash/count/instruction against actual binaries; state what was not analyzed | **DONE with noted limits** | All hashes/sizes recomputed; addresses decoded in this session; limits: 23.6.0 not unpacked, applets only raw-scanned (no NSO VA), `oss_wkc` internals not traced, helper key semantics partial |
| 17 | Fix what can be fixed; list anything missing openly | **DONE** | §1.1 (absent reports), §8.4, §12, §13 limits |

**Honest limitations:** I analyzed the unpacked NROs directly (Capstone + raw BL scan) and recomputed hashes; I did not re-verify archive hashes, build metadata, or Nintendo signatures. I did not execute any target code and did not test any console runtime. Applet main.nso files were searched by raw bytes only, not disassembled. The 23.6.0 BrowserDll files exist as `.lz4` but were not unpacked or examined. `oss_wkc` internal (non-exported) CRL behavior remains unknown.

---

## 14. Final verdict

**`REGISTRATION_ONLY`**

Static evidence proves:
1. a CRL registration/unregister/delete-all API in WebKit core_3 (23.0.0 and 23.5.0) wired to `peer_wkc` registry functions with guard, pointer and `len >= 46` validation, heap-copied node storage, list dedup/removal/free;
2. no CRL parsing, no `X509_CRL` creation, and no `X509_STORE` CRL insertion is shown in the examined WebKit call chain;
3. the only observed `X509_VERIFY_PARAM_set_flags` call cannot set `CRL_CHECK` (0x4) or `CRL_CHECK_ALL` (0x8), and no other flag setter is imported by WebKit;
4. no retail `systemWeb`/`openWeb` caller (or internal WebKit caller) of the registration API is found in the examined artifacts.

Certificate revocation **enforcement is not demonstrated**. The reachability sub-finding is **`NO_RETAIL_CALLER_FOUND`** within the examined scope; runtime behavior, `oss_wkc` internals, `crls.pem`, 23.6.0 and other applet variants remain **UNKNOWN / NOT TESTED**.
