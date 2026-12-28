import struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

def load(path):
    d=open(path,'rb').read()
    toff,tsz=struct.unpack_from('<II',d,0x20)
    return d

md=Cs(CS_ARCH_ARM64,CS_MODE_ARM); md.detail=False

def norm(path,start,end):
    d=load(path)
    seq=[]
    for ins in md.disasm(d[start:end],start):
        m=ins.mnemonic; o=ins.op_str
        # normalize pc-relative targets to '#<rel>'
        if m in ("b","bl","cbz","cbnz","tbz","tbnz") or m.startswith("b."):
            if "#" in o:
                pre=o.rsplit("#",1)[0]
                try:
                    tgt=int(o.rsplit("#",1)[1],0); rel=tgt-ins.address
                    o=pre+f"#rel{rel:#x}"
                except: pass
        if m in ("adr","adrp") and "#" in o:
            pre=o.rsplit("#",1)[0]
            try:
                tgt=int(o.rsplit("#",1)[1],0); rel=tgt-ins.address
                o=pre+f"#rel{rel:#x}"
            except: pass
        seq.append(f"{m} {o}")
    return seq

a=norm(r"C:\Users\<removed>\AppData\Local\Temp\claude\s\372654841673\scratchpad\webkit_c3_235.nro",0x190c3a0,0x190c7c0)
b=norm(r"C:\Users\<removed>\AppData\Local\Temp\claude\s\372654841673\scratchpad\webkit_c3_236.nro",0x190d874,0x190dc94)
print("235 insns",len(a)," 236 insns",len(b))
n=min(len(a),len(b)); diffs=0
for i in range(n):
    if a[i]!=b[i]:
        diffs+=1
        if diffs<=40: print(f"DIFF @idx {i}: 235={a[i]!r:40} 236={b[i]!r}")
print("total diffs",diffs,"of",n)
print("identical" if diffs==0 and len(a)==len(b) else "NOT fully identical (see diffs)")
