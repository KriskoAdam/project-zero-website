import sys, struct
path=sys.argv[1]
d=open(path,'rb').read()
toff,tsz=struct.unpack_from('<II',d,0x20)
code=d[toff:toff+tsz]
# find: str w?,[x?,#8]  (0xB9000800|Rn<<5|Rt) followed within 8 insns by stp xzr,xzr,[xRn,#0x10] (0xA9008000-ish)
# stp w/x: STP x,x,[Xn,#imm]: 0xA9000000 | (imm7<<15)|(Rt2<<10)|(Rn<<5)|Rt ; for xzr,xzr -> Rt=31,Rt2=31
hits=[]
for i in range(0,len(code)-4,4):
    w=struct.unpack_from('<I',code,i)[0]
    if (w & 0xFFC00000)==0xB9000000 and ((w>>10)&0xfff)==2:  # str w?,[xN,#8]
        rn=(w>>5)&0x1f
        # look ahead
        for j in range(i+4, min(i+4+10*4,len(code)-4),4):
            w2=struct.unpack_from('<I',code,j)[0]
            # stp xzr,xzr,[xRn,#0x10]: imm7 = 0x10/8 = 2
            if (w2 & 0xFFC003FF)==(0xA9000000 | (31<<10) | 31) and ((w2>>5)&0x1f)==rn and ((w2>>15)&0x7f)==2:
                hits.append((toff+i, toff+j, rn))
                break
for a,b,rn in hits:
    print(f"ctor? str w?,[x{rn},#8] @ {a:#08x}  (stp xzr,xzr,[x{rn},#0x10] @ {b:#08x})")
print("total:",len(hits))
