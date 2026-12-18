-- Keep the single Codefied 26.2 page compatible with databases where the
-- multi-event schema migration was already applied.
CREATE TABLE IF NOT EXISTS codefied_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 14 CHECK (duration_days BETWEEN 1 AND 60),
  questions_per_day INTEGER NOT NULL DEFAULT 2 CHECK (questions_per_day BETWEEN 1 AND 20),
  daily_post_time TIME NOT NULL DEFAULT '12:00',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  registration_open BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE codefied_registrations
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES codefied_events(id) ON DELETE CASCADE;
ALTER TABLE codefied_announcements
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES codefied_events(id) ON DELETE CASCADE;

INSERT INTO codefied_events (slug, title, description, starts_at, duration_days, questions_per_day, daily_post_time, timezone)
VALUES (
  'codefied-26-2',
  'Codefied 26.2',
  'A 14-day competitive programming challenge by Knuth Programming Hub, hosted on Codeforces.',
  TIMESTAMPTZ '2026-11-20 12:00:00 Asia/Kolkata',
  14,
  2,
  TIME '12:00',
  'Asia/Kolkata'
)
ON CONFLICT (slug) DO NOTHING;

UPDATE codefied_registrations
   SET event_id = (SELECT id FROM codefied_events WHERE slug = 'codefied-26-2')
 WHERE event_id IS NULL;
UPDATE codefied_announcements
   SET event_id = (SELECT id FROM codefied_events WHERE slug = 'codefied-26-2')
 WHERE event_id IS NULL;

ALTER TABLE codefied_registrations ALTER COLUMN event_id SET NOT NULL;
ALTER TABLE codefied_announcements ALTER COLUMN event_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS codefied_registrations_event_idx
  ON codefied_registrations (event_id, registered_at DESC);
CREATE INDEX IF NOT EXISTS codefied_announcements_event_idx
  ON codefied_announcements (event_id, created_at DESC);
