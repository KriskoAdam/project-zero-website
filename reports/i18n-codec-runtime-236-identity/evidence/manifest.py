import hashlib, os
root=r"C:\Users\<removed>\Downloads\switch\switch"
sp=r"C:\Users\<removed>\AppData\Local\Temp\claude\s\372654841673\scratchpad"
files=[
 ("23.6.0 firmware NCA  core_0 peer_wkc.nro.lz4", root+r"\Firmware_23.6.0\titles\0100000000000803\Data\d1863a4995912558a765d9d5a8ebde15.nca\section0\nro\netfront\core_0\Default\cfi_nocfi\peer_wkc.nro.lz4"),
 ("23.6.0 firmware NCA  core_3 peer_wkc.nro.lz4", root+r"\Firmware_23.6.0\titles\0100000000000803\Data\d1863a4995912558a765d9d5a8ebde15.nca\section0\nro\netfront\core_3\Default\cfi_nncfi\peer_wkc.nro.lz4"),
 ("23.6.0 BrowserDll    core_0 peer_wkc.nro.lz4", root+r"\BrowserDll\BrowserDll_23.6.0\nro\netfront\core_0\Default\cfi_nocfi\peer_wkc.nro.lz4"),
 ("23.6.0 BrowserDll    core_3 peer_wkc.nro.lz4", root+r"\BrowserDll\BrowserDll_23.6.0\nro\netfront\core_3\Default\cfi_nncfi\peer_wkc.nro.lz4"),
 ("23.5.0 BrowserDll    core_0 peer_wkc.nro.lz4", root+r"\BrowserDll\BrowserDll_23.5.0\nro\netfront\core_0\Default\cfi_nocfi\peer_wkc.nro.lz4"),
 ("23.5.0 BrowserDll    core_3 peer_wkc.nro.lz4", root+r"\BrowserDll\BrowserDll_23.5.0\nro\netfront\core_3\Default\cfi_nncfi\peer_wkc.nro.lz4"),
 ("23.5.0 decompressed  core_0 peer_wkc.nro",     root+r"\analysis\nro_unpacked\23.5.0\nro\netfront\core_0\Default\cfi_nocfi\peer_wkc.nro"),
 ("23.5.0 decompressed  core_3 peer_wkc.nro",     root+r"\analysis\nro_unpacked\23.5.0\nro\netfront\core_3\Default\cfi_nncfi\peer_wkc.nro"),
 ("23.6.0 decompressed  core_0 peer_wkc.nro (regen)", sp+r"\peer_c0_236.nro"),
 ("23.6.0 decompressed  core_3 peer_wkc.nro (regen)", sp+r"\peer_c3_236.nro"),
 ("23.5.0 webkit_wkc core_3 (decompressed)",       sp+r"\webkit_c3_235.nro"),
 ("23.6.0 webkit_wkc core_3 (decompressed)",       sp+r"\webkit_c3_236.nro"),
 ("23.6.0 webkit_wkc core_0 (decompressed)",       sp+r"\webkit_c0_236.nro"),
]
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for ch in iter(lambda:f.read(1<<20),b''): h.update(ch)
    return h.hexdigest(), os.path.getsize(p)
for label,p in files:
    if os.path.exists(p):
        d,n=sha(p); print(f"{d}  {n:>10}  {label}")
    else:
        print(f"{'MISSING':<64}  {'':>10}  {label}  [{p}]")
