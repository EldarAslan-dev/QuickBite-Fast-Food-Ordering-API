import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Field, State } from '@/components/ui/primitives'
import { cartSubtotal } from '@/features/cart/cart.types'
import { beginCheckout, finishCheckout, isUncertainCheckout, releaseCheckoutAfterVerification, useCheckoutAttempt } from '@/features/checkout/checkout-attempt'
import { checkoutError } from '@/features/checkout/checkout.errors'
import { checkoutPreview } from '@/features/checkout/checkout.pricing'
import { useCreateOrder } from '@/features/orders/orders.api'
import { orderTypeLabels, orderTypes } from '@/features/orders/order.types'
import type { OrderType } from '@/features/orders/order.types'
import { money } from '@/lib/utils'
import { useAuth } from '@/stores/auth.store'
import { useCart } from '@/stores/cart.store'
import '@/features/menu/customer.css'

const orderTypeNotes: Record<OrderType, string> = {
  DineIn: 'Yeməyinizi restoranda yeyin.',
  Takeaway: 'Sifarişinizi restorandan götürün.',
  Delivery: 'Sifarişinizi ünvanınıza gətirək.',
}

export function CheckoutPage() {
  const { lines, removePurchased } = useCart()
  const navigate = useNavigate()
  const token = useAuth((state) => state.session?.accessToken)
  const attempt = useCheckoutAttempt(token)
  const { mutateAsync: createOrder } = useCreateOrder()
  const isSubmitting = attempt === 'pending'
  const uncertain = attempt === 'uncertain'
  const [type, setType] = useState<OrderType>('Takeaway')
  const [address, setAddress] = useState('')
  const [addressError, setAddressError] = useState<string>()
  const [submissionError, setSubmissionError] = useState<ReturnType<typeof checkoutError>>()
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const subtotal = cartSubtotal(lines)
  const preview = checkoutPreview(subtotal, type)
  const validPreview = Number.isSafeInteger(subtotal) && Number.isSafeInteger(preview.totalCents)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || attempt || lines.length === 0 || !validPreview || submissionError?.unavailable) return
    const deliveryAddress = address.trim()
    setAddressError(undefined)
    setSubmissionError(undefined)

    if (type === 'Delivery' && (!deliveryAddress || deliveryAddress.length > 500)) {
      setAddressError('Çatdırılma ünvanını daxil edin. Maksimum 500 simvol.')
      return
    }

    if (!beginCheckout(token)) return
    try {
      const order = await createOrder({
        type,
        deliveryAddress: type === 'Delivery' ? deliveryAddress : undefined,
        items: lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
          addIngredientIds: line.changes.filter((item) => item.action === 'Add').map((item) => item.ingredientId),
          removeIngredientIds: line.changes.filter((item) => item.action === 'Remove').map((item) => item.ingredientId),
        })),
      })
      removePurchased(lines)
      finishCheckout(token)
      if (mounted.current && useAuth.getState().session?.accessToken === token) {
        void navigate('/orders/' + order.id, { replace: true, state: { createdOrderId: order.id } })
      }
    } catch (error) {
      const isUncertain = isUncertainCheckout(error)
      finishCheckout(token, isUncertain)
      if (!isUncertain && mounted.current) setSubmissionError(checkoutError(error))
    }
  }

  return (
    <section className="shell qb-page">
      <Link to="/cart" className="qb-back"><span aria-hidden="true">←</span> Səbətə qayıt</Link>
      <header className="qb-page-heading"><h1>Sifarişi rəsmiləşdir</h1></header>
      {lines.length === 0 ? (
        <State title="Səbətiniz boşdur" action={<Link className="qb-action" to="/menu">Menyuya bax</Link>} />
      ) : (
        <form className="qb-two-columns" onSubmit={submit}>
          <div className="qb-paper qb-checkout">
            <fieldset disabled={isSubmitting}>
              <legend>Sifariş növü</legend>
              <div className="qb-order-types">
                {orderTypes.map((option) => (
                  <label key={option} className="qb-type">
                    <input type="radio" name="orderType" value={option} checked={option === type}
                      onChange={() => { setType(option); setAddressError(undefined) }} />
                    <span><strong>{orderTypeLabels[option]}</strong><small>{orderTypeNotes[option]}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
            {type === 'Delivery' && (
              <Field label="Çatdırılma ünvanı" error={addressError}>
                <textarea className="input" required rows={3} maxLength={500}
                  disabled={isSubmitting} aria-invalid={Boolean(addressError)}
                  value={address} onChange={(event) => { setAddress(event.target.value); setAddressError(undefined) }}
                  placeholder="Küçə, bina, mənzil" />
              </Field>
            )}
          </div>
          <aside className="qb-paper qb-summary">
            <h2>Sifariş xülasəsi</h2>
            <ul className="qb-checkout-items">
              {lines.map((line) => (
                <li key={line.id}><span>{line.quantity} × {line.productName}</span><span>{money(line.quantity * line.unitPriceCents / 100)}</span></li>
              ))}
            </ul>
            {validPreview ? (
              <>
                <dl className="qb-breakdown">
                  <div><dt>Ara cəm</dt><dd>{money(subtotal / 100)}</dd></div>
                  {preview.discountRate > 0 && (
                    <div><dt>Endirim ({preview.discountRate}%)</dt><dd>−{money(preview.discountCents / 100)}</dd></div>
                  )}
                  {type === 'Delivery' && (
                    <div><dt>Çatdırılma</dt><dd>{preview.deliveryCents ? money(preview.deliveryCents / 100) : 'Pulsuz'}</dd></div>
                  )}
                </dl>
                <div className="qb-total"><span>Təxmini yekun</span><strong>{money(preview.totalCents / 100)}</strong></div>
              </>
            ) : <p role="alert" className="qb-form-error">Məbləğ qəbul edilən həddi aşır. Səbətinizi yoxlayın.</p>}
            {submissionError && (
              <div role="alert" className="qb-form-error">
                {submissionError.unavailable && <strong>Səbəti yeniləmək lazımdır</strong>}
                <p>{submissionError.message}</p>
                {submissionError.unavailable && <Link to="/cart">Səbəti düzəlt</Link>}
              </div>
            )}
            {uncertain && (
              <div className="qb-verify-order">
                <div role="alert" className="qb-form-error">
                  <strong>Sifarişin nəticəsi təsdiqlənmədi</strong>
                  <p>Sifariş qeydə alınmış ola bilər. Yenidən göndərməzdən əvvəl tarixçəni yoxlayın.</p>
                  <Link to="/orders">Sifarişlərimə bax</Link>
                </div>
                <Button type="button" variant="secondary" onClick={() => { if (token) releaseCheckoutAfterVerification(token) }}>
                  Tarixçəni yoxladım, sifariş görünmür
                </Button>
              </div>
            )}
            <Button type="submit" disabled={!token || Boolean(attempt) || !validPreview || submissionError?.unavailable}>
              {isSubmitting ? 'Sifariş göndərilir…' : 'Sifarişi təsdiqlə'}
            </Button>
          </aside>
        </form>
      )}
    </section>
  )
}
