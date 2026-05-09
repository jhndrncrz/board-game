export interface WorldEvent {
  id: string;
  name: string;
  description: string;
}

export const WORLD_EVENTS: WorldEvent[] = [
  { id: 'e_drought', name: 'Drought', description: 'Each nation loses 1 Natural Resource unless it controls at least 2 Natural Resource tiles.' },
  { id: 'e_flood', name: 'Flood', description: 'Each nation loses control of one non-Home tile unless they pay 1 Technology.' },
  { id: 'e_pandemic', name: 'Pandemic', description: 'Each nation loses 1 Population. Reduced if Public Health Network policy is active.' },
  { id: 'e_econ_shock', name: 'Economic Shock', description: 'Each nation with < 3 Tech loses 1 Tech and 1 AP.' },
  { id: 'e_supply_chain', name: 'Supply Chain Collapse', description: 'Pay 1 NatRes or lose trade abilities until end of next round.' },
  { id: 'e_heatwave', name: 'Heatwave', description: 'Lose 1 NatRes or pay 1 AP. If half pay AP, Stability +1.' },
  { id: 'e_migration_surge', name: 'Migration Surge', description: 'Round leader shifts 1 Pop. If impossible, all gain 1 AP.' },
  { id: 'e_power_grid', name: 'Power Grid Failure', description: 'Tech tiles produce nothing next round unless paying 1 NatRes each.' },
  { id: 'e_protest', name: 'Protest Wave', description: 'Nations with 6+ AP lose 1 AP unless contributing 1 resource.' },
  { id: 'e_resource_discovery', name: 'Resource Discovery', description: 'Each nation gains 1 Natural Resource.' },
  { id: 'e_climate_accord', name: 'Climate Accord', description: 'Stability +1. Cooperative nations gain 1 AP.' },
  { id: 'e_recon_grant', name: 'Reconstruction Grant', description: 'Trailing nation gains 2 Tech and 1 AP.' },
  { id: 'e_civil_unrest', name: 'Civil Unrest', description: 'If Pop > Tech, lose 1 Pop or pay 1 NatRes.' },
  { id: 'e_black_market', name: 'Black Market Boom', description: 'Everyone may trade 1 res for 1 AP. Stability +1 if 3+ trade.' },
  { id: 'e_grid_blackout', name: 'Grid Blackout', description: 'Tech tiles only produce base 1 next round unless paying 1 NatRes.' },
  { id: 'e_refugee_wave', name: 'Refugee Wave', description: 'Fewest Pop moves 2 Pop to willing nations. Lose 1 AP per stuck Pop.' },
  { id: 'e_breakthrough', name: 'Breakthrough Summit', description: '4+ Tech nations gain 1 AP. Stability +2 if half qualify.' },
  { id: 'e_debt_spiral', name: 'Debt Spiral', description: '< 3 NatRes lose 1 AP and cannot play Selfish until end of next round.' },
  { id: 'e_polar_melt', name: 'Polar Melt', description: 'Lose 1 NatRes or lose one NatRes tile.' },
  { id: 'e_trade_embargo', name: 'Trade Embargo', description: 'Trading costs +1 Pop until end of next round.' },
  { id: 'e_green_prize', name: 'Green Technology Prize', description: 'Fewest Tech gains 2 Tech/1 AP. Others with 4+ Tech gain 1 Tech.' },
  { id: 'e_insurance_collapse', name: 'Insurance Collapse', description: 'If 2+ Policies, discard one or lose 2 AP.' },
  { id: 'e_grassroots', name: 'Grassroots Mobilization', description: 'Spend 1 Pop for 1 AP. Every 2 spend raises Stability by 1.' },
  { id: 'e_infra_fail', name: 'Critical Infrastructure Failure', description: 'Choose one tile to produce nothing next round.' },
  { id: 'e_ceasefire', name: 'Regional Ceasefire', description: 'No Selfish Action targeting tiles until end of next round.' },
  { id: 'e_global_solidarity', name: 'Global Solidarity Drive', description: 'If half contribute, everyone gains 1 AP and Stability +2.' },
];
