export type DateRange = '7d' | '30d' | '90d' | 'all'

/** 'all' is approximated as a wide window (10y) rather than resolving the true earliest date. */
export const DATE_RANGE_DAYS: Record<DateRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: 3650,
}
