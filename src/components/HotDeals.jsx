import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HOT_DEALS } from '../data/products'
import { useCart } from '../context/CartContext'

function useCountdown(targetDate) {
  const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, targetDate - Date.now())
      const hours = Math.floor(diff / 3_600_000)
      const minutes = Math.floor((diff % 3_600_000) / 60_000)
      const seconds = Math.floor((diff % 60_000) / 1_000)
      setTime({ hours, minutes, seconds })
    }
    update()
    const id = setInterval(update, 1_000)
    return () => clearInterval(id)
  }, [targetDate])

  return time
}

function TimerBox({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-black border border-border min-w-[56px] h-[56px] flex items-center justify-center text-gold font-bold text-2xl font-mono tabular-nums">
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-muted text-[10px] tracking-widest uppercase mt-1.5">{label}</span>
    </div>
  )
}

function DealCard({ product, index }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)
  const stockPercent = Math.round((product.soldCount / product.totalStock) * 100)

  const handleAdd = () => {
    addToCart(product, product.sizes?.[1] || product.sizes?.[0] || '', product.colors?.[0]?.name || '')
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div
      className="group flex flex-col bg-card border border-border hover:border-gold/30 transition-all duration-500 animate-fade-in-up overflow-hidden"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/5]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {/* Discount badge */}
        <div className="absolute top-0 left-0 bg-red-600 text-white text-xs font-black px-3 py-1.5 tracking-wider">
          -{product.discount}% OFF
        </div>
        {/* Hot badge */}
        <div className="absolute top-0 right-0 bg-gold text-black text-[10px] font-black px-2.5 py-1.5 tracking-wider flex items-center gap-1">
          🔥 HOT
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <h3 className="text-white font-semibold text-sm leading-tight group-hover:text-gold transition-colors">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* Prices */}
        <div className="flex items-baseline gap-2">
          <span className="text-gold text-xl font-bold">₹{product.price.toLocaleString()}</span>
          <span className="text-muted text-sm line-through">₹{product.originalPrice.toLocaleString()}</span>
          <span className="text-green-400 text-xs font-semibold ml-auto">Save ₹{(product.originalPrice - product.price).toLocaleString()}</span>
        </div>

        {/* Stock progress */}
        <div>
          <div className="flex justify-between text-[10px] mb-1.5">
            <span className="text-muted">{product.soldCount?.toLocaleString()} sold</span>
            <span className={`font-semibold ${stockPercent >= 85 ? 'text-red-400' : 'text-gold'}`}>
              {stockPercent >= 85 ? '⚡ Almost Gone!' : `${100 - stockPercent}% remaining`}
            </span>
          </div>
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-gold rounded-full transition-all duration-1000"
              style={{ width: `${stockPercent}%` }}
            />
          </div>
        </div>

        {/* Add to cart */}
        <button
          id={`deal-add-${product.id}`}
          onClick={handleAdd}
          className={`w-full mt-auto py-3 text-xs font-bold tracking-widest uppercase transition-all duration-300 active:scale-95 ${
            added
              ? 'bg-green-600 text-white'
              : 'bg-gold text-black hover:bg-gold-light'
          }`}
        >
          {added ? '✓ Added to Cart!' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}

export default function HotDeals() {
  // Target: end of current day + 2 hours offset for demo
  const target = Date.now() + 8 * 3_600_000 + 27 * 60_000 + 43_000
  const { hours, minutes, seconds } = useCountdown(target)

  return (
    <section className="py-20 bg-[#0d0d0d]" id="hot-deals">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="section-label mb-3">Flash Sale</span>
            <h2 className="section-title">
              🔥 Hot <span className="text-gradient-gold">Deals</span>
            </h2>
            <p className="text-muted text-sm mt-3 max-w-sm">
              Limited time offers on our most popular styles. Once they're gone, they're gone.
            </p>
          </div>

          {/* Countdown */}
          <div>
            <p className="text-muted text-[10px] tracking-widest uppercase mb-3 text-center lg:text-right">Ends in</p>
            <div className="flex items-center gap-2">
              <TimerBox value={hours} label="Hours" />
              <span className="text-gold text-2xl font-bold mb-5 self-start">:</span>
              <TimerBox value={minutes} label="Minutes" />
              <span className="text-gold text-2xl font-bold mb-5 self-start">:</span>
              <TimerBox value={seconds} label="Seconds" />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOT_DEALS.map((product, i) => (
            <DealCard key={product.id} product={product} index={i} />
          ))}
        </div>

        {/* View All */}
        <div className="text-center mt-12">
          <Link to="/shop/sale" id="view-all-deals" className="btn-outline-gold">
            View All Deals
            <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}
