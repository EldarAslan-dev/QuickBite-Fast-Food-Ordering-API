import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { categoriesApi } from '@/features/categories/api'
import { productsApi } from '@/features/products/api'
import type { Product } from '@/features/products/api'
import { Button, Field, Modal, State } from '@/components/ui/primitives'
import { apiError } from '@/lib/api'
import { money } from '@/lib/utils'
import { adminKeys, useAdminUserId, useInvalidateCatalog } from './admin-queries'
import { ActiveBadge, AdminError, AdminHeading, AdminLoading } from './AdminShared'

export function AdminProducts() {
  const [categoryId, setCategoryId] = useState('')
  const [search, setSearch] = useState('')
  const [pending, setPending] = useState<Product | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')
  const userId = useAdminUserId()
  const invalidateCatalog = useInvalidateCatalog()
  const categories = useQuery({
    queryKey: adminKeys.categories(userId),
    enabled: !!userId,
    queryFn: ({ signal }) => categoriesApi.list(signal),
  })
  const products = useQuery({
    queryKey: adminKeys.products(userId, categoryId || undefined),
    enabled: !!userId,
    queryFn: ({ signal }) => productsApi.list(categoryId || undefined, signal),
  })
  const categoryNames = new Map(categories.data?.map((category) => [category.id, category.name]))
  const query = search.trim().toLocaleLowerCase('az')
  const visible = products.data?.filter((product) => product.name.toLocaleLowerCase('az').includes(query))

  async function deactivate() {
    if (!pending || submitting) return
    setSubmitting(true)
    setActionError('')
    try {
      await productsApi.remove(pending.id)
      setPending(null)
      invalidateCatalog()
    } catch (error) {
      setActionError(apiError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="qb-admin-section">
      <AdminHeading title="Məhsullar" description="Menyu məhsullarını, qiymətləri və tərkibi idarə edin."
        action={<Link className="btn qb-admin-link" to="/admin/products/create">Yeni məhsul</Link>} />
      <div className="panel qb-admin-filters">
        <Field label="Məhsul axtar">
          <input className="input" type="search" value={search}
            onChange={(event) => setSearch(event.target.value)} />
        </Field>
        <Field label="Kateqoriya">
          <select className="input" value={categoryId} disabled={!categories.data}
            onChange={(event) => setCategoryId(event.target.value)}>
            <option value="">Bütün kateqoriyalar</option>
            {categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </Field>
      </div>
      {categories.error && <AdminError error={apiError(categories.error)} reload={() => void categories.refetch()} />}
      {products.isPending && <AdminLoading />}
      {products.error && <AdminError error={apiError(products.error)} reload={() => void products.refetch()} />}
      {visible?.length === 0 && <State title="Məhsul tapılmadı" />}
      {!!visible?.length && <div className="panel qb-admin-table-wrap">
        <table className="qb-admin-table">
          <thead>
            <tr><th scope="col">Məhsul</th><th scope="col">Kateqoriya</th><th scope="col">Qiymət</th>
              <th scope="col">Vəziyyət</th><th scope="col">Əməliyyatlar</th></tr>
          </thead>
          <tbody>{visible.map((product) => (
            <tr key={product.id}>
              <th scope="row">{product.name}</th>
              <td>{categoryNames.get(product.categoryId) ?? '—'}</td>
              <td>{money(product.basePrice)}</td>
              <td><ActiveBadge active={product.isActive} /></td>
              <td><div className="qb-admin-actions">
                <Link className="qb-admin-text-link" to={'/admin/products/' + product.id + '/edit'}>Redaktə et</Link>
                {product.isActive && <Button type="button" variant="ghost" onClick={() => {
                  setActionError('')
                  setPending(product)
                }}>Deaktiv et</Button>}
              </div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>}
      <Modal open={pending !== null} title="Məhsulu deaktiv et"
        onOpenChange={(open) => { if (!open && !submitting) setPending(null) }}>
        <div className="qb-admin-section">
          <p>{pending?.name} deaktiv edilsin?</p>
          {actionError && <p className="qb-admin-error" role="alert">{actionError}</p>}
          <div className="qb-admin-actions qb-admin-actions-end">
            <Button type="button" variant="secondary" disabled={submitting} onClick={() => setPending(null)}>Geri</Button>
            <Button type="button" variant="danger" disabled={submitting} onClick={() => void deactivate()}>Deaktiv et</Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
