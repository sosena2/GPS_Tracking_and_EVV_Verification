import { useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { RotateCcw, ArrowLeftRight, LogOut } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import { isDemoSession, resetDemoData } from '../../services/demoStore'
import Spinner from '../ui/Spinner'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import toast from 'react-hot-toast'

export default function ProtectedRoute({ role }) {
  const { user, loading, enterDemo, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [demoRefreshKey, setDemoRefreshKey] = useState(0)
  const inDemo = isDemoSession()

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gray-950">
      <Spinner size="lg" />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) {
    if (inDemo) {
      return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/caregiver/dashboard'} replace />
    }
    return <Navigate to="/login" replace />
  }

  const closeSidebar = () => setMobileSidebarOpen(false)
  const openSidebar = () => setMobileSidebarOpen(true)

  const handleSwitchRole = () => {
    const nextRole = user.role === 'admin' ? 'caregiver' : 'admin'
    enterDemo(nextRole)
    navigate(nextRole === 'admin' ? '/admin/dashboard' : '/caregiver/dashboard', { replace: true })
    toast.success(`Switched to ${nextRole === 'admin' ? 'Admin' : 'Caregiver'} portal`)
  }

  const handleResetDemo = () => {
    resetDemoData()
    setDemoRefreshKey((k) => k + 1)
    toast.success('Demo data reset to initial sample records')
  }

  const handleExitDemo = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="relative flex h-[100dvh] bg-gray-950 overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {inDemo && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 bg-gray-900 px-4 py-2 text-xs text-gray-200">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-primary-500" />
              <span className="font-semibold text-white">Interactive Demo</span>
              <span className="hidden text-gray-400 sm:inline">· Fictional data · All features active</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchRole}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-2.5 py-1 font-medium text-white transition hover:bg-primary-500"
              >
                <ArrowLeftRight size={13} />
                Switch to {user.role === 'admin' ? 'Caregiver' : 'Admin'}
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1 rounded-md border border-gray-700 bg-gray-800 px-2.5 py-1 font-medium text-gray-200 transition hover:bg-gray-700"
              >
                <RotateCcw size={13} />
                Reset
              </button>
              <button
                type="button"
                onClick={handleExitDemo}
                className="inline-flex items-center gap-1 rounded-md border border-gray-700 bg-gray-800 px-2.5 py-1 font-medium text-gray-200 transition hover:bg-gray-700"
              >
                <LogOut size={13} />
                Exit
              </button>
            </div>
          </div>
        )}
        <Navbar
          onMenuClick={openSidebar}
          sidebarCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <Sidebar
            role={user.role}
            mobileOpen={mobileSidebarOpen}
            collapsed={sidebarCollapsed}
            onClose={closeSidebar}
          />
          {mobileSidebarOpen && (
            <button
              type="button"
              aria-label="Close navigation"
              className="fixed inset-0 z-[1050] bg-black/60 md:hidden"
              onClick={closeSidebar}
            />
          )}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
            <Outlet key={demoRefreshKey} />
          </main>
        </div>
      </div>
    </div>
  )
}
