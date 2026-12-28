import struct, json
from pz import *
# relocated slots -> handler runs (recompute)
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
slots=sorted(set(slots))
runs=[]; cur=[slots[0]]
for s in slots[1:]:
    if s==cur[-1]+8: cur.append(s)
    else: runs.append(cur); cur=[s]
runs.append(cur)
# handler runs: mostly text pointers, len>=8
hruns=[]
for r in runs:
    vals=[u64(x) for x in r]
    nt=sum(1 for v in vals if in_text(v))
    if len(r)>=8 and nt>=len(r)*0.8:
        hruns.append((r[0],len(r),nt))
hruns.sort(key=lambda x:-x[1])

# find sorted-u32 ascending runs in rodata (candidate cmd_id arrays)
def find_id_runs(minlen=8):
    res=[]
    base=RV; end=ROD_END
    p=base
    while p+4<=end:
        run=[struct.unpack_from('<I',IMG,p)[0]]
        q=p+4
        while q+4<=end:
            v=struct.unpack_from('<I',IMG,q)[0]
            if v>run[-1] and v-run[-1]<0x4000 and v<0x100000:
                run.append(v); q+=4
            else: break
        if len(run)>=minlen:
            res.append((p,run)); p=q
        else:
            p+=4
    return res
idruns=find_id_runs(8)

xr=build_adr_xrefs()
def xrefs_to(va): return [hex(pc) for pc,k in xr.get(va,[])]

print("=== handler runs (data, ptr->text) ===")
for base,ln,nt in hruns:
    print("H @%#x len=%d text=%d  xrefs=%s"%(base,ln,nt,xrefs_to(base)))

print("\n=== cmd_id u32 runs (rodata), len>=8 ===")
for base,run in sorted(idruns,key=lambda x:-len(x[1])):
    print("ID @%#x len=%d ids=%d..%d  xrefs=%s  head=%s"%(base,len(run),run[0],run[-1],xrefs_to(base),run[:8]))

# correlate: handler run length == id run length
print("\n=== length correlation (handler_len == id_len) ===")
idbylen={}
for b,run in idruns: idbylen.setdefault(len(run),[]).append((b,run))
for base,ln,nt in hruns:
    matches=idbylen.get(ln,[])
    print("H@%#x len=%d -> id arrays same len: %s"%(base,ln,[hex(b) for b,_ in matches]))
