export const CARD_TYPE = {
  POLICY: 'Policy',
  ACTION: 'Action',
  QUICK: 'Quick',
} as const;

export type CardType = typeof CARD_TYPE[keyof typeof CARD_TYPE];

export const CARD_ALIGNMENT = {
  COOPERATIVE: 'Cooperative',
  BALANCED: 'Balanced',
  SELFISH: 'Selfish',
} as const;

export type CardAlignment = typeof CARD_ALIGNMENT[keyof typeof CARD_ALIGNMENT];
