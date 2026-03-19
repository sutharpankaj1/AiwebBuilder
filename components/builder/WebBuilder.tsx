"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { clsx } from "clsx";
import JSZip from "jszip";

import FrameworkSelector from "./FrameworkSelector";
import LivePreview from "./LivePreview";
import CodePanel from "./CodePanel";
import AssetPanel from "./AssetPanel";
import ApiKeyModal from "@/components/ui/ApiKeyModal";
import ErrorToast from "@/components/ui/ErrorToast";
import { parseFilesFromOutput, extractImagePlaceholders } from "@/lib/parse-utils";
import { useApiKeys } from "@/hooks/useApiKeys";
import type { Framework, ArchitecturePattern, GeneratedFile, GeneratedAsset, BuildMode } from "@/types/builder";

type Panel = "preview" | "code" | "assets";
type Status = "idle" | "generating" | "images" | "svg" | "3d" | "done";
interface ServiceStatus { claude: boolean; gemini: boolean; claudeSource?: "user" | "env" | null; geminiSource?: "user" | "env" | null; }
interface ApiError { message: string; hint?: string; docs?: string; }

// ─── Key source badge ──────────────────────────────────────────────────────────

function KeyBadge({ label, available, source, icon }: { label: string; available: boolean; source?: "user" | "env" | null; icon: string }) {
  if (!available) {
    return (
      <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a]">
        <Icon icon={icon} width={12} className="text-gray-600" />
        <span className="text-[10px] text-gray-600">{label}</span>
        <span className="text-[9px] text-red-500/70 border border-red-500/20 rounded px-1">No key</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a]">
      <Icon icon={icon} width={12} className={source === "user" ? "text-violet-400" : "text-emerald-400"} />
      <span className="text-[10px] text-gray-300">{label}</span>
      <span className={clsx(
        "text-[9px] rounded px-1 border",
        source === "user"
          ? "text-violet-400 border-violet-500/30 bg-violet-500/10"
          : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
      )}>
        {source === "user" ? "yours" : "server"}
      </span>
    </div>
  );
}

// ─── Prompt placeholder logic ──────────────────────────────────────────────────

function getPlaceholder(
  buildMode: BuildMode,
  framework: Framework | null,
  backendFramework: Framework | null,
  architecture: ArchitecturePattern | null,
  claudeAvailable: boolean
): string {
  if (!claudeAvailable) return "← Add your Anthropic API key to start forging (key icon →)";

  if (buildMode === "custom") {
    if (!framework && !backendFramework) return "← Pick a frontend & backend framework first";
    if (!framework) return "← Pick a frontend framework (e.g. React, Vue)";
    if (!backendFramework) return "← Pick a backend framework (e.g. NestJS, FastAPI)";
    if (!architecture) return "← Choose an architecture pattern";
    return `Describe your app — e.g. "Inventory system with ${framework.name} frontend + ${backendFramework.name} REST API, auth, CRUD"`;
  }

  if (!framework) return "← Select a framework from the sidebar first";
  if (!architecture) return "← Choose an architecture pattern";

  if (buildMode === "website") {
    return `Describe your site — e.g. "Portfolio with hero, projects section, contact form, dark theme"`;
  }
  return `Describe your app — e.g. "SaaS dashboard with analytics charts, user management, dark sidebar"`;
}

// ─── Readiness check ──────────────────────────────────────────────────────────

function isReadyToGenerate(
  buildMode: BuildMode,
  prompt: string,
  framework: Framework | null,
  backendFramework: Framework | null,
  architecture: ArchitecturePattern | null,
  claudeAvailable: boolean
): boolean {
  if (!prompt.trim() || !framework || !architecture || !claudeAvailable) return false;
  if (buildMode === "custom" && !backendFramework) return false;
  return true;
}

// ─── Stack pill (header) ──────────────────────────────────────────────────────

function StackPill({ buildMode, framework, backendFramework }: {
  buildMode: BuildMode;
  framework: Framework | null;
  backendFramework: Framework | null;
}) {
  if (!framework) return null;

  if (buildMode === "custom" && backendFramework) {
    return (
      <div className="hidden sm:flex items-center gap-1.5 bg-[#151520] border border-violet-500/20 rounded-full px-2.5 py-1 text-xs">
        <Icon icon={framework.icon} width={12} />
        <span className="text-violet-300/80">{framework.name}</span>
        <span className="text-gray-700">+</span>
        <Icon icon={backendFramework.icon} width={12} />
        <span className="text-violet-300/80">{backendFramework.name}</span>
      </div>
    );
  }

  const color = buildMode === "website" ? "border-sky-500/20 text-sky-300/80" : "border-indigo-500/20 text-indigo-300/80";
  return (
    <div className={clsx("hidden sm:flex items-center gap-1.5 bg-[#151520] border rounded-full px-2.5 py-1 text-xs", color)}>
      <Icon icon={framework.icon} width={12} />
      <span>{framework.name}</span>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function WebBuilder() {
  const { keys, saveKeys, clearKeys, loaded: keysLoaded, apiHeaders } = useApiKeys();
  const [services, setServices] = useState<ServiceStatus>({ claude: false, gemini: false });
  const [servicesLoaded, setServicesLoaded] = useState(false);

  // ── Selection state ──
  const [buildMode, setBuildMode] = useState<BuildMode>("fullstack");
  const [framework, setFramework] = useState<Framework | null>(null);
  const [backendFramework, setBackendFramework] = useState<Framework | null>(null);
  const [architecture, setArchitecture] = useState<ArchitecturePattern | null>(null);

  // ── Builder state ──
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [panel, setPanel] = useState<Panel>("preview");
  const [files, setFiles] = useState<GeneratedFile[]>([]);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [previewHtml, setPreviewHtml] = useState("");
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const [projectName, setProjectName] = useState("Untitled Project");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // When build mode changes, clear framework selections that no longer make sense
  const handleBuildModeChange = useCallback((mode: BuildMode) => {
    setBuildMode(mode);
    setFramework(null);
    setBackendFramework(null);
    // architecture is reset inside FrameworkSelector via useEffect
  }, []);

  // Health check
  const refreshHealth = useCallback(() => {
    if (!keysLoaded) return;
    const extraHeaders: Record<string, string> = {};
    if (keys.anthropic) extraHeaders["x-anthropic-key"] = keys.anthropic;
    if (keys.gemini) extraHeaders["x-gemini-key"] = keys.gemini;
    fetch("/api/health", { headers: extraHeaders })
      .then(r => r.json())
      .then((d: ServiceStatus) => { setServices(d); setServicesLoaded(true); })
      .catch(() => setServicesLoaded(true));
  }, [keysLoaded, keys]);

  useEffect(() => { refreshHealth(); }, [refreshHealth]);

  const handleSaveKeys = useCallback((next: typeof keys) => {
    saveKeys(next);
  }, [saveKeys]);

  const showError = useCallback((err: unknown) => {
    if (typeof err === "object" && err !== null && "error" in err) {
      const e = err as { error: string; hint?: string; docs?: string };
      setApiError({ message: e.error, hint: e.hint, docs: e.docs });
    } else {
      setApiError({ message: err instanceof Error ? err.message : "An unexpected error occurred" });
    }
  }, []);

  // ── Generate ──────────────────────────────────────────────────────────────────

  const generate = useCallback(async () => {
    if (!isReadyToGenerate(buildMode, prompt, framework, backendFramework, architecture, services.claude)) return;
    if (!services.claude) {
      setSettingsOpen(true);
      setApiError({ message: "Claude API key required", hint: "Enter your Anthropic key in Settings", docs: "https://console.anthropic.com/settings/keys" });
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setStatus("generating"); setFiles([]); setAssets([]); setPreviewHtml(""); setApiError(null); setPanel("preview");

    const headers = { "Content-Type": "application/json", ...apiHeaders() };

    try {
      const body: Record<string, unknown> = { prompt, framework, architecture, buildMode };
      if (buildMode === "custom" && backendFramework) body.backendFramework = backendFramework;

      const res = await fetch("/api/generate", {
        method: "POST", headers,
        body: JSON.stringify(body),
        signal: abortRef.current.signal,
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw d; }
      if (!res.body) throw new Error("No response stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
      }

      const generatedFiles = parseFilesFromOutput(accumulated);
      setFiles(generatedFiles);

      // For custom stacks, prefer frontend/index.html; otherwise the usual search
      const htmlFile =
        generatedFiles.find(f => f.path === "frontend/index.html") ??
        generatedFiles.find(f => f.path === "index.html") ??
        generatedFiles.find(f => f.path.endsWith("index.html")) ??
        generatedFiles.find(f => f.language === "html");

      if (htmlFile) {
        const placeholders = extractImagePlaceholders(htmlFile.content);
        if (placeholders.length > 0 && services.gemini) {
          setStatus("images");
          try {
            const imgRes = await fetch("/api/generate-image", {
              method: "POST", headers,
              body: JSON.stringify({ placeholders }),
            });
            if (imgRes.ok) {
              const { images } = await imgRes.json() as { images: Record<string, { dataUrl: string }> };
              let html = htmlFile.content;
              const newAssets: GeneratedAsset[] = [];
              for (const [key, img] of Object.entries(images)) {
                html = html.replace(new RegExp(`\\[IMAGE_PLACEHOLDER:${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]`, "g"), img.dataUrl);
                newAssets.push({ id: crypto.randomUUID(), type: "image", prompt: key, content: img.dataUrl, filename: `image-${newAssets.length + 1}.png` });
              }
              setAssets(newAssets); setPreviewHtml(html);
            } else { setPreviewHtml(htmlFile.content); }
          } catch { setPreviewHtml(htmlFile.content); }
        } else { setPreviewHtml(htmlFile.content); }
      }

      // Auto-switch to code tab for custom stack (no single preview)
      if (buildMode === "custom" && !htmlFile) setPanel("code");
      setStatus("done");
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") { showError(err); setStatus("idle"); }
    }
  }, [prompt, framework, backendFramework, architecture, buildMode, services, apiHeaders, showError]);

  // ── Asset generation ──────────────────────────────────────────────────────────

  const generateSVGAsset = useCallback(async (p: string) => {
    if (!services.claude) { setSettingsOpen(true); return; }
    setStatus("svg");
    try {
      const res = await fetch("/api/generate-svg", { method: "POST", headers: { "Content-Type": "application/json", ...apiHeaders() }, body: JSON.stringify({ prompt: `SVG illustration for: ${p}`, type: "svg" }) });
      if (!res.ok) throw await res.json();
      const { content } = await res.json();
      setAssets(prev => [...prev, { id: crypto.randomUUID(), type: "svg", prompt: p, content, filename: `illustration-${Date.now()}.svg` }]);
      setPanel("assets");
    } catch (err) { showError(err); } finally { setStatus(s => s === "svg" ? "idle" : s); }
  }, [services.claude, apiHeaders, showError]);

  const generateImage = useCallback(async (p: string) => {
    if (!services.gemini) { setSettingsOpen(true); return; }
    setStatus("images");
    try {
      const res = await fetch("/api/generate-image", { method: "POST", headers: { "Content-Type": "application/json", ...apiHeaders() }, body: JSON.stringify({ prompt: p, style: "illustration" }) });
      if (!res.ok) throw await res.json();
      const { dataUrl } = await res.json();
      setAssets(prev => [...prev, { id: crypto.randomUUID(), type: "image", prompt: p, content: dataUrl, filename: `image-${Date.now()}.png` }]);
      setPanel("assets");
    } catch (err) { showError(err); } finally { setStatus(s => s === "images" ? "idle" : s); }
  }, [services.gemini, apiHeaders, showError]);

  const generate3D = useCallback(async (p: string) => {
    if (!services.claude) { setSettingsOpen(true); return; }
    setStatus("3d");
    try {
      const res = await fetch("/api/generate-svg", { method: "POST", headers: { "Content-Type": "application/json", ...apiHeaders() }, body: JSON.stringify({ prompt: p, type: "3d" }) });
      if (!res.ok) throw await res.json();
      const { content } = await res.json();
      setAssets(prev => [...prev, { id: crypto.randomUUID(), type: "3d-scene", prompt: p, content, filename: `scene-${Date.now()}.html` }]);
      setPreviewHtml(content); setPanel("preview");
    } catch (err) { showError(err); } finally { setStatus(s => s === "3d" ? "idle" : s); }
  }, [services.claude, apiHeaders, showError]);

  // ── Export ────────────────────────────────────────────────────────────────────

  const exportZip = useCallback(async () => {
    const zip = new JSZip();
    for (const f of files) zip.file(f.path, f.content);
    for (const a of assets) {
      if (a.type === "svg") zip.file(`assets/${a.filename}`, a.content);
      else if (a.type === "image") { const b = a.content.split(",")[1]; if (b) zip.file(`assets/${a.filename}`, b, { base64: true }); }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const el = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${projectName.toLowerCase().replace(/\s+/g, "-")}.zip` });
    el.click(); URL.revokeObjectURL(el.href);
  }, [files, assets, projectName]);

  // ── Derived ───────────────────────────────────────────────────────────────────

  const isGenerating = ["generating", "images", "svg", "3d"].includes(status);
  const canGenerate = isReadyToGenerate(buildMode, prompt, framework, backendFramework, architecture, services.claude);

  const STATUS_MSG: Partial<Record<Status, string>> = {
    generating: "Claude is forging your code...",
    images: "Gemini is generating images...",
    svg: "Claude is drawing SVG...",
    "3d": "Claude is building 3D scene...",
  };
  const STATUS_ICON: Partial<Record<Status, string>> = {
    generating: "simple-icons:anthropic",
    images: "logos:google-gemini",
    svg: "vscode-icons:file-type-svg",
    "3d": "logos:threejs",
  };

  const PANELS: { id: Panel; label: string; icon: string; count?: number }[] = [
    { id: "preview", label: "Preview", icon: "lucide:monitor" },
    { id: "code",    label: "Code",    icon: "lucide:code-2", count: files.length },
    { id: "assets",  label: "Assets",  icon: "lucide:image",  count: assets.length },
  ];

  const hasUserKeys = !!(keys.anthropic || keys.gemini);

  const BUILD_MODE_LABEL: Record<BuildMode, string> = {
    website:  "Website",
    fullstack: "Full-Stack",
    custom:   "Custom Stack",
  };
  const BUILD_MODE_COLOR: Record<BuildMode, string> = {
    website:   "text-sky-400",
    fullstack: "text-indigo-400",
    custom:    "text-violet-400",
  };

  return (
    <div className="flex flex-col h-screen bg-[#09090c] text-white overflow-hidden font-sans">

      {/* ── No-key banner ── */}
      {servicesLoaded && !services.claude && !services.gemini && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-gradient-to-r from-amber-500/8 to-orange-500/5 border-b border-amber-500/15 shrink-0">
          <div className="flex items-center gap-2 text-amber-300/80 text-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
            No API keys configured — add your Anthropic key to start forging apps
          </div>
          <button onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-200 border border-amber-500/25 hover:border-amber-400/40 rounded-lg px-2.5 py-1 transition-all bg-amber-500/5">
            <Icon icon="mdi:key-variant" width={11} />
            Add Keys
          </button>
        </div>
      )}

      {/* ── Top bar ── */}
      <header className="flex items-center gap-2 px-3 h-12 border-b border-[#1a1a1a] bg-[#0a0a0c] shrink-0">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 mr-1 group">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow shadow-indigo-500/30">
            <Icon icon="lucide:sparkles" width={12} className="text-white" />
          </div>
          <span className="hidden sm:block text-xs font-bold text-gray-400 group-hover:text-gray-200 transition-colors tracking-tight">StackForge</span>
        </Link>

        <div className="w-px h-4 bg-[#1e1e1e]" />

        {/* Breadcrumb + project name */}
        <div className="flex items-center gap-1.5">
          <Link href="/" className="text-gray-600 hover:text-gray-400 transition-colors text-xs">Projects</Link>
          <Icon icon="lucide:chevron-right" width={11} className="text-gray-700" />
          <input
            value={projectName}
            onChange={e => setProjectName(e.target.value)}
            className="bg-transparent text-gray-300 font-medium text-xs outline-none border-b border-transparent focus:border-indigo-500/50 transition-colors w-36 truncate placeholder-gray-700"
            placeholder="Untitled Project"
          />
        </div>

        {/* Stack pill */}
        <StackPill buildMode={buildMode} framework={framework} backendFramework={backendFramework} />

        <div className="flex-1" />

        {/* Key badges */}
        {servicesLoaded && (
          <div className="hidden sm:flex items-center gap-1.5">
            <KeyBadge label="Claude" available={services.claude} source={services.claudeSource} icon="simple-icons:anthropic" />
            <KeyBadge label="Gemini" available={services.gemini} source={services.geminiSource} icon="logos:google-gemini" />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1.5 ml-2">
          {files.length > 0 && (
            <button onClick={exportZip}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/25 hover:border-indigo-500/40 text-indigo-300 transition-all">
              <Icon icon="lucide:download" width={12} />
              Export ZIP
            </button>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            className={clsx(
              "flex items-center gap-1.5 p-1.5 rounded-lg border transition-all",
              hasUserKeys
                ? "bg-violet-500/10 border-violet-500/30 text-violet-400 hover:bg-violet-500/20"
                : "bg-[#1a1a1a] border-[#2a2a2a] text-gray-500 hover:text-white hover:border-[#3a3a3a]"
            )}
            title="API Keys"
          >
            <Icon icon="mdi:key-variant" width={14} />
          </button>
          <button onClick={() => setSidebarOpen(o => !o)}
            className={clsx("p-1.5 rounded-lg border transition-all", sidebarOpen ? "bg-[#1a1a1a] border-[#2a2a2a] text-gray-300" : "border-transparent text-gray-600 hover:text-gray-300")}
            title="Toggle sidebar">
            <Icon icon="lucide:panel-left" width={14} />
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 min-h-0">

        {/* ── Sidebar ── */}
        <aside className={clsx(
          "flex flex-col border-r border-[#1a1a1a] bg-[#09090c] shrink-0 overflow-hidden transition-all duration-200",
          sidebarOpen ? "w-64" : "w-0"
        )}>
          <div className="flex-1 overflow-y-auto p-4 w-64">
            <FrameworkSelector
              buildMode={buildMode}
              selectedFramework={framework}
              selectedBackendFramework={backendFramework}
              selectedArchitecture={architecture}
              onBuildModeChange={handleBuildModeChange}
              onFrameworkChange={setFramework}
              onBackendFrameworkChange={setBackendFramework}
              onArchitectureChange={setArchitecture}
            />
          </div>

          {/* Sidebar footer — AI asset tools */}
          <div className="border-t border-[#1a1a1a] p-3 w-64 space-y-1">
            <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest px-1 mb-2.5">
              AI Asset Tools
            </p>
            {[
              { icon: "lucide:image-plus", label: "AI Image",  sublabel: "Gemini",   color: "text-pink-400",    available: services.gemini, action: () => generateImage(prompt || "beautiful illustration") },
              { icon: "logos:svg",         label: "SVG Art",   sublabel: "Claude",    color: "text-emerald-400", available: services.claude, action: () => generateSVGAsset(prompt || "abstract art") },
              { icon: "lucide:box",        label: "3D Scene",  sublabel: "Three.js",  color: "text-blue-400",    available: services.claude, action: () => generate3D(prompt || "floating shapes") },
            ].map(({ icon, label, sublabel, color, available, action }) => (
              <button key={label} onClick={action} disabled={!available || isGenerating}
                className={clsx(
                  "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-all",
                  available && !isGenerating
                    ? "hover:bg-white/[0.04] text-gray-400 hover:text-gray-200"
                    : "opacity-30 cursor-not-allowed text-gray-600"
                )}>
                <Icon icon={icon} width={13} className={available ? color : "text-gray-600"} />
                <span className="flex-1 text-left font-medium">{label}</span>
                <span className="text-[9px] text-gray-700">{sublabel}</span>
                {!available && (
                  <button
                    onClick={e => { e.stopPropagation(); setSettingsOpen(true); }}
                    className="text-[9px] text-amber-500 hover:text-amber-400 transition-colors pointer-events-auto border border-amber-500/30 rounded px-1"
                  >
                    + key
                  </button>
                )}
              </button>
            ))}
          </div>
        </aside>

        {/* ── Main content ── */}
        <div className="flex flex-col flex-1 min-w-0 bg-[#09090c]">

          {/* Prompt bar */}
          <div className="px-4 py-3 border-b border-[#1a1a1a] bg-[#0a0a0c] shrink-0">
            <div className="flex gap-2.5 items-end">
              <div className={clsx(
                "flex-1 flex items-start gap-2.5 rounded-xl px-4 py-3 border transition-all",
                "bg-[#111116] border-[#1e1e28]",
                "focus-within:border-indigo-500/40 focus-within:bg-[#12121a] focus-within:shadow-[0_0_0_1px_rgba(99,102,241,0.1)]"
              )}>
                <Icon icon="lucide:sparkles" width={14} className="text-indigo-400/70 shrink-0 mt-[3px]" />
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !isGenerating && canGenerate) generate(); }}
                  placeholder={getPlaceholder(buildMode, framework, backendFramework, architecture, services.claude)}
                  rows={2}
                  className="flex-1 bg-transparent text-[13px] text-white placeholder-gray-700 outline-none resize-none leading-relaxed"
                />
                <div className="flex flex-col items-end gap-1 shrink-0 self-end">
                  <kbd className="text-[9px] text-gray-700 border border-gray-800/80 rounded px-1.5 py-0.5 font-mono">⌘↵</kbd>
                  {prompt.length > 0 && (
                    <span className="text-[9px] text-gray-700">{prompt.length}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 shrink-0">
                <button onClick={generate}
                  disabled={!canGenerate || isGenerating}
                  className={clsx(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all",
                    isGenerating
                      ? "bg-indigo-900/40 text-indigo-400 cursor-wait border border-indigo-500/20"
                      : canGenerate
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30"
                        : "bg-[#111116] text-gray-600 border border-[#1e1e28] cursor-not-allowed"
                  )}>
                  {isGenerating
                    ? <><Icon icon="lucide:loader-2" width={14} className="animate-spin" /> {status === "images" ? "Images..." : "Forging..."}</>
                    : <><Icon icon="lucide:sparkles" width={14} /> Forge</>
                  }
                </button>
                {isGenerating && (
                  <button onClick={() => abortRef.current?.abort()}
                    className="flex items-center justify-center gap-1 text-[11px] text-gray-600 hover:text-red-400 transition-colors py-0.5">
                    <Icon icon="mdi:stop-circle" width={11} />
                    Stop
                  </button>
                )}
              </div>
            </div>

            {/* Custom stack — missing selection warning */}
            {buildMode === "custom" && (!framework || !backendFramework) && (
              <div className="flex items-center gap-2 mt-2 text-[11px] text-amber-500/70">
                <Icon icon="lucide:info" width={11} />
                {!framework && !backendFramework
                  ? "Select both a frontend and backend framework to generate a custom stack"
                  : !framework
                    ? "Select a frontend framework (sidebar → Frontend)"
                    : "Select a backend framework (sidebar → Backend)"
                }
              </div>
            )}
          </div>

          {/* Panel tabs */}
          <div className="flex items-center gap-0.5 px-3 pt-2 bg-[#0a0a0c] border-b border-[#1a1a1a] shrink-0">
            {PANELS.map(({ id, label, icon, count }) => (
              <button key={id} onClick={() => setPanel(id)}
                className={clsx(
                  "flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-all",
                  panel === id
                    ? "text-white bg-[#111116] border border-b-[#111116] border-[#1a1a1a]"
                    : "text-gray-600 hover:text-gray-300 border border-transparent"
                )}>
                <Icon icon={icon} width={12} />
                {label}
                {count !== undefined && count > 0 && (
                  <span className={clsx("text-[9px] px-1.5 py-0.5 rounded-full font-bold min-w-[16px] text-center",
                    panel === id ? "bg-indigo-500/20 text-indigo-300" : "bg-[#1e1e1e] text-gray-500")}>
                    {count}
                  </span>
                )}
              </button>
            ))}

            {isGenerating && (
              <div className="ml-auto flex items-center gap-2 pr-1">
                <div className="flex gap-0.5">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1 h-3 rounded-full bg-indigo-500"
                      style={{ animation: `pulse 0.8s ease-in-out ${i * 0.15}s infinite alternate` }} />
                  ))}
                </div>
                {STATUS_ICON[status] && <Icon icon={STATUS_ICON[status]!} width={11} className="text-indigo-400" />}
                <span className="text-xs text-indigo-400">{STATUS_MSG[status]}</span>
              </div>
            )}
            {status === "done" && files.length > 0 && (
              <div className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400 pr-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {files.length} files ready
              </div>
            )}
          </div>

          {/* Panel content */}
          <div className="flex-1 min-h-0">
            {panel === "preview" && (
              <LivePreview
                htmlContent={previewHtml}
                isLoading={status === "generating" || status === "images"}
                loadingMessage={STATUS_MSG[status]}
                buildMode={buildMode}
              />
            )}
            {panel === "code" && <CodePanel files={files} />}
            {panel === "assets" && (
              <AssetPanel
                assets={assets}
                geminiAvailable={services.gemini}
                onGenerateImage={generateImage}
                onGenerateSVG={generateSVGAsset}
                onGenerate3D={generate3D}
                currentPrompt={prompt}
                isGenerating={isGenerating}
              />
            )}
          </div>

          {/* Status bar */}
          <div className="flex items-center justify-between px-4 h-6 border-t border-[#1a1a1a] bg-[#060608] shrink-0">
            <div className="flex items-center gap-3 text-[10px]">
              {/* Build mode */}
              <span className={clsx("font-semibold", BUILD_MODE_COLOR[buildMode])}>
                {BUILD_MODE_LABEL[buildMode]}
              </span>

              {framework && (
                <span className="flex items-center gap-1 text-gray-600">
                  <Icon icon={framework.icon} width={10} />
                  {framework.name}
                  {buildMode === "custom" && backendFramework && (
                    <>
                      <span className="text-gray-700 mx-0.5">+</span>
                      <Icon icon={backendFramework.icon} width={10} />
                      {backendFramework.name}
                    </>
                  )}
                </span>
              )}

              {architecture && <span className="capitalize text-gray-700">{architecture}</span>}
              {files.length > 0 && (
                <span className="flex items-center gap-0.5 text-gray-600">
                  <Icon icon="lucide:file-code" width={9} />
                  {files.length} files
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-[10px] text-gray-700">
              {hasUserKeys && (
                <span className="flex items-center gap-0.5 text-violet-700">
                  <Icon icon="mdi:key-variant" width={9} />
                  Your keys
                </span>
              )}
              <span className="flex items-center gap-0.5">
                <Icon icon="lucide:sparkles" width={9} className="text-indigo-600" />
                StackForge
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ApiKeyModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        initialKeys={keys}
        onSave={handleSaveKeys}
        onClear={clearKeys}
      />
      {apiError && (
        <ErrorToast message={apiError.message} hint={apiError.hint} docs={apiError.docs} onClose={() => setApiError(null)} />
      )}
    </div>
  );
}
