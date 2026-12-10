// GET /api/export ：スプレッドシート同期用の一覧。合言葉（EXPORT_TOKEN）がないと読めない。
const digest = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));

async function same(a, b) {
  const [x, y] = (await Promise.all([digest(a), digest(b)])).map((d) => new Uint8Array(d));
  return x.reduce((diff, v, i) => diff | (v ^ y[i]), 0) === 0;
}

export async function onRequestGet({ request, env }) {
  const headers = { 'cache-control': 'no-store' };
  const token = env.EXPORT_TOKEN || '';
  const given = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  // 合言葉が未設定・短すぎるときは、常に拒否する
  if (token.length < 32 || !(await same(given, token))) return new Response('Not found', { status: 404, headers });

  const { results } = await env.DB.prepare('SELECT email, created_at FROM waitlist ORDER BY created_at').all();
  return Response.json({ rows: results }, { headers });
}
