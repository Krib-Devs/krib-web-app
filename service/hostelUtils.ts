export interface HostelCardData {
  id: string
  name: string
  location: string
  city: string
  price: number
  rating: number
  reviews: number
  tags: string[]
  type: string
  rooms: number
  available: boolean
  availabilityLabel: string
  badge?: string
  badgeColor?: string
  image?: string
}

export interface HostelDetailData extends HostelCardData {
  description: string
  caretaker: string
  caretakerPhone: string
  amenities: { label: string; iconKey: string }[]
  rules: string[]
  reviewList: { name: string; rating: number; comment: string; date: string }[]
}

export interface BookingDisplay {
  id: string
  bookingId: string
  hostel: string
  hostelId: string
  roomId: string
  location: string
  status: string
  paymentStatus: string
  price: number
  roomType: string
  moveIn: string
  moveOut: string
}

/** Extract array from Laravel paginated or plain responses. */
export function extractPaginatedData<T = Record<string, unknown>>(payload: unknown): T[] {
  const root = (payload as { data?: unknown })?.data ?? payload
  if (Array.isArray(root)) return root as T[]
  if (root && typeof root === 'object' && Array.isArray((root as { data?: unknown }).data)) {
    return (root as { data: T[] }).data
  }
  return []
}

function amenityToTag(a: unknown): string {
  if (typeof a === 'string') return a
  if (a && typeof a === 'object') {
    const obj = a as Record<string, unknown>
    return String(obj.name ?? obj.label ?? obj.amenity ?? '')
  }
  return ''
}

function amenityToItem(a: unknown): { label: string; iconKey: string } {
  const label = amenityToTag(a)
  const key = label.toLowerCase()
  const iconKey =
    key.includes('wifi') ? 'wifi'
    : key.includes('security') ? 'security'
    : key.includes('water') ? 'water'
    : key.includes('gym') ? 'gym'
    : key.includes('laundry') ? 'laundry'
    : key.includes('kitchen') ? 'kitchen'
    : key.includes('ac') || key.includes('air') ? 'ac'
    : key.includes('parking') ? 'parking'
    : key.includes('study') ? 'study'
    : key.includes('generator') ? 'generator'
    : 'check'
  return { label, iconKey }
}

export function mapHostelFromApi(h: Record<string, unknown>): HostelCardData {
  const amenities = Array.isArray(h.amenities) ? h.amenities : []
  const tagsFromAmenities = amenities.map(amenityToTag).filter(Boolean)
  const tags = Array.isArray(h.tags) && h.tags.length
    ? (h.tags as string[])
    : tagsFromAmenities.slice(0, 4)

  const area = String(h.area ?? '')
  const city = String(h.city ?? '')
  const location = [area, city].filter(Boolean).join(', ') || String(h.location ?? h.address ?? 'Location unavailable')

  const rooms = Number(
    h.available_rooms ??
    h.rooms_available ??
    h.total_available_beds ??
    h.available_beds ??
    h.beds_available ??
    h.total_rooms ??
    h.rooms_left ??
    0,
  )
  const price = Number(h.min_price ?? h.price ?? h.rent ?? h.price_per_month ?? 0)
  const explicitAvailable = h.is_available ?? h.available ?? h.has_available_rooms
  const parsedExplicitAvailable = typeof explicitAvailable === 'string'
    ? explicitAvailable.toLowerCase() !== 'false'
    : typeof explicitAvailable === 'boolean'
      ? explicitAvailable
      : undefined

  const available = h.status !== 'suspended'
    && h.is_available !== false
    && h.available !== false
    && (parsedExplicitAvailable ?? true)

  const availabilityLabel = h.status === 'suspended'
    ? 'Unavailable'
    : available
      ? 'Available'
      : 'Fully Booked'

  return {
    id: String(h.id),
    name: String(h.hostel_name ?? h.name ?? 'Unknown Hostel'),
    location,
    city,
    price,
    rating: Number(h.average_rating ?? h.rating ?? 0),
    reviews: Number(h.reviews_count ?? h.reviews ?? 0),
    tags,
    type: String(h.hostel_type ?? h.type ?? 'single'),
    rooms,
    available,
    availabilityLabel,
    badge: h.is_verified ? 'Verified' : undefined,
    badgeColor: h.is_verified ? '#10B981' : undefined,
    image: String(h.image ?? h.image_url ?? '') || undefined,
  }
}

export function mapHostelDetailFromApi(h: Record<string, unknown>): HostelDetailData {
  const base = mapHostelFromApi(h)
  const amenitiesRaw = Array.isArray(h.amenities) ? h.amenities : []
  const amenities = amenitiesRaw.length
    ? amenitiesRaw.map(amenityToItem).filter(a => a.label)
    : base.tags.map(tag => amenityToItem(tag))

  const rulesRaw = h.rules ?? h.house_rules
  const rules = Array.isArray(rulesRaw)
    ? rulesRaw.map(String)
    : typeof rulesRaw === 'string'
      ? rulesRaw.split('\n').filter(Boolean)
      : []

  return {
    ...base,
    description: String(h.description ?? 'No description available.'),
    caretaker: String(h.caretaker_name ?? h.caretaker ?? h.owner_name ?? 'Property Manager'),
    caretakerPhone: String(h.caretaker_phone ?? h.caretakerPhone ?? h.contact_phone ?? ''),
    amenities,
    rules,
    reviewList: [],
  }
}

export function mapReviewFromApi(r: Record<string, unknown>): { name: string; rating: number; comment: string; date: string } {
  const student = r.student as Record<string, unknown> | undefined
  const name = String(student?.name ?? student?.full_name ?? r.student_name ?? 'Student')
  const createdAt = String(r.created_at ?? r.date ?? '')
  const date = createdAt
    ? new Date(createdAt).toLocaleDateString('en-GH', { month: 'short', day: 'numeric', year: 'numeric' })
    : ''

  return {
    name,
    rating: Number(r.rating ?? 0),
    comment: String(r.comment ?? r.review ?? ''),
    date,
  }
}

export function mapBookingFromApi(b: Record<string, unknown>): BookingDisplay {
  const hostel = (b.hostel ?? {}) as Record<string, unknown>
  const room = (b.room ?? {}) as Record<string, unknown>
  const area = String(hostel.area ?? '')
  const city = String(hostel.city ?? '')

  return {
    id: String(b.id),
    bookingId: String(b.booking_id ?? b.id),
    hostel: String(hostel.hostel_name ?? hostel.name ?? 'Unknown Hostel'),
    hostelId: String(hostel.id ?? ''),
    roomId: String(room.id ?? ''),
    location: [area, city].filter(Boolean).join(', ') || '—',
    status: String(b.status ?? 'pending'),
    paymentStatus: String(b.payment_status ?? 'unpaid'),
    price: Number(b.total_amount ?? room.price_per_month ?? 0),
    roomType: String(room.room_type ?? '—'),
    moveIn: String(b.check_in_date ?? '').slice(0, 10),
    moveOut: String(b.check_out_date ?? '').slice(0, 10),
  }
}

export function formatMonthDuration(checkIn: string, checkOut: string): string {
  if (!checkIn || !checkOut) return '—'
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  const months = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30)))
  return `${months} month${months > 1 ? 's' : ''}`
}
