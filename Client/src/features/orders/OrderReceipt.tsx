import { money } from '@/lib/utils'
import { orderTypeLabels } from './order.types'
import type { OrderDetail, OrderIngredient } from './order.types'

const ingredientActions: Record<OrderIngredient['action'], string> = {
  Default: '',
  Add: '+ ',
  Remove: '− ',
}

export function OrderReceipt({ order }: { order: OrderDetail }) {
  return (
    <div className="qb-two-columns">
      <div className="qb-paper qb-receipt">
        <h2>Məhsullar</h2>
        <ul className="qb-receipt-items">
          {order.items.map((item) => (
            <li key={item.id}>
              <div className="qb-receipt-line">
                <div><strong>{item.productName}</strong><small>{item.quantity} × {money(item.unitPrice)}</small></div>
                <strong>{money(item.totalPrice)}</strong>
              </div>
              {item.ingredients.length > 0 && (
                <ul className="qb-line-changes">
                  {item.ingredients.map((ingredient) => (
                    <li key={ingredient.ingredientId} className="qb-receipt-ingredient">
                      {ingredientActions[ingredient.action]}{ingredient.ingredientName}
                      {ingredient.priceDifference > 0 && ' · ' + money(ingredient.priceDifference)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
      <aside className="qb-paper qb-summary">
        <h2>Ödəniş xülasəsi</h2>
        <div className="qb-order-method">
          <strong>{orderTypeLabels[order.type]}</strong>
          {order.deliveryAddress && <p>{order.deliveryAddress}</p>}
        </div>
        <dl className="qb-breakdown">
          <div><dt>Ara cəm</dt><dd>{money(order.subtotal)}</dd></div>
          {order.discountRate > 0 && (
            <div><dt>Endirim ({Math.round(order.discountRate * 100)}%)</dt><dd>−{money(order.discountAmount)}</dd></div>
          )}
          {order.type === 'Delivery' && (
            <div><dt>Çatdırılma</dt><dd>{order.deliveryFee ? money(order.deliveryFee) : 'Pulsuz'}</dd></div>
          )}
        </dl>
        <div className="qb-total"><span>Yekun məbləğ</span><strong>{money(order.totalAmount)}</strong></div>
      </aside>
    </div>
  )
}
