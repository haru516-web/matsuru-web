(function () {
  var cfg = window.MATSURU_CONFIG || {};
  var doc = document;

  // appStoreUrl があれば App Store ボタン、なければメール登録フォーム
  if (cfg.appStoreUrl) {
    doc.querySelectorAll('[data-cta]').forEach(function (a) { a.href = cfg.appStoreUrl; a.hidden = false; });
    doc.querySelectorAll('[data-waitlist]').forEach(function (f) { f.hidden = true; });
  } else {
    doc.querySelectorAll('[data-waitlist]').forEach(function (f) {
      var input = f.querySelector('input[type="email"]'), button = f.querySelector('button'), status = f.querySelector('.wl-status');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        button.disabled = true; status.textContent = '送信しています…';
        fetch(f.getAttribute('action'), {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: input.value, company: f.elements.company.value })
        }).then(function (r) {
          if (r.status === 400) throw new Error('email');
          if (!r.ok) throw new Error('server');
          f.classList.add('done'); status.textContent = '登録しました。公開したら、メールでお知らせします。';
        }).catch(function (err) {
          button.disabled = false;
          status.textContent = err.message === 'email' ? 'メールアドレスを確認してください。' : '送信できませんでした。時間をおいて、もう一度お試しください。';
        });
      });
    });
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

  // カードの現れ方：種類を大量に用意し、毎回ランダムに組み合わせる（隣り合う同じ動きは避ける）
  (function () {
    var ALL = ['rise','flip','drop','pop','zoom','left','right','unfold','spin','curtain','blinds','swing','tumble','squash','bounce','glitch','jelly','arc'];
    var plan = [
      ['.hero-chips li', ['jelly','bounce','pop','squash'], true],
      ['.value-list .reveal', ALL, false, true],
      ['.safe-list .reveal', ALL, false, true],
      ['.faq-list .reveal', ['left','right','curtain','swing','glitch','arc','tumble','blinds'], false],
      ['.plan', ['unfold','curtain','blinds','jelly'], false],
      ['.faq-more', ['rise','glitch'], false],
      ['.closing', ['zoom','pop','jelly'], false]
    ];
    plan.forEach(function (p) {
      var prev = '';
      doc.querySelectorAll(p[0]).forEach(function (el, i) {
        if (p[2]) el.classList.add('reveal');
        var v; do { v = p[1][Math.floor(Math.random() * p[1].length)]; } while (v === prev && p[1].length > 1); prev = v;
        el.setAttribute('data-fx', v); el.style.setProperty('--i', i);
        if (p[3]) { el.setAttribute('data-par', i % 2 ? '-1' : '1'); }
      });
    });
  })();
  // 文字のシャッフル（小見出し）
  function scramble(el) {
    if (!el || el.__s) return; el.__s = 1; var fin = el.textContent, set = 'あいうえおかきくけこさしすせそ◦·+', t0 = performance.now(), D = 700;
    (function step(now) {
      var p = Math.min(1, (now - t0) / D), out = '';
      for (var i = 0; i < fin.length; i++) out += (i / fin.length < p || fin[i] === ' ') ? fin[i] : set[Math.floor(Math.random() * set.length)];
      el.textContent = out; if (p < 1) requestAnimationFrame(step); else el.textContent = fin;
    })(t0);
  }
  // スクロールに合わせて、カードがゆるく上下にずれる（奥行き）
  var par = doc.querySelectorAll('[data-par]'), pt = false;
  function parallax() {
    pt = false; var vh = innerHeight;
    par.forEach(function (el) {
      if (!el.classList.contains('in')) return; var r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      var c = (r.top + r.height / 2 - vh / 2) / vh; el.style.setProperty('--py', (c * 46 * (+el.getAttribute('data-par'))).toFixed(1));
    });
  }
  addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(parallax); } }, { passive: true });
  // ふわっと現れる
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !false) {
    doc.documentElement.classList.add('reveal-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add('in'); io.unobserve(t); var fx = t.getAttribute('data-fx'); if (t.classList.contains('section-head')) scramble(t.querySelector('.eyebrow')); if (window.matsuruBurst && /^(pop|drop|flip|bounce|jelly|spin|squash)$/.test(fx)) setTimeout(function () { var r = t.getBoundingClientRect(); window.matsuruBurst(r.left + r.width / 2, r.top + 8, '#ffb199', 12); }, 380); } });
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

  // ----- ショーケース：最初は高速でいろんな見せ方 → 触れたら、ゆっくりの切り替えに -----
  var sc = doc.querySelector('.showcase');
  if (sc) {
    var sticky = sc.querySelector('.showcase-sticky'), info = sc.querySelector('.showcase-info'), stage = sc.querySelector('.showcase-stage');
    var phones = sc.querySelectorAll('.sc-phone'), chips = sc.querySelectorAll('[data-go]'), n = phones.length, cur = -1, visible = false;
    var mode = 'idle'; // idle → fast（最初の高速）→ slow（触れた後。ゆっくり自動）→ manual（自分で操作）
    var names = [], enList = ['Gothic','Street','Ruby','Scrapbook','Bloom','Graffiti','Concrete','Letter'];
    var patterns = ['p-ring', 'p-fan', 'p-flip', 'p-stack', 'p-cover'], pi = 0, steps = 0;
    sc.querySelectorAll('.sc-phone img').forEach(function (im) { names.push(im.alt.replace('のホーム画面の見本', '')); });
    function setPattern(p) { patterns.forEach(function (x) { stage.classList.remove(x); }); stage.classList.add(p); }
    function setActive(i) {
      i = (i + n) % n; if (i === cur) return; if (cur !== -1 && window.matsuruHaptic && mode !== 'fast') window.matsuruHaptic(6); cur = i;
      phones.forEach(function (p, k) { p.classList.toggle('on', k === i); var o = k - i; if (o > n / 2) o -= n; if (o < -n / 2) o += n; p.style.setProperty('--o', o); p.style.setProperty('--a', Math.abs(o)); });
      chips.forEach(function (c, k) { if (k === i) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
      sticky.style.setProperty('--tint', phones[i].getAttribute('data-tint'));
      if (window.matsuruBurst && visible) { var sr = stage.getBoundingClientRect(); window.matsuruBurst(sr.left + sr.width / 2, sr.top + sr.height / 2, phones[i].getAttribute('data-tint'), mode === 'fast' ? 26 : 46); }
      info.classList.add('fade');
      setTimeout(function () {
        info.querySelector('[data-sc-no]').textContent = ('0' + (i + 1)).slice(-2);
        info.querySelector('[data-sc-name]').textContent = names[i];
        info.querySelector('[data-sc-en]').textContent = enList[i];
        info.classList.remove('fade');
      }, mode === 'fast' ? 60 : 150);
    }
    function settle() { // 高速をやめて、ゆっくりの見せ方へ
      if (mode !== 'fast') return; mode = 'slow'; sc.classList.remove('fast'); setPattern('p-cover');
    }
    function user(i) { if (mode === 'fast') settle(); mode = 'manual'; setActive(i); }
    chips.forEach(function (c) { c.addEventListener('click', function () { user(+c.getAttribute('data-go')); }); });
    sc.querySelectorAll('[data-step]').forEach(function (a) { a.addEventListener('click', function () { user(cur + (+a.getAttribute('data-step'))); }); });
    sc.querySelectorAll('.toggle button').forEach(function (t) { t.addEventListener('click', function () { if (mode === 'fast') settle(); }); });
    // 触れる・マウスを乗せる・キー操作 で、高速を止める
    var wasFast = false;
    sticky.addEventListener('pointerdown', function () { wasFast = mode === 'fast'; settle(); });
    sticky.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') settle(); });
    sc.addEventListener('keydown', function (e) { settle(); if (e.key === 'ArrowRight') user(cur + 1); if (e.key === 'ArrowLeft') user(cur - 1); });
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    addEventListener('pointerup', function (e) {
      if (x0 === null) return; var d = e.clientX - x0; x0 = null;
      if (Math.abs(d) > 40) { user(cur + (d < 0 ? 1 : -1)); window.matsuruHaptic && window.matsuruHaptic(10); }
      else if (!wasFast && e.target.closest && e.target.closest('.sc-phone.on')) { var bs = sc.querySelectorAll('.toggle button'); var nb = bs[0].getAttribute('aria-pressed') === 'true' ? bs[1] : bs[0]; nb.click(); window.matsuruHaptic && window.matsuruHaptic(8); }
      wasFast = false;
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && mode === 'idle') { mode = 'fast'; sc.classList.add('fast'); setPattern(patterns[0]); tick(); }
    }, { threshold: 0.45 }).observe(sticky);
    function tick() {
      setTimeout(function () {
        if (!visible || doc.hidden) { tick(); return; }
        if (mode === 'fast') {
          steps++; if (steps % 2 === 0) { pi = (pi + 1) % patterns.length; setPattern(patterns[pi]); }
          setActive(cur + 1);
          if (steps >= 20) settle(); // 触れられなくても、2周ほどで落ち着く
        } else if (mode === 'slow') { setActive(cur + 1); }
        tick();
      }, mode === 'fast' ? 520 : 3800);
    }
    setPattern('p-cover'); setActive(0);
    if (!('IntersectionObserver' in window)) tick();
  }
  // カーソルに追従する光
  if (!calm && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', function (e) { var s = doc.documentElement.style; s.setProperty('--mx0', e.clientX + 'px'); s.setProperty('--my0', e.clientY + 'px'); }, { passive: true });
  }

  function showExperienceInvite() {
    var dialog = doc.getElementById('experience-invite');
    if (!dialog || !dialog.showModal || location.hash) return;
    try {
      if (sessionStorage.getItem('matsuru-experience-invite')) return;
      sessionStorage.setItem('matsuru-experience-invite', '1');
    } catch (e) {}
    dialog.showModal();
  }

  // スプラッシュ（reference/app-code/Splash.tsx のタイミングを移植）
  var root = doc.documentElement, sp = doc.getElementById('splash');
  if (!sp) return;
  if (!root.classList.contains('splash-on')) { sp.remove(); showExperienceInvite(); return; }
  var WHITE_HOLD = 300, SHRINK = 1100, ARC_AT = WHITE_HOLD + SHRINK + 150, ARC_MS = 900;
  var TEXT_AT = ARC_AT + ARC_MS + 80, STAGGER = 95, LETTER = 420, HOLD = 500, FADE = 400;
  var finished = false, timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function finish() {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    sp.classList.add('out');
    setTimeout(function () { root.classList.remove('splash-on'); sp.remove(); showExperienceInvite(); }, FADE + 20);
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
