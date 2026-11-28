import { checkoutPreview } from '@/features/checkout/checkout.pricing'
import { money } from '@/lib/utils'

export function CartPreview({ subtotalCents }: { subtotalCents: number }) {
  const preview = checkoutPreview(subtotalCents, 'Delivery')
  if (!Number.isSafeInteger(subtotalCents) || !Number.isSafeInteger(preview.totalCents)) {
    return <p role="alert" className="qb-form-error">Məbləğ hesablanmadı. Səbətdəki məhsul sayını yoxlayın.</p>
  }

  return <div className="qb-cart-preview">
    <p className="muted">Çatdırılma ilə təxmini qiymət</p>
    <dl className="qb-breakdown">
      <div><dt>Ara cəm</dt><dd>{money(subtotalCents / 100)}</dd></div>
      <div><dt>Endirim{preview.discountRate ? ` (${preview.discountRate}%)` : ''}</dt>
        <dd>{preview.discountCents ? '−' : ''}{money(preview.discountCents / 100)}</dd></div>
      <div><dt>Çatdırılma</dt><dd>{preview.deliveryCents ? money(preview.deliveryCents / 100) : 'Pulsuz'}</dd></div>
    </dl>
    <div className="qb-total"><span>Təxmini yekun</span><strong>{money(preview.totalCents / 100)}</strong></div>
  </div>
}
