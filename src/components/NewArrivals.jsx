import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import ProductCard from './ProductCard'

const FILTERS = ['All', "Men's", "Women's", 'Sneakers', 'Activewear', 'Accessories']
const FILTER_MAP = {
  'All': null,
  "Men's": 'men',
  "Women's": 'women',
  'Sneakers': 'sneakers',
  'Activewear': 'activewear',
  'Accessories': 'accessories',
}

export default function NewArrivals() {
  const [activeFilter, setActiveFilter] = useState('All')

  const filtered = activeFilter === 'All'
    ? PRODUCTS.filter(p => p.isNew).slice(0, 8)
    : PRODUCTS.filter(p => p.category === FILTER_MAP[activeFilter]).slice(0, 8)

  return (
    <section className="py-20 bg-[#0a0a0a]" id="new-arrivals">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="section-label mb-3">Just Dropped</span>
            <h2 className="section-title">New Arrivals</h2>
          </div>
          <Link to="/shop" className="text-gold text-sm font-semibold tracking-wider hover:text-gold-light transition-colors flex items-center gap-2 self-start md:self-auto">
            View All Products
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-10 overflow-x-auto scrollbar-hide pb-2">
          {FILTERS.map(filter => (
            <button
              key={filter}
              id={`filter-${filter.toLowerCase().replace(/[^a-z]/g, '')}`}
              onClick={() => setActiveFilter(filter)}
              className={`flex-shrink-0 px-5 py-2 text-xs font-semibold tracking-[0.15em] uppercase border transition-all duration-200 ${
                activeFilter === filter
                  ? 'bg-gold text-black border-gold'
                  : 'border-border text-muted hover:border-gold/50 hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
          {filtered.length > 0
            ? filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))
            : PRODUCTS.slice(0, 8).map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))
          }
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <Link to="/shop" id="view-all-new" className="btn-outline-gold">
            Explore Full Collection
          </Link>
        </div>
      </div>
    </section>
  )
}
