# Phase 6 Task 8 — Provisional evidence ledger and exit review

**Researcher** Valtranx  
**Preparation date** 2026-12-30  
**Snapshot identifier** SHA-256 of `reports/input_sha256.txt` — `1ed457c449be44bfe02f73ed50a114e999a15a299fb9fe884df7cb7fecb03b31`  
**Scope** Documentary evidence and provenance  
**Decision** Submit the documentary consolidation now. Keep definitive technical closure open.

## 1. Executive verdict

The supplied snapshot supports a reproducible account of what was delivered, what was corrected and what remains undocumented. All **203 input checksums passed**. The historical indexes agree with the retained bytes for **22 of 22 entries**. Those checks establish local file identity. They cannot establish whether the authors’ technical conclusions are correct.

All eight Phase 5 reports and Phase 6 Tasks 1 and 6 are recorded as delivered. Phase 6 Tasks 2, 3, 4, 5 and 7 remain outstanding under the project leader’s correspondence (C1, §11). Both delivered Phase 6 reports cite material that could not be fully resolved. **Technical outcome undetermined** applies to the review as a whole. No vulnerability is independently confirmed or refuted here.

## 2. Corpus inventory and deduplication

| Snapshot | Original Markdown paths | Distinct documents represented |
|---|---:|---:|
| Main repository | 70 | 70 |
| Website repository | 133 | 131 |
| Combined | 203 | 201 |

The inventory contains 203 path records. Joining the evidence ledger’s representative and alias paths to the inventory recovers every path and full SHA-256. Filtering the ledger by category gives **139 unique research reports**. The remainder comprises 16 reference or project documents, 14 summaries or consolidations, nine administrative documents, nine indexes or manifests, seven instructions, six supporting documents and one result fragment. The inventory leaves two titles, 94 dates and 131 phase fields blank. These counts describe recorded metadata. No dates or phases were imputed. [I, L, §11]

Stage A compared matching bytes within digest groups. Each pair below contributes one document. The location names are relative to `inputs/website-repo/reports/`. Both paths remain in the duplicate register and ledger. [G, L]

| Duplicate group | File | Containing directories |
|---|---|---|
| D-81161236af2f | I18N_CODEC_RUNTIME_236_IDENTITY.md | i18n-codec-runtime-236-identity and i18n-codec-runtime-236-identity_v2 |
| D-e595e0918a15 | IPC_CSRNG_DISPATCH.md | ipc-csrng-dispatch and ipc-csrng-dispatch_v2 |

One possible near-duplicate relationship remains. The two `NFC_NFP_INPUT_REACHABILITY.md` documents have different hashes and 95.4% five-word sequence similarity under Stage A’s comparison. Retain both as separate records. Their independence and publication order are unknown. Neither a matching name nor a version suffix establishes supersession. [A, B21, L D-6d59ea6b56e470e5 and D-6dcf9c55d2885e80]

## 3. Documentary claim-status ledger

The following decisions apply to claims about records and their provenance. The document-level ledger supplies the paths, hashes, evidence markers and limitations for each unique document. Source keys are defined in §11.

| Claim | Status | Basis and permitted conclusion |
|---|---|---|
| Current local files agree with the supplied manifest | Confirmed documentary fact | I and M agree by path and digest. The fresh checksum check passed for every input. |
| The historical master tables identify retained reports accurately | Confirmed documentary fact | H3 lines 61–70 and H4 lines 19–30 match I by path, size and SHA-256. Archive shortcuts have separate problems. |
| Reports have been delivered for the assignments listed in §6 | Correspondence supported by file presence | C1 and D agree with the phase-prefixed folders. Delivery does not establish acceptance or technical completion. |
| Five other Phase 6 reports have no alternative location | Attributed correspondence | C1 is the source. No independent search of external systems was performed. |
| Authors completed checks or verified evidence | Attributed author statements | L records self-review labels and attributed notes. Some statements were later qualified or corrected, including B19 and B33. |
| Older task numbers, aliases or matching archive names identify the same work | Unresolved | B10, B13, B16 and B22–B28 show why separate identities must be preserved. |
| Missing references establish a negative result, or matched files validate technical claims | Unsupported | The evidence establishes neither inference. See §§7–8. |

## 4. Documented corrections and supersession

The ledger records correction or scoped replacement markers in 64 documents. This counts documents containing selected markers, excluding a cross-reference added to a separate result fragment. It is neither a count of independent reviews nor a count of retracted documents. [L, P]

| Source | Documentary treatment |
|---|---|
| B19, D-4596243da8188f6e lines 5, 268 and 275–281 | Retain the draft and completion statements in the history. The explicit correction leaves review item R12 in progress. Use that status for R12. |
| B20, D-6109afab356e54dc line 6, D-af5d49ed1e845306 and D-adc25824a1bce1e1 line 1 | Record a replacement of the cited earlier verdict only. The reference cannot be assigned to the current Phase 5 Task 6 by number alone. |
| B29–B32 | The correction notes identify files formerly described as absent. The named files are present in this snapshot. Their availability in the authors’ earlier workspaces remains unknown. |
| Phase 6 Task 1 line 176 and Task 6 line 113 | Both authors include sections correcting earlier reports. Preserve these as attributed corrections with their original scope. Neither section warrants retiring an entire report. |

## 5. Documentary contradiction resolution

The discrepancy register contains **28 verified observations and seven possible discrepancies**. Verified means that a difference, citation gap or correction is visible in the records. It does not decide which historical account or technical assertion is true. Each B identifier below points to the register’s document IDs, paths and line ranges. [B]

| Register entries | Finding | Resolution for this submission |
|---|---|---|
| B01–B07, B08–B11 | Seven Phase 3 directory references fail. Several requested filenames differ from the listed alternatives. In B10 even the proposed canonical path is absent. | Prefer the size-and-hash-matched master rows for identifying retained documents. Preserve the original citations and leave rename history open. |
| B12 | H4 assigns U-4 twice under an exactly-once rule, giving 17 occurrences for 16 IDs. | Preserve the duplicate assignment as an exception. The intended owner remains unknown. |
| B13–B14 | An earlier plan lists 11 Phase 5 tasks. Earlier consolidations and later archive totals also differ. | Use C1 and D for present delivery. Do not add proposed or historical tasks to the current roster without a dated mapping. |
| B15–B17 | Extracted file and archive entry totals differ. Two records describe distinct sizes and digests for `scripts.zip`. Other collections share counts without verified release identity. | Separate archive and extraction counts. Keep the two reported archive identities distinct. Leave release identity open. |
| B18–B21 | Retained forms differ from source-member digests. Review statements changed and related texts may share a source. | The manifest describes normalization and transcription. Without the original archive those transformations cannot be reproduced. Apply §§2 and 4 for the related records. |
| B22–B28 | Earlier documents reuse current task numbers. | Require the assignment, repository revision and path together. No historical report fills a pending slot. |
| B29–B32 | Review notes correct earlier absence claims. | Record present availability and preserve the historical statements separately. |
| B33 | The checklist has 15 DONE and five PARTIAL entries. Its summary gives 17 DONE and three PARTIAL. | Use the explicit cells for the table count. Retain the author’s summary as disputed. D-da6165083177fe87 lines 249–272. |
| B34–B35 | Summary totals and visible review tables may count different requirements. | Leave the comparison open until the authors identify which items each total includes. |

## 6. Delivery and evidence status by research area

The document IDs below join D to L. Line references identify source notes, evidence markers and self-reviews within each delivered report. DONE, PARTIAL and MISSING in this table are author labels for individual items. They cannot be applied to the entire research area.

| Phase / task | Research area | Delivery and documentary support | Evidence boundary |
|---|---|---|---|
| 5 / 1 | Socket clients | Delivered · D-e84af2b905b3804f · source note L6, review L84 | The source note alone does not reproduce the observations. |
| 5 / 2 | Socket descriptors and validation | Delivered · D-979e927e03aa099f · digest L4, review L241 | Referenced data or logs L246 fall outside the Markdown snapshot. |
| 5 / 3 | WC-01 ownership | Delivered · D-9dac15c0e5432d3b · digest L17, review L424 | Data and code references L117 and L273. Review includes PARTIAL. |
| 5 / 4 | WC-01 XPath and serialization | Delivered · D-217d69aa3039bc95 · archive L8, review L94 | Archive unavailable. Checklist includes PARTIAL and MISSING. |
| 5 / 5 | Peer registration | Delivered · D-b01cd873e756f910 · source note L7, review L253 | Artifact and digest references L33–37 lack underlying files here. |
| 5 / 6 | Peer callback lifecycle | Delivered · D-e776ed1df4e6ef0b · source note L10, review L305 | Artifact and log references L20 and L149 remain unverified. See B20 for numbering ambiguity. |
| 5 / 7 | IPC contract | Delivered · D-53d7511d6eea4f4c · review L120–134 | Requirement-level totals need reconciliation with the table, B35. |
| 5 / 8 | Firmware provenance | Delivered · D-4b9f10bae6a40bf0 · identifiers L16–24, review L60 | Candidate release labels lack trusted independent provenance. Review includes PARTIAL. |
| 6 / 1 | WC-01 exposure review | Delivered · D-c34147f01413eb8a · correction L176, review L224 | Unresolved report references at L19, L178 and L220. Review includes PARTIAL. |
| 6 / 6 | TLS certificate and revocation review | Delivered · D-899fc1ebb56ead32 · correction L113, review L150–152 | L148 cites unresolved `FINAL_NINTENDO_CRL_ANALYSIS.md`. The author defines the scope of DONE at L152. |
| 6 / 2, 3, 4, 5, 7 | Current area assignments unverified | Each is recorded as not yet delivered in D and C1. | No current report to assess. Historical titles cannot supply current area labels or outcomes. |
| 6 / 8 | Documentary evidence and exit review | In progress in the frozen register. This report is the provisional submission. | No independent acceptance record. |

## 7. Limits of vulnerability verification

Only documentary checks were performed. No original binary, device state, execution trace or test environment was independently inspected or reproduced. The review did not validate artifact authenticity, reproduce author experiments, establish technical reachability, determine impact, test mitigations or decide whether any reported issue exists. A self-review, a quoted digest and a second copy of a report cannot supply independent technical corroboration. No technical verdict or exploitation priority follows from this submission.

## 8. Remaining evidence and documentation gaps

- **Delivery and assignment history.** The pending reports, a current assignment crosswalk and historical board records are absent. The supplied workflow describes a seed list. It cannot authenticate the live board. [C1, D, W lines 4–10]
- **Citations.** In L, 48 unique documents contain at least one unresolved Markdown token. Examples include `wc01-2360-verdict.md` in Phase 6 Task 1 and the reference in Task 6 cited above. Some tokens may be examples, outputs or incomplete paths. This is not a count of missing reports.
- **Supporting material.** L flags 163 documents mentioning non-Markdown material. These overlap with the citation group. The source archives, data, logs, code and external records were outside the reviewed inputs. Identifying a mention does not establish a missing required attachment. [L, P]
- **Review history.** Authorship, earlier workspace contents, original publication order, transformation history and the scope of disputed checklist totals remain incompletely documented. Blank metadata and unrecognized prose references remain possible. [I, B, P]

## 9. Phase 6 provisional exit decision

**Release the documentary submission for review. Keep the technical decision open.** The retained records are identified, duplicate copies are accounted for, the current delivery boundary is explicit and each disagreement has a recorded disposition. Waiting for all reports is unnecessary for preserving this snapshot.

Definitive Phase 6 closure remains undetermined. The delivery set is incomplete, relevant citations remain unresolved and the evidence needed for independent technical judgment was outside this review. Receipt of all pending documents would change the delivery record. It would not by itself resolve technical uncertainty. Acceptance of Task 8 and any later technical sign-off require separate records.

## 10. Evidence-justified administrative next steps

1. **Freeze the baseline.** Keep this report, the Stage A and B outputs, input manifest, repository revisions and C1 together as a read-only historical snapshot. Record subsequent correspondence under new identifiers.
2. **Register each submission separately.** For Phase 6 Tasks 2, 3, 4, 5 and 7 record receipt time, source, submitter, explicit task and area, revision, original path, size and SHA-256. Keep the supplied bytes unchanged. If an assignment is ambiguous, request a dated mapping before changing delivery status.
3. **Create a versioned supplement.** Preserve the previous pending row and append a dated status change with its source. Compare incoming hashes and bytes against the baseline and other submissions. Add aliases for exact copies. Keep nonidentical submissions separate and record possible relationships. Require explicit scope and source for any supersession.
4. **Review the additions.** Add document IDs, attributed review statements, evidence availability and correction references. Revisit affected discrepancies by B identifier, recording the prior finding, new evidence, disposition and reviewer. Retain unresolved history. Request clarification of B12, B33 and the counting scopes in B34–B35.
5. **Reconcile and publish a dated revision.** Verify the unchanged baseline and new manifest separately. Recount paths, unique documents, deliveries and discrepancies. Recheck affected citations and duplicate groups. Publish a change log and a new exit decision. Preserve this version and seek separate technical review where evidence remains insufficient.

## 11. Evidence and provenance

**C1 — correspondence supplied by the requester on behalf of the project leader.** The leader confirmed availability of all eight Phase 5 reports and delivery of Phase 6 Tasks 1 and 6. Tasks 2, 3, 4, 5 and 7 had not yet been delivered. The leader reported no alternative source for those reports and authorized proceeding with available documentation and incorporating later submissions as updates. No separate correspondence date was supplied. This is administrative testimony. The file checks independently establish local presence only. [P, D]

| Repository | Recorded revision | Local root |
|---|---|---|
| project-zero-switch-mariko | `ba750dc6376e8049e33bb3e9c22597d0a9de9ddf` | `inputs/main-repo/` |
| project-zero-website | `58fa4f5338100043b798aa6f3e3ec09778c4e1fd` | `inputs/website-repo/` |

The revisions above agree with the recorded revision fields in I. The review did not independently authenticate upstream commits. All report links below are relative to this document. The supporting CSVs and manifests are retained locally and may not accompany the standalone submission.

| Key | Source and use |
|---|---|
| I | [Corpus inventory](corpus_inventory.csv) — path, repository, size, digest, category and metadata |
| G | [Duplicate groups](duplicate_groups.csv) — group membership and original paths |
| A | [Inventory summary](corpus_inventory_summary.md) — byte comparison and near-duplicate method |
| L | [Documentary evidence ledger](documentary_evidence_ledger.csv) — unique documents, aliases, evidence and review notes |
| B | [Discrepancy register](documentary_discrepancies.csv) — B01–B35 with classifications and primary line references |
| D | [Delivery register](phase_delivery_status.csv) — phase, task, status, provenance and document ID |
| P | [Provenance review](provenance_review.md) — C1, reference matching rules and scope |
| M | [Checksum manifest](input_sha256.txt) — expected input digests and paths |
| R | [Revision record](repository_revisions.txt) — fixed repository identifiers |
| H3 | L D-38debc1cbaf05364 — Phase 3 evidence index, lines 61–70 |
| H4 | L D-9710d20a722ea32b — Phase 4 evidence index, lines 19–30 and 47–63 |
| W | L D-e0c6cd3446ab55b7 — website `TASKS_AI_WORKFLOW.md`, lines 4–10 |

**Verification record.** Counts use CSV rows excluding headers. Stage C compared I’s path and digest mapping to M and to the expanded L aliases, counted distinct digests, checked G against repeated digests, grouped B by classification and joined delivered D rows to I and L. The historical row counts were checked directly against both master tables because L marks those checks at document level. All ten H3 and twelve H4 rows matched I by path, size and full digest. The local command `sha256sum --check --quiet reports/input_sha256.txt` passed for 203 of 203 files. A separate before-and-after SHA-256 comparison covered the earlier reports and scripts. No new corpus inventory was generated.

## 12. Global self-review

### Original Task 8 requirement coverage

The supplied Task 8 requirements cover the full research assignment. The separate Stage A–C assessment below evaluates the narrower documentary work.

| Original requirement | Status | Basis |
|---|---|---|
| Complete report inventory | PARTIAL | Five Phase 6 reports remain pending (§6, C1 and D). |
| Deduplication | DONE | Exact copies were grouped and all original paths retained (§2, G and L). |
| Material technical claim classification | MISSING | The ledger classifies documentary claims only (§3). |
| Primary technical evidence verification | MISSING | Underlying technical evidence was not independently verified (§7). |
| Refutation and supersession documentation | PARTIAL | Scoped corrections are recorded. Technical refutations remain unverified (§4). |
| Contradiction resolution | PARTIAL | Some discrepancies remain open (§5, B). |
| Research-area status coverage | PARTIAL | Current area assignments for pending reports remain unverified (§6). |
| Independent vulnerability determination | MISSING | No independent confirmation or refutation was performed (§7). |
| Evidence-justified next steps | PARTIAL | Administrative scope only (§10). |
| Phase 6 exit decision | PARTIAL | Provisional documentary decision only. Technical closure remains undetermined (§9). |

### Stage A–C documentary requirements

**Review basis.** This assessment uses the supplied Stage A–C instructions. W identifies a task range but does not contain the original Task 8 acceptance checklist. No separate authoritative checklist was identified in the supplied registers. The assessment below covers the available instructions individually. Coverage of any additional original requirements remains unverified. DONE means the stated documentary check or deliverable was completed. PARTIAL indicates limited coverage. MISSING identifies unavailable material or unperformed validation.

| Requirement | Status | Evidence or limitation |
|---|---|---|
| Identify researcher, language, scope and provisional status | DONE | Title block and §1, English report by Valtranx. |
| Establish a deterministic inventory with path-level provenance | DONE | I, A and `scripts/inventory_corpus.py`. Stage A used the Python standard library and repeated its outputs. |
| Check repository totals and combined record count | DONE | §§2 and 11, I grouped by repository and joined to M. |
| Record document titles, dates, phases and readability without guessing | DONE | I and A record missing values and readability. §2 gives metadata gaps. |
| Distinguish research reports and other document categories | DONE | §2, L category counts. |
| Verify exact duplicates and retain every original path | DONE | §2, Stage A byte comparisons, G and expanded L aliases. |
| Identify possible near-duplicates without inferring supersession | DONE | §2, A and B21. |
| Account for corpus coverage and exclusions | DONE | §§2, 7 and 8, P. |
| Record current assignments and deliveries | DONE | §6 and D, including the frozen status for Task 8. |
| Preserve the leader’s statement as correspondence | DONE | C1 in §11 and P. |
| Maintain unique document IDs, hashes and evidence references | DONE | L and §§2–3. |
| Record availability of cited supporting material | PARTIAL | §§6 and 8, L. Reference matching is selective and some material is unavailable. |
| Record explicit review statements and their limits | DONE | §§3–4 and 6, L. Author statements remain attributed. |
| Separate documentary facts, author claims, open questions and unsupported conclusions | DONE | §3 claim-status ledger. |
| Trace corrections and scope supersession | DONE | §4, B19–B20 and B29–B32. |
| Record metadata inconsistencies | DONE | §5, B19 and B22–B28. |
| Compare reported aggregate counts | DONE | §5, B12–B15 and B33–B35. |
| Compare reported artifact identities | DONE | §5, B16–B18. Documentary comparisons only. |
| Check historical index entries and citation discrepancies | DONE | §§5 and 11, H3, H4 and B01–B11. |
| Review publication history and source transformations | PARTIAL | §§4–5, B18–B21. Original archive and authoritative change history unavailable. |
| Resolve contradictions where supported and retain uncertainty | DONE | §5 accounts for every B identifier. Disputed claims remain visible. |
| Identify evidence status by research area | PARTIAL | §6 covers delivered work. Pending area assignments cannot be authenticated from reused labels. |
| State limits on independent vulnerability verification | DONE | §7. No technical disposition is asserted. |
| Identify remaining evidence and documentation gaps | DONE | §8, L and P. |
| Decide whether provisional submission is justified | DONE | §9 separates submission, acceptance and technical closure. |
| Define evidence-based administrative follow-up | DONE | §10 specifies the records and evidence needed for updates. |
| Provide an update procedure preserving historical provenance | DONE | §10 covers all five pending reports, alias handling and change history. |
| Include fixed revisions and traceable source references | DONE | §11, R and I. |
| Recheck aggregate counts against the registers | DONE | §§2, 5, 6, 8 and 11. Historical row checks supplement L. |
| Verify input checksums again | DONE | §11, M. |
| Preserve inputs and previous outputs and reuse existing CSVs | DONE | §11, fresh input verification and comparison of prior file digests. |
| Keep the review non-operational and local | DONE | §§7–8. No downloads, input script execution, binary analysis or exploitation ranking. |
| Assess every original Task 8 criterion against its exact wording | PARTIAL | The staged instructions are assessed here. A separate original acceptance text is missing. |

### Technical work remaining unfulfilled

These entries identify limits on technical closure. They are outside the authorized documentary work. They are not presented as reconstructed wording from an unavailable task specification.

| Technical evidence or determination | Status | Basis |
|---|---|---|
| Complete evidence from the pending Phase 6 reports | MISSING | C1 and D. No present submission for the five outstanding tasks. |
| Authenticated artifact identities and release provenance | PARTIAL | Reported identifiers are recorded in L. Original material and independent authentication are unavailable, §§5–8. |
| Independent validation of underlying data, binaries, device observations and experimental results | MISSING | §7. Only document checks were performed. |
| Independent confirmation or refutation of technical claims, including applicability, impact and mitigation effectiveness | MISSING | §§7 and 9. No technical adjudication was performed. |
| Definitive technical closure and independent sign-off | MISSING | §9. This submission records a provisional documentary decision only. |
