import { CORE_COLORS, CORE_STAGES, CORE_ADVANCE_REQUIREMENTS, ADVENTURER_RANKS, RANK_REQUIREMENTS, ELEMENT_REQUIREMENTS } from '../data/manaSystem.js';
import { ADVANCED_ABILITIES } from '../data/abilities.js';
import db from '../database.js';

// XP needed per level: 100 * level * 1.2
function xpForLevel(level) {
  return Math.floor(100 * level * 1.2);
}

// Stat gains per level based on mage type
const STAT_GAINS = {
  augmenter: { hp: 12, mp: 3, strength: 3, agility: 2, intelligence: 1, endurance: 2 },
  conjurer:  { hp: 6, mp: 8, strength: 1, agility: 1, intelligence: 3, endurance: 1 },
  deviant:   { hp: 8, mp: 6, strength: 2, agility: 2, intelligence: 2, endurance: 2 }
};

export function awardXp(playerId, amount) {
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return null;

  let xp = player.xp + amount;
  let level = player.level;
  let xpToNext = player.xp_to_next;
  const levelUps = [];

  while (xp >= xpToNext) {
    xp -= xpToNext;
    level++;
    xpToNext = xpForLevel(level);

    const gains = STAT_GAINS[player.mage_type] || STAT_GAINS.deviant;
    levelUps.push({ level, gains });
  }

  if (levelUps.length > 0) {
    const totalGains = levelUps.reduce((acc, lu) => {
      Object.keys(lu.gains).forEach(k => { acc[k] = (acc[k] || 0) + lu.gains[k]; });
      return acc;
    }, {});

    db.run(`UPDATE players SET
      level = ?, xp = ?, xp_to_next = ?,
      hp_max = hp_max + ?, hp = hp_max + ?,
      mp_max = mp_max + ?, mp = mp_max + ?,
      strength = strength + ?, agility = agility + ?,
      intelligence = intelligence + ?, endurance = endurance + ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`,
      level, xp, xpToNext,
      totalGains.hp || 0, totalGains.hp || 0,
      totalGains.mp || 0, totalGains.mp || 0,
      totalGains.strength || 0, totalGains.agility || 0,
      totalGains.intelligence || 0, totalGains.endurance || 0,
      playerId
    );

    // Check rank advancement
    checkRankAdvancement(playerId, level);
  } else {
    db.run('UPDATE players SET xp = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', xp, playerId);
  }

  return { xpGained: amount, levelUps, newLevel: level, newXp: xp, newXpToNext: xpToNext };
}

export function checkRankAdvancement(playerId, currentLevel) {
  const player = db.get('SELECT adventurer_rank FROM players WHERE id = ?', playerId);
  if (!player) return null;

  const currentIdx = ADVENTURER_RANKS.indexOf(player.adventurer_rank);
  let newRank = player.adventurer_rank;

  for (let i = currentIdx + 1; i < ADVENTURER_RANKS.length; i++) {
    const rank = ADVENTURER_RANKS[i];
    if (currentLevel >= RANK_REQUIREMENTS[rank].minLevel) {
      newRank = rank;
    } else break;
  }

  if (newRank !== player.adventurer_rank) {
    db.run('UPDATE players SET adventurer_rank = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', newRank, playerId);
    return { oldRank: player.adventurer_rank, newRank };
  }
  return null;
}

export function canAdvanceCore(playerId) {
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return { canAdvance: false };

  const colorIdx = CORE_COLORS.indexOf(player.mana_core_color);
  const stageIdx = CORE_STAGES.indexOf(player.mana_core_stage);

  // Already at max
  if (colorIdx >= CORE_COLORS.length - 1 && stageIdx >= CORE_STAGES.length - 1) {
    return { canAdvance: false, reason: 'Already at White-Light core' };
  }

  // Determine next core
  let nextColor, nextStage;
  if (stageIdx < CORE_STAGES.length - 1) {
    nextColor = player.mana_core_color;
    nextStage = CORE_STAGES[stageIdx + 1];
  } else {
    nextColor = CORE_COLORS[colorIdx + 1];
    nextStage = CORE_STAGES[0]; // dark
  }

  const req = CORE_ADVANCE_REQUIREMENTS[nextColor] || CORE_ADVANCE_REQUIREMENTS[player.mana_core_color];
  const totalXp = getTotalXp(player);

  if (player.level < req.minLevel) {
    return { canAdvance: false, reason: `Need level ${req.minLevel} (currently ${player.level})` };
  }
  if (totalXp < req.minXpTotal) {
    return { canAdvance: false, reason: `Need ${req.minXpTotal} total XP` };
  }

  return { canAdvance: true, nextColor, nextStage };
}

export function advanceCore(playerId) {
  const check = canAdvanceCore(playerId);
  if (!check.canAdvance) return check;

  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);

  db.run('UPDATE players SET mana_core_color = ?, mana_core_stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    check.nextColor, check.nextStage, playerId
  );

  // Unlock abilities for new core color
  const newAbilities = [];
  if (check.nextColor !== player.mana_core_color && ADVANCED_ABILITIES[check.nextColor]) {
    for (const ability of ADVANCED_ABILITIES[check.nextColor]) {
      const id = crypto.randomUUID();
      db.run(`INSERT INTO abilities (id, player_id, name, description, element, mana_cost, damage_base, ability_type, core_color_required)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id, playerId, ability.name, ability.description, ability.element, ability.mana_cost, ability.damage_base, ability.ability_type, ability.core_color_required
      );
      newAbilities.push(ability);
    }
  }

  // Check if new elements are unlocked
  const unlockedElements = [];
  for (const [element, reqColor] of Object.entries(ELEMENT_REQUIREMENTS)) {
    if (reqColor === check.nextColor) {
      unlockedElements.push(element);
    }
  }

  return {
    advanced: true,
    oldColor: player.mana_core_color,
    oldStage: player.mana_core_stage,
    newColor: check.nextColor,
    newStage: check.nextStage,
    newAbilities,
    unlockedElements
  };
}

function getTotalXp(player) {
  let total = player.xp;
  for (let l = 1; l < player.level; l++) {
    total += xpForLevel(l);
  }
  return total;
}

export function healPlayer(playerId, hpAmount = 0, mpAmount = 0) {
  db.run(`UPDATE players SET
    hp = MIN(hp_max, hp + ?),
    mp = MIN(mp_max, mp + ?),
    updated_at = CURRENT_TIMESTAMP
  WHERE id = ?`, hpAmount, mpAmount, playerId);
}

export function damagePlayer(playerId, amount) {
  const player = db.get('SELECT hp FROM players WHERE id = ?', playerId);
  if (!player) return null;

  const newHp = Math.max(0, player.hp - amount);
  db.run('UPDATE players SET hp = ?, is_alive = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    newHp, newHp > 0 ? 1 : 0, playerId
  );
  return { newHp, isDead: newHp <= 0 };
}

export default { awardXp, advanceCore, canAdvanceCore, healPlayer, damagePlayer, checkRankAdvancement };
