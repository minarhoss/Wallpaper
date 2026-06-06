import React, { useState, useEffect } from "react";
import { 
  Smartphone, 
  Code, 
  BookOpen, 
  Sparkles, 
  Cpu, 
  Download, 
  Layers, 
  CheckCircle2, 
  ExternalLink,
  Github,
  Monitor
} from "lucide-react";
import PhoneSimulator from "./components/PhoneSimulator";
import SourceExplorer from "./components/SourceExplorer";
import SetupGuide from "./components/SetupGuide";
import { WALLPAPERS, Wallpaper, UIWallpaper, enrichWallpaper } from "./data/wallpapers";
import { motion, AnimatePresence } from "motion/react";
// @ts-ignore
import mainDartContent from "../flutter_project/lib/main.dart?raw";

export default function App() {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<"code" | "guide" | "assets">("code");
  const [gitHubBaseUrl, setGitHubBaseUrl] = useState("https://raw.githubusercontent.com/androidwallpaper/source/main/assets/");
  const [customWallpapers, setCustomWallpapers] = useState<Wallpaper[]>([]);
  const [loadedFromRepo, setLoadedFromRepo] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedWallpaperId, setSelectedWallpaperId] = useState<string>(WALLPAPERS[0].id);

  useEffect(() => {
    // Directly parse the statically imported main.dart content
    const match = mainDartContent.match(/githubJsonUrl:\s*"([^"]+)"/);
    if (match && match[1]) {
      const jsonUrl = match[1];
      // Replace catalog.json with assets/ to get the base URL
      const base = jsonUrl.includes('catalog.json') 
        ? jsonUrl.replace('catalog.json', 'assets/')
        : jsonUrl.substring(0, jsonUrl.lastIndexOf('/') + 1);
      
      setGitHubBaseUrl(base);

      // Now fetch the actual catalog from the raw github url with a cache buster
      fetch(`${jsonUrl}?t=${Date.now()}`)
        .then(r => {
          if (r.ok) return r.json();
          throw new Error(`HTTP ${r.status} ${r.statusText}`);
        })
        .then(data => {
          if (Array.isArray(data)) {
            const loaded = data.map((item: any, idx: number) => ({
              id: item.id || `online_${idx}`,
              title: item.title || "Custom Wallpaper",
              category: item.category || "General",
              fileName: item.fileName || item.file_name || ""
            }));
            setCustomWallpapers(loaded);
            
            // Get the repo name for a nice display (e.g. minarhoss/Wallpaper-photo)
            const repoMatch = jsonUrl.match(/raw\.githubusercontent\.com\/([^\/]+\/[^\/]+)/);
            setLoadedFromRepo(repoMatch ? repoMatch[1] : "Custom GitHub Repo");
            setLoadError(null);
            
            // Auto-select the first wallpaper if dynamic ones exist
            if (loaded.length > 0) {
              setSelectedWallpaperId(loaded[0].id);
            }
          }
        })
        .catch(err => {
          console.error("Failed to load catalog.json from GitHub:", err);
          setLoadError(err.message || "Failed to parse repository content");
        });
    }
  }, []);

  // Display first 20 offline wallpapers, plus any custom ones fetched, or fall back to mock ones if empty
  const baseWallpapers = WALLPAPERS.filter(wp => {
    const numId = parseInt(wp.id.replace("wp_", ""));
    return !isNaN(numId) && numId <= 20;
  });

  const activeWallpapersList = [...baseWallpapers, ...customWallpapers];

  const uiWallpapers = activeWallpapersList.map(wp => enrichWallpaper(wp, gitHubBaseUrl));
  const selectedWallpaper = uiWallpapers.find(wp => wp.id === selectedWallpaperId) || uiWallpapers[0];

  return (
    <div className="min-h-screen bg-m3-bg text-m3-text font-sans antialiased selection:bg-m3-primary-container/40 selection:text-m3-primary">
      
      {/* Decorative top ambient minimal overlays */}
      <div className="absolute top-0 left-1/4 w-96 h-95 bg-m3-primary/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute top-12 right-1/4 w-80 h-80 bg-m3-surface-variant/10 rounded-full blur-3xl -z-10"></div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col min-h-screen">
        
        {/* Navigation / Header Brand Area */}
        <header className="border-b border-m3-surface-variant pb-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-m3-primary"></div>
              <span className="text-[10px] font-mono tracking-widest text-m3-primary uppercase font-semibold">
                Android Development Companion
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans sm:text-3xl">
              Wallpaper App Platform
            </h1>
            <p className="text-xs text-m3-text-muted max-w-xl">
              An interactive, zero-overhead Clean Architecture Flutter codebase for Android platforms featuring local offline assets, remote GitHub JSON API parsing, and favorites caching.
            </p>
          </div>

          {/* Infrastructure status indicators */}
          <div className="flex flex-wrap gap-2 font-mono text-[10px]">
            <div className="bg-m3-surface/80 border border-m3-surface-variant px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-m3-text-muted">
              <Cpu className="w-3.5 h-3.5 text-m3-primary" />
              <span>Target JDK 17</span>
            </div>
            <div className="bg-m3-surface/80 border border-m3-surface-variant/80 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-m3-text-muted">
              <Monitor className="w-3.5 h-3.5 text-m3-primary" />
              <span>SDK API 34</span>
            </div>
            <div className="bg-m3-surface/80 border border-m3-surface-variant/80 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-m3-primary">
              <CheckCircle2 className="w-3.5 h-3.5 text-m3-primary" />
              <span>Production Ready</span>
            </div>
          </div>
        </header>

        {/* Dynamic GitHub Repository Catalog Base URL configuration */}
        <div className="bg-m3-surface/80 border border-m3-surface-variant/40 rounded-2xl p-4.5 mb-6 text-left shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Github className="w-4 h-4 text-m3-primary" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Configurable GitHub Repository Source</h3>
            </div>
            <p className="text-[11px] text-m3-text-muted leading-tight">
              Specify the default base path where your static online wallpaper assets are stored. The client dynamically constructs endpoints without server overheads.
            </p>
            {loadedFromRepo && (
              <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-emerald-400 font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Connected to: <strong>{loadedFromRepo}</strong> ({customWallpapers.length} wallpapers loaded!)</span>
              </div>
            )}
            {loadError && (
              <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-rose-450 font-mono">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                <span>GitHub Issue: {loadError} (using fallback wallpapers)</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2.5 w-full md:w-auto max-w-md flex-1">
            <input 
              type="text" 
              value={gitHubBaseUrl}
              onChange={(e) => setGitHubBaseUrl(e.target.value)}
              placeholder="e.g. https://raw.githubusercontent.com/username/repo/main/"
              className="w-full bg-m3-bg text-m3-text placeholder-m3-text-muted/50 text-[11px] border border-m3-surface-variant rounded-xl py-2 px-3.5 focus:outline-none focus:border-m3-primary/60 transition-colors font-mono"
            />
            <button 
              onClick={() => setGitHubBaseUrl("https://raw.githubusercontent.com/androidwallpaper/source/main/assets/")}
              className="px-3.5 py-2 bg-m3-surface-variant/40 hover:bg-m3-surface-variant/75 text-m3-text hover:text-white rounded-xl text-[10px] font-mono border border-m3-surface-variant transition-colors flex-shrink-0 cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dashboard Panels Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8 text-left">
          
          {/* LEFT COLUMN: Phone Frame Emulator (Span 4) */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full text-center mb-4">
              <div className="inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full bg-m3-surface border border-m3-surface-variant/60 mb-2">
                <Smartphone className="w-3.5 h-3.5 text-m3-primary" />
                <span className="text-[10px] font-mono text-m3-primary font-semibold uppercase tracking-wider">
                  Material 3 Clean Client
                </span>
              </div>
              <p className="text-[11px] text-m3-text-muted max-w-xs mx-auto">
                Test favorite toggling, full display previewing, pinch-zooms, offline caching simulations, and layout changes.
              </p>
            </div>

            <PhoneSimulator 
              onSelectWallpaper={(wp) => setSelectedWallpaperId(wp.id)} 
              gitHubBaseUrl={gitHubBaseUrl}
              wallpapersList={activeWallpapersList}
            />
          </div>

          {/* RIGHT COLUMN: Configuration Workspace Containers (Span 8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Tab Controllers */}
            <div className="bg-m3-surface/60 p-1.5 rounded-xl border border-m3-surface-variant/50 max-w-md flex gap-2">
              <button 
                onClick={() => setActiveWorkspaceTab("code")}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold tracking-wide font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeWorkspaceTab === "code" 
                    ? "bg-m3-primary text-m3-on-primary shadow-md font-bold" 
                    : "text-m3-text-muted hover:text-white"
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Source Files</span>
              </button>
              
              <button 
                onClick={() => setActiveWorkspaceTab("guide")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold tracking-wide font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeWorkspaceTab === "guide" 
                    ? "bg-m3-primary text-m3-on-primary shadow-md font-bold" 
                    : "text-m3-text-muted hover:text-white"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Setup Guide</span>
              </button>

              <button 
                onClick={() => setActiveWorkspaceTab("assets")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold tracking-wide font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeWorkspaceTab === "assets" 
                    ? "bg-m3-primary text-m3-on-primary shadow-md font-bold" 
                    : "text-m3-text-muted hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Asset Specs</span>
              </button>
            </div>

            {/* Tab Workspace Panels */}
            <div className="transition-all duration-300">
              {activeWorkspaceTab === "code" && (
                <SourceExplorer />
              )}

              {activeWorkspaceTab === "guide" && (
                <SetupGuide />
              )}

              {activeWorkspaceTab === "assets" && (
                <div className="bg-m3-surface border border-m3-surface-variant/80 rounded-2xl p-6 space-y-6">
                  
                  {/* Active Selected Asset Preview detail */}
                  <div className="flex flex-col md:flex-row gap-6 pb-6 border-b border-m3-surface-variant/40 items-start md:items-center">
                    <div className="w-[100px] h-[160px] rounded-xl overflow-hidden border border-black shadow-lg flex-shrink-0">
                      <img 
                        src={selectedWallpaper.imageUrl} 
                        alt={selectedWallpaper.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="space-y-2 text-left">
                      <span className="text-[9px] bg-m3-surface-variant/50 text-m3-primary px-2.5 py-0.5 rounded-full font-mono uppercase tracking-widest inline-block border border-m3-surface-variant">
                        {selectedWallpaper.isOffline ? "Offline asset bundle" : "Online Link asset"}
                      </span>
                      <h4 className="text-base font-bold text-white">{selectedWallpaper.title}</h4>
                      
                      <div className="grid grid-cols-2 gap-3 text-[11px] font-mono text-m3-text-muted">
                        <div>
                          <span className="text-m3-text-muted/60 block text-[9px] uppercase tracking-wider">Category</span>
                          <span className="text-m3-text">{selectedWallpaper.category}</span>
                        </div>
                        <div>
                          <span className="text-m3-text-muted/60 block text-[9px] uppercase tracking-wider">Resolution</span>
                          <span className="text-m3-text">{selectedWallpaper.resolution}</span>
                        </div>
                        <div>
                          <span className="text-m3-text-muted/60 block text-[9px] uppercase tracking-wider">Author</span>
                          <span className="text-m3-text">{selectedWallpaper.author}</span>
                        </div>
                        <div>
                          <span className="text-m3-text-muted/60 block text-[9px] uppercase tracking-wider">Sim Downloads</span>
                          <span className="text-m3-text">{selectedWallpaper.downloads}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* List of wallpapers and their configuration specs */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold font-mono text-m3-text-muted uppercase tracking-wider">Asset Integration Catalog</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {uiWallpapers.map(wp => {
                        const isSelected = selectedWallpaperId === wp.id;
                        return (
                          <div 
                            key={wp.id}
                            onClick={() => setSelectedWallpaperId(wp.id)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-left ${
                              isSelected 
                                ? "bg-m3-primary-container/20 border-m3-primary shadow" 
                                : "bg-m3-surface-variant/20 border-m3-surface-variant hover:bg-m3-surface-variant/40"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-[36px] h-[58px] rounded overflow-hidden border border-black flex-shrink-0">
                                <img 
                                  src={wp.imageUrl} 
                                  alt={wp.title}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="flex flex-col truncate">
                                <span className="text-xs font-semibold text-white line-clamp-1">{wp.title}</span>
                                <span className="text-[9px] text-m3-text-muted font-mono">{wp.category}</span>
                              </div>
                            </div>
                            <span className="text-[9px] font-mono text-m3-primary bg-m3-surface-variant px-1.5 py-0.5 rounded border border-m3-surface-variant/40">
                              {wp.id}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Companion Repository export guidelines */}
            <div className="bg-m3-surface/40 border border-m3-surface-variant p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
              <div className="space-y-1">
                <h4 className="text-xs font-bold font-mono text-m3-text uppercase tracking-wide">Ready for Direct Export</h4>
                <p className="text-[11px] text-m3-text-muted leading-relaxed max-w-lg">
                  All compiled Dart codebase, Gradle scripts, manifest rules, and GitHub workflows are pre-bundled in the codebase files directory. Use the Export features to save onto your hardware safely.
                </p>
              </div>
              <div className="flex gap-2.5 flex-shrink-0 font-mono text-[10px]">
                <div className="bg-m3-bg border border-m3-surface-variant px-3.5 py-2 rounded-xl text-m3-text-muted tracking-wider">
                  No DB servers needed
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Outer Minimalist footer credit - strictly no emojis */}
        <footer className="border-t border-m3-surface-variant pb-8 pt-6 text-center text-[10px] font-mono text-m3-text-muted">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
            <span>Wallpaper Hub Android Companion System</span>
            <span>Created by Gemini AI for production deployments</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
