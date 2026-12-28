import struct, json
D=r"C:\Users\ruben.torres\AppData\Local\Temp\claude\s\516622331833\scratchpad\fs"
img=bytearray(open(D+r"\FS_image.bin","rb").read())
N=len(img)
def u32(o): return struct.unpack_from('<I',img,o)[0]
def s32(o): return struct.unpack_from('<i',img,o)[0]
def u64(o): return struct.unpack_from('<Q',img,o)[0] if o+8<=N else None

mod0_off=u32(4)
print("word@4 (mod0 off)=%#x  magic=%r"%(mod0_off, bytes(img[mod0_off:mod0_off+4])))
# Mod0 fields are s32 offsets relative to mod0_off
dyn_off = mod0_off + s32(mod0_off+4)
bss_start = mod0_off + s32(mod0_off+8)
bss_end = mod0_off + s32(mod0_off+12)
print("dynamic@%#x bss[%#x:%#x]"%(dyn_off,bss_start,bss_end))

# parse .dynamic (array of (i64 tag, u64 val)) until DT_NULL(0)
DT={}
o=dyn_off
rela=relasz=relaent=relacount=0
relr=relrsz=0
pairs=[]
for _ in range(200):
    tag=struct.unpack_from('<q',img,o)[0]; val=u64(o+8); o+=16
    pairs.append((tag,val))
    if tag==0: break
    if tag==7: rela=val
    elif tag==8: relasz=val
    elif tag==9: relaent=val
    elif tag==0x6ffffff9: relacount=val
    elif tag==35: relrsz=val
    elif tag==36: relr=val
    elif tag==37: relrent=val
print("DT_RELA=%#x RELASZ=%#x RELAENT=%#x RELACOUNT=%d  DT_RELR=%#x RELRSZ=%#x"%(rela,relasz,relaent,relacount,relr,relrsz))

applied=0
# Apply RELA (R_AARCH64_RELATIVE = 1027)
if rela and relasz:
    ent=relaent or 24
    for p in range(rela, rela+relasz, ent):
        r_off=u64(p); r_info=u64(p+8); r_add=struct.unpack_from('<q',img,p+16)[0]
        rtype=r_info & 0xffffffff
        if rtype==0x403:  # R_AARCH64_RELATIVE
            struct.pack_into('<Q',img,r_off, (r_add) & 0xffffffffffffffff)  # base=0
            applied+=1
print("RELA relative applied:",applied)

# RELR relocations add base to *loc; with base=0 they are no-ops for our purpose.
print("RELR present:",bool(relr),"(base=0 -> no value change needed)")

open(D+r"\FS_image_reloc.bin","wb").write(bytes(img))
print("wrote FS_image_reloc.bin  len",N)
