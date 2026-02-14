import { useState } from 'react';
import './ChoicePanel.css';

export default function ChoicePanel({ choices, onChoice, onFreeInput, loading, onRest }) {
  const [freeText, setFreeText] = useState('');
  const [showFreeInput, setShowFreeInput] = useState(false);

  function handleSubmitFree(e) {
    e.preventDefault();
    if (!freeText.trim() || loading) return;
    onFreeInput(freeText.trim());
    setFreeText('');
    setShowFreeInput(false);
  }

  return (
    <div className="choice-panel">
      {!loading && choices.length > 0 && (
        <div className="choices-grid">
          {choices.map(choice => (
            <button key={choice.id} className="choice-btn" onClick={() => onChoice(choice)} disabled={loading}>
              <span className="choice-number">{choice.id}</span>
              <span className="choice-text">{choice.text}</span>
              <span className={`choice-type type-${choice.type}`}>{choice.type}</span>
            </button>
          ))}
        </div>
      )}

      <div className="choice-actions">
        {!showFreeInput ? (
          <>
            <button className="btn" onClick={() => setShowFreeInput(true)} disabled={loading}>
              Custom Action
            </button>
            <button className="btn" onClick={onRest} disabled={loading}>
              Rest
            </button>
          </>
        ) : (
          <form className="free-input-form" onSubmit={handleSubmitFree}>
            <input
              className="free-input"
              type="text"
              value={freeText}
              onChange={e => setFreeText(e.target.value)}
              placeholder="Describe your action..."
              autoFocus
              disabled={loading}
            />
            <button className="btn btn-gold" type="submit" disabled={!freeText.trim() || loading}>
              Go
            </button>
            <button className="btn" type="button" onClick={() => setShowFreeInput(false)}>
              X
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
