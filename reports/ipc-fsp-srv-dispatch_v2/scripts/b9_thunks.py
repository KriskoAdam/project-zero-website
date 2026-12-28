import capstone
from pz import *
ins=text_insns()
A=capstone.arm64
# addresses where SFCI (0x49434653) is fully formed in a register (reuse b2 logic, minimal)
reg_imm={}; sfci=[]
for i in ins:
    m=i.mnemonic
    if m=='mov' and len(i.operands)==2 and i.operands[1].type==A.ARM64_OP_IMM:
        reg_imm[i.operands[0].reg]=i.operands[1].imm & 0xffffffff
    elif m=='movk' and len(i.operands)>=2 and i.operands[1].type==A.ARM64_OP_IMM:
        rd=i.operands[0].reg; shift=i.operands[1].shift.value if hasattr(i.operands[1],'shift') else 0
        cur=reg_imm.get(rd,0)
        reg_imm[rd]=((cur & ~(0xffff<<shift))|((i.operands[1].imm&0xffff)<<shift))&0xffffffff
        if reg_imm[rd]==0x49434653: sfci.append(i.address)

# group SFCI addrs into functions: new function when gap>0x60 from previous SFCI (each thunk ~0x100-0x400)
sfci.sort()
# count thunks = count of SFCI occurrences grouped so multiple SFCI within same func count once (gap<0x60)
thunks=[]; last=-1
for a in sfci:
    if a-last>0x60: thunks.append(a)
    last=a
print("total SFCI-constructions:",len(sfci),"  distinct handler-thunks (gap>0x60):",len(thunks))

# contiguous handler regions: group thunks with gap<0x600 into a region
regions=[]; cur=[thunks[0]]
for a in thunks[1:]:
    if a-cur[-1]>0x600: regions.append(cur); cur=[a]
    else: cur.append(a)
regions.append(cur)
regions=[r for r in regions]
print("\nhandler-thunk regions (contiguous blocks of command marshallers):")
for r in sorted(regions,key=lambda x:-len(x)):
    if len(r)>=4:
        print("  region %#x .. %#x : %d thunks"%(r[0],r[-1],len(r)))
