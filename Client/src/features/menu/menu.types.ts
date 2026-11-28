export interface Category {
  id: string
  name: string
  isActive: boolean
}

export interface ProductIngredient {
  ingredientId: string
  name: string
  isDefault: boolean
  isRequired: boolean
  canRemove: boolean
  canAdd: boolean
  removalPrice: number
  additionPrice: number
}

export interface Product {
  id: string
  name: string
  description: string | null
  basePrice: number
  isActive: boolean
  categoryId: string
  ingredients: ProductIngredient[]
}
