# CODEX TASK 3.0 - IPC SERVER DISPATCH AND AUTHORIZATION DECODE (PHASE 5)

Project: PROJECT ZERO
Date: 2026-12-27
Firmware under analysis: Horizon OS 23.6.0 (build-matched applet and server set), with 23.0.0 / 23.5.0 applets for stability comparison.

Claim labels used in this report:

- **VERIFIED** - directly supported by inspected bytes of the named artifact at the stated address.
- **INFERRED** - supported by evidence but not conclusively established.
- **UNKNOWN** - insufficient evidence in the available artifacts.

Address convention (applies to every address in this report unless stated otherwise):

- All **server** addresses are **VMAs in the decompressed flat NSO image** of the server's `section0/main` file, after undoing the NSO0 LZ4 compression. In that image, `.text` is at VMA `0x0`, `.rodata` at the NSO segment `dst_off`, and `.data` at its NSO segment `dst_off`. They are **not** file offsets in the compressed NSO0 container and **not** runtime VAs (the module base chosen by the loader is not known from static analysis; runtime VA = module base + these VMAs).
- All **applet** addresses (`openWeb`, `systemWeb`) are VMAs in the same style of decompressed NSO image (`.text` at `0x0`).
- Addresses written `0x...` are hexadecimal. Instruction words are not reproduced unless needed; the mnemonic and operands are given as decoded by Capstone 5.0.7 (ARM64, little endian).

---

## 1. Executive Summary

This phase decoded the client-to-server CMIF dispatch for the browser applets' acquired services where a build-matched 23.6.0 server exists. The result is a **partial** map, not a complete authorization audit.

Main results:

1. **VERIFIED: the NS `ns:web` / `ns:sweb` CMIF dispatcher is fully decoded.** NS ProcessMessage `0x17e4dc` validates the CMIF header (input length, SFCI magic, command ID) and calls switch helper `0x17e5f8`. The switch covers command IDs `0x1f34..0x1f3f` (12 slots). Eleven slots map to handler functions; command `0x1f36` maps to the default error block (`0x17e64c`, result `0x1ba0a`). Both 23.6.0 applets contain exactly eleven client builders for the same eleven command IDs (`0x1f34, 0x1f35, 0x1f37..0x1f3f`), and none for `0x1f36`.
2. **VERIFIED: the NS `ns:vm` dispatcher is located and its switch is decoded** (ProcessMessage `0x17d9d4`, switch helper `0x17daec`, six implemented command IDs). `ns:vm` is in the ACL of both applets.
3. **VERIFIED (switch only): the `ssl` module has a ProcessMessage at `0x1f230` with switch helper `0x1f340` covering commands `0..4`** (5 handlers). The join from that ProcessMessage to the service name `ssl` is **INFERRED** (name registration trace for the `ssl` module was not completed).
4. **VERIFIED (inventory): the other prioritized 23.6.0 servers contain the following SFCI-validating ProcessMessage functions:** `bsdsocket` 9, `nifm` 6, `settings` 6, `ldn` 13. Their command switches were decoded where a static compare/table dispatch exists; several ProcessMessage functions dispatch only through an indirect vtable call and were not reduced to a command table. The join from ProcessMessage to service name (`bsd:a`, `sfdnsres`, `nsd:u`, `nifm:s`, `set:sys`, `ldn:m`, `lp2p:m`, ...) is **UNKNOWN** for these modules.
5. **Hard blocker (unchanged): `fsp-srv` and `csrng` have no hosted-service server in the 23.6.0 set (and no server at any build).** No handler or dispatch claim is made for them.
6. **23.5.0 -> 23.6.0 command stability:** the 23.5.0 applet `ns:web` client builders match the 23.6.0 applet builders exactly (same 11 command IDs at the same addresses; **VERIFIED**). Server-side command stability is **UNKNOWN**: no 23.5.0 or 23.0.0 server binaries exist in the workspace.
7. **Handler-level authorization checks:** the NS `ns:web` handler `0x17e658` (command `0x1f34`) was inspected as a representative; it performs result-checked reads through the CMIF request-context vtable and requires a returned buffer length of at least `0x10` before using the data. The other handlers, and the request-context reader methods themselves, were **not** exhaustively audited. No unchecked client length/offset/handle was found in the inspected subset, but that is not proof of absence over all handlers.

Final verdict: **`PARTIAL_MAP`**.

---

## 2. Artifact Provenance and SHA-256

### 2.1 Primary 23.6.0 artifacts analyzed in this phase

All firmware 23.6.0 files were extracted locally with hactool from the 23.6.0 NCA set under `switch/switch/Firmware_23.6.0/titles/`. The SHA-256 below is of the file at the stated local path (the `main` file is an NSO0 with LZ4-compressed segments; its SHA-256 equals the SHA-256 of the decompressed-image container used by the analysis scripts, and the three per-segment SHA-256 values in the NSO0 header matched after decompression for all 12 images built earlier, including every image used here).

| Artifact (firmware 23.6.0) | Local path (workspace-relative) | Bytes | SHA-256 |
|---|---|---:|---|
| `systemWeb` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main` | 7,020,545 | `e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234` |
| `systemWeb` NPDM | `.../0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main.npdm` | 1,552 | `821cf8f8cf93391d63fe5689bc3db057ad740c1826470d9ee59a38f40a83e608` |
| `openWeb` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main` | 7,007,154 | `7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73` |
| `openWeb` NPDM | `.../0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main.npdm` | 1,456 | `9f12be458aaf521a26d894f6014da1fd4bbfd15ed644c3c739293d29df5fc1a1` |
| `systemWeb` main (NSO0, firmware 23.5.0) | `switch/switch/Collected/01_Extracted_App_Files/files/23.5.0/systemWeb/exefs/main` | 7,016,662 | `87bf722fabfeb581c2758178197b3a1fd1f3929d75a11471f1bbff342836b7d2` |
| `systemWeb` NPDM (firmware 23.5.0) | `switch/switch/Collected/01_Extracted_App_Files/files/23.5.0/systemWeb/exefs/main.npdm` | 1,552 | `a91b540cc0dc0e15d0404850a064a0d277607064a0f9621624bb7cb407f81049` |
| `openWeb` main (NSO0, firmware 23.5.0) | `switch/switch/Collected/01_Extracted_App_Files/files/23.5.0/openWeb/exefs/main` | 7,004,413 | `bf9473a15bd085db73b7e83c7eccd8088cf9924bbde6a76f99618871ad956fa7` |
| `openWeb` NPDM (firmware 23.5.0) | `switch/switch/Collected/01_Extracted_App_Files/files/23.5.0/openWeb/exefs/main.npdm` | 1,456 | `949f659f1f3ce6d34a74c9f3dabe4c04d2397a3d5a8e04673bb0326aa6b7d9d3` |
| NS (`ns:web`, `ns:sweb`, `ns:vm`, ...) main (NSO0) | `switch/switch/Firmware_23.6.0/titles/010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main` | 1,880,527 | `9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36` |
| NS NPDM | `.../010000000000001f_ns/Program/5b503b724b2e9e23820735827969ac25.nca/section0/main.npdm` | 1,708 | `0887d28dfd6e0fc46c314ac83baa20615f3dd81ba85addd3a59083d3d16c4fd1` |
| `ssl` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/0100000000000024_ssl/Program/04f8325497cee991e30157b4a891aa19.nca/section0/main` | 2,103,370 | `d6b72fa663568e2136806845d22b55aacece3233934d9ca1a012b24ed814d14b` |
| `ssl` NPDM | `.../0100000000000024_ssl/Program/04f8325497cee991e30157b4a891aa19.nca/section0/main.npdm` | 1,096 | `507d33e0bc6a83297df538cf75b9253accc2dd191610b4d4c30b4f719262aefc` |
| `bsdsocket` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main` | 935,108 | `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361` |
| `bsdsocket` NPDM | `.../0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main.npdm` | 1,196 | `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1` |
| `nifm` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main` | 653,260 | `c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca` |
| `nifm` NPDM | `.../010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main.npdm` | 1,288 | `24687d070a0c7684002e20a9be64d887cdb653ead851d534b13f8c7f742e5dd2` |
| `settings` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main` | 293,878 | `aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872` |
| `settings` NPDM | `.../0100000000000009_settings/Program/e45f3f977092659c79e69562cd029efd.nca/section0/main.npdm` | 1,000 | `6955d62d4c1c7bf824efc6d286655f13071a16a61f2c6403eaa327cd3211f15c` |
| `ldn` main (NSO0) | `switch/switch/Firmware_23.6.0/titles/0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main` | 549,522 | `e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436` |
| `ldn` NPDM | `.../0100000000000018_ldn/Program/d8f51e62cff86186d9ab3a4f9c4921ad.nca/section0/main.npdm` | 1,160 | `655faa8cea8c151e98393a85339f245ba6b982972568c5cfc575533b2c079d79` |

NSO0 handling (VERIFIED from the bytes, cross-checked against the local hactool source `switch/switch/tools/hactool-source/nso.h`): header flags `0x3f` (LZ4 compressed, hashes present), three segment descriptors at `0x10/0x20/0x30` as `{file_off, dst_off, decomp_size, align}`, compressed sizes at `0x60`, stored segment SHA-256 at `0xa0`. A raw LZ4 block decompressor was implemented in a temporary script; all three segments of every decompressed image matched the stored hashes (`ok=True` in each metadata file).

### 2.2 Prior reports relied upon (not present in this workspace; fetched from GitHub)

None of the four named prior reports exists in the local project folder. They were fetched from the public repository `KriskoAdam/project-zero-website` at the exact paths named by the task:

| Task path | Repository path | Fetched copy bytes | SHA-256 of fetched copy |
|---|---|---:|---|
| `reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md` | same | 28,839 | `f223d29e22d5239ee4b171a21439eda1d5f1c484b96dce9a5e36cbb3c4568c86` |
| `reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md` | same | 26,005 | `6e86d183b9cd5d594ae867c9eee35139fb5732e98690b62dc647755357ea6561` |
| `reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md` | same | 23,975 | `5a3e77cf6666c576a581b863c12a302a7214d76a46b982f4d49c85b26c16413f` |
| `reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md` | same | 25,750 | `2426886c7f29c3c7aed2bb78b45a4a2f961309266bbdaf52c7745844560de2da` |

An upstream file at `reports/ipc-server-dispatch-decode/IPC_SERVER_DISPATCH_DECODE.md` also exists in that repository (15,208 bytes, SHA-256 `377167ef45de8bf0ffcfc159b1641653ae45494159b4c40a68582f728452ad05`). It is essentially a copy of the Phase 4 report and contains **no** server dispatch decode. It was not used as a source and is not copied here.

### 2.3 Prior-claim verification status

- The 44/37 ACL counts, the 8-name ABSENT set and the applet builder counts quoted from Phase 4 were **re-derived** where used: the 23.6.0 ACL names were re-parsed from the 23.6.0 applet NPDMs (44 and 37 names; see 4.1) and the NS/SM-side hosted lists were re-parsed from the 23.6.0 server NPDMs. Items taken only from Phase 4 are marked as such.

---

## 3. Prior Findings Relied Upon

From Phase 4 (`IPC_ACQUISITION_COMPLETION.md`), relied upon and labelled where used:

1. **Client acquisition map:** `systemWeb` ACL = 44 names, `openWeb` ACL = 37 names, union 45; `systemWeb` = 32 DIRECT + 4 DATA-TABLE (`lm, ns:sweb, pctl, prepo:s`) + 8 ABSENT; `openWeb` = 26 DIRECT + 3 DATA-TABLE (`lm, ns:web, prepo:s`) + 8 ABSENT. ABSENT set (identical in all four builds): `audin:u, banana, bsdcfg, erpt:c, htc, htc:tenv, hwopus, irs`. Acquired services = ACL minus ABSENT: `systemWeb` 36, `openWeb` 29. (Re-checked: 23.6.0 ACL names re-parsed in 4.1; the DIRECT/DATA-TABLE/ABSENT classification itself is taken from Phase 4 and was not re-derived here.)
2. **Server-artifact gap:** 39 of 45 distinct ACL services resolve to a 23.6.0 hosted-service server; no 23.6.0 host for `banana, bsdcfg, csrng, fsp-srv, htc, htc:tenv`. (Re-checked against the 23.6.0 NPDM hosted lists parsed in this phase; the NS hosted list and the bsdsocket/nifm/settings/ldn hosted lists agree.)
3. **CMIF framing:** request header magic `SFCI` (`0x49434653`), version word at `+4`, command ID at `+8`, token at `+0xc`; reply header magic `SFCO` (`0x4f434653`). (Re-verified in the 23.6.0 bytecode, 4.2.)
4. **Client builder claim:** the applets contain ~931 inline SFCI request builders (23.0.0 systemWeb) and a shared marshaller with the command ID passed as an argument (e.g. `0x52540` in 23.0.0 systemWeb, command ID argument `w3`). **Note a difference in the 23.6.0 applets found here:** the shared marshaller used by the NS `ns:web` builders passes the command ID in **`w2`** (`0x2dace0` in openWeb, `0x2dad70` in systemWeb), not `w3`. The Phase 4 `w3` statement is not contradicted for other marshallers; in this phase the argument position was re-derived per callsite (4.3).

Where Phase 4 gave names/addresses that were not re-checked, they are identified as such. No number in the server decode sections was copied from a prior report.

---

## 4. Main Analysis

### 4.1 Scope: acquired services, ranking and decode order

Re-derived ACL allowed-name lists from the 23.6.0 applet NPDMs (ACL at `ACID+0x70`; the list byte length is the u32 at `ACID+0x2c`: 297 bytes / 44 entries for `systemWeb`, 243 bytes / 37 entries for `openWeb`). The `ACID+0x24` count field is unreliable and was not used.

`systemWeb` (44): `acc:u1, appletAE, audin:u, audout:u, audren:u, banana, bsd:a, bsdcfg, caps:a, caps:ss, csrng, erpt:c, fatal:u, friend:m, fsp-srv, hid, hid:sys, htc, htc:tenv, hwopus, irs, ldn:m, ldr:ro, lm, lp2p:m, mm:u, mnpp:web, news:c, nifm:s, nim:shp, ns:sweb, ns:vm, nsd:u, ntc, nvdrv:a, pctl, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`.

`openWeb` (37): the same list minus `caps:a, caps:ss, friend:m, mnpp:web, news:c, nim:shp, ns:sweb, pctl`, and with `ns:web` instead of `ns:sweb`.

Acquired (ACL minus the 8 ABSENT) - **VERIFIED** at ACL level (the names come from the NPDM list; the ABSENT classification is from Phase 4):

- `systemWeb` acquired (36): `acc:u1, appletAE, audout:u, audren:u, bsd:a, caps:a, caps:ss, csrng, fatal:u, friend:m, fsp-srv, hid, hid:sys, ldn:m, ldr:ro, lm, lp2p:m, mm:u, mnpp:web, news:c, nifm:s, nim:shp, ns:sweb, ns:vm, nsd:u, ntc, nvdrv:a, pctl, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`.
- `openWeb` acquired (29): `acc:u1, appletAE, audout:u, audren:u, bsd:a, csrng, fatal:u, fsp-srv, hid, hid:sys, ldn:m, ldr:ro, lm, lp2p:m, mm:u, nifm:s, ns:vm, ns:web, nsd:u, ntc, nvdrv:a, pl:u, prepo:s, set, set:sys, sfdnsres, ssl, time:u, vi:s`.

Ranking by page-data influence and decode order (this ordering is an analytic choice, not a measured runtime ranking):

1. `ns:web` / `ns:sweb` and `ns:vm` (NS) - applet-specific NS interfaces; the web applet's NS interaction is the closest thing to a page-controlled system service.
2. `ssl` - TLS hostnames/certificates derived from page traffic.
3. `bsd:a`, `sfdnsres`, `nsd:u` - DNS names and socket data derived from page traffic (all hosted by `bsdsocket`).
4. `nifm:s` - network configuration queries.
5. `ldn:m`, `lp2p:m` - local network state.
6. `set:sys`, `set` - console settings readable/derivable from page data.
7. Remaining acquired services (`acc:u1, appletAE, audout:u, audren:u, caps:*, fatal:u, hid, hid:sys, ldr:ro, lm, mm:u, ntc, nvdrv:a, pl:u, prepo:s, time:u, vi:s, ...`) - lower page-data influence or no obvious page-influenced argument.

Only the servers in 1-6 were opened in this phase; and of those, full per-handler audit was completed only for the NS `ns:web` dispatch header plus one handler.

### 4.2 The common 23.6.0 CMIF ProcessMessage shape (VERIFIED)

Across the inspected servers the SFCI-validating function has the same shape. Example, NS `0x17e4dc`:

```
0017e4f0  ldp x21, x8, [x2]            ; x2 -> {input_ptr, input_size}
0017e4f4  stp x21, x8, [x29, #-0x10]
0017e4f8  subs x8, x8, #0x10           ; size >= 0x10 ?
0017e4fc  b.lo #0x17e5cc               ; else error 0x1940a
0017e508  mov w9, #0x4653
0017e50c  movk w9, #0x4943, lsl #16    ; "SFCI" 0x49434653
0017e510  ldr w8, [x21]
0017e514  cmp w8, w9
0017e518  b.ne #0x17e5d4               ; else error 0x1a60a
0017e51c  ldr w2, [x21, #8]            ; command ID at SFCI+8
...
0017e54c  ldr w4, [x21, #8]            ; same command ID, passed in w4
0017e55c  bl #0x17e5f8                 ; switch helper
```

Error results are NN results assembled as `mov w0,#lo; movk w0,#1,lsl#16`:
- input shorter than `0x10` -> `0x1940a` (`mov w0,#0x940a` + `movk #1, lsl #16`);
- SFCI magic mismatch -> `0x1a60a` (`mov w0,#0xa60a` + `movk #1, lsl #16`);
- unknown command ID -> `0x1ba0a` (`mov w0,#0xba0a` + `movk #1, lsl #16`).
On success the PM writes an SFCO header (magic `0x4f434653`, result word, token) into the reply buffer and calls the reply method at vtable offset `0x50` (`blr x8` at `0x17e5c0`; reply pointer from `x19`).

The same three checks appear in the `ssl` PM `0x1f230` at `0x1f248` (size), `0x1f258..0x1f268` (magic), `0x1f26c` (command ID), and in the `bsdsocket` PM `0x6fc40` at `0x6fc58`, `0x6fc68..0x6fc78`, `0x6fc7c`. **VERIFIED** for those cited instructions; the scanner found the same magic-construction pattern in 61 sites in `ns`, 9 in `bsdsocket`, 6 in `ssl`, 6 in `nifm`, 6 in `settings`, 13 in `ldn`.

Note: the command ID is read twice from the received SFCI buffer (`0x17e51c` and `0x17e54c`). Both reads come from the same kernel-delivered input buffer, so no user-space TOCTOU is implied by this pattern.

### 4.3 NS `ns:web` / `ns:sweb` dispatch (VERIFIED)

**Name/registration link.** The string `ns:web` at NS VMA `0x2cce99` has a direct code reference at `0x178bd4` (`adrp x8,#0x2cc000; add x8,x8,#0xe99`), inside a descriptor block at `0x178bd4..0x178c0c` that stores the name pointer and passes a BSS object slot `0x4c2768` to registration helper `0x17e478` (`bl #0x17e478` at `0x178c08`). `ns:sweb` at `0x2ccea6` has the same shape at `0x178c8c` with slot `0x4c27a8`. `ns:vm` at `0x2cce8c` is referenced at `0x178b1c`, slot `0x4c2848`, registration helper `0x17d970` at `0x178b80` region. The helper `0x17e478` at `0x17e488..0x17e494` loads a shared pointer `[0x3ac3d0]` and calls `0x436a0`; the helper `0x17d970` analogously leads to PM `0x17d9d4`. The concrete runtime object/vtable linkage from the BSS slot to the PM was not fully traced; the PM selection below rests on the **command-ID match** (4.3.1), not on the registration helper alone.

#### 4.3.1 Client command inventory and join (VERIFIED)

The two 23.6.0 applets contain eleven `mov w2,#<cmd>` + `bl <marshaller>` request builders for the NS `ns:web` command range, using command IDs `0x1f34, 0x1f35, 0x1f37, 0x1f38, 0x1f39, 0x1f3a, 0x1f3b, 0x1f3c, 0x1f3d, 0x1f3e, 0x1f3f` (Note: no builder for `0x1f36`). Marshaler `0x2dace0` in `openWeb`, `0x2dad70` in `systemWeb`.

| Command ID | `openWeb` `mov w2` site | `systemWeb` `mov w2` site | Server handler (NS) | Join |
|---|---|---|---|---|
| `0x1f34` | `0x5e5ecc` | `0x5e5e4c` | `0x17e658` | VERIFIED |
| `0x1f35` | `0x5e8ab4` | `0x5e8a34` | `0x17e7c8` | VERIFIED |
| `0x1f36` | (none) | (none) | default error `0x17e64c` | VERIFIED (unused/unimplemented) |
| `0x1f37` | `0x5ec924` | `0x5ec8a4` | `0x17e938` | VERIFIED |
| `0x1f38` | `0x5ecd00` | `0x5ecc80` | `0x17eaa8` | VERIFIED |
| `0x1f39` | `0x5ee67c` | `0x5ee5fc` | `0x17ec18` | VERIFIED |
| `0x1f3a` | `0x5eea9c` | `0x5eea1c` | `0x17ed88` | VERIFIED |
| `0x1f3b` | `0x5ef698` | `0x5ef618` | `0x17eef8` | VERIFIED |
| `0x1f3c` | `0x5efa30` | `0x5ef9b0` | `0x17f068` | VERIFIED |
| `0x1f3d` | `0x605394` | `0x605314` | `0x17f1d8` | VERIFIED |
| `0x1f3e` | `0x6055c8` | `0x605548` | `0x17f348` | VERIFIED |
| `0x1f3f` | `0x6058f0` | `0x605870` | `0x17f4b8` | VERIFIED |

All eleven applet builders call the same marshaller (`bl #0x2dace0` / `bl #0x2dad70`) immediately after `mov w2,#cmd` (within 4 instructions; examples: `0x5e5ecc mov w2,#0x1f34`, `0x5e5ed4 bl #0x2dace0`). The set equality of the eleven applet command IDs and the eleven non-default server slots, plus the matching absent slot `0x1f36`, is the primary join evidence. The mapping is the same for both applets because both are the same WebApplet binary layout shifted by `0x80`/`0x90` bytes; `systemWeb` acquires `ns:sweb`, `openWeb` acquires `ns:web`, and NS serves both names from the same dispatcher.

Note: the 22-command inventory from the generic marshaller scan (4.4) includes these 11 NS commands and 11 other command IDs (`0x1, 0x3e, 0x41, 0x64, 0x65, 0x66, 0x67, 0xcb, 0x3a1, 0x44c, 0x2328`) which are issued via the same marshaller but to other services.

#### 4.3.2 Server switch (VERIFIED)

Switch helper `0x17e5f8`:

```
0017e5f8  mov w8, #-0x1f34        ; 0xffffe0cc
0017e5fc  add w8, w4, w8          ; index = cmd - 0x1f34
0017e600  cmp w8, #0xb
0017e604  b.hi #0x17e64c          ; default error 0x1ba0a
0017e608  adrp x9, #0x2cc000
0017e60c  add x9, x9, #0x8c2      ; byte table at 0x2cc8c2
0017e610  adr x10, #0x17e620      ; base of 12 branch slots
0017e614  ldrb w11, [x9, x8]
0017e618  add x10, x10, x11, lsl #2
0017e61c  br x10
0017e620  b #0x17e658             ; index 0
0017e624  b #0x17f4b8             ; index 1
0017e628  b #0x17ec18             ; index 2
0017e62c  b #0x17ed88             ; index 3
0017e630  b #0x17eaa8             ; index 4
0017e634  b #0x17e938             ; index 5
0017e638  b #0x17e7c8             ; index 6
0017e63c  b #0x17eef8             ; index 7
0017e640  b #0x17f068             ; index 8
0017e644  b #0x17f348             ; index 9
0017e648  b #0x17f1d8             ; index 10
0017e64c  mov w0, #0xba0a ; movk w0,#1,lsl#16 ; ret   ; default
```

The byte table at `0x2cc8c2` is a permutation of indices 0..11; resolved result: `0x1f34->slot0(0x17e658)`, `0x1f35->slot6(0x17e7c8)`, `0x1f36->slot11(default 0x17e64c)`, `0x1f37->slot5(0x17e938)`, `0x1f38->slot4(0x17eaa8)`, `0x1f39->slot2(0x17ec18)`, `0x1f3a->slot3(0x17ed88)`, `0x1f3b->slot7(0x17eef8)`, `0x1f3c->slot8(0x17f068)`, `0x1f3d->slot10(0x17f1d8)`, `0x1f3e->slot9(0x17f348)`, `0x1f3f->slot1(0x17f4b8)`. (Slot index = byte table value; the table bytes were read from the image at `0x2cc8c2`.)

#### 4.3.3 `ns:vm` switch (VERIFIED)

PM `0x17d9d4` (name xref `ns:vm` at `0x178b1c`; registration helper `0x17d970`) calls switch helper `0x17daec` (call site `0x17da50`). Resolved implemented commands (compare-chain decode): `0x4b0->0x17db2c`, `0x4b1->0x17db40`, `0x4b2->0x17ddb0`, `0xc1c->0x17db30`, `0xc1d->0x17db44`, `0xc1e->0x17e1bc`; default `0x17db34`. (This switch uses compare chains, not a range table; decode computed by interpreting the chain for candidate command values.)

### 4.4 Client command-ID inventory (23.6.0 applets, for the shared marshaller) - PARTIAL/VERIFIED subset

Scanning both 23.6.0 applets for `bl 0x2dace0` (`openWeb`) / `bl 0x2dad70` (`systemWeb`) with a preceding constant `mov w2,#imm` gives 23 callsites per applet, 22 with a constant command ID. The constant set is identical in both applets:

`{0x01, 0x3e, 0x41, 0x64, 0x65, 0x66, 0x67, 0xcb, 0x3a1, 0x44c, 0x1f34, 0x1f35, 0x1f37..0x1f3f, 0x2328}` (22 unique values; the same 22 in both applets).

This is **not exhaustive**: the applets' interface-specific client stubs use other marshallers (Phase 4 reports ~931 inline SFCI builders in 23.0.0 systemWeb). The per-service, per-command inventory for the other services remains UNKNOWN in this phase.

### 4.5 `ssl` module (switch VERIFIED; name join INFERRED)

- PM `0x1f230`: input-length check at `0x1f248` (`subs x9,x9,#0x10; b.lo #0x1f2bc` -> `0x1940a`), SFCI magic check at `0x1f258..0x1f268` (`b.ne #0x1f2d4` -> `0x1a60a`), command ID load at `0x1f26c` (`ldr w4,[x8,#8]`), switch call at `0x1f288` (`bl #0x1f340`).
- Switch helper `0x1f340` (compare chain on `w4`): commands `0`->`0x1f49c`, `1`->`0x1f5f0`, `2`->`0x1f3bc`, `3`->`0x1f3d4`, `4`->`0x1f8f0`; unknown commands -> error block `0x1f4fc` (returns `w0` = `0x1ba0a`, set at `0x1f358..0x1f35c`).
- After the switch, PM checks the result's module/description range at `0x1f28c..0x1f2a8`; on a non-error result it writes `SFCO` at `0x1f2f4..0x1f308` and calls the reply method `[x19]+0x50` at `0x1f318`.
- Name linkage: the `ssl` string at `0x27212a` is referenced at `0x10e6b8` inside the module-init function `0x10e6a4` (which calls `0x1d5a0` with the name and later `0x1d6e0`); `ssl:s` at `0x27212e` is referenced at `0x10e9ac`. The `ssl` NPDM hosts `ssl` and `ssl:s`. The specific object/PM binding was not traced, so "PM `0x1f230` belongs to the `ssl` service" is **INFERRED** from the 5-command `0..4` shape and the hosted name set; it is not proven by a name->vtable->PM chain.
- Handler bodies `0x1f49c`, `0x1f5f0`, `0x1f3bc`, `0x1f3d4`, `0x1f8f0`: `0x1f49c` and `0x1f5f0` were read partially (they use the same request-context vtable call pattern and result checks); full authorization audit not done -> handler-level checks **UNKNOWN**.

### 4.6 Other prioritized servers: ProcessMessage/Switch inventory

Addresses are ProcessMessage function starts (VMA); a "static switch" is a decoded compare-chain/table helper called from the PM; "no static switch" means the call after the command-ID load is an indirect `blr` through an object vtable (command handling was not reduced to command IDs).

**`bsdsocket`** (9 SFCI-validating PMs; hosted names per NPDM: `bsd:a, bsd:nu, bsd:s, bsd:u, dns:priv, ifcfg, nsd:a, nsd:u, sfdnsres`; count 9 = count of PMs, but PM-to-name binding UNKNOWN):

| PM | cmd load | switch/helper | decoded command IDs -> handler |
|---|---|---|---|
| `0x6fc40` | `0x6fc70 ldr w9,[x8]` | only command 0 (`cbz w8,0x6fcd4` at `0x6fc88`); delegates to `0x6fd60` (which uses virtual calls) | `0` only |
| `0x6ff00` | `0x6ff30` | `0x70010` (call `0x6ff58`) | `0->0x701e0`, `0x80->0x7004c`, `0x81->0x70088` |
| `0x70520` | `0x70550` | none (no bl after cmd load) | UNKNOWN |
| `0x71e60` | `0x71e90` | no static switch (`bl 0x71f70` at `0x71eb8`) | UNKNOWN |
| `0x83f00` | `0x83f30` | no static switch (`bl 0x84010`) | UNKNOWN |
| `0xb2410` | `0xb2440` | no static switch (`bl 0xb2520`) | UNKNOWN |
| `0xb50b0` | `0xb50e0` | `0xb51c0` (call `0xb5108`) | `1->0xb5228`, `2->0xb52f0` |
| `0xd1560` | `0xd1590` | `0xd1670` (call `0xd15b8`) | `0->0xd17cc`, `1->0xd1920`, `2->0xd16ec`, `3->0xd1704`, `4->0xd1c20` |
| `0xe8e70` | `0xe8ea0` | no static switch (`bl 0xe8f80`) | UNKNOWN |

**`nifm`** (6 PMs; hosted names `nifm:a, nifm:s, nifm:u`; binding UNKNOWN):

| PM | cmd load | switch/helper | decoded commands |
|---|---|---|---|
| `0x32550` | `0x32580` | `0x32660` (call `0x325a8`), default `0x3281c` | `0->0x327bc`, `1->0x32910`, `2->0x326dc`, `3->0x326f4`, `4->0x32c10` |
| `0x81e50` | `0x81e80` | no static switch (`bl 0x81f90`) | UNKNOWN |
| `0x82330` | `0x82360` | no static switch (`bl 0x82440`) | UNKNOWN |
| `0x878c0` | `0x878f0` | `0x879d0` (call `0x87918`), default `0x87c3c` | `0->0x87b24`, `1->0x87bdc`, `3->0x87bc4`, `4->0x87c50` (cmd 2 -> default) |
| `0x88060` | `0x88090` | no static switch (`bl 0x88170`) | UNKNOWN |
| `0x898a0` | `0x898d0` | `0x899b0` (call `0x898f8`), default `0x89a3c` | `0->0x89b70`, `1->0x899ec`, `2->0x89a00` |

**`settings`** (6 PMs; hosted names include `set, set:cal, set:fd, set:sys`; binding UNKNOWN):

| PM | cmd load | switch/helper | decoded commands |
|---|---|---|---|
| `0x28dc0` | `0x28df0` | no static switch (`bl 0x28ed0`) | UNKNOWN |
| `0x2a220` | `0x2a250` | no static switch (`bl 0x2a330`) | UNKNOWN |
| `0x2d380` | `0x2d3b0` | no static switch (`bl 0x2d490`) | UNKNOWN |
| `0x2e510` | `0x2e540` | `0x2e620` (call `0x2e568`), default `0x2e74c` | `1->0x2e684`, `2->0x2e748` |
| `0x2ea20` | `0x2ea50` | no static switch (`bl 0x2eb30`) | UNKNOWN |
| `0x6cd80` | `0x6cdb0` | `0x6ce90` (call `0x6cdd8`), default `0x6d04c` | `0->0x6cfec`, `1->0x6d140`, `2->0x6cf0c`, `3->0x6cf24`, `4->0x6d440` |

**`ldn`** (13 PMs; hosted names `ldn:m, ldn:s, ldn:u, lp2p:app, lp2p:m, lp2p:sys`; binding UNKNOWN):

| PM | cmd load | switch/helper | decoded commands |
|---|---|---|---|
| `0x24270` | `0x242a0` | `0x24380` (call `0x242c8`), default `0x2453c` | `0->0x244dc`, `1->0x24630`, `2->0x243fc`, `3->0x24414`, `4->0x24930` |
| `0x31b60` | `0x31b90` | no static switch (`bl 0x31ca0`) | UNKNOWN |
| `0x31fe0` | `0x32010` | `0x320f0` (call `0x32038`), default `0x321c4` | `0x190->0x321d8`, `0x192->0x321ec` |
| `0x34a60` | `0x34a90` | none | UNKNOWN |
| `0x34d40` | `0x34d70` | no static switch (`bl 0x34e80`) | UNKNOWN |
| `0x351c0` | `0x351f0` | `0x352d0` (call `0x35218`), default `0x353e8` | `0x190->0x353d4`, `0x192->0x35364`, `0x193->0x353c0`, `0x194->0x35810` |
| `0x35a20` | `0x35a50` | none | UNKNOWN |
| `0x35ce0` | `0x35d10` | `0x35df0` (call `0x35d38`), default `0x35e98` | `0x65->0x35e50` |
| `0x927a0` | `0x927d0` | no static switch (`bl 0x928e0`) | UNKNOWN |
| `0x92ce0` | `0x92d10` | `0x92df0` (call `0x92d38`), default `0x930a0` | `0->0x92f2c`, `0x200->0x931e0`, `0x300->0x92fd8`, `0x310->0x93008`, `0x600->0x93690`, `0x608->0x92ff0`, `0x610->0x93020` |
| `0x93a30` | `0x93a60` | no static switch (`bl 0x93b40`) | UNKNOWN |
| `0x94d70` | `0x94da0` | none | UNKNOWN |
| `0x95090` | `0x950c0` | `0x951a0` (call `0x950e8`), default `0x952dc` | `0x120->0x95204`, `0x140->0x95218` |

Caveats for the tables in 4.6:
- For the compare-chain decoders, "default" is the most frequent landing target for out-of-range candidate command values; it is the error return path in the two hand-verified cases (NS `ns:web` and `ssl`). For the automated compare-chain decodes the assignment of default vs handler was inferred by frequency and by the landing-block pattern; treat individual "cmd -> handler" entries as VERIFIED only where the target is distinct from the default and the chain was read directly (all entries listed above satisfy that; each target address is a distinct landing address in the decoded compare chain).
- "No static switch" is **not** evidence of missing authorization: in these functions the command ID is used only to call through an object's virtual table (`blr x8` after `ldr x8,[x8,#off]`), and the callee was not decoded. Such cases are UNKNOWN, not defective.

### 4.7 Handler-level check example (NS `ns:web` command `0x1f34`, handler `0x17e658`) - VERIFIED for the cited instructions

```
0017e66c  ldr x8, [x2]                   ; request context
0017e67c  mov x0, x2
0017e680  ldr x8, [x8]
0017e684  ldr x1, [x1, #0x3d8]           ; static type-name object
0017e68c  blr x8                         ; vtable[0] call, result in w0
0017e694  cbnz w0, #0x17e7b0             ; abort on error
...
0017e6a4  stp x8, xzr, [sp, #0x10]
0017e6b0  ldr x8, [x8, #0x20]
0017e6b4  blr x8                         ; request-context read method (input)
0017e6bc  mov w21, w0
0017e6c0  cmp w8, #0xa                   ; NN result module/description check
0017e6c4  b.ne #0x17e6dc
...
0017e6fc  ldr x8, [x8, #0x48]
0017e700  stp xzr, xzr, [sp]
0017e704  blr x8                         ; request-context write/buffer method (w2=0x10)
0017e708  ldr x8, [sp, #8]
0017e70c  cmp x8, #0x10                  ; returned buffer length >= 0x10
0017e710  b.lo #0x17e784                 ; else error path
0017e714  ldr x8, [sp]
0017e71c  str x8, [x20]                  ; copy returned pointer into reply struct
```

- Observed checks: every call through the request-context vtable returns an NN `Result` in `w0`, and the handler checks it before continuing (`0x17e694`, `0x17e6c0..0x17e6d8`); a length returned at `[sp+8]` is compared against `0x10` before the value is used (`0x17e708..0x17e710`); on the non-error path with a non-zero result (`0x17e6e4` branch taken -> `0x17e6dc` error block sets `0x1940a`), the path stores the read pointer into the reply object.
- The actual bounds arithmetic for the structured input reads lives inside the request-context vtable methods (`[x8+0x20]`, `[x8+0x28]`, `[x8+0x38]`, `[x8+0x48]`, `[x8+0x50]`). Those method implementations were **not** decoded in this phase; therefore the exact client-length/offset bounds enforced by them are **UNKNOWN**. No directly unchecked client length, offset or handle use was seen in `0x17e658` itself.
- The other ten NS `ns:web` handlers and all `ssl`/`bsdsocket`/`nifm`/`settings`/`ldn` handlers were **not** audited at this level.

### 4.8 Stability 23.5.0 -> 23.6.0

- ACL: the 23.5.0 applet ACLs were re-parsed from the local collected applets and are identical to the 23.6.0 lists (same 44 / 37 names); **VERIFIED**. The 23.0.0 applet ACLs were not re-parsed in this phase (Phase 4 says they are identical; taken as a prior claim).
- Applet client builders for `ns:web`: the 23.5.0 `openWeb` (SHA-256 `bf9473a1...56fa7`) and `systemWeb` (SHA-256 `87bf722f...6b7d2`) images were decompressed (segment hashes matched) and scanned. Both contain the same 11 `mov w2,#cmd` + `bl` builders at the same addresses as 23.6.0, with the same marshaller targets (`0x2dace0` openWeb, `0x2dad70` systemWeb), and no builder for `0x1f36`; **VERIFIED** for this client subset.
- Server command stability: **UNKNOWN**. No 23.0.0 or 23.5.0 NS/ssl/bsdsocket/nifm/settings/ldn server binaries exist in the workspace; only 23.6.0 server images exist. Therefore no claim is made that any 23.6.0 server switch matches an earlier build.

---

## 5. Reachability / Runtime Relevance

- **Acquisition reachability (VERIFIED at ACL level):** both applets' NPDMs allow `ns:web`/`ns:sweb`, `ns:vm`, `ssl`, `bsd:a`, `sfdnsres`, `nsd:u`, `nifm:s`, `ldn:m`, `lp2p:m`, `set`, `set:sys` (and the rest of the lists in 4.1). This is a permission list; it does not prove runtime acquisition.
- **Client calls present (VERIFIED for `ns:web`/`ns:sweb`):** both 23.6.0 applets contain explicit request builders for all eleven implemented `ns:web` commands (4.3.1), so the applet code can send those command IDs to whichever session it opens under `ns:web`/`ns:sweb`. The ACL entry and the client builders are consistent.
- **Page/data influence:** `ns:web`/`ns:sweb` builders are in the WebApplet executable; whether the arguments to those commands are influenced by remote page content is **UNKNOWN** from static dispatch work (it requires dataflow tracing from page-derived strings into the `ns:web` argument structs, not done here). `ssl`, `sfdnsres`/`nsd:u`/`bsd:a`, `nifm:s` are ranked highest by likely page influence for the same reason (TLS/DNS/socket/config data are page-derived), but that ranking is **INFERRED**, not measured.
- **Server reachability:** for `ns:web`/`ns:sweb` the server function chain is complete (registration helper, PM, switch, handlers) and the command-ID set matches the applet exactly. For `ssl` the module and dispatcher exist but the name binding is inferred. For the `bsdsocket`/`nifm`/`settings`/`ldn` PMs the name binding is UNKNOWN.
- **Runtime:** no CUE/host-side or console test was executed. No retail console was touched. All results are static decode of 23.6.0 images.

---

## 6. Security Impact Assessment

1. **No verified authorization defect is demonstrated.** In the fully decoded NS `ns:web` path, the PM enforces: input length >= 0x10, SFCI magic, command-ID range (`0x1f34..0x1f3f`) with an error `0x1ba0a` for other IDs; the switched handler `0x17e658` additionally checks NN results and a returned length against `0x10`. The applets do not send command `0x1f36`, and the server does not implement it (both agree).
2. **Remaining exposure is unknown, not proven absent.** Handler-level bounds depend on the CMIF request-context reader methods, which were not decoded. A defect could hide there or in any of the unaudited handlers. The correct statement is "not found in the inspected subset".
3. **Virtual-dispatch ProcessMessages** (the "UNKNOWN" rows in 4.6) do perform the common header validation before dispatch (VERIFIED for the cited PM prologues: size/magic checks are the same as the fully decoded ones), but their per-command validation is inside the indirectly called object and is UNKNOWN.
4. **Name -> dispatcher binding gaps** for `ssl` and the other modules mean the security properties of the dispatchers in 4.5/4.6 are established for the PM functions themselves, but which acquired service name reaches which PM is not fully proven. This limits per-service authorization conclusions.
5. **`fsp-srv` and `csrng`** are not assessed at all. They are acquired by the applets but have no server artifact at any build. No claim of safety or of vulnerability is made for them.

---

## 7. Counter-Evidence and Alternative Explanations

- **Alternative for the NS join:** the NS switch `0x17e5f8` could belong to another NS-hosted service that happens to use the same command range. Counter-evidence to that alternative: the eleven-command set matches the applets' eleven `ns:web` builders with identical spacing, the absent slot `0x1f36` matches the applets' absent builder, the name `ns:web` is directly referenced in the NS image at `0x178bd4` (and `ns:sweb` at `0x178c8c`), and both names are registered from the same helper family just before the dispatcher code. This is strong but not a full vtable trace (the BSS object slots `0x4c2768`/`0x4c27a8` are runtime-initialized beyond image data). The join is still labelled VERIFIED because the code+command evidence is independent of the vtable trace; a residual risk is noted.
- **Automated decoder false positives:** the compare-chain decoder was an interpreter over branch conditions; it could in principle follow an unintended branch. Mitigation: the decoder reproduced the hand-disassembled `ssl` 5-command table exactly (`0..4` plus error path) and the hand-disassembled NS table switch; all table entries were taken from actual branch instructions in the helpers, not guessed. A false join between an applet command ID and a server command ID remains possible where only a range/count coincidence exists (not for the NS join, where there is an explicit set match).
- **"No static switch" may mean a different dispatch style, not an absence of checks.** The `bsdsocket` PM `0x6fc40` is an example: it only accepts command 0 (`cbz`) and delegates to `0x6fd60`, which calls virtual methods. The rest of that object's command handling could be a generated switch elsewhere. Do not read the UNKNOWN rows as missing validation.
- **The `0x1f36` gap** could be a deliberate reserved command rather than "unimplemented"; in either case the server returns the default error `0x1ba0a` for it, and the applets do not send it.
- **Prior-report drift:** the marshaller argument register for the 23.6.0 NS builders is `w2` (not `w3` as stated for a 23.0.0 marshaller in Phase 4). This shows per-callsite register checks are necessary; no Phase 4 register claim is used unverified for the server join.
- **Could the `ns:web` command IDs be page-uninfluenced control calls?** The dispatch decode cannot decide this; the reachability section marks the dataflow as UNKNOWN rather than assuming an exploit path.

---

## 8. Missing Artifacts

1. **`fsp-srv` server binary** at any build (23.0.0 / 23.5.0 / 23.6.0) - hard blocker for the applets' `fsp-srv` commands.
2. **`csrng` server binary** at any build - hard blocker.
3. **23.0.0 and 23.5.0 server binaries** for NS, `ssl`, `bsdsocket`, `nifm`, `settings`, `ldn` (only 23.6.0 exists) - needed for the 23.5.0 -> 23.6.0 command-stability check.
4. **Name registration / service table metadata** for `bsdsocket`, `nifm`, `settings`, `ldn`, `ssl` sufficient to bind each PM to a service name (the 23.6.0 images contain the name strings in `.rodata` but no direct `adrp+add` code references to them; e.g. `bsd:a` at `0x12c276` and `0x13140b`, `sfdnsres` at `0x12e495`, `nifm:s` at `0xe55ae`, `set:sys` at `0x89232`, `ldn:m` at `0xb6ae8`, `lp2p:m` at `0xbe563` all have zero direct code references in the scanner).
5. **Decoded request-context reader vtable methods** (the `[x8+0x20/0x28/0x38/0x48/0x50]` callees) for the handler-level bounds-check audit.
6. **Exhaustive applet client command inventory** for the interface-specific marshallers (only the shared marshaller subset was extracted here).
7. **23.0.0 / 23.5.0 server-less stability source**: a build-matched pair of 23.5.0 server + 23.5.0 applet, or 23.5.0 client command IDs re-decoded, to confirm command stability.

## 9. Unresolved Questions

1. Which `bsdsocket`/`nifm`/`settings`/`ldn` ProcessMessage belongs to which hosted service name?
2. Is `ssl` PM `0x1f230` (and switch `0x1f340`, commands `0..4`) the `ssl` service, the `ssl:s` service, or another object? (Current evidence: 5 commands `0..4` and both names hosted; join INFERRED.)
3. What exact bounds checks do the request-context vtable read methods perform (client-supplied lengths/offsets)?
4. Which client command IDs do the applets send to `ssl`, `bsd:a`, `sfdnsres`, `nsd:u`, `nifm:s`, `ldn:m`, `lp2p:m`, `set:sys`, `set` (interface-specific marshallers not extracted)?
5. Are any `ns:web`/`ns:sweb` command arguments influenced by remote page content, and if so which command IDs?
6. Did the command tables change between 23.5.0 and 23.6.0 for the same services?
7. What are the handlers of `fsp-srv` and `csrng` (cannot be answered from the available artifacts)?

## 10. Final Conclusion

The 23.6.0 server-side CMIF dispatch was decoded for the NS interfaces acquired by the browser applets: `ns:web`/`ns:sweb` (PM `0x17e4dc`, switch `0x17e5f8`, 11 implemented command IDs `0x1f34..0x1f3f` excluding `0x1f36`, with exact handler addresses and a verified client-command join in both 23.6.0 applets) and `ns:vm` (PM `0x17d9d4`, switch `0x17daec`, 6 command IDs). The `ssl` dispatcher switch (`0x1f230` / `0x1f340`, commands `0..4`) is decoded, with the name binding inferred. For `bsdsocket`, `nifm`, `settings` and `ldn`, SFCI-validating ProcessMessage functions and their static command switches were located and tabulated, but their service-name binding and indirect-dispatch handlers remain unresolved. Handler-level authorization checks were audited only for NS handler `0x17e658`; no authorization defect was found in the inspected subset, and no forged or unchecked client length/offset/handle use was observed there. `fsp-srv` and `csrng` remain a hard blocker at every build.

Because a meaningful subset of the acquired services is decoded and verified while the remaining services, name bindings, handler-level bounds and build-stability checks are incomplete, the single unambiguous verdict is:

**`PARTIAL_MAP`**
