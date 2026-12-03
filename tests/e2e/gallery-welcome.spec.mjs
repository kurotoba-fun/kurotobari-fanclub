import { expect, test } from '@playwright/test';

const photos = [
  'x-2123525896569254038-02.jpg',
  'HQDYNcva4AABsty.jpg',
  'HNvni2kacAAT_6L.jpg',
];
const cookieName = 'galleryWelcomeShirabe202612Dismissed';

test('12月中に指定画像を表示し、チェックした場合だけ次回は表示しない', async ({ page, context }, info) => {
  await page.route('**/assets/images/gallery/**', (route) => {
    const filename = new URL(route.request().url()).pathname.split('/').pop();
    return photos.includes(filename) ? route.continue() : route.abort();
  });
  await page.clock.setFixedTime(new Date('2026-12-03T12:00:00+09:00'));
  await page.addInitScript(() => {
    const sample = new URL(location.href).searchParams.get('welcome-test');
    if (sample !== null) Math.random = () => (Number(sample) + 0.5) / 3;
  });

  const modal = page.getByRole('dialog', { name: 'また来たんすか？' });
  const skip = modal.getByRole('checkbox', { name: '再表示しない' });
  const image = modal.getByRole('img', { name: '調のイラスト' });

  for (const [index, filename] of photos.entries()) {
    await page.goto('gallery/?welcome-test=' + index, { waitUntil: 'domcontentloaded' });
    await expect(modal).toBeVisible();
    await expect(skip).not.toBeChecked();
    await expect(image).toHaveAttribute('src', new RegExp(filename.replace('.', '\\.') + '$'));
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await page.screenshot({ path: info.outputPath(`welcome-${index + 1}.png`) });
    if (index === 0) {
      await modal.getByRole('button', { name: 'ギャラリーを見る' }).click();
    } else if (index === 1) {
      await skip.check();
      await skip.uncheck();
      await page.keyboard.press('Escape');
    } else {
      await skip.check();
      await modal.getByRole('button', { name: '閉じる' }).click();
    }
    await expect(modal).toBeHidden();
  }

  expect((await context.cookies()).find(({ name }) => name === cookieName)?.value).toBe('true');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(modal).toBeHidden();
  await page.screenshot({ path: info.outputPath('welcome-suppressed.png') });

  await context.clearCookies({ name: cookieName });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(modal).toBeVisible();
  await expect(skip).not.toBeChecked();
  await page.screenshot({ path: info.outputPath('welcome-reset.png') });
});

test('日本時間の12月末で表示を終了する', async ({ page }, info) => {
  await page.route('**/assets/images/gallery/**', (route) => route.abort());
  const modal = page.getByRole('dialog', { name: 'また来たんすか？' });
  await page.clock.setFixedTime(new Date('2026-11-30T23:59:59+09:00'));
  await page.goto('gallery/', { waitUntil: 'domcontentloaded' });
  await expect(modal).toBeHidden();
  await page.clock.setFixedTime(new Date('2026-12-31T23:59:59+09:00'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(modal).toBeVisible();
  await page.clock.setFixedTime(new Date('2027-01-01T00:00:00+09:00'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(modal).toBeHidden();
  await page.screenshot({ path: info.outputPath('welcome-expired.png') });
});
