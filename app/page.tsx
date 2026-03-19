"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import {
  Sparkles, Code2, Image, Box, Zap, Globe, Download,
  ArrowRight, Github, Star, Check, ChevronRight, Terminal,
  Layers, Cpu, Palette, Flame, Bolt
} from "lucide-react";

// ─── Data ──────────────────────────────────────────────────────────────────────

const FRAMEWORKS = [
  { name: "React",      icon: "logos:react",           color: "#61DAFB" },
  { name: "Next.js",    icon: "logos:nextjs-icon",      color: "#ffffff" },
  { name: "Vue 3",      icon: "logos:vue",              color: "#42b883" },
  { name: "Nuxt 3",     icon: "logos:nuxt-icon",        color: "#00dc82" },
  { name: "Angular",    icon: "logos:angular-icon",     color: "#dd0031" },
  { name: "Svelte",     icon: "logos:svelte-icon",      color: "#ff3e00" },
  { name: "Astro",      icon: "logos:astro-icon",       color: "#bc52ee" },
  { name: "Remix",      icon: "logos:remix-icon",       color: "#e8f2ff" },
  { name: "FastAPI",    icon: "logos:fastapi-icon",     color: "#009688" },
  { name: "Django",     icon: "logos:django-icon",      color: "#44b78b" },
  { name: "NestJS",     icon: "logos:nestjs",           color: "#e0234e" },
  { name: "Laravel",    icon: "logos:laravel",          color: "#ff2d20" },
  { name: "T3 Stack",   icon: "logos:trpc",             color: "#2596be" },
  { name: "SvelteKit",  icon: "logos:svelte-icon",      color: "#ff3e00" },
];

const STATS = [
  { value: "16+",  label: "Frameworks" },
  { value: "2",    label: "AI Engines" },
  { value: "7",    label: "Architectures" },
  { value: "100%", label: "Open Source" },
];

const FEATURES = [
  {
    iconName: "simple-icons:anthropic",
    gradient: "from-indigo-500 to-violet-600",
    iconColor: "text-indigo-300",
    bg: "bg-indigo-500/8 border-indigo-500/20 hover:border-indigo-400/40",
    glow: "hover:shadow-indigo-500/10",
    title: "Claude Opus 4.6",
    desc: "Generates complete, production-ready multi-file projects with proper architecture. Streams code in real-time as you watch every line appear.",
  },
  {
    iconName: "logos:google-gemini",
    gradient: "from-pink-500 to-rose-600",
    iconColor: "text-pink-300",
    bg: "bg-pink-500/8 border-pink-500/20 hover:border-pink-400/40",
    glow: "hover:shadow-pink-500/10",
    title: "Gemini Imagen 3",
    desc: "AI-generated hero images, illustrations, and graphics. Automatically replaces image placeholders in your code with photorealistic visuals.",
  },
  {
    iconName: "vscode-icons:file-type-svg",
    gradient: "from-emerald-500 to-green-600",
    iconColor: "text-emerald-300",
    bg: "bg-emerald-500/8 border-emerald-500/20 hover:border-emerald-400/40",
    glow: "hover:shadow-emerald-500/10",
    title: "SVG Illustrations",
    desc: "Claude draws detailed, animated SVG artwork — logos, illustrations, icons — all inline in your code and fully customizable.",
  },
  {
    iconName: "logos:threejs",
    gradient: "from-blue-500 to-cyan-600",
    iconColor: "text-blue-300",
    bg: "bg-blue-500/8 border-blue-500/20 hover:border-blue-400/40",
    glow: "hover:shadow-blue-500/10",
    title: "Three.js 3D Scenes",
    desc: "Interactive 3D backgrounds, product showcases, and animated scenes generated with modern WebGL techniques via Three.js.",
  },
  {
    iconName: "mdi:layers-triple",
    gradient: "from-orange-500 to-amber-600",
    iconColor: "text-orange-300",
    bg: "bg-orange-500/8 border-orange-500/20 hover:border-orange-400/40",
    glow: "hover:shadow-orange-500/10",
    title: "16 Frameworks",
    desc: "Frontend, backend, and full-stack — React, Vue, Angular, Next.js, NestJS, FastAPI, Django, Laravel, Rails, T3, Astro and more.",
  },
  {
    iconName: "mdi:download-box",
    gradient: "from-violet-500 to-purple-600",
    iconColor: "text-violet-300",
    bg: "bg-violet-500/8 border-violet-500/20 hover:border-violet-400/40",
    glow: "hover:shadow-violet-500/10",
    title: "Export Everything",
    desc: "Download your complete project as a ZIP with all source files, images, SVGs, and assets — ready to deploy instantly.",
  },
];

const STEPS = [
  {
    n: "01", icon: "mdi:layers-triple", title: "Pick your stack",
    desc: "Choose from 16 frameworks and 7 architecture patterns tailored to your project needs.",
    color: "from-indigo-500/20 to-indigo-600/10", border: "border-indigo-500/30", iconColor: "text-indigo-400",
  },
  {
    n: "02", icon: "mdi:message-text", title: "Describe your app",
    desc: "Tell the AI what to build — features, design style, data models, and requirements.",
    color: "from-violet-500/20 to-violet-600/10", border: "border-violet-500/30", iconColor: "text-violet-400",
  },
  {
    n: "03", icon: "simple-icons:anthropic", title: "AI forges the code",
    desc: "Claude streams complete files in real-time. Gemini automatically generates all images.",
    color: "from-pink-500/20 to-pink-600/10", border: "border-pink-500/30", iconColor: "text-pink-400",
  },
  {
    n: "04", icon: "mdi:eye-check", title: "Preview & export",
    desc: "See your app live in the browser, then export as a production-ready ZIP.",
    color: "from-emerald-500/20 to-emerald-600/10", border: "border-emerald-500/30", iconColor: "text-emerald-400",
  },
];

const TECH_STACK = [
  { icon: "simple-icons:anthropic", name: "Claude Opus 4.6", role: "Code generation",   color: "hover:border-indigo-500/40" },
  { icon: "logos:google-gemini",    name: "Gemini Imagen 3", role: "Image generation",  color: "hover:border-pink-500/40" },
  { icon: "logos:nextjs-icon",      name: "Next.js 15",      role: "App framework",     color: "hover:border-gray-400/40" },
  { icon: "logos:typescript-icon",  name: "TypeScript",      role: "Type safety",       color: "hover:border-blue-500/40" },
  { icon: "logos:tailwindcss-icon", name: "Tailwind CSS",    role: "Styling",           color: "hover:border-cyan-500/40" },
  { icon: "logos:monaco",           name: "Monaco Editor",   role: "Code editor",       color: "hover:border-violet-500/40" },
];

// ─── Animated code preview ──────────────────────────────────────────────────────

const CODE_LINES = [
  { text: "// StackForge — forging your app with AI...", color: "text-gray-500" },
  { text: "", color: "" },
  { text: 'import { useState, useEffect } from "react"', color: "text-violet-400" },
  { text: 'import { motion } from "framer-motion"', color: "text-violet-400" },
  { text: "", color: "" },
  { text: "export default function Dashboard() {", color: "text-blue-300" },
  { text: "  const [stats] = useState({", color: "text-gray-300" },
  { text: "    revenue: 128_450,", color: "text-green-400" },
  { text: "    users: 9_342,", color: "text-green-400" },
  { text: "    growth: '+23.5%',", color: "text-green-400" },
  { text: "  })", color: "text-gray-300" },
  { text: "", color: "" },
  { text: "  return (", color: "text-gray-300" },
  { text: '    <motion.div className="grid grid-cols-3 gap-6"', color: "text-blue-300" },
  { text: '      initial={{ opacity: 0, y: 20 }}', color: "text-orange-300" },
  { text: "      animate={{ opacity: 1, y: 0 }}>", color: "text-orange-300" },
  { text: "      <StatCard value={stats.revenue} />", color: "text-yellow-300" },
  { text: "    </motion.div>", color: "text-blue-300" },
  { text: "  )", color: "text-gray-300" },
  { text: "}", color: "text-blue-300" },
];

function AnimatedCodeBlock() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    if (visibleLines >= CODE_LINES.length) {
      const t = setTimeout(() => { setRestarting(true); setVisibleLines(0); setRestarting(false); }, 3000);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setVisibleLines((n) => n + 1), 100);
    return () => clearTimeout(t);
  }, [visibleLines]);

  return (
    <div className="bg-[#0d0d12] rounded-2xl border border-gray-700/40 overflow-hidden shadow-2xl shadow-indigo-500/10 ring-1 ring-white/5">
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-700/40 bg-gray-900/60">
        <div className="w-3 h-3 rounded-full bg-red-500/80" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
        <div className="w-3 h-3 rounded-full bg-green-500/80" />
        <div className="ml-3 flex items-center gap-1.5">
          <Icon icon="logos:react" width={12} />
          <span className="text-xs text-gray-500 font-mono">dashboard.tsx</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1 h-3 rounded-full bg-indigo-400"
                style={{ animationDelay: `${i * 0.15}s`, animation: "pulse 1s ease-in-out infinite" }}
              />
            ))}
          </div>
          <span className="text-xs text-indigo-400 font-mono">forging...</span>
        </div>
      </div>
      {/* Line numbers + code */}
      <div className="flex p-5 font-mono text-sm leading-7 min-h-[360px]">
        {/* Line numbers */}
        <div className="text-gray-700 text-right pr-4 select-none min-w-[2rem]">
          {CODE_LINES.slice(0, visibleLines).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        {/* Code */}
        <div className="flex-1">
          {CODE_LINES.slice(0, visibleLines).map((line, i) => (
            <div key={i} className={`${line.color || "text-gray-300"} whitespace-pre`}>
              {line.text || "\u00A0"}
            </div>
          ))}
          {visibleLines < CODE_LINES.length && (
            <span className="inline-block w-2 h-[1.1em] bg-indigo-400 animate-pulse align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060608] text-white overflow-x-hidden">

      {/* ── Nav ── */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 backdrop-blur-xl bg-[#060608]/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 shadow-lg shadow-indigo-500/30" />
              <div className="absolute inset-0 rounded-xl flex items-center justify-center">
                <Sparkles size={15} className="text-white" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-lg tracking-tight">StackForge</span>
              <span className="hidden sm:block text-[10px] text-gray-500 border border-gray-700/60 rounded-full px-2 py-0.5 font-medium">
                Open Source
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              <Github size={15} />
              GitHub
            </a>
            <Link
              href="/builder"
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
            >
              Open Builder
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-36 pb-24 px-6">
        {/* Background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-600/12 rounded-full blur-[120px]" />
          <div className="absolute top-32 left-1/3 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[100px]" />
          <div className="absolute top-32 right-1/3 w-[400px] h-[400px] bg-blue-600/8 rounded-full blur-[100px]" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.02]"
            style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div className="relative max-w-7xl mx-auto">
          {/* Badge */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-sm px-4 py-2 rounded-full backdrop-blur-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <Icon icon="simple-icons:anthropic" width={13} />
              Powered by Claude Opus 4.6 &amp; Gemini Imagen 3
              <ChevronRight size={13} className="text-indigo-400/60" />
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-center text-5xl sm:text-6xl md:text-[80px] font-extrabold leading-[1.05] tracking-tight mb-7">
            <span className="bg-gradient-to-b from-white via-white/90 to-gray-400/80 bg-clip-text text-transparent">
              Forge any web app
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              with AI in seconds
            </span>
          </h1>

          <p className="text-center text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Pick your framework, describe your vision. StackForge uses Claude to stream
            production-ready code and Gemini to generate all images — live preview included.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
            <Link
              href="/builder"
              className="group relative flex items-center gap-2 text-white px-8 py-4 rounded-xl text-base font-bold transition-all hover:scale-105"
            >
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xl shadow-indigo-500/30" />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-xl shadow-indigo-500/40" />
              <Sparkles size={18} className="relative" />
              <span className="relative">Start Building Free</span>
              <ArrowRight size={16} className="relative group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-gray-700/60 hover:border-gray-500/80 text-gray-300 hover:text-white px-8 py-4 rounded-xl text-base font-semibold transition-all hover:bg-white/5"
            >
              <Github size={18} />
              Star on GitHub
              <Star size={14} className="text-yellow-400" />
            </a>
          </div>

          {/* Stats strip */}
          <div className="flex flex-wrap items-center justify-center gap-8 mb-16">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-extrabold bg-gradient-to-b from-white to-gray-300 bg-clip-text text-transparent">{value}</div>
                <div className="text-xs text-gray-500 font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Code preview */}
          <div className="max-w-2xl mx-auto">
            <AnimatedCodeBlock />
          </div>
        </div>
      </section>

      {/* ── Frameworks strip ── */}
      <section className="border-y border-white/5 py-10 overflow-hidden bg-white/[0.02]">
        <p className="text-center text-[11px] text-gray-600 uppercase tracking-[0.2em] mb-8 font-semibold">
          Generate production code for any framework
        </p>
        <div className="flex gap-3 items-center justify-center flex-wrap px-6">
          {FRAMEWORKS.map((fw) => (
            <div
              key={fw.name}
              className="group flex items-center gap-2 bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-white/[0.12] rounded-xl px-3.5 py-2 transition-all cursor-default"
            >
              <Icon icon={fw.icon} width={18} height={18} />
              <span className="text-sm font-medium text-gray-400 group-hover:text-gray-200 transition-colors">
                {fw.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs text-gray-500 uppercase tracking-widest border border-gray-700/60 rounded-full px-3 py-1 mb-5">
              <Sparkles size={10} className="text-indigo-400" />
              Features
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5 leading-tight">
              Everything you need to ship faster
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Full-stack AI generation — code, images, SVGs, and 3D scenes — all in one tool, no signup required.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(({ iconName, iconColor, bg, glow, gradient, title, desc }) => (
              <div
                key={title}
                className={`group relative rounded-2xl border p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${bg} ${glow}`}
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} p-0.5 mb-5`}>
                  <div className="w-full h-full rounded-[10px] bg-gray-950/80 flex items-center justify-center">
                    <Icon icon={iconName} width={22} height={22} className={iconColor} />
                  </div>
                </div>
                <h3 className="font-bold text-white text-lg mb-2.5">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-28 px-6 bg-white/[0.015] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs text-gray-500 uppercase tracking-widest border border-gray-700/60 rounded-full px-3 py-1 mb-5">
              <Zap size={10} className="text-yellow-400" />
              How it works
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5">
              From idea to app in 4 steps
            </h2>
            <p className="text-gray-400 text-lg">No experience required — just describe what you want.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(({ n, icon, title, desc, color, border, iconColor }, i) => (
              <div key={n} className="relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(100%-8px)] w-full h-px bg-gradient-to-r from-gray-600/40 to-transparent z-0" />
                )}
                <div className={`relative z-10 rounded-2xl border bg-gradient-to-br ${color} ${border} p-5`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gray-950/50 border border-white/5 flex items-center justify-center">
                      <Icon icon={icon} width={24} height={24} className={iconColor} />
                    </div>
                    <span className="text-sm text-gray-600 font-bold font-mono">{n}</span>
                  </div>
                  <h3 className="font-bold text-white text-base mb-2">{title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-xs text-gray-500 uppercase tracking-widest border border-gray-700/60 rounded-full px-3 py-1 mb-5">
            <Cpu size={10} className="text-blue-400" />
            Tech Stack
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Built with world-class tools</h2>
          <p className="text-gray-500 text-base mb-12">The best AI and web technologies, combined.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {TECH_STACK.map(({ icon, name, role, color }) => (
              <div
                key={name}
                className={`flex flex-col items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] transition-all group cursor-default ${color}`}
              >
                <Icon icon={icon} width={34} height={34} />
                <div>
                  <p className="text-xs font-semibold text-white text-center leading-tight">{name}</p>
                  <p className="text-[10px] text-gray-600 text-center mt-0.5">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Open Source / Setup ── */}
      <section className="py-28 px-6 bg-white/[0.015] border-y border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl border border-gray-700/40 bg-gradient-to-br from-gray-900/80 to-gray-900/30 p-8 sm:p-12 relative overflow-hidden">
            {/* Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/8 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative flex flex-col lg:flex-row gap-10 items-start">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs px-3 py-1.5 rounded-full mb-5">
                  <Check size={11} />
                  Free &amp; Open Source — MIT License
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight">
                  Get started in<br />under 2 minutes
                </h2>
                <p className="text-gray-400 mb-7 leading-relaxed text-base">
                  Clone the repo, add two API keys, and run{" "}
                  <code className="text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded font-mono text-sm">npm run dev</code>
                  {". "}That&apos;s it — your own StackForge instance is live.
                </p>
                <div className="space-y-3.5">
                  {[
                    { key: "ANTHROPIC_API_KEY", label: "Claude Opus 4.6 — code + SVG", url: "console.anthropic.com", icon: "simple-icons:anthropic", color: "text-indigo-400" },
                    { key: "GEMINI_API_KEY",    label: "Gemini Imagen 3 — images",     url: "aistudio.google.com", icon: "logos:google-gemini",    color: "text-pink-400" },
                  ].map(({ key, label, url, icon, color }) => (
                    <div key={key} className="flex items-center gap-3 text-sm bg-white/[0.03] border border-white/[0.05] rounded-xl px-4 py-3">
                      <Icon icon={icon} width={15} height={15} className={color} />
                      <code className="text-indigo-300 font-mono text-xs">{key}</code>
                      <span className="text-gray-500 text-xs hidden sm:block">— {label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="w-full lg:w-80 shrink-0">
                <div className="bg-[#080810] rounded-2xl border border-gray-700/40 overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-700/40 bg-gray-900/40">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                    <span className="ml-2 text-xs text-gray-500 font-mono">Terminal</span>
                  </div>
                  <div className="p-5 font-mono text-sm space-y-2.5">
                    {[
                      { prompt: "$", cmd: "git clone <repo-url>",           green: false },
                      { prompt: "$", cmd: "cd stackforge && npm install",    green: false },
                      { prompt: "$", cmd: "cp .env.example .env.local",      green: false },
                      { prompt: "#", cmd: "# Add your API keys to .env.local", green: false, dim: true },
                      { prompt: "$", cmd: "npm run dev",                     green: false },
                      { prompt: "✓", cmd: "Ready at localhost:3000",         green: true },
                    ].map(({ prompt, cmd, green, dim }, i) => (
                      <div key={i} className="flex gap-2.5">
                        <span className={green ? "text-emerald-400" : "text-indigo-400"}>{prompt}</span>
                        <span className={green ? "text-emerald-300" : dim ? "text-gray-600" : "text-gray-300"}>{cmd}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-32 px-6 text-center relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-indigo-600/12 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[200px] bg-violet-600/8 rounded-full blur-[80px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <div className="flex justify-center gap-2.5 mb-8">
            {["logos:react", "logos:nextjs-icon", "logos:vue", "logos:svelte-icon", "logos:fastapi-icon", "logos:nestjs"].map((icon) => (
              <div key={icon} className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.07] transition-all hover:scale-110 cursor-default">
                <Icon icon={icon} width={22} height={22} />
              </div>
            ))}
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">
            Ready to forge
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              your next app?
            </span>
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            No sign-up required. Add your API keys and start generating in minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/builder"
              className="group relative flex items-center gap-2 text-white px-8 py-4 rounded-xl text-lg font-bold transition-all hover:scale-105"
            >
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-2xl shadow-indigo-500/30" />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Sparkles size={20} className="relative" />
              <span className="relative">Open StackForge Builder</span>
              <ArrowRight size={18} className="relative group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <p className="text-xs text-gray-600 mt-5">Free forever · MIT License · No account needed</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 text-sm text-gray-600">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Sparkles size={11} className="text-white" />
            </div>
            <span className="font-semibold text-gray-400">StackForge</span>
            <span className="text-gray-700">·</span>
            <span>MIT License</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://github.com" className="hover:text-gray-300 transition-colors flex items-center gap-1.5">
              <Github size={14} /> GitHub
            </a>
            <Link href="/builder" className="hover:text-gray-300 transition-colors">Builder</Link>
            <div className="flex items-center gap-1.5 text-gray-600">
              <Icon icon="simple-icons:anthropic" width={12} />
              <span>+</span>
              <Icon icon="logos:google-gemini" width={12} />
              <span>Powered by Claude &amp; Gemini</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
