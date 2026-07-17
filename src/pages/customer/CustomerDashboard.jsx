import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const STATUS_COLORS = {
  Pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  Confirmed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Processing: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  Shipped: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  Delivered: 'text-green-400 bg-green-400/10 border-green-400/20',
  Cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
}

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered']

// ── Sub-components ──────────────────────────────────────────────────────

function OrderCard({ order, onClick }) {
  const statusClass = STATUS_COLORS[order.orderStatus] || 'text-muted bg-border'
  return (
    <div onClick={onClick} className="bg-card border border-border hover:border-gold/30 p-5 cursor-pointer transition-all duration-300 group">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-white font-semibold text-sm">Order #{order._id.slice(-8).toUpperCase()}</p>
          <p className="text-muted text-xs mt-1">{new Date(order.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1 border ${statusClass}`}>{order.orderStatus}</span>
      </div>

      {/* Items */}
      <div className="flex gap-2 mb-4 overflow-hidden">
        {order.items?.slice(0, 3).map((item, i) => (
          <div key={i} className="w-14 h-14 bg-[#111] overflow-hidden flex-shrink-0">
            {item.thumbnail
              ? <img src={item.thumbnail.startsWith('http') ? item.thumbnail : `http://localhost:5000${item.thumbnail}`} alt={item.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-muted text-xs">📦</div>
            }
          </div>
        ))}
        {order.items?.length > 3 && (
          <div className="w-14 h-14 bg-[#111] flex items-center justify-center text-muted text-xs flex-shrink-0">+{order.items.length - 3}</div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/50 text-xs">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''} • {order.paymentMethod}</p>
        </div>
        <p className="text-gold font-bold">₹{order.total?.toLocaleString()}</p>
      </div>
    </div>
  )
}

function OrderDetail({ order, onBack }) {
  const statusIndex = STATUS_STEPS.indexOf(order.orderStatus)
  const isCancelled = order.orderStatus === 'Cancelled'

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        Back to Orders
      </button>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-white font-display text-xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h3>
          <p className="text-muted text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 border ${STATUS_COLORS[order.orderStatus]}`}>{order.orderStatus}</span>
      </div>

      {/* Progress Tracker */}
      {!isCancelled && (
        <div className="bg-card border border-border p-5 mb-5">
          <h4 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-5">Order Progress</h4>
          <div className="flex items-center">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${i <= statusIndex ? 'bg-gold border-gold text-black' : 'bg-transparent border-border text-muted'}`}>
                    {i < statusIndex ? '✓' : i + 1}
                  </div>
                  <span className={`text-[10px] mt-2 text-center w-16 ${i <= statusIndex ? 'text-gold' : 'text-muted'}`}>{step}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mb-5 transition-all ${i < statusIndex ? 'bg-gold' : 'bg-border'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Shipping Address */}
        <div className="bg-card border border-border p-5">
          <h4 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-3">Shipping To</h4>
          {order.shippingAddress ? (
            <div className="text-sm space-y-1">
              <p className="text-white font-semibold">{order.shippingAddress.fullName}</p>
              <p className="text-muted">{order.shippingAddress.phone}</p>
              <p className="text-muted">{order.shippingAddress.address}</p>
              <p className="text-muted">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
              <p className="text-muted">{order.shippingAddress.country}</p>
            </div>
          ) : <p className="text-muted text-sm">No address provided</p>}
        </div>

        {/* Payment */}
        <div className="bg-card border border-border p-5">
          <h4 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-3">Payment</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted">Method</span><span className="text-white">{order.paymentMethod}</span></div>
            <div className="flex justify-between"><span className="text-muted">Status</span>
              <span className={`font-semibold ${order.paymentStatus === 'Paid' ? 'text-green-400' : 'text-yellow-400'}`}>{order.paymentStatus}</span>
            </div>
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="text-white">₹{order.subtotal?.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted">Shipping</span><span className="text-white">{order.shippingCharge === 0 ? 'Free' : `₹${order.shippingCharge}`}</span></div>
            {order.discount > 0 && <div className="flex justify-between"><span className="text-muted">Discount</span><span className="text-green-400">-₹{order.discount?.toLocaleString()}</span></div>}
            <div className="flex justify-between border-t border-border pt-2 mt-2"><span className="text-white font-bold">Total</span><span className="text-gold font-bold text-base">₹{order.total?.toLocaleString()}</span></div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-card border border-border p-5">
        <h4 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-4">Items Ordered</h4>
        <div className="space-y-3">
          {order.items?.map((item, i) => (
            <div key={i} className="flex gap-4 items-center">
              <div className="w-16 h-16 bg-[#111] flex-shrink-0 overflow-hidden">
                {item.thumbnail
                  ? <img src={item.thumbnail.startsWith('http') ? item.thumbnail : `http://localhost:5000${item.thumbnail}`} alt={item.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-muted text-xs">📦</div>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{item.name}</p>
                <p className="text-muted text-xs">₹{item.price?.toLocaleString()} × {item.quantity}</p>
              </div>
              <p className="text-white font-semibold text-sm flex-shrink-0">₹{item.total?.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProfileTab({ user }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [changePw, setChangePw] = useState(false)
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState('')

  const handleLogout = async () => { await logout(); navigate('/') }

  const handlePwChange = async (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirm) { setPwMsg('Passwords do not match'); return }
    try {
      await api.post('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword })
      setPwMsg('Password changed successfully!')
      setForm({ currentPassword: '', newPassword: '', confirm: '' })
      setTimeout(() => { setPwMsg(''); setChangePw(false) }, 2000)
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Failed to change password')
    }
  }

  return (
    <div className="space-y-5">
      {/* Profile Card */}
      <div className="bg-card border border-border p-6">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-16 h-16 bg-gold/10 border-2 border-gold/30 rounded-full flex items-center justify-center text-gold text-2xl font-bold flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">{user?.name}</h3>
            <p className="text-muted text-sm">{user?.email}</p>
            <p className="text-muted text-xs mt-0.5">{user?.phone}</p>
            <span className="text-[10px] font-bold tracking-wider uppercase bg-gold/10 text-gold border border-gold/20 px-2 py-0.5 mt-1 inline-block">{user?.role}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#111] p-4 text-center">
            <p className="text-muted text-xs uppercase tracking-wider">Member Since</p>
            <p className="text-white font-semibold text-sm mt-1">{new Date(user?.createdAt).toLocaleDateString('en-IN', { month:'short', year:'numeric' })}</p>
          </div>
          <div className="bg-[#111] p-4 text-center">
            <p className="text-muted text-xs uppercase tracking-wider">Account Status</p>
            <p className="text-green-400 font-semibold text-sm mt-1">{user?.isActive ? 'Active' : 'Inactive'}</p>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-card border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-white font-semibold">Security</h4>
          <button onClick={() => setChangePw(p => !p)} className="text-gold text-sm hover:text-gold-light transition-colors">
            {changePw ? 'Cancel' : 'Change Password'}
          </button>
        </div>
        {changePw && (
          <form onSubmit={handlePwChange} className="space-y-4">
            {pwMsg && <p className={`text-sm ${pwMsg.includes('success') ? 'text-green-400' : 'text-red-400'}`}>{pwMsg}</p>}
            {[['currentPassword', 'Current Password', 'Current password'], ['newPassword', 'New Password', 'Min 6 characters'], ['confirm', 'Confirm New Password', 'Repeat new password']].map(([k, label, ph]) => (
              <div key={k}>
                <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">{label}</label>
                <input type="password" value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} placeholder={ph} className="input-field" required />
              </div>
            ))}
            <button type="submit" className="btn-sm-gold">Update Password</button>
          </form>
        )}
        {!changePw && <p className="text-muted text-sm">Keep your account secure with a strong password.</p>}
      </div>

      {/* Danger */}
      <div className="bg-card border border-red-900/30 p-6">
        <h4 className="text-red-400 font-semibold mb-3">Danger Zone</h4>
        <button onClick={handleLogout} className="border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-bold tracking-widest uppercase px-6 py-2.5 transition-all">
          Sign Out
        </button>
      </div>
    </div>
  )
}

// ── Main Customer Dashboard ─────────────────────────────────────────────
export default function CustomerDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    api.get('/orders').then(res => {
      // Filter only this user's orders
      const mine = res.data.orders?.filter(o => o.customer?._id === user?._id || o.customer === user?._id) || []
      setOrders(mine)
    }).catch(() => setOrders([])).finally(() => setLoadingOrders(false))
  }, [user])

  const TABS = [
    { id: 'orders', label: 'My Orders', icon: '📦' },
    { id: 'profile', label: 'Profile', icon: '👤' },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-[110px] pb-20">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-muted text-sm">Welcome back,</p>
          <h1 className="font-display text-3xl font-bold text-white">{user?.name} 👋</h1>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Orders', value: orders.length, icon: '📦' },
            { label: 'Delivered', value: orders.filter(o => o.orderStatus === 'Delivered').length, icon: '✅' },
            { label: 'In Transit', value: orders.filter(o => ['Shipped','Processing','Confirmed'].includes(o.orderStatus)).length, icon: '🚚' },
            { label: 'Total Spent', value: `₹${orders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString()}`, icon: '💰' },
          ].map(stat => (
            <div key={stat.label} className="bg-card border border-border p-4 text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-white font-bold text-xl">{stat.value}</div>
              <div className="text-muted text-xs tracking-wide mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border mb-8">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSelectedOrder(null) }}
              className={`px-5 py-3 text-sm font-semibold tracking-wide border-b-2 transition-all -mb-px ${activeTab === tab.id ? 'border-gold text-gold' : 'border-transparent text-muted hover:text-white'}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'orders' && (
          selectedOrder
            ? <OrderDetail order={selectedOrder} onBack={() => setSelectedOrder(null)} />
            : loadingOrders
              ? <div className="text-center py-16"><svg className="w-8 h-8 animate-spin text-gold mx-auto" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
              : orders.length === 0
                ? <div className="text-center py-16">
                    <div className="text-6xl mb-4">📭</div>
                    <h3 className="text-white font-display text-xl font-bold mb-2">No Orders Yet</h3>
                    <p className="text-muted text-sm mb-6">Start shopping to see your orders here.</p>
                    <Link to="/shop" className="btn-gold">Shop Now</Link>
                  </div>
                : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {orders.map(order => (
                      <OrderCard key={order._id} order={order} onClick={() => setSelectedOrder(order)} />
                    ))}
                  </div>
        )}

        {activeTab === 'profile' && <ProfileTab user={user} />}
      </div>
    </div>
  )
}
