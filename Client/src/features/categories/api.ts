import { api } from '@/lib/api'

export interface CategoryRequest {
  name: string
  isActive: boolean
}

export interface Category extends CategoryRequest {
  id: string
}

export const categoriesApi = {
  async list(signal?: AbortSignal) {
    return (await api.get<Category[]>('/categories', { signal })).data
  },
  async create(body: CategoryRequest) {
    return (await api.post<Category>('/categories', body)).data
  },
  async update(id: string, body: CategoryRequest) {
    return (await api.put<Category>('/categories/' + id, body)).data
  },
  async remove(id: string) {
    await api.delete('/categories/' + id)
  },
}
