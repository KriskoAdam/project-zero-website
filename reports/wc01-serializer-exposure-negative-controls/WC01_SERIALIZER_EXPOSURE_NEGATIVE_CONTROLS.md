# WC-01 Serializer Exposure: Context Matrix and Negative Controls

- Task: WC-01 page-context matrix for serializer-related objects, negative-control design, owner-device check rules
- Date: 2026-12-29
- Workspace: `C:\Users\ryad_\Documents\FreeBuff`
- Inputs named by the request: `WC01_SERIALIZER_RUNTIME_BINDING.md`, `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md`
- Overall verdict: **UNKNOWN** (no context exposure confirmed or refuted; all four requested contexts need direct evidence)

Labels used: **VERIFIED** (byte-checked in this report), **REPORTED-CONFIRMED** (own disassembly in a named input, not re-derived here), **REPORTED** (statement in a named input), **INFERRED**, **NOT TESTED**, **UNKNOWN**, **EXCLUDED** (file present but not used as a named input).

## 0. Plain-language summary

One of the two named inputs is missing by exact name: `WC01_SERIALIZER_RUNTIME_BINDING.md` does not exist. The other, `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md`, exists and was used. Under the project rules the serializer branch stops at **UNKNOWN**; similarly named files were not substituted.

The single present input still contains byte-checked facts about the serializer: a compiled binding descriptor for `serializeToString` in the `core_3` WebKit image of 23.0.0 and 23.5.0, and a quoted one for 23.6.0. I re-measured the artifact hashes and the 23.0.0/23.5.0 descriptor bytes and confirmed them. This shows compiled presence in `core_3` only. It does not show that a page, applet, or local file can see `XMLSerializer` at runtime. The input marks that exposure **NOT TESTED**.

A new check also matters for negative controls: the string `serializeToString` is present in both `core_0` images too, even though the input reports that no serializer descriptor was found in `core_0`. A string scan alone cannot prove absence.

All four requested contexts (local file, browser applet, system applet, ordinary web page) stay **UNKNOWN**. The report designs negative controls that can prove absence in a single verified context, and lists cleanup and repeatability rules for an owner-device check. No runtime check was run here.

## 1. Input accounting and artifact identity

Checked at workspace root `C:\Users\ryad_\Documents\FreeBuff`.

| Named input | Result | Size (bytes) | SHA-256 | Use |
|---|---|---|---|---|
| `WC01_SERIALIZER_RUNTIME_BINDING.md` | **ABSENT** (not at workspace root; not found by `find .pz_tmp/repo -iname 'WC01_SERIALIZER_RUNTIME_BINDING.md'`; not at repo root) | — | — | Branch stopped as **UNKNOWN** |
| `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` | **PRESENT** | 50,941 | `83296649cecd014d26592a775a5dde3963fc29a8cbd50882597e3a86e4ce6c6c` | Used; cited as "XPath report §…" |

Similarly named files found and **EXCLUDED** (not used as evidence for any matrix cell):

| File | Size (bytes) | SHA-256 | Why excluded |
|---|---|---|---|
| `WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md` (workspace root) | 9,839 | `5c00bc1ec1ef4eba61cd9bf32e51e68ec4f9b8f8e46a40ae36961593a92086de` | Name differs from the named input |
| `.pz_tmp/wc01_task5/WC01_SERIALIZER_BINDING_AUDIT.md` | 54,137 | `f1a8fa3a869ee9bb8c9a3ad008100b1dc102cba056a000e279eb57afd3343f63` | Name and path differ |
| `WC01_VTABLE_RELOCATION_TARGETS.md` (workspace root) | not measured here (38,682 per `WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md` §1.2) | `9b7198489f46a07ff04936b41a2cf0d9b6c837bbe4397b975891ed1b41e54283` | Not named by this request |

Consequence: every serializer-context statement below comes only from the present XPath report (its §3.4 serializer branch and its §5, §6, §9, §7 ledger), plus my own re-measurements listed in §2. No conclusion is taken from the excluded files.

### 1.1 Address conventions (never mixed)

- **NRO VA** — byte offset in the decompressed `.nro`, header-inclusive (file offset == NRO VA).
- **ELF VMA** — virtual address in the code-only analysis ELF; file offset = ELF VMA + `0x40`.
- **Relation** — NRO VA = ELF VMA + `0x80` (XPath report §2.1).
- **File offset** — a byte offset in `.nro` used only for string locations, not an address.
- **GOT offset** — offset inside the image's GOT (XPath report §2.1).

Every address below is tagged with its convention.

## 2. Artifact identity measured in this report

I re-hashed the files named in XPath report §1.2 and §3.4. All match the values quoted there. Paths are under `C:\Users\ryad_\Documents\Switch firmware 23.6.0\switch\switch`.

| Artifact (relative path) | Build label | Size (bytes) | SHA-256 | Match |
|---|---|---|---|---|
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.0.0 core_3 | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` | Yes |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro` | 23.5.0 core_3 | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` | Yes |
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 23.0.0 core_3 | 1,028,096 | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | Yes |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | 23.5.0 core_3 | 798,720 | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | Yes |
| `BrowserDll/BrowserDll_23.6.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4` | 23.6.0 core_3 (compressed) | 16,411,829 (from XPath report §1.2) | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | Yes |
| `analysis/nro_unpacked/23.0.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro` | 23.0.0 core_0 | 19,288,064 (from XPath report §1.2) | `402ab6354ee7efeefa397dc5f34da3a9db8d06865aa9528734da4f15d3ae5cb8` | Yes |
| `analysis/nro_unpacked/23.5.0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro` | 23.5.0 core_0 | 19,296,256 (from XPath report §1.2) | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | Yes |

Build labels quoted from XPath report §1.2 (`buildinfo.dat` was not re-read here): 23.0.0 revision 55481, netfront_3 3.31.11; 23.5.0 revision 56238, netfront_3 3.31.18; 23.6.0 revision 56242, netfront_3 3.31.19.

**Identity distinction (XPath report §1.2):** these hashes establish archive/decoded-file identity and internal consistency only. They do not establish Nintendo signature authenticity, signed-NCA mapping, or installation on any physical console. No console attribution was done.

## 3. What is known about the serializer (and what is not)

### 3.1 Compiled presence (static)

| Item | Build / core | Evidence (convention tagged) | Status |
|---|---|---|---|
| Binding descriptor, name `serializeToString` | 23.5.0 core_3 | NRO VA `0x2022228`: `[0x1b39195, 0x100, 0xb7d290, 0x1]`; string at NRO VA `0x1b39195` = `serializeToString` | **VERIFIED** (XPath report §3.4; bytes re-checked in this report) |
| Binding descriptor, name `serializeToString` | 23.0.0 core_3 | NRO VA `0x201e228`: `[0x1b362ee, 0x100, 0xb7bbd0, 0x1]`; string at NRO VA `0x1b362ee` = `serializeToString` | **VERIFIED** (XPath report §3.4; bytes re-checked here) |
| Direct call chain callback → sink | 23.5.0 core_3 | NRO VA `0xb7d290` → BL at `0xb7d36c` (word `0x94394819`) → NRO VA `0x19cf3d0`; BL at `0x19cf434` (word `0x97af128e`) → NRO VA `0x593e6c`; BL at `0x593ea4` (word `0x9400001a`) → NRO VA `0x593f0c` (`MarkupAccumulator::serializeNodesWithNamespaces` per XPath report §3.4) | **VERIFIED** (XPath report §3.4; instruction words and BL decode re-checked here) |
| Descriptor, callback `0xb7e3bc`, sink NRO VA `0x594fe0`, heap null-use NRO VA `0x59527c` | 23.6.0 core_3 | NRO VA `0x2023228` | **REPORTED** (quoted from serializer input by XPath report §3.4; not decoded here) |
| No serializer descriptor found; signature hits 3181 in each core_3 vs 0 in both core_0 images | 23.0.0 / 23.5.0 core_3 and core_0 | Quoted from serializer audit §3.3/§7A.5 by XPath report §3.4, §5, §9 | **REPORTED** (not re-verified here) |
| `serializeToString` string present in core_0 | 23.0.0 / 23.5.0 core_0 | File offsets in `.nro`: 23.0.0 `15357867`; 23.5.0 `15362366` (grep `-aob`) | **VERIFIED** (this report) |
| `XMLSerializer` string present | core_3 (2 hits each), core_0 (3 hits each) | File offsets in `.nro`; see `WC01_SERIALIZER_EXPOSURE_verify.log` | **VERIFIED** (this report) |

The string hits in `core_0` are a counter-example to any claim that "no string means no binding" is unnecessary here: the string exists, yet the descriptor was not found by the quoted sweep. A string scan is neither proof of exposure nor proof of absence. Whether an alternate binding exists in `core_0` is **UNKNOWN** (XPath report §5: "Negative scan is not proof of absence of alternate exposure paths").

### 3.2 Exposure (runtime, page-context level)

- Page/binding edge P1 (page DOM/JS → web applet JS global for `XMLSerializer` and related APIs): no runtime observation in any named input; reachability audit §4.1 per XPath report §3.1; retail exposure **NOT TESTED** (XPath report §3.4, §9).
- XPath report §3.4: serializer page reachability is **PARTIAL** in the serializer audit (static binding present; retail exposure of `XMLSerializer` on the applet global NOT TESTED; actual allocation failure NOT TESTED). That is a statement about the named serializer audit as quoted; the audit file itself is excluded here.
- Nothing in the named inputs distinguishes local file, browser applet, system applet, or ordinary web page for serializer exposure. No flag, allow-list, or permission gate for the serializer binding is recorded in the present input.

**What follows:** compiled binding presence is **VERIFIED** for `core_3` 23.0.0 and 23.5.0; exposure in any specific page context is **UNKNOWN**. "Hidden" (present but not exposed) is also **UNKNOWN**: there is no recorded gate that would show hidden status.

## 4. Page-context matrix

Rows are per context and per build/core because the named input forbids transferring evidence across builds (XPath report §6). "Expected" is an architectural expectation only; it is **INFERRED**, not observed. The TSV copy is `WC01_SERIALIZER_EXPOSURE_context_matrix.tsv`.

| Context | Build/core | Serializer binding compiled? | Object expected to exist in page JS? | Hidden / gated? | Direct runtime evidence | Status |
|---|---|---|---|---|---|---|
| **Local file** | 23.0.0 core_3 | PRESENT (VERIFIED descriptor) | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| Local file | 23.5.0 core_3 | PRESENT (VERIFIED descriptor) | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| Local file | 23.6.0 core_3 | REPORTED present | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| Local file | 23.0.0 / 23.5.0 core_0 | Descriptor NOT FOUND (REPORTED); string present (VERIFIED) | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| **Browser applet** | 23.0.0 core_3 | PRESENT (VERIFIED descriptor) | INFERRED expectation only; NOT TESTED | UNKNOWN | none | **UNKNOWN** |
| Browser applet | 23.5.0 core_3 | PRESENT (VERIFIED descriptor) | INFERRED expectation only; NOT TESTED | UNKNOWN | none | **UNKNOWN** |
| Browser applet | 23.6.0 core_3 | REPORTED present | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| Browser applet | 23.0.0 / 23.5.0 core_0 | Descriptor NOT FOUND (REPORTED); string present (VERIFIED) | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| **System applet** | any build/core | UNKNOWN (named inputs give no mapping to `webkit_wkc`) | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| **Ordinary web page** | 23.0.0 core_3 | PRESENT (VERIFIED descriptor) | INFERRED expectation only; NOT TESTED | UNKNOWN | none | **UNKNOWN** |
| Ordinary web page | 23.5.0 core_3 | PRESENT (VERIFIED descriptor) | INFERRED expectation only; NOT TESTED | UNKNOWN | none | **UNKNOWN** |
| Ordinary web page | 23.6.0 core_3 | REPORTED present | UNKNOWN | UNKNOWN | none | **UNKNOWN** |
| Ordinary web page | 23.0.0 / 23.5.0 core_0 | Descriptor NOT FOUND (REPORTED); string present (VERIFIED) | UNKNOWN | UNKNOWN | none | **UNKNOWN** |

Notes on the matrix:

1. **Local file.** No entry in the present input says whether local content runs in the same engine, which core it loads, or whether `XMLSerializer` is exposed there. Status **UNKNOWN**.
2. **Browser applet.** This is the context with the strongest static basis: `WEBKIT` `core_3` images 23.0.0/23.5.0 carry a `serializeToString` binding descriptor (VERIFIED) and 23.6.0 is REPORTED to carry one. That does not establish that the applet global exposes `XMLSerializer` at runtime (NOT TESTED; XPath report §3.4, §9).
3. **System applet.** The present input has no evidence that a system applet hosts `webkit_wkc` or exposes any serializer object. All cells **UNKNOWN**.
4. **Ordinary web page.** A web page is content rendered by the web engine; whether it runs in `core_3` or `core_0`, and whether the object is on its global, is NOT TESTED. "Expected" here is only the architectural expectation that a WebCore binding visible to web content would appear on the page's JS global; it is **INFERRED**.
5. **Hidden** is not asserted in any row. To call an object hidden you need evidence of presence plus a gate (feature flag, allow-list) that suppresses exposure. No such gate is recorded in the named input. Hidden = **UNKNOWN** everywhere.

## 5. Negative controls that would prove absence

### 5.1 What "absence" can and cannot mean

- **Runtime global absence (provable in one verified context).** The identifier `XMLSerializer` is not observable on the JS global in that exact context/build, after a positive control passes in the same run. This proves only "not exposed on the global in this context/build". It does not prove the serializer binding is absent inside the binary, and it does not speak for other contexts or builds.
- **Compiled absence (static).** Requires a reference-complete scan of the image (descriptor structure + references), not a string scan. Our `core_0` string hit proves why: a missing descriptor with a present name string is not absence of an alternate path. If a reference-complete scan is not possible, the answer stays **UNKNOWN**.
- **Hidden object.** Requires evidence of presence plus evidence of a gate. A JS global probe cannot prove hiddenness, only visibility.

### 5.2 Control suite (design only — NOT executed)

| ID | Control | Purpose | Pass condition | If it fails |
|---|---|---|---|---|
| N0 | Build/identity gate: hash the engine artifact and record applet `buildinfo.dat` before and after the run | Ensure the context runs the intended build/core; prevent cross-build transfer | Every hash equals the expected value in §2 (or the declared 23.6.0 hash) | Stop; result **UNKNOWN** |
| N1 | Liveness positive control: probe known-present globals (`window`, `document`, `JSON`, `Object.defineProperty`) and read a per-run nonce from the page URL/title | Prove the probe script actually runs and can read globals in this context | All present and the nonce matches | Stop; missing output is not absence |
| N2 | Transport control: each probe result is sent over two independent channels (console log + local loopback HTTP beacon owned by the test harness), both proven live by N1 | Prove a negative result reached us instead of being lost | Both channels receive the N1 and N3 payloads with matching run nonce | Stop; result **UNKNOWN** |
| N3 | Multi-oracle presence test for `XMLSerializer`: `typeof globalThis.XMLSerializer`, `'XMLSerializer' in globalThis`, `Object.getOwnPropertyDescriptor(globalThis,'XMLSerializer')`, prototype-chain check, `Object.prototype.toString.call(globalThis.XMLSerializer)`, and (only if defined) one benign round trip `new XMLSerializer().serializeToString(document.createElement('p'))` with no DOM fault | Distinguish absent from present; catch non-enumerable or getter-based exposure | Absence claim requires all oracles negative; a single positive proves presence in that global | Any positive → presence CONFIRMED (NOT hidden refuted) |
| N4 | Canary detection control: harness injects its own enumerable and non-enumerable properties into a dedicated throwaway object on the page, then the same N3 oracle code must find both | Validate that the oracles detect normal and hidden-style properties | All injected properties found; none leaks into `globalThis` after cleanup | Fix probe; do not claim absence |
| N5 | Shadowing control: check for a page-defined own property named `XMLSerializer` (own descriptor vs inherited) | Separate a real engine binding from a page-created fake | Own property by the page is recorded and excluded from the engine-exposure claim | Record as shadowed; **UNKNOWN** for engine |
| N6 | Fresh-realm control: repeat N1+N3 in a second, freshly created page/context of the same type | Avoid one-shot environment artifacts | Same result in both realms | Report as inconsistent → **UNKNOWN** |
| N7 | Context-fingerprint control: record `location.protocol`, sanitized URL shape, harness-assigned context ID, applet identity string if the harness provides one | Prove the run happened in the intended context and not a neighboring one | Fingerprint matches the intended context | Discard run; **UNKNOWN** |
| N8 | Static cross-check (for compiled-absence claims only): scan for the descriptor fields (not only the string) in the exact hashed image, and record string hits separately (as in §3.1) | Show that a scan is reference-complete; avoid string-only inference | Complete scan with reproducible command and hash | Compiled absence stays **UNKNOWN** |

### 5.3 Decision rule

- **Absence PROVEN (for that context/build):** N0–N2, N4, N7 pass; N3, N5, N6 all negative across at least two independent runs; nonce and logs retained. Wording must say: "not exposed on the JS global in context X on artifact hash H under the tested conditions".
- **Presence CONFIRMED:** any N3 oracle positive with N0–N2, N7 passing.
- **Everything else:** **UNKNOWN**. Never convert "probe failed", "no log arrived", or "string not found" into absence.
- **Safety limits:** benign, read-only probes only. Do not induce allocation failure or memory pressure, do not try to enable hidden APIs, do not bypass access controls, and do not run on anything except the project-owned test setup.

## 6. Owner-device check: cleanup and repeatability requirements

Any runtime check must run only on the project-owned test setup, never on a retail console or a third-party target. No such check was performed for this report.

### 6.1 Before each run

1. Record the engine artifact hash and the applet `buildinfo.dat` revision/netfront versions; abort if they differ from the declared scope (N0).
2. Create a unique run nonce and put it in a harness-owned page, not in any third-party page.
3. Snapshot the harness baseline: profile directory list, settings values touched or not, hosts/firewall rules, page bundle SHA-256, probe script SHA-256.
4. Confirm the page content is project-owned and that no real user data, credentials, or external service is involved.

### 6.2 During the run

1. Run the probe in the harness page/realm only. Read-only, benign. No allocation-failure induction, no OOM, no fault injection, no hidden-API enabling.
2. Keep the canary object on a throwaway object; do not leave new enumerable properties on `globalThis`.
3. Send results only to the harness's local loopback channel and console log.
4. Record start/end time, context fingerprint, and nonce for every run.

### 6.3 Cleanup after each run (required)

1. Remove every harness-injected global and canary property; re-probe `globalThis` to confirm no harness residue.
2. Close the harness pages and applet/browser sessions created by the run.
3. Delete run-created cookies, cache entries, storage entries, and temporary downloads; keep only the harness log files.
4. Restore any harness setting changed during the run to its snapshot value and verify equality.
5. Snapshots and logs stay in the project support folder; no secret values in logs.
6. If cleanup cannot be verified, mark the run invalid and do not use it as evidence.

### 6.4 Repeatability

1. Minimum: 3 runs per context per build/core, on at least 2 separate sessions, with the same probe script SHA-256.
2. Run in a fresh profile/realm at least once per context (N6).
3. Rotate context order or run each context in isolation so one context cannot affect the next.
4. Report a per-run table: run id, nonce, artifact hash, context fingerprint, N1/N3 results, cleanup result.
5. A single run, a missing log, or a failed positive control is not evidence of absence. Only the §5.3 decision rule gives a result.
6. Stop and record **UNKNOWN** if identity cannot be verified, the context cannot be fingerprinted, or the check would need destructive action, memory pressure, or privileged access.

## 7. Verdict: contexts that still need direct evidence

**Overall verdict: UNKNOWN. All four requested contexts need direct evidence.**

| Rank | Context | Why it needs direct evidence | Smallest next evidence |
|---|---|---|---|
| 1 | **Browser applet** (`core_3`, 23.0.0 / 23.5.0; quoted 23.6.0) | Strongest static basis: binding descriptor for `serializeToString` is VERIFIED in the engine image; runtime exposure of `XMLSerializer` is NOT TESTED | Benign N0–N7 run on project-owned setup; static descriptor/registration record for the applet build |
| 2 | **Ordinary web page** | Same engine question; no evidence that a page global exposes the object; core selection not established | Same probe suite in a harness page loaded by the web applet engine, with hash gate |
| 3 | **Local file** | No entry in the named input; engine/core and exposure unknown | Same probe suite for local-file content, plus context fingerprint showing the protocol |
| 4 | **System applet** | No named-input evidence that it hosts `webkit_wkc` or exposes a serializer object | Static mapping of the system applet to the engine/core, then probe if applicable |

Additional open requirements:

1. **`core_0` for every context.** The descriptor was not found (REPORTED), but the `serializeToString` string is present (VERIFIED). Absence of exposure is not proven; compiled absence is UNKNOWN.
2. **23.6.0 runtime and `core_0` mapping.** The 23.6.0 descriptor is REPORTED only; no runtime evidence exists. No conclusion is transferred from 23.0.0/23.5.0.
3. **The missing named input `WC01_SERIALIZER_RUNTIME_BINDING.md`.** Without it (or a corrected path), the serializer exposure branch remains UNKNOWN by rule.
4. **Context-to-core mapping.** Which applet/content type loads `core_3` vs `core_0` is not recorded in the named inputs; this mapping is needed before any probe result can be attached to a build.

No crash, denial of service, exploit, privilege escalation, sandbox escape, or jailbreak is claimed. No vulnerability is inferred from the static pattern or from the presence of a binding descriptor.

## 8. Evidence ledger

**VERIFIED in this report:**
- Input file identity: XPath report 50,941 bytes, SHA-256 `83296649…4ce6c6c`; absence of `WC01_SERIALIZER_RUNTIME_BINDING.md` at workspace root and under `.pz_tmp/repo`; sizes/hashes of the three EXCLUDED files listed in §1.
- Binary hashes for the seven artifacts in §2 (all match XPath report §1.2) and sizes of the two core_3 `webkit_wkc.nro` images.
- 23.5.0 core_3 descriptor bytes at NRO VA `0x2022228` and name at NRO VA `0x1b39195`; 23.0.0 core_3 descriptor bytes at NRO VA `0x201e228` and name at NRO VA `0x1b362ee`.
- 23.5.0 core_3 direct-chain BL words at NRO VA `0xb7d36c`, `0x19cf434`, `0x593ea4` and their decoded targets `0x19cf3d0`, `0x593e6c`, `0x593f0c`.
- String occurrences (`serializeToString`, `XMLSerializer`) at the file offsets shown in §3.1 and `WC01_SERIALIZER_EXPOSURE_verify.log`.

**REPORTED / REPORTED-CONFIRMED (quoted from the XPath report or its named inputs; not re-derived here):**
- 23.6.0 core_3 descriptor NRO VA `0x2023228`, callback `0xb7e3bc`, sink NRO VA `0x594fe0`, heap null-use NRO VA `0x59527c` (quoted from serializer input by XPath report §3.4).
- `core_0` descriptor not found; 3181 signature hits in each core_3 vs 0 in both core_0 (serializer audit §7A.5 per XPath report §3.4, §5, §9).
- Build labels (XPath report §1.2) and the `MarkupAccumulator::serializeNodesWithNamespaces` sink name (XPath report §3.4).
- Serializer page reachability PARTIAL; retail `XMLSerializer` exposure NOT TESTED (XPath report §3.4, §9; reachability audit §4.1 via XPath report §3.1 edge P1).

**INFERRED:** that an ordinary web page, local file, or browser applet would see a WebCore serializer binding on its JS global if the engine exposes it. No gate is known to exist or not exist.

**NOT TESTED:** runtime exposure in all four contexts; hidden status in all four contexts; allocator behavior; any physical-console or applet execution.

**UNKNOWN:** every matrix cell marked UNKNOWN in §4; context-to-core mapping; `core_0` compiled/exposed status; 23.6.0 runtime status; which contexts still need direct evidence (answer: all four).

**Counter-evidence / limits:** the `serializeToString` string is present in `core_0` despite the reported missing descriptor; a JS global probe proves only global visibility; descriptor presence does not prove registration or exposure; no context-specific record exists in the named input for system applet or local file.

## 9. Self-review checklist (against the original prompt)

| # | Requirement / scope limit / input | Status | Evidence |
|---|---|---|---|
| 1 | Use `WC01_SERIALIZER_RUNTIME_BINDING.md` and `WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md` from Phase 3 | **PARTIAL** | XPath report present and used (§1). `WC01_SERIALIZER_RUNTIME_BINDING.md` ABSENT → serializer branch stopped as UNKNOWN; similarly named files EXCLUDED, not substituted (§1). |
| 2 | Page-context matrix: local file, browser applet, system applet, ordinary web page | **DONE** | §4 table and `WC01_SERIALIZER_EXPOSURE_context_matrix.tsv` (coverage of all four contexts, split by build/core) |
| 3 | Per context: expected to exist, hidden, or UNKNOWN | **DONE** | §4 columns and notes; expected = INFERRED only for engine-content contexts; hidden = UNKNOWN everywhere; UNKNOWN where evidence absent |
| 4 | Negative controls that prove absence rather than failed search | **DONE (design only)** | §5 N0–N8, decision rule §5.3, `WC01_SERIALIZER_EXPOSURE_NEGATIVE_CONTROLS.tsv`; not executed |
| 5 | Cleanup and repeatability for owner-device check | **DONE (design only)** | §6 pre-run, during, cleanup, repeatability, stop rules; not executed |
| 6 | End with verdict on contexts needing direct evidence | **DONE** | §7: all four contexts need direct evidence; ranked list and additional requirements |
| Rule | Exact named reports only; absent input → UNKNOWN, no substitution | **DONE** | §1; §7 item 3 |
| Rule | Filename, build label, byte size, SHA-256 when available; identity distinction | **DONE** | §1 (inputs), §2 (binaries), §1.2 (identity caveat) |
| Rule | Address convention for every address | **DONE** | §1.1; every address tagged NRO VA, ELF VMA, GOT offset, or file offset |
| Rule | Every material claim cites report section, path, hash, instruction, test, or log | **DONE** | Inline citations; `WC01_SERIALIZER_EXPOSURE_verify.log` |
| Rule | Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; counter-evidence and missing prerequisites | **DONE** | §3, §8, §7 |
| Rule | No vulnerability from pattern alone; no crash/exploit/privilege/jailbreak claim | **DONE** | §0, §7, §8; no such claim made |
| Rule | No destructive console testing, no unauthorized targets, no access-control bypass | **DONE** | No runtime action performed; §5.3, §6 limit checks to project-owned benign setup |
| Out | Deliver named Markdown report `WC01_SERIALIZER_EXPOSURE_NEGATIVE_CONTROLS.md` and supporting tables/logs | **DONE** | This file plus two TSVs and `WC01_SERIALIZER_EXPOSURE_verify.log` |

Verification notes:

1. I checked every quoted descriptor, chain word, target and string offset against the local `.nro` files using `dd`/`xxd`/`grep -aob`/`sha256sum`; results are in `WC01_SERIALIZER_EXPOSURE_verify.log`. I did not analyze the 23.6.0 decompressed image, the `core_0` descriptor sweep, or any runtime behavior; those are labeled REPORTED or NOT TESTED.
2. The verdict matches the evidence: all contexts UNKNOWN; compiled presence in `core_3` stated as a static fact only; no vulnerability claim.
3. Items I could not fix and list openly: absent named serializer input; no context-specific runtime evidence; no context-to-core mapping; no 23.6.0 decode; no direct runtime test of any context.

## 10. Plain-language summary

The serializer code has a real binding record in the 23.0.0 and 23.5.0 `core_3` browser engine images, and the 23.6.0 record is reported. That is a fact about the files, not about what a page can see. The named input does not say whether `XMLSerializer` is visible in a local file, a browser applet, a system applet, or an ordinary web page. So all four contexts are UNKNOWN.

I also found that the name `serializeToString` appears in both `core_0` images even though no binding record was found there. This shows that a search for a name alone cannot prove absence. To prove absence, the report defines checks: verify the build hash, prove the page runs, use two result channels, test the object several ways, add known test properties to check the test itself, check the context, and repeat. Cleanup must remove every test change and be verified. None of these checks was run here.
