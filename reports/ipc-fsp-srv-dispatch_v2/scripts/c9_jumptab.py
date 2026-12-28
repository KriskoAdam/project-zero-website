import capstone
from pz import *
ins=text_insns()
A=capstone.arm64
rng=[i for i in ins if 0x46030<=i.address<0x48200]
# find indirect branches (br xN) and nearby cmp/adr(p) context
for k,i in enumerate(rng):
    if i.mnemonic=='br':
        print("\nBR @%#x %s"%(i.address,i.op_str))
        for j in range(max(0,k-14),k+1):
            o=rng[j]
            note=""
            if o.mnemonic in ('adrp','adr'): note="  <-- table base?"
            if o.mnemonic in ('cmp','subs'): note="  <-- bound/cmp"
            if o.mnemonic in ('ldrb','ldrsw','ldrh','ldr'): note="  <-- index load"
            print("   %#x  %-7s %s%s"%(o.address,o.mnemonic,o.op_str,note))
# also list 'cmp wX,#imm; b.hi/b.hs' near the top that bound the switch
print("\nTop-of-region compares (potential switch bounds):")
for i in rng[:60]:
    if i.mnemonic in ('cmp','subs') and i.operands[-1].type==A.ARM64_OP_IMM:
        print("   %#x cmp #%d"%(i.address,i.operands[-1].imm))
