// 実際のホームを出して、その枠の中で写真の位置を決める。指でなぞって移動、2本指で拡大。
// 操作はアプリの HomeAdjuster / PhotoEditor に合わせる。
import { CENTER, drawCard, offset } from './experience-card.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// 触れている点（枠の端から at）にある写真の場所を保ったまま拡大し、delta だけ動かす
function shift(point, cover, frame, at, delta, z, next) {
  const image = cover * z;
  const bigger = cover * next;
  if (bigger - frame < 1) return point; // 動かせない向きは、前の指定を残す
  const under = (at - offset(point, image, frame)) / image;
  const start = clamp(at + delta - under * bigger, frame - bigger, 0);
  return (frame / 2 - start) / bigger;
}

export function createAdjuster({ card, save }) {
  const dialog = document.querySelector('#experience-adjust');
  const stage = dialog.querySelector('.adjust-stage');
  const canvas = dialog.querySelector('canvas');
  const pointers = new Map();
  const changed = new Map(); // 画像 → { x, y, z }。「完了」までは本体に反映しない
  let base;
  let slots = [];
  let active; // 動かしている写真（画像）
  let target; // 触れた枠
  let last;
  let start;
  let moved = false;
  let outside = false;
  let tapped = { image: null, at: 0 };
  let frame = 0;

  const focusOf = image => changed.get(image) ?? base.focus.get(image) ?? CENTER;

  function draw() {
    cancelAnimationFrame(frame);
    frame = 0;
    const focus = new Map([...base.focus.keys()].map(image => [image, focusOf(image)]));
    slots = drawCard(canvas, { ...base, focus }).slots;

    // 枠の線。選んでいる写真は実線、ほかは点線
    const ctx = canvas.getContext('2d');
    const unit = canvas.width / (canvas.getBoundingClientRect().width || canvas.width);
    for (const slot of slots) {
      ctx.save();
      ctx.setTransform(slot.matrix);
      const px = unit / Math.hypot(slot.matrix.a, slot.matrix.b); // 画面の1px
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, Math.min(10 * px, slot.w / 2, slot.h / 2));
      ctx.lineWidth = 2 * px;
      ctx.strokeStyle = slot.image === active ? '#fff' : 'rgba(255,255,255,.65)';
      if (slot.image !== active) ctx.setLineDash([6 * px, 4 * px]);
      ctx.shadowColor = 'rgba(0,0,0,.55)';
      ctx.shadowBlur = 6 * unit;
      ctx.stroke();
      ctx.restore();
    }
  }

  const redraw = () => { frame ||= requestAnimationFrame(draw); };

  // 画面上の位置を、枠の座標に直す（傾いた枠でも、指の向きに写真が動く）
  function local(slot, x, y) {
    const rect = canvas.getBoundingClientRect();
    return slot.matrix.inverse().transformPoint({
      x: (x - rect.left) * canvas.width / rect.width,
      y: (y - rect.top) * canvas.height / rect.height
    });
  }

  function contains(slot, x, y) {
    const at = local(slot, x, y);
    return at.x >= slot.x && at.x <= slot.x + slot.w && at.y >= slot.y && at.y <= slot.y + slot.h;
  }

  // 重なっているときは小さいほう（同じ大きさなら上にあるほう）。どれにも触れていなければ主役の写真
  function hit(x, y) {
    const touched = slots.filter(slot => contains(slot, x, y)).reverse().sort((a, b) => a.w * a.h - b.w * b.h);
    return { slot: touched[0] ?? slots.find(slot => slot.main), outside: !touched.length };
  }

  // (from) は指やカーソルがあった位置、(to) は今の位置
  function apply(slot, from, to, ratio) {
    const prev = focusOf(slot.image);
    const z = clamp(prev.z * ratio, 1, 4);
    const cover = Math.max(slot.w / slot.image.width, slot.h / slot.image.height);
    const a = local(slot, from.x, from.y);
    const b = local(slot, to.x, to.y);
    changed.set(slot.image, {
      x: shift(prev.x, slot.image.width * cover, slot.w, a.x - slot.x, b.x - a.x, prev.z, z),
      y: shift(prev.y, slot.image.height * cover, slot.h, a.y - slot.y, b.y - a.y, prev.z, z),
      z
    });
    redraw();
  }

  // 指の中心と開き具合
  function grip() {
    const [a, b = a] = pointers.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) };
  }

  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size === 2) return;
    event.preventDefault();
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    last = grip();
    if (pointers.size > 1) {
      moved = true;
      return;
    }
    const found = hit(event.clientX, event.clientY);
    target = found.slot;
    outside = found.outside;
    start = last;
    moved = false;
    active = target?.image;
    redraw();
  });

  stage.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const from = last;
    last = grip();
    if (Math.hypot(last.x - start.x, last.y - start.y) > 4) moved = true;
    if (!target || !moved) return;
    apply(target, from, last, pointers.size > 1 && from.spread > 0 ? last.spread / from.spread : 1);
  });

  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    // 指の本数が変わると中心が飛ぶので、残った指の位置から数え直す
    if (pointers.size) {
      last = start = grip();
      return;
    }
    if (moved || event.type !== 'pointerup') return;
    // 枠の外に触れると戻る。動かした後は、誤って消えないように 完了 か やめる で閉じる
    if (outside) {
      if (!changed.size) dialog.close();
      return;
    }
    if (!target) return;
    // 2回続けて触れると元に戻す
    if (tapped.image === target.image && event.timeStamp - tapped.at < 320) {
      changed.set(target.image, CENTER);
      redraw();
    }
    tapped = { image: target.image, at: event.timeStamp };
  }

  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);

  // パソコンでは、ホイール（トラックパッドのつまむ操作）で拡大する
  stage.addEventListener('wheel', event => {
    event.preventDefault();
    const { slot } = hit(event.clientX, event.clientY);
    if (!slot) return;
    active = slot.image;
    const at = { x: event.clientX, y: event.clientY };
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    apply(slot, at, at, Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0015)));
  }, { passive: false });

  dialog.querySelector('[data-adjust="cancel"]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-adjust="done"]').addEventListener('click', () => {
    save(changed);
    dialog.close();
  });
  window.addEventListener('resize', () => { if (dialog.open) redraw(); });

  return {
    open() {
      // 後片付けは開くときにする（close イベントは遅れて届き、開き直した後に動くことがある）
      pointers.clear();
      changed.clear();
      active = target = undefined;
      base = card();
      tapped = { image: null, at: 0 };
      dialog.showModal();
      draw();
    }
  };
}
