"use client";

import React from "react";
import { useSettings } from "@/lib/settings-context";

const themes = [
  "serika-dark", "dracula", "nord", "monokai", "tokyo-night",
  "catppuccin", "gruvbox", "solarized-dark", "one-dark", "synthwave",
  "midnight", "serika-light", "paper",
];

export default function Footer() {
  const { settings, updateSettings } = useSettings();

  return (
    <footer className="w-full max-w-5xl mx-auto px-4 py-6 fade-on-focus">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Theme switcher */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <span className="text-xs mr-1" style={{ color: "var(--sub)" }}>theme</span>
          {themes.map((theme) => (
            <button
              key={theme}
              onClick={() => updateSettings({ theme })}
              className="w-4 h-4 rounded-full border-2 transition-transform hover:scale-125"
              style={{
                borderColor: settings.theme === theme ? "var(--text)" : "transparent",
                background: getThemePreviewColor(theme),
              }}
              title={theme}
            />
          ))}
        </div>

        {/* Credits */}
        <div className="text-xs" style={{ color: "var(--sub)" }}>
          <span style={{ color: "var(--main)" }}>keyvault</span> — type faster, type better
        </div>
      </div>
    </footer>
  );
}

function getThemePreviewColor(theme: string): string {
  const colors: Record<string, string> = {
    "serika-dark": "#e2b714",
    "dracula": "#bd93f9",
    "nord": "#88c0d0",
    "monokai": "#a6e22e",
    "tokyo-night": "#7aa2f7",
    "catppuccin": "#cba6f7",
    "gruvbox": "#fabd2f",
    "solarized-dark": "#b58900",
    "one-dark": "#61afef",
    "synthwave": "#ff7edb",
    "midnight": "#a8c7fa",
    "serika-light": "#e2b714",
    "paper": "#444444",
  };
  return colors[theme] || "#666";
}
