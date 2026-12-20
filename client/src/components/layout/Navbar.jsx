import { Bell, MapPin, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import ThemeToggle from '../ui/ThemeToggle'

export default function Navbar({ onMenuClick, sidebarCollapsed = false, onToggleCollapse }) {
  const { user } = useAuth()

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-800 bg-gray-900 px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-700 text-gray-300 transition-colors hover:bg-gray-800 hover:text-white md:hidden"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-gray-700/80 text-gray-300 transition-colors hover:bg-gray-800 hover:text-white md:inline-flex"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-600 shadow-sm shadow-primary-900/40">
            <MapPin size={18} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-white">EVV System</p>
            <p className="text-[11px] capitalize leading-tight text-gray-400">
              {user?.role || 'User'} Portal
            </p>
          </div>
        </div>

        <span className="hidden h-5 w-px bg-gray-800 lg:inline-block" />

        <p className="hidden text-xs text-gray-400 lg:block">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3.5">
        <ThemeToggle />
        <button
          type="button"
          className="relative hidden h-9 w-9 items-center justify-center rounded-lg border border-gray-800 text-gray-400 transition-colors hover:bg-gray-800 hover:text-white sm:inline-flex"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-gray-900" />
        </button>
        <div className="flex items-center gap-2.5 rounded-lg border border-gray-800 bg-gray-800 px-2.5 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold leading-tight text-white">{user?.name}</p>
            <p className="text-[11px] capitalize leading-tight text-gray-400">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
