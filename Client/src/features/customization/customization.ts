import type { ProductIngredient } from '@/features/menu/menu.types'

export interface IngredientChange {
  ingredientId: string
  name: string
  action: 'Add' | 'Remove'
  priceCents: number
}

export function canRemoveIngredient(ingredient: ProductIngredient) {
  return ingredient.isDefault && ingredient.canRemove && !ingredient.isRequired
}

export function toCents(amount: number) {
  return Math.round(amount * 100)
}

export function customizedPrice(basePriceCents: number, changes: IngredientChange[]) {
  return changes.reduce((total, change) => (
    total + (change.action === 'Add' ? change.priceCents : -change.priceCents)
  ), basePriceCents)
}
