// Shared terrain utilities, usable by API and web UI.
export function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function perlinNoise(x, y, scale = 1) {
  const freq1 = seededRandom((x * 0.1 + y * 0.1) / scale);
  const freq2 = seededRandom((x * 0.05 + y * 0.05) / scale) * 0.5;
  const freq3 = seededRandom((x * 0.02 + y * 0.02) / scale) * 0.25;
  return (freq1 + freq2 + freq3) / 1.75;
}

export function generateBiome(x, y) {
  const temperature = perlinNoise(x * 0.1, y * 0.1, 80);
  const humidity = perlinNoise(x * 0.05, y * 0.05, 60);
  const elevation = perlinNoise(x * 0.08, y * 0.08, 100);

  if (elevation > 0.7) return 'mountain';
  if (temperature > 0.7) return humidity > 0.5 ? 'jungle' : 'desert';
  if (temperature < 0.3) return 'tundra';
  if (humidity > 0.75) return 'swamp';
  if (humidity > 0.6) return 'forest';
  return 'plains';
}

export function getBiomeProperties(biome) {
  const properties = {
    plains: { color: '#90EE90', movementCost: 1, defense: 0, resources: { wood: 5, clay: 8, iron: 3 } },
    forest: { color: '#228B22', movementCost: 1.5, defense: 10, resources: { wood: 20, clay: 2, iron: 1 } },
    desert: { color: '#FFD700', movementCost: 1.2, defense: -5, resources: { wood: 1, clay: 3, iron: 1 } },
    mountain: { color: '#8B7355', movementCost: 2, defense: 20, resources: { wood: 0, clay: 4, iron: 10 } },
    tundra: { color: '#E0FFFF', movementCost: 1.8, defense: 5, resources: { wood: 2, clay: 3, iron: 2 } },
    jungle: { color: '#006400', movementCost: 1.8, defense: 15, resources: { wood: 25, clay: 1, iron: 2 } },
    swamp: { color: '#556B2F', movementCost: 2.2, defense: 5, resources: { wood: 10, clay: 6, iron: 0 } }
  };
  return properties[biome] || properties.plains;
}

export function generateBiomeAssets(biome, x, y) {
  const baseSeed = x * 101 + y * 103;
  const rand = seededRandom(baseSeed);
  const selection = [];
  if (biome === 'forest' || biome === 'jungle') {
    if (rand < 0.4) selection.push({ asset: 'trees', icon: '🌳' });
    if (rand > 0.8) selection.push({ asset: 'ruins', icon: '🏛️' });
  }
  if (biome === 'plains') {
    if (rand < 0.3) selection.push({ asset: 'flowers', icon: '🌼' });
    if (rand > 0.85) selection.push({ asset: 'rock', icon: '🪨' });
  }
  if (biome === 'mountain') {
    if (rand < 0.5) selection.push({ asset: 'cave', icon: '🕳️' });
  }
  if (biome === 'swamp') {
    if (rand < 0.4) selection.push({ asset: 'mire', icon: '🪵' });
  }
  if (biome === 'desert') {
    if (rand > 0.2) selection.push({ asset: 'dunes', icon: '🏜️' });
  }
  return selection;
}

export function generateTileWithAssets(x, y) {
  const biome = generateBiome(x, y);
  const properties = getBiomeProperties(biome);
  const assets = generateBiomeAssets(biome, x, y);
  return {
    x,
    y,
    biome,
    color: properties.color,
    movementCost: properties.movementCost,
    defense: properties.defense,
    resources: properties.resources,
    assets
  };
}
