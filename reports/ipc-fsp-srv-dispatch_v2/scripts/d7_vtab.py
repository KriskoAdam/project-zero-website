import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
E=sorted({i.operands[0].imm for i in ins if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm)})
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None

def dump_vtab(name,va,n=12):
    print("\n%s vtable @%#x:"%(name,va))
    for s in range(n):
        p=u64(va+s*8)
        tag=''
        if in_text(p):
            fo=func_of(p); tag=' func_%s'%(hex(fo) if fo else '?')
        print("  [%2d] %#06x -> %#x (%s)%s"%(s,s*8,p,seg(p),tag))

dump_vtab("fsp-srv-obj primary",0x24a468,4)
dump_vtab("fsp-srv-obj @+0xa0 (0x24a508)",0x24a508,2)

# xrefs (adrp+add) to the 3 port name strings and fsp-pr manager 0xeecbb8
targets={0x1e2dd1:'fsp-srv',0x1e2dd9:'fsp-pr',0x1e2de0:'fsp-ldr',0xeecbb8:'mgr_eecbb8'}
pages={}
print("\n=== adrp/add xrefs ===")
for k,i in enumerate(ins):
    if i.mnemonic=='adrp': pages[(i.operands[0].reg)]=i.operands[1].imm
    elif i.mnemonic=='add' and len(i.operands)==3 and i.operands[2].type==A.ARM64_OP_IMM and i.operands[1].reg in pages:
        t=pages[i.operands[1].reg]+i.operands[2].imm
        if t in targets: print("  %#x -> %s (%#x)"%(i.address,targets[t],t))
