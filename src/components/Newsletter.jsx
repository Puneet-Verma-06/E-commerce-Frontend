import { useState } from 'react'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.includes('@')) { setStatus('error'); return }
    setStatus('loading')
    setTimeout(() => {
      setStatus('success')
      setEmail('')
    }, 1200)
  }

  return (
    <section className="relative py-20 overflow-hidden" id="newsletter">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://picsum.photos/seed/newsletter_bg/1920/600"
          alt=""
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/88" />
        <div className="absolute inset-0 bg-gradient-to-br from-gold/10 via-transparent to-transparent" />
      </div>

      {/* Gold glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-gold/5 blur-[80px] pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 border border-gold/30 bg-gold/10 mb-6">
          <svg className="w-7 h-7 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
          </svg>
        </div>

        <span className="section-label mb-4">Stay in the Loop</span>
        <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
          Get Early Access<br />& Exclusive Deals
        </h2>
        <p className="text-muted text-base mb-3">
          Join 50,000+ subscribers and be the first to know about new drops, flash sales, and style tips.
        </p>
        <div className="flex items-center justify-center gap-4 text-xs text-muted mb-10">
          {['No spam, ever', 'Unsubscribe anytime', 'Exclusive subscriber discounts'].map(t => (
            <span key={t} className="flex items-center gap-1">
              <svg className="w-3 h-3 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              {t}
            </span>
          ))}
        </div>

        {status === 'success' ? (
          <div className="border border-green-500/30 bg-green-500/10 px-8 py-6 text-center animate-fade-in-up">
            <div className="text-4xl mb-3">🎉</div>
            <div className="text-white font-bold text-lg mb-1">You're in! Welcome to NEXORA.</div>
            <div className="text-muted text-sm">Check your inbox — we've sent you a 20% welcome discount.</div>
          </div>
        ) : (
          <form id="newsletter-form" onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <div className="flex-1 relative">
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setStatus('idle') }}
                placeholder="Enter your email address"
                className={`input-field text-sm ${status === 'error' ? 'border-red-500' : ''}`}
                required
              />
              {status === 'error' && (
                <p className="absolute -bottom-5 left-0 text-red-400 text-[11px]">Please enter a valid email.</p>
              )}
            </div>
            <button
              id="newsletter-submit"
              type="submit"
              disabled={status === 'loading'}
              className="btn-gold flex-shrink-0 relative overflow-hidden"
            >
              {status === 'loading' ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : 'Subscribe'}
            </button>
          </form>
        )}

        {/* Social proof */}
        <p className="text-muted text-xs mt-8">
          Join <span className="text-white font-medium">50,247</span> subscribers already getting exclusive deals.
        </p>
      </div>
    </section>
  )
}
