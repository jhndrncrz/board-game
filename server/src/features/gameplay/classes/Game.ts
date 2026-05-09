import { GameState, Tile, ResourceType, ClientAction, Card, Player, GameConfig, SDGMilestone, DelayedEffect, GameRequest, GameAnnouncement, GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import type { WorldEvent } from '../data/eventRegistry';
import { SeededRandom } from '../utils/SeededRandom';
import { config } from '../../../config';
import { finalizeSetupPhase, handleSetupAction, startSetupPhase } from '../actions/setupFlow';
import { buildGameResult } from '../utils/gameResults';
import { handleActionDispatch } from '../actions/actionDispatch';
import { playCardAction } from '../actions/playCardFlow';
import { executeCardEffect as executeCardEffectFlow } from '../actions/cardEffectFlow';
import { sendRequest as sendRequestFlow, respondToRequest as respondToRequestFlow, resolveRequest as resolveRequestFlow } from '../actions/requestFlow';
import { annexTileAction, contestTileAction } from '../actions/territoryActions';
import { removePlayerFromPlay as removePlayerFromPlayAction, eliminatePlayer as eliminatePlayerAction, surrenderPlayer as surrenderPlayerAction } from '../actions/playerLifecycleActions';
import { tradeResources as tradeResourcesAction, migratePopulation as migratePopulationAction } from '../actions/tradeActions';
import { useCardAbility as useCardAbilityAction } from '../actions/policyAbilityActions';
import { addPlayerAction, removeLobbyPlayerAction } from '../actions/lobbyPlayerActions';
import { consumeMainActionAction, discardCardAction } from '../actions/turnActionPrimitives';
import {
  checkCollapseAction,
  enforceSupportLimitsAction,
  modifyResourcesAction,
} from '../actions/playerStateActions';
import { drawCardAction, moveCardToDiscardAction, refillHandAction } from '../actions/deckActions';
import {
  progressPhase as progressPhaseFlow,
  advanceQuickWindow as advanceQuickWindowFlow,
  resolveUpkeepPhase as resolveUpkeepPhaseFlow,
  resolveRefuelPhase as resolveRefuelPhaseFlow,
  processWorldEvent as processWorldEventFlow,
  resolveEventEffect as resolveEventEffectFlow,
  cleanupRound as cleanupRoundFlow,
  checkMilestones as checkMilestonesFlow,
  checkVictory as checkVictoryFlow,
} from '../actions/phaseFlow';
import {
  getBaseCardId,
  hasPolicy,
  mapResourceKey,
} from '../utils/playerActionUtils';
import { createPlayerDeck as createPlayerDeckUtil } from '../utils/cardManagementUtils';
import { addAnnouncement as addAnnouncementUtil, addChatMessage as addChatMessageUtil } from '../utils/gameMessagingUtils';

type PhaseFlowDeps = Parameters<typeof resolveUpkeepPhaseFlow>[1];

const RESOURCE_TYPES: ResourceType[] = ['NaturalResource', 'Population', 'Technology']; // [SRS-FR-ECON-001]

const DEFAULT_CONFIG: GameConfig = {
  boardRadius: 3,
  startingStability: 5,
  victoryThresholdBase: 22,
  victoryThresholdPerPlayer: 6,
  maxActivePolicies: 3, // [SRS-FR-CARD-002]
  apCapOwnTurn: 4,
  apCapOpponentTurn: 1,
  sdgMilestonesRequired: 3, // [SRS-FR-GLOB-003]
  deckMode: 'Standard',
};

const MILESTONE_DEFS: Omit<SDGMilestone, 'completed' | 'completedBy'>[] = [ // [SRS-FR-GLOB-003]
  { id: 'ms_food', name: 'Food and Water Security', description: '3+ NatRes tiles AND 6+ NatRes at start of turn.' },
  { id: 'ms_health', name: 'Public Health and Well-Being', description: 'Recover 2+ Pop loss in one round.' },
  { id: 'ms_education', name: 'Quality Education', description: 'End turn with 6+ Technology.' },
  { id: 'ms_climate', name: 'Climate Action', description: '2+ Coop cards played + Stability rise in one round.' },
  { id: 'ms_infra', name: 'Sustainable Infrastructure', description: '4+ tiles including 1 of each type.' },
  { id: 'ms_partnership', name: 'Equity and Partnership', description: '3+ successful trades between 3+ players in one round.' },
];

export class Game {
  public state: GameState;
  private rng: SeededRandom;

  constructor(roomId: string, seed?: number) {
    this.rng = new SeededRandom(seed); // [SRS-SYS-SEC-004]
    this.state = {
      roomId,
      status: GAME_STATUS.LOBBY,
      roundNumber: 1,
      players: {},
      turnOrder: [],
      currentTurnIndex: 0,
      phase: TURN_PHASE.MAIN_ACTION,
      globalStability: DEFAULT_CONFIG.startingStability,
      board: {},
      config: { ...DEFAULT_CONFIG },
      milestones: MILESTONE_DEFS.reduce((acc, m) => {
        acc[m.id] = { ...m, completed: false };
        return acc;
      }, {} as Record<string, SDGMilestone>),
      roundAPGained: {},
      delayedEffects: [],
      pendingRequests: [],
      chatMessages: [],
      cardStorage: {},
      stabilityRiseThisRound: 0,
      coopCardsPlayedThisRound: 0,
      announcements: [],
      quickWindowOrder: [],
      quickWindowActiveIndex: null,
      hasPassedQuickWindow: {},
      setupOrder: [],
      setupActiveIndex: null,
      stabilityHistory: [],
      apHistory: {},
    };
    console.log(`[Game:${roomId}] Initialized with config:`, this.state.config);
  }

  public updateConfig(newConfig: Partial<GameConfig>) {
    if (this.state.status !== GAME_STATUS.LOBBY) return;
    console.log(`[Game:${this.state.roomId}] Updating config:`, newConfig);
    this.state.config = { ...this.state.config, ...newConfig };
    this.state.globalStability = this.state.config.startingStability;

    if (newConfig.deckMode) {
      Object.values(this.state.players).forEach((player) => {
        player.drawPile = this.createPlayerDeck();
        player.discardPile = [];
      });
    }
  }

  private generateBoard(radius: number): Record<string, Tile> { // [SRS-FR-TERR-001]
    const board: Record<string, Tile> = {};
    for (let q = -radius; q <= radius; q++) {
      let r1 = Math.max(-radius, -q - radius);
      let r2 = Math.min(radius, -q + radius);
      for (let r = r1; r <= r2; r++) {
        const id = `${q},${r}`;
        const isResource = this.rng.next() > 0.4;
        board[id] = {
          id,
          q,
          r,
          ownerId: null,
          resourcePrefix: isResource ? this.rng.pick(RESOURCE_TYPES) : undefined,
        };
      }
    }
    return board;
  }

  public addPlayer(playerId: string, name: string) { // [SRS-FR-CORE-007] [SRS-SYS-NET-005]
    addPlayerAction(this.state, playerId, name, {
      maxPlayersPerRoom: config.maxPlayersPerRoom,
      createPlayerDeck: () => this.createPlayerDeck(),
      nextColorHex: () => this.rng.nextInt(0, 0xFFFFFF).toString(16).padStart(6, '0'),
    });
  }

  public removeLobbyPlayer(playerId: string): boolean {
    return removeLobbyPlayerAction(this.state, playerId);
  }

  public removeFinishedPlayer(playerId: string): boolean {
    if (this.state.status !== GAME_STATUS.FINISHED) return false;
    if (!this.state.players[playerId]) return false;

    removePlayerFromPlayAction(this.state, playerId);
    return true;
  }

  public startGame() { // [SRS-FR-CORE-007]
    this.state.turnOrder.forEach((playerId) => {
      const player = this.state.players[playerId];
      if (!player) {
        return;
      }
      player.hand = [];
      player.drawPile = this.createPlayerDeck();
      player.discardPile = [];
    });

    startSetupPhase(this.state, {
      generateBoard: (radius) => this.generateBoard(radius),
      addSystemChat: (text) => this.addChatMessage('SYSTEM', text),
    });
  }

  private handleSetupAction(playerId: string, action: ClientAction) {
    handleSetupAction(this.state, playerId, action, {
      addSystemChat: (text) => this.addChatMessage('SYSTEM', text),
      finalizeSetup: () => this.finalizeSetup(),
    });
  }

  private finalizeSetup() {
    finalizeSetupPhase(this.state, {
      refillHand: (playerId) => {
        const player = this.state.players[playerId];
        if (!player) {
          return;
        }
        this.refillHand(player);
      },
      enforceSupportLimits: (playerId) => this.enforceSupportLimits(playerId),
      checkCollapse: (playerId) => this.checkCollapse(playerId),
    });
  }

  public handleAction(playerId: string, action: ClientAction) {
    handleActionDispatch(this.state, playerId, action, {
      surrenderPlayer: (pid) => this.surrenderPlayer(pid),
      updateConfig: (nextConfig) => this.updateConfig(nextConfig),
      handleSetupAction: (pid, setupAction) => this.handleSetupAction(pid, setupAction),
      addChatMessage: (pid, text) => this.addChatMessage(pid, text),
      playCard: (pid, playAction) => this.playCard(pid, playAction),
      discardCard: (pid, cardId) => this.discardCard(pid, cardId),
      annexTile: (pid, tileId) => this.annexTile(pid, tileId),
      contestTile: (pid, tileId) => this.contestTile(pid, tileId),
      tradeResources: (pid, targetPlayerId, offer, request) => this.tradeResources(pid, targetPlayerId, offer, request),
      migratePopulation: (pid, targetPlayerId) => this.migratePopulation(pid, targetPlayerId),
      useCardAbility: (pid, cardId, abilityId, payload) => this.useCardAbility(pid, cardId, abilityId, payload),
      respondToRequest: (pid, requestId, accept) => this.respondToRequest(pid, requestId, accept),
      progressPhase: () => this.progressPhase(),
      advanceQuickWindow: () => this.advanceQuickWindow(),
      applyPostActionChecks: () => this.applyPostActionChecks(),
    });
  }

  private playCard(playerId: string, action: any) {
    playCardAction(this.state, playerId, action, {
      hasPolicy: (player, baseId) => hasPolicy(player, baseId),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      modifyStability: (amount) => this.modifyStability(amount),
      executeCardEffect: (pid, card, playAction) => this.executeCardEffect(pid, card, playAction),
      moveCardToDiscard: (pid, card) => this.moveCardToDiscard(pid, card),
      enforceSupportLimits: (pid) => this.enforceSupportLimits(pid),
      advanceQuickWindow: () => this.advanceQuickWindow(),
    });
  }

  private consumeMainAction(playerId: string) {
    consumeMainActionAction(this.state, playerId);
  }

  private discardCard(playerId: string, cardId: string) {
    const discardedCard = discardCardAction(this.state, playerId, cardId);
    this.moveCardToDiscard(playerId, discardedCard);
    const player = this.state.players[playerId];
    if (player) {
      this.addAnnouncement('action', `${player.name} discarded ${discardedCard.name}.`, { actorId: playerId });
    }
  }

  private tradeResources(playerId: string, targetPlayerId: string, offer: Record<string, number>, request: Record<string, number>) {
    tradeResourcesAction(this.state, playerId, targetPlayerId, offer, request, {
      consumeMainAction: (pid) => this.consumeMainAction(pid),
      sendRequest: (fromId, request) => this.sendRequest(fromId, request),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
    });
  }

  private migratePopulation(playerId: string, targetPlayerId: string) {
    migratePopulationAction(this.state, playerId, targetPlayerId, {
      consumeMainAction: (pid) => this.consumeMainAction(pid),
      sendRequest: (fromId, request) => this.sendRequest(fromId, request),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
    });
  }

  private executeCardEffect(playerId: string, card: Card, action: any) {
    executeCardEffectFlow(this.state, playerId, card, action, {
      getBaseId: (id) => getBaseCardId(id),
      annexTile: (pid, tileId, free) => this.annexTile(pid, tileId, free),
      contestTile: (pid, tileId) => this.contestTile(pid, tileId),
      sendRequest: (fromId, request) => this.sendRequest(fromId, request),
      modifyResources: (pid, changes) => this.modifyResources(pid, changes),
      applyAP: (pid, amount, bypassCap) => this.applyAP(pid, amount, bypassCap),
      modifyStability: (amount) => this.modifyStability(amount),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      drawCard: (pid) => this.drawCard(pid),
      enforceSupportLimits: (pid) => this.enforceSupportLimits(pid),
      hasPolicy: (player, baseId) => hasPolicy(player, baseId),
      mapRes: (resource) => mapResourceKey(resource),
    });
  }
  
  private useCardAbility(playerId: string, cardId: string, abilityId: string, payload: any) {
    useCardAbilityAction(this.state, playerId, cardId, abilityId, payload, {
      enforceSupportLimits: (pid) => this.enforceSupportLimits(pid),
      addAnnouncement: (kind, msg, ctx) => this.addAnnouncement(kind, msg, ctx),
    });
  }

  private annexTile(playerId: string, tileId: string, free: boolean = false) {
    annexTileAction(this.state, playerId, tileId, {
      hasPolicy: (player, baseId) => hasPolicy(player, baseId),
      applyAP: (pid, amount, bypassCap) => this.applyAP(pid, amount, bypassCap),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      enforceSupportLimits: (pid) => this.enforceSupportLimits(pid),
      checkCollapse: (pid) => this.checkCollapse(pid),
      rngNextInt: (min, max) => this.rng.nextInt(min, max),
    }, free);
  }

  private contestTile(playerId: string, tileId: string) {
    contestTileAction(this.state, playerId, tileId, {
      hasPolicy: (player, baseId) => hasPolicy(player, baseId),
      applyAP: (pid, amount, bypassCap) => this.applyAP(pid, amount, bypassCap),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      enforceSupportLimits: (pid) => this.enforceSupportLimits(pid),
      checkCollapse: (pid) => this.checkCollapse(pid),
      rngNextInt: (min, max) => this.rng.nextInt(min, max),
    });
  }

  private sendRequest(fromId: string, request: any) { // [SRS-FR-CARD-005]
    sendRequestFlow(this.state, fromId, request);
  }

  private respondToRequest(pid: string, reqId: string, accept: boolean) {
    respondToRequestFlow(this.state, pid, reqId, accept, (request) => this.resolveRequest(request), (kind, ms, ctx) => this.addAnnouncement(kind, ms, ctx));
  }

  private resolveRequest(req: GameRequest) { // [SRS-FR-CARD-005]
    resolveRequestFlow(this.state, req, {
      modifyResources: (playerId, changes) => this.modifyResources(playerId, changes),
      applyAP: (playerId, amount, bypassCap) => this.applyAP(playerId, amount, bypassCap),
      modifyStability: (amount) => this.modifyStability(amount),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      drawCard: (playerId) => this.drawCard(playerId),
      hasPolicy: (playerId, baseId) => {
        const player = this.state.players[playerId];
        return !!player && hasPolicy(player, baseId);
      },
      mapRes: (resource) => mapResourceKey(resource),
    });
  }

  public applyAP(playerId: string, amount: number, bypassCap: boolean = false) { // [SRS-FR-CARD-004]
    const p = this.state.players[playerId];
    if (!p) return;
    if (bypassCap) {
        p.advancementPoints += amount;
        return;
    }
    const caps = this.state.roundAPGained[playerId];
    const isOwnTurn = this.state.turnOrder[this.state.currentTurnIndex] === playerId;
    const allowed = isOwnTurn ? Math.max(0, this.state.config.apCapOwnTurn - (caps?.ownTurn || 0)) : Math.max(0, this.state.config.apCapOpponentTurn - (caps?.opponentTurn || 0));
    const actual = Math.min(amount, allowed);
    p.advancementPoints += actual;
    if (caps) { if (isOwnTurn) caps.ownTurn += actual; else caps.opponentTurn += actual; }
  }

  public modifyStability(amount: number) { // [SRS-FR-GLOB-001]
    if (amount > 0) this.state.stabilityRiseThisRound += amount;
    this.state.globalStability = Math.min(8, Math.max(0, this.state.globalStability + amount));
    if (this.state.globalStability === 0) {
        this.finishGame('GlobalLoss', 'Global Stability reached zero.');
    }
  }

  private modifyResources(playerId: string, changes: Partial<Record<'natural' | 'population' | 'technology', number>>) {
    modifyResourcesAction(this.state, playerId, changes, {
      enforceSupportLimits: (pid) => this.enforceSupportLimits(pid),
      checkCollapse: (pid) => this.checkCollapse(pid),
    });
  }

  private createPhaseFlowDeps(): PhaseFlowDeps {
    return {
      hasPolicy: (player, baseId) => hasPolicy(player, baseId),
      applyAP: (playerId, amount, bypassCap) => this.applyAP(playerId, amount, bypassCap),
      modifyStability: (amount) => this.modifyStability(amount),
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      sendRequest: (fromId, request) => this.sendRequest(fromId, request),
      drawCard: (playerId) => this.drawCard(playerId),
      modifyResources: (playerId, changes) => this.modifyResources(playerId, changes),
      enforceSupportLimits: (playerId) => this.enforceSupportLimits(playerId),
      checkCollapse: (playerId) => this.checkCollapse(playerId),
      finishGame: (winner, reason) => this.finishGame(winner, reason),
      refillHand: (playerId) => {
        const player = this.state.players[playerId];
        if (player) this.refillHand(player);
      },
      mapRes: (resource) => mapResourceKey(resource),
      rngPick: <T>(items: T[]) => this.rng.pick(items),
    };
  }

  private progressPhase() {
    progressPhaseFlow(
      this.state,
      this.createPhaseFlowDeps(),
      () => this.resolveUpkeepPhase(),
      (playerId) => this.resolveRefuelPhase(playerId),
    );
  }

  private advanceQuickWindow() {
    advanceQuickWindowFlow(this.state);
  }

  private resolveUpkeepPhase() { // [SRS-FR-ECON-005]
    resolveUpkeepPhaseFlow(this.state, this.createPhaseFlowDeps());
  }

  private eliminatePlayer(playerId: string) {
    eliminatePlayerAction(this.state, playerId, {
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      finishGame: (winner, reason) => this.finishGame(winner, reason),
    });
  }

  public surrenderPlayer(playerId: string): boolean {
    return surrenderPlayerAction(this.state, playerId, {
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
      finishGame: (winner, reason) => this.finishGame(winner, reason),
    });
  }

  private resolveRefuelPhase(playerId: string) { // [SRS-FR-CORE-006]
    resolveRefuelPhaseFlow(this.state, playerId, this.createPhaseFlowDeps());
  }

  private processWorldEvent() { // [SRS-FR-GLOB-004]
    processWorldEventFlow(this.state, this.createPhaseFlowDeps());
  }

  private resolveEventEffect(event: WorldEvent) {
    resolveEventEffectFlow(this.state, event, this.createPhaseFlowDeps());
  }

  private cleanupRound() {
    cleanupRoundFlow(this.state, this.createPhaseFlowDeps());
  }

  private shuffleCards<T>(items: T[]): T[] {
    const output = [...items];
    for (let i = output.length - 1; i > 0; i--) {
      const j = this.rng.nextInt(0, i);
      [output[i], output[j]] = [output[j], output[i]];
    }
    return output;
  }

  private createPlayerDeck(): Card[] {
    const mode = this.state.config.deckMode || 'Standard';
    return createPlayerDeckUtil(mode, {
      shuffleCards: <T>(items: T[]) => this.shuffleCards(items),
      rng: this.rng,
    });
  }

  private moveCardToDiscard(playerId: string, card: Card) {
    moveCardToDiscardAction(this.state, playerId, card);
  }

  private drawCard(playerId?: string): Card | null {
    return drawCardAction(this.state, playerId, {
      createPlayerDeck: () => this.createPlayerDeck(),
      shuffleCards: <T>(items: T[]) => this.shuffleCards(items),
      addSystemChat: (text) => this.addChatMessage('SYSTEM', text),
    });
  }

  private checkMilestones() {
    checkMilestonesFlow(this.state, this.createPhaseFlowDeps());
  }

  private applyPostActionChecks() {
    this.checkMilestones();
    this.checkVictory();

    for (const pid of [...this.state.turnOrder]) {
      if (!this.state.players[pid]) {
        continue;
      }

      this.enforceSupportLimits(pid);
      this.checkCollapse(pid);
    }
  }

  private checkVictory() { // [SRS-FR-GLOB-002]
    checkVictoryFlow(this.state, this.createPhaseFlowDeps());
  }

  private finishGame(winner: 'Players' | 'GlobalLoss', reason: string) { // [SRS-FR-GLOB-002]
      this.state.status = GAME_STATUS.FINISHED;
      this.state.result = buildGameResult(this.state, winner, reason);
      console.log(`[Game:${this.state.roomId}] Game Finished:`, this.state.result);
  }

  private checkCollapse(playerId: string) { // [SRS-FR-ECON-006]
    checkCollapseAction(this.state, playerId, {
      addAnnouncement: (kind, message, context) => this.addAnnouncement(kind, message, context),
    });
  }

  private enforceSupportLimits(playerId: string) { // [SRS-FR-ECON-004]
    enforceSupportLimitsAction(this.state, playerId, {
      hasPolicy: (player, baseId) => hasPolicy(player, baseId),
    });
  }

  private refillHand(player: Player) { // [SRS-FR-CORE-006]
    refillHandAction(this.state, player.id, {
      createPlayerDeck: () => this.createPlayerDeck(),
      shuffleCards: <T>(items: T[]) => this.shuffleCards(items),
      addSystemChat: (text) => this.addChatMessage('SYSTEM', text),
    });
  }

  private addAnnouncement(kind: GameAnnouncement['kind'], message: string, context: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>> = {}) {
    addAnnouncementUtil(this.state, kind, message, context);
  }

  public addChatMessage(playerId: string, text: string) {
    addChatMessageUtil(this.state, playerId, text);
  }
}
