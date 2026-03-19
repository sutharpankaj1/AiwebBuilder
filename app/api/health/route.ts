import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  // Env keys
  const envClaude = !!process.env.ANTHROPIC_API_KEY;
  const envGemini = !!process.env.GEMINI_API_KEY;

  // User-supplied keys from headers (client passes these to check combined availability)
  const userClaude = !!req.headers.get("x-anthropic-key");
  const userGemini = !!req.headers.get("x-gemini-key");

  const claude = envClaude || userClaude;
  const gemini = envGemini || userGemini;

  return NextResponse.json({
    claude,
    gemini,
    demo: !claude && !gemini,
    partial: (claude && !gemini) || (!claude && gemini),
    // Tell the client which source each key came from
    claudeSource: userClaude ? "user" : envClaude ? "env" : null,
    geminiSource: userGemini ? "user" : envGemini ? "env" : null,
  });
}
