from pz import *
import struct

# 1) xrefs to service name strings
names={0x1e2dd1:'fsp-srv',0x1e2dd9:'fsp-pr',0x1e2de0:'fsp-ldr',0x1e8df8:'fsp-srv#2'}
xr=build_adr_xrefs()
print("=== ADR/ADRP xrefs to service name strings ===")
for va,nm in names.items():
    print(nm, hex(va), "->", [(hex(pc),k) for pc,k in xr.get(va,[])])

# 2) pointer occurrences (u64) equal to the string vaddrs, in rodata+data
print("\n=== pointer-table refs to service names (u64 == string va) ===")
for base,end,segn in [(RV,ROD_END,'rodata'),(DV,DATA_END,'data')]:
    p=base
    while p+8<=end:
        v=u64(p)
        if v in names:
            print("%s %#x -> %s (%s)"%(seg(p),p,names[v],hex(v)))
        p+=8

# 3) dispatch-table hunt: layout A {u32 id, u32 pad, u64 handler_in_text}
def hunt(stride, id_off, ptr_off, label):
    print("\n=== dispatch-table hunt %s stride=%d ==="%(label,stride))
    results=[]
    for base,end in [(RV,ROD_END),(DV,DATA_END)]:
        p=base
        while p+stride<=end:
            # try to start a run here
            run=[]
            q=p
            last=-1
            while q+stride<=end:
                try:
                    idv=u32(q+id_off); ptr=u64(q+ptr_off)
                except struct.error:
                    break
                if in_text(ptr) and ptr%4==0 and idv>last and idv<0x20000:
                    run.append((idv,ptr)); last=idv; q+=stride
                else:
                    break
            if len(run)>=6:
                results.append((p,run))
                p=q
            else:
                p+=4
    for start,run in results:
        print("TABLE @%#x (%s) entries=%d ids=%d..%d"%(start,seg(start),len(run),run[0][0],run[-1][0]))
    return results

A=hunt(16,0,8,"A{id,pad,ptr}")
B=hunt(24,8,16,"B{vmin,vmax,id,ptr}")
C=hunt(24,0,16,"C{id,?,?,ptr}")

# characterize B tables (nnsdk CMIF)
def dump_table(start, stride, id_off, ptr_off, label):
    print("\n--- %s table @%#x stride=%d ---"%(label,start,stride))
    q=start; rows=[]; last=-1
    while True:
        try: idv=u32(q+id_off); ptr=u64(q+ptr_off)
        except: break
        if not(in_text(ptr) and ptr%4==0 and idv>last and idv<0x20000): break
        vmin=u32(q); vmax=u32(q+4)
        rows.append((idv,ptr,vmin,vmax)); last=idv; q+=stride
    print("entries:",len(rows))
    for idv,ptr,vmin,vmax in rows[:12]:
        print("  id=%-6d handler=%#010x vmin=%#x vmax=%#x"%(idv,ptr,vmin,vmax))
    if len(rows)>12: print("  ...",len(rows)-12,"more, last id=",rows[-1][0])
    return rows
print("\n==== candidate B (24B) tables detail ====")
for start,run in B:
    dump_table(start,24,8,16,"B")

