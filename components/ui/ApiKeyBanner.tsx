"use client";

import { AlertTriangle, ExternalLink, X, CheckCircle2 } from "lucide-react";
import { useState } from "react";

interface ServiceStatus {
  claude: boolean;
  gemini: boolean;
}

interface Props {
  status: ServiceStatus;
}

export default function ApiKeyBanner({ status }: Props) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const allGood = status.claude && status.gemini;
  if (allGood) return null;

  const missing = [
    !status.claude && { key: "ANTHROPIC_API_KEY", service: "Claude (code generation)", url: "https://console.anthropic.com" },
    !status.gemini && { key: "GEMINI_API_KEY", service: "Gemini Imagen 3 (images)", url: "https://aistudio.google.com/app/apikey" },
  ].filter(Boolean) as { key: string; service: string; url: string }[];

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-start gap-3">
        <AlertTriangle size={16} className="text-amber-400 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-amber-300 mb-1">
            {missing.length === 2 ? "No API keys configured — running in demo mode" : "Partial setup — some features disabled"}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {missing.map(({ key, service, url }) => (
              <span key={key} className="text-xs text-amber-400/80 flex items-center gap-1">
                <span className="font-mono bg-amber-500/10 px-1 rounded">{key}</span>
                <span className="text-amber-500/60">for {service}</span>
                <a href={url} target="_blank" rel="noopener noreferrer"
                  className="underline text-amber-400 hover:text-amber-300 flex items-center gap-0.5">
                  Get key <ExternalLink size={10} />
                </a>
              </span>
            ))}
          </div>
          <p className="text-xs text-amber-500/60 mt-1">
            Add keys to <code className="bg-amber-500/10 px-1 rounded">.env.local</code> and restart the dev server.
          </p>
        </div>
        <button onClick={() => setDismissed(true)} className="text-amber-500/60 hover:text-amber-300 transition-colors">
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

export function ServiceBadges({ status }: Props) {
  return (
    <div className="flex items-center gap-2">
      {[
        { ok: status.claude, label: "Claude" },
        { ok: status.gemini, label: "Gemini" },
      ].map(({ ok, label }) => (
        <div key={label} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full border ${ok
          ? "text-green-400 bg-green-500/10 border-green-500/20"
          : "text-gray-500 bg-gray-800 border-gray-700"}`}>
          <CheckCircle2 size={10} />
          {label}
        </div>
      ))}
    </div>
  );
}
