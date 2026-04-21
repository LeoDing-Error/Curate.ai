import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import './MyCafeScreen.css';

/* ─── SVG icons for each item ─── */
const ICONS = {
  'Espresso Machine': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="10" width="28" height="22" rx="3"/>
      <rect x="10" y="14" width="8" height="8" rx="1"/>
      <circle cx="27" cy="18" r="3"/>
      <line x1="14" y1="32" x2="14" y2="35"/>
      <line x1="26" y1="32" x2="26" y2="35"/>
      <line x1="18" y1="22" x2="22" y2="28"/>
    </svg>
  ),
  'Kettle': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 16h24l-3 14H11L8 16z"/>
      <path d="M8 16c0-3 2-5 5-5h14c3 0 5 2 5 5"/>
      <path d="M28 12c3-1 5 0 6 2s0 4-2 5"/>
      <line x1="16" y1="6" x2="16" y2="11"/>
      <line x1="20" y1="5" x2="20" y2="10"/>
    </svg>
  ),
  'Gooseneck Kettle': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 18h20l-2 12H12L10 18z"/>
      <path d="M10 18V14a4 4 0 0 1 4-4h12"/>
      <path d="M26 10c4-1 8 2 8 6a4 4 0 0 1-4 4"/>
      <line x1="18" y1="6" x2="18" y2="10"/>
    </svg>
  ),
  'Tall Glass': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 6h14l-3 28H16L13 6z"/>
    </svg>
  ),
  'Mug': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 14h20v16a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V14z"/>
      <path d="M28 18h3a3 3 0 0 1 0 6h-3"/>
    </svg>
  ),
  'French Press': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="11" y="12" width="18" height="22" rx="2"/>
      <line x1="11" y1="26" x2="29" y2="26"/>
      <line x1="20" y1="6" x2="20" y2="12"/>
      <line x1="14" y1="6" x2="26" y2="6"/>
      <line x1="13" y1="34" x2="27" y2="34"/>
    </svg>
  ),
  'Pour Over Dripper': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 10h20l-6 16H16L10 10z"/>
      <line x1="20" y1="26" x2="20" y2="34"/>
      <ellipse cx="20" cy="34" rx="6" ry="2"/>
      <line x1="14" y1="16" x2="26" y2="16"/>
    </svg>
  ),
  'Coffee Grinder': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="10" y="18" width="20" height="16" rx="2"/>
      <path d="M12 18V12a8 8 0 0 1 16 0v6"/>
      <circle cx="20" cy="12" r="3"/>
      <line x1="28" y1="10" x2="33" y2="8"/>
    </svg>
  ),
  'Mason Jar': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 12h14v20a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V12z"/>
      <rect x="11" y="8" width="18" height="5" rx="1"/>
      <line x1="13" y1="20" x2="27" y2="20"/>
    </svg>
  ),
  'Paper Filter': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 8h20L20 34 10 8z"/>
    </svg>
  ),
  'Saucepan': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 18h24v10a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V18z"/>
      <path d="M32 22h4a2 2 0 0 1 0 4h-4"/>
      <line x1="14" y1="12" x2="14" y2="18"/>
      <line x1="20" y1="10" x2="20" y2="18"/>
      <line x1="26" y1="12" x2="26" y2="18"/>
    </svg>
  ),
  'Phin Filter': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="8" width="16" height="4" rx="1"/>
      <path d="M14 12v16l6 6 6-6V12"/>
      <line x1="14" y1="18" x2="26" y2="18"/>
    </svg>
  ),
  'Fine Mesh Strainer': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 14c0 6.6 5.4 12 12 12s12-5.4 12-12"/>
      <line x1="8" y1="14" x2="32" y2="14"/>
      <line x1="20" y1="26" x2="20" y2="34"/>
      <line x1="14" y1="34" x2="26" y2="34"/>
      <line x1="13" y1="18" x2="13" y2="22"/>
      <line x1="20" y1="17" x2="20" y2="22"/>
      <line x1="27" y1="18" x2="27" y2="22"/>
    </svg>
  ),
  'Strainer': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 16c0 6.6 5.4 12 12 12s12-5.4 12-12"/>
      <line x1="8" y1="16" x2="32" y2="16"/>
      <line x1="20" y1="28" x2="20" y2="34"/>
      <line x1="15" y1="20" x2="15" y2="24"/>
      <line x1="20" y1="19" x2="20" y2="24"/>
      <line x1="25" y1="20" x2="25" y2="24"/>
    </svg>
  ),
  'Espresso Beans': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="20" cy="20" rx="10" ry="14" transform="rotate(-30 20 20)"/>
      <path d="M14 13c2 3 2 7 0 11"/>
    </svg>
  ),
  'Oat Milk': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="6" width="16" height="28" rx="3"/>
      <line x1="12" y1="14" x2="28" y2="14"/>
      <text x="14" y="23" fontSize="7" fill="currentColor" stroke="none" fontFamily="sans-serif">MILK</text>
    </svg>
  ),
  'Almond Milk': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="6" width="16" height="28" rx="3"/>
      <line x1="12" y1="14" x2="28" y2="14"/>
      <text x="14" y="23" fontSize="7" fill="currentColor" stroke="none" fontFamily="sans-serif">MILK</text>
    </svg>
  ),
  'Whole Milk': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="6" width="16" height="28" rx="3"/>
      <line x1="12" y1="14" x2="28" y2="14"/>
      <text x="14" y="23" fontSize="7" fill="currentColor" stroke="none" fontFamily="sans-serif">MILK</text>
    </svg>
  ),
  'Vanilla Syrup': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 8h10v4l2 18H13L15 12V8z"/>
      <line x1="13" y1="20" x2="27" y2="20"/>
      <path d="M18 6V4a2 2 0 0 1 4 0v2"/>
    </svg>
  ),
  'Ice': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="10" y="10" width="8" height="8" rx="1" transform="rotate(15 14 14)"/>
      <rect x="22" y="8" width="8" height="8" rx="1" transform="rotate(-10 26 12)"/>
      <rect x="8" y="22" width="8" height="8" rx="1" transform="rotate(20 12 26)"/>
      <rect x="22" y="22" width="8" height="8" rx="1" transform="rotate(-15 26 26)"/>
    </svg>
  ),
  'Sweetened Condensed Milk': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="11" y="8" width="18" height="26" rx="3"/>
      <line x1="11" y1="20" x2="29" y2="20"/>
      <path d="M18 5v3h4V5"/>
    </svg>
  ),
  'Vietnamese Ground Coffee': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="20" cy="20" rx="10" ry="14" transform="rotate(-30 20 20)"/>
      <path d="M14 13c2 3 2 7 0 11"/>
    </svg>
  ),
  'Chai Tea Powder': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 14h16v18a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V14z"/>
      <path d="M15 14v-2a5 5 0 0 1 10 0v2"/>
      <path d="M17 22c1-2 5-2 6 0"/>
    </svg>
  ),
  'Black Tea Bags': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="14" y="20" width="12" height="14" rx="2"/>
      <line x1="20" y1="20" x2="20" y2="12"/>
      <line x1="16" y1="12" x2="24" y2="12"/>
      <circle cx="20" cy="10" r="2"/>
    </svg>
  ),
  'Cinnamon Stick': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 28L28 12"/>
      <path d="M16 32L32 16"/>
      <path d="M12 28c0-2 4-4 4-4s-2 4 0 4z"/>
      <path d="M28 12c0 2-4 4-4 4s2-4 0-4z"/>
    </svg>
  ),
  'Honey': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8h8l4 6v16a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V14l4-6z"/>
      <path d="M16 14h8"/>
      <path d="M20 18v8"/>
      <path d="M17 22h6"/>
    </svg>
  ),
  'Sugar': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="12" width="8" height="8" rx="1"/>
      <rect x="20" y="12" width="8" height="8" rx="1"/>
      <rect x="12" y="20" width="8" height="8" rx="1"/>
      <rect x="20" y="20" width="8" height="8" rx="1"/>
    </svg>
  ),
  'Tonic Water': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 8h12v26a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2V8z"/>
      <line x1="14" y1="16" x2="26" y2="16"/>
      <path d="M18 22c1-1 3-1 4 0"/>
    </svg>
  ),
  'Ethiopian Coffee Beans': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="20" cy="20" rx="10" ry="14" transform="rotate(-30 20 20)"/>
      <path d="M14 13c2 3 2 7 0 11"/>
    </svg>
  ),
  'Coarse Ground Coffee': (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="20" cy="20" rx="10" ry="14" transform="rotate(-30 20 20)"/>
      <path d="M14 13c2 3 2 7 0 11"/>
    </svg>
  ),
};

const DEFAULT_EQUIPMENT_ICON = (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="20" cy="20" r="10"/>
    <path d="M20 14v6l4 2"/>
  </svg>
);

const DEFAULT_INGREDIENT_ICON = (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 8h12l2 24H12L14 8z"/>
    <line x1="12" y1="16" x2="28" y2="16"/>
  </svg>
);

function getIcon(name, section) {
  return ICONS[name] || (section === 'equipment' ? DEFAULT_EQUIPMENT_ICON : DEFAULT_INGREDIENT_ICON);
}

/* ─── Add sheet ─── */
function AddSheet({ section, currentItems, allItems, onAdd, onClose }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);

  const all = allItems;
  const filtered = all.filter(
    item => !currentItems.includes(item) &&
      item.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (item) =>
    setSelected(p => p.includes(item) ? p.filter(i => i !== item) : [...p, item]);

  const handleDone = () => {
    selected.forEach(item => onAdd(item));
    onClose();
  };

  return (
    <div className="add-sheet-overlay">
      <div className="add-sheet">
        <div className="add-sheet-header">
          <button className="add-sheet-back" onClick={onClose}>←</button>
          <h3>Add {section === 'equipment' ? 'Equipment' : 'Ingredients'}</h3>
        </div>
        <div className="add-sheet-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="add-search-input"
            placeholder="Search items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        <div className="add-sheet-list">
          {filtered.map(item => {
            const checked = selected.includes(item);
            return (
              <button key={item} className="add-sheet-item" onClick={() => toggle(item)}>
                <span className="add-item-icon-sm">{getIcon(item, section)}</span>
                <span className="add-item-name">{item}</span>
                <span className={`add-check ${checked ? 'checked' : ''}`}>
                  {checked ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--brown)" stroke="none">
                      <circle cx="12" cy="12" r="11"/>
                      <path d="M7 12l4 4 6-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--tan)" strokeWidth="2">
                      <circle cx="12" cy="12" r="11"/>
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && search && (
            <button className="add-sheet-item" onClick={() => { onAdd(search); onClose(); }}>
              <span style={{ color: 'var(--brown)', fontWeight: 600 }}>+ Add "{search}"</span>
            </button>
          )}
        </div>
        <div className="add-sheet-footer">
          <button className="btn-primary" onClick={handleDone}>
            Done{selected.length > 0 ? ` (${selected.length})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Item card ─── */
function ItemCard({ name, section, editMode, onRemove }) {
  return (
    <div className="cafe-card">
      {editMode && (
        <button
          className="cafe-card-delete"
          onClick={e => { e.stopPropagation(); onRemove(name); }}
        >
          <svg width="10" height="10" viewBox="0 0 14 14" fill="white" stroke="none">
            <path d="M13 1L1 13M1 1l12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
        </button>
      )}
      <div className="cafe-card-icon">{getIcon(name, section)}</div>
      <p className="cafe-card-label">{name}</p>
    </div>
  );
}

/* ─── Add card ─── */
function AddCard({ onPress }) {
  return (
    <button className="cafe-add-card" onClick={onPress}>
      <div className="cafe-add-plus">+</div>
      <p className="cafe-card-label">Add</p>
    </button>
  );
}

/* ─── Info modal ─── */
function InfoModal({ onClose }) {
  return (
    <div
      style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: '24px' }}
      onClick={onClose}
    >
      <div
        style={{ background: '#fff', borderRadius: '18px', padding: '24px', maxWidth: '300px', width: '100%' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-display)' }}>
            About My Cafe
          </h3>
          <button
            style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--text-muted)' }}
            onClick={onClose}
          >✕</button>
        </div>
        <p style={{ fontSize: '14px', lineHeight: 1.65, color: 'var(--text)', marginBottom: '12px' }}>
          My Cafe keeps track of your equipment and ingredients. The app uses this information to recommend recipes that match what you have available.
        </p>
        <p style={{ fontSize: '14px', lineHeight: 1.65, color: 'var(--text)' }}>
          Add your items to get personalized recipe suggestions you can make right now!
        </p>
      </div>
    </div>
  );
}

/* ─── Main screen ─── */
export default function MyCafeScreen() {
  const { myCafe, addCafeItem, removeCafeItem, allIngredients, allEquipment } = useApp();
  const [editMode, setEditMode]     = useState(false);
  const [showAdd, setShowAdd]       = useState(false);
  const [addSection, setAddSection] = useState('equipment');
  const [showInfo, setShowInfo]     = useState(false);  // ← NEW

  const openAdd = (section) => {
    setAddSection(section);
    setShowAdd(true);
  };

  return (
    <div className="screen cafe-screen">
      <div className="top-bar">
        <div className="cafe-title-row">
          <h2 className="cafe-title">My Cafe</h2>
          {/* ← info button now clickable */}
          <button
            className="cafe-info-btn"
            onClick={() => setShowInfo(true)}
            aria-label="About My Cafe"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </button>
        </div>
        <button className="cafe-done-btn" onClick={() => setEditMode(v => !v)}>
          {editMode ? 'Done' : 'Edit'}
        </button>
      </div>

      <div className="cafe-body">
        <div className="cafe-section">
          <h3 className="cafe-section-title">My Equipment</h3>
          <div className="cafe-grid">
            {myCafe.equipment.map(item => (
              <ItemCard key={item} name={item} section="equipment"
                editMode={editMode} onRemove={n => removeCafeItem('equipment', n)} />
            ))}
            <AddCard onPress={() => openAdd('equipment')} />
          </div>
        </div>

        <div className="cafe-section">
          <h3 className="cafe-section-title">My Ingredients</h3>
          <div className="cafe-grid">
            {myCafe.ingredients.map(item => (
              <ItemCard key={item} name={item} section="ingredients"
                editMode={editMode} onRemove={n => removeCafeItem('ingredients', n)} />
            ))}
            <AddCard onPress={() => openAdd('ingredients')} />
          </div>
        </div>
      </div>

      {showAdd && (
        <AddSheet
          section={addSection}
          currentItems={addSection === 'equipment' ? myCafe.equipment : myCafe.ingredients}
          allItems={addSection === 'equipment' ? allEquipment : allIngredients}
          onAdd={item => addCafeItem(addSection, item)}
          onClose={() => setShowAdd(false)}
        />
      )}

      {/* ← Info modal */}
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
    </div>
  );
}
