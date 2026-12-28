import sys, struct, hashlib, lz4.block
for tag,path in zip(sys.argv[1::2], sys.argv[2::2]):
    data=open(path,'rb').read()
    sz=struct.unpack_from('<I',data,0)[0]
    dec=lz4.block.decompress(data[4:], uncompressed_size=sz)
    outp=sys.argv[0].rsplit('\\',1)[0]+'\\'+tag+'.nro'
    open(outp,'wb').write(dec)
    print(tag, 'size', len(dec), 'sha256', hashlib.sha256(dec).hexdigest(), '->', outp)
