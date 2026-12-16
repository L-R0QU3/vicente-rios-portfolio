-- Esquema D1 (SQLite) equivalente al de Supabase.
-- Arreglos y jsonb se guardan como TEXT con JSON; booleanos como INTEGER 0/1.

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  hero_name TEXT,
  hero_surname TEXT,
  hero_role TEXT,
  hero_tags TEXT,          -- JSON: string[]
  about_lead TEXT,
  about_p1 TEXT,
  about_p2 TEXT,
  about_facts TEXT,        -- JSON: {label,value}[]
  linkedin_url TEXT,
  email TEXT,
  avatar_url TEXT,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS experiences (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  date TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT,               -- JSON: string[]
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS education (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  period TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT,
  summary TEXT,
  published INTEGER DEFAULT 0,
  featured_image_url TEXT,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_publications_published ON publications (published, created_at);

-- Reemplaza Supabase Auth: un usuario administrador con contraseña PBKDF2.
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Reemplaza Supabase Storage: imágenes guardadas en D1 (máx. ~1,9 MB c/u).
CREATE TABLE IF NOT EXISTS media (
  key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
