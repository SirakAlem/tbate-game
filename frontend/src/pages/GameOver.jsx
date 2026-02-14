import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import './GameOver.css';

export default function GameOver() {
  const navigate = useNavigate();
  const { player, doRevive } = useGame();

  async function handleRevive() {
    await doRevive();
    navigate('/game');
  }

  return (
    <div className="game-over">
      <div className="game-over-content fade-in">
        <h1>You Have Fallen</h1>
        <p className="death-text">
          {player?.name || 'Adventurer'}, your mana core has shattered. The darkness consumes you...
        </p>
        <div className="game-over-actions">
          <button className="btn btn-gold" onClick={handleRevive}>
            Revive (-25 Gold)
          </button>
          <button className="btn" onClick={() => navigate('/')}>
            Return to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
