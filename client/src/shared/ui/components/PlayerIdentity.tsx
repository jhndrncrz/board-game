import { Group, Box, Text, Badge, Tooltip, Avatar } from '@mantine/core';
import { IconCrown } from '@tabler/icons-react';

interface PlayerIdentityProps {
  name: string;
  color: string;
  isHost?: boolean;
  isMe?: boolean;
  isReady?: boolean;
  size?: 'sm' | 'md' | 'lg';
  truncate?: boolean;
}

export const PlayerIdentity = ({ 
  name, 
  color, 
  isHost = false, 
  isMe = false, 
  isReady,
  size = 'sm',
  truncate = true
}: PlayerIdentityProps) => {
  return (
    <Group gap="sm" wrap="nowrap" justify="space-between" w="100%">
      <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
        <Box
          style={{
            width: size === 'sm' ? 8 : 12,
            height: size === 'sm' ? 8 : 12,
            borderRadius: '50%',
            backgroundColor: color,
            flexShrink: 0,
            boxShadow: `0 0 10px ${color}44`
          }}
        />
        <Text 
          fw={600} 
          size={size} 
          c="var(--mantine-color-text)" 
          truncate={truncate}
          style={{ maxWidth: '100%' }}
        >
          {name}
          {isMe && <Text span c="dimmed" size="xs" ml={4} fw={400}>(you)</Text>}
        </Text>
      </Group>

      <Group gap={4} wrap="nowrap">
        {isHost && (
          <Tooltip label="Host">
            <Badge size="xs" variant="light" color="yellow" p={0} w={20} h={20}>
              <IconCrown size={12} />
            </Badge>
          </Tooltip>
        )}
        {isReady !== undefined && (
          <Badge 
            size="xs" 
            variant="dot" 
            color={isReady ? 'green' : 'red'}
          >
            {isReady ? 'Ready' : 'Wait'}
          </Badge>
        )}
      </Group>
    </Group>
  );
};
