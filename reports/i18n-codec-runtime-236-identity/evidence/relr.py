import struct, re
path=r"C:\Users\<removed>\AppData\Local\Temp\claude\s\372654841673\scratchpad\webkit_c0_236.nro"
d=open(path,'rb').read()
mod0=struct.unpack_from('<I',d,4)[0]
dyn=mod0+struct.unpack_from('<i',d,mod0+4)[0]
dt={}
p=dyn
while True:
    tag,val=struct.unpack_from('<qQ',d,p); p+=16
    if tag==0: break
    dt.setdefault(tag,[]).append(val)
for k in sorted(dt):
    print("tag",k,hex(k),"=",[hex(x) for x in dt[k]])
# histogram RELA types
RELA=dt.get(7,[None])[0]; RELASZ=dt.get(8,[0])[0]
from collections import Counter
c=Counter()
if RELA:
    for q in range(RELA,RELA+RELASZ,24):
        r_off,r_info,r_add=struct.unpack_from('<QQq',d,q)
        c[r_info&0xffffffff]+=1
print("RELA type histogram:",dict(c))

# DT_RELR=36, DT_RELRSZ=35, DT_RELRENT=37
RELR=dt.get(36,[None])[0]; RELRSZ=dt.get(35,[0])[0]
print("RELR",hex(RELR) if RELR else None,"size",RELRSZ)
targets=[]
if RELR:
    base=0
    i=RELR
    while i<RELR+RELRSZ:
        e=struct.unpack_from('<Q',d,i)[0]; i+=8
        if e&1==0:
            base=e
            targets.append(e)
            base+=8
        else:
            bits=e>>1
            addr=base
            j=0
            while bits:
                if bits&1:
                    targets.append(addr+j*8)
                bits>>=1; j+=1
            base+=63*8
    print("RELR decoded target slots:",len(targets))
    # read pointer value stored at each target (addend-style: the slot holds the VA)
    names=[b"ISO-2022-JP",b"Shift_JIS",b"EUC-JP",b"EUC-KR",b"GBK",b"UTF-8",b"UTF-16LE",b"UTF-16BE",b"UTF-16",b"ISO-8859-1",b"windows-1252",b"US-ASCII",b"Big5",b"gb18030"]
    strset={}
    for nm in names:
        for m in re.finditer(re.escape(nm+b"\x00"),d):
            strset[m.start()]=nm.decode()
    hits=[]
    for t in targets:
        if t+8<=len(d):
            v=struct.unpack_from('<Q',d,t)[0]
            if v in strset:
                hits.append((t,v,strset[v]))
    print("RELR slots pointing at charset names:",len(hits))
    for t,v,nm in sorted(hits)[:40]:
        ctx=d[t:t+24]
        print(f"  slot@{t:#08x} -> {nm:14} bytes:"+" ".join(f"{b:02x}" for b in ctx))
