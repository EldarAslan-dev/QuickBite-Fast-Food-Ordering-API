import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Spinner, State } from '@/components/ui/primitives'
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge'
import { orderStatusLabels, orderTypeLabels } from '@/features/orders/order.types'
import type { OrderStatus } from '@/features/orders/order.types'
import { isOrderAccessError, orderPageSize, useOrders } from '@/features/orders/orders.api'
import { apiError } from '@/lib/api'
import { dateTime, money } from '@/lib/utils'
import '@/features/menu/customer.css'

export function OrdersPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const orders = useOrders(page, status || undefined)
  const accessDenied = isOrderAccessError(orders.error)
  const pageCount = Math.max(1, Math.ceil((orders.data?.totalCount ?? 0) / orderPageSize))

  return (
    <section className="shell qb-page">
      <div className="qb-orders-heading">
        <header className="qb-page-heading"><h1>Sifarişlərim</h1><p>Sifariş tarixçəniz və cari vəziyyət.</p></header>
        <label className="qb-order-filter">
          <span>Status</span>
          <select className="input" value={status} onChange={(event) => { setStatus(event.target.value as OrderStatus | ''); setPage(1) }}>
            <option value="">Bütün statuslar</option>
            {Object.entries(orderStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      {!accessDenied && orders.data && orders.isError && <p role="status" className="qb-form-error">Son yeniləmə alınmadı. Göstərilən məlumat əvvəlki yeniləmədəndir.</p>}
      {orders.isPending ? (
        <div role="status" className="qb-loading"><Spinner /><span>Sifarişlər yüklənir…</span></div>
      ) : accessDenied || (!orders.data && orders.isError) ? (
        <State title="Sifarişlər yüklənmədi" description={apiError(orders.error)} action={<Button onClick={() => void orders.refetch()}>Yenidən yoxla</Button>} />
      ) : orders.data?.items.length ? (
        <ul className="qb-orders-list">
          {orders.data.items.map((order) => (
            <li key={order.id}>
              <Link to={'/orders/' + order.id} className="qb-paper qb-order-row">
                <div className="qb-order-row-id"><strong>#{order.id.slice(0, 8).toUpperCase()}</strong><time dateTime={order.createdAt}>{dateTime(order.createdAt)}</time></div>
                <span className="qb-order-row-type">{orderTypeLabels[order.type]}</span>
                <OrderStatusBadge status={order.status} />
                <strong className="qb-order-row-total">{money(order.totalAmount)}</strong>
                <span className="qb-order-row-arrow" aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <State title="Sifariş tapılmadı"
          description={status ? 'Bu status üzrə sifarişiniz yoxdur.' : 'İlk sifarişinizi menyudan verə bilərsiniz.'}
          action={status ? <Button onClick={() => { setStatus(''); setPage(1) }}>Bütün sifarişlər</Button> : <Link className="qb-action" to="/menu">Menyuya bax</Link>} />
      )}
      {!accessDenied && (page > 1 || (orders.data && pageCount > 1)) && (
        <nav className="qb-pagination" aria-label="Sifariş tarixçəsinin səhifələri">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Əvvəlki</Button>
          <span aria-live="polite">{page}{orders.data && ' / ' + pageCount}</span>
          <Button variant="secondary" disabled={!orders.data || page >= pageCount} onClick={() => setPage((current) => current + 1)}>Növbəti</Button>
        </nav>
      )}
    </section>
  )
}
