import { NextResponse, NextRequest } from "next/server";

/** Returns the effective API key: user-supplied header > env var. */
export function resolveKey(
  req: NextRequest,
  headerName: string,
  envVar: string | undefined
): string | undefined {
  return req.headers.get(headerName) || envVar || undefined;
}

/** Returns a 503 response if no key is available, else null. */
export function requireKey(key: string | undefined, service: string) {
  if (!key) {
    return NextResponse.json(
      {
        error: `${service} API key is not configured.`,
        hint: `Add ${service === "Claude" ? "ANTHROPIC_API_KEY" : "GEMINI_API_KEY"} to your .env.local file, or enter your own key in Settings.`,
        docs: service === "Claude"
          ? "https://console.anthropic.com/settings/keys"
          : "https://aistudio.google.com/app/apikey",
      },
      { status: 503 }
    );
  }
  return null;
}
