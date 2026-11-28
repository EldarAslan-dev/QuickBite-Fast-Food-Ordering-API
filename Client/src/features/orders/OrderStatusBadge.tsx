import { orderStatusLabels } from './order.types'
import type { OrderStatus } from './order.types'

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className="qb-order-status" data-status={status}>{orderStatusLabels[status]}</span>
}
