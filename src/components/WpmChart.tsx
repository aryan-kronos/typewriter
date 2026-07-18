"use client";

import React from "react";

interface Props {
  wpmHistory: number[];
  rawWpmHistory: number[];
}

export default function WpmChart({ wpmHistory, rawWpmHistory }: Props) {
  if (wpmHistory.length < 2) return null;

  const allValues = [...wpmHistory, ...rawWpmHistory];
  const maxVal = Math.max(...allValues, 1);
  const minVal = Math.min(...allValues.filter(v => v > 0), 0);

  const width = 800;
  const height = 180;
  const padding = { top: 20, right: 40, bottom: 30, left: 45 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const yMax = Math.ceil(maxVal * 1.1 / 10) * 10;
  const yMin = 0;

  const getX = (i: number) => padding.left + (i / (wpmHistory.length - 1)) * chartW;
  const getY = (val: number) => padding.top + chartH - ((val - yMin) / (yMax - yMin)) * chartH;

  const createPath = (data: number[]) => {
    return data
      .map((val, i) => {
        const x = getX(i);
        const y = getY(val);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
  };

  const createAreaPath = (data: number[]) => {
    const linePath = data
      .map((val, i) => {
        const x = getX(i);
        const y = getY(val);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
    const lastX = getX(data.length - 1);
    const firstX = getX(0);
    const bottomY = getY(0);
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  // Grid lines
  const gridLines = [];
  const gridCount = 4;
  for (let i = 0; i <= gridCount; i++) {
    const val = yMin + ((yMax - yMin) * i) / gridCount;
    const y = getY(val);
    gridLines.push({ y, label: Math.round(val) });
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: "200px" }}>
      {/* Grid lines */}
      {gridLines.map((line, i) => (
        <g key={i}>
          <line
            x1={padding.left}
            y1={line.y}
            x2={width - padding.right}
            y2={line.y}
            stroke="var(--sub-alt)"
            strokeWidth="1"
            strokeDasharray={i === 0 ? "" : "4 4"}
          />
          <text
            x={padding.left - 8}
            y={line.y + 4}
            textAnchor="end"
            fill="var(--sub)"
            fontSize="11"
            fontFamily="inherit"
          >
            {line.label}
          </text>
        </g>
      ))}

      {/* Time labels */}
      {wpmHistory.map((_, i) => {
        if (wpmHistory.length <= 10 || i % Math.ceil(wpmHistory.length / 10) === 0) {
          return (
            <text
              key={i}
              x={getX(i)}
              y={height - 5}
              textAnchor="middle"
              fill="var(--sub)"
              fontSize="11"
              fontFamily="inherit"
            >
              {i + 1}s
            </text>
          );
        }
        return null;
      })}

      {/* Raw WPM area + line */}
      <path d={createAreaPath(rawWpmHistory)} fill="var(--sub)" opacity="0.1" />
      <path
        d={createPath(rawWpmHistory)}
        fill="none"
        stroke="var(--sub)"
        strokeWidth="2"
        opacity="0.4"
        strokeLinejoin="round"
      />

      {/* WPM area + line */}
      <path d={createAreaPath(wpmHistory)} fill="var(--main)" opacity="0.15" />
      <path
        d={createPath(wpmHistory)}
        fill="none"
        stroke="var(--main)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Dots on WPM line */}
      {wpmHistory.map((val, i) => (
        <circle
          key={i}
          cx={getX(i)}
          cy={getY(val)}
          r="3"
          fill="var(--main)"
        />
      ))}

      {/* Legend */}
      <g transform={`translate(${width - padding.right - 100}, ${padding.top})`}>
        <line x1="0" y1="0" x2="15" y2="0" stroke="var(--main)" strokeWidth="2" />
        <text x="20" y="4" fill="var(--main)" fontSize="11" fontFamily="inherit">wpm</text>
        <line x1="55" y1="0" x2="70" y2="0" stroke="var(--sub)" strokeWidth="2" opacity="0.5" />
        <text x="75" y="4" fill="var(--sub)" fontSize="11" fontFamily="inherit">raw</text>
      </g>
    </svg>
  );
}
