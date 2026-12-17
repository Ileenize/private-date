import { decodePayload, encodePayload, makeSummaryUrl } from '../lib/payload';
import { validateInvite } from '../../shared/validation.js';

export const storageMode = import.meta.env.VITE_STORAGE_MODE?.trim().toLowerCase() || 'server';
if (!['server', 'url'].includes(storageMode))
  throw new Error('VITE_STORAGE_MODE must be server or url');

async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      signal: options.signal
        ? AbortSignal.any([options.signal, AbortSignal.timeout(12000)])
        : AbortSignal.timeout(12000),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    const unavailable = new Error('เชื่อมต่อไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้งนะ');
    unavailable.status = 503;
    throw unavailable;
  }
  let body;
  try {
    body = await response.json();
  } catch {
    console.error(`API ${path} returned non-JSON response (${response.status})`);
    const unavailable = new Error('ยังเชื่อมต่อระบบบันทึกไม่ได้ ลองอีกครั้งนะ');
    unavailable.status = response.status;
    throw unavailable;
  }
  if (!response.ok) {
    const error = new Error(body.message || 'ทำรายการไม่สำเร็จ');
    error.status = response.status;
    error.errors = body.errors;
    throw error;
  }
  return body;
}

export async function loadInvite(search, signal) {
  const params = new URLSearchParams(search);
  if (params.has('r')) {
    try {
      return decodePayload(params.get('r'));
    } catch {
      const error = new Error('ลิงก์สรุปนี้ไม่สมบูรณ์ เริ่มนัดใหม่ได้เลยนะ');
      error.status = 400;
      throw error;
    }
  }
  if (params.has('id')) {
    if (storageMode === 'url') {
      const error = new Error('ลิงก์นัดหมายนี้ต้องเปิดผ่านเซิร์ฟเวอร์ เริ่มนัดใหม่ได้เลยนะ');
      error.status = 404;
      throw error;
    }
    const token = params.get('id');
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
      const error = new Error('ลิงก์นัดหมายไม่ถูกต้อง เริ่มใหม่ได้เลยนะ');
      error.status = 400;
      throw error;
    }
    const { invite } = await api(`/invites/${encodeURIComponent(token)}`, { signal });
    if (!validateInvite(invite, { future: false, summary: true }).valid)
      throw new Error('ข้อมูลนัดหมายไม่สมบูรณ์');
    return invite;
  }
  return null;
}

export async function saveInvite(input) {
  const result = validateInvite(input);
  if (!result.valid) {
    const error = new Error('วันหรือเวลานี้อาจผ่านมาแล้ว กลับไปแก้ไขข้อมูลอีกครั้งนะ');
    error.errors = result.errors;
    throw error;
  }
  if (storageMode === 'url') {
    const invite = { ...result.data, c: new Date().toISOString() };
    return { invite, url: makeSummaryUrl('r', encodePayload(invite)) };
  }
  try {
    const { invite, token } = await api('/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result.data),
    });
    return { invite, url: makeSummaryUrl('id', token) };
  } catch (error) {
    if (error.status === 503) {
      const invite = { ...result.data, c: new Date().toISOString() };
      return { invite, url: makeSummaryUrl('r', encodePayload(invite)) };
    }
    throw error;
  }
}
