# CERT_CALLBACK_ABI_BEHAVIOR.md

**Task:** AI TASK 8.0 — CertBlocklist callback ABI and actual behavior
**Date:** 2026-12-28
**Method:** read-only static analysis of binary artifacts present in the supplied tree. No console, no emulator and no live TLS test was run.
**Overall verdict:** **PARTIAL**

- **CONFIRMED statically (23.0.0, 23.5.0, 23.6.0):** the `core_3` `webkit_wkc` SSL configuration path registers the certificate-check function itself as the `SSL_CTX_set_verify` callback. The callback pointer equals the function entry in NRO VA space (module offset). The entry is a normal AAPCS64 function prologue with `w0`/`x1` saved as the first two arguments and a 32-bit result returned in `w0`. The `oss_wkc` setter stores the mode and the callback pointer unchanged.
- **The earlier "+0x80 / interior entry" observation is a FALSE_ALARM.** It comes from comparing an address in the ELF wrapper's shifted address space with an address in the NRO image-offset space (Section 2).
- **NOT ESTABLISHED:** the caller-side contract in the linked TLS verifier (when the callback is invoked and how its return value changes verification). No runtime evidence exists here. The phrase "the callback runs in every mode" was not independently verified by this analysis.
- **Not a vulnerability finding.** No vulnerability, bypass, crash, exploit primitive, privilege escalation or jailbreak is claimed.

> Important scope note: the four named text inputs for this task were **not found** in the supplied tree. Their branches are marked **UNKNOWN**. See Section 1. No similarly named report was substituted. The binary evidence below was produced directly from the firmware/browser artifacts in the same supplied tree.

---

## 1. Named inputs and missing-input handling

Searched recursively under `C:\Users\ISS\Documents\firmware switch` for the exact filenames (and for the exact strings inside files). Result:

| Named input (as given in the task) | Status in supplied tree | Action |
|---|---|---|
| `reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md` | **ABSENT** (no file, no directory) | branch UNKNOWN; not substituted |
| `reports/cert-callback-invocation/CERT_CALLBACK_INVOCATION_EFFECT.md` | **ABSENT** (no file, no directory) | branch UNKNOWN; not substituted |
| `reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md` | **ABSENT** (no file, no directory) | branch UNKNOWN; not substituted |
| `RESEARCH_SUMMARY.md`, correction dated 2026-12-27 | The only matching summary in the tree is `Collected\07_ProjectZero_Git_Repository\RESEARCH_SUMMARY.md` (72,503 bytes, SHA-256 `1795167fcd5edb80dd3eb5316dee050aab1f480398816545d9d857d7d4952ff0`). Its header is `Last consolidated: 2026-12-16`; it contains **0** occurrences of `2026-12-27`. No 2026-12-27 correction was found. | correction UNKNOWN; not substituted |

Related but differently named reports exist in the tree (for example under `Collected/...`). They were **not** used as inputs or cited as evidence. Only the following were used as primary evidence:
- the extracted BrowserDll artifacts and their build-info files in `BrowserDll/BrowserDll_23.0.0`, `BrowserDll_23.5.0`, `BrowserDll_23.6.0`;
- the pre-existing unpacked NROs in `analysis/nro_unpacked/{23.0.0,23.5.0}/nro/netfront/core_3/Default/cfi_nncfi/`;
- the two ELF wrappers `analysis/webkit_peer/deep/core_3_{23.0.0,23.5.0}_webkit_wkc.elf` and the wrapper script `wrap_nro_elf.py` (used only to determine how the wrapper maps addresses);
- the NCA containers, for archive identity only.

Because the named reports are absent, any statement that depends on their contents remains **UNKNOWN**. The claims quoted in the task prompt were treated as claims to test, not as evidence.

---

## 2. Address conventions (required before any address claim)

Two conventions occur in this project and they differ by **0x80**:

1. **NRO VA (used in this report) = byte offset in the `.nro` file = offset from module base.**
   - The NRO header `NRO0` is at file offset `0x10`. The segment table at NRO header `+0x10` gives text offset `0x0`, size `0x1aa2000` (23.0.0), `0x1aa4000` (23.5.0), `0x1aa5000` (23.6.0).
   - The executable code bytes actually start at file offset `0x80`: verified byte-for-byte that `NRO[0x80:0x1aa2000]` equals the `.text` bytes of the 23.0.0 ELF wrapper (same check for 23.5.0).
   - The project's NRO loader maps NRO file offsets directly as offsets from module base (`horizon-compat/src/horizon_compat_runtime/nro.py`, `guest_base = base + segment.file_offset`). Therefore a file offset is the runtime image offset from module base. This report calls it **NRO VA**.
2. **ELF wrapper VA (`wrap_nro_elf.py`).** That script builds a one-section ELF with `.text` `sh_addr = 0` and `.text` data equal to `NRO[0x80:...]`. Therefore:
   - `ELF_VA = NRO_OFF - 0x80` and `NRO_OFF = ELF_VA + 0x80`.
   - An ELF-wrapper address `A` refers to the bytes at NRO offset `A + 0x80`.

**Why the old "+0x80" anomaly was a false alarm:**

At NRO 0x193c128 (23.0.0) the instruction is `adrp x2, 0x1940000`; the next instruction adds `#0x10`. At runtime, the instruction's address is `base + 0x193c128` (page `0x193c000`), so the formed address is `base + 0x1940010`. That is **NRO VA 0x1940010**, where the first word of the function entry is `0xd3409fd1`. 

When the same instruction is disassembled inside the ELF wrapper, its PC is named `0x193c0a8` (same 4 KiB page `0x193c000`), so the disassembler prints the same numeric value `0x1940010` as an **ELF VA**. But ELF VA `0x1940010` is NRO offset `0x1940090`, which is `0x80` bytes later and contains `0x940574dc  bl 0x1a9d400` (`X509_get_issuer_name`). That is the entire origin of the "pointer lies +0x80 inside the checker at a BL instruction" report. In the runtime-relative NRO VA space the pointer and the function entry are the same address.

Cross-check 23.5.0: entry NRO VA `0x1940ffc`, ELF-wrapper VA `0x1940f7c`; callback ELF VA `0x1940ffc` is `0x80` above the ELF-VA entry and is NRO `0x194107c`, the `bl X509_get_issuer_name` instruction. Same artifact.

---

## 3. Artifact identity

Root: `C:\Users\ISS\Documents\firmware switch\switch\switch`. All hashes are SHA-256 computed in this session (table copied from `artifacts.tsv` produced by `cert_callback_analysis/artifacts.mjs`).

### 3.1 Archive identity (BrowserDll data NCA containers)

| Build label | NCA file(s) | Size (bytes) | SHA-256 |
|---|---|---:|---|
| 23.0.0 | `BrowserDll – Candidate NCA Files for Comparison/6c9e6a19c7d6a8410c477e303fbc97ba.nca` and `Firmware/6c9e6a19c7d6a8410c477e303fbc97ba.nca` (identical) | 42,174,464 | `6c9e6a19c7d6a8410c477e303fbc97bad67e7576776e7f38c82919ec88db09a0` |
| 23.5.0 | `BrowserDll – Candidate NCA Files for Comparison/6634e64a79d54e6569f4b600f96e8eac.nca` and `Firmware-2/6634e64a79d54e6569f4b600f96e8eac.nca` (identical) | 42,067,456 | `6634e64a79d54e6569f4b600f96e8eac0a483b0170a8d52ce9b3a012c666fc3d` |
| 23.6.0 | `23.6.0/d1863a4995912558a765d9d5a8ebde15.nca` | 42,073,088 | `d1863a4995912558a765d9d5a8ebde159adbbb23e9f05f11bda06cbbe8e4677a` |

These are hashes of the supplied encrypted containers only. No signature/authenticity check was performed.

### 3.2 Internal build consistency (`buildinfo/buildinfo.dat`)

| Folder label | nup_version | revision | date | netfront_3 | netfront_0 | Size | SHA-256 |
|---|---|---|---:|---|---|---:|---|
| `BrowserDll_23.0.0` | 23.0.0 | 55481 | 2026-08-21 11:50 | 3.31.11 | 0.31.2 | 129 | `57598e286250ad84074cb69a3cc300801ff2d4872ff32733afa86d3a1b6b6a03` |
| `BrowserDll_23.5.0` | 23.5.0 | 56238 | 2026-10-26 22:47 | 3.31.18 | 0.31.5 | 129 | `d55983cc268291846a48689633b9427e11e6ee16c38b80fe994de9698911d034` |
| `BrowserDll_23.6.0` | 23.6.0 | 56242 | 2026-11-25 22:49 | 3.31.19 | 0.31.5 | 129 | `735787e07e55d76e81493db79083979b7c733c19a9a8996a6feace177e58a2ef` |

The embedded `nup_version` matches each folder label. This is internal consistency, not Nintendo authenticity and not console attribution.

### 3.3 NRO artifacts analyzed

| Artifact | Build / module | Size (bytes) | SHA-256 |
|---|---|---:|---|
| `webkit_wkc.nro.lz4` | 23.0.0 core_3 cfi_nncfi | 16,398,733 | `7b5472c04f5cd7997978bc1f3db7e72223038480a7a2e8881b313f17f606ec28` |
| `webkit_wkc.nro` (unpacked) | 23.0.0 core_3 cfi_nncfi | 34,672,640 | `dc479958895617558fc27893af5498d01719f68f9eda4c0693b3feb25792db9a` |
| `webkit_wkc.nro.lz4` | 23.5.0 core_3 cfi_nncfi | 16,406,094 | `fd2e7e163429bb66595cbd7e124110baa30ac3f4d3e518358c2b5b226d025295` |
| `webkit_wkc.nro` (unpacked) | 23.5.0 core_3 cfi_nncfi | 34,684,928 | `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892` |
| `webkit_wkc.nro.lz4` | 23.6.0 core_3 cfi_nncfi | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` |
| `webkit_wkc.nro` (decoded here) | 23.6.0 core_3 cfi_nncfi | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` |
| `oss_wkc.nro` (unpacked) | 23.0.0 core_3 cfi_nncfi | 8,572,928 | `ade3a61de0e54a8aab85e3b0f63968e2d56133b03bfd958d0fd4ad63c1567adf` |
| `oss_wkc.nro` (unpacked) | 23.5.0 core_3 cfi_nncfi | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `oss_wkc.nro.lz4` | 23.6.0 core_3 cfi_nncfi | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` |
| `oss_wkc.nro` (decoded here) | 23.6.0 core_3 cfi_nncfi | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` |
| `webkit_wkc.nro.lz4` | 23.6.0 core_0 cfi_nocfi | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8` |
| `webkit_wkc.nro` (decoded here) | 23.6.0 core_0 cfi_nocfi | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` |

Decoder validation: the local raw-LZ4 decoder (`cert_callback_analysis/lz4.mjs`) decoded the 23.0.0 and 23.5.0 `.nro.lz4` files to SHA-256 values that exactly match the pre-existing unpacked NROs listed above. The 23.6.0 `oss_wkc.nro` decoded here hashes identically to the 23.5.0 unpacked `oss_wkc.nro`. No other independent extractor was available for 23.6.0.

Authenticity/attribution: no Nintendo signature check was made. Extracted-file hashes establish file identity and internal cross-version consistency only. No physical console was used and no claim is made about which console runs these files.

---

## 4. Callback registration path (per build)

Search method: parsed NRO dynamic symbols and `DT_JMPREL` relocations (`nro_tools.mjs`); mapped the relocation GOT slot to its PLT stub by scanning the text for the stub's `adrp x16 / ldr x17,[x16,#imm]` sequence; scanned text for `BL` instructions targeting that stub (`scan_calls.mjs`). Each build has exactly **one** BL to the `SSL_CTX_set_verify` stub, inside a `core_3` `webkit_wkc` SSL_CTX configuration function that also calls `SSL_CTX_set_client_cert_cb`, `SSL_CTX_set_ex_data`, `SSL_CTX_get_verify_mode`, `SSL_CTX_set_verify_depth`, `SSL_CTX_get0_param`, `X509_VERIFY_PARAM_set_flags` and `SSL_CTX_get_cert_store`.

| Item | 23.0.0 | 23.5.0 | 23.6.0 |
|---|---|---|---|
| `SSL_CTX_set_verify` dynsym index (undefined/import) | 919 | 922 | 922 |
| GOT slot (JMPREL r_offset) | `0x20f4d60` | `0x20f7d78` | `0x20f8d78` |
| PLT stub (NRO VA) | `0x1a9d6d0` | `0x1a9f9e0` | `0x1aa0eb0` |
| PLT stub words | `f00032b0 f946b211 91358210 17958ec0` | `900032d0 f946be11 9135e210 179585fc` | `900032d0 f946be11 9135e210 179580c8` |
| `BL` call site (NRO VA) | `0x193c134` | `0x193d0c4` | `0x193e598` |
| `adrp x2` (NRO VA) | `0x193c128` | `0x193d0b8` | `0x193e58c` |
| `add x2,x2,#imm` (NRO VA) | `0x193c12c` `#0x10` | `0x193d0bc` `#0xffc` | `0x193e590` `#0x4d0` |
| **Callback pointer = `x2`** | **`0x1940010`** | **`0x1940ffc`** | **`0x19424d0`** |
| `x1` argument | `w0` from `SSL_CTX_get_verify_mode` | same | same |
| `x0` argument | `x20` = caller's `x1` = SSL_CTX | same | same |

Instruction evidence at the registration site (NRO VA; `; ->` labels are from the relocation-to-stub mapping):

23.0.0 (`setup_230.txt`):
```text
0x193c120  94058570  bl 0x1a9d6e0 ; -> SSL_CTX_get_verify_mode
0x193c124  2a0003e1  mov w1, w0
0x193c128  90000022  adrp x2, 0x1940000
0x193c12c  91004042  add x2, x2, #0x10
0x193c130  aa1403e0  mov x0, x20
0x193c134  94058567  bl 0x1a9d6d0 ; -> SSL_CTX_set_verify
```
23.5.0 (`setup_235.txt`):
```text
0x193d0b0  94058a50  bl 0x1a9f9f0 ; -> SSL_CTX_get_verify_mode
0x193d0b4  2a0003e1  mov w1, w0
0x193d0b8  f0000002  adrp x2, 0x1940000
0x193d0bc  913ff042  add x2, x2, #0xffc
0x193d0c0  aa1403e0  mov x0, x20
0x193d0c4  94058a47  bl 0x1a9f9e0 ; -> SSL_CTX_set_verify
```
23.6.0 (`setup_236.txt`):
```text
0x193e584  94058a4f  bl 0x1aa0ec0 ; -> SSL_CTX_get_verify_mode
0x193e588  2a0003e1  mov w1, w0
0x193e58c  90000022  adrp x2, 0x1942000
0x193e590  91134042  add x2, x2, #0x4d0
0x193e594  aa1403e0  mov x0, x20
0x193e598  94058a46  bl 0x1aa0eb0 ; -> SSL_CTX_set_verify
```
For each build the three arguments are the standard OpenSSL `SSL_CTX_set_verify(SSL_CTX *ctx, int mode, int (*cb)(int, X509_STORE_CTX *))`: `x0=ctx`, `x1=mode` (the value just obtained from `SSL_CTX_get_verify_mode`, passed through without any test or modification), `x2=callback`. There is no branch, compare or mode condition between `SSL_CTX_get_verify_mode` and `SSL_CTX_set_verify`.

Scope note: the `core_0` `webkit_wkc` variant contains no `SSL_CTX_set_verify` string/symbol in 23.0.0, 23.5.0 or the decoded 23.6.0 artifact, and no other core_3 module analyzed imports it (`oss_wkc` defines it). The registration path exists only in `core_3` `webkit_wkc`.

### 4.1 Registration acceptance inside `oss_wkc`

`SSL_CTX_set_verify` is a defined dynamic symbol in `oss_wkc`:

- 23.0.0 `oss_wkc.nro` NRO VA `0x3b2e18`, size `0xc` (`setter_230.txt`).
- 23.5.0 and 23.6.0 `oss_wkc.nro` NRO VA `0x3c3154`, size `0xc` (`setter_235.txt`; the 23.5.0 and 23.6.0 `oss_wkc` NRO SHA-256 are identical).

```text
0x3b2e18  b9018001  str w1, [x0, #0x180]
0x3b2e1c  f900d802  str x2, [x0, #0x1b0]
0x3b2e20  d65f03c0  ret
```
23.5.0/23.6.0 bytes are identical (`b9018001 f900d802 d65f03c0`) at `0x3c3154`. The setter stores the mode and stores the callback pointer **unchanged**; there is no callback-address adjustment, no indirection and no mode test.

---

## 5. Callback entry, prologue, argument registers and return

The callback pointer from Section 4 lands exactly at the first instruction of the checker function, right after the previous function's end marker `0xe7ffdefe`:

| Build | Callback pointer = entry (NRO VA) | Word before entry | First word at entry | Compared slice (entry .. entry+0x440, ends just before `ret`) | SHA-256 of that 0x440-byte slice |
|---|---:|---|---|---:|---|
| 23.0.0 | `0x1940010` | `0x194000c`: `e7ffdefe` | `0xd3409fd1` | `0x440` | `6754f018a39718d55b8c053483e716b01b634c88a3803a685c7f3bdc8a25b979` |
| 23.5.0 | `0x1940ffc` | `0x1940ff8`: `e7ffdefe` | `0xd3409fd1` | `0x440` | `f0c88c31c9e70e5dede0fc8bb44250e80eb711bb96791afc1b6e2de17a448b6e` |
| 23.6.0 | `0x19424d0` | `0x19424cc`: `e7ffdefe` | `0xd3409fd1` | `0x440` | `bce0ff079b5b4ac413674a3ec8fd934710762960cf5ddcf6db76d9ea9661ca3a` |

Note: the `ret` word is at entry+0x440 and is identical (`0xd65f03c0`) in all three builds. The full extent including `ret` is therefore 0x444 bytes; the hashes/comparisons above cover the 0x440 bytes before it (272 words).

23.0.0 entry and prologue (`fn_230.txt`; 23.5.0 and 23.6.0 have the same instructions shifted by the build offset — see Section 6):
```text
0x1940010  d3409fd1   (build-generated entry preamble word; 7-word preamble 0x1940010..0x1940028)
0x1940014  910003f0   add x16, sp, #0x0
0x1940018  9b127e31   (preamble word)
0x194001c  9ad14e11   (preamble word)
0x1940020  9b127e31   (preamble word)
0x1940024  9ad14ff1   (preamble word)
0x1940028  ca11a3de   (preamble word)
0x194002c  d101c3ff   sub sp, sp, #0x70
0x1940030  a9017bfd   stp x29, x30, [sp, #0x10]
0x1940034  f90013fb   str x27, [sp, #0x20]
0x1940038  a90367fa   stp x26, x25, [sp, #0x30]
0x194003c  a9045ff8   stp x24, x23, [sp, #0x40]
0x1940040  a90557f6   stp x22, x21, [sp, #0x50]
0x1940044  a9064ff4   stp x20, x19, [sp, #0x60]
0x1940048  910043fd   add x29, sp, #0x10
0x194004c  d0003d98   adrp x24, 0x20f2000
0x1940050  aa0103f4   mov x20, x1
0x1940054  f9406718   ldr x24, [x24, #0xc8]
0x1940058  2a0003f3   mov w19, w0
0x194005c  f9400308   ldr x8, [x24, #0x0]
0x1940060  f940b919   ldr x25, [x8, #0x170]
0x1940064  f9402b28   ldr x8, [x25, #0x50]
0x1940068  b40006a8   cbz x8, 0x194013c
0x194006c  f9405e95   ldr x21, [x20, #0xb8]
...
0x194008c  aa1503e0   mov x0, x21
0x1940090  940574dc   bl 0x1a9d400 ; -> X509_get_issuer_name
```

The seven-word preamble (`d3409fd1 910003f0 9b127e31 9ad14e11 9b127e31 9ad14ff1 ca11a3de`) is also generated around the return path (`0x1940434..0x194044c` in 23.0.0, immediately before `ret`). My decoder does not identify the exact mnemonic of the non-`add` words; they are quoted as raw instruction words only and their exact semantic role is **not asserted** here.

**Argument registers and calling convention (verified from instructions):**
- AAPCS64 user argument registers are `x0..x7`; the function reads `w0` (`mov w19, w0` at entry+0x48) and `x1` (`mov x20, x1` at entry+0x40) before writing either register. This is consistent with a C function `int f(int, pointer)`.
- `x20` (from `x1`) is used as the second-argument pointer: `ldr x21, [x20, #0xb8]`; `x21` is passed as `x0` to `X509_get_issuer_name`; `[x20, #0xb0]` is read and written as a 32-bit error/status value (`ldr w8, [x20, #0xb0]` at `0x19403dc`; `str w8, [x20, #0xb0]` at `0x19402d8`, where `w8` was set to `0x1b`; `str wzr, [x20, #0xb0]` at `0x19403ec`). This matches `X509_STORE_CTX *` as the second argument.
- `x19` is initialized from `w0` (the first argument; in the standard OpenSSL callback this is `preverify_ok`).
- Callee-saved `x19..x29` and `x30` are saved in the prologue and restored before return; the stack frame is `0x70` bytes, 16-byte aligned; there is no `x8` indirect result register and no floating-point return path. This is a normal 32-bit integer-return C function.
- Return: `0x2a1303e0 mov w0, w19` at entry+0x404 (23.0.0 `0x1940414`) followed by register restores and `ret` (`0xd65f03c0`) at entry+0x440 (23.0.0 `0x1940450`).

**Static return-value paths (23.0.0 addresses; 23.5.0/23.6.0 have identical instruction patterns at the addresses listed in Section 6):**

| Instruction | Location (23.0.0 NRO VA) | Effect on `w19` (return value) |
|---|---|---|
| `mov w19, w0` | `0x1940058` (entry+0x48) | initialized to first argument `w0` (`preverify_ok` in the OpenSSL API) |
| `mov w19, wzr` | `0x19402d4` | sets return value to 0 |
| `mov w19, wzr` | `0x19403c8` | sets return value to 0 |
| `movz w19, #0x1` | `0x19403e8` | sets return value to 1 (also followed by `str wzr, [x20, #0xb0]`) |
| `mov w19, wzr` | `0x19403fc` | sets return value to 0 |
| `mov w19, wzr` | `0x1940410` | sets return value to 0 |
| `mov w0, w19` | `0x1940414` | puts `w19` in the return register |

So the function either returns the incoming `preverify_ok` unchanged or forces the result to `0` or `1` on specific static paths. It never returns a negative literal in these paths. The function also calls OpenSSL certificate functions (`X509_get_issuer_name`, `X509_NAME_get_text_by_NID`, `X509_get_serialNumber`), consistent with evaluating issuer/serial data of a certificate obtained from the `X509_STORE_CTX`.

**Effect on verification (caller contract):**
- The standard OpenSSL verify-callback contract is: return `1` to continue verification, `0` to fail verification, `<0` for a specific error. Under that documented contract, this function returning `0` rejects the certificate chain and returning `1` continues it.
- **Not established here:** the actual invocation site and return handling inside the Nintendo `oss_wkc` TLS verifier were not traced. We did not locate or verify the loop that calls the stored callback pointer, its order, or whether it is reached for every verification mode. Therefore:
  - "callback is invoked for every mode / every chain element" = **UNKNOWN / NOT TESTED** here;
  - "the callback return value is interpreted by the OpenSSL caller as accept/reject" = **INFERRED from the documented OpenSSL API contract**, not proven by disassembly or runtime test of the Nintendo caller;
  - no handshake success/failure, crash or bypass was observed or claimed.

What *is* verified statically about mode handling: the registration code passes the mode from `SSL_CTX_get_verify_mode` to `SSL_CTX_set_verify` unchanged, without any mode test; the setter stores both `w1` and `x2` unconditionally and returns. Precisely, this proves "no mode test at registration time", not the verifier's runtime invocation policy.

---

## 6. Comparison across builds

**23.0.0 → 23.5.0 checker function** (compared slices of 0x440 bytes from each entry; `ret` at entry+0x440 is identical): 36 of 272 words differ. Classification (`classify_diffs.mjs`): `ADRP->ADRP:7, LDR->LDR:1, ADD->ADD:6, BL->BL:22`. Every differing word is an address-bearing instruction whose immediate/displacement changed; no ALU opcode, branch kind, load/store kind, register allocation or return-path structure changed. Function SHA-256 values are in Section 5.

**23.5.0 → 23.6.0 checker function** (compared slices of 0x440 bytes from each entry; `ret` at entry+0x440 is identical): 27 of 272 words differ. Classification: `ADD->ADD:6, BL->BL:21`. All changing words are PC-relative/address immediates caused by the layout shift (entry moved `+0x14d4`, `.text` grew `0x1000` bytes). No instruction kind or control-flow change. The entry and return instruction patterns are identical; return-related addresses:

| Event | 23.0.0 | 23.5.0 | 23.6.0 |
|---|---:|---:|---:|
| `mov w19, w0` | `0x1940058` | `0x1941044` | `0x1942518` |
| `mov w19, wzr` (first) | `0x19402d4` | `0x19412c0` | `0x1942794` |
| `movz w19, #1` | `0x19403e8` | `0x19413d4` | `0x19428a8` |
| `mov w0, w19` | `0x1940414` | `0x1941400` | `0x19428d4` |
| `ret` | `0x1940450` | `0x194143c` | `0x1942910` |

**23.6.0 vs 23.5.0 module-level facts:**
- `oss_wkc.nro` is byte-identical between 23.5.0 and 23.6.0 (same SHA-256 `59ce5118...`), so the setter and the whole OSS SSL module are unchanged.
- `webkit_wkc.nro` differs (23.6.0 is `+0x1000` bytes), the callback call site moved from NRO `0x193d0c4` to `0x193e598`, the callback entry moved from `0x1940ffc` to `0x19424d0`, and the checker logic is unchanged apart from address encodings.
- 23.0.0 vs 23.5.0: the `oss_wkc` setter bytes are identical (`b9018001 f900d802 d65f03c0`), only its location and the module layout differ.

**Security-relevant behavior conclusion:** within the analyzed callback registration path and checker function, no meaningful behavior change was found between 23.0.0, 23.5.0 and 23.6.0. All observed deltas are address/layout encodings. This is a static comparison limited to these functions; it is not a verdict on the rest of the modules.

---

## 7. Address crosswalk (small)

All values are **NRO VA** unless the column says **ELF VA**. ELF VA values are wrapper VAs from `wrap_nro_elf.py` semantics (`ELF_VA = NRO_VA - 0x80`; no 23.6.0 wrapper exists, so "ELF-equivalent" is a derived value for comparison only).

| Item | 23.0.0 NRO VA | 23.0.0 ELF VA | 23.5.0 NRO VA | 23.5.0 ELF VA | 23.6.0 NRO VA | 23.6.0 ELF-equivalent |
|---|---:|---:|---:|---:|---:|---:|
| `adrp x2` in setup | `0x193c128` | `0x193c0a8` | `0x193d0b8` | `0x193d038` | `0x193e58c` | `0x193e50c` |
| `add x2,x2,#imm` in setup | `0x193c12c` | `0x193c0ac` | `0x193d0bc` | `0x193d03c` | `0x193e590` | `0x193e510` |
| `bl SSL_CTX_set_verify` | `0x193c134` | `0x193c0b4` | `0x193d0c4` | `0x193d044` | `0x193e598` | `0x193e518` |
| callback pointer value | `0x1940010` | — | `0x1940ffc` | — | `0x19424d0` | — |
| **function entry** | **`0x1940010`** | `0x193ff90` | **`0x1940ffc`** | `0x1940f7c` | **`0x19424d0`** | `0x1942450` |
| function prologue `sub sp,sp,#0x70` | `0x194002c` | `0x193ffac` | `0x1941018` | `0x1940f98` | `0x19424ec` | `0x194246c` |
| wrapper-ELF alias of pointer (misleading) | `0x1940090` | `0x1940010` | `0x194107c` | `0x1940ffc` | `0x1942550` | `0x19424d0` |
| `SSL_CTX_set_verify` PLT stub | `0x1a9d6d0` | `0x1a9d650` | `0x1a9f9e0` | `0x1a9f960` | `0x1aa0eb0` | `0x1aa0e30` |
| GOT slot (JMPREL) | `0x20f4d60` | — | `0x20f7d78` | — | `0x20f8d78` | — |
| setter in `oss_wkc` | `0x3b2e18` | — | `0x3c3154` | — | `0x3c3154` | — |

The "wrapper-ELF alias of pointer" row shows what the old analysis read: `ELF VA 0x1940010` corresponds to bytes at NRO `0x1940090` (`bl X509_get_issuer_name`). The actual function entry for the pointer value `0x1940010` is at NRO `0x1940010` (`d3409fd1`); the old report's `0x193ffac` was the `sub sp` instruction **after** the 0x1c-byte entry preamble. In 23.5.0 the ELF-VA distance between entry (`0x1940f7c`) and callback-as-ELF-VA (`0x1940ffc`) is exactly `0x80`; that is the origin of the false "+0x80" conclusion.

---

## 8. Claims that must remain withdrawn

1. **"The `SSL_CTX_set_verify` callback points inside the certificate checker body / is offset +0x80 from the function entry / enters at `bl X509_get_issuer_name` / skips the prologue and setup."** — **WITHDRAWN (FALSE_ALARM).** It mixed ELF-wrapper VA with NRO VA. In NRO VA the pointer equals the function entry in all three builds. Do not revive.
2. **"The callback entry would crash / skip the certificate check / cause handshake failure or a verification bypass."** — **WITHDRAWN.** No evidence supports it; no runtime fault or skip was shown. Do not revive the skipped-check/crash theory.
3. **"The callback ABI is invalid for OpenSSL."** — **WITHDRAWN.** The static ABI (args `w0`/`x1`, 32-bit return in `w0`, callee-saved registers, normal prologue) is consistent with the OpenSSL verify-callback signature.
4. **"The callback runs in every verification mode" as a proven binary fact.** — **NOT VERIFIED HERE.** Registration does not test mode and the setter stores both fields unconditionally, but the caller's invocation policy was not traced. Keep this as an open item until caller analysis or benign runtime test establishes it.
5. **Any vulnerability, exploit primitive, privilege escalation, sandbox escape, TLS bypass or jailbreak claim** — **NOT PROVEN.** No such claim is made.
6. **Any conclusion that depends on the three named report files or a 2026-12-27 correction in `RESEARCH_SUMMARY.md`** — **UNKNOWN**, because those exact input documents are absent from the supplied tree.

---

## 9. Unknown / not tested / counter-evidence

- **Missing source inputs:** the three named report files and the 2026-12-27 correction text are absent (Section 1). Anything only in those documents is unknown.
- **Caller contract:** the TLS verifier in `oss_wkc` that loads the stored callback pointer and invokes it was not found/traced here. Actual invocation order, mode gating, and interpretation of the return value in the Nintendo fork are unknown. Only the documented OpenSSL callback contract supports the 1/0/-1 interpretation.
- **Runtime:** no console, emulator, handshake or TLS test was run; no runtime log exists. Every behavioral statement is static.
- **Preamble:** the exact mnemonic/semantics of the non-`add` words of the entry/exit preamble are not decoded here; raw words are shown. Its role as a build-generated entry/exit preamble is an inference from placement, not a decoded proof.
- **Nintendo authenticity / console attribution:** not verified. Only container/file hashes, build-info version strings and cross-version consistency were checked.
- **Counter-evidence sought:** I looked for any conflicting instruction at the callback target and found the function-entry preamble at the exact target and the `bl X509_get_issuer_name` only at target+0x80 in NRO space (the ELF-alias address). No evidence against the entry/ABI findings was found.

---

## 10. Plain-language summary

The browser's SSL setup asks OpenSSL for the current verification mode and then registers one function as the certificate verify callback. The registered address is exactly the start of that function in the firmware module. The first instructions are a normal function prologue that keep the two callback arguments: an integer result and a pointer to the certificate-verification context. The function returns a 32-bit integer, either passing the original "pre-verified OK" value through or forcing it to 0 or 1 on specific paths. The older idea that the pointer pointed "+0x80 inside" the function came from reading the disassembly of an ELF wrapper that shifts every address by 0x80; it is not a real anomaly. The three builds (23.0.0, 23.5.0, 23.6.0) contain the same callback logic, with only address encodings changed. What remains unproven is what the OpenSSL verifier inside the module actually does when it calls the callback and how it uses the return value; that was not traced or tested here. The named reports and correction this task referred to were not present, so any claim that depends on them is marked unknown.

---

## 11. Self-review checklist

| # | Requirement / self-review question | Status | Evidence |
|---|---|---|---|
| 1 | Reconstruct callback registration and invocation path for 23.0.0, 23.5.0, 23.6.0 separately | **PARTIAL** (registration + entry + function statically reconstructed in all 3; verifier invocation site not traced) | Sections 4–5; `setup_230/235/236.txt`, `fn_230/235/236.txt`, `setter_230/235.txt`; unscanned caller in `oss_wkc` = UNKNOWN |
| 2 | Verify callback pointer, function entry, prologue, call convention, argument registers, return semantics and address translations with instruction-level evidence | **DONE (static)** | Sections 2, 4, 5, 7; ADRP/ADD and BL words; `d3409fd1` at the exact pointer; prologue words; `mov w19,w0` / `mov w20,x1`; `mov w0,w19` … `ret`; per-build address table |
| 3 | Explain callback return-value effect; mark unknown where caller contract is not established | **DONE with UNKNOWN marked** | Section 5: static return paths listed; caller's 1/0/<0 interpretation marked INFERRED (documented OpenSSL contract), actual invocation/effect marked UNKNOWN/NOT TESTED |
| 4 | Compare builds for meaningful security-relevant behavior changes | **DONE (within analyzed functions)** | Section 6: 36/272 and 27/272 differing words, all ADRP/ADD/BL/LDR address encodings; no opcode/control-flow change; `oss_wkc` 23.5.0 = 23.6.0 byte-identical |
| 5 | Produce small address crosswalk table and list of withdrawn claims | **DONE** | Sections 7 and 8 |
| 6 | Required verdict ABI_CONFIRMED / PARTIAL / UNKNOWN | **PARTIAL** stated at top | Static ABI + entry + registration confirmed; caller contract/runtime and missing inputs prevent full ABI_CONFIRMED |
| 7 | Work only from named reports/artifacts; absent input → stop branch, mark UNKNOWN, no substitution | **DONE** | Section 1: exact names searched, three absent, RESEARCH_SUMMARY present without 2026-12-27 correction; no similarly named report cited; binary artifacts analyzed directly are the firmware/browser artifacts, clearly separated from the absent reports |
| 8 | Record filename, build label, byte size and SHA-256; distinguish identity/consistency/authenticity/console | **DONE** | Section 3 tables; authenticity/console limits stated in 3.3 and 9 |
| 9 | State address convention for every address; do not mix conventions | **DONE** | Section 2; every table labels NRO VA vs ELF VA; derived 23.6.0 ELF-equivalent marked as derived |
| 10 | Cite report section, path, hash, instruction, test or log for every material claim | **DONE** | Sections 3–7 cite artifact hashes, instruction words/addresses and log files in `cert_callback_analysis/` (hashes of logs below) |
| 11 | Separate VERIFIED / INFERRED / NOT TESTED / UNKNOWN; include counter-evidence and missing prerequisites | **DONE** | Labels in Sections 5, 8, 9 |
| 12 | Do not infer vulnerability from pattern; no crash/exploit/privesc/jailbreak claim without evidence chain | **DONE** | Sections 8, 9; top verdict has no vulnerability claim |
| 13 | No destructive console testing, no unauthorized targets, no access-control bypass; runtime checks benign and project-owned only | **DONE (no runtime at all)** | Method line; no console or network target used |
| 14 | Deliver named Markdown report + supporting tables/scripts/logs | **DONE** | This file + `cert_callback_analysis/` (scripts, logs, `artifacts.tsv`, registry source `wrap_nro_elf.py` was only read) |
| 15 | Short plain-language summary and self-review at end | **DONE** | Sections 10–11 |
| 16 | Global self-review point 2: did I analyze the binaries myself, not copy claims? | **DONE** | Yes: all instruction words, addresses, diff counts and hashes were produced by the scripts in this session from the NRO/ELF files. I did not read or copy the absent named reports. The only borrowed structural fact is the existence/format of the ELF wrapper, which I read in `analysis/webkit_peer/deep/wrap_nro_elf.py` and re-verified against the ELF bytes. |
| 17 | Global self-review point 3: verdict matches evidence; use UNKNOWN/PARTIAL where missing | **DONE** | PARTIAL, not ABI_CONFIRMED, because caller contract/runtime and named sources are missing |
| 18 | Global self-review point 4: fix what can be fixed; list what cannot openly | **DONE** | Corrected own decoder bugs found during analysis (signed-mask comparisons, STP/LDP imm7 bits, MOVZ naming) and re-ran all evidence dumps; remaining gaps listed in Section 9 |

**Supporting files in this workspace** (`cert_callback_analysis/`): `nro_tools.mjs`, `probe.mjs`, `scan_calls.mjs`, `ds.mjs`, `lz4.mjs`, `compare_fn.mjs`, `classify_diffs.mjs`, `artifacts.mjs`, `parse_elf_nro.mjs`; logs/tables: `artifacts.tsv`, `setup_230.txt`, `setup_235.txt`, `setup_236.txt`, `fn_230.txt`, `fn_235.txt`, `fn_236.txt`, `setter_230.txt`, `setter_235.txt`, decoded NROs `webkit_wkc_23.6.0.nro`, `oss_wkc_23.6.0.nro`, `webkit_wkc_core0_23.6.0.nro`. Selected log SHA-256 values from this session: `fn_230.txt` `e8e5237899c2cdc58ee9d35b1c02de8f1b2a80f1224ebc371e5ac58a3cc02d7a`; `fn_235.txt` `61edd18cff0eb168ee0644f0e31da54951c139322a4a8602f96236f2faec325f`; `fn_236.txt` `c1d1c80c32d48cde8bf59330b31ed603ef9af6296257028e08bb65112d316c05`; `setup_230.txt` `9636fca608713e10c6b02ae79e8cabbb4ac24e2b920f2a887e920108289ea256`; `setup_235.txt` `ca5ea56265279a60f30d44505512ec411755e157394f5d6ffded4099771030e4`; `setup_236.txt` `e8a3b3417a3e56ea42e81384136f6bbd7e821fd05d2c84585e77222f7eb2cd60`; `setter_230.txt` `b6e566886db68d5cb5fcac0c904f5fc68554c774e9a12540233d3425a8517c10`; `setter_235.txt` `27ceb5dbb91f1f19f07e776d1601c33da025c6105c128e33c9af1304aec9e71d`; `artifacts.tsv` `f2b864f609dead186c8fac396f21d4047649c165249d0be60df849eaf69ec599`.
