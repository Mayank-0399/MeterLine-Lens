import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./theme.css";

const instrumentSans = localFont({
  src: "./fonts/instrument-sans-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-instrument",
});

const familjenGrotesk = localFont({
  src: "./fonts/familjen-grotesk-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-display-family",
});

export const metadata: Metadata = {
  title: "Meterline Lens | LLM cost optimizer",
  description: "Explore your LLM spend and discover practical ways to reduce it.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="obsidian"
      className={`${instrumentSans.variable} ${familjenGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("meterline-theme");if(["obsidian","graphite","midnight"].includes(t))document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
