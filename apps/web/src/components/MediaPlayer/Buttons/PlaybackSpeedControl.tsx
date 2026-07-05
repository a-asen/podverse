'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { FaMinus, FaPlus, FaXmark } from 'react-icons/fa6';

import {
  clampPlaybackSpeed,
  DEFAULT_PLAYBACK_SPEED,
  formatPlaybackSpeed,
  MAX_PLAYBACK_SPEED_PRESETS,
  PLAYBACK_SPEED_MAX,
  PLAYBACK_SPEED_MIN,
  PLAYBACK_SPEED_STEP,
} from '@podverse/helpers';

import { useLocalSettings } from '../../../contexts/LocalSettings';
import { useMediaPlayer } from '../../../contexts/MediaPlayer';

import styles from '../../../styles/components/MediaPlayer/Buttons/PlaybackSpeedControl.module.scss';

type Props = {
  /** Where the popover panel opens relative to the trigger. */
  verticalPosition?: 'above' | 'below';
};

export const PlaybackSpeedControl: React.FC<Props> = ({ verticalPosition = 'above' }) => {
  const tMediaPlayer = useTranslations('media_player');
  const { mpPlaybackSpeed, setMPPlaybackSpeed } = useMediaPlayer();
  const { playbackSpeedPresets, setPlaybackSpeedPresets } = useLocalSettings();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentLabel = formatPlaybackSpeed(mpPlaybackSpeed);
  const stepBy = (delta: number) => setMPPlaybackSpeed(clampPlaybackSpeed(mpPlaybackSpeed + delta));

  const isCurrentSaved = playbackSpeedPresets.includes(mpPlaybackSpeed);
  const canAddPreset = !isCurrentSaved && playbackSpeedPresets.length < MAX_PLAYBACK_SPEED_PRESETS;

  const addCurrentPreset = () => {
    if (!canAddPreset) {
      return;
    }
    setPlaybackSpeedPresets([...playbackSpeedPresets, mpPlaybackSpeed]);
  };

  const removePreset = (preset: number) => {
    setPlaybackSpeedPresets(playbackSpeedPresets.filter((value) => value !== preset));
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={tMediaPlayer('playback_speed.controls.open')}
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        {currentLabel}
      </button>
      {open && (
        <div
          className={`${styles.panel} ${verticalPosition === 'below' ? styles.below : styles.above}`}
          role="dialog"
          aria-label={tMediaPlayer('playback_speed.playback_speed')}
        >
          <div className={styles.readoutRow}>
            <span className={styles.readout}>{currentLabel}</span>
            <button
              className={styles.reset}
              type="button"
              onClick={() => setMPPlaybackSpeed(DEFAULT_PLAYBACK_SPEED)}
            >
              {tMediaPlayer('playback_speed.controls.reset')}
            </button>
          </div>

          <div className={styles.sliderRow}>
            <button
              className={styles.stepButton}
              type="button"
              aria-label={tMediaPlayer('playback_speed.controls.decrease')}
              onClick={() => stepBy(-PLAYBACK_SPEED_STEP)}
              disabled={mpPlaybackSpeed <= PLAYBACK_SPEED_MIN}
            >
              <FaMinus aria-hidden />
            </button>
            <input
              className={styles.slider}
              type="range"
              min={PLAYBACK_SPEED_MIN}
              max={PLAYBACK_SPEED_MAX}
              step={PLAYBACK_SPEED_STEP}
              value={mpPlaybackSpeed}
              aria-label={tMediaPlayer('playback_speed.controls.slider_label')}
              aria-valuetext={currentLabel}
              onChange={(event) =>
                setMPPlaybackSpeed(clampPlaybackSpeed(Number(event.target.value)))
              }
            />
            <button
              className={styles.stepButton}
              type="button"
              aria-label={tMediaPlayer('playback_speed.controls.increase')}
              onClick={() => stepBy(PLAYBACK_SPEED_STEP)}
              disabled={mpPlaybackSpeed >= PLAYBACK_SPEED_MAX}
            >
              <FaPlus aria-hidden />
            </button>
          </div>

          <div
            className={styles.presetsSection}
            aria-label={tMediaPlayer('playback_speed.controls.presets')}
          >
            {playbackSpeedPresets.map((preset) => {
              const presetLabel = formatPlaybackSpeed(preset);
              const isActive = preset === mpPlaybackSpeed;
              return (
                <span
                  key={preset}
                  className={`${styles.presetChip} ${isActive ? styles.presetChipActive : ''}`}
                >
                  <button
                    className={styles.presetApply}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setMPPlaybackSpeed(preset)}
                  >
                    {presetLabel}
                  </button>
                  <button
                    className={styles.presetRemove}
                    type="button"
                    aria-label={tMediaPlayer('playback_speed.controls.remove_preset', {
                      speed: presetLabel,
                    })}
                    onClick={() => removePreset(preset)}
                  >
                    <FaXmark aria-hidden />
                  </button>
                </span>
              );
            })}
            {canAddPreset && (
              <button
                className={styles.presetAdd}
                type="button"
                aria-label={tMediaPlayer('playback_speed.controls.add_preset', {
                  speed: currentLabel,
                })}
                onClick={addCurrentPreset}
              >
                <FaPlus aria-hidden /> {currentLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
