import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import {
  Users, CalendarCheck, AlertTriangle, CheckCircle,
  MapPin, ArrowRight, Clock, ShieldCheck,
} from 'lucide-react'
import { getAllVisits, getActiveVisits, getAlerts } from '../../services/api'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import L from 'leaflet'
import InlineError from '../../components/ui/InlineError'
import 'leaflet/dist/leaflet.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function StatCard({ icon: Icon, label, hint, value, accent }) {
  return (
    <Card className="group relative overflow-hidden transition-colors hover:border-gray-700">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value ?? 0}</p>
          {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accent}`}>
          <Icon size={20} />
        </div>
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const [allVisits, setAllVisits] = useState([])
  const [activeVisits, setActiveVisits] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const toIsoDate = (value) => {
    if (!value) return null
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date.toISOString().split('T')[0]
  }

  const asArray = (value) => {
    if (Array.isArray(value)) return value
    if (Array.isArray(value?.visits)) return value.visits
    if (Array.isArray(value?.alerts)) return value.alerts
    if (Array.isArray(value?.data?.visits)) return value.data.visits
    if (Array.isArray(value?.data?.alerts)) return value.data.alerts
    return []
  }

  const fetchData = useCallback(async () => {
    try {
      const [all, active, a] = await Promise.all([getAllVisits(), getActiveVisits(), getAlerts()])
      setAllVisits(asArray(all.data))
      setActiveVisits(asArray(active.data))
      setAlerts(asArray(a.data))
      setLoadError('')
    } catch (err) {
      console.error('Dashboard fetch error:', err)
      setLoadError(err.response?.data?.message || 'Could not load dashboard data. Check the API connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      void fetchData()
    }, 0)
    const interval = window.setInterval(() => {
      void fetchData()
    }, 30000)

    return () => {
      window.clearTimeout(initialLoad)
      window.clearInterval(interval)
    }
  }, [fetchData])

  const activeVisitList = Array.isArray(activeVisits) ? activeVisits : []
  const allVisitList    = Array.isArray(allVisits) ? allVisits : []
  const alertList       = Array.isArray(alerts) ? alerts : []
  const activeCount     = activeVisitList.filter(v => v.status === 'active' || v.status === 'in_progress').length
  const todayString     = new Date().toISOString().split('T')[0]
  const completedCount  = allVisitList.filter((v) => {
    const completedAt = v.check_out_time || v.check_out_at || v.created_at
    const completedDate = toIsoDate(completedAt)
    return v.status === 'completed' && completedDate === todayString
  }).length
  const todaysVisits    = allVisitList.filter(v => v.visit_date === todayString)
  const alertCount      = alertList.filter(a => !(a.resolved ?? a.is_resolved)).length
  const mapCenter       = activeVisitList[0]?.checkin_lat
    ? [activeVisitList[0].checkin_lat, activeVisitList[0].checkin_lng]
    : [9.0192, 38.7525]

  if (loading) return (
    <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live Field Monitoring
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">Operations Dashboard</h1>
          <p className="mt-1 text-sm text-gray-400">Real-time GPS verification, active visits, and compliance alerts</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/schedules"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-800 px-3.5 py-2 text-xs font-semibold text-gray-200 transition hover:bg-gray-700 hover:text-white"
          >
            Manage Schedules
          </Link>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-500"
          >
            Export Reports
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {loadError && <InlineError message={loadError} onRetry={() => { setLoading(true); void fetchData() }} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Active Visits"
          hint="Currently checked in"
          value={activeCount}
          accent="border-blue-500/30 bg-blue-500/15 text-blue-400"
        />
        <StatCard
          icon={CheckCircle}
          label="Completed Today"
          hint="Verified check-outs"
          value={completedCount}
          accent="border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
        />
        <StatCard
          icon={AlertTriangle}
          label="Open Alerts"
          hint="Requires admin review"
          value={alertCount}
          accent="border-red-500/30 bg-red-500/15 text-red-400"
        />
        <StatCard
          icon={CalendarCheck}
          label="Total Visits"
          hint="Scheduled & historical"
          value={allVisitList.length}
          accent="border-primary-500/30 bg-primary-500/15 text-primary-400"
        />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500/15 text-primary-400">
              <MapPin size={16} />
            </div>
            <div>
              <h2 className="font-semibold text-white">GPS Activity Map</h2>
              <p className="text-xs text-gray-400">Live caregiver check-in locations</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            {activeCount} active in field
          </span>
        </div>
        <div className="relative z-0 h-[260px] sm:h-[340px] lg:h-[380px]">
          <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {activeVisitList.map((v, index) =>
              v.checkin_lat && (
                <Marker key={v.id || `${v.caregiver_name || 'visit'}-${index}`} position={[v.checkin_lat, v.checkin_lng]}>
                  <Popup>
                    <strong>{v.caregiver_name}</strong><br />
                    Client: {v.client_name}<br />
                    {v.client_address && (<>{v.client_address}<br /></>)}
                    Status: {v.status}
                  </Popup>
                </Marker>
              )
            )}
          </MapContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={17} className="text-primary-400" />
              <h2 className="font-semibold text-white">Today&apos;s Visits</h2>
            </div>
            <Link to="/admin/schedules" className="text-xs font-medium text-primary-400 hover:text-primary-300">
              View all →
            </Link>
          </div>
          {todaysVisits.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No visits scheduled for today.</p>
          ) : (
            <div className="space-y-2.5">
              {todaysVisits.slice(0, 5).map((visit) => (
                <div
                  key={visit.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-800 bg-gray-800 px-3.5 py-3 transition-colors hover:border-gray-700"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{visit.client_name}</p>
                    <p className="truncate text-xs text-gray-400">
                      {visit.caregiver_name} · {visit.start_time}–{visit.end_time}
                    </p>
                  </div>
                  <Badge status={visit.status || 'pending'} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-yellow-400" />
              <h2 className="font-semibold text-white">Recent Alerts</h2>
            </div>
            <Link to="/admin/alerts" className="text-xs font-medium text-primary-400 hover:text-primary-300">
              Review all →
            </Link>
          </div>
          {alerts.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No alerts at this time.</p>
          ) : (
            <div className="space-y-2.5">
              {alerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-wrap items-start gap-3 rounded-xl border border-gray-800 bg-gray-800 p-3 transition-colors hover:border-gray-700 sm:flex-nowrap"
                >
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-yellow-400" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white">{alert.message}</p>
                    <p className="mt-0.5 text-xs text-gray-400">{alert.caregiver_name} · {alert.created_at}</p>
                  </div>
                  <Badge status={alert.type || alert.alert_type} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
