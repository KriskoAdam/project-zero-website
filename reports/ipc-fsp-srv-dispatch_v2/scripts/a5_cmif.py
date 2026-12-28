import struct, json
from pz import *
# relocated slots
relr=0x1e1058; relrsz=0x430
slots=[]; where=0; p=relr
while p<relr+relrsz:
    e=u64(p); p+=8
    if (e&1)==0: where=e; slots.append(where); where+=8
    else:
        bits=e>>1; q=where
        while bits:
            if bits&1: slots.append(q)
            q+=8; bits>>=1
        where+=63*8
slotset=set(slots)

def u32(o): return struct.unpack_from('<I',IMG,o)[0]

# CMIF entry candidate: at base B (16-aligned-ish): id=u32(B), pad=u32(B+4)==0, handler=u64(B+8) in text and B+8 is relocated
def is_entry(B):
    if B+16>len(IMG): return False
    if u32(B+4)!=0: return False
    h=u64(B+8)
    if not(in_text(h) and h%4==0 and h!=0): return False
    if (B+8) not in slotset: return False
    idv=u32(B)
    if idv>=0x100000: return False
    return True

# scan data for runs of entries stride 16, non-decreasing ids
tables=[]
B=DV
while B+16<=DATA_END:
    if is_entry(B):
        run=[]; q=B; last=-1
        while q+16<=DATA_END and is_entry(q):
            idv=u32(q); h=u64(q+8)
            if idv<last: break
            run.append((idv,h)); last=idv; q+=16
        if len(run)>=3:
            tables.append((B,run)); B=q
        else: B+=16
    else:
        B+=4

xr=build_adr_xrefs()
def xrefs_to(va): return [hex(pc) for pc,k in xr.get(va,[])]
print("CMIF {id,0,handler} tables found:",len(tables))
for base,run in sorted(tables,key=lambda x:-len(x[1])):
    ids=[r[0] for r in run]
    print("\nTABLE @%#x entries=%d ids=%d..%d xrefs=%s"%(base,len(run),ids[0],ids[-1],xrefs_to(base)))
    print("  ids:",ids)
