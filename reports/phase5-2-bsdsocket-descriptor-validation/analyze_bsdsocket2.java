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
import java.util.Set;

public class analyze_bsdsocket2 extends GhidraScript {

    private DecompInterface decompiler;
    private PrintWriter out;
    
    @Override
    protected void run() throws Exception {
        decompiler = new DecompInterface();
        decompiler.openProgram(currentProgram);
        
        File outputFile = new File("C:\\Users\\ianbo\\Desktop\\switch 1 mariko\\bsdsocket_analysis_output2.txt");
        out = new PrintWriter(new FileWriter(outputFile));
        
        out.println("=== BSDSOCKET DESCRIPTOR/COUNT/MEMORY VALIDATION ANALYSIS ===");
        out.println("Build ID: 4603B9B03EB98311F46D17E666810D68B4E1C023000000000000000000000000");
        out.println("");
        
        // Check memory blocks
        Memory memory = currentProgram.getMemory();
        for (MemoryBlock block : memory.getBlocks()) {
            out.printf("Block: %s  0x%x - 0x%x  size=0x%x  execute=%s  read=%s  write=%s%n",
                block.getName(), block.getStart().getOffset(), block.getEnd().getOffset(),
                block.getSize(), block.isExecute(), block.isRead(), block.isWrite());
        }
        out.println("");
        
        // Look for functions at specific addresses (from prior audit)
        long[] knownAddresses = {
            0x51290, 0x517a0, 0x51bb0, 0x6b7f0, 0x6be70, 0x6d3a0,
            0x6fc40, 0x6ff00, 0x70520, 0x71e60, 0x74bf0, 0x75960, 0x75b40,
            0x70f30, 0x77920
        };
        
        out.println("=== FUNCTIONS AT KNOWN ADDRESSES ===");
        for (long addr : knownAddresses) {
            Address a = toAddr(addr);
            Function f = getFunctionAt(a);
            if (f != null) {
                out.printf("0x%x: %s%n", addr, f.getName());
                analyzeFunction(f);
            } else {
                // Check if there's code at this address
                Instruction inst = getInstructionAt(a);
                if (inst != null) {
                    out.printf("0x%x: CODE (no function) - %s%n", addr, inst.toString());
                    // Try to create function
                    Function newFunc = createFunction(a, null);
                    if (newFunc != null) {
                        out.printf("  Created function: %s%n", newFunc.getName());
                        analyzeFunction(newFunc);
                    }
                } else {
                    out.printf("0x%x: NO CODE%n", addr);
                }
            }
        }
        
        // Search for socket-related functions by name
        out.println("\n=== SEARCHING FOR SOCKET-RELATED FUNCTIONS BY NAME ===");
        String[] socketKeywords = {"socket", "sock", "fd", "recv", "send", "setsock", "getsock", 
            "bind", "listen", "accept", "connect", "close", "shutdown", "poll", "select",
            "mmsg", "msg", "iov", "msghdr", "cmsghdr"};
        
        Listing listing = currentProgram.getListing();
        FunctionIterator functions = listing.getFunctions(true);
        int socketFuncCount = 0;
        while (functions.hasNext()) {
            Function f = functions.next();
            String name = f.getName().toLowerCase();
            for (String kw : socketKeywords) {
                if (name.contains(kw)) {
                    out.printf("0x%x: %s%n", f.getEntryPoint().getOffset(), f.getName());
                    socketFuncCount++;
                    break;
                }
            }
        }
        out.printf("Found %d socket-related functions by name%n", socketFuncCount);
        
        // Deep analyze key functions: RecvMMsg, SendMMsg, SetSockOpt sinks
        out.println("\n=== DEEP ANALYSIS OF KEY SOCKET FUNCTIONS ===");
        deepAnalyzeKeyFunctions();
        
        // Search for descriptor validation patterns in key functions
        out.println("\n=== DESCRIPTOR/COUNT/MEMORY VALIDATION IN KEY FUNCTIONS ===");
        searchValidationInKeyFunctions();
        
        // Search for descriptor tables in data sections
        out.println("\n=== DESCRIPTOR TABLES IN DATA SECTIONS ===");
        searchDescriptorTables(memory);
        
        // Boundary check analysis
        out.println("\n=== BOUNDARY CHECKS IN SOCKET FUNCTIONS ===");
        analyzeBoundaryChecks();
        
        out.close();
        decompiler.dispose();
        println("Analysis complete. Output written to " + outputFile.getAbsolutePath());
    }
    
    private void analyzeFunction(Function f) {
        DecompileResults results = decompiler.decompileFunction(f, 60, monitor);
        if (results != null && results.decompileCompleted()) {
            String code = results.getDecompiledFunction().getC();
            out.println("--- Decompilation of " + f.getName() + " (" + f.getEntryPoint() + ") ---");
            out.println(code);
            out.println("");
        } else {
            out.println("--- Decompilation FAILED for " + f.getName() + " (" + f.getEntryPoint() + ") ---");
            out.println("");
        }
    }
    
    private void deepAnalyzeKeyFunctions() {
        // These are the sink addresses from prior audit
        long[] sinkAddresses = {0x51290, 0x517a0, 0x51bb0};
        for (long addr : sinkAddresses) {
            Address a = toAddr(addr);
            Function f = getFunctionAt(a);
            if (f == null) {
                Instruction inst = getInstructionAt(a);
                if (inst != null) {
                    f = createFunction(a, null);
                }
            }
            if (f != null) {
                out.printf("%n=== SINK at 0x%x: %s ===%n", addr, f.getName());
                analyzeFunction(f);
                
                // Also analyze callers
                Reference[] refs = getReferencesTo(f.getEntryPoint());
                out.printf("Callers (%d):%n", refs.length);
                for (Reference ref : refs) {
                    Address fromAddr = ref.getFromAddress();
                    Function caller = getFunctionContaining(fromAddr);
                    if (caller != null) {
                        out.printf("  0x%x: %s%n", fromAddr.getOffset(), caller.getName());
                    } else {
                        out.printf("  0x%x: (no function)%n", fromAddr.getOffset());
                    }
                }
            }
        }
        
        // Also analyze the dispatch functions
        long[] dispatchAddresses = {0x6b7f0, 0x6be70, 0x6d3a0, 0x74bf0, 0x75960, 0x75b40};
        for (long addr : dispatchAddresses) {
            Address a = toAddr(addr);
            Function f = getFunctionAt(a);
            if (f == null) {
                Instruction inst = getInstructionAt(a);
                if (inst != null) {
                    f = createFunction(a, null);
                }
            }
            if (f != null) {
                out.printf("%n=== DISPATCH at 0x%x: %s ===%n", addr, f.getName());
                analyzeFunction(f);
            }
        }
    }
    
    private void searchValidationInKeyFunctions() {
        // Search all functions for validation patterns related to descriptors, counts, memory
        String[] validationPatterns = {
            "fd", "sockfd", "descriptor", "socket", "count", "len", "length",
            "size", "buffer", "ptr", "address", "validate", "check", "bounds",
            "limit", "max", "min", "range", "index", "array", "iov", "msghdr",
            "iovec", "msg_iov", "msg_iovlen", "msg_controllen", "msg_control"
        };
        
        Listing listing = currentProgram.getListing();
        FunctionIterator functions = listing.getFunctions(true);
        
        int analyzed = 0;
        while (functions.hasNext() && analyzed < 200) {  // Limit to avoid timeout
            Function f = functions.next();
            DecompileResults results = decompiler.decompileFunction(f, 30, monitor);
            if (results != null && results.decompileCompleted()) {
                String code = results.getDecompiledFunction().getC().toLowerCase();
                boolean hasPattern = false;
                List<String> foundPatterns = new ArrayList<>();
                for (String pattern : validationPatterns) {
                    if (code.contains(pattern.toLowerCase())) {
                        hasPattern = true;
                        foundPatterns.add(pattern);
                    }
                }
                if (hasPattern) {
                    // Check if this function is socket-related or calls socket functions
                    String name = f.getName().toLowerCase();
                    boolean socketRelated = false;
                    for (String kw : new String[]{"socket", "sock", "fd", "recv", "send", "setsock", "getsock",
                        "bind", "listen", "accept", "connect", "close", "shutdown", "poll", "select",
                        "mmsg", "msg", "iov"}) {
                        if (name.contains(kw)) {
                            socketRelated = true;
                            break;
                        }
                    }
                    
                    // Also check if it calls known socket functions
                    if (!socketRelated) {
                        Set<Function> calledFuncs = f.getCalledFunctions(monitor);
                        for (Function called : calledFuncs) {
                            if (called != null) {
                                String calledName = called.getName().toLowerCase();
                                for (String kw : new String[]{"socket", "sock", "fd", "recv", "send", "setsock", "getsock"}) {
                                    if (calledName.contains(kw)) {
                                        socketRelated = true;
                                        break;
                                    }
                                }
                                if (socketRelated) break;
                            }
                        }
                    }
                    
                    if (socketRelated || f.getEntryPoint().getOffset() < 0x20000) {
                        out.printf("Function 0x%x (%s) - patterns: %s%n", 
                            f.getEntryPoint().getOffset(), f.getName(), String.join(", ", foundPatterns));
                        // Output key validation snippets
                        extractValidationSnippets(code, f.getEntryPoint().getOffset(), f.getName());
                        analyzed++;
                    }
                }
            }
        }
    }
    
    private void extractValidationSnippets(String code, long funcAddr, String funcName) {
        // Look for comparison/bounds check patterns in decompiled code
        String[] lines = code.split("\n");
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim().toLowerCase();
            if (line.contains("if") && (line.contains("<") || line.contains(">") || line.contains("==") || 
                line.contains("!=") || line.contains(">=") || line.contains("<="))) {
                // Check if it involves validation keywords
                for (String kw : new String[]{"fd", "sock", "count", "len", "size", "index", "iov", "msg"}) {
                    if (line.contains(kw)) {
                        out.printf("  VALIDATION at %s: %s%n", funcName, lines[i].trim());
                        // Print context
                        for (int j = Math.max(0, i-2); j <= Math.min(lines.length-1, i+2); j++) {
                            out.printf("    %s%n", lines[j].trim());
                        }
                        out.println("");
                        break;
                    }
                }
            }
        }
    }
    
    private void searchDescriptorTables(Memory memory) {
        MemoryBlock rwdataBlock = memory.getBlock(".rwdata");
        MemoryBlock rodataBlock = memory.getBlock(".rodata");
        MemoryBlock bssBlock = memory.getBlock(".bss");
        
        if (rwdataBlock != null) {
            out.printf(".rwdata: 0x%x - 0x%x (size 0x%x)%n", 
                rwdataBlock.getStart().getOffset(), rwdataBlock.getEnd().getOffset(), rwdataBlock.getSize());
            searchDataBlockForTables(rwdataBlock, ".rwdata", memory);
        }
        if (rodataBlock != null) {
            out.printf(".rodata: 0x%x - 0x%x (size 0x%x)%n", 
                rodataBlock.getStart().getOffset(), rodataBlock.getEnd().getOffset(), rodataBlock.getSize());
            searchDataBlockForTables(rodataBlock, ".rodata", memory);
        }
        if (bssBlock != null) {
            out.printf(".bss: 0x%x - 0x%x (size 0x%x)%n", 
                bssBlock.getStart().getOffset(), bssBlock.getEnd().getOffset(), bssBlock.getSize());
            // Can't read bss directly, but note its range
        }
    }
    
    private void searchDataBlockForTables(MemoryBlock block, String name, Memory memory) {
        try {
            byte[] bytes = new byte[(int)Math.min(block.getSize(), 0x10000)]; // Limit to first 64KB
            memory.getBytes(block.getStart(), bytes);
            
            // Look for potential descriptor table entries (arrays of pointers/structs)
            out.printf("Scanning %s for potential descriptor tables...%n", name);
            for (int i = 0; i < bytes.length - 32; i += 8) {
                long val1 = readLong(bytes, i);
                long val2 = readLong(bytes, i + 8);
                long val3 = readLong(bytes, i + 16);
                long val4 = readLong(bytes, i + 24);
                
                boolean hasValidPtr = looksLikePointer(val1) || looksLikePointer(val2) || 
                                     looksLikePointer(val3) || looksLikePointer(val4);
                
                // Also check for patterns like [ptr, count, size, flags] or similar struct layouts
                boolean looksLikeStruct = (val1 != 0 && val2 != 0 && val3 != 0 && val4 != 0) &&
                    (val2 < 0x10000 || val3 < 0x10000); // count/size fields typically small
                
                if (hasValidPtr || looksLikeStruct) {
                    out.printf("  %s+0x%x: [%x, %x, %x, %x] %s%s%n", 
                        name, i, val1, val2, val3, val4,
                        hasValidPtr ? "PTR" : "",
                        looksLikeStruct ? " STRUCT" : "");
                }
            }
        } catch (Exception e) {
            out.println("Error reading " + name + ": " + e.getMessage());
        }
    }
    
    private boolean looksLikePointer(long val) {
        return (val >= 0x00000000 && val < 0x00200000) ||  // text/rodata/rwdata
               (val >= 0x00173000 && val < 0x0019a000) ||  // rwdata
               (val >= 0x0019a000 && val < 0x00cab000);    // bss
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
    
    private void analyzeBoundaryChecks() {
        // Focus on socket-related functions for boundary checks
        Listing listing = currentProgram.getListing();
        FunctionIterator functions = listing.getFunctions(true);
        
        String[] socketKeywords = {"socket", "sock", "fd", "recv", "send", "setsock", "getsock",
            "bind", "listen", "accept", "connect", "close", "shutdown", "poll", "select",
            "mmsg", "msg", "iov"};
        
        int checkCount = 0;
        while (functions.hasNext() && checkCount < 500) {
            Function f = functions.next();
            String name = f.getName().toLowerCase();
            boolean socketRelated = false;
            for (String kw : socketKeywords) {
                if (name.contains(kw)) {
                    socketRelated = true;
                    break;
                }
            }
            
            if (!socketRelated && f.getEntryPoint().getOffset() >= 0x20000) {
                continue; // Skip non-socket functions at high addresses
            }
            
            InstructionIterator instructions = listing.getInstructions(f.getBody(), true);
            while (instructions.hasNext()) {
                Instruction inst = instructions.next();
                String mnemonic = inst.getMnemonicString();
                if (mnemonic.equals("CMP") || mnemonic.equals("CMN") || 
                    mnemonic.equals("TST") || mnemonic.startsWith("B.") ||
                    mnemonic.equals("CBZ") || mnemonic.equals("CBNZ") ||
                    mnemonic.equals("TBZ") || mnemonic.equals("TBNZ")) {
                    
                    // Get operands to see if it's a bounds check
                    String opStr = inst.toString();
                    out.printf("  Boundary check in %s (0x%x): %s%n", 
                        f.getName(), inst.getAddress().getOffset(), opStr);
                    checkCount++;
                    if (checkCount >= 500) break;
                }
            }
        }
        out.printf("Total boundary checks found: %d%n", checkCount);
    }
}
