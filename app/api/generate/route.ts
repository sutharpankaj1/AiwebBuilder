import { NextRequest } from "next/server";
import { resolveKey, requireKey } from "@/lib/api-guard";
import { generateCodeStream } from "@/lib/claude";
import type { GenerateCodeRequest } from "@/types/builder";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const apiKey = resolveKey(req, "x-anthropic-key", process.env.ANTHROPIC_API_KEY);
  const guard = requireKey(apiKey, "Claude");
  if (guard) return guard;

  let body: GenerateCodeRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400 });
  }

  const { prompt, framework, architecture, backendFramework } = body;
  if (!prompt || !framework || !architecture) {
    return new Response(JSON.stringify({ error: "prompt, framework and architecture are required" }), { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of generateCodeStream(prompt, framework, architecture, apiKey, backendFramework)) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Generation failed";
        controller.enqueue(encoder.encode(`\n\n<!-- ERROR: ${msg} -->`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
