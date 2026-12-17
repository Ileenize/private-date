import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export function createDatabase(path = 'server/data/invites.sqlite') {
  if (path !== ':memory:') mkdirSync(dirname(resolve(path)), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const insert = db.prepare(
    'INSERT INTO invites (token_hash, nickname, date, time, wish, decline_attempts, confirmed_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  const select = db.prepare(
    'SELECT nickname AS n, date AS d, time AS t, wish AS w, decline_attempts AS a, confirmed_at AS c FROM invites WHERE token_hash = ?',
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
    close() {
      db.close();
    },
  };
}
