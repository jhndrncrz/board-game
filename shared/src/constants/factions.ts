export const FACTIONS = [
  { id: 'verdant_union', name: 'Verdant Union' },
  { id: 'meridian_commonwealth', name: 'Meridian Commonwealth' },
  { id: 'helix_republic', name: 'Helix Republic' },
  { id: 'harbor_compact', name: 'Harbor Compact' },
  { id: 'frontier_accord', name: 'Frontier Accord' },
  { id: 'sanctuary_league', name: 'Sanctuary League' },
  { id: 'relay_federation', name: 'Relay Federation' }
] as const;

export type FactionId = typeof FACTIONS[number]['id'];
