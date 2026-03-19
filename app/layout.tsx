import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "StackForge — AI Web Builder", template: "%s — StackForge" },
  description:
    "StackForge: Build complete web applications with AI. Select your framework, describe your app, and get production-ready code with AI-generated images, SVGs, and 3D scenes in seconds.",
  keywords: ["StackForge", "AI web builder", "Claude", "Gemini", "code generation", "open source", "Next.js", "full-stack"],
  openGraph: {
    title: "StackForge — AI Web Builder",
    description: "Forge full-stack apps with Claude + Gemini in seconds. 16 frameworks, real-time streaming, zero setup.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-gray-950 text-white antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
