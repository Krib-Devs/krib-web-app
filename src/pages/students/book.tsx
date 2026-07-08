import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Check, MapPin, Smartphone, CreditCard, Info, Home as HomeIcon } from 'lucide-react'
import COLOR from '../../../constants/color'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'

const HOSTELS_SIMPLE: Record<string, { name: string; price: number; location: string; type: string }> = {
  '1': { name: 'Greenfield Hostel', price: 850, location: 'Near University of Ghana, Legon', type: 'single' },
  '2': { name: 'Prime Lodge', price: 620, location: 'Madina, Accra', type: 'shared' },
  '3': { name: 'Campus View Suites', price: 1100, location: 'Ayeduase, Kumasi', type: 'selfcontain' },
  '4': { name: 'Sunrise Apartments', price: 780, location: 'East Legon, Accra', type: 'studio' },
}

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
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  const hostel = id ? HOSTELS_SIMPLE[id] : null

  const [bookingData, setBookingData] = useState({
    duration: 1,
    moveInDate: '',
    specialRequests: '',
    paymentMethod: 'mobile_money',
    momoNumber: '',
    momoNetwork: 'mtn',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setBookingData(prev => ({ ...prev, [name]: value }))
  }

  if (!hostel) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <span className="text-gray-300">
          <HomeIcon size={64} strokeWidth={1.5} />
        </span>
        <h2 className="text-xl font-bold text-gray-800">Hostel not found</h2>
        <button onClick={() => navigate('/browse')} className="rounded-xl px-6 py-2 font-bold text-white" style={{ backgroundColor: COLOR.PRIMARY }}>
          Browse Hostels
        </button>
      </div>
    )
  }

  const selectedDuration = DURATION_OPTIONS.find(d => d.value === bookingData.duration)!
  const subtotal = hostel.price * bookingData.duration
  const discountAmount = Math.round(subtotal * selectedDuration.discount / 100)
  const total = subtotal - discountAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2200))
    setIsLoading(false)
    setPaymentSuccess(true)
  }

  if (paymentSuccess) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
          * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
          @keyframes successPop {
            0% { transform: scale(0.6); opacity: 0; }
            70% { transform: scale(1.1); }
            100% { transform: scale(1); opacity: 1; }
          }
          .success-icon { animation: successPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        `}</style>
        <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
          <Header onMenuToggle={() => setSidebarOpen(true)} />
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
            <div className="success-icon flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
              <Check size={48} strokeWidth={2.5} color="#10B981" />
            </div>
            <h1 className="mt-6 text-3xl font-black text-gray-900">Booking Confirmed! 🎉</h1>
            <p className="mt-3 max-w-sm text-gray-600">
              Your booking at <span className="font-bold text-gray-900">{hostel.name}</span> has been confirmed.
              A confirmation has been sent to your email.
            </p>
            <div className="mt-6 w-full max-w-sm rounded-2xl border border-green-100 bg-green-50 p-5 text-left">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Hostel</span><span className="font-bold text-gray-900">{hostel.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Duration</span><span className="font-bold text-gray-900">{selectedDuration.label}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Move-in</span><span className="font-bold text-gray-900">{bookingData.moveInDate || 'TBD'}</span></div>
                <div className="flex justify-between border-t border-green-200 pt-2"><span className="text-gray-500">Total Paid</span><span className="font-black text-green-700">GH₵{total.toLocaleString()}</span></div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                id="success-view-bookings"
                onClick={() => navigate('/bookings')}
                className="rounded-xl px-6 py-3 font-bold text-white shadow"
                style={{ backgroundColor: COLOR.PRIMARY }}
              >
                View My Bookings
              </button>
              <button
                id="success-go-home"
                onClick={() => navigate('/home')}
                className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      </>
    )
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
          {/* Back */}
          <button
            id="book-back-btn"
            onClick={() => navigate(-1)}
            className="mb-5 flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back to Details
          </button>

          {/* Stepper */}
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
                    {step > s.num
                      ? <Check size={14} strokeWidth={3} />
                      : s.num}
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

          {/* Card */}
          <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg">
            {/* Hostel summary */}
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
                  <p className="text-sm font-black" style={{ color: COLOR.PRIMARY }}>GH₵{hostel.price.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">/month</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {/* Step 1 – Stay Details */}
              {step === 1 && (
                <div className="step-content space-y-5">
                  <h3 className="text-lg font-bold text-gray-900">Stay Details</h3>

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

                  {/* Price summary */}
                  <div className="rounded-2xl bg-gray-50 p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600"><span>GH₵{hostel.price} × {bookingData.duration} month{bookingData.duration > 1 ? 's' : ''}</span><span>GH₵{subtotal.toLocaleString()}</span></div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-green-600"><span>Discount ({selectedDuration.discount}%)</span><span>-GH₵{discountAmount.toLocaleString()}</span></div>
                    )}
                    <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-gray-900">
                      <span>Total</span><span style={{ color: COLOR.PRIMARY }}>GH₵{total.toLocaleString()}</span>
                    </div>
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

              {/* Step 2 – Payment */}
              {step === 2 && (
                <div className="step-content space-y-5">
                  <h3 className="text-lg font-bold text-gray-900">Payment Method</h3>

                  <div className="flex gap-3">
                    {[
                      { value: 'mobile_money', label: 'Mobile Money', icon: '📱' },
                      { value: 'card', label: 'Card', icon: '💳' },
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
                        {method.value === 'mobile_money' ? <Smartphone size={16} /> : <CreditCard size={16} />} {method.label}
                      </button>
                    ))}
                  </div>

                  {bookingData.paymentMethod === 'mobile_money' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Network</label>
                        <select
                          name="momoNetwork"
                          id="momoNetwork"
                          value={bookingData.momoNetwork}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                        >
                          <option value="mtn">MTN Mobile Money</option>
                          <option value="vodafone">Vodafone Cash</option>
                          <option value="airteltigo">AirtelTigo Money</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="momoNumber" className="block text-sm font-semibold text-gray-700 mb-2">Mobile Money Number</label>
                        <input
                          type="tel"
                          id="momoNumber"
                          name="momoNumber"
                          value={bookingData.momoNumber}
                          onChange={handleChange}
                          placeholder="024 XXX XXXX"
                          required
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 hover:border-gray-300"
                        />
                      </div>
                    </div>
                  )}

                  {bookingData.paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="cardName" className="block text-sm font-semibold text-gray-700 mb-2">Cardholder Name</label>
                        <input type="text" id="cardName" name="cardName" value={bookingData.cardName} onChange={handleChange} placeholder="John Doe" required className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100" />
                      </div>
                      <div>
                        <label htmlFor="cardNumber" className="block text-sm font-semibold text-gray-700 mb-2">Card Number</label>
                        <input type="text" id="cardNumber" name="cardNumber" value={bookingData.cardNumber} onChange={handleChange} placeholder="1234 5678 9012 3456" required maxLength={19} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="cardExpiry" className="block text-sm font-semibold text-gray-700 mb-2">Expiry</label>
                          <input type="text" id="cardExpiry" name="cardExpiry" value={bookingData.cardExpiry} onChange={handleChange} placeholder="MM/YY" required maxLength={5} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100" />
                        </div>
                        <div>
                          <label htmlFor="cardCvv" className="block text-sm font-semibold text-gray-700 mb-2">CVV</label>
                          <input type="password" id="cardCvv" name="cardCvv" value={bookingData.cardCvv} onChange={handleChange} placeholder="•••" required maxLength={4} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button type="button" id="step2-back-btn" onClick={() => setStep(1)} className="flex-1 rounded-2xl border border-gray-200 py-3.5 font-semibold text-gray-600 hover:bg-gray-50 transition-colors">← Back</button>
                    <button type="button" id="step2-next-btn" onClick={() => setStep(3)} className="flex-1 rounded-2xl py-3.5 font-bold text-white shadow transition-all hover:opacity-90 active:scale-95" style={{ backgroundColor: COLOR.PRIMARY }}>
                      Review Order →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3 – Confirm */}
              {step === 3 && (
                <div className="step-content space-y-5">
                  <h3 className="text-lg font-bold text-gray-900">Confirm Booking</h3>

                  <div className="rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
                    {[
                      { label: 'Hostel', value: hostel.name },
                      { label: 'Location', value: hostel.location },
                      { label: 'Room Type', value: hostel.type.charAt(0).toUpperCase() + hostel.type.slice(1) },
                      { label: 'Duration', value: selectedDuration.label },
                      { label: 'Move-in Date', value: bookingData.moveInDate || '—' },
                      { label: 'Payment', value: bookingData.paymentMethod === 'mobile_money' ? `MoMo (${bookingData.momoNumber})` : 'Debit/Credit Card' },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between px-4 py-3 text-sm">
                        <span className="text-gray-500">{row.label}</span>
                        <span className="font-semibold text-gray-900">{row.value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between px-4 py-3 text-sm font-bold bg-orange-50">
                      <span style={{ color: COLOR.PRIMARY }}>Total Amount</span>
                      <span style={{ color: COLOR.PRIMARY }}>GH₵{total.toLocaleString()}</span>
                    </div>
                  </div>

                  <p className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
                    <Info className="mt-0.5 shrink-0" size={13} strokeWidth={2.5} />
                    By confirming, you agree to Krib's Terms of Service and cancellation policy. You will receive a prompt on your payment method to authorize this transaction.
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
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 100 101" fill="none">
                            <path d="M100 50.59C100 78.2 77.61 100.59 50 100.59C22.39 100.59 0 78.2 0 50.59C0 22.98 22.39.59 50 .59C77.61.59 100 22.98 100 50.59ZM9.08 50.59C9.08 73.19 27.4 91.51 50 91.51C72.6 91.51 90.92 73.19 90.92 50.59C90.92 27.99 72.6 9.67 50 9.67C27.4 9.67 9.08 27.99 9.08 50.59Z" fill="currentColor" opacity=".3" />
                            <path d="M93.97 39.04C96.39 38.4 97.86 35.91 97.01 33.55C95.29 28.82 92.87 24.37 89.82 20.35C85.85 15.12 80.88 10.72 75.21 7.41C69.54 4.1 63.28 1.94 56.77 1.05C51.77.37 46.7.45 41.73 1.28C39.26 1.69 37.81 4.2 38.45 6.62C39.09 9.05 41.57 10.47 44.05 10.11C47.85 9.55 51.72 9.53 55.54 10.05C60.86 10.78 65.99 12.55 70.63 15.26C75.27 17.96 79.33 21.56 82.58 25.84C84.92 28.91 86.8 32.29 88.18 35.88C89.08 38.22 91.54 39.68 93.97 39.04Z" fill="currentColor" />
                          </svg>
                          Processing...
                        </>
                      ) : (
                        `Pay GH₵${total.toLocaleString()}`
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
