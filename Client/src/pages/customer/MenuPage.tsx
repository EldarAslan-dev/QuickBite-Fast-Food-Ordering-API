import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Spinner, State } from '@/components/ui/primitives'
import { ProductCard } from '@/features/menu/ProductCard'
import { useCategories, useProducts } from '@/features/menu/menu.api'
import { apiError } from '@/lib/api'

export function MenuPage() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const categoryId = params.get('categoryId') ?? undefined
  const categories = useCategories()
  const products = useProducts(categoryId)
  const searchText = search.trim().toLocaleLowerCase('az')
  const visibleProducts = products.data?.filter((product) =>
    (product.name + ' ' + (product.description ?? '')).toLocaleLowerCase('az').includes(searchText),
  )

  function chooseCategory(id?: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (id) next.set('categoryId', id)
      else next.delete('categoryId')
      return next
    })
  }

  const failure = categories.isError ? categories : products.isError ? products : undefined

  return (
    <section className="shell qb-page">
      <header className="qb-page-heading">
        <h1>Menyu</h1>
        <p>Sevdiyiniz yeməyi seçin və tərkibini zövqünüzə uyğun dəyişin.</p>
      </header>
      <div className="qb-menu-tools">
        <nav aria-label="Menyu kateqoriyaları" className="qb-filters">
          <button type="button" aria-pressed={!categoryId} onClick={() => chooseCategory()}>Hamısı</button>
          {categories.data?.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={categoryId === category.id}
              onClick={() => chooseCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </nav>
        <input className="input qb-search" type="search" aria-label="Menyuda axtar" placeholder="Menyuda axtar…" value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>
      {failure ? (
        <State title="Menyu yüklənmədi" description={apiError(failure.error)} action={<Button onClick={() => void failure.refetch()}>Yenidən yoxla</Button>} />
      ) : products.isPending || categories.isPending ? (
        <div role="status" className="qb-loading"><Spinner /><span>Menyu yüklənir…</span></div>
      ) : visibleProducts?.length ? (
        <div className="qb-product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <State title="Məhsul tapılmadı" description="Başqa kateqoriya seçin və ya axtarışı dəyişin." />
      )}
    </section>
  )
}
