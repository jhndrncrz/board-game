export const REQUEST_TYPE = {
  TRADE: 'Trade',
  MIGRATION: 'Migration',
  AID: 'Aid',
  ACCORD: 'Accord',
  BLACK_MARKET: 'BlackMarket',
  VOTE: 'Vote',
  CONTRIBUTE: 'Contribute',
  SUMMIT: 'Summit',
  SEIZE: 'Seize',
  AUDIT: 'Audit',
  LEAK: 'Leak',
  TRADE_MISSION: 'TradeMission',
  SABOTAGE: 'Sabotage',
  LOAN: 'Loan',
  GIFT: 'Gift',
  GRASSROOTS: 'Grassroots',
} as const;

export type RequestType = typeof REQUEST_TYPE[keyof typeof REQUEST_TYPE];
