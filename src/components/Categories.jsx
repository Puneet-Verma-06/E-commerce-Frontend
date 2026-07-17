import { Link } from 'react-router-dom'

const CATEGORIES = [
  {
    id: 'men',
    label: "Men's",
    sub: 'Bold & Minimal',
    link: '/shop/men',
    image: 'https://picsum.photos/seed/cat_men_v2/800/1000',
    gridClass: 'md:row-span-2',
  },
  {
    id: 'women',
    label: "Women's",
    sub: 'Elegant & Modern',
    link: '/shop/women',
    image: 'https://picsum.photos/seed/cat_women_v2/800/500',
    gridClass: '',
  },
  {
    id: 'sneakers',
    label: 'Sneakers',
    sub: 'Step Up Your Game',
    link: '/shop/sneakers',
    image: 'https://picsum.photos/seed/cat_sneakers_v2/800/500',
    gridClass: '',
  },
  {
    id: 'activewear',
    label: 'Activewear',
    sub: 'Move. Perform. Conquer.',
    link: '/shop/activewear',
    image: 'https://picsum.photos/seed/cat_active_v2/800/500',
    gridClass: '',
  },
  {
    id: 'accessories',
    label: 'Accessories',
    sub: 'Finish Your Look',
    link: '/shop/accessories',
    image: 'https://picsum.photos/seed/cat_acc_v2/800/500',
    gridClass: '',
  },
]

function CategoryCard({ cat }) {
  return (
    <Link
      to={cat.link}
      id={`cat-${cat.id}`}
      className={`group relative overflow-hidden bg-card block ${cat.gridClass}`}
    >
      <div className="relative h-full min-h-[220px] overflow-hidden">
        <img
          src={cat.image}
          alt={cat.label}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/70 transition-all duration-300" />

        {/* Content */}
        <div className="absolute bottom-0 left-0 p-6">
          <p className="text-gold text-[10px] tracking-[0.4em] uppercase font-semibold mb-1 opacity-0 group-hover:opacity-100 -translate-y-2 group-hover:translate-y-0 transition-all duration-300">
            {cat.sub}
          </p>
          <h3 className="text-white text-2xl font-display font-bold group-hover:text-gold transition-colors duration-300">
            {cat.label}
          </h3>
          <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
            <span className="text-white/80 text-xs tracking-widest uppercase font-medium">Shop Now</span>
            <svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </div>
        </div>

        {/* Corner accent */}
        <div className="absolute top-4 right-4 w-8 h-8 border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
    </Link>
  )
}

export default function Categories() {
  return (
    <section className="py-20 bg-[#0a0a0a]" id="categories">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="section-label mb-3">Collections</span>
          <h2 className="section-title">Shop by Category</h2>
          <p className="text-muted text-sm mt-3 max-w-md mx-auto">
            Curated collections for every style, every occasion.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[280px]">
          {/* Men's — spans 2 rows on md+ */}
          <div className="md:row-span-2">
            <CategoryCard cat={CATEGORIES[0]} />
          </div>
          {/* Women's */}
          <CategoryCard cat={CATEGORIES[1]} />
          {/* Sneakers */}
          <CategoryCard cat={CATEGORIES[2]} />
          {/* Activewear */}
          <CategoryCard cat={CATEGORIES[3]} />
          {/* Accessories */}
          <CategoryCard cat={CATEGORIES[4]} />
        </div>
      </div>
    </section>
  )
}
