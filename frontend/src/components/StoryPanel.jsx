import { useTypewriter } from '../hooks/useTypewriter';
import './StoryPanel.css';

export default function StoryPanel({ narrative, loading }) {
  const { displayed, done, skip } = useTypewriter(narrative, 15);

  return (
    <div className="story-panel" onClick={() => !done && skip()}>
      <div className="story-content">
        {loading ? (
          <div className="story-loading">
            <span className="loading-dots">The story unfolds</span>
          </div>
        ) : (
          <>
            <div className="story-text">
              {displayed.split('\n').map((para, i) => (
                para.trim() ? <p key={i}>{para}</p> : null
              ))}
              {!done && <span className="cursor">|</span>}
            </div>
            {!done && (
              <div className="skip-hint">Click to skip</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
