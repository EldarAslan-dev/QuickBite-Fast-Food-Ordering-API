import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { maxQuantity } from '@/features/cart/cart.types'
import type { CartLine, CartSelection } from '@/features/cart/cart.types'

const storageKey = 'quickbite.cart.v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object'
}

function isPrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isCartLine(value: unknown): value is CartLine {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.productId === 'string'
    && typeof value.productName === 'string'
    && isPrice(value.unitPriceCents)
    && isPrice(value.quantity) && value.quantity > 0 && value.quantity <= maxQuantity
    && Array.isArray(value.changes)
    && value.changes.every((change: unknown) =>
      isRecord(change)
      && typeof change.ingredientId === 'string'
      && typeof change.name === 'string'
      && (change.action === 'Add' || change.action === 'Remove')
      && isPrice(change.priceCents))
}

function selectionId(selection: CartSelection) {
  const changes = selection.changes.map(({ ingredientId, action }) => action + ':' + ingredientId).sort()
  return [selection.productId, ...changes].join('|')
}

interface CartState {
  lines: CartLine[]
  add: (selection: CartSelection, quantity?: number) => boolean
  setQuantity: (id: string, quantity: number) => void
  remove: (id: string) => void
  removePurchased: (purchased: CartLine[]) => void
}

export const useCart = create<CartState>()(persist((set, get) => ({
  lines: [],
  add(selection, quantity = 1) {
    const id = selectionId(selection)
    const { lines } = get()
    const existing = lines.find((line) => line.id === id)
    const count = (existing?.quantity ?? 0) + quantity
    if (!Number.isInteger(quantity) || quantity < 1 || count > maxQuantity) return false
    if (!Number.isSafeInteger(count * selection.unitPriceCents)) return false
    const next = { ...selection, id, quantity: count }
    set({ lines: existing ? lines.map((line) => line.id === id ? next : line) : [...lines, next] })
    return true
  },
  setQuantity(id, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) return
    set(({ lines }) => ({
      lines: lines.map((line) => line.id === id && Number.isSafeInteger(line.unitPriceCents * quantity)
        ? { ...line, quantity } : line),
    }))
  },
  remove(id) {
    set(({ lines }) => ({ lines: lines.filter((line) => line.id !== id) }))
  },
  removePurchased(purchased) {
    const quantities = new Map(purchased.map((line) => [line.id, line.quantity]))
    set(({ lines }) => ({
      lines: lines.flatMap((line) => {
        const quantity = line.quantity - (quantities.get(line.id) ?? 0)
        return quantity > 0 ? [{ ...line, quantity }] : []
      }),
    }))
  },
}), {
  name: storageKey,
  partialize: ({ lines }) => ({ lines }),
  merge: (saved, current) => ({
    ...current,
    lines: isRecord(saved) && Array.isArray(saved.lines) ? saved.lines.filter(isCartLine) : current.lines,
  }),
}))
