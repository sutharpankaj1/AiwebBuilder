import { NextRequest, NextResponse } from "next/server";
import { resolveKey, requireKey } from "@/lib/api-guard";
import { generateImage, generatePageImages } from "@/lib/gemini";
import type { GenerateImageRequest } from "@/types/builder";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const apiKey = resolveKey(req, "x-gemini-key", process.env.GEMINI_API_KEY);
  const guard = requireKey(apiKey, "Gemini");
  if (guard) return guard;

  let body: GenerateImageRequest & { placeholders?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Batch mode
  if (body.placeholders?.length) {
    try {
      const images = await generatePageImages(body.placeholders, apiKey);
      const result: Record<string, { dataUrl: string }> = {};
      for (const [key, img] of Object.entries(images)) {
        result[key] = { dataUrl: `data:${img.mimeType};base64,${img.base64}` };
      }
      return NextResponse.json({ images: result });
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : "Batch image generation failed" }, { status: 500 });
    }
  }

  // Single image
  if (!body.prompt) return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  try {
    const image = await generateImage({ prompt: body.prompt, style: body.style, aspectRatio: body.aspectRatio, apiKey });
    return NextResponse.json({ dataUrl: `data:${image.mimeType};base64,${image.base64}`, prompt: image.prompt });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Image generation failed" }, { status: 500 });
  }
}
