import type { Locale } from '@/lib/content';

/** PROJECT ZERO Research Phase 4 task seed.
 * The public /tasks page displays only these twelve Phase 4 tasks (1.0-12.0).
 * Earlier task records, claims, submissions and report files are retained
 * in storage/repository history and are not deleted by this phase switch.
 */
export type TaskStatus = 'active' | 'in-progress' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';

export interface TaskText {
  description: string;
  checklist: string[];
}

export interface ResearchTask {
  id: string;
  number: string;
  icon: TaskIcon;
  color: string;
  priority: TaskPriority;
  status: TaskStatus;
  reviewed?: boolean;
  assignee: string | null;
  title: string;
  output: string;
  prompt: string;
  text: Record<Locale, TaskText>;
}

const taskText = (
  enDescription: string,
  skDescription: string,
  enChecklist: string[],
  skChecklist: string[],
): Record<Locale, TaskText> => ({
  en: { description: enDescription, checklist: enChecklist },
  sk: { description: skDescription, checklist: skChecklist },
  es: { description: enDescription, checklist: enChecklist },
  de: { description: enDescription, checklist: enChecklist },
  fr: { description: enDescription, checklist: enChecklist },
  pt: { description: enDescription, checklist: enChecklist },
  ja: { description: enDescription, checklist: enChecklist },
});

const common = `
PROJECT ZERO RESEARCH RULES:
- Work only from the exact named reports and artifacts. If an input is absent, stop that branch and mark it UNKNOWN; do not substitute a similarly named file.
- Record artifact filename, firmware/build label, byte size and SHA-256 whenever the artifact is available. Distinguish archive identity, internal build consistency, Nintendo authenticity, and physical-console attribution.
- State the address convention for every address (ELF VA, NRO VA, NSO offset, or file offset). Do not mix conventions.
- Every material claim must cite a report section, file path, hash, disassembly instruction, test, or runtime log.
- Separate VERIFIED, INFERRED, NOT TESTED and UNKNOWN. Include counter-evidence and missing prerequisites.
- Do not infer a vulnerability from a suspicious pattern alone. Do not claim a crash, exploit primitive, privilege escalation, or jailbreak without a complete, independently reproducible evidence chain.
- No destructive console testing, no unauthorized targets, and no attempts to bypass access controls. Runtime checks, if any, must be benign and performed only on the project-owned test setup.
- Deliver the named Markdown report and any supporting tables/scripts/logs. Include a short plain-language summary and a self-review checklist at the end.
`;

export const researchTasks: ResearchTask[] = [   {     id: 'bsdsocket-0x1e-message-payload-boundary', number: '1.0', icon: 'network', color: '#38bdf8', priority: 'high', status: 'active', assignee: null,     title: 'bsdsocket 0x1e message payload boundary and nested count validation', output: 'BSDSOCKET_0X1E_MESSAGE_PAYLOAD_BOUNDARY.md',     prompt: `Use the Phase 3 inputs reports/bsdsocket-end-to-end-count-contract/BSDSOCKET_END_TO_END_COUNT_CONTRACT.md, reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md and reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md as inputs. Focus only on command 0x1e and its nested message and iovec count fields. Build a field-by-field contract showing offset, width, signedness, documented or observed maximum, and where each count is validated or remains UNKNOWN. Reconcile the client, CMIF transport and bsdsocket handler views without assuming that one layer validates for another. Produce a boundary table for zero, one, maximum documented and maximum representable values, marking every untested case NOT_TESTED. End with a verdict on whether a safe owner-device validation plan can distinguish rejection, truncation and silent acceptance without sending malformed traffic to third-party systems.

${common}`,     text: taskText('Resolve the remaining nested count and payload-boundary questions for bsdsocket command 0x1e across client, transport and handler layers.', 'Doriešiť zostávajúce otázky vnorených počtov a hraníc payloadu pre bsdsocket príkaz 0x1e naprieč klientskou, transportnou a handler vrstvou.', ['Extract every 0x1e count field from Phase 3 inputs', 'Record width, signedness and validation location', 'Build zero, one, documented-max and representable-max table', 'Mark untested boundaries NOT_TESTED', 'Give a safe validation verdict'], ['Extrahovať všetky count polia 0x1e zo vstupov Fázy 3', 'Zaznamenať šírku, znamienkovosť a miesto validácie', 'Vytvoriť tabuľku nula, jeden, dokumentované a reprezentovateľné maximum', 'Neotestované hranice označiť NOT_TESTED', 'Uviesť verdikt bezpečnej validácie']),   },   {     id: 'bsdsocket-zero-length-rejection-observability', number: '2.0', icon: 'network', color: '#a78bfa', priority: 'high', status: 'active', assignee: null,     title: 'bsdsocket zero-length descriptor rejection and error observability', output: 'BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md',     prompt: `Use reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md and reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md from Phase 3. Determine which zero-length descriptor and zero-length iovec cases can be observed safely on an owner-controlled console, and which error or result code each layer is expected to return. Separate documented behavior, Phase 3 observations and UNKNOWN cases in one matrix. Define a minimal non-destructive test sequence with preconditions, expected logs, abort conditions and cleanup, but do not claim a result unless the report evidence supports it. Conclude whether zero-length handling is consistently rejected, silently normalized, or still unresolved.

${common}`,     text: taskText('Turn the Phase 3 zero-length findings into an observable error contract with a minimal safe owner-device test plan.', 'Premeniť zistenia Fázy 3 o nulovej dĺžke na pozorovateľný chybový kontrakt s minimálnym bezpečným plánom testu na vlastnom zariadení.', ['List zero-length descriptor and iovec cases', 'Map expected result codes by layer', 'Separate documented, observed and UNKNOWN behavior', 'Define abort and cleanup conditions', 'Conclude rejection, normalization or unresolved'], ['Vymenovať prípady deskriptora a iovec s nulovou dĺžkou', 'Mapovať očakávané result kódy podľa vrstvy', 'Oddeliť dokumentované, pozorované a UNKNOWN správanie', 'Definovať podmienky prerušenia a upratania', 'Uzavrieť odmietnutie, normalizáciu alebo nevyriešené']),   },   {     id: 'wc01-xpath-target-identity-cross-check', number: '3.0', icon: 'lock', color: '#f59e0b', priority: 'high', status: 'active', assignee: null,     title: 'WC-01 XPath +0xa0 target identity cross-check across builds', output: 'WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md',     prompt: `Use reports/wc01-vtable-relocation-targets/WC01_VTABLE_RELOCATION_TARGETS.md, reports/wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md and reports/wc01-serializer-runtime-binding-exposure/WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md from Phase 3. Cross-check the identity of the XPath vtable +0xa0 target using independent evidence such as symbol names, string references, call-graph neighbors and build identifiers. State explicitly which evidence is build-matched and which is only analogous. Produce a confidence table for target identity, relocation correctness and page reachability, and list the smallest additional artifact that would raise each UNKNOWN to a verified claim. Do not provide exploitation steps.

${common}`,     text: taskText('Independently cross-check the WC-01 XPath +0xa0 target identity and separate build-matched evidence from analogy.', 'Nezávisle overiť identitu cieľa WC-01 XPath +0xa0 a oddeliť dôkazy zhodné s buildom od analógií.', ['Collect independent identity evidence', 'Label build-matched versus analogous sources', 'Score identity, relocation and reachability confidence', 'Name the smallest missing artifact per UNKNOWN', 'Avoid exploitation steps'], ['Zozbierať nezávislé dôkazy identity', 'Označiť zdroje zhodné s buildom a analógie', 'Ohodnotiť istotu identity, relokácie a dosiahnuteľnosti', 'Pomenovať najmenší chýbajúci artefakt pre UNKNOWN', 'Vyhnúť sa krokom exploitácie']),   },   {     id: 'wc01-serializer-exposure-negative-controls', number: '4.0', icon: 'lock', color: '#fb7185', priority: 'medium', status: 'active', assignee: null,     title: 'WC-01 serializer exposure negative controls and page-context matrix', output: 'WC01_SERIALIZER_EXPOSURE_NEGATIVE_CONTROLS.md',     prompt: `Use reports/wc01-serializer-runtime-binding-exposure/WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md and reports/wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md from Phase 3. Build a page-context matrix covering local file, browser applet, system applet and ordinary web page contexts, recording for each whether serializer-related objects are expected to exist, be hidden, or remain UNKNOWN. Design negative controls that would prove absence rather than merely failing to find an object. Include cleanup and repeatability requirements for any owner-device check. End with a verdict on which contexts still need direct evidence.

${common}`,     text: taskText('Define negative controls and a page-context matrix for WC-01 serializer exposure so absence claims become testable.', 'Definovať negatívne kontroly a maticu kontextov stránok pre expozíciu WC-01 serializéra, aby tvrdenia o absencii boli testovateľné.', ['Build the page-context matrix', 'Record expected presence, absence or UNKNOWN', 'Design negative controls for absence', 'Add repeatability and cleanup rules', 'Identify contexts needing direct evidence'], ['Vytvoriť maticu kontextov stránok', 'Zaznamenať očakávanú prítomnosť, absenciu alebo UNKNOWN', 'Navrhnúť negatívne kontroly absencie', 'Pridať pravidlá opakovateľnosti a upratania', 'Určiť kontexty vyžadujúce priamy dôkaz']),   },   {     id: 'peer-wkc-registration-coverage-gaps', number: '5.0', icon: 'ipc', color: '#34d399', priority: 'high', status: 'active', assignee: null,     title: 'Peer_WKC registration coverage gaps and host-applet inventory closure', output: 'PEER_WKC_REGISTRATION_COVERAGE_GAPS.md',     prompt: `Use reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md from Phase 3. Rebuild the host-applet inventory and mark every applet as registered, not registered, not applicable or UNKNOWN with a cited source for each row. Highlight coverage gaps where registration was inferred rather than observed, and propose the least invasive evidence needed to close each gap. Reconcile applet names, IDs and versions across sources and flag naming collisions. Finish with a coverage percentage that counts only directly evidenced rows.

${common}`,     text: taskText('Close the Peer_WKC host-applet inventory by separating directly evidenced registration rows from inferred ones.', 'Uzavrieť inventár host appletov Peer_WKC oddelením priamo doložených registračných riadkov od odvodených.', ['Rebuild the host-applet inventory', 'Classify each applet with a cited source', 'Flag inferred registration rows', 'Reconcile names, IDs and versions', 'Compute evidenced-only coverage'], ['Znovu zostaviť inventár host appletov', 'Klasifikovať každý applet s citovaným zdrojom', 'Označiť odvodené registračné riadky', 'Zosúladiť názvy, ID a verzie', 'Vypočítať pokrytie len z doložených riadkov']),   },   {     id: 'peer-wkc-teardown-race-test-design', number: '6.0', icon: 'ipc', color: '#60a5fa', priority: 'medium', status: 'active', assignee: null,     title: 'Peer_WKC callback teardown synchronization test design', output: 'PEER_WKC_TEARDOWN_SYNCHRONIZATION_TEST_DESIGN.md',     prompt: `Use reports/peer-wkc-callback-lifetime-and-teardown/PEER_WKC_CALLBACK_LIFETIME_AND_TEARDOWN.md from Phase 3. Convert the lifetime findings into a safe synchronization test design for an owner-controlled device: define states, ordering assumptions, observable signals and failure signatures for callback registration, invocation and teardown. Include negative controls where no callback is registered and where teardown happens without invocation. Specify stop conditions that prevent hangs or data loss, and state which race windows remain untestable with available observability. Do not include instructions to trigger memory corruption.

${common}`,     text: taskText('Design a safe, observable synchronization test for Peer_WKC callback teardown based on the Phase 3 lifetime analysis.', 'Navrhnúť bezpečný a pozorovateľný synchronizačný test teardownu Peer_WKC callbackov na základe analýzy životnosti z Fázy 3.', ['Define states and ordering assumptions', 'List observable signals and failure signatures', 'Add negative controls', 'Specify stop conditions', 'Mark untestable race windows'], ['Definovať stavy a predpoklady poradia', 'Vymenovať pozorovateľné signály a prejavy zlyhania', 'Pridať negatívne kontroly', 'Určiť podmienky zastavenia', 'Označiť netestovateľné race okná']),   },   {     id: 'ipc-cmif-matrix-provenance-audit', number: '7.0', icon: 'ipc', color: '#f472b6', priority: 'high', status: 'active', assignee: null,     title: 'IPC CMIF matrix provenance audit and build-matching rules', output: 'IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md',     prompt: `Use reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md from Phase 3 plus the earlier IPC reports in the repository. Audit every matrix row for provenance: source artifact, build identifier, extraction method and date. Define explicit build-matching rules for when a command or descriptor layout may be carried across firmware versions and when it must be re-derived. Downgrade any row that cannot meet the rules to UNKNOWN and summarize how many rows survive the audit. Provide a reusable checklist for future matrix updates.

${common}`,     text: taskText('Audit the provenance of the IPC CMIF command and descriptor matrix and define when rows may carry across builds.', 'Auditovať pôvod matice IPC CMIF príkazov a deskriptorov a definovať, kedy sa riadky môžu prenášať medzi buildmi.', ['Trace provenance for every matrix row', 'Define build-matching rules', 'Downgrade unsupported rows to UNKNOWN', 'Count rows surviving the audit', 'Provide a reusable update checklist'], ['Vystopovať pôvod každého riadka matice', 'Definovať pravidlá zhody buildu', 'Nepodložené riadky znížiť na UNKNOWN', 'Spočítať riadky, ktoré prešli auditom', 'Poskytnúť opakovane použiteľný checklist aktualizácií']),   },   {     id: 'ipc-nifm-fsp-descriptor-consistency', number: '8.0', icon: 'ipc', color: '#facc15', priority: 'medium', status: 'active', assignee: null,     title: 'IPC nifm and fsp-srv descriptor consistency review', output: 'IPC_NIFM_FSP_DESCRIPTOR_CONSISTENCY.md',     prompt: `Use reports/ipc-nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md and reports/ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md together with reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md from Phase 3. Compare descriptor counts, buffer types and handle usage for nifm and fsp-srv commands, and flag every inconsistency between client expectations and dispatch-side handling. Classify each finding as documentation error, version drift, genuine contract ambiguity or UNKNOWN. Recommend which single service should be re-derived first and why. Keep the analysis defensive and evidence based.

${common}`,     text: taskText('Compare nifm and fsp-srv descriptor expectations against dispatch-side handling and classify every inconsistency.', 'Porovnať očakávania deskriptorov nifm a fsp-srv s dispatch stranou a klasifikovať každú nekonzistentnosť.', ['Compare descriptor counts and buffer types', 'Flag client versus dispatch inconsistencies', 'Classify documentation, drift, ambiguity or UNKNOWN', 'Recommend the first service to re-derive', 'Keep the analysis defensive'], ['Porovnať počty deskriptorov a typy bufferov', 'Označiť nekonzistentnosti klient verzus dispatch', 'Klasifikovať dokumentáciu, drift, nejednoznačnosť alebo UNKNOWN', 'Odporučiť prvú službu na opätovné odvodenie', 'Udržať obranný charakter analýzy']),   },   {     id: 'firmware-2360-component-hash-registry', number: '9.0', icon: 'certificate', color: '#22d3ee', priority: 'medium', status: 'active', assignee: null,     title: 'Firmware 23.6.0 component hash registry and reproducibility ledger', output: 'FIRMWARE_2360_COMPONENT_HASH_REGISTRY.md',     prompt: `Use reports/firmware-236-package2-component-reproducibility/FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md from Phase 3. Build a component hash registry for Package2 and INI1 constituents with component name, version evidence, hash algorithm, hash value or NOT_AVAILABLE, and the exact reproduction steps or tool versions needed. Separate hashes computed from owner-held artifacts from hashes quoted by third parties. Define acceptance criteria for calling a component reproducible and list components that still fail those criteria. Do not redistribute firmware content.

${common}`,     text: taskText('Create a hash registry and reproducibility ledger for firmware 23.6.0 Package2 and INI1 components without redistributing firmware.', 'Vytvoriť register hashov a ledger reprodukovateľnosti komponentov Package2 a INI1 firmvéru 23.6.0 bez redistribúcie firmvéru.', ['Register each component and version evidence', 'Record hash algorithm and value or NOT_AVAILABLE', 'Separate owner-computed from quoted hashes', 'Define reproducibility acceptance criteria', 'List components failing the criteria'], ['Zaregistrovať každý komponent a dôkaz verzie', 'Zaznamenať algoritmus a hodnotu hashu alebo NOT_AVAILABLE', 'Oddeliť vlastné hashe od citovaných', 'Definovať kritériá reprodukovateľnosti', 'Vymenovať komponenty nespĺňajúce kritériá']),   },   {     id: 'phase3-evidence-index-unknown-backlog', number: '10.0', icon: 'layers', color: '#c084fc', priority: 'low', status: 'active', assignee: null,     title: 'Phase 3 evidence index and UNKNOWN backlog prioritization', output: 'PHASE3_EVIDENCE_INDEX_UNKNOWN_BACKLOG.md',     prompt: `Index all ten Phase 3 reports in the repository: reports/bsdsocket-end-to-end-count-contract/BSDSOCKET_END_TO_END_COUNT_CONTRACT.md, reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md, reports/bsdsocket-retail-command-path-proof/BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md, reports/wc01-vtable-relocation-targets/WC01_VTABLE_RELOCATION_TARGETS.md, reports/wc01-xpath-page-to-sink-reachability/WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md, reports/wc01-serializer-runtime-binding-exposure/WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md, reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md, reports/peer-wkc-callback-lifetime-and-teardown/PEER_WKC_CALLBACK_LIFETIME_AND_TEARDOWN.md, reports/ipc-cmif-command-descriptor-matrix/IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md and reports/firmware-236-package2-component-reproducibility/FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md. For each report list the main verdict, the strongest evidence, every UNKNOWN or NOT_TESTED item, and which Phase 4 task now owns it. Deduplicate overlapping unknowns and rank the backlog by research value, safety and effort. Flag any Phase 3 claim that lacks a cited source or mixes builds. End with a one-page map from Phase 3 unknowns to Phase 4 tasks so future rotations do not repeat closed work.

${common}`,     text: taskText('Index Phase 3 evidence and unknowns, map them to Phase 4 owners, and rank the remaining backlog.', 'Indexovať dôkazy a neznáme z Fázy 3, mapovať ich na vlastníkov vo Fáze 4 a zoradiť zostávajúci backlog.', ['Index verdicts and strongest evidence', 'Collect UNKNOWN and NOT_TESTED items', 'Map each item to a Phase 4 owner', 'Rank backlog by value, safety and effort', 'Flag uncited or mixed-build claims'], ['Indexovať verdikty a najsilnejšie dôkazy', 'Zozbierať položky UNKNOWN a NOT_TESTED', 'Mapovať každú položku na vlastníka vo Fáze 4', 'Zoradiť backlog podľa hodnoty, bezpečnosti a úsilia', 'Označiť necitované alebo buildovo zmiešané tvrdenia']), },
  { id: 'certificate-blocklist-abi-null-serial', number: '11.0', icon: 'certificate', color: '#f472b6', priority: 'high', status: 'active', assignee: null, title: 'Certificate Blocklist ABI & Null Serial', output: 'CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md', prompt: `AI TASK 11 — Certificate Blocklist ABI & Null Serial\n\n${common}\n\nReconstruct the certificate blocklist check ABI from primary evidence: exact inputs, issuer and serial encoding, serial length and byte order, buffer ownership, return values and every caller. Determine how a null, zero, empty or truncated serial is represented and whether each case fails open, fails closed or remains UNKNOWN. Separate a missing serial from a serial whose value is zero, and do not infer blocklist membership from a similarly named field. Include benign negative controls for a listed serial, an unlisted serial and each null-like representation, with the expected result stated before any owner-device check. End with a verdict on whether the null-serial path is reachable, which layer rejects or accepts it, and what evidence is still missing.`, text: taskText('Reconstruct the certificate blocklist ABI and determine exactly how null, zero, empty and truncated serials are handled at every layer.', 'Reconstruct the certificate blocklist ABI and determine exactly how null, zero, empty and truncated serials are handled at every layer.', ['Record the exact blocklist ABI, inputs, return values and callers', 'Document serial encoding, length, byte order and buffer ownership', 'Separate null, zero, empty and truncated serial representations', 'State fail-open, fail-closed or UNKNOWN for each null-like case', 'Add benign listed, unlisted and null-like negative controls', 'Give a reachability verdict and list missing evidence'], ['Record the exact blocklist ABI, inputs, return values and callers', 'Document serial encoding, length, byte order and buffer ownership', 'Separate null, zero, empty and truncated serial representations', 'State fail-open, fail-closed or UNKNOWN for each null-like case', 'Add benign listed, unlisted and null-like negative controls', 'Give a reachability verdict and list missing evidence']), },
  { id: 'glue-off-by-one', number: '12.0', icon: 'layers', color: '#34d399', priority: 'high', status: 'active', assignee: null, title: 'Glue Off-by-One', output: 'GLUE_OFF_BY_ONE.md', prompt: `AI TASK 12 — Glue Off-by-One\n\n${common}\n\nVerify or refute the reported Glue off-by-one hypothesis from primary evidence. Identify the exact Glue component, build, function and loop or index expression, then record whether each bound is a count, a last valid index or a capacity, including signedness and the zero, one, maximum and maximum-plus-one cases. Trace every caller and callee that can supply or consume the boundary value and state where the one-past-the-end case is rejected, normalized or remains UNKNOWN. Include benign negative controls at the boundary and counter-evidence from adjacent checks; do not claim an out-of-bounds access from an inclusive comparison alone. End with a verdict on reachability, the affected layer and the smallest safe owner-device validation plan, or mark the hypothesis NOT_TESTED with the missing prerequisite.`, text: taskText('Verify or refute the Glue off-by-one hypothesis by tracing the exact bound, its callers and the one-past-the-end case.', 'Verify or refute the Glue off-by-one hypothesis by tracing the exact bound, its callers and the one-past-the-end case.', ['Identify the exact Glue component, build, function and index expression', 'Classify each bound as count, last valid index or capacity', 'Tabulate zero, one, maximum and maximum-plus-one cases', 'Trace callers and callees that supply or consume the boundary value', 'Add benign boundary negative controls and counter-evidence', 'Give a reachability verdict or mark the hypothesis NOT_TESTED'], ['Identify the exact Glue component, build, function and index expression', 'Classify each bound as count, last valid index or capacity', 'Tabulate zero, one, maximum and maximum-plus-one cases', 'Trace callers and callees that supply or consume the boundary value', 'Add benign boundary negative controls and counter-evidence', 'Give a reachability verdict or mark the hypothesis NOT_TESTED']), },
];

export const noteEn = "WC-01 console testing remains restricted to Discord #tests-and-results. Upload ALL generated supporting files with the main report.";

export interface TasksUi {
  nav: string; heading: string; subheading: string; phase: string;
  task: string; priority: string; reviewed: string; high: string; medium: string; low: string;
  output: string; copyPrompt: string; copied: string; free: string;
  taken: string; claim: string; release: string; yourName: string;
  uploadTitle: string; uploadHint: string; dropHere: string;
  chooseFile: string; chooseFolder: string; selectedFiles: string;
  clearFiles: string; submitReport: string; uploading: string;
  thankYou: string; uploadError: string; uploadNotConfigured: string;
  fileTooLarge: string; badFileType: string; submitted: string;
  viewReport: string; status: Record<TaskStatus, string>;
  commonTitle: string; common: string[]; noteTitle: string; note: string;
  metaTitle: string; metaDescription: string;
}

export const tasksUi: Record<Locale, TasksUi> = {
  en: {
    nav: "Tasks",
    heading: "Research Task Assignments",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Active Research Phase",
    task: "TASK",
    priority: "Priority",
    reviewed: "Reviewed",
    high: "High",
    medium: "Medium",
    low: "Low",
    output: "Output",
    copyPrompt: "Copy AI prompt",
    copied: "Copied!",
    free: "Free",
    taken: "Taken",
    claim: "Take this task",
    release: "Release",
    yourName: "Discord username",
    uploadTitle: "Submit report",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Drag & drop files or a folder here",
    chooseFile: "Choose files",
    chooseFolder: "Choose folder",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Clear",
    submitReport: "Upload report",
    uploading: "Uploading…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Submitted",
    viewReport: "View report",
    status: { active: "Active", 'in-progress': "In progress", done: "Done" },
    commonTitle: "Common Requirements for All Tasks",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Note",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
  sk: {
    nav: "Úlohy",
    heading: "Zadania výskumných úloh",
    subheading: "Nintendo Switch (Mariko) – bezpečnostný výskum",
    phase: "Aktívna fáza výskumu",
    task: "ÚLOHA",
    priority: "Priorita",
    reviewed: "Skontrolované",
    high: "Vysoká",
    medium: "Stredná",
    low: "Nízka",
    output: "Výstup",
    copyPrompt: "Kopírovať AI prompt",
    copied: "Skopírované!",
    free: "Voľná",
    taken: "Obsadená",
    claim: "Prevziať úlohu",
    release: "Uvoľniť",
    yourName: "Discord username",
    uploadTitle: "Odovzdať report",
    uploadHint: "Súbory, zložka alebo .zip — max. 50 súborov, spolu 4 MB. Uloží sa do reports/ na GitHube a úloha sa označí ako hotová.",
    dropHere: "Pretiahni sem súbory alebo zložku",
    chooseFile: "Vybrať súbory",
    chooseFolder: "Vybrať zložku",
    selectedFiles: "Vybraných súborov: {count} · {size}",
    clearFiles: "Zrušiť výber",
    submitReport: "Nahrať report",
    uploading: "Nahrávam…",
    thankYou: "Ďakujeme, {name}! Tvoj output bol nahraný na GitHub a úloha je označená ako hotová.",
    uploadError: "Nahranie zlyhalo. Skús to znova.",
    uploadNotConfigured: "Nahrávanie ešte nie je nastavené (chýba GitHub token).",
    fileTooLarge: "Príliš veľa dát (max. 50 súborov, spolu 4 MB).",
    badFileType: "Tento typ súboru nie je povolený (binárne spustiteľné súbory sú blokované; skripty ako text sú povolené).",
    submitted: "Odovzdané",
    viewReport: "Zobraziť report",
    status: { active: "Aktívna", 'in-progress': "Prebieha", done: "Hotová" },
    commonTitle: "Spoločné požiadavky pre všetky úlohy",
    common: ["Zdokumentovať potvrdené pozorovania (len fakty)", "Poskytnúť dôkazy (adresy, offsety, inštrukcie, referencie, hashe)", "Priložiť call graph (relevantné funkcie a vzťahy)", "Uviesť nevyriešené otázky", "Poskytnúť jasný záver: CONFIRMED, REFUTED alebo UNKNOWN"],
    noteTitle: "Poznámka",
    note: "Fáza 4 nadväzuje na nevyriešené zistenia Fázy 3; WC-01 testovanie konzoly zostáva iba v Discord #tests-and-results.",
    metaTitle: "Výskumné úlohy — PROJECT ZERO | Bezpečnostný výskum Nintendo Switch Mariko",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
  es: {
    nav: "Tareas",
    heading: "Asignaciones de tareas de investigación",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Fase de investigación activa",
    task: "TAREA",
    priority: "Prioridad",
    reviewed: "Revisado",
    high: "Alta",
    medium: "Media",
    low: "Baja",
    output: "Salida",
    copyPrompt: "Copiar prompt de IA",
    copied: "¡Copiado!",
    free: "Libre",
    taken: "Ocupada",
    claim: "Tomar esta tarea",
    release: "Liberar",
    yourName: "Discord username",
    uploadTitle: "Enviar informe",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Arrastra archivos o una carpeta aquí",
    chooseFile: "Elegir archivos",
    chooseFolder: "Elegir carpeta",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Limpiar",
    submitReport: "Subir informe",
    uploading: "Subiendo…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Enviado",
    viewReport: "Ver informe",
    status: { active: "Activa", 'in-progress': "En curso", done: "Hecha" },
    commonTitle: "Requisitos comunes para todas las tareas",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Nota",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
  de: {
    nav: "Aufgaben",
    heading: "Forschungsaufgaben",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Aktive Forschungsphase",
    task: "AUFGABE",
    priority: "Priorität",
    reviewed: "Geprüft",
    high: "Hoch",
    medium: "Mittel",
    low: "Niedrig",
    output: "Ausgabe",
    copyPrompt: "KI-Prompt kopieren",
    copied: "Kopiert!",
    free: "Frei",
    taken: "Vergeben",
    claim: "Aufgabe übernehmen",
    release: "Freigeben",
    yourName: "Discord username",
    uploadTitle: "Bericht einreichen",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Dateien oder Ordner hierher ziehen",
    chooseFile: "Dateien wählen",
    chooseFolder: "Ordner wählen",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Leeren",
    submitReport: "Bericht hochladen",
    uploading: "Lädt hoch…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Eingereicht",
    viewReport: "Bericht ansehen",
    status: { active: "Aktiv", 'in-progress': "Läuft", done: "Fertig" },
    commonTitle: "Gemeinsame Anforderungen für alle Aufgaben",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Hinweis",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
  fr: {
    nav: "Tâches",
    heading: "Tâches de recherche",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Phase de recherche active",
    task: "TÂCHE",
    priority: "Priorité",
    reviewed: "Vérifié",
    high: "Haute",
    medium: "Moyenne",
    low: "Basse",
    output: "Sortie",
    copyPrompt: "Copier le prompt IA",
    copied: "Copié !",
    free: "Libre",
    taken: "Prise",
    claim: "Prendre cette tâche",
    release: "Libérer",
    yourName: "Discord username",
    uploadTitle: "Soumettre le rapport",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Glissez des fichiers ou un dossier ici",
    chooseFile: "Choisir des fichiers",
    chooseFolder: "Choisir un dossier",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Effacer",
    submitReport: "Téléverser le rapport",
    uploading: "Téléversement…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Soumis",
    viewReport: "Voir le rapport",
    status: { active: "Active", 'in-progress': "En cours", done: "Terminée" },
    commonTitle: "Exigences communes à toutes les tâches",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Note",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
  pt: {
    nav: "Tarefas",
    heading: "Tarefas de investigação",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Fase de investigação ativa",
    task: "TAREFA",
    priority: "Prioridade",
    reviewed: "Revisto",
    high: "Alta",
    medium: "Média",
    low: "Baixa",
    output: "Saída",
    copyPrompt: "Copiar prompt Codex",
    copied: "Copiado!",
    free: "Livre",
    taken: "Ocupada",
    claim: "Assumir esta tarefa",
    release: "Libertar",
    yourName: "Discord username",
    uploadTitle: "Enviar relatório",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Arraste ficheiros ou uma pasta para aqui",
    chooseFile: "Escolher ficheiros",
    chooseFolder: "Escolher pasta",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Limpar",
    submitReport: "Carregar relatório",
    uploading: "A carregar…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Enviado",
    viewReport: "Ver relatório",
    status: { active: "Ativa", 'in-progress': "Em curso", done: "Concluída" },
    commonTitle: "Requisitos comuns a todas as tarefas",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Nota",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
  ja: {
    nav: "タスク",
    heading: "研究タスク割り当て",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "進行中の研究フェーズ",
    task: "タスク",
    priority: "優先度",
    reviewed: "確認済み",
    high: "高",
    medium: "中",
    low: "低",
    output: "出力",
    copyPrompt: "Codexプロンプトをコピー",
    copied: "コピーしました！",
    free: "空き",
    taken: "担当中",
    claim: "このタスクを担当",
    release: "解放",
    yourName: "Discord username",
    uploadTitle: "レポート提出",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "ファイルまたはフォルダをここにドロップ",
    chooseFile: "ファイルを選択",
    chooseFolder: "フォルダを選択",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "クリア",
    submitReport: "レポートをアップロード",
    uploading: "アップロード中…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "提出済み",
    viewReport: "レポートを見る",
    status: { active: "進行可能", 'in-progress': "進行中", done: "完了" },
    commonTitle: "全タスク共通要件",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "注記",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 4 tasks for Nintendo Switch Mariko: bsdsocket end-to-end count/descriptor contracts, WC-01 XPath and serializer reachability, Peer_WKC callback lifecycle, CMIF descriptor mapping, 23.6.0 artifact provenance.",
  },
};
