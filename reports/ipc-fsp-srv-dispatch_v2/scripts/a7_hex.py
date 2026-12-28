import struct,sys
from pz import *
relr=0x1e1058; relrsz=0x430
slots=set(); where=0; p=relr
while p<relr+relrsz:
    e=u64(p); p+=8
    if (e&1)==0: where=e; slots.add(where); where+=8
    else:
        bits=e>>1; q=where
        while bits:
            if bits&1: slots.add(q)
            q+=8; bits>>=1
        where+=63*8
start=int(sys.argv[1],16); end=int(sys.argv[2],16)
a=start
while a<end:
    r=u64(a)
    mark='R' if a in slots else ' '
    s=seg(r)
    note=''
    if s=='text': note='TEXT fn'
    elif s in('data','rodata','bss'): note=s
    print("%#08x %s %016x  %s"%(a,mark,r,note))
    a+=8
