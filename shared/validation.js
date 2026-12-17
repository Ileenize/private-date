export const TIME_ZONE = 'Asia/Bangkok';
export const charCount = (value) => [...value].length;

export function bangkokNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

export function dateLimits(now = new Date()) {
  const { date: min } = bangkokNow(now);
  const [y, m, d] = min.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y + 1, m, 0)).getUTCDate();
  return {
    min,
    max: `${y + 1}-${String(m).padStart(2, '0')}-${String(Math.min(d, lastDay)).padStart(2, '0')}`,
  };
}

export function isRealDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Shared by browser and API; reading a saved invite deliberately permits past dates.
export function validateInvite(input, { now = new Date(), future = true, summary = false } = {}) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const data = {
    n: typeof source.n === 'string' ? source.n.trim() : '',
    d: typeof source.d === 'string' ? source.d : '',
    t: typeof source.t === 'string' ? source.t : '',
    w: typeof source.w === 'string' ? source.w.trim() : '',
    a: source.a ?? 0,
  };
  const errors = {};
  if (!data.n || charCount(data.n) > 30) errors.n = 'ใส่ชื่อเล่น 1–30 ตัวอักษรนะ';
  if (!isRealDate(data.d)) errors.d = 'เลือกวันที่ให้ถูกต้องนะ';
  else if (future) {
    const { min, max } = dateLimits(now);
    if (data.d < min || data.d > max) errors.d = 'เลือกตั้งแต่วันนี้ถึง 1 ปีข้างหน้านะ';
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.t)) errors.t = 'เลือกเวลาที่สะดวกด้วยนะ';
  else if (future && !errors.d && new Date(`${data.d}T${data.t}:00+07:00`) <= now)
    errors.t = 'เวลานี้ผ่านมาแล้ว เลือกเวลาใหม่อีกนิดนะ';
  if (!data.w || charCount(data.w) > 300) errors.w = 'บอกสิ่งที่อยากทำ 1–300 ตัวอักษรนะ';
  if (!Number.isInteger(data.a) || data.a < 0 || data.a > 3) errors.a = 'ข้อมูลการยืนยันไม่ถูกต้อง';
  if (summary) {
    if (
      typeof source.c !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/.test(source.c) ||
      !Number.isFinite(Date.parse(source.c))
    )
      errors.c = 'เวลายืนยันไม่ถูกต้อง';
    else data.c = source.c;
  }
  return { data, errors, valid: Object.keys(errors).length === 0 };
}

export function formatThaiDate(date) {
  return new Intl.DateTimeFormat('th-TH-u-ca-gregory', {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00+07:00`));
}
