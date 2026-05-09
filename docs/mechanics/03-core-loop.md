---
title: Core Loop
description: The turn structure, hand management, and round flow.
---

# Core Loop

One main action per turn is the correct structure for this game. It keeps the session inside the intended playtime, makes every card choice matter, and leaves space for quick reactions without turning a turn into a long combo chain.

## Turn Structure

Each player's turn has four phases, in this exact order.

1. Main Action Step: The player may take exactly one main action by playing one card from hand or by using a faction perk that explicitly grants an extra action.
2. Quick Window: Quick responses are offered in priority order.
3. Upkeep Step: The player gains production from controlled tiles, then pays upkeep.
4. Refuel Step: If the player has fewer than 5 cards, they draw until they have 5.

After refuel, the turn ends and play passes clockwise.

> **Important**: There is no default free trade action. Trade only occurs through cards, policies, events, or faction perks that explicitly allow it.

> **Important**: A nation may declare surrender at any time during an active match (Setup or Playing). Surrender immediately removes that nation from turn order and applies the elimination-state cleanup defined in the victory chapter.

## Main Actions

The following are the standard things a main action can do when a card allows it: annex a neutral tile, contest a controlled tile, trade resources, convert population into technology, migrate population, or play a policy that persists on the table.

## Round Structure

A round is one full circuit of the table. The round ends after the last active nation completes Refuel.

At the end of every round, the top card of the world event deck is revealed and resolved. If Stability is 3 or lower, draw and resolve a second world event card as well.

## Quick Chain Priority

Quick cards do not form infinite stacks. When Quick Window opens, priority moves through all active nations in this order.

1. Active nation first.
2. Then each other nation in turn order.

Each nation gets one priority pass in that window. On that pass, they either play one Quick card or pass. After they act or pass, priority moves to the next nation.

When the final nation passes or resolves a Quick card, the game moves to Upkeep.

## Upkeep Procedure

Resolve upkeep in this order.

1. Produce resources from controlled tiles.
2. Apply persistent effects that modify production.
3. Pay Natural Resource upkeep equal to Population minus the number of Population tiles you control, minimum 1, unless a card explicitly changes this formula.
4. Apply post-upkeep effects.
5. Run elimination check.

If a nation cannot fully pay upkeep, set its Natural Resources to 0 and continue resolving remaining mandatory effects.

## Refuel And Turn Handoff

During Refuel, the active nation draws until it has 5 cards, then its main-action flag and per-turn AP gain tracking reset.

After that reset, turn passes clockwise.

If the completed turn was the last in turn order, resolve round-end world events before the next nation starts Main Action.

## Empty Deck Rule

If a player must draw from an empty player deck, shuffle the discard pile to create a new deck. If both are empty, that player draws nothing.

> **Note**: This event cadence is what creates the 30 to 45 minute pacing target. If the game feels too long in testing, make world events harsher before increasing the Victory Threshold.
