import { useState, useRef, useEffect } from 'react';
import { Badge, Card, Group, ScrollArea, Stack, Text, Textarea, ActionIcon, Box, Transition, Tooltip } from '@mantine/core';
import { IconSend, IconMessageCircle, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useGameStore } from '../../../store';
import { soundManager } from '../../../utils';
import { ChatMessageItem, StatePanel } from '../../../shared/ui';

const CHAT_MESSAGE_MAX_LENGTH = 500;

function validateChatMessage(value: string | undefined) {
    if (!value) {
        return { isValid: false, error: 'Message cannot be empty' };
    }

    const trimmed = value.trim();

    if (trimmed.length === 0) {
        return { isValid: false, error: 'Message cannot contain only whitespace' };
    }

    if (trimmed.length > CHAT_MESSAGE_MAX_LENGTH) {
        return { isValid: false, error: `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters (${trimmed.length}/${CHAT_MESSAGE_MAX_LENGTH})` };
    }

    return { isValid: true };
}

interface ChatProps {
    height?: number | string;
    floating?: boolean;
}

export const Chat = ({ height = 300, floating = false }: ChatProps) => { // [SRS-UI-VIEW-003]
    const [chatInput, setChatInput] = useState('');
    const [expanded, setExpanded] = useState(!floating);
    const [unreadCount, setUnreadCount] = useState(0);
    const [inputError, setInputError] = useState<string | undefined>();
    const chatScrollRef = useRef<HTMLDivElement>(null);
    const { gameState, dispatchAction, socketId } = useGameStore();

    useEffect(() => {
        if (!expanded && gameState?.chatMessages) {
            const lastMsg = gameState.chatMessages[gameState.chatMessages.length - 1];
            if (lastMsg && lastMsg.playerId !== socketId) {
                setUnreadCount(prev => prev + 1);
            }
        }
    }, [gameState?.chatMessages?.length]);

    const toggleExpand = () => {
        if (!floating) return;
        const nextState = !expanded;
        setExpanded(nextState);
        if (nextState) setUnreadCount(0);
        soundManager.play('click');
    };

    const handleSendChat = () => {
        const validation = validateChatMessage(chatInput);
        if (!validation.isValid) {
            setInputError(validation.error);
            return;
        }

        dispatchAction({ type: 'SEND_CHAT', text: chatInput.trim() });
        setChatInput('');
        setInputError(undefined);
        soundManager.play('click');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendChat();
        }
    };

    useEffect(() => {
        if (chatScrollRef.current) {
            const viewport = chatScrollRef.current.querySelector('[data-viewport]') as HTMLElement;
            if (viewport) viewport.scrollTop = viewport.scrollHeight;
        }
    }, [gameState?.chatMessages?.length]);

    useEffect(() => {
        if (chatInput.length === 0 && inputError) {
          setInputError(undefined);
        }
    }, [chatInput, inputError]);

    if (!gameState) return null;

    const chatContent = (
        <Card
            p="sm"
            style={{
                display: 'flex',
                flexDirection: 'column',
                height: expanded ? height : 'auto',
                width: floating ? 'min(20rem, calc(100vw - 1rem))' : '100%',
                transition: 'all 0.3s ease',
            }}
        >
            <Group
              mb="xs"
              justify="space-between"
              wrap="nowrap"
              onClick={toggleExpand}
              style={{ cursor: floating ? 'pointer' : 'default' }}
            >
                <Group gap="xs" wrap="nowrap">
                    <IconMessageCircle size={16} color="var(--mantine-color-indigo-filled)" />
                    <Stack gap={0}>
                        <Text size="xs" fw={800} tt="uppercase" c="dimmed">
                            {floating ? 'Game Chat' : 'Lobby Chat'}
                        </Text>
                        <Text size="10px" c="dimmed">
                            {gameState.chatMessages.length} messages
                        </Text>
                    </Stack>
                    {floating && !expanded && unreadCount > 0 && (
                        <Badge size="xs" color="red" variant="filled" circle>
                            {unreadCount}
                        </Badge>
                    )}
                </Group>
                {floating && (
                    <ActionIcon variant="subtle" size="sm" color="gray" aria-label={expanded ? 'Collapse chat' : 'Expand chat'}>
                        {expanded ? <IconChevronDown size={14} /> : <IconChevronUp size={14} />}
                    </ActionIcon>
                )}
            </Group>

            <Transition mounted={expanded} transition="slide-up" duration={200}>
                {(styles) => (
                    <Stack gap="xs" style={{ ...styles, flex: 1, overflow: 'hidden' }}>
                        <ScrollArea
                            ref={chatScrollRef}
                            style={{ flex: 1 }}
                            offsetScrollbars
                            scrollbarSize={4}
                        >
                            <Stack gap={4} p={2}>
                                {(!gameState.chatMessages || gameState.chatMessages.length === 0) ? (
                                    <StatePanel
                                        compact
                                        variant="info"
                                        title="Conversation starts here"
                                        message="Chat is shared across everyone in the room and updates live."
                                        icon={<IconMessageCircle size={16} />}
                                    />
                                ) : (
                                    gameState.chatMessages.map((msg) => (
                                        <ChatMessageItem 
                                          key={msg.id}
                                          msg={msg}
                                          playerColor={gameState.players[msg.playerId]?.color}
                                          isSystem={msg.playerId === 'SYSTEM'}
                                        />
                                    ))
                                )}
                            </Stack>
                        </ScrollArea>

                        <Stack gap={4} mt={4}>
                            <Group gap="xs" align="flex-end" wrap="nowrap">
                                <Textarea
                                  placeholder={floating ? 'Message the game chat' : 'Message the lobby'}
                                  value={chatInput}
                                  onChange={(e) => setChatInput(e.currentTarget.value)}
                                  onKeyDown={handleKeyDown}
                                  autoComplete="off"
                                  autosize
                                  minRows={1}
                                  maxRows={4}
                                  maxLength={CHAT_MESSAGE_MAX_LENGTH}
                                  error={inputError}
                                  style={{ flex: 1 }}
                                />
                                <Tooltip label="Send message" withArrow>
                                    <ActionIcon
                                        onClick={handleSendChat}
                                        variant="gradient"
                                        gradient={{ from: 'indigo', to: 'cyan' }}
                                        size="lg"
                                        disabled={!chatInput.trim() || !!inputError}
                                        aria-label="Send chat message"
                                    >
                                        <IconSend size={14} />
                                    </ActionIcon>
                                </Tooltip>
                            </Group>
                            <Group justify="space-between" align="center" gap="xs">
                                <Text size="xs" c="dimmed">
                                    Enter to send, Shift+Enter for a new line
                                </Text>
                                <Text size="xs" c={chatInput.length > CHAT_MESSAGE_MAX_LENGTH ? 'red' : 'dimmed'}>
                                    {chatInput.length}/{CHAT_MESSAGE_MAX_LENGTH}
                                </Text>
                            </Group>
                        </Stack>
                    </Stack>
                )}
            </Transition>
        </Card>
    );

    if (floating) {
        return (
            <Box style={{ position: 'fixed', bottom: 'max(0.5rem, env(safe-area-inset-bottom))', right: '0.5rem', zIndex: 1000, pointerEvents: 'auto' }}>
                {chatContent}
            </Box>
        );
    }

    return chatContent;
};
