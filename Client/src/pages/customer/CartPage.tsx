import { Link } from 'react-router-dom'
import { State } from '@/components/ui/primitives'
import { CartLines } from '@/features/cart/CartLines'
import { cartSubtotal } from '@/features/cart/cart.types'
import { CartPreview } from '@/features/cart/CartPreview'
import { useCart } from '@/stores/cart.store'
import '@/features/menu/customer.css'

export function CartPage() {
  const lines = useCart((state) => state.lines)

  return (
    <section className="shell qb-page">
      <Link to="/menu" className="qb-back"><span aria-hidden="true">←</span> Menyuya qayıt</Link>
      <header className="qb-page-heading"><h1>Səbət</h1></header>
      {lines.length === 0 ? (
        <State title="Səbətiniz boşdur" action={<Link className="qb-action" to="/menu">Menyuya bax</Link>} />
      ) : (
        <div className="qb-two-columns">
          <div className="qb-paper"><CartLines lines={lines} /></div>
          <aside className="qb-paper qb-summary">
            <h2>Sifariş xülasəsi</h2>
            <CartPreview subtotalCents={cartSubtotal(lines)} />

            <Link className="qb-action" to="/checkout">Sifarişə keç <span aria-hidden="true">→</span></Link>
          </aside>
        </div>
      )}
    </section>
  )
}
