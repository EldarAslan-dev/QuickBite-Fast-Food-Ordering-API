import { ArrowDownRight, ArrowRight, CookingPot, Percent, Truck, Utensils } from 'lucide-react'
import * as m from 'motion/react-m'
import { Link } from 'react-router-dom'
import { Button, State } from '@/components/ui/primitives'
import { useCategories, useProducts } from '@/features/menu/menu.api'
import { ProductCard } from '@/features/menu/ProductCard'
import { apiError } from '@/lib/api'
import './home.css'

const perks = [
  { icon: Percent, title: '30 AZN-dən 10% endirim', text: '50 AZN-dən başlayaraq 15%' },
  { icon: Truck, title: '50 AZN-dən pulsuz çatdırılma', text: 'Digər çatdırılma sifarişləri 2,50 AZN' },
  { icon: Utensils, title: 'Sifarişi sən seç', text: 'Salonda, götür-apar və ya çatdırılma' },
]

export function HomePage() {
  const categories = useCategories()
  const products = useProducts()
  const featured = products.data?.slice(0, 3) ?? []
  return <>
    <section className="shell home-hero-wrap" aria-labelledby="hero-title">
      <div className="home-hero">
        <div className="hero-copy">
          <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }}>
            <p className="eyebrow hero-eyebrow"><span /> QuickBite mətbəxi</p>
            <h1 id="hero-title">Sevimli burgerini <em>özün yarat</em></h1>
            <p className="hero-description">Menyudan seç, tərkibini zövqünə uyğun dəyiş və sifarişini birbaşa izlə.</p>
            <Link to="/menu" className="btn btn-primary hero-cta">Menyuya bax <ArrowRight size={20} aria-hidden /></Link>
          </m.div>
        </div>
        <div className="hero-image">
          <img src="/images/hero.webp" srcSet="/images/hero-small.webp 800w, /images/hero.webp 1560w"
            sizes="(max-width: 760px) 100vw, 55vw" alt="Əridilmiş pendirli burger" fetchPriority="high" />
        </div>
      </div>
    </section>
    <div className="shell">
      <ul className="home-perks" aria-label="Sifariş şərtləri">
        {perks.map(({ icon: Icon, title, text }) => <li key={title}>
          <span className="perk-icon"><Icon size={23} strokeWidth={1.8} aria-hidden /></span>
          <div><strong>{title}</strong><p>{text}</p></div>
        </li>)}
      </ul>

      <section className="home-section" aria-labelledby="categories-title">
        <header className="home-section-head">
          <div><p className="eyebrow">Menyu</p><h2 id="categories-title">Nə yemək istəyirsən?</h2></div>
          <Link className="text-link" to="/menu">Bütün menyu <ArrowRight size={17} aria-hidden /></Link>
        </header>
        {categories.isPending && <div className="home-categories" aria-busy="true" aria-label="Kateqoriyalar yüklənir">
          {[0, 1, 2].map((index) => <div className="skeleton home-category" key={index} />)}
        </div>}
        {categories.isError && <State title="Kateqoriyalar yüklənmədi" description={apiError(categories.error)}
          action={<Button variant="secondary" onClick={() => void categories.refetch()}>Yenidən cəhd et</Button>} />}
        {categories.data?.length === 0 && <State title="Hazırda aktiv kateqoriya yoxdur" />}
        {!!categories.data?.length && <div className="home-categories">
          {categories.data.map((category) => <Link className="home-category" key={category.id}
            to={`/menu?categoryId=${encodeURIComponent(category.id)}`}>
            <CookingPot aria-hidden size={25} /><span>{category.name}</span><ArrowDownRight aria-hidden size={19} />
          </Link>)}
        </div>}
      </section>

      <section className="home-section" aria-labelledby="featured-title">
        <header className="home-section-head">
          <div><p className="eyebrow">Mətbəxdən</p><h2 id="featured-title">Menyudan seçdiklərimiz</h2></div>
        </header>
        {products.isPending && <div className="home-products" aria-busy="true" aria-label="Məhsullar yüklənir">
          {[0, 1, 2].map((index) => <div className="skeleton home-product-placeholder" key={index} />)}
        </div>}
        {products.isError && <State title="Menyu yüklənmədi" description={apiError(products.error)}
          action={<Button variant="secondary" onClick={() => void products.refetch()}>Yenidən cəhd et</Button>} />}
        {products.data?.length === 0 && <State title="Menyu hazırda boşdur" description="Aktiv məhsullar burada görünəcək." />}
        {featured.length > 0 && <div className="home-products">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
      </section>

      <section className="home-about" aria-labelledby="about-title">
        <img src="/images/food.webp" loading="lazy" alt="Burger və kartof fri" />
        <div>
          <p className="eyebrow">QuickBite haqqında</p>
          <h2 id="about-title">Seçim səndən, hazırlamaq bizdən.</h2>
          <p>QuickBite-da burgerin tərkibini öz zövqünə qurursan. Sifarişini salonda yeyə, özün götürə və ya çatdırılma seçə bilərsən.</p>
          <Link className="text-link" to="/menu">Menyunu kəşf et <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </section>
    </div>
  </>
}
