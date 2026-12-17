import { formatThaiDate } from '../../shared/validation.js';

export function summaryText(invite) {
  return `มีนัดแล้วนะ ♡\nนัดเดทกับ ${invite.n}\n${formatThaiDate(invite.d)} เวลา ${invite.t} น. (เวลาไทย)\nอยากไปทำอะไร: ${invite.w}\nแล้วเจอกันนะ!`;
}

const stamp = (date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
const escapeIcs = (value) =>
  value
    .replaceAll('\\', '\\\\')
    .replaceAll('\r', '')
    .replaceAll('\n', '\\n')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,');

function dates(invite) {
  const start = new Date(`${invite.d}T${invite.t}:00+07:00`);
  return [stamp(start), stamp(new Date(start.getTime() + 2 * 60 * 60 * 1000))];
}

// RFC 5545 folds lines at 75 UTF-8 octets, never in the middle of a Thai character.
function fold(line) {
  const encoder = new TextEncoder();
  let result = '',
    count = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (count + size > 75) {
      result += '\r\n ';
      count = 1;
    }
    result += character;
    count += size;
  }
  return result;
}

export function calendarFile(invite) {
  const [start, end] = dates(invite);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Little Date//TH',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${Date.parse(invite.c)}-${start}@little-date`,
    `DTSTAMP:${stamp(new Date(invite.c))}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(`นัดเดทกับ ${invite.n} ♡`)}`,
    `DESCRIPTION:${escapeIcs(`${invite.w}\nเวลาไทย • กำหนดระยะเวลาไว้ 2 ชั่วโมง ปรับได้ในปฏิทิน`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}

export function downloadCalendar(invite) {
  const url = URL.createObjectURL(
    new Blob([calendarFile(invite)], { type: 'text/calendar;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = `little-date-${invite.d}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function googleCalendarUrl(invite) {
  const [start, end] = dates(invite);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: `นัดเดทกับ ${invite.n} ♡`,
    dates: `${start}/${end}`,
    details: invite.w,
    ctz: 'Asia/Bangkok',
  })}`;
}
