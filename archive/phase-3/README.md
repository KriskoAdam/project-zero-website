# Archív Fázy 3

Fáza 3 bola uzavretá 29. decembra 2026; všetkých 10 reportov je odovzdaných v `reports/` a záznamy úloh zostávajú v KV archíve (verzia 20 sa projektuje na Fázu 4, nič sa nemaže).

| Číslo | Úloha | Report |
|---|---|---|
| 1.0 | bsdsocket end-to-end message/iovec count contract | `reports/bsdsocket-end-to-end-count-contract/` |
| 2.0 | bsdsocket descriptor transport and zero-length contract | `reports/bsdsocket-descriptor-transport-zero-length/` |
| 3.0 | bsdsocket retail command path and caller constraints | `reports/bsdsocket-retail-command-path/` |
| 4.0 | WC-01 XPath vtable relocation and +0xa0 target resolution | `reports/wc01-xpath-vtable-relocation/` |
| 5.0 | WC-01 XPath page-to-sink reachability proof | `reports/wc01-xpath-page-to-sink-reachability/` |
| 6.0 | WC-01 serializer runtime binding and page exposure | `reports/wc01-serializer-runtime-binding/` |
| 7.0 | Peer_WKC host-applet registration coverage | `reports/peer-wkc-host-applet-registration/` |
| 8.0 | Peer_WKC callback lifetime and teardown synchronization | `reports/peer-wkc-callback-lifetime-teardown/` |
| 9.0 | IPC build-matched CMIF command and descriptor matrix | `reports/ipc-cmif-command-descriptor-matrix/` |
| 10.0 | Firmware 23.6.0 Package2/INI1 component reproducibility | `reports/firmware-2360-package2-ini1-reproducibility/` |

Seed Fázy 3 je zachovaný v histórii súboru `lib/tasks.ts` pred commitom Fázy 4 na vetve `phase-4-research-tasks`. Nadväzujúca Fáza 4 bola navrhnutá s ChatGPT z nevyriešených UNKNOWN/NOT_TESTED položiek týchto reportov.
