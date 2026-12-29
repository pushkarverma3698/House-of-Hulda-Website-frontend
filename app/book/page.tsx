import type { Metadata } from 'next'
import Link from 'next/link'
import { BookStay } from '@/components/booking/BookStay'

export const metadata: Metadata = {
  title: 'Reserve Your Stay in Naggar',
  description:
    'Reserve a room, the attic loft or the whole house at House of Hulda in Rumsu, above Naggar. Choose your dates and the host confirms on WhatsApp.',
  alternates: { canonical: '/book' },
  openGraph: {
    title: 'Reserve Your Stay in Naggar | House of Hulda Manali',
    description: 'Rooms, the attic loft or the whole kathkuni house, booked direct with the host.',
    url: '/book',
    images: [{ url: '/images/arrival-golden-hour.jpg', alt: 'House of Hulda at golden hour' }],
  },
}

export default function BookPage() {
  return (
    <main className="min-h-svh bg-[#101416] text-[#f7f1e6]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-[calc(1.25rem_+_env(safe-area-inset-top))] md:px-10">
        <Link href="/" className="font-display text-[1.375rem] leading-[2.75rem]">
          House of Hulda
        </Link>
        <Link href="/stay" className="btn-text">
          See the rooms
        </Link>
      </header>
      <BookStay />
    </main>
  )
}
