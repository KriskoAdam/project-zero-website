import capstone
from pz import *
ins=text_insns()
A=capstone.arm64

# 1) function entries = all bl targets in .text
entries=set()
for i in ins:
    if i.mnemonic=='bl' and i.operands and i.operands[0].type==A.ARM64_OP_IMM:
        t=i.operands[0].imm
        if in_text(t): entries.add(t)
entries=sorted(entries)
import bisect
def func_of(a):
    j=bisect.bisect_right(entries,a)-1
    return entries[j] if j>=0 else None

# 2) SFCI/SFCO addresses -> mark functions that are command thunks
reg_imm={}; magic_addr=[]
for i in ins:
    m=i.mnemonic
    if m=='mov' and len(i.operands)==2 and i.operands[1].type==A.ARM64_OP_IMM:
        reg_imm[i.operands[0].reg]=i.operands[1].imm & 0xffffffff
    elif m=='movk' and len(i.operands)>=2 and i.operands[1].type==A.ARM64_OP_IMM:
        rd=i.operands[0].reg; shift=i.operands[1].shift.value if hasattr(i.operands[1],'shift') else 0
        cur=reg_imm.get(rd,0)
        reg_imm[rd]=((cur & ~(0xffff<<shift))|((i.operands[1].imm&0xffff)<<shift))&0xffffffff
        if reg_imm[rd] in (0x49434653,0x4f434653): magic_addr.append(i.address)
thunk_funcs=set()
for a in magic_addr:
    f=func_of(a)
    if f is not None: thunk_funcs.add(f)
print("function entries:",len(entries),"  thunk functions:",len(thunk_funcs))

# 3) for each thunk function, find callers; attribute caller to enclosing function
caller_count={}  # dispatcher_func -> set(thunk targets)
for i in ins:
    if i.mnemonic in ('bl','b') and i.operands and i.operands[0].type==A.ARM64_OP_IMM:
        t=i.operands[0].imm
        if t in thunk_funcs:
            src=func_of(i.address)
            caller_count.setdefault(src,set()).add(t)

rank=sorted(caller_count.items(), key=lambda kv:-len(kv[1]))
print("\nfunctions that branch to the most distinct thunk-functions (dispatchers):")
for f,tg in rank[:15]:
    if f in thunk_funcs: continue  # skip intra-thunk
    print("  dispatcher %#x -> %d thunks  e.g. %s"%(f,len(tg),[hex(x) for x in sorted(tg)[:8]]))
