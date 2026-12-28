import capstone
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
idxmap={i.address:k for k,i in enumerate(ins)}
A=capstone.arm64; W4=A.ARM64_REG_W4
entries=[0x53e0,0x138a0,0x15620,0x16170,0x16eb0,0x17190,0x17990,0x17cf0,0x18470,0x18ad0,
0x1a2e0,0x1b5a0,0x1b9a0,0x1be10,0x1cc00,0x1cf10,0x1dff0,0x1e690,0x1e9c0,0x1ecb0,0x24650,0x24ab0,0x24ee0,0x255b0]

def btarget(va):
    for i in md.disasm(IMG[va:va+4],va):
        return i.operands[0].imm if i.mnemonic=='b' else None
    return None

def analyze(entry):
    k=idxmap.get(entry)
    if k is None:
        # nearest
        k=min(range(len(ins)),key=lambda j:abs(ins[j].address-entry))
    # scan window for jumptable or cmp-chain on w4
    pages={};idxtab=None;tramp=None;bound=None;bias=0;brk=None;cmps=[]
    for j in range(k,min(len(ins),k+120)):
        x=ins[j];m=x.mnemonic
        if m=='adrp': pages[x.operands[0].reg]=x.operands[1].imm
        elif m=='add' and len(x.operands)==3 and x.operands[2].type==A.ARM64_OP_IMM and x.operands[1].reg in pages:
            t=pages[x.operands[1].reg]+x.operands[2].imm
            if RV<=t<ROD_END and idxtab is None and bound is not None: idxtab=t
        elif m=='adr' and tramp is None and bound is not None: tramp=x.operands[1].imm
        elif m=='sub' and len(x.operands)==3 and x.operands[1].reg==W4 and x.operands[2].type==A.ARM64_OP_IMM: bias=x.operands[2].imm
        elif m in ('cmp','subs') and x.operands[0].reg in (W4,A.ARM64_REG_W8) and x.operands[-1].type==A.ARM64_OP_IMM:
            if bound is None: bound=x.operands[-1].imm
        elif m=='cmp' and x.operands[0].reg==W4 and x.operands[-1].type==A.ARM64_OP_IMM:
            cmps.append(x.operands[-1].imm)
        elif m=='br': brk=j;break
    if idxtab and tramp and bound is not None and brk is not None:
        # jumptable: accepted = tramps that are 'b' to a handler and not reject
        from collections import Counter
        bs=[IMG[idxtab+i] for i in range(bound+1)]
        rej=Counter(bs).most_common(1)[0][0]
        acc=[i+bias for i in range(bound+1) if bs[i]!=rej]
        return ('JUMPTABLE',bound+bias,acc)
    # cmp-chain: collect cmp w4 across window
    cc=sorted(set(c for c in cmps if c<0x600))
    return ('cmpchain',max(cc) if cc else None,cc)

print("FS interface dispatch catalog:")
for e in entries:
    kind,mx,cmds=analyze(e)
    print("  disp %#x : %-9s maxcmd=%s  ncmds=%d  %s"%(e,kind,mx,len(cmds),cmds if len(cmds)<=20 else str(cmds[:20])+'...'))
