import struct, re
path=r"C:\Users\<removed>\AppData\Local\Temp\claude\s\372654841673\scratchpad\webkit_c0_236.nro"
d=open(path,'rb').read()
names=[b"ISO-2022-JP",b"Shift_JIS",b"EUC-JP",b"EUC-KR",b"Big5",b"GBK",b"gb18030",b"windows-1252",b"UTF-8",b"UTF-16",b"ISO-8859-1",b"KOI8-R",b"windows-1251"]
locs={}
for nm in names:
    idxs=[m.start() for m in re.finditer(re.escape(nm+b"\x00"), d)]
    locs[nm.decode()]=idxs[:6]
for k,v in locs.items():
    print(f"{k:14} -> {[hex(x) for x in v]}")
# Try to find a table of {u64 ptr-to-name, ...} near these. Print 64 bytes of context around first ISO-2022-JP as hex and around pointers to it.
iso=locs['ISO-2022-JP'][0] if locs['ISO-2022-JP'] else None
print("\nISO-2022-JP string VA", hex(iso) if iso else None)
if iso is not None:
    # search for 8-byte little-endian pointers equal to iso (NRO base 0 => VA==offset)
    needle=struct.pack('<Q', iso)
    refs=[m.start() for m in re.finditer(re.escape(needle), d)]
    print("pointer refs to ISO-2022-JP string:", [hex(x) for x in refs[:10]])
    for r in refs[:4]:
        ctx=d[r-16:r+32]
        print(f"  @{hex(r)}: "+" ".join(f"{b:02x}" for b in ctx))
