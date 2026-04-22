import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import './RecipeDetailModal.css';

const SettingsIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const BookmarkIcon = ({ filled }) => (
  <svg
    width="18"
    height="22"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);

const BackIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

// ── Settings sheet ─────────────────────────────────────────────────────────────
function SettingsSheet({ onClose }) {
  const [unit, setUnit] = useState('metric');
  const [servings, setServings] = useState(2);

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={e => e.stopPropagation()}>
        <div className="settings-header">
          <h3>Recipe Settings</h3>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="settings-row">
          <span className="settings-label">Measurement Units</span>
          <div className="radio-group">
            <label className="radio-label">
              <input type="radio" checked={unit === 'metric'} onChange={() => setUnit('metric')} />
              Metric (ml, g)
            </label>
            <label className="radio-label">
              <input type="radio" checked={unit === 'custom'} onChange={() => setUnit('custom')} />
              Customary (cups, oz)
            </label>
          </div>
        </div>

        <div className="settings-row">
          <span className="settings-label">Serving Size</span>
          <div className="stepper">
            <button className="stepper-btn" onClick={() => setServings(s => Math.max(1, s - 1))}>−</button>
            <span className="stepper-val">{servings} servings</span>
            <button className="stepper-btn" onClick={() => setServings(s => s + 1)}>+</button>
          </div>
        </div>

        <div className="settings-row">
          <span className="settings-label">Show Substitutes</span>
          <div className="toggle on" />
        </div>

        <div className="settings-row">
          <span className="settings-label">Highlight Missing Items</span>
          <div className="toggle on" />
        </div>

        <button className="btn-primary" style={{ marginTop: 16 }} onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

// ── Main modal ─────────────────────────────────────────────────────────────────
export default function RecipeDetailModal({ data }) {
  const { recipes, toggleSaveRecipe, pushModal, popModal, substitutes } = useApp();

  // Always use live recipe data (so substitutions show immediately)
  const recipe = recipes.find(r => r.id === data.id) || data;

  const [showSettings, setShowSettings] = useState(false);
  const [showMissing, setShowMissing] = useState(
    (recipe.missingItems || []).length > 0
  );

  const getSubstituteMatch = (ingredientName) => {
    const directOptions = substitutes?.[ingredientName];
    if (Array.isArray(directOptions)) {
      return { key: ingredientName, options: directOptions };
    }

    const lookupTarget = String(ingredientName || '').trim().toLowerCase();
    if (!lookupTarget) return null;

    const matchingKey = Object.keys(substitutes || {}).find(
      (key) => key.trim().toLowerCase() === lookupTarget
    );
    const matchingOptions = matchingKey ? substitutes[matchingKey] : [];
    return Array.isArray(matchingOptions) ? { key: matchingKey, options: matchingOptions } : null;
  };

  const handleSubstitute = (ingredient) => {
    const match = getSubstituteMatch(ingredient.name);
    if (!match || match.options.length === 0) return;

    pushModal({
      type: 'substitute',
      data: {
        ingredient,
        recipeId: recipe.id,
        substituteKey: match.key,
        substituteOptions: match.options,
      },
    });
  };

  const handleStartMaking = () => {
    pushModal({ type: 'startMaking', data: recipe });
  };

  const handleViewReviews = () => {
    pushModal({ type: 'reviews', data: recipe });
  };

  return (
    <div className="modal-screen scrollable recipe-detail-modal">
      {/* Hero image */}
      <div className="recipe-hero">
        <img
          className="recipe-hero-img"
          src={recipe.image}
          alt={recipe.title}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80'; }}
        />
        <button
          className="hero-back-btn"
          onClick={popModal}
          aria-label="Back"
          title="Back"
        >
          <BackIcon />
        </button>
        <button
          className="hero-settings-btn"
          onClick={() => setShowSettings(true)}
          aria-label="Recipe settings"
          title="Recipe settings"
        >
          <SettingsIcon />
        </button>
      </div>

      {/* Missing item notification */}
      {showMissing && (recipe.missingItems || []).length > 0 && (
        <div className="missing-notif-card">
          <div className="missing-notif-header">
            <span>Missing Item <span style={{ color: 'var(--red)' }}>⊕</span></span>
            <button className="modal-close-btn" onClick={() => setShowMissing(false)}>✕</button>
          </div>
          <p className="missing-notif-text">You are missing the following items:</p>
          <ul className="missing-notif-list">
            {recipe.missingItems.map(item => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
          <p className="missing-notif-hint">
            Click the ↺ substitute button on the right to swap this item.
          </p>
        </div>
      )}

      {/* Body */}
      <div className="recipe-detail-body">
        <div className="recipe-title-row">
          <h2 className="recipe-detail-title">{recipe.title}</h2>
          <button
            className={`bookmark-btn ${recipe.saved ? 'saved' : ''}`}
            onClick={() => toggleSaveRecipe(recipe.id)}
            aria-label={recipe.saved ? 'Unsave recipe' : 'Save recipe'}
            title={recipe.saved ? 'Unsave recipe' : 'Save recipe'}
          >
            <BookmarkIcon filled={recipe.saved} />
          </button>
        </div>

        <div className="recipe-detail-meta">
          <span>{recipe.difficulty}</span>
          <span className="meta-dot">·</span>
          <span>{recipe.time}</span>
          <span className="meta-dot">·</span>
          <span>⭐ {recipe.rating}</span>
          <button className="reviews-link-btn" onClick={handleViewReviews}>
            View Reviews
          </button>
        </div>

        <p className="recipe-description">{recipe.description}</p>

        {/* Ingredients */}
        <h3 className="recipe-section-header">Ingredients</h3>
        <div className="ingredients-list">
          {recipe.ingredients.map((ing, i) => {
            const isMissing = (recipe.missingItems || []).includes(ing.name);
            const substituteMatch = getSubstituteMatch(ing.name);
            const hasSubstitute = (substituteMatch?.options || []).length > 0;
            return (
              <div key={i} className="ingredient-row">
                <span className={`ing-indicator ${isMissing ? 'missing' : 'have'}`} />
                <span className="ing-name">{ing.name} — {ing.amount}</span>
                <button
                  className="substitute-btn"
                  onClick={() => hasSubstitute && handleSubstitute(ing)}
                  style={{ opacity: hasSubstitute ? 1 : 0, cursor: hasSubstitute ? 'pointer' : 'default' }}
                  title={hasSubstitute ? `Substitute ${ing.name}` : ''}
                >
                  ↺
                </button>
              </div>
            );
          })}
        </div>

        {/* Equipment */}
        <h3 className="recipe-section-header">Equipment</h3>
        <div className="equipment-list">
          {recipe.equipment.map((eq, i) => (
            <div key={i} className="ingredient-row">
              <span className="ing-indicator have" />
              <span className="ing-name">{eq}</span>
              <span className="substitute-btn-ph" />
            </div>
          ))}
        </div>

        <button className="btn-primary start-making-btn" onClick={handleStartMaking}>
          Start Making
        </button>
      </div>

      {/* Settings overlay */}
      {showSettings && <SettingsSheet onClose={() => setShowSettings(false)} />}
    </div>
  );
}
