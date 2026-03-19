// SERVER-ONLY — never import this in client components
import Anthropic from "@anthropic-ai/sdk";
import type { Framework, ArchitecturePattern } from "@/types/builder";
import { buildSystemPrompt } from "./frameworks";

function makeClient(apiKey?: string) {
  return new Anthropic({ apiKey: apiKey ?? process.env.ANTHROPIC_API_KEY! });
}

// ─── Streaming code generation ────────────────────────────────────────────────
export async function* generateCodeStream(
  prompt: string,
  framework: Framework,
  architecture: ArchitecturePattern,
  apiKey?: string,
  backendFramework?: Framework,
): AsyncGenerator<string> {
  const client = makeClient(apiKey);

  const isDecoupled = !!backendFramework;

  const userMessage = isDecoupled
    ? `Build this application as a decoupled full-stack app: ${prompt}

Generate a complete, production-ready project with:
- /frontend/ — all ${framework.name} frontend files (UI, routing, state, API calls to backend)
- /backend/ — all ${backendFramework!.name} backend files (REST API, models, services, auth)
- /README.md — setup & run instructions for both services
- All config files (package.json for both, tsconfig, etc.)
- Beautiful, modern UI with TailwindCSS
- Proper error handling and validation on both ends
- CORS configured on the backend

Use <img src="[IMAGE_PLACEHOLDER:description of image]" /> for any images that need AI generation.`
    : `Build this application: ${prompt}

Generate a complete, production-ready project with all necessary files.
Include:
- All source files organized by the architecture pattern
- Configuration files (package.json, tsconfig, etc.)
- A beautiful, modern UI with TailwindCSS if applicable
- Proper error handling

Use <img src="[IMAGE_PLACEHOLDER:description of image]" /> for any images that need AI generation.`;

  const stream = (client.messages.stream as Function)({
    model: "claude-opus-4-6",
    max_tokens: 8192,
    thinking: { type: "adaptive" },
    system: buildSystemPrompt(framework, architecture, backendFramework),
    messages: [{ role: "user", content: userMessage }],
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
}

// ─── SVG generation ───────────────────────────────────────────────────────────
export async function generateSVG(
  prompt: string,
  style = "flat",
  colorScheme = "indigo and white",
  apiKey?: string
): Promise<string> {
  const client = makeClient(apiKey);
  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 4096,
    messages: [{
      role: "user",
      content: `Create a professional ${style} SVG illustration for: "${prompt}"
Color scheme: ${colorScheme}
Rules: Return ONLY the SVG code. Use viewBox="0 0 400 400". Make it detailed and beautiful with gradients. Fully self-contained.`,
    }],
  });
  const text = response.content.find(b => b.type === "text")?.text ?? "";
  const match = text.match(/<svg[\s\S]*<\/svg>/);
  return match ? match[0] : text;
}

// ─── 3D scene generation ──────────────────────────────────────────────────────
export async function generate3DScene(prompt: string, apiKey?: string): Promise<string> {
  const client = makeClient(apiKey);
  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 4096,
    messages: [{
      role: "user",
      content: `Create a Three.js 3D scene for: "${prompt}"
Requirements: Complete self-contained HTML file with Three.js CDN, beautiful lighting, smooth animations, OrbitControls, responsive canvas, modern materials. Return ONLY the complete HTML file.`,
    }],
  });
  const text = response.content.find(b => b.type === "text")?.text ?? "";
  const match = text.match(/<!DOCTYPE[\s\S]*<\/html>/i) ?? text.match(/<html[\s\S]*<\/html>/i);
  return match ? match[0] : text;
}
