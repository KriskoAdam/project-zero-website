import capstone
from pz import *

# Find construction of 0x49434653 ('SFCI') and 0x4f434653 ('SFCO') and 'SFCO'/'SFCI' bytes.
ins=text_insns()
# Track per-register partial immediates from mov/movk
TARGETS={0x49434653:'SFCI',0x4f434653:'SFCO',0x4653:'FS?',0x4943:'IC',0x4f43:'OC'}
reg_imm={}
hits=[]
for i in ins:
    m=i.mnemonic
    if m=='mov' and len(i.operands)==2 and i.operands[1].type==capstone.arm64.ARM64_OP_IMM:
        rd=i.operands[0].reg; reg_imm[rd]=i.operands[1].imm & 0xffffffff
        if reg_imm[rd] in (0x49434653,0x4f434653):
            hits.append((i.address,m,reg_imm[rd]))
    elif m=='movk' and len(i.operands)>=2 and i.operands[1].type==capstone.arm64.ARM64_OP_IMM:
        rd=i.operands[0].reg
        sh=0
        if len(i.operands)==3 and i.operands[2].type==capstone.arm64.ARM64_OP_IMM:
            # shift operand encoded as imm (lsl amount) in capstone via shift
            pass
        # capstone exposes shift in operand .shift
        shift=i.operands[1].shift.value if hasattr(i.operands[1],'shift') else 0
        cur=reg_imm.get(rd,0)
        val=(cur & ~(0xffff<<shift)) | ((i.operands[1].imm & 0xffff)<<shift)
        reg_imm[rd]=val & 0xffffffff
        if reg_imm[rd] in (0x49434653,0x4f434653):
            hits.append((i.address,'movk->'+hex(reg_imm[rd]),reg_imm[rd]))
    elif m in ('cmp','subs','sub','eor','movz') :
        for op in i.operands:
            if op.type==capstone.arm64.ARM64_OP_IMM and (op.imm & 0xffffffff) in (0x49434653,0x4f434653):
                hits.append((i.address,m+' imm',op.imm&0xffffffff))

print("magic-constant hits in .text:")
for a,k,v in hits:
    print("  %#08x  %s  %#x '%s'"%(a,k,v,TARGETS.get(v,'?')))

# Also find raw 'SFCI'/'SFCO' byte occurrences across whole image
for magic in (b'SFCI',b'SFCO',b'SFCO',b'CMIF'):
    o=0; locs=[]
    while True:
        o=IMG.find(magic,o)
        if o<0: break
        locs.append(o); o+=1
    print("bytes %r at:"%magic, [hex(x)+'('+seg(x)+')' for x in locs[:20]])
