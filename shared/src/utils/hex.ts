export interface Hex {
  q: number;
  r: number;
}

export const getDistance = (a: Hex, b: Hex): number => {
  return (Math.abs(a.q - b.q) + Math.abs(a.q + a.r - b.q - b.r) + Math.abs(a.r - b.r)) / 2;
};

export const getNeighbors = (hex: Hex): Hex[] => {
  const directions = [
    { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
    { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
  ];
  return directions.map(d => ({ q: hex.q + d.q, r: hex.r + d.r }));
};

export const axialToKey = (q: number, r: number): string => `${q},${r}`;
export const keyToAxial = (key: string): Hex => {
  const [q, r] = key.split(',').map(Number);
  return { q, r };
};
