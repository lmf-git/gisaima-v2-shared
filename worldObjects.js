import config from './index.js';
import { seededRandom } from './terrain.js';

export function selectBehavior(seed) {
  const behaviors = Object.keys(config.behaviors);
  const idx = Math.floor(seededRandom(seed) * behaviors.length);
  return behaviors[idx];
}

export function generateWorldObjects(x, y) {
  const worldSeed = ((x * 109) ^ (y * 97)) >>> 0;
  const objectChance = seededRandom(worldSeed);

  if (objectChance < 0.05) {
    const monsterTypes = Object.keys(config.monsterStructures);
    const typeIdx = Math.floor(seededRandom(worldSeed + 1) * monsterTypes.length);
    const structureType = monsterTypes[typeIdx];
    return {
      type: 'monster_structure',
      structure: structureType,
      health: config.monsterStructures[structureType].health,
      defense: config.monsterStructures[structureType].defense,
      behavior: selectBehavior(worldSeed)
    };
  }

  if (objectChance < 0.08) {
    const legendaryMonsters = ['dragon', 'phoenix', 'lich_king'];
    const monsterIdx = Math.floor(seededRandom(worldSeed + 2) * legendaryMonsters.length);
    const monster = legendaryMonsters[monsterIdx];
    return {
      type: 'legendary_monster',
      monster,
      health: config.monsters[monster].health,
      defense: config.monsters[monster].attack * 0.5,
      captured: false,
      behavior: selectBehavior(worldSeed + 10)
    };
  }

  if (objectChance < 0.15) {
    const bonusTypes = Object.keys(config.bonusResources);
    const bonusIdx = Math.floor(seededRandom(worldSeed + 3) * bonusTypes.length);
    const bonusType = bonusTypes[bonusIdx];
    return {
      type: 'bonus_resource',
      resource: bonusType,
      amount: config.bonusResources[bonusType].amount,
      rarity: config.bonusResources[bonusType].rarity,
      resourceType: config.bonusResources[bonusType].resource,
      claimed: false
    };
  }

  return null;
}