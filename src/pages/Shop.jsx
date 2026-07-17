import { useState, useMemo } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import ProductCard from '../components/ProductCard'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'discount', label: 'Best Discount' },
]

const PRICE_RANGES = [
  { label: 'All Prices', min: 0, max: Infinity },
  { label: 'Under ₹1,000', min: 0, max: 999 },
  { label: '₹1,000 – ₹2,999', min: 1000, max: 2999 },
  { label: '₹3,000 – ₹5,999', min: 3000, max: 5999 },
  { label: '₹6,000 – ₹9,999', min: 6000, max: 9999 },
  { label: '₹10,000+', min: 10000, max: Infinity },
]

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10']

export default function Shop() {
  const { category } = useParams()
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''

  const [sort, setSort] = useState('featured')
  const [priceRange, setPriceRange] = useState(0)
  const [selectedSizes, setSelectedSizes] = useState([])
  const [showSale, setShowSale] = useState(category === 'sale')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSize = (size) => setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size])

  const filtered = useMemo(() => {
    let list = [...PRODUCTS]

    // Search
    if (q) {
      const lq = q.toLowerCase()
      list = list.filter(p => p.name.toLowerCase().includes(lq) || p.category.toLowerCase().includes(lq) || p.description?.toLowerCase().includes(lq))
    }

    // Category
    if (category && category !== 'sale' && category !== 'collections') {
      const slug = category.replace(/^(men|women)-/, '')
      if (category.startsWith('men-') || category.startsWith('women-')) {
        const gender = category.split('-')[0]
        list = list.filter(p => p.category === gender && (p.subcategory === slug || p.subcategory?.includes(slug)))
      } else {
        list = list.filter(p => p.category === category)
      }
    }

    // Sale filter
    if (showSale || category === 'sale') {
      list = list.filter(p => p.discount >= 25)
    }

    // Price
    const pr = PRICE_RANGES[priceRange]
    if (pr.max !== Infinity) {
      list = list.filter(p => p.price >= pr.min && p.price <= pr.max)
    }

    // Sizes
    if (selectedSizes.length > 0) {
      list = list.filter(p => p.sizes?.some(s => selectedSizes.includes(s)))
    }

    // Sort
    switch (sort) {
      case 'newest': list = list.filter(p => p.isNew).concat(list.filter(p => !p.isNew)); break
      case 'price-asc': list.sort((a, b) => a.price - b.price); break
      case 'price-desc': list.sort((a, b) => b.price - a.price); break
      case 'rating': list.sort((a, b) => b.rating - a.rating); break
      case 'discount': list.sort((a, b) => b.discount - a.discount); break
    }

    return list
  }, [category, q, sort, priceRange, selectedSizes, showSale])

  const pageTitle = q ? `Search: "${q}"` : category
    ? category.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase())
    : 'All Products'

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-[110px]">
      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4 flex items-center gap-2 text-xs text-muted">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <span className="text-white capitalize">{pageTitle}</span>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside
            className={`
              fixed lg:static inset-y-0 left-0 z-50 w-72 lg:w-64 bg-[#0a0a0a] lg:bg-transparent border-r border-border lg:border-0
              transform transition-transform duration-300 lg:transform-none
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
              overflow-y-auto pt-20 lg:pt-0 px-6 lg:px-0 lg:flex-shrink-0
            `}
          >
            {/* Close (mobile) */}
            <button className="lg:hidden absolute top-4 right-4 p-2 text-muted hover:text-white" onClick={() => setSidebarOpen(false)}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>

            <div className="space-y-8 py-4">
              {/* Sale Toggle */}
              <div>
                <h3 className="text-white text-xs font-bold tracking-[0.3em] uppercase mb-4">Filters</h3>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div
                    className={`w-10 h-5 rounded-full transition-colors duration-200 relative ${showSale ? 'bg-gold' : 'bg-border'}`}
                    onClick={() => setShowSale(!showSale)}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${showSale ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                  <span className="text-sm text-white/70 group-hover:text-white transition-colors">On Sale Only</span>
                </label>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-white text-xs font-bold tracking-[0.3em] uppercase mb-4">Price Range</h3>
                <div className="space-y-2">
                  {PRICE_RANGES.map((range, i) => (
                    <label key={i} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 transition-colors ${priceRange === i ? 'border-gold bg-gold' : 'border-border group-hover:border-muted'}`} onClick={() => setPriceRange(i)}>
                        {priceRange === i && <svg className="w-2.5 h-2.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                      </div>
                      <span className="text-sm text-white/60 group-hover:text-white transition-colors">{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div>
                <h3 className="text-white text-xs font-bold tracking-[0.3em] uppercase mb-4">Size</h3>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1.5 text-xs font-medium border transition-all duration-150 ${selectedSizes.includes(size) ? 'border-gold bg-gold text-black' : 'border-border text-muted hover:border-muted hover:text-white'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {(selectedSizes.length > 0 || priceRange !== 0 || showSale) && (
                <button
                  className="text-gold text-sm hover:text-gold-light transition-colors underline underline-offset-2"
                  onClick={() => { setSelectedSizes([]); setPriceRange(0); setShowSale(false) }}
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </aside>

          {/* Overlay (mobile) */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
          )}

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-8 gap-4">
              <div>
                <h1 className="text-white font-display text-2xl font-bold capitalize">{pageTitle}</h1>
                <p className="text-muted text-sm mt-1">{filtered.length} products found</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Mobile filter btn */}
                <button
                  className="lg:hidden border border-border px-4 py-2 text-xs font-semibold text-white/70 hover:border-gold hover:text-white transition-all flex items-center gap-2"
                  onClick={() => setSidebarOpen(true)}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/></svg>
                  Filters
                </button>
                {/* Sort */}
                <select
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="bg-card border border-border text-white text-xs px-4 py-2.5 focus:outline-none focus:border-gold transition-colors cursor-pointer"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-white text-xl font-display font-bold mb-2">No products found</h3>
                <p className="text-muted text-sm mb-6">Try adjusting your filters or search terms.</p>
                <button
                  className="btn-outline-gold"
                  onClick={() => { setSelectedSizes([]); setPriceRange(0); setShowSale(false) }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
