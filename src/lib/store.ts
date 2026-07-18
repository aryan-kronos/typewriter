export interface TestResult {
  id: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  charsCorrect: number;
  charsIncorrect: number;
  charsExtra: number;
  charsMissed: number;
  mode: string;
  modeSetting: string;
  language: string;
  punctuation: boolean;
  numbers: boolean;
  duration: number;
  timestamp: number;
  wpmHistory: number[];
  rawWpmHistory: number[];
  keyStats?: Record<string, { correct: number; incorrect: number; totalTime: number; count: number }>;
}

export interface KeyStat {
  key: string;
  correct: number;
  incorrect: number;
  avgTime: number;
  totalPresses: number;
}

export interface Settings {
  theme: string;
  mode: 'time' | 'words' | 'quote' | 'zen' | 'custom';
  timeLimit: number;
  wordCount: number;
  language: string;
  punctuation: boolean;
  numbers: boolean;
  difficulty: 'normal' | 'expert' | 'master';
  fontSize: number;
  smoothCaret: boolean;
  caretStyle: 'line' | 'block' | 'underline';
  showLiveWpm: boolean;
  showLiveAcc: boolean;
  showTimer: boolean;
  soundOnClick: boolean;
  soundOnError: boolean;
  blindMode: boolean;
  freedomMode: boolean;
  stopOnError: 'off' | 'letter' | 'word';
  quickRestart: boolean;
}

export const defaultSettings: Settings = {
  theme: 'serika-dark',
  mode: 'time',
  timeLimit: 30,
  wordCount: 50,
  language: 'english-200',
  punctuation: false,
  numbers: false,
  difficulty: 'normal',
  fontSize: 1.5,
  smoothCaret: true,
  caretStyle: 'line',
  showLiveWpm: true,
  showLiveAcc: true,
  showTimer: true,
  soundOnClick: false,
  soundOnError: false,
  blindMode: false,
  freedomMode: false,
  stopOnError: 'off',
  quickRestart: true,
};

const SETTINGS_KEY = 'keyvault-settings';
const RESULTS_KEY = 'keyvault-results';
const KEYSTATS_KEY = 'keyvault-keystats';
const PB_KEY = 'keyvault-personalbests';

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return defaultSettings;
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...defaultSettings, ...JSON.parse(stored) };
    }
  } catch { /* ignore */ }
  return defaultSettings;
}

export function saveSettings(settings: Settings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch { /* ignore */ }
}

export function loadResults(): TestResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(RESULTS_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [];
}

export function saveResult(result: TestResult): void {
  if (typeof window === 'undefined') return;
  try {
    const results = loadResults();
    results.unshift(result);
    localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  } catch { /* ignore */ }
}

export function loadKeyStats(): Record<string, KeyStat> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem(KEYSTATS_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return {};
}

export function updateKeyStats(testKeyStats: Record<string, { correct: number; incorrect: number; totalTime: number; count: number }>): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadKeyStats();
    for (const [key, stats] of Object.entries(testKeyStats)) {
      if (!existing[key]) {
        existing[key] = { key, correct: 0, incorrect: 0, avgTime: 0, totalPresses: 0 };
      }
      existing[key].correct += stats.correct;
      existing[key].incorrect += stats.incorrect;
      existing[key].totalPresses += stats.count;
      const totalTime = existing[key].avgTime * (existing[key].totalPresses - stats.count) + stats.totalTime;
      existing[key].avgTime = existing[key].totalPresses > 0 ? totalTime / existing[key].totalPresses : 0;
    }
    localStorage.setItem(KEYSTATS_KEY, JSON.stringify(existing));
  } catch { /* ignore */ }
}

export interface PersonalBest {
  wpm: number;
  accuracy: number;
  timestamp: number;
  mode: string;
  modeSetting: string;
}

export function loadPersonalBests(): Record<string, PersonalBest> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem(PB_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return {};
}

export function checkAndSavePersonalBest(result: TestResult): boolean {
  if (typeof window === 'undefined') return false;
  const key = `${result.mode}-${result.modeSetting}-${result.language}`;
  const pbs = loadPersonalBests();
  if (!pbs[key] || result.wpm > pbs[key].wpm) {
    pbs[key] = {
      wpm: result.wpm,
      accuracy: result.accuracy,
      timestamp: result.timestamp,
      mode: result.mode,
      modeSetting: result.modeSetting,
    };
    localStorage.setItem(PB_KEY, JSON.stringify(pbs));
    return true;
  }
  return false;
}

export function getStreakData(): { currentStreak: number; maxStreak: number; lastDate: string } {
  if (typeof window === 'undefined') return { currentStreak: 0, maxStreak: 0, lastDate: '' };
  try {
    const stored = localStorage.getItem('keyvault-streak');
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return { currentStreak: 0, maxStreak: 0, lastDate: '' };
}

export function updateStreak(): void {
  if (typeof window === 'undefined') return;
  const data = getStreakData();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (data.lastDate === today) return;

  if (data.lastDate === yesterday) {
    data.currentStreak += 1;
  } else {
    data.currentStreak = 1;
  }
  data.maxStreak = Math.max(data.maxStreak, data.currentStreak);
  data.lastDate = today;
  localStorage.setItem('keyvault-streak', JSON.stringify(data));
}

export function getTotalStats(): { testsCompleted: number; timeTyping: number; avgWpm: number; avgAcc: number } {
  const results = loadResults();
  if (results.length === 0) return { testsCompleted: 0, timeTyping: 0, avgWpm: 0, avgAcc: 0 };
  const totalWpm = results.reduce((a, r) => a + r.wpm, 0);
  const totalAcc = results.reduce((a, r) => a + r.accuracy, 0);
  const totalTime = results.reduce((a, r) => a + r.duration, 0);
  return {
    testsCompleted: results.length,
    timeTyping: totalTime,
    avgWpm: Math.round(totalWpm / results.length),
    avgAcc: Math.round((totalAcc / results.length) * 10) / 10,
  };
}
