-- 0002 migration

-- Add a per-account preferred playback speed so the fine-grained speed control
-- syncs across devices for logged-in users. Range mirrors the app clamp
-- (PLAYBACK_SPEED_MIN..PLAYBACK_SPEED_MAX = 0.5..3.0), default 1.0 (normal speed).

ALTER TABLE public.account_settings_playback
  ADD COLUMN preferred_playback_speed real DEFAULT 1.0 NOT NULL;

ALTER TABLE public.account_settings_playback
  ADD CONSTRAINT account_settings_playback_preferred_playback_speed_check
  CHECK (preferred_playback_speed >= 0.5 AND preferred_playback_speed <= 3.0);
