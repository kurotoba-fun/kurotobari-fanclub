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
