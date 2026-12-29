import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;
import ghidra.program.model.symbol.*;
import ghidra.program.model.pcode.*;
import ghidra.util.task.TaskMonitor;
import ghidra.app.decompiler.*;
import ghidra.program.model.lang.*;
import java.io.*;
import java.util.*;

public class analyze_bsdsocket3 extends GhidraScript {

    private DecompInterface decompiler;
    private PrintWriter out;
    
    @Override
    protected void run() throws Exception {
        decompiler = new DecompInterface();
        decompiler.openProgram(currentProgram);
        
        File outputFile = new File("C:\\Users\\ianbo\\Desktop\\switch 1 mariko\\bsdsocket_analysis_output3.txt");
        out = new PrintWriter(new FileWriter(outputFile));
        
        out.println("=== BSDSOCKET DESCRIPTOR/COUNT/MEMORY VALIDATION ANALYSIS - PHASE 3 ===");
        out.println("Build ID: 4603B9B03EB98311F46D17E666810D68B4E1C023000000000000000000000000");
        out.println("");
        
        // Deep analyze the three sink functions and their call chains
        analyzeSendMMsgChain();
        analyzeRecvMMsgChain();
        analyzeSetSockOptChain();
        
        // Search for descriptor table in .rwdata/.bss
        searchDescriptorTable();
        
        // Analyze validation patterns in key functions
        analyzeValidationPatterns();
        
        // Look for boundary checks in assembly
        analyzeAssemblyBoundaryChecks();
        
        out.close();
        decompiler.dispose();
        println("Analysis complete. Output written to " + outputFile.getAbsolutePath());
    }
    
    private void analyzeSendMMsgChain() {
        out.println("=== SENDMMSG CHAIN (sink 0x51290) ===");
        Address sinkAddr = toAddr(0x51290);
        Function sink = getFunctionAt(sinkAddr);
        if (sink == null) {
            sink = createFunction(sinkAddr, "sendmmsg_sink");
        }
        out.println("Sink: " + sink.getName() + " at " + sink.getEntryPoint());
        analyzeFunction(sink);
        
        // Trace callers recursively
        traceCallers(sink, 0, 3);
    }
    
    private void analyzeRecvMMsgChain() {
        out.println("\n=== RECVMMMSG CHAIN (sink 0x517a0) ===");
        Address sinkAddr = toAddr(0x517a0);
        Function sink = getFunctionAt(sinkAddr);
        if (sink == null) {
            sink = createFunction(sinkAddr, "recvmmsg_sink");
        }
        out.println("Sink: " + sink.getName() + " at " + sink.getEntryPoint());
        analyzeFunction(sink);
        
        // Trace callers recursively
        traceCallers(sink, 0, 3);
    }
    
    private void analyzeSetSockOptChain() {
        out.println("\n=== SETSOCKOPT CHAIN (sink 0x51bb0) ===");
        Address sinkAddr = toAddr(0x51bb0);
        Function sink = getFunctionAt(sinkAddr);
        if (sink == null) {
            sink = createFunction(sinkAddr, "setsockopt_sink");
        }
        out.println("Sink: " + sink.getName() + " at " + sink.getEntryPoint());
        analyzeFunction(sink);
        
        // Trace callers recursively
        traceCallers(sink, 0, 3);
    }
    
    private void traceCallers(Function f, int depth, int maxDepth) {
        if (depth >= maxDepth) return;
        
        Reference[] refs = getReferencesTo(f.getEntryPoint());
        String indent = "  ".repeat(depth + 1);
        out.println(indent + "Callers (" + refs.length + "):");
        
        Set<Function> seenCallers = new HashSet<>();
        for (Reference ref : refs) {
            Address fromAddr = ref.getFromAddress();
            Function caller = getFunctionContaining(fromAddr);
            if (caller != null && seenCallers.add(caller)) {
                out.println(indent + "  0x" + Long.toHexString(fromAddr.getOffset()) + ": " + caller.getName());
                // Decompile caller to see validation
                DecompileResults results = decompiler.decompileFunction(caller, 60, monitor);
                if (results != null && results.decompileCompleted()) {
                    String code = results.getDecompiledFunction().getC();
                    out.println(indent + "  --- Decompilation of " + caller.getName() + " ---");
                    out.println(indent + "  " + code.replace("\n", "\n" + indent + "  "));
                    out.println("");
                }
                traceCallers(caller, depth + 1, maxDepth);
            }
        }
    }
    
    private void analyzeFunction(Function f) {
        DecompileResults results = decompiler.decompileFunction(f, 60, monitor);
        if (results != null && results.decompileCompleted()) {
            String code = results.getDecompiledFunction().getC();
            out.println("--- Decompilation ---");
            out.println(code);
            out.println("");
        }
    }
    
    private void searchDescriptorTable() {
        out.println("\n=== SEARCHING FOR SOCKET DESCRIPTOR TABLE ===");
        Memory memory = currentProgram.getMemory();
        
        // Look at .rwdata section
        MemoryBlock rwdataBlock = memory.getBlock(".rwdata");
        if (rwdataBlock != null) {
            out.printf(".rwdata: 0x%x - 0x%x (size 0x%x)%n", 
                rwdataBlock.getStart().getOffset(), rwdataBlock.getEnd().getOffset(), rwdataBlock.getSize());
            
            // Search for references to rwdata from socket functions
            String[] socketFuncNames = {"sendmmsg", "recvmmsg", "setsockopt", "socket", "sock", "fd"};
            for (String name : socketFuncNames) {
                // Search for global variable references
            }
            
            // Scan for array-like structures
            try {
                byte[] bytes = new byte[(int)Math.min(rwdataBlock.getSize(), 0x20000)];
                memory.getBytes(rwdataBlock.getStart(), bytes);
                
                out.println("Scanning .rwdata for potential socket descriptor arrays...");
                for (int i = 0; i < bytes.length - 16; i += 8) {
                    long val1 = readLong(bytes, i);
                    long val2 = readLong(bytes, i + 8);
                    
                    // Look for structures that might be socket descriptors
                    // Typically: [vtable_ptr, fd, refcount, flags, ...] or similar
                    if (val1 != 0 && looksLikeVtablePtr(val1)) {
                        out.printf("  rwdata+0x%x: vtable_ptr=0x%x, field2=0x%x%n", i, val1, val2);
                    }
                    if (val1 != 0 && val2 != 0 && val1 < 0x1000 && val2 < 0x1000) {
                        out.printf("  rwdata+0x%x: small values [0x%x, 0x%x] - possible fd/count%n", i, val1, val2);
                    }
                }
            } catch (Exception e) {
                out.println("Error reading .rwdata: " + e.getMessage());
            }
        }
        
        // Check .bss section range
        MemoryBlock bssBlock = memory.getBlock(".bss");
        if (bssBlock != null) {
            out.printf(".bss: 0x%x - 0x%x (size 0x%x) - likely contains descriptor table%n", 
                bssBlock.getStart().getOffset(), bssBlock.getEnd().getOffset(), bssBlock.getSize());
        }
        
        // Look for cross-references to potential descriptor table addresses
        out.println("\nSearching for global data references in socket functions...");
        Listing listing = currentProgram.getListing();
        FunctionIterator functions = listing.getFunctions(true);
        String[] socketKeywords = {"sendmmsg", "recvmmsg", "setsockopt", "socket", "sock", "fd", "mmsg"};
        
        while (functions.hasNext()) {
            Function f = functions.next();
            String name = f.getName().toLowerCase();
            boolean isSocket = false;
            for (String kw : socketKeywords) {
                if (name.contains(kw)) {
                    isSocket = true;
                    break;
                }
            }
            if (!isSocket) continue;
            
            // Check for memory references
            InstructionIterator insts = listing.getInstructions(f.getBody(), true);
            while (insts.hasNext()) {
                Instruction inst = insts.next();
                Reference[] refs = inst.getOperandReferences(0);
                for (Reference ref : refs) {
                    Address refAddr = ref.getToAddress();
                    MemoryBlock block = memory.getBlock(refAddr);
                    if (block != null && (block.getName().equals(".rwdata") || block.getName().equals(".bss"))) {
                        out.printf("  %s (0x%x) references %s at 0x%x%n", 
                            f.getName(), f.getEntryPoint().getOffset(), block.getName(), refAddr.getOffset());
                    }
                }
            }
        }
    }
    
    private boolean looksLikeVtablePtr(long val) {
        // Vtable pointers typically point to .rodata or .text
        return (val >= 0x122000 && val < 0x173000) ||  // .rodata
               (val >= 0x0 && val < 0x122000);          // .text
    }
    
    private long readLong(byte[] bytes, int offset) {
        if (offset + 7 >= bytes.length) return 0;
        return ((long)bytes[offset] & 0xFF) |
               (((long)bytes[offset+1] & 0xFF) << 8) |
               (((long)bytes[offset+2] & 0xFF) << 16) |
               (((long)bytes[offset+3] & 0xFF) << 24) |
               (((long)bytes[offset+4] & 0xFF) << 32) |
               (((long)bytes[offset+5] & 0xFF) << 40) |
               (((long)bytes[offset+6] & 0xFF) << 48) |
               (((long)bytes[offset+7] & 0xFF) << 56);
    }
    
    private void analyzeValidationPatterns() {
        out.println("\n=== VALIDATION PATTERNS IN KEY FUNCTIONS ===");
        
        // Analyze specific functions that are likely to have validation
        long[] keyFuncAddrs = {
            0x51290, 0x517a0, 0x51bb0,  // sinks
            0x6b7f0, 0x6be70, 0x6d3a0,  // dispatch
            0x74bf0, 0x75960, 0x75b40,  // wrappers
            0x65b90, 0x65710,           // callers of recvmmsg sink
            0x518a0, 0x51500,           // callers of setsockopt sink
            0x65520, 0x6be70,           // sendmmsg chain
            0x52910, 0x687f0,           // copy functions (FUN_000687f0)
        };
        
        for (long addr : keyFuncAddrs) {
            Address a = toAddr(addr);
            Function f = getFunctionAt(a);
            if (f == null) {
                Instruction inst = getInstructionAt(a);
                if (inst != null) {
                    f = createFunction(a, null);
                }
            }
            if (f != null) {
                DecompileResults results = decompiler.decompileFunction(f, 60, monitor);
                if (results != null && results.decompileCompleted()) {
                    String code = results.getDecompiledFunction().getC();
                    out.printf("%n=== %s (0x%x) ===%n", f.getName(), addr);
                    // Extract validation-related lines
                    String[] lines = code.split("\n");
                    for (String line : lines) {
                        String lower = line.trim().toLowerCase();
                        if (lower.contains("if") && (lower.contains("<") || lower.contains(">") || 
                            lower.contains("==") || lower.contains("!=") || lower.contains("<=") || lower.contains(">="))) {
                            if (lower.matches(".*(fd|sock|count|len|size|index|iov|msg|buffer|ptr|limit|max|min|range).*>")) {
                                out.println("  VALIDATION: " + line.trim());
                            }
                        }
                        // Also look for explicit checks
                        if (lower.contains("null") || lower.contains("== 0") || lower.contains("!= 0") ||
                            lower.contains("check") || lower.contains("valid") || lower.contains("bound")) {
                            if (lower.matches(".*(fd|sock|count|len|size|index|iov|msg|buffer|ptr).*>")) {
                                out.println("  CHECK: " + line.trim());
                            }
                        }
                    }
                }
            }
        }
    }
    
    private void analyzeAssemblyBoundaryChecks() {
        out.println("\n=== ASSEMBLY-LEVEL BOUNDARY CHECKS IN SOCKET FUNCTIONS ===");
        
        Listing listing = currentProgram.getListing();
        String[] socketKeywords = {"sendmmsg", "recvmmsg", "setsockopt", "socket", "sock", "fd", "mmsg"};
        
        FunctionIterator functions = listing.getFunctions(true);
        int checkCount = 0;
        
        while (functions.hasNext() && checkCount < 200) {
            Function f = functions.next();
            String name = f.getName().toLowerCase();
            boolean isSocket = false;
            for (String kw : socketKeywords) {
                if (name.contains(kw)) {
                    isSocket = true;
                    break;
                }
            }
            if (!isSocket && f.getEntryPoint().getOffset() >= 0x20000) continue;
            
            InstructionIterator insts = listing.getInstructions(f.getBody(), true);
            boolean funcHasChecks = false;
            List<String> checks = new ArrayList<>();
            
            while (insts.hasNext()) {
                Instruction inst = insts.next();
                String mnemonic = inst.getMnemonicString();
                if (mnemonic.equals("CMP") || mnemonic.equals("CMN") || 
                    mnemonic.equals("TST") || mnemonic.startsWith("B.") ||
                    mnemonic.equals("CBZ") || mnemonic.equals("CBNZ") ||
                    mnemonic.equals("TBZ") || mnemonic.equals("TBNZ")) {
                    
                    String opStr = inst.toString();
                    // Check if operands contain validation-relevant registers/values
                    if (opStr.contains("w") || opStr.contains("x")) {
                        checks.add("  0x" + Long.toHexString(inst.getAddress().getOffset()) + ": " + opStr);
                        funcHasChecks = true;
                        checkCount++;
                    }
                }
            }
            
            if (funcHasChecks) {
                out.println("\n" + f.getName() + " (0x" + Long.toHexString(f.getEntryPoint().getOffset()) + "):");
                for (String check : checks) {
                    out.println(check);
                }
            }
        }
        out.println("\nTotal boundary checks found: " + checkCount);
    }
}
