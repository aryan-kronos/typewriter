import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SettingsProvider } from "@/lib/settings-context";

export const metadata: Metadata = {
  title: "KeyVault — Typing Speed Test",
  description: "A minimalistic, customizable typing test. Track your speed, accuracy, and improve your typing skills.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="serika-dark" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Dancing+Script:wght@700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="antialiased min-h-screen flex flex-col relative"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <SettingsProvider>
          {children}
          
          {/* Watermark / Signature based on user image */}
          <div 
            className="fixed bottom-6 right-8 pointer-events-none select-none flex flex-col items-center z-50 opacity-30 hover:opacity-100 transition-opacity duration-700"
            style={{ 
              fontFamily: "'Dancing Script', cursive", 
              color: "var(--text)",
              textShadow: "0 0 10px var(--text), 0 0 20px var(--text)"
            }}
          >
            <div className="text-3xl -ml-12 mb-[-12px] transform -rotate-3 z-10 relative">The</div>
            <div className="text-5xl transform -rotate-3 border-b border-solid pb-1" style={{ borderColor: "color-mix(in srgb, var(--text) 40%, transparent)" }}>Aryan</div>
          </div>
        </SettingsProvider>
      </body>
    </html>
  );
}
