import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Check, Camera, User, Calendar, Lock, Pencil, MapPin, GraduationCap, Home as HomeIcon } from 'lucide-react'
import COLOR from '../../../constants/color'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'
import { profileService, bookingService } from '../../../service/api'
import { extractPaginatedData, mapBookingFromApi, formatMonthDuration, type BookingDisplay } from '../../../service/hostelUtils'

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  confirmed: { label: 'Confirmed', color: '#10B981', bg: '#ECFDF5' },
  active:    { label: 'Active',    color: '#10B981', bg: '#ECFDF5' },
  completed: { label: 'Completed', color: '#6B7280', bg: '#F3F4F6' },
  pending:   { label: 'Pending',   color: '#F59E0B', bg: '#FFFBEB' },
  cancelled: { label: 'Cancelled', color: '#EF4444', bg: '#FEF2F2' },
}

const PAYMENT_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  paid:   { label: 'Paid',   color: '#10B981' },
  unpaid: { label: 'Unpaid', color: '#F59E0B' },
  failed: { label: 'Failed', color: '#EF4444' },
}

type ProfileFormState = {
  name: string
  email: string
  phone_number: string
  university: string
  program: string
  level: string
}

function Profile() {
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'bookings' | 'security'>(
    location.pathname === '/bookings' ? 'bookings' : 'profile'
  )
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [, setIsLoadingProfile] = useState(true)
  const [studentId, setStudentId] = useState<string | number | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  })
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  const [profile, setProfile] = useState<ProfileFormState>({
    name: 'Student User',
    email: 'student@krib.app',
    phone_number: '+233 24 000 1234',
    university: 'University of Ghana, Legon',
    program: 'Computer Science',
    level: '300',
  })

  const [editData, setEditData] = useState<ProfileFormState>({ ...profile })
  const [bookings, setBookings] = useState<BookingDisplay[]>([])
  const [isLoadingBookings, setIsLoadingBookings] = useState(false)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const normalizeProfile = (data: Record<string, unknown> | undefined): ProfileFormState => ({
    name: String(data?.name ?? data?.full_name ?? 'Student User'),
    email: String(data?.email ?? data?.email_address ?? 'student@krib.app'),
    phone_number: String(data?.phone_number ?? data?.phone ?? ''),
    university: String(data?.university ?? ''),
    program: String(data?.program ?? ''),
    level: String(data?.level ?? ''),
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoadingProfile(true)
        setProfileError(null)
        const response = await profileService.get()
        const student = response.data?.data || response.data
        const normalizedProfile = normalizeProfile(student)
        setProfile(normalizedProfile)
        setEditData(normalizedProfile)
        setStudentId(student?.id ?? student?.student_id ?? null)
      } catch (error: unknown) {
        const axiosError = error as { response?: { data?: { message?: string } } }
        setProfileError(axiosError.response?.data?.message || 'Unable to load profile right now.')
      } finally {
        setIsLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [])

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setIsLoadingBookings(true)
        const res = await bookingService.getMyBookings()
        const data = extractPaginatedData<Record<string, unknown>>(res.data)
        setBookings(data.map(mapBookingFromApi))
      } catch {
        setBookings([])
      } finally {
        setIsLoadingBookings(false)
      }
    }
    fetchBookings()
  }, [])

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    try {
      setCancellingId(bookingId)
      await bookingService.cancel(bookingId)
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } }
      setProfileError(axiosError.response?.data?.message || 'Unable to cancel booking.')
    } finally {
      setCancellingId(null)
    }
  }

  const handleCompletePayment = async (bookingId: string, hostelId?: string) => {
    try {
      setProfileError(null)
      const res = await bookingService.getById(bookingId)
      const payload = res.data?.data ?? res.data
      const payments = Array.isArray(payload?.payments) ? payload.payments : []
      const latestPayment = payments[0] as Record<string, unknown> | undefined
      const authorizationUrl = String(latestPayment?.authorization_url ?? latestPayment?.authorizationUrl ?? latestPayment?.url ?? '')
      const reference = String(latestPayment?.reference ?? payload?.reference ?? '')

      if (reference) {
        sessionStorage.setItem('krib_payment_reference', reference)
      }

      if (authorizationUrl) {
        window.location.href = authorizationUrl
        return
      }

      if (hostelId) {
        navigate(`/book/${hostelId}`)
        return
      }

      navigate('/browse')
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } }
      setProfileError(axiosError.response?.data?.message || 'Unable to continue payment right now.')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setEditData(prev => ({ ...prev, [name]: value }))
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPasswordForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await profileService.update(
        {
          full_name: editData.name,
          email_address: editData.email,
          phone_number: editData.phone_number,
          university: editData.university,
          program: editData.program,
          level: editData.level,
        },
        studentId ?? undefined,
      )
      const student = response.data?.data || response.data
      const normalizedProfile = normalizeProfile(student)
      setProfile(normalizedProfile)
      setEditData(normalizedProfile)
      setSavedSuccess(true)
      window.setTimeout(() => setSavedSuccess(false), 3000)
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } }
      setProfileError(axiosError.response?.data?.message || 'Unable to update profile right now.')
    } finally {
      setIsSaving(false)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditData({ ...profile })
    setIsEditing(false)
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdatingPassword(true)
    try {
      await profileService.changePassword({
        current_password: passwordForm.current_password,
        password: passwordForm.password,
        password_confirmation: passwordForm.password_confirmation,
      })
      setPasswordSuccess(true)
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' })
      window.setTimeout(() => setPasswordSuccess(false), 3000)
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } }
      setProfileError(axiosError.response?.data?.message || 'Unable to update password right now.')
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
        input:focus, select:focus { outline: none; }
        @keyframes slideUp { 0% { opacity: 0; transform: translateY(12px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes toastIn { 0% { opacity: 0; transform: translateY(20px) scale(0.95); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        .tab-content { animation: slideUp 0.3s ease-out both; }
        .toast { animation: toastIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both; }
      `}</style>

      <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
        <Header onMenuToggle={() => setSidebarOpen(true)} />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Success toast */}
        {savedSuccess && (
          <div className="toast fixed bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl bg-green-600 px-5 py-3 text-white shadow-xl">
            <Check size={16} strokeWidth={2.5} />
            <span className="text-sm font-bold">Profile updated successfully!</span>
          </div>
        )}
        {passwordSuccess && (
          <div className="toast fixed bottom-24 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl bg-green-600 px-5 py-3 text-white shadow-xl">
            <Check size={16} strokeWidth={2.5} />
            <span className="text-sm font-bold">Password updated successfully!</span>
          </div>
        )}

        {/* Page header */}
        <div
          className="px-4 pb-16 pt-8 sm:px-6 lg:px-8"
          style={{ background: `linear-gradient(135deg, ${COLOR.SECONDARY} 0%, white 100%)` }}
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-5">
              {/* Avatar */}
              <div className="relative">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-3xl text-3xl font-black text-white shadow-lg"
                  style={{ backgroundColor: COLOR.PRIMARY }}
                >
                  {(profile.name || 'S').charAt(0).toUpperCase()}
                </div>
                <button
                  id="change-avatar-btn"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-700 text-white shadow"
                >
                  <Camera size={11} strokeWidth={2.5} />
                </button>
              </div>

              <div>
                <h1 className="text-2xl font-black text-gray-900">{profile.name || 'Student'}</h1>
                <p className="text-sm text-gray-500">{profile.email}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-orange-100 bg-white px-2.5 py-0.5 text-xs font-semibold text-orange-600 shadow-sm">
                    <GraduationCap size={12} /> {profile.university ? profile.university.split(',')[0] : 'University'}
                  </span>
                  <span className="rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-gray-600 shadow-sm">
                    {profile.level ? `Level ${profile.level}` : 'Level —'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto -mt-10 max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
          {/* Tabs */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex">
              {[
                { key: 'profile', label: 'Profile', icon: <User size={16} /> },
                { key: 'bookings', label: 'My Bookings', icon: <Calendar size={16} /> },
                { key: 'security', label: 'Security', icon: <Lock size={16} /> },
              ].map(tab => (
                <button
                  key={tab.key}
                  id={`profile-tab-${tab.key}`}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                  className="flex flex-1 items-center justify-center gap-2 py-3.5 text-xs font-bold transition-all sm:text-sm"
                  style={{
                    color: activeTab === tab.key ? COLOR.PRIMARY : '#6B7280',
                    borderBottom: activeTab === tab.key ? `2px solid ${COLOR.PRIMARY}` : '2px solid transparent',
                  }}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="tab-content overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
              {profileError && (
                <div className="border-b border-red-100 bg-red-50 px-6 py-3 text-sm text-red-600">
                  {profileError}
                </div>
              )}
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                <h2 className="font-bold text-gray-900">Personal Information</h2>
                {!isEditing ? (
                  <button
                    id="edit-profile-btn"
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    <Pencil size={14} strokeWidth={2.2} />
                    Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={handleCancel} className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
                    <button
                      id="save-profile-btn"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white shadow transition-all hover:opacity-90 disabled:opacity-70"
                      style={{ backgroundColor: COLOR.PRIMARY }}
                    >
                      {isSaving && <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 100 101" fill="none"><path d="M100 50.59C100 78.2 77.61 100.59 50 100.59C22.39 100.59 0 78.2 0 50.59C0 22.98 22.39.59 50 .59C77.61.59 100 22.98 100 50.59ZM9.08 50.59C9.08 73.19 27.4 91.51 50 91.51C72.6 91.51 90.92 73.19 90.92 50.59C90.92 27.99 72.6 9.67 50 9.67C27.4 9.67 9.08 27.99 9.08 50.59Z" fill="currentColor" opacity=".3" /><path d="M93.97 39.04C96.39 38.4 97.86 35.91 97.01 33.55C95.29 28.82 92.87 24.37 89.82 20.35C85.85 15.12 80.88 10.72 75.21 7.41C69.54 4.1 63.28 1.94 56.77 1.05C51.77.37 46.7.45 41.73 1.28C39.26 1.69 37.81 4.2 38.45 6.62C39.09 9.05 41.57 10.47 44.05 10.11C47.85 9.55 51.72 9.53 55.54 10.05C60.86 10.78 65.99 12.55 70.63 15.26C75.27 17.96 79.33 21.56 82.58 25.84C84.92 28.91 86.8 32.29 88.18 35.88C89.08 38.22 91.54 39.68 93.97 39.04Z" fill="currentColor" /></svg>}
                      Save Changes
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-5 p-6 sm:grid-cols-2">
                {[
                  { label: 'Full Name', name: 'name', type: 'text', placeholder: 'John Doe' },
                  { label: 'Email Address', name: 'email', type: 'email', placeholder: 'you@example.com' },
                  { label: 'Phone Number', name: 'phone_number', type: 'tel', placeholder: '+233 24 000 0000' },
                  { label: 'University', name: 'university', type: 'text', placeholder: 'Your university' },
                  { label: 'Program', name: 'program', type: 'text', placeholder: 'e.g. Computer Science' },
                ].map(field => (
                  <div key={field.name}>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{field.label}</label>
                    {isEditing ? (
                      <input
                        type={field.type}
                        name={field.name}
                        id={`profile-${field.name}`}
                        value={editData[field.name as keyof typeof editData]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 transition-all focus:border-orange-400 focus:ring-2 focus:ring-orange-100 hover:border-gray-300"
                      />
                    ) : (
                      <p className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm text-gray-800">
                        {profile[field.name as keyof typeof profile] || '—'}
                      </p>
                    )}
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Level</label>
                  {isEditing ? (
                    <select
                      name="level"
                      id="profile-level"
                      value={editData.level}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                    >
                      {['100', '200', '300', '400', '500', 'Graduate'].map(l => (
                        <option key={l} value={l}>Level {l}</option>
                      ))}
                    </select>
                  ) : (
                    <p className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm text-gray-800">
                      Level {profile.level}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="tab-content space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-900">My Bookings</h2>
                <button
                  id="browse-more-btn"
                  onClick={() => navigate('/browse')}
                  className="text-sm font-bold hover:underline"
                  style={{ color: COLOR.PRIMARY }}
                >
                  Browse more →
                </button>
              </div>

              {isLoadingBookings ? (
                <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">
                  Loading bookings...
                </div>
              ) : bookings.length === 0 ? (
                <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
                  <HomeIcon size={40} className="mx-auto text-gray-300" strokeWidth={1.5} />
                  <p className="mt-3 text-gray-600">No bookings yet.</p>
                  <button onClick={() => navigate('/browse')} className="mt-4 text-sm font-bold hover:underline" style={{ color: COLOR.PRIMARY }}>
                    Browse hostels →
                  </button>
                </div>
              ) : bookings.map(booking => {
                const config = STATUS_CONFIG[booking.status] ?? STATUS_CONFIG.pending
                const paymentConfig = PAYMENT_STATUS_CONFIG[booking.paymentStatus] ?? PAYMENT_STATUS_CONFIG.unpaid
                return (
                  <div key={booking.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex items-start justify-between p-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-gray-400" style={{ backgroundColor: `${COLOR.PRIMARY}10` }}>
                          <HomeIcon size={24} strokeWidth={1.5} />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-gray-900">{booking.hostel}</h3>
                            <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ backgroundColor: config.bg, color: config.color }}>
                              {config.label}
                            </span>
                            <span className="rounded-full px-2.5 py-0.5 text-xs font-bold border" style={{ color: paymentConfig.color, borderColor: paymentConfig.color }}>
                              {paymentConfig.label}
                            </span>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={10} strokeWidth={2.5} />
                            {booking.location}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar size={10} strokeWidth={2.5} />
                              {booking.moveIn} → {booking.moveOut}
                            </span>
                            <span>· {formatMonthDuration(booking.moveIn, booking.moveOut)}</span>
                            <span>· {booking.roomType}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <p className="text-base font-black" style={{ color: COLOR.PRIMARY }}>GH₵{booking.price.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">total</p>
                        <p className="mt-0.5 text-xs text-gray-400">Ref: {booking.bookingId}</p>
                      </div>
                    </div>
                    {(booking.status === 'pending' || booking.status === 'confirmed') && (
                      <div className="flex gap-2 border-t border-gray-100 px-5 py-3">
                        {booking.paymentStatus === 'unpaid' && booking.status === 'pending' && (
                          <button
                            onClick={() => handleCompletePayment(booking.id, booking.hostelId || undefined)}
                            className="flex-1 rounded-xl py-2 text-xs font-semibold text-white transition-all hover:opacity-90"
                            style={{ backgroundColor: COLOR.PRIMARY }}
                          >
                            Complete Payment
                          </button>
                        )}
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={cancellingId === booking.id}
                          className="flex-1 rounded-xl border border-red-200 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="tab-content space-y-4">
              <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-6 py-4">
                  <h2 className="font-bold text-gray-900">Change Password</h2>
                </div>
                <form className="space-y-4 p-6" onSubmit={handlePasswordSubmit}>
                  {[
                    { label: 'Current Password', id: 'current_password', placeholder: '••••••••' },
                    { label: 'New Password', id: 'password', placeholder: 'Min. 6 characters' },
                    { label: 'Confirm New Password', id: 'password_confirmation', placeholder: 'Re-enter new password' },
                  ].map(field => (
                    <div key={field.id}>
                      <label htmlFor={field.id} className="block text-sm font-semibold text-gray-700 mb-1.5">{field.label}</label>
                      <input
                        type="password"
                        id={field.id}
                        name={field.id}
                        value={passwordForm[field.id as keyof typeof passwordForm]}
                        onChange={handlePasswordChange}
                        placeholder={field.placeholder}
                        minLength={6}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 hover:border-gray-300 transition-all"
                      />
                    </div>
                  ))}
                  <button
                    id="change-password-btn"
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="w-full rounded-2xl py-3 font-bold text-white shadow transition-all hover:opacity-90 disabled:opacity-70"
                    style={{ backgroundColor: COLOR.PRIMARY }}
                  >
                    {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>

              <div className="overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">
                <div className="border-b border-red-100 bg-red-50 px-6 py-4">
                  <h2 className="font-bold text-red-700">Danger Zone</h2>
                </div>
                <div className="p-6">
                  <p className="text-sm text-gray-600 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                  <button
                    id="delete-account-btn"
                    className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete My Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Profile
