import { useState } from 'react'
import { skipToken, useQuery } from '@tanstack/react-query'
import { useFieldArray, useForm } from 'react-hook-form'
import type { FieldPath } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { categoriesApi } from '@/features/categories/api'
import type { Category } from '@/features/categories/api'
import { ingredientsApi } from '@/features/ingredients/api'
import type { Ingredient } from '@/features/ingredients/api'
import { productsApi } from '@/features/products/api'
import type { Product, ProductIngredientRequest } from '@/features/products/api'
import { Button, Field, State } from '@/components/ui/primitives'
import { apiError } from '@/lib/api'
import { adminKeys, useAdminUserId, useInvalidateCatalog } from './admin-queries'
import { AdminError, AdminHeading, AdminLoading } from './AdminShared'

const price = z.number().min(0).lt(10_000_000_000_000_000).refine(
  (value) => Number(value.toFixed(2)) === value,
  'Ən çox iki onluq rəqəm daxil edin.',
)

const ingredientSchema = z.object({
  ingredientId: z.string().min(1),
  isDefault: z.boolean(),
  isRequired: z.boolean(),
  canRemove: z.boolean(),
  canAdd: z.boolean(),
  removalPrice: price,
  additionPrice: price,
}).refine(
  ({ isRequired, isDefault, canRemove }) => !isRequired || (isDefault && !canRemove),
  { path: ['isRequired'], message: 'Məcburi inqrediyent standart olmalı və çıxarıla bilməməlidir.' },
)

const productSchema = z.object({
  name: z.string().trim().min(1, 'Məhsulun adını daxil edin.').max(160, 'Ad çox uzundur.'),
  description: z.string().trim().max(2000, 'Təsvir çox uzundur.'),
  basePrice: price,
  categoryId: z.string().min(1, 'Kateqoriya seçin.'),
  isActive: z.boolean(),
  ingredients: z.array(ingredientSchema),
})

type ProductFields = z.infer<typeof productSchema>

const ingredientOptions = [
  { key: 'isDefault', label: 'Standart' },
  { key: 'isRequired', label: 'Məcburi' },
  { key: 'canRemove', label: 'Çıxarıla bilər' },
  { key: 'canAdd', label: 'Əlavə oluna bilər' },
] as const

const ingredientPrices = [
  { key: 'removalPrice', label: 'Çıxarma qiyməti (₼)' },
  { key: 'additionPrice', label: 'Əlavə qiyməti (₼)' },
] as const

function newIngredient(ingredientId: string): ProductIngredientRequest {
  return { ingredientId, isDefault: true, isRequired: false, canRemove: false, canAdd: false,
    removalPrice: 0, additionPrice: 0 }
}

interface EditorData {
  categories: Category[]
  ingredients: Ingredient[]
  product?: Product
}

function ProductEditor({ data: { categories, ingredients, product } }: { data: EditorData }) {
  const navigate = useNavigate()
  const invalidateCatalog = useInvalidateCatalog()
  const [savedId, setSavedId] = useState(product?.id)
  const [actionError, setActionError] = useState('')
  const [ingredientId, setIngredientId] = useState('')
  const { control, register, handleSubmit, setError, setValue, formState } = useForm<ProductFields>({
    defaultValues: {
      name: product?.name ?? '',
      description: product?.description ?? '',
      basePrice: product?.basePrice ?? 0,
      categoryId: product?.categoryId ?? '',
      isActive: product?.isActive ?? true,
      ingredients: product?.ingredients ?? [],
    },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'ingredients' })
  const { errors, isSubmitting } = formState
  const available = ingredients.filter((item) => !fields.some((field) => field.ingredientId === item.id))

  const submit = handleSubmit(async (values) => {
    setActionError('')
    const valid = productSchema.safeParse(values)
    if (!valid.success) {
      for (const issue of valid.error.issues) {
        const path = issue.path.join('.') as FieldPath<ProductFields>
        const key = issue.path[issue.path.length - 1]
        const isPrice = key === 'basePrice' || key === 'removalPrice' || key === 'additionPrice'
        const message = isPrice ? 'Sıfır və ya müsbət məbləği ən çox iki onluq rəqəmlə daxil edin.' : issue.message
        setError(path, { message }, { shouldFocus: true })
      }
      return
    }

    const { ingredients: replacement, description, ...details } = valid.data
    let detailsSaved = false
    try {
      const body = { ...details, description: description || null }
      const saved = savedId ? await productsApi.update(savedId, body) : await productsApi.create(body)
      detailsSaved = true
      setSavedId(saved.id)
      await productsApi.replaceIngredients(saved.id, replacement)
      invalidateCatalog()
      navigate('/admin/products')
    } catch (error) {
      if (detailsSaved) invalidateCatalog()
      setActionError((detailsSaved ? 'Məhsul saxlanıldı, tərkib saxlanılmadı. Yenidən cəhd edə bilərsiniz. ' : '') + apiError(error))
    }
  })

  return (
    <form className="qb-admin-section" onSubmit={submit} noValidate>
      {categories.length === 0 && <State title="Kateqoriya yoxdur"
        action={<Link className="qb-admin-text-link" to="/admin/categories">Kateqoriya əlavə et</Link>} />}
      <section className="panel qb-admin-card">
        <h2>Məhsul məlumatları</h2>
        <div className="qb-admin-form-grid">
          <Field label="Məhsulun adı" error={errors.name?.message}>
            <input className="input" maxLength={160} {...register('name')} />
          </Field>
          <Field label="Kateqoriya" error={errors.categoryId?.message}>
            <select className="input" {...register('categoryId')}>
              <option value="">Kateqoriya seçin</option>
              {categories.map((category) => <option key={category.id} value={category.id}>
                {category.name}{category.isActive ? '' : ' (deaktiv)'}
              </option>)}
            </select>
          </Field>
          <Field label="Əsas qiymət (₼)" error={errors.basePrice?.message}>
            <input type="number" step="0.01" min="0" className="input" {...register('basePrice', { valueAsNumber: true })} />
          </Field>
          <label className="qb-admin-check"><input type="checkbox" {...register('isActive')} /> Aktiv</label>
          <div className="qb-admin-span">
            <Field label="Təsvir" error={errors.description?.message}>
              <textarea className="input" rows={4} maxLength={2000} {...register('description')} />
            </Field>
          </div>
        </div>
      </section>
      <section className="panel qb-admin-card">
        <h2>Məhsulun tərkibi</h2>
        <div className="qb-admin-filters">
          <Field label="İnqrediyent">
            <select className="input" value={ingredientId} disabled={available.length === 0 || isSubmitting}
              onChange={(event) => setIngredientId(event.target.value)}>
              <option value="">İnqrediyent seçin</option>
              {available.map((item) => <option key={item.id} value={item.id}>
                {item.name}{item.isActive ? '' : ' (deaktiv)'}
              </option>)}
            </select>
          </Field>
          <Button type="button" variant="secondary" disabled={!ingredientId || isSubmitting} onClick={() => {
            if (!available.some((item) => item.id === ingredientId)) return
            append(newIngredient(ingredientId), { shouldFocus: false })
            setIngredientId('')
          }}>Tərkibə əlavə et</Button>
        </div>
        {fields.length === 0 && <p className="qb-admin-muted">Tərkib siyahısı boşdur.</p>}
        {fields.map((field, index) => {
          const ingredient = ingredients.find((item) => item.id === field.ingredientId)
          return (
            <fieldset className="qb-admin-ingredient" key={field.id}>
              <legend>{ingredient?.name ?? field.ingredientId}{ingredient?.isActive === false ? ' (deaktiv)' : ''}</legend>
              <input type="hidden" {...register(`ingredients.${index}.ingredientId`)} />
              <div className="qb-admin-actions">
                {ingredientOptions.map(({ key, label }) => (
                  <label className="qb-admin-check" key={key}>
                    <input type="checkbox" {...register(`ingredients.${index}.${key}`, {
                      onChange: (event) => {
                        if (key === 'isRequired' && event.target.checked) {
                          setValue(`ingredients.${index}.isDefault`, true)
                          setValue(`ingredients.${index}.canRemove`, false)
                        }
                      },
                    })} />{label}
                  </label>
                ))}
              </div>
              {errors.ingredients?.[index]?.isRequired?.message && <p className="qb-admin-error" role="alert">
                {errors.ingredients[index]?.isRequired?.message}
              </p>}
              <div className="qb-admin-form-grid">
                {ingredientPrices.map(({ key, label }) => (
                  <Field key={key} label={label} error={errors.ingredients?.[index]?.[key]?.message}>
                    <input type="number" min="0" step="0.01" className="input"
                      {...register(`ingredients.${index}.${key}`, { valueAsNumber: true })} />
                  </Field>
                ))}
              </div>
              <Button type="button" variant="ghost" disabled={isSubmitting} onClick={() => remove(index)}>
                Tərkibdən çıxar
              </Button>
            </fieldset>
          )
        })}
      </section>
      {actionError && <p className="qb-admin-error" role="alert">{actionError}</p>}
      <div className="qb-admin-actions qb-admin-actions-end">
        <Button type="submit" disabled={isSubmitting || categories.length === 0}>{isSubmitting ? 'Saxlanılır…' : 'Saxla'}</Button>
      </div>
    </form>
  )
}

export function AdminProductForm() {
  const { id } = useParams<{ id: string }>()
  const userId = useAdminUserId()
  const categories = useQuery({
    queryKey: adminKeys.categories(userId),
    enabled: !!userId,
    queryFn: ({ signal }) => categoriesApi.list(signal),
  })
  const ingredients = useQuery({
    queryKey: adminKeys.ingredients(userId),
    enabled: !!userId,
    queryFn: ({ signal }) => ingredientsApi.list(signal),
  })
  const product = useQuery({
    queryKey: adminKeys.product(userId, id),
    enabled: !!userId && !!id,
    queryFn: id ? ({ signal }) => productsApi.get(id, signal) : skipToken,
  })
  const pending = categories.isPending || ingredients.isPending || (!!id && product.isPending)
  const error = categories.error ?? ingredients.error ?? product.error

  return (
    <section className="qb-admin-section">
      <AdminHeading title={id ? 'Məhsulu redaktə et' : 'Yeni məhsul'}
        action={<Link className="qb-admin-text-link" to="/admin/products">Məhsullara qayıt</Link>} />
      {pending && <AdminLoading />}
      {error && <AdminError error={apiError(error)} reload={() => {
        if (categories.isError) void categories.refetch()
        if (ingredients.isError) void ingredients.refetch()
        if (product.isError) void product.refetch()
      }} />}
      {categories.data && ingredients.data && (!id || product.data) && <ProductEditor
        key={id ?? 'new'}
        data={{ categories: categories.data, ingredients: ingredients.data, product: product.data }} />}
    </section>
  )
}
