import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { capture } from './capture.mjs';

const imagePath = fileURLToPath(new URL('../../profile-maker/sample-shirabe.webp', import.meta.url));

test('空欄から文字と画像を入力し、再トリミングしてPNGを保存する', async ({ page }, info) => {
  await page.goto('profile-maker/', { waitUntil: 'domcontentloaded' });
  const card = page.locator('#preview');
  const name = page.getByRole('button', { name: '名前を編集', exact: true });
  const photo = page.getByRole('button', { name: 'プロフィール画像を編集', exact: true });
  const edit = page.locator('#editor');
  const input = edit.getByLabel('カードに入れる文字');
  const apply = edit.getByRole('button', { name: '反映して閉じる' });
  const pixels = () => card.evaluate((canvas) => canvas.toDataURL());

  await name.click();
  await expect(input).toHaveValue('');
  await expect(edit.locator('#edit-title')).toBeFocused();
  await expect(input).not.toBeFocused();
  await capture(page, info, '00-profile-editor-before-input.png');
  await input.click();
  await expect(input).toBeFocused();
  const blank = await pixels();
  await input.fill('黒帳ファン');
  await capture(page, info, '01-profile-name-entry.png');
  await apply.click();
  expect(await pixels()).not.toBe(blank);

  await photo.click();
  await edit.getByLabel('画像を選択').setInputFiles(imagePath);
  const crop = edit.locator('#photo-preview');
  await expect(crop).toBeVisible();
  await apply.click();
  const initialCrop = await pixels();
  await photo.click();
  const zoom = edit.getByRole('slider', { name: '拡大' });
  await zoom.fill('2');
  await crop.press('ArrowDown');
  await capture(page, info, '02-profile-recrop.png');
  await apply.click();
  expect(await pixels()).not.toBe(initialCrop);
  await photo.click();
  await expect(zoom).toHaveValue('2');
  await edit.getByRole('button', { name: 'キャンセル' }).click();

  await page.getByRole('button', { name: '完成画像を保存' }).click();
  const dialog = page.getByRole('dialog', { name: '完成画像を保存' });
  const result = dialog.getByRole('img', { name: '保存用の完成画像' });
  await expect.poll(() => result.evaluate((image) => [image.naturalWidth, image.naturalHeight])).toEqual([1024, 1536]);
  const back = await dialog.getByRole('button', { name: '編集に戻る' }).boundingBox();
  const save = dialog.getByRole('button', { name: 'PNG保存', exact: true });
  const saveBox = await save.boundingBox();
  expect(saveBox.x).toBeGreaterThan(back.x);
  expect(Math.abs(saveBox.y - back.y)).toBeLessThan(1);
  await capture(page, info, '03-profile-png-save.png');
  const downloadPromise = page.waitForEvent('download');
  await save.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('kurotoba-profile.png');
  expect(await download.failure()).toBeNull();
});

test('サンプル付きページはiPhoneで同じPNG保存ボタンからファイル共有を呼ぶ', async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (iPhone)' });
    Object.defineProperty(navigator, 'canShare', { value: ({ files }) => files?.[0]?.type === 'image/png' });
    Object.defineProperty(navigator, 'share', { value: async ({ files }) => { window.sharedProfileFile = files[0].name; } });
  });
  await page.goto('profile-maker/?sample=1', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: '黒帳プロフィールメーカー（テスト）' })).toBeVisible();
  await page.getByRole('button', { name: 'プロフィール画像を編集' }).click();
  await expect(page.locator('#photo-preview')).toBeVisible();
  await page.getByRole('button', { name: 'キャンセル' }).click();
  await page.getByRole('button', { name: '完成画像を保存' }).click();
  const dialog = page.getByRole('dialog', { name: '完成画像を保存' });
  await expect(dialog.getByRole('button', { name: 'PNG保存' })).toHaveCount(1);
  await expect(dialog).toContainText('共有メニュー');
  await capture(page, info, '04-profile-iphone-share.png');
  await dialog.getByRole('button', { name: 'PNG保存' }).click();
  await expect.poll(() => page.evaluate(() => window.sharedProfileFile)).toBe('kurotoba-profile.png');
});

test('文字色・サイズを欄ごとに選び、フォント一括と標準へのリセットを使える', async ({ page }, info) => {
  await page.goto('profile-maker/?sample=1', { waitUntil: 'domcontentloaded' });
  const canvas = page.locator('#preview');
  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  const button = (name) => page.getByRole('button', { name, exact: true });
  await expect(button('名前を編集')).toBeEnabled();
  const initialPixels = await pixels();
  await button('名前を編集').click();

  const name = page.locator('#editor');
  const color = name.getByRole('button', { name: '文字色', exact: true });
  const picker = page.locator('#color-picker');
  const hex = picker.getByLabel('カラーコード');
  const size = name.getByRole('slider', { name: '文字サイズ' });
  const editFont = name.getByRole('button', { name: /^フォント ·/ });
  await color.click();
  await picker.getByLabel('ネオン').check();
  await picker.getByRole('button', { name: '詳細', exact: true }).click();
  await hex.fill('#b5223c');
  await capture(page, info, '05-profile-neon-picker.png');
  if (info.project.use.hasTouch) await page.touchscreen.tap(1, 1);
  else await page.mouse.click(1, 1);
  await expect(picker).toBeHidden();
  await expect(name).toBeVisible();
  const fixedPreview = name.locator('canvas[data-text-sample]');
  await expect(fixedPreview).toHaveClass(/is-neon/);
  const frameBefore = await fixedPreview.boundingBox();
  const outsideFrame = () => fixedPreview.evaluate((canvas) => {
    const ctx = canvas.getContext('2d');
    return Array.from(ctx.getImageData(0, 0, canvas.width, 190).data).join(',');
  });
  const outsideBefore = await outsideFrame();
  await size.fill('42');
  expect(await outsideFrame()).not.toBe(outsideBefore);
  const frameAfter = await fixedPreview.boundingBox();
  expect(frameAfter.width).toBe(frameBefore.width);
  expect(frameAfter.height).toBe(frameBefore.height);
  await name.getByRole('slider', { name: '横（X）' }).fill('12');
  await name.getByRole('slider', { name: '縦（Y）' }).fill('-8');
  await editFont.click();
  await expect(page.getByRole('dialog', { name: 'フォントを選ぶ' })).toBeVisible();
  const maru = name.getByRole('button', { name: /Zen Maru Gothic/ });
  await expect(name.locator('.profile-font-choice')).toHaveCount(25);
  await expect(maru).toContainText('黒帳ファン');
  await expect.poll(() => page.evaluate(async () => (await document.fonts.load('500 16px "Zen Maru Gothic"', '黒帳ファン')).length), { timeout: 20_000 }).toBeGreaterThan(0);
  await capture(page, info, '05-profile-font-list.png');
  await button('フォント一覧を閉じる').click();
  await expect(name.getByLabel('カードに入れる文字')).toHaveValue('黒帳ファン（サンプル）');
  await editFont.click();
  await maru.click();
  await expect(editFont).toHaveText('フォント · Zen Maru Gothic');
  await expect(color.locator('[data-color-swatch]')).toHaveCSS('background-color', 'rgb(181, 34, 60)');
  await expect(size).toHaveValue('42');
  await capture(page, info, '06-profile-text-style.png');
  await button('反映して閉じる').click();
  await expect(name).toBeHidden({ timeout: 20_000 });
  expect(await pixels()).not.toBe(initialPixels);

  await button('文字色一括').click();
  await picker.getByRole('button', { name: '詳細', exact: true }).click();
  await hex.fill('#214a86');
  if (info.project.use.hasTouch) await page.touchscreen.tap(1, 1);
  else await page.mouse.click(1, 1);
  await expect(picker).toBeHidden();
  await button('フォント一括').click();
  await expect(button('色・フォントを標準に戻す')).toBeVisible();
  await capture(page, info, '07-profile-bulk-reset.png');
  await button('フォント一覧を閉じる').click();
  await button('フォント一括').click();
  await name.getByRole('button', { name: /Shippori Mincho/ }).click();
  await expect(button('フォント一括')).toBeEnabled({ timeout: 20_000 });

  const favorite = button('推しを編集');
  await favorite.click();
  await expect(editFont).toHaveText('フォント · Shippori Mincho');
  await expect(color.locator('[data-color-swatch]')).toHaveCSS('background-color', 'rgb(33, 74, 134)');
  await button('キャンセル').click();
  await button('フォント一括').click();
  await button('色・フォントを標準に戻す').click();
  await button('名前を編集').click();
  await expect(editFont).toHaveText('フォント · 標準');
  await expect(color.locator('[data-color-swatch]')).toHaveCSS('background-color', 'rgb(23, 20, 26)');
  await expect(size).toHaveValue('42');
  await expect(name.getByRole('slider', { name: '横（X）' })).toHaveValue('12');
  await expect(name.getByRole('slider', { name: '縦（Y）' })).toHaveValue('-8');
  await expect(name.getByLabel('カードに入れる文字')).toHaveValue('黒帳ファン（サンプル）');
  await capture(page, info, '08-profile-style-reset.png');
});

test('すべてのモーダルが背景を固定し、フォント一覧の中だけスクロールできる', async ({ page, context }, info) => {
  await page.goto('profile-maker/?sample=1', { waitUntil: 'domcontentloaded' });
  const touch = info.project.use.hasTouch ? await context.newCDPSession(page) : null;
  const button = (name) => page.getByRole('button', { name, exact: true });
  const verifyLock = async (dialog, filename) => {
    await expect(dialog).toBeVisible();
    const body = page.locator('body');
    await expect(body).toHaveCSS('position', 'fixed');
    const offset = await body.evaluate((el) => el.style.getPropertyValue('--profile-scroll-offset'));
    if (touch) {
      const y = page.viewportSize().height;
      const send = (type, point) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
      await send('touchStart', { x: 2, y: y - 45 });
      await send('touchMove', { x: 2, y: Math.floor(y / 2) });
      await send('touchMove', { x: 2, y: 75 });
      await send('touchEnd');
    } else {
      await page.mouse.move(2, 310);
      await page.mouse.wheel(0, 550);
    }
    await expect.poll(() => body.evaluate((el) => el.style.getPropertyValue('--profile-scroll-offset'))).toBe(offset);
    await capture(page, info, filename);
  };

  const editor = page.locator('#editor');
  for (const [label, file] of [
    ['名前', 'name'], ['誕生日', 'birthday'], ['BL / GL / NL / 夢 / その他', 'checks'],
    ['同担', 'radio'], ['プロフィール画像', 'photo'],
  ]) {
    await button(label + 'を編集').click();
    await verifyLock(editor, `lock-${file}.png`);
    if (file === 'name') {
      await editor.getByRole('button', { name: /^フォント ·/ }).click();
      await verifyLock(editor, 'lock-field-font.png');
      await button('フォント一覧を閉じる').click();
      await editor.getByRole('button', { name: '文字色', exact: true }).click();
      await verifyLock(page.locator('#color-picker'), 'lock-field-color.png');
      await page.locator('#color-done').click();
      await expect(page.locator('body')).toHaveCSS('position', 'fixed');
    }
    await editor.getByRole('button', { name: 'キャンセル' }).click();
    await expect(page.locator('html')).not.toHaveClass(/is-profile-dialog-open/);
  }

  const bulk = button('フォント一括');
  await bulk.scrollIntoViewIfNeeded();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await bulk.click();
  await verifyLock(editor, 'lock-bulk-font.png');
  const list = page.locator('#font-choices');
  await list.getByRole('button', { name: /Yusei Magic/ }).scrollIntoViewIfNeeded();
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await capture(page, info, 'lock-font-list-scrolled.png');
  await button('フォント一覧を閉じる').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollBefore);

  await button('文字色一括').click();
  await verifyLock(page.locator('#color-picker'), 'lock-bulk-color.png');
  await page.locator('#color-done').click();
  await expect(page.locator('html')).not.toHaveClass(/is-profile-dialog-open/);
  await button('完成画像を保存').click();
  await verifyLock(page.locator('#export'), 'lock-export.png');
  await button('編集に戻る').click();
  await expect(page.locator('html')).not.toHaveClass(/is-profile-dialog-open/);
});

test('縁取りの中と外線を別々に設定し、パレットと詳細を行き来してPNGに反映する', async ({ page }, info) => {
  await page.goto('profile-maker/?sample=1', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '名前を編集', exact: true }).click();
  const editor = page.locator('#editor');
  await editor.getByRole('button', { name: '文字色', exact: true }).click();
  const picker = page.locator('#color-picker');
  await picker.getByRole('radio', { name: '縁取り' }).check();
  await expect(picker.getByRole('button', { name: '中の色' })).toHaveAttribute('aria-pressed', 'true');
  await picker.getByRole('button', { name: '白', exact: true }).click();
  await picker.getByRole('button', { name: '外線の色' }).click();
  await picker.getByRole('button', { name: '詳細', exact: true }).click();
  const hex = picker.getByRole('textbox', { name: 'カラーコード' });
  await hex.fill('#4368ef');
  await capture(page, info, 'outline-detail.png');
  await picker.getByRole('button', { name: 'パレット', exact: true }).click();
  await expect(hex).toBeHidden();
  await capture(page, info, 'outline-palette.png');
  if (info.project.use.hasTouch) await page.touchscreen.tap(1, 1);
  else await page.mouse.click(1, 1);
  const preview = editor.locator('[data-text-sample]');
  await expect(preview).toHaveClass(/is-outline/);
  await expect(preview).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect.poll(() => preview.evaluate((el) => el.style.getPropertyValue('--profile-stroke'))).toBe('#4368ef');
  await editor.getByRole('button', { name: '反映して閉じる' }).click();
  await page.getByRole('button', { name: '完成画像を保存' }).click();
  const exported = page.getByRole('img', { name: '保存用の完成画像' });
  await expect.poll(() => exported.evaluate((image) => image.naturalWidth)).toBe(1024);
  expect(await exported.evaluate((image) => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const data = ctx.getImageData(235, 318, 420, 54).data;
    return data.some((value, index) => index % 4 === 0 && value === 67 && data[index + 1] === 104 && data[index + 2] === 239);
  })).toBe(true);
  await capture(page, info, 'outline-png.png');
});

test('編集用URLから文字と選択肢を復元して編集できる', async ({ page }, info) => {
  const query = new URLSearchParams({
    name: '黒帳ファン + & #',
    birthday: '02-14',
    genres: 'BL,夢,不明',
    sharing: '歓迎',
    free: 'はじめまして！\nよろしくお願いします。',
    photo: 'sample-shirabe.webp',
  });
  await page.goto(`profile-maker/?${query}`);
  const edit = page.locator('#editor');
  const close = edit.getByRole('button', { name: 'キャンセル' });
  const open = (name) => page.getByRole('button', { name, exact: true }).click();
  const text = edit.getByLabel('カードに入れる文字');

  await open('名前を編集');
  await expect(text).toHaveValue(query.get('name'));
  await capture(page, info, 'profile-url-import-name.png');
  await text.fill('更新した名前');
  await edit.getByRole('button', { name: '反映して閉じる' }).click();
  await open('名前を編集');
  await expect(text).toHaveValue('更新した名前');
  await close.click();

  await open('誕生日を編集');
  await expect(edit.getByLabel('月', { exact: true })).toHaveValue('02');
  await expect(edit.getByLabel('日', { exact: true })).toHaveValue('14');
  await close.click();

  await open('BL / GL / NL / 夢 / その他を編集');
  await expect(edit.getByRole('checkbox', { name: 'BL', exact: true })).toBeChecked();
  await expect(edit.getByRole('checkbox', { name: '夢', exact: true })).toBeChecked();
  await expect(edit.getByRole('checkbox', { name: 'GL', exact: true })).not.toBeChecked();
  await close.click();

  await open('同担を編集');
  await expect(edit.getByRole('radio', { name: '歓迎', exact: true })).toBeChecked();
  await close.click();

  await open('フリースペースを編集');
  await expect(text).toHaveValue(query.get('free'));
  await capture(page, info, 'profile-url-import-multiline.png');
  await close.click();
  await expect(page.locator('#fields .photo')).toHaveText('+');
  await capture(page, info, 'profile-url-import-card.png');
});

test('プロフィールメーカーから復元プロンプトを開いてコピーできる', async ({ page }, info) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('profile-maker/');
  const link = page.getByRole('link', { name: '過去のカードから文字を復元' });
  await expect(link).toBeVisible();
  await capture(page, info, 'profile-import-link.png');
  await link.click();
  await expect(page).toHaveURL(/\/profile-maker\/import\/$/);
  await expect(page.getByRole('heading', { name: '過去のカードから文字を復元' })).toBeVisible();
  const prompt = page.getByRole('textbox', { name: 'AIに送るプロンプト' });
  const editorUrl = new URL('../', page.url()).href;
  await expect.poll(() => prompt.inputValue()).toContain(editorUrl);
  const value = await prompt.inputValue();
  expect(value).toContain('& は %26');
  await page.getByRole('button', { name: 'プロンプトをコピー' }).click();
  await expect(page.getByRole('status')).toHaveText('コピーしました');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(value);
  await capture(page, info, 'profile-import-copied.png');
  await page.getByRole('link', { name: 'プロフィールメーカーを開く' }).click();
  await expect(page).toHaveURL(/\/profile-maker\/$/);
});
