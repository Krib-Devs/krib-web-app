import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, LayoutGrid, List, Star, MapPin, Home as HomeIcon } from 'lucide-react'
import COLOR from '../../../constants/color'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'

interface Hostel {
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
  badge?: string
}

const ALL_HOSTELS: Hostel[] = [
  { id: '1', name: 'Greenfield Hostel', location: 'Near University of Ghana, Legon', city: 'Accra', price: 850, rating: 4.8, reviews: 124, tags: ['WiFi', 'Security', 'Water'], type: 'single', rooms: 3, available: true, badge: 'Top Rated' },
  { id: '2', name: 'Prime Lodge', location: 'Madina, Accra', city: 'Accra', price: 620, rating: 4.5, reviews: 87, tags: ['WiFi', 'Gym', 'Laundry'], type: 'shared', rooms: 5, available: true, badge: 'Popular' },
  { id: '3', name: 'Campus View Suites', location: 'Ayeduase, Kumasi', city: 'Kumasi', price: 1100, rating: 4.9, reviews: 212, tags: ['WiFi', 'AC', 'Kitchen', 'Security'], type: 'selfcontain', rooms: 2, available: true, badge: 'Premium' },
  { id: '4', name: 'Sunrise Apartments', location: 'East Legon, Accra', city: 'Accra', price: 780, rating: 4.3, reviews: 58, tags: ['WiFi', 'Parking', 'Water'], type: 'studio', rooms: 7, available: true },
  { id: '5', name: 'Unity Hall Annex', location: 'KNUST, Kumasi', city: 'Kumasi', price: 450, rating: 4.1, reviews: 41, tags: ['Security', 'Water'], type: 'shared', rooms: 10, available: true },
  { id: '6', name: 'Elite Student Residences', location: 'Cantonments, Accra', city: 'Accra', price: 1350, rating: 4.7, reviews: 95, tags: ['WiFi', 'AC', 'Gym', 'Kitchen'], type: 'studio', rooms: 4, available: true, badge: 'Premium' },
  { id: '7', name: 'Horizon Hostel', location: 'Cape Coast University Area', city: 'Cape Coast', price: 520, rating: 4.2, reviews: 34, tags: ['WiFi', 'Water', 'Security'], type: 'single', rooms: 6, available: true },
  { id: '8', name: 'Tamale Student Hub', location: 'UDS Area, Tamale', city: 'Tamale', price: 390, rating: 4.0, reviews: 27, tags: ['Water', 'Security'], type: 'shared', rooms: 12, available: true },
  { id: '9', name: 'Baobab Residences', location: 'Sekondi Road, Takoradi', city: 'Takoradi', price: 600, rating: 4.4, reviews: 62, tags: ['WiFi', 'Laundry', 'Parking'], type: 'selfcontain', rooms: 8, available: false },
]

const ROOM_TYPES = [
  { label: 'All Types', value: 'all' },
  { label: 'Single Room', value: 'single' },
  { label: 'Shared', value: 'shared' },
  { label: 'Self-Contain', value: 'selfcontain' },
  { label: 'Studio', value: 'studio' },
]

const CITIES = ['All Cities', 'Accra', 'Kumasi', 'Tamale', 'Cape Coast', 'Takoradi']
const SORT_OPTIONS = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Most Reviews', value: 'reviews' },
]

function StarRating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={11}
          fill={i <= Math.round(value) ? '#F59E0B' : 'none'}
          color={i <= Math.round(value) ? '#F59E0B' : '#D1D5DB'}
          strokeWidth={2}
        />
      ))}
    </span>
  )
}

function BrowseResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || 'All Cities')
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'all')
  const [sortBy, setSortBy] = useState('relevance')
  const [maxPrice, setMaxPrice] = useState(2000)
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const applyFilters = () => {
    const params: Record<string, string> = {}
    if (searchQuery) params.q = searchQuery
    if (selectedCity !== 'All Cities') params.city = selectedCity
    if (selectedType !== 'all') params.type = selectedType
    setSearchParams(params)
  }

  useEffect(() => { applyFilters() }, [selectedCity, selectedType])

  const filtered = ALL_HOSTELS
    .filter(h => {
      const q = searchQuery.toLowerCase()
      const matchQ = !q || h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)
      const matchCity = selectedCity === 'All Cities' || h.city === selectedCity
      const matchType = selectedType === 'all' || h.type === selectedType
      const matchPrice = h.price <= maxPrice
      return matchQ && matchCity && matchType && matchPrice
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price
      if (sortBy === 'price_desc') return b.price - a.price
      if (sortBy === 'rating') return b.rating - a.rating
      if (sortBy === 'reviews') return b.reviews - a.reviews
      return 0
    })

  const badgeColors: Record<string, string> = {
    'Top Rated': '#10B981',
    'Popular': COLOR.PRIMARY,
    'Premium': '#8B5CF6',
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
        .card-hover { transition: all 0.25s cubic-bezier(0.4,0,0.2,1); }
        .card-hover:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.10); }
        .filter-select:focus { outline: none; box-shadow: 0 0 0 3px rgba(255,64,13,0.15); }
        input[type=range] { accent-color: ${COLOR.PRIMARY}; }
      `}</style>

      <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
        <Header onMenuToggle={() => setSidebarOpen(true)} />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Results Header */}
        <div className="border-b border-gray-100 bg-white px-4 py-4 shadow-sm sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <form
              onSubmit={e => { e.preventDefault(); applyFilters() }}
              className="flex gap-3"
            >
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                  <Search size={16} strokeWidth={2.5} color="#9CA3AF" />
                </div>
                <input
                  id="browse-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search hostels, areas..."
                  className="filter-select w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 hover:border-gray-300 focus:border-orange-400 focus:bg-white transition-all"
                />
              </div>
              <button
                type="submit"
                id="browse-search-btn"
                className="rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow transition-all hover:opacity-90 active:scale-95"
                style={{ backgroundColor: COLOR.PRIMARY }}
              >
                Search
              </button>
              <button
                type="button"
                id="toggle-filters-btn"
                onClick={() => setShowFilters(prev => !prev)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:border-gray-300 transition-colors"
              >
                <SlidersHorizontal size={15} strokeWidth={2.2} />
                Filters
              </button>
            </form>

            {/* Expandable filters */}
            {showFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50/50 p-4">
                {/* City */}
                <select
                  id="filter-city"
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                  className="filter-select rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-orange-400"
                >
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                {/* Room type */}
                <select
                  id="filter-type"
                  value={selectedType}
                  onChange={e => setSelectedType(e.target.value)}
                  className="filter-select rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-orange-400"
                >
                  {ROOM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>

                {/* Sort */}
                <select
                  id="filter-sort"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="filter-select rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-orange-400"
                >
                  {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>

                {/* Price range */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-500">Max Price:</span>
                  <input
                    id="filter-price"
                    type="range"
                    min={300}
                    max={2000}
                    step={50}
                    value={maxPrice}
                    onChange={e => setMaxPrice(Number(e.target.value))}
                    className="w-28"
                  />
                  <span className="text-xs font-bold" style={{ color: COLOR.PRIMARY }}>GH₵{maxPrice}</span>
                </div>
              </div>
            )}

            {/* Results count + view toggle */}
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                <span className="font-bold text-gray-900">{filtered.length}</span> hostels found
                {searchQuery && <> for "<span className="font-semibold text-gray-700">{searchQuery}</span>"</>}
              </p>
              <div className="flex items-center gap-2">
                <button
                  id="view-grid-btn"
                  onClick={() => setViewMode('grid')}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                  style={{ backgroundColor: viewMode === 'grid' ? `${COLOR.PRIMARY}15` : 'transparent', color: viewMode === 'grid' ? COLOR.PRIMARY : '#9CA3AF' }}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  id="view-list-btn"
                  onClick={() => setViewMode('list')}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                  style={{ backgroundColor: viewMode === 'list' ? `${COLOR.PRIMARY}15` : 'transparent', color: viewMode === 'list' ? COLOR.PRIMARY : '#9CA3AF' }}
                >
                  <List size={15} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cards */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center">
              <span className="text-gray-300">
                <HomeIcon size={64} strokeWidth={1.5} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-gray-800">No hostels found</h3>
              <p className="mt-1 text-sm text-gray-500">Try adjusting your filters or search query.</p>
              <button
                id="clear-filters-btn"
                onClick={() => { setSelectedCity('All Cities'); setSelectedType('all'); setSearchQuery(''); setMaxPrice(2000) }}
                className="mt-4 rounded-xl px-5 py-2 text-sm font-bold text-white"
                style={{ backgroundColor: COLOR.PRIMARY }}
              >
                Clear Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map(hostel => {
                const colors = ['#FF400D', '#8B5CF6', '#10B981', '#F59E0B', '#3B82F6', '#EC4899']
                const gc = colors[parseInt(hostel.id) % colors.length]
                return (
                  <div
                    key={hostel.id}
                    id={`result-card-${hostel.id}`}
                    className="card-hover cursor-pointer overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-md"
                    onClick={() => navigate(`/hostel/${hostel.id}`)}
                  >
                    <div className="relative h-44 overflow-hidden" style={{ background: `linear-gradient(135deg, ${gc}22, ${gc}44)` }}>
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                        <HomeIcon size={48} strokeWidth={1.5} />
                      </div>
                      {hostel.badge && (
                        <span className="absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-bold text-white shadow"
                          style={{ backgroundColor: badgeColors[hostel.badge] ?? COLOR.PRIMARY }}>
                          {hostel.badge}
                        </span>
                      )}
                      {!hostel.available && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-700">Fully Booked</span>
                        </div>
                      )}
                      <div className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 shadow backdrop-blur-sm">
                        <span className="text-sm font-black" style={{ color: COLOR.PRIMARY }}>GH₵{hostel.price.toLocaleString()}</span>
                        <span className="text-xs text-gray-400">/mo</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <h3 className="font-bold text-gray-900 leading-tight">{hostel.name}</h3>
                        <div className="flex shrink-0 items-center gap-1 ml-2">
                          <StarRating value={hostel.rating} />
                          <span className="text-xs font-semibold text-gray-600">{hostel.rating}</span>
                        </div>
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                        <MapPin size={10} strokeWidth={2.5} />
                        {hostel.location}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {hostel.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">{tag}</span>
                        ))}
                        {hostel.tags.length > 3 && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">+{hostel.tags.length - 3}</span>}
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-gray-400">{hostel.reviews} reviews · {hostel.rooms} rooms left</span>
                        <button
                          className="rounded-xl px-3 py-1.5 text-xs font-bold text-white transition-all hover:opacity-90"
                          style={{ backgroundColor: hostel.available ? COLOR.PRIMARY : '#9CA3AF' }}
                          disabled={!hostel.available}
                          onClick={e => { e.stopPropagation(); if (hostel.available) navigate(`/hostel/${hostel.id}`) }}
                        >
                          {hostel.available ? 'View' : 'Full'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(hostel => {
                const colors = ['#FF400D', '#8B5CF6', '#10B981', '#F59E0B', '#3B82F6']
                const gc = colors[parseInt(hostel.id) % colors.length]
                return (
                  <div
                    key={hostel.id}
                    id={`result-list-${hostel.id}`}
                    className="card-hover flex cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                    onClick={() => navigate(`/hostel/${hostel.id}`)}
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-gray-400" style={{ background: `linear-gradient(135deg, ${gc}22, ${gc}44)` }}>
                      <HomeIcon size={32} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900 truncate">{hostel.name}</h3>
                        {hostel.badge && (
                          <span className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold text-white"
                            style={{ backgroundColor: badgeColors[hostel.badge] ?? COLOR.PRIMARY }}>{hostel.badge}</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">{hostel.location}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {hostel.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-xs text-orange-700">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-black" style={{ color: COLOR.PRIMARY }}>GH₵{hostel.price.toLocaleString()}</p>
                      <p className="text-xs text-gray-400">/month</p>
                      <div className="mt-1 flex items-center justify-end gap-1">
                        <StarRating value={hostel.rating} />
                        <span className="text-xs text-gray-500">{hostel.rating}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default BrowseResults
