import { expect, test } from '@playwright/test';
import { capture } from './capture.mjs';

test('トップの更新履歴を枠内でスクロールし、下部のバナーからツールを開く', async ({ page }, info) => {
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const history = page.locator('.home-updates-scroll').and(page.getByRole('region', { name: '更新履歴' }));
  const dates = await history.locator('time').evaluateAll((items) => items.map((item) => item.dateTime));
  expect(dates.length).toBeGreaterThanOrEqual(4);
  expect(dates).toEqual([...dates].sort().reverse());

  await history.scrollIntoViewIfNeeded();
  await expect.poll(() => history.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await capture(page, info, '01-home-updates-initial.png');
  await history.press('End');
  await expect.poll(() => history.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await capture(page, info, '01-home-updates-scrolled.png');

  const banner = page.getByRole('link', { name: '黒帳プロフィールメーカーでファンカードを作る' });
  expect(await history.evaluate((region) => {
    const banner = document.querySelector('.home-profile-link');
    return Boolean(banner.compareDocumentPosition(region) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
  await banner.scrollIntoViewIfNeeded();
  const bannerImage = banner.getByRole('img');
  await expect(bannerImage).toBeInViewport();
  // Dimensions can be known before the lazy-loaded image is decoded and painted.
  const width = await bannerImage.evaluate(async (image) => {
    await image.decode();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return image.naturalWidth;
  });
  expect(width).toBe(1200);
  await capture(page, info, '02-home-profile-banner.png');
  await banner.click();
  await expect(page).toHaveURL(/\/profile-maker\/$/);
  await expect(page.getByRole('heading', { name: '黒帳プロフィールメーカー' })).toBeVisible();

  const header = page.getByRole('banner');
  const navToggle = header.getByRole('button', { name: 'ナビゲーションメニューを開閉' });
  if (await navToggle.isVisible()) {
    await navToggle.click();
    await expect(navToggle).toHaveAttribute('aria-expanded', 'true');
  }
  const top = header.getByRole('link', { name: 'トップ', exact: true });
  await expect(top).toBeVisible();
  await capture(page, info, '03-profile-site-header.png');
  await top.click();
  await expect(history).toBeVisible();
});
