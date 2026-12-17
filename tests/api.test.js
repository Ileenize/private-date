import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDatabase } from '../server/db/database.js';
import { createApp } from '../server/app.js';
import { bangkokNow } from '../shared/validation.js';

const data = () => ({
  n: 'บีม 🥰',
  d: bangkokNow(new Date(Date.now() + 86400000)).date,
  t: '18:30',
  w: 'ชาบู\nชานม',
  a: 2,
});

test('API persists immutable summaries, validates input, hides unrelated data and blocks foreign origins', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'little-date-test-'));
  const path = join(folder, 'data.sqlite');
  let db = createDatabase(path);
  const server = createApp(db).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const post = (body, origin = url) =>
    fetch(`${url}/api/invites`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify(body),
    });
  let token;
  try {
    const created = await post(data());
    assert.equal(created.status, 201);
    assert.equal(created.headers.get('cache-control'), 'no-store');
    assert.equal(created.headers.get('referrer-policy'), 'no-referrer');
    const body = await created.json();
    token = body.token;
    assert.match(token, /^[\w-]{43}$/);
    assert.equal(body.invite.n, data().n);
    const found = await fetch(`${url}/api/invites/${token}`);
    assert.deepEqual((await found.json()).invite, body.invite);
    const invalid = await post({ ...data(), n: ' ' });
    assert.equal(invalid.status, 400);
    assert.ok((await invalid.json()).errors.n);
    assert.equal((await post(data(), 'https://foreign.example')).status, 403);
    assert.equal((await fetch(`${url}/api/invites`)).status, 404);
    assert.equal((await fetch(`${url}/api/invites/incorrect`)).status, 404);
    assert.equal((await fetch(`${url}/api/invites/${'a'.repeat(43)}`)).status, 404);
    assert.equal(
      (
        await fetch(`${url}/api/invites/${token}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ n: 'changed' }),
        })
      ).status,
      404,
    );
    assert.equal(
      (
        await fetch(`${url}/api/invites`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{',
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await fetch(`${url}/api/invites`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ w: 'x'.repeat(10000) }),
        })
      ).status,
      413,
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
  try {
    db = createDatabase(path);
    assert.equal(db.get(token).w, data().w);
    assert.equal(db.get('another-token'), undefined);
    const history = db.getHistory(token);
    assert.equal(history.length, 1);
    assert.equal(history[0].action, 'INSERT');
    assert.equal(history[0].old_data, null);
    assert.equal(history[0].new_data.wish, data().w);
  } finally {
    db.close();
    rmSync(folder, { recursive: true, force: true });
  }
});

test('SQLite triggers log updates and deletes, and v1 databases migrate with baseline history', () => {
  const folder = mkdtempSync(join(tmpdir(), 'little-date-history-'));
  const path = join(folder, 'v1.sqlite');
  const legacyDb = new DatabaseSync(path);
  legacyDb.exec(`
    CREATE TABLE invites (
      token_hash TEXT PRIMARY KEY NOT NULL,
      nickname TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      wish TEXT NOT NULL,
      decline_attempts INTEGER NOT NULL DEFAULT 0,
      confirmed_at TEXT NOT NULL
    );
    INSERT INTO invites VALUES ('legacy-hash', 'ตุน', '2026-12-20', '23:00', 'ชาบู', 3, '2026-12-17T14:04:37.782Z');
    PRAGMA user_version = 1;
  `);
  legacyDb.close();

  const db = createDatabase(path);
  try {
    const initial = db.getHistory();
    assert.equal(initial.length, 1);
    assert.equal(initial[0].action, 'INSERT');
    assert.equal(initial[0].token_hash, 'legacy-hash');
    assert.equal(initial[0].new_data.nickname, 'ตุน');
    assert.equal(initial[0].changed_at, '2026-12-17T14:04:37.782Z');
  } finally {
    db.close();
  }

  // Reopening an already migrated DB should not duplicate baseline rows, and direct SQL edits are logged.
  const raw = new DatabaseSync(path);
  try {
    raw.prepare("UPDATE invites SET wish = 'กินของอร่อย' WHERE token_hash = ?").run('legacy-hash');
    raw.prepare('DELETE FROM invites WHERE token_hash = ?').run('legacy-hash');
  } finally {
    raw.close();
  }

  const reopened = createDatabase(path);
  try {
    const all = reopened.getHistory();
    assert.deepEqual(
      all.map((row) => row.action),
      ['INSERT', 'UPDATE', 'DELETE'],
    );
    assert.equal(all[1].old_data.wish, 'ชาบู');
    assert.equal(all[1].new_data.wish, 'กินของอร่อย');
    assert.equal(all[2].old_data.wish, 'กินของอร่อย');
    assert.equal(all[2].new_data, null);
  } finally {
    reopened.close();
    rmSync(folder, { recursive: true, force: true });
  }
});
