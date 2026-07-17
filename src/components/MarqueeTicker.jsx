const WORDS = [
  'Free Shipping', 'Premium Quality', 'Exclusive Designs', 'Bold Style',
  'Limited Drops', 'Street Culture', 'Define Yourself', 'Urban Edge',
  'Sustainable Fashion', 'New Arrivals Weekly', 'Easy Returns',
  'Free Shipping', 'Premium Quality', 'Exclusive Designs', 'Bold Style',
  'Limited Drops', 'Street Culture', 'Define Yourself', 'Urban Edge',
  'Sustainable Fashion', 'New Arrivals Weekly', 'Easy Returns',
]

export default function MarqueeTicker() {
  return (
    <div className="bg-gold py-4 overflow-hidden border-y border-gold-dark">
      <div className="flex animate-marquee whitespace-nowrap">
        {WORDS.map((word, i) => (
          <span key={i} className="inline-flex items-center gap-4 mx-4">
            <span className="text-black text-xs font-bold tracking-[0.2em] uppercase">{word}</span>
            <svg className="w-1.5 h-1.5 text-black/40 flex-shrink-0" fill="currentColor" viewBox="0 0 6 6">
              <circle cx="3" cy="3" r="3" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  )
}
