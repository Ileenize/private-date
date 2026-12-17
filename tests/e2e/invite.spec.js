import { test, expect } from '@playwright/test';
import { bangkokNow } from '../../shared/validation.js';

const tomorrow = bangkokNow(new Date(Date.now() + 86400000)).date;
async function fill(page, nickname = 'บีม 🥰') {
  await page.getByLabel('เรียกเธอว่าอะไรดี').fill(nickname);
  await page.getByLabel('วันไหนดี').fill(tomorrow);
  await page.getByLabel('กี่โมงดี').fill('18:30');
  await page.getByLabel('อยากไปไหน').fill('คาเฟ่ริมสวน\nชานม 🧋');
  await page.getByRole('button', { name: 'ตกลง ไปเดทกัน' }).click();
}

test('form validates and focuses first missing field; corrupt link resets safely', async ({
  page,
}) => {
  await page.goto('/?r=not-valid');
  await expect(page.getByRole('alert')).toContainText('ลิงก์สรุป');
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', { name: 'ตกลง ไปเดทกัน' }).click();
  await expect(page.getByLabel('เรียกเธอว่าอะไรดี')).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.field-error')).toHaveCount(4);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test('backend confirmation, decline bounds, shared reload, clipboard and calendar', async ({
  page,
  context,
}, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await fill(page);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  const decline = page.getByRole('button', { name: 'ปฏิเสธ', exact: true });
  for (let index = 0; index < 3; index++) {
    if (testInfo.project.name === 'desktop') {
      await page.mouse.move(0, 0);
      await decline.hover();
    } else await decline.dispatchEvent('pointerdown', { pointerType: 'touch' });
    await expect(page.locator('.playful-caption')).toContainText(
      ['จับไม่ทัน', 'อีกนิดเดียว', 'หายไป'][index],
    );
    await page.waitForTimeout(400);
    const area = await page.locator('.decline-playground').boundingBox();
    const button = await page.locator('.decline-button').boundingBox();
    expect(button.x).toBeGreaterThanOrEqual(area.x - 1);
    expect(button.y).toBeGreaterThanOrEqual(area.y - 1);
    expect(button.x + button.width).toBeLessThanOrEqual(area.x + area.width + 1);
    expect(button.y + button.height).toBeLessThanOrEqual(area.y + area.height + 1);
    const accept = await page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' }).boundingBox();
    expect(button.y).toBeGreaterThanOrEqual(accept.y + accept.height);
  }
  await expect(page.locator('.decline-button')).toBeDisabled();
  await page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' }).click();
  await expect(page).toHaveURL(/\?id=[\w-]{43}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('บีม 🥰');
  await expect(page.locator('.ticket-bottom')).toContainText('3 ครั้ง');
  await expect(page.locator('.wish-detail dd')).toHaveText('คาเฟ่ริมสวน\nชานม 🧋');
  const url = page.url();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('บีม 🥰');
  const other = await context.newPage();
  await other.goto(url);
  await expect(other.locator('.wish-detail dd')).toContainText('คาเฟ่ริมสวน');
  await other.close();
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'คัดลอกลิงก์สรุปส่งให้คนชวน' }).click();
  await expect(page.getByRole('status')).toContainText('คัดลอกลิงก์แล้ว');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'ดาวน์โหลด .ics' }).click();
  expect((await download).suggestedFilename()).toBe(`little-date-${tomorrow}.ics`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
  expect(errors).toEqual([]);
});

test('server failure preserves form and gives a real retry', async ({ page }) => {
  await page.goto('/');
  await fill(page);
  await page.route('**/api/invites', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'บันทึกไม่สำเร็จ ลองอีกครั้งนะ' }),
    }),
  );
  await page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' }).click();
  await expect(page.getByRole('alert')).toContainText('บันทึกไม่สำเร็จ');
  await expect(page).not.toHaveURL(/\?id=/);
  await page.getByRole('button', { name: 'กลับไปแก้ไขข้อมูล' }).click();
  await expect(page.getByLabel('เรียกเธอว่าอะไรดี')).toHaveValue('บีม 🥰');
});

test('API outage falls back to a shareable URL summary', async ({ page }) => {
  await page.goto('/');
  await fill(page);
  await page.route('**/api/invites', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'ยังเชื่อมต่อระบบบันทึกไม่ได้ (ยังไม่ได้เปิดเซิร์ฟเวอร์ API)',
      }),
    }),
  );
  await page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' }).click();
  await expect(page).toHaveURL(/\?r=/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('บีม 🥰');
});

test('frontend-only mode reopens Unicode URL and escapes HTML without calling /api', async ({
  page,
  context,
}) => {
  const apiRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
  });
  await page.goto(`http://127.0.0.1:5174/?id=${'a'.repeat(43)}`);
  await expect(page.getByRole('alert')).toContainText('เซิร์ฟเวอร์');
  await expect(page).toHaveURL('http://127.0.0.1:5174/');
  await fill(page, '<img src=x> บีม 🥰');
  await page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' }).click();
  await expect(page).toHaveURL(/\?r=/);
  const summaryUrl = page.url();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('<img src=x> บีม 🥰');
  expect(await page.locator('.summary-page img').count()).toBe(0);
  await expect(page.locator('.wish-detail dd')).toHaveText('คาเฟ่ริมสวน\nชานม 🧋');
  const other = await context.newPage();
  other.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
  });
  await other.goto(summaryUrl);
  await expect(other.getByRole('heading', { level: 1 })).toContainText('<img src=x> บีม 🥰');
  await expect(other.locator('.wish-detail dd')).toHaveText('คาเฟ่ริมสวน\nชานม 🧋');
  await other.close();
  expect(apiRequests).toEqual([]);
});

test('keyboard decline focus moves safely and never confirms; reduced motion supported', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await fill(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('.playful-caption')).toContainText('จับไม่ทัน');
  await expect(page.getByRole('button', { name: 'ตกลง แล้วเจอกันนะ' })).toBeFocused();
  await expect(page).not.toHaveURL(/\?id=/);
  expect(
    await page
      .locator('.decline-button')
      .evaluate((element) => getComputedStyle(element).transitionDuration),
  ).toBe('0s');
});
