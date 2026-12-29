import sys, os, hashlib, struct

# Project Zero — IPC CMIF Descriptor Wire Layout Audit Verification Script
# Date: 2026-12-29
# Static verification only. Exit 0 on success.

print("=== IPC CMIF Descriptor Wire Layout Audit Verifier ===")

artifacts = {
    "bsdsocket main": ("switch/switch/Firmware_23.6.0/titles/0100000000000012_bsdsocket/Program/13e72855720adedf9ebdcf88a22f1e9d.nca/section0/main", 935108, "f1be57c1b95f9faa5f2c7a030c20a1bd224d71f03415ba3cf1f41b6ecff59361"),
    "nifm main": ("switch/switch/Firmware_23.6.0/titles/010000000000000f_nifm/Program/06b33165bad446736a8f8918f9b678e5.nca/section0/main", 653260, "c149c8ddb4236d6a06d1babd05a9473066f6bce6391996d2e4f10f9c020b7eca"),
    "systemWeb main": ("switch/switch/Firmware_23.6.0/titles/0100000000001042_systemWeb/Program/2c500250512b7a14f504ac75e8388439.nca/section0/main", 7020545, "e671165cc4cc448eb676e73a9caa2e979405455513417c2bfff8c60f48892234"),
    "openWeb main": ("switch/switch/Firmware_23.6.0/titles/0100000000001043_openWeb/Program/61f91ae041feca4c539e817513df0dc9.nca/section0/main", 7007154, "7385809340d6be84110436dfdfae6ce5ce3739387dd4eb5ec677e7ef90e04f73"),
    "package2": ("switch/switch/Firmware_23.6.0/titles/0100000000000819/Data/6fbeea3424c73f1d8d0415601b148157.nca/section0/nx/package2", 2888192, "9c8f1ee82ecc844ab2425e200744d7861c7444bd57d099dd9f9244e0d8bcafcc")
}

errors = 0
for name, (path, expected_sz, expected_sha) in artifacts.items():
    if not os.path.exists(path):
        print(f"[FAIL] Missing artifact: {name} at {path}")
        errors += 1
        continue
    data = open(path, 'rb').read()
    if len(data) != expected_sz:
        print(f"[FAIL] Size mismatch for {name}: expected {expected_sz}, got {len(data)}")
        errors += 1
    sha = hashlib.sha256(data).hexdigest()
    if sha != expected_sha:
        print(f"[FAIL] SHA-256 mismatch for {name}: expected {expected_sha}, got {sha}")
        errors += 1
    else:
        print(f"[PASS] {name}: size {len(data)}, sha256 verified.")

if errors > 0:
    print(f"\nVerification failed with {errors} errors.")
    sys.exit(1)
else:
    print("\nAll baseline artifacts verified successfully.")
    sys.exit(0)
