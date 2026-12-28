import sys, struct
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM

TARGETS = ["wkcI18NBeginEncodePeer", "wkcI18NBeginDecodePeer",
           "wkcI18NEncodePeer", "wkcI18NDecodePeer"]

def parse(path):
    data = open(path, "rb").read()
    mod0_off = struct.unpack_from("<I", data, 4)[0]
    segs = {}
    for i, nm in enumerate(["text", "ro", "data"]):
        off, sz = struct.unpack_from("<II", data, 0x20 + i*8)
        segs[nm] = (off, sz)
    dyn_rel = struct.unpack_from("<i", data, mod0_off+4)[0]
    dyn_off = mod0_off + dyn_rel
    dt = {}
    p = dyn_off
    while True:
        tag, val = struct.unpack_from("<qQ", data, p); p += 16
        if tag == 0: break
        dt.setdefault(tag, val)
    SYMTAB, STRTAB, SYMENT = dt.get(6), dt.get(5), dt.get(11, 24)
    JMPREL, PLTRELSZ = dt.get(23), dt.get(2)
    RELA, RELASZ, RELAENT = dt.get(7), dt.get(8), dt.get(9, 24)
    def cstr(base):
        e = data.index(b"\0", base); return data[base:e].decode("latin1")
    def symname(idx):
        st_name = struct.unpack_from("<I", data, SYMTAB + idx*SYMENT)[0]
        return cstr(STRTAB + st_name)
    undef = {}
    nsyms = (STRTAB - SYMTAB)//SYMENT
    for i in range(nsyms):
        st_name, info, other, shndx, value, size = struct.unpack_from("<IBBHQQ", data, SYMTAB + i*SYMENT)
        nm = cstr(STRTAB + st_name)
        if nm in TARGETS and shndx == 0:
            undef[nm] = i
    got_for = {}
    def parse_rela(off, sz):
        for q in range(off, off+sz, RELAENT):
            r_off, r_info, r_add = struct.unpack_from("<QQq", data, q)
            si = r_info >> 32
            if si:
                nm = symname(si)
                if nm in TARGETS:
                    got_for[nm] = r_off
    if JMPREL and PLTRELSZ: parse_rela(JMPREL, PLTRELSZ)
    if RELA and RELASZ: parse_rela(RELA, RELASZ)
    return data, segs, undef, got_for

def find_stubs(data, segs, got_slots):
    toff, tsz = segs["text"]
    code = data[toff:toff+tsz]
    slot_to_stub = {}
    for i in range(0, len(code)-8, 4):
        w0 = struct.unpack_from("<I", code, i)[0]
        if (w0 & 0x9f00001f) == (0x90000000 | 16):  # adrp x16
            immlo=(w0>>29)&3; immhi=(w0>>5)&0x7ffff; imm=(immhi<<2)|immlo
            if imm&(1<<20): imm-=(1<<21)
            va=toff+i; page=(va&~0xfff)+(imm<<12)
            w1=struct.unpack_from("<I",code,i+4)[0]
            if (w1 & 0xffc003ff) == (0xf9400000 | (16<<5) | 17):  # ldr x17,[x16,#off]
                imm12=(w1>>10)&0xfff; target=page+imm12*8
                if target in got_slots: slot_to_stub[target]=va
    return slot_to_stub

def scan_calls(data, segs, stub_addrs):
    toff, tsz = segs["text"]
    code = data[toff:toff+tsz]
    calls = []  # (callsite_va, is_bl, stub)
    for i in range(0, len(code)-4, 4):
        w = struct.unpack_from("<I", code, i)[0]
        op = w >> 26
        if op == 0x25 or op == 0x05:  # BL or B
            imm26 = w & 0x3ffffff
            if imm26 & (1<<25): imm26 -= (1<<26)
            va = toff + i
            tgt = va + (imm26<<2)
            if tgt in stub_addrs:
                calls.append((va, op==0x25, tgt))
    return calls

def window_disasm(data, segs, va, back=48, fwd=4):
    toff,tsz=segs["text"]
    start=va-back
    md=Cs(CS_ARCH_ARM64,CS_MODE_ARM); md.detail=False
    chunk=data[toff+(start-toff):toff+(va-toff)+fwd*4+4]
    return list(md.disasm(chunk, start))

def resolve_w0(insns, call_va):
    # find insns before call_va, scan backward for w0/x0 writer
    pre=[ins for ins in insns if ins.address < call_va]
    for ins in reversed(pre):
        m=ins.mnemonic; o=ins.op_str
        if m=="bl": return "DYNAMIC(prior bl sets w0)"
        d=o.split(",")[0].strip()
        if d in ("w0","x0"):
            if m in ("mov","movz","orr") and o.rstrip().endswith(tuple("0123456789")) and "#" in o:
                return f"{o}  [{m}]"
            if m=="movn": return f"{o} [movn]"
            if m=="mov": return f"{o} [reg-mov]"
            if m.startswith("ldr"): return f"{o} [{m}]"
            if m in ("adrp","adr","add"): return f"{o} [{m}]"
            return f"{o} [{m}]"
    return "UNRESOLVED"

def analyze(path,label):
    data,segs,undef,got_for=parse(path)
    print(f"\n===== {label}")
    slots={got_for[nm]:nm for nm in undef if nm in got_for}
    stubs=find_stubs(data,segs,set(slots))
    stub_name={stub:slots[slot] for slot,stub in stubs.items()}
    for slot,nm in slots.items():
        print(f"  {nm}: stub {hex(stubs.get(slot)) if slots else '?'}")
    calls=scan_calls(data,segs,set(stub_name))
    print(f"  CALLSITES: {len(calls)}")
    out=[]
    for va,is_bl,tgt in calls:
        nm=stub_name[tgt]
        try:
            insns=window_disasm(data,segs,va)
            w0=resolve_w0(insns,va)
        except Exception as e:
            w0=f"ERR {e}"
        kind="bl" if is_bl else "b "
        out.append((va,kind,nm,w0))
    for va,kind,nm,w0 in sorted(out):
        print(f"    {hex(va)} {kind} {nm:24} w0: {w0}")
    return out

if __name__=="__main__":
    for i in range(1,len(sys.argv),2):
        analyze(sys.argv[i+1], sys.argv[i])
