import { Button, Card, Divider, Group, NumberInput, Select, Stack, Text, Alert } from '@mantine/core';
import { useEffect, useState } from 'react';
import { Player } from '@board-game/shared';
import { IconAlertCircle, IconUsersGroup } from '@tabler/icons-react';
import { StatePanel } from '../../../shared/ui';

interface TradePayload {
  targetPlayerId: string;
  offer: {
    natural: number;
    population: number;
    technology: number;
  };
  request: {
    natural: number;
    population: number;
    technology: number;
  };
}

interface HUDTradeComposerProps {
  opened: boolean;
  players: Record<string, Player>;
  socketId: string;
  onClose: () => void;
  onSubmit: (payload: TradePayload) => void;
}

function clampAmount(value: number | string): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  return Math.max(0, Math.floor(parsed));
}

function validateTradeResources(
  offer: { natural: number; population: number; technology: number },
  request: { natural: number; population: number; technology: number },
) {
  const offerTotal = offer.natural + offer.population + offer.technology;
  const requestTotal = request.natural + request.population + request.technology;

  if (offerTotal === 0 && requestTotal === 0) {
    return { isValid: false, error: 'Offer at least one resource or request something in return' };
  }

  if (offerTotal < 0 || requestTotal < 0) {
    return { isValid: false, error: 'Resource amounts cannot be negative' };
  }

  return { isValid: true };
}

export function HUDTradeComposer({ opened, players, socketId, onClose, onSubmit }: HUDTradeComposerProps) {
  const availableTargets = Object.values(players).filter((player) => player.id !== socketId && !player.isCollapsed);
  const availableTargetIds = availableTargets.map((player) => player.id).join('|');
  const [targetPlayerId, setTargetPlayerId] = useState('');
  const [offerNatural, setOfferNatural] = useState<number | string>(0);
  const [offerPopulation, setOfferPopulation] = useState<number | string>(0);
  const [offerTechnology, setOfferTechnology] = useState<number | string>(0);
  const [requestNatural, setRequestNatural] = useState<number | string>(0);
  const [requestPopulation, setRequestPopulation] = useState<number | string>(0);
  const [requestTechnology, setRequestTechnology] = useState<number | string>(0);
  const [tradeError, setTradeError] = useState<string | undefined>();

  useEffect(() => {
    if (!opened) {
      return;
    }

    setTargetPlayerId((currentTarget) => {
      if (currentTarget && availableTargets.some((player) => player.id === currentTarget)) {
        return currentTarget;
      }
      return availableTargets[0]?.id ?? '';
    });
    setOfferNatural(0);
    setOfferPopulation(0);
    setOfferTechnology(0);
    setRequestNatural(0);
    setRequestPopulation(0);
    setRequestTechnology(0);
    setTradeError(undefined);
  }, [opened, availableTargetIds]);

  if (!opened) {
    return null;
  }

  if (availableTargets.length === 0) {
    return (
      <Card
        shadow="xl"
        p="md"
        radius="lg"
        withBorder
        style={{
          pointerEvents: 'auto',
          width: 'min(100%, 28rem)',
          marginTop: '0.75rem',
          alignSelf: 'flex-end',
          backdropFilter: 'blur(18px)',
          background: 'color-mix(in srgb, var(--mantine-color-dark-7) 84%, transparent)',
        }}
      >
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start">
            <Stack gap={2}>
              <Text fw={900} tt="uppercase" size="sm" style={{ letterSpacing: 1 }}>
                Trade Composer
              </Text>
              <Text size="xs" c="dimmed">
                Choose a partner and specify what you offer versus request.
              </Text>
            </Stack>
            <Button variant="subtle" color="gray" size="compact-xs" onClick={onClose}>
              Close
            </Button>
          </Group>

          <StatePanel
            compact
            variant="empty"
            title="No trade partners available"
            message="Wait for other players to join or recover from collapse before sending a trade."
            icon={<IconUsersGroup size={16} />}
          />
        </Stack>
      </Card>
    );
  }

  const offer = {
    natural: clampAmount(offerNatural),
    population: clampAmount(offerPopulation),
    technology: clampAmount(offerTechnology),
  };
  const request = {
    natural: clampAmount(requestNatural),
    population: clampAmount(requestPopulation),
    technology: clampAmount(requestTechnology),
  };

  // Validate trade
  const tradeValidation = validateTradeResources(offer, request);
  const hasTradeValue = tradeValidation.isValid;
  const targetPlayer = targetPlayerId ? players[targetPlayerId] : null;

  const offerTotal = offer.natural + offer.population + offer.technology;
  const requestTotal = request.natural + request.population + request.technology;

  const submit = () => {
    if (!targetPlayer || !hasTradeValue) {
      setTradeError(tradeValidation.error);
      return;
    }

    onSubmit({
      targetPlayerId: targetPlayer.id,
      offer,
      request,
    });
  };

  return (
    <Card
      shadow="xl"
      p="md"
      radius="lg"
      withBorder
      style={{
        pointerEvents: 'auto',
        width: 'min(100%, 28rem)',
        marginTop: '0.75rem',
        alignSelf: 'flex-end',
        backdropFilter: 'blur(18px)',
        background: 'color-mix(in srgb, var(--mantine-color-dark-7) 84%, transparent)',
      }}
    >
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <Stack gap={2}>
            <Text fw={900} tt="uppercase" size="sm" style={{ letterSpacing: 1 }}>
              Trade Composer
            </Text>
            <Text size="xs" c="dimmed">
              Choose a partner and specify what you offer versus request.
            </Text>
          </Stack>
          <Button variant="subtle" color="gray" size="compact-xs" onClick={onClose}>
            Close
          </Button>
        </Group>

        <Select
          label="Trade partner"
          data={availableTargets.map((player) => ({ value: player.id, label: player.name }))}
          value={targetPlayerId}
          onChange={(value) => setTargetPlayerId(value ?? '')}
          placeholder="Pick a player"
          searchable
          nothingFoundMessage="No eligible partners"
        />

        <Divider label="Offer" labelPosition="center" />
        <Group grow align="flex-end">
          <NumberInput 
            label="NatRes" 
            min={0} 
            value={offerNatural} 
            onChange={setOfferNatural}
            description="Natural Resources"
          />
          <NumberInput 
            label="Population" 
            min={0} 
            value={offerPopulation} 
            onChange={setOfferPopulation}
            description="Population units"
          />
          <NumberInput 
            label="Tech" 
            min={0} 
            value={offerTechnology} 
            onChange={setOfferTechnology}
            description="Technology tokens"
          />
        </Group>
        <Text size="xs" c="dimmed" ta="center">Offering {offerTotal} total resources</Text>

        <Divider label="Request" labelPosition="center" />
        <Group grow align="flex-end">
          <NumberInput 
            label="NatRes" 
            min={0} 
            value={requestNatural} 
            onChange={setRequestNatural}
            description="Natural Resources"
          />
          <NumberInput 
            label="Population" 
            min={0} 
            value={requestPopulation} 
            onChange={setRequestPopulation}
            description="Population units"
          />
          <NumberInput 
            label="Tech" 
            min={0} 
            value={requestTechnology} 
            onChange={setRequestTechnology}
            description="Technology tokens"
          />
        </Group>
        <Text size="xs" c="dimmed" ta="center">Requesting {requestTotal} total resources</Text>

        {tradeError && (
          <Alert icon={<IconAlertCircle size={16} />} color="red" title="Invalid Trade">
            {tradeError}
          </Alert>
        )}

        <Group justify="space-between" align="center">
          <Stack gap={2}>
            <Text size="xs" c="dimmed">
              {targetPlayer ? `Proposing to ${targetPlayer.name}` : 'Select a player to continue'}
            </Text>
            {targetPlayer && hasTradeValue && (
              <Text size="xs" c="teal">
                Ready to propose {offerTotal > 0 ? `${offerTotal} resources` : 'trade'}
              </Text>
            )}
          </Stack>
          <Group gap="xs">
            <Button variant="light" color="gray" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              color="teal" 
              disabled={!targetPlayer || !hasTradeValue} 
              onClick={submit}
              title={tradeError || 'Send trade offer'}
            >
              Send Offer
            </Button>
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}