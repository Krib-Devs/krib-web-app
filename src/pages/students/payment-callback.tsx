import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, X, Loader2, Home as HomeIcon } from 'lucide-react'
import COLOR from '../../../constants/color'
import { paymentService } from '../../../service/api'
import Header from '../../components/student/header'
import Sidebar from '../../components/student/sidebar'

function PaymentCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading')
  const [message, setMessage] = useState('Verifying your payment...')
  const [bookingRef, setBookingRef] = useState<string | null>(null)

  useEffect(() => {
    const reference =
      searchParams.get('reference') ||
      searchParams.get('trxref') ||
      sessionStorage.getItem('krib_payment_reference')

    if (!reference) {
      setStatus('failed')
      setMessage('No payment reference found. Please check your bookings or try again.')
      return
    }

    const verify = async () => {
      try {
        const res = await paymentService.verify(reference)
        const data = res.data?.data ?? res.data
        const responseMessage = String(res.data?.message ?? data?.message ?? '')
        const statusValue = String(data?.status ?? data?.payment_status ?? data?.payment?.status ?? data?.payment?.payment_status ?? '').toLowerCase()
        sessionStorage.removeItem('krib_payment_reference')
        sessionStorage.removeItem('krib_pending_booking_id')

        if (
          statusValue === 'success' ||
          statusValue === 'paid' ||
          responseMessage.toLowerCase().includes('success')
        ) {
          setStatus('success')
          setMessage(responseMessage || 'Payment verified successfully. Your booking is being confirmed.')
          setBookingRef(String(data?.booking_id ?? data?.booking?.booking_id ?? data?.reference ?? reference))
        } else {
          setStatus('failed')
          setMessage(responseMessage || 'Payment could not be verified. Please contact support if you were charged.')
        }
      } catch (err: unknown) {
        sessionStorage.removeItem('krib_payment_reference')
        const axiosErr = err as { response?: { data?: { message?: string } } }
        setStatus('failed')
        setMessage(axiosErr.response?.data?.message || 'Payment verification failed. Please try again or contact support.')
      }
    }

    verify()
  }, [searchParams])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
        }
      `}</style>

      <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
        <Header onMenuToggle={() => setSidebarOpen(true)} />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
          {status === 'loading' && (
            <>
              <Loader2 className="h-14 w-14 animate-spin text-orange-500" />
              <h1 className="mt-6 text-2xl font-black text-gray-900">Processing Payment</h1>
              <p className="mt-2 max-w-sm text-gray-600">{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                <Check size={48} strokeWidth={2.5} color="#10B981" />
              </div>
              <h1 className="mt-6 text-3xl font-black text-gray-900">Payment Successful!</h1>
              <p className="mt-3 max-w-md text-gray-600">{message}</p>
              {bookingRef && (
                <p className="mt-2 text-sm text-gray-500">Reference: <span className="font-bold">{bookingRef}</span></p>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3 no-print">
                <button
                  onClick={() => navigate('/bookings')}
                  className="rounded-xl px-6 py-3 font-bold text-white shadow"
                  style={{ backgroundColor: COLOR.PRIMARY }}
                >
                  View My Bookings
                </button>
                <button
                  onClick={() => window.print()}
                  className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Print / Save Receipt
                </button>
                <button
                  onClick={() => navigate('/home')}
                  className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Go Home
                </button>
              </div>
            </>
          )}

          {status === 'failed' && (
            <>
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-red-100">
                <X size={48} strokeWidth={2.5} color="#EF4444" />
              </div>
              <h1 className="mt-6 text-3xl font-black text-gray-900">Payment Issue</h1>
              <p className="mt-3 max-w-md text-gray-600">{message}</p>
              <div className="mt-8 flex gap-3">
                <button
                  onClick={() => navigate('/bookings')}
                  className="rounded-xl px-6 py-3 font-bold text-white shadow"
                  style={{ backgroundColor: COLOR.PRIMARY }}
                >
                  Check Bookings
                </button>
                <button
                  onClick={() => navigate('/browse')}
                  className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <span className="flex items-center gap-2"><HomeIcon size={16} /> Browse Hostels</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default PaymentCallback
