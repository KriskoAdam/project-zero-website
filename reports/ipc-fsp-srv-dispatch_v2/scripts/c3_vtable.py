import struct
from pz import *
def dump(base,n,label):
    print("\n=== %s @%#x (%d slots) ==="%(label,base,n))
    for k in range(n):
        va=base+k*8
        if va+8>len(IMG): break
        p=u64(va)
        s=seg(p)
        extra=""
        if s=='text': extra=""
        print("  [%2d] %#010x -> %#x (%s)%s"%(k,va,p,s,extra))

# primary vtable starts where slot0=0x46320 lives: object stored x8=0x24b108 at [obj]; so vtable=0x24b108
dump(0x24b108,24,"fsp-srv primary vtable (0x24b108)")
# secondary at [obj+0x20] = 0x24b108+0x420 = 0x24b528
dump(0x24b528,24,"fsp-srv secondary/cmif vtable (0x24b528)")
