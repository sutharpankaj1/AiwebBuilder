// Pure utility functions — safe to import in client components (no SDK deps)
import type { GeneratedFile } from "@/types/builder";

const LANG_MAP: Record<string, string> = {
  ts: "typescript", tsx: "typescriptreact", js: "javascript",
  jsx: "javascriptreact", py: "python", html: "html", css: "css",
  json: "json", md: "markdown", vue: "vue", svelte: "svelte",
  rb: "ruby", php: "php", go: "go", sql: "sql",
  yaml: "yaml", yml: "yaml", toml: "toml",
};

export function parseFilesFromOutput(output: string): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const fileRegex = /<file path="([^"]+)">([\s\S]*?)<\/file>/g;
  let match;
  while ((match = fileRegex.exec(output)) !== null) {
    const path = match[1];
    const content = match[2].trim();
    const ext = path.split(".").pop() ?? "txt";
    files.push({ path, content, language: LANG_MAP[ext] ?? "plaintext" });
  }
  return files;
}

export function extractImagePlaceholders(html: string): string[] {
  const found: string[] = [];
  const regex = /\[IMAGE_PLACEHOLDER:([^\]]+)\]/g;
  let m;
  while ((m = regex.exec(html)) !== null) found.push(m[1]);
  return [...new Set(found)];
}
