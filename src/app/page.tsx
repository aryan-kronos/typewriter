"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ModeBar from "@/components/ModeBar";
import TypingTest from "@/components/TypingTest";
import { useSettings } from "@/lib/settings-context";

export default function Home() {
  const { settings } = useSettings();
  const [testKey, setTestKey] = useState(0);

  // Reset test when mode/settings change
  useEffect(() => {
    setTestKey((k) => k + 1);
  }, [
    settings.mode,
    settings.timeLimit,
    settings.wordCount,
    settings.language,
    settings.punctuation,
    settings.numbers,
    settings.difficulty,
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center py-8">
        <ModeBar />
        <TypingTest key={testKey} />
      </main>
      <Footer />
    </div>
  );
}
