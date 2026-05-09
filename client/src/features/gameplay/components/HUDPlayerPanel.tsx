import { Badge, Button, Card, Divider, Group, Stack, Text, Popover, ActionIcon } from '@mantine/core';
import { motion } from 'framer-motion';
import { IconAlertTriangle, IconMoodSmile } from '@tabler/icons-react';
import { HUDResourceStats } from './HUDResourceStats';
import { FACTIONS } from '@board-game/shared';
import type { ReactionEmoji } from '@board-game/shared';
import { renderResourceText } from '../../../shared/ui';
import { TURN_FLOW_COPY, getTurnBadgeLabel, type GamePhase } from '../../../utils/turnFlowText';
import { useGameStore } from '../../../store/useGameStore';
import { ReactionBubble } from './ReactionBubble';

interface HUDPlayerPanelProps {
  me: any;
  isSetup: boolean;
  isMySetupTurn: boolean;
  isMyTurn: boolean;
  currentPhase: GamePhase;
  activeExternalEvent: any;
  phaseInstruction: string;
  takenCountryIds: Set<string>;
  onSelectCountry: (countryId: string) => void;
  maxPop: number;
  maxTech: number;
}

export function HUDPlayerPanel({
  me,
  isSetup,
  isMySetupTurn,
  isMyTurn,
  currentPhase,
  activeExternalEvent,
  phaseInstruction,
  takenCountryIds,
  onSelectCountry,
  maxPop,
  maxTech,
}: HUDPlayerPanelProps) {
  const dispatchAction = useGameStore((s) => s.dispatchAction);

  const EMOJI_MAP: { key: ReactionEmoji; char: string }[] = [
    { key: 'like', char: '👍' },
    { key: 'heart', char: '❤️' },
    { key: 'laugh', char: '😂' },
    { key: 'wow', char: '😲' },
    { key: 'sad', char: '😢' },
    { key: 'angry', char: '😡' },
  ];

  return (
    <Card
      component={motion.div}
      initial={{ x: -50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 100, delay: 0.1 }}
      shadow="xl"
      p="xs"
      style={{ pointerEvents: 'auto', width: 'min(100%, 17.5rem)', flex: '1 1 15rem', position: 'relative' }}
    >
      <ReactionBubble playerId={me.id} />
      <Stack gap="xs">
        <Group justify="space-between">
          <Group gap={4}>
            <Text fw={900} c={me.color} size="sm" tt="uppercase" style={{ letterSpacing: 1 }}>
              {me.name}
            </Text>
            <Popover width={200} position="top" withArrow shadow="md">
              <Popover.Target>
                <ActionIcon variant="subtle" size="sm" radius="xl" color="gray">
                  <IconMoodSmile size={14} />
                </ActionIcon>
              </Popover.Target>
              <Popover.Dropdown p={8}>
                <Group gap={8} justify="center">
                  {EMOJI_MAP.map((emoji) => (
                    <ActionIcon
                      key={emoji.key}
                      variant="light"
                      size="lg"
                      radius="xl"
                      onClick={() => dispatchAction({ type: 'SEND_REACTION', emoji: emoji.key })}
                    >
                      <Text size="lg">{emoji.char}</Text>
                    </ActionIcon>
                  ))}
                </Group>
              </Popover.Dropdown>
            </Popover>
          </Group>
          <Badge color={isSetup ? (isMySetupTurn ? 'green' : 'gray') : (isMyTurn ? 'green' : 'gray')} variant="filled" size="sm">
            {isSetup ? (isMySetupTurn ? TURN_FLOW_COPY.setupTurn.toUpperCase() : 'SETUP') : getTurnBadgeLabel(isMyTurn, currentPhase)}
          </Badge>
        </Group>

        {me.isCollapsed && (
          <Badge color="red" variant="filled" size="sm" fullWidth>
            {TURN_FLOW_COPY.collapsedBadge}
          </Badge>
        )}

        {activeExternalEvent && (
          <Card p="xs" radius="sm" bg="red.8" c="white">
            <Stack gap={4}>
              <Group gap="xs" wrap="nowrap">
                <IconAlertTriangle size={14} />
                <Text size="xs" fw={800} tt="uppercase" style={{ letterSpacing: 0.8 }}>
                  External Event Active
                </Text>
              </Group>
              <Text size="xs" fw={700}>{activeExternalEvent.name}</Text>
              <Text size="xs" lh={1.3} c="rgba(255,255,255,0.9)" component="div">
                {renderResourceText(activeExternalEvent.description)}
              </Text>
            </Stack>
          </Card>
        )}

        <Text size="xs" c="dimmed" lh={1.3}>{phaseInstruction}</Text>

        {isSetup && (
          <Stack gap={6}>
            {!me.countryId && isMySetupTurn && (
              <>
                <Text size="xs" fw={700} c="dimmed">Select Country</Text>
                {FACTIONS.map((country) => {
                  const takenByOther = takenCountryIds.has(country.id) && me.countryId !== country.id;
                  return (
                    <Button
                      key={country.id}
                      size="xs"
                      variant={takenByOther ? 'light' : 'filled'}
                      color={takenByOther ? 'gray' : 'teal'}
                      disabled={takenByOther}
                      onClick={() => onSelectCountry(country.id)}
                      fullWidth
                    >
                      {country.name}
                    </Button>
                  );
                })}
              </>
            )}
            {me.countryId && (
              <Text size="xs" c="dimmed">
                Country: {FACTIONS.find((c) => c.id === me.countryId)?.name ?? me.countryId}
              </Text>
            )}
          </Stack>
        )}

        <Divider opacity={0.1} />
        <HUDResourceStats player={me} maxPop={maxPop} maxTech={maxTech} />
      </Stack>
    </Card>
  );
}
