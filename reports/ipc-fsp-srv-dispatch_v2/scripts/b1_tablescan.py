import struct
from pz import *

# Decode RELR -> set of relocated 8-byte slot offsets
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

def scan(S, I, H, region_lo, region_hi, minrun=4, maxid=0x4000):
    out=[]
    B=region_lo
    while B+S<=region_hi:
        # entry0 must have reloc text ptr at H and id at I plausible
        def ent_ok(x):
            if x+S>len(IMG): return False
            if (x+H) not in slotset: return False
            h=u64(x+H)
            if not(in_text(h) and h%4==0 and h!=0): return False
            idv=u32(x+I)
            return idv<maxid
        if ent_ok(B):
            run=[]; q=B; last=-1
            while ent_ok(q):
                idv=u32(q+I); h=u64(q+H)
                if idv<last: break
                run.append((idv,h)); last=idv; q+=S
            if len(run)>=minrun:
                out.append((B,run)); B=q
            else: B+=4
        else:
            B+=4
    return out

best=[]
for S in (16,24,32,40,48):
    for I in (0,4):
        for H in (8,16,24,32):
            if H>=S: continue
            res=scan(S,I,H,DV,DATA_END)+scan(S,I,H,RV,ROD_END)
            for base,run in res:
                best.append((len(run),S,I,H,base,run))

best.sort(reverse=True, key=lambda x:x[0])
seen=set()
print("Top candidate handler tables (relaxed: reloc text-ptr at +H, ascending id at +I):")
for n,S,I,H,base,run in best[:25]:
    if base in seen: continue
    seen.add(base)
    ids=[r[0] for r in run]
    print("\nTABLE @%#x S=%d idoff=%d hoff=%d entries=%d  idrange=%d..%d"%(base,S,I,H,n,ids[0],ids[-1]))
    print("  ids:", ids[:40], ("...(+%d)"%(len(ids)-40) if len(ids)>40 else ""))
