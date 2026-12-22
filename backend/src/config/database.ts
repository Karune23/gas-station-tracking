import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const dbPath = resolve(process.env.DB_PATH ?? "data/database.sqlite");

mkdirSync(dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS utilisateur (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    pseudo       TEXT NOT NULL UNIQUE,
    mail         TEXT NOT NULL UNIQUE,
    mot_de_passe TEXT NOT NULL
  );
`);
