import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <svg
          key={star}
          className={`w-3 h-3 ${star <= Math.round(rating) ? 'text-gold' : 'text-border'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[1] || product.sizes?.[0] || '')
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()
  const { toggle, isWishlisted } = useWishlist()
  const wishlisted = isWishlisted(product.id)

  const goToProduct = () => navigate(`/product/${product.slug}`)

  const handleAddToCart = (e) => {
    e.stopPropagation()
    addToCart(product, selectedSize, product.colors?.[0]?.name || '')
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const handleWishlist = (e) => {
    e.stopPropagation()
    toggle(product)
  }

  const stockPercent = product.soldCount && product.totalStock
    ? Math.round((product.soldCount / product.totalStock) * 100)
    : null

  return (
    <div
      onClick={goToProduct}
      className="group relative flex flex-col bg-card hover:bg-card-hover transition-all duration-500 animate-fade-in-up cursor-pointer"
      style={{ animationDelay: `${index * 80}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden aspect-[4/5]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Gradient overlay on hover */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-0'}`} />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isNew && (
            <span className="product-badge bg-white text-black">New</span>
          )}
          {product.isBestSeller && (
            <span className="product-badge bg-gold text-black">Best Seller</span>
          )}
          {product.isHotDeal && (
            <span className="product-badge bg-red-600 text-white">Hot Deal</span>
          )}
        </div>

        {/* Discount Badge */}
        {product.discount > 0 && (
          <span className="absolute top-3 right-3 bg-black/80 text-gold text-[10px] font-bold px-2 py-1 z-10">
            -{product.discount}%
          </span>
        )}

        {/* Wishlist Button */}
        <button
          id={`wishlist-${product.id}`}
          onClick={handleWishlist}
          className={`absolute bottom-14 right-3 p-2 rounded-full backdrop-blur-sm transition-all duration-300 z-20 ${
            wishlisted ? 'bg-gold text-black' : 'bg-black/60 text-white hover:bg-gold hover:text-black'
          } ${hovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
          aria-label="Add to wishlist"
        >
          <svg className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {/* Quick Add Overlay */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-3 transition-all duration-300 z-20 ${hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          onClick={e => e.stopPropagation()}
        >
          {/* Size Quick Select */}
          <div className="flex gap-1.5 mb-2 flex-wrap">
            {product.sizes?.slice(0, 5).map(size => (
              <button
                key={size}
                onClick={e => { e.stopPropagation(); setSelectedSize(size) }}
                className={`text-[10px] font-semibold px-2 py-1 border transition-all duration-150 ${
                  selectedSize === size
                    ? 'border-gold bg-gold text-black'
                    : 'border-white/40 bg-black/60 text-white hover:border-gold'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
          <button
            id={`add-to-cart-${product.id}`}
            onClick={handleAddToCart}
            className="w-full bg-gold text-black text-[11px] font-bold tracking-widest uppercase py-2.5 transition-all duration-200 hover:bg-gold-light active:scale-95"
          >
            {added ? '✓ Added to Cart' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col gap-2">
        {/* Rating */}
        <div className="flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-muted text-[11px]">({product.reviews?.toLocaleString()})</span>
        </div>

        {/* Name */}
        <p className="text-white font-medium text-sm hover:text-gold transition-colors leading-tight line-clamp-2 group-hover:text-gold">
          {product.name}
        </p>

        {/* Color swatches */}
        {product.colors && product.colors.length > 0 && (
          <div className="flex gap-1.5">
            {product.colors.map(color => (
              <span
                key={color.name}
                className="w-4 h-4 rounded-full border border-border cursor-pointer hover:ring-1 hover:ring-gold hover:ring-offset-1 hover:ring-offset-card transition-all"
                style={{ backgroundColor: color.hex }}
                title={color.name}
              />
            ))}
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-white font-bold text-base">₹{product.price.toLocaleString()}</span>
          {product.originalPrice > product.price && (
            <span className="text-muted text-sm line-through">₹{product.originalPrice.toLocaleString()}</span>
          )}
          {product.discount > 0 && (
            <span className="text-green-400 text-xs font-semibold">{product.discount}% off</span>
          )}
        </div>

        {/* Stock progress */}
        {stockPercent !== null && stockPercent >= 70 && (
          <div>
            <div className="flex justify-between text-[10px] text-muted mb-1">
              <span>Sold: {product.soldCount?.toLocaleString()}</span>
              <span className={stockPercent >= 90 ? 'text-red-400' : 'text-gold'}>
                {stockPercent >= 90 ? 'Almost gone!' : 'Selling fast'}
              </span>
            </div>
            <div className="h-1 bg-border rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${stockPercent >= 90 ? 'bg-red-500' : 'bg-gold'}`}
                style={{ width: `${stockPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
