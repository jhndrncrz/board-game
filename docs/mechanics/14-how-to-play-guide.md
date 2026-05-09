---
title: How To Play Guide
description: End-to-end player guide covering setup, per-phase actions, and world-event timing.
---

# How To Play Guide

This guide is the table-ready sequence for live play. It is written as a direct action script so players always know who acts, what is optional, and what must be confirmed by the active player.

> **Important**: The active player always ends their own phase. Main Action, Quick Window, Upkeep, and Refuel do not auto-finish for them.

> **Information**: The game now begins with a manual Setup step before the first round. During Setup, each nation chooses a country and claims its starting tiles.

> **Information**: The lobby flow described here matches the current implementation: a global lobby directory and chat space, explicit create vs join actions, optional lobby passwords, and spectating for open rooms.

## 1. Getting Into A Game

Before the match starts, everyone enters the global lobby. This is the shared staging area where players can see open rooms, chat with other players who are not currently in a game, and decide whether to create a new lobby, join an existing one, or spectate an open table.

### Create A Lobby

Creating a lobby is a deliberate host action. The host picks a room code, optionally gives the lobby a display name, and can choose whether the room is locked with a password. The host can also decide whether spectators are allowed.

When a lobby is created, the host is placed into that room immediately. This is different from simply joining a public room because creation establishes the room's ownership and privacy settings.

### Join A Lobby

Joining a lobby is for players who already know the room code. If the room is locked, the player must also provide the password. A player cannot join the same lobby twice, and two players in the same lobby cannot use the same username.

### Spectate A Lobby

If the host allows spectators, open lobbies can be watched without joining as a player. Spectators can see the room and follow the match flow, but they do not occupy a player seat.

> **Warning**: The same username is not allowed twice within the same lobby. If a name is already in use, the server rejects the join or rename attempt.

### Leaving And Returning

Players can leave a lobby and return to the global lobby at any time before the game starts. Once the match has started, leaving follows the normal in-game exit flow.

> **Warning**: After Setup begins, leaving counts as surrender rather than a lobby exit.

## 2. Match Start And Setup

1. The host creates the room and confirms the lobby settings.
2. Other players join through the global lobby or by invite link.
3. The host starts the match, which enters Setup instead of going straight into round 1.
4. In setup turn order, each nation selects one country profile.
5. That nation then claims exactly two setup tiles in this order: one Home tile, then one Support tile.
6. The nation receives the starting resources printed on the selected country profile.
7. Everyone draws to 5 cards.
8. Stability starts at 5.
9. Round 1 begins with the first nation in turn order.

> **Information**: The HUD shows the current setup player, their selected country, and the remaining starting-tile claim steps.

> **Important**: A setup tile becomes controlled immediately. Home tiles still cannot be removed by standard annex or contest effects.

## 3. Turn Flow (Always Four Phases)

Each nation’s turn follows this exact sequence:

1. Main Action
2. Quick Window
3. Upkeep
4. Refuel

Each phase ends only after the active player explicitly confirms it in the HUD.

### Phase 1: Main Action

What the active nation does:
- Play one Action or Policy card, or
- use a legal ability that counts as the turn's main action.

What other nations do:
- Watch for requests (trade, aid, migration, loans, etc.).
- Respond only if a request targets them.

What resolves automatically:
- Card prerequisites are checked first.
- Costs are paid.
- Card effects resolve.
- Stability changes from card alignment apply:

- Cooperative usually raises Stability by 1.
- Selfish usually lowers Stability by 1.

When the active nation is done, they click NEXT PHASE.

### Phase 2: Quick Window

What the active nation does:
- Takes first Quick priority.
- May play one Quick card or pass.

What other nations do:
- Receive priority one by one in turn order.
- On each priority pass, may play one Quick card or pass.

What resolves automatically:
- After a nation acts or passes, priority moves to the next nation.
- When all active nations have passed or resolved a Quick play, the game stays in Quick Window until the active player explicitly advances the phase.

> **Important**: Quick Window is sequential, not simultaneous. The active player does not lose control of the phase until they choose to move on.

### Phase 3: Upkeep

What the active nation does:
- Reviews the upkeep result and then confirms the phase in the HUD.

What other nations do:
- Observe state updates and collapse checks.

What resolves automatically:
1. Production from controlled tiles.
2. Production modifiers from active policies/effects.
3. Natural Resource upkeep payment.
4. Post-upkeep delayed effects.
5. Collapse and elimination check.

Default upkeep formula:
- upkeep = max(1, Population - controlled Population tiles)

After reviewing production and payment, the active nation clicks NEXT PHASE to continue into Refuel.

Collapse reminder:
- A nation is collapsed if Natural Resources = 0 or Population = 0.
- If still collapsed after its next upkeep, that nation is eliminated.

### Phase 4: Refuel

What the active nation does:
- Draw until hand size is 5.
- Click NEXT PHASE to finish the turn.

What other nations do:
- Wait for turn handoff.

What resolves automatically:
- Main-action flags and turn AP counters reset for the active nation.
- The turn passes clockwise.
- If this was the last active nation's Refuel step, the round number increases and world events resolve before the next Main Action.

## 4. Round End And Global Events

At round end, the game resolves the next world event as part of the transition into the next round:

1. Resolve one world event.
2. If Stability is 3 or lower, resolve a second event.

World events are drawn from a finite event deck without replacement until the deck empties, then the event deck is refreshed.

Global events can:
- remove resources,
- remove AP,
- add temporary restrictions,
- create mandatory player requests,
- raise or lower Stability.

> **Warning**: Some events also create immediate response requests. If the targeted nation does not answer, the fallback outcome from the event logic applies automatically.

> **Information**: Dice-based contests only happen when a card or effect authorizes the contest. The attacker and defender each roll one six-sided die, and the attacker gets +1 if they have more Technology than the defender at the moment of the contest.

### Event Decision Prompts

During event resolution, some events generate response requests. These must be handled immediately by the targeted nation:

- Black Market Boom
- Grassroots Mobilization
- Refugee Wave
- Critical Infrastructure Failure

If no response is provided, default penalties or fallback outcomes apply according to event logic.

## 5. Resource And Territory Rules Players Must Track

1. Resources never go below zero.
2. Support limits are enforced after state changes.
3. Home tiles are protected from standard annex/contest effects.
4. Contest ties favor the defender.
5. If attacker Technology is higher than defender Technology during a contest, attacker gets +1.
6. The HUD shows the current resource totals and an instruction under the active phase indicator.

## 6. AP, Milestones, And Win Condition

You win only when all three are true:

1. Team AP reaches threshold: 22 + 6 per active nation.
2. Stability is above 0.
3. At least 3 SDG milestones are completed.

You lose immediately if:

1. Stability reaches 0, or
2. all nations are eliminated.

## 7. Surrender Rule

A nation may surrender at any time during an active match, including Setup and Playing.

When a nation surrenders:

1. It is removed from turn order immediately.
2. It no longer participates in turn flow.
3. Its tiles become neutral unless a card effect explicitly says otherwise.
4. Pending requests and delayed effects tied to that nation are canceled.

If all remaining nations surrender, the game ends immediately as a global loss.

## 8. Fast Teaching Script (2 Minutes)

Use this script when onboarding new players:

1. "Start in the global lobby, create a room or join one, and use the lobby chat while you organize."
2. "The host can lock a lobby, add a password, and allow spectators if they want."
3. "When the host starts the game, everyone first chooses a country and claims a Home tile and a Support tile."
4. "On your turn, do one Main Action, then everyone gets one Quick Window chance."
5. "After Upkeep, click NEXT PHASE again to refuel and finish your turn."
6. "The HUD tells you what to do in the current phase, so follow the instruction under the phase badge if you get lost."
7. "After the last player's turn, we resolve world events, and possibly a second one if Stability is low."
8. "We win together by hitting AP threshold plus 3 milestones while keeping Stability above zero."
9. "If Stability hits zero, everyone loses immediately."
10. "Leaving an active match is surrender, so do not click it by accident."

## 9. Playability Checklist For Hosts

Before launching a game, confirm:

1. All players know whether the room is public, locked, or spectator-friendly.
2. All players know the setup step: choose a country, then claim a Home tile and a Support tile.
3. All players understand the four-phase turn and that they must click NEXT PHASE to end their own turn steps.
4. All players know Quick Window priority is sequential, not simultaneous.
5. All players know the HUD shows a phase instruction under the active phase badge.
6. All players know events trigger only at round end.
7. All players know collapse is recoverable for one upkeep cycle.
8. All players know global win requires both AP and milestone coverage.
9. All players know leaving an active match counts as surrender.
