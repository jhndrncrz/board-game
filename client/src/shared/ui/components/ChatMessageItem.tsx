import { Badge, Group, Paper, Stack, Text } from '@mantine/core';
import { ChatMessage } from '@board-game/shared';

interface ChatMessageItemProps {
  msg: ChatMessage;
  playerColor?: string;
  isSystem?: boolean;
}

export const ChatMessageItem = ({ msg, playerColor, isSystem = false }: ChatMessageItemProps) => {
    const timestampLabel = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(msg.timestamp));

  return (
    <Paper
            p="xs"
            radius="sm"
            withBorder={false}
            style={{
                backgroundColor: isSystem ? 'light-dark(rgba(255, 193, 7, 0.1), rgba(255, 193, 7, 0.05))' : 'transparent',
                borderLeft: `3px solid ${isSystem ? 'var(--mantine-color-yellow-filled)' : (playerColor || 'var(--mantine-color-dimmed)')}`,
            }}
    >
            <Stack gap={2}>
                <Group justify="space-between" align="flex-start" gap="xs" wrap="nowrap">
                    <Group gap={6} wrap="nowrap">
                        <Text
                            size="xs"
                            fw={900}
                            tt="uppercase"
                            c={isSystem ? 'yellow' : (playerColor || 'dimmed')}
                            style={{ letterSpacing: '0.08em' }}
                        >
                            {isSystem ? 'System' : msg.playerName}
                        </Text>
                        {isSystem ? <Badge size="xs" variant="light" color="yellow">Log</Badge> : null}
                    </Group>
                    <Text size="xs" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
                        {timestampLabel}
                    </Text>
                </Group>
                <Text size="xs" c="var(--mantine-color-text)" style={{ wordBreak: 'break-word', lineHeight: 1.35 }}>
                    {msg.text}
                </Text>
            </Stack>
    </Paper>
  );
};
