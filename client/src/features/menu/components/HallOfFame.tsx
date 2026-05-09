import { Button, Group, Modal, ScrollArea, Stack, Text } from '@mantine/core';
import { IconTrophy, IconRefresh, IconTrophyOff } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useGameStore } from '../../../store';
import { HistorySessionCard } from './HistorySessionCard';
import { StatePanel } from '../../../shared/ui';

interface HallOfFameProps {
  opened: boolean;
  onClose: () => void;
}

export const HallOfFame = ({ opened, onClose }: HallOfFameProps) => {
  const [loading, setLoading] = useState(true);
  const { dispatchAction, gameHistory, gameHistoryLoaded, setGameHistoryLoaded } = useGameStore();

  useEffect(() => {
    if (opened) {
      setLoading(true);
      setGameHistoryLoaded(false);
      dispatchAction({ type: 'GET_GAME_HISTORY' });
    }
  }, [opened, dispatchAction, setGameHistoryLoaded]);

  useEffect(() => {
    if (opened && gameHistoryLoaded) {
      setLoading(false);
    }
  }, [opened, gameHistoryLoaded]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="xl"
      title={
        <Group gap="xs">
          <IconTrophy size={24} color="var(--mantine-color-yellow-filled)" />
          <Text fw={700} size="xl">Hall of Fame</Text>
        </Group>
      }
      centered
    >
      <ScrollArea h={500} offsetScrollbars>
        <Stack gap="md" py="md">
          {loading ? (
            <StatePanel
              compact
              variant="loading"
              title="Retrieving legends"
              message="We are loading the latest completed matches and history records."
              icon={<IconRefresh size={18} />}
            />
          ) : gameHistory.length === 0 ? (
            <StatePanel
              variant="empty"
              title="No records found yet"
              message="Go make history in a finished match and your sessions will appear here."
              icon={<IconTrophyOff size={18} />}
              actions={(
                <Button variant="light" onClick={onClose}>
                  Close
                </Button>
              )}
            />
          ) : (
            gameHistory.map((game, i) => (
              <HistorySessionCard key={i} game={game} />
            ))
          )}
        </Stack>
      </ScrollArea>
    </Modal>
  );
};
