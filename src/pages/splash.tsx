import COLOR from '../../constants/color'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
// import Swal from 'sweetalert2'
function Splash() {
  const highlights = ['Fast search', 'Smart booking', 'Easy move-in']
  const navigate = useNavigate()
  useEffect(()=>{
    setTimeout(()=>{
      navigate("/signup")
    }, 5000)
  }, [])

  // useEffect(()=>{
  //   Swal.fire({
  //     title: 'Welcome to Krib!',
  //     text: 'Discover a place that feels like home, with ease and confidence.',
  //     icon: 'info',
  //     confirmButtonColor: COLOR.PRIMARY,
  //   })
  // })

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10"
      style={{ background: COLOR.PRIMARY }}
    >
      <style>{`
        @keyframes floaty {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-12px) scale(1.04); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.75; transform: scale(1.08); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes popIn {
          0% { opacity: 0; transform: translateY(18px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes drift {
          0% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(20px, -18px, 0) rotate(6deg); }
          100% { transform: translate3d(-12px, 10px, 0) rotate(-4deg); }
        }
        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(0px) rotate(0deg); }
          50% { transform: rotate(180deg) translateX(22px) rotate(-180deg); }
          100% { transform: rotate(360deg) translateX(0px) rotate(-360deg); }
        }
      `}</style>

      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute left-[-8%] top-[8%] h-56 w-56 rounded-full blur-3xl"
          style={{ backgroundColor: `${COLOR.PRIMARY}22`, animation: 'floaty 6s ease-in-out infinite' }}
        />
        <div
          className="absolute bottom-[6%] right-[-6%] h-64 w-64 rounded-full blur-3xl"
          style={{ backgroundColor: `${COLOR.PRIMARY}22`, animation: 'floaty 7s ease-in-out infinite reverse' }}
        />
        <div
          className="absolute left-[12%] top-[22%] h-28 w-28 rounded-[30px] border border-white/50 bg-white/30 backdrop-blur-md"
          style={{ transform: 'rotate(-18deg)', animation: 'drift 8s ease-in-out infinite' }}
        />
        <div
          className="absolute bottom-[18%] left-[8%] h-20 w-20 rounded-full border border-white/50 bg-white/20 shadow-[0_10px_30px_rgba(255,64,13,0.12)] backdrop-blur-md"
          style={{ animation: 'orbit 10s linear infinite' }}
        />
        <div
          className="absolute right-[15%] top-[18%] h-24 w-36 rounded-[24px] border border-white/60 bg-gradient-to-br from-white/40 to-orange-100/30 shadow-lg backdrop-blur-xl"
          style={{ transform: 'perspective(800px) rotateX(18deg) rotateY(-16deg)', animation: 'drift 9s ease-in-out infinite reverse' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[32px] border border-white/80 bg-white/90 p-8 shadow-[0_20px_70px_rgba(255,64,13,0.18)] backdrop-blur-xl">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{
            background: `linear-gradient(90deg, ${COLOR.PRIMARY}, #ff8a5b, ${COLOR.PRIMARY})`,
            animation: 'shimmer 2.8s linear infinite'
          }}
        />
        <div
          className="absolute -top-12 -right-12 h-32 w-32 rounded-full blur-3xl opacity-70"
          style={{ backgroundColor: `${COLOR.PRIMARY}25`, animation: 'pulseGlow 3.4s ease-in-out infinite' }}
        />
        <div
          className="absolute -bottom-14 -left-10 h-32 w-32 rounded-full blur-3xl opacity-60"
          style={{ backgroundColor: `${COLOR.PRIMARY}25`, animation: 'pulseGlow 3.8s ease-in-out infinite' }}
        />

        <div className="relative flex flex-col items-center text-center">
          <div
            className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl text-4xl font-black text-white shadow-[0_12px_35px_rgba(255,64,13,0.25)]"
            style={{ backgroundColor: COLOR.PRIMARY, animation: 'popIn 0.8s ease-out both' }}
          >
            K
          </div>

          <h1 className="text-4xl font-black tracking-tight" style={{ color: COLOR.TEXT }}>
            Krib
          </h1>
          <p className="mt-3 text-lg font-semibold" style={{ color: COLOR.TEXT }}>
            Find • Book • Move In
          </p>
          <p className="mt-2 max-w-xs text-sm leading-6 text-gray-600">
            Discover a place that feels like home, with ease and confidence.
          </p>

          <div className="mt-8 flex items-center gap-3 rounded-full border border-orange-100 bg-orange-50 px-4 py-2 shadow-sm">
            <div role="status" className="flex items-center gap-2">
              <Loader2
                className="h-6 w-6 animate-spin"
                style={{ color: COLOR.PRIMARY }}
              />
              <span className="text-sm font-semibold" style={{ color: COLOR.PRIMARY }}>
                Loading your experience...
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {highlights.map((item) => (
              <span
                key={item}
                className="rounded-full border border-orange-100 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Splash