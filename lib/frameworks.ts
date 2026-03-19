import type { Framework, Architecture, ArchitecturePattern, BuildMode } from "@/types/builder";

// ─── Frontend Frameworks ───────────────────────────────────────────────────────
export const FRONTEND_FRAMEWORKS: Framework[] = [
  { id: "react",   name: "React",      category: "frontend", language: "TypeScript", icon: "logos:react",        description: "Component-based UI library by Meta",       features: ["Hooks", "Context API", "Vite", "TailwindCSS"] },
  { id: "vue",     name: "Vue 3",      category: "frontend", language: "TypeScript", icon: "logos:vue",          description: "Progressive JavaScript framework",          features: ["Composition API", "Pinia", "Vite", "TailwindCSS"] },
  { id: "angular", name: "Angular",    category: "frontend", language: "TypeScript", icon: "logos:angular-icon", description: "Enterprise-grade platform by Google",       features: ["Standalone Components", "Signals", "Angular Material"] },
  { id: "svelte",  name: "Svelte",     category: "frontend", language: "TypeScript", icon: "logos:svelte-icon",  description: "Compiler-first reactive framework",         features: ["No Virtual DOM", "Built-in animations", "Stores"] },
  { id: "astro-fe",name: "Astro",      category: "frontend", language: "TypeScript", icon: "logos:astro-icon",   description: "Islands architecture for content sites",    features: ["Zero JS by default", "Islands", "MDX", "SSG"] },
  { id: "vanilla", name: "Vanilla JS", category: "frontend", language: "JavaScript", icon: "logos:javascript",   description: "Pure web standards — no framework",         features: ["Web Components", "CSS Grid", "ES Modules"] },
];

// ─── Backend Frameworks ────────────────────────────────────────────────────────
export const BACKEND_FRAMEWORKS: Framework[] = [
  { id: "nestjs",  name: "NestJS",         category: "backend", language: "TypeScript", icon: "logos:nestjs",              description: "Scalable Node.js framework",            features: ["Decorators", "DI Container", "OpenAPI", "Prisma ORM"] },
  { id: "express", name: "Express.js",     category: "backend", language: "TypeScript", icon: "skill-icons:expressjs-dark", description: "Fast, minimalist Node.js framework",    features: ["REST API", "Middleware", "JWT Auth", "Prisma ORM"] },
  { id: "fastapi", name: "FastAPI",        category: "backend", language: "Python",     icon: "logos:fastapi-icon",        description: "Modern, fast Python API framework",     features: ["Auto OpenAPI", "Pydantic", "Async", "SQLAlchemy"] },
  { id: "django",  name: "Django",         category: "backend", language: "Python",     icon: "logos:django-icon",         description: "Batteries-included Python framework",   features: ["ORM", "Admin Panel", "DRF", "Authentication"] },
  { id: "laravel", name: "Laravel",        category: "backend", language: "PHP",        icon: "logos:laravel",             description: "Elegant PHP web framework",             features: ["Eloquent ORM", "Blade Templates", "Artisan CLI", "Queues"] },
  { id: "rails",   name: "Ruby on Rails",  category: "backend", language: "Ruby",       icon: "logos:rails",               description: "Convention over configuration",         features: ["ActiveRecord", "Action Mailer", "Turbo", "Devise Auth"] },
];

// ─── Full-Stack Frameworks ─────────────────────────────────────────────────────
export const FULLSTACK_FRAMEWORKS: Framework[] = [
  { id: "nextjs",    name: "Next.js 15", category: "fullstack", language: "TypeScript", icon: "logos:nextjs-icon",  description: "React framework with App Router & API routes", features: ["App Router", "Server Actions", "Edge Runtime", "Prisma"] },
  { id: "nuxt",      name: "Nuxt 3",     category: "fullstack", language: "TypeScript", icon: "logos:nuxt-icon",    description: "Vue-based full-stack framework",                features: ["Auto-imports", "Server Routes", "Nitro", "Pinia"] },
  { id: "remix",     name: "Remix",      category: "fullstack", language: "TypeScript", icon: "logos:remix-icon",   description: "Full-stack React with loaders & actions",       features: ["Loaders/Actions", "Progressive Enhancement", "Nested Routes"] },
  { id: "sveltekit", name: "SvelteKit",  category: "fullstack", language: "TypeScript", icon: "logos:svelte-icon",  description: "Full-stack Svelte framework",                   features: ["File-based Routing", "Server Load", "Form Actions"] },
  { id: "t3",        name: "T3 Stack",   category: "fullstack", language: "TypeScript", icon: "logos:trpc",         description: "Next.js + tRPC + Prisma + NextAuth",            features: ["tRPC", "Prisma", "NextAuth", "TailwindCSS", "Zod"] },
  { id: "astro",     name: "Astro",      category: "fullstack", language: "TypeScript", icon: "logos:astro-icon",   description: "Content-first with server-side capabilities",   features: ["Islands", "Content Collections", "SSG/SSR", "API Routes"] },
];

export const ALL_FRAMEWORKS = [...FRONTEND_FRAMEWORKS, ...BACKEND_FRAMEWORKS, ...FULLSTACK_FRAMEWORKS];

// ─── Architecture Patterns (with mode support) ─────────────────────────────────
export const ARCHITECTURES: Architecture[] = [
  { id: "jamstack",      name: "JAMstack",       description: "JS + APIs + Markup",       modes: ["website", "fullstack"] },
  { id: "mvc",           name: "MVC",             description: "Model-View-Controller",    modes: ["website", "fullstack", "custom"] },
  { id: "clean",         name: "Clean",           description: "Domain-driven layers",     modes: ["fullstack", "custom"] },
  { id: "monolith",      name: "Monolith",        description: "Single deployable unit",   modes: ["website", "fullstack", "custom"] },
  { id: "serverless",    name: "Serverless",      description: "Function-based deploy",    modes: ["fullstack"] },
  { id: "microservices", name: "Microservices",   description: "Independent services",     modes: ["custom"] },
  { id: "hexagonal",     name: "Hexagonal",       description: "Ports & Adapters pattern", modes: ["custom"] },
];

export function getArchitecturesForMode(mode: BuildMode): Architecture[] {
  return ARCHITECTURES.filter(a => a.modes.includes(mode));
}

// ─── System Prompt ─────────────────────────────────────────────────────────────
export function buildSystemPrompt(
  framework: Framework,
  architecture: ArchitecturePattern,
  backendFramework?: Framework
): string {
  const arch = ARCHITECTURES.find(a => a.id === architecture);

  // Decoupled stack: frontend + backend in separate folders
  if (backendFramework) {
    return `You are an expert full-stack developer building a decoupled web application.

FRONTEND: ${framework.name} (${framework.language})
  Features: ${framework.features.join(", ")}

BACKEND: ${backendFramework.name} (${backendFramework.language})
  Features: ${backendFramework.features.join(", ")}

ARCHITECTURE: ${arch?.name} — ${arch?.description}

CRITICAL OUTPUT RULES:
1. Generate ALL frontend files under a /frontend/ folder prefix
2. Generate ALL backend files under a /backend/ folder prefix
3. Every file must be complete and runnable — never truncate
4. Frontend should call backend API (default: http://localhost:4000/api)
5. Backend should expose RESTful API endpoints with CORS enabled
6. Use TailwindCSS for frontend styling
7. Use <img src="[IMAGE_PLACEHOLDER:description]" /> for any images needing AI generation
8. Include README.md with setup instructions for both services

FILE FORMAT:
<file path="frontend/src/App.tsx">
...complete file content...
</file>

<file path="backend/src/main.ts">
...complete file content...
</file>`;
  }

  // Single framework (website or full-stack)
  return `You are an expert ${framework.language} developer specializing in ${framework.name}.
You build production-quality, modern web applications using ${framework.name} with ${arch?.name} architecture.

FRAMEWORK: ${framework.name} (${framework.category})
LANGUAGE: ${framework.language}
ARCHITECTURE: ${arch?.name} — ${arch?.description}
KEY FEATURES: ${framework.features.join(", ")}

OUTPUT RULES:
1. Output complete, runnable files — never truncate
2. Use modern ${framework.language} best practices
3. Use TailwindCSS for styling
4. For images use <img src="[IMAGE_PLACEHOLDER:description of image]" />
5. Write inline SVGs directly
6. For 3D use Three.js

FILE FORMAT:
<file path="relative/path/file.ext">
CONTENT
</file>`;
}
