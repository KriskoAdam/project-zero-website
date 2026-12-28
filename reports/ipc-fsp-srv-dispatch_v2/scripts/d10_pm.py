import capstone,bisect
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
ins=text_insns()
A=capstone.arm64
idx={i.address:k for k,i in enumerate(ins)}
W4=A.ARM64_REG_W4
# SFCI check: movk wN,#0x4943 ; soon ldr w4,[x8,#8]
pm=[]
for k,i in enumerate(ins):
    if i.mnemonic=='movk' and i.operands[-1].type==A.ARM64_OP_IMM and i.operands[-1].imm==0x4943:
        # find entry: scan back to 'sub sp' with stp x29 (func prologue) within 40
        entry=None
        for j in range(k,max(0,k-40),-1):
            if ins[j].mnemonic in ('sub','stp') and j>0 and ins[j-1].mnemonic in ('udf','ret','b'):
                entry=ins[j].address; break
        pm.append((entry if entry else ins[max(0,k-20)].address, i.address, k))

seen=set();out=[]
for entry,sfci,k in pm:
    if entry in seen: continue
    seen.add(entry)
    # from sfci, find w4 load then the dispatch within +60
    disp=None;w4k=None
    for j in range(k,min(len(ins),k+60)):
        x=ins[j]
        if x.mnemonic=='ldr' and x.operands[0].reg==W4: w4k=j
        if w4k and x.mnemonic in ('cmp','subs') and (x.operands[0].reg==W4) and x.operands[-1].type==A.ARM64_OP_IMM:
            # is it a bounded jumptable? look for b.hi then br within next 12
            bound=x.operands[-1].imm; kind='cmp'
            for jj in range(j,min(len(ins),j+14)):
                if ins[jj].mnemonic=='br': kind='JUMPTABLE'; break
            disp=(kind,bound,x.address); break
        if w4k and x.mnemonic=='sub' and x.operands[0].reg!=W4 and len(x.operands)==3 and x.operands[1].reg==W4 and x.operands[-1].type==A.ARM64_OP_IMM:
            # sub w8,w4,#k ; cmp w8,#bound
            continue
    out.append((entry,sfci,disp))

out.sort()
print("interfaces (ProcessMessage entry -> first w4 dispatch):  total=%d"%len(out))
for entry,sfci,disp in out:
    print("  entry %#x  SFCI@%#x  disp=%s"%(entry,sfci,disp))
