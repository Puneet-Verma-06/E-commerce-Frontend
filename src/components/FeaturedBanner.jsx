import { Link } from 'react-router-dom'

export default function FeaturedBanner() {
  return (
    <section className="py-20 bg-surface" id="featured">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 min-h-[500px] overflow-hidden">
          {/* Image */}
          <div className="relative overflow-hidden min-h-[320px]">
            <img
              src="https://picsum.photos/seed/featured_col/900/600"
              alt="Summer Collection 2025"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-surface/20" />
            {/* Tag on image */}
            <div className="absolute top-6 left-6">
              <span className="bg-gold text-black text-[10px] font-bold px-3 py-1.5 tracking-[0.2em] uppercase">
                Summer 2025
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="bg-[#161616] flex flex-col justify-center p-10 lg:p-16 relative overflow-hidden">
            {/* BG decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-gold/5 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-gold/3 blur-2xl pointer-events-none" />

            <div className="relative z-10">
              <span className="section-label mb-4">Featured Collection</span>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
                The Summer<br />
                <span className="text-gradient-gold">Essentials</span> Edit
              </h2>
              <p className="text-muted text-base leading-relaxed mb-8 max-w-sm">
                Sun, style, and everything in between. Discover our hand-picked summer essentials — lightweight fabrics, bold colors, and effortless cuts for the season ahead.
              </p>

              {/* Feature list */}
              <ul className="space-y-3 mb-10">
                {[
                  'Breathable linen & cotton blends',
                  'Sun-proof UV-protective fabrics',
                  'Easy-care, wrinkle-resistant styles',
                  'Available in 30+ colorways',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm text-white/70">
                    <svg className="w-4 h-4 text-gold flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-4">
                <Link id="featured-shop-btn" to="/shop/collections" className="btn-gold">
                  Shop the Edit
                </Link>
                <Link to="/shop" className="text-white/60 text-sm flex items-center gap-2 hover:text-white transition-colors self-center">
                  Browse All
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {[
            {
              label: "Men's Week",
              title: 'Power Dressing for Men',
              desc: 'Sharp suits, premium casualwear, and everything in between.',
              link: '/shop/men',
              img: 'https://picsum.photos/seed/banner_men/800/400',
              id: 'men-banner',
            },
            {
              label: "Women's Edit",
              title: 'Effortless Femme',
              desc: 'Modern silhouettes. Timeless fabrics. Your wardrobe, elevated.',
              link: '/shop/women',
              img: 'https://picsum.photos/seed/banner_women/800/400',
              id: 'women-banner',
            },
          ].map(banner => (
            <Link
              key={banner.id}
              id={banner.id}
              to={banner.link}
              className="group relative overflow-hidden min-h-[240px] flex"
            >
              <img
                src={banner.img}
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
              <div className="relative z-10 p-8 flex flex-col justify-end">
                <span className="text-gold text-[10px] tracking-[0.4em] uppercase font-semibold mb-2">{banner.label}</span>
                <h3 className="text-white text-2xl font-display font-bold mb-2 group-hover:text-gold transition-colors duration-300">
                  {banner.title}
                </h3>
                <p className="text-white/60 text-sm max-w-xs">{banner.desc}</p>
                <div className="flex items-center gap-2 mt-4 text-gold text-xs font-semibold tracking-widest uppercase">
                  Shop Now
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
