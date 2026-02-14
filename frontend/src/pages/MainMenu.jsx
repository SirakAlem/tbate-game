import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import * as api from '../services/api';
import './MainMenu.css';

const CORE_COLORS = {
  black: '#1a1a2e', red: '#dc2626', orange: '#f97316',
  yellow: '#eab308', silver: '#c0c0c0', white: '#fefce8'
};

export default function MainMenu() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { loadPlayer, setPlayer } = useGame();

  useEffect(() => {
    loadSlots();
  }, []);

  async function loadSlots() {
    try {
      const data = await api.getSlots();
      setSlots(data);
    } catch (e) {
      console.error('Failed to load slots:', e);
    }
    setLoading(false);
  }

  async function handleLoadGame(slot) {
    try {
      const player = await api.getPlayerBySlot(slot.slot);
      setPlayer(player);
      await loadPlayer(player.id);
      navigate('/game');
    } catch (e) {
      console.error('Failed to load game:', e);
    }
  }

  async function handleDeleteSlot(slot, e) {
    e.stopPropagation();
    if (!confirm(`Delete ${slot.name}'s save?`)) return;
    await api.deleteSlot(slot.slot);
    loadSlots();
  }

  function handleNewGame(slotNum) {
    navigate(`/create/${slotNum}`);
  }

  return (
    <div className="main-menu">
      <div className="menu-bg" />
      <div className="menu-content fade-in">
        <h1 className="game-title">The Beginning<br />After The End</h1>
        <p className="game-subtitle">A Text Adventure RPG</p>

        <div className="save-slots">
          {loading ? (
            <p className="loading-dots">Loading</p>
          ) : (
            slots.map(slot => (
              <div key={slot.slot} className={`save-slot ${slot.occupied ? 'occupied' : 'empty'}`}
                onClick={() => slot.occupied ? handleLoadGame(slot) : handleNewGame(slot.slot)}>
                {slot.occupied ? (
                  <>
                    <div className="slot-header">
                      <span className="slot-label">Slot {slot.slot}</span>
                      <button className="btn btn-danger slot-delete" onClick={(e) => handleDeleteSlot(slot, e)}>X</button>
                    </div>
                    <h3 className="slot-name">{slot.name}</h3>
                    <div className="slot-info">
                      <span>Lv. {slot.level}</span>
                      <span style={{ color: CORE_COLORS[slot.mana_core_color] }}>
                        {slot.mana_core_color?.toUpperCase()} Core
                      </span>
                      <span>Rank {slot.adventurer_rank}</span>
                    </div>
                    <div className="slot-detail">
                      {slot.mage_type} / {slot.primary_element}
                    </div>
                  </>
                ) : (
                  <>
                    <span className="slot-label">Slot {slot.slot}</span>
                    <div className="slot-empty-text">+ New Adventure</div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
