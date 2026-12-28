import struct, json
import capstone
D=r"C:\Users\ruben.torres\AppData\Local\Temp\claude\s\516622331833\scratchpad\fs"
meta=json.load(open(D+r"\FS_meta.json"))
IMG=open(D+r"\FS_image.bin","rb").read()
TV=meta['text_vaddr']; RV=meta['rodata_vaddr']; DV=meta['data_vaddr']
TS=meta['segments'][0][2]; RS=meta['segments'][1][2]; DS=meta['segments'][2][2]
TEXT_END=TV+TS; ROD_END=RV+RS; DATA_END=DV+DS
md=capstone.Cs(capstone.CS_ARCH_ARM64, capstone.CS_MODE_LITTLE_ENDIAN)
md.detail=True

def u32(va): return struct.unpack_from('<I',IMG,va)[0]
def u64(va): return struct.unpack_from('<Q',IMG,va)[0]
def in_text(p): return 0<=p<TEXT_END
def in_rodata(p): return RV<=p<ROD_END
def in_data(p): return DV<=p<DATA_END
def seg(p):
    if in_text(p): return 'text'
    if in_rodata(p): return 'rodata'
    if in_data(p): return 'data'
    if p>=DATA_END and p<len(IMG)+0x300000: return 'bss'
    return '?'
def cstr(va, maxlen=64):
    e=IMG.find(b'\x00',va)
    if e<0 or e-va>maxlen: e=va+maxlen
    return IMG[va:e].decode('latin1','replace')

# instruction cache for text
_insns=None
def text_insns():
    global _insns
    if _insns is None:
        res=[]
        code=IMG[TV:TEXT_END]; off=0; n=len(code)
        while off<n:
            got=False
            for ins in md.disasm(code[off:], TV+off):
                res.append(ins); off=(ins.address-TV)+ins.size; got=True
            if not got:
                off+=4
        _insns=res
    return _insns

def build_adr_xrefs():
    """Return dict target_va -> list of (pc, kind) from ADRP(+ADD/LDR) and ADR."""
    xr={}
    pages={}  # reg -> (page_base, pc)
    for ins in text_insns():
        m=ins.mnemonic
        if m=='adrp':
            rd=ins.operands[0].reg
            base=ins.operands[1].imm
            pages[rd]=base
        elif m=='adr':
            tgt=ins.operands[1].imm
            xr.setdefault(tgt,[]).append((ins.address,'adr'))
        elif m=='add' and len(ins.operands)==3 and ins.operands[2].type==capstone.arm64.ARM64_OP_IMM:
            rd=ins.operands[0].reg; rn=ins.operands[1].reg
            if rn in pages:
                tgt=pages[rn]+ins.operands[2].imm
                xr.setdefault(tgt,[]).append((ins.address,'adrp+add'))
                if rd!=rn: pages.pop(rd,None)
        elif m=='ldr' and len(ins.operands)==2 and ins.operands[1].type==capstone.arm64.ARM64_OP_MEM:
            rn=ins.operands[1].mem.base
            disp=ins.operands[1].mem.disp
            if rn in pages:
                tgt=pages[rn]+disp
                xr.setdefault(tgt,[]).append((ins.address,'adrp+ldr'))
        else:
            # clobber: if rd of this ins was a page reg, drop it (rough)
            try:
                for op in ins.operands:
                    if op.type==capstone.arm64.ARM64_OP_REG and op.access & capstone.CS_AC_WRITE:
                        pages.pop(op.reg,None)
            except Exception:
                pass
    return xr

if __name__=='__main__':
    import sys
    print("segs text",hex(TV),hex(TEXT_END),"rodata",hex(RV),hex(ROD_END),"data",hex(DV),hex(DATA_END))
