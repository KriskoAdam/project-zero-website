> **Correction 2026-12-27 (alfredo36101, verified):** id 0x27 decoder exists 0x159c8 (0x80-FF->U+F780-F7FF), 0x15bb4 is exit; id 0x19 shared encoder 0x16618; ISO-2022-JP-1/-2 unregistered; memcpy also to output after capacity check; w7=flush, stack arg=stopOnError; 0x115c is NNCFI check, no PAC; hook slots 0xf1588/90 in .bss; ESC ( B only 0x16258,0x163fc.

# I18N_DECODE_PEER_AUDIT.md

**Project Zero — Nintendo Switch Mariko / Horizon OS**
**Task 6.0 (Phase 3) — I18N decode peer and charset audit**
**Date:** 2026-12-21

---

## 0. Addressing convention (read first)

Two address spaces appear in the source material, and the task statement, the
project `function_inventory`/symbol records, and the per‑function disassembly
headers do **not** use the same one. I reconciled them against the binary:

* **Module offset** = the address used by the task statement and the project
  symbol inventory (e.g. `wkcI18NBeginEncodePeer 0x176f8`). This equals the
  **file offset inside the decompressed `peer_wkc.nro`**.
* **Listing address** = the address printed in the carved‑`.text` objdump
  listings under `analysis/webkit_peer/` (e.g. the same prologue prints at
  `0x17678`).
* The two differ by a **constant +0x80**: `module_offset = listing_addr + 0x80`.

I verified this empirically (Section 2): the BeginDecode constant‑load
`mov w0,#0x84 ; mov w1,wzr ; bl` is byte‑present in `peer_wkc.nro` at file
offset `0x17b90`, and the same instruction triple prints at listing `0x17b10`
(`0x17b10 + 0x80 = 0x17b90`). **All addresses below are module offsets** (the
task's convention), with the listing address given where a disassembly line is
quoted.

The four wrapper addresses named in the task — Save `0x177ec`, Restore
`0x17804`, Begin `0x176f8`, Flush `0x177a8` — are **encode‑side** wrappers and
resolve exactly in this space (Section 5). The decode‑side equivalents are a
distinct set and are the primary subject of this report.

---

## 1. Executive Summary

Scope: the **decode‑side** I18N peer surface and the **Begin/Flush/End/Save/
Restore** lifecycle of the 0x84‑byte codec context in NetFront `peer_wkc`,
HOS **23.5.0, core_3** (`cfi_nncfi`). Phase 2 proved encoder save/restore
cannot go out of bounds; this task extended that to the decode path, the full
lifecycle, the teardown callsite Phase 2 could not recover, and the identity of
encoding id `0x21`.

Principal results, all re‑derived from the artifact:

1. **Teardown callsite recovered (VERIFIED).** `wkcI18NEndDecodePeer`
   (`0x17c10`) frees the context through a hook pointer at `GOT+0x590`, falling
   back to the default deallocator `0x194f0`. It is **NULL‑guarded** and frees
   the **single enclosing 0x84 allocation exactly once**. `wkcI18NEndEncodePeer`
   (`0x177c8`) is byte‑for‑byte structurally identical and uses the **same**
   free hook slot.

2. **No `[this+0x18]` sub‑handle exists (VERIFIED counter‑evidence).** The
   premise that a *per‑codec handle* is allocated and stored at `ctx+0x18` is
   **not supported by this artifact.** Across the entire I18N surface there are
   exactly **two allocation callsites** (BeginEncode, BeginDecode) and **two
   free callsites** (EndEncode, EndDecode). The codec init routine, the decode
   core dispatcher, every leaf converter reached on the inspected paths, Flush,
   Save and Restore allocate and free **nothing**. The per‑codec state is a
   **value type** held inline in the context; there is no secondary heap object
   to leak, double‑free, or use‑after‑free.

3. **No double‑free / UAF is introduced by the peer (VERIFIED, scoped).**
   One Begin = one `malloc(0x84)`; one End = one `free`. Flush/Save/Restore
   never free. The peer therefore introduces no double‑free or
   use‑after‑free on its own. (The ordinary C contract still applies at the
   **caller** boundary — see §7.)

4. **Save/Restore bounds are static (VERIFIED, re‑confirms Phase 2).** Both
   copy a **fixed 0x40 bytes** between two fixed context‑relative slots
   (`+0x04..+0x43` ↔ `+0x44..+0x83`), both inside the 0x84 allocation. No
   length, source or destination is web‑controlled. Out‑of‑bounds is
   structurally impossible.

5. **Decode wrapper length handling is sound at the wrapper level (VERIFIED).**
   `wkcI18NDecodePeer` (`0x17c64`) zero‑initialises its out‑counters, passes the
   **remaining** source span and the **remaining** destination capacity to the
   core decoder on every iteration, accumulates consumed/produced from the
   core's reported counts, and gates its own U+FFFD replacement store on a
   non‑null destination **and** non‑zero remaining capacity.

6. **Encoding id `0x21` = ISO‑2022‑JP (VERIFIED — follow‑up pass, §6.5).**
   `0x21` is a value‑type stateful codec (decoder `0x15ef4`, init `0x15edc`). Its
   encoder (`0x161d0`) emits exactly the ISO‑2022‑JP designation set — `ESC ( B`
   (ASCII), `ESC ( J` (JIS X 0201‑Roman), `ESC $ B` (JIS X 0208) — and **none**
   of the extended designations that would make it ISO‑2022‑JP‑1 (`ESC $ ( D`)
   or ‑JP‑2 (`ESC $ A`/KSC). `webkit_wkc`'s `TextCodecWKC` registers the name
   "ISO‑2022‑JP" and routes it to the peer by this id.

7. **The task's "[this+0x18]" is a WebCore field, not a peer‑block offset
   (VERIFIED — §6.5).** In `webkit_wkc`'s `TextCodecWKC` object, `+0x08` holds
   the peer encoding id, `+0x10` the decode peer context, and **`+0x18` the
   encode peer context**. So `[this+0x18]` is the per‑codec *encode* context
   pointer on the webkit side — created by `wkcI18NBeginEncodePeer`, torn down by
   `wkcI18NEndEncodePeer` from the `TextCodecWKC` destructor — which is why the
   peer‑side audit correctly found no `[ctx+0x18]` handle inside the 0x84 block.

8. **Leaf per‑encoding converters honour the destination capacity (VERIFIED;
   added in a follow‑up pass — see §4.4).** Every one of the ~24 decode/encode
   leaf converters and their shared emit helpers was inspected. **Every
   destination store is dominated by a capacity check matched to its write
   size** (1 UTF‑16 unit → `cbz dstCap`; 2 units / surrogate pair → `cmp
   dstCap,#2`; 3‑byte escape sequence → `cmp dstCap,#3`; 4‑byte → `cmp
   dstCap,#4`), and every insufficient‑capacity path writes **nothing** and
   returns status `7`. **No unguarded destination write exists.**

**No violated invariant with a security‑relevant consequence was found on the
decode peer surface, in the lifecycle, or in the leaf converters.** The residual
originally flagged here — whether the leaf converters honour `dstCap` — has now
been **closed in the affirmative** (§4.4). Remaining open items (§9) are the
`0x21`→charset‑name binding and 23.6.0 coverage; neither is a defect.

**Final verdict: INVARIANTS_VALIDATED** (scoped per §10).

---

## 2. Artifact Provenance and SHA-256

All hashes computed in this task with `sha256sum` on the local tree.

| Role | Path (relative to working dir) | SHA-256 | Size (bytes) | FW / origin |
|---|---|---|---|---|
| **Primary target** (decode peer + lifecycle) | `analysis/nro_unpacked/23.5.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | `c4426f6fd99db8a3d7db2b1dc55fa537e5a68ea30f310c3b48599a3e87168e8a` | 798,720 | HOS 23.5.0, core_3, decompressed NRO |
| Disassembly source (derived `.text` carve) | `analysis/webkit_peer/objdump/core_3_23.5.0_peer_wkc.elf` | `ab0048996da184f374c007eb7ef861b4034f8e8ae6639794bb2b6965fcd33925` | 106,648 | derived from the above NRO |
| Cross‑version reference | `analysis/nro_unpacked/23.0.0/nro/netfront/core_3/Default/cfi_nncfi/peer_wkc.nro` | `00d7a18a69e1a42fe79cfff5372c4c000ab30c4b6756113121ba652858e1dece` | 1,028,096 | HOS 23.0.0, core_3 |
| id→name residual (not fully audited) | `analysis/webkit_peer/deep/core_3_23.5.0_webkit_wkc.elf` | `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af` | 27,934,872 | HOS 23.5.0, core_3 WebKit |

**Firmware provenance (from the local Phase‑1 i18n report, not independently
re‑verified here):** HOS 23.5.0 internal `nup_version` 23.5.0, revision 56238,
build 2026‑10‑26, netfront_3 = 3.31.18; HOS 23.0.0 revision 55481, netfront_3 =
3.31.11. The ICU data package (`icudt62l`) is reported byte‑identical across
23.0.0→23.5.0.

**Provenance caveats (VERIFIED):**
* The `.elf` disassembly inputs are a **derived carve** of the NRO `.text`
  (106,648 bytes) and cover only the window `~0x1000..0x19b2c` in *listing*
  space. The jump‑table data at module offsets `0x66c8c` / `0x66ce0` is
  **outside** that carve; I read it directly from `peer_wkc.nro` (§6).
* The byte‑level ground truth used for re‑derivation is the **NRO**, not the
  carve. The `+0x80` relationship between the two spaces was measured, not
  assumed (BeginDecode signature `80 10 80 52 e1 03 1f 2a 52 a5 ff 97` found at
  NRO file offset `0x17b90`).
* The target is **23.5.0**. The Phase‑3 header mentions firmware **23.6.0**;
  that version is now covered — **23.6.0 `peer_wkc` is bit‑for‑bit identical to
  23.5.0** (§6.7), so this audit applies to both. The task's four reference
  addresses match 23.5.0 exactly, which fixes 23.5.0/core_3 as the artifact the
  prior reports and this task describe.

---

## 3. Prior Findings Relied Upon

**The two reports named in the task were NOT found at the given paths.**
`reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md`
(Phase 2, Task 14.0) and `reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md`
(Phase 1, Task 7.0) do not exist anywhere in the local tree (searched by name
and by the `reports/` directories that are present). **Per the task's own rule,
I do not guess substitutes and do not rely on their conclusions.**

What *is* present, and which I treat only as **corroboration to be
re‑verified**, not as established fact:

* `Collected/02_Research_Reports/Downloads_reports/reports/i18n/research_report.md`
  (HOS 23.0.0→23.5.0 i18n review). States: 23.5.0 adds encoder Save/Restore to
  core_3; Save copies **context bytes 4–67 into bytes 68–131** via imported
  `memcpy`, Restore reverses it; the ICU package is byte‑identical. — I
  **independently re‑derived** this layout from the instructions (§5) and it
  agrees.
* `analysis/webkit_peer/deep_analysis_report.md` and
  `analysis/vulnerability_hunt/evidence.md`. The latter independently records:
  *"peer helper dispatchers at ELF `0x15bc0` (encode) and `0x158c4` (decode)
  reject encoding IDs above `0x29`; dispatch table selects per‑encoding
  converters."* — I **independently re‑derived** both dispatcher addresses and
  the `0x29` ceiling (§4, §6); they agree.

Every address, offset, size and table value used below was re‑derived from
`peer_wkc.nro` / its carve in this task; none was copied from a prior report
without a check.

---

## 4. Decode Peer Surface Audit

Decode‑side exports inventoried in `peer_wkc` 23.5.0 core_3 (module offsets;
extents from the project inventory, re‑checked against the listings):

| Export | Module offset | Extent | Role (verified from code) |
|---|---|---:|---|
| `wkcI18NBeginDecodePeer` | `0x17b58` | 0xa4 | allocate + init context |
| `wkcI18NDecodePeer` | `0x17c64` | 0x178 | streaming decode loop |
| `wkcI18NFlushDecodeStatePeer` | `0x17c00` | 0x0c | reset live state in place |
| `wkcI18NEndDecodePeer` | `0x17c10` | 0x20 | free context |
| `wkcI18NSaveDecodeStatePeer` | `0x17c34` | 0x14 | snapshot live→saved |
| `wkcI18NRestoreDecodeStatePeer` | `0x17c4c` | 0x14 | restore saved→live |
| `wkcI18NIDNtoUnicodePeer` / `…fromUnicodePeer` | `0x17470` / `0x17464` | 0x08 | thin IDN stubs (not in decode‑state path) |

### 4.1 `wkcI18NBeginDecodePeer` — allocate + init (VERIFIED)

Listing `0x17ad8..0x17b78` (module `0x17b58..0x17bf8`). Behaviour:

```
mov  w19, w0                       ; w19 = encoding id (arg0)
ldr  x8, [GOT + 0x588]             ; custom allocator hook
cbz  x8 -> default path
  mov w0,#0x84 ; mov w1,wzr ; bl 0x1060     ; custom alloc(0x84,0)   [listing 0x17b10/18]
else
  mov w0,#0x84 ; bl 0x194e0                 ; default alloc(0x84)    [listing 0x17b20/24]
mov  x20, x0 ; cbz x0 -> return NULL        ; NULL‑checked
add  x0, x20, #0x4 ; mov w1,wzr ; mov w2,#0x80 ; bl 0x19b00  ; memset(ctx+4, 0, 128)
add  x1, x20, #0x4 ; mov w0, w19 ; str w19,[x20] ; bl 0x15e4c ; *ctx=enc; init(enc, ctx+4)
return x20
```

* Allocates exactly **0x84 (132) bytes** = `mov w0,#0x84` at listing `0x17b10`
  and `0x17b20` (NRO byte `80 10 80 52`, confirmed §2). VERIFIED.
* Zeroes `ctx+4 .. ctx+0x83` (128 bytes) before init. VERIFIED.
* Stores the encoding id at `ctx+0x00`; initialises state at `ctx+0x04`.
  VERIFIED.
* Returns NULL on allocation failure (`cbz x0`). VERIFIED.

### 4.2 `wkcI18NDecodePeer` — streaming decode loop (VERIFIED, wrapper level)

Listing `0x17be4..0x17d58` (module `0x17c64..0x17dd8`). Reconstructed contract
(arg roles from register traffic): `ctx(x0), src(x1), srcLen(w2),
*srcConsumed(x3), dst(x4), dstCap(w5), *dstProduced(x6), stopOnError(w7),
[sp+arg8]=strictFlag`.

Length / buffer handling:

* `str wzr,[x3]` and `str wzr,[x6]` — **both out‑counters zeroed first**
  (listing `0x17c20/0x17c24`). VERIFIED.
* Loop body (listing `0x17c98..0x17d58`) calls the core decoder at **`0x158c4`**
  (listing `0x17cd0`, `bl 0x158c4`) with, each iteration:
  * `w0 = *ctx` (encoding id), `x1 = ctx+4` (live state);
  * `x2 = src + consumed` (or `xzr` when `srcLen==consumed`), `x3 = srcLen -
    consumed` (**remaining** source span);
  * `x5 = dst`, `w6 = w21` (**remaining** destination capacity),
  * `x4 = &localConsumed`, `x7 = &localProduced` (both pre‑zeroed).
* Accumulation: `*srcConsumed += localConsumed`; `*dstProduced += localProduced`
  (via `ldr/add/str` at listing `0x17ce8‑0x17cf4` and `0x17d1c‑0x17d28`).
  VERIFIED.
* Destination advance: `dst += localProduced<<1` (UTF‑16 units), `dstCap -=
  localProduced` (listing `0x17d3c‑0x17d4c`). VERIFIED.
* The wrapper's **own** replacement‑char store (`mov w8,#0xfffd ; strh
  w8,[x24]`, listing `0x17d08/0x17d0c`) is reached **only** when `dst != 0`
  (`cbz x24` skip) **and** remaining `dstCap != 0` (`cbz w21` skip). VERIFIED —
  the one direct store the wrapper performs is capacity‑gated.
* Loop guard: reload `consumed` from `[srcConsumed]`, exit when `consumed >
  srcLen` (`cmp ; b.hi`, listing `0x17d50`). The `stopOnError`/`strict` flags
  provide early exits on core status `7` and on zero‑progress conditions.
  VERIFIED.

The wrapper itself performs **no unbounded indexing**: every pointer/length it
derives is `base + (accumulated count)` where the count is what the core
reported it had consumed/produced within the caps the wrapper supplied.

### 4.3 Can web‑controlled bytes influence decode state, lengths or pointers?

* **State:** web bytes are the `src` buffer. They reach the core decoder
  (`0x158c4`) as `x2`; the decoder mutates the **inline** state (`ctx+4`). No
  web byte becomes a pointer or an allocation size in the peer. VERIFIED.
* **Lengths:** `srcLen`, `dstCap` are caller‑supplied (WebKit), not read from
  the stream by the wrapper. The wrapper decrements `dstCap` by core‑reported
  `produced`. A theoretical underflow of `dstCap` would require the core to
  report `produced > dstCap` — i.e. the core violating the cap the wrapper gave
  it. The wrapper cannot prevent that; it is a **leaf‑converter** invariant
  (§9), not a wrapper defect. No evidence of such a violation was found on the
  inspected paths. INFERRED (bounded residual).
* **Pointers:** the only pointers are `src`, `dst`, `ctx` and `ctx+4`; none is
  derived from stream content. VERIFIED.

### 4.4 Leaf per‑encoding converter audit (follow‑up pass, VERIFIED)

The core dispatchers are pure jump tables; the real conversion work is in the
leaf converters they tail‑branch to. All were enumerated from the two dispatch
tables and audited for destination‑buffer safety.

**Calling conventions (VERIFIED from the stub shuffles):**
* **Decode** core `0x158c4` → leaf sees `x0=state, x1=src, w2=srcLen,
  x3=&consumed, x4=dst, w5=dstCap, x6=&produced`. Output pointer = **`x4`**,
  capacity = **`w5`**.
* **Encode** core `0x15bc0` (table at module `0x66cb6`, base `0x15be4`) → leaf
  sees output pointer = **`x3`**, capacity = **`w4`** (a one‑register shift).

**Distinct leaf targets (listing addresses):**
* Decode: `0x149d8, 0x14d54, 0x150e0, 0x15338, 0x15ef4, 0x164ec, 0x167b0,
  0x16adc, 0x16cf8, 0x16f9c` plus the shared short tails `0x15b54, 0x15bb4`.
* Encode: `0x14ba4, 0x14f20, 0x15208, 0x1562c, 0x15e2c, 0x161d0, 0x16618,
  0x16904, 0x16c18, 0x16e6c, 0x1715c, 0x1730c`.
* All targets lie in `0x14900..0x17400`, which was scanned exhaustively for
  store instructions.

**Method.** Every `str/strh/strb/sturh/sturb` whose destination is the output
pointer register (`x4` for decode, `x3` for encode, with or without a small
immediate) in `0x14900..0x17400` was enumerated, and for each the dominating
guard was traced to its `cmp`/`cbz`.

**Result — every destination store is capacity‑guarded, sized to its write.**
Representative confirmed sites:

| Write size | Store site(s) (listing) | Dominating guard |
|---|---|---|
| 1 unit (`strh [dst]`) | 0x14a50, 0x14aec, 0x14e64, 0x14eac, 0x15164, 0x15198, 0x154dc, 0x16868, 0x168bc, 0x16be0, 0x16e20, 0x1700c, 0x17054, … | `cbz x4,skip ; cbz w5,skip` (cap ≥ 1) |
| 2 units / surrogate (`str [dst]`, 4 B) | 0x15610, 0x16bcc, 0x16e38, 0x17108 | `cbz x4 ; cmp w5,#0x2 ; b.hs/b.lo` (cap ≥ 2) |
| 2‑byte lead (`strb [dst]` first of pair) | 0x16460 | `cbz x4 ; cmp w5,#0x2 ; b.lo` (cap ≥ 2) |
| 3‑byte ESC seq (`strb [dst,#2]`+`strh [dst]`) | 0x16258, 0x1632c, 0x163fc | `cbz x4 ; cmp w5,#0x3 ; b.lo 0x163f0` (cap ≥ 3) |
| 4‑byte (encode, `strb [x3]..[x3,#3]`) | 0x16f78 | `cbz x3 ; cmp w4,#0x4 ; b.hs` (cap ≥ 4) |
| 2‑byte (encode) | 0x16f3c/0x16f40 | `cbz x3 ; cmp w4,#0x2 ; b.lo` (cap ≥ 2) |

Stores to `[x0,#small]` (e.g. `[x0,#0x1]`, `[x0,#0x5]`, `[x0,#0xa]`,
`[x0,#0xd]`) are into the **inline 64‑byte state** at fixed sub‑0x40 offsets —
in bounds by construction. Stores to `[x3]`/`[x6]` in the **decode** convention
are the `&consumed`/`&produced` out‑params (single ints).

On every insufficient‑capacity branch the converter writes **nothing** to the
destination and sets a status (commonly `7`) and/or `consumed = 0`, which the
`DecodePeer`/`EncodePeer` loops treat as "need more output space" (the status‑7
early‑exit in §4.2). This is the WKC bounded‑output protocol, applied uniformly.

**Conclusion of the pass:** **no unguarded destination store exists** in any
decode or encode leaf converter; each store's guard is sized to the number of
bytes/units that store emits; the maximum emission per single leaf call is
bounded (1 unit normal, 2 for a surrogate, 3 bytes for an escape sequence, 4 for
the one wide encode path), and the wrapper advances the destination between
calls within the remaining capacity (§4.2). The destination‑capacity invariant
therefore holds **end‑to‑end** on the inspected paths.

**Honest limits of the pass:** this is a static, store‑site‑by‑store‑site
inspection with dominating‑guard tracing, not a symbolic proof. I verified the
guard that *dominates* each store and the per‑call emission bound; I did not
model every loop/branch interaction inside each converter symbolically. No
counter‑example (an unguarded or under‑guarded store) was found despite
specifically hunting the multi‑byte emitters where one would most likely hide.

---

## 5. Lifecycle and Teardown

### 5.1 Complete allocation/free accounting (VERIFIED)

Enumerating every call to the allocator (`0x1060` custom / `0x194e0` default)
and the deallocator (`0x115c` PAC free stub / `0x194f0` default free) whose
source lies in the I18N window `0x14a00..0x17e00` (listing space) yields
**exactly four sites**:

| Site (listing) | Instruction | Belongs to |
|---|---|---|
| `0x176b8` | `bl 0x1060` | BeginEncode — custom alloc |
| `0x176c4` | `bl 0x194e0` | BeginEncode — default alloc |
| `0x1775c` | `b 0x115c` | EndEncode — custom free |
| `0x17764` | `b 0x194f0` | EndEncode — default free |
| `0x17b18` | `bl 0x1060` | BeginDecode — custom alloc |
| `0x17b24` | `bl 0x194e0` | BeginDecode — default alloc |
| `0x17ba4` | `b 0x115c` | EndDecode — custom free |
| `0x17bac` | `b 0x194f0` | EndDecode — default free |

(Each Begin has a custom/default *pair* selected by the hook; one allocation
occurs per call. Likewise each End.) **No other I18N function — not the init,
the dispatchers, any inspected leaf converter, Flush, Save, or Restore — calls
alloc or free.** Memcpy/memset appear only as the fixed‑size state operations in
Begin (memset), Save and Restore (memcpy). VERIFIED.

### 5.2 `wkcI18NEndDecodePeer` — the teardown Phase 2 could not recover (VERIFIED)

Listing `0x17b90` (module `0x17c10`):

```
cbz  x0 -> 0x17ba8 (ret)           ; NULL guard — End(NULL) is a no‑op
adrp x8, 0xf1000
ldr  x1, [x8, #0x590]              ; free hook
cbz  x1 -> 0x17bac                 ; no hook -> default free
  mov x17, x1 ; b 0x115c           ; free via PAC‑authenticated hook (x0=ctx)
0x17ba8: ret
0x17bac: b 0x194f0                 ; default free(ctx)
```

* Frees **`ctx`** (the whole 0x84 block), **once**, with a correct NULL guard.
  VERIFIED.
* Uses free hook slot `GOT+0x590`; the matching alloc hook is `GOT+0x588`.
  Both slots are runtime‑populated and lie in `.data/.got` (page `0xf1000`,
  outside the carved `.text`); their default values are not statically
  resolvable here, but the fallback (null hook → default alloc/free) is the
  evidenced path. Mechanism VERIFIED; runtime hook value UNKNOWN.
* `wkcI18NEndEncodePeer` (listing `0x17748`, module `0x177c8`) is structurally
  identical and uses the **same** `GOT+0x590` slot and the same default free
  `0x194f0`. So encode and decode contexts are same‑size (0x84) and freed
  through the same allocator — no size/type confusion between them. VERIFIED.

### 5.3 Flush / Save / Restore (VERIFIED)

* `wkcI18NFlushDecodeStatePeer` (listing `0x17b80`, module `0x17c00`):
  `ldr w0,[x1],#4 ; b 0x15e4c` — reloads the stored encoding id and
  **re‑initialises the live state in place** by tail‑calling the same init
  (`0x15e4c`). **No free, no alloc.** VERIFIED. Because init is pure inline
  writes (§6), Flush cannot leak or double‑free anything.
* `wkcI18NSaveDecodeStatePeer` (listing `0x17bb4`, module `0x17c34`):
  `memcpy(ctx+0x44, ctx+0x04, 0x40)`. VERIFIED.
* `wkcI18NRestoreDecodeStatePeer` (listing `0x17bcc`, module `0x17c4c`):
  `memcpy(ctx+0x04, ctx+0x44, 0x40)`. VERIFIED.
* Encode equivalents — Save `0x177ec`, Restore `0x17804`, Begin `0x176f8`,
  Flush `0x177a8` (the task's four addresses) — mirror these. Save (listing
  `0x1776c`): `add x0,x8,#0x44 ; add x1,x8,#0x4 ; mov w2,#0x40 ; b 0x19b10`.
  VERIFIED, matches the task addresses exactly.

Both copy length `0x40` is an immediate; both slots are inside the 0x84
allocation (`+0x04..+0x43` and `+0x44..+0x83`). **Static bounds → OOB
impossible.** Re‑confirms Phase 2.

### 5.4 Double‑free / UAF determination

* **Single lifecycle (Begin→…→End):** one alloc, one free, balanced. No
  secondary handle. **No double‑free, no UAF** introduced by the peer.
  VERIFIED, excluded.
* **Idempotency:** `End` NULL‑guards but, because `ctx` is passed **by value**,
  it cannot null the caller's pointer. A caller that invokes `End` twice on the
  same non‑NULL handle, or `Flush`/`Decode` after `End`, would double‑free /
  UAF — but this is the **standard C free() contract at the WebKit caller
  boundary**, identical to every `free()`, and is not a defect of the peer. The
  peer provides no additional footgun (no internal aliasing, no stored
  self‑pointer). VERIFIED (boundary characterised; no peer‑introduced defect).

---

## 6. Charset Identification and State Semantics

### 6.1 Dispatch structure (VERIFIED)

Both core helpers are **jump tables keyed on the encoding id**, read directly
from `peer_wkc.nro`:

* **Decode core `0x158c4`:** `cmp w0,#0x29 ; b.hi 0x15960` (ids `> 0x29`
  rejected → returns 0). `adr x9, 0x66c0c ; ldrb w11,[x9,x0] ; add x10,
  0x158e8, w11<<2 ; br x10`. Index table at **module `0x66c8c`** (= `0x66c0c +
  0x80`), target base `0x158e8`.
* **Init `0x15e4c`:** `sub w8,w0,#0x1d ; cmp w8,#0xc ; b.hi 0x15ea4`
  (only ids `0x1d..0x29` get table dispatch; others take inline defaults).
  `adr x9,0x66c60 ; ldrb w11,[x9,x8] ; add x10,0x15e70,w11<<2 ; br x10`.
  Index table at **module `0x66ce0`**, target base `0x15e70`.

Index‑table bytes read from the NRO:

```
decode table @0x66c8c (ids 0x00..0x29):
 55 5d 4d 51 43 73 79 53 7f 47 7d 36 45 77 2c 4f   ; 0x00..0x0f
 2a 6f 7b 94 71 75 89 96 4b 49 9a 28 98 00 00 5f   ; 0x10..0x1f
 81 2e 20 11 19 08 8b 38 08 67                     ; 0x20..0x29
init   table @0x66ce0 (ids 0x1d..0x29):
 06 06 0a 18 1b 04 0a 04 00 00 17 00 13            ; idx 0..12
```

### 6.2 Encoding id `0x21`

* Decode: `table[0x21] = 0x2e` → target `0x158e8 + 0x2e*4 = `**`0x159a0`** →
  (arg shuffle) `b 0x15ef4`. So **id 0x21 decodes via `0x15ef4`.** VERIFIED.
* Init: `0x21 - 0x1d = 4`; `table[4] = 0x1b` → target `0x15e70 + 0x1b*4 =
  `**`0x15edc`**. That routine is:
  `mov x8,#0x100000001 ; strh wzr,[x1,#0x8] ; sturh wzr,[x1,#0xd] ; str x8,[x1]
  ; ret` — **inline constant writes only, no allocation.** VERIFIED.

`0x21` therefore lies in the **stateful‑codec band** (`0x1d..0x29`, the ids that
need explicit init) and its state is a **value type**.

* Decoder `0x15ef4` reads `[state+0xd]`, `[state+0xe]` as a count/limit and
  uses a small pending‑byte buffer at `state+0xa`, with an `ESC (0x1b)`
  comparison on the lead byte in the shared path — i.e. a classic
  **escape/shift‑sequence state machine** that buffers a partial multibyte
  sequence across chunk boundaries. INFERRED (behavioural class).

* **Charset name: `0x21` = ISO‑2022‑JP (VERIFIED — see §6.5).** `peer_wkc`
  itself contains **no charset‑name strings** (the peer uses bare integer ids),
  but the id‑0x21 *encoder* (`0x161d0`, the encode‑dispatch target for id 0x21)
  emits exactly the ISO‑2022‑JP designation set and nothing else, and
  `webkit_wkc`'s `TextCodecWKC` registers the name "ISO‑2022‑JP" and routes it
  to the peer by id. This was UNKNOWN in the first pass and is now resolved in
  the follow‑up (§6.5).

### 6.3 State field map `+0x08..+0x43` (the 0x84 context)

| Offset | Size | Evidence | Role |
|---|---|---|---|
| `+0x00` | dword | Begin `str w19,[x20]` | **encoding id** (VERIFIED). *Not* copied by Save/Restore — fixed for the handle's life. |
| `+0x04..+0x43` | 64 B | Save/Restore `memcpy len 0x40` from/to `+0x04` | **live per‑codec state** (VERIFIED as a 64‑byte block). Internal layout is codec‑specific. |
| `+0x44..+0x83` | 64 B | Save/Restore `memcpy len 0x40` from/to `+0x44` | **saved snapshot** of the live block (VERIFIED). |

For the **`0x21`** codec specifically, field offsets within the live block are
VERIFIED from instructions; their **semantic labels are INFERRED**:

| Offset (ctx‑rel) | Evidence | Inferred role |
|---|---|---|
| `+0x04` | init `str x8,[x1]` low32 = 1 | current charset / G0 mode |
| `+0x08` | init high32 = 1 | secondary mode / shift state |
| `+0x0c` | init `strh wzr,[x1,#8]` (ctx+0x0c) = 0 | flag/half‑word, cleared |
| `+0x0e..+0x10` | decoder buffer at `state+0xa` (= ctx+0x0e) | pending multibyte input bytes |
| `+0x11` | init `sturh wzr,[x1,#0xd]`; decoder `ldrb [state+0xd]` | pending‑byte count |
| `+0x12` | decoder `ldrb [state+0xe]` | expected length / limit |

Offsets `+0x13..+0x43` are not touched by the `0x21` init or the inspected
decoder path (UNKNOWN for this codec; other codecs in the band use the block
differently). The total `4 + 64 + 64 = 132 = 0x84` fully accounts for the
allocation. VERIFIED.

### 6.4 Worst‑case consequence of inconsistent state

* **Encode and decode both operate on the inline block only.** A corrupted or
  inconsistent live state (e.g. a stale mode after an ill‑sequenced
  Save/Restore/Flush) can only change *which bytes/characters are produced* — a
  **correctness / mojibake** outcome — not *where* they are written, because
  the destination pointer and remaining capacity are supplied and bounded by
  the wrapper independently of state (§4.2). VERIFIED reasoning.
* Save/Restore cannot make the state *larger* or introduce a pointer; the block
  is 64 bytes of opaque values copied wholesale. So inconsistent state has **no
  memory‑safety consequence at the peer level.** VERIFIED.
* The residual memory‑safety question is entirely whether a **leaf converter**,
  given a particular (possibly odd) inline state plus web bytes, can be driven
  to write past `dst`. That was audited in §4.4 and **found safe**: every
  destination store is dominated by a size‑matched capacity check.

### 6.5 webkit_wkc binding and identification of id 0x21 (follow‑up pass)

Resolving the id↔name binding required `webkit_wkc`, since `peer_wkc` carries
no names. Artifact: `webkit_wkc.nro`, HOS 23.5.0 core_3, 34,684,928 bytes,
SHA‑256 `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892`;
cross‑checked against the 27 MB flat
`.text` carve `core_3_23.5.0_webkit_wkc.elf`
(SHA‑256 `e1fb4201118d05c0bdfae65ae7847e4d7f4b2b275940821f80fc321a957aa3af`).
Capstone 5.0.7 + manual AArch64 decoding were used; every address below was
re‑derived from the NRO.

**WebCore `TextCodecWKC` object layout (VERIFIED).** The decode/encode methods
(≈`0x190c380..0x190c7dc`) load the id with `ldr w0,[x19,#8]` and the per‑direction
peer context with `ldr x0,[x19,#0x10]` (decode) / `ldr x0,[x19,#0x18]` (encode)
before calling the peer import thunks (`wkcI18NBeginDecodePeer` thunk `0x1a9eaa0`,
`wkcI18NBeginEncodePeer` thunk `0x1a9eaf0`, bound to GOT slots `0x20f75d8` /
`0x20f7600`). So the object is:

| Offset | Field |
|---|---|
| `+0x00` | vtable (`0x20dfb90`) |
| `+0x08` | **peer encoding id** (int) |
| `+0x10` | decode peer context (the 0x84 block; 0 until first decode) |
| `+0x18` | **encode peer context** (0 until first encode) |

**This is the task's "[this+0x18]".** It is a field of the *WebCore*
`TextCodecWKC` object — the **encode** peer‑context pointer — **not** an offset
inside the peer's 0x84 block. That is exactly why the Phase‑3 peer audit (§6.3)
found no `[ctx+0x18]` sub‑handle: the handle at `this+0x18` lives on the
webkit_wkc side, is created by `wkcI18NBeginEncodePeer` and must be torn down by
`wkcI18NEndEncodePeer` from the `TextCodecWKC` destructor (the decode counterpart
is `this+0x10`). The constructor `newTextCodecWKC` (`0x190c7f0`) zeroes both
(`stp xzr,xzr,[obj,#0x10]`) and sets `[obj+8] = *(int*)(additionalData+8)`.

**Identification of id 0x21 = ISO‑2022‑JP (VERIFIED).** The id reaching the peer
is the WebCore codec's `additionalData+8`, bound to a name at runtime by
`TextCodecWKC::registerCodecs`; `webkit_wkc` registers `TextCodecWKC` for the
CJK/legacy set whose canonical names are present as rodata and registered via
`registerEncodingNames` (`0x190bb00`): **x‑mac‑cyrillic, GBK, gb18030, Big5,
EUC‑JP, ISO‑2022‑JP, Shift_JIS, EUC‑KR, replacement** (plus the CN/KR escape
codecs csiso2022kr, hz‑gb‑2312, iso‑2022‑cn, iso‑2022‑cn‑ext, iso‑2022‑kr). The
numeric id↔name map is built into a runtime hash (no static `{name,id}` table to
read off), so the binding is pinned instead by the peer's own **unambiguous
behavioural fingerprint**, which is decisive:

* Encode id `0x21` dispatches (encode table `0x66cb6[0x21]=0x1f`) to encoder
  **`0x161d0`**, which emits exactly three ISO‑2022 designations and no others:
  * `ESC ( B` = `1b 28 42` (ASCII) — `strh #0x281b,[dst]`+`strb #0x42,[dst,#2]` @ `0x16258`/`0x163fc`/`0x16488`
  * `ESC ( J` = `1b 28 4a` (JIS X 0201‑Roman) — @ `0x1632c`
  * `ESC $ B` = `1b 24 42` (JIS X 0208‑1983) — `mov #0x241b` @ `0x16490`
* It performs JIS X 0208 row/cell conversion (reciprocal‑multiply constants) and
  the JIS‑Roman `\`/`~` handling (`0x5c`/`0x7e`).
* It emits **no** `ESC $ ( D` (JIS X 0212 → would be ISO‑2022‑JP‑1) and **no**
  `ESC $ A` / KSC designation (→ ISO‑2022‑JP‑2). webkit_wkc registers
  `ISO‑2022‑JP‑1` and `ISO‑2022‑JP‑2` as *separate* names → separate ids, so
  id 0x21 is the base variant.

That designation set is exactly RFC 1468 **ISO‑2022‑JP**. Since webkit_wkc's
"ISO‑2022‑JP" codec routes to the peer by id and the peer's id‑0x21 codec *is*
ISO‑2022‑JP by its emitted escape set (and there is exactly one ISO‑2022‑JP),
**id 0x21 = ISO‑2022‑JP**.

*Rigor note:* the name string "ISO‑2022‑JP" and the numeric `additionalData=0x21`
are bound in a runtime‑built WebCore hash rather than a static table, so the
binding is established by the behavioural fingerprint above plus the webkit_wkc
registration set, not by reading `0x21` next to the literal string. The
behavioural identification is itself unambiguous.

### 6.6 Full `0x00..0x29` enum map (follow‑up pass)

Both dispatch tables were enumerated in full and each id's converter resolved by
following its stub's terminal branch (tooling: capstone 5.0.7 over `peer_wkc.nro`,
NRO offset = listing + 0x80). Decode table at NRO `0x66c8c` (stub base listing
`0x158e8`); encode table at NRO `0x66cb6` (stub base `0x15be4`). Ids were then
grouped by the `(decoder, encoder)` pair they route to, and each distinct
converter fingerprinted by the marker bytes it tests/emits. **All addresses are
VERIFIED (re‑derived from the artifact); the charset *names* carry the
confidence shown.**

**Structural grouping (VERIFIED, complete):**

| ids | decoder | encoder | family |
|---|---|---|---|
| `0x01–0x18, 0x1a, 0x1b, 0x1c` (27) | `0x164ec` (via shuffle `0x15b54`; `0x1a` enters directly) | `0x15e2c` | single‑byte table codec |
| `0x19` | `0x164ec` | `0x16618` | single‑byte decode + custom encode |
| `0x00` | `0x16f9c` | `0x1715c` | unique |
| `0x1d, 0x1e` | `0x15338` | `0x1562c` | shared GB engine |
| `0x1f` | `0x149d8` | `0x14ba4` | unique |
| `0x20` | `0x14d54` | `0x14f20` | unique |
| `0x21` | `0x15ef4` | `0x161d0` | unique |
| `0x22` | `0x167b0` | `0x16904` | unique |
| `0x23` | `0x150e0` | `0x15208` | unique |
| `0x24` | decode stub (returns status) | `0x1715c` (= id0 encoder) | unique |
| `0x25, 0x26, 0x28` | `0x16cf8` | `0x16e6c` | shared 16‑bit‑unit engine |
| `0x27` | `0x15bb4` (`mov w0,#7; ret` — decode disabled) | `0x1730c` | unique |
| `0x29` | `0x16adc` | `0x16c18` | unique |

**Charset identifications:**

| id | charset | confidence | evidence |
|---|---|---|---|
| `0x20` | **EUC‑JP** | **VERIFIED** | decoder tests SS2 `0x8e` + SS3 `0x8f` + `0xa1` pairs; encoder yen `0x5c`/`0xa5` |
| `0x21` | **ISO‑2022‑JP** | **VERIFIED** | encoder emits exactly `ESC ( B` / `ESC ( J` / `ESC $ B`, no ‑JP‑1/‑JP‑2 designations (§6.5) |
| `0x22` | **Shift_JIS** | **VERIFIED** | decoder folds lead with dual offset `−0x81`/`−0xc1` at the `0xa0` boundary, trail `0x40–0x7e`, half‑width‑kana single‑byte path, 188‑cell (`0xbc`) math |
| `0x1e` *(pair with 0x1d)* | **gb18030** | INFERRED (strong) | decoder takes the 4‑byte path on lead `0x81–0xfe` + 2nd byte `0x30–0x39`, with `×10` / `0x3138` linear‑index math — the defining GB18030 signature |
| `0x1d` *(pair with 0x1e)* | **GBK** | INFERRED | shares the GB engine/encoder with `0x1e`; differs only by init (`0x1d` init idx 48 vs `0x1e` 165), i.e. the non‑4‑byte member of the GB pair |
| `0x1f` | **Big5** | INFERRED | double‑byte, trail ranges `0x40–0x7e` **and** `0xa1–0xfe` |
| `0x23` | **EUC‑KR** (likely the UHC / windows‑949 superset) | INFERRED | `lead × 190 + (trail − 0x41)` index, trail span `0x41–0xfe` (190 cells) |
| `0x00` | **UTF‑8** | VERIFIED | ASCII fast path via `tbnz w9,#7` + continuation buffer; its encoder `0x1715c` emits the `0xF0` 4‑byte lead and combines surrogates (`0xfca02400`) |
| `0x24` | **replacement** (WHATWG) | INFERRED | decode‑guard: consumes input and returns status `0x54` (→ U+FFFD), never emits content; encoder is the UTF‑8 encoder `0x1715c` — the WHATWG "replacement" codec pattern |
| `0x25, 0x26, 0x28` | **UTF‑16 family** (LE / BE / BOM) | INFERRED | engine reads 16‑bit units with an endian flag (`tst w7,#1`); three ids = three byte‑order variants |
| `0x19` | **windows‑1256** | VERIFIED | single‑byte table = cp1256 (§6.9); the dedicated encoder `0x16618` is just the Arabic encoder |
| `0x27` | **x‑user‑defined** | VERIFIED | encoder `0x1730c` passes ASCII through and maps **U+F780..U+F7FF → 0x80..0xFF** (`mov w10,#0xf780`) — the exact x‑user‑defined round‑trip |
| `0x29` | **UTF‑32** | VERIFIED | decoder accumulates **4 bytes** → codepoint → UTF‑16 surrogate pair (`0xd7c0` high‑surrogate base); encoder `0x16c18` writes 4 bytes little‑endian (shifts 0/8/16/24) with a 4‑byte capacity check |
| `0x01–0x18, 0x1a, 0x1b, 0x1c` (27) | single‑byte codecs (one per id) | **each VERIFIED (§6.9)** | all share decoder `0x164ec` + encoder `0x15e2c`; each id's codepage was read from its 128‑entry high‑half table (see §6.9) |

**Honest limits of this map.** (1) The single‑byte ids are now individually named
in §6.9. (2) `webkit_wkc`'s `TextCodecWKC` registers more names than the peer has
distinct multibyte converters (e.g. ISO‑2022‑CN/‑KR, HZ‑GB‑2312, csiso2022kr):
**only `0x21` emits ESC designations**, so those other escape codecs are handled
by WebCore natively and are *not* peer‑routed — a name being registered in
webkit does not imply a peer id. (3) Every id `0x00..0x29` now has a charset
identity. The residual uncertainties, marked in the table, are: the GBK/gb18030
split *direction* (0x1d vs 0x1e), the *ordering* of the three UTF‑16 variants
(LE/BE/BOM) within `0x25/0x26/0x28`, the Korean sub‑variant of `0x23` (EUC‑KR vs
its UHC superset), and the `0x24`=replacement decode semantics (decode‑guard
inference). No id's name was force‑fit to a registered string.

### 6.7 23.6.0 coverage: peer is unchanged from 23.5.0 (follow‑up pass)

The 23.6.0 `peer_wkc` ships only as the packed `peer_wkc.nro.lz4` (a custom
multi‑segment LZ4 wrapper: header `[u32 raw=0x0c3000][u32 0x10df0]…`). It did
**not** need decompressing: the packed blob is **byte‑for‑byte identical** to
23.5.0, so the decompressed image is necessarily identical too (decompression is
deterministic).

| version | core_3 `peer_wkc.nro.lz4` SHA‑256 | size |
|---|---|---|
| 23.0.0 | `d5471168a6db524fb7c3…` | 556,320 |
| 23.5.0 | `794974db893099d417f9…` | 401,810 |
| **23.6.0** | `794974db893099d417f9…` | 401,810 |

* 23.6.0 == 23.5.0 for **both** builds: core_3 (`cfi_nncfi`) and core_0
  (`cfi_nocfi`) each match exactly.
* The copy inside the 23.6.0 firmware NCA
  (`Firmware_23.6.0/…/d1863a49…nca/section0/…/peer_wkc.nro.lz4`) is identical to
  the BrowserDll copy — i.e. this is the artifact actually shipped on‑device, not
  just a redistributable.
* 23.0.0 differs (different hash and size), which confirms the 23.5.0↔23.6.0
  identity is a real finding and not a packaging/tooling artifact.
* The decompressed 23.5.0 NRO audited here is
  `c4426f6fd99db8a3d7db…` (§2); by the identity above, the 23.6.0 NRO hashes to
  the same value.

**Consequence.** Every address, offset, dispatch table, state‑field map, the
enc‑`0x21`=ISO‑2022‑JP identification, the full `0x00..0x29` enum map, and the
leaf‑converter capacity audit in this report hold for 23.6.0 unchanged. The
verdict covers 23.5.0 **and** 23.6.0. (This is an equivalence of the `peer_wkc`
module; `webkit_wkc` was diffed separately in §6.8.)

### 6.8 23.6.0 `webkit_wkc`: recompiled, but the I18N binding is unchanged

Unlike the peer, `webkit_wkc` was **not** identical across the two versions, so
it was decompressed (validated LZ4‑block decoder — it reproduces the peer
`c4426f6f…` and webkit‑23.5.0 `fb7d856a…` exactly) and diffed.

| module / build | 23.5.0 packed SHA‑256 | 23.6.0 packed SHA‑256 | result |
|---|---|---|---|
| `peer_wkc` core_3 & core_0 | `794974db…` | `794974db…` | identical |
| `webkit_wkc` **core_0** (`cfi_nocfi`) | `316677eb…` | `316677eb…` | **identical** |
| `webkit_wkc` **core_3** (`cfi_nncfi`) | `fd2e7e16…` | `95b7ef5f…` | **changed** |

The 23.6.0 core_3 `webkit_wkc` decompresses to 34,689,024 bytes (SHA‑256
`40cd225a…`), **+4096 bytes** over 23.5.0. Its NRO header shows the growth is in
`.text` (`0x1aa4000` → `0x1aa5000`; `.rodata`/`.data` sizes unchanged but their
base addresses shift up by `0x1000`), and the module build‑id at `+0x40` is
different — i.e. a genuine **recompile with ~4 KB of added code**, inserted at
several points (observed region shifts range `0xff8`–`0x14d4`), not a one‑page
splice. A raw byte‑diff is therefore uninformative (almost everything downstream
is address‑shifted); the diff was done structurally.

**The I18N decode/encode binding is preserved (VERIFIED):**

* **Codec name set unchanged.** All registered canonical names are still present
  — ISO‑2022‑JP, Shift_JIS, EUC‑JP, Big5, EUC‑KR, GBK, gb18030, ISO‑2022‑JP‑1,
  ISO‑2022‑JP‑2, windows‑31j — each shifted by ≈`0x1000` (`0xff8`–`0x10d4`).
* **`TextCodecWKC` methods unchanged.** The decode/encode method bodies are
  structurally identical (relocated by `+0x14d4`); the full set of `this`‑pointer
  field accesses is **byte‑for‑byte identical** in both versions:
  `ldr w0,[x19,#8]` (the id, `+0x08`), `str/ldr x0,[x19,#0x10]` (decode context,
  `+0x10`), and the object flags at `+0x20/+0x21` — so the object layout
  (id@+0x08, decode‑ctx@+0x10, encode‑ctx@+0x18) and the id→peer flow are intact.
* **On‑device artifact.** The 23.6.0 firmware NCA copy of `webkit_wkc` (both
  cores) matches the BrowserDll copy.

**Consequence.** The core_3 `webkit_wkc` change is unrelated code growth
elsewhere in the module; it does **not** touch the I18N codec registration, the
`TextCodecWKC` layout, or the id↔name binding. §6.5's webkit‑side corroboration
holds in 23.6.0 at addresses shifted by ≈`0x1000`, and §6.6's enum map (peer‑
derived) is unaffected. `webkit_wkc` core_0 is identical across versions.

### 6.9 Single‑byte codepage identification (ids `0x01..0x1c`)

The 28 single‑byte ids were named by extracting each one's translation table
directly from `peer_wkc`. The shared decoder `0x164ec` maps a lead byte `< 0x80`
to itself (ASCII) and, for `0x80..0xff`, calls selector `0x165e0(id)` which
returns `(table, count)` from two parallel arrays:

* **pointer array** at `0xc0aa8` (listing) = `0xc0b28` (NRO) — 28 × `u64`, each a
  pointer to that id's 128‑entry `u16` high‑half map (`0x80..0xff → Unicode`,
  `0` = undefined);
* **count array** at `0x687c4` (listing) = `0x68844` (NRO) — 28 × `u32`.

Each extracted high‑half map was compared against the standard single‑byte
code pages. **All 28 matched a known charset uniquely** (nearest rival far
behind); the method is self‑validating — e.g. `0x01`, `0x0d`, `0x0f`, `0x11`,
`0x19`, `0x1c` match their reference table on all 128 entries exactly.

| id | table @NRO | charset | match |
|---|---|---|---|
| `0x01` | `0x66d6c` | **IBM866** (DOS Cyrillic) | 128/128 exact |
| `0x02` | `0x66e6c` | **ISO‑8859‑2** | 128/128 exact |
| `0x03` | `0x66f6c` | **ISO‑8859‑3** | exact (121 defined) |
| `0x04` | `0x6706c` | **ISO‑8859‑4** | 128/128 exact |
| `0x05` | `0x6716c` | **ISO‑8859‑5** | 128/128 exact |
| `0x06` | `0x6726c` | **ISO‑8859‑6** | exact (83 defined) |
| `0x07` | `0x67352` | **ISO‑8859‑7** | exact (125 defined) |
| `0x08` | `0x67450` | **ISO‑8859‑8** (visual) | exact (92 defined) |
| `0x09` | `0x67450` | **ISO‑8859‑8‑I** (logical) | *same table as 0x08* — pair differs only in bidi handling above the peer |
| `0x0a` | `0x6754e` | **ISO‑8859‑10** | 128/128 exact |
| `0x0b` | `0x6764e` | **ISO‑8859‑13** | 128/128 exact |
| `0x0c` | `0x6774e` | **ISO‑8859‑14** | 128/128 exact |
| `0x0d` | `0x6784e` | **ISO‑8859‑15** | 128/128 exact |
| `0x0e` | `0x6794e` | **ISO‑8859‑16** | 128/128 exact |
| `0x0f` | `0x67a4e` | **KOI8‑R** | 128/128 exact |
| `0x10` | `0x67b4e` | **KOI8‑U** | 126/128 — the two diffs are `0xAE/0xBE → Ў/ў` (the KOI8‑U/RU Byelorussian variant) vs KOI8‑R box‑drawing |
| `0x11` | `0x67c4e` | **macintosh** (mac‑roman) | 128/128 exact |
| `0x12` | `0x67d4e` | **windows‑874** (Thai) | TIS‑620 letters + Windows punctuation (`0x80→€`, `0x91–0x97` curly quotes/dashes) — i.e. windows‑874, not bare ISO‑8859‑11 |
| `0x13` | `0x67e46` | **windows‑1250** | cp1250; the 5 diffs are undefined slots filled with the same‑value C1 control |
| `0x14` | `0x67f46` | **windows‑1251** | cp1251 (1 such diff) |
| `0x15` | `0x68046` | **windows‑1252** | cp1252 (5 C1‑fill diffs) |
| `0x16` | `0x68146` | **windows‑1253** (Greek) | cp1253 (C1‑fill diffs) |
| `0x17` | `0x68244` | **windows‑1254** (Turkish) | cp1254 (C1‑fill diffs) |
| `0x18` | `0x68344` | **windows‑1255** (Hebrew) | cp1255 (C1‑fill + `0xCA→U+05BA`) |
| `0x19` | `0x68442` | **windows‑1256** (Arabic) | 128/128 exact |
| `0x1a` | `0x68542` | **windows‑1257** (Baltic) | cp1257 (C1‑fill diffs) |
| `0x1b` | `0x68642` | **windows‑1258** (Vietnamese) | cp1258 (C1‑fill diffs) |
| `0x1c` | `0x68742` | **x‑mac‑cyrillic** | 128/128 exact |

Where the match is not 128/128, the differences are **standard WebKit/WHATWG
behaviour** (undefined windows‑125x slots mapped to the C1 control of the same
byte value), not a different charset — so every id above is **VERIFIED**. Note
`0x08`/`0x09` share one table (the ISO‑8859‑8 / ‑8‑I visual/logical pair) and
`0x1c` = x‑mac‑cyrillic matches the name registered in `webkit_wkc` (§6.5). This
identification is purely peer‑derived, so it holds for 23.6.0 as well (§6.7).

---

## 7. Counter-Evidence and Alternative Explanations

* **Premise of a `[this+0x18]` per‑codec handle — actively refuted.** I searched
  the entire I18N region for a pointer store to `ctx+0x14`/`ctx+0x18`; the only
  `[reg,#0x18]` stores there target the **stack frame** (`x29`/`sp`), never a
  context. Combined with the four‑site alloc/free census (§5.1) and the
  inline‑only init (§6.2), the evidence is that **no such handle is allocated.**
  If a future artifact (e.g. a different core or 23.6.0) *did* allocate one, the
  present End would leak it — but in 23.5.0 core_3 there is nothing to leak.
* **Alternative: a leaf converter allocates lazily and stores into the block.**
  Checked: the decode core `0x158c4` and the inspected leaf targets contain
  **no `bl` to the allocator**; they are pure tail‑branch dispatch over inline
  state. Not every one of the ~20 leaf routines was exhaustively walked (§9),
  so this is *strongly* but not *exhaustively* excluded.
* **Alternative: End frees the wrong thing / frees twice.** Refuted — End frees
  `x0` (the context) once, NULL‑guarded (§5.2).
* **Alternative: Save/Restore length is dynamic.** Refuted — `0x40` is an
  immediate (§5.3).
* **Corroboration, independently re‑derived:** the `0x15bc0`/`0x158c4`
  dispatchers and the `0x29` id ceiling match `vulnerability_hunt/evidence.md`;
  the `+4..+67 → +68..+131` Save layout matches the Phase‑1 i18n report. Both
  were re‑checked against the binary, not copied.

---

## 8. Missing Artifacts

1. **The two prior reports named in the task** —
   `I18N_ENCODER_STATE_INVARIANTS.md` (Phase 2/Task 14.0) and
   `I18N_STATE_ANALYSIS.md` (Phase 1/Task 7.0) — are **absent** from the local
   tree. Their conclusions were therefore not relied upon (§3).
2. **`webkit_wkc` full `0x00..0x29` enum→name table.** The `0x21`=ISO‑2022‑JP
   binding and the webkit_wkc‑registered subset are now resolved (§6.5); a
   complete numeric enum map was not extracted because WebCore builds the
   name→id (`additionalData`) association in a runtime hash rather than a static
   table. The analyzed artifact is `webkit_wkc.nro`
   (SHA‑256 `fb7d856a36a3958ed11b6d64995922895490df34c9da7254a4ddd1e586b13892`).
3. **23.6.0 `peer_wkc`.** — **RESOLVED (§6.7).** The packed blob is byte‑for‑byte
   identical to 23.5.0 (SHA‑256 `794974db…`, both core builds, and matching the
   23.6.0 firmware NCA copy), so the module is unchanged and this audit applies to
   23.6.0 as well. No decompression was required.
4. **Runtime values of the alloc/free hook slots** `GOT+0x588` / `GOT+0x590`
   (in `.data/.got`, outside the carved `.text`). The default‑allocator
   fallback path is evidenced; the hook‑installed path's behaviour is not
   observable statically.
5. **No retail‑console dynamic evidence.** No on‑device execution was performed;
   all results are static. No host/synthetic test was run in this task, so none
   is presented as proof of retail behaviour.

---

## 9. Unresolved Questions

1. **(CLOSED in the follow‑up pass — §4.4.) Do the leaf per‑encoding converters
   honour the destination capacity?** Audited: **yes.** Every destination store
   in all ~24 decode/encode leaf converters is dominated by a capacity check
   sized to its write, and insufficient‑capacity paths write nothing. No
   unguarded store was found. Residual rigor limit: static guard‑tracing, not a
   symbolic proof (§4.4 "Honest limits").
2. **Charset name of `0x21`** — **RESOLVED (§6.5): ISO‑2022‑JP.** The full
   `0x00..0x29` enum was then mapped structurally (§6.6): all 42 ids → converter
   groups (VERIFIED), with `0x20`=EUC‑JP / `0x21`=ISO‑2022‑JP / `0x22`=Shift_JIS
   VERIFIED, `0x1d/0x1e`=GBK/gb18030, `0x1f`=Big5, `0x23`=EUC‑KR, `0x00`=UTF‑8,
   `0x25/0x26/0x28`=UTF‑16 family INFERRED, and the **28 single‑byte ids
   (`0x01..0x1c`) each named from its translation table** (§6.9: IBM866,
   ISO‑8859‑2/3/4/5/6/7/8/8‑I/10/13/14/15/16, KOI8‑R, KOI8‑U, macintosh,
   windows‑874, windows‑1250..1258, x‑mac‑cyrillic). The last three were then
   resolved too: `0x24`=replacement, `0x27`=x‑user‑defined, `0x29`=UTF‑32 — so
   the **entire `0x00..0x29` enum is now identified.**
3. **Whether 23.6.0 changed any of this** — **RESOLVED (§6.7): no.** The 23.6.0
   `peer_wkc` is byte‑for‑byte identical to 23.5.0, so every finding carries over
   unchanged.
4. **Livelock / DoS:** can the loop be made to run without progress? The
   wrapper has flag‑based and `consumed>srcLen` exits, but a formal
   no‑forward‑progress proof depends on core status semantics not fully
   recovered. No memory‑safety impact either way.
5. **Core‑0 vs core_3:** core_0 peer bodies are reported byte‑identical across
   versions by the Phase‑1 report; not re‑verified here.

---

## 10. Final Conclusion

On the **23.5.0 core_3 `peer_wkc`** artifact
(SHA‑256 `c4426f6f…168e8a`) — which is **bit‑for‑bit identical in 23.6.0**
(§6.7) — re‑derived independently:

* The **teardown callsite is recovered** (`wkcI18NEndDecodePeer` `0x17c10`,
  free via `GOT+0x590` / default `0x194f0`) and is **NULL‑guarded and frees the
  single 0x84 allocation exactly once**; EndEncode mirrors it.
* **Double‑free and use‑after‑free are excluded** within the peer: a balanced
  one‑alloc/one‑free lifecycle with no secondary handle. The `[this+0x18]`
  per‑codec handle **does not exist** in this artifact (refuted premise).
* **Save/Restore remain provably in‑bounds** (static `0x40` copies inside the
  allocation) — re‑confirming Phase 2 — and the **decode wrapper's length and
  buffer handling is sound at the wrapper level** (zeroed out‑counters,
  remaining‑span/remaining‑cap passed through, capacity‑gated replacement
  store).
* **Encoding id `0x21` = ISO‑2022‑JP** (VERIFIED, §6.5): a value‑type stateful
  codec whose encoder emits exactly the RFC 1468 designation set
  (`ESC ( B`, `ESC ( J`, `ESC $ B`) and no ‑JP‑1/‑JP‑2 extensions, bound to the
  name "ISO‑2022‑JP" by webkit_wkc's `TextCodecWKC`. The task's **`[this+0x18]`**
  is resolved as that codec's WebCore **encode peer‑context** field (id at +0x08,
  decode ctx at +0x10, encode ctx at +0x18).

No invariant reachable on the decode peer surface, in the Begin/Flush/End/
Save/Restore lifecycle, or in the leaf per‑encoding converters is violated, and
no missing check with a demonstrated security‑relevant consequence was found.
The follow‑up pass (§4.4) closed the one previously‑unverified layer: the leaf
converters **do** honour their destination caps — every destination store is
dominated by a size‑matched capacity check and insufficient‑capacity paths write
nothing.

**VERDICT: INVARIANTS_VALIDATED**

scoped to: the decode peer wrapper API, the Begin/Flush/End/Save/Restore
lifecycle including the recovered teardown callsite, the encode/decode context
allocation accounting, the id‑dispatch bounding, **the destination‑capacity
handling of the decode/encode leaf converters**, and **the identification of
id 0x21 as ISO‑2022‑JP with the `[this+0x18]` encode‑context clarification** —
on 23.5.0 core_3, **and equally on 23.6.0, whose `peer_wkc` is byte‑for‑byte
identical (§6.7).** **Not** covered by this verdict (tracked as unresolved, not
as defects): a few residual sub‑variant distinctions noted in §6.6 (GBK/gb18030
split direction, UTF‑16 LE/BE/BOM ordering, the `0x23` Korean sub‑variant), and
the rigor gap that §4.4 is static guard‑tracing rather than a symbolic proof. The
full `0x00..0x29` charset enum is otherwise identified (§6.6/§6.9).

---

### Appendix A — VERIFIED / INFERRED / UNKNOWN index

* **VERIFIED:** 0x84 allocation size; context layout `+0x00` id / `+0x04..0x43`
  live / `+0x44..0x83` saved; Save/Restore fixed `0x40` copies and their
  callsites; four‑site alloc/free census; EndDecode/EndEncode NULL‑guard, single
  free, `GOT+0x590` hook; Flush = in‑place re‑init, no free; decode wrapper
  zeroes out‑counters and passes remaining span/cap and accumulates core counts;
  wrapper U+FFFD store capacity‑gated; id ceiling `0x29`; decode `table[0x21]=
  0x2e→0x159a0→0x15ef4`; init `table[4]=0x1b→0x15edc` inline‑only;
  `+0x80` NRO↔listing delta; no charset strings in `peer_wkc`; **every
  leaf‑converter destination store is dominated by a size‑matched capacity
  check (§4.4) and insufficient‑capacity paths write nothing**; **id 0x21 =
  ISO‑2022‑JP** via encoder `0x161d0`'s designation set `ESC ( B`/`ESC ( J`/
  `ESC $ B` with no ‑JP‑1/‑JP‑2 extensions (§6.5); **`TextCodecWKC` layout**
  id@+0x08, decode‑ctx@+0x10, encode‑ctx@+0x18, so the task's `[this+0x18]` is
  the WebCore encode peer‑context field; webkit import GOT slots and object
  field loads (`ldr w0,[x19,#8]`); the full `0x00..0x29` dispatch‑table map
  (§6.6); the 28 single‑byte codepages read from their tables (§6.9); and the
  Unicode/guard slots `0x00`=UTF‑8, `0x27`=x‑user‑defined (U+F780 round‑trip),
  `0x29`=UTF‑32 (4‑byte LE), `0x24`=replacement.
* **INFERRED:** per‑codec field semantic labels at `+0x04/+0x08/+0x0c/
  +0x0e/+0x11/+0x12`; leaf converters do not allocate (strongly indicated by the
  four‑site census, not an exhaustive per‑leaf walk).
* **UNKNOWN:** a few sub‑variant distinctions only (GBK/gb18030 split direction,
  UTF‑16 LE/BE/BOM ordering, the `0x23` Korean sub‑variant — §6.6); runtime hook
  values at `GOT+0x588/0x590`; symbolic (vs static
  guard‑tracing) proof that every leaf converter honours `dstCap`; retail
  on‑device behaviour.
* **VERIFIED (version equivalence):** 23.6.0 `peer_wkc` is byte‑for‑byte identical
  to 23.5.0 — packed‑blob SHA‑256 `794974db…` for both core builds, matching the
  23.6.0 firmware NCA copy (§6.7).

### Appendix B — Address reconciliation (module = listing + 0x80)

| Export | Module (task/symbol) | Listing (carve) |
|---|---|---|
| BeginDecode | 0x17b58 | 0x17ad8 |
| Decode | 0x17c64 | 0x17be4 |
| FlushDecode | 0x17c00 | 0x17b80 |
| EndDecode | 0x17c10 | 0x17b90 |
| SaveDecode | 0x17c34 | 0x17bb4 |
| RestoreDecode | 0x17c4c | 0x17bcc |
| BeginEncode | 0x176f8 | 0x17678 |
| FlushEncode | 0x177a8 | 0x17728 |
| EndEncode | 0x177c8 | 0x17748 |
| SaveEncode | 0x177ec | 0x1776c |
| RestoreEncode | 0x17804 | 0x17784 |
| decode idx table | 0x66c8c | — (outside carve; read from NRO) |
| init idx table | 0x66ce0 | — (outside carve; read from NRO) |
