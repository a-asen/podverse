'use client';

import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { readHiddenEpisodes, writeHiddenEpisodes } from '../utils/hiddenEpisodesStorage';

type HiddenEpisodesContextType = {
  /** Number of episodes currently hidden on this device. */
  hiddenCount: number;
  isHidden: (idText: string | null | undefined) => boolean;
  hideEpisode: (idText: string) => void;
  unhideEpisode: (idText: string) => void;
  toggleHidden: (idText: string) => void;
  /** When true, hidden episodes are shown (session-only view toggle). */
  showHidden: boolean;
  setShowHidden: (val: boolean) => void;
};

const HiddenEpisodesContext = createContext<HiddenEpisodesContextType | undefined>(undefined);

export const HiddenEpisodesProvider = ({ children }: { children: ReactNode }) => {
  const [hiddenIdTexts, setHiddenIdTexts] = useState<Set<string>>(new Set());
  const [showHidden, setShowHidden] = useState<boolean>(false);

  // Hydrate from localStorage after mount (avoids SSR mismatch).
  useEffect(() => {
    setHiddenIdTexts(new Set(readHiddenEpisodes()));
  }, []);

  const persist = useCallback((next: Set<string>) => {
    const capped = writeHiddenEpisodes(Array.from(next));
    return new Set(capped);
  }, []);

  const isHidden = useCallback(
    (idText: string | null | undefined) => typeof idText === 'string' && hiddenIdTexts.has(idText),
    [hiddenIdTexts]
  );

  const hideEpisode = useCallback(
    (idText: string) => {
      if (!idText) {
        return;
      }
      setHiddenIdTexts((prev) => {
        if (prev.has(idText)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(idText);
        return persist(next);
      });
    },
    [persist]
  );

  const unhideEpisode = useCallback(
    (idText: string) => {
      if (!idText) {
        return;
      }
      setHiddenIdTexts((prev) => {
        if (!prev.has(idText)) {
          return prev;
        }
        const next = new Set(prev);
        next.delete(idText);
        return persist(next);
      });
    },
    [persist]
  );

  const toggleHidden = useCallback(
    (idText: string) => {
      if (hiddenIdTexts.has(idText)) {
        unhideEpisode(idText);
      } else {
        hideEpisode(idText);
      }
    },
    [hiddenIdTexts, hideEpisode, unhideEpisode]
  );

  const value = useMemo(
    () => ({
      hiddenCount: hiddenIdTexts.size,
      isHidden,
      hideEpisode,
      unhideEpisode,
      toggleHidden,
      showHidden,
      setShowHidden,
    }),
    [hiddenIdTexts, isHidden, hideEpisode, unhideEpisode, toggleHidden, showHidden]
  );

  return <HiddenEpisodesContext.Provider value={value}>{children}</HiddenEpisodesContext.Provider>;
};

export function useHiddenEpisodes() {
  const ctx = useContext(HiddenEpisodesContext);
  if (!ctx) {
    throw new Error('useHiddenEpisodes must be used within a HiddenEpisodesProvider');
  }
  return ctx;
}
