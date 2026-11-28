import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { categoriesApi } from '@/features/categories/api'
import { ingredientsApi } from '@/features/ingredients/api'
import { Button, Field, Modal, State } from '@/components/ui/primitives'
import { apiError } from '@/lib/api'
import { adminKeys, useAdminUserId, useInvalidateCatalog } from './admin-queries'
import { ActiveBadge, AdminError, AdminHeading, AdminLoading } from './AdminShared'

interface CatalogFields {
  name: string
  isActive: boolean
}

interface CatalogItem extends CatalogFields {
  id: string
}

interface CatalogConfig {
  kind: 'categories' | 'ingredients'
  title: string
  singular: string
  maxLength: number
  api: {
    list: (signal?: AbortSignal) => Promise<CatalogItem[]>
    create: (body: CatalogFields) => Promise<CatalogItem>
    update: (id: string, body: CatalogFields) => Promise<CatalogItem>
    remove: (id: string) => Promise<void>
  }
}

function Catalog({ config }: { config: CatalogConfig }) {
  const { title, singular, maxLength, api } = config
  const userId = useAdminUserId()
  const invalidateCatalog = useInvalidateCatalog()
  const resource = useQuery({
    queryKey: adminKeys[config.kind](userId),
    enabled: !!userId,
    queryFn: ({ signal }) => api.list(signal),
  })
  const [editor, setEditor] = useState<CatalogItem | 'new' | null>(null)
  const [deletion, setDeletion] = useState<CatalogItem | null>(null)
  const [actionError, setActionError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const { register, reset, handleSubmit, setError, formState } = useForm<CatalogFields>()
  const { errors, isSubmitting } = formState

  function openEditor(item: CatalogItem | 'new') {
    setActionError('')
    reset(item === 'new' ? { name: '', isActive: true } : { name: item.name, isActive: item.isActive })
    setEditor(item)
  }

  const submit = handleSubmit(async (values) => {
    if (!editor) return
    const name = z.string().trim().min(1, 'Adı daxil edin.').max(maxLength, 'Ad çox uzundur.').safeParse(values.name)
    if (!name.success) {
      setError('name', { message: name.error.issues[0]?.message })
      return
    }

    setActionError('')
    try {
      const body = { name: name.data, isActive: values.isActive }
      if (editor === 'new') await api.create(body)
      else await api.update(editor.id, body)
      setEditor(null)
      invalidateCatalog()
    } catch (error) {
      setActionError(apiError(error))
    }
  })

  async function remove() {
    if (!deletion || deleting) return
    setDeleting(true)
    setActionError('')
    try {
      await api.remove(deletion.id)
      setDeletion(null)
      invalidateCatalog()
    } catch (error) {
      setActionError(apiError(error))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="qb-admin-section">
      <AdminHeading title={title}
        action={<Button type="button" onClick={() => openEditor('new')}>Əlavə et</Button>} />
      {resource.isPending && <AdminLoading />}
      {resource.error && <AdminError error={apiError(resource.error)} reload={() => void resource.refetch()} />}
      {resource.data?.length === 0 && <State title="Siyahı boşdur" />}
      {!!resource.data?.length && (
        <div className="panel qb-admin-table-wrap">
          <table className="qb-admin-table">
            <thead><tr><th scope="col">Ad</th><th scope="col">Vəziyyət</th><th scope="col">Əməliyyatlar</th></tr></thead>
            <tbody>{resource.data.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td><ActiveBadge active={item.isActive} /></td>
                <td><div className="qb-admin-actions">
                  <Button type="button" variant="secondary" onClick={() => openEditor(item)}>Redaktə et</Button>
                  {item.isActive && <Button type="button" variant="ghost" onClick={() => {
                    setActionError('')
                    setDeletion(item)
                  }}>Deaktiv et</Button>}
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <Modal open={editor !== null} title={editor === 'new' ? 'Yeni ' + singular : 'Redaktə'}
        onOpenChange={(open) => { if (!open && !isSubmitting) setEditor(null) }}>
        <form className="qb-admin-section" onSubmit={submit} noValidate>
          <Field label="Ad" error={errors.name?.message}>
            <input className="input" maxLength={maxLength} {...register('name')} />
          </Field>
          <label className="qb-admin-check"><input type="checkbox" {...register('isActive')} /> Aktiv</label>
          {actionError && <p className="qb-admin-error" role="alert">{actionError}</p>}
          <div className="qb-admin-actions qb-admin-actions-end">
            <Button type="button" variant="secondary" disabled={isSubmitting} onClick={() => setEditor(null)}>Geri</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saxlanılır…' : 'Saxla'}</Button>
          </div>
        </form>
      </Modal>
      <Modal open={deletion !== null} title="Deaktiv et"
        onOpenChange={(open) => { if (!open && !deleting) setDeletion(null) }}>
        <div className="qb-admin-section">
          <p>{deletion?.name} deaktiv edilsin?</p>
          {actionError && <p className="qb-admin-error" role="alert">{actionError}</p>}
          <div className="qb-admin-actions qb-admin-actions-end">
            <Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeletion(null)}>Geri</Button>
            <Button type="button" variant="danger" disabled={deleting} onClick={() => void remove()}>Deaktiv et</Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}

const categoryConfig: CatalogConfig = { kind: 'categories', title: 'Kateqoriyalar', singular: 'kateqoriya', maxLength: 100, api: categoriesApi }
const ingredientConfig: CatalogConfig = { kind: 'ingredients', title: 'İnqrediyentlər', singular: 'inqrediyent', maxLength: 120, api: ingredientsApi }

export function AdminCategories() {
  return <Catalog config={categoryConfig} />
}

export function AdminIngredients() {
  return <Catalog config={ingredientConfig} />
}
