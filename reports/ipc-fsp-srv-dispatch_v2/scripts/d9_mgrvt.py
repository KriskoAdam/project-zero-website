import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
E=sorted({i.operands[0].imm for i in ins if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm)})
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None
def fh(a):
    f=func_of(a); return hex(f) if f else '?'
def dump(name,va,n=20):
    print("\n%s @%#x:"%(name,va))
    for s in range(n):
        p=u64(va+s*8)
        t=(' ->f%s'%fh(p)) if in_text(p) else (' (%s)'%seg(p))
        print("  [%2d] %#x%s"%(s,p,t))
dump("Manager A vtable",0x24a468)
dump("Manager B vtable",0x24a548)
