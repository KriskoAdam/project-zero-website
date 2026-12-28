import sys, struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

path=sys.argv[1]
data=open(path,'rb').read()
md=Cs(CS_ARCH_ARM64,CS_MODE_ARM); md.detail=False

def disN(start,n):
    out=[]
    for ins in md.disasm(data[start:start+n*4+4],start):
        out.append((ins.address,ins.mnemonic,ins.op_str))
        if len(out)>=n: break
    return out

def firstbranch(start):
    # return list until first b/br/ret
    out=[]
    for ins in md.disasm(data[start:start+40*4],start):
        out.append((ins.mnemonic,ins.op_str))
        if ins.mnemonic in ("b","br","ret","bl","blr"):
            break
    return out

def classify(name, table_off, case_base, n=0x2a):
    print(f"\n==== {name}  table@{hex(table_off)} case_base@{hex(case_base)} ====")
    tbl=data[table_off:table_off+n]
    rows=[]
    for i in range(n):
        b=tbl[i]
        case=case_base + b*4
        ins=firstbranch(case)
        first=ins[0] if ins else ("","")
        branch=next(((m,o) for m,o in ins if m in ("b","br","ret","bl","blr")),("",""))
        # state heuristic (encode): starts mov x0,x1 => stateful
        rows.append((i,b,case,first,branch))
    for i,b,case,first,branch in rows:
        flag=""
        if first==("mov","x0, x1"): flag=" <== keeps x1 (STATE PTR)"
        print(f"  id {i:#04x} tbl={b:#04x} case={case:#08x} first={first[0]} {first[1]:12} tail={branch[0]} {branch[1]}{flag}")

classify("ENCODE", 0x66cb6, 0x15c64)
classify("DECODE", 0x66c8c, 0x15968)
