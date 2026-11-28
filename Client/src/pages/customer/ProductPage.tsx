import { isAxiosError } from 'axios'
import { Link, useParams } from 'react-router-dom'
import { Button, Spinner, State } from '@/components/ui/primitives'
import { ProductCustomizer } from '@/features/customization/ProductCustomizer'
import { useProduct } from '@/features/menu/menu.api'
import { apiError } from '@/lib/api'
import '@/features/menu/customer.css'

export function ProductPage() {
  const { productId, id } = useParams()
  const product = useProduct(productId ?? id ?? '')

  const isUnavailable = isAxiosError(product.error) && product.error.response?.status === 404

  return (
    <section className="shell qb-page">
      <Link to="/menu" className="qb-back"><span aria-hidden="true">←</span> Menyuya qayıt</Link>
      {product.isPending ? (
        <div role="status" className="qb-loading"><Spinner /><span>Məhsul yüklənir…</span></div>
      ) : isUnavailable ? (
        <State title="Məhsul mövcud deyil" action={<Link className="qb-action" to="/menu">Menyuya bax</Link>} />
      ) : product.isError ? (
        <State title="Məhsul yüklənmədi" description={apiError(product.error)} action={<Button onClick={() => void product.refetch()}>Yenidən yoxla</Button>} />
      ) : product.data?.isActive ? (
        <ProductCustomizer key={product.data.id} product={product.data} />
      ) : (
        <State title="Məhsul mövcud deyil" action={<Link className="qb-action" to="/menu">Menyuya bax</Link>} />
      )}
    </section>
  )
}
