# BSDSOCKET Zero-Length Descriptor Provenance

**Scope:** Read-only provenance review for bsdsocket command IDs `0x1d` and `0x1e`, based only on the three exact reports named in the task and their cited evidence. No IPC was sent; no hardware or emulator was tested.  
**Verdict:** **UNKNOWN / PARTIAL.** I independently verified the server-side descriptor retrieval and first-byte read in the local 23.6.0 binary. Descriptor construction, vtable method behavior, HIPC descriptor kind/direction encoding, mapping, ownership, and kernel acceptance are not established. No vulnerability or runtime outcome is claimed.

## Plain-language summary

Both server wrappers obtain a two-qword `{ptr,len}` descriptor through a request-context vtable call at `+0x10`, then pass it to their implementation. The supplied reports identify the handler call sites and report static disassembly of the 23.6.0 bsdsocket NSO0. They do **not** identify the exact vtable implementation behind `+0x10`, a build-matched client-side builder for either command, or the kernel/IPC code that validates and maps the descriptor.

Inside both implementations, a zero length sets a bounds base register to zero without an explicit rejection branch. The code then loads one byte through the original pointer before the count check. This proves an instruction ordering only. Whether zero length can arrive there, and whether a null or unmapped pointer can be present or read, remains **UNKNOWN** because the producer, context method, and kernel mapping contract are missing.

Zero total message size, zero in-line payload, zero descriptor length, and zero iovec/message count are distinct cases. Rejection of the first two does not establish rejection or acceptance of the latter two.

## 1. Evidence inputs and identity

The requested canonical paths were present and read. Their local sizes and SHA-256 values are:

| Artifact | Build / scope | Bytes | SHA-256 |
|---|---|---:|---|
| `reports/bsdsocket-zero-length-rejection-observability/BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md` | Phase 3 report; Horizon OS 23.6.0 | 26,466 | `33f472d540c3541e2f644ee623d3c4724774e065d69ddd6e16ce05e52e284812` |
| `reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` | Descriptor contract report; 23.6.0 server analysis | 32,114 | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` |
| `reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` | Retail path report; 23.6.0 server / applet evidence | 41,368 | `f3ea96c2d55a4857ebf59a9604b747ca3af3114f3a905a4b9baea523ea5803fd` |

I independently extracted and analyzed the named 23.6.0 program artifact with the local hactool and Ghidra installations. The source NCA is `switch/switch/23.6.0/13e72855720adedf9ebdcf88a22f1e9d.nca`, 943,616 bytes, SHA-256 `13e72855720adedf9ebdcf88a22f1e9dd27cc5199a20f11dd81bd38988fe2b14`. hactool extracted `section0/main` (NSO0 flags `0x3f`), 935,108 bytes, SHA-256 `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`, build ID `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000`, and `main.npdm`, 1,196 bytes, SHA-256 `802d4487d3d37399a3027149e57b1bb2e4d0708eb55bcea96622e016bc82dfe1`. hactool reported NPDM title name `bsdsocket`, title ID `0100000000000012`, NPDM version `23.5.0-256`, and SDK version `23.3.0.0`; those metadata fields are recorded separately from the firmware directory label 23.6.0. hactool’s NSO decompression output retains the NSO header and section placement; I assembled the uncompressed sections at their declared memory offsets into a zero-filled flat image, 1,744,896 bytes, SHA-256 `d7e23615a92cbe6c644bf6c1bfad70c8ac9a1bf7838b0b3d29fab1dffda5d4dd`. Ghidra 12.2 headless analyzed that flat image as `AARCH64:LE:64:v8A` with base address zero. Ghidra instruction listing/decompilation and a Capstone 5.0.7 instruction check confirmed the cited server instruction sequence. See the supporting script and log listed in §8.

| Identity question | Status | Evidence / limit |
|---|---|---|
| Archive/file identity | **VERIFIED locally** | NCA, extracted NSO0, NPDM, three report sizes/hashes and locally assembled flat image are recorded in §1. |
| Internal build consistency | **VERIFIED locally** | hactool reported build ID and section layout; flat-image section placement was assembled from NSO headers and Ghidra imported it at base zero. |
| Nintendo authenticity | **NOT TESTED** | No signature/certificate verification evidence in the three reports. |
| Physical-console attribution | **UNKNOWN / NOT TESTED** | No console capture or runtime log. |

### Address convention

Every address below referring to the bsdsocket binary is a **flat decompressed NSO0 VMA** with `.text` based at `0x0`, as specified by the descriptor transport report §1.3. It is not a file offset, ELF VMA, NRO VA, KIP1 offset, or runtime address. Client-image addresses are omitted because no command-specific client builder is identified. Vtable `+0x10` is a byte offset within an object’s vtable, not a standalone VMA.

## 2. Server provenance chain

| Stage | Reported evidence | Status |
|---|---|---|
| PM header handling | Message-loop PM at flat NSO0 VMA `0x71e60` checks message size against `0x10` at `0x71e78`–`0x71e7c`, then checks SFCI magic at `0x71e90`–`0x71e98`. | **VERIFIED locally** by Ghidra listing and Capstone; transport report §§2.2, 3, 4 corroborate. |
| Command `0x1d` dispatch | Table entry at VMA `0x12bad8`, slot `0x7217c`, branch at `0x72190` to wrapper `0x75960`. | **VERIFIED locally** by direct byte check and Ghidra; transport report §2.2 and retail proof §2 corroborate. |
| Command `0x1e` dispatch | Table entry at VMA `0x12bada`, slot `0x7233c`, branch at `0x72350` to wrapper `0x75b40`. | **VERIFIED locally** by direct byte check and Ghidra; transport report §2.2 and retail proof §2 corroborate. |
| Wrapper precheck | `0x1d`: wrapper `0x75960` calls context vtable slot `+0` at `0x75998`–`0x759a0`. `0x1e`: wrapper `0x75b40` calls `+0` at `0x75b7c`–`0x75b84`. It checks the result before inline length check. | Callsite/order **VERIFIED locally**; method body and semantics **UNKNOWN**. |
| Inline payload gate | `0x1d` requires at least `0x20` remaining bytes (`0x759d4`–`0x759d8`); `0x1e` requires at least `0x0c` (`0x75ba0`–`0x75ba4`). | **VERIFIED locally**. This says nothing about descriptor length. |
| Descriptor retrieval | `0x1d`: load vtable entry `[context+0x10]` and call at `0x75a08`–`0x75a0c`; result check follows, pair copied to stack at `0x75a34`. `0x1e`: same pattern at `0x75bcc`–`0x75bd0`; pair copied at `0x75bfc`. | Call sites/order **VERIFIED locally** by Ghidra; exact target implementation **UNKNOWN**. |
| Implementation handoff | Wrappers pass the stack pair in `x4`; implementations are `0x6b7f0` for `0x1d` and `0x6be70` for `0x1e`. | **VERIFIED locally** by slot/thunk and callsite tracing. |

The reports identify no direct service-name-to-PM runtime binding for `0x71e60`. The retail command path report §8 marks the overall retail path `RETAIL_PATH_NOT_ESTABLISHED`; command-specific retail clients are not established. The chain above is server-side code provenance, not proof that a retail client invokes it.

## 3. Descriptor form, direction, size, mapping, ownership

### 3.1 What the server boundary establishes

The implementations reportedly execute `ldp x23,x28,[x4]` at `0x6b81c` (`0x1d`) and `0x6bea0` (`0x1e`). At this boundary, `x23` is the first 64-bit word interpreted as a pointer and `x28` the second 64-bit word interpreted as length (transport report §§2.3, 5.2). This is a server-side shape observation. It does not prove how those words were encoded in HIPC or produced by a client.

| Question | Finding | Status |
|---|---|---|
| Exact request-context vtable `+0x10` implementation | The call sites are known (above), but the slot target/body is not decoded in the supplied evidence. No exact implementation symbol/address can be named. | **UNKNOWN** |
| HIPC/CMIF descriptor kind | Reports say the client length is carried in a HIPC buffer descriptor and staged by context methods (transport report §§3, 6). No command-specific descriptor-kind word/encoding is supplied. | **REPORTED** at generic framing level; exact kind/encoding **UNKNOWN** |
| Direction | Handler code reads descriptor contents and has reported writeback paths (`0x1d` e.g. `strb` at `0x6bba8`; `0x1e` post-call buffer update, transport report §§3, 7). Client-declared HIPC mode is not decoded. | Server use **REPORTED**; wire direction/mode **UNKNOWN** |
| Size encoding | The handler consumes a 64-bit length in `x28`. The client-side descriptor wire field width, alignment, size units and translation into this qword are not demonstrated. | Handler representation **REPORTED**; wire encoding **UNKNOWN** |
| Mapping / copy behavior | No kernel IPC implementation or context method body is included. | **UNKNOWN** |
| Ownership / lifetime | No evidence shows who owns the memory, when it is pinned/copied/unmapped, or how long the pointer remains valid. | **UNKNOWN** |

Do not treat the reported generic HIPC request words or framing constants as proof of the descriptor kind, direction, or size encoding for commands `0x1d`/`0x1e`. The transport report §6 explicitly marks mapping/ownership absent and client command builders unidentified.

### 3.2 Client-side descriptor builders

The retail path report §2 (stage S6) says a shared applet marshaller scan covered 22 constant command IDs and found neither `0x1d` nor `0x1e`; it also says roughly 931 interface-specific builders were not extracted. That is a bounded negative result, not proof that no client anywhere builds these commands. The descriptor transport report §3 and §6 likewise say no bsdsocket-specific builder was identified.

| Builder class | Evidence | Status |
|---|---|---|
| `0x1d` command builder on a client bound to bsdsocket | No matching builder shown in supplied reports. Shared-marshaller subset excludes the command IDs; interface-specific builders unexamined. | **UNKNOWN** |
| `0x1e` command builder on a client bound to bsdsocket | Same. Note the separate `nsd` command `0x1e` is not the socket command; retail proof §6 keeps the handlers separate. | **UNKNOWN** |
| Generic session/control stubs | Retail proof §2 reports generic session setup evidence, not a command-specific builder or descriptor constructor. | **REPORTED**, not applicable proof of these descriptors |
| Client `{ptr,len}` construction and zero-length behavior | No callsite shows client pointer, length, descriptor type/mode, or zero-length policy for either command. | **UNKNOWN** |

## 4. Keep the four zero cases separate

| Case | Where it applies | Reported check / behavior | What this does not establish |
|---|---|---|---|
| **Zero total message size** | Entire HIPC/CMIF request | PM `0x71e60` requires at least a 16-byte CMIF header; zero/short input takes reported error path `0x1940a` (`0x71e78`–`0x71e7c`; transport report §4, observability report §2.1). | Does not establish buffer-descriptor length handling. Nor does it prove HIPC framing can physically represent a zero-byte request. |
| **Zero in-line payload** | Raw command words after CMIF header | Wrapper `0x1d` requires `0x20`; wrapper `0x1e` requires `0x0c`; short payload takes reported `0x100ce0a` before descriptor retrieval (transport report §4; observability report §2.1). | Does not establish descriptor length handling. |
| **Zero `{ptr,len}` descriptor length** | Separate descriptor returned by context `+0x10` | Implementations reportedly compare `x28` with zero and use `csel` to set bounds base `x21=0`: `0x6b82c`–`0x6b830` and `0x6beb4`–`0x6bebc`. No explicit reject branch is reported. Then `ldrb w8,[x23]` at `0x6b868` / `0x6bee0` reads from the original pointer before the count check (transport report §5.2). | Does not prove a zero descriptor can be returned or mapped. Does not prove pointer readability, null behavior, or a fault. |
| **Zero iovec/message count** | 32-bit count field in inline payload, later used by handler | Kept distinct by observability report §2 Z9–Z11: count zero is not the same as descriptor length zero. Report says allocator clamp and downstream count handling exist; these are report-derived and outside the `{ptr,len}` transport contract. | Does not establish descriptor acceptance or pointer behavior. Does not establish a kernel iovec result without the kernel sink contract/runtime. |

The phrase “zero total message size” should not be conflated with “zero inline payload”: the former includes the CMIF header and is rejected by the PM minimum; the latter is the post-header raw area and is rejected by the wrapper minimum. Both checks precede descriptor retrieval. A zero descriptor length is only relevant after those earlier checks and successful context method return.

## 5. Can readable, null, or unmapped pointer reach the implementation?

**Answer: UNKNOWN for reachability; the instruction ordering is VERIFIED locally.** The conditional statement supported by direct static analysis is narrower: **if** context vtable `+0x10` returns success and supplies a pair with length zero, the implementation has no length rejection before its first-byte load, and the load uses the original pointer register. This does not prove the `+0x10` method will return such a pair, or that the IPC layer will supply/map any particular pointer.

| Pointer case | Evidence-bound conclusion |
|---|---|
| Readable pointer with length zero | If present in `x23` at implementation entry, the locally verified code executes `ldrb w8,[x23]` (VMAs `0x6b868` / `0x6bee0`). Whether that state is reachable is **UNKNOWN**. No runtime read was tested. |
| Null pointer with length zero | If the `+0x10` method returns success with null in the first qword, locally verified code attempts the same load. Whether it returns that pair, whether address zero is mapped, and the runtime outcome are all **UNKNOWN**. No null dereference or crash is claimed. |
| Unmapped pointer with length zero | If such a pointer reaches the implementation, locally verified code attempts the load. Whether HIPC/kernel/context processing rejects, maps, copies, sanitizes or prevents it beforehand is **UNKNOWN**. No fault is claimed. |

The reports’ own counter-evidence is important: the handler has later parse bounds checks based on `x21+x28`, and the wrapper validates the `+0x10` call’s result. Neither fact proves pointer validity before the first load. Conversely, the first-load ordering alone is not a vulnerability finding. Reachability, pointer provenance, transport policy, and impact are missing.

## 6. Kernel / IPC checks before first byte read

No applicable kernel code, KIP1 image, IPC implementation, or request-context `+0x10` body is present in the three supplied reports. A workspace search for `*.kip1`, `*.KIP1`, and `ProcessMana*` found no matching kernel artifact; no canonical KIP path was supplied in the task. The descriptor transport report §6 says kernel-owned mapping/handle semantics are absent; §8 lists the vtable method and kernel contract as missing prerequisites. Therefore the only checks supported before the implementation’s load are server-side checks described in the reports:

1. PM total-input minimum and SFCI checks.
2. Command dispatch.
3. Wrapper context `+0` call and result check.
4. Wrapper inline-payload minimum.
5. Context `+0x10` call and its result check.
6. Implementation descriptor load and zero-length `csel`, followed by the reported first-byte load.

Steps 1–5 do not document kernel descriptor validation; the `+0x10` target is unknown. The exact set of kernel/IPC checks that apply before the load is thus **UNKNOWN**, not “none.”

## 7. Smallest missing artifacts to resolve each UNKNOWN

| UNKNOWN | Smallest useful missing artifact |
|---|---|
| Exact request-context vtable `+0x10` target and behavior | Firmware 23.6.0 bsdsocket request-context object/vtable construction evidence plus the function body for the vtable slot at byte offset `+0x10` (disassembly or matching symbols/map). Include caller/receiver register conventions so returned descriptor storage is unambiguous. |
| Client builders for `0x1d` and `0x1e` | Build-matched 23.6.0 client binary/source and a callsite trace showing service-session binding, CMIF command IDs, descriptor kind/mode, pointer and length construction for each command. The applet flat-image paths cited by the retail report, `.pz_tmp/nifm_acq_work/systemWeb/main.flat.bin` and `.pz_tmp/nifm_acq_work/openWeb/main.flat.bin`, were checked and are absent in this workspace; a scan summary alone is insufficient. |
| HIPC/CMIF descriptor kind and direction | The relevant descriptor-construction instructions/serialization code for each builder, or matching protocol definitions tied to that build and the serialized request. Generic HIPC constants alone do not close this. |
| Descriptor size encoding | Same command-specific builder evidence showing field width, units, alignment and how the request-context method converts it to the handler’s two-qword `{ptr,len}` pair. |
| Kernel checks, mapping and zero-length acceptance | Build-matched Horizon IPC/kernel source or disassembly for descriptor parsing, validation, mapping/copying and request-context materialization, including the zero-size case and pointer provenance. A KIP1 artifact alone may still require the relevant function trace. |
| Ownership and lifetime | The same request-context/kernel path through completion/cleanup, showing allocation owner, pin/copy/map lifetime and release behavior. |
| Whether readable/null/unmapped pointer reaches first read | First resolve the `+0x10` method and kernel contract above; then a benign, project-owned runtime trace/log proving the returned pair and load reachability. No malformed or crash-seeking test is necessary or authorized by this report. |
| Retail path to either command | Build-matched client builder plus service-name-to-PM binding and a benign project-owned runtime trace. Retail proof §8 identifies command construction and routing as open. |
| iovec count zero downstream/kernel outcome | Matching sink implementation and kernel API contract for its zero-count path; do not infer it from `{ptr,len}` evidence. |

The three exact reports were the required research inputs. I also used the matching local NCA and tools for direct verification. The supplied reports’ unknown branches were not silently replaced by assumptions.

## 8. Supporting artifacts and method

| Artifact | Purpose / provenance |
|---|---|
| `switch/switch/23.6.0/13e72855720adedf9ebdcf88a22f1e9d.nca` | Locally available source NCA; its hash matches the prior transport report’s NCA hash. |
| `_pz_bsdsocket_section0/main` and `main.npdm` | hactool NCA section extraction. `main` and NPDM hashes/sizes are in §1. |
| `_pz_bsdsocket_section0/main.flat` | hactool NSO decompression output, which retains the NSO header. |
| `_pz_bsdsocket_section0/main_image.bin` | Flat image assembled from NSO section file/memory offsets; hash in §1; Ghidra base address `0x0`. |
| `pz_ghidra_project/ProvenanceDump.java` | Ghidra headless script that lists PM/wrapper/implementation VMAs and decompiles identified functions. |
| `reports/bsdsocket-zero-length-descriptor-provenance/bsdsocket_provenance_audit.py` | Reproducible Capstone instruction and artifact hash check to be delivered with this report. |
| `reports/bsdsocket-zero-length-descriptor-provenance/bsdsocket_provenance_audit.log` | Sanitized local audit output to be delivered with this report. |
| `reports/bsdsocket-zero-length-descriptor-provenance/ghidra_provenance.log` | Ghidra headless import, instruction listing and decompilation output for the corrected flat image. |

Tool versions: hactool reports build `17:14:03 Jun 1 2020`; Ghidra `12.2_PUBLIC`; Capstone `5.0.7`. Supporting-file metadata: audit script 3,371 bytes, SHA-256 `731c0378a871425ac0b20322dcb9d3102cda793b11ed30e2fcede86efc91db48`; Capstone log 2,417 bytes, SHA-256 `191ef86b0f016b6f058ecf550fa6c4498bf18e036e7a514b38f4925a82d01039`; Ghidra log 50,252 bytes, SHA-256 `d76c15292dd27d360c889eee38ac3d89c9ed0d0133966306b2d655c9a09e6d90`; Ghidra script 2,490 bytes, SHA-256 `7c1cbb5eea2b5fd48566d5aa87f3b2728c9e0d727de6b5742cdb07924c455238`.

The Ghidra script and Capstone audit operate only on the extracted local image. No message was sent to a service. Hactool warned that its default `prod.keys` lookup did not find a key file at the process’s attempted path, but it successfully extracted the named NCA and reported the expected `bsdsocket` NPDM and program content; no key contents were printed. This extraction result is not a Nintendo signature/authenticity verification.

## 9. Self-review

| Prompt requirement | Result | Evidence / note |
|---|---|---|
| Re-read the scope, safety limits, exact input paths and required output | **DONE** | §§1 and 8–9; static analysis only; no runtime IPC or live-hardware activity. |
| Use the exact three canonical report paths | **DONE** | §1 records all three exact paths and local size/hash. |
| Trace provenance of `{ptr,len}` consumed by `0x1d`/`0x1e` | **PARTIAL** | §2 traces locally verified wrapper `+0x10` callsites, stack copies and implementation loads; producer implementation is **UNKNOWN**. |
| Identify exact request-context vtable `+0x10` implementation | **MISSING / UNKNOWN** | §3.1 and §7: Ghidra confirms indirect `ldr`/`blr` from the passed context object; no resolved target/body in this binary. |
| Identify all relevant client-side descriptor builders | **MISSING / UNKNOWN** | §3.2: no matching command builder; shared marshaller scan is bounded and interface-specific builders are not extracted. |
| Establish HIPC/CMIF descriptor kind, direction, size encoding | **PARTIAL / UNKNOWN** | §3.1: generic framing is reported, but exact per-command mode/kind/encoding is absent; handler representation is 2 qwords. |
| Establish mapping and ownership rules | **MISSING / UNKNOWN** | §3.1, §6, §7: no kernel/context implementation. |
| Establish kernel/IPC checks before first byte read | **MISSING / UNKNOWN** | §6 lists known server checks and states kernel checks are not present in the evidence. |
| Separate zero inline payload, zero total message size, zero descriptor length, zero iovec count | **DONE** | §4 has four separate rows and explains ordering. |
| Explain readable/null/unmapped pointer reachability only from evidence | **DONE with UNKNOWN result** | §5 gives conditional static behavior and marks reachability/outcome unknown. |
| Do not infer runtime behavior from a static branch or claim exploit/crash | **DONE** | §5 expressly disclaims runtime outcome; no defect or exploit claim. |
| Record artifact filename/build/size/hash and separate identity claims | **DONE** | §1 has locally verified NCA/NSO/NPDM/flat-image metadata and keeps Nintendo authenticity and console attribution untested/unknown. |
| Tag claims and address conventions | **DONE** | Statuses are labeled throughout; §1 specifies flat decompressed NSO0 VMA convention. |
| Verify each reported server address, hash, count and quoted instruction against analyzed artifact | **DONE for server evidence; PARTIAL overall** | NCA/NSO/NPDM/flat hashes and all VMA instructions/table values in §§1–2 are checked by Capstone/Ghidra. Client-side counts/builders and kernel/context behaviors are absent, so those claims remain UNKNOWN. |
| Point out counter-evidence and missing prerequisites | **DONE** | §5 and §7 include bounds-check counter-evidence and smallest missing artifacts. |
| Include plain-language summary and self-review | **DONE** | Summary at top; checklist here. |
| Fix verifiable issues and openly list unresolved issues | **DONE** | Flat-image/header-offset issue was corrected before using Ghidra evidence; the remaining UNKNOWN items are listed in §§3, 5–7. |
| Deliver required exact output filename | **DONE** | `BSDSOCKET_ZERO_LENGTH_DESCRIPTOR_PROVENANCE.md` at workspace root. |

**Self-review conclusion:** I independently analyzed the local 23.6.0 bsdsocket binary using hactool, Ghidra 12.2 and Capstone. The server-side instructions cited above were verified against that flat NSO0 image. Descriptor production, exact context-vtable implementation, client construction, kernel checks, mapping and ownership remain unresolved because the necessary matching artifacts are absent. No runtime result, vulnerability, crash, or exploitability claim is made.
