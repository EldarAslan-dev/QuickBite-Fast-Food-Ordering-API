import type { ReactNode } from 'react'
import { Button, Field, Spinner, State } from '@/components/ui/primitives'
import type { DateRange } from './admin-data'

export function AdminHeading({ title, description, action }: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="qb-admin-heading">
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </div>
  )
}

export function AdminLoading() {
  return <div className="qb-admin-loading" role="status"><Spinner /> Yüklənir…</div>
}

export function AdminError({ error, reload }: { error: string; reload: () => void }) {
  return <State title="Məlumat yüklənmədi" description={error}
    action={<Button type="button" variant="secondary" onClick={reload}>Yenidən yoxla</Button>} />
}

export function DateRangeFields({ value, onChange }: {
  value: DateRange
  onChange: (value: DateRange) => void
}) {
  return (
    <>
      <Field label="Başlanğıc tarixi">
        <input type="date" className="input" value={value.start}
          onChange={(event) => onChange({ ...value, start: event.target.value })} />
      </Field>
      <Field label="Son tarix">
        <input type="date" className="input" value={value.end}
          onChange={(event) => onChange({ ...value, end: event.target.value })} />
      </Field>
    </>
  )
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <span className="qb-admin-badge" data-status={active ? 'Completed' : 'Cancelled'}>
    {active ? 'Aktiv' : 'Deaktiv'}
  </span>
}
