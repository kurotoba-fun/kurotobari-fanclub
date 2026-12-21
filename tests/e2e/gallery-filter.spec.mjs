import { expect, test } from '@playwright/test';
import { capture } from './capture.mjs';

test('タグ一覧を折りたたみ、選択中のタグを閉じた状態でも確認できる', async ({ page, context, baseURL }, info) => {
  await context.addCookies([{
    name: 'galleryWelcomeShirabe202612Dismissed', value: 'true', url: new URL('gallery/', baseURL).origin,
  }]);
  // Check the visitor layout while the Jekyll test server runs on localhost.
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      document.body.classList.remove('is-gallery-maintenance');
    }, { once: true });
  });
  await page.goto('gallery/', { waitUntil: 'domcontentloaded' });
  const panel = page.locator('details.gallery-filter');
  const summary = panel.locator('summary');
  const choices = panel.getByRole('group', { name: 'ギャラリーのタグ絞り込み' });
  const all = choices.getByRole('button', { name: /^すべて/ });
  const shirabe = choices.getByRole('button', { name: /^調\s*（/ });

  await expect(summary).toContainText('すべて');
  await expect(choices).toBeHidden();
  await capture(page, info, '01-collapsed.png');

  await summary.press('Enter');
  await expect(choices).toBeVisible();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await capture(page, info, '02-expanded.png');

  await shirabe.evaluate((button) => button.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await shirabe.click({ timeout: 10_000 });
  await expect(choices).toBeHidden();
  await expect(summary).toContainText('調');
  await expect(summary).toBeFocused();
  await expect.poll(() => summary.evaluate((element) => {
    const toolbar = document.querySelector('[data-gallery-toolbar]');
    return element.getBoundingClientRect().top >= toolbar.getBoundingClientRect().bottom;
  })).toBe(true);
  const visibleTags = await page.locator('.gallery-card:not([hidden])').evaluateAll(
    (cards) => cards.map((card) => card.dataset.galleryTags.split('|')),
  );
  expect(visibleTags.length).toBeGreaterThan(0);
  expect(visibleTags.every((tags) => tags.includes('調'))).toBe(true);
  await capture(page, info, '03-tag-selected.png');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(choices).toBeHidden();
  await expect(summary).toContainText('調');
  await summary.click();
  await expect(shirabe).toHaveAttribute('aria-pressed', 'true');
  await all.click();
  await expect(choices).toBeHidden();
  await expect(summary).toContainText('すべて');
  await capture(page, info, '04-tag-cleared.png');
});
