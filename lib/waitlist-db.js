// 登録の保存先（Postgres。Vercel の Storage から Neon を追加すると、DATABASE_URL が自動で入る）。
import { neon } from '@neondatabase/serverless';

export function database() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL が設定されていません');
  return neon(url);
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
