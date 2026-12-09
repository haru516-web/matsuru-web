(function () {
  var cfg = window.MATSURU_CONFIG || {};
  var doc = document;

  // ダウンロードボタン：appStoreUrl があればリンクに、なければ「近日公開」のまま
  if (cfg.appStoreUrl) {
    doc.querySelectorAll('[data-cta]').forEach(function (a) {
      a.href = cfg.appStoreUrl; a.removeAttribute('aria-disabled'); a.removeAttribute('role');
      a.classList.add('is-live'); a.setAttribute('rel', 'noopener');
      var l = a.querySelector('[data-cta-label]'); if (l) l.textContent = 'App Store でダウンロード';
    });
    doc.querySelectorAll('[data-cta-note]').forEach(function (n) { n.hidden = true; });
  } else {
    doc.querySelectorAll('[data-cta]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
  }

  // デザイン一覧：主役型／整列型の切り替え
  var buttons = doc.querySelectorAll('.toggle [data-mode]');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var mode = b.getAttribute('data-mode');
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      doc.querySelectorAll('img[data-design]').forEach(function (img) {
        img.src = 'img/previews/' + img.getAttribute('data-design') + '-' + mode + '.webp';
      });
    });
  });

  // ふわっと現れる
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !false) {
    doc.documentElement.classList.add('reveal-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // ----- 動き -----
  var calm = false;
  var bar = doc.querySelector('.progress i');
  function onScroll() {
    var h = doc.documentElement.scrollHeight - innerHeight, y = scrollY;
    if (bar) bar.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
    if (!calm) doc.documentElement.style.setProperty('--sy', y);
    centerCards();
  }
  var rail = doc.querySelector('.design-rail');
  function centerCards() {
    if (!rail || calm) return;
    var r = rail.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var mid = innerWidth / 2;
    rail.querySelectorAll('.design-card').forEach(function (c) {
      var b = c.getBoundingClientRect(), d = Math.min(1, Math.abs(b.left + b.width / 2 - mid) / (innerWidth * 0.6));
      c.style.setProperty('--sc', (1 - d * 0.08).toFixed(3)); c.style.setProperty('--op', (1 - d * 0.35).toFixed(3));
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  if (rail) {
    rail.addEventListener('scroll', centerCards, { passive: true });
    // ドラッグでスクロール（マウス）
    var down = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rail.scrollLeft; rail.style.cursor = 'grabbing'; });
    addEventListener('pointerup', function () { down = false; rail.style.cursor = ''; });
    addEventListener('pointermove', function (e) { if (down) rail.scrollLeft = sl - (e.clientX - sx); });
  }
  // 切り替えは、画像をふっと入れ替える
  buttons.forEach(function (b) { b.addEventListener('click', function () { if (!rail) return; rail.classList.add('swap'); setTimeout(function () { rail.classList.remove('swap'); }, 360); }); });

  if (!calm) {
    // ヒーローの端末：ポインターに追従
    var hv = doc.querySelector('[data-tilt-root]');
    if (hv) {
      var hero = hv.closest('.hero');
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        hv.style.setProperty('--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        hv.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      hero.addEventListener('pointerleave', function () { hv.style.setProperty('--tx', 0); hv.style.setProperty('--ty', 0); });
      // タッチ端末は、傾きセンサーなしでスクロールに合わせてゆるく動かす
      addEventListener('scroll', function () { if (matchMedia('(hover: none)').matches) hv.style.setProperty('--ty', Math.min(1, scrollY / 600).toFixed(3)); }, { passive: true });
    }
    // カードのグレアと傾き
    doc.querySelectorAll('[data-glare]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
        el.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // ----- ショーケース：ドット・矢印・スワイプで切り替え。操作するまでは、ゆっくり自動で進む -----
  var sc = doc.querySelector('.showcase');
  if (sc) {
    var sticky = sc.querySelector('.showcase-sticky'), info = sc.querySelector('.showcase-info'), stage = sc.querySelector('.showcase-stage');
    var phones = sc.querySelectorAll('.sc-phone'), chips = sc.querySelectorAll('[data-go]'), n = phones.length, cur = -1, auto = true, visible = false;
    var names = [], enList = ['Gothic','Street','Ruby','Scrapbook','Bloom','Graffiti','Concrete','Letter'];
    sc.querySelectorAll('.sc-phone img').forEach(function (im) { names.push(im.alt.replace('のホーム画面の見本', '')); });
    function setActive(i) {
      i = (i + n) % n; if (i === cur) return; cur = i;
      phones.forEach(function (p, k) { p.classList.toggle('on', k === i); p.classList.toggle('before', k < i); });
      chips.forEach(function (c, k) { if (k === i) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
      sticky.style.setProperty('--tint', phones[i].getAttribute('data-tint'));
      info.classList.add('fade');
      setTimeout(function () {
        info.querySelector('[data-sc-no]').textContent = ('0' + (i + 1)).slice(-2);
        info.querySelector('[data-sc-name]').textContent = names[i];
        info.querySelector('[data-sc-en]').textContent = enList[i];
        info.classList.remove('fade');
      }, 150);
    }
    function user(i) { auto = false; setActive(i); }
    chips.forEach(function (c) { c.addEventListener('click', function () { user(+c.getAttribute('data-go')); }); });
    sc.querySelectorAll('[data-step]').forEach(function (a) { a.addEventListener('click', function () { user(cur + (+a.getAttribute('data-step'))); }); });
    sc.querySelectorAll('.toggle button').forEach(function (t) { t.addEventListener('click', function () { auto = false; }); });
    // スワイプ・ドラッグ
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    addEventListener('pointerup', function (e) { if (x0 === null) return; var d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) user(cur + (d < 0 ? 1 : -1)); });
    sc.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') user(cur + 1); if (e.key === 'ArrowLeft') user(cur - 1); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(sticky);
    setInterval(function () { if (auto && visible && !doc.hidden) setActive(cur + 1); }, 3800);
    setActive(0);
  }
  // カーソルに追従する光
  if (!calm && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', function (e) { var s = doc.documentElement.style; s.setProperty('--mx0', e.clientX + 'px'); s.setProperty('--my0', e.clientY + 'px'); }, { passive: true });
  }

  // スプラッシュ（reference/app-code/Splash.tsx のタイミングを移植）
  var root = doc.documentElement, sp = doc.getElementById('splash');
  if (!sp) return;
  if (!root.classList.contains('splash-on')) { sp.remove(); return; }
  try { sessionStorage.setItem('matsuru-splash', '1'); } catch (e) {}
  var WHITE_HOLD = 300, SHRINK = 1100, ARC_AT = WHITE_HOLD + SHRINK + 150, ARC_MS = 900;
  var TEXT_AT = ARC_AT + ARC_MS + 80, STAGGER = 95, LETTER = 420, HOLD = 500, FADE = 400;
  var finished = false, timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function finish() {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    sp.classList.add('out');
    setTimeout(function () { root.classList.remove('splash-on'); sp.remove(); }, FADE + 20);
  }
  sp.addEventListener('click', finish);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });
  var lg = sp.querySelector('.splash-logo').getBoundingClientRect(), dd = lg.width * 0.0669;
  var cx = lg.left + lg.width * 0.4957, cy = lg.top + lg.height * 0.3646;
  sp.style.setProperty('--big', (2 * Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) / dd + 1).toFixed(1));
  sp.classList.add('run');
  sp.style.setProperty('--shrink', SHRINK + 'ms'); sp.style.setProperty('--shrink-delay', WHITE_HOLD + 'ms');
  sp.style.setProperty('--arc-delay', ARC_AT + 'ms'); sp.style.setProperty('--arc-ms', ARC_MS + 'ms');
  sp.style.setProperty('--letter-ms', LETTER + 'ms');
  for (var i = 0; i < 7; i++) sp.style.setProperty('--ld' + i, (TEXT_AT + i * STAGGER) + 'ms');
  later(function () { sp.classList.add('dot-on'); }, WHITE_HOLD + SHRINK);
  later(finish, TEXT_AT + 6 * STAGGER + LETTER + HOLD);
})();
