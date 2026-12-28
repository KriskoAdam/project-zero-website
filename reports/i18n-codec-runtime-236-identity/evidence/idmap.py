import sys, struct
path=sys.argv[1]; lo=int(sys.argv[2],0); hi=int(sys.argv[3],0)
d=open(path,'rb').read()
def cstr(va):
    e=d.index(b"\0",va); return d[va:e].decode('latin1')
reg={}  # per-register current value
pairs=[]
addr=lo
curx0=None; curw2=None
# track adrp results per reg
page={}
val={}
while addr<hi:
    w=struct.unpack_from('<I',d,addr)[0]
    # adrp Xd
    if (w&0x9f000000)==0x90000000:
        rd=w&0x1f; immlo=(w>>29)&3; immhi=(w>>5)&0x7ffff; imm=(immhi<<2)|immlo
        if imm&(1<<20): imm-=(1<<21)
        page[rd]=(addr&~0xfff)+(imm<<12); val[rd]=page[rd]
    # add Xd,Xn,#imm (64-bit, sh=0)
    elif (w&0xffc00000)==0x91000000:
        rd=w&0x1f; rn=(w>>5)&0x1f; imm12=(w>>10)&0xfff
        if rn in val: val[rd]=val[rn]+imm12
    # movz w2/x2 #imm (movz: 0x52800000 for 32-bit, Rd)
    elif (w&0x7f800000)==0x52800000:
        rd=w&0x1f; imm16=(w>>5)&0xffff; hw=(w>>21)&3
        val[rd]=imm16<<(16*hw)
    # movn
    elif (w&0x7f800000)==0x12800000:
        rd=w&0x1f; imm16=(w>>5)&0xffff; hw=(w>>21)&3
        val[rd]=(~(imm16<<(16*hw)))&0xffffffff
    # blr Xn : 1101011000111111000000 Rn 00000 -> 0xd63f0000 | (Rn<<5)
    elif (w&0xfffffc1f)==0xd63f0000:
        rn=(w>>5)&0x1f
        if rn==3:
            x0=val.get(0); w2=val.get(2)
            if x0 is not None and w2 is not None and 0<=w2<0x100:
                try: nm=cstr(x0)
                except: nm=None
                if nm and all(32<=ord(c)<127 for c in nm) and 1<len(nm)<40:
                    pairs.append((w2,x0,nm,addr))
            val[2]=None  # clear id so stale value isn't reused
    addr+=4
# dedup, sort by id
seen=set(); out=[]
for idv,va,nm,at in pairs:
    k=(idv,nm)
    if k in seen: continue
    seen.add(k); out.append((idv,nm,va,at))
out.sort()
print(f"{len(out)} (id,name) registrations in {hex(lo)}..{hex(hi)}:")
for idv,nm,va,at in out:
    print(f"  id {idv:#04x} ({idv:2d})  {nm:16} str@{va:#08x} site@{at:#08x}")
# summary of distinct ids
ids=sorted(set(i for i,_,_,_ in out))
print("\ndistinct ids:", [hex(i) for i in ids])
print("ids <= 0x29:", [hex(i) for i in ids if i<=0x29])
print("ids  > 0x29:", [hex(i) for i in ids if i>0x29])
