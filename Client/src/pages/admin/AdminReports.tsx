import { useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { reportsApi } from '@/features/reports/api'
import type { SalesReport } from '@/features/reports/api'
import { Button, State } from '@/components/ui/primitives'
import { money } from '@/lib/utils'
import { apiError } from '@/lib/api'
import { dateParams, recentDates } from './admin-data'
import { adminKeys, useAdminUserId } from './admin-queries'
import type { DateRange } from './admin-data'
import { AdminError, AdminHeading, AdminLoading, DateRangeFields } from './AdminShared'

const count = new Intl.NumberFormat('az-AZ')
const chartTooltipStyle = { background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--foreground)' }

function SalesMetrics({ report }: { report: SalesReport }) {
  const metrics = [
    ['Satış gəliri', money(report.totalRevenue)],
    ['Sifarişlər', count.format(report.totalOrders)],
    ['Tamamlanıb', count.format(report.completedOrders)],
    ['Aktiv', count.format(report.activeOrders)],
    ['Ləğv edilib', count.format(report.cancelledOrders)],
    ['Orta sifariş məbləği', money(report.averageOrderAmount)],
  ]
  return <dl className="qb-admin-metrics">{metrics.map(([label, value]) => (
    <div className="panel qb-admin-metric" key={label}><dt>{label}</dt><dd>{value}</dd></div>
  ))}</dl>
}

function SalesCharts({ report }: { report: SalesReport }) {
  const reduceMotion = useReducedMotion()
  const statuses = [
    { label: 'Aktiv', quantity: report.activeOrders },
    { label: 'Tamamlanıb', quantity: report.completedOrders },
    { label: 'Ləğv edilib', quantity: report.cancelledOrders },
  ]
  const products = report.topProducts.map((product, index) => ({ ...product, rank: String(index + 1) }))
  return (
    <div className="qb-admin-charts">
      <section className="panel qb-admin-card">
        <h2>Sifarişlərin vəziyyəti</h2>
        <div className="qb-admin-chart">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={statuses}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <YAxis width={34} allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <Tooltip contentStyle={chartTooltipStyle} itemStyle={{ color: 'var(--foreground)' }} />
              <Bar isAnimationActive={!reduceMotion} dataKey="quantity" name="Sifariş sayı" fill="var(--primary)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel qb-admin-card">
        <h2>Ən çox satılan məhsullar</h2>
        {products.length ? <>
          <div className="qb-admin-chart">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={products} layout="vertical">
                <CartesianGrid horizontal={false} stroke="var(--line)" />
                <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis type="category" dataKey="rank" width={26} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <Tooltip labelFormatter={(label) => products.find((product) => product.rank === String(label))?.productName ?? ''}
                  contentStyle={chartTooltipStyle} itemStyle={{ color: 'var(--foreground)' }} />
                <Bar isAnimationActive={!reduceMotion} dataKey="quantity" name="Satılan ədəd" fill="var(--primary)" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ol className="qb-admin-ranking">{products.map((product) => (
            <li key={product.productId}>{product.productName} <strong>{count.format(product.quantity)} ədəd</strong></li>
          ))}</ol>
        </> : <State title="Satış qeydi yoxdur" description="Bu tarixlərdə tamamlanmış sifarişlərdə məhsul satışı qeydə alınmayıb." />}
      </section>
    </div>
  )
}

function useSales(range: DateRange) {
  const userId = useAdminUserId()
  const filter = dateParams(range)
  return useQuery({
    queryKey: adminKeys.sales(userId, filter),
    enabled: !!userId,
    queryFn: ({ signal }) => reportsApi.sales(filter, signal),
  })
}

export function AdminOverview() {
  const [range] = useState(() => recentDates(7))
  const resource = useSales(range)
  return (
    <section className="qb-admin-section">
      <AdminHeading title="İdarəetmə icmalı" description="Bu gün daxil olmaqla son 7 təqvim günü · Bakı vaxtı"
        action={<Link className="btn qb-admin-link" to="/admin/reports">Hesabatlara bax</Link>} />
      {resource.isPending && <AdminLoading />}
      {resource.error && <AdminError error={apiError(resource.error)} reload={() => void resource.refetch()} />}
      {resource.data && <><SalesMetrics report={resource.data} /><SalesCharts report={resource.data} /></>}
    </section>
  )
}

export function AdminReports() {
  const [range, setRange] = useState<DateRange>(() => recentDates(30))
  const [draft, setDraft] = useState(range)
  const invalid = !!(draft.start && draft.end && draft.start > draft.end)
  const resource = useSales(range)

  return (
    <section className="qb-admin-section">
      <AdminHeading title="Satış hesabatları"
        description="Gəlir, orta məbləğ və məhsul satışı tamamlanmış sifarişlərdən hesablanır." />
      <form className="panel qb-admin-filters" onSubmit={(event) => {
        event.preventDefault()
        if (!invalid) {
          if (range.start === draft.start && range.end === draft.end) void resource.refetch()
          else setRange(draft)
        }
      }}>
        <DateRangeFields value={draft} onChange={setDraft} />
        <Button type="submit" disabled={invalid}>Tətbiq et</Button>
        {invalid && <p className="qb-admin-error" role="alert">Son tarix başlanğıc tarixindən əvvəl ola bilməz.</p>}
      </form>
      <p className="qb-admin-muted">Bakı vaxtı · {range.start || 'İlk qeyddən'} — {range.end || 'son qeydədək'}</p>
      {resource.isPending && <AdminLoading />}
      {resource.error && <AdminError error={apiError(resource.error)} reload={() => void resource.refetch()} />}
      {resource.data && <><SalesMetrics report={resource.data} /><SalesCharts report={resource.data} /></>}
    </section>
  )
}
