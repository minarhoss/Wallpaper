import React, { useState } from "react";
import { 
  FileCode, 
  Folder, 
  FolderOpen, 
  Copy, 
  Check, 
  Download, 
  Terminal, 
  Settings, 
  Cpu, 
  ExternalLink 
} from "lucide-react";
import { FLUTTER_PROJECT_FILES, FlutterFile } from "../data/flutterCodebase";

export default function SourceExplorer() {
  const [selectedFile, setSelectedFile] = useState<FlutterFile>(FLUTTER_PROJECT_FILES[0]);
  const [copied, setCopied] = useState(false);

  // Group files by category
  const categories = Array.from(new Set(FLUTTER_PROJECT_FILES.map(f => f.category)));

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#1E1B4B]/30 border border-indigo-950/40 rounded-2xl flex flex-col h-[680px] overflow-hidden backdrop-blur-sm">
      
      {/* Code Viewer Panel Header */}
      <div className="bg-[#03001C]/80 border-b border-indigo-950 px-5 py-3.5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-mono font-semibold tracking-wider uppercase text-slate-300">Clean Architecture Files Explorer</span>
        </div>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-1.5 bg-[#1E1B4B] hover:bg-[#312E81] text-slate-350 hover:text-indigo-400 font-mono text-[10px] px-3 py-1.5 rounded-lg border border-indigo-950 transition-all cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy File Code</span>
            </>
          )}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Directory Structure View */}
        <div className="w-[200px] border-r border-indigo-950/50 overflow-y-auto bg-[#03001C]/35 py-3 font-mono text-[11px] scrollbar-none flex flex-col select-none">
          {categories.map(cat => {
            const catFiles = FLUTTER_PROJECT_FILES.filter(f => f.category === cat);
            return (
              <div key={cat} className="mb-3.5">
                <div className="px-3 flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-slate-500 font-semibold mb-1">
                  <FolderOpen className="w-3 h-3 text-indigo-450 opacity-60" />
                  <span className="truncate">{cat}</span>
                </div>
                <div className="space-y-0.5">
                  {catFiles.map(file => {
                    const isSelected = selectedFile.path === file.path;
                    return (
                      <button
                        key={file.path}
                        onClick={() => setSelectedFile(file)}
                        className={`w-full text-left px-4 py-1.5 flex items-center gap-2 border-r-2 transition-all cursor-pointer truncate ${
                          isSelected 
                            ? "bg-[#1E1B4B]/60 text-indigo-300 border-indigo-500 font-medium" 
                            : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/10"
                        }`}
                      >
                        <FileCode className={`w-3 h-3 min-w-[12px] ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                        <span className="truncate">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Large Production Code Viewer */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#03001C]/15">
          
          {/* Active File Context Meta Bar */}
          <div className="bg-[#1E1B4B]/10 border-b border-indigo-950/30 px-5 py-2.5 flex flex-col text-left">
            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
              <span className="text-indigo-400">root</span>
              <span className="text-slate-650">/</span>
              <span className="truncate">{selectedFile.path}</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              {selectedFile.description}
            </p>
          </div>

          {/* Actual Code View Box */}
          <div className="flex-1 overflow-auto p-4 bg-slate-950/40 text-left">
            <pre className="font-mono text-[11px] leading-relaxed text-slate-350 select-text">
              <code>{selectedFile.content}</code>
            </pre>
          </div>

        </div>

      </div>

      {/* Directory Codebase Notice Bar */}
      <div className="bg-[#03001C]/80 border-t border-indigo-950 p-3 px-4 flex justify-between items-center text-[10px] font-mono text-slate-400">
        <div className="flex items-center gap-1.5">
          <Settings className="w-3 h-3 text-indigo-400" />
          <span>Complete compilation ready Flutter bundle package</span>
        </div>
        <div className="flex items-center gap-1.5 text-indigo-400">
          <Cpu className="w-3.5 h-3.5" />
          <span>Android target API level 34</span>
        </div>
      </div>

    </div>
  );
}
