import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, 'gameConfig.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

export default config;

// optional named exports for utilities
export { generateBiome, getBiomeProperties, generateBiomeAssets, generateTileWithAssets } from './terrain.js';
export { generateWorldObjects, selectBehavior } from './worldObjects.js';
export { generateWorldEvent } from './events.js';
export { getAttackPower, applyDamageToParticipant, calculateGroupPower, calculateUnitPower, calculateItemPower, calculatePowerRatios, calculateAttrition, processPvPCombat } from './battle.js';
export { CHUNK_SIZE, getChunkKey, SimplexNoise } from './map.js';