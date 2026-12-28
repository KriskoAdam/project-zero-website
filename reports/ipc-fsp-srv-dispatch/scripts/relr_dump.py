import struct, json
from pz import u64 as PU64, in_text, seg, cstr, TV,TEXT_END,RV,ROD_END,DV,DATA_END, IMG
# decode RELR from image
D=r"C:\Users\ruben.torres\AppData\Local\Temp\claude\s\516622331833\scratchpad\fs"
relr=0x1e1058; relrsz=0x430
def u64(o): return struct.unpack_from('<Q',IMG,o)[0]
slots=[]
where=0
p=relr
while p < relr+relrsz:
    e=u64(p); p+=8
    if (e & 1)==0:
        where=e; slots.append(where); where+=8
    else:
        bits=e>>1; q=where
        while bits:
            if bits & 1: slots.append(q)
            q+=8; bits>>=1
        where += 63*8
slots=sorted(set(slots))
print("total relocated slots:",len(slots))
print("range: %#x .. %#x"%(slots[0],slots[-1]))
# group into consecutive runs (step 8)
runs=[]; cur=[slots[0]]
for s in slots[1:]:
    if s==cur[-1]+8: cur.append(s)
    else: runs.append(cur); cur=[s]
runs.append(cur)
runs.sort(key=len,reverse=True)
print("\nlargest consecutive pointer runs:")
for r in runs[:20]:
    vals=[u64(x) for x in r]
    ntext=sum(1 for v in vals if in_text(v))
    print("run @%#x len=%d  text_ptrs=%d  first=%#x(%s) last=%#x(%s)"%(r[0],len(r),ntext,vals[0],seg(vals[0]),vals[-1],seg(vals[-1])))
