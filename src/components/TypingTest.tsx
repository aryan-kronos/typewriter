"use client";

import React, { useEffect, useRef, useCallback, useState } from "react";
import { useSettings } from "@/lib/settings-context";
import { useTypingTest } from "@/lib/use-typing-test";
import { saveResult, checkAndSavePersonalBest, updateKeyStats, updateStreak, type TestResult as TestResultData } from "@/lib/store";
import TestResultView from "./TestResult";

export default function TypingTest() {
  const { settings } = useSettings();
  const { testState, handleKeyPress, resetTest, getKeyStats } = useTypingTest(settings);
  const containerRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(true);
  const [savedResult, setSavedResult] = useState<TestResultData | null>(null);
  const [isNewPB, setIsNewPB] = useState(false);
  const activeWordRef = useRef<HTMLDivElement>(null);

  // Focus the container
  const focusContainer = useCallback(() => {
    containerRef.current?.focus();
    setIsFocused(true);
  }, []);

  useEffect(() => {
    focusContainer();
  }, [focusContainer]);

  // Handle key events
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (testState.status === "finished") {
        if (e.key === "Tab") {
          e.preventDefault();
          resetTest();
          setSavedResult(null);
          setIsNewPB(false);
        }
        return;
      }

      if (e.key === "Tab") {
        e.preventDefault();
        resetTest();
        setSavedResult(null);
        setIsNewPB(false);
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        return;
      }

      // Prevent non-character keys from being processed
      if (
        e.ctrlKey || e.altKey || e.metaKey ||
        ["Shift", "Control", "Alt", "Meta", "CapsLock", "Enter",
          "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
          "Home", "End", "PageUp", "PageDown",
          "Insert", "Delete", "F1", "F2", "F3", "F4", "F5", "F6",
          "F7", "F8", "F9", "F10", "F11", "F12"
        ].includes(e.key)
      ) {
        if (e.key !== "Backspace") return;
      }

      e.preventDefault();
      handleKeyPress(e.key);
    },
    [testState.status, handleKeyPress, resetTest]
  );

  // Save result when test finishes
  useEffect(() => {
    if (testState.status === "finished" && !savedResult) {
      const keyStats = getKeyStats();
      const result: TestResultData = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        wpm: testState.wpm,
        rawWpm: testState.rawWpm,
        accuracy: testState.accuracy,
        consistency: testState.consistency,
        charsCorrect: testState.charsCorrect,
        charsIncorrect: testState.charsIncorrect,
        charsExtra: testState.charsExtra,
        charsMissed: testState.charsMissed,
        mode: settings.mode,
        modeSetting: settings.mode === "time" ? String(settings.timeLimit) : String(settings.wordCount),
        language: settings.language,
        punctuation: settings.punctuation,
        numbers: settings.numbers,
        duration: testState.elapsedTime,
        timestamp: Date.now(),
        wpmHistory: testState.wpmHistory,
        rawWpmHistory: testState.rawWpmHistory,
        keyStats,
      };
      saveResult(result);
      const pb = checkAndSavePersonalBest(result);
      setIsNewPB(pb);
      updateKeyStats(keyStats);
      updateStreak();
      setSavedResult(result);
    }
  }, [testState.status, testState, savedResult, settings, getKeyStats]);

  // Scroll active word into view
  useEffect(() => {
    if (activeWordRef.current && wordsRef.current) {
      const wordEl = activeWordRef.current;
      const container = wordsRef.current;
      const wordTop = wordEl.offsetTop;
      const containerScroll = container.scrollTop;
      const containerHeight = container.clientHeight;
      const lineHeight = wordEl.clientHeight;

      if (wordTop - containerScroll > containerHeight - lineHeight * 2) {
        container.scrollTo({ top: wordTop - lineHeight, behavior: "smooth" });
      }
    }
  }, [testState.currentWordIndex]);

  // Handle blur/focus
  const onBlur = useCallback(() => setIsFocused(false), []);
  const onFocus = useCallback(() => setIsFocused(true), []);

  if (testState.status === "finished" && savedResult) {
    return (
      <TestResultView
        result={savedResult}
        wpmHistory={testState.wpmHistory}
        rawWpmHistory={testState.rawWpmHistory}
        isNewPB={isNewPB}
        quoteAuthor={testState.quoteAuthor}
        onRestart={() => {
          resetTest();
          setSavedResult(null);
          setIsNewPB(false);
          setTimeout(focusContainer, 50);
        }}
      />
    );
  }

  const fontSize = `${settings.fontSize}rem`;

  return (
    <div className="w-full max-w-5xl mx-auto px-4">
      {/* Live stats bar */}
      <div className="flex items-center gap-6 mb-6 h-8" style={{ color: "var(--sub)" }}>
        {testState.status === "typing" && (
          <>
            {settings.showLiveWpm && (
              <div className="text-2xl font-bold transition-all" style={{ color: "var(--main)" }}>
                {testState.wpm}
              </div>
            )}
            {settings.showLiveAcc && (
              <div className="text-lg" style={{ color: "var(--sub)" }}>
                {testState.accuracy}%
              </div>
            )}
            {settings.mode === "time" && settings.showTimer && (
              <div className="text-2xl font-bold" style={{ color: "var(--main)" }}>
                {testState.timeLeft}
              </div>
            )}
            {settings.mode === "words" && (
              <div className="text-lg" style={{ color: "var(--sub)" }}>
                {testState.currentWordIndex}/{testState.words.length}
              </div>
            )}
          </>
        )}
      </div>

      {/* Typing area */}
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onFocus={onFocus}
        onClick={focusContainer}
        className="relative outline-none cursor-text typing-area"
      >
        {/* Out of focus overlay */}
        {!isFocused && testState.status !== "finished" && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-lg"
            style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
            onClick={focusContainer}
          >
            <div className="text-lg" style={{ color: "var(--sub)" }}>
              Click here or press any key to focus
            </div>
          </div>
        )}

        {/* Words display */}
        <div
          ref={wordsRef}
          className="relative overflow-hidden typing-line"
          style={{ fontSize, maxHeight: `calc(${fontSize} * 1.6 * 3.2)` }}
        >
          <div className="flex flex-wrap gap-x-[0.5em] gap-y-[0.25em] leading-relaxed">
            {testState.words.map((word, wi) => (
              <div
                key={wi}
                ref={wi === testState.currentWordIndex ? activeWordRef : undefined}
                className="relative inline-flex"
              >
                {/* Caret */}
                {wi === testState.currentWordIndex && isFocused && (
                  <span
                    className={`absolute top-0 transition-all duration-75 ${
                      testState.status === "waiting" ? "caret-blink" : "caret-no-blink"
                    }`}
                    style={{
                      left: `${testState.currentCharIndex * 0.62}em`,
                      width: settings.caretStyle === "block" ? "0.62em" :
                             settings.caretStyle === "underline" ? "0.62em" : "var(--caret-width)",
                      height: settings.caretStyle === "underline" ? "2px" : "100%",
                      bottom: settings.caretStyle === "underline" ? 0 : undefined,
                      top: settings.caretStyle === "underline" ? "auto" : 0,
                      background: settings.caretStyle === "block"
                        ? "color-mix(in srgb, var(--caret) 30%, transparent)"
                        : "var(--caret)",
                      borderRadius: "1px",
                      zIndex: 2,
                    }}
                  />
                )}

                {/* Word characters */}
                {word.chars.map((char, ci) => {
                  let color = "var(--sub)";
                  if (char.state === "correct") color = "var(--text)";
                  else if (char.state === "incorrect") color = "var(--error)";
                  else if (char.state === "extra") color = "var(--error-extra)";
                  else if (word.state === "active" || word.state === "pending") color = "var(--sub)";

                  return (
                    <span
                      key={ci}
                      className="word-char"
                      style={{
                        color,
                        textDecoration: char.state === "extra" ? "line-through" : undefined,
                      }}
                    >
                      {char.char}
                    </span>
                  );
                })}

                {/* Underline indicator for incorrect completed words */}
                {word.state === "incorrect" && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px]"
                    style={{ background: "var(--error)" }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Restart hint */}
      <div className="mt-8 text-center" style={{ color: "var(--sub)" }}>
        <span className="text-sm">
          <kbd className="px-1.5 py-0.5 rounded text-xs" style={{ background: "var(--sub-alt)", color: "var(--sub)" }}>
            tab
          </kbd>
          {" "}to restart
        </span>
      </div>
    </div>
  );
}
