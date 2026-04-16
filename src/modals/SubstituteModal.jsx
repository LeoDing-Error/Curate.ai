import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SUBSTITUTES } from '../data/demoData';
import './SubstituteModal.css';

export default function SubstituteModal({ data }) {
  const { substituteIngredient, popModal, recipes } = useApp();
  const { ingredient, recipeId } = data;

  const options = SUBSTITUTES[ingredient.name] || [];
  const [selected, setSelected] = useState(options[0]?.name || null);

  const handleUse = () => {
    if (!selected) return;
    substituteIngredient(recipeId, ingredient.name, selected);
    // Pop substitute sheet → lands back on recipe detail (which will re-read live state)
    popModal();
  };

  return (
    <div className="modal-screen substitute-modal">
      {/* Header */}
      <div className="sub-header">
        <p className="sub-for-label">Substitute for:</p>
        <h2 className="sub-ingredient-name">{ingredient.name}</h2>
        <p className="sub-missing-text">
          You don't have this. Here are alternatives.
        </p>
      </div>

      {/* Options list */}
      <div className="sub-options-list">
        {options.map(opt => (
          <button
            key={opt.name}
            className={`sub-option ${selected === opt.name ? 'selected' : ''}`}
            onClick={() => setSelected(opt.name)}
          >
            <div className="sub-option-left">
              <span
                className="match-badge"
                style={{ background: opt.color }}
              >
                {opt.match}
              </span>
              <div className="sub-option-text">
                <span className="sub-option-name">{opt.name}</span>
                <span className="sub-option-desc">{opt.description}</span>
              </div>
            </div>
            <span className={`radio-circle ${selected === opt.name ? 'checked' : ''}`} />
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="sub-actions">
        <button className="btn-primary" onClick={handleUse} disabled={!selected}>
          Use Selected
        </button>
        <button className="btn-ghost" onClick={popModal}>Cancel</button>
      </div>
    </div>
  );
}
