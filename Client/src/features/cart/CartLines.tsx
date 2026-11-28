import { Link } from 'react-router-dom'
import { ProductImage } from '@/features/menu/ProductImage'
import { money } from '@/lib/utils'
import { useCart } from '@/stores/cart.store'
import { maxQuantity } from './cart.types'
import type { CartLine } from './cart.types'

export function CartLines({ lines, onProductClick }: { lines: CartLine[]; onProductClick?: () => void }) {
  const setQuantity = useCart((state) => state.setQuantity)
  const remove = useCart((state) => state.remove)

  return (
    <ul className="qb-cart-list">
      {lines.map((line) => (
        <li className="qb-cart-line" key={line.id}>
          <ProductImage name={line.productName} alt="" loading="lazy" />
          <div className="qb-cart-line-info">
            <Link to={'/menu/' + line.productId} onClick={onProductClick}>{line.productName}</Link>
            {line.changes.length > 0 && (
              <ul className="qb-line-changes">
                {line.changes.map((change) => (
                  <li key={change.ingredientId}>{change.action === 'Add' ? '+' : '−'} {change.name}</li>
                ))}
              </ul>
            )}
            <div className="qb-quantity">
              <button type="button" disabled={line.quantity <= 1} onClick={() => setQuantity(line.id, line.quantity - 1)} aria-label={line.productName + ' sayını azalt'}>−</button>
              <span aria-live="polite">{line.quantity}</span>
              <button type="button" disabled={line.quantity >= maxQuantity} onClick={() => setQuantity(line.id, line.quantity + 1)} aria-label={line.productName + ' sayını artır'}>+</button>
            </div>
          </div>
          <div className="qb-cart-line-price">
            <strong>{money(line.quantity * line.unitPriceCents / 100)}</strong>
            <button type="button" onClick={() => remove(line.id)} aria-label={line.productName + ' səbətdən sil'}>Sil</button>
          </div>
        </li>
      ))}
    </ul>
  )
}
