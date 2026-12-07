import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DateRange } from '@/core/lib/dateRange'

interface PreferencesState {
  defaultPageSize: number
  defaultDateRange: DateRange
  setDefaultPageSize: (size: number) => void
  setDefaultDateRange: (range: DateRange) => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      defaultPageSize: 20,
      defaultDateRange: '30d',
      setDefaultPageSize: (size) => set({ defaultPageSize: size }),
      setDefaultDateRange: (range) => set({ defaultDateRange: range }),
    }),
    { name: 'clash-arena-admin-preferences' },
  ),
)
