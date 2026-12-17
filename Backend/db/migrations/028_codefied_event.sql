-- Codefied 26.2 registrations and announcements.
CREATE TABLE codefied_registrations (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  codeforces_handle TEXT NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE codefied_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link_url TEXT,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX codefied_announcements_created_at_idx ON codefied_announcements(created_at DESC);
