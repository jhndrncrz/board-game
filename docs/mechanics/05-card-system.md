---
title: Card System
description: Card types, alignment tags, and timing rules.
---

# Card System

The player deck contains Policies, Actions, and Quick cards. They all sit in the same deck so that players are forced to manage the same hand across development, conflict, and rescue choices.

## Card Types

Policies are persistent cards. When played, they stay in front of the player and continue to affect the game until a rule says otherwise.

Actions are one-time cards. They resolve once and are then discarded.

Quick cards are reaction cards. They can be played outside the active player's turn when their timing window opens, then they resolve and are discarded.

## Alignment Tags

Every player card has one of three alignment tags: Cooperative, Balanced, or Selfish.

Cooperative cards raise Stability by 1 when played unless the card text says otherwise. Balanced cards do not change Stability by default. Selfish cards lower Stability by 1 when played unless the card text says otherwise.

Stability changes from cards still obey the global 0 to 8 Stability bounds.

This rule creates the implicit punishment for greedy play. The game does not need a separate morality system because selfish cards themselves make the world more fragile.

## Cost And Prerequisite Order

When a card is played, the player checks prerequisites first, then pays costs, then resolves the effect, then applies any Stability change printed on the card. If a card cannot be fully paid, it cannot be played.

Unless a card says otherwise, hostile effects can target any legal nation or tile.

## Effect Timing Templates

All card effects should match one of these timing templates.

- Immediate: Resolve now, then discard unless the card is Persistent.
- Conditional: Resolve only if a named trigger occurs. The trigger must include who is affected and what is being prevented, replaced, or modified.
- Delayed: Set a future checkpoint such as "start of your next turn" or "end of this round," then resolve exactly once at that checkpoint.

If a card mixes templates, resolve in this order: Immediate text, then Conditional text, then Delayed text.

Card text should always identify the acting nation for any draw, gain, or loss effect.

## Persistence

Persistent cards remain in play and are tracked by the player who owns them. If a persistent card loses its prerequisite later, the card stays in play unless its printed text says it is lost or disabled.

## Active Policy Limit

Each nation can have at most 3 active Policy cards in play.

If a nation plays a Policy while already at this limit, that new Policy does not enter play. Resolve only its on-play effects, apply AP and Stability changes as normal, then place it in the discard pile.

Discarding a Policy this way never removes AP already gained.

## Advancement Point Limits

A nation can gain at most 4 AP during its own turn from player cards, perks, and trade effects combined.

A nation can gain at most 1 AP during each opponent's turn from player cards, perks, and trade effects.

AP gained from world events is not counted toward this cap.

When multiple effects would grant AP from the same trade, each participant can gain at most 2 AP total from that trade.

## Deck Construction

The recommended prototype deck uses one copy of each unique card listed in the catalog and then duplicates the most common cards during playtesting to reach the desired pacing. The reference chapters in this document define the unique card set; count tuning can change without changing the card rules themselves.

For official prototype builds and ratios, use the deck structure chapter.
