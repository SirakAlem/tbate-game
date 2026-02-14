import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../database.js';
import { STARTING_ABILITIES, BASIC_ABILITIES } from '../data/abilities.js';
import { STARTING_EQUIPMENT, STARTING_CONSUMABLES } from '../data/items.js';
import { ELEMENTS, MAGE_TYPES } from '../data/manaSystem.js';
import { getFullPlayerState } from '../services/gameState.js';
import contextManager from '../services/contextManager.js';

const router = Router();

// Get all save slots
router.get('/slots', (req, res) => {
  const slots = db.all('SELECT slot, id, name, level, mana_core_color, mage_type, primary_element, adventurer_rank, updated_at FROM players ORDER BY slot');
  const result = [1, 2, 3].map(slotNum => {
    const player = slots.find(s => s.slot === slotNum);
    return player ? { slot: slotNum, occupied: true, ...player } : { slot: slotNum, occupied: false };
  });
  res.json(result);
});

// Get player by slot
router.get('/slot/:slot', (req, res) => {
  const player = db.get('SELECT * FROM players WHERE slot = ?', parseInt(req.params.slot));
  if (!player) return res.status(404).json({ error: 'No save in this slot' });
  res.json(getFullPlayerState(player.id));
});

// Create new character
router.post('/create', (req, res) => {
  const { slot, name, mageType, primaryElement } = req.body;

  if (!slot || !name || !mageType || !primaryElement) {
    return res.status(400).json({ error: 'Missing required fields: slot, name, mageType, primaryElement' });
  }

  if (!MAGE_TYPES[mageType]) {
    return res.status(400).json({ error: 'Invalid mage type' });
  }

  if (!ELEMENTS.basic.includes(primaryElement)) {
    return res.status(400).json({ error: 'Invalid element' });
  }

  // Check slot
  const existing = db.get('SELECT id FROM players WHERE slot = ?', slot);
  if (existing) {
    return res.status(400).json({ error: 'Slot already occupied' });
  }

  const playerId = uuid();

  // Create player
  db.run(`INSERT INTO players (id, slot, name, mage_type, primary_element) VALUES (?, ?, ?, ?, ?)`,
    playerId, slot, name, mageType, primaryElement
  );

  // Add starting abilities
  const elementAbility = STARTING_ABILITIES[primaryElement]?.[mageType];
  if (elementAbility) {
    db.run(`INSERT INTO abilities (id, player_id, name, description, element, mana_cost, damage_base, ability_type, core_color_required)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      uuid(), playerId, elementAbility.name, elementAbility.description, elementAbility.element,
      elementAbility.mana_cost, elementAbility.damage_base, elementAbility.ability_type, elementAbility.core_color_required
    );
  }

  for (const basic of BASIC_ABILITIES) {
    db.run(`INSERT INTO abilities (id, player_id, name, description, element, mana_cost, damage_base, ability_type, core_color_required)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      uuid(), playerId, basic.name, basic.description, basic.element,
      basic.mana_cost, basic.damage_base, basic.ability_type, basic.core_color_required
    );
  }

  // Add starting equipment
  const equipment = STARTING_EQUIPMENT[mageType] || [];
  for (const item of equipment) {
    db.run(`INSERT INTO inventory (id, player_id, item_name, item_type, rarity, description, stats_json, is_equipped)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      uuid(), playerId, item.item_name, item.item_type, item.rarity, item.description, item.stats_json
    );
  }

  // Add starting consumables
  for (const item of STARTING_CONSUMABLES) {
    db.run(`INSERT INTO inventory (id, player_id, item_name, item_type, rarity, description, stats_json, quantity)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      uuid(), playerId, item.item_name, item.item_type, item.rarity, item.description, item.stats_json, item.quantity
    );
  }

  // Add initial world memory
  contextManager.addWorldMemory(playerId, 'character', 'origin', `${name} is a ${mageType} with ${primaryElement} affinity, starting their journey in Xyrus City`, 10);

  // Add intro story entry
  contextManager.addStoryEntry(playerId, 1, 'assistant',
    `Welcome to the world of Dicathen, ${name}. As a young ${mageType} with ${primaryElement} affinity, your journey begins in the great city of Xyrus. Your black mana core pulses with untapped potential...`
  );

  res.json({ success: true, player: getFullPlayerState(playerId) });
});

// Delete save slot
router.delete('/slot/:slot', (req, res) => {
  const player = db.get('SELECT id FROM players WHERE slot = ?', parseInt(req.params.slot));
  if (!player) return res.status(404).json({ error: 'No save in this slot' });

  db.run('DELETE FROM combat_state WHERE player_id = ?', player.id);
  db.run('DELETE FROM world_memory WHERE player_id = ?', player.id);
  db.run('DELETE FROM story_log WHERE player_id = ?', player.id);
  db.run('DELETE FROM inventory WHERE player_id = ?', player.id);
  db.run('DELETE FROM abilities WHERE player_id = ?', player.id);
  db.run('DELETE FROM players WHERE id = ?', player.id);

  res.json({ success: true });
});

// Get player state
router.get('/:id', (req, res) => {
  const player = getFullPlayerState(req.params.id);
  if (!player) return res.status(404).json({ error: 'Player not found' });
  res.json(player);
});

export default router;
