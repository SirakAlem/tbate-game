import './ManaCoreVisual.css';

const CORE_COLORS = {
  black: { main: '#1a1a2e', glow: 'rgba(26,26,46,0.5)', inner: '#2a2a4e' },
  red: { main: '#dc2626', glow: 'rgba(220,38,38,0.4)', inner: '#ef4444' },
  orange: { main: '#f97316', glow: 'rgba(249,115,22,0.4)', inner: '#fb923c' },
  yellow: { main: '#eab308', glow: 'rgba(234,179,8,0.4)', inner: '#facc15' },
  silver: { main: '#c0c0c0', glow: 'rgba(192,192,192,0.4)', inner: '#e0e0e0' },
  white: { main: '#fefce8', glow: 'rgba(254,252,232,0.5)', inner: '#ffffff' }
};

const STAGE_OPACITY = {
  dark: 0.5,
  mid: 0.75,
  light: 1
};

export default function ManaCoreVisual({ color, stage }) {
  const c = CORE_COLORS[color] || CORE_COLORS.black;
  const opacity = STAGE_OPACITY[stage] || 0.5;

  return (
    <div className="mana-core-container">
      <div className="mana-core-label">Mana Core</div>
      <div className="mana-core-wrapper">
        <div className="mana-core"
          style={{
            '--core-color': c.main,
            '--core-glow': c.glow,
            '--core-inner': c.inner,
            '--core-opacity': opacity
          }}>
          <div className="core-outer-ring" />
          <div className="core-inner" />
          <div className="core-center" />
        </div>
      </div>
      <div className="core-stage-label">
        {color?.toUpperCase()} - {stage?.toUpperCase()}
      </div>
    </div>
  );
}
