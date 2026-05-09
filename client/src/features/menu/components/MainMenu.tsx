import { GAME_UI } from '../../../constants/ui';
import { Container, Center, Stack, Paper, Group, ThemeIcon, Text } from '@mantine/core';
import { useEffect } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { motion } from 'framer-motion';
import { IconAntennaBars5, IconWorld } from '@tabler/icons-react';
import { MenuBranding } from './MenuBranding';
import { MenuActions } from './MenuActions';
import { MainMenuScene } from './MainMenuScene';
import { MainMenuFootnote } from './MainMenuFootnote';
import { MainMenuModals } from './MainMenuModals';
import { soundManager } from '../../../utils';

interface MainMenuProps {
  onPlayGame: () => void;
  onCreateRoom: () => void;
  onJoinRoom: (roomId: string) => void;
}

export const MainMenu = ({ onPlayGame, onCreateRoom, onJoinRoom }: MainMenuProps) => { // [SRS-UI-VIEW-001]
  const [settingsOpened, { open: openSettings, close: closeSettings }] = useDisclosure(false);
  const [tutorialOpened, { open: openTutorial, close: closeTutorial }] = useDisclosure(false);
  const [hallOfFameOpened, { open: openHallOfFame, close: closeHallOfFame }] = useDisclosure(false);
  const [joinRoomOpened, { open: openJoinRoom, close: closeJoinRoom }] = useDisclosure(false);

  useEffect(() => {
    // Start ambient music on mount (muted by browser policy until interaction)
    soundManager.playMusic('https://www.soundjay.com/free-music-2.html');
    return () => soundManager.stopMusic();
  }, []);

  return (
    <MainMenuScene>
      <Center style={{ height: '100%', position: 'relative', zIndex: 1 }}>
        <Container size="sm" px="md">
          <Stack align="center" gap="xl" py="xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              <MenuBranding />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
            >
              <Group gap="sm" justify="center" wrap="wrap">
                <Group
                  gap={6}
                  px="sm"
                  py={6}
                  style={{
                    borderRadius: '999px',
                    border: '1px solid light-dark(rgba(21, 94, 117, 0.25), rgba(103, 232, 249, 0.2))',
                    background: 'light-dark(rgba(236, 254, 255, 0.76), rgba(8, 47, 73, 0.28))',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <ThemeIcon radius="xl" variant="light" color="teal" size="sm">
                    <IconAntennaBars5 size={14} />
                  </ThemeIcon>
                  <Text size="xs" fw={700} tt="uppercase" style={{ letterSpacing: '0.08em' }}>
                    {GAME_UI.STRINGS.MATCHMAKING_LABEL}
                  </Text>
                </Group>
                <Group
                  gap={6}
                  px="sm"
                  py={6}
                  style={{
                    borderRadius: '999px',
                    border: '1px solid light-dark(rgba(30, 58, 138, 0.22), rgba(96, 165, 250, 0.22))',
                    background: 'light-dark(rgba(239, 246, 255, 0.7), rgba(30, 58, 138, 0.2))',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <ThemeIcon radius="xl" variant="light" color="blue" size="sm">
                    <IconWorld size={14} />
                  </ThemeIcon>
                  <Text size="xs" fw={700} tt="uppercase" style={{ letterSpacing: '0.08em' }}>
                    {GAME_UI.STRINGS.LOBBY_LABEL}
                  </Text>
                </Group>
              </Group>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut', delay: 0.18 }}
              style={{ width: '100%' }}
            >
              <Paper
                p={{ base: 'md', sm: 'xl' }}
                radius="xl"
                w="min(100%, 32rem)"
                style={{
                  border: '1px solid light-dark(rgba(2, 132, 199, 0.16), rgba(103, 232, 249, 0.16))',
                  background:
                    'linear-gradient(165deg, light-dark(rgba(255, 255, 255, 0.9), rgba(17, 24, 39, 0.76)) 0%, light-dark(rgba(248, 250, 252, 0.74), rgba(15, 23, 42, 0.62)) 100%)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <MenuActions
                  onPlayGame={onPlayGame}
                  onCreateRoom={onCreateRoom}
                  onJoinRoom={openJoinRoom}
                  onOpenHallOfFame={openHallOfFame}
                  onOpenTutorial={openTutorial}
                  onOpenSettings={openSettings}
                />
              </Paper>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut', delay: 0.28 }}
            >
              <MainMenuFootnote />
            </motion.div>
          </Stack>
        </Container>
      </Center>
      <MainMenuModals
        settingsOpened={settingsOpened}
        tutorialOpened={tutorialOpened}
        hallOfFameOpened={hallOfFameOpened}
        joinRoomOpened={joinRoomOpened}
        closeSettings={closeSettings}
        closeTutorial={closeTutorial}
        closeHallOfFame={closeHallOfFame}
        closeJoinRoom={closeJoinRoom}
        onJoinRoom={onJoinRoom}
      />
    </MainMenuScene>
  );
};
