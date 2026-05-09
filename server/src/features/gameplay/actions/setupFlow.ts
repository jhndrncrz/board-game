import { ClientAction, COUNTRY_PROFILES, GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

interface StartSetupOptions {
  generateBoard: (radius: number) => GameState['board'];
  addSystemChat: (text: string) => void;
}

interface HandleSetupOptions {
  addSystemChat: (text: string) => void;
  finalizeSetup: () => void;
}

interface FinalizeSetupOptions {
  refillHand: (playerId: string) => void;
  enforceSupportLimits: (playerId: string) => void;
  checkCollapse: (playerId: string) => void;
}

export function startSetupPhase(state: GameState, options: StartSetupOptions): void {
  if (state.turnOrder.length === 0) {
    return;
  }

  state.board = options.generateBoard(state.config.boardRadius);
  state.status = GAME_STATUS.SETUP;
  state.currentTurnIndex = 0;
  state.phase = TURN_PHASE.MAIN_ACTION;
  state.roundNumber = 1;
  state.setupOrder = [...state.turnOrder];
  state.setupActiveIndex = 0;
  state.quickWindowOrder = [];
  state.quickWindowActiveIndex = null;
  state.hasPassedQuickWindow = {};

  Object.values(state.board).forEach((tile) => {
    tile.ownerId = null;
    tile.isHome = false;
  });

  state.turnOrder.forEach((playerId) => {
    const player = state.players[playerId];
    if (!player) {
      return;
    }

    player.countryId = undefined;
    player.resources = { natural: 0, population: 0, technology: 0 };
    player.hand = [];
    player.hasPlayedMainActionThisTurn = false;
    player.oncePerRoundActionsUsed = [];
    player.factionPerkUsedThisRound = false;
    player.roundFlags = {
      coopPlayed: false,
      selfishPlayed: false,
      tradesDone: 0,
      tilesAnnexed: 0,
      popRecovered: 0,
    };
    state.roundAPGained[playerId] = { ownTurn: 0, opponentTurn: 0 };
  });

  const openingPlayerId = state.setupOrder[0];
  const openingPlayerName = openingPlayerId ? state.players[openingPlayerId]?.name : undefined;
  options.addSystemChat(`${openingPlayerName || 'Player 1'} begins setup: choose a country, then claim Home and Support tiles.`);
}

export function handleSetupAction(
  state: GameState,
  playerId: string,
  action: ClientAction,
  options: HandleSetupOptions,
): void {
  const setupOrder = state.setupOrder ?? [];
  const setupIndex = state.setupActiveIndex;

  if (setupIndex === null || setupIndex === undefined) {
    throw new Error('Setup is not active');
  }

  if (setupIndex < 0 || setupIndex >= setupOrder.length) {
    throw new Error('Setup turn index is invalid');
  }

  const activeSetupPlayerId = setupOrder[setupIndex];
  const activeSetupPlayer = state.players[activeSetupPlayerId];
  if (playerId !== activeSetupPlayerId) {
    throw new Error(`It is ${activeSetupPlayer?.name || 'another player'}'s setup turn`);
  }

  const player = state.players[playerId];
  if (!player) {
    throw new Error('Player not found');
  }

  if (action.type === 'SELECT_COUNTRY') {
    const profile = COUNTRY_PROFILES.find((country) => country.id === action.countryId);
    if (!profile) {
      throw new Error('Invalid country selection');
    }

    const taken = Object.values(state.players).some((p) => p.id !== playerId && p.countryId === action.countryId);
    if (taken) {
      throw new Error('This country is already selected');
    }

    player.countryId = profile.id;
    player.resources = { ...profile.startingResources };
    options.addSystemChat(`${player.name} selected ${profile.name}.`);
    return;
  }

  if (action.type === 'CLAIM_SETUP_TILE') {
    if (!player.countryId) {
      throw new Error('Select a country first');
    }

    const tile = state.board[action.tileId];
    if (!tile) {
      throw new Error('Tile not found');
    }
    if (tile.ownerId) {
      throw new Error('Tile is already claimed');
    }

    const hasHome = Object.values(state.board).some((t) => t.ownerId === playerId && t.isHome);
    const hasSupport = Object.values(state.board).some((t) => t.ownerId === playerId && !t.isHome);

    if (action.asHome) {
      if (hasHome) {
        throw new Error('Home tile already selected');
      }

      tile.ownerId = playerId;
      tile.isHome = true;
      options.addSystemChat(`${player.name} claimed Home tile ${tile.id}.`);
      return;
    }

    if (!hasHome) {
      throw new Error('Claim your Home tile first');
    }
    if (hasSupport) {
      throw new Error('Support tile already selected');
    }

    tile.ownerId = playerId;
    tile.isHome = false;
    options.addSystemChat(`${player.name} claimed Support tile ${tile.id}.`);

    const nowHasSupport = Object.values(state.board).some((t) => t.ownerId === playerId && !t.isHome);
    if (hasHome && nowHasSupport) {
      const nextSetupIndex = setupIndex + 1;
      state.setupActiveIndex = nextSetupIndex;
      if (nextSetupIndex >= setupOrder.length) {
        options.finalizeSetup();
      } else {
        const nextId = setupOrder[nextSetupIndex];
        const nextName = nextId ? state.players[nextId]?.name : undefined;
        options.addSystemChat(`${nextName || 'Next player'} is now setting up.`);
      }
    }
    return;
  }

  throw new Error('Invalid setup action');
}

export function finalizeSetupPhase(state: GameState, options: FinalizeSetupOptions): void {
  state.status = GAME_STATUS.PLAYING;
  state.setupActiveIndex = null;
  state.setupOrder = [];
  state.currentTurnIndex = 0;
  state.phase = TURN_PHASE.MAIN_ACTION;
  state.roundNumber = 1;

  state.turnOrder.forEach((playerId) => {
    const player = state.players[playerId];
    if (!player) {
      return;
    }

    options.refillHand(playerId);
    player.hasPlayedMainActionThisTurn = false;
    state.roundAPGained[playerId] = { ownTurn: 0, opponentTurn: 0 };
    options.enforceSupportLimits(playerId);
    options.checkCollapse(playerId);
  });
}
