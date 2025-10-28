import { db } from './db.js';
export function initSchema(){
  db.prepare('CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT)').run();
  db.prepare(`CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY, username TEXT, avatar_url TEXT, points INTEGER DEFAULT 0
  )`).run();
  db.prepare(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT, timestamp INTEGER,
    category TEXT, subtype TEXT, points_awarded INTEGER)` ).run();
}