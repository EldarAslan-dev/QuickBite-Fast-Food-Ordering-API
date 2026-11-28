import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Category, Product } from './menu.types'

export type { Category, Product, ProductIngredient } from './menu.types'

export function useCategories() {
  return useQuery({
    queryKey: ['customer-categories'],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Category[]>('/categories', { signal, headers: { Authorization: false } })
      return data.filter((category) => category.isActive)
    },
  })
}

export function useProducts(categoryId?: string) {
  return useQuery({
    queryKey: ['customer-products', categoryId],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Product[]>('/products', { params: { categoryId }, signal, headers: { Authorization: false } })
      return data.filter((product) => product.isActive)
    },
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['customer-product', id],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Product>('/products/' + encodeURIComponent(id), { signal, headers: { Authorization: false } })
      return data
    },
  })
}
