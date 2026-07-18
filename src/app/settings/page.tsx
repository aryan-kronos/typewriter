"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useSettings } from "@/lib/settings-context";

const themes = [
  { id: "serika-dark", name: "Serika Dark" },
  { id: "dracula", name: "Dracula" },
  { id: "nord", name: "Nord" },
  { id: "monokai", name: "Monokai" },
  { id: "tokyo-night", name: "Tokyo Night" },
  { id: "catppuccin", name: "Catppuccin" },
  { id: "gruvbox", name: "Gruvbox" },
  { id: "solarized-dark", name: "Solarized Dark" },
  { id: "one-dark", name: "One Dark" },
  { id: "synthwave", name: "Synthwave" },
  { id: "midnight", name: "Midnight" },
  { id: "serika-light", name: "Serika Light" },
  { id: "paper", name: "Paper" },
];

function SettingGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-bold mb-4" style={{ color: "var(--main)" }}>
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 border-b" style={{ borderColor: "var(--sub-alt)" }}>
      <div>
        <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{label}</div>
        {description && <div className="text-xs mt-0.5" style={{ color: "var(--sub)" }}>{description}</div>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

function ToggleButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-10 h-5 rounded-full relative transition-colors"
      style={{ background: active ? "var(--main)" : "var(--sub-alt)" }}
    >
      <span
        className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
        style={{
          background: active ? "var(--bg)" : "var(--sub)",
          left: active ? "calc(100% - 18px)" : "2px",
        }}
      />
    </button>
  );
}

function SelectButtons({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          className="px-2.5 py-1 rounded text-xs font-medium transition-colors"
          style={{
            background: value === opt.value ? "var(--main)" : "var(--sub-alt)",
            color: value === opt.value ? "var(--bg)" : "var(--sub)",
          }}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useSettings();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8" style={{ color: "var(--text)" }}>Settings</h1>

        <SettingGroup title="Theme">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => updateSettings({ theme: theme.id })}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all border"
                style={{
                  background: settings.theme === theme.id ? "var(--sub-alt)" : "transparent",
                  borderColor: settings.theme === theme.id ? "var(--main)" : "var(--sub-alt)",
                  color: settings.theme === theme.id ? "var(--main)" : "var(--sub)",
                }}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: getThemeColor(theme.id) }}
                />
                {theme.name}
              </button>
            ))}
          </div>
        </SettingGroup>

        <SettingGroup title="Behavior">
          <SettingRow label="Difficulty" description="Expert requires correct words. Master requires 100% accuracy.">
            <SelectButtons
              options={[
                { value: "normal", label: "Normal" },
                { value: "expert", label: "Expert" },
                { value: "master", label: "Master" },
              ]}
              value={settings.difficulty}
              onChange={(v) => updateSettings({ difficulty: v as "normal" | "expert" | "master" })}
            />
          </SettingRow>
          <SettingRow label="Stop on Error" description="Prevents typing after an error.">
            <SelectButtons
              options={[
                { value: "off", label: "Off" },
                { value: "letter", label: "Letter" },
                { value: "word", label: "Word" },
              ]}
              value={settings.stopOnError}
              onChange={(v) => updateSettings({ stopOnError: v as "off" | "letter" | "word" })}
            />
          </SettingRow>
          <SettingRow label="Freedom Mode" description="Allows backspacing into previous words.">
            <ToggleButton active={settings.freedomMode} onClick={() => updateSettings({ freedomMode: !settings.freedomMode })} />
          </SettingRow>
          <SettingRow label="Blind Mode" description="Hides error indicators.">
            <ToggleButton active={settings.blindMode} onClick={() => updateSettings({ blindMode: !settings.blindMode })} />
          </SettingRow>
        </SettingGroup>

        <SettingGroup title="Language">
          <SettingRow label="Word List" description="Choose which word list to type from.">
            <SelectButtons
              options={[
                { value: "english-200", label: "English 200" },
                { value: "english-1k", label: "English 1k" },
                { value: "code", label: "Code" },
              ]}
              value={settings.language}
              onChange={(v) => updateSettings({ language: v })}
            />
          </SettingRow>
        </SettingGroup>

        <SettingGroup title="Caret">
          <SettingRow label="Smooth Caret" description="Animated caret movement.">
            <ToggleButton active={settings.smoothCaret} onClick={() => updateSettings({ smoothCaret: !settings.smoothCaret })} />
          </SettingRow>
          <SettingRow label="Caret Style" description="Visual style of the cursor.">
            <SelectButtons
              options={[
                { value: "line", label: "│ Line" },
                { value: "block", label: "█ Block" },
                { value: "underline", label: "_ Under" },
              ]}
              value={settings.caretStyle}
              onChange={(v) => updateSettings({ caretStyle: v as "line" | "block" | "underline" })}
            />
          </SettingRow>
        </SettingGroup>

        <SettingGroup title="Appearance">
          <SettingRow label="Font Size" description="Size of the test text.">
            <SelectButtons
              options={[
                { value: "1.25", label: "S" },
                { value: "1.5", label: "M" },
                { value: "2", label: "L" },
                { value: "2.5", label: "XL" },
              ]}
              value={String(settings.fontSize)}
              onChange={(v) => updateSettings({ fontSize: parseFloat(v) })}
            />
          </SettingRow>
          <SettingRow label="Live WPM" description="Show WPM while typing.">
            <ToggleButton active={settings.showLiveWpm} onClick={() => updateSettings({ showLiveWpm: !settings.showLiveWpm })} />
          </SettingRow>
          <SettingRow label="Live Accuracy" description="Show accuracy while typing.">
            <ToggleButton active={settings.showLiveAcc} onClick={() => updateSettings({ showLiveAcc: !settings.showLiveAcc })} />
          </SettingRow>
          <SettingRow label="Show Timer" description="Display countdown timer.">
            <ToggleButton active={settings.showTimer} onClick={() => updateSettings({ showTimer: !settings.showTimer })} />
          </SettingRow>
        </SettingGroup>

        <SettingGroup title="Sound">
          <SettingRow label="Click Sound" description="Play sound on keypress.">
            <ToggleButton active={settings.soundOnClick} onClick={() => updateSettings({ soundOnClick: !settings.soundOnClick })} />
          </SettingRow>
          <SettingRow label="Error Sound" description="Play sound on error.">
            <ToggleButton active={settings.soundOnError} onClick={() => updateSettings({ soundOnError: !settings.soundOnError })} />
          </SettingRow>
        </SettingGroup>

        {/* Reset */}
        <div className="mt-8 pt-8 border-t" style={{ borderColor: "var(--sub-alt)" }}>
          <button
            onClick={resetSettings}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{ background: "var(--error)", color: "var(--bg)" }}
          >
            Reset All Settings
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function getThemeColor(theme: string): string {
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
