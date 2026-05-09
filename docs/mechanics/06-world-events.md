---
title: World Events
description: The separate event deck and its resolution rules.
---

# World Events

World events are the game's external pressure system. They are not player cards and they are not optional.

This document reflects the current server implementation in [server/src/features/gameplay/actions/phaseFlow.ts](server/src/features/gameplay/actions/phaseFlow.ts) and [server/src/features/gameplay/data/eventRegistry.ts](server/src/features/gameplay/data/eventRegistry.ts).

## Event Timing

At round end, after the last active nation finishes Refuel, the game resolves one random event from the full registry.

If Stability is 3 or lower after that resolution, the game resolves one additional event immediately.

The secondary event is chosen from all events except the first one just resolved in that same step.

Events are currently selected by random pick from the registry each round (not a finite draw-without-replacement deck).

If Stability ever reaches 0, the game ends immediately in a global loss.

## Event Resolution Procedure

Resolve each event using this structure.

1. Apply immediate effects to each active nation.
2. Create requests for events that require player choices.
3. Register delayed penalties or restrictions that last into the next round.
4. Run collapse and support checks before the next round starts.

## Policy Interaction Rules (Implemented)

Before applying event-specific effects for each player, the server checks these guards:

1. `p_carbon_budget`: during the event window, non-leader players can ignore the first world-event loss.
2. `p_resilience_infra`: each player can ignore one world-event loss once per round.
3. `px_seed_vault`: if the player has at least 1 Natural Resource, they can spend 1 Natural Resource to ignore a loss.

## Event Deck

The implemented world event registry contains 26 unique events.

| ID | Name | Registry Description |
| --- | --- | --- |
| `e_drought` | Drought | Each nation loses 1 Natural Resource unless it controls at least 2 Natural Resource tiles. |
| `e_flood` | Flood | Each nation loses control of one non-Home tile unless they pay 1 Technology. |
| `e_pandemic` | Pandemic | Each nation loses 1 Population. Reduced if Public Health Network policy is active. |
| `e_econ_shock` | Economic Shock | Each nation with < 3 Tech loses 1 Tech and 1 AP. |
| `e_supply_chain` | Supply Chain Collapse | Pay 1 NatRes or lose trade abilities until end of next round. |
| `e_heatwave` | Heatwave | Lose 1 NatRes or pay 1 AP. If half pay AP, Stability +1. |
| `e_migration_surge` | Migration Surge | Round leader shifts 1 Pop. If impossible, all gain 1 AP. |
| `e_power_grid` | Power Grid Failure | Tech tiles produce nothing next round unless paying 1 NatRes each. |
| `e_protest` | Protest Wave | Nations with 6+ AP lose 1 AP unless contributing 1 resource. |
| `e_resource_discovery` | Resource Discovery | Each nation gains 1 Natural Resource. |
| `e_climate_accord` | Climate Accord | Stability +1. Cooperative nations gain 1 AP. |
| `e_recon_grant` | Reconstruction Grant | Trailing nation gains 2 Tech and 1 AP. |
| `e_civil_unrest` | Civil Unrest | If Pop > Tech, lose 1 Pop or pay 1 NatRes. |
| `e_black_market` | Black Market Boom | Everyone may trade 1 res for 1 AP. Stability +1 if 3+ trade. |
| `e_grid_blackout` | Grid Blackout | Tech tiles only produce base 1 next round unless paying 1 NatRes. |
| `e_refugee_wave` | Refugee Wave | Fewest Pop moves 2 Pop to willing nations. Lose 1 AP per stuck Pop. |
| `e_breakthrough` | Breakthrough Summit | 4+ Tech nations gain 1 AP. Stability +2 if half qualify. |
| `e_debt_spiral` | Debt Spiral | < 3 NatRes lose 1 AP and cannot play Selfish until end of next round. |
| `e_polar_melt` | Polar Melt | Lose 1 NatRes or lose one NatRes tile. |
| `e_trade_embargo` | Trade Embargo | Trading costs +1 Pop until end of next round. |
| `e_green_prize` | Green Technology Prize | Fewest Tech gains 2 Tech/1 AP. Others with 4+ Tech gain 1 Tech. |
| `e_insurance_collapse` | Insurance Collapse | If 2+ Policies, discard one or lose 2 AP. |
| `e_grassroots` | Grassroots Mobilization | Spend 1 Pop for 1 AP. Every 2 spend raises Stability by 1. |
| `e_infra_fail` | Critical Infrastructure Failure | Choose one tile to produce nothing next round. |
| `e_ceasefire` | Regional Ceasefire | No Selfish Action targeting tiles until end of next round. |
| `e_global_solidarity` | Global Solidarity Drive | If half contribute, everyone gains 1 AP and Stability +2. |

## Implemented Effect Mapping

The server handles each event id explicitly in event resolution logic. Core mappings include:

1. Resource/tile loss events: `e_drought`, `e_flood`, `e_pandemic`, `e_econ_shock`, `e_supply_chain`, `e_heatwave`, `e_civil_unrest`, `e_polar_melt`.
2. Temporary status restrictions: `e_debt_spiral` (`no_selfish`), `e_trade_embargo` (`embargo_upcharge`), `e_ceasefire` (`ceasefire`).
3. Delayed effects registration: `e_power_grid`, `e_grid_blackout` (production tax delayed effect).
4. Request-generating events: `e_black_market`, `e_grassroots`, `e_refugee_wave`, `e_infra_fail`.
5. Immediate global/resource boosts: `e_resource_discovery`, `e_climate_accord`, `e_recon_grant`, `e_green_prize`, `e_breakthrough`, `e_global_solidarity`, `e_migration_surge`.

## Notes

1. Event AP grants are executed through normal AP mutation helpers.
2. Collapse/support re-checks run after event resolution for all players.
