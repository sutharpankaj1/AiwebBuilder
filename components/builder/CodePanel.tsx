"use client";

import dynamic from "next/dynamic";
import { useState, useCallback } from "react";
import { Copy, Check, FileCode, Search, X } from "lucide-react";
import { Icon } from "@iconify/react";
import { clsx } from "clsx";
import type { GeneratedFile } from "@/types/builder";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-[#0a0a0c] text-gray-600 text-sm gap-2">
      <Icon icon="lucide:loader-2" width={14} className="animate-spin" />
      Loading editor...
    </div>
  ),
});

interface Props {
  files: GeneratedFile[];
}

const LANG_ICONS: Record<string, string> = {
  typescriptreact: "tsx",
  typescript: "ts",
  javascript: "js",
  javascriptreact: "jsx",
  python: "py",
  html: "html",
  css: "css",
  json: "json",
  markdown: "md",
  vue: "vue",
  svelte: "svelte",
  ruby: "rb",
  php: "php",
  go: "go",
};

const EXT_COLOR: Record<string, string> = {
  tsx: "text-blue-400",
  ts: "text-blue-400",
  js: "text-yellow-400",
  jsx: "text-yellow-400",
  py: "text-green-400",
  html: "text-orange-400",
  css: "text-pink-400",
  json: "text-gray-400",
  vue: "text-emerald-400",
  svelte: "text-red-400",
  rb: "text-red-400",
  php: "text-purple-400",
  go: "text-cyan-400",
  md: "text-gray-400",
};

const EXT_ICON: Record<string, string> = {
  tsx: "vscode-icons:file-type-reactts",
  ts: "vscode-icons:file-type-typescript",
  js: "vscode-icons:file-type-js",
  jsx: "vscode-icons:file-type-reactjs",
  py: "vscode-icons:file-type-python",
  html: "vscode-icons:file-type-html",
  css: "vscode-icons:file-type-css",
  json: "vscode-icons:file-type-json",
  vue: "vscode-icons:file-type-vue",
  svelte: "vscode-icons:file-type-svelte",
  md: "vscode-icons:file-type-markdown",
  go: "vscode-icons:file-type-go",
  rb: "vscode-icons:file-type-ruby",
  php: "vscode-icons:file-type-php",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  return `${(bytes / 1024).toFixed(1)}KB`;
}

export default function CodePanel({ files }: Props) {
  const [selected, setSelected] = useState<GeneratedFile | null>(files[0] ?? null);
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState("");
  const [editedContent, setEditedContent] = useState<Record<string, string>>({});

  // Keep selected in sync when files change
  if (files.length > 0 && (!selected || !files.find(f => f.path === selected.path))) {
    setSelected(files[0]);
  }

  const copy = useCallback(async () => {
    if (!selected) return;
    const content = editedContent[selected.path] ?? selected.content;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [selected, editedContent]);

  const ext = (f: GeneratedFile) => LANG_ICONS[f.language] ?? f.path.split(".").pop() ?? "txt";

  const filteredFiles = search.trim()
    ? files.filter(f => f.path.toLowerCase().includes(search.toLowerCase()))
    : files;

  const totalSize = files.reduce((acc, f) => acc + f.content.length, 0);
  const currentContent = selected ? (editedContent[selected.path] ?? selected.content) : "";

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-5 text-center bg-[#0a0a0c]">
        <div className="w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
          <FileCode size={34} className="text-gray-700" />
        </div>
        <div>
          <p className="text-white font-semibold text-lg">No files yet</p>
          <p className="text-gray-600 text-sm mt-1.5">Generate an app to see source files here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-[#0a0a0c]">
      {/* File tree */}
      <aside className="w-52 shrink-0 border-r border-[#1a1a1a] bg-[#090910] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="px-3 py-2.5 border-b border-[#1a1a1a]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
              Files
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-gray-700 bg-[#1a1a1a] px-1.5 py-0.5 rounded font-mono">
                {files.length}
              </span>
              <span className="text-[10px] text-gray-700">{formatBytes(totalSize)}</span>
            </div>
          </div>
          {/* Search */}
          <div className="flex items-center gap-1.5 bg-[#111116] border border-[#1e1e28] rounded-lg px-2 py-1">
            <Search size={10} className="text-gray-600 shrink-0" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter files..."
              className="flex-1 bg-transparent text-[11px] text-gray-300 placeholder-gray-700 outline-none min-w-0"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-gray-600 hover:text-gray-400 transition-colors">
                <X size={10} />
              </button>
            )}
          </div>
        </div>

        {/* File list */}
        <div className="flex-1 overflow-y-auto py-1">
          {filteredFiles.map((f) => {
            const e = ext(f);
            const fileName = f.path.split("/").pop() ?? f.path;
            const dirPath = f.path.includes("/") ? f.path.split("/").slice(0, -1).join("/") : null;
            return (
              <button key={f.path} onClick={() => setSelected(f)}
                className={clsx(
                  "w-full text-left px-3 py-1.5 flex items-center gap-2 transition-all text-xs group relative",
                  selected?.path === f.path
                    ? "bg-indigo-600/15 text-white border-r-2 border-indigo-500/70"
                    : "text-gray-500 hover:text-gray-200 hover:bg-white/[0.03]"
                )}>
                <Icon
                  icon={EXT_ICON[e] ?? "vscode-icons:file-type-text"}
                  width={14}
                  height={14}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate leading-tight font-medium text-[11px]">{fileName}</p>
                  {dirPath && (
                    <p className="text-[9px] text-gray-700 truncate">{dirPath}/</p>
                  )}
                </div>
                {editedContent[f.path] && (
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" title="Modified" />
                )}
              </button>
            );
          })}
          {filteredFiles.length === 0 && (
            <p className="text-xs text-gray-700 px-3 py-4 text-center">No matches</p>
          )}
        </div>
      </aside>

      {/* Editor */}
      <div className="flex-1 flex flex-col min-w-0">
        {selected && (
          <>
            {/* Editor toolbar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#1a1a1a] bg-[#09090c] shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Icon
                  icon={EXT_ICON[ext(selected)] ?? "vscode-icons:file-type-text"}
                  width={14}
                  className="shrink-0"
                />
                <span className="text-xs text-gray-400 font-mono truncate">{selected.path}</span>
                {editedContent[selected.path] && (
                  <span className="text-[9px] text-amber-400 border border-amber-500/30 rounded px-1.5 shrink-0">modified</span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] text-gray-700 hidden sm:block font-mono">
                  {formatBytes(currentContent.length)}
                </span>
                {editedContent[selected.path] && (
                  <button
                    onClick={() => setEditedContent(prev => { const n = { ...prev }; delete n[selected.path]; return n; })}
                    className="text-[10px] text-amber-500 hover:text-amber-300 border border-amber-500/20 rounded px-1.5 py-0.5 transition-colors"
                  >
                    Reset
                  </button>
                )}
                <button onClick={copy}
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors px-2.5 py-1 rounded-lg hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06]">
                  {copied
                    ? <><Check size={11} className="text-emerald-400" /><span className="text-emerald-400">Copied</span></>
                    : <><Copy size={11} /> Copy</>
                  }
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <MonacoEditor
                height="100%"
                language={selected.language}
                value={currentContent}
                onChange={(val) => {
                  if (val !== undefined && val !== selected.content) {
                    setEditedContent(prev => ({ ...prev, [selected.path]: val }));
                  }
                }}
                theme="vs-dark"
                options={{
                  readOnly: false,
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineHeight: 22,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  padding: { top: 16, bottom: 16 },
                  renderLineHighlight: "line",
                  scrollbar: { verticalScrollbarSize: 5, horizontalScrollbarSize: 5 },
                  cursorBlinking: "smooth",
                  smoothScrolling: true,
                  contextmenu: true,
                  suggest: { showKeywords: true },
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
