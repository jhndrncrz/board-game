import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
export const handleTileInteraction = ({
  gameState,
  socketId,
  tileId,
  dispatchAction,
}: {
  gameState: any;
  socketId: string;
  tileId: string;
  dispatchAction: (action: any) => void;
}) => {
  const tile = gameState?.board?.[tileId];
  if (!tile) return;
  if (tile.ownerId === socketId) return;

  if (gameState.status === GAME_STATUS.SETUP) {
    const setupActiveIndex = gameState.setupActiveIndex ?? null;
    const isMySetupTurn = setupActiveIndex !== null
      && (gameState.setupOrder || [])[setupActiveIndex] === socketId;

    if (isMySetupTurn && !tile.ownerId) {
      const hasHome = Object.values(gameState.board).some((t: any) => t.ownerId === socketId && t.isHome);
      dispatchAction({ type: 'CLAIM_SETUP_TILE', tileId, asHome: !hasHome });
    }
    return;
  }

  if (!tile.ownerId) {
    dispatchAction({ type: 'ANNEX_TILE', tileId });
  } else {
    dispatchAction({ type: 'CONTEST_TILE', tileId });
  }
};
