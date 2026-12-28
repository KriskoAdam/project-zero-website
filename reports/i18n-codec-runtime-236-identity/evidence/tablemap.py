import sys, struct
path=sys.argv[1]; lo=int(sys.argv[2],0); hi=int(sys.argv[3],0); base=int(sys.argv[4],0) if len(sys.argv)>4 else 8
d=open(path,'rb').read()
def cstr(va):
    try:
        e=d.index(b"\0",va); s=d[va:e]
        return s.decode('latin1')
    except: return None
val={}
entries={}  # offset -> {'name':va,'id':n}
addr=lo
while addr<hi:
    w=struct.unpack_from('<I',d,addr)[0]
    if (w&0x9f000000)==0x90000000:  # adrp
        rd=w&0x1f; immlo=(w>>29)&3; immhi=(w>>5)&0x7ffff; imm=(immhi<<2)|immlo
        if imm&(1<<20): imm-=(1<<21)
        val[rd]=(addr&~0xfff)+(imm<<12)
    elif (w&0xffc00000)==0x91000000:  # add x,x,#imm
        rd=w&0x1f; rn=(w>>5)&0x1f; imm12=(w>>10)&0xfff
        if rn in val: val[rd]=val[rn]+imm12
    elif (w&0x7f800000)==0x52800000:  # movz w
        rd=w&0x1f; imm16=(w>>5)&0xffff; hw=(w>>21)&3; val[rd]=imm16<<(16*hw)
    elif (w&0xffc00000)==0xf9000000:  # str x,[xn,#imm*8]
        rt=w&0x1f; rn=(w>>5)&0x1f; off=((w>>10)&0xfff)*8
        if rn==base and rt in val:
            e=entries.setdefault(off- (off%16), {})
            if off%16==0: e['name']=val[rt]
            # name stored at entry base
    elif (w&0xffc00000)==0xb9000000:  # str w,[xn,#imm*4]
        rt=w&0x1f; rn=(w>>5)&0x1f; off=((w>>10)&0xfff)*4
        if rn==base and rt in val:
            if off%16==8:
                e=entries.setdefault(off-8, {}); e['id']=val[rt]
    addr+=4
out=[]
for eoff in sorted(entries):
    e=entries[eoff]
    nm=cstr(e['name']) if 'name' in e else None
    out.append((e.get('id'), nm, eoff, e.get('name')))
# sort by id
out2=[x for x in out if x[0] is not None]
out2.sort(key=lambda x:x[0])
print(f"{len(out2)} entries with id in {hex(lo)}..{hex(hi)} (base x{base}):")
for idv,nm,eoff,nva in out2:
    print(f"  id {idv:#04x} ({idv:2d})  entry@+{eoff:#05x}  name={nm!r} @ {hex(nva) if nva else None}")
ids=sorted(set(x[0] for x in out2))
print("\ndistinct ids:",[hex(i) for i in ids])
print("count:",len(ids),"range:",hex(min(ids)),"..",hex(max(ids)))
