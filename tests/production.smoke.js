// Run after npm run build. Uses an isolated in-memory database.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createApp } from '../server/app.js';
import { createDatabase } from '../server/db/database.js';
import { bangkokNow } from '../shared/validation.js';

const database = createDatabase(':memory:');
const server = createApp(database).listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
let browser;
try {
  browser = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : {},
  );
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  const apiRequests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
  });
  const response = await page.goto(`http://127.0.0.1:${server.address().port}`);
  assert.ok(response.headers()['content-security-policy']);
  await page.getByRole('heading', { name: 'ไปเดทกันไหม?' }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
      `Horizontal overflow at ${width}px`,
    );
  }
  await page.setViewportSize({ width: 320, height: 740 });
  if (process.env.REVIEW_SCREENSHOTS)
    await page.screenshot({ path: '/tmp/little-date-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  if (process.env.REVIEW_SCREENSHOTS)
    await page.screenshot({ path: '/tmp/little-date-desktop.png', fullPage: true });
  await page.getByLabel('เรียกเธอว่าอะไรดี').fill('บีม 🥰');
  await page.getByLabel('วันไหนดี').fill(bangkokNow(new Date(Date.now() + 86400000)).date);
  await page.getByLabel('กี่โมงดี').fill('18:30');
  await page.getByLabel('อยากไปไหน').fill('กินชาบูแล้วไปเดินเล่นด้วยกัน 🧋');
  await page.getByRole('button', { name: 'ตกลง ไปเดทกัน' }).click();
  await page.getByRole('dialog').waitFor();
  if (process.env.REVIEW_SCREENSHOTS)
    await page.screenshot({ path: '/tmp/little-date-modal.png', fullPage: true });
  await page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' }).click();
  await page.waitForURL(/\?r=/);
  await page.locator('.summary-ticket').waitFor();
  assert.deepEqual(apiRequests, [], 'URL mode must not call /api/* on confirmation');
  assert.equal(
    await page.getByRole('button', { name: /บันทึกในประวัติแล้ว/ }).getAttribute('aria-pressed'),
    'true',
  );
  await page.getByRole('button', { name: /ประวัติการเดท \(1 รายการ\)/ }).click();
  await page.getByRole('dialog', { name: 'ประวัติการเดทของเรา' }).waitFor();
  assert.ok((await page.locator('.history-list').textContent()).includes('บีม 🥰'));
  await page.getByRole('button', { name: 'ปิดหน้าต่างประวัติ' }).click();
  const summaryUrl = page.url();
  const reopened = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  try {
    reopened.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
    });
    await reopened.goto(summaryUrl);
    await reopened.locator('.summary-ticket').waitFor();
    assert.ok((await reopened.getByRole('heading', { level: 1 }).textContent()).includes('บีม 🥰'));
    assert.equal(
      await reopened.locator('.wish-detail dd').textContent(),
      'กินชาบูแล้วไปเดินเล่นด้วยกัน 🧋',
    );
    await reopened.getByRole('button', { name: 'บันทึกเก็บไว้ในประวัติ' }).click();
    assert.equal(
      await reopened.getByRole('button', { name: /บันทึกในประวัติแล้ว/ }).getAttribute('aria-pressed'),
      'true',
    );
    assert.deepEqual(apiRequests, [], 'URL mode must not call /api/* when reopening summary link');
  } finally {
    await reopened.close();
  }
  if (process.env.REVIEW_SCREENSHOTS)
    await page.screenshot({ path: '/tmp/little-date-summary.png', fullPage: true });
  await page.setViewportSize({ width: 320, height: 740 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Clipboard unavailable')) },
    }),
  );
  await page.getByRole('button', { name: 'คัดลอกข้อความสรุป' }).click();
  await page.getByRole('region', { name: 'คัดลอกด้วยตนเอง' }).waitFor();
  assert.ok((await page.getByLabel('ข้อความสำหรับคัดลอก').inputValue()).includes('บีม 🥰'));
  assert.deepEqual(errors, []);
  console.log(
    'PASS: built app, CSP, widths 320/390/768/1440/1920, URL mode confirmation (?r= without /api), summary reopen, clipboard fallback; no browser errors.',
  );
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
  database.close();
}
