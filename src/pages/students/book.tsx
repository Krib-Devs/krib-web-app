import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Check, MapPin, Smartphone, CreditCard, Info, Home as HomeIcon, Loader2 } from 'lucide-react'
import COLOR from '../../../constants/color'
import { bookingService, hostelService } from '../../../service/api'
import { extractPaginatedData, mapHostelDetailFromApi, type HostelDetailData } from '../../../service/hostelUtils'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'

const DURATION_OPTIONS = [
  { label: '1 Month', value: 1, discount: 0 },
  { label: '3 Months', value: 3, discount: 5 },
  { label: '6 Months', value: 6, discount: 10 },
  { label: '12 Months', value: 12, discount: 15 },
]

type Step = 1 | 2 | 3

function Book() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [step, setStep] = useState<Step>(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [hostel, setHostel] = useState<HostelDetailData | null>(null)
  const [rooms, setRooms] = useState<Array<{ id: number | string; room_type?: string; name?: string; price_per_month?: number; price?: number; available_beds?: number }>>([])
  const [isFetchingHostel, setIsFetchingHostel] = useState(true)

  const [bookingData, setBookingData] = useState({
    roomId: '',
    duration: 1,
    moveInDate: '',
    specialRequests: '',
    paymentMethod: 'card',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setBookingData(prev => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    if (!localStorage.getItem('krib_token')) {
      navigate('/login')
      return
    }

    const fetchHostelAndRooms = async () => {
      if (!id) return
      try {
        setIsFetchingHostel(true)
        const token = localStorage.getItem('krib_token')
        const hostelPromise = token
          ? hostelService.getStudentHostelById(id).catch(() => hostelService.getPublicHostelById(id))
          : hostelService.getPublicHostelById(id)

        const [hostelRes, roomsRes] = await Promise.all([
          hostelPromise,
          hostelService.getStudentHostelRooms(id).catch(() => ({ data: { data: [] } })),
        ])

        const data = hostelRes.data?.data ?? hostelRes.data
        if (data?.id) {
          const mapped = mapHostelDetailFromApi(data as Record<string, unknown>)
          setHostel(mapped)

          const roomsData = extractPaginatedData<Record<string, unknown>>(roomsRes.data)
          const availableRooms = roomsData.filter(r => Number(r.available_beds ?? r.beds_available ?? 0) > 0)
          setRooms(availableRooms as typeof rooms)
          if (availableRooms.length > 0) {
            setBookingData(prev => ({ ...prev, roomId: String(availableRooms[0].id) }))
          }
        }
      } catch (err) {
        console.error('Error fetching hostel:', err)
        setError('Unable to load hostel details.')
      } finally {
        setIsFetchingHostel(false)
      }
    }
    fetchHostelAndRooms()
  }, [id, navigate])

  if (isFetchingHostel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    )
  }

  if (!hostel) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <span className="text-gray-300">
          <HomeIcon size={64} strokeWidth={1.5} />
        </span>
        <h2 className="text-xl font-bold text-gray-800">{error || 'Hostel not found'}</h2>
        <button onClick={() => navigate('/browse')} className="rounded-xl px-6 py-2 font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
          Browse Hostels
        </button>
      </div>
    )
  }

  if (rooms.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <HomeIcon size={64} className="text-gray-300" strokeWidth={1.5} />
        <h2 className="text-xl font-bold text-gray-800">No rooms available</h2>
        <p className="text-sm text-gray-500">All rooms at this hostel are currently booked.</p>
        <button onClick={() => navigate(`/hostel/${id}`)} className="rounded-xl px-6 py-2 font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
          Back to Hostel
        </button>
      </div>
    )
  }

  const selectedRoom = rooms.find(r => String(r.id) === bookingData.roomId)
  const roomPrice = selectedRoom ? Number(selectedRoom.price_per_month ?? selectedRoom.price ?? 0) : 0
  const selectedDuration = DURATION_OPTIONS.find(d => d.value === bookingData.duration)!
  const subtotal = roomPrice * bookingData.duration
  const discountAmount = Math.round(subtotal * selectedDuration.discount / 100)
  const total = subtotal - discountAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      if (!bookingData.roomId) throw new Error('No room selected')

      const checkInDate = bookingData.moveInDate
      const dateObj = new Date(checkInDate)
      dateObj.setMonth(dateObj.getMonth() + bookingData.duration)
      const checkOutDate = dateObj.toISOString().split('T')[0]

      const res = await bookingService.create({
        room_id: bookingData.roomId,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        notes: bookingData.specialRequests || undefined,
        payment_method: bookingData.paymentMethod,
      })

      const payload = res.data?.data ?? res.data
      const paymentUrl = payload?.authorization_url
      const reference = payload?.reference

      if (reference) {
        sessionStorage.setItem('krib_payment_reference', String(reference))
      }
      if (payload?.id) {
        sessionStorage.setItem('krib_pending_booking_id', String(payload.id))
      }

      if (paymentUrl) {
        window.location.href = paymentUrl
        return
      }

      setError('Booking created but payment could not be initialized. Check your bookings.')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setError(axiosErr.response?.data?.message || 'Booking failed. Please check if the room is available.')
    } finally {
      setIsLoading(false)
    }
  }

  const steps = [
    { num: 1, label: 'Stay Details' },
    { num: 2, label: 'Payment' },
    { num: 3, label: 'Confirm' },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
        input:focus, select:focus, textarea:focus { outline: none; }
        @keyframes stepFade {
          0% { opacity: 0; transform: translateX(10px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        .step-content { animation: stepFade 0.3s ease-out both; }
      `}</style>

      <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
        <Header onMenuToggle={() => setSidebarOpen(true)} />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
          <button
            id="book-back-btn"
            onClick={() => navigate(-1)}
            className="mb-5 flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back to Details
          </button>

          <div className="mb-8 flex items-center justify-center">
            {steps.map((s, i) => (
              <div key={s.num} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all"
                    style={{
                      backgroundColor: step >= s.num ? COLOR.PRIMARY : '#E5E7EB',
                      color: step >= s.num ? 'white' : '#9CA3AF',
                    }}
                  >
                    {step > s.num ? <Check size={14} strokeWidth={3} /> : s.num}
                  </div>
                  <span className="mt-1 text-xs font-semibold" style={{ color: step >= s.num ? COLOR.PRIMARY : '#9CA3AF' }}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mb-4 mx-3 h-0.5 w-12 transition-all" style={{ backgroundColor: step > s.num ? COLOR.PRIMARY : '#E5E7EB' }} />
                )}
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg">
            <div className="border-b border-gray-100 px-6 py-4" style={{ background: `linear-gradient(90deg, ${COLOR.SECONDARY}, white)` }}>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-gray-400" style={{ backgroundColor: `${COLOR.PRIMARY}15` }}>
                  <HomeIcon size={24} strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">{hostel.name}</h2>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin size={10} strokeWidth={2.5} />
                    {hostel.location}
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-sm font-black" style={{ color: COLOR.PRIMARY }}>GH₵{roomPrice.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">/month</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="mx-6 mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6">
              {step === 1 && (
                <div className="step-content space-y-5">
                  <h3 className="text-lg font-bold text-gray-900">Stay Details</h3>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Room</label>
                    <select
                      name="roomId"
                      value={bookingData.roomId}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                    >
                      {rooms.map(room => (
                        <option key={room.id} value={room.id}>
                          {room.room_type || room.name || `Room ${room.id}`} — GH₵{Number(room.price_per_month ?? room.price ?? 0).toLocaleString()}/month
                          {room.available_beds != null ? ` (${room.available_beds} beds left)` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Duration</label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {DURATION_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          id={`duration-${opt.value}`}
                          onClick={() => setBookingData(prev => ({ ...prev, duration: opt.value }))}
                          className="relative rounded-xl border p-3 text-center text-sm font-bold transition-all"
                          style={{
                            borderColor: bookingData.duration === opt.value ? COLOR.PRIMARY : '#E5E7EB',
                            backgroundColor: bookingData.duration === opt.value ? `${COLOR.PRIMARY}10` : 'white',
                            color: bookingData.duration === opt.value ? COLOR.PRIMARY : '#374151',
                          }}
                        >
                          {opt.label}
                          {opt.discount > 0 && (
                            <span className="absolute -top-2 -right-2 rounded-full bg-green-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              -{opt.discount}%
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="moveInDate" className="block text-sm font-semibold text-gray-700 mb-2">Move-in Date</label>
                    <input
                      type="date"
                      id="moveInDate"
                      name="moveInDate"
                      value={bookingData.moveInDate}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 transition-all focus:border-orange-400 focus:ring-2 focus:ring-orange-100 hover:border-gray-300"
                    />
                  </div>

                  <div>
                    <label htmlFor="specialRequests" className="block text-sm font-semibold text-gray-700 mb-2">
                      Special Requests <span className="font-normal text-gray-400">(Optional)</span>
                    </label>
                    <textarea
                      id="specialRequests"
                      name="specialRequests"
                      value={bookingData.specialRequests}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Any specific requirements or questions..."
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 transition-all focus:border-orange-400 focus:ring-2 focus:ring-orange-100 hover:border-gray-300 resize-none"
                    />
                  </div>

                  <div className="rounded-2xl bg-gray-50 p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600"><span>GH₵{roomPrice} × {bookingData.duration} month{bookingData.duration > 1 ? 's' : ''}</span><span>GH₵{subtotal.toLocaleString()}</span></div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-green-600"><span>Discount ({selectedDuration.discount}%)</span><span>-GH₵{discountAmount.toLocaleString()}</span></div>
                    )}
                    <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-gray-900">
                      <span>Estimated Total</span><span style={{ color: COLOR.PRIMARY }}>GH₵{total.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-gray-400">First month charged at booking. Payment processed securely via Paystack.</p>
                  </div>

                  <button
                    type="button"
                    id="step1-next-btn"
                    onClick={() => setStep(2)}
                    disabled={!bookingData.moveInDate}
                    className="w-full rounded-2xl py-4 font-bold text-white shadow transition-all hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: COLOR.PRIMARY }}
                  >
                    Continue to Payment →
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="step-content space-y-5">
                  <h3 className="text-lg font-bold text-gray-900">Payment Method</h3>
                  <p className="text-sm text-gray-500">Choose how you'd like to pay. You'll be redirected to Paystack to complete payment securely.</p>

                  <div className="flex gap-3">
                    {[
                      { value: 'mobile_money', label: 'Mobile Money', icon: <Smartphone size={16} /> },
                      { value: 'card', label: 'Card', icon: <CreditCard size={16} /> },
                    ].map(method => (
                      <button
                        key={method.value}
                        type="button"
                        id={`payment-${method.value}`}
                        onClick={() => setBookingData(prev => ({ ...prev, paymentMethod: method.value }))}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition-all"
                        style={{
                          borderColor: bookingData.paymentMethod === method.value ? COLOR.PRIMARY : '#E5E7EB',
                          backgroundColor: bookingData.paymentMethod === method.value ? `${COLOR.PRIMARY}10` : 'white',
                          color: bookingData.paymentMethod === method.value ? COLOR.PRIMARY : '#374151',
                        }}
                      >
                        {method.icon} {method.label}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                    <p className="font-semibold">Secure Paystack Checkout</p>
                    <p className="mt-1 text-xs">Card details and Mobile Money prompts are handled by Paystack — not stored on Krib.</p>
                  </div>

                  <div className="flex gap-3">
                    <button type="button" id="step2-back-btn" onClick={() => setStep(1)} className="flex-1 rounded-2xl border border-gray-200 py-3.5 font-semibold text-gray-600 hover:bg-gray-50 transition-colors">← Back</button>
                    <button type="button" id="step2-next-btn" onClick={() => setStep(3)} className="flex-1 rounded-2xl py-3.5 font-bold text-white shadow transition-all hover:opacity-90 active:scale-95" style={{ backgroundColor: COLOR.PRIMARY }}>
                      Review Order →
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="step-content space-y-5">
                  <h3 className="text-lg font-bold text-gray-900">Confirm Booking</h3>

                  <div className="rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
                    {[
                      { label: 'Hostel', value: hostel.name },
                      { label: 'Location', value: hostel.location },
                      { label: 'Room', value: selectedRoom?.room_type || selectedRoom?.name || '—' },
                      { label: 'Duration', value: selectedDuration.label },
                      { label: 'Move-in Date', value: bookingData.moveInDate || '—' },
                      { label: 'Payment', value: bookingData.paymentMethod === 'mobile_money' ? 'Mobile Money (Paystack)' : 'Debit/Credit Card (Paystack)' },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between px-4 py-3 text-sm">
                        <span className="text-gray-500">{row.label}</span>
                        <span className="font-semibold text-gray-900">{row.value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between px-4 py-3 text-sm font-bold bg-orange-50">
                      <span style={{ color: COLOR.PRIMARY }}>Amount Due (1st month)</span>
                      <span style={{ color: COLOR.PRIMARY }}>GH₵{roomPrice.toLocaleString()}</span>
                    </div>
                  </div>

                  <p className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
                    <Info className="mt-0.5 shrink-0" size={13} strokeWidth={2.5} />
                    By confirming, you agree to Krib's Terms of Service. You'll be redirected to Paystack to complete payment. Your booking is confirmed once payment succeeds.
                  </p>

                  <div className="flex gap-3">
                    <button type="button" id="step3-back-btn" onClick={() => setStep(2)} className="flex-1 rounded-2xl border border-gray-200 py-3.5 font-semibold text-gray-600 hover:bg-gray-50 transition-colors">← Back</button>
                    <button
                      type="submit"
                      id="confirm-booking-btn"
                      disabled={isLoading}
                      className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3.5 font-bold text-white shadow transition-all hover:opacity-90 active:scale-95 disabled:opacity-70"
                      style={{ backgroundColor: COLOR.PRIMARY }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        `Pay GH₵${roomPrice.toLocaleString()} via Paystack`
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default Book
