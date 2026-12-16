import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft, Server, X, Play, Volume2, Maximize, Settings, Shield, Zap, Info, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VideoServer {
  name: string;
  url: string;
  downloadUrl?: string;
  type: "embed" | "direct";
  subtitles?: { language: string; url: string }[];
}

interface VideoPlayerProps {
  initialUrl: string;
  title: string;
  backUrl: string;
  servers?: VideoServer[];
}

export const VideoPlayer = ({
  initialUrl,
  title,
  backUrl,
  servers = [],
}: VideoPlayerProps) => {
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const [playerType, setPlayerType] = useState<"embed" | "direct">("embed");
  const [showServers, setShowServers] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const resetIdleTimer = useCallback(() => {
    setUiVisible(true);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (!showServers) {
      idleTimerRef.current = setTimeout(() => {
        setUiVisible(false);
      }, 3000);
    }
  }, [showServers]);

  useEffect(() => {
    window.addEventListener("mousemove", resetIdleTimer);
    window.addEventListener("touchstart", resetIdleTimer);
    resetIdleTimer();
    return () => {
      window.removeEventListener("mousemove", resetIdleTimer);
      window.removeEventListener("touchstart", resetIdleTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  useEffect(() => {
    const server = servers.find((s) => s.url === currentUrl);
    if (server) {
      setPlayerType(server.type);
    } else {
      setPlayerType(currentUrl.match(/\.(m3u8|mp4|webm)$/) ? "direct" : "embed");
    }
  }, [currentUrl, servers]);

  const handleServerSelect = (server: VideoServer) => {
    setCurrentUrl(server.url);
    setPlayerType(server.type);
    setShowServers(false);
    setIsLoading(true);
    setIsInitialized(false);
  };

  const initializeStream = () => {
    setIsInitialized(true);
    if (playerType === "direct" && videoRef.current) {
      videoRef.current.play().catch(console.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-white font-outfit overflow-hidden select-none">
      {/* Ambient Glow Background */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(circle,rgba(var(--primary),0.15)_0%,transparent_70%)] animate-pulse" />
      </div>

      {/* Header UI - Minimized for Mobile */}
      <div
        className={cn(
          "absolute top-0 left-0 right-0 z-40 flex items-center justify-between p-4 md:p-6 bg-gradient-to-b from-black/90 via-black/40 to-transparent transition-all duration-500",
          (!uiVisible && isInitialized && !showServers) ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
        )}
      >
        <div className="flex items-center gap-3 md:gap-5 min-w-0">
          <Link to={backUrl}>
            <Button variant="ghost" size="icon" className="hover:bg-white/10 text-white rounded-full h-10 w-10 md:h-12 md:w-12 transition-transform active:scale-90 flex-shrink-0">
              <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
            </Button>
          </Link>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm md:text-xl font-extrabold tracking-tight truncate text-shadow-lg lg:text-2xl">
              {title}
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-[8px] md:text-[10px] bg-primary/20 text-primary px-1.5 md:px-2 py-0.5 rounded-md font-bold uppercase tracking-widest border border-primary/20 flex-shrink-0">
                {playerType === "direct" ? "HQ" : "SD"}
              </span>
              <span className="text-[10px] md:text-xs text-white/40 flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse flex-shrink-0" />
                <span className="truncate">{servers.find(s => s.url === currentUrl)?.name || "Live"}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
          {servers.find(s => s.url === currentUrl)?.downloadUrl && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => window.open(servers.find(s => s.url === currentUrl)?.downloadUrl, "_blank")}
              className="bg-primary/10 border-primary/20 hover:bg-primary/20 text-primary h-10 w-10 md:h-12 md:w-auto md:px-6 rounded-full transition-all active:scale-90 shadow-lg"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline ml-2 text-xs font-black uppercase tracking-widest">Download</span>
            </Button>
          )}

          {servers.length > 0 && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowServers(!showServers)}
              className="bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-2xl h-10 w-10 md:h-12 md:w-auto md:px-6 rounded-full transition-all active:scale-90 group"
            >
              <Zap className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
              <span className="hidden md:inline ml-2 text-xs font-black uppercase tracking-widest text-white">Servers</span>
            </Button>
          )}
        </div>
      </div>

      {/* Player Area with Optimized Glow Mask */}
      <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden group">
        <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.8)] z-10 pointer-events-none" />

        {isLoading && isInitialized && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/95 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-6 animate-fade-in scale-90 md:scale-100">
              <div className="relative w-16 h-16 md:w-20 md:h-20">
                <div className="absolute inset-0 border-[2px] border-primary/10 rounded-full" />
                <div className="absolute inset-0 border-[2px] border-primary border-t-transparent rounded-full animate-spin" />
                <Shield className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 md:w-8 md:h-8 text-primary/40" />
              </div>
              <p className="text-[10px] md:text-sm font-black text-white tracking-[0.3em] uppercase italic opacity-80">
                Optimizing Stream
              </p>
            </div>
          </div>
        )}

        {/* Ad Shield - Mobile Optimized Entrance */}
        {!isInitialized && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black">
            <div className="relative flex flex-col items-center gap-8 md:gap-12 animate-scale-in max-w-sm px-6">
              <div className="relative scale-75 md:scale-100">
                <div className="absolute inset-0 -m-8 border border-primary/20 rounded-full animate-[spin_10s_linear_infinite]" />
                <button
                  onClick={initializeStream}
                  className="relative w-24 h-24 md:w-32 md:h-32 rounded-full bg-primary flex items-center justify-center shadow-[0_0_60px_rgba(var(--primary),0.3)] active:scale-95 transition-all duration-300 group"
                >
                  <Play className="w-10 h-10 md:w-14 md:h-14 text-black fill-current ml-1" />
                </button>
              </div>

              <div className="text-center space-y-4">
                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic leading-none">
                  Play <span className="text-primary">Now</span>
                </h2>
                <div className="flex items-center justify-center gap-2">
                  <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
                    <Shield className="w-3 h-3 text-green-500" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/60">Secure</span>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
                    <Zap className="w-3 h-3 text-primary" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-primary">Swift</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className={cn(
          "w-full h-full transition-all duration-700",
          !isInitialized ? "scale-105 blur-md" : "scale-100 blur-0"
        )}>
          {playerType === "embed" ? (
            <iframe
              src={isInitialized ? currentUrl : ""}
              className="w-full h-full border-0 select-none"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              onLoad={() => setIsLoading(false)}
              sandbox="allow-forms allow-scripts allow-same-origin"
            />
          ) : (
            <div className="w-full h-full">
              <video
                ref={videoRef}
                src={isInitialized ? currentUrl : ""}
                className="w-full h-full"
                controls
                autoPlay
                onLoadStart={() => setIsLoading(true)}
                onLoadedData={() => setIsLoading(false)}
                onError={() => setIsLoading(false)}
              >
                {(servers.find((server) => server.url === currentUrl)?.subtitles || []).map((subtitle, index) => (
                  <track
                    key={`${subtitle.url}-${index}`}
                    kind="subtitles"
                    src={subtitle.url}
                    srcLang={subtitle.language.toLowerCase().slice(0, 2) || "en"}
                    label={subtitle.language}
                    default={index === 0}
                  />
                ))}
              </video>
            </div>
          )}
        </div>
      </div>

      {/* Server Drawer - Mobile Refined */}
      <div
        className={cn(
          "absolute inset-0 z-50 transition-all duration-500 pointer-events-none",
          showServers ? "bg-black/80 backdrop-blur-sm opacity-100 pointer-events-auto" : "bg-transparent opacity-0"
        )}
      >
        <div
          className={cn(
            "absolute bottom-0 md:top-0 md:right-0 h-[70vh] md:h-full w-full md:max-w-md bg-[#0a0a0a] border-t md:border-t-0 md:border-l border-white/10 shadow-[0_-10px_50px_rgba(0,0,0,1)] transition-transform duration-500 ease-out flex flex-col rounded-t-[2.5rem] md:rounded-none",
            showServers ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-x-full"
          )}
        >
          {/* Drawer Handle for Mobile */}
          <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mt-4 md:hidden" />

          <div className="p-6 md:p-8 border-b border-white/5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-black uppercase italic tracking-tight">Servers</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowServers(false)}
                className="hover:bg-white/10 rounded-full h-10 w-10"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 space-y-3">
            {servers.map((server, index) => (
              <button
                key={index}
                onClick={() => handleServerSelect(server)}
                className={cn(
                  "group relative w-full p-4 rounded-2xl text-left transition-all duration-300 border",
                  currentUrl === server.url
                    ? "bg-primary border-primary shadow-[0_0_30px_rgba(var(--primary),0.2)]"
                    : "bg-[#111] border-white/5 active:bg-[#161616]"
                )}
              >
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center transition-colors flex-shrink-0",
                      currentUrl === server.url ? "bg-black text-primary" : "bg-white/5 text-white/40"
                    )}>
                      {server.type === "direct" ? <Zap className="w-5 h-5" /> : <Server className="w-5 h-5" />}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className={cn(
                        "font-black text-base truncate",
                        currentUrl === server.url ? "text-black" : "text-white"
                      )}>{server.name}</span>
                      <span className={cn(
                        "text-[8px] uppercase tracking-widest font-bold",
                        currentUrl === server.url ? "text-black/60" : "text-white/30"
                      )}>
                        {server.type} protocol
                      </span>
                    </div>
                  </div>
                  <div className={cn(
                    "w-2 h-2 rounded-full flex-shrink-0",
                    currentUrl === server.url ? "bg-black animate-pulse shadow-[0_0_10px_white]" : "bg-white/5"
                  )} />
                </div>
              </button>
            ))}
          </div>

          <div className="p-6 bg-black/40 border-t border-white/5 text-center">
            <p className="text-[8px] font-bold uppercase tracking-[0.4em] text-white/20 italic">
              Mobile Optimized Engine
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};


