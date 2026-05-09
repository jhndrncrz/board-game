import { ActionIcon, Badge, Card, Group, Stack, Text, Title, Tooltip } from '@mantine/core';
import { IconCheck, IconCopy, IconCrown } from '@tabler/icons-react';
import { soundManager } from '../../../utils';
import { useState } from 'react';
import React from 'react';

interface LobbyHeaderProps {
  roomId: string;
  playerCount: number;
  isHost: boolean;
}

export const LobbyHeader = ({ roomId, playerCount, isHost }: LobbyHeaderProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    soundManager.play('click');
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <Card p="lg">
      <Group justify="space-between" align="center">
        <Stack gap={2}>
          <Title order={3}>Lobby</Title>
          <Group gap="xs">
            <Badge variant="light" color="gameBlue" size="lg">
              {roomId}
            </Badge>
            <Tooltip label={copied ? 'Copied' : 'Copy invite link'}>
              <ActionIcon variant="light" color={copied ? 'teal' : 'gray'} onClick={handleCopy} aria-label="Copy invite link">
                {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
              </ActionIcon>
            </Tooltip>
            <Badge variant="dot" color={playerCount > 1 ? 'green' : 'yellow'}>
              {playerCount} player{playerCount !== 1 ? 's' : ''}
            </Badge>
          </Group>
          <Text size="xs" c="dimmed">Ready up to let the host start the match.</Text>
        </Stack>
        {isHost && (
          <Badge
            size="lg" variant="gradient"
            gradient={{ from: 'orange', to: 'red', deg: 135 }}
            leftSection={<IconCrown size={14} />}
          >
            Owner
          </Badge>
        )}
      </Group>
    </Card>
  );
};
