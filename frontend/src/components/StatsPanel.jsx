import { useGame } from '../context/GameContext';
import './StatsPanel.css';

const CORE_COLORS = {
  black: '#1a1a2e', red: '#dc2626', orange: '#f97316',
  yellow: '#eab308', silver: '#c0c0c0', white: '#fefce8'
};

const ELEMENT_ICONS = {
  fire: '🔥', water: '💧', wind: '🌪️', earth: '🌍',
  lightning: '⚡', ice: '❄️', gravity: '🌀', sound: '🔊',
  spatium: '🌌', vivum: '💚', aevum: '⏳'
};

export default function StatsPanel({ player }) {
  const { doAdvanceCore } = useGame();

  if (!player) return null;

  const hpPercent = Math.round((player.hp / player.hp_max) * 100);
  const mpPercent = Math.round((player.mp / player.mp_max) * 100);
  const xpPercent = Math.round((player.xp / player.xp_to_next) * 100);

  return (
    <div className="stats-panel">
      <h3 className="player-name">{player.name}</h3>
      <div className="player-subtitle">
        Lv. {player.level} {player.mage_type} | Rank {player.adventurer_rank}
      </div>

      {/* HP Bar */}
      <div className="stat-bar-group">
        <div className="stat-bar-label">
          <span>HP</span>
          <span>{player.hp}/{player.hp_max}</span>
        </div>
        <div className="bar-container">
          <div className="bar-fill bar-hp" style={{ width: `${hpPercent}%` }} />
        </div>
      </div>

      {/* MP Bar */}
      <div className="stat-bar-group">
        <div className="stat-bar-label">
          <span>MP</span>
          <span>{player.mp}/{player.mp_max}</span>
        </div>
        <div className="bar-container">
          <div className="bar-fill bar-mp" style={{ width: `${mpPercent}%` }} />
        </div>
      </div>

      {/* XP Bar */}
      <div className="stat-bar-group">
        <div className="stat-bar-label">
          <span>XP</span>
          <span>{player.xp}/{player.xp_to_next}</span>
        </div>
        <div className="bar-container">
          <div className="bar-fill bar-xp" style={{ width: `${xpPercent}%` }} />
        </div>
      </div>

      {/* Core Info */}
      <div className="core-info">
        <span className="core-badge" style={{ color: CORE_COLORS[player.mana_core_color] }}>
          {player.mana_core_color?.toUpperCase()}-{player.mana_core_stage?.toUpperCase()} Core
        </span>
      </div>

      {/* Element */}
      <div className="element-info">
        <span>{ELEMENT_ICONS[player.primary_element] || ''} {player.primary_element}</span>
        {player.secondary_element && (
          <span> / {ELEMENT_ICONS[player.secondary_element] || ''} {player.secondary_element}</span>
        )}
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-item"><span className="stat-label">STR</span><span className="stat-value">{player.strength}</span></div>
        <div className="stat-item"><span className="stat-label">AGI</span><span className="stat-value">{player.agility}</span></div>
        <div className="stat-item"><span className="stat-label">INT</span><span className="stat-value">{player.intelligence}</span></div>
        <div className="stat-item"><span className="stat-label">END</span><span className="stat-value">{player.endurance}</span></div>
      </div>

      {/* Gold */}
      <div className="gold-display">
        <span className="gold-icon">🪙</span> {player.gold} Gold
      </div>

      {/* Location */}
      <div className="location-display">
        📍 {player.current_location}
      </div>

      {/* Abilities */}
      {player.abilities && player.abilities.length > 0 && (
        <div className="abilities-section">
          <h4>Abilities</h4>
          {player.abilities.map(a => (
            <div key={a.id} className="ability-item">
              <span className="ability-name">{a.name}</span>
              <span className="ability-cost">{a.mana_cost} MP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
