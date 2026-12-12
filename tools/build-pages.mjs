// content/ja.json と legal/*.html から public/ のページを作る。実行: node tools/build-pages.mjs
// 言語を足すときは content/en.json などを作り、LANGS に追加する（出力は /en/ など）。
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(R, 'public', ...p);
const SITE_URL = process.env.SITE_URL || 'https://matsuru.mobby.online'; // 公開先のドメイン
const t = JSON.parse(readFileSync(path.join(R, 'content', 'ja.json'), 'utf8'));
const TINT = {"gothic":"#6a5aa8","street":"#ff4d6d","ruby":"#c2234d","scrapbook":"#8fbce6","bloom":"#c8a2ec","graffiti":"#ff3b30","concrete":"#7f93b3","letter":"#86b6ea","magazine":"#8e2c3c","glass":"#b9a7ff","neon":"#b57bff","train":"#4fa7b8"};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Shippori+Mincho:wght@400;500;600&display=swap">`;

function head({ root, title, description, canonical, og = true, extra = '' }) {
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14120f" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="${SITE_URL}${canonical}">
<link rel="icon" href="${root}favicon.png" type="image/png">
<link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
${og ? `<meta property="og:type" content="website">
<meta property="og:site_name" content="matsuru">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE_URL}${canonical}">
<meta property="og:image" content="${SITE_URL}/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.site.ogAlt)}">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">` : ''}
${fonts}
<link rel="stylesheet" href="${root}css/site.css">
${extra}
</head>`;
}

const mark = root => `<img class="mark" src="${root}img/brand/mark.webp" width="240" height="116" alt="">`;
const header = root => `<div class="progress" aria-hidden="true"><i></i></div>
<header class="site-header">
<a class="brand" href="${root}index.html" aria-label="matsuru トップ">${mark(root)}<span class="brand-word">matsuru</span></a>
<nav class="site-nav" aria-label="${esc(t.site.menuLabel)}">${t.nav.map(n => `<a href="${root}${n.href.startsWith('#') ? 'index.html' : ''}${n.href}">${esc(n.label)}</a>`).join('')}</nav>
</header>`;
const footer = root => `<footer class="site-footer">
<div class="footer-inner">
<a class="brand brand-small" href="${root}index.html">${mark(root)}<span class="brand-word">matsuru</span></a>
<p class="footer-tag">${esc(t.site.tagline)}</p>
<nav class="footer-links" aria-label="規約とサポート">${t.footer.links.map(l => `<a href="${root}${l.href}">${esc(l.label)}</a>`).join('')}</nav>
<nav class="footer-links" aria-label="公式SNS">${t.sns.map(s => `<a href="${s.href}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('')}</nav>
<p class="footer-note">${esc(t.footer.disclaimer)}<br>${esc(t.footer.apple)}</p>
<p class="footer-note">${esc(t.footer.operator)}　${esc(t.footer.copy)}</p>
</div>
</footer>`;

// 公開前はメール登録フォーム。config.js に appStoreUrl を入れると、App Store ボタンに切り替わる。
const cta = id => `<a class="cta is-live" data-cta hidden rel="noopener"><span class="cta-label">${esc(t.cta.live)}</span></a>
<form class="waitlist glass" data-waitlist method="post" action="api/waitlist">
<p class="wl-badge">${esc(t.waitlist.badge)}</p>
<label class="wl-title" for="${id}">${esc(t.waitlist.title)}</label>
<div class="wl-row"><input id="${id}" type="email" name="email" required maxlength="254" autocomplete="email" placeholder="${esc(t.waitlist.label)}"><button class="cta is-live" type="submit">${esc(t.waitlist.button)}</button></div>
<input class="wl-trap" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="cta-note">${esc(t.waitlist.note)}<br>${esc(t.waitlist.agree)}<a href="legal/privacy.html#waitlist">${esc(t.waitlist.agreeLink)}</a></p>
<p class="wl-status" role="status"></p>
</form>`;

const phone = (src, alt, cls = '', lazy = true, w = 640, h = 1219) => `<div class="phone ${cls}"><div class="phone-screen"><img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></div></div>`;

// ---------- index ----------
function indexPage() {
  const d = t.designs, v = t.values;
  const ld = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'matsuru',
    applicationCategory: 'LifestyleApplication', operatingSystem: 'iOS',
    description: t.site.description, inLanguage: 'ja', image: `${SITE_URL}/og-image.png`, url: `${SITE_URL}/`
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.items.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })) };
  return `<!DOCTYPE html>
<html lang="ja">
${head({ root: '', title: t.site.title, description: t.site.description, canonical: '/', extra: `<script>(function(){if(new URLSearchParams(location.search).has('splash'))document.documentElement.classList.add('splash-on');document.documentElement.classList.add('js');})();</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>` })}
<body class="home">
<a class="skip" href="#main">${esc(t.site.skip)}</a>
<div class="bg" aria-hidden="true"><i class="bg-a"></i><i class="bg-b"></i><i class="bg-c"></i><i class="bg-spot"></i></div>
<div class="grain" aria-hidden="true"></div>

<div class="splash" id="splash" aria-hidden="true">
<div class="splash-stage">
<div class="splash-logo">
<div class="splash-white"></div>
<img class="s-dot" src="img/brand/splash-dot.png" alt="">
<div class="s-arc"><img src="img/brand/splash-arc.png" alt=""></div>
${['m','a','t','s','u','r','u'].map((c, i) => `<img class="s-l s-l${i}" src="img/brand/splash-letter-${i}-${c}.png" alt="">`).join('')}
</div>
</div>
<button class="splash-skip" type="button">${esc(t.splash.skip)}</button>
</div>

${header('')}
<main id="main">

<section class="hero" aria-labelledby="hero-title">
<div class="hero-copy">
<p class="eyebrow">${esc(t.hero.eyebrow)}</p>
<h1 id="hero-title" class="hero-title"><span class="ln"><span>推しを、</span></span><span class="ln"><span>祀る。</span></span></h1>
<p class="hero-lead">${esc(t.hero.lead)}</p>
<ul class="hero-chips" aria-label="できること"><li class="glass"><i></i>ホームに追加</li><li class="glass"><b>9:16</b>カードで共有</li><li class="glass"><i></i>推して何日目</li></ul>
<p class="ai-note">${esc(t.aiNote)}</p>
</div>
<div class="hero-side">
<div class="hero-visual" data-tilt-root>
<div class="rays" aria-hidden="true"></div>
<div class="aurora" aria-hidden="true"></div>
<div class="orbit orbit-1" aria-hidden="true"></div><div class="orbit orbit-2" aria-hidden="true"></div>

${phone('img/previews/bloom-hero.webp', t.hero.phoneAlt, 'phone-back', false)}
${phone('img/previews/gothic-hero.webp', t.hero.phoneAlt, 'phone-front', false)}
</div>
<a class="hero-more glass" href="#${d.id}">${esc(t.hero.moreDesigns)}<span aria-hidden="true">↓</span></a>
<div class="hero-signup">
${cta('wl-email-top')}
</div>
</div>
</section>

<div class="marquee" aria-hidden="true">
<div class="marquee-row"><span>Record &nbsp;·&nbsp; Display &nbsp;·&nbsp; Look back &nbsp;·&nbsp; Record &nbsp;·&nbsp; Display &nbsp;·&nbsp; Look back &nbsp;·&nbsp; </span><span>Record &nbsp;·&nbsp; Display &nbsp;·&nbsp; Look back &nbsp;·&nbsp; Record &nbsp;·&nbsp; Display &nbsp;·&nbsp; Look back &nbsp;·&nbsp; </span></div>
<div class="marquee-row rev"><span>推しを、祀る。 &nbsp;◦&nbsp; 推しを、祀る。 &nbsp;◦&nbsp; 推しを、祀る。 &nbsp;◦&nbsp; 推しを、祀る。 &nbsp;◦&nbsp; </span><span>推しを、祀る。 &nbsp;◦&nbsp; 推しを、祀る。 &nbsp;◦&nbsp; 推しを、祀る。 &nbsp;◦&nbsp; 推しを、祀る。 &nbsp;◦&nbsp; </span></div>
</div>

<section class="statement" aria-label="matsuru">
<p class="statement-text" data-scrub>${esc(t.statement)}</p>
</section>

<section class="section values" id="${v.id}" aria-labelledby="values-title">
<div class="section-head reveal"><p class="eyebrow">${esc(v.eyebrow)}</p><h2 id="values-title">${esc(v.title)}</h2></div>
<ol class="value-list">
${v.items.map(i => `<li class="value reveal glass" data-glare style="--i:${v.items.indexOf(i)}"><span class="value-no">${i.no}</span><p class="value-en">${esc(i.en)}</p><h3>${esc(i.title)}</h3><p>${esc(i.body)}</p></li>`).join('\n')}
</ol>
</section>

<section class="showcase" id="${d.id}" aria-labelledby="designs-title" style="--n:${d.items.length}">
<div class="showcase-track">
<div class="showcase-sticky">
<div class="showcase-tint" aria-hidden="true"></div>
<div class="showcase-head"><p class="eyebrow">${esc(d.eyebrow)}</p><h2 id="designs-title">${esc(d.title)}</h2><p class="section-lead">${esc(d.lead)}</p></div>
<div class="showcase-stage" aria-hidden="false">
${d.items.map((i, k) => `<div class="sc-phone${k === 0 ? ' on' : ''}" data-i="${k}" data-tint="${TINT[i.key]}" data-en="${esc(i.en)}"${i.single ? ' data-single' : ''}><div class="phone"><div class="phone-screen"><img ${i.single ? '' : `data-design="${i.key}" `}src="img/previews/${i.key}${i.single ? '' : '-hero'}.webp" width="640" height="1219" alt="${esc(i.name + d.altSuffix)}" decoding="async"></div></div></div>`).join('')}
</div>
<div class="showcase-info glass">
<p class="sc-count"><b data-sc-no>01</b><span> / ${String(d.items.length).padStart(2, '0')}</span></p>
<p class="sc-name" data-sc-name>${esc(d.items[0].name)}</p><p class="sc-en" data-sc-en>${esc(d.items[0].en)}</p>
<div class="toggle" role="group" aria-label="${esc(d.toggleLabel)}">${d.modes.map((m, i) => `<button type="button" data-mode="${m.key}" aria-pressed="${i === 0}">${esc(m.label)}</button>`).join('')}</div>
<div class="sc-nav"><button type="button" class="sc-arrow" data-step="-1" aria-label="前のデザイン">←</button><button type="button" class="sc-arrow" data-step="1" aria-label="次のデザイン">→</button></div>
<ul class="sc-chips" aria-label="${esc(d.title)}">${d.items.map((i, k) => `<li><button type="button" data-go="${k}" aria-label="${esc(i.name)}" ${k === 0 ? 'aria-current="true"' : ''} style="--c:${TINT[i.key]}"></button></li>`).join('')}</ul>
</div>
</div>
</div>
<p class="ai-note reveal">${esc(t.aiNote)}</p>
<p class="plan reveal glass">${esc(d.plan)}</p>
</section>

<section class="section gallery" id="${t.gallery.id}" aria-labelledby="gallery-title">
<div class="section-head reveal"><p class="eyebrow">${esc(t.gallery.eyebrow)}</p><h2 id="gallery-title">${esc(t.gallery.title)}</h2><p class="section-lead">${esc(t.gallery.lead)}</p></div>
<div class="gallery-shots">
${t.gallery.items.map(i => `<figure class="reveal">${phone(`img/previews/${i.key}.webp`, i.name + d.altSuffix, 'is-shot', true, 640, 1387)}<figcaption>${esc(i.name)}</figcaption></figure>`).join('\n')}
</div>
<p class="ai-note reveal">${esc(t.aiNote)}</p>
</section>

<section class="section safe" id="${t.safe.id}" aria-labelledby="safe-title">
<div class="home-actions" id="home-actions">
${cta('wl-email')}
</div>
<div class="section-head reveal"><p class="eyebrow">${esc(t.safe.eyebrow)}</p><h2 id="safe-title">${esc(t.safe.title)}</h2></div>
<ul class="safe-list">
${t.safe.items.map(i => `<li class="reveal glass" data-glare><h3>${esc(i.title)}</h3><p>${esc(i.body)}</p></li>`).join('\n')}
</ul>
</section>

<section class="section faq" id="${t.faq.id}" aria-labelledby="faq-title">
<div class="section-head reveal"><p class="eyebrow">${esc(t.faq.eyebrow)}</p><h2 id="faq-title">${esc(t.faq.title)}</h2></div>
<div class="faq-list">
${t.faq.items.map(i => `<details class="reveal glass"><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join('\n')}
</div>
<p class="faq-more reveal">${esc(t.faq.more)} <a href="legal/support.html">${esc(t.faq.moreLink)}</a></p>
</section>

<section class="closing reveal" aria-label="${esc(t.cta.badge)}">
<button class="altar" type="button" aria-label="${esc(t.altar.aria)}"><span class="altar-ring" aria-hidden="true"></span><img class="mark mark-large" src="img/brand/mark.webp" width="240" height="116" alt=""></button>
<p class="altar-hint" aria-live="polite" data-altar-hint>${esc(t.altar.hint)}</p>
<p class="closing-title">${esc(t.site.tagline)}</p>
</section>
</main>
${footer('')}
<script src="js/config.js"></script>
<script src="js/site.js" defer></script>
<script src="js/gl.js"></script>
<script src="js/fx.js"></script>
</body>
</html>
`;
}

// ---------- legal ----------
function legalPage(file) {
  const src = readFileSync(path.join(R, 'legal', file), 'utf8');
  const title = src.match(/<title>([\s\S]*?)<\/title>/)[1];
  const desc = (src.match(/<meta name="description" content="([^"]*)"/) || [])[1] || `${title.split(' | ')[0]} — matsuru`;
  let body = src.match(/<main>([\s\S]*?)<\/main>/)[1];
  body = body.replace(/<header class="brand">[\s\S]*?<\/header>\s*/, '').replace(/<nav class="links">[\s\S]*?<\/nav>\s*/, '');
  const name = file.replace('.html', '');
  return `<!DOCTYPE html>
<html lang="ja">
${head({ root: '../', title, description: desc, canonical: `/legal/${file}`, og: false, extra: '<script>document.documentElement.classList.add("js")</script>' })}
<body class="legal">
<a class="skip" href="#main">${esc(t.site.skip)}</a>
<div class="bg" aria-hidden="true"><i class="bg-a"></i><i class="bg-b"></i><i class="bg-c"></i></div>
${header('../')}
<main id="main" class="legal-main"><article class="legal-card glass">
${body.trim()}
</article>
<nav class="legal-links" aria-label="規約とサポート"><a href="../index.html">トップ</a>${t.footer.links.filter(l => !l.href.endsWith(file) ).map(l => `<a href="../${l.href}">${esc(l.label)}</a>`).join('')}</nav>
</main>
${footer('../')}
</body>
</html>
`;
}

mkdirSync(P('legal'), { recursive: true });
writeFileSync(P('index.html'), indexPage());
for (const f of readdirSync(path.join(R, 'legal')).filter(f => f.endsWith('.html'))) writeFileSync(P('legal', f), legalPage(f));

// robots / sitemap
writeFileSync(P('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const urls = ['/', '/legal/terms.html', '/legal/privacy.html', '/legal/tokushoho.html', '/legal/support.html'];
writeFileSync(P('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('pages ok');
