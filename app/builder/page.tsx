import type { Metadata } from "next";
import WebBuilder from "@/components/builder/WebBuilder";

export const metadata: Metadata = {
  title: "Builder — StackForge",
};

export default function BuilderPage() {
  return <WebBuilder />;
}
