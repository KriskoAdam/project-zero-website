from pz import *
import capstone
ins=text_insns()
print("total text insns:",len(ins))
print("first bytes:",IMG[TV:TV+32].hex())
print("--- first 16 insns ---")
for i in ins[:16]:
    print("%#x %-8s %s"%(i.address,i.mnemonic,i.op_str))
# histogram of adrp target pages, and any add building 0x1e2xxx
xr=build_adr_xrefs()
print("total xref targets:",len(xr))
# any targets in rodata?
rod=[t for t in xr if in_rodata(t)]
print("xref targets in rodata:",len(rod))
print("sample rodata xref targets:",[hex(t) for t in sorted(rod)[:20]])
# adrp pages near 0x1e2000 / 0x1e8000
cnt2=cnt8=0
pages={}
for i in ins:
    if i.mnemonic=='adrp':
        b=i.operands[1].imm
        pages[b]=pages.get(b,0)+1
        if b==0x1e2000: cnt2+=1
        if b==0x1e8000: cnt8+=1
print("adrp page 0x1e2000 count:",cnt2," 0x1e8000 count:",cnt8)
# show instructions with adrp page 0x1e2000 and following
printed=0
for idx,i in enumerate(ins):
    if i.mnemonic=='adrp' and i.operands[1].imm==0x1e2000 and printed<6:
        print(">>",hex(i.address),i.mnemonic,i.op_str,"|",ins[idx+1].mnemonic,ins[idx+1].op_str,"|",ins[idx+2].mnemonic,ins[idx+2].op_str)
        printed+=1
