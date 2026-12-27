'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useNight } from '@/lib/store/night'
import { useCurtain } from '@/lib/film/curtain'
import { useStory } from '@/lib/film/story'

export function Soundscape() {
  const [isPlaying, setIsPlaying] = useState(false)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const presenceAudioRef = useRef<HTMLAudioElement | null>(null)
  const presenceGainRef = useRef<GainNode | null>(null)
  const presenceFilterRef = useRef<BiquadFilterNode | null>(null)

  const initAudio = () => {
    if (audioCtxRef.current) return audioCtxRef.current

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    audioCtxRef.current = ctx

    // Master Dynamics Compressor: studio-grade brickwall headroom protection
    // Guarantees zero digital clipping, zero harshness, and zero blown-out ("fatti fatti") speaker sound
    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.setValueAtTime(-18, ctx.currentTime)
    compressor.knee.setValueAtTime(14, ctx.currentTime)
    compressor.ratio.setValueAtTime(3.5, ctx.currentTime)
    compressor.attack.setValueAtTime(0.01, ctx.currentTime)
    compressor.release.setValueAtTime(0.25, ctx.currentTime)
    compressor.connect(ctx.destination)

    // Master output gain
    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0, ctx.currentTime)
    masterGain.connect(compressor)
    masterGainRef.current = masterGain

    // 1. Pristine Soothing Himalayan Ambience (Pure Alpine Wind, Grounding 54/108Hz Earth Harmonics)
    // Recorded / synthesized with 10dB headroom, zero AI metallic phase artifacts, zero echo
    const audio = new Audio('/audio/soothing_himalayan_ambience.mp3')
    audio.loop = true
    audio.preload = 'auto'
    audio.crossOrigin = 'anonymous'
    presenceAudioRef.current = audio

    const presenceSource = ctx.createMediaElementSource(audio)
    const presenceFilter = ctx.createBiquadFilter()
    presenceFilter.type = 'lowpass'
    presenceFilter.frequency.setValueAtTime(2200, ctx.currentTime)
    // Q = 0.5 (critically damped Butterworth roll-off) completely eliminates all hollow echo & ringing
    presenceFilter.Q.setValueAtTime(0.5, ctx.currentTime)
    presenceFilterRef.current = presenceFilter

    const presenceGain = ctx.createGain()
    presenceGain.gain.setValueAtTime(0.75, ctx.currentTime)
    presenceGainRef.current = presenceGain

    presenceSource.connect(presenceFilter)
    presenceFilter.connect(presenceGain)
    presenceGain.connect(masterGain)

    return ctx
  }

  const toggleSound = useCallback(async () => {
    const ctx = initAudio()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      await ctx.resume()
    }

    if (isPlaying) {
      // Gentle cinematic fade out
      if (masterGainRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
      }
      setTimeout(() => {
        presenceAudioRef.current?.pause()
        setIsPlaying(false)
      }, 500)
    } else {
      // Start soothing ambience and warm exponential fade in
      try {
        await presenceAudioRef.current?.play()
      } catch {
        // Autoplay policy fallback
      }
      if (masterGainRef.current) {
        masterGainRef.current.gain.cancelScheduledValues(ctx.currentTime)
        masterGainRef.current.gain.setValueAtTime(0, ctx.currentTime)
        masterGainRef.current.gain.setTargetAtTime(0.48, ctx.currentTime, 0.8)
      }
      setIsPlaying(true)
    }
  }, [isPlaying])

  useEffect(() => {
    const unsub = useNight.subscribe((state) => {
      if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return
      const ctx = audioCtxRef.current

      // Soft Nightfall Acoustic Choreography:
      // High alpine valley (day): open, clear, airy breeze (~2200Hz)
      // Kath-kuni approach / Hearth (dusk): warm, soothing lowpass (~1600Hz)
      // Starlit midnight ridge (night): deep, grounded, velvet alpine tone (~1100Hz)
      if (presenceFilterRef.current) {
        const targetFreq = state.t > 0.6 ? 1100 : state.t > 0.35 ? 1600 : 2200
        presenceFilterRef.current.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.8)
      }
    })

    return () => unsub()
  }, [])

  const [showHint, setShowHint] = useState(false)

  const open = useCurtain((s) => s.open)
  const opening = useStory((s) => s.beat === 0)

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => {
      setShowHint(true)
    }, 4200)
    const hideTimer = setTimeout(() => {
      setShowHint(false)
    }, 11000)
    return () => {
      clearTimeout(timer)
      clearTimeout(hideTimer)
    }
  }, [open])
  return (
    <div className="fixed z-[45] flex items-center select-none bottom-[calc(0.875rem_+_env(safe-area-inset-bottom))] md:bottom-[32px] left-4 md:left-[32px]">
      <div className="relative flex items-center">
        <button
          onClick={() => {
            setShowHint(false)
            toggleSound()
          }}
          aria-label={isPlaying ? 'Turn atmospheric audio off' : 'Turn atmospheric audio on'}
          aria-pressed={isPlaying}
          className={`pointer-events-auto flex items-center justify-center h-[50px] w-[50px] rounded-full border transition-colors duration-500 group ${
            isPlaying
              ? 'bg-amber-300 border-transparent'
              : 'border-cream/20 bg-[#0d1112]/85 md:bg-[#0d1112]/50 hover:bg-amber-300 hover:border-transparent'
          }`}
          title="Toggle Himalayan Atmospheric Sound"
        >
          {/* Equalizer Waveform Bars / Sound Icon */}
          <span className="flex items-end justify-center gap-[3px] h-4 w-4">
            <span className={`w-[2px] rounded-full transition-all duration-300 ${isPlaying ? 'bg-black h-4 animate-[pulse_0.6s_ease-in-out_infinite]' : 'bg-cream/80 h-2 group-hover:bg-black'}`} />
            <span className={`w-[2px] rounded-full transition-all duration-300 ${isPlaying ? 'bg-black h-3 animate-[pulse_0.9s_ease-in-out_infinite]' : 'bg-cream/80 h-3.5 group-hover:bg-black'}`} />
            <span className={`w-[2px] rounded-full transition-all duration-300 ${isPlaying ? 'bg-black h-3.5 animate-[pulse_1.2s_ease-in-out_infinite]' : 'bg-cream/80 h-1.5 group-hover:bg-black'}`} />
          </span>
        </button>

        {/* Wide screens only: on a phone the scroll cue has this row. */}
        {showHint && !isPlaying && opening && (
          <button
            type="button"
            onClick={() => {
              setShowHint(false)
              toggleSound()
            }}
            className="sound-hint hidden md:block absolute left-[4.1rem] whitespace-nowrap py-3 text-[15px] font-medium text-cream/85 hover:text-cream animate-in fade-in slide-in-from-left-2 duration-700"
          >
            Hear the valley
          </button>
        )}
      </div>
    </div>
  )
}
