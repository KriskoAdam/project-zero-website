import capstone,struct
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64

# 1) RTTI / name search
print("=== rodata names for ProgramRegistry / ForLoader ===")
for nd in (b'ProgramRegistry', b'ForLoader', b'IProgramRegistry', b'FileSystemProxyForLoader'):
    o=RV
    while True:
        o=IMG.find(nd,o)
        if o<0 or o>=ROD_END: break
        s=o
        while s>RV and 32<=IMG[s-1]<127: s-=1
        print("  %#x: %r"%(s,cstr(s,110))); o+=1

# 2) enumerate fsp-srv-shaped dispatchers: br xR with adr(base) + adrp/add(index in rodata) + ldrb + cmp bound [+ sub bias]
def resolve_adrp_add(k_br):
    # scan back for adrp+add pair and adr, cmp, sub
    base=None; idxtab=None; bound=None; bias=0; ldrb_ok=False
    pages={}
    for j in range(max(0,k_br-16),k_br):
        i=ins[j]; m=i.mnemonic
        if m=='adrp': pages[i.operands[0].reg]=i.operands[1].imm
        elif m=='add' and len(i.operands)==3 and i.operands[2].type==A.ARM64_OP_IMM and i.operands[1].reg in pages:
            tgt=pages[i.operands[1].reg]+i.operands[2].imm
            if RV<=tgt<ROD_END: idxtab=tgt
        elif m=='adr': base=i.operands[1].imm
        elif m in ('cmp','subs') and i.operands[-1].type==A.ARM64_OP_IMM: bound=i.operands[-1].imm
        elif m=='sub' and len(i.operands)==3 and i.operands[2].type==A.ARM64_OP_IMM: bias=i.operands[2].imm
        elif m in ('ldrb','ldrh','ldrsw'): ldrb_ok=True
    return base,idxtab,bound,bias,ldrb_ok

def btarget(va):
    for i in md.disasm(IMG[va:va+4],va):
        if i.mnemonic in ('b','bl'): return i.operands[0].imm
        return None
    return None

print("\n=== CMIF jump-table dispatchers (fsp-srv shape) ===")
for k,i in enumerate(ins):
    if i.mnemonic!='br': continue
    base,idxtab,bound,bias,ldrb_ok=resolve_adrp_add(k)
    if not(base and idxtab and bound is not None and ldrb_ok): continue
    if bound>0x2000: continue
    n=bound+1
    rows=[]
    for idx in range(n):
        if idxtab+idx>=len(IMG): break
        b=IMG[idxtab+idx]; t=btarget(base+b*4)
        rows.append((idx+bias,b,t))
    # classify: group by distinct b; find reject (most common b)
    from collections import Counter
    bc=Counter(b for _,b,_ in rows)
    reject_b=bc.most_common(1)[0][0]
    acc=[(c,t) for c,b,t in rows if b!=reject_b and t is not None]
    htargets=[t for c,t in acc]
    hlo=min(htargets) if htargets else 0; hhi=max(htargets) if htargets else 0
    print("\nBR@%#x bias=%d bound=%d idxtab=%#x tramp=%#x : accepted=%d  rejectb=%d  handlerVA=%#x..%#x"%(
        i.address,bias,bound,idxtab,base,len(acc),reject_b,hlo,hhi))
    cmds=[c for c,t in acc]
    print("   cmds:",cmds[:50], ("...(+%d)"%(len(cmds)-50) if len(cmds)>50 else ""))
