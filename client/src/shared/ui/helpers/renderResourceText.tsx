import type { ReactNode } from 'react';
import { ResourceBadge } from '../components/ResourceBadge';

const RESOURCE_ALIAS_MAP = {
  natres: 'NaturalResource',
  naturalresource: 'NaturalResource',
  'natural resource': 'NaturalResource',
  'natural resources': 'NaturalResource',
  pop: 'Population',
  population: 'Population',
  tech: 'Technology',
  technology: 'Technology',
  'technology (ies)': 'Technology',
} as const;

export const renderResourceText = (text: string): ReactNode[] => {
  // Pattern: optional number + optional gap + resource name (handles singular/plural, abbreviated/full)
  const pattern = /(\d+\+?)?\s*(NaturalResource|NatRes|Natural Resource|Natural Resources|Population|Pop|Technology|Tech|Technologies)\b/gi;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(pattern)) {
    const matchedText = match[0];
    const amount = match[1] ?? '';
    const resourceAlias = match[2]?.toLowerCase() ?? '';
    const resourceType = RESOURCE_ALIAS_MAP[resourceAlias as keyof typeof RESOURCE_ALIAS_MAP];
    const matchIndex = match.index ?? 0;

    if (!resourceType) continue;

    if (matchIndex > lastIndex) {
      nodes.push(text.slice(lastIndex, matchIndex));
    }

    nodes.push(
      <ResourceBadge
        key={`resource-token-${key++}`}
        type={resourceType}
        value={amount}
        inline
      />
    );

    lastIndex = matchIndex + matchedText.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : [text];
};
