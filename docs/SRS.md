# Software Requirements Specification (SRS) - Global Accord

**Version**: 2.0.0  
**Status**: Audited & Complete  
**Project**: Online Multiplayer Strategy Board Game

---

## 1. Introduction

### 1.1 Purpose
This document specifies the requirements for the Global Accord board game implementation. It serves as the primary source of truth for both gameplay mechanics and technical implementation.

### 1.2 Scope
The system is a full-stack web application consisting of a React frontend and a Node.js/Socket.io backend. It facilitates real-time, turn-based multiplayer gameplay for 2 to 6 players.

### 1.3 Definitions
- **ID**: Requirement Traceability Identifier.
- **FR**: Functional Requirement (Game Logic).
- **SYS**: System Requirement (Infrastructure/Protocol).
- **UI**: User Interface Requirement (Presentation).

---

## 2. Functional Requirements (FR)

### 2.1 Core Loop & Turn Management
- **FR-CORE-001**: The game must support exactly four turn phases: Main Action, Quick Window, Upkeep, and Refuel.
- **FR-CORE-002**: A player may take exactly one Main Action per turn.
- **FR-CORE-003**: The Quick Window must open after a Main Action, allowing one response per window per player.
- **FR-CORE-004**: Play order must proceed clockwise through the turn order.
- **FR-CORE-005**: A round consists of one full circuit of players, ending with a World Event check.
- **FR-CORE-006**: At the end of each turn (Refuel), if a player has fewer than 5 cards, they draw until they have 5.
- **FR-CORE-007**: Game setup must assign each player a Home Tile, starting resources (5 NAT, 3 POP, 1 TECH), and an initial hand of 5 cards.

### 2.2 Economy & Resources
- **FR-ECON-001**: Nations track three resources: Natural Resources (NAT), Population (POP), and Technology (TECH). Resources cannot go below 0.
- **FR-ECON-002**: Population Support Limit = NAT + Controlled POP Tiles.
- **FR-ECON-003**: Technology Support Limit = POP + Controlled TECH Tiles.
- **FR-ECON-004**: Resources must be auto-corrected if they exceed Support Limits after any state change.
- **FR-ECON-005**: Upkeep payment is mandatory at the end of each turn. Cost = max(1, POP − controlled POP tiles).
- **FR-ECON-006**: If a nation reaches 0 NAT or 0 POP, it enters Collapse. A collapsed nation cannot contest tiles or play Selfish cards. If still collapsed after its next upkeep, it is eliminated.
- **FR-ECON-007**: When a nation is eliminated, its tiles become neutral, it is removed from the turn order, and if all nations are eliminated the game ends in Global Loss.

### 2.3 Territory & Combat
- **FR-TERR-001**: Players control hex tiles. Each tile produces 1 resource of its type during Upkeep.
- **FR-TERR-002**: Home Tiles are protected and cannot be annexed or contested.
- **FR-TERR-003**: Annexing a neutral tile requires a card effect + resource payment (default: 2 NAT).
- **FR-TERR-004**: Contesting a controlled tile uses a 1d6 clash. Attacker gets +1 if their TECH > Defender's TECH. Tie = defender keeps, attacker loses 1 POP.

### 2.4 Card System
- **FR-CARD-001**: Cards are categorized as Policy (Persistent), Action (Single-use), or Quick (Reaction).
- **FR-CARD-002**: Each nation has a maximum global policy limit (Default: 3). Excess policies resolve on-play effects then are discarded.
- **FR-CARD-003**: Card alignments modify Stability: Cooperative +1, Selfish −1, Balanced 0, unless card text overrides.
- **FR-CARD-004**: AP gain is capped per turn: max 4 AP on own turn, max 1 AP on each opponent's turn, from cards/perks/trade. Event AP ignores caps.
- **FR-CARD-005**: Players can initiate Trade, Aid, Loan, Gift, and Migration requests via cards. Requests require target-player acceptance before resolution.
- **FR-CARD-006**: Cards may have prerequisites (tile counts, resource thresholds, stability levels) that must be satisfied before play.

### 2.5 Victory & Global State
- **FR-GLOB-001**: Stability is tracked on a bounded scale from 0 to 8. Stability 0 = immediate Global Loss. Stability cannot exceed 8.
- **FR-GLOB-002**: Global victory requires reaching a table-wide AP threshold (22 + 6 per player), Stability > 0, and completion of required SDG Milestones (default: 3).
- **FR-GLOB-003**: Six SDG Milestones are tracked: Food & Water Security, Public Health, Quality Education, Climate Action, Sustainable Infrastructure, and Equity & Partnership.
- **FR-GLOB-004**: At the end of each round, one World Event is drawn and resolved. If Stability ≤ 3, a second event is also resolved. 26 unique event types are supported.

---

## 3. System Requirements (SYS)

### 3.1 Networking & Rooms
- **SYS-NET-001**: Real-time communication via WebSockets using Socket.io.
- **SYS-NET-002**: Support for creating and joining specific Room IDs.
- **SYS-NET-003**: Lobby management for player synchronization before Game Start.
- **SYS-NET-004**: Host-only validation: Only the first player (host) may start the game or modify game configuration.
- **SYS-NET-005**: Maximum player limit per room (configurable, default: 6).

### 3.2 Session Persistence
- **SYS-SESS-001**: Support for player reconnection via unique session tokens (UUID-based).
- **SYS-SESS-002**: Sessions must persist for 5 minutes after disconnection before abandonment.

### 3.3 Security & Integrity
- **SYS-SEC-001**: Per-player state filtering: Opponents' hands, internal delayed effects, and action tracking must be hidden.
- **SYS-SEC-002**: Rate limiting on all incoming socket actions (configurable, default: 30/sec).
- **SYS-SEC-003**: Input sanitization (HTML entity escaping) for all user-provided text (Names, Chat).
- **SYS-SEC-004**: Deterministic game logic using a seeded pseudo-random number generator (PRNG).

---

## 4. UI Requirements (UI)

### 4.1 Game Board
- **UI-BOARD-001**: Interactive hex canvas showing tile types, ownership colors, and hover tooltips.
- **UI-BOARD-002**: Resource type icons and production indicators on controlled tiles.

### 4.2 HUD & Stats
- **UI-HUD-001**: Real-time display of own resources, support limits, and AP.
- **UI-HUD-002**: Opponent list showing public stats (Active Policies, AP, Tile counts, Collapse status).

### 4.3 Interaction View
- **UI-VIEW-001**: Hand display showing card costs, prerequisites, and playability state.
- **UI-VIEW-002**: Phase-specific splash screens with animated transitions.
- **UI-VIEW-003**: Universal chat interface with system event logs, sanitized user messages.
- **UI-VIEW-004**: End Game results screen showing winner/loss outcome, final stability, total AP, milestones, and per-player leaderboard.

### 4.4 Lobby
- **UI-LOBBY-001**: Player profile customization (name, color) in the lobby.
- **UI-LOBBY-002**: Ready/unready toggle system with host-controlled game start.

---

## 5. Traceability Index (Implementation Mapping)

| ID | Requirement Name | Source File(s) |
| :--- | :--- | :--- |
| **FR-CORE-001** | Phase Management | `Game.ts` (`progressPhase`, phase constants) |
| **FR-CORE-002** | Turn Action Limit | `Game.ts` (`hasPlayedMainActionThisTurn`) |
| **FR-CORE-003** | Quick Window Logic | `Game.ts` (`advanceQuickWindow`, `PASS_QUICK_WINDOW`) |
| **FR-CORE-004** | Turn Order | `Game.ts` (`currentTurnIndex`, `turnOrder`) |
| **FR-CORE-005** | Round Events | `Game.ts` (`processWorldEvent` at round end) |
| **FR-CORE-006** | Refuel Draw-to-5 | `Game.ts` (`resolveRefuelPhase`, `refillHand`) |
| **FR-CORE-007** | Game Setup | `Game.ts` (`startGame`, `addPlayer`) |
| **FR-ECON-001** | Resource Types | `Game.ts` (`RESOURCE_TYPES`, `modifyResources`) |
| **FR-ECON-002** | Pop Support Limit | `Game.ts` (`enforceSupportLimits`, `popSupport`) |
| **FR-ECON-003** | Tech Support Limit | `Game.ts` (`enforceSupportLimits`, `techSupport`) |
| **FR-ECON-004** | Auto-Correction | `Game.ts` (`enforceSupportLimits`) |
| **FR-ECON-005** | Upkeep Payment | `Game.ts` (`resolveUpkeepPhase`) |
| **FR-ECON-006** | Collapse & Recovery | `Game.ts` (`checkCollapse`) |
| **FR-ECON-007** | Elimination | `Game.ts` (`eliminatePlayer`) |
| **FR-TERR-001** | Hex Board Grid | `Game.ts` (`generateBoard`, tile production) |
| **FR-TERR-002** | Home Tile Protection | `Game.ts` (`annexTile`, `contestTile` guards) |
| **FR-TERR-003** | Neutral Annexation | `Game.ts` (`ANNEX_TILE` handler, `annexTile`) |
| **FR-TERR-004** | Controlled Contesting | `Game.ts` (`CONTEST_TILE` handler, `contestTile`) |
| **FR-CARD-001** | Card Categorization | `Game.ts` (`playCard` type branches) |
| **FR-CARD-002** | Global Policy Limit | `Game.ts` (`maxActivePolicies` enforcement) |
| **FR-CARD-003** | Alignment Effects | `Game.ts` (`modifyStability` in `playCard`) |
| **FR-CARD-004** | AP Caps | `Game.ts` (`applyAP`, `roundAPGained`) |
| **FR-CARD-005** | Request System | `Game.ts` (`sendRequest`, `resolveRequest`) |
| **FR-CARD-006** | Prerequisite Checks | `Game.ts` (`checkPrerequisite`, `validateCardPlay`) |
| **FR-GLOB-001** | Global Stability | `Game.ts` (`modifyStability`, 0-8 bounds) |
| **FR-GLOB-002** | Victory Threshold | `Game.ts` (`checkVictory`, `finishGame`) |
| **FR-GLOB-003** | SDG Milestones | `Game.ts` (`MILESTONE_DEFS`, `checkMilestones`) |
| **FR-GLOB-004** | World Events | `Game.ts` (`processWorldEvent`, `resolveEventEffect`) |
| **SYS-NET-001** | Socket Handler | `socket/index.ts` (`setupSockets`) |
| **SYS-NET-002** | Room Management | `socket/index.ts` (`JOIN_ROOM` handler) |
| **SYS-NET-003** | Lobby Controller | `socket/index.ts` (lobby action routing) |
| **SYS-NET-004** | Host Validation | `socket/index.ts` (`isHost` checks) |
| **SYS-NET-005** | Max Player Limit | `Game.ts` (`addPlayer`), `config.ts` |
| **SYS-SESS-001** | Reconnection | `SessionManager.ts`, `socket/index.ts` (`RECONNECT`) |
| **SYS-SESS-002** | Session Timeout | `SessionManager.ts` (`cleanup`) |
| **SYS-SEC-001** | State Filtering | `StateFilter.ts` (`getPlayerView`) |
| **SYS-SEC-002** | Rate Limiting | `socket/index.ts` (`RateLimiter`) |
| **SYS-SEC-003** | Input Sanitization | `socket/index.ts` (`sanitizeText`, `validateAction`) |
| **SYS-SEC-004** | Determinism (PRNG) | `Game.ts` (`SeededRandom`) |
| **UI-BOARD-001** | Hex Canvas | `BoardCanvas.tsx` |
| **UI-BOARD-002** | Tile Icons | `BoardCanvas.tsx` (`drawResourceIcon`) |
| **UI-HUD-001** | Player HUD | `HUD.tsx`, `HUDResourceStats.tsx` |
| **UI-HUD-002** | Opponent List | `HUDOpponentList.tsx` |
| **UI-VIEW-001** | Hand Controller | `Hand.tsx` |
| **UI-VIEW-002** | Phase Splash | `PhaseSplash.tsx` |
| **UI-VIEW-003** | Chat Interface | `Chat.tsx`, `socket/index.ts` (chat routing) |
| **UI-VIEW-004** | End Game Screen | `EndGameView.tsx`, `ResultHeadline.tsx`, `ResultLeaderboard.tsx` |
| **UI-LOBBY-001** | Profile Customization | `LobbyGameSettings.tsx`, `UPDATE_PROFILE` handler |
| **UI-LOBBY-002** | Ready/Start System | `Lobby.tsx`, `LobbyPlayerList.tsx`, `TOGGLE_READY`/`START_GAME` |
