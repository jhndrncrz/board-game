import { Badge, Card, Drawer, Group, ScrollArea, Stack, Text } from '@mantine/core';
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
import { GameAnnouncement } from '@board-game/shared';
import type { ReactNode } from 'react';
import { useMediaQuery } from '@mantine/hooks';

interface HUDAnnouncementLogDrawerProps {
  opened: boolean;
  onClose: () => void;
  announcements: GameAnnouncement[];
}

const KIND_META: Record<GameAnnouncement['kind'], { label: string; color: string; icon: ReactNode }> = {
  setup: { label: 'Setup', color: 'blue', icon: <IconUsers size={14} /> },
  action: { label: 'Action', color: 'indigo', icon: <IconBolt size={14} /> },
  trade: { label: 'Trade', color: 'cyan', icon: <IconArrowsLeftRight size={14} /> },
  territory: { label: 'Territory', color: 'orange', icon: <IconMapPin size={14} /> },
  milestone: { label: 'Milestone', color: 'teal', icon: <IconTrophy size={14} /> },
  event: { label: 'Event', color: 'violet', icon: <IconWorld size={14} /> },
  collapse: { label: 'Collapse', color: 'red', icon: <IconAlertTriangle size={14} /> },
  surrender: { label: 'Surrender', color: 'red', icon: <IconFlag2 size={14} /> },
  elimination: { label: 'Elimination', color: 'dark', icon: <IconSkull size={14} /> },
  system: { label: 'System', color: 'gray', icon: <IconInfoCircle size={14} /> },
  warning: { label: 'Warning', color: 'yellow', icon: <IconAlertTriangle size={14} /> },
};

export const HUDAnnouncementLogDrawer = ({ opened, onClose, announcements }: HUDAnnouncementLogDrawerProps) => {
  const isMobile = useMediaQuery('(max-width: 48em)');

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={isMobile ? '100%' : 'md'}
      title={<Text fw={900} tt="uppercase" style={{ letterSpacing: 1 }}>Announcement Log</Text>}
      overlayProps={{ opacity: 0.35, blur: 2 }}
      styles={{ body: { height: '100%' } }}
    >
      <Stack gap="sm" h="100%">
        <Text size="sm" c="dimmed">
          Public actions, world events, milestones, and major state changes are recorded here.
        </Text>
        <ScrollArea style={{ flex: 1 }} type="auto" offsetScrollbars>
          <Stack gap="sm" pr="xs">
            {announcements.length === 0 ? (
              <Card withBorder radius="md" p="md">
                <Text size="sm" c="dimmed">No announcements yet.</Text>
              </Card>
            ) : (
              [...announcements].reverse().map((announcement) => {
                const meta = KIND_META[announcement.kind];
                return (
                  <Card key={announcement.id} withBorder radius="md" p="sm" className="glass-card">
                    <Stack gap={6}>
                      <Group justify="space-between" align="flex-start" wrap="nowrap">
                        <Group gap={6} wrap="nowrap">
                          <Group gap={4} c={meta.color} wrap="nowrap">
                            {meta.icon}
                            <Text size="xs" fw={900} tt="uppercase" style={{ letterSpacing: 0.8 }}>
                              {meta.label}
                            </Text>
                          </Group>
                          <Badge size="xs" color={meta.color} variant="light">
                            {new Date(announcement.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Badge>
                        </Group>
                      </Group>
                      <Text size="sm" lh={1.4}>
                        {announcement.message}
                      </Text>
                    </Stack>
                  </Card>
                );
              })
            )}
          </Stack>
        </ScrollArea>
      </Stack>
    </Drawer>
  );
};