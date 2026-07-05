/**
 * Playback speed is a free / continuous value (fine-grained control) rather than a
 * fixed set of presets. Values are clamped to [PLAYBACK_SPEED_MIN, PLAYBACK_SPEED_MAX]
 * and snapped to PLAYBACK_SPEED_STEP so the slider and preset chips stay in sync.
 */
export type PlaybackSpeedValue = number;

export const PLAYBACK_SPEED_MIN = 0.5;
export const PLAYBACK_SPEED_MAX = 3.0;
/** Slider / keyboard increment. Values are snapped to this step. */
export const PLAYBACK_SPEED_STEP = 0.05;

export const DEFAULT_PLAYBACK_SPEED: PlaybackSpeedValue = 1.0;

/** Preset chips shown in the speed popover before the user customizes them. */
export const DEFAULT_PLAYBACK_SPEED_PRESETS: readonly PlaybackSpeedValue[] = [1.0, 1.25, 1.5, 2.0];

/** Max number of user preset chips we persist. */
export const MAX_PLAYBACK_SPEED_PRESETS = 8;

/** Clamp to the allowed range and snap to the nearest step (2 decimal places). */
export function clampPlaybackSpeed(value: number): PlaybackSpeedValue {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_PLAYBACK_SPEED;
  }
  const clamped = Math.min(PLAYBACK_SPEED_MAX, Math.max(PLAYBACK_SPEED_MIN, value));
  const snapped = Math.round(clamped / PLAYBACK_SPEED_STEP) * PLAYBACK_SPEED_STEP;
  return Number(snapped.toFixed(2));
}

/** Whether a value is a valid, in-range playback speed (already snapped). */
export function isValidPlaybackSpeed(value: unknown): value is PlaybackSpeedValue {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= PLAYBACK_SPEED_MIN &&
    value <= PLAYBACK_SPEED_MAX
  );
}

/** Format a speed for display, e.g. 1 -> "1x", 1.5 -> "1.5x", 1.35 -> "1.35x". */
export function formatPlaybackSpeed(value: PlaybackSpeedValue): string {
  const rounded = Number(clampPlaybackSpeed(value).toFixed(2));
  return `${rounded}x`;
}

/** Sanitize + de-dupe a list of preset chips, keeping ascending order. */
export function normalizePlaybackSpeedPresets(
  presets: readonly number[]
): PlaybackSpeedValue[] {
  const seen = new Set<number>();
  const result: PlaybackSpeedValue[] = [];
  for (const raw of presets) {
    const value = clampPlaybackSpeed(raw);
    if (!seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  result.sort((a, b) => a - b);
  return result.slice(0, MAX_PLAYBACK_SPEED_PRESETS);
}

/**
 * Cycle to the next preset above the current speed (wrapping to the lowest).
 * Used by the minimal embed player, which keeps a tap-to-cycle control.
 */
export function getNextPlaybackSpeed(
  current: PlaybackSpeedValue,
  presets: readonly PlaybackSpeedValue[] = DEFAULT_PLAYBACK_SPEED_PRESETS
): PlaybackSpeedValue {
  const ordered = normalizePlaybackSpeedPresets(presets);
  if (ordered.length === 0) {
    return DEFAULT_PLAYBACK_SPEED;
  }
  const currentSnapped = clampPlaybackSpeed(current);
  const next = ordered.find((speed) => speed > currentSnapped);
  return next ?? ordered[0] ?? DEFAULT_PLAYBACK_SPEED;
}
