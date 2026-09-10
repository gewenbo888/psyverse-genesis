import type { GameState, Lang, TurnSnapshot } from './types';

const SAVE_KEY = 'psyverse-genesis:save:v1';
const LANG_KEY = 'psyverse-genesis:lang';
const NAME_KEY = 'psyverse-genesis:last-world-name';

export interface SaveData {
  state: GameState;
  snapshot: TurnSnapshot;
}

export function saveGame(state: GameState, snapshot: TurnSnapshot): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ state, snapshot }));
  } catch {
    /* storage full / unavailable — ignore */
  }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveData;
    if (!data?.state || !data?.snapshot) return null;
    return data;
  } catch {
    return null;
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

export function loadLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

export function saveWorldName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    /* ignore */
  }
}

export function loadWorldName(): string | null {
  try {
    return localStorage.getItem(NAME_KEY);
  } catch {
    return null;
  }
}
