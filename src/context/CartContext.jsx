import { createContext, useContext, useReducer, useEffect } from 'react'

const CartContext = createContext(null)

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(
        i => i.id === action.payload.id && i.selectedSize === action.payload.selectedSize && i.selectedColor === action.payload.selectedColor
      )
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.id === existing.id && i.selectedSize === existing.selectedSize && i.selectedColor === existing.selectedColor
              ? { ...i, quantity: i.quantity + (action.payload.quantity || 1) }
              : i
          ),
        }
      }
      return { ...state, items: [...state.items, { ...action.payload, quantity: action.payload.quantity || 1 }] }
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((_, idx) => idx !== action.payload) }
    case 'UPDATE_QTY':
      return {
        ...state,
        items: state.items.map((item, idx) =>
          idx === action.payload.index ? { ...item, quantity: Math.max(1, action.payload.quantity) } : item
        ),
      }
    case 'CLEAR_CART':
      return { ...state, items: [] }
    default:
      return state
  }
}

const loadCart = () => {
  try {
    const saved = localStorage.getItem('nexora_cart')
    return saved ? JSON.parse(saved) : { items: [] }
  } catch {
    return { items: [] }
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, loadCart())

  useEffect(() => {
    localStorage.setItem('nexora_cart', JSON.stringify(state))
  }, [state])

  const addToCart = (product, selectedSize, selectedColor, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { ...product, selectedSize, selectedColor, quantity } })
  }

  const removeFromCart = (index) => dispatch({ type: 'REMOVE_ITEM', payload: index })

  const updateQuantity = (index, quantity) => dispatch({ type: 'UPDATE_QTY', payload: { index, quantity } })

  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0)

  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const savings = state.items.reduce(
    (sum, item) => sum + (item.originalPrice - item.price) * item.quantity,
    0
  )

  return (
    <CartContext.Provider value={{ items: state.items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, subtotal, savings }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
