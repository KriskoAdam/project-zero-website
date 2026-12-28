import sys, struct
path=sys.argv[1]; target=int(sys.argv[2],0)
d=open(path,'rb').read()
toff,tsz=struct.unpack_from('<II',d,0x20)
tpage=target & ~0xfff; tlo=target & 0xfff
hits=[]
for i in range(toff,toff+tsz-4,4):
    w=struct.unpack_from('<I',d,i)[0]
    if (w&0x9f000000)==0x90000000:
        rd=w&0x1f; immlo=(w>>29)&3; immhi=(w>>5)&0x7ffff; imm=(immhi<<2)|immlo
        if imm&(1<<20): imm-=(1<<21)
        page=(i&~0xfff)+(imm<<12)
        if page==tpage:
            # look ahead for add rd,rd,#tlo
            for j in range(i+4,i+4+12*4,4):
                w2=struct.unpack_from('<I',d,j)[0]
                if (w2&0xffc00000)==0x91000000 and ((w2>>5)&0x1f)==rd and (w2&0x1f)==rd and ((w2>>10)&0xfff)==tlo:
                    hits.append(i); break
print(f"xrefs to {target:#x}: {[hex(h) for h in hits]}")
