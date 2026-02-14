import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import StoryPanel from '../components/StoryPanel';
import ChoicePanel from '../components/ChoicePanel';
import StatsPanel from '../components/StatsPanel';
import CombatView from '../components/CombatView';
import InventoryPanel from '../components/InventoryPanel';
import ManaCoreVisual from '../components/ManaCoreVisual';
import './GameScreen.css';

export default function GameScreen() {
  const { player, narrative, choices, loading, sendChoice, doRest } = useGame();
  const navigate = useNavigate();
  const [showInventory, setShowInventory] = useState(false);
  const [showStats, setShowStats] = useState(true);

  useEffect(() => {
    if (!player) navigate('/');
  }, [player, navigate]);

  useEffect(() => {
    if (player && !player.is_alive) {
      navigate('/game-over');
    }
  }, [player?.is_alive, navigate]);

  if (!player) return null;

  const inCombat = player.combat && player.combat.is_active;

  async function handleChoice(choice) {
    await sendChoice(choice.text, choice.id);
  }

  async function handleFreeInput(text) {
    await sendChoice(text);
  }

  return (
    <div className="game-screen">
      {/* Left: Stats */}
      <aside className={`sidebar left-sidebar ${showStats ? 'open' : ''}`}>
        <button className="sidebar-toggle" onClick={() => setShowStats(!showStats)}>
          {showStats ? '◀' : '▶'}
        </button>
        <StatsPanel player={player} />
        <ManaCoreVisual color={player.mana_core_color} stage={player.mana_core_stage} />
      </aside>

      {/* Center: Story + Choices */}
      <main className="game-main">
        {inCombat ? (
          <CombatView />
        ) : (
          <>
            <StoryPanel narrative={narrative} loading={loading} />
            <ChoicePanel
              choices={choices}
              onChoice={handleChoice}
              onFreeInput={handleFreeInput}
              loading={loading}
              onRest={() => doRest()}
            />
          </>
        )}
      </main>

      {/* Right: Inventory */}
      <aside className={`sidebar right-sidebar ${showInventory ? 'open' : ''}`}>
        <button className="sidebar-toggle" onClick={() => setShowInventory(!showInventory)}>
          {showInventory ? '▶' : '◀'}
        </button>
        <InventoryPanel player={player} />
      </aside>

      {/* Mobile nav */}
      <nav className="mobile-nav">
        <button className={`mobile-nav-btn ${showStats ? 'active' : ''}`} onClick={() => { setShowStats(!showStats); setShowInventory(false); }}>Stats</button>
        <button className="mobile-nav-btn" onClick={() => navigate('/')}>Menu</button>
        <button className={`mobile-nav-btn ${showInventory ? 'active' : ''}`} onClick={() => { setShowInventory(!showInventory); setShowStats(false); }}>Items</button>
      </nav>
    </div>
  );
}
