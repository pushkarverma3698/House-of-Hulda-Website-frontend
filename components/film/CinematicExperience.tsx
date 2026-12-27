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
import { useEffect, useState } from 'react'
import { formatSceneTime, nextSunrise } from '@/lib/astro/sun'

const HeritageSandbox = dynamic(
  () => import('@/components/canvas/HeritageSandbox').then((mod) => mod.HeritageSandbox),
  { ssr: false }
)

const HouseGallery = dynamic(
  () => import('@/components/film/HouseGallery').then((mod) => mod.HouseGallery),
  { ssr: false }
)

/** Shown until the visitor's own clock is known. */
const SUNRISE = 6 * 60 + 14

export function CinematicExperience() {
  const [selectedStar, setSelectedStar] = useState<CelestialGod | null>(null)
  const [isSandboxOpen, setIsSandboxOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)

  // The morning in the last scene is the next one at the house.
  const [sunrise, setSunrise] = useState(SUNRISE)
  useEffect(() => {
    const [h, m] = formatSceneTime(nextSunrise()).split(':').map(Number)
    setSunrise(h * 60 + m)
  }, [])
  const sunriseText = `${String(Math.floor(sunrise / 60)).padStart(2, '0')}:${String(sunrise % 60).padStart(2, '0')}`

  return (
    <main className="relative bg-transparent text-cream font-body">
      <FilmStage />

      <Navigation />
      <Soundscape />
      <FilmReel />
      <ReserveDock />
      <Curtain />

      <div className="cine-overlay" aria-hidden="true" />

      {/* The story. Each beat is drawn by lib/film/story.ts on the film's own
          clock: data-length is how many screens of scroll it lasts, data-place
          is which part of the picture is darkened for it, and data-clock is the
          time of day in minutes. */}
      <div className="story">
        <div className="story-stage">
          <div className="grade" data-place="low" aria-hidden="true" />
          <div className="grade" data-place="high" aria-hidden="true" />
          <div className="grade" data-place="night" aria-hidden="true" />
          <div className="grade" data-place="full" aria-hidden="true" />
          <div className="grade" data-place="dawn" aria-hidden="true" />

          <section className="beat" data-place="low" data-length="1.35" data-clock="940">
            <div className="beat-fit">
              <div className="beat-copy hero-lines">
                <p className="eyebrow">Naggar, Himachal Pradesh</p>
                <h1 className="display-1">
                  The road stops
                  <br />
                  at Rumsu.
                </h1>
                <p className="lede">A century-old house of stone and deodar, 2,180 metres up.</p>
                <div className="beat-actions">
                  <Link href="/book" scroll={false} className="btn btn-lamp">
                    Reserve your stay
                  </Link>
                  <Link href="/stay" className="btn-text">
                    See the rooms
                  </Link>
                </div>
              </div>
              <p className="scroll-cue" aria-hidden="true">
                <span>Scroll</span>
                <i />
              </p>
            </div>
          </section>

          <section className="beat" data-place="low" data-length="1.75" data-clock="975">
            <div className="beat-fit">
              <div className="beat-copy">
                <p data-line className="eyebrow">
                  <time>16:15</time>The approach
                </p>
                <h2 data-line className="display-2">
                  Built like a fortress.
                  <br />
                  <em>Smells like pine.</em>
                </h2>
                <p data-line className="lede">
                  Kath-kuni architecture doesn&apos;t use nails. It weaves solid deodar cedar and slate into a joint
                  that flexes with the mountain.
                </p>
                <div data-line className="beat-actions">
                  <button type="button" onClick={() => setIsSandboxOpen(true)} className="btn btn-line">
                    See how it holds
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="beat" data-place="high" data-length="1.75" data-clock="1110">
            <div className="beat-fit">
              <div className="beat-copy">
                <p data-line className="eyebrow">
                  <time>18:30</time>The hearth
                </p>
                <h2 data-line className="display-2">
                  Cold outside.
                  <br />
                  <em>Warm inside.</em>
                </h2>
                <p data-line className="lede">
                  The woodstove is always running. Dinner is slow-cooked, and the stories outlast the embers.
                </p>
                <div data-line className="beat-actions">
                  <button type="button" onClick={() => setIsGalleryOpen(true)} className="btn btn-line">
                    Step inside
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* The footage has ended on the house. The light goes, the lamps come on. */}
          <section className="beat" data-cue="night" data-place="night" data-align="center" data-length="1.75" data-clock="1210">
            <div className="beat-fit">
              <div className="beat-copy">
                <p data-line className="eyebrow">
                  <time>20:10</time>Nightfall
                </p>
                <h2 data-line className="display-2">
                  Somewhere above the noise,
                  <br />
                  <em>a light is on.</em>
                </h2>
              </div>
            </div>
          </section>

          <section className="beat" data-scene="panel" data-place="full" data-length="1.4" data-clock="1300">
            <div className="beat-fit">
              <div className="beat-copy beat-wide">
                <CelestialPlanetarium onSelectGod={setSelectedStar} />
              </div>
            </div>
          </section>

          <section className="beat" data-scene="panel" data-place="full" data-length="1.4" data-clock="1390">
            <div className="beat-fit">
              <div className="beat-copy beat-wide">
                <DateDial />
              </div>
            </div>
          </section>

          <section className="beat" data-scene="panel" data-place="full" data-length="1.4" data-clock="1587">
            <div className="beat-fit">
              <div className="beat-copy beat-wide">
                <Marketplace />
              </div>
            </div>
          </section>

          <section id="the-invitation" className="beat" data-cue="dawn" data-place="low" data-grade="dawn" data-align="center" data-clock={1440 + sunrise}>
            <div className="beat-fit">
              <div className="beat-copy">
                <p data-line className="eyebrow">
                  First light
                </p>
                <h2 data-line className="display-1">
                  <em>Sunrise</em>
                  <br />
                  at {sunriseText}.
                </h2>
                <p data-line className="lede">
                  The shadow of the ridge slides down the orchard. The fire is still burning. Your morning coffee is
                  ready.
                </p>
                <div data-line className="beat-actions">
                  <Link href="/book" scroll={false} className="btn btn-lamp">
                    Reserve your stay
                  </Link>
                  <a
                    href={whatsappLink('Hello House of Hulda! I have a few questions before reserving a stay.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-text"
                  >
                    Ask our host
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {selectedStar && <StarCard star={selectedStar} onClose={() => setSelectedStar(null)} />}

      {isSandboxOpen && <HeritageSandbox onClose={() => setIsSandboxOpen(false)} />}
      {isGalleryOpen && <HouseGallery onClose={() => setIsGalleryOpen(false)} />}
    </main>
  )
}
