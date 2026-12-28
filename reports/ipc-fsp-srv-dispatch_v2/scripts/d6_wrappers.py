import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
idx={i.address:k for k,i in enumerate(ins)}
E=sorted({i.operands[0].imm for i in ins if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm)})
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None

# find SFCO wrapper: reg builds 0x4F434653, then a second 32-bit const built into another reg, stored as [x8,#8] pair stp w0,w9
# Simpler: locate 'movk ...,#0x4f43' sites; within +6 instrs capture a mov/movk pair forming the 2nd word, and a 'stp w0,wN,[x8,#8]'
res=[]
for k,i in enumerate(ins):
    if i.mnemonic=='movk' and i.operands[-1].type==A.ARM64_OP_IMM and i.operands[-1].imm==0x4f43:
        # scan forward for second word build + stp
        lo=hi=None; w2=None
        for j in range(k+1,min(len(ins),k+8)):
            x=ins[j];m=x.mnemonic
            if m=='mov' and x.operands[-1].type==A.ARM64_OP_IMM: lo=x.operands[-1].imm&0xffff; loreg=x.operands[0].reg
            elif m=='movz' and x.operands[-1].type==A.ARM64_OP_IMM: lo=x.operands[-1].imm&0xffff
            elif m=='movk' and x.operands[-1].type==A.ARM64_OP_IMM and x.operands[-1].imm!=0x4f43:
                hi=x.operands[-1].imm&0xffff
            if m=='stp':
                if lo is not None and hi is not None: w2=(hi<<16)|lo
                break
        res.append((func_of(i.address), i.address, w2))

seen={}
for f,a,w2 in res:
    if f not in seen: seen[f]=(a,w2)
print("CMIF interface ProcessMessage wrappers (func -> 2nd magic word):")
for f in sorted(seen):
    a,w2=seen[f]
    print("  func %#x  (SFCO@%#x)  2ndword=%s"%(f,a,hex(w2) if w2 else '?'))
print("\ntotal distinct wrapper funcs:",len(seen))
