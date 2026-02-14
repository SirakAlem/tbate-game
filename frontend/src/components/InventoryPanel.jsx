import './InventoryPanel.css';

const RARITY_COLORS = {
  common: '#9a9aaa',
  uncommon: '#22c55e',
  rare: '#3b82f6',
  epic: '#8b5cf6',
  legendary: '#f97316'
};

export default function InventoryPanel({ player }) {
  if (!player) return null;

  const equipment = player.inventory?.filter(i => i.item_type !== 'consumable') || [];
  const consumables = player.inventory?.filter(i => i.item_type === 'consumable') || [];

  return (
    <div className="inventory-panel">
      <h3 className="inventory-title">Inventory</h3>

      {equipment.length > 0 && (
        <div className="inv-section">
          <h4>Equipment</h4>
          {equipment.map(item => (
            <div key={item.id} className="inv-item">
              <div className="inv-item-header">
                <span className="inv-item-name" style={{ color: RARITY_COLORS[item.rarity] }}>
                  {item.item_name}
                </span>
                {item.is_equipped ? <span className="equipped-badge">E</span> : null}
              </div>
              <div className="inv-item-type">{item.item_type} - {item.rarity}</div>
              <div className="inv-item-desc">{item.description}</div>
              {item.stats && Object.keys(item.stats).length > 0 && (
                <div className="inv-item-stats">
                  {Object.entries(item.stats).map(([k, v]) => (
                    <span key={k} className="stat-tag">
                      {k.replace('_', ' ')}: +{v}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {consumables.length > 0 && (
        <div className="inv-section">
          <h4>Consumables</h4>
          {consumables.map(item => (
            <div key={item.id} className="inv-item consumable">
              <div className="inv-item-header">
                <span className="inv-item-name">{item.item_name}</span>
                <span className="quantity-badge">x{item.quantity}</span>
              </div>
              <div className="inv-item-desc">{item.description}</div>
            </div>
          ))}
        </div>
      )}

      {equipment.length === 0 && consumables.length === 0 && (
        <p className="inv-empty">Your inventory is empty.</p>
      )}
    </div>
  );
}
