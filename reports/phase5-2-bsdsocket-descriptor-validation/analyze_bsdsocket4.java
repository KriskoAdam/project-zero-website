import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;
import ghidra.program.model.symbol.*;
import ghidra.program.model.pcode.*;
import ghidra.util.task.TaskMonitor;
import ghidra.app.decompiler.*;
import java.io.*;
import java.util.*;

public class analyze_bsdsocket4 extends GhidraScript {

    private DecompInterface decompiler;
    private PrintWriter out;
    
    @Override
    protected void run() throws Exception {
        decompiler = new DecompInterface();
        decompiler.openProgram(currentProgram);
        
        File outputFile = new File("C:\\Users\\ianbo\\Desktop\\switch 1 mariko\\bsdsocket_analysis_output4.txt");
        out = new PrintWriter(new FileWriter(outputFile));
        
        out.println("=== BSDSOCKET VALIDATION - COPY/MEMORY FUNCTIONS ===");
        
        // Analyze key utility functions
        long[] utilFuncs = {
            0x51500,  // FUN_00051500 - appears in sendmmsg/recvmmsg/setsockopt
            0x687f0,  // FUN_000687f0 - memory copy/validation
            0x68960,  // FUN_00068960 - appears in setsockopt
            0x52910,  // FUN_00052910 - appears in sendmmsg
            0x52320,  // FUN_00052320 - appears in setsockopt
            0x521b0,  // FUN_000521b0 - appears in setsockopt sink
            0x63480,  // FUN_00063480 - allocation
            0x63620,  // FUN_00063620 - deallocation
            0x5f5d0,  // FUN_0005f5d0 - socket lookup by fd
            0x63f40,  // FUN_00063f40 - context allocation
            0x675a0,  // FUN_000675a0 - error handling
            0x67630,  // FUN_00067630 - time-related
            0x67700,  // FUN_00067700 - time comparison
            0x65520,  // FUN_00065520 - sendmmsg implementation
        };
        
        for (long addr : utilFuncs) {
            Address a = toAddr(addr);
            Function f = getFunctionAt(a);
            if (f == null) {
                Instruction inst = getInstructionAt(a);
                if (inst != null) {
                    f = createFunction(a, null);
                }
            }
            if (f != null) {
                out.printf("%n=== %s (0x%x) ===%n", f.getName(), addr);
                analyzeFunction(f);
            } else {
                out.printf("%n=== 0x%x: NO FUNCTION/CODE ===%n", addr);
            }
        }
        
        // Search for socket descriptor table in .bss via cross-references
        out.println("\n=== SOCKET DESCRIPTOR TABLE VIA CROSS-REFERENCES ===");
        searchDescriptorTableViaXrefs();
        
        // Validation matrix
        out.println("\n=== VALIDATION MATRIX ===");
        generateValidationMatrix();
        
        out.close();
        decompiler.dispose();
        println("Analysis complete. Output written to " + outputFile.getAbsolutePath());
    }
    
    private void analyzeFunction(Function f) {
        DecompileResults results = decompiler.decompileFunction(f, 60, monitor);
        if (results != null && results.decompileCompleted()) {
            String code = results.getDecompiledFunction().getC();
            out.println(code);
            out.println("");
        }
    }
    
    private void searchDescriptorTableViaXrefs() {
        Memory memory = currentProgram.getMemory();
        MemoryBlock bssBlock = memory.getBlock(".bss");
        MemoryBlock rwdataBlock = memory.getBlock(".rwdata");
        
        if (bssBlock != null) {
            out.printf(".bss range: 0x%x - 0x%x%n", bssBlock.getStart().getOffset(), bssBlock.getEnd().getOffset());
        }
        if (rwdataBlock != null) {
            out.printf(".rwdata range: 0x%x - 0x%x%n", rwdataBlock.getStart().getOffset(), rwdataBlock.getEnd().getOffset());
        }
        
        // Look for global variables referenced by socket functions
        String[] socketFuncNames = {"sendmmsg", "recvmmsg", "setsockopt", "socket", "sock", "fd", "mmsg", 
            "51290", "517a0", "51bb0", "6b7f0", "6be70", "6d3a0", "74bf0", "75960", "75b40",
            "65b90", "65710", "518a0", "65800", "6c940", "6b8f0", "65520"};
        
        Listing listing = currentProgram.getListing();
        FunctionIterator functions = listing.getFunctions(true);
        
        Set<String> seenGlobals = new HashSet<>();
        
        while (functions.hasNext()) {
            Function f = functions.next();
            String name = f.getName().toLowerCase();
            boolean isSocket = false;
            for (String kw : socketFuncNames) {
                if (name.contains(kw)) {
                    isSocket = true;
                    break;
                }
            }
            if (!isSocket) continue;
            
            // Get data references from this function via instruction operands
            InstructionIterator insts = listing.getInstructions(f.getBody(), true);
            while (insts.hasNext()) {
                Instruction inst = insts.next();
                Reference[] refs = inst.getOperandReferences(0);
                for (Reference ref : refs) {
                    Address toAddr = ref.getToAddress();
                    MemoryBlock block = memory.getBlock(toAddr);
                    if (block != null && (block.getName().equals(".bss") || block.getName().equals(".rwdata"))) {
                        String key = block.getName() + "+" + Long.toHexString(toAddr.getOffset() - block.getStart().getOffset());
                        if (seenGlobals.add(key)) {
                            out.printf("  %s (0x%x) -> %s at offset 0x%x (abs 0x%x)%n", 
                                f.getName(), f.getEntryPoint().getOffset(), block.getName(), 
                                toAddr.getOffset() - block.getStart().getOffset(), toAddr.getOffset());
                        }
                    }
                }
            }
        }
    }
    
    private void generateValidationMatrix() {
        out.println("| Function | Address | Descriptor Validation | Count Validation | Memory/Buffer Validation | Boundary Checks | Notes |");
        out.println("|----------|---------|----------------------|------------------|--------------------------|-----------------|-------|");
        
        // SendMMsg sink
        out.println("| sendmmsg_sink | 0x51290 | NONE (fd from context) | uVar1 < 12 check | FUN_000687f0 copy with size | Minimal | Called via 0x65520? |");
        
        // RecvMMsg sink
        out.println("| recvmmsg_sink | 0x517a0 | param_2[0] as fd | NONE explicit | FUN_000687f0 copy (4 bytes) | Checks param_2[10]!=0 | Called by 0x65710, 0x65b90 |");
        
        // SetSockOpt sink
        out.println("| setsockopt_sink | 0x51bb0 | NONE (context-based) | NONE | NONE | NONE | Called by 0x518a0 |");
        
        // SetSockOpt main validation
        out.println("| setsockopt_main | 0x518a0 | Validates param_2[2]!=0, param_2[4] range | Loop bound: param_2[4] <= uVar12 | FUN_000687f0 copies (0x30 bytes), FUN_00068960 validates | Extensive: option range, timeout compare, buffer bounds | Main validation logic |");
        
        // RecvMMsg dispatch
        out.println("| recvmmsg_dispatch | 0x6b7f0 | param_5[1]!=0 check (iovlen) | Uses param_5[1] as count | Passes to 0x65b90 | Checks iVar2 < 0 | Wrapper |");
        
        // SendMMsg dispatch
        out.println("| sendmmsg_dispatch | 0x6be70 | Loop over unaff_w20 (count) | unaff_w20 as loop count | Iterates struct array (stride 0x38) | Loop condition 0 < count | Called by 0x75b40? |");
        
        // SetSockOpt dispatch 1
        out.println("| setsockopt_dispatch1 | 0x74bf0 | Checks command encoding (0x1ff==10, range 800-899) | NONE | NONE | Command validation | Dispatch wrapper |");
        
        // SetSockOpt dispatch 2
        out.println("| setsockopt_dispatch2 | 0x75960 | Same command encoding check | NONE | NONE | Command validation | Dispatch wrapper |");
        
        // RecvMMsg implementation
        out.println("| recvmmsg_impl | 0x65b90 | Validates fd via FUN_0005f5d0 (returns 0 if invalid) | param_3 as count | Sets up msg struct, calls sink | Returns -1 on invalid fd | Implementation |");
        
        // RecvMMsg implementation 2
        out.println("| recvmmsg_impl2 | 0x65710 | Similar to 0x65b90 | param_3, param_6 as counts | Similar setup | Similar | Implementation |");
        
        // SetSockOpt implementation
        out.println("| setsockopt_impl | 0x65800 | Validates fd via FUN_0005f5d0 | param_4 as level/opt | Calls 0x518a0 | Returns -1 on invalid fd | Implementation |");
        
        // SendMMsg implementation
        out.println("| sendmmsg_impl | 0x65520 | Context-based, no explicit fd check | param_3 as count (validated at 0x6b8f0) | Complex msg parsing, bounds checks on buffers | Extensive bounds checks (LAB_0006bc04) | Implementation |");
        
        // Setsockopt complex dispatch
        out.println("| setsockopt_complex | 0x6c940 | Parses msg array, validates each entry | param_5[1]==0x140 check, loop 7 entries | Validates buffer sizes (local_e8), offset bounds | Multiple LAB_0006c9ac error paths | Complex multi-msg |");
        
        // Setsockopt complex dispatch 2
        out.println("| setsockopt_complex2 | 0x6b8f0 | Parses msg array from user buffer | param_6 as count, validates against buffer | Extensive bounds checks: puVar2 < puVar1, uVar21 < offset | LAB_0006bc04 for buffer overrun | User buffer parsing |");
        
        // Copy function
        out.println("| mem_copy_validate | 0x687f0 | N/A | Copies specified size | Validates src/dst, copies size bytes | Returns error on failure | Used throughout |");
    }
}
