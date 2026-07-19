import { useState, useEffect, useRef } from 'react'
import api from '../../services/api'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
const MAX_IMAGES = 5

function imgSrc(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${BASE_URL}${path}`
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-[#0d0d0d] border border-border w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-[#0d0d0d] z-10">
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

function Field({ label, id, textarea, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">{label}</label>
      {textarea
        ? <textarea id={id} className="input-field text-sm resize-none w-full" {...props} />
        : <input id={id} className="input-field text-sm" {...props} />
      }
    </div>
  )
}

const EMPTY_FORM = {
  name: '', description: '', shortDescription: '',
  category: '', price: '', discountPrice: '',
  stock: '', sku: '', featured: false, isActive: true,
}

export default function AdminProducts() {
  const [products, setProducts]       = useState([])
  const [categories, setCategories]   = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [modal, setModal]             = useState(null) // null | 'add' | 'edit'
  const [editing, setEditing]         = useState(null)
  const [form, setForm]               = useState(EMPTY_FORM)
  const [thumbnail, setThumbnail]     = useState(null)
  const [thumbPreview, setThumbPreview] = useState('')
  const [images, setImages]           = useState([])        // File[]
  const [imagePreviews, setImagePreviews] = useState([])    // string[]
  const [saving, setSaving]           = useState(false)
  const [msg, setMsg]                 = useState('')
  const [deleting, setDeleting]       = useState(null)
  const imagesInputRef                = useRef(null)

  useEffect(() => {
    Promise.all([
      api.get('/products').then(r => setProducts(r.data.products || [])),
      api.get('/categories').then(r => setCategories(r.data.categories || [])),
    ]).finally(() => setLoading(false))
  }, [])

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setThumbnail(null); setThumbPreview('')
    setImages([]); setImagePreviews([])
    setEditing(null); setMsg(''); setModal('add')
  }

  const openEdit = (p) => {
    setForm({
      name: p.name || '', description: p.description || '',
      shortDescription: p.shortDescription || '',
      category: p.category?._id || p.category || '',
      price: p.price || '', discountPrice: p.discountPrice || '',
      stock: p.stock || '', sku: p.sku || '',
      featured: p.featured || false, isActive: p.isActive !== false,
    })
    setThumbPreview(p.thumbnail ? imgSrc(p.thumbnail) : '')
    setThumbnail(null)
    // Show existing images as previews
    setImages([])
    setImagePreviews((p.images || []).map(imgSrc))
    setEditing(p); setMsg(''); setModal('edit')
  }

  const set = (k) => (e) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleThumb = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setThumbnail(file)
    setThumbPreview(URL.createObjectURL(file))
  }

  const handleImages = (e) => {
    const files = Array.from(e.target.files)
    const remaining = MAX_IMAGES - imagePreviews.length
    if (remaining <= 0) return
    const picked = files.slice(0, remaining)
    setImages(prev => [...prev, ...picked])
    setImagePreviews(prev => [...prev, ...picked.map(f => URL.createObjectURL(f))])
    // reset input so same files can be re-picked
    if (imagesInputRef.current) imagesInputRef.current.value = ''
  }

  const removeImage = (i) => {
    // If editing and this was an existing image (no corresponding File), just remove preview
    const newFiles = [...images]
    const newPreviews = [...imagePreviews]
    // index in `images` array: existing images shown as previews come first when editing
    const existingCount = editing ? (editing.images || []).length - 0 : 0
    // Only remove from files array if it's a new file
    const fileIdx = i - (imagePreviews.length - images.length)
    if (fileIdx >= 0) newFiles.splice(fileIdx, 1)
    newPreviews.splice(i, 1)
    setImages(newFiles)
    setImagePreviews(newPreviews)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (thumbnail) fd.append('thumbnail', thumbnail)
      images.forEach(file => fd.append('images', file))

      const config = { headers: { 'Content-Type': 'multipart/form-data' } }
      let updated
      if (editing) {
        const res = await api.put(`/products/${editing._id}`, fd, config)
        updated = res.data.product
        setProducts(prev => prev.map(p => p._id === updated._id ? updated : p))
        setMsg('✓ Product updated successfully!')
      } else {
        const res = await api.post('/products', fd, config)
        updated = res.data.product
        setProducts(prev => [updated, ...prev])
        setMsg('✓ Product created successfully!')
      }
      setTimeout(() => { setMsg(''); setModal(null) }, 1800)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Something went wrong')
    } finally { setSaving(false) }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    setDeleting(product._id)
    try {
      await api.delete(`/products/${product._id}`)
      setProducts(prev => prev.filter(p => p._id !== product._id))
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    } finally { setDeleting(null) }
  }

  const filtered = products.filter(p =>
    !search ||
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  )



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-display text-2xl font-bold">Products</h1>
          <p className="text-muted text-sm mt-1">{products.length} products in catalog</p>
        </div>
        <button id="add-product-btn" onClick={openAdd} className="btn-gold text-xs">
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/></svg>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-10 text-sm" />
      </div>

      {/* Table */}
      {loading
        ? <div className="flex justify-center py-16"><svg className="w-8 h-8 animate-spin text-gold" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg></div>
        : <div className="bg-[#111] border border-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-muted text-xs font-semibold tracking-wider uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(product => (
                  <tr key={product._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#1a1a1a] flex-shrink-0 overflow-hidden">
                          {product.thumbnail
                            ? <img src={imgSrc(product.thumbnail)} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-muted text-xs">📦</div>
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate max-w-[200px]">{product.name}</p>
                          <p className="text-muted text-xs">{product.sku || 'No SKU'}</p>
                          {product.images?.length > 0 && (
                            <p className="text-gold/60 text-[10px]">{product.images.length} gallery image{product.images.length > 1 ? 's' : ''}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted text-xs capitalize">{product.category?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <p className="text-white font-semibold">₹{product.price?.toLocaleString()}</p>
                      {product.discountPrice > 0 && <p className="text-gold text-xs">₹{product.discountPrice?.toLocaleString()} sale</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold ${product.stock > 10 ? 'text-green-400' : product.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {product.stock} units
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 border inline-block ${product.isActive ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.featured && <span className="text-[10px] font-bold text-gold">⭐ Featured</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <button onClick={() => openEdit(product)} className="text-gold text-xs hover:text-gold-light transition-colors font-semibold">Edit</button>
                        <button onClick={() => handleDelete(product)} disabled={deleting === product._id} className="text-red-400 text-xs hover:text-red-300 transition-colors font-semibold disabled:opacity-50">
                          {deleting === product._id ? '...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={6} className="text-center text-muted py-12">No products found</td></tr>}
              </tbody>
            </table>
          </div>
      }

      {/* Add / Edit Modal */}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'edit' ? `Edit: ${editing?.name}` : 'Add New Product'}>
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Thumbnail */}
          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">
              Thumbnail Image <span className="text-muted normal-case">(main product image)</span>
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-[#111] border border-border flex-shrink-0 overflow-hidden">
                {thumbPreview
                  ? <img src={thumbPreview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-muted text-2xl">📷</div>
                }
              </div>
              <label className="cursor-pointer border border-border px-4 py-2 text-xs font-semibold text-white/70 hover:border-gold hover:text-white transition-all">
                {thumbPreview ? 'Change Thumbnail' : 'Choose Thumbnail'}
                <input type="file" accept="image/*" onChange={handleThumb} className="hidden" />
              </label>
            </div>
          </div>

          {/* Gallery Images */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-white/70 text-xs font-semibold tracking-wider uppercase">
                Gallery Images <span className="text-muted normal-case">(up to {MAX_IMAGES})</span>
              </label>
              <span className={`text-xs font-bold ${imagePreviews.length >= MAX_IMAGES ? 'text-red-400' : 'text-gold'}`}>
                {imagePreviews.length} / {MAX_IMAGES}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 mb-3">
              {Array.from({ length: MAX_IMAGES }).map((_, i) => (
                <div key={i} className="aspect-square relative group">
                  {imagePreviews[i] ? (
                    <>
                      <img src={imagePreviews[i]} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover border border-border" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                      >×</button>
                    </>
                  ) : (
                    <div className="w-full h-full bg-[#111] border border-dashed border-border flex items-center justify-center text-muted text-xs">
                      {i + 1}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {imagePreviews.length < MAX_IMAGES && (
              <label className="cursor-pointer border border-border px-4 py-2 text-xs font-semibold text-white/70 hover:border-gold hover:text-white transition-all inline-flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
                Add Images ({MAX_IMAGES - imagePreviews.length} remaining)
                <input ref={imagesInputRef} type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
            )}
          </div>

          {/* Core Fields */}
          <Field label="Product Name *" id="p-name" type="text" value={form.name} onChange={set('name')} placeholder="Premium Hoodie" required />

          <div>
            <label className="text-white/70 text-xs font-semibold tracking-wider uppercase block mb-2">Category *</label>
            <select value={form.category} onChange={set('category')} className="bg-[#111] border border-border text-white text-sm px-3 py-3 w-full focus:outline-none focus:border-gold transition-colors" required>
              <option value="">Select a category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <Field label="Description *" id="p-desc" textarea rows={4} value={form.description} onChange={set('description')} placeholder="Full product description..." required />

          <Field label="Short Description" id="p-short" type="text" value={form.shortDescription} onChange={set('shortDescription')} placeholder="One-line summary shown in listings" />

          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹) *" id="p-price" type="number" value={form.price} onChange={set('price')} placeholder="2999" required min="0" />
            <Field label="Sale Price (₹)" id="p-sale" type="number" value={form.discountPrice} onChange={set('discountPrice')} placeholder="1999 (optional)" min="0" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Stock (units)" id="p-stock" type="number" value={form.stock} onChange={set('stock')} placeholder="100" min="0" />
            <Field label="SKU" id="p-sku" type="text" value={form.sku} onChange={set('sku')} placeholder="NXR-001" />
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={set('featured')} className="w-4 h-4 accent-yellow-400" />
              <span className="text-white/70 text-sm">⭐ Featured Product</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-green-400" />
              <span className="text-white/70 text-sm">✓ Active / Visible</span>
            </label>
          </div>

          {msg && (
            <p className={`text-sm px-4 py-2 border ${msg.startsWith('✓') ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
              {msg}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-gold flex-1 justify-center disabled:opacity-60">
              {saving
                ? <><svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Saving...</>
                : modal === 'edit' ? 'Update Product' : 'Create Product'
              }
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
