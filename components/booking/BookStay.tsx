'use client'

import { Suspense, useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { track } from '@/lib/analytics'
import { isDate, readableDate, todayAtHouse } from '@/lib/dates'
import { whatsappLink } from '@/lib/site-config'
import { ROOMS, rupees } from '@/content/rooms'

const EXTRAS = [
  { id: 'stargazing', name: 'Guided stargazing session', price: 500 },
  { id: 'walk', name: 'Two-hour kathkuni walk with a village elder', price: 600 },
  { id: 'siddu', name: 'Fresh siddu and walnut ghee tasting', price: 400 },
  { id: 'shuttle', name: 'Jeep transfer from Naggar Castle', price: 800 },
]

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export function BookStay() {
  const [roomId, setRoomId] = useState<string>('home')
  const [arrival, setArrival] = useState('')
  const [today, setToday] = useState('')
  const [wantNights, setNights] = useState(2)
  const [wantGuests, setGuests] = useState(2)
  const [extras, setExtras] = useState<string[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const applyAsked = useCallback((askedRoom: string | null, askedDate: string | null) => {
    if (ROOMS.some((r) => r.id === askedRoom)) setRoomId(askedRoom as string)
    const now = todayAtHouse()
    setToday(now)
    setArrival((was) => (isDate(askedDate) && askedDate >= now ? askedDate : was || now))
  }, [])

  const room = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0]
  // The room decides the limits, so switching rooms can never leave an impossible stay.
  const nights = Math.max(room.minNights, wantNights)
  const guests = Math.min(room.maxGuests, wantGuests)
  const chosen = EXTRAS.filter((e) => extras.includes(e.id))
  const stay = room.rate * nights * (room.perGuest ? guests : 1)
  const total = stay + chosen.reduce((sum, e) => sum + e.price, 0)

  const send = (e: FormEvent) => {
    e.preventDefault()
    const message = [
      'Hello House of Hulda,',
      '',
      'I would like to reserve:',
      `• Stay: ${room.name}`,
      `• Arrival: ${readableDate(arrival)}`,
      `• Nights: ${nights}`,
      `• Guests: ${guests}`,
      ...(chosen.length ? [`• Extras: ${chosen.map((x) => x.name).join(', ')}`] : []),
      `• Estimated total: ${rupees(total)}`,
      '',
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      '',
      'Is this available?',
    ].join('\n')
    track('whatsapp_click', { source: 'book' })
    const url = whatsappLink(message)
    // Browsers inside other apps can refuse a new tab. Then go there in this one.
    if (!window.open(url, '_blank')) window.location.href = url
  }

  return (
    <form onSubmit={send} className="mx-auto max-w-6xl px-6 pt-8 md:px-10 md:pt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-16">
      <Suspense fallback={null}>
        <AskedInUrl onAsked={applyAsked} />
      </Suspense>
      <div>
        <h1 className="display-2">
          Reserve <em>your stay.</em>
        </h1>
        <p className="lede mt-4 max-w-[34rem]">
          Choose a room and your dates. The host replies on WhatsApp to confirm, and you pay nothing now.
        </p>

        <Group title="Where you’ll sleep">
          <div className="grid gap-3 sm:grid-cols-2">
            {ROOMS.map((r) => (
              <label
                key={r.id}
                className="book-choice flex cursor-pointer items-stretch overflow-hidden rounded-2xl sm:flex-col"
              >
                <input type="radio" name="room" value={r.id} checked={r.id === room.id} onChange={() => setRoomId(r.id)} className="sr-only" />
                <span className="relative w-28 shrink-0 sm:h-44 sm:w-full">
                  <Image src={r.image} alt="" fill sizes="(min-width: 640px) 24rem, 7rem" className="object-cover" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col p-4">
                  <span className="font-display text-[1.4rem] leading-tight">{r.name}</span>
                  <span className="mt-1 text-[0.875rem] leading-snug text-cream/70">{r.meta}</span>
                  <span className="mt-2 text-[0.9375rem] font-semibold text-amber-300">
                    {rupees(r.rate)} <span className="font-normal text-cream/70">{r.unit}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          <div className="mt-6" aria-live="polite">
            <p className="max-w-[38rem] text-[1rem] leading-relaxed text-cream/85">{room.description}</p>
            <ul className="mt-4 grid gap-x-8 gap-y-2 text-[0.9375rem] text-cream/75 sm:grid-cols-2">
              {room.includes.map((line) => (
                <li key={line} className="flex gap-3">
                  <Tick />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </Group>

        <Group title="When">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
            <Field label="Arrival" className="col-span-2 sm:col-span-1">
              <input type="date" required min={today} value={arrival} onChange={(e) => setArrival(e.target.value)} className="book-input" />
            </Field>
            <Stepper label="Nights" value={nights} min={room.minNights} max={60} onChange={setNights} />
            <Stepper label="Guests" value={guests} min={1} max={room.maxGuests} onChange={setGuests} />
          </div>
          {room.minNights > 1 && (
            <p className="mt-4 text-[0.875rem] text-cream/70">
              {room.name} is for {room.minNights} nights or more.
            </p>
          )}
        </Group>

        <Group title="Add to your stay">
          <div className="divide-y divide-cream/10 border-y border-cream/10">
            {EXTRAS.map((x) => (
              <label key={x.id} className="book-extra flex min-h-14 cursor-pointer items-center gap-4 py-3">
                <input
                  type="checkbox"
                  checked={extras.includes(x.id)}
                  onChange={(e) => setExtras((was) => (e.target.checked ? [...was, x.id] : was.filter((id) => id !== x.id)))}
                  className="sr-only"
                />
                <span className="book-box" aria-hidden="true">
                  <Tick />
                </span>
                <span className="flex-1 text-[1rem] leading-snug">{x.name}</span>
                <span className="text-[0.9375rem] text-amber-300">{rupees(x.price)}</span>
              </label>
            ))}
          </div>
        </Group>

        <Group title="Who should we expect?">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name">
              <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="book-input" />
            </Field>
            <Field label="WhatsApp number">
              <input
                type="tel"
                required
                autoComplete="tel"
                pattern="[0-9+\(\) \-]{8,20}"
                title="A phone number, with the country code if it is not Indian"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="book-input"
              />
            </Field>
          </div>
        </Group>
      </div>

      <aside className="mt-12 pb-10 lg:sticky lg:top-24 lg:mt-0 lg:self-start lg:pb-16">
        <div className="lg:rounded-2xl lg:border lg:border-cream/15 lg:bg-cream/[0.04] lg:p-7">
          <h2 className="font-display text-[1.75rem] leading-tight">{room.name}</h2>
          <p className="mt-1 text-[0.9375rem] text-cream/75">{arrival ? `From ${readableDate(arrival)}` : '\u00a0'}</p>
          <dl className="mt-5 space-y-3 border-t border-cream/15 pt-5 text-[0.9375rem]">
            <Line
              label={`${plural(nights, 'night')}${room.perGuest ? `, ${plural(guests, 'guest')}` : ''}`}
              value={rupees(stay)}
            />
            {chosen.map((x) => (
              <Line key={x.id} label={x.name} value={rupees(x.price)} />
            ))}
          </dl>
          <div className="mt-5 flex items-baseline justify-between border-t border-cream/15 pt-5">
            <span className="text-[0.9375rem] text-cream/75">Estimated total</span>
            <span className="text-[1.625rem] font-semibold leading-none text-amber-300">{rupees(total)}</span>
          </div>
          <p className="mt-3 text-[0.875rem] text-cream/70">Breakfast and taxes included.</p>
          <button type="submit" className="btn btn-lamp mt-6 !hidden w-full lg:!inline-flex">
            Ask on WhatsApp
          </button>
        </div>
      </aside>

      <div className="book-bar sticky bottom-0 z-10 -mx-6 flex items-center justify-between gap-4 px-6 md:-mx-10 md:px-10 lg:hidden">
        <p className="leading-tight">
          <span className="block text-[1.125rem] font-semibold">{rupees(total)}</span>
          <span className="text-[0.8125rem] text-cream/75">
            {plural(nights, 'night')}, {plural(guests, 'guest')}
          </span>
        </p>
        <button type="submit" className="btn btn-lamp !px-6">
          Ask on WhatsApp
        </button>
      </div>
    </form>
  )
}

/**
 * Reads ?room= and ?date=. It sits alone behind Suspense because useSearchParams
 * drops everything up to the nearest boundary from the static HTML; around the
 * whole form, that left search engines an empty page.
 */
function AskedInUrl({ onAsked }: { onAsked: (room: string | null, date: string | null) => void }) {
  const params = useSearchParams()
  useEffect(() => onAsked(params.get('room'), params.get('date')), [params, onAsked])
  return null
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 md:mt-14">
      <h2 className="mb-5 font-display text-[1.75rem] leading-tight">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-2 block text-[0.875rem] text-cream/75">{label}</span>
      {children}
    </label>
  )
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div role="group" aria-label={label}>
      <span className="mb-2 block text-[0.875rem] text-cream/75">{label}</span>
      <div className="book-input flex items-center justify-between !px-1">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="book-step">
          −
        </button>
        <span aria-live="polite" className="tabular-nums">
          {value}
        </span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="book-step">
          +
        </button>
      </div>
    </div>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6">
      <dt className="text-cream/75">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 h-3.5 w-3.5 shrink-0 text-amber-300" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 8.5 3.5 3.5L13 4.5" />
    </svg>
  )
}
