import { haversineDistance } from '../utils/haversine'

const DEMO_MODE_KEY = 'demo_mode'
const DEMO_STATE_KEY = 'evv_demo_state_v2'
const GEOFENCE_RADIUS_M = 100
const MAX_ACCURACY_M = 500

export const DEMO_USERS = {
  admin: {
    id: 1,
    name: 'Dawit Mekonnen',
    full_name: 'Dawit Mekonnen',
    email: 'admin@evv.demo',
    role: 'admin',
  },
  caregiver: {
    id: 2,
    name: 'Selamawit Tadesse',
    full_name: 'Selamawit Tadesse',
    email: 'caregiver@evv.demo',
    role: 'caregiver',
  },
}

function isoDateOffset(daysOffset = 0) {
  const date = new Date(Date.now() + daysOffset * 86400000)
  return date.toISOString().split('T')[0]
}

function buildInitialState() {
  const today = isoDateOffset(0)
  const yesterday = isoDateOffset(-1)
  const tomorrow = isoDateOffset(1)

  const clients = [
    {
      id: 1,
      client_id: 1,
      first_name: 'Almaz',
      last_name: 'Tesfaye',
      name: 'Almaz Tesfaye',
      address: 'Bole Sub-City, Woreda 03, Addis Ababa',
      phone: '+251 91 123 4567',
      latitude: 8.9974,
      longitude: 38.7868,
    },
    {
      id: 2,
      client_id: 2,
      first_name: 'Kebede',
      last_name: 'Worku',
      name: 'Kebede Worku',
      address: 'Kazanchis, Kirkos Sub-City, Addis Ababa',
      phone: '+251 91 234 5678',
      latitude: 9.0167,
      longitude: 38.7636,
    },
    {
      id: 3,
      client_id: 3,
      first_name: 'Mulugeta',
      last_name: 'Haile',
      name: 'Mulugeta Haile',
      address: 'Piassa, Arada Sub-City, Addis Ababa',
      phone: '+251 91 345 6789',
      latitude: 9.0331,
      longitude: 38.7501,
    },
    {
      id: 4,
      client_id: 4,
      first_name: 'Frehiwot',
      last_name: 'Girma',
      name: 'Frehiwot Girma',
      address: 'Sarbet, Lideta Sub-City, Addis Ababa',
      phone: '+251 91 456 7890',
      latitude: 8.999,
      longitude: 38.7392,
    },
  ]

  const caregivers = [
    {
      id: 2,
      full_name: 'Selamawit Tadesse',
      name: 'Selamawit Tadesse',
      email: 'caregiver@evv.demo',
      phone: '+251 91 555 0142',
      role: 'caregiver',
      is_active: true,
    },
    {
      id: 3,
      full_name: 'Yonas Bekele',
      name: 'Yonas Bekele',
      email: 'yonas.bekele@evv.demo',
      phone: '+251 91 555 0155',
      role: 'caregiver',
      is_active: true,
    },
    {
      id: 4,
      full_name: 'Tigist Alemu',
      name: 'Tigist Alemu',
      email: 'tigist.alemu@evv.demo',
      phone: '+251 91 555 0178',
      role: 'caregiver',
      is_active: true,
    },
  ]

  const schedules = [
    {
      id: 101,
      visit_id: 101,
      schedule_id: 101,
      caregiver_id: 2,
      caregiver_name: 'Selamawit Tadesse',
      client_id: 1,
      client_name: 'Almaz Tesfaye',
      client_address: 'Bole Sub-City, Woreda 03, Addis Ababa',
      client_latitude: 8.9974,
      client_longitude: 38.7868,
      visit_date: today,
      start_time: '10:00',
      end_time: '11:00',
      status: 'pending',
      visit_status: 'pending',
      evv_status: null,
      evv_notes: null,
      checkin_lat: null,
      checkin_lng: null,
      checkin_time: null,
      checkout_time: null,
      check_in_distance_m: null,
      check_out_distance_m: null,
      duration_mins: null,
      created_at: `${today}T08:00:00.000Z`,
    },
    {
      id: 102,
      visit_id: 102,
      schedule_id: 102,
      caregiver_id: 3,
      caregiver_name: 'Yonas Bekele',
      client_id: 2,
      client_name: 'Kebede Worku',
      client_address: 'Kazanchis, Kirkos Sub-City, Addis Ababa',
      client_latitude: 9.0167,
      client_longitude: 38.7636,
      visit_date: today,
      start_time: '09:30',
      end_time: '11:00',
      status: 'active',
      visit_status: 'active',
      evv_status: 'approved',
      evv_notes: 'Check-in verified 24m from client address (±10m accuracy).',
      checkin_lat: 9.0169,
      checkin_lng: 38.7637,
      checkin_time: '09:31',
      check_in_time: `${today}T09:31:00.000Z`,
      checkout_time: null,
      check_in_distance_m: 24,
      check_out_distance_m: null,
      duration_mins: null,
      created_at: `${today}T09:31:00.000Z`,
    },
    {
      id: 103,
      visit_id: 103,
      schedule_id: 103,
      caregiver_id: 4,
      caregiver_name: 'Tigist Alemu',
      client_id: 4,
      client_name: 'Frehiwot Girma',
      client_address: 'Sarbet, Lideta Sub-City, Addis Ababa',
      client_latitude: 8.999,
      client_longitude: 38.7392,
      visit_date: today,
      start_time: '11:00',
      end_time: '12:30',
      status: 'active',
      visit_status: 'active',
      evv_status: 'approved',
      evv_notes: 'Check-in verified 18m from client address (±8m accuracy).',
      checkin_lat: 8.9991,
      checkin_lng: 38.7393,
      checkin_time: '11:02',
      check_in_time: `${today}T11:02:00.000Z`,
      checkout_time: null,
      check_in_distance_m: 18,
      check_out_distance_m: null,
      duration_mins: null,
      created_at: `${today}T11:02:00.000Z`,
    },
    {
      id: 104,
      visit_id: 104,
      schedule_id: 104,
      caregiver_id: 2,
      caregiver_name: 'Selamawit Tadesse',
      client_id: 3,
      client_name: 'Mulugeta Haile',
      client_address: 'Piassa, Arada Sub-City, Addis Ababa',
      client_latitude: 9.0331,
      client_longitude: 38.7501,
      visit_date: today,
      start_time: '08:00',
      end_time: '09:00',
      status: 'completed',
      visit_status: 'completed',
      evv_status: 'approved',
      evv_notes: 'All 5 EVV checks passed (32m from address, same device, 62 min).',
      checkin_lat: 9.0333,
      checkin_lng: 38.7502,
      checkin_time: '07:59',
      check_in_time: `${today}T07:59:00.000Z`,
      checkout_time: '09:01',
      check_out_time: `${today}T09:01:00.000Z`,
      check_in_distance_m: 32,
      check_out_distance_m: 29,
      duration_mins: 62,
      created_at: `${today}T07:59:00.000Z`,
    },
    {
      id: 105,
      visit_id: 105,
      schedule_id: 105,
      caregiver_id: 3,
      caregiver_name: 'Yonas Bekele',
      client_id: 1,
      client_name: 'Almaz Tesfaye',
      client_address: 'Bole Sub-City, Woreda 03, Addis Ababa',
      client_latitude: 8.9974,
      client_longitude: 38.7868,
      visit_date: yesterday,
      start_time: '14:00',
      end_time: '15:00',
      status: 'fraud_suspected',
      visit_status: 'fraud_suspected',
      evv_status: 'warning',
      evv_notes: 'Visit ended after 24 min (below 70% of scheduled 60 min).',
      checkin_lat: 8.9975,
      checkin_lng: 38.7867,
      checkin_time: '14:03',
      check_in_time: `${yesterday}T14:03:00.000Z`,
      checkout_time: '14:27',
      check_out_time: `${yesterday}T14:27:00.000Z`,
      check_in_distance_m: 15,
      check_out_distance_m: 19,
      duration_mins: 24,
      created_at: `${yesterday}T14:03:00.000Z`,
    },
    {
      id: 106,
      visit_id: 106,
      schedule_id: 106,
      caregiver_id: 2,
      caregiver_name: 'Selamawit Tadesse',
      client_id: 4,
      client_name: 'Frehiwot Girma',
      client_address: 'Sarbet, Lideta Sub-City, Addis Ababa',
      client_latitude: 8.999,
      client_longitude: 38.7392,
      visit_date: tomorrow,
      start_time: '13:00',
      end_time: '14:00',
      status: 'pending',
      visit_status: 'pending',
      evv_status: null,
      evv_notes: null,
      checkin_lat: null,
      checkin_lng: null,
      checkin_time: null,
      checkout_time: null,
      check_in_distance_m: null,
      check_out_distance_m: null,
      duration_mins: null,
      created_at: `${today}T08:00:00.000Z`,
    },
  ]

  const alerts = [
    {
      id: 1,
      alert_type: 'short_duration',
      type: 'short_duration',
      severity: 'medium',
      message: 'Short visit duration (24 min of 60 min scheduled) at Almaz Tesfaye.',
      caregiver_name: 'Yonas Bekele',
      created_at: `${yesterday} 14:27`,
      resolved: false,
      is_resolved: false,
    },
    {
      id: 2,
      alert_type: 'geofence_violation',
      type: 'geofence_violation',
      severity: 'high',
      message: 'Check-in attempt recorded 245m away from Kebede Worku (100m limit).',
      caregiver_name: 'Tigist Alemu',
      created_at: `${today} 09:12`,
      resolved: false,
      is_resolved: false,
    },
    {
      id: 3,
      alert_type: 'device_mismatch',
      type: 'device_mismatch',
      severity: 'medium',
      message: 'Check-out device signature differed from check-in device.',
      caregiver_name: 'Selamawit Tadesse',
      created_at: `${yesterday} 11:05`,
      resolved: true,
      is_resolved: true,
    },
  ]

  return {
    nextId: 200,
    clients,
    caregivers,
    schedules,
    alerts,
  }
}

function loadState() {
  try {
    const raw = window.sessionStorage.getItem(DEMO_STATE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage parse failures and fall back to fresh state
  }
  const fresh = buildInitialState()
  saveState(fresh)
  return fresh
}

function saveState(state) {
  try {
    window.sessionStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function isDemoSession() {
  return typeof window !== 'undefined' && window.localStorage.getItem(DEMO_MODE_KEY) === 'true'
}

export function startDemoSession(role = 'admin') {
  const user = DEMO_USERS[role] || DEMO_USERS.admin
  window.localStorage.setItem(DEMO_MODE_KEY, 'true')
  window.localStorage.setItem('token', 'demo-token')
  window.localStorage.setItem('user', JSON.stringify(user))
  loadState()
  return user
}

export function exitDemoSession() {
  window.localStorage.removeItem(DEMO_MODE_KEY)
  window.localStorage.removeItem('token')
  window.localStorage.removeItem('user')
}

export function resetDemoData() {
  const fresh = buildInitialState()
  saveState(fresh)
  return fresh
}

function response(config, data, status = 200) {
  return {
    data,
    status,
    statusText: status === 200 ? 'OK' : 'Created',
    headers: {},
    config,
  }
}

function reject(config, message, status = 400) {
  const err = new Error(message)
  err.config = config
  err.response = { status, data: { message } }
  return Promise.reject(err)
}

function parseBody(data) {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function currentTimeHHMM() {
  return new Date().toTimeString().slice(0, 5)
}

export async function handleDemoRequest(config) {
  const state = loadState()
  const method = (config.method || 'get').toLowerCase()
  const rawUrl = (config.url || '').split('?')[0]
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`
  const body = parseBody(config.data)
  const params = config.params || {}

  // Clients
  if (path === '/clients' && method === 'get') {
    return response(config, { clients: state.clients })
  }
  if (path.match(/^\/clients\/\d+$/) && method === 'get') {
    const id = Number(path.split('/').pop())
    const client = state.clients.find((c) => c.id === id)
    if (!client) return reject(config, 'Client not found', 404)
    return response(config, { client })
  }
  if (path === '/clients' && method === 'post') {
    const id = state.nextId++
    const name = [body.first_name, body.last_name].filter(Boolean).join(' ').trim() || 'New Client'
    const client = {
      id,
      client_id: id,
      first_name: body.first_name || name.split(' ')[0] || '',
      last_name: body.last_name || name.split(' ').slice(1).join(' '),
      name,
      address: body.address || '',
      phone: body.phone || '',
      latitude: Number(body.latitude) || 9.0192,
      longitude: Number(body.longitude) || 38.7525,
    }
    state.clients.unshift(client)
    saveState(state)
    return response(config, { client }, 201)
  }
  if (path.match(/^\/clients\/\d+$/) && method === 'put') {
    const id = Number(path.split('/').pop())
    const idx = state.clients.findIndex((c) => c.id === id)
    if (idx === -1) return reject(config, 'Client not found', 404)
    const updated = {
      ...state.clients[idx],
      ...body,
      name: [body.first_name, body.last_name].filter(Boolean).join(' ').trim() || state.clients[idx].name,
      latitude: body.latitude !== undefined ? Number(body.latitude) : state.clients[idx].latitude,
      longitude: body.longitude !== undefined ? Number(body.longitude) : state.clients[idx].longitude,
    }
    state.clients[idx] = updated
    saveState(state)
    return response(config, { client: updated })
  }
  if (path.match(/^\/clients\/\d+$/) && method === 'delete') {
    const id = Number(path.split('/').pop())
    state.clients = state.clients.filter((c) => c.id !== id)
    saveState(state)
    return response(config, { message: 'Client deleted' })
  }

  // Caregivers & Auth Register
  if (path === '/users/caregivers' && method === 'get') {
    return response(config, { caregivers: state.caregivers })
  }
  if (path === '/auth/register' && method === 'post') {
    const id = state.nextId++
    const caregiver = {
      id,
      full_name: body.full_name || 'New Caregiver',
      name: body.full_name || 'New Caregiver',
      email: body.email || `caregiver${id}@evv.demo`,
      phone: body.phone || '',
      role: body.role || 'caregiver',
      is_active: true,
    }
    state.caregivers.unshift(caregiver)
    saveState(state)
    return response(config, { user: caregiver }, 201)
  }
  if (path.match(/^\/users\/caregivers\/\d+$/) && method === 'put') {
    const id = Number(path.split('/').pop())
    const idx = state.caregivers.findIndex((cg) => cg.id === id)
    if (idx === -1) return reject(config, 'Caregiver not found', 404)
    const updated = {
      ...state.caregivers[idx],
      ...body,
      name: body.full_name || state.caregivers[idx].name,
    }
    state.caregivers[idx] = updated
    saveState(state)
    return response(config, { caregiver: updated })
  }
  if (path.match(/^\/users\/caregivers\/\d+$/) && method === 'delete') {
    const id = Number(path.split('/').pop())
    state.caregivers = state.caregivers.filter((cg) => cg.id !== id)
    saveState(state)
    return response(config, { message: 'Caregiver deleted' })
  }

  // Schedules
  if (path === '/schedules/admin' && method === 'get') {
    return response(config, { schedules: state.schedules })
  }
  if (path.match(/^\/schedules\/caregiver\/\d+$/) && method === 'get') {
    const caregiverId = Number(path.split('/').pop())
    const schedules = state.schedules.filter((s) => Number(s.caregiver_id) === caregiverId)
    return response(config, { schedules })
  }
  if (path === '/schedules' && method === 'post') {
    const id = state.nextId++
    const caregiver = state.caregivers.find((cg) => cg.id === Number(body.caregiver_id))
    const client = state.clients.find((c) => c.id === Number(body.client_id))
    if (!caregiver || !client) return reject(config, 'Invalid caregiver or client', 400)
    const schedule = {
      id,
      visit_id: id,
      schedule_id: id,
      caregiver_id: caregiver.id,
      caregiver_name: caregiver.full_name,
      client_id: client.id,
      client_name: client.name,
      client_address: client.address,
      client_latitude: client.latitude,
      client_longitude: client.longitude,
      visit_date: body.visit_date,
      start_time: body.start_time,
      end_time: body.end_time,
      status: 'pending',
      visit_status: 'pending',
      evv_status: null,
      evv_notes: null,
      checkin_lat: null,
      checkin_lng: null,
      checkin_time: null,
      checkout_time: null,
      check_in_distance_m: null,
      check_out_distance_m: null,
      duration_mins: null,
      created_at: new Date().toISOString(),
    }
    state.schedules.unshift(schedule)
    saveState(state)
    return response(config, { schedule }, 201)
  }
  if (path.match(/^\/schedules\/\d+$/) && method === 'delete') {
    const id = Number(path.split('/').pop())
    state.schedules = state.schedules.filter((s) => s.id !== id)
    saveState(state)
    return response(config, { message: 'Schedule deleted' })
  }

  // Visits
  if (path === '/visits/all' && method === 'get') {
    return response(config, { visits: state.schedules })
  }
  if (path === '/visits/active' && method === 'get') {
    const active = state.schedules.filter((v) => v.status === 'active' || v.status === 'in_progress')
    return response(config, { visits: active })
  }
  if (path.match(/^\/visits\/\d+$/) && method === 'get') {
    const id = Number(path.split('/').pop())
    const visit = state.schedules.find((v) => v.id === id || v.visit_id === id || v.schedule_id === id)
    if (!visit) return reject(config, 'Visit not found', 404)
    return response(config, { visit })
  }
  if (path.match(/^\/visits\/\d+\/checkin$/) && method === 'post') {
    const id = Number(path.split('/')[2])
    const idx = state.schedules.findIndex((v) => v.id === id || v.visit_id === id)
    if (idx === -1) return reject(config, 'Visit not found', 404)

    const visit = state.schedules[idx]
    const lat = Number(body.lat)
    const lng = Number(body.lng)
    const accuracy = Number(body.accuracy || 10)

    if (accuracy > MAX_ACCURACY_M) {
      state.alerts.unshift({
        id: state.nextId++,
        alert_type: 'poor_gps_accuracy',
        type: 'poor_gps_accuracy',
        severity: 'critical',
        message: `GPS accuracy too weak (±${Math.round(accuracy)}m) at ${visit.client_name}.`,
        caregiver_name: visit.caregiver_name,
        created_at: `${isoDateOffset(0)} ${currentTimeHHMM()}`,
        resolved: false,
        is_resolved: false,
      })
      saveState(state)
      return reject(config, `GPS accuracy (±${Math.round(accuracy)}m) exceeds ${MAX_ACCURACY_M}m limit.`, 400)
    }

    const distance = Math.round(haversineDistance(lat, lng, Number(visit.client_latitude), Number(visit.client_longitude)))
    if (distance > GEOFENCE_RADIUS_M) {
      state.alerts.unshift({
        id: state.nextId++,
        alert_type: 'geofence_violation',
        type: 'geofence_violation',
        severity: 'high',
        message: `Check-in rejected: ${distance}m away from ${visit.client_name} (${GEOFENCE_RADIUS_M}m limit).`,
        caregiver_name: visit.caregiver_name,
        created_at: `${isoDateOffset(0)} ${currentTimeHHMM()}`,
        resolved: false,
        is_resolved: false,
      })
      saveState(state)
      return reject(config, `You are ${distance}m from the client. Must be within ${GEOFENCE_RADIUS_M}m.`, 400)
    }

    const updated = {
      ...visit,
      status: 'active',
      visit_status: 'active',
      evv_status: 'approved',
      evv_notes: `Check-in verified ${distance}m from client address (±${Math.round(accuracy)}m accuracy).`,
      checkin_lat: lat,
      checkin_lng: lng,
      checkin_time: currentTimeHHMM(),
      check_in_time: new Date().toISOString(),
      check_in_distance_m: distance,
    }
    state.schedules[idx] = updated
    saveState(state)
    return response(config, { visit: updated })
  }
  if (path.match(/^\/visits\/\d+\/checkout$/) && method === 'post') {
    const id = Number(path.split('/')[2])
    const idx = state.schedules.findIndex((v) => v.id === id || v.visit_id === id)
    if (idx === -1) return reject(config, 'Visit not found', 404)

    const visit = state.schedules[idx]
    const lat = Number(body.lat ?? visit.client_latitude)
    const lng = Number(body.lng ?? visit.client_longitude)
    const distance = Math.round(haversineDistance(lat, lng, Number(visit.client_latitude), Number(visit.client_longitude)))
    const checkInMs = visit.check_in_time ? new Date(visit.check_in_time).getTime() : Date.now() - 45 * 60000
    const durationMins = Math.max(1, Math.round((Date.now() - checkInMs) / 60000))

    const updated = {
      ...visit,
      status: 'completed',
      visit_status: 'completed',
      evv_status: 'approved',
      evv_notes: `All 5 EVV checks passed (${distance}m at check-out, same device).`,
      checkout_time: currentTimeHHMM(),
      check_out_time: new Date().toISOString(),
      check_out_distance_m: distance,
      duration_mins: durationMins,
    }
    state.schedules[idx] = updated
    saveState(state)
    return response(config, { visit: updated })
  }

  // Alerts
  if (path === '/alerts' && method === 'get') {
    return response(config, { alerts: state.alerts })
  }
  if (path.match(/^\/alerts\/\d+\/resolve$/) && method === 'patch') {
    const id = Number(path.split('/')[2])
    const idx = state.alerts.findIndex((a) => a.id === id)
    if (idx === -1) return reject(config, 'Alert not found', 404)
    state.alerts[idx] = { ...state.alerts[idx], resolved: true, is_resolved: true }
    saveState(state)
    return response(config, { alert: state.alerts[idx] })
  }

  // Reports
  if (path === '/alerts/reports/visits' && method === 'get') {
    const from = params.from || '0000-00-00'
    const to = params.to || '9999-12-31'
    const rows = state.schedules
      .filter((v) => v.visit_date >= from && v.visit_date <= to)
      .map((v) => ({
        caregiver_name: v.caregiver_name,
        client_name: v.client_name,
        visit_date: v.visit_date,
        checkin_time: v.checkin_time || '—',
        checkout_time: v.checkout_time || '—',
        duration_mins: v.duration_mins ?? '—',
        status: v.status,
      }))
    return response(config, rows)
  }
  if (path === '/alerts/reports/fraud' && method === 'get') {
    const rows = state.alerts.map((a) => ({
      caregiver_name: a.caregiver_name,
      alert_type: a.alert_type,
      message: a.message,
      created_at: a.created_at,
    }))
    return response(config, rows)
  }
  if (path === '/alerts/reports/attendance' && method === 'get') {
    const rows = state.caregivers.map((cg) => {
      const cgVisits = state.schedules.filter((v) => Number(v.caregiver_id) === cg.id)
      const completed = cgVisits.filter((v) => v.status === 'completed').length
      const missed = cgVisits.filter((v) => v.status === 'missed').length
      const durations = cgVisits.map((v) => v.duration_mins).filter((d) => typeof d === 'number')
      const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0
      return {
        caregiver_name: cg.full_name,
        total_visits: cgVisits.length,
        completed,
        missed,
        avg_duration: avg,
      }
    })
    return response(config, rows)
  }

  return reject(config, `Demo endpoint not implemented: ${method.toUpperCase()} ${path}`, 404)
}
