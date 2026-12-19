-- Development/demo schema for GPS Tracking & EVV Verification.
-- Run against an empty PostgreSQL database. Do not use for production migrations.

CREATE TABLE IF NOT EXISTS users (
  user_id BIGSERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'caregiver')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clients (
  client_id BIGSERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  phone TEXT,
  emergency_contact TEXT,
  emergency_phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schedules (
  schedule_id BIGSERIAL PRIMARY KEY,
  caregiver_id BIGINT NOT NULL REFERENCES users(user_id),
  client_id BIGINT NOT NULL REFERENCES clients(client_id),
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (scheduled_end > scheduled_start)
);

CREATE TABLE IF NOT EXISTS visits (
  visit_id BIGSERIAL PRIMARY KEY,
  schedule_id BIGINT NOT NULL UNIQUE REFERENCES schedules(schedule_id),
  caregiver_id BIGINT NOT NULL REFERENCES users(user_id),
  client_id BIGINT NOT NULL REFERENCES clients(client_id),
  status TEXT NOT NULL DEFAULT 'pending',
  evv_status TEXT,
  evv_notes TEXT,
  check_in_time TIMESTAMPTZ,
  check_out_time TIMESTAMPTZ,
  check_in_latitude DOUBLE PRECISION,
  check_in_longitude DOUBLE PRECISION,
  check_in_distance_m DOUBLE PRECISION,
  check_out_latitude DOUBLE PRECISION,
  check_out_longitude DOUBLE PRECISION,
  check_out_distance_m DOUBLE PRECISION,
  check_in_device_info TEXT,
  check_out_device_info TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gps_logs (
  gps_log_id BIGSERIAL PRIMARY KEY,
  visit_id BIGINT NOT NULL REFERENCES visits(visit_id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(user_id),
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  accuracy DOUBLE PRECISION,
  device_info TEXT,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE visits ADD COLUMN IF NOT EXISTS evv_status TEXT;
ALTER TABLE visits ADD COLUMN IF NOT EXISTS evv_notes TEXT;
ALTER TABLE visits ADD COLUMN IF NOT EXISTS check_in_distance_m DOUBLE PRECISION;
ALTER TABLE visits ADD COLUMN IF NOT EXISTS check_out_distance_m DOUBLE PRECISION;

CREATE TABLE IF NOT EXISTS alerts (
  alert_id BIGSERIAL PRIMARY KEY,
  visit_id BIGINT REFERENCES visits(visit_id) ON DELETE SET NULL,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  description TEXT NOT NULL,
  evidence_data JSONB,
  is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
  resolved_by BIGINT REFERENCES users(user_id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  audit_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(user_id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id BIGINT,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS schedules_caregiver_start_idx ON schedules (caregiver_id, scheduled_start);
CREATE INDEX IF NOT EXISTS visits_status_idx ON visits (status);
CREATE INDEX IF NOT EXISTS gps_logs_visit_captured_idx ON gps_logs (visit_id, captured_at);
CREATE INDEX IF NOT EXISTS alerts_created_resolved_idx ON alerts (created_at DESC, is_resolved);
CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs (created_at DESC);
