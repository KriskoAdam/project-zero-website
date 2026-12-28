import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
E=sorted({i.operands[0].imm for i in ins if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm)})
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None

# which function contains fsp-srv wrapper 0x54c0 and dispatcher 0x5580
print("func(0x54c0)=%#x  func(0x5580)=%#x"%(func_of(0x54c0),func_of(0x5580)))

# find data pointers (vtable slots) to the fsp-srv wrapper-function entry
wf=func_of(0x54c0)
hits=[off for lo,hi in [(DV,DATA_END),(RV,ROD_END)] for off in range(lo,hi-8,4) if u64(off)==wf]
print("vtable slots referencing fsp-srv dispatcher-wrapper %#x:"%wf, [hex(x) for x in hits])

# For each such vtable slot, the vtable is the server object's; the OTHER two ports' objects have analogous slot.
# Dump neighborhood of each hit to find sibling dispatcher pointers (other interfaces).
for h in hits:
    print("\n vtable near %#x (slot -1..+6):"%h)
    for d in range(-8,56,8):
        va=h+d
        v=u64(va)
        extra=''
        if in_text(v): extra='  func(%#x)'%func_of(v)
        print("   %#x: %#x (%s)%s"%(va,v,seg(v),extra))
