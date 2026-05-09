import { Group, Stack } from '@mantine/core';
import { ResourceBadge } from '../../../shared/ui';
import { Player } from '@board-game/shared';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface HUDResourceStatsProps {
  player: Player;
  maxPop: number;
  maxTech: number;
}

type ResourceKey = 'natural' | 'population' | 'technology';

interface ResourceDeltaPopup {
  id: number;
  resource: ResourceKey;
  delta: number;
}

function ResourceDelta({ delta }: { delta: number }) {
  const sign = delta > 0 ? '+' : '';
  const color = delta > 0 ? 'var(--mantine-color-teal-5)' : 'var(--mantine-color-red-5)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.8 }}
      animate={{ opacity: 1, y: -22, scale: 1 }}
      exit={{ opacity: 0, y: -36, scale: 0.9 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      style={{
        position: 'absolute',
        right: -8,
        top: -2,
        fontSize: 12,
        fontWeight: 800,
        pointerEvents: 'none',
        color,
        textShadow: '0 1px 4px rgba(0, 0, 0, 0.35)',
      }}
    >
      {`${sign}${delta}`}
    </motion.div>
  );
}

export const HUDResourceStats = ({ player, maxPop, maxTech }: HUDResourceStatsProps) => {
  const previousResources = useRef(player.resources);
  const popupCounter = useRef(0);
  const [popups, setPopups] = useState<ResourceDeltaPopup[]>([]);

  useEffect(() => {
    const deltas: ResourceDeltaPopup[] = [];
    const next = player.resources;
    const prev = previousResources.current;

    const addDelta = (resource: ResourceKey, delta: number) => {
      if (delta === 0) {
        return;
      }
      popupCounter.current += 1;
      deltas.push({ id: popupCounter.current, resource, delta });
    };

    addDelta('natural', next.natural - prev.natural);
    addDelta('population', next.population - prev.population);
    addDelta('technology', next.technology - prev.technology);

    if (deltas.length > 0) {
      setPopups((current) => [...current, ...deltas]);
      deltas.forEach((deltaPopup) => {
        window.setTimeout(() => {
          setPopups((current) => current.filter((item) => item.id !== deltaPopup.id));
        }, 800);
      });
    }

    previousResources.current = { ...player.resources };
  }, [player.resources.natural, player.resources.population, player.resources.technology]);

  const naturalPopups = popups.filter((popup) => popup.resource === 'natural');
  const populationPopups = popups.filter((popup) => popup.resource === 'population');
  const technologyPopups = popups.filter((popup) => popup.resource === 'technology');

  return (
    <Group gap="lg" mt="xs">
      <Stack gap={0} style={{ position: 'relative' }}>
        <motion.div
          key={player.resources.natural}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 0.3 }}
        >
          <ResourceBadge type="NaturalResource" value={player.resources.natural} size="sm" showLabel />
        </motion.div>
        <AnimatePresence>
          {naturalPopups.map((popup) => (
            <ResourceDelta key={popup.id} delta={popup.delta} />
          ))}
        </AnimatePresence>
      </Stack>
      <Stack gap={0} style={{ position: 'relative' }}>
        <motion.div
          key={player.resources.population}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 0.3 }}
        >
          <ResourceBadge 
            type="Population" 
            value={`${player.resources.population} / ${maxPop}`} 
            size="sm" 
            showLabel 
          />
        </motion.div>
        <AnimatePresence>
          {populationPopups.map((popup) => (
            <ResourceDelta key={popup.id} delta={popup.delta} />
          ))}
        </AnimatePresence>
      </Stack>
      <Stack gap={0} style={{ position: 'relative' }}>
        <motion.div
          key={player.resources.technology}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 0.3 }}
        >
          <ResourceBadge 
            type="Technology" 
            value={`${player.resources.technology} / ${maxTech}`} 
            size="sm" 
            showLabel 
          />
        </motion.div>
        <AnimatePresence>
          {technologyPopups.map((popup) => (
            <ResourceDelta key={popup.id} delta={popup.delta} />
          ))}
        </AnimatePresence>
      </Stack>
    </Group>
  );
};
