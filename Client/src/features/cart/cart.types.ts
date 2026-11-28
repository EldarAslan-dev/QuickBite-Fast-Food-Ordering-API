import type { IngredientChange } from '@/features/customization/customization'

export interface CartSelection {
  productId: string
  productName: string
  unitPriceCents: number
  changes: IngredientChange[]
}

export interface CartLine extends CartSelection {
  id: string
  quantity: number
}

export const maxQuantity = 2_147_483_647

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0)
}
