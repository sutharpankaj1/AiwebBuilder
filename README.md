# StackForge — AI Web Builder

**Forge full-stack web apps with AI in seconds.**

Claude Opus 4.6 streams production-ready code · Gemini Imagen 3 generates images · Live preview included

[![License: MIT](https://img.shields.io/badge/License-MIT-violet.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![Claude](https://img.shields.io/badge/Claude-Opus%204.6-indigo?logo=anthropic)](https://anthropic.com)
[![Gemini](https://img.shields.io/badge/Gemini-Imagen%203-pink?logo=google)](https://ai.google.dev)

---

## What is StackForge?

StackForge is an open-source AI web builder that turns your description into a complete, production-ready project. You pick the stack, describe what to build, and watch Claude stream every file in real time — with images, SVGs, and 3D scenes generated automatically.

No sign-up. No account. Just your API keys and a prompt.

---

## Features

| | Feature | Details |
| --- | --- | --- |
| ⚡ | **3 Build Modes** | Website (frontend), Full-Stack (single framework), Custom Stack (separate frontend + backend) |
| 🤖 | **Claude Opus 4.6** | Streams complete multi-file projects with proper architecture, never truncated |
| 🎨 | **Gemini Imagen 3** | Auto-generates hero images and replaces `[IMAGE_PLACEHOLDER]` tags in code |
| ✏️ | **SVG Illustrations** | Claude draws detailed, animated inline SVG artwork on demand |
| 🧊 | **Three.js 3D Scenes** | Interactive WebGL scenes generated with lighting, animation, and OrbitControls |
| 🖥️ | **Live Preview** | Sandboxed iframe with desktop / tablet / mobile viewport switching |
| 📝 | **Editable Code** | Monaco Editor (same as VS Code) — edit generated files directly in the browser |
| 📦 | **Export ZIP** | Download your complete project with all source files and assets |
| 🔑 | **Bring Your Own Keys** | API keys stored only in your browser — never logged or shared |

---

## Build Modes

StackForge understands three distinct ways to build:

### Website — Frontend only

For sites that don't need a backend server. Pick a frontend framework and generate.

```text
React · Vue 3 · Angular · Svelte · Astro · Vanilla JS
```

Best for: landing pages, portfolios, dashboards, SPAs, marketing sites.

---

### Full-Stack — Single framework

One framework that handles both frontend and backend (API routes, server actions, etc.).

```text
Next.js 15 · Nuxt 3 · Remix · SvelteKit · T3 Stack · Astro
```

Best for: SaaS apps, e-commerce, blogs, admin panels.

---

### Custom Stack — Frontend + Backend (separate)

Pick a frontend framework **and** a backend framework. Claude generates both under `/frontend/` and `/backend/` folders, with the frontend wired to call the backend API.

```text
Frontend:  React · Vue 3 · Angular · Svelte · Astro · Vanilla JS
Backend:   NestJS · Express.js · FastAPI · Django · Laravel · Ruby on Rails
```

Best for: inventory systems, mobile backends, microservices, enterprise apps where frontend and backend are deployed separately.

**Example:** "React + NestJS inventory management system" generates:

- `/frontend/` — React app with API calls to `localhost:4000`
- `/backend/` — NestJS REST API with Prisma, JWT auth, CORS configured

---

## Architecture Patterns

Availability depends on the build mode selected.

| Pattern | Description | Modes |
| --- | --- | --- |
| **MVC** | Model-View-Controller | Website, Full-Stack, Custom |
| **Clean** | Domain-driven layers | Full-Stack, Custom |
| **JAMstack** | JS + APIs + Markup | Website, Full-Stack |
| **Monolith** | Single deployable unit | Website, Full-Stack, Custom |
| **Serverless** | Function-based deploy | Full-Stack |
| **Microservices** | Independent services | Custom only |
| **Hexagonal** | Ports & Adapters | Custom only |

---

## Quick Start

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/settings/keys) (required)
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) (optional — for image generation)

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/your-username/stackforge
cd stackforge

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required — Claude Opus 4.6 (code, SVG, 3D)
ANTHROPIC_API_KEY=sk-ant-api03-...

# Optional — Gemini Imagen 3 (image generation)
GEMINI_API_KEY=AIza...
```

```bash
# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Open Builder**.

---

## Using Your Own Keys in the Browser

You don't need server environment variables. Enter your keys directly in the builder UI:

1. Click the **key icon** in the top-right of the builder
2. Paste your Anthropic and/or Gemini API keys
3. Keys are saved to `localStorage` — only your browser has them
4. All API calls go through this app's own backend routes — keys are never exposed to third parties

---

## Project Structure

```text
stackforge/
├── app/
│   ├── page.tsx                     # Landing page
│   ├── layout.tsx                   # Root layout + metadata
│   ├── globals.css
│   └── api/
│       ├── generate/route.ts        # Claude streaming code generation
│       ├── generate-image/route.ts  # Gemini Imagen 3 image generation
│       ├── generate-svg/route.ts    # Claude SVG + Three.js 3D generation
│       └── health/route.ts          # API key availability check
│
├── components/
│   ├── builder/
│   │   ├── WebBuilder.tsx           # Main orchestrator — all state lives here
│   │   ├── FrameworkSelector.tsx    # Build mode + framework + architecture picker
│   │   ├── LivePreview.tsx          # Sandboxed iframe preview
│   │   ├── CodePanel.tsx            # Monaco Editor with file tree + search
│   │   └── AssetPanel.tsx           # Image / SVG / 3D asset management
│   └── ui/
│       ├── ApiKeyModal.tsx          # API key entry modal
│       ├── ApiKeyBanner.tsx         # Top banner when no keys configured
│       └── ErrorToast.tsx           # Error notification
│
├── lib/
│   ├── claude.ts                    # SERVER ONLY — Anthropic SDK integration
│   ├── gemini.ts                    # SERVER ONLY — Google Generative AI integration
│   ├── frameworks.ts                # Framework definitions, architecture list, system prompts
│   ├── parse-utils.ts               # Parse generated files from Claude output
│   └── api-guard.ts                 # API key resolution + 503 guard
│
├── hooks/
│   └── useApiKeys.ts                # localStorage API key management
│
├── types/
│   └── builder.ts                   # All TypeScript interfaces and types
│
├── .env.example                     # Environment variable template
├── tailwind.config.ts
├── next.config.ts
└── tsconfig.json
```

---

## How It Works

```text
User selects build mode + framework(s) + architecture
                    │
                    ▼
         Describes app in prompt
                    │
                    ▼
    POST /api/generate  (streaming)
                    │
         Claude Opus 4.6 streams
         complete source files
                    │
         ┌──────────┴──────────┐
         │                     │
    Single framework      Custom Stack
    (one folder)          /frontend/ + /backend/
                    │
                    ▼
    Parser extracts <file path="..."> blocks
                    │
         ┌──────────┴──────────┐
         │                     │
  [IMAGE_PLACEHOLDER]    No placeholders
    found in HTML               │
         │                      ▼
         ▼               Live Preview ready
  POST /api/generate-image
  Gemini Imagen 3 generates
  photorealistic images,
  placeholders replaced in HTML
                    │
                    ▼
    Live Preview  (sandboxed iframe)
    Code tab      (Monaco Editor — editable)
    Assets tab    (images, SVGs, 3D scenes)
                    │
                    ▼
         Export as ZIP — ready to deploy
```

---

## API Routes

| Route | Method | Description |
| --- | --- | --- |
| `/api/generate` | POST | Streams Claude code generation. Accepts `framework`, `backendFramework?`, `architecture`, `buildMode`, `prompt`. |
| `/api/generate-image` | POST | Calls Gemini Imagen 3. Accepts `prompt` or `placeholders[]` for batch generation. |
| `/api/generate-svg` | POST | Claude generates SVG illustration or Three.js 3D HTML. Accepts `type: "svg"` or `"3d"`. |
| `/api/health` | GET | Returns `{ claude, gemini, claudeSource, geminiSource }` — checks env vars and user-supplied headers. |

---

## Tech Stack

| Layer | Technology | Version |
| --- | --- | --- |
| Framework | Next.js (App Router) | 16 |
| Language | TypeScript | 5 |
| UI | React | 19 |
| Styling | TailwindCSS | 3.4 |
| Code Editor | Monaco Editor | 4.6 |
| Icons | Lucide React + Iconify | — |
| Animations | Framer Motion | 11 |
| 3D | Three.js | 0.165 |
| Export | JSZip | 3.10 |
| AI — Code | Anthropic Claude Opus 4.6 | `claude-opus-4-6` |
| AI — Images | Google Gemini Imagen 3 | `imagen-3.0-generate-002` |

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | For code/SVG/3D | Get one at [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| `GEMINI_API_KEY` | For images | Get one at [aistudio.google.com](https://aistudio.google.com/app/apikey) |

Both are optional at the server level — users can supply their own keys via the browser UI. At least one must be available (server or user) for generation to work.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Cmd + Enter` / `Ctrl + Enter` | Generate / Forge |
| `Escape` | Close modals |

---

## Contributing

Contributions are welcome!

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Make your changes
4. Commit: `git commit -m "feat: add your feature"`
5. Push and open a Pull Request

### Ideas for contributions

- [ ] Project history (save/load from localStorage)
- [ ] Prompt templates library
- [ ] Deploy to Vercel / Netlify buttons in export
- [ ] Dark/light mode toggle inside the preview iframe
- [ ] More framework support (Hono, Bun, Elysia, Solid.js)
- [ ] Generated test files

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.

---

Built with [Claude Opus 4.6](https://anthropic.com) + [Gemini Imagen 3](https://ai.google.dev) · Open Source · MIT License
