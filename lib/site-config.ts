/**
 * SINGLE SOURCE OF TRUTH for all real business values.
 *
 * ⚠️ FILL THE VALUES MARKED `// TODO[launch]` BEFORE GOING LIVE. Every component,
 * the JSON-LD schema, the enquiry flow, and the footer read from here — so you
 * change a phone number or host name in ONE place, never hunt through the code.
 *
 * Phone format rules:
 *  - `whatsappNumber`  → digits only, with country code, NO "+" or spaces
 *                        (this is what wa.me/<number> needs). e.g. "919418000000"
 *  - `phoneDisplay`    → pretty version shown to humans. e.g. "+91 94180 00000"
 *  - schema.ts telephone uses E.164 → "+919418000000"
 */

export const BUSINESS = {
  name: "House of Hulda Manali",
  legalName: "House of Hulda Manali",

  whatsappNumber: "918284008838",
  phoneDisplay: "+91 82840 08838",
  email: "houseofhuldamanali@gmail.com",

  // Hosts are referred to by the house voice until real names are confirmed.
  hostNames: "The House of Hulda family",
  chefName: "our kitchen",

  // www, because the bare domain only forwards its home page: every deeper path on it 404s.
  url: "https://www.houseofhuldamanali.com",

  address: {
    line: "Rumsu, Naggar",
    locality: "Naggar",
    region: "Himachal Pradesh",
    country: "IN",
    postalCode: "175130",
  },
  // Exact coordinates for Rumsu, Naggar at 2,180m elevation
  geo: { lat: 32.1198, lng: 77.1731 },

  mapsUrl:
    "https://www.google.com/maps/place/House+Of+Hulda+Manali/@32.1198,77.1731,17z",

  social: {
    instagram: "https://www.instagram.com/houseofhuldamanali/",
  },
} as const;

/** Pretty wa.me deep-link with an optional prefilled message. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${BUSINESS.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
