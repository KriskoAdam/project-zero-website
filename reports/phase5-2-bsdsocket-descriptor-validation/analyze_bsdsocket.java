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

public class analyze_bsdsocket extends GhidraScript {

    private DecompInterface decompiler;
    private PrintWriter out;
    
    @Override
    protected void run() throws Exception {
        decompiler = new DecompInterface();
        decompiler.openProgram(currentProgram);
        
        File outputFile = new File("C:\\Users\\ianbo\\Desktop\\switch 1 mariko\\bsdsocket_analysis_output.txt");
        out = new PrintWriter(new FileWriter(outputFile));
        
        out.println("=== BSDSOCKET DESCRIPTOR/COUNT/MEMORY VALIDATION ANALYSIS ===");
        out.println("Build ID: 4603B9B03EB98311F46D17E666810D68B4E1C023000000000000000000000000");
        out.println("");
        
        // Known addresses from prior audit
        long[] knownAddresses = {
            0x51290,  // SendMMsg sink
            0x517a0,  // RecvMMsg sink
            0x51bb0,  // SetSockOpt sink
            0x6b7f0,  // RecvMMsg dispatch slot
            0x6be70,  // SendMMsg dispatch slot
            0x6d3a0,  // SetSockOpt implementation
            0x6fc40,  // Session PM
            0x6ff00,  // Session PM
            0x70520,  // Session PM
            0x71e60,  // Socket PM
            0x74bf0,  // SetSockOpt wrapper
            0x75960,  // RecvMMsg wrapper
            0x75b40,  // SendMMsg wrapper
            0x70f30,  // bsd:u/bsd:a registration
            0x77920,  // bsd:s registration
        };
        
        out.println("=== KNOWN ADDRESSES FROM PRIOR AUDIT ===");
        for (long addr : knownAddresses) {
            Address a = toAddr(addr);
            Function f = getFunctionAt(a);
            if (f != null) {
                out.printf("0x%x: %s%n", addr, f.getName());
                analyzeFunction(f);
            } else {
                out.printf("0x%x: NO FUNCTION%n", addr);
            }
        }
        
        // Search for descriptor validation patterns
        out.println("\n=== SEARCHING FOR DESCRIPTOR/COUNT/MEMORY VALIDATION PATTERNS ===");
        searchValidationPatterns();
        
        // Search for socket descriptor arrays/tables
        out.println("\n=== SEARCHING FOR SOCKET DESCRIPTOR TABLES ===");
        searchDescriptorTables();
        
        // Search for boundary checks
        out.println("\n=== SEARCHING FOR BOUNDARY CHECKS ===");
        searchBoundaryChecks();
        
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
        }
    }
    
    private void searchValidationPatterns() {
        // Search for common validation patterns in decompiled code
        String[] patterns = {
            "fd", "sockfd", "descriptor", "socket", "count", "len", "length",
            "size", "buffer", "ptr", "address", "validate", "check", "bounds",
            "limit", "max", "min", "range", "index", "array"
        };
        
        Listing listing = currentProgram.getListing();
        FunctionIterator functions = listing.getFunctions(true);
        
        while (functions.hasNext()) {
            Function f = functions.next();
            DecompileResults results = decompiler.decompileFunction(f, 30, monitor);
            if (results != null && results.decompileCompleted()) {
                String code = results.getDecompiledFunction().getC().toLowerCase();
                boolean hasPattern = false;
                for (String pattern : patterns) {
                    if (code.contains(pattern.toLowerCase())) {
                        hasPattern = true;
                        break;
                    }
                }
                if (hasPattern && (f.getName().contains("socket") || f.getName().contains("sock") || 
                    f.getName().contains("fd") || f.getName().contains("recv") || 
                    f.getName().contains("send") || f.getName().contains("setsock") ||
                    f.getName().contains("get") || f.getEntryPoint().getOffset() < 0x122000)) {
                    out.printf("Function 0x%x (%s) contains validation-related patterns%n", 
                        f.getEntryPoint().getOffset(), f.getName());
                }
            }
        }
    }
    
    private void searchDescriptorTables() {
        // Look for data structures that might be socket descriptor tables
        Memory memory = currentProgram.getMemory();
        MemoryBlock textBlock = memory.getBlock(".text");
        MemoryBlock rodataBlock = memory.getBlock(".rodata");
        MemoryBlock rwdataBlock = memory.getBlock(".rwdata");
        
        if (textBlock != null) {
            out.printf(".text block: 0x%x - 0x%x%n", textBlock.getStart().getOffset(), textBlock.getEnd().getOffset());
        }
        if (rodataBlock != null) {
            out.printf(".rodata block: 0x%x - 0x%x%n", rodataBlock.getStart().getOffset(), rodataBlock.getEnd().getOffset());
        }
        if (rwdataBlock != null) {
            out.printf(".rwdata block: 0x%x - 0x%x%n", rwdataBlock.getStart().getOffset(), rwdataBlock.getEnd().getOffset());
            
            // Search for potential descriptor tables in rwdata
            byte[] bytes = new byte[(int)rwdataBlock.getSize()];
            try {
                memory.getBytes(rwdataBlock.getStart(), bytes);
                // Look for patterns that might indicate descriptor tables
                // (arrays of pointers, structures with fd/count fields)
                for (int i = 0; i < bytes.length - 32; i += 8) {
                    long val1 = readLong(bytes, i);
                    long val2 = readLong(bytes, i + 8);
                    long val3 = readLong(bytes, i + 16);
                    long val4 = readLong(bytes, i + 24);
                    
                    // Check if these look like valid pointers in the address space
                    if (looksLikePointer(val1) || looksLikePointer(val2) || 
                        looksLikePointer(val3) || looksLikePointer(val4)) {
                        out.printf("Potential descriptor table at rwdata+0x%x: [%x, %x, %x, %x]%n", 
                            i, val1, val2, val3, val4);
                    }
                }
            } catch (Exception e) {
                out.println("Error reading rwdata: " + e.getMessage());
            }
        }
    }
    
    private boolean looksLikePointer(long val) {
        // Check if value looks like a valid pointer in the program's address space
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
    
    private void searchBoundaryChecks() {
        // Search for comparison instructions that might be boundary checks
        Listing listing = currentProgram.getListing();
        InstructionIterator instructions = listing.getInstructions(true);
        
        int count = 0;
        while (instructions.hasNext() && count < 10000) {
            Instruction inst = instructions.next();
            String mnemonic = inst.getMnemonicString();
            // Look for comparison/branch instructions
            if (mnemonic.equals("CMP") || mnemonic.equals("CMN") || 
                mnemonic.equals("TST") || mnemonic.startsWith("B.") ||
                mnemonic.equals("CBZ") || mnemonic.equals("CBNZ") ||
                mnemonic.equals("TBZ") || mnemonic.equals("TBNZ")) {
                
                // Get the function containing this instruction
                Function f = getFunctionContaining(inst.getAddress());
                if (f != null) {
                    long funcAddr = f.getEntryPoint().getOffset();
                    // Only report if in known socket-related functions or low addresses
                    if (funcAddr < 0x122000 || 
                        f.getName().contains("socket") || f.getName().contains("sock") ||
                        f.getName().contains("fd") || f.getName().contains("recv") ||
                        f.getName().contains("send") || f.getName().contains("setsock")) {
                        
                        out.printf("Boundary check at 0x%x in %s (0x%x): %s%n", 
                            inst.getAddress().getOffset(), f.getName(), funcAddr, inst.toString());
                        count++;
                    }
                }
            }
        }
    }
}
