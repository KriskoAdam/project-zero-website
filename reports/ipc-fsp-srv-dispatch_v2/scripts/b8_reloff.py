import struct
from pz import *
def u32(o): return struct.unpack_from('<I',IMG,o)[0]

def scan(S, idoff, hoff, lo, hi, minrun=5):
    out=[]; B=lo
    def ok(x):
        if x+S>len(IMG): return False
        h=u32(x+hoff)
        if not(in_text(h) and h%4==0 and h!=0): return False
        cid=u32(x+idoff)
        return cid<0x3000
    while B+S<=hi:
        if ok(B):
            run=[]; q=B; last=-1
            while ok(q):
                cid=u32(q+idoff); h=u32(q+hoff)
                if cid<=last: break   # strictly ascending
                run.append((cid,h)); last=cid; q+=S
            if len(run)>=minrun: out.append((B,run)); B=q
            else: B+=4
        else: B+=4
    return out

for S,idoff,hoff in [(8,0,4),(8,4,0),(16,0,8),(16,0,12),(12,0,8),(12,0,4)]:
    res=scan(S,idoff,hoff,DV,DATA_END)+scan(S,idoff,hoff,RV,ROD_END)+scan(S,idoff,hoff,TV,0x1e1000)
    res=[r for r in res if len(r[1])>=5]
    if not res: continue
    print("\n==== stride=%d idoff=%d hoff=%d : %d tables ===="%(S,idoff,hoff,len(res)))
    for base,run in sorted(res,key=lambda x:-len(x[1]))[:15]:
        ids=[r[0] for r in run]
        print(" TBL @%#x(%s) n=%d ids=%s"%(base,seg(base),len(run),ids[:40]))
