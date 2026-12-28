import struct
from pz import *
def u32(o): return struct.unpack_from('<I',IMG,o)[0]
# relocated set
relr=0x1e1058; relrsz=0x430
rset=set(); where=0; p=relr
while p<relr+relrsz:
    e=u64(p); p+=8
    if (e&1)==0: where=e; rset.add(where); where+=8
    else:
        bits=e>>1; q=where
        while bits:
            if bits&1: rset.add(q)
            q+=8; bits>>=1
        where+=63*8

def scan(stride, id_off, segrange, segname):
    base,end=segrange
    out=[]
    p=base
    while p+stride<=end:
        # start run
        run=[]; q=p; last=-1
        while q+stride<=end:
            idv=u32(q+id_off)
            if idv>last and idv<0x2000:
                run.append((q,idv)); last=idv; q+=stride
            else: break
        if len(run)>=6:
            # find a stride-offset that holds a text pointer (relocated) consistently
            ptroffs=[]
            for off8 in range(0,stride,8):
                ok=sum(1 for (qq,_) in run if (qq+off8) in rset and in_text(u64(qq+off8)))
                if ok>=len(run)-1: ptroffs.append(off8)
            if ptroffs:
                out.append((p,stride,id_off,ptroffs,run))
                p=q; continue
        p+=4
    return out

xr=build_adr_xrefs()
def xrefs_to(va): return [hex(a) for a,k in xr.get(va,[])]

allres=[]
for stride in (16,24,32,40,48):
    for id_off in (0,4,8):
        for segr,segn in [((DV,DATA_END),'data'),((RV,ROD_END),'rodata')]:
            allres += [(segn,)+r for r in scan(stride,id_off,segr,segn)]
print("candidate CMIF meta arrays:",len(allres))
for segn,base,stride,id_off,ptroffs,run in sorted(allres,key=lambda x:-len(x[5])):
    ids=[i for _,i in run]
    print("\n%s @%#x stride=%d id_off=%d ptr_off=%s entries=%d ids=%s..%s xrefs=%s"%(segn,base,stride,id_off,ptroffs,len(run),ids[0],ids[-1],xrefs_to(base)))
    print("  ids:",ids)
