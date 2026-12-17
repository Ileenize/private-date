import { validateInvite } from '../../shared/validation.js';

export function encodePayload(invite) {
  const bytes = new TextEncoder().encode(JSON.stringify(invite));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function decodePayload(encoded) {
  if (!encoded || encoded.length > 8000 || !/^[A-Za-z0-9_-]+$/.test(encoded))
    throw new Error('ลิงก์สรุปไม่ถูกต้อง');
  const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  const result = validateInvite(parsed, { future: false, summary: true });
  if (!result.valid) throw new Error('ข้อมูลในลิงก์ไม่ครบถ้วน');
  return result.data;
}

export function makeSummaryUrl(key, value) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set(key, value);
  return url.toString();
}
