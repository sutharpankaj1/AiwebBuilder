"use client";

import { AlertCircle, X, ExternalLink } from "lucide-react";

interface Props {
  message: string;
  hint?: string;
  docs?: string;
  onClose: () => void;
}

export default function ErrorToast({ message, hint, docs, onClose }: Props) {
  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full bg-gray-900 border border-red-500/30 rounded-2xl p-4 shadow-2xl shadow-red-500/10 animate-in slide-in-from-bottom-2">
      <div className="flex gap-3">
        <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-red-300">{message}</p>
          {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
          {docs && (
            <a href={docs} target="_blank" rel="noopener noreferrer"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mt-1.5">
              Get API key <ExternalLink size={10} />
            </a>
          )}
        </div>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-300 transition-colors">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
