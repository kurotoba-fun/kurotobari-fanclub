// Coordinates use the 480 × 720 reference view of the original template.
const fields = [
  { id: 'photo', label: 'プロフィール画像', area: [330, 40, 136, 216], type: 'photo' },
  { id: 'name', label: '名前', area: [24, 150, 286, 25], ink: [112, 152, 193, 21] },
  { id: 'birthday', label: '誕生日', area: [24, 178, 286, 25], type: 'birthday' },
  { id: 'age', label: '年齢', area: [24, 206, 286, 25], ink: [112, 208, 193, 21] },
  { id: 'favorite', label: '推し', area: [24, 234, 286, 25], ink: [112, 236, 193, 21] },
  { id: 'plot', label: '推しプロット', area: [24, 273, 432, 63], ink: [34, 291, 411, 37], lines: 2 },
  { id: 'genres', label: 'BL / GL / NL / 夢 / その他', area: [24, 348, 213, 44],
    type: 'checkbox', options: ['BL', 'GL', 'NL', '夢', 'その他'], marks: [62, 95, 127, 159, 192] },
  { id: 'sharing', label: '同担', area: [247, 348, 210, 44],
    type: 'radio', options: ['許可', '否', '歓迎'], marks: [287, 340, 385] },
  { id: 'activities', label: '主な活動（自由記述）', area: [24, 400, 432, 58], ink: [34, 423, 411, 29], lines: 2 },
  { id: 'stance', label: '自userへのスタンス（自由記述）', area: [24, 468, 432, 51], ink: [34, 490, 411, 24], lines: 2 },
  { id: 'karaage', label: '唐揚げ何つける？', area: [24, 527, 181, 54], ink: [32, 551, 166, 24] },
  { id: 'other', label: 'その他ハマっているもの', area: [215, 527, 241, 54], ink: [224, 551, 221, 24] },
  { id: 'free', label: 'フリースペース', area: [24, 591, 432, 78], ink: [34, 612, 411, 48], lines: 3 },
];

const get = (id) => document.getElementById(id);
const canvas = get('preview');
const ctx = canvas.getContext('2d');
const editor = get('editor');
const content = get('edit-content');
const exportDialog = get('export');
const template = new Image();
const values = new Map();
let commitEdit;
let outputUrl;
let shareData;
const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
const download = document.createElement('a');
download.download = 'kurotoba-profile.png';
download.hidden = true;
exportDialog.append(download);

function write(text, [x, y, width, height], maxLines = 1, color = '#17141a') {
  if (!text) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  let rows;
  let size = Math.min(17, height * .78);
  for (; size >= 7; size--) {
    ctx.font = `600 ${size}px system-ui, sans-serif`;
    if (maxLines === 1) {
      rows = [text.replace(/\n/g, ' ')];
    } else {
      rows = text.split('\n').flatMap((paragraph) => {
        const wrapped = [''];
        for (const character of paragraph) {
          const last = wrapped.length - 1;
          if (ctx.measureText(wrapped[last] + character).width > width && wrapped[last]) {
            wrapped.push(character);
          } else {
            wrapped[last] += character;
          }
        }
        return wrapped;
      });
    }
    if (rows.length <= maxLines && rows.length * size * 1.14 <= height &&
        rows.every((row) => ctx.measureText(row).width <= width)) break;
  }
  const lineHeight = Math.max(7, size) * 1.14;
  rows.slice(0, maxLines).forEach((row, index, visibleRows) => {
    const display = index === maxLines - 1 && rows.length > maxLines ? row.slice(0, -1) + '…' : row;
    ctx.fillText(display, x + width / 2, y + height / 2 + (index - (visibleRows.length - 1) / 2) * lineHeight, width);
  });
  ctx.restore();
}

function photoSize({ image, zoom }) {
  const [, , width, height] = fields[0].area;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom;
  return [image.naturalWidth * scale, image.naturalHeight * scale];
}

function drawPhoto(context, photo) {
  const [x, y, width, height] = fields[0].area;
  const [w, h] = photoSize(photo);
  context.save();
  context.beginPath();
  for (const [px, py] of [[342, 43], [454, 43], [463, 52], [463, 215], [425, 253], [342, 253], [333, 244], [333, 52]]) {
    context.lineTo(px, py);
  }
  context.closePath();
  context.clip();
  context.drawImage(photo.image, x + (width - w) * photo.x, y + (height - h) * photo.y, w, h);
  context.restore();
}

function render() {
  ctx.setTransform(canvas.width / 480, 0, 0, canvas.height / 720, 0, 0);
  ctx.drawImage(template, 0, 0, 480, 720);
  for (const field of fields) {
    const value = values.get(field.id);
    if (!value) continue;
    if (field.type === 'photo') {
      drawPhoto(ctx, value);
    } else if (field.type === 'birthday') {
      write(value[0], [134, 179, 36, 21]);
      write(value[1], [194, 179, 36, 21]);
    } else if (field.marks) {
      const color = field.type === 'radio' ? '#fff7ef' : '#17141a';
      for (const index of value) write('✓', [field.marks[index] - 8, 371, 16, 17], 1, color);
    } else {
      write(value, field.ink, field.lines);
    }
  }
  get('fields').querySelector('.photo').textContent = values.get('photo') ? '' : '+';
}

function textInput(label, value, maxLength, lines) {
  const wrapper = document.createElement('label');
  wrapper.textContent = label;
  const input = document.createElement(lines ? 'textarea' : 'input');
  if (lines) input.rows = lines + 1;
  else input.type = 'text';
  input.maxLength = maxLength;
  input.value = value || '';
  wrapper.append(input);
  content.append(wrapper);
  return input;
}

function photoEditor(value) {
  let photo = value && { ...value };
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = 'image/*';
  picker.setAttribute('aria-label', '画像を選択');

  const crop = document.createElement('div');
  crop.className = 'photo-crop';
  const help = document.createElement('p');
  help.id = 'crop-help';
  help.textContent = '画像を指で動かして、枠に入れる部分を調整できます。';
  const preview = document.createElement('canvas');
  const [x, y, width, height] = fields[0].area;
  preview.id = 'photo-preview';
  preview.width = width * 2;
  preview.height = height * 2;
  preview.tabIndex = 0;
  preview.setAttribute('aria-label', 'トリミングのプレビュー。矢印キーで画像を移動');
  const previewContext = preview.getContext('2d');
  previewContext.setTransform(2, 0, 0, 2, -x * 2, -y * 2);
  const zoomLabel = document.createElement('label');
  zoomLabel.textContent = '拡大';
  const zoom = document.createElement('input');
  zoom.type = 'range';
  zoom.min = '1';
  zoom.max = '3';
  zoom.step = '0.01';
  zoomLabel.append(zoom);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '画像を外す';
  crop.append(help, preview, zoomLabel, remove);

  function updatePreview() {
    crop.hidden = !photo;
    if (!photo) return;
    zoom.value = photo.zoom;
    previewContext.drawImage(template, 0, 0, 480, 720);
    drawPhoto(previewContext, photo);
  }

  function move(dx, dy) {
    const [w, h] = photoSize(photo);
    if (w - width > .001) photo.x = Math.min(1, Math.max(0, photo.x - dx / (w - width)));
    if (h - height > .001) photo.y = Math.min(1, Math.max(0, photo.y - dy / (h - height)));
    updatePreview();
  }

  let pointer;
  preview.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    preview.setPointerCapture(pointer.id);
  });
  preview.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    const scale = width / preview.getBoundingClientRect().width;
    move((event.clientX - pointer.x) * scale, (event.clientY - pointer.y) * scale);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  preview.addEventListener('lostpointercapture', () => { pointer = undefined; });
  preview.addEventListener('keydown', (event) => {
    const direction = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[event.key];
    if (!direction) return;
    event.preventDefault();
    move(...direction);
  });
  zoom.addEventListener('input', () => {
    photo.zoom = Number(zoom.value);
    updatePreview();
  });

  picker.addEventListener('change', async () => {
    if (!picker.files.length) return;
    get('apply').disabled = picker.disabled = remove.disabled = true;
    get('edit-status').textContent = '画像を読み込んでいます…';
    const url = URL.createObjectURL(picker.files[0]);
    try {
      const source = new Image();
      source.src = url;
      await source.decode();
      // Keep the full frame for later edits, with a bound on decoded image size.
      const scale = Math.min(1, 2048 / Math.max(source.naturalWidth, source.naturalHeight));
      const buffer = document.createElement('canvas');
      buffer.width = Math.max(1, Math.round(source.naturalWidth * scale));
      buffer.height = Math.max(1, Math.round(source.naturalHeight * scale));
      buffer.getContext('2d').drawImage(source, 0, 0, buffer.width, buffer.height);
      const image = new Image();
      image.src = buffer.toDataURL('image/png');
      await image.decode();
      photo = { image, zoom: 1, x: .5, y: .5 };
      updatePreview();
      get('edit-status').textContent = '';
    } catch {
      get('edit-status').textContent = '画像を開けませんでした。JPEGまたはPNGを選んでください。';
    } finally {
      URL.revokeObjectURL(url);
      picker.value = '';
      get('apply').disabled = picker.disabled = remove.disabled = false;
    }
  });
  remove.addEventListener('click', () => {
    photo = undefined;
    get('edit-status').textContent = '';
    updatePreview();
  });
  content.append(picker, crop);
  updatePreview();
  return () => photo;
}

function openEditor(field) {
  if (get('apply').disabled) return;
  editor.dataset.field = field.id;
  get('edit-title').textContent = field.label;
  get('edit-status').textContent = '';
  content.replaceChildren();
  const value = values.get(field.id);
  if (field.type === 'photo') {
    commitEdit = photoEditor(value);
  } else if (field.type === 'birthday') {
    const inputs = ['月', '日'].map((label, index) => {
      const input = textInput(label, value?.[index], 2);
      input.inputMode = 'numeric';
      input.pattern = index === 0 ? '0?[1-9]|1[0-2]' : '0?[1-9]|[12][0-9]|3[01]';
      return input;
    });
    commitEdit = () => inputs.map((input) => input.value);
  } else if (field.options) {
    const options = field.type === 'radio' ? [...field.options, '選択なし'] : field.options;
    const inputs = options.map((option, index) => {
      const label = document.createElement('label');
      label.className = 'option';
      const input = document.createElement('input');
      input.type = field.type;
      input.name = field.id;
      input.checked = value?.includes(index) || (option === '選択なし' && !value?.length);
      label.append(input, option);
      content.append(label);
      return input;
    });
    commitEdit = () => field.options.flatMap((_, index) => inputs[index].checked ? [index] : []);
  } else {
    const input = textInput('カードに入れる文字', value, field.lines ? field.lines * 22 : 22, field.lines);
    commitEdit = () => input.value.trim();
  }
  editor.showModal();
}

for (const field of fields) {
  const hit = document.createElement('button');
  hit.className = field.type === 'photo' ? 'hit photo' : 'hit';
  hit.type = 'button';
  hit.disabled = true;
  hit.setAttribute('aria-label', field.label + 'を編集');
  const [x, y, width, height] = field.area;
  Object.assign(hit.style, {
    left: `${x / 480 * 100}%`, top: `${y / 720 * 100}%`,
    width: `${width / 480 * 100}%`, height: `${height / 720 * 100}%`,
  });
  hit.addEventListener('click', () => openEditor(field));
  get('fields').append(hit);
}

get('edit-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (get('apply').disabled) return;
  values.set(editor.dataset.field, commitEdit());
  render();
  editor.close();
});

for (const close of document.querySelectorAll('[data-close]')) {
  close.addEventListener('click', () => close.closest('dialog').close());
}

get('save').addEventListener('click', () => {
  get('save').disabled = true;
  get('status').textContent = '';
  try {
    const data = canvas.toDataURL('image/png');
    if (!data.startsWith('data:image/png;base64,')) throw new Error('PNG');
    const bytes = Uint8Array.from(atob(data.split(',')[1]), (byte) => byte.charCodeAt(0));
    const file = new File([bytes], 'kurotoba-profile.png', { type: 'image/png' });
    outputUrl = URL.createObjectURL(file);
    get('result').src = outputUrl;
    download.href = outputUrl;
    shareData = { files: [file] };
    const useShare = isIPhone && typeof navigator.share === 'function' && navigator.canShare?.(shareData);
    if (!useShare) shareData = undefined;
    get('export-help').textContent = useShare
      ? '「PNG保存」を押し、共有メニューで「画像を保存」を選ぶと、写真アプリに保存できます。'
      : '「PNG保存」を押すと、PNGファイルをダウンロードできます。';
    get('export-status').textContent = '';
    exportDialog.showModal();
  } catch {
    get('status').textContent = '画像を作成できませんでした。もう一度お試しください。';
  } finally {
    get('save').disabled = false;
  }
});

get('save-png').addEventListener('click', async (event) => {
  if (!shareData) {
    download.click();
    return;
  }
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await navigator.share(shareData);
  } catch (error) {
    if (error.name !== 'AbortError') {
      shareData = undefined;
      get('export-help').textContent = '「PNG保存」を押すと、PNGファイルをダウンロードできます。';
      get('export-status').textContent = '共有メニューを開けなかったため、ダウンロードに切り替えました。もう一度「PNG保存」を押してください。';
    }
  } finally {
    button.disabled = false;
  }
});

exportDialog.addEventListener('close', () => {
  get('result').removeAttribute('src');
  download.removeAttribute('href');
  URL.revokeObjectURL(outputUrl);
  shareData = undefined;
});

async function loadSample() {
  get('page-title').textContent = '黒帳プロフィールメーカー（テスト）';
  get('page-help').textContent = 'サンプル入力済みです。欄の再編集、画像のトリミング、PNG保存を試せます。';

  for (const [key, value] of Object.entries({
    name: '黒帳ファン（サンプル）',
    birthday: ['02', '14'],
    age: '成人済み',
    favorite: '調',
    plot: '組織の仲間たちの日常',
    genres: [0, 3],
    sharing: [2],
    activities: 'イラスト・感想',
    stance: '自由に交流できたらうれしいです。',
    karaage: 'レモン',
    other: '喫茶店巡り',
    free: 'はじめまして！\nよろしくお願いします。',
  })) {
    values.set(key, value);
  }

  const image = new Image();
  image.src = 'sample-shirabe.webp';
  try {
    await image.decode();
    values.set('photo', { image, zoom: 1, x: .5, y: .5 });
  } catch {
    get('status').textContent = 'テスト用の画像を読み込めませんでした。';
  }
}

template.addEventListener('load', async () => {
  if (new URLSearchParams(location.search).get('sample') === '1') await loadSample();
  render();
  get('fields').querySelectorAll('button').forEach((button) => { button.disabled = false; });
  get('save').disabled = false;
});
template.addEventListener('error', () => {
  get('status').textContent = 'テンプレート画像を読み込めませんでした。';
});
template.src = 'template.jpg';
