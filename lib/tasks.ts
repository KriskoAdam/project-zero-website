import { locales, type Locale } from '@/lib/content';
export type TaskStatus = 'active' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';
export interface TaskText { description: string; checklist: string[]; }
export interface ResearchTask { id: string; number: string; title: string; summary?: string; prompt: string; output: string; priority: TaskPriority; phase?: number; tags?: string[]; icon: TaskIcon; color: string; status: TaskStatus; assignee: string | null; assigneeDiscord?: string | null; reportUrl?: string | null; updatedAt?: string; createdAt?: string; due?: string; reviewed?: boolean; text: Record<Locale, TaskText>; }
function taskText(description: string, checklist: string[]): Record<Locale, TaskText> { return Object.fromEntries(locales.map((l) => [l, { description, checklist }])) as Record<Locale, TaskText>; }
const rules = ' Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads. Never include secrets, keys, tokens or personal data in the report. Separate confirmed facts, strong inferences, and speculation. Cite exact functions, addresses, offsets, and evidence files. Mark negative results clearly. Submit one self-contained English Markdown report with hashes/provenance and a verdict at the top.';
function task(number: number, id: string, title: string, icon: TaskIcon, color: string, tags: string[], output: string, description: string, checklist: string[], prompt: string, priority: TaskPriority = 'high'): ResearchTask { return { id, number: String(number), title, summary: description, prompt: prompt + rules, output, priority, phase: 7, tags, icon, color, status: 'active', assignee: null, assigneeDiscord: null, reportUrl: null, updatedAt: '2026-12-30', createdAt: '2026-12-30', due: '2027-03-31', reviewed: false, text: taskText(description, checklist) }; }
const checklist = ['Read the full prompt before starting', 'Static analysis first; cite exact evidence', 'Separate confirmed / inferred / speculative', 'Submit one English Markdown report with verdict at top'];
export const researchTasks: ResearchTask[] = [
 task(1,"phase7-1-fsp-srv-setcurrentprocess-pid-closure","FS SetCurrentProcess: PID Validation and Wire-Frame Closure","ipc","#e84393",["fsp-srv", "SetCurrentProcess", "PID", "wire-frame"],"PHASE7_01_FSP_SRV_SETCURRENTPROCESS_PID_CLOSURE.md","Determine whether fsp-srv cmd 1 can cause FS to operate on a process other than the caller. Reconstruct the client wire frame and fully decode the downstream PID lookup and state update before making any security claim.",["Verify the exact 23.6.0 FS binary identity and address convention.", "Re-derive the cmd 1 handler and its caller-supplied PID.", "Decode 0x9bff0 and 0xa1800.", "Decode relevant cmd 2/200/203 paths that consume the same state.", "Reconstruct the systemWeb client builder at 0x1d5620 and the HIPC/CMIF wire encoding.", "Determine whether the PID is compared against caller identity or otherwise restricted.", "Give a reachability and consequence verdict separately.", "Do not claim a confused deputy or privilege escalation without the complete chain."],`You are performing Project Zero Phase 7 Task 1: FS fsp-srv SetCurrentProcess PID Validation and Wire-Frame Closure.

Use only the supplied Project Zero report corpus and the user's own locally available Horizon OS 23.6.0 artifacts. This is a static-analysis and evidence-reconciliation task. Do not execute firmware, send payloads, modify firmware, or attempt exploitation.

OBJECTIVE

Determine whether fsp-srv command 1 (SetCurrentProcess) can cause the FS service to operate on a process other than the calling process.

The Phase 6 report established that the decoded handler accepts a caller-supplied 64-bit PID and that no adjacent caller-PID equality comparison was found in the handler range. It did NOT establish the downstream consequence or the actual HIPC wire representation. Resolve those gaps.

PHASE 1 — READ THE INPUT REPORTS

Read these files from the supplied corpus ZIP:

1. phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md
2. phase6-current-set/PHASE6_09_REPORT.md
3. all-reports/website-reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md
4. all-reports/website-reports/ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md
5. all-reports/website-reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md
6. all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md
7. all-reports/website-reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md
8. all-reports/website-reports/ipc-fsp-srv-dispatch/PHASE7_FSP_SRV_DISPATCH_DECODE.md
9. all-reports/website-reports/ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md

Compare the two dispatch-decode versions. Do not assume one supersedes the other unless the evidence and revision history support that conclusion.

PHASE 2 — VERIFY THE PRIMARY ARTIFACT

Locate the exact 23.6.0 FS.kip1 image or reproducible extracted image used by Phase 6 Task 7.

Expected identity reported by Task 7:
SHA-256:
f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45

If the artifact is unavailable or the hash does not match, stop binary-specific conclusions and report the limitation. Do not silently substitute another firmware version.

Record:
- source path;
- file size;
- SHA-256;
- extraction method;
- address convention;
- whether the image is primary input or a derived flat image.

PHASE 3 — DECODE THE SERVER-SIDE PATH

Independently inspect the following reported addresses and their callers/callees:

- fsp-srv dispatcher: 0x5580;
- cmd 1 handler: 0x57e0;
- downstream PID map lookup: 0x9bff0;
- downstream state/object operation: 0xa1800;
- miss/error path: 0x9c0b8;
- cmd 2, cmd 200 and cmd 203 handlers, including the paths reported to read state through [x19+0x28].

For each function:
1. Identify arguments and their origins.
2. Track the PID or process object through every call.
3. Identify all comparisons, lookups, permission checks and failure branches.
4. Determine whether the PID is compared with the caller PID, checked against a kernel-owned process table, or accepted without such validation.
5. Identify the exact object or resource affected by the resulting state.
6. Do not infer the meaning of an opaque callee from its name alone.

PHASE 4 — RECONSTRUCT THE CLIENT WIRE FRAME

Inspect the systemWeb client builder reported at 0x1d5620.

Determine:
- what the builder actually serializes;
- the meaning of the reported 0x301 argument pair;
- whether the 8-byte PID read by the server can be supplied through that frame;
- whether a descriptor, raw argument, or other transport structure mediates the apparent mismatch;
- whether another client builder or call path exists.

Use the actual HIPC/CMIF framework evidence where available. If the required transport helper is not present, identify the exact missing function and leave the wire representation UNKNOWN.

Do not declare the command reachable merely because a builder-like function exists.

PHASE 5 — REACHABILITY AND SECURITY CONSEQUENCE

Assess separately:
A. Can either web applet open fsp-srv?
B. Can it invoke cmd 1?
C. Can it control the PID value consumed by the server?
D. Can the server use that PID to access or modify another process's FS state?
E. Is there a demonstrated security consequence?

A positive answer to one question does not prove the next.

PHASE 6 — FINAL VERDICT

Choose one:
- CLOSED — caller identity or equivalent restriction is proven;
- NOT REACHABLE — the required client command path is disproven;
- PARTIAL — one or more critical links remain unknown;
- CANDIDATE — a complete static path exists but runtime or consequence is unverified;
- CONFIRMED VULNERABILITY — only if attacker control, reachable unsafe use, and security consequence are all proven.

Do not claim privilege escalation, confused deputy, cross-process access, or vulnerability unless the complete chain is supported by evidence.

OUTPUT FILE

Write the complete report to:
PHASE7_01_FSP_SRV_SETCURRENTPROCESS_PID_CLOSURE.md

Include:
- executive verdict;
- artifact identity and provenance;
- exact server-side call chain;
- client wire-frame reconstruction;
- caller-identity and authorisation analysis;
- reachability analysis;
- consequence analysis;
- corrections to earlier reports;
- evidence table with addresses, instructions, hashes and source paths;
- unresolved questions;
- a concise next-step recommendation.

GLOBAL SELF-REVIEW

Before finalising:
1. Verify every quoted address against the correct binary and address convention.
2. Verify all hashes and file sizes from the actual files.
3. Confirm that every claim is labelled VERIFIED, SOURCE-REPORTED, INFERRED, UNKNOWN or NOT TESTED.
4. Check that the client wire frame is not inferred from a function name or a single constant.
5. Check that no conclusion transfers evidence from another firmware version.
6. Confirm that no vulnerability, privilege escalation or confused-deputy claim is made without a complete attacker-control-to-consequence chain.
7. List every input file actually read and every binary actually inspected.
8. If an input or binary was unavailable, state that explicitly instead of reconstructing missing evidence.`,"high"),
 task(2,"phase7-2-tls-missing-crl-activation-closure","TLS Missing-CRL Callback: Activation and Runtime-Path Closure","certificate","#2ecc71",["TLS", "CRL", "callback", "activation"],"PHASE7_02_TLS_MISSING_CRL_ACTIVATION_CLOSURE.md","Validate the newly identified 23.6.0 missing-issuer-CRL accept branch. Determine whether the relevant configuration can be activated in the shipped web stack and whether the callback condition is reachable. Keep the null-serial blocklist question separate.",["Re-read the complete Phase 6 TLS analysis.", "Verify the callback and curl CRL-loading paths in the exact 23.6.0 binaries.", "Trace how crls.pem becomes configured.", "Identify retail callers of CRL registration APIs.", "Distinguish CRL-file load failure from missing issuer CRL during verification.", "Determine whether ctx->error == 3 can occur in the relevant configuration.", "Reconcile the earlier TLS/CRL reports.", "Keep runtime behaviour unknown unless actually observed in a compatible, controlled environment."],`You are performing Project Zero Phase 7 Task 2: TLS Missing-CRL Callback Activation and Runtime-Path Closure.

Use only the supplied Project Zero corpus and locally available, owner-supplied firmware artifacts. Do not contact external servers, intercept third-party traffic, modify firmware, or make claims based solely on library presence.

OBJECTIVE

Resolve the strongest open TLS candidate from Phase 6:

The 23.6.0 custom WebKit verification callback contains an accept override when X509_STORE_CTX error is 3 (X509_V_ERR_UNABLE_TO_GET_CRL). Determine whether the configuration that enables CRL checking is activated by a retail caller and whether the missing-issuer-CRL condition can reach this callback.

Do not conflate:
1. failure to load the configured CRL file, which Phase 6 reports as returning CURLE_SSL_CRL_BADFILE;
2. successful CRL-file loading followed by an issuer CRL being unavailable during verification.

PHASE 1 — READ THE INPUT REPORTS

Read these exact files from the corpus ZIP:

1. phase6-current-set/PHASE6_06_TLS_CERTIFICATE_CRL_ENFORCEMENT.md
2. phase6-current-set/PHASE6_09_REPORT.md
3. all-reports/website-reports/crl-registration-and-enforcement/TLS_CRL_ENFORCEMENT_AUDIT.md
4. all-reports/website-reports/certificate-blocklist-abi-null-serial/CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md
5. all-reports/website-reports/certificate-blocklist-issuer-only-scope-audit/CERTIFICATE_BLOCKLIST_ISSUER_ONLY_SCOPE_AUDIT.md
6. all-reports/website-reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md
7. all-reports/website-reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md
8. all-reports/website-reports/cert-callback-abi-and-behavior/CERT_CALLBACK_ABI_BEHAVIOR.md
9. all-reports/website-reports/cert-callback-invocation/CERT_CALLBACK_INVOCATION_EFFECT.md
10. all-reports/website-reports/cert-callback-mode-sweep/CERT_CALLBACK_MODE_SWEEP.md, if present; if absent, record it as unavailable and do not invent its contents.
11. all-reports/research-repo/RESEARCH_SUMMARY.md
12. all-reports/research-repo/FINAL_RESEARCH_REPORT.md

PHASE 2 — VERIFY 23.6.0 ARTIFACTS

Use the exact BrowserDll 23.6.0 artifacts identified in Task 6:
- webkit_wkc;
- peer_wkc;
- oss_wkc;
- relevant systemWeb/openWeb applet images;
- ssl sysmodule, if examining NSS behaviour.

Verify hashes before relying on an artifact. Do not substitute 23.5.0 or 23.0.0 without clearly labelling it OTHER-VERSION.

PHASE 3 — RE-DERIVE THE CRL PATH

Independently verify the following reported path and its callers:

- WebKit request setup around 0x193e194;
- CURLOPT_CRLFILE setup around 0x193e238;
- SSL_CTX setup around 0x193e4e8;
- custom verify callback at 0x19424d0;
- oss_wkc CRL load path around 0x94e68 and 0x95678–0x95720;
- reported flags 0x800c and no-CRL flags 0x8000;
- reported CRL load failure return 0x52.

Verify the meanings of relevant flags and error codes against headers included with the actual analysed build or an explicitly identified trusted header source.

PHASE 4 — TRACE CONFIGURATION AND REGISTRATION

Determine:
1. What exact condition causes CURLOPT_CRLFILE to be set?
2. What does wkcOsslCRLIsRegistPeer actually test?
3. Which code calls WKCWebKitSSLRegisterCRL or related registration APIs?
4. Is there a retail systemWeb/openWeb caller, or only an exported API with no identified caller?
5. What file or data source supplies the CRL bytes?
6. Can the configured CRL file load successfully while lacking the issuer CRL needed for a particular verification?
7. Does any later code alter the effective verification flags?

Search the complete supplied report corpus before stating that a caller does not exist. A bounded negative search must specify exactly what was searched.

PHASE 5 — TRACE THE ACCEPT/REJECT CONDITION

Re-check the callback branch for error 3 and the reject branches for revoked/untrusted errors.

Determine whether the static code establishes:
- a callback accept override;
- a possible configuration in which the callback is used;
- a reachable missing-issuer-CRL condition;
- an actual TLS handshake acceptance.

These are four different evidence levels.

If a controlled runtime environment is available, use only a benign, isolated test configuration and document exact environment and observations. If not, leave runtime behaviour NOT TESTED. Do not use a public third-party server or a real user's credentials.

PHASE 6 — NULL-SERIAL BLOCKLIST CHECK

Separately assess the null-serial blocklist hypothesis:
- confirm the JSON record count and null-serial count from the exact file;
- trace how null serial values are represented in memory;
- trace the matcher comparisons and determine whether null means issuer-only, empty serial, invalid entry, or another behaviour;
- do not claim issuer-wide blocking without a complete data-to-matcher trace;
- keep this question separate from the CRL callback candidate.

PHASE 7 — FINAL VERDICT

Give independent verdicts for:
A. CRL-file load failure;
B. missing issuer CRL during verification;
C. runtime activation of CRL checking;
D. null-serial blocklist matching;
E. NSS revocation enforcement.

Use VERIFIED, INFERRED, UNKNOWN, NOT TESTED and OTHER-VERSION consistently.

No TLS bypass or vulnerability may be claimed unless a complete accept path and its attacker-controlled prerequisites are demonstrated.

OUTPUT FILE

Write the report to:
PHASE7_02_TLS_MISSING_CRL_ACTIVATION_CLOSURE.md

Include:
- executive verdict;
- exact artifact identities and hashes;
- CRL configuration and data flow;
- callback accept/reject analysis;
- retail caller analysis;
- separate null-serial blocklist analysis;
- runtime test results, if any;
- corrections to prior reports;
- evidence table;
- unresolved questions;
- exact next validation step.

GLOBAL SELF-REVIEW

1. Recheck every address and branch condition against the correct 23.6.0 image.
2. Recheck every hash and file size.
3. Verify that CRL-file load failure and missing issuer CRL are treated as separate conditions.
4. Verify that registration API presence is not described as proof of retail activation.
5. Verify that static callback behaviour is not described as a demonstrated network bypass.
6. Keep null-serial matching separate from CRL revocation.
7. Do not transfer conclusions across firmware versions without binary identity evidence.
8. List all inputs actually read and all binaries actually inspected.
9. State all unavailable inputs and runtime tests explicitly.`,"high"),
 task(3,"phase7-3-lp2p-fixed-copy-bounds-reachability","LP2P Fixed-Copy Paths: Bounds and Caller Reachability","network","#00c2a8",["LP2P", "LDN", "fixed-copy", "bounds"],"PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md","Independently re-derive the five reported LP2P fixed-copy paths. Determine whether the request-context layer clamps the destination buffer and whether any relevant client can invoke the affected commands.",["Read Phase 6 Task 7 and Task 9.", "Read the LDN/LP2P dispatch and handler reports.", "Obtain and verify the source report LP2P_REMAINING_COMMANDS_WIRELESS.md, if available in the repository.", "Re-disassemble 0x231a0, 0x92ce0 and 0x93a30.", "Trace all five command paths and copy sizes.", "Establish whether destination capacity is known and checked.", "Verify ACL and caller reachability independently.", "Report closed paths and unknown paths separately."],`You are performing Project Zero Phase 7 Task 3: LP2P Fixed-Copy Bounds and Caller Reachability.

OBJECTIVE

Re-derive the five LP2P fixed-size copy paths reported in the earlier LDN/LP2P research. Determine whether the request-context layer supplies a destination buffer with a proven sufficient capacity and whether a relevant retail client can reach the affected command handlers.

This is static analysis. Do not send crafted wireless packets, modify firmware, or claim an out-of-bounds write from a missing local length check alone.

PHASE 1 — READ THE INPUT REPORTS

Read these files from the supplied corpus ZIP:

1. phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md
2. phase6-current-set/PHASE6_09_REPORT.md
3. all-reports/website-reports/ipc-ldn-dispatch/IPC_LDN_DISPATCH.md
4. all-reports/website-reports/ipc-ldn-handler-input-audit/IPC_LDN_HANDLER_INPUT_AUDIT.md
5. all-reports/website-reports/ldn-three-handler-input-audit/LDN_THREE_HANDLER_INPUT_AUDIT.md
6. all-reports/website-reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md
7. all-reports/website-reports/ipc-cmif-descriptor-wire-layout-audit/IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md
8. all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md

Also locate and read the earlier report named:
LP2P_REMAINING_COMMANDS_WIRELESS.md

Phase 6 Task 7 cites this report as an earlier source. If it is not present in the repository or supplied files, explicitly mark it unavailable. Do not reconstruct its full contents from the Phase 6 summary.

PHASE 2 — VERIFY THE TARGET BINARY

Locate the exact 23.6.0 ldn main image used by Phase 6 Task 7.

Expected reported SHA-256:
e11fbc98a7f3bcf740d6dda9544e97adf361561c54714c52420f7b4417724436

If unavailable or mismatched, do not claim independent binary verification.

PHASE 3 — RE-DERIVE THE FIVE COPY PATHS

Inspect the reported locations:
- request-context vtable method 0x231a0;
- PM/handler path 0x92ce0, commands 0x200 and 0x300;
- PM/handler path 0x93a30, commands 0x120, 0x128 and 0x138.

For every command, document:
1. the source pointer and source length;
2. the destination pointer;
3. the fixed copy length;
4. where destination capacity is obtained;
5. whether the destination capacity is compared with the copy length;
6. whether a clamp or allocation-size guarantee exists in an upstream helper;
7. all error branches and return values.

Do not treat a reply-buffer length check as a client-input length check.

PHASE 4 — TRACE THE REQUEST-CONTEXT CONTRACT

Fully decode the relevant request-context vtable method, especially the method at 0x231a0.

Determine whether it:
- returns a client-provided pointer and length;
- returns a server-allocated buffer;
- clamps length;
- verifies writable mapping and permissions;
- guarantees capacity independently of a handler-supplied size;
- can return a pointer with an unknown or zero capacity.

Do not infer safety from the method name or from another service's context vtable.

PHASE 5 — CALLER AND ACL REACHABILITY

Use the 23.6.0 NPDM and service registration evidence to determine:
- whether systemWeb or openWeb can open lp2p:app, lp2p:sys or lp2p:m;
- whether any other relevant retail client can open the affected services;
- whether the five command IDs have a known client builder;
- whether the service is reachable through a real retail call path.

The reported ACL status N/N for lp2p:app and lp2p:sys must be verified against the actual structured ACL if possible. Token presence alone is not proof of complete runtime authorisation.

PHASE 6 — FINAL VERDICT

For each of the five commands, choose:
- CLOSED — capacity or upstream bounds are proven;
- NOT REACHABLE — no relevant caller path is established or ACL blocks the relevant caller;
- PARTIAL — capacity or reachability remains unknown;
- CANDIDATE — destination capacity is demonstrably insufficient and attacker-controlled input can reach the copy;
- CONFIRMED VULNERABILITY — only with a proven attacker-controlled write beyond a valid destination object and a security consequence.

OUTPUT FILE

Write the report to:
PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md

Include:
- summary verdict;
- artifact identity;
- five-command table;
- complete request-context contract;
- caller/ACL analysis;
- exact copy and capacity evidence;
- corrections to earlier reports;
- unresolved questions;
- next validation step.

GLOBAL SELF-REVIEW

1. Verify each address and command ID against the actual binary.
2. Distinguish handler input length from reply-buffer length.
3. Do not assume a fixed-size copy is unsafe without proving destination capacity.
4. Do not assume a service is reachable merely because its dispatcher exists.
5. Label evidence re-used from prior reports as SOURCE-REPORTED.
6. Do not transfer evidence between firmware versions.
7. List all files and binaries actually read.
8. Do not claim a vulnerability without attacker control, reachable unsafe use and consequence.`,"high"),
 task(4,"phase7-4-nfc-c1-rf-provenance-closure","NFC Candidate C1 and RF-to-Host Provenance","nfc","#ffb020",["NFC", "C1", "provenance", "controller"],"PHASE7_04_NFC_C1_AND_RF_PROVENANCE_CLOSURE.md","Resolve the only new static NFC bounds anomaly from Phase 6 and determine what can be established about the opaque controller-to-host input path.",["Re-read Phase 6 Task 4 and earlier NFC reports.", "Verify the 0x21c allocation and C1 read arithmetic.", "Decode the w11 == 0 state condition.", "Trace the 0x55f38 command transaction and command family 0xa2.", "Determine whether the over-read data is copied, transmitted or merely consumed internally.", "Inspect available controller firmware evidence without assuming it is decryptable.", "Determine whether physical tag input can reach the relevant host-side state.", "Keep the final result as unknown if the RF/controller layer cannot be analysed."],`You are performing Project Zero Phase 7 Task 4: NFC Candidate C1 and RF-to-Host Provenance Closure.

OBJECTIVE

Resolve Phase 6 Task 4 Candidate C1, a reported fixed-size read extending beyond a 0x21c-byte tag-image allocation, and improve the provenance analysis from physical NFC input to the host-side parser.

Do not call C1 an exploitable over-read or information disclosure unless the state, source, destination and consequence are all established.

PHASE 1 — READ THE INPUT REPORTS

Read:

1. phase6-current-set/PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md
2. phase6-current-set/PHASE6_09_REPORT.md
3. all-reports/website-reports/nfc-application-area-consumers/NFC_APPLICATION_AREA_CONSUMERS.md
4. all-reports/website-reports/nfc-cmif-command-binding/NFC_CMIF_COMMAND_BINDING.md
5. all-reports/website-reports/nfc-nfp-input-boundary-audit/NFC_NFP_INPUT_BOUNDARY_AUDIT.md
6. all-reports/website-reports/nfc-nfp-input-reachability/NFC_NFP_INPUT_REACHABILITY.md
7. all-reports/website-reports/nfc-nfp-parser-provenance/NFC_NFP_INPUT_PROVENANCE.md
8. all-reports/research-repo/reports/2026-12-13-vulnerability-hunt/task-5-nfc-nfp/TASK5_REPORT.md
9. all-reports/research-repo/reports/2026-12-20-task13-nfc-reachability/NFC_NFP_INPUT_REACHABILITY.md
10. all-reports/research-repo/reports/2026-12-20-task13-nfc-reachability/evidence/ANALYSIS_NOTES.md
11. all-reports/research-repo/reports/2026-12-25-phase-consolidation/README.md
12. all-reports/research-repo/reports/2026-12-25-phase-consolidation/CONSOLE_TESTS.md

PHASE 2 — VERIFY THE NFC ARTIFACTS

Use the exact 23.6.0 NFC main image and controller blob identified by Phase 6 Task 4.

Reported identities:
- NFC main SHA-256: 50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6
- ST21NFCD controller blob SHA-256: 989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c

If unavailable or mismatched, state that the report's binary findings could not be independently reproduced.

PHASE 3 — RE-DERIVE CANDIDATE C1

Inspect the reported function 0x5c690 and its callers.

Reconstruct:
- allocation of the 0x21c-byte tag image;
- source pointer and read length;
- the exact arithmetic producing the reported end at x19+0x408;
- the difference between allocation size and read endpoint;
- the branch condition involving w11 == 0;
- the origin and allowed values of the state inputs reported around 0xa0560 and 0x60e80.

Determine whether the condition is:
- statically reachable;
- impossible under proven invariants;
- dependent on unknown internal-service state;
- reachable only under an unverified physical-tag/controller condition.

PHASE 4 — TRACE THE READ CONSEQUENCE

Inspect:
- 0x62bd0;
- 0x55f38;
- the command family around 0xa2;
- any buffer or controller transaction receiving the resulting data.

Determine whether the read:
- stays within the actual allocated object due to allocator layout;
- reads adjacent heap data;
- is copied to another buffer;
- is sent to a tag or controller;
- affects a privileged operation;
- has no demonstrated externally observable effect.

Do not infer a heap disclosure merely because a static read extends beyond the requested allocation size.

PHASE 5 — RF/CONTROLLER PROVENANCE

Trace the host driver path that loads:
rom:/ST21NFCD_01_05_6811.bin

Determine what can be proven about:
- RF/controller input;
- controller response framing;
- transfer to the host-side 0x21c record;
- integrity/HMAC checks;
- host-side tag validation.

If the controller blob is opaque or cannot be analysed, explicitly leave its internal parser UNKNOWN. Do not claim that the first RF parser is safe or unsafe without evidence.

PHASE 6 — FINAL VERDICT

Provide separate verdicts for:
A. C1 arithmetic;
B. C1 state reachability;
C. C1 consequence;
D. physical RF-to-host provenance;
E. reviewed host-side parser bounds.

Use PARTIAL or UNKNOWN wherever required.

OUTPUT FILE

Write the report to:
PHASE7_04_NFC_C1_AND_RF_PROVENANCE_CLOSURE.md

Include:
- verdict;
- exact artifact identities;
- C1 arithmetic and instruction trace;
- state-condition provenance;
- consumer/transaction trace;
- RF/controller provenance;
- integrity-gate analysis;
- corrections to earlier reports;
- evidence table;
- unresolved questions;
- exact next validation step.

GLOBAL SELF-REVIEW

1. Verify every address and length against the correct NFC binary.
2. Verify the 0x21c allocation and the full source-read interval.
3. Separate static arithmetic from runtime reachability.
4. Separate host-side parsing from opaque controller firmware.
5. Do not claim a disclosure, crash or memory-corruption vulnerability without evidence of consequence.
6. Do not assume a physical tag can produce a valid HMAC unless key provisioning and acceptance are established.
7. List all files and binaries actually inspected.
8. Preserve UNKNOWN where the controller blob or required runtime evidence is unavailable.`,"high"),
 task(5,"phase7-5-ns-web-ipc-handler-audit","NS Web IPC: Handler and Descriptor Validation","ipc","#4da3ff",["ns:web", "IPC", "descriptor", "handler-audit"],"PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md","Audit the 11 ns:web/ns:sweb commands. Phase 6 verified the common dispatcher shape and limited handler checks, but did not decode the full handler/vtable behaviour.",["Verify the exact 23.6.0 NS binary and service registration.", "Re-derive the 11-command switch.", "Decode all handler bodies and request-context vtable calls.", "Identify pointer, length, count, descriptor and handle use.", "Determine caller access from structured ACL evidence.", "Check whether any handler forwards data to a more privileged component.", "Record negative results and unresolved handlers.", "Do not treat an audit gap as a vulnerability."],`You are performing Project Zero Phase 7 Task 5: NS Web IPC Handler and Descriptor Validation.

OBJECTIVE

Audit the 11 ns:web/ns:sweb commands reported in Phase 6 Task 7. The dispatcher and common SFCI/header checks were partially verified, but most handler bodies and request-context descriptor operations remain unknown.

Determine whether any command has an unchecked attacker-controlled input reaching an unsafe operation. Do not claim a vulnerability merely because a handler has not yet been decoded.

PHASE 1 — READ THE INPUT REPORTS

Read:

1. phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md
2. phase6-current-set/PHASE6_09_REPORT.md
3. all-reports/website-reports/ipc-server-dispatch-decode/IPC_SERVER_DISPATCH_DECODE.md
4. all-reports/website-reports/ipc-server-dispatch-decode_v2/IPC_SERVER_DISPATCH_DECODE.md
5. all-reports/website-reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md
6. all-reports/website-reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md
7. all-reports/website-reports/ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md
8. all-reports/website-reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md
9. all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md
10. all-reports/website-reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md

Compare versioned reports and retain unresolved discrepancies.

PHASE 2 — VERIFY THE 23.6.0 NS BINARY

Locate the exact NS main image used by Phase 6 Task 7.

Reported SHA-256:
9bbbd01302e619cacfb51cdf255c5957fe9a47fd44caed174b091d25969adb36

Do not substitute another build. Record the binary hash, size, extraction method and address convention.

PHASE 3 — RE-DERIVE THE DISPATCHER AND COMMAND TABLE

Inspect:
- dispatcher 0x17e4dc;
- handler regions around 0x17e658 and 0x17e70c;
- command range 0x1f34 through 0x1f3f;
- all referenced request-context vtable slots.

Identify the exact 11 command IDs, their handler destinations and the complete branch structure.

PHASE 4 — DECODE EACH HANDLER

For every command, document:
- minimum input length;
- raw fields and their signedness;
- descriptor types and directions;
- buffer pointers and lengths;
- count and index validation;
- output buffers and handles;
- downstream calls;
- error handling;
- any caller identity or capability check.

Decode the request-context vtable functions used by the handlers. Do not assume the ldn vtable contract applies to NS without confirming the actual implementation.

PHASE 5 — CALLER AND PRIVILEGE ANALYSIS

Verify service registration and ACLs for systemWeb and openWeb.

Distinguish:
- permission to open a service;
- actual client construction;
- successful command dispatch;
- attacker control of command data.

Trace any forwarding into another service and identify the complete caller-to-sink path. Do not describe a confused deputy unless the forwarding chain and security consequence are demonstrated.

PHASE 6 — FINAL VERDICT

Classify every command as:
- CLOSED — bounded and validated in the reviewed path;
- PARTIAL — some handler or descriptor semantics remain unknown;
- NOT REACHABLE — relevant caller access is disproven;
- CANDIDATE — a complete unsafe path is statically demonstrated but consequence remains unverified;
- CONFIRMED VULNERABILITY — only with attacker control, reachable unsafe use and consequence proven.

OUTPUT FILE

Write the report to:
PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md

Include:
- executive verdict;
- binary identity;
- 11-command dispatch table;
- per-command input/descriptor analysis;
- request-context vtable analysis;
- ACL and caller analysis;
- forwarding/privilege analysis;
- negative results;
- corrections to earlier reports;
- evidence and unresolved questions.

GLOBAL SELF-REVIEW

1. Verify all 11 command IDs and handler destinations from the binary.
2. Verify every address, length, count and branch condition.
3. Mark prior-report evidence SOURCE-REPORTED unless independently re-derived.
4. Do not treat service ACL access as proof of command reachability.
5. Do not treat an undecoded handler as evidence of a defect.
6. Do not claim a confused deputy without a complete cross-service chain.
7. Do not transfer evidence across firmware versions.
8. List every report and binary actually inspected.
9. Do not claim a vulnerability without proof of attacker control, unsafe use and consequence.`,"medium"),
 task(6,"phase7-6-settings-request-buffer-consumer-closure","Settings set:sys cmd 3/4: Request Buffer and Consumer Closure","ipc","#7c5cff",["Settings", "set:sys", "request-buffer", "consumer"],"PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md","Resolve whether the set:sys cmd 3/4 fixed-size copy path can receive a source buffer smaller than the copy length. Establish the request-context capacity contract and downstream consumer behaviour.",["Read Phase 6 Task 5 and earlier Settings reports.", "Verify the 23.6.0 Settings binary.", "Decode request-context method +0x10 and relevant buffer methods.", "Re-derive cmd 3/4 source and destination sizes.", "Determine whether the source is client-controlled.", "Determine whether capacity is guaranteed upstream.", "Trace persistence and downstream readers where feasible.", "Do not generalise this result to the 154 unresolved consumers."],`You are performing Project Zero Phase 7 Task 6: Settings set:sys Request Buffer and Consumer Closure.

OBJECTIVE

Resolve the specific unresolved Phase 6 Settings candidate involving set:sys commands 3 and 4.

Phase 6 reports a fixed-size 0x100-byte copy path and no capacity check in the identified consumer. However, the request-context source at method +0x10 was not proven to be a client scalar or a buffer with insufficient capacity.

Determine the actual source-buffer contract and whether attacker-controlled input can reach a copy that exceeds the valid source or destination object.

Do not repeat the full Settings command audit. Do not claim the 154 unresolved consumer paths are vulnerabilities.

PHASE 1 — READ THE INPUT REPORTS

Read:

1. phase6-current-set/PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md
2. phase6-current-set/PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md
3. phase6-current-set/PHASE6_09_REPORT.md
4. all-reports/website-reports/settings-unchecked-value-use/SETTINGS_UNCHECKED_VALUE_USE.md
5. all-reports/website-reports/settings-value-range-internal/SETTINGS_VALUE_RANGE_INTERNAL.md
6. all-reports/website-reports/ipc-settings-dispatch/IPC_SETTINGS_DISPATCH.md
7. all-reports/website-reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md
8. all-reports/website-reports/ipc-cmif-descriptor-wire-layout-audit/IPC_CMIF_DESCRIPTOR_WIRE_LAYOUT_AUDIT.md
9. all-reports/website-reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md

PHASE 2 — VERIFY THE 23.6.0 SETTINGS BINARY

Use the exact binary identity reported by Phase 6 Task 5:

SHA-256:
aff514adc3c47453d92e086e0540293fcd2686e9b29f06619a860d2598fd8872

If unavailable or mismatched, do not claim independent re-analysis.

PHASE 3 — TRACE CMD 3 AND CMD 4

Re-derive:
- handler entry points;
- command IDs and dispatch mapping;
- source buffer pointer and length;
- destination object and capacity;
- fixed-size copy operations;
- consumer calls at 0x26c20 and 0x280f0, where applicable;
- null checks and all error paths.

Verify the reported 0x100-byte copy directly. Determine whether the source length is checked before use.

PHASE 4 — DECODE REQUEST-CONTEXT METHODS

Resolve the request-context vtable methods used by cmd 3/4, especially:
- method +0x10;
- method +0x28;
- method +0x30;
- method +0x40;
- method +0x48.

Determine whether method +0x10 returns:
- a raw client pointer;
- a mapped descriptor;
- a server-owned buffer;
- a pointer/length pair whose capacity is guaranteed by the framework.

Identify any upstream length or permission checks. Do not infer the contract from method names or another sysmodule's vtable.

PHASE 5 — TRACE THE VALUE TO ITS CONSUMER

Determine whether the source data is attacker-controlled and whether the value is stored persistently.

Trace the downstream readers of the affected setting where possible. If the readers are outside the Settings module or unavailable, state that limitation.

Do not assume that a missing local check is unsafe if the framework already guarantees a sufficient buffer.

PHASE 6 — FINAL VERDICT

Give separate results for:
A. cmd 3 source provenance;
B. cmd 4 source provenance;
C. source and destination capacity;
D. client reachability;
E. persistent and downstream use.

Use CLOSED, PARTIAL, CANDIDATE or UNKNOWN as appropriate.

OUTPUT FILE

Write the report to:
PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md

Include:
- verdict;
- artifact identity;
- cmd 3 trace;
- cmd 4 trace;
- request-context vtable analysis;
- source/destination capacity table;
- caller control and ACL analysis;
- persistence/downstream-reader analysis;
- corrections to Phase 6 and earlier Settings reports;
- evidence table;
- unresolved questions.

GLOBAL SELF-REVIEW

1. Verify all addresses, offsets and copy sizes from the actual binary.
2. Prove the request-context contract rather than assuming it.
3. Distinguish source capacity from destination capacity.
4. Distinguish client-controlled input from internally generated data.
5. Do not generalise cmd 3/4 results to unrelated Settings commands.
6. Do not claim a vulnerability without a reachable unsafe operation and demonstrated consequence.
7. List all inputs actually read and binaries actually inspected.
8. State all unavailable downstream consumers or runtime evidence.`,"medium"),
 task(7,"phase7-7-peer-wkc-concurrency-unload-closure","Peer_WKC Concurrency and Module-Unload Boundary","layers","#ff7a59",["Peer_WKC", "concurrency", "unload", "lifecycle"],"PHASE7_07_PEER_WKC_CONCURRENCY_UNLOAD_CLOSURE.md","Phase 6 substantially closed the original Peer_WKC ownership theory. This task should address only the remaining concurrency and unload questions, not repeat the callback-table inventory.",["Read Phase 6 Task 3 and earlier lifetime reports.", "Do not repeat the five-table inventory unless needed to verify a disputed fact.", "Trace setter callers and thread/dispatch contexts.", "Determine whether registration can occur while dispatch is active.", "Trace host applet/module unload and finalization boundaries.", "Identify any possible callback after owner unload.", "Distinguish static possibility from observed runtime ordering.", "Close the issue if no credible concurrent or post-unload path exists in scope."],`You are performing Project Zero Phase 7 Task 7: Peer_WKC Concurrency and Module-Unload Boundary Closure.

OBJECTIVE

Resolve only the residual Peer_WKC questions left open by Phase 6 Task 3:

1. Can a callback table be rewritten while another thread is reading or dispatching it?
2. Can a callback pointer remain usable after the host module or applet image that supplied it is unloaded?
3. Can a callback execute after its owning context or module has been destroyed?

Do not repeat the completed callback-table ownership and slot inventory except where necessary to verify a specific disputed point.

PHASE 1 — READ THE INPUT REPORTS

Read:

1. phase6-current-set/PHASE6_03_PEER_WKC_REGISTRATION_TEARDOWN.md
2. phase6-current-set/PHASE6_09_REPORT.md
3. all-reports/website-reports/peer-wkc-callback-lifetime-synchronization/PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md
4. all-reports/website-reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md
5. all-reports/website-reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md
6. all-reports/website-reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md
7. all-reports/website-reports/peer-wkc-lifetime-source-reconciliation/PEER_WKC_LIFETIME_SOURCE_RECONCILIATION.md
8. all-reports/website-reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md
9. all-reports/website-reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md
10. all-reports/website-reports/peer-wkc-provider-teardown-lifetime/PEER_WKC_PROVIDER_TEARDOWN.md
11. all-reports/website-reports/peer-wkc-teardown-race-test-design/PEER_WKC_TEARDOWN_SYNCHRONIZATION_TEST_DESIGN.md

PHASE 2 — VERIFY ONLY THE REQUIRED ARTIFACTS

Use the exact 23.6.0 peer_wkc and host applet artifacts from Phase 6 Task 3.

Verify hashes before reusing prior conclusions. Do not silently transfer evidence from another variant.

PHASE 3 — TRACE CONCURRENT REGISTRATION AND DISPATCH

For the relevant callback setters and dispatchers:
- identify their callers;
- identify their thread or execution context where statically available;
- identify locks, atomics, barriers or other synchronisation;
- determine whether registration can happen after normal dispatch begins;
- determine whether duplicate registration can overwrite a live table;
- determine whether partial table replacement can be observed.

A lack of locks alone is not proof of a race. Establish a plausible concurrent schedule or mark the question UNKNOWN.

PHASE 4 — TRACE MODULE AND APPLET LIFETIME

Inspect available module loading, applet lifecycle and finalization evidence.

Determine:
- when host code pointers are registered;
- whether the host image remains resident while callbacks can execute;
- whether module unload is possible while a Peer_WKC table still references host code;
- whether teardown waits for in-flight callbacks;
- whether any callback can outlive its owner;
- whether the OS loader provides a relevant guarantee.

If the required OS loader implementation or runtime observation is unavailable, state that limitation. Do not invent loader guarantees.

PHASE 5 — FINAL VERDICT

Give separate verdicts for:
A. concurrent table replacement;
B. torn or mixed table reads;
C. module unload;
D. callback-after-owner-destruction;
E. in-flight callback teardown.

Use CLOSED, PARTIAL or UNKNOWN as appropriate. A theoretical possibility must not be promoted to a vulnerability.

OUTPUT FILE

Write the report to:
PHASE7_07_PEER_WKC_CONCURRENCY_UNLOAD_CLOSURE.md

Include:
- executive verdict;
- exact artifact identities;
- setter/dispatcher execution-context analysis;
- concurrency schedule analysis;
- module and applet lifetime trace;
- evidence-backed negative results;
- corrections to earlier reports;
- unresolved questions;
- whether further work is justified.

GLOBAL SELF-REVIEW

1. Do not repeat already-closed table ownership work as a new finding.
2. Verify all claimed caller and lifecycle edges.
3. Distinguish lack of observed concurrency from proof of impossibility.
4. Distinguish module residency assumptions from verified loader behaviour.
5. Do not claim use-after-free or a race without a complete path.
6. Do not transfer evidence between variants without verification.
7. List all files and binaries actually inspected.
8. State unavailable runtime or loader evidence explicitly.`,"medium"),
 task(8,"phase7-8-usb-hid-report-descriptor-path-audit","USB HID Report-Descriptor Parser Discovery","network","#95a5a6",["USB", "HID", "report-descriptor", "parser-discovery"],"PHASE7_08_USB_HID_REPORT_DESCRIPTOR_PATH_AUDIT.md","Identify the actual 23.6.0 HID report-descriptor parser and trace the path from an attached USB HID device to the first parser and its length/count handling. This is an attack-surface discovery task, not a vulnerability hunt by assumption.",["Read the USB and HID hypothesis reports.", "Verify the 23.6.0 USB/HID artifact identities.", "Identify the parser entry point rather than assuming one.", "Trace device enumeration to descriptor parsing.", "Identify descriptor length, item count, nesting and allocation checks.", "Identify whether the parser is reachable from a standard external HID device.", "Report negative findings and unknown components.", "Do not claim a parser vulnerability based on a generic HID hypothesis."],`You are performing Project Zero Phase 7 Task 8: USB HID Report-Descriptor Parser Discovery.

OBJECTIVE

Determine whether and where Horizon OS 23.6.0 parses USB HID report descriptors supplied by an external USB HID device.

The earlier hypothesis report did not establish the target parser or an attacker-to-parser path. This task is an attack-surface and bounds audit only. Do not assume a vulnerability exists.

PHASE 1 — READ THE INPUT REPORTS

Read:

1. phase6-current-set/PHASE6_09_REPORT.md
2. all-reports/research-repo/reports/hypotheses/HYPOTHESIS_2_USB_HID_RESEARCH.md
3. all-reports/research-repo/reports/hypotheses/HYPOTHESES_1_2_3_SUMMARY.md
4. all-reports/research-repo/reports/2026-12-13-independent-review/23.6_usb_host_descriptor_audit.md
5. all-reports/research-repo/reports/2026-12-13-independent-review/23.6_static_surface_triage.md
6. all-reports/research-repo/RESEARCH_SUMMARY.md
7. all-reports/discord-reports/1580954473117777920-BT6_CONTROLLER_PAIRING.md only if it contains relevant USB/HID evidence; otherwise do not use it as a USB source.

PHASE 2 — VERIFY TARGET ARTIFACTS

Locate the exact 23.6.0 USB and HID sysmodule images.

Task 9 reports:
- usb main SHA-256 beginning \`806daefe\`;
- hid main SHA-256 beginning \`904011a4\`.

Verify the full hashes and sizes from the actual files. Do not use abbreviated hashes as identity verification.

PHASE 3 — FIND THE ACTUAL HID REPORT PARSER

Search for:
- HID report descriptor handling;
- descriptor type and length fields;
- short and long item parsing;
- report ID handling;
- report size/count accumulation;
- collection nesting;
- usage/page tables;
- allocation and buffer sizing.

Identify the first actual parser function and its callers. Do not identify a function as a parser solely from a string, symbol name or generic HID reference.

PHASE 4 — TRACE EXTERNAL DEVICE REACHABILITY

Trace the path from USB enumeration and descriptor transfer to the HID parser.

Determine:
- whether a standard external USB HID device can supply the bytes;
- whether the bytes are copied or transformed before parsing;
- whether the parser receives the original device-controlled length;
- whether a prior USB parser validates the descriptor;
- whether the HID parser is reachable for keyboard, mouse and gamepad classes.

Keep the already-reviewed USB configuration-descriptor checks separate from HID report-descriptor parsing.

PHASE 5 — BOUNDS AND RESOURCE ANALYSIS

For each parser stage, document:
- descriptor length;
- cursor advancement;
- item length;
- report size/count arithmetic;
- integer width and signedness;
- maximum collection or nesting depth;
- allocation size and failure handling;
- bounds checks before every read/write;
- whether malformed input can reach the operation.

Do not claim memory corruption from a generic missing check without demonstrating an invalid access.

PHASE 6 — FINAL VERDICT

Choose:
- NO PARSER FOUND IN SCOPE;
- PARSER FOUND, INPUT REACHABILITY UNKNOWN;
- PARSER FOUND, INPUT BOUNDED;
- PARTIAL — specific checks remain unresolved;
- CANDIDATE — a concrete attacker-controlled unsafe operation is demonstrated;
- CONFIRMED VULNERABILITY — only with a complete trigger-to-consequence chain.

OUTPUT FILE

Write the report to:
PHASE7_08_USB_HID_REPORT_DESCRIPTOR_PATH_AUDIT.md

Include:
- verdict;
- artifact identities and hashes;
- parser identification;
- enumeration-to-parser call chain;
- descriptor format and bounds table;
- resource and allocation analysis;
- reachability assessment;
- negative results;
- corrections to earlier hypotheses;
- unresolved questions;
- exact next validation step.

GLOBAL SELF-REVIEW

1. Verify the parser entry point from actual code.
2. Verify every length, count, offset and allocation calculation.
3. Separate USB configuration-descriptor parsing from HID report-descriptor parsing.
4. Do not infer external reachability from the presence of a parser.
5. Do not claim a vulnerability from a generic hypothesis.
6. Label all unverified paths UNKNOWN.
7. List all reports and binaries actually inspected.
8. Do not transfer evidence from another firmware version.`,"low"),
];
export const seedTasks = researchTasks;

/**
 * Task-page UI strings (English only, same for every locale).
 * One typed object on purpose: the previous Object.assign chain let
 * later keys silently overwrite earlier ones (priority/status changed
 * type three times) and a missing key crashed the whole page.
 * tests/tasks-validation.test.mjs asserts every ui.* key used by the
 * components exists here.
 */
const ui = {
  nav: 'Research tasks',
  eyebrow: 'PROJECT ZERO',
  title: 'Research tasks',
  heading: 'Research tasks',
  intro: 'Phase 7 research tasks. Claim a task, copy its AI prompt, and submit the required Markdown report.',
  metaTitle: 'Research tasks',
  metaDescription: 'Phase 7 research tasks for PROJECT ZERO.',
  kicker: 'Phase 7 · evidence-first research',
  subheading: 'Phase 7 tasks prepared from the Phase 6 exit review and all project reports. Each task includes a ready-to-copy AI prompt and a required Markdown report.',
  phase: 'Phase 7',
  phaseLabel: 'Phase',
  task: 'Task',
  tasks: 'tasks',
  priority: 'Priority',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  priorityLabels: { high: 'High', medium: 'Medium', low: 'Low' },
  status: {
    active: 'Active',
    open: 'Open',
    claimed: 'Claimed',
    'in-progress': 'In progress',
    review: 'In review',
    done: 'Done',
    completed: 'Completed',
  },
  statusLabels: {
    active: 'Active',
    'in-progress': 'In progress',
    review: 'In review',
    done: 'Done',
  },
  available: 'Available',
  free: 'Available',
  taken: 'Claimed',
  claimed: 'Claimed',
  claimedBy: 'Claimed by',
  open: 'Open',
  active: 'Active',
  done: 'Done',
  inProgress: 'In progress',
  reviewed: 'Reviewed',
  assignee: 'Assignee',
  due: 'Due',
  output: 'Required output',
  checklist: 'Checklist',
  prompt: 'AI prompt',
  copy: 'Copy prompt',
  copyPrompt: 'Copy AI prompt',
  copied: 'Copied',
  showPrompt: 'Show AI prompt',
  hidePrompt: 'Hide AI prompt',
  claim: 'Claim task',
  claimHint: 'Enter your name and Discord username to claim this task.',
  claimDone: 'Task claimed.',
  unclaim: 'Release',
  release: 'Release',
  releaseDone: 'Task released.',
  reopen: 'Reopen',
  reopenDone: 'Task reopened.',
  yourName: 'Your name / Discord',
  namePlaceholder: 'Your name',
  discordPlaceholder: 'Discord username',
  name: 'Name',
  discord: 'Discord',
  claiming: 'Claiming...',
  submitReview: 'Submit for review',
  submitReport: 'Submit report',
  submitReportHint: 'Paste the report link or a summary for review.',
  submitReportDone: 'Report submitted for review.',
  reportPlaceholder: 'Report link or summary',
  reportUrl: 'Report URL',
  report: 'Report',
  markDone: 'Mark done',
  doneDone: 'Task marked done.',
  uploadTitle: 'Upload report',
  uploadHint: 'Upload your completed Markdown report or supporting files.',
  uploadReport: 'Upload report',
  dropHere: 'Drop files here',
  chooseFile: 'Choose file',
  chooseFolder: 'Choose folder',
  selectedFiles: 'Selected files',
  clearFiles: 'Clear files',
  uploading: 'Uploading…',
  thankYou: 'Thank you — report received.',
  uploadError: 'Upload failed. Please try again.',
  uploadNotConfigured: 'Upload is not configured.',
  fileTooLarge: 'File is too large.',
  badFileType: 'Unsupported file type.',
  submitted: 'Submitted',
  viewReport: 'View report',
  commonTitle: 'Common rules',
  common: [
    'Work only on your own device and your own firmware dump.',
    'Static analysis first; do not run untrusted payloads. Never include secrets, keys, tokens or personal data in the report.',
    'Separate confirmed facts, strong inferences, and speculation.',
    'Cite exact functions, addresses, offsets, and evidence files.',
    'Submit one self-contained English Markdown report with a verdict at the top.',
  ],
  noteTitle: 'Before you start',
  note: 'Claim a task before working on it so work is not duplicated. All Phase 7 tasks can be worked independently; Tasks 1-4 target the strongest open leads first.',
  footerTitle: 'Submit your report',
  footerText: 'Upload the completed Markdown report for your claimed task.',
  backHome: 'Back home',
  all: 'All',
  search: 'Search tasks',
  noTasks: 'No tasks found.',
  save: 'Save',
  cancel: 'Cancel',
  addTask: 'Add task',
  edit: 'Edit',
  delete: 'Delete',
  error: 'Something went wrong. Please try again.',
  success: 'Saved.',
};
export type TasksUi = typeof ui;
export const tasksUi: Record<Locale, TasksUi> = Object.fromEntries(
  locales.map((locale) => [locale, ui]),
) as Record<Locale, TasksUi>;
