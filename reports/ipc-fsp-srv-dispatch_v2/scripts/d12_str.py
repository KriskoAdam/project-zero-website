from pz import *
for a in (0x1e557c,0x1e566a,0x1e2fe6,0x1e5578,0x258bc8,0x258bf8,0x258700):
    if a>=0x258000:
        p=u64(a); print("%#x -> ptr %#x : %r"%(a,p,cstr(p,120)))
    else:
        print("%#x : %r"%(a,cstr(a,120)))
print("\n--- scan rodata 0x1e5560..0x1e5720 for strings ---")
o=0x1e5560
while o<0x1e5720:
    if 32<=IMG[o]<127:
        s=cstr(o,160); print("  %#x: %r"%(o,s)); o+=len(s)+1
    else: o+=1
