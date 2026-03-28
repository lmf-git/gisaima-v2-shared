import config from './index.js';
import { seededRandom } from './terrain.js';

const worldEvents = [
  { type: 'meteor', description: 'A meteor shower scorches the land, yielding rare crystals.' },
  { type: 'festival', description: 'A traveling festival boosts loyalty and morale.' },
  { type: 'plague', description: 'A disease outbreak reduces population temporarily.' },
  { type: 'bandit_raid', description: 'Bandits attack random villages, requiring defenses.' },
  { type: 'magic_storm', description: 'A magical storm energizes nearby spells.' }
];

export function generateWorldEvent(x, y) {
  const seed = ((x * 211) ^ (y * 157)) >>> 0;
  const r = seededRandom(seed);
  if (r < 0.12) {
    const eventIndex = Math.floor(seededRandom(seed + 1) * worldEvents.length);
    return { ...worldEvents[eventIndex], x, y, timestamp: new Date().toISOString() };
  }
  return null;
}
