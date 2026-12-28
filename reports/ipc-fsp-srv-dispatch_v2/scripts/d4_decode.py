import capstone
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
def seq(va,n=4):
    return list(md.disasm(IMG[va:va+4*n],va))
def classify(tramp):
    s=seq(tramp,4)
    if not s: return ('?',None)
    i0=s[0]
    if i0.mnemonic=='b':
        return ('ok',i0.operands[0].imm)
    if i0.mnemonic in ('mov','movz','movn'):
        # error stub: mov w0,#err ; (movk) ; ret
        return ('reject',None)
    if i0.mnemonic in ('ldp','ldr','add') :
        # epilogue -> default/return path (treat as default handler region)
        return ('default',tramp)
    if i0.mnemonic in ('cmp','subs'):
        imm=i0.operands[-1].imm; tgt=None
        for x in s[1:]:
            if x.mnemonic=='b': tgt=x.operands[0].imm
        return ('guard(%d)'%imm,tgt)
    return ('?',hex(tramp))

def decode(name, idxtab, bound, bias, tramp):
    print("\n===== %s : idxtab=%#x bound=%d bias=%d tramp=%#x ====="%(name,idxtab,bound,bias,tramp))
    rows=[]
    for idx in range(bound+1):
        b=IMG[idxtab+idx]; cmd=idx+bias
        k,t=classify(tramp+b*4)
        rows.append((cmd,b,k,t))
    for cmd,b,k,t in rows:
        if k=='ok':
            print("  cmd %4d  b=%3d -> sub_%x"%(cmd,b,t))
        elif k.startswith('guard'):
            print("  cmd %4d  b=%3d -> %s sub_%x"%(cmd,b,k,t if t else 0))
        elif k=='default':
            print("  cmd %4d  b=%3d -> default/epilogue @%#x"%(cmd,b,t))
    accepted=[(c,t) for c,b,k,t in rows if k in ('ok',) ]
    print("  accepted:",[c for c,t in accepted])

decode("DISP @0x138a0 (bound16)", 0x1e2a65, 16, 0, 0x138d8)
