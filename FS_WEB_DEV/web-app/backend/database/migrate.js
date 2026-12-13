const { sequelize } = require('../models');

/**
 * Safely migrates existing CareerLens database schema in place without dropping
 * existing tables, roles, skills, or historical data.
 */
async function runMigrations() {
  const dialect = sequelize.getDialect();

  if (dialect !== 'postgres') {
    await sequelize.sync();
    return;
  }

  const statements = [
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS name TEXT`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_registered BOOLEAN NOT NULL DEFAULT FALSE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`,
    `CREATE UNIQUE INDEX IF NOT EXISTS uq_users_registered_email ON users (lower(email)) WHERE is_registered = true AND email IS NOT NULL`,

    `CREATE TABLE IF NOT EXISTS auth_tokens (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      token_type TEXT NOT NULL CHECK (token_type IN ('verify_email', 'reset_password')),
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    `CREATE INDEX IF NOT EXISTS idx_auth_tokens_user ON auth_tokens (user_id, token_type)`,
    `CREATE INDEX IF NOT EXISTS idx_auth_tokens_expires ON auth_tokens (expires_at)`,

    `CREATE TABLE IF NOT EXISTS saved_careers (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      role_id TEXT NOT NULL REFERENCES roles (role_id) ON UPDATE CASCADE ON DELETE CASCADE,
      notes TEXT,
      source_method TEXT,
      match_pct DOUBLE PRECISION,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (user_id, role_id)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_saved_careers_user ON saved_careers (user_id, created_at DESC)`,

    `CREATE TABLE IF NOT EXISTS user_progress_items (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      role_id TEXT NOT NULL,
      role_name TEXT NOT NULL,
      item_type TEXT NOT NULL CHECK (item_type IN ('roadmap_step', 'skill')),
      item_key TEXT NOT NULL,
      item_label TEXT NOT NULL,
      step_number INTEGER,
      platform TEXT,
      completed BOOLEAN NOT NULL DEFAULT TRUE,
      completed_at TIMESTAMPTZ DEFAULT now(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (user_id, role_id, item_type, item_key)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress_items (user_id, role_id)`
  ];

  for (const sql of statements) {
    await sequelize.query(sql);
  }
}

if (require.main === module) {
  require('dotenv').config();
  sequelize
    .authenticate()
    .then(() => runMigrations())
    .then(() => {
      console.log('CareerLens database migration completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}

module.exports = { runMigrations };
