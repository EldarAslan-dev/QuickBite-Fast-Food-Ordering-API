export const orderTypes = ['DineIn', 'Takeaway', 'Delivery'] as const
export type OrderType = typeof orderTypes[number]

export const activeStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready'] as const
export type OrderStatus = typeof activeStatuses[number] | 'Completed' | 'Cancelled'

export const orderTypeLabels: Record<OrderType, string> = {
  DineIn: 'Restoranda',
  Takeaway: 'Özüm götürəcəyəm',
  Delivery: 'Çatdırılma',
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  Pending: 'Gözləmədə',
  Confirmed: 'Təsdiqlənib',
  Preparing: 'Hazırlanır',
  Ready: 'Hazırdır',
  Completed: 'Tamamlanıb',
  Cancelled: 'Ləğv edilib',
}

export interface CreateOrderRequest {
  type: OrderType
  items: {
    productId: string
    quantity: number
    addIngredientIds: string[]
    removeIngredientIds: string[]
  }[]
  deliveryAddress?: string
}

export interface OrderSummary {
  id: string
  userId: string
  type: OrderType
  status: OrderStatus
  createdAt: string
  totalAmount: number
  rowVersion: string
}

export interface OrderIngredient {
  ingredientId: string
  ingredientName: string
  action: 'Default' | 'Add' | 'Remove'
  priceDifference: number
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  basePrice: number
  unitPrice: number
  quantity: number
  totalPrice: number
  ingredients: OrderIngredient[]
}

export interface OrderDetail extends OrderSummary {
  updatedAt: string | null
  deliveryAddress: string | null
  subtotal: number
  discountRate: number
  discountAmount: number
  deliveryFee: number
  items: OrderItem[]
}

export interface OrderHistory {
  items: OrderSummary[]
  page: number
  pageSize: number
  totalCount: number
}

export function isActiveOrder(status: OrderStatus) {
  return status !== 'Completed' && status !== 'Cancelled'
}
