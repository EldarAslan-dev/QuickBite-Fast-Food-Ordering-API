import { useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Button, Field, Modal, State } from '@/components/ui/primitives'
import { apiError } from '@/lib/api'
import { dateTime, money } from '@/lib/utils'
import { dateParams } from './admin-data'
import { adminKeys, useAdminUserId } from './admin-queries'
import type { DateRange } from './admin-data'
import { AdminError, AdminHeading, AdminLoading, DateRangeFields } from './AdminShared'
import { adminOrdersApi, nextStatus, orderStatuses, orderStatusLabels, orderTypes, orderTypeLabels } from './orders-api'
import type { AdminOrder, AdminOrderSummary, OrderStatus, OrderType } from './orders-api'

interface OrderFilters extends DateRange {
  status: OrderStatus | ''
  type: OrderType | ''
}

const emptyFilters: OrderFilters = { start: '', end: '', status: '', type: '' }
const pageSize = 20
const ingredientActions = { Default: 'Standart', Add: 'Əlavə edilib', Remove: 'Çıxarılıb' }
const statusActions: Partial<Record<OrderStatus, string>> = {
  Confirmed: 'Sifarişi təsdiqlə',
  Preparing: 'Hazırlamağa başla',
  Ready: 'Hazır kimi işarələ',
  Completed: 'Sifarişi tamamla',
}

function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className="qb-admin-badge" data-status={status}>{orderStatusLabels[status]}</span>
}

function OrderTable({ orders, onOpen }: { orders: AdminOrderSummary[]; onOpen: (id: string) => void }) {
  return (
    <div className="panel qb-admin-table-wrap">
      <table className="qb-admin-table">
        <thead>
          <tr><th scope="col">Sifariş</th><th scope="col">Müştəri ID-si</th><th scope="col">Tarix</th>
            <th scope="col">Növ</th><th scope="col">Status</th><th scope="col">Məbləğ</th></tr>
        </thead>
        <tbody>{orders.map((order) => (
          <tr key={order.id}>
            <th scope="row"><button type="button" className="qb-admin-text-link" title={order.id}
              onClick={() => onOpen(order.id)}>#{order.id.slice(0, 8)}</button></th>
            <td><code title={order.userId}>{order.userId}</code></td>
            <td>{dateTime(order.createdAt)}</td>
            <td>{orderTypeLabels[order.type]}</td>
            <td><OrderBadge status={order.status} /></td>
            <td>{money(order.totalAmount)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function OrderBoard({ orders, status, onOpen }: {
  orders: AdminOrderSummary[]
  status: OrderFilters['status']
  onOpen: (id: string) => void
}) {
  const columns = status ? [status] : orderStatuses
  return (
    <div className="qb-admin-board" aria-label="Sifarişlərin status üzrə lövhəsi">
      {columns.map((column) => {
        const cards = orders.filter((order) => order.status === column)
        return (
          <section key={column} className="qb-admin-column">
            <h2><OrderBadge status={column} /> <span>{cards.length}</span></h2>
            {!cards.length && <p className="qb-admin-muted">Bu səhifədə sifariş yoxdur.</p>}
            {cards.map((order) => (
              <button type="button" className="qb-admin-order-card" key={order.id} onClick={() => onOpen(order.id)}>
                <strong>#{order.id.slice(0, 8)}</strong>
                <strong>{money(order.totalAmount)}</strong>
                <span>{orderTypeLabels[order.type]}</span>
                <small>{dateTime(order.createdAt)}</small>
              </button>
            ))}
          </section>
        )
      })}
    </div>
  )
}

function OrderInformation({ order }: { order: AdminOrder }) {
  return (
    <>
      <dl className="qb-admin-details">
        <div><dt>Sifariş ID-si</dt><dd><code>{order.id}</code></dd></div>
        <div><dt>Müştəri ID-si</dt><dd><code>{order.userId}</code></dd></div>
        <div><dt>Tarix</dt><dd>{dateTime(order.createdAt)}</dd></div>
        <div><dt>Növ</dt><dd>{orderTypeLabels[order.type]}</dd></div>
        <div><dt>Status</dt><dd><OrderBadge status={order.status} /></dd></div>
        {order.updatedAt && <div><dt>Son dəyişiklik</dt><dd>{dateTime(order.updatedAt)}</dd></div>}
        {order.deliveryAddress && <div className="qb-admin-span"><dt>Çatdırılma ünvanı</dt><dd>{order.deliveryAddress}</dd></div>}
      </dl>
      <div className="qb-admin-line-items">
        <h3>Məhsullar</h3>
        {order.items.map((item) => (
          <div className="qb-admin-line-item" key={item.id}>
            <div><strong>{item.productName}</strong><span>{item.quantity} × {money(item.unitPrice)}</span></div>
            <strong>{money(item.totalPrice)}</strong>
            {item.ingredients.length > 0 && <ul>{item.ingredients.map((ingredient) => (
              <li key={ingredient.ingredientId + ingredient.action}>
                {ingredient.ingredientName} · {ingredientActions[ingredient.action]}
                {ingredient.priceDifference !== 0 && ' (' + money(ingredient.priceDifference) + ')'}
              </li>
            ))}</ul>}
          </div>
        ))}
      </div>
      <dl className="qb-admin-totals">
        <div><dt>Ara cəm</dt><dd>{money(order.subtotal)}</dd></div>
        <div><dt>Endirim</dt><dd>{money(order.discountAmount)}</dd></div>
        <div><dt>Çatdırılma haqqı</dt><dd>{money(order.deliveryFee)}</dd></div>
        <div><dt>Yekun məbləğ</dt><dd>{money(order.totalAmount)}</dd></div>
      </dl>
    </>
  )
}

function OrderDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const userId = useAdminUserId()
  const client = useQueryClient()
  const key = adminKeys.order(userId, id)
  const detail = useQuery({
    queryKey: key,
    enabled: !!userId,
    staleTime: 0,
    queryFn: ({ signal }) => adminOrdersApi.get(id, signal),
  })
  const heading = useRef<HTMLHeadingElement>(null)
  const [busy, setBusy] = useState(false)
  const [refreshRequired, setRefreshRequired] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [actionError, setActionError] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const order = detail.data
  const next = order && nextStatus[order.status]
  const canCancel = order?.status === 'Pending' || order?.status === 'Confirmed'
  const actionsDisabled = busy || refreshRequired || detail.isFetching

  function invalidateOrders(customerId: string) {
    void client.invalidateQueries({ queryKey: adminKeys.orderLists(userId) })
    void client.invalidateQueries({ queryKey: adminKeys.reports(userId) })
    void client.invalidateQueries({ queryKey: ['customer-orders', customerId] })
    void client.invalidateQueries({ queryKey: ['customer-order', customerId, id] })
  }

  async function refreshLatest() {
    await client.cancelQueries({ queryKey: key, exact: true })
    const latest = await detail.refetch()
    if (!latest.isSuccess || !latest.data) {
      setAnnouncement('Sifariş dəyişib. Son məlumatı yükləmək üçün yenidən yoxlayın.')
      return
    }
    setRefreshRequired(false)
    setAnnouncement('Sifariş dəyişib. Yenilənmiş məlumatı yoxlayın və əməliyyatı yenidən seçin.')
  }

  async function changeStatus(change: OrderStatus) {
    if (!order || actionsDisabled) return
    heading.current?.focus()
    setBusy(true)
    setActionError('')
    setAnnouncement('')
    try {
      const updated = change === 'Cancelled'
        ? await adminOrdersApi.cancel(id, order.rowVersion)
        : await adminOrdersApi.updateStatus(id, change, order.rowVersion)
      await client.cancelQueries({ queryKey: key, exact: true })
      client.setQueryData(key, updated)
      setConfirmCancel(false)
      setAnnouncement('Sifarişin yeni statusu: ' + orderStatusLabels[updated.status] + '.')
      invalidateOrders(updated.userId)
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        setConfirmCancel(false)
        setRefreshRequired(true)
        setAnnouncement('Sifariş dəyişib. Məlumat yenilənir.')
        invalidateOrders(order.userId)
        await refreshLatest()
      } else {
        setActionError(apiError(error))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open title={'Sifariş #' + id.slice(0, 8)} className="qb-admin-order-dialog"
      onOpenChange={(open) => { if (!open && !busy) onClose() }}>
      <div className="qb-admin-section">
        <div>
          <h2 ref={heading} tabIndex={-1} className="qb-admin-order-heading">Sifariş detalları</h2>
          <p className="qb-admin-order-announcement" role="status" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
        </div>
        {actionError && <p className="qb-admin-error" role="alert">{actionError}</p>}
        {detail.isPending && <AdminLoading />}
        {detail.error && !refreshRequired &&
          <AdminError error={apiError(detail.error)} reload={() => void detail.refetch()} />}
        {refreshRequired && !busy && <div className="qb-admin-actions">
          <Button type="button" variant="secondary" disabled={detail.isFetching} onClick={() => {
            heading.current?.focus()
            void refreshLatest()
          }}>Yenidən yoxla</Button>
        </div>}
        {order && <>
          <OrderInformation order={order} />
          {canCancel && confirmCancel && <p>Sifarişi ləğv etmək istəyirsiniz?</p>}
          <div className="qb-admin-actions qb-admin-actions-end">
            {confirmCancel ? <>
              <Button type="button" variant="secondary" disabled={actionsDisabled} onClick={() => setConfirmCancel(false)}>Geri</Button>
              <Button type="button" variant="danger" disabled={actionsDisabled} onClick={() => void changeStatus('Cancelled')}>
                Ləğvi təsdiqlə
              </Button>
            </> : <>
              {canCancel && <Button type="button" variant="ghost" disabled={actionsDisabled} onClick={() => setConfirmCancel(true)}>
                Sifarişi ləğv et
              </Button>}
              {next && <Button type="button" disabled={actionsDisabled} onClick={() => void changeStatus(next)}>
                {statusActions[next]}
              </Button>}
            </>}
          </div>
        </>}
      </div>
    </Modal>
  )
}

export function AdminOrders() {
  const [view, setView] = useState<'table' | 'board'>('table')
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState(emptyFilters)
  const [draft, setDraft] = useState(emptyFilters)
  const [selected, setSelected] = useState<string | null>(null)
  const userId = useAdminUserId()
  const filter = {
    page,
    pageSize,
    ...dateParams(filters),
    status: filters.status || undefined,
    type: filters.type || undefined,
  }
  const resource = useQuery({
    queryKey: adminKeys.orders(userId, filter),
    enabled: !!userId,
    staleTime: 0,
    queryFn: ({ signal }) => adminOrdersApi.list(filter, signal),
  })
  const invalid = !!(draft.start && draft.end && draft.start > draft.end)
  const data = resource.data
  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / data.pageSize)) : 1

  return (
    <section className="qb-admin-section">
      <AdminHeading title="Sifarişlər" description="Sifarişlərə baxın və hazırlanma vəziyyətini yeniləyin."
        action={<div className="qb-admin-actions" aria-label="Sifariş görünüşü" role="group">
          <Button type="button" variant={view === 'table' ? 'primary' : 'secondary'} aria-pressed={view === 'table'}
            onClick={() => setView('table')}>Cədvəl</Button>
          <Button type="button" variant={view === 'board' ? 'primary' : 'secondary'} aria-pressed={view === 'board'}
            onClick={() => setView('board')}>Lövhə</Button>
        </div>} />
      <form className="panel qb-admin-filters" onSubmit={(event) => {
        event.preventDefault()
        if (invalid) return
        if (page === 1 && filters === draft) void resource.refetch()
        setPage(1)
        setFilters(draft)
      }}>
        <Field label="Status">
          <select className="input" value={draft.status} onChange={(event) =>
            setDraft({ ...draft, status: event.target.value as OrderFilters['status'] })}>
            <option value="">Bütün statuslar</option>
            {orderStatuses.map((status) => <option key={status} value={status}>{orderStatusLabels[status]}</option>)}
          </select>
        </Field>
        <Field label="Sifariş növü">
          <select className="input" value={draft.type} onChange={(event) =>
            setDraft({ ...draft, type: event.target.value as OrderFilters['type'] })}>
            <option value="">Bütün növlər</option>
            {orderTypes.map((type) => <option key={type} value={type}>{orderTypeLabels[type]}</option>)}
          </select>
        </Field>
        <DateRangeFields value={draft} onChange={(range) => setDraft({ ...draft, ...range })} />
        <div className="qb-admin-actions">
          <Button type="submit" disabled={invalid}>Tətbiq et</Button>
          <Button type="button" variant="ghost" onClick={() => {
            setDraft(emptyFilters)
            setFilters(emptyFilters)
            setPage(1)
          }}>Sıfırla</Button>
        </div>
        {invalid && <p className="qb-admin-error" role="alert">Son tarix başlanğıc tarixindən əvvəl ola bilməz.</p>}
      </form>
      {resource.isPending && <AdminLoading />}
      {resource.error && <AdminError error={apiError(resource.error)} reload={() => void resource.refetch()} />}
      {data && <>
        {data.items.length === 0 ? <State title="Sifariş tapılmadı" /> : (
          view === 'table' ? <OrderTable orders={data.items} onOpen={setSelected} />
            : <OrderBoard orders={data.items} status={filters.status} onOpen={setSelected} />
        )}
        {(data.totalCount > 0 || page > 1) && <nav className="qb-admin-pagination" aria-label="Sifariş səhifələri">
          <span>{data.totalCount} sifariş · Səhifə {page} / {pageCount}</span>
          <div className="qb-admin-actions">
            <Button type="button" variant="secondary" disabled={page <= 1}
              onClick={() => setPage(Math.min(page - 1, pageCount))}>Əvvəlki</Button>
            <Button type="button" variant="secondary" disabled={page >= pageCount}
              onClick={() => setPage(page + 1)}>Növbəti</Button>
          </div>
        </nav>}
      </>}
      {selected && <OrderDialog key={selected} id={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
