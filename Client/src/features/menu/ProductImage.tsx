import type { ComponentPropsWithoutRef } from 'react'
import { productImage } from '@/lib/productImage'

const fallback = productImage('')

export function ProductImage({ name, ...props }: Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'onError'> & { name: string }) {
  return <img {...props} src={productImage(name)} onError={({ currentTarget }) => {
    if (currentTarget.getAttribute('src') !== fallback) currentTarget.src = fallback
  }} />
}
