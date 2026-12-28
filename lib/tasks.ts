import type { Locale } from '@/lib/content';

/** PROJECT ZERO research task seed.
 * The live /tasks page uses the KV copy until an administrator resets it
 * from /admin. Activated 2026-12-28 by KV migration v16 as tasks 8.0-17.0, appended after the existing tasks so claims, reviewed flags and reports are preserved.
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

export const researchTasks: ResearchTask[] = [
  {
    id: 'bsdsocket-message-count-validation',
    number: '1.0',
    icon: 'network',
    color: '#ef4444',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Message Count Validation and Allocation',
    output: 'BSDSOCKET_MESSAGE_COUNT_AUDIT.md',
    prompt: \`AI TASK 1.0 — BSDSOCKET MESSAGE COUNT VALIDATION
Objective: independently resolve the message-count check gap reported for bsdsocket handlers 0x1d (RecvMMsg) and 0x1e (SendMMsg). This is a static audit, not an exploit-development task.
Inputs:
- BSDSOCKET_HANDLER_INPUT_AUDIT.md
- Existing bsdsocket dispatch and disassembly reports
- Exact matching 23.6.0 bsdsocket binary and address maps, if available
Tasks:
1. Reconstruct the complete provenance of each client-controlled message count.
2. Verify signedness, extension, arithmetic width, multiplication, overflow behavior and allocation size.
3. Trace allocation failure handling and every subsequent use of the allocated object.
4. Check whether an earlier protocol, descriptor or caller layer imposes a proven upper bound.
5. Compare both handlers and identify any inconsistent validation.
6. State the exact evidence needed to determine whether the gap has a security consequence.
Required verdict: VALIDATED, CHECK_GAP_CONFIRMED, PARTIAL or UNKNOWN.
Do not send malformed requests to a console or claim exploitability from a missing upper bound alone.
\${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_MESSAGE_COUNT_AUDIT.md\`,
    text: taskText('Trace message-count provenance, arithmetic and allocation bounds in bsdsocket handlers 0x1d and 0x1e.', 'Sleduj pôvod počtu správ, aritmetiku a hranice alokácie v bsdsocket handleroch 0x1d a 0x1e.', ['Client count traced to allocation', 'Integer arithmetic and overflow checked', 'All post-allocation uses reviewed', 'Caller limits and missing evidence documented'], ['Klientsky počet sledovaný po alokáciu', 'Overená celočíselná aritmetika a overflow', 'Preverené všetky následné použitia', 'Zdokumentované limity volajúceho a chýbajúce dôkazy']),
  },
  {
    id: 'bsdsocket-iovec-count-validation',
    number: '2.0',
    icon: 'network',
    color: '#ef4444',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Iovec Count and Bounds',
    output: 'BSDSOCKET_IOVEC_VALIDATION.md',
    prompt: \`AI TASK 2.0 — BSDSOCKET IOVEC COUNT AND BOUNDS
Objective: resolve the reported difference in iovec-count validation between handlers 0x1d and 0x1e.
Inputs:
- BSDSOCKET_HANDLER_INPUT_AUDIT.md
- BSDSOCKET_MESSAGE_COUNT_AUDIT.md, if available
- Exact matching 23.6.0 bsdsocket disassembly
Tasks:
1. Identify every source and transformation of the iovec count in both handlers.
2. Verify element size, multiplication width, allocation size and loop termination conditions.
3. Compare explicit limits, including the reported 0x400 guard, without assuming it is the only possible bound.
4. Trace all error paths and confirm whether partially initialized arrays can be consumed.
5. Distinguish input-vector bounds from reply/output-buffer bounds.
6. Determine whether another independently proven layer constrains the effective count.
Required verdict: BOUNDS_PROVEN, CHECK_GAP_CONFIRMED, PARTIAL or UNKNOWN.
Do not generate exploit payloads or perform malformed live requests.
\${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_IOVEC_VALIDATION.md\`,
    text: taskText('Compare iovec count validation, allocation arithmetic and loop bounds in the two message-vector handlers.', 'Porovnaj validáciu počtu iovec položiek, alokačnú aritmetiku a hranice cyklov v oboch handleroch.', ['Both handler paths reconstructed', 'Element and allocation arithmetic verified', 'Explicit and implicit limits compared', 'Error paths and remaining gaps recorded'], ['Zrekonštruované obe cesty handlerov', 'Overená veľkosť prvku a alokačná aritmetika', 'Porovnané explicitné a implicitné limity', 'Zaznamenané chybové cesty a medzery']),
  },
  {
    id: 'bsdsocket-zero-length-descriptor-read',
    number: '3.0',
    icon: 'network',
    color: '#f59e0b',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Zero-Length Descriptor Read',
    output: 'BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md',
    prompt: \`AI TASK 3.0 — BSDSOCKET ZERO-LENGTH DESCRIPTOR READ
Objective: resolve the reported first-byte read that appears before a declared-length check in handlers 0x1d and 0x1e.
Inputs:
- BSDSOCKET_HANDLER_INPUT_AUDIT.md
- Exact matching 23.6.0 bsdsocket binary
- Existing IPC descriptor-layout and CMIF reports
Tasks:
1. Trace the pointer and declared length from the IPC request descriptor into each handler.
2. Establish descriptor ownership, mapping guarantees and pointer validity rules from local evidence.
3. Verify instruction order for the first-byte read and subsequent length checks.
4. Determine whether zero-length descriptors can legally carry null or non-null pointers under the actual transport contract.
5. Separate a logically invalid zero-length read from a memory-safety violation; identify the precise conditions for either.
6. State whether those conditions are reachable through a retail client path or remain UNKNOWN.
Required verdict: SAFE_BY_CONTRACT, CHECK_GAP_CONFIRMED, PARTIAL or UNKNOWN.
Do not claim an out-of-bounds read or crash without pointer-provenance and reachability evidence.
\${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md\`,
    text: taskText('Determine pointer and length semantics for the early descriptor read in the two bsdsocket handlers.', 'Urči význam ukazovateľa a dĺžky pri skorom čítaní deskriptora v dvoch bsdsocket handleroch.', ['Pointer and length provenance mapped', 'Descriptor contract verified from evidence', 'Read/check instruction order documented', 'Memory-safety and reachability verdict separated'], ['Zmapovaný pôvod ukazovateľa a dĺžky', 'Overený kontrakt deskriptora', 'Zdokumentované poradie čítania a kontroly', 'Oddelený záver o bezpečnosti pamäte a dosiahnuteľnosti']),
  },
  {
    id: 'bsdsocket-retail-service-reachability',
    number: '4.0',
    icon: 'ipc',
    color: '#38c8f0',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Service Binding and Retail Reachability',
    output: 'BSDSOCKET_RETAIL_REACHABILITY.md',
    prompt: \`AI TASK 4.0 — BSDSOCKET SERVICE BINDING AND RETAIL REACHABILITY
Objective: determine whether the specific bsdsocket handlers audited in the previous phase are reachable through retail service bindings.
Inputs:
- BSDSOCKET_HANDLER_INPUT_AUDIT.md
- IPC_DISPATCH_AUTH_BOUNDARIES.md
- Existing bsdsocket dispatch and Process Manager reports
- Matching 23.6.0 service artifacts
Tasks:
1. Reconcile the complete 143-handler inventory against the supplied dispatch evidence.
2. Map service names and Process Manager registration to the relevant dispatch groups.
3. Trace client service acquisition to dispatch entry and selected handler.
4. Distinguish nsd:a and nsd:u where the artifacts show separate registrations or permissions.
5. Separate ACL declarations, service availability, caller presence and proven command reachability.
6. Mark every unsupported edge UNKNOWN and list the exact artifact needed to close it.
Required verdict: RETAIL_REACHABILITY_CONFIRMED, NOT_ESTABLISHED, PARTIAL or UNKNOWN.
Do not infer retail reachability from public documentation or an ACL entry alone.
\${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_RETAIL_REACHABILITY.md\`,
    text: taskText('Map bsdsocket service registration and prove or qualify retail reachability for the audited handlers.', 'Zmapuj registráciu bsdsocket služby a preukáž alebo ohranič retail dosiahnuteľnosť auditovaných handlerov.', ['143-handler inventory reconciled', 'Service and Process Manager map', 'Client-to-handler path evidenced', 'ACL and reachability distinctions explicit'], ['Zosúladený inventár 143 handlerov', 'Mapa služby a Process Managera', 'Doložená cesta klient-handler', 'Jasne oddelené ACL a dosiahnuteľnosť']),
  },
  {
    id: 'wc01-xpath-virtual-dispatch',
    number: '5.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'WC-01: XPath Virtual Dispatch Resolution',
    output: 'WC01_XPATH_VIRTUAL_DISPATCH.md',
    prompt: \`AI TASK 5.0 — WC-01 XPATH VIRTUAL DISPATCH RESOLUTION
Objective: resolve the missing virtual-dispatch edge in the WC-01 XPath page-to-allocation investigation.
Inputs:
- WC01_PAGE_REACHABILITY_AUDIT.md
- Existing WebKit and BrowserDll reports
- Exact matching core_3 binary, vtable scans and address maps
Tasks:
1. Resolve the candidate vtable slot at +0xa0 using the exact matching artifact.
2. Verify the target function, function boundary and address convention.
3. Trace the caller and XPath evaluation path to the virtual call.
4. Establish whether page-controlled XPath input reaches the candidate target; otherwise identify the missing edge.
5. Keep core_0 and core_3 evidence separate and record hashes.
6. Document counter-evidence and alternative dispatch targets.
7. Propose only a benign, bounded validation test if static evidence is insufficient; do not perform it.
Required verdict: PAGE_REACHABLE, STATIC_ONLY, UNREACHABLE_IN_SCOPED_EVIDENCE or UNKNOWN.
Do not induce allocation failure or claim a crash/exploit.
\${common}
OUTPUT FILE (REQUIRED): WC01_XPATH_VIRTUAL_DISPATCH.md\`,
    text: taskText('Resolve the XPath virtual-call target and determine whether page-controlled input reaches it.', 'Urči cieľ XPath virtuálneho volania a či sa k nemu dostane vstup ovládaný stránkou.', ['Vtable slot and target independently resolved', 'Caller chain and address convention verified', 'Page-to-target edge proven or marked missing', 'core_0/core_3 kept separate'], ['Nezávisle určený vtable slot a cieľ', 'Overený reťazec volaní a konvencia adries', 'Preukázaná alebo chýbajúca cesta stránka-cieľ', 'Oddelené dôkazy core_0 a core_3']),
  },
  {
    id: 'wc01-serializer-binding-audit',
    number: '6.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'WC-01: Serializer Binding and Allocation Path',
    output: 'WC01_SERIALIZER_BINDING_AUDIT.md',
    prompt: \`AI TASK 6.0 — WC-01 SERIALIZER BINDING AND ALLOCATION PATH
Objective: resolve the serializer page-binding-to-allocation edge left open by the WC-01 investigation.
Inputs:
- WC01_PAGE_REACHABILITY_AUDIT.md
- Existing WebKit serializer and JavaScript binding reports
- Matching core_0 and core_3 artifacts, where available
Tasks:
1. Locate serializer registration, binding descriptors and relevant callsites.
2. Reconstruct wrapper, virtual-call and evaluator relationships.
3. Identify the allocation site and caller chain with exact address conventions.
4. Determine whether page-controlled values can reach the serializer and under what preconditions.
5. Compare core_0 and core_3 independently; never transfer a finding across different hashes.
6. Record negative-search scope and missing artifacts.
7. Define a benign validation test only if needed; do not execute destructive tests.
Required verdict: PAGE_REACHABLE, STATIC_ONLY, PARTIAL or UNKNOWN.
\${common}
OUTPUT FILE (REQUIRED): WC01_SERIALIZER_BINDING_AUDIT.md\`,
    text: taskText('Trace the serializer from page-facing registration through wrappers to its allocation site.', 'Sleduj serializer od registrácie dostupnej stránke cez wrappery až po miesto alokácie.', ['Registration and binding callsites found or scoped', 'Wrapper and virtual-call chain mapped', 'Allocation path traced', 'Core differences and missing evidence documented'], ['Nájdené alebo ohraničené registračné a binding callsites', 'Zmapovaný wrapper a virtuálne volanie', 'Sledovaná alokačná cesta', 'Zdokumentované rozdiely jadier a chýbajúce dôkazy']),
  },
  {
    id: 'peer-wkc-callback-setter-callers',
    number: '7.0',
    icon: 'layers',
    color: '#a78bfa',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'Peer_WKC: Callback Setter Callers',
    output: 'PEER_WKC_CALLBACK_CALLERS.md',
    prompt: \`AI TASK 7.0 — PEER_WKC CALLBACK SETTER CALLERS
Objective: identify the actual callers and lifecycle conditions of wkcPasteboardCallbackSetPeer.
Inputs:
- PEER_WKC_PASTEBOARD_LIFECYCLE.md
- Existing peer_wkc and webkit_wkc symbol maps
- Matching core_0 and core_3 binaries
Tasks:
1. Find every import, reference and callsite for wkcPasteboardCallbackSetPeer.
2. Identify the registering component and initialization sequence.
3. Trace callback registration, replacement and clearing.
4. Determine whether registration can occur during normal page operation or only during setup/teardown.
5. Identify ownership, synchronization and thread-affinity guarantees from instructions or source.
6. Assess whether web content has any demonstrated influence over registration or teardown.
7. Keep core-specific findings separate and record exact hashes.
Required verdict: LIFECYCLE_CONFIRMED, PARTIAL or UNKNOWN.
Do not infer a stale-pointer issue from an unresolved caller.
\${common}
OUTPUT FILE (REQUIRED): PEER_WKC_CALLBACK_CALLERS.md\`,
    text: taskText('Find callback setter callers and establish registration, replacement and clearing conditions.', 'Nájdi volajúcich callback setter a urč podmienky registrácie, výmeny a zrušenia.', ['All setter references and callsites enumerated', 'Initialization and teardown paths mapped', 'Ownership and synchronization evidence recorded', 'Web-content influence proven or UNKNOWN'], ['Vymenované všetky referencie a callsites setteru', 'Zmapovaná inicializácia a ukončenie', 'Zaznamenané dôkazy vlastníctva a synchronizácie', 'Vplyv webového obsahu preukázaný alebo UNKNOWN']),
  },
  {
    id: 'peer-wkc-provider-teardown-lifetime',
    number: '8.0',
    icon: 'layers',
    color: '#a78bfa',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'Peer_WKC: Provider Teardown and Lifetime',
    output: 'PEER_WKC_PROVIDER_TEARDOWN.md',
    prompt: \`AI TASK 8.0 — PEER_WKC PROVIDER TEARDOWN AND LIFETIME
Objective: determine whether pasteboard provider objects and callback targets have a statically supported lifetime guarantee.
Inputs:
- PEER_WKC_PASTEBOARD_LIFECYCLE.md
- PEER_WKC_CALLBACK_CALLERS.md, if available
- peer_wkc and webkit_wkc disassembly reports
Tasks:
1. Identify provider creation, ownership transfer, replacement and destruction paths.
2. Trace all teardown paths and callback clearing behavior.
3. Identify reference counting, locking, synchronization or thread-affinity mechanisms.
4. Determine whether callback execution can overlap provider teardown based on actual synchronization evidence.
5. Check whether object reuse or delayed callbacks are possible in the scoped implementation.
6. State whether a stale-resource scenario is proven, refuted for scope, or UNKNOWN.
7. Define the smallest benign test that could resolve any remaining uncertainty.
Required verdict: LIFETIME_GUARANTEED_FOR_SCOPE, LIFETIME_GAP, PARTIAL or UNKNOWN.
Do not claim use-after-free without a complete lifetime and reachability chain.
\${common}
OUTPUT FILE (REQUIRED): PEER_WKC_PROVIDER_TEARDOWN.md\`,
    text: taskText('Audit provider ownership, callback clearing and teardown synchronization in Peer_WKC.', 'Skontroluj vlastníctvo provider objektov, rušenie callbackov a synchronizáciu ukončenia v Peer_WKC.', ['Creation and destruction paths mapped', 'Reference and synchronization rules verified', 'Callback/teardown overlap assessed', 'No unsupported use-after-free claim'], ['Zmapované vytváranie a ničenie objektov', 'Overené pravidlá referencií a synchronizácie', 'Posúdený súbeh callbacku a teardownu', 'Bez nepodloženého tvrdenia use-after-free']),
  },
  {
    id: 'ipc-cmif-descriptor-boundary-audit',
    number: '9.0',
    icon: 'ipc',
    color: '#38c8f0',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'IPC: CMIF Descriptor and Buffer Boundary Audit',
    output: 'IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md',
    prompt: \`AI TASK 9.0 — IPC CMIF DESCRIPTOR AND BUFFER BOUNDARY AUDIT
Objective: close the request-frame and descriptor interpretation gaps that prevent reliable reachability conclusions across the selected IPC services.
Inputs:
- IPC_DISPATCH_AUTH_BOUNDARIES.md
- IPC_SERVER_DISPATCH_DECODE.md
- IPC_CLIENT_CALLSITE_SURVEY.md
- Existing fsp-srv, bsdsocket and nifm handler reports
Tasks:
1. Reconstruct the CMIF request frame for a small, evidence-justified set of previously audited commands.
2. Separate raw message bytes, CMIF headers, domain objects, input/output buffers, mapped buffers and copied handles.
3. Verify descriptor count, size, direction, alignment and ownership at the dispatch boundary.
4. Trace client-supplied lengths to handler-visible spans and identify any truncation or conversion.
5. Compare client-side construction with server-side decoding where both artifacts exist.
6. Mark unavailable PID/domain/handle semantics UNKNOWN rather than importing assumptions from unrelated Horizon versions.
Required verdict: DESCRIPTOR_CONTRACT_CONFIRMED, PARTIAL or UNKNOWN.
This is a static format and boundary audit; do not send malformed IPC to a console.
\${common}
OUTPUT FILE (REQUIRED): IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md\`,
    text: taskText('Reconstruct CMIF request and descriptor semantics for selected audited commands.', 'Zrekonštruuj význam CMIF požiadaviek a deskriptorov pre vybrané auditované príkazy.', ['Request frame reconstructed from local evidence', 'Buffers and handles distinguished', 'Descriptor sizes and directions verified', 'Client/server discrepancies documented'], ['Požiadavka zrekonštruovaná z lokálnych dôkazov', 'Rozlíšené buffery a handly', 'Overené veľkosti a smery deskriptorov', 'Zdokumentované rozdiely klient/server']),
  },
  {
    id: 'firmware-artifact-provenance-reproducibility',
    number: '10.0',
    icon: 'lock',
    color: '#22c55e',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'Firmware: 23.6.0 Artifact Provenance and Reproducibility',
    output: 'FIRMWARE_236_ARTIFACT_PROVENANCE.md',
    prompt: \`AI TASK 10.0 — FIRMWARE 23.6.0 ARTIFACT PROVENANCE AND REPRODUCIBILITY
Objective: make the evidence base for the next Mariko audit independently reproducible and distinguish firmware labels from verified artifact identity.
Inputs:
- ARTIFACT_IDENTITY_FILESYSTEM_GAP.md
- ARTIFACT_ACQUISITION_236.md
- ARTIFACT_PACKAGE2_KIP1_EXTRACT.md
- SOURCE_MAP.md and all available manifests
Tasks:
1. Inventory each exact artifact relevant to the next bsdsocket, WebKit, Peer_WKC, FS and SPL audits.
2. Record filename, byte size, SHA-256, acquisition source, extraction method and firmware/build label.
3. Separate user-reported version, device metadata, log labels, internal build consistency and cryptographic authenticity.
4. Verify Package2/INI1 component relationships only from the supplied local evidence; do not assume FS.kip1 or SPL.kip1 are standalone NCAs.
5. Identify missing binaries and produce a reproducible acquisition/verification checklist that does not request console keys or secrets.
6. Re-run hash checks against the manifest and identify duplicate, mismatched or mislabeled artifacts.
7. Produce a dependency matrix showing which of Tasks 1-9 can proceed with current artifacts and which are blocked.
Required verdict: PROVENANCE_REPRODUCIBLE_FOR_SCOPE, PARTIAL or UNKNOWN.
Do not claim Nintendo authenticity or physical-console attribution from filenames or log labels alone.
\${common}
OUTPUT FILE (REQUIRED): FIRMWARE_236_ARTIFACT_PROVENANCE.md\`,
    text: taskText('Build a reproducible artifact inventory and dependency matrix for the next 23.6.0 audits.', 'Vytvor reprodukovateľný inventár artefaktov a maticu závislostí pre ďalšie audity 23.6.0.', ['Exact artifact inventory and hashes', 'Provenance and firmware identity separated', 'Package2/INI1 mapping evidence-based', 'Missing inputs and task dependencies listed'], ['Presný inventár artefaktov a hashov', 'Oddelený pôvod a identita firmvéru', 'Mapovanie Package2/INI1 podložené dôkazmi', 'Vymenované chýbajúce vstupy a závislosti']),
  },
];;

export const noteEn = "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.";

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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    note: "Tieto úlohy bežia paralelne s WC-01, ktorá zostáva samostatným vyšetrovaním s vysokou prioritou (XPath virtual dispatch).",
    metaTitle: "Výskumné úlohy — PROJECT ZERO | Bezpečnostný výskum Nintendo Switch Mariko",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
  },
};
