export const fallbackImage = '/images/food.webp'

export function productImage(name: string): string {
  const label = name.toLocaleLowerCase('az-AZ')
  if (/burger|çizbur/.test(label)) return '/images/burger.webp'
  if (/fries|kartof/.test(label)) return '/images/fries.webp'
  if (/cola|kola|soda|içki|drink/.test(label)) return '/images/cola.webp'
  return fallbackImage
}
