import capstone,json
from pz import *
md=capstone.Cs(capstone.CS_ARCH_ARM64,capstone.CS_MODE_LITTLE_ENDIAN); md.detail=True
def disasm_at(va,n=3):
    out=[]
    code=IMG[va:va+4*n]
    for ins in md.disasm(code,va):
        out.append(ins)
    return out

TABLE=0x1e2551; NID=0x514; B=0x55a4; REJECT=0x55b4
def classify(cmd,b):
    tramp=B+b*4
    seq=disasm_at(tramp,3)
    if not seq: return ('?',None)
    i0=seq[0]
    if i0.mnemonic=='b':
        t=i0.operands[0].imm
        if t==REJECT or tramp==REJECT: return ('reject',None)
        return ('ok',t)
    if i0.mnemonic in ('mov','movz') :  # error stub start
        return ('reject',None)
    if i0.mnemonic in ('cmp','subs'):
        # guarded: cmp w4,#imm ; b.ne reject ; b target
        imm=i0.operands[-1].imm
        tgt=None
        for ins in seq[1:]:
            if ins.mnemonic=='b': tgt=ins.operands[0].imm
        if cmd==imm and tgt is not None: return ('ok',tgt)
        return ('reject',None)
    return ('?',hex(tramp))

rows=[]
for idx in range(NID):
    cmd=idx+1; b=IMG[TABLE+idx]
    if b==0:
        rows.append((cmd,'default',0x57e0)); continue
    kind,t=classify(cmd,b)
    rows.append((cmd,kind,t))

ok=[(c,t) for c,k,t in rows if k=='ok']
rej=[c for c,k,t in rows if k=='reject']
default=[c for c,k,t in rows if k=='default']
other=[(c,k,t) for c,k,t in rows if k=='?']
print("ACCEPTED (distinct handler) commands:",len(ok))
print("default(b==0):",len(default)," rejected(stub):",len(rej)," unresolved:",len(other))
print("distinct handlers:",len(set(t for c,t in ok)))
print("\n== fsp-srv (IFileSystemProxy) accepted command -> handler ==")
for c,t in ok:
    print("  cmd %4d -> sub_%x"%(c,t))
# save json
json.dump({'accepted':[[c,t] for c,t in ok],'rejected':rej,'default_handler':0x57e0,
           'dispatcher':0x5580,'index_table':TABLE,'tramp_base':B},
          open('fsp_srv_cmdtable.json','w'),indent=0)
print("\n(default handler sub_57e0 used for %d ids with b==0; reject stub sub_55b4 for %d ids)"%(len(default),len(rej)))
if other: print("unresolved:",other[:20])
