import { expect, test } from '@playwright/test';

async function selectCharacter(panel, name) {
  await panel.locator('summary').click();
  await panel.getByRole('button', { name, exact: true }).click();
}

test.afterEach(async ({ page }, info) => {
  if (info.status === 'passed') {
    await page.screenshot({ path: info.outputPath('gallery-report.png') });
  }
});

test.describe('ギャラリーのキャラクター誤判定報告', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-01T00:00:00+09:00'));
    await page.goto('gallery/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.gallery-grid')).toBeVisible();
  });

  test('複数の修正先を選択・解除し、ハッシュタグ付きのX投稿文を生成できる', async ({ page }) => {
    test.setTimeout(120_000);
    const card = page.locator('.gallery-card:not([hidden])').first();
    const expectedId = await card.getAttribute('data-gallery-id');
    const expectedTags = (await card.getAttribute('data-gallery-tags')).split('|');
    const expectedCurrent = expectedTags[0];

    await card.locator('.gallery-link').click();
    const modal = page.locator('#gallery-modal');
    await expect(modal).toHaveAttribute('aria-hidden', 'false');

    const reportButton = modal.locator('[data-gallery-report-open]');
    await expect(reportButton).toBeVisible();
    await expect(reportButton.locator('img')).toHaveAttribute('src', /report-warning\.svg$/);
    await reportButton.click();

    const panel = modal.locator('[data-gallery-report-panel]');
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-gallery-report-id]')).toHaveText(expectedId);
    await expect(panel.locator('[data-gallery-report-current]')).toHaveText(expectedCurrent);

    const correction = expectedCurrent === '天城' ? '九条' : '天城';
    await selectCharacter(panel, correction);
    await selectCharacter(panel, 'ヒバリ');
    await selectCharacter(panel, '白瀬');
    await selectCharacter(panel, '白瀬');
    await expect(panel.locator('summary')).toHaveText(correction + '、ヒバリ');

    const expectedText = `@Mimmyzeta000\nキャラクターID「${expectedId}」\n現在キャラ「${expectedCurrent}」→修正「${correction}、ヒバリ」\n#クロトバサイト修正依頼`;
    await expect(panel.locator('[data-gallery-report-preview]')).toHaveText(expectedText);

    const submit = panel.locator('[data-gallery-report-submit]');
    await expect(submit).toHaveAttribute('aria-disabled', 'false');
    const intentUrl = new URL(await submit.getAttribute('href'));
    expect(intentUrl.hostname).toBe('twitter.com');
    expect(intentUrl.pathname).toBe('/intent/tweet');
    expect(intentUrl.searchParams.get('text')).toBe(expectedText);
    await submit.scrollIntoViewIfNeeded();
  });

  test('現在と同じキャラクターは報告できず、入力は保存されない', async ({ page }) => {
    const card = page.locator('.gallery-card:not([hidden])').first();
    const current = (await card.getAttribute('data-gallery-tags')).split('|')[0];
    await card.locator('.gallery-link').click();
    await page.locator('[data-gallery-report-open]').click();

    const panel = page.locator('[data-gallery-report-panel]');
    await panel.locator('summary').click();
    await panel.getByRole('button', { name: 'その他', exact: true }).click();
    await panel.getByRole('textbox', { name: 'キャラクター名を入力' }).fill(current);
    await expect(panel.locator('[data-gallery-report-submit]')).toHaveAttribute('aria-disabled', 'true');
    await expect(panel.locator('[data-gallery-report-submit]')).toHaveAttribute('href', '#');

    const browserStorage = await page.evaluate(() => ({
      cookies: document.cookie,
      localStorage: Object.keys(window.localStorage).filter((key) => /report/i.test(key)),
      sessionStorage: Object.keys(window.sessionStorage).filter((key) => /report/i.test(key))
    }));
    expect(browserStorage.cookies).not.toContain('report');
    expect(browserStorage.localStorage).toEqual([]);
    expect(browserStorage.sessionStorage).toEqual([]);
  });

  test('ひらがな検索とその他の自由入力で修正先を指定できる', async ({ page }, info) => {
    await page.locator('.gallery-card:not([hidden]) .gallery-link').first().click();
    await page.locator('[data-gallery-report-open]').click();
    const panel = page.locator('[data-gallery-report-panel]');
    const summary = panel.locator('summary');
    await summary.click();

    const search = panel.getByRole('searchbox', { name: 'キャラクターを検索' });
    await search.fill('ふみか');
    const result = panel.getByRole('button', { name: '鶴喰 史華', exact: true });
    await expect(result).toBeVisible();
    await expect(panel.getByRole('button', { name: '天城', exact: true })).toBeHidden();
    await page.screenshot({ path: info.outputPath('gallery-report-search.png') });
    await result.click();
    await expect(summary).toHaveText('鶴喰 史華');

    await summary.click();
    await search.fill('ひばり');
    await expect(panel.getByRole('button', { name: 'ヒバリ', exact: true })).toBeVisible();
    await panel.getByRole('button', { name: 'その他', exact: true }).click();

    const submit = panel.locator('[data-gallery-report-submit]');
    await expect(submit).toHaveAttribute('aria-disabled', 'true');
    const other = panel.getByRole('textbox', { name: 'キャラクター名を入力' });
    await other.fill('  新しいキャラ  ');
    await expect(submit).toHaveAttribute('aria-disabled', 'false');
    expect(new URL(await submit.getAttribute('href')).searchParams.get('text')).toContain('修正「鶴喰 史華、新しいキャラ」');
    await submit.scrollIntoViewIfNeeded();
  });

  test('高さの低い画像でも報告フォーム全体がビューポート内に収まる', async ({ page }) => {
    await page.locator('.gallery-card:not([hidden])').first().locator('.gallery-link').click();
    await page.locator('#gallery-modal-image').evaluate((image) => {
      image.style.height = '160px';
    });
    await page.locator('[data-gallery-report-open]').click();
    const panel = page.locator('[data-gallery-report-panel]');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading')).toBeInViewport({ ratio: 1 });

    await selectCharacter(panel, '掲載対象外');
    await selectCharacter(panel, '天城');
    await expect(panel.locator('summary')).toHaveText('天城');
    await selectCharacter(panel, '掲載対象外');
    await expect(panel.locator('summary')).toHaveText('掲載対象外');
    await expect(panel.locator('[data-gallery-report-preview]')).toContainText('修正「掲載対象外」');
    await expect(panel.locator('[data-gallery-report-submit]')).toBeInViewport({ ratio: 1 });
    expect(await panel.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1);

    const bounds = await panel.boundingBox();
    const viewport = page.viewportSize();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height + 1);

    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasHorizontalOverflow).toBe(false);
  });
});


test('公開ホストでも誤判定報告を表示し、管理UIは非表示にする', async ({ page, baseURL }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T00:00:00+09:00'));
  const publicOrigin = 'https://gallery-public.example';
  await page.route(publicOrigin + '/**', async (route) => {
    const requested = new URL(route.request().url());
    const response = await page.request.get(new URL(requested.pathname + requested.search, baseURL).href);
    await route.fulfill({ response });
  });
  await page.goto(publicOrigin + new URL('gallery/', baseURL).pathname, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-gallery-maintenance]')).toBeHidden();
  await expect(page.locator('[data-gallery-correction-builder]')).toBeHidden();
  await page.locator('.gallery-card:not([hidden])').first().locator('.gallery-link').click();
  await expect(page.locator('[data-gallery-report-open]')).toBeVisible();
  await page.locator('[data-gallery-report-open]').click();
  await expect(page.locator('[data-gallery-report-panel]')).toBeVisible();
  await selectCharacter(page.locator('[data-gallery-report-panel]'), '巫馬 梓睿');
  const submit = page.locator('[data-gallery-report-submit]');
  await expect(submit).toHaveAttribute('aria-disabled', 'false');
  expect(new URL(await submit.getAttribute('href')).searchParams.get('text')).toContain('修正「巫馬 梓睿」');
});
