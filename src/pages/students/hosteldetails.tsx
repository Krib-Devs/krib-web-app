import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star, Heart, Share2, MapPin, Check, ShieldCheck, ChevronRight, Home as HomeIcon, Wifi, Shield, ShowerHead, BookOpen, Zap, Camera, Dumbbell, Shirt, Car, ChefHat, Snowflake, Bath, Loader2 } from 'lucide-react'
import COLOR from '../../../constants/color'
import { hostelService } from '../../../service/api'
import { extractPaginatedData, mapHostelDetailFromApi, mapReviewFromApi, type HostelDetailData } from '../../../service/hostelUtils'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'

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
  const [hostel, setHostel] = useState<HostelDetailData | null>(null)
  const [minRoomPrice, setMinRoomPrice] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHostel = async () => {
      if (!id) return
      try {
        setIsLoading(true)
        setFetchError(null)

        const token = localStorage.getItem('krib_token')
        const hostelPromise = token
          ? hostelService.getStudentHostelById(id).catch(() => hostelService.getPublicHostelById(id))
          : hostelService.getPublicHostelById(id)

        const [hostelRes, reviewsRes, roomsRes] = await Promise.all([
          hostelPromise,
          hostelService.getPublicHostelReviews(id).catch(() => ({ data: { data: [] } })),
          token
            ? hostelService.getStudentHostelRooms(id).catch(() => ({ data: { data: [] } }))
            : Promise.resolve({ data: { data: [] } }),
        ])

        const data = hostelRes.data?.data ?? hostelRes.data
        if (!data?.id) {
          setHostel(null)
          return
        }

        const detail = mapHostelDetailFromApi(data as Record<string, unknown>)
        const reviews = extractPaginatedData<Record<string, unknown>>(reviewsRes.data).map(mapReviewFromApi)
        detail.reviewList = reviews

        const rooms = extractPaginatedData<Record<string, unknown>>(roomsRes.data)
        const availableRoomCount = rooms.reduce((sum, r) => sum + Number(r.available_beds ?? 1), 0)
        const roomPrices = rooms.map(r => Number(r.price_per_month ?? r.price ?? 0)).filter(p => p > 0)
        const hasActiveRooms = rooms.some(r => Number(r.available_beds ?? 1) > 0)

        if (roomPrices.length) {
          const nextMinRoomPrice = Math.min(...roomPrices)
          setMinRoomPrice(nextMinRoomPrice)
          detail.price = nextMinRoomPrice
          detail.rooms = availableRoomCount
          detail.available = hasActiveRooms && detail.available
        } else {
          detail.rooms = availableRoomCount
          detail.available = hasActiveRooms && detail.available
        }

        setHostel(detail)
        if (detail.price === 0 && roomPrices.length) {
          setMinRoomPrice(Math.min(...roomPrices))
        }
      } catch (err) {
        console.error('Error fetching hostel:', err)
        setFetchError('Unable to load hostel details.')
        setHostel(null)
      } finally {
        setIsLoading(false)
      }
    }
    fetchHostel()
  }, [id])

  const handleSave = async () => {
    if (!id || !localStorage.getItem('krib_token')) {
      navigate('/login')
      return
    }
    try {
      if (isSaved) {
        await hostelService.removeSavedHostel(id)
        setIsSaved(false)
      } else {
        await hostelService.saveHostel(id)
        setIsSaved(true)
      }
    } catch (err) {
      console.error('Save hostel failed:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    )
  }

  if (!hostel) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4" style={{ backgroundColor: '#F9FAFB' }}>
        <span className="text-gray-300">
          <HomeIcon size={64} strokeWidth={1.5} />
        </span>
        <h2 className="text-xl font-bold text-gray-800">{fetchError || 'Hostel not found'}</h2>
        <button onClick={() => navigate('/browse')} className="rounded-xl px-6 py-2 font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
          Browse All Hostels
        </button>
      </div>
    )
  }

  const displayPrice = minRoomPrice || hostel.price
  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'amenities', label: 'Amenities' },
    { key: 'rules', label: 'Rules' },
    { key: 'reviews', label: `Reviews (${hostel.reviews || hostel.reviewList.length})` },
  ] as const

  const badgeColors: Record<string, string> = {
    Verified: '#10B981',
    Popular: COLOR.PRIMARY,
    Premium: '#8B5CF6',
  }

  const gradientColors = ['#FF400D', '#8B5CF6', '#10B981', '#F59E0B', '#3B82F6']
  const gc = gradientColors[parseInt(hostel.id, 10) % gradientColors.length] || gradientColors[0]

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
          <div
            className="detail-section relative h-64 w-full overflow-hidden rounded-3xl sm:h-80"
            style={{ background: `linear-gradient(135deg, ${gc}25, ${gc}50)` }}
          >
            {hostel.image ? (
              <img src={hostel.image} alt={hostel.name} className="h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 opacity-20">
                <HomeIcon size={96} strokeWidth={1.5} />
              </div>
            )}
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.35))` }} />

            {hostel.badge && (
              <div className="absolute left-4 top-4">
                <span className="rounded-full px-3 py-1 text-xs font-bold text-white shadow-lg"
                  style={{ backgroundColor: badgeColors[hostel.badge] ?? COLOR.PRIMARY }}>
                  {hostel.badge}
                </span>
              </div>
            )}

            <div className="absolute right-4 top-4 flex gap-2">
              <button
                id="save-hostel-btn"
                onClick={handleSave}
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

            <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
              <h1 className="text-2xl font-black text-white sm:text-3xl">{hostel.name}</h1>
              <p className="mt-1 flex items-center gap-1 text-sm text-white/80">
                <MapPin size={12} strokeWidth={2.5} />
                {hostel.location}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="detail-section flex flex-wrap items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                {hostel.rating > 0 && (
                  <>
                    <div className="flex items-center gap-2">
                      <StarRating value={hostel.rating} size={18} />
                      <span className="font-bold text-gray-900">{hostel.rating}</span>
                      <span className="text-sm text-gray-500">({hostel.reviews} reviews)</span>
                    </div>
                    <div className="h-4 w-px bg-gray-200" />
                  </>
                )}
                {hostel.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {hostel.tags.map(tag => (
                      <span key={tag} className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="ml-auto flex items-center gap-1 text-sm text-gray-600">
                  <Check size={14} strokeWidth={2.5} color="#10B981" />
                  <span className="font-semibold text-green-600">{hostel.rooms} beds available</span>
                </div>
              </div>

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
                      {(hostel.caretaker || hostel.caretakerPhone) && (
                        <div className="mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white text-sm" style={{ backgroundColor: COLOR.PRIMARY }}>
                            {hostel.caretaker.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{hostel.caretaker}</p>
                            {hostel.caretakerPhone && (
                              <p className="text-xs text-gray-500">Property Caretaker · {hostel.caretakerPhone}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'amenities' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">What's Included</h2>
                      {hostel.amenities.length > 0 ? (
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
                      ) : (
                        <p className="mt-4 text-sm text-gray-500">No amenities listed.</p>
                      )}
                    </div>
                  )}

                  {activeTab === 'rules' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">House Rules</h2>
                      {hostel.rules.length > 0 ? (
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
                      ) : (
                        <p className="mt-4 text-sm text-gray-500">No house rules listed.</p>
                      )}
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div>
                      <h2 className="text-base font-bold text-gray-900">Student Reviews</h2>
                      {hostel.reviewList.length > 0 ? (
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
                      ) : (
                        <p className="mt-4 text-sm text-gray-500">No reviews yet. Be the first to review after your stay!</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="detail-section">
              <div className="sticky top-20 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg">
                <div className="p-6">
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-black" style={{ color: COLOR.PRIMARY }}>
                      GH₵{displayPrice.toLocaleString()}
                    </span>
                    <span className="mb-1 text-sm text-gray-500">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Starting price per month</p>

                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between rounded-xl bg-gray-50 px-4 py-2.5">
                      <span className="text-gray-500">Room Type</span>
                      <span className="font-semibold capitalize text-gray-800">{hostel.type}</span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-gray-50 px-4 py-2.5">
                      <span className="text-gray-500">Beds Left</span>
                      <span className="font-semibold text-green-600">{hostel.rooms} available</span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-gray-50 px-4 py-2.5">
                      <span className="text-gray-500">City</span>
                      <span className="font-semibold text-gray-800">{hostel.city}</span>
                    </div>
                  </div>

                  <button
                    id="book-now-btn"
                    onClick={() => {
                      if (!localStorage.getItem('krib_token')) {
                        navigate('/login')
                        return
                      }
                      navigate(`/book/${hostel.id}`)
                    }}
                    disabled={!hostel.available}
                    className="mt-6 w-full rounded-2xl py-4 font-bold text-white shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{ backgroundColor: COLOR.PRIMARY }}
                  >
                    {hostel.available ? 'Book Now' : hostel.availabilityLabel}
                  </button>

                  {hostel.caretakerPhone && (
                    <a
                      id="contact-caretaker-btn"
                      href={`tel:${hostel.caretakerPhone}`}
                      className="mt-3 block w-full rounded-2xl border border-gray-200 py-3 text-center text-sm font-semibold text-gray-700 transition-all hover:border-orange-300 hover:text-orange-600"
                    >
                      Contact Caretaker
                    </a>
                  )}
                </div>

                <div className="border-t border-gray-100 bg-green-50 px-6 py-3">
                  <p className="flex items-center gap-1.5 text-xs text-green-700">
                    <ShieldCheck size={13} strokeWidth={2.5} />
                    Verified & secure booking via Paystack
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
