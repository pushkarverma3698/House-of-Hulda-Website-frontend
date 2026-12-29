import { CAFE_FAQ, NAGGAR_FAQ, STAY_FAQ, type FaqItem } from "@/content/faqs";
import { ROOMS, rupees } from "@/content/rooms";
import { getAllPosts } from "@/lib/blog";
import { SITE } from "@/lib/schema";
import { BUSINESS } from "@/lib/site-config";

export const dynamic = "force-static";

const answers = (items: FaqItem[]) => items.map(({ q, a }) => `### ${q}\n${a}`).join("\n\n");

/** A plain-text summary for AI assistants (llmstxt.org), built from the same data as the pages. */
export function GET() {
  const text = `# ${SITE.name}

> ${SITE.description}

- Address: ${BUSINESS.address.line}, Kullu, ${SITE.address.region} ${SITE.address.postalCode}, India
- Altitude: 2,180 m
- WhatsApp and phone: ${BUSINESS.phoneDisplay}
- Email: ${SITE.email}
- Map: ${BUSINESS.mapsUrl}
- Book direct: ${SITE.url}/book

## Rooms and rates

${ROOMS.map((r) => `- [${r.name}](${SITE.url}/book?room=${r.id}): ${rupees(r.rate)} ${r.unit}. ${r.meta}. Minimum ${r.minNights} night${r.minNights === 1 ? "" : "s"}. Includes ${r.includes.join(", ").toLowerCase()}.`).join("\n")}

## Pages

- [Rooms and rates](${SITE.url}/stay)
- [The house and kathkuni building](${SITE.url}/the-house)
- [The café](${SITE.url}/cafe)
- [Naggar guide](${SITE.url}/naggar)

## Staying here

${answers(STAY_FAQ)}

## About Naggar

${answers(NAGGAR_FAQ)}

## The café

${answers(CAFE_FAQ)}

## Guides

${getAllPosts().map((p) => `- [${p.title}](${SITE.url}/blog/${p.slug}): ${p.description}`).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
