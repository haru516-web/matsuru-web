const WIDTH = 375;
const HEIGHT = 667;
const STAGE_TOP = 118;
const STAGE_BOTTOM = 649;
const SX = WIDTH / 909;
const serif = '"Cormorant Garamond", Georgia, serif';
const mincho = '"Shippori Mincho", "Yu Mincho", serif';
const barlow = '"Barlow Condensed", system-ui, sans-serif';
const fonts = {
  serif: `600 {size}px ${serif}`, italic: `italic 600 {size}px ${serif}`,
  bold: `800 {size}px ${barlow}`, heavy: `italic 800 {size}px ${barlow}`,
  mincho: `600 {size}px ${mincho}`
};

export const cardFontsReady = Promise.all(Object.values(fonts).map(font =>
  document.fonts.load(font.replace('{size}', '20'), '推し 写真 ホーム Aa 0123')
)).catch(() => {});

function rounded(ctx, x, y, w, h, r, fill, border, borderWidth = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = borderWidth;
    ctx.stroke();
  }
}

function fit(ctx, image, x, y, w, h, cover) {
  const ratio = (cover ? Math.max : Math.min)(w / image.width, h / image.height);
  const iw = image.width * ratio;
  const ih = image.height * ratio;
  ctx.drawImage(image, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}

// 写真の位置と拡大。x・y は写真の中の点（0〜1）で、その点が枠の中央に来る（アプリの photoFocus と同じ）
export const CENTER = { x: 0.5, y: 0.5, z: 1 };

// 枠の端が空かないようにした、写真の左端（上端）の位置
export const offset = (point, image, frame) => Math.min(0, Math.max(frame - image, frame / 2 - point * image));

function focused(ctx, image, x, y, w, h, focus) {
  const ratio = Math.max(w / image.width, h / image.height) * focus.z;
  const iw = image.width * ratio;
  const ih = image.height * ratio;
  ctx.drawImage(image, x + offset(focus.x, iw, w), y + offset(focus.y, ih, h), iw, ih);
}

function setFont(ctx, size, font, text) {
  const latin = /^[\x20-\x7e•–—·♪★]*$/.test(text);
  const condensed = font === 'heavy' || font === 'bold';
  ctx.font = latin ? fonts[font].replace('{size}', size) : condensed ? `800 ${size}px system-ui` : fonts.mincho.replace('{size}', size);
}

function label(ctx, value, x, y, w, { size, color, font = 'serif', align = 'left', spacing = 0 }) {
  if (!value || w <= 0 || size <= 0) return;
  value = String(value);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = spacing + 'px';
  setFont(ctx, size, font, value);
  const measured = ctx.measureText(value).width;
  if (measured > w) setFont(ctx, Math.max(6, (size * (w - spacing * value.length)) / Math.max(1, measured - spacing * value.length)), font, value);
  ctx.fillStyle = color;
  ctx.fillText(value, x + (align === 'center' ? w / 2 : align === 'right' ? w : 0), y, w);
}

function symbol(ctx, kind, x, y, size, color) {
  const paths = {
    heart: 'M12 20s-9-5-9-11a4.6 4.6 0 0 1 9-1 4.6 4.6 0 0 1 9 1c0 6-9 11-9 11Z',
    camera: 'M3 7h4l2-3h6l2 3h4v13H3Z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'
  };
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke(new Path2D(paths[kind]));
  ctx.restore();
}

function photo(ctx, image, x, y, w, h, radius, color, shape, icon = 'heart', empty = '', focus = CENTER) {
  ctx.save();
  if (shape) ctx.clip(shape);
  else {
    rounded(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  if (image) focused(ctx, image, x, y, w, h, focus);
  else {
    ctx.fillStyle = 'rgba(128,122,140,0.22)';
    ctx.fillRect(x, y, w, h);
    symbol(ctx, icon, x + w / 2, y + h / 2 - (empty ? 9 : 0), Math.min(22, w * 0.38), color);
    if (empty) label(ctx, empty, x, y + h / 2 + 11, w, { size: 11, color, align: 'center' });
  }
  ctx.restore();
}

function rotated(ctx, x, y, w, h, degrees = 0, flipX = false, flipY = false) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.translate(cx, cy);
  ctx.rotate(degrees * Math.PI / 180);
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.translate(-cx, -cy);
}

function art(ctx, image, x, y, w, h, node = {}) {
  if (!image) return;
  ctx.save();
  rotated(ctx, x, y, w, h, node.rotate, node.flipX, node.flipY);
  ctx.globalAlpha = node.opacity ?? 1;
  if (node.radius || node.cover) {
    rounded(ctx, x, y, w, h, node.radius ?? 0);
    ctx.clip();
  }
  if (node.cover) fit(ctx, image, x, y, w, h, true);
  else ctx.drawImage(image, x, y, w, h);
  ctx.restore();
}

function printLayouts(node, images) {
  const { x, y, w, h, frame, one } = node;
  if (images.length < 2) return [{ ...one, frame, image: images[0] }];
  const small = frame.replace('-tall', '');
  const ratio = 0.77;
  const n = images.length;
  if (h > w * 1.3) {
    const cw = Math.min(w * 0.72, h / (1 + 0.62 * (n - 1)) * ratio);
    const ch = cw / ratio;
    const step = Math.min((h - ch) / (n - 1), ch + 16);
    const top = y + (h - ch - step * (n - 1)) / 2;
    return images.map((image, i) => ({ image, frame: small, x: i % 2 ? x + w - cw : x, y: top + step * i, w: cw, h: ch, rotate: i % 2 ? 4 : -4 })).reverse();
  }
  const row = w > h * 1.5;
  const cw = row ? Math.min((w - 18 * (n - 1)) / n, h * ratio) : Math.min(w * 0.66, h * 0.92 * ratio);
  const ch = cw / ratio;
  const step = row ? cw + 18 : (w - cw) / (n - 1);
  const left = x + (w - cw - step * (n - 1)) / 2;
  return images.map((image, i) => ({
    image, frame: small, x: left + step * i, y: y + (h - ch) / 2, w: cw, h: ch,
    rotate: (i - (n - 1) / 2) * (row ? 3 : 7)
  })).reverse();
}

function drawHeader(ctx, chrome, mark, favorite, name) {
  if (mark) {
    ctx.save();
    const shapedMark = document.createElement('canvas');
    shapedMark.width = mark.width;
    shapedMark.height = mark.height;
    const tint = shapedMark.getContext('2d');
    tint.drawImage(mark, 0, 0);
    tint.globalCompositeOperation = 'source-in';
    tint.fillStyle = chrome.header;
    tint.fillRect(0, 0, mark.width, mark.height);
    fit(ctx, shapedMark, 22, 26, 48, 24, false);
    ctx.restore();
  }
  label(ctx, `${new Date().getFullYear()}年`, 222, 38, 135, { size: 17, color: chrome.header, align: 'right' });
  ctx.save();
  setFont(ctx, 14, 'mincho', name);
  const width = Math.min(270, Math.max(97, 64 + ctx.measureText(name).width));
  const pill = ctx.createLinearGradient(18, 0, 18 + width, 0);
  pill.addColorStop(0, chrome.pill[0]);
  pill.addColorStop(1, chrome.pill[1]);
  rounded(ctx, 18, 64, width, 46, 23, pill);
  photo(ctx, favorite, 23, 69, 36, 36, 18, chrome.pillInk);
  label(ctx, name, 69, 87, width - 60, { size: 14, color: chrome.pillInk });
  ctx.restore();
}

// focus は写真ごとの位置の指定（画像 → { x, y, z }）。
// slots には位置を調整できる枠を、描いた順に返す。matrix は枠の座標を canvas の画素に移す。
export function drawCard(canvas, { design, assets, favorite, cheki, music, name, focus }) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  ctx.fillStyle = design.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  fit(ctx, assets[design.background], 0, 0, WIDTH, HEIGHT, true);
  for (const item of design.decos) {
    const w = item.w * WIDTH;
    const h = w * design.imageInfo[item.img].ratio;
    const x = item.left !== undefined ? item.left * WIDTH : (1 - (item.right ?? 0)) * WIDTH - w;
    const y = item.top !== undefined ? item.top * HEIGHT : (1 - (item.bottom ?? 0)) * HEIGHT - h;
    art(ctx, assets[item.img], x, y, w, h, item);
  }
  drawHeader(ctx, design.chrome, assets.mark, favorite, name);
  const scene = music ? design.scenes.music : design.scenes.empty;
  const sy = (STAGE_BOTTOM - STAGE_TOP) / (scene.bottom - scene.top);
  const s = Math.min(SX, sy);
  const cy = y => STAGE_TOP + (y - scene.top) * sy;
  const values = { name, chekiCount: cheki.length + '枚', artist: music?.artist ?? '', service: music?.service ?? '', songTitle: music?.title ?? '' };
  const resolveText = value => String(value ?? '').replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
  let link;
  const slots = [];

  // 写真を置いて、その枠を覚える。main は主役（お気に入り）の枠
  function slot(image, x, y, w, h, radius, color, shape, icon, empty, main) {
    if (image) slots.push({ image, x, y, w, h, main, matrix: ctx.getTransform() });
    photo(ctx, image, x, y, w, h, radius, color, shape, icon, empty, focus?.get(image));
  }

  function chekiFrame(p) {
    const x = p.x * SX, y = cy(p.y), w = p.w * SX, h = p.h * sy;
    const win = design.imageInfo[p.frame].window;
    ctx.save();
    rotated(ctx, x, y, w, h, p.rotate);
    const fx = x + w * win.x, fy = y + h * win.y, fw = w * win.w, fh = h * win.h;
    rounded(ctx, fx - .7, fy - .7, fw + 1.4, fh + 1.4, 0, '#D8D5D2');
    slot(p.image, fx, fy, fw, fh, 0, '#77727A', null, 'camera', '', false);
    ctx.drawImage(assets[p.frame], x, y, w, h);
    ctx.restore();
  }

  function draw(p) {
    const x = p.x * SX;
    const y = cy(p.y);
    const w = p.w * SX;
    const h = p.h * sy;
    ctx.save();
    switch (p.type) {
      case 'Box':
        rotated(ctx, x, y, w, h, p.rotate);
        if (p.shadow) { ctx.shadowColor = '#0005'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3; }
        rounded(ctx, x, y, w, h, (p.radius ?? 0) * s, p.fill);
        ctx.shadowColor = 'transparent';
        if (p.texture) art(ctx, assets[p.texture], x, y, w, h, { cover: true, radius: (p.radius ?? 0) * s });
        if (p.border) rounded(ctx, x, y, w, h, (p.radius ?? 0) * s, null, p.border, p.borderWidth ?? 1.2);
        break;
      case 'Img':
        art(ctx, assets[p.img], x, y, w, p.h === undefined ? w * design.imageInfo[p.img].ratio : h,
          { ...p, radius: (p.radius ?? 0) * s });
        break;
      case 'Corners': {
        const size = p.size * s, inset = p.inset ?? 4;
        const ih = size * design.imageInfo[p.img].ratio;
        for (const right of [false, true]) for (const bottom of [false, true]) {
          art(ctx, assets[p.img], right ? x + w - size - inset * SX : x + inset * SX,
            bottom ? y + h - ih - inset * sy : y + inset * sy, size, ih, { flipX: right, flipY: bottom });
        }
        break;
      }
      case 'Photo': {
        rotated(ctx, x, y, w, h, p.rotate);
        let shape;
        if (p.path) {
          shape = new Path2D();
          shape.addPath(new Path2D(p.path), new DOMMatrix([SX, 0, 0, sy, x, y]));
        }
        slot(favorite, x, y, w, h, (p.radius ?? 0) * s, p.tone ?? '#8A8590', shape, 'heart', p.empty, true);
        break;
      }
      case 'Cheki':
        chekiFrame({ ...p, image: cheki[0] });
        break;
      case 'Prints':
        printLayouts(p, cheki).forEach(chekiFrame);
        break;
      case 'Cover': {
        const side = p.size * s;
        const left = x + (p.size * SX - side) / 2;
        const top = y + (p.size * sy - side) / 2;
        fit(ctx, music.cover, left, top, side, side, false);
        link ??= { x: left, y: top, w: side, h: side };
        break;
      }
      case 'Play': {
        const side = p.size * s;
        rounded(ctx, x, y, side, side, side / 2, p.fill, p.fill ? null : p.color);
        ctx.beginPath();
        ctx.moveTo(x + side * .39, y + side * .28);
        ctx.lineTo(x + side * .74, y + side * .50);
        ctx.lineTo(x + side * .39, y + side * .72);
        ctx.fillStyle = p.color;
        ctx.fill();
        link = { x, y, w: side, h: side };
        break;
      }
      case 'Txt':
        rotated(ctx, x, y, w, 0, p.rotate);
        if (p.style?.textShadowColor) {
          ctx.shadowColor = p.style.textShadowColor;
          ctx.shadowBlur = p.style.textShadowRadius ?? 0;
        }
        label(ctx, resolveText(p.children?.join('')), x, y, w,
          { ...p, size: p.size * s, spacing: (p.spacing ?? 0) * s });
        break;
      case 'Heading': {
        const size = p.size ?? 24, spacing = p.spacing ?? 4;
        const tw = p.title.length * (size * .68 + spacing) + 8;
        const asideW = p.aside ? 88 : 0;
        label(ctx, p.title, x, y, tw * SX, { ...p, size: size * s, spacing: spacing * s });
        ctx.fillStyle = p.line ?? p.color;
        ctx.fillRect(x + (tw + 6) * SX, y, Math.max(0, w - (tw + 6 + (asideW ? asideW + 8 : 0)) * SX), 1);
        if (p.aside) label(ctx, resolveText(p.aside), x + w - asideW * SX, y, asideW * SX,
          { size: 26 * s, color: p.asideColor ?? p.color, align: 'right' });
        break;
      }
      case 'Figure': {
        const width = p.maxW * SX;
        const unitSize = p.unitSize * s;
        const size = p.size * s;
        ctx.letterSpacing = '0px';
        setFont(ctx, unitSize, p.unitFont ?? 'mincho', p.unit);
        const unitW = ctx.measureText(p.unit).width + 8 * s;
        setFont(ctx, size, p.font ?? 'serif', p.value);
        const numW = Math.min(width - unitW, ctx.measureText(p.value).width + 2);
        const left = p.center !== undefined ? p.center * SX - (numW + unitW) / 2 : p.right * SX - numW - unitW;
        label(ctx, p.value, left, y, numW, { ...p, size, align: 'right' });
        label(ctx, p.unit, left + numW + 8 * s, y + (size - unitSize) * .28, unitW,
          { size: unitSize, font: p.unitFont ?? 'mincho', color: p.unitColor ?? p.color });
        break;
      }
      case 'Line':
        rotated(ctx, x, y, w, h || 0, p.rotate);
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, Math.max(1, w), Math.max(1, h || 0));
        break;
      case 'Tag':
        ctx.fillStyle = p.fill;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w - h * .45, y + h);
        ctx.lineTo(x, y + h);
        ctx.fill();
        label(ctx, p.title, x + 16 * SX, y + h / 2, w - 30 * SX, { ...p, size: p.size * s, font: 'heavy' });
        break;
      case 'Stripes': {
        const height = (p.h ?? 26) * sy, step = (p.h ?? 26) * .55 * SX;
        ctx.fillStyle = p.color;
        for (let i = 0; i < (p.count ?? 3); i++) {
          const left = x + i * step;
          ctx.beginPath();
          ctx.moveTo(left, y + height);
          ctx.lineTo(left + height * .6, y);
          ctx.lineTo(left + height * .6 + step * .5, y);
          ctx.lineTo(left + step * .5, y + height);
          ctx.fill();
        }
        break;
      }
      case 'Wave':
        ctx.fillStyle = p.color;
        for (let i = 0; i < 30; i++) {
          const a = h * (.15 + .85 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .23 + .7)));
          ctx.fillRect(x + (i + .5) * w / 30, y + (h - a) / 2, 1.4, a);
        }
        break;
      case 'Barcode':
        ctx.fillStyle = p.color;
        [0, 3, 5, 9, 11, 14, 18, 20, 24, 27, 29, 33, 36, 40, 42, 46, 49, 51, 55, 58, 62, 64, 66, 69, 73, 77, 80, 84, 86, 90, 93, 97].forEach((at, i) =>
          ctx.fillRect(x + at * w / 100, y, (i % 3 === 0 ? 2 : 1) * w / 100, h)
        );
        break;
    }
    ctx.restore();
    p.children?.filter(child => typeof child === 'object').forEach(draw);
  }

  draw(scene);
  return {
    link: link && { left: link.x / WIDTH, top: link.y / HEIGHT, width: link.w / WIDTH, height: link.h / HEIGHT },
    slots
  };
}
