import { orderStatusLabels, orderTypes } from './order.types'
import type { OrderDetail } from './order.types'

const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isMoney(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isGuid(value: unknown): value is string {
  return typeof value === 'string' && guid.test(value)
}

function isIngredient(value: unknown) {
  return isRecord(value)
    && isGuid(value.ingredientId)
    && typeof value.ingredientName === 'string'
    && (value.action === 'Default' || value.action === 'Add' || value.action === 'Remove')
    && isMoney(value.priceDifference)
}

function isOrderItem(value: unknown) {
  return isRecord(value)
    && isGuid(value.id)
    && isGuid(value.productId)
    && typeof value.productName === 'string'
    && typeof value.quantity === 'number' && Number.isInteger(value.quantity) && value.quantity > 0
    && isMoney(value.basePrice) && isMoney(value.unitPrice) && isMoney(value.totalPrice)
    && Array.isArray(value.ingredients) && value.ingredients.every(isIngredient)
}

export function isOrderDetail(value: unknown, userId: string | undefined): value is OrderDetail {
  return isRecord(value)
    && isGuid(value.id)
    && isGuid(value.userId) && value.userId.toLowerCase() === userId?.toLowerCase()
    && orderTypes.some((type) => type === value.type)
    && typeof value.status === 'string' && Object.hasOwn(orderStatusLabels, value.status)
    && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt))
    && (value.updatedAt === null || typeof value.updatedAt === 'string')
    && (value.deliveryAddress === null || typeof value.deliveryAddress === 'string')
    && isMoney(value.subtotal) && isMoney(value.discountRate) && isMoney(value.discountAmount)
    && isMoney(value.deliveryFee) && isMoney(value.totalAmount)
    && typeof value.rowVersion === 'string' && /^[A-Za-z0-9+/]{11}=$/.test(value.rowVersion)
    && Array.isArray(value.items) && value.items.length > 0 && value.items.every(isOrderItem)
}
