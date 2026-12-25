import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./workspace.css";
import "./reports.css";

export const metadata: Metadata = {
  title: "Meterline Lens | LLM cost optimizer",
  description: "Explore your LLM spend and discover practical ways to reduce it.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
