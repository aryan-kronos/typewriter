"use client";

import React from "react";
import { useSettings } from "@/lib/settings-context";

export default function ModeBar() {
  const { settings, updateSettings } = useSettings();

  const btnClass = (active: boolean) =>
    `px-3 py-1.5 rounded text-sm font-medium transition-colors cursor-pointer ${
      active ? "" : "hover:opacity-80"
    }`;

  const btnStyle = (active: boolean): React.CSSProperties => ({
    color: active ? "var(--main)" : "var(--sub)",
    background: "transparent",
  });

  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 mb-6"
    >
      <div
        className="flex flex-wrap items-center justify-center gap-1 rounded-xl px-4 py-2"
        style={{ background: "var(--sub-alt)" }}
      >
        {/* Punctuation toggle */}
        <button
          className={btnClass(settings.punctuation)}
          style={btnStyle(settings.punctuation)}
          onClick={() => updateSettings({ punctuation: !settings.punctuation })}
          title="Toggle punctuation"
        >
          <span className="flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="1" />
              <path d="M12 17v4" />
            </svg>
            punctuation
          </span>
        </button>

        {/* Numbers toggle */}
        <button
          className={btnClass(settings.numbers)}
          style={btnStyle(settings.numbers)}
          onClick={() => updateSettings({ numbers: !settings.numbers })}
          title="Toggle numbers"
        >
          <span className="flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 17l6-12M14 17l6-12M3 7h18M3 17h18" />
            </svg>
            numbers
          </span>
        </button>

        {/* Divider */}
        <div className="w-px h-5 mx-1" style={{ background: "var(--sub)" }} />

        {/* Mode buttons */}
        {(["time", "words", "quote", "zen"] as const).map((mode) => (
          <button
            key={mode}
            className={btnClass(settings.mode === mode)}
            style={btnStyle(settings.mode === mode)}
            onClick={() => updateSettings({ mode })}
          >
            {mode === "time" && (
              <span className="flex items-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
                </svg>
                time
              </span>
            )}
            {mode === "words" && (
              <span className="flex items-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                </svg>
                words
              </span>
            )}
            {mode === "quote" && (
              <span className="flex items-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z" />
                  <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3z" />
                </svg>
                quote
              </span>
            )}
            {mode === "zen" && (
              <span className="flex items-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
                </svg>
                zen
              </span>
            )}
          </button>
        ))}

        {/* Divider */}
        <div className="w-px h-5 mx-1" style={{ background: "var(--sub)" }} />

        {/* Time/word count settings */}
        {settings.mode === "time" && (
          <>
            {[15, 30, 60, 120].map((t) => (
              <button
                key={t}
                className={btnClass(settings.timeLimit === t)}
                style={btnStyle(settings.timeLimit === t)}
                onClick={() => updateSettings({ timeLimit: t })}
              >
                {t}
              </button>
            ))}
          </>
        )}

        {settings.mode === "words" && (
          <>
            {[10, 25, 50, 100].map((w) => (
              <button
                key={w}
                className={btnClass(settings.wordCount === w)}
                style={btnStyle(settings.wordCount === w)}
                onClick={() => updateSettings({ wordCount: w })}
              >
                {w}
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
