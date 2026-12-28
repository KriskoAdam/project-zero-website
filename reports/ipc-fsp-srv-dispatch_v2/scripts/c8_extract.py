import capstone,bisect
from pz import *
ins=text_insns()
A=capstone.arm64
addr2idx={i.address:k for k,i in enumerate(ins)}
# function entries via bl targets
E=set()
for i in ins:
    if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM and in_text(i.operands[0].imm):
        E.add(i.operands[0].imm)
E=sorted(E)
def func_of(a):
    j=bisect.bisect_right(E,a)-1
    return E[j] if j>=0 else None

LO,HI=0x49000,0x56000   # server thunk area
# for each b/bl into [LO,HI], scan back up to 10 insns for cmp/subs wR,#imm
pairs=[]  # (func, imm, target, branchaddr)
for k,i in enumerate(ins):
    if i.mnemonic in ('b','bl') and i.operands and i.operands[0].type==A.ARM64_OP_IMM:
        t=i.operands[0].imm
        if LO<=t<HI:
            imm=None
            for j in range(k-1,max(0,k-12),-1):
                mj=ins[j].mnemonic
                if mj in ('cmp','subs') and ins[j].operands[-1].type==A.ARM64_OP_IMM:
                    imm=ins[j].operands[-1].imm & 0xffffffff; break
                if mj in ('b','bl','ret'): break
            pairs.append((func_of(i.address),imm,t,i.address))

# group by enclosing function
from collections import defaultdict
byfunc=defaultdict(list)
for f,imm,t,ba in pairs: byfunc[f].append((imm,t,ba))
rank=sorted(byfunc.items(), key=lambda kv:-len(kv[1]))
print("functions branching into server thunk area, with preceding cmd-id compares:")
for f,lst in rank[:8]:
    withimm=[(x) for x in lst if x[0] is not None]
    print("\n FUNC %#x : %d branches, %d with cmp-imm"%(f,len(lst),len(withimm)))
    for imm,t,ba in sorted(lst, key=lambda x:(x[0] if x[0] is not None else -1)):
        print("    id=%s -> thunk %#x  (branch@%#x)"%(imm if imm is not None else '?',t,ba))
