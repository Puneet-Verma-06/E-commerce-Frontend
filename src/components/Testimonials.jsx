import { useState } from 'react'
import { TESTIMONIALS } from '../data/products'

function StarRating({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <svg key={star} className={`w-4 h-4 ${star <= rating ? 'text-gold' : 'text-border'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function Testimonials() {
  const [active, setActive] = useState(0)

  const prev = () => setActive(a => (a - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  const next = () => setActive(a => (a + 1) % TESTIMONIALS.length)

  const t = TESTIMONIALS[active]

  return (
    <section className="py-20 bg-[#0d0d0d]" id="reviews">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="section-label mb-3">Testimonials</span>
          <h2 className="section-title">What Our <span className="text-gradient-gold">Customers</span> Say</h2>
          {/* Overall rating */}
          <div className="flex items-center justify-center gap-3 mt-5">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(s => <svg key={s} className="w-5 h-5 text-gold" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>)}
            </div>
            <span className="text-white font-bold text-lg">4.9</span>
            <span className="text-muted text-sm">/ 5 • Based on 15,000+ reviews</span>
          </div>
        </div>

        {/* Featured Review */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="relative bg-card border border-border p-10 lg:p-14 text-center">
            {/* Quote mark */}
            <div className="absolute top-6 left-8 text-gold/20 text-8xl font-serif leading-none select-none">"</div>
            <div className="relative z-10">
              <StarRating rating={t.rating} />
              <p className="text-white/90 text-lg lg:text-xl leading-relaxed mt-6 mb-8 font-light italic">
                "{t.text}"
              </p>
              <div className="flex items-center justify-center gap-4">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-gold"
                />
                <div className="text-left">
                  <div className="text-white font-semibold">{t.name}</div>
                  <div className="text-muted text-sm">{t.location}</div>
                  <div className="text-gold text-xs mt-0.5">Verified Purchase: {t.product}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mt-6 px-2">
            <button id="prev-review" onClick={prev} className="flex items-center gap-2 text-muted hover:text-gold transition-colors text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Prev
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`transition-all duration-200 rounded-full ${i === active ? 'bg-gold w-6 h-2' : 'bg-border w-2 h-2 hover:bg-muted'}`}
                />
              ))}
            </div>
            <button id="next-review" onClick={next} className="flex items-center gap-2 text-muted hover:text-gold transition-colors text-sm">
              Next
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mini review cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TESTIMONIALS.slice(0, 3).map((review, i) => (
            <div
              key={review.id}
              onClick={() => setActive(i)}
              className={`bg-card border p-5 cursor-pointer transition-all duration-300 hover:border-gold/40 ${i === active ? 'border-gold/50' : 'border-border'}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <img src={review.avatar} alt={review.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="text-white text-sm font-medium">{review.name}</div>
                  <StarRating rating={review.rating} />
                </div>
              </div>
              <p className="text-muted text-sm leading-relaxed line-clamp-2">"{review.text}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
