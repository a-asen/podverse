import { LOCAL_STORAGE } from '../constants/localStorage';

export const HIDDEN_EPISODES_SNAPSHOT_VERSION = 1 as const;

/** Cap on how many hidden episode ids we retain (oldest are dropped first). */
export const MAX_HIDDEN_EPISODES = 5000;

export type HiddenEpisodesSnapshotV1 = {
  v: typeof HIDDEN_EPISODES_SNAPSHOT_VERSION;
  /** Item id_texts, oldest first. */
  id_texts: string[];
  updated_at: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseHiddenEpisodesSnapshot(raw: string | null): string[] {
  if (raw === null || raw === '') {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.v !== HIDDEN_EPISODES_SNAPSHOT_VERSION) {
      return [];
    }
    if (!Array.isArray(parsed.id_texts)) {
      return [];
    }
    const seen = new Set<string>();
    const result: string[] = [];
    for (const value of parsed.id_texts) {
      if (typeof value === 'string' && value.length > 0 && !seen.has(value)) {
        seen.add(value);
        result.push(value);
      }
    }
    return result.slice(-MAX_HIDDEN_EPISODES);
  } catch {
    return [];
  }
}

export function readHiddenEpisodes(storage?: Storage): string[] {
  if (typeof window === 'undefined') {
    return [];
  }
  const store = storage ?? window.localStorage;
  return parseHiddenEpisodesSnapshot(store.getItem(LOCAL_STORAGE.HIDDEN_EPISODES_KEY));
}

export function writeHiddenEpisodes(idTexts: string[], storage?: Storage): string[] {
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const value of idTexts) {
    if (typeof value === 'string' && value.length > 0 && !seen.has(value)) {
      seen.add(value);
      deduped.push(value);
    }
  }
  const capped = deduped.slice(-MAX_HIDDEN_EPISODES);

  if (typeof window !== 'undefined') {
    const store = storage ?? window.localStorage;
    const snapshot: HiddenEpisodesSnapshotV1 = {
      v: HIDDEN_EPISODES_SNAPSHOT_VERSION,
      id_texts: capped,
      updated_at: new Date().toISOString(),
    };
    store.setItem(LOCAL_STORAGE.HIDDEN_EPISODES_KEY, JSON.stringify(snapshot));
  }

  return capped;
}
