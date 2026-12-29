import { locales, type Locale } from '@/lib/content';

export type TaskStatus = 'active' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';
export interface TaskText { description: string; checklist: string[]; }
export interface ResearchTask {
  id: string; number: string; title: string; icon: TaskIcon; color: string;
  priority: TaskPriority; phase?: number; tags?: string[]; due?: string;
  status: TaskStatus; assignee: string | null; output: string; prompt: string;
  reviewed?: boolean; text: Record<Locale, TaskText>;
}
function taskText(description: string, checklist: string[]): Record<Locale, TaskText> {
  return Object.fromEntries(locales.map((l) => [l, { description, checklist }])) as Record<Locale, TaskText>;
}
const rules = ' Work only on your own devices and lawful research targets. Separate facts, inferences and unknowns, cite evidence for every claim, and do not include secrets, tokens, private keys or personal data.';
function task(number: number, id: string, title: string, icon: TaskIcon, color: string, tags: string[], output: string, description: string, checklist: string[], prompt: string): ResearchTask {
  return { id, number: String(number), title, icon, color, priority: 'high', phase: 5, tags, due: '2027-03-31', status: 'active', assignee: null, output, prompt: prompt + rules, text: taskText(description, checklist) };
}
export const researchTasks: ResearchTask[] = [
  task(1, 'phase5-1-bsdsocket-client-reachability', 'Phase 5: bsdsocket Client Reachability & Command Path', 'network', '#7c5cff', ['bsdsocket', 'reachability'], 'PHASE5_BSDSOCKET_CLIENT_REACHABILITY.md', 'Prove which bsdsocket commands are reachable from a normal client, through which path, and under what preconditions.', ['Map client entry points and dispatch', 'Record reachability evidence per command', 'Separate reachable, gated and unreachable paths'], 'Goal: prove which bsdsocket commands a normal client can reach. Method: trace entry points and dispatch, test preconditions, record exact responses. Evidence: command/path matrix. Output: PHASE5_BSDSOCKET_CLIENT_REACHABILITY.md.'),
  task(2, 'phase5-2-bsdsocket-descriptor-validation', 'Phase 5: bsdsocket Descriptor, Count & Memory Validation', 'lock', '#ff5c7a', ['bsdsocket', 'validation'], 'PHASE5_BSDSOCKET_DESCRIPTOR_VALIDATION.md', 'Audit descriptor, count and memory validation in bsdsocket, including boundary sizes and inconsistent lengths.', ['Test descriptor and count boundaries', 'Check validation order', 'Document error handling'], 'Goal: audit bsdsocket descriptor, count and memory validation. Method: boundary and inconsistent-length cases. Evidence: validation matrix. Output: PHASE5_BSDSOCKET_DESCRIPTOR_VALIDATION.md.'),
  task(3, 'phase5-3-wc01-vtable-ownership', 'Phase 5: WC-01 Vtable Ownership & Dispatch Reconstruction', 'layers', '#22d3ee', ['wc-01', 'vtable'], 'PHASE5_WC01_VTABLE_OWNERSHIP.md', 'Reconstruct WC-01 vtable ownership and dispatch and flag ownership confusion risks.', ['Map vtable owners', 'Trace dispatch routing', 'Flag confusion risks'], 'Goal: reconstruct WC-01 vtable ownership and dispatch. Method: map owners, trace routing. Evidence: ownership table. Output: PHASE5_WC01_VTABLE_OWNERSHIP.md.'),
  task(4, 'phase5-4-wc01-xpath-serializer', 'Phase 5: WC-01 XPath & Serializer Reachability', 'ipc', '#f59e0b', ['wc-01', 'xpath', 'serializer'], 'PHASE5_WC01_XPATH_SERIALIZER.md', 'Determine which WC-01 XPath and serializer paths are reachable, with what input control and validation.', ['Map XPath entry points', 'Test serializer input control', 'Record failure modes'], 'Goal: determine WC-01 XPath and serializer reachability. Method: map entry points, test control and validation. Evidence: reachability matrix. Output: PHASE5_WC01_XPATH_SERIALIZER.md.'),
  task(5, 'phase5-5-peer-wkc-registration-coverage', 'Phase 5: Peer_WKC Registration & Host Coverage Audit', 'nfc', '#34d399', ['peer-wkc', 'registration'], 'PHASE5_PEER_WKC_REGISTRATION_COVERAGE.md', 'Audit Peer_WKC registration and host coverage and document gaps.', ['Map registration checks', 'Compare host coverage', 'Document gaps'], 'Goal: audit Peer_WKC registration and host coverage. Method: trace checks, compare hosts. Evidence: coverage table. Output: PHASE5_PEER_WKC_REGISTRATION_COVERAGE.md.'),
  task(6, 'phase5-6-peer-wkc-callback-lifecycle', 'Phase 5: Peer_WKC Callback Lifecycle & Synchronization', 'network', '#60a5fa', ['peer-wkc', 'callback'], 'PHASE5_PEER_WKC_CALLBACK_LIFECYCLE.md', 'Model Peer_WKC callback lifecycle and synchronization, including teardown and races.', ['Model lifecycle states', 'Test teardown sequences', 'Document synchronization'], 'Goal: model Peer_WKC callback lifecycle. Method: state model plus race sequences. Evidence: lifecycle diagram and cases. Output: PHASE5_PEER_WKC_CALLBACK_LIFECYCLE.md.'),
  task(7, 'phase5-7-cmif-ipc-contract', 'Phase 5: CMIF IPC Descriptor & Command Contract Audit', 'ipc', '#a78bfa', ['cmif', 'ipc'], 'PHASE5_CMIF_IPC_CONTRACT.md', 'Audit the CMIF IPC descriptor and command contract, length rules and error behaviour.', ['Catalogue descriptors and commands', 'Verify length rules', 'Record error behaviour'], 'Goal: audit CMIF IPC contract. Method: catalogue descriptors/commands, verify rules. Evidence: contract table. Output: PHASE5_CMIF_IPC_CONTRACT.md.'),
  task(8, 'phase5-8-firmware-provenance', 'Phase 5: Firmware Provenance & Cross-Build Evidence Verification', 'certificate', '#f472b6', ['firmware', 'provenance'], 'PHASE5_FIRMWARE_PROVENANCE.md', 'Verify firmware provenance and cross-build evidence so findings tie to exact builds.', ['Record build identifiers', 'Cross-check evidence', 'Flag unverifiable claims'], 'Goal: verify firmware provenance. Method: record identifiers, cross-check per build. Evidence: provenance table. Output: PHASE5_FIRMWARE_PROVENANCE.md.'),
];
export const seedTasks = researchTasks;
const ui = {
  nav: 'Tasks', heading: 'Research tasks', subheading: 'Phase 5: 8 current tasks. Claim a task, work with evidence, submit your report.',
  phase: 'Phase', task: 'Task', priority: 'Priority', reviewed: 'Reviewed', high: 'High', medium: 'Medium', low: 'Low',
  output: 'Output', copyPrompt: 'Copy AI prompt', copied: 'Copied', free: 'Free', taken: 'Taken', claim: 'Claim task', release: 'Leave task',
  yourName: 'Your name', uploadTitle: 'Submit your report', uploadHint: 'Markdown, text, PDF or images. Max 25 MB per file.',
  dropHere: 'Drop files here', chooseFile: 'Choose files', chooseFolder: 'Choose folder', selectedFiles: 'Selected files',
  clearFiles: 'Clear', submitReport: 'Submit report', uploading: 'Uploading...', thankYou: 'Thank you, your report was submitted.',
  uploadError: 'Upload failed. Please try again.', uploadNotConfigured: 'Uploads are not configured yet.',
  fileTooLarge: 'File is too large (max 25 MB).', badFileType: 'Unsupported file type.', submitted: 'Submitted', viewReport: 'View report',
  status: { active: 'Active', 'in-progress': 'In progress', review: 'In review', done: 'Done' } as Record<TaskStatus, string>,
  commonTitle: 'Common rules', common: ['Work only on your own devices.', 'Cite evidence for every claim.', 'Never include secrets or personal data.'],
  noteTitle: 'Note', note: 'Tasks are in English only. Use the AI prompt on each card to start.',
  metaTitle: 'Research tasks - PROJECT ZERO', metaDescription: 'Phase 5 research tasks for PROJECT ZERO.',
};
export type TasksUi = typeof ui;
export const tasksUi = Object.fromEntries(locales.map((l) => [l, ui])) as Record<Locale, TasksUi>;
