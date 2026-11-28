import { ArrowUpRight, LogOut, Sandwich, ShoppingBag, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { navLabels } from '@/constants/messages'
import { CartDrawer } from '@/features/cart/CartDrawer'
import { useAuth } from '@/stores/auth.store'
import { useCart } from '@/stores/cart.store'

export function Brand() {
  return <Link className="brand" to="/" aria-label="QuickBite ana səhifə">
    <span className="brand-mark"><Sandwich aria-hidden size={22} strokeWidth={2.5} /></span>
    <span>Quick<span className="brand-accent">Bite</span></span>
  </Link>
}

export function StoreLayout() {
  const session = useAuth((state) => state.session)
  const logout = useAuth((state) => state.logout)
  const cartCount = useCart((state) => state.lines.reduce((sum, line) => sum + line.quantity, 0))
  const [cartOpen, setCartOpen] = useState(false)
  return <>
    <a className="skip-link" href="#main-content">Əsas məzmuna keç</a>
    <header className="store-header">
      <div className="shell store-nav">
        <Brand />
        <nav aria-label="Əsas naviqasiya" className="store-links">
          <NavLink end to="/">{navLabels.home}</NavLink>
          <NavLink to="/menu">{navLabels.menu}</NavLink>
          {session?.role === 'Customer' && <NavLink to="/orders">{navLabels.orders}</NavLink>}
          {session?.role === 'Admin' && <NavLink to="/admin">{navLabels.admin}</NavLink>}
        </nav>
        <div className="store-actions">
          {session
            ? <button className="icon-btn store-account" type="button" aria-label={navLabels.logout} onClick={logout}><LogOut size={20} /></button>
            : <Link to="/login" className="store-account" aria-label={navLabels.login}><UserRound size={18} aria-hidden /><span>{navLabels.login}</span></Link>}
          <button className="btn btn-primary store-cart" type="button" onClick={() => setCartOpen(true)} aria-label={`${navLabels.cart} (${cartCount})`}>
            <ShoppingBag size={19} aria-hidden /><span>{navLabels.cart}</span><b>{cartCount}</b>
          </button>
        </div>
      </div>
    </header>
    <main id="main-content" className="store-main" tabIndex={-1}><Outlet /></main>
    <footer className="store-footer">
      <div className="shell store-footer-inner">
        <Brand />
        <p>Öz dadını seç. Sifarişini izlə.</p>
        <Link to="/menu">Menyu <ArrowUpRight size={16} aria-hidden /></Link>
        <small>© {new Date().getFullYear()} QuickBite</small>
      </div>
    </footer>
    <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
  </>
}
