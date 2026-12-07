-- Idempotent: safe to run on every deploy / server start.

CREATE TABLE IF NOT EXISTS users (
  id            TEXT        PRIMARY KEY,
  first_name    TEXT        NOT NULL DEFAULT '',
  last_name     TEXT        NOT NULL DEFAULT '',
  email         TEXT        NOT NULL DEFAULT '',
  phone         TEXT        NOT NULL DEFAULT '',
  gender        TEXT        NOT NULL DEFAULT '',
  dob_iso       TEXT        NOT NULL DEFAULT '',
  link_business BOOLEAN     NOT NULL DEFAULT FALSE,
  avatar_url    TEXT        NOT NULL DEFAULT '',
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS passes (
  id                 TEXT          PRIMARY KEY,
  user_id            TEXT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pass_number        TEXT          NOT NULL UNIQUE,
  title              TEXT          NOT NULL,
  category           TEXT          NOT NULL CHECK (category IN ('Daily', 'Weekly', 'Monthly')),
  fare               NUMERIC(10,2) NOT NULL CHECK (fare >= 0),

  -- Extra columns so a pass can be fully restored on YourBusPassPage after a reload
  service_type       TEXT          NOT NULL DEFAULT 'Ordinary' CHECK (service_type IN ('Ordinary', 'AC')),
  passenger_name     TEXT          NOT NULL DEFAULT '',
  gender             TEXT          NOT NULL DEFAULT '',
  dob_text           TEXT          NOT NULL DEFAULT '',
  id_type            TEXT          NOT NULL DEFAULT '',
  id_number          TEXT          NOT NULL DEFAULT '',
  selfie_url         TEXT          NOT NULL DEFAULT '',
  purchase_date_text TEXT          NOT NULL DEFAULT '',

  valid_from_text    TEXT          NOT NULL,
  valid_till_text    TEXT          NOT NULL,
  valid_from_at      BIGINT        NOT NULL,  -- epoch ms
  valid_till_at      BIGINT        NOT NULL,  -- epoch ms

  -- Latest validation snapshot (NULL until the pass is validated)
  last_validated     TEXT,
  bus_number         TEXT,
  validated_by       TEXT,

  created_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
  CHECK (valid_till_at > valid_from_at)
);

CREATE INDEX IF NOT EXISTS idx_passes_user_created
  ON passes (user_id, created_at DESC);

-- Audit trail: one row per successful validation
CREATE TABLE IF NOT EXISTS pass_validations (
  id           BIGSERIAL   PRIMARY KEY,
  pass_id      TEXT        NOT NULL REFERENCES passes(id) ON DELETE CASCADE,
  bus_number   TEXT        NOT NULL,
  validated_by TEXT        NOT NULL DEFAULT 'Self',
  validated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pass_validations_pass
  ON pass_validations (pass_id, validated_at DESC);