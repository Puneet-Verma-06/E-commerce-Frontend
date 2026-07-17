import Hero from '../components/Hero'
import MarqueeTicker from '../components/MarqueeTicker'
import HotDeals from '../components/HotDeals'
import Categories from '../components/Categories'
import NewArrivals from '../components/NewArrivals'
import FeaturedBanner from '../components/FeaturedBanner'
import BrandStory from '../components/BrandStory'
import Testimonials from '../components/Testimonials'
import Newsletter from '../components/Newsletter'

export default function Home() {
  return (
    <main>
      <Hero />
      <MarqueeTicker />
      <HotDeals />
      <Categories />
      <NewArrivals />
      <FeaturedBanner />
      <BrandStory />
      <Testimonials />
      <Newsletter />
    </main>
  )
}
