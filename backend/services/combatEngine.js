import db from '../database.js';
import { v4 as uuid } from 'uuid';

export function startCombat(playerId, enemy) {
  // Clear any existing combat
  db.run('DELETE FROM combat_state WHERE player_id = ?', playerId);

  const id = uuid();
  db.run(`INSERT INTO combat_state (id, player_id, enemy_name, enemy_hp, enemy_hp_max, enemy_level, enemy_description, turn_number, combat_log_json, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, '[]', 1)`,
    id, playerId, enemy.name, enemy.hp, enemy.hp, enemy.level || 1, enemy.description || ''
  );

  db.run('UPDATE players SET is_in_combat = 1 WHERE id = ?', playerId);

  return getCombatState(playerId);
}

export function getCombatState(playerId) {
  const combat = db.get('SELECT * FROM combat_state WHERE player_id = ? AND is_active = 1', playerId);
  if (!combat) return null;

  combat.combat_log = JSON.parse(combat.combat_log_json || '[]');
  return combat;
}

export function processPlayerAction(playerId, action) {
  const combat = getCombatState(playerId);
  if (!combat) return { error: 'Not in combat' };

  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return { error: 'Player not found' };

  const abilities = db.all('SELECT * FROM abilities WHERE player_id = ?', playerId);
  const log = combat.combat_log;

  let playerDamage = 0;
  let manaCost = 0;
  let actionDescription = '';

  if (action.type === 'ability') {
    const ability = abilities.find(a => a.name === action.abilityName);
    if (!ability) return { error: 'Ability not found' };
    if (player.mp < ability.mana_cost) return { error: 'Not enough mana' };

    manaCost = ability.mana_cost;

    // Calculate damage
    const statBonus = player.mage_type === 'augmenter' ? player.strength : player.intelligence;
    playerDamage = ability.damage_base + Math.floor(statBonus * 0.5) + Math.floor(Math.random() * 6);
    actionDescription = `Used ${ability.name} for ${playerDamage} damage`;

    if (ability.ability_type === 'defense') {
      playerDamage = 0;
      actionDescription = `Used ${ability.name} (defensive)`;
    }
  } else if (action.type === 'attack') {
    playerDamage = player.strength + Math.floor(Math.random() * 4);
    actionDescription = `Basic attack for ${playerDamage} damage`;
  } else if (action.type === 'flee') {
    const fleeChance = 0.3 + (player.agility * 0.01);
    if (Math.random() < fleeChance) {
      endCombat(playerId, 'fled');
      return { result: 'fled', message: 'You managed to escape!' };
    }
    actionDescription = 'Tried to flee but failed!';
  } else if (action.type === 'item') {
    // Use consumable
    const item = db.get('SELECT * FROM inventory WHERE player_id = ? AND item_name = ? AND quantity > 0', playerId, action.itemName);
    if (!item) return { error: 'Item not found' };

    const stats = JSON.parse(item.stats_json || '{}');
    if (stats.hp_restore) {
      db.run('UPDATE players SET hp = MIN(hp_max, hp + ?) WHERE id = ?', stats.hp_restore, playerId);
      actionDescription = `Used ${item.item_name}, restored ${stats.hp_restore} HP`;
    }
    if (stats.mp_restore) {
      db.run('UPDATE players SET mp = MIN(mp_max, mp + ?) WHERE id = ?', stats.mp_restore, playerId);
      actionDescription = `Used ${item.item_name}, restored ${stats.mp_restore} MP`;
    }
    db.run('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?', item.id);
  }

  // Apply mana cost
  if (manaCost > 0) {
    db.run('UPDATE players SET mp = mp - ? WHERE id = ?', manaCost, playerId);
  }

  // Apply damage to enemy
  const newEnemyHp = Math.max(0, combat.enemy_hp - playerDamage);
  log.push({ turn: combat.turn_number, actor: 'player', action: actionDescription });

  // Check if enemy defeated
  if (newEnemyHp <= 0) {
    log.push({ turn: combat.turn_number, actor: 'system', action: `${combat.enemy_name} was defeated!` });
    updateCombatLog(combat.id, log, newEnemyHp, combat.turn_number);
    endCombat(playerId, 'victory');

    const xpReward = calculateXpReward(combat.enemy_level, player.level);
    const goldReward = Math.floor(combat.enemy_level * 5 + Math.random() * 10);
    db.run('UPDATE players SET gold = gold + ? WHERE id = ?', goldReward, playerId);

    return {
      result: 'victory',
      playerAction: actionDescription,
      enemyHp: 0,
      xpReward,
      goldReward,
      log
    };
  }

  // Enemy turn
  const enemyDamage = calculateEnemyDamage(combat.enemy_level, player);
  const enemyAction = `${combat.enemy_name} attacks for ${enemyDamage} damage`;
  log.push({ turn: combat.turn_number, actor: 'enemy', action: enemyAction });

  // Apply damage to player
  db.run('UPDATE players SET hp = MAX(0, hp - ?) WHERE id = ?', enemyDamage, playerId);
  const updatedPlayer = db.get('SELECT hp, is_alive FROM players WHERE id = ?', playerId);

  if (updatedPlayer.hp <= 0) {
    db.run('UPDATE players SET is_alive = 0 WHERE id = ?', playerId);
    log.push({ turn: combat.turn_number, actor: 'system', action: 'You have been defeated...' });
    updateCombatLog(combat.id, log, newEnemyHp, combat.turn_number);
    endCombat(playerId, 'defeat');

    return {
      result: 'defeat',
      playerAction: actionDescription,
      enemyAction,
      enemyHp: newEnemyHp,
      playerHp: 0,
      log
    };
  }

  // Continue combat
  updateCombatLog(combat.id, log, newEnemyHp, combat.turn_number + 1);

  return {
    result: 'ongoing',
    playerAction: actionDescription,
    enemyAction,
    enemyHp: newEnemyHp,
    enemyHpMax: combat.enemy_hp_max,
    playerHp: updatedPlayer.hp,
    log
  };
}

function calculateEnemyDamage(enemyLevel, player) {
  const baseDamage = 5 + enemyLevel * 2;
  const defense = player.endurance * 0.3;
  return Math.max(1, Math.floor(baseDamage - defense + Math.random() * 4));
}

function calculateXpReward(enemyLevel, playerLevel) {
  const base = enemyLevel * 25;
  const levelDiff = enemyLevel - playerLevel;
  const multiplier = Math.max(0.5, 1 + levelDiff * 0.1);
  return Math.floor(base * multiplier);
}

function updateCombatLog(combatId, log, enemyHp, turnNumber) {
  db.run('UPDATE combat_state SET combat_log_json = ?, enemy_hp = ?, turn_number = ? WHERE id = ?',
    JSON.stringify(log), enemyHp, turnNumber, combatId
  );
}

function endCombat(playerId, result) {
  db.run('UPDATE combat_state SET is_active = 0 WHERE player_id = ?', playerId);
  db.run('UPDATE players SET is_in_combat = 0 WHERE id = ?', playerId);
}

export default { startCombat, getCombatState, processPlayerAction };
