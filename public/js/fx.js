// 光と粒子の演出。粒子は画面全体のキャンバスに描く（装飾のみ）。
(function () {
  var doc = document, root = doc.documentElement;
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)].join(','); }

  // ---- 見出しを1文字ずつ ----
  var h1 = doc.querySelector('.hero-title');
  if (h1) {
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ''));
    var k = 0;
    h1.querySelectorAll('.ln > span').forEach(function (sp, li) {
      var chars = Array.from(sp.textContent); sp.textContent = ''; sp.setAttribute('aria-hidden', 'true');
      chars.forEach(function (c, i) {
        var e = doc.createElement('i'); e.className = 'ch'; e.textContent = c;
        e.style.setProperty('--d', (k++ * 0.09 + li * 0.1).toFixed(2) + 's');
        e.style.setProperty('--k', (chars.length > 1 ? i / (chars.length - 1) : 0).toFixed(2));
        sp.appendChild(e);
      });
    });
  }

  // ---- スクロールで1文字ずつ灯る文章 ----
  var st = doc.querySelector('[data-scrub]');
  if (st) {
    var txt = st.textContent; st.setAttribute('aria-label', txt); st.textContent = '';
    var cs = Array.from(txt).map(function (c) { var e = doc.createElement('span'); e.className = 'sx'; e.textContent = c; e.setAttribute('aria-hidden', 'true'); st.appendChild(e); return e; });
    var lit = -1;
    window.__scrub = function () {
      var r = st.getBoundingClientRect(), p = (innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.35);
      p = Math.max(0, Math.min(1, p)); var k = Math.round(p * cs.length);
      if (k === lit) return; for (var i = 0; i < cs.length; i++) { cs[i].classList.toggle('lit', i < k); cs[i].classList.toggle('head', i === k - 1); } lit = k;
    };
    addEventListener('scroll', window.__scrub, { passive: true }); window.__scrub();
  }

  // ---- 発光するカーソル（マウスのみ） ----
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var ring = doc.createElement('div'), dot = doc.createElement('div'); ring.className = 'cur-ring'; dot.className = 'cur-dot';
    ring.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true'); doc.body.appendChild(ring); doc.body.appendChild(dot);
    var rx = -100, ry = -100, tx = -100, ty = -100;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px)'; root.classList.add('cur-on'); }, { passive: true });
    doc.addEventListener('pointerover', function (e) { var h = e.target.closest && e.target.closest('a,button,summary,.phone,[data-glare]'); ring.classList.toggle('big', !!h); });
    (function loop() { rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16; ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(loop); })();
  }

  // ---- 粒子 ----
  var cv = doc.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  var dark = matchMedia('(prefers-color-scheme: dark)');
  var P = [], S = [], mouse = { x: -999, y: -999 }, lastY = scrollY, vis = true;
  var warm = ['255,170,140', '190,160,255', '150,200,255', '255,215,150', '255,150,200'];
  function resize() {
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 600 ? 38 : 96; while (P.length < n) P.push(mk(true)); P.length = n;
  }
  function mk(any) {
    var z = 0.25 + Math.random() * 0.75;
    return { x: Math.random() * W, y: any ? Math.random() * H : H + 20, z: z, r: (0.8 + Math.random() * 2.6) * z, vx: (Math.random() - 0.5) * 0.18, vy: -(0.08 + Math.random() * 0.4) * z, t: Math.random() * 6.28, c: warm[(Math.random() * warm.length) | 0], star: Math.random() < 0.22 };
  }
  function burst(x, y, rgb, n) {
    for (var i = 0; i < (n || 26); i++) {
      var a = Math.random() * 6.283, s = 1 + Math.random() * 4.5;
      S.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.6, life: 1, dec: 0.012 + Math.random() * 0.016, r: 1 + Math.random() * 2.6, c: rgb || '255,190,150', g: 0.05 });
    }
  }
  window.matsuruBurst = function (x, y, color, n) { burst(x, y, color ? hex(color) : null, n); };
  function sparkle(x, y, r, a, rgb) {
    ctx.strokeStyle = 'rgba(' + rgb + ',' + a + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - r * 3.2, y); ctx.lineTo(x + r * 3.2, y); ctx.moveTo(x, y - r * 3.2); ctx.lineTo(x, y + r * 3.2); ctx.stroke();
  }
  function glow(x, y, r, a, rgb) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.25, 'rgba(' + rgb + ',' + a * 0.45 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 6.283); ctx.fill();
  }
  var time = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!vis || doc.hidden) return;
    time += 0.016;
    var dy = scrollY - lastY; lastY = scrollY;
    var isDark = dark.matches, boost = isDark ? 1 : 0.85;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.t += 0.02; p.x += p.vx + Math.sin(p.t * 0.7) * 0.12; p.y += p.vy - dy * p.z * 0.55;
      var mx = p.x - mouse.x, my = p.y - mouse.y, d = Math.hypot(mx, my);
      if (d < 150) { var f = (1 - d / 150) * 1.6 * p.z; p.x += (mx / d) * f; p.y += (my / d) * f; }
      if (p.y < -30) { P[i] = p = mk(false); } else if (p.y > H + 40) { p.y = -20; } if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      var tw = 0.55 + 0.45 * Math.sin(p.t * 2.1), a = (isDark ? 0.8 : 0.7) * tw * p.z * boost;
      glow(p.x, p.y, p.r, a, p.c);
      if (p.star) sparkle(p.x, p.y, p.r * (0.8 + tw), a * 0.9, isDark ? '255,245,235' : p.c);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (var j = S.length - 1; j >= 0; j--) {
      var s = S[j]; s.x += s.vx; s.y += s.vy; s.vy += s.g; s.vx *= 0.985; s.life -= s.dec;
      if (s.life <= 0) { S.splice(j, 1); continue; }
      glow(s.x, s.y, s.r * s.life, s.life * (isDark ? 0.9 : 0.75), s.c);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', function (e) {
    var vx = e.clientX - mouse.x, vy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY;
    if (e.pointerType === 'mouse' && Math.hypot(vx, vy) > 3 && S.length < 260) {
      S.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.2 - vx * 0.04, vy: (Math.random() - 0.5) * 1.2 - vy * 0.04, life: 1, dec: 0.03, r: 1.2 + Math.random() * 1.8, c: warm[(Math.random() * warm.length) | 0], g: 0.02 });
    }
  }, { passive: true });
  window.matsuruHaptic = function (p) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('.altar')) return;
    burst(e.clientX, e.clientY, null, e.pointerType === 'touch' ? 30 : 22); window.matsuruHaptic(6);
  });
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch' || S.length > 240) return;
    S.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6 - 0.4, life: 1, dec: 0.026, r: 1.4 + Math.random() * 2, c: warm[(Math.random() * warm.length) | 0], g: 0.02 });
  }, { passive: true });
  addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
  frame();

  // ---- スクロールに連動する演出 ----
  var hero = doc.querySelector('.hero'), tick = false, lastS = scrollY, skew = 0;
  function onS() {
    var y = scrollY, p = Math.min(1, Math.max(0, y / (innerHeight * 0.9)));
    root.style.setProperty('--hp', p.toFixed(3));
    skew += ((y - lastS) * 0.12 - skew) * 0.25; lastS = y;
    root.style.setProperty('--skew', Math.max(-9, Math.min(9, skew)).toFixed(2) + 'deg');
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onS); } }, { passive: true });
  setInterval(function () { skew *= 0.8; root.style.setProperty('--skew', skew.toFixed(2) + 'deg'); }, 60);
  onS();

  // ---- 磁石のように寄ってくるボタン ----
  doc.querySelectorAll('.cta').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px'); b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
  // 締めのマークで光の粒を噴き上げる
  var cl = doc.querySelector('.closing');
  if ('IntersectionObserver' in window && cl) new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return; var m = cl.querySelector('.mark-large').getBoundingClientRect(); burst(m.left + m.width / 2, m.top + m.height / 2, '255,190,150', 50);
  }, { threshold: 0.6 }).observe(cl);
})();

// ---- 傾き（スマホ）：端末を傾けると、光と端末が追従する ----
(function () {
  var doc = document, hv = doc.querySelector('[data-tilt-root]'); if (!hv || !('DeviceOrientationEvent' in window)) return;
  var on = false;
  function handle(e) {
    if (e.gamma == null) return; on = true;
    var tx = Math.max(-1, Math.min(1, e.gamma / 28)), ty = Math.max(-1, Math.min(1, ((e.beta || 60) - 60) / 28));
    hv.style.setProperty('--tx', tx.toFixed(3)); hv.style.setProperty('--ty', ty.toFixed(3));
    if (window.__glAim) window.__glAim(innerWidth * (0.5 + tx * 0.5), innerHeight * (0.5 + ty * 0.5));
  }
  function listen() { addEventListener('deviceorientation', handle, true); }
  var needs = typeof DeviceOrientationEvent.requestPermission === 'function';
  if (!needs) { if (matchMedia('(hover: none)').matches) listen(); return; }
  if (!matchMedia('(hover: none)').matches) return;
  var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'tilt-btn glass'; btn.textContent = '傾けて遊ぶ';
  var host = doc.querySelector('.hero-chips'); if (!host) return; host.parentNode.insertBefore(btn, host.nextSibling);
  btn.addEventListener('click', function () {
    DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') { listen(); btn.remove(); } else btn.textContent = '傾きは使えません'; }).catch(function () { btn.remove(); });
  });
})();

// ---- 火花を灯す：長押しで溜めて、離すと弾ける ----
(function () {
  var doc = document, al = doc.querySelector('.altar'); if (!al) return;
  var hint = doc.querySelector('[data-altar-hint]'), ring = al.querySelector('.altar-ring');
  var start = 0, raf = 0, charge = 0, held = false, last = 0;
  function center() { var r = al.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function loop(now) {
    if (!held) return; raf = requestAnimationFrame(loop);
    charge = Math.min(1, (now - start) / 1500);
    al.style.setProperty('--c', charge.toFixed(3));
    if (now - last > 90 - charge * 50) { last = now; var c = center(); var a = Math.random() * 6.283, d = 90 + Math.random() * 60; window.matsuruBurst && window.matsuruBurst(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, '#ffb199', 2); window.matsuruHaptic && window.matsuruHaptic(4 + charge * 10); }
    if (hint) hint.textContent = charge < 1 ? 'もう少し…' : '離して、灯す。';
    if (charge >= 1) al.classList.add('full');
  }
  function down(e) { e.preventDefault(); held = true; start = performance.now(); last = 0; al.classList.add('held'); al.setPointerCapture && al.setPointerCapture(e.pointerId); raf = requestAnimationFrame(loop); }
  function up() {
    if (!held) return; held = false; cancelAnimationFrame(raf);
    var c = center(), n = Math.round(30 + charge * 150);
    window.matsuruBurst && (window.matsuruBurst(c[0], c[1], '#ffb199', n), window.matsuruBurst(c[0], c[1], '#b79cf0', Math.round(n * 0.6)), window.matsuruBurst(c[0], c[1], '#9fcbff', Math.round(n * 0.5)));
    window.matsuruHaptic && window.matsuruHaptic(charge >= 1 ? [30, 40, 60, 40, 90] : 14);
    al.classList.remove('held', 'full'); al.classList.add('boom'); setTimeout(function () { al.classList.remove('boom'); }, 700);
    if (hint) hint.textContent = charge >= 1 ? '灯りました。もう一度、どうぞ。' : '長押しで、火花を灯す。';
    charge = 0; al.style.setProperty('--c', 0);
  }
  al.addEventListener('pointerdown', down); al.addEventListener('pointerup', up); al.addEventListener('pointercancel', up); al.addEventListener('contextmenu', function (e) { e.preventDefault(); });
})();
