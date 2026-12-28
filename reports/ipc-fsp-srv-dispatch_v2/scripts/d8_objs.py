import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
E=sorted({i.operands[0].imm for i in ins if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm)})
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None

# find all vtable candidates in .data: an 8-aligned slot sequence whose entries point to text; collect vtable start addrs that have an sf-dispatch (a slot pointing into a func that reaches a 'br' jumptable or writes SFCO)
# Simpler: for each distinct .data address V loaded via adrp+add in code and stored to an object ([xN] at offset 0), treat as vtable; print V and its slot0/slot1 funcs.
pages={}
cands=set()
for k,i in enumerate(ins):
    if i.mnemonic=='adrp': pages[i.operands[0].reg]=i.operands[1].imm
    elif i.mnemonic=='add' and len(i.operands)==3 and i.operands[2].type==A.ARM64_OP_IMM and i.operands[1].reg in pages:
        t=pages[i.operands[1].reg]+i.operands[2].imm
        if DV<=t<DATA_END and in_text(u64(t)) and in_text(u64(t+8)):
            cands.add(t)
print("root/object vtables (loaded in code, slot0&1 ->text): %d"%len(cands))
# the sf-interface dispatch vtable: slot entries point into the 0x5580/0x138a0/... dispatcher clusters.
disp_funcs={0x53e0,0x5580,0x138a0,0x18ad0,0x1a2e0,0x1be10,0x1ecb0}
rows=[]
for v in sorted(cands):
    slots=[u64(v+8*s) for s in range(4)]
    fns=[func_of(x) for x in slots]
    rows.append((v,slots,fns))
# print vtables whose any slot func is small and writes SFCO near a dispatcher -- show slot0/1 target addr
for v,slots,fns in rows:
    s0,s1=slots[0],slots[1]
    print("  vtab %#x : slot0=%#x(f%s) slot1=%#x(f%s)"%(v,s0,hex(fns[0]) if fns[0] else '?',s1,hex(fns[1]) if fns[1] else '?'))
