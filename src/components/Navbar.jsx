import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { NAV_CATEGORIES } from '../data/products'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeMenu, setActiveMenu] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { totalItems } = useCart()
  const { count: wishCount } = useWishlist()
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const navigate = useNavigate()
  const searchRef = useRef(null)
  const menuTimer = useRef(null)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus()
  }, [searchOpen])

  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleMouseEnter = (slug) => {
    clearTimeout(menuTimer.current)
    setActiveMenu(slug)
  }

  const handleMouseLeave = () => {
    menuTimer.current = setTimeout(() => setActiveMenu(null), 150)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const handleLogout = async () => {
    await logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  return (
    <>
      <header
        className={`fixed top-[38px] left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-black/95 backdrop-blur-xl border-b border-white/5 shadow-xl'
            : 'bg-transparent'
        }`}
      >
        <nav className="max-w-[1400px] mx-auto px-6 lg:px-10 flex items-center justify-between h-[72px]">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 group">
            <span className="font-display text-2xl font-bold tracking-[0.15em] text-white group-hover:text-gold transition-colors duration-300">
              NEXORA
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-8">
            {NAV_CATEGORIES.map((cat) => (
              <div
                key={cat.slug}
                className="relative"
                onMouseEnter={() => handleMouseEnter(cat.slug)}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  to={`/shop/${cat.slug}`}
                  className={`nav-link py-2 font-medium text-sm tracking-wide transition-colors duration-200 ${
                    cat.slug === 'sale' ? 'text-gold hover:text-gold-light' : ''
                  }`}
                >
                  {cat.label}
                </Link>

                {/* Dropdown */}
                {cat.submenu.length > 0 && activeMenu === cat.slug && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-56 bg-[#111] border border-border/50 shadow-card animate-slide-down">
                    <div className="py-2">
                      {cat.submenu.map((sub) => (
                        <Link
                          key={sub.slug}
                          to={`/shop/${sub.slug}`}
                          className="block px-5 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors duration-150"
                          onClick={() => setActiveMenu(null)}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <button
              id="search-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2.5 text-white/70 hover:text-white transition-colors"
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <circle cx="11" cy="11" r="7" /><path strokeLinecap="round" d="m21 21-4.35-4.35" />
              </svg>
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              id="wishlist-btn"
              className="relative p-2.5 text-white/70 hover:text-white transition-colors"
              aria-label="Wishlist"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gold text-black text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
                  {wishCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              id="cart-btn"
              className="relative p-2.5 text-white/70 hover:text-white transition-colors"
              aria-label="Cart"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gold text-black text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* ── User / Auth ── */}
            {isAuthenticated ? (
              <div className="relative ml-1" ref={userMenuRef}>
                <button
                  id="user-menu-btn"
                  onClick={() => setUserMenuOpen(o => !o)}
                  className="flex items-center gap-2 p-1.5 text-white/70 hover:text-white transition-colors group"
                  aria-label="Account"
                >
                  <div className="w-8 h-8 bg-gold/20 border border-gold/40 rounded-full flex items-center justify-center text-gold font-bold text-sm group-hover:border-gold transition-colors">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-[#111] border border-border shadow-xl z-50 animate-slide-down">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
                      <p className="text-muted text-xs truncate mt-0.5">{user?.email}</p>
                      <span className="text-[10px] font-bold tracking-wider uppercase text-gold mt-1 inline-block">{user?.role}</span>
                    </div>
                    <div className="py-1">
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        to="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                        My Account
                      </Link>
                      <Link
                        to="/cart"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                        My Cart {totalItems > 0 && <span className="ml-auto bg-gold text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full">{totalItems}</span>}
                      </Link>
                      <div className="border-t border-border mt-1 pt-1">
                        <button
                          id="navbar-logout-btn"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors text-left"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2 ml-2">
                <Link
                  to="/auth/login"
                  id="nav-login-btn"
                  className="text-white/70 hover:text-white text-sm font-medium transition-colors px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/register"
                  id="nav-register-btn"
                  className="bg-gold text-black text-xs font-bold tracking-widest uppercase px-5 py-2.5 hover:bg-gold-light transition-colors"
                >
                  Join Now
                </Link>
              </div>
            )}

            {/* Hamburger */}
            <button
              id="mobile-menu-btn"
              className="lg:hidden p-2.5 text-white/70 hover:text-white transition-colors ml-1"
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </nav>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-border bg-[#0d0d0d] animate-slide-down">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
              <svg className="w-5 h-5 text-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <circle cx="11" cy="11" r="7" /><path strokeLinecap="round" d="m21 21-4.35-4.35" />
              </svg>
              <input
                ref={searchRef}
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, categories..."
                className="flex-1 bg-transparent text-white text-sm placeholder-muted focus:outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="text-muted hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              )}
              <button type="submit" className="text-gold text-xs font-semibold tracking-wider uppercase hover:text-gold-light transition-colors">
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-[#0d0d0d] border-l border-border overflow-y-auto flex flex-col animate-slide-left">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <span className="font-display text-xl font-bold tracking-[0.15em] text-white">NEXORA</span>
              <button onClick={() => setMobileOpen(false)} className="text-muted hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            {/* Mobile User Info */}
            {isAuthenticated && (
              <div className="px-6 py-4 border-b border-border bg-gold/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gold/20 border border-gold/40 rounded-full flex items-center justify-center text-gold font-bold">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{user?.name}</p>
                    <p className="text-muted text-xs">{user?.role}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Nav Links */}
            <div className="flex-1 py-4 px-3">
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/shop/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-3 text-sm font-medium transition-colors rounded-sm mb-0.5 ${
                    cat.slug === 'sale' ? 'text-gold' : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </Link>
              ))}

              <div className="border-t border-border mt-4 pt-4 space-y-0.5">
                {isAuthenticated ? (
                  <>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gold font-medium hover:bg-gold/5 transition-colors rounded-sm">
                        🛠️ Admin Dashboard
                      </Link>
                    )}
                    <Link to="/account" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors rounded-sm">
                      My Account
                    </Link>
                    <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors rounded-sm">
                      Wishlist {wishCount > 0 && `(${wishCount})`}
                    </Link>
                    <button
                      onClick={() => { handleLogout(); setMobileOpen(false) }}
                      className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/5 transition-colors rounded-sm"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/auth/login" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors rounded-sm">
                      Sign In
                    </Link>
                    <Link to="/auth/register" onClick={() => setMobileOpen(false)} className="block mx-3 mt-2 text-center bg-gold text-black text-xs font-bold tracking-widest uppercase py-3 hover:bg-gold-light transition-colors">
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
