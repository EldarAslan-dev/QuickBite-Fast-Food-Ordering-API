import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/stores/auth.store'
import type { SalesFilter } from '@/features/reports/api'
import type { OrderQuery } from './orders-api'

export function useAdminUserId() {
  return useAuth((state) => state.session?.userId)
}

type AdminUserId = ReturnType<typeof useAdminUserId>

export const adminKeys = {
  catalog: (userId: AdminUserId) => ['admin', userId, 'catalog'] as const,
  categories: (userId: AdminUserId) => [...adminKeys.catalog(userId), 'categories'] as const,
  ingredients: (userId: AdminUserId) => [...adminKeys.catalog(userId), 'ingredients'] as const,
  products: (userId: AdminUserId, categoryId?: string) => [...adminKeys.catalog(userId), 'products', categoryId] as const,
  product: (userId: AdminUserId, id?: string) => [...adminKeys.catalog(userId), 'product', id] as const,
  orderLists: (userId: AdminUserId) => ['admin', userId, 'order-lists'] as const,
  orders: (userId: AdminUserId, filter: OrderQuery) => [...adminKeys.orderLists(userId), filter] as const,
  order: (userId: AdminUserId, id: string) => ['admin', userId, 'order', id] as const,
  reports: (userId: AdminUserId) => ['admin', userId, 'sales'] as const,
  sales: (userId: AdminUserId, filter: SalesFilter) => [...adminKeys.reports(userId), filter] as const,
}

export function useInvalidateCatalog() {
  const client = useQueryClient()
  const userId = useAdminUserId()
  return () => {
    void client.invalidateQueries({ queryKey: adminKeys.catalog(userId) })
    for (const key of ['customer-categories', 'customer-products', 'customer-product']) {
      void client.invalidateQueries({ queryKey: [key] })
    }
  }
}
