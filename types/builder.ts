// ─── Framework & Architecture Types ───────────────────────────────────────────

export type FrameworkCategory = "frontend" | "backend" | "fullstack" | "mobile";

export type BuildMode = "website" | "fullstack" | "custom";

export interface Framework {
  id: string;
  name: string;
  category: FrameworkCategory;
  language: string;
  icon: string;
  description: string;
  features: string[];
}

export type ArchitecturePattern =
  | "mvc"
  | "clean"
  | "microservices"
  | "jamstack"
  | "serverless"
  | "monolith"
  | "hexagonal";

export interface Architecture {
  id: ArchitecturePattern;
  name: string;
  description: string;
  modes: BuildMode[]; // which build modes support this architecture
}

// ─── Builder State ─────────────────────────────────────────────────────────────

export type AssetType = "image" | "svg" | "3d-scene";

export interface GeneratedAsset {
  id: string;
  type: AssetType;
  prompt: string;
  content: string; // base64 for images, raw for SVG/3D code
  filename: string;
}

export interface BuilderProject {
  id: string;
  name: string;
  prompt: string;
  framework: Framework;
  backendFramework?: Framework;
  architecture: ArchitecturePattern;
  buildMode: BuildMode;
  files: GeneratedFile[];
  assets: GeneratedAsset[];
  createdAt: string;
}

export interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

// ─── API Request/Response ──────────────────────────────────────────────────────

export interface GenerateCodeRequest {
  prompt: string;
  framework: Framework;
  backendFramework?: Framework; // only for "custom" build mode
  architecture: ArchitecturePattern;
  buildMode: BuildMode;
  additionalContext?: string;
}

export interface GenerateImageRequest {
  prompt: string;
  style?: "realistic" | "illustration" | "minimalist" | "3d-render";
  aspectRatio?: "1:1" | "16:9" | "4:3" | "9:16";
}

export interface GenerateSVGRequest {
  prompt: string;
  style?: "flat" | "outline" | "filled" | "gradient";
  colorScheme?: string;
}

export interface StreamChunk {
  type: "file_start" | "file_content" | "file_end" | "done" | "error";
  filename?: string;
  content?: string;
  error?: string;
}
