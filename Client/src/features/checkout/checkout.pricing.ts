import type { OrderType } from '@/features/orders/order.types'

export function checkoutPreview(subtotalCents: number, type: OrderType) {
  const discountRate = subtotalCents >= 5000 ? 15 : subtotalCents >= 3000 ? 10 : 0
  const wholeUnits = Math.floor(subtotalCents / 100)
  const remainingCents = subtotalCents % 100
  const discountCents = wholeUnits * discountRate + Math.round(remainingCents * discountRate / 100)
  const deliveryCents = type === 'Delivery' && subtotalCents < 5000 ? 250 : 0

  return {
    discountRate,
    discountCents,
    deliveryCents,
    totalCents: subtotalCents - discountCents + deliveryCents,
  }
}
