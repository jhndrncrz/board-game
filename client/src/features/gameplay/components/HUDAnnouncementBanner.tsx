import { Box, Card, Group, Stack, Text } from '@mantine/core';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconAlertTriangle,
  IconArrowsLeftRight,
  IconBolt,
  IconFlag2,
  IconInfoCircle,
  IconMapPin,
  IconSkull,
  IconTrophy,
  IconUsers,
  IconWorld,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { GameAnnouncement } from '@board-game/shared';
import { useMediaQuery } from '@mantine/hooks';

interface HUDAnnouncementBannerProps {
  announcements: GameAnnouncement[];
}

const KIND_META: Record<GameAnnouncement['kind'], { label: string; color: string; icon: ReactNode }> = {
  setup: { label: 'Setup', color: 'blue', icon: <IconUsers size={16} /> },
  action: { label: 'Action', color: 'indigo', icon: <IconBolt size={16} /> },
  trade: { label: 'Trade', color: 'cyan', icon: <IconArrowsLeftRight size={16} /> },
  territory: { label: 'Territory', color: 'orange', icon: <IconMapPin size={16} /> },
  milestone: { label: 'Milestone', color: 'teal', icon: <IconTrophy size={16} /> },
  event: { label: 'Event', color: 'violet', icon: <IconWorld size={16} /> },
  collapse: { label: 'Collapse', color: 'red', icon: <IconAlertTriangle size={16} /> },
  surrender: { label: 'Surrender', color: 'red', icon: <IconFlag2 size={16} /> },
  elimination: { label: 'Elimination', color: 'dark', icon: <IconSkull size={16} /> },
  system: { label: 'System', color: 'gray', icon: <IconInfoCircle size={16} /> },
  warning: { label: 'Warning', color: 'yellow', icon: <IconAlertTriangle size={16} /> },
};

export const HUDAnnouncementBanner = ({ announcements }: HUDAnnouncementBannerProps) => {
  const latestAnnouncement = announcements[announcements.length - 1] ?? null;
  const [visibleAnnouncement, setVisibleAnnouncement] = useState<GameAnnouncement | null>(null);
  const isMobile = useMediaQuery('(max-width: 48em)');

  useEffect(() => {
    if (!latestAnnouncement) {
      setVisibleAnnouncement(null);
      return;
    }

    setVisibleAnnouncement(latestAnnouncement);
    const timer = window.setTimeout(() => setVisibleAnnouncement(null), 6000);
    return () => window.clearTimeout(timer);
  }, [latestAnnouncement?.id]);

  return (
    <Box
      pos="absolute"
      top={isMobile ? 'max(0.5rem, env(safe-area-inset-top))' : '1rem'}
      left="50%"
      style={{ transform: 'translateX(-50%)', pointerEvents: 'none', zIndex: 1300, width: 'min(44rem, calc(100vw - 2rem))' }}
    >
      <AnimatePresence mode="wait">
        {visibleAnnouncement && (
          <motion.div
            key={visibleAnnouncement.id}
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Card
              shadow="xl"
              radius="lg"
              p="sm"
              className="glass-card"
              style={{
                pointerEvents: 'none',
                borderColor: 'var(--mantine-color-blue-light)',
                background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.72))',
                backdropFilter: 'blur(18px)',
              }}
            >
              <Stack gap={6}>
                <Group gap="xs" wrap="wrap">
                  <Group gap={6} c={KIND_META[visibleAnnouncement.kind].color} wrap="nowrap">
                    {KIND_META[visibleAnnouncement.kind].icon}
                    <Text size="xs" fw={900} tt="uppercase" style={{ letterSpacing: 1 }}>
                      {KIND_META[visibleAnnouncement.kind].label}
                    </Text>
                  </Group>
                  <Text size="xs" c="dimmed">
                    Public announcement
                  </Text>
                </Group>
                <Text size="sm" fw={700} lh={1.35} c="white">
                  {visibleAnnouncement.message}
                </Text>
              </Stack>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
};