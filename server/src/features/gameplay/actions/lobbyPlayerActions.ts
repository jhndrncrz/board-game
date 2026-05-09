import { GameState, Player , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

export interface AddPlayerDeps {
  maxPlayersPerRoom: number;
  createPlayerDeck: () => Player['drawPile'];
  nextColorHex: () => string;
}

export function addPlayerAction(state: GameState, playerId: string, name: string, deps: AddPlayerDeps): void {
  if (state.status !== GAME_STATUS.LOBBY) return;
  if (Object.keys(state.players).length >= deps.maxPlayersPerRoom) return;

  state.players[playerId] = {
    id: playerId,
    name,
    color: `#${deps.nextColorHex()}`,
    isReady: false,
    resources: { natural: 5, population: 3, technology: 1 },
    advancementPoints: 0,
    hand: [],
    drawPile: deps.createPlayerDeck(),
    discardPile: [],
    activePolicies: [],
    isCollapsed: false,
    collapseTurns: 0,
    hasPlayedMainActionThisTurn: false,
    cardStorage: {},
    roundFlags: { coopPlayed: false, selfishPlayed: false, tradesDone: 0, tilesAnnexed: 0, popRecovered: 0 },
    oncePerRoundActionsUsed: [],
    factionPerkUsedThisRound: false,
  };

  state.roundAPGained[playerId] = { ownTurn: 0, opponentTurn: 0 };
  if (!state.turnOrder.includes(playerId)) {
    state.turnOrder.push(playerId);
  }
}

export function removeLobbyPlayerAction(state: GameState, playerId: string): boolean {
  if (state.status !== GAME_STATUS.LOBBY && state.status !== GAME_STATUS.SETUP) return false;
  if (!state.players[playerId]) return false;

  if (state.status === GAME_STATUS.SETUP) {
    const setupOrder = state.setupOrder ?? [];
    const setupIdx = setupOrder.indexOf(playerId);
    if (setupIdx !== -1) {
      setupOrder.splice(setupIdx, 1);

      let nextSetupActiveIndex = state.setupActiveIndex;
      if (nextSetupActiveIndex !== null && nextSetupActiveIndex !== undefined) {
        if (nextSetupActiveIndex > setupIdx) {
          nextSetupActiveIndex--;
        }
        if (nextSetupActiveIndex >= setupOrder.length) {
          nextSetupActiveIndex = setupOrder.length === 0 ? null : setupOrder.length - 1;
        }
        state.setupActiveIndex = nextSetupActiveIndex;
      }
    }

    Object.values(state.board).forEach((tile) => {
      if (tile.ownerId === playerId) {
        tile.ownerId = null;
        tile.isHome = false;
      }
    });
  }

  delete state.players[playerId];
  delete state.roundAPGained[playerId];

  const turnIdx = state.turnOrder.indexOf(playerId);
  if (turnIdx !== -1) {
    state.turnOrder.splice(turnIdx, 1);
    if (state.currentTurnIndex >= state.turnOrder.length) {
      state.currentTurnIndex = 0;
    }
  }

  return true;
}
