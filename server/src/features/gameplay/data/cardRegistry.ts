import { CARD_TYPE } from '@board-game/shared';
import { Card, DeckMode } from '@board-game/shared';

export const CORE_POLICIES: Card[] = [
  { id: 'p_community_farms', name: 'Community Farms', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Control 1+ NatRes tile'], description: 'One NatRes tile produces +1 extra NatRes.' },
  { id: 'p_universal_schooling', name: 'Universal Schooling', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Population 4+'], description: 'Max Tech +1. Gain 1 AP end of round if Stability >= 4 and Coop played.' },
  { id: 'p_clean_energy', name: 'Clean Energy Transition', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 2, Technology: 1 }, prerequisites: ['Technology 3+'], description: 'Reduce NatRes upkeep cost by 1.' },
  { id: 'p_public_health', name: 'Public Health Network', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Population 3+'], description: 'Ignore 1 Population loss once per round.' },
  { id: 'p_circular_economy', name: 'Circular Economy', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Control 2+ tiles'], description: 'Substitute one required resource in cost payment once per round.' },
  { id: 'p_research_consortium', name: 'Research Consortium', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { Population: 2, Technology: 1 }, prerequisites: ['Technology 4+'], description: 'First Policy each round costs 1 fewer resource.' },
  { id: 'p_equal_access', name: 'Equal Access Charter', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1 }, prerequisites: [], description: 'First trade each round: both players gain 1 AP.' },
  { id: 'p_migration_accord', name: 'Migration Accord', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Population 5+ or willing partner'], description: 'Move 1 Pop to willing nation once per round. Both gain 1 AP.' },
  { id: 'p_regional_coop', name: 'Regional Cooperation Pact', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Control 3+ tiles'], description: 'Annex and Trade cost 1 fewer NatRes this round.' },
  { id: 'p_resilience_infra', name: 'Resilience Infrastructure', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 2, Population: 1 }, prerequisites: ['Control 2+ different types'], description: 'Cancel first world event loss each round.' },
  { id: 'p_carbon_budget', name: 'Carbon Budget Accord', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Stability 4+'], description: 'First world event affects only round leader.' },
  { id: 'p_green_grid', name: 'Green Grid Expansion', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 2, Technology: 1 }, prerequisites: ['Control 2+ NatRes tiles'], description: 'NatRes tiles produce +1 but upkeep +1.' },
  { id: 'p_labor_mobility', name: 'Labor Mobility Act', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Population 4+'], description: 'Convert 1 Pop to 2 Tech or 1 Tech to 2 Pop once per round.' },
  { id: 'p_open_science', name: 'Open Science Treaty', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 2 }, prerequisites: ['Technology 4+'], description: 'First Tech gain each round ignores Tech Support.' },
  { id: 'p_common_market', name: 'Common Market Union', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Control 3+ tiles'], description: 'Trade up to 4 resources. Gain 1 AP if trade >= 3 resources.' },
  { id: 'p_climate_mgr', name: 'Climate Migration Program', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, NaturalResource: 1 }, prerequisites: ['Nation weighs less than you'], description: 'Move 1 Pop to partner. Gain 1 AP, they gain 1 NatRes.' },
  { id: 'p_strategic_reserve', name: 'Strategic Reserve', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 2 }, prerequisites: [], description: 'Store up to 3 NatRes on card. Use during upkeep.' },
];

export const EXPANSION_POLICIES: Card[] = [
  { id: 'px_composting', name: 'Universal Composting', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Control 1+ NatRes tile'], description: 'Ignore first NatRes loss each round.' },
  { id: 'px_water_auth', name: 'Shared Water Authority', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Control 2+ tiles'], description: 'NatRes tiles produce +1 if Stability >= 4.' },
  { id: 'px_open_borders', name: 'Open Borders Corridor', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Partner agrees'], description: 'Exchange 1 Pop per round without spending card.' },
  { id: 'px_public_transit', name: 'Public Transit Network', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Control 2+ Pop tiles'], description: 'Reduce next Action card cost by 1 NatRes each round.' },
  { id: 'px_insurance', name: 'Disaster Insurance Bureau', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 2 }, prerequisites: ['Population 3+'], description: 'Pay 1 AP to prevent 1 resource loss from world event.' },
  { id: 'px_child_care', name: 'Child Care Compact', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1 }, prerequisites: ['Population 2+'], description: 'Pop Support increased by 1. Gain 1 AP if gain Pop below support.' },
  { id: 'px_coop_banking', name: 'Cooperative Banking Act', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { Technology: 1, Population: 1 }, prerequisites: ['Technology 3+'], description: 'Convert Tech to 2 NatRes or vice versa once per round.' },
  { id: 'px_seed_vault', name: 'Seed Vault Program', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 2 }, prerequisites: [], description: 'Store 2 NatRes on card. Spend to prevent event loss.' },
  { id: 'px_microgrids', name: 'Renewable Microgrids', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 2 }, prerequisites: ['Control 2+ Tech tiles'], description: 'Tech tiles count as NatRes tiles for upkeep reduction.' },
  { id: 'px_data_commons', name: 'Data Commons Charter', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Technology 4+'], description: 'Gain 1 AP when another nation gains AP from Coop card.' },
  { id: 'px_rural_broadband', name: 'Rural Broadband Plan', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Control 1+ Pop tile'], description: 'Gain 1 AP end of round if control all 3 types.' },
  { id: 'px_literacy', name: 'Literacy Mobilization', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, NaturalResource: 1 }, prerequisites: ['Population 4+'], description: 'Draw 1 card when playing first Policy each round.' },
  { id: 'px_anti_corruption', name: 'Anti-Corruption Office', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: [], description: 'First hostile card targeting you costs controller +1 resource.' },
  { id: 'px_just_transition', name: 'Just Transition Fund', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Control all types'], description: 'Reduce resource cost of card by 1 AP once per round.' },
  { id: 'px_intercity_rail', name: 'Intercity Rail Agreement', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 2, Population: 1 }, prerequisites: ['Control 3+ tiles'], description: 'Annex Territory costs 0 NatRes once per round.' },
  { id: 'px_procurement', name: 'Public Procurement Standard', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: [], description: 'Gain 1 AP when gaining resources from event or Coop policy.' },
  { id: 'px_fisheries', name: 'Fisheries Recovery Treaty', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Control 1+ NatRes tile'], description: 'Reduce first NatRes loss of any nation each round by 1.' },
  { id: 'px_worker_ownership', name: 'Worker Ownership Law', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Population 5+'], description: 'Pop counts as Tech for Policy prerequisites.' },
  { id: 'px_food_reserve', name: 'Food Security Reserve', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 2 }, prerequisites: [], description: 'Gain 1 NatRes if have 2 or fewer at start of turn.' },
  { id: 'px_civic_delib', name: 'Civic Deliberation Assembly', type: 'Policy', alignment: 'Cooperative', persistence: 'Persistent', costResources: { Population: 1, Technology: 1 }, prerequisites: ['AP 5+'], description: 'Vote to reduce event loss globally. If passed, you gain 1 AP.' },
  { id: 'px_urban_renewal', name: 'Urban Renewal Initiative', type: 'Policy', alignment: 'Balanced', persistence: 'Persistent', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Control 1+ Pop tile'], description: 'Pop tiles produce +1. Gain 1 AP if control all types at round end.' },
];

export const CORE_ACTIONS: Card[] = [
  { id: 'a_annex', name: 'Annex Territory', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Neutral tile'], description: 'Claim tile. Gain 1 AP if matches lowest type.' },
  { id: 'a_border_push', name: 'Border Push', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Neutral tile'], description: 'Claim a neutral tile for free. Gain 1 AP if it extends your frontier.' },
  { id: 'a_fair_exchange', name: 'Fair Exchange', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Partner agrees'], description: 'Create a trade mission. Both draw 1 card and gain 1 AP.' },
  { id: 'a_disruption', name: 'Disruption Notice', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Target has more AP'], description: 'Force a seizure request. If declined, the target loses 2 AP.' },
  { id: 'a_conflict', name: 'Conflict Claim', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Enemy tile'], description: 'Dice clash for tile control. + Tech bonus.' },
  { id: 'a_trade_caravan', name: 'Trade Caravan', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: {}, prerequisites: ['Partner agrees'], description: 'Swap 2 resources. Both gain 1 AP.' },
  { id: 'a_emergency_rationing', name: 'Emergency Rationing', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['NatRes <= Pop'], description: 'Reduce upkeep loss by 2. Gain 1 AP if prevents elimination.' },
  { id: 'a_pop_registry', name: 'Population Registry', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Population 2+'], description: 'Gain 1 Pop or 1 AP if Pop >= 5.' },
  { id: 'a_tech_grant', name: 'Tech Grant', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1, NaturalResource: 1 }, prerequisites: ['Technology 2+'], description: 'Gain 2 Tech. +1 if have Tech tile.' },
  { id: 'a_harvest', name: 'Resource Harvest', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: {}, prerequisites: ['Control NatRes tile'], description: 'Gain 2 NatRes. Tile produces nothing next round.' },
  { id: 'a_sanction', name: 'Sanction Strike', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Target has more AP/tiles'], description: 'Target loses 1 NatRes and 1 AP.' },
  { id: 'a_relief_convoy', name: 'Relief Convoy', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Partner NatRes <= 2'], description: 'Give 2 resources. Both gain 1 AP and Stability +1.' },
  { id: 'a_loan', name: 'Development Loan', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: {}, prerequisites: ['Target has fewer AP'], description: 'Give 1 res now, they pay back 2 later or lose 1 AP.' },
  { id: 'a_border_fort', name: 'Border Fortification', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Control 2+ tiles'], description: 'One tile cannot be contested until next turn.' },
  { id: 'a_redistribution', name: 'Redistribution Order', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Have all res types'], description: 'Lose 1 res, partner gains it + 1 AP.' },
  { id: 'a_census', name: 'Emergency Census', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Population 3+'], description: 'Gain 1 AP per player with fewer Pop (max 3).' },
  { id: 'a_sabotage', name: 'Sabotage Network', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1, Population: 1 }, prerequisites: ['Target has more tiles'], description: 'Target loses non-home tile or 2 AP.' },
];

export const EXPANSION_ACTIONS: Card[] = [
  { id: 'ax_emergency_transfer', name: 'Emergency Transfer', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Partner agrees'], description: 'Move 2 resources. Both gain 1 AP.' },
  { id: 'ax_shadow_market', name: 'Shadow Market', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Fewest AP'], description: 'Self-target black market: spend 1 NatRes for 1 AP and Stability +1.' },
  { id: 'ax_civic_drive', name: 'Civic Drive', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Stability <= 3'], description: 'Start a grassroots drive. Spend Population for AP and periodic Stability.' },
  { id: 'ax_survey', name: 'Border Survey', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Control 2+ tiles'], description: 'Peek/move top event card. Gain 1 AP.' },
  { id: 'ax_seize', name: 'Seize Speculation', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Target has more AP'], description: 'Target loses 2 AP unless they pay 1 NatRes.' },
  { id: 'ax_repair', name: 'Infrastructure Repair', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1, Population: 1 }, prerequisites: ['Event removed tile this round'], description: 'Restore neutral tile to control.' },
  { id: 'ax_water_rat', name: 'Water Rationing', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: {}, prerequisites: ['NatRes 3+'], description: 'Gain 1 AP. Reduced NatRes gains until next turn.' },
  { id: 'ax_shelter_corridor', name: 'Shelter Corridor', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Partner would lose Pop'], description: 'Prevent Pop loss, they gain 1 AP.' },
  { id: 'ax_debt_forgive', name: 'Debt Forgiveness', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: {}, prerequisites: ['Partner owes you'], description: 'Clear debts. Both gain 1 AP.' },
  { id: 'ax_trade_mission', name: 'Trade Mission', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1, NaturalResource: 1 }, prerequisites: ['Partner agrees'], description: 'Exchange 1 res, both draw 1 card + 1 AP.' },
  { id: 'ax_burn', name: 'Controlled Burn', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Control NatRes tile'], description: 'Lose 1 NatRes now. Gain 2 NatRes + 1 AP end of round.' },
  { id: 'ax_sprint', name: 'Research Sprint', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Technology 3+'], description: 'Gain 2 Tech. If Tech tile, gain 1 AP.' },
  { id: 'ax_price_stab', name: 'Price Stabilization', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Partner has fewer NatRes'], description: 'Give 1 NatRes. You gain 1 AP, Stability +1.' },
  { id: 'ax_airlift', name: 'Relief Airlift', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1, Technology: 1 }, prerequisites: ['Partner at risk of elimination'], description: 'Give 2 resources. Both gain 1 AP if saved.' },
  { id: 'ax_summit', name: 'Diplomatic Summit', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Stability 3+'], description: 'Choose 2 nations to trade and gain 1 AP each. You gain 1 AP if they trade.' },
  { id: 'ax_audit', name: 'Territorial Audit', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Target has 2+ tiles'], description: 'Non-home tile: pay 1 NatRes or lose it.' },
  { id: 'ax_volunteer', name: 'Mobilize Volunteers', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Population 4+'], description: 'Gain 1 AP per tile type (max 3).' },
  { id: 'ax_import', name: 'Emergency Import', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['NatRes <= 2'], description: 'Gain 2 NatRes. Lose 1 AP if no NatRes tile.' },
  { id: 'ax_security', name: 'Emergency Security', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1, Technology: 1 }, prerequisites: ['Contest in progress'], description: 'Cancel contest. Both lose 1 AP.' },
  { id: 'ax_exchange', name: 'Resource Exchange', type: 'Action', alignment: 'Balanced', persistence: 'Single-use', costResources: {}, prerequisites: ['Partner agrees'], description: 'Swap up to 3 resources. Both gain 1 AP if >2 res swapped.' },
  { id: 'ax_cond_aid', name: 'Conditional Aid', type: 'Action', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Target has fewer AP'], description: 'Give 1 NatRes. Gain 1 AP later if they reach 3+ AP.' },
  { id: 'ax_nationalize', name: 'Nationalize Assets', type: 'Action', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1, Population: 1 }, prerequisites: ['Target has more tiles'], description: 'Claim neutral tile, target loses 1 AP.' },
];

export const CORE_QUICKS: Card[] = [
  { id: 'q_humanitarian', name: 'Humanitarian Aid', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Control 1+ tile'], description: 'Prevent 1 loss for another. Gain 1 AP + Stability.' },
  { id: 'q_shield', name: 'Diplomatic Shield', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: [], description: '+2 to contest roll or cancel targeted hostile card.' },
  { id: 'q_innovation', name: 'Rapid Innovation', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Technology 3+'], description: 'Refund 1 res from Policy played this turn + 1 AP.' },
  { id: 'q_shelter', name: 'Emergency Shelter', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: [], description: 'Prevent 1 Pop loss from event. +1 AP if Pop tile.' },
  { id: 'q_market', name: 'Market Surge', type: 'Quick', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Have more Tech tiles than target'], description: 'Steal 1 res when another gains from tile.' },
  { id: 'q_leak', name: 'Policy Leak', type: 'Quick', alignment: 'Selfish', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Target has more AP'], description: 'Increase target card cost by 1. Discard if they cannot pay.' },
  { id: 'q_grant', name: 'Emergency Grant', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Someone would lose res/AP'], description: 'Prevent loss. +1 AP if target was leader.' },
  { id: 'q_counter', name: 'Counterproposal', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Targeted by card'], description: 'Change card target or cancel it.' },
  { id: 'q_hearing', name: 'Public Hearing', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: {}, prerequisites: ['Event revealed'], description: 'Everyone contributes to raise Stability. Draw 1 if 2+ contribute.' },
  { id: 'q_subsidy', name: 'Hidden Subsidy', type: 'Quick', alignment: 'Selfish', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Fewest AP'], description: 'Gain 1 Tech/1 AP. -1 Stability unless have Tech tile.' },
  { id: 'q_last_minute', name: 'Last-Minute Reallocation', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: [], description: 'Swap 1 res type for another during upkeep.' },
];

export const EXPANSION_QUICKS: Card[] = [
  { id: 'qx_guarantee', name: 'Mutual Guarantee', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Elimination risk'], description: 'Prevent elimination. Both gain 1 AP + Stability.' },
  { id: 'qx_last_stand', name: 'Last Stand', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Self elimination risk'], description: 'Reduce loss to 0. Gain 1 AP if survive.' },
  { id: 'qx_influx', name: 'Influx of Aid', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Event revealed'], description: 'Give 1 res to any nation before resolution. Gain 1 AP.' },
  { id: 'qx_audit_trail', name: 'Audit Trail', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Player played card'], description: 'Reveal hand. Ban one card from play until next turn.' },
  { id: 'qx_protest', name: 'Protest Breaker', type: 'Quick', alignment: 'Selfish', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Coop policy active'], description: 'Cancel another AP gain. -1 Stability unless more Pop.' },
  { id: 'qx_relay', name: 'Relay Support', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Partner gains Tech'], description: 'They gain +1 Tech, you gain 1 AP.' },
  { id: 'qx_vote', name: 'Emergency Vote', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: {}, prerequisites: ['Event revealed'], description: 'Collective discard to reduce Stability loss.' },
  { id: 'qx_override', name: 'Local Override', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: [], description: 'One tile produces any type this round.' },
  { id: 'qx_shipment', name: 'Emergency Shipment', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { NaturalResource: 1 }, prerequisites: ['Partner NatRes <= 1'], description: 'Give 1 NatRes and draw 1 card.' },
  { id: 'qx_backchannel', name: 'Backchannel Deal', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Partner agrees'], description: 'Secret swap. Gain 1 AP if same type chosen.' },
  { id: 'qx_hotline', name: 'Community Hotline', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: {}, prerequisites: ['Someone targeted by hostile'], description: 'Targeted nation draws 1 card. +1 Stability.' },
  { id: 'qx_rollback', name: 'Rollback', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Resource total changed'], description: 'Reverse last res change. Gain 1 AP.' },
  { id: 'qx_priority', name: 'Swap Priority', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: [], description: 'Draw 1 card after main action.' },
  { id: 'qx_reallocate', name: 'Reallocate Crew', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Tech 3+'], description: 'Convert Pop to Tech or vice versa.' },
  { id: 'qx_broadcast', name: 'Crisis Broadcast', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: {}, prerequisites: ['Stability <= 3'], description: 'Collective pay to raise Stability by 2.' },
  { id: 'qx_whisper', name: 'Coalition Whisper', type: 'Quick', alignment: 'Cooperative', persistence: 'Single-use', costResources: { Population: 1 }, prerequisites: ['Target has more AP'], description: 'Both gain 1 AP later if no hostile cards targeted each other.' },
  { id: 'qx_inspection', name: 'Surprise Inspection', type: 'Quick', alignment: 'Balanced', persistence: 'Single-use', costResources: { Technology: 1 }, prerequisites: ['Target owns tile'], description: 'Stop target tile production if overproducing.' },
];

export const ALL_CARDS: Card[] = [
  ...CORE_POLICIES, ...EXPANSION_POLICIES,
  ...CORE_ACTIONS, ...EXPANSION_ACTIONS,
  ...CORE_QUICKS, ...EXPANSION_QUICKS
];

export const getDeck = (): Card[] => {
  return [...ALL_CARDS];
}

const MODE_QUOTAS: Record<DeckMode, { policies: number; actions: number; quicks: number; total: number }> = {
  Sprint: { policies: 20, actions: 20, quicks: 14, total: 54 },
  Standard: { policies: 27, actions: 25, quicks: 20, total: 72 },
  Full: { policies: 38, actions: 34, quicks: 28, total: 100 },
};

type PickFn = <T>(items: T[]) => T;

function defaultPick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function sampleWithDuplicates(pool: Card[], count: number, pick: PickFn): Card[] {
  if (count <= 0 || pool.length === 0) {
    return [];
  }

  const result: Card[] = [];
  let bag = [...pool];

  while (result.length < count) {
    if (bag.length === 0) {
      bag = [...pool];
    }

    const chosen = pick(bag);
    result.push(chosen);
    bag.splice(bag.indexOf(chosen), 1);
  }

  return result;
}

function buildTypeCards(pool: Card[], quota: number, selfishBudget: { remaining: number }, pick: PickFn): Card[] {
  const selfishPool = pool.filter((card) => card.alignment === 'Selfish');
  const nonSelfishPool = pool.filter((card) => card.alignment !== 'Selfish');
  const selfishRatio = pool.length > 0 ? (selfishPool.length / pool.length) : 0;

  const desiredSelfish = Math.min(
    selfishBudget.remaining,
    quota,
    Math.round(quota * selfishRatio),
  );

  const selfishCards = sampleWithDuplicates(selfishPool, desiredSelfish, pick);
  const nonSelfishCards = sampleWithDuplicates(nonSelfishPool, quota - desiredSelfish, pick);
  selfishBudget.remaining -= selfishCards.length;

  return [...selfishCards, ...nonSelfishCards];
}

export function getDeckForMode(mode: DeckMode = 'Standard', pick: PickFn = defaultPick): Card[] {
  const quotas = MODE_QUOTAS[mode] || MODE_QUOTAS.Standard;
  const maxSelfish = Math.floor((quotas.total * 39) / 100); // Keep selfish share below 40%
  const selfishBudget = { remaining: maxSelfish };

  const cardsByType = {
    policies: ALL_CARDS.filter((card) => card.type === CARD_TYPE.POLICY),
    actions: ALL_CARDS.filter((card) => card.type === CARD_TYPE.ACTION),
    quicks: ALL_CARDS.filter((card) => card.type === CARD_TYPE.QUICK),
  };

  const deck = [
    ...buildTypeCards(cardsByType.policies, quotas.policies, selfishBudget, pick),
    ...buildTypeCards(cardsByType.actions, quotas.actions, selfishBudget, pick),
    ...buildTypeCards(cardsByType.quicks, quotas.quicks, selfishBudget, pick),
  ];

  return deck;
}
