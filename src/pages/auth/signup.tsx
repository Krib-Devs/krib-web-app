import type { FormEvent, ChangeEvent } from 'react'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import COLOR from '../../../constants/color'
import api from '../../../service/api'
import Swal from 'sweetalert2'
function SignUp() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_number: '',
    password: '',
    password_confirmation: '',
    university: ''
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
    
    try{
        const response = await api.post('api/auth/student/register', formData)
        console.log('Registration successful:', response.data)
        if(response.data.code === 201){
            Swal.fire({
                icon: 'success',
                title: 'Registration Successful',
                text: 'You have successfully registered. Please log in.',
                confirmButtonColor: COLOR.PRIMARY,
            }).then(() => {
                window.location.href = '/login'
            })
        }else{
            Swal.fire({
                icon: 'error',
                title: 'Registration Failed',
                text: response.data.message || 'An error occurred during registration.',
                confirmButtonColor: COLOR.PRIMARY,
            })
        }
    } catch (error) {
        console.error('Registration failed:', error)
        Swal.fire({
            icon: 'error',
            title: 'Registration Failed',
            text: 'An error occurred during registration.',
            confirmButtonColor: COLOR.PRIMARY,
        })
    }finally{
        
        console.log('Form data:', formData)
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

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-[32px] border border-white/80 bg-white/95 p-8 shadow-[0_20px_70px_rgba(255,64,13,0.12)] backdrop-blur-xl md:p-10">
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
            Join Krib
          </h1>
          <p className="mt-2 text-sm text-gray-600">Find your perfect home today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name Field */}
          <div style={{ animation: 'slideUp 0.6s ease-out both' }}>
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              required
              maxLength={255}
            />
          </div>

          {/* Email Field */}
          <div style={{ animation: 'slideUp 0.7s ease-out both' }}>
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

          {/* Phone Number Field */}
          <div style={{ animation: 'slideUp 0.8s ease-out both' }}>
            <label htmlFor="phone_number" className="block text-sm font-semibold text-gray-700 mb-2">
              Phone Number <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              placeholder="+1 (555) 123-4567"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          {/* University Field */}
          <div style={{ animation: 'slideUp 0.9s ease-out both' }}>
            <label htmlFor="university" className="block text-sm font-semibold text-gray-700 mb-2">
              University <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              id="university"
              name="university"
              value={formData.university}
              onChange={handleChange}
              placeholder="Your University"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              maxLength={255}
            />
          </div>

          {/* Password Field */}
          <div style={{ animation: 'slideUp 1s ease-out both' }}>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              required
              minLength={6}
            />
          </div>

          {/* Confirm Password Field */}
          <div style={{ animation: 'slideUp 1.1s ease-out both' }}>
            <label htmlFor="password_confirmation" className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              id="password_confirmation"
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              placeholder="Re-enter your password"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 transition-all shadow-sm hover:border-gray-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              required
              minLength={6}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: COLOR.PRIMARY,
              animation: 'slideUp 1.2s ease-out both'
            }}
            className="mt-8 w-full rounded-xl py-3 px-4 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Login Link */}
          <div className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{' '}
            <a href="/login" className="font-semibold" style={{ color: COLOR.PRIMARY }}>
              Log in
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SignUp