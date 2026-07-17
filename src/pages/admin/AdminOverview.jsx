import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Link } from 'react-router-dom'

const STATUS_COLORS = {
  Pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  Confirmed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Processing: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  Shipped: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  Delivered: 'text-green-400 bg-green-400/10 border-green-400/20',
  Cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function KPICard({ label, value, sub, icon, color = 'gold' }) {
  const colors = {
    gold: 'text-gold bg-gold/10 border-gold/20',
    green: 'text-green-400 bg-green-400/10 border-green-400/20',
    blue: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  }
  return (
    <div className="bg-[#111] border border-border p-5 group hover:border-gold/20 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 border flex items-center justify-center ${colors[color]}`}>{icon}</div>
      </div>
      <div className="text-2xl font-bold font-display text-white mb-1">{value}</div>
      <div className="text-white/60 text-sm">{label}</div>
      {sub && <div className="text-muted text-xs mt-1">{sub}</div>}
    </div>
  )
}

function RevenueChart({ data }) {
  if (!data?.length) return <div className="text-center text-muted py-10 text-sm">No revenue data yet</div>

  const max = Math.max(...data.map(d => d.revenue), 1)

  return (
    <div>
      <div className="flex items-end gap-3 h-40 mb-2">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="text-[10px] text-muted">{d.revenue > 0 ? `₹${(d.revenue/1000).toFixed(0)}k` : ''}</div>
            <div
              className="w-full bg-gold/20 hover:bg-gold/40 transition-colors cursor-pointer relative group rounded-sm"
              style={{ height: `${Math.max(4, (d.revenue / max) * 100)}%` }}
            >
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#1a1a1a] border border-border px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                ₹{d.revenue.toLocaleString()}<br/>{d.orders} orders
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        {data.map((d, i) => (
          <div key={i} className="flex-1 text-center text-[10px] text-muted">
            {MONTH_NAMES[(d._id?.month || 1) - 1]}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminOverview() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/analytics')
      .then(res => setData(res.data.data))
      .catch(err => setError(err.response?.data?.message || 'Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <svg className="w-10 h-10 animate-spin text-gold" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
    </div>
  )

  if (error) return <div className="text-red-400 text-sm p-4 border border-red-900/40 bg-red-900/10">{error}</div>

  const { summary, recentOrders, topProducts, revenueByMonth, ordersByStatus } = data

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-white font-display text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted text-sm mt-1">Real-time business analytics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Revenue"
          value={`₹${(summary.totalRevenue / 1000).toFixed(1)}k`}
          sub={`From ${summary.totalOrders} orders`}
          color="gold"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
        />
        <KPICard
          label="Total Orders"
          value={summary.totalOrders}
          sub={`${summary.pendingOrders} pending`}
          color="blue"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>}
        />
        <KPICard
          label="Customers"
          value={summary.totalCustomers}
          sub="Registered users"
          color="green"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>}
        />
        <KPICard
          label="Products"
          value={summary.totalProducts}
          sub="In catalog"
          color="purple"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-[#111] border border-border p-6">
          <h2 className="text-white font-semibold mb-6 flex items-center justify-between">
            Revenue Trend
            <span className="text-muted text-xs font-normal">Last 6 months</span>
          </h2>
          <RevenueChart data={revenueByMonth} />
        </div>

        {/* Orders by Status */}
        <div className="bg-[#111] border border-border p-6">
          <h2 className="text-white font-semibold mb-6">Orders by Status</h2>
          <div className="space-y-3">
            {Object.entries(ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center gap-3">
                <span className={`text-xs font-bold px-2 py-0.5 border min-w-[80px] text-center ${STATUS_COLORS[status]}`}>{status}</span>
                <div className="flex-1 bg-border rounded-full h-1.5">
                  <div className="h-full bg-gold rounded-full" style={{ width: `${Math.min(100, (count / summary.totalOrders) * 100)}%` }} />
                </div>
                <span className="text-white text-xs font-bold w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-[#111] border border-border p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-semibold">Recent Orders</h2>
            <Link to="/admin/orders" className="text-gold text-xs hover:text-gold-light transition-colors">View All →</Link>
          </div>
          <div className="space-y-3">
            {recentOrders?.slice(0, 5).map(order => (
              <div key={order._id} className="flex items-center gap-3 p-3 hover:bg-white/3 transition-colors rounded-sm">
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-muted text-xs">{order.customer?.name} • {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 border flex-shrink-0 ${STATUS_COLORS[order.orderStatus]}`}>{order.orderStatus}</span>
                <span className="text-gold font-bold text-sm flex-shrink-0">₹{order.total?.toLocaleString()}</span>
              </div>
            ))}
            {!recentOrders?.length && <p className="text-muted text-sm text-center py-4">No orders yet</p>}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-[#111] border border-border p-6">
          <h2 className="text-white font-semibold mb-5">Top Selling Products</h2>
          <div className="space-y-3">
            {topProducts?.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3 p-3 hover:bg-white/3 transition-colors rounded-sm">
                <span className="text-muted text-xs font-bold w-5 text-center">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{p.name || 'Unnamed Product'}</p>
                  <p className="text-muted text-xs">{p.totalSold} units sold</p>
                </div>
                <span className="text-gold font-bold text-sm">₹{p.revenue?.toLocaleString()}</span>
              </div>
            ))}
            {!topProducts?.length && <p className="text-muted text-sm text-center py-4">No sales data yet</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
