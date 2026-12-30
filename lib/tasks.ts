import { locales, type Locale } from '@/lib/content';
export type TaskStatus = 'active' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';
export interface TaskText { description: string; checklist: string[]; }
export interface ResearchTask { id: string; number: string; title: string; summary?: string; prompt: string; output: string; priority: TaskPriority; phase?: number; tags?: string[]; icon: TaskIcon; color: string; status: TaskStatus; assignee: string | null; assigneeDiscord?: string | null; reportUrl?: string | null; updatedAt?: string; createdAt?: string; due?: string; reviewed?: boolean; text: Record<Locale, TaskText>; }
function taskText(description: string, checklist: string[]): Record<Locale, TaskText> { return Object.fromEntries(locales.map((l) => [l, { description, checklist }])) as Record<Locale, TaskText>; }
const rules = ' Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads. Never include secrets, keys, tokens or personal data in the report. Separate confirmed facts, strong inferences, and speculation. Cite exact functions, addresses, offsets, and evidence files. Mark negative results clearly. Submit one self-contained English Markdown report with hashes/provenance and a verdict at the top.';
function task(number: number, id: string, title: string, icon: TaskIcon, color: string, tags: string[], output: string, description: string, checklist: string[], prompt: string, priority: TaskPriority = 'high', phase = 8): ResearchTask { return { id, number: String(number), title, summary: description, prompt: prompt + rules, output, priority, phase, tags, icon, color, status: 'active', assignee: null, assigneeDiscord: null, reportUrl: null, updatedAt: '2026-12-30', createdAt: '2026-12-30', due: '2027-03-31', reviewed: false, text: taskText(description, checklist) }; }
const checklist = ['Read the full prompt before starting', 'Static analysis first; cite exact evidence', 'Separate confirmed / inferred / speculative', 'Submit one English Markdown report with verdict at top'];
export const researchTasks: ResearchTask[] = [
 task(1,"phase8-1-browser-allocation-safety-closure","Browser Allocation-Safety Closure","network","#7c5cff",["browser", "WebKit", "allocation", "WC-01"],"PHASE8_01_BROWSER_ALLOCATION_SAFETY_CLOSURE.md","Close the remaining browser allocation-safety questions from earlier WC-01/WebKit work: trace allocation sizes, failure handling and bounds in the 23.6.0 web stack and determine whether page-controlled input can reach an unsafe allocation or copy.",["Read prior WC-01 and browser reports", "Verify exact 23.6.0 BrowserDll artifacts and hashes", "Trace allocation size calculations and failure paths", "Trace page-controlled lengths to allocations and copies", "Separate proven bounds from unknown reachability", "Submit one English Markdown report with verdict at top"],`You are performing Project Zero Phase 8 Task 1: Browser Allocation-Safety Closure.

Target firmware is Horizon OS 23.6.0. Use 23.5.0 only for comparison and label any other-version evidence OTHER-VERSION. Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads, do not contact external servers, and never include secrets, keys, tokens or personal data. Separate confirmed facts, strong inferences and speculation. Cite exact files, hashes, functions, addresses and offsets. Honest UNKNOWN/PARTIAL verdicts are required; no vulnerability, crash, exploit primitive or jailbreak may be claimed without a complete trigger-to-consequence chain.

OBJECTIVE
Determine whether page-controlled input in the 23.6.0 browser/WebKit stack (webkit_wkc, oss_wkc, peer_wkc and the web applets) can influence an allocation size, an allocation-failure path, or a subsequent copy/write so that memory safety is violated. Earlier WC-01 work left allocation-safety and serializer/binding questions partially open; close them with instruction-level evidence or mark them honestly UNKNOWN.

PHASE 1 - READ THE INPUT REPORTS
All prior browser/WC-01 reports in the corpus, including PHASE5_WC01_XPATH_SERIALIZER.md, the WC-01 serializer binding and XPath virtual-dispatch audits, PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md, PHASE6_09_REPORT.md and PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md.
Read them completely before analysing. Record any input that is missing; do not invent its contents.

PHASE 2 - VERIFY ARTIFACTS
Identify the exact 23.6.0 binaries you analyse. Record package-relative paths, sizes and full SHA-256 hashes. Do not substitute another firmware version silently.

PHASE 3 - ANALYSIS
1. Inventory allocation sites reachable from page-controlled data (DOM, XPath, serializer, pasteboard and related bindings).
2. For each site, derive the size arithmetic exactly: operand widths, signedness, multiplication/addition overflow checks, and minimum/maximum values.
3. Trace allocation-failure handling: null checks, exception paths, and whether a failed or undersized allocation is later written to.
4. Trace the copy/write length against the allocated capacity for every case.
5. Establish retail reachability from a normal web page, or state exactly where the chain breaks.

PHASE 4 - VERDICT
Give separate verdicts for each sub-question using CLOSED, PARTIAL, UNKNOWN, NOT TESTED or CANDIDATE. A candidate requires attacker-controlled input, a concrete unsafe operation, and a demonstrated consequence path. State negative results and bounded searches exactly.

OUTPUT FILE
Write the report to:
PHASE8_01_BROWSER_ALLOCATION_SAFETY_CLOSURE.md

Include: executive verdict at the top; artifact identities and hashes; input reports actually read; call/data-flow trace with exact addresses; bounds and arithmetic; reachability analysis; corrections to prior reports; evidence table; unresolved questions; exact next validation step.

GLOBAL SELF-REVIEW
1. Recheck every address, offset, size and hash against the correct 23.6.0 image.
2. Verify arithmetic for every case, not only the favourable one.
3. Separate proven facts from inference and speculation.
4. Do not claim a vulnerability without a complete chain.
5. Label unavailable inputs and untested runtime behaviour explicitly.
6. Mark each required phase DONE, PARTIAL or MISSING with evidence.`,"high",8),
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
9. State all unavailable inputs and runtime tests explicitly.`,"high",7),
 task(3,"phase8-3-nfc-c1-allocation-consumer-closure","NFC C1 Allocation and Consumer Closure","nfc","#00b894",["NFC", "C1", "allocation", "consumer"],"PHASE8_03_NFC_C1_ALLOCATION_AND_CONSUMER_CLOSURE.md","Resolve NFC candidate C1: trace the caller of 0x5c690 for the true input allocation size and finish tracing command 0xa2 through 0x62bd0/0x55f38 to the final consumer of the extra bytes.",["Read PHASE7_04 NFC report", "Verify NFC main and ST21NFCD hashes", "Trace caller of 0x5c690 and input allocation size", "Trace 0x62bd0 command 0xa2 to final consumer", "Decide over-read disclosure, safe allocation, or UNKNOWN", "Submit one English Markdown report with verdict at top"],`You are performing Project Zero Phase 8 Task 3: NFC C1 Allocation and Consumer Closure.

Target firmware is Horizon OS 23.6.0. Use 23.5.0 only for comparison and label any other-version evidence OTHER-VERSION. Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads, do not contact external servers, and never include secrets, keys, tokens or personal data. Separate confirmed facts, strong inferences and speculation. Cite exact files, hashes, functions, addresses and offsets. Honest UNKNOWN/PARTIAL verdicts are required; no vulnerability, crash, exploit primitive or jailbreak may be claimed without a complete trigger-to-consequence chain.

OBJECTIVE
Phase 7 Task 4 proved static arithmetic: in NFC main function 0x5c690 the checked input length is 0x21c, but on the w11==0 path (input byte 0x5b == 3) code reads ranges ending at input+0x408, up to 0x1ec bytes past the checked length, and passes them to 0x62bd0 which uses command byte 0xa2 and calls 0x55f38. Resolve the two open questions: (A) the true runtime allocation size behind the input pointer, by tracing every caller of 0x5c690; (B) the final consumer/destination of the extra bytes, by finishing the 0x62bd0/0x55f38 trace. Also assess physical tag/controller reachability of byte 0x5b == 3 and any earlier validation or integrity checks.

PHASE 1 - READ THE INPUT REPORTS
PHASE7_04_NFC_C1_AND_RF_PROVENANCE_CLOSURE.md, PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md and all earlier NFC/nfp reports in the corpus. Note Alfredo corrections: NFC debug is debug-only; nfp:user has 25 commands, nfp:sys 106.
Read them completely before analysing. Record any input that is missing; do not invent its contents.

PHASE 2 - VERIFY ARTIFACTS
Identify the exact 23.6.0 binaries you analyse. Record package-relative paths, sizes and full SHA-256 hashes. Do not substitute another firmware version silently.

PHASE 3 - ANALYSIS
1. Re-verify NFC main (564,129 bytes, SHA-256 50cb974c4be63a09d3459b34dd1fa1e306c3bd550f38c77695bc8f03a41e95a6) and ST21NFCD blob (199,548 bytes, SHA-256 989cfa7cdb7f4e2b1741fb6d720eb05904a3bcff896db16776659739a71f344c) from the 23.6.0 package.
2. Re-derive the C1 arithmetic for all three selector cases (w26 = -0x6f, -0x7a, -0x7f) ending at input+0x408.
3. Trace every caller of 0x5c690: who allocates the input object, exact allocation size, and whether it can be exactly 0x21c or always at least 0x408.
4. Finish tracing 0x62bd0 command 0xa2 and 0x55f38: where do the extra bytes go - controller, another process, log, or discarded?
5. Assess reachability of byte 0x5b == 3 from a physical tag/controller and any HMAC/integrity validation before 0x5c690.
6. Conclude: proven over-read disclosure only if allocation is 0x21c and extra bytes leave the process; CLOSED SAFE if allocation is always at least 0x408; otherwise PARTIAL/UNKNOWN with the exact missing link.

PHASE 4 - VERDICT
Give separate verdicts for each sub-question using CLOSED, PARTIAL, UNKNOWN, NOT TESTED or CANDIDATE. A candidate requires attacker-controlled input, a concrete unsafe operation, and a demonstrated consequence path. State negative results and bounded searches exactly.

OUTPUT FILE
Write the report to:
PHASE8_03_NFC_C1_ALLOCATION_AND_CONSUMER_CLOSURE.md

Include: executive verdict at the top; artifact identities and hashes; input reports actually read; call/data-flow trace with exact addresses; bounds and arithmetic; reachability analysis; corrections to prior reports; evidence table; unresolved questions; exact next validation step.

GLOBAL SELF-REVIEW
1. Recheck every address, offset, size and hash against the correct 23.6.0 image.
2. Verify arithmetic for every case, not only the favourable one.
3. Separate proven facts from inference and speculation.
4. Do not claim a vulnerability without a complete chain.
5. Label unavailable inputs and untested runtime behaviour explicitly.
6. Mark each required phase DONE, PARTIAL or MISSING with evidence.`,"high",8),
 task(4,"phase8-4-ns-web-implementation-binding-audit","NS Web Implementation Binding Audit","ipc","#0984e3",["ns:web", "IPC", "vtable", "binding"],"PHASE8_04_NS_WEB_IMPLEMENTATION_BINDING_AUDIT.md","Bind the ns:web/ns:sweb sub-interface commands to their concrete implementation methods despite layered RTTI-less nn::sf construction, and audit the input-taking handlers ranked in Phase 7 Task 5.",["Read PHASE7_05 NS Web report", "Verify ns artifact hashes", "Resolve per-command vtable binding", "Audit top-ranked input-taking handlers", "Check copies, strings and buffer bounds in impl methods", "Submit one English Markdown report with verdict at top"],`You are performing Project Zero Phase 8 Task 4: NS Web Implementation Binding Audit.

Target firmware is Horizon OS 23.6.0. Use 23.5.0 only for comparison and label any other-version evidence OTHER-VERSION. Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads, do not contact external servers, and never include secrets, keys, tokens or personal data. Separate confirmed facts, strong inferences and speculation. Cite exact files, hashes, functions, addresses and offsets. Honest UNKNOWN/PARTIAL verdicts are required; no vulnerability, crash, exploit primitive or jailbreak may be claimed without a complete trigger-to-consequence chain.

OBJECTIVE
Phase 7 Task 5 enumerated the ns:web/ns:sweb sub-interface surface, showed input is framework-bounded, and traced one impl path clamping to min(requested, available), but exact per-command vtable binding remained open because of layered, RTTI-less nn::sf construction. Resolve the binding for the input-taking commands (at minimum ControlData, DynamicRights, ECommerce, ApplicationManager and DownloadTask paths) and audit each bound implementation method for unchecked copies, string handling, attacker-indexed table access and buffer bounds.

PHASE 1 - READ THE INPUT REPORTS
PHASE7_05_NS_WEB_IPC_HANDLER_AUDIT.md, PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md and all earlier IPC descriptor/authorization reports in the corpus.
Read them completely before analysing. Record any input that is missing; do not invent its contents.

PHASE 2 - VERIFY ARTIFACTS
Identify the exact 23.6.0 binaries you analyse. Record package-relative paths, sizes and full SHA-256 hashes. Do not substitute another firmware version silently.

PHASE 3 - ANALYSIS
1. Reconstruct nn::sf object construction for ns:web/ns:sweb: constructors, vtable stores, factory/registration tables and dispatch thunks, with exact addresses.
2. Produce a command-to-implementation binding table; mark any binding that remains inferred rather than proven.
3. For each bound input-taking method, trace copies (length source), string handling (strnlen or equivalent), buffer range checks against framework sizes, and table indexing.
4. Confirm the trust boundary (sm port ACL) and which retail clients can reach each command.
5. Rank any residual unaudited commands explicitly.

PHASE 4 - VERDICT
Give separate verdicts for each sub-question using CLOSED, PARTIAL, UNKNOWN, NOT TESTED or CANDIDATE. A candidate requires attacker-controlled input, a concrete unsafe operation, and a demonstrated consequence path. State negative results and bounded searches exactly.

OUTPUT FILE
Write the report to:
PHASE8_04_NS_WEB_IMPLEMENTATION_BINDING_AUDIT.md

Include: executive verdict at the top; artifact identities and hashes; input reports actually read; call/data-flow trace with exact addresses; bounds and arithmetic; reachability analysis; corrections to prior reports; evidence table; unresolved questions; exact next validation step.

GLOBAL SELF-REVIEW
1. Recheck every address, offset, size and hash against the correct 23.6.0 image.
2. Verify arithmetic for every case, not only the favourable one.
3. Separate proven facts from inference and speculation.
4. Do not claim a vulnerability without a complete chain.
5. Label unavailable inputs and untested runtime behaviour explicitly.
6. Mark each required phase DONE, PARTIAL or MISSING with evidence.`,"high",8),
 task(5,"phase8-5-settings-cmd10-downstream-reader-audit","Settings cmd 10 Downstream Reader Audit","layers","#e17055",["settings", "set:sys", "cmd10", "consumer"],"PHASE8_05_SETTINGS_CMD10_DOWNSTREAM_READER_AUDIT.md","Audit set:sys command 10 and the downstream readers of the data it returns, following the Phase 7 Task 6 closure of cmd 3/4, and check cross-module SystemVersion readers.",["Read PHASE7_06 Settings report", "Verify settings artifact hashes", "Trace set:sys cmd 10 handler and buffers", "Trace downstream consumers of returned data", "Check SystemVersion readers in other modules", "Submit one English Markdown report with verdict at top"],`You are performing Project Zero Phase 8 Task 5: Settings cmd 10 Downstream Reader Audit.

Target firmware is Horizon OS 23.6.0. Use 23.5.0 only for comparison and label any other-version evidence OTHER-VERSION. Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads, do not contact external servers, and never include secrets, keys, tokens or personal data. Separate confirmed facts, strong inferences and speculation. Cite exact files, hashes, functions, addresses and offsets. Honest UNKNOWN/PARTIAL verdicts are required; no vulnerability, crash, exploit primitive or jailbreak may be claimed without a complete trigger-to-consequence chain.

OBJECTIVE
Phase 7 Task 6 closed set:sys cmd 3/4: source is the server-global 0x100-byte SystemVersion cache, no client bytes, destination bounded. Extend the audit to set:sys command 10: its handler, request/response buffers, length handling, and every downstream reader/consumer of the data it returns. Also resolve the open cross-module question: which of ns, nim, miiEdit, LibAppletOff, systemWeb and openWeb actually read the same SystemVersion file, and how they parse it.

PHASE 1 - READ THE INPUT REPORTS
PHASE7_06_SETTINGS_REQUEST_BUFFER_CONSUMER_CLOSURE.md, PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md and all earlier settings IPC reports in the corpus. Note Alfredo correction: settings set:fd+2; 0x2D504 command 11.
Read them completely before analysing. Record any input that is missing; do not invent its contents.

PHASE 2 - VERIFY ARTIFACTS
Identify the exact 23.6.0 binaries you analyse. Record package-relative paths, sizes and full SHA-256 hashes. Do not substitute another firmware version silently.

PHASE 3 - ANALYSIS
1. Locate the set:sys dispatcher and cmd 10 handler; verify command numbering against the binary, not prior reports alone.
2. Trace cmd 10 request parsing, descriptor handling, source/destination capacities and copy lengths exactly.
3. Trace downstream consumers of cmd 10 output in retail clients; check parsing, bounds and trust assumptions.
4. Disassemble the SystemVersion string sites in ns, nim, miiEdit, LibAppletOff, systemWeb and openWeb; determine which read the file and how the contents are validated.
5. State runtime reachability honestly: static/ACL level versus NOT TESTED.

PHASE 4 - VERDICT
Give separate verdicts for each sub-question using CLOSED, PARTIAL, UNKNOWN, NOT TESTED or CANDIDATE. A candidate requires attacker-controlled input, a concrete unsafe operation, and a demonstrated consequence path. State negative results and bounded searches exactly.

OUTPUT FILE
Write the report to:
PHASE8_05_SETTINGS_CMD10_DOWNSTREAM_READER_AUDIT.md

Include: executive verdict at the top; artifact identities and hashes; input reports actually read; call/data-flow trace with exact addresses; bounds and arithmetic; reachability analysis; corrections to prior reports; evidence table; unresolved questions; exact next validation step.

GLOBAL SELF-REVIEW
1. Recheck every address, offset, size and hash against the correct 23.6.0 image.
2. Verify arithmetic for every case, not only the favourable one.
3. Separate proven facts from inference and speculation.
4. Do not claim a vulnerability without a complete chain.
5. Label unavailable inputs and untested runtime behaviour explicitly.
6. Mark each required phase DONE, PARTIAL or MISSING with evidence.`,"medium",8),
 task(6,"phase8-6-lp2p-hipc-buffer-mapping-closure","LP2P HIPC Buffer Mapping Closure","ipc","#6c5ce7",["LP2P", "HIPC", "buffer", "mapping"],"PHASE8_06_LP2P_HIPC_BUFFER_MAPPING_CLOSURE.md","Determine whether HIPC/CMIF buffer mapping can present LP2P commands 0x120, 0x128 and 0x138 with a writable destination mapping smaller than their fixed copy sizes, and whether any retail caller exists.",["Read PHASE7_03 LP2P report", "Verify ldn artifact hashes", "Decode kernel HIPC descriptor mapping rules", "Check page rounding and writable enforcement", "Search retail callers of 0x120/0x128/0x138", "Submit one English Markdown report with verdict at top"],`You are performing Project Zero Phase 8 Task 6: LP2P HIPC Buffer Mapping Closure.

Target firmware is Horizon OS 23.6.0. Use 23.5.0 only for comparison and label any other-version evidence OTHER-VERSION. Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads, do not contact external servers, and never include secrets, keys, tokens or personal data. Separate confirmed facts, strong inferences and speculation. Cite exact files, hashes, functions, addresses and offsets. Honest UNKNOWN/PARTIAL verdicts are required; no vulnerability, crash, exploit primitive or jailbreak may be claimed without a complete trigger-to-consequence chain.

OBJECTIVE
Phase 7 Task 3 found LP2P commands 0x120 and 0x128 copy a fixed 0x200 bytes and 0x138 copies 0x100 bytes to a client pointer with no destination-capacity check in the handler, but no retail caller was found, so they are NOT REACHABLE/PARTIAL. Resolve the two missing conditions: (A) statically decode the 23.6.0 kernel HIPC/CMIF buffer-descriptor mapping path - client VA versus kernel-mapped server VA, page rounding, writable-permission enforcement - to determine whether a decoded destination pointer can refer to a writable mapping smaller than the fixed copy; (B) exhaustively search retail callers, including indirect vtable dispatch, for these commands.

PHASE 1 - READ THE INPUT REPORTS
PHASE7_03_LP2P_FIXED_COPY_BOUNDS_AND_REACHABILITY.md and all earlier LP2P/LDN reports in the corpus.
Read them completely before analysing. Record any input that is missing; do not invent its contents.

PHASE 2 - VERIFY ARTIFACTS
Identify the exact 23.6.0 binaries you analyse. Record package-relative paths, sizes and full SHA-256 hashes. Do not substitute another firmware version silently.

PHASE 3 - ANALYSIS
1. Re-verify the ldn artifact and the three fixed-copy sites with exact addresses.
2. Decode the request-context layer (including 0x231a0) and how descriptor pointers/capacities are presented to handlers.
3. Decode kernel-side mapping rules from available 23.6.0 kernel/package2 evidence; if kernel evidence is unavailable, state that limitation instead of assuming page rounding.
4. Search photoViewer and other retail titles for direct and indirect callers of commands 0x120, 0x128 and 0x138; specify the searched corpus exactly.
5. Escalate to CANDIDATE only if both a smaller-than-copy writable mapping and a reachable caller are proven; otherwise keep NOT REACHABLE/PARTIAL or close with evidence.

PHASE 4 - VERDICT
Give separate verdicts for each sub-question using CLOSED, PARTIAL, UNKNOWN, NOT TESTED or CANDIDATE. A candidate requires attacker-controlled input, a concrete unsafe operation, and a demonstrated consequence path. State negative results and bounded searches exactly.

OUTPUT FILE
Write the report to:
PHASE8_06_LP2P_HIPC_BUFFER_MAPPING_CLOSURE.md

Include: executive verdict at the top; artifact identities and hashes; input reports actually read; call/data-flow trace with exact addresses; bounds and arithmetic; reachability analysis; corrections to prior reports; evidence table; unresolved questions; exact next validation step.

GLOBAL SELF-REVIEW
1. Recheck every address, offset, size and hash against the correct 23.6.0 image.
2. Verify arithmetic for every case, not only the favourable one.
3. Separate proven facts from inference and speculation.
4. Do not claim a vulnerability without a complete chain.
5. Label unavailable inputs and untested runtime behaviour explicitly.
6. Mark each required phase DONE, PARTIAL or MISSING with evidence.`,"medium",8),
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
8. State unavailable runtime or loader evidence explicitly.`,"medium",7),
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
8. Do not transfer evidence from another firmware version.`,"low",7),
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
  intro: 'Phase 8 research tasks, plus the still-open Phase 7 Tasks 2, 7 and 8. Claim a task, copy its AI prompt, and submit the required Markdown report.',
  metaTitle: 'Research tasks',
  metaDescription: 'Phase 8 research tasks for PROJECT ZERO.',
  kicker: 'Phase 8 · evidence-first research',
  subheading: 'Phase 8 tasks prepared from the Phase 7 review and all project reports. Phase 7 Tasks 2, 7 and 8 remain open for finishing. Each task includes a ready-to-copy AI prompt and a required Markdown report.',
  phase: 'Phase 8',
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
  note: 'Claim a task before working on it so work is not duplicated. All tasks can be worked independently. Phase 7 Tasks 2, 7 and 8 stay open until their technical parts are finished.',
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
