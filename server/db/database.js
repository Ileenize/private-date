import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

const parseHistoryRow = (row) => ({
  ...row,
  old_data: row.old_data ? JSON.parse(row.old_data) : null,
  new_data: row.new_data ? JSON.parse(row.new_data) : null,
});

export function createDatabase(path = 'server/data/invites.sqlite') {
  if (path !== ':memory:') mkdirSync(dirname(resolve(path)), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  const { user_version: userVersion } = db.prepare('PRAGMA user_version').get();
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  if (userVersion < 2) {
    db.exec(`
      BEGIN IMMEDIATE;
      INSERT INTO invite_history (token_hash, action, old_data, new_data, changed_at)
      SELECT
        i.token_hash,
        'INSERT',
        NULL,
        json_object(
          'nickname', i.nickname,
          'date', i.date,
          'time', i.time,
          'wish', i.wish,
          'decline_attempts', i.decline_attempts,
          'confirmed_at', i.confirmed_at
        ),
        i.confirmed_at
      FROM invites i
      WHERE NOT EXISTS (
        SELECT 1 FROM invite_history h WHERE h.token_hash = i.token_hash
      );
      PRAGMA user_version = 2;
      COMMIT;
    `);
  }
  const insert = db.prepare(
    'INSERT INTO invites (token_hash, nickname, date, time, wish, decline_attempts, confirmed_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  const select = db.prepare(
    'SELECT nickname AS n, date AS d, time AS t, wish AS w, decline_attempts AS a, confirmed_at AS c FROM invites WHERE token_hash = ?',
  );
  const selectAllHistory = db.prepare(
    'SELECT id, token_hash, action, old_data, new_data, changed_at FROM invite_history ORDER BY id ASC',
  );
  const selectTokenHistory = db.prepare(
    'SELECT id, token_hash, action, old_data, new_data, changed_at FROM invite_history WHERE token_hash = ? ORDER BY id ASC',
  );
  return {
    create(data) {
      const token = randomBytes(32).toString('base64url');
      insert.run(hashToken(token), data.n, data.d, data.t, data.w, data.a, data.c);
      return token;
    },
    get(token) {
      return select.get(hashToken(token));
    },
    getHistory(token) {
      const rows = token ? selectTokenHistory.all(hashToken(token)) : selectAllHistory.all();
      return rows.map(parseHistoryRow);
    },
    close() {
      db.close();
    },
  };
}
