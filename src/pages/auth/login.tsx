import type { FormEvent, ChangeEvent } from 'react'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import COLOR from '../../../constants/color'
import Swal from 'sweetalert2'
import api from '../../../service/api'
function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    // Form submission logic would go here
    // console.log('Form data:', formData)
    
    // try{
    //     const response = await api.post('api/auth/student/login', formData)
    //     console.log('Login successful:', response.data)
    //     if(response.data.code === 200){
    //         localStorage.setItem('krib_token', response.data.token)
    //         Swal.fire({
    //             icon: 'success',
    //             title: response.data.message || 'Login Successful',
    //             text: 'You have successfully logged in.',
    //             confirmButtonColor: COLOR.PRIMARY,
    //         }).then(() => {
    //             window.location.href = '/home'
    //         })
    //     }else{
    //         Swal.fire({
    //             icon: 'error',
    //             title: 'Login Failed',
    //             text: response.data.message || 'An error occurred during login.',
    //             confirmButtonColor: COLOR.PRIMARY,
    //         })
    //     }
    // } catch (error) {
    //     console.error('Login failed:', error)
    //     Swal.fire({
    //         icon: 'error',
    //         title: 'Login Failed',
    //         text: 'An error occurred during login.',
    //         confirmButtonColor: COLOR.PRIMARY,
    //     })
    // }finally{
    //     setIsLoading(false)

    // }

    try {
      const response = await api.post('/api/auth/student/login', formData)
      const payload = response.data?.data ?? response.data
      const token = payload?.token ?? payload?.access_token ?? response.data?.token ?? response.data?.access_token ?? payload?.accessToken ?? response.data?.accessToken
      const message = response.data?.message ?? payload?.message ?? 'Login Successful'

      if (token) {
        localStorage.setItem('krib_token', token)
      } else {
        throw new Error('No auth token received from server')
      }

      await Swal.fire({
        icon: 'success',
        title: message,
        text: 'You have successfully logged in.',
        confirmButtonColor: COLOR.PRIMARY,
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false
      })

      window.location.href = '/home'
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string; error?: string } } }
      Swal.fire({
        icon: 'error',
        title: 'Login Failed',
        text: err.response?.data?.message || err.response?.data?.error || 'Something went wrong. Please check your credentials.',
        confirmButtonColor: COLOR.PRIMARY,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10"
      style={{ background: `linear-gradient(135deg, ${COLOR.SECONDARY} 0%, #ffffff 100%)` }}
    >
      <style>{`
        @keyframes slideUp {
          0% { opacity: 0; transform: translateY(24px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        input:focus {
          outline: none !important;
        }
      `}</style>

      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute left-[-8%] top-[10%] h-56 w-56 rounded-full blur-3xl opacity-40"
          style={{ backgroundColor: `${COLOR.PRIMARY}22` }}
        />
        <div
          className="absolute bottom-[5%] right-[-6%] h-64 w-64 rounded-full blur-3xl opacity-30"
          style={{ backgroundColor: `${COLOR.PRIMARY}22` }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[32px] border border-white/80 bg-white/95 p-8 shadow-[0_20px_70px_rgba(255,64,13,0.12)] backdrop-blur-xl">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ background: `linear-gradient(90deg, ${COLOR.PRIMARY}, #ff8a5b, ${COLOR.PRIMARY})` }}
        />

        <div className="flex flex-col items-center text-center mb-8">
          <div
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-black text-white shadow-[0_12px_35px_rgba(255,64,13,0.25)]"
            style={{ backgroundColor: COLOR.PRIMARY, animation: 'float 3s ease-in-out infinite' }}
          >
            K
          </div>
          <h1 className="text-3xl font-black tracking-tight" style={{ color: COLOR.TEXT }}>
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-gray-600">Sign in to find your perfect home</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div style={{ animation: 'slideUp 0.6s ease-out both' }}>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              required
            />
          </div>

          {/* Password Field */}
          <div style={{ animation: 'slideUp 0.7s ease-out both' }}>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              required
              minLength={6}
            />
          </div>

          {/* Forgot Password Link */}
          <div className="flex justify-end" style={{ animation: 'slideUp 0.8s ease-out both' }}>
            <a href="#" className="text-xs font-semibold" style={{ color: COLOR.PRIMARY }}>
              Forgot password?
            </a>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: COLOR.PRIMARY,
              animation: 'slideUp 0.9s ease-out both'
            }}
            className="mt-8 w-full rounded-xl py-3 px-4 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          {/* Signup Link */}
          <div className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <a href="/signup" className="font-semibold" style={{ color: COLOR.PRIMARY }}>
              Create one
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login