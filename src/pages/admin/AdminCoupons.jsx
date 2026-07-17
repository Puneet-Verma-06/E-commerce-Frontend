import { useState, useEffect } from 'react'
import api from '../../services/api'

function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-[#0d0d0d] border border-border w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-white font-bold text-lg font-display">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

const EMPTY = { code: '', discountType: 'percent', discountValue: '', minOrderValue: '', maxUses: '', expiresAt: '', isActive: true }

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    api.get('/coupons').then(r => setCoupons(r.data.coupons || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const openAdd = () => { setForm(EMPTY); setEditing(null); setMsg(''); setModal(true) }
  const openEdit = (c) => {
    setForm({
      code: c.code, discountType: c.discountType, discountValue: c.discountValue,
      minOrderValue: c.minOrderValue || '', maxUses: c.maxUses || '',
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().split('T')[0] : '',
      isActive: c.isActive !== false,
    })
    setEditing(c); setMsg(''); setModal(true)
  }
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('')
    try {
      const payload = { ...form, code: form.code.toUpperCase() }
      if (editing) {
        const res = await api.put(`/coupons/${editing._id}`, payload)
        setCoupons(prev => prev.map(c => c._id === editing._id ? res.data.coupon : c))
        setMsg('Coupon updated!')
      } else {
        const res = await api.post('/coupons', payload)
        setCoupons(prev => [res.data.coupon, ...prev])
        setMsg('Coupon created!')
      }
      setTimeout(() => { setMsg(''); setModal(null) }, 1500)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return
    setDeleting(coupon._id)
    try {
      await api.delete(`/coupons/${coupon._id}`)
      setCoupons(prev => prev.filter(c => c._id !== coupon._id))
    } catch (err) {
      alert(err.response?.data?.message || 'Failed')
    } finally { setDeleting(null) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-display text-2xl font-bold">Coupons</h1>
          <p className="text-muted text-sm mt-1">{coupons.length} active coupon codes</p>
        </div>
        <button id="add-coupon-btn" onClick={openAdd} className="btn-gold text-xs">
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
          Add Coupon
        </button>
      </div>

      {loading
        ? <div className="flex justify-center py-16"><svg className="w-8 h-8 animate-spin text-gold" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
        : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {coupons.map(coupon => {
              const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date()
              return (
                <div key={coupon._id} className={`bg-[#111] border p-5 ${coupon.isActive && !isExpired ? 'border-gold/20' : 'border-border opacity-60'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="font-mono font-bold text-lg tracking-wider text-gold">{coupon.code}</span>
                      <div className="flex gap-2 mt-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 border ${coupon.isActive && !isExpired ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                          {isExpired ? 'Expired' : coupon.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-bold text-xl">
                        {coupon.discountType === 'percent' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                      </div>
                      <div className="text-muted text-xs">{coupon.discountType === 'percent' ? 'off' : 'flat off'}</div>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-muted mb-4">
                    {coupon.minOrderValue > 0 && <p>Min order: <span className="text-white">₹{coupon.minOrderValue?.toLocaleString()}</span></p>}
                    {coupon.maxUses && <p>Max uses: <span className="text-white">{coupon.maxUses}</span>{coupon.usedCount !== undefined && <span> ({coupon.usedCount} used)</span>}</p>}
                    {coupon.expiresAt && <p>Expires: <span className={isExpired ? 'text-red-400' : 'text-white'}>{new Date(coupon.expiresAt).toLocaleDateString('en-IN')}</span></p>}
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => openEdit(coupon)} className="text-gold text-xs hover:text-gold-light transition-colors font-semibold">Edit</button>
                    <button onClick={() => handleDelete(coupon)} disabled={deleting === coupon._id} className="text-red-400 text-xs hover:text-red-300 transition-colors font-semibold disabled:opacity-50">
                      {deleting === coupon._id ? '...' : 'Delete'}
                    </button>
                  </div>
                </div>
              )
            })}
            {!coupons.length && (
              <div className="col-span-full text-center py-16 text-muted">
                <div className="text-5xl mb-3">🎟️</div>
                <p>No coupons yet. Create your first one!</p>
              </div>
            )}
          </div>
      }

      <Modal open={!!modal} onClose={() => setModal(null)} title={editing ? `Edit: ${editing.code}` : 'Add Coupon'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Coupon Code</label>
            <input type="text" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="NEXORA20" className="input-field text-sm font-mono tracking-widest" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Discount Type</label>
              <select value={form.discountType} onChange={set('discountType')} className="bg-[#111] border border-border text-white text-sm px-3 py-3 w-full focus:outline-none focus:border-gold transition-colors">
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Value</label>
              <input type="number" value={form.discountValue} onChange={set('discountValue')} placeholder={form.discountType === 'percent' ? '20' : '500'} className="input-field text-sm" required min="1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Min Order (₹)</label>
              <input type="number" value={form.minOrderValue} onChange={set('minOrderValue')} placeholder="999" className="input-field text-sm" min="0" />
            </div>
            <div>
              <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Max Uses</label>
              <input type="number" value={form.maxUses} onChange={set('maxUses')} placeholder="Unlimited" className="input-field text-sm" min="1" />
            </div>
          </div>

          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Expiry Date</label>
            <input type="date" value={form.expiresAt} onChange={set('expiresAt')} className="input-field text-sm" />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-green-400" />
            <span className="text-white/70 text-sm">Active / Usable</span>
          </label>

          {msg && <p className={`text-sm ${msg.includes('success') || msg.includes('created') || msg.includes('updated') ? 'text-green-400' : 'text-red-400'}`}>{msg}</p>}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-gold flex-1 justify-center disabled:opacity-60">
              {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={() => setModal(null)} className="border border-border text-white/60 hover:text-white px-6 py-3 text-sm transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
