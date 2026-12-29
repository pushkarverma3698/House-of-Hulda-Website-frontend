import { faqJsonLd } from "@/lib/schema";
import type { FaqItem } from "@/content/faqs";

/** Questions and answers, with the matching FAQ structured data. Use once per page. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-[16px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(items)) }} />
      {items.map((faq) => (
        <details key={faq.q} className="group border-b border-bark/10 pb-[16px] [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 font-medium text-bark/90 hover:text-bark">
            <h3 className="text-[16px] leading-snug">{faq.q}</h3>
            <span aria-hidden="true" className="text-[20px] font-normal text-clay transition-transform duration-300 group-open:rotate-45">+</span>
          </summary>
          <p className="mt-[12px] max-w-[68ch] text-[15px] font-normal leading-[1.65] text-deodar/90">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
