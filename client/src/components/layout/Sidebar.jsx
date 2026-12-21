import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarDays,
  Bell, FileBarChart, LogOut, X,
} from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/clients', icon: Users, label: 'Clients' },
  { to: '/admin/caregivers', icon: Users, label: 'Caregivers' },
  { to: '/admin/schedules', icon: CalendarDays, label: 'Schedules' },
  { to: '/admin/alerts', icon: Bell, label: 'Alerts' },
  { to: '/admin/reports', icon: FileBarChart, label: 'Reports' },
]

const caregiverLinks = [
  { to: '/caregiver/dashboard', icon: LayoutDashboard, label: 'My Visits' },
]

export default function Sidebar({ role, mobileOpen = false, collapsed = false, onClose }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const links = role === 'admin' ? adminLinks : caregiverLinks

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleNavigate = () => {
    if (onClose) onClose()
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-[1100] flex w-64 -translate-x-full flex-col border-r border-gray-800 bg-gray-900 transition-all duration-200 md:static md:z-auto md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : ''
      } ${collapsed ? 'md:w-20' : 'md:w-64'}`}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2 md:hidden">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Navigation</span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white"
          aria-label="Close navigation"
        >
          <X size={16} />
        </button>
      </div>

      {!collapsed && (
        <p className="hidden px-5 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 md:block">
          Workspace
        </p>
      )}

      <nav className={`flex-1 space-y-1 overflow-y-auto px-3 ${collapsed ? 'md:pt-4' : 'py-2'}`}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={handleNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${
                collapsed ? 'md:justify-center md:px-2' : 'gap-3 px-3'
              } ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm shadow-primary-900/40'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            <span className={collapsed ? 'md:hidden' : ''}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-800 p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={`flex w-full items-center rounded-lg py-2.5 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800 hover:text-white ${
            collapsed ? 'md:justify-center md:px-2' : 'gap-3 px-3'
          }`}
        >
          <LogOut size={18} className="shrink-0" />
          <span className={collapsed ? 'md:hidden' : ''}>Logout</span>
        </button>
      </div>
    </aside>
  )
}
