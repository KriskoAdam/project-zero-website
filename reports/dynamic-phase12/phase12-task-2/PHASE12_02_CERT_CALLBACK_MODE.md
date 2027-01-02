# PHASE12_02_CERT_CALLBACK_MODE.md

- Discord username: ISS
- Task ID: Phase 12, Task 02 — Cert Callback 0x19424d0 and Verify Mode
- Date: 2027-01-02
- Revision: 1
- Headline verdict: **CONFIRMED**
- DeepSeek review rounds: **0** (mandatory DeepSeek review loop was not performed; no DeepSeek access was available in this environment. Zero rounds are admitted here.)

## Verdict (verdict-first)

**CONFIRMED** — `SSL_VERIFY_NONE` (mode 0) is reachable on the traced webkit/oss 23.6.0 path, and a failed certificate chain can be accepted when that mode is copied to the SSL object and checked by the TLS client handshake function.

What is proven with addresses in the decoded artifacts:

1. `webkit_wkc_core3.nro` imports `SSL_CTX_set_verify` and has exactly one direct call site at `0x193e598`. It reads the current mode with `SSL_CTX_get_verify_mode` at `0x193e584`, moves that result to `w1` at `0x193e588`, and passes the literal callback address `0x19424d0` loaded at `0x193e58c–0x193e590`. The mode is preserved unchanged; it is not forced to `SSL_VERIFY_PEER`.
2. `oss_wkc_core3.nro` defines `SSL_CTX_set_verify` at `0x3c3154` (size `0xc`) and has zero direct `BL`/`B` call sites to it. The `core_0` copies of webkit and oss have no `SSL_CTX_set_verify` symbol.
3. The SSL_CTX constructor at `0x3c297c` allocates a `0x640`-byte object, clears it with a call at `0x3c2a30`, and explicitly writes zero to the verify-mode field at `0x3c2ab8` (`str wzr, [x19, #0x180]`). The only 32-bit store to `[reg,#0x180]` in SSL_CTX code is that constructor store and the setter at `0x3c3154` (`str w1, [x0, #0x180]`). Therefore mode `0` (`SSL_VERIFY_NONE`) is reachable: 23.6.0 webkit calls the setter with the getter's current value, and the current value is 0 unless an unaudited external module changed it.
4. In `oss_wkc_core3.nro`, `SSL` receives the SSL_CTX mode by copy at `0x3bf0ec` / `0x3bf0f4`: `ldr w8, [x20, #0x180]` then `str w8, [x19, #0x950]`.
5. The TLS client function identified by the strings `statem_clnt.c` and `tls_post_process_server_certificate` calls `ssl_verify_cert_chain` at `0x3b8a74` from `0x3db604` and `0x3db670`. On a return `<= 0` it branches to `0x3db708` or `0x3db6c0`; both addresses load the SSL verify mode from `[x19, #0x950]` and, when it is zero, branch to `0x3db7c8` or `0x3db75c`. Those continuation paths keep processing the server certificate instead of failing the handshake. Thus mode 0 causes a chain-verification failure to be ignored on this traced client path.
6. The Area 5 Unicorn harness really ran six cases on the decoded webkit callback bytes and reached the sentinel in all six. It confirms that `preverify_ok=0` with error `3` returns `1` and clears `ctx+0xb0` (case `error_3_preverify_0`). Error `3` in the binary's error-string table at `0x81db68` is `unable to get certificate CRL`. The harness also confirms that `preverify_ok=0` with error `10` returns `0`, and a blocklist hit with a null serial entry sets flags bit 0, writes error `0x1b`, and returns `0`.

Important limits, stated here so the verdict is not over-read:

- The Unicorn run is a callback-level dynamic run with synthetic `X509_STORE_CTX`, `X509`, issuer, serial, and blocklist objects and with helper functions stubbed. It is not a full TLS handshake execution. The handshake acceptance conclusion is from direct disassembly of the handshake path, not from a dynamic handshake run.
- The error-3 callback override is real in tests, but the webkit setup code at `0x193e5a8–0x193e5c4` sets only flag bits derived from bytes `[x22+0x4b5]` and `[x22+0x4b6]` (shifted to bits 24 and 25). `X509_V_FLAG_CRL_CHECK` (bit 2, value `0x4`) was not observed being set at that site. Reachability of error 3 in the normal webkit client configuration is therefore not proven and is not needed for the main CONFIRMED verdict, which rests on the mode-0 handshake path.
- The full TLS handshake path and other callers of the verifier were not dynamically executed. The verdict covers the traced webkit/oss 23.6.0 code only.
- No console, hardware, firmware update, vendor account, or network service was used. Work was static/read-only on copies.

## Environment and install check

Commands run in the work folder `switch/dynamic-work/ISS`:

```bash
./.venv/Scripts/python.exe --version
./.venv/Scripts/python.exe -c "import unicorn, capstone, lz4; print('ok')"
./.venv/Scripts/python.exe -c "import unicorn,capstone,lz4; print('unicorn',unicorn.__version__,'capstone',capstone.__version__,'lz4',lz4.__version__)"
```

Raw output:

```text
Python 3.11.9
ok
unicorn 2.1.4 capstone 5.0.7 lz4 4.4.5
```

The install test printed exactly `ok` before any result was claimed.

## Artifact identity and provenance

The task's unpacked firmware tree was used earlier to locate the 23.6.0 inputs; the four inputs were copied into `switch/dynamic-work/ISS/` and all analysis below was run on those copies. Original relative paths recorded during collection:

- `switch/Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro.lz4`
- `switch/Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_3/Default/cfi_nncfi/oss_wkc.nro.lz4`
- `switch/Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_0/Default/cfi_nocfi/webkit_wkc.nro.lz4`
- `switch/Firmware_23.6.0/titles/0100000000000803/Data/d1863a4995912558a765d9d5a8ebde15.nca/section0/nro/netfront/core_0/Default/cfi_nocfi/oss_wkc.nro.lz4`

Only `webkit_wkc` and `oss_wkc` are needed for Task 2; other named BrowserDll artifacts were not analyzed.

### Container format and decompression

Observed container format, verified from the input bytes: each `*.nro.lz4` file is a 4-byte little-endian uncompressed size followed by one raw LZ4 block. The decoded object is an NRO image (`NRO0` magic at `0x10`, NRO segment table at `0x20`). This wrapper has no compressed-segment table, so the analysis decompresses the whole wrapper block and then parses the NRO header segment table from the decoded image; it is not per-segment LZ4 compression. This is reported as observed, not as the prompt's assumed compressed-segment layout.

Command:

```bash
./.venv/Scripts/python.exe decompress_nro.py webkit_wkc_core3.nro.lz4 oss_wkc_core3.nro.lz4 webkit_wkc_core0.nro.lz4 oss_wkc_core0.nro.lz4 > decompress_output.txt
```

Decompression script (`decompress_nro.py`):

```python
"""Decompress the project's *.nro.lz4 wrapper and parse the NRO header.

Observed container format (verified from the first bytes of each input):
  4-byte little-endian uncompressed size, followed by one raw LZ4 block.
The decoded object is an NRO image: NRO0 magic at 0x10, segment table at 0x20.
There is no compressed-segment table in this wrapper; the NRO header segment
table below describes the decoded (uncompressed) segments.
"""
import hashlib
import json
import lz4.block
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nro_common import Nro, sha256


def main():
    if len(sys.argv) < 2:
        print("usage: decompress_nro.py <file.nro.lz4> ...")
        raise SystemExit(2)
    for arg in sys.argv[1:]:
        src = Path(arg)
        raw = src.read_bytes()
        expected = struct.unpack_from("<I", raw, 0)[0]
        out = lz4.block.decompress(raw[4:], uncompressed_size=expected)
        dst = src.with_suffix("")
        dst.write_bytes(out)
        nro = Nro(dst)
        info = {
            "input": src.name,
            "input_size": len(raw),
            "input_sha256": sha256(raw),
            "container_prefix": raw[:4].hex(),
            "declared_uncompressed_size": expected,
            "decoded_size": len(out),
            "decoded_sha256": sha256(out),
            "output": dst.name,
            "magic_at_0x10": out[0x10:0x14].decode("ascii"),
            "declared_nro_size": nro.declared_size,
            "flags": hex(nro.flags),
            "mod_offset": hex(nro.mod_offset),
            "text": {"offset": hex(nro.text["off"]), "size": hex(nro.text["size"])},
            "rodata": {"offset": hex(nro.rodata["off"]), "size": hex(nro.rodata["size"])},
            "data": {"offset": hex(nro.data["off"]), "size": hex(nro.data["size"])},
            "bss_size": hex(nro.bss_size),
        }
        print(json.dumps(info, indent=2))


if __name__ == "__main__":
    main()

```

Shared NRO parser used by the scripts (`nro_common.py`):

```python
"""Shared NRO parsing helpers for Phase 12 Task 02.

Address convention: NRO VA = byte offset in the decoded .nro file.
"""
import hashlib
import struct
from pathlib import Path


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def u32(data: bytes, off: int) -> int:
    return struct.unpack_from("<I", data, off)[0]


def i32(data: bytes, off: int) -> int:
    return struct.unpack_from("<i", data, off)[0]


class Nro:
    def __init__(self, path):
        self.path = Path(path)
        self.buf = self.path.read_bytes()
        self.size = len(self.buf)
        self.sha256 = sha256(self.buf)
        if self.buf[0x10:0x14] != b"NRO0":
            raise ValueError("NRO0 magic not at 0x10")
        self.declared_size = u32(self.buf, 0x18)
        self.flags = u32(self.buf, 0x1C)
        self.text = {"off": u32(self.buf, 0x20), "size": u32(self.buf, 0x24)}
        self.rodata = {"off": u32(self.buf, 0x28), "size": u32(self.buf, 0x2C)}
        self.data = {"off": u32(self.buf, 0x30), "size": u32(self.buf, 0x34)}
        self.bss_size = u32(self.buf, 0x38)
        self.mod_offset = u32(self.buf, 0x04)
        if self.buf[self.mod_offset:self.mod_offset + 4] != b"MOD0":
            raise ValueError("MOD0 magic not at header mod offset")
        self.mods = [i32(self.buf, self.mod_offset + 4 + i * 4) for i in range(8)]
        self.dynamic_off = self.mod_offset + self.mods[0]
        self.bss_start = self.mod_offset + self.mods[1]
        self.bss_end = self.mod_offset + self.mods[2]
        self.tags = {}
        c = self.dynamic_off
        for _ in range(100000):
            tag, val = struct.unpack_from("<qQ", self.buf, c)
            c += 16
            if tag == 0:
                break
            self.tags[tag] = val
        self.symbols = []
        symtab = self.tags.get(6)
        strtab = self.tags.get(5)
        strsz = self.tags.get(10, 0)
        if symtab is not None and strtab is not None:
            i = 0
            p = symtab
            while p + 24 <= strtab + strsz:
                name_off, info, other, shndx, value, size = struct.unpack_from("<IBBHQQ", self.buf, p)
                if name_off < strsz:
                    e = self.buf.find(b"\0", strtab + name_off, strtab + strsz)
                    if e < 0:
                        e = strtab + strsz
                    name = self.buf[strtab + name_off:e].decode("utf-8", "replace")
                else:
                    name = "?"
                self.symbols.append({
                    "index": i, "name": name, "value": value, "size": size,
                    "shndx": shndx, "info": info,
                })
                i += 1
                p += 24
        self.relocs = []
        self._read_rela(self.tags.get(23), self.tags.get(2), "JMPREL")
        self._read_rela(self.tags.get(7), self.tags.get(8), "RELA")

    def _read_rela(self, ptr, size, source):
        if not ptr or not size:
            return
        for o in range(ptr, ptr + size, 24):
            offset, info, addend = struct.unpack_from("<QQq", self.buf, o)
            sym = info >> 32
            rtype = info & 0xffffffff
            self.relocs.append({
                "offset": offset, "sym": sym, "type": rtype,
                "addend": addend, "source": source,
            })

    def find_symbols(self, name):
        return [s for s in self.symbols if s["name"] == name]

    def symbol_name(self, idx):
        if 0 <= idx < len(self.symbols):
            return self.symbols[idx]["name"]
        return "?"

    def got_slots_for(self, name):
        out = []
        for r in self.relocs:
            if r["source"] != "JMPREL":
                continue
            if r["sym"] < len(self.symbols) and self.symbols[r["sym"]]["name"] == name:
                out.append(r["offset"])
        return out

```

Raw output (`decompress_output.txt`):

```text
{
  "input": "webkit_wkc_core3.nro.lz4",
  "input_size": 16411829,
  "input_sha256": "95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a",
  "container_prefix": "00501102",
  "declared_uncompressed_size": 34689024,
  "decoded_size": 34689024,
  "decoded_sha256": "40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3",
  "output": "webkit_wkc_core3.nro",
  "magic_at_0x10": "NRO0",
  "declared_nro_size": 34689024,
  "flags": "0x1",
  "mod_offset": "0x1aa5064",
  "text": {
    "offset": "0x0",
    "size": "0x1aa5000"
  },
  "rodata": {
    "offset": "0x1aa5000",
    "size": "0x499000"
  },
  "data": {
    "offset": "0x1f3e000",
    "size": "0x1d7000"
  },
  "bss_size": "0x2a000"
}
{
  "input": "oss_wkc_core3.nro.lz4",
  "input_size": 5154969,
  "input_sha256": "513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7",
  "container_prefix": "00c08300",
  "declared_uncompressed_size": 8634368,
  "decoded_size": 8634368,
  "decoded_sha256": "59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9",
  "output": "oss_wkc_core3.nro",
  "magic_at_0x10": "NRO0",
  "declared_nro_size": 8634368,
  "flags": "0x1",
  "mod_offset": "0x5d6064",
  "text": {
    "offset": "0x0",
    "size": "0x5d6000"
  },
  "rodata": {
    "offset": "0x5d6000",
    "size": "0x1cc000"
  },
  "data": {
    "offset": "0x7a2000",
    "size": "0x9a000"
  },
  "bss_size": "0xd1000"
}
{
  "input": "webkit_wkc_core0.nro.lz4",
  "input_size": 9661180,
  "input_sha256": "316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e39d4aeaf8",
  "container_prefix": "00702601",
  "declared_uncompressed_size": 19296256,
  "decoded_size": 19296256,
  "decoded_sha256": "75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80",
  "output": "webkit_wkc_core0.nro",
  "magic_at_0x10": "NRO0",
  "declared_nro_size": 19296256,
  "flags": "0x1",
  "mod_offset": "0xe3b064",
  "text": {
    "offset": "0x0",
    "size": "0xe3b000"
  },
  "rodata": {
    "offset": "0xe3b000",
    "size": "0x2ca000"
  },
  "data": {
    "offset": "0x1105000",
    "size": "0x162000"
  },
  "bss_size": "0x15000"
}
{
  "input": "oss_wkc_core0.nro.lz4",
  "input_size": 2680605,
  "input_sha256": "1074973da894b0ae7f780424fdcad102fef37accd32d6f690cfb86ab2db9775a",
  "container_prefix": "00304200",
  "declared_uncompressed_size": 4337664,
  "decoded_size": 4337664,
  "decoded_sha256": "3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b",
  "output": "oss_wkc_core0.nro",
  "magic_at_0x10": "NRO0",
  "declared_nro_size": 4337664,
  "flags": "0x1",
  "mod_offset": "0x343064",
  "text": {
    "offset": "0x0",
    "size": "0x343000"
  },
  "rodata": {
    "offset": "0x343000",
    "size": "0xc5000"
  },
  "data": {
    "offset": "0x408000",
    "size": "0x1b000"
  },
  "bss_size": "0x4000"
}

```

### Identity summary

| Decoded artifact | Input size | Input SHA-256 | Decoded size | Decoded SHA-256 | NRO header segments |
|---|---:|---|---:|---|---|
| `webkit_wkc_core3.nro` | 16,411,829 | `95b7ef5fd1b6a0dbc8adf5bfda28075cd2f16439aec89667f9e982d4cfcab79a` | 34,689,024 | `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3` | text `0x0`/`0x1aa5000`, rodata `0x1aa5000`/`0x499000`, data `0x1f3e000`/`0x1d7000`, bss `0x2a000`, mod0 `0x1aa5064` |
| `oss_wkc_core3.nro` | 5,154,969 | `513bae54c196fc33f61ba9abbd545a7247f1d0a9e17ee51cb149ffbea49a2fb7` | 8,634,368 | `59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9` | text `0x0`/`0x5d6000`, rodata `0x5d6000`/`0x1cc000`, data `0x7a2000`/`0x9a000`, bss `0xd1000`, mod0 `0x5d6064` |
| `webkit_wkc_core0.nro` | 9,661,180 | `316677eb8058a4b23c11e037d3b0f59979d6ffa919c7503c5c0699e3d4aeaf8` | 19,296,256 | `75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80` | text `0x0`/`0xe3b000`, rodata `0xe3b000`/`0x2ca000`, data `0x1105000`/`0x162000`, bss `0x15000`, mod0 `0xe3b064` |
| `oss_wkc_core0.nro` | 2,680,605 | `1074973da894b0ae7f780424fdcad102fef37accd32d6f690cfb86ab2db9775a` | 4,337,664 | `3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b` | text `0x0`/`0x343000`, rodata `0x343000`/`0xc5000`, data `0x408000`/`0x1b000`, bss `0x4000`, mod0 `0x343064` |

Address convention for all decoded NRO analysis in this report: NRO virtual address equals the byte offset in the decoded `.nro` file. Code segments start at file offset 0.

---

## Area 1 — Disassemble callback 0x19424d0 completely with Capstone

**Status: DONE. Candidate verdict: CONFIRMED.**

- Callback artifact: `webkit_wkc_core3.nro` (decoded size 34,689,024 bytes, SHA-256 `40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3`).
- Exact pasted range: `0x19424d0..0x1942934`, inclusive end byte `0x1942933`.
- Instruction count: 281. Single `ret` at `0x1942910` (the cold blocks at `0x1942914–0x1942930` are reached by branches and end by branching back, not by a second `ret`).

### Proven behavior

The callable function is `int verify_cb(int preverify_ok, X509_STORE_CTX *ctx)` with `w0 = preverify_ok` and `x1 = ctx`. At entry it saves `w19 = w0` (`0x1942518`) and `x20 = x1` (`0x1942510`).

It obtains a blocklist through a chain of global pointers:

- `0x194250c–0x1942528`: load qword at `0x20f6720` into `x24`; load `[x24]` into `x8`; load `[x8+0x170]` into `x25` (service object); load `[x25+0x50]` into `x8` (blocklist pointer). If that pointer is NULL, branch to `0x19425fc` and skip blocklist processing with `w23 = 0`.

With a blocklist present it uses the current certificate at `[ctx+0xb8]`:

- If the certificate pointer is NULL (`0x1942534`), or the total count at `[blocklist-0xc]` is zero (`0x194253c`), it skips blocklist processing.
- It reads an issuer string with `X509_get_issuer_name` and `X509_NAME_get_text_by_NID`, first NID 13 (CN), then falls back to NID 18 (OU). NID 13 is accepted when return length is `> 0`; NID 18 is accepted when return length is `>= 1`. If both fail, it skips blocklist processing.
- It gets the certificate serial with `X509_get_serialNumber` and derives an internal issuer object through helper `0x199cde8`.

Blocklist layout observed in the code:

- At `blocklist-0xc`: a total-count word (tested for zero at `0x1942538` and `0x19425b4`).
- At `blocklist-4`: an entry-count word used to compute the end pointer `blocklist + count*8` (`0x19425b8–0x19425c0`, `0x19425f4–0x194262c`).
- At `blocklist+0, +8, ...`: an array of 8-byte entry pointers. Null or `-1` pointer slots are skipped (`0x19425d0–0x19425e8`, `0x1942690–0x194269c`).
- Each entry has: `+0` issuer object pointer, `+8` serial data pointer, `+0x10` serial length (`w`). If the serial data pointer is NULL, the serial comparison is skipped and only the issuer check runs (`0x1942644`).

For each entry the callback checks serial first when present (`0x1942648–0x1942660`): it compares the length at `[X509_get_serialNumber()]` (`ldrsw x2,[x21]`), compares `entry+0x10`, then calls `memcmp(entry->serial_data, x21->data, length)`. Any mismatch skips the entry.

It then checks issuer (`0x1942664–0x1942680`): pointer equality between `entry+0` and the derived issuer object jumps to `0x19427a0`; otherwise, if both are non-NULL, helper `0x1997710` is called and its bit 0 selects the match path.

Match result `w23`:

- Direct pointer match with a NULL derived issuer object goes to cold block `0x194292c`, which sets `w23 = 1`.
- Otherwise helper `0x1997678` produces a result; bit 0 clear sets `w23 = 1` (`0x1942804`), bit 0 set sets `w23 = 2` (`0x19427e8`).
- No match sets `w23 = 0` (`0x19426a8`).
- `w23` is ORed into `[ctx+0x120]` at `0x19426d8` (`str w8,[ctx+0x120]` after `ldr`/`orr` at `0x19426d4–0x19426dc`).
- A `w23 = 1` result sets flags bit 0; the callback then forces error `0x1b` and returns 0 at `0x1942790–0x194279c`.

After blocklist processing, the callback performs general policy checks:

- If flags bit 0 is set: store `[ctx+0xb0] = 0x1b`, set `w19 = 0`, return 0 (`0x1942790–0x194279c`).
- If flags bit 1 is set (`0x19426e4` → `0x19426e8`), it records `[ctx+0xac]` into `[ctx+0x124]` if `[ctx+0x124]` is zero, then checks a subject string (NID 13) via helper `0x1997678`; bit 0 of that result ORs flag bit 2 (`0x4`) into `ctx+0x120` (`0x194282c–0x1942838`).
- At `0x194283c`: if `[ctx+0xac] == 0` and flags bit 1 is set, it takes the strict sub-path at `0x19428b4`. Otherwise it goes to `0x194284c`.
- At `0x194284c`, helper `0x19414b4(service, cert)` is called. If bit 0 is set, it ORs flag bit 3 (`0x8`) into `ctx+0x120` and copies `[ctx+0xac]` into `[ctx+0x128]` (`0x1942860–0x1942870`).
- It then computes `flags & 0xa`. If the result equals `8` (`flags` has bit 3 set and bit 1 clear), it takes the error-`0x17` path at `0x1942884`, sets `w19 = 0`, and returns 0.
- Otherwise at `0x1942898`: if incoming `preverify_ok` (`w19`) is nonzero, it returns 1 (`0x19428d4`).
- If incoming `preverify_ok` is zero and `[ctx+0xb0] == 3`, it sets `w19 = 1`, clears `[ctx+0xb0]`, and returns 1 (`0x19428a8–0x19428b0`). This is the only path where a zero incoming `preverify_ok` is converted to a positive return.
- If incoming `preverify_ok` is zero and error is not 3, it sets `w19 = 0` at `0x19428d0` and returns 0.
- Strict sub-path at `0x19428b4`: if flags bit 2 (`0x4`) is clear, it stores error `0x1b` and returns 0 (`0x19428b8–0x19428c4`). If bit 2 is set and bit 3 is clear, it goes to `0x194284c`; if both bits 2 and 3 are set, it goes to `0x1942884` and stores error `0x17` with `w19 = 0`.

### Helper-call roles

| Helper address | Symbol / role | Return handling |
|---|---|---|
| `0x1aa0bc0` | `X509_get_issuer_name` | Returns issuer name pointer used by NID lookup. |
| `0x1aa0bb0` | `X509_get_subject_name` | Returns subject name pointer used by NID lookup in the flags-bit-1 path. |
| `0x1aa0e00` | `X509_NAME_get_text_by_NID` | Writes text to the `x2` buffer; return length `>0` (NID 13) or `>=1` (NID 18) accepted. |
| `0x1aa0e10` | `X509_get_serialNumber` | Returns ASN1_INTEGER-like pointer; `+0` is length, `+8` is data pointer. |
| `0x1a9d650` | `memcmp` | Zero means serial bytes equal; nonzero skips entry. |
| `0x199cde8` | Internal derivation helper | Writes derived object pointer to `[sp+8]` / returns it; used for issuer and subject strings. |
| `0x1997710` | Internal issuer compare helper | Bit 0 set means issuer match. |
| `0x199275c` | Internal object builder | Writes result through `x8` pointer; used before `0x1997678`. |
| `0x1997678` | Internal string/check helper | Bit 0 influences `w23` (`1` vs `2`) and flag bit 2 (`0x4`). |
| `0x19918e8`, `0x1aa12e0` | Cleanup / peer heap free | Called when temporary refcount reaches 2; no callback return value. |
| `0x19414b4` | Internal cert/service policy helper | Bit 0 set ORs flag bit 3 (`0x8`) and records depth at `ctx+0x128`. |

### Branch table (every branch/call/return in the pasted range)

`BL` entries are calls to the helpers above and are listed in the verbatim block; the conditional and direct branches are explained here. The single `RET` is at `0x1942910`.

| Branch address(es) | Instruction / target | Plain meaning |
|---|---|---|
| `0x1942528` | `cbz x8, 0x19425fc` | Blocklist pointer NULL → skip blocklist, `w23=0`. |
| `0x1942534` | `cbz x21, 0x19426d4` | Current certificate NULL → skip blocklist. |
| `0x194253c` | `cbz w8, 0x19426d4` | Total blocklist count zero → skip blocklist. |
| `0x1942568` | `b.gt 0x1942590` | Issuer CN length `>0` → accept and proceed to serial. |
| `0x194258c` | `b.lt 0x19425fc` | Fallback OU length `<1` → no issuer string, skip blocklist. |
| `0x19425b0` | `cbz x8, 0x1942604` | Reloaded blocklist pointer NULL → set empty entry range. |
| `0x19425bc` | `cbz w10, 0x1942610` | Total-count word zero → no entries. |
| `0x19425c4` | `cbz w9, 0x1942624` | Entry-count word zero → no entries. |
| `0x19425dc` | `b.hi 0x19425f0` | Entry pointer plus 1 `> 1` (valid pointer) → exit null-pointer skip loop. |
| `0x19425e8` | `b.ne 0x19425d0` | Continue scanning pointer slots for a non-null/non-`-1` entry. |
| `0x19425f0` | `cbz x8, 0x194261c` | Blocklist pointer NULL → end pointer NULL. |
| `0x19425f8` | `b 0x194262c` | Continue to entry-range setup. |
| `0x1942600` | `b 0x19426d4` | Name extraction failed → skip blocklist with `w23=0`. |
| `0x194260c` | `b 0x1942614` | Empty blocklist pointer setup → finish range setup. |
| `0x1942618` | `cbnz x8, 0x19425f4` | Blocklist pointer non-NULL → load count and continue. |
| `0x1942620` | `b 0x1942630` | Enter entry scan loop. |
| `0x1942638` | `b.eq 0x19426a8` | Entry range exhausted → no match, `w23=0`. |
| `0x1942644` | `cbz x0, 0x1942664` | Entry serial data NULL → skip serial comparison, check issuer only. |
| `0x1942654` | `b.ne 0x1942684` | Serial lengths differ → skip entry. |
| `0x1942660` | `cbnz w0, 0x1942684` | Serial bytes differ → skip entry. |
| `0x194266c` | `b.eq 0x19427a0` | Issuer object pointers equal → match path. |
| `0x1942670` | `cbz x22, 0x1942684` | Derived issuer NULL → no match. |
| `0x1942674` | `cbz x0, 0x1942684` | Entry issuer NULL → no match. |
| `0x1942680` | `tbnz w0, #0, 0x19427a4` | Issuer compare helper bit 0 set → match path. |
| `0x194268c` | `b.eq 0x19426a0` | Pointer array end → final end check. |
| `0x194269c` | `b.ls 0x1942684` | Null/`-1` entry pointer → skip. |
| `0x19426a4` | `b.ne 0x194263c` | More entries → next entry. |
| `0x19426ac` | `cbz x22, 0x19426d4` | Derived issuer NULL → no object to decrement/free. |
| `0x19426b8` | `b.eq 0x19426c4` | Derived object refcount became 2 → free it. |
| `0x19426c0` | `b 0x19426d4` | After refcount decrement → proceed to flags. |
| `0x19426e0` | `tbnz w8, #0, 0x1942790` | Flags bit 0 set (blocklist hit `w23=1`) → force error `0x1b`, return 0. |
| `0x19426e4` | `tbz w8, #1, 0x194283c` | Flags bit 1 clear → skip flags-bit-1 subject path. |
| `0x19426ec` | `cbnz w8, 0x19426f8` | `[ctx+0x124]` already set → skip depth copy. |
| `0x1942704` | `cbz x8, 0x194283c` | Blocklist pointer NULL → main flags path. |
| `0x194270c` | `cbz x0, 0x194283c` | Certificate NULL → main flags path. |
| `0x1942714` | `cbz w8, 0x194283c` | Blocklist total count zero → main flags path. |
| `0x1942748` | `cbz x21, 0x194283c` | Derived subject object NULL → main flags path. |
| `0x1942778` | `cbz x23, 0x194281c` | No temporary subject object → cleanup path. |
| `0x1942784` | `b.eq 0x194280c` | Subject temporary refcount 2 → free path. |
| `0x194278c` | `b 0x194281c` | After subject refcount decrement → cleanup. |
| `0x19427a0` | `cbz x22, 0x194292c` | Match with NULL derived issuer → cold block sets `w23=1`. |
| `0x19427d0` | `cbz x21, 0x19427e4` | No temporary match object → choose `w23` from helper result. |
| `0x19427dc` | `b.eq 0x19427f0` | Match temporary refcount 2 → free. |
| `0x19427e4` | `tbz w23, #0, 0x1942804` | Helper bit 0 clear → `w23=1`. |
| `0x19427ec` | `b 0x19426b0` | `w23=2` set → decrement derived issuer. |
| `0x1942800` | `tbnz w23, #0, 0x19427e8` | Helper bit 0 set → `w23=2`. |
| `0x1942808` | `b 0x19426b0` | `w23=1` set → decrement derived issuer. |
| `0x1942824` | `b.eq 0x1942914` | Subject temporary refcount 2 → cold free block. |
| `0x194282c` | `tbz w22, #0, 0x194283c` | Subject helper bit 0 clear → do not set flag bit 2. |
| `0x1942840` | `cbnz w8, 0x194284c` | `[ctx+0xac]` nonzero → go to helper `0x19414b4` path. |
| `0x1942848` | `tbnz w8, #1, 0x19428b4` | Flags bit 1 set and depth zero → strict sub-path. |
| `0x1942860` | `tbz w0, #0, 0x1942874` | Helper `0x19414b4` bit 0 clear → do not set flag bit 3. |
| `0x1942880` | `b.ne 0x1942898` | `(flags & 0xa) != 8` → go to preverify/error-3 decision. |
| `0x1942884` | error `0x17` path | Sets `w19=0`, stores error `0x17`, returns 0 (`0x1942894` → `0x19428d4`). |
| `0x1942898` | `cbnz w19, 0x19428d4` | Incoming `preverify_ok != 0` → return 1. |
| `0x19428a4` | `b.ne 0x19428d0` | Incoming `preverify_ok=0` and error `!=3` → return 0. |
| `0x19428a8–0x19428b0` | set `w19=1`, clear error, `b 0x19428d4` | Incoming `preverify_ok=0` and error `==3` → return 1. |
| `0x19428b4` | `tbnz w8, #2, 0x19428c8` | Strict path: flags bit 2 clear → force error `0x1b`; set → check bit 3. |
| `0x19428c8` | `tbz w8, #3, 0x194284c` | Strict path: flags bit 3 clear → helper path; set → error `0x17` path. |
| `0x19428d0` | `mov w19, #0` then return | Default zero return for non-3 errors. |
| `0x1942910` | `ret` | Return `w0 = w19` from `0x19428d4`. |
| `0x1942924` | `tbnz w22, #0, 0x1942830` | Cold subject free block: helper bit 0 set → set flag bit 2. |
| `0x1942928` | `b 0x194283c` | Cold subject free block → main flags path. |
| `0x1942930` | `b 0x19426d4` | Cold match block (`w23=1`) → flags update. |

### Return values in plain words

| Return | Condition | Address evidence |
|---|---|---|
| `1` | Incoming `preverify_ok != 0` and no forced-error path (`flags` bit 0 clear, `(flags&0xa) != 8`, and strict bit-2/bit-3 constraints satisfied). | `0x1942898` → `0x19428d4` → `0x1942910` |
| `1` | Incoming `preverify_ok == 0`, error field `[ctx+0xb0] == 3`, and no forced-error path. The function sets `w19=1` and clears `[ctx+0xb0]`. | `0x19428a8–0x19428b0` |
| `0` | Flags bit 0 set (blocklist match with `w23=1`); error `0x1b` stored. | `0x1942790–0x194279c` |
| `0` | `(flags & 0xa) == 8`; error `0x17` stored and depth copied to `ctx+0xac`. | `0x1942884–0x1942894` |
| `0` | Strict path (`[ctx+0xac]==0`, flags bit 1 set) with flags bit 2 clear; error `0x1b`. | `0x19428b8–0x19428c4` |
| `0` | Incoming `preverify_ok == 0` and error `!= 3`. | `0x19428a4` → `0x19428d0` |
| `0` | Various object/name extraction failures that skip blocklist and fall through to the incoming `preverify_ok`/error check. | Paths to `0x19425fc`/`0x19426d4` |

### Script text (`area1_disasm.py`)

```python
"""Area 1: full Capstone disassembly of webkit_wkc callback 0x19424d0."""
import sys
from pathlib import Path
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from nro_common import Nro, u32

W = Path(__file__).resolve().parent
WEBKIT = W / "webkit_wkc_core3.nro"
START = 0x19424D0
END = 0x1942934


def plt_map(nro):
    got = {}
    for r in nro.relocs:
        if r["source"] != "JMPREL" or r["type"] != 1026:
            continue
        s = nro.symbols[r["sym"]] if r["sym"] < len(nro.symbols) else None
        if s and s["shndx"] == 0:
            got[r["offset"]] = s["name"]
    out = {}
    text = nro.buf[:nro.text["size"]]
    for pc in range(0, len(text) - 8, 4):
        w1 = u32(text, pc)
        if (w1 & 0x9F00001F) != 0x90000010:
            continue
        immlo = (w1 >> 29) & 3
        immhi = (w1 >> 5) & 0x7FFFF
        imm = (immhi << 2) | immlo
        if imm & 0x100000:
            imm -= 0x200000
        page = (pc & ~0xFFF) + (imm << 12)
        w2 = u32(text, pc + 4)
        if (w2 & 0xFFC0001F) != 0xF9400011:
            continue
        target = page + (((w2 >> 10) & 0xFFF) << 3)
        if target in got:
            out[pc] = got[target]
    return out


def main():
    nro = Nro(WEBKIT)
    stubs = plt_map(nro)
    md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
    md.detail = True
    code = nro.buf[START:END]
    lines = []
    branches = []
    returns = []
    annotations = {}
    for ins in md.disasm(code, START):
        word = u32(nro.buf, ins.address)
        ann = ""
        if ins.mnemonic == "bl":
            try:
                target = int(ins.op_str.lstrip('#'), 0)
            except ValueError:
                target = None
            if target in stubs:
                ann = f" ; -> {stubs[target]}"
                annotations[ins.address] = stubs[target]
        elif ins.mnemonic == "b":
            try:
                target = int(ins.op_str.lstrip('#'), 0)
            except ValueError:
                target = None
            if target in stubs:
                ann = f" ; -> {stubs[target]} (tail call)"
        line = f"0x{ins.address:07x}  {word:08x}  {ins.mnemonic:<8} {ins.op_str}{ann}"
        lines.append(line)
        if ins.mnemonic in ("b", "bl", "cbz", "cbnz", "tbz", "tbnz", "blr", "br"):
            branches.append(line)
        if ins.mnemonic.startswith("b."):
            branches.append(line)
        if ins.mnemonic in ("ret", "retaa", "retab"):
            returns.append(line)
    out = []
    out.append(f"artifact: {WEBKIT.name}")
    out.append(f"artifact size: {nro.size} bytes  sha256: {nro.sha256}")
    out.append(f"range: 0x{START:x}..0x{END:x} (inclusive end byte 0x{END-1:x})")
    out.append(f"instruction count: {len(lines)}")
    out.append("")
    out.append("--- VERBATIM CAPSTONE DISASSEMBLY ---")
    out.extend(lines)
    out.append("")
    out.append("--- BRANCH / CALL / RETURN INSTRUCTIONS ---")
    out.extend(branches)
    out.append("")
    out.append("--- RETURNS ---")
    out.extend(returns)
    text = "\n".join(out) + "\n"
    (W / "area1_callback_disasm.txt").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()

```

Exact command:

```bash
./.venv/Scripts/python.exe area1_disasm.py > area1_callback_disasm.txt
```

Raw output (`area1_callback_disasm.txt`), including the verbatim Capstone block:

```text
artifact: webkit_wkc_core3.nro
artifact size: 34689024 bytes  sha256: 40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3
range: 0x19424d0..0x1942934 (inclusive end byte 0x1942933)
instruction count: 281

--- VERBATIM CAPSTONE DISASSEMBLY ---
0x19424d0  d3409fd1  ubfx     x17, x30, #0, #0x28
0x19424d4  910003f0  mov      x16, sp
0x19424d8  9b127e31  mul      x17, x17, x18
0x19424dc  9ad14e11  crc32x   w17, w16, x17
0x19424e0  9b127e31  mul      x17, x17, x18
0x19424e4  9ad14ff1  crc32x   w17, wzr, x17
0x19424e8  ca11a3de  eor      x30, x30, x17, lsl #40
0x19424ec  d101c3ff  sub      sp, sp, #0x70
0x19424f0  a9017bfd  stp      x29, x30, [sp, #0x10]
0x19424f4  f90013fb  str      x27, [sp, #0x20]
0x19424f8  a90367fa  stp      x26, x25, [sp, #0x30]
0x19424fc  a9045ff8  stp      x24, x23, [sp, #0x40]
0x1942500  a90557f6  stp      x22, x21, [sp, #0x50]
0x1942504  a9064ff4  stp      x20, x19, [sp, #0x60]
0x1942508  910043fd  add      x29, sp, #0x10
0x194250c  90003db8  adrp     x24, #0x20f6000
0x1942510  aa0103f4  mov      x20, x1
0x1942514  f9439318  ldr      x24, [x24, #0x720]
0x1942518  2a0003f3  mov      w19, w0
0x194251c  f9400308  ldr      x8, [x24]
0x1942520  f940b919  ldr      x25, [x8, #0x170]
0x1942524  f9402b28  ldr      x8, [x25, #0x50]
0x1942528  b40006a8  cbz      x8, #0x19425fc
0x194252c  f9405e95  ldr      x21, [x20, #0xb8]
0x1942530  2a1f03f7  mov      w23, wzr
0x1942534  b4000d15  cbz      x21, #0x19426d4
0x1942538  b85f4108  ldur     w8, [x8, #-0xc]
0x194253c  34000cc8  cbz      w8, #0x19426d4
0x1942540  b0003fb6  adrp     x22, #0x2137000
0x1942544  913562d6  add      x22, x22, #0xd58
0x1942548  390002df  strb     wzr, [x22]
0x194254c  aa1503e0  mov      x0, x21
0x1942550  9405799c  bl       #0x1aa0bc0 ; -> X509_get_issuer_name
0x1942554  528001a1  mov      w1, #0xd
0x1942558  aa1603e2  mov      x2, x22
0x194255c  52808003  mov      w3, #0x400
0x1942560  94057a28  bl       #0x1aa0e00 ; -> X509_NAME_get_text_by_NID
0x1942564  7100001f  cmp      w0, #0
0x1942568  5400014c  b.gt     #0x1942590
0x194256c  aa1503e0  mov      x0, x21
0x1942570  94057994  bl       #0x1aa0bc0 ; -> X509_get_issuer_name
0x1942574  b0003fa2  adrp     x2, #0x2137000
0x1942578  91356042  add      x2, x2, #0xd58
0x194257c  52800241  mov      w1, #0x12
0x1942580  52808003  mov      w3, #0x400
0x1942584  94057a1f  bl       #0x1aa0e00 ; -> X509_NAME_get_text_by_NID
0x1942588  7100041f  cmp      w0, #1
0x194258c  5400038b  b.lt     #0x19425fc
0x1942590  aa1503e0  mov      x0, x21
0x1942594  94057a1f  bl       #0x1aa0e10 ; -> X509_get_serialNumber
0x1942598  aa0003f5  mov      x21, x0
0x194259c  b0003fa1  adrp     x1, #0x2137000
0x19425a0  91356021  add      x1, x1, #0xd58
0x19425a4  910023e0  add      x0, sp, #8
0x19425a8  94016a10  bl       #0x199cde8
0x19425ac  f9402b28  ldr      x8, [x25, #0x50]
0x19425b0  b40002a8  cbz      x8, #0x1942604
0x19425b4  b85f410a  ldur     w10, [x8, #-0xc]
0x19425b8  b85fc109  ldur     w9, [x8, #-4]
0x19425bc  340002aa  cbz      w10, #0x1942610
0x19425c0  8b090d17  add      x23, x8, x9, lsl #3
0x19425c4  34000309  cbz      w9, #0x1942624
0x19425c8  d37df129  lsl      x9, x9, #3
0x19425cc  aa0803f9  mov      x25, x8
0x19425d0  f940032a  ldr      x10, [x25]
0x19425d4  9100054a  add      x10, x10, #1
0x19425d8  f100055f  cmp      x10, #1
0x19425dc  540000a8  b.hi     #0x19425f0
0x19425e0  91002339  add      x25, x25, #8
0x19425e4  f1002129  subs     x9, x9, #8
0x19425e8  54ffff41  b.ne     #0x19425d0
0x19425ec  aa1703f9  mov      x25, x23
0x19425f0  b4000168  cbz      x8, #0x194261c
0x19425f4  b85fc109  ldur     w9, [x8, #-4]
0x19425f8  1400000d  b        #0x194262c
0x19425fc  2a1f03f7  mov      w23, wzr
0x1942600  14000035  b        #0x19426d4
0x1942604  aa1f03f9  mov      x25, xzr
0x1942608  aa1f03e9  mov      x9, xzr
0x194260c  14000002  b        #0x1942614
0x1942610  8b090d19  add      x25, x8, x9, lsl #3
0x1942614  8b090d17  add      x23, x8, x9, lsl #3
0x1942618  b5fffee8  cbnz     x8, #0x19425f4
0x194261c  aa1f03fa  mov      x26, xzr
0x1942620  14000004  b        #0x1942630
0x1942624  aa1f03e9  mov      x9, xzr
0x1942628  aa0803f9  mov      x25, x8
0x194262c  8b090d1a  add      x26, x8, x9, lsl #3
0x1942630  f94007f6  ldr      x22, [sp, #8]
0x1942634  eb19035f  cmp      x26, x25
0x1942638  54000380  b.eq     #0x19426a8
0x194263c  f940033b  ldr      x27, [x25]
0x1942640  f9400760  ldr      x0, [x27, #8]
0x1942644  b4000100  cbz      x0, #0x1942664
0x1942648  b98002a2  ldrsw    x2, [x21]
0x194264c  b9401368  ldr      w8, [x27, #0x10]
0x1942650  6b08005f  cmp      w2, w8
0x1942654  54000181  b.ne     #0x1942684
0x1942658  f94006a1  ldr      x1, [x21, #8]
0x194265c  94056bfd  bl       #0x1a9d650 ; -> memcmp
0x1942660  35000120  cbnz     w0, #0x1942684
0x1942664  f9400360  ldr      x0, [x27]
0x1942668  eb16001f  cmp      x0, x22
0x194266c  540009a0  b.eq     #0x19427a0
0x1942670  b40000b6  cbz      x22, #0x1942684
0x1942674  b4000080  cbz      x0, #0x1942684
0x1942678  aa1603e1  mov      x1, x22
0x194267c  94015425  bl       #0x1997710
0x1942680  37000920  tbnz     w0, #0, #0x19427a4
0x1942684  91002339  add      x25, x25, #8
0x1942688  eb17033f  cmp      x25, x23
0x194268c  540000a0  b.eq     #0x19426a0
0x1942690  f9400328  ldr      x8, [x25]
0x1942694  91000508  add      x8, x8, #1
0x1942698  f100051f  cmp      x8, #1
0x194269c  54ffff49  b.ls     #0x1942684
0x19426a0  eb1a033f  cmp      x25, x26
0x19426a4  54fffcc1  b.ne     #0x194263c
0x19426a8  2a1f03f7  mov      w23, wzr
0x19426ac  b4000156  cbz      x22, #0x19426d4
0x19426b0  b94002c8  ldr      w8, [x22]
0x19426b4  71000908  subs     w8, w8, #2
0x19426b8  54000060  b.eq     #0x19426c4
0x19426bc  b90002c8  str      w8, [x22]
0x19426c0  14000005  b        #0x19426d4
0x19426c4  aa1603e0  mov      x0, x22
0x19426c8  94013c88  bl       #0x19918e8
0x19426cc  aa1603e0  mov      x0, x22
0x19426d0  94057b04  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x19426d4  b9412288  ldr      w8, [x20, #0x120]
0x19426d8  2a170108  orr      w8, w8, w23
0x19426dc  b9012288  str      w8, [x20, #0x120]
0x19426e0  37000588  tbnz     w8, #0, #0x1942790
0x19426e4  36080ac8  tbz      w8, #1, #0x194283c
0x19426e8  b9412688  ldr      w8, [x20, #0x124]
0x19426ec  35000068  cbnz     w8, #0x19426f8
0x19426f0  b940ae88  ldr      w8, [x20, #0xac]
0x19426f4  b9012688  str      w8, [x20, #0x124]
0x19426f8  f9400308  ldr      x8, [x24]
0x19426fc  f940b908  ldr      x8, [x8, #0x170]
0x1942700  f9402908  ldr      x8, [x8, #0x50]
0x1942704  b40009c8  cbz      x8, #0x194283c
0x1942708  f9405e80  ldr      x0, [x20, #0xb8]
0x194270c  b4000980  cbz      x0, #0x194283c
0x1942710  b85f4108  ldur     w8, [x8, #-0xc]
0x1942714  34000948  cbz      w8, #0x194283c
0x1942718  b0003fb5  adrp     x21, #0x2137000
0x194271c  913562b5  add      x21, x21, #0xd58
0x1942720  390002bf  strb     wzr, [x21]
0x1942724  94057923  bl       #0x1aa0bb0 ; -> X509_get_subject_name
0x1942728  528001a1  mov      w1, #0xd
0x194272c  aa1503e2  mov      x2, x21
0x1942730  52808003  mov      w3, #0x400
0x1942734  940579b3  bl       #0x1aa0e00 ; -> X509_NAME_get_text_by_NID
0x1942738  910023e0  add      x0, sp, #8
0x194273c  aa1503e1  mov      x1, x21
0x1942740  940169aa  bl       #0x199cde8
0x1942744  f94007f5  ldr      x21, [sp, #8]
0x1942748  b40007b5  cbz      x21, #0x194283c
0x194274c  910063a8  add      x8, x29, #0x18
0x1942750  aa1503e0  mov      x0, x21
0x1942754  2a1f03e1  mov      w1, wzr
0x1942758  52800122  mov      w2, #9
0x194275c  94014000  bl       #0x199275c
0x1942760  f9400fb7  ldr      x23, [x29, #0x18]
0x1942764  90001461  adrp     x1, #0x1bce000
0x1942768  91275821  add      x1, x1, #0x9d6
0x194276c  aa1703e0  mov      x0, x23
0x1942770  940153c2  bl       #0x1997678
0x1942774  2a0003f6  mov      w22, w0
0x1942778  b4000537  cbz      x23, #0x194281c
0x194277c  b94002e8  ldr      w8, [x23]
0x1942780  71000908  subs     w8, w8, #2
0x1942784  54000440  b.eq     #0x194280c
0x1942788  b90002e8  str      w8, [x23]
0x194278c  14000024  b        #0x194281c
0x1942790  52800368  mov      w8, #0x1b
0x1942794  2a1f03f3  mov      w19, wzr
0x1942798  b900b288  str      w8, [x20, #0xb0]
0x194279c  1400004e  b        #0x19428d4
0x19427a0  b4000c76  cbz      x22, #0x194292c
0x19427a4  910063a8  add      x8, x29, #0x18
0x19427a8  aa1603e0  mov      x0, x22
0x19427ac  2a1f03e1  mov      w1, wzr
0x19427b0  52800102  mov      w2, #8
0x19427b4  94013fea  bl       #0x199275c
0x19427b8  f9400fb5  ldr      x21, [x29, #0x18]
0x19427bc  f0001161  adrp     x1, #0x1b71000
0x19427c0  911a9421  add      x1, x1, #0x6a5
0x19427c4  aa1503e0  mov      x0, x21
0x19427c8  940153ac  bl       #0x1997678
0x19427cc  2a0003f7  mov      w23, w0
0x19427d0  b40000b5  cbz      x21, #0x19427e4
0x19427d4  b94002a8  ldr      w8, [x21]
0x19427d8  71000908  subs     w8, w8, #2
0x19427dc  540000a0  b.eq     #0x19427f0
0x19427e0  b90002a8  str      w8, [x21]
0x19427e4  36000117  tbz      w23, #0, #0x1942804
0x19427e8  52800057  mov      w23, #2
0x19427ec  17ffffb1  b        #0x19426b0
0x19427f0  aa1503e0  mov      x0, x21
0x19427f4  94013c3d  bl       #0x19918e8
0x19427f8  aa1503e0  mov      x0, x21
0x19427fc  94057ab9  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x1942800  3707ff57  tbnz     w23, #0, #0x19427e8
0x1942804  52800037  mov      w23, #1
0x1942808  17ffffaa  b        #0x19426b0
0x194280c  aa1703e0  mov      x0, x23
0x1942810  94013c36  bl       #0x19918e8
0x1942814  aa1703e0  mov      x0, x23
0x1942818  94057ab2  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x194281c  b94002a8  ldr      w8, [x21]
0x1942820  71000908  subs     w8, w8, #2
0x1942824  54000780  b.eq     #0x1942914
0x1942828  b90002a8  str      w8, [x21]
0x194282c  36000096  tbz      w22, #0, #0x194283c
0x1942830  b9412288  ldr      w8, [x20, #0x120]
0x1942834  321e0108  orr      w8, w8, #4
0x1942838  b9012288  str      w8, [x20, #0x120]
0x194283c  b940ae88  ldr      w8, [x20, #0xac]
0x1942840  35000068  cbnz     w8, #0x194284c
0x1942844  b9412288  ldr      w8, [x20, #0x120]
0x1942848  37080368  tbnz     w8, #1, #0x19428b4
0x194284c  f9400308  ldr      x8, [x24]
0x1942850  f9405e81  ldr      x1, [x20, #0xb8]
0x1942854  f940b900  ldr      x0, [x8, #0x170]
0x1942858  97fffb17  bl       #0x19414b4
0x194285c  b9412288  ldr      w8, [x20, #0x120]
0x1942860  360000a0  tbz      w0, #0, #0x1942874
0x1942864  b940ae89  ldr      w9, [x20, #0xac]
0x1942868  321d0108  orr      w8, w8, #8
0x194286c  b9012288  str      w8, [x20, #0x120]
0x1942870  b9012a89  str      w9, [x20, #0x128]
0x1942874  52800149  mov      w9, #0xa
0x1942878  0a090108  and      w8, w8, w9
0x194287c  7100211f  cmp      w8, #8
0x1942880  540000c1  b.ne     #0x1942898
0x1942884  b9412a88  ldr      w8, [x20, #0x128]
0x1942888  2a1f03f3  mov      w19, wzr
0x194288c  528002e9  mov      w9, #0x17
0x1942890  2915a688  stp      w8, w9, [x20, #0xac]
0x1942894  14000010  b        #0x19428d4
0x1942898  350001f3  cbnz     w19, #0x19428d4
0x194289c  b940b288  ldr      w8, [x20, #0xb0]
0x19428a0  71000d1f  cmp      w8, #3
0x19428a4  54000161  b.ne     #0x19428d0
0x19428a8  52800033  mov      w19, #1
0x19428ac  b900b29f  str      wzr, [x20, #0xb0]
0x19428b0  14000009  b        #0x19428d4
0x19428b4  371000a8  tbnz     w8, #2, #0x19428c8
0x19428b8  b9412688  ldr      w8, [x20, #0x124]
0x19428bc  2a1f03f3  mov      w19, wzr
0x19428c0  52800369  mov      w9, #0x1b
0x19428c4  17fffff3  b        #0x1942890
0x19428c8  361ffc28  tbz      w8, #3, #0x194284c
0x19428cc  17ffffee  b        #0x1942884
0x19428d0  2a1f03f3  mov      w19, wzr
0x19428d4  2a1303e0  mov      w0, w19
0x19428d8  a9464ff4  ldp      x20, x19, [sp, #0x60]
0x19428dc  a94557f6  ldp      x22, x21, [sp, #0x50]
0x19428e0  f94013fb  ldr      x27, [sp, #0x20]
0x19428e4  a9445ff8  ldp      x24, x23, [sp, #0x40]
0x19428e8  a94367fa  ldp      x26, x25, [sp, #0x30]
0x19428ec  a9417bfd  ldp      x29, x30, [sp, #0x10]
0x19428f0  9101c3ff  add      sp, sp, #0x70
0x19428f4  d3409fd1  ubfx     x17, x30, #0, #0x28
0x19428f8  910003f0  mov      x16, sp
0x19428fc  9b127e31  mul      x17, x17, x18
0x1942900  9ad14e11  crc32x   w17, w16, x17
0x1942904  9b127e31  mul      x17, x17, x18
0x1942908  9ad14ff1  crc32x   w17, wzr, x17
0x194290c  ca11a3de  eor      x30, x30, x17, lsl #40
0x1942910  d65f03c0  ret      
0x1942914  aa1503e0  mov      x0, x21
0x1942918  94013bf4  bl       #0x19918e8
0x194291c  aa1503e0  mov      x0, x21
0x1942920  94057a70  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x1942924  3707f876  tbnz     w22, #0, #0x1942830
0x1942928  17ffffc5  b        #0x194283c
0x194292c  52800037  mov      w23, #1
0x1942930  17ffff69  b        #0x19426d4

--- BRANCH / CALL / RETURN INSTRUCTIONS ---
0x1942528  b40006a8  cbz      x8, #0x19425fc
0x1942534  b4000d15  cbz      x21, #0x19426d4
0x194253c  34000cc8  cbz      w8, #0x19426d4
0x1942550  9405799c  bl       #0x1aa0bc0 ; -> X509_get_issuer_name
0x1942560  94057a28  bl       #0x1aa0e00 ; -> X509_NAME_get_text_by_NID
0x1942568  5400014c  b.gt     #0x1942590
0x1942570  94057994  bl       #0x1aa0bc0 ; -> X509_get_issuer_name
0x1942584  94057a1f  bl       #0x1aa0e00 ; -> X509_NAME_get_text_by_NID
0x194258c  5400038b  b.lt     #0x19425fc
0x1942594  94057a1f  bl       #0x1aa0e10 ; -> X509_get_serialNumber
0x19425a8  94016a10  bl       #0x199cde8
0x19425b0  b40002a8  cbz      x8, #0x1942604
0x19425bc  340002aa  cbz      w10, #0x1942610
0x19425c4  34000309  cbz      w9, #0x1942624
0x19425dc  540000a8  b.hi     #0x19425f0
0x19425e8  54ffff41  b.ne     #0x19425d0
0x19425f0  b4000168  cbz      x8, #0x194261c
0x19425f8  1400000d  b        #0x194262c
0x1942600  14000035  b        #0x19426d4
0x194260c  14000002  b        #0x1942614
0x1942618  b5fffee8  cbnz     x8, #0x19425f4
0x1942620  14000004  b        #0x1942630
0x1942638  54000380  b.eq     #0x19426a8
0x1942644  b4000100  cbz      x0, #0x1942664
0x1942654  54000181  b.ne     #0x1942684
0x194265c  94056bfd  bl       #0x1a9d650 ; -> memcmp
0x1942660  35000120  cbnz     w0, #0x1942684
0x194266c  540009a0  b.eq     #0x19427a0
0x1942670  b40000b6  cbz      x22, #0x1942684
0x1942674  b4000080  cbz      x0, #0x1942684
0x194267c  94015425  bl       #0x1997710
0x1942680  37000920  tbnz     w0, #0, #0x19427a4
0x194268c  540000a0  b.eq     #0x19426a0
0x194269c  54ffff49  b.ls     #0x1942684
0x19426a4  54fffcc1  b.ne     #0x194263c
0x19426ac  b4000156  cbz      x22, #0x19426d4
0x19426b8  54000060  b.eq     #0x19426c4
0x19426c0  14000005  b        #0x19426d4
0x19426c8  94013c88  bl       #0x19918e8
0x19426d0  94057b04  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x19426e0  37000588  tbnz     w8, #0, #0x1942790
0x19426e4  36080ac8  tbz      w8, #1, #0x194283c
0x19426ec  35000068  cbnz     w8, #0x19426f8
0x1942704  b40009c8  cbz      x8, #0x194283c
0x194270c  b4000980  cbz      x0, #0x194283c
0x1942714  34000948  cbz      w8, #0x194283c
0x1942724  94057923  bl       #0x1aa0bb0 ; -> X509_get_subject_name
0x1942734  940579b3  bl       #0x1aa0e00 ; -> X509_NAME_get_text_by_NID
0x1942740  940169aa  bl       #0x199cde8
0x1942748  b40007b5  cbz      x21, #0x194283c
0x194275c  94014000  bl       #0x199275c
0x1942770  940153c2  bl       #0x1997678
0x1942778  b4000537  cbz      x23, #0x194281c
0x1942784  54000440  b.eq     #0x194280c
0x194278c  14000024  b        #0x194281c
0x194279c  1400004e  b        #0x19428d4
0x19427a0  b4000c76  cbz      x22, #0x194292c
0x19427b4  94013fea  bl       #0x199275c
0x19427c8  940153ac  bl       #0x1997678
0x19427d0  b40000b5  cbz      x21, #0x19427e4
0x19427dc  540000a0  b.eq     #0x19427f0
0x19427e4  36000117  tbz      w23, #0, #0x1942804
0x19427ec  17ffffb1  b        #0x19426b0
0x19427f4  94013c3d  bl       #0x19918e8
0x19427fc  94057ab9  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x1942800  3707ff57  tbnz     w23, #0, #0x19427e8
0x1942808  17ffffaa  b        #0x19426b0
0x1942810  94013c36  bl       #0x19918e8
0x1942818  94057ab2  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x1942824  54000780  b.eq     #0x1942914
0x194282c  36000096  tbz      w22, #0, #0x194283c
0x1942840  35000068  cbnz     w8, #0x194284c
0x1942848  37080368  tbnz     w8, #1, #0x19428b4
0x1942858  97fffb17  bl       #0x19414b4
0x1942860  360000a0  tbz      w0, #0, #0x1942874
0x1942880  540000c1  b.ne     #0x1942898
0x1942894  14000010  b        #0x19428d4
0x1942898  350001f3  cbnz     w19, #0x19428d4
0x19428a4  54000161  b.ne     #0x19428d0
0x19428b0  14000009  b        #0x19428d4
0x19428b4  371000a8  tbnz     w8, #2, #0x19428c8
0x19428c4  17fffff3  b        #0x1942890
0x19428c8  361ffc28  tbz      w8, #3, #0x194284c
0x19428cc  17ffffee  b        #0x1942884
0x1942918  94013bf4  bl       #0x19918e8
0x1942920  94057a70  bl       #0x1aa12e0 ; -> wkcHeapFreePeer
0x1942924  3707f876  tbnz     w22, #0, #0x1942830
0x1942928  17ffffc5  b        #0x194283c
0x1942930  17ffff69  b        #0x19426d4

--- RETURNS ---
0x1942910  d65f03c0  ret      


```

---

## Area 2 — Every SSL_CTX_set_verify call site in webkit_wkc and oss_wkc

**Status: DONE. Candidate verdict: CONFIRMED** for the stated call-site result: one webkit core3 call site that preserves the mode and passes callback `0x19424d0`; zero oss core3 call sites; no symbol in the core0 variants.

| Artifact | Symbol result | Call sites | Mode argument | Callback argument |
|---|---|---:|---|---|
| `webkit_wkc_core3.nro` | undefined/imported symbol at index 922 (`shndx=0`), JMPREL GOT `0x20f8d78`, PLT stub `0x1aa0eb0` | 1 (`0x193e598`) | `w1 = w0` from `SSL_CTX_get_verify_mode` at `0x193e584`; mode is the current mode, not a constant | `x2 = 0x19424d0` from `adrp/add` at `0x193e58c–0x193e590` |
| `oss_wkc_core3.nro` | defined symbol at `0x3c3154`, size `0xc`, `shndx=2` | 0 direct `BL`/`B` sites | No caller in this artifact; the function itself stores `w1` to `[x0+0x180]` at `0x3c3154` and `x2` to `[x0+0x1b0]` | No callback argument at a caller; the store at `0x3c3158` saves the callback parameter |
| `webkit_wkc_core0.nro` | no `SSL_CTX_set_verify` symbol | Not resolvable; no symbol | Not applicable | Not applicable |
| `oss_wkc_core0.nro` | no `SSL_CTX_set_verify` symbol | Not resolvable; no symbol | Not applicable | Not applicable |

The direct webkit call-site context confirms the earlier report and also proves the mode is not overwritten with a constant:

- `0x193e580 mov x0,x20`
- `0x193e584 bl 0x1aa0ec0 ; SSL_CTX_get_verify_mode`
- `0x193e588 mov w1,w0`
- `0x193e58c adrp x2,0x1942000`
- `0x193e590 add x2,x2,#0x4d0`
- `0x193e594 mov x0,x20`
- `0x193e598 bl 0x1aa0eb0 ; SSL_CTX_set_verify`

### Script text (`area2_set_verify.py`)

```python
"""Area 2: find every SSL_CTX_set_verify call/tail-call site in 23.6.0 webkit/oss_wkc."""
import sys
from pathlib import Path
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from nro_common import Nro, u32

W = Path(__file__).resolve().parent
MODS = [
    ("webkit_wkc_core3.nro", "core_3"),
    ("oss_wkc_core3.nro", "core_3"),
    ("webkit_wkc_core0.nro", "core_0"),
    ("oss_wkc_core0.nro", "core_0"),
]
TARGET_SYMBOL = "SSL_CTX_set_verify"


def decode_adrp(word, pc):
    if (word & 0x9F000000) != 0x90000000:
        return None
    rd = word & 0x1F
    immlo = (word >> 29) & 3
    immhi = (word >> 5) & 0x7FFFF
    imm = (immhi << 2) | immlo
    if imm & 0x100000:
        imm -= 0x200000
    return rd, (pc & ~0xFFF) + (imm << 12)


def find_plt(nro, got_slots):
    out = {}
    text = nro.buf[:nro.text["size"]]
    for pc in range(0, len(text) - 8, 4):
        w1 = u32(text, pc)
        d = decode_adrp(w1, pc)
        if not d or d[0] != 16:
            continue
        w2 = u32(text, pc + 4)
        if (w2 & 0xFFC0001F) != 0xF9400011 or ((w2 >> 5) & 0x1F) != 16:
            continue
        target = d[1] + (((w2 >> 10) & 0xFFF) << 3)
        if target in got_slots:
            out[pc] = (got_slots[target], target)
    return out


def find_branch_sites(nro, target):
    """Find direct BL and B instructions targeting an address."""
    text = nro.buf[:nro.text["size"]]
    out = []
    for pc in range(0, len(text) - 4, 4):
        w = u32(text, pc)
        op = w & 0xFC000000
        if op not in (0x94000000, 0x14000000):
            continue
        imm = w & 0x03FFFFFF
        if imm & 0x02000000:
            imm -= 0x04000000
        if (pc + imm * 4) & 0xFFFFFFFF == target:
            out.append((pc, "bl" if op == 0x94000000 else "b"))
    return out


def main():
    md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
    out = []
    for fn, variant in MODS:
        nro = Nro(W / fn)
        out.append("=" * 78)
        out.append(f"artifact: {fn} variant={variant} size={nro.size} sha256={nro.sha256}")
        syms = nro.find_symbols(TARGET_SYMBOL)
        out.append(f"symbol {TARGET_SYMBOL}: {len(syms)} entry/entries")
        for s in syms:
            out.append(f"  idx={s['index']} shndx={s['shndx']} value=0x{s['value']:x} size=0x{s['size']:x}")
        if not syms:
            out.append("RESULT: no symbol; no call sites can be resolved in this artifact")
            continue
        defined = [s for s in syms if s["shndx"] != 0]
        imported = [s for s in syms if s["shndx"] == 0]
        target_addresses = set()
        stub_map = {}
        all_stubs = {}
        if imported:
            got_slots = {x: TARGET_SYMBOL for x in nro.got_slots_for(TARGET_SYMBOL)}
            out.append(f"JMPREL GOT slots: {[hex(x) for x in sorted(got_slots)]}")
            stub_map = find_plt(nro, got_slots)
            for stub, (name, got) in sorted(stub_map.items()):
                out.append(f"PLT stub: 0x{stub:x} -> GOT 0x{got:x} ({name})")
                target_addresses.add(stub)
            all_got = {}
            for r in nro.relocs:
                if r["source"] != "JMPREL" or r["type"] != 1026:
                    continue
                s = nro.symbols[r["sym"]] if r["sym"] < len(nro.symbols) else None
                if s and s["shndx"] == 0:
                    all_got[r["offset"]] = s["name"]
            all_stubs = find_plt(nro, all_got)
        for s in defined:
            target_addresses.add(s["value"])
        sites = []
        for t in sorted(target_addresses):
            for pc, kind in find_branch_sites(nro, t):
                sites.append((pc, kind, t))
        sites.sort()
        out.append(f"direct BL/B call sites: {len(sites)}")
        for pc, kind, t in sites:
            out.append("")
            out.append(f"CALL SITE 0x{pc:x}  {kind} 0x{t:x}")
            lo = max(0, pc - 0x20)
            hi = min(nro.text["size"], pc + 0x14)
            for ins in md.disasm(nro.buf[lo:hi], lo):
                w = u32(nro.buf, ins.address)
                ann = ""
                if ins.mnemonic == "bl":
                    try:
                        bt = int(ins.op_str.lstrip('#'), 0)
                    except ValueError:
                        bt = None
                    if bt in all_stubs:
                        ann = f" ; -> {all_stubs[bt][0]}"
                marker = " <== CALL" if ins.address == pc else ""
                out.append(f"  0x{ins.address:07x}  {w:08x}  {ins.mnemonic:<8} {ins.op_str}{ann}{marker}")
    text = "\n".join(out) + "\n"
    (W / "area2_set_verify.txt").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()

```

Exact command:

```bash
./.venv/Scripts/python.exe area2_set_verify.py > area2_set_verify.txt
```

Raw output (`area2_set_verify.txt`):

```text
==============================================================================
artifact: webkit_wkc_core3.nro variant=core_3 size=34689024 sha256=40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3
symbol SSL_CTX_set_verify: 1 entry/entries
  idx=922 shndx=0 value=0x0 size=0x0
JMPREL GOT slots: ['0x20f8d78']
PLT stub: 0x1aa0eb0 -> GOT 0x20f8d78 (SSL_CTX_set_verify)
direct BL/B call sites: 1

CALL SITE 0x193e598  bl 0x1aa0eb0
  0x193e578  aa1503e2  mov      x2, x21
  0x193e57c  94058a49  bl       #0x1aa0ea0 ; -> SSL_CTX_set_ex_data
  0x193e580  aa1403e0  mov      x0, x20
  0x193e584  94058a4f  bl       #0x1aa0ec0 ; -> SSL_CTX_get_verify_mode
  0x193e588  2a0003e1  mov      w1, w0
  0x193e58c  90000022  adrp     x2, #0x1942000
  0x193e590  91134042  add      x2, x2, #0x4d0
  0x193e594  aa1403e0  mov      x0, x20
  0x193e598  94058a46  bl       #0x1aa0eb0 ; -> SSL_CTX_set_verify <== CALL
  0x193e59c  aa1403e0  mov      x0, x20
  0x193e5a0  52800101  mov      w1, #8
  0x193e5a4  94058a4b  bl       #0x1aa0ed0 ; -> SSL_CTX_set_verify_depth
  0x193e5a8  3952d6c8  ldrb     w8, [x22, #0x4b5]
==============================================================================
artifact: oss_wkc_core3.nro variant=core_3 size=8634368 sha256=59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9
symbol SSL_CTX_set_verify: 1 entry/entries
  idx=931 shndx=2 value=0x3c3154 size=0xc
direct BL/B call sites: 0
==============================================================================
artifact: webkit_wkc_core0.nro variant=core_0 size=19296256 sha256=75e12c89ac08037d2476c0805eed0f5ef74d5fc5f31591f13b4198de69914e80
symbol SSL_CTX_set_verify: 0 entry/entries
RESULT: no symbol; no call sites can be resolved in this artifact
==============================================================================
artifact: oss_wkc_core0.nro variant=core_0 size=4337664 sha256=3dcaf5094a10dfaaf08515dfc87cd2bab27b0bb86f59cf855c04a1e9203d8f8b
symbol SSL_CTX_set_verify: 0 entry/entries
RESULT: no symbol; no call sites can be resolved in this artifact


```

---

## Area 3 — Where verify mode is first set, every write, and SSL_VERIFY_NONE reachability

**Status: DONE. Candidate verdict: CONFIRMED — `SSL_VERIFY_NONE` (0) is reachable.**

### Mode write/read table actually observed

| Address | Instruction / operation | Artifact | Meaning |
|---|---|---|---|
| `0x3c2a1c–0x3c2a30` | `mov x0,x19; mov w1,wzr; mov w2,#0x640; bl 0x5d4260` | oss core3 | Constructor clears the newly allocated `0x640`-byte SSL_CTX object (memset-like helper; inferred from argument pattern; explicit zero store below is proven). |
| `0x3c2ab8` | `str wzr, [x19, #0x180]` | oss core3 | **First explicit verify-mode write:** constructor initializes mode to `0` (`SSL_VERIFY_NONE`). Function entry `0x3c297c`, called from `0x959a0`. |
| `0x3c3154` | `str w1, [x0, #0x180]` | oss core3 | `SSL_CTX_set_verify` stores the caller's mode. This is the only other 32-bit store to `[reg,#0x180]` in SSL_CTX code. |
| `0x3c3158` | `str x2, [x0, #0x1b0]` | oss core3 | `SSL_CTX_set_verify` stores callback pointer. |
| `0x3c0728` | `ldr w0, [x0, #0x180]` | oss core3 | `SSL_CTX_get_verify_mode` reads mode. |
| `0x3c06f0–0x3c0720` | `ldr w0, [x0, #0x950]` | oss core3 | `SSL_get_verify_mode` reads mode from SSL object (with a type/pointer check path). |
| `0x3bf0ec` / `0x3bf0f4` | `ldr w8, [x20, #0x180]` / `str w8, [x19, #0x950]` | oss core3 | SSL copy/initialization copies SSL_CTX mode into SSL object. |
| `0x3bf158` / `0x3bf15c` | `ldp x8,x9, [x20, #0x1b0]` / `str x8, [x19, #0x958]` | oss core3 | SSL copy copies verify callback pointer into SSL object. |
| `0x193e584` | `bl 0x1aa0ec0` (`SSL_CTX_get_verify_mode`) | webkit core3 | Webkit setup reads current mode. |
| `0x193e598` | `bl 0x1aa0eb0` (`SSL_CTX_set_verify`) with `w1` from `0x193e584` | webkit core3 | Webkit setup writes the same mode back and registers callback `0x19424d0`. |

The 32-bit store scan over all `oss_wkc_core3` text (script below) found the following store instructions at `#0x180` or `#0x950`; the SSL_CTX-related entries are `0x3bf0f4` (SSL object mode), `0x3c2ab8` (constructor zero), and `0x3c3154` (setter). All other hits are in unrelated code (curl, ICU, JPEG, nghttp2, SQLite, and others) as shown by the nearest-symbol column in the raw output. No other 32-bit store to the SSL_CTX verify-mode field was found in these artifacts.

### Answer with addresses

**Yes, `SSL_VERIFY_NONE` (0) is reachable.**

Exact address chain:

1. `0x3c297c` constructor allocates `0x640` bytes and clears the object; `0x3c2ab8` writes `wzr` to `[x19+0x180]`.
2. The constructor is called at `0x959a0` (`bl 0x3c297c`), with earlier setup at `0x9598c–0x9599c` loading the constructor arguments.
3. Webkit's setup function calls `SSL_CTX_get_verify_mode` at `0x193e584`, moves the returned `w0` to `w1` at `0x193e588`, and calls `SSL_CTX_set_verify` at `0x193e598` with that unchanged value and callback `0x19424d0`.
4. `oss_wkc_core3` has no direct `BL`/`B` call to `SSL_CTX_set_verify` (`0x3c3154`), and the only other 32-bit SSL_CTX mode write is the constructor zero. Thus within these artifacts nothing changes mode from 0.
5. At SSL creation/copy, `0x3bf0ec` reads `[SSL_CTX+0x180]` and `0x3bf0f4` writes it to `[SSL+0x950]`.

External BrowserDll modules outside `webkit_wkc` and `oss_wkc` were not audited; an external caller could theoretically change the mode before this setup. That is not established here.

### Script text (`area3_mode_scan.py`)

```python
"""Area 3: locate every 32-bit store to SSL_CTX verify_mode (+0x180) and to SSL verify_mode (+0x950),
show the setter/getter and constructor/copy contexts, and the webkit setup call site."""
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from nro_common import Nro, u32

md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)


def nearest_symbol(n, addr):
    syms = sorted((s for s in n.symbols if s["value"] and s["shndx"] != 0),
                  key=lambda s: s["value"])
    prev = None
    for s in syms:
        if s["value"] <= addr:
            prev = s
        else:
            break
    return f"0x{prev['value']:x} {prev['name']}" if prev else "none"


def dump(n, lo, hi, title):
    print(f"--- {title} 0x{lo:x}..0x{hi:x} ---")
    for i in md.disasm(n.buf[lo:hi], lo):
        print(f"0x{i.address:07x}  {u32(n.buf, i.address):08x}  {i.mnemonic:<8} {i.op_str}")


oss = Nro("oss_wkc_core3.nro")
print("artifact oss_wkc_core3.nro size", oss.size, "sha256", oss.sha256)
for name in ("SSL_CTX_set_verify", "SSL_CTX_get_verify_mode", "SSL_get_verify_mode"):
    print("symbol", name, [(hex(s["value"]), hex(s["size"]), s["shndx"])
                           for s in oss.find_symbols(name)])

print("--- 32-bit 'str w*' store candidates to non-SP [reg,#0x180] or [reg,#0x950] in oss text ---")
for pc in range(0, 0x5d6000, 4):
    w = u32(oss.buf, pc)
    ins = list(md.disasm(oss.buf[pc:pc + 4], pc))
    if not ins:
        continue
    i = ins[0]
    if i.mnemonic != "str" or not i.op_str.startswith("w"):
        continue
    op = i.op_str
    if "[sp" in op:
        continue
    if "#0x180]" in op or "#0x950]" in op:
        print(f"0x{i.address:07x}  {w:08x}  {i.mnemonic:<8} {i.op_str}  | nearest: {nearest_symbol(oss, i.address)}")

dump(oss, 0x3c297c, 0x3c2ac4, "constructor 0x3c297c entry and zeroing of +0x180")
dump(oss, 0x3c314c, 0x3c3164, "SSL_CTX_set_verify 0x3c3154")
dump(oss, 0x3c0728, 0x3c0730, "SSL_CTX_get_verify_mode 0x3c0728")
dump(oss, 0x3c06f0, 0x3c0728, "SSL_get_verify_mode 0x3c06f0")
dump(oss, 0x3bf0ec, 0x3bf160, "SSL copy of SSL_CTX mode and callback")
dump(oss, 0x95980, 0x959b0, "direct caller of constructor 0x3c297c")

webkit = Nro("webkit_wkc_core3.nro")
print("artifact webkit_wkc_core3.nro size", webkit.size, "sha256", webkit.sha256)
dump(webkit, 0x193e580, 0x193e59c, "webkit setup: getter result passed unchanged to SSL_CTX_set_verify")

```

Exact command:

```bash
./.venv/Scripts/python.exe area3_mode_scan.py > area3_mode_scan_output.txt
```

Raw output (`area3_mode_scan_output.txt`):

```text
artifact oss_wkc_core3.nro size 8634368 sha256 59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9
symbol SSL_CTX_set_verify [('0x3c3154', '0xc', 2)]
symbol SSL_CTX_get_verify_mode [('0x3c0728', '0x8', 2)]
symbol SSL_get_verify_mode [('0x3c06f0', '0x34', 2)]
--- 32-bit 'str w*' store candidates to non-SP [reg,#0x180] or [reg,#0x950] in oss text ---
0x008c0dc  b90182c8  str      w8, [x22, #0x180]  | nearest: 0x89ab0 wkc_curl_version_info
0x0095d64  b901811f  str      wzr, [x8, #0x180]  | nearest: 0x89ab0 wkc_curl_version_info
0x0146630  b901800b  str      w11, [x0, #0x180]  | nearest: 0x139be0 u_errorName
0x01466a4  b9018008  str      w8, [x0, #0x180]  | nearest: 0x139be0 u_errorName
0x014cdec  b9018009  str      w9, [x0, #0x180]  | nearest: 0x139be0 u_errorName
0x015639c  b9018268  str      w8, [x19, #0x180]  | nearest: 0x139be0 u_errorName
0x0156c80  b9018268  str      w8, [x19, #0x180]  | nearest: 0x139be0 u_errorName
0x0156d88  b9018268  str      w8, [x19, #0x180]  | nearest: 0x139be0 u_errorName
0x0218b20  b9018279  str      w25, [x19, #0x180]  | nearest: 0x2173b0 jpeg_resync_to_restart
0x0218f70  b9018275  str      w21, [x19, #0x180]  | nearest: 0x218bf0 jpeg_save_markers
0x0221c7c  b901800d  str      w13, [x0, #0x180]  | nearest: 0x21ef60 jpeg_std_error
0x02221dc  b90182a1  str      w1, [x21, #0x180]  | nearest: 0x21ef60 jpeg_std_error
0x0222738  b90180ed  str      w13, [x7, #0x180]  | nearest: 0x21ef60 jpeg_std_error
0x0222d30  b9018089  str      w9, [x4, #0x180]  | nearest: 0x21ef60 jpeg_std_error
0x024c4ac  b901829f  str      wzr, [x20, #0x180]  | nearest: 0x231d84 nghttp2_resetVariables
0x024c4f4  b9018289  str      w9, [x20, #0x180]  | nearest: 0x231d84 nghttp2_resetVariables
0x024d3cc  b901827f  str      wzr, [x19, #0x180]  | nearest: 0x231d84 nghttp2_resetVariables
0x03bf0f4  b9095268  str      w8, [x19, #0x950]  | nearest: 0x3b9030 SSL_CTX_add_client_CA
0x03c2ab8  b901827f  str      wzr, [x19, #0x180]  | nearest: 0x3c2084 SSL_CTX_ctrl
0x03c3154  b9018001  str      w1, [x0, #0x180]  | nearest: 0x3c3154 SSL_CTX_set_verify
0x04de3f0  b9018268  str      w8, [x19, #0x180]  | nearest: 0x4dda78 sqlite3_result_error
0x04de508  b90182df  str      wzr, [x22, #0x180]  | nearest: 0x4de448 sqlite3_step
0x04df834  b901827f  str      wzr, [x19, #0x180]  | nearest: 0x4df774 sqlite3_column_name
0x04e21b4  b901835f  str      wzr, [x26, #0x180]  | nearest: 0x4e1718 sqlite3_errmsg
0x04e3e44  b901801f  str      wzr, [x0, #0x180]  | nearest: 0x4e3d9c sqlite3_wal_checkpoint_v2
0x04f29f0  b901801f  str      wzr, [x0, #0x180]  | nearest: 0x4e5348 sqlite3_force_terminate
0x051059c  b90182a8  str      w8, [x21, #0x180]  | nearest: 0x4e5348 sqlite3_force_terminate
0x0511500  b90182bf  str      wzr, [x21, #0x180]  | nearest: 0x4e5348 sqlite3_force_terminate
--- constructor 0x3c297c entry and zeroing of +0x180 0x3c297c..0x3c2ac4 ---
0x03c297c  d3409fd1  ubfx     x17, x30, #0, #0x28
0x03c2980  910003f0  mov      x16, sp
0x03c2984  9b127e31  mul      x17, x17, x18
0x03c2988  9ad14e11  crc32x   w17, w16, x17
0x03c298c  9b127e31  mul      x17, x17, x18
0x03c2990  9ad14ff1  crc32x   w17, wzr, x17
0x03c2994  ca11a3de  eor      x30, x30, x17, lsl #40
0x03c2998  a9bb7bfd  stp      x29, x30, [sp, #-0x50]!
0x03c299c  f9000bf9  str      x25, [sp, #0x10]
0x03c29a0  a9025ff8  stp      x24, x23, [sp, #0x20]
0x03c29a4  a90357f6  stp      x22, x21, [sp, #0x30]
0x03c29a8  a9044ff4  stp      x20, x19, [sp, #0x40]
0x03c29ac  910003fd  mov      x29, sp
0x03c29b0  b4001742  cbz      x2, #0x3c2c98
0x03c29b4  aa0103f7  mov      x23, x1
0x03c29b8  aa0003f6  mov      x22, x0
0x03c29bc  52a00400  mov      w0, #0x200000
0x03c29c0  aa1f03e1  mov      x1, xzr
0x03c29c4  aa0203f5  mov      x21, x2
0x03c29c8  97ffed7f  bl       #0x3bdfc4
0x03c29cc  34001a00  cbz      w0, #0x3c2d0c
0x03c29d0  f0002440  adrp     x0, #0x84d000
0x03c29d4  9121c000  add      x0, x0, #0x870
0x03c29d8  d503201f  nop      
0x03c29dc  10fa84e1  adr      x1, #0x3b7a78
0x03c29e0  94084a64  bl       #0x5d5370
0x03c29e4  34001720  cbz      w0, #0x3c2cc8
0x03c29e8  f0002448  adrp     x8, #0x84d000
0x03c29ec  b9487508  ldr      w8, [x8, #0x874]
0x03c29f0  340016e8  cbz      w8, #0x3c2ccc
0x03c29f4  d00023a8  adrp     x8, #0x838000
0x03c29f8  b944e908  ldr      w8, [x8, #0x4e8]
0x03c29fc  37f81688  tbnz     w8, #0x1f, #0x3c2ccc
0x03c2a00  f00012a1  adrp     x1, #0x619000
0x03c2a04  9106d421  add      x1, x1, #0x1b5
0x03c2a08  5280c800  mov      w0, #0x640
0x03c2a0c  5281f562  mov      w2, #0xfab
0x03c2a10  94084978  bl       #0x5d4ff0
0x03c2a14  aa0003f3  mov      x19, x0
0x03c2a18  b40017c0  cbz      x0, #0x3c2d10
0x03c2a1c  aa1303e0  mov      x0, x19
0x03c2a20  2a1f03e1  mov      w1, wzr
0x03c2a24  5280c802  mov      w2, #0x640
0x03c2a28  52800294  mov      w20, #0x14
0x03c2a2c  72a00114  movk     w20, #8, lsl #16
0x03c2a30  9408460c  bl       #0x5d4260
0x03c2a34  52800028  mov      w8, #1
0x03c2a38  b900a668  str      w8, [x19, #0xa4]
0x03c2a3c  97fccb05  bl       #0x2f5650
0x03c2a40  51001698  sub      w24, w20, #5
0x03c2a44  f901a660  str      x0, [x19, #0x348]
0x03c2a48  b4001800  cbz      x0, #0x3c2d48
0x03c2a4c  f9000276  str      x22, [x19]
0x03c2a50  b4000117  cbz      x23, #0x3c2a70
0x03c2a54  f00012a1  adrp     x1, #0x619000
0x03c2a58  9106d421  add      x1, x1, #0x1b5
0x03c2a5c  aa1703e0  mov      x0, x23
0x03c2a60  5281f8a2  mov      w2, #0xfc5
0x03c2a64  9400c53f  bl       #0x3f3f60
0x03c2a68  f901e660  str      x0, [x19, #0x3c8]
0x03c2a6c  b40014c0  cbz      x0, #0x3c2d04
0x03c2a70  f9406aa9  ldr      x9, [x21, #0xd0]
0x03c2a74  52800088  mov      w8, #4
0x03c2a78  f9000675  str      x21, [x19, #8]
0x03c2a7c  f900a268  str      x8, [x19, #0x140]
0x03c2a80  52800048  mov      w8, #2
0x03c2a84  b9014a7f  str      wzr, [x19, #0x148]
0x03c2a88  b9005268  str      w8, [x19, #0x50]
0x03c2a8c  528a0008  mov      w8, #0x5000
0x03c2a90  f9001e68  str      x8, [x19, #0x38]
0x03c2a94  97f0f99a  bl       #0x10fc
0x03c2a98  f9002e60  str      x0, [x19, #0x58]
0x03c2a9c  52920008  mov      w8, #0x9000
0x03c2aa0  72a00028  movk     w8, #1, lsl #16
0x03c2aa4  90000000  adrp     x0, #0x3c2000
0x03c2aa8  913ce000  add      x0, x0, #0xf38
0x03c2aac  f900aa68  str      x8, [x19, #0x150]
0x03c2ab0  90000001  adrp     x1, #0x3c2000
0x03c2ab4  913ec021  add      x1, x1, #0xfb0
0x03c2ab8  b901827f  str      wzr, [x19, #0x180]
0x03c2abc  94014c31  bl       #0x415b80
0x03c2ac0  b4001480  cbz      x0, #0x3c2d50
--- SSL_CTX_set_verify 0x3c3154 0x3c314c..0x3c3164 ---
0x03c314c  17fb8c88  b        #0x2a636c
--- SSL_CTX_get_verify_mode 0x3c0728 0x3c0728..0x3c0730 ---
0x03c0728  b9418000  ldr      w0, [x0, #0x180]
0x03c072c  d65f03c0  ret      
--- SSL_get_verify_mode 0x3c06f0 0x3c06f0..0x3c0728 ---
0x03c06f0  b4000180  cbz      x0, #0x3c0720
0x03c06f4  b9400008  ldr      w8, [x0]
0x03c06f8  34000128  cbz      w8, #0x3c071c
0x03c06fc  7102011f  cmp      w8, #0x80
0x03c0700  540000a1  b.ne     #0x3c0714
0x03c0704  f9403c00  ldr      x0, [x0, #0x78]
0x03c0708  b40000c0  cbz      x0, #0x3c0720
0x03c070c  b9400008  ldr      w8, [x0]
0x03c0710  34000068  cbz      w8, #0x3c071c
0x03c0714  2a1f03e0  mov      w0, wzr
0x03c0718  d65f03c0  ret      
0x03c071c  b9495000  ldr      w0, [x0, #0x950]
0x03c0720  d65f03c0  ret      
--- SSL copy of SSL_CTX mode and callback 0x3bf0ec..0x3bf160 ---
0x03bf0ec  b9418288  ldr      w8, [x20, #0x180]
0x03bf0f0  f9028269  str      x9, [x19, #0x500]
0x03bf0f4  b9095268  str      w8, [x19, #0x950]
0x03bf0f8  f941a288  ldr      x8, [x20, #0x340]
0x03bf0fc  f905d268  str      x8, [x19, #0xba0]
0x03bf100  f941b288  ldr      x8, [x20, #0x360]
0x03bf104  f9061e68  str      x8, [x19, #0xc38]
0x03bf108  f941b688  ldr      x8, [x20, #0x368]
0x03bf10c  f9062268  str      x8, [x19, #0xc40]
0x03bf110  f941ba88  ldr      x8, [x20, #0x370]
0x03bf114  f9062668  str      x8, [x19, #0xc48]
0x03bf118  f941be88  ldr      x8, [x20, #0x378]
0x03bf11c  f9062a68  str      x8, [x19, #0xc50]
0x03bf120  f940c688  ldr      x8, [x20, #0x188]
0x03bf124  f100811f  cmp      x8, #0x20
0x03bf128  f9046e68  str      x8, [x19, #0x8d8]
0x03bf12c  54000a68  b.hi     #0x3bf278
0x03bf130  a9592688  ldp      x8, x9, [x20, #0x190]
0x03bf134  90001361  adrp     x1, #0x62b000
0x03bf138  9113a421  add      x1, x1, #0x4e9
0x03bf13c  52800e00  mov      w0, #0x70
0x03bf140  52800aa2  mov      w2, #0x55
0x03bf144  f9047268  str      x8, [x19, #0x8e0]
0x03bf148  a95a2a88  ldp      x8, x10, [x20, #0x1a0]
0x03bf14c  f9047669  str      x9, [x19, #0x8e8]
0x03bf150  f9047a68  str      x8, [x19, #0x8f0]
0x03bf154  f9047e6a  str      x10, [x19, #0x8f8]
0x03bf158  a95b2688  ldp      x8, x9, [x20, #0x1b0]
0x03bf15c  f904ae68  str      x8, [x19, #0x958]
--- direct caller of constructor 0x3c297c 0x95980..0x959b0 ---
0x0095980  f0002c41  adrp     x1, #0x620000
0x0095984  91196421  add      x1, x1, #0x659
0x0095988  140000af  b        #0x95c44
0x009598c  f9440660  ldr      x0, [x19, #0x808]
0x0095990  b4000060  cbz      x0, #0x9599c
0x0095994  f9440a61  ldr      x1, [x19, #0x810]
0x0095998  14000002  b        #0x959a0
0x009599c  aa1f03e1  mov      x1, xzr
0x00959a0  940cb3f7  bl       #0x3c297c
0x00959a4  f9402be2  ldr      x2, [sp, #0x50]
0x00959a8  f90002a0  str      x0, [x21]
0x00959ac  b40007c0  cbz      x0, #0x95aa4
artifact webkit_wkc_core3.nro size 34689024 sha256 40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3
--- webkit setup: getter result passed unchanged to SSL_CTX_set_verify 0x193e580..0x193e59c ---
0x193e580  aa1403e0  mov      x0, x20
0x193e584  94058a4f  bl       #0x1aa0ec0
0x193e588  2a0003e1  mov      w1, w0
0x193e58c  90000022  adrp     x2, #0x1942000
0x193e590  91134042  add      x2, x2, #0x4d0
0x193e594  aa1403e0  mov      x0, x20
0x193e598  94058a46  bl       #0x1aa0eb0

```

---

## Area 4 — Callback return-value handling and bad-certificate acceptance

**Status: DONE. Candidate verdict: CONFIRMED — a failed certificate chain is accepted on the traced path when verify mode is 0; the callback also converts `preverify_ok=0`/error 3 to return 1.**

### Callback return propagation in the verifier

The verifier function `0x440d3c` calls the verify callback through thunk `0x10e0` and converts the callback's integer return to a boolean:

- `0x440d7c` loads `[ctx+0xb0]` (error), `0x440d84` compares it with zero, and `0x440d8c` computes `w0 = (error == 0)` (this is the `preverify_ok` argument passed to the callback).
- `0x440d88` loads `[ctx+0x38]` (callback pointer); `0x440d90` calls thunk `0x10e0`.
- `0x440d94` compares callback return `w0` with zero; `0x440d98` sets `w0 = (callback_return != 0)`.
- `0x440d9c` branches to epilogue `0x440f70`, which returns that `w0`. Therefore callback return `0` becomes verifier result `0`; any nonzero callback return becomes verifier result `1`.

Other callback call sites inside the same verifier function:

- `0x440ea0` (preverify `0`, error `6` state set at `0x440e9c`): `0x440ea4 cbz w0, 0x440f70` → callback 0 returns failure 0.
- `0x440ee0` (preverify explicitly `1` at `0x440ed0`): `0x440ee4 cbz w0, 0x440f70` → callback 0 returns failure 0.
- `0x440f60` (thunk `0x10fc`, preverify `0`, error `0x20` at `0x440e88` or `0x27` at `0x440f48`): `0x440f64 cbz w0, 0x440f70` → callback 0 returns failure 0.
- `0x44102c` (preverify `0`, error `0x15` at `0x441020`): `0x441034 cbnz w0, 0x440dec` continues loop on nonzero; `0x441038 b 0x440f70` returns failure on zero.

The immediate caller of `0x440d3c` at `0x442c8c` checks its return:

- `0x442c90 mov w22,w0`
- `0x442c94 cmp w0,#1`
- `0x442c98 b.lt 0x442224`

The `w0 < 1` path goes to the epilogue at `0x442224`, where `w0 = w22` and the function returns; the `w0 >= 1` path continues the verification logic. Callback 0 therefore produces a non-positive verifier result, and callback 1 continues.

Upstream, `ssl_verify_cert_chain` at `0x3b8a74` calls the verifier wrapper at `0x43fa88` (`0x3b8cb4`), then clamps a negative return to zero: `0x3b8cb8 bic w23,w0,w0,asr #31`; at `0x3b8d8c` it does `mov w0,w23` and returns. So a callback-forced 0 yields `ssl_verify_cert_chain` result 0 (or non-positive).

### Bad certificate acceptance

The callback itself is not a blanket accept:

- With `preverify_ok=0` and error `10` it returns `0` (Unicorn case `invalid_preverify_0_error_10`).
- With a blocklist match that sets flags bit 0 it stores error `0x1b` and returns `0` (Unicorn case `blocklist_match_null_serial`).
- With `(flags & 0xa) == 8` or strict bit-2/bit-3 paths it stores error `0x17`/`0x1b` and returns `0`.
- The only conversion from incoming `preverify_ok=0` to return `1` is `[ctx+0xb0] == 3` at `0x194289c–0x19428b0`, combined with the flags condition at `0x194285c–0x1942880`. Error 3 is `unable to get certificate CRL` in the binary table at `0x81db68`.

Separately, the TLS client handshake ignores a failed chain when verify mode is 0. Evidence in `oss_wkc_core3.nro`:

- Strings at `0x63a215` and `0x61bfe9` identify `statem_clnt.c` and `tls_post_process_server_certificate`.
- `0x3db604 bl 0x3b8a74` (first `ssl_verify_cert_chain` call). `0x3db608 cmp w0,#0`; `0x3db60c b.le 0x3db708`.
- `0x3db670 bl 0x3b8a74` (second `ssl_verify_cert_chain` call). `0x3db674 cmp w0,#0`; `0x3db678 b.le 0x3db6c0`.
- At `0x3db6c0`: `ldr w8, [x19, #0x950]`; `0x3db6c4 cbz w8, 0x3db75c`. If the mode is zero, it goes to `0x3db75c`, which falls through to `0x3db760` and continues server-certificate processing. If mode is nonzero, the following error path at `0x3db6c8` logs and fails the handshake.
- At `0x3db708`: `ldr w8, [x19, #0x950]`; `0x3db70c cbz w8, 0x3db7c8`. If the mode is zero, it goes to `0x3db7c8`, which falls through to `0x3db7cc` and continues processing (`bl 0x3b9e28` at `0x3db7dc`). If mode is nonzero, it logs and fails the handshake.

Because Area 3 proves that mode 0 is reachable and is the unchanged value written by the only webkit setup call, a certificate chain that fails verification is accepted on this traced TLS client path. **Answer: yes, a bad certificate can be accepted on the reachable verify-none path (mode 0).** The separate error-3 callback override is real, but its reachability depends on CRL-check flags that the observed webkit setup does not set; the main verdict does not rely on that override.

### Proven vs inferred vs unproven

- **Proven:** callback return 0/1 propagation in `0x440d3c`, caller failure check at `0x442c94`, `ssl_verify_cert_chain` clamp at `0x3b8cb8`, mode-zero branches at `0x3db6c4` / `0x3db70c`, mode-0 reachability from Area 3, and Unicorn behavior for valid, invalid, empty-cert, error-3, and blocklist cases.
- **Inferred:** the full data flow from the callback through all OpenSSL verifier layers to every possible handshake state is only traced at the listed call sites; no dynamic full handshake was run.
- **Unproven:** whether any external module outside webkit/oss sets the SSL_CTX mode to a nonzero value before the webkit setup; whether CRL checking is enabled anywhere else to make error 3 reachable in production.

### Script text (`area4_return_path.py`)

```python
"""Area 4: show callback-return handling in verifier code and the TLS client
verify_mode==0 failure-ignore path."""
import struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from nro_common import Nro, u32

md = Cs(CS_ARCH_ARM64, CS_MODE_ARM)
n = Nro("oss_wkc_core3.nro")
print("artifact oss_wkc_core3.nro size", n.size, "sha256", n.sha256)


def dump(lo, hi, title):
    print(f"--- {title} 0x{lo:x}..0x{hi:x} ---")
    for i in md.disasm(n.buf[lo:hi], lo):
        print(f"0x{i.address:07x}  {u32(n.buf, i.address):08x}  {i.mnemonic:<8} {i.op_str}")


print("--- X509 error string table at 0x81db68, indices 0..5 ---")
for idx in range(6):
    p = struct.unpack_from("<Q", n.buf, 0x81db68 + idx * 8)[0]
    e = n.buf.find(b"\0", p)
    print(idx, hex(p), n.buf[p:e].decode("utf-8", "replace"))

for s in (0x63a215, 0x61bfe9, 0x64c176):
    e = n.buf.find(b"\0", s)
    print("string", hex(s), n.buf[s:e].decode("utf-8", "replace"))

dump(0x440d70, 0x440da0, "callback return handling in 0x440d3c")
dump(0x442c70, 0x442ca8, "caller check of 0x440d3c return")
dump(0x3b8c90, 0x3b8cc0, "ssl_verify_cert_chain: wrapper call and result clamp")
dump(0x3b8d80, 0x3b8d94, "ssl_verify_cert_chain: return w23")
dump(0x3db56c, 0x3db624, "tls_post_process_server_certificate: two ssl_verify_cert_chain calls")
dump(0x3db660, 0x3db720, "second call failure path and verify_mode test at 0x3db6c0")
dump(0x3db75c, 0x3db7e8, "verify_mode==0 continuation after failure")

```

Exact command:

```bash
./.venv/Scripts/python.exe area4_return_path.py > area4_return_path_output.txt
```

Raw output (`area4_return_path_output.txt`):

```text
artifact oss_wkc_core3.nro size 8634368 sha256 59ce51187099804d3cfd53809fba4b8595e2f1d701de7eadbd9389f05ca7a9a9
--- X509 error string table at 0x81db68, indices 0..5 ---
0 0x65c0b6 ok
1 0x6223e2 unspecified certificate verification error
2 0x6652a9 unable to get issuer certificate
3 0x6652ca unable to get certificate CRL
4 0x63166c unable to decrypt certificate's signature
5 0x613e89 unable to decrypt CRL's signature
string 0x63a215 F:/BrowserEngineRelease/Source/WebKitLibraries/OpenSSL/ssl/statem/statem_clnt.c
string 0x61bfe9 tls_post_process_server_certificate
string 0x64c176 tls_post_process_server_rpk
--- callback return handling in 0x440d3c 0x440d70..0x440da0 ---
0x0440d70  f9408008  ldr      x8, [x0, #0x100]
0x0440d74  aa0003f3  mov      x19, x0
0x0440d78  b4000148  cbz      x8, #0x440da0
0x0440d7c  b940b269  ldr      w9, [x19, #0xb0]
0x0440d80  aa1303e1  mov      x1, x19
0x0440d84  7100013f  cmp      w9, #0
0x0440d88  f9401e68  ldr      x8, [x19, #0x38]
0x0440d8c  1a9f17e0  cset     w0, eq
0x0440d90  97ef00d4  bl       #0x10e0
0x0440d94  7100001f  cmp      w0, #0
0x0440d98  1a9f07e0  cset     w0, ne
0x0440d9c  14000075  b        #0x440f70
--- caller check of 0x440d3c return 0x442c70..0x442ca8 ---
0x0442c70  34ffb680  cbz      w0, #0x442340
0x0442c74  f9401a68  ldr      x8, [x19, #0x30]
0x0442c78  b4000088  cbz      x8, #0x442c88
0x0442c7c  aa1303e0  mov      x0, x19
0x0442c80  97eef918  bl       #0x10e0
0x0442c84  14000003  b        #0x442c90
0x0442c88  aa1303e0  mov      x0, x19
0x0442c8c  97fff82c  bl       #0x440d3c
0x0442c90  2a0003f6  mov      w22, w0
0x0442c94  7100041f  cmp      w0, #1
0x0442c98  54ffac6b  b.lt     #0x442224
0x0442c9c  f9404e68  ldr      x8, [x19, #0x98]
0x0442ca0  b4001628  cbz      x8, #0x442f64
0x0442ca4  b9400114  ldr      w20, [x8]
--- ssl_verify_cert_chain: wrapper call and result clamp 0x3b8c90..0x3b8cc0 ---
0x03b8c90  f9001e68  str      x8, [x19, #0x38]
0x03b8c94  f9405708  ldr      x8, [x24, #0xa8]
0x03b8c98  b40000c8  cbz      x8, #0x3b8cb0
0x03b8c9c  f9405b01  ldr      x1, [x24, #0xb0]
0x03b8ca0  aa1303e0  mov      x0, x19
0x03b8ca4  97f1210f  bl       #0x10e0
0x03b8ca8  2a0003f7  mov      w23, w0
0x03b8cac  14000004  b        #0x3b8cbc
0x03b8cb0  aa1303e0  mov      x0, x19
0x03b8cb4  94021b75  bl       #0x43fa88
0x03b8cb8  0aa07c17  bic      w23, w0, w0, asr #31
0x03b8cbc  b980b268  ldrsw    x8, [x19, #0xb0]
--- ssl_verify_cert_chain: return w23 0x3b8d80..0x3b8d94 ---
0x03b8d80  2a1f03f7  mov      w23, wzr
0x03b8d84  aa1303e0  mov      x0, x19
0x03b8d88  94021e6e  bl       #0x440740
0x03b8d8c  2a1703e0  mov      w0, w23
0x03b8d90  a9434ff4  ldp      x20, x19, [sp, #0x30]
--- tls_post_process_server_certificate: two ssl_verify_cert_chain calls 0x3db56c..0x3db624 ---
0x03db56c  d3409fd1  ubfx     x17, x30, #0, #0x28
0x03db570  910003f0  mov      x16, sp
0x03db574  9b127e31  mul      x17, x17, x18
0x03db578  9ad14e11  crc32x   w17, w16, x17
0x03db57c  9b127e31  mul      x17, x17, x18
0x03db580  9ad14ff1  crc32x   w17, wzr, x17
0x03db584  ca11a3de  eor      x30, x30, x17, lsl #40
0x03db588  d10103ff  sub      sp, sp, #0x40
0x03db58c  a9017bfd  stp      x29, x30, [sp, #0x10]
0x03db590  f90013f5  str      x21, [sp, #0x20]
0x03db594  a9034ff4  stp      x20, x19, [sp, #0x30]
0x03db598  910043fd  add      x29, sp, #0x10
0x03db59c  396d4808  ldrb     w8, [x0, #0xb52]
0x03db5a0  aa0003f3  mov      x19, x0
0x03db5a4  7100091f  cmp      w8, #2
0x03db5a8  540003e1  b.ne     #0x3db624
0x03db5ac  f9448268  ldr      x8, [x19, #0x900]
0x03db5b0  f9415d08  ldr      x8, [x8, #0x2b8]
0x03db5b4  b4000708  cbz      x8, #0x3db694
0x03db5b8  b9406a68  ldr      w8, [x19, #0x68]
0x03db5bc  7100211f  cmp      w8, #8
0x03db5c0  54000061  b.ne     #0x3db5cc
0x03db5c4  52800028  mov      w8, #1
0x03db5c8  b9006a68  str      w8, [x19, #0x68]
0x03db5cc  9400fb56  bl       #0x41a324
0x03db5d0  b4000120  cbz      x0, #0x3db5f4
0x03db5d4  b9438409  ldr      w9, [x0, #0x384]
0x03db5d8  b9838008  ldrsw    x8, [x0, #0x380]
0x03db5dc  6b08013f  cmp      w9, w8
0x03db5e0  540000a0  b.eq     #0x3db5f4
0x03db5e4  8b080808  add      x8, x0, x8, lsl #2
0x03db5e8  b9404109  ldr      w9, [x8, #0x40]
0x03db5ec  11000529  add      w9, w9, #1
0x03db5f0  b9004109  str      w9, [x8, #0x40]
0x03db5f4  f9448268  ldr      x8, [x19, #0x900]
0x03db5f8  aa1303e0  mov      x0, x19
0x03db5fc  aa1f03e1  mov      x1, xzr
0x03db600  f9415d02  ldr      x2, [x8, #0x2b8]
0x03db604  97ff751c  bl       #0x3b8a74
0x03db608  7100001f  cmp      w0, #0
0x03db60c  540007ed  b.le     #0x3db708
0x03db610  97faf14b  bl       #0x297b3c
0x03db614  b9406a68  ldr      w8, [x19, #0x68]
0x03db618  7100211f  cmp      w8, #8
0x03db61c  54000380  b.eq     #0x3db68c
0x03db620  1400006b  b        #0x3db7cc
--- second call failure path and verify_mode test at 0x3db6c0 0x3db660..0x3db720 ---
0x03db660  f9448268  ldr      x8, [x19, #0x900]
0x03db664  aa1303e0  mov      x0, x19
0x03db668  aa1f03e2  mov      x2, xzr
0x03db66c  f9416501  ldr      x1, [x8, #0x2c8]
0x03db670  97ff7501  bl       #0x3b8a74
0x03db674  7100001f  cmp      w0, #0
0x03db678  5400024d  b.le     #0x3db6c0
0x03db67c  97faf130  bl       #0x297b3c
0x03db680  b9406a68  ldr      w8, [x19, #0x68]
0x03db684  7100211f  cmp      w8, #8
0x03db688  540006c1  b.ne     #0x3db760
0x03db68c  52800080  mov      w0, #4
0x03db690  140000a0  b        #0x3db910
0x03db694  97faef93  bl       #0x2974e0
0x03db698  f00012e0  adrp     x0, #0x63a000
0x03db69c  91085400  add      x0, x0, #0x215
0x03db6a0  b0001382  adrp     x2, #0x64c000
0x03db6a4  9105d842  add      x2, x2, #0x176
0x03db6a8  5280f1e1  mov      w1, #0x78f
0x03db6ac  97faefeb  bl       #0x297658
0x03db6b0  aa1303e0  mov      x0, x19
0x03db6b4  528005e1  mov      w1, #0x2f
0x03db6b8  52802bc2  mov      w2, #0x15e
0x03db6bc  14000092  b        #0x3db904
0x03db6c0  b9495268  ldr      w8, [x19, #0x950]
0x03db6c4  340004c8  cbz      w8, #0x3db75c
0x03db6c8  97faf1ae  bl       #0x297d80
0x03db6cc  97faef85  bl       #0x2974e0
0x03db6d0  f00012e0  adrp     x0, #0x63a000
0x03db6d4  91085400  add      x0, x0, #0x215
0x03db6d8  90001202  adrp     x2, #0x61b000
0x03db6dc  913fa442  add      x2, x2, #0xfe9
0x03db6e0  528109a1  mov      w1, #0x84d
0x03db6e4  97faefdd  bl       #0x297658
0x03db6e8  b9499a69  ldr      w9, [x19, #0x998]
0x03db6ec  900017e8  adrp     x8, #0x6d7000
0x03db6f0  911ba108  add      x8, x8, #0x6e8
0x03db6f4  b840850a  ldr      w10, [x8], #8
0x03db6f8  7100015f  cmp      w10, #0
0x03db6fc  7a491144  ccmp     w10, w9, #4, ne
0x03db700  54ffffa1  b.ne     #0x3db6f4
0x03db704  14000012  b        #0x3db74c
0x03db708  b9495268  ldr      w8, [x19, #0x950]
0x03db70c  340005e8  cbz      w8, #0x3db7c8
0x03db710  97faf19c  bl       #0x297d80
0x03db714  97faef73  bl       #0x2974e0
0x03db718  f00012e0  adrp     x0, #0x63a000
0x03db71c  91085400  add      x0, x0, #0x215
--- verify_mode==0 continuation after failure 0x3db75c..0x3db7e8 ---
0x03db75c  97faf0f8  bl       #0x297b3c
0x03db760  f9448268  ldr      x8, [x19, #0x900]
0x03db764  f9416508  ldr      x8, [x8, #0x2c8]
0x03db768  b40001a8  cbz      x8, #0x3db79c
0x03db76c  b9400109  ldr      w9, [x8]
0x03db770  7100053f  cmp      w9, #1
0x03db774  5400014b  b.lt     #0x3db79c
0x03db778  f9400508  ldr      x8, [x8, #8]
0x03db77c  f9400115  ldr      x21, [x8]
0x03db780  b40000f5  cbz      x21, #0x3db79c
0x03db784  f9402aa0  ldr      x0, [x21, #0x50]
0x03db788  97fcc9cf  bl       #0x30dec4
0x03db78c  b4000080  cbz      x0, #0x3db79c
0x03db790  aa0003f4  mov      x20, x0
0x03db794  97fb83e6  bl       #0x2bc72c
0x03db798  34000d40  cbz      w0, #0x3db940
0x03db79c  97faef51  bl       #0x2974e0
0x03db7a0  f00012e0  adrp     x0, #0x63a000
0x03db7a4  91085400  add      x0, x0, #0x215
0x03db7a8  90001202  adrp     x2, #0x61b000
0x03db7ac  913fa442  add      x2, x2, #0xfe9
0x03db7b0  52810bc1  mov      w1, #0x85e
0x03db7b4  97faefa9  bl       #0x297658
0x03db7b8  aa1303e0  mov      x0, x19
0x03db7bc  52800a01  mov      w1, #0x50
0x03db7c0  52801de2  mov      w2, #0xef
0x03db7c4  14000050  b        #0x3db904
0x03db7c8  97faf0dd  bl       #0x297b3c
0x03db7cc  f9448268  ldr      x8, [x19, #0x900]
0x03db7d0  910023e1  add      x1, sp, #8
0x03db7d4  f9400662  ldr      x2, [x19, #8]
0x03db7d8  f9415d00  ldr      x0, [x8, #0x2b8]
0x03db7dc  97ff7993  bl       #0x3b9e28
0x03db7e0  b4000680  cbz      x0, #0x3db8b0
0x03db7e4  f9400e68  ldr      x8, [x19, #0x18]

```

---

## Area 5 — Real Unicorn harness for callback 0x19424d0

**Status: DONE. Candidate verdict: CONFIRMED.**

The harness maps the decoded `webkit_wkc_core3.nro` at virtual address 0, sets up a synthetic `X509_STORE_CTX` and fake X509/issuer/serial/blocklist objects, hooks the helper functions, sets `LR` to a sentinel, and records the final registers, return value, branch trace, helper events, and memory changes. It ran on the local machine with Unicorn 2.1.4 and reached the sentinel in all six cases with no emulator error.

### Results summary

| Case | Inputs | Return `w0` | `ctx+0xb0` after | `ctx+0x120` after | Sentinel reached | Meaning |
|---|---|---:|---:|---:|---|---|
| `valid_looking_preverify_ok` | `preverify_ok=1`, error 0, flags 0, valid fake cert, nonmatching blocklist | `0x1` | `0x0` | `0x0` | yes | Valid-looking certificate accepted. |
| `invalid_preverify_0_error_10` | `preverify_ok=0`, error 10, flags 0, valid fake cert, nonmatching blocklist | `0x0` | `0xa` | `0x0` | yes | Invalid certificate rejected. |
| `empty_cert_preverify_ok` | `preverify_ok=1`, error 0, flags 0, cert NULL | `0x1` | `0x0` | `0x0` | yes | NULL cert bypasses blocklist; incoming preverify result returned. |
| `empty_cert_preverify_0_error_10` | `preverify_ok=0`, error 10, flags 0, cert NULL | `0x0` | `0xa` | `0x0` | yes | NULL cert with failing preverify rejected. |
| `error_3_preverify_0` | `preverify_ok=0`, error 3, flags 0, valid fake cert, nonmatching blocklist | `0x1` | `0x0` | `0x0` | yes | Missing-CRL error is overridden and `ctx+0xb0` is cleared. |
| `blocklist_match_null_serial` | `preverify_ok=1`, error 0, flags 0, valid fake cert, matching issuer with NULL serial | `0x0` | `0x1b` | `0x1` | yes | Blocklist match sets flags bit 0, error `0x1b`, rejects. |

Harness limitations: helper functions are stubbed to return synthetic values; the X509 and blocklist objects are synthetic; the harness does not execute the full OpenSSL handshake. An abnormal termination in Unicorn would be evidence for this code piece only, not proof of broader impact; no abnormal termination occurred in these six runs. A NULL `ctx` (`x1=0`) was not tested because the callback dereferences `ctx` without a NULL guard (for example at `0x19426d4`), so that input is unsafe in the harness; NULL current certificate (`[ctx+0xb8]=0`) was tested and is reported above.

### Script text (`area5_callback_harness.py`)

```python
"""Area 5: Unicorn harness for webkit_wkc callback 0x19424d0.
Loads the decoded NRO at VA 0, supplies fake X509/blocklist objects, hooks the
imported/internal helpers, and records final registers, return value and trace.
"""
import json
import struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from unicorn import (
    Uc, UcError, UC_ARCH_ARM64, UC_MODE_ARM, UC_PROT_ALL, UC_HOOK_CODE,
    UC_HOOK_MEM_INVALID,
)
from unicorn.arm64_const import (
    UC_ARM64_REG_X0, UC_ARM64_REG_X1, UC_ARM64_REG_X2, UC_ARM64_REG_X8,
    UC_ARM64_REG_X18, UC_ARM64_REG_X19, UC_ARM64_REG_X20, UC_ARM64_REG_X21,
    UC_ARM64_REG_X22, UC_ARM64_REG_X23, UC_ARM64_REG_X24, UC_ARM64_REG_X25,
    UC_ARM64_REG_X29, UC_ARM64_REG_X30, UC_ARM64_REG_SP, UC_ARM64_REG_PC,
)
from nro_common import Nro, u32

ART = "webkit_wkc_core3.nro"
CALLBACK = 0x19424D0
SENTINEL = 0x60001000
CTX = 0x60000000
STACK = 0x70010000
IMAGE_MAP_SIZE = 0x2200000

# helper addresses
X509_GET_ISSUER_NAME = 0x1AA0BC0
X509_GET_SUBJECT_NAME = 0x1AA0BB0
X509_NAME_GET_TEXT_BY_NID = 0x1AA0E00
X509_GET_SERIAL_NUMBER = 0x1AA0E10
MEMCMP = 0x1A9D650
HEAP_FREE = 0x1AA12E0
HELPER_199CDE8 = 0x199CDE8
HELPER_1997710 = 0x1997710
HELPER_199275C = 0x199275C
HELPER_1997678 = 0x1997678
HELPER_19918E8 = 0x19918E8
HELPER_19414B4 = 0x19414B4

NAME_PTR = 0x30000010
CERT_PTR = 0x30000040
SERIAL_OBJ = 0x30000100
SERIAL_BYTES = 0x30000200
DERIVED_ISSUER = 0x40001000
OTHER_ISSUER = 0x40002000
CELL = 0x50000000
OBJ = 0x50000010
SVC = 0x50000200
BL = 0x50001000
ENTRY = 0x50001020

nro = Nro(ART)
cb_ins = {}
for i in Cs(CS_ARCH_ARM64, CS_MODE_ARM).disasm(nro.buf[CALLBACK:0x1942934], CALLBACK):
    cb_ins[i.address] = (i.mnemonic, i.op_str)


def w32(uc, addr, val):
    uc.mem_write(addr, struct.pack("<I", val & 0xFFFFFFFF))


def w64(uc, addr, val):
    uc.mem_write(addr, struct.pack("<Q", val & 0xFFFFFFFFFFFFFFFF))


def r32(uc, addr):
    return struct.unpack("<I", uc.mem_read(addr, 4))[0]


def r64(uc, addr):
    return struct.unpack("<Q", uc.mem_read(addr, 8))[0]


def build_uc():
    uc = Uc(UC_ARCH_ARM64, UC_MODE_ARM)
    uc.mem_map(0, IMAGE_MAP_SIZE, UC_PROT_ALL)
    uc.mem_write(0, nro.buf)
    for base, size in ((0x30000000, 0x4000), (0x40000000, 0x4000),
                       (0x50000000, 0x4000), (0x60000000, 0x2000),
                       (0x70000000, 0x20000)):
        uc.mem_map(base, size, UC_PROT_ALL)
    # global -> cell -> object+0x170 -> service
    w64(uc, 0x20F6720, CELL)
    w64(uc, CELL, OBJ)
    w64(uc, OBJ + 0x170, SVC)
    # fake X509 data
    w32(uc, SERIAL_OBJ, 4)
    w64(uc, SERIAL_OBJ + 8, SERIAL_BYTES)
    uc.mem_write(SERIAL_BYTES, b"\x12\x34\x56\x78")
    w32(uc, DERIVED_ISSUER, 0x10)
    return uc


def run_case(name, preverify, error, flags, cert_ptr, blocklist_mode):
    uc = build_uc()
    # blocklist mode: empty (NULL pointer), nomatch, match_null_serial
    if blocklist_mode == "empty":
        w64(uc, SVC + 0x50, 0)
    else:
        w64(uc, SVC + 0x50, BL)
        w32(uc, BL - 0xC, 1)
        w32(uc, BL - 4, 1)
        w64(uc, BL, ENTRY)
        if blocklist_mode == "nomatch":
            w64(uc, ENTRY + 0, OTHER_ISSUER)
            w64(uc, ENTRY + 8, SERIAL_BYTES + 0x10)
            w32(uc, ENTRY + 0x10, 4)
            uc.mem_write(SERIAL_BYTES + 0x10, b"\xAA\xAA\xAA\xAA")
        elif blocklist_mode == "match_null_serial":
            w64(uc, ENTRY + 0, DERIVED_ISSUER)
            w64(uc, ENTRY + 8, 0)
            w32(uc, ENTRY + 0x10, 0)
        else:
            raise ValueError(blocklist_mode)

    # fake X509_STORE_CTX
    w32(uc, CTX + 0xAC, 0)
    w32(uc, CTX + 0xB0, error)
    w64(uc, CTX + 0xB8, cert_ptr)
    w32(uc, CTX + 0x120, flags)
    w32(uc, CTX + 0x124, 0)
    w32(uc, CTX + 0x128, 0)

    uc.reg_write(UC_ARM64_REG_SP, STACK)
    uc.reg_write(UC_ARM64_REG_X18, 0)
    uc.reg_write(UC_ARM64_REG_X29, 0)
    uc.reg_write(UC_ARM64_REG_X30, SENTINEL)
    uc.reg_write(UC_ARM64_REG_X0, preverify)
    uc.reg_write(UC_ARM64_REG_X1, CTX)

    trace = []
    events = []
    branches = []

    def hook_code(uc_, addr, size, data):
        if addr == SENTINEL:
            uc_.emu_stop()
            return

        x0 = uc_.reg_read(UC_ARM64_REG_X0)
        x1 = uc_.reg_read(UC_ARM64_REG_X1)
        x2 = uc_.reg_read(UC_ARM64_REG_X2)
        x8 = uc_.reg_read(UC_ARM64_REG_X8)
        lr = uc_.reg_read(UC_ARM64_REG_X30)

        if addr == X509_GET_ISSUER_NAME or addr == X509_GET_SUBJECT_NAME:
            events.append(f"helper {hex(addr)} -> name {hex(NAME_PTR)}")
            uc_.reg_write(UC_ARM64_REG_X0, NAME_PTR)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == X509_NAME_GET_TEXT_BY_NID:
            nid = x1 & 0xFFFFFFFF
            if nid == 13:
                buf = b"TrustedCA\0"
                uc_.mem_write(x2, buf)
                events.append(f"helper {hex(addr)} nid=13 -> 9")
                uc_.reg_write(UC_ARM64_REG_X0, 9)
            else:
                events.append(f"helper {hex(addr)} nid={nid} -> 0")
                uc_.reg_write(UC_ARM64_REG_X0, 0)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == X509_GET_SERIAL_NUMBER:
            events.append(f"helper {hex(addr)} -> serial {hex(SERIAL_OBJ)}")
            uc_.reg_write(UC_ARM64_REG_X0, SERIAL_OBJ)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == MEMCMP:
            ln = x2 & 0xFFFFFFFF
            a = bytes(uc_.mem_read(x0, ln))
            b = bytes(uc_.mem_read(x1, ln))
            res = 0 if a == b else 1
            events.append(f"helper memcmp({a.hex()},{b.hex()}) -> {res}")
            uc_.reg_write(UC_ARM64_REG_X0, res)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == HELPER_199CDE8:
            w64(uc_, x0, DERIVED_ISSUER)
            w32(uc_, DERIVED_ISSUER, 0x10)
            events.append(f"helper {hex(addr)} -> issuer object {hex(DERIVED_ISSUER)}")
            uc_.reg_write(UC_ARM64_REG_X0, DERIVED_ISSUER)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == HELPER_1997710:
            events.append(f"helper {hex(addr)} -> 0")
            uc_.reg_write(UC_ARM64_REG_X0, 0)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == HELPER_199275C:
            w64(uc_, x8, 0)
            events.append(f"helper {hex(addr)} -> result slot NULL")
            uc_.reg_write(UC_ARM64_REG_X0, 0)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == HELPER_1997678:
            events.append(f"helper {hex(addr)} -> 0")
            uc_.reg_write(UC_ARM64_REG_X0, 0)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == HELPER_19918E8 or addr == HEAP_FREE:
            events.append(f"helper {hex(addr)} -> 0")
            uc_.reg_write(UC_ARM64_REG_X0, 0)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return
        if addr == HELPER_19414B4:
            events.append(f"helper {hex(addr)} -> 0")
            uc_.reg_write(UC_ARM64_REG_X0, 0)
            uc_.reg_write(UC_ARM64_REG_PC, lr)
            return

        if CALLBACK <= addr < 0x1942934:
            trace.append(addr)
            if addr in cb_ins:
                mn, op = cb_ins[addr]
                if mn.startswith(("b", "cbz", "cbnz", "tbz", "tbnz", "ret")):
                    branches.append(f"0x{addr:07x} {mn} {op}".rstrip())

    def hook_invalid(uc_, access, addr, size, value, data):
        events.append(f"INVALID_MEMORY access={access} addr={hex(addr)} size={size}")
        return False

    uc.hook_add(UC_HOOK_CODE, hook_code)
    uc.hook_add(UC_HOOK_MEM_INVALID, hook_invalid)

    err = None
    try:
        uc.emu_start(CALLBACK, SENTINEL, count=3000)
    except UcError as e:
        err = str(e)

    regs = {}
    for rn, rid in (("x0", UC_ARM64_REG_X0), ("x1", UC_ARM64_REG_X1),
                    ("x19", UC_ARM64_REG_X19), ("x20", UC_ARM64_REG_X20),
                    ("x21", UC_ARM64_REG_X21), ("x22", UC_ARM64_REG_X22),
                    ("x23", UC_ARM64_REG_X23), ("x24", UC_ARM64_REG_X24),
                    ("x25", UC_ARM64_REG_X25), ("x29", UC_ARM64_REG_X29),
                    ("x30", UC_ARM64_REG_X30), ("sp", UC_ARM64_REG_SP),
                    ("pc", UC_ARM64_REG_PC)):
        regs[rn] = f"0x{uc.reg_read(rid):x}"

    at_sentinel = (err is None and uc.reg_read(UC_ARM64_REG_PC) == SENTINEL)
    result = {
        "name": name,
        "inputs": {
            "preverify_ok": preverify, "error": error, "flags": flags,
            "cert_ptr": hex(cert_ptr), "blocklist_mode": blocklist_mode,
        },
        "return_w0": f"0x{uc.reg_read(UC_ARM64_REG_X0) & 0xFFFFFFFF:x}",
        "finished_at_sentinel": at_sentinel,
        "uc_error": err,
        "regs_final": regs,
        "ctx_after": {
            "ac": hex(r32(uc, CTX + 0xAC)),
            "b0": hex(r32(uc, CTX + 0xB0)),
            "b8": hex(r64(uc, CTX + 0xB8)),
            "120": hex(r32(uc, CTX + 0x120)),
            "124": hex(r32(uc, CTX + 0x124)),
            "128": hex(r32(uc, CTX + 0x128)),
        },
        "trace_pc_count": len(trace),
        "trace_pcs": [hex(a) for a in trace],
        "branches": branches,
        "events": events,
    }
    return result


CASES = [
    ("valid_looking_preverify_ok", 1, 0, 0, CERT_PTR, "nomatch"),
    ("invalid_preverify_0_error_10", 0, 10, 0, CERT_PTR, "nomatch"),
    ("empty_cert_preverify_ok", 1, 0, 0, 0, "nomatch"),
    ("empty_cert_preverify_0_error_10", 0, 10, 0, 0, "nomatch"),
    ("error_3_preverify_0", 0, 3, 0, CERT_PTR, "nomatch"),
    ("blocklist_match_null_serial", 1, 0, 0, CERT_PTR, "match_null_serial"),
]

out = {
    "artifact": ART,
    "artifact_size": nro.size,
    "artifact_sha256": nro.sha256,
    "callback": hex(CALLBACK),
    "cases": [run_case(*c) for c in CASES],
}
print(json.dumps(out, indent=2))

```

Exact command:

```bash
./.venv/Scripts/python.exe area5_callback_harness.py > area5_unicorn_output.json
```

Raw output (`area5_unicorn_output.json`):

```json
{
  "artifact": "webkit_wkc_core3.nro",
  "artifact_size": 34689024,
  "artifact_sha256": "40cd225a745a5c05d1e36520d8d25aa367362c944dc6efae8fc84088d39a40f3",
  "callback": "0x19424d0",
  "cases": [
    {
      "name": "valid_looking_preverify_ok",
      "inputs": {
        "preverify_ok": 1,
        "error": 0,
        "flags": 0,
        "cert_ptr": "0x30000040",
        "blocklist_mode": "nomatch"
      },
      "return_w0": "0x1",
      "finished_at_sentinel": true,
      "uc_error": null,
      "regs_final": {
        "x0": "0x1",
        "x1": "0x30000040",
        "x19": "0x0",
        "x20": "0x0",
        "x21": "0x0",
        "x22": "0x0",
        "x23": "0x0",
        "x24": "0x0",
        "x25": "0x0",
        "x29": "0x0",
        "x30": "0x60001000",
        "sp": "0x70010000",
        "pc": "0x60001000"
      },
      "ctx_after": {
        "ac": "0x0",
        "b0": "0x0",
        "b8": "0x30000040",
        "120": "0x0",
        "124": "0x0",
        "128": "0x0"
      },
      "trace_pc_count": 124,
      "trace_pcs": [
        "0x19424d0",
        "0x19424d4",
        "0x19424d8",
        "0x19424dc",
        "0x19424e0",
        "0x19424e4",
        "0x19424e8",
        "0x19424ec",
        "0x19424f0",
        "0x19424f4",
        "0x19424f8",
        "0x19424fc",
        "0x1942500",
        "0x1942504",
        "0x1942508",
        "0x194250c",
        "0x1942510",
        "0x1942514",
        "0x1942518",
        "0x194251c",
        "0x1942520",
        "0x1942524",
        "0x1942528",
        "0x194252c",
        "0x1942530",
        "0x1942534",
        "0x1942538",
        "0x194253c",
        "0x1942540",
        "0x1942544",
        "0x1942548",
        "0x194254c",
        "0x1942550",
        "0x1942554",
        "0x1942558",
        "0x194255c",
        "0x1942560",
        "0x1942564",
        "0x1942568",
        "0x1942590",
        "0x1942594",
        "0x1942598",
        "0x194259c",
        "0x19425a0",
        "0x19425a4",
        "0x19425a8",
        "0x19425ac",
        "0x19425b0",
        "0x19425b4",
        "0x19425b8",
        "0x19425bc",
        "0x19425c0",
        "0x19425c4",
        "0x19425c8",
        "0x19425cc",
        "0x19425d0",
        "0x19425d4",
        "0x19425d8",
        "0x19425dc",
        "0x19425f0",
        "0x19425f4",
        "0x19425f8",
        "0x194262c",
        "0x1942630",
        "0x1942634",
        "0x1942638",
        "0x194263c",
        "0x1942640",
        "0x1942644",
        "0x1942648",
        "0x194264c",
        "0x1942650",
        "0x1942654",
        "0x1942658",
        "0x194265c",
        "0x1942660",
        "0x1942684",
        "0x1942688",
        "0x194268c",
        "0x19426a0",
        "0x19426a4",
        "0x19426a8",
        "0x19426ac",
        "0x19426b0",
        "0x19426b4",
        "0x19426b8",
        "0x19426bc",
        "0x19426c0",
        "0x19426d4",
        "0x19426d8",
        "0x19426dc",
        "0x19426e0",
        "0x19426e4",
        "0x194283c",
        "0x1942840",
        "0x1942844",
        "0x1942848",
        "0x194284c",
        "0x1942850",
        "0x1942854",
        "0x1942858",
        "0x194285c",
        "0x1942860",
        "0x1942874",
        "0x1942878",
        "0x194287c",
        "0x1942880",
        "0x1942898",
        "0x19428d4",
        "0x19428d8",
        "0x19428dc",
        "0x19428e0",
        "0x19428e4",
        "0x19428e8",
        "0x19428ec",
        "0x19428f0",
        "0x19428f4",
        "0x19428f8",
        "0x19428fc",
        "0x1942900",
        "0x1942904",
        "0x1942908",
        "0x194290c",
        "0x1942910"
      ],
      "branches": [
        "0x1942528 cbz x8, #0x19425fc",
        "0x1942534 cbz x21, #0x19426d4",
        "0x194253c cbz w8, #0x19426d4",
        "0x1942550 bl #0x1aa0bc0",
        "0x1942560 bl #0x1aa0e00",
        "0x1942568 b.gt #0x1942590",
        "0x1942594 bl #0x1aa0e10",
        "0x19425a8 bl #0x199cde8",
        "0x19425b0 cbz x8, #0x1942604",
        "0x19425bc cbz w10, #0x1942610",
        "0x19425c4 cbz w9, #0x1942624",
        "0x19425dc b.hi #0x19425f0",
        "0x19425f0 cbz x8, #0x194261c",
        "0x19425f8 b #0x194262c",
        "0x1942638 b.eq #0x19426a8",
        "0x1942644 cbz x0, #0x1942664",
        "0x1942654 b.ne #0x1942684",
        "0x194265c bl #0x1a9d650",
        "0x1942660 cbnz w0, #0x1942684",
        "0x194268c b.eq #0x19426a0",
        "0x19426a4 b.ne #0x194263c",
        "0x19426ac cbz x22, #0x19426d4",
        "0x19426b8 b.eq #0x19426c4",
        "0x19426c0 b #0x19426d4",
        "0x19426e0 tbnz w8, #0, #0x1942790",
        "0x19426e4 tbz w8, #1, #0x194283c",
        "0x1942840 cbnz w8, #0x194284c",
        "0x1942848 tbnz w8, #1, #0x19428b4",
        "0x1942858 bl #0x19414b4",
        "0x1942860 tbz w0, #0, #0x1942874",
        "0x1942880 b.ne #0x1942898",
        "0x1942898 cbnz w19, #0x19428d4",
        "0x1942910 ret"
      ],
      "events": [
        "helper 0x1aa0bc0 -> name 0x30000010",
        "helper 0x1aa0e00 nid=13 -> 9",
        "helper 0x1aa0e10 -> serial 0x30000100",
        "helper 0x199cde8 -> issuer object 0x40001000",
        "helper memcmp(aaaaaaaa,12345678) -> 1",
        "helper 0x19414b4 -> 0"
      ]
    },
    {
      "name": "invalid_preverify_0_error_10",
      "inputs": {
        "preverify_ok": 0,
        "error": 10,
        "flags": 0,
        "cert_ptr": "0x30000040",
        "blocklist_mode": "nomatch"
      },
      "return_w0": "0x0",
      "finished_at_sentinel": true,
      "uc_error": null,
      "regs_final": {
        "x0": "0x0",
        "x1": "0x30000040",
        "x19": "0x0",
        "x20": "0x0",
        "x21": "0x0",
        "x22": "0x0",
        "x23": "0x0",
        "x24": "0x0",
        "x25": "0x0",
        "x29": "0x0",
        "x30": "0x60001000",
        "sp": "0x70010000",
        "pc": "0x60001000"
      },
      "ctx_after": {
        "ac": "0x0",
        "b0": "0xa",
        "b8": "0x30000040",
        "120": "0x0",
        "124": "0x0",
        "128": "0x0"
      },
      "trace_pc_count": 128,
      "trace_pcs": [
        "0x19424d0",
        "0x19424d4",
        "0x19424d8",
        "0x19424dc",
        "0x19424e0",
        "0x19424e4",
        "0x19424e8",
        "0x19424ec",
        "0x19424f0",
        "0x19424f4",
        "0x19424f8",
        "0x19424fc",
        "0x1942500",
        "0x1942504",
        "0x1942508",
        "0x194250c",
        "0x1942510",
        "0x1942514",
        "0x1942518",
        "0x194251c",
        "0x1942520",
        "0x1942524",
        "0x1942528",
        "0x194252c",
        "0x1942530",
        "0x1942534",
        "0x1942538",
        "0x194253c",
        "0x1942540",
        "0x1942544",
        "0x1942548",
        "0x194254c",
        "0x1942550",
        "0x1942554",
        "0x1942558",
        "0x194255c",
        "0x1942560",
        "0x1942564",
        "0x1942568",
        "0x1942590",
        "0x1942594",
        "0x1942598",
        "0x194259c",
        "0x19425a0",
        "0x19425a4",
        "0x19425a8",
        "0x19425ac",
        "0x19425b0",
        "0x19425b4",
        "0x19425b8",
        "0x19425bc",
        "0x19425c0",
        "0x19425c4",
        "0x19425c8",
        "0x19425cc",
        "0x19425d0",
        "0x19425d4",
        "0x19425d8",
        "0x19425dc",
        "0x19425f0",
        "0x19425f4",
        "0x19425f8",
        "0x194262c",
        "0x1942630",
        "0x1942634",
        "0x1942638",
        "0x194263c",
        "0x1942640",
        "0x1942644",
        "0x1942648",
        "0x194264c",
        "0x1942650",
        "0x1942654",
        "0x1942658",
        "0x194265c",
        "0x1942660",
        "0x1942684",
        "0x1942688",
        "0x194268c",
        "0x19426a0",
        "0x19426a4",
        "0x19426a8",
        "0x19426ac",
        "0x19426b0",
        "0x19426b4",
        "0x19426b8",
        "0x19426bc",
        "0x19426c0",
        "0x19426d4",
        "0x19426d8",
        "0x19426dc",
        "0x19426e0",
        "0x19426e4",
        "0x194283c",
        "0x1942840",
        "0x1942844",
        "0x1942848",
        "0x194284c",
        "0x1942850",
        "0x1942854",
        "0x1942858",
        "0x194285c",
        "0x1942860",
        "0x1942874",
        "0x1942878",
        "0x194287c",
        "0x1942880",
        "0x1942898",
        "0x194289c",
        "0x19428a0",
        "0x19428a4",
        "0x19428d0",
        "0x19428d4",
        "0x19428d8",
        "0x19428dc",
        "0x19428e0",
        "0x19428e4",
        "0x19428e8",
        "0x19428ec",
        "0x19428f0",
        "0x19428f4",
        "0x19428f8",
        "0x19428fc",
        "0x1942900",
        "0x1942904",
        "0x1942908",
        "0x194290c",
        "0x1942910"
      ],
      "branches": [
        "0x1942528 cbz x8, #0x19425fc",
        "0x1942534 cbz x21, #0x19426d4",
        "0x194253c cbz w8, #0x19426d4",
        "0x1942550 bl #0x1aa0bc0",
        "0x1942560 bl #0x1aa0e00",
        "0x1942568 b.gt #0x1942590",
        "0x1942594 bl #0x1aa0e10",
        "0x19425a8 bl #0x199cde8",
        "0x19425b0 cbz x8, #0x1942604",
        "0x19425bc cbz w10, #0x1942610",
        "0x19425c4 cbz w9, #0x1942624",
        "0x19425dc b.hi #0x19425f0",
        "0x19425f0 cbz x8, #0x194261c",
        "0x19425f8 b #0x194262c",
        "0x1942638 b.eq #0x19426a8",
        "0x1942644 cbz x0, #0x1942664",
        "0x1942654 b.ne #0x1942684",
        "0x194265c bl #0x1a9d650",
        "0x1942660 cbnz w0, #0x1942684",
        "0x194268c b.eq #0x19426a0",
        "0x19426a4 b.ne #0x194263c",
        "0x19426ac cbz x22, #0x19426d4",
        "0x19426b8 b.eq #0x19426c4",
        "0x19426c0 b #0x19426d4",
        "0x19426e0 tbnz w8, #0, #0x1942790",
        "0x19426e4 tbz w8, #1, #0x194283c",
        "0x1942840 cbnz w8, #0x194284c",
        "0x1942848 tbnz w8, #1, #0x19428b4",
        "0x1942858 bl #0x19414b4",
        "0x1942860 tbz w0, #0, #0x1942874",
        "0x1942880 b.ne #0x1942898",
        "0x1942898 cbnz w19, #0x19428d4",
        "0x19428a4 b.ne #0x19428d0",
        "0x1942910 ret"
      ],
      "events": [
        "helper 0x1aa0bc0 -> name 0x30000010",
        "helper 0x1aa0e00 nid=13 -> 9",
        "helper 0x1aa0e10 -> serial 0x30000100",
        "helper 0x199cde8 -> issuer object 0x40001000",
        "helper memcmp(aaaaaaaa,12345678) -> 1",
        "helper 0x19414b4 -> 0"
      ]
    },
    {
      "name": "empty_cert_preverify_ok",
      "inputs": {
        "preverify_ok": 1,
        "error": 0,
        "flags": 0,
        "cert_ptr": "0x0",
        "blocklist_mode": "nomatch"
      },
      "return_w0": "0x1",
      "finished_at_sentinel": true,
      "uc_error": null,
      "regs_final": {
        "x0": "0x1",
        "x1": "0x0",
        "x19": "0x0",
        "x20": "0x0",
        "x21": "0x0",
        "x22": "0x0",
        "x23": "0x0",
        "x24": "0x0",
        "x25": "0x0",
        "x29": "0x0",
        "x30": "0x60001000",
        "sp": "0x70010000",
        "pc": "0x60001000"
      },
      "ctx_after": {
        "ac": "0x0",
        "b0": "0x0",
        "b8": "0x0",
        "120": "0x0",
        "124": "0x0",
        "128": "0x0"
      },
      "trace_pc_count": 62,
      "trace_pcs": [
        "0x19424d0",
        "0x19424d4",
        "0x19424d8",
        "0x19424dc",
        "0x19424e0",
        "0x19424e4",
        "0x19424e8",
        "0x19424ec",
        "0x19424f0",
        "0x19424f4",
        "0x19424f8",
        "0x19424fc",
        "0x1942500",
        "0x1942504",
        "0x1942508",
        "0x194250c",
        "0x1942510",
        "0x1942514",
        "0x1942518",
        "0x194251c",
        "0x1942520",
        "0x1942524",
        "0x1942528",
        "0x194252c",
        "0x1942530",
        "0x1942534",
        "0x19426d4",
        "0x19426d8",
        "0x19426dc",
        "0x19426e0",
        "0x19426e4",
        "0x194283c",
        "0x1942840",
        "0x1942844",
        "0x1942848",
        "0x194284c",
        "0x1942850",
        "0x1942854",
        "0x1942858",
        "0x194285c",
        "0x1942860",
        "0x1942874",
        "0x1942878",
        "0x194287c",
        "0x1942880",
        "0x1942898",
        "0x19428d4",
        "0x19428d8",
        "0x19428dc",
        "0x19428e0",
        "0x19428e4",
        "0x19428e8",
        "0x19428ec",
        "0x19428f0",
        "0x19428f4",
        "0x19428f8",
        "0x19428fc",
        "0x1942900",
        "0x1942904",
        "0x1942908",
        "0x194290c",
        "0x1942910"
      ],
      "branches": [
        "0x1942528 cbz x8, #0x19425fc",
        "0x1942534 cbz x21, #0x19426d4",
        "0x19426e0 tbnz w8, #0, #0x1942790",
        "0x19426e4 tbz w8, #1, #0x194283c",
        "0x1942840 cbnz w8, #0x194284c",
        "0x1942848 tbnz w8, #1, #0x19428b4",
        "0x1942858 bl #0x19414b4",
        "0x1942860 tbz w0, #0, #0x1942874",
        "0x1942880 b.ne #0x1942898",
        "0x1942898 cbnz w19, #0x19428d4",
        "0x1942910 ret"
      ],
      "events": [
        "helper 0x19414b4 -> 0"
      ]
    },
    {
      "name": "empty_cert_preverify_0_error_10",
      "inputs": {
        "preverify_ok": 0,
        "error": 10,
        "flags": 0,
        "cert_ptr": "0x0",
        "blocklist_mode": "nomatch"
      },
      "return_w0": "0x0",
      "finished_at_sentinel": true,
      "uc_error": null,
      "regs_final": {
        "x0": "0x0",
        "x1": "0x0",
        "x19": "0x0",
        "x20": "0x0",
        "x21": "0x0",
        "x22": "0x0",
        "x23": "0x0",
        "x24": "0x0",
        "x25": "0x0",
        "x29": "0x0",
        "x30": "0x60001000",
        "sp": "0x70010000",
        "pc": "0x60001000"
      },
      "ctx_after": {
        "ac": "0x0",
        "b0": "0xa",
        "b8": "0x0",
        "120": "0x0",
        "124": "0x0",
        "128": "0x0"
      },
      "trace_pc_count": 66,
      "trace_pcs": [
        "0x19424d0",
        "0x19424d4",
        "0x19424d8",
        "0x19424dc",
        "0x19424e0",
        "0x19424e4",
        "0x19424e8",
        "0x19424ec",
        "0x19424f0",
        "0x19424f4",
        "0x19424f8",
        "0x19424fc",
        "0x1942500",
        "0x1942504",
        "0x1942508",
        "0x194250c",
        "0x1942510",
        "0x1942514",
        "0x1942518",
        "0x194251c",
        "0x1942520",
        "0x1942524",
        "0x1942528",
        "0x194252c",
        "0x1942530",
        "0x1942534",
        "0x19426d4",
        "0x19426d8",
        "0x19426dc",
        "0x19426e0",
        "0x19426e4",
        "0x194283c",
        "0x1942840",
        "0x1942844",
        "0x1942848",
        "0x194284c",
        "0x1942850",
        "0x1942854",
        "0x1942858",
        "0x194285c",
        "0x1942860",
        "0x1942874",
        "0x1942878",
        "0x194287c",
        "0x1942880",
        "0x1942898",
        "0x194289c",
        "0x19428a0",
        "0x19428a4",
        "0x19428d0",
        "0x19428d4",
        "0x19428d8",
        "0x19428dc",
        "0x19428e0",
        "0x19428e4",
        "0x19428e8",
        "0x19428ec",
        "0x19428f0",
        "0x19428f4",
        "0x19428f8",
        "0x19428fc",
        "0x1942900",
        "0x1942904",
        "0x1942908",
        "0x194290c",
        "0x1942910"
      ],
      "branches": [
        "0x1942528 cbz x8, #0x19425fc",
        "0x1942534 cbz x21, #0x19426d4",
        "0x19426e0 tbnz w8, #0, #0x1942790",
        "0x19426e4 tbz w8, #1, #0x194283c",
        "0x1942840 cbnz w8, #0x194284c",
        "0x1942848 tbnz w8, #1, #0x19428b4",
        "0x1942858 bl #0x19414b4",
        "0x1942860 tbz w0, #0, #0x1942874",
        "0x1942880 b.ne #0x1942898",
        "0x1942898 cbnz w19, #0x19428d4",
        "0x19428a4 b.ne #0x19428d0",
        "0x1942910 ret"
      ],
      "events": [
        "helper 0x19414b4 -> 0"
      ]
    },
    {
      "name": "error_3_preverify_0",
      "inputs": {
        "preverify_ok": 0,
        "error": 3,
        "flags": 0,
        "cert_ptr": "0x30000040",
        "blocklist_mode": "nomatch"
      },
      "return_w0": "0x1",
      "finished_at_sentinel": true,
      "uc_error": null,
      "regs_final": {
        "x0": "0x1",
        "x1": "0x30000040",
        "x19": "0x0",
        "x20": "0x0",
        "x21": "0x0",
        "x22": "0x0",
        "x23": "0x0",
        "x24": "0x0",
        "x25": "0x0",
        "x29": "0x0",
        "x30": "0x60001000",
        "sp": "0x70010000",
        "pc": "0x60001000"
      },
      "ctx_after": {
        "ac": "0x0",
        "b0": "0x0",
        "b8": "0x30000040",
        "120": "0x0",
        "124": "0x0",
        "128": "0x0"
      },
      "trace_pc_count": 130,
      "trace_pcs": [
        "0x19424d0",
        "0x19424d4",
        "0x19424d8",
        "0x19424dc",
        "0x19424e0",
        "0x19424e4",
        "0x19424e8",
        "0x19424ec",
        "0x19424f0",
        "0x19424f4",
        "0x19424f8",
        "0x19424fc",
        "0x1942500",
        "0x1942504",
        "0x1942508",
        "0x194250c",
        "0x1942510",
        "0x1942514",
        "0x1942518",
        "0x194251c",
        "0x1942520",
        "0x1942524",
        "0x1942528",
        "0x194252c",
        "0x1942530",
        "0x1942534",
        "0x1942538",
        "0x194253c",
        "0x1942540",
        "0x1942544",
        "0x1942548",
        "0x194254c",
        "0x1942550",
        "0x1942554",
        "0x1942558",
        "0x194255c",
        "0x1942560",
        "0x1942564",
        "0x1942568",
        "0x1942590",
        "0x1942594",
        "0x1942598",
        "0x194259c",
        "0x19425a0",
        "0x19425a4",
        "0x19425a8",
        "0x19425ac",
        "0x19425b0",
        "0x19425b4",
        "0x19425b8",
        "0x19425bc",
        "0x19425c0",
        "0x19425c4",
        "0x19425c8",
        "0x19425cc",
        "0x19425d0",
        "0x19425d4",
        "0x19425d8",
        "0x19425dc",
        "0x19425f0",
        "0x19425f4",
        "0x19425f8",
        "0x194262c",
        "0x1942630",
        "0x1942634",
        "0x1942638",
        "0x194263c",
        "0x1942640",
        "0x1942644",
        "0x1942648",
        "0x194264c",
        "0x1942650",
        "0x1942654",
        "0x1942658",
        "0x194265c",
        "0x1942660",
        "0x1942684",
        "0x1942688",
        "0x194268c",
        "0x19426a0",
        "0x19426a4",
        "0x19426a8",
        "0x19426ac",
        "0x19426b0",
        "0x19426b4",
        "0x19426b8",
        "0x19426bc",
        "0x19426c0",
        "0x19426d4",
        "0x19426d8",
        "0x19426dc",
        "0x19426e0",
        "0x19426e4",
        "0x194283c",
        "0x1942840",
        "0x1942844",
        "0x1942848",
        "0x194284c",
        "0x1942850",
        "0x1942854",
        "0x1942858",
        "0x194285c",
        "0x1942860",
        "0x1942874",
        "0x1942878",
        "0x194287c",
        "0x1942880",
        "0x1942898",
        "0x194289c",
        "0x19428a0",
        "0x19428a4",
        "0x19428a8",
        "0x19428ac",
        "0x19428b0",
        "0x19428d4",
        "0x19428d8",
        "0x19428dc",
        "0x19428e0",
        "0x19428e4",
        "0x19428e8",
        "0x19428ec",
        "0x19428f0",
        "0x19428f4",
        "0x19428f8",
        "0x19428fc",
        "0x1942900",
        "0x1942904",
        "0x1942908",
        "0x194290c",
        "0x1942910"
      ],
      "branches": [
        "0x1942528 cbz x8, #0x19425fc",
        "0x1942534 cbz x21, #0x19426d4",
        "0x194253c cbz w8, #0x19426d4",
        "0x1942550 bl #0x1aa0bc0",
        "0x1942560 bl #0x1aa0e00",
        "0x1942568 b.gt #0x1942590",
        "0x1942594 bl #0x1aa0e10",
        "0x19425a8 bl #0x199cde8",
        "0x19425b0 cbz x8, #0x1942604",
        "0x19425bc cbz w10, #0x1942610",
        "0x19425c4 cbz w9, #0x1942624",
        "0x19425dc b.hi #0x19425f0",
        "0x19425f0 cbz x8, #0x194261c",
        "0x19425f8 b #0x194262c",
        "0x1942638 b.eq #0x19426a8",
        "0x1942644 cbz x0, #0x1942664",
        "0x1942654 b.ne #0x1942684",
        "0x194265c bl #0x1a9d650",
        "0x1942660 cbnz w0, #0x1942684",
        "0x194268c b.eq #0x19426a0",
        "0x19426a4 b.ne #0x194263c",
        "0x19426ac cbz x22, #0x19426d4",
        "0x19426b8 b.eq #0x19426c4",
        "0x19426c0 b #0x19426d4",
        "0x19426e0 tbnz w8, #0, #0x1942790",
        "0x19426e4 tbz w8, #1, #0x194283c",
        "0x1942840 cbnz w8, #0x194284c",
        "0x1942848 tbnz w8, #1, #0x19428b4",
        "0x1942858 bl #0x19414b4",
        "0x1942860 tbz w0, #0, #0x1942874",
        "0x1942880 b.ne #0x1942898",
        "0x1942898 cbnz w19, #0x19428d4",
        "0x19428a4 b.ne #0x19428d0",
        "0x19428b0 b #0x19428d4",
        "0x1942910 ret"
      ],
      "events": [
        "helper 0x1aa0bc0 -> name 0x30000010",
        "helper 0x1aa0e00 nid=13 -> 9",
        "helper 0x1aa0e10 -> serial 0x30000100",
        "helper 0x199cde8 -> issuer object 0x40001000",
        "helper memcmp(aaaaaaaa,12345678) -> 1",
        "helper 0x19414b4 -> 0"
      ]
    },
    {
      "name": "blocklist_match_null_serial",
      "inputs": {
        "preverify_ok": 1,
        "error": 0,
        "flags": 0,
        "cert_ptr": "0x30000040",
        "blocklist_mode": "match_null_serial"
      },
      "return_w0": "0x0",
      "finished_at_sentinel": true,
      "uc_error": null,
      "regs_final": {
        "x0": "0x0",
        "x1": "0x1b716a5",
        "x19": "0x0",
        "x20": "0x0",
        "x21": "0x0",
        "x22": "0x0",
        "x23": "0x0",
        "x24": "0x0",
        "x25": "0x0",
        "x29": "0x0",
        "x30": "0x60001000",
        "sp": "0x70010000",
        "pc": "0x60001000"
      },
      "ctx_after": {
        "ac": "0x0",
        "b0": "0x1b",
        "b8": "0x30000040",
        "120": "0x1",
        "124": "0x0",
        "128": "0x0"
      },
      "trace_pc_count": 117,
      "trace_pcs": [
        "0x19424d0",
        "0x19424d4",
        "0x19424d8",
        "0x19424dc",
        "0x19424e0",
        "0x19424e4",
        "0x19424e8",
        "0x19424ec",
        "0x19424f0",
        "0x19424f4",
        "0x19424f8",
        "0x19424fc",
        "0x1942500",
        "0x1942504",
        "0x1942508",
        "0x194250c",
        "0x1942510",
        "0x1942514",
        "0x1942518",
        "0x194251c",
        "0x1942520",
        "0x1942524",
        "0x1942528",
        "0x194252c",
        "0x1942530",
        "0x1942534",
        "0x1942538",
        "0x194253c",
        "0x1942540",
        "0x1942544",
        "0x1942548",
        "0x194254c",
        "0x1942550",
        "0x1942554",
        "0x1942558",
        "0x194255c",
        "0x1942560",
        "0x1942564",
        "0x1942568",
        "0x1942590",
        "0x1942594",
        "0x1942598",
        "0x194259c",
        "0x19425a0",
        "0x19425a4",
        "0x19425a8",
        "0x19425ac",
        "0x19425b0",
        "0x19425b4",
        "0x19425b8",
        "0x19425bc",
        "0x19425c0",
        "0x19425c4",
        "0x19425c8",
        "0x19425cc",
        "0x19425d0",
        "0x19425d4",
        "0x19425d8",
        "0x19425dc",
        "0x19425f0",
        "0x19425f4",
        "0x19425f8",
        "0x194262c",
        "0x1942630",
        "0x1942634",
        "0x1942638",
        "0x194263c",
        "0x1942640",
        "0x1942644",
        "0x1942664",
        "0x1942668",
        "0x194266c",
        "0x19427a0",
        "0x19427a4",
        "0x19427a8",
        "0x19427ac",
        "0x19427b0",
        "0x19427b4",
        "0x19427b8",
        "0x19427bc",
        "0x19427c0",
        "0x19427c4",
        "0x19427c8",
        "0x19427cc",
        "0x19427d0",
        "0x19427e4",
        "0x1942804",
        "0x1942808",
        "0x19426b0",
        "0x19426b4",
        "0x19426b8",
        "0x19426bc",
        "0x19426c0",
        "0x19426d4",
        "0x19426d8",
        "0x19426dc",
        "0x19426e0",
        "0x1942790",
        "0x1942794",
        "0x1942798",
        "0x194279c",
        "0x19428d4",
        "0x19428d8",
        "0x19428dc",
        "0x19428e0",
        "0x19428e4",
        "0x19428e8",
        "0x19428ec",
        "0x19428f0",
        "0x19428f4",
        "0x19428f8",
        "0x19428fc",
        "0x1942900",
        "0x1942904",
        "0x1942908",
        "0x194290c",
        "0x1942910"
      ],
      "branches": [
        "0x1942528 cbz x8, #0x19425fc",
        "0x1942534 cbz x21, #0x19426d4",
        "0x194253c cbz w8, #0x19426d4",
        "0x1942550 bl #0x1aa0bc0",
        "0x1942560 bl #0x1aa0e00",
        "0x1942568 b.gt #0x1942590",
        "0x1942594 bl #0x1aa0e10",
        "0x19425a8 bl #0x199cde8",
        "0x19425b0 cbz x8, #0x1942604",
        "0x19425bc cbz w10, #0x1942610",
        "0x19425c4 cbz w9, #0x1942624",
        "0x19425dc b.hi #0x19425f0",
        "0x19425f0 cbz x8, #0x194261c",
        "0x19425f8 b #0x194262c",
        "0x1942638 b.eq #0x19426a8",
        "0x1942644 cbz x0, #0x1942664",
        "0x194266c b.eq #0x19427a0",
        "0x19427a0 cbz x22, #0x194292c",
        "0x19427b4 bl #0x199275c",
        "0x19427c8 bl #0x1997678",
        "0x19427d0 cbz x21, #0x19427e4",
        "0x19427e4 tbz w23, #0, #0x1942804",
        "0x1942808 b #0x19426b0",
        "0x19426b8 b.eq #0x19426c4",
        "0x19426c0 b #0x19426d4",
        "0x19426e0 tbnz w8, #0, #0x1942790",
        "0x194279c b #0x19428d4",
        "0x1942910 ret"
      ],
      "events": [
        "helper 0x1aa0bc0 -> name 0x30000010",
        "helper 0x1aa0e00 nid=13 -> 9",
        "helper 0x1aa0e10 -> serial 0x30000100",
        "helper 0x199cde8 -> issuer object 0x40001000",
        "helper 0x199275c -> result slot NULL",
        "helper 0x1997678 -> 0"
      ]
    }
  ]
}

```

---

## GLOBAL SELF-REVIEW

| Area | Status | Candidate verdict | Evidence present | Weakest point |
|---|---|---|---|---|
| Area 1 — Callback 0x19424d0 disassembly | DONE | CONFIRMED | yes — complete Capstone block, branch table, return table, script/command/raw output | Branch explanations are manual annotations over the Capstone output; helper functions beyond the callback are treated by role, not fully disassembled here. |
| Area 2 — SSL_CTX_set_verify call sites | DONE | CONFIRMED | yes — symbol/PLT/call-site scan for all four artifacts, script/command/raw output | No `core_0` call sites can be resolved because the symbol is absent there; analysis is limited to symbol/call-site resolution. |
| Area 3 — mode first set and every write | DONE | CONFIRMED — `SSL_VERIFY_NONE` (0) reachable | yes — constructor/setter/copy/getter addresses, 32-bit store scan, webkit setup, script/command/raw output | External modules outside webkit/oss are not audited; the constructor clear at `0x3c2a30` is identified as memset-like from its arguments, while the explicit zero store at `0x3c2ab8` is direct proof. |
| Area 4 — callback return handling / bad-cert acceptance | DONE | CONFIRMED — failed chain accepted when mode is 0; callback also maps error 3 to return 1 | yes — verifier callback sites, caller check, `ssl_verify_cert_chain` clamp, TLS mode-zero branches, error-string table, script/command/raw output | Full TLS handshake was not dynamically executed; error-3 production reachability depends on CRL flags not observed being set by webkit setup. |
| Area 5 — real Unicorn harness | DONE | CONFIRMED | yes — six real runs, final registers, return values, branch trace, helper events, memory state, raw JSON output | Synthetic X509/blocklist objects and stubbed helpers mean the run validates callback logic, not a full OpenSSL stack. |

DeepSeek review loop honesty note: **0 DeepSeek rounds** were completed. The mandatory loop was not available in this environment; no DeepSeek output is claimed or invented.

## Exact next step

Run the mandatory DeepSeek review on this report (currently 0 rounds) and apply any resulting correction; then upload `PHASE12_02_CERT_CALLBACK_MODE.md` through the task Upload button.
