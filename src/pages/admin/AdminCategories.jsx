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

const EMPTY = { name: '', slug: '', description: '', image: '', isActive: true }

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.categories || [])).finally(() => setLoading(false))
  }, [])

  const openAdd = () => { setForm(EMPTY); setEditing(null); setMsg(''); setModal(true) }
  const openEdit = (c) => { setForm({ name: c.name, slug: c.slug, description: c.description || '', image: c.image || '', isActive: c.isActive !== false }); setEditing(c); setMsg(''); setModal(true) }
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  // Auto-generate slug from name
  const handleNameChange = (e) => {
    const name = e.target.value
    setForm(f => ({ ...f, name, slug: editing ? f.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('')
    try {
      if (editing) {
        const res = await api.put(`/categories/${editing._id}`, form)
        setCategories(prev => prev.map(c => c._id === editing._id ? res.data.category : c))
        setMsg('Category updated!')
      } else {
        const res = await api.post('/categories', form)
        setCategories(prev => [res.data.category, ...prev])
        setMsg('Category created!')
      }
      setTimeout(() => { setMsg(''); setModal(null) }, 1500)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return
    setDeleting(cat._id)
    try {
      await api.delete(`/categories/${cat._id}`)
      setCategories(prev => prev.filter(c => c._id !== cat._id))
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    } finally { setDeleting(null) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-display text-2xl font-bold">Categories</h1>
          <p className="text-muted text-sm mt-1">{categories.length} categories</p>
        </div>
        <button id="add-cat-btn" onClick={openAdd} className="btn-gold text-xs">
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
          Add Category
        </button>
      </div>

      {loading
        ? <div className="flex justify-center py-16"><svg className="w-8 h-8 animate-spin text-gold" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
        : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map(cat => (
              <div key={cat._id} className="bg-[#111] border border-border p-5 hover:border-gold/20 transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {cat.image
                      ? <img src={cat.image.startsWith('http') ? cat.image : `http://localhost:5000${cat.image}`} alt={cat.name} className="w-12 h-12 object-cover border border-border" />
                      : <div className="w-12 h-12 bg-gold/10 border border-gold/20 flex items-center justify-center text-gold text-lg">🏷️</div>
                    }
                    <div>
                      <h3 className="text-white font-bold">{cat.name}</h3>
                      <p className="text-muted text-xs font-mono">/{cat.slug}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 border flex-shrink-0 ${cat.isActive !== false ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                    {cat.isActive !== false ? 'Active' : 'Hidden'}
                  </span>
                </div>
                {cat.description && <p className="text-muted text-xs line-clamp-2 mb-4">{cat.description}</p>}
                <div className="flex gap-3">
                  <button onClick={() => openEdit(cat)} className="text-gold text-xs hover:text-gold-light transition-colors font-semibold">Edit</button>
                  <button onClick={() => handleDelete(cat)} disabled={deleting === cat._id} className="text-red-400 text-xs hover:text-red-300 transition-colors font-semibold disabled:opacity-50">
                    {deleting === cat._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
            {!categories.length && (
              <div className="col-span-full text-center py-16 text-muted">
                <div className="text-5xl mb-3">🏷️</div>
                <p>No categories yet. Add your first one!</p>
              </div>
            )}
          </div>
      }

      <Modal open={!!modal} onClose={() => setModal(null)} title={editing ? `Edit: ${editing.name}` : 'Add Category'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Name</label>
            <input type="text" value={form.name} onChange={handleNameChange} placeholder="Men's Clothing" className="input-field text-sm" required />
          </div>
          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Slug (URL)</label>
            <input type="text" value={form.slug} onChange={set('slug')} placeholder="mens-clothing" className="input-field text-sm font-mono" required />
          </div>
          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Description</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Category description..." rows={2} className="input-field text-sm resize-none" />
          </div>
          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Image URL (optional)</label>
            <input type="text" value={form.image} onChange={set('image')} placeholder="https://..." className="input-field text-sm" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-green-400" />
            <span className="text-white/70 text-sm">Active / Visible in shop</span>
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
