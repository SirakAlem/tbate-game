import { useState } from 'react';
import { useGame } from '../context/GameContext';
import './CombatView.css';

export default function CombatView() {
  const { player, doCombatAction, loading, sendChoice } = useGame();
  const [combatLog, setCombatLog] = useState([]);
  const [result, setResult] = useState(null);

  if (!player?.combat) return null;
  const combat = player.combat;
  const enemyHpPercent = Math.round((combat.enemy_hp / combat.enemy_hp_max) * 100);
  const playerHpPercent = Math.round((player.hp / player.hp_max) * 100);

  async function handleAction(action) {
    const res = await doCombatAction(action);
    if (res) {
      setCombatLog(prev => [
        ...prev,
        res.playerAction && { text: res.playerAction, type: 'player' },
        res.enemyAction && { text: res.enemyAction, type: 'enemy' },
        res.message && { text: res.message, type: 'system' }
      ].filter(Boolean));

      if (res.result === 'victory' || res.result === 'defeat' || res.result === 'fled') {
        setResult(res);
      }
    }
  }

  async function handleContinue() {
    setCombatLog([]);
    setResult(null);
    await sendChoice(
      result?.result === 'victory'
        ? 'I won the battle and look around.'
        : 'I managed to escape.',
      null
    );
  }

  return (
    <div className="combat-view">
      {/* Enemy */}
      <div className="combat-enemy panel">
        <h3 className="enemy-name">{combat.enemy_name}</h3>
        <div className="enemy-level">Level {combat.enemy_level}</div>
        <div className="stat-bar-label">
          <span>HP</span>
          <span>{combat.enemy_hp}/{combat.enemy_hp_max}</span>
        </div>
        <div className="bar-container">
          <div className="bar-fill bar-hp" style={{ width: `${enemyHpPercent}%` }} />
        </div>
      </div>

      {/* Player quick stats */}
      <div className="combat-player panel">
        <h4>{player.name}</h4>
        <div className="combat-player-bars">
          <div>
            <div className="stat-bar-label"><span>HP</span><span>{player.hp}/{player.hp_max}</span></div>
            <div className="bar-container"><div className="bar-fill bar-hp" style={{ width: `${playerHpPercent}%` }} /></div>
          </div>
          <div>
            <div className="stat-bar-label"><span>MP</span><span>{player.mp}/{player.mp_max}</span></div>
            <div className="bar-container"><div className="bar-fill bar-mp" style={{ width: `${Math.round((player.mp / player.mp_max) * 100)}%` }} /></div>
          </div>
        </div>
      </div>

      {/* Combat Log */}
      <div className="combat-log panel">
        {combatLog.map((entry, i) => (
          <div key={i} className={`log-entry log-${entry.type}`}>
            {entry.text}
          </div>
        ))}
      </div>

      {/* Actions */}
      {result ? (
        <div className="combat-result panel">
          <h3 className={`result-${result.result}`}>
            {result.result === 'victory' ? 'Victory!' : result.result === 'fled' ? 'Escaped!' : 'Defeated...'}
          </h3>
          {result.xpReward && <p>+{result.xpReward} XP</p>}
          {result.goldReward && <p>+{result.goldReward} Gold</p>}
          {result.levelUp && <p className="level-up">Level Up! Now Lv. {result.levelUp.newLevel}</p>}
          <button className="btn btn-gold" onClick={handleContinue}>Continue</button>
        </div>
      ) : (
        <div className="combat-actions">
          <button className="btn" onClick={() => handleAction({ type: 'attack' })} disabled={loading}>
            ⚔️ Attack
          </button>
          {player.abilities?.map(a => (
            <button key={a.id} className="btn" disabled={loading || player.mp < a.mana_cost}
              onClick={() => handleAction({ type: 'ability', abilityName: a.name })}>
              ✨ {a.name} ({a.mana_cost} MP)
            </button>
          ))}
          {player.inventory?.filter(i => i.item_type === 'consumable' && i.quantity > 0).map(item => (
            <button key={item.id} className="btn" disabled={loading}
              onClick={() => handleAction({ type: 'item', itemName: item.item_name })}>
              🧪 {item.item_name} (x{item.quantity})
            </button>
          ))}
          <button className="btn btn-danger" onClick={() => handleAction({ type: 'flee' })} disabled={loading}>
            🏃 Flee
          </button>
        </div>
      )}
    </div>
  );
}
