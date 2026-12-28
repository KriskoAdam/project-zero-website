import capstone
from pz import *

ins=text_insns()
A=capstone.arm64

# Collect compare-immediates: cmp/subs Wn,#imm  and  sub Wn,Wn,#imm ; also cmn
cmps=[]  # (addr, imm)
for i in ins:
    m=i.mnemonic
    if m in ('cmp','subs','sub','cmn') and len(i.operands)>=2:
        op=i.operands[-1]
        if op.type==A.ARM64_OP_IMM:
            v=op.imm & 0xffffffff
            if 0<=v<=0x2200:
                cmps.append((i.address,v))

# Cluster by address proximity (gap < 0x300 bytes stays in same function-ish cluster)
cmps.sort()
clusters=[]; cur=[]
for a,v in cmps:
    if cur and a-cur[-1][0] > 0x300:
        clusters.append(cur); cur=[]
    cur.append((a,v))
if cur: clusters.append(cur)

# score clusters by number of DISTINCT immediates and spread
scored=[]
for c in clusters:
    vals=sorted(set(v for a,v in c))
    if len(vals)<8: continue
    scored.append((len(vals), c[0][0], c[-1][0], vals))
scored.sort(reverse=True)
print("Top switch-like clusters (distinct cmp-imm in 0..0x2200):")
for n,lo,hi,vals in scored[:15]:
    print("\n cluster %#x..%#x  distinct=%d"%(lo,hi,n))
    print("   vals:", vals[:60], ("...(+%d)"%(len(vals)-60) if len(vals)>60 else ""))
