/**
 * Questions guests ask before booking. Each list is shown on its page and sent as
 * FAQ structured data by <Faq>, so the visible answer and the machine-readable one
 * are the same text. Lead every answer with the answer: assistants quote sentence one.
 */
import { roomById, rupees } from '@/content/rooms'

export interface FaqItem {
  q: string
  a: string
}

const home = roomById('home')
const room = roomById('room')
const loft = roomById('loft')
const residency = roomById('residency')

export const STAY_FAQ: FaqItem[] = [
  {
    q: 'How much does it cost to stay at House of Hulda?',
    a: `A private room for two is ${rupees(room.rate)} a night, a bed in the attic loft is ${rupees(loft.rate)} per guest a night, and the whole house for up to ${home.maxGuests} guests is ${rupees(home.rate)} a night. Creative residencies of ${residency.minNights} nights or more are ${rupees(residency.rate)} a night. Breakfast and taxes are included.`,
  },
  {
    q: 'Is House of Hulda a private home or a shared stay?',
    a: 'Both. You can book a private kathkuni room, a bed in the shared attic loft, or the whole house for your group.',
  },
  {
    q: 'Can a family or group book the whole house?',
    a: `Yes. The whole house sleeps up to ${home.maxGuests} guests in 3 bedrooms with 2 bathrooms, with a minimum of ${home.minNights} nights. Nobody else stays while you are here.`,
  },
  {
    q: 'Is food available?',
    a: 'Yes. Breakfast is included with every stay, and our kitchen cooks Himachali meals such as siddu, rajma and red rice. Tell us about dietary needs when you book.',
  },
  {
    q: 'Is the WiFi good enough for remote work?',
    a: 'Yes. The house has fibre broadband with power backup, and there is a room with a proper timber desk. If your work depends on a certain speed, message us and we will send a current speed test.',
  },
  {
    q: 'How far is House of Hulda from Manali?',
    a: 'About 22 km, roughly 45 minutes to an hour by road. The house is in Rumsu, the village just above Naggar, on the quieter left bank of the Beas.',
  },
  {
    q: 'How do I book?',
    a: 'Choose a room and dates on our booking page and send the request on WhatsApp. The host replies to confirm, and you pay nothing at that point.',
  },
]

export const NAGGAR_FAQ: FaqItem[] = [
  {
    q: 'Where is Naggar and how far is it from Manali?',
    a: 'Naggar is a village on the left bank of the Beas in the Kullu valley, Himachal Pradesh, about 22 km south of Manali. The drive takes 45 minutes to an hour.',
  },
  {
    q: 'How do I reach Naggar from Delhi or Chandigarh?',
    a: 'Take an overnight Manali-bound bus and get down at Patlikuhl, then a taxi for the short climb to Naggar. By air, fly to Bhuntar (Kullu–Manali) airport, about 35 km away, and allow 1 to 1.5 hours by taxi.',
  },
  {
    q: 'What is Naggar famous for?',
    a: 'Naggar is known for its castle, built around 1460 in stone and timber, the home and gallery of the painter Nicholas Roerich, old wooden temples, apple orchards and the trek to Chandrakhani Pass (3,660 m). It was once the capital of the Kullu kingdom.',
  },
  {
    q: 'What is the best time to visit Naggar?',
    a: 'April to June for blossom and mild days, September to November for clear skies and the end of the apple harvest, and December to February for a chance of snow. July and August are green but wet, and hill roads can close.',
  },
  {
    q: 'How many days do you need in Naggar?',
    a: 'Two nights cover the castle, the Roerich gallery and the temples at an easy pace. Stay three or four to add a waterfall walk, a day in the orchards or a trek above Rumsu.',
  },
  {
    q: 'Is it better to stay in Naggar or Manali?',
    a: 'Stay in Naggar for quiet, old houses and forest walks, and in Manali for nightlife, shopping and quick access to Solang and Atal Tunnel. Naggar is close enough to see Manali on a day trip.',
  },
  {
    q: 'When is the Roerich gallery open?',
    a: 'It is generally open in the daytime and closed on Mondays. Hours change with the season, so check on the day you plan to go; we can tell you if you are staying with us.',
  },
]

export const CAFE_FAQ: FaqItem[] = [
  {
    q: 'Can I visit the café without staying at the house?',
    a: 'Yes, the café is open to day visitors. Meals are cooked to order in a home kitchen, so message us on WhatsApp before you come up.',
  },
  {
    q: 'What Himachali dishes can I try?',
    a: 'Siddu, a steamed bread with a walnut or poppy-seed filling served with ghee, is the one to try first. The thali comes with rajma, black dal, red rice and seasonal greens.',
  },
  {
    q: 'Do you cook vegetarian and other special diets?',
    a: 'The food is vegetarian by default. Tell us in advance about allergies or other diets, or if you would like meat, and we will say what we can do.',
  },
  {
    q: 'Where is the café?',
    a: 'In the attic of House of Hulda in Rumsu, the village above Naggar, about 22 km from Manali.',
  },
]
