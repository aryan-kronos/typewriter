"use client";

import React from "react";
import { type TestResult } from "@/lib/store";
import WpmChart from "./WpmChart";

interface Props {
  result: TestResult;
  wpmHistory: number[];
  rawWpmHistory: number[];
  isNewPB: boolean;
  quoteAuthor?: string;
  onRestart: () => void;
}

export default function TestResultView({
  result,
  wpmHistory,
  rawWpmHistory,
  isNewPB,
  quoteAuthor,
  onRestart,
}: Props) {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 animate-in fade-in duration-300">
      {/* New PB banner */}
      {isNewPB && (
        <div
          className="text-center mb-4 py-2 rounded-lg text-sm font-bold tracking-wider"
          style={{ background: "var(--main)", color: "var(--bg)" }}
        >
          🎉 NEW PERSONAL BEST!
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {/* WPM */}
        <div>
          <div className="text-sm mb-1" style={{ color: "var(--sub)" }}>wpm</div>
          <div className="text-5xl font-bold" style={{ color: "var(--main)" }}>
            {result.wpm}
          </div>
        </div>

        {/* Accuracy */}
        <div>
          <div className="text-sm mb-1" style={{ color: "var(--sub)" }}>acc</div>
          <div className="text-5xl font-bold" style={{ color: "var(--main)" }}>
            {result.accuracy}%
          </div>
        </div>

        {/* Raw WPM */}
        <div>
          <div className="text-sm mb-1" style={{ color: "var(--sub)" }}>raw</div>
          <div className="text-3xl font-bold" style={{ color: "var(--sub)" }}>
            {result.rawWpm}
          </div>
        </div>

        {/* Consistency */}
        <div>
          <div className="text-sm mb-1" style={{ color: "var(--sub)" }}>consistency</div>
          <div className="text-3xl font-bold" style={{ color: "var(--sub)" }}>
            {result.consistency}%
          </div>
        </div>
      </div>

      {/* WPM Graph */}
      {wpmHistory.length > 1 && (
        <div className="mb-8">
          <WpmChart wpmHistory={wpmHistory} rawWpmHistory={rawWpmHistory} />
        </div>
      )}

      {/* Character Stats */}
      <div className="flex flex-wrap gap-6 mb-6">
        <div>
          <span className="text-sm" style={{ color: "var(--sub)" }}>characters </span>
          <span style={{ color: "var(--text)" }}>{result.charsCorrect}</span>
          <span style={{ color: "var(--sub)" }}>/</span>
          <span style={{ color: "var(--error)" }}>{result.charsIncorrect}</span>
          <span style={{ color: "var(--sub)" }}>/</span>
          <span style={{ color: "var(--error-extra)" }}>{result.charsExtra}</span>
          <span style={{ color: "var(--sub)" }}>/</span>
          <span style={{ color: "var(--sub)" }}>{result.charsMissed}</span>
        </div>

        <div>
          <span className="text-sm" style={{ color: "var(--sub)" }}>time </span>
          <span style={{ color: "var(--text)" }}>{Math.round(result.duration)}s</span>
        </div>

        <div>
          <span className="text-sm" style={{ color: "var(--sub)" }}>mode </span>
          <span style={{ color: "var(--text)" }}>{result.mode} {result.modeSetting}</span>
        </div>

        {quoteAuthor && (
          <div>
            <span className="text-sm" style={{ color: "var(--sub)" }}>— </span>
            <span style={{ color: "var(--text)" }}>{quoteAuthor}</span>
          </div>
        )}
      </div>

      {/* Key Performance Heatmap */}
      {result.keyStats && Object.keys(result.keyStats).length > 0 && (
        <div className="mb-8">
          <div className="text-sm mb-3" style={{ color: "var(--sub)" }}>key accuracy</div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(result.keyStats)
              .sort((a, b) => a[0].localeCompare(b[0]))
              .map(([key, stats]) => {
                const acc = stats.count > 0 ? stats.correct / stats.count : 1;
                let bgColor: string;
                if (acc >= 0.95) bgColor = "rgba(100, 200, 100, 0.2)";
                else if (acc >= 0.8) bgColor = "rgba(226, 183, 20, 0.3)";
                else if (acc >= 0.6) bgColor = "rgba(226, 183, 20, 0.5)";
                else bgColor = "rgba(202, 71, 84, 0.5)";

                return (
                  <div
                    key={key}
                    className="flex items-center justify-center w-8 h-8 rounded text-xs font-mono"
                    style={{ background: bgColor, color: "var(--text)" }}
                    title={`${key}: ${Math.round(acc * 100)}% accuracy (${stats.count} presses)`}
                  >
                    {key}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={onRestart}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ color: "var(--sub)", background: "var(--sub-alt)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "var(--text)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "var(--sub)";
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 4v6h6" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          Next test
        </button>
        <span className="text-sm" style={{ color: "var(--sub)" }}>
          <kbd className="px-1.5 py-0.5 rounded text-xs" style={{ background: "var(--sub-alt)" }}>tab</kbd>
          {" "}to restart
        </span>
      </div>
    </div>
  );
}
