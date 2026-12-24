import { openDB, type IDBPDatabase } from "idb";
import type { AppSettings, GameId, GameProgress } from "../types";

export const SAVE_VERSION = 1;
const PREFIX = "starlight.";
export type CollectionName = "nail-designs" | "looks" | "paintings";
const COLLECTIONS: CollectionName[] = ["nail-designs", "looks", "paintings"];

// ---------- Small values: localStorage ----------
export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeLocal(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* storage unavailable */
  }
}

export const DEFAULT_SETTINGS: AppSettings = { musicOn: true, sfxOn: true, saveVersion: SAVE_VERSION };

export function loadSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...readLocal<Partial<AppSettings>>("settings", {}), saveVersion: SAVE_VERSION };
}
export function saveSettings(settings: AppSettings): void {
  writeLocal("settings", settings);
}

export function loadProgress(gameId: GameId): GameProgress {
  return { completedIds: [], stars: {}, unlockedUpTo: 1, ...readLocal<Partial<GameProgress>>(`progress.${gameId}`, {}), gameId };
}

/** Pure: progress after finishing `levelId`, the `index`-th (0-based) level. Stars never go down. */
export function withCompletion(progress: GameProgress, levelId: string, index: number, stars: number): GameProgress {
  return {
    ...progress,
    completedIds: progress.completedIds.includes(levelId) ? progress.completedIds : [...progress.completedIds, levelId],
    stars: { ...progress.stars, [levelId]: Math.max(progress.stars[levelId] ?? 0, stars) },
    unlockedUpTo: Math.max(progress.unlockedUpTo, index + 2),
  };
}
export function saveProgress(progress: GameProgress): void {
  writeLocal(`progress.${progress.gameId}`, progress);
}

// ---------- Collections: IndexedDB, with localStorage as fallback ----------
let dbPromise: Promise<IDBPDatabase | null> | null = null;
function db(): Promise<IDBPDatabase | null> {
  dbPromise ??= openStore().catch(() => null);
  return dbPromise;
}
async function openStore(): Promise<IDBPDatabase> {
  return openDB("starlight-arcade", SAVE_VERSION, {
    upgrade(database) {
      for (const name of COLLECTIONS) {
        if (!database.objectStoreNames.contains(name)) database.createObjectStore(name, { keyPath: "id" });
      }
    },
  });
}

export async function putItem<T extends { id: string }>(name: CollectionName, item: T): Promise<void> {
  const database = await db();
  if (database) {
    try {
      await database.put(name, item);
      return;
    } catch {
      /* fall through to localStorage */
    }
  }
  const rest = readLocal<T[]>(`collection.${name}`, []).filter((other) => other.id !== item.id);
  if (!writeLocal(`collection.${name}`, [...rest, item])) throw new Error("Could not save");
}

export async function listItems<T extends { id: string }>(name: CollectionName): Promise<T[]> {
  const fallback = readLocal<T[]>(`collection.${name}`, []);
  const database = await db();
  if (!database) return fallback;
  try {
    const stored = (await database.getAll(name)) as T[];
    const ids = new Set(stored.map((item) => item.id));
    return [...stored, ...fallback.filter((item) => !ids.has(item.id))];
  } catch {
    return fallback;
  }
}

/** Ask the browser not to clear saved art when space is low. */
export function requestPersistence(): void {
  void navigator.storage?.persist?.().catch(() => false);
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
