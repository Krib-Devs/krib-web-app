import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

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

// Handle 401 globally – redirect to login
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('krib_token')
      window.location.href = '/login'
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
  }) => api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  me: () => api.get('/auth/me'),
}

// ─── Hostels ──────────────────────────────────────────────────────────────

export const hostelService = {
  getAll: (params?: {
    q?: string
    city?: string
    type?: string
    min_price?: number
    max_price?: number
    sort?: string
  }) => api.get('/hostels', { params }),

  getById: (id: string) => api.get(`/hostels/${id}`),

  search: (query: string) => api.get('/hostels/search', { params: { q: query } }),
}

// ─── Bookings ─────────────────────────────────────────────────────────────

export const bookingService = {
  create: (data: {
    hostel_id: string
    duration: number
    move_in_date: string
    special_requests?: string
    payment_method: string
    payment_details: Record<string, string>
  }) => api.post('/bookings', data),

  getMyBookings: () => api.get('/bookings/my'),

  getById: (id: string) => api.get(`/bookings/${id}`),

  cancel: (id: string) => api.delete(`/bookings/${id}`),
}

// ─── Profile ──────────────────────────────────────────────────────────────

export const profileService = {
  update: (data: {
    name?: string
    phone?: string
    university?: string
    program?: string
    level?: string
  }) => api.put('/profile', data),

  changePassword: (data: {
    current_password: string
    new_password: string
    new_password_confirmation: string
  }) => api.put('/profile/password', data),
}

export default api
