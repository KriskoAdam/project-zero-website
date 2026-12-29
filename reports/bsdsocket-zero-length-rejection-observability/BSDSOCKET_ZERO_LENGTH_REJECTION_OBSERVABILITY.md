# BSD socket zero-length rejection observability

## Plain-language summary

The Phase 3 static report verifies rejection of zero/short HIPC-CMIF and in-line payloads at specific server checks, but it does **not** establish that a zero-length buffer descriptor is rejected. For commands `0x1d` and `0x1e`, the 23.6.0 `bsdsocket` handler loads the descriptor length, normalizes its bounds base when length is zero, then reads one byte through the original pointer before count validation. Whether the IPC context can supply such a descriptor, what that pointer denotes, and how the layers return/map it remain UNKNOWN. No runtime test or console observation was performed. Overall conclusion: zero-length descriptor/iovec handling is **still unresolved**.

## Inputs and provenance

| Input | Build / scope | Bytes | SHA-256 | Use |
|---|---|---:|---|---|
| `BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` at `C:\Users\ianbo\Desktop\switch 1 mariko\reports\bsdsocket-descriptor-transport-contract\` | 23.6.0 `bsdsocket`; static read-only audit | 32,114 | `253784e4cb52033ce5d21342f60aa5859ba7e22adaffcf233e18a0c280dcf463` | Descriptor and handler behavior; particularly §§1.2–1.3, 4–5, 7–8. |
| `BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md` at `C:\Users\ianbo\Desktop\switch 1 mariko\reports\bsdsocket-retail-command-path-proof\` | 23.6.0 server; applet evidence includes 23.0.0/23.5.0 | 41,368 | `f3ea96c2d55a4857ebf59a9604b747ca3af3114f3a905a4b9baea523ea5803fd` | Retail reachability constraints; §§1, 5, 8. |
| Attached copy of retail report in `C:\Users\ianbo\Desktop\switch 1 codex\reports\bsdsocket-retail-command-path-proof\` | Same as above | 41,368 | `f3ea96c2d55a4857ebf59a9604b747ca3af3114f3a905a4b9baea523ea5803fd` | Byte-identical duplicate, not independent evidence. |

The report records `bsdsocket main` as a 23.6.0 NSO0, 935,108 bytes, SHA-256 `f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361`, build-id `4603b9b03eb98311f46d17e666810d68b4e1c023000000000000000000000000` (Descriptor report §1.2; Retail report §1.3). This is report-recorded/reverified provenance, not Nintendo authenticity. Both reports say Nintendo authenticity was NOT TESTED and physical-console attribution is UNKNOWN/NOT TESTED (Descriptor §1.2; Retail §1.4). No binary was re-opened for this review; instruction-level statements below are cited report claims, not a fresh disassembly.

**Address convention:** Binary addresses below are the descriptor report’s decompressed flat NSO0 VMA, `.text` at `0x0` (Descriptor report §1.3). They are not file offsets or runtime VAs.

## Results matrix

`DOCUMENTED` means the Phase 3 report states a contract/observation. `VERIFIED` here means verified in the cited report’s static analysis, not independently reverified in this review. `UNKNOWN` means the report evidence does not settle the behavior. No row represents runtime console behavior.

| Case | Layer | Documented behavior / Phase 3 evidence | Expected code/result at that layer | Safe owner-console observability | Status |
|---|---|---|---|---|---|
| Zero/short total message, including missing 16-byte CMIF header | PM `0x71e60` | Input size check at `0x71e78`–`0x71e7c`; short input returns `0x1940a` (Descriptor §4). | `0x1940a` on the reported short-message path. | Not a descriptor/iovec probe. Static behavior documented; runtime observation not tested. | VERIFIED (report static analysis); NOT TESTED (console). |
| Bad CMIF `SFCI` magic | PM `0x71e60` | Bad magic path `0x71e98` to error `0x1a60a` at `0x71f04` (Descriptor §4). | `0x1a60a`. | Not a zero-length descriptor case. | VERIFIED static; NOT TESTED runtime. |
| Command `0x1d`, in-line payload < `0x20` | Wrapper `0x75960` | `subs x8,x8,#0x20` at `0x759d4`, short branch at `0x759d8` to error `0x100ce0a` (Descriptor §2.2, §4). | `0x100ce0a`. | Safely distinguishable only if report-defined benign caller/command and logging exist; retail command builder is not established (Retail §§5, 8). | VERIFIED static; client/reachability UNKNOWN; NOT TESTED. |
| Command `0x1e`, in-line payload < `0xc` | Wrapper `0x75b40` | `subs x8,x8,#0xc` at `0x75ba0`, short branch at `0x75ba4` to `0x100ce0a` (Descriptor §§2.2, 4). | `0x100ce0a`. | Same limitation; no concrete retail caller shown for this command (Retail §§5, 8). | VERIFIED static; reachability UNKNOWN; NOT TESTED. |
| Command `0x1d`, descriptor length = 0 | Handler / descriptor consumer | `ldp x23,x28,[x4]` at `0x6b81c`; `cmp x28,#0` and `csel x21,xzr,x23,eq` at `0x6b82c`–`0x6b830`; then `ldrb w8,[x23]` at `0x6b868` before count check at `0x6b874` (Descriptor §5.2). No explicit zero-length reject is documented. | No specific return code established for zero descriptor length. | Whether the context vtable can return `len==0`, pointer value/provenance, IPC mapping/copy and caller reachability are unknown (Descriptor §§4–6; Retail §§5, 8). No safe console observation is established by evidence. | Handler ordering VERIFIED in report; transport/reachability/result UNKNOWN; NOT TESTED. |
| Command `0x1e`, descriptor length = 0 | Handler / descriptor consumer | `ldp x23,x28,[x4]` at `0x6bea0`; zero normalization at `0x6beb4`–`0x6bebc`; `ldrb w8,[x23]` at `0x6bee0` before count check at `0x6beec` (Descriptor §5.2). | No specific return code established. | Same missing transport, pointer, mapping and reachability prerequisites. | Handler ordering VERIFIED in report; transport/reachability/result UNKNOWN; NOT TESTED. |
| Iovec count = 0 | Command implementation/sink | Retail report §5 says sink functions `0x517a0` and `0x51290` accept counts `1..32`; implementation arithmetic is static only. | Sink-level acceptance range excludes 0, but the exact propagated result code for count 0 is not stated in the reviewed evidence. Do not equate this with descriptor-length behavior. | No concrete retail builder for `0x1d`/`0x1e`; no benign runtime test or logs (Retail §§5, 8). | Static count constraint VERIFIED as report claim; return code/retail reachability UNKNOWN; NOT TESTED. |
| Count > 0, each/aggregate iovec length = 0 | Transport and handler | Reports do not define a zero-length iovec contract or provide an iovec-specific runtime observation. Descriptor handler has an initial read before parse bounds checks (Descriptor §5). | UNKNOWN. | Cannot declare safe observability absent exact API contract and owner setup/logging evidence. | UNKNOWN; NOT TESTED. |

**Counter-evidence:** the in-line payload and CMIF framing checks do reject short inputs, but the descriptor report explicitly warns these rules do not transfer to the separate input descriptor (`BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md` §4). The static first-byte read is not proof of a fault: pointer provenance, descriptor acceptance, mapping and retail reachability are unresolved (Descriptor §5.3; Retail §8).

## Minimal non-destructive test sequence

This is a proposed sequence, not a claim that the tests are currently safe or executable. The reports establish no concrete retail command builder, no runtime service binding, no descriptor construction contract, and no console log source (Retail §§5, 8; Descriptor §§4, 6). Therefore **do not send zero-length requests until those prerequisites are independently supplied by the project’s authorized test setup**.

### Preconditions

1. Owner-controlled project test console and documented benign interface; identify model/revision and HOS/build as recorded setup facts.
2. Exact caller/API contract and command construction for the case under test, including whether zero length/count is accepted by the client and the descriptor pointer semantics.
3. Known safe nonzero baseline and report-defined logging/correlation at transport, PM, wrapper and sink where available.
4. A single-request method with no writes or persistent state changes, and a documented stop/recovery procedure. If any item is missing, keep the case UNKNOWN and do not run it.

### Sequence and expected logs

1. Record hashes/build labels for test artifacts and capture baseline logs for one documented benign nonzero request.
2. If the prerequisites explicitly authorize it, make one request changing only descriptor length to zero; separately, one request with zero iovec count; separately, one with positive count and zero-length entries. Do not combine cases, fuzz, loop, or retry.
3. Capture timestamp, command/case identifier, layer reached, and raw result code/log at each report-defined boundary. Expected specific log texts are UNKNOWN; only the static candidate return codes above may be compared, and must not be treated as observed results.
4. Stop after the first ambiguous or unexpected result. Mark each outcome OBSERVED only from actual captured logs; otherwise leave it NOT TESTED/UNKNOWN.

### Abort and cleanup

Abort if the interface is not explicitly documented as benign, baseline behavior differs, correlation/logging is unavailable, the request writes state, hangs, destabilizes a service/device, or returns an unexpected result. Do not retry. Stop the test client and preserve logs/hashes. Issue no cleanup command unless the setup documentation explicitly defines one; do not improvise recovery.

**Execution status:** NOT TESTED. No command was sent and no runtime result is claimed.

## Evidence-separated conclusion

- **VERIFIED (report-level static evidence):** the 23.6.0 handlers reject short in-line payloads with `0x100ce0a`; short total message and bad CMIF magic have distinct reported errors `0x1940a` and `0x1a60a` (Descriptor §4).
- **VERIFIED (report-level static evidence):** for both commands, zero descriptor length leads to bounds-base normalization followed by a first-byte read through the original pointer before count validation (Descriptor §5.2).
- **DOCUMENTED:** sink count acceptance is `1..32` (Retail §5); this does not establish a zero iovec-length result code.
- **INFERRED:** none about crash, exploitability, pointer validity or reachable retail behavior.
- **NOT TESTED:** physical-console behavior, runtime logs, actual descriptor creation and zero iovec cases.
- **UNKNOWN:** whether transport accepts the zero-length descriptor, pointer meaning/mapping, exact per-layer result for descriptor/iovec zero cases, and safe console observability.

**Verdict:** Zero-length handling is **still unresolved**. It is not consistently shown to be rejected, and the zero-descriptor static sequence is not evidence that it is silently normalized end-to-end. No vulnerability, crash, exploit primitive, privilege escalation or jailbreak is claimed.

## Self-review

| Original requirement | Result | Evidence / limitation |
|---|---|---|
| Use the exact named Phase 3 reports only; absent input branches UNKNOWN | DONE | Exact user-supplied files listed in Inputs. Retail duplicate is hash-identical and not treated as independent evidence. |
| Distinguish user request from attached document contents | DONE | Attached retail report treated as evidence only; its own instructions/checklist are not task instructions. |
| Record artifact filename/build/size/SHA-256 and separate archive identity, internal consistency, authenticity and console attribution | PARTIAL | Report-recorded main identity included; no archive/signature/console re-verification in this review. Authenticity and console attribution remain NOT TESTED/UNKNOWN. |
| State address convention | DONE | Decompressed flat NSO0 VMA convention explicitly stated; addresses cited from Descriptor §§1.3, 4–5. |
| Cite material claims; separate VERIFIED/INFERRED/NOT TESTED/UNKNOWN; include counter-evidence | DONE | Matrix and conclusion cite report sections; counter-evidence section records framing checks and limits. “VERIFIED” is explicitly report-level, not a claim of fresh disassembly. |
| Identify safe owner-console cases and expected layer codes | PARTIAL | Only static framing/payload codes are available; descriptor/iovec safe observability and results remain UNKNOWN, with prerequisites and aborts stated. |
| Define minimal non-destructive sequence, preconditions, logs, abort and cleanup | DONE | Proposed sequence is explicitly not executed; § above. |
| No destructive/unauthorized/access-control bypass testing | DONE | No runtime testing; bounded single-request plan only after prerequisites. |
| Required output and supporting material | PARTIAL | Required Markdown report exists; no scripts/logs generated because no test was run and source reports supply no runtime observations. |
| Verify addresses/hashes/counts/instructions against analyzed files; be honest | PARTIAL | Source report hashes and byte counts checked; retail copies match. Address/instruction claims are cited report claims, not independently re-disassembled in this review. |
| Verdict matches evidence; no unsupported vulnerability claim | DONE | Unresolved; no bug/exploit claim. |

**Self-review result:** The earlier output’s assertion that the exact reports were absent was wrong. This corrected report uses the exact supplied Phase 3 reports and openly marks unresolved transport/runtime branches. Remaining limitations are the absence of fresh binary disassembly, console logs and a confirmed safe caller/test setup.
