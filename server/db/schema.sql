CREATE TABLE IF NOT EXISTS invites (
  token_hash TEXT PRIMARY KEY NOT NULL,
  nickname TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  wish TEXT NOT NULL,
  decline_attempts INTEGER NOT NULL DEFAULT 0 CHECK (decline_attempts BETWEEN 0 AND 3),
  confirmed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS invite_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_hash TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data TEXT,
  new_data TEXT,
  changed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_invite_history_token_hash ON invite_history (token_hash, id);

CREATE TRIGGER IF NOT EXISTS invites_after_insert
AFTER INSERT ON invites
BEGIN
  INSERT INTO invite_history (token_hash, action, old_data, new_data, changed_at)
  VALUES (
    NEW.token_hash,
    'INSERT',
    NULL,
    json_object(
      'nickname', NEW.nickname,
      'date', NEW.date,
      'time', NEW.time,
      'wish', NEW.wish,
      'decline_attempts', NEW.decline_attempts,
      'confirmed_at', NEW.confirmed_at
    ),
    NEW.confirmed_at
  );
END;

CREATE TRIGGER IF NOT EXISTS invites_after_update
AFTER UPDATE ON invites
BEGIN
  INSERT INTO invite_history (token_hash, action, old_data, new_data)
  VALUES (
    NEW.token_hash,
    'UPDATE',
    json_object(
      'nickname', OLD.nickname,
      'date', OLD.date,
      'time', OLD.time,
      'wish', OLD.wish,
      'decline_attempts', OLD.decline_attempts,
      'confirmed_at', OLD.confirmed_at
    ),
    json_object(
      'nickname', NEW.nickname,
      'date', NEW.date,
      'time', NEW.time,
      'wish', NEW.wish,
      'decline_attempts', NEW.decline_attempts,
      'confirmed_at', NEW.confirmed_at
    )
  );
END;

CREATE TRIGGER IF NOT EXISTS invites_after_delete
AFTER DELETE ON invites
BEGIN
  INSERT INTO invite_history (token_hash, action, old_data, new_data)
  VALUES (
    OLD.token_hash,
    'DELETE',
    json_object(
      'nickname', OLD.nickname,
      'date', OLD.date,
      'time', OLD.time,
      'wish', OLD.wish,
      'decline_attempts', OLD.decline_attempts,
      'confirmed_at', OLD.confirmed_at
    ),
    NULL
  );
END;
