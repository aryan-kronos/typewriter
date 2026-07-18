"use client";

import React from "react";
import Link from "next/link";
import { useSettings } from "@/lib/settings-context";

export default function Header() {
  const { settings } = useSettings();

  return (
    <header className="w-full max-w-5xl mx-auto px-4 py-6 fade-on-focus">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex items-center gap-1">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="4" width="20" height="16" rx="2" stroke="var(--main)" strokeWidth="2" />
              <path d="M6 8h2M10 8h2M14 8h2M18 8h2" stroke="var(--main)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M6 12h2M10 12h2M14 12h2M18 12h2" stroke="var(--main)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M8 16h8" stroke="var(--main)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="text-xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
              key<span style={{ color: "var(--main)" }}>vault</span>
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {[
            { href: "/", icon: "keyboard", label: "Type" },
            { href: "/stats", icon: "chart", label: "Stats" },
            { href: "/settings", icon: "settings", label: "Settings" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors hover:opacity-100"
              style={{ color: "var(--sub)" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--sub)"; }}
            >
              {item.icon === "keyboard" && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8" />
                </svg>
              )}
              {item.icon === "chart" && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 20V10M12 20V4M6 20v-6" />
                </svg>
              )}
              {item.icon === "settings" && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
              )}
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      {/* Language & difficulty badges */}
      <div className="flex items-center gap-2 mt-3">
        <span
          className="text-xs px-2 py-0.5 rounded"
          style={{ color: "var(--sub)", background: "var(--sub-alt)" }}
        >
          {settings.language}
        </span>
        {settings.difficulty !== "normal" && (
          <span
            className="text-xs px-2 py-0.5 rounded"
            style={{
              color: settings.difficulty === "master" ? "var(--error)" : "var(--main)",
              background: "var(--sub-alt)",
            }}
          >
            {settings.difficulty}
          </span>
        )}
      </div>
    </header>
  );
}
