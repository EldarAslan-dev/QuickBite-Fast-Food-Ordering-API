import { isAxiosError } from 'axios'
import { useSyncExternalStore } from 'react'

type Attempt = 'pending' | 'uncertain'
const attempts = new Map<string, Attempt>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function notify() {
  listeners.forEach((listener) => listener())
}

export function useCheckoutAttempt(token: string | undefined) {
  return useSyncExternalStore(subscribe, () => token ? attempts.get(token) : undefined)
}

export function beginCheckout(token: string) {
  if (attempts.has(token)) return false
  attempts.set(token, 'pending')
  notify()
  return true
}

export function finishCheckout(token: string, uncertain = false) {
  if (attempts.get(token) !== 'pending') return
  if (uncertain) attempts.set(token, 'uncertain')
  else attempts.delete(token)
  notify()
}

export function releaseCheckoutAfterVerification(token: string) {
  if (attempts.get(token) !== 'uncertain') return
  attempts.delete(token)
  notify()
}

export class InvalidOrderResponseError extends Error {}

export function isUncertainCheckout(error: unknown) {
  if (!isAxiosError(error)) return true
  const status = error.response?.status
  return status === undefined || status === 408 || status >= 500
}
