import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { ShieldCheck, RefreshCw, Mail, Terminal } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import axiosInstance from '../config/axiosConfig'

const VerifyEmail = () => {
  const [otp, setOtp] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resendCooldown, setResendCooldown] = useState(60)
  const [devOtp, setDevOtp] = useState(null) // shown when email not configured

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const signupData = location.state?.signupData
  const initialDevOtp = location.state?.devOtp

  useEffect(() => {
    if (!signupData) {
      navigate('/signup', { replace: true })
      return
    }
    if (initialDevOtp) setDevOtp(initialDevOtp)
    startCooldown()
  }, [])

  const startCooldown = () => {
    setResendCooldown(60)
    const interval = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) { clearInterval(interval); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    if (otp.length !== 6) { setError('Please enter the 6-digit OTP'); return }
    setIsLoading(true)
    setError('')

    try {
      const response = await axiosInstance.post('/api/auth/signup', {
        ...signupData,
        otp,
      })

      const data = response.data
      if (data.success) {
        login(data.token, data.user)
        if (data.user.role === 'recruiter') {
          navigate('/recruiter-dashboard', { replace: true })
        } else {
          navigate('/candidate-dashboard', { replace: true })
        }
      } else {
        setError(data.message || 'Verification failed.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return
    setIsResending(true)
    setError('')
    setSuccess('')
    setDevOtp(null)

    try {
      const response = await axiosInstance.post('/api/auth/signup/send-otp', signupData)
      if (response.data.devOtp) {
        setDevOtp(response.data.devOtp)
        setSuccess('New OTP generated.')
      } else {
        setSuccess('New OTP sent to your email.')
      }
      startCooldown()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.')
    } finally {
      setIsResending(false)
    }
  }

  if (!signupData) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-6">

        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Verify your email</h2>
          <p className="mt-2 text-gray-600">We sent a 6-digit code to</p>
          <div className="mt-1 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full">
            <Mail className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-700">{signupData.email}</span>
          </div>
        </div>

        {/* Dev mode banner — shows OTP directly when Gmail not configured */}
        {devOtp && (
          <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Terminal className="h-4 w-4 text-amber-700" />
              <p className="text-sm font-bold text-amber-800">Dev Mode — Email not configured</p>
            </div>
            <p className="text-xs text-amber-700 mb-3">
              Gmail App Password not set. Your OTP is shown below for testing.
              Set <code className="bg-amber-100 px-1 rounded">EMAIL_USER</code> + <code className="bg-amber-100 px-1 rounded">EMAIL_PASS</code> in <code className="bg-amber-100 px-1 rounded">backend/.env</code> to send real emails.
            </p>
            <div className="flex items-center justify-between bg-white border border-amber-300 rounded-lg px-4 py-3">
              <span className="text-2xl font-bold tracking-widest text-blue-700">{devOtp}</span>
              <button
                type="button"
                onClick={() => setOtp(devOtp)}
                className="text-xs bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Use this OTP
              </button>
            </div>
          </div>
        )}

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                <p className="text-sm text-green-700 font-medium">{success}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 text-center">
                Enter the 6-digit OTP
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={otp}
                onChange={e => { setOtp(e.target.value.replace(/\D/g, '')); setError('') }}
                className="block w-full text-center text-3xl font-bold tracking-[0.5em] py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="——————"
                autoFocus
              />
              <p className="text-xs text-gray-400 mt-2 text-center">OTP expires in 10 minutes</p>
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-white font-semibold bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading
                ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> Verifying...</>
                : <><ShieldCheck className="h-5 w-5" /> Verify & Create Account</>
              }
            </button>
          </form>

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
            <Link to="/signup" className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              ← Back to Signup
            </Link>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || isResending}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-500 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${isResending ? 'animate-spin' : ''}`} />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export default VerifyEmail
