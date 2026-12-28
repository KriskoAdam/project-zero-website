import capstone,struct
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN)
md.detail=True
def branch_target(va):
    code=IMG[va:va+4]
    for ins in md.disasm(code,va):
        if ins.mnemonic in ('b','bl') and ins.operands:
            return ins.operands[0].imm
        return None
    return None

def decode(name, table, nidx, B, bias):
    print("\n===== %s : index_table=%#x entries=%d trampoline_base=%#x cmdid=idx+%d ====="%(name,table,nidx,B,bias))
    default_tgt=branch_target(B+0*4)
    rows=[]
    for idx in range(nidx):
        b=IMG[table+idx]
        tramp=B+b*4
        tgt=branch_target(tramp)
        cmd=idx+bias
        rows.append((cmd,b,tgt))
    # default = b==0
    nondef=[(c,b,t) for (c,b,t) in rows if b!=0]
    print("default handler (b==0) ->",hex(default_tgt))
    print("non-default commands:",len(nondef))
    # distinct handler targets
    dh=sorted(set(t for c,b,t in nondef if t is not None))
    print("distinct handler targets:",len(dh))
    for c,b,t in nondef:
        print("  cmd %4d  b=%3d  handler=%s"%(c,b,hex(t) if t else '??'))
    return rows

decode("DISPATCH_A (bound1299)", 0x1e2551, 0x514, 0x55a4, 1)
decode("DISPATCH_B (bound501)", 0x1e2bdb, 0x1f6, 0x1ecd4, 0)
