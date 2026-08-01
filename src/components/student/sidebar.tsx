import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Search, Calendar, User, X, LogOut } from 'lucide-react'
import COLOR from '../../../constants/color'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navItems = [
  {
    id: 'sidebar-home',
    label: 'Home',
    path: '/home',
    icon: <Home size={18} strokeWidth={2.2} />,
  },
  {
    id: 'sidebar-browse',
    label: 'Browse Hostels',
    path: '/browse',
    icon: <Search size={18} strokeWidth={2.2} />,
  },
  {
    id: 'sidebar-bookings',
    label: 'My Bookings',
    path: '/bookings',
    icon: <Calendar size={18} strokeWidth={2.2} />,
  },
  {
    id: 'sidebar-profile',
    label: 'Profile',
    path: '/profile',
    icon: <User size={18} strokeWidth={2.2} />,
  },
]

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const handleNav = (path: string) => {
    navigate(path)
    onClose()
  }

  return (
    <>
      <style>{`
        .sidebar-overlay {
          animation: overlayIn 0.22s ease-out both;
        }
        .sidebar-panel {
          animation: slideIn 0.25s cubic-bezier(0.4, 0, 0.2, 1) both;
        }
        @keyframes overlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
      `}</style>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Overlay */}
          <div
            id="sidebar-overlay"
            className="sidebar-overlay absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <div className="sidebar-panel relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            {/* Header */}
            <div
              className="flex items-center justify-between border-b px-5 py-4"
              style={{ borderBottomColor: `${COLOR.PRIMARY}20` }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black text-white"
                  style={{ backgroundColor: COLOR.PRIMARY }}
                >
                  K
                </div>
                <span className="text-xl font-black" style={{ color: COLOR.TEXT }}>Krib</span>
              </div>
              <button
                id="sidebar-close"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>

            {/* User pill */}
            <div className="mx-4 mt-5 flex items-center gap-3 rounded-2xl bg-orange-50 px-4 py-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white"
                style={{ backgroundColor: COLOR.PRIMARY }}
              >
                S
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Student User</p>
                <p className="text-xs text-gray-500">student@krib.app</p>
              </div>
            </div>

            {/* Nav links */}
            <nav className="mt-6 flex-1 space-y-1 px-3">
              <p className="mb-2 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">Menu</p>
              {navItems.map(item => {
                const active = location.pathname === item.path
                return (
                  <button
                    key={item.path}
                    id={item.id}
                    onClick={() => handleNav(item.path)}
                    className="flex w-full items-center gap-3.5 rounded-xl px-3 py-3 text-sm font-semibold transition-all"
                    style={{
                      backgroundColor: active ? `${COLOR.PRIMARY}12` : 'transparent',
                      color: active ? COLOR.PRIMARY : '#374151',
                    }}
                  >
                    <span style={{ color: active ? COLOR.PRIMARY : '#6B7280' }}>{item.icon}</span>
                    {item.label}
                    {active && (
                      <span
                        className="ml-auto h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: COLOR.PRIMARY }}
                      />
                    )}
                  </button>
                )
              })}
            </nav>

            {/* Logout */}
            <div className="border-t p-4" style={{ borderTopColor: '#F3F4F6' }}>
              <button
                id="sidebar-logout"
                onClick={() => { navigate('/login'); onClose() }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut size={18} strokeWidth={2.2} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar
