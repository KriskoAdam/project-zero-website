import sys, struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
md=Cs(CS_ARCH_ARM64,CS_MODE_ARM); md.detail=False
path=sys.argv[1]
d=open(path,'rb').read()
for spec in sys.argv[2:]:
    s,c=spec.split(":"); s=int(s,0); c=int(c)
    print(f"--- {hex(s)} ({c}) ---")
    addr=s; n=0
    while n<c:
        chunk=d[addr:addr+4]
        got=list(md.disasm(d[addr:addr+4],addr))
        if got:
            ins=got[0]
            print(f"{ins.address:#08x}  {ins.mnemonic:10} {ins.op_str}")
            addr+=ins.size
        else:
            w=struct.unpack_from('<I',d,addr)[0]
            print(f"{addr:#08x}  .word      {w:#010x}")
            addr+=4
        n+=1
