import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Menu, Search, Bell, User, Calendar, LogOut } from 'lucide-react'
import COLOR from '../../../constants/color'
import { authService, profileService } from '../../../service/api'
import Swal from 'sweetalert2'
interface HeaderProps {
  onMenuToggle?: () => void
}

function Header({ onMenuToggle }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [userProfile, setUserProfile] = useState({
    name: 'Student',
    email: 'student@krib.app',
    profileImage: '',
  })
  const navigate = useNavigate()
  const location = useLocation()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/browse?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const isActive = (path: string) => location.pathname === path

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const [authResponse, profileResponse] = await Promise.allSettled([
          authService.me(),
          profileService.get(),
        ])

        const authUser = authResponse.status === 'fulfilled'
          ? authResponse.value?.data?.data || authResponse.value?.data || null
          : null

        const profileUser = profileResponse.status === 'fulfilled'
          ? profileResponse.value?.data?.data || profileResponse.value?.data || null
          : null

        const userData = profileUser || authUser || {}
        const displayName = String(userData.name ?? userData.full_name ?? userData.user?.name ?? 'Student')
        const displayEmail = String(userData.email ?? userData.email_address ?? userData.user?.email ?? 'student@krib.app')
        const displayImage = String(userData.profile_image ?? userData.avatar ?? userData.user?.profile_image ?? '')

        setUserProfile({
          name: displayName,
          email: displayEmail,
          profileImage: displayImage,
        })
      } catch {
        setUserProfile(prev => prev)
      }
    }

    loadUserProfile()
  }, [])

  const handleLogout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      // ignore network/logout errors and proceed to clear local state
      console.warn('Logout request failed', error)
    }

    localStorage.removeItem('krib_token')
    setShowUserMenu(false)
    navigate('/login')
  }
  return (
    <>
      <style>{`
        .header-search:focus { outline: none; box-shadow: 0 0 0 3px rgba(255,64,13,0.15); }
        .nav-link { position: relative; transition: color 0.2s; }
        .nav-link::after {
          content: ''; position: absolute; bottom: -4px; left: 0; right: 0;
          height: 2px; border-radius: 9999px; transform: scaleX(0);
          background: ${COLOR.PRIMARY}; transition: transform 0.2s;
        }
        .nav-link:hover::after, .nav-link.active::after { transform: scaleX(1); }
        .user-menu { animation: fadeDown 0.18s ease-out both; }
        @keyframes fadeDown {
          0% { opacity: 0; transform: translateY(-8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .header-backdrop { backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
      `}</style>

      <header
        className="header-backdrop sticky top-0 z-50 border-b border-gray-100/80 bg-white/90 shadow-sm"
        style={{ borderBottomColor: `${COLOR.PRIMARY}15` }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Hamburger for mobile */}
          <button
            id="header-menu-btn"
            onClick={onMenuToggle}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-orange-50 transition-colors lg:hidden"
            aria-label="Toggle menu"
          >
            <Menu size={20} strokeWidth={2.2} />
          </button>

          {/* Logo */}
          <button
            id="header-logo"
            onClick={() => navigate('/home')}
            className="flex shrink-0 items-center gap-2.5"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl text-sm font-black text-white shadow"
              style={{ backgroundColor: COLOR.PRIMARY }}
            >
              K
            </div>
            <span className="hidden text-xl font-black tracking-tight sm:block" style={{ color: COLOR.TEXT }}>
              Krib
            </span>
          </button>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-1 items-center">
            <div className="relative w-full max-w-lg">
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                <Search size={16} strokeWidth={2.5} color="#9CA3AF" />
              </div>
              <input
                id="header-search-input"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search hostels, areas, universities..."
                className="header-search w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-orange-400 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              id="header-search-btn"
              className="ml-2 shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow transition-all hover:opacity-90 active:scale-95"
              style={{ backgroundColor: COLOR.PRIMARY }}
            >
              Search
            </button>
            <button
              id="header-become-hostel-owner"
              onClick={() => Swal.fire({
                title: 'Coming Soon!',
                text: 'The "Become a Hostel Owner" feature is coming soon. Stay tuned for updates!',
                icon: 'info',
                confirmButtonColor: COLOR.PRIMARY,
              })}
              className="ml-2 shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow transition-all hover:opacity-90 active:scale-95"
              style={{ border: `2px solid ${COLOR.TEXT}`, backgroundColor: 'transparent', color: COLOR.TEXT }}
            >
              Become a Hostel Owner
            </button>
          </form>

          {/* Nav Links – desktop */}
          <nav className="hidden items-center gap-6 lg:flex">
            <button
              id="nav-home"
              onClick={() => navigate('/home')}
              className={`nav-link text-sm font-semibold ${isActive('/home') ? 'active' : ''}`}
              style={{ color: isActive('/home') ? COLOR.PRIMARY : '#374151' }}
            >
              Home
            </button>
            <button
              id="nav-browse"
              onClick={() => navigate('/browse')}
              className={`nav-link text-sm font-semibold ${isActive('/browse') ? 'active' : ''}`}
              style={{ color: isActive('/browse') ? COLOR.PRIMARY : '#374151' }}
            >
              Browse
            </button>
            <button
              id="nav-bookings"
              onClick={() => navigate('/bookings')}
              className={`nav-link text-sm font-semibold ${isActive('/bookings') ? 'active' : ''}`}
              style={{ color: isActive('/bookings') ? COLOR.PRIMARY : '#374151' }}
            >
              My Bookings
            </button>
          </nav>

          {/* Right icons */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Notifications */}
            <button
              id="header-notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-orange-50 hover:text-orange-500 transition-colors"
              aria-label="Notifications"
            >
              <Bell size={18} strokeWidth={2.2} />
              <span
                className="absolute right-1.5 top-1.5 flex h-2 w-2 items-center justify-center rounded-full"
                style={{ backgroundColor: COLOR.PRIMARY }}
              />
            </button>

            {/* User avatar */}
            <div className="relative">
              <button
                id="header-user-avatar"
                onClick={() => setShowUserMenu(prev => !prev)}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl font-bold text-white text-sm shadow transition-all hover:scale-105 active:scale-95"
                style={{ backgroundColor: COLOR.PRIMARY }}
              >
                {userProfile.profileImage ? (
                  <img src={userProfile.profileImage} alt={userProfile.name} className="h-full w-full object-cover" />
                ) : (
                  <span>{userProfile.name.charAt(0).toUpperCase()}</span>
                )}
              </button>

              {showUserMenu && (
                <div
                  className="user-menu absolute right-0 top-12 min-w-[180px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
                  onBlur={() => setShowUserMenu(false)}
                >
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="text-sm font-bold text-gray-900">My Profile</p>
                    <p className="text-xs text-gray-500">{userProfile.email}</p>
                  </div>
                  <button
                    id="menu-profile"
                    onClick={() => { navigate('/profile'); setShowUserMenu(false) }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors"
                  >
                    <User size={15} strokeWidth={2.2} />
                    Profile
                  </button>
                  <button
                    id="menu-bookings"
                    onClick={() => { navigate('/bookings'); setShowUserMenu(false) }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors"
                  >
                    <Calendar size={15} strokeWidth={2.2} />
                    My Bookings
                  </button>
                  <button
                    id="menu-logout"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} strokeWidth={2.2} />
                    Logout
                  </button>
                   <button
                    id="privacy-policy"
                    onClick={() => { navigate('/privacy-policy'); setShowUserMenu(false) }}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} strokeWidth={2.2} />
                    Privacy Policy
                  </button>
                   <button
                    id="terms-of-service"
                    onClick={() => { navigate('/terms-of-service'); setShowUserMenu(false) }}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} strokeWidth={2.2} />
                    Terms of Service
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

export default Header
