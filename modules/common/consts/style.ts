/** Shared visual values based on the fixed payment card surface. */
export const appStyle = {
  spacing: { screen: 16, card: 16, section: 8 },
  typography: {
    display: { size: 38, lineHeight: 46 },
    title1: { size: 34, lineHeight: 42 },
    title2: { size: 26, lineHeight: 34 },
    title3: { size: 22, lineHeight: 30 },
    title4: { size: 20, lineHeight: 28 },
    body: { size: 15, lineHeight: 22 },
    bodyLarge: { size: 19, lineHeight: 29 },
    detail: { size: 15, lineHeight: 22 },
    cardName: { size: 20 },
    cardDetail: { size: 14 },
    paymentAmount: { size: 30, lineHeight: 40 },
  },
  radius: { card: 24 },
} as const;
