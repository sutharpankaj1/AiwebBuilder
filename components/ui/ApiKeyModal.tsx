"use client";

import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import { clsx } from "clsx";
import type { ApiKeys } from "@/hooks/useApiKeys";

interface Props {
  open: boolean;
  onClose: () => void;
  initialKeys: ApiKeys;
  onSave: (keys: ApiKeys) => void;
  onClear: () => void;
}

interface KeyFieldProps {
  id: string;
  label: string;
  icon: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  docsUrl: string;
  docsLabel: string;
  color: string;
}

function KeyField({ id, label, icon, placeholder, value, onChange, docsUrl, docsLabel, color }: KeyFieldProps) {
  const [show, setShow] = useState(false);
  const hasKey = value.trim().length > 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-gray-200">
          <Icon icon={icon} width={16} className={color} />
          {label}
        </label>
        {hasKey ? (
          <span className="flex items-center gap-1 text-[11px] text-emerald-400">
            <Icon icon="mdi:check-circle" width={12} />
            Key saved
          </span>
        ) : (
          <a href={docsUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors">
            Get key
            <Icon icon="mdi:external-link" width={11} />
          </a>
        )}
      </div>

      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          className={clsx(
            "w-full bg-[#0d0d0d] border rounded-xl px-3.5 py-2.5 text-sm font-mono pr-10 outline-none transition-all",
            "placeholder-gray-700 text-gray-200",
            hasKey
              ? "border-emerald-500/40 focus:border-emerald-400/60"
              : "border-[#2a2a2a] focus:border-indigo-500/50"
          )}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors"
          tabIndex={-1}
        >
          <Icon icon={show ? "mdi:eye-off" : "mdi:eye"} width={16} />
        </button>
      </div>

      {!hasKey && (
        <p className="text-[11px] text-gray-600">
          Get your free key at{" "}
          <a href={docsUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:text-indigo-400">
            {docsLabel}
          </a>
        </p>
      )}
    </div>
  );
}

export default function ApiKeyModal({ open, onClose, initialKeys, onSave, onClear }: Props) {
  const [draft, setDraft] = useState<ApiKeys>(initialKeys);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Sync when modal opens
  useEffect(() => {
    if (open) setDraft(initialKeys);
  }, [open, initialKeys]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const hasAny = draft.anthropic.trim() || draft.gemini.trim();

  return (
    <div
      ref={overlayRef}
      onClick={e => { if (e.target === overlayRef.current) onClose(); }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
    >
      <div className="w-full max-w-md bg-[#0d0d10] border border-[#1e1e28] rounded-2xl shadow-2xl shadow-black/60 overflow-hidden ring-1 ring-white/[0.04]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1a1a] bg-[#0a0a0c]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/25 flex items-center justify-center">
              <Icon icon="mdi:key-variant" width={16} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">API Keys</h2>
              <p className="text-[11px] text-gray-600">Stored locally · Never shared</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-[#1a1a1a] transition-all">
            <Icon icon="mdi:close" width={16} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 flex flex-col gap-5">
          {/* Security notice */}
          <div className="flex items-start gap-2.5 bg-amber-500/5 border border-amber-500/20 rounded-xl px-3.5 py-3">
            <Icon icon="mdi:shield-lock" width={15} className="text-amber-400 mt-0.5 shrink-0" />
            <p className="text-[11px] text-amber-300/80 leading-relaxed">
              Keys are stored only in your browser's localStorage and sent exclusively to this app's own API endpoints. They are never logged or shared.
            </p>
          </div>

          {/* Claude key */}
          <KeyField
            id="anthropic-key"
            label="Anthropic (Claude)"
            icon="simple-icons:anthropic"
            placeholder="sk-ant-api03-..."
            value={draft.anthropic}
            onChange={v => setDraft(d => ({ ...d, anthropic: v }))}
            docsUrl="https://console.anthropic.com/settings/keys"
            docsLabel="console.anthropic.com"
            color="text-indigo-400"
          />

          {/* Gemini key */}
          <KeyField
            id="gemini-key"
            label="Google Gemini (Imagen 3)"
            icon="logos:google-gemini"
            placeholder="AIza..."
            value={draft.gemini}
            onChange={v => setDraft(d => ({ ...d, gemini: v }))}
            docsUrl="https://aistudio.google.com/app/apikey"
            docsLabel="aistudio.google.com"
            color="text-pink-400"
          />

          {/* What happens without keys */}
          <div className="flex items-start gap-2 text-[11px] text-gray-600">
            <Icon icon="mdi:information-outline" width={13} className="mt-0.5 shrink-0" />
            <span>Without keys, the app uses server-configured keys (if any). With your own keys, all costs go to your accounts.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-[#1a1a1a] bg-[#080810]">
          <button
            onClick={() => { onClear(); setDraft({ anthropic: "", gemini: "" }); }}
            className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-red-400 transition-colors"
          >
            <Icon icon="mdi:trash-can-outline" width={14} />
            Clear all keys
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-xs text-gray-400 hover:text-white rounded-lg border border-[#2a2a2a] hover:border-[#3a3a3a] transition-all">
              Cancel
            </button>
            <button
              onClick={() => { onSave(draft); onClose(); }}
              disabled={!hasAny}
              className={clsx(
                "flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all",
                hasAny
                  ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                  : "bg-[#1a1a1a] text-gray-600 cursor-not-allowed"
              )}
            >
              <Icon icon="mdi:content-save" width={13} />
              Save Keys
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
