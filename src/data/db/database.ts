import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('nudge.db');
    runMigrations(_db);
  }
  return _db;
}

function runMigrations(db: SQLite.SQLiteDatabase): void {
  db.execSync(`PRAGMA journal_mode = WAL;`);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const applied = db
    .getAllSync<{ version: number }>('SELECT version FROM migrations ORDER BY version DESC;')
    .map((r) => r.version);

  for (const [version, sql] of MIGRATIONS) {
    if (!applied.includes(version)) {
      db.execSync(sql);
      db.runSync('INSERT INTO migrations (version, applied_at) VALUES (?, ?);', [
        version,
        new Date().toISOString(),
      ]);
    }
  }
}

const MIGRATIONS: [number, string][] = [
  [
    1,
    `
    CREATE TABLE IF NOT EXISTS profile (
      id TEXT PRIMARY KEY,
      goal TEXT NOT NULL,
      experience TEXT NOT NULL,
      days_per_week INTEGER NOT NULL,
      equipment TEXT NOT NULL,
      session_minutes INTEGER NOT NULL,
      why TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS plan_assignment (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      plan_version INTEGER NOT NULL,
      assigned_at TEXT NOT NULL,
      current_position INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      assignment_id TEXT NOT NULL,
      scheduled_for TEXT,
      status TEXT NOT NULL DEFAULT 'planned',
      started_at TEXT,
      completed_at TEXT,
      duration_seconds INTEGER,
      FOREIGN KEY (assignment_id) REFERENCES plan_assignment(id)
    );

    CREATE TABLE IF NOT EXISTS session_logs (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      set_index INTEGER NOT NULL,
      reps INTEGER,
      seconds INTEGER,
      weight REAL,
      rpe TEXT,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS streak (
      id TEXT PRIMARY KEY,
      current_count INTEGER NOT NULL DEFAULT 0,
      longest_count INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      grace_remaining INTEGER NOT NULL DEFAULT 1,
      freeze_active_until TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_assignment ON sessions(assignment_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
    CREATE INDEX IF NOT EXISTS idx_session_logs_session ON session_logs(session_id);
    `,
  ],
];
