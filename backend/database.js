import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, 'game.db');

let db = null;

async function initDb() {
  const SQL = await initSqlJs();

  if (existsSync(DB_PATH)) {
    const fileBuffer = readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Players table
  db.run(`
    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY,
      slot INTEGER NOT NULL UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      xp_to_next INTEGER DEFAULT 100,
      hp INTEGER DEFAULT 100,
      hp_max INTEGER DEFAULT 100,
      mp INTEGER DEFAULT 50,
      mp_max INTEGER DEFAULT 50,
      strength INTEGER DEFAULT 10,
      agility INTEGER DEFAULT 10,
      intelligence INTEGER DEFAULT 10,
      endurance INTEGER DEFAULT 10,
      mana_core_color TEXT DEFAULT 'black',
      mana_core_stage TEXT DEFAULT 'dark',
      mage_type TEXT NOT NULL,
      primary_element TEXT NOT NULL,
      secondary_element TEXT,
      has_aether INTEGER DEFAULT 0,
      aether_type TEXT,
      adventurer_rank TEXT DEFAULT 'E',
      current_location TEXT DEFAULT 'Xyrus City',
      current_chapter INTEGER DEFAULT 1,
      is_in_combat INTEGER DEFAULT 0,
      is_alive INTEGER DEFAULT 1,
      gold INTEGER DEFAULT 50
    )
  `);

  // Abilities table
  db.run(`
    CREATE TABLE IF NOT EXISTS abilities (
      id TEXT PRIMARY KEY,
      player_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      element TEXT,
      mana_cost INTEGER DEFAULT 0,
      damage_base INTEGER DEFAULT 0,
      ability_type TEXT,
      core_color_required TEXT DEFAULT 'black',
      unlocked_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (player_id) REFERENCES players(id)
    )
  `);

  // Inventory table
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY,
      player_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      item_type TEXT NOT NULL,
      rarity TEXT DEFAULT 'common',
      description TEXT,
      stats_json TEXT,
      is_equipped INTEGER DEFAULT 0,
      quantity INTEGER DEFAULT 1,
      FOREIGN KEY (player_id) REFERENCES players(id)
    )
  `);

  // Story log
  db.run(`
    CREATE TABLE IF NOT EXISTS story_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id TEXT NOT NULL,
      turn_number INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      is_summarized INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (player_id) REFERENCES players(id)
    )
  `);

  // World memory
  db.run(`
    CREATE TABLE IF NOT EXISTS world_memory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id TEXT NOT NULL,
      category TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      importance INTEGER DEFAULT 5,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (player_id) REFERENCES players(id),
      UNIQUE(player_id, key)
    )
  `);

  // Combat state
  db.run(`
    CREATE TABLE IF NOT EXISTS combat_state (
      id TEXT PRIMARY KEY,
      player_id TEXT NOT NULL UNIQUE,
      enemy_name TEXT NOT NULL,
      enemy_hp INTEGER NOT NULL,
      enemy_hp_max INTEGER NOT NULL,
      enemy_level INTEGER DEFAULT 1,
      enemy_description TEXT,
      turn_number INTEGER DEFAULT 1,
      combat_log_json TEXT DEFAULT '[]',
      is_active INTEGER DEFAULT 1,
      FOREIGN KEY (player_id) REFERENCES players(id)
    )
  `);

  saveDb();
  return db;
}

function saveDb() {
  if (db) {
    const data = db.export();
    writeFileSync(DB_PATH, Buffer.from(data));
  }
}

function run(sql, ...params) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
  saveDb();
  return { changes: db.getRowsModified() };
}

function get(sql, ...params) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let result = null;
  if (stmt.step()) {
    const columns = stmt.getColumnNames();
    const values = stmt.get();
    result = {};
    columns.forEach((col, i) => { result[col] = values[i]; });
  }
  stmt.free();
  return result;
}

function all(sql, ...params) {
  const results = [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  while (stmt.step()) {
    const columns = stmt.getColumnNames();
    const values = stmt.get();
    const row = {};
    columns.forEach((col, i) => { row[col] = values[i]; });
    results.push(row);
  }
  stmt.free();
  return results;
}

function prepare(sql) {
  return {
    run: (...params) => run(sql, ...params),
    get: (...params) => get(sql, ...params),
    all: (...params) => all(sql, ...params)
  };
}

export default { init: initDb, prepare, run, get, all, save: saveDb };
