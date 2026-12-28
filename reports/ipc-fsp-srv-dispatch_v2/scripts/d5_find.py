import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
W4=A.ARM64_REG_W4

# 1) find any instruction referencing cmd 256 on w4 (sub/cmp w4,#0x100) -> IProgramRegistry hint
print("=== w4 vs 0x100 (256) sites ===")
for i in ins:
    if i.mnemonic in ('cmp','subs','sub') and i.operands[0].reg==W4 and i.operands[-1].type==A.ARM64_OP_IMM and i.operands[-1].imm in (0x100,0xff,0x101):
        print("  %#x %s %s"%(i.address,i.mnemonic,i.op_str))

# 2) jump-table dispatchers: br preceded by (mov w8,w4 | sub w8,w4,#k), adrp/add idx rodata, cmp bound, ldrb
E=sorted({i.operands[0].imm for i in ins if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm)})
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None

print("\n=== jump-table dispatchers (true bias/bound) ===")
for k,i in enumerate(ins):
    if i.mnemonic!='br': continue
    bias=None;bound=None;idxtab=None;tramp=None;uses_w4=False
    pages={}
    for j in range(max(0,k-16),k):
        x=ins[j];m=x.mnemonic
        if m=='adrp': pages[x.operands[0].reg]=x.operands[1].imm
        elif m=='add' and len(x.operands)==3 and x.operands[2].type==A.ARM64_OP_IMM and x.operands[1].reg in pages:
            t=pages[x.operands[1].reg]+x.operands[2].imm
            if RV<=t<ROD_END: idxtab=t
        elif m=='adr': tramp=x.operands[1].imm
        elif m in ('cmp','subs') and x.operands[-1].type==A.ARM64_OP_IMM: bound=x.operands[-1].imm
        elif m=='mov' and x.operands[0].reg!=x.operands[-1].reg and getattr(x.operands[-1],'reg',None)==W4: bias=0;uses_w4=True
        elif m=='sub' and len(x.operands)==3 and x.operands[1].reg==W4 and x.operands[2].type==A.ARM64_OP_IMM: bias=x.operands[2].imm;uses_w4=True
    if idxtab and tramp and bound is not None and bias is not None:
        print("  BR@%#x func=%#x bias=%d bound=%d idx=%#x tramp=%#x"%(i.address,func_of(i.address),bias,bound,idxtab,tramp))
