import struct
from pz import *
# recompute handler runs (consecutive relocated text-ptr arrays)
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
hbases={}
for r in runs:
    vals=[u64(x) for x in r]
    nt=sum(1 for v in vals if in_text(v))
    if len(r)>=8 and nt>=len(r)*0.8:
        hbases[r[0]]=len(r)

xr=build_adr_xrefs()
# search .data for descriptors: u64 == some handler base, followed by u64 == its length
print("=== dispatch descriptors {table_ptr, count} in data ===")
p=DV
found=[]
while p+16<=DATA_END:
    v=u64(p)
    if v in hbases:
        cnt=u64(p+8)
        tag=""
        if cnt==hbases[v]: tag="<-- count matches len!"
        # xrefs to this descriptor slot
        xs=[hex(a) for a,k in xr.get(p,[])]
        print("desc@%#x -> table=%#x count=%d (len=%d) %s xrefs=%s"%(p,v,cnt,hbases[v],tag,xs))
        found.append((p,v,cnt))
    p+=8
