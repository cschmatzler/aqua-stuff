CREATE TABLE IF NOT EXISTS readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  temperature_c REAL NOT NULL,
  ph REAL NOT NULL,
  gh_dgh REAL NOT NULL,
  kh_dkh REAL NOT NULL,
  ammonia_ppm REAL NOT NULL,
  nitrite_ppm REAL NOT NULL,
  nitrate_ppm REAL NOT NULL,
  tds_ppm REAL NOT NULL,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_readings_created_at ON readings (created_at DESC);
