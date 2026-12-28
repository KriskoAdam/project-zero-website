import capstone
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
W4=A.ARM64_REG_W4
# collect cmp/subs/sub on w4 (cmd_id) with immediate
pts=[]
for i in ins:
    if i.mnemonic in ('cmp','subs','sub') and len(i.operands)>=2:
        if i.operands[0].reg==W4 or (len(i.operands)>=2 and i.operands[1].reg==W4):
            op=i.operands[-1]
            if op.type==A.ARM64_OP_IMM and 0<=op.imm<=0x2200:
                pts.append((i.address,i.mnemonic,op.imm))
pts.sort()
# cluster by proximity <0x200
clusters=[];cur=[]
for a,m,v in pts:
    if cur and a-cur[-1][0]>0x200: clusters.append(cur);cur=[]
    cur.append((a,m,v))
if cur: clusters.append(cur)
print("w4-keyed dispatch clusters (cmd_id switches):")
for c in clusters:
    vals=sorted(set(v for a,m,v in c))
    if len(vals)<2: continue
    if len(vals)>40: tag='BIG'
    else: tag=''
    print("  @%#x..%#x  %s vals=%s"%(c[0][0],c[-1][0],tag,vals[:30]))
