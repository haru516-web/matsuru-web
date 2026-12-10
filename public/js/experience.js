import { drawCard } from './experience-card.js';
import { fetchMusic } from './experience-music.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const canvas = $('#experience-card');
const workspace = $('.experience-workspace');
const panels = $$('[data-panel]');
const steps = $$('[data-step]');
const themeButtons = $$('[data-theme]');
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

const photos = new Map();
const state = { theme: themeButtons[0].dataset.theme, texture: null, music: null };
let currentStep = 0;
let textureReady;
let loadingPhotos = false;
let loadingMusic = false;
let exportImage;
let exportUrl;
let exportAttempt = 0;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function render() {
  drawCard(canvas, {
    ...state,
    favorite: photos.get('favorite')?.image,
    cheki: ['0', '1', '2'].map(key => photos.get(key)?.image)
  });
}

function chooseTheme(key) {
  state.theme = key;
  state.texture = null;
  for (const button of themeButtons) button.setAttribute('aria-pressed', button.dataset.theme === key);
  render();
  const texture = new URL(`../img/experience/${key}.webp`, import.meta.url);
  textureReady = loadImage(texture).then(image => {
    if (state.theme !== key) return;
    state.texture = image;
    render();
  }).catch(() => {});
}

function updateControls() {
  back.hidden = currentStep === 0;
  next.hidden = currentStep === 4;
  next.textContent = currentStep === 3 ? '完成を見る' : '次へ';
  share.hidden = currentStep !== 4;
  share.disabled = loadingMusic || loadingPhotos;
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

for (const button of themeButtons) button.addEventListener('click', () => chooseTheme(button.dataset.theme));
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
  musicLink.hidden = !music;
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
    await textureReady;
    if (!dialog.open || attempt !== exportAttempt) return;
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

chooseTheme(state.theme);
document.fonts?.ready.then(render);
workspace.hidden = false;
