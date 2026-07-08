import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, MapPin, Home as HomeIcon, BedDouble, Users, ShowerHead, Building, Sparkles, ShieldCheck, Lock, PhoneCall } from 'lucide-react'
import COLOR from '../../../constants/color'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'
import ImageCarousel from '../../components/ImageCarousel'
import carousel1 from '/images/c1.jpeg'
import carousel2 from '/images/c2.jpeg'
import carousel3 from '/images/c3.jpeg'
const FEATURED_HOSTELS = [
  {
    id: '1',
    name: 'Greenfield Hostel',
    location: 'Near University of Ghana, Legon',
    price: 850,
    rating: 4.8,
    reviews: 124,
    tags: ['WiFi', 'Security', 'Water'],
    badge: 'Top Rated',
    badgeColor: '#10B981',
    rooms: 3,
    available: true,
  },
  {
    id: '2',
    name: 'Prime Lodge',
    location: 'Madina, Accra',
    price: 620,
    rating: 4.5,
    reviews: 87,
    tags: ['WiFi', 'Gym', 'Laundry'],
    badge: 'Popular',
    badgeColor: COLOR.PRIMARY,
    rooms: 5,
    available: true,
  },
  {
    id: '3',
    name: 'Campus View Suites',
    location: 'Ayeduase, Kumasi',
    price: 1100,
    rating: 4.9,
    reviews: 212,
    tags: ['WiFi', 'AC', 'Kitchen', 'Security'],
    badge: 'Premium',
    badgeColor: '#8B5CF6',
    rooms: 2,
    available: true,
  },
  {
    id: '4',
    name: 'Sunrise Apartments',
    location: 'East Legon, Accra',
    price: 780,
    rating: 4.3,
    reviews: 58,
    tags: ['WiFi', 'Parking', 'Water'],
    badge: '',
    badgeColor: '',
    rooms: 7,
    available: true,
  },
]

const CATEGORIES = [
  { label: 'All', value: 'all', icon: <HomeIcon size={16} /> },
  { label: 'Single Room', value: 'single', icon: <BedDouble size={16} /> },
  { label: 'Shared', value: 'shared', icon: <Users size={16} /> },
  { label: 'Self-Contain', value: 'selfcontain', icon: <ShowerHead size={16} /> },
  { label: 'Studio', value: 'studio', icon: <Building size={16} /> },
]

const CITIES = ['Accra', 'Kumasi', 'Tamale', 'Cape Coast', 'Takoradi']

function StarRating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          fill={i <= Math.round(value) ? '#F59E0B' : 'none'}
          color={i <= Math.round(value) ? '#F59E0B' : '#D1D5DB'}
          strokeWidth={2}
        />
      ))}
    </span>
  )
}

function HostelCard({ hostel }: { hostel: typeof FEATURED_HOSTELS[0] }) {
  const navigate = useNavigate()
  const colors = ['#FF400D', '#8B5CF6', '#10B981', '#F59E0B', '#3B82F6', '#EC4899']
  const colorIdx = parseInt(hostel.id) % colors.length
  const gradientColor = colors[colorIdx]

  return (
    <div
      className="hostel-card group cursor-pointer overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      onClick={() => navigate(`/hostel/${hostel.id}`)}
      id={`hostel-card-${hostel.id}`}
    >
      {/* Image placeholder */}
      <div className="relative h-44 overflow-hidden" style={{ background: `linear-gradient(135deg, ${gradientColor}22, ${gradientColor}44)` }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl text-gray-400" style={{ backgroundColor: `${gradientColor}20` }}>
              <HomeIcon size={32} strokeWidth={1.5} />
            </div>
            <span className="text-xs font-semibold text-gray-400">{hostel.rooms} rooms available</span>
          </div>
        </div>
        {hostel.badge && (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-bold text-white shadow-sm"
            style={{ backgroundColor: hostel.badgeColor }}
          >
            {hostel.badge}
          </span>
        )}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 shadow-sm backdrop-blur-sm">
          <span className="text-sm font-black" style={{ color: COLOR.PRIMARY }}>
            GH₵{hostel.price.toLocaleString()}
          </span>
          <span className="text-xs text-gray-400">/mo</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-gray-900 leading-tight group-hover:text-orange-600 transition-colors">
            {hostel.name}
          </h3>
          <div className="flex shrink-0 items-center gap-1">
            <StarRating value={hostel.rating} />
            <span className="text-xs font-semibold text-gray-600">{hostel.rating}</span>
          </div>
        </div>

        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
          <MapPin size={11} strokeWidth={2.5} />
          {hostel.location}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {hostel.tags.map(tag => (
            <span key={tag} className="rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-gray-400">{hostel.reviews} reviews</span>
          <button
            className="rounded-xl px-4 py-1.5 text-xs font-bold text-white transition-all hover:opacity-90 active:scale-95"
            style={{ backgroundColor: COLOR.PRIMARY }}
            onClick={e => { e.stopPropagation(); navigate(`/hostel/${hostel.id}`) }}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  )
}

function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchQuery) params.set('q', searchQuery)
    if (selectedCity) params.set('city', selectedCity)
    if (activeCategory !== 'all') params.set('type', activeCategory)
    navigate(`/browse?${params.toString()}`)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
        @keyframes heroFadeIn {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatBubble {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(3deg); }
        }
        .hero-text { animation: heroFadeIn 0.7s ease-out both; }
        .hero-search { animation: heroFadeIn 0.7s 0.15s ease-out both; }
        .hero-cities { animation: heroFadeIn 0.7s 0.3s ease-out both; }
        .stat-card { animation: heroFadeIn 0.7s 0.45s ease-out both; }
        .search-bar:focus { outline: none; }
        .hostel-card { transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1); }
        .bubble { animation: floatBubble 5s ease-in-out infinite; }
      `}</style>

      <div className="min-h-screen" style={{ backgroundColor: '#FAFAFA' }}>
        <Header onMenuToggle={() => setSidebarOpen(true)} />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* ─── Hero ─── */}
        <section
          className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 lg:px-8"
          style={{ background: `linear-gradient(135deg, ${COLOR.SECONDARY} 0%, #ffffff 60%, ${COLOR.SECONDARY} 100%)` }}
        >
          {/* Decorative bubbles */}
          <div className="bubble absolute -left-12 top-8 h-40 w-40 rounded-full opacity-30" style={{ backgroundColor: `${COLOR.PRIMARY}25` }} />
          <div className="bubble absolute -right-8 bottom-4 h-56 w-56 rounded-full opacity-20" style={{ backgroundColor: `${COLOR.PRIMARY}20`, animationDelay: '1.5s' }} />
          <div className="bubble absolute right-24 top-6 h-24 w-24 rounded-full opacity-25" style={{ backgroundColor: `${COLOR.PRIMARY}30`, animationDelay: '0.8s' }} />

          <div className="relative mx-auto max-w-4xl text-center">
            <div className="hero-text">
              <span
                className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold"
                style={{ borderColor: `${COLOR.PRIMARY}30`, backgroundColor: `${COLOR.PRIMARY}08`, color: COLOR.PRIMARY }}
              >
                <Sparkles size={12} /> Trusted by 10,000+ students across Ghana
              </span>
              <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                Find Your{' '}
                <span style={{ color: COLOR.PRIMARY }}>Perfect</span>{' '}
                Student Home
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-base text-gray-600 sm:text-lg">
                Browse verified hostels near your university. Compare prices, check amenities, and book securely — all in one place.
              </p>
              {/* Image carousel */}
              <div className="mx-auto mt-8 max-w-4xl">
                <ImageCarousel
                  images={[
                    // 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=1',
                    carousel1,
                    // 'https://images.unsplash.com/photo-1505691723518-36a9b3f4ee57?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2',
                    carousel2,
                    // 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=3'
                    carousel3,

                  ]}
                  interval={4500}
                />
              </div>
            </div>

            {/* Search form */}
            <form
              onSubmit={handleSearch}
              className="hero-search mx-auto mt-8 max-w-2xl overflow-hidden rounded-2xl border border-white bg-white shadow-[0_8px_40px_rgba(255,64,13,0.12)]"
            >
              <div className="flex flex-col sm:flex-row">
                <input
                  id="home-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search hostel name, area..."
                  className="search-bar flex-1 border-0 bg-transparent px-5 py-4 text-gray-900 placeholder:text-gray-400 focus:ring-0"
                />
                <div className="h-px bg-gray-100 sm:h-auto sm:w-px" />
                <select
                  id="home-city-select"
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                  className="search-bar border-0 bg-transparent px-4 py-4 text-sm text-gray-600 focus:ring-0"
                >
                  <option value="">All Cities</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button
                  type="submit"
                  id="home-search-btn"
                  className="m-2 rounded-xl px-6 py-3 font-bold text-white shadow transition-all hover:opacity-90 active:scale-95"
                  style={{ backgroundColor: COLOR.PRIMARY }}
                >
                  Search
                </button>
              </div>
            </form>

            {/* Quick city tags */}
            <div className="hero-cities mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-gray-400 font-medium">Popular:</span>
              {CITIES.map(city => (
                <button
                  key={city}
                  id={`city-tag-${city.toLowerCase()}`}
                  onClick={() => { setSelectedCity(city); navigate(`/browse?city=${city}`) }}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-600 shadow-sm hover:border-orange-300 hover:text-orange-600 transition-colors"
                >
                  {city}
                </button>
              ))}
            </div>

            {/* Stats */}
            <div className="stat-card mt-10 grid grid-cols-3 gap-4 sm:gap-6">
              {[
                { label: 'Verified Hostels', value: '2,400+' },
                { label: 'Happy Students', value: '10k+' },
                { label: 'Cities Covered', value: '12' },
              ].map(stat => (
                <div key={stat.label} className="rounded-2xl border border-orange-100 bg-white/80 px-4 py-4 shadow-sm backdrop-blur-sm">
                  <p className="text-2xl font-black sm:text-3xl" style={{ color: COLOR.PRIMARY }}>{stat.value}</p>
                  <p className="mt-0.5 text-xs font-medium text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Browse by Category ─── */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h2 className="text-xl font-black text-gray-900">Browse by Room Type</h2>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                id={`category-${cat.value}`}
                onClick={() => setActiveCategory(cat.value)}
                className="flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all"
                style={{
                  backgroundColor: activeCategory === cat.value ? COLOR.PRIMARY : 'white',
                  borderColor: activeCategory === cat.value ? COLOR.PRIMARY : '#E5E7EB',
                  color: activeCategory === cat.value ? 'white' : '#374151',
                }}
              >
                <span>{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* ─── Featured Hostels ─── */}
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-gray-900">Featured Hostels</h2>
              <p className="text-sm text-gray-500 mt-1">Hand-picked, verified & highly rated</p>
            </div>
            <button
              id="view-all-btn"
              onClick={() => navigate('/browse')}
              className="text-sm font-bold transition-colors hover:underline"
              style={{ color: COLOR.PRIMARY }}
            >
              View all →
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_HOSTELS.map(hostel => (
              <HostelCard key={hostel.id} hostel={hostel} />
            ))}
          </div>
        </section>

        {/* ─── Why Krib Banner ─── */}
        <section
          className="mx-4 mb-12 overflow-hidden rounded-3xl px-8 py-10 sm:mx-6 lg:mx-8"
          style={{ background: `linear-gradient(135deg, ${COLOR.PRIMARY} 0%, #ff7043 100%)` }}
        >
          <div className="mx-auto max-w-4xl">
            <h2 className="text-2xl font-black text-white sm:text-3xl">Why students love Krib</h2>
            <p className="mt-2 text-orange-100 text-sm">Everything you need to find and book the perfect student accommodation.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {[
                { icon: <ShieldCheck size={32} className="text-white" />, title: 'Verified Listings', desc: 'Every hostel is physically verified by our team before listing.' },
                { icon: <Lock size={32} className="text-white" />, title: 'Secure Booking', desc: 'Pay safely and get instant confirmation with full protection.' },
                { icon: <PhoneCall size={32} className="text-white" />, title: '24/7 Support', desc: 'Our team is always on standby to help you with any issue.' },
              ].map(feat => (
                <div key={feat.title} className="rounded-2xl bg-white/15 p-5 backdrop-blur-sm">
                  <div className="mb-3">{feat.icon}</div>
                  <h3 className="mt-3 text-base font-bold text-white">{feat.title}</h3>
                  <p className="mt-1 text-sm text-orange-100">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Footer ─── */}
        <footer className="border-t border-gray-100 bg-white px-4 py-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Krib · Find • Book • Move In
        </footer>
      </div>
    </>
  )
}

export default Home
