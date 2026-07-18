"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  loadResults, loadKeyStats, loadPersonalBests, getStreakData, getTotalStats,
  type TestResult, type KeyStat, type PersonalBest,
} from "@/lib/store";

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--sub-alt)" }}>
      <div className="text-xs mb-1" style={{ color: "var(--sub)" }}>{label}</div>
      <div className="text-3xl font-bold" style={{ color: "var(--main)" }}>{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: "var(--sub)" }}>{sub}</div>}
    </div>
  );
}

function KeyHeatmap({ keyStats }: { keyStats: Record<string, KeyStat> }) {
  const keys = Object.values(keyStats).sort((a, b) => {
    const accA = a.totalPresses > 0 ? a.correct / a.totalPresses : 1;
    const accB = b.totalPresses > 0 ? b.correct / b.totalPresses : 1;
    return accA - accB;
  });

  if (keys.length === 0) {
    return <div className="text-sm" style={{ color: "var(--sub)" }}>No key data yet. Complete some tests!</div>;
  }

  const rows = [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
  ];

  return (
    <div className="flex flex-col items-center gap-1.5">
      {rows.map((row, ri) => (
        <div key={ri} className="flex gap-1.5" style={{ marginLeft: ri === 1 ? "20px" : ri === 2 ? "40px" : "0" }}>
          {row.map((key) => {
            const stat = keyStats[key];
            let acc = 1;
            let presses = 0;
            if (stat) {
              acc = stat.totalPresses > 0 ? stat.correct / stat.totalPresses : 1;
              presses = stat.totalPresses;
            }

            let bgColor: string;
            if (presses === 0) bgColor = "var(--sub-alt)";
            else if (acc >= 0.95) bgColor = "rgba(100, 200, 100, 0.25)";
            else if (acc >= 0.85) bgColor = "rgba(226, 183, 20, 0.3)";
            else if (acc >= 0.7) bgColor = "rgba(226, 183, 20, 0.55)";
            else bgColor = "rgba(202, 71, 84, 0.5)";

            return (
              <div
                key={key}
                className="flex flex-col items-center justify-center rounded-lg text-xs font-mono cursor-default"
                style={{
                  background: bgColor,
                  color: "var(--text)",
                  width: "42px",
                  height: "42px",
                }}
                title={stat ? `${key}: ${Math.round(acc * 100)}% accuracy (${presses} presses)` : `${key}: no data`}
              >
                <span className="font-bold">{key}</span>
                {presses > 0 && (
                  <span className="text-[9px] mt-0.5" style={{ color: "var(--sub)" }}>
                    {Math.round(acc * 100)}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function HistoryChart({ results }: { results: TestResult[] }) {
  const data = results.slice(0, 50).reverse();
  if (data.length < 2) return null;

  const maxWpm = Math.max(...data.map((r) => r.wpm), 1);
  const width = 800;
  const height = 160;
  const padding = { top: 15, right: 15, bottom: 25, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const yMax = Math.ceil(maxWpm * 1.1 / 10) * 10;

  const getX = (i: number) => padding.left + (i / (data.length - 1)) * chartW;
  const getY = (val: number) => padding.top + chartH - (val / yMax) * chartH;

  const path = data
    .map((r, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(r.wpm)}`)
    .join(" ");

  const areaPath = path + ` L ${getX(data.length - 1)} ${getY(0)} L ${getX(0)} ${getY(0)} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: "180px" }}>
      {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => {
        const val = Math.round(yMax * frac);
        const y = getY(val);
        return (
          <g key={i}>
            <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="var(--sub-alt)" strokeWidth="1" />
            <text x={padding.left - 5} y={y + 4} textAnchor="end" fill="var(--sub)" fontSize="10" fontFamily="inherit">
              {val}
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill="var(--main)" opacity="0.1" />
      <path d={path} fill="none" stroke="var(--main)" strokeWidth="2" strokeLinejoin="round" />
      {data.map((r, i) => (
        <circle key={i} cx={getX(i)} cy={getY(r.wpm)} r="2.5" fill="var(--main)" />
      ))}
    </svg>
  );
}

export default function StatsPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [keyStats, setKeyStats] = useState<Record<string, KeyStat>>({});
  const [personalBests, setPersonalBests] = useState<Record<string, PersonalBest>>({});
  const [streak, setStreak] = useState({ currentStreak: 0, maxStreak: 0, lastDate: "" });
  const [totalStats, setTotalStats] = useState({ testsCompleted: 0, timeTyping: 0, avgWpm: 0, avgAcc: 0 });

  useEffect(() => {
    setResults(loadResults());
    setKeyStats(loadKeyStats());
    setPersonalBests(loadPersonalBests());
    setStreak(getStreakData());
    setTotalStats(getTotalStats());
  }, []);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  };

  const pbEntries = Object.entries(personalBests);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8" style={{ color: "var(--text)" }}>Statistics</h1>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard label="tests completed" value={totalStats.testsCompleted} />
          <StatCard label="avg wpm" value={totalStats.avgWpm} />
          <StatCard label="avg accuracy" value={`${totalStats.avgAcc}%`} />
          <StatCard label="time typing" value={formatTime(totalStats.timeTyping)} />
        </div>

        {/* Streak */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          <StatCard label="current streak" value={`${streak.currentStreak} day${streak.currentStreak !== 1 ? "s" : ""}`} sub="🔥" />
          <StatCard label="max streak" value={`${streak.maxStreak} day${streak.maxStreak !== 1 ? "s" : ""}`} sub="🏆" />
        </div>

        {/* WPM History Chart */}
        {results.length >= 2 && (
          <div className="mb-10">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--main)" }}>WPM History</h2>
            <div className="rounded-xl p-4" style={{ background: "var(--sub-alt)" }}>
              <HistoryChart results={results} />
            </div>
          </div>
        )}

        {/* Personal Bests */}
        {pbEntries.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--main)" }}>Personal Bests</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pbEntries.map(([key, pb]) => (
                <div key={key} className="rounded-xl p-4" style={{ background: "var(--sub-alt)" }}>
                  <div className="text-xs mb-1" style={{ color: "var(--sub)" }}>{key}</div>
                  <div className="text-2xl font-bold" style={{ color: "var(--main)" }}>{pb.wpm} wpm</div>
                  <div className="text-xs" style={{ color: "var(--sub)" }}>{pb.accuracy}% acc</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Key Accuracy Heatmap */}
        <div className="mb-10">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--main)" }}>Key Accuracy</h2>
          <div className="rounded-xl p-6" style={{ background: "var(--sub-alt)" }}>
            <KeyHeatmap keyStats={keyStats} />
            <div className="flex items-center gap-4 mt-4 justify-center text-xs" style={{ color: "var(--sub)" }}>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: "rgba(100, 200, 100, 0.25)" }} /> 95%+
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: "rgba(226, 183, 20, 0.3)" }} /> 85-95%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: "rgba(226, 183, 20, 0.55)" }} /> 70-85%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: "rgba(202, 71, 84, 0.5)" }} /> &lt;70%
              </span>
            </div>
          </div>
        </div>

        {/* Recent Results */}
        {results.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--main)" }}>Recent Tests</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ color: "var(--sub)" }}>
                    <th className="text-left py-2 px-3">wpm</th>
                    <th className="text-left py-2 px-3">raw</th>
                    <th className="text-left py-2 px-3">acc</th>
                    <th className="text-left py-2 px-3">consistency</th>
                    <th className="text-left py-2 px-3">mode</th>
                    <th className="text-left py-2 px-3">date</th>
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 30).map((r) => (
                    <tr key={r.id} className="border-t" style={{ borderColor: "var(--sub-alt)" }}>
                      <td className="py-2 px-3 font-bold" style={{ color: "var(--main)" }}>{r.wpm}</td>
                      <td className="py-2 px-3" style={{ color: "var(--sub)" }}>{r.rawWpm}</td>
                      <td className="py-2 px-3" style={{ color: "var(--text)" }}>{r.accuracy}%</td>
                      <td className="py-2 px-3" style={{ color: "var(--sub)" }}>{r.consistency}%</td>
                      <td className="py-2 px-3" style={{ color: "var(--sub)" }}>{r.mode} {r.modeSetting}</td>
                      <td className="py-2 px-3" style={{ color: "var(--sub)" }}>
                        {new Date(r.timestamp).toLocaleDateString()} {new Date(r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {results.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">⌨️</div>
            <div className="text-xl font-bold mb-2" style={{ color: "var(--text)" }}>No tests yet</div>
            <div className="text-sm" style={{ color: "var(--sub)" }}>Complete a typing test to see your statistics here.</div>
          </div>
        )}

        {/* Clear Data */}
        <div className="mt-8 pt-8 border-t" style={{ borderColor: "var(--sub-alt)" }}>
          <button
            onClick={() => {
              if (confirm("Are you sure you want to clear all data? This cannot be undone.")) {
                localStorage.removeItem("keyvault-results");
                localStorage.removeItem("keyvault-keystats");
                localStorage.removeItem("keyvault-personalbests");
                localStorage.removeItem("keyvault-streak");
                setResults([]);
                setKeyStats({});
                setPersonalBests({});
                setStreak({ currentStreak: 0, maxStreak: 0, lastDate: "" });
                setTotalStats({ testsCompleted: 0, timeTyping: 0, avgWpm: 0, avgAcc: 0 });
              }
            }}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{ background: "var(--error)", color: "var(--bg)" }}
          >
            Clear All Data
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
