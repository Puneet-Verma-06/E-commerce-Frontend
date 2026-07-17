import { createContext, useContext, useState, useEffect } from 'react'

const WishlistContext = createContext(null)

const load = () => {
  try {
    return JSON.parse(localStorage.getItem('nexora_wishlist') || '[]')
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(load)

  useEffect(() => {
    localStorage.setItem('nexora_wishlist', JSON.stringify(items))
  }, [items])

  const toggle = (product) => {
    setItems(prev =>
      prev.find(p => p.id === product.id)
        ? prev.filter(p => p.id !== product.id)
        : [...prev, product]
    )
  }

  const isWishlisted = (id) => items.some(p => p.id === id)

  const remove = (id) => setItems(prev => prev.filter(p => p.id !== id))

  return (
    <WishlistContext.Provider value={{ items, toggle, isWishlisted, remove, count: items.length }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider')
  return ctx
}
