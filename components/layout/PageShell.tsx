import Link from "next/link";
import { BUSINESS, whatsappLink } from "@/lib/site-config";
import { NAV_LINKS } from "@/lib/nav";
import { PageHeader } from "./PageHeader";

/**
 * Warm editorial chrome for the content routes (/stay, /cafe, /naggar, /blog).
 *
 * The cinematic homepage stays dark; these pages flip to a bright, printed-paper
 * world — bone stock, deodar-brown ink, terracotta accents — the way a boutique
 * mountain stay actually presents itself. A warm
 * vignette keeps the background from reading as flat white. The footer drops back
 * into deep deodar so the page closes on a warm, grounded note.
 */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="paper relative min-h-[100svh] bg-bone text-bark">
      <div aria-hidden className="paper-vignette" />

      <PageHeader />

      <main className="relative z-[3]">{children}</main>

      <footer className="relative z-[3] mt-[clamp(60px,12vh,140px)] bg-bark text-[rgba(246,241,231,0.92)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-start justify-between gap-[36px] px-[clamp(20px,5vw,56px)] py-[clamp(48px,8vh,84px)]">
          <div className="max-w-[34ch]">
            <div className="font-display text-[26px] font-semibold leading-none text-parchment">House of Hulda</div>
            <div className="mt-3 text-[15px] text-cream/75">
              Naggar · Manali · Himachal Pradesh · 2,180m
            </div>
            <p className="mt-[16px] text-[15px] leading-[1.7] text-cream/75">
              A hand-built kathkuni home in stone and deodar — rooms, an attic café and a table for
              everyone, held open above the Kullu valley.
            </p>
            <div className="mt-3 flex flex-col items-start text-[15px]">
              <a
                href={whatsappLink("Hello House of Hulda! I'd love to know more about staying with you.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-cream/90 transition-colors hover:text-amber"
              >
                {BUSINESS.phoneDisplay}
              </a>
              <a href={`mailto:${BUSINESS.email}`} className="inline-flex min-h-11 items-center text-cream/90 transition-colors hover:text-amber">
                {BUSINESS.email}
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1 md:items-end">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 text-[15px] text-cream/90">
              {NAV_LINKS.map((n) => (
                <Link key={n.href} href={n.href} className="inline-flex min-h-11 items-center transition-colors hover:text-amber">
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-x-6 text-[15px] text-cream/75">
              <a
                href={BUSINESS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center transition-colors hover:text-amber"
                aria-label="Directions to House of Hulda, Naggar"
              >
                Directions
              </a>
              <a href={BUSINESS.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center transition-colors hover:text-amber">
                Instagram
              </a>
              <a href={BUSINESS.social.airbnb} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center transition-colors hover:text-amber">
                Airbnb
              </a>
            </div>
            <Link
              href="/book"
              scroll={false}
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-[#f0c987] px-6 text-[0.9375rem] font-semibold text-bark transition-colors duration-300 hover:bg-parchment"
            >
              Reserve your stay
            </Link>
          </div>
        </div>
        <div className="border-t border-cream/10 px-[clamp(20px,5vw,56px)] pb-[calc(20px_+_env(safe-area-inset-bottom))] pt-5 text-[14px] text-cream/65">
          <div className="mx-auto max-w-[1200px]">
            © {new Date().getFullYear()} {BUSINESS.legalName} · Naggar, Himachal Pradesh
          </div>
        </div>
      </footer>
    </div>
  );
}
