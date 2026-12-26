import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./theme.css";

export const metadata: Metadata = {
  title: "Meterline Lens | LLM cost optimizer",
  description: "Explore your LLM spend and discover practical ways to reduce it.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en" data-theme="graphite" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("meterline-theme");if(["graphite","obsidian","midnight"].includes(t))document.documentElement.dataset.theme=t}catch(e){}` }}/>
  </head><body>{children}</body></html>;
}
