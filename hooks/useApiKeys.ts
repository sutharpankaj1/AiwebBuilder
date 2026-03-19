"use client";

import { useState, useEffect, useCallback } from "react";

export interface ApiKeys {
  anthropic: string;
  gemini: string;
}

const STORAGE_KEY = "aiwb-user-keys";

export function useApiKeys() {
  const [keys, setKeys] = useState<ApiKeys>({ anthropic: "", gemini: "" });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setKeys(JSON.parse(stored));
    } catch {}
    setLoaded(true);
  }, []);

  const saveKeys = useCallback((next: ApiKeys) => {
    setKeys(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }, []);

  const clearKeys = useCallback(() => {
    setKeys({ anthropic: "", gemini: "" });
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }, []);

  /** Headers to attach to every API request so the server uses user keys */
  const apiHeaders = useCallback((): Record<string, string> => {
    const h: Record<string, string> = {};
    if (keys.anthropic) h["x-anthropic-key"] = keys.anthropic;
    if (keys.gemini) h["x-gemini-key"] = keys.gemini;
    return h;
  }, [keys]);

  return { keys, saveKeys, clearKeys, loaded, apiHeaders };
}
