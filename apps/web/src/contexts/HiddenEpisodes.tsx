'use client';

import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getApiRequestService } from '../factories/apiRequestService';
import { readHiddenEpisodes, writeHiddenEpisodes } from '../utils/hiddenEpisodesStorage';
import { useAccount } from './Account';

/** Minimal shape needed to identify an episode for hiding. */
export type HideableItem = { id: number; id_text: string };

type HiddenEpisodesContextType = {
  /** Number of episodes currently hidden (account for logged-in users, else device). */
  hiddenCount: number;
  isHidden: (item: HideableItem | null | undefined) => boolean;
  hideEpisode: (item: HideableItem) => void;
  unhideEpisode: (item: HideableItem) => void;
  toggleHidden: (item: HideableItem) => void;
  /** When true, hidden episodes are shown (session-only view toggle). */
  showHidden: boolean;
  setShowHidden: (val: boolean) => void;
};

const HiddenEpisodesContext = createContext<HiddenEpisodesContextType | undefined>(undefined);

export const HiddenEpisodesProvider = ({ children }: { children: ReactNode }) => {
  const { loggedInAccount, setLoggedInAccount } = useAccount();
  const isLoggedIn = !!loggedInAccount;

  // Anonymous fallback: hidden episode id_texts persisted on this device.
  const [localHiddenIdTexts, setLocalHiddenIdTexts] = useState<Set<string>>(new Set());
  const [showHidden, setShowHidden] = useState<boolean>(false);

  // Hydrate device-level set from localStorage after mount (avoids SSR mismatch).
  useEffect(() => {
    setLocalHiddenIdTexts(new Set(readHiddenEpisodes()));
  }, []);

  // For logged-in users the source of truth is the account's hidden items (numeric
  // item ids), which sync across devices via /auth/me.
  const accountHiddenItemIds = useMemo(
    () => new Set((loggedInAccount?.account_hidden_items ?? []).map((h) => h.item_id)),
    [loggedInAccount]
  );

  const persistLocal = useCallback((next: Set<string>) => {
    const capped = writeHiddenEpisodes(Array.from(next));
    return new Set(capped);
  }, []);

  const isHidden = useCallback(
    (item: HideableItem | null | undefined) => {
      if (!item) {
        return false;
      }
      return isLoggedIn ? accountHiddenItemIds.has(item.id) : localHiddenIdTexts.has(item.id_text);
    },
    [isLoggedIn, accountHiddenItemIds, localHiddenIdTexts]
  );

  const hideEpisode = useCallback(
    (item: HideableItem) => {
      if (!item?.id_text) {
        return;
      }
      if (isLoggedIn) {
        getApiRequestService()
          .reqAccountHideItem({ item_id_text: item.id_text })
          .then(setLoggedInAccount)
          .catch(() => {
            // ignore; the account set is unchanged on failure
          });
        return;
      }
      setLocalHiddenIdTexts((prev) => {
        if (prev.has(item.id_text)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(item.id_text);
        return persistLocal(next);
      });
    },
    [isLoggedIn, setLoggedInAccount, persistLocal]
  );

  const unhideEpisode = useCallback(
    (item: HideableItem) => {
      if (!item?.id_text) {
        return;
      }
      if (isLoggedIn) {
        getApiRequestService()
          .reqAccountUnhideItem({ item_id_text: item.id_text })
          .then(setLoggedInAccount)
          .catch(() => {
            // ignore; the account set is unchanged on failure
          });
        return;
      }
      setLocalHiddenIdTexts((prev) => {
        if (!prev.has(item.id_text)) {
          return prev;
        }
        const next = new Set(prev);
        next.delete(item.id_text);
        return persistLocal(next);
      });
    },
    [isLoggedIn, setLoggedInAccount, persistLocal]
  );

  const toggleHidden = useCallback(
    (item: HideableItem) => {
      if (isHidden(item)) {
        unhideEpisode(item);
      } else {
        hideEpisode(item);
      }
    },
    [isHidden, hideEpisode, unhideEpisode]
  );

  const hiddenCount = isLoggedIn ? accountHiddenItemIds.size : localHiddenIdTexts.size;

  const value = useMemo(
    () => ({
      hiddenCount,
      isHidden,
      hideEpisode,
      unhideEpisode,
      toggleHidden,
      showHidden,
      setShowHidden,
    }),
    [hiddenCount, isHidden, hideEpisode, unhideEpisode, toggleHidden, showHidden]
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
