"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, Monitor, Tablet, Smartphone, Maximize2, Minimize2 } from "lucide-react";
import { Icon } from "@iconify/react";
import { clsx } from "clsx";


interface Props {
  htmlContent: string;
  isLoading?: boolean;
  loadingMessage?: string;
  buildMode?: "website" | "fullstack" | "custom";
}

type Viewport = "desktop" | "tablet" | "mobile";

const VIEWPORTS: Record<Viewport, { width: string; label: string; icon: typeof Monitor }> = {
  desktop: { width: "100%",  label: "Desktop", icon: Monitor    },
  tablet:  { width: "768px", label: "Tablet",  icon: Tablet     },
  mobile:  { width: "390px", label: "Mobile",  icon: Smartphone },
};

const LOADING_TIPS = [
  "Claude is writing your components...",
  "Crafting the UI layout...",
  "Setting up your routes...",
  "Adding styling and themes...",
  "Wiring up state management...",
  "Almost ready...",
];

export default function LivePreview({ htmlContent, isLoading, loadingMessage, buildMode }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !htmlContent) return;
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc) return;
    doc.open();
    doc.write(`<!DOCTYPE html><html lang="en"><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<script src="https://cdn.tailwindcss.com"></script>
<script async src="https://unpkg.com/three@0.165.0/build/three.min.js"></script>
<style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,sans-serif}</style>
</head><body>${htmlContent}</body></html>`);
    doc.close();
  }, [htmlContent, refreshKey]);

  // Cycle loading tips
  useEffect(() => {
    if (!isLoading) return;
    const t = setInterval(() => setTipIndex(i => (i + 1) % LOADING_TIPS.length), 2500);
    return () => clearInterval(t);
  }, [isLoading]);

  return (
    <div className={clsx(
      "flex flex-col bg-[#0a0a0c]",
      isFullscreen ? "fixed inset-0 z-50" : "h-full"
    )}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1a1a1a] bg-[#09090c] shrink-0">
        {/* Fake browser chrome */}
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 bg-[#111116] border border-[#1e1e28] rounded-md px-2.5 py-1 ml-2">
            <Icon icon="lucide:lock" width={10} className="text-gray-600" />
            <span className="text-[11px] text-gray-600 font-mono">localhost:3000</span>
          </div>
        </div>

        {/* Viewport switcher */}
        <div className="flex items-center gap-1 bg-[#111116] border border-[#1e1e28] rounded-lg p-0.5">
          {(Object.entries(VIEWPORTS) as [Viewport, { width: string; label: string; icon: typeof Monitor }][]).map(([v, { icon: VIcon, label }]) => (
            <button key={v} onClick={() => setViewport(v)}
              title={label}
              className={clsx(
                "p-1.5 rounded-md transition-all",
                viewport === v
                  ? "bg-indigo-600/80 text-white shadow-sm shadow-indigo-500/20"
                  : "text-gray-600 hover:text-gray-300 hover:bg-white/[0.04]"
              )}>
              <VIcon size={13} />
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button onClick={() => setRefreshKey(k => k + 1)}
            className="p-1.5 rounded-md text-gray-600 hover:text-gray-300 hover:bg-white/[0.04] transition-all"
            title="Refresh preview">
            <RefreshCw size={13} />
          </button>
          {htmlContent && (
            <button onClick={() => setIsFullscreen(f => !f)}
              className="p-1.5 rounded-md text-gray-600 hover:text-gray-300 hover:bg-white/[0.04] transition-all"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}>
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          )}
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 flex items-start justify-center bg-[#07070a] overflow-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-6">
            {/* Animated forge icon */}
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 animate-pulse" />
              <div className="absolute inset-0 rounded-2xl flex items-center justify-center">
                <Icon icon="simple-icons:anthropic" width={32} className="text-indigo-400" />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#07070a] border border-indigo-500/30 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              </div>
            </div>
            <div>
              <p className="text-white font-semibold text-lg mb-1">
                {loadingMessage ?? "Forging your app..."}
              </p>
              <p className="text-gray-500 text-sm transition-all duration-500">
                {LOADING_TIPS[tipIndex]}
              </p>
            </div>
            {/* Progress dots */}
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-500/30"
                  style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        ) : !htmlContent ? (
          <div className="flex flex-col items-center justify-center h-full gap-5 text-center max-w-sm px-6">
            <div className="w-20 h-20 rounded-2xl bg-indigo-500/8 border border-indigo-500/15 flex items-center justify-center">
              <Monitor size={34} className="text-indigo-500/40" />
            </div>
            <div>
              <p className="text-white font-semibold text-lg mb-2">
                {buildMode === "custom" ? "Preview shows frontend only" : "No preview yet"}
              </p>
              <p className="text-gray-600 text-sm leading-relaxed">
                {buildMode === "custom"
                  ? "Custom stacks generate frontend + backend code. Preview shows the frontend HTML. Check the Code tab for all files."
                  : <>Select a framework, choose an architecture, describe your app, and hit{" "}<span className="text-indigo-400 font-medium">Forge</span>.</>
                }
              </p>
            </div>
            {buildMode !== "custom" && (
              <div className="flex flex-col gap-2 w-full max-w-xs text-left">
                {[
                  { n: "1", text: "Pick a framework from the sidebar" },
                  { n: "2", text: "Choose an architecture pattern" },
                  { n: "3", text: "Describe your app in the prompt" },
                ].map(({ n, text }) => (
                  <div key={n} className="flex items-center gap-3 text-xs text-gray-600">
                    <span className="w-5 h-5 rounded-full bg-[#111116] border border-[#1e1e28] flex items-center justify-center text-[9px] font-bold text-gray-500 shrink-0">{n}</span>
                    {text}
                  </div>
                ))}
              </div>
            )}
            {buildMode === "custom" && (
              <div className="flex items-center gap-2 text-[11px] text-violet-400/70 bg-violet-500/8 border border-violet-500/15 rounded-xl px-3 py-2">
                <Icon icon="lucide:git-fork" width={12} />
                Frontend + Backend code in the Code tab
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-start justify-center p-4 w-full h-full overflow-auto">
            <div
              className="bg-white rounded-xl overflow-hidden shadow-2xl shadow-black/60 transition-all duration-300 ring-1 ring-white/10"
              style={{ width: VIEWPORTS[viewport].width, minHeight: 500, maxHeight: "100%" }}
            >
              <iframe
                ref={iframeRef}
                className="w-full border-0 block"
                style={{ height: isFullscreen ? "calc(100vh - 52px)" : 640 }}
                sandbox="allow-scripts allow-same-origin allow-forms"
                title="Live Preview"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer bar when content exists */}
      {htmlContent && !isLoading && (
        <div className="flex items-center gap-2 px-4 h-6 border-t border-[#1a1a1a] bg-[#060608] shrink-0 text-[10px] text-gray-700">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Preview ready</span>
          <span className="text-gray-800">·</span>
          <span className="capitalize">{VIEWPORTS[viewport].label}</span>
          {viewport !== "desktop" && (
            <span className="text-gray-800">· {VIEWPORTS[viewport].width}</span>
          )}
        </div>
      )}
    </div>
  );
}
