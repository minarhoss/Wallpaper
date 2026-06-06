import React from "react";
import { 
  BookOpen, 
  Settings, 
  Github, 
  Sparkles, 
  FileCode2, 
  Workflow, 
  Terminal, 
  PackageCheck, 
  Smartphone,
  CloudLightning
} from "lucide-react";

export default function SetupGuide() {
  return (
    <div className="space-y-6 text-left">
      
      {/* Introduction Card */}
      <div className="bg-[#1E1B4B]/20 border border-indigo-950/40 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-2.5 mb-3">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-100 font-mono">Architecture & Deployment Guide</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          This system provides a modular blueprint for Android devices. The Flutter client manages cached file configurations, favorites serialization, online repositories sync, and native wallpaper application. There are absolute no database overheads since directory paths parse automatically.
        </p>
      </div>

      {/* Guide Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Step 1: Prep your GitHub Catalog JSON */}
        <div className="bg-[#1E1B4B]/20 border border-indigo-950/40 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="w-5 h-5 bg-indigo-950 text-indigo-400 text-[10px] font-mono font-bold rounded-full flex items-center justify-center border border-indigo-900">
                1
              </span>
              <h4 className="text-xs font-bold font-mono tracking-wide text-slate-200">GitHub Remote Catalog Configuration</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              Generate a catalog file containing the catalog of details of each wallpaper. Upload this JSON onto your target GitHub repository:
            </p>
            <pre className="font-mono text-[9.5px] bg-[#03001C]/60 p-2.5 rounded-lg text-slate-300 border border-slate-900 overflow-x-auto">
{`[
  {
    "id": "wp_005",
    "title": "Minimal Mac",
    "category": "Apple",
    "fileName": "apple.png"
  }
]`}
            </pre>
          </div>
          <div className="mt-4 pt-2.5 border-t border-indigo-950/20 text-[10px] text-indigo-400 font-mono">
            Requires raw URL endpoint references.
          </div>
        </div>

        {/* Step 2: Set Remote DataSource Endpoint */}
        <div className="bg-[#1E1B4B]/20 border border-indigo-950/40 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="w-5 h-5 bg-indigo-950 text-indigo-400 text-[10px] font-mono font-bold rounded-full flex items-center justify-center border border-indigo-900">
                2
              </span>
              <h4 className="text-xs font-bold font-mono tracking-wide text-slate-200">Inject Remote API URLs</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              Route the client request engine directly to the file you hosted. Open:
              <br />
              <span className="text-indigo-400 font-mono text-[10px]">lib/main.dart</span>
              <br />
              Find the entry initialization code under the class and replace the target URL:
            </p>
            <pre className="font-mono text-[9.5px] bg-[#03001C]/60 p-2.5 rounded-lg text-slate-300 border border-slate-900 overflow-x-auto">
{`final remoteSrc = WallpaperRemoteDataSourceImpl(
  client: http.Client(),
  githubJsonUrl: "https://raw.githubusercontent.com/YOUR_GIT/YOUR_REPO/main/catalog.json",
);`}
            </pre>
          </div>
          <div className="mt-4 pt-2.5 border-t border-indigo-950/20 text-[10px] text-indigo-400 font-mono">
            Automatically switches to mock lists if network drops.
          </div>
        </div>

        {/* Step 3: CI/CD Build Actions */}
        <div className="bg-[#1E1B4B]/20 border border-indigo-950/40 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="w-5 h-5 bg-indigo-950 text-indigo-400 text-[10px] font-mono font-bold rounded-full flex items-center justify-center border border-indigo-900">
                3
              </span>
              <h4 className="text-xs font-bold font-mono tracking-wide text-slate-200">Automated GitHub Build Pipelines</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              The project comes pre-configured with continuous integration. Push changes to the repository, and the GitHub Action will automatically:
            </p>
            <ul className="space-y-1 text-[11px] text-slate-400 font-sans list-disc list-inside">
              <li>Analyze formatting and syntax rules.</li>
              <li>Compile multi-architecture Android Package (APK).</li>
              <li>Build high-efficiency App Bundle (AAB).</li>
              <li>Upload deployment binaries as artifacts.</li>
            </ul>
          </div>
          <div className="mt-4 pt-2.5 border-t border-indigo-950/20 text-[10px] text-indigo-400 font-mono">
            Pipeline located in: .github/workflows/android.yml
          </div>
        </div>

        {/* Step 4: Local Compile Targets */}
        <div className="bg-[#1E1B4B]/20 border border-indigo-950/40 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="w-5 h-5 bg-indigo-950 text-indigo-400 text-[10px] font-mono font-bold rounded-full flex items-center justify-center border border-indigo-900">
                4
              </span>
              <h4 className="text-xs font-bold font-mono tracking-wide text-slate-200">Local Release Compile</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              To trigger code compilation onto dynamic hardware locally, run these terminal shell scripts:
            </p>
            <div className="space-y-1.5 font-mono text-[10px]">
              <div className="bg-[#03001C]/60 p-1.5 rounded-md border border-slate-900 flex justify-between">
                <span className="text-slate-300">flutter build apk --release</span>
                <span className="text-slate-500">APK</span>
              </div>
              <div className="bg-[#03001C]/60 p-1.5 rounded-md border border-slate-900 flex justify-between">
                <span className="text-slate-300">flutter build appbundle --release</span>
                <span className="text-slate-500">AAB</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-2.5 border-t border-indigo-950/20 text-[10px] text-indigo-400 font-mono">
            Optimized for maximum file sizes reductions.
          </div>
        </div>

      </div>

      {/* Permissions Notice */}
      <div className="bg-[#03001C]/50 border border-indigo-950 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="p-2 w-10 h-10 bg-indigo-950/30 rounded-xl border border-indigo-900/45 flex items-center justify-center flex-shrink-0">
          <Smartphone className="w-5 h-5 text-indigo-405" />
        </div>
        <div className="flex-1 space-y-1">
          <h4 className="text-xs font-bold font-mono text-slate-200">System Permissions Handled</h4>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            `INTERNET` to connect with GitHub, `SET_WALLPAPER` and `SET_WALLPAPER_HINTS` permissions for native home/lock screens setup, and storage handlers configured under Android Manifest guidelines.
          </p>
        </div>
      </div>

    </div>
  );
}
