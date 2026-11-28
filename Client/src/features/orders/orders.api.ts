import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { InvalidOrderResponseError } from '@/features/checkout/checkout-attempt'
import { api } from '@/lib/api'
import { useAuth } from '@/stores/auth.store'
import { isOrderDetail } from './order.validation'
import { isActiveOrder } from './order.types'
import type { CreateOrderRequest, OrderDetail, OrderHistory, OrderStatus } from './order.types'

const pollInterval = 5000
export const orderPageSize = 10

export function isOrderAccessError(error: unknown) {
  if (!isAxiosError(error)) return false
  const status = error.response?.status
  return status === 401 || status === 403 || status === 404
}

function retryOrder(failureCount: number, error: unknown) {
  return !isOrderAccessError(error) && failureCount < 1
}

function orderKey(userId: string | undefined, id: string) {
  return ['customer-order', userId, id] as const
}

export function useOrders(page: number, status?: OrderStatus) {
  const userId = useAuth((state) => state.session?.userId)
  return useQuery({
    queryKey: ['customer-orders', userId, page, status],
    enabled: Boolean(userId),
    retry: retryOrder,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<OrderHistory>('/orders/my', {
        signal,
        params: { page, pageSize: orderPageSize, status },
      })
      return data
    },
    refetchInterval: ({ state }) => !isOrderAccessError(state.error) && state.data?.items.some((order) => isActiveOrder(order.status))
      ? pollInterval : false,
  })
}

export function useOrder(id: string) {
  const userId = useAuth((state) => state.session?.userId)
  return useQuery({
    queryKey: orderKey(userId, id),
    enabled: Boolean(userId),
    retry: retryOrder,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<OrderDetail>('/orders/' + encodeURIComponent(id), { signal })
      return data
    },
    refetchInterval: ({ state }) => !isOrderAccessError(state.error) && state.data && isActiveOrder(state.data.status) ? pollInterval : false,
  })
}

export function useCreateOrder() {
  const userId = useAuth((state) => state.session?.userId)
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (request: CreateOrderRequest) => {
      const { data } = await api.post<unknown>('/orders', request)
      if (!isOrderDetail(data, userId)) throw new InvalidOrderResponseError()
      return data
    },
    onSuccess: (order) => {
      client.setQueryData(orderKey(userId, order.id), order)
      void client.invalidateQueries({ queryKey: ['customer-orders', userId] })
    },
  })
}

export function useCancelOrder() {
  const userId = useAuth((state) => state.session?.userId)
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, rowVersion }: { id: string; rowVersion: string }) => {
      const { data } = await api.patch<OrderDetail>('/orders/' + encodeURIComponent(id) + '/cancel', { rowVersion })
      return data
    },
    onSuccess: async (order) => {
      const key = orderKey(userId, order.id)
      await client.cancelQueries({ queryKey: key })
      client.setQueryData(key, order)
      void client.invalidateQueries({ queryKey: ['customer-orders', userId] })
    },
  })
}
