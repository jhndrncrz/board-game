---
title: Style Guide
description: Writing rules text for the board game mechanics reference.
---

# Style Guide

This document sets the voice and structure for every chapter in the mechanics reference. The goal is to keep the rules readable in a static site generator while preserving enough precision that the game can be played directly from the text.

> **Note**: Use the same defined terms everywhere. If a rule says nation, tile, control, main action, quick card, upkeep, advancement points, or stability, it should mean the same thing in every chapter.

## Writing Rules

Write in present tense and use direct, declarative language. Each mechanic should answer four questions in the same order: what it is, what it costs, when it can be used, and what it changes.

Keep one rule idea per paragraph. Use tables for structured reference, especially for setup values, card definitions, and nation data. Use bullet lists only when a sequence must be read in order.

> **Important**: Avoid vague words like usually, often, or around when the rule needs to be executable. If a value can vary, define the exact rule that determines the variation.

## Required Terms

The documentation uses the following core terms.

| Term | Meaning |
| --- | --- |
| Nation | A player faction. Each player controls one nation. |
| Tile | A hex space on the modular map. Each tile produces one resource type. |
| Control | Ownership of a tile. Only one nation can control a tile at a time. |
| Main Action | The one primary action a player takes on their turn. |
| Quick Card | A reaction card that can be played outside the active player's turn when its timing window opens. |
| Upkeep | The end-of-turn resource payment each nation must make. |
| Advancement Points | The shared progress score that represents SDG progress. |
| Stability | The global pressure meter that drives world events and collapse risk. |

## Card Entry Template

Every card entry in the catalog should use the same structure.

| Field | Meaning |
| --- | --- |
| Name | The printed card name. |
| Type | Policy, Action, or Quick. |
| Alignment | Cooperative, Balanced, or Selfish. |
| Timing | When the card can be played. |
| Cost | The resources paid to play the card. |
| Prerequisites | The state that must be true before the card can be played. |
| Effect | The exact result of the card. |
| AP | Any advancement points gained or lost. |
| Stability | Any stability change caused by the card. |
| Persistence | Whether the card remains in play or resolves once and is discarded. |

## Presentation Rules

Use short chapter introductions before the reference tables. Use callouts for design intent, but keep the mechanical text literal. A chapter should not explain the theme at the expense of the rule.

> **Warning**: Do not hide a rule in flavor text. If a card or setup detail changes the game state, state it in plain rules language.

## Balance Language

When the rules text needs to explain intent, be explicit about the reason. For example, say that one main action per turn keeps the game inside the target playtime and makes quick cards meaningful. Do not treat that as optional commentary if the chapter depends on it.
