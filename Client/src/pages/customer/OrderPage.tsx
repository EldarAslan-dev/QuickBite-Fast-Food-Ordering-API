import { isAxiosError } from 'axios'
import { useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Button, Modal, Spinner, State } from '@/components/ui/primitives'
import { OrderProgress } from '@/features/orders/OrderProgress'
import { OrderReceipt } from '@/features/orders/OrderReceipt'
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge'
import { isOrderAccessError, useCancelOrder, useOrder } from '@/features/orders/orders.api'
import { isActiveOrder } from '@/features/orders/order.types'
import { apiError } from '@/lib/api'
import { dateTime, money } from '@/lib/utils'
import '@/features/menu/customer.css'

export function OrderPage() {
  const { orderId, id } = useParams()
  const resource = useOrder(orderId ?? id ?? '')
  const { mutateAsync: cancelOrder } = useCancelOrder()
  const location = useLocation()
  const order = isOrderAccessError(resource.error) ? undefined : resource.data
  const createdOrderId = (location.state as { createdOrderId?: string } | null)?.createdOrderId
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancellationError, setCancellationError] = useState<{ orderId: string; message: string }>()
  const [isCancelling, setIsCancelling] = useState(false)
  const cancelling = useRef(false)

  async function cancel() {
    if (!order || order.status !== 'Pending' || cancelling.current) return
    cancelling.current = true
    setIsCancelling(true)
    setCancellationError(undefined)
    try {
      await cancelOrder({ id: order.id, rowVersion: order.rowVersion })
    } catch (error) {
      const isConflict = isAxiosError(error) && error.response?.status === 409
      setCancellationError({
        orderId: order.id,
        message: isConflict ? 'Sifarişin statusu dəyişib. Məlumat yenilənir.' : apiError(error),
      })
      if (isConflict || isOrderAccessError(error)) void resource.refetch()
    } finally {
      setCancelOpen(false)
      cancelling.current = false
      setIsCancelling(false)
    }
  }

  return (
    <section className="shell qb-page">
      <Link to="/orders" className="qb-back"><span aria-hidden="true">←</span> Sifarişlərimə qayıt</Link>
      {resource.isPending ? (
        <div role="status" className="qb-loading"><Spinner /><span>Sifariş yüklənir…</span></div>
      ) : !order ? (
        <State title="Sifariş yüklənmədi" description={apiError(resource.error)} action={<Button onClick={() => void resource.refetch()}>Yenidən yoxla</Button>} />
      ) : (
        <>
          {createdOrderId === order.id && (
            <div className="qb-order-success" role="status">
              <span aria-hidden="true">✓</span>
              <div><strong>Sifarişiniz qəbul edildi</strong><p>Yekun məbləğ {money(order.totalAmount)}</p></div>
            </div>
          )}
          <div className="qb-orders-heading qb-tracking-heading">
            <header className="qb-page-heading">
              <h1>Sifariş #{order.id.slice(0, 8).toUpperCase()}</h1>
              <p><time dateTime={order.createdAt}>{dateTime(order.createdAt)}</time></p>
            </header>
            <div aria-live="polite"><OrderStatusBadge status={order.status} /></div>
          </div>
          <section className="qb-paper qb-tracking">
            <div className="qb-tracking-title">
              <h2>Sifarişin gedişi</h2>
              {isActiveOrder(order.status) && <span className="qb-live"><span aria-hidden="true" />Canlı izləmə</span>}
            </div>
            <OrderProgress status={order.status} />
            {resource.isError && <p role="status" className="qb-form-error">Status yenilənmədi. Bir azdan yenidən yoxlanacaq.</p>}
            {order.status === 'Pending' && (
              <Button variant="secondary" onClick={() => setCancelOpen(true)} disabled={isCancelling}>Sifarişi ləğv et</Button>
            )}
            {cancellationError?.orderId === order.id && <p role="alert" className="qb-form-error">{cancellationError.message}</p>}
          </section>
          <OrderReceipt order={order} />
          <Modal open={cancelOpen && order.status === 'Pending'} onOpenChange={(open) => { if (!cancelling.current) setCancelOpen(open) }} title="Sifarişi ləğv et">
            <div className="qb-cancel-dialog">
              <p>Bu sifarişi ləğv etmək istədiyinizə əminsiniz?</p>
              <div>
                <Button variant="secondary" disabled={isCancelling} onClick={() => setCancelOpen(false)}>Geri qayıt</Button>
                <Button variant="danger" disabled={isCancelling} onClick={() => void cancel()}>
                  {isCancelling ? 'Ləğv edilir…' : 'Ləğvi təsdiqlə'}
                </Button>
              </div>
            </div>
          </Modal>
        </>
      )}
    </section>
  )
}
