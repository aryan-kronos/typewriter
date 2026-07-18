"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { type Settings } from "./store";
import { english200, english1k, codeWords, generateWords, addPunctuation, addNumbers, quotes } from "./words";

export interface CharState {
  char: string;
  state: "pending" | "correct" | "incorrect" | "extra";
}

export interface WordState {
  chars: CharState[];
  typed: string;
  state: "pending" | "active" | "correct" | "incorrect";
}

export interface TestState {
  status: "waiting" | "typing" | "finished";
  words: WordState[];
  currentWordIndex: number;
  currentCharIndex: number;
  startTime: number | null;
  endTime: number | null;
  elapsedTime: number;
  timeLeft: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  charsCorrect: number;
  charsIncorrect: number;
  charsExtra: number;
  charsMissed: number;
  wpmHistory: number[];
  rawWpmHistory: number[];
  errHistory: number[];
  keyPressTimestamps: number[];
  isNewPB: boolean;
  quoteAuthor?: string;
}

function getWordList(language: string): string[] {
  switch (language) {
    case "english-1k": return english1k;
    case "code": return codeWords;
    default: return english200;
  }
}

function createWords(settings: Settings): { words: WordState[]; quoteAuthor?: string } {
  let rawWords: string[];
  let quoteAuthor: string | undefined;

  if (settings.mode === "quote") {
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    rawWords = quote.text.split(/\s+/);
    quoteAuthor = quote.author;
  } else if (settings.mode === "zen") {
    return { words: [] };
  } else {
    const wordList = getWordList(settings.language);
    const count = settings.mode === "words" ? settings.wordCount : 200;
    rawWords = generateWords(count, wordList);
    if (settings.punctuation) rawWords = addPunctuation(rawWords);
    if (settings.numbers) rawWords = addNumbers(rawWords);
  }

  const words: WordState[] = rawWords.map((word, i) => ({
    chars: word.split("").map((char) => ({ char, state: "pending" as const })),
    typed: "",
    state: i === 0 ? ("active" as const) : ("pending" as const),
  }));

  return { words, quoteAuthor };
}

export function useTypingTest(settings: Settings) {
  const [testState, setTestState] = useState<TestState>(() => {
    const { words, quoteAuthor } = createWords(settings);
    return {
      status: "waiting",
      words,
      currentWordIndex: 0,
      currentCharIndex: 0,
      startTime: null,
      endTime: null,
      elapsedTime: 0,
      timeLeft: settings.mode === "time" ? settings.timeLimit : 0,
      wpm: 0,
      rawWpm: 0,
      accuracy: 0,
      consistency: 0,
      charsCorrect: 0,
      charsIncorrect: 0,
      charsExtra: 0,
      charsMissed: 0,
      wpmHistory: [],
      rawWpmHistory: [],
      errHistory: [],
      keyPressTimestamps: [],
      isNewPB: false,
      quoteAuthor,
    };
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wpmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const keyStatsRef = useRef<Record<string, { correct: number; incorrect: number; totalTime: number; count: number }>>({});
  const lastKeyTimeRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (wpmIntervalRef.current) { clearInterval(wpmIntervalRef.current); wpmIntervalRef.current = null; }
  }, []);

  const calculateStats = useCallback((words: WordState[], startTime: number, currentTime: number) => {
    let correct = 0;
    let incorrect = 0;
    let extra = 0;
    let missed = 0;
    let totalTypedChars = 0;

    for (const word of words) {
      if (word.state === "pending" && word.typed === "") continue;
      for (let ci = 0; ci < word.chars.length; ci++) {
        if (word.chars[ci].state === "correct") correct++;
        else if (word.chars[ci].state === "incorrect") incorrect++;
        else if (word.state !== "pending" && word.state !== "active" && word.chars[ci].state === "pending") missed++;
      }
      const extraChars = Math.max(0, word.typed.length - word.chars.length);
      extra += extraChars;
      totalTypedChars += word.typed.length;
    }

    const elapsed = (currentTime - startTime) / 1000;
    const minutes = elapsed / 60;
    const wpm = minutes > 0 ? Math.round((correct / 5) / minutes) : 0;
    const rawWpm = minutes > 0 ? Math.round((totalTypedChars / 5) / minutes) : 0;
    const totalCharsAttempted = correct + incorrect + extra;
    const accuracy = totalCharsAttempted > 0 ? Math.round((correct / totalCharsAttempted) * 1000) / 10 : 100;

    return { wpm, rawWpm, accuracy, charsCorrect: correct, charsIncorrect: incorrect, charsExtra: extra, charsMissed: missed, elapsed };
  }, []);

  const finishTest = useCallback(() => {
    clearTimers();
    setTestState((prev) => {
      if (prev.status === "finished" || !prev.startTime) return prev;
      const endTime = Date.now();
      const stats = calculateStats(prev.words, prev.startTime, endTime);

      // Calculate consistency from rawWpmHistory
      let consistency = 0;
      if (prev.rawWpmHistory.length > 1) {
        const rawVals = prev.rawWpmHistory;
        const mean = rawVals.reduce((a, b) => a + b, 0) / rawVals.length;
        const variance = rawVals.reduce((a, b) => a + (b - mean) ** 2, 0) / rawVals.length;
        const sd = Math.sqrt(variance);
        const cv = mean > 0 ? (sd / mean) * 100 : 0;
        consistency = Math.max(0, Math.round(100 - cv));
      }

      return {
        ...prev,
        status: "finished",
        endTime,
        ...stats,
        consistency,
        elapsedTime: (endTime - prev.startTime) / 1000,
      };
    });
  }, [clearTimers, calculateStats]);

  const startTimer = useCallback(() => {
    if (settings.mode === "time") {
      timerRef.current = setInterval(() => {
        setTestState((prev) => {
          if (prev.status !== "typing" || !prev.startTime) return prev;
          const elapsed = (Date.now() - prev.startTime) / 1000;
          const timeLeft = Math.max(0, settings.timeLimit - elapsed);
          if (timeLeft <= 0) {
            return { ...prev, timeLeft: 0 };
          }
          return { ...prev, timeLeft: Math.ceil(timeLeft), elapsedTime: elapsed };
        });
      }, 100);
    }

    // WPM tracking every second
    wpmIntervalRef.current = setInterval(() => {
      setTestState((prev) => {
        if (prev.status !== "typing" || !prev.startTime) return prev;
        const stats = calculateStats(prev.words, prev.startTime, Date.now());
        return {
          ...prev,
          wpm: stats.wpm,
          rawWpm: stats.rawWpm,
          accuracy: stats.accuracy,
          wpmHistory: [...prev.wpmHistory, stats.wpm],
          rawWpmHistory: [...prev.rawWpmHistory, stats.rawWpm],
        };
      });
    }, 1000);
  }, [settings.mode, settings.timeLimit, calculateStats]);

  // Watch for time running out
  useEffect(() => {
    if (testState.status === "typing" && settings.mode === "time" && testState.timeLeft <= 0 && testState.startTime) {
      finishTest();
    }
  }, [testState.timeLeft, testState.status, testState.startTime, settings.mode, finishTest]);

  const handleKeyPress = useCallback((key: string) => {
    setTestState((prev) => {
      if (prev.status === "finished") return prev;

      const now = Date.now();
      let newState = { ...prev };
      let words = prev.words.map((w) => ({
        ...w,
        chars: w.chars.map((c) => ({ ...c })),
      }));

      // Start test on first keypress
      if (prev.status === "waiting" && key.length === 1) {
        newState.status = "typing";
        newState.startTime = now;
        newState.timeLeft = settings.mode === "time" ? settings.timeLimit : 0;
        startTimer();
      }

      if (newState.status !== "typing" && key.length !== 1) return prev;
      if (newState.status === "waiting" && key.length !== 1) return prev;

      const wi = prev.currentWordIndex;
      const ci = prev.currentCharIndex;

      if (wi >= words.length) return prev;

      const currentWord = words[wi];

      if (key === " ") {
        // Space - move to next word
        if (ci === 0) return prev; // Don't allow space at start of word

        // Mark remaining chars as missed if not all typed
        if (settings.difficulty === "expert") {
          // Check if word has errors
          const hasError = currentWord.chars.some((c) => c.state === "incorrect") || ci < currentWord.chars.length;
          if (hasError) {
            // Don't allow moving to next word
            return prev;
          }
        }

        // Mark word state
        const allCorrect = currentWord.chars.every((c) => c.state === "correct") && currentWord.typed.length === currentWord.chars.length;
        currentWord.state = allCorrect ? "correct" : "incorrect";

        if (wi + 1 < words.length) {
          words[wi + 1].state = "active";
          newState.currentWordIndex = wi + 1;
          newState.currentCharIndex = 0;
        } else {
          // Last word, finish test
          newState.words = words;
          return { ...newState, words };
        }
      } else if (key === "Backspace") {
        if (ci > 0) {
          const newCi = ci - 1;
          if (newCi < currentWord.chars.length) {
            currentWord.chars[newCi].state = "pending";
          }
          currentWord.typed = currentWord.typed.slice(0, -1);
          newState.currentCharIndex = newCi;
        } else if (settings.freedomMode && wi > 0) {
          // Go back to previous word
          words[wi].state = "pending";
          words[wi - 1].state = "active";
          newState.currentWordIndex = wi - 1;
          newState.currentCharIndex = words[wi - 1].typed.length;
        }
      } else if (key.length === 1) {
        // Track key stats
        const timeSinceLastKey = lastKeyTimeRef.current > 0 ? now - lastKeyTimeRef.current : 0;
        lastKeyTimeRef.current = now;

        const lowerKey = key.toLowerCase();
        if (!keyStatsRef.current[lowerKey]) {
          keyStatsRef.current[lowerKey] = { correct: 0, incorrect: 0, totalTime: 0, count: 0 };
        }

        if (ci < currentWord.chars.length) {
          const isCorrect = key === currentWord.chars[ci].char;

          if (settings.difficulty === "master" && !isCorrect) {
            // Master mode - end test on first error
            newState.words = words;
            return { ...newState, words };
          }

          if (settings.stopOnError === "letter" && !isCorrect) {
            keyStatsRef.current[lowerKey].incorrect++;
            keyStatsRef.current[lowerKey].count++;
            keyStatsRef.current[lowerKey].totalTime += timeSinceLastKey;
            return prev; // Don't type incorrect character
          }

          currentWord.chars[ci].state = isCorrect ? "correct" : "incorrect";
          currentWord.typed += key;
          newState.currentCharIndex = ci + 1;

          if (isCorrect) {
            keyStatsRef.current[lowerKey].correct++;
          } else {
            keyStatsRef.current[lowerKey].incorrect++;
          }
          keyStatsRef.current[lowerKey].count++;
          keyStatsRef.current[lowerKey].totalTime += timeSinceLastKey;
        } else {
          // Extra character beyond word length
          currentWord.chars.push({ char: key, state: "extra" });
          currentWord.typed += key;
          newState.currentCharIndex = ci + 1;
        }

        // Check if all words are typed (words mode or quote mode)
        if (settings.mode !== "time" && settings.mode !== "zen") {
          const isLastWord = wi === words.length - 1;
          const isWordComplete = newState.currentCharIndex >= currentWord.chars.filter(c => c.state !== "extra").length;
          if (isLastWord && isWordComplete) {
            const allCorrect = currentWord.chars.every((c) => c.state === "correct" || c.state === "extra") && 
                              currentWord.typed.length >= currentWord.chars.filter(c => c.state !== "extra").length;
            currentWord.state = allCorrect ? "correct" : "incorrect";
            newState.words = words;
            return { ...newState, words };
          }
        }
      }

      newState.words = words;
      newState.keyPressTimestamps = [...prev.keyPressTimestamps, now];
      return newState;
    });
  }, [settings, startTimer]);

  // Detect test completion for word/quote modes
  useEffect(() => {
    if (testState.status === "typing") {
      const lastWord = testState.words[testState.words.length - 1];
      if (lastWord && (lastWord.state === "correct" || lastWord.state === "incorrect")) {
        finishTest();
      }
    }
  }, [testState.words, testState.status, finishTest]);

  const resetTest = useCallback(() => {
    clearTimers();
    keyStatsRef.current = {};
    lastKeyTimeRef.current = 0;
    const { words, quoteAuthor } = createWords(settings);
    setTestState({
      status: "waiting",
      words,
      currentWordIndex: 0,
      currentCharIndex: 0,
      startTime: null,
      endTime: null,
      elapsedTime: 0,
      timeLeft: settings.mode === "time" ? settings.timeLimit : 0,
      wpm: 0,
      rawWpm: 0,
      accuracy: 0,
      consistency: 0,
      charsCorrect: 0,
      charsIncorrect: 0,
      charsExtra: 0,
      charsMissed: 0,
      wpmHistory: [],
      rawWpmHistory: [],
      errHistory: [],
      keyPressTimestamps: [],
      isNewPB: false,
      quoteAuthor,
    });
  }, [settings, clearTimers]);

  const getKeyStats = useCallback(() => keyStatsRef.current, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return { testState, handleKeyPress, resetTest, getKeyStats };
}
