import { Box, Kbd, Menu, Stack, Text } from '@mantine/core';
import { useEffect, useMemo } from 'react';

export interface InGameContextMenuItem {
  key: string;
  label: string;
  description?: string;
  disabled?: boolean;
  tone?: 'default' | 'accent' | 'danger';
  shortcut?: string;
  onSelect: () => void;
}

interface InGameContextMenuProps {
  opened: boolean;
  x: number;
  y: number;
  title?: string;
  items: InGameContextMenuItem[];
  onClose: () => void;
}

const MENU_WIDTH = 280;

export function InGameContextMenu({ opened, x, y, title, items, onClose }: InGameContextMenuProps) {
  const placement = useMemo(() => {
    if (typeof window === 'undefined') {
      return { left: x, top: y };
    }

    const maxLeft = Math.max(8, window.innerWidth - MENU_WIDTH - 8);
    const left = Math.min(Math.max(8, x), maxLeft);
    const top = Math.min(Math.max(8, y), Math.max(8, window.innerHeight - 8));

    return { left, top };
  }, [x, y]);

  useEffect(() => {
    if (!opened) {
      return;
    }

    const closeOnGlobalInput = () => onClose();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('pointerdown', closeOnGlobalInput);
    window.addEventListener('contextmenu', closeOnGlobalInput);
    window.addEventListener('scroll', closeOnGlobalInput, true);
    window.addEventListener('resize', closeOnGlobalInput);
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      window.removeEventListener('pointerdown', closeOnGlobalInput);
      window.removeEventListener('contextmenu', closeOnGlobalInput);
      window.removeEventListener('scroll', closeOnGlobalInput, true);
      window.removeEventListener('resize', closeOnGlobalInput);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [opened, onClose]);

  if (!opened || items.length === 0) {
    return null;
  }

  return (
    <Menu
      opened={opened}
      onChange={(nextOpened) => {
        if (!nextOpened) {
          onClose();
        }
      }}
      closeOnClickOutside
      closeOnEscape
      withinPortal
      shadow="xl"
      width={MENU_WIDTH}
      position="right-start"
      zIndex={3200}
    >
      <Menu.Target>
        <Box
          onContextMenu={(event) => event.preventDefault()}
          style={{
            position: 'fixed',
            left: placement.left,
            top: placement.top,
            width: 1,
            height: 1,
            pointerEvents: 'none',
            zIndex: 3199,
          }}
        />
      </Menu.Target>

      <Menu.Dropdown className="glass-panel" onContextMenu={(event) => event.preventDefault()}>
        <Stack gap={4}>
          {title ? (
            <Text size="xs" fw={800} c="dimmed" tt="uppercase" px={6} py={2}>
              {title}
            </Text>
          ) : null}

          {items.map((item) => {
            const color = item.tone === 'danger'
              ? 'red'
              : item.tone === 'accent'
                ? 'indigo'
                : undefined;

            return (
              <Menu.Item
                key={item.key}
                color={color}
                disabled={item.disabled}
                rightSection={item.shortcut ? <Kbd size="xs">{item.shortcut}</Kbd> : null}
                onClick={() => {
                  if (item.disabled) {
                    return;
                  }
                  item.onSelect();
                  onClose();
                }}
              >
                <Stack gap={2}>
                  <Text size="sm" fw={700}>{item.label}</Text>
                  {item.description ? <Text size="xs" c="dimmed">{item.description}</Text> : null}
                </Stack>
              </Menu.Item>
            );
          })}
        </Stack>
      </Menu.Dropdown>
    </Menu>
  );
}
