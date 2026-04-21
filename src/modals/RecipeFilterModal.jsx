import React, { useState } from 'react';
import './RecipeFilterModal.css';

const DRINK_TYPES  = ['Coffee', 'Tea', 'Smoothie', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Advanced'];
const PREP_TIMES   = ['Under 5 min', 'Under 15 min', 'Under 30 min', 'Under 1 hr'];

export default function RecipeFilterModal({ onClose, onApply }) {
  const [openSections, setOpenSections] = useState({ drinkType: true, difficulty: true });
  const [drinkTypes, setDrinkTypes]     = useState([]);
  const [difficulty, setDifficulty]     = useState('');
  const [prepTime, setPrepTime]         = useState('');

  const toggleSection = (key) =>
    setOpenSections(p => ({ ...p, [key]: !p[key] }));

  const toggleDrinkType = (type) =>
    setDrinkTypes(p => p.includes(type) ? p.filter(t => t !== type) : [...p, type]);

  const matchCount = (() => {
    // rough estimate for UI — replace with real filter logic if needed
    let base = 24;
    if (drinkTypes.length > 0) base = Math.round(base * (drinkTypes.length / DRINK_TYPES.length));
    if (difficulty)            base = Math.round(base * 0.6);
    if (prepTime)              base = Math.round(base * 0.7);
    return Math.max(base, 1);
  })();

  const handleApply = () => {
    onApply({ drinkTypes, difficulty, prepTime });
    onClose();
  };

  const handleReset = () => {
    setDrinkTypes([]);
    setDifficulty('');
    setPrepTime('');
  };

  return (
    <div className="filter-modal-screen">
      {/* Header */}
      <div className="filter-header">
        <button className="filter-close-btn" onClick={onClose}>✕</button>
        <h2 className="filter-title">Filter Recipes</h2>
        <button className="filter-reset-btn" onClick={handleReset}>Reset</button>
      </div>

      <div className="filter-body">

        {/* Drink Type */}
        <div className="filter-section">
          <button className="filter-section-header" onClick={() => toggleSection('drinkType')}>
            <span>Drink Type</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {openSections.drinkType
                ? <polyline points="18 15 12 9 6 15"/>
                : <polyline points="6 9 12 15 18 9"/>}
            </svg>
          </button>
          {openSections.drinkType && (
            <div className="filter-options">
              {DRINK_TYPES.map(type => (
                <label key={type} className="filter-checkbox-row">
                  <div
                    className={`filter-checkbox ${drinkTypes.includes(type) ? 'checked' : ''}`}
                    onClick={() => toggleDrinkType(type)}
                  >
                    {drinkTypes.includes(type) && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                        stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </div>
                  <span onClick={() => toggleDrinkType(type)}>{type}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Ingredients — collapsed */}
        <div className="filter-section">
          <button className="filter-section-header" onClick={() => toggleSection('ingredients')}>
            <span>Ingredients</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {openSections.ingredients
                ? <polyline points="18 15 12 9 6 15"/>
                : <polyline points="6 9 12 15 18 9"/>}
            </svg>
          </button>
          {openSections.ingredients && (
            <div className="filter-options">
              <p className="filter-coming-soon">Ingredient filters coming soon.</p>
            </div>
          )}
        </div>

        {/* Equipment — collapsed */}
        <div className="filter-section">
          <button className="filter-section-header" onClick={() => toggleSection('equipment')}>
            <span>Equipment</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {openSections.equipment
                ? <polyline points="18 15 12 9 6 15"/>
                : <polyline points="6 9 12 15 18 9"/>}
            </svg>
          </button>
          {openSections.equipment && (
            <div className="filter-options">
              <p className="filter-coming-soon">Equipment filters coming soon.</p>
            </div>
          )}
        </div>

        {/* Tags — collapsed */}
        <div className="filter-section">
          <button className="filter-section-header" onClick={() => toggleSection('tags')}>
            <span>Tags</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {openSections.tags
                ? <polyline points="18 15 12 9 6 15"/>
                : <polyline points="6 9 12 15 18 9"/>}
            </svg>
          </button>
          {openSections.tags && (
            <div className="filter-options">
              <p className="filter-coming-soon">Tag filters coming soon.</p>
            </div>
          )}
        </div>

        {/* Difficulty */}
        <div className="filter-section">
          <button className="filter-section-header" onClick={() => toggleSection('difficulty')}>
            <span>Difficulty</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {openSections.difficulty
                ? <polyline points="18 15 12 9 6 15"/>
                : <polyline points="6 9 12 15 18 9"/>}
            </svg>
          </button>
          {openSections.difficulty && (
            <div className="filter-options">
              {DIFFICULTIES.map(d => (
                <label key={d} className="filter-radio-row">
                  <div
                    className={`filter-radio ${difficulty === d ? 'selected' : ''}`}
                    onClick={() => setDifficulty(prev => prev === d ? '' : d)}
                  >
                    {difficulty === d && <div className="filter-radio-dot" />}
                  </div>
                  <span onClick={() => setDifficulty(prev => prev === d ? '' : d)}>{d}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Prep Time */}
        <div className="filter-section">
          <button className="filter-section-header" onClick={() => toggleSection('prepTime')}>
            <span>Prep Time</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {openSections.prepTime
                ? <polyline points="18 15 12 9 6 15"/>
                : <polyline points="6 9 12 15 18 9"/>}
            </svg>
          </button>
          {openSections.prepTime && (
            <div className="filter-options">
              {PREP_TIMES.map(t => (
                <label key={t} className="filter-radio-row">
                  <div
                    className={`filter-radio ${prepTime === t ? 'selected' : ''}`}
                    onClick={() => setPrepTime(prev => prev === t ? '' : t)}
                  >
                    {prepTime === t && <div className="filter-radio-dot" />}
                  </div>
                  <span onClick={() => setPrepTime(prev => prev === t ? '' : t)}>{t}</span>
                </label>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Footer */}
      <div className="filter-footer">
        <p className="filter-match-count">{matchCount} recipes match</p>
        <button className="btn-primary filter-apply-btn" onClick={handleApply}>
          Apply Filters
        </button>
      </div>
    </div>
  );
}