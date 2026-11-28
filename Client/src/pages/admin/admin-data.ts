export interface DateRange {
  start: string
  end: string
}

const dayInMs = 86_400_000
const bakuOffsetInMs = 4 * 3_600_000

export function recentDates(days: number): DateRange {
  const nowInBaku = Date.now() + bakuOffsetInMs
  return {
    start: new Date(nowInBaku - (days - 1) * dayInMs).toISOString().slice(0, 10),
    end: new Date(nowInBaku).toISOString().slice(0, 10),
  }
}

export function dateParams({ start, end }: DateRange) {
  return {
    from: start ? new Date(start + 'T00:00:00+04:00').toISOString() : undefined,
    to: end ? new Date(Date.parse(end + 'T00:00:00+04:00') + dayInMs).toISOString() : undefined,
  }
}
