// GET /api/export ：スプレッドシート同期用の一覧。合言葉（EXPORT_TOKEN）がないと読めない。
import { createHash, timingSafeEqual } from 'node:crypto';
import { database, json } from '../lib/waitlist-db.js';

const digest = (s) => createHash('sha256').update(s).digest();

export async function GET(request) {
  const token = process.env.EXPORT_TOKEN || '';
  const given = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  // 合言葉が未設定・短すぎるときは、常に拒否する
  if (token.length < 32 || !timingSafeEqual(digest(given), digest(token))) {
    return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  }

  try {
    const sql = database();
    const rows = await sql`SELECT email, created_at FROM waitlist ORDER BY created_at`;
    return json({ rows });
  } catch (error) {
    console.error('export: 取得に失敗しました', error.message);
    return json({ ok: false }, 503);
  }
}
