import { create } from 'zustand'

interface CurtainState {
  /** 0..1 over what the opening needs. */
  progress: number
  /** The film can be drawn at any scroll position. */
  ready: boolean
  /** The curtain has been told to part. Stays true for the session, so coming
   *  home from another route never shows it twice. */
  open: boolean
}

export const useCurtain = create<CurtainState>(() => ({ progress: 0, ready: false, open: false }))
