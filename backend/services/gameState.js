import db from '../database.js';
import progression from './progressionEngine.js';
import combat from './combatEngine.js';
import contextManager from './contextManager.js';

// Validate and apply AI-proposed state changes
export function applyStateChanges(playerId, changes, aiResponse) {
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return { error: 'Player not found' };

  const applied = [];

  // HP changes (clamped)
  if (changes.hp_change && changes.hp_change !== 0) {
    const clampedHp = Math.max(-player.hp, Math.min(player.hp_max - player.hp, changes.hp_change));
    if (clampedHp !== 0) {
      if (clampedHp > 0) {
        progression.healPlayer(playerId, clampedHp, 0);
        applied.push(`Healed ${clampedHp} HP`);
      } else {
        progression.damagePlayer(playerId, Math.abs(clampedHp));
        applied.push(`Took ${Math.abs(clampedHp)} damage`);
      }
    }
  }

  // MP changes (clamped)
  if (changes.mp_change && changes.mp_change !== 0) {
    const clampedMp = Math.max(-player.mp, Math.min(player.mp_max - player.mp, changes.mp_change));
    if (clampedMp !== 0) {
      progression.healPlayer(playerId, 0, clampedMp > 0 ? clampedMp : 0);
      if (clampedMp < 0) {
        db.run('UPDATE players SET mp = MAX(0, mp + ?) WHERE id = ?', clampedMp, playerId);
      }
      applied.push(`MP ${clampedMp > 0 ? '+' : ''}${clampedMp}`);
    }
  }

  // XP gains (validate: cap at 100 per turn)
  if (changes.xp_gain && changes.xp_gain > 0) {
    const cappedXp = Math.min(100, changes.xp_gain);
    const result = progression.awardXp(playerId, cappedXp);
    applied.push(`Gained ${cappedXp} XP`);
    if (result.levelUps.length > 0) {
      applied.push(`Leveled up to ${result.newLevel}!`);
    }
  }

  // Gold changes (cap at 200 per turn)
  if (changes.gold_change && changes.gold_change !== 0) {
    const cappedGold = Math.max(-player.gold, Math.min(200, changes.gold_change));
    if (cappedGold !== 0) {
      db.run('UPDATE players SET gold = gold + ? WHERE id = ?', cappedGold, playerId);
      applied.push(`Gold ${cappedGold > 0 ? '+' : ''}${cappedGold}`);
    }
  }

  // Location change
  if (changes.location && changes.location !== player.current_location) {
    db.run('UPDATE players SET current_location = ? WHERE id = ?', changes.location, playerId);
    applied.push(`Moved to ${changes.location}`);
  }

  // Chapter advancement
  if (changes.chapter_change) {
    db.run('UPDATE players SET current_chapter = current_chapter + 1 WHERE id = ?', playerId);
    applied.push('New chapter!');
  }

  // Combat initiation
  if (aiResponse.combat && aiResponse.combat.action === 'start') {
    const combatState = combat.startCombat(playerId, aiResponse.combat.enemy);
    applied.push(`Combat started with ${aiResponse.combat.enemy.name}`);
  }

  // World memories
  if (aiResponse.worldMemories && aiResponse.worldMemories.length > 0) {
    for (const mem of aiResponse.worldMemories) {
      contextManager.addWorldMemory(playerId, mem.category, mem.key, mem.value, mem.importance || 5);
    }
  }

  return { applied, player: getFullPlayerState(playerId) };
}

export function getFullPlayerState(playerId) {
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return null;

  const abilities = db.all('SELECT * FROM abilities WHERE player_id = ?', playerId);
  const inventory = db.all('SELECT * FROM inventory WHERE player_id = ?', playerId);
  const combatState = db.get('SELECT * FROM combat_state WHERE player_id = ? AND is_active = 1', playerId);

  if (combatState) {
    combatState.combat_log = JSON.parse(combatState.combat_log_json || '[]');
    delete combatState.combat_log_json;
  }

  return {
    ...player,
    abilities,
    inventory: inventory.map(item => ({
      ...item,
      stats: JSON.parse(item.stats_json || '{}')
    })),
    combat: combatState
  };
}

export default { applyStateChanges, getFullPlayerState };
