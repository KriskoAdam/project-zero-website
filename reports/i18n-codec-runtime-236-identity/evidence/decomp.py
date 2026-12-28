import sys, struct, hashlib, lz4.block

def decomp(path):
    data = open(path, "rb").read()
    out_size = struct.unpack_from("<I", data, 0)[0]
    raw = data[4:]
    dec = lz4.block.decompress(raw, uncompressed_size=out_size)
    return out_size, dec

for path in sys.argv[1:]:
    try:
        out_size, dec = decomp(path)
        h = hashlib.sha256(dec).hexdigest()
        print(f"{h}  declared={out_size} actual={len(dec)}  {path}")
    except Exception as e:
        print(f"ERROR {type(e).__name__}: {e}  {path}")
