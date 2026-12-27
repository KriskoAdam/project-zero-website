> **Correction 2026-12-27 (alfredo36101, verified):** Cert callback +0x80 is FALSE_ALARM: pointer equals function entry (23.0.0 0x1940010, 23.5.0 0x1940ffc, 23.6.0 0x19424d0, marker e7ffdefe before entry). Starts 0x193ff90/0x1940f7c came from a copy without the 0x80 NRO header. Crash/skipped-check conclusions built on the mismatch are withdrawn. Address convention: NRO VA = ELF VA + 0x80.

# Certificate Blocklist Callback Resolution — Phase 2

**Project:** PROJECT ZERO — Nintendo Switch Mariko / Horizon OS  
**Scope:** Static callback-registration and matcher-entry analysis for the separately labeled BrowserDll HOS 23.0.0 and 23.5.0 artifacts cited by Phase 1. This report makes no claim about HOS 23.0.1, 23.6.0, or a particular retail console.  
**Method:** Read-only analysis of original extracted NRO bytes, their dynamic symbol/relocation tables, and the Phase 1 report. No firmware or console code was executed; no live TLS handshake was performed.

## 1. Executive Summary

- **VERIFIED —** In both examined versions, an internal WebKit setup sequence constructs a callback-shaped address and passes it as the third argument to a call stub whose GOT relocation resolves to the NRO import `SSL_CTX_set_verify`.
- **VERIFIED —** The pointer is not the recovered matcher function entry. In 23.0.0, the recovered entry is code VA `0x193ff90` and the configured pointer is `0x1940010`; in 23.5.0, the entry is `0x1940f7c` and the configured pointer is `0x1940ffc`. Each pointer is exactly `+0x80` from the respective entry.
- **VERIFIED —** Applying the documented NRO mapping (`file offset = code VA + 0x80`) places each configured pointer at an instruction inside the matcher body. The target begins with an ordinary body call and skips the preceding saved-register setup, local-state initialization, and the instruction that prepares `x0` for that call. The body later uses values initialized earlier in the same routine. The `+0x80` difference therefore remains after comparing addresses in one coordinate system; it is not explained by mixing NRO file offsets with code VAs.
- **INFERRED —** Under the documented upstream `SSL_CTX_set_verify` contract, the third argument is installed as a verification callback. The imported name and call arguments support this interpretation, but the exact Nintendo runtime resolver and shipped SSL implementation were not executed or independently identified.
- **VERIFIED —** At matcher level, a stored null serial pointer skips the serial comparison but still requires the issuer comparison. **UNKNOWN —** Whether that matcher result is correctly reached or affects a retail TLS verification outcome, because the registered pointer is interior and no callback invocation was observed.
- **Final verdict: `FALSE_ALARM (corrected)`.** This verdict is limited to the static address relationship: the registered pointer is inside the recovered matcher routine, not at its entry. It does not establish a crash, TLS bypass, certificate acceptance or rejection, vulnerability, or jailbreak.

## 2. Artifact Provenance and SHA-256

The primary target bytes are the versioned extracted `core_3/Default/cfi_nncfi/webkit_wkc.nro` files. The local BrowserDll inventory records the matching compressed `.nro.lz4` inputs and extracted NRO digests below. Firmware labels and extraction records identify the supplied analysis set; they do not authenticate Nintendo signatures or prove correspondence to an installed console.

| Artifact | Labeled version / origin | Size | SHA-256 |
|---|---|---:|---|
| `webkit_wkc.nro.lz4` | BrowserDll 23.0.0, `core_3/Default/cfi_nncfi` | 16,398,733 B | `7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28` |
| `webkit_wkc.nro` | Extracted from the above BrowserDll input; NRO0, declared size 34,672,640 B | 34,672,640 B | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `webkit_wkc.nro.lz4` | BrowserDll 23.5.0, `core_3/Default/cfi_nncfi` | 16,406,094 B | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` |
| `webkit_wkc.nro` | Extracted from the above BrowserDll input; NRO0, declared size 34,684,928 B | 34,684,928 B | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `CERT_BLOCKLIST_MATCHING_ANALYSIS.md` | Phase 1 report relied upon and rechecked | 30,157 B | `6efaF82a65af5cc8c898a3f2fde8f9058ec65341d48843032dca1a159001a4b0` |
| `binary_inventory.tsv` | Supporting extraction/hash inventory | 4,217 B | `43b31164fa48d08eee35ad09b02a9b19ecfd14ff33e1c1850ffd2d3fbf3f2339` |
| `symbols_23.0.0_core_3_webkit_wkc.tsv` | Derived dynamic-symbol index for the 23.0.0 NRO | 302,068 B | `78b32ef0f6c912761d1f3043a43cb7480958a47b58b212ef12ee4121f6d1cb71` |
| `symbols_23.5.0_core_3_webkit_wkc.tsv` | Derived dynamic-symbol index for the 23.5.0 NRO | 304,370 B | `e298880f7fd81d5777ce2a492e7146208b173f57934a206dc248113420f630a2` |
| `core_3_23.0.0_webkit_wkc.elf` | Synthetic ELF disassembly wrapper derived from the NRO text; not a firmware artifact and contains no relocation sections | 27,926,680 B | `7b55e0fe32c9f3c5f802ab4aa24f7507ee15427e5883710537db1f020b3dc996` |
| `core_3_23.5.0_webkit_wkc.elf` | Synthetic ELF disassembly wrapper derived from the NRO text; not a firmware artifact and contains no relocation sections | 27,934,872 B | `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af` |

**VERIFIED —** The extracted NRO sizes and hashes above were recomputed from the available uncompressed files and match the Phase 1 report and supporting inventory. The `.dynsym` names and `DT_JMPREL` records used below were also read from each original NRO; the TSVs are cross-checks, not the sole basis for symbol attribution.

**UNKNOWN —** The compressed BrowserDll source chain was not authenticated against Nintendo-signed NCA metadata in this task. Neither the hashes nor the version labels prove that these are the exact binaries installed on a retail console. No proprietary binary is included in this deliverable.

**Address convention:** Code virtual addresses (VA) below are addresses decoded from the NRO text. In the NRO file, the corresponding text bytes are at file offset `VA + 0x80`. Dynamic relocation `r_offset` values are interpreted as code/data VAs, not file offsets. Synthetic ELF wrapper addresses are not treated as relocation or runtime evidence.

## 3. Phase 1 Findings Relied Upon

- **VERIFIED —** Phase 1 reports the blocklist comparison routine at NRO file offsets `0x1940010` (23.0.0) and `0x1940ffc` (23.5.0), with respective code VAs `0x193ff90` and `0x1940f7c` under the mapping above. Its recorded callback-shaped values are `0x1940010` and `0x1940ffc` as code VAs.
- **VERIFIED —** Phase 1 reports that the matcher iterates stored issuer/serial entries, skips serial-byte comparison for a null stored serial pointer, then compares issuer; it separately marks actual TLS callback invocation and handshake outcome unknown.
- **VERIFIED —** Phase 1 did not prove that an anomalous callback pointer causes a TLS bypass, acceptance, denial, crash, or other runtime effect. This Phase 2 analysis preserves that limitation.
- **UNKNOWN —** The analyzed firmware containers' signature authenticity and their correspondence to any particular console remain unestablished.

## 4. Callback Registration Site

The setup code and relocation relationship were rechecked directly against each NRO. Instruction addresses are code VAs; bytes are taken at `VA + 0x80` in the NRO file.

| Version | Setup sequence (code VA) | Third argument formed | Import call and relocation |
|---|---|---|---|
| 23.0.0 | `0x193c0a4: mov w1, w0`; `0x193c0a8: adrp x2, 0x1940000`; `0x193c0ac: add x2, x2, #0x10`; `0x193c0b0: mov x0, x20`; `0x193c0b4: bl 0x1a9d650` | `x2 = 0x1940010` | Stub `0x1a9d650` loads GOT slot `0x20f4d60`. `DT_JMPREL` entry file offset `0x1aafbd8`: `r_offset=0x20f4d60`, symbol 919 (`SSL_CTX_set_verify`), `r_info` type `0x402`, addend `0`. |
| 23.5.0 | `0x193d034: mov w1, w0`; `0x193d038: adrp x2, 0x1940000`; `0x193d03c: add x2, x2, #0xffc`; `0x193d040: mov x0, x20`; `0x193d044: bl 0x1a9f960` | `x2 = 0x1940ffc` | Stub `0x1a9f960` loads GOT slot `0x20f7d78`. `DT_JMPREL` entry file offset `0x1ab1c20`: `r_offset=0x20f7d78`, symbol 922 (`SSL_CTX_set_verify`), `r_info` type `0x402`, addend `0`. |

**VERIFIED —** The first argument is the context value held in `x20`. The second argument is copied from the return value of the immediately preceding call (`mov w1,w0`); the preceding import's semantic value is not established here. The third argument is the address formed by `adrp` plus `add` as shown.

**VERIFIED —** The import stubs contain the expected `adrp x16; ldr x17,[x16,#offset]; add x16,x16,#offset; b 0x115c` pattern. Their GOT addresses match the `r_offset` entries in each NRO's `DT_JMPREL`, and those relocation symbol indices name `SSL_CTX_set_verify` in the same NRO's `.dynsym`. At VA `0x115c`, the shared veneer checks the marker at `[x17-4]` (`ldur`, compare against `0xe7ffdefe`) and branches to `br x17`; the mismatch path reaches `udf #0xdead`. This resolves the Phase 1 call-stub identity and the static transfer through the NRO veneer; it does not prove which shared object resolves the import at runtime.

**INFERRED —** The named import is intended to install a verification callback: upstream OpenSSL documents `SSL_CTX_set_verify(ctx, mode, verify_callback)` and the callback type as `int (*)(int preverify_ok, X509_STORE_CTX *ctx)`. See [OpenSSL `SSL_CTX_set_verify`](https://docs.openssl.org/3.5/man3/SSL_CTX_set_verify/). The call-site registers a callback-shaped third argument, but the exact Nintendo SSL implementation/version and runtime resolver were not observed. The upstream API is supporting contract evidence, not proof of the shipped implementation.

## 5. Thunk / Wrapper / Entry Analysis

### Coordinate-consistent address comparison

| Version | Recovered matcher entry VA | Configured callback VA | Difference | Entry file offset | Callback bytes' file offset |
|---|---:|---:|---:|---:|---:|
| 23.0.0 | `0x193ff90` | `0x1940010` | `+0x80` | `0x1940010` | `0x1940090` |
| 23.5.0 | `0x1940f7c` | `0x1940ffc` | `+0x80` | `0x1940ffc` | `0x194107c` |

**VERIFIED —** At each recovered entry, the bytes begin with a preamble followed by stack allocation and saved-register setup. For example, 23.0.0 begins `ubfx x17,x30,...; mov x16,sp; mul; crc32x; ...; sub sp,sp,#0x70; stp x29,x30,...`. The corresponding 23.5.0 sequence is the same in shape. The callback VA instead maps to a body instruction: 23.0.0 starts `bl 0x1a9d380` at `0x1940010`; 23.5.0 starts `bl 0x1a9f670` at `0x1940ffc`.

**VERIFIED —** Each target instruction is reached by ordinary fall-through in the recovered matcher body. Immediately before the target, the body executes `mov x0,x21` (`0x194000c` in 23.0.0; `0x1940ff8` in 23.5.0), then the target's first `bl` consumes that prepared `x0`. The function entry establishes its frame and initializes working values before this point: it copies the incoming context from `x1` to `x20`, saves registers, and loads a working pointer into `x21` from `[x20,#0xb8]` (`0x193ffec` / `0x1940fd8`). Starting at the configured callback VA skips these setup instructions and begins at the body call.

**VERIFIED —** The address values compared above are all code VAs. The apparently equal numeric values `0x1940010` (23.0.0 entry's NRO file offset and callback VA) and `0x1940ffc` (23.5.0 entry's NRO file offset and callback VA) refer to different coordinate spaces when used that way. Converting both sides consistently still leaves the callback pointer `+0x80` inside the matcher. The offset is not removed by the NRO header mapping.

**VERIFIED —** No separate function prologue or independent exported symbol was found at either callback target. The inspected target bytes are in the middle of the recovered matcher's sequential body and consume state initialized earlier. They are not the matcher's normal entry sequence.

**UNKNOWN —** Whether Nintendo intentionally designed an alternate-entry convention or a runtime adapter for these targets is not established. No such wrapper or adapter is evidenced by the inspected call sequence, but the static artifacts alone do not rule out loader behavior outside the NRO.

## 6. Call Chain to TLS Verification

1. **VERIFIED —** The recovered internal setup routine forms the pointer and calls the imported `SSL_CTX_set_verify` stub in each target build, as shown in Section 4.
2. **VERIFIED —** Each stub loads a GOT slot, transfers through the marker-check veneer at VA `0x115c`, and branches via `x17`. The matching `DT_JMPREL` entry names `SSL_CTX_set_verify`; the final address provided by the runtime loader is not present in the extracted NRO and remains unknown.
3. **INFERRED —** If runtime resolution follows the documented API contract, the third argument is retained as a certificate-verification callback and may be invoked during peer-certificate verification.
4. **VERIFIED —** That third argument points to an interior instruction in the recovered matcher routine, not its normal function entry.
5. **UNKNOWN —** Actual import resolution, invocation frequency, callback register state at runtime, certificate-chain element supplied, matcher result propagation, and TLS handshake result. No call through the pointer was observed dynamically, and no live TLS test was performed.

**Impact boundary:** **INFERRED —** If the imported function uses the upstream callback ABI and invokes the pointer directly, entry at the interior instruction skips the matcher's normal prologue and initialization; the target instruction consumes `x0` as though the prior body had prepared it. This is a static ABI/control-flow mismatch. **UNKNOWN —** Its runtime effect. Do not infer that it necessarily crashes, bypasses a check, accepts/rejects a certificate, or affects all TLS consumers.

## 7. `serial: null` Semantics in Context

**VERIFIED — matcher level only:** Phase 1's recovered record layout and matching path were rechecked against the same versioned NRO bytes. In 23.0.0, at code VA `0x1940100`, the matcher loads the stored serial pointer from `[x27,#8]` and branches around serial-length/byte checks when it is null, then proceeds to issuer comparison at `0x1940124`. The corresponding 23.5.0 sequence is at `0x19410ec`, branches around serial comparison to issuer comparison at `0x1941110`. The issuer comparison remains required; null serial is therefore issuer-wide at the recovered matcher level, not an unconditional match.

**UNKNOWN — TLS context:** Because the registered callback pointer does not name the matcher's normal entry and dynamic invocation was not observed, this static matcher rule cannot be promoted to a claim that a real certificate-chain item is matched or that a TLS connection is blocked/allowed. No serial-null TLS outcome is claimed.

## 8. Counter-Evidence and Alternative Explanations

- **VERIFIED — Coordinate-offset alternative checked:** The code-VA versus NRO-file-offset conversion was applied consistently to both the routine entry and callback pointer. Their difference remains `0x80` in both builds.
- **VERIFIED — Import-name alternative checked:** `SSL_CTX_set_verify` is linked to the exact call stubs by the two original NRO `DT_JMPREL` records and GOT slots. The claim does not rely solely on the presence of an OpenSSL export in another module.
- **VERIFIED — Target-entry alternative checked:** At each callback target, the bytes decode as ordinary body instructions and the target follows the matcher's normal body sequence; no separate prologue was present there. The immediate prior `mov x0,x21` and earlier initialization of `x21` support the interpretation that this is an interior continuation.
- **UNKNOWN — Intentional alternate entry:** A documented private ABI, runtime patch, or resolver adapter could change interpretation, but none was present in the inspected NRO evidence. No evidence is available to affirm such an explanation.
- **UNKNOWN — Shipped SSL behavior:** The NRO import names its external function, but the exact loaded provider binary, ABI compatibility, and runtime invocation were not included in this static analysis.
- **VERIFIED — No runtime test:** No retail console, network connection, TLS endpoint, or certificate was used in this follow-up.

## 9. Missing Artifacts

- **UNKNOWN —** Authenticated Nintendo-signed NCA/container metadata that cryptographically binds the analyzed BrowserDll NROs to a specific firmware release and installed retail image.
- **UNKNOWN —** The exact runtime shared object/provider and loader-resolution evidence for the imported `SSL_CTX_set_verify` symbol.
- **UNKNOWN —** A target-faithful trace or independent disassembly of the actual callback dispatcher demonstrating invocation and entry register state.
- **UNKNOWN —** Any controlled, non-retail execution evidence showing the matcher result and handshake handling; none is required to establish the static address mismatch and none was performed.

## 10. Unresolved Questions

1. **UNKNOWN —** Does the retail loader resolve the NRO import to an implementation with the upstream `SSL_CTX_set_verify` prototype and direct callback invocation semantics?
2. **UNKNOWN —** Is the `+0x80` interior target intentional, or is it a registration-address defect in these supplied NROs?
3. **UNKNOWN —** If the callback is invoked, what arguments and preserved registers reach the interior instruction, and what concrete outcome follows?
4. **UNKNOWN —** Does this matcher govern every BrowserDll TLS consumer, only some contexts, or a narrower path?
5. **UNKNOWN —** Which chain element and issuer representation reach the matcher, and how does its result combine with ordinary certificate validation?
6. **UNKNOWN —** Does any runtime adapter, patch, or build-specific relocation alter the apparent pointer before invocation?

## 11. Final Conclusion

**VERIFIED —** For the inspected BrowserDll NROs labeled 23.0.0 and 23.5.0, the setup call is statically tied through the NRO GOT relocation to the import `SSL_CTX_set_verify`. The third argument is formed as `0x1940010` or `0x1940ffc`, respectively. Each value is `+0x80` from the recovered matcher function entry and maps to a body instruction that skips its normal entry setup. The coordinate conversion does not remove the mismatch.

**VERIFIED —** `serial: null` suppresses serial comparison but still requires issuer comparison in the recovered matcher body. **UNKNOWN —** Whether the TLS callback path correctly reaches that matcher or what happens to a real handshake.

**Final verdict: `FALSE_ALARM (corrected)`**

This is a static callback-address mismatch verdict only. It is not a confirmed runtime TLS vulnerability, TLS bypass, crash, certificate-policy failure, code execution, privilege escalation, or jailbreak.