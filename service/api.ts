import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL_PRODUCTION

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Attach auth token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('krib_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally – clear stale auth state and redirect to login
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('krib_token')
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ─── Auth ─────────────────────────────────────────────────────────────────

export const authService = {
  signup: (data: {
    name: string
    email: string
    phone_number?: string
    password: string
    password_confirmation: string
    university?: string
  }) => api.post('/api/auth/student/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/student/login', data),

  logout: () => api.post('/api/student/logout'),
}

// ─── Hostels ──────────────────────────────────────────────────────────────

export const hostelService = {
  getPublicHostels: (params?: {
    city?: string
    type?: string
  }) => api.get('/api/public/hostels', { params }),

  getPublicHostelById: (id: string) => api.get(`/api/public/hostels/${id}`),
  
  getPublicHostelReviews: (id: string) => api.get(`/api/public/hostels/${id}/reviews`),
  
  getCities: () => api.get('/api/public/cities'),

  getStudentHostelById: (id: string) => api.get(`/api/student/hostels/${id}`),

  getStudentHostelRooms: (id: string) => api.get(`/api/student/hostels/${id}/rooms`),
  
  getSavedHostels: () => api.get('/api/student/saved-hostels'),
  
  saveHostel: (hostelId: string) => api.post(`/api/student/saved-hostels/${hostelId}`),
  
  removeSavedHostel: (hostelId: string) => api.delete(`/api/student/saved-hostels/${hostelId}`),
}

// ─── Bookings ─────────────────────────────────────────────────────────────

export const bookingService = {
  create: (data: {
    room_id: string | number
    check_in_date: string
    check_out_date: string
    notes?: string
    payment_method?: string
  }) => api.post('/api/student/bookings', data),

  getMyBookings: () => api.get('/api/student/bookings'),

  getById: (id: string) => api.get(`/api/student/bookings/${id}`),

  cancel: (id: string, data?: { cancellation_reason?: string }) =>
    api.put(`/api/student/bookings/${id}/cancel`, data),
}

// ─── Payments ─────────────────────────────────────────────────────────────

export const paymentService = {
  verify: (reference: string) => api.get(`/api/payments/verify/${reference}`),
}

// ─── Profile ──────────────────────────────────────────────────────────────

export const profileService = {
  get: () => api.get('/api/student/profile'),

  update: (
    data: {
      full_name?: string
      name?: string
      email_address?: string
      email?: string
      phone_number?: string
      university?: string
      program?: string
      level?: string
      profile_image?: string
    },
    id?: string | number,
  ) => {
    const profileId = id ?? (data as Record<string, unknown>).id ?? (data as Record<string, unknown>).student_id
    const url = profileId ? `/api/student/profile/${profileId}` : '/api/student/profile'
    return api.put(url, data)
  },

  changePassword: (data: {
    current_password: string
    password: string
    password_confirmation: string
  }) => api.put('/api/student/profile/password', data),
}

export default api
