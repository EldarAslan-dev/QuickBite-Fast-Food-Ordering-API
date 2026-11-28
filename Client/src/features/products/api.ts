import { api } from '@/lib/api'

export interface ProductRequest {
  name: string
  description: string | null
  basePrice: number
  categoryId: string
  isActive: boolean
}

export interface ProductIngredientRequest {
  ingredientId: string
  isDefault: boolean
  isRequired: boolean
  canRemove: boolean
  canAdd: boolean
  removalPrice: number
  additionPrice: number
}

export interface ProductIngredient extends ProductIngredientRequest {
  name: string
}

export interface Product extends ProductRequest {
  id: string
  ingredients: ProductIngredient[]
}

export const productsApi = {
  async list(categoryId?: string, signal?: AbortSignal) {
    return (await api.get<Product[]>('/products', { params: { categoryId }, signal })).data
  },
  async get(id: string, signal?: AbortSignal) {
    return (await api.get<Product>('/products/' + id, { signal })).data
  },
  async create(body: ProductRequest) {
    return (await api.post<Product>('/products', body)).data
  },
  async update(id: string, body: ProductRequest) {
    return (await api.put<Product>('/products/' + id, body)).data
  },
  async replaceIngredients(id: string, body: ProductIngredientRequest[]) {
    return (await api.put<Product>('/products/' + id + '/ingredients', body)).data
  },
  async remove(id: string) {
    await api.delete('/products/' + id)
  },
}
