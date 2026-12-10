-- Neon（Postgres）の SQL Editor で一度だけ実行する
CREATE TABLE IF NOT EXISTS waitlist (
  email      TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
