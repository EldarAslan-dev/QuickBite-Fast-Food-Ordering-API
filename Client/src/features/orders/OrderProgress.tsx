import { activeStatuses, orderStatusLabels } from './order.types'
import type { OrderStatus } from './order.types'

const stages = [...activeStatuses, 'Completed'] as const

export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'Cancelled') {
    return <p className="qb-cancelled">Bu sifariş ləğv edilib.</p>
  }

  const position = stages.indexOf(status)
  return (
    <ol className="qb-order-progress" aria-label="Sifarişin gedişi">
      {stages.map((stage, index) => (
        <li key={stage} data-reached={index <= position} aria-current={index === position ? 'step' : undefined}>
          <span aria-hidden="true">{index < position ? '✓' : ''}</span>
          {orderStatusLabels[stage]}
        </li>
      ))}
    </ol>
  )
}
