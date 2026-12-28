from pz import *
import struct
def u32(o): return struct.unpack_from('<I',IMG,o)[0]
# find mangled names mentioning fssrv / FileSystemProxy in rodata
needles=[b'fssrv', b'FileSystemProxy', b'IFileSystem', b'FileSystemProxyImpl']
found={}
for nd in needles:
    o=RV
    while True:
        o=IMG.find(nd,o)
        if o<0 or o>=ROD_END: break
        # back up to string start
        s=o
        while s>RV and 32<=IMG[s-1]<127: s-=1
        found.setdefault(s, cstr(s,120))
        o+=1
print("candidate RTTI / class-name strings:")
for a in sorted(found):
    print("  %#x: %r"%(a,found[a]))

# Build adrp+add xrefs so we can see which code/vtables reference the server impl name
xr=build_adr_xrefs()
# A C++ typeinfo in rodata: often a pointer to the name string is stored in .data/.rodata near a vtable.
# Find 8-byte slots (anywhere) whose value == one of these name addrs
print("\npointers to each name (u64 slot == name addr):")
nameaddrs=set(found)
# scan data+rodata+textend for u64==nameaddr
for region_lo,region_hi in [(RV,ROD_END),(DV,DATA_END),(0x1d0000,0x1e0000)]:
    for off in range(region_lo, region_hi-8, 4):
        v=u64(off)
        if v in nameaddrs:
            print("  @%#x(%s) -> name %#x %r"%(off,seg(off),v,found[v][:48]))
