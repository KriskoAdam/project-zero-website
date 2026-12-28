import sys, struct, re
path=sys.argv[1]
d=open(path,'rb').read()
toff,tsz=struct.unpack_from('<II',d,0x20)
# charset name strings to locate
names=[b"ISO-2022-JP",b"Shift_JIS",b"EUC-JP",b"EUC-KR",b"GBK",b"gb18030",b"gb2312",b"Big5",
 b"windows-1252",b"windows-1251",b"windows-1250",b"UTF-8",b"UTF-16",b"UTF-16LE",b"UTF-16BE",
 b"ISO-8859-1",b"ISO-8859-2",b"ISO-8859-5",b"ISO-8859-7",b"KOI8-R",b"US-ASCII",b"x-user-defined",
 b"HZ-GB-2312",b"Shift-JIS",b"EUC-KR",b"ISO-2022-KR",b"windows-874",b"macintosh"]
strva={}
for nm in set(names):
    for m in re.finditer(re.escape(nm+b"\x00"), d):
        strva[m.start()]=nm.decode()
# also require preceding byte is 0 (string start) - finditer on nm+\0 gives starts of nm; fine
targets={va:nm for va,nm in strva.items()}
tset=set(targets)
# scan text for adrp Xd,page ; then add Xd,Xd,#lo within 10 insns
code=d[toff:toff+tsz]
# precompute adrp per index
def decode_adrp(w,va):
    if (w & 0x9f000000)!=0x90000000: return None
    rd=w&0x1f
    immlo=(w>>29)&3; immhi=(w>>5)&0x7ffff; imm=(immhi<<2)|immlo
    if imm&(1<<20): imm-=(1<<21)
    page=(va&~0xfff)+(imm<<12)
    return rd,page
hits=[]
N=len(code)
for i in range(0,N-4,4):
    w=struct.unpack_from('<I',code,i)[0]
    a=decode_adrp(w, toff+i)
    if not a: continue
    rd,page=a
    # look ahead for add rd,rd,#imm (ADD imm: 0x91000000 | (imm12<<10)|(rn<<5)|rd, sh=0)
    for j in range(i+4, min(i+4+10*4, N-4), 4):
        w2=struct.unpack_from('<I',code,j)[0]
        if (w2 & 0xffc00000)==0x91000000:
            rn=(w2>>5)&0x1f; rdx=w2&0x1f; imm12=(w2>>10)&0xfff
            if rn==rd and rdx==rd:
                tva=page+imm12
                if tva in tset:
                    hits.append((toff+i, toff+j, tva, targets[tva]))
                break
        # stop scan if rd overwritten by something else major? keep simple
print(f"adrp+add xrefs to charset names: {len(hits)}")
# cluster by 0x800-byte region
from collections import defaultdict
reg=defaultdict(list)
for cs,adds,tva,nm in hits:
    reg[cs>>11].append((cs,nm))
# print clusters with >=3 distinct names
clusters=[]
for k,v in reg.items():
    nms=set(n for _,n in v)
    clusters.append((len(v),len(nms),min(c for c,_ in v),max(c for c,_ in v),sorted(nms)))
clusters.sort(reverse=True)
for cnt,nn,lo,hi,nms in clusters[:20]:
    print(f"  region {lo:#x}..{hi:#x}  refs={cnt} distinct_names={nn}: {nms[:12]}")
print("\nAll hits (addr -> name):")
for cs,adds,tva,nm in sorted(hits):
    print(f"  code {cs:#08x} (add {adds:#08x}) -> {nm}")
