import capstone,struct
from pz import *
ins=text_insns()
A=capstone.arm64
# thunk function entries (bl targets containing SFCI/SFCO)
entries=set()
for i in ins:
    if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm):
        entries.add(i.operands[0].imm)
import bisect
E=sorted(entries)
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None
reg={}; thunkf=set()
for i in ins:
    m=i.mnemonic
    if m=='mov' and len(i.operands)==2 and i.operands[1].type==A.ARM64_OP_IMM: reg[i.operands[0].reg]=i.operands[1].imm&0xffffffff
    elif m=='movk' and i.operands[1].type==A.ARM64_OP_IMM:
        rd=i.operands[0].reg; sh=i.operands[1].shift.value if hasattr(i.operands[1],'shift') else 0
        reg[rd]=((reg.get(rd,0)&~(0xffff<<sh))|((i.operands[1].imm&0xffff)<<sh))&0xffffffff
        if reg[rd] in (0x49434653,0x4f434653):
            f=func_of(i.address)
            if f: thunkf.add(f)

# search whole image for u64 == each thunk entry (i.e., thunk address stored as a pointer in a table/vtable)
allslots={}
for off in range(0,len(IMG)-8,4):
    pass
# too slow; instead scan 8-aligned in data+rodata+textend
ptr_hits={}
for lo,hi in [(DV,DATA_END),(RV,ROD_END),(0x1d0000,0x1e02a4)]:
    for off in range(lo,hi-8,4):
        v=u64(off)
        if v in thunkf:
            ptr_hits.setdefault(v,[]).append(off)
print("thunk functions:",len(thunkf))
print("thunk entries referenced by a stored pointer (vtable/table slot):",len(ptr_hits))
for t in sorted(ptr_hits):
    print("  thunk %#x referenced @ %s"%(t,[hex(x)+'('+seg(x)+')' for x in ptr_hits[t][:4]]))
