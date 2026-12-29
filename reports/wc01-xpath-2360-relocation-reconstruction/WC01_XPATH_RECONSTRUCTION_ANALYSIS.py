from pathlib import Path
import hashlib, json, struct, sys, csv
from capstone import Cs, CS_ARCH_ARM64, CS_MODE_ARM
from capstone.arm64 import ARM64_OP_REG, ARM64_OP_MEM
ROOT=Path(r'C:\Users\ianbo\Desktop\switch 1 codex')
WORK=Path.cwd()/'work'; OUT=Path.cwd()/'outputs'
BINS={
 '23.0.0':ROOT/'switch/switch/analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro',
 '23.5.0':ROOT/'switch/switch/analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/webkit_wkc.nro',
 '23.6.0':WORK/'webkit_23.6.0_core3.nro',
}

def u64(b,o): return struct.unpack_from('<Q',b,o)[0]
def parse(b):
 # Find the dynamic table by its consecutive DT_RELR/DT_RELRSZ/DT_RELRENT entries.
 dyn=None
 for o in range(0,len(b)-48,8):
  if u64(b,o)==36 and u64(b,o+16)==35 and u64(b,o+32)==37:
   dyn=o; break
 if dyn is None: raise ValueError('DT_RELR dynamic table not found')
 tags={}; o=dyn
 while o+16<=len(b):
  tag,val=struct.unpack_from('<QQ',b,o); tags[tag]=val; o+=16
  if tag==0: break
 relr_off, relrsz, relrent=tags[36],tags[35],tags[37]
 if relrent!=8 or relrsz%8: raise ValueError('unexpected RELR dimensions')
 slots=[]; base=None
 for off in range(relr_off,relr_off+relrsz,8):
  ent=u64(b,off)
  if ent&1==0:
   base=ent; slots.append(ent)
  else:
   bits=ent>>1; j=1
   while bits:
    if bits&1: slots.append(base+8*j)
    bits>>=1; j+=1
   base+=63*8
 relmap={a:u64(b,a) for a in slots}
 text_start,text_end=0x80,0
 # standard NRO header segment values are relative; report gives text range start + size.
 nro_size=u64(b,0x18)
 text_end=struct.unpack_from('<I',b,0x24)[0]
 def is_code(t):
  return 0<t<text_end-4 and u32(b,t-4)==0xe7ffdefe
 def u32(b,o): return struct.unpack_from('<I',b,o)[0]
 vt=[]
 for baseoff in range(0,len(b)-0xa8,8):
  ap=baseoff+16
  if u64(b,baseoff)!=0 or u64(b,baseoff+8)!=0: continue
  first=relmap.get(ap)
  if first is None or not is_code(first): continue
  n=0
  while ap+8*n in relmap and is_code(relmap[ap+8*n]): n+=1
  if n<2: continue
  target=relmap.get(ap+0xa0) if n>20 else None
  vt.append((baseoff,ap,n,target))
 # deduplicate exact overlapping/adjacent false candidate by base; base scan only once.
 target_count={}
 for baseoff,ap,n,t in vt:
  if t is not None: target_count[t]=target_count.get(t,0)+1
 # Capstone sites with an immediate memory displacement of 0xa0.
 md=Cs(CS_ARCH_ARM64,CS_MODE_ARM); md.detail=True
 sites=[]
 for addr in range(text_start,text_end,4):
  word=u32(b,addr)
  if (word & 0xffc00000)==0xf9400000 and ((word>>10)&0xfff)==20:
   ins=next(md.disasm(b[addr:addr+4],addr),None)
   if ins: sites.append({'nro_va':ins.address,'insn':ins.mnemonic+' '+ins.op_str,'word':word})
 return {'tags':tags,'dyn':dyn,'slots':slots,'relmap':relmap,'vtables':vt,'target_count':target_count,'sites':sites,'text_end':text_end}

summary={}
for build,path in BINS.items():
 b=path.read_bytes(); ident={'artifact':str(path),'size':len(b),'sha256':hashlib.sha256(b).hexdigest()}
 x=parse(b); tc=x['target_count']
 rows=[]
 for t,n in sorted(tc.items()): rows.append({'target_nro_va':hex(t),'target_elf_vma':hex(t-0x80),'vtable_count_slot20':n,'cfi_magic':hex(struct.unpack_from('<I',b,t-4)[0])})
 with (OUT/f'WC01_XPATH_{build}_candidate_plus_a0.tsv').open('w',newline='',encoding='utf-8') as f:
  w=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter='\t');w.writeheader();w.writerows(rows)
 summary[build]={**ident,'text_end_nro_va':hex(x['text_end']),'dynamic_file_offset':hex(x['dyn']),'dt_relr_nro_va':hex(x['tags'][36]),'dt_relrsz':hex(x['tags'][35]),'dt_relrent':x['tags'][37],'relr_entries':x['tags'][35]//8,'decoded_relative_relocations':len(x['slots']),'load_bias':'0 (analysis convention)','relocation_type':'R_AARCH64_RELATIVE (DT_RELR packed form)','vtable_count':len(x['vtables']),'vtable_slot20_count':sum(1 for v in x['vtables'] if v[3] is not None),'unique_slot20_targets':len(tc),'xpath_candidate_ldr_sites':[s for s in x['sites'] if 0x19c0000<=s['nro_va']<=0x1a10000],'sample_slot20':[{ 'vtable_base_nro_va':hex(v[0]),'vptr_nro_va':hex(v[1]),'slots':v[2],'target_nro_va':hex(v[3])} for v in x['vtables'] if v[3] is not None][:3]}
 print(build,json.dumps(summary[build],indent=2))
(OUT/'WC01_XPATH_RELOCATION_SUMMARY.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
