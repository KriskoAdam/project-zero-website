import struct
from pz import *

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

def verok(v):
    # Horizon packed version: 0 (any) up to ~ (major<<16)|(minor<<8)|micro; or 0xffffffff sentinel
    if v==0xffffffff: return True
    if v==0: return True
    maj=(v>>16)&0xffff; mn=(v>>8)&0xff; mc=v&0xff
    return v< 0x300000 and maj<=40

def scan(S, idoff, hoff, lo, hi):
    out=[]; B=lo
    def ent_ok(x, want_hi_sentinel=False):
        if x+S>len(IMG): return False
        if (x+hoff) not in slotset: return False
        h=u64(x+hoff)
        if not(in_text(h) and h%4==0 and h!=0): return False
        vlo=u32(x); vhi=u32(x+4); cid=u32(x+idoff)
        if not(verok(vlo) and verok(vhi)): return False
        if cid>=0x10000: return False
        return True
    while B+S<=hi:
        if ent_ok(B):
            run=[]; q=B; last=-1
            while ent_ok(q):
                cid=u32(q+idoff); h=u64(q+hoff); vlo=u32(q); vhi=u32(q+4)
                if cid<last: break
                run.append((cid,h,vlo,vhi)); last=cid; q+=S
            if len(run)>=3:
                out.append((B,run)); B=q
            else: B+=4
        else: B+=4
    return out

xr=build_adr_xrefs()
def xrefs_to(va): return [hex(pc) for pc,k in xr.get(va,[])][:6]

for S,idoff,hoff in [(24,8,16),(32,8,16),(32,8,24),(24,8,16),(40,8,16),(16,8,0)]:
    res=scan(S,idoff,hoff,DV,DATA_END)+scan(S,idoff,hoff,RV,ROD_END)
    res=[r for r in res if len(r[1])>=4]
    if not res: continue
    print("\n===== layout stride=%d idoff=%d hoff=%d : %d tables ====="%(S,idoff,hoff,len(res)))
    for base,run in sorted(res,key=lambda x:-len(x[1]))[:40]:
        ids=[r[0] for r in run]
        vhis=set(hex(r[3]) for r in run)
        print(" TBL @%#x n=%d ids=%s vhi=%s xref=%s"%(base,len(run),ids[:30],vhis if len(vhis)<=3 else 'mixed',xrefs_to(base)))
