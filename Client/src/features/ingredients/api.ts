import { api } from '@/lib/api'

export interface IngredientRequest {
  name: string
  isActive: boolean
}

export interface Ingredient extends IngredientRequest {
  id: string
}

export const ingredientsApi = {
  async list(signal?: AbortSignal) {
    return (await api.get<Ingredient[]>('/ingredients', { signal })).data
  },
  async create(body: IngredientRequest) {
    return (await api.post<Ingredient>('/ingredients', body)).data
  },
  async update(id: string, body: IngredientRequest) {
    return (await api.put<Ingredient>('/ingredients/' + id, body)).data
  },
  async remove(id: string) {
    await api.delete('/ingredients/' + id)
  },
}
