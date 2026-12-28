import sys, struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

def load(path):
    data=open(path,'rb').read()
    toff,tsz=struct.unpack_from('<II',data,0x20)
    roff,rsz=struct.unpack_from('<II',data,0x28)
    return data,(toff,tsz),(roff,rsz)

def dis(data, seg, start, count):
    toff,tsz=seg
    md=Cs(CS_ARCH_ARM64,CS_MODE_ARM); md.detail=False
    chunk=data[start:start+count*4+8]
    out=[]
    for ins in md.disasm(chunk,start):
        out.append(f"{ins.address:#08x}  {ins.mnemonic:8} {ins.op_str}")
        if len(out)>=count: break
    return out

if __name__=="__main__":
    path=sys.argv[1]
    data,text,ro=load(path)
    print("text",hex(text[0]),hex(text[1]),"ro",hex(ro[0]),hex(ro[1]))
    for spec in sys.argv[2:]:
        start,count=spec.split(":")
        start=int(start,0); count=int(count)
        print(f"\n--- disasm @ {hex(start)} ({count}) ---")
        for line in dis(data,text,start,count):
            print(line)
