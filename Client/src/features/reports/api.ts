import { api } from '@/lib/api'

export interface SalesFilter {
  from?: string
  to?: string
}

export interface TopProduct {
  productId: string
  productName: string
  quantity: number
}

export interface SalesReport {
  totalOrders: number
  completedOrders: number
  cancelledOrders: number
  activeOrders: number
  totalRevenue: number
  averageOrderAmount: number
  topProducts: TopProduct[]
}

export const reportsApi = {
  async sales(filter: SalesFilter, signal?: AbortSignal) {
    return (await api.get<SalesReport>('/reports/sales', { params: filter, signal })).data
  },
}
