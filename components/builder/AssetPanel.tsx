"use client";

import { useState } from "react";
import { Download, Image, FileCode, Box, Sparkles, AlertCircle, Plus } from "lucide-react";
import { Icon } from "@iconify/react";
import { clsx } from "clsx";
import type { GeneratedAsset } from "@/types/builder";

interface Props {
  assets: GeneratedAsset[];
  geminiAvailable: boolean;
  onGenerateImage: (prompt: string) => void;
  onGenerateSVG: (prompt: string) => void;
  onGenerate3D: (prompt: string) => void;
  currentPrompt: string;
  isGenerating: boolean;
}

type Filter = "all" | "image" | "svg" | "3d-scene";

const FILTER_TABS: { id: Filter; label: string; icon: string }[] = [
  { id: "all",      label: "All",    icon: "lucide:layout-grid" },
  { id: "image",    label: "Images", icon: "lucide:image" },
  { id: "svg",      label: "SVG",    icon: "vscode-icons:file-type-svg" },
  { id: "3d-scene", label: "3D",     icon: "lucide:box" },
];

const ASSET_TOOLS = [
  {
    icon: "logos:google-gemini",
    label: "Generate AI Image",
    sublabel: "Gemini Imagen 3",
    color: "text-pink-300",
    gradient: "from-pink-600/20 to-rose-600/10",
    border: "border-pink-500/20 hover:border-pink-400/40",
    requiresGemini: true,
    prompt: "beautiful hero illustration",
  },
  {
    icon: "vscode-icons:file-type-svg",
    label: "Generate SVG Art",
    sublabel: "Claude Opus",
    color: "text-emerald-300",
    gradient: "from-emerald-600/20 to-green-600/10",
    border: "border-emerald-500/20 hover:border-emerald-400/40",
    requiresGemini: false,
    prompt: "abstract digital art",
  },
  {
    icon: "logos:threejs",
    label: "Generate 3D Scene",
    sublabel: "Three.js + Claude",
    color: "text-blue-300",
    gradient: "from-blue-600/20 to-cyan-600/10",
    border: "border-blue-500/20 hover:border-blue-400/40",
    requiresGemini: false,
    prompt: "floating geometric shapes",
  },
];

export default function AssetPanel({
  assets, geminiAvailable, onGenerateImage, onGenerateSVG,
  onGenerate3D, currentPrompt, isGenerating
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [customPrompt, setCustomPrompt] = useState("");

  const downloadAsset = (asset: GeneratedAsset) => {
    const a = document.createElement("a");
    if (asset.type === "image") {
      a.href = asset.content;
      a.download = asset.filename;
    } else {
      const blob = new Blob([asset.content], { type: "text/plain" });
      a.href = URL.createObjectURL(blob);
      a.download = asset.filename;
    }
    a.click();
    if (asset.type !== "image") URL.revokeObjectURL(a.href);
  };

  const handleAction = (tool: typeof ASSET_TOOLS[0]) => {
    const p = customPrompt.trim() || currentPrompt || tool.prompt;
    if (tool.requiresGemini) onGenerateImage(p);
    else if (tool.label.includes("SVG")) onGenerateSVG(p);
    else onGenerate3D(p);
  };

  const filteredAssets = filter === "all" ? assets : assets.filter(a => a.type === filter);
  const counts: Record<Filter, number> = {
    all: assets.length,
    image: assets.filter(a => a.type === "image").length,
    svg: assets.filter(a => a.type === "svg").length,
    "3d-scene": assets.filter(a => a.type === "3d-scene").length,
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c] overflow-hidden">
      {/* Tools panel */}
      <div className="p-4 border-b border-[#1a1a1a] bg-[#09090c] space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
            Generate Assets
          </p>
          <span className="text-[10px] text-gray-700">{assets.length} total</span>
        </div>

        {/* Custom prompt */}
        <div className="flex items-center gap-2 bg-[#111116] border border-[#1e1e28] rounded-lg px-3 py-2">
          <Icon icon="lucide:sparkles" width={11} className="text-indigo-400/60 shrink-0" />
          <input
            value={customPrompt}
            onChange={e => setCustomPrompt(e.target.value)}
            placeholder={currentPrompt ? `Using: "${currentPrompt.slice(0, 30)}..."` : "Custom prompt for asset..."}
            className="flex-1 bg-transparent text-[11px] text-gray-300 placeholder-gray-700 outline-none min-w-0"
          />
        </div>

        {/* Tool buttons */}
        <div className="grid grid-cols-1 gap-1.5">
          {ASSET_TOOLS.map((tool) => {
            const available = tool.requiresGemini ? geminiAvailable : true;
            return (
              <button key={tool.label}
                onClick={() => handleAction(tool)}
                disabled={!available || isGenerating}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all",
                  `bg-gradient-to-r ${tool.gradient} ${tool.border}`,
                  available && !isGenerating
                    ? "hover:scale-[1.01] cursor-pointer"
                    : "opacity-40 cursor-not-allowed"
                )}>
                <Icon icon={tool.icon} width={16} className={tool.color} />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-gray-200 text-xs font-semibold leading-tight">{tool.label}</p>
                  <p className="text-gray-600 text-[9px]">{tool.sublabel}</p>
                </div>
                {!available ? (
                  <span className="text-[9px] text-amber-500/70 flex items-center gap-1 border border-amber-500/20 rounded px-1.5 py-0.5 shrink-0">
                    <AlertCircle size={9} /> No key
                  </span>
                ) : (
                  <Plus size={12} className="text-gray-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter tabs */}
      {assets.length > 0 && (
        <div className="flex items-center gap-0.5 px-4 py-2 border-b border-[#1a1a1a] shrink-0">
          {FILTER_TABS.map(({ id, label, icon }) => (
            counts[id] > 0 || id === "all" ? (
              <button key={id} onClick={() => setFilter(id)}
                className={clsx(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all",
                  filter === id
                    ? "bg-[#1e1e28] text-white border border-[#2a2a3a]"
                    : "text-gray-600 hover:text-gray-300"
                )}>
                <Icon icon={icon} width={11} />
                {label}
                {counts[id] > 0 && (
                  <span className={clsx("text-[9px] rounded-full px-1 min-w-[14px] text-center",
                    filter === id ? "bg-indigo-500/20 text-indigo-400" : "bg-[#1a1a1a] text-gray-600")}>
                    {counts[id]}
                  </span>
                )}
              </button>
            ) : null
          ))}
        </div>
      )}

      {/* Asset grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredAssets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center">
              <Image size={26} className="text-gray-700" />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">
                {filter === "all" ? "No assets yet" : `No ${filter} assets`}
              </p>
              <p className="text-gray-700 text-xs mt-1">
                {filter === "all"
                  ? "Use the tools above or generate an app with images"
                  : "Use the generate buttons above to create assets"}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredAssets.map((asset) => (
              <div key={asset.id}
                className="bg-[#0f0f12] rounded-xl border border-[#1a1a1a] hover:border-[#252530] overflow-hidden group transition-all">
                {/* Preview */}
                <div className="relative aspect-video bg-[#111116] flex items-center justify-center overflow-hidden">
                  {asset.type === "image" && (
                    <img src={asset.content} alt={asset.prompt} className="w-full h-full object-cover" />
                  )}
                  {asset.type === "svg" && (
                    <div className="w-full h-full p-3 flex items-center justify-center"
                      dangerouslySetInnerHTML={{ __html: asset.content }} />
                  )}
                  {asset.type === "3d-scene" && (
                    <div className="flex flex-col items-center gap-2 text-gray-600">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                        <Box size={20} className="text-blue-400" />
                      </div>
                      <span className="text-xs text-gray-600">3D Scene</span>
                    </div>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <button onClick={() => downloadAsset(asset)}
                      className="flex items-center gap-1.5 bg-gray-900/90 border border-gray-700/60 text-gray-200 px-2.5 py-1.5 rounded-lg text-xs font-medium shadow-lg hover:bg-gray-800 transition-all">
                      <Download size={11} />
                      Download
                    </button>
                  </div>
                  {/* Type badge */}
                  <div className="absolute top-1.5 left-1.5 text-[8px] uppercase font-bold tracking-widest bg-black/60 text-gray-400 px-1.5 py-0.5 rounded">
                    {asset.type === "3d-scene" ? "3D" : asset.type}
                  </div>
                </div>
                {/* Meta */}
                <div className="p-2.5">
                  <p className="text-xs text-gray-400 truncate leading-tight">{asset.prompt}</p>
                  <p className="text-[9px] text-gray-700 mt-1 truncate">{asset.filename}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
