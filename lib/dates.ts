const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000

/** Today at the house, YYYY-MM-DD. */
export const todayAtHouse = () => new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10)

/** A real calendar date in YYYY-MM-DD, and nothing else. */
export function isDate(s: string | null | undefined): s is string {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s)
}

/** "Thu 7 Jan 2027" */
export const readableDate = (iso: string) =>
  isDate(iso)
    ? new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
    : iso
