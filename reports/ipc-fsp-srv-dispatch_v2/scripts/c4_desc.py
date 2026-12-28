import struct
from pz import *
def u32(o): return struct.unpack_from('<I',IMG,o)[0]

print("=== rodata strings referenced by descriptor ===")
for a in (0x1e8e00,0x1e8fa2,0x1e8fcf,0x1e9130,0x1e9298,0x1e8df8):
    print("  %#x: %r"%(a,cstr(a,80)))

print("\n=== data tables (hex + u32 view) ===")
for a in (0x257e68,0x257eb8,0x257f20):
    print("\n table @%#x:"%a)
    for off in range(0,0x60,8):
        va=a+off
        print("   +%02x u64=%#018x  (u32 lo=%d hi=%d) seg(u64)=%s"%(off,u64(va),u32(va),u32(va+4),seg(u64(va))))

print("\n=== disasm dispatcher 0x486a0 (first 0x120) ===")
