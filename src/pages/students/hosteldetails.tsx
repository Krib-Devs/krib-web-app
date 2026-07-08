import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star, Heart, Share2, MapPin, Check, ShieldCheck, ChevronRight, Home as HomeIcon, Wifi, Shield, ShowerHead, BookOpen, Zap, Camera, Dumbbell, Shirt, Car, ChefHat, Snowflake, Bath } from 'lucide-react'
import COLOR from '../../../constants/color'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'

const HOSTELS_DB: Record<string, {
  id: string; name: string; location: string; city: string; price: number;
  rating: number; reviews: number; tags: string[]; type: string;
  rooms: number; available: boolean; badge?: string; description: string;
  caretaker: string; caretakerPhone: string;
  amenities: { label: string; iconKey: string }[];
  rules: string[];
  reviewList: { name: string; rating: number; comment: string; date: string }[];
}> = {
  '1': {
    id: '1', name: 'Greenfield Hostel', location: 'Near University of Ghana, Legon', city: 'Accra',
    price: 850, rating: 4.8, reviews: 124, tags: ['WiFi', 'Security', 'Water'], type: 'single',
    rooms: 3, available: true, badge: 'Top Rated',
    description: 'Greenfield Hostel offers a peaceful, well-secured environment ideal for students. Located just a 5-minute walk from the University of Ghana main gate, our hostel provides comfortable single rooms with all essential utilities.',
    caretaker: 'Mr. Emmanuel Asante', caretakerPhone: '+233 24 123 4567',
    amenities: [
      { label: 'High-Speed WiFi', iconKey: 'wifi' }, { label: '24/7 Security', iconKey: 'security' },
      { label: 'Running Water', iconKey: 'water' }, { label: 'Study Rooms', iconKey: 'study' },
      { label: 'Backup Generator', iconKey: 'generator' }, { label: 'CCTV', iconKey: 'cctv' },
    ],
    rules: ['No loud music after 10 PM', 'Visitors must sign in', 'No cooking in rooms', 'Keep common areas clean'],
    reviewList: [
      { name: 'Ama K.', rating: 5, comment: 'Amazing place! Very secure and the WiFi is fast. Would definitely recommend.', date: '2 weeks ago' },
      { name: 'Kofi A.', rating: 5, comment: 'Best hostel near UG. The caretaker is very responsive and friendly.', date: '1 month ago' },
      { name: 'Diana M.', rating: 4, comment: 'Good value for money. The study room is a bonus!', date: '2 months ago' },
    ],
  },
  '2': {
    id: '2', name: 'Prime Lodge', location: 'Madina, Accra', city: 'Accra',
    price: 620, rating: 4.5, reviews: 87, tags: ['WiFi', 'Gym', 'Laundry'], type: 'shared',
    rooms: 5, available: true, badge: 'Popular',
    description: 'Prime Lodge is a modern shared hostel with excellent facilities. Our gym and laundry services make life easy for busy students. Well connected to major transport routes.',
    caretaker: 'Mrs. Abena Mensah', caretakerPhone: '+233 20 987 6543',
    amenities: [
      { label: 'High-Speed WiFi', iconKey: 'wifi' }, { label: 'Gym', iconKey: 'gym' },
      { label: 'Laundry Room', iconKey: 'laundry' }, { label: 'Parking', iconKey: 'parking' },
      { label: 'Kitchen', iconKey: 'kitchen' }, { label: 'Security', iconKey: 'security' },
    ],
    rules: ['Respect quiet hours (11 PM – 6 AM)', 'Clean the gym after use', 'No smoking on premises', 'Book laundry slots in advance'],
    reviewList: [
      { name: 'Samuel B.', rating: 5, comment: 'The gym is a great perk! Clean rooms and friendly staff.', date: '3 weeks ago' },
      { name: 'Grace N.', rating: 4, comment: 'Very affordable and the location is great. Laundry room is always clean.', date: '1 month ago' },
    ],
  },
  '3': {
    id: '3', name: 'Campus View Suites', location: 'Ayeduase, Kumasi', city: 'Kumasi',
    price: 1100, rating: 4.9, reviews: 212, tags: ['WiFi', 'AC', 'Kitchen', 'Security'], type: 'selfcontain',
    rooms: 2, available: true, badge: 'Premium',
    description: 'Campus View Suites is the premier self-contained accommodation near KNUST. Each suite comes with its own kitchen, air conditioning, and ensuite bathroom. Experience student living at its finest.',
    caretaker: 'Mr. Isaac Owusu', caretakerPhone: '+233 24 456 7890',
    amenities: [
      { label: 'Air Conditioning', iconKey: 'ac' }, { label: 'High-Speed WiFi', iconKey: 'wifi' },
      { label: 'Private Kitchen', iconKey: 'kitchen' }, { label: '24/7 Security', iconKey: 'security' },
      { label: 'Ensuite Bathroom', iconKey: 'bathroom' }, { label: 'Backup Generator', iconKey: 'generator' },
    ],
    rules: ['No loud parties', 'Pets not allowed', 'Report maintenance issues immediately', 'No subleasing'],
    reviewList: [
      { name: 'Priscilla A.', rating: 5, comment: 'Absolutely worth every pesewa! The AC is a lifesaver and the kitchen is well equipped.', date: '1 week ago' },
      { name: 'Yaw F.', rating: 5, comment: 'Premium experience! Very clean and modern. The security team is top notch.', date: '3 weeks ago' },
      { name: 'Adwoa S.', rating: 5, comment: 'Best hostel in Kumasi, period. Will book again next year.', date: '2 months ago' },
    ],
  },
}

const amenityIconMap: Record<string, React.ReactNode> = {
  wifi: <Wifi size={18} className="text-orange-500" />,
  security: <Shield size={18} className="text-orange-500" />,
  water: <ShowerHead size={18} className="text-orange-500" />,
  study: <BookOpen size={18} className="text-orange-500" />,
  generator: <Zap size={18} className="text-orange-500" />,
  cctv: <Camera size={18} className="text-orange-500" />,
  gym: <Dumbbell size={18} className="text-orange-500" />,
  laundry: <Shirt size={18} className="text-orange-500" />,
  parking: <Car size={18} className="text-orange-500" />,
  kitchen: <ChefHat size={18} className="text-orange-500" />,
  ac: <Snowflake size={18} className="text-orange-500" />,
  bathroom: <Bath size={18} className="text-orange-500" />,
}

function StarRating({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={size}
          fill={i <= Math.round(value) ? '#F59E0B' : 'none'}
          color={i <= Math.round(value) ? '#F59E0B' : '#D1D5DB'}
          strokeWidth={2}
        />
      ))}
    </span>
  )
}

function HostelDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'amenities' | 'rules' | 'reviews'>('overview')
  const [isSaved, setIsSaved] = useState(false)

  const hostel = id ? HOSTELS_DB[id] : null

  if (!hostel) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4" style={{ backgroundColor: '#F9FAFB' }}>
        <span className="text-gray-300">
          <HomeIcon size={64} strokeWidth={1.5} />
        </span>
        <h2 className="text-xl font-bold text-gray-800">Hostel not found</h2>
        <button onClick={() => navigate('/browse')} className="rounded-xl px-6 py-2 font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
          Browse All Hostels
        </button>
      </div>
    )
  }

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'amenities', label: 'Amenities' },
    { key: 'rules', label: 'Rules' },
    { key: 'reviews', label: `Reviews (${hostel.reviews})` },
  ] as const

  const badgeColors: Record<string, string> = {
    'Top Rated': '#10B981', 'Popular': COLOR.PRIMARY, 'Premium': '#8B5CF6',
  }

  const gradientColors = ['#FF400D', '#8B5CF6', '#10B981', '#F59E0B', '#3B82F6']
  const gc = gradientColors[parseInt(hostel.id) % gradientColors.length]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .detail-section { animation: fadeUp 0.4s ease-out both; }
      `}</style>

      <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
        <Header onMenuToggle={() => setSidebarOpen(true)} />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Breadcrumb */}
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500">
            <button onClick={() => navigate('/home')} className="hover:text-orange-500 transition-colors">Home</button>
            <ChevronRight size={12} />
            <button onClick={() => navigate('/browse')} className="hover:text-orange-500 transition-colors">Browse</button>
            <ChevronRight size={12} />
            <span className="font-semibold text-gray-700">{hostel.name}</span>
          </nav>
        </div>

        <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
          {/* Hero image */}
          <div
            className="detail-section relative h-64 w-full overflow-hidden rounded-3xl sm:h-80"
            style={{ background: `linear-gradient(135deg, ${gc}25, ${gc}50)` }}
          >
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 opacity-20">
              <HomeIcon size={96} strokeWidth={1.5} />
            </div>
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.35))` }} />

            {/* Badge */}
            {hostel.badge && (
              <div className="absolute left-4 top-4">
                <span className="rounded-full px-3 py-1 text-xs font-bold text-white shadow-lg"
                  style={{ backgroundColor: badgeColors[hostel.badge] ?? COLOR.PRIMARY }}>
                  {hostel.badge}
                </span>
              </div>
            )}

            {/* Action buttons */}
            <div className="absolute right-4 top-4 flex gap-2">
              <button
                id="save-hostel-btn"
                onClick={() => setIsSaved(prev => !prev)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 shadow backdrop-blur-sm transition-all hover:scale-105"
              >
                <Heart
                  size={16}
                  strokeWidth={2.2}
                  fill={isSaved ? COLOR.PRIMARY : 'none'}
                  color={isSaved ? COLOR.PRIMARY : '#374151'}
                />
              </button>
              <button
                id="share-hostel-btn"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 shadow backdrop-blur-sm transition-all hover:scale-105"
              >
                <Share2 size={16} strokeWidth={2.2} color="#374151" />
              </button>
            </div>

            {/* Bottom info overlay */}
            <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
              <h1 className="text-2xl font-black text-white sm:text-3xl">{hostel.name}</h1>
              <p className="mt-1 flex items-center gap-1 text-sm text-white/80">
                <MapPin size={12} strokeWidth={2.5} />
                {hostel.location}
              </p>
            </div>
          </div>

          {/* Main content grid */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Left – main info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Rating + Tags */}
              <div className="detail-section flex flex-wrap items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <StarRating value={hostel.rating} size={18} />
                  <span className="font-bold text-gray-900">{hostel.rating}</span>
                  <span className="text-sm text-gray-500">({hostel.reviews} reviews)</span>
                </div>
                <div className="h-4 w-px bg-gray-200" />
                <div className="flex flex-wrap gap-1.5">
                  {hostel.tags.map(tag => (
                    <span key={tag} className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="ml-auto flex items-center gap-1 text-sm text-gray-600">
                  <Check size={14} strokeWidth={2.5} color="#10B981" />
                  <span className="font-semibold text-green-600">{hostel.rooms} rooms available</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="detail-section overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex border-b border-gray-100">
                  {tabs.map(tab => (
                    <button
                      key={tab.key}
                      id={`tab-${tab.key}`}
                      onClick={() => setActiveTab(tab.key)}
                      className="flex-1 py-3.5 text-xs font-bold transition-all sm:text-sm"
                      style={{
                        color: activeTab === tab.key ? COLOR.PRIMARY : '#6B7280',
                        borderBottom: activeTab === tab.key ? `2px solid ${COLOR.PRIMARY}` : '2px solid transparent',
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-5">
                  {activeTab === 'overview' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">About this Hostel</h2>
                      <p className="mt-2 text-sm leading-7 text-gray-600">{hostel.description}</p>
                      <div className="mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white text-sm" style={{ backgroundColor: COLOR.PRIMARY }}>
                          {hostel.caretaker.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{hostel.caretaker}</p>
                          <p className="text-xs text-gray-500">Property Caretaker · {hostel.caretakerPhone}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'amenities' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">What's Included</h2>
                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {hostel.amenities.map(amenity => (
                          <div key={amenity.label} className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50 p-3">
                            <span className="flex shrink-0 items-center justify-center">
                              {amenityIconMap[amenity.iconKey] || <Check size={18} className="text-orange-500" />}
                            </span>
                            <span className="text-xs font-semibold text-gray-700">{amenity.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'rules' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">House Rules</h2>
                      <ul className="mt-4 space-y-3">
                        {hostel.rules.map((rule, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
                              {i + 1}
                            </span>
                            {rule}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">Student Reviews</h2>
                      <div className="mt-4 space-y-4">
                        {hostel.reviewList.map((review, i) => (
                          <div key={i} className="rounded-xl bg-gray-50 p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
                                  {review.name[0]}
                                </div>
                                <span className="text-sm font-bold text-gray-900">{review.name}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <StarRating value={review.rating} size={12} />
                                <span className="text-xs text-gray-400">{review.date}</span>
                              </div>
                            </div>
                            <p className="mt-2 text-sm text-gray-600 leading-6">{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right – booking card */}
            <div className="detail-section">
              <div className="sticky top-20 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg">
                <div className="p-6">
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-black" style={{ color: COLOR.PRIMARY }}>
                      GH₵{hostel.price.toLocaleString()}
                    </span>
                    <span className="mb-1 text-sm text-gray-500">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Excluding electricity & utilities</p>

                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between rounded-xl bg-gray-50 px-4 py-2.5">
                      <span className="text-gray-500">Room Type</span>
                      <span className="font-semibold capitalize text-gray-800">{hostel.type}</span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-gray-50 px-4 py-2.5">
                      <span className="text-gray-500">Rooms Left</span>
                      <span className="font-semibold text-green-600">{hostel.rooms} available</span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-gray-50 px-4 py-2.5">
                      <span className="text-gray-500">City</span>
                      <span className="font-semibold text-gray-800">{hostel.city}</span>
                    </div>
                  </div>

                  <button
                    id="book-now-btn"
                    onClick={() => navigate(`/book/${hostel.id}`)}
                    disabled={!hostel.available}
                    className="mt-6 w-full rounded-2xl py-4 font-bold text-white shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{ backgroundColor: COLOR.PRIMARY }}
                  >
                    {hostel.available ? 'Book Now' : 'Fully Booked'}
                  </button>

                  <button
                    id="contact-caretaker-btn"
                    className="mt-3 w-full rounded-2xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 transition-all hover:border-orange-300 hover:text-orange-600"
                  >
                    Contact Caretaker
                  </button>
                </div>

                <div className="border-t border-gray-100 bg-green-50 px-6 py-3">
                  <p className="flex items-center gap-1.5 text-xs text-green-700">
                    <ShieldCheck size={13} strokeWidth={2.5} />
                    Verified & secure booking · No hidden charges
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default HostelDetails
