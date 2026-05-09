import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { ActionIcon, Badge, Button, Card, Group, Kbd, Stack, Text, Tooltip } from '@mantine/core';
import { motion } from 'framer-motion';
import { IconBellRinging, IconKeyboard } from '@tabler/icons-react';
import { TURN_FLOW_ACTION_LABELS, type GamePhase } from '../../../utils/turnFlowText';

interface HUDActionPanelProps {
  unreadAnnouncementCount: number;
  announcementsCount: number;
  onOpenAnnouncementLog: () => void;
  gameStatus: string;
  isMyTurn: boolean;
  canAdvanceCollapsedTurn: boolean;
  onAdvancePhase: () => void;
  phase: GamePhase;
  quickWindowActiveIndex: number | null;
  quickWindowOrder: string[];
  socketId: string;
  canAdvanceCollapsedQuickWindow: boolean;
  onPassQuickWindow: () => void;
  isSetup: boolean;
  setupActivePlayerName: string;
  roundNumber: number;
  activePlayerName: string;
  canOfferTrade: boolean;
  onOpenTradeComposer: () => void;
  onOpenShortcutsHelp: () => void;
}

export function HUDActionPanel({
  unreadAnnouncementCount,
  announcementsCount,
  onOpenAnnouncementLog,
  gameStatus,
  isMyTurn,
  canAdvanceCollapsedTurn,
  onAdvancePhase,
  phase,
  quickWindowActiveIndex,
  quickWindowOrder,
  socketId,
  canAdvanceCollapsedQuickWindow,
  onPassQuickWindow,
  isSetup,
  setupActivePlayerName,
  roundNumber,
  activePlayerName,
  canOfferTrade,
  onOpenTradeComposer,
  onOpenShortcutsHelp,
}: HUDActionPanelProps) {
  const canPassQuickWindow = gameStatus === GAME_STATUS.PLAYING
    && phase === TURN_PHASE.QUICK_WINDOW
    && quickWindowActiveIndex !== null
    && (quickWindowOrder[quickWindowActiveIndex] === socketId || canAdvanceCollapsedQuickWindow);

  return (
    <Card
      component={motion.div}
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 100, delay: 0.2 }}
      shadow="xl"
      p="xs"
      style={{ pointerEvents: 'auto', width: 'min(100%, 17.5rem)', flex: '1 1 15rem' }}
    >
      <Stack gap="xs">
        <Group justify="space-between" align="center" gap="xs">
          <Text size="xs" fw={900} tt="uppercase" c="dimmed" style={{ letterSpacing: 1 }}>
            Log Access
          </Text>
          <Group gap={4}>
            <Tooltip label="Open keyboard shortcuts (? / Esc)" withArrow>
              <ActionIcon
                variant="light"
                color="gameBlue"
                aria-label="Open keyboard shortcuts"
                onClick={onOpenShortcutsHelp}
              >
                <IconKeyboard size={16} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={(
              <Group gap={4}>
                <Text size="xs">Open announcement log</Text>
                <Kbd size="xs">L</Kbd>
              </Group>
            )} withArrow>
              <ActionIcon
                variant="light"
                color={unreadAnnouncementCount > 0 ? 'orange' : 'gray'}
                aria-label="Open announcement log"
                onClick={onOpenAnnouncementLog}
              >
                <IconBellRinging size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>

        {unreadAnnouncementCount > 0 && (
          <Badge size="xs" color="orange" variant="light" fullWidth>
            {unreadAnnouncementCount} new announcement{unreadAnnouncementCount === 1 ? '' : 's'}
          </Badge>
        )}

        {gameStatus === GAME_STATUS.PLAYING && (isMyTurn || canAdvanceCollapsedTurn) && (
          <Button
            onClick={onAdvancePhase}
            variant="gradient"
            gradient={{ from: 'indigo', to: 'cyan' }}
            size="xs"
            fullWidth
            className="glass-button"
          >
            {canAdvanceCollapsedTurn
              ? TURN_FLOW_ACTION_LABELS.collapsedTurn.toUpperCase()
              : TURN_FLOW_ACTION_LABELS.advancePhase.toUpperCase()}
          </Button>
        )}

        {canPassQuickWindow && (
          <Button
            onClick={onPassQuickWindow}
            variant="filled"
            color="orange"
            size="xs"
            fullWidth
            className="glass-button"
          >
            {canAdvanceCollapsedQuickWindow
              ? TURN_FLOW_ACTION_LABELS.collapsedResponse.toUpperCase()
              : TURN_FLOW_ACTION_LABELS.passResponse.toUpperCase()}
          </Button>
        )}

        {canOfferTrade && (
          <Button
            onClick={onOpenTradeComposer}
            variant="light"
            color="teal"
            size="xs"
            fullWidth
          >
            OPEN TRADE
          </Button>
        )}

        <Text size="xs" c="dimmed" ta="right" fw={700}>
          {isSetup
            ? `SETUP • ${setupActivePlayerName.toUpperCase()}`
            : `ROUND ${roundNumber} • ${activePlayerName.toUpperCase()}`}
        </Text>

        {announcementsCount === 0 && (
          <Text size="xs" c="dimmed" ta="right">
            No announcements yet
          </Text>
        )}
      </Stack>
    </Card>
  );
}
