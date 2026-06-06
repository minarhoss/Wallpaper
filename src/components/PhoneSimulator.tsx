import React, { useState, useEffect, useRef } from "react";
import { 
  Home, 
  Search, 
  Heart, 
  Layers, 
  RotateCw, 
  Download, 
  Check, 
  X, 
  ZoomIn, 
  Smartphone, 
  Sparkles, 
  ChevronLeft,
  Sliders,
  CheckCircle2,
  Lock,
  Wallpaper as WallpaperIcon,
  Monitor
} from "lucide-react";
import { WALLPAPERS, Wallpaper, UIWallpaper, enrichWallpaper, CATEGORIES } from "../data/wallpapers";
import { motion, AnimatePresence } from "motion/react";

interface PhoneSimulatorProps {
  onSelectWallpaper: (wallpaper: Wallpaper) => void;
  gitHubBaseUrl: string;
  wallpapersList?: Wallpaper[];
}

export default function PhoneSimulator({ onSelectWallpaper, gitHubBaseUrl, wallpapersList }: PhoneSimulatorProps) {
  const [activeTab, setActiveTab] = useState<"home" | "categories" | "search" | "favorites">("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeWallpaper, setActiveWallpaper] = useState<UIWallpaper | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [downloadState, setDownloadState] = useState<"idle" | "downloading" | "downloaded">("idle");
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState("12:00");

  // Load favorites from local storage
  useEffect(() => {
    const saved = localStorage.getItem("fav_wallpapers");
    if (saved) {
      setFavorites(JSON.parse(saved));
    }
    
    // Simple Clock Emulator
    const updateClock = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(`${hrs}:${mins}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 10000);
    return () => clearInterval(interval);
  }, []);

  // Save favorites helper
  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter(favId => favId !== id);
      showToast("Removed from Favorites");
    } else {
      updated = [...favorites, id];
      showToast("Added to Favorites");
    }
    setFavorites(updated);
    localStorage.setItem("fav_wallpapers", JSON.stringify(updated));
  };

  // Toast triggers
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Trigger simulated pull to refresh
  const triggerRefresh = () => {
    setIsRefreshing(true);
    showToast("Refreshing wallpaper database...");
    setTimeout(() => {
      setIsRefreshing(false);
      showToast("Database refreshed successfully");
    }, 1200);
  };

  // Simulate download cache actions
  const triggerDownloadCache = (wallpaper: UIWallpaper) => {
    if (downloadState === "downloaded") {
      showToast("Already cached locally");
      return;
    }
    setDownloadState("downloading");
    setDownloadProgress(0);
    
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloadState("downloaded");
          showToast(`Successfully cached: ${wallpaper.title}`);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  // Set as wallpaper
  const setWallpaperAction = (type: string) => {
    setShowApplyDialog(false);
    showToast(`Successfully set as ${type}`);
  };

  // Synchronously compute UI wrappers dynamically using the configurable gitHubBaseUrl
  const offlineFallbackList = WALLPAPERS.filter(wp => {
    const numId = parseInt(wp.id.replace("wp_", ""));
    return !isNaN(numId) && numId <= 20;
  });
  const baseList = wallpapersList && wallpapersList.length > 0 ? wallpapersList : offlineFallbackList;
  const uiWallpapers = baseList.map(item => enrichWallpaper(item, gitHubBaseUrl));

  // Filtering wallpaper objects
  const filteredWallpapers = uiWallpapers.filter(item => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredAppleWallpapers = uiWallpapers.filter(item => item.category === "Apple");
  const favoriteWallpapers = uiWallpapers.filter(item => favorites.includes(item.id));

  return (
    <div className="relative mx-auto flex flex-col items-center">
      
      {/* Power Button */}
      <div className="absolute right-[-4px] top-28 h-12 w-1 rounded-l bg-m3-primary/80 shadow-md"></div>
      
      {/* Volume Buttons */}
      <div className="absolute left-[-4px] top-24 h-10 w-1 rounded-r bg-m3-surface-variant shadow-md"></div>
      <div className="absolute left-[-4px] top-38 h-10 w-1 rounded-r bg-m3-surface-variant shadow-md"></div>

      {/* Main Hardware Mobile Frame */}
      <div className="w-[340px] h-[680px] bg-slate-950 rounded-[44px] p-3 border-4 border-slate-800 shadow-[0_0_50px_rgba(208,188,255,0.15)] relative overflow-hidden flex flex-col select-none">
        
        {/* Sensor Punch Hole / Camera Notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 bg-slate-900 rounded-full z-100 flex items-center justify-center border border-slate-800/80">
          <div className="w-2.5 h-2.5 bg-black rounded-full mr-2 relative">
            <div className="absolute top-0.5 left-0.5 w-1 h-1 bg-m3-primary/40 rounded-full"></div>
          </div>
          <div className="w-1.5 h-1.5 bg-m3-surface-variant rounded-full"></div>
        </div>

        {/* Dynamic Display Notch and Screen Grid */}
        <div className="w-full h-full bg-[#1C1B1F] rounded-[36px] overflow-hidden relative flex flex-col pt-6 font-sans text-m3-text">
          
          {/* Simulated Status Bar */}
          <div className="h-6 px-5 flex justify-between items-center text-[11px] font-mono tracking-wider text-m3-text-muted absolute top-0 left-0 right-0 z-50 bg-[#1C1B1F]/60 backdrop-blur-sm">
            <span>{currentTime}</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>5G</span>
              <div className="w-5 h-2.5 border border-m3-surface-variant rounded-sm p-0.5 flex items-center">
                <div className="w-full h-full bg-emerald-500 rounded-2xs"></div>
              </div>
            </div>
          </div>

          {/* Simulated Toast Overlay */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute bottom-20 left-4 right-4 z-100 bg-m3-surface/95 text-m3-text border border-m3-primary/30 text-xs px-3.5 py-2 rounded-full shadow-lg text-center backdrop-blur-sm flex items-center justify-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Screen Rendering */}
          <div className="flex-1 overflow-y-auto pb-4 pt-1 px-4 relative scrollbar-none">
            
            {/* Header Controls */}
            {activeTab !== "search" && !activeWallpaper && (
              <div className="flex justify-between items-center mb-4 mt-2">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-m3-primary font-mono">Platform</span>
                  <span className="text-base font-bold text-white leading-tight">Wallpaper Elite</span>
                </div>
                <button 
                  onClick={triggerRefresh}
                  className="p-1.5 bg-m3-surface-variant/40 hover:bg-m3-surface-variant text-m3-text-muted hover:text-m3-primary rounded-lg transition-colors border border-m3-surface-variant/60"
                  title="Pull to Refresh"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-m3-primary" : ""}`} />
                </button>
              </div>
            )}

            {/* TAB CONTENT: HOME */}
            {activeTab === "home" && !activeWallpaper && (
              <div className="space-y-4">
                
                {/* Horizontal Featured Apple Wallpapers */}
                <div>
                  <div className="flex justify-between items-center mb-2.5">
                    <span className="text-[11px] uppercase tracking-wider text-m3-text-muted font-mono font-medium">Featured Apple</span>
                    <span className="text-[10px] text-m3-primary font-mono font-medium">Offline</span>
                  </div>
                  
                  <div className="flex gap-3 overflow-x-auto pb-1.5 scrollbar-none">
                    {featuredAppleWallpapers.map((wp) => (
                      <div 
                        key={wp.id}
                        onClick={() => {
                          setActiveWallpaper(wp);
                          setDownloadState(wp.isOffline ? "downloaded" : "idle");
                          onSelectWallpaper(wp);
                        }}
                        className="w-[145px] h-[230px] rounded-xl overflow-hidden relative cursor-pointer flex-shrink-0 border border-black/50 group shadow-md"
                      >
                        <img 
                          src={wp.imageUrl} 
                          alt={wp.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-2">
                          <span className="text-[10px] font-medium text-white line-clamp-1">{wp.title}</span>
                          <span className="text-[8px] text-m3-text-muted font-mono">{wp.resolution}</span>
                        </div>
                        {favorites.includes(wp.id) && (
                          <div className="absolute top-1.5 right-1.5 p-1 bg-black/75 backdrop-blur-xs rounded-full">
                            <Heart className="w-2.5 h-2.5 fill-rose-500 text-rose-500" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Categories Fast Filter Bar */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-m3-text-muted font-mono font-medium">Quick Filter</span>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    <button 
                      onClick={() => setSelectedCategory("All")}
                      className={`px-3 py-1 text-[10px] rounded-full transition-all border ${
                        selectedCategory === "All" 
                          ? "bg-m3-primary text-m3-on-primary border-m3-primary font-bold shadow-sm"
                          : "bg-m3-surface-variant/35 text-m3-text-muted border-m3-surface-variant hover:bg-m3-surface-variant/60"
                      }`}
                    >
                      All
                    </button>
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 text-[10px] rounded-full transition-all border ${
                          selectedCategory === cat 
                            ? "bg-m3-primary text-m3-on-primary border-m3-primary font-bold shadow-sm"
                            : "bg-m3-surface-variant/35 text-m3-text-muted border-m3-surface-variant hover:bg-m3-surface-variant/60"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Combined Grid List */}
                <div>
                  <div className="flex justify-between items-center mb-2.5">
                    <span className="text-[11px] uppercase tracking-wider text-m3-text-muted font-mono font-medium">
                      {selectedCategory} Wallpapers
                    </span>
                    <span className="text-[9px] text-m3-primary font-mono">{filteredWallpapers.length} items</span>
                  </div>

                  {filteredWallpapers.length === 0 ? (
                    <div className="py-8 text-center text-m3-text-muted text-xs font-mono">
                      No matching wallpapers
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {filteredWallpapers.map((wp) => (
                        <div 
                          key={wp.id}
                          onClick={() => {
                            setActiveWallpaper(wp);
                            setDownloadState(wp.isOffline ? "downloaded" : "idle");
                            onSelectWallpaper(wp);
                          }}
                          className="h-[140px] rounded-xl overflow-hidden relative cursor-pointer border border-black/40 group shadow-sm flex flex-col justify-end"
                        >
                          <img 
                            src={wp.imageUrl} 
                            alt={wp.title}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"></div>
                          <div className="relative z-10 p-2 text-left">
                            <span className="text-[9px] bg-black/65 backdrop-blur-xs px-1.5 py-0.5 rounded text-m3-primary font-mono text-[7px] uppercase tracking-widest inline-block mb-1 border border-m3-surface-variant/30">
                              {wp.isOffline ? "Bundled" : "Online"}
                            </span>
                            <span className="text-[9px] font-bold text-white block truncate">{wp.title}</span>
                          </div>
                          
                          {/* Favorite Pill inside card */}
                          <button 
                            onClick={(e) => toggleFavorite(wp.id, e)}
                            className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 hover:bg-m3-surface-variant text-m3-text-muted hover:text-rose-500 transition-colors z-20"
                          >
                            <Heart className={`w-2.5 h-2.5 ${favorites.includes(wp.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB CONTENT: CATEGORIES */}
            {activeTab === "categories" && !activeWallpaper && (
              <div className="space-y-3.5">
                <span className="text-[11px] uppercase tracking-wider text-m3-text-muted font-mono font-medium block">Browse Categories</span>
                
                <div className="grid grid-cols-1 gap-2.5">
                  {CATEGORIES.map(cat => {
                    const count = uiWallpapers.filter(w => w.category === cat).length;
                    // Seed backgrounds based on category keywords
                    let bgImg = "https://picsum.photos/seed/abstract/600/300";
                    if (cat === "Apple") bgImg = "/src/assets/images/apple_minimalist_wallpaper_1780660934841.png";
                    if (cat === "AMOLED") bgImg = "/src/assets/images/amoled_neon_wallpaper_1780660951470.png";
                    if (cat === "Minimalist") bgImg = "/src/assets/images/pastel_fluid_wallpaper_1780660966945.png";
                    if (cat === "Cosmic Space") bgImg = "/src/assets/images/cosmic_galaxy_wallpaper_1780660981227.png";
                    if (cat === "Nature") bgImg = "https://picsum.photos/seed/nature_mountain/600/300";

                    return (
                      <div 
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setActiveTab("home");
                        }}
                        className="h-14 rounded-xl overflow-hidden relative cursor-pointer border border-m3-surface-variant flex items-center justify-between px-4 group shadow-md"
                      >
                        <img 
                          src={bgImg} 
                          alt={cat}
                          className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-[#1C1B1F]/65"></div>
                        <div className="relative z-10 flex flex-col text-left">
                          <span className="font-bold text-xs tracking-wide text-m3-text">{cat}</span>
                          <span className="text-[9px] text-m3-text-muted font-mono">Material Series</span>
                        </div>
                        <span className="relative z-10 text-[10px] font-mono bg-m3-surface text-m3-primary px-2.5 py-0.5 rounded-full border border-m3-surface-variant/40">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: SEARCH */}
            {activeTab === "search" && !activeWallpaper && (
              <div className="space-y-4">
                
                {/* Search Header and Input */}
                <div className="pt-2">
                  <span className="text-[11px] uppercase tracking-wider text-m3-text-muted font-mono font-medium block mb-2.5">Find Wallpapers</span>
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 text-m3-text-muted absolute left-3" />
                    <input 
                      type="text" 
                      placeholder="Search abstract, apple, stars..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-m3-surface text-m3-text placeholder-m3-text-muted/65 text-[11px] border border-m3-surface-variant rounded-xl py-2 px-8.5 focus:outline-none focus:border-m3-primary/50 transition-colors font-sans"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 p-1 bg-black/60 rounded-full text-m3-text-muted hover:text-m3-text"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Searched Results Display */}
                <div>
                  {searchQuery ? (
                    <>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-m3-primary block mb-2.5 animate-fade-in">
                        Search Results for "{searchQuery}"
                      </span>

                      {filteredWallpapers.length === 0 ? (
                        <div className="py-12 text-center text-m3-text-muted text-xs font-mono animate-fade-in">
                          No wallpapers match search
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3 animate-fade-in">
                          {filteredWallpapers.map((wp) => (
                            <div 
                              key={wp.id}
                              onClick={() => {
                                setActiveWallpaper(wp);
                                setDownloadState(wp.isOffline ? "downloaded" : "idle");
                                onSelectWallpaper(wp);
                              }}
                              className="h-[125px] rounded-xl overflow-hidden relative cursor-pointer border border-black/40 group shadow"
                            >
                              <img 
                                src={wp.imageUrl} 
                                alt={wp.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-2 text-left">
                                <span className="text-[8px] text-m3-primary font-mono">{wp.category}</span>
                                <span className="text-[9px] font-bold text-white truncate">{wp.title}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="py-16 text-center px-4 animate-fade-in">
                      <div className="w-12 h-12 bg-m3-surface-variant/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-m3-surface-variant/40">
                        <Search className="w-5 h-5 text-m3-primary/80" />
                      </div>
                      <span className="text-xs font-bold text-white block mb-1">Search Wallpaper Database</span>
                      <p className="text-[10px] text-m3-text-muted leading-relaxed max-w-[200px] mx-auto">
                        Type in the search box to find your offline assets or newly uploaded GitHub wallpapers.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB CONTENT: FAVORITES */}
            {activeTab === "favorites" && !activeWallpaper && (
              <div className="space-y-4">
                <span className="text-[11px] uppercase tracking-wider text-m3-text-muted font-mono font-medium block">Your Favorites</span>

                {favoriteWallpapers.length === 0 ? (
                  <div className="py-20 text-center text-m3-text-muted font-mono text-xs flex flex-col items-center justify-center gap-3">
                    <Heart className="w-8 h-8 text-m3-surface-variant stroke-[1.5]" />
                    <span>No favorites saved yet. Hit the heart on any wallpaper!</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {favoriteWallpapers.map((wp) => (
                      <div 
                        key={wp.id}
                        onClick={() => {
                          setActiveWallpaper(wp);
                          setDownloadState(wp.isOffline ? "downloaded" : "idle");
                          onSelectWallpaper(wp);
                        }}
                        className="h-[140px] rounded-xl overflow-hidden relative cursor-pointer border border-black/40 group shadow"
                      >
                        <img 
                          src={wp.imageUrl} 
                          alt={wp.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent flex flex-col justify-end p-2 text-left">
                          <span className="text-[9px] font-bold text-white truncate">{wp.title}</span>
                        </div>
                        <button 
                          onClick={(e) => toggleFavorite(wp.id, e)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/75 text-rose-500 z-20"
                        >
                          <Heart className="w-2.5 h-2.5 fill-rose-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* FULL SCREEN DYNAMIC PREVIEW OVERLAY */}
          {activeWallpaper && (
            <div className="absolute inset-0 z-[60] bg-black flex flex-col overflow-hidden">
              
              {/* Wallpaper Image Canvas */}
              <div className="flex-1 w-full relative overflow-hidden flex items-center justify-center">
                <div 
                  className="w-full h-full transition-transform duration-250 cursor-grab active:cursor-grabbing"
                  style={{ transform: `scale(${zoomScale})` }}
                  title="Pinch scale simulated"
                >
                  <img 
                    src={activeWallpaper.imageUrl} 
                    alt={activeWallpaper.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Back button */}
                <button 
                  onClick={() => {
                    setActiveWallpaper(null);
                    setZoomScale(1);
                  }}
                  className="absolute top-8 left-4 p-2 bg-m3-bg/70 backdrop-blur-md text-m3-text hover:text-white rounded-full border border-m3-surface-variant/40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Favorite action top-right */}
                <button 
                  onClick={() => toggleFavorite(activeWallpaper.id)}
                  className="absolute top-8 right-4 p-2 bg-m3-bg/70 backdrop-blur-md rounded-full text-m3-text border border-m3-surface-variant/40"
                >
                  <Heart className={`w-4 h-4 ${favorites.includes(activeWallpaper.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                </button>

                {/* Scale HUD info */}
                <div className="absolute top-8 left-1/2 -translate-x-1/2 py-1 px-2.5 bg-m3-bg/85 backdrop-blur-xs text-[8px] font-mono rounded-full text-m3-primary uppercase tracking-widest border border-m3-surface-variant/30">
                  Scale: {zoomScale.toFixed(1)}x
                </div>
              </div>

              {/* Wallpaper Control Deck (Bottom of phone frame) */}
              <div className="bg-m3-surface/95 border-t border-m3-surface-variant/40 backdrop-blur-md p-3 px-4 flex flex-col gap-2 relative z-50">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-white line-clamp-1">{activeWallpaper.title}</span>
                    <span className="text-[9px] text-m3-text-muted font-mono">By {activeWallpaper.author}</span>
                  </div>
                  
                  {/* Status Banner */}
                  <span className={`text-[8px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider ${
                    activeWallpaper.isOffline 
                      ? "bg-emerald-950/85 text-emerald-300 border border-emerald-900/30"
                      : "bg-m3-primary-container/80 text-m3-on-primary-container border border-m3-primary/30"
                  }`}>
                    {activeWallpaper.isOffline ? "Offline Asset" : "Online Link"}
                  </span>
                </div>

                {/* Simulated Zoom Slider */}
                <div className="flex items-center gap-2 py-1.5 opacity-80 border-t border-m3-surface-variant/40">
                  <ZoomIn className="w-3 h-3 text-m3-text-muted" />
                  <input 
                    type="range" 
                    min="1" 
                    max="3" 
                    step="0.1" 
                    value={zoomScale}
                    onChange={(e) => setZoomScale(parseFloat(e.target.value))}
                    className="flex-1 accent-m3-primary h-1 bg-[#1C1B1F] rounded-lg cursor-pointer"
                  />
                  <span className="text-[8px] font-mono text-m3-text-muted w-5">Zoom</span>
                </div>

                {/* Operations Actions Buttons */}
                <div className="grid grid-cols-2 gap-2 mt-1">
                  
                  {/* Download to cache button */}
                  <button 
                    onClick={() => triggerDownloadCache(activeWallpaper)}
                    className={`text-[9px] py-1.5 rounded-xl border flex items-center justify-center gap-1.5 transition-colors font-mono ${
                      downloadState === "downloaded"
                        ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/60"
                        : downloadState === "downloading"
                        ? "bg-m3-primary-container/40 text-m3-primary border-m3-primary/60"
                        : "bg-m3-surface hover:bg-m3-surface-variant/50 text-m3-text border-m3-surface-variant"
                    }`}
                  >
                    {downloadState === "downloaded" ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Cached 100%</span>
                      </>
                    ) : downloadState === "downloading" ? (
                      <>
                        <span className="w-2.5 h-2.5 rounded-full border-2 border-m3-primary border-t-transparent animate-spin"></span>
                        <span>{downloadProgress}%</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3 h-3" />
                        <span>Download Cache</span>
                      </>
                    )}
                  </button>

                  {/* Apply Wallpaper Trigger */}
                  <button 
                    onClick={() => {
                      if (downloadState !== "downloaded") {
                        showToast("Please cache wallpaper first");
                        return;
                      }
                      setShowApplyDialog(true);
                    }}
                    className={`text-[9px] py-1.5 rounded-xl font-medium flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
                      downloadState === "downloaded"
                        ? "bg-m3-primary hover:bg-m3-primary/90 text-m3-on-primary border-m3-primary shadow-sm"
                        : "bg-m3-surface-variant/30 text-m3-text-muted/40 border-m3-surface-variant/10 cursor-not-allowed"
                    }`}
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Apply Screen</span>
                  </button>

                </div>
              </div>

              {/* APPLY TARGET SELECTOR DIALOG OVERLAY */}
              <AnimatePresence>
                {showApplyDialog && (
                   <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-100 bg-black/75 backdrop-blur-xs flex items-end justify-center p-4"
                  >
                    <motion.div 
                      initial={{ y: 50 }}
                      animate={{ y: 0 }}
                      exit={{ y: 50 }}
                      className="w-full bg-m3-surface rounded-2xl border border-m3-surface-variant p-4 space-y-3.5 mb-2 shadow-2xl"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-m3-surface-variant/30">
                        <span className="text-xs font-bold text-white">Set Wallpaper</span>
                        <button onClick={() => setShowApplyDialog(false)} className="text-m3-text-muted hover:text-white">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5 text-left">
                        
                        <button 
                          onClick={() => setWallpaperAction("Home Screen")}
                          className="w-full py-2 px-3 text-[10px] text-m3-text hover:text-white bg-m3-bg/60 hover:bg-m3-surface-variant/75 rounded-lg flex items-center gap-2 border border-m3-surface-variant"
                        >
                          <WallpaperIcon className="w-3.5 h-3.5 text-m3-primary" />
                          <span>Apply to Home Screen</span>
                        </button>

                        <button 
                          onClick={() => setWallpaperAction("Lock Screen")}
                          className="w-full py-2 px-3 text-[10px] text-m3-text hover:text-white bg-m3-bg/60 hover:bg-m3-surface-variant/75 rounded-lg flex items-center gap-2 border border-m3-surface-variant"
                        >
                          <Lock className="w-3.5 h-3.5 text-m3-primary" />
                          <span>Apply to Lock Screen</span>
                        </button>

                        <button 
                          onClick={() => setWallpaperAction("Both Screen")}
                          className="w-full py-2 px-3 text-[10px] text-m3-text hover:text-white bg-m3-bg/60 hover:bg-m3-surface-variant/75 rounded-lg flex items-center gap-2 border border-m3-surface-variant"
                        >
                          <Monitor className="w-3.5 h-3.5 text-m3-primary" />
                          <span>Apply to Both Screens</span>
                        </button>

                      </div>

                      <button 
                        onClick={() => setShowApplyDialog(false)}
                        className="w-full bg-m3-bg hover:bg-m3-bg/80 text-m3-text-muted py-1.5 rounded-lg text-[9px] font-mono border border-m3-surface-variant/30"
                      >
                        Cancel
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          )}

          {/* VIRTUAL BOTTOM DISPLAY NAVIGATION BAR */}
          {!activeWallpaper && (
            <div className="h-11 border-t border-m3-surface-variant/60 bg-m3-surface/90 backdrop-blur-md flex items-center justify-around z-50">
              
              <button 
                onClick={() => { setActiveTab("home"); setSelectedCategory("All"); }}
                className={`flex flex-col items-center gap-0.5 w-12 py-1 transition-colors ${
                  activeTab === "home" ? "text-m3-primary" : "text-m3-text-muted hover:text-white"
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span className="text-[7.5px] font-medium tracking-wide">Home</span>
              </button>

              <button 
                onClick={() => setActiveTab("categories")}
                className={`flex flex-col items-center gap-0.5 w-12 py-1 transition-colors ${
                  activeTab === "categories" ? "text-m3-primary" : "text-m3-text-muted hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="text-[7.5px] font-medium tracking-wide">Categories</span>
              </button>

              <button 
                onClick={() => setActiveTab("search")}
                className={`flex flex-col items-center gap-0.5 w-12 py-1 transition-colors ${
                  activeTab === "search" ? "text-m3-primary" : "text-m3-text-muted hover:text-white"
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span className="text-[7.5px] font-medium tracking-wide">Search</span>
              </button>

              <button 
                onClick={() => setActiveTab("favorites")}
                className={`flex flex-col items-center gap-0.5 w-12 py-1 transition-colors ${
                  activeTab === "favorites" ? "text-m3-primary" : "text-m3-text-muted hover:text-white"
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span className="text-[7.5px] font-medium tracking-wide">Favorites</span>
              </button>

            </div>
          )}

        </div>

        {/* Home navigation bar layout notch */}
        <div className="absolute bottom-1 right-24 left-24 h-1 bg-m3-surface-variant rounded-full z-50 opacity-60"></div>

      </div>
    </div>
  );
}
