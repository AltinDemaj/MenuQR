import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import path from "path";
import fs from "fs";
import * as schema from "./schema";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "menu-qr.db");
const uploadsDir = path.join(process.cwd(), "public", "uploads");

function migrate(sqlite: Database.Database) {
  const columns = (table: string) =>
    (sqlite.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map(
      (c) => c.name
    );

  const businessCols = columns("businesses");
  if (businessCols.length > 0) {
    if (!businessCols.includes("logo_path")) {
      sqlite.exec(`ALTER TABLE businesses ADD COLUMN logo_path TEXT`);
    }
    if (!businessCols.includes("accent_color")) {
      sqlite.exec(
        `ALTER TABLE businesses ADD COLUMN accent_color TEXT DEFAULT '#d97706'`
      );
    }
  }

  const itemCols = columns("menu_items");
  if (itemCols.length > 0 && !itemCols.includes("image_path")) {
    sqlite.exec(`ALTER TABLE menu_items ADD COLUMN image_path TEXT`);
  }
}

function createDatabase() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS businesses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      business_type TEXT NOT NULL,
      logo_path TEXT,
      accent_color TEXT DEFAULT '#d97706',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_path TEXT,
      available INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      table_label TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id TEXT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL
    );
  `);

  migrate(sqlite);

  return drizzle(sqlite, { schema });
}

const globalForDb = globalThis as unknown as {
  db: ReturnType<typeof createDatabase> | undefined;
};

export const db = globalForDb.db ?? createDatabase();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}

export { schema, eq, uploadsDir };
