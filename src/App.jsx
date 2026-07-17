import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/RouteGuards'

// Layout components
import AnnouncementBar from './components/AnnouncementBar'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Public pages
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'

// Auth pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'

// Customer pages
import CustomerDashboard from './pages/customer/CustomerDashboard'

// Admin pages
import AdminLayout from './pages/admin/AdminLayout'
import AdminOverview from './pages/admin/AdminOverview'
import AdminOrders from './pages/admin/AdminOrders'
import AdminProducts from './pages/admin/AdminProducts'
import AdminCategories from './pages/admin/AdminCategories'
import AdminCustomers from './pages/admin/AdminCustomers'
import AdminCoupons from './pages/admin/AdminCoupons'

import './index.css'

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// Layout wrapper for public-facing pages (with Navbar + Footer)
function PublicLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a]">
      <AnnouncementBar />
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <ScrollToTop />
            <Routes>

              {/* ── Public routes (with Navbar + Footer) ── */}
              <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
              <Route path="/shop" element={<PublicLayout><Shop /></PublicLayout>} />
              <Route path="/shop/:category" element={<PublicLayout><Shop /></PublicLayout>} />
              <Route path="/product/:id" element={<PublicLayout><ProductDetail /></PublicLayout>} />
              <Route path="/cart" element={<PublicLayout><Cart /></PublicLayout>} />
              <Route path="/wishlist" element={<PublicLayout><Wishlist /></PublicLayout>} />

              {/* ── Auth routes (no Navbar/Footer, redirect if already logged in) ── */}
              <Route path="/auth/login" element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/auth/register" element={<GuestRoute><Register /></GuestRoute>} />
              <Route path="/auth/forgot-password" element={<ForgotPassword />} />

              {/* ── Customer dashboard (requires login) ── */}
              <Route path="/account" element={
                <ProtectedRoute>
                  <PublicLayout>
                    <CustomerDashboard />
                  </PublicLayout>
                </ProtectedRoute>
              } />

              {/* ── Admin routes (requires admin role, no public Navbar) ── */}
              <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route index element={<AdminOverview />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="coupons" element={<AdminCoupons />} />
              </Route>

              {/* ── 404 ── */}
              <Route path="*" element={
                <PublicLayout>
                  <div className="min-h-[60vh] flex flex-col items-center justify-center pt-[110px] text-center px-6">
                    <div className="font-display text-8xl font-bold text-white/10 mb-4">404</div>
                    <h2 className="font-display text-3xl font-bold text-white mb-3">Page Not Found</h2>
                    <p className="text-muted mb-8 max-w-sm">The page you're looking for doesn't exist or has been moved.</p>
                    <a href="/" className="btn-gold">Go Home</a>
                  </div>
                </PublicLayout>
              } />

            </Routes>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
