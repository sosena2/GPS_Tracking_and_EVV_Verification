import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Clock, CheckCircle, MapPin, ShieldCheck } from 'lucide-react'
import { getCaregiverSchedules } from '../../services/api'
import useAuth from '../../hooks/useAuth'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Button from '../../components/ui/Button'
import InlineError from '../../components/ui/InlineError'

export default function CaregiverDashboard() {
  const { user } = useAuth()
  const navigate              = useNavigate()
  const [visits,  setVisits]  = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const { data } = await getCaregiverSchedules(user?.id)
        const schedules = Array.isArray(data)
          ? data
          : Array.isArray(data?.schedules)
            ? data.schedules
            : Array.isArray(data?.data?.schedules)
              ? data.data.schedules
              : []

        if (!cancelled) setVisits(schedules)
        if (!cancelled) setLoadError('')
      } catch (err) {
        console.error('Failed to load visits:', err)
        if (!cancelled) setLoadError(err.response?.data?.message || 'Could not load your visits. Check the API connection and try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (user?.id) load()

    return () => {
      cancelled = true
    }
  }, [user?.id])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  const getDisplayStatus = (visit) => {
    const status = visit.visit_status || visit.status
    return status === 'in_progress' ? 'active' : status
  }

  const today     = visits.filter(v => v.visit_date === new Date().toISOString().split('T')[0])
  const upcoming  = visits.filter(v => v.visit_date >  new Date().toISOString().split('T')[0])
  const completed = visits.filter(v => v.status === 'completed')

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary-500/30 bg-primary-500/10 px-2.5 py-0.5 text-xs font-medium text-primary-300">
            <ShieldCheck size={13} />
            EVV Field Portal
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">Good day, {user.name?.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-gray-400">Your assigned home-care visits and GPS check-ins</p>
        </div>
      </div>

      {loadError && <InlineError message={loadError} onRetry={() => { setLoading(true); window.location.reload() }} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: CalendarDays, label: "Today's Visits", hint: 'Scheduled for today', value: today.length,     accent: 'border-blue-500/30 bg-blue-500/15 text-blue-400' },
          { icon: Clock,        label: 'Upcoming',       hint: 'Future shifts',       value: upcoming.length,  accent: 'border-amber-500/30 bg-amber-500/15 text-amber-400' },
          { icon: CheckCircle,  label: 'Completed',      hint: 'EVV verified',        value: completed.length, accent: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400' },
        ].map(({ icon: Icon, label, hint, value, accent }) => (
          <Card key={label} className="flex items-start justify-between gap-4 transition-colors hover:border-gray-700">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
              <p className="mt-1 text-xs text-gray-500">{hint}</p>
            </div>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accent}`}>
              <Icon size={20} />
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-white">Today&apos;s Schedule</h2>
          <span className="text-xs text-gray-400">{today.length} visit{today.length !== 1 ? 's' : ''}</span>
        </div>
        {today.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">No visits scheduled for today.</p>
        ) : (
          <div className="space-y-3">
            {today.map((visit) => (
              <div key={visit.id} className="flex flex-col gap-4 rounded-xl border border-gray-800 bg-gray-800 p-4 transition-colors hover:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary-500/30 bg-primary-500/15 text-primary-400">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{visit.client_name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{visit.client_address}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={12} />
                      {visit.start_time} — {visit.end_time}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Badge status={getDisplayStatus(visit) || 'pending'} />
                  <Button
                    variant={getDisplayStatus(visit) === 'completed' ? 'ghost' : 'primary'}
                    disabled={getDisplayStatus(visit) === 'completed'}
                    className="w-full sm:w-auto"
                    onClick={() => navigate(`/caregiver/visit/${visit.id}`)}
                  >
                    {getDisplayStatus(visit) === 'active' ? 'Check Out' : getDisplayStatus(visit) === 'completed' ? 'Done' : 'Check In'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {upcoming.length > 0 && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Upcoming Visits</h2>
            <span className="text-xs text-gray-400">{upcoming.length} scheduled</span>
          </div>
          <div className="space-y-2.5">
            {upcoming.map((visit) => (
              <div key={visit.id} className="flex flex-col gap-2 rounded-xl border border-gray-800 bg-gray-800 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-white text-sm">{visit.client_name}</p>
                  <p className="text-xs text-gray-400">{visit.client_address}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{visit.visit_date} · {visit.start_time} — {visit.end_time}</p>
                </div>
                <Badge status={getDisplayStatus(visit) || 'pending'} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
