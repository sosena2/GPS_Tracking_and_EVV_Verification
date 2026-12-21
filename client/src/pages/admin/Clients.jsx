import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Search, LocateFixed, MapPin } from 'lucide-react'
import { MapContainer, TileLayer, Marker, Circle, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { getClients, createClient, updateClient, deleteClient } from '../../services/api'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'
import toast from 'react-hot-toast'
import InlineError from '../../components/ui/InlineError'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const DEFAULT_COORDS = { latitude: '9.0192', longitude: '38.7525' }
const empty = { name: '', address: '', phone: '', ...DEFAULT_COORDS }

function MapPinSelector({ lat, lng, onSelect }) {
  const map = useMap()

  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], map.getZoom(), { animate: true })
    }
  }, [lat, lng, map])

  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng)
    },
  })

  return null
}

export default function Clients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form,    setForm]    = useState(empty)
  const [saving,  setSaving]  = useState(false)
  const [searchingAddress, setSearchingAddress] = useState(false)
  const [loadError, setLoadError] = useState('')

  const asArray = (value) => {
    if (Array.isArray(value)) return value
    if (Array.isArray(value?.clients)) return value.clients
    if (Array.isArray(value?.data?.clients)) return value.data.clients
    return []
  }

  const normalizeClient = (client) => {
    if (!client) return null

    const fullName = client.name || [client.first_name, client.last_name].filter(Boolean).join(' ').trim()

    return {
      ...client,
      id: client.id ?? client.client_id,
      name: fullName,
    }
  }

  const buildPayload = (values) => {
    const parts = values.name.trim().split(/\s+/).filter(Boolean)
    const first_name = parts.shift() || ''
    const last_name = parts.join(' ')

    return {
      first_name,
      last_name,
      address: values.address,
      phone: values.phone,
      latitude: values.latitude,
      longitude: values.longitude,
    }
  }

  const load = useCallback(async () => {
    try {
      const { data } = await getClients()
      setClients(asArray(data).map(normalizeClient))
      setLoadError('')
    } catch (err) {
      console.error('Failed to load clients:', err)
      setLoadError(err.response?.data?.message || 'Could not load clients. Check the API connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const fetchClients = async () => {
      try {
        const { data } = await getClients()
        if (active) {
          setClients(asArray(data).map(normalizeClient))
          setLoadError('')
        }
      } catch (err) {
        console.error('Failed to load clients:', err)
        if (active) setLoadError(err.response?.data?.message || 'Could not load clients. Check the API connection and try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchClients()

    return () => {
      active = false
    }
  }, [])

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true) }
  const openEdit   = (c) => {
    const normalized = normalizeClient(c)
    setEditing(normalized)
    setForm({
      name: normalized.name,
      address: normalized.address,
      phone: normalized.phone,
      latitude: normalized.latitude ?? DEFAULT_COORDS.latitude,
      longitude: normalized.longitude ?? DEFAULT_COORDS.longitude,
    })
    setModal(true)
  }

  const updateCoords = (lat, lng) => {
    setForm((current) => ({
      ...current,
      latitude: Number(lat).toFixed(6),
      longitude: Number(lng).toFixed(6),
    }))
  }

  const handleFindAddress = async () => {
    const query = form.address.trim()
    if (!query) {
      toast.error('Enter an address or neighborhood first')
      return
    }
    setSearchingAddress(true)
    try {
      const searchQuery = /ethiopia|addis/i.test(query) ? query : `${query}, Addis Ababa, Ethiopia`
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(searchQuery)}`
      )
      const results = await res.json()
      if (!Array.isArray(results) || results.length === 0) {
        toast.error('Location not found. Click directly on the map to set the pin.')
        return
      }
      updateCoords(Number(results[0].lat), Number(results[0].lon))
      toast.success('Pin moved to address')
    } catch {
      toast.error('Could not look up address. Click directly on the map instead.')
    } finally {
      setSearchingAddress(false)
    }
  }

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported in this browser')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateCoords(pos.coords.latitude, pos.coords.longitude)
        toast.success('Pinned to current GPS location')
      },
      () => {
        toast.error('Could not access GPS. Click directly on the map instead.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.address.trim()) {
      toast.error('Name and address are required')
      return
    }
    setSaving(true)
    try {
      const payload = buildPayload(form)

      if (editing) {
        const { data } = await updateClient(editing.id, payload)
        const saved = normalizeClient(data?.client)
        if (saved) {
          setClients((current) => current.map((client) => (client.id === saved.id ? saved : client)))
        }
        toast.success('Client updated')
      } else {
        const { data } = await createClient(payload)
        const saved = normalizeClient(data?.client)
        if (saved) {
          setClients((current) => [saved, ...current])
        }
        toast.success('Client created')
      }
      setModal(false)
      await load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving client')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this client?')) return
    try {
      await deleteClient(id)
      toast.success('Client deleted')
      load()
    } catch (err) {
      console.error('Delete error:', err)
      toast.error('Failed to delete')
    }
  }

  const parsedLat = Number.isFinite(Number(form.latitude)) ? Number(form.latitude) : Number(DEFAULT_COORDS.latitude)
  const parsedLng = Number.isFinite(Number(form.longitude)) ? Number(form.longitude) : Number(DEFAULT_COORDS.longitude)

  const columns = [
    { key: 'name',      label: 'Name' },
    { key: 'address',   label: 'Address' },
    { key: 'phone',     label: 'Phone' },
    { key: 'latitude',  label: 'Lat' },
    { key: 'longitude', label: 'Lng' },
    {
      key: 'actions', label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => openEdit(row)} className="text-gray-400 hover:text-white transition-colors"><Pencil size={15} /></button>
          <button onClick={() => handleDelete(row.id)} className="text-red-400 hover:text-red-300 transition-colors"><Trash2 size={15} /></button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Clients</h1>
          <p className="text-gray-400 text-sm mt-1">Manage client profiles and home geofence locations</p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto"><Plus size={16} /> Add Client</Button>
      </div>

      {loadError && <InlineError message={loadError} onRetry={() => { setLoading(true); void load() }} />}

      {!loadError && <Card className="p-0">
        <Table columns={columns} data={clients} loading={loading} />
      </Card>}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Client' : 'New Client'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Almaz Tesfaye"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+251 91 123 4567"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Address / Neighborhood</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Bole Sub-City, Addis Ababa"
                className="min-w-0 flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
              />
              <Button
                type="button"
                variant="outline"
                loading={searchingAddress}
                onClick={handleFindAddress}
                className="shrink-0 px-3"
                title="Find address on map"
              >
                <Search size={15} />
                <span className="hidden sm:inline">Find</span>
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400">
                <MapPin size={13} className="text-primary-400" />
                Click anywhere on the map to set the 100m geofence pin
              </span>
              <button
                type="button"
                onClick={handleUseCurrentGps}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary-400 hover:text-primary-300"
              >
                <LocateFixed size={13} />
                Use current GPS
              </button>
            </div>

            <div className="relative z-0 h-52 overflow-hidden rounded-xl border border-gray-700">
              <MapContainer center={[parsedLat, parsedLng]} zoom={14} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapPinSelector lat={parsedLat} lng={parsedLng} onSelect={updateCoords} />
                <Marker position={[parsedLat, parsedLng]} />
                <Circle
                  center={[parsedLat, parsedLng]}
                  radius={100}
                  pathOptions={{ color: '#167a57', fillColor: '#167a57', fillOpacity: 0.15 }}
                />
              </MapContainer>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setModal(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleSave}>
              {editing ? 'Save Changes' : 'Create Client'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
