import config from './index.js';

export function getAttackPower(participant) {
  let power = 0;
  for (const unit of participant.units) {
    const cfg = participant.isMonster ? config.monsters[unit.type] : config.units[unit.type];
    if (!cfg) continue;
    const attack = participant.isMonster ? cfg.attack || 0 : cfg.stats.attack || 0;
    power += attack * unit.count;
  }
  return power;
}

export function applyDamageToParticipant(participant, damage) {
  if (damage <= 0 || !participant.units || participant.units.length === 0) return participant;

  const remaining = [];
  for (const unit of participant.units) {
    const stat = participant.isMonster ? config.monsters[unit.type] : config.units[unit.type];
    const maxHealth = participant.isMonster ? stat.health : stat.stats.health;
    const totalHp = unit.count * maxHealth;

    if (damage >= totalHp) {
      damage -= totalHp;
      continue;
    }

    const lostUnits = Math.floor(damage / maxHealth);
    const remainder = damage % maxHealth;

    const newCount = unit.count - lostUnits;
    if (newCount > 0) {
      const newHealth = maxHealth - remainder;
      remaining.push({ type: unit.type, count: newCount, health: newHealth });
    }

    damage = 0;
    break;
  }

  participant.units = remaining;
  return participant;
}

export function calculateUnitPower(group) {
  if (!group || !group.units) return 0;
  let power = 0;
  for (const unit of group.units) {
    const cfg = config.units[unit.type] || {};
    const unitPower = cfg.stats?.attack || cfg.power || 1;
    power += unitPower * (unit.count || 1);
  }
  return power;
}

export function calculateItemPower(group) {
  if (!group || !group.items) return 0;
  let totalItemPower = 0;
  const items = Array.isArray(group.items) ? group.items : Object.entries(group.items || {});

  if (Array.isArray(group.items)) {
    for (const item of group.items) {
      if (!item || !item.id) continue;
      const itemConfig = config.items?.[item.id] || {};
      totalItemPower += (itemConfig.power || 0) * (item.quantity || 1);
    }
  } else {
    for (const [itemCode, quantity] of Object.entries(group.items || {})) {
      const itemConfig = config.items?.[itemCode] || {};
      totalItemPower += (itemConfig.power || 0) * (quantity || 0);
    }
  }

  return totalItemPower;
}

export function calculateGroupPower(group) {
  return calculateUnitPower(group) + calculateItemPower(group);
}

export function calculatePowerRatios(side1Power, side2Power) {
  const total = side1Power + side2Power;
  return {
    side1Ratio: total > 0 ? side1Power / total : 0.5,
    side2Ratio: total > 0 ? side2Power / total : 0.5
  };
}

export function calculateAttrition(sidePower, sideRatio, opposingRatio) {
  const baseAttritionRate = 0.05 + Math.random() * 0.05;
  let attrition = Math.round(sidePower * baseAttritionRate * (opposingRatio + 0.5));
  const powerDominance = Math.max(0, opposingRatio * 2 - 0.5);
  const zeroAttritionChance = Math.min(0.9, (1 - powerDominance) * 0.95);

  if (sideRatio > 0.7 && opposingRatio < 0.3) {
    const dominanceDelta = sideRatio - opposingRatio;
    const noCasualtyChance = Math.min(0.8, dominanceDelta * 0.9);
    if (Math.random() < noCasualtyChance) return 0;
    return 1;
  }

  if (opposingRatio > 0.75 && sideRatio < 0.25 && Math.random() < zeroAttritionChance) {
    attrition = 0;
  }

  const isCloselyMatched = Math.abs(sideRatio - 0.5) < 0.25;
  if (isCloselyMatched) {
    attrition = Math.max(1, attrition);
  }

  return attrition;
}

export function processPvPCombat(side1, side2, tickCount) {
  const validSide1 = side1 || { groups: {} };
  const validSide2 = side2 || { groups: {} };

  const side1Players = Object.values(validSide1.groups || {}).filter(g => g.isPlayer);
  const side2Players = Object.values(validSide2.groups || {}).filter(g => g.isPlayer);

  if (!side1Players.length || !side2Players.length) {
    return { side1: validSide1, side2: validSide2 };
  }

  const baseCritChance = Math.min(0.4, 0.05 * tickCount);
  validSide1.critical = baseCritChance;
  validSide2.critical = baseCritChance;

  return { side1: validSide1, side2: validSide2 };
}

