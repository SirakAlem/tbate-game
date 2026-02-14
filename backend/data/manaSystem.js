// TBATE Mana Core System
export const CORE_COLORS = ['black', 'red', 'orange', 'yellow', 'silver', 'white'];
export const CORE_STAGES = ['dark', 'mid', 'light'];

export const CORE_DISPLAY = {
  black: { name: 'Black', emoji: '⚫', css: '#1a1a2e' },
  red: { name: 'Red', emoji: '🔴', css: '#dc2626' },
  orange: { name: 'Orange', emoji: '🟠', css: '#f97316' },
  yellow: { name: 'Yellow', emoji: '🟡', css: '#eab308' },
  silver: { name: 'Silver', emoji: '⚪', css: '#c0c0c0' },
  white: { name: 'White', emoji: '💎', css: '#fefce8' }
};

export const ELEMENTS = {
  basic: ['fire', 'water', 'wind', 'earth'],
  advanced: ['lightning', 'ice', 'gravity', 'sound'],
  aether: ['spatium', 'vivum', 'aevum']
};

export const ELEMENT_DISPLAY = {
  fire: { name: 'Fire', emoji: '🔥', css: '#ef4444' },
  water: { name: 'Water', emoji: '💧', css: '#3b82f6' },
  wind: { name: 'Wind', emoji: '🌪️', css: '#a3e635' },
  earth: { name: 'Earth', emoji: '🌍', css: '#a16207' },
  lightning: { name: 'Lightning', emoji: '⚡', css: '#facc15' },
  ice: { name: 'Ice', emoji: '❄️', css: '#67e8f9' },
  gravity: { name: 'Gravity', emoji: '🌀', css: '#8b5cf6' },
  sound: { name: 'Sound', emoji: '🔊', css: '#f472b6' },
  spatium: { name: 'Spatium', emoji: '🌌', css: '#6366f1' },
  vivum: { name: 'Vivum', emoji: '💚', css: '#22c55e' },
  aevum: { name: 'Aevum', emoji: '⏳', css: '#d4a843' }
};

export const MAGE_TYPES = {
  augmenter: { name: 'Augmenter', description: 'Enhances body with mana for devastating physical combat' },
  conjurer: { name: 'Conjurer', description: 'Projects elements externally for ranged magical attacks' },
  deviant: { name: 'Deviant', description: 'Wields unique abilities that defy normal classification' }
};

// Min core color required to unlock advanced elements
export const ELEMENT_REQUIREMENTS = {
  fire: 'black', water: 'black', wind: 'black', earth: 'black',
  lightning: 'orange', ice: 'orange', gravity: 'orange', sound: 'orange',
  spatium: 'silver', vivum: 'silver', aevum: 'silver'
};

// Core advancement requirements
export const CORE_ADVANCE_REQUIREMENTS = {
  black: { minLevel: 1, minXpTotal: 0 },
  red: { minLevel: 5, minXpTotal: 500 },
  orange: { minLevel: 15, minXpTotal: 3000 },
  yellow: { minLevel: 30, minXpTotal: 15000 },
  silver: { minLevel: 50, minXpTotal: 50000 },
  white: { minLevel: 80, minXpTotal: 200000 }
};

// Adventurer ranks
export const ADVENTURER_RANKS = ['E', 'D', 'C', 'B', 'A', 'AA', 'AAA', 'S', 'SS', 'SSS'];

export const RANK_REQUIREMENTS = {
  E: { minLevel: 1 },
  D: { minLevel: 5 },
  C: { minLevel: 10 },
  B: { minLevel: 20 },
  A: { minLevel: 30 },
  AA: { minLevel: 40 },
  AAA: { minLevel: 50 },
  S: { minLevel: 65 },
  SS: { minLevel: 80 },
  SSS: { minLevel: 95 }
};
