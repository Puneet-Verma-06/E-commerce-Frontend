import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [selected, setSelected] = useState(null)
  const [customerOrders, setCustomerOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  const STATUS_COLORS = {
    Pending: 'text-yellow-400',
    Confirmed: 'text-blue-400',
    Processing: 'text-purple-400',
    Shipped: 'text-cyan-400',
    Delivered: 'text-green-400',
    Cancelled: 'text-red-400',
  }

  const fetchCustomers = () => {
    setLoading(true)
    api.get(`/admin/users?page=${page}&limit=15`)
      .then(res => { setCustomers(res.data.users || []); setTotal(res.data.total || 0); setPages(res.data.pages || 1) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchCustomers() }, [page])

  const handleSelect = async (customer) => {
    setSelected(customer)
    setOrdersLoading(true)
    try {
      const res = await api.get(`/admin/users/${customer._id}/orders`)
      setCustomerOrders(res.data.orders || [])
    } catch { setCustomerOrders([]) }
    finally { setOrdersLoading(false) }
  }

  const filtered = customers.filter(c =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white font-display text-2xl font-bold">Customers</h1>
        <p className="text-muted text-sm mt-1">{total} registered customers</p>
      </div>

      <div className="relative max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/></svg>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, phone..." className="input-field pl-10 text-sm" />
      </div>

      {loading
        ? <div className="flex justify-center py-16"><svg className="w-8 h-8 animate-spin text-gold" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
        : <div className="bg-[#111] border border-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Customer', 'Contact', 'Orders', 'Total Spent', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-muted text-xs font-semibold tracking-wider uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(cust => (
                  <tr key={cust._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gold/10 border border-gold/20 rounded-full flex items-center justify-center text-gold font-bold text-sm flex-shrink-0">
                          {cust.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-medium">{cust.name}</p>
                          <p className="text-muted text-xs font-mono">{cust._id.slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-muted text-xs">{cust.email}</p>
                      <p className="text-muted text-xs">{cust.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-white font-semibold">{cust.orderCount}</td>
                    <td className="px-4 py-3 text-gold font-bold">₹{cust.totalSpent?.toLocaleString()}</td>
                    <td className="px-4 py-3 text-muted text-xs whitespace-nowrap">{new Date(cust.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 border ${cust.isActive ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                        {cust.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleSelect(cust)} className="text-gold text-xs hover:text-gold-light transition-colors font-semibold">
                        View Orders →
                      </button>
                    </td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={7} className="text-center text-muted py-12">No customers found</td></tr>}
              </tbody>
            </table>
          </div>
      }

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="border border-border px-3 py-1.5 text-sm text-muted hover:text-white hover:border-gold transition-all disabled:opacity-40">← Prev</button>
          <span className="text-muted text-sm">Page {page} of {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="border border-border px-3 py-1.5 text-sm text-muted hover:text-white hover:border-gold transition-all disabled:opacity-40">Next →</button>
        </div>
      )}

      {/* Customer Orders Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelected(null)} />
          <div className="relative w-full max-w-lg bg-[#0d0d0d] border-l border-border h-full overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-border flex-shrink-0">
              <div>
                <h2 className="text-white font-bold text-lg">{selected.name}</h2>
                <p className="text-muted text-xs">{selected.email} • {selected.phone}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#111] border border-border p-4 text-center">
                  <div className="text-white font-bold text-xl">{selected.orderCount}</div>
                  <div className="text-muted text-xs mt-0.5">Total Orders</div>
                </div>
                <div className="bg-[#111] border border-border p-4 text-center">
                  <div className="text-gold font-bold text-xl">₹{selected.totalSpent?.toLocaleString()}</div>
                  <div className="text-muted text-xs mt-0.5">Total Spent</div>
                </div>
              </div>

              {/* Orders */}
              <h3 className="text-white font-semibold text-sm">Order History</h3>
              {ordersLoading
                ? <div className="text-center py-8"><svg className="w-6 h-6 animate-spin text-gold mx-auto" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
                : customerOrders.length === 0
                  ? <p className="text-muted text-sm text-center py-8">No orders yet</p>
                  : <div className="space-y-3">
                      {customerOrders.map(order => (
                        <div key={order._id} className="bg-[#111] border border-border p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</span>
                            <span className={`text-xs font-bold ${STATUS_COLORS[order.orderStatus]}`}>{order.orderStatus}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted text-xs">{new Date(order.createdAt).toLocaleDateString('en-IN')} • {order.items?.length} items</span>
                            <span className="text-gold font-bold">₹{order.total?.toLocaleString()}</span>
                          </div>
                          {/* Dispatch address */}
                          {order.shippingAddress && (
                            <div className="mt-2 text-xs text-muted border-t border-border/50 pt-2">
                              📦 {order.shippingAddress.address}, {order.shippingAddress.city} — {order.shippingAddress.pincode}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
              }
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
