const fs = require('fs')
const path = require('path')
const bcrypt = require('bcryptjs')
const pool = require('../db')

const demoAdmin = { name: 'Morgan Admin', email: 'admin@evv.demo', password: 'DemoAdmin!123', role: 'admin' }
const demoCaregiver = { name: 'Taylor Caregiver', email: 'caregiver@evv.demo', password: 'DemoCare!123', role: 'caregiver' }

async function upsertUser(user) {
  const passwordHash = await bcrypt.hash(user.password, 10)
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, $4, TRUE)
     ON CONFLICT (email) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       password_hash = EXCLUDED.password_hash,
       role = EXCLUDED.role,
       is_active = TRUE
     RETURNING user_id`,
    [user.name, user.email, passwordHash, user.role]
  )
  return result.rows[0].user_id
}

async function getOrCreateClient(firstName, lastName, address, latitude, longitude) {
  const found = await pool.query(
    'SELECT client_id FROM clients WHERE first_name = $1 AND last_name = $2 AND address = $3 LIMIT 1',
    [firstName, lastName, address]
  )
  if (found.rows.length) return found.rows[0].client_id
  const created = await pool.query(
    `INSERT INTO clients (first_name, last_name, address, latitude, longitude, is_active)
     VALUES ($1, $2, $3, $4, $5, TRUE) RETURNING client_id`,
    [firstName, lastName, address, latitude, longitude]
  )
  return created.rows[0].client_id
}

async function getOrCreateFixtureVisit({ caregiverId, clientId, key, startOffset, endOffset, visitStatus }) {
  const note = `EVV demo fixture: ${key}`
  const found = await pool.query(
    `SELECT s.schedule_id, v.visit_id
       FROM schedules s JOIN visits v ON v.schedule_id = s.schedule_id
      WHERE s.caregiver_id = $1 AND s.client_id = $2 AND s.notes = $3 LIMIT 1`,
    [caregiverId, clientId, note]
  )

  if (found.rows.length) return found.rows[0]

  const schedule = await pool.query(
    `INSERT INTO schedules (caregiver_id, client_id, scheduled_start, scheduled_end, status, notes)
     VALUES ($1, $2, NOW() + ($3::double precision * INTERVAL '1 hour'), NOW() + ($4::double precision * INTERVAL '1 hour'), $5, $6)
     RETURNING schedule_id`,
    [caregiverId, clientId, startOffset, endOffset, visitStatus === 'pending' ? 'pending' : 'completed', note]
  )
  const visit = await pool.query(
    `INSERT INTO visits (schedule_id, caregiver_id, client_id, status)
     VALUES ($1, $2, $3, $4) RETURNING visit_id`,
    [schedule.rows[0].schedule_id, caregiverId, clientId, visitStatus]
  )
  return { schedule_id: schedule.rows[0].schedule_id, visit_id: visit.rows[0].visit_id }
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed demo records when NODE_ENV=production.')
  }
  if (process.env.ALLOW_DEMO_SEED !== 'true') {
    throw new Error('Set ALLOW_DEMO_SEED=true in your local server/.env before creating demo records.')
  }

  const schema = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8')
  await pool.query(schema)

  const adminId = await upsertUser(demoAdmin)
  const caregiverId = await upsertUser(demoCaregiver)
  const clientId = await getOrCreateClient(
    'Jordan', 'Sample', '100 Demo Lane, Sample City', 37.7749, -122.4194
  )
  const secondClientId = await getOrCreateClient(
    'Riley', 'Example', '25 Test Avenue, Sample City', 37.7849, -122.4094
  )

  const completed = await getOrCreateFixtureVisit({
    caregiverId, clientId, key: 'completed visit', startOffset: -50, endOffset: -49, visitStatus: 'completed'
  })
  const flagged = await getOrCreateFixtureVisit({
    caregiverId, clientId: secondClientId, key: 'flagged visit', startOffset: -26, endOffset: -25, visitStatus: 'fraud_suspected'
  })
  const pending = await getOrCreateFixtureVisit({
    caregiverId, clientId, key: 'check-in walkthrough', startOffset: 1, endOffset: 2, visitStatus: 'pending'
  })

  await pool.query(
    `UPDATE schedules SET scheduled_start = NOW() - INTERVAL '50 hours', scheduled_end = NOW() - INTERVAL '49 hours', status = 'completed'
     WHERE schedule_id = $1`,
    [completed.schedule_id]
  )
  await pool.query(
    `UPDATE schedules SET scheduled_start = NOW() - INTERVAL '26 hours', scheduled_end = NOW() - INTERVAL '25 hours', status = 'completed'
     WHERE schedule_id = $1`,
    [flagged.schedule_id]
  )
  await pool.query(
    `UPDATE schedules SET scheduled_start = NOW() + INTERVAL '1 hour', scheduled_end = NOW() + INTERVAL '2 hours', status = 'pending'
     WHERE schedule_id = $1`,
    [pending.schedule_id]
  )

  await pool.query(
    `UPDATE visits SET
       check_in_time = NOW() - INTERVAL '49 hours',
       check_out_time = NOW() - INTERVAL '48 hours',
       check_in_latitude = 37.7749, check_in_longitude = -122.4194,
       check_out_latitude = 37.7749, check_out_longitude = -122.4194,
       check_in_distance_m = 0, check_out_distance_m = 0,
       check_in_device_info = 'EVV Demo Browser', check_out_device_info = 'EVV Demo Browser',
       evv_status = 'approved', evv_notes = NULL
     WHERE visit_id = $1`,
    [completed.visit_id]
  )
  await pool.query(
    `UPDATE visits SET
       check_in_time = NOW() - INTERVAL '25 hours',
       check_out_time = NOW() - INTERVAL '24 hours',
       check_in_latitude = 37.7749, check_in_longitude = -122.4194,
       check_out_latitude = 37.7849, check_out_longitude = -122.4094,
       check_in_distance_m = 0, check_out_distance_m = 1400,
       check_in_device_info = 'EVV Demo Browser', check_out_device_info = 'EVV Demo Browser',
       evv_status = 'rejected', evv_notes = 'Sample visit ended outside the configured geofence.'
     WHERE visit_id = $1`,
    [flagged.visit_id]
  )

  await pool.query(
    `UPDATE visits SET status = 'pending', check_in_time = NULL, check_out_time = NULL,
       check_in_latitude = NULL, check_in_longitude = NULL, check_out_latitude = NULL,
       check_out_longitude = NULL, check_in_distance_m = NULL, check_out_distance_m = NULL,
       check_in_device_info = NULL, check_out_device_info = NULL,
       evv_status = NULL, evv_notes = NULL
     WHERE visit_id = $1`,
    [pending.visit_id]
  )
  await pool.query('DELETE FROM gps_logs WHERE visit_id IN ($1, $2)', [completed.visit_id, flagged.visit_id])
  await pool.query(
    `INSERT INTO gps_logs (visit_id, user_id, latitude, longitude, accuracy, device_info, captured_at)
     VALUES ($1, $3, 37.7749, -122.4194, 8, 'EVV Demo Browser', NOW() - INTERVAL '49 hours'),
            ($1, $3, 37.7749, -122.4194, 8, 'EVV Demo Browser', NOW() - INTERVAL '48 hours'),
            ($2, $3, 37.7749, -122.4194, 8, 'EVV Demo Browser', NOW() - INTERVAL '25 hours'),
            ($2, $3, 37.7849, -122.4094, 8, 'EVV Demo Browser', NOW() - INTERVAL '24 hours')`,
    [completed.visit_id, flagged.visit_id, caregiverId]
  )

  const seededAlert = await pool.query(
    `SELECT alert_id FROM alerts WHERE visit_id = $1 AND alert_type = 'location_mismatch' LIMIT 1`,
    [flagged.visit_id]
  )
  if (!seededAlert.rows.length) {
    await pool.query(
      `INSERT INTO alerts (visit_id, alert_type, severity, description, evidence_data)
       VALUES ($1, 'location_mismatch', 'high',
         'Demo alert: sample visit ended outside the configured geofence.',
         '{"demo":true,"distance_meters":1240,"allowed_radius_meters":100}'::jsonb)`,
      [flagged.visit_id]
    )
  } else {
    await pool.query(
      `UPDATE alerts SET is_resolved = FALSE, resolved_by = NULL, resolved_at = NULL,
         created_at = NOW(), description = 'Demo alert: sample visit ended outside the configured geofence.'
       WHERE alert_id = $1`,
      [seededAlert.rows[0].alert_id]
    )
  }

  const summary = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM clients WHERE is_active) AS clients,
       (SELECT COUNT(*) FROM schedules WHERE caregiver_id = $1) AS schedules,
       (SELECT COUNT(*) FROM visits WHERE caregiver_id = $1) AS visits,
       (SELECT COUNT(*) FROM alerts WHERE visit_id = $2) AS sample_alerts`,
    [caregiverId, flagged.visit_id]
  )
  console.log('Demo data is ready:', summary.rows[0])
  console.log(`Admin: ${demoAdmin.email} / ${demoAdmin.password}`)
  console.log(`Caregiver: ${demoCaregiver.email} / ${demoCaregiver.password}`)
}

seed()
  .catch((error) => {
    console.error('Demo seed failed:', error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
