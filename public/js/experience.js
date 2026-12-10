import { cardFontsReady, drawCard } from './experience-card.js';
import { fetchMusic } from './experience-music.js';
import { createAdjuster } from './experience-adjust.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const canvas = $('#experience-card');
const workspace = $('.experience-workspace');
const panels = $$('[data-panel]');
const steps = $$('[data-step]');
const themeButtons = $$('[data-theme]');
const layoutButtons = $$('[data-layout]');
const previewStatus = $('#preview-status');
const chekiNote = $('#cheki-layout-note');
const nameInput = $('#oshi-name');
const photoRows = $$('[data-photo]');
const musicForm = $('#experience-music');
const musicInput = $('#music-url');
const musicStatus = $('#music-status');
const musicLink = $('#preview-music-link');
const photoStatus = $('#photo-status');
const back = $('#experience-back');
const next = $('#experience-next');
const share = $('#experience-share');
const removeMusic = $('#remove-music');
const dialog = $('#experience-export');
const exportStatus = $('#export-status');
const download = $('#export-download');
const nativeShare = $('#export-share');
const adjustOpen = $('#adjust-open');

const photos = new Map();
const state = { theme: themeButtons[0].dataset.theme, layout: layoutButtons[0].dataset.layout, music: null };
const imageCache = new Map();
const designCache = new Map();
let currentStep = 0;
let currentDesign;
let designAttempt = 0;
let loadingPhotos = false;
let loadingMusic = false;
let exportImage;
let exportUrl;
let exportAttempt = 0;
let adjustable = false;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function card() {
  return {
    ...currentDesign,
    music: state.music,
    name: nameInput.value.trim() || '推し',
    favorite: photos.get('favorite')?.image,
    cheki: ['0', '1', '2'].map(key => photos.get(key)?.image).filter(Boolean),
    focus: new Map([...photos.values()].map(photo => [photo.image, photo.focus]))
  };
}

function render() {
  if (!currentDesign) return;
  const { link, slots } = drawCard(canvas, card());
  musicLink.hidden = !link;
  if (link) {
    for (const [property, part] of Object.entries(link)) musicLink.style[property] = part * 100 + '%';
  }
  adjustable = slots.length > 0;
  updateControls();
}

const adjuster = createAdjuster({
  card,
  save(changed) {
    for (const photo of photos.values()) photo.focus = changed.get(photo.image) ?? photo.focus;
    render();
    photoStatus.textContent = '写真の位置を保存しました';
  }
});
adjustOpen.addEventListener('click', () => adjuster.open());

function cached(cache, key, load) {
  if (!cache.has(key)) cache.set(key, load().catch(error => {
    cache.delete(key);
    throw error;
  }));
  return cache.get(key);
}

function loadDesign(key) {
  return cached(designCache, key, async () => {
    const url = new URL(`../data/experience/${key}.json`, import.meta.url);
    const response = await fetch(url);
    if (!response.ok) throw new Error('ホームデザインを読み込めませんでした');
    const design = await response.json();
    const keys = [...Object.keys(design.imageInfo), 'mark'];
    const assets = await Promise.all(keys.map(async key => {
      const image = await cached(imageCache, key, () => loadImage(new URL(`../img/experience/${key}.webp`, import.meta.url)));
      return [key, image];
    }));
    return { design, assets: Object.fromEntries(assets) };
  });
}

async function chooseDesign(theme, layout) {
  const attempt = ++designAttempt;
  state.theme = theme;
  state.layout = layout;
  currentDesign = undefined;
  musicLink.hidden = true;
  canvas.setAttribute('aria-busy', 'true');
  previewStatus.hidden = false;
  previewStatus.textContent = 'デザインを読み込んでいます…';
  updateControls();
  for (const button of layoutButtons) button.setAttribute('aria-pressed', button.dataset.layout === layout);
  for (const button of themeButtons) {
    const key = button.dataset.theme;
    button.setAttribute('aria-pressed', key === theme);
    button.querySelector('.theme-swatch').style.setProperty('--sample', `url("../img/previews/${key}-${layout}.webp")`);
  }
  chekiNote.hidden = layout !== 'hero' || !['bloom', 'scrapbook', 'letter'].includes(theme);
  try {
    const design = await loadDesign(`${theme}-${layout}`);
    if (attempt !== designAttempt) return;
    currentDesign = design;
    render();
    previewStatus.hidden = true;
    previewStatus.textContent = '';
  } catch (error) {
    if (attempt !== designAttempt) return;
    currentDesign = undefined;
    previewStatus.textContent = 'デザインを表示できませんでした。選び直してお試しください。';
    console.error(error);
  } finally {
    if (attempt === designAttempt) {
      canvas.removeAttribute('aria-busy');
      updateControls();
    }
  }
}

function updateControls() {
  back.hidden = currentStep === 0;
  next.hidden = currentStep === 4;
  next.textContent = currentStep === 3 ? '完成を見る' : '次へ';
  share.hidden = currentStep !== 4;
  share.disabled = loadingMusic || loadingPhotos || !currentDesign;
  adjustOpen.hidden = currentStep === 2 || !adjustable || !currentDesign; // 好きな曲のステップでは出さない
  adjustOpen.disabled = loadingMusic || loadingPhotos;
}

function showStep(step) {
  currentStep = step;
  panels.forEach((panel, index) => { panel.hidden = index !== step; });
  steps.forEach((button, index) => {
    if (index === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  workspace.classList.toggle('is-finished', step === 4);
  photoStatus.textContent = '';
  updateControls();
  panels[step].querySelector('h2').focus({ preventScroll: true });
  if (step === 4 && matchMedia('(max-width: 670px)').matches) {
    $('.experience-preview').scrollIntoView({ block: 'start' });
  }
}

for (const button of themeButtons) button.addEventListener('click', () => chooseDesign(button.dataset.theme, state.layout));
for (const button of layoutButtons) button.addEventListener('click', () => chooseDesign(state.theme, button.dataset.layout));
nameInput.addEventListener('input', render);
for (const button of steps) button.addEventListener('click', () => showStep(Number(button.dataset.step)));
back.addEventListener('click', () => showStep(currentStep - 1));
next.addEventListener('click', () => showStep(currentStep + 1));

async function readPhoto(file) {
  if (file.size > 30 * 1024 * 1024 || file.type === 'image/svg+xml' || /\.svgz?$/i.test(file.name)) {
    throw new Error('unsupported image');
  }
  const url = URL.createObjectURL(file);
  try {
    const original = await loadImage(url);
    const scale = Math.min(1, 1440 / Math.max(original.naturalWidth, original.naturalHeight));
    const image = document.createElement('canvas');
    image.width = Math.max(1, Math.round(original.naturalWidth * scale));
    image.height = Math.max(1, Math.round(original.naturalHeight * scale));
    image.getContext('2d').drawImage(original, 0, 0, image.width, image.height);
    const thumbnail = document.createElement('canvas');
    thumbnail.width = Math.max(1, Math.round(image.width * 96 / Math.max(image.width, image.height)));
    thumbnail.height = Math.max(1, Math.round(image.height * 96 / Math.max(image.width, image.height)));
    thumbnail.getContext('2d').drawImage(image, 0, 0, thumbnail.width, thumbnail.height);
    return { image, thumbnail: thumbnail.toDataURL(), name: file.name };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function setPhoto(row, photo) {
  if (photo) photos.set(row.dataset.photo, photo);
  else photos.delete(row.dataset.photo);
  const thumb = row.querySelector('img');
  if (photo) thumb.src = photo.thumbnail;
  else thumb.removeAttribute('src');
  thumb.hidden = !photo;
  row.querySelector('[data-filename]').textContent = photo?.name ?? '未追加';
  row.querySelector('[data-upload-label]').textContent = photo ? '変更' : '選ぶ';
  row.querySelector('button').hidden = !photo;
}

function setPhotoBusy(busy) {
  loadingPhotos = busy;
  for (const row of photoRows) {
    row.querySelector('input').disabled = busy;
    row.querySelector('button').disabled = busy;
  }
  updateControls();
}

for (const [index, row] of photoRows.entries()) {
  const input = row.querySelector('input');
  input.addEventListener('change', async () => {
    const files = Array.from(input.files).slice(0, index === 1 ? 3 : 1);
    const skipped = input.files.length - files.length;
    input.value = '';
    if (!files.length) return;
    setPhotoBusy(true);
    photoStatus.textContent = '写真を読み込んでいます…';
    try {
      const results = await Promise.allSettled(files.map(readPhoto));
      let failed = 0;
      results.forEach((result, offset) => {
        if (result.status === 'fulfilled') setPhoto(photoRows[index + offset], result.value);
        else failed++;
      });
      render();
      const status = [files.length - failed > 0 ? `${files.length - failed}枚追加しました。` : '',
        failed ? '一部の写真を開けませんでした。JPEG・PNGなどの画像（1枚30MBまで）を選んでください。' : '',
        skipped ? 'チェキには最初の3枚を追加しました。' : ''];
      photoStatus.textContent = status.filter(Boolean).join(' ');
    } finally {
      setPhotoBusy(false);
    }
  });
  row.querySelector('button').addEventListener('click', () => {
    setPhoto(row, null);
    photoStatus.textContent = '写真を削除しました。';
    render();
    input.focus();
  });
}

function setMusic(music) {
  state.music = music;
  if (!music) musicLink.hidden = true;
  removeMusic.hidden = !music;
  if (music) {
    musicLink.href = music.url;
    musicLink.setAttribute('aria-label', `${music.title}を${music.service}で開く（別タブ）`);
  } else {
    musicLink.removeAttribute('href');
    musicLink.removeAttribute('aria-label');
  }
  render();
}

musicForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (loadingMusic) return;
  const button = musicForm.querySelector('button');
  const url = musicInput.value.trim();
  if (!url) {
    musicStatus.textContent = '曲のリンクを入力してください。';
    return;
  }
  loadingMusic = button.disabled = removeMusic.disabled = true;
  musicInput.readOnly = true;
  updateControls();
  musicStatus.textContent = 'ジャケットを読み込んでいます…';
  try {
    const { artwork, ...data } = await fetchMusic(url);
    const artworkUrl = URL.createObjectURL(artwork);
    try {
      const cover = await loadImage(artworkUrl);
      setMusic({ ...data, cover });
    } finally {
      URL.revokeObjectURL(artworkUrl);
    }
    musicStatus.textContent = `「${data.title}」を追加しました。`;
  } catch (error) {
    const message = {
      'invalid-link': 'Spotify または Apple Music の曲・アルバムのリンクを貼ってください。',
      'no-artwork': 'ジャケットが見つかりませんでした。別の曲やアルバムを試してください。'
    };
    musicStatus.textContent = message[error.message] ?? '曲を読み込めませんでした。少し待ってからもう一度お試しください。';
  } finally {
    loadingMusic = button.disabled = removeMusic.disabled = false;
    musicInput.readOnly = false;
    updateControls();
  }
});

removeMusic.addEventListener('click', () => {
  setMusic(null);
  musicInput.value = '';
  musicStatus.textContent = '曲を削除しました。';
  musicInput.focus();
});

function offerShare() {
  const canShareFile = navigator.canShare?.({ files: [exportImage] }) && navigator.share;
  const canCopyImage = navigator.clipboard?.write && window.ClipboardItem;
  nativeShare.hidden = !canShareFile && !canCopyImage;
  nativeShare.textContent = canShareFile ? '画像を共有' : '画像をコピー';
  nativeShare.dataset.method = canShareFile ? 'share' : 'copy';
  exportStatus.textContent = canShareFile || canCopyImage ? '' : '画像を保存して、共有したいアプリに添付できます。';
}

share.addEventListener('click', async () => {
  const attempt = ++exportAttempt;
  dialog.showModal();
  exportStatus.textContent = '画像を準備しています…';
  try {
    await cardFontsReady;
    if (!dialog.open || attempt !== exportAttempt) return;
    render();
    const image = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!dialog.open || attempt !== exportAttempt) return;
    if (!image) throw new Error('PNG creation');
    exportImage = new File([image], 'matsuru-home.png', { type: 'image/png' });
    exportUrl = URL.createObjectURL(exportImage);
    download.href = exportUrl;
    download.hidden = false;
    offerShare();
  } catch {
    if (!dialog.open || attempt !== exportAttempt) return;
    exportStatus.textContent = '画像を作成できませんでした。閉じて、もう一度お試しください。';
  }
});

nativeShare.addEventListener('click', async () => {
  if (!exportImage) return;
  try {
    if (nativeShare.dataset.method === 'share') {
      await navigator.share({ files: [exportImage], title: 'matsuruで作ったホーム' });
    } else {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': exportImage })]);
      exportStatus.textContent = '画像をコピーしました。共有先に貼り付けられます。';
    }
  } catch (error) {
    if (error.name !== 'AbortError') exportStatus.textContent = '画像を保存して、共有したいアプリに添付できます。';
  }
});

dialog.addEventListener('close', () => {
  if (exportUrl) URL.revokeObjectURL(exportUrl);
  exportImage = exportUrl = undefined;
  nativeShare.hidden = download.hidden = true;
  download.removeAttribute('href');
});

chooseDesign(state.theme, state.layout);
cardFontsReady.then(render);
workspace.hidden = false;
