import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { toCents } from '@/features/customization/customization'
import { money } from '@/lib/utils'
import { useCart } from '@/stores/cart.store'
import { ProductImage } from './ProductImage'
import type { Product } from './menu.types'
import './customer.css'

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((state) => state.add)
  const unitPriceCents = toCents(product.basePrice)
  const validPrice = Number.isSafeInteger(unitPriceCents) && unitPriceCents >= 0
  const detail = '/menu/' + product.id

  function quickAdd() {
    if (!validPrice) return
    const added = add({ productId: product.id, productName: product.name, unitPriceCents, changes: [] })
    if (added) toast.success('Səbətə əlavə edildi', { description: product.name })
    else toast.error('Bu seçim səbətdə qəbul edilən həddi aşır.')
  }

  return (
    <article className="qb-product-card">
      <Link className="qb-product-photo" to={detail} tabIndex={-1} aria-hidden="true">
        <ProductImage name={product.name} alt="" loading="lazy" decoding="async" />
      </Link>
      <div className="qb-product-body">
        <h3><Link to={detail}>{product.name}</Link></h3>
        {product.description && <p>{product.description}</p>}
        <div className="qb-product-foot">
          <strong>{money(product.basePrice)}</strong>
          <Link className="qb-product-link" to={detail} aria-label={product.name + ' fərdiləşdir'}>
            Fərdiləşdir <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <button type="button" className="qb-action qb-quick-add" disabled={!validPrice}
          aria-label={'Səbətə əlavə et: ' + product.name} onClick={quickAdd}>
          Səbətə əlavə et
        </button>
      </div>
    </article>
  )
}
