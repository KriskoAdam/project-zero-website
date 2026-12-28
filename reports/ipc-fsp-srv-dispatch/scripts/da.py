import sys
from pz import *
import capstone
start=int(sys.argv[1],16); end=int(sys.argv[2],16)
ins=text_insns()
# index by address
byaddr={i.address:i for i in ins}
pages={}
a=start
# build quick list in range
rng=[i for i in ins if start<=i.address<end]
for i in rng:
    note=""
    m=i.mnemonic
    if m=='adrp':
        pages[i.operands[0].reg]=i.operands[1].imm
    elif m=='add' and len(i.operands)==3 and i.operands[2].type==capstone.arm64.ARM64_OP_IMM:
        rn=i.operands[1].reg
        if pages.get(rn) is not None:
            tgt=pages[rn]+i.operands[2].imm
            s=seg(tgt)
            if s in ('rodata','data'):
                note="; =%#x %s %r"%(tgt,s,cstr(tgt,48) if s=='rodata' else hex(u64(tgt)) if (tgt%8==0 and tgt+8<=len(IMG)) else '')
            else:
                note="; =%#x"%tgt
            pages[i.operands[0].reg]=None
    elif m in ('ldr','ldrb','ldrsw') and len(i.operands)==2 and i.operands[1].type==capstone.arm64.ARM64_OP_MEM:
        rn=i.operands[1].mem.base
        if rn in pages and pages[rn] is not None:
            tgt=pages[rn]+i.operands[1].mem.disp
            note="; =[%#x] %s"%(tgt,seg(tgt))
            if seg(tgt) in ('data','rodata') and tgt%8==0 and tgt+8<=len(IMG):
                note+=" ->%#x"%u64(tgt)
    elif m in ('bl','b') and i.operands and i.operands[0].type==capstone.arm64.ARM64_OP_IMM:
        tgt=i.operands[0].imm
        note="; -> sub_%x"%tgt
    print("%#08x  %-7s %-30s%s"%(i.address,m,i.op_str,note))
