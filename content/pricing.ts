/** Rates are structured data; labels and unit are copy. See DEC-001. */
export const PRICES = {
  currency: "EUR",
  perHour: {
    withSubscription: 10,
    withoutSubscription: 12,
  },
} as const;
