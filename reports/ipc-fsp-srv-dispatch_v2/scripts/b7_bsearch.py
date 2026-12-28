import capstone
from pz import *
ins=text_insns()
A=capstone.arm64
byaddr={i.address:i for i in ins}
idx={i.address:k for k,i in enumerate(ins)}

CC=('b.eq','b.ne','b.lo','b.hi','b.ls','b.hs','b.lt','b.gt','b.le','b.ge','cbz','cbnz')
# find cmp/subs wR,#imm  where the NEXT instruction is a conditional branch
pairs=[]  # (addr, reg, imm)
for k,i in enumerate(ins):
    if i.mnemonic in ('cmp','subs') and len(i.operands)>=2 and i.operands[-1].type==A.ARM64_OP_IMM:
        reg=i.operands[0].reg
        imm=i.operands[-1].imm & 0xffffffff
        if k+1<len(ins) and ins[k+1].mnemonic in CC and 0<=imm<=0x3000:
            pairs.append((i.address,reg,imm))

# cluster by address proximity <=0x500
pairs.sort()
clusters=[];cur=[]
for a,r,v in pairs:
    if cur and a-cur[-1][0]>0x500: clusters.append(cur);cur=[]
    cur.append((a,r,v))
if cur:clusters.append(cur)

scored=[]
for c in clusters:
    vals=sorted(set(v for a,r,v in c))
    if len(vals)<10:continue
    hi=max(vals)
    scored.append((len(vals),c[0][0],c[-1][0],hi,vals))
scored.sort(reverse=True)
print("switch/binary-search dispatchers (cmp+cond-branch chains):")
for n,lo,hiaddr,hival,vals in scored[:12]:
    print("\n FUNC ~%#x..%#x  distinct_ids=%d  maxid=%d"%(lo,hiaddr,n,hival))
    print("   ids:",vals)
