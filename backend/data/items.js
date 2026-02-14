// Starting equipment per mage type
export const STARTING_EQUIPMENT = {
  augmenter: [
    { item_name: 'Iron Gauntlets', item_type: 'weapon', rarity: 'common', description: 'Sturdy gauntlets for close combat', stats_json: '{"attack":3}' },
    { item_name: 'Leather Armor', item_type: 'armor', rarity: 'common', description: 'Basic leather protection', stats_json: '{"defense":3}' }
  ],
  conjurer: [
    { item_name: 'Apprentice Staff', item_type: 'weapon', rarity: 'common', description: 'A basic staff that channels mana', stats_json: '{"attack":2,"mp_bonus":5}' },
    { item_name: 'Mage Robes', item_type: 'armor', rarity: 'common', description: 'Light robes that aid mana flow', stats_json: '{"defense":1,"mp_bonus":10}' }
  ],
  deviant: [
    { item_name: 'Runic Dagger', item_type: 'weapon', rarity: 'common', description: 'A dagger etched with unstable runes', stats_json: '{"attack":3,"mp_bonus":3}' },
    { item_name: 'Warded Cloak', item_type: 'armor', rarity: 'common', description: 'A cloak woven with protective wards', stats_json: '{"defense":2,"mp_bonus":5}' }
  ]
};

// Consumables
export const STARTING_CONSUMABLES = [
  { item_name: 'Health Potion', item_type: 'consumable', rarity: 'common', description: 'Restores 30 HP', stats_json: '{"hp_restore":30}', quantity: 3 },
  { item_name: 'Mana Potion', item_type: 'consumable', rarity: 'common', description: 'Restores 20 MP', stats_json: '{"mp_restore":20}', quantity: 2 }
];
