# Archív Fázy 4

Fáza 4 bola uzavretá 29. decembra 2026 po odovzdaní všetkých 12 reportov. Odovzdanie reportu sa nepovažuje automaticky za vyriešenie technickej otázky: otvorené položky UNKNOWN a NOT TESTED prechádzajú do Fázy 5. Záznamy úloh zostávajú v KV archíve (verzia 21 sa projektuje na Fázu 5); reporty sa nemažú.

| Číslo | Úloha | Report | Hlavný otvorený výsledok |
|---|---|---|---|
| 1.0 | bsdsocket 0x1e payload boundary | `reports/bsdsocket-0x1e-message-payload-boundary/BSDSOCKET_0X1E_MESSAGE_PAYLOAD_BOUNDARY.md` | Pre-allocation count validation / retail reachability UNKNOWN |
| 2.0 | bsdsocket zero-length observability | `reports/bsdsocket-zero-length-rejection-observability/BSDSOCKET_ZERO_LENGTH_REJECTION_OBSERVABILITY.md` | Descriptor construction, pointer mapping and retail path UNKNOWN |
| 3.0 | WC-01 XPath target identity | `reports/wc01-xpath-target-identity-cross-check/WC01_XPATH_TARGET_IDENTITY_CROSS_CHECK.md` | +0xa0 target and relocation UNKNOWN; page path not established |
| 4.0 | WC-01 serializer negative controls | `reports/wc01-serializer-exposure-negative-controls/WC01_SERIALIZER_EXPOSURE_NEGATIVE_CONTROLS.md` | All four runtime page contexts UNKNOWN; controls not executed |
| 5.0 | Peer_WKC registration coverage | `reports/peer-wkc-registration-coverage-gaps/PEER_WKC_REGISTRATION_COVERAGE_GAPS.md` | 0/7 directly evidenced registrations; named input mismatch |
| 6.0 | Peer_WKC teardown test design | `reports/peer-wkc-teardown-race-test-design/PEER_WKC_TEARDOWN_SYNCHRONIZATION_TEST_DESIGN.md` | Lifetime findings UNKNOWN; test design proposed, not tested |
| 7.0 | IPC CMIF provenance audit | `reports/ipc-cmif-matrix-provenance-audit/IPC_CMIF_MATRIX_PROVENANCE_AUDIT.md` | 9/13 command-ID rows survive; 0/13 descriptor layouts fully verified |
| 8.0 | IPC nifm/fsp-srv consistency | `reports/ipc-nifm-fsp-descriptor-consistency/IPC_NIFM_FSP_DESCRIPTOR_CONSISTENCY.md` | nifm PM3 command 3 and 56/57 count unresolved; broad coverage UNKNOWN |
| 9.0 | Firmware component hash registry | `reports/firmware-2360-component-hash-registry/FIRMWARE_2360_COMPONENT_HASH_REGISTRY.md` | Kernel region incomplete; full authenticity NOT TESTED |
| 10.0 | Phase 3 evidence index | `reports/phase3-evidence-index-unknown-backlog/PHASE3_EVIDENCE_INDEX_UNKNOWN_BACKLOG.md` | Phase 3 backlog indexed; filename/provenance gaps remain |
| 11.0 | Certificate Blocklist ABI & Null Serial | `reports/certificate-blocklist-abi-null-serial/CERTIFICATE_BLOCKLIST_ABI_NULL_SERIAL.md` | Issuer-only match scope and runtime effect not tested |
| 12.0 | Glue Off-by-One | `reports/glue-off-by-one/GLUE_OFF_BY_ONE.md` | Examined 23.6.0 candidate refuted; original hypothesis provenance UNKNOWN |

Fáza 5 nadväzuje na tieto konkrétne medzery. Kanonické názvy reportov boli prevzaté z reálnych ciest v repozitári, aby sa neopakovali chyby spôsobené neexistujúcimi názvami vstupov.
