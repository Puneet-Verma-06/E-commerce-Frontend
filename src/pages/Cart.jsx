import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, totalItems, subtotal, savings } = useCart()

  const shipping = subtotal >= 999 ? 0 : 99
  const total = subtotal + shipping

  const PROMO_DISCOUNT = 0 // placeholder

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center pt-[110px]">
        <div className="text-center px-6">
          <div className="text-8xl mb-6">🛍️</div>
          <h2 className="font-display text-3xl font-bold text-white mb-3">Your Cart is Empty</h2>
          <p className="text-muted mb-8 max-w-sm mx-auto">
            Looks like you haven't added anything yet. Discover our latest collection!
          </p>
          <Link to="/shop" id="empty-cart-shop" className="btn-gold">
            Start Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-[110px]">
      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4 flex items-center gap-2 text-xs text-muted">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <span className="text-white">Shopping Cart</span>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-bold text-white">
            Shopping Cart
            <span className="text-muted text-xl font-normal ml-3">({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
          </h1>
          <button
            id="clear-cart-btn"
            onClick={clearCart}
            className="text-muted text-sm hover:text-red-400 transition-colors"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Free shipping progress */}
            {subtotal < 999 && (
              <div className="bg-card border border-border p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/70">Add <span className="text-gold font-semibold">₹{(999 - subtotal).toLocaleString()}</span> more for free shipping!</span>
                  <span className="text-muted">{Math.round((subtotal / 999) * 100)}%</span>
                </div>
                <div className="h-1.5 bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-gold rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / 999) * 100)}%` }} />
                </div>
              </div>
            )}
            {subtotal >= 999 && (
              <div className="bg-green-500/10 border border-green-500/30 px-4 py-3 text-green-400 text-sm flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                You've unlocked free shipping! 🎉
              </div>
            )}

            {items.map((item, idx) => (
              <div key={idx} className="flex gap-4 bg-card border border-border p-4 group hover:border-gold/20 transition-all duration-300">
                {/* Image */}
                <Link to={`/product/${item.slug}`} className="flex-shrink-0 w-24 h-32 overflow-hidden bg-[#111]">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <div>
                      <Link to={`/product/${item.slug}`} className="text-white font-semibold text-sm hover:text-gold transition-colors">
                        {item.name}
                      </Link>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5">
                        {item.selectedSize && (
                          <span className="text-muted text-xs">Size: <span className="text-white/70">{item.selectedSize}</span></span>
                        )}
                        {item.selectedColor && (
                          <span className="text-muted text-xs">Color: <span className="text-white/70">{item.selectedColor}</span></span>
                        )}
                      </div>
                    </div>
                    <button
                      id={`remove-item-${idx}`}
                      onClick={() => removeFromCart(idx)}
                      className="flex-shrink-0 p-1 text-muted hover:text-red-400 transition-colors"
                      aria-label="Remove item"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    {/* Qty */}
                    <div className="flex items-center border border-border">
                      <button onClick={() => updateQuantity(idx, item.quantity - 1)} className="w-9 h-9 flex items-center justify-center text-muted hover:text-white hover:bg-card-hover transition-all">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4"/></svg>
                      </button>
                      <span className="w-9 h-9 flex items-center justify-center text-white text-sm font-medium border-x border-border">{item.quantity}</span>
                      <button onClick={() => updateQuantity(idx, item.quantity + 1)} className="w-9 h-9 flex items-center justify-center text-muted hover:text-white hover:bg-card-hover transition-all">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <div className="text-white font-bold">₹{(item.price * item.quantity).toLocaleString()}</div>
                      {item.originalPrice > item.price && (
                        <div className="text-muted text-xs line-through">₹{(item.originalPrice * item.quantity).toLocaleString()}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link to="/shop" className="inline-flex items-center gap-2 text-gold text-sm hover:text-gold-light transition-colors mt-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16l-4-4m0 0l4-4m-4 4h18"/></svg>
              Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border p-6 sticky top-[110px]">
              <h2 className="text-white font-bold text-lg mb-6 font-display">Order Summary</h2>

              {/* Promo code */}
              <div className="mb-6">
                <div className="flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    placeholder="Promo code"
                    className="input-field text-sm flex-1"
                  />
                  <button id="apply-promo" className="px-4 py-3 border border-gold text-gold text-xs font-bold tracking-wider uppercase hover:bg-gold hover:text-black transition-all duration-200 flex-shrink-0">
                    Apply
                  </button>
                </div>
                <p className="text-muted text-xs mt-2">Try: <span className="text-gold cursor-pointer">NEXORA20</span> for 20% off</p>
              </div>

              <div className="space-y-3 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal ({totalItems} items)</span>
                  <span className="text-white">₹{subtotal.toLocaleString()}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-400">You're Saving</span>
                    <span className="text-green-400 font-semibold">-₹{savings.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  <span className={shipping === 0 ? 'text-green-400 font-semibold' : 'text-white'}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex justify-between text-lg">
                  <span className="text-white font-bold">Total</span>
                  <span className="text-gold font-bold">₹{total.toLocaleString()}</span>
                </div>
              </div>

              <button id="checkout-btn" className="btn-gold w-full justify-center py-4 text-sm">
                Proceed to Checkout
                <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </button>

              <div className="mt-4 text-center text-muted text-xs flex items-center justify-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg>
                Secure 256-bit SSL encrypted checkout
              </div>

              <div className="mt-5 pt-5 border-t border-border">
                <p className="text-muted text-xs text-center mb-3">We accept</p>
                <div className="flex justify-center gap-2">
                  {['VISA', 'MC', 'UPI', 'PayTM', 'GPay'].map(p => (
                    <span key={p} className="text-[10px] font-bold text-muted border border-border px-2 py-1">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
