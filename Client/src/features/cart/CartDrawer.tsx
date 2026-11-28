import { Link } from 'react-router-dom'
import { Modal, State } from '@/components/ui/primitives'
import { CartPreview } from '@/features/cart/CartPreview'
import { useCart } from '@/stores/cart.store'
import { CartLines } from './CartLines'
import { cartSubtotal } from './cart.types'
import '@/features/menu/customer.css'

interface CartDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const lines = useCart((state) => state.lines)
  const close = () => onOpenChange(false)

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Səbət" className="qb-cart-drawer">
      {lines.length === 0 ? (
        <State title="Səbətiniz boşdur" action={<Link className="qb-action" to="/menu" onClick={close}>Menyuya bax</Link>} />
      ) : (
        <div className="qb-drawer-content">
          <CartLines lines={lines} onProductClick={close} />
          <div className="qb-drawer-footer">
            <CartPreview subtotalCents={cartSubtotal(lines)} />
            <Link className="qb-action" to="/cart" onClick={close}>Səbətə bax</Link>
            <Link className="qb-text-link" to="/checkout" onClick={close}>Sifarişə keç</Link>
          </div>
        </div>
      )}
    </Modal>
  )
}
