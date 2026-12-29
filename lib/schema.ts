/**
 * JSON-LD for the REAL product: a kathkuni heritage homestay AND a daytime café.
 * The @graph goes on every page from the root layout; FAQs belong to the page that
 * shows them (see <Faq>). State only what a guest could check: no ratings until
 * they come from real reviews, and none of our own numbers dressed up as awards.
 * NAP must match the Google Business Profile byte-for-byte at launch.
 * Real values live in ONE place — lib/site-config.ts — and flow in here.
 */
import { BUSINESS } from "@/lib/site-config";
import { ROOMS } from "@/content/rooms";

export const SITE = {
  name: BUSINESS.name,
  legalName: BUSINESS.legalName,
  description:
    "A kathkuni stone-and-deodar homestay in Rumsu, above Naggar, 22 km from Manali. Private rooms, an attic loft or the whole house, with Himachali home cooking. Book direct.",
  url: BUSINESS.url,
  // E.164 form derived from the single source of truth.
  telephone: `+${BUSINESS.whatsappNumber}`,
  email: BUSINESS.email,
  address: {
    locality: BUSINESS.address.locality,
    region: BUSINESS.address.region,
    country: BUSINESS.address.country,
    postalCode: BUSINESS.address.postalCode,
  },
  geo: BUSINESS.geo,
  // ₹₹ = mid-range — accurate (private rooms + budget attic), avoids scaring budget search.
  priceRange: "₹₹",
} as const;

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: BUSINESS.address.line,
  addressLocality: SITE.address.locality,
  addressRegion: SITE.address.region,
  postalCode: SITE.address.postalCode,
  addressCountry: SITE.address.country,
};

const geoCoordinates = {
  "@type": "GeoCoordinates",
  latitude: SITE.geo.lat,
  longitude: SITE.geo.lng,
  elevation: 2180,
};

const sameAs = [BUSINESS.social.instagram, BUSINESS.mapsUrl];

const roomOffers = ROOMS.map((room) => ({
  "@type": "Offer",
  url: `${SITE.url}/book?room=${room.id}`,
  priceCurrency: "INR",
  price: room.rate,
  priceSpecification: {
    "@type": "UnitPriceSpecification",
    price: room.rate,
    priceCurrency: "INR",
    unitText: room.perGuest ? "per guest per night" : "per night",
  },
  eligibleDuration: { "@type": "QuantitativeValue", minValue: room.minNights, unitCode: "DAY" },
  itemOffered: {
    "@type": room.id === "home" ? "House" : "HotelRoom",
    name: room.name,
    description: room.description,
    image: `${SITE.url}${room.image}`,
    occupancy: { "@type": "QuantitativeValue", maxValue: room.maxGuests },
  },
}));

export function lodgingBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        alternateName: "House of Hulda",
        inLanguage: "en-IN",
        publisher: { "@id": `${SITE.url}/#lodging` },
      },
      {
        "@type": "BedAndBreakfast",
        "@id": `${SITE.url}/#lodging`,
        name: SITE.name,
        alternateName: "House of Hulda",
        description: SITE.description,
        url: SITE.url,
        logo: `${SITE.url}/icon-512.png`,
        image: [
          `${SITE.url}/images/arrival-golden-hour.jpg`,
          `${SITE.url}/images/room-morning.jpg`,
          `${SITE.url}/images/cafe-attic.jpg`,
        ],
        telephone: SITE.telephone,
        email: SITE.email,
        priceRange: SITE.priceRange,
        currenciesAccepted: "INR",
        numberOfRooms: 3,
        address: postalAddress,
        geo: geoCoordinates,
        hasMap: BUSINESS.mapsUrl,
        sameAs,
        makesOffer: roomOffers,
        potentialAction: {
          "@type": "ReserveAction",
          target: `${SITE.url}/book`,
          result: { "@type": "LodgingReservation", name: "Stay at House of Hulda" },
        },
        amenityFeature: [
          "Breakfast included",
          "Fibre WiFi",
          "Attic café",
          "Apple orchard",
          "Bonfire",
          "Valley and mountain views",
          "Whole-house booking",
        ].map((name) => ({
          "@type": "LocationFeatureSpecification",
          name,
          value: true,
        })),
      },
      {
        "@type": "CafeOrCoffeeShop",
        "@id": `${SITE.url}/#cafe`,
        name: "House of Hulda Café",
        servesCuisine: "Himachali",
        url: `${SITE.url}/cafe`,
        image: `${SITE.url}/images/cafe-attic.jpg`,
        telephone: SITE.telephone,
        priceRange: "₹",
        address: postalAddress,
        geo: geoCoordinates,
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE.url}${item.url}`,
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: {
        "@type": "Answer",
        text: a,
      },
    })),
  };
}

export interface BlogPostingSchemaProps {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  keywords?: string;
  wordCount?: number;
  image?: string;
}

export function blogPostingJsonLd({
  slug,
  title,
  description,
  datePublished,
  dateModified,
  keywords,
  wordCount,
  image,
}: BlogPostingSchemaProps) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: datePublished || undefined,
    dateModified: dateModified || datePublished || undefined,
    inLanguage: "en-IN",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE.url}/blog/${slug}`,
    },
    image: image || `${SITE.url}/og.jpg`,
    keywords,
    wordCount,
    author: { "@type": "Organization", "@id": `${SITE.url}/#lodging`, name: SITE.name, url: SITE.url },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE.url}/#lodging`,
      name: SITE.name,
      url: SITE.url,
      logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png`, width: 512, height: 512 },
      sameAs,
    },
  };
}
