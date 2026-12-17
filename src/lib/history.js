import { validateInvite } from '../../shared/validation.js';

const STORAGE_KEY = 'little-date:history:v1';
const MAX_ENTRIES = 50;

function safeRead() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWrite(entries) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota / private mode failures gracefully.
  }
}

export function getHistoryEntryId(invite) {
  return [invite.c, invite.d, invite.t, invite.n, invite.w].join('|');
}

function normalizeSearch(search) {
  if (typeof search !== 'string') return '';
  const trimmed = search.trim();
  return /^\?(?:r=[A-Za-z0-9_-]+|id=[A-Za-z0-9_-]{43})$/.test(trimmed) ? trimmed : '';
}

export function loadHistory() {
  const valid = [];
  const seen = new Set();
  for (const item of safeRead()) {
    if (!item || typeof item !== 'object') continue;
    const checked = validateInvite(item.invite, { future: false, summary: true });
    const search = normalizeSearch(item.search);
    if (!checked.valid || !search) continue;
    const id = getHistoryEntryId(checked.data);
    if (seen.has(id)) continue;
    seen.add(id);
    valid.push({
      id,
      invite: checked.data,
      search,
      savedAt: typeof item.savedAt === 'string' ? item.savedAt : checked.data.c,
    });
  }
  return valid.slice(0, MAX_ENTRIES);
}

export function isInviteSaved(invite, entries) {
  if (!invite) return false;
  const id = getHistoryEntryId(invite);
  return entries.some((entry) => entry.id === id);
}

export function saveHistoryEntry(invite, search) {
  const checked = validateInvite(invite, { future: false, summary: true });
  const normalizedSearch = normalizeSearch(search);
  if (!checked.valid || !normalizedSearch) return loadHistory();
  const id = getHistoryEntryId(checked.data);
  const next = [
    {
      id,
      invite: checked.data,
      search: normalizedSearch,
      savedAt: new Date().toISOString(),
    },
    ...loadHistory().filter((entry) => entry.id !== id),
  ].slice(0, MAX_ENTRIES);
  safeWrite(next);
  return next;
}

export function removeHistoryEntry(id) {
  const next = loadHistory().filter((entry) => entry.id !== id);
  safeWrite(next);
  return next;
}

export function clearHistory() {
  safeWrite([]);
  return [];
}

export function buildHistoryPath(entry) {
  return `${window.location.pathname}${entry.search}`;
}

export function buildHistoryUrl(entry) {
  return `${window.location.origin}${buildHistoryPath(entry)}`;
}
