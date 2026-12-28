import capstone
from pz import *
ins=text_insns()
A=capstone.arm64
idx={i.address:k for k,i in enumerate(ins)}

HLO,HHI=0x46030,0x48200  # handler region we want targets to land in

# find br xN with a nearby cmp #imm (bound) and adr/adrp (table base)
cands=[]
for k,i in enumerate(ins):
    if i.mnemonic=='br':
        bound=None; tbase=None; hasidx=False
        for j in range(k-1,max(0,k-16),-1):
            m=ins[j].mnemonic
            if m in ('cmp','subs') and ins[j].operands[-1].type==A.ARM64_OP_IMM and bound is None:
                bound=ins[j].operands[-1].imm
            if m in ('adr','adrp'):
                tbase=(ins[j].address, ins[j].operands[1].imm, m)
            if m in ('ldrb','ldrsw','ldrh','ldr'):
                hasidx=True
            if m=='ret': break
        if bound is not None and tbase is not None and hasidx:
            cands.append((i.address,bound,tbase))

print("jump-table-style BR dispatchers (bound+table+index):",len(cands))
for ba,bound,tb in cands:
    print("  BR@%#x bound=#%d tablebase~%#x(%s)"%(ba,bound,tb[1],tb[2]))
