/**
 * What can be booked and what it costs. The booking form, the stay page, the FAQ,
 * the structured data and /llms.txt all read this, so a guest, Google and an AI
 * assistant can never be told different prices.
 */
export type RoomId = 'home' | 'room' | 'loft' | 'residency'

export interface Room {
  id: RoomId
  name: string
  meta: string
  rate: number
  unit: string
  perGuest?: boolean
  minNights: number
  maxGuests: number
  image: string
  description: string
  includes: string[]
}

export const ROOMS: Room[] = [
  {
    id: 'home',
    name: 'The Whole House',
    meta: 'Up to 6 guests, 3 bedrooms, 2 baths',
    rate: 9000,
    unit: 'a night',
    minNights: 2,
    maxGuests: 6,
    image: '/images/arrival-golden-hour.jpg',
    description: 'The whole kathkuni house and its grounds, for a family or a group of friends. Nobody else is staying.',
    includes: ['Himachali breakfast', 'Attic café and wood stove', 'Bonfire in the orchard', 'Help from the host and cook'],
  },
  {
    id: 'room',
    name: 'The Kathkuni Room',
    meta: '2 guests, king bed, own bath',
    rate: 2800,
    unit: 'a night',
    minNights: 1,
    maxGuests: 2,
    image: '/images/room-lantern.jpg',
    description: 'Mud-plastered walls, deodar beams and hand-woven wool on the bed. The window looks over Rumsu.',
    includes: ['Himachali breakfast', 'Hot water', 'Valley and pine forest view', 'Attic café and library by day'],
  },
  {
    id: 'loft',
    name: 'The Attic Loft',
    meta: '1 or 2 guests, shared bath',
    rate: 900,
    unit: 'a guest, a night',
    perGuest: true,
    minNights: 1,
    maxGuests: 2,
    image: '/images/cafe-attic.jpg',
    description: 'A bed under the deodar rafters, in the café at the top of the house. Good for a walker travelling alone.',
    includes: ['Tea and a light breakfast', 'Skylight over the bed', 'Wifi', 'Shared bonfire'],
  },
  {
    id: 'residency',
    name: 'Creative Residency',
    meta: '1 or 2 guests, desk, 5 nights or more',
    rate: 2400,
    unit: 'a night',
    minNights: 5,
    maxGuests: 2,
    image: '/images/workation-desk.jpg',
    description: 'A private room with a solid timber desk, for people who came to finish something.',
    includes: ['Breakfast and dinner', 'Fibre internet with power backup', 'Tea and coffee all day', 'Quiet places to work in the orchard'],
  },
]

export const roomById = (id: RoomId): Room => ROOMS.find((r) => r.id === id) as Room

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`
