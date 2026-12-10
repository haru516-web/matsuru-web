// POST /api/waitlist ：公開のお知らせの登録。D1 にメールアドレスと登録日時だけを保存する。
// サイトは Vercel で公開し、そのフォームの送信が vercel.json の中継でここに届く。
// 先頭を英数字か _ に限るので、表計算ソフトで数式として扱われる文字列は入らない。
const EMAIL = /^[a-z0-9_][a-z0-9._%+-]*@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

// 公式サイトのドメイン（Sec-Fetch-Site を送らない古いブラウザ向け）
const SITE_ORIGINS = ['https://matsuru.mobby.online'];

// 別のサイトからの送信かどうか。中継を通ると、Origin はサイト側、受け側は pages.dev になるので、
// ブラウザが付ける Sec-Fetch-Site（ページ側からは書き換えられない）で、同じサイト内の送信かを見る。
function foreign(request) {
  if (request.headers.get('sec-fetch-site') === 'same-origin') return false;
  const origin = request.headers.get('origin');
  return Boolean(origin) && origin !== new URL(request.url).origin && !SITE_ORIGINS.includes(origin);
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  // 別のサイトからの送信は受け付けない
  if (foreign(request)) return json({ ok: false }, 403);
  if (Number(request.headers.get('content-length') || 0) > 2048) return json({ ok: false }, 413);

  let data;
  try {
    data = (request.headers.get('content-type') || '').includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false }, 400);
  }

  // 人には見えない欄が埋まっていたら自動投稿とみなし、保存せずに成功を返す
  if (data?.company) return json({ ok: true });

  const email = String(data?.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, error: 'email' }, 400);

  // 登録済みでも同じ応答にする（誰が登録しているかを外から調べられないように）
  await env.DB.prepare('INSERT OR IGNORE INTO waitlist (email, created_at) VALUES (?, ?)')
    .bind(email, new Date().toISOString())
    .run();
  return json({ ok: true });
}
