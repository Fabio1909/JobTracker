import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { checkHealth } from '../api/system'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium ${
    isActive ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
  }`

export function Layout() {
  const [apiReachable, setApiReachable] = useState(true)

  useEffect(() => {
    checkHealth()
      .then(() => setApiReachable(true))
      .catch(() => setApiReachable(false))
  }, [])

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {!apiReachable && (
        <div className="bg-red-50 p-2 text-center text-sm text-red-800">
          API unreachable — is the backend running?
        </div>
      )}
      <header className="flex items-center gap-2 border-b border-gray-200 px-6 py-3">
        <span className="mr-4 text-lg font-semibold">Job Tracker</span>
        <nav className="flex gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Kanban
          </NavLink>
          <NavLink to="/companies" className={navLinkClass}>
            Companies
          </NavLink>
          <NavLink to="/notes" className={navLinkClass}>
            Notes
          </NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
