import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// ── Step 1: Registration Form ───────────────────────────────────────────
function RegisterForm({ onSuccess }) {
  const { register, loading, error, setError } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [localError, setLocalError] = useState('')

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setError(null); setLocalError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { setLocalError('Passwords do not match'); return }
    if (form.password.length < 6) { setLocalError('Password must be at least 6 characters'); return }
    const res = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password })
    if (res.success) onSuccess(form.email)
  }

  const err = localError || error

  return (
    <>
      <h1 className="text-white font-display text-2xl font-bold mb-8">Create Account</h1>

      {err && (
        <div className="mb-5 flex items-center gap-3 bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm animate-fade-in-up">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 8v4m0 4h.01"/></svg>
          {err}
        </div>
      )}

      <form id="register-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Full Name</label>
          <input id="reg-name" type="text" value={form.name} onChange={set('name')} placeholder="Aarav Singh" className="input-field" required autoFocus />
        </div>

        <div>
          <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Email Address</label>
          <input id="reg-email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" className="input-field" required />
        </div>

        <div>
          <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Phone Number</label>
          <input id="reg-phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="9876543210" className="input-field" required />
        </div>

        <div>
          <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Password</label>
          <div className="relative">
            <input id="reg-password" type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Min 6 characters" className="input-field pr-12" required />
            <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
          </div>
        </div>

        <div>
          <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Confirm Password</label>
          <input id="reg-confirm" type={showPw ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" className="input-field" required />
        </div>

        <button id="register-submit" type="submit" disabled={loading} className="btn-gold w-full justify-center py-4 text-sm mt-2 disabled:opacity-60">
          {loading
            ? <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            : 'Send OTP & Continue'
          }
        </button>
      </form>
    </>
  )
}

// ── Step 2: OTP Verification ────────────────────────────────────────────
function OTPStep({ email, onBack }) {
  const { verifyOTP, resendOTP, loading, error, setError } = useAuth()
  const navigate = useNavigate()
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [resendCooldown, setResendCooldown] = useState(60)
  const [resendMsg, setResendMsg] = useState('')
  const refs = useRef([])

  useEffect(() => {
    if (resendCooldown > 0) {
      const t = setTimeout(() => setResendCooldown(c => c - 1), 1000)
      return () => clearTimeout(t)
    }
  }, [resendCooldown])

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]; next[i] = val; setOtp(next); setError(null)
    if (val && i < 5) refs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      refs.current[5]?.focus()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length < 6) return
    const res = await verifyOTP(email, code)
    if (res.success) navigate('/', { replace: true })
  }

  const handleResend = async () => {
    const res = await resendOTP(email)
    if (res.success) { setResendCooldown(60); setResendMsg('OTP resent!'); setTimeout(() => setResendMsg(''), 3000) }
  }

  return (
    <>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gold/10 border border-gold/30 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/></svg>
        </div>
        <h2 className="text-white font-display text-2xl font-bold">Verify Your Email</h2>
        <p className="text-muted text-sm mt-2">We sent a 6-digit OTP to</p>
        <p className="text-gold font-medium text-sm mt-0.5">{email}</p>
      </div>

      {error && (
        <div className="mb-5 bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}
      {resendMsg && (
        <div className="mb-5 bg-green-500/10 border border-green-500/30 px-4 py-3 text-green-400 text-sm">
          {resendMsg}
        </div>
      )}

      <form id="otp-form" onSubmit={handleSubmit}>
        <div className="flex gap-2 justify-center mb-8" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              id={`otp-digit-${i}`}
              ref={el => refs.current[i] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              className="w-12 h-14 text-center text-white text-xl font-bold bg-[#111] border border-border focus:border-gold focus:outline-none transition-colors"
            />
          ))}
        </div>

        <button id="otp-submit" type="submit" disabled={loading || otp.join('').length < 6} className="btn-gold w-full justify-center py-4 text-sm disabled:opacity-60">
          {loading
            ? <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            : 'Verify OTP & Create Account'
          }
        </button>
      </form>

      <div className="text-center mt-6 space-y-3">
        {resendCooldown > 0
          ? <p className="text-muted text-sm">Resend OTP in <span className="text-white">{resendCooldown}s</span></p>
          : <button id="resend-otp-btn" onClick={handleResend} className="text-gold text-sm hover:text-gold-light transition-colors underline underline-offset-2">Resend OTP</button>
        }
        <div>
          <button onClick={onBack} className="text-muted text-sm hover:text-white transition-colors flex items-center gap-1 mx-auto">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
            Back to registration
          </button>
        </div>
      </div>
    </>
  )
}

// ── Main Register Page ──────────────────────────────────────────────────
export default function Register() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-3xl font-bold tracking-[0.15em] text-white hover:text-gold transition-colors">
            NEXORA
          </Link>
          <p className="text-muted text-sm mt-2">Join 50,000+ style-forward individuals.</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2].map(s => (
            <div key={s} className={`flex-1 h-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-gold' : 'bg-border'}`} />
          ))}
        </div>

        <div className="bg-card border border-border p-8 md:p-10">
          {step === 1
            ? <RegisterForm onSuccess={(em) => { setEmail(em); setStep(2) }} />
            : <OTPStep email={email} onBack={() => setStep(1)} />
          }
        </div>

        {step === 1 && (
          <p className="text-center text-muted text-sm mt-6">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-gold hover:text-gold-light transition-colors font-medium">
              Sign In
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
