const W = 540;
const H = 960;
export const palettes = {
  gothic:    ['#211a31', '#fbecdb', '#d0acd9', '#2e2541', '#bf9ecc'],
  street:    ['#241d21', '#fff2ea', '#ff9bae', '#34252d', '#ffadbd'],
  ruby:      ['#451629', '#ffece0', '#ffc5bc', '#531b31', '#ffb3c0'],
  scrapbook: ['#f7e8d4', '#312a26', '#69463e', '#fff5e9', '#8a4e4d'],
  bloom:     ['#f7e5ec', '#391e36', '#733752', '#fff0f4', '#9a516d'],
  graffiti:  ['#262523', '#fff5e7', '#e0fba4', '#342e28', '#c9e678'],
  concrete:  ['#dae2ef', '#14233e', '#344e75', '#eaf0f9', '#4c6386'],
  letter:    ['#f5ecdb', '#33272a', '#71384c', '#fffaed', '#9d5867']
};

function cover(ctx, image, x, y, w, h) {
  const scale = Math.max(w / image.width, h / image.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h);
}

function rectangle(ctx, x, y, w, h, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function text(ctx, value, x, y, { font, color, align = 'left', width = 460 }) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  if (ctx.measureText(value).width > width) {
    const characters = Array.from(value);
    while (characters.length && ctx.measureText(characters.join('') + '…').width > width) characters.pop();
    value = characters.join('') + '…';
  }
  ctx.fillText(value, x, y);
}

function spacedText(ctx, value, x, y, font, color) {
  ctx.save();
  ctx.letterSpacing = '3px';
  text(ctx, value, x, y, { font, color, align: 'center' });
  ctx.restore();
}

function star(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + 2, y - 2, x + size, y);
  ctx.quadraticCurveTo(x + 2, y + 2, x, y + size);
  ctx.quadraticCurveTo(x - 2, y + 2, x - size, y);
  ctx.quadraticCurveTo(x - 2, y - 2, x, y - size);
  ctx.fill();
}

function photo(ctx, image, x, y, w, h, r, fill, accent) {
  rectangle(ctx, x, y, w, h, r, fill);
  if (image) {
    ctx.save();
    ctx.clip();
    cover(ctx, image, x, y, w, h);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalAlpha = .46;
  ctx.strokeStyle = accent;
  ctx.setLineDash([2, 5]);
  ctx.stroke();
  ctx.restore();
  star(ctx, x + w / 2, y + h / 2, w > 200 ? 25 : 13, accent);
}

export function drawCard(canvas, { theme, texture, favorite, cheki, music }) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  const [bg, ink, accent, panel, line] = palettes[theme];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (texture) {
    ctx.save();
    ctx.globalAlpha = .30;
    cover(ctx, texture, 0, 0, W, H);
    ctx.restore();
  }
  const serif = '"Bodoni Moda", "Times New Roman", serif';
  const sans = 'system-ui, sans-serif';
  const rounded = ['bloom', 'ruby', 'scrapbook'].includes(theme);
  const radius = rounded ? 18 : 3;
  ctx.lineWidth = 1;
  ctx.strokeStyle = line;
  ctx.strokeRect(17.5, 17.5, 505, 925);
  star(ctx, 66, 86, 12, accent);
  star(ctx, 474, 86, 12, accent);
  spacedText(ctx, 'MY OSHI HOME', 270, 49, `600 12px ${sans}`, accent);
  text(ctx, 'matsuru', 270, 106, { font: `italic 56px ${serif}`, color: ink, align: 'center' });

  rectangle(ctx, 36, 133, 468, 389, radius, panel, line);
  photo(ctx, favorite, 47, 144, 446, 335, Math.max(1, radius - 6), bg, accent);
  spacedText(ctx, 'MY FAVORITE', 270, 507, `600 13px ${sans}`, ink);

  rectangle(ctx, 36, 546, 468, 108, radius, panel, line);
  if (music) {
    const scale = 80 / Math.max(music.cover.width, music.cover.height);
    const w = music.cover.width * scale;
    const h = music.cover.height * scale;
    ctx.drawImage(music.cover, 90 - w / 2, 600 - h / 2, w, h);
  } else {
    photo(ctx, null, 50, 560, 80, 80, 1, bg, accent);
  }
  text(ctx, 'ON REPEAT', 144, 576, { font: `600 11px ${sans}`, color: accent });
  text(ctx, music?.title || 'お気に入りの1曲', 144, 603, { font: `600 21px ${sans}`, color: ink, width: 310 });
  text(ctx, music ? [music.artist, music.service].filter(Boolean).join(' · ') : 'Spotify / Apple Music', 144, 628,
    { font: `14px ${sans}`, color: accent, width: 310 });
  if (music) text(ctx, '↗', 482, 580, { font: `19px ${sans}`, color: accent, align: 'right' });

  spacedText(ctx, 'MY CHEKI', 270, 699, `600 13px ${sans}`, ink);
  cheki.forEach((image, index) => {
    ctx.save();
    ctx.translate(120 + index * 150, 795);
    ctx.rotate((index - 1) * (rounded || theme === 'letter' ? .07 : .028));
    rectangle(ctx, -64, -77, 128, 163, 2, '#fff8ef');
    photo(ctx, image, -55, -68, 110, 120, 1, '#eee4d9', '#82546a');
    spacedText(ctx, '0' + (index + 1), 0, 73, `600 11px ${sans}`, '#674459');
    ctx.restore();
  });
  star(ctx, 270, 918, 6, accent);
}
