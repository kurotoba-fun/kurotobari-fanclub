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
const textFields = fields.filter((field) => field.ink || field.type === 'birthday');
const fonts = {
  system: { label: '標準', family: 'system-ui, sans-serif', weight: 600 },
  ...Object.fromEntries(JSON.parse(get('profile-font-data').textContent).map(([key, label, weight, , fallback = 'sans-serif']) => [
    key, { label, weight, family: `"${label}", ${fallback}` },
  ])),
};
const fontSample = '黒帳ファン あいう ABC';
const defaultColor = { color: '#17141a', outlineColor: '#ff35a3', mode: 'solid' };
const defaultLook = { ...defaultColor, font: 'system', size: null, dx: 0, dy: 0 };
const textLooks = new Map();
const editForm = get('edit-form');
const fontPicker = get('font-picker');
const fontStylesheets = new Map();
let pickFont;
let returnToEditor;
let draftLook;
let bulkFontPending = false;
let commitEdit;
let outputUrl;
let shareData;
const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
const download = document.createElement('a');
download.download = 'kurotoba-profile.png';
download.hidden = true;
exportDialog.append(download);

let pageScroll;

function showProfileDialog(dialog) {
  if (pageScroll === undefined) {
    pageScroll = window.scrollY;
    document.body.style.setProperty('--profile-scroll-offset', `-${pageScroll}px`);
    document.documentElement.classList.add('is-profile-dialog-open');
  }
  dialog.showModal();
}

for (const dialog of document.querySelectorAll('.profile-maker dialog')) {
  dialog.addEventListener('close', () => {
    if (pageScroll === undefined || document.querySelector('.profile-maker dialog[open]')) return;
    const top = pageScroll;
    pageScroll = undefined;
    document.documentElement.classList.remove('is-profile-dialog-open');
    document.body.style.removeProperty('--profile-scroll-offset');
    window.scrollTo({ top, behavior: 'instant' });
  });
}

function write(context, text, [x, y, width, height], maxLines = 1, look = defaultLook) {
  if (!text) return;
  context.save();
  const manualSize = look.size !== null;
  if (!manualSize && !look.dx && !look.dy) {
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
  }
  context.textBaseline = 'middle';
  context.textAlign = 'center';
  context.fillStyle = look.mode === 'neon' ? '#ffffff' : look.color;
  const font = fonts[look.font];
  let rows;
  let size = look.size ?? Math.min(17, height * .78);
  for (; size >= 7; size--) {
    context.font = `${font.weight} ${size}px ${font.family}`;
    if (maxLines === 1) {
      rows = [text.replace(/\n/g, ' ')];
    } else {
      rows = text.split('\n').flatMap((paragraph) => {
        const wrapped = [''];
        for (const character of paragraph) {
          const last = wrapped.length - 1;
          if (context.measureText(wrapped[last] + character).width > width && wrapped[last]) {
            wrapped.push(character);
          } else {
            wrapped[last] += character;
          }
        }
        return wrapped;
      });
    }
    if (manualSize || (rows.length <= maxLines && rows.length * size * 1.14 <= height &&
        rows.every((row) => context.measureText(row).width <= width))) break;
  }
  const lineHeight = Math.max(7, size) * 1.14;
  rows.slice(0, maxLines).forEach((row, index, visibleRows) => {
    const display = index === maxLines - 1 && rows.length > maxLines ? row.slice(0, -1) + '…' : row;
    const centerX = x + width / 2 + look.dx;
    const centerY = y + height / 2 + look.dy + (index - (visibleRows.length - 1) / 2) * lineHeight;
    if (look.mode !== 'solid') {
      context.lineJoin = 'round';
      const neon = look.mode === 'neon';
      context.lineWidth = Math.max(1.3, size * (neon ? .14 : .2));
      context.strokeStyle = neon ? look.color : look.outlineColor;
      if (neon) {
        context.shadowColor = look.color;
        context.shadowBlur = Math.max(4, size * .55) * context.getTransform().a;
      }
      context.strokeText(display, centerX, centerY, manualSize ? 1024 : width);
      context.shadowBlur = 0;
    }
    context.fillText(display, centerX, centerY, manualSize ? 1024 : width);
  });
  context.restore();
}

function writeField(context, field, value, look) {
  if (field.type === 'birthday') {
    write(context, value[0], [134, 179, 36, 21], 1, look);
    write(context, value[1], [194, 179, 36, 21], 1, look);
  } else {
    write(context, value, field.ink, field.lines, look);
  }
}

function makeTextPreview(preview, field) {
  const [x, y, width, height] = field.area;
  const frameWidth = Math.max(320, width + 112);
  const paddingX = (frameWidth - width) / 2;
  const paddingY = 96;
  const scale = 2;
  preview.width = frameWidth * scale;
  preview.height = (height + paddingY * 2) * scale;

  const context = preview.getContext('2d');
  const imageScaleX = template.naturalWidth / 480;
  const imageScaleY = template.naturalHeight / 720;
  return (value, look) => {
    context.setTransform(scale, 0, 0, scale, (paddingX - x) * scale, (paddingY - y) * scale);
    context.fillStyle = '#1a171d';
    context.fillRect(x - paddingX, y - paddingY, frameWidth, height + paddingY * 2);
    // The template frame stays fixed. Drawing text separately leaves any overflow visible.
    context.drawImage(template, x * imageScaleX, y * imageScaleY, width * imageScaleX, height * imageScaleY,
      x, y, width, height);
    context.strokeStyle = '#dbc2c9';
    context.strokeRect(x, y, width, height);
    const sample = field.type === 'birthday' ? (value.some(Boolean) ? value : ['02', '14']) : value || fontSample;
    writeField(context, field, sample, look);
  };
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
    } else if (field.marks) {
      const color = field.type === 'radio' ? '#fff7ef' : '#17141a';
      for (const index of value) write(ctx, '✓', [field.marks[index] - 8, 371, 16, 17], 1, { ...defaultLook, color });
    } else {
      writeField(ctx, field, value, textLooks.get(field.id));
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

function loadFontStylesheet(key) {
  if (!fontStylesheets.has(key)) {
    const pending = new Promise((resolve, reject) => {
      const { label, weight } = fonts[key];
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(label)}:wght@${weight}&display=swap`;
      link.onload = resolve;
      link.onerror = () => {
        link.remove();
        fontStylesheets.delete(key);
        reject(new Error('フォントを読み込めませんでした。'));
      };
      document.head.append(link);
    });
    fontStylesheets.set(key, pending);
  }
  return fontStylesheets.get(key);
}

async function loadFont(key, text) {
  if (key === 'system') return;
  await loadFontStylesheet(key);
  const { weight, family } = fonts[key];
  const loaded = await document.fonts.load(`${weight} 16px ${family}`, `${fontSample} ${text ?? ''}`);
  if (!loaded.length) throw new Error('フォントを読み込めませんでした。');
}

const colorDialog = get('color-picker');
const colorHex = get('color-hex');
const colorSliders = ['color-hue', 'color-saturation', 'color-lightness'].map(get);
const colorPresets = [
  ['黒', '#17141a'], ['白', '#ffffff'], ['ピンク', '#ff35a3'],
  ['紫', '#a452ff'], ['水色', '#1ddcff'], ['緑', '#38f578'],
  ['赤', '#ff4057'], ['橙', '#ff852f'], ['黄', '#ffdf3e'],
  ['青', '#4268ff'], ['ミント', '#65ffd8'], ['ラベンダー', '#dc9cff'],
];
const colorTargets = get('color-targets');
const colorPlane = get('color-plane');
const colorViews = { palette: get('color-swatches'), detail: get('color-detail') };
let nextColor;
let commitColor;
let colorTarget = 'color';

function setColorView(view) {
  for (const button of colorDialog.querySelectorAll('[data-color-view]')) {
    const active = button.dataset.colorView === view;
    button.setAttribute('aria-pressed', String(active));
    colorViews[button.dataset.colorView].hidden = !active;
  }
}

function paintColorSample(element, look) {
  element.classList.toggle('is-neon', look.mode === 'neon');
  element.classList.toggle('is-outline', look.mode === 'outline');
  element.style.color = look.mode === 'neon' ? '#ffffff' : look.color;
  element.style.setProperty('--profile-stroke', look.mode === 'outline' ? look.outlineColor : look.color);
}

function setColorSliders(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const light = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  if (delta) {
    saturation = delta / (1 - Math.abs(2 * light - 1));
    if (max === r) hue = (g - b) / delta;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  colorSliders[0].value = Math.round((hue * 60 + 360) % 360) % 360;
  colorSliders[1].value = Math.round(saturation * 100);
  colorSliders[2].value = Math.round(light * 100);
}

function paintColorPicker() {
  paintColorSample(get('color-preview'), nextColor);
  colorTargets.hidden = nextColor.mode !== 'outline';
  for (const button of colorTargets.children) {
    const target = button.dataset.colorTarget;
    button.setAttribute('aria-pressed', String(target === colorTarget));
    button.querySelector('span').style.backgroundColor = nextColor[target];
  }
  for (const button of colorViews.palette.children) {
    button.setAttribute('aria-pressed', String(button.dataset.color === nextColor[colorTarget]));
  }
  const [hue, saturation, lightness] = colorSliders.map((input) => input.value);
  colorPlane.style.setProperty('--picker-hue', hue);
  const point = get('color-plane-point');
  point.style.left = `${saturation}%`;
  point.style.top = `${100 - Number(lightness)}%`;
  point.style.backgroundColor = nextColor[colorTarget];
}

function selectColor(color) {
  nextColor[colorTarget] = color;
  colorHex.value = color;
  setColorSliders(color);
  paintColorPicker();
}

function openColorPicker(look, title, onApply) {
  nextColor = { color: look.color, outlineColor: look.outlineColor, mode: look.mode };
  colorTarget = 'color';
  setColorView('palette');
  commitColor = onApply;
  get('color-title').textContent = title;
  colorDialog.querySelector(`[value="${nextColor.mode}"]`).checked = true;
  selectColor(nextColor.color);
  showProfileDialog(colorDialog);
  colorDialog.querySelector(':checked').focus({ preventScroll: true });
}

for (const [label, color] of colorPresets) {
  const swatch = document.createElement('button');
  swatch.type = 'button';
  swatch.className = 'profile-swatch';
  swatch.style.backgroundColor = color;
  swatch.dataset.color = color;
  swatch.setAttribute('aria-label', label);
  swatch.addEventListener('click', () => selectColor(color));
  get('color-swatches').append(swatch);
}

colorDialog.querySelector('.profile-color-modes').addEventListener('change', (event) => {
  nextColor.mode = event.target.value;
  colorTarget = 'color';
  if (nextColor.mode === 'neon' && nextColor.color === defaultLook.color) {
    selectColor('#ff35a3');
  } else {
    selectColor(nextColor.color);
  }
});

for (const button of colorDialog.querySelectorAll('[data-color-view]')) {
  button.addEventListener('click', () => setColorView(button.dataset.colorView));
}
for (const button of colorTargets.children) {
  button.addEventListener('click', () => {
    colorTarget = button.dataset.colorTarget;
    selectColor(nextColor[colorTarget]);
  });
}

function selectSliderColor() {
  const [hue, saturation, light] = colorSliders.map((input) => Number(input.value));
  ctx.save();
  ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${light}%)`;
  nextColor[colorTarget] = ctx.fillStyle;
  ctx.restore();
  colorHex.value = nextColor[colorTarget];
  paintColorPicker();
}

for (const slider of colorSliders) slider.addEventListener('input', selectSliderColor);

function pickPlaneColor(event) {
  const rect = colorPlane.getBoundingClientRect();
  const percentage = (value) => Math.round(Math.max(0, Math.min(1, value)) * 100);
  colorSliders[1].value = percentage((event.clientX - rect.left) / rect.width);
  colorSliders[2].value = 100 - percentage((event.clientY - rect.top) / rect.height);
  selectSliderColor();
}

colorPlane.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  colorPlane.setPointerCapture(event.pointerId);
  pickPlaneColor(event);
});
colorPlane.addEventListener('pointermove', (event) => {
  if (colorPlane.hasPointerCapture(event.pointerId)) pickPlaneColor(event);
});

colorHex.addEventListener('input', () => {
  const match = /^#?([a-f0-9]{6})$/i.exec(colorHex.value.trim());
  if (match) {
    nextColor[colorTarget] = '#' + match[1].toLowerCase();
    setColorSliders(nextColor[colorTarget]);
    paintColorPicker();
  }
});

function outsideColorPicker(event) {
  const rect = colorDialog.getBoundingClientRect();
  return event.target === colorDialog && (event.clientX < rect.left || event.clientX >= rect.right ||
    event.clientY < rect.top || event.clientY >= rect.bottom);
}

let colorBackdropPressed = false;
colorDialog.addEventListener('pointerdown', (event) => { colorBackdropPressed = outsideColorPicker(event); });
colorDialog.addEventListener('click', (event) => {
  if (colorBackdropPressed && outsideColorPicker(event)) colorDialog.close();
  colorBackdropPressed = false;
});
get('color-done').addEventListener('click', () => colorDialog.close());
colorDialog.addEventListener('close', () => {
  colorBackdropPressed = false;
  commitColor(nextColor);
});

function hideFontPicker() {
  fontPicker.hidden = true;
  editForm.hidden = false;
  editor.setAttribute('aria-labelledby', 'edit-title');
  if (returnToEditor) returnToEditor.focus();
  else editor.close();
}

function showFontPicker(selected, onSelect, focusTarget = null) {
  pickFont = onSelect;
  returnToEditor = focusTarget;
  editForm.hidden = true;
  fontPicker.hidden = false;
  editor.setAttribute('aria-labelledby', 'font-title');
  get('font-title').textContent = focusTarget ? 'フォントを選ぶ' : 'フォント一括';
  get('bulk-reset').hidden = Boolean(focusTarget);
  get('font-status').textContent = '';
  for (const button of get('font-choices').children) {
    button.setAttribute('aria-pressed', String(button.dataset.font === selected));
  }
  if (!editor.open) showProfileDialog(editor);
  editor.scrollTop = 0;
  get('font-close').focus();
  const active = get('font-choices').querySelector('[aria-pressed="true"]');
  get('font-choices').scrollTop = active ? active.offsetTop : 0;
}

const fontChoices = get('font-choices');
const fontObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const option = entry.target;
    fontObserver.unobserve(option);
    void loadFont(option.dataset.font, fontSample).catch(() => {
      if (!fontPicker.hidden) get('font-status').textContent = '一部の書体を読み込めませんでした。通信を確認してください。';
    });
  }
}, { root: fontChoices });

for (const [key, font] of Object.entries(fonts)) {
  const button = document.createElement('button');
  button.className = 'profile-font-choice';
  button.type = 'button';
  button.dataset.font = key;
  const label = document.createElement('small');
  label.textContent = font.label;
  const sample = document.createElement('span');
  sample.textContent = fontSample;
  sample.style.fontFamily = font.family;
  sample.style.fontWeight = font.weight;
  button.append(label, sample);
  button.addEventListener('click', () => {
    const onSelect = pickFont;
    hideFontPicker();
    onSelect(key);
  });
  fontChoices.append(button);
  if (key !== 'system') fontObserver.observe(button);
}
get('font-close').addEventListener('click', hideFontPicker);
editor.addEventListener('cancel', (event) => {
  if (!fontPicker.hidden) {
    event.preventDefault();
    hideFontPicker();
  }
});

function addTextStyleControls(field, readText) {
  draftLook = { ...(textLooks.get(field.id) ?? defaultLook) };
  const controls = get('text-style-controls').content.firstElementChild.cloneNode(true);
  const color = controls.querySelector('[data-edit-color]');
  const swatch = controls.querySelector('[data-color-swatch]');
  const size = controls.querySelector('[type=range]');
  const sizeValue = controls.querySelector('[data-size-value]');
  const fontButton = controls.querySelector('[data-edit-font]');
  const preview = controls.querySelector('[data-text-sample]');
  const drawPreview = makeTextPreview(preview, field);
  const height = field.ink?.[3] ?? 21;
  const automatic = Math.min(17, Math.floor(height * .78));
  const positionSliders = controls.querySelectorAll('[data-text-axis]');
  function refresh() {
    const font = fonts[draftLook.font];
    swatch.style.backgroundColor = draftLook.color;
    size.value = draftLook.size ?? automatic;
    sizeValue.value = draftLook.size ?? '自動';
    for (const slider of positionSliders) {
      const axis = slider.dataset.textAxis;
      const position = draftLook[axis];
      slider.value = position;
      controls.querySelector(`[data-axis-value="${axis}"]`).value = position > 0 ? `+${position}` : position;
    }
    fontButton.textContent = `フォント · ${font.label}`;
    paintColorSample(preview, draftLook);
    drawPreview(readText(), draftLook);
  }
  controls.querySelector('[data-size-reset]').addEventListener('click', () => {
    draftLook.size = null;
    refresh();
  });
  for (const slider of positionSliders) {
    slider.addEventListener('input', () => {
      draftLook[slider.dataset.textAxis] = Number(slider.value);
      refresh();
    });
  }
  fontButton.addEventListener('click', () => showFontPicker(draftLook.font, (key) => {
    draftLook.font = key;
    refresh();
    const value = readText();
    void loadFont(key, Array.isArray(value) ? value.join(' ') : value).then(() => {
      if (preview.isConnected && draftLook.font === key) refresh();
    }).catch(() => {});

  }, fontButton));
  color.addEventListener('click', () => openColorPicker(draftLook, '文字色', (change) => {
    Object.assign(draftLook, change);
    refresh();
  }));
  size.addEventListener('input', () => {
    draftLook.size = Number(size.value);
    refresh();
  });
  for (const input of content.querySelectorAll('input, textarea')) input.addEventListener('input', refresh);
  content.append(controls);
  refresh();
}

function applyBulkLook(changes) {
  for (const field of textFields) {
    textLooks.set(field.id, { ...(textLooks.get(field.id) ?? defaultLook), ...changes });
  }
  render();
}

get('bulk-font').addEventListener('click', () => {
  const selectedFonts = new Set(textFields.map((field) => (textLooks.get(field.id) ?? defaultLook).font));
  showFontPicker(selectedFonts.size === 1 ? [...selectedFonts][0] : null, async (font) => {
    bulkFontPending = true;
    get('bulk-font').disabled = true;
    get('save').disabled = true;
    get('fields').querySelectorAll('button').forEach((button) => { button.disabled = true; });
    get('status').textContent = font === 'system' ? '' : 'フォントを読み込んでいます…';
    try {
      await loadFont(font, textFields.map(({ id }) => values.get(id)).flat().join(' '));
      applyBulkLook({ font });
      get('status').textContent = '';
    } catch {
      get('status').textContent = 'フォントを反映できませんでした。通信を確認してもう一度お試しください。';
    } finally {
      bulkFontPending = false;
      get('bulk-font').disabled = false;
      get('save').disabled = false;
      get('fields').querySelectorAll('button').forEach((button) => { button.disabled = false; });
    }
  });
});
let bulkColor = { ...defaultColor };
get('bulk-color').addEventListener('click', () => openColorPicker(bulkColor, '文字色一括', (change) => {
  bulkColor = change;
  applyBulkLook(change);
}));
get('bulk-reset').addEventListener('click', () => {
  bulkColor = { ...defaultColor };
  applyBulkLook({ ...bulkColor, font: defaultLook.font });
  get('status').textContent = '';
  hideFontPicker();
});

function textLimit(field) {
  return (field.lines || 1) * 22;
}

function openEditor(field) {
  if (get('apply').disabled || bulkFontPending) return;
  draftLook = null;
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
    const input = textInput('カードに入れる文字', value, textLimit(field), field.lines);
    commitEdit = () => input.value.trim();
  }
  if (field.ink || field.type === 'birthday') addTextStyleControls(field, commitEdit);
  showProfileDialog(editor);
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

editForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const apply = get('apply');
  if (apply.disabled || !fontPicker.hidden) return;

  const field = editor.dataset.field;
  const readEdit = commitEdit;
  const value = readEdit();
  const look = draftLook && { ...draftLook };
  if (look && look.font !== 'system') {
    apply.disabled = true;
    content.inert = true;
    get('edit-status').textContent = 'フォントを読み込んでいます…';
    try {
      await loadFont(look.font, Array.isArray(value) ? value.join(' ') : value);
    } catch {
      if (editor.open && commitEdit === readEdit) {
        get('edit-status').textContent = 'フォントを反映できませんでした。通信を確認するか「標準」を選んでください。';
      }
      return;
    } finally {
      content.inert = false;
      apply.disabled = false;
    }
    if (!editor.open || commitEdit !== readEdit) return;
  }

  if (look) textLooks.set(field, look);
  values.set(field, value);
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
    showProfileDialog(exportDialog);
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

function loadQueryText(params) {
  for (const field of fields) {
    if (field.type === 'photo' || !params.has(field.id)) continue;
    const raw = params.get(field.id).trim();
    if (field.type === 'birthday') {
      const date = /^(0?[1-9]|1[0-2])?-(0?[1-9]|[12][0-9]|3[01])?$/.exec(raw);
      values.set(field.id, date ? [date[1] || '', date[2] || ''] : []);
    } else if (field.options) {
      const selected = field.type === 'checkbox' ? raw.split(',').map((item) => item.trim()) : [raw];
      values.set(field.id, field.options.flatMap((option, index) => selected.includes(option) ? [index] : []));
    } else {
      const normalized = raw.replace(/\r\n?/g, '\n');
      const text = field.lines ? normalized : normalized.replace(/\n/g, ' ');
      // Match input.maxLength without cutting a surrogate pair in half.
      values.set(field.id, text.slice(0, textLimit(field)).replace(/[\uD800-\uDBFF]$/, ''));
    }
  }
}

template.addEventListener('load', async () => {
  const params = new URLSearchParams(location.search);
  if (params.get('sample') === '1') await loadSample();
  loadQueryText(params);
  render();
  get('bulk-font').disabled = false;
  get('bulk-color').disabled = false;
  get('fields').querySelectorAll('button').forEach((button) => { button.disabled = false; });
  get('save').disabled = false;
});
template.addEventListener('error', () => {
  get('status').textContent = 'テンプレート画像を読み込めませんでした。';
});
template.src = 'template.jpg';
