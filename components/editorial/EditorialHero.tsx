import Image from "next/image";

interface EditorialHeroProps {
  /** full-bleed background photograph */
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  /** optional supporting line under the headline */
  intro?: string;
  /** small meta line under the intro (e.g. altitude · drive time) */
  meta?: string;
  priority?: boolean;
}

/**
 * The opening frame of every warm editorial page: a tall, full-bleed
 * photograph with a slow ken-burns drift, a warm scrim that grounds the type,
 * and a bottom-anchored title block. This is the single biggest lever on the
 * "boutique mountain stay" feel — image first, words second.
 */
export function EditorialHero({
  src,
  alt,
  eyebrow,
  title,
  intro,
  meta,
  priority = true,
}: EditorialHeroProps) {
  return (
    <header className="relative flex min-h-[clamp(460px,82svh,820px)] w-full overflow-hidden bg-bark">
      <div className="absolute inset-0">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="100vw"
          className="kenburns object-cover object-center"
        />
      </div>
      {/* warm cinematic scrim — deep at the base for legibility, clear up top */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-bark/20 via-bark/40 to-bark/95"
      />
      <div className="relative z-[1] hero-rise mx-auto flex w-full max-w-[1200px] flex-col justify-end px-[clamp(20px,5vw,56px)] pt-[clamp(120px,22svh,200px)] pb-[clamp(34px,7vh,72px)]">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f0c987] [text-shadow:0_1px_10px_rgba(20,12,6,0.8)]">
          {eyebrow}
        </div>
        <h1 className="m-0 mt-[16px] max-w-[18ch] text-balance font-display text-[clamp(40px,6.4vw,88px)] font-medium leading-[1.02] tracking-[-0.02em] text-parchment [text-shadow:0_6px_44px_rgba(0,0,0,0.45)]">
          {title}
        </h1>
        {intro && (
          <p className="mt-[22px] max-w-[58ch] text-[clamp(15px,1.8vw,19px)] leading-[1.65] text-parchment/90 [text-shadow:0_2px_20px_rgba(0,0,0,0.45)]">
            {intro}
          </p>
        )}
        {meta && (
          <div className="mt-[18px] text-[0.875rem] text-[#f0c987]">
            {meta}
          </div>
        )}
      </div>
    </header>
  );
}
