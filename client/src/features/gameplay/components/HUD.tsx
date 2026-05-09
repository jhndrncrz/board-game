import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { Box, Group } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../../store';
import { useState, useEffect, useRef } from 'react';
import { Chat } from '../../chat';
import { soundManager } from '../../../utils';
import { HUDProgressSection } from './HUDProgressSection';
import { HUDMilestonesDrawer } from './HUDMilestonesDrawer';
import { WorldEventOverlay } from '../../../shared/ui';
import { NotificationSystem } from './NotificationSystem';
import { HUDOpponentList } from './HUDOpponentList';
import { HUDAnnouncementBanner } from './HUDAnnouncementBanner';
import { HUDCardPlayOverlay } from './HUDCardPlayOverlay';
import { HUDPhaseIndicatorOverlay } from './HUDPhaseIndicatorOverlay';
import { HUDAnnouncementLogDrawer } from './HUDAnnouncementLogDrawer';
import { HUDPlayerPanel } from './HUDPlayerPanel';
import { HUDActionPanel } from './HUDActionPanel';
import { HUDTradeComposer } from './HUDTradeComposer';
import { KeyboardShortcutsHelpModal } from './KeyboardShortcutsHelpModal';
import { getHUDPhaseInstruction } from './getPhaseInstruction';

export const HUD = () => { // [SRS-UI-HUD-001]
    const { gameState, socketId, dispatchAction } = useGameStore();
    const [showEvent, setShowEvent] = useState(false);
    const [showMilestones, setShowMilestones] = useState(false);
    const [showAnnouncementLog, setShowAnnouncementLog] = useState(false);
    const [showTradeComposer, setShowTradeComposer] = useState(false);
    const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
    const [seenAnnouncementCount, setSeenAnnouncementCount] = useState(0);
    const seededAnnouncementCount = useRef(false);

    const isEditableTarget = (target: EventTarget | null) => {
        if (!(target instanceof HTMLElement)) return false;
        const tagName = target.tagName.toLowerCase();
        return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || target.isContentEditable;
    };

    useEffect(() => {
        if (gameState?.currentWorldEvent) {
            setShowEvent(true);
            const timer = setTimeout(() => setShowEvent(false), 8000);
            return () => clearTimeout(timer);
        }
    }, [gameState?.currentWorldEvent]);

    useEffect(() => {
        if (!seededAnnouncementCount.current && gameState?.announcements) {
            setSeenAnnouncementCount(gameState.announcements.length);
            seededAnnouncementCount.current = true;
        }
    }, [gameState?.announcements?.length]);

    const me = gameState?.players?.[socketId];
    const isMyTurn = !!gameState && gameState.turnOrder[gameState.currentTurnIndex] === socketId;
    
    // Trade Strictness: Must have a Trade Policy to use Open Trade, or play a Trade card directly.
    const hasTradePolicy = me?.activePolicies.some(p => ['p_common_market', 'p_equal_access', 'p_regional_coop'].includes(p.id)) || false;

    const canOfferTrade = !!gameState
      && gameState.status === GAME_STATUS.PLAYING
      && gameState.phase === TURN_PHASE.MAIN_ACTION
      && !!me
      && isMyTurn
      && !me.hasPlayedMainActionThisTurn
      && hasTradePolicy;

    useEffect(() => {
      if (showTradeComposer && !canOfferTrade) {
        setShowTradeComposer(false);
      }
    }, [canOfferTrade, showTradeComposer]);

    if (!gameState || gameState.status === GAME_STATUS.LOBBY) return null;

    if (!me) return null;

    const isSetup = gameState.status === GAME_STATUS.SETUP;
    const activePlayerId = gameState.turnOrder[gameState.currentTurnIndex];
    const activePlayer = gameState.players[activePlayerId];
    const isActivePlayerCollapsed = !!activePlayer?.isCollapsed;
    const canAdvanceCollapsedTurn = !isMyTurn && isActivePlayerCollapsed && gameState.phase !== TURN_PHASE.QUICK_WINDOW;
    const quickResponderId = gameState.phase === TURN_PHASE.QUICK_WINDOW && gameState.quickWindowActiveIndex !== null
        ? gameState.quickWindowOrder[gameState.quickWindowActiveIndex]
        : null;
    const quickResponder = quickResponderId ? gameState.players[quickResponderId] : null;
    const canAdvanceCollapsedQuickWindow = gameState.phase === TURN_PHASE.QUICK_WINDOW
        && !!quickResponder?.isCollapsed
        && quickResponderId !== socketId;
    const activePlayerName = activePlayer?.name ?? 'Unknown';
    const setupOrder = gameState.setupOrder ?? [];
    const setupActiveIndex = gameState.setupActiveIndex ?? null;
    const setupActivePlayerId = setupActiveIndex !== null ? setupOrder[setupActiveIndex] : null;
    const setupActivePlayerName = setupActivePlayerId ? (gameState.players[setupActivePlayerId]?.name ?? 'Unknown') : 'Unknown';
    const isMySetupTurn = isSetup && setupActivePlayerId === socketId;
    const threshold = gameState.config.victoryThresholdBase + (gameState.turnOrder.length * gameState.config.victoryThresholdPerPlayer);
    const totalAP = Object.values(gameState.players).reduce((sum, p: any) => sum + p.advancementPoints, 0);
    const activeExternalEvent = gameState.currentWorldEvent;
    const announcements = gameState.announcements ?? [];
    const unreadAnnouncementCount = Math.max(0, announcements.length - seenAnnouncementCount);
    const pendingRequests = gameState.pendingRequests.filter((r) => r.toPlayerId === socketId);

    useHotkeys([
      ['l', (event) => {
        if (isEditableTarget(event.target)) return;
        event.preventDefault();
        setSeenAnnouncementCount(announcements.length);
        setShowAnnouncementLog(true);
      }],
      ['space', (event) => {
        if (isEditableTarget(event.target)) return;
        if (gameState.status !== GAME_STATUS.PLAYING) return;

        const canAdvancePhase = isMyTurn || canAdvanceCollapsedTurn;
        const canPassQuickWindow = gameState.phase === TURN_PHASE.QUICK_WINDOW
          && (quickResponderId === socketId || canAdvanceCollapsedQuickWindow);

        if (!canAdvancePhase && !canPassQuickWindow) return;

        event.preventDefault();
        soundManager.play('click');

        if (canPassQuickWindow) {
          dispatchAction({ type: 'PASS_QUICK_WINDOW' });
          return;
        }

        dispatchAction({ type: 'NEXT_PHASE' });
      }],
      ['mod+/', (event) => {
        if (isEditableTarget(event.target)) return;
        event.preventDefault();
        setShowShortcutsHelp(true);
      }],
      ['?', (event) => {
        if (isEditableTarget(event.target)) return;
        event.preventDefault();
        setShowShortcutsHelp(true);
      }],
    ]);

    const myHomeTile = Object.values(gameState.board).find((t: any) => t.ownerId === socketId && t.isHome);
    const mySupportTile = Object.values(gameState.board).find((t: any) => t.ownerId === socketId && !t.isHome);
    const takenCountryIds = new Set(Object.values(gameState.players).map((p: any) => p.countryId).filter(Boolean));

    const phaseInstruction = getHUDPhaseInstruction({
        isSetup,
        isMySetupTurn,
        hasCountry: !!me.countryId,
        hasHomeTile: !!myHomeTile,
        hasSupportTile: !!mySupportTile,
        setupActivePlayerName,
        isCollapsed: !!me.isCollapsed,
        isMyTurn,
        activePlayerName,
        isActivePlayerCollapsed,
        phase: gameState.phase,
        quickWindowActiveIndex: gameState.quickWindowActiveIndex,
        quickWindowOrder: gameState.quickWindowOrder,
        players: gameState.players,
        socketId,
    });

    const handlePassPhase = () => {
        soundManager.play('click');
        dispatchAction({ type: 'NEXT_PHASE' });
    };

    const handleRespond = (requestId: string, accept: boolean) => {
        soundManager.play('click');
        dispatchAction({ type: 'RESPOND_TO_REQUEST', requestId, accept });
    };

    const handleSelectCountry = (countryId: string) => {
        soundManager.play('click');
        dispatchAction({ type: 'SELECT_COUNTRY', countryId });
    };

    const handleOfferTrade = (payload: {
      targetPlayerId: string;
      offer: { natural: number; population: number; technology: number };
      request: { natural: number; population: number; technology: number };
    }) => {
      soundManager.play('click');
      dispatchAction({
        type: 'TRADE_RESOURCES',
        targetPlayerId: payload.targetPlayerId,
        offer: payload.offer,
        request: payload.request,
      });
      setShowTradeComposer(false);
    };

    let myPopTiles = 0;
    let myTechTiles = 0;
    Object.values(gameState.board).forEach((t: any) => {
        if (t.ownerId === socketId) {
            if (t.resourcePrefix === 'Population') myPopTiles++;
            if (t.resourcePrefix === 'Technology') myTechTiles++;
        }
    });

    const maxPop = me.resources.natural + myPopTiles;
    const maxTech = me.resources.population + myTechTiles;

    return (
    <AnimatePresence>
      <Box
        component={motion.div}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        pos="absolute"
        top={0}
        left={0}
        p={{ base: 'xs', sm: 'md' }}
        w="100%"
        h="100%"
        style={{ pointerEvents: 'none', zIndex: 1000 }}
      >
        <Group justify="space-between" align="flex-start" gap="xs" wrap="wrap">
          <HUDPlayerPanel
            me={me}
            isSetup={isSetup}
            isMySetupTurn={isMySetupTurn}
            isMyTurn={isMyTurn}
            currentPhase={gameState.phase}
            activeExternalEvent={activeExternalEvent}
            phaseInstruction={phaseInstruction}
            takenCountryIds={takenCountryIds}
            onSelectCountry={handleSelectCountry}
            maxPop={maxPop}
            maxTech={maxTech}
          />

          <HUDProgressSection
            totalAP={totalAP}
            threshold={threshold}
            globalStability={gameState.globalStability}
            showMilestones={showMilestones}
            onToggleMilestones={() => {
              soundManager.play('click');
              setShowMilestones(!showMilestones);
            }}
          />

          <HUDActionPanel
            unreadAnnouncementCount={unreadAnnouncementCount}
            announcementsCount={announcements.length}
            onOpenAnnouncementLog={() => {
              soundManager.play('click');
              setSeenAnnouncementCount(announcements.length);
              setShowAnnouncementLog(true);
            }}
            gameStatus={gameState.status}
            isMyTurn={isMyTurn}
            canAdvanceCollapsedTurn={canAdvanceCollapsedTurn}
            onAdvancePhase={handlePassPhase}
            phase={gameState.phase}
            quickWindowActiveIndex={gameState.quickWindowActiveIndex}
            quickWindowOrder={gameState.quickWindowOrder}
            socketId={socketId}
            canAdvanceCollapsedQuickWindow={canAdvanceCollapsedQuickWindow}
            onPassQuickWindow={() => dispatchAction({ type: 'PASS_QUICK_WINDOW' })}
            isSetup={isSetup}
            setupActivePlayerName={setupActivePlayerName}
            roundNumber={gameState.roundNumber}
            activePlayerName={activePlayerName}
            canOfferTrade={canOfferTrade}
            onOpenTradeComposer={() => setShowTradeComposer((current) => !current)}
            onOpenShortcutsHelp={() => setShowShortcutsHelp(true)}
          />
        </Group>

        <Box mt="sm" style={{ display: 'flex', justifyContent: 'flex-end', pointerEvents: 'auto' }}>
          <HUDTradeComposer
            opened={showTradeComposer}
            players={gameState.players}
            socketId={socketId}
            onClose={() => setShowTradeComposer(false)}
            onSubmit={handleOfferTrade}
          />
        </Box>

        <NotificationSystem
          pendingRequests={pendingRequests}
          players={gameState.players}
          onRespond={handleRespond}
        />

        <HUDAnnouncementBanner announcements={announcements} />
        <HUDCardPlayOverlay announcements={announcements} players={gameState.players} />
      <HUDPhaseIndicatorOverlay phase={gameState.phase} />

        <HUDMilestonesDrawer
          mounted={showMilestones}
          milestones={gameState.milestones}
          requiredCount={gameState.config.sdgMilestonesRequired}
        />

        <HUDAnnouncementLogDrawer
          opened={showAnnouncementLog}
          onClose={() => setShowAnnouncementLog(false)}
          announcements={announcements}
        />

        <KeyboardShortcutsHelpModal
          opened={showShortcutsHelp}
          onClose={() => setShowShortcutsHelp(false)}
        />

        <WorldEventOverlay
          mounted={showEvent}
          event={gameState.currentWorldEvent}
        />

        <HUDOpponentList gameState={gameState} socketId={socketId} />

        <Chat floating height={350} />
      </Box>
    </AnimatePresence>
  );
};
