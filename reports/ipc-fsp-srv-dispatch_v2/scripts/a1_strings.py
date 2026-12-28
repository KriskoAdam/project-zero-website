import sys, struct, json, re
D=r"C:\Users\ruben.torres\AppData\Local\Temp\claude\s\516622331833\scratchpad\fs"
meta=json.load(open(D+r"\FS_meta.json"))
img=open(D+r"\FS_image.bin","rb").read()
TV=meta['text_vaddr']; RV=meta['rodata_vaddr']; DV=meta['data_vaddr']
text_size=meta['segments'][0][2]; rodata_size=meta['segments'][1][2]; data_size=meta['segments'][2][2]
print("text[%#x:%#x] rodata[%#x:%#x] data[%#x:%#x] imglen=%#x"%(TV,TV+text_size,RV,RV+rodata_size,DV,DV+data_size,len(img)))

targets=[b"fsp-srv",b"fsp-ldr",b"fsp-pr",b"fsp:",b"fsp-pr\x00",b"pr:",b"IFileSystemProxy"]
# generic: find all occurrences of these and nearby service-ish strings
for t in [b"fsp-srv",b"fsp-ldr",b"fsp-pr",b"fsp-pri"]:
    i=0
    while True:
        j=img.find(t,i)
        if j<0: break
        # vaddr: find which segment
        va=j
        ctx=img[j:j+16].split(b'\x00')[0]
        print("%-10s off=%#x  ctx=%r"%(t.decode(),va,ctx))
        i=j+1
print("---- all short 'fsp' ascii runs ----")
for m in re.finditer(rb"fsp[a-zA-Z:\-_]{1,16}", img):
    s=m.group()
    print("%#x %r"%(m.start(), s))
