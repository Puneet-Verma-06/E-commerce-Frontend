import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ForgotPassword() {
  const { forgotPassword, resetPassword, loading, error, setError } = useAuth()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [success, setSuccess] = useState(false)
  const [localErr, setLocalErr] = useState('')

  const handleForgot = async (e) => {
    e.preventDefault(); setLocalErr('')
    const res = await forgotPassword(email)
    if (res.success) setStep(2)
  }

  const handleReset = async (e) => {
    e.preventDefault(); setLocalErr('')
    if (password !== confirm) { setLocalErr('Passwords do not match'); return }
    const res = await resetPassword(email, otp, password)
    if (res.success) setSuccess(true)
  }

  const err = localErr || error

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-3xl font-bold tracking-[0.15em] text-white hover:text-gold transition-colors">NEXORA</Link>
          <p className="text-muted text-sm mt-2">{step === 1 ? "Reset your password" : "Enter the OTP sent to your email"}</p>
        </div>

        <div className="bg-card border border-border p-8 md:p-10">
          {success ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-white font-display text-xl font-bold mb-2">Password Reset!</h2>
              <p className="text-muted text-sm mb-6">Your password has been updated successfully.</p>
              <Link to="/auth/login" className="btn-gold">Sign In Now</Link>
            </div>
          ) : step === 1 ? (
            <>
              <h1 className="text-white font-display text-2xl font-bold mb-6">Forgot Password</h1>
              {err && <div className="mb-4 bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm">{err}</div>}
              <form onSubmit={handleForgot} className="space-y-5">
                <div>
                  <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Email Address</label>
                  <input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(null) }} placeholder="you@example.com" className="input-field" required autoFocus />
                </div>
                <button type="submit" disabled={loading} className="btn-gold w-full justify-center py-4 text-sm disabled:opacity-60">
                  {loading ? 'Sending...' : 'Send Reset OTP'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-white font-display text-2xl font-bold mb-2">Reset Password</h1>
              <p className="text-muted text-sm mb-6">OTP sent to <span className="text-gold">{email}</span></p>
              {err && <div className="mb-4 bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm">{err}</div>}
              <form onSubmit={handleReset} className="space-y-5">
                <div>
                  <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">OTP Code</label>
                  <input type="text" value={otp} onChange={e => { setOtp(e.target.value); setError(null) }} placeholder="6-digit OTP" maxLength={6} className="input-field tracking-widest text-center text-lg" required />
                </div>
                <div>
                  <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">New Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" className="input-field" required />
                </div>
                <div>
                  <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Confirm Password</label>
                  <input type="password" value={confirm} onChange={e => { setConfirm(e.target.value); setLocalErr('') }} placeholder="Repeat password" className="input-field" required />
                </div>
                <button type="submit" disabled={loading} className="btn-gold w-full justify-center py-4 text-sm disabled:opacity-60">
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          {!success && (
            <div className="text-center mt-6">
              <Link to="/auth/login" className="text-muted text-sm hover:text-white transition-colors flex items-center gap-1 justify-center">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
                Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
