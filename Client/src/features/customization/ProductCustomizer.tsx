import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/primitives'
import type { Product, ProductIngredient } from '@/features/menu/menu.types'
import { ProductImage } from '@/features/menu/ProductImage'
import { maxQuantity } from '@/features/cart/cart.types'
import { money } from '@/lib/utils'
import { useCart } from '@/stores/cart.store'
import { canRemoveIngredient, customizedPrice, toCents } from './customization'
import type { IngredientChange } from './customization'

type ChangeAction = IngredientChange['action']

export function ProductCustomizer({ product }: { product: Product }) {
  const [choices, setChoices] = useState<Partial<Record<string, ChangeAction>>>({})
  const [quantityInput, setQuantityInput] = useState('1')
  const [feedback, setFeedback] = useState<'added' | 'limit'>()
  const add = useCart((state) => state.add)
  const changes = product.ingredients.flatMap<IngredientChange>((ingredient) => {
    const action = choices[ingredient.ingredientId]
    if (!action) return []
    return [{
      ingredientId: ingredient.ingredientId,
      name: ingredient.name,
      action,
      priceCents: toCents(action === 'Add' ? ingredient.additionPrice : ingredient.removalPrice),
    }]
  })
  const unitPriceCents = customizedPrice(toCents(product.basePrice), changes)
  const quantity = Number(quantityInput)
  const validQuantity = Number.isInteger(quantity) && quantity >= 1 && quantity <= maxQuantity
  const totalCents = unitPriceCents * quantity
  const validPrice = unitPriceCents >= 0 && Number.isSafeInteger(unitPriceCents) && Number.isSafeInteger(totalCents)
  const included = product.ingredients.filter((ingredient) => ingredient.isDefault || ingredient.isRequired)
  const options = product.ingredients.filter((ingredient) => ingredient.canAdd || canRemoveIngredient(ingredient))

  function toggle(ingredient: ProductIngredient, action: ChangeAction) {
    setFeedback(undefined)
    setChoices((current) => ({
      ...current,
      [ingredient.ingredientId]: current[ingredient.ingredientId] === action ? undefined : action,
    }))
  }

  function addToCart() {
    if (!validPrice || !validQuantity) return
    const added = add({ productId: product.id, productName: product.name, unitPriceCents, changes }, quantity)
    setFeedback(added ? 'added' : 'limit')
  }

  return (
    <div className="qb-product-detail">
      <div className="qb-detail-photo"><ProductImage name={product.name} alt={product.name} /></div>
      <div className="qb-detail-content">
        <header className="qb-page-heading">
          <h1>{product.name}</h1>
          {product.description && <p>{product.description}</p>}
          <p className="qb-base-price">Baza qiyməti <strong>{money(product.basePrice)}</strong></p>
        </header>
        {included.length > 0 && (
          <section className="qb-ingredients" aria-label="Tərkib">
            <h2>Tərkib</h2>
            <ul className="qb-tags">
              {included.map((ingredient) => (
                <li key={ingredient.ingredientId}>
                  {ingredient.isRequired ? (
                    <label className="qb-required-ingredient">
                      <input type="checkbox" checked disabled />
                      {ingredient.name} <small>(vacib inqrediyent)</small>
                    </label>
                  ) : ingredient.name}
                </li>
              ))}
            </ul>
          </section>
        )}
        {options.length > 0 && (
          <section className="qb-ingredients" aria-label="Tərkibi dəyiş">
            <h2>Tərkibi dəyiş</h2>
            {options.map((ingredient) => (
              <div className="qb-option" key={ingredient.ingredientId}>
                <span>
                  {ingredient.name}
                  {!ingredient.isDefault && <small className="qb-option-note">İstəyə görə</small>}
                </span>
                <div>
                  {canRemoveIngredient(ingredient) && (
                    <button type="button" aria-label={ingredient.name + ' çıxar'} aria-pressed={choices[ingredient.ingredientId] === 'Remove'} onClick={() => toggle(ingredient, 'Remove')}>
                      Çıxar{ingredient.removalPrice > 0 && ' −' + money(ingredient.removalPrice)}
                    </button>
                  )}
                  {ingredient.canAdd && (
                    <button type="button" aria-label={ingredient.name + ' əlavə et'} aria-pressed={choices[ingredient.ingredientId] === 'Add'} onClick={() => toggle(ingredient, 'Add')}>
                      Əlavə et{ingredient.additionPrice > 0 && ' +' + money(ingredient.additionPrice)}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}
        <label className="qb-order-quantity">
          Miqdar
          <input type="number" className="input" min={1} max={maxQuantity} step={1}
            value={quantityInput} aria-invalid={!validQuantity}
            onChange={(event) => { setQuantityInput(event.target.value); setFeedback(undefined) }} />
        </label>
        {!validQuantity && <p role="alert" className="qb-form-error">Miqdar 1-dən başlayan tam ədəd olmalıdır.</p>}
        {validQuantity && !validPrice && <p role="alert" className="qb-form-error">Bu seçim üçün məbləğ hesablana bilmir.</p>}
        <div className="qb-product-action">
          {validQuantity && validPrice && <div><span>Seçimin cəmi</span><strong>{money(totalCents / 100)}</strong></div>}
          <Button onClick={addToCart} disabled={!validPrice || !validQuantity}>Səbətə əlavə et</Button>
        </div>
        {feedback === 'limit' && <p role="alert" className="qb-form-error">Bu seçim səbətdə qəbul edilən həddi aşır.</p>}
        {feedback === 'added' && <p role="status" className="qb-added">Səbətə əlavə edildi. <Link to="/cart">Səbətə bax</Link></p>}
      </div>
    </div>
  )
}
