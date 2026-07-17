import { Link } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import ProductCard from '../components/ProductCard'

export default function Wishlist() {
  const { items, remove } = useWishlist()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center pt-[110px]">
        <div className="text-center px-6">
          <div className="text-8xl mb-6">🤍</div>
          <h2 className="font-display text-3xl font-bold text-white mb-3">Your Wishlist is Empty</h2>
          <p className="text-muted mb-8 max-w-sm mx-auto">Save items you love and come back to them anytime.</p>
          <Link to="/shop" className="btn-gold">Discover Products</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-[110px] pb-20">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="py-4 flex items-center gap-2 text-xs text-muted mb-8">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <span className="text-white">Wishlist</span>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-bold text-white">
            My Wishlist
            <span className="text-muted text-xl font-normal ml-3">({items.length} item{items.length !== 1 ? 's' : ''})</span>
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
