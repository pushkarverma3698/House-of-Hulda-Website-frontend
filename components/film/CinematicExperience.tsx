'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { Curtain } from '@/components/film/Curtain'
import { FilmStage } from '@/components/film/FilmStage'
import { Marketplace } from '@/components/film/Marketplace'
import { Soundscape } from '@/components/film/Soundscape'
import { Navigation } from '@/components/film/Navigation'
import { ReserveDock } from '@/components/film/ReserveDock'
import { FilmReel } from '@/components/film/FilmReel'
import { StarCard } from '@/components/sky/StarCard'
import { CelestialPlanetarium } from '@/components/sky/CelestialPlanetarium'
import { DateDial } from '@/components/astro/DateDial'
import type { CelestialGod } from '@/content/eighteen'
import { whatsappLink } from '@/lib/site-config'
import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const HeritageSandbox = dynamic(
  () => import('@/components/canvas/HeritageSandbox').then((mod) => mod.HeritageSandbox),
  { ssr: false }
)

const WebGLGallery = dynamic(
  () => import('@/components/canvas/WebGLGallery').then((mod) => mod.WebGLGallery),
  { ssr: false }
)

/** A phone on its side. Mirrors the media query in globals.css. */
const SHORT_SCREEN = '(max-height: 480px) and (orientation: landscape)'

export function CinematicExperience() {
  const [selectedStar, setSelectedStar] = useState<CelestialGod | null>(null)
  const [isSandboxOpen, setIsSandboxOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)

  const containerRef = useRef<HTMLElement>(null)

  // Each beat rises in, holds still long enough to be read, and lifts away.
  // Opacity and transform only: both stay on the compositor. (These used to
  // animate a 16px blur, which repaints the text on every scrolled frame.)
  useEffect(() => {
    const scroller = document.getElementById('scroll-wrapper') || window
    const mm = gsap.matchMedia(containerRef)
    // Rebuilt when the phone is turned: on a short screen the big panels stop
    // pinning and scroll past at their natural height instead.
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', short: SHORT_SCREEN }, (context) => {
      const { motion, short } = context.conditions as { motion: boolean; short: boolean }
      if (!motion) return
      const sections = gsap.utils.toArray<HTMLElement>('.cine-section')
      sections.forEach((section, i) => {
        const copy = section.querySelector('.story-scrim')
        if (!copy) return
        const lines = Array.from(copy.children)
        const tall = section.dataset.tall !== undefined || (short && section.dataset.flow !== undefined)

        if (i > 0) {
          gsap.fromTo(
            lines,
            { autoAlpha: 0, y: 44 },
            {
              autoAlpha: 1,
              y: 0,
              ease: 'power2.out',
              stagger: 0.08,
              scrollTrigger: { trigger: section, scroller, start: 'top 72%', end: tall ? 'top 30%' : 'top 8%', scrub: 0.45 },
            }
          )
        }
        // The last beat is the destination. It arrives and stays.
        if (i < sections.length - 1) {
          gsap.fromTo(
            lines,
            { autoAlpha: 1, y: 0 },
            {
              autoAlpha: 0,
              y: -52,
              ease: 'power1.in',
              stagger: 0.04,
              immediateRender: false,
              scrollTrigger: {
                trigger: section,
                scroller,
                start: tall ? 'bottom 80%' : 'bottom 118%',
                end: tall ? 'bottom 40%' : 'bottom 78%',
                scrub: 0.45,
              },
            }
          )
        }
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <main ref={containerRef} className="relative bg-transparent text-cream font-body selection:bg-amber selection:text-ink">
      
      <FilmStage />

      <Navigation />
      <Soundscape />
      <FilmReel />
      <ReserveDock />
      <Curtain />

      <div className="cine-overlay" aria-hidden="true" />

      {/* Master Cinematic Narrative Track */}
      <div className="relative z-10 pointer-events-none flex flex-col">

        {/* L-01: The Valley Opening */}
        <section className="cine-section relative h-[165vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-center items-start px-6 sm:px-12 md:px-24 pr-16 md:pr-24 pb-24 md:pb-0">
            <div className="story-scrim relative z-10 max-w-2xl pointer-events-auto">
              <div className="hero-lines space-y-4 md:space-y-6">
              <p className="hud-mono text-amber tracking-[0.25em] text-xs md:text-sm font-medium uppercase flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-amber animate-rec shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                HOUSE OF HULDA
              </p>
              <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal uppercase leading-[1.02] tracking-tight text-cream drop-shadow-lg">
                THE ROAD STOPS<br />AT RUMSU.
              </h1>
              <p className="text-cream/90 font-serif italic text-lg sm:text-xl md:text-2xl drop-shadow-md">
                Naggar · Himachal Pradesh
              </p>
              <p className="hud-mono text-amber-300/90 text-xs sm:text-sm tracking-widest uppercase [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">
                2,180 m
              </p>
              <div className="pt-2">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-ink font-semibold hud-mono text-xs tracking-widest uppercase transition-all duration-300 shadow-[0_0_24px_rgba(245,158,11,0.4)] hover:shadow-[0_0_32px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95"
                >
                  Reserve
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              </div>
            </div>
            </div>
          </div>
        </section>

        {/* L-02: The Architecture */}
        <section className="cine-section relative h-[165vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-center px-6 sm:px-12 md:px-24 pr-16 md:pr-24 pb-24 md:pb-0">
            <div className="story-scrim relative z-10 space-y-4 md:space-y-6 max-w-lg pointer-events-auto">
              <p className="hud-mono text-amber tracking-widest text-[11px] md:text-xs">
                L-02 · 16:15 · THE APPROACH
              </p>
              <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-normal leading-tight text-cream drop-shadow-md">
                Built like a fortress.<br /><span className="italic text-amber-200/90">Smells like pine.</span>
              </h2>
              <p className="text-cream/90 text-sm sm:text-base leading-relaxed drop-shadow-md">
                Kath-kuni architecture doesn&apos;t use nails. It weaves solid deodar cedar and metamorphic slate into a joint that flexes with the mountain.
              </p>
              <div>
                <button 
                  onClick={() => setIsSandboxOpen(true)}
                  className="group px-6 py-3 rounded-full bg-[#0a0f17]/75 hover:bg-[#0a0f17]/90 border border-amber-200/30 hover:border-amber-400/80 text-amber-300 text-xs hud-mono tracking-widest transition-all uppercase pointer-events-auto shadow-2xl hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f17]"
                >
                  Inspect Architecture
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5 ml-2">→</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* L-03: The Hearth */}
        <section className="cine-section relative h-[165vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-center items-end text-right px-6 sm:px-12 md:px-24 pl-16 md:pl-24 pb-24 md:pb-0">
            <div className="story-scrim relative z-10 space-y-4 md:space-y-6 max-w-lg pointer-events-auto">
              <p className="hud-mono text-amber tracking-widest text-[11px] md:text-xs">
                L-03 · 18:30 · THE HEARTH
              </p>
              <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-normal leading-tight text-cream drop-shadow-md">
                Cold outside.<br /><span className="italic text-amber-300">Warm inside.</span>
              </h2>
              <p className="text-cream/90 text-sm sm:text-base leading-relaxed drop-shadow-md">
                The woodstove is always running. Dinner is slow-cooked, and the stories outlast the embers.
              </p>
              <div>
                <button 
                  onClick={() => setIsGalleryOpen(true)}
                  className="group px-6 py-3 rounded-full bg-[#0a0f17]/75 hover:bg-[#0a0f17]/90 border border-amber-200/30 hover:border-amber-400/80 text-amber-300 text-xs hud-mono tracking-widest transition-all uppercase pointer-events-auto shadow-2xl hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f17]"
                >
                  View The Hearth
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5 ml-2">→</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* L-04: the footage has ended on the house. The light goes, the lamps come on. */}
        <section data-beat="night" className="cine-section relative h-[175vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-start items-center text-center px-6 pt-[17dvh]">
            <div className="story-scrim relative z-10 space-y-4 md:space-y-6 max-w-2xl">
              <p className="hud-mono text-amber tracking-widest text-[11px] md:text-xs">
                L-04 · 20:10 · NIGHTFALL
              </p>
              <h2 className="font-display text-[2.5rem] sm:text-6xl md:text-7xl font-normal leading-[1.05] text-cream text-balance">
                Somewhere above the noise,<br /><span className="italic text-amber-200/90">a light is on.</span>
              </h2>
            </div>
          </div>
        </section>

        {/* L-07: The Eighteen Gods Celestial Planetarium */}
        <section data-flow className="cine-section relative h-[165vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-center px-4 sm:px-8 md:px-12 max-w-6xl mx-auto w-full pt-6 pb-20 md:py-0">
            <div className="story-scrim relative z-10 w-full pointer-events-auto">
              <CelestialPlanetarium onSelectGod={setSelectedStar} />
            </div>
          </div>
        </section>

        {/* L-08: Ephemeris & Date Selector */}
        <section data-tall className="cine-section relative py-[24vh]">
          <div className="px-3 sm:px-8 md:px-16 max-w-6xl mx-auto w-full">
            <div className="story-scrim pointer-events-auto">
              <DateDial />
            </div>
          </div>
        </section>

        {/* L-09: The Valley Commons */}
        <section data-flow className="cine-section relative h-[165vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-center px-4 sm:px-8 md:px-16 max-w-6xl mx-auto w-full pb-24 md:pb-0">
            <div className="story-scrim relative z-10 space-y-4 md:space-y-6 pointer-events-auto">
              <p className="hud-mono text-amber tracking-widest text-[11px] md:text-xs">
                L-09 · 02:27 · THE VALLEY COMMONS
              </p>
              <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-normal text-cream">
                Crafted in the Valley.
              </h2>
              <Marketplace />
            </div>
          </div>
        </section>

        {/* L-10: First Light & Booking */}
        <section id="the-invitation" data-beat="dawn" className="cine-section relative h-[165vh]">
          <div className="sticky top-0 h-[100dvh] flex flex-col justify-center items-center px-6 text-center pb-24 md:pb-0">
            <div className="story-scrim story-scrim-deep relative z-10 space-y-10 md:space-y-12 max-w-2xl pointer-events-auto flex flex-col items-center">
              
              <div className="space-y-6 md:space-y-8">
                <p className="hud-mono text-amber tracking-eyebrow text-[11px] md:text-xs">
                  L-10 <span className="opacity-50 font-sans font-light mx-1.5">/</span> 06:05 <span className="opacity-50 font-sans font-light mx-1.5">/</span> FIRST LIGHT
                </p>
                
                <h2 className="font-display text-5xl sm:text-7xl md:text-[5.5rem] font-normal text-cream leading-[0.9] drop-shadow-xl">
                  <span className="italic block mb-1 md:mb-3 text-cream/90">Sunrise</span>
                  <span>at 06:14.</span>
                </h2>
                
                <p className="text-cream text-sm sm:text-base md:text-lg leading-relaxed font-body max-w-sm md:max-w-md text-balance mx-auto">
                  The shadow of the ridge slides down the orchard. The fire is still burning. Your morning coffee is ready.
                </p>
              </div>

              {/* Elegant divider */}
              <div className="w-8 h-px bg-cream/20"></div>

              <div className="space-y-8 flex flex-col items-center w-full">
                <Link
                  href="/book"
                  scroll={false}
                  className="group px-12 py-[18px] rounded-full bg-cream/95 hover:bg-white text-ink font-body text-[11px] font-bold uppercase tracking-eyebrow transition-all duration-500 ease-exhale shadow-[0_10px_40px_rgba(0,0,0,0.6)] hover:shadow-[0_10px_50px_rgba(255,255,255,0.15)] hover:scale-[1.03] active:scale-95 flex items-center justify-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                >
                  Reserve The Stay
                  <svg className="w-[15px] h-[15px] transition-transform duration-500 ease-exhale group-hover:translate-x-1.5 text-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
                
                <a
                  href={whatsappLink("Hello House of Hulda! I have a few questions before reserving a stay.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-[10px] tracking-label text-cream/80 hover:text-amber transition-colors duration-300 flex flex-col items-center gap-2 group uppercase"
                >
                  <span>Inquire with our host</span>
                  <div className="h-px w-4 group-hover:w-full bg-amber/30 group-hover:bg-amber transition-all duration-500 ease-exhale"></div>
                </a>
              </div>
              
            </div>
          </div>
        </section>

      </div>

      {selectedStar && (
        <StarCard star={selectedStar} onClose={() => setSelectedStar(null)} />
      )}

      <HeritageSandbox isOpen={isSandboxOpen} onClose={() => setIsSandboxOpen(false)} />
      <WebGLGallery isOpen={isGalleryOpen} onClose={() => setIsGalleryOpen(false)} />
    </main>
  )
}
