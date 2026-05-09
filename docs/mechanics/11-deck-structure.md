---
title: Deck Structure
description: Recommended deck builds, ratios, and replacement rules for different game lengths.
---

# Deck Structure

This chapter reflects the implemented deck construction logic in [server/src/features/gameplay/data/cardRegistry.ts](server/src/features/gameplay/data/cardRegistry.ts) and core runtime defaults in [server/src/features/gameplay/classes/Game.ts](server/src/features/gameplay/classes/Game.ts).

## Runtime Defaults (Exact Values)

1. `boardRadius`: `3`
2. `startingStability`: `5`
3. `victoryThresholdBase`: `22`
4. `victoryThresholdPerPlayer`: `6`
5. `maxActivePolicies`: `3`
6. `apCapOwnTurn`: `4`
7. `apCapOpponentTurn`: `1`
8. `sdgMilestonesRequired`: `3`
9. `deckMode`: `Standard`

## Build Modes

| Mode | Player Deck Size | Policy Cards | Action Cards | Quick Cards | Total |
| --- | --- | --- | --- | --- | --- |
| Sprint | 54 | 20 | 20 | 14 | 54 |
| Standard | 72 | 27 | 25 | 20 | 72 |
| Full | 100 | 38 | 34 | 28 | 100 |

These quotas are enforced by mode via `MODE_QUOTAS` and are sampled from card pools by type.

## Composition Rules

Implemented card pools:

1. Policies: `38` total (`17` core + `21` expansion)
2. Actions: `39` total (`17` core + `22` expansion)
3. Quicks: `28` total (`11` core + `17` expansion)
4. Combined unique cards: `105`

Deck sampling uses replacement bags per type category so mode quotas are always filled.

## World Events

World events are stored as a separate registry of `26` events in [server/src/features/gameplay/data/eventRegistry.ts](server/src/features/gameplay/data/eventRegistry.ts).

The gameplay loop resolves one random event at round rollover, with a second event when global stability is `<= 3`.

## Source Of Truth

For exact per-card values (ids, names, costs, prerequisites, descriptions), use [server/src/features/gameplay/data/cardRegistry.ts](server/src/features/gameplay/data/cardRegistry.ts).
