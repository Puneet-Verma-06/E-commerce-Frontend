import { useState, useEffect } from 'react'

const MESSAGES = [
  { id: 1, text: '🔥 SUMMER SALE — UP TO 50% OFF | USE CODE: NEXORA50' },
  { id: 2, text: '🚚 FREE SHIPPING ON ORDERS ABOVE ₹999 | EASY 30-DAY RETURNS' },
  { id: 3, text: '✨ NEW ARRIVALS EVERY FRIDAY — BE THE FIRST TO SHOP' },
  { id: 4, text: '🌍 SUSTAINABLE FASHION — CRAFTED WITH CONSCIENCE' },
]

export default function AnnouncementBar() {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimating(true)
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % MESSAGES.length)
        setAnimating(false)
      }, 300)
    }, 4500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-gold text-black text-[11px] font-semibold tracking-[0.25em] uppercase py-2.5 text-center overflow-hidden">
      <div
        className="transition-all duration-300"
        style={{ opacity: animating ? 0 : 1, transform: animating ? 'translateY(-8px)' : 'translateY(0)' }}
      >
        {MESSAGES[current].text}
      </div>
    </div>
  )
}
