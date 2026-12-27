> **Correction 2026-12-27 (alfredo36101, verified):** Cert callback +0x80 is FALSE_ALARM: pointer equals function entry (23.0.0 0x1940010, 23.5.0 0x1940ffc, 23.6.0 0x19424d0, marker e7ffdefe before entry). Starts 0x193ff90/0x1940f7c came from a copy without the 0x80 NRO header. Crash/skipped-check conclusions built on the mismatch are withdrawn. Address convention: NRO VA = ELF VA + 0x80. Empty serial is stored issuer-only (branch 0x193eee8->0x193efb0, return 1); both versions use text route 0x193def4/0x193ee84, DER route is WKCWebKitSSLRegisterUntrustedCertByDER 0x1a97350.

# Certificate Blocklist Matching and `serial: null` Analysis

**Project:** PROJECT ZERO — Nintendo Switch Mariko / Horizon OS  
**Scope:** HOS 23.0.0 and 23.5.0 artifacts examined separately; no result is attributed to HOS 23.0.1, 23.6.0, or a particular retail console.  
**Method:** Static inspection of extracted JSON, systemWeb images, BrowserDll `webkit_wkc` NROs, code bytes, existing manifests and prior reports. No console, TLS endpoint, or retail firmware process was executed.

## 1. Executive Summary

- **VERIFIED —** The examined `certBlocklistCommon.json` files are arrays of 29 records in the 23.0.0 set and 37 records in the 23.5.0 set. Each record has the two observed fields `issuer` (string) and `serial` (string or JSON null). There are 3 null serials in 23.0.0 and 11 in 23.5.0. No subject, fingerprint, validity, reason, or scope field occurs in these files.
- **VERIFIED —** systemWeb code reads `/browser/certBlocklistCommon.json`, parses the JSON, retrieves `issuer` and `serial`, and calls the `WKCWebKitSSLRegisterBlackCert` import. The 23.5.0 startup routine directly calls the worker; the 23.0.0 worker's read/parse/entry loop is present in its image, while this pass did not establish the equivalent startup caller.
- **INFERRED —** The parser's internal value tag `1` corresponds to JSON null. For that branch, the systemWeb caller passes the issuer string and a pointer to an empty string. The string type branch uses tag `6`.
- **VERIFIED —** The `webkit_wkc` thunk in both versions forwards the two pointer arguments as pointers (`mov x2,x1; mov x1,x0`), contrary to earlier reports that it truncated the second pointer with `mov w2,w1` and treated it as a length.
- **VERIFIED —** An empty serial string reaches the internal registration code. Its `strlen` is zero, and the code inserts a record whose serial pointer is null and serial length is zero. For a normal string, it decodes pairs of hexadecimal characters into bytes and stores the resulting byte pointer and length.
- **VERIFIED —** The recovered static comparison loop treats a record with a null serial pointer as having no serial restriction: it skips the serial length/byte comparison and proceeds to compare the issuer string. Consequently, at the recovered matcher level, `serial: null` becomes an issuer-only match (any serial for the matching issuer value). The issuer comparison is by string-object length and bytes; serial strings are decoded as bytes, with a length check before byte comparison.
- **UNKNOWN —** Whether the recovered matcher operates as intended in retail TLS. The setup code passes a callback pointer that, under the NRO/ELF coordinate mapping used here, lands 0x80 bytes inside the matcher routine rather than at its entry. The import stub is consistent with `SSL_CTX_set_verify` by its argument setup and the existing import inventory, but live symbol resolution and callback invocation were not observed. A static callback-entry anomaly is not proof of a TLS bypass, acceptance, denial, crash, or other runtime outcome.
- **Final verdict: UNKNOWN.** The null-serial storage and matching semantics are statically resolved; whether the complete retail TLS path applies the result as intended, and whether the callback-entry anomaly changes that behavior, remains unresolved. The available evidence does not establish an exploitable TLS defect or bypass.

## 2. Artifact Provenance and SHA-256

The firmware labels below come from the extracted systemWeb `buildinfo.dat` fields `nup_version`, `revision`, and `netfront_*`. These labels identify the analyzed artifacts; they do not prove that the containers are authentic Nintendo-signed NCAs or that they correspond to a particular console installation.

| Artifact | Build evidence | Size | SHA-256 |
|---|---|---:|---|
| 23.0.0 systemWeb `buildinfo.dat` | `nup_version:23.0.0`, revision 55481, NX64 Release | 129 B | `75d83e98261d5942fce004ff137a7fdfe8534c38ec267843a29a15d6d7846771` |
| 23.0.0 systemWeb `main_text.elf` | extracted main executable | 9,412,200 B | `eaf589a19a485f99e92ee204f4d21e0c3ce90ea91380259f4805a2d02bbf6f9f` |
| 23.0.0 systemWeb `main.nso` | extracted main executable | 12,345,344 B | `ae5b4f0ffb9f76fa0d46658b6cdd95eb3ce11e15593ccd093f725b42051b2f2b` |
| 23.0.0 systemWeb source NCA | title ID `0100000000001042`; SHA recorded in extraction inventory | — | `d8dcad3c1b0fa45839f0eecfbff777ab21d328bcfaa04aa6255273023e56be6d` |
| 23.0.0 `certBlocklistCommon.json` | 29 entries | 2,512 B | `1421c5425272ef959a8b935429ffc7cc5bac43d0f6d1b4d5d703e2a21e4649bc` |
| 23.0.0 core_3 `webkit_wkc.nro` | BrowserDll extracted NRO | 34,672,640 B | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| 23.0.0 core_3 `oss_wkc.nro` | BrowserDll extracted NRO | 8,572,928 B | `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` |
| 23.5.0 systemWeb `buildinfo.dat` | `nup_version:23.5.0`, revision 56238, NX64 Release | 129 B | `47ac709b61313f0f25ae1ca4bc633d7f862614beed4ab48634b51aafae86d8e5` |
| 23.5.0 systemWeb `main_text.elf` | extracted main executable | 9,434,584 B | `ee6fd9b8ec05d7ad257c3c085328abf759e10143087c4d331655890811a76208` |
| 23.5.0 systemWeb `main.nso` | extracted main executable | 12,369,928 B | `0a6422bdc6a53ff018b970201dd2baa94e537b9c90313ca3bbbc716cc420a957` |
| 23.5.0 systemWeb source NCA | title ID `0100000000001042`; SHA recorded in extraction inventory | — | `e2810411e2b04af67b99c0ea859f9dada90e38031d0d827119b4ac880c6c2aae` |
| 23.5.0 `certBlocklistCommon.json` | 37 entries | 3,023 B | `d152b0f8c6d592ba426df078c2b710dc646381bd443a612783422e2c20f3b2af` |
| 23.5.0 core_3 `webkit_wkc.nro` | BrowserDll extracted NRO | 34,684,928 B | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| 23.5.0 core_3 `oss_wkc.nro` | BrowserDll extracted NRO | 8,634,368 B | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |

**VERIFIED —** The recorded source-NCA hashes and extraction status are in `analysis/certificate_analysis/applet_binaries/extraction_summary.tsv`; BrowserDll JSON copies in the versioned extracted trees match the verification copies byte for byte. The NCA metadata inventory labels the systemWeb program NCA as version `23.2.2.0` for the 23.0.0 set and `23.2.4.0` for the 23.5.0 set.

**UNKNOWN —** These hashes do not authenticate the NCA signature chain or prove that the extracted files are an installed retail console's exact contents. No title keys or private keys are included in this report.

**Address convention:** systemWeb ELF reports below use ELF virtual addresses (`.text` VA 0, file offset `0x40`). For extracted `webkit_wkc` NRO code, raw NRO file offset = ELF VA + `0x80`; the separate ELF wrapper's `.text` bytes are at file offset VA + `0x40`. Coordinates are explicitly labelled; do not compare an ELF VA directly with an NRO file offset.

## 3. Relevant Function Inventory

| Component / location | Observed role | Evidence status |
|---|---|---|
| 23.5.0 systemWeb, ELF VA `0x7f6a08` | Worker checks/reads JSON, parses and walks entries | **VERIFIED**; startup caller at `0x838b08` calls worker |
| 23.0.0 systemWeb, ELF VA `0x8d0f74`–`0x8d1118` | Resource read/parse/entry loop; both serial branches call import stub `0x8f9ab0` | **VERIFIED**; startup caller not independently mapped |
| 23.0.0 `webkit_wkc`, NRO offset `0x1a972d8` | Registration thunk forwards issuer/serial pointers to internal routine `0x193def4` | **VERIFIED** |
| 23.5.0 `webkit_wkc`, NRO offset `0x1a99404` | Registration thunk forwards both pointers to `0x193ee84` | **VERIFIED** |
| Internal registration, NRO offsets `0x193def4` / `0x193ee84` | Hex decode, serial-less record construction, table insertion | **VERIFIED** |
| Comparison routine, entry NRO offsets `0x1940010` / `0x1940ffc` | Extracts candidate values and iterates/comparers stored records | **VERIFIED**; TLS callback linkage separately qualified |
| `SSL_CTX_set_verify` import / TLS consumer | Setup passes context, mode and callback-shaped pointer to an NRO stub | **INFERRED** by call shape and import inventory; live resolution unobserved |
| peer/curl, openWeb, code-signature consumers | No full data-flow/caller chain recovered | **UNKNOWN** |

The terms “matcher” and “comparison routine” describe observed behavior, not recovered source-level names.

## 4. Blocklist Schema and Parsing

### Packaged data

**VERIFIED —** Both JSON files parse as a top-level array. Every observed record has exactly `issuer` and `serial`; all issuers are strings. In 23.0.0, 26 serials are strings and 3 are null. In 23.5.0, 26 serials are strings and 11 are null. There are no missing fields and no empty-string serial values in either packaged file. The JSON has no explicit schema-version field.

**VERIFIED —** No record contains `subject`, `fingerprint`, `validity`, `reason`, or `scope`. The systemWeb worker retrieves only `issuer` and `serial` in the recovered registration loop. This establishes the fields used on that path, not how every parser call handles arbitrary extra keys.

### Parsed types and checks

**INFERRED —** The worker compares the serial value's internal tag to `1` for the null branch and `6` for the string branch. The packaged input contains JSON nulls and strings in those positions, strongly indicating tag 1 = null and tag 6 = string. The parser's enum definition/source was not present to anchor the tag names independently.

**VERIFIED —** The 23.5.0 worker checks a computed issuer-string length against `0x41` and serial-string length against `0x40` before registration. The 23.0.0 path has the same style of bounds checks. These are bounds on the parser's tagged-string representation; this report does not equate them to source-level character limits without that representation's definition.

> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

**VERIFIED —** The internal registration routine treats a null serial pointer as a serial-less record; an empty NUL-terminated serial string has length zero and takes the same path. For non-empty serial strings it obtains the C-string length, rejects odd lengths, processes hex-character pairs, and returns failure for invalid hex digits. The checks fold uppercase/lowercase ASCII for hex validation. The decoded bytes are stored directly; the path does not parse them as an integer, so leading zero bytes remain in the stored byte sequence.

**UNKNOWN —** Behavior for malformed JSON, missing keys, wrong issuer type, duplicate/conflicting entries, embedded NULs, non-ASCII issuer bytes, Unicode normalization, and extra fields is not fully reconstructed. The caller has error/diagnostic branches on registration failure, but this pass did not prove whether one invalid entry aborts all loading, skips only that entry, or leaves a partial list.

### Prior claims and their sources

- `analysis/certificate_analysis/eight_new_entries.md` initially called wildcard semantics a strong inference, explicitly unverified; later addenda asserted an ABI mismatch and left the result unresolved.
- `D3_Research/D3_CertBlocklist_TLS_Assessment.md` and `D3_CERTBLOCKLIST_EVIDENCE.csv` asserted `mov w2,w1`, interpreted the pointer as a DER length, and concluded registration likely failed before reaching the pair table.
- `Collected/08_Current_Codex_Research_Artifacts/outputs/C4_CERTBLOCKLIST_REGISTRATION_CALLBACK_REPORT.md` treated the zero-length branch as rejecting serial null and also reported an ABI mismatch.
- `analysis/text_diffs/browser__certBlocklistCommon.json.diff`, version manifests, `eight_new_entries.md`, and extracted JSON are the sources of the prior count and eight-addition claims.

**VERIFIED — Correction from original bytes:** At raw NRO offsets `0x1a972d8` (23.0.0) and `0x1a99404` (23.5.0), the instructions are `mov x2,x1; mov x1,x0`, not `mov w2,w1; mov x1,x0`. The internal routines receive a serial pointer in `x2` and measure it as a string. In 23.5.0, `cmp w22,#1; b.lt 0x193efb0` branches to serial-less-record construction, not parse failure. The odd-length and invalid-hex branches are failure paths. The prior DER-parser explanation and interpretation of `<1` as rejection do not match these bytes.

## 5. Issuer and Serial Storage

### systemWeb caller arguments

**VERIFIED — 23.5.0:** In worker ELF VA `0x7f6a08`, the serial tag-1 branch at `0x7f6b58`–`0x7f6b6c` selects the issuer data pointer into `x0` and the static empty-string pointer at VA `0x920775` into `x1`, then calls import stub `0x8fe0d0`. On the string branch, the caller selects issuer into `x0` and serial data into `x1`, then calls the same stub at `0x7f6bd4`.

**VERIFIED — 23.0.0:** The corresponding worker sequence at ELF VA `0x8d108c`–`0x8d10a0` passes issuer in `x0` and the empty-string pointer at VA `0x91a61e` in `x1` for tag 1. The string branch at `0x8d10fc`–`0x8d1108` passes two string pointers. Both target import stub `0x8f9ab0`.

### ABI thunk and registration

**VERIFIED —** The public WKC thunk checks its singleton/context, moves the second input pointer from `x1` to `x2`, the first from `x0` to `x1`, loads context into `x0`, and branches to the internal routine. It preserves full pointer width, opposite to the older `mov w2,w1` interpretation.

**VERIFIED — 23.5.0 null path:** Internal routine NRO offset `0x193ee84` receives issuer in `x1`, serial in `x2`. It calls the string-length helper at `0x1a9bf10`; length zero branches at `0x193eee8` to `0x193efb0`. That branch sets `x21=0` and `w24=0`, allocates a 0x18-byte record, copies issuer through helper `0x199b918`, stores null serial pointer at `[record+8]`, zero length at `[record+0x10]`, inserts through `0x4bd60c`, and returns success (`w0=1`).

**VERIFIED — 23.0.0 null path:** The corresponding route at NRO offsets `0x193df54`–`0x193e068` reaches `0x193e020` for serial length below one, initializes null pointer and zero length, copies issuer, inserts through `0x4bd274`, and returns success.

**VERIFIED — normal serial path:** Both versions decode hex pairs into bytes. In 23.5.0, decoded byte count is `strlen(serial)/2`; bytes are stored at record offset `+8`, with length at `+0x10`. Odd-length or non-hex strings take failure/cleanup branches. No integer conversion or truncation is visible.

**INFERRED — ownership:** The helper populating the issuer field behaves as a string-copy/initialization helper; the record retains an issuer value rather than a pointer to the JSON input. Exact allocator/destructor semantics were not recovered. The serial allocation is retained on insertion; full lifetime and duplicate cleanup were not traced.

## 6. Certificate Matching Logic

### Entry layout and iteration

**VERIFIED —** The comparison routine iterates a container reached from the WebKit context. Registration supplies the container rooted at context offset `+0x48`; comparison obtains the current table through a context field at `+0x50`. These are observed accesses, not confirmed source-level field names.

Observed record accesses:

- `[record+0]`: stored issuer string object.
- `[record+8]`: stored serial-byte pointer.
- `[record+0x10]`: stored serial-byte length.

The offsets align between registration and comparison in both builds.

### Serial condition

**VERIFIED —** In 23.5.0, at NRO offset `0x194116c`, the matcher loads the stored serial pointer from `[record+8]`. If null, `cbz` jumps directly to issuer comparison at `0x1941190`; no candidate serial length or bytes are checked. If non-null, it compares candidate serial length (loaded with `ldrsw`) against `[record+0x10]`. Unequal lengths skip the entry. Equal lengths call an imported byte-comparison stub with stored data, candidate data, and common length; nonzero result skips the entry. 23.0.0 has the same logic at `0x1940180`–`0x19401a0`.

**INFERRED —** The byte-comparison stub behaves as a `memcmp`-style exact comparison: call arguments match `(stored_bytes, candidate_bytes, length)`, import inventory includes `memcmp`, and a nonzero result branches to non-match. Exact dynamic relocation to that symbol was not resolved in a live loader.

### Issuer condition

**VERIFIED —** After the serial condition succeeds or is skipped, the routine compares stored and candidate issuer string objects. It checks pointer identity and null pointers, then calls an in-image helper that compares lengths and contents byte by byte. Mismatch advances to the next record. This is exact over represented bytes, not a prefix comparison. No trimming, case-folding, or Unicode normalization appears in the recovered comparison helper.

**INFERRED —** The candidate string is the certificate-side issuer identity because the JSON field passed to registration is named `issuer` and the candidate is compared to that stored value. The exact certificate field selector and whether it represents the leaf issuer or another chain element were not fully symbolically resolved.

### Null semantics at matcher level

**VERIFIED —** A null stored serial pointer suppresses serial filtering. Any candidate serial proceeds to issuer comparison. If issuer matches, the entry reaches match handling. Thus `serial: null` is a wildcard over serials **for the matching issuer string** in the recovered matcher. It is neither match-nothing nor rejected at registration.

**UNKNOWN —** Exact post-match policy depends on later callback state. The routine includes a special comparison to `GeoTrust` and additional verification/error handling. One branch sets a failure result, but this pass does not claim every matching entry unconditionally rejects every connection or that the checker is reliably called at the installed callback entry.

## 7. Serial: Null Case Matrix

| Input / candidate case | Recovered static behavior | Confidence / limitation |
|---|---|---|
| JSON `serial:null`, issuer string | Tag-1 caller supplies empty string; registration stores null serial pointer and zero length; matcher skips serial compare | **VERIFIED** caller/storage/matcher; tag-1 name as null is **INFERRED** |
| Same issuer, any candidate serial | Null pointer bypasses serial comparison; issuer comparison remains required | **VERIFIED** matcher behavior; TLS result **UNKNOWN** |
| Same issuer, same serial as non-null entry | Compare stored/candidate lengths, then bytes; issuer compare follows | **VERIFIED** order and byte condition; extraction representation partly **INFERRED** |
| Same issuer, different serial for non-null entry | Length or byte mismatch skips entry | **VERIFIED** |
| Different issuer, null-serial entry | Issuer comparison fails; iteration continues | **VERIFIED** |
| Missing/null/empty issuer | Caller has null/length/type guards; internal code rejects null or empty issuer | **VERIFIED** guards; whole-list response **UNKNOWN** |
| Missing serial or other serial type | Worker has tag/type failure or diagnostic branches; complete behavior not mapped | **UNKNOWN** |
| Odd-length or invalid-hex serial string | Parser returns failure instead of valid serial record | **VERIFIED** |
| Uppercase vs lowercase hex | Hex validation folds case before decoding | **VERIFIED** |
| Whitespace/non-hex serial | Hex loop finds an invalid character; no trimming observed | **VERIFIED** |
| Leading zero byte(s) | Stored as decoded bytes with length; no integer conversion removes zeros | **VERIFIED** storage; no runtime certificate test |
| Non-ASCII issuer | Stored/compared as represented bytes; JSON decode/normalization not recovered | **UNKNOWN** beyond byte comparison |

## 8. TLS Verification Integration

### Static route to comparison code

**VERIFIED — 23.5.0 systemWeb:** Startup routine ELF VA `0x838b08` calls worker `0x7f6a08`. The worker checks and reads the exact ROMFS path, parses it, retrieves entry fields, and calls the WKC registration import. This demonstrates an initialization path in the extracted image, not proof of a particular console boot or successful retail mount/read.

**VERIFIED — 23.0.0 systemWeb:** The worker contains the corresponding resource-check/read/parse/entry loop and calls the registration import for null and string cases. Its direct startup caller was not mapped here.

### Callback setup and coordinate issue

**VERIFIED — 23.0.0:** In the `webkit_wkc` ELF wrapper, VA `0x193c0a8` forms callback pointer `0x1940010` in `x2`; the call at `0x193c0b4` targets import stub `0x1a9d650`. The setup places context in `x0`, mode in `x1`, and pointer in `x2`.

**VERIFIED — 23.5.0:** At ELF VA `0x193d038`–`0x193d044`, code forms callback pointer `0x1940ffc` in `x2` and calls import stub `0x1a9f960` with context/mode/callback-shaped arguments.

**INFERRED —** Call shape and import inventory identify these stubs as `SSL_CTX_set_verify`; live symbol resolution was not observed. OpenSSL documents the callback as `int (*)(int preverify_ok, X509_STORE_CTX *ctx)` and `SSL_CTX_set_verify` as installing that callback. See [OpenSSL 3.5 `SSL_CTX_set_verify`](https://docs.openssl.org/3.5/man3/SSL_CTX_set_verify/). The exact OpenSSL version embedded by Nintendo is **UNKNOWN**; this is an API-contract reference, not proof of the shipped version.

**VERIFIED — callback coordinate comparison:** Comparison routine prologues begin at raw NRO offsets `0x1940010` (23.0.0) and `0x1940ffc` (23.5.0), corresponding to ELF VAs `0x193ff90` and `0x1940f7c`. Setup passes ELF VAs `0x1940010` and `0x1940ffc`, which map to raw NRO offsets `0x1940090` and `0x194107c`: 0x80 bytes after those prologues. At the supplied target offsets, the first instructions call helper stubs; they are not function prologues. The configured pointer therefore appears to enter inside the recovered routine.

**INFERRED —** If the import is standard `SSL_CTX_set_verify` and the pointer is invoked directly, this is an ABI/control-flow anomaly because the target skips initialization of saved arguments and local state. The 23.0.0 `oss_wkc` candidate at raw NRO offset `0x3b2e18` stores `w1` at `[x0+0x180]` and `x2` at `[x0+0x1b0]`, then returns. The same 12-byte instruction sequence occurs in 23.5.0 `oss_wkc` at raw offset `0x3c3154`. This is consistent with storing the pointer unchanged, but exact setter identity and callback invocation were not observed.

### Limits of the integration evidence

- **VERIFIED —** systemWeb registers issuer/serial records in WKC context; a WebKit routine contains corresponding record iteration and comparison.
- **VERIFIED —** the recovered comparison routine's match state can affect verification context; one branch sets the callback result register to zero and records error code `0x1b`.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- **UNKNOWN —** exact retail import binding; callback invocation; whether the interior pointer is intentional or erroneous in the shipped ABI; which chain element is checked; whether all BrowserDll TLS consumers share this path; whether a match rejects the leaf/chain/connection; and how hostname, expiry, trust-anchor, online revocation, and other checks combine.
- **UNKNOWN —** whether openWeb, peer/curl, signing verification, or non-browser services consult this file. The systemWeb result must not be generalized to them.

## 9. Retail Reachability Analysis

**VERIFIED —** The JSON resource is packaged in the BrowserDll ROMFS tree at `/browser/certBlocklistCommon.json`. Extracted systemWeb code references this path and proceeds to parsing and registration on its initialization path. In 23.5.0 a direct startup caller of the worker is present.

**INFERRED —** A retail systemWeb applet that reaches this initialization and successfully mounts/reads/parses the resource can populate the WKC table. This is conditional static reachability, not an observed retail execution.

**UNKNOWN —** Whether a server-controlled certificate reaches the matcher in a retail connection; which chain object is supplied; whether the callback entry receives valid state; and whether a match changes handshake success. No TLS trace, retail log, packet capture, or target-faithful dynamic test was available.

**VERIFIED —** No disruptive network test against a retail console was performed. No claim is transferred to HOS 23.0.1 from the 23.0.0 or 23.5.0 artifacts.

## 10. Security Impact Assessment

### Established behavior

- **VERIFIED —** Null serial is issuer-wide at the recovered matcher: it removes serial filtering but retains exact issuer-string comparison.
- **INFERRED —** This is consistent with an intentional rule to block all certificates represented under an issuer label. It can also be broader than blocking one exact certificate. The data does not establish Nintendo's policy intent.
- **VERIFIED —** A malformed non-null serial does not produce a normal stored serial record in the recovered parser; the caller checks the registration result and has an error path.
- **UNKNOWN —** Whether malformed entries are skipped, abort later entries, leave earlier entries active, disable the full list, or produce a user-visible error.

### Not established

- **UNKNOWN —** That issuer-wide matching is an unintended false positive, that a legitimate certificate is blocked, or that the list is bypassed/ignored.
- **UNKNOWN —** That a null-serial entry causes TLS acceptance/rejection, denial of service, crash, memory corruption, code execution, privilege escalation, or jailbreak.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

- **UNKNOWN —** Runtime effect of the callback pointer's interior address. The bytes warrant further review but do not establish a runtime result.

No certificate impersonation, private-key use, live service interaction, TLS bypass, or retail-console test was performed.

## 11. Counter-Evidence and Alternative Explanations

1. **Prior wildcard hypothesis.** `eight_new_entries.md` initially inferred wildcard behavior from JSON shape and policy convention, while noting that no matcher had been found. Recovered registration and matcher code now supports issuer-only matching statically; it still does not establish policy intent or retail TLS outcome.
2. **Prior ABI mismatch / DER-parser account.** D3 and later `eight_new_entries.md` addenda reported `mov w2,w1`, a pointer-derived length, and DER parsing. Direct disassembly of the original versioned NROs instead shows full-width pointer forwarding (`mov x2,x1; mov x1,x0`) into string/hex registration. This corrects those claims for the inspected binaries.
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

3. **Prior “empty serial rejected” account.** C4 treated the `<1` branch as rejection. In 23.5.0, the branch target initializes a null serial pointer and zero length, inserts the issuer record, and returns success. Odd-length and invalid-hex branches are failures.
4. **23.5.0 JSON availability.** An earlier D3 inventory marked the 23.5.0 JSON as absent. The versioned extracted file is present locally, its duplicate BrowserDll copy has the same hash, and its 3,023-byte contents parse to 37 entries. This pass uses those bytes directly.
5. **Alternate import/prototype behavior.** Static dynamic-symbol inventories do not prove live binding. A runtime resolver or wrapper not represented in this callsite analysis could alter the apparent binding. This possibility is not evidence that such an adapter exists.
6. **Callback pointer anomaly.** Setup passes a pointer 0x80 bytes beyond the recovered routine entry. This could be a real callback-entry defect, a coordinate/relocation interpretation issue, or an unusual wrapper contract. Address arithmetic is reproducible; the runtime explanation is unresolved.
7. **Policy intent.** Issuer-wide matching can be a deliberate revocation rule. It is not a vulnerability by itself without evidence that the rule is unintended or creates a security failure.

## 12. Unresolved Questions

1. Can imports/relocations in both builds be resolved end to end to confirm exact registration and `SSL_CTX_set_verify` bindings?
> **Superseded 2026-12-27 — see correction note at top; the following original paragraph is retained for history and no longer stands.**

2. Does the shipped verifier invoke the callback at the interior address observed here, and what registers/state are present at entry?
3. Which chain object and issuer representation do the matcher selectors extract? Is the leaf, every chain certificate, or another object checked?
4. What are the parser enum definitions and exact handling for wrong types, missing keys, duplicate entries, and list-level errors?
5. What does the `GeoTrust` branch permit/deny, and how does it combine with a blocklist match and preverification result?
6. Do openWeb, peer/curl, signing verification, or other Horizon services consume this resource or a related table?
7. Are the source NCAs authenticated against signed Nintendo metadata, and can analyzed artifacts be tied to a specific retail build/console? This chain was not independently proven.
8. What is the observed handshake result for a matching non-null serial, a different serial from the same issuer, and a null-serial issuer entry? No runtime test was performed.

## 13. Final Conclusion

**VERIFIED —** In inspected 23.0.0 and 23.5.0 static artifacts, JSON null takes an empty-string registration path, is stored as a null serial pointer with length zero, and causes the recovered matcher to skip serial comparison while still comparing issuer. This establishes issuer-wide matching at matcher level.

**VERIFIED —** Earlier reports' `mov w2,w1` / DER-parser explanation and their interpretation of the zero-length branch as rejection conflict with the original NRO bytes inspected here. This report records the direct instructions and corrected interpretation.

**UNKNOWN —** Whether the recovered comparison routine is entered correctly by retail TLS. Setup supplies a pointer 0x80 bytes inside the apparent callback routine; exact runtime binding, callback invocation, chain-element semantics, and handshake outcome are not established. The evidence does not show that null entries weaken security; they may implement intentional issuer-wide blocking. The callback-entry anomaly merits independent verification but is not a demonstrated TLS bypass or runtime vulnerability.

**Final verdict: UNKNOWN**

Reason: null-serial storage and matcher semantics are resolved statically, but whether this behavior incorrectly affects retail TLS remains unresolved. No vulnerability or TLS bypass is claimed.
