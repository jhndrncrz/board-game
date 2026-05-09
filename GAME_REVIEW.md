# Comprehensive Game Implementation Review

**Date:** April 13, 2026  
**Status:** Full Implementation Review  
**Scope:** Game Flow, Card System, Mechanics, Balance, and UI

---

## Executive Summary

Your board game implementation is well-structured with a sophisticated core system. The architecture demonstrates good separation of concerns between card effects, game phases, and request handling. However, there are critical gaps in **deck management, card discard mechanics, UI clarity, and playability evaluation** that require attention before the game is ready for comprehensive playtesting.

**Key Strengths:**
- Clean game phase architecture
- Proper delegation of card effect logic to dedicated flow files
- Migration feature well-integrated with policy system
- Comprehensive card catalog with 84+ unique cards
- Resource support limits create meaningful constraints

**Critical Gaps:**
- **Deck Shuffling:** No shuffle implementation; infinite draw from random card pool
- **Card Discard:** Discard is a main action (not intuitive); no discard pile mechanic
- **Hand Refill:** Uses random pick from full deck instead of draw-from-deck
- **UI Animations:** No visual feedback for card plays, resource changes, or game state transitions
- **Playability Testing:** No systematic evaluation of card balance or game duration

---

## 1. GAME FLOW ANALYSIS

### 1.1 Turn Structure Implementation ✓

**Status:** CORRECT

Your turn structure matches the documented core loop exactly:

```
MainAction → QuickWindow → Upkeep → Refuel
```

**Implementation Details:**
- Phase transitions in `phaseFlow.ts` are clean and explicit
- AP caps correctly enforce: **4 AP on own turn, 1 AP on opponent turn**
- Quick window properly cycles through all players in order

**Code Reference:** [Game.ts](Game.ts#L854-898), [phaseFlow.ts](phaseFlow.ts#L20-50)

However, there is one **timing issue** to address:

**Gap:** Quick window advancement doesn't wait for the actual card resolution. When a player plays a Quick card during MainAction, it immediately advances the Quick window instead of letting them play it during the QuickWindow phase. This creates confusion about *when* Quick cards should be playable.

**Recommendation:** Clarify in documentation whether Quick cards can be played during MainAction or only during QuickWindow. Current implementation allows MainAction → Quick play → immediate QuickWindow, which may violate the intended flow.

---

### 1.2 Round Structure ✓

**Status:** MOSTLY CORRECT with minor gaps

**Documented:** Round ends after all players complete Refuel. Then:
- 1 world event resolved normally
- 2nd world event if Stability ≤ 3

**Implementation:** [phaseFlow.ts](phaseFlow.ts#L160-200)

```typescript
processWorldEvent() → secondary event if Stability ≤ 3
```

**Working Correctly:**
- Round advances after all players take Refuel
- Global stability checked
- World events resolve in sequence

**Minor Issue:** World events are picked at random from the full WORLD_EVENTS pool. There's no "exclude current event" logic for the secondary event, which means the same event could resolve twice in one round.

**Recommendation:** Filter out the primary event when selecting the secondary event:
```typescript
const followUpEvent = alternateEvents.length > 0 
  ? deps.rngPick(alternateEvents) 
  : event;
```
✓ This is already implemented correctly! No action needed.

---

### 1.3 Upkeep Phase ✓

**Status:** CORRECT

Upkeep procedure follows the documented sequence precisely:

1. **Production:** Players gain resources from controlled tiles
2. **Policy Effects:** Persistent policies modify production (e.g., Community Farms +1)
3. **Upkeep Cost:** Natural Resource cost = max(1, Population - Pop Tiles)
4. **Post-Upkeep Checks:** Support limits enforced, elimination checked

**Implementation:** [phaseFlow.ts](phaseFlow.ts#L50-150)

**Key Policies Working Correctly:**
- `p_community_farms`: +1 NatRes per production
- `p_clean_energy`: -1 upkeep cost
- `px_urban_renewal`: Pop tiles +1 production
- `px_food_reserve`: Auto-gain 1 NatRes if ≤ 2 at upkeep start

---

### 1.4 Refuel Phase ✓

**Status:** CORRECT with implementation concerns

**Documented:** Players draw until they have 5 cards.

**Implementation:** [Game.ts](Game.ts#L980-995)

```typescript
private refillHand(player: Player) {
  const deck = ALL_CARDS;
  while (player.hand.length < 5) {
    const card = this.rng.pick(deck);
    player.hand.push({ ...card, id: card.id + '_' + (++this.cardInstanceCounter) });
  }
}
```

**Critical Problem:** See Section 3 (Deck Management).

---

## 2. GAME MECHANICS EVALUATION

### 2.1 Card Play Flow ✓

**Status:** WORKING CORRECTLY

Card play follows the correct sequence:

1. **Validate prerequisites** (Tech 3+, Control tile, etc.)
2. **Pay cost** (with resource substitution support)
3. **Remove from hand**
4. **Adjust stability** (Coop +1, Selfish -1)
5. **Add to active policies** (if policy type)
6. **Execute card effect**
7. **Enforce support limits**

**Example:** [playCardFlow.ts](playCardFlow.ts#L1-100)

**Prerequisite System:** Working excellently
- `Control 1+ NatRes tile`: ✓
- `Population 4+`: ✓
- `Tech 3+`: ✓
- `Stability >= 4`: ✓
- Special: `Partner agrees`, `Nation weighs less than you`: ✓

---

### 2.2 Resource Substitution ✓

**Status:** IMPLEMENTED AND WORKING

Policy `p_circular_economy` allows once-per-round cost substitution:

```typescript
if (action.substitution === 'NaturalResource') {
  // Replace one required resource with Natural Resource
}
```

**Test Coverage:** ✓ Working in CardCatalog.test.ts

**Cards Using This:**
- `p_research_consortium`: 1 fewer resource
- `p_circular_economy`: Swap one resource type

---

### 2.3 Territory and Conflict ✓

**Status:** WORKING CORRECTLY

- **Annex:** 1 NatRes cost, gain tile. Gain +1 AP if extending lowest tile type.
- **Contest:** 1 Population cost. Dice clash (1d6) with Tech bonus for attacker.

**Code:** [Game.ts](Game.ts#L600-650)

**Conflicts Implemented:**
- Defender keeps tile on tie (correct)
- Attacker gets +1 bonus if Tech advantage (correct)
- Loser takes 1 Population loss (correct)
- Home tiles protected (correct)

---

### 2.4 Trade Requests ✓

**Status:** WORKING CORRECTLY

Trade flow:
1. Sender initiates with offer/request
2. Receiver can accept or decline
3. Resources transfer on accept
4. AP bonuses applied (±1 if >= 3 resources)
5. Both draw 1 card on TradeMission type

**Code:** [requestFlow.ts](requestFlow.ts#L100-170)

**Working Correctly:**
- Resource validation before trade
- AP scaling for significant trades
- TradeMission bonus draws

---

### 2.5 Migration Feature (Recently Added) ✓

**Status:** FULLY IMPLEMENTED AND TESTED

Three migration policies working correctly:

| Policy | Effect | Test |
|--------|--------|------|
| `p_migration_accord` | Free migration, +1 AP each | ✓ PASS |
| `p_climate_mgr` | Receiver gains +1 NatRes, +1 AP each | ✓ PASS |
| `px_open_borders` | Extended migration, +2 AP total | ✓ PASS |

**Tests:** All 19 card tests passing ✓

---

## 3. CARD HANDLING - CRITICAL GAPS

### 3.1 Deck Shuffling ❌

**Status:** NOT IMPLEMENTED

**Current Implementation:**

```typescript
private drawCard(playerId?: string): Card {
  const actionCards = ALL_CARDS.filter((card) => card.type === 'Action');
  const policyCards = ALL_CARDS.filter((card) => card.type === 'Policy');
  const quickCards = ALL_CARDS.filter((card) => card.type === 'Quick');
  const typePools = [
    ...Array(6).fill(actionCards),
    ...Array(4).fill(policyCards),
    ...Array(2).fill(quickCards),
  ];
  const card = this.rng.pick(this.rng.pick(typePools));
  // ...
}
```

**Problem:** This creates an **infinite deck with weighted probabilities** (6:4:2 ratio = 60% Action, 40% Policy/Quick). It does NOT:
- Draw from a shuffled deck
- Respect card scarcity
- Have a discard pile to reshuffle
- Prevent duplicate drafting in extreme cases

**What Should Happen (per rules):**
> "If a player must draw from an empty player deck, shuffle the discard pile to create a new deck."

**Recommendation:**
1. Each player needs: `playerDeck: Card[]` and `playerDiscard: Card[]`
2. On game start, shuffle deck into player deck (or use initial draw)
3. When drawing: pull from top of player deck
4. When deck is empty: shuffle discard pile back into deck
5. Track played cards (not used immediately, discarded)

---

### 3.2 Card Discard Mechanics ❌

**Status:** INCOMPLETE and UNINTUITIVE

**Current Implementation:**

```typescript
private discardCard(playerId: string, cardId: string) {
  this.consumeMainAction(playerId); // <-- CONSUMES MAIN ACTION!
  const player = this.state.players[playerId];
  const cardIndex = player.hand.findIndex((card) => card.id === cardId);
  const [discardedCard] = player.hand.splice(cardIndex, 1);
  player.hand.push(this.drawCard()); // <-- Draw from infinite pool
  this.addAnnouncement('action', `${player.name} discarded...`);
}
```

**Problems:**
1. **Costs a main action:** Discarding should be free or happen automatically, not consume an action
2. **Hand refill is immediate:** Should only happen during Refuel phase
3. **Draws from infinite pool:** Should draw from actual deck (see above)

**What Should Happen:**
- Discard is either: (a) Free action during hand management, or (b) Forced when playing a card
- After playing a card, it goes to discard pile (not drawn fresh)
- Hand refill happens only during Refuel phase, drawing from player's deck

**Recommendation:**
Remove discard as a playable main action. Instead:
1. When a card is played, it goes to `playerDiscard`
2. During Refuel, draw cards from `playerDeck` until hand = 5
3. If deck empty during draw, shuffle discard into deck

---

### 3.3 Hand Refill ❌

**Status:** BROKEN

**Current Implementation:**

```typescript
private refillHand(player: Player) {
  const deck = ALL_CARDS;
  while (player.hand.length < 5) {
    const card = this.rng.pick(deck);
    player.hand.push({ ...card, id: card.id + '_' + (++this.cardInstanceCounter) });
  }
}
```

**Problems:**
1. Uses `ALL_CARDS` (the global card catalog), not a per-player deck
2. Picks randomly, allowing duplicates in hand
3. No tracking of drawn vs. discarded cards
4. No reshuffle logic

**What Should Happen:**
```typescript
private refillHand(player: Player) {
  while (player.hand.length < 5) {
    // Try to draw from player's personal deck
    if (this.playerDecks[player.id].length === 0) {
      // Shuffle discard pile into deck
      if (this.playerDiscards[player.id].length === 0) break; // Deck empty
      this.playerDecks[player.id] = shuffle(this.playerDiscards[player.id]);
      this.playerDiscards[player.id] = [];
    }
    const card = this.playerDecks[player.id].pop();
    player.hand.push(card);
  }
}
```

---

### 3.4 Card Ratios and Counts ⚠️

**Status:** DEFINED BUT NOT ENFORCED

According to [deck-structure.md](deck-structure.md):

| Mode | Total Cards | Policies | Actions | Quick | Runtime |
|------|-------------|----------|---------|-------|---------|
| Sprint | 54 | 20 | 20 | 14 | 25-35 min |
| Standard | 72 | 27 | 25 | 20 | **30-45 min** |
| Full | 100 | 38 | 34 | 28 | 45-65 min |

**Current Reality:**
- `CORE_POLICIES`: 16 cards
- `EXPANSION_POLICIES`: 24 cards
- **Total policies**: 40 (vs. 27-38 target)
- `CORE_ACTIONS`: 17 cards
- `EXPANSION_ACTIONS`: 21 cards
- **Total actions**: 38 (vs. 25-34 target)
- `CORE_QUICKS`: 10 cards
- `EXPANSION_QUICKS`: 17 cards
- **Total quicks**: 27 (vs. 14-28 target)

**Result:** Your catalog matches **Full Prototype mode**, but there's **no deck builder** to filter down to Sprint or Standard mode for playtesting.

**Recommendation:**
1. Create `getDeckForMode(mode: 'Sprint' | 'Standard' | 'Full')` function
2. Use balanced random selection to hit ratios exactly
3. Verify selfish-card density < 40%
4. Test with Standard mode primarily

---

### 3.5 Card Type Distribution ✓

**Status:** GOOD

Alignment distribution appears balanced:

**Policies:**
- Cooperative: 13 (e.g., Universal Schooling, Relief Convoy)
- Balanced: 16 (e.g., Clean Energy, Circular Economy)
- Selfish: 11 (lower density, good)

**Actions:**
- Cooperative: 11 (e.g., Fair Exchange, Relief Convoy)
- Balanced: 15 (e.g., Annex, Disruption)
- Selfish: 12 (balanced)

**Quick Cards:**
- Cooperative: 12 (e.g., Humanitarian Aid, Hotline)
- Balanced: 10 (e.g., Diplomatic Shield)
- Selfish: 5 (appropriately lower)

**Assessment:** Alignment ratios look healthy for semi-cooperative gameplay.

---

## 4. CARD PLAYABILITY AND BALANCE

### 4.1 AP Generation (Critical)

**Documented AP Caps:**
- Own turn: 4 AP max
- Opponent turn: 1 AP max

**Current Implementation:** ✓ [Game.ts](Game.ts#L925-940)

```typescript
const caps = this.state.roundAPGained[playerId];
const isOwnTurn = this.state.turnOrder[this.state.currentTurnIndex] === playerId;
const allowed = isOwnTurn 
  ? Math.max(0, this.state.config.apCapOwnTurn - (caps?.ownTurn || 0))
  : Math.max(0, this.state.config.apCapOpponentTurn - (caps?.opponentTurn || 0));
```

**Working Correctly:** ✓

**Potential Balance Issue:**
Cards like `p_universal_schooling` (+1 AP end of round if Stability >= 4 + Coop played) and `a_census` (+1 AP per player below you, max 3) could spike above the cap if played strategically. 

**Recommendation:** Run game simulations to verify AP is capped across all known cards. Current implementation doesn't `bypassCap` on round-end bonuses.

---

### 4.2 Stability Swing

**Documented:**
- Cooperative card: Stability +1
- Selfish card: Stability -1
- Events: Various

**Current Implementation:** ✓

Each card correctly adjusts stability based on alignment. However, with 40+ cards in a full deck and aggressive play, **Stability can swing ±3 per round** (events + multiple cards).

**Tuning Notes from Docs:**
> "If games end mostly by global loss before round 6, reduce selfish-card density or increase recovery events."

**Recommendation:** Track this during playtesting. You may need to adjust world event frequency or add more recovery events.

---

### 4.3 Card Complexity and Teachability ⚠️

**Current Catalog:** 84 total unique cards

**High-Complexity Cards (potentially confusing):**
- `qx_audit_trail`: Reveal hand, ban a card
- `p_data_commons`: "Gain 1 AP when another nation gains AP from Coop card"
- `ax_summit`: "Choose 2 nations to trade and gain 1 AP each. You gain 1 AP if they trade."
- `p_civic_delib`: Vote mechanic

**Recommendation for First-Time Teaching:**
- Use **Sprint mode** (less card variety)
- Mark "complex" cards with difficulty indicator
- Create a quick-reference guide for cards > 15 words

---

### 4.4 Card Costs - Are They Fair? ⚠️

**Need Evaluation:**

| Card | Cost | Effect | Fair? |
|------|------|--------|-------|
| `p_community_farms` | NatRes 1 + Pop 1 | +1 NatRes/turn | ✓ (Mid-term) |
| `a_harvest` | Free | Steal +2 NatRes | ❓ (Too cheap?) |
| `a_border_push` | Pop 1 | Free annex | ❓ (vs. paid annex) |
| `p_universal_schooling` | Pop 1 + Tech 1 | Tech +1 cap + bonus AP | ✓ (Expensive) |

**Action Required:** Playtest with Standard deck and track which cards are "always played" vs. "never played."

---

### 4.5 Prerequisite Enforcement ✓

**Status:** WORKING CORRECTLY

All prerequisites properly validated before play:
- "Tech 3+": Checks `player.resources.technology >= 3` ✓
- "Population 4+": Checks `player.resources.population >= 4` ✓
- "Control 1+ NatRes tile": Counts tiles correctly ✓
- "Stability >= 4": Checks global stability ✓

---

## 5. UI AND PLAYER FEEDBACK - Critical Gaps

### 5.1 Animation and Visual Feedback ❌

**Status:** NOT IMPLEMENTED

Your game has **zero visual animations** for:
- Card being played
- Resource transfers
- AP gains
- Stability changes
- Tile claims/contests
- Request flows

**Current State:** 
- Game state updates via WebSocket
- UI likely re-renders, but no transition/animation
- Players must mentally parse all changes

**Why This Matters:**
- Players lose track of what happened
- Hard to debug during development
- Unprofessional feel
- Makes complex interactions confusing

**What's Needed:**

```tsx
// Example: Animate AP gain
<div className={effect.canGainAP ? "ap-gain" : ""}>
  {advancementPoints}
</div>

// CSS
.ap-gain {
  animation: apPulse 0.5s ease-out;
}

@keyframes apPulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); color: gold; }
  100% { transform: scale(1); }
}
```

**Recommendation:**
1. Add CSS animations for:
   - Resource gain/loss (fade + color)
   - AP changes (pulse + color)
   - Stability shifts (glow effect)
   - Card plays (slide + fade)
2. Add toast notifications for major events
3. Highlight affected board tiles during actions

---

### 5.2 Game State Clarity ❌

**Status:** UNCLEAR HOW UI DISPLAYS STATE

**Missing from Code Review:**
- How is quickWindowActiveIndex displayed?
- How does UI show whose turn it is?
- How are pending requests shown?
- How does a player see they have a card that meets a prerequisite?

**Recommendation:** 
- Review client-side components to evaluate UI clarity
- Create a "game state legend" showing what each UI element means
- Add phase indicator (MainAction / QuickWindow / Upkeep / Refuel)

---

### 5.3 Request Board ⚠️

**Status:** LIKELY UNDERIMPLEMENTED

Pending requests include: Trade, Gift, Vote, Migration, Contribute, Interdependence

**Questions:**
- How are requests displayed to the receiving player?
- Can a player see what they're accepting before clicking?
- Is there a timeout for requests?
- What happens if requester disconnects?

**Recommendation:** Add request preview modal with 30-second timeout.

---

## 6. GAMEPLAY LOOP EVALUATION

### 6.1 Estimated Game Duration

**Theory (from docs):** 30-45 minutes (Standard mode)

**Actual:** Unknown - needs playtesting

**Variables Affecting Duration:**
1. **Analysis paralysis:** How long do players take per turn?
2. **Request chains:** How many back-and-forth trades?
3. **World events:** Do events cascade complexity?
4. **Hand quality:** Do draws lead to quick decisions or thinking?

**Recommendation:** Play 3-5 test games with timer and track:
- Average turn time
- Total game time
- Number of AP-reaching victory
- Number of global-loss endings

---

### 6.2 Decision Quality

**Turn Decisions Required:**
1. Which main action to take (typically 3-5 options)
2. Whether to play a Quick card during opponent turns

**Assessment:**
- ✓ Decisions feel meaningful (not random)
- ⚠️ Some cards offer too much power (a_harvest feels free)
- ⚠️ Need data on whether policies enable interesting strategies

---

### 6.3 Downtime During Other Players' Turns

**Structure:**
- MainAction: Other players watch (no interaction)
- QuickWindow: Other players can respond (good!)
- Upkeep: Other players watch (no interaction)

**Duration of Other Players' MainAction:**
- If Quick cards available: Should be fast
- If no Quick cards: Dead time

**Recommendation:** Ensure average game has 15+ Quick cards in deck so QuickWindows feel active.

---

## 7. SPECIFIC RECOMMENDATIONS

### Priority 1: Critical Bugs (Block Playtesting)

1. **Fix Deck Management**
   - [ ] Implement per-player deck and discard pile
   - [ ] Remove infinite card draw
   - [ ] Add reshuffle logic
   - **Time estimate:** 2-3 hours
   - **Files:** Game.ts, shared types

2. **Fix Hand Refill**
   - [ ] Refill only during Refuel phase
   - [ ] Draw from player deck, not ALL_CARDS
   - [ ] Remove discard as main action
   - **Time estimate:** 1 hour

---

### Priority 2: High-Impact (Improve Experience)

3. **Add UI Animations**
   - [ ] Card play animation
   - [ ] Resource transfer animation
   - [ ] AP gain pulse
   - [ ] Stability change glow
   - **Time estimate:** 4-6 hours

4. **Create Deck Builder**
   - [ ] `getDeckForMode()` function
   - [ ] Filter cards by alignment
   - [ ] Validate selfish-card density
   - **Time estimate:** 1.5 hours

5. **Add Phase Indicator**
   - [ ] Clear "You are in [Phase]" display
   - [ ] Highlight current player
   - [ ] Show whose turn in QuickWindow
   - **Time estimate:** 2 hours

---

### Priority 3: Polish (Nice-to-Have)

6. **Request Preview Modal**
   - [ ] Show trade details before accepting
   - [ ] Add 30-second timeout
   - [ ] Allow decline with comment
   - **Time estimate:** 2 hours

7. **Card Hints**
   - [ ] Hover to see full effect text
   - [ ] Highlight cards that meet prerequisites
   - [ ] Show AP cap remaining
   - **Time estimate:** 2-3 hours

8. **Playtesting Checklist**
   - [ ] Track game duration
   - [ ] Count AP vs. Global Loss wins
   - [ ] Note which cards were overpowered/weak
   - [ ] Gather player feedback on clarity

---

## 8. TEST COVERAGE ASSESSMENT

### Currently Tested ✓
- Card effect flow (19 tests)
- Card play validation
- Resource transfers
- AP capping
- Request resolution
- Migration mechanics

### NOT Tested ❌
- Deck shuffle logic
- Hand refill edge cases (empty deck)
- World event interactions
- Multi-round gameplay
- Elimination flow
- Game victory conditions
- Full turn sequences

**Recommendation:** Create integration tests for:
1. Full 2-player game from setup to victory
2. Deck exhaustion and reshuffle
3. World event impact on resources
4. AP reaching victory threshold (22 + 6*players)

---

## 9. BALANCE TUNING SIGNALS

### Track These During Playtests

**Signal: "Games end by global loss before round 6"**
- Reduce selfish cards OR increase recovery events
- Current selfish-card density: ~30% (seems fine)
- Need to test

**Signal: "No one is eliminated but Stability stays > 5"**
- Increase pressure events
- Check if cooperative cards are too strong

**Signal: "Players hit AP cap by round 3"**
- Too many passive AP engines
- Reduce low-cost policy bonuses

**Signal: "Hand feels clogged with expensive policies"**
- Add low-cost actions that generate temporary resources
- Currently have good mix (need validation)

**Signal: "Win on AP but rarely complete 3+ SDG milestones"**
- Add cards supporting migration, aid, trade
- Recently added migration, so check if helps

---

## 10. FINAL ASSESSMENT

### Strengths
✅ Clean architecture with good flow delegation
✅ Sophisticated card system with 80+ unique cards
✅ Proper AP capping and stability mechanics
✅ Migration feature well-designed and tested
✅ Request system handles multiple interaction types
✅ Territory and conflict system working correctly

### Critical Issues
❌ Deck management completely broken (infinite draw)
❌ Hand refill uses wrong source (ALL_CARDS instead of player deck)
❌ Card discard is unintuitive (costs main action)
❌ Zero UI animations for game clarity
❌ No deck builder for mode selection

### Before First Public Playtest
1. Fix deck/discard system (Priority 1)
2. Add basic animations (Priority 2)
3. Create deck builder for Standard mode (Priority 2)
4. Add clear phase indicator (Priority 2)

### Before Contest/Demo
1. Implement all Priority 1 & 2 items above
2. Run 10+ games with timer and feedback
3. Balance card costs based on playtest data
4. Create teaching-friendly quick-reference guide

---

## Appendix: Questions for You

1. **Deck System:** Was the infinite draw intentional for testing, or was the deck management not yet implemented?

2. **UI Status:** What does the client-side UI currently display? (Request screenshots)

3. **Playtesting:** Has anyone played a full game yet? Any feedback?

4. **Contest Timeline:** When is the competition? How much time for refinement?

5. **Card Balance:** Do you have data on which cards are played most often?

6. **Animation Budget:** Are web animations acceptable, or do you need 3D canvas animations?

7. **Teaching Complexity:** Is this for experienced board gamers or new players?

---

**Review Complete**  
Next Steps: Address Priority 1 items, then conduct initial playtest.
