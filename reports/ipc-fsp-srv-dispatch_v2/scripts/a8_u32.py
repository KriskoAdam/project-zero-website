import struct,sys
from pz import *
start=int(sys.argv[1],16); end=int(sys.argv[2],16)
a=start
while a+16<=end:
    v=struct.unpack_from('<4I',IMG,a)
    print("%#08x  %10d %10d %10d %10d   (%08x %08x %08x %08x)"%(a,v[0],v[1],v[2],v[3],v[0],v[1],v[2],v[3]))
    a+=16
