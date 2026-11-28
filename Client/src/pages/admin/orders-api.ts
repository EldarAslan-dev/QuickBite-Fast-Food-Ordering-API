import { api } from '@/lib/api'

export const orderStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'] as const
export const orderTypes = ['DineIn', 'Takeaway', 'Delivery'] as const

export type OrderStatus = (typeof orderStatuses)[number]
export type OrderType = (typeof orderTypes)[number]

export const orderStatusLabels: Record<OrderStatus, string> = {
  Pending: 'Gözləyir',
  Confirmed: 'Təsdiqlənib',
  Preparing: 'Hazırlanır',
  Ready: 'Hazırdır',
  Completed: 'Tamamlanıb',
  Cancelled: 'Ləğv edilib',
}
export const orderTypeLabels: Record<OrderType, string> = {
  DineIn: 'Zalda',
  Takeaway: 'Özü ilə aparma',
  Delivery: 'Çatdırılma',
}

export const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  Pending: 'Confirmed',
  Confirmed: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Completed',
}

export interface OrderQuery {
  from?: string
  to?: string
  page: number
  pageSize: number
  status?: OrderStatus
  type?: OrderType
}

export interface AdminOrderSummary {
  id: string
  userId: string
  type: OrderType
  status: OrderStatus
  createdAt: string
  totalAmount: number
  rowVersion: string
}

export interface AdminOrder extends AdminOrderSummary {
  updatedAt: string | null
  deliveryAddress: string | null
  subtotal: number
  discountRate: number
  discountAmount: number
  deliveryFee: number
  items: {
    id: string
    productId: string
    productName: string
    basePrice: number
    unitPrice: number
    quantity: number
    totalPrice: number
    ingredients: {
      ingredientId: string
      ingredientName: string
      action: 'Default' | 'Add' | 'Remove'
      priceDifference: number
    }[]
  }[]
}

interface OrderPage {
  items: AdminOrderSummary[]
  page: number
  pageSize: number
  totalCount: number
}

export const adminOrdersApi = {
  async list(query: OrderQuery, signal?: AbortSignal) {
    return (await api.get<OrderPage>('/orders', { params: query, signal })).data
  },
  async get(id: string, signal?: AbortSignal) {
    return (await api.get<AdminOrder>('/orders/' + id, { signal })).data
  },
  async updateStatus(id: string, status: OrderStatus, rowVersion: string) {
    return (await api.patch<AdminOrder>('/orders/' + id + '/status', { status, rowVersion })).data
  },
  async cancel(id: string, rowVersion: string) {
    return (await api.patch<AdminOrder>('/orders/' + id + '/cancel', { rowVersion })).data
  },
}
