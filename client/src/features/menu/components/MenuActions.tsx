import { Stack, Group, Button, Text } from '@mantine/core';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { IconArrowRight, IconPlus, IconPlayerPlay, IconSettings, IconInfoCircle } from '@tabler/icons-react';
import { AnimatedButton } from '../../../shared/ui';
import { soundManager } from '../../../utils';
import React from 'react';

interface MenuActionsProps {
  onPlayGame: () => void;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onOpenHallOfFame: () => void;
  onOpenTutorial: () => void;
  onOpenSettings: () => void;
}

export const MenuActions = ({ 
  onPlayGame,
  onCreateRoom,
  onJoinRoom,
  onOpenHallOfFame, 
  onOpenTutorial, 
  onOpenSettings 
}: MenuActionsProps) => {
  const itemMotion: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: (custom: number = 0) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: custom },
    }),
  };

  return (
    <Stack w="100%" gap="sm" mx="auto" align="stretch">
      <motion.div
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.08 } },
        }}
        initial="hidden"
        animate="show"
      >
        <motion.div custom={0.02} variants={itemMotion}>
          <Text size="xs" c="dimmed" fw={700} tt="uppercase" style={{ letterSpacing: '0.1em' }}>
            Command Actions
          </Text>
        </motion.div>

        <motion.div custom={0.08} variants={itemMotion}>
          <AnimatedButton
            variant="gradient"
            gradient={{ from: 'gameBlue.7', to: 'gameTeal.6' }}
            size="xl"
            leftSection={<IconPlayerPlay size={24} />}
            radius="lg"
            styles={{ root: { minHeight: '3.375rem' } }}
            onClick={() => {
              soundManager.play('click'); 
              onPlayGame();
            }}
            id="btn-play-game"
            fullWidth
          >
            Play Game
          </AnimatedButton>
        </motion.div>

        <motion.div custom={0.14} variants={itemMotion}>
          <AnimatedButton
            variant="light"
            size="lg"
            leftSection={<IconPlus size={20} />}
            radius="lg"
            styles={{ root: { minHeight: '3rem' } }}
            onClick={() => {
              soundManager.play('click');
              onCreateRoom();
            }}
            id="btn-create-room"
            fullWidth
          >
            Create Room
          </AnimatedButton>
        </motion.div>

        <motion.div custom={0.2} variants={itemMotion}>
          <AnimatedButton
            variant="default"
            size="lg"
            leftSection={<IconArrowRight size={20} />}
            radius="lg"
            styles={{ root: { minHeight: '3rem' } }}
            onClick={() => { soundManager.play('click'); onJoinRoom(); }}
            id="btn-join-room"
            fullWidth
          >
            Join Room
          </AnimatedButton>
        </motion.div>

        <motion.div custom={0.26} variants={itemMotion}>
          <Group justify="center" gap="xs" mt="xs" wrap="wrap">
            <Button
              variant="subtle"
              size="md"
              miw="11rem"
              radius="xl"
              onClick={() => { soundManager.play('click'); onOpenHallOfFame(); }}
            >
              Hall of Fame
            </Button>
            <Button
              variant="subtle"
              size="md"
              leftSection={<IconSettings size={18} />}
              miw="11rem"
              radius="xl"
              onClick={() => { soundManager.play('click'); onOpenSettings(); }}
              aria-label="Open settings"
            >
              Settings
            </Button>
            <Button
              variant="subtle"
              size="md"
              leftSection={<IconInfoCircle size={18} />}
              miw="11rem"
              radius="xl"
              onClick={() => { soundManager.play('click'); onOpenTutorial(); }}
            >
              How to Play
            </Button>
          </Group>
        </motion.div>
      </motion.div>
    </Stack>
  );
};
