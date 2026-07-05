'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { useHiddenEpisodes } from '../../../../contexts/HiddenEpisodes';

import styles from '../../../../styles/components/Common/Podcast/Episode/HiddenEpisodesToggle.module.scss';

export const HiddenEpisodesToggle: React.FC = () => {
  const tFeatures = useTranslations('features');
  const { hiddenCount, showHidden, setShowHidden } = useHiddenEpisodes();

  // Nothing hidden on this device — no reason to show the filter.
  if (hiddenCount === 0) {
    return null;
  }

  return (
    <label className={styles.toggle}>
      <input
        type="checkbox"
        checked={showHidden}
        onChange={(event) => setShowHidden(event.target.checked)}
      />
      <span>{tFeatures('hide.show_hidden_with_count', { count: hiddenCount })}</span>
    </label>
  );
};
