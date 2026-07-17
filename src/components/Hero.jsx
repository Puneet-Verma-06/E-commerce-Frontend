import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const SLIDES = [
  {
    id: 1,
    eyebrow: 'New Collection 2025',
    headline: 'Redefine\nYour Style',
    subtext: 'Premium streetwear crafted for those who refuse to blend in.',
    cta: 'Shop New Arrivals',
    ctaLink: '/shop',
    ctaSecondary: 'Explore Sale',
    ctaSecondaryLink: '/shop/sale',
    image: 'https://picsum.photos/seed/hero_main/1920/1080',
    align: 'left',
  },
  {
    id: 2,
    eyebrow: 'Summer Essentials',
    headline: 'Born\nTo Move',
    subtext: 'Activewear built for performance, designed for life.',
    cta: 'Shop Activewear',
    ctaLink: '/shop/activewear',
    ctaSecondary: 'View Lookbook',
    ctaSecondaryLink: '/collections',
    image: 'https://picsum.photos/seed/hero_active/1920/1080',
    align: 'right',
  },
  {
    id: 3,
    eyebrow: 'Flash Sale — Up to 50% Off',
    headline: 'Limited\nTime Deals',
    subtext: 'Our biggest sale of the season. Don\'t miss out.',
    cta: 'Grab the Deals',
    ctaLink: '/shop/sale',
    ctaSecondary: 'All Products',
    ctaSecondaryLink: '/shop',
    image: 'https://picsum.photos/seed/hero_sale/1920/1080',
    align: 'left',
  },
]

export default function Hero() {
  const [current, setCurrent] = useState(0)
  const [transitioning, setTransitioning] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => goTo((current + 1) % SLIDES.length), 6000)
    return () => clearInterval(timer)
  }, [current])

  const goTo = (idx) => {
    if (transitioning) return
    setTransitioning(true)
    setTimeout(() => {
      setCurrent(idx)
      setTransitioning(false)
    }, 500)
  }

  const slide = SLIDES[current]
  const isRight = slide.align === 'right'

  return (
    <section className="relative w-full h-screen min-h-[650px] max-h-[900px] overflow-hidden">
      {/* Background Image */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
        <img
          src={slide.image}
          alt=""
          className="w-full h-full object-cover"
        />
        {/* Layered gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className={`max-w-[1400px] mx-auto px-6 lg:px-16 w-full ${isRight ? 'flex justify-end' : ''}`}>
          <div
            className={`max-w-xl transition-all duration-700 ${transitioning ? 'opacity-0 translate-y-8' : 'opacity-100 translate-y-0'}`}
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-10 bg-gold" />
              <span className="section-label">{slide.eyebrow}</span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-[0.95] mb-6 whitespace-pre-line">
              {slide.headline}
            </h1>

            {/* Subtext */}
            <p className="text-white/70 text-base sm:text-lg leading-relaxed mb-10 max-w-md">
              {slide.subtext}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Link id={`hero-cta-${slide.id}`} to={slide.ctaLink} className="btn-gold gap-2">
                {slide.cta}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link to={slide.ctaSecondaryLink} className="btn-outline-white">
                {slide.ctaSecondary}
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-12 pt-8 border-t border-white/10">
              {[['50K+', 'Happy Customers'], ['200+', 'Premium Products'], ['Free', 'Returns & Exchange']].map(([val, label]) => (
                <div key={label}>
                  <div className="text-xl font-bold text-gold">{val}</div>
                  <div className="text-xs text-white/50 tracking-wide mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Slide Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            id={`hero-dot-${i}`}
            onClick={() => goTo(i)}
            className={`transition-all duration-400 rounded-full ${
              i === current ? 'bg-gold w-8 h-2' : 'bg-white/40 w-2 h-2 hover:bg-white/70'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Arrow Controls */}
      <button
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 glass text-white/70 hover:text-white hover:border-gold/50 transition-all duration-200 hidden md:flex"
        onClick={() => goTo((current - 1 + SLIDES.length) % SLIDES.length)}
        aria-label="Previous slide"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 glass text-white/70 hover:text-white hover:border-gold/50 transition-all duration-200 hidden md:flex"
        onClick={() => goTo((current + 1) % SLIDES.length)}
        aria-label="Next slide"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 right-8 hidden lg:flex flex-col items-center gap-2 text-white/30">
        <span className="text-[10px] tracking-[0.3em] uppercase" style={{ writingMode: 'vertical-rl' }}>Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
      </div>
    </section>
  )
}
