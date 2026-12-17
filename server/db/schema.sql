CREATE TABLE IF NOT EXISTS invites (
  token_hash TEXT PRIMARY KEY NOT NULL,
  nickname TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  wish TEXT NOT NULL,
  decline_attempts INTEGER NOT NULL DEFAULT 0 CHECK (decline_attempts BETWEEN 0 AND 3),
  confirmed_at TEXT NOT NULL
);
PRAGMA user_version = 1;
