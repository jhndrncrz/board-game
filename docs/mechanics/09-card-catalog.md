---
title: Card Catalog
description: The full player-card reference with costs, prerequisites, and effects.
---

# Card Catalog

This chapter is aligned to the implementation in [server/src/features/gameplay/data/cardRegistry.ts](server/src/features/gameplay/data/cardRegistry.ts) and [server/src/features/gameplay/actions/cardEffectFlow.ts](server/src/features/gameplay/actions/cardEffectFlow.ts).

## Implementation Counts (Exact)

1. Total cards in registry: `105`
2. Policies: `38`
3. Actions: `39`
4. Quicks: `28`
5. Deck modes: `Sprint (54)`, `Standard (72)`, `Full (100)`

## Policy IDs

Core: `p_community_farms`, `p_universal_schooling`, `p_clean_energy`, `p_public_health`, `p_circular_economy`, `p_research_consortium`, `p_equal_access`, `p_migration_accord`, `p_regional_coop`, `p_resilience_infra`, `p_carbon_budget`, `p_green_grid`, `p_labor_mobility`, `p_open_science`, `p_common_market`, `p_climate_mgr`, `p_strategic_reserve`

Expansion: `px_composting`, `px_water_auth`, `px_open_borders`, `px_public_transit`, `px_insurance`, `px_child_care`, `px_coop_banking`, `px_seed_vault`, `px_microgrids`, `px_data_commons`, `px_rural_broadband`, `px_literacy`, `px_anti_corruption`, `px_just_transition`, `px_intercity_rail`, `px_procurement`, `px_fisheries`, `px_worker_ownership`, `px_food_reserve`, `px_civic_delib`, `px_urban_renewal`

## Action IDs

Core: `a_annex`, `a_border_push`, `a_fair_exchange`, `a_disruption`, `a_conflict`, `a_trade_caravan`, `a_emergency_rationing`, `a_pop_registry`, `a_tech_grant`, `a_harvest`, `a_sanction`, `a_relief_convoy`, `a_loan`, `a_border_fort`, `a_redistribution`, `a_census`, `a_sabotage`

Expansion: `ax_emergency_transfer`, `ax_shadow_market`, `ax_civic_drive`, `ax_survey`, `ax_seize`, `ax_repair`, `ax_water_rat`, `ax_shelter_corridor`, `ax_debt_forgive`, `ax_trade_mission`, `ax_burn`, `ax_sprint`, `ax_price_stab`, `ax_airlift`, `ax_summit`, `ax_audit`, `ax_volunteer`, `ax_import`, `ax_security`, `ax_exchange`, `ax_cond_aid`, `ax_nationalize`

## Quick IDs

Core: `q_humanitarian`, `q_shield`, `q_innovation`, `q_shelter`, `q_market`, `q_leak`, `q_grant`, `q_counter`, `q_hearing`, `q_subsidy`, `q_last_minute`

Expansion: `qx_guarantee`, `qx_last_stand`, `qx_influx`, `qx_audit_trail`, `qx_protest`, `qx_relay`, `qx_vote`, `qx_override`, `qx_shipment`, `qx_backchannel`, `qx_hotline`, `qx_rollback`, `qx_priority`, `qx_reallocate`, `qx_broadcast`, `qx_whisper`, `qx_inspection`

## Notes

1. Exact costs, prerequisites, and descriptions should be read directly from [server/src/features/gameplay/data/cardRegistry.ts](server/src/features/gameplay/data/cardRegistry.ts).
2. Executable behavior for those ids is implemented in [server/src/features/gameplay/actions/cardEffectFlow.ts](server/src/features/gameplay/actions/cardEffectFlow.ts) plus passive checks in upkeep/phase flows.
