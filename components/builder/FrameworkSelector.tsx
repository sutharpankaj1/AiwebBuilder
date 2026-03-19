"use client";

import { useEffect } from "react";
import { Icon } from "@iconify/react";
import { clsx } from "clsx";
import {
  FRONTEND_FRAMEWORKS,
  BACKEND_FRAMEWORKS,
  FULLSTACK_FRAMEWORKS,
  ARCHITECTURES,
  getArchitecturesForMode,
} from "@/lib/frameworks";
import type { Framework, ArchitecturePattern, BuildMode } from "@/types/builder";

interface Props {
  buildMode: BuildMode;
  selectedFramework: Framework | null;
  selectedBackendFramework: Framework | null;
  selectedArchitecture: ArchitecturePattern | null;
  onBuildModeChange: (mode: BuildMode) => void;
  onFrameworkChange: (f: Framework) => void;
  onBackendFrameworkChange: (f: Framework | null) => void;
  onArchitectureChange: (a: ArchitecturePattern) => void;
}

// ─── Build mode definitions ────────────────────────────────────────────────────

const BUILD_MODES: {
  id: BuildMode;
  label: string;
  sublabel: string;
  icon: string;
  color: string;
  border: string;
  bg: string;
  activeBg: string;
  activeBorder: string;
  examples: string;
}[] = [
  {
    id: "website",
    label: "Website",
    sublabel: "Frontend only",
    icon: "lucide:monitor",
    color: "text-sky-400",
    border: "border-[#1a1a1a]",
    bg: "bg-[#0f0f12]",
    activeBg: "bg-sky-500/8",
    activeBorder: "border-sky-500/40",
    examples: "Landing page, portfolio, SPA, dashboard",
  },
  {
    id: "fullstack",
    label: "Full-Stack",
    sublabel: "Single framework",
    icon: "lucide:layers",
    color: "text-indigo-400",
    border: "border-[#1a1a1a]",
    bg: "bg-[#0f0f12]",
    activeBg: "bg-indigo-500/8",
    activeBorder: "border-indigo-500/40",
    examples: "Next.js, Nuxt, Remix, SvelteKit, T3",
  },
  {
    id: "custom",
    label: "Custom Stack",
    sublabel: "Frontend + Backend",
    icon: "lucide:git-fork",
    color: "text-violet-400",
    border: "border-[#1a1a1a]",
    bg: "bg-[#0f0f12]",
    activeBg: "bg-violet-500/8",
    activeBorder: "border-violet-500/40",
    examples: "React + NestJS, Vue + FastAPI…",
  },
];

// ─── Language badge colours ────────────────────────────────────────────────────

const LANG_COLOR: Record<string, string> = {
  TypeScript: "text-blue-400 bg-blue-500/10",
  JavaScript: "text-yellow-400 bg-yellow-500/10",
  Python:     "text-green-400 bg-green-500/10",
  PHP:        "text-purple-400 bg-purple-500/10",
  Ruby:       "text-red-400 bg-red-500/10",
  Go:         "text-cyan-400 bg-cyan-500/10",
};

// ─── Reusable framework grid ───────────────────────────────────────────────────

function FrameworkGrid({
  frameworks,
  selected,
  accentColor,
  onSelect,
}: {
  frameworks: Framework[];
  selected: Framework | null;
  accentColor: "sky" | "indigo" | "violet";
  onSelect: (f: Framework) => void;
}) {
  const selectedRing: Record<string, string> = {
    sky:    "border-sky-500/50 bg-sky-500/8 shadow-[0_0_14px_rgba(14,165,233,0.15)]",
    indigo: "border-indigo-500/50 bg-indigo-500/8 shadow-[0_0_14px_rgba(99,102,241,0.15)]",
    violet: "border-violet-500/50 bg-violet-500/8 shadow-[0_0_14px_rgba(139,92,246,0.15)]",
  };
  const dotColor: Record<string, string> = {
    sky:    "bg-sky-400 shadow-sky-400/50",
    indigo: "bg-indigo-400 shadow-indigo-400/50",
    violet: "bg-violet-400 shadow-violet-400/50",
  };

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {frameworks.map((fw) => {
        const isSelected = selected?.id === fw.id;
        const langClass = LANG_COLOR[fw.language] ?? "text-gray-500 bg-gray-500/10";
        return (
          <button
            key={fw.id}
            onClick={() => onSelect(fw)}
            title={fw.description}
            className={clsx(
              "group relative flex flex-col gap-2 p-3 rounded-xl border text-left transition-all duration-150",
              isSelected
                ? selectedRing[accentColor]
                : "border-[#1a1a1a] bg-[#0f0f12] hover:border-[#252530] hover:bg-[#12121a]"
            )}
          >
            <div className="flex items-center gap-2">
              <div className={clsx(
                "w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all",
                isSelected ? "bg-white/5 border-white/10" : "bg-[#0d0d0d] border-[#1a1a1a]"
              )}>
                <Icon icon={fw.icon} width={17} height={17} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white truncate leading-tight">{fw.name}</p>
                <span className={clsx("text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-block mt-0.5", langClass)}>
                  {fw.language}
                </span>
              </div>
            </div>
            {isSelected && (
              <div className={clsx("absolute top-2 right-2 w-2 h-2 rounded-full shadow-sm", dotColor[accentColor])} />
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Architecture list ─────────────────────────────────────────────────────────

function ArchitectureList({
  buildMode,
  selected,
  onChange,
}: {
  buildMode: BuildMode;
  selected: ArchitecturePattern | null;
  onChange: (a: ArchitecturePattern) => void;
}) {
  const options = getArchitecturesForMode(buildMode);

  const dotColor: Record<BuildMode, string> = {
    website:  "bg-sky-400 shadow-sky-400/50",
    fullstack: "bg-indigo-400 shadow-indigo-400/50",
    custom:   "bg-violet-400 shadow-violet-400/50",
  };
  const selectedBorder: Record<BuildMode, string> = {
    website:  "border-sky-500/40 bg-sky-500/8 text-white",
    fullstack: "border-indigo-500/40 bg-indigo-500/8 text-white",
    custom:   "border-violet-500/40 bg-violet-500/8 text-white",
  };

  return (
    <div className="flex flex-col gap-1">
      {options.map((arch) => {
        const isSelected = selected === arch.id;
        return (
          <button
            key={arch.id}
            onClick={() => onChange(arch.id)}
            className={clsx(
              "flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-all",
              isSelected
                ? selectedBorder[buildMode]
                : "border-transparent hover:border-[#1e1e28] hover:bg-[#0f0f12] text-gray-500 hover:text-gray-300"
            )}
          >
            <div className={clsx(
              "w-1.5 h-1.5 rounded-full shrink-0 transition-all",
              isSelected ? `${dotColor[buildMode]} shadow-sm` : "bg-gray-700"
            )} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium leading-tight">{arch.name}</p>
              <p className="text-[9px] text-gray-700 truncate mt-0.5">{arch.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function FrameworkSelector({
  buildMode,
  selectedFramework,
  selectedBackendFramework,
  selectedArchitecture,
  onBuildModeChange,
  onFrameworkChange,
  onBackendFrameworkChange,
  onArchitectureChange,
}: Props) {
  // When mode changes, reset selections that no longer apply
  useEffect(() => {
    if (buildMode !== "custom") onBackendFrameworkChange(null);
  }, [buildMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-select first architecture when mode changes (if current is unsupported)
  useEffect(() => {
    const supported = getArchitecturesForMode(buildMode);
    if (selectedArchitecture && !supported.find(a => a.id === selectedArchitecture)) {
      onArchitectureChange(supported[0].id);
    }
  }, [buildMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeMeta = BUILD_MODES.find(m => m.id === buildMode)!;

  return (
    <div className="flex flex-col gap-5">

      {/* ── Step 1: Build Mode ── */}
      <div>
        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-3">
          What are you building?
        </p>
        <div className="flex flex-col gap-1.5">
          {BUILD_MODES.map((mode) => {
            const isActive = buildMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onBuildModeChange(mode.id)}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all",
                  isActive
                    ? `${mode.activeBg} ${mode.activeBorder}`
                    : `${mode.bg} ${mode.border} hover:border-[#252530] hover:bg-[#12121a]`
                )}
              >
                <div className={clsx(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-all",
                  isActive ? `${mode.activeBg} border-current/30` : "bg-[#0d0d0d] border-[#1a1a1a]"
                )}>
                  <Icon icon={mode.icon} width={15} className={isActive ? mode.color : "text-gray-600"} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className={clsx("text-xs font-bold leading-tight", isActive ? "text-white" : "text-gray-300")}>
                      {mode.label}
                    </p>
                    <span className={clsx("text-[9px] font-medium", isActive ? mode.color : "text-gray-600")}>
                      {mode.sublabel}
                    </span>
                  </div>
                  <p className="text-[9px] text-gray-600 truncate mt-0.5">{mode.examples}</p>
                </div>
                {isActive && (
                  <div className={clsx("w-2 h-2 rounded-full shrink-0", mode.color.replace("text-", "bg-"))} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Step 2: Framework selection (dynamic per mode) ── */}

      {/* WEBSITE mode — pick one frontend framework */}
      {buildMode === "website" && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Framework</p>
            {selectedFramework && (
              <span className="text-[9px] text-sky-400 bg-sky-500/10 border border-sky-500/20 rounded-full px-1.5 py-0.5">
                {selectedFramework.name}
              </span>
            )}
          </div>
          <FrameworkGrid
            frameworks={FRONTEND_FRAMEWORKS}
            selected={selectedFramework}
            accentColor="sky"
            onSelect={onFrameworkChange}
          />
        </div>
      )}

      {/* FULLSTACK mode — pick one full-stack framework */}
      {buildMode === "fullstack" && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Framework</p>
            {selectedFramework && (
              <span className="text-[9px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-1.5 py-0.5">
                {selectedFramework.name}
              </span>
            )}
          </div>
          <FrameworkGrid
            frameworks={FULLSTACK_FRAMEWORKS}
            selected={selectedFramework}
            accentColor="indigo"
            onSelect={onFrameworkChange}
          />
        </div>
      )}

      {/* CUSTOM mode — pick frontend AND backend (both required) */}
      {buildMode === "custom" && (
        <div className="flex flex-col gap-4">
          {/* Frontend pick */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Icon icon="lucide:monitor" width={10} className="text-sky-400" />
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Frontend</p>
              </div>
              {selectedFramework
                ? <span className="text-[9px] text-sky-400 bg-sky-500/10 border border-sky-500/20 rounded-full px-1.5 py-0.5 ml-auto">{selectedFramework.name}</span>
                : <span className="text-[9px] text-amber-500/70 ml-auto">Required</span>
              }
            </div>
            <FrameworkGrid
              frameworks={FRONTEND_FRAMEWORKS}
              selected={selectedFramework}
              accentColor="sky"
              onSelect={onFrameworkChange}
            />
          </div>

          {/* Divider with connector arrow */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-[#1a1a1a]" />
            <div className="flex items-center gap-1.5 bg-[#111116] border border-[#1e1e28] rounded-full px-2.5 py-1">
              <Icon icon="lucide:arrow-down" width={10} className="text-violet-400" />
              <span className="text-[9px] text-gray-600 font-medium">calls API</span>
              <Icon icon="lucide:arrow-up" width={10} className="text-violet-400" />
            </div>
            <div className="flex-1 h-px bg-[#1a1a1a]" />
          </div>

          {/* Backend pick */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Icon icon="lucide:server" width={10} className="text-violet-400" />
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Backend</p>
              </div>
              {selectedBackendFramework
                ? <span className="text-[9px] text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-full px-1.5 py-0.5 ml-auto">{selectedBackendFramework.name}</span>
                : <span className="text-[9px] text-amber-500/70 ml-auto">Required</span>
              }
            </div>
            <FrameworkGrid
              frameworks={BACKEND_FRAMEWORKS}
              selected={selectedBackendFramework}
              accentColor="violet"
              onSelect={onBackendFrameworkChange}
            />
          </div>

          {/* Custom stack summary pill */}
          {selectedFramework && selectedBackendFramework && (
            <div className="flex items-center gap-2 bg-violet-500/8 border border-violet-500/20 rounded-xl px-3 py-2.5">
              <Icon icon={selectedFramework.icon} width={14} />
              <span className="text-xs text-white font-medium">{selectedFramework.name}</span>
              <Icon icon="lucide:plus" width={10} className="text-gray-600" />
              <Icon icon={selectedBackendFramework.icon} width={14} />
              <span className="text-xs text-white font-medium">{selectedBackendFramework.name}</span>
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            </div>
          )}
        </div>
      )}

      {/* ── Step 3: Architecture ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Architecture</p>
          {selectedArchitecture && (
            <span className={clsx(
              "text-[9px] rounded-full px-1.5 py-0.5 capitalize border",
              buildMode === "website"  ? "text-sky-400 bg-sky-500/10 border-sky-500/20" :
              buildMode === "fullstack" ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" :
              "text-violet-400 bg-violet-500/10 border-violet-500/20"
            )}>
              {selectedArchitecture}
            </span>
          )}
        </div>
        <ArchitectureList
          buildMode={buildMode}
          selected={selectedArchitecture}
          onChange={onArchitectureChange}
        />
      </div>
    </div>
  );
}
