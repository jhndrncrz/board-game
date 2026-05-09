import { Badge, Text, Group, Tooltip } from '@mantine/core';
import { IconBrandAsana, IconUser, IconCpu } from '@tabler/icons-react';
import { ResourceType } from '@board-game/shared';

interface ResourceBadgeProps {
  type: ResourceType | 'NaturalResource' | 'Population' | 'Technology';
  value: number | string;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  inline?: boolean;
}

const RESOURCE_MAP = {
  NaturalResource: { color: 'green', icon: IconBrandAsana, label: 'NAT RES' },
  Population: { color: 'blue', icon: IconUser, label: 'POP' },
  Technology: { color: 'yellow', icon: IconCpu, label: 'TECH' },
};

export const ResourceBadge = ({ type, value, size = 'xs', showLabel = false, inline = false }: ResourceBadgeProps) => {
  const config = RESOURCE_MAP[type as keyof typeof RESOURCE_MAP] || RESOURCE_MAP.NaturalResource;
  const Icon = config.icon;

  const badge = (
    <Badge
      size={size}
      color={config.color}
      variant="light"
      leftSection={<Icon size={size === 'xs' ? 10 : 14} />}
      styles={{
        root: { paddingLeft: 4, paddingRight: 6 },
        label: { textTransform: 'none', fontWeight: 700 }
      }}
    >
      {showLabel && <Text span size="inherit" mr={4} style={{ opacity: 0.7 }}>{config.label}:</Text>}
      {value !== '' ? value : null}
    </Badge>
  );

  return (
    <Tooltip label={config.label} openDelay={500}>
      {inline ? (
        <span style={{ display: 'inline-flex', verticalAlign: 'middle', marginInline: 1 }}>
          {badge}
        </span>
      ) : (
        <Group gap={4} wrap="nowrap">
          {badge}
        </Group>
      )}
    </Tooltip>
  );
};
