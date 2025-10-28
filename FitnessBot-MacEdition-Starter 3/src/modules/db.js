import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const db = new Database(path.resolve(__dirname, '../../fitness.db'));
db.pragma('journal_mode = wal');