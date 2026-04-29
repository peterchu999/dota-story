'use client'
import { create } from 'zustand'
import type { Badge, TimelineEntry, TimelineFilter } from '@/types'

type SyncState = 'idle' | 'syncing' | 'done' | 'error'

type Store = {
  syncState: SyncState
  syncMessage: string
  setSyncState: (s: SyncState, msg?: string) => void

  timelineFilter: TimelineFilter
  setTimelineFilter: (f: TimelineFilter) => void

  selectedBadge: Badge | null
  setSelectedBadge: (b: Badge | null) => void

  cardEntry: TimelineEntry | null
  setCardEntry: (e: TimelineEntry | null) => void
}

export const useStore = create<Store>(set => ({
  syncState: 'idle',
  syncMessage: '',
  setSyncState: (syncState, syncMessage = '') => set({ syncState, syncMessage }),

  timelineFilter: 'all',
  setTimelineFilter: timelineFilter => set({ timelineFilter }),

  selectedBadge: null,
  setSelectedBadge: selectedBadge => set({ selectedBadge }),

  cardEntry: null,
  setCardEntry: cardEntry => set({ cardEntry }),
}))
