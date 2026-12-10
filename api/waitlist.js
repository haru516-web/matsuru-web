// POST /api/waitlist ：公開のお知らせの登録。メールアドレスと登録日時だけを保存する。
import { database, json } from '../lib/waitlist-db.js';

// 先頭を英数字か _ に限るので、表計算ソフトで数式として扱われる文字列は入らない。
const EMAIL = /^[a-z0-9_][a-z0-9._%+-]*@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

// 別のサイトからの送信かどうか
function foreign(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  try { return new URL(origin).host !== host; } catch { return true; }
}

export async function POST(request) {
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

  try {
    const sql = database();
    // 登録済みでも同じ応答にする（誰が登録しているかを外から調べられないように）
    await sql`INSERT INTO waitlist (email, created_at) VALUES (${email}, ${new Date().toISOString()}) ON CONFLICT (email) DO NOTHING`;
  } catch (error) {
    console.error('waitlist: 保存に失敗しました', error.message);
    return json({ ok: false }, 503);
  }
  return json({ ok: true });
}
