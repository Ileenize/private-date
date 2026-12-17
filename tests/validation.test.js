import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bangkokNow,
  charCount,
  dateLimits,
  formatThaiDate,
  validateInvite,
} from '../shared/validation.js';
import { encodePayload, decodePayload } from '../src/lib/payload.js';
import { calendarFile, googleCalendarUrl } from '../src/lib/calendar.js';

const now = new Date('2026-12-17T13:00:00Z');
const valid = {
  n: '  บีม 🥰  ',
  d: '2026-12-20',
  t: '17:30',
  w: 'ชาบู\nคาเฟ่ 🧋',
  a: 3,
  c: now.toISOString(),
};

test('Bangkok date boundaries, leap-day maximum and Gregorian Thai display', () => {
  assert.deepEqual(bangkokNow(new Date('2026-12-17T18:30:00Z')), {
    date: '2026-12-18',
    time: '01:30',
  });
  assert.deepEqual(dateLimits(new Date('2028-02-29T04:00:00Z')), {
    min: '2028-02-29',
    max: '2029-02-28',
  });
  assert.equal(formatThaiDate(valid.d), '20 ธันวาคม 2026');
});
test('trim, Unicode character counting, required and maximum lengths', () => {
  assert.equal(validateInvite(valid, { now }).data.n, 'บีม 🥰');
  assert.equal(charCount('😀'), 1);
  for (const field of ['n', 'w', 'd', 't'])
    assert.ok(validateInvite({ ...valid, [field]: '   ' }, { now }).errors[field]);
  assert.ok(validateInvite({ ...valid, n: '😀'.repeat(31) }, { now }).errors.n);
  assert.ok(validateInvite({ ...valid, w: 'ก'.repeat(301) }, { now }).errors.w);
  assert.equal(validateInvite({ ...valid, w: '😀'.repeat(300) }, { now }).valid, true);
});
test('reject impossible dates, old dates, over-one-year dates and elapsed current time', () => {
  for (const d of ['2026-02-30', '2026-12-16', '2027-12-18', 'no-date'])
    assert.ok(validateInvite({ ...valid, d }, { now }).errors.d);
  for (const t of ['24:00', '12:60', '8:00'])
    assert.ok(validateInvite({ ...valid, t }, { now }).errors.t);
  assert.ok(validateInvite({ ...valid, d: '2026-12-17', t: '20:00' }, { now }).errors.t);
  assert.equal(validateInvite({ ...valid, d: '2026-12-17', t: '20:01' }, { now }).valid, true);
  assert.ok(validateInvite({ ...valid, a: 4 }, { now }).errors.a);
});
test('URL payload roundtrips Thai, emoji, newlines and old summaries', () => {
  const data = validateInvite(valid, { now, summary: true }).data;
  assert.deepEqual(decodePayload(encodePayload(data)), data);
  assert.equal(
    validateInvite(data, { future: false, summary: true, now: new Date('2030-01-01') }).valid,
    true,
  );
  assert.equal(validateInvite({ ...data, w: '<img src=x onerror=alert(1)>' }, { now }).valid, true);
});
test('corrupt, oversized and invalid payloads never decode', () => {
  for (const input of [
    '',
    '%xx',
    'a',
    'x'.repeat(8001),
    encodePayload({ ...valid, t: '99:99' }),
    encodePayload({ ...valid, c: 'yesterday' }),
    encodePayload(null),
    encodePayload([]),
  ])
    assert.throws(() => decodePayload(input));
});
test('calendar converts Bangkok to UTC, escapes content and folds UTF-8 lines', () => {
  const text = calendarFile({ ...valid, n: 'บีม', w: 'กาแฟ, ขนม;\n'.repeat(20) });
  assert.ok(text.includes('DTSTART:20261220T103000Z'));
  assert.ok(text.includes('DTEND:20261220T123000Z'));
  assert.ok(text.includes('\\,'));
  assert.ok(text.includes('\\;'));
  assert.ok(text.includes('\\n'));
  for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  assert.equal(new URL(googleCalendarUrl(valid)).searchParams.get('ctz'), 'Asia/Bangkok');
});
