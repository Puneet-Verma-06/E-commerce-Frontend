import { Link } from 'react-router-dom'

const STATS = [
  { value: '2015', label: 'Est. in India', icon: '🏷️' },
  { value: '50K+', label: 'Happy Customers', icon: '❤️' },
  { value: '200+', label: 'Premium Styles', icon: '✨' },
  { value: '30+', label: 'Countries Shipped', icon: '🌍' },
]

const VALUES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    title: 'Sustainable',
    desc: 'Ethical sourcing and eco-conscious production at every step.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
    title: 'Quality First',
    desc: 'Only the finest materials pass our rigorous QA process.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'Community',
    desc: 'Built by a community of style-forward individuals like you.',
  },
]

export default function BrandStory() {
  return (
    <section className="py-24 bg-[#080808] relative overflow-hidden" id="about">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gold/3 blur-[120px] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Image collage */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-3">
                <div className="overflow-hidden h-64">
                  <img src="https://picsum.photos/seed/story1/500/400" alt="Brand story" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                </div>
                <div className="overflow-hidden h-40">
                  <img src="https://picsum.photos/seed/story2/500/300" alt="Brand story" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                </div>
              </div>
              <div className="space-y-3 mt-8">
                <div className="overflow-hidden h-40">
                  <img src="https://picsum.photos/seed/story3/500/300" alt="Brand story" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                </div>
                <div className="overflow-hidden h-64">
                  <img src="https://picsum.photos/seed/story4/500/400" alt="Brand story" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                </div>
              </div>
            </div>

            {/* Floating card */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glass border border-gold/20 px-6 py-4 text-center min-w-[200px] shadow-gold-sm">
              <div className="text-gold font-bold text-2xl font-mono">10+</div>
              <div className="text-white/60 text-xs tracking-wider uppercase mt-0.5">Years of excellence</div>
            </div>
          </div>

          {/* Content */}
          <div>
            <span className="section-label mb-4">Our Story</span>
            <h2 className="section-title mb-6">
              Born from the <span className="text-gradient-gold">Streets</span>,<br />
              Built for the World
            </h2>
            <p className="text-muted text-base leading-relaxed mb-5">
              NEXORA was born in 2015 out of a frustration with the gap between premium design and affordable pricing. We believed you shouldn't have to choose between style and quality — so we built a brand that delivers both.
            </p>
            <p className="text-muted text-base leading-relaxed mb-10">
              Today, we're one of India's fastest-growing premium fashion brands, shipping to over 30 countries and worn by a community of 50,000+ style-forward individuals who refuse to compromise.
            </p>

            {/* Values */}
            <div className="space-y-5 mb-10">
              {VALUES.map(v => (
                <div key={v.title} className="flex gap-4 group">
                  <div className="flex-shrink-0 w-12 h-12 bg-gold/10 border border-gold/20 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-black transition-all duration-300">
                    {v.icon}
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-sm mb-1">{v.title}</h4>
                    <p className="text-muted text-sm">{v.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link id="about-link" to="/about" className="btn-outline-gold">
              Learn More About Us
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border mt-20 border border-border">
          {STATS.map(stat => (
            <div key={stat.label} className="bg-[#0d0d0d] px-8 py-8 text-center group hover:bg-card transition-colors duration-300">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-bold font-display text-gradient-gold mb-1">{stat.value}</div>
              <div className="text-muted text-xs tracking-wider uppercase">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
