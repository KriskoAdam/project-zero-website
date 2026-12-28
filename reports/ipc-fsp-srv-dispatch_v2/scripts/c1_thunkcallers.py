import capstone
from pz import *
ins=text_insns()
A=capstone.arm64
byaddr={i.address:k for k,i in enumerate(ins)}

# Thunk region of interest (two biggest blocks + margin)
LO,HI=0x49000,0x56000

# All bl/b branches whose target lands in [LO,HI]
callers=[]  # (src, target)
for i in ins:
    if i.mnemonic in ('bl','b') and i.operands and i.operands[0].type==A.ARM64_OP_IMM:
        t=i.operands[0].imm
        if LO<=t<HI:
            callers.append((i.address,t,i.mnemonic))

# group callers by SOURCE proximity (<0x1000) => candidate dispatcher functions
callers.sort()
groups=[]; cur=[]
for s,t,m in callers:
    if cur and s-cur[-1][0]>0x1000: groups.append(cur); cur=[]
    cur.append((s,t,m))
if cur: groups.append(cur)

# score by distinct targets; exclude groups that are INSIDE the thunk region (intra-block)
scored=[]
for g in groups:
    srclo=g[0][0]; srchi=g[-1][0]
    tgts=sorted(set(t for s,t,m in g))
    inside = LO<=srclo<HI
    scored.append((len(tgts),srclo,srchi,inside,tgts,g))
scored.sort(reverse=True)
print("candidate dispatcher source-clusters branching into thunk region [%#x,%#x):"%(LO,HI))
for n,slo,shi,inside,tgts,g in scored[:12]:
    print("\n src %#x..%#x  distinct_targets=%d  inside_region=%s"%(slo,shi,n,inside))
    print("   targets:",[hex(t) for t in tgts[:20]], ("...(+%d)"%(len(tgts)-20) if len(tgts)>20 else ""))
