CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT CHECK (id BETWEEN 0 AND 4294967295),
  name TEXT NOT NULL CHECK (length(name) <= 100),
  nickname TEXT CHECK (length(nickname) <= 255),
  mobile TEXT UNIQUE CHECK (length(mobile) <= 20),
  address TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT CHECK(id BETWEEN 0 AND 4294967295),
  client_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  shift TEXT NOT NULL CHECK(shift IN ('morning','evening')) DEFAULT 'morning',
  type TEXT NOT NULL CHECK(type IN ('debt','payment')),
  amount TEXT NOT NULL CHECK(
    length(amount) BETWEEN 1 AND 20
    AND amount NOT GLOB '*[^0-9]*'
    AND instr(amount, char(0)) = 0
    AND (amount = '0' OR amount NOT GLOB '0*')
    AND (length(amount) < 20 OR amount <= '18446744073709551615')
  ),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT,
  updated_by INTEGER CHECK(updated_by BETWEEN 0 AND 4294967295),
  FOREIGN KEY(client_id) REFERENCES clients(id) ON UPDATE CASCADE ON DELETE NO ACTION,
  FOREIGN KEY(user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE NO ACTION
) STRICT;

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT CHECK(id BETWEEN 0 AND 4294967295),
  user_id INTEGER NOT NULL,
  action_type TEXT NOT NULL CHECK(action_type IN ('create','update','delete')),
  table_name TEXT NOT NULL CHECK(length(table_name)<=50),
  record_id INTEGER NOT NULL CHECK(record_id BETWEEN 0 AND 4294967295),
  old_values TEXT,
  new_values TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT CHECK (id BETWEEN 0 AND 4294967295),
  name TEXT NOT NULL CHECK (length(name) <= 100),
  label_name TEXT CHECK (length(label_name) <= 100),
  password TEXT NOT NULL CHECK (length(password) <= 255),
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'accountant', 'viewer')),
  dark_mode INTEGER NOT NULL DEFAULT 0 CHECK (dark_mode BETWEEN -128 AND 127),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;

CREATE TABLE IF NOT EXISTS app_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT CHECK (id BETWEEN 0 AND 4294967295),
  setting_key TEXT NOT NULL UNIQUE CHECK (length(setting_key) <= 50),
  setting_value TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
