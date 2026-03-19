import { NextRequest, NextResponse } from "next/server";
import { resolveKey, requireKey } from "@/lib/api-guard";
import { generateSVG, generate3DScene } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const apiKey = resolveKey(req, "x-anthropic-key", process.env.ANTHROPIC_API_KEY);
  const guard = requireKey(apiKey, "Claude");
  if (guard) return guard;

  let body: { prompt?: string; style?: string; colorScheme?: string; type?: "svg" | "3d" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.prompt) return NextResponse.json({ error: "prompt is required" }, { status: 400 });

  try {
    if (body.type === "3d") {
      const content = await generate3DScene(body.prompt, apiKey);
      return NextResponse.json({ content, type: "3d" });
    }
    const content = await generateSVG(body.prompt, body.style, body.colorScheme, apiKey);
    return NextResponse.json({ content, type: "svg" });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Generation failed" }, { status: 500 });
  }
}
