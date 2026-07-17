import { useState, useEffect } from 'react'
import api from '../../services/api'

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const STATUS_COLORS = {
  Pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  Confirmed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Processing: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  Shipped: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  Delivered: 'text-green-400 bg-green-400/10 border-green-400/20',
  Cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
}

function OrderDrawer({ order, onClose, onUpdate }) {
  const [status, setStatus] = useState(order.orderStatus)
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put(`/orders/${order._id}`, { orderStatus: status, paymentStatus })
      setMsg('Updated successfully!')
      onUpdate(res.data.order)
      setTimeout(() => setMsg(''), 2000)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Update failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#0d0d0d] border-l border-border h-full overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border flex-shrink-0">
          <div>
            <h2 className="text-white font-bold text-lg">Order #{order._id.slice(-8).toUpperCase()}</h2>
            <p className="text-muted text-xs mt-0.5">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
          </div>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="flex-1 p-6 space-y-6">
          {/* Customer */}
          <div className="bg-[#111] border border-border p-4">
            <h3 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-3">Customer</h3>
            <p className="text-white font-semibold">{order.customer?.name}</p>
            <p className="text-muted text-sm">{order.customer?.email}</p>
            <p className="text-muted text-sm">{order.customer?.phone}</p>
          </div>

          {/* Shipping Address — key dispatch info */}
          <div className="bg-[#111] border border-border p-4">
            <h3 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-3">📦 Dispatch Address</h3>
            {order.shippingAddress ? (
              <div className="space-y-1 text-sm">
                <p className="text-white font-bold text-base">{order.shippingAddress.fullName}</p>
                <p className="text-muted">📞 {order.shippingAddress.phone}</p>
                <p className="text-muted">🏠 {order.shippingAddress.address}</p>
                <p className="text-muted">{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
                <p className="text-muted">{order.shippingAddress.country}</p>
              </div>
            ) : <p className="text-muted text-sm">No address provided</p>}
          </div>

          {/* Items */}
          <div className="bg-[#111] border border-border p-4">
            <h3 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-3">Items ({order.items?.length})</h3>
            <div className="space-y-3">
              {order.items?.map((item, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <div className="w-12 h-12 bg-[#1a1a1a] flex-shrink-0 overflow-hidden">
                    {item.thumbnail
                      ? <img src={item.thumbnail.startsWith('http') ? item.thumbnail : `http://localhost:5000${item.thumbnail}`} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-muted text-xs">📦</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">{item.name}</p>
                    <p className="text-muted text-xs">₹{item.price?.toLocaleString()} × {item.quantity}</p>
                  </div>
                  <p className="text-white font-semibold text-sm">₹{item.total?.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="text-white">₹{order.subtotal?.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted">Shipping</span><span className="text-white">{order.shippingCharge === 0 ? 'Free' : `₹${order.shippingCharge}`}</span></div>
              {order.discount > 0 && <div className="flex justify-between"><span className="text-muted">Discount</span><span className="text-green-400">-₹{order.discount?.toLocaleString()}</span></div>}
              <div className="flex justify-between text-base font-bold"><span className="text-white">Total</span><span className="text-gold">₹{order.total?.toLocaleString()}</span></div>
            </div>
          </div>

          {/* Update Status */}
          <div className="bg-[#111] border border-border p-4">
            <h3 className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-4">Update Status</h3>
            <div className="space-y-3">
              <div>
                <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Order Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className="bg-[#0d0d0d] border border-border text-white text-sm px-3 py-2.5 w-full focus:outline-none focus:border-gold transition-colors">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Payment Status</label>
                <select value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)} className="bg-[#0d0d0d] border border-border text-white text-sm px-3 py-2.5 w-full focus:outline-none focus:border-gold transition-colors">
                  {['Pending', 'Paid', 'Failed', 'Refunded'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {msg && <p className={`text-sm ${msg.includes('success') ? 'text-green-400' : 'text-red-400'}`}>{msg}</p>}
              <button onClick={handleSave} disabled={saving} className="btn-gold w-full justify-center disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    api.get('/orders').then(res => setOrders(res.data.orders || []))
      .catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleUpdate = (updated) => {
    setOrders(prev => prev.map(o => o._id === updated._id ? { ...o, ...updated } : o))
    setSelected(prev => prev ? { ...prev, ...updated } : prev)
  }

  const filtered = orders.filter(o => {
    const matchSearch = !search ||
      o._id.includes(search) ||
      o.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.customer?.email?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'All' || o.orderStatus === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white font-display text-2xl font-bold">Orders</h1>
        <p className="text-muted text-sm mt-1">{orders.length} total orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/></svg>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID or customer..." className="input-field pl-10 text-sm" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-card border border-border text-white text-sm px-4 py-3 focus:outline-none focus:border-gold transition-colors">
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading
        ? <div className="flex justify-center py-16"><svg className="w-8 h-8 animate-spin text-gold" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
        : <div className="bg-[#111] border border-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Order ID', 'Customer', 'Items', 'Amount', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-muted text-xs font-semibold tracking-wider uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(order => (
                  <tr key={order._id} className="hover:bg-white/3 transition-colors group">
                    <td className="px-4 py-3 text-white font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{order.customer?.name}</p>
                      <p className="text-muted text-xs">{order.customer?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-white/60">{order.items?.length}</td>
                    <td className="px-4 py-3 text-gold font-bold">₹{order.total?.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold ${order.paymentStatus === 'Paid' ? 'text-green-400' : 'text-yellow-400'}`}>{order.paymentStatus}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-0.5 border ${STATUS_COLORS[order.orderStatus]}`}>{order.orderStatus}</span>
                    </td>
                    <td className="px-4 py-3 text-muted text-xs whitespace-nowrap">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(order)} className="text-gold text-xs hover:text-gold-light transition-colors font-semibold">
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr><td colSpan={8} className="text-center text-muted py-12">No orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
      }

      {selected && <OrderDrawer order={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />}
    </div>
  )
}
