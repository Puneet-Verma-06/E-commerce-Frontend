import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import ProductCard from '../components/ProductCard'

// ─── Star Rating Display ───────────────────────────────────────────────────
function StarRating({ rating, size = 'md', reviews }) {
  const sz = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5'
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(s => (
          <svg key={s} className={`w-4 h-4 ${s <= Math.round(rating) ? 'text-gold' : 'text-border'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      {rating && <span className="text-white font-semibold text-sm">{rating}</span>}
      {reviews !== undefined && <span className="text-muted text-sm">({Number(reviews).toLocaleString()} reviews)</span>}
    </div>
  )
}

// ─── Interactive Star Picker ───────────────────────────────────────────────
function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(s => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform duration-100 hover:scale-110"
        >
          <svg
            className={`w-7 h-7 transition-colors duration-150 ${s <= (hovered || value) ? 'text-gold' : 'text-border'}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        </button>
      ))}
    </div>
  )
}

// ─── Rating Bar ────────────────────────────────────────────────────────────
function RatingBar({ star, count, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="text-muted text-xs w-3">{star}</span>
      <svg className="w-3 h-3 text-gold flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-gold rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-muted text-xs w-6 text-right">{count}</span>
    </div>
  )
}

// ─── Review Card ───────────────────────────────────────────────────────────
function ReviewCard({ review }) {
  return (
    <div className="bg-card border border-border p-5 rounded-sm">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center text-gold font-bold text-sm flex-shrink-0">
            {review.customer?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{review.customer?.name || 'Anonymous'}</p>
            <p className="text-muted text-xs mt-0.5">
              {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(s => (
              <svg key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? 'text-gold' : 'text-border'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            ))}
          </div>
          {review.verified && (
            <span className="text-[10px] font-semibold text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-0.5">✓ Verified</span>
          )}
        </div>
      </div>
      {review.title && <p className="text-white font-semibold text-sm mb-1">{review.title}</p>}
      <p className="text-white/70 text-sm leading-relaxed">{review.comment}</p>
    </div>
  )
}

// ─── Write Review Form ─────────────────────────────────────────────────────
function WriteReviewForm({ productSlug, eligibleOrders, onSuccess }) {
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(eligibleOrders[0]?._id || '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rating) { setError('Please select a star rating.'); return }
    if (!comment.trim()) { setError('Please write your review.'); return }
    setError('')
    setSubmitting(true)
    try {
      await api.post('/reviews', {
        productSlug,
        orderId: selectedOrder,
        rating,
        title,
        comment,
      })
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-gold/20 p-6 space-y-5">
      <h4 className="text-white font-display text-lg font-bold flex items-center gap-2">
        <span className="w-1 h-5 bg-gold inline-block"></span>
        Write Your Review
      </h4>

      {eligibleOrders.length > 1 && (
        <div>
          <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Select Order</label>
          <select
            value={selectedOrder}
            onChange={e => setSelectedOrder(e.target.value)}
            className="input-field text-sm"
          >
            {eligibleOrders.map(o => (
              <option key={o._id} value={o._id}>
                Order #{o._id.slice(-8).toUpperCase()} — {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-3">Your Rating *</label>
        <StarPicker value={rating} onChange={setRating} />
        {rating > 0 && (
          <p className="text-muted text-xs mt-1.5">
            {['', 'Terrible', 'Poor', 'Average', 'Good', 'Excellent'][rating]}
          </p>
        )}
      </div>

      <div>
        <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Review Title</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Sum it up in one line (optional)"
          className="input-field"
          maxLength={100}
        />
      </div>

      <div>
        <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Your Review *</label>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Tell others what you think about this product — quality, fit, delivery..."
          className="input-field resize-none"
          rows={4}
          maxLength={1000}
          required
        />
        <p className="text-muted text-[11px] mt-1 text-right">{comment.length}/1000</p>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className={`btn-sm-gold w-full py-3 ${submitting ? 'opacity-60 cursor-not-allowed' : ''}`}
      >
        {submitting ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Submitting…
          </span>
        ) : 'Submit Review'}
      </button>
    </form>
  )
}

// ─── Reviews Section ───────────────────────────────────────────────────────
function ReviewsSection({ product }) {
  const { isAuthenticated } = useAuth()
  const [reviews, setReviews] = useState([])
  const [reviewMeta, setReviewMeta] = useState({ avgRating: 0, count: 0, distribution: [] })
  const [eligibility, setEligibility] = useState({ canReview: false, eligibleOrders: [] })
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const slug = product.slug

  const fetchReviews = useCallback(async () => {
    try {
      const res = await api.get(`/reviews/${slug}`)
      setReviews(res.data.reviews || [])
      setReviewMeta({
        avgRating: res.data.avgRating || 0,
        count: res.data.count || 0,
        distribution: res.data.distribution || [],
      })
    } catch {
      setReviews([])
    } finally {
      setLoading(false)
    }
  }, [slug])

  const fetchEligibility = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const res = await api.get(`/reviews/${slug}/eligibility`)
      setEligibility(res.data)
    } catch {
      setEligibility({ canReview: false, eligibleOrders: [] })
    }
  }, [slug, isAuthenticated])

  useEffect(() => {
    fetchReviews()
    fetchEligibility()
  }, [fetchReviews, fetchEligibility])

  const handleReviewSuccess = () => {
    setShowForm(false)
    setSuccessMsg('🎉 Review submitted! Thank you for your feedback.')
    fetchReviews()
    fetchEligibility()
    setTimeout(() => setSuccessMsg(''), 5000)
  }

  const avgRating = reviewMeta.avgRating || product.rating || 0
  const totalCount = reviewMeta.count || 0

  return (
    <div className="space-y-8">
      {/* Summary Row */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Big Number */}
        <div className="text-center flex-shrink-0">
          <div className="text-6xl font-bold text-white font-display">{avgRating}</div>
          <div className="flex justify-center my-2">
            {[1,2,3,4,5].map(s => (
              <svg key={s} className={`w-5 h-5 ${s <= Math.round(avgRating) ? 'text-gold' : 'text-border'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            ))}
          </div>
          <div className="text-muted text-sm">{totalCount.toLocaleString()} reviews</div>
        </div>

        {/* Distribution Bars */}
        {reviewMeta.distribution.length > 0 && (
          <div className="flex-1 space-y-2 w-full">
            {reviewMeta.distribution.map(({ star, count }) => (
              <RatingBar key={star} star={star} count={count} total={totalCount} />
            ))}
          </div>
        )}
      </div>

      {/* CTA for logged-in eligible users */}
      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-5 py-4 text-sm font-semibold">
          {successMsg}
        </div>
      )}

      {isAuthenticated ? (
        eligibility.canReview && !showForm && !successMsg && (
          <div className="bg-card border border-border p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-white font-semibold text-sm">You've purchased this product!</p>
              <p className="text-muted text-xs mt-0.5">Share your experience to help other shoppers.</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="btn-sm-gold flex-shrink-0"
            >
              Write a Review
            </button>
          </div>
        )
      ) : (
        <div className="bg-card border border-border p-5 flex items-center justify-between gap-4">
          <p className="text-white/70 text-sm">Purchased this product? <span className="text-muted">Login to leave a review.</span></p>
          <Link to="/auth/login" className="btn-sm-gold flex-shrink-0">Login to Review</Link>
        </div>
      )}

      {showForm && (
        <WriteReviewForm
          productSlug={slug}
          eligibleOrders={eligibility.eligibleOrders}
          onSuccess={handleReviewSuccess}
        />
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center py-10">
          <svg className="w-7 h-7 animate-spin text-gold" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      ) : reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map(r => <ReviewCard key={r._id} review={r} />)}
        </div>
      ) : (
        <div className="text-center py-10 bg-card border border-border">
          <div className="text-4xl mb-3">💬</div>
          <p className="text-white font-semibold mb-1">No reviews yet</p>
          <p className="text-muted text-sm">Be the first to review this product.</p>
        </div>
      )}
    </div>
  )
}

// ─── Product Detail Page ───────────────────────────────────────────────────
const TABS = ['Description', 'Key Features', 'Shipping & Returns', 'Reviews']

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = PRODUCTS.find(p => p.slug === id || p.id === Number(id))

  const [activeImg, setActiveImg] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState(0)
  const [qty, setQty] = useState(1)
  const [activeTab, setActiveTab] = useState('Description')
  const [added, setAdded] = useState(false)
  const [sizeError, setSizeError] = useState(false)
  const [imgZoom, setImgZoom] = useState(false)

  const { addToCart } = useCart()
  const { toggle, isWishlisted } = useWishlist()

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center pt-[110px]">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-white text-2xl font-display font-bold mb-3">Product Not Found</h2>
          <p className="text-muted mb-6">The product you're looking for doesn't exist.</p>
          <Link to="/shop" className="btn-gold">Browse Shop</Link>
        </div>
      </div>
    )
  }

  // Cap images to max 6
  const rawImages = product.images?.length > 0 ? product.images : [product.image]
  const images = rawImages.slice(0, 6)

  const relatedProducts = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)

  const handleAddToCart = () => {
    if (!selectedSize) { setSizeError(true); return }
    setSizeError(false)
    addToCart(product, selectedSize, product.colors?.[selectedColor]?.name || '', qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleBuyNow = () => {
    if (!selectedSize) { setSizeError(true); return }
    setSizeError(false)
    addToCart(product, selectedSize, product.colors?.[selectedColor]?.name || '', qty)
    navigate('/cart')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-[110px]">
      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4 flex items-center gap-2 text-xs text-muted">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-white transition-colors">Shop</Link>
        <span>/</span>
        <Link to={`/shop/${product.category}`} className="hover:text-white transition-colors capitalize">{product.category}</Link>
        <span>/</span>
        <span className="text-white truncate max-w-[180px]">{product.name}</span>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">

          {/* ── Images Column ── */}
          <div className="flex gap-3">
            {/* Thumbnails (vertical strip, max 6) */}
            {images.length > 1 && (
              <div className="hidden md:flex flex-col gap-2.5 w-[72px] flex-shrink-0">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`aspect-[4/5] overflow-hidden border-2 transition-all duration-200 flex-shrink-0 ${
                      activeImg === i ? 'border-gold' : 'border-transparent opacity-50 hover:opacity-90'
                    }`}
                  >
                    <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main Image */}
            <div className="flex-1 relative">
              <div
                className="relative overflow-hidden aspect-[4/5] bg-card cursor-zoom-in"
                onClick={() => setImgZoom(true)}
              >
                <img
                  src={images[activeImg]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                  {product.isNew && <span className="product-badge bg-white text-black">New</span>}
                  {product.isBestSeller && <span className="product-badge bg-gold text-black">Best Seller</span>}
                  {product.discount > 0 && <span className="product-badge bg-red-600 text-white">-{product.discount}%</span>}
                </div>
                {/* Zoom Hint */}
                <div className="absolute bottom-4 right-4 bg-black/60 text-white text-[10px] px-2 py-1 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  🔍 Click to zoom
                </div>
                {/* Wishlist */}
                <button
                  id="detail-wishlist-btn"
                  onClick={e => { e.stopPropagation(); toggle(product) }}
                  className={`absolute top-4 right-4 p-3 backdrop-blur-sm border transition-all duration-200 z-10 ${isWishlisted(product.id) ? 'bg-gold border-gold text-black' : 'glass border-white/20 text-white hover:border-gold hover:text-gold'}`}
                >
                  <svg className="w-5 h-5" fill={isWishlisted(product.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                  </svg>
                </button>
              </div>

              {/* Mobile dot nav */}
              {images.length > 1 && (
                <div className="flex md:hidden justify-center gap-1.5 mt-3">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`rounded-full transition-all duration-200 ${activeImg === i ? 'w-5 h-2 bg-gold' : 'w-2 h-2 bg-border'}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Info Column ── */}
          <div>
            {/* Category + Title */}
            <div className="mb-5">
              <span className="text-gold text-xs tracking-[0.4em] uppercase font-semibold">{product.category} / {product.subcategory}</span>
              <h1 className="text-white font-display text-3xl lg:text-4xl font-bold mt-2 mb-3 leading-tight">{product.name}</h1>
              <StarRating rating={product.rating} reviews={product.reviews} />
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border">
              <span className="text-3xl font-bold text-white">₹{product.price.toLocaleString()}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-muted text-xl line-through">₹{product.originalPrice.toLocaleString()}</span>
                  <span className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-semibold px-3 py-1">
                    Save ₹{(product.originalPrice - product.price).toLocaleString()} ({product.discount}% off)
                  </span>
                </>
              )}
            </div>

            {/* Short Description (inline) */}
            <p className="text-white/60 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white text-sm font-semibold">Color: <span className="text-muted font-normal">{product.colors[selectedColor].name}</span></span>
                </div>
                <div className="flex gap-3">
                  {product.colors.map((color, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedColor(i)}
                      className={`w-10 h-10 rounded-full transition-all duration-200 flex items-center justify-center ${selectedColor === i ? 'ring-2 ring-gold ring-offset-2 ring-offset-black scale-110' : 'ring-1 ring-border hover:ring-muted'}`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    >
                      {selectedColor === i && (
                        <svg className="w-4 h-4" style={{ color: color.hex === '#fafafa' || color.hex === '#f5f5f5' ? '#000' : '#fff' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white text-sm font-semibold">Size: <span className={`font-normal ${sizeError ? 'text-red-400' : 'text-muted'}`}>{selectedSize || (sizeError ? 'Please select a size' : 'Select a size')}</span></span>
                <button className="text-gold text-xs hover:text-gold-light transition-colors">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes?.map(size => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setSizeError(false) }}
                    className={`px-4 py-2.5 text-sm font-medium border transition-all duration-150 ${
                      selectedSize === size ? 'border-gold bg-gold text-black' : 'border-border text-white/70 hover:border-gold/50 hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <span className="text-white text-sm font-semibold mb-3 block">Quantity</span>
              <div className="flex items-center gap-0 border border-border w-fit">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-12 h-12 flex items-center justify-center text-white/60 hover:text-white hover:bg-card transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4"/></svg>
                </button>
                <span className="w-12 h-12 flex items-center justify-center text-white font-semibold border-x border-border">{qty}</span>
                <button onClick={() => setQty(q => q + 1)} className="w-12 h-12 flex items-center justify-center text-white/60 hover:text-white hover:bg-card transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <button
                id="add-to-cart-detail"
                onClick={handleAddToCart}
                className={`flex-1 py-4 text-sm font-bold tracking-widest uppercase transition-all duration-300 active:scale-[0.98] ${added ? 'bg-green-600 text-white' : 'bg-gold text-black hover:bg-gold-light'}`}
              >
                {added ? '✓ Added to Cart!' : 'Add to Cart'}
              </button>
              <button
                id="buy-now-btn"
                onClick={handleBuyNow}
                className="flex-1 btn-outline-white py-4 text-sm"
              >
                Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { icon: '🚚', text: 'Free Shipping', sub: 'Above ₹999' },
                { icon: '↩️', text: 'Easy Returns', sub: '30 days' },
                { icon: '🔒', text: 'Secure Pay', sub: '256-bit SSL' },
              ].map(b => (
                <div key={b.text} className="bg-card border border-border p-3 text-center">
                  <div className="text-lg mb-1">{b.icon}</div>
                  <div className="text-white text-xs font-semibold">{b.text}</div>
                  <div className="text-muted text-[10px]">{b.sub}</div>
                </div>
              ))}
            </div>

            {/* Stock bar */}
            {product.soldCount && product.totalStock && (
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-muted">{product.soldCount.toLocaleString()} sold</span>
                  <span className="text-gold font-semibold">Only {product.totalStock - product.soldCount} left!</span>
                </div>
                <div className="h-2 bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-red-600 to-gold rounded-full" style={{ width: `${(product.soldCount / product.totalStock) * 100}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── TABS (full width below the 2-col grid) ── */}
        <div className="mt-16 border-t border-border">
          <div className="flex gap-0 overflow-x-auto scrollbar-hide border-b border-border">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-shrink-0 px-6 py-4 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all duration-200 -mb-px ${activeTab === tab ? 'border-gold text-gold' : 'border-transparent text-muted hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="pt-8 max-w-4xl">
            {/* Description Tab */}
            {activeTab === 'Description' && (
              <div className="space-y-5">
                <p className="text-white/80 text-base leading-[1.9]">{product.description}</p>
                {product.features && product.features.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {product.features.slice(0, 4).map(f => (
                      <div key={f} className="flex items-center gap-3 bg-card border border-border px-4 py-3">
                        <svg className="w-4 h-4 text-gold flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                        </svg>
                        <span className="text-white/80 text-sm">{f}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Key Features Tab */}
            {activeTab === 'Key Features' && (
              <div className="space-y-6">
                <p className="text-white/60 text-sm">What makes this product stand out:</p>
                <div className="space-y-3">
                  {product.features?.map((f, i) => (
                    <div key={f} className="flex items-start gap-4 p-4 bg-card border border-border group hover:border-gold/30 transition-colors duration-200">
                      <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center text-gold font-bold text-sm flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 pt-0.5">
                        <p className="text-white font-semibold text-sm">{f}</p>
                      </div>
                      <svg className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                  ))}
                </div>

                {/* Specs if any */}
                {product.specs && Object.keys(product.specs).length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-white font-semibold mb-3 text-sm tracking-wider uppercase">Specifications</h4>
                    <div className="border border-border divide-y divide-border">
                      {Object.entries(product.specs).map(([k, v]) => (
                        <div key={k} className="flex text-sm">
                          <span className="text-muted w-40 flex-shrink-0 px-4 py-3 bg-card">{k}</span>
                          <span className="text-white px-4 py-3">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Shipping & Returns Tab */}
            {activeTab === 'Shipping & Returns' && (
              <div className="space-y-5">
                {[
                  { icon: '🚚', title: 'Free Shipping', body: 'Free standard shipping on all orders above ₹999. Express delivery available at checkout.' },
                  { icon: '↩️', title: '30-Day Returns', body: 'No questions asked 30-day return policy. Items must be unworn, unwashed, and with original tags attached.' },
                  { icon: '🔄', title: 'Free Exchange', body: 'Exchange for a different size within 30 days of delivery. We cover the shipping cost.' },
                  { icon: '🔒', title: 'Secure Payment', body: 'All transactions encrypted with 256-bit SSL. We accept UPI, Cards, NetBanking, and COD.' },
                ].map(item => (
                  <div key={item.title} className="flex gap-4 bg-card border border-border p-5">
                    <div className="text-2xl flex-shrink-0">{item.icon}</div>
                    <div>
                      <h4 className="text-white font-semibold mb-1">{item.title}</h4>
                      <p className="text-white/60 text-sm leading-relaxed">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'Reviews' && <ReviewsSection product={product} />}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="section-title text-2xl">You May Also Like</h2>
              <Link to={`/shop/${product.category}`} className="text-gold text-sm hover:text-gold-light transition-colors">View All →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {imgZoom && (
        <div
          className="fixed inset-0 bg-black/95 z-[200] flex items-center justify-center p-4"
          onClick={() => setImgZoom(false)}
        >
          <button
            className="absolute top-5 right-5 text-white/60 hover:text-white transition-colors"
            onClick={() => setImgZoom(false)}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
          <img
            src={images[activeImg]}
            alt={product.name}
            className="max-h-[90vh] max-w-full object-contain"
            onClick={e => e.stopPropagation()}
          />
          {images.length > 1 && (
            <div className="absolute bottom-6 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={e => { e.stopPropagation(); setActiveImg(i) }}
                  className={`rounded-full transition-all ${activeImg === i ? 'w-5 h-2 bg-gold' : 'w-2 h-2 bg-white/30'}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
