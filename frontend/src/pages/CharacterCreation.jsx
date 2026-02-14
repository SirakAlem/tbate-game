import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import * as api from '../services/api';
import './CharacterCreation.css';

const MAGE_TYPES = [
  { id: 'augmenter', name: 'Augmenter', desc: 'Enhances body with mana for devastating physical combat', icon: '🗡️' },
  { id: 'conjurer', name: 'Conjurer', desc: 'Projects elements externally for ranged magical attacks', icon: '✨' },
  { id: 'deviant', name: 'Deviant', desc: 'Wields unique abilities that defy normal classification', icon: '🌀' }
];

const ELEMENTS = [
  { id: 'fire', name: 'Fire', color: '#ef4444', icon: '🔥' },
  { id: 'water', name: 'Water', color: '#3b82f6', icon: '💧' },
  { id: 'wind', name: 'Wind', color: '#a3e635', icon: '🌪️' },
  { id: 'earth', name: 'Earth', color: '#a16207', icon: '🌍' }
];

export default function CharacterCreation() {
  const { slot } = useParams();
  const navigate = useNavigate();
  const { setPlayer, loadPlayer } = useGame();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [mageType, setMageType] = useState('');
  const [element, setElement] = useState('');
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    if (!name || !mageType || !element) return;
    setCreating(true);
    try {
      const result = await api.createCharacter({
        slot: parseInt(slot),
        name,
        mageType,
        primaryElement: element
      });
      setPlayer(result.player);
      await loadPlayer(result.player.id);
      navigate('/game');
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to create character');
      setCreating(false);
    }
  }

  return (
    <div className="char-create">
      <div className="char-create-inner fade-in">
        <button className="btn back-btn" onClick={() => navigate('/')}>Back</button>

        {step === 0 && (
          <div className="create-step">
            <h2>What is your name, young mage?</h2>
            <input
              className="name-input"
              type="text"
              placeholder="Enter your name..."
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={20}
              autoFocus
            />
            <button className="btn btn-gold" disabled={!name.trim()} onClick={() => { setName(name.trim()); setStep(1); }}>
              Continue
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="create-step">
            <h2>Choose your path, {name}</h2>
            <p className="step-desc">Your mage type determines how you channel mana in combat.</p>
            <div className="option-grid">
              {MAGE_TYPES.map(type => (
                <div key={type.id}
                  className={`option-card ${mageType === type.id ? 'selected' : ''}`}
                  onClick={() => setMageType(type.id)}>
                  <span className="option-icon">{type.icon}</span>
                  <h3>{type.name}</h3>
                  <p>{type.desc}</p>
                </div>
              ))}
            </div>
            <button className="btn btn-gold" disabled={!mageType} onClick={() => setStep(2)}>
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="create-step">
            <h2>Your elemental affinity</h2>
            <p className="step-desc">The element that resonates with your mana core.</p>
            <div className="option-grid elements">
              {ELEMENTS.map(el => (
                <div key={el.id}
                  className={`option-card element-card ${element === el.id ? 'selected' : ''}`}
                  style={{ '--el-color': el.color }}
                  onClick={() => setElement(el.id)}>
                  <span className="option-icon">{el.icon}</span>
                  <h3>{el.name}</h3>
                </div>
              ))}
            </div>
            <button className="btn btn-gold" disabled={!element || creating}
              onClick={handleCreate}>
              {creating ? 'Creating...' : 'Begin Your Journey'}
            </button>
          </div>
        )}

        <div className="step-indicators">
          {[0, 1, 2].map(i => (
            <span key={i} className={`step-dot ${step >= i ? 'active' : ''}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
