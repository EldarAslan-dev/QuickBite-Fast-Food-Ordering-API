import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values))
}

const azn = new Intl.NumberFormat('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const calendar = new Intl.DateTimeFormat('az-AZ', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Baku',
})

export function money(amount: number) {
  return `${azn.format(amount)} AZN`
}

export function dateTime(value: string) {
  return calendar.format(new Date(value))
}
