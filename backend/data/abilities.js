// Starting abilities per element and mage type
export const STARTING_ABILITIES = {
  fire: {
    augmenter: {
      name: 'Flame Fist', description: 'Engulf your fists in fire for a powerful melee strike',
      element: 'fire', mana_cost: 8, damage_base: 15, ability_type: 'attack', core_color_required: 'black'
    },
    conjurer: {
      name: 'Fire Bolt', description: 'Launch a bolt of fire at your target',
      element: 'fire', mana_cost: 10, damage_base: 18, ability_type: 'attack', core_color_required: 'black'
    },
    deviant: {
      name: 'Ember Surge', description: 'Release a burst of chaotic flames in all directions',
      element: 'fire', mana_cost: 12, damage_base: 12, ability_type: 'attack', core_color_required: 'black'
    }
  },
  water: {
    augmenter: {
      name: 'Aqua Cloak', description: 'Coat your body in a protective water barrier',
      element: 'water', mana_cost: 8, damage_base: 0, ability_type: 'defense', core_color_required: 'black'
    },
    conjurer: {
      name: 'Water Spike', description: 'Summon sharp spears of water to pierce your enemy',
      element: 'water', mana_cost: 10, damage_base: 16, ability_type: 'attack', core_color_required: 'black'
    },
    deviant: {
      name: 'Tidal Pulse', description: 'Unleash a crushing wave of pressurized water',
      element: 'water', mana_cost: 12, damage_base: 14, ability_type: 'attack', core_color_required: 'black'
    }
  },
  wind: {
    augmenter: {
      name: 'Gale Step', description: 'Enhance your speed with wind mana for rapid strikes',
      element: 'wind', mana_cost: 6, damage_base: 12, ability_type: 'attack', core_color_required: 'black'
    },
    conjurer: {
      name: 'Wind Blade', description: 'Send a razor-sharp arc of compressed air at your target',
      element: 'wind', mana_cost: 10, damage_base: 17, ability_type: 'attack', core_color_required: 'black'
    },
    deviant: {
      name: 'Vortex Burst', description: 'Create a miniature tornado that disrupts everything around you',
      element: 'wind', mana_cost: 12, damage_base: 10, ability_type: 'attack', core_color_required: 'black'
    }
  },
  earth: {
    augmenter: {
      name: 'Stone Skin', description: 'Harden your body with earth mana, increasing defense',
      element: 'earth', mana_cost: 8, damage_base: 0, ability_type: 'defense', core_color_required: 'black'
    },
    conjurer: {
      name: 'Rock Barrage', description: 'Hurl a volley of stone projectiles at your enemy',
      element: 'earth', mana_cost: 10, damage_base: 16, ability_type: 'attack', core_color_required: 'black'
    },
    deviant: {
      name: 'Seismic Pulse', description: 'Send a shockwave through the ground to destabilize foes',
      element: 'earth', mana_cost: 12, damage_base: 13, ability_type: 'attack', core_color_required: 'black'
    }
  }
};

// Common ability all players get
export const BASIC_ABILITIES = [
  {
    name: 'Mana Burst', description: 'Channel raw mana into a basic attack',
    element: null, mana_cost: 5, damage_base: 8, ability_type: 'attack', core_color_required: 'black'
  },
  {
    name: 'Mana Shield', description: 'Create a thin barrier of mana to reduce incoming damage',
    element: null, mana_cost: 8, damage_base: 0, ability_type: 'defense', core_color_required: 'black'
  }
];

// Abilities unlocked at higher core colors
export const ADVANCED_ABILITIES = {
  red: [
    { name: 'Mana Regeneration', description: 'Passively recover a small amount of MP each turn', element: null, mana_cost: 0, damage_base: 0, ability_type: 'buff', core_color_required: 'red' }
  ],
  orange: [
    { name: 'Elemental Mastery', description: 'Empower your next elemental attack for double damage', element: null, mana_cost: 20, damage_base: 0, ability_type: 'buff', core_color_required: 'orange' }
  ],
  yellow: [
    { name: 'Mana Zone', description: 'Extend your mana awareness to control the battlefield', element: null, mana_cost: 30, damage_base: 25, ability_type: 'attack', core_color_required: 'yellow' }
  ],
  silver: [
    { name: 'Aether Sense', description: 'Perceive the threads of aether woven through reality', element: null, mana_cost: 0, damage_base: 0, ability_type: 'utility', core_color_required: 'silver' }
  ]
};
