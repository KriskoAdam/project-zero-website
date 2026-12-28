import sys, struct
path=sys.argv[1]
d=open(path,'rb').read()
toff,tsz=struct.unpack_from('<II',d,0x20)
# find: mov w9,#1 (movz w9,#1 = 0x52800029) followed within 2 insns by str w9,[xN,#8] (0xb9000800|Rn<<5|9)
for i in range(toff, toff+tsz-8, 4):
    w=struct.unpack_from('<I',d,i)[0]
    if w==0x52800029:  # movz w9,#1
        for j in (i+4,i+8):
            w2=struct.unpack_from('<I',d,j)[0]
            if (w2 & 0xFFFFFC1F)==(0xB9000800|9) and ((w2>>10)&0xfff)==2:  # str w9,[xN,#8]
                rn=(w2>>5)&0x1f
                print(f"table-build candidate @ {i:#08x}  (str w9,[x{rn},#8] @ {j:#08x})")
                break
