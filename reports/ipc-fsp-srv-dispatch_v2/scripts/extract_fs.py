import sys, hashlib, struct, os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

PKG2 = sys.argv[1]
KEYS = sys.argv[2]
OUTDIR = sys.argv[3]
os.makedirs(OUTDIR, exist_ok=True)

def load_keys(path):
    d={}
    for line in open(path,'r',encoding='utf-8',errors='ignore'):
        if '=' in line:
            k,v=line.split('=',1)
            d[k.strip()]=bytes.fromhex(v.strip())
    return d
keys=load_keys(KEYS)

data=open(PKG2,'rb').read()
print("package2 size:", len(data), hex(len(data)))
print("package2 sha256:", hashlib.sha256(data).hexdigest())

def ctr_dec(key, iv, buf):
    c=Cipher(algorithms.AES(key), modes.CTR(iv))
    d=c.decryptor()
    return d.update(buf)+d.finalize()

# --- Header decrypt ---
hdr_enc = data[0x100:0x200]          # 0x100 bytes starting at ctr field
ctr = data[0x100:0x110]
found=None
for i in range(0x20):
    key=keys.get('package2_key_%02x'%i)
    if not key: continue
    dec = ctr_dec(key, ctr, hdr_enc)
    magic = dec[0x50:0x54]
    if magic==b'PK21':
        found=i; hdr=dec; break
if found is None:
    print("No package2 key matched!"); sys.exit(1)
print("package2 key rev:", hex(found))
# fields (local offsets within the 0x100 decrypted header, base 0x100)
section_ctrs=[hdr[0x10+0x10*j:0x10+0x10*j+0x10] for j in range(4)]
base_offset=struct.unpack_from('<I',hdr,0x54)[0]
section_sizes=list(struct.unpack_from('<4I',hdr,0x60))
section_offsets=list(struct.unpack_from('<4I',hdr,0x70))
print("base_offset:",hex(base_offset))
print("section_sizes:",[hex(x) for x in section_sizes])
print("section_offsets:",[hex(x) for x in section_offsets])
assert len(data)==0x200+sum(section_sizes[0:3]), "size check failed"

# --- Section decrypt ---
body=bytearray(data[0x200:])
off=0
key=keys['package2_key_%02x'%found]
for i in range(4):
    sz=section_sizes[i]
    if sz:
        body[off:off+sz]=ctr_dec(key, section_ctrs[i], bytes(body[off:off+sz]))
    off+=sz
body=bytes(body)

# --- Find INI1 ---
ini_off=body.find(b'INI1')
print("INI1 at section offset:",hex(ini_off))
magic,ini_size,nproc,_=struct.unpack_from('<4I',body,ini_off)
print("INI1 size:",ini_size,hex(ini_size)," num_processes:",nproc)
ini=body[ini_off:ini_off+ini_size]
print("INI1 sha256:",hashlib.sha256(ini).hexdigest())

# --- Parse KIP1 entries ---
def blz_uncompress(seg_buf, compressed_size, out_size):
    # seg_buf: bytearray of length out_size, compressed data in [0:compressed_size]
    buf=bytearray(seg_buf)
    footer=struct.unpack_from('<3I', buf, compressed_size-12)
    cmp_and_hdr_size, header_size, addl_size = footer
    P = compressed_size - cmp_and_hdr_size          # index where cmp_start points
    cmp_ofs = cmp_and_hdr_size - header_size
    out_ofs = cmp_and_hdr_size + addl_size
    def g(k): return buf[P+k]
    def s(k,v): buf[P+k]=v
    while out_ofs:
        control=g(cmp_ofs-1); cmp_ofs-=1
        brk=False
        for _ in range(8):
            if control & 0x80:
                cmp_ofs-=2
                seg_val=(g(cmp_ofs+1)<<8)|g(cmp_ofs)
                seg_size=((seg_val>>12)&0xF)+3
                seg_ofs=(seg_val&0x0FFF)+3
                if out_ofs<seg_size: seg_size=out_ofs
                out_ofs-=seg_size
                for j in range(seg_size):
                    s(out_ofs+j, g(out_ofs+j+seg_ofs))
            else:
                out_ofs-=1; cmp_ofs-=1
                s(out_ofs, g(cmp_ofs))
            control=(control<<1)&0xFF
            if out_ofs==0: brk=True; break
        if brk: break
    return bytes(buf[0:out_size])

off=0x10  # after ini1 header
kips=[]
for p in range(nproc):
    h=ini[off:off+0x100]
    assert h[0:4]==b'KIP1', "bad kip magic at %x"%off
    name=h[4:0x10].split(b'\x00')[0].decode('latin1')
    tid=struct.unpack_from('<Q',h,0x10)[0]
    prio=h[0x1c]; core=h[0x1d]; flags=h[0x1f]
    secs=[struct.unpack_from('<4I',h,0x20+0x10*j) for j in range(6)]  # out_off,out_size,comp_size,attr
    comp_total=secs[0][2]+secs[1][2]+secs[2][2]
    ksize=0x100+comp_total
    blob=ini[off:off+ksize]
    sha=hashlib.sha256(blob).hexdigest()
    kips.append((p,name,tid,off,ksize,sha,flags,prio,core,secs,blob))
    print("KIP %d %-12s tid=%016x off=%s size=%d sha=%s flags=%#x"%(p,name,tid,hex(off),ksize,sha,flags))
    off+=ksize

# --- Extract FS (index 0) ---
fs=kips[0]
assert fs[1]=='FS'
blob=fs[-1]; secs=fs[9]; flags=fs[6]
open(os.path.join(OUTDIR,'FS.kip1'),'wb').write(blob)
print("\nWrote FS.kip1  size=%d sha256=%s"%(len(blob),hashlib.sha256(blob).hexdigest()))
EXPECT="f4800749fa5f11883774c2b1f4cfe5d5398954fc0903aa1a620ae7c99a25dd45"
print("FS.kip1 hash MATCH:", hashlib.sha256(blob).hexdigest()==EXPECT)

# --- Decompress FS segments ---
names=['.text','.rodata','.data']
segs={}
old=0x100
meta=[]
for i in range(3):
    out_off,out_size,comp_size,attr=secs[i]
    raw=blob[old:old+comp_size]
    if flags & (1<<i):
        buf=bytearray(out_size)
        buf[0:comp_size]=raw
        dec=blz_uncompress(buf, comp_size, out_size)
    else:
        dec=raw[:out_size]
    segs[names[i]]=(out_off,out_size,comp_size,dec)
    meta.append((names[i],out_off,out_size,comp_size))
    print("%-7s out_off=%#x out_size=%#x(%d) comp=%#x declen=%d"%(names[i],out_off,out_size,out_size,comp_size,len(dec)))
    old+=comp_size

# Build a flat image indexed by segment virtual offset (out_off). FS KIPs are contiguous.
end=max(v[0]+v[1] for v in segs.values())
img=bytearray(end)
for n,(o,sz,cz,dec) in segs.items():
    img[o:o+sz]=dec
open(os.path.join(OUTDIR,'FS_text.bin'),'wb').write(segs['.text'][3])
open(os.path.join(OUTDIR,'FS_rodata.bin'),'wb').write(segs['.rodata'][3])
open(os.path.join(OUTDIR,'FS_data.bin'),'wb').write(segs['.data'][3])
open(os.path.join(OUTDIR,'FS_image.bin'),'wb').write(img)
import json
json.dump({'segments':meta,'flags':flags,'text_vaddr':segs['.text'][0],
          'rodata_vaddr':segs['.rodata'][0],'data_vaddr':segs['.data'][0],
          'image_len':len(img)}, open(os.path.join(OUTDIR,'FS_meta.json'),'w'), indent=2)
print("\nImage length:",len(img),hex(len(img)))
print("DONE")
