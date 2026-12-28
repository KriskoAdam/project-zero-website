import struct
from pz import *
def u32(o): return struct.unpack_from('<I',IMG,o)[0]
def u16(o): return struct.unpack_from('<H',IMG,o)[0]
base=0x1de1c0; size=0x340
print("raw u32 words (table @%#x size %#x):"%(base,size))
for off in range(0,size,16):
    ws=[u32(base+off+j*4) for j in range(4)]
    print("  +%03x: %08x %08x %08x %08x"%(off,*ws))
