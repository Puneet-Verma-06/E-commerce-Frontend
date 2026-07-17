import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login, loading, error, setError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ login: '', password: '' })
  const [showPw, setShowPw] = useState(false)

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setError(null) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await login(form.login, form.password)
    if (res.success) {
      navigate(res.user?.role === 'admin' ? '/admin' : (from === '/auth/login' ? '/' : from), { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-12">
      {/* BG glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-3xl font-bold tracking-[0.15em] text-white hover:text-gold transition-colors">
            NEXORA
          </Link>
          <p className="text-muted text-sm mt-2">Welcome back. Sign in to continue.</p>
        </div>

        <div className="bg-card border border-border p-8 md:p-10">
          <h1 className="text-white font-display text-2xl font-bold mb-8">Sign In</h1>

          {error && (
            <div className="mb-5 flex items-center gap-3 bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm animate-fade-in-up">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01"/></svg>
              {error}
            </div>
          )}

          <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Email or Phone</label>
              <input
                id="login-email"
                type="text"
                value={form.login}
                onChange={set('login')}
                placeholder="you@example.com or 9876543210"
                className="input-field"
                required
                autoFocus
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-white/70 text-xs font-semibold tracking-wider uppercase">Password</label>
                <Link to="/auth/forgot-password" className="text-gold text-xs hover:text-gold-light transition-colors">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  className="input-field pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                >
                  {showPw
                    ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                    : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  }
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="btn-gold w-full justify-center py-4 text-sm mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                : 'Sign In'
              }
            </button>
          </form>

          <p className="text-center text-muted text-sm mt-8">
            Don't have an account?{' '}
            <Link to="/auth/register" className="text-gold hover:text-gold-light transition-colors font-medium">
              Create one
            </Link>
          </p>
        </div>

        <p className="text-center text-muted text-xs mt-6">
          By signing in you agree to our{' '}
          <Link to="/terms" className="text-white/50 hover:text-white transition-colors">Terms</Link>
          {' '}and{' '}
          <Link to="/privacy" className="text-white/50 hover:text-white transition-colors">Privacy Policy</Link>
        </p>
      </div>
    </div>
  )
}
