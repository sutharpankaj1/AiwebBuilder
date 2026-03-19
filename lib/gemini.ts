// ─── Gemini Image Generation (Imagen 3 via Google AI) ─────────────────────────

const IMAGEN_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict";

export interface ImageGenerationOptions {
  prompt: string;
  style?: "realistic" | "illustration" | "minimalist" | "3d-render" | "watercolor" | "digital-art";
  aspectRatio?: "1:1" | "16:9" | "4:3" | "9:16" | "3:4";
  numberOfImages?: number;
  apiKey?: string;
}

export interface GeneratedImage {
  base64: string;
  mimeType: string;
  prompt: string;
}

function enhancePromptForWeb(prompt: string, style: string): string {
  const styleDescriptions: Record<string, string> = {
    realistic: "photorealistic, high quality, professional photography, sharp focus",
    illustration: "digital illustration, vector art style, clean lines, vibrant colors",
    minimalist: "minimalist design, clean, simple, lots of whitespace, modern aesthetic",
    "3d-render": "3D render, Cinema 4D style, soft shadows, subsurface scattering, studio lighting",
    watercolor: "watercolor painting, soft edges, artistic, flowing colors",
    "digital-art": "digital art, concept art, detailed, professional, creative",
  };
  const styleDesc = styleDescriptions[style] ?? styleDescriptions["illustration"];
  return `${prompt}. ${styleDesc}. Suitable for modern website design, high resolution, web-optimized aesthetic.`;
}

export async function generateImage(options: ImageGenerationOptions): Promise<GeneratedImage> {
  const { prompt, style = "illustration", aspectRatio = "16:9", numberOfImages = 1, apiKey } = options;
  const key = apiKey ?? process.env.GEMINI_API_KEY!;
  const enhancedPrompt = enhancePromptForWeb(prompt, style);

  const response = await fetch(`${IMAGEN_API_URL}?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instances: [{ prompt: enhancedPrompt }],
      parameters: {
        sampleCount: numberOfImages,
        aspectRatio,
        safetyFilterLevel: "BLOCK_SOME",
        personGeneration: "ALLOW_ADULT",
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini image generation failed: ${error}`);
  }

  const data = await response.json();
  const prediction = data.predictions?.[0];
  if (!prediction?.bytesBase64Encoded) throw new Error("No image returned from Gemini");

  return {
    base64: prediction.bytesBase64Encoded,
    mimeType: prediction.mimeType ?? "image/png",
    prompt: enhancedPrompt,
  };
}

export async function generatePageImages(
  imagePlaceholders: string[],
  apiKey?: string
): Promise<Record<string, GeneratedImage>> {
  const results: Record<string, GeneratedImage> = {};
  const chunks: string[][] = [];
  for (let i = 0; i < imagePlaceholders.length; i += 3) {
    chunks.push(imagePlaceholders.slice(i, i + 3));
  }
  for (const chunk of chunks) {
    await Promise.all(
      chunk.map(async (placeholder) => {
        try {
          results[placeholder] = await generateImage({
            prompt: placeholder,
            style: "illustration",
            aspectRatio: "16:9",
            apiKey,
          });
        } catch (err) {
          console.error(`Failed to generate image for: ${placeholder}`, err);
        }
      })
    );
  }
  return results;
}

export function extractImagePlaceholders(html: string): string[] {
  const placeholders: string[] = [];
  const regex = /\[IMAGE_PLACEHOLDER:([^\]]+)\]/g;
  let match;
  while ((match = regex.exec(html)) !== null) placeholders.push(match[1]);
  return [...new Set(placeholders)];
}

export function replacePlaceholdersWithImages(
  html: string,
  images: Record<string, GeneratedImage>
): string {
  let result = html;
  for (const [placeholder, image] of Object.entries(images)) {
    const dataUrl = `data:${image.mimeType};base64,${image.base64}`;
    result = result.replace(
      new RegExp(`\\[IMAGE_PLACEHOLDER:${placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]`, "g"),
      dataUrl
    );
  }
  return result;
}
